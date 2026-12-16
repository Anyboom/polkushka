<script setup lang="ts">
/** Таб «Пользователи»: карточки-фильтры, поиск, таблица аккаунтов и drawer
 *  «Карточка» (AdminUserDrawer). Фильтры и поиск — клиентские, как в демо
 *  (filterAdminUsers). Клик по строке / Enter — открытие drawer. */
import { computed, ref } from "vue";
import { daysAgo, fDec, fInt } from "@/common/utilities/format";
import { UiAvatar, UiCardLink, UiCountCard, UiEmpty, UiPanel, UiSearch } from "@/modules/Ui";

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
  <div class="mb-5 flex items-end justify-between gap-4 max-phone:flex-wrap max-phone:items-start">
    <div>
      <h1 class="text-title font-semibold tracking-[-0.01em]">Пользователи</h1>
      <p class="mt-1 text-soft">Показано {{ fInt(list.length) }} из {{ fInt(counts.all) }}</p>
    </div>
  </div>

  <div
    role="group"
    aria-label="Фильтр пользователей"
    class="grid grid-flow-col auto-cols-fr gap-3.5 max-phone:auto-cols-max max-phone:overflow-x-auto max-phone:[scrollbar-width:none]"
  >
    <UiCountCard
      v-for="f in FILTERS"
      :key="f.key"
      :label="f.label"
      :value="counts[f.key]"
      :pressed="filter === f.key"
      @select="selectFilter(f.key)"
    />
  </div>

  <div class="my-4 flex flex-wrap items-center gap-2.5">
    <UiSearch
      v-model="q"
      placeholder="Имя, логин, почта…"
      aria-label="Поиск пользователей"
      class="w-[min(360px,100%)] max-phone:w-full"
    />
  </div>

  <UiPanel title="Аккаунты" :meta="fInt(list.length)">
    <table v-if="list.length" class="num w-full border-collapse max-phone:block">
      <thead class="max-phone:hidden">
        <tr>
          <th
            aria-label="Аватар"
            class="px-2 pb-2 text-left text-xs font-normal whitespace-nowrap text-faint"
          ></th>
          <th class="px-2 pb-2 text-left text-xs font-normal whitespace-nowrap text-faint">
            Пользователь
          </th>
          <th class="px-2 pb-2 text-left text-xs font-normal whitespace-nowrap text-faint">
            Роль и статус
          </th>
          <th class="px-2 pb-2 text-right text-xs font-normal whitespace-nowrap text-faint">
            Полка
          </th>
          <th class="px-2 pb-2 text-right text-xs font-normal whitespace-nowrap text-faint">
            Оценка
          </th>
          <th class="px-2 pb-2 text-left text-xs font-normal whitespace-nowrap text-faint">
            Был(а)
          </th>
        </tr>
      </thead>
      <tbody class="max-phone:block">
        <tr
          v-for="r in rows"
          :key="r.u.id"
          tabindex="0"
          class="cursor-pointer rounded-lg transition-colors hover:bg-raised focus-visible:-outline-offset-2 focus-visible:outline-2 focus-visible:outline-accent max-phone:grid max-phone:h-auto max-phone:grid-cols-[48px_minmax(0,1fr)_auto_auto] max-phone:grid-rows-[auto_auto] max-phone:gap-x-2.5 max-phone:gap-y-1 max-phone:px-1 max-phone:py-2.5 max-phone:[&:not(:first-child)]:border-t max-phone:[&:not(:first-child)]:border-rule"
          @click="openDrawer(r.u.id)"
          @keydown.enter.prevent="openDrawer(r.u.id)"
          @keydown.space.prevent="openDrawer(r.u.id)"
        >
          <td
            class="border-t border-rule px-2 py-2 align-middle max-phone:border-t-0 max-phone:p-0 max-phone:[grid-area:1/1/span_2/1]"
          >
            <UiAvatar :name="r.u.name" class="h-8 w-8 text-xs" />
          </td>
          <td
            class="border-t border-rule px-2 py-2 align-middle max-phone:border-t-0 max-phone:p-0 max-phone:[grid-area:1/2]"
          >
            <span class="grid min-w-0 gap-px">
              <b class="truncate font-medium">{{ r.u.name }}</b>
              <span class="truncate text-xs text-faint">{{ r.u.username }} · {{ r.u.email }}</span>
            </span>
          </td>
          <td
            class="flex flex-wrap items-center gap-1.5 border-t border-rule px-2 py-2 align-middle max-phone:border-t-0 max-phone:p-0 max-phone:justify-self-start max-phone:[grid-area:2/2]"
          >
            <span
              v-if="r.u.role === 'admin'"
              class="inline-flex h-[22px] items-center whitespace-nowrap rounded-full bg-acc-bg px-2 text-sm font-medium text-acc-ink"
              >Админ</span
            >
            <span v-else class="text-sm text-faint">Пользователь</span>
            <span
              v-if="r.u.banned"
              class="inline-flex h-[22px] items-center whitespace-nowrap rounded-full bg-neg-bg px-2 text-sm font-medium text-neg-ink"
              >Заблокирован</span
            >
            <span v-else class="text-sm text-faint">Активен</span>
          </td>
          <td
            class="text-right border-t border-rule px-2 py-2 align-middle max-phone:border-t-0 max-phone:p-0 max-phone:[grid-area:2/3/3/5]"
          >
            <div
              class="grid content-center justify-items-end gap-1 min-w-[130px] max-phone:min-w-0 max-phone:justify-items-start"
            >
              <span>{{ fInt(r.st.doing) }}<small class="text-faint"> в работе</small></span>
              <span class="text-faint">
                {{ fInt(r.st.done) }}<small> завершено · {{ fInt(r.st.all) }} всего</small>
              </span>
            </div>
          </td>
          <td
            class="text-right border-t border-rule px-2 py-2 align-middle max-phone:border-t-0 max-phone:p-0 max-phone:[grid-area:1/3]"
          >
            <span v-if="r.st.avg == null" class="text-faint">—</span>
            <template v-else>{{ fDec(r.st.avg) }}</template>
          </td>
          <td
            class="text-sm text-faint border-t border-rule px-2 py-2 align-middle max-phone:border-t-0 max-phone:p-0 max-phone:whitespace-nowrap max-phone:[grid-area:1/4]"
          >
            {{ daysAgo(r.u.lastSeen) }}
          </td>
        </tr>
      </tbody>
    </table>
    <UiEmpty v-else>
      Под фильтры никто не попал.
      <UiCardLink @click="resetFilters">Сбросить</UiCardLink>
    </UiEmpty>
    <div v-if="list.length" class="num px-2 pt-2.5 text-sm text-faint">
      Нажмите на строку, чтобы открыть карточку пользователя
    </div>
  </UiPanel>

  <AdminUserDrawer :user-id="drawerId" @close="closeDrawer" />
</template>
