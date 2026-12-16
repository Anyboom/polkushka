<script setup lang="ts">
import { useTheme } from "@/modules/Theme";
import { UiIcon } from "@/modules/Ui";

const { theme, toggle } = useTheme();
</script>

<template>
  <div class="pub-page">
    <slot />
  </div>
  <button class="icon-btn pub-theme" aria-label="Сменить тему" title="Сменить тему" @click="toggle">
    <UiIcon :name="theme === 'dark' ? 'sun' : 'moon'" />
  </button>
</template>
