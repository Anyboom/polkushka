<script setup lang="ts">
/** Большой экран детали позиции — порт viewDetail + бинда item из демо.
 *  Мутации через useUpdateItem/useDeleteItem; инварианты (finished/last/
 *  прогресс-границы) достраивает сервер по контракту API. */
import { computed, onUnmounted, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { ITEM_STATUS, ITEM_STATUS_KEYS, MEDIA_TYPES } from "@/common/constants/media";
import { ROUTES } from "@/common/constants/routes";
import { daysAgo, fInt, shortDate } from "@/common/utilities/format";
import {
  Button,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Switch,
  Textarea,
  UiCover,
  UiEmpty,
  UiIcon,
  UiIconBtn,
  UiPanel,
  UiPill,
  UiProgress,
} from "@/modules/Ui";

import { useDeleteItem, useUpdateItem } from "../composables/useLibrary";

import EditItemSheet from "./EditItemSheet.vue";
import type { ItemStatus, MediaItem } from "@/common/types/media";

const props = defineProps<{
  item: MediaItem | null;
  /** Первый прогрев кэша — пустоту в момент загрузки не показываем */
  loading?: boolean;
}>();

const router = useRouter();
const updateItem = useUpdateItem();
const editOpen = ref(false);
const deleteItemMutation = useDeleteItem();

const t = computed(() => (props.item ? MEDIA_TYPES[props.item.type] : null));
const isFilm = computed(() => props.item?.type === "film");
const pct = computed(() =>
  props.item?.total ? Math.round((props.item.progress / props.item.total) * 100) : 0,
);

function patch(dto: Parameters<typeof updateItem.mutate>[0]["dto"]) {
  if (!props.item) return;
  updateItem.mutate({ id: props.item.id, dto });
}

/* ---------- прогресс / stepper ---------- */

function bump(n: number) {
  if (!props.item) return;
  const total = props.item.total || Number.POSITIVE_INFINITY;
  patch({ progress: Math.max(0, Math.min(total, props.item.progress + n)) });
}

function watchFilm() {
  if (!props.item) return;
  patch({ progress: props.item.total });
}

function unwatchFilm() {
  patch({ progress: 0 });
}

function finish() {
  if (!props.item) return;
  patch({ status: "done", progress: props.item.total || props.item.progress });
}

/* ---------- статус / избранное / оценка ---------- */

function setStatus(status: ItemStatus) {
  patch({ status });
}

function toggleFav() {
  if (!props.item) return;
  patch({ fav: !props.item.fav });
}

function setRating(n: number) {
  if (!props.item) return;
  patch({ rating: props.item.rating === n ? 0 : n });
}

/* ---------- удаление (двухшаговое подтверждение, как в демо) ---------- */

const deleteArmed = ref(false);
let deleteTimer: ReturnType<typeof setTimeout> | undefined;
const deleteLabel = computed(() =>
  deleteArmed.value ? "Точно удалить? Нажмите ещё раз" : "Удалить из полки",
);

async function onDelete() {
  if (!props.item) return;
  if (!deleteArmed.value) {
    deleteArmed.value = true;
    deleteTimer = setTimeout(() => (deleteArmed.value = false), 3000);
    return;
  }
  clearTimeout(deleteTimer);
  const id = props.item.id;
  deleteArmed.value = false;
  await deleteItemMutation.mutateAsync(id);
  await router.push({ name: ROUTES.LIBRARY });
}

/* ---------- заметка (автосохранение debounce 400ms, stamp 1.6s) ---------- */

const note = ref("");
const noteStamp = ref("");
let noteTimer: ReturnType<typeof setTimeout> | undefined;
let stampTimer: ReturnType<typeof setTimeout> | undefined;

watch(
  () => props.item?.id,
  () => {
    note.value = props.item?.notes ?? "";
    noteStamp.value = "";
  },
  { immediate: true },
);

function onNoteInput(value: string | number) {
  note.value = String(value);
  clearTimeout(noteTimer);
  noteTimer = setTimeout(() => {
    patch({ notes: note.value });
    noteStamp.value = "Сохранено";
    clearTimeout(stampTimer);
    stampTimer = setTimeout(() => (noteStamp.value = ""), 1600);
  }, 400);
}

onUnmounted(() => {
  clearTimeout(deleteTimer);
  clearTimeout(noteTimer);
  clearTimeout(stampTimer);
});
</script>

<template>
  <template v-if="item">
    <RouterLink
      class="mb-2.5 inline-flex items-center gap-1.5 text-sm text-soft hover:text-ink"
      :to="{ name: ROUTES.LIBRARY }"
    >
      <UiIcon name="back" />Библиотека
    </RouterLink>

    <UiPanel>
      <div class="flex items-center gap-4 max-phone:flex-wrap">
        <UiCover :item="item" size="xl" class="w-24!" />
        <div class="min-w-0">
          <h1 class="text-title font-semibold tracking-[-0.01em]">{{ item.title }}</h1>
          <div class="mt-1.5 flex flex-wrap items-center gap-2 text-soft">
            <span>{{ t?.one }}</span>
            <span>{{ item.creator }}{{ item.year ? ` · ${item.year}` : "" }}</span>
            <span v-if="item.genre">{{ item.genre }}</span>
            <UiPill :status="item.status" />
          </div>
        </div>
        <div class="ml-auto flex items-center gap-2 max-phone:ml-0 max-phone:w-full">
          <UiIconBtn aria-label="Редактировать" title="Редактировать" @click="editOpen = true">
            <UiIcon name="edit" />
          </UiIconBtn>
          <UiIconBtn
            :active="item.fav"
            :aria-pressed="item.fav"
            aria-label="В избранное"
            title="В избранное"
            @click="toggleFav"
          >
            <UiIcon name="star" />
          </UiIconBtn>
          <Select
            :model-value="item.status"
            @update:model-value="(v: unknown) => setStatus(v as ItemStatus)"
          >
            <SelectTrigger aria-label="Статус">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem v-for="s in ITEM_STATUS_KEYS" :key="s" :value="s">
                {{ ITEM_STATUS[s].label }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </UiPanel>

    <div class="mt-3.5 grid grid-cols-12 gap-3.5">
      <UiPanel
        title="Прогресс"
        :meta="t?.unit ?? ''"
        class="col-span-4 flex flex-col max-phone:col-span-12"
      >
        <template v-if="item.total">
          <div class="grid gap-2.5">
            <div class="flex items-baseline justify-between gap-3">
              <span class="num text-kpi font-semibold">
                {{ fInt(item.progress)
                }}<small class="font-normal text-faint">
                  / {{ fInt(item.total) }} {{ t?.unit }}</small
                >
              </span>
              <span class="num text-kpi font-semibold" :class="pct >= 100 ? 'text-amber' : ''"
                >{{ pct }}%</span
              >
            </div>
            <UiProgress :value="pct / 100" class="w-full" />
            <div class="text-sm text-soft">
              {{ pct }}% пройдено{{ item.last ? ` · активность ${daysAgo(item.last)}` : "" }}
            </div>
          </div>
        </template>
        <p v-else class="text-sm text-soft">
          Размер неизвестен — задайте его через редактирование карточки.
        </p>

        <div class="mt-auto flex flex-wrap items-center gap-2 pt-[18px]">
          <template v-if="isFilm">
            <Button
              v-if="item.progress >= item.total"
              type="button"
              variant="secondary"
              @click="unwatchFilm"
            >
              Снять отметку
            </Button>
            <Button v-else type="button" @click="watchFilm">Отметить просмотренным</Button>
          </template>
          <template v-else>
            <Button
              v-if="item.progress > 0"
              type="button"
              variant="secondary"
              :aria-label="`Минус один ${t?.unit}`"
              @click="bump(-1)"
            >
              −1
            </Button>
            <template v-if="item.total && item.progress < item.total">
              <Button
                type="button"
                variant="secondary"
                :aria-label="`Плюс один ${t?.unit}`"
                @click="bump(1)"
              >
                +1
              </Button>
              <Button type="button" variant="ghost" @click="bump(5)">+5</Button>
            </template>
          </template>
          <Button v-if="item.status !== 'done'" type="button" @click="finish">Завершить</Button>
        </div>
      </UiPanel>

      <UiPanel title="О позиции" class="col-span-4 max-phone:col-span-12">
        <div>
          <div class="flex justify-between gap-3 py-[7px] text-sm">
            <span class="text-faint">{{ t?.creator }}</span>
            <b class="text-right font-medium">{{ item.creator }}</b>
          </div>
          <div class="flex justify-between gap-3 border-t border-rule py-[7px] text-sm">
            <span class="text-faint">Год</span>
            <b class="num text-right font-medium">{{ item.year || "—" }}</b>
          </div>
          <div class="flex justify-between gap-3 border-t border-rule py-[7px] text-sm">
            <span class="text-faint">Жанр</span>
            <b class="text-right font-medium">{{ item.genre || "—" }}</b>
          </div>
          <div class="flex justify-between gap-3 border-t border-rule py-[7px] text-sm">
            <span class="text-faint">Добавлено</span>
            <b class="num text-right font-medium">{{ shortDate(item.added) }}</b>
          </div>
          <div class="flex justify-between gap-3 border-t border-rule py-[7px] text-sm">
            <span class="text-faint">Завершено</span>
            <b class="num text-right font-medium">{{
              item.finished ? shortDate(item.finished) : "—"
            }}</b>
          </div>
        </div>
      </UiPanel>

      <UiPanel
        title="Оценка"
        :meta="item.rating ? `${item.rating} из 5` : 'не оценено'"
        class="col-span-4 flex flex-col max-phone:col-span-12"
      >
        <div class="flex gap-1" role="group" aria-label="Оценка от 1 до 5">
          <button
            v-for="n in 5"
            :key="n"
            type="button"
            class="p-0.5 text-faint transition-transform hover:text-amber hover:scale-[1.08]"
            :class="n <= item.rating ? 'text-amber' : undefined"
            :aria-label="`${n} из 5`"
            @click="setRating(n)"
          >
            <UiIcon :name="n <= item.rating ? 'starFill' : 'star'" class="text-[26px]" />
          </button>
        </div>
        <p class="mt-3 max-w-[30ch] text-sm text-soft">
          Оценка попадает в среднюю по типам и в «Лучшее за год».
        </p>
        <div
          class="mt-auto flex items-center justify-between gap-3 border-t border-rule pt-3.5 text-sm"
        >
          <span class="text-faint">В избранном</span>
          <Switch
            :model-value="item.fav"
            aria-label="В избранном"
            @update:model-value="toggleFav"
          />
        </div>
        <div class="pt-3.5">
          <button
            type="button"
            class="cursor-pointer border-0 bg-transparent p-0 text-left text-sm text-negative hover:underline"
            @click="onDelete"
          >
            {{ deleteLabel }}
          </button>
        </div>
      </UiPanel>

      <UiPanel title="Заметка" meta="сохраняется сама" class="col-span-12">
        <Textarea
          :model-value="note"
          class="min-h-24 rounded-inset"
          placeholder="Где остановился, что запомнилось…"
          @update:model-value="onNoteInput"
        />
        <div class="mt-2 min-h-4 text-sm text-faint" aria-live="polite">{{ noteStamp }}</div>
      </UiPanel>
    </div>

    <EditItemSheet v-model:open="editOpen" :item="item" />
  </template>

  <template v-else-if="loading">
    <UiEmpty>Загрузка…</UiEmpty>
  </template>

  <template v-else>
    <RouterLink
      class="mb-2.5 inline-flex items-center gap-1.5 text-sm text-soft hover:text-ink"
      :to="{ name: ROUTES.LIBRARY }"
    >
      <UiIcon name="back" />Назад в библиотеку
    </RouterLink>
    <UiEmpty>Такой позиции на полке нет — возможно, её удалили.</UiEmpty>
  </template>
</template>
