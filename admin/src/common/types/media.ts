/** Типы медиа «Полкушки» — общий словарь всех доменных модулей. */

export type MediaType = "book" | "series" | "film" | "game";

export type ItemStatus = "todo" | "doing" | "paused" | "done" | "dropped";

/** Позиция полки — поля 1:1 с таблицей `items` из db/schema.sql */
export interface MediaItem {
  id: string;
  type: MediaType;
  title: string;
  creator: string;
  year: number | null;
  genre: string;
  /** Общий объём; 0 = размер неизвестен */
  total: number;
  progress: number;
  status: ItemStatus;
  /** 0–5; 0 = не оценено */
  rating: number;
  /** ISO-дата YYYY-MM-DD */
  added: string;
  finished: string | null;
  /** Последняя активность */
  last: string | null;
  fav: boolean;
  notes: string;
}
