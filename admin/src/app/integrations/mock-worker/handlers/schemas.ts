/** Схемы тел запросов мок-API (valibot) — зеркалят DTO клиентских модулей. */
import * as v from "valibot";
import { ITEM_STATUS_KEYS, MEDIA_TYPE_KEYS } from "@/common/constants/media";

const mediaTypeValues = MEDIA_TYPE_KEYS as unknown as ["book", "series", "film", "game"];
const itemStatusValues = ITEM_STATUS_KEYS as unknown as [
  "todo",
  "doing",
  "paused",
  "done",
  "dropped",
];

export const MediaTypeSchema = v.picklist(mediaTypeValues);
export const ItemStatusSchema = v.picklist(itemStatusValues);

const NonNegInt = v.pipe(v.number(), v.integer(), v.minValue(0));

/** POST /items */
export const CreateItemSchema = v.object({
  type: MediaTypeSchema,
  title: v.pipe(v.string(), v.minLength(1, "Поле title обязательно")),
  creator: v.optional(v.string()),
  year: v.optional(v.number()),
  genre: v.optional(v.string()),
  total: v.optional(NonNegInt),
  status: v.optional(ItemStatusSchema),
});

/** PATCH /items/:id */
export const UpdateItemSchema = v.object({
  type: v.optional(MediaTypeSchema),
  title: v.optional(v.pipe(v.string(), v.minLength(1, "title не может быть пустым"))),
  creator: v.optional(v.string()),
  year: v.optional(v.nullable(NonNegInt)),
  genre: v.optional(v.string()),
  total: v.optional(NonNegInt),
  progress: v.optional(NonNegInt),
  status: v.optional(ItemStatusSchema),
  rating: v.optional(v.pipe(v.number(), v.integer(), v.minValue(0), v.maxValue(5))),
  fav: v.optional(v.boolean()),
  notes: v.optional(v.string()),
});

/** PATCH /me — только имя */
export const RenameMeSchema = v.object({
  name: v.pipe(v.string(), v.minLength(1, "name не может быть пустым")),
});

/** PATCH /me/password */
export const PasswordSchema = v.object({
  current: v.pipe(v.string(), v.minLength(1, "Текущий пароль обязателен")),
  next: v.pipe(v.string(), v.minLength(8, "Пароль — минимум 8 символов")),
});

/** PATCH /me/avatar — data-URL или null (сбросить на инициал) */
export const AvatarSchema = v.object({
  avatar: v.nullable(v.pipe(v.string(), v.maxLength(400_000, "Файл слишком большой"))),
});

/** Цели года: положительные целые по каждому типу */
const GoalValue = v.pipe(
  v.number(),
  v.integer(),
  v.minValue(1, "Минимум 1"),
  v.maxValue(500, "Максимум 500"),
);

/** PATCH /me/goals */
export const GoalsSchema = v.object({
  book: GoalValue,
  series: GoalValue,
  film: GoalValue,
  game: GoalValue,
});

/** POST /login */
export const LoginSchema = v.object({
  login: v.pipe(v.string(), v.minLength(3, "login — минимум 3 символа")),
  password: v.pipe(v.string(), v.minLength(8, "Пароль — минимум 8 символов")),
});

/** POST /register */
export const RegisterSchema = v.object({
  name: v.pipe(v.string(), v.trim(), v.minLength(1, "name не может быть пустым")),
  username: v.pipe(
    v.string(),
    v.trim(),
    v.regex(/^[a-z0-9_]{3,20}$/, "username — латиница, цифры и _, 3–20 символов"),
  ),
  email: v.pipe(v.string(), v.email("Некорректный email")),
  password: v.pipe(v.string(), v.minLength(8, "Пароль — минимум 8 символов")),
});

/** PATCH /share/me */
export const SharePrefsSchema = v.object({
  name: v.optional(v.pipe(v.string(), v.minLength(1, "name не может быть пустым"))),
  showTodo: v.optional(v.boolean()),
  showNotes: v.optional(v.boolean()),
});

/** POST /friends */
export const AddFriendSchema = v.object({
  id: v.pipe(v.string(), v.minLength(1, "Не передан id пользователя")),
});

/** PATCH /admin/users/:id */
export const AdminUserPatchSchema = v.object({
  role: v.optional(v.picklist(["admin", "user"] as const)),
  banned: v.optional(v.boolean()),
  bannedReason: v.optional(v.string()),
});

/** PATCH /admin/shares/:code */
export const ShareActivePatchSchema = v.object({
  active: v.optional(v.boolean()),
});
