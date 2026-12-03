using System.Text.Json;
using MediaBrowser.Common.Configuration;
using Microsoft.Extensions.Logging;

namespace Jellyfin.Plugin.Recap.Data;

/// <summary>
/// Registro propio de reproducciones: un fichero JSON Lines por año en la carpeta de datos del plugin.
/// </summary>
public class PlayLog
{
    private static readonly JsonSerializerOptions JsonOptions = new() { PropertyNamingPolicy = JsonNamingPolicy.CamelCase };
    private readonly object _lock = new();
    private readonly string _folder;
    private readonly ILogger<PlayLog> _logger;

    public PlayLog(IApplicationPaths paths, ILogger<PlayLog> logger)
    {
        _logger = logger;
        _folder = Path.Combine(paths.DataPath, "recap");
        Directory.CreateDirectory(_folder);
    }

    private string FileFor(int year) => Path.Combine(_folder, $"plays-{year}.jsonl");

    public void Append(PlayEvent ev)
    {
        var line = JsonSerializer.Serialize(ev, JsonOptions);
        lock (_lock)
        {
            try
            {
                File.AppendAllText(FileFor(ev.Ts.Year), line + "\n");
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Recap: no se pudo guardar la reproducción");
            }
        }
    }

    public List<PlayEvent> Read(int year, Guid userId)
    {
        var result = new List<PlayEvent>();
        // Incluimos los ficheros vecinos por diferencias de zona horaria en los bordes del año.
        foreach (var y in new[] { year - 1, year, year + 1 })
        {
            var file = FileFor(y);
            if (!File.Exists(file))
            {
                continue;
            }

            string[] lines;
            lock (_lock)
            {
                lines = File.ReadAllLines(file);
            }

            foreach (var line in lines)
            {
                if (string.IsNullOrWhiteSpace(line))
                {
                    continue;
                }

                try
                {
                    var ev = JsonSerializer.Deserialize<PlayEvent>(line, JsonOptions);
                    if (ev != null && ev.UserId == userId)
                    {
                        result.Add(ev);
                    }
                }
                catch (JsonException)
                {
                    // línea corrupta: se ignora
                }
            }
        }

        return result;
    }
}
