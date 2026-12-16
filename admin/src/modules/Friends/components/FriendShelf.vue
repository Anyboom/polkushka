<script setup lang="ts">
/** Полка друга — порт viewFriend + pubBody из демо app.js (строки 938–945, 1082–1135):
 *  KPI-лента, «Сейчас на полке», «Завершено по неделям» и таблица «Вся полка».
 *  Агрегаты — statsAll/weeklyBins из @/modules/Library; данные — useFriend(id). */
import { computed } from "vue";

import { ITEM_STATUS, MEDIA_TYPES, STATUS_ORDER } from "@/common/constants/media";
import { ROUTES } from "@/common/constants/routes";
import { fInt } from "@/common/utilities/format";
import { ChartBars } from "@/modules/Charts";
import { doingOf, formatAvg, statsAll, weeklyBins } from "@/modules/Library";
import { UiCover, UiIcon } from "@/modules/Ui";

import { useFriend } from "../composables/useFriends";
import type { MediaItem } from "@/common/types/media";

const props = defineProps<{
  /** id друга из роута (/friends/:id) */
  id: string;
}>();

const { data: friend, isPending, isError } = useFriend(() => props.id);
const items = computed(() => friend.value?.items ?? []);

/* KPI-лента и недельные корзины — те же чистые функции, что у своей полки и pubBody демо */
const stats = computed(() => statsAll(items.value));
const weekly = computed(() => weeklyBins(items.value));
/** Акцент: текущая неделя, если там есть завершения, иначе максимум (как в демо) */
const highlight = computed(() => {
  const values = weekly.value.values;
  if (!values.length) return null;
  if ((values.at(-1) ?? 0) > 0) return values.length - 1;
  return values.indexOf(Math.max(...values));
});

/** «Сейчас на полке» — в работе, до 8 ячеек */
const shelfDoing = computed(() => doingOf(items.value).slice(0, 8));

/** «Вся полка» — сортировка STATUS_ORDER + title (как pubBody демо) */
const shelfRows = computed(() =>
  [...items.value].sort(
    (a, b) =>
      STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status) ||
      a.title.localeCompare(b.title),
  ),
);

/** Процент прогресса ячейки полки */
function pct(i: MediaItem): number {
  return i.total ? Math.round((i.progress / i.total) * 100) : 0;
}
</script>

<template>
  <div class="main-col">
    <RouterLink class="back-link" :to="{ name: ROUTES.FRIENDS }">
      <UiIcon name="back" />Друзья
    </RouterLink>

    <!-- не найден (404) или ошибка сети — как в демо viewFriend -->
    <div v-if="isError" class="empty">Пользователь не найден — возможно, удалил аккаунт.</div>

    <!-- первый прогрев кэша -->
    <div v-else-if="isPending" class="empty">Загрузка…</div>

    <template v-else-if="friend">
      <div class="title-row">
        <div>
          <h1>{{ friend.name }}</h1>
          <p class="sub">Полка друга · {{ fInt(items.length) }} позиций</p>
        </div>
      </div>

      <!-- KPI-лента -->
      <div class="kpis">
        <div class="kpi">
          <div class="kpi-label">В работе</div>
          <div class="kpi-value">{{ fInt(stats.doing) }}</div>
          <div class="kpi-cap">из {{ fInt(stats.counts.all) }} позиций</div>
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

      <!-- Сейчас на полке -->
      <section class="panel">
        <header>
          <h2>Сейчас на полке</h2>
          <span class="meta">{{ fInt(stats.doing) }} в работе</span>
        </header>
        <div v-if="shelfDoing.length" class="shelf">
          <div v-for="i in shelfDoing" :key="i.id" class="cell">
            <UiCover :item="i" size="l" />
            <span class="track"><i :style="{ width: `${pct(i)}%` }"></i></span>
            <span class="cap num">
              <span v-if="i.total"
                >{{ fInt(i.progress) }} / {{ fInt(i.total) }} {{ MEDIA_TYPES[i.type].unit }}</span
              >
              <span v-else>—</span>
            </span>
          </div>
        </div>
        <div v-else class="empty">Сейчас ничего не читается и не играется — всё завершено.</div>
      </section>

      <!-- Завершено по неделям -->
      <section class="panel">
        <header>
          <h2>Завершено по неделям</h2>
          <span class="meta">10 недель</span>
        </header>
        <ChartBars :labels="weekly.labels" :values="weekly.values" :highlight="highlight" />
      </section>

      <!-- Вся полка -->
      <section class="panel">
        <header>
          <h2>Вся полка</h2>
          <span class="meta num">{{ fInt(items.length) }} позиций</span>
        </header>
        <div class="table-wrap">
          <table class="lib">
            <thead>
              <tr>
                <th aria-label="Обложка"></th>
                <th>Название</th>
                <th>Статус</th>
                <th class="num"><span>Прогресс</span></th>
                <th class="num"><span>Оценка</span></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="i in shelfRows" :key="i.id">
                <td class="c-cover"><UiCover :item="i" size="s" /></td>
                <td class="c-name">
                  <span class="who">
                    <b>{{ i.title }}</b>
                    <span>{{ i.creator }}{{ i.year ? ` · ${i.year}` : "" }}</span>
                  </span>
                </td>
                <td class="c-status">
                  <span class="pill" :class="ITEM_STATUS[i.status].pill">{{
                    ITEM_STATUS[i.status].label
                  }}</span>
                </td>
                <td class="c-prog num prog" :class="{ na: !i.total }">
                  <span class="t">
                    <template v-if="i.total">
                      {{ fInt(i.progress) }}
                      <small>/ {{ fInt(i.total) }} {{ MEDIA_TYPES[i.type].unit }}</small>
                    </template>
                    <template v-else>—</template>
                  </span>
                  <span v-if="i.total" class="track"><i :style="{ width: `${pct(i)}%` }"></i></span>
                </td>
                <td class="c-rating num">
                  <span v-if="i.rating">{{ i.rating }}<small> / 5</small></span>
                  <span v-else class="na">—</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </template>
  </div>
</template>

<style scoped>
/* Таблица полки друга read-only: строки не кликабельны (в отличие от своей библиотеки) */
table.lib tbody tr {
  cursor: default;
}
.c-rating small {
  color: var(--faint);
  font-weight: 400;
}
</style>
