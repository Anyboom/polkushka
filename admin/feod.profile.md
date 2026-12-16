---
feod-profile: 1
---

# FEOD profile

> Overrides the defaults of the feod skill. To change it, run the skill's init flow again.

| Parameter                           | Value                                                               |
| ----------------------------------- | ------------------------------------------------------------------- |
| modification                        | base                                                                |
| multiapp                            | no                                                                  |
| framework                           | vue (spa)                                                           |
| srcRoot / alias                     | src / @                                                             |
| layers                              | app, pages, modules, common, globals                                |
| pages                               | keep                                                                |
| modulePages                         | yes                                                                 |
| fileBasedRouting                    | no (manual router in `app/router.ts`; routes exported from modules) |
| privatePageModules (`pages/_name/`) | allow                                                               |
| common.allowIndex                   | false                                                               |
| modules.allowDeepImports            | false                                                               |
| singleFileModules                   | no                                                                  |
| transitModules                      | none                                                                |
| uiKit                               | separate module (`modules/Ui` — shadcn-vue)                         |
| layouts                             | app only (`app/layouts/`)                                           |
| ioc                                 | required for cross-module links                                     |
| ddd                                 | no                                                                  |
| lint                                | oxlint (`@o-feod/oxlint-structure-plugin`, wired now)               |

## Project notes

- «Полкушка» — трекер книг, сериалов, фильмов и игр. Дизайн-источник: демо
  `polkushka-demo` (tokens.css / app.css / polka.css), портирован в `app/styles/`.
- shadcn-vue живёт в `modules/Ui`; компоненты адаптированы под токены `tokens.css`
  (мост — `app/styles/shadcn.css`), тема через `data-theme` на `<html>`.
- Сервер-стейт — TanStack Query (`app/config/query.ts`), клиентский UI-стейт — Pinia
  (store внутри своего доменного модуля). Серверные данные в Pinia не дублируются.- Мок-бэкенд — MSW (Mock Service Worker, `app/integrations/mock-worker/`), поднимается
  до mount'а, только в dev; service worker — `public/mockServiceWorker.js`.
- HTTP-клиент — ofetch, единый инстанс в `common/api/http.ts` (baseURL `/api`).
