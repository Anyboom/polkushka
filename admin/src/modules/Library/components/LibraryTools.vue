<script setup lang="ts">
/** Инструменты библиотеки: поиск (q через v-model наверх), статусы,
 *  Экспорт/Импорт JSON. Экспорт — текущий список из кэша; импорт —
 *  FileReader + POST каждого элемента (как в демо, но через API). */
import { UiIcon } from "@/modules/Ui";

import { isExportPayload } from "../api/libraryApi";
import { useImportItems, useItems } from "../composables/useLibrary";

defineProps<{
  q: string;
}>();

const emit = defineEmits<{
  (e: "update:q", value: string): void;
}>();

const importItems = useImportItems();
const itemsQuery = useItems();

/** Экспорт: Blob polkushka-export.json — как в демо exportJson */
function exportJson() {
  const blob = new Blob([JSON.stringify(itemsQuery.data.value ?? [], null, 2)], {
    type: "application/json",
  });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "polkushka-export.json";
  a.click();
  URL.revokeObjectURL(a.href);
}

/** Импорт: файл → JSON-массив → POST каждого элемента; ошибка разбора — alert */
function onFileChange(e: Event) {
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data: unknown = JSON.parse(String(reader.result));
      if (!isExportPayload(data)) throw new Error("bad payload");
      importItems.mutate(data);
    } catch {
      alert("Файл не похож на экспорт Полкушки");
    }
  };
  reader.readAsText(file);
  input.value = "";
}
</script>

<template>
  <div class="lib-tools">
    <label class="search">
      <UiIcon name="search" />
      <input
        type="search"
        placeholder="Название, автор, жанр…"
        aria-label="Поиск в библиотеке"
        :value="q"
        @input="emit('update:q', ($event.target as HTMLInputElement).value)"
      />
    </label>
    <slot />
    <span class="spacer"></span>
    <button type="button" class="btn ghost" @click="exportJson">Экспорт</button>
    <label class="btn ghost" style="cursor: pointer">
      Импорт
      <input type="file" accept="application/json" hidden @change="onFileChange" />
    </label>
  </div>
</template>
