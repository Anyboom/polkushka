<script setup lang="ts">
/** Двухшаговая кнопка подтверждения (порт «armed»-логики демо): первый клик
 *  включает режим «Точно …?» на 3 секунды, второй — эмитит confirm. */
import { onBeforeUnmount, ref } from "vue";

const props = defineProps<{
  label: string;
  /** Текст в режиме ожидания второго клика */
  armedLabel: string;
}>();

const emit = defineEmits<{
  (e: "confirm"): void;
}>();

const ARMED_MS = 3000;

const armed = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;

function onClick(): void {
  if (!armed.value) {
    armed.value = true;
    timer = setTimeout(() => {
      armed.value = false;
    }, ARMED_MS);
    return;
  }
  if (timer) clearTimeout(timer);
  armed.value = false;
  emit("confirm");
}

onBeforeUnmount(() => {
  if (timer) clearTimeout(timer);
});
</script>

<template>
  <button type="button" @click="onClick">
    {{ armed ? props.armedLabel : props.label }}
  </button>
</template>
