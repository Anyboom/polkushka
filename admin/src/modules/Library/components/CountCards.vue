<script setup lang="ts">
/** Карточки-фильтры по типу: «Все» + 4 типа, счётчики из statsAll. */
import { MEDIA_TYPES, MEDIA_TYPE_KEYS } from "@/common/constants/media";
import { UiCountCard } from "@/modules/Ui";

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
  <div
    class="grid grid-flow-col auto-cols-fr gap-3.5 max-phone:auto-cols-max max-phone:overflow-x-auto max-phone:[scrollbar-width:none]"
    role="group"
    aria-label="Фильтр по типу"
  >
    <UiCountCard
      v-for="c in CARDS"
      :key="c.key"
      :label="c.label"
      :value="counts[c.key]"
      :pressed="type === c.key"
      @select="emit('select', c.key)"
    />
  </div>
</template>
