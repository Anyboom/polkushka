import { computed } from "vue";
import { useMutation, useQuery, useQueryClient } from "@tanstack/vue-query";

import { http } from "@/common/api/http";

/** Текущий пользователь (учётка «Полкушки») */
export interface CurrentUser {
  id: string;
  name: string;
  username: string;
}

interface UpdateMeDto {
  name?: string;
}

interface LoginDto {
  /** username или email */
  login: string;
  password: string;
}

/** queryKeys для домена сессии */
export const sessionKeys = {
  me: () => ["session", "me"] as const,
};

/** Отдельная функция для роутер-гарда (вне хуков Vue) */
export function fetchMe(): Promise<CurrentUser> {
  return http<CurrentUser>("me");
}

export function useSession() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: sessionKeys.me(),
    queryFn: fetchMe,
  });

  const user = computed(() => query.data.value ?? null);

  const rename = useMutation({
    mutationFn: async (dto: UpdateMeDto) => http<CurrentUser>("me", { method: "PATCH", body: dto }),
    onSuccess: (updated) => {
      queryClient.setQueryData(sessionKeys.me(), updated);
    },
  });

  return { user, isPending: query.isPending, rename };
}

/** Вход: успех ставит текущего пользователя и чистит кэш чужих данных */
export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (dto: LoginDto) => http<CurrentUser>("login", { method: "POST", body: dto }),
    onSuccess: (user) => {
      queryClient.clear();
      queryClient.setQueryData(sessionKeys.me(), user);
    },
  });
}

/** Выход: чистим весь кэш (следующий /me вернёт 401) */
export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => http<void>("logout", { method: "POST" }),
    onSettled: () => {
      queryClient.clear();
    },
  });
}
