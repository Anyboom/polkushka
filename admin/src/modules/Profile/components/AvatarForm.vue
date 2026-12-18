<script setup lang="ts">
/** Форма аватарки: выбор файла → квадрат-кадрирование 256×256 → data-URL
 *  (JPEG 0.85) → PATCH /me/avatar. «Убрать» сбрасывает на инициал (null). */
import { ref } from "vue";

import { useAvatar, useSession } from "@/modules/Session";
import { Button, UiAvatar } from "@/modules/Ui";

const { user } = useSession();
const avatar = useAvatar();

const error = ref("");
const fileInput = ref<HTMLInputElement | null>(null);

/** Приводим файл к квадрату 256×256 (кроп по центру) и жмём в JPEG */
function downscale(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      const size = 256;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("canvas недоступен"));
        return;
      }
      const side = Math.min(img.width, img.height);
      ctx.drawImage(
        img,
        (img.width - side) / 2,
        (img.height - side) / 2,
        side,
        side,
        0,
        0,
        size,
        size,
      );
      resolve(canvas.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("битое изображение"));
    };
    img.src = url;
  });
}

async function onPick(event: Event): Promise<void> {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = "";
  if (!file) return;
  if (!file.type.startsWith("image/")) {
    error.value = "Выберите изображение";
    return;
  }
  try {
    await avatar.mutateAsync(await downscale(file));
    error.value = "";
  } catch {
    error.value = "Не удалось обработать файл — попробуйте другой";
  }
}

async function onRemove(): Promise<void> {
  await avatar.mutateAsync(null);
  error.value = "";
}
</script>

<template>
  <div class="flex flex-wrap items-center gap-5">
    <UiAvatar :name="user?.name ?? ''" :src="user?.avatar" class="h-20 w-20 text-2xl" />

    <div class="grid flex-1 gap-2.5">
      <div class="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="secondary"
          :disabled="avatar.isPending.value"
          @click="fileInput?.click()"
        >
          {{ avatar.isPending.value ? "Загружаем…" : "Загрузить" }}
        </Button>
        <Button
          v-if="user?.avatar"
          type="button"
          variant="secondary"
          :disabled="avatar.isPending.value"
          @click="onRemove"
          >Убрать</Button
        >
      </div>
      <p class="text-xs text-faint">PNG или JPEG, кадрируется в квадрат 256×256</p>
      <p v-if="error" class="text-xs text-negative" role="alert">{{ error }}</p>
    </div>

    <input ref="fileInput" type="file" accept="image/*" class="sr-only" @change="onPick" />
  </div>
</template>
