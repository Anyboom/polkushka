<script setup lang="ts">
/** Ссылка-команда у края карточки: чернила, шеврон, подчёркивание на hover. */
defineProps<{}>();
defineEmits<{ (e: "click"): void }>();
</script>

<template>
  <button
    type="button"
    class="inline-flex items-center gap-0.5 border-0 bg-none p-0 font-medium text-ink underline-offset-[3px] hover:underline"
    @click="$emit('click')"
  >
    <slot />
    <svg viewBox="0 0 12 12" class="h-3 w-3 flex-none" fill="none" aria-hidden="true">
      <path
        d="M4.5 2.5 8 6l-3.5 3.5"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
    </svg>
  </button>
</template>
