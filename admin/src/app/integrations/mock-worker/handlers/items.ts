/** Маршруты полки: /items, /items/:id. Инварианты демо: done ⇒ finished=today +
 *  progress=total; снятие done ⇒ finished=null; doing ⇒ last=today; progress ≤
 *  total; rating 0–5. */
import { http } from "msw/http";
import type { MediaItem } from "@/common/types/media";

import { me, setMeItems, todayIso } from "../data/state";
import { badRequest, noContent, notFound, ok, readBody } from "./shared";
import { CreateItemSchema, UpdateItemSchema } from "./schemas";

export const itemsHandlers = [
  http.get("*/api/items", () => ok([...me().items])),

  http.post("*/api/items", async ({ request }) => {
    const result = await readBody(request, CreateItemSchema);
    if (!result.ok) return badRequest(result.error);
    const dto = result.data;

    const item: MediaItem = {
      id: "i" + Date.now().toString(36),
      type: dto.type,
      title: dto.title,
      creator: dto.creator?.trim() || "—",
      year: dto.year ?? null,
      genre: dto.genre?.trim() ?? "",
      total: dto.total ?? 0,
      // как addForm демо: done ⇒ progress=total + finished=today; doing ⇒ last=today
      progress: dto.status === "done" && (dto.total ?? 0) > 0 ? (dto.total as number) : 0,
      status: dto.status ?? "todo",
      rating: 0,
      added: todayIso(),
      finished: dto.status === "done" ? todayIso() : null,
      last: dto.status === "doing" ? todayIso() : null,
      fav: false,
      notes: "",
    };
    setMeItems([item, ...me().items]);
    return ok(item, 201);
  }),

  http.patch<{ id: string }>("*/api/items/:id", async ({ request, params }) => {
    const id = params.id ?? "";
    const items = me().items;
    const current = items.find((item) => item.id === id);
    if (!current) return notFound("Позиция не найдена");

    const result = await readBody(request, UpdateItemSchema);
    if (!result.ok) return badRequest(result.error);
    const dto = result.data;
    const next: MediaItem = { ...current };

    if (dto.type !== undefined) next.type = dto.type;
    if (dto.title !== undefined) next.title = dto.title;
    if (dto.creator !== undefined) next.creator = dto.creator;
    if (dto.year !== undefined) next.year = dto.year;
    if (dto.genre !== undefined) next.genre = dto.genre;
    if (dto.total !== undefined) next.total = dto.total;
    if (dto.progress !== undefined) next.progress = dto.progress;
    if (dto.rating !== undefined) next.rating = dto.rating;
    if (dto.fav !== undefined) next.fav = dto.fav;
    if (dto.notes !== undefined) next.notes = dto.notes;

    if (dto.status !== undefined) {
      next.status = dto.status;
      if (dto.status === "done") {
        next.finished = todayIso();
        if (next.total > 0) next.progress = next.total;
      } else {
        next.finished = null;
        if (dto.status === "doing") next.last = todayIso();
      }
    }
    // любое изменение прогресса — активность сейчас (демо: bump() ставит last)
    if (dto.progress !== undefined || dto.status === "doing") next.last = todayIso();

    // клэмп прогресса в границы 0..total (при total > 0)
    if (next.total > 0) next.progress = Math.max(0, Math.min(next.total, next.progress));

    setMeItems(items.map((item) => (item.id === id ? next : item)));
    return ok(next);
  }),

  http.delete<{ id: string }>("*/api/items/:id", ({ params }) => {
    const id = params.id ?? "";
    const items = me().items;
    if (!items.some((item) => item.id === id)) return notFound("Позиция не найдена");
    setMeItems(items.filter((item) => item.id !== id));
    return noContent();
  }),
];
