<script setup lang="ts">
/** Панель «Полкушки»: мягкая карточка с заголовочной строкой. */
withDefaults(
  defineProps<{
    title?: string;
    /** Подпись справа в заголовке (мета: счётчики, периоды). */
    meta?: string;
  }>(),
  { title: "", meta: "" },
);
</script>

<template>
  <section class="min-w-0 rounded-card border border-line bg-surface p-5">
    <header
      v-if="title || meta || $slots.header"
      class="mb-4 flex items-center justify-between gap-3"
    >
      <slot name="header">
        <h2 class="text-section font-semibold leading-[1.3]">{{ title }}</h2>
        <span v-if="meta" class="num text-sm text-faint">{{ meta }}</span>
      </slot>
    </header>
    <slot />
  </section>
</template>
