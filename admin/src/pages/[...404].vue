<script setup lang="ts">
import { UiEmpty, UiIcon } from "@/modules/Ui";
</script>

<template>
  <main>
    <RouterLink
      to="/library"
      class="mb-2.5 inline-flex items-center gap-1.5 text-sm text-soft hover:text-ink"
    >
      <UiIcon name="back" />Библиотека
    </RouterLink>
    <UiEmpty>Такой страницы нет — проверьте адрес или вернитесь на обзор.</UiEmpty>
  </main>
</template>
