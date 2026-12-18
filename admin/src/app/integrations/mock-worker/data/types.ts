/** Типы хранилища мок-бэкенда «Полкушки» (контракт совпадает с db/schema.sql). */
import type { MediaItem, MediaType } from "@/common/types/media";

export type Role = "admin" | "user";

/** Цели года по типам медиа (при отсутствии — дефолты MEDIA_TYPES) */
export type GoalMap = Record<MediaType, number>;

export interface SharePrefs {
  name: string;
  showTodo: boolean;
  showNotes: boolean;
}

export interface FriendLinks {
  friends: string[];
  incoming: string[];
  outgoing: string[];
}

export interface UserRow {
  id: string;
  name: string;
  username: string;
  email: string;
  /** Аватарка (data-URL); отсутствует — инициал */
  avatar?: string;
  /** мок: пароль в открытом виде, у сеемых пользователей отсутствует (любой) */
  password?: string;
  role: Role;
  banned: boolean;
  bannedReason: string;
  registered: string;
  lastSeen: string;
  items: MediaItem[];
  /** только у текущего пользователя u0 */
  sharePrefs?: SharePrefs;
  /** только у текущего пользователя u0 */
  friendLinks?: FriendLinks;
  /** только у текущего пользователя u0 */
  goals?: GoalMap;
}

export interface ShareRow {
  /** первичный ключ; совпадает с code */
  id: string;
  code: string;
  owner: string;
  ownerUsername: string;
  includeTodo: boolean;
  includeNotes: boolean;
  created: string;
  views: number;
  active: boolean;
  /** снимок полки на момент ссылки */
  list: MediaItem[];
}

export interface AuditRow {
  id: string;
  at: string;
  actor: string;
  action: string;
  target: string;
  detail: string;
}

export interface MockState {
  /** u0 — первый элемент; админ-каталог за ним */
  users: UserRow[];
  shares: ShareRow[];
  audits: AuditRow[];
  /** id текущего пользователя сессии; null — не авторизован */
  session: string | null;
}
