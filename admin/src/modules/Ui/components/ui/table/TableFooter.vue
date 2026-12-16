<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { cn } from "cn";

const props = defineProps<{
  class?: HTMLAttributes["class"];
}>();
</script>

<template>
  <tfoot data-slot="table-footer" :class="cn(props.class)">
    <slot />
  </tfoot>
</template>
