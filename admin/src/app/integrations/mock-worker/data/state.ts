/** Хранилище мока: ленивый сид, доступ к текущему пользователю и каталогу. */
import type { MediaItem } from "@/common/types/media";

import { MEDIA_TYPE_KEYS, MEDIA_TYPES } from "@/common/constants/media";

import { genCatalog } from "./catalog";
import { SEED } from "./shelf-seed";
import type { FriendLinks, MockState, SharePrefs, UserRow } from "./types";
import type { GoalMap } from "./types";

export const AUDIT_LIMIT = 60;

export const DEFAULT_PREFS: SharePrefs = { name: "Саша", showTodo: false, showNotes: false };
export const DEFAULT_LINKS: FriendLinks = { friends: [], incoming: [], outgoing: [] };

let state: MockState | null = null;

/** Ленивая инициализация: сид выполняется один раз на загрузку страницы */
export function db(): MockState {
  if (state) return state;
  const generated = genCatalog();
  const me: UserRow = {
    id: "u0",
    name: DEFAULT_PREFS.name,
    username: "sasha",
    email: "sasha@example.com",
    role: "user",
    banned: false,
    bannedReason: "",
    registered: "2026-01-12",
    lastSeen: "2026-12-18",
    items: SEED.map((item) => ({ ...item })),
    sharePrefs: { ...DEFAULT_PREFS },
    friendLinks: { friends: ["u5", "u9"], incoming: ["u12"], outgoing: [] },
    goals: Object.fromEntries(MEDIA_TYPE_KEYS.map((t) => [t, MEDIA_TYPES[t].goal])) as GoalMap,
  };
  state = {
    users: [me, ...generated.users],
    shares: generated.shares,
    audits: [],
    // dev-удобство: мок сеет уже авторизованную сессию — login видно после «Выйти»
    session: me.id,
  };
  return state;
}

/** Полный сброс состояния (перезагрузка страницы и так пересеивает) */
export function resetDb(): void {
  state = null;
}

/* ---------- доступ к сущностям ---------- */

/** Текущий пользователь (u0) — первый элемент каталога */
export function me(): UserRow {
  const row = db().users[0];
  if (!row) throw new Error("mock-worker: пользователь u0 не засеян");
  return row;
}

/** Пользователь активной сессии; null — не авторизован */
export function sessionUser(): UserRow | null {
  const state = db();
  if (!state.session) return null;
  return state.users.find((row) => row.id === state.session) ?? state.users[0] ?? null;
}

export function findUser(id: string): UserRow | undefined {
  return db().users.find((row) => row.id === id);
}

/** Каталог без текущего пользователя */
export function adminUsers(): UserRow[] {
  return db().users.filter((row) => row.id !== "u0");
}

export function linksOf(row: UserRow): FriendLinks {
  return row.friendLinks ?? DEFAULT_LINKS;
}

export function prefsOf(row: UserRow): SharePrefs {
  return row.sharePrefs ?? DEFAULT_PREFS;
}

/** Замена полки текущего пользователя целиком */
export function setMeItems(items: MediaItem[]): void {
  me().items = items;
}

/** Сегодняшняя ISO-дата (YYYY-MM-DD) — часы мока считаются от неё */
export const todayIso = (): string => new Date().toISOString().slice(0, 10);

/** Журнал модератора: новый сверху, хранить до 60 записей (как в демо) */
export function logAudit(action: string, target: string, detail = ""): void {
  const audits = db().audits;
  audits.unshift({
    id: "a" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    at: new Date().toISOString().slice(0, 10),
    actor: me().name,
    action,
    target,
    detail,
  });
  while (audits.length > AUDIT_LIMIT) audits.pop();
}
