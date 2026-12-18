/** Маршруты друзей: /friends*, /friend-requests/*. Статические пути
 *  (/friends/feed, /friends/discover) объявлены раньше параметрического
 *  /friends/:id — MSW матчит по порядку регистрации. */
import { http } from "msw/http";

import type { FriendUser } from "./dto";
import { adminUsers, findUser, linksOf, me } from "../data/state";
import { badRequest, noContent, notFound, ok, readBody } from "./shared";
import { AddFriendSchema } from "./schemas";

const toFriendUser = (row: NonNullable<ReturnType<typeof findUser>>): FriendUser => ({
  id: row.id,
  name: row.name,
  username: row.username,
});

const resolveFriends = (ids: string[]): FriendUser[] =>
  ids.flatMap((id) => {
    const row = findUser(id);
    return row ? [toFriendUser(row)] : [];
  });

/** Заявка в друзья: принимает/отклоняет входящую заявку текущего пользователя */
const applyFriendRequest = (id: string, accept: boolean): Response => {
  const links = linksOf(me());
  if (!links.incoming.includes(id)) return notFound("Заявка не найдена");
  me().friendLinks = {
    friends: accept ? [...links.friends, id] : links.friends,
    incoming: links.incoming.filter((x) => x !== id),
    outgoing: links.outgoing,
  };
  return noContent();
};

export const friendsHandlers = [
  http.get("*/api/friends", () => {
    const links = linksOf(me());
    return ok({
      friends: resolveFriends(links.friends),
      incoming: resolveFriends(links.incoming),
      outgoing: resolveFriends(links.outgoing),
    });
  }),

  http.post("*/api/friends", async ({ request }) => {
    const result = await readBody(request, AddFriendSchema);
    if (!result.ok) return badRequest(result.error);
    const id = result.data.id;
    const meRow = me();
    const links = linksOf(meRow);
    if (id === meRow.id) return badRequest("Нельзя добавить в друзья самого себя");
    const row = findUser(id);
    if (!row) return notFound("Пользователь не найден");
    if (links.friends.includes(id)) return badRequest("Пользователь уже в друзьях");
    meRow.friendLinks = {
      friends: [...links.friends, id],
      incoming: links.incoming.filter((x) => x !== id),
      outgoing: links.outgoing,
    };
    return ok(toFriendUser(row), 201);
  }),

  http.get("*/api/friends/feed", () => {
    const links = linksOf(me());
    const feed = links.friends
      .flatMap((id) => {
        const row = findUser(id);
        return row ? [row] : [];
      })
      .flatMap((row) =>
        row.items.flatMap((item) => {
          /* Завершение — самое сильное событие; для «в работе» — начало,
           * для остального — добавление на полку. */
          if (item.status === "done" && item.finished)
            return [{ user: toFriendUser(row), item, event: "finished", at: item.finished }];
          if (item.status === "doing")
            return [
              { user: toFriendUser(row), item, event: "started", at: item.last ?? item.added },
            ];
          return item.added
            ? [{ user: toFriendUser(row), item, event: "added", at: item.added }]
            : [];
        }),
      )
      .sort((a, b) => b.at.localeCompare(a.at))
      .slice(0, 12);
    return ok(feed);
  }),

  http.get("*/api/friends/discover", ({ request }) => {
    const links = linksOf(me());
    const known = new Set([...links.friends, ...links.incoming, ...links.outgoing]);
    const rawQ = new URL(request.url).searchParams.get("q");
    const q = rawQ?.trim().toLowerCase() ?? "";
    const found = adminUsers()
      .filter(
        (row) =>
          !known.has(row.id) && (!q || `${row.name} ${row.username}`.toLowerCase().includes(q)),
      )
      .slice(0, 6)
      .map(toFriendUser);
    return ok(found);
  }),

  http.delete<{ id: string }>("*/api/friends/:id", ({ params }) => {
    const links = linksOf(me());
    const id = params.id ?? "";
    if (!links.friends.includes(id)) return notFound("Пользователя нет в друзьях");
    me().friendLinks = { ...links, friends: links.friends.filter((x) => x !== id) };
    return noContent();
  }),

  http.get<{ id: string }>("*/api/friends/:id", ({ params }) => {
    const row = findUser(params.id ?? "");
    if (!row) return notFound("Пользователь не найден");
    return ok({ ...toFriendUser(row), items: row.items });
  }),

  http.post<{ id: string }>("*/api/friend-requests/:id/accept", ({ params }) =>
    applyFriendRequest(params.id ?? "", true),
  ),
  http.post<{ id: string }>("*/api/friend-requests/:id/decline", ({ params }) =>
    applyFriendRequest(params.id ?? "", false),
  ),
];
