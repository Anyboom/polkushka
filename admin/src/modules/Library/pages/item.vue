<script setup lang="ts">
/** Страница позиции: id из роута → ItemDetail. Позиция берётся из кэша
 *  TanStack Query (список уже прогрет; GET /items/:id на сервере нет). */
import { computed } from "vue";
import { useRoute } from "vue-router";

import ItemDetail from "../components/ItemDetail.vue";
import { useItem } from "../composables/useLibrary";

const route = useRoute();

const id = computed(() => String(route.params.id ?? ""));
const { data, isPending } = useItem(id);
</script>

<template>
  <ItemDetail :item="data ?? null" :loading="isPending" />
</template>
