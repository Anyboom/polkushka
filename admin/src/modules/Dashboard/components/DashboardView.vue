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
import { Button, UiCover, UiIcon } from "@/modules/Ui";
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

/** Прогресс в процентах для полоски полки; total = 0 — размер неизвестен (0%) */
function pctOf(i: MediaItem): number {
  return i.total ? Math.round((i.progress / i.total) * 100) : 0;
}
</script>

<template>
  <div class="title-row">
    <div>
      <h1>Обзор</h1>
      <p class="sub">{{ subLine }}</p>
    </div>
    <Button @click="onAdd"><UiIcon name="plus" />Добавить</Button>
  </div>

  <!-- Загрузка: skeleton-панели той же структуры, что и данные -->
  <template v-if="loading">
    <div class="kpis" style="margin-bottom: var(--gap)" aria-hidden="true">
      <div v-for="n in 4" :key="n" class="kpi">
        <div class="skeleton" style="height: var(--fs-small)" />
        <div class="skeleton" style="height: var(--fs-kpi); margin-top: var(--sp-2)" />
      </div>
    </div>
    <div class="overview-grid">
      <div class="main-col">
        <section class="panel"><div class="skeleton" style="height: var(--sp-14)" /></section>
        <section class="panel"><div class="skeleton" style="height: var(--sp-14)" /></section>
      </div>
      <div class="rail">
        <section class="panel"><div class="skeleton" style="height: var(--sp-14)" /></section>
        <section class="panel"><div class="skeleton" style="height: var(--sp-14)" /></section>
      </div>
    </div>
  </template>

  <div v-else-if="failed" class="empty">Не удалось загрузить полку — попробуйте ещё раз</div>

  <div v-else-if="!items.length" class="empty">Полка пуста — добавьте первую позицию</div>

  <template v-else>
    <div class="kpis" style="margin-bottom: var(--gap)">
      <div class="kpi">
        <div class="kpi-label">В работе</div>
        <div class="kpi-value" style="font-size: var(--fs-lead)">{{ fInt(stats.doing) }}</div>
        <div class="kpi-cap">из {{ fInt(stats.counts.all) }} позиций на полке</div>
      </div>
      <div class="kpi">
        <div class="kpi-label">Завершено за год</div>
        <div class="kpi-value">{{ fInt(stats.doneYear) }}</div>
        <div class="kpi-cap">с 1 января 2026</div>
      </div>
      <div class="kpi">
        <div class="kpi-label">Запланировано</div>
        <div class="kpi-value">{{ fInt(stats.todo) }}</div>
        <div class="kpi-cap">ждут очереди</div>
      </div>
      <div class="kpi">
        <div class="kpi-label">Средняя оценка</div>
        <div class="kpi-value">{{ formatAvg(stats.avgRating) }}</div>
        <div class="kpi-cap">у завершённых из 5</div>
      </div>
    </div>

    <div class="overview-grid">
      <div class="main-col">
        <section class="panel">
          <header>
            <h2>Сейчас на полке</h2>
            <span class="meta">{{ fInt(stats.doing) }} в работе</span>
          </header>
          <div class="shelf">
            <div
              v-for="i in shelf"
              :key="i.id"
              class="cell"
              role="link"
              tabindex="0"
              @click="emit('open', i.id)"
              @keydown.enter.prevent="emit('open', i.id)"
              @keydown.space.prevent="emit('open', i.id)"
            >
              <UiCover :item="i" size="l" />
              <span class="track"><i :style="{ width: pctOf(i) + '%' }" /></span>
              <span class="cap num">
                <span
                  >{{ fInt(i.progress) }} / {{ fInt(i.total) }} {{ MEDIA_TYPES[i.type].unit }}</span
                >
                <span>{{ daysAgo(i.last || i.added) }}</span>
              </span>
            </div>
          </div>
          <div v-if="stats.doing > 8" class="foot" style="padding-top: var(--gap)">
            <button type="button" class="card-link" @click="emit('go', '/library')">
              Все в работе — {{ fInt(stats.doing) }}
            </button>
          </div>
        </section>

        <section class="panel">
          <header>
            <h2>Завершено по неделям</h2>
            <span class="meta">10 недель · всего {{ fInt(weeksTotal) }}</span>
          </header>
          <ChartBars
            :labels="weekly.labels"
            :values="weekly.values"
            :highlight="weekHighlight"
            :height="250"
            :format="fInt"
          />
        </section>
      </div>

      <div class="rail">
        <h2>Дальше</h2>
        <section class="panel" style="padding: var(--sp-3) var(--card-pad)">
          <div class="rows">
            <div
              v-for="i in queue"
              :key="i.id"
              class="row"
              role="link"
              tabindex="0"
              @click="emit('open', i.id)"
              @keydown.enter.prevent="emit('open', i.id)"
              @keydown.space.prevent="emit('open', i.id)"
            >
              <UiCover :item="i" size="m" />
              <span class="who">
                <b>{{ i.title }}</b>
                <span>{{ MEDIA_TYPES[i.type].one.toLowerCase() }} · {{ i.genre }}</span>
              </span>
              <span class="val num">{{ daysAgo(i.added) }}</span>
            </div>
            <div v-if="stats.todo > 5" class="row foot">
              <button type="button" class="card-link" @click="emit('go', '/library')">
                Все запланированное — {{ fInt(stats.todo) }}
              </button>
            </div>
          </div>
        </section>

        <h2>Недавно завершено</h2>
        <section class="panel" style="padding: var(--sp-3) var(--card-pad)">
          <div class="rows">
            <div
              v-for="i in recent"
              :key="i.id"
              class="row"
              role="link"
              tabindex="0"
              @click="emit('open', i.id)"
              @keydown.enter.prevent="emit('open', i.id)"
              @keydown.space.prevent="emit('open', i.id)"
            >
              <UiCover :item="i" size="m" />
              <span class="who">
                <b>{{ i.title }}</b>
                <span
                  >{{ MEDIA_TYPES[i.type].one.toLowerCase()
                  }}<template v-if="i.rating"> · {{ i.rating }}/5</template></span
                >
              </span>
              <span class="val num">{{ i.finished ? shortDate(i.finished) : "—" }}</span>
            </div>
            <div v-if="stats.doneYear > 5" class="row foot">
              <button type="button" class="card-link" @click="emit('go', '/stats')">
                Весь год — {{ fInt(stats.doneYear) }}
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  </template>

  <AddItemDialog v-model:open="addOpen" />
</template>
