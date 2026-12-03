using Jellyfin.Data.Enums;
using MediaBrowser.Controller.Entities;
using MediaBrowser.Controller.Library;

namespace Jellyfin.Plugin.Recap.Data;

/// <summary>
/// Estimación cuando no hay histórico: usa la fecha de última reproducción y el contador de reproducciones.
/// </summary>
public class UserDataSource
{
    private readonly ILibraryManager _libraryManager;
    private readonly IUserManager _userManager;
    private readonly IUserDataManager _userDataManager;

    public UserDataSource(ILibraryManager libraryManager, IUserManager userManager, IUserDataManager userDataManager)
    {
        _libraryManager = libraryManager;
        _userManager = userManager;
        _userDataManager = userDataManager;
    }

    public List<PlayEvent> Read(int year, Guid userId)
    {
        var result = new List<PlayEvent>();
        var user = _userManager.GetUserById(userId);
        if (user == null)
        {
            return result;
        }

        var items = _libraryManager.GetItemList(new InternalItemsQuery(user)
        {
            IncludeItemTypes = new[] { BaseItemKind.Movie, BaseItemKind.Episode, BaseItemKind.Audio },
            Recursive = true,
            IsVirtualItem = false
        });

        foreach (var item in items)
        {
            var data = _userDataManager.GetUserData(user, item);
            if (data?.LastPlayedDate is not DateTime last || last.Year < year - 1 || last.Year > year + 1)
            {
                continue;
            }

            var plays = Math.Clamp(data.PlayCount, 1, 50);
            var runtime = item.RunTimeTicks is long rt && rt > 0 ? TimeSpan.FromTicks(rt).TotalSeconds : 0;
            if (runtime <= 0)
            {
                continue;
            }

            for (var i = 0; i < plays; i++)
            {
                var ev = ItemMapper.ToEvent(item);
                ev.UserId = userId;
                ev.Ts = DateTime.SpecifyKind(last, DateTimeKind.Utc);
                ev.Seconds = runtime;
                result.Add(ev);
            }
        }

        return result;
    }
}
