/** Маршруты сессии: /me, /login, /register, /logout.
 *  Мок: пароли существующих пользователей не проверяются (демо),
 *  регистрация создаёт пользователя и сразу открывает сессию. */
import { http } from "msw/http";

import { db, me, sessionUser } from "../data/state";
import type { UserRow } from "../data/types";
import { badRequest, forbidden, noContent, ok, readBody, unauthorized } from "./shared";
import { LoginSchema, RegisterSchema, RenameMeSchema } from "./schemas";

const ROLES_PAYLOAD = (row: UserRow) => ({ id: row.id, name: row.name, username: row.username });

export const sessionHandlers = [
  http.get("*/api/me", () => {
    const row = sessionUser();
    if (!row) return unauthorized("Нет активной сессии");
    return ok(ROLES_PAYLOAD(row));
  }),

  http.patch("*/api/me", async ({ request }) => {
    const result = await readBody(request, RenameMeSchema);
    if (!result.ok) return badRequest(result.error);
    me().name = result.data.name;
    return ok(ROLES_PAYLOAD(me()));
  }),

  http.post("*/api/login", async ({ request }) => {
    const result = await readBody(request, LoginSchema);
    if (!result.ok) return badRequest(result.error);
    const login = result.data.login.trim().toLowerCase();
    const user = db().users.find(
      (row) =>
        row.username.toLowerCase() === login || (row.email && row.email.toLowerCase() === login),
    );
    if (!user) return unauthorized("Неверный логин или пароль");
    if (user.banned)
      return forbidden(`Аккаунт заблокирован: ${user.bannedReason || "нарушение правил"}`);
    db().session = user.id;
    return ok(ROLES_PAYLOAD(user));
  }),

  http.post("*/api/register", async ({ request }) => {
    const result = await readBody(request, RegisterSchema);
    if (!result.ok) return badRequest(result.error);
    const { name, username, email, password } = result.data;
    const taken = db().users.find(
      (row) =>
        row.username.toLowerCase() === username.toLowerCase() ||
        (row.email && row.email.toLowerCase() === email.toLowerCase()),
    );
    if (taken) return badRequest("Логин или email уже заняты");
    const row: UserRow = {
      id: `u${Date.now().toString(36)}`,
      name,
      username,
      email,
      password,
      role: "user",
      banned: false,
      bannedReason: "",
      registered: new Date().toISOString(),
      lastSeen: new Date().toISOString(),
      items: [],
    };
    db().users.push(row);
    db().session = row.id;
    return ok(ROLES_PAYLOAD(row), 201);
  }),

  http.post("*/api/logout", () => {
    db().session = null;
    return noContent();
  }),
];
