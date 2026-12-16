<script setup lang="ts">
/** Корневой экран админ-раздела: табы (.tabs) + активный таб-компонент.
 *  Таб берётся из route.params.tab и валидируется: неизвестное значение
 *  трактуется как dashboard (как в демо). */
import { computed, type Component } from "vue";
import { useRoute } from "vue-router";

import AdminDashboard from "./AdminDashboard.vue";
import AdminShares from "./AdminShares.vue";
import AdminSystem from "./AdminSystem.vue";
import AdminUsers from "./AdminUsers.vue";

const TABS = [
  { key: "dashboard", label: "Обзор" },
  { key: "users", label: "Пользователи" },
  { key: "shares", label: "Публичные профили" },
  { key: "system", label: "Система" },
] as const;

type TabKey = (typeof TABS)[number]["key"];

const TAB_COMPONENTS: Record<TabKey, Component> = {
  dashboard: AdminDashboard,
  users: AdminUsers,
  shares: AdminShares,
  system: AdminSystem,
};

const route = useRoute();

const tab = computed<TabKey>(() => {
  const raw = route.params.tab;
  const value = Array.isArray(raw) ? raw[0] : raw;
  return TABS.some((t) => t.key === value) ? (value as TabKey) : "dashboard";
});
</script>

<template>
  <nav class="tabs" aria-label="Разделы админки">
    <RouterLink
      v-for="t in TABS"
      :key="t.key"
      :to="t.key === 'dashboard' ? '/admin' : `/admin/${t.key}`"
      :aria-selected="tab === t.key"
    >
      {{ t.label }}
    </RouterLink>
  </nav>

  <component :is="TAB_COMPONENTS[tab]" />
</template>
