<script setup lang="ts">
/** Экран «Статистика» — порт viewStats демо (app.js:355–410, 1020–1038) в
 *  числовом виде: цели — прогресс-полоски, доля полки — KPI, месяцы и списки —
 *  хит-полосы и списки (UiHeatStrip/UiRows). Все агрегаты — композаблы
 *  Library; серверные данные — только кэш TanStack Query (useItems). */
import { computed, onUnmounted, ref } from "vue";
import { useRouter } from "vue-router";

import { MEDIA_TYPES, MEDIA_TYPE_KEYS } from "@/common/constants/media";
import { ROUTES } from "@/common/constants/routes";
import { TRACKING_YEAR, fDec, fInt, shortDate } from "@/common/utilities/format";
import {
  avgRatingOf,
  byType,
  isExportPayload,
  useDeleteItem,
  useImportItems,
  useItems,
  useMediaStats,
} from "@/modules/Library";
import { useSession } from "@/modules/Session";
import {
  Button,
  UiCover,
  UiEmpty,
  UiHeatStrip,
  UiPanel,
  UiProgress,
  UiRows,
  buttonVariants,
} from "@/modules/Ui";

import GoalsDialog from "./GoalsDialog.vue";

const router = useRouter();

const itemsQuery = useItems();
const items = computed(() => itemsQuery.data.value ?? []);

const { user } = useSession();
const goalMap = computed(() => user.value?.goals);
const { stats, months, genres, goals, doneYear } = useMediaStats(items, goalMap);

const goalsOpen = ref(false);

const maxGenre = computed(() => Math.max(0, ...genres.value.map((g) => g.value)));

/** Пометка целей — как в демо: «цель взята» / «N осталось». */
const goalNote = (planned: number, spent: number): string =>
  spent >= planned ? "цель взята" : `${fInt(planned - spent)} осталось`;

const shareRing = computed(() => {
  const all = stats.value.counts.all;
  const value = all ? stats.value.doneTotal / all : 0;
  return { value, label: `${Math.round(value * 100)}%` };
});

const best = computed(() => doneYear.value.filter((i) => i.rating === 5).slice(0, 5));

function openItem(id: string) {
  void router.push({ name: ROUTES.ITEM, params: { id } });
}

// Средняя оценка по типам — только типы с оценками.
const avgRows = computed(() =>
  MEDIA_TYPE_KEYS.flatMap((type) => {
    const avg = avgRatingOf(byType(type, items.value));
    return avg == null ? [] : [{ label: MEDIA_TYPES[type].many, value: avg }];
  }),
);

// Экспорт / импорт / сброс (порт app.js:1485–1509).
function exportJson() {
  const blob = new Blob([JSON.stringify(items.value, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "polkushka-export.json";
  a.click();
  URL.revokeObjectURL(a.href);
}

const importItems = useImportItems();

function onImportFile(e: Event) {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data: unknown = JSON.parse(String(reader.result));
      if (!isExportPayload(data)) throw new Error("Плохой формат экспорта");
      importItems.mutate(data);
    } catch {
      alert("Файл не похож на экспорт Полкушки: нужен JSON-массив позиций.");
    }
  };
  reader.readAsText(file);
  // Повторный выбор того же файла снова вызывает change.
  input.value = "";
}

const deleteItem = useDeleteItem();

// Сброс — двухшаговое подтверждение (как twoStepReset демо): первый клик
// активирует на 3 секунды, повторный удаляет все позиции полки по одной.
const resetArmed = ref(false);
let resetTimer: ReturnType<typeof setTimeout> | undefined;
const resetLabel = computed(() => (resetArmed.value ? "Точно сбросить?" : "Сбросить демо-данные"));

async function onReset() {
  if (!resetArmed.value) {
    resetArmed.value = true;
    resetTimer = setTimeout(() => (resetArmed.value = false), 3000);
    return;
  }
  clearTimeout(resetTimer);
  resetArmed.value = false;
  for (const item of items.value) {
    await deleteItem.mutateAsync(item.id);
  }
}
</script>

<template>
  <div class="mb-5 flex items-end justify-between gap-4 max-phone:flex-wrap max-phone:items-start">
    <div>
      <h1 class="text-title font-semibold tracking-[-0.01em]">Статистика</h1>
      <p class="mt-1 text-soft">
        Год {{ TRACKING_YEAR }} · завершено {{ fInt(stats.doneYear) }} позиций, в работе
        {{ fInt(stats.doing) }}
      </p>
    </div>
  </div>

  <div class="grid grid-cols-12 gap-3.5">
    <UiPanel
      title="Цели года"
      meta="сколько закрыто к цели"
      class="col-span-8 max-phone:col-span-12"
    >
      <template #header>
        <h2 class="text-section font-semibold leading-[1.3]">Цели года</h2>
        <div class="flex items-center gap-3">
          <span class="text-sm text-faint">сколько закрыто к цели</span>
          <Button size="xs" variant="ghost" @click="goalsOpen = true">Изменить</Button>
        </div>
      </template>
      <UiRows>
        <div v-for="g in goals" :key="g.label" class="grid gap-2 py-2.5">
          <div class="flex items-baseline justify-between gap-3">
            <span class="min-w-0 truncate text-sm font-medium">{{ g.label }}</span>
            <span class="num whitespace-nowrap text-sm text-faint">
              <b class="font-medium text-ink">{{ fInt(g.spent) }}</b>
              / {{ fInt(g.planned) }} ·
              <span :class="g.spent >= g.planned ? 'text-amber' : ''">{{
                goalNote(g.planned, g.spent)
              }}</span>
            </span>
          </div>
          <UiProgress :value="g.planned ? g.spent / g.planned : 0" />
        </div>
      </UiRows>
    </UiPanel>

    <UiPanel
      title="Полкушка"
      :meta="`${fInt(stats.counts.all)} позиций`"
      class="col-span-4 max-phone:col-span-12"
    >
      <div class="grid content-center justify-items-start gap-2">
        <span class="num text-kpi font-semibold tracking-[-0.01em]">{{ shareRing.label }}</span>
        <UiProgress :value="shareRing.value" class="w-full" />
        <span class="text-sm text-soft">завершено</span>
      </div>
    </UiPanel>

    <UiPanel title="Лучшее за год" meta="оценено на 5" class="col-span-6 max-phone:col-span-12">
      <UiRows v-if="best.length">
        <div
          v-for="i in best"
          :key="i.id"
          class="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg py-2.5 focus-visible:-outline-offset-2 focus-visible:outline-2 focus-visible:outline-amber"
          role="link"
          tabindex="0"
          @click="openItem(i.id)"
          @keydown.enter.prevent="openItem(i.id)"
          @keydown.space.prevent="openItem(i.id)"
        >
          <UiCover :item="i" size="s" />
          <span class="grid min-w-0 gap-px">
            <b class="truncate text-sm font-medium">{{ i.title }}</b>
            <span class="truncate text-xs text-faint">
              {{ MEDIA_TYPES[i.type].one.toLowerCase() }} ·
              {{ i.finished ? shortDate(i.finished) : "" }}
            </span>
          </span>
          <span class="num ml-auto text-sm font-semibold text-amber">5 / 5</span>
        </div>
      </UiRows>
      <UiEmpty v-else>Пока никто не получил пятёрку — поставьте её на странице позиции.</UiEmpty>
    </UiPanel>

    <UiPanel title="Жанры" meta="позиций в коллекции" class="col-span-6 max-phone:col-span-12">
      <UiRows>
        <div v-for="g in genres" :key="g.label" class="grid gap-1.5 py-1.5">
          <div class="flex items-baseline justify-between gap-3">
            <span class="min-w-0 truncate text-sm text-soft">{{ g.label }}</span>
            <span class="num text-sm font-medium">{{ fInt(g.value) }}</span>
          </div>
          <UiProgress :value="maxGenre ? g.value / maxGenre : 0" />
        </div>
      </UiRows>
    </UiPanel>

    <UiPanel
      title="По месяцам"
      :meta="`завершено в ${TRACKING_YEAR}`"
      class="col-span-6 max-phone:col-span-12"
    >
      <UiHeatStrip
        v-if="stats.doneYear"
        :labels="months.labels"
        :values="months.values"
        cell="h-14"
      />
      <UiEmpty v-else
        >В этом году пока ничего не завершено — добавьте позицию и закройте первую.</UiEmpty
      >
    </UiPanel>

    <UiPanel
      title="Средняя оценка по типам"
      meta="из 5 · у оценённых"
      class="col-span-6 max-phone:col-span-12"
    >
      <UiRows v-if="avgRows.length">
        <div v-for="r in avgRows" :key="r.label" class="grid gap-1.5 py-1.5">
          <div class="flex items-baseline justify-between gap-3">
            <span class="min-w-0 truncate text-sm text-soft">{{ r.label }}</span>
            <span class="num text-sm font-medium">{{ fDec(r.value) }} / 5</span>
          </div>
          <UiProgress :value="r.value / 5" />
        </div>
      </UiRows>
      <UiEmpty v-else>Оценок пока нет — откройте позицию и поставьте первую.</UiEmpty>
    </UiPanel>

    <GoalsDialog v-model:open="goalsOpen" :goals="user?.goals ?? {}" />

    <UiPanel class="col-span-12 max-phone:col-span-12">
      <div class="flex flex-wrap items-center justify-between gap-6">
        <div>
          <h2 class="text-section font-semibold">Данные полки</h2>
          <p class="mt-1.5 max-w-[56ch] text-sm text-soft">
            Полкушка хранится в этом браузере. Скачайте файл, чтобы перенести её на другое
            устройство, или загрузите файл обратно.
          </p>
        </div>
        <div class="flex flex-wrap items-center gap-3">
          <Button type="button" variant="secondary" @click="exportJson">Экспорт JSON</Button>
          <label :class="buttonVariants({ variant: 'secondary' })" class="cursor-pointer">
            Импорт JSON
            <input type="file" accept="application/json" class="hidden" @change="onImportFile" />
          </label>
          <button
            type="button"
            class="cursor-pointer self-center border-0 bg-transparent p-0 text-left text-sm text-negative hover:underline"
            @click="onReset"
          >
            {{ resetLabel }}
          </button>
        </div>
      </div>
    </UiPanel>
  </div>
</template>
