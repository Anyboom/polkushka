/** Доменные DTO библиотеки «Полкушки». Сущность MediaItem — общий словарь
 *  `@/common/types/media`; здесь только контракты фильтров и запросов. */
import type { ItemStatus, MediaType } from "@/common/types/media";

/** Фильтр типа: конкретный тип или «все» */
export type TypeFilter = MediaType | "all";

/** Фильтр статуса: конкретный статус или «все» */
export type StatusFilter = ItemStatus | "all";

/** Фильтры списка библиотеки (q синхронизируется с роутом ?q=) */
export interface LibraryFilters {
  type: TypeFilter;
  status: StatusFilter;
  /** Только избранные (fav: true) */
  favOnly: boolean;
  q: string;
}

/** Сортировка таблицы библиотеки */
export interface LibrarySort {
  key: "title" | "rating" | "progress" | "added";
  dir: 1 | -1;
}

/** Человекочитаемые подписи сортировок (total-line и заголовки) */
export const SORT_LABELS: Record<LibrarySort["key"], string> = {
  title: "по названию",
  rating: "по оценке",
  progress: "по прогрессу",
  added: "по дате добавления",
};

/** POST /items — создание позиции (инварианты done/doing достраивает сервер) */
export interface CreateItemDto {
  type: MediaType;
  title: string;
  creator?: string;
  year?: number | null;
  genre?: string;
  total?: number;
  status?: ItemStatus;
}

/** PATCH /items/:id — частичное обновление (включая правку карточки позиции) */
export interface UpdateItemDto {
  type?: MediaType;
  title?: string;
  creator?: string;
  year?: number | null;
  genre?: string;
  total?: number;
  progress?: number;
  status?: ItemStatus;
  rating?: number;
  fav?: boolean;
  notes?: string;
}
