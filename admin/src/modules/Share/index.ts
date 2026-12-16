/* Публичный API модуля Share: наружу — только отсюда (FEOD: глубокие импорты
 * внутрь модуля запрещены). Экран настроек ссылки, тело публичной страницы,
 * сервер-стейт снимка и роуты /share и /p/:code. */

import type { RouteRecordRaw } from "vue-router";

import { ROUTES } from "@/common/constants/routes";

/* Компоненты */
export { default as PublicProfileView } from "./components/PublicProfileView.vue";
export { default as ShareSettingsView } from "./components/ShareSettingsView.vue";

/* Композаблы сервер-стейта */
export {
  shareKeys,
  useCreateShareLink,
  useSharePrefs,
  useShareSnapshot,
  useUpdateSharePrefs,
} from "./composables/useShare";

/* Доменные типы */
export type {
  ShareLinkCreated,
  SharePrefs,
  ShareSnapshot,
  UpdateSharePrefsDto,
} from "./types/share.types";

/* Роуты (страницы модуля может импортировать только index.ts — правило FEOD) */
export const shareRoutes: RouteRecordRaw[] = [
  {
    path: "/share",
    name: ROUTES.SHARE,
    component: () => import("./pages/share.vue"),
    meta: { layout: "shell", title: "Публичный профиль" },
  },
  {
    path: "/p/:code",
    name: ROUTES.PUBLIC,
    component: () => import("./pages/public.vue"),
    meta: { layout: "guest", title: "Полкушка" },
  },
];
