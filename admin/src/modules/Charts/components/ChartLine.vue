<script setup lang="ts">
/**
 * ChartLine — линейный график (порт Charts.line из charts.js).
 * Прямые линии 2px без маркеров, тихие сетки, подписи X одним шагом.
 * today — вертикаль «сегодня», после неё линия пунктиром (прогноз читается
 * как прогноз); endLabel — последнее значение в конце линии. Голый tooltip
 * .chart-tip при наведении: линейка, точка на каждой серии.
 */
import type { ChartFormat, ChartSeries } from "../charts.types";
import {
  axes,
  cssVar,
  esc,
  fmtInt,
  frame,
  hits,
  measure,
  padTop,
  svg,
  svgText,
  ticks,
  tooltip,
  type LabelBox,
} from "../composables/chartsDraw";
import { useChartRenderer } from "../composables/useChartRenderer";

interface Props {
  labels: Array<string>;
  series: Array<ChartSeries>;
  height?: number;
  format?: ChartFormat;
  /** индекс «сегодня»: после него линия пунктиром */
  today?: number | null;
  /** подпись у вертикали «сегодня» */
  todayLabel?: string;
  /** последнее значение в конце линии */
  endLabel?: boolean;
}

const props = defineProps<Props>();

function draw(el: HTMLElement, p: Props): void {
  const format = p.format ?? fmtInt;
  const series = p.series;
  const labels = p.labels;
  const { s, w, h } = frame(el, p.height ?? 220);
  const all = series.flatMap((sr) => sr.values.filter((v): v is number => v != null));
  const top = all.length ? Math.max(...all) : 1;
  const yt = ticks(0, top, 4);
  const hi = yt.at(-1) ?? 1;
  const lo = yt[0] ?? 0;
  const tick = format;
  const lastVals: Array<number> = series[0]?.values.filter((v): v is number => v != null) ?? [];
  const lastVal = lastVals.at(-1);
  const padL = 12 + Math.max(...yt.map((v) => measure(s, tick(v), 12)));
  const padB = 26;
  const padR = p.endLabel ? 10 + measure(s, format(lastVal ?? 0), 12, 600) : 0;
  const n = labels.length;
  const x = (i: number): number => padL + (i * (w - padL - padR)) / Math.max(1, n - 1);
  let padT = padTop(0);
  const y = (v: number): number => padT + (h - padT - padB) * (1 - (v - lo) / (hi - lo));
  const colourOf = (k: number): string =>
    k === 0
      ? cssVar(el, "--chart-1", "#2f6fdf")
      : cssVar(el, `--chart-${k + 1}`, cssVar(el, "--chart-muted", "#a3a3a3"));

  // полилинии серий — для проверки, не задевает ли бокс подписи линии
  const linesAt = (fy: (v: number) => number): Array<Array<[number, number] | null>> =>
    series.map((sr) =>
      sr.values.map((v, i) =>
        v == null ? null : ([x(i), fy(Math.min(v, hi))] as [number, number]),
      ),
    );

  // подпись «сегодня» держится внутри графика на той стороне вертикали,
  // где линии не проходят; не вышло — уходит в строку над графиком
  let todayBox: LabelBox | null = null;
  let todayAbove = false;
  if (p.today != null && p.todayLabel) {
    const cut = x(p.today);
    const tw = measure(s, p.todayLabel, 11);
    const lines = linesAt(y);
    const todayPoints: Array<[number, number]> = [
      [cut + 4, h - padB - 6],
      [cut - 4 - tw, h - padB - 6],
      [cut + 4, padT + 11],
      [cut - 4 - tw, padT + 11],
    ];
    const cand: Array<LabelBox> = todayPoints.map(([x0, b]) => ({
      x0,
      x1: x0 + tw,
      y0: b - 9,
      y1: b + 2,
      base: b,
    }));
    todayBox = cand.find((b) => b.x0 >= padL && b.x1 <= w && !hits(b, lines)) ?? null;
    if (!todayBox) {
      padT = padTop(1);
      todayAbove = true;
    }
  }

  const g = svg("g", {}, s);
  axes(g, el, { w, h, padL, padB, yt, y, labels, x, tick });
  const ink = cssVar(el, "--axis-ink", "#6b6b6b");

  series.forEach((sr, k) => {
    const col = colourOf(k);
    const pts = sr.values.map((v, i) =>
      v == null ? null : ([x(i), y(Math.min(v, hi))] as [number, number]),
    );
    const d = pts.reduce<string>(
      (acc, pt, i) =>
        pt ? `${acc}${acc && pts[i - 1] ? "L" : "M"}${pt[0].toFixed(1)} ${pt[1].toFixed(1)}` : acc,
      "",
    );
    if (p.today == null) {
      svg(
        "path",
        {
          d,
          fill: "none",
          stroke: col,
          "stroke-width": 2,
          "stroke-linejoin": "round",
          "stroke-linecap": "round",
        },
        g,
      );
    } else {
      // прогноз: линия после «сегодня» пунктиром, проекция не читается как факт
      const cut = x(p.today);
      const id = `c${k}${Math.random().toString(36).slice(2, 8)}`;
      const defs = svg("defs", {}, g);
      const a = svg("clipPath", { id: `${id}a` }, defs);
      svg("rect", { x: 0, y: 0, width: cut, height: h }, a);
      const b = svg("clipPath", { id: `${id}b` }, defs);
      svg("rect", { x: cut, y: 0, width: w, height: h }, b);
      svg(
        "path",
        {
          d,
          fill: "none",
          stroke: col,
          "stroke-width": 2,
          "stroke-linejoin": "round",
          "clip-path": `url(#${id}a)`,
        },
        g,
      );
      svg(
        "path",
        {
          d,
          fill: "none",
          stroke: col,
          "stroke-width": 2,
          "stroke-dasharray": "5 4",
          opacity: 0.8,
          "clip-path": `url(#${id}b)`,
        },
        g,
      );
      if (k === 0) {
        svg(
          "line",
          {
            x1: cut,
            x2: cut,
            y1: padT,
            y2: h - padB,
            stroke: ink,
            "stroke-width": 1,
            opacity: 0.4,
          },
          g,
        );
        if (todayBox)
          svgText(g, p.todayLabel ?? "", {
            x: todayBox.x0,
            y: todayBox.base,
            "font-size": 11,
            fill: ink,
          });
      }
    }
    if (p.endLabel && k === 0 && lastVal != null) {
      const li = sr.values.reduce<number>((acc, v, i) => (v != null ? i : acc), 0);
      svgText(g, format(lastVal), {
        x: x(li) + 6,
        y: y(Math.min(lastVal, hi)) + 4,
        "font-size": 12,
        "font-weight": 600,
        fill: cssVar(el, "--ink", "#111"),
      });
    }
  });

  // подпись над графиком: лидер от метки к вертикали «сегодня»
  if (todayAbove && p.today != null && p.todayLabel) {
    const cut = x(p.today);
    const base = padT - 9;
    svg(
      "line",
      { x1: cut, x2: cut, y1: base - 8, y2: padT, stroke: ink, "stroke-width": 1, opacity: 0.45 },
      g,
    );
    // метка справа от линии, а у правого края — слева от неё (как lane в оригинале)
    const tw = measure(s, p.todayLabel, 11);
    const labelX = cut + tw + 4 <= w ? cut + 4 : Math.max(padL, cut - tw - 4);
    svgText(g, p.todayLabel, { x: labelX, y: base, "font-size": 11, fill: ink });
  }

  // наведение: линейка, точка на каждой серии, голый tooltip
  const tip = tooltip(el);
  const rule = svg(
    "line",
    { y1: padT, y2: h - padB, stroke: ink, "stroke-width": 1, opacity: 0 },
    g,
  );
  const dots: Array<SVGElement> = series.map((sr, k) =>
    svg(
      "circle",
      {
        r: 3.5,
        fill: cssVar(el, "--surface", "#fff"),
        stroke: colourOf(k),
        "stroke-width": 2,
        opacity: 0,
      },
      g,
    ),
  );
  const hitRect = svg(
    "rect",
    { x: padL, y: padT, width: w - padL, height: h - padT - padB, fill: "transparent" },
    s,
  );
  hitRect.addEventListener("pointermove", (ev: PointerEvent) => {
    const r = s.getBoundingClientRect();
    const px = ((ev.clientX - r.left) / r.width) * w;
    const i = Math.max(0, Math.min(n - 1, Math.round(((px - padL) / (w - padL - padR)) * (n - 1))));
    rule.setAttribute("x1", String(x(i)));
    rule.setAttribute("x2", String(x(i)));
    rule.setAttribute("opacity", "0.35");
    series.forEach((sr, k) => {
      const dot = dots[k];
      if (!dot) return;
      const v = sr.values[i];
      dot.setAttribute("cx", String(x(i)));
      dot.setAttribute("cy", String(v == null ? -99 : y(Math.min(v, hi))));
      dot.setAttribute("opacity", v == null ? "0" : "1");
    });
    const head = `<div style="opacity:.7">${esc(labels[i] ?? "")}</div>`;
    const rows = series
      .map((sr) => {
        const v = sr.values[i];
        const shown = v == null ? "\u2013" : esc(format(v));
        return `<div><b style="font-weight:600">${shown}</b> ${series.length > 1 ? esc(sr.name) : ""}</div>`;
      })
      .join("");
    tip.innerHTML = head + rows;
    const left = Math.min((x(i) / w) * r.width + 12, r.width - tip.offsetWidth - 4);
    tip.style.left = `${Math.max(0, left)}px`;
    tip.style.top = "0px";
    tip.style.opacity = "1";
  });
  hitRect.addEventListener("pointerleave", () => {
    tip.style.opacity = "0";
    rule.setAttribute("opacity", "0");
    dots.forEach((d) => d.setAttribute("opacity", "0"));
  });

  const names = series.map((sr) => sr.name).join(", ");
  s.setAttribute(
    "aria-label",
    `${names}, ${labels[0] ?? ""} — ${labels.at(-1) ?? ""}; последнее ${lastVal == null ? "нет данных" : format(lastVal)}`,
  );
}

const { container } = useChartRenderer(props, draw);
</script>

<template>
  <div ref="container" />
</template>
