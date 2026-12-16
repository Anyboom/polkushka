/** Доменные типы модуля Friends (порт friendsState/friendUser из демо app.js). */
import type { MediaItem } from "@/common/types/media";

/** Пользователь в списках друзей и заявок — без полки (GET /friends, /friends/discover) */
export interface FriendUser {
  id: string;
  name: string;
  username: string;
}

/** Состояние дружеских связей текущего пользователя */
export interface FriendsState {
  friends: FriendUser[];
  incoming: FriendUser[];
  outgoing: FriendUser[];
}

/** Полка друга: профиль + позиции (GET /friends/:id; 404 — пользователя нет) */
export interface FriendDetail extends FriendUser {
  items: MediaItem[];
}

/** Запись ленты друзей: чей элемент и что завершил (GET /friends/feed) */
export interface FeedEntry {
  user: { id: string; name: string };
  item: MediaItem;
}
