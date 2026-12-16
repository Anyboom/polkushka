/* Доменные сущности админ-раздела — контракт Mirage API (namespace /api). */
import type { MediaItem } from "@/common/types/media";

/** Роль аккаунта в админ-панели. */
export type AdminRole = "admin" | "user";

/** GET /admin/users — пользователь вместе с его полкой. */
export interface AdminUser {
  id: string;
  name: string;
  username: string;
  email: string;
  role: AdminRole;
  banned: boolean;
  bannedReason: string;
  /** ISO-дата YYYY-MM-DD */
  registered: string;
  /** ISO-дата YYYY-MM-DD */
  lastSeen: string;
  items: MediaItem[];
}

/** GET /admin/shares — публичная ссылка-снимок профиля. */
export interface ShareLink {
  code: string;
  owner: string;
  ownerUsername: string;
  includeTodo: boolean;
  includeNotes: boolean;
  /** ISO-дата YYYY-MM-DD */
  created: string;
  views: number;
  active: boolean;
}

/** GET /admin/audit — запись журнала действий модераторов. */
export interface AuditEntry {
  /** ISO-дата YYYY-MM-DD */
  at: string;
  actor: string;
  action: string;
  target: string;
  detail: string;
}

/** PATCH /admin/users/:id */
export interface PatchUserDto {
  role?: AdminRole;
  banned?: boolean;
  bannedReason?: string;
}

/** PATCH /admin/shares/:code */
export interface PatchShareDto {
  active?: boolean;
}

/** Фильтр списка пользователей — клиентский, как в демо. */
export type AdminFilter = "all" | "admin" | "banned" | "new" | "active";

/** Агрегаты полки одного пользователя (считаются на клиенте). */
export interface AdminUserStats {
  all: number;
  doing: number;
  done: number;
  /** средняя оценка по оценённым позициям, null — если оценок нет */
  avg: number | null;
}
