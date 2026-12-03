using Jellyfin.Plugin.Recap.Data;
using Jellyfin.Plugin.Recap.Stats;
using MediaBrowser.Controller;
using MediaBrowser.Controller.Plugins;
using Microsoft.Extensions.DependencyInjection;

namespace Jellyfin.Plugin.Recap;

public class PluginServiceRegistrator : IPluginServiceRegistrator
{
    public void RegisterServices(IServiceCollection serviceCollection, IServerApplicationHost applicationHost)
    {
        serviceCollection.AddSingleton<PlayLog>();
        serviceCollection.AddSingleton<PlaybackReportingSource>();
        serviceCollection.AddSingleton<UserDataSource>();
        serviceCollection.AddSingleton<RecapStatsService>();
        serviceCollection.AddHostedService<PlaybackTracker>();
    }
}
