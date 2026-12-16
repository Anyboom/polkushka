<script setup lang="ts">
/** Круглая иконочная кнопка; `active` — янтарное состояние избранного. */
withDefaults(defineProps<{ active?: boolean }>(), { active: false });

defineEmits<{ (e: "click"): void }>();
</script>

<template>
  <button
    type="button"
    class="grid h-9 w-9 place-items-center rounded-full border border-control bg-transparent text-soft transition-[background-color,color,transform] duration-150 hover:bg-raised hover:text-ink active:translate-y-px"
    :class="active && 'border-transparent bg-acc-bg text-accent'"
    @click="$emit('click')"
  >
    <span class="[&>svg]:h-4 [&>svg]:w-4"><slot /></span>
  </button>
</template>
