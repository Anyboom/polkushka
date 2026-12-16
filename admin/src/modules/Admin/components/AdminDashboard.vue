<script setup lang="ts">
/** Таб «Обзор»: KPI-лента + графики (регистрации по неделям, популярные
 *  позиции, типы медиа) и быстрые действия — переходы на табы. Все агрегаты
 *  считаются на клиенте из сущностей API (как в демо). */
import { computed } from "vue";
import { useRouter } from "vue-router";
import { MEDIA_TYPES } from "@/common/constants/media";
import type { MediaType } from "@/common/types/media";
import { fInt, mondayOf, parseIso } from "@/common/utilities/format";
import { ChartBarList, ChartBars } from "@/modules/Charts";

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
  <div class="title-row">
    <div>
      <h1>Админ-панель</h1>
      <p class="sub">
        {{ fInt(kpis.users) }} пользователей · {{ fInt(kpis.items) }} позиций на всех полках ·
        {{ fInt(kpis.banned) }} заблокировано
      </p>
    </div>
  </div>

  <div class="kpis" style="margin-bottom: var(--gap)">
    <div class="kpi">
      <div class="kpi-label">Пользователи</div>
      <div class="kpi-value" style="font-size: var(--fs-lead)">{{ fInt(kpis.users) }}</div>
      <div class="kpi-cap">{{ fInt(kpis.admins) }} админов</div>
    </div>
    <div class="kpi">
      <div class="kpi-label">Новые за 7 дней</div>
      <div class="kpi-value">{{ fInt(kpis.new7) }}</div>
      <div class="kpi-cap">с прошлой недели</div>
    </div>
    <div class="kpi">
      <div class="kpi-label">Позиции</div>
      <div class="kpi-value">{{ fInt(kpis.items) }}</div>
      <div class="kpi-cap">на всех полках</div>
    </div>
    <div class="kpi">
      <div class="kpi-label">Публичные ссылки</div>
      <div class="kpi-value">{{ fInt(kpis.shares) }}</div>
      <div class="kpi-cap">активных {{ fInt(kpis.activeShares) }}</div>
    </div>
  </div>

  <div class="stats-grid">
    <section class="panel sp6">
      <header>
        <h2>Регистрации по неделям</h2>
        <span class="meta">10 недель</span>
      </header>
      <ChartBars :labels="regs.labels" :values="regs.values" />
    </section>

    <section class="panel sp6">
      <header>
        <h2>Самые популярные позиции</h2>
        <span class="meta">у скольких на полке</span>
      </header>
      <ChartBarList :rows="top" />
    </section>

    <section class="panel sp6">
      <header>
        <h2>Типы медиа</h2>
        <span class="meta">позиций в коллекциях</span>
      </header>
      <ChartBarList :rows="byType" />
    </section>

    <section class="panel sp6">
      <header><h2>Быстрые действия</h2></header>
      <div style="display: grid; gap: 10px">
        <button type="button" class="btn" @click="goTab('users')">
          Пользователи — {{ fInt(kpis.users) }}
        </button>
        <button type="button" class="btn" @click="goTab('shares')">
          Публичные профили — {{ fInt(kpis.shares) }}
        </button>
        <button type="button" class="btn" @click="goTab('system')">
          Экспорт и журнал действий
        </button>
      </div>
    </section>
  </div>
</template>
