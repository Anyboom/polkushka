<script setup lang="ts">
/** Сегментированный фильтр по статусу со счётчиками — как в демо. */
import { ITEM_STATUS } from "@/common/constants/media";
import { fInt } from "@/common/utilities/format";

import type { StatusFilter } from "../types/library.types";

const props = defineProps<{
  status: StatusFilter;
  allCount: number;
  statusCounts: Record<string, number>;
}>();

const emit = defineEmits<{
  (e: "select", status: StatusFilter): void;
}>();

/** Порядок кнопок — как в демо viewLibrary */
const SEGMENTS: { key: StatusFilter; label: string }[] = [
  { key: "all", label: "Все" },
  { key: "doing", label: ITEM_STATUS.doing.label },
  { key: "todo", label: ITEM_STATUS.todo.label },
  { key: "done", label: ITEM_STATUS.done.label },
  { key: "paused", label: ITEM_STATUS.paused.label },
  { key: "dropped", label: ITEM_STATUS.dropped.label },
];

function countOf(key: StatusFilter): number {
  return key === "all" ? props.allCount : (props.statusCounts[key] ?? 0);
}
</script>

<template>
  <div
    class="inline-flex max-w-full overflow-x-auto rounded-full bg-raised p-0.5 max-phone:w-full max-phone:[scrollbar-width:none]"
    role="group"
    aria-label="Фильтр по статусу"
  >
    <button
      v-for="s in SEGMENTS"
      :key="s.key"
      type="button"
      class="h-8 flex-none rounded-full px-2.5 text-soft transition-colors hover:text-ink aria-pressed:bg-surface aria-pressed:text-ink aria-pressed:shadow-sm"
      :aria-pressed="status === s.key"
      @click="emit('select', s.key)"
    >
      {{ s.label }} {{ fInt(countOf(s.key)) }}
    </button>
  </div>
</template>
