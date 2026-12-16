# Admin

Админ-раздел демо «Полкушка»: пользователи, публичные профили, система.

## Структура

- `api/adminApi.ts` — обёртки Mirage API: `GET /admin/users[/:id]`,
  `PATCH /admin/users/:id`, `DELETE /admin/users/:id`, `DELETE /admin/users/:id/items`,
  `GET /admin/shares`, `PATCH /admin/shares/:code`, `GET /admin/audit`,
  `POST /admin/demo/regen`.
- `composables/useAdmin.ts` — TanStack Query: `adminKeys`
  (`['admin']` / users / user(id) / shares / audit), `useAdminUsers`,
  `useAdminUser(id)`, `useAdminShares`, `useAdminAudit`; мутации
  `usePatchUser`, `useDeleteUser`, `useClearShelf`, `usePatchShare`,
  `useRegenDemo`. Чистые функции: `filterAdminUsers(list, q, filter)`
  (поиск по name+username+email; фильтр all/admin/banned/new/active),
  `adminUserStats(u)` → `{ all, doing, done, avg }`, `isRecent(iso, days=7)`.
- `components/` — `AdminView` (табы Обзор/Пользователи/Публичные профили/Система,
  активный таб из `route.params.tab`, невалидный → dashboard),
  `AdminDashboard` (KPI, регистрации по неделям, топ позиций, типы медиа,
  быстрые действия), `AdminUsers` (карточки-фильтры, поиск, таблица),
  `AdminUserDrawer` (карточка: блокировка/роли/очистка полки/публичный
  профиль/удаление с подтверждением вводом имени), `AdminShares`
  (ссылки-снимки, отзыв/возврат), `AdminSystem` (экспорт JSON,
  пересоздание демо-данных, журнал действий).
- `routes.ts` — `/admin` и `/admin/:tab` (layout `shell`, заголовок
  «Админ-панель»).

## Заметки

- Детали пользователя после мутаций обновляются `setQueryData` — drawer всегда
  показывает свежие данные; списки инвалидируются.
- Основной админ (`id === 'u1'`) защищён от снятия прав.
- Импорт JSON в демо-моке не поддержан — на вкладке «Система» не рисуется.
- Двухшаговые подтверждения (`ConfirmButton`): очистка полки, пересоздание
  демо-данных; удаление аккаунта — подтверждение вводом имени.
