<script setup lang="ts">
/** Полка друга — порт viewFriend + pubBody из демо app.js (строки 938–945, 1082–1135):
 *  KPI-лента, «Сейчас на полке», «Завершено по неделям» и таблица «Вся полка».
 *  Агрегаты — statsAll/weeklyBins из @/modules/Library; данные — useFriend(id). */
import { computed } from "vue";

import { MEDIA_TYPES, STATUS_ORDER } from "@/common/constants/media";
import { ROUTES } from "@/common/constants/routes";
import { fInt } from "@/common/utilities/format";
import { doingOf, formatAvg, statsAll, weeklyBins } from "@/modules/Library";
import {
  UiBins,
  UiCover,
  UiEmpty,
  UiIcon,
  UiKpi,
  UiKpiStrip,
  UiPanel,
  UiPill,
  UiProgress,
} from "@/modules/Ui";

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

/** Доля прогресса ячейки полки (0..1 для UiProgress) */
function progressOf(i: MediaItem): number {
  return i.total ? i.progress / i.total : 0;
}
</script>

<template>
  <div class="grid min-w-0 gap-3.5">
    <RouterLink
      class="mb-2.5 inline-flex items-center gap-1.5 text-sm text-soft hover:text-ink"
      :to="{ name: ROUTES.FRIENDS }"
    >
      <UiIcon name="back" />Друзья
    </RouterLink>

    <!-- не найден (404) или ошибка сети — как в демо viewFriend -->
    <UiEmpty v-if="isError">Пользователь не найден — возможно, удалил аккаунт.</UiEmpty>

    <!-- первый прогрев кэша -->
    <UiEmpty v-else-if="isPending">Загрузка…</UiEmpty>

    <template v-else-if="friend">
      <div
        class="mb-5 flex items-end justify-between gap-4 max-phone:flex-wrap max-phone:items-start"
      >
        <div>
          <h1 class="text-title font-semibold tracking-[-0.01em]">{{ friend.name }}</h1>
          <p class="mt-1 text-soft">Полка друга · {{ fInt(items.length) }} позиций</p>
        </div>
      </div>

      <!-- KPI-лента -->
      <UiKpiStrip>
        <UiKpi label="В работе" :cap="`из ${fInt(stats.counts.all)} позиций`">
          {{ fInt(stats.doing) }}
        </UiKpi>
        <UiKpi label="Завершено за год" cap="с 1 января 2026">{{ fInt(stats.doneYear) }}</UiKpi>
        <UiKpi label="Запланировано" cap="ждут очереди">{{ fInt(stats.todo) }}</UiKpi>
        <UiKpi label="Средняя оценка" cap="у завершённых из 5">
          {{ formatAvg(stats.avgRating) }}
        </UiKpi>
      </UiKpiStrip>

      <!-- Сейчас на полке -->
      <UiPanel title="Сейчас на полке" :meta="`${fInt(stats.doing)} в работе`">
        <div v-if="shelfDoing.length" class="grid grid-cols-4 gap-3.5 max-phone:grid-cols-2">
          <div v-for="i in shelfDoing" :key="i.id" class="grid min-w-0 gap-2">
            <UiCover :item="i" size="l" class="w-full!" />
            <UiProgress :value="progressOf(i)" />
            <span class="num flex justify-between gap-2 text-sm whitespace-nowrap text-faint">
              <span v-if="i.total" class="min-w-0 truncate">
                {{ fInt(i.progress) }} / {{ fInt(i.total) }} {{ MEDIA_TYPES[i.type].unit }}
              </span>
              <span v-else class="min-w-0 truncate">—</span>
            </span>
          </div>
        </div>
        <UiEmpty v-else>Сейчас ничего не читается и не играется — всё завершено.</UiEmpty>
      </UiPanel>

      <!-- Завершено по неделям -->
      <UiPanel title="Завершено по неделям" meta="10 недель">
        <UiBins
          :labels="weekly.labels"
          :values="weekly.values"
          :highlight="highlight"
          :format="fInt"
          class="grid-cols-5 max-narrow:grid-cols-5"
        />
      </UiPanel>

      <!-- Вся полка -->
      <UiPanel title="Вся полка" :meta="`${fInt(items.length)} позиций`">
        <div class="overflow-x-auto">
          <table class="num w-full border-collapse max-phone:block">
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
                  <span>Прогресс</span>
                </th>
                <th class="px-2 pb-2 text-right text-xs font-normal whitespace-nowrap text-faint">
                  <span>Оценка</span>
                </th>
              </tr>
            </thead>
            <tbody class="max-phone:block">
              <tr
                v-for="i in shelfRows"
                :key="i.id"
                class="cursor-default transition-colors hover:bg-raised max-phone:grid max-phone:grid-cols-[48px_minmax(0,1fr)_auto_auto] max-phone:grid-rows-[auto_auto] max-phone:gap-x-2.5 max-phone:gap-y-1 max-phone:px-1 max-phone:py-2.5 max-phone:h-auto max-phone:[&:not(:first-child)]:border-t max-phone:[&:not(:first-child)]:border-rule"
              >
                <td
                  class="border-t border-rule px-2 py-2 align-middle max-phone:block max-phone:border-t-0 max-phone:p-0 max-phone:[grid-area:1/1/span_2/1]"
                >
                  <UiCover :item="i" size="s" />
                </td>
                <td
                  class="border-t border-rule px-2 py-2 align-middle max-phone:block max-phone:border-t-0 max-phone:p-0 max-phone:[grid-area:1/2]"
                >
                  <span class="grid min-w-0 gap-px">
                    <b class="truncate font-medium">{{ i.title }}</b>
                    <span class="truncate text-xs text-faint">
                      {{ i.creator }}{{ i.year ? ` · ${i.year}` : "" }}
                    </span>
                  </span>
                </td>
                <td
                  class="border-t border-rule px-2 py-2 align-middle max-phone:block max-phone:border-t-0 max-phone:p-0 max-phone:[grid-area:2/2] max-phone:justify-self-start"
                >
                  <UiPill :status="i.status" />
                </td>
                <td
                  class="border-t border-rule px-2 py-2 align-middle max-phone:block max-phone:border-t-0 max-phone:p-0 max-phone:[grid-area:2/3/3/5]"
                >
                  <span
                    class="grid min-w-[130px] justify-items-end gap-1 content-center max-phone:min-w-0 max-phone:justify-items-start"
                  >
                    <span
                      class="flex justify-end gap-[3px] whitespace-nowrap max-phone:justify-start"
                    >
                      <template v-if="i.total">
                        {{ fInt(i.progress) }}
                        <small class="font-normal text-faint"
                          >/ {{ fInt(i.total) }} {{ MEDIA_TYPES[i.type].unit }}</small
                        >
                      </template>
                      <template v-else>—</template>
                    </span>
                    <UiProgress v-if="i.total" :value="progressOf(i)" thin />
                  </span>
                </td>
                <td
                  class="border-t border-rule px-2 py-2 text-right align-middle max-phone:block max-phone:border-t-0 max-phone:p-0 max-phone:[grid-area:1/3] max-phone:text-right"
                >
                  <span v-if="i.rating">
                    {{ i.rating }}<small class="font-normal text-faint"> / 5</small>
                  </span>
                  <span v-else class="text-faint max-phone:hidden">—</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </UiPanel>
    </template>
  </div>
</template>
