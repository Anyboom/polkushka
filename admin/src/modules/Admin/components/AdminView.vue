<script setup lang="ts">
/** Корневой экран админ-раздела: шапка (заголовок раздела + пилюльная
 *  навигация в едином стиле контролов, состояние ведёт роут) + активный
 *  блок. Таб берётся из route.params.tab и валидируется: неизвестное
 *  значение трактуется как dashboard (как в демо). */
import { computed, type Component } from "vue";
import { useRoute } from "vue-router";

import AdminDashboard from "./AdminDashboard.vue";
import AdminShares from "./AdminShares.vue";
import AdminSystem from "./AdminSystem.vue";
import AdminUsers from "./AdminUsers.vue";

const TABS = [
  {
    key: "dashboard",
    label: "Обзор",
    subtitle: "Сводка по пользователям и полкам",
    to: "/admin",
  },
  {
    key: "users",
    label: "Пользователи",
    subtitle: "Аккаунты, роли и блокировки",
    to: "/admin/users",
  },
  {
    key: "shares",
    label: "Публичные профили",
    subtitle: "Ссылки-снимки полок",
    to: "/admin/shares",
  },
  {
    key: "system",
    label: "Система",
    subtitle: "Демо-данные и журнал действий модераторов",
    to: "/admin/system",
  },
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

const active = computed(() => TABS.find((t) => t.key === tab.value) ?? TABS[0]);
</script>

<template>
  <div class="mb-5 flex items-end justify-between gap-4 max-phone:flex-wrap max-phone:items-start">
    <div>
      <h1 class="text-title font-semibold tracking-[-0.01em]">{{ active.label }}</h1>
      <p class="mt-1 text-soft">{{ active.subtitle }}</p>
    </div>

    <!-- Навигация разделов: пилюли, как фильтр статусов в библиотеке -->
    <nav
      aria-label="Разделы админки"
      class="inline-flex max-w-full overflow-x-auto rounded-full bg-raised p-0.5 max-phone:w-full max-phone:[scrollbar-width:none]"
    >
      <RouterLink
        v-for="t in TABS"
        :key="t.key"
        :to="t.to"
        :aria-current="tab === t.key ? 'page' : undefined"
        class="flex h-8 flex-none items-center rounded-full px-2.5 text-soft transition-colors hover:text-ink aria-[current=page]:bg-surface aria-[current=page]:text-ink aria-[current=page]:shadow-sm"
      >
        {{ t.label }}
      </RouterLink>
    </nav>
  </div>

  <component :is="TAB_COMPONENTS[tab]" />
</template>
