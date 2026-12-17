/* Публичный API модуля Auth (FEOD: наружу — только отсюда). */

export { serverError, useRegister } from "./composables/useAuth";
export { LoginSchema, RegisterSchema } from "./schemas";
export type { LoginInput, LoginOutput, RegisterOutput } from "./schemas";

import type { RouteRecordRaw } from "vue-router";

import { ROUTES } from "@/common/constants/routes";

/* Роуты: гостевые страницы вне AppShell */
export const authRoutes: RouteRecordRaw[] = [
  {
    path: "/login",
    name: ROUTES.AUTH_LOGIN,
    component: () => import("./pages/login.vue"),
    meta: { layout: "guest", title: "Вход" },
  },
  {
    path: "/register",
    name: ROUTES.AUTH_REGISTER,
    component: () => import("./pages/register.vue"),
    meta: { layout: "guest", title: "Регистрация" },
  },
];
