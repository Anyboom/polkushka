/* Публичный API модуля Dashboard (FEOD: наружу — только отсюда). */

import type { RouteRecordRaw } from "vue-router";

import { ROUTES } from "@/common/constants/routes";

/* Компоненты */
export { default as DashboardView } from "./components/DashboardView.vue";

/* Роуты (страницы модуля может импортировать только index.ts — правило FEOD) */
export const dashboardRoutes: RouteRecordRaw[] = [
  {
    path: "/",
    name: ROUTES.DASHBOARD,
    component: () => import("./pages/dashboard.vue"),
    meta: { layout: "shell", title: "Обзор" },
  },
];
