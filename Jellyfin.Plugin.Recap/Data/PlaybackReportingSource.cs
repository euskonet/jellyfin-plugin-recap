using System.Globalization;
using System.Runtime.CompilerServices;
using MediaBrowser.Common.Configuration;
using MediaBrowser.Controller.Library;
using Microsoft.Extensions.Logging;

namespace Jellyfin.Plugin.Recap.Data;

/// <summary>
/// Lee el histórico del plugin "Playback Reporting" (playback_reporting.db) si está instalado.
/// </summary>
public class PlaybackReportingSource
{
    private readonly ILibraryManager _libraryManager;
    private readonly ILogger<PlaybackReportingSource> _logger;
    private readonly string _dbPath;

    public PlaybackReportingSource(IApplicationPaths paths, ILibraryManager libraryManager, ILogger<PlaybackReportingSource> logger)
    {
        _libraryManager = libraryManager;
        _logger = logger;
        _dbPath = Path.Combine(paths.DataPath, "playback_reporting.db");
    }

    public bool Available => File.Exists(_dbPath);

    public List<PlayEvent> Read(int year, Guid userId)
    {
        if (!Available)
        {
            return new List<PlayEvent>();
        }

        try
        {
            return ReadCore(year, userId);
        }
        catch (Exception ex)
        {
            // Incluye FileNotFoundException si el ensamblado de SQLite no estuviera disponible.
            _logger.LogWarning(ex, "Recap: no se pudo leer playback_reporting.db");
            return new List<PlayEvent>();
        }
    }

    [MethodImpl(MethodImplOptions.NoInlining)]
    private List<PlayEvent> ReadCore(int year, Guid userId)
    {
        var rows = new List<PlayEvent>();
        var cs = new Microsoft.Data.Sqlite.SqliteConnectionStringBuilder
        {
            DataSource = _dbPath,
            Mode = Microsoft.Data.Sqlite.SqliteOpenMode.ReadOnly,
            Cache = Microsoft.Data.Sqlite.SqliteCacheMode.Shared
        }.ToString();

        using var conn = new Microsoft.Data.Sqlite.SqliteConnection(cs);
        conn.Open();
        using var cmd = conn.CreateCommand();
        cmd.CommandText = @"SELECT DateCreated, ItemId, ItemType, ItemName, ClientName, DeviceName, PlayDuration
                            FROM PlaybackActivity
                            WHERE (UserId = $n OR UserId = $d) AND DateCreated >= $from AND DateCreated < $to";
        cmd.Parameters.AddWithValue("$n", userId.ToString("N"));
        cmd.Parameters.AddWithValue("$d", userId.ToString("D"));
        cmd.Parameters.AddWithValue("$from", $"{year - 1}-12-31");
        cmd.Parameters.AddWithValue("$to", $"{year + 1}-01-02");

        var cache = new Dictionary<Guid, PlayEvent?>();
        using var reader = cmd.ExecuteReader();
        while (reader.Read())
        {
            var dateRaw = reader.IsDBNull(0) ? null : reader.GetValue(0)?.ToString();
            if (dateRaw == null || !DateTime.TryParse(dateRaw, CultureInfo.InvariantCulture, DateTimeStyles.AssumeLocal, out var date))
            {
                continue;
            }

            var itemIdRaw = reader.IsDBNull(1) ? null : reader.GetString(1);
            var itemType = reader.IsDBNull(2) ? string.Empty : reader.GetString(2);
            var itemName = reader.IsDBNull(3) ? string.Empty : reader.GetString(3);
            var seconds = reader.IsDBNull(6) ? 0 : Convert.ToDouble(reader.GetValue(6), CultureInfo.InvariantCulture);

            PlayEvent ev;
            if (Guid.TryParse(itemIdRaw, out var itemId) && itemId != Guid.Empty)
            {
                if (!cache.TryGetValue(itemId, out var template))
                {
                    template = Lookup(itemId);
                    cache[itemId] = template;
                }

                ev = template != null ? Clone(template) : FromName(itemType, itemName);
                ev.ItemId = itemId;
            }
            else
            {
                ev = FromName(itemType, itemName);
            }

            ev.Ts = date.ToUniversalTime();
            ev.UserId = userId;
            ev.Seconds = seconds;
            ev.Client = reader.IsDBNull(4) ? null : reader.GetString(4);
            ev.Device = reader.IsDBNull(5) ? null : reader.GetString(5);
            rows.Add(ev);
        }

        return rows;
    }

    /// <summary>Metadatos actuales del elemento; null si ya no existe en la biblioteca.</summary>
    private PlayEvent? Lookup(Guid itemId)
    {
        try
        {
            var item = _libraryManager.GetItemById(itemId);
            return item == null ? null : ItemMapper.ToEvent(item);
        }
        catch (Exception)
        {
            return null;
        }
    }

    private static PlayEvent Clone(PlayEvent t) => new()
    {
        Kind = t.Kind,
        Name = t.Name,
        SeriesName = t.SeriesName,
        SeriesId = t.SeriesId,
        Album = t.Album,
        AlbumId = t.AlbumId,
        Artists = t.Artists,
        Genres = t.Genres,
        ProductionYear = t.ProductionYear
    };

    /// <summary>Reconstruye metadatos aproximados a partir del nombre guardado por Playback Reporting.</summary>
    private static PlayEvent FromName(string itemType, string itemName)
    {
        var ev = new PlayEvent { Name = itemName };
        var parts = itemName.Split(" - ", 3, StringSplitOptions.TrimEntries);
        switch (itemType)
        {
            case "Movie":
                ev.Kind = "Movie";
                break;
            case "Episode":
                ev.Kind = "Episode";
                if (parts.Length >= 2)
                {
                    ev.SeriesName = parts[0];
                    ev.Name = parts[^1];
                }

                break;
            case "Audio":
                ev.Kind = "Audio";
                if (parts.Length >= 2)
                {
                    ev.Artists = new[] { parts[0] };
                    var song = parts[1];
                    var open = song.LastIndexOf(" (", StringComparison.Ordinal);
                    if (open > 0 && song.EndsWith(')'))
                    {
                        ev.Album = song[(open + 2)..^1];
                        song = song[..open];
                    }

                    ev.Name = song;
                }

                break;
            default:
                ev.Kind = "Other";
                break;
        }

        return ev;
    }
}
