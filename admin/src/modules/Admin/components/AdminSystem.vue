<script setup lang="ts">
/** Таб «Система»: экспорт JSON ({ users, shares, audit }), пересоздание
 *  демо-данных (двухшаговое) и журнал действий модераторов (последние 10).
 *  Импорт в демо-моке не поддержан — не рисуется. */
import { computed } from "vue";
import { shortDate } from "@/common/utilities/format";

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
  <div class="title-row">
    <div>
      <h1>Система</h1>
      <p class="sub">Резервные копии, демо-данные и журнал действий модераторов</p>
    </div>
  </div>

  <div class="stats-grid">
    <section class="panel sp6">
      <header>
        <h2>Резервная копия всего</h2>
        <span class="meta">пользователи, полки, профили</span>
      </header>
      <div style="display: flex; gap: 10px; flex-wrap: wrap; margin-top: 6px">
        <button type="button" class="btn" @click="exportJson">Экспорт JSON</button>
      </div>
      <p class="hint" style="margin-top: var(--sp-3)">
        Файл содержит аккаунты и их полки — храните как пароль.
      </p>
    </section>

    <section class="panel sp6">
      <header>
        <h2>Демо-данные</h2>
        <span class="meta">генератор</span>
      </header>
      <p style="font-size: 13px">
        Пересоздать 40 пользователей и их полки заново. Текущие демо-аккаунты и журнал будут
        заменены.
      </p>
      <div style="margin-top: var(--sp-4)">
        <ConfirmButton
          class="danger-text"
          label="Пересоздать демо-данные"
          armed-label="Точно пересоздать? Нажмите ещё раз"
          @confirm="regenDemo.mutate()"
        />
      </div>
    </section>

    <section class="panel sp6">
      <header>
        <h2>Журнал действий</h2>
        <span class="meta">последние {{ lastAudit.length }}</span>
      </header>
      <template v-if="lastAudit.length">
        <div v-for="(a, idx) in lastAudit" :key="idx" class="kv">
          <span>{{ a.action }} · {{ a.target }}</span>
          <b class="num" style="color: var(--faint); font-weight: 400">{{ shortDate(a.at) }}</b>
        </div>
      </template>
      <div v-else class="empty">Действий модераторов пока не было.</div>
    </section>
  </div>
</template>
