<script setup lang="ts">
/** Круглая иконочная кнопка; `active` — янтарное состояние избранного. */
withDefaults(defineProps<{ active?: boolean }>(), { active: false });

defineEmits<{ (e: "click"): void }>();
</script>

<template>
  <button
    type="button"
    class="grid h-9 w-9 place-items-center rounded-full border border-control bg-transparent text-[16px] text-soft transition-[background-color,color,transform] duration-150 hover:bg-raised hover:text-ink active:translate-y-px"
    :class="active && 'border-transparent bg-acc-bg text-amber'"
    @click="$emit('click')"
  >
    <!-- Размер иконки — кеглем кнопки (UiIcon рисует svg в 1em); px-форсинг
         на svg конфликтует с 1em и разъезжает иконку с центра -->
    <slot />
  </button>
</template>
