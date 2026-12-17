/**
 * Форматирование чисел и дат «Полкушки» (порт утилит демо).
 * Всё считается из строк-дат формата YYYY-MM-DD — как в демо и в БД.
 */
const NF = (o: Intl.NumberFormatOptions) => new Intl.NumberFormat("ru", o);

export function fInt(v: number): string {
  return NF({ maximumFractionDigits: 0 }).format(v);
}

export function fDec(v: number): string {
  return NF({ minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(v);
}

const DAY_MS = 86_400_000;

export function parseIso(s: string): Date {
  const [y, m, d] = String(s).split("-").map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
}

export function toIso(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export function todayIso(): string {
  return toIso(new Date());
}

export function shortDate(s: string): string {
  return new Intl.DateTimeFormat("ru", { day: "numeric", month: "short" }).format(parseIso(s));
}

/** «сегодня», «вчера», «N дн. назад», иначе — короткая дата */
export function daysAgo(s: string): string {
  const d = Math.round((Date.now() - parseIso(s).getTime()) / DAY_MS);
  if (d <= 0) return "сегодня";
  if (d === 1) return "вчера";
  if (d < 7) return `${d} дн. назад`;
  return shortDate(s);
}

/** Понедельник (00:00) недели, в которую попадает дата */
export function mondayOf(d: Date): Date {
  const x = new Date(d);
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  x.setHours(0, 0, 0, 0);
  return x;
}

/** Годы считаются по календарю «Полкушки»: 2026 */
/** Календарный год «Полкушки» — текущий год на момент запуска приложения */
export const TRACKING_YEAR = new Date().getFullYear();

export function inTrackingYear(s: string | null): boolean {
  return !!s && s.startsWith(String(TRACKING_YEAR));
}
