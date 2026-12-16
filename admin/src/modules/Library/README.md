# Модуль Library — ядро домена «Полкушка»

Трекер позиций полки: книги, сериалы, фильмы, игры. Портирован из демо
`polkushka-demo` (viewLibrary / viewDetail / addDialog / filteredList).

## Состав

```
Library/
  api/libraryApi.ts        — ofetch-клиент: CRUD /items, импорт файла экспорта
  types/library.types.ts   — LibraryFilters/LibrarySort, Create/UpdateItemDto, SORT_LABELS
  composables/useLibrary.ts   — TanStack Query: useItems/useItem/мутации, applyLibraryFilters
  composables/useMediaStats.ts — все агрегаты демо (чистые функции + useMediaStats)
  store/libraryStore.ts    — Pinia: только type/status/sort (UI-стейт)
  components/              — LibraryTable, CountCards, StatusSegmented, LibraryTools,
                             AddItemDialog, ItemDetail
  pages/                   — library.vue, item.vue (тонкие)
  routes.ts                — /library, /items/:id
```

## Принципы

- **Сервер-стейт** — TanStack Query (`libraryKeys`), в Pinia не дублируется.
- **q (поиск)** живёт в роуте `?q=` — синхронизируется и с топбаром.
- **Агрегаты** считаются на клиенте из `MediaItem[]` (как в демо); сервер отдаёт сырые сущности.
- Инварианты (`done ⇒ finished/progress=total`, `doing ⇒ last`, прогресс-границы) держит сервер.
- GET `/items/:id` нет — деталь достаётся фильтрацией из `getAll()` (кэш прогрет списком).
- Стили — утилиты Tailwind v4 (токены в `app/styles/tailwind.css`); на мобиле таблица
  превращается в список средствами CSS, разметка не дублируется.

## Публичный API (index.ts)

См. `index.ts`: композаблы запросов/мутаций, чистые агрегаты (`statsAll`, `weeklyBins`,
`monthBins`, `genreCounts`, `goals`, `doingOf`, `todoOf`, `doneYearOf`, `doneTotalOf`,
`avgRatingOf`, `byType`), `applyLibraryFilters`, типы, компоненты, `libraryRoutes`.
Модули Dashboard/Stats/Share/Friends импортируют агрегаты отсюда.
