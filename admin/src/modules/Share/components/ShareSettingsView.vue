<script setup lang="ts">
/** Экран «Публичный профиль» (порт viewShare из демо): настройка снимка,
 *  копирование ссылки и предпросмотр. Ссылка создаётся POST /share — снимок
 *  сервера; URL = origin + /p/<code>. */
import { computed, onUnmounted, ref, watch } from "vue";
import { useRouter } from "vue-router";
import * as v from "valibot";

import { fInt } from "@/common/utilities/format";
import { Button, Input, Switch, UiEmpty, UiIcon, UiPanel } from "@/modules/Ui";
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
 * после ввода), пустое значение подменяем дефолтом «Саша». Валидация — valibot. */
const FALLBACK_NAME = "Саша";
const NameSchema = v.pipe(v.string(), v.trim(), v.maxLength(40, "Имя — до 40 символов"));
const nameError = ref("");
const nameDraft = ref("");
watch(
  () => prefs.value?.name,
  (name) => {
    if (name != null) nameDraft.value = name;
  },
  { immediate: true },
);

function commitName() {
  const result = v.safeParse(NameSchema, nameDraft.value);
  if (!result.success) {
    nameError.value = result.issues[0]?.message ?? "Некорректное имя";
    return;
  }
  nameError.value = "";
  const name = result.output || FALLBACK_NAME;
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
  <div class="mb-5 flex items-end justify-between gap-4 max-phone:flex-wrap max-phone:items-start">
    <div>
      <h1 class="text-title font-semibold tracking-[-0.01em]">Публичный профиль</h1>
      <p class="mt-1 text-soft">
        Ссылка — это снимок полки: что в неё зашито, то и увидят. Изменили полку — скопируйте ссылку
        заново.
      </p>
    </div>
    <Button :disabled="creating" @click="copyLink">
      <UiIcon name="share" />Скопировать ссылку
    </Button>
  </div>

  <div class="grid grid-cols-12 gap-3.5">
    <UiPanel class="col-span-8 max-phone:col-span-12" title="Что войдёт в ссылку">
      <div class="grid gap-2">
        <label for="shareName" class="font-medium">Как вас представить</label>
        <Input id="shareName" v-model="nameDraft" maxlength="40" @change="commitName" />
        <p v-if="nameError" class="text-xs text-negative" role="alert">{{ nameError }}</p>
      </div>
      <div class="mt-4 grid max-w-[440px] gap-3.5">
        <label class="flex cursor-pointer items-center justify-between gap-3 py-1">
          <span class="text-base">
            Показывать запланированное
            <span class="num text-sm text-faint">{{ fInt(todoCount) }}</span>
          </span>
          <Switch :checked="prefs?.showTodo ?? false" @update:checked="setShowTodo" />
        </label>
        <label class="flex cursor-pointer items-center justify-between gap-3 py-1">
          <span class="text-base">Показывать заметки</span>
          <Switch :checked="prefs?.showNotes ?? false" @update:checked="setShowNotes" />
        </label>
      </div>
      <p class="mt-4">
        Всегда входит: обложки, статусы, прогресс, оценки, завершённое за год и график по неделям.
        Заметки выключены по умолчанию — там бывает личное.
      </p>
      <div class="mt-[18px] flex flex-wrap gap-2.5">
        <Button variant="outline" :disabled="creating" @click="openGuest">Открыть как гость</Button>
        <span class="mt-2 self-center min-h-4 text-sm text-faint" aria-live="polite">{{
          stamp
        }}</span>
      </div>
    </UiPanel>

    <UiPanel class="col-span-4 max-phone:col-span-12" title="Как это работает">
      <div class="flex justify-between gap-3 py-[7px] text-sm">
        <span class="text-faint">Данные</span>
        <b class="text-right font-medium">внутри ссылки</b>
      </div>
      <div class="flex justify-between gap-3 border-t border-rule py-[7px] text-sm">
        <span class="text-faint">Сервер</span>
        <b class="text-right font-medium">не нужен</b>
      </div>
      <div class="flex justify-between gap-3 border-t border-rule py-[7px] text-sm">
        <span class="text-faint">Обновление</span>
        <b class="text-right font-medium">новая ссылка</b>
      </div>
      <div class="flex justify-between gap-3 border-t border-rule py-[7px] text-sm">
        <span class="text-faint">Правки у друга</span>
        <b class="text-right font-medium">невозможны</b>
      </div>
      <p class="mt-3.5">
        Подходит для шапки стрима: откройте ссылку во втором окне OBS — гостевой вид ничего не
        редактирует.
      </p>
    </UiPanel>

    <UiPanel
      class="col-span-12 max-phone:col-span-12"
      title="Предпросмотр"
      meta="то, что увидят по ссылке"
    >
      <PublicProfileView v-if="previewReady" :list="items" :show-todo="prefs?.showTodo ?? null" />
      <UiEmpty v-else>Предпросмотр недоступен.</UiEmpty>
    </UiPanel>
  </div>
</template>
