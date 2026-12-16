<script setup lang="ts">
/** Drawer «Карточка» пользователя — порт fillDrawer/openDrawer/closeDrawer демо.
 *  Данные — useAdminUser по открытому id (query перезагружается после мутаций,
 *  так как usePatchUser/useClearShelf обновляют detail и инвалидируют список).
 *  Открытие/закрытие — двухфазные классы, чтобы работала анимация transform. */
import { computed, nextTick, onBeforeUnmount, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { ITEM_STATUS, MEDIA_TYPES } from "@/common/constants/media";
import { daysAgo, fDec, fInt, shortDate } from "@/common/utilities/format";
import { UiCover, UiIcon } from "@/modules/Ui";

import {
  adminUserStats,
  useAdminShares,
  useAdminUser,
  useClearShelf,
  useDeleteUser,
  usePatchUser,
} from "../composables/useAdmin";
import ConfirmButton from "./ConfirmButton.vue";

const props = defineProps<{
  /** id открытого пользователя; null — drawer закрыт */
  userId: string | null;
}>();

const emit = defineEmits<{
  (e: "close"): void;
}>();

const router = useRouter();

const userQuery = useAdminUser(computed(() => props.userId ?? ""));
const user = computed(() => userQuery.data.value);

const sharesQuery = useAdminShares();
const shares = computed(() => sharesQuery.data.value ?? []);

const stats = computed(() => (user.value ? adminUserStats(user.value) : null));

/* ---------- открытие/закрытие с анимацией (порт openDrawer/closeDrawer) ---------- */
const CLOSE_MS = 200;

const mounted = ref(false);
const openClass = ref(false);

watch(
  () => props.userId,
  async (id) => {
    if (id) {
      mounted.value = true;
      await nextTick();
      requestAnimationFrame(() => {
        openClass.value = true;
      });
    } else {
      openClass.value = false;
      window.setTimeout(() => {
        mounted.value = false;
      }, CLOSE_MS);
    }
  },
);

/* Esc закрывает drawer, пока он открыт */
function onKeydown(e: KeyboardEvent): void {
  if (e.key === "Escape") emit("close");
}
watch(mounted, (on) => {
  if (on) document.addEventListener("keydown", onKeydown);
  else document.removeEventListener("keydown", onKeydown);
});
onBeforeUnmount(() => document.removeEventListener("keydown", onKeydown));

/* ---------- мутации ---------- */
const patchUser = usePatchUser();
const deleteUser = useDeleteUser();
const clearShelf = useClearShelf();

function ban(): void {
  if (!user.value) return;
  patchUser.mutate({
    id: user.value.id,
    dto: { banned: true, bannedReason: "Заблокирован модератором" },
  });
}

function unban(): void {
  if (!user.value) return;
  patchUser.mutate({ id: user.value.id, dto: { banned: false } });
}

function setRole(role: "admin" | "user"): void {
  if (!user.value) return;
  patchUser.mutate({ id: user.value.id, dto: { role } });
}

/* основному админу (u1) права снять нельзя — как в демо */
function canDemote(u: { id: string }): boolean {
  return u.id !== "u1";
}

/* ---------- публичный профиль ---------- */
const shareCode = computed(() => {
  if (!user.value) return "";
  const link = shares.value.find((s) => s.active && s.ownerUsername === user.value?.username);
  return link?.code ?? "";
});

function openPublicProfile(): void {
  if (!shareCode.value) return;
  emit("close");
  void router.push(`/p/${shareCode.value}`);
}

/* ---------- удаление аккаунта: подтверждение вводом имени ---------- */
const deleteZone = ref(false);
const deleteName = ref("");
const deleteMismatch = ref(false);

function askDelete(): void {
  deleteZone.value = true;
  deleteName.value = "";
  deleteMismatch.value = false;
}

function confirmDelete(): void {
  if (!user.value) return;
  if (deleteName.value.trim() !== user.value.name) {
    deleteMismatch.value = true;
    return;
  }
  deleteUser.mutate(user.value.id);
  emit("close");
}

/* при смене пользователя/закрытии — сброс локального состояния подтверждения */
watch(
  () => props.userId,
  () => {
    deleteZone.value = false;
    deleteName.value = "";
    deleteMismatch.value = false;
  },
);
</script>

<template>
  <div v-if="mounted" class="drawer-scrim" :class="{ on: openClass }" @click="emit('close')"></div>

  <aside
    v-if="mounted"
    class="drawer"
    :class="{ open: openClass }"
    aria-label="Карточка пользователя"
  >
    <header style="display: flex; align-items: center; gap: 12px; margin-bottom: var(--sp-4)">
      <b style="font-size: var(--fs-section); font-weight: 600">Карточка</b>
      <span class="spacer" style="flex: 1"></span>
      <button type="button" class="icon-btn" aria-label="Закрыть" @click="emit('close')">
        <UiIcon name="x" />
      </button>
    </header>

    <p v-if="!user || !stats" class="hint">Загрузка…</p>

    <template v-else>
      <div style="display: flex; gap: 12px; align-items: center">
        <span
          class="ava"
          style="
            width: 44px;
            height: 44px;
            border-radius: 50%;
            background: var(--pill-acc-bg);
            color: var(--pill-acc-ink);
            display: grid;
            place-content: center;
            font-size: 16px;
            font-weight: 600;
          "
          >{{ user.name[0] }}</span
        >
        <div>
          <b style="font-size: var(--fs-section); font-weight: 600">{{ user.name }}</b>
          <div style="color: var(--faint); font-size: var(--fs-xs); margin-top: 2px">
            {{ user.username }} · {{ user.email }}
          </div>
        </div>
        <div style="margin-left: auto; display: grid; gap: 6px; justify-items: end">
          <span v-if="user.role === 'admin'" class="pill acc">Админ</span>
          <span v-if="user.banned" class="pill neg">Заблокирован</span>
        </div>
      </div>

      <div class="kpis" style="margin: var(--sp-4) 0">
        <div class="kpi">
          <div class="kpi-label">Позиций</div>
          <div class="kpi-value">{{ fInt(stats.all) }}</div>
        </div>
        <div class="kpi">
          <div class="kpi-label">В работе</div>
          <div class="kpi-value">{{ fInt(stats.doing) }}</div>
        </div>
        <div class="kpi">
          <div class="kpi-label">Завершено</div>
          <div class="kpi-value">{{ fInt(stats.done) }}</div>
        </div>
        <div class="kpi">
          <div class="kpi-label">Оценка</div>
          <div class="kpi-value">{{ stats.avg == null ? "—" : fDec(stats.avg) }}</div>
          <div class="kpi-cap">из 5</div>
        </div>
      </div>

      <div class="kv">
        <span>Регистрация</span><b class="num">{{ shortDate(user.registered) }}</b>
      </div>
      <div class="kv">
        <span>Был(а) на сайте</span><b class="num">{{ daysAgo(user.lastSeen) }}</b>
      </div>

      <h3 style="font-size: var(--fs-body); font-weight: 600; margin: var(--sp-4) 0 var(--sp-2)">
        Полка — {{ fInt(stats.all) }}
      </h3>
      <div style="max-height: 260px; overflow: auto; display: grid; gap: 2px">
        <div
          v-for="i in user.items"
          :key="i.id"
          class="row"
          style="min-height: 44px; padding: 4px 0"
        >
          <UiCover :item="i" size="s" />
          <span class="who">
            <b style="font-weight: 500; font-size: 13px">{{ i.title }}</b>
            <span>
              {{ MEDIA_TYPES[i.type].one.toLowerCase() }} · {{ fInt(i.progress) }}/{{
                fInt(i.total)
              }}
              {{ MEDIA_TYPES[i.type].unit }}
            </span>
          </span>
          <span class="pill" :class="ITEM_STATUS[i.status].pill || undefined">
            {{ ITEM_STATUS[i.status].label }}
          </span>
        </div>
        <div v-if="!user.items.length" class="empty">Полка пуста</div>
      </div>

      <h3 style="font-size: var(--fs-body); font-weight: 600; margin: var(--sp-4) 0 var(--sp-2)">
        Действия
      </h3>
      <div style="display: grid; gap: 8px">
        <ConfirmButton
          v-if="user.banned"
          class="btn"
          label="Разблокировать"
          armed-label="Точно разблокировать? Нажмите ещё раз"
          @confirm="unban"
        />
        <p v-if="user.banned" class="hint">Причина блокировки: {{ user.bannedReason || "—" }}</p>
        <button v-else type="button" class="btn" @click="ban">Заблокировать</button>

        <button
          v-if="user.role === 'admin'"
          type="button"
          class="btn"
          :disabled="!canDemote(user)"
          :title="canDemote(user) ? undefined : 'Нельзя снять с основного админа'"
          @click="setRole('user')"
        >
          Снять права админа
        </button>
        <button v-else type="button" class="btn" @click="setRole('admin')">Сделать админом</button>

        <ConfirmButton
          class="btn"
          :label="`Очистить полку (${fInt(stats.all)})`"
          armed-label="Точно очистить? Нажмите ещё раз"
          @confirm="clearShelf.mutate(user.id)"
        />

        <button
          type="button"
          class="btn"
          :disabled="!shareCode"
          :title="shareCode ? undefined : 'Пользователь не публиковал профиль'"
          @click="openPublicProfile"
        >
          Открыть публичный профиль
        </button>

        <button type="button" class="danger-text" style="text-align: left" @click="askDelete">
          Удалить аккаунт навсегда
        </button>
        <div v-if="deleteZone" style="display: grid; gap: 8px">
          <input
            v-model="deleteName"
            class="input"
            :placeholder="`Введите «${user.name}» для подтверждения`"
            aria-label="Подтверждение удаления"
            :style="deleteMismatch ? { borderColor: 'var(--negative)' } : undefined"
          />
          <button
            type="button"
            class="btn"
            :style="{ borderColor: 'var(--negative)', color: 'var(--negative)' }"
            @click="confirmDelete"
          >
            Удалить
          </button>
        </div>
      </div>
    </template>
  </aside>
</template>
