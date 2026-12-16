<script setup lang="ts">
/** KPI-лента: одна разделённая панель из ячеек «подпись над числом». */
</script>

<template>
  <div
    class="grid auto-cols-fr grid-flow-col overflow-hidden rounded-card border border-line bg-surface max-phone:grid-flow-row max-phone:grid-cols-2 max-phone:[&>*:nth-child(n+3)]:border-t max-phone:[&>*:nth-child(2n)]:border-l max-phone:[&>*]:border-l-0"
  >
    <slot />
  </div>
</template>
