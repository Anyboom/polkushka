/** API домена друзей — тонкие обёртки над единым http-клиентом
 *  (контракт Mirage: namespace /api, см. API-контракт бандла). */
import { http } from "@/common/api/http";

import type { FeedEntry, FriendDetail, FriendUser, FriendsState } from "../types/friends.types";

/** GET /friends — друзья, входящие и исходящие заявки */
export function fetchFriendsState(): Promise<FriendsState> {
  return http<FriendsState>("friends");
}

/** POST /friends — добавить в друзья (в демо заявка принимается сразу) */
export function addFriend(id: string): Promise<FriendUser> {
  return http<FriendUser>("friends", { method: "POST", body: { id } });
}

/** DELETE /friends/:id — удалить из друзей (204) */
export function removeFriend(id: string): Promise<void> {
  return http<void>(`friends/${id}`, { method: "DELETE" });
}

/** POST /friend-requests/:id/accept — принять входящую заявку (204) */
export function acceptFriendRequest(id: string): Promise<void> {
  return http<void>(`friend-requests/${id}/accept`, { method: "POST" });
}

/** POST /friend-requests/:id/decline — отклонить входящую заявку (204) */
export function declineFriendRequest(id: string): Promise<void> {
  return http<void>(`friend-requests/${id}/decline`, { method: "POST" });
}

/** GET /friends/discover?q= — до 6 кандидатов (не друзья и не заявки); фильтр на сервере */
export function fetchDiscoverFriends(q: string): Promise<FriendUser[]> {
  return http<FriendUser[]>("friends/discover", { query: { q } });
}

/** GET /friends/feed — активность друзей (завершения/начала/добавления, топ-12) */
export function fetchFriendsFeed(): Promise<FeedEntry[]> {
  return http<FeedEntry[]>("friends/feed");
}

/** GET /friends/:id — полка друга; не найден → 404 (FetchError с сообщением сервера) */
export function fetchFriend(id: string): Promise<FriendDetail> {
  return http<FriendDetail>(`friends/${id}`);
}
