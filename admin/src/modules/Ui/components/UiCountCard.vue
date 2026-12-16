<script setup lang="ts">
/** Карточка-счётчик (фильтр по типу/статусу): подпись над числом, нажатие — акцент. */
defineProps<{
  label: string;
  value: number;
  /** Выбрана (aria-pressed). */
  pressed?: boolean;
}>();

defineEmits<{ (e: "select"): void }>();
</script>

<template>
  <button
    type="button"
    class="grid h-[61px] content-center gap-[3px] rounded-card border border-line bg-surface px-3.5 text-left transition-colors duration-150 hover:bg-raised max-phone:h-[52px] max-phone:min-w-[92px]"
    :class="pressed ? 'border-[1.5px] border-accent bg-acc-bg' : ''"
    :aria-pressed="pressed"
    @click="$emit('select')"
  >
    <span class="text-sm" :class="pressed ? 'text-acc-ink' : 'text-soft'">{{ label }}</span>
    <span class="num text-section font-semibold">{{ value }}</span>
  </button>
</template>
