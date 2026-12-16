# Dashboard — экран «Обзор»

Порт вьюхи `viewOverview` ванильного демо «Полкушка» в FEOD-модуль.

## Структура

```
Dashboard/
├── components/DashboardView.vue  — вся вёрстка и данные экрана
├── pages/dashboard.vue           — тонкая страница: маршрутизация событий
├── routes.ts                     — dashboardRoutes (path «/», layout shell)
├── index.ts                      — публичный API модуля
└── README.md
```

## Экран (DashboardView)

- **title-row** — h1 «Обзор» + динамическая строка бэклога за 7 дней
  (`backlogDelta > 0` → «бэклог вырос на K», иначе «полка не растёт») и кнопка
  «Добавить» (событие `add`, диалог открывается над экраном).
- **KPI-лента** (`.kpis`) — В работе (lead `--fs-lead`, cap «из N позиций на полке»),
  Завершено за год, Запланировано, Средняя оценка (`formatAvg` / «—»).
- **`.overview-grid` → main-col**:
  - панель «Сейчас на полке» — `.shelf`, до 8 позиций в работе
    (`doingOf`): обложка `UiCover l`, полоска прогресса, подпись
    «прогресс / объём · единица» + `daysAgo(last || added)`; клик/Enter/Space →
    `open(id)`; в подвале при >8 — «Все в работе — N» → `go('/library')`;
  - панель «Завершено по неделям» — `ChartBars` поверх `weeklyBins(items, 10)`,
    акцент: текущая неделя, если пуста — неделя с максимумом; мета
    «10 недель · всего N».
- **`.rail`**:
  - «Дальше» — `todoOf` slice 5: `UiCover m`, подстрока «тип · жанр»,
    справа `daysAgo(added)`; подвал при >5 — «Все запланированное — N» → `/library`;
  - «Недавно завершено» — `doneYearOf` slice 6: подстрока «тип · оценка/5»,
    справа `shortDate(finished)`; подвал при >5 — «Весь год — N» → `/stats`.

## События

| Событие | Payload | Назначение                                    |
| ------- | ------- | --------------------------------------------- |
| `add`   | —       | Кнопка «Добавить» (диалог живёт внутри view)  |
| `open`  | `id`    | Клик по позиции → карточка (`/items/:id`)     |
| `go`    | `path`  | Ссылки-подвалы панелей → `/library`, `/stats` |

## Данные и состояния

- Список — `useItems()` (TanStack Query, кэш `['items']`); числа считаются на
  клиенте: `statsAll`, `doingOf`, `todoOf`, `doneYearOf`, `weeklyBins` из
  `@/modules/Library`.
- `isLoading` → skeleton-панели той же структуры (класс `.skeleton`).
- Ошибка → `.empty`; полка без позиций → `.empty` «Полка пуста — добавьте
  первую позицию».

## Зависимости

`@/modules/Ui` (Button, UiIcon, UiCover), `@/modules/Charts` (ChartBars),
`@/modules/Library` (данные и агрегаты), `@/common/utilities/format`,
`@/common/constants/{media,routes}`. Разметка — утилиты Tailwind + примитивы Ui
(`overview-grid`, `shelf`, `rail`, `kpis`, `panel`, `rows`, `row`, `card-link`,
`empty`, `skeleton`); все значения — токены `app/styles/tailwind.css`.
