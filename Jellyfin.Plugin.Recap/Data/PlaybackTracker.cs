using System.Collections.Concurrent;
using MediaBrowser.Controller.Library;
using MediaBrowser.Controller.Session;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;

namespace Jellyfin.Plugin.Recap.Data;

/// <summary>
/// Escucha los eventos de reproducción del servidor y guarda cada reproducción en <see cref="PlayLog"/>.
/// </summary>
public sealed class PlaybackTracker : IHostedService
{
    private readonly ISessionManager _sessionManager;
    private readonly PlayLog _log;
    private readonly ILogger<PlaybackTracker> _logger;
    private readonly ConcurrentDictionary<string, (DateTime Start, long? StartTicks)> _open = new();

    public PlaybackTracker(ISessionManager sessionManager, PlayLog log, ILogger<PlaybackTracker> logger)
    {
        _sessionManager = sessionManager;
        _log = log;
        _logger = logger;
    }

    public Task StartAsync(CancellationToken cancellationToken)
    {
        _sessionManager.PlaybackStart += OnStart;
        _sessionManager.PlaybackStopped += OnStop;
        return Task.CompletedTask;
    }

    public Task StopAsync(CancellationToken cancellationToken)
    {
        _sessionManager.PlaybackStart -= OnStart;
        _sessionManager.PlaybackStopped -= OnStop;
        return Task.CompletedTask;
    }

    private static string Key(PlaybackProgressEventArgs e) => $"{e.Session?.Id}|{e.Item?.Id}";

    private void OnStart(object? sender, PlaybackProgressEventArgs e)
    {
        if (e.Item == null)
        {
            return;
        }

        _open[Key(e)] = (DateTime.UtcNow, e.PlaybackPositionTicks);
    }

    private void OnStop(object? sender, PlaybackStopEventArgs e)
    {
        try
        {
            var config = Plugin.Instance?.Configuration;
            if (config is { EnableTracking: false } || e.Item == null || e.Users == null || e.Users.Count == 0)
            {
                return;
            }

            var now = DateTime.UtcNow;
            DateTime start = now;
            long? startTicks = null;
            if (_open.TryRemove(Key(e), out var open))
            {
                start = open.Start;
                startTicks = open.StartTicks;
            }

            var wall = (now - start).TotalSeconds;
            double seconds = wall;
            if (e.PlaybackPositionTicks is long stopTicks && stopTicks > (startTicks ?? 0))
            {
                var byPosition = TimeSpan.FromTicks(stopTicks - (startTicks ?? 0)).TotalSeconds;
                // La posición descuenta pausas; el reloj evita saltos (seek) inflados.
                seconds = wall > 0 ? Math.Min(byPosition, wall) : byPosition;
            }

            if (e.Item.RunTimeTicks is long rt && rt > 0)
            {
                seconds = Math.Min(seconds, TimeSpan.FromTicks(rt).TotalSeconds * 1.05);
            }

            if (seconds < (config?.MinPlaySeconds ?? 30))
            {
                return;
            }

            foreach (var user in e.Users)
            {
                var ev = ItemMapper.ToEvent(e.Item);
                ev.Ts = start;
                ev.UserId = user.Id;
                ev.Seconds = Math.Round(seconds, 1);
                ev.Client = e.ClientName ?? e.Session?.Client;
                ev.Device = e.DeviceName ?? e.Session?.DeviceName;
                _log.Append(ev);
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Recap: error registrando la reproducción");
        }
    }
}
