<script setup lang="ts">
/** Экран «Профиль»: аватар и имя в блоке «Личные данные», пароль, «Об аккаунте»
 *  и опасная зона (удаление). Мутации — домен modules/Session (PATCH/DELETE /me*),
 *  серверные данные — только кэш. Логин не редактируется — только просмотр. */
import { UiPanel } from "@/modules/Ui";

import AccountInfo from "./AccountInfo.vue";
import AvatarForm from "./AvatarForm.vue";
import DangerZone from "./DangerZone.vue";
import NameForm from "./NameForm.vue";
import PasswordForm from "./PasswordForm.vue";
</script>

<template>
  <div class="mx-auto grid w-full max-w-[840px] gap-5">
    <div class="grid gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      <UiPanel title="Личные данные" class="grid content-start gap-7">
        <AvatarForm />
        <NameForm />
      </UiPanel>
      <UiPanel title="Пароль"><PasswordForm /></UiPanel>
    </div>

    <div class="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <UiPanel title="Об аккаунте"><AccountInfo /></UiPanel>
      <UiPanel title="Опасная зона"><DangerZone /></UiPanel>
    </div>
  </div>
</template>
