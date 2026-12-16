<script lang="ts">
/**
 * UiIcon — единый иконочный компонент «Полкушки».
 * Все SVG — статические строки, портированные из демо (app.js: ICONS + BRAND).
 * Это не пользовательский ввод, поэтому v-html безопасен.
 * Рисуются через currentColor (цвет наследуется); размер — 1em (по шрифту),
 * либо задающий размер CSS-правило контейнера (.brand svg, .icon-btn svg…).
 */
export const ICONS = {
  brand:
    '<svg viewBox="0 0 24 24" fill="none"><path d="M4 19h16" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><rect x="5" y="6" width="3.4" height="13" rx="1" fill="var(--accent)"/><rect x="9.8" y="9" width="3.4" height="10" rx="1" fill="currentColor" opacity=".55"/><rect x="14.6" y="4.5" width="3.4" height="14.5" rx="1" fill="currentColor"/></svg>',
  menu: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M2 4.5h12M2 8h12M2 11.5h12"/></svg>',
  search:
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="7" cy="7" r="4.5"/><path d="m13.5 13.5-3-3"/></svg>',
  shield:
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><path d="M8 1.5 13.5 3v4.6c0 3.2-2.3 5.6-5.5 6.9C4.8 13.2 2.5 10.8 2.5 7.6V3z"/><path d="m5.6 7.8 1.7 1.7 3.1-3.4" stroke-linecap="round"/></svg>',
  friends:
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><circle cx="6" cy="5.4" r="2.3"/><path d="M1.8 13.3c.6-2.2 2.2-3.3 4.2-3.3s3.6 1.1 4.2 3.3"/><circle cx="11.6" cy="6.4" r="1.9"/><path d="M11 10.1c1.8.2 2.9 1.2 3.3 3.1"/></svg>',
  x: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="m3.5 3.5 9 9M12.5 3.5l-9 9"/></svg>',
  plus: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M8 3v10M3 8h10"/></svg>',
  star: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><path d="M8 1.8l1.9 3.9 4.3.6-3.1 3 .7 4.3L8 11.6l-3.8 2 .7-4.3-3.1-3 4.3-.6z"/></svg>',
  starFill:
    '<svg viewBox="0 0 16 16" fill="currentColor"><path d="M8 1.8l1.9 3.9 4.3.6-3.1 3 .7 4.3L8 11.6l-3.8 2 .7-4.3-3.1-3 4.3-.6z"/></svg>',
  back: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3 5 8l5 5"/></svg>',
  share:
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="4" cy="8" r="1.8"/><circle cx="12" cy="3.5" r="1.8"/><circle cx="12" cy="12.5" r="1.8"/><path d="M5.7 7.1l4.6-2.7M5.7 8.9l4.6 2.7"/></svg>',
  sun: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><circle cx="8" cy="8" r="3"/><path d="M8 1.2v1.4M8 13.4v1.4M1.2 8h1.4M13.4 8h1.4M3.2 3.2l1 1M11.8 11.8l1 1M12.8 3.2l-1 1M4.2 11.8l-1 1"/></svg>',
  moon: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M13.5 9.5A6 6 0 1 1 6.5 2.5a4.8 4.8 0 0 0 7 7z"/></svg>',
  trash:
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M2.5 4h11M5.5 4V2.8c0-.4.3-.8.8-.8h3.4c.5 0 .8.4.8.8V4M4 4l.7 9.2c0 .4.4.8.8.8h5c.4 0 .8-.4.8-.8L12 4M6.5 7v4M9.5 7v4"/></svg>',
  grid: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><rect x="2" y="2" width="5" height="5" rx="1"/><rect x="9" y="2" width="5" height="5" rx="1"/><rect x="2" y="9" width="5" height="5" rx="1"/><rect x="9" y="9" width="5" height="5" rx="1"/></svg>',
  stack:
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"><path d="M8 2 14 5 8 8 2 5z"/><path d="m2 8.5 6 3 6-3"/><path d="m2 11.5 6 3 6-3"/></svg>',
  chart:
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M2.5 13.5v-4M6.5 13.5V6M10.5 13.5V8.5M14.5 13.5V3"/></svg>',
} as const;

export type UiIconName = keyof typeof ICONS;
</script>

<script setup lang="ts">
import { computed } from "vue";

// `string & {}` сохраняет автодополнение литералов и допускает динамические
// имена (навигация передаёт icon: string из конфига).
const props = defineProps<{ name: UiIconName | (string & {}) }>();

/** Неизвестное имя — пустая иконка, а не падение рендера. */
const svg = computed(() => {
  const key = props.name as UiIconName;
  return key in ICONS ? ICONS[key] : "";
});
</script>

<template>
  <span aria-hidden="true" class="ui-icon" v-html="svg" />
</template>

<!-- Глобальный стиль с низкой специфичностью: правила контейнеров из
     polka.css (.brand svg, .icon-btn svg, .nav-item svg…) должны побеждать. -->
<style>
.ui-icon {
  display: inline-flex;
  flex: none;
  line-height: 0;
}

.ui-icon > :where(svg) {
  display: block;
  width: 1em;
  height: 1em;
}
</style>
