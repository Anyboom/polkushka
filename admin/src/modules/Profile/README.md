# Профиль

Страница настроек аккаунта: аватар, личные данные, пароль, справка и удаление.

## Структура

- `pages/profile.vue` — тонкая композиция → `components/ProfileView.vue` (панели UiPanel).
- `components/`:
  - `AvatarForm.vue` — выбор файла → кроп 256×256 → data-URL → `PATCH /me/avatar`;
    `UiAvatar` рисует картинку вместо инициала.
  - `NameForm.vue` — имя, мутация `rename` из modules/Session (`PATCH /me`).
  - `PasswordForm.vue` — current/next/confirm, `PATCH /me/password`.
  - `AccountInfo.vue` — логин/email/дата регистрации из кэша `/me` (только просмотр).
  - `DangerZone.vue` — `DELETE /me` с двухшаговым подтверждением, затем logout на /login.

## Заметки

- Логин (username) не редактируется — только отображается в «Об аккаунте».
- Все мутации принадлежат домену сессии: `modules/Session` (`useAvatar`,
  `usePassword`, `useDeleteMe`), Profile только их отображает. Серверные данные
  в Pinia не дублируются.
- `serverError(reason)` — из modules/Auth (формы auth и профиля читают ошибки API
  одинаково: `{ error: string }`).
- Мок-хендлеры — `app/integrations/mock-worker/handlers/session.ts`, схемы —
  `handlers/schemas.ts`. У сеяных пользователей пароль не задан: любой «текущий»
  пароль проходит (демо).
