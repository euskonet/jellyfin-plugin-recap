namespace Jellyfin.Plugin.Recap.Stats;

public class RecapStats
{
    public int Year { get; set; }

    public string UserName { get; set; } = string.Empty;

    public Guid UserId { get; set; }

    public string ServerName { get; set; } = string.Empty;

    /// <summary>playbackreporting | tracker | userdata | demo | none</summary>
    public string Source { get; set; } = "none";

    public bool Estimated { get; set; }

    public Totals Totals { get; set; } = new();

    public List<RankedItem> TopMovies { get; set; } = new();

    public List<RankedItem> TopSeries { get; set; } = new();

    public List<RankedItem> TopSongs { get; set; } = new();

    public List<RankedItem> TopArtists { get; set; } = new();

    public List<RankedItem> TopAlbums { get; set; } = new();

    public List<RankedItem> TopGenres { get; set; } = new();

    public List<RankedItem> TopDevices { get; set; } = new();

    /// <summary>Minutos por mes (12).</summary>
    public double[] Months { get; set; } = new double[12];

    /// <summary>Minutos por hora del día (24).</summary>
    public double[] Hours { get; set; } = new double[24];

    /// <summary>Minutos por día de la semana, 0 = lunes (7).</summary>
    public double[] Weekdays { get; set; } = new double[7];

    public DayStat? TopDay { get; set; }

    public FirstPlay? FirstPlay { get; set; }

    /// <summary>Racha más larga de días consecutivos con actividad.</summary>
    public int LongestStreak { get; set; }
}

public class Totals
{
    public double Minutes { get; set; }

    public double VideoMinutes { get; set; }

    public double MusicMinutes { get; set; }

    public int Plays { get; set; }

    public int DistinctItems { get; set; }

    public int ActiveDays { get; set; }

    public int Movies { get; set; }

    public int Episodes { get; set; }

    public int Songs { get; set; }

    public int Series { get; set; }

    public int Artists { get; set; }
}

public class RankedItem
{
    public string? Id { get; set; }

    public string Name { get; set; } = string.Empty;

    public string? Subtitle { get; set; }

    public string? ImageId { get; set; }

    public int? Year { get; set; }

    public double Minutes { get; set; }

    public int Plays { get; set; }
}

public class DayStat
{
    public string Date { get; set; } = string.Empty;

    public double Minutes { get; set; }
}

public class FirstPlay
{
    public string Date { get; set; } = string.Empty;

    public string Name { get; set; } = string.Empty;

    public string? ImageId { get; set; }
}
