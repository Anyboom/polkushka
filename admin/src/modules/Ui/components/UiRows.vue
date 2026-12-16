<script setup lang="ts">
/** Список строк: разделитель — линия rule между строками. */
</script>

<template>
  <div class="grid [&>*+*]:border-t [&>*+*]:border-rule">
    <slot />
  </div>
</template>
