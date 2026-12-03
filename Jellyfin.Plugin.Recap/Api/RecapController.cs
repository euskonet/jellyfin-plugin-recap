using System.Net.Mime;
using System.Reflection;
using System.Security.Claims;
using System.Text.RegularExpressions;
using Jellyfin.Plugin.Recap.Stats;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace Jellyfin.Plugin.Recap.Api;

/// <summary>
/// /recap/{año}         → página de stories
/// /recap/assets/{f}    → recursos estáticos
/// /recap/api/{año}     → estadísticas del usuario autenticado (JSON)
/// </summary>
[ApiController]
[Route("recap")]
public partial class RecapController : ControllerBase
{
    private const string UserIdClaim = "Jellyfin-UserId";
    private static readonly Assembly Asm = typeof(RecapController).Assembly;
    private readonly RecapStatsService _stats;

    public RecapController(RecapStatsService stats)
    {
        _stats = stats;
    }

    [HttpGet("")]
    [AllowAnonymous]
    public IActionResult Index()
    {
        var now = DateTime.Now;
        var year = now.Month == 1 ? now.Year - 1 : now.Year;
        return Redirect($"{Request.PathBase}/recap/{year}");
    }

    [HttpGet("{year:int}")]
    [AllowAnonymous]
    [Produces(MediaTypeNames.Text.Html)]
    public IActionResult Page([FromRoute] int year)
    {
        if (year < 2000 || year > 2100)
        {
            return NotFound();
        }

        var html = ReadResource("Web.index.html");
        if (html == null)
        {
            return NotFound();
        }

        var cfg = Plugin.Instance?.Configuration;
        var text = System.Text.Encoding.UTF8.GetString(html)
            .Replace("__RECAP_YEAR__", year.ToString(System.Globalization.CultureInfo.InvariantCulture), StringComparison.Ordinal)
            .Replace("__RECAP_DEMO__", cfg?.EnableDemo == false ? "false" : "true", StringComparison.Ordinal)
            .Replace("__RECAP_VERSION__", Asm.GetName().Version?.ToString() ?? "1", StringComparison.Ordinal);
        Response.Headers["Cache-Control"] = "no-cache";
        return Content(text, "text/html; charset=utf-8");
    }

    [HttpGet("assets/{*file}")]
    [AllowAnonymous]
    public IActionResult Asset([FromRoute] string file)
    {
        if (string.IsNullOrEmpty(file) || !SafePath().IsMatch(file))
        {
            return NotFound();
        }

        var data = ReadResource("Web." + file.Replace('/', '.'));
        if (data == null)
        {
            return NotFound();
        }

        var type = Path.GetExtension(file).ToLowerInvariant() switch
        {
            ".js" => "text/javascript; charset=utf-8",
            ".css" => "text/css; charset=utf-8",
            ".svg" => "image/svg+xml",
            ".png" => "image/png",
            ".html" => "text/html; charset=utf-8",
            _ => "application/octet-stream"
        };
        Response.Headers["Cache-Control"] = "public, max-age=3600";
        return File(data, type);
    }

    [HttpGet("api/{year:int}")]
    [Authorize]
    [Produces(MediaTypeNames.Application.Json)]
    public ActionResult<RecapStats> GetStats([FromRoute] int year, [FromQuery] Guid? user)
    {
        var claim = User.FindFirst(UserIdClaim)?.Value;
        if (!Guid.TryParse(claim, out var userId))
        {
            return Unauthorized();
        }

        if (user.HasValue && user.Value != userId)
        {
            var allow = Plugin.Instance?.Configuration.AllowAdminViewOthers == true;
            if (!allow || !User.IsInRole("Administrator"))
            {
                return Forbid();
            }

            userId = user.Value;
        }

        return Ok(_stats.Get(year, userId));
    }

    private static byte[]? ReadResource(string relative)
    {
        var name = $"{typeof(Plugin).Namespace}.{relative}";
        using var stream = Asm.GetManifestResourceStream(name);
        if (stream == null)
        {
            return null;
        }

        using var ms = new MemoryStream();
        stream.CopyTo(ms);
        return ms.ToArray();
    }

    [GeneratedRegex(@"^[a-zA-Z0-9_\-/]+\.[a-z0-9]+$")]
    private static partial Regex SafePath();
}
