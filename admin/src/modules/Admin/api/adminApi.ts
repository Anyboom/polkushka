/** API домена админки — тонкие обёртки над единым http-клиентом. */
import { http } from "@/common/api/http";

import type {
  AdminUser,
  AuditEntry,
  PatchShareDto,
  PatchUserDto,
  ShareLink,
} from "../types/admin.types";

/** GET /admin/users — все пользователи с полками (фильтры/поиск — на клиенте) */
export function fetchAdminUsers(): Promise<AdminUser[]> {
  return http<AdminUser[]>("admin/users");
}

/** GET /admin/users/:id */
export function fetchAdminUser(id: string): Promise<AdminUser> {
  return http<AdminUser>(`admin/users/${id}`);
}

/** PATCH /admin/users/:id — роль, блокировка и её причина */
export function patchUser(id: string, dto: PatchUserDto): Promise<AdminUser> {
  return http<AdminUser>(`admin/users/${id}`, { method: "PATCH", body: dto });
}

/** DELETE /admin/users/:id */
export function deleteUser(id: string): Promise<void> {
  return http<void>(`admin/users/${id}`, { method: "DELETE" });
}

/** DELETE /admin/users/:id/items — полка очищена, сервер возвращает пользователя */
export function clearShelf(id: string): Promise<AdminUser> {
  return http<AdminUser>(`admin/users/${id}/items`, { method: "DELETE" });
}

/** GET /admin/shares */
export function fetchAdminShares(): Promise<ShareLink[]> {
  return http<ShareLink[]>("admin/shares");
}

/** PATCH /admin/shares/:code — отзыв/восстановление ссылки */
export function patchShare(code: string, dto: PatchShareDto): Promise<ShareLink> {
  return http<ShareLink>(`admin/shares/${code}`, { method: "PATCH", body: dto });
}

/** GET /admin/audit */
export function fetchAdminAudit(): Promise<AuditEntry[]> {
  return http<AuditEntry[]>("admin/audit");
}

/** POST /admin/demo/regen — пересоздание демо-пользователей и ссылок */
export function regenDemo(): Promise<void> {
  return http<void>("admin/demo/regen", { method: "POST" });
}
