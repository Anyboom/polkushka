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
  total: v.optional(NonNegInt),
  progress: v.optional(NonNegInt),
  status: v.optional(ItemStatusSchema),
  rating: v.optional(v.pipe(v.number(), v.integer(), v.minValue(0), v.maxValue(5))),
  fav: v.optional(v.boolean()),
  notes: v.optional(v.string()),
});

/** PATCH /me */
export const RenameMeSchema = v.object({
  name: v.pipe(v.string(), v.minLength(1, "name не может быть пустым")),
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
