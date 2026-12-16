/**
 * Общие типы графиков «Полкушки» — порт данных charts.js ванильного демо.
 * null в серии — разрыв линии (как в оригинале), а не ноль.
 */

/** Форматирование значения для подписи (в демо — fInt/fDec, Intl с языком <html lang>). */
export type ChartFormat = (v: number) => string;

/** Линейная серия для ChartLine. */
export interface ChartSeries {
  name: string;
  values: Array<number | null>;
}

/** Строка рейтингового списка для ChartBarList. */
export interface BarRow {
  label: string;
  value: number;
}

/** Строка «план/потрачено» для ChartPlan (committed — уже зарезервировано). */
export interface PlanRow {
  label: string;
  planned: number;
  spent: number;
  committed?: number;
}
