<script setup lang="ts">
/** Страница «Регистрация»: Formisch-форма на valibot-схеме RegisterSchema
 *  (с перекрёстной проверкой паролей через v.partialCheck). После успеха —
 *  автологин и переход на Обзор. */
import { Field, Form, setErrors, useForm } from "@formisch/vue";
import { useRouter } from "vue-router";

import { ROUTES } from "@/common/constants/routes";
import { Button, Input, UiIcon, UiPanel } from "@/modules/Ui";

import { serverError, useRegister } from "../composables/useAuth";
import { RegisterSchema, type RegisterOutput } from "../schemas";

const router = useRouter();
const register = useRegister();

const registerForm = useForm({ schema: RegisterSchema });

async function onSubmit(output: RegisterOutput): Promise<void> {
  try {
    await register.mutateAsync({
      name: output.name,
      username: output.username,
      email: output.email,
      password: output.password,
    });
  } catch (reason: unknown) {
    setErrors(registerForm, { errors: [serverError(reason)] });
    return;
  }
  await router.push({ name: ROUTES.DASHBOARD });
}
</script>

<template>
  <main class="mx-auto grid w-full max-w-sm gap-7 pt-[8vh]">
    <div class="flex items-center justify-center gap-2.5">
      <UiIcon name="brand" class="text-3xl text-ink" />
      <b class="text-title font-semibold tracking-[-0.01em]">Полкушка</b>
    </div>

    <UiPanel class="p-5">
      <h1 class="text-section font-semibold">Регистрация</h1>
      <p class="mt-1 mb-4 text-sm text-soft">Заведите свою полку — книги, сериалы, фильмы и игры</p>

      <Form :of="registerForm" class="grid gap-3.5" @submit="onSubmit">
        <Field :of="registerForm" :path="['name']" v-slot="field">
          <div class="grid gap-2">
            <label :for="field.props.name" class="font-medium text-sm">Имя</label>
            <Input
              v-model="field.input"
              :name="field.props.name"
              :autofocus="field.props.autofocus"
              type="text"
              autocomplete="name"
              placeholder="Саша"
              @focus="field.props.onFocus"
              @blur="field.props.onBlur"
            />
            <p
              v-if="(field.isEdited || registerForm.isSubmitted) && field.errors"
              class="text-xs text-negative"
              role="alert"
            >
              {{ field.errors[0] }}
            </p>
          </div>
        </Field>

        <Field :of="registerForm" :path="['username']" v-slot="field">
          <div class="grid gap-2">
            <label :for="field.props.name" class="font-medium text-sm">Логин</label>
            <Input
              v-model="field.input"
              :name="field.props.name"
              :autofocus="field.props.autofocus"
              type="text"
              autocomplete="username"
              placeholder="sasha"
              @focus="field.props.onFocus"
              @blur="field.props.onBlur"
            />
            <p
              v-if="(field.isEdited || registerForm.isSubmitted) && field.errors"
              class="text-xs text-negative"
              role="alert"
            >
              {{ field.errors[0] }}
            </p>
          </div>
        </Field>

        <Field :of="registerForm" :path="['email']" v-slot="field">
          <div class="grid gap-2">
            <label :for="field.props.name" class="font-medium text-sm">Email</label>
            <Input
              v-model="field.input"
              :name="field.props.name"
              :autofocus="field.props.autofocus"
              type="email"
              autocomplete="email"
              placeholder="sasha@example.com"
              @focus="field.props.onFocus"
              @blur="field.props.onBlur"
            />
            <p
              v-if="(field.isEdited || registerForm.isSubmitted) && field.errors"
              class="text-xs text-negative"
              role="alert"
            >
              {{ field.errors[0] }}
            </p>
          </div>
        </Field>

        <Field :of="registerForm" :path="['password']" v-slot="field">
          <div class="grid gap-2">
            <label :for="field.props.name" class="font-medium text-sm">Пароль</label>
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
              v-if="(field.isEdited || registerForm.isSubmitted) && field.errors"
              class="text-xs text-negative"
              role="alert"
            >
              {{ field.errors[0] }}
            </p>
          </div>
        </Field>

        <Field :of="registerForm" :path="['confirm']" v-slot="field">
          <div class="grid gap-2">
            <label :for="field.props.name" class="font-medium text-sm">Повторите пароль</label>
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
              v-if="(field.isEdited || registerForm.isSubmitted) && field.errors"
              class="text-xs text-negative"
              role="alert"
            >
              {{ field.errors[0] }}
            </p>
          </div>
        </Field>

        <p v-if="registerForm.errors" class="text-sm text-negative" role="alert">
          {{ registerForm.errors[0] }}
        </p>

        <Button type="submit" :disabled="registerForm.isSubmitting">
          {{ registerForm.isSubmitting ? "Создаём…" : "Создать полку" }}
        </Button>
      </Form>
    </UiPanel>

    <p class="text-center text-sm text-soft">
      Уже есть аккаунт?
      <RouterLink
        :to="{ name: ROUTES.AUTH_LOGIN }"
        class="font-medium text-ink underline-offset-[3px] hover:underline"
        >Войдите</RouterLink
      >
    </p>
  </main>
</template>
