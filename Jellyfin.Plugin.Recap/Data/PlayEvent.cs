namespace Jellyfin.Plugin.Recap.Data;

/// <summary>Una reproducción. Se guarda con sus metadatos para que el recap sobreviva a borrados de la biblioteca.</summary>
public class PlayEvent
{
    /// <summary>Inicio de la reproducción (UTC).</summary>
    public DateTime Ts { get; set; }

    public Guid UserId { get; set; }

    public Guid ItemId { get; set; }

    /// <summary>Movie, Episode, Audio, Other.</summary>
    public string Kind { get; set; } = "Other";

    public string Name { get; set; } = string.Empty;

    public string? SeriesName { get; set; }

    public Guid? SeriesId { get; set; }

    public string? Album { get; set; }

    public Guid? AlbumId { get; set; }

    public string[] Artists { get; set; } = Array.Empty<string>();

    public string[] Genres { get; set; } = Array.Empty<string>();

    public int? ProductionYear { get; set; }

    /// <summary>Segundos reproducidos.</summary>
    public double Seconds { get; set; }

    public string? Client { get; set; }

    public string? Device { get; set; }
}
