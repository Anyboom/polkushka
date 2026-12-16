<script setup lang="ts">
/** Поисковое поле «Полкушки»: пилюля с иконкой, фокус подсвечивает рамку. */
import UiIcon from "./icons/UiIcon.vue";

const model = defineModel<string>({ default: "" });

defineProps<{
  placeholder?: string;
  ariaLabel?: string;
}>();
</script>

<template>
  <label
    class="flex h-9 items-center gap-2 rounded-control border border-control bg-transparent px-3.5 text-faint focus-within:border-accent [&>svg]:h-[15px] [&>svg]:w-[15px] [&>svg]:flex-none"
  >
    <UiIcon name="search" class="text-faint" />
    <input
      v-model="model"
      type="search"
      :placeholder="placeholder ?? 'Поиск…'"
      :aria-label="ariaLabel"
      class="h-full min-w-0 flex-1 border-0 bg-transparent text-ink outline-none placeholder:text-faint"
    />
  </label>
</template>
