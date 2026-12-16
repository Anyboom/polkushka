<script setup lang="ts">
/**
 * ChartBarList — рейтинговый список, где строка и есть столбец
 * (порт Charts.barList из charts.js). По умолчанию заливка строки —
 * столбец (список из одной цифры): бледная примесь --chart-1.
 * thin — тонкая серая полоска 2px под каждой строкой, первая — чернила.
 */
import type { BarRow, ChartFormat } from "../charts.types";
import { fmtInt } from "../composables/chartsDraw";
import { useChartRenderer } from "../composables/useChartRenderer";

interface Props {
  rows: Array<BarRow>;
  /** тонкие полоски 2px под подписями — для узкой карточки */
  thin?: boolean;
  format?: ChartFormat;
}

const props = defineProps<Props>();

function draw(el: HTMLElement, p: Props): void {
  el.innerHTML = "";
  const format = p.format ?? fmtInt;
  const rows = p.rows;
  const thin = p.thin ?? false;
  const max = Math.max(0, ...rows.map((r) => r.value)) || 1;
  const list = document.createElement("ol");
  list.setAttribute("aria-label", `${rows.length} строк; максимум ${format(max)}`);
  list.style.cssText = `list-style:none;margin:0;padding:0;display:grid;gap:${thin ? 10 : 2}px;font-variant-numeric:tabular-nums`;
  const valueCol = rows.length
    ? Math.max(...rows.map((r) => String(format(r.value)).length)) + 1
    : 1;
  rows.forEach((r, k) => {
    const li = document.createElement("li");
    li.style.cssText = `display:grid;grid-template-columns:minmax(0,1fr) ${valueCol}ch;align-items:center;column-gap:12px`;
    const a = document.createElement("span");
    a.textContent = r.label;
    a.style.cssText =
      "position:relative;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis";
    const b = document.createElement("span");
    b.textContent = format(r.value);
    b.style.cssText = "font-weight:500;text-align:right";
    if (thin) {
      const bar = document.createElement("span");
      bar.style.cssText =
        `grid-column:1 / -1;height:2px;margin-top:4px;width:${(r.value / max) * 100}%;` +
        `background:${k === 0 ? "var(--ink,#111)" : "var(--chart-muted,#c9c9c9)"}`;
      li.append(a, b, bar);
    } else {
      const track = document.createElement("span");
      track.style.cssText =
        "position:relative;padding:10px 12px;border-radius:6px;isolation:isolate;min-width:0";
      const bar = document.createElement("span");
      bar.style.cssText =
        `position:absolute;inset:0 auto 0 0;width:${(r.value / max) * 100}%;` +
        `background:color-mix(in srgb, var(--chart-1, #2f6fdf) 12%, transparent);border-radius:inherit;z-index:-1`;
      track.append(bar, a);
      li.append(track, b);
    }
    list.appendChild(li);
  });
  el.appendChild(list);
}

const { container } = useChartRenderer(props, draw);
</script>

<template>
  <div ref="container" />
</template>
