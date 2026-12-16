<script setup lang="ts">
/**
 * ChartRing — кольцо прогресса с итогом внутри (порт Charts.ring из charts.js).
 * Дорожка из --grid, дуга из --chart-1, повёрнута от 12 часов; подпись и
 * пояснение по центру, табличные цифры, role="img" + aria-label.
 */
import { cssVar, svg } from "../composables/chartsDraw";
import { useChartRenderer } from "../composables/useChartRenderer";

interface Props {
  /** 0..1 — доля */
  value: number;
  label: string;
  sub?: string;
  size?: number;
  stroke?: number;
}

const props = defineProps<Props>();

function draw(el: HTMLElement, p: Props): void {
  el.innerHTML = "";
  const size = p.size ?? 132;
  const stroke = p.stroke ?? 8;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, p.value));
  const wrap = document.createElement("div");
  wrap.style.cssText = `position:relative;width:${size}px;height:${size}px`;
  const s = svg(
    "svg",
    {
      viewBox: `0 0 ${size} ${size}`,
      width: size,
      height: size,
      role: "img",
      "aria-label": `${p.label}${p.sub ? ` ${p.sub}` : ""}`,
    },
    wrap,
  );
  svg(
    "circle",
    {
      cx: size / 2,
      cy: size / 2,
      r,
      fill: "none",
      stroke: cssVar(el, "--grid", "#e8e8e8"),
      "stroke-width": stroke,
    },
    s,
  );
  svg(
    "circle",
    {
      cx: size / 2,
      cy: size / 2,
      r,
      fill: "none",
      stroke: cssVar(el, "--chart-1", "#2f6fdf"),
      "stroke-width": stroke,
      "stroke-dasharray": `${c * v} ${c}`,
      transform: `rotate(-90 ${size / 2} ${size / 2})`,
    },
    s,
  );
  const t = document.createElement("div");
  t.style.cssText =
    "position:absolute;inset:0;display:grid;place-content:center;text-align:center;font-variant-numeric:tabular-nums";
  const main = document.createElement("div");
  main.style.cssText = `font-size:${Math.round(size / 5.5)}px;font-weight:600;line-height:1`;
  main.textContent = p.label;
  t.appendChild(main);
  if (p.sub) {
    const sub = document.createElement("div");
    sub.style.cssText = "font-size:12px;opacity:.7;margin-top:4px";
    sub.textContent = p.sub;
    t.appendChild(sub);
  }
  wrap.appendChild(t);
  el.appendChild(wrap);
}

const { container } = useChartRenderer(props, draw);
</script>

<template>
  <div ref="container" />
</template>
