/** Клиентский UI-стейт библиотеки: только фильтры и сортировка.
 *  Серверные данные (список позиций) в Pinia НЕ дублируются — они живут
 *  в кэше TanStack Query; q живёт в роуте (?q=), не здесь. */
import { ref } from "vue";
import { defineStore } from "pinia";

import type { LibrarySort, StatusFilter, TypeFilter } from "../types/library.types";

export const useLibraryStore = defineStore("library", () => {
  const type = ref<TypeFilter>("all");
  const status = ref<StatusFilter>("all");
  const favOnly = ref(false);
  const sort = ref<LibrarySort>({ key: "added", dir: -1 });

  function setType(next: TypeFilter) {
    type.value = next;
  }

  function setStatus(next: StatusFilter) {
    status.value = next;
  }

  function setFavOnly(next: boolean) {
    favOnly.value = next;
  }

  /** Повторный клик по той же колонке разворачивает направление;
   *  новая колонка: title — по возрастанию, остальные — по убыванию (как в демо). */
  function toggleSort(key: LibrarySort["key"]) {
    if (sort.value.key === key) {
      sort.value = { key, dir: sort.value.dir === 1 ? -1 : 1 };
      return;
    }
    sort.value = { key, dir: key === "title" ? 1 : -1 };
  }

  function reset() {
    type.value = "all";
    status.value = "all";
    favOnly.value = false;
  }

  return { type, status, favOnly, sort, setType, setStatus, setFavOnly, toggleSort, reset };
});
