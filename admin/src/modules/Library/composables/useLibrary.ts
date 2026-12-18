/** Сервер-стейт библиотеки — TanStack Query v5. Ключи — фабрика из бандла:
 *  { all: ['items'], list: (f) => ['items', 'list', f], detail: (id) => ['items', id] }.
 *  GET /items/:id на сервере нет — деталь достаётся фильтрацией из getAll()
 *  (кэш уже прогрет списком). */
import { computed, toValue, type MaybeRefOrGetter, type Ref } from "vue";
import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseQueryReturnType,
} from "@tanstack/vue-query";

import type { MediaItem } from "@/common/types/media";

import { createItem, deleteItem, fetchItems, importItems, updateItem } from "../api/libraryApi";
import type {
  LibraryFilters,
  LibrarySort,
  CreateItemDto,
  UpdateItemDto,
} from "../types/library.types";

export const libraryKeys = {
  all: () => ["items"] as const,
  list: (filters?: unknown) => ["items", "list", filters] as const,
  detail: (id: string) => ["items", id] as const,
};

/** Список всей полки */
export function useItems() {
  return useQuery({
    queryKey: libraryKeys.all(),
    queryFn: fetchItems,
  });
}

/** Деталь позиции. `id` может быть '' в момент перехода — query выключен до появления. */
export function useItem(id: MaybeRefOrGetter<string>): UseQueryReturnType<MediaItem, Error> {
  const itemId = computed(() => toValue(id) ?? "");
  return useQuery({
    queryKey: computed(() => libraryKeys.detail(itemId.value)),
    enabled: computed(() => itemId.value !== ""),
    queryFn: async () => {
      const all = await fetchItems();
      const found = all.find((x) => x.id === itemId.value);
      if (!found) throw new Error("Позиция не найдена");
      return found;
    },
  });
}

/** Создание позиции; кэш ['items'] инвалидируется целиком (включая детали) */
export function useCreateItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateItemDto) => createItem(dto),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: libraryKeys.all() });
    },
  });
}

/** Массовый импорт файла экспорта (последовательные POST — приемлемо для мока) */
export function useImportItems() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (list: MediaItem[]) => importItems(list),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: libraryKeys.all() });
    },
  });
}

/** Обновление позиции: деталь обновляется сразу, список инвалидируется */
export function useUpdateItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdateItemDto }) => updateItem(id, dto),
    onSuccess: (updated) => {
      queryClient.setQueryData<MediaItem>(libraryKeys.detail(updated.id), updated);
      void queryClient.invalidateQueries({ queryKey: libraryKeys.all() });
    },
  });
}

/** Удаление позиции */
export function useDeleteItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteItem(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: libraryKeys.all() });
    },
  });
}

/** Фильтрация + сортировка списка на клиенте — порт filteredList() демо:
 *  поиск по title+creator+genre (lower-case); title — по алфавиту с учётом dir,
 *  rating/progress/added — по dir; прогресс-ключ = total ? progress/total : -1. */
export function applyLibraryFilters(
  list: MediaItem[],
  filters: Pick<LibraryFilters, "type" | "status" | "favOnly">,
  sort: LibrarySort,
  q: string,
): MediaItem[] {
  const query = q.trim().toLowerCase();
  const filtered = list.filter(
    (i) =>
      (filters.type === "all" || i.type === filters.type) &&
      (filters.status === "all" || i.status === filters.status) &&
      (!filters.favOnly || i.fav) &&
      (!query || `${i.title} ${i.creator} ${i.genre}`.toLowerCase().includes(query)),
  );
  const valueOf = (i: MediaItem) =>
    sort.key === "title"
      ? i.title.toLowerCase()
      : sort.key === "rating"
        ? i.rating
        : sort.key === "progress"
          ? i.total
            ? i.progress / i.total
            : -1
          : i.added;
  return filtered.sort((a, b) => {
    const x = valueOf(a);
    const y = valueOf(b);
    return (x < y ? -1 : x > y ? 1 : 0) * sort.dir;
  });
}

/** Удобный композит для страниц: список + применённые фильтры (клиентская фильтрация).
 *  Все входы — MaybeRefOrGetter, страницы передают computed/геттеры. */
export function useFilteredItems(
  items: MaybeRefOrGetter<MediaItem[]>,
  filters: MaybeRefOrGetter<Pick<LibraryFilters, "type" | "status" | "favOnly">>,
  sort: MaybeRefOrGetter<LibrarySort>,
  q: MaybeRefOrGetter<string>,
): Ref<MediaItem[]> {
  return computed(() =>
    applyLibraryFilters(toValue(items), toValue(filters), toValue(sort), toValue(q)),
  );
}
