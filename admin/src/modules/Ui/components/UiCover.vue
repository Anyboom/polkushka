<script setup lang="ts">
import { computed, useAttrs } from "vue";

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
    /** true — обложка-кнопка, по клику — событие open. */
    link?: boolean;
  }>(),
  { size: "", link: false },
);

defineEmits<{ (e: "open"): void }>();

/** Атрибуты (class и пр.) уходят на сам корешок — так сайты применения
 *  переопределяют ширину, как это делали контекстные правила прежней системы
 *  (`.shelf .cell .cover { width: 100% }`, `.detail-head .cover.xl { … }`). */
defineOptions({ inheritAttrs: false });
const attrs = useAttrs();

/** Количество токенов обложки: --cover-1 … --cover-8. */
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

/** Размерные классы корешка (порт .cover.s/.m/.l/.xl из прежней системы). */
const sizeClass = computed(() => {
  switch (props.size) {
    case "s":
      return "w-9 p-1.5";
    case "m":
      return "w-11 p-[7px]";
    case "l":
      return "w-[120px] p-2.5";
    case "xl":
      return "w-[132px] p-[11px]";
    default:
      return "";
  }
});
</script>

<template>
  <component
    :is="link ? 'button' : 'span'"
    :type="link ? 'button' : undefined"
    :class="
      link &&
      'block rounded-cover text-left focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2'
    "
    :aria-label="link ? `Открыть: ${item.title}` : undefined"
    :aria-hidden="!link || undefined"
    @click="link && $emit('open')"
  >
    <span
      v-bind="attrs"
      class="@container relative flex aspect-[3/4] shrink-0 flex-col items-stretch justify-start gap-1 overflow-hidden rounded-cover bg-[var(--c)] pt-[9px] px-[9px] pb-2 text-white/95"
      :class="[sizeClass, isMono && 'justify-end items-start']"
      :style="{ '--c': shade }"
    >
      <span v-if="isMono" class="line-clamp-1 text-sm font-bold tracking-[0.04em]">{{ mono }}</span>
      <template v-else>
        <span class="line-clamp-3 font-semibold leading-[1.25] text-[clamp(12px,12cqw,16px)]">{{
          item.title
        }}</span>
        <span class="mt-auto line-clamp-1 text-xs leading-[1.3] whitespace-nowrap text-white/65">{{
          item.creator
        }}</span>
      </template>
    </span>
  </component>
</template>
