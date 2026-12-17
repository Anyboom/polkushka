<script setup lang="ts">
/** Экран «Обзор» — порт viewOverview демо (app.js): KPI-лента, полка «в работе»,
 *  недельный график завершений и правый рельс «Дальше / Недавно завершено».
 *  Все числа считаются на клиенте из списка полки (statsAll и чистые срезы
 *  модуля Library) — сервер отдаёт сырые сущности. Компонент модуля: данные и
 *  вёрстка здесь, навигация — наверх через события add/open/go. */
import { computed, ref } from "vue";
import { MEDIA_TYPES } from "@/common/constants/media";
import { daysAgo, fInt, shortDate } from "@/common/utilities/format";
import { ChartBars } from "@/modules/Charts";
import {
  AddItemDialog,
  doingOf,
  doneYearOf,
  formatAvg,
  statsAll,
  todoOf,
  useItems,
  weeklyBins,
} from "@/modules/Library";
import {
  Button,
  Skeleton,
  UiCardLink,
  UiCover,
  UiEmpty,
  UiIcon,
  UiKpi,
  UiKpiStrip,
  UiPanel,
  UiProgress,
  UiRows,
} from "@/modules/Ui";
import type { MediaItem } from "@/common/types/media";

const emit = defineEmits<{
  (e: "add"): void;
  (e: "open", id: string): void;
  (e: "go", path: string): void;
}>();

const itemsQuery = useItems();
const items = computed(() => itemsQuery.data.value ?? []);
const loading = computed(() => itemsQuery.isLoading.value);
const failed = computed(() => itemsQuery.isError.value);

const stats = computed(() => statsAll(items.value));

/** Срезы рельса и полки — те же чистые функции, что собирает viewOverview */
const shelf = computed(() => doingOf(items.value).slice(0, 8));
const queue = computed(() => todoOf(items.value).slice(0, 5));
const recent = computed(() => doneYearOf(items.value).slice(0, 6));
const weekly = computed(() => weeklyBins(items.value, 10));

const weeksTotal = computed(() => weekly.value.values.reduce((sum, v) => sum + v, 0));
/** Акцент: текущая неделя, если пуста — неделя с максимумом (порт drawCharts) */
const weekHighlight = computed(() => {
  const values = weekly.value.values;
  const current = values.length - 1;
  return (values[current] ?? 0) > 0 ? current : values.indexOf(Math.max(...values));
});

/** Динамическая подпись под заголовком: куда движется бэклог за 7 дней */
const subLine = computed(() => {
  const s = stats.value;
  return s.backlogDelta > 0
    ? `За 7 дней: добавлено ${fInt(s.added7)}, закрыто ${fInt(s.done7)} — бэклог вырос на ${fInt(s.backlogDelta)}`
    : `За 7 дней: закрыто ${fInt(s.done7)}, добавлено ${fInt(s.added7)} — полка не растёт`;
});

/** Диалог «Добавить» живёт над экраном; событие add — сигнал наверх */
const addOpen = ref(false);
function onAdd() {
  addOpen.value = true;
  emit("add");
}

/** Доля прочитанного для полоски полки (0..1); total = 0 — размер неизвестен */
function ratioOf(i: MediaItem): number {
  return i.total ? i.progress / i.total : 0;
}
</script>

<template>
  <div class="mb-5 flex items-end justify-between gap-4 max-phone:flex-wrap max-phone:items-start">
    <div>
      <h1 class="text-title font-semibold tracking-[-0.01em]">Обзор</h1>
      <p class="mt-1 text-soft">{{ subLine }}</p>
    </div>
    <Button @click="onAdd"><UiIcon name="plus" />Добавить</Button>
  </div>

  <!-- Загрузка: skeleton-панели той же структуры, что и данные -->
  <template v-if="loading">
    <UiKpiStrip class="mb-3.5" aria-hidden="true">
      <div v-for="n in 4" :key="n" class="border-l border-line px-5 py-4 first:border-l-0">
        <Skeleton class="h-3.5 w-24" />
        <Skeleton class="mt-2 h-6 w-16" />
      </div>
    </UiKpiStrip>
    <div
      class="grid grid-cols-[minmax(0,1fr)_384px] items-start gap-3.5 max-desk:grid-cols-[minmax(0,1fr)]"
    >
      <div class="grid min-w-0 gap-3.5">
        <UiPanel><Skeleton class="h-14" /></UiPanel>
        <UiPanel><Skeleton class="h-14" /></UiPanel>
      </div>
      <div class="grid content-start gap-2 min-w-0">
        <UiPanel><Skeleton class="h-14" /></UiPanel>
        <UiPanel><Skeleton class="h-14" /></UiPanel>
      </div>
    </div>
  </template>

  <UiEmpty v-else-if="failed">Не удалось загрузить полку — попробуйте ещё раз</UiEmpty>

  <UiEmpty v-else-if="!items.length">Полка пуста — добавьте первую позицию</UiEmpty>

  <template v-else>
    <UiKpiStrip class="mb-3.5">
      <UiKpi label="В работе" :cap="`из ${fInt(stats.counts.all)} позиций на полке`" lead>
        {{ fInt(stats.doing) }}
      </UiKpi>
      <UiKpi label="Завершено за год" cap="с 1 января 2026">{{ fInt(stats.doneYear) }}</UiKpi>
      <UiKpi label="Запланировано" cap="ждут очереди">{{ fInt(stats.todo) }}</UiKpi>
      <UiKpi label="Средняя оценка" cap="у завершённых из 5">{{
        formatAvg(stats.avgRating)
      }}</UiKpi>
    </UiKpiStrip>

    <div
      class="grid grid-cols-[minmax(0,1fr)_384px] items-start gap-3.5 max-desk:grid-cols-[minmax(0,1fr)]"
    >
      <div class="grid min-w-0 gap-3.5">
        <UiPanel title="Сейчас на полке" :meta="`${fInt(stats.doing)} в работе`">
          <div class="grid grid-cols-4 gap-3.5 max-phone:grid-cols-2 max-narrow:grid-cols-2">
            <div
              v-for="i in shelf"
              :key="i.id"
              class="grid min-w-0 gap-2"
              role="link"
              tabindex="0"
              @click="emit('open', i.id)"
              @keydown.enter.prevent="emit('open', i.id)"
              @keydown.space.prevent="emit('open', i.id)"
            >
              <UiCover :item="i" size="l" class="w-full!" />
              <UiProgress :value="ratioOf(i)" />
              <span class="num flex justify-between gap-2 whitespace-nowrap text-sm text-faint">
                <span class="min-w-0 truncate"
                  >{{ fInt(i.progress) }} / {{ fInt(i.total) }} {{ MEDIA_TYPES[i.type].unit }}</span
                >
                <span class="min-w-0 truncate">{{ daysAgo(i.last || i.added) }}</span>
              </span>
            </div>
          </div>
          <div v-if="stats.doing > 8" class="pt-3.5">
            <UiCardLink @click="emit('go', '/library')">
              Все в работе — {{ fInt(stats.doing) }}
            </UiCardLink>
          </div>
        </UiPanel>

        <UiPanel title="Завершено по неделям" :meta="`10 недель · всего ${fInt(weeksTotal)}`">
          <div class="relative min-w-0">
            <ChartBars
              :labels="weekly.labels"
              :values="weekly.values"
              :highlight="weekHighlight"
              :height="250"
              :format="fInt"
            />
          </div>
        </UiPanel>
      </div>

      <div class="grid content-start gap-2 min-w-0">
        <h2 class="mx-2 mt-2.5 text-section font-semibold first:mt-0 max-desk:col-span-full">
          Дальше
        </h2>
        <UiPanel class="px-5 py-3">
          <UiRows>
            <div
              v-for="i in queue"
              :key="i.id"
              class="flex min-h-12 items-center gap-3 py-1.5"
              role="link"
              tabindex="0"
              @click="emit('open', i.id)"
              @keydown.enter.prevent="emit('open', i.id)"
              @keydown.space.prevent="emit('open', i.id)"
            >
              <UiCover :item="i" size="m" />
              <span class="grid min-w-0 gap-px">
                <b class="truncate text-sm font-medium">{{ i.title }}</b>
                <span class="truncate text-xs text-faint"
                  >{{ MEDIA_TYPES[i.type].one.toLowerCase() }} · {{ i.genre }}</span
                >
              </span>
              <span class="num ml-auto whitespace-nowrap text-sm text-faint">{{
                daysAgo(i.added)
              }}</span>
            </div>
          </UiRows>
          <div v-if="stats.todo > 5" class="pb-0.5 pt-2.5">
            <UiCardLink @click="emit('go', '/library')">
              Все запланированное — {{ fInt(stats.todo) }}
            </UiCardLink>
          </div>
        </UiPanel>

        <h2 class="mx-2 mt-2.5 text-section font-semibold first:mt-0 max-desk:col-span-full">
          Недавно завершено
        </h2>
        <UiPanel class="px-5 py-3">
          <UiRows>
            <div
              v-for="i in recent"
              :key="i.id"
              class="flex min-h-12 items-center gap-3 py-1.5"
              role="link"
              tabindex="0"
              @click="emit('open', i.id)"
              @keydown.enter.prevent="emit('open', i.id)"
              @keydown.space.prevent="emit('open', i.id)"
            >
              <UiCover :item="i" size="m" />
              <span class="grid min-w-0 gap-px">
                <b class="truncate text-sm font-medium">{{ i.title }}</b>
                <span class="truncate text-xs text-faint"
                  >{{ MEDIA_TYPES[i.type].one.toLowerCase()
                  }}<template v-if="i.rating"> · {{ i.rating }}/5</template></span
                >
              </span>
              <span class="num ml-auto whitespace-nowrap text-sm text-faint">{{
                i.finished ? shortDate(i.finished) : "—"
              }}</span>
            </div>
          </UiRows>
          <div v-if="stats.doneYear > 5" class="pb-0.5 pt-2.5">
            <UiCardLink @click="emit('go', '/stats')"
              >Весь год — {{ fInt(stats.doneYear) }}</UiCardLink
            >
          </div>
        </UiPanel>
      </div>
    </div>
  </template>

  <AddItemDialog v-model:open="addOpen" />
</template>
