<script setup lang="ts">
/** Публичная страница /p/:code (порт viewPublic из демо) — тонкая композиция:
 *  шапка снимка + тело полки + финальная панель. 404 → пустое состояние. */
import { computed, watchEffect } from "vue";
import { useRoute } from "vue-router";

import { fInt, shortDate } from "@/common/utilities/format";
import { statsAll } from "@/modules/Library";
import { UiEmpty, UiIcon, UiPanel } from "@/modules/Ui";

import PublicProfileView from "../components/PublicProfileView.vue";
import { useShareSnapshot } from "../composables/useShare";

const route = useRoute();

const code = computed(() => String(route.params.code ?? ""));
const { data, isError } = useShareSnapshot(code);

const count = computed(() => (data.value ? statsAll(data.value.list).counts.all : 0));

/* Заголовок вкладки — побочный эффект UI-композиции тонкой страницы */
watchEffect(() => {
  document.title = data.value ? `${data.value.name} · Полкушка` : "Полкушка";
});
</script>

<template>
  <template v-if="data">
    <header class="mb-5">
      <div class="mb-[26px] flex items-center gap-2.5">
        <UiIcon name="brand" class="text-[22px]" />
        <b class="text-sm font-semibold text-soft">Полкушка</b>
      </div>
      <h1 class="text-display font-semibold tracking-[-0.01em] max-narrow:text-2xl">
        {{ data.name }}
      </h1>
      <p class="mt-1.5 text-soft">
        Личная полка · {{ fInt(count) }} позиций · снимок от {{ shortDate(data.createdAt) }} · для
        свежих данных попросите новую ссылку
      </p>
    </header>

    <PublicProfileView
      :list="data.list"
      :show-todo="data.showTodo"
      heading="к моменту ссылки"
      pub
    />

    <UiPanel class="mt-3.5">
      <div class="flex flex-wrap items-center justify-between gap-6">
        <p class="max-w-[60ch] text-sm">
          Это снимок, а не живой сайт: полка заморожена на момент ссылки. Свою Полкушку собирают так
          же — это статичная страница без регистрации.
        </p>
      </div>
    </UiPanel>
  </template>

  <UiEmpty v-else-if="isError">
    Ссылка повреждена или устарела — попросите свежую ссылку из «Публичного профиля» Полкушки.
  </UiEmpty>
</template>
