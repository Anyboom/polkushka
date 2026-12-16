/** Маршруты публичного профиля: /share/me, /share, /share/:code. */
import { http } from "msw/http";
import type { ShareRow } from "../data/types";

import { db, me, prefsOf, todayIso } from "../data/state";
import { badRequest, notFound, ok, readBody } from "./shared";
import { SharePrefsSchema } from "./schemas";

const randomCode = (): string =>
  Math.floor(Math.random() * 0xffffffff)
    .toString(16)
    .padStart(8, "0")
    .slice(0, 8);

const uniqueShareCode = (): string => {
  let code = randomCode();
  while (db().shares.some((share) => share.code === code)) code = randomCode();
  return code;
};

export const shareHandlers = [
  http.get("*/api/share/me", () => {
    const prefs = prefsOf(me());
    return ok({ name: prefs.name, showTodo: prefs.showTodo, showNotes: prefs.showNotes });
  }),

  http.patch("*/api/share/me", async ({ request }) => {
    const result = await readBody(request, SharePrefsSchema);
    if (!result.ok) return badRequest(result.error);
    const prefs = { ...prefsOf(me()), ...result.data };
    me().sharePrefs = prefs;
    return ok({ name: prefs.name, showTodo: prefs.showTodo, showNotes: prefs.showNotes });
  }),

  http.post("*/api/share", () => {
    const meRow = me();
    const prefs = prefsOf(meRow);
    const code = uniqueShareCode();
    const share: ShareRow = {
      id: code,
      code,
      owner: meRow.name,
      ownerUsername: meRow.username,
      includeTodo: prefs.showTodo,
      includeNotes: prefs.showNotes,
      created: todayIso(),
      views: 0,
      active: true,
      list: meRow.items.map((item) => ({ ...item })), // снимок полки на момент ссылки
    };
    db().shares.unshift(share);
    return ok({ code: share.code, createdAt: share.created }, 201);
  }),

  http.get<{ code: string }>("*/api/share/:code", ({ params }) => {
    const code = params.code ?? "";
    const share = db().shares.find((row) => row.code === code);
    if (!share || !share.active) return notFound("Ссылка не найдена или отозвана");
    // как в демо encodeShare: состав снимка зависит от настроек владельца
    const list = (
      share.includeTodo ? share.list : share.list.filter((item) => item.status !== "todo")
    ).map((item) => ({ ...item, notes: share.includeNotes ? item.notes : "" }));
    return ok({
      code: share.code,
      name: share.owner,
      createdAt: share.created,
      showTodo: share.includeTodo,
      showNotes: share.includeNotes,
      list,
    });
  }),
];
