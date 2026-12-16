/** Маршруты сессии: /me. */
import { http } from "msw/http";

import { me } from "../data/state";
import { badRequest, ok, readBody } from "./shared";
import { RenameMeSchema } from "./schemas";

export const sessionHandlers = [
  http.get("*/api/me", () => {
    const row = me();
    return ok({ id: row.id, name: row.name, username: row.username });
  }),

  http.patch("*/api/me", async ({ request }) => {
    const result = await readBody(request, RenameMeSchema);
    if (!result.ok) return badRequest(result.error);
    me().name = result.data.name;
    const row = me();
    return ok({ id: row.id, name: row.name, username: row.username });
  }),
];
