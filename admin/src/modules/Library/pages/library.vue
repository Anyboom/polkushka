<script setup lang="ts">
/** Страница «Библиотека» — тонкая композиция: карточки-фильтры, инструменты,
 *  таблица. Фильтры type/status — из Pinia-стора, q — в роуте (?q=),
 *  серверные данные — только из кэша TanStack Query. */
import { computed, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { MEDIA_TYPES, ITEM_STATUS } from "@/common/constants/media";
import { ROUTES } from "@/common/constants/routes";
import { fInt } from "@/common/utilities/format";
import { Button, UiIcon } from "@/modules/Ui";

import CountCards from "../components/CountCards.vue";
import LibraryTable from "../components/LibraryTable.vue";
import LibraryTools from "../components/LibraryTools.vue";
import StatusSegmented from "../components/StatusSegmented.vue";
import AddItemDialog from "../components/AddItemDialog.vue";
import { useFilteredItems, useItems } from "../composables/useLibrary";
import { useMediaStats } from "../composables/useMediaStats";
import { useLibraryStore } from "../store/libraryStore";
import { SORT_LABELS } from "../types/library.types";
import type { LibrarySort } from "../types/library.types";

const route = useRoute();
const router = useRouter();
const store = useLibraryStore();

const itemsQuery = useItems();
const items = computed(() => itemsQuery.data.value ?? []);
const { stats } = useMediaStats(items);

/** q живёт в роуте: input ↔ route.query.q (и топбар синхронизируется тем же параметром) */
const q = computed(() => (typeof route.query.q === "string" ? route.query.q : ""));
function setQ(next: string) {
  void router.replace({ query: { ...route.query, q: next || undefined } });
}

const filtered = useFilteredItems(
  items,
  computed(() => ({ type: store.type, status: store.status })),
  computed(() => store.sort),
  q,
);

const addOpen = ref(false);

function openItem(id: string) {
  void router.push({ name: ROUTES.ITEM, params: { id } });
}

function onSort(key: LibrarySort["key"]) {
  store.toggleSort(key);
}

function resetFilters() {
  store.reset();
  setQ("");
}

const panelTitle = computed(() => {
  const typeTitle = store.type === "all" ? "Все типы" : MEDIA_TYPES[store.type].many;
  return store.status !== "all"
    ? `${typeTitle} · ${ITEM_STATUS[store.status].label.toLowerCase()}`
    : typeTitle;
});

const sortLine = computed(() => SORT_LABELS[store.sort.key]);
</script>

<template>
  <div class="title-row">
    <div>
      <h1>Библиотека</h1>
      <p class="sub">Книги, сериалы, фильмы и игры на одной полке</p>
    </div>
    <Button @click="addOpen = true"><UiIcon name="plus" />Добавить</Button>
  </div>

  <CountCards :counts="stats.counts" :type="store.type" @select="store.setType" />

  <LibraryTools :q="q" @update:q="setQ">
    <StatusSegmented
      :status="store.status"
      :all-count="stats.counts.all"
      :status-counts="stats.statusCounts"
      @select="store.setStatus"
    />
  </LibraryTools>

  <section class="panel">
    <header>
      <h2>{{ panelTitle }}</h2>
      <span class="meta num"
        >показано {{ fInt(filtered.length) }} из {{ fInt(stats.counts.all) }}</span
      >
    </header>
    <LibraryTable
      v-if="filtered.length"
      :items="filtered"
      :sort="store.sort"
      @open="openItem"
      @sort="onSort"
    />
    <div v-if="filtered.length" class="total-line">
      Сортировка: {{ sortLine }} · нажмите на заголовок колонки, чтобы изменить
    </div>
    <div v-if="!filtered.length" class="empty">
      Под фильтры ничего не попало.
      <button type="button" class="card-link" @click="resetFilters">Сбросить фильтры</button>
    </div>
  </section>

  <AddItemDialog v-model:open="addOpen" />
</template>
