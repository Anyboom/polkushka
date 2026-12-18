<script setup lang="ts">
/** Шит «Цели года» (drawer справа): Formisch-форма на 4 числовых поля (по типам
 *  медиа), сохранение — PATCH /me/goals через useGoals. Открывается из панели целей. */
import { Field, Form, reset, useForm } from "@formisch/vue";
import { watch } from "vue";
import * as v from "valibot";

import { MEDIA_TYPE_KEYS } from "@/common/constants/media";
import {
  Button,
  Input,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetTitle,
} from "@/modules/Ui";
import { useGoals } from "@/modules/Session";
import type { MediaType } from "@/common/types/media";

const open = defineModel<boolean>("open", { default: false });

const props = defineProps<{
  /** текущие цели пользователя — стартовые значения формы */
  goals: Record<string, number>;
}>();

const goalsSchema = v.object({
  book: v.pipe(
    v.string(),
    v.regex(/^\d+$/, "Только цифры"),
    v.transform(Number),
    v.minValue(1, "Минимум 1"),
    v.maxValue(500, "Максимум 500"),
  ),
  series: v.pipe(
    v.string(),
    v.regex(/^\d+$/, "Только цифры"),
    v.transform(Number),
    v.minValue(1, "Минимум 1"),
    v.maxValue(500, "Максимум 500"),
  ),
  film: v.pipe(
    v.string(),
    v.regex(/^\d+$/, "Только цифры"),
    v.transform(Number),
    v.minValue(1, "Минимум 1"),
    v.maxValue(500, "Максимум 500"),
  ),
  game: v.pipe(
    v.string(),
    v.regex(/^\d+$/, "Только цифры"),
    v.transform(Number),
    v.minValue(1, "Минимум 1"),
    v.maxValue(500, "Максимум 500"),
  ),
});

type GoalsOutput = v.InferOutput<typeof goalsSchema>;

const saveGoals = useGoals();

const toInput = (m: Record<string, number>) =>
  Object.fromEntries(Object.entries(m).map(([k, n]) => [k, String(n)])) as Record<
    "book" | "series" | "film" | "game",
    string
  >;

const form = useForm({ schema: goalsSchema, initialInput: toInput(props.goals) });

watch(open, (isOpen) => {
  if (isOpen) reset(form, { initialInput: toInput(props.goals) });
});

const LABELS: Record<keyof GoalsOutput, string> = {
  book: "Книги",
  series: "Сериалы",
  film: "Фильмы",
  game: "Игры",
};

async function submit(output: GoalsOutput): Promise<void> {
  await saveGoals.mutateAsync(output as Record<MediaType, number>);
  open.value = false;
}
</script>

<template>
  <Sheet v-model:open="open">
    <SheetContent class="overflow-y-auto p-6 sm:max-w-md">
      <SheetTitle>Цели года</SheetTitle>
      <SheetDescription class="sr-only">
        Сколько позиций каждого типа закрыть в {{ new Date().getFullYear() }} году
      </SheetDescription>

      <Form :of="form" class="mt-4 grid gap-3.5" @submit="submit">
        <div class="grid grid-cols-2 gap-3">
          <Field v-for="key in MEDIA_TYPE_KEYS" :key="key" :of="form" :path="[key]" v-slot="field">
            <div class="grid gap-2">
              <label :for="field.props.name" class="font-medium text-sm">{{
                LABELS[key as keyof GoalsOutput]
              }}</label>
              <Input
                v-model="field.input"
                :name="field.props.name"
                :autofocus="field.props.autofocus"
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

        <SheetFooter class="mt-1">
          <Button type="button" variant="ghost" @click="open = false">Отмена</Button>
          <Button type="submit" :disabled="saveGoals.isPending.value">
            {{ saveGoals.isPending.value ? "Сохраняем…" : "Сохранить" }}
          </Button>
        </SheetFooter>
      </Form>
    </SheetContent>
  </Sheet>
</template>
