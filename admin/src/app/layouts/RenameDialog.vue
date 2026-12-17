<script setup lang="ts">
/** Диалог переименования пользователя: Formisch-форма на valibot-схеме,
 *  мутация rename из модуля Session (PATCH /me, кэш обновляется там же). */
import { Field, Form, reset, useForm } from "@formisch/vue";
import { watch } from "vue";
import * as v from "valibot";

import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  Input,
} from "@/modules/Ui";
import { useSession } from "@/modules/Session";

const open = defineModel<boolean>("open", { default: false });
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

watch(open, (isOpen) => {
  if (isOpen) reset(form, { initialInput: { name: user.value?.name ?? "" } });
});

async function submit(output: NameOutput): Promise<void> {
  await rename.mutateAsync({ name: output.name });
  open.value = false;
}
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent class="p-0 sm:max-w-sm">
      <Form :of="form" class="grid gap-3.5 p-6" @submit="submit">
        <DialogTitle>Как вас представить</DialogTitle>
        <DialogDescription class="sr-only">Смена отображаемого имени</DialogDescription>

        <Field :of="form" :path="['name']" v-slot="field">
          <div class="grid gap-2">
            <label :for="field.props.name" class="font-medium text-sm">Имя</label>
            <Input
              v-model="field.input"
              :name="field.props.name"
              :autofocus="field.props.autofocus"
              placeholder="Саша"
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

        <DialogFooter class="mt-1">
          <Button type="button" variant="ghost" @click="open = false">Отмена</Button>
          <Button type="submit" :disabled="rename.isPending.value">
            {{ rename.isPending.value ? "Сохраняем…" : "Сохранить" }}
          </Button>
        </DialogFooter>
      </Form>
    </DialogContent>
  </Dialog>
</template>
