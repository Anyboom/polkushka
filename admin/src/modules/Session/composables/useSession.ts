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

/** queryKeys для домена сессии */
export const sessionKeys = {
  me: () => ["session", "me"] as const,
};

export function useSession() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: sessionKeys.me(),
    queryFn: async () => http<CurrentUser>("me"),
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
