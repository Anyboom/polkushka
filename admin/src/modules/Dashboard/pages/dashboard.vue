<script setup lang="ts">
/** Страница «Обзор» — тонкая композиция: вёрстка и данные — в DashboardView,
 *  здесь только маршрутизация событий. */
import { useRouter } from "vue-router";
import { ROUTES } from "@/common/constants/routes";
import { DashboardView } from "@/modules/Dashboard";

const router = useRouter();

/** Клик по позиции на полке/рельсе → карточка позиции */
function openItem(id: string) {
  void router.push({ name: ROUTES.ITEM, params: { id } });
}

/** Ссылки-подвалы панелей → готовые пути (/library, /stats) */
function go(path: string) {
  void router.push(path);
}

/** Диалог «Добавить» открыт внутри DashboardView; событие add — только сигнал */
function onAdd() {
  // addOpen принадлежит view
}
</script>

<template>
  <DashboardView @add="onAdd" @open="openItem" @go="go" />
</template>
