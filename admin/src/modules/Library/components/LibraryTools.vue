<script setup lang="ts">
/** Инструменты библиотеки: поиск (q через v-model наверх), тумблер «только
 *  избранное», статусы (slot), Экспорт/Импорт JSON. Экспорт — текущий список
 *  из кэша; импорт — FileReader + POST каждого элемента (как в демо, но через
 *  API). Синхронизацию q с route.query.q (и топбаром) держит страница. */
import { Button, UiIcon, UiIconBtn, UiSearch } from "@/modules/Ui";

import { isExportPayload } from "../api/libraryApi";
import { useImportItems, useItems } from "../composables/useLibrary";

defineProps<{
  q: string;
  /** Только избранные (звёздочка в тулбаре) */
  favOnly: boolean;
}>();

const emit = defineEmits<{
  (e: "update:q", value: string): void;
  (e: "update:favOnly", value: boolean): void;
}>();

function onQ(value: string | number) {
  emit("update:q", String(value));
}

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
  <div class="my-4 flex flex-wrap items-center gap-2.5">
    <UiSearch
      :model-value="q"
      placeholder="Название, автор, жанр…"
      aria-label="Поиск в библиотеке"
      class="w-[min(360px,100%)] max-phone:w-full"
      @update:model-value="onQ"
    />
    <UiIconBtn
      :active="favOnly"
      :aria-pressed="favOnly"
      aria-label="Только избранное"
      title="Только избранное"
      @click="emit('update:favOnly', !favOnly)"
    >
      <UiIcon :name="favOnly ? 'starFill' : 'star'" />
    </UiIconBtn>
    <slot />
    <Button type="button" variant="ghost" class="ml-auto max-phone:hidden" @click="exportJson">
      Экспорт
    </Button>
    <label class="max-phone:hidden">
      <input type="file" accept="application/json" class="hidden" @change="onFileChange" />
      <Button variant="ghost" as="span" class="cursor-pointer">Импорт</Button>
    </label>
  </div>
</template>
