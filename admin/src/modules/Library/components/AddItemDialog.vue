<script setup lang="ts">
/** Диалог «Добавить на полку» — порт addDialog из демо.
 *  Label автора и единица объёма подстраиваются под выбранный тип. */
import { computed, reactive, ref, watch } from "vue";
import { useRouter } from "vue-router";
import {
  ITEM_STATUS,
  ITEM_STATUS_KEYS,
  MEDIA_TYPES,
  MEDIA_TYPE_KEYS,
} from "@/common/constants/media";
import { ROUTES } from "@/common/constants/routes";
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/modules/Ui";

import { useCreateItem } from "../composables/useLibrary";
import type { ItemStatus } from "@/common/types/media";
import type { MediaType } from "@/common/types/media";

const open = defineModel<boolean>("open", { default: false });

const router = useRouter();
const createItem = useCreateItem();

const form = reactive({
  type: "book" as MediaType,
  title: "",
  creator: "",
  year: "",
  genre: "",
  total: "",
  status: "todo" as ItemStatus,
});

const submitting = ref(false);

const creatorLabel = computed(() => MEDIA_TYPES[form.type].creator);
const totalUnit = computed(() => MEDIA_TYPES[form.type].unit);

/** При открытии форма сбрасывается */
watch(open, (isOpen) => {
  if (!isOpen) return;
  Object.assign(form, {
    type: "book",
    title: "",
    creator: "",
    year: "",
    genre: "",
    total: "",
    status: "todo",
  });
});

async function submit() {
  if (!form.title.trim() || submitting.value) return;
  submitting.value = true;
  try {
    await createItem.mutateAsync({
      type: form.type,
      title: form.title.trim(),
      creator: form.creator.trim(),
      year: Number.parseInt(form.year, 10) || null,
      genre: form.genre.trim(),
      total: Number.parseInt(form.total, 10) || 0,
      status: form.status,
    });
    open.value = false;
    await router.push({ name: ROUTES.LIBRARY });
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent class="p-0 sm:max-w-md">
      <form class="grid gap-3.5 p-6" @submit.prevent="submit">
        <DialogTitle>Добавить на полку</DialogTitle>
        <DialogDescription class="sr-only">Новая позиция библиотеки</DialogDescription>

        <div class="grid gap-2">
          <label for="f-type" class="font-medium text-sm">Тип</label>
          <Select
            :model-value="form.type"
            @update:model-value="(v: unknown) => (form.type = v as MediaType)"
          >
            <SelectTrigger id="f-type">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem v-for="t in MEDIA_TYPE_KEYS" :key="t" :value="t">
                {{ MEDIA_TYPES[t].one }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div class="grid gap-2">
          <label for="f-title" class="font-medium text-sm">Название</label>
          <Input
            id="f-title"
            :model-value="form.title"
            required
            placeholder="Например: Гравити Фолз"
            @update:model-value="(v: unknown) => (form.title = String(v))"
          />
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div class="grid gap-2">
            <label for="f-creator" class="font-medium text-sm">{{ creatorLabel }}</label>
            <Input
              id="f-creator"
              :model-value="form.creator"
              placeholder="—"
              @update:model-value="(v: unknown) => (form.creator = String(v))"
            />
          </div>
          <div class="grid gap-2">
            <label for="f-year" class="font-medium text-sm">Год</label>
            <Input
              id="f-year"
              :model-value="form.year"
              inputmode="numeric"
              placeholder="2026"
              @update:model-value="(v: unknown) => (form.year = String(v))"
            />
          </div>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div class="grid gap-2">
            <label for="f-genre" class="font-medium text-sm">Жанр</label>
            <Input
              id="f-genre"
              :model-value="form.genre"
              placeholder="фантастика"
              @update:model-value="(v: unknown) => (form.genre = String(v))"
            />
          </div>
          <div class="grid gap-2">
            <label for="f-total" class="font-medium text-sm"
              >Всего <small class="font-normal text-faint">{{ totalUnit }}</small></label
            >
            <Input
              id="f-total"
              :model-value="form.total"
              inputmode="numeric"
              placeholder="не знаю"
              @update:model-value="(v: unknown) => (form.total = String(v))"
            />
          </div>
        </div>

        <div class="grid gap-2">
          <label for="f-status" class="font-medium text-sm">Статус</label>
          <Select
            :model-value="form.status"
            @update:model-value="(v: unknown) => (form.status = v as ItemStatus)"
          >
            <SelectTrigger id="f-status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem v-for="s in ITEM_STATUS_KEYS" :key="s" :value="s">
                {{ ITEM_STATUS[s].label }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <DialogFooter class="mt-1">
          <Button type="button" variant="ghost" @click="open = false">Отмена</Button>
          <Button type="submit" :disabled="submitting">Добавить</Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>
