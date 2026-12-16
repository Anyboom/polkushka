import type { ItemStatus, MediaType } from "../types/media";

/** Метки типов — как в демо (app.js, TYPES) */
export const MEDIA_TYPES: Record<
  MediaType,
  { one: string; many: string; unit: string; creator: string; goal: number }
> = {
  book: { one: "Книга", many: "Книги", unit: "стр.", creator: "Автор", goal: 24 },
  series: { one: "Сериал", many: "Сериалы", unit: "сер.", creator: "Создатель", goal: 12 },
  film: { one: "Фильм", many: "Фильмы", unit: "мин", creator: "Режиссёр", goal: 30 },
  game: { one: "Игра", many: "Игры", unit: "ч", creator: "Студия", goal: 8 },
};

export const MEDIA_TYPE_KEYS = Object.keys(MEDIA_TYPES) as MediaType[];

/** Метки статусов — как в демо (app.js, STATUS) */
export const ITEM_STATUS: Record<
  ItemStatus,
  { label: string; pill: "" | "acc" | "warn" | "pos" | "neg" }
> = {
  todo: { label: "Запланировано", pill: "" },
  doing: { label: "В работе", pill: "acc" },
  paused: { label: "На паузе", pill: "warn" },
  done: { label: "Завершено", pill: "pos" },
  dropped: { label: "Брошено", pill: "neg" },
};

export const ITEM_STATUS_KEYS = Object.keys(ITEM_STATUS) as ItemStatus[];

/** Порядок статусов на публичной полке */
export const STATUS_ORDER: ItemStatus[] = ["doing", "paused", "todo", "done", "dropped"];
