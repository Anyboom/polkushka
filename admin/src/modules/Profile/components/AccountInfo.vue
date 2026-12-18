<script setup lang="ts">
/** Блок «Об аккаунте»: только чтение из кэша /me (регистрация — YYYY-MM-DD). */
import { computed } from "vue";

import { parseIso } from "@/common/utilities/format";
import { useSession } from "@/modules/Session";
import { UiRows } from "@/modules/Ui";

const { user } = useSession();

const registered = computed(() =>
  user.value?.registered
    ? new Intl.DateTimeFormat("ru", { day: "numeric", month: "long", year: "numeric" }).format(
        parseIso(user.value.registered),
      )
    : "",
);

const rows = computed(() => [
  { label: "Логин", value: `@${user.value?.username ?? ""}` },
  { label: "Email", value: user.value?.email || "—" },
  { label: "Регистрация", value: registered.value || "—" },
]);
</script>

<template>
  <UiRows>
    <div
      v-for="row in rows"
      :key="row.label"
      class="flex items-baseline justify-between gap-4 py-1.5"
    >
      <span class="text-sm text-soft">{{ row.label }}</span>
      <span class="min-w-0 truncate text-right text-sm">{{ row.value }}</span>
    </div>
  </UiRows>
</template>
