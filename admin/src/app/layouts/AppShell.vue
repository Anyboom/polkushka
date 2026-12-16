<script setup lang="ts">
import { ref } from "vue";
import { useRoute, useRouter } from "vue-router";

import { useTheme } from "@/modules/Theme";
import { useSession } from "@/modules/Session";
import { useFriendRequestsCount } from "@/modules/Friends";
import { UiIcon } from "@/modules/Ui";
import { ROUTES } from "@/common/constants/routes";
import { fInt } from "@/common/utilities/format";
import type { RouteName } from "@/common/types/routes";

const route = useRoute();
const router = useRouter();
const { theme, toggle } = useTheme();
const { user } = useSession();
const { data: requestsCount } = useFriendRequestsCount();

const menuOpen = ref(false);
const searchQuery = ref((route.query.q as string | undefined) ?? "");

const NAV: Array<{ to: string; name: RouteName; label: string; icon: string }> = [
  { to: "/", name: ROUTES.DASHBOARD, label: "Обзор", icon: "grid" },
  { to: "/library", name: ROUTES.LIBRARY, label: "Библиотека", icon: "stack" },
  { to: "/stats", name: ROUTES.STATS, label: "Статистика", icon: "chart" },
  { to: "/friends", name: ROUTES.FRIENDS, label: "Друзья", icon: "friends" },
  { to: "/share", name: ROUTES.SHARE, label: "Публичный профиль", icon: "share" },
  { to: "/admin", name: ROUTES.ADMIN, label: "Админ-панель", icon: "shield" },
];

function onSearch() {
  const q = searchQuery.value;
  if (route.name !== ROUTES.LIBRARY) {
    void router.push({ name: ROUTES.LIBRARY, query: q ? { q } : {} });
  } else {
    void router.replace({ query: q ? { q } : {} });
  }
}
</script>

<template>
  <div class="app">
    <aside class="sidebar" :class="{ open: menuOpen }" id="sidebar">
      <div class="brand">
        <UiIcon name="brand" />
        <b>Полкушка</b>
      </div>
      <nav aria-label="Разделы">
        <RouterLink
          v-for="item in NAV"
          :key="item.name"
          class="nav-item"
          :to="item.to"
          :aria-current="route.name === item.name ? 'page' : undefined"
          @click="menuOpen = false"
        >
          <UiIcon :name="item.icon" />
          <span>{{ item.label }}</span>
          <span
            v-if="item.name === ROUTES.FRIENDS && (requestsCount ?? 0) > 0"
            class="nav-count num"
            >{{ fInt(requestsCount ?? 0) }}</span
          >
        </RouterLink>
      </nav>
      <div class="bottom">
        <div class="user">
          <span class="ava">{{ user?.name[0]?.toUpperCase() }}</span>
          <span
            style="min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap"
            >{{ user?.name }}</span
          >
          <button class="icon-btn" aria-label="Сменить тему" title="Сменить тему" @click="toggle">
            <UiIcon :name="theme === 'dark' ? 'sun' : 'moon'" />
          </button>
        </div>
      </div>
    </aside>

    <div class="main">
      <header class="topbar">
        <button
          class="icon-btn menu-btn"
          aria-label="Открыть меню"
          :aria-expanded="menuOpen"
          @click="menuOpen = !menuOpen"
        >
          <UiIcon name="menu" />
        </button>
        <label class="search">
          <UiIcon name="search" />
          <input
            v-model="searchQuery"
            type="search"
            placeholder="Поиск по полке…"
            aria-label="Поиск по полке"
            @input="onSearch"
          />
        </label>
      </header>
      <div class="scrim" :class="{ on: menuOpen }" @click="menuOpen = false"></div>
      <main class="canvas">
        <slot />
      </main>
    </div>
  </div>
</template>
