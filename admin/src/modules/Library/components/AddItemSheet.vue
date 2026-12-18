<script setup lang="ts">
/** Шит «Добавить на полку» (drawer справа) — порт addDialog из демо. Форма на
 *  Formisch (valibot-схема AddItemSchema): валидация, типизированный submit,
 *  сброс при открытии. Label автора и единица объёма подстраиваются под тип. */
import { Field, Form, getInput, reset, useForm } from "@formisch/vue";
import { computed, watch } from "vue";
import { useRouter } from "vue-router";
import * as v from "valibot";

import {
  ITEM_STATUS,
  ITEM_STATUS_KEYS,
  MEDIA_TYPES,
  MEDIA_TYPE_KEYS,
} from "@/common/constants/media";
import { ROUTES } from "@/common/constants/routes";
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
  SheetFooter,
  SheetTitle,
} from "@/modules/Ui";

import { useCreateItem } from "../composables/useLibrary";
import type { ItemStatus } from "@/common/types/media";
import type { MediaType } from "@/common/types/media";

const open = defineModel<boolean>("open", { default: false });

const router = useRouter();
const createItem = useCreateItem();

/** Схема формы: строки-черновики полей year/total, разбор в submit.
 *  Порядок полей = порядок фокуса при ошибках отправки. */
const AddItemSchema = v.object({
  type: v.picklist(MEDIA_TYPE_KEYS as unknown as ["book", "series", "film", "game"]),
  title: v.pipe(v.string(), v.trim(), v.nonEmpty("Введите название")),
  creator: v.pipe(v.string(), v.trim(), v.maxLength(120, "Слишком длинно")),
  year: v.pipe(v.string(), v.regex(/^\d{0,4}$/, "Год — только цифры")),
  genre: v.pipe(v.string(), v.trim(), v.maxLength(60, "Слишком длинно")),
  total: v.pipe(v.string(), v.regex(/^\d{0,7}$/, "Объём — только цифры")),
  status: v.picklist(ITEM_STATUS_KEYS as unknown as ["todo", "doing", "paused", "done", "dropped"]),
});

type AddItemOutput = v.InferOutput<typeof AddItemSchema>;

const form = useForm({ schema: AddItemSchema });

/** Выбранный тип — реактивное чтение значения поля из хранилища формы. */
const type = computed<MediaType>(() => getInput(form, { path: ["type"] }) ?? "book");

const creatorLabel = computed(() => MEDIA_TYPES[type.value].creator);
const totalUnit = computed(() => MEDIA_TYPES[type.value].unit);

const typeLabel = (t: MediaType): string => MEDIA_TYPES[t].one;

/** При открытии форма сбрасывается к пустому черновику */
watch(open, (isOpen) => {
  if (isOpen) reset(form);
});

async function submit(output: AddItemOutput): Promise<void> {
  await createItem.mutateAsync({
    type: output.type,
    title: output.title,
    creator: output.creator,
    year: output.year ? Number.parseInt(output.year, 10) : null,
    genre: output.genre,
    total: output.total ? Number.parseInt(output.total, 10) : 0,
    status: output.status as ItemStatus,
  });
  open.value = false;
  await router.push({ name: ROUTES.LIBRARY });
}
</script>

<template>
  <Sheet v-model:open="open">
    <SheetContent class="overflow-y-auto p-6 sm:max-w-md">
      <SheetTitle>Добавить на полку</SheetTitle>
      <SheetDescription class="sr-only">Новая позиция библиотеки</SheetDescription>

      <Form :of="form" class="mt-4 grid gap-3.5" @submit="submit">
        <div class="grid gap-2">
          <label for="f-type" class="font-medium text-sm">Тип</label>
          <Field :of="form" :path="['type']" v-slot="field">
            <Select
              :model-value="field.input"
              @update:model-value="(val: unknown) => (field.input = val as MediaType)"
            >
              <SelectTrigger id="f-type" class="w-full">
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
              :autofocus="field.props.autofocus"
              placeholder="Например: Гравити Фолз"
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
              <label :for="field.props.name" class="font-medium text-sm">{{ creatorLabel }}</label>
              <Input
                v-model="field.input"
                :name="field.props.name"
                placeholder="—"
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
                placeholder="2026"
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
                placeholder="фантастика"
                @focus="field.props.onFocus"
                @blur="field.props.onBlur"
              />
            </div>
          </Field>

          <Field :of="form" :path="['total']" v-slot="field">
            <div class="grid gap-2">
              <label for="f-total" class="font-medium text-sm"
                >Всего <small class="font-normal text-faint">{{ totalUnit }}</small></label
              >
              <Input
                v-model="field.input"
                :name="field.props.name"
                inputmode="numeric"
                placeholder="не знаю"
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

        <div class="grid gap-2">
          <label for="f-status" class="font-medium text-sm">Статус</label>
          <Field :of="form" :path="['status']" v-slot="field">
            <Select
              :model-value="field.input"
              @update:model-value="(val: unknown) => (field.input = val as ItemStatus)"
            >
              <SelectTrigger id="f-status" class="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="s in ITEM_STATUS_KEYS" :key="s" :value="s">
                  {{ ITEM_STATUS[s].label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </Field>
        </div>

        <SheetFooter class="mt-1">
          <Button type="button" variant="ghost" @click="open = false">Отмена</Button>
          <Button type="submit" :disabled="form.isSubmitting">Добавить</Button>
        </SheetFooter>
      </Form>
    </SheetContent>
  </Sheet>
</template>
