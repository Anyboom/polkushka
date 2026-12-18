import { createRouter, createWebHistory, type RouteRecordRaw } from "vue-router";

import { queryClient } from "@/app/config/query";
import { ROUTES } from "@/common/constants/routes";
import { authRoutes } from "@/modules/Auth";
import { dashboardRoutes } from "@/modules/Dashboard";
import { libraryRoutes } from "@/modules/Library";
import { statsRoutes } from "@/modules/Stats";
import { friendsRoutes } from "@/modules/Friends";
import { shareRoutes } from "@/modules/Share";
import { adminRoutes } from "@/modules/Admin";
import { profileRoutes } from "@/modules/Profile";
import { fetchMe, sessionKeys } from "@/modules/Session";

const routes: RouteRecordRaw[] = [
  ...authRoutes,
  ...dashboardRoutes,
  ...libraryRoutes,
  ...statsRoutes,
  ...friendsRoutes,
  ...shareRoutes,
  ...adminRoutes,
  ...profileRoutes,
  {
    path: "/:pathMatch(.*)*",
    name: ROUTES.NOT_FOUND,
    component: () => import("@/pages/[...404].vue"),
    meta: { layout: "shell" },
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

/* Гард сессии: /me проверяется одним кэшируемым запросом. Гостевые
   страницы (/login, /register, публичный /p/:code) не требуют входа;
   авторизованных на auth-страницах отправляем на Обзор. */
const PUBLIC_ROUTES: ReadonlySet<string> = new Set([
  ROUTES.AUTH_LOGIN,
  ROUTES.AUTH_REGISTER,
  ROUTES.PUBLIC,
]);

router.beforeEach(async (to) => {
  const authed = await queryClient
    .ensureQueryData({ queryKey: sessionKeys.me(), queryFn: fetchMe })
    .then(() => true)
    .catch(() => false);

  if (PUBLIC_ROUTES.has(String(to.name))) {
    return authed ? { name: ROUTES.DASHBOARD } : true;
  }
  if (!authed) {
    return { name: ROUTES.AUTH_LOGIN, query: to.fullPath === "/" ? {} : { from: to.fullPath } };
  }
  return true;
});

export default router;
