<script setup lang="ts">
import { useTheme } from "@/modules/Theme";
import { UiIcon, UiIconBtn } from "@/modules/Ui";

const { theme, toggle } = useTheme();
</script>

<template>
  <div
    class="mx-auto w-full max-w-[1148px] px-7 pt-14 pb-[88px] max-narrow:px-4 max-narrow:pt-6 max-narrow:pb-16"
  >
    <slot />
  </div>
  <UiIconBtn
    class="fixed top-5 right-5 z-10"
    aria-label="Сменить тему"
    title="Сменить тему"
    @click="toggle"
  >
    <UiIcon :name="theme === 'dark' ? 'sun' : 'moon'" />
  </UiIconBtn>
</template>
