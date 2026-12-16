<script setup lang="ts">
/** Публичная страница /p/:code (порт viewPublic из демо) — тонкая композиция:
 *  шапка снимка + тело полки + финальная панель. 404 → пустое состояние. */
import { computed, watchEffect } from "vue";
import { useRoute } from "vue-router";

import { fInt, shortDate } from "@/common/utilities/format";
import { statsAll } from "@/modules/Library";
import { UiIcon } from "@/modules/Ui";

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
    <header class="pub-head">
      <div class="brand"><UiIcon name="brand" /><b>Полкушка</b></div>
      <h1>{{ data.name }}</h1>
      <p class="sub">
        Личная полка · {{ fInt(count) }} позиций · снимок от {{ shortDate(data.createdAt) }} · для
        свежих данных попросите новую ссылку
      </p>
    </header>

    <PublicProfileView :list="data.list" :show-todo="data.showTodo" heading="к моменту ссылки" />

    <section class="panel" style="margin-top: var(--gap)">
      <div class="data-row">
        <p style="font-size: var(--fs-small); max-width: 60ch">
          Это снимок, а не живой сайт: полка заморожена на момент ссылки. Свою Полкушку собирают так
          же — это статичная страница без регистрации.
        </p>
      </div>
    </section>
  </template>

  <div v-else-if="isError" class="empty">
    Ссылка повреждена или устарела — попросите свежую ссылку из «Публичного профиля» Полкушки.
  </div>
</template>
