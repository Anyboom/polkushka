<script setup lang="ts">
/** Диалог «Цели года»: Formisch-форма на 4 числовых поля (по типам медиа),
 *  сохранение — PATCH /me/goals через useGoals. Открывается из панели целей. */
import { Field, Form, reset, useForm } from "@formisch/vue";
import { watch } from "vue";
import * as v from "valibot";

import { MEDIA_TYPE_KEYS } from "@/common/constants/media";
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  Input,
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
  <Dialog v-model:open="open">
    <DialogContent class="p-0 sm:max-w-md">
      <Form :of="form" class="grid gap-3.5 p-6" @submit="submit">
        <DialogTitle>Цели года</DialogTitle>
        <DialogDescription class="sr-only">
          Сколько позиций каждого типа закрыть в {{ new Date().getFullYear() }} году
        </DialogDescription>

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

        <DialogFooter class="mt-1">
          <Button type="button" variant="ghost" @click="open = false">Отмена</Button>
          <Button type="submit" :disabled="saveGoals.isPending.value">
            {{ saveGoals.isPending.value ? "Сохраняем…" : "Сохранить" }}
          </Button>
        </DialogFooter>
      </Form>
    </DialogContent>
  </Dialog>
</template>
