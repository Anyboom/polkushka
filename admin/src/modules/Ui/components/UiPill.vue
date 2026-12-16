<script setup lang="ts">
import { computed } from "vue";
import type { ItemStatus } from "@/common/types/media";

/** Статус-пилюля «Полкушки»: бледная заливка + тёмные чернила того же оттенка. */
const props = defineProps<{ status: ItemStatus }>();

const VARIANTS = {
  todo: "bg-neutral-bg text-neutral-ink",
  doing: "bg-acc-bg text-acc-ink",
  paused: "bg-warn-bg text-warn-ink",
  done: "bg-pos-bg text-pos-ink",
  dropped: "bg-neg-bg text-neg-ink",
} as const;

const LABELS = {
  todo: "Запланировано",
  doing: "В работе",
  paused: "На паузе",
  done: "Завершено",
  dropped: "Брошено",
} as const;

const classes = computed(() => VARIANTS[props.status]);
</script>

<template>
  <span
    class="inline-flex h-[22px] items-center gap-1.5 rounded-full px-2 text-sm font-medium whitespace-nowrap"
    :class="classes"
    >{{ LABELS[status] }}</span
  >
</template>
