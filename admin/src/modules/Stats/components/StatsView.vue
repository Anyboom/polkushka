<script setup lang="ts">
/** Экран «Статистика» — порт viewStats + бинда drawCharts демо (app.js:355–410,
 *  1020–1038). Все агрегаты — чистые функции/композаблы Library; графики — Charts;
 *  серверные данные — только кэш TanStack Query (useItems), считаем на клиенте. */
import { computed, onUnmounted, ref } from "vue";
import { useRouter } from "vue-router";

import { MEDIA_TYPES, MEDIA_TYPE_KEYS } from "@/common/constants/media";
import { ROUTES } from "@/common/constants/routes";
import { TRACKING_YEAR, fDec, fInt, shortDate } from "@/common/utilities/format";
import {
  ChartBarList,
  ChartLine,
  ChartPlan,
  ChartRing,
  type BarRow,
  type PlanRow,
} from "@/modules/Charts";
import {
  avgRatingOf,
  byType,
  isExportPayload,
  useDeleteItem,
  useImportItems,
  useItems,
  useMediaStats,
} from "@/modules/Library";
import { Button, UiCover, UiEmpty, UiPanel, UiRows, buttonVariants } from "@/modules/Ui";

const router = useRouter();

const itemsQuery = useItems();
const items = computed(() => itemsQuery.data.value ?? []);

const { stats, months, genres, goals, doneYear } = useMediaStats(items);

const monthSeries = computed(() => [{ name: "Завершено", values: months.value.values }]);

// Пометка справа — как в демо: «цель взята» / «N осталось».
const goalNote = (r: PlanRow): string =>
  r.spent >= r.planned ? "цель взята" : `${fInt(r.planned - r.spent)} осталось`;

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
const avgRows = computed<BarRow[]>(() =>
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
      <div class="relative min-w-0">
        <ChartPlan :rows="goals" :format="fInt" :note="goalNote" />
      </div>
    </UiPanel>

    <UiPanel
      title="Полкушка"
      :meta="`${fInt(stats.counts.all)} позиций`"
      class="col-span-4 max-phone:col-span-12"
    >
      <div class="relative grid min-w-0 place-content-center">
        <ChartRing :value="shareRing.value" :label="shareRing.label" sub="завершено" />
      </div>
    </UiPanel>

    <UiPanel
      title="По месяцам"
      :meta="`завершено в ${TRACKING_YEAR}`"
      class="col-span-6 max-phone:col-span-12"
    >
      <div class="relative min-h-[260px] min-w-0">
        <ChartLine :labels="months.labels" :series="monthSeries" :height="330" :format="fInt" />
      </div>
    </UiPanel>

    <UiPanel title="Лучшее за год" meta="оценено на 5" class="col-span-6 max-phone:col-span-12">
      <UiRows v-if="best.length">
        <div
          v-for="i in best"
          :key="i.id"
          class="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg py-2.5 focus-visible:-outline-offset-2 focus-visible:outline-2 focus-visible:outline-accent"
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
          <span class="num ml-auto text-sm font-semibold text-accent">5 / 5</span>
        </div>
      </UiRows>
      <UiEmpty v-else>Пока никто не получил пятёрку — поставьте её на странице позиции.</UiEmpty>
    </UiPanel>

    <UiPanel title="Жанры" meta="позиций в коллекции" class="col-span-6 max-phone:col-span-12">
      <div class="relative min-w-0">
        <ChartBarList :rows="genres" thin :format="fInt" />
      </div>
    </UiPanel>

    <UiPanel
      title="Средняя оценка по типам"
      meta="из 5 · у оценённых"
      class="col-span-6 max-phone:col-span-12"
    >
      <div class="relative min-w-0">
        <ChartBarList v-if="avgRows.length" :rows="avgRows" thin :format="fDec" />
        <UiEmpty v-else>Оценок пока нет — откройте позицию и поставьте первую.</UiEmpty>
      </div>
    </UiPanel>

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
