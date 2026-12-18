/* Публичный API модуля Admin: наружу — только отсюда (FEOD: глубокие импорты
 * внутрь модуля запрещены). */

import type { RouteRecordRaw } from "vue-router";

import { ROUTES } from "@/common/constants/routes";

/* Корневой экран админ-раздела */
export { default as AdminView } from "./components/AdminView.vue";

/* Сервер-стейт + клиентские фильтры/агрегаты */
export {
  adminKeys,
  adminUserStats,
  filterAdminUsers,
  isRecent,
  useAdminAudit,
  useAdminShares,
  useAdminUser,
  useAdminUsers,
  useClearShelf,
  useDeleteUser,
  usePatchShare,
  usePatchUser,
  useRegenDemo,
} from "./composables/useAdmin";
export type { AdminFilter } from "./composables/useAdmin";

/* Доменные сущности и DTO */
export type {
  AdminRole,
  AdminUser,
  AdminUserStats,
  AuditEntry,
  PatchShareDto,
  PatchUserDto,
  ShareLink,
} from "./types/admin.types";

/* API (используется композаблами useAdmin) */
export { fetchAdminAudit, fetchAdminShares, fetchAdminUser, fetchAdminUsers } from "./api/adminApi";

/* Роуты (страницы модуля может импортировать только index.ts — правило FEOD).
   Два пути ведут на одну страницу: /admin (Обзор) и /admin/:tab
   (users|shares|system; невалидный tab трактуется в AdminView как dashboard). */
export const adminRoutes: RouteRecordRaw[] = [
  {
    path: "/admin",
    name: ROUTES.ADMIN,
    component: () => import("./pages/admin.vue"),
    meta: { layout: "shell", title: "Админ-панель" },
  },
  {
    path: "/admin/:tab",
    name: "admin-tab",
    component: () => import("./pages/admin.vue"),
    meta: { layout: "shell", title: "Админ-панель" },
  },
];
