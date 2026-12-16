<script setup lang="ts">
/** Страница «Полка друга»: id из роута → FriendShelf. */
import { computed } from "vue";
import { useRoute } from "vue-router";

import FriendShelf from "../components/FriendShelf.vue";

const route = useRoute();

const id = computed(() => String(route.params.id ?? ""));
</script>

<template>
  <FriendShelf :id="id" />
</template>
