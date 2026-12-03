using System.Globalization;
using Jellyfin.Plugin.Recap.Configuration;
using MediaBrowser.Common.Configuration;
using MediaBrowser.Common.Plugins;
using MediaBrowser.Model.Plugins;
using MediaBrowser.Model.Serialization;

namespace Jellyfin.Plugin.Recap;

/// <summary>
/// Plugin "Recap": resumen anual en formato stories, servido en /recap/{año}.
/// </summary>
public class Plugin : BasePlugin<PluginConfiguration>, IHasWebPages
{
    public Plugin(IApplicationPaths applicationPaths, IXmlSerializer xmlSerializer)
        : base(applicationPaths, xmlSerializer)
    {
        Instance = this;
    }

    public static Plugin? Instance { get; private set; }

    public override string Name => "Recap";

    public override Guid Id => Guid.Parse("7b1f3c2e-5a4d-4e8b-9c61-2d0f8a9e7c41");

    public override string Description => "Resumen anual en stories con lo más visto y escuchado. Disponible en /recap/{año}.";

    public IEnumerable<PluginPageInfo> GetPages()
    {
        return new[]
        {
            new PluginPageInfo
            {
                Name = Name,
                EmbeddedResourcePath = string.Format(CultureInfo.InvariantCulture, "{0}.Configuration.configPage.html", GetType().Namespace)
            }
        };
    }
}
