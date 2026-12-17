<script setup lang="ts">
/** Тело публичной полки (порт pubBody из демо) — используется и на /p/:code,
 *  и в предпросмотре настроек. KPI-лента + «Сейчас на полке» + недели + вся
 *  полка. Все агрегаты считаются на клиенте из списка, как в демо. */
import { computed } from "vue";
import type { MediaItem } from "@/common/types/media";
import { MEDIA_TYPES, STATUS_ORDER } from "@/common/constants/media";
import { fDec, fInt } from "@/common/utilities/format";
import { doingOf, statsAll, weeklyBins } from "@/modules/Library";
import {
  UiBins,
  UiCover,
  UiEmpty,
  UiKpi,
  UiKpiStrip,
  UiPanel,
  UiPill,
  UiProgress,
} from "@/modules/Ui";

const props = withDefaults(
  defineProps<{
    list: MediaItem[];
    /** null — не скрывать; false — «Запланировано» показывается как «скрыто владельцем» */
    showTodo?: boolean | null;
    /** Добавка к мете недельной панели: «10 недель · <heading>» */
    heading?: string;
    /** Гостевая страница: полка автошириной 170–210px вместо 4 равных колонок */
    pub?: boolean;
  }>(),
  { showTodo: null, heading: "", pub: false },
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

/** Доля прогресса 0..1 для трека полки; 0 — размер неизвестен */
function fracOf(i: MediaItem): number {
  return i.total ? i.progress / i.total : 0;
}

/** Прогресс в процентах; null — размер неизвестен (в таблице прочерк) */
function pctOf(i: MediaItem): number | null {
  return i.total ? Math.round((i.progress / i.total) * 100) : null;
}
</script>

<template>
  <!-- KPI-лента: lead-значение первой карточки крупнее, как в демо -->
  <UiKpiStrip class="mb-3.5">
    <UiKpi label="В работе" lead :cap="`из ${fInt(stats.counts.all)} позиций`">
      {{ fInt(stats.doing) }}
    </UiKpi>
    <UiKpi label="Завершено за год" cap="с 1 января 2026">{{ fInt(stats.doneYear) }}</UiKpi>
    <UiKpi label="Запланировано" :cap="hiddenTodo ? 'скрыто владельцем' : 'ждут очереди'">
      {{ hiddenTodo ? "—" : fInt(stats.todo) }}
    </UiKpi>
    <UiKpi label="Средняя оценка" cap="у завершённых из 5">
      {{ stats.avgRating == null ? "—" : fDec(stats.avgRating) }}
    </UiKpi>
  </UiKpiStrip>

  <div class="grid gap-3.5">
    <UiPanel title="Сейчас на полке" :meta="`${fInt(stats.doing)} в работе`">
      <div
        v-if="shelf.length"
        class="grid gap-3.5"
        :class="
          pub
            ? 'grid-cols-[repeat(auto-fill,minmax(170px,210px))] justify-between gap-x-6'
            : 'grid-cols-4 max-phone:grid-cols-2 max-narrow:grid-cols-2'
        "
      >
        <div v-for="i in shelf" :key="i.id" class="grid min-w-0 gap-2">
          <UiCover :item="i" size="l" class="w-full!" />
          <UiProgress :value="fracOf(i)" />
          <span class="num flex justify-between gap-2 text-sm text-faint whitespace-nowrap">
            <span class="min-w-0 truncate">
              <template v-if="i.total"
                >{{ fInt(i.progress) }} / {{ fInt(i.total) }}
                {{ MEDIA_TYPES[i.type].unit }}</template
              >
              <template v-else>—</template>
            </span>
          </span>
        </div>
      </div>
      <UiEmpty v-else> На момент ссылки ничего не читалось и не игралось — всё завершено. </UiEmpty>
    </UiPanel>

    <UiPanel title="Завершено по неделям" :meta="weeklyMeta">
      <UiBins
        :labels="weekly.labels"
        :values="weekly.values"
        :highlight="weeklyHighlight"
        :format="fInt"
        class="grid-cols-5 max-narrow:grid-cols-5"
      />
    </UiPanel>

    <UiPanel title="Вся полка" :meta="`${fInt(list.length)} позиций`">
      <div class="overflow-x-auto">
        <table class="num w-full border-collapse">
          <thead class="max-phone:hidden">
            <tr>
              <th
                aria-label="Обложка"
                class="px-2 pb-2 text-left text-xs font-normal whitespace-nowrap text-faint"
              ></th>
              <th class="px-2 pb-2 text-left text-xs font-normal whitespace-nowrap text-faint">
                Название
              </th>
              <th class="px-2 pb-2 text-left text-xs font-normal whitespace-nowrap text-faint">
                Статус
              </th>
              <th class="px-2 pb-2 text-right text-xs font-normal whitespace-nowrap text-faint">
                Прогресс
              </th>
              <th class="px-2 pb-2 text-right text-xs font-normal whitespace-nowrap text-faint">
                Оценка
              </th>
            </tr>
          </thead>
          <tbody>
            <!-- Снимок — только чтение, курсор default (как в демо) -->
            <tr
              v-for="i in rows"
              :key="i.id"
              class="cursor-default transition-colors hover:bg-raised max-phone:grid max-phone:grid-cols-[48px_minmax(0,1fr)_auto_auto] max-phone:grid-rows-[auto_auto] max-phone:gap-x-2.5 max-phone:gap-y-1 max-phone:px-1 max-phone:py-2.5 max-phone:h-auto max-phone:border-t max-phone:border-rule max-phone:first:border-t-0"
            >
              <td
                class="border-t border-rule px-2 py-2 align-middle max-phone:border-t-0 max-phone:p-0 max-phone:[grid-area:1/1/span_2/1]"
              >
                <UiCover :item="i" size="s" />
              </td>
              <td
                class="border-t border-rule px-2 py-2 align-middle max-phone:border-t-0 max-phone:p-0 max-phone:[grid-area:1/2]"
              >
                <span class="grid min-w-0 gap-px">
                  <b class="truncate font-medium">{{ i.title }}</b>
                  <span class="truncate text-xs text-faint">{{
                    i.year ? `${i.creator} · ${i.year}` : i.creator
                  }}</span>
                </span>
              </td>
              <td
                class="border-t border-rule px-2 py-2 align-middle max-phone:border-t-0 max-phone:p-0 max-phone:[grid-area:2/2] max-phone:justify-self-start"
              >
                <UiPill :status="i.status" />
              </td>
              <td
                class="border-t border-rule px-2 py-2 align-middle max-phone:border-t-0 max-phone:p-0 max-phone:[grid-area:2/3/3/5]"
              >
                <div
                  class="grid min-w-[130px] gap-1 justify-items-end content-center max-phone:min-w-0 max-phone:justify-items-start"
                >
                  <span
                    v-if="i.total"
                    class="flex justify-end gap-[3px] whitespace-nowrap max-phone:justify-start"
                  >
                    {{ fInt(i.progress) }}
                    <small class="font-normal text-faint"
                      >/ {{ fInt(i.total) }} {{ MEDIA_TYPES[i.type].unit }}</small
                    >
                  </span>
                  <span v-else class="flex justify-end max-phone:justify-start">—</span>
                  <UiProgress v-if="pctOf(i) != null" :value="fracOf(i)" thin />
                </div>
              </td>
              <td
                class="border-t border-rule px-2 py-2 text-right align-middle max-phone:border-t-0 max-phone:p-0 max-phone:[grid-area:1/3]"
              >
                <span
                  v-if="i.rating"
                  class="font-medium"
                  :class="i.rating === 5 ? 'text-amber' : undefined"
                >
                  {{ i.rating }}<small class="font-normal text-faint"> / 5</small>
                </span>
                <span v-else class="max-phone:hidden">—</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </UiPanel>
  </div>
</template>
