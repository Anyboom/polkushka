/**
 * Порт примитивов charts.js ванильного демо (tasteskill) — только то, что нужно
 * пяти графикам «Полкушки» (bars, line, ring, barList, plan): тики, оси,
 * измерение текста, SVG-рамка, tooltip. Цвета берутся исключительно из
 * CSS-переменных контейнера (tailwind.css) через getComputedStyle — как в оригинале.
 * Числовые константы (отступы, шрифты 11/12px, ширники) — перенесены из charts.js.
 */

export const SVG_NS = "http://www.w3.org/2000/svg";

/** Настоящий минус (U+2212) — как в fmt.signed оригинала. */
export const MINUS = "\u2212";

/** Высота строки подписей над графиком (charts.js: ROW). */
const ROW = 14;

/** Верхний отступ сюжета с N строками подписей (charts.js: LANE). Без аннотаций N = 0 → 8. */
export function padTop(rows: number): number {
  return 8 + rows * ROW + (rows ? 4 : 0);
}

export type SvgAttrs = Record<string, string | number | null | undefined>;

/** Значение CSS-переменной контейнера (цвета — только из tailwind.css). */
export function cssVar(el: HTMLElement, name: string, fallback = ""): string {
  return getComputedStyle(el).getPropertyValue(name).trim() || fallback;
}

/** CSS-переменная как число (например, --chart-span). */
export function cssNum(el: HTMLElement, name: string, fallback: number): number {
  const v = Number.parseFloat(cssVar(el, name, ""));
  return Number.isFinite(v) ? v : fallback;
}

export function svg(tag: string, attrs: SvgAttrs = {}, parent?: Element): SVGElement {
  const n = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) n.setAttribute(k, String(v));
  if (parent) parent.appendChild(n);
  return n;
}

export function svgText(parent: Element, str: string, attrs: SvgAttrs): SVGElement {
  const t = svg("text", attrs, parent);
  t.textContent = str;
  return t;
}

/** SVG <title> — нативный tooltip элемента (bars: подпись столбца). */
export function titled(parent: Element, str: string): void {
  svg("title", {}, parent).textContent = str;
}

/** Числа следуют языку страницы (<html lang>) — разделители совпадают с остальным экраном. */
export const nf = (o: Intl.NumberFormatOptions): Intl.NumberFormat =>
  new Intl.NumberFormat(document.documentElement.lang || "en", o);

/** fmt.int оригинала. */
export const fmtInt = (v: number): string => nf({ maximumFractionDigits: 0 }).format(v);

const ESC_MAP: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

/** Каждое текстовое значение перед innerHTML — через esc: метка из БД — текст, а не разметка. */
export const esc = (v: unknown): string => String(v).replace(/[&<>"']/g, (c) => ESC_MAP[c] ?? c);

/**
 * Круглые тики (шаги 1, 2, 2.5, 5 × 10^n), верх которых выше наибольшего значения.
 * Целые значения никогда не получают полушаговых тиков.
 */
export function ticks(min: number, max: number, count = 4): number[] {
  if (max === min) max = min + 1;
  const raw = (max - min) / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  let step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? 10 * mag;
  if (Number.isInteger(min) && Number.isInteger(max) && step < 1) step = 1;
  const lo = Math.floor(min / step) * step;
  let hi = Math.ceil(max / step) * step;
  if (hi <= max) hi += step;
  const out: number[] = [];
  for (let v = lo; v <= hi + step / 2; v += step) out.push(Number(v.toFixed(10)));
  return out;
}

/** «11:20» → 680 минут. */
const minutes = (t: string | number): number | null => {
  if (t == null || t === "") return null;
  if (typeof t === "number") return t;
  const [hh, mm] = String(t).split(":").map(Number);
  return (hh ?? 0) * 60 + (mm || 0);
};

/**
 * Подписи по X держат один шаг: каждая k-я, где k подобран так, чтобы подписи
 * влезали в ширину, и шаг приходился на последнюю подпись. Часовые метки
 * («08:30») шагают целыми часами (или половинями/четвертями) от круглого времени.
 */
export function xPicks(labels: string[], span: number, at?: Array<number> | null): Array<number> {
  const n = labels.length;
  if (at) return at.filter((i) => i >= 0 && i < n);
  if (n <= 1) return n ? [0] : [];
  const longest = Math.max(...labels.map((l) => String(l).length));
  const cap = Math.max(2, Math.min(8, Math.floor(span / (longest * 7 + 18))));
  if (n <= cap) return [...Array(n).keys()];
  const isClock = labels.every((l) => /^\d{1,2}:\d{2}$/.test(String(l)));
  const mins = isClock ? labels.map((l) => minutes(l) ?? 0) : null;
  const d = mins && mins.length > 1 ? (mins[1] ?? 0) - (mins[0] ?? 0) : 0;
  let first: { k: number; s: number } | null = null;
  let land: { k: number; s: number; count: number } | null = null;
  for (let k = 1; k < n; k++) {
    const stepM = k * d;
    const clock = mins != null && d > 0;
    if (clock && (stepM >= 60 ? ![1, 2, 3, 4, 6, 12].includes(stepM / 60) : 60 % stepM !== 0))
      continue;
    // старт с круглого времени: кратного шагу (09:00 для трёх часов) или целого часа
    let s = clock ? mins.findIndex((m) => m % Math.max(60, stepM) === 0) : 0;
    if (s < 0) s = Math.max(0, mins?.findIndex((m) => m % 60 === 0) ?? 0);
    const count = Math.floor((n - 1 - s) / k) + 1;
    if (count > cap) continue;
    if (first == null) first = { k, s };
    if ((n - 1 - s) % k === 0) {
      land = { k, s, count };
      break;
    }
  }
  const pick =
    land && land.count >= Math.max(3, Math.ceil(cap * 0.6)) ? land : (first ?? { k: n - 1, s: 0 });
  const out: number[] = [];
  for (let i = pick.s; i < n; i += pick.k) out.push(i);
  return out;
}

/**
 * Ширина текста в собственном шрифте графика (оценка — когда график скрыт,
 * getComputedTextLength недоступен).
 */
export function measure(s: SVGElement, str: string, size = 11, weight = 400): number {
  const t = svgText(s, str, {
    x: -999,
    y: -999,
    "font-size": size,
    "font-weight": weight,
    visibility: "hidden",
  });
  let wd = 0;
  try {
    wd = (t as SVGTextContentElement).getComputedTextLength();
  } catch {
    wd = 0;
  }
  t.remove();
  return wd > 0 ? wd : String(str).length * size * 0.56;
}

/** Обрезать строку с многоточием до заданной ширины в пикселях. */
export function fit(s: SVGElement, str: string, max: number, size: number, weight: number): string {
  let out = String(str);
  if (measure(s, out, size, weight) <= max) return out;
  while (out.length > 1 && measure(s, `${out}\u2026`, size, weight) > max) out = out.slice(0, -1);
  return `${out.trimEnd()}\u2026`;
}

/** Рамка графика: чистим контейнер и ставим SVG с role="img" и табличными цифрами. */
export function frame(el: HTMLElement, h: number): { s: SVGSVGElement; w: number; h: number } {
  el.innerHTML = "";
  const w = Math.max(240, el.clientWidth || 600);
  const s = svg(
    "svg",
    {
      viewBox: `0 0 ${w} ${h}`,
      width: "100%",
      height: h,
      role: "img",
      style: "display:block;overflow:visible;font-variant-numeric:tabular-nums",
    },
    el,
  ) as unknown as SVGSVGElement;
  return { s, w, h };
}

/** Голый tooltip .chart-tip — фон/цвет/граница из токенов, как в оригинале. */
export function tooltip(el: HTMLElement): HTMLElement {
  let t = el.querySelector<HTMLElement>(".chart-tip");
  if (!t) {
    t = document.createElement("div");
    t.className = "chart-tip";
    t.style.cssText =
      "position:absolute;pointer-events:none;padding:6px 8px;font:inherit;font-size:12px;line-height:1.35;" +
      "border-radius:6px;white-space:nowrap;opacity:0;transition:opacity 120ms ease;" +
      "background:var(--surface,#fff);color:var(--ink,#111);border:1px solid var(--grid,#e5e7eb)";
    if (getComputedStyle(el).position === "static") el.style.position = "relative";
    el.appendChild(t);
  }
  return t;
}

export interface AxesOptions {
  w: number;
  h: number;
  padL: number;
  padB: number;
  yt: Array<number>;
  y: (v: number) => number;
  labels: Array<string>;
  x: (i: number) => number;
  /** подпись центрируется на столбце (bars), а не между точками (line) */
  band?: boolean;
  at?: Array<number> | null;
  tick: (v: number) => string;
}

/** Сетка: 3–5 тихих горизонтальных линий, тики слева, подписи X одним шагом. */
export function axes(g: SVGElement, el: HTMLElement, o: AxesOptions): void {
  const { w, h, padL, padB, yt, y, labels, x, band = false, at = null, tick } = o;
  const grid = cssVar(el, "--grid", "#e8e8e8");
  const ink = cssVar(el, "--axis-ink", "#6b6b6b");
  const s = g.ownerSVGElement;
  for (const v of yt) {
    const yy = y(v);
    svg(
      "line",
      {
        x1: padL,
        x2: w,
        y1: yy,
        y2: yy,
        stroke: grid,
        "stroke-width": 1,
        "shape-rendering": "crispEdges",
      },
      g,
    );
    svgText(g, tick(v), {
      x: padL - 8,
      y: yy + 4,
      "text-anchor": "end",
      "font-size": 12,
      fill: ink,
    });
  }
  const n = labels.length;
  for (const i of xPicks(labels, w - padL, at)) {
    const lab = String(labels[i] ?? "");
    const tw = s ? measure(s, lab, 12) : 0;
    const xx = x(i);
    // первая и последняя подписи прижаты внутрь графика; ни одна не выходит за край
    let left = band ? xx - tw / 2 : i === 0 ? xx : i === n - 1 ? xx - tw : xx - tw / 2;
    left = Math.max(band ? 0 : padL, Math.min(w - tw, left));
    svgText(g, lab, { x: left, y: h - padB + 18, "font-size": 12, fill: ink });
  }
}

export interface LabelBox {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  base: number;
}

/** Задевает ли бокс подписи нарисованную линию? Полилинии — массивы точек [x, y]. */
export function hits(b: LabelBox, lines: Array<Array<[number, number] | null>>): boolean {
  for (const pts of lines) {
    for (let k = 1; k < pts.length; k++) {
      const a = pts[k - 1];
      const c = pts[k];
      if (!a || !c) continue;
      if (a[0] === c[0]) {
        if (
          a[0] >= b.x0 - 3 &&
          a[0] <= b.x1 + 3 &&
          Math.max(a[1], c[1]) >= b.y0 - 3 &&
          Math.min(a[1], c[1]) <= b.y1 + 3
        )
          return true;
        continue;
      }
      const lo = Math.max(b.x0 - 3, Math.min(a[0], c[0]));
      const hi = Math.min(b.x1 + 3, Math.max(a[0], c[0]));
      for (let xx = lo; xx <= hi; xx += 2) {
        const yy = a[1] + ((xx - a[0]) / (c[0] - a[0])) * (c[1] - a[1]);
        if (yy >= b.y0 - 3 && yy <= b.y1 + 3) return true;
      }
    }
  }
  return false;
}
