<script setup lang="ts">
/** Аватарка-инициал (янтарная пара «Полкушки»). Размер — классом снаружи
 *  (класс падает на корневой span): <UiAvatar name="Аня" class="h-9 w-9 text-sm" /> */
const props = defineProps<{ name: string }>();

const initial = props.name[0]?.toUpperCase() ?? "";
</script>

<template>
  <span
    class="grid h-7 w-7 flex-none place-items-center rounded-full bg-acc-bg text-xs font-semibold text-acc-ink"
    >{{ initial }}</span
  >
</template>
