<script setup lang="ts">
/** Прогресс-трек: пилюльная дорожка с янтарной заливкой (цвет данных --chart-1).
 *  thin — узкая строка для таблиц (3px), по умолчанию — полка (4px). */
withDefaults(defineProps<{ value: number; thin?: boolean }>(), { thin: false });
</script>

<template>
  <span
    class="block overflow-hidden rounded-full bg-raised"
    :class="thin ? 'h-[3px] w-[72px] max-phone:w-full' : 'h-1 w-full'"
  >
    <i
      class="block h-full rounded-full bg-chart-1"
      :style="{ width: `${Math.round(Math.max(0, Math.min(1, value)) * 100)}%` }"
    ></i>
  </span>
</template>
