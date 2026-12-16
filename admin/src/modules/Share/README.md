# Share — публичный профиль

Модуль «Публичный профиль» (порт viewShare/viewPublic/pubBody демо-сайта).
Ссылка `/p/<code>` открывает **снимок** полки на момент создания: владелец копирует
ссылку, гость видит статичную страницу без возможности что-либо изменить.

## Структура

```
src/modules/Share/
├── api/shareApi.ts            # GET/PATCH share/me, POST share, GET share/:code
├── composables/useShare.ts    # shareKeys + query/mutation-композаблы
├── types/share.types.ts       # SharePrefs, UpdateSharePrefsDto, ShareLinkCreated, ShareSnapshot
├── components/
│   ├── PublicProfileView.vue  # тело публичной полки (страница /p/:code и предпросмотр)
│   └── ShareSettingsView.vue  # экран настроек внутри основного каркаса
├── pages/
│   ├── share.vue              # /share  (layout shell, тонкая)
│   └── public.vue             # /p/:code (layout guest, тонкая)
├── routes.ts                  # shareRoutes → app/router.ts
└── index.ts                   # публичный API модуля (FEOD: наружу — только отсюда)
```

## Контракты

- `GET /share/me` → `SharePrefs { name, showTodo, showNotes }`; `PATCH /share/me` — частичное обновление.
- `POST /share` → `{ code, createdAt }` — создаёт свежий снимок текущей полки.
- `GET /share/:code` → `Snapshot { code, name, createdAt, showTodo, showNotes, list }`;
  404 не перехватывается — наружу летит `FetchError` (`.data.error`, `.statusCode`).

Query keys: `{ prefs: ['share','prefs'], code: (c) => ['share', c] }` (`shareKeys`).

## Композаблы

| Композабл                | Что делает                                                      |
| ------------------------ | --------------------------------------------------------------- |
| `useSharePrefs()`        | query настроек                                                  |
| `useUpdateSharePrefs()`  | mutation → `setQueryData` в кэш настроек                        |
| `useCreateShareLink()`   | mutation → возвращает `{ code, createdAt }`                     |
| `useShareSnapshot(code)` | query снимка; `enabled` пока `code` пуст; `TError = FetchError` |

## Компоненты

- **PublicProfileView** — props: `list: MediaItem[]`, `showTodo?: boolean | null`, `heading?: string`.
  KPI-лента (`statsAll`), «Сейчас на полке» (`doingOf`, 8 ячеек .shelf), «Завершено по неделям»
  (`ChartBars` + `weeklyBins(list, 10)`, акцент — последняя неделя, иначе максимум), «Вся полка»
  (таблица `.lib`, сортировка `STATUS_ORDER` + title, `cursor: default`). `showTodo: false`
  превращает KPI «Запланировано» в «— / скрыто владельцем».
- **ShareSettingsView** — настройка имени и переключателей (PATCH по change/переключению),
  «Скопировать ссылку» и «Открыть как гость» (каждая сначала создаёт снимок POST /share,
  URL = `window.location.origin + '/p/' + code`), saved-stamp 2.5 с, предпросмотр из кэша `useItems`.

Ссылка на страницу выставляет `document.title` в тонкой странице `/p/:code` (watchEffect) —
допустимый побочный эффект UI-композиции.

## Зависимости внутри FEOD

`common` (типы/константы/format/http) → `@/modules/Ui` (Button, Input, Switch, UiIcon, UiCover),
`@/modules/Charts` (ChartBars), `@/modules/Library` (statsAll, doingOf, weeklyBins, todoOf, useItems).
Наружу модуль отдаёт только то, что перечислено в `index.ts`.
