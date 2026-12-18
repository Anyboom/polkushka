<script setup lang="ts">
/** Аватарка «Полкушки»: картинка (src) или янтарный инициал. Размер — классом
 *  снаружи (класс падает на корневой span):
 *  <UiAvatar name="Аня" class="h-9 w-9 text-sm" /> */
withDefaults(
  defineProps<{
    name: string;
    /** data-URL/URL картинки; пусто — рисуем инициал */
    src?: string | null;
  }>(),
  { src: "" },
);
</script>

<template>
  <span
    class="relative grid h-7 w-7 flex-none place-items-center overflow-hidden rounded-full bg-acc-bg text-xs font-semibold text-acc-ink"
  >
    <img v-if="src" :src="src" :alt="name" class="absolute inset-0 h-full w-full object-cover" />
    <template v-else>{{ name[0]?.toUpperCase() ?? "" }}</template>
  </span>
</template>
