/** Композаблы авторизации: регистрация и серверные ошибки форм.
 *  Логин/выход живут в modules/Session (домен сессии). */
import { useMutation, useQueryClient } from "@tanstack/vue-query";

import { http } from "@/common/api/http";

import { useLogin, sessionKeys } from "@/modules/Session";

import type { CurrentUser } from "@/modules/Session";

/** Тело ошибки API: { error: string } */
function serverError(reason: unknown): string {
  const data = (reason as { data?: { error?: string } } | undefined)?.data;
  return data?.error ?? "Что-то не так с сетью — попробуйте ещё раз";
}

export function useRegister() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (dto: { name: string; username: string; email: string; password: string }) =>
      http<CurrentUser>("register", { method: "POST", body: dto }),
    onSuccess: (user) => {
      queryClient.clear();
      queryClient.setQueryData(sessionKeys.me(), user);
    },
  });
}

export { useLogin, serverError };
