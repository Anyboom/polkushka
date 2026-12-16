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
import { UiCover } from "@/modules/Ui";

const router = useRouter();

const itemsQuery = useItems();
const items = computed(() => itemsQuery.data.value ?? []);

const { stats, months, genres, goals, doneYear } = useMediaStats(items);

const monthSeries = computed(() => [{ name: "Завершено", values: months.value.values }]);

/* ---------- цели года ---------- */

/** Пометка справа — как в демо: «цель взята» / «N осталось». */
const goalNote = (r: PlanRow): string =>
  r.spent >= r.planned ? "цель взята" : `${fInt(r.planned - r.spent)} осталось`;

/* ---------- кольцо «Полкушка» ---------- */

const shareRing = computed(() => {
  const all = stats.value.counts.all;
  const value = all ? stats.value.doneTotal / all : 0;
  return { value, label: `${Math.round(value * 100)}%` };
});

/* ---------- лучшее за год ---------- */

const best = computed(() => doneYear.value.filter((i) => i.rating === 5).slice(0, 5));

function openItem(id: string) {
  void router.push({ name: ROUTES.ITEM, params: { id } });
}

/* ---------- средняя оценка по типам (только типы с оценками) ---------- */

const avgRows = computed<BarRow[]>(() =>
  MEDIA_TYPE_KEYS.flatMap((type) => {
    const avg = avgRatingOf(byType(type, items.value));
    return avg == null ? [] : [{ label: MEDIA_TYPES[type].many, value: avg }];
  }),
);

/* ---------- экспорт / импорт / сброс (порт app.js:1485–1509) ---------- */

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
  // повторный выбор того же файла снова вызывает change
  input.value = "";
}

const deleteItem = useDeleteItem();

/* Сброс — двухшаговое подтверждение (как twoStepReset демо): первый клик
 * активирует на 3 секунды, повторный удаляет все позиции полки по одной. */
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

onUnmounted(() => {
  clearTimeout(resetTimer);
});
</script>

<template>
  <div class="title-row">
    <div>
      <h1>Статистика</h1>
      <p class="sub">
        Год {{ TRACKING_YEAR }} · завершено {{ fInt(stats.doneYear) }} позиций, в работе
        {{ fInt(stats.doing) }}
      </p>
    </div>
  </div>

  <div class="stats-grid">
    <section class="panel sp8">
      <header>
        <h2>Цели года</h2>
        <span class="meta">сколько закрыто к цели</span>
      </header>
      <div class="chart">
        <ChartPlan :rows="goals" :format="fInt" :note="goalNote" />
      </div>
    </section>

    <section class="panel sp4">
      <header>
        <h2>Полкушка</h2>
        <span class="meta num">{{ fInt(stats.counts.all) }} позиций</span>
      </header>
      <div class="chart" style="display: grid; place-content: center">
        <ChartRing :value="shareRing.value" :label="shareRing.label" sub="завершено" />
      </div>
    </section>

    <section class="panel sp6">
      <header>
        <h2>По месяцам</h2>
        <span class="meta">завершено в {{ TRACKING_YEAR }}</span>
      </header>
      <div class="chart" style="min-height: 260px">
        <ChartLine :labels="months.labels" :series="monthSeries" :height="330" :format="fInt" />
      </div>
    </section>

    <section class="panel sp6 best">
      <header>
        <h2>Лучшее за год</h2>
        <span class="meta">оценено на 5</span>
      </header>
      <div class="rows">
        <template v-if="best.length">
          <div
            v-for="i in best"
            :key="i.id"
            class="row"
            role="link"
            tabindex="0"
            @click="openItem(i.id)"
            @keydown.enter.prevent="openItem(i.id)"
            @keydown.space.prevent="openItem(i.id)"
          >
            <UiCover :item="i" size="s" />
            <span class="who">
              <b>{{ i.title }}</b>
              <span>
                {{ MEDIA_TYPES[i.type].one.toLowerCase() }} ·
                {{ i.finished ? shortDate(i.finished) : "" }}
              </span>
            </span>
            <span class="val num" style="margin-left: auto; color: var(--accent); font-weight: 600">
              5 / 5
            </span>
          </div>
        </template>
        <div v-else class="empty">
          Пока никто не получил пятёрку — поставьте её на странице позиции.
        </div>
      </div>
    </section>

    <section class="panel sp6">
      <header>
        <h2>Жанры</h2>
        <span class="meta">позиций в коллекции</span>
      </header>
      <div class="chart">
        <ChartBarList :rows="genres" thin :format="fInt" />
      </div>
    </section>

    <section class="panel sp6 avg-type">
      <header>
        <h2>Средняя оценка по типам</h2>
        <span class="meta">из 5 · у оценённых</span>
      </header>
      <div class="chart">
        <ChartBarList v-if="avgRows.length" :rows="avgRows" thin :format="fDec" />
        <div v-else class="empty">Оценок пока нет — откройте позицию и поставьте первую.</div>
      </div>
    </section>

    <section class="panel sp12">
      <div class="data-row">
        <div>
          <h2>Данные полки</h2>
          <p style="font-size: var(--fs-small); margin-top: 6px; max-width: 56ch">
            Полкушка хранится в этом браузере. Скачайте файл, чтобы перенести её на другое
            устройство, или загрузите файл обратно.
          </p>
        </div>
        <div style="display: flex; gap: var(--sp-3); flex-wrap: wrap">
          <button type="button" class="btn" @click="exportJson">Экспорт JSON</button>
          <label class="btn" style="cursor: pointer">
            Импорт JSON
            <input type="file" accept="application/json" hidden @change="onImportFile" />
          </label>
          <button type="button" class="danger-text" style="align-self: center" @click="onReset">
            {{ resetLabel }}
          </button>
        </div>
      </div>
    </section>
  </div>
</template>
