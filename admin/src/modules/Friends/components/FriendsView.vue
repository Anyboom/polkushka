<script setup lang="ts">
/** Экран «Друзья» — порт viewFriends + биндов из демо app.js (строки 884–937, 1397–1439).
 *  Панели: заявки (принять/отклонить), мои друзья (полка/двухшаговое удаление),
 *  лента друзей и поиск кандидатов. Всё поверх useFriendsState + мутаций. */
import { computed, onUnmounted, ref } from "vue";
import { useRouter } from "vue-router";

import { MEDIA_TYPES } from "@/common/constants/media";
import { ROUTES } from "@/common/constants/routes";
import { fInt, shortDate } from "@/common/utilities/format";
import { Button, UiCover, UiIcon } from "@/modules/Ui";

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

/** Лента: сервер уже отсортировал и отрезал топ-8; страховка по finished для shortDate */
const { data: feedRaw } = useFriendsFeed();
const feed = computed(() => (feedRaw.value ?? []).filter((entry) => !!entry.item.finished));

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
  <div class="main-col">
    <div class="title-row">
      <div>
        <h1>Друзья</h1>
        <p class="sub">{{ sub }}</p>
      </div>
    </div>

    <!-- Заявки в друзья -->
    <section v-if="incoming.length" class="panel">
      <header>
        <h2>Заявки в друзья</h2>
        <span class="meta num">{{ fInt(incoming.length) }}</span>
      </header>
      <div class="rows">
        <div v-for="u in incoming" :key="u.id" class="row">
          <span class="ava">{{ u.name[0] }}</span>
          <span class="who"><b>{{ u.name }}</b><span>@{{ u.username }}</span></span>
          <span class="spacer"></span>
          <Button size="sm" :disabled="accepting" @click="accept.mutate(u.id)">Принять</Button>
          <Button variant="ghost" size="sm" :disabled="declining" @click="decline.mutate(u.id)">
            Отклонить
          </Button>
        </div>
      </div>
    </section>

    <!-- Мои друзья -->
    <section v-if="stateReady" class="panel">
      <header>
        <h2>Мои друзья</h2>
        <span class="meta num">{{ fInt(friends.length) }}</span>
      </header>
      <div v-if="friends.length" class="rows">
        <div v-for="u in friends" :key="u.id" class="row">
          <span class="ava">{{ u.name[0] }}</span>
          <span class="who"><b>{{ u.name }}</b><span>@{{ u.username }}</span></span>
          <span class="spacer"></span>
          <Button size="sm" @click="openShelf(u.id)">Полка</Button>
          <Button
            variant="ghost"
            size="icon-sm"
            :title="armedId === u.id ? 'Нажмите ещё раз, чтобы удалить' : 'Удалить из друзей'"
            :aria-label="`Удалить из друзей: ${u.name}`"
            :style="armedId === u.id ? { color: 'var(--negative)' } : undefined"
            @click="onUnfriend(u.id)"
          >
            <UiIcon name="x" />
          </Button>
        </div>
      </div>
      <div v-else class="empty">
        Пока никого. Найдите друзей ниже — в демо заявки принимаются сразу.
      </div>
    </section>

    <!-- Лента друзей -->
    <section v-if="feed.length" class="panel">
      <header>
        <h2>Лента друзей</h2>
        <span class="meta">завершено недавно</span>
      </header>
      <div class="rows">
        <div v-for="entry in feed" :key="`${entry.user.id}-${entry.item.id}`" class="row">
          <UiCover :item="entry.item" size="m" />
          <span class="who">
            <b>{{ entry.item.title }}</b>
            <span>
              {{ entry.user.name }} · {{ MEDIA_TYPES[entry.item.type].one.toLowerCase() }} ·
              {{ shortDate(entry.item.finished ?? "") }}
            </span>
          </span>
          <span class="val num">
            <template v-if="entry.item.rating">{{ entry.item.rating }}<small> / 5</small></template>
            <template v-else>—</template>
          </span>
        </div>
      </div>
    </section>

    <!-- Найти друзей -->
    <section class="panel">
      <header>
        <h2>Найти друзей</h2>
        <span class="meta">имя или логин</span>
      </header>
      <label class="search find">
        <UiIcon name="search" />
        <input
          v-model="findQ"
          type="search"
          placeholder="Имя или логин…"
          aria-label="Поиск друзей"
        />
      </label>
      <div v-if="found.length" class="rows">
        <div v-for="u in found" :key="u.id" class="row">
          <span class="ava mini">{{ u.name[0] }}</span>
          <span class="who"><b>{{ u.name }}</b><span>@{{ u.username }}</span></span>
          <span class="spacer"></span>
          <Button size="sm" :disabled="adding" @click="add.mutate(u.id)">Добавить</Button>
        </div>
      </div>
      <div v-else-if="!discoverPending" class="empty">{{ discoverEmpty }}</div>
    </section>
  </div>
</template>

<style scoped>
/* Аватар-монограмма: размеры и краски — из токенов; классы .ava/.val глобально
 * привязаны к .profile/.rail, поэтому для рядов панелей задаём их локально. */
.row .ava {
  display: grid;
  place-content: center;
  flex: none;
  width: var(--control-height);
  height: var(--control-height);
  border-radius: 50%;
  background: var(--pill-acc-bg);
  color: var(--pill-acc-ink);
  font-size: var(--fs-small);
  font-weight: 600;
}
.row .ava.mini {
  width: var(--sp-8);
  height: var(--sp-8);
  background: var(--raised);
  color: var(--muted);
  font-size: var(--fs-xs);
}
.row .spacer {
  flex: 1;
}
.row .val {
  margin-left: auto;
  color: var(--faint);
  font-size: var(--fs-small);
  white-space: nowrap;
}
.row .val small {
  color: var(--faint);
  font-weight: 400;
}
.find {
  margin-bottom: var(--sp-2);
}
</style>
