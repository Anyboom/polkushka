<script setup lang="ts">
/** UiHeatStrip — календарная хит-полоса: ячейка на значение, насыщенность
 *  янтаря по доле от максимума (0 — пустая ячейка), подпись месяца снизу.
 *  Замена столбчатых графиков для коротких серий (~12 значений). */
const props = withDefaults(
  defineProps<{
    labels: Array<string>;
    values: Array<number>;
    /** высота ячейки (класс Tailwind); по умолчанию — компактные недели */
    cell?: string;
  }>(),
  { cell: "h-7" },
);

/** Цвет ячейки: доля от максимума → примесь --accent к --raised. */
function cellBg(v: number): string {
  if (v <= 0) return "var(--raised)";
  const max = Math.max(0, ...props.values) || 1;
  const r = v / max;
  const pct = r >= 0.75 ? 100 : r >= 0.4 ? 55 : 25;
  return pct >= 100 ? "var(--accent)" : `color-mix(in srgb, var(--accent) ${pct}%, var(--raised))`;
}

const summary = `По месяцам: максимум ${Math.max(0, ...props.values)}`;
</script>

<template>
  <div>
    <div class="flex gap-1" role="img" :aria-label="summary">
      <i
        v-for="(v, i) in values"
        :key="i"
        class="min-w-0 flex-1 rounded-[6px]"
        :class="props.cell"
        :style="{ background: cellBg(v) }"
        :title="`${labels[i]}: ${v}`"
      ></i>
    </div>
    <div class="mt-1.5 flex gap-1">
      <span
        v-for="(l, i) in labels"
        :key="i"
        class="min-w-0 flex-1 overflow-hidden text-center text-[10px] text-faint"
        >{{ l }}</span
      >
    </div>
  </div>
</template>
