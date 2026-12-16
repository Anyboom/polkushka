/** Домен «Публичный профиль» — типы настроек ссылки и снимка полки. */
import type { MediaItem } from "@/common/types/media";

/** Настройки публичного профиля владельца (GET/PATCH /share/me) */
export interface SharePrefs {
  /** Как представить владельца на публичной странице */
  name: string;
  /** Показывать в снимке позиции со статусом «Запланировано» */
  showTodo: boolean;
  /** Показывать в снимке заметки к позициям */
  showNotes: boolean;
}

/** Частичное обновление настроек (PATCH /share/me) */
export interface UpdateSharePrefsDto {
  name?: string;
  showTodo?: boolean;
  showNotes?: boolean;
}

/** Результат POST /share — код новой ссылки и дата создания снимка */
export interface ShareLinkCreated {
  code: string;
  /** ISO-дата YYYY-MM-DD */
  createdAt: string;
}

/** Снимок полки по публичной ссылке (GET /share/:code); 404 → FetchError наружу */
export interface ShareSnapshot {
  code: string;
  /** Имя владельца на момент создания снимка */
  name: string;
  /** ISO-дата создания снимка YYYY-MM-DD */
  createdAt: string;
  showTodo: boolean;
  showNotes: boolean;
  /** Полка на момент ссылки (todo/notes отфильтрованы сервером по настройкам) */
  list: MediaItem[];
}
