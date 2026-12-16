<script setup lang="ts">
/** Большой экран детали позиции — порт viewDetail + бинда item из демо.
 *  Мутации через useUpdateItem/useDeleteItem; инварианты (finished/last/
 *  прогресс-границы) достраивает сервер по контракту API. */
import { computed, onUnmounted, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { ITEM_STATUS, ITEM_STATUS_KEYS, MEDIA_TYPES } from "@/common/constants/media";
import { ROUTES } from "@/common/constants/routes";
import { daysAgo, fInt, shortDate } from "@/common/utilities/format";
import { ChartRing } from "@/modules/Charts";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Switch,
  Textarea,
  UiCover,
  UiIcon,
} from "@/modules/Ui";

import { useDeleteItem, useUpdateItem } from "../composables/useLibrary";
import type { ItemStatus, MediaItem } from "@/common/types/media";

const props = defineProps<{
  item: MediaItem | null;
  /** Первый прогрев кэша — пустоту в момент загрузки не показываем */
  loading?: boolean;
}>();

const router = useRouter();
const updateItem = useUpdateItem();
const deleteItemMutation = useDeleteItem();

const t = computed(() => (props.item ? MEDIA_TYPES[props.item.type] : null));
const isFilm = computed(() => props.item?.type === "film");
const pct = computed(() =>
  props.item?.total ? Math.round((props.item.progress / props.item.total) * 100) : 0,
);

const pillClass = computed(() =>
  props.item ? ITEM_STATUS[props.item.status].pill || undefined : undefined,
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
    <RouterLink class="back-link" :to="{ name: ROUTES.LIBRARY }">
      <UiIcon name="back" />Библиотека
    </RouterLink>

    <section class="panel">
      <div class="detail-head">
        <UiCover :item="item" size="xl" />
        <div>
          <h1>{{ item.title }}</h1>
          <div class="meta">
            <span>{{ t?.one }}</span>
            <span>{{ item.creator }}{{ item.year ? ` · ${item.year}` : "" }}</span>
            <span v-if="item.genre">{{ item.genre }}</span>
            <span class="pill" :class="pillClass">{{ ITEM_STATUS[item.status].label }}</span>
          </div>
        </div>
        <div class="actions">
          <button
            type="button"
            class="icon-btn fav"
            :class="{ on: item.fav }"
            :aria-pressed="item.fav"
            aria-label="В избранное"
            title="В избранное"
            @click="toggleFav"
          >
            <UiIcon name="star" />
          </button>
          <Select
            :model-value="item.status"
            @update:model-value="(v: unknown) => setStatus(v as ItemStatus)"
          >
            <SelectTrigger class="input" aria-label="Статус">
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
    </section>

    <div class="grid stats-grid detail-grid">
      <section class="panel sp4">
        <header>
          <h2>Прогресс</h2>
          <span class="meta">{{ t?.unit }}</span>
        </header>
        <div class="ring-wrap">
          <template v-if="item.total">
            <ChartRing :value="pct / 100" :label="`${pct}%`" sub="пройдено" />
            <div>
              <div class="kpi-value">
                {{ fInt(item.progress) }}<small> / {{ fInt(item.total) }} {{ t?.unit }}</small>
              </div>
              <div class="kpi-cap">
                {{ pct }}% пройдено{{ item.last ? ` · активность ${daysAgo(item.last)}` : "" }}
              </div>
            </div>
          </template>
          <p v-else>Размер неизвестен — впишите его в поле «Всего» выше через редактирование.</p>
        </div>

        <div class="stepper" style="margin-top: var(--gap)">
          <template v-if="isFilm">
            <button
              v-if="item.progress >= item.total"
              type="button"
              class="btn"
              @click="unwatchFilm"
            >
              Снять отметку
            </button>
            <button v-else type="button" class="btn primary" @click="watchFilm">
              Отметить просмотренным
            </button>
          </template>
          <template v-else>
            <button
              v-if="item.progress > 0"
              type="button"
              class="btn"
              :aria-label="`Минус один ${t?.unit}`"
              @click="bump(-1)"
            >
              −1
            </button>
            <template v-if="item.total && item.progress < item.total">
              <button
                type="button"
                class="btn"
                :aria-label="`Плюс один ${t?.unit}`"
                @click="bump(1)"
              >
                +1
              </button>
              <button type="button" class="btn ghost" @click="bump(5)">+5</button>
            </template>
          </template>
          <button v-if="item.status !== 'done'" type="button" class="btn primary" @click="finish">
            Завершить
          </button>
        </div>
      </section>

      <section class="panel sp4 facts">
        <header><h2>О позиции</h2></header>
        <div class="kv"><span>{{ t?.creator }}</span><b>{{ item.creator }}</b></div>
        <div class="kv"><span>Год</span><b class="num">{{ item.year || "—" }}</b></div>
        <div class="kv"><span>Жанр</span><b>{{ item.genre || "—" }}</b></div>
        <div class="kv"><span>Добавлено</span><b class="num">{{ shortDate(item.added) }}</b></div>
        <div class="kv">
          <span>Завершено</span
          ><b class="num">{{ item.finished ? shortDate(item.finished) : "—" }}</b>
        </div>
      </section>

      <section class="panel sp4 card-col">
        <header>
          <h2>Оценка</h2>
          <span class="meta">{{ item.rating ? `${item.rating} из 5` : "не оценено" }}</span>
        </header>
        <div class="stars" role="group" aria-label="Оценка от 1 до 5">
          <button
            v-for="n in 5"
            :key="n"
            type="button"
            :class="{ on: n <= item.rating }"
            :aria-label="`${n} из 5`"
            @click="setRating(n)"
          >
            <UiIcon :name="n <= item.rating ? 'starFill' : 'star'" />
          </button>
        </div>
        <p class="hint">Оценка попадает в среднюю по типам и в «Лучшее за год».</p>
        <div
          class="kv"
          style="
            margin-top: auto;
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: var(--sp-3);
            border-top: 1px solid var(--rule);
            padding-top: var(--gap);
          "
        >
          <span>В избранном</span>
          <Switch
            :model-value="item.fav"
            aria-label="В избранном"
            @update:model-value="toggleFav"
          />
        </div>
        <div style="padding-top: var(--gap)">
          <button type="button" class="danger-text" @click="onDelete">{{ deleteLabel }}</button>
        </div>
      </section>

      <section class="panel sp12 notes">
        <header>
          <h2>Заметка</h2>
          <span class="meta">сохраняется сама</span>
        </header>
        <Textarea
          :model-value="note"
          placeholder="Где остановился, что запомнилось…"
          @update:model-value="onNoteInput"
        />
        <div class="saved-stamp" aria-live="polite">{{ noteStamp }}</div>
      </section>
    </div>
  </template>

  <template v-else-if="loading">
    <div class="empty">Загрузка…</div>
  </template>

  <template v-else>
    <RouterLink class="back-link" :to="{ name: ROUTES.LIBRARY }">
      <UiIcon name="back" />Назад в библиотеку
    </RouterLink>
    <div class="empty">Такой позиции на полке нет — возможно, её удалили.</div>
  </template>
</template>
