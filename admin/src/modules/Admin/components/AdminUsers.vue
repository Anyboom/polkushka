<script setup lang="ts">
/** Таб «Пользователи»: карточки-фильтры, поиск, таблица аккаунтов и drawer
 *  «Карточка» (AdminUserDrawer). Фильтры и поиск — клиентские, как в демо
 *  (filterAdminUsers). Клик по строке / Enter — открытие drawer. */
import { computed, ref } from "vue";
import { daysAgo, fDec, fInt } from "@/common/utilities/format";
import { UiIcon } from "@/modules/Ui";

import {
  adminUserStats,
  filterAdminUsers,
  isRecent,
  useAdminUsers,
  type AdminFilter,
} from "../composables/useAdmin";
import AdminUserDrawer from "./AdminUserDrawer.vue";

const usersQuery = useAdminUsers();

const users = computed(() => usersQuery.data.value ?? []);

const FILTERS: { key: AdminFilter; label: string }[] = [
  { key: "all", label: "Все" },
  { key: "admin", label: "Админы" },
  { key: "banned", label: "Заблокированы" },
  { key: "new", label: "Новые за 7 дней" },
  { key: "active", label: "Активны за 7 дней" },
];

const filter = ref<AdminFilter>("all");
const q = ref("");
const drawerId = ref<string | null>(null);

const counts = computed(() => ({
  all: users.value.length,
  admin: users.value.filter((u) => u.role === "admin").length,
  banned: users.value.filter((u) => u.banned).length,
  new: users.value.filter((u) => isRecent(u.registered)).length,
  active: users.value.filter((u) => isRecent(u.lastSeen)).length,
}));

const list = computed(() => filterAdminUsers(users.value, q.value, filter.value));

/** Строки таблицы: пользователь + предпосчитанные агрегаты полки (avg и др.) */
const rows = computed(() => list.value.map((u) => ({ u, st: adminUserStats(u) })));

function openDrawer(id: string): void {
  drawerId.value = id;
}

function closeDrawer(): void {
  drawerId.value = null;
}

function selectFilter(key: AdminFilter): void {
  filter.value = key;
  drawerId.value = null;
}

function resetFilters(): void {
  q.value = "";
  filter.value = "all";
  drawerId.value = null;
}
</script>

<template>
  <div class="title-row">
    <div>
      <h1>Пользователи</h1>
      <p class="sub">Показано {{ fInt(list.length) }} из {{ fInt(counts.all) }}</p>
    </div>
  </div>

  <div class="count-cards" role="group" aria-label="Фильтр пользователей">
    <button
      v-for="f in FILTERS"
      :key="f.key"
      type="button"
      class="count-card"
      :aria-pressed="filter === f.key"
      @click="selectFilter(f.key)"
    >
      <span class="l">{{ f.label }}</span>
      <span class="v">{{ fInt(counts[f.key]) }}</span>
    </button>
  </div>

  <div class="lib-tools">
    <label class="search">
      <UiIcon name="search" />
      <input
        v-model="q"
        type="search"
        placeholder="Имя, логин, почта…"
        aria-label="Поиск пользователей"
      />
    </label>
  </div>

  <section class="panel">
    <header>
      <h2>Аккаунты</h2>
      <span class="meta num">{{ fInt(list.length) }}</span>
    </header>

    <div v-if="list.length" class="table-wrap">
      <table class="lib">
        <thead>
          <tr>
            <th aria-label="Аватар"></th>
            <th>Пользователь</th>
            <th>Роль и статус</th>
            <th class="num">Полка</th>
            <th class="num">Оценка</th>
            <th>Был(а)</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="r in rows"
            :key="r.u.id"
            tabindex="0"
            @click="openDrawer(r.u.id)"
            @keydown.enter.prevent="openDrawer(r.u.id)"
            @keydown.space.prevent="openDrawer(r.u.id)"
          >
            <td class="c-cover">
              <span
                class="ava"
                style="
                  width: 32px;
                  height: 32px;
                  border-radius: 50%;
                  background: var(--pill-acc-bg);
                  color: var(--pill-acc-ink);
                  display: grid;
                  place-content: center;
                  font-size: 12px;
                  font-weight: 600;
                "
                >{{ r.u.name[0] }}</span
              >
            </td>
            <td class="c-name">
              <span class="who"
                ><b>{{ r.u.name }}</b><span>{{ r.u.username }} · {{ r.u.email }}</span></span
              >
            </td>
            <td
              class="c-status"
              style="display: flex; gap: 6px; align-items: center; flex-wrap: wrap"
            >
              <span v-if="r.u.role === 'admin'" class="pill acc">Админ</span>
              <span v-else style="color: var(--faint); font-size: 13px">Пользователь</span>
              <span v-if="r.u.banned" class="pill neg">Заблокирован</span>
              <span v-else style="color: var(--faint); font-size: 13px">Активен</span>
            </td>
            <td class="num c-prog prog">
              <span class="t">{{ fInt(r.st.doing) }}<small> в работе</small></span>
              <span class="t" style="color: var(--faint)">
                {{ fInt(r.st.done) }}<small> завершено · {{ fInt(r.st.all) }} всего</small>
              </span>
            </td>
            <td class="num c-rating">
              <span v-if="r.st.avg == null" class="na">—</span>
              <template v-else>{{ fDec(r.st.avg) }}</template>
            </td>
            <td class="c-added num" style="color: var(--faint); font-size: 13px">
              {{ daysAgo(r.u.lastSeen) }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <div v-else class="empty">
      Под фильтры никто не попал.
      <button type="button" class="card-link" @click="resetFilters">Сбросить</button>
    </div>
    <div v-if="list.length" class="total-line">
      Нажмите на строку, чтобы открыть карточку пользователя
    </div>
  </section>

  <AdminUserDrawer :user-id="drawerId" @close="closeDrawer" />
</template>
