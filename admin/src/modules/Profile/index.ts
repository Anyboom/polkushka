/* Публичный API модуля Profile: наружу — только отсюда (FEOD: глубокие
 * импорты внутрь модуля запрещены). Домен сессии (/me*) живёт в modules/Session —
 * здесь только страница и её композиция. */

import type { RouteRecordRaw } from "vue-router";

import { ROUTES } from "@/common/constants/routes";

/* Роуты (страницы модуля может импортировать только index.ts — правило FEOD) */
export const profileRoutes: RouteRecordRaw[] = [
  {
    path: "/profile",
    name: ROUTES.PROFILE,
    component: () => import("./pages/profile.vue"),
    meta: { layout: "shell", title: "Профиль" },
  },
];

/* Корневой экран профиля */
export { default as ProfileView } from "./components/ProfileView.vue";
