<script setup lang="ts">
/** Страница «Вход»: Formisch-форма на valibot-схеме LoginSchema; после
 *  входа — возврат на ?from= или на Обзор. Серверная ошибка — под формой. */
import { Field, Form, setErrors, useForm } from "@formisch/vue";
import { useRoute, useRouter } from "vue-router";

import { ROUTES } from "@/common/constants/routes";
import { Button, Input, UiIcon, UiPanel } from "@/modules/Ui";
import { useLogin } from "@/modules/Session";

import { serverError } from "@/modules/Auth";
import { LoginSchema, type LoginOutput } from "../schemas";

const router = useRouter();
const route = useRoute();
const login = useLogin();

const loginForm = useForm({ schema: LoginSchema });

async function onSubmit(output: LoginOutput): Promise<void> {
  try {
    await login.mutateAsync({ login: output.login, password: output.password });
  } catch (reason: unknown) {
    setErrors(loginForm, { errors: [serverError(reason)] });
    return;
  }
  const from = typeof route.query.from === "string" ? route.query.from : "";
  await router.push(from.startsWith("/") ? from : { name: ROUTES.DASHBOARD });
}
</script>

<template>
  <main class="mx-auto grid w-full max-w-sm gap-7 pt-[10vh]">
    <div class="flex items-center justify-center gap-2.5">
      <UiIcon name="brand" class="text-3xl text-ink" />
      <b class="text-title font-semibold tracking-[-0.01em]">Полкушка</b>
    </div>

    <UiPanel class="p-5">
      <h1 class="text-section font-semibold">Вход</h1>
      <p class="mt-1 mb-4 text-sm text-soft">Войдите, чтобы вернуться на свою полку</p>

      <Form :of="loginForm" class="grid gap-3.5" @submit="onSubmit">
        <Field :of="loginForm" :path="['login']" v-slot="field">
          <div class="grid gap-2">
            <label :for="field.props.name" class="font-medium text-sm">Логин или email</label>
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
              v-if="(field.isEdited || loginForm.isSubmitted) && field.errors"
              class="text-xs text-negative"
              role="alert"
            >
              {{ field.errors[0] }}
            </p>
          </div>
        </Field>

        <Field :of="loginForm" :path="['password']" v-slot="field">
          <div class="grid gap-2">
            <label :for="field.props.name" class="font-medium text-sm">Пароль</label>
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
              v-if="(field.isEdited || loginForm.isSubmitted) && field.errors"
              class="text-xs text-negative"
              role="alert"
            >
              {{ field.errors[0] }}
            </p>
          </div>
        </Field>

        <p v-if="loginForm.errors" class="text-sm text-negative" role="alert">
          {{ loginForm.errors[0] }}
        </p>

        <Button type="submit" :disabled="loginForm.isSubmitting">
          {{ loginForm.isSubmitting ? "Входим…" : "Войти" }}
        </Button>
      </Form>
    </UiPanel>

    <p class="text-center text-sm text-soft">
      Ещё нет полки?
      <RouterLink
        :to="{ name: ROUTES.AUTH_REGISTER }"
        class="font-medium text-ink underline-offset-[3px] hover:underline"
        >Зарегистрируйтесь</RouterLink
      >
    </p>
  </main>
</template>
