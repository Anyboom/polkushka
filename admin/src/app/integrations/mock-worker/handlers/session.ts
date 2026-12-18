/** Маршруты сессии: /me, /login, /register, /logout.
 *  Мок: пароли существующих пользователей не проверяются (демо),
 *  регистрация создаёт пользователя и сразу открывает сессию. */
import { http } from "msw/http";

import { db, me, sessionUser } from "../data/state";
import type { UserRow } from "../data/types";
import { MEDIA_TYPE_KEYS, MEDIA_TYPES } from "@/common/constants/media";
import { badRequest, forbidden, noContent, ok, readBody, unauthorized } from "./shared";
import {
  AvatarSchema,
  GoalsSchema,
  LoginSchema,
  PasswordSchema,
  RegisterSchema,
  RenameMeSchema,
} from "./schemas";

/** Полный payload текущего пользователя: id, имя, логин, email, аватар и цели */
function mePayload(row: UserRow) {
  const goals =
    row.goals ?? Object.fromEntries(MEDIA_TYPE_KEYS.map((t) => [t, MEDIA_TYPES[t].goal]));
  return {
    id: row.id,
    name: row.name,
    username: row.username,
    email: row.email,
    avatar: row.avatar ?? null,
    /** YYYY-MM-DD — формат дат «Полкушки» */
    registered: row.registered.slice(0, 10),
    goals,
  };
}

export const sessionHandlers = [
  http.get("*/api/me", () => {
    const row = sessionUser();
    if (!row) return unauthorized("Нет активной сессии");
    return ok(mePayload(row));
  }),

  http.patch("*/api/me", async ({ request }) => {
    const result = await readBody(request, RenameMeSchema);
    if (!result.ok) return badRequest(result.error);
    me().name = result.data.name;
    return ok(mePayload(me()));
  }),

  http.patch("*/api/me/password", async ({ request }) => {
    const row = sessionUser();
    if (!row) return unauthorized("Нет активной сессии");
    const result = await readBody(request, PasswordSchema);
    if (!result.ok) return badRequest(result.error);
    // у сеяных пользователей пароль не задан — любой «текущий» проходит (демо)
    if (row.password && row.password !== result.data.current)
      return unauthorized("Текущий пароль неверен");
    row.password = result.data.next;
    return noContent();
  }),

  http.patch("*/api/me/avatar", async ({ request }) => {
    const row = sessionUser();
    if (!row) return unauthorized("Нет активной сессии");
    const result = await readBody(request, AvatarSchema);
    if (!result.ok) return badRequest(result.error);
    if (result.data.avatar) row.avatar = result.data.avatar;
    else delete row.avatar;
    return ok(mePayload(row));
  }),

  http.delete("*/api/me", () => {
    const row = sessionUser();
    if (!row) return unauthorized("Нет активной сессии");
    db().users = db().users.filter((u) => u.id !== row.id);
    db().session = null;
    return noContent();
  }),

  http.patch("*/api/me/goals", async ({ request }) => {
    const row = sessionUser();
    if (!row) return unauthorized("Нет активной сессии");
    const result = await readBody(request, GoalsSchema);
    if (!result.ok) return badRequest(result.error);
    row.goals = result.data;
    return ok(mePayload(row));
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
    return ok(mePayload(user));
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
    return ok(mePayload(row), 201);
  }),

  http.post("*/api/logout", () => {
    db().session = null;
    return noContent();
  }),
];
