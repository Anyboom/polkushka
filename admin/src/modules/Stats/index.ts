/* Публичный API модуля Stats: наружу — только отсюда (FEOD: глубокие импорты
 * внутрь модуля запрещены). Экран «Статистика» + его роут. */

import type { RouteRecordRaw } from "vue-router";

import { ROUTES } from "@/common/constants/routes";

export { default as StatsView } from "./components/StatsView.vue";

/* Роуты (страницы модуля может импортировать только index.ts — правило FEOD) */
export const statsRoutes: RouteRecordRaw[] = [
  {
    path: "/stats",
    name: ROUTES.STATS,
    component: () => import("./pages/stats.vue"),
    meta: { layout: "shell", title: "Статистика" },
  },
];
