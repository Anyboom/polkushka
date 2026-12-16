/** API домена «Публичный профиль» — тонкие обёртки над единым http-клиентом.
 *  GET /share/:code при несуществующем коде отдаёт 404 — наружу летит FetchError. */
import { http } from "@/common/api/http";

import type {
  ShareLinkCreated,
  SharePrefs,
  ShareSnapshot,
  UpdateSharePrefsDto,
} from "../types/share.types";

/** GET /share/me — настройки публичного профиля текущего пользователя */
export function fetchSharePrefs(): Promise<SharePrefs> {
  return http<SharePrefs>("share/me");
}

/** PATCH /share/me — частичное обновление настроек */
export function updateSharePrefs(dto: UpdateSharePrefsDto): Promise<SharePrefs> {
  return http<SharePrefs>("share/me", { method: "PATCH", body: dto });
}

/** POST /share — создаёт снимок текущей полки → { code, createdAt } */
export function createShareLink(): Promise<ShareLinkCreated> {
  return http<ShareLinkCreated>("share", { method: "POST" });
}

/** GET /share/:code — снимок полки по коду ссылки (404 → FetchError с телом .data) */
export function fetchShareSnapshot(code: string): Promise<ShareSnapshot> {
  return http<ShareSnapshot>(`share/${encodeURIComponent(code)}`);
}
