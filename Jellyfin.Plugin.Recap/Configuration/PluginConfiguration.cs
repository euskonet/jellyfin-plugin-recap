using MediaBrowser.Model.Plugins;

namespace Jellyfin.Plugin.Recap.Configuration;

public class PluginConfiguration : BasePluginConfiguration
{
    /// <summary>Segundos mínimos para contar una reproducción (descarta saltos).</summary>
    public int MinPlaySeconds { get; set; } = 30;

    /// <summary>Zona horaria IANA/Windows para las estadísticas por hora (vacío = la del servidor).</summary>
    public string TimeZoneId { get; set; } = string.Empty;

    /// <summary>Permitir a los administradores ver el recap de otros usuarios con ?user=ID.</summary>
    public bool AllowAdminViewOthers { get; set; } = false;

    /// <summary>Permitir /recap/{año}?demo=1 con datos ficticios sin iniciar sesión.</summary>
    public bool EnableDemo { get; set; } = true;
}
