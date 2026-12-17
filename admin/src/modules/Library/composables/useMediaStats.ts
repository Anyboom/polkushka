/** Агрегаты над полкой — порт производных величин демо (app.js: byType/doing/todo/
 *  doneYear/doneTotal/avg, weeklyBins, monthBins, genreCounts, statsAll, goalsData).
 *  Всё считается из строк-дат на клиенте, как в демо; сервер отдаёт сырые сущности. */
import { computed, type ComputedRef, type Ref } from "vue";

import { ITEM_STATUS_KEYS, MEDIA_TYPES, MEDIA_TYPE_KEYS } from "@/common/constants/media";
import type { ItemStatus, MediaItem, MediaType } from "@/common/types/media";
import { TRACKING_YEAR, fDec, inTrackingYear, mondayOf, parseIso } from "@/common/utilities/format";

const DAY_MS = 86_400_000;

export interface StatCounts {
  all: number;
  book: number;
  series: number;
  film: number;
  game: number;
}

export interface MediaStats {
  counts: StatCounts;
  statusCounts: Record<ItemStatus, number>;
  doing: number;
  todo: number;
  doneYear: number;
  doneTotal: number;
  avgRating: number | null;
  added7: number;
  done7: number;
  backlogDelta: number;
}

export interface Bins {
  labels: string[];
  values: number[];
}

export interface GenreCount {
  label: string;
  value: number;
}

export interface GoalRow {
  label: string;
  planned: number;
  spent: number;
}

/** Позиции конкретного типа */
export function byType(type: MediaType, list: MediaItem[]): MediaItem[] {
  return list.filter((i) => i.type === type);
}

/** «В работе» — по свежей активности (last || added, по убыванию) */
export function doingOf(list: MediaItem[]): MediaItem[] {
  return list
    .filter((i) => i.status === "doing")
    .sort((a, b) => String(b.last || b.added).localeCompare(String(a.last || a.added)));
}

/** «Запланировано» — по дате добавления (по убыванию) */
export function todoOf(list: MediaItem[]): MediaItem[] {
  return list
    .filter((i) => i.status === "todo")
    .sort((a, b) => String(b.added || "").localeCompare(String(a.added || "")));
}

/** Завершённые в календарный год «Полкушки» — по дате завершения (по убыванию) */
export function doneYearOf(list: MediaItem[]): MediaItem[] {
  return list
    .filter((i) => i.status === "done" && inTrackingYear(i.finished))
    .sort((a, b) => String(b.finished).localeCompare(String(a.finished)));
}

/** Все завершённые за всё время */
export function doneTotalOf(list: MediaItem[]): MediaItem[] {
  return list.filter((i) => i.status === "done");
}

/** Средняя оценка по оценённым позициям списка */
export function avgRatingOf(list: MediaItem[]): number | null {
  const rated = list.filter((i) => i.rating > 0);
  if (!rated.length) return null;
  return rated.reduce((sum, i) => sum + i.rating, 0) / rated.length;
}

/** Завершения по неделям (пн-недели): `weeks` последних недель, включая текущую.
 *  В декабре 2025 учитывается, чтобы первая неделя января не была пустой (как в демо). */
export function weeklyBins(list: MediaItem[], weeks = 10): Bins {
  const start = mondayOf(new Date());
  const labels: string[] = [];
  const values: number[] = [];
  for (let k = weeks - 1; k >= 0; k--) {
    const d = new Date(start);
    d.setDate(d.getDate() - 7 * k);
    values.push(0);
    labels.push(new Intl.DateTimeFormat("ru", { day: "numeric", month: "short" }).format(d));
  }
  const windowStart = start.getTime() - DAY_MS * 7 * (weeks - 1);
  for (const i of doneTotalOf(list)) {
    if (!i.finished) continue;
    if (!inTrackingYear(i.finished) && !i.finished.startsWith("2025-12")) continue;
    const diff = Math.floor(
      (mondayOf(parseIso(i.finished)).getTime() - windowStart) / (DAY_MS * 7),
    );
    if (diff >= 0 && diff < weeks) values[weeks - 1 - diff] = (values[weeks - 1 - diff] ?? 0) + 1;
  }
  return { labels, values };
}

/** Завершения по месяцам календарного года «Полкушки» (12 корзин) */
export function monthBins(list: MediaItem[]): Bins {
  const fmt = new Intl.DateTimeFormat("ru", { month: "short" });
  const labels: string[] = [];
  const values: number[] = [];
  for (let m = 0; m < 12; m++) {
    labels.push(fmt.format(new Date(TRACKING_YEAR, m, 1)).replace(".", ""));
    values.push(0);
  }
  for (const i of list) {
    const fin = i.finished;
    if (fin && inTrackingYear(fin))
      values[parseIso(fin).getMonth()] = (values[parseIso(fin).getMonth()] ?? 0) + 1;
  }
  return { labels, values };
}

/** Топ-6 жанров коллекции */
export function genreCounts(list: MediaItem[]): GenreCount[] {
  const m = new Map<string, number>();
  for (const i of list) m.set(i.genre, (m.get(i.genre) || 0) + 1);
  return [...m.entries()]
    .filter(([genre]) => genre)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([label, value]) => ({ label, value }));
}

/** Сводка по всей полке (все счётчики демо viewOverview/viewStats) */
export function statsAll(list: MediaItem[]): MediaStats {
  const counts = { all: list.length } as StatCounts;
  for (const t of MEDIA_TYPE_KEYS) counts[t] = byType(t, list).length;

  const statusCounts = {} as Record<ItemStatus, number>;
  for (const s of ITEM_STATUS_KEYS) statusCounts[s] = list.filter((i) => i.status === s).length;

  const added7 = list.filter(
    (i) => i.added && (Date.now() - parseIso(i.added).getTime()) / DAY_MS <= 7,
  ).length;
  const done7 = list.filter(
    (i) => i.finished && (Date.now() - parseIso(i.finished).getTime()) / DAY_MS <= 7,
  ).length;

  return {
    counts,
    statusCounts,
    doing: doingOf(list).length,
    todo: todoOf(list).length,
    doneYear: doneYearOf(list).length,
    doneTotal: doneTotalOf(list).length,
    avgRating: avgRatingOf(doneTotalOf(list)),
    added7,
    done7,
    backlogDelta: added7 - done7,
  };
}

/** Цели года: по каждому типу — цель пользователя (или дефолт) и завершённое за год */
export function goals(list: MediaItem[], map?: Record<string, number>): GoalRow[] {
  return MEDIA_TYPE_KEYS.map((type) => ({
    label: MEDIA_TYPES[type].many,
    planned: map?.[type] ?? MEDIA_TYPES[type].goal,
    spent: list.filter((i) => i.type === type && i.status === "done" && inTrackingYear(i.finished))
      .length,
  }));
}

/** Форматированная средняя оценка: «4,3» либо «—» */
export function formatAvg(avg: number | null): string {
  return avg == null ? "—" : fDec(avg);
}

/** Реактивная обёртка: все агрегаты как computed от списка; goalMap — цели пользователя */
export function useMediaStats(
  items: Ref<MediaItem[]>,
  goalMap?: Ref<Record<string, number> | undefined>,
) {
  const stats: ComputedRef<MediaStats> = computed(() => statsAll(items.value));
  const weekly: ComputedRef<Bins> = computed(() => weeklyBins(items.value));
  const months: ComputedRef<Bins> = computed(() => monthBins(items.value));
  const genres: ComputedRef<GenreCount[]> = computed(() => genreCounts(items.value));
  const goalRows: ComputedRef<GoalRow[]> = computed(() => goals(items.value, goalMap?.value));
  const doing: ComputedRef<MediaItem[]> = computed(() => doingOf(items.value));
  const todo: ComputedRef<MediaItem[]> = computed(() => todoOf(items.value));
  const doneYear: ComputedRef<MediaItem[]> = computed(() => doneYearOf(items.value));
  const doneTotal: ComputedRef<MediaItem[]> = computed(() => doneTotalOf(items.value));

  return { stats, weekly, months, genres, goals: goalRows, doing, todo, doneYear, doneTotal };
}
