<script setup lang="ts">
/** Форма смены пароля: current / next / confirm (v.partialCheck на совпадение),
 *  PATCH /me/password — сервер проверяет текущий. После успеха форма сбрасывается. */
import { Field, Form, reset, setErrors, useForm } from "@formisch/vue";
import { ref } from "vue";
import * as v from "valibot";

import { serverError } from "@/modules/Auth";
import { usePassword } from "@/modules/Session";
import { Button, Input } from "@/modules/Ui";

const save = usePassword();
const saved = ref(false);

const PasswordFormSchema = v.pipe(
  v.object({
    current: v.pipe(v.string(), v.nonEmpty("Введите текущий пароль")),
    next: v.pipe(
      v.string(),
      v.nonEmpty("Введите новый пароль"),
      v.minLength(8, "Пароль — минимум 8 символов"),
    ),
    confirm: v.pipe(v.string(), v.nonEmpty("Повторите новый пароль")),
  }),
  v.partialCheck(
    [["next"], ["confirm"]],
    ({ next, confirm }) => next === confirm,
    "Пароли не совпадают",
  ),
);

type PasswordOutput = v.InferOutput<typeof PasswordFormSchema>;

const form = useForm({
  schema: PasswordFormSchema,
  initialInput: { current: "", next: "", confirm: "" },
});

async function submit(output: PasswordOutput): Promise<void> {
  saved.value = false;
  try {
    await save.mutateAsync({ current: output.current, next: output.next });
  } catch (reason: unknown) {
    setErrors(form, { errors: [serverError(reason)] });
    return;
  }
  reset(form, { initialInput: { current: "", next: "", confirm: "" } });
  saved.value = true;
}
</script>

<template>
  <Form :of="form" class="grid gap-3.5" @submit="submit">
    <Field :of="form" :path="['current']" v-slot="field">
      <div class="grid gap-2">
        <label :for="field.props.name" class="font-medium text-sm">Текущий пароль</label>
        <Input
          v-model="field.input"
          :name="field.props.name"
          :autofocus="field.props.autofocus"
          type="password"
          autocomplete="current-password"
          placeholder="••••••••"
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

    <Field :of="form" :path="['next']" v-slot="field">
      <div class="grid gap-2">
        <label :for="field.props.name" class="font-medium text-sm">Новый пароль</label>
        <Input
          v-model="field.input"
          :name="field.props.name"
          :autofocus="field.props.autofocus"
          type="password"
          autocomplete="new-password"
          placeholder="••••••••"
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

    <Field :of="form" :path="['confirm']" v-slot="field">
      <div class="grid gap-2">
        <label :for="field.props.name" class="font-medium text-sm">Повторите новый пароль</label>
        <Input
          v-model="field.input"
          :name="field.props.name"
          :autofocus="field.props.autofocus"
          type="password"
          autocomplete="new-password"
          placeholder="••••••••"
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

    <p v-if="form.errors" class="text-sm text-negative" role="alert">{{ form.errors[0] }}</p>
    <p v-if="saved" class="text-sm text-soft" role="status">Пароль обновлён</p>

    <div>
      <Button type="submit" :disabled="form.isSubmitting">
        {{ form.isSubmitting ? "Сохраняем…" : "Сменить пароль" }}
      </Button>
    </div>
  </Form>
</template>
