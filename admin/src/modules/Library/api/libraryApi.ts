/** API домена библиотеки — тонкие обёртки над единым http-клиентом. */
import { http } from "@/common/api/http";
import type { MediaItem } from "@/common/types/media";

import type { CreateItemDto, UpdateItemDto } from "../types/library.types";

/** GET /items — вся полка (фильтры/сортировка считаются на клиенте) */
export function fetchItems(): Promise<MediaItem[]> {
  return http<MediaItem[]>("items");
}

/** POST /items */
export function createItem(dto: CreateItemDto): Promise<MediaItem> {
  return http<MediaItem>("items", { method: "POST", body: dto });
}

/** PATCH /items/:id */
export function updateItem(id: string, dto: UpdateItemDto): Promise<MediaItem> {
  return http<MediaItem>(`items/${id}`, { method: "PATCH", body: dto });
}

/** DELETE /items/:id */
export function deleteItem(id: string): Promise<void> {
  return http<void>(`items/${id}`, { method: "DELETE" });
}
