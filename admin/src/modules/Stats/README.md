# Модуль Stats — экран «Статистика»

Порт `viewStats` + бинда `drawCharts` ванильного демо (app.js:355–410, 1020–1038)
и блока экспорт/импорт/сброс (app.js:1485–1509) на Vue 3 + TS.

Публичный API — только `src/modules/Stats/index.ts` (FEOD: глубокие импорты
внутрь модуля запрещены). Серверных запросов своих нет: полка читается через
`useItems` из `@/modules/Library`, все агрегаты считаются на клиенте.

## Состав

```ts
StatsView    — весь экран «Статистика» (единственный компонент)
statsRoutes  — роут /stats (name=ROUTES.STATS, meta { layout: 'shell', title: 'Статистика' })
```

## Панели `.stats-grid` (как в демо)

| Панель                  | Класс          | График                                                                                                                           |
| ----------------------- | -------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Цели года               | `sp8`          | `goals(list)` — строки: тип, `UiProgress` потрачено/план, пометка «цель взята» / «N осталось»                                    |
| Полкушка                | `sp4`          | KPI + `UiProgress` — доля завершённых `doneTotal/counts.all`, подпись `%` + «завершено»                                          |
| По месяцам              | `sp6`          | `UiHeatStrip` — `monthBins` (хит-полоса, пустой год — `UiEmpty`)                                                                 |
| Лучшее за год           | `sp6 best`     | строки пятёрок года (`doneYearOf` + `rating===5`, топ-5), обложка `UiCover s`, вал `5 / 5` в акценте; клик — на страницу позиции |
| Жанры                   | `sp6`          | `UiRows` + `UiProgress` — `genreCounts`, доля от максимума                                                                       |
| Средняя оценка по типам | `sp6 avg-type` | `UiRows` + `UiProgress` — `avgRatingOf(byType(...))` (из 5), формат `fDec`; пусто — `UiEmpty`                                    |
| Данные полки            | `sp12`         | `.data-row`: экспорт JSON, импорт JSON, сброс демо-данных                                                                        |

## Данные полки

- **Экспорт JSON** — `Blob` (`JSON.stringify(items, null, 2)`) → файл
  `polkushka-export.json`, как в демо `exportJson()`.
- **Импорт JSON** — скрытый `input[type=file]` в label-кнопке; файл читается
  `FileReader`, разбирается и валидируется `isExportPayload` из
  `@/modules/Library`, при успехе — `useImportItems` (по одному POST на позицию,
  инвалидирует кэш `['items']`). Невалидный файл — alert
  «Файл не похож на экспорт Полкушки: нужен JSON-массив позиций.»
- **Сброс демо-данных** — двухшаговое подтверждение (как `twoStepReset` демо):
  первый клик меняет надпись на «Точно сбросить?» на 3 секунды, повторный клик
  удаляет все позиции полки через `useDeleteItem` (по одному на id, кэш
  инвалидируется автоматически).

## Используемые данные

- `useItems()` — список полки из кэша TanStack Query.
- `useMediaStats(items)` — `stats` (doneYear, doing, counts, doneTotal), `months`,
  `genres`, `goals`, `doneYear`.
- Чистые функции `avgRatingOf` / `byType` — средние оценки по типам.
- Панели — `UiHeatStrip` (месяцы), `UiProgress` (цели, доля), `UiRows` (жанры, оценки); обложки — `UiCover`.

## Проверка

```sh
bun run type-check && bun run lint
```
