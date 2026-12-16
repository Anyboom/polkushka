/* Публичный API модуля Library: наружу — только отсюда (FEOD: глубокие импорты
 * внутрь модуля запрещены). Dashboard/Stats/Share/Friends берут агрегаты здесь. */

import type { RouteRecordRaw } from "vue-router";

import { ROUTES } from "@/common/constants/routes";

/* Композаблы сервер-стейта */
export {
  applyLibraryFilters,
  libraryKeys,
  useCreateItem,
  useDeleteItem,
  useFilteredItems,
  useImportItems,
  useItem,
  useItems,
  useUpdateItem,
} from "./composables/useLibrary";

/* Клиентский UI-стейт (фильтры/сортировка) */
export { useLibraryStore } from "./store/libraryStore";

/* Агрегаты: чистые функции + реактивная обёртка */
export {
  avgRatingOf,
  byType,
  doneTotalOf,
  doneYearOf,
  doingOf,
  formatAvg,
  genreCounts,
  goals,
  monthBins,
  statsAll,
  todoOf,
  useMediaStats,
  weeklyBins,
} from "./composables/useMediaStats";
export type {
  Bins,
  GenreCount,
  GoalRow,
  MediaStats,
  StatCounts,
} from "./composables/useMediaStats";

/* Доменные DTO */
export type {
  CreateItemDto,
  LibraryFilters,
  LibrarySort,
  StatusFilter,
  TypeFilter,
  UpdateItemDto,
} from "./types/library.types";
export { SORT_LABELS } from "./types/library.types";

/* API-функции (нужны модулям Friends/Share/Admin для читаемых срезов полки) */
export {
  createItem,
  deleteItem,
  fetchItems,
  importItems,
  isExportPayload,
  updateItem,
} from "./api/libraryApi";

/* Компоненты */
export { default as CountCards } from "./components/CountCards.vue";
export { default as AddItemDialog } from "./components/AddItemDialog.vue";
export { default as ItemDetail } from "./components/ItemDetail.vue";
export { default as LibraryTable } from "./components/LibraryTable.vue";
export { default as LibraryTools } from "./components/LibraryTools.vue";
export { default as StatusSegmented } from "./components/StatusSegmented.vue";

/* Роуты (страницы модуля может импортировать только index.ts — правило FEOD) */
export const libraryRoutes: RouteRecordRaw[] = [
  {
    path: "/library",
    name: ROUTES.LIBRARY,
    component: () => import("./pages/library.vue"),
    meta: { layout: "shell", title: "Библиотека" },
  },
  {
    path: "/items/:id",
    name: ROUTES.ITEM,
    component: () => import("./pages/item.vue"),
    meta: { layout: "shell", title: "Позиция" },
  },
];
