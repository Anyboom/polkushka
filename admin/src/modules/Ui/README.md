# Модуль Ui — дизайн-система «Полкушки»

UI-кит приложения: shadcn-vue (Reka UI), адаптированный под дизайн-токены
`src/app/styles/tailwind.css` (единый Tailwind-файл), плюс
собственные компоненты бренда. Публичный API — только `src/modules/Ui/index.ts`
(FEOD: глубокие импорты внутрь модуля запрещены).

## Состав

- `components/ui/*` — исходники shadcn-vue (button, input, textarea, select,
  dialog, sheet, dropdown-menu, table, tabs, checkbox, switch, badge, skeleton,
  tooltip). Логика Reka UI не менялась — адаптированы только классы:
  контролы — пилюли (`--radius-control`), высота 36px (`--control-height`),
  поверхности/границы/цвета — через токены.
- `components/icons/UiIcon.vue` — единая иконка `<UiIcon name="..."/>` — обёртка
  над **Lucide** (`@lucide/vue`). Имена (и соответствия): `menu, search,
  shield→ShieldCheck, friends→Users, x, plus, star/starFill, back→ArrowLeft,
  share→Share2, sun, moon, trash→Trash2, grid→LayoutGrid, stack→Layers,
  chart→ChartColumn`. Рисуются `currentColor`, размер — 1em (классы `text-*`).
- `components/UiLogo.vue` — фирменный знак «Полкушки» (полка с янтарным
  корешком); размер — 1em, задаётся классом (`class="text-2xl"`).
- `components/UiCover.vue` — обложка-«корешок» (классы `.cover`/`.coverlink`
  из прежней системы). Цвет `--cover-N` по хэшу `title+creator` (хэш из демо);
  `size="s|m"` — монограмма из двух первых слов, `size="l|xl|''"` —
  название + автор; `link` — рендер кнопкой с событием `open`.

## Использование

```vue
<script setup lang="ts">
import { Button, UiCover, UiIcon, Input } from "@/modules/Ui";

function open() {
  /* переход на карточку */
}
</script>

<template>
  <Button variant="default" size="sm"> <UiIcon name="plus" /> Добавить </Button>

  <Input v-model="query" placeholder="Поиск…" />

  <UiCover :item="{ title: 'Дюна', creator: 'Фрэнк Герберт' }" size="m" />
  <UiCover :item="item" size="l" link @open="open" />
</template>
```

## Правила

- Значения — только токены `tailwind.css` (сырые цвета/числа в компонентах запрещены).
- Шрифт Inter 400/500/600 — жирнее 600 нельзя.
