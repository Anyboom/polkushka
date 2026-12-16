<script setup lang="ts">
/** Ячейка KPI: подпись, число, подпись-пояснение; lead — главная цифра экрана. */
withDefaults(
  defineProps<{
    label: string;
    /** Пояснение под числом (светлый мелкий текст). */
    cap?: string;
    /** Главная цифра экрана — увеличенный кегль. */
    lead?: boolean;
  }>(),
  { cap: "", lead: false },
);
</script>

<template>
  <div class="border-l border-line px-5 py-4 first:border-l-0">
    <div class="text-sm text-soft">{{ label }}</div>
    <div class="num mt-1.5 font-medium tracking-[-0.01em]" :class="lead ? 'text-lead' : 'text-kpi'">
      <slot />
    </div>
    <div v-if="cap" class="mt-[5px] text-sm text-faint">{{ cap }}</div>
  </div>
</template>
