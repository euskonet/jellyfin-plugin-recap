using System.Collections.Concurrent;
using System.Globalization;
using Jellyfin.Plugin.Recap.Configuration;
using Jellyfin.Plugin.Recap.Data;
using MediaBrowser.Controller;
using MediaBrowser.Controller.Library;
using Microsoft.Extensions.Logging;

namespace Jellyfin.Plugin.Recap.Stats;

public class RecapStatsService
{
    private const int TopN = 5;
    private readonly PlayLog _playLog;
    private readonly PlaybackReportingSource _playbackReporting;
    private readonly UserDataSource _userData;
    private readonly IUserManager _userManager;
    private readonly ILibraryManager _libraryManager;
    private readonly IServerApplicationHost _appHost;
    private readonly ILogger<RecapStatsService> _logger;
    private readonly ConcurrentDictionary<string, (DateTime At, RecapStats Stats)> _cache = new();

    public RecapStatsService(
        PlayLog playLog,
        PlaybackReportingSource playbackReporting,
        UserDataSource userData,
        IUserManager userManager,
        ILibraryManager libraryManager,
        IServerApplicationHost appHost,
        ILogger<RecapStatsService> logger)
    {
        _playLog = playLog;
        _playbackReporting = playbackReporting;
        _userData = userData;
        _userManager = userManager;
        _libraryManager = libraryManager;
        _appHost = appHost;
        _logger = logger;
    }

    public RecapStats Get(int year, Guid userId)
    {
        var key = $"{userId:N}-{year}";
        if (_cache.TryGetValue(key, out var hit) && DateTime.UtcNow - hit.At < TimeSpan.FromMinutes(10))
        {
            return hit.Stats;
        }

        var stats = Compute(year, userId);
        _cache[key] = (DateTime.UtcNow, stats);
        return stats;
    }

    private RecapStats Compute(int year, Guid userId)
    {
        var config = Plugin.Instance?.Configuration ?? new PluginConfiguration();
        var tz = ResolveTimeZone(config.TimeZoneId);
        var (source, events) = LoadEvents(config, year, userId);

        // Normalizamos a hora local y filtramos el año.
        var local = events
            .Select(e => (Ev: e, At: TimeZoneInfo.ConvertTimeFromUtc(DateTime.SpecifyKind(e.Ts, DateTimeKind.Utc), tz)))
            .Where(x => x.At.Year == year && x.Ev.Seconds >= (source == "userdata" ? 0 : config.MinPlaySeconds))
            .ToList();

        var user = _userManager.GetUserById(userId);
        var stats = new RecapStats
        {
            Year = year,
            UserId = userId,
            UserName = user?.Username ?? string.Empty,
            ServerName = _appHost.FriendlyName,
            Source = local.Count == 0 ? "none" : source,
            Estimated = source == "userdata"
        };

        if (local.Count == 0)
        {
            return stats;
        }

        static double Min(double seconds) => Math.Round(seconds / 60.0, 1);

        var t = stats.Totals;
        t.Minutes = Min(local.Sum(x => x.Ev.Seconds));
        t.VideoMinutes = Min(local.Where(x => x.Ev.Kind is "Movie" or "Episode").Sum(x => x.Ev.Seconds));
        t.MusicMinutes = Min(local.Where(x => x.Ev.Kind == "Audio").Sum(x => x.Ev.Seconds));
        t.Plays = local.Count;
        t.DistinctItems = local.Select(x => x.Ev.ItemId).Distinct().Count();
        t.Movies = local.Where(x => x.Ev.Kind == "Movie").Select(x => x.Ev.ItemId).Distinct().Count();
        t.Episodes = local.Where(x => x.Ev.Kind == "Episode").Select(x => x.Ev.ItemId).Distinct().Count();
        t.Songs = local.Where(x => x.Ev.Kind == "Audio").Select(x => x.Ev.ItemId).Distinct().Count();
        t.Series = local.Where(x => x.Ev.Kind == "Episode").Select(x => x.Ev.SeriesName ?? string.Empty).Where(s => s.Length > 0).Distinct().Count();
        t.Artists = local.Where(x => x.Ev.Kind == "Audio").SelectMany(x => x.Ev.Artists).Distinct(StringComparer.OrdinalIgnoreCase).Count();

        var days = local.GroupBy(x => x.At.Date).ToDictionary(g => g.Key, g => g.Sum(x => x.Ev.Seconds));
        t.ActiveDays = days.Count;
        var best = days.OrderByDescending(d => d.Value).First();
        stats.TopDay = new DayStat { Date = best.Key.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture), Minutes = Min(best.Value) };
        stats.LongestStreak = LongestStreak(days.Keys);

        foreach (var x in local)
        {
            stats.Months[x.At.Month - 1] += x.Ev.Seconds / 60.0;
            stats.Hours[x.At.Hour] += x.Ev.Seconds / 60.0;
            stats.Weekdays[((int)x.At.DayOfWeek + 6) % 7] += x.Ev.Seconds / 60.0;
        }

        stats.Months = stats.Months.Select(m => Math.Round(m, 1)).ToArray();
        stats.Hours = stats.Hours.Select(m => Math.Round(m, 1)).ToArray();
        stats.Weekdays = stats.Weekdays.Select(m => Math.Round(m, 1)).ToArray();

        var first = local.OrderBy(x => x.At).First();
        stats.FirstPlay = new FirstPlay
        {
            Date = first.At.ToString("yyyy-MM-dd'T'HH:mm", CultureInfo.InvariantCulture),
            Name = first.Ev.Kind == "Episode" && first.Ev.SeriesName != null ? first.Ev.SeriesName : first.Ev.Name,
            ImageId = ImageFor(first.Ev)
        };

        stats.TopMovies = local.Where(x => x.Ev.Kind == "Movie")
            .GroupBy(x => x.Ev.ItemId)
            .Select(g => new RankedItem
            {
                Id = g.Key.ToString("N"),
                ImageId = g.Key.ToString("N"),
                Name = g.First().Ev.Name,
                Year = g.First().Ev.ProductionYear,
                Minutes = Min(g.Sum(x => x.Ev.Seconds)),
                Plays = g.Count()
            })
            .OrderByDescending(r => r.Plays).ThenByDescending(r => r.Minutes).Take(TopN).ToList();

        stats.TopSeries = local.Where(x => x.Ev.Kind == "Episode" && !string.IsNullOrEmpty(x.Ev.SeriesName))
            .GroupBy(x => x.Ev.SeriesName!, StringComparer.OrdinalIgnoreCase)
            .Select(g =>
            {
                var sid = g.Select(x => x.Ev.SeriesId).FirstOrDefault(id => id.HasValue) ?? ResolveByName(g.Key, Jellyfin.Data.Enums.BaseItemKind.Series);
                return new RankedItem
                {
                    Id = sid?.ToString("N"),
                    ImageId = sid?.ToString("N"),
                    Name = g.Key,
                    Subtitle = Plural(g.Select(x => x.Ev.ItemId).Distinct().Count(), "episodio", "episodios"),
                    Minutes = Min(g.Sum(x => x.Ev.Seconds)),
                    Plays = g.Count()
                };
            })
            .OrderByDescending(r => r.Minutes).Take(TopN).ToList();

        var audio = local.Where(x => x.Ev.Kind == "Audio").ToList();

        stats.TopSongs = audio
            .GroupBy(x => x.Ev.ItemId)
            .Select(g =>
            {
                var e = g.First().Ev;
                return new RankedItem
                {
                    Id = g.Key.ToString("N"),
                    ImageId = e.AlbumId?.ToString("N") ?? g.Key.ToString("N"),
                    Name = e.Name,
                    Subtitle = string.Join(", ", e.Artists),
                    Minutes = Min(g.Sum(x => x.Ev.Seconds)),
                    Plays = g.Count()
                };
            })
            .OrderByDescending(r => r.Plays).ThenByDescending(r => r.Minutes).Take(TopN).ToList();

        stats.TopArtists = audio
            .SelectMany(x => x.Ev.Artists.DefaultIfEmpty(string.Empty).Where(a => a.Length > 0).Select(a => (Artist: a, x.Ev)))
            .GroupBy(x => x.Artist, StringComparer.OrdinalIgnoreCase)
            .Select(g => new RankedItem
            {
                Name = g.Key,
                Minutes = Min(g.Sum(x => x.Ev.Seconds)),
                Plays = g.Count(),
                Subtitle = Plural(g.Select(x => x.Ev.ItemId).Distinct().Count(), "canción", "canciones")
            })
            .OrderByDescending(r => r.Minutes).Take(TopN).ToList();
        foreach (var a in stats.TopArtists)
        {
            var id = ResolveArtist(a.Name);
            a.Id = id?.ToString("N");
            a.ImageId = a.Id;
        }

        stats.TopAlbums = audio.Where(x => !string.IsNullOrEmpty(x.Ev.Album))
            .GroupBy(x => x.Ev.AlbumId?.ToString("N") ?? x.Ev.Album!.ToLowerInvariant())
            .Select(g =>
            {
                var e = g.First().Ev;
                return new RankedItem
                {
                    Id = e.AlbumId?.ToString("N"),
                    ImageId = e.AlbumId?.ToString("N"),
                    Name = e.Album!,
                    Subtitle = string.Join(", ", e.Artists),
                    Minutes = Min(g.Sum(x => x.Ev.Seconds)),
                    Plays = g.Count()
                };
            })
            .OrderByDescending(r => r.Minutes).Take(TopN).ToList();

        stats.TopGenres = local
            .SelectMany(x => x.Ev.Genres.Select(gn => (Genre: gn, x.Ev)))
            .GroupBy(x => x.Genre, StringComparer.OrdinalIgnoreCase)
            .Select(g => new RankedItem { Name = g.Key, Minutes = Min(g.Sum(x => x.Ev.Seconds)), Plays = g.Count() })
            .OrderByDescending(r => r.Minutes).Take(TopN).ToList();

        stats.TopDevices = local.Where(x => !string.IsNullOrEmpty(x.Ev.Device))
            .GroupBy(x => x.Ev.Device!)
            .Select(g => new RankedItem { Name = g.Key, Subtitle = g.First().Ev.Client, Minutes = Min(g.Sum(x => x.Ev.Seconds)), Plays = g.Count() })
            .OrderByDescending(r => r.Minutes).Take(3).ToList();

        return stats;
    }

    private (string Source, List<PlayEvent> Events) LoadEvents(PluginConfiguration config, int year, Guid userId)
    {
        switch (config.DataSource)
        {
            case RecapDataSource.PlaybackReporting:
                return ("playbackreporting", _playbackReporting.Read(year, userId));
            case RecapDataSource.Tracker:
                return ("tracker", _playLog.Read(year, userId));
            case RecapDataSource.UserData:
                return ("userdata", _userData.Read(year, userId));
        }

        // Auto: la fuente con más reproducciones en el año; si no hay ninguna, estimación.
        var pr = _playbackReporting.Read(year, userId);
        var own = _playLog.Read(year, userId);
        int InYear(List<PlayEvent> l) => l.Count(e => e.Ts.Year == year);
        if (InYear(pr) > 0 || InYear(own) > 0)
        {
            return InYear(pr) >= InYear(own) ? ("playbackreporting", pr) : ("tracker", own);
        }

        try
        {
            return ("userdata", _userData.Read(year, userId));
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "Recap: no se pudo estimar a partir de los datos de usuario");
            return ("none", new List<PlayEvent>());
        }
    }

    private static string? ImageFor(PlayEvent e) => e.Kind switch
    {
        "Episode" => (e.SeriesId ?? e.ItemId).ToString("N"),
        "Audio" => (e.AlbumId ?? e.ItemId).ToString("N"),
        _ => e.ItemId.ToString("N")
    };

    private Guid? ResolveArtist(string name)
    {
        try
        {
            return _libraryManager.GetArtist(name)?.Id;
        }
        catch (Exception)
        {
            return null;
        }
    }

    private Guid? ResolveByName(string name, Jellyfin.Data.Enums.BaseItemKind kind)
    {
        try
        {
            var item = _libraryManager.GetItemList(new MediaBrowser.Controller.Entities.InternalItemsQuery
            {
                Name = name,
                IncludeItemTypes = new[] { kind },
                Recursive = true,
                Limit = 1
            }).FirstOrDefault();
            return item?.Id;
        }
        catch (Exception)
        {
            return null;
        }
    }

    private static string Plural(int n, string one, string many) => n == 1 ? $"1 {one}" : $"{n} {many}";

    private static int LongestStreak(IEnumerable<DateTime> days)
    {
        var sorted = days.OrderBy(d => d).ToList();
        int best = 0, cur = 0;
        DateTime? prev = null;
        foreach (var d in sorted)
        {
            cur = prev.HasValue && (d - prev.Value).TotalDays == 1 ? cur + 1 : 1;
            best = Math.Max(best, cur);
            prev = d;
        }

        return best;
    }

    private static TimeZoneInfo ResolveTimeZone(string id)
    {
        if (!string.IsNullOrWhiteSpace(id))
        {
            try
            {
                return TimeZoneInfo.FindSystemTimeZoneById(id.Trim());
            }
            catch (Exception)
            {
                // zona desconocida: usamos la local
            }
        }

        return TimeZoneInfo.Local;
    }
}
