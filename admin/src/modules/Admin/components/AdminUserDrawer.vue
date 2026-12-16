<script setup lang="ts">
/** Drawer «Карточка» пользователя — порт fillDrawer/openDrawer/closeDrawer демо.
 *  Данные — useAdminUser по открытому id (query перезагружается после мутаций,
 *  так как usePatchUser/useClearShelf обновляют detail и инвалидируют список).
 *  Контейнер — shadcn Sheet (side=right): scrim, Esc и закрытие по клику мимо —
 *  внутри самого Sheet, ручной анимации больше нет. */
import { computed, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { MEDIA_TYPES } from "@/common/constants/media";
import { daysAgo, fDec, fInt, shortDate } from "@/common/utilities/format";
import {
  Button,
  Input,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  UiAvatar,
  UiCover,
  UiEmpty,
  UiKpi,
  UiKpiStrip,
  UiPill,
} from "@/modules/Ui";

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

/** Закрытие шлёт только Sheet (scrim/Esc/кнопка) — наружу это событие close. */
function onOpenChange(open: boolean): void {
  if (!open) emit("close");
}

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
  <Sheet :open="userId !== null" @update:open="onOpenChange">
    <SheetContent side="right" class="p-5 pb-7" aria-label="Карточка пользователя">
      <SheetHeader class="p-0">
        <SheetTitle class="text-section font-semibold">Карточка</SheetTitle>
        <SheetDescription class="sr-only">Карточка пользователя</SheetDescription>
      </SheetHeader>

      <p v-if="!user || !stats" class="text-sm text-faint">Загрузка…</p>

      <template v-else>
        <div class="flex items-center gap-3">
          <UiAvatar :name="user.name" class="h-11 w-11 text-base" />
          <div class="min-w-0">
            <b class="text-section font-semibold">{{ user.name }}</b>
            <div class="mt-0.5 text-xs text-faint">{{ user.username }} · {{ user.email }}</div>
          </div>
          <div class="ml-auto grid justify-items-end gap-1.5">
            <span
              v-if="user.role === 'admin'"
              class="inline-flex h-[22px] items-center whitespace-nowrap rounded-full bg-acc-bg px-2 text-sm font-medium text-acc-ink"
              >Админ</span
            >
            <span
              v-if="user.banned"
              class="inline-flex h-[22px] items-center whitespace-nowrap rounded-full bg-neg-bg px-2 text-sm font-medium text-neg-ink"
              >Заблокирован</span
            >
          </div>
        </div>

        <UiKpiStrip>
          <UiKpi label="Позиций">{{ fInt(stats.all) }}</UiKpi>
          <UiKpi label="В работе">{{ fInt(stats.doing) }}</UiKpi>
          <UiKpi label="Завершено">{{ fInt(stats.done) }}</UiKpi>
          <UiKpi label="Оценка" cap="из 5">{{ stats.avg == null ? "—" : fDec(stats.avg) }}</UiKpi>
        </UiKpiStrip>

        <div>
          <div class="flex justify-between gap-3 py-[7px] text-sm">
            <span class="text-faint">Регистрация</span>
            <b class="num text-right font-medium">{{ shortDate(user.registered) }}</b>
          </div>
          <div class="flex justify-between gap-3 border-t border-rule py-[7px] text-sm">
            <span class="text-faint">Был(а) на сайте</span>
            <b class="num text-right font-medium">{{ daysAgo(user.lastSeen) }}</b>
          </div>
        </div>

        <h3 class="text-base font-semibold">Полка — {{ fInt(stats.all) }}</h3>
        <div class="grid max-h-[260px] gap-0.5 overflow-auto">
          <div v-for="i in user.items" :key="i.id" class="flex min-h-11 items-center gap-3 py-1">
            <UiCover :item="i" size="s" />
            <span class="grid min-w-0 gap-px">
              <b class="truncate text-[13px] font-medium">{{ i.title }}</b>
              <span class="truncate text-xs text-faint">
                {{ MEDIA_TYPES[i.type].one.toLowerCase() }} · {{ fInt(i.progress) }}/{{
                  fInt(i.total)
                }}
                {{ MEDIA_TYPES[i.type].unit }}
              </span>
            </span>
            <UiPill :status="i.status" class="ml-auto" />
          </div>
          <UiEmpty v-if="!user.items.length">Полка пуста</UiEmpty>
        </div>

        <h3 class="text-base font-semibold">Действия</h3>
        <div class="grid gap-2">
          <ConfirmButton
            v-if="user.banned"
            label="Разблокировать"
            armed-label="Точно разблокировать? Нажмите ещё раз"
            @confirm="unban"
          />
          <p v-if="user.banned" class="text-sm text-faint">
            Причина блокировки: {{ user.bannedReason || "—" }}
          </p>
          <Button v-else type="button" variant="secondary" @click="ban">Заблокировать</Button>

          <Button
            v-if="user.role === 'admin'"
            type="button"
            variant="secondary"
            :disabled="!canDemote(user)"
            :title="canDemote(user) ? undefined : 'Нельзя снять с основного админа'"
            @click="setRole('user')"
          >
            Снять права админа
          </Button>
          <Button v-else type="button" variant="secondary" @click="setRole('admin')">
            Сделать админом
          </Button>

          <ConfirmButton
            :label="`Очистить полку (${fInt(stats.all)})`"
            armed-label="Точно очистить? Нажмите ещё раз"
            @confirm="clearShelf.mutate(user.id)"
          />

          <Button
            type="button"
            variant="secondary"
            :disabled="!shareCode"
            :title="shareCode ? undefined : 'Пользователь не публиковал профиль'"
            @click="openPublicProfile"
          >
            Открыть публичный профиль
          </Button>

          <button
            type="button"
            class="cursor-pointer border-0 bg-transparent p-0 text-left text-sm text-negative hover:underline"
            @click="askDelete"
          >
            Удалить аккаунт навсегда
          </button>
          <div v-if="deleteZone" class="grid gap-2">
            <Input
              :model-value="deleteName"
              :placeholder="`Введите «${user.name}» для подтверждения`"
              aria-label="Подтверждение удаления"
              :class="deleteMismatch ? 'border-negative' : ''"
              @update:model-value="(v: unknown) => (deleteName = String(v))"
            />
            <Button
              type="button"
              variant="outline"
              class="border-negative text-negative"
              @click="confirmDelete"
            >
              Удалить
            </Button>
          </div>
        </div>
      </template>
    </SheetContent>
  </Sheet>
</template>
