<script setup lang="ts">
/** Таб «Публичные профили»: таблица ссылок-снимков. Клик по строке — переход
 *  на публичную страницу; кнопка Отозвать/Вернуть — toggle active (не всплывает
 *  в клик строки). */
import { computed } from "vue";
import { useRouter } from "vue-router";
import { fInt, shortDate } from "@/common/utilities/format";

import { useAdminShares, usePatchShare } from "../composables/useAdmin";
import type { ShareLink } from "../types/admin.types";

const router = useRouter();

const sharesQuery = useAdminShares();
const shares = computed(() => sharesQuery.data.value ?? []);

const activeCount = computed(() => shares.value.filter((s) => s.active).length);

const patchShare = usePatchShare();

/** Состав снимка: план · заметки, иначе «только полка» */
function composition(s: ShareLink): string {
  return (
    [s.includeTodo ? "план" : "", s.includeNotes ? "заметки" : ""].filter(Boolean).join(" · ") ||
    "только полка"
  );
}

function openShare(code: string): void {
  void router.push(`/p/${code}`);
}

function toggle(s: ShareLink): void {
  patchShare.mutate({ code: s.code, dto: { active: !s.active } });
}
</script>

<template>
  <div class="title-row">
    <div>
      <h1>Публичные профили</h1>
      <p class="sub">{{ fInt(activeCount) }} активных из {{ fInt(shares.length) }}</p>
    </div>
  </div>

  <section class="panel">
    <header>
      <h2>Ссылки-снимки</h2>
      <span class="meta num">{{ fInt(shares.length) }}</span>
    </header>

    <div v-if="shares.length" class="table-wrap">
      <table class="lib">
        <thead>
          <tr>
            <th>Код</th>
            <th>Владелец</th>
            <th>Создан</th>
            <th class="num">Просмотры</th>
            <th>Состав</th>
            <th>Статус</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="s in shares"
            :key="s.code"
            tabindex="0"
            @click="openShare(s.code)"
            @keydown.enter.prevent="openShare(s.code)"
            @keydown.space.prevent="openShare(s.code)"
          >
            <td class="c-name num" style="font-family: ui-monospace, monospace; font-size: 13px">
              {{ s.code }}
            </td>
            <td>
              <span class="who"><b>{{ s.owner }}</b><span>@{{ s.ownerUsername }}</span></span>
            </td>
            <td class="num" style="color: var(--faint); font-size: 13px">
              {{ shortDate(s.created) }}
            </td>
            <td class="num">{{ fInt(s.views) }}</td>
            <td><span style="font-size: 13px; color: var(--muted)">{{ composition(s) }}</span></td>
            <td>
              <span v-if="s.active" class="pill pos">Активна</span>
              <span v-else class="pill neg">Отозвана</span>
            </td>
            <td class="num">
              <button
                type="button"
                class="btn ghost"
                style="height: 30px; padding: 0 10px"
                @click.stop="toggle(s)"
              >
                {{ s.active ? "Отозвать" : "Вернуть" }}
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <div v-else class="empty">Пока никто не публиковал профиль.</div>
  </section>
</template>
