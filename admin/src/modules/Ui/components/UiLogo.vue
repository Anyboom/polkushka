<script setup lang="ts">
/** UiLogo — фирменный знак «Полкушки» (полка с янтарным корешком).
 *  Размер — 1em от шрифта: классом снаружи (class="text-2xl"). */
</script>

<template>
  <span class="inline-grid [&>svg]:size-[1em]" aria-hidden="true">
    <svg viewBox="0 0 24 24" fill="none">
      <path d="M4 19h16" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
      <rect x="5" y="6" width="3.4" height="13" rx="1" fill="var(--accent)" />
      <rect x="9.8" y="9" width="3.4" height="10" rx="1" fill="currentColor" opacity=".55" />
      <rect x="14.6" y="4.5" width="3.4" height="14.5" rx="1" fill="currentColor" />
    </svg>
  </span>
</template>
