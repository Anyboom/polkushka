<script lang="ts">
/**
 * UiIcon — единая обёртка над Lucide (https://lucide.dev).
 * API прежний: <UiIcon name="menu" class="text-base" />; иконки рисуются
 * currentColor, размер — 1em от шрифта (классы text-* управляют размером).
 * Фирменный знак — отдельный <UiLogo />.
 */
import {
  ArrowLeft,
  ChartColumn,
  LayoutGrid,
  Layers,
  Menu,
  Moon,
  Pencil,
  Plus,
  Search,
  Share2,
  ShieldCheck,
  Star,
  Sun,
  Trash2,
  Users,
  X,
} from "@lucide/vue";

/** Имена иконок «Полкушки» → компоненты Lucide. */
export const ICONS = {
  menu: Menu,
  search: Search,
  shield: ShieldCheck,
  friends: Users,
  x: X,
  plus: Plus,
  edit: Pencil,
  star: Star,
  starFill: Star,
  back: ArrowLeft,
  share: Share2,
  sun: Sun,
  moon: Moon,
  trash: Trash2,
  grid: LayoutGrid,
  stack: Layers,
  chart: ChartColumn,
} as const;

export type UiIconName = keyof typeof ICONS;
</script>

<script setup lang="ts">
import { computed } from "vue";

const props = defineProps<{ name: UiIconName }>();

const icon = computed(() => ICONS[props.name]);
/** starFill — залитая звезда; остальным fill не передаём вовсе: пропуск
 *  undefined через Vue срезал бы fill="none" из дефолтов Lucide. */
const starFillProps = computed(() => (props.name === "starFill" ? { fill: "currentColor" } : {}));
</script>

<template>
  <span class="inline-grid [&>svg]:size-[1em]" aria-hidden="true">
    <component :is="icon" v-bind="starFillProps" />
  </span>
</template>
