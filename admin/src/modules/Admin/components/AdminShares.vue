<script setup lang="ts">
/** Таб «Публичные профили»: таблица ссылок-снимков. Клик по строке — переход
 *  на публичную страницу; кнопка Отозвать/Вернуть — toggle active (не всплывает
 *  в клик строки). */
import { computed } from "vue";
import { useRouter } from "vue-router";
import { fInt, shortDate } from "@/common/utilities/format";
import { Button, UiEmpty, UiPanel } from "@/modules/Ui";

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
  <div class="mb-5 flex items-end justify-between gap-4 max-phone:flex-wrap max-phone:items-start">
    <div>
      <h1 class="text-title font-semibold tracking-[-0.01em]">Публичные профили</h1>
      <p class="mt-1 text-soft">{{ fInt(activeCount) }} активных из {{ fInt(shares.length) }}</p>
    </div>
  </div>

  <UiPanel title="Ссылки-снимки" :meta="fInt(shares.length)">
    <div v-if="shares.length" class="min-w-0 overflow-x-auto">
      <table class="num w-full border-collapse">
        <thead>
          <tr>
            <th class="px-2 pb-2 text-left text-xs font-normal whitespace-nowrap text-faint">
              Код
            </th>
            <th class="px-2 pb-2 text-left text-xs font-normal whitespace-nowrap text-faint">
              Владелец
            </th>
            <th class="px-2 pb-2 text-left text-xs font-normal whitespace-nowrap text-faint">
              Создан
            </th>
            <th class="px-2 pb-2 text-right text-xs font-normal whitespace-nowrap text-faint">
              Просмотры
            </th>
            <th class="px-2 pb-2 text-left text-xs font-normal whitespace-nowrap text-faint">
              Состав
            </th>
            <th class="px-2 pb-2 text-left text-xs font-normal whitespace-nowrap text-faint">
              Статус
            </th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="s in shares"
            :key="s.code"
            tabindex="0"
            class="cursor-pointer rounded-lg transition-colors hover:bg-raised focus-visible:-outline-offset-2 focus-visible:outline-2 focus-visible:outline-accent"
            @click="openShare(s.code)"
            @keydown.enter.prevent="openShare(s.code)"
            @keydown.space.prevent="openShare(s.code)"
          >
            <td class="border-t border-rule px-2 py-2 align-middle font-mono text-[13px]">
              {{ s.code }}
            </td>
            <td class="border-t border-rule px-2 py-2 align-middle">
              <span class="grid min-w-0 gap-px">
                <b class="truncate font-medium">{{ s.owner }}</b>
                <span class="truncate text-xs text-faint">@{{ s.ownerUsername }}</span>
              </span>
            </td>
            <td class="text-sm text-faint border-t border-rule px-2 py-2 align-middle">
              {{ shortDate(s.created) }}
            </td>
            <td class="text-right border-t border-rule px-2 py-2 align-middle">
              {{ fInt(s.views) }}
            </td>
            <td class="text-sm text-soft border-t border-rule px-2 py-2 align-middle">
              {{ composition(s) }}
            </td>
            <td class="border-t border-rule px-2 py-2 align-middle">
              <span
                v-if="s.active"
                class="inline-flex h-[22px] items-center whitespace-nowrap rounded-full bg-pos-bg px-2 text-sm font-medium text-pos-ink"
                >Активна</span
              >
              <span
                v-else
                class="inline-flex h-[22px] items-center whitespace-nowrap rounded-full bg-neg-bg px-2 text-sm font-medium text-neg-ink"
                >Отозвана</span
              >
            </td>
            <td class="text-right border-t border-rule px-2 py-2 align-middle">
              <Button type="button" variant="ghost" class="h-[30px] px-2.5" @click.stop="toggle(s)">
                {{ s.active ? "Отозвать" : "Вернуть" }}
              </Button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <UiEmpty v-else>Пока никто не публиковал профиль.</UiEmpty>
  </UiPanel>
</template>
