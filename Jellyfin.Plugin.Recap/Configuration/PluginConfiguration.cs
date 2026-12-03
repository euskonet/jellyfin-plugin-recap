using MediaBrowser.Model.Plugins;

namespace Jellyfin.Plugin.Recap.Configuration;

/// <summary>Origen de los datos de reproducción.</summary>
public enum RecapDataSource
{
    /// <summary>Playback Reporting si tiene datos, si no el registro propio, si no una estimación.</summary>
    Auto = 0,

    /// <summary>Base de datos del plugin Playback Reporting.</summary>
    PlaybackReporting = 1,

    /// <summary>Registro propio de este plugin.</summary>
    Tracker = 2,

    /// <summary>Estimación a partir de los datos de usuario (fecha de última reproducción y contador).</summary>
    UserData = 3
}

public class PluginConfiguration : BasePluginConfiguration
{
    /// <summary>Registrar reproducciones con el plugin (recomendado).</summary>
    public bool EnableTracking { get; set; } = true;

    /// <summary>Segundos mínimos para contar una reproducción.</summary>
    public int MinPlaySeconds { get; set; } = 30;

    public RecapDataSource DataSource { get; set; } = RecapDataSource.Auto;

    /// <summary>Zona horaria IANA/Windows para las estadísticas por hora (vacío = la del servidor).</summary>
    public string TimeZoneId { get; set; } = string.Empty;

    /// <summary>Permitir a los administradores ver el recap de otros usuarios con ?user=ID.</summary>
    public bool AllowAdminViewOthers { get; set; } = false;

    /// <summary>Permitir /recap/{año}?demo=1 con datos ficticios sin iniciar sesión.</summary>
    public bool EnableDemo { get; set; } = true;
}
