<script setup lang="ts">
/** Таб «Обзор»: KPI-лента + графики (регистрации по неделям, популярные
 *  позиции, типы медиа) и быстрые действия — переходы на табы. Все агрегаты
 *  считаются на клиенте из сущностей API (как в демо). */
import { computed } from "vue";
import { useRouter } from "vue-router";
import { MEDIA_TYPES } from "@/common/constants/media";
import type { MediaType } from "@/common/types/media";
import { fInt, mondayOf, parseIso } from "@/common/utilities/format";
import { Button, UiBins, UiKpi, UiKpiStrip, UiPanel, UiRows } from "@/modules/Ui";

import { isRecent, useAdminShares, useAdminUsers } from "../composables/useAdmin";

const router = useRouter();

const usersQuery = useAdminUsers();
const sharesQuery = useAdminShares();

const users = computed(() => usersQuery.data.value ?? []);
const shares = computed(() => sharesQuery.data.value ?? []);

const kpis = computed(() => ({
  users: users.value.length,
  admins: users.value.filter((u) => u.role === "admin").length,
  new7: users.value.filter((u) => isRecent(u.registered)).length,
  items: users.value.reduce((s, u) => s + u.items.length, 0),
  shares: shares.value.length,
  activeShares: shares.value.filter((s) => s.active).length,
  banned: users.value.filter((u) => u.banned).length,
}));

const WEEK_MS = 7 * 86_400_000;

/** Регистрации по неделям, 10 недель — порт расчёта viewAdminDashboard демо. */
const regs = computed(() => {
  const fmt = new Intl.DateTimeFormat("ru", { day: "numeric", month: "short" });
  const start = mondayOf(new Date()).getTime();
  const labels: string[] = [];
  const values: number[] = Array.from<number>({ length: 10 }).fill(0);
  for (let k = 9; k >= 0; k--) labels.push(fmt.format(new Date(start - k * WEEK_MS)));
  for (const u of users.value) {
    const diff = Math.floor(
      (mondayOf(parseIso(u.registered)).getTime() - (start - 9 * WEEK_MS)) / WEEK_MS,
    );
    if (diff >= 0 && diff < 10) values[9 - diff] = (values[9 - diff] ?? 0) + 1;
  }
  return { labels, values };
});

/** Самые популярные позиции: у скольких пользователей позиция на полке. */
const top = computed(() => {
  const counts = new Map<string, number>();
  for (const u of users.value) {
    for (const i of u.items) counts.set(i.title, (counts.get(i.title) ?? 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([label, value]) => ({ label, value }));
});

/** Типы медиа по всем коллекциям. */
const byType = computed(() =>
  (Object.keys(MEDIA_TYPES) as MediaType[]).map((t) => ({
    label: MEDIA_TYPES[t].many,
    value: users.value.reduce((s, u) => s + u.items.filter((i) => i.type === t).length, 0),
  })),
);

function goTab(tab: string): void {
  void router.push(`/admin/${tab}`);
}
</script>

<template>
  <div class="mb-5 flex items-end justify-between gap-4 max-phone:flex-wrap max-phone:items-start">
    <div>
      <h1 class="text-title font-semibold tracking-[-0.01em]">Админ-панель</h1>
      <p class="mt-1 text-soft">
        {{ fInt(kpis.users) }} пользователей · {{ fInt(kpis.items) }} позиций на всех полках ·
        {{ fInt(kpis.banned) }} заблокировано
      </p>
    </div>
  </div>

  <div class="mb-3.5">
    <UiKpiStrip>
      <UiKpi label="Пользователи" :lead="true">{{ fInt(kpis.users) }}</UiKpi>
      <UiKpi label="Новые за 7 дней" cap="с прошлой недели">{{ fInt(kpis.new7) }}</UiKpi>
      <UiKpi label="Позиции" cap="на всех полках">{{ fInt(kpis.items) }}</UiKpi>
      <UiKpi label="Публичные ссылки" :cap="`активных ${fInt(kpis.activeShares)}`">
        {{ fInt(kpis.shares) }}
      </UiKpi>
    </UiKpiStrip>
  </div>

  <div class="grid grid-cols-12 gap-3.5">
    <UiPanel
      title="Регистрации по неделям"
      meta="10 недель"
      class="col-span-6 max-phone:col-span-12"
    >
      <UiBins
        :labels="regs.labels"
        :values="regs.values"
        :format="fInt"
        class="grid-cols-5 max-narrow:grid-cols-5"
      />
    </UiPanel>

    <UiPanel
      title="Самые популярные позиции"
      meta="у скольких на полке"
      class="col-span-6 max-phone:col-span-12"
    >
      <UiRows>
        <div
          v-for="r in top"
          :key="r.label"
          class="flex min-h-10 items-center justify-between gap-3 py-2"
        >
          <span class="min-w-0 truncate text-sm text-soft">{{ r.label }}</span>
          <span class="num text-sm font-medium">{{ fInt(r.value) }}</span>
        </div>
      </UiRows>
    </UiPanel>

    <UiPanel
      title="Типы медиа"
      meta="позиций в коллекциях"
      class="col-span-6 max-phone:col-span-12"
    >
      <UiRows>
        <div
          v-for="r in byType"
          :key="r.label"
          class="flex min-h-10 items-center justify-between gap-3 py-2"
        >
          <span class="text-sm text-soft">{{ r.label }}</span>
          <span class="num text-sm font-medium">{{ fInt(r.value) }}</span>
        </div>
      </UiRows>
    </UiPanel>

    <UiPanel title="Быстрые действия" class="col-span-6 max-phone:col-span-12">
      <div class="grid gap-2.5">
        <Button type="button" variant="secondary" @click="goTab('users')">
          Пользователи — {{ fInt(kpis.users) }}
        </Button>
        <Button type="button" variant="secondary" @click="goTab('shares')">
          Публичные профили — {{ fInt(kpis.shares) }}
        </Button>
        <Button type="button" variant="secondary" @click="goTab('system')">
          Экспорт и журнал действий
        </Button>
      </div>
    </UiPanel>
  </div>
</template>
