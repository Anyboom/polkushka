<script setup lang="ts">
/** Инструменты библиотеки: поиск (q через v-model наверх), тумблер «только
 *  избранное», статусы (slot). Синхронизацию q с route.query.q (и топбаром)
 *  держит страница. */
import { UiIcon, UiIconBtn, UiSearch } from "@/modules/Ui";

defineProps<{
  q: string;
  /** Только избранные (звёздочка в тулбаре) */
  favOnly: boolean;
}>();

const emit = defineEmits<{
  (e: "update:q", value: string): void;
  (e: "update:favOnly", value: boolean): void;
}>();

function onQ(value: string | number) {
  emit("update:q", String(value));
}
</script>

<template>
  <div class="my-4 flex flex-wrap items-center gap-2.5">
    <UiSearch
      :model-value="q"
      placeholder="Название, автор, жанр…"
      aria-label="Поиск в библиотеке"
      class="w-[min(360px,100%)] max-phone:w-full"
      @update:model-value="onQ"
    />
    <UiIconBtn
      :active="favOnly"
      :aria-pressed="favOnly"
      aria-label="Только избранное"
      title="Только избранное"
      @click="emit('update:favOnly', !favOnly)"
    >
      <UiIcon :name="favOnly ? 'starFill' : 'star'" />
    </UiIconBtn>
    <slot />
  </div>
</template>
