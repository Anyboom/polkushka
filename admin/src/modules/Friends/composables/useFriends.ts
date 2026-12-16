/** Сервер-стейт друзей — TanStack Query v5. Ключи — фабрика из бандла:
 *  { all: ['friends'], state: ['friends','state'], feed: ['friends','feed'],
 *    user: (id) => ['friends', id], discover: (q) => ['friends','discover',q] }.
 *  Мутации инвалидируют ['friends'] целиком — вместе с полками друзей. */
import { computed, toValue, type ComputedRef, type MaybeRefOrGetter, type Ref } from "vue";
import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationReturnType,
  type UseQueryReturnType,
} from "@tanstack/vue-query";

import {
  acceptFriendRequest,
  addFriend,
  declineFriendRequest,
  fetchDiscoverFriends,
  fetchFriend,
  fetchFriendsFeed,
  fetchFriendsState,
  removeFriend,
} from "../api/friendsApi";
import type { FeedEntry, FriendDetail, FriendUser, FriendsState } from "../types/friends.types";

export const friendsKeys = {
  all: () => ["friends"] as const,
  state: () => ["friends", "state"] as const,
  feed: () => ["friends", "feed"] as const,
  user: (id: string) => ["friends", id] as const,
  discover: (q: string) => ["friends", "discover", q] as const,
};

/** Состояние связей: друзья + заявки. Один ключ для страницы «Друзья» и бейджа навигации. */
export function useFriendsState(): UseQueryReturnType<FriendsState, Error> {
  return useQuery({ queryKey: friendsKeys.state(), queryFn: fetchFriendsState });
}

/** Счётчик входящих заявок (AppShell): читает тот же ключ state — отдельного запроса нет */
export function useFriendRequestsCount(): { data: ComputedRef<number> } {
  const state = useFriendsState();
  return { data: computed(() => state.data.value?.incoming.length ?? 0) };
}

/** Лента друзей: недавние завершения, топ-8 */
export function useFriendsFeed(): UseQueryReturnType<FeedEntry[], Error> {
  return useQuery({ queryKey: friendsKeys.feed(), queryFn: fetchFriendsFeed });
}

/** Полка друга. `id` может быть '' в момент перехода — query выключен до появления. */
export function useFriend(id: MaybeRefOrGetter<string>): UseQueryReturnType<FriendDetail, Error> {
  const friendId = computed(() => toValue(id) ?? "");
  return useQuery({
    queryKey: computed(() => friendsKeys.user(friendId.value)),
    enabled: computed(() => friendId.value !== ""),
    queryFn: () => fetchFriend(friendId.value),
  });
}

/** Поиск кандидатов: реактивный ключ ['friends', 'discover', q] — пустая строка тоже валидна
 *  (сервер отдаёт первых не-друзей каталога). */
export function useDiscoverFriends(q: Ref<string>): UseQueryReturnType<FriendUser[], Error> {
  return useQuery({
    queryKey: computed(() => friendsKeys.discover(q.value)),
    queryFn: () => fetchDiscoverFriends(q.value),
  });
}

/** Добавить в друзья (в демо заявка принимается сразу) */
export function useAddFriend(): UseMutationReturnType<FriendUser, Error, string, unknown> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => addFriend(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: friendsKeys.all() });
    },
  });
}

/** Удалить из друзей */
export function useRemoveFriend(): UseMutationReturnType<void, Error, string, unknown> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => removeFriend(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: friendsKeys.all() });
    },
  });
}

/** Принять входящую заявку */
export function useAcceptRequest(): UseMutationReturnType<void, Error, string, unknown> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => acceptFriendRequest(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: friendsKeys.all() });
    },
  });
}

/** Отклонить входящую заявку */
export function useDeclineRequest(): UseMutationReturnType<void, Error, string, unknown> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => declineFriendRequest(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: friendsKeys.all() });
    },
  });
}
