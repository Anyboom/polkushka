# Friends

Друзья «Полкушки»: заявки, лента активности друзей, поиск кандидатов и публичная полка друга.
Порт `viewFriends`/`viewFriend`/`pubBody` из демо (`polkushka-demo` app.js) на Vue + TanStack Query.

## Структура

```
types/friends.types.ts    — FriendUser, FriendsState, FriendDetail, FeedEntry
api/friendsApi.ts         — тонкие обёртки над @/common/api/http
composables/useFriends.ts — queries + mutations, фабрика ключей friendsKeys
components/FriendsView.vue — экран «Друзья» (панели заявок/друзей/ленты/поиска)
components/FriendShelf.vue — полка друга (KPI, полка, недели, вся полка)
pages/friends.vue, pages/friend.vue — тонкие страницы
routes.ts                 — /friends и /friends/:id (layout shell)
```

## Публичный API (`@/modules/Friends`)

- Компоненты: `FriendsView`, `FriendShelf` (props: `id`).
- Композаблы: `useFriendsState`, `useFriendRequestsCount` (бейдж навигации AppShell,
  читает тот же ключ state), `useFriendsFeed`, `useFriend(id)`, `useDiscoverFriends(q)`,
  мутации `useAddFriend` / `useRemoveFriend` / `useAcceptRequest` / `useDeclineRequest`
  — все инвалидируют `['friends']` целиком (включая полки друзей).
- Ключи: `friendsKeys = { all, state, feed, user(id), discover(q) }`.
- Типы: `FriendUser`, `FriendsState`, `FriendDetail`, `FeedEntry`.
- Роуты: `friendsRoutes` (имена `ROUTES.FRIENDS`, `ROUTES.FRIEND`).

## Данные (Mirage, namespace `/api`)

- `GET /friends` → `{ friends, incoming, outgoing: FriendUser[] }`
- `POST /friends { id }` · `DELETE /friends/:id`
- `POST /friend-requests/:id/accept` · `POST /friend-requests/:id/decline`
- `GET /friends/discover?q=` → `FriendUser[]` (до 6; не друзья/не заявки)
- `GET /friends/feed` → `{ user: { id, name }, item: MediaItem, event, at }[]`
  (активность друзей: finished/started/added, топ-12)
- `GET /friends/:id` → `FriendUser & { items: MediaItem[] }` | 404

## Зависимости от других модулей

- `@/modules/Library` — `statsAll`, `weeklyBins`, `doingOf`, `formatAvg` для полки друга.
- `@/modules/Ui` — `UiHeatStrip` для «Завершено по неделям» (хит-полоса).
- `@/modules/Ui` — `Button`, `UiCover`, `UiIcon`.

## Особенности

- Двухшаговое удаление из друзей — порт unfriend демо: первый клик «взводит» кнопку
  (2.5 с), второй — удаляет.
- Поиск кандидатов: реактивный ключ `['friends', 'discover', q]`; пустая строка валидна —
  сервер отдаёт первых не-друзей каталога, поэтому панель «Найти друзей» живая сразу.
- 404 полки друга → back-link + `.empty` («Пользователь не найден»).
