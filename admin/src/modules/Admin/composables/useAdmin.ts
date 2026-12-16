/** Сервер-стейт админки — TanStack Query v5. Ключи — фабрика из бандла:
 *  { all: ['admin'], users: ['admin','users'], user: (id) => ['admin','users',id], … }.
 *  Мутации инвалидируют соответствующие ['admin']-ветки; detail пользователя
 *  после PATCH/очистки полки обновляется setQueryData — drawer видит свежие
 *  данные сразу (сервер возвращает обновлённую сущность). */
import { computed, toValue, type MaybeRefOrGetter } from "vue";
import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseQueryReturnType,
} from "@tanstack/vue-query";

import { parseIso } from "@/common/utilities/format";

import {
  clearShelf,
  deleteUser,
  fetchAdminAudit,
  fetchAdminShares,
  fetchAdminUser,
  fetchAdminUsers,
  patchShare,
  patchUser,
  regenDemo,
} from "../api/adminApi";
import type {
  AdminFilter,
  AdminUser,
  AdminUserStats,
  AuditEntry,
  PatchShareDto,
  PatchUserDto,
  ShareLink,
} from "../types/admin.types";

export type { AdminFilter };

export const adminKeys = {
  all: ["admin"] as const,
  users: ["admin", "users"] as const,
  user: (id: string) => ["admin", "users", id] as const,
  shares: ["admin", "shares"] as const,
  audit: ["admin", "audit"] as const,
};

/** Список всех пользователей */
export function useAdminUsers(): UseQueryReturnType<AdminUser[], Error> {
  return useQuery({ queryKey: adminKeys.users, queryFn: fetchAdminUsers });
}

/** Карточка пользователя. `id` может быть '' пока drawer закрыт — query выключен. */
export function useAdminUser(id: MaybeRefOrGetter<string>): UseQueryReturnType<AdminUser, Error> {
  const userId = computed(() => toValue(id) ?? "");
  return useQuery({
    queryKey: computed(() => adminKeys.user(userId.value)),
    enabled: computed(() => userId.value !== ""),
    queryFn: () => fetchAdminUser(userId.value),
  });
}

/** Публичные ссылки-снимки */
export function useAdminShares(): UseQueryReturnType<ShareLink[], Error> {
  return useQuery({ queryKey: adminKeys.shares, queryFn: fetchAdminShares });
}

/** Журнал действий модераторов */
export function useAdminAudit(): UseQueryReturnType<AuditEntry[], Error> {
  return useQuery({ queryKey: adminKeys.audit, queryFn: fetchAdminAudit });
}

/** Роль/блокировка: detail обновляется сразу, список инвалидируется */
export function usePatchUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: PatchUserDto }) => patchUser(id, dto),
    onSuccess: (updated) => {
      queryClient.setQueryData<AdminUser>(adminKeys.user(updated.id), updated);
      void queryClient.invalidateQueries({ queryKey: adminKeys.users });
    },
  });
}

/** Удаление аккаунта: инвалидируется список (detail 404-ит сам собой) */
export function useDeleteUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteUser(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminKeys.users });
    },
  });
}

/** Очистка полки: сервер возвращает пользователя с пустой полкой */
export function useClearShelf() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => clearShelf(id),
    onSuccess: (updated) => {
      queryClient.setQueryData<AdminUser>(adminKeys.user(updated.id), updated);
      void queryClient.invalidateQueries({ queryKey: adminKeys.users });
    },
  });
}

/** Отзыв/восстановление публичной ссылки */
export function usePatchShare() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ code, dto }: { code: string; dto: PatchShareDto }) => patchShare(code, dto),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminKeys.shares });
    },
  });
}

/** Пересоздание демо-данных — инвалидируется вся ветка ['admin'] */
export function useRegenDemo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => regenDemo(),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: adminKeys.all });
    },
  });
}

const DAY_MS = 86_400_000;

/** Дата не старше N дней (registered/lastSeen — строки YYYY-MM-DD). */
export function isRecent(isoDate: string, days = 7): boolean {
  return (Date.now() - parseIso(isoDate).getTime()) / DAY_MS <= days;
}

/** Клиентские фильтры списка пользователей — порт adminFilteredList() демо:
 *  поиск по name+username+email (lower-case) и фильтр
 *  all / admin / banned / new (registered ≤ 7 дн) / active (lastSeen ≤ 7 дн). */
export function filterAdminUsers(list: AdminUser[], q: string, filter: AdminFilter): AdminUser[] {
  const query = q.trim().toLowerCase();
  return list.filter((u) => {
    const hit = !query || `${u.name} ${u.username} ${u.email}`.toLowerCase().includes(query);
    const pass =
      filter === "all"
        ? true
        : filter === "admin"
          ? u.role === "admin"
          : filter === "banned"
            ? u.banned
            : filter === "new"
              ? isRecent(u.registered)
              : isRecent(u.lastSeen);
    return hit && pass;
  });
}

/** Агрегаты полки пользователя — порт adminUserStats() демо. */
export function adminUserStats(u: AdminUser): AdminUserStats {
  const rated = u.items.filter((i) => i.rating > 0);
  return {
    all: u.items.length,
    doing: u.items.filter((i) => i.status === "doing").length,
    done: u.items.filter((i) => i.status === "done").length,
    avg: rated.length ? rated.reduce((s, i) => s + i.rating, 0) / rated.length : null,
  };
}
