<script setup lang="ts">
/**
 * ChartBars — столбчатый график (порт Charts.bars из charts.js).
 * Квадратные столбцы без скруглений, цвета --chart-1 (акцент) и
 * --chart-muted (приглушено), aria-label и <title> на столбцах — как в оригинале.
 */
import type { ChartFormat } from "../charts.types";
import {
  axes,
  cssVar,
  fmtInt,
  frame,
  measure,
  padTop,
  svg,
  titled,
  ticks,
} from "../composables/chartsDraw";
import { useChartRenderer } from "../composables/useChartRenderer";

interface Props {
  labels: Array<string>;
  values: Array<number>;
  /** индекс столбца с акцентом; null — все столбцы акцентные */
  highlight?: number | null;
  height?: number;
  format?: ChartFormat;
  /** индексы, по которым ставить подписи X (по умолчанию один шаг) */
  xAt?: Array<number>;
}

const props = defineProps<Props>();

function draw(el: HTMLElement, p: Props): void {
  const format = p.format ?? fmtInt;
  const values = p.values;
  const labels = p.labels;
  const lit = (i: number): boolean => p.highlight == null || p.highlight === i;
  const { s, w, h } = frame(el, p.height ?? 200);
  const top = values.length ? Math.max(...values) : 0;
  const yt = ticks(0, top, 4);
  const padL = 12 + Math.max(...yt.map((v) => measure(s, format(v), 12)));
  const padB = 26;
  const band = (w - padL) / Math.max(1, values.length);
  const bw = Math.max(2, band * 0.62);
  const x = (i: number): number => padL + band * i + band / 2;
  const padT = padTop(0);
  const hi = yt.at(-1) ?? 1;
  const y = (v: number): number => padT + (h - padT - padB) * (1 - v / hi);
  const g = svg("g", {}, s);
  axes(g, el, { w, h, padL, padB, yt, y, labels, x, band: true, at: p.xAt ?? null, tick: format });
  const main = cssVar(el, "--chart-1", "#2f6fdf");
  const muted = cssVar(el, "--chart-muted", "#c9c9c9");
  values.forEach((v, i) => {
    const r = svg(
      "rect",
      {
        x: x(i) - bw / 2,
        y: y(v),
        width: bw,
        height: Math.max(0, y(0) - y(v)),
        fill: lit(i) ? main : muted,
        "shape-rendering": "crispEdges",
      },
      g,
    );
    titled(r, `${labels[i] ?? ""}: ${format(v)}`);
  });
  s.setAttribute(
    "aria-label",
    `${values.length} столбцов с ${labels[0] ?? ""} по ${labels.at(-1) ?? ""}; максимум ${format(values.length ? Math.max(...values) : 0)}`,
  );
}

const { container } = useChartRenderer(props, draw);
</script>

<template>
  <div ref="container" />
</template>
