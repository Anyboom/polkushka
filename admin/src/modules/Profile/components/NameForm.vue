<script setup lang="ts">
/** Форма имени: та же мутация rename (PATCH /me), что и в диалоге шапки. */
import { Field, Form, setErrors, useForm } from "@formisch/vue";
import * as v from "valibot";

import { serverError } from "@/modules/Auth";
import { useSession } from "@/modules/Session";
import { Button, Input } from "@/modules/Ui";

const { user, rename } = useSession();

const NameSchema = v.object({
  name: v.pipe(
    v.string(),
    v.trim(),
    v.nonEmpty("Введите имя"),
    v.maxLength(40, "Имя — до 40 символов"),
  ),
});

type NameOutput = v.InferOutput<typeof NameSchema>;

const form = useForm({ schema: NameSchema, initialInput: { name: user.value?.name ?? "" } });

async function submit(output: NameOutput): Promise<void> {
  try {
    await rename.mutateAsync({ name: output.name });
  } catch (reason: unknown) {
    setErrors(form, { errors: [serverError(reason)] });
  }
}
</script>

<template>
  <Form :of="form" class="grid gap-2.5" @submit="submit">
    <Field :of="form" :path="['name']" v-slot="field">
      <div class="grid gap-2">
        <label :for="field.props.name" class="font-medium text-sm">Имя</label>
        <div class="flex flex-wrap gap-2">
          <Input
            v-model="field.input"
            :name="field.props.name"
            :autofocus="field.props.autofocus"
            autocomplete="name"
            placeholder="Саша"
            @focus="field.props.onFocus"
            @blur="field.props.onBlur"
          />
          <Button type="submit" :disabled="form.isSubmitting">
            {{ form.isSubmitting ? "Сохраняем…" : "Сохранить" }}
          </Button>
        </div>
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
  </Form>
</template>
