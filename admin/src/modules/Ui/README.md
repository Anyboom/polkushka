# Модуль Ui — дизайн-система «Полкушки»

UI-кит приложения: shadcn-vue (Reka UI), адаптированный под дизайн-токены
`src/app/styles/tokens.css` (мост — `src/app/styles/shadcn.css`), плюс
собственные компоненты бренда. Публичный API — только `src/modules/Ui/index.ts`
(FEOD: глубокие импорты внутрь модуля запрещены).

## Состав

- `components/ui/*` — исходники shadcn-vue (button, input, textarea, select,
  dialog, sheet, dropdown-menu, table, tabs, checkbox, switch, badge, skeleton,
  tooltip). Логика Reka UI не менялась — адаптированы только классы:
  контролы — пилюли (`--radius-control`), высота 36px (`--control-height`),
  поверхности/границы/цвета — через токены.
- `components/icons/UiIcon.vue` — единая иконка `<UiIcon name="..."/>`;
  инлайновые SVG из демо (полный словарь `ICONS` + `BRAND`), рисуются
  `currentColor`, размер 1em. Имена: `brand, menu, search, shield, friends, x,
  plus, star, starFill, back, share, sun, moon, trash, grid, stack, chart`.
- `components/UiCover.vue` — обложка-«корешок» (классы `.cover`/`.coverlink`
  из polka.css). Цвет `--cover-N` по хэшу `title+creator` (хэш из демо);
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

- Значения — только токены `tokens.css` (сырые цвета/числа в компонентах запрещены).
- Классы polka.css (`.panel`, `.rows`, `.lib`, `.pill`, …) применяются на страницах;
  ui-компоненты не дублируют их стили.
- Шрифт Inter 400/500/600 — жирнее 600 нельзя.
