/** Маршруты админ-панели: /admin/*. Журналируются только фактические
 *  изменения (ban/unban/promote/demote/clear_shelf/delete_user/share_revoke/
 *  share_restore/regen_demo) — как в демо. */
import { http } from "msw/http";
import type { MediaItem } from "@/common/types/media";

import type { AdminUser, ShareInfo } from "./dto";
import type { ShareRow, UserRow } from "../data/types";
import { db, findUser, logAudit, me } from "../data/state";
import { genCatalog } from "../data/catalog";
import { badRequest, noContent, notFound, ok, readBody } from "./shared";
import { AdminUserPatchSchema, ShareActivePatchSchema } from "./schemas";

const toAdminUser = (row: UserRow): AdminUser => {
  const { id, name, username, email, role, banned, bannedReason, registered, lastSeen, items } =
    row;
  return { id, name, username, email, role, banned, bannedReason, registered, lastSeen, items };
};

const toShareInfo = (row: ShareRow): ShareInfo => {
  const { code, owner, ownerUsername, includeTodo, includeNotes, created, views, active } = row;
  return { code, owner, ownerUsername, includeTodo, includeNotes, created, views, active };
};

export const adminHandlers = [
  http.get("*/api/admin/users", () => {
    const users = db().users;
    return ok(users.filter((row) => row.id !== "u0").map(toAdminUser));
  }),

  http.get<{ id: string }>("*/api/admin/users/:id", ({ params }) => {
    const row = findUser(params.id ?? "");
    return row ? ok(toAdminUser(row)) : notFound("Пользователь не найден");
  }),

  http.patch<{ id: string }>("*/api/admin/users/:id", async ({ request, params }) => {
    const id = params.id ?? "";
    const row = findUser(id);
    if (!row) return notFound("Пользователь не найден");
    const result = await readBody(request, AdminUserPatchSchema);
    if (!result.ok) return badRequest(result.error);
    const dto = result.data;

    const prevBanned = row.banned;
    const prevRole = row.role;

    if (dto.role !== undefined) row.role = dto.role;
    if (dto.banned !== undefined) {
      row.banned = dto.banned;
      row.bannedReason = dto.banned ? (dto.bannedReason ?? "Заблокирован модератором") : "";
    } else if (dto.bannedReason !== undefined) {
      row.bannedReason = dto.bannedReason;
    }

    // журнал — только по фактическим изменениям
    if (dto.banned !== undefined && dto.banned !== prevBanned) {
      logAudit(dto.banned ? "ban" : "unban", row.name, row.bannedReason);
    }
    if (dto.role !== undefined && dto.role !== prevRole) {
      logAudit(dto.role === "admin" ? "promote" : "demote", row.name);
    }
    return ok(toAdminUser(row));
  }),

  http.delete<{ id: string }>("*/api/admin/users/:id/items", ({ params }) => {
    const id = params.id ?? "";
    const row = findUser(id);
    if (!row) return notFound("Пользователь не найден");
    row.items = [] satisfies MediaItem[];
    logAudit("clear_shelf", row.name);
    return ok(toAdminUser(row));
  }),

  http.delete<{ id: string }>("*/api/admin/users/:id", ({ params }) => {
    const id = params.id ?? "";
    const row = findUser(id);
    if (!row) return notFound("Пользователь не найден");
    db().users = db().users.filter((candidate) => candidate.id !== id);
    logAudit("delete_user", row.name);
    return noContent();
  }),

  http.get("*/api/admin/shares", () => ok(db().shares.map(toShareInfo))),

  http.patch<{ code: string }>("*/api/admin/shares/:code", async ({ request, params }) => {
    const code = params.code ?? "";
    const share = db().shares.find((row) => row.code === code);
    if (!share) return notFound("Ссылка не найдена");
    const result = await readBody(request, ShareActivePatchSchema);
    if (!result.ok) return badRequest(result.error);
    const nextActive = result.data.active ?? !share.active; // без явного значения — toggle
    if (nextActive !== share.active) {
      share.active = nextActive;
      logAudit(nextActive ? "share_restore" : "share_revoke", share.owner, code);
      return ok(toShareInfo(share));
    }
    return ok(toShareInfo(share));
  }),

  http.get("*/api/admin/audit", () => ok(db().audits)),

  http.post("*/api/admin/demo/regen", () => {
    const generated = genCatalog();
    db().users = [me(), ...generated.users];
    db().shares = generated.shares;
    logAudit("regen_demo", "демо-данные"); // журнал при регенерации сохраняется
    return ok({ users: generated.users.length, shares: generated.shares.length });
  }),
];
