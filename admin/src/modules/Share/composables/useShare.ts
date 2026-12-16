/** Сервер-стейт «Публичного профиля» — TanStack Query v5. Ключи — фабрика из
 *  бандла: { prefs: ['share','prefs'], code: (c) => ['share', c] }. */
import { computed, toValue, type MaybeRefOrGetter } from "vue";
import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseQueryReturnType,
} from "@tanstack/vue-query";
import type { FetchError } from "ofetch";

import {
  createShareLink,
  fetchSharePrefs,
  fetchShareSnapshot,
  updateSharePrefs,
} from "../api/shareApi";
import type { SharePrefs, ShareSnapshot, UpdateSharePrefsDto } from "../types/share.types";

export const shareKeys = {
  prefs: () => ["share", "prefs"] as const,
  code: (code: string) => ["share", code] as const,
};

/** Настройки публичного профиля (как вас представить / что входит в ссылку) */
export function useSharePrefs(): UseQueryReturnType<SharePrefs, Error> {
  return useQuery({
    queryKey: shareKeys.prefs(),
    queryFn: fetchSharePrefs,
  });
}

/** Обновление настроек: кэш настроек обновляется сразу, без инвалидации */
export function useUpdateSharePrefs() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: UpdateSharePrefsDto) => updateSharePrefs(dto),
    onSuccess: (updated) => {
      queryClient.setQueryData<SharePrefs>(shareKeys.prefs(), updated);
    },
  });
}

/** Создание снимка полки; результат ({ code, createdAt }) остаётся в mutation.data */
export function useCreateShareLink() {
  return useMutation({
    mutationFn: () => createShareLink(),
  });
}

/** Снимок полки по коду ссылки. `code` может быть '' в момент перехода — query
 *  выключен до появления. 404 не ретраится в UI: TError = FetchError, у него
 *  наружу смотрят `.data.error` и `.statusCode`. */
export function useShareSnapshot(
  code: MaybeRefOrGetter<string>,
): UseQueryReturnType<ShareSnapshot, FetchError> {
  const snapshotCode = computed(() => toValue(code) ?? "");
  return useQuery<ShareSnapshot, FetchError>({
    queryKey: computed(() => shareKeys.code(snapshotCode.value)),
    queryFn: () => fetchShareSnapshot(snapshotCode.value),
    enabled: computed(() => snapshotCode.value !== ""),
  });
}
