<script setup lang="ts">
import { computed } from "vue";

/** Данные обложки — минимальный срез сущности полки. */
interface CoverItem {
  title: string;
  creator: string;
}

type CoverSize = "s" | "m" | "l" | "xl" | "";

const props = withDefaults(
  defineProps<{
    item: CoverItem;
    /** "" — авторазмер по контейнеру (полка), s/m — монограмма, l/xl — названием. */
    size?: CoverSize;
    /** true — обложка-кнопка (.coverlink), по клику — событие open. */
    link?: boolean;
  }>(),
  { size: "", link: false },
);

defineEmits<{ (e: "open"): void }>();

/** Количество токенов обложки в tokens.css: --cover-1 … --cover-8. */
const COVER_COUNT = 8;

/** Хэш строк из демо app.js — детерминированный выбор цвета корешка. */
function hashStr(s: string): number {
  let h = 0;
  for (const c of String(s)) {
    h = (h * 31 + c.charCodeAt(0)) | 0;
  }
  return Math.abs(h);
}

/** Цвет подложки — токен, а не сырой цвет. */
const shade = computed(
  () => `var(--cover-${(hashStr(props.item.title + props.item.creator) % COVER_COUNT) + 1})`,
);

/** s/m — монограмма: первые буквы двух первых слов названия. */
const isMono = computed(() => props.size === "s" || props.size === "m");

const mono = computed(() =>
  props.item.title
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase(),
);
</script>

<template>
  <component
    :is="link ? 'button' : 'span'"
    :type="link ? 'button' : undefined"
    :class="link && 'coverlink'"
    :aria-label="link ? `Открыть: ${item.title}` : undefined"
    :aria-hidden="!link || undefined"
    @click="link && $emit('open')"
  >
    <span class="cover" :class="[size || null, { mono: isMono }]" :style="{ '--c': shade }">
      <span v-if="isMono" class="t">{{ mono }}</span>
      <template v-else>
        <span class="t">{{ item.title }}</span>
        <span class="a">{{ item.creator }}</span>
      </template>
    </span>
  </component>
</template>
