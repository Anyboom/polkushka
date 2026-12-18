<script setup lang="ts">
/** Таблица библиотеки — порт table.lib из демо (viewLibrary). На мобиле
 *  строка превращается в сетку через grid-area классы, thead скрыт. */
import type { MediaItem } from "@/common/types/media";
import { MEDIA_TYPES } from "@/common/constants/media";
import { fInt, shortDate } from "@/common/utilities/format";
import { UiCover, UiIcon, UiIconBtn, UiPill, UiProgress } from "@/modules/Ui";

import type { LibrarySort } from "../types/library.types";

const props = defineProps<{
  items: MediaItem[];
  sort: LibrarySort;
}>();

const emit = defineEmits<{
  (e: "open", id: string): void;
  (e: "fav", id: string): void;
  (e: "sort", key: LibrarySort["key"]): void;
}>();

function ariaSort(key: LibrarySort["key"]): "ascending" | "descending" | undefined {
  if (props.sort.key !== key) return undefined;
  return props.sort.dir === 1 ? "ascending" : "descending";
}

function arrow(key: LibrarySort["key"]): string {
  if (props.sort.key !== key) return "";
  return props.sort.dir === 1 ? " ↑" : " ↓";
}

/** Активная сортировка подсвечивается на кнопке-заголовке */
function sortBtnClass(key: LibrarySort["key"]): string {
  return props.sort.key === key ? "text-ink font-medium" : "";
}

/** Общие классы ячейки: на мобиле строка-карточка — сбрасываем табличные отступы */
const TD = "border-t border-rule px-2 py-2 align-middle max-phone:border-t-0 max-phone:p-0";

/** Прогресс в долях (0..1) — размер известен */
function fracOf(i: MediaItem): number {
  return i.total ? i.progress / i.total : 0;
}
</script>

<template>
  <table class="num w-full border-collapse">
    <thead class="max-phone:hidden">
      <tr>
        <th aria-label="Обложка" class="px-2 pb-2"></th>
        <th
          :aria-sort="ariaSort('title')"
          class="px-2 pb-2 text-left text-xs font-normal text-faint whitespace-nowrap"
        >
          <button
            type="button"
            class="inline-flex cursor-pointer items-center gap-1 hover:text-ink"
            :class="sortBtnClass('title')"
            @click="emit('sort', 'title')"
          >
            Название{{ arrow("title") }}
          </button>
        </th>
        <th class="px-2 pb-2 text-left text-xs font-normal text-faint whitespace-nowrap">Статус</th>
        <th
          :aria-sort="ariaSort('progress')"
          class="px-2 pb-2 text-right text-xs font-normal text-faint whitespace-nowrap"
        >
          <button
            type="button"
            class="inline-flex cursor-pointer items-center gap-1 hover:text-ink"
            :class="sortBtnClass('progress')"
            @click="emit('sort', 'progress')"
          >
            Прогресс{{ arrow("progress") }}
          </button>
        </th>
        <th
          :aria-sort="ariaSort('rating')"
          class="px-2 pb-2 text-right text-xs font-normal text-faint whitespace-nowrap"
        >
          <button
            type="button"
            class="inline-flex cursor-pointer items-center gap-1 hover:text-ink"
            :class="sortBtnClass('rating')"
            @click="emit('sort', 'rating')"
          >
            Оценка{{ arrow("rating") }}
          </button>
        </th>
        <th
          :aria-sort="ariaSort('added')"
          class="px-2 pb-2 text-right text-xs font-normal text-faint whitespace-nowrap"
        >
          <button
            type="button"
            class="inline-flex cursor-pointer items-center gap-1 hover:text-ink"
            :class="sortBtnClass('added')"
            @click="emit('sort', 'added')"
          >
            Добавлено{{ arrow("added") }}
          </button>
        </th>
      </tr>
    </thead>
    <tbody>
      <tr
        v-for="i in items"
        :key="i.id"
        tabindex="0"
        class="cursor-pointer rounded-lg transition-colors hover:bg-raised focus-visible:-outline-offset-2 focus-visible:outline-2 focus-visible:outline-amber max-phone:grid max-phone:h-auto max-phone:grid-cols-[48px_minmax(0,1fr)_auto_auto] max-phone:grid-rows-[auto_auto] max-phone:gap-x-2.5 max-phone:gap-y-1 max-phone:px-1 max-phone:py-2.5 max-phone:border-t max-phone:border-rule max-phone:first:border-t-0"
        @click="emit('open', i.id)"
        @keydown.enter.prevent="emit('open', i.id)"
        @keydown.space.prevent="emit('open', i.id)"
      >
        <td :class="TD + ' max-phone:[grid-area:1/1/span_2/1]'">
          <UiCover :item="i" size="s" />
        </td>
        <td :class="TD + ' max-phone:[grid-area:1/2]'">
          <span class="flex min-w-0 items-center gap-2">
            <span class="grid min-w-0 gap-px">
              <b class="truncate font-medium">{{ i.title }}</b>
              <span class="truncate text-xs text-faint">{{ i.creator }} · {{ i.year || "" }}</span>
            </span>
            <UiIconBtn
              class="ml-auto h-7 w-7 flex-none border-0 p-0"
              :active="i.fav"
              :aria-pressed="i.fav"
              :aria-label="i.fav ? 'Убрать из избранного' : 'В избранное'"
              :title="i.fav ? 'Убрать из избранного' : 'В избранное'"
              @click.stop="emit('fav', i.id)"
              @keydown.stop
            >
              <UiIcon :name="i.fav ? 'starFill' : 'star'" />
            </UiIconBtn>
          </span>
        </td>
        <td :class="TD + ' max-phone:[grid-area:2/2] max-phone:justify-self-start'">
          <UiPill :status="i.status" />
        </td>
        <td
          :class="
            TD +
            ' grid min-w-[130px] content-center justify-items-end gap-1 text-right max-phone:[grid-area:2/3/3/5] max-phone:min-w-0 max-phone:justify-items-start'
          "
        >
          <template v-if="i.total">
            <span class="whitespace-nowrap">
              {{ fInt(i.progress) }}
              <small class="font-normal text-faint"
                >/ {{ fInt(i.total) }} {{ MEDIA_TYPES[i.type].unit }}</small
              >
            </span>
            <UiProgress :value="fracOf(i)" thin />
          </template>
          <span v-else class="text-faint max-phone:hidden">—</span>
        </td>
        <td :class="TD + ' text-right max-phone:[grid-area:1/3]'">
          <span
            v-if="i.rating"
            class="font-medium"
            :class="i.rating === 5 ? 'text-amber' : undefined"
          >
            {{ i.rating }}<small class="font-normal text-faint"> / 5</small>
          </span>
          <span v-else class="text-faint max-phone:hidden">—</span>
        </td>
        <td
          :class="TD + ' text-right text-sm text-faint whitespace-nowrap max-phone:[grid-area:1/4]'"
        >
          {{ shortDate(i.added) }}
        </td>
      </tr>
    </tbody>
  </table>
</template>
