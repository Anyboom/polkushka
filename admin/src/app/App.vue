<script setup lang="ts">
import { computed } from "vue";
import { useRoute } from "vue-router";

import AppShell from "./layouts/AppShell.vue";
import GuestLayout from "./layouts/GuestLayout.vue";

const route = useRoute();
const layout = computed(() => route.meta.layout ?? "shell");
</script>

<template>
  <GuestLayout v-if="layout === 'guest'">
    <RouterView />
  </GuestLayout>
  <AppShell v-else>
    <RouterView />
  </AppShell>
</template>
