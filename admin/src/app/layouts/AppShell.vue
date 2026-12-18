<script setup lang="ts">
import { ref } from "vue";
import { useRoute, useRouter } from "vue-router";

import { useTheme } from "@/modules/Theme";
import { useSession, useLogout } from "@/modules/Session";
import { useFriendRequestsCount } from "@/modules/Friends";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  UiAvatar,
  UiIcon,
  UiIconBtn,
  UiLogo,
  type UiIconName,
} from "@/modules/Ui";
import { ROUTES } from "@/common/constants/routes";
import { fInt } from "@/common/utilities/format";
import type { RouteName } from "@/common/types/routes";

const route = useRoute();
const router = useRouter();
const { theme, toggle } = useTheme();
const { user } = useSession();
const { data: requestsCount } = useFriendRequestsCount();
const logout = useLogout();

/** Выход: чистим кэш и уводим на страницу входа (гард подхватит 401) */
async function onLogout(): Promise<void> {
  await logout.mutateAsync();
  await router.push({ name: ROUTES.AUTH_LOGIN });
}

const menuOpen = ref(false);

const NAV: Array<{ to: string; name: RouteName; label: string; icon: UiIconName }> = [
  { to: "/", name: ROUTES.DASHBOARD, label: "Обзор", icon: "grid" },
  { to: "/library", name: ROUTES.LIBRARY, label: "Библиотека", icon: "stack" },
  { to: "/stats", name: ROUTES.STATS, label: "Статистика", icon: "chart" },
  { to: "/friends", name: ROUTES.FRIENDS, label: "Друзья", icon: "friends" },
  { to: "/share", name: ROUTES.SHARE, label: "Публичный профиль", icon: "share" },
  { to: "/admin", name: ROUTES.ADMIN, label: "Админ-панель", icon: "shield" },
];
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
      <div class="mb-[18px] flex items-center gap-2.5 px-2 pt-1 pb-0.5">
        <UiLogo class="text-[24px] text-ink" />
        <b class="text-section font-semibold tracking-[-0.01em]">Полкушка</b>
      </div>
      <nav aria-label="Разделы" class="flex flex-col gap-0.5">
        <RouterLink
          v-for="item in NAV"
          :key="item.name"
          class="flex h-[34px] items-center gap-2.5 rounded-[8px] px-2 text-soft transition-colors duration-150 hover:bg-raised hover:text-ink aria-[current=page]:bg-none aria-[current=page]:text-ink [&_svg]:text-[16px] [&_svg]:stroke-[1.5]"
          :to="item.to"
          :aria-current="route.name === item.name ? 'page' : undefined"
          @click="menuOpen = false"
        >
          <UiIcon :name="item.icon" class="text-[16px]" />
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
          <!-- Пользователь: клик открывает popover с выходом -->
          <DropdownMenu>
            <DropdownMenuTrigger as-child>
              <button
                type="button"
                aria-label="Меню пользователя"
                class="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 border-0 bg-transparent p-0 text-left text-sm text-soft transition-colors duration-150 hover:text-ink focus-visible:outline-2 focus-visible:outline-amber focus-visible:outline-offset-2"
              >
                <UiAvatar
                  :name="user?.name ?? ''"
                  :src="user?.avatar"
                  class="h-[26px] w-[26px] text-[11px]"
                />
                <span class="min-w-0 overflow-hidden text-ellipsis whitespace-nowrap">{{
                  user?.name
                }}</span>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent side="top" align="start" :side-offset="8" class="w-56">
              <DropdownMenuLabel class="grid gap-0.5">
                <span class="font-medium">{{ user?.name }}</span>
                <span class="text-xs font-normal text-faint">@{{ user?.username }}</span>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem @click="router.push({ name: ROUTES.PROFILE })">
                Профиль
              </DropdownMenuItem>
              <DropdownMenuItem variant="destructive" @click="onLogout">Выйти</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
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
