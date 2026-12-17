<script setup lang="ts">
/** Сетка значений «Подпись → число» (UiBins): замена столбчатых графиков —
 *  завершения по неделям/месяцам. Нулевые значения приглушены, акцент
 *  (highlight) — янтарным. Сетка колонок задаётся классом снаружи. */
withDefaults(
  defineProps<{
    labels: Array<string>;
    values: Array<number>;
    /** индекс акцентной ячейки; null/undefined — все чернилами */
    highlight?: number | null;
    format?: (v: number) => string;
  }>(),
  { highlight: null, format: undefined },
);
</script>

<template>
  <ol class="grid list-none gap-x-2 gap-y-3 p-0 num" aria-label="Значения по периодам">
    <li v-for="(v, i) in values" :key="i" class="grid content-start gap-1">
      <span
        class="text-kpi font-medium leading-none tracking-[-0.01em]"
        :class="highlight === i ? 'text-amber' : v === 0 ? 'text-faint' : 'text-ink'"
        >{{ format ? format(v) : v }}</span
      >
      <span class="text-xs whitespace-nowrap text-faint">{{ labels[i] }}</span>
    </li>
  </ol>
</template>
