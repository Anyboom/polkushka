import { createRouter, createWebHistory, type RouteRecordRaw } from "vue-router";

import { ROUTES } from "@/common/constants/routes";
import { dashboardRoutes } from "@/modules/Dashboard";
import { libraryRoutes } from "@/modules/Library";
import { statsRoutes } from "@/modules/Stats";
import { friendsRoutes } from "@/modules/Friends";
import { shareRoutes } from "@/modules/Share";
import { adminRoutes } from "@/modules/Admin";

const routes: RouteRecordRaw[] = [
  ...dashboardRoutes,
  ...libraryRoutes,
  ...statsRoutes,
  ...friendsRoutes,
  ...shareRoutes,
  ...adminRoutes,
  {
    path: "/:pathMatch(.*)*",
    name: ROUTES.NOT_FOUND,
    component: () => import("@/pages/[...404].vue"),
    meta: { layout: "shell" },
  },
];

export default createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});
