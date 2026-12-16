<script setup lang="ts">
/** Карточки-фильтры по типу (count-cards): «Все» + 4 типа, счётчики из statsAll. */
import { MEDIA_TYPES, MEDIA_TYPE_KEYS } from "@/common/constants/media";
import { fInt } from "@/common/utilities/format";

import type { StatCounts } from "../composables/useMediaStats";
import type { TypeFilter } from "../types/library.types";

defineProps<{
  counts: StatCounts;
  type: TypeFilter;
}>();

const emit = defineEmits<{
  (e: "select", type: TypeFilter): void;
}>();

const CARDS: { key: TypeFilter; label: string }[] = [
  { key: "all", label: "Все" },
  ...MEDIA_TYPE_KEYS.map((t) => ({ key: t as TypeFilter, label: MEDIA_TYPES[t].many })),
];
</script>

<template>
  <div class="count-cards" role="group" aria-label="Фильтр по типу">
    <button
      v-for="c in CARDS"
      :key="c.key"
      type="button"
      class="count-card"
      :aria-pressed="type === c.key"
      @click="emit('select', c.key)"
    >
      <span class="l">{{ c.label }}</span>
      <span class="v">{{ fInt(counts[c.key]) }}</span>
    </button>
  </div>
</template>
