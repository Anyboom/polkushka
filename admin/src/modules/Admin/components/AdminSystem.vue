<script setup lang="ts">
/** Таб «Система»: экспорт JSON ({ users, shares, audit }), пересоздание
 *  демо-данных (двухшаговое) и журнал действий модераторов (последние 10).
 *  Импорт в демо-моке не поддержан — не рисуется. */
import { computed } from "vue";
import { shortDate } from "@/common/utilities/format";
import { Button, UiEmpty, UiPanel } from "@/modules/Ui";

import {
  useAdminAudit,
  useAdminShares,
  useAdminUsers,
  useRegenDemo,
} from "../composables/useAdmin";
import ConfirmButton from "./ConfirmButton.vue";

const usersQuery = useAdminUsers();
const sharesQuery = useAdminShares();
const auditQuery = useAdminAudit();

const regenDemo = useRegenDemo();

/** Экспорт: Blob polkushka-admin.json — как в демо (#admExportAll) */
function exportJson(): void {
  const payload = {
    users: usersQuery.data.value ?? [],
    shares: sharesQuery.data.value ?? [],
    audit: auditQuery.data.value ?? [],
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "polkushka-admin.json";
  a.click();
  URL.revokeObjectURL(a.href);
}

const lastAudit = computed(() => (auditQuery.data.value ?? []).slice(0, 10));
</script>

<template>
  <div class="mb-5 flex items-end justify-between gap-4 max-phone:flex-wrap max-phone:items-start">
    <div>
      <h1 class="text-title font-semibold tracking-[-0.01em]">Система</h1>
      <p class="mt-1 text-soft">Резервные копии, демо-данные и журнал действий модераторов</p>
    </div>
  </div>

  <div class="grid grid-cols-12 gap-3.5">
    <UiPanel
      title="Резервная копия всего"
      meta="пользователи, полки, профили"
      class="col-span-6 max-phone:col-span-12"
    >
      <div class="mt-1.5 flex flex-wrap gap-2.5">
        <Button type="button" variant="secondary" @click="exportJson">Экспорт JSON</Button>
      </div>
      <p class="mt-3 text-sm text-faint">Файл содержит аккаунты и их полки — храните как пароль.</p>
    </UiPanel>

    <UiPanel title="Демо-данные" meta="генератор" class="col-span-6 max-phone:col-span-12">
      <p class="text-sm">
        Пересоздать 40 пользователей и их полки заново. Текущие демо-аккаунты и журнал будут
        заменены.
      </p>
      <div class="mt-3.5">
        <ConfirmButton
          variant="danger"
          label="Пересоздать демо-данные"
          armed-label="Точно пересоздать? Нажмите ещё раз"
          @confirm="regenDemo.mutate()"
        />
      </div>
    </UiPanel>

    <UiPanel
      title="Журнал действий"
      :meta="`последние ${lastAudit.length}`"
      class="col-span-6 max-phone:col-span-12"
    >
      <template v-if="lastAudit.length">
        <div
          v-for="(a, idx) in lastAudit"
          :key="idx"
          class="flex justify-between gap-3 py-[7px] text-sm"
          :class="idx > 0 ? 'border-t border-rule' : ''"
        >
          <span class="text-faint">{{ a.action }} · {{ a.target }}</span>
          <b class="num text-right font-normal text-faint">{{ shortDate(a.at) }}</b>
        </div>
      </template>
      <UiEmpty v-else>Действий модераторов пока не было.</UiEmpty>
    </UiPanel>
  </div>
</template>
