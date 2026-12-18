# AGENTS.md

Vue 3 + Vite + TS SPA. Bun — менеджер пакетов (`bun install` здесь, не в корне). Node: `^22.18.0 || >=24.12.0`.

## Commands

```sh
bun dev            # Vite dev server
bun run build      # type-check (vue-tsc) + build, параллельно
bun run type-check # vue-tsc --build
bun run lint       # oxlint --type-aware (включая FEOD-структурные правила)
bun run fmt        # oxfmt (fmt:check — только проверка)
bun run commit     # git-cz
```

- **Тестов нет.** Verification = `lint` + `type-check`, либо `bun run build` (он типизирует).

## Commits & hooks

- Conventional Commits с опциональным gitmoji-префиксом, напр. `✨ feat: ...`, `🩹 fix: ...` (см. корневой `commitlint.config.js`). Прекоммит гоняет `lint-staged`: oxlint + oxfmt на staged-файлы, конфиг — в `package.json`. Перед коммитом — `bun run fmt` в нужном пакете.

## Архитектура (FEOD)

Структура навязывается oxlint (`@o-feod/oxlint-structure-plugin`, `oxlint.config.ts`); источник истины — `feod.config.json` + `feod.profile.md`.

- Слои: `src/app/`, `src/pages/`, `src/modules/`, `src/common/`, `src/globals/`. Алиас `@` → `src`.
- Модули отдают публичный API через свой `index.ts`; **глубокие импорты в модули запрещены**. В `common/` — глубина максимум 1.
- Роутинг ручной (`src/app/router.ts`), не file-based; константы роутов живут в модулях.
- UI-кит — `modules/Ui` (shadcn-vue на Reka UI), адаптирован под токены в `src/app/styles/`; тема через `data-theme` на `<html>`. Иконки — только через обёртку `<UiIcon name="..."/>` (Lucide), сырые импорты иконок не добавлять.

## Особенности стека

- **Настоящего бэкенда за SPA нет**: в dev весь API-трафик перехватывает MSW (`src/app/integrations/mock-worker/`, worker — `public/mockServiceWorker.js`). Хендлеры и данные моков лежат там же; в прод-бандл MSW не попадает. Новое API-обращение = новый MSW-хендлер.
- Сервер-стейт — TanStack Query; клиентский UI-стейт — Pinia. **Не дублировать серверные данные в Pinia.**
- HTTP-клиент — единственный инстанс ofetch в `src/common/api/http.ts` (baseURL `/api`).
- Формы: valibot-схемы + `@formisch/vue`.
- Комментарии и README модулей — на русском, следовать стилю.
