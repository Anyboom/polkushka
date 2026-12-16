<script setup lang="ts">
/** Корневой экран админ-раздела: табы (shadcn Tabs, состояние ведёт роут) +
 *  активный таб-компонент. Таб берётся из route.params.tab и валидируется:
 *  неизвестное значение трактуется как dashboard (как в демо). */
import { computed, type Component } from "vue";
import { useRoute } from "vue-router";

import { Tabs, TabsList, TabsTrigger } from "@/modules/Ui";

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
  <Tabs :model-value="tab" class="mb-3.5">
    <TabsList
      aria-label="Разделы админки"
      class="max-w-full overflow-x-auto [scrollbar-width:none]"
    >
      <TabsTrigger v-for="t in TABS" :key="t.key" :value="t.key" as-child class="flex-none">
        <RouterLink :to="t.key === 'dashboard' ? '/admin' : `/admin/${t.key}`">
          {{ t.label }}
        </RouterLink>
      </TabsTrigger>
    </TabsList>
  </Tabs>

  <component :is="TAB_COMPONENTS[tab]" />
</template>
