<script setup lang="ts">
/** Шит «Редактирование позиции»: Formisch-форма карточки (тип, название,
 *  автор, год, жанр, объём) — PATCH /items/:id через useUpdateItem. */
import { Field, Form, reset, useForm } from "@formisch/vue";
import { watch } from "vue";
import * as v from "valibot";

import { MEDIA_TYPES, MEDIA_TYPE_KEYS } from "@/common/constants/media";
import {
  Button,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/modules/Ui";

import { useUpdateItem } from "../composables/useLibrary";
import type { MediaItem } from "@/common/types/media";
import type { ItemStatus } from "@/common/types/media";
import type { MediaType } from "@/common/types/media";

const open = defineModel<boolean>("open", { default: false });

const props = defineProps<{
  item: MediaItem;
}>();

const updateItem = useUpdateItem();

/** Схема карточки: строки-черновики year/total/notes, разбор в submit */
const EditSchema = v.object({
  type: v.picklist(MEDIA_TYPE_KEYS as unknown as ["book", "series", "film", "game"]),
  title: v.pipe(v.string(), v.trim(), v.nonEmpty("Введите название")),
  creator: v.pipe(v.string(), v.trim(), v.maxLength(120, "Слишком длинно")),
  year: v.pipe(v.string(), v.regex(/^\d{0,4}$/, "Год — только цифры")),
  genre: v.pipe(v.string(), v.trim(), v.maxLength(60, "Слишком длинно")),
  total: v.pipe(v.string(), v.regex(/^\d{0,7}$/, "Объём — только цифры")),
});

type EditOutput = v.InferOutput<typeof EditSchema>;

const toInput = (i: MediaItem) => ({
  type: i.type,
  title: i.title,
  creator: i.creator ?? "",
  year: i.year ? String(i.year) : "",
  genre: i.genre ?? "",
  total: i.total ? String(i.total) : "",
});

const form = useForm({ schema: EditSchema, initialInput: toInput(props.item) });

watch(
  () => [open.value, props.item.id] as const,
  ([isOpen]) => {
    if (isOpen) reset(form, { initialInput: toInput(props.item) });
  },
  { immediate: true },
);

const typeLabel = (t: MediaType): string => MEDIA_TYPES[t].one;

async function submit(output: EditOutput): Promise<void> {
  await updateItem.mutateAsync({
    id: props.item.id,
    dto: {
      type: output.type,
      title: output.title,
      creator: output.creator,
      year: output.year ? Number.parseInt(output.year, 10) : null,
      genre: output.genre,
      total: output.total ? Number.parseInt(output.total, 10) : 0,
    },
  });
  open.value = false;
}
</script>

<template>
  <Sheet v-model:open="open">
    <SheetContent class="overflow-y-auto p-6 sm:max-w-md">
      <SheetTitle>Редактирование</SheetTitle>
      <SheetDescription class="sr-only">Карточка позиции</SheetDescription>

      <Form :of="form" class="mt-4 grid gap-3.5" @submit="submit">
        <div class="grid gap-2">
          <label for="e-type" class="font-medium text-sm">Тип</label>
          <Field :of="form" :path="['type']" v-slot="field">
            <Select
              :model-value="field.input"
              @update:model-value="(val: unknown) => (field.input = val as MediaType)"
            >
              <SelectTrigger id="e-type" class="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="t in MEDIA_TYPE_KEYS" :key="t" :value="t">
                  {{ typeLabel(t) }}
                </SelectItem>
              </SelectContent>
            </Select>
          </Field>
        </div>

        <Field :of="form" :path="['title']" v-slot="field">
          <div class="grid gap-2">
            <label :for="field.props.name" class="font-medium text-sm">Название</label>
            <Input
              v-model="field.input"
              :name="field.props.name"
              @focus="field.props.onFocus"
              @blur="field.props.onBlur"
            />
            <p
              v-if="(field.isEdited || form.isSubmitted) && field.errors"
              class="text-xs text-negative"
              role="alert"
            >
              {{ field.errors[0] }}
            </p>
          </div>
        </Field>

        <div class="grid grid-cols-2 gap-3">
          <Field :of="form" :path="['creator']" v-slot="field">
            <div class="grid gap-2">
              <label :for="field.props.name" class="font-medium text-sm">{{
                MEDIA_TYPES[item.type].creator
              }}</label>
              <Input
                v-model="field.input"
                :name="field.props.name"
                @focus="field.props.onFocus"
                @blur="field.props.onBlur"
              />
            </div>
          </Field>

          <Field :of="form" :path="['year']" v-slot="field">
            <div class="grid gap-2">
              <label :for="field.props.name" class="font-medium text-sm">Год</label>
              <Input
                v-model="field.input"
                :name="field.props.name"
                inputmode="numeric"
                @focus="field.props.onFocus"
                @blur="field.props.onBlur"
              />
              <p
                v-if="(field.isEdited || form.isSubmitted) && field.errors"
                class="text-xs text-negative"
                role="alert"
              >
                {{ field.errors[0] }}
              </p>
            </div>
          </Field>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <Field :of="form" :path="['genre']" v-slot="field">
            <div class="grid gap-2">
              <label :for="field.props.name" class="font-medium text-sm">Жанр</label>
              <Input
                v-model="field.input"
                :name="field.props.name"
                @focus="field.props.onFocus"
                @blur="field.props.onBlur"
              />
            </div>
          </Field>

          <Field :of="form" :path="['total']" v-slot="field">
            <div class="grid gap-2">
              <label :for="field.props.name" class="font-medium text-sm">
                Всего
                <small class="font-normal text-faint">{{ MEDIA_TYPES[item.type].unit }}</small>
              </label>
              <Input
                v-model="field.input"
                :name="field.props.name"
                inputmode="numeric"
                @focus="field.props.onFocus"
                @blur="field.props.onBlur"
              />
              <p
                v-if="(field.isEdited || form.isSubmitted) && field.errors"
                class="text-xs text-negative"
                role="alert"
              >
                {{ field.errors[0] }}
              </p>
            </div>
          </Field>
        </div>

        <div class="mt-2 flex justify-end gap-2">
          <Button type="button" variant="ghost" @click="open = false">Отмена</Button>
          <Button type="submit" :disabled="updateItem.isPending.value">
            {{ updateItem.isPending.value ? "Сохраняем…" : "Сохранить" }}
          </Button>
        </div>
      </Form>
    </SheetContent>
  </Sheet>
</template>
