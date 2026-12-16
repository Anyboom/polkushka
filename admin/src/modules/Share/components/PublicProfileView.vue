<script setup lang="ts">
/** Тело публичной полки (порт pubBody из демо) — используется и на /p/:code,
 *  и в предпросмотре настроек. KPI-лента + «Сейчас на полке» + недели + вся
 *  полка. Все агрегаты считаются на клиенте из списка, как в демо. */
import { computed } from "vue";
import type { MediaItem } from "@/common/types/media";
import { ITEM_STATUS, MEDIA_TYPES, STATUS_ORDER } from "@/common/constants/media";
import { fDec, fInt } from "@/common/utilities/format";
import { ChartBars } from "@/modules/Charts";
import { doingOf, statsAll, weeklyBins } from "@/modules/Library";
import { UiCover } from "@/modules/Ui";

const props = withDefaults(
  defineProps<{
    list: MediaItem[];
    /** null — не скрывать; false — «Запланировано» показывается как «скрыто владельцем» */
    showTodo?: boolean | null;
    /** Добавка к мете недельной панели: «10 недель · <heading>» */
    heading?: string;
  }>(),
  { showTodo: null, heading: "" },
);

const stats = computed(() => statsAll(props.list));
const hiddenTodo = computed(() => props.showTodo === false);

const shelf = computed(() => doingOf(props.list).slice(0, 8));

const weekly = computed(() => weeklyBins(props.list, 10));

/** Акцент как в демо: последняя неделя, если в ней были завершения, иначе максимум */
const weeklyHighlight = computed(() => {
  const values = weekly.value.values;
  if (!values.length) return 0;
  return (values[values.length - 1] ?? 0) > 0
    ? values.length - 1
    : values.indexOf(Math.max(...values));
});

const weeklyMeta = computed(() => (props.heading ? `10 недель · ${props.heading}` : "10 недель"));

/** Порядок таблицы: STATUS_ORDER, внутри статуса — по названию (как в демо) */
const rows = computed(() =>
  [...props.list].sort(
    (a, b) =>
      STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status) ||
      a.title.localeCompare(b.title),
  ),
);

/** Прогресс в процентах; null — размер неизвестен (колонка «na») */
function pctOf(i: MediaItem): number | null {
  return i.total ? Math.round((i.progress / i.total) * 100) : null;
}
</script>

<template>
  <!-- KPI-лента: lead-значение первой карточки крупнее (--fs-lead), как в демо -->
  <div class="kpis" style="margin-bottom: var(--gap)">
    <div class="kpi">
      <div class="kpi-label">В работе</div>
      <div class="kpi-value" style="font-size: var(--fs-lead)">{{ fInt(stats.doing) }}</div>
      <div class="kpi-cap">из {{ fInt(stats.counts.all) }} позиций</div>
    </div>
    <div class="kpi">
      <div class="kpi-label">Завершено за год</div>
      <div class="kpi-value">{{ fInt(stats.doneYear) }}</div>
      <div class="kpi-cap">с 1 января 2026</div>
    </div>
    <div class="kpi">
      <div class="kpi-label">Запланировано</div>
      <div v-if="hiddenTodo" class="kpi-value">—</div>
      <div v-else class="kpi-value">{{ fInt(stats.todo) }}</div>
      <div class="kpi-cap">{{ hiddenTodo ? "скрыто владельцем" : "ждут очереди" }}</div>
    </div>
    <div class="kpi">
      <div class="kpi-label">Средняя оценка</div>
      <div class="kpi-value">{{ stats.avgRating == null ? "—" : fDec(stats.avgRating) }}</div>
      <div class="kpi-cap">у завершённых из 5</div>
    </div>
  </div>

  <section class="panel">
    <header>
      <h2>Сейчас на полке</h2>
      <span class="meta">{{ fInt(stats.doing) }} в работе</span>
    </header>
    <div v-if="shelf.length" class="shelf">
      <div v-for="i in shelf" :key="i.id" class="cell">
        <UiCover :item="i" size="l" />
        <span class="track"><i :style="{ width: (pctOf(i) ?? 0) + '%' }" /></span>
        <span class="cap">
          <span v-if="i.total"
            >{{ fInt(i.progress) }} / {{ fInt(i.total) }} {{ MEDIA_TYPES[i.type].unit }}</span
          >
          <span v-else>—</span>
        </span>
      </div>
    </div>
    <div v-else class="empty">
      На момент ссылки ничего не читалось и не игралось — всё завершено.
    </div>
  </section>

  <section class="panel" style="margin-top: var(--gap)">
    <header>
      <h2>Завершено по неделям</h2>
      <span class="meta">{{ weeklyMeta }}</span>
    </header>
    <ChartBars
      :labels="weekly.labels"
      :values="weekly.values"
      :highlight="weeklyHighlight"
      :height="210"
      :format="fInt"
    />
  </section>

  <section class="panel" style="margin-top: var(--gap)">
    <header>
      <h2>Вся полка</h2>
      <span class="meta num">{{ fInt(list.length) }} позиций</span>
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
          <!-- Снимок — только чтение, курсор default (как в демо) -->
          <tr v-for="i in rows" :key="i.id" style="cursor: default">
            <td class="c-cover"><UiCover :item="i" size="s" /></td>
            <td class="c-name">
              <span class="who">
                <b>{{ i.title }}</b>
                <span>{{ i.year ? `${i.creator} · ${i.year}` : i.creator }}</span>
              </span>
            </td>
            <td class="c-status">
              <span class="pill" :class="ITEM_STATUS[i.status].pill || undefined">{{
                ITEM_STATUS[i.status].label
              }}</span>
            </td>
            <td class="c-prog num prog" :class="{ na: pctOf(i) == null }">
              <span class="t">
                <template v-if="i.total">
                  {{ fInt(i.progress) }}
                  <small>/ {{ fInt(i.total) }} {{ MEDIA_TYPES[i.type].unit }}</small>
                </template>
                <template v-else><span class="na">—</span></template>
              </span>
              <span v-if="pctOf(i) != null" class="track"
                ><i :style="{ width: (pctOf(i) ?? 0) + '%' }"
              /></span>
            </td>
            <td class="c-rating num">
              <span
                v-if="i.rating"
                class="num"
                :style="{ color: i.rating === 5 ? 'var(--accent)' : 'inherit', fontWeight: 500 }"
              >
                {{ i.rating }}<small style="color: var(--faint)"> / 5</small>
              </span>
              <span v-else class="na">—</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
