using MediaBrowser.Controller.Entities;
using MediaBrowser.Controller.Entities.Audio;
using MediaBrowser.Controller.Entities.Movies;
using MediaBrowser.Controller.Entities.TV;

namespace Jellyfin.Plugin.Recap.Data;

internal static class ItemMapper
{
    public static PlayEvent ToEvent(BaseItem item)
    {
        var ev = new PlayEvent
        {
            ItemId = item.Id,
            Name = item.Name ?? string.Empty,
            Genres = item.Genres ?? Array.Empty<string>(),
            ProductionYear = item.ProductionYear,
        };

        switch (item)
        {
            case Movie:
                ev.Kind = "Movie";
                break;
            case Episode ep:
                ev.Kind = "Episode";
                ev.SeriesName = ep.SeriesName;
                ev.SeriesId = ep.SeriesId == Guid.Empty ? null : ep.SeriesId;
                if (ev.Genres.Length == 0 && ep.Series != null)
                {
                    ev.Genres = ep.Series.Genres ?? Array.Empty<string>();
                }

                break;
            case Audio audio:
                ev.Kind = "Audio";
                ev.Album = audio.Album;
                ev.AlbumId = audio.AlbumEntity?.Id;
                var artists = audio.AlbumArtists?.Count > 0 ? audio.AlbumArtists : audio.Artists;
                ev.Artists = artists?.ToArray() ?? Array.Empty<string>();
                if (ev.Genres.Length == 0 && audio.AlbumEntity != null)
                {
                    ev.Genres = audio.AlbumEntity.Genres ?? Array.Empty<string>();
                }

                break;
            default:
                ev.Kind = "Other";
                break;
        }

        return ev;
    }
}
