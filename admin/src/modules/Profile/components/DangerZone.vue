<script setup lang="ts">
/** Опасная зона: удаление аккаунта. Двухшаговое подтверждение (armed-логика),
 *  DELETE /me — после успеха кэш чистится, уводим на страницу входа. */
import { onBeforeUnmount, ref } from "vue";
import { useRouter } from "vue-router";

import { ROUTES } from "@/common/constants/routes";
import { useDeleteMe } from "@/modules/Session";
import { Button } from "@/modules/Ui";

const router = useRouter();
const deleteMe = useDeleteMe();

const ARMED_MS = 3000;
const armed = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;

function onArm(): void {
  if (!armed.value) {
    armed.value = true;
    timer = setTimeout(() => {
      armed.value = false;
    }, ARMED_MS);
    return;
  }
  if (timer) clearTimeout(timer);
  armed.value = false;
  void onDelete();
}

/** Аккаунт удаляется безвозвратно: чистим кэш и уводим на вход */
async function onDelete(): Promise<void> {
  await deleteMe.mutateAsync();
  await router.push({ name: ROUTES.AUTH_LOGIN });
}

onBeforeUnmount(() => {
  if (timer) clearTimeout(timer);
});
</script>

<template>
  <div class="grid gap-3">
    <p class="text-sm text-soft">
      Полка, друзья и публичные ссылки будут удалены безвозвратно. Аккаунт сразу разлогинится.
    </p>
    <div>
      <Button
        type="button"
        variant="secondary"
        :disabled="deleteMe.isPending.value"
        class="text-negative"
        @click="onArm"
      >
        {{
          deleteMe.isPending.value
            ? "Удаляем…"
            : armed
              ? "Точно удалить аккаунт?"
              : "Удалить аккаунт"
        }}
      </Button>
    </div>
  </div>
</template>
