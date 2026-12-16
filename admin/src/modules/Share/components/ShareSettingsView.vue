<script setup lang="ts">
/** Экран «Публичный профиль» (порт viewShare из демо): настройка снимка,
 *  копирование ссылки и предпросмотр. Ссылка создаётся POST /share — снимок
 *  сервера; URL = origin + /p/<code>. */
import { computed, onUnmounted, ref, watch } from "vue";
import { useRouter } from "vue-router";

import { fInt } from "@/common/utilities/format";
import { Button, Input, Switch, UiIcon } from "@/modules/Ui";
import { todoOf, useItems } from "@/modules/Library";

import PublicProfileView from "./PublicProfileView.vue";
import { useCreateShareLink, useSharePrefs, useUpdateSharePrefs } from "../composables/useShare";
import type { SharePrefs } from "../types/share.types";

const router = useRouter();

const prefsQuery = useSharePrefs();
const prefs = computed<SharePrefs | null>(() => prefsQuery.data.value ?? null);

const { mutateAsync: savePrefs } = useUpdateSharePrefs();
const { mutateAsync: createLink, isPending: creating } = useCreateShareLink();

const itemsQuery = useItems();
const items = computed(() => itemsQuery.data.value ?? []);
const todoCount = computed(() => todoOf(items.value).length);
const previewReady = computed(() => itemsQuery.isSuccess.value);

/* Поле имени: черновик держим локально, PATCH отправляем по change (как в демо —
 * после ввода), пустое значение подменяем дефолтом «Саша». */
const FALLBACK_NAME = "Саша";
const nameDraft = ref("");
watch(
  () => prefs.value?.name,
  (name) => {
    if (name != null) nameDraft.value = name;
  },
  { immediate: true },
);

function commitName() {
  const name = nameDraft.value.trim() || FALLBACK_NAME;
  nameDraft.value = name;
  if (name !== prefs.value?.name) void savePrefs({ name });
}

function setShowTodo(checked: boolean) {
  void savePrefs({ showTodo: checked });
}

function setShowNotes(checked: boolean) {
  void savePrefs({ showNotes: checked });
}

/** Ссылка всегда по свежему снимку: сначала POST /share, затем origin + /p/<code> */
async function shareUrl(): Promise<string> {
  const created = await createLink();
  return window.location.origin + "/p/" + created.code;
}

/* saved-stamp: сообщение на 2.5 секунды (как в демо shareStamp) */
const stamp = ref("");
const STAMP_MS = 2500;
let stampTimer: ReturnType<typeof setTimeout> | undefined;
function armStamp() {
  clearTimeout(stampTimer);
  stampTimer = setTimeout(() => {
    stamp.value = "";
  }, STAMP_MS);
}
onUnmounted(() => clearTimeout(stampTimer));

async function copyLink() {
  try {
    const url = await shareUrl();
    await navigator.clipboard.writeText(url);
    stamp.value = "Ссылка скопирована";
  } catch {
    stamp.value = "Не вышло — выделите адрес строки браузера";
  }
  armStamp();
}

async function openGuest() {
  router.push("/p/" + (await createLink()).code);
}
</script>

<template>
  <div class="title-row">
    <div>
      <h1>Публичный профиль</h1>
      <p class="sub">
        Ссылка — это снимок полки: что в неё зашито, то и увидят. Изменили полку — скопируйте ссылку
        заново.
      </p>
    </div>
    <Button :disabled="creating" @click="copyLink">
      <UiIcon name="share" />Скопировать ссылку
    </Button>
  </div>

  <div class="stats-grid">
    <section class="panel sp8">
      <header>
        <h2>Что войдёт в ссылку</h2>
      </header>
      <div class="field">
        <label for="shareName">Как вас представить</label>
        <Input id="shareName" v-model="nameDraft" maxlength="40" @change="commitName" />
      </div>
      <div style="display: grid; gap: var(--gap); margin-top: var(--sp-4); max-width: 440px">
        <label
          style="
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: var(--sp-3);
            cursor: pointer;
          "
        >
          <span style="font-size: var(--fs-body)">
            Показывать запланированное <span class="meta num">{{ fInt(todoCount) }}</span>
          </span>
          <Switch :checked="prefs?.showTodo ?? false" @update:checked="setShowTodo" />
        </label>
        <label
          style="
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: var(--sp-3);
            cursor: pointer;
          "
        >
          <span style="font-size: var(--fs-body)">Показывать заметки</span>
          <Switch :checked="prefs?.showNotes ?? false" @update:checked="setShowNotes" />
        </label>
      </div>
      <p class="hint" style="margin-top: var(--sp-4)">
        Всегда входит: обложки, статусы, прогресс, оценки, завершённое за год и график по неделям.
        Заметки выключены по умолчанию — там бывает личное.
      </p>
      <div style="display: flex; gap: var(--sp-2); margin-top: var(--sp-5); flex-wrap: wrap">
        <Button variant="outline" :disabled="creating" @click="openGuest">Открыть как гость</Button>
        <span class="saved-stamp" aria-live="polite" style="align-self: center">{{ stamp }}</span>
      </div>
    </section>

    <section class="panel sp4">
      <header>
        <h2>Как это работает</h2>
      </header>
      <div class="kv"><span>Данные</span><b>внутри ссылки</b></div>
      <div class="kv"><span>Сервер</span><b>не нужен</b></div>
      <div class="kv"><span>Обновление</span><b>новая ссылка</b></div>
      <div class="kv"><span>Правки у друга</span><b>невозможны</b></div>
      <p class="hint" style="margin-top: var(--sp-4)">
        Подходит для шапки стрима: откройте ссылку во втором окне OBS — гостевой вид ничего не
        редактирует.
      </p>
    </section>

    <section class="panel sp12">
      <header>
        <h2>Предпросмотр</h2>
        <span class="meta">то, что увидят по ссылке</span>
      </header>
      <PublicProfileView v-if="previewReady" :list="items" :show-todo="prefs?.showTodo ?? null" />
      <div v-else class="empty">Предпросмотр недоступен.</div>
    </section>
  </div>
</template>
