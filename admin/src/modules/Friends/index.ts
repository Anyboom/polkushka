/* Публичный API модуля Friends: наружу — только отсюда (FEOD: глубокие импорты
 * внутрь модуля запрещены). AppShell берёт useFriendRequestsCount,
 * роутер — friendsRoutes. */

import type { RouteRecordRaw } from "vue-router";

import { ROUTES } from "@/common/constants/routes";

/* Компоненты */
export { default as FriendsView } from "./components/FriendsView.vue";
export { default as FriendShelf } from "./components/FriendShelf.vue";

/* Композаблы и ключи запросов */
export {
  friendsKeys,
  useAcceptRequest,
  useAddFriend,
  useDeclineRequest,
  useDiscoverFriends,
  useFriend,
  useFriendRequestsCount,
  useFriendsFeed,
  useFriendsState,
  useRemoveFriend,
} from "./composables/useFriends";

/* Доменные типы */
export type { FeedEntry, FriendDetail, FriendUser, FriendsState } from "./types/friends.types";

/* Роуты (страницы модуля может импортировать только index.ts — правило FEOD) */
export const friendsRoutes: RouteRecordRaw[] = [
  {
    path: "/friends",
    name: ROUTES.FRIENDS,
    component: () => import("./pages/friends.vue"),
    meta: { layout: "shell", title: "Друзья" },
  },
  {
    path: "/friends/:id",
    name: ROUTES.FRIEND,
    component: () => import("./pages/friend.vue"),
    meta: { layout: "shell", title: "Полка друга" },
  },
];
