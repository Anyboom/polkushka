# Модуль Charts — графики «Полкушки»

Порт графиков ванильного демо (charts.js, tasteskill) в виде **Vue-компонентов**.
Публичный API — только `src/modules/Charts/index.ts` (FEOD: глубокие импорты
внутрь модуля запрещены). Внешних зависимостей нет: SVG/DOM рисуется вручную,
размеры считаются по измеренному тексту.

## Как это работает

- Каждый компонент получает данные **пропами** и рисует в контейнер `div ref`.
- Движок — `composables/useChartRenderer.ts`: отрисовка в `onMounted`,
  перерисовка на `watch(пропы, …, { deep: true })`, `ResizeObserver` на
  контейнер (порог 4px, как `watch()` в charts.js) и повторная отрисовка,
  когда догрузятся шрифты страницы (`document.fonts.ready`, как `settle()`).
- Цвета — **только из CSS-переменных** контейнера через `getComputedStyle`:
  `--chart-1`, `--chart-muted`, `--grid`, `--axis-ink`, `--ink`, `--surface`,
  `--negative`, `--chart-span` (tailwind.css, работают в обеих темах).
- Примитивы (тики, шаг подписей X, измерение/обрезка текста, рамка SVG, оси,
  tooltip) — в `composables/chartsDraw.ts`, точный порт charts.js:
  тики шагами 1/2/2.5/5×10^n, верх выше наибольшего значения; подписи X
  держат один шаг (часовые — от круглого времени); числа — `Intl.NumberFormat`
  с языком `<html lang>`; `font-variant-numeric: tabular-nums` на контейнере.
- Доступность: у графиков `role="img"` + русская `aria-label`; у столбцов —
  SVG `<title>`; tooltip `.chart-tip` — голый, фон `--surface`, граница
  `--grid`; его анимация гасится глобальным правилом
  `prefers-reduced-motion: reduce` из базовых стилей `tailwind.css`.

## Компоненты

```ts
ChartBars   — { labels: string[]; values: number[]; highlight?: number | null;
                height?: number; format?: (v: number) => string; xAt?: number[] }
ChartLine   — { labels: string[]; series: { name: string; values: (number | null)[] }[];
                height?: number; format?: (v: number) => string;
                today?: number | null; todayLabel?: string; endLabel?: boolean }
ChartRing   — { value: number /* 0..1 */; label: string; sub?: string;
                size?: number /* 132 */; stroke?: number /* 8 */ }
ChartBarList— { rows: { label: string; value: number }[]; thin?: boolean;
                format?: (v: number) => string }
ChartPlan   — { rows: { label: string; planned: number; spent: number;
                committed?: number }[]; format?: (v: number) => string;
                note?: (r) => string }
```

- `ChartBars` — квадратные столбцы, акцент `--chart-1` на `highlight`,
  остальные приглушены `--chart-muted`.
- `ChartLine` — прямые линии 2px без маркеров; `today` — вертикаль «сегодня»,
  после неё линия пунктиром (прогноз), подпись `todayLabel` держится внутри
  графика там, где линии не проходят; `endLabel` — последнее значение у конца
  линии. Разрывы серии (`null`) — линия прерывается.
- `ChartRing` — кольцо прогресса с итогом внутри (например, `72%` / «завершено»).
- `ChartBarList` — рейтинговый список, строка и есть столбец; `thin` —
  тонкие полоски 2px (первая строка — чернила) для узкой карточки.
- `ChartPlan` — план против потраченного: дорожка — план, заливка —
  потраченное, светлый сегмент — зарезервировано, перерасход — хвост
  `--negative` за концом дорожки. Дефолтная пометка — как в демо:
  «цель взята» / «N осталось».

## Использование

```vue
<script setup lang="ts">
import { ChartBars, ChartRing } from "@/modules/Charts";
import { fInt } from "@/common/utilities/format";
</script>

<template>
  <ChartBars :labels="labels" :values="values" :highlight="hl" :height="250" :format="fInt" />
  <ChartRing :value="0.72" label="72%" sub="завершено" />
</template>
```

Форматтеры по умолчанию — `Intl.NumberFormat` с языком документа (аналог
`fInt` демо); передавайте `fInt`/`fDec` из `@/common/utilities/format`, чтобы
совпадать с остальными экранами.
