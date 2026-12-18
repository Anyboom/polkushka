<script setup lang="ts">
/** Экран «Друзья» — порт viewFriends + биндов из демо app.js (строки 884–937, 1397–1439).
 *  Панели: заявки (принять/отклонить), мои друзья (полка/двухшаговое удаление),
 *  лента друзей и поиск кандидатов. Всё поверх useFriendsState + мутаций. */
import { computed, onUnmounted, ref } from "vue";
import { useRouter } from "vue-router";

import { MEDIA_TYPES } from "@/common/constants/media";
import { ROUTES } from "@/common/constants/routes";
import { daysAgo, fInt } from "@/common/utilities/format";
import {
  Button,
  UiAvatar,
  UiCover,
  UiEmpty,
  UiIcon,
  UiPanel,
  UiRows,
  UiSearch,
} from "@/modules/Ui";

import type { FeedEvent } from "../types/friends.types";

import {
  useAcceptRequest,
  useAddFriend,
  useDeclineRequest,
  useDiscoverFriends,
  useFriendsFeed,
  useFriendsState,
  useRemoveFriend,
} from "../composables/useFriends";

const router = useRouter();

const { data: state, isSuccess: stateReady } = useFriendsState();
const friends = computed(() => state.value?.friends ?? []);
const incoming = computed(() => state.value?.incoming ?? []);
const sub = computed(
  () => `${fInt(friends.value.length)} друзей · ${fInt(incoming.value.length)} заявок ждут ответа`,
);

const accept = useAcceptRequest();
const decline = useDeclineRequest();
const add = useAddFriend();
const remove = useRemoveFriend();

/** Флаги мутаций — computed-локали, чтобы в шаблоне refs распаковывались штатно */
const accepting = computed(() => accept.isPending.value);
const declining = computed(() => decline.isPending.value);
const adding = computed(() => add.isPending.value);

/** Лента: сервер отсортировал и отрезал топ-12; страховка по дате события */
const { data: feedRaw } = useFriendsFeed();
const feed = computed(() => (feedRaw.value ?? []).filter((entry) => !!entry.at));

/** Глагол события: «Аня закончила…», «начал…», «добавил…» */
const EVENT_VERBS: Record<FeedEvent, string> = {
  finished: "закончил(а)",
  started: "начал(а)",
  added: "добавил(а)",
};

/** Поиск кандидатов: q реактивен → ключ и запрос обновляются на каждый ввод */
const findQ = ref("");
const { data: discovered, isPending: discoverPending } = useDiscoverFriends(findQ);
const found = computed(() => discovered.value ?? []);
const discoverEmpty = computed(() =>
  found.value.length
    ? ""
    : findQ.value.trim()
      ? "Никого не нашлось — попробуйте другое имя."
      : "Все пользователи каталога уже у вас в друзьях или в заявках.",
);

function openShelf(id: string) {
  void router.push({ name: ROUTES.FRIEND, params: { id } });
}

/** Двухшаговое удаление из друзей — порт unfriend из демо: первый клик «взводит» кнопку,
 *  второй за отведённое время — удаляет; сброс по таймеру и по размонтированию. */
const UNFRIEND_ARM_MS = 2500;
const armedId = ref<string | null>(null);
let disarmTimer: ReturnType<typeof setTimeout> | undefined;

function onUnfriend(id: string) {
  if (armedId.value !== id) {
    armedId.value = id;
    clearTimeout(disarmTimer);
    disarmTimer = setTimeout(() => {
      armedId.value = null;
    }, UNFRIEND_ARM_MS);
    return;
  }
  clearTimeout(disarmTimer);
  armedId.value = null;
  remove.mutate(id);
}

onUnmounted(() => clearTimeout(disarmTimer));
</script>

<template>
  <div class="grid min-w-0 gap-3.5">
    <div
      class="mb-5 flex items-end justify-between gap-4 max-phone:flex-wrap max-phone:items-start"
    >
      <div>
        <h1 class="text-title font-semibold tracking-[-0.01em]">Друзья</h1>
        <p class="mt-1 text-soft">{{ sub }}</p>
      </div>
    </div>

    <!-- Заявки в друзья -->
    <UiPanel v-if="incoming.length" title="Заявки в друзья" :meta="fInt(incoming.length)">
      <UiRows>
        <div v-for="u in incoming" :key="u.id" class="flex min-h-[52px] items-center gap-3 py-2">
          <UiAvatar :name="u.name" class="h-9 w-9 text-[13px]" />
          <span class="grid min-w-0 gap-px">
            <b class="truncate text-sm font-medium">{{ u.name }}</b>
            <span class="truncate text-xs text-faint">@{{ u.username }}</span>
          </span>
          <span class="flex-1"></span>
          <Button size="sm" :disabled="accepting" @click="accept.mutate(u.id)">Принять</Button>
          <Button variant="ghost" size="sm" :disabled="declining" @click="decline.mutate(u.id)">
            Отклонить
          </Button>
        </div>
      </UiRows>
    </UiPanel>

    <!-- Мои друзья -->
    <UiPanel v-if="stateReady" title="Мои друзья" :meta="fInt(friends.length)">
      <UiRows v-if="friends.length">
        <div v-for="u in friends" :key="u.id" class="flex min-h-[52px] items-center gap-3 py-2">
          <UiAvatar :name="u.name" class="h-9 w-9 text-[13px]" />
          <span class="grid min-w-0 gap-px">
            <b class="truncate text-sm font-medium">{{ u.name }}</b>
            <span class="truncate text-xs text-faint">@{{ u.username }}</span>
          </span>
          <span class="flex-1"></span>
          <Button size="sm" @click="openShelf(u.id)">Полка</Button>
          <Button
            variant="ghost"
            size="icon-sm"
            :title="armedId === u.id ? 'Нажмите ещё раз, чтобы удалить' : 'Удалить из друзей'"
            :aria-label="`Удалить из друзей: ${u.name}`"
            :class="armedId === u.id ? 'text-negative' : undefined"
            @click="onUnfriend(u.id)"
          >
            <UiIcon name="x" />
          </Button>
        </div>
      </UiRows>
      <UiEmpty v-else>Пока никого. Найдите друзей ниже — в демо заявки принимаются сразу.</UiEmpty>
    </UiPanel>

    <!-- Лента активности друзей -->
    <UiPanel v-if="feed.length" title="Активность друзей" meta="недавно">
      <UiRows>
        <div
          v-for="entry in feed"
          :key="`${entry.user.id}-${entry.item.id}-${entry.event}`"
          class="flex min-h-[52px] items-center gap-3 py-2"
        >
          <UiCover :item="entry.item" size="m" />
          <span class="grid min-w-0 gap-px">
            <b class="truncate text-sm font-medium">{{ entry.item.title }}</b>
            <span class="truncate text-xs text-faint">
              {{ entry.user.name }} — {{ EVENT_VERBS[entry.event] }} ·
              {{ MEDIA_TYPES[entry.item.type].one.toLowerCase() }} · {{ daysAgo(entry.at) }}
            </span>
          </span>
          <span class="num ml-auto whitespace-nowrap text-sm text-faint">
            <template v-if="entry.event === 'finished' && entry.item.rating"
              >{{ entry.item.rating }}<small class="font-normal text-faint"> / 5</small></template
            >
            <template v-else>&nbsp;</template>
          </span>
        </div>
      </UiRows>
    </UiPanel>

    <!-- Найти друзей -->
    <UiPanel title="Найти друзей" meta="имя или логин">
      <UiSearch
        v-model="findQ"
        placeholder="Имя или логин…"
        aria-label="Поиск друзей"
        class="mb-2 w-[min(360px,100%)] max-phone:w-full"
      />
      <UiRows v-if="found.length">
        <div v-for="u in found" :key="u.id" class="flex min-h-[52px] items-center gap-3 py-2">
          <UiAvatar :name="u.name" class="h-8 w-8 text-xs" />
          <span class="grid min-w-0 gap-px">
            <b class="truncate text-sm font-medium">{{ u.name }}</b>
            <span class="truncate text-xs text-faint">@{{ u.username }}</span>
          </span>
          <span class="flex-1"></span>
          <Button size="sm" :disabled="adding" @click="add.mutate(u.id)">Добавить</Button>
        </div>
      </UiRows>
      <UiEmpty v-else-if="!discoverPending">{{ discoverEmpty }}</UiEmpty>
    </UiPanel>
  </div>
</template>
