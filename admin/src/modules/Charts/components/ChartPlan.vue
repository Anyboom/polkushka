<script setup lang="ts">
/**
 * ChartPlan — «план против потраченного» (порт Charts.plan из charts.js,
 * масштаб "row": каждая дорожка на всю ширину и показывает долю использования).
 * Дорожка — план (--grid), заливка — потраченное (--chart-1), светлее —
 * зарезервированное; перерасход выходит за конец дорожки цветом --negative.
 */
import type { ChartFormat, PlanRow } from "../charts.types";
import { cssVar, esc, fmtInt } from "../composables/chartsDraw";
import { useChartRenderer } from "../composables/useChartRenderer";

interface Props {
  rows: Array<PlanRow>;
  format?: ChartFormat;
  /** пометка справа; по умолчанию — как в демо: «цель взята» / «N осталось» */
  note?: (r: PlanRow) => string;
}

const props = defineProps<Props>();

function draw(el: HTMLElement, p: Props): void {
  el.innerHTML = "";
  const format = p.format ?? fmtInt;
  const note =
    p.note ??
    ((r: PlanRow) =>
      r.spent >= r.planned ? "цель взята" : `${format(r.planned - r.spent)} осталось`);
  const muted = cssVar(el, "--axis-ink", "#5f6368");
  const neg = cssVar(el, "--negative", "#c4242a");
  const list = document.createElement("ul");
  list.style.cssText =
    "list-style:none;margin:0;padding:0;display:grid;gap:14px;font-variant-numeric:tabular-nums";
  for (const r of p.rows) {
    const over = r.spent > r.planned;
    const li = document.createElement("li");
    const top = document.createElement("div");
    top.style.cssText = "display:flex;justify-content:space-between;gap:12px;margin-bottom:6px";
    top.innerHTML =
      `<span>${esc(r.label)}</span>` +
      `<span><b style="font-weight:500">${esc(format(r.spent))}</b> ` +
      `<span style="color:${muted}">/ ${esc(format(r.planned))} · </span>` +
      `<span style="color:${over ? neg : muted}">${esc(note(r))}</span></span>`;
    // перерасход: дорожка сжимается, чтобы хвост перерасхода остался в кадре
    const room = over ? 100 / (1 + Math.max(0.06, (r.spent - r.planned) / r.planned)) : 100;
    const track = document.createElement("div");
    track.style.cssText = `position:relative;height:8px;border-radius:999px;background:var(--grid,#e8e8e8);overflow:visible;width:${room}%`;
    const pct = (v: number): number => (v / r.planned) * 100;
    const spent = Math.min(r.spent, r.planned);
    track.innerHTML =
      `<span style="position:absolute;inset:0 auto 0 0;width:${pct(spent)}%;border-radius:999px;background:var(--chart-1,#2f6fdf)"></span>` +
      (r.committed
        ? `<span style="position:absolute;top:0;bottom:0;left:${pct(spent)}%;width:${Math.min(pct(r.committed), 100 - pct(spent))}%;background:var(--chart-1,#2f6fdf);opacity:.35"></span>`
        : "") +
      (over
        ? `<span style="position:absolute;top:-3px;bottom:-3px;left:100%;width:1px;background:var(--ink,#111)"></span>` +
          `<span style="position:absolute;top:0;bottom:0;left:calc(100% + 2px);width:max(12px, ${pct(r.spent - r.planned)}%);border-radius:0 999px 999px 0;background:${neg}"></span>`
        : "");
    track.setAttribute("role", "img");
    track.setAttribute(
      "aria-label",
      `${r.label}: ${format(r.spent)} из ${format(r.planned)}${r.committed ? `, ${format(r.committed)} зарезервировано` : ""}${over ? ", сверх плана" : ""}`,
    );
    li.append(top, track);
    list.appendChild(li);
  }
  el.appendChild(list);
}

const { container } = useChartRenderer(props, draw);
</script>

<template>
  <div ref="container" />
</template>
