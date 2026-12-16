<script setup lang="ts">
import { ref } from "vue";
import { useRoute, useRouter } from "vue-router";

import { useTheme } from "@/modules/Theme";
import { useSession } from "@/modules/Session";
import { useFriendRequestsCount } from "@/modules/Friends";
import { UiAvatar, UiIcon, UiIconBtn, UiSearch } from "@/modules/Ui";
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
  <div
    class="grid min-h-svh grid-cols-[220px_minmax(0,1fr)] max-phone:grid-cols-[minmax(0,1fr)] max-phone:block"
  >
    <aside
      class="sticky top-0 flex h-svh flex-col gap-0.5 overflow-auto px-3 pt-[18px] pb-3.5 max-phone:fixed max-phone:inset-0 max-phone:z-30 max-phone:h-full max-phone:w-full max-phone:transform max-phone:bg-surface max-phone:transition-transform max-phone:duration-200 max-phone:ease-out"
      :class="
        menuOpen
          ? 'max-phone:translate-x-0 max-phone:visible'
          : 'max-phone:-translate-x-full max-phone:invisible'
      "
    >
      <div class="mb-[18px] flex items-center gap-2.5 px-2 pt-1">
        <UiIcon name="brand" class="text-2xl text-ink" />
        <b class="text-section font-semibold tracking-[-0.01em]">Полкушка</b>
      </div>
      <nav aria-label="Разделы" class="flex flex-col gap-0.5">
        <RouterLink
          v-for="item in NAV"
          :key="item.name"
          class="flex h-[34px] items-center gap-2.5 rounded-lg px-2 text-soft transition-colors duration-150 hover:bg-raised hover:text-ink aria-[current=page]:bg-none aria-[current=page]:text-ink"
          :to="item.to"
          :aria-current="route.name === item.name ? 'page' : undefined"
          @click="menuOpen = false"
        >
          <UiIcon :name="item.icon" class="text-base" />
          <span>{{ item.label }}</span>
          <span
            v-if="item.name === ROUTES.FRIENDS && (requestsCount ?? 0) > 0"
            class="num ml-auto grid h-[18px] place-items-center rounded-full bg-acc-bg px-[7px] text-[11px] font-semibold text-acc-ink"
            >{{ fInt(requestsCount ?? 0) }}</span
          >
        </RouterLink>
      </nav>
      <div class="mt-auto">
        <div class="mx-2 flex items-center gap-2.5 pt-3 text-sm text-soft">
          <UiAvatar :name="user?.name ?? ''" class="h-[26px] w-[26px] text-[11px]" />
          <span class="min-w-0 overflow-hidden text-ellipsis whitespace-nowrap">{{
            user?.name
          }}</span>
          <UiIconBtn
            class="ml-auto h-[30px] w-[30px] border-0 p-0"
            aria-label="Сменить тему"
            title="Сменить тему"
            @click="toggle"
          >
            <UiIcon :name="theme === 'dark' ? 'sun' : 'moon'" />
          </UiIconBtn>
        </div>
      </div>
    </aside>

    <div class="min-w-0">
      <header
        class="flex h-16 items-center gap-3 bg-ground pl-[22px] pr-[max(28px,calc((100%-1240px)/2+28px))] max-phone:sticky max-phone:top-0 max-phone:z-10 max-phone:h-[52px] max-phone:px-4"
      >
        <UiIconBtn
          class="hidden max-phone:grid"
          aria-label="Открыть меню"
          :aria-expanded="menuOpen"
          @click="menuOpen = !menuOpen"
        >
          <UiIcon name="menu" />
        </UiIconBtn>
        <div class="hidden min-w-0 flex-1 phone:block">
          <UiSearch
            v-model="searchQuery"
            placeholder="Поиск по полке…"
            aria-label="Поиск по полке"
            class="w-[min(360px,42vw)]"
            @update:model-value="onSearch"
          />
        </div>
      </header>
      <div
        v-show="menuOpen"
        class="fixed inset-0 z-30 bg-black/50 phone:hidden"
        @click="menuOpen = false"
      ></div>
      <main class="mx-auto w-full max-w-[1240px] p-7 max-phone:p-4 pb-8">
        <slot />
      </main>
    </div>
  </div>
</template>
