<script setup lang="ts">
/** Двухшаговая кнопка подтверждения (порт «armed»-логики демо): первый клик
 *  включает режим «Точно …?» на 3 секунды, второй — эмитит confirm. */
import { onBeforeUnmount, ref } from "vue";

import { Button } from "@/modules/Ui";

const props = withDefaults(
  defineProps<{
    label: string;
    /** Текст в режиме ожидания второго клика */
    armedLabel: string;
    /** default — пилюля-кнопка; danger — красный текст-действие */
    variant?: "default" | "danger";
  }>(),
  { variant: "default" },
);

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
  <Button v-if="props.variant === 'default'" type="button" variant="secondary" @click="onClick">
    {{ armed ? props.armedLabel : props.label }}
  </Button>
  <button
    v-else
    type="button"
    class="cursor-pointer border-0 bg-transparent p-0 text-left text-sm text-negative hover:underline"
    @click="onClick"
  >
    {{ armed ? props.armedLabel : props.label }}
  </button>
</template>
