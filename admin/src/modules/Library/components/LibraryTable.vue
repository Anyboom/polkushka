<script setup lang="ts">
/** Таблица библиотеки — порт table.lib из демо (viewLibrary). На мобиле
 *  polka.css сам превращает её в список — дублировать эту разметку не нужно. */
import type { MediaItem } from "@/common/types/media";
import { ITEM_STATUS, MEDIA_TYPES } from "@/common/constants/media";
import { fInt, shortDate } from "@/common/utilities/format";
import { UiCover } from "@/modules/Ui";

import type { LibrarySort } from "../types/library.types";

const props = defineProps<{
  items: MediaItem[];
  sort: LibrarySort;
}>();

const emit = defineEmits<{
  (e: "open", id: string): void;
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

/** Прогресс в процентах; null — размер неизвестен (колонка «na») */
function pctOf(i: MediaItem): number | null {
  return i.total ? Math.round((i.progress / i.total) * 100) : null;
}
</script>

<template>
  <div class="table-wrap">
    <table class="lib">
      <thead>
        <tr>
          <th aria-label="Обложка"></th>
          <th :aria-sort="ariaSort('title')">
            <button type="button" @click="emit('sort', 'title')">
              Название{{ arrow("title") }}
            </button>
          </th>
          <th>Статус</th>
          <th class="num" :aria-sort="ariaSort('progress')">
            <button type="button" @click="emit('sort', 'progress')">
              Прогресс{{ arrow("progress") }}
            </button>
          </th>
          <th class="num" :aria-sort="ariaSort('rating')">
            <button type="button" @click="emit('sort', 'rating')">
              Оценка{{ arrow("rating") }}
            </button>
          </th>
          <th class="num" :aria-sort="ariaSort('added')">
            <button type="button" @click="emit('sort', 'added')">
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
          @click="emit('open', i.id)"
          @keydown.enter.prevent="emit('open', i.id)"
          @keydown.space.prevent="emit('open', i.id)"
        >
          <td class="c-cover"><UiCover :item="i" size="s" /></td>
          <td class="c-name">
            <span class="who">
              <b>{{ i.title }}</b>
              <span>{{ i.creator }} · {{ i.year || "" }}</span>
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
              ><i :style="{ width: pctOf(i) + '%' }"
            /></span>
          </td>
          <td class="c-rating num">
            <span
              v-if="i.rating"
              class="num"
              :style="{ fontWeight: 500, color: i.rating === 5 ? 'var(--accent)' : 'inherit' }"
            >
              {{ i.rating }}<small style="color: var(--faint)"> / 5</small>
            </span>
            <span v-else class="na">—</span>
          </td>
          <td class="c-added num" style="color: var(--faint); font-size: var(--fs-small)">
            {{ shortDate(i.added) }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
