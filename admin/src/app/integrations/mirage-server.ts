/**
 * Мок-бэкенд «Полкушки» (Mirage JS, только dev — импортёр в mirage.ts).
 *
 * Namespace `/api`, отдаются сырые сущности (MediaItem / AdminUser / Share /
 * Audit) — агрегаты, как в демо app.js, считает клиент. Данные дословно
 * повторяют демо: полка «Саши» = SEED (49 позиций), админ-каталог = генератор
 * genAdminData (mulberry(424242), 40 пользователей, 8 публичных ссылок).
 *
 * Инварианты демо: done ⇒ finished=today, progress=total; снятие done ⇒
 * finished=null; doing ⇒ last=today; прогресс 0..total; рейтинг 0..5.
 *
 * Важно: Mirage 0.1.48 распознаёт ТОЛЬКО собственный класс `Response`
 * (`new Response(code, headers, data)`), поэтому все статусы (в т.ч. 404/400)
 * выставляются им, а не нативным fetch-Response.
 */
import { createServer, Response, type Request } from "miragejs";
import { ITEM_STATUS_KEYS, MEDIA_TYPE_KEYS } from "@/common/constants/media";
import type { ItemStatus, MediaItem, MediaType } from "@/common/types/media";

/* ---------- даты (как в демо: ISO YYYY-MM-DD) ---------- */

const TODAY = new Date();
const iso = (date: Date): string => date.toISOString().slice(0, 10);
const todayIso = iso(TODAY);
const dateShift = (days: number): string => {
  const date = new Date(TODAY);
  date.setDate(date.getDate() - days);
  return iso(date);
};

/* ---------- доменные строки Mirage ---------- */

type Role = "admin" | "user";
type SharePrefs = { name: string; showTodo: boolean; showNotes: boolean };
type FriendLinks = { friends: string[]; incoming: string[]; outgoing: string[] };

/** Строка таблицы users: AdminUser + items как JSON-массив MediaItem */
type UserRow = {
  id: string;
  name: string;
  username: string;
  email: string;
  role: Role;
  banned: boolean;
  bannedReason: string;
  registered: string;
  lastSeen: string;
  items: MediaItem[];
  /** только у текущего пользователя u0 */
  sharePrefs?: SharePrefs;
  /** только у текущего пользователя u0 */
  friendLinks?: FriendLinks;
};

/** Публичная ссылка: контракт /admin/shares + снимок полки для /share/:code */
type ShareRow = {
  /** первичный ключ db; совпадает с code */
  id: string;
  code: string;
  owner: string;
  ownerUsername: string;
  includeTodo: boolean;
  includeNotes: boolean;
  created: string;
  views: number;
  active: boolean;
  list: MediaItem[];
};

type AuditRow = {
  id: string;
  at: string;
  actor: string;
  action: string;
  target: string;
  detail: string;
};

type AdminUser = Pick<
  UserRow,
  | "id"
  | "name"
  | "username"
  | "email"
  | "role"
  | "banned"
  | "bannedReason"
  | "registered"
  | "lastSeen"
  | "items"
>;
type ShareInfo = Pick<
  ShareRow,
  | "code"
  | "owner"
  | "ownerUsername"
  | "includeTodo"
  | "includeNotes"
  | "created"
  | "views"
  | "active"
>;
type AuditEntry = Pick<AuditRow, "at" | "actor" | "action" | "target" | "detail">;
type FriendUser = { id: string; name: string; username: string };

/* ---------- типизированный доступ к server.db (без any) ---------- */

interface RawCollection<T extends { id: string }> {
  /** Mirage 0.1.48 возвращает null, если запись не найдена */
  find(id: string): T | null;
  insert(row: Partial<T> & { id?: string }): T;
  update(id: string, attrs: Partial<T>): T;
  remove(id: string): void;
}

interface DbTable<T extends { id: string }> {
  find(id: string): T | null;
  all(): T[];
  insert(row: Partial<T> & { id?: string }): T;
  update(id: string, attrs: Partial<T>): T;
  remove(id: string): void;
}

/** Коллекции Mirage 0.1.48 — геттеры, возвращающие СВЕЖУЮ копию записей
 *  (снапшот) с примонтированными живыми методами. Захватывать сам снапшот
 *  нельзя — all() застынет. Обращаемся к геттеру db[name] при каждом вызове. */
const wrapCollection = <T extends { id: string }>(db: unknown, name: string): DbTable<T> => {
  const raw = (): RawCollection<T> & T[] =>
    (db as Record<string, RawCollection<T> & T[]>)[name] as RawCollection<T> & T[];
  return {
    all: () => Array.from(raw()),
    find: (id) => raw().find(id),
    insert: (row) => raw().insert(row),
    update: (id, attrs) => raw().update(id, attrs),
    remove: (id) => raw().remove(id),
  };
};

type PolkushkaDb = {
  users: DbTable<UserRow>;
  shares: DbTable<ShareRow>;
  audits: DbTable<AuditRow>;
};

const COLLECTIONS = ["users", "shares", "audits"] as const;

/** Гарантирует наличие коллекций и возвращает типизированный фасад над db */
const dbFacadeOf = (db: unknown): PolkushkaDb => {
  const raw = db as unknown as Record<(typeof COLLECTIONS)[number], unknown> & {
    createCollection: (name: string) => void;
  };
  for (const name of COLLECTIONS) {
    if (raw[name] === undefined) raw.createCollection(name);
  }
  return {
    users: wrapCollection<UserRow>(raw, "users"),
    shares: wrapCollection<ShareRow>(raw, "shares"),
    audits: wrapCollection<AuditRow>(raw, "audits"),
  };
};

/* ---------- разбор и валидация JSON тела запроса ---------- */

const parseBody = (request: Request): Record<string, unknown> => {
  try {
    const parsed: unknown = JSON.parse(request.requestBody);
    if (parsed !== null && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
  } catch {
    // пустое или битое тело трактуем как {}
  }
  return {};
};

const asString = (value: unknown): string | undefined =>
  typeof value === "string" ? value : undefined;

const toNum = (value: unknown): number | undefined => {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() !== "" && Number.isFinite(Number(value)))
    return Number(value);
  return undefined;
};

const asBoolean = (value: unknown): boolean | undefined =>
  typeof value === "boolean" ? value : undefined;

const asMediaType = (value: unknown): MediaType | undefined => {
  if (typeof value === "string" && (MEDIA_TYPE_KEYS as readonly string[]).includes(value)) {
    return value as MediaType;
  }
  return undefined;
};

const asItemStatus = (value: unknown): ItemStatus | undefined => {
  if (typeof value === "string" && (ITEM_STATUS_KEYS as readonly string[]).includes(value)) {
    return value as ItemStatus;
  }
  return undefined;
};

const asRole = (value: unknown): Role | undefined => {
  const role = asString(value);
  return role === "admin" || role === "user" ? role : undefined;
};

/* ---------- HTTP-ответы (только Mirage Response) ---------- */

const ok = (data: string | {}, status = 200): Response =>
  new Response(status, { "Content-Type": "application/json" }, data);
const notFound = (error: string): Response => ok({ error }, 404);
const badRequest = (error: string): Response => ok({ error }, 400);
const noContent = (): Response => new Response(204);

/* ---------- SEED полки текущего пользователя — дословно из демо app.js ---------- */

const SEED: MediaItem[] = [
  {
    id: "b1",
    type: "book",
    title: "Дюна",
    creator: "Фрэнк Герберт",
    year: 1965,
    genre: "фантастика",
    total: 672,
    progress: 552,
    status: "doing",
    rating: 0,
    added: "2026-10-18",
    finished: null,
    last: "2026-12-06",
    fav: true,
    notes: "Читать по 30 страниц за вечер — идёт ровно.",
  },
  {
    id: "b2",
    type: "book",
    title: "Мастер и Маргарита",
    creator: "Михаил Булгаков",
    year: 1940,
    genre: "классика",
    total: 480,
    progress: 480,
    status: "done",
    rating: 5,
    added: "2026-06-02",
    finished: "2026-08-14",
    last: null,
    fav: false,
    notes: "",
  },
  {
    id: "b3",
    type: "book",
    title: "Пикник на обочине",
    creator: "Аркадий и Борис Стругацкие",
    year: 1972,
    genre: "фантастика",
    total: 256,
    progress: 256,
    status: "done",
    rating: 4,
    added: "2026-09-01",
    finished: "2026-09-20",
    last: null,
    fav: false,
    notes: "",
  },
  {
    id: "b4",
    type: "book",
    title: "Коллекционер",
    creator: "Джон Фаулз",
    year: 1963,
    genre: "триллер",
    total: 416,
    progress: 190,
    status: "paused",
    rating: 0,
    added: "2026-07-11",
    finished: null,
    last: "2026-08-02",
    fav: false,
    notes: "",
  },
  {
    id: "b5",
    type: "book",
    title: "Над пропастью во ржи",
    creator: "Дж. Д. Сэлинджер",
    year: 1951,
    genre: "классика",
    total: 272,
    progress: 272,
    status: "done",
    rating: 4,
    added: "2026-05-10",
    finished: "2026-05-30",
    last: null,
    fav: false,
    notes: "",
  },
  {
    id: "b6",
    type: "book",
    title: "Три товарища",
    creator: "Эрих Мария Ремарк",
    year: 1936,
    genre: "классика",
    total: 384,
    progress: 384,
    status: "done",
    rating: 5,
    added: "2026-03-01",
    finished: "2026-03-22",
    last: null,
    fav: false,
    notes: "",
  },
  {
    id: "b7",
    type: "book",
    title: "Игра в бисер",
    creator: "Герман Гессе",
    year: 1943,
    genre: "классика",
    total: 640,
    progress: 0,
    status: "todo",
    rating: 0,
    added: "2026-11-20",
    finished: null,
    last: null,
    fav: false,
    notes: "",
  },
  {
    id: "b8",
    type: "book",
    title: "Марсианин",
    creator: "Энди Вейер",
    year: 2011,
    genre: "фантастика",
    total: 416,
    progress: 416,
    status: "done",
    rating: 4,
    added: "2026-01-04",
    finished: "2026-01-25",
    last: null,
    fav: false,
    notes: "",
  },
  {
    id: "b9",
    type: "book",
    title: "Краткая история времени",
    creator: "Стивен Хокинг",
    year: 1988,
    genre: "нон-фикшн",
    total: 256,
    progress: 96,
    status: "doing",
    rating: 0,
    added: "2026-09-28",
    finished: null,
    last: "2026-11-30",
    fav: false,
    notes: "",
  },
  {
    id: "b10",
    type: "book",
    title: "Финансист",
    creator: "Теодор Драйзер",
    year: 1912,
    genre: "классика",
    total: 512,
    progress: 0,
    status: "todo",
    rating: 0,
    added: "2026-06-15",
    finished: null,
    last: null,
    fav: false,
    notes: "",
  },
  {
    id: "b11",
    type: "book",
    title: "Дом, в котором…",
    creator: "Мариам Петросян",
    year: 2009,
    genre: "современная проза",
    total: 960,
    progress: 320,
    status: "paused",
    rating: 0,
    added: "2026-04-02",
    finished: null,
    last: "2026-05-14",
    fav: false,
    notes: "",
  },
  {
    id: "b12",
    type: "book",
    title: "Шантарам",
    creator: "Грегори Дэвид Робертс",
    year: 2003,
    genre: "современная проза",
    total: 832,
    progress: 0,
    status: "todo",
    rating: 0,
    added: "2026-10-05",
    finished: null,
    last: null,
    fav: false,
    notes: "",
  },
  {
    id: "b13",
    type: "book",
    title: "451° по Фаренгейту",
    creator: "Рэй Брэдбери",
    year: 1953,
    genre: "фантастика",
    total: 208,
    progress: 208,
    status: "done",
    rating: 5,
    added: "2026-02-01",
    finished: "2026-02-14",
    last: null,
    fav: false,
    notes: "",
  },
  {
    id: "b14",
    type: "book",
    title: "Убийство в «Восточном экспрессе»",
    creator: "Агата Кристи",
    year: 1934,
    genre: "детектив",
    total: 288,
    progress: 288,
    status: "done",
    rating: 4,
    added: "2026-10-26",
    finished: "2026-11-08",
    last: null,
    fav: false,
    notes: "",
  },

  {
    id: "s1",
    type: "series",
    title: "Тьма",
    creator: "Баран бо Одар",
    year: 2017,
    genre: "детектив",
    total: 26,
    progress: 14,
    status: "doing",
    rating: 0,
    added: "2026-10-25",
    finished: null,
    last: "2026-12-07",
    fav: true,
    notes: "Смотреть с генеалогическим древом под рукой.",
  },
  {
    id: "s2",
    type: "series",
    title: "Офис",
    creator: "Грег Дэниелс",
    year: 2005,
    genre: "комедия",
    total: 201,
    progress: 88,
    status: "doing",
    rating: 0,
    added: "2026-05-04",
    finished: null,
    last: "2026-11-24",
    fav: false,
    notes: "",
  },
  {
    id: "s3",
    type: "series",
    title: "Во все тяжкие",
    creator: "Винс Гиллиган",
    year: 2008,
    genre: "драма",
    total: 62,
    progress: 62,
    status: "done",
    rating: 5,
    added: "2026-07-20",
    finished: "2026-10-03",
    last: null,
    fav: false,
    notes: "",
  },
  {
    id: "s4",
    type: "series",
    title: "Чернобыль",
    creator: "Крейг Мазин",
    year: 2019,
    genre: "драма",
    total: 5,
    progress: 5,
    status: "done",
    rating: 5,
    added: "2026-11-01",
    finished: "2026-11-05",
    last: null,
    fav: false,
    notes: "",
  },
  {
    id: "s5",
    type: "series",
    title: "Друзья",
    creator: "Марта Кауффман, Дэвид Крейн",
    year: 1994,
    genre: "комедия",
    total: 236,
    progress: 120,
    status: "doing",
    rating: 0,
    added: "2026-02-10",
    finished: null,
    last: "2026-11-18",
    fav: false,
    notes: "",
  },
  {
    id: "s6",
    type: "series",
    title: "Игра в кальмара",
    creator: "Хван Дон Хёк",
    year: 2021,
    genre: "триллер",
    total: 9,
    progress: 9,
    status: "done",
    rating: 4,
    added: "2026-04-10",
    finished: "2026-04-15",
    last: null,
    fav: false,
    notes: "",
  },
  {
    id: "s7",
    type: "series",
    title: "Одни из нас",
    creator: "Крейг Мазин",
    year: 2023,
    genre: "драма",
    total: 7,
    progress: 4,
    status: "doing",
    rating: 0,
    added: "2026-11-30",
    finished: null,
    last: "2026-12-03",
    fav: false,
    notes: "",
  },
  {
    id: "s8",
    type: "series",
    title: "Тед Лассо",
    creator: "Билл Лоуренс",
    year: 2020,
    genre: "комедия",
    total: 34,
    progress: 0,
    status: "todo",
    rating: 0,
    added: "2026-08-30",
    finished: null,
    last: null,
    fav: false,
    notes: "",
  },
  {
    id: "s9",
    type: "series",
    title: "Твин Пикс",
    creator: "Дэвид Линч, Марк Фрост",
    year: 1990,
    genre: "детектив",
    total: 30,
    progress: 8,
    status: "paused",
    rating: 0,
    added: "2026-03-12",
    finished: null,
    last: "2026-04-01",
    fav: false,
    notes: "",
  },
  {
    id: "s10",
    type: "series",
    title: "Шерлок",
    creator: "Стивен Моффат, Марк Гэтисс",
    year: 2010,
    genre: "детектив",
    total: 13,
    progress: 13,
    status: "done",
    rating: 5,
    added: "2026-06-05",
    finished: "2026-06-18",
    last: null,
    fav: false,
    notes: "",
  },
  {
    id: "s11",
    type: "series",
    title: "Лучше звоните Солу",
    creator: "Винс Гиллиган, Питер Гулд",
    year: 2015,
    genre: "драма",
    total: 63,
    progress: 0,
    status: "todo",
    rating: 0,
    added: "2026-09-10",
    finished: null,
    last: null,
    fav: false,
    notes: "",
  },

  {
    id: "f1",
    type: "film",
    title: "Криминальное чтиво",
    creator: "Квентин Тарантино",
    year: 1994,
    genre: "криминал",
    total: 154,
    progress: 154,
    status: "done",
    rating: 5,
    added: "2026-11-18",
    finished: "2026-11-22",
    last: null,
    fav: false,
    notes: "",
  },
  {
    id: "f2",
    type: "film",
    title: "Интерстеллар",
    creator: "Кристофер Нолан",
    year: 2014,
    genre: "фантастика",
    total: 169,
    progress: 169,
    status: "done",
    rating: 5,
    added: "2026-09-08",
    finished: "2026-09-12",
    last: null,
    fav: false,
    notes: "",
  },
  {
    id: "f3",
    type: "film",
    title: "Побег из Шоушенка",
    creator: "Фрэнк Дарабонт",
    year: 1994,
    genre: "драма",
    total: 142,
    progress: 142,
    status: "done",
    rating: 5,
    added: "2026-03-05",
    finished: "2026-03-08",
    last: null,
    fav: false,
    notes: "",
  },
  {
    id: "f4",
    type: "film",
    title: "Тайная жизнь Уолтера Митти",
    creator: "Бен Стиллер",
    year: 2013,
    genre: "комедия",
    total: 114,
    progress: 0,
    status: "todo",
    rating: 0,
    added: "2026-10-30",
    finished: null,
    last: null,
    fav: false,
    notes: "",
  },
  {
    id: "f5",
    type: "film",
    title: "Бегущий по лезвию 2049",
    creator: "Дени Вильнёв",
    year: 2017,
    genre: "фантастика",
    total: 164,
    progress: 164,
    status: "done",
    rating: 4,
    added: "2026-10-16",
    finished: "2026-10-20",
    last: null,
    fav: false,
    notes: "",
  },
  {
    id: "f6",
    type: "film",
    title: "Джентльмены",
    creator: "Гай Ричи",
    year: 2019,
    genre: "криминал",
    total: 113,
    progress: 40,
    status: "doing",
    rating: 0,
    added: "2026-12-04",
    finished: null,
    last: "2026-12-07",
    fav: false,
    notes: "Начал в дороге, досмотреть до конца недели.",
  },
  {
    id: "f7",
    type: "film",
    title: "Империя наносит ответный удар",
    creator: "Ирвин Кершнер",
    year: 1980,
    genre: "фантастика",
    total: 124,
    progress: 0,
    status: "todo",
    rating: 0,
    added: "2026-11-12",
    finished: null,
    last: null,
    fav: false,
    notes: "",
  },
  {
    id: "f8",
    type: "film",
    title: "1+1",
    creator: "Оливье Накаш, Эрик Толедано",
    year: 2011,
    genre: "драма",
    total: 112,
    progress: 112,
    status: "done",
    rating: 4,
    added: "2026-07-27",
    finished: "2026-07-30",
    last: null,
    fav: false,
    notes: "",
  },
  {
    id: "f9",
    type: "film",
    title: "Остров проклятых",
    creator: "Мартин Скорсезе",
    year: 2010,
    genre: "триллер",
    total: 138,
    progress: 0,
    status: "todo",
    rating: 0,
    added: "2026-07-02",
    finished: null,
    last: null,
    fav: false,
    notes: "",
  },
  {
    id: "f10",
    type: "film",
    title: "Большой Лебовски",
    creator: "Джоэл и Итан Коэн",
    year: 1998,
    genre: "комедия",
    total: 117,
    progress: 117,
    status: "done",
    rating: 3,
    added: "2026-01-15",
    finished: "2026-01-19",
    last: null,
    fav: false,
    notes: "",
  },
  {
    id: "f11",
    type: "film",
    title: "Паразиты",
    creator: "Пон Джун Хо",
    year: 2019,
    genre: "триллер",
    total: 132,
    progress: 132,
    status: "done",
    rating: 5,
    added: "2026-12-01",
    finished: "2026-12-05",
    last: null,
    fav: true,
    notes: "",
  },
  {
    id: "f12",
    type: "film",
    title: "Довод",
    creator: "Кристофер Нолан",
    year: 2020,
    genre: "фантастика",
    total: 150,
    progress: 0,
    status: "todo",
    rating: 0,
    added: "2026-05-22",
    finished: null,
    last: null,
    fav: false,
    notes: "",
  },
  {
    id: "f13",
    type: "film",
    title: "Список Шиндлера",
    creator: "Стивен Спилберг",
    year: 1993,
    genre: "драма",
    total: 195,
    progress: 0,
    status: "todo",
    rating: 0,
    added: "2026-02-20",
    finished: null,
    last: null,
    fav: false,
    notes: "",
  },
  {
    id: "f14",
    type: "film",
    title: "Матрица",
    creator: "Лана и Лилли Вачовски",
    year: 1999,
    genre: "фантастика",
    total: 136,
    progress: 136,
    status: "done",
    rating: 5,
    added: "2026-08-24",
    finished: "2026-08-27",
    last: null,
    fav: false,
    notes: "",
  },

  {
    id: "g1",
    type: "game",
    title: "Hollow Knight",
    creator: "Team Cherry",
    year: 2017,
    genre: "метроидвания",
    total: 40,
    progress: 18,
    status: "doing",
    rating: 0,
    added: "2026-10-02",
    finished: null,
    last: "2026-12-06",
    fav: true,
    notes: "Застрял на Барьере Слёз.",
  },
  {
    id: "g2",
    type: "game",
    title: "Ведьмак 3: Дикая Охота",
    creator: "CD Projekt RED",
    year: 2015,
    genre: "RPG",
    total: 100,
    progress: 64,
    status: "doing",
    rating: 0,
    added: "2026-08-17",
    finished: null,
    last: "2026-11-26",
    fav: false,
    notes: "",
  },
  {
    id: "g3",
    type: "game",
    title: "Hades",
    creator: "Supergiant Games",
    year: 2020,
    genre: "рогалик",
    total: 30,
    progress: 30,
    status: "done",
    rating: 4,
    added: "2026-10-20",
    finished: "2026-11-14",
    last: null,
    fav: false,
    notes: "",
  },
  {
    id: "g4",
    type: "game",
    title: "Portal 2",
    creator: "Valve",
    year: 2011,
    genre: "головоломка",
    total: 9,
    progress: 9,
    status: "done",
    rating: 5,
    added: "2026-02-02",
    finished: "2026-02-08",
    last: null,
    fav: false,
    notes: "",
  },
  {
    id: "g5",
    type: "game",
    title: "Elden Ring",
    creator: "FromSoftware",
    year: 2022,
    genre: "RPG",
    total: 80,
    progress: 22,
    status: "paused",
    rating: 0,
    added: "2026-06-25",
    finished: null,
    last: "2026-07-15",
    fav: false,
    notes: "",
  },
  {
    id: "g6",
    type: "game",
    title: "Stardew Valley",
    creator: "ConcernedApe",
    year: 2016,
    genre: "симулятор",
    total: 80,
    progress: 36,
    status: "doing",
    rating: 0,
    added: "2026-09-05",
    finished: null,
    last: "2026-12-05",
    fav: false,
    notes: "",
  },
  {
    id: "g7",
    type: "game",
    title: "Red Dead Redemption 2",
    creator: "Rockstar Games",
    year: 2018,
    genre: "приключение",
    total: 60,
    progress: 0,
    status: "todo",
    rating: 0,
    added: "2026-11-26",
    finished: null,
    last: null,
    fav: false,
    notes: "",
  },
  {
    id: "g8",
    type: "game",
    title: "Celeste",
    creator: "Extremely OK Games",
    year: 2018,
    genre: "платформер",
    total: 12,
    progress: 12,
    status: "done",
    rating: 4,
    added: "2026-05-10",
    finished: "2026-05-17",
    last: null,
    fav: false,
    notes: "",
  },
  {
    id: "g9",
    type: "game",
    title: "Disco Elysium",
    creator: "ZA/UM",
    year: 2019,
    genre: "RPG",
    total: 30,
    progress: 0,
    status: "todo",
    rating: 0,
    added: "2026-04-18",
    finished: null,
    last: null,
    fav: false,
    notes: "",
  },
  {
    id: "g10",
    type: "game",
    title: "Outer Wilds",
    creator: "Mobius Digital",
    year: 2019,
    genre: "приключение",
    total: 25,
    progress: 6,
    status: "doing",
    rating: 0,
    added: "2026-11-22",
    finished: null,
    last: "2026-11-28",
    fav: false,
    notes: "",
  },
];

/* ---------- генератор админ-каталога — дословно из демо app.js ---------- */

const mulberry = (seed: number): (() => number) => {
  let s = seed;
  return () => {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const TRANSLIT: Record<string, string> = {
  а: "a",
  б: "b",
  в: "v",
  г: "g",
  д: "d",
  е: "e",
  ё: "e",
  ж: "zh",
  з: "z",
  и: "i",
  й: "y",
  к: "k",
  л: "l",
  м: "m",
  н: "n",
  о: "o",
  п: "p",
  р: "r",
  с: "s",
  т: "t",
  у: "u",
  ф: "f",
  х: "h",
  ц: "c",
  ч: "ch",
  ш: "sh",
  щ: "sch",
  ъ: "",
  ы: "y",
  ь: "",
  э: "e",
  ю: "yu",
  я: "ya",
};
const translit = (value: string): string =>
  value
    .toLowerCase()
    .split("")
    .map((c) => TRANSLIT[c] ?? (/[a-z0-9]/.test(c) ? c : ""))
    .join("");

const pick = <T>(rnd: () => number, arr: readonly T[]): T => {
  const value = arr[Math.floor(rnd() * arr.length)];
  return value !== undefined ? value : (arr[0] as T);
};

const ADMIN_NAMES: readonly string[] = [
  "Аня Ковалёва",
  "Борис Мишин",
  "Вера Лунёва",
  "Глеб Осокин",
  "Даша Ремез",
  "Егор Плавин",
  "Женя Соболь",
  "Зина Дубко",
  "Игорь Ватутин",
  "Кира Ясная",
  "Лёша Гронов",
  "Маша Токарева",
  "Ник Северов",
  "Оля Печникова",
  "Паша Гудков",
  "Рита Засова",
  "Сема Вересов",
  "Тома Литвинова",
  "Улла Мороз",
  "Федя Бусыгин",
  "Хоря Стеблова",
  "Цыпа Авдеев",
  "Чара Климов",
  "Шура Дементьев",
  "Эля Романова",
  "Юра Копылов",
  "Яна Ветрова",
  "Артём Жуков",
  "Вика Гончарова",
  "Дима Ларин",
  "Ева Соловьёва",
  "Коля Барсов",
  "Лиза Чаплина",
  "Митя Рогов",
  "Надя Лебедева",
  "Олег Тихонов",
  "Соня Крылова",
  "Тёма Шилов",
  "Фира Зотова",
  "Юля Астахова",
];
const ADMIN_MAIL: readonly string[] = ["gmail.com", "mail.ru", "yandex.ru", "proton.me"];

/**
 * Генератор демо-каталога: 40 пользователей (mulberry(424242), первые два —
 * админы, banned: i%13===5) и 8 публичных ссылок (users.filter(i%4===1)).
 * Порядок вызовов rnd() сохранён 1:1 с демо; служебные поля MediaItem
 * (id/added/last/fav/notes/genre) выводятся детерминированно, без rnd().
 */
const genAdminData = (): { users: UserRow[]; shares: ShareRow[] } => {
  const rnd = mulberry(424242);
  const users: UserRow[] = ADMIN_NAMES.map((name, i) => {
    const username =
      translit(name.split(" ")[0] ?? "") + (i % 9 === 0 ? String(10 + Math.floor(rnd() * 89)) : "");
    const n = 5 + Math.floor(rnd() * 26);
    const items: MediaItem[] = Array.from({ length: n }, (_, k) => {
      const src = pick(rnd, SEED);
      const r = rnd();
      const status: ItemStatus =
        r < 0.25 ? "doing" : r < 0.6 ? "done" : r < 0.85 ? "todo" : r < 0.95 ? "paused" : "dropped";
      const done = status === "done";
      const progress = status === "todo" ? 0 : done ? src.total : Math.floor(rnd() * src.total);
      const rating = done && rnd() < 0.65 ? 3 + Math.floor(rnd() * 3) : 0;
      const finished = done ? dateShift(Math.floor(rnd() * 90)) : null;
      return {
        id: `u${i + 1}-i${k + 1}`,
        type: src.type,
        title: src.title,
        creator: src.creator,
        year: src.year,
        genre: src.genre,
        total: src.total,
        progress,
        status,
        rating,
        added: "", // проставляется ниже датой регистрации — без вызова rnd
        finished,
        last: null,
        fav: false,
        notes: "",
      };
    });
    const regDays = 3 + Math.floor(rnd() * 360);
    const registered = dateShift(regDays);
    const email = `${username}@${pick(rnd, ADMIN_MAIL)}`;
    const lastSeen = dateShift(Math.floor(rnd() * Math.min(30, regDays)));
    for (const item of items) item.added = registered;
    return {
      id: "u" + (i + 1),
      name,
      username,
      email,
      role: i < 2 ? "admin" : "user",
      banned: i % 13 === 5,
      bannedReason: i % 13 === 5 ? "Спам в публичных профилях" : "",
      registered,
      lastSeen,
      items,
    };
  });
  const shares: ShareRow[] = users
    .filter((_, i) => i % 4 === 1)
    .slice(0, 8)
    .map((owner, i) => ({
      id: Math.abs(Math.floor(mulberry(77 + i)() * 1e9))
        .toString(16)
        .slice(0, 8),
      code: Math.abs(Math.floor(mulberry(77 + i)() * 1e9))
        .toString(16)
        .slice(0, 8),
      owner: owner.name,
      ownerUsername: owner.username,
      includeTodo: i % 2 === 0,
      includeNotes: i % 3 === 0,
      created: dateShift(2 + Math.floor(rnd() * 120)),
      views: 10 + Math.floor(rnd() * 900),
      active: i % 5 !== 4,
      list: owner.items.map((item) => ({ ...item })),
    }));
  return { users, shares };
};

/* ---------- константы состояния ---------- */

const AUDIT_LIMIT = 60;
const DEFAULT_PREFS: SharePrefs = { name: "Саша", showTodo: false, showNotes: false };
const DEFAULT_LINKS: FriendLinks = { friends: [], incoming: [], outgoing: [] };

/** Текущий пользователь: полка = SEED, дефолты настроек шеринга и друзей как в демо */
const ME_ROW: UserRow = {
  id: "u0",
  name: "Саша",
  username: "sasha",
  email: "",
  role: "user",
  banned: false,
  bannedReason: "",
  registered: "",
  lastSeen: "",
  items: SEED.map((item) => ({ ...item })),
  sharePrefs: { ...DEFAULT_PREFS },
  friendLinks: { friends: ["u5", "u9"], incoming: ["u12"], outgoing: [] },
};

const seedMockData = (db: PolkushkaDb): void => {
  // ВАЖНО: Mirage 0.1.48 возвращает null (не undefined), когда запись не найдена
  const found = db.users.find("u0");
  if (found != null) return; // идемпотентность
  db.users.insert(ME_ROW);
  const generated = genAdminData();
  for (const row of generated.users) db.users.insert(row);
  for (const share of generated.shares) db.shares.insert(share);
};

/* ---------- мапперы ответов ---------- */

const toAdminUser = (row: UserRow): AdminUser => {
  const { id, name, username, email, role, banned, bannedReason, registered, lastSeen, items } =
    row;
  return { id, name, username, email, role, banned, bannedReason, registered, lastSeen, items };
};

const toShareInfo = (row: ShareRow): ShareInfo => {
  const { code, owner, ownerUsername, includeTodo, includeNotes, created, views, active } = row;
  return { code, owner, ownerUsername, includeTodo, includeNotes, created, views, active };
};

const toAuditEntry = (row: AuditRow): AuditEntry => {
  const { at, actor, action, target, detail } = row;
  return { at, actor, action, target, detail };
};

const toFriendUser = (row: UserRow): FriendUser => ({
  id: row.id,
  name: row.name,
  username: row.username,
});

/**
 * Поднимает мок-сервер Mirage (namespace /api). Данные — на server.db
 * (Mirage ORM), модели user/share/audit объявлены; маршруты отдают сырые
 * сущности по контракту из бандла.
 */
export const makeServer = ({ environment = "development" }: { environment?: string }) => {
  const server = createServer({
    environment,
    namespace: "/api",
    timing: 150, // в environment 'test' Mirage сам сбрасывает в 0

    seeds(server) {
      // Сиды обязаны жить в этом хуке: Mirage вызывает его ПОСЛЕ emptyData(),
      // а всё вставленное в routes() затирается loadFixtures() перед этим хуком.
      try {
        seedMockData(dbFacadeOf(server.db));
      } catch (e) {
        console.error("mirage-server: seed failed", e);
        throw e;
      }
    },

    routes() {
      const db = dbFacadeOf(this.db);
      const me = (): UserRow => {
        const row = db.users.find("u0");
        if (!row) throw new Error("mirage-server: пользователь u0 не засеян");
        return row;
      };
      const findUser = (id: string): UserRow | null => db.users.find(id);
      const adminUsers = (): UserRow[] => db.users.all().filter((row) => row.id !== "u0");
      const linksOf = (row: UserRow): FriendLinks => row.friendLinks ?? DEFAULT_LINKS;
      const prefsOf = (row: UserRow): SharePrefs => row.sharePrefs ?? DEFAULT_PREFS;
      const resolveFriends = (ids: string[]): FriendUser[] =>
        ids.flatMap((id) => {
          const row = findUser(id);
          return row ? [toFriendUser(row)] : [];
        });

      const setMeItems = (items: MediaItem[]): void => {
        db.users.update("u0", { items });
      };

      /** Журнал модератора: новый сверху, хранить до 60 записей (как в демо). */
      const logAudit = (action: string, target: string, detail = ""): void => {
        db.audits.insert({ at: todayIso, actor: me().name, action, target, detail });
        const rows = db.audits.all();
        while (rows.length > AUDIT_LIMIT) {
          const oldest = rows[0];
          if (!oldest) break;
          db.audits.remove(oldest.id);
          rows.shift();
        }
      };

      const randomCode = (): string =>
        Math.floor(Math.random() * 0xffffffff)
          .toString(16)
          .padStart(8, "0")
          .slice(0, 8);
      const uniqueShareCode = (): string => {
        let code = randomCode();
        while (db.shares.find(code) != null) code = randomCode();
        return code;
      };

      /* ----- сессия ----- */

      this.get("/me", () => {
        const row = me();
        return ok({ id: row.id, name: row.name, username: row.username });
      });

      this.patch("/me", (_schema, request) => {
        const rawName = parseBody(request).name;
        if (rawName !== undefined) {
          const name = (asString(rawName) ?? "").trim();
          if (!name) return badRequest("name не может быть пустым");
          db.users.update("u0", { name });
        }
        const row = me();
        return ok({ id: row.id, name: row.name, username: row.username });
      });

      /* ----- полка ----- */

      this.get("/items", () => ok([...me().items]));

      this.post("/items", (_schema, request) => {
        const meRow = me();
        const body = parseBody(request);

        const type = asMediaType(body.type);
        if (!type) return badRequest("Поле type обязательно: book | series | film | game");
        const title = (asString(body.title) ?? "").trim();
        if (!title) return badRequest("Поле title обязательно");

        const rawStatus = body.status;
        const status = asItemStatus(rawStatus);
        if (rawStatus !== undefined && status === undefined)
          return badRequest("Неизвестный статус");

        const rawTotal = body.total;
        const total = toNum(rawTotal);
        if (rawTotal !== undefined && (total === undefined || total < 0)) {
          return badRequest("total должен быть неотрицательным числом");
        }

        const rawYear = body.year;
        const year = toNum(rawYear);
        if (rawYear !== undefined && year === undefined)
          return badRequest("year должен быть числом");

        const itemTotal = total ?? 0;
        const itemStatus: ItemStatus = status ?? "todo";
        // как addForm демо: done ⇒ progress=total + finished=today; doing ⇒ last=today
        const item: MediaItem = {
          id: "i" + Date.now().toString(36),
          type,
          title,
          creator: (asString(body.creator) ?? "").trim() || "—",
          year: year ?? null,
          genre: (asString(body.genre) ?? "").trim(),
          total: itemTotal,
          progress: itemStatus === "done" && itemTotal > 0 ? itemTotal : 0,
          status: itemStatus,
          rating: 0,
          added: todayIso,
          finished: itemStatus === "done" ? todayIso : null,
          last: itemStatus === "doing" ? todayIso : null,
          fav: false,
          notes: "",
        };
        setMeItems([item, ...meRow.items]);
        return ok(item, 201);
      });

      this.patch("/items/:id", (_schema, request) => {
        const id = request.params["id"] ?? "";
        const items = me().items;
        const index = items.findIndex((item) => item.id === id);
        const current = items[index];
        if (index < 0 || !current) return notFound("Позиция не найдена");

        const body = parseBody(request);
        const next: MediaItem = { ...current };

        const rawTotal = body.total;
        const total = toNum(rawTotal);
        if (rawTotal !== undefined && (total === undefined || total < 0)) {
          return badRequest("total должен быть неотрицательным числом");
        }

        const rawProgress = body.progress;
        const progress = toNum(rawProgress);
        if (rawProgress !== undefined && (progress === undefined || progress < 0)) {
          return badRequest("progress должен быть неотрицательным числом");
        }

        const rawStatus = body.status;
        const status = asItemStatus(rawStatus);
        if (rawStatus !== undefined && status === undefined)
          return badRequest("Неизвестный статус");

        const rawRating = body.rating;
        const rating = toNum(rawRating);
        if (
          rawRating !== undefined &&
          (rating === undefined || !Number.isInteger(rating) || rating < 0 || rating > 5)
        ) {
          return badRequest("rating — целое число от 0 до 5");
        }

        const rawFav = body.fav;
        const fav = asBoolean(rawFav);
        if (rawFav !== undefined && fav === undefined) return badRequest("fav должен быть boolean");

        const rawNotes = body.notes;
        const notes = asString(rawNotes);
        if (rawNotes !== undefined && notes === undefined)
          return badRequest("notes должен быть строкой");

        if (total !== undefined) next.total = total;
        if (progress !== undefined) next.progress = progress;
        if (rating !== undefined) next.rating = rating;
        if (fav !== undefined) next.fav = fav;
        if (notes !== undefined) next.notes = notes;

        // инварианты демо по статусу
        if (status !== undefined) {
          next.status = status;
          if (status === "done") {
            next.finished = todayIso;
            if (next.total > 0) next.progress = next.total;
          } else {
            next.finished = null;
            if (status === "doing") next.last = todayIso;
          }
        }
        // любое изменение прогресса — активность сейчас (демо: bump() ставит last)
        if (progress !== undefined || status === "doing") next.last = todayIso;

        // клэмп прогресса в границы 0..total (при total > 0)
        if (next.total > 0) next.progress = Math.max(0, Math.min(next.total, next.progress));

        setMeItems(items.map((item, i) => (i === index ? next : item)));
        return ok(next);
      });

      this.delete("/items/:id", (_schema, request) => {
        const id = request.params["id"] ?? "";
        const items = me().items;
        if (!items.some((item) => item.id === id)) return notFound("Позиция не найдена");
        setMeItems(items.filter((item) => item.id !== id));
        return noContent();
      });

      /* ----- публичный профиль ----- */

      this.get("/share/me", () => {
        const prefs = prefsOf(me());
        return ok({ name: prefs.name, showTodo: prefs.showTodo, showNotes: prefs.showNotes });
      });

      this.patch("/share/me", (_schema, request) => {
        const body = parseBody(request);
        const prefs: SharePrefs = { ...prefsOf(me()) };

        const name = (asString(body.name) ?? "").trim();
        if (body.name !== undefined && !name) return badRequest("name не может быть пустым");
        if (body.name !== undefined) prefs.name = name;

        const rawShowTodo = body.showTodo;
        const showTodo = asBoolean(rawShowTodo);
        if (rawShowTodo !== undefined && showTodo === undefined)
          return badRequest("showTodo должен быть boolean");
        if (showTodo !== undefined) prefs.showTodo = showTodo;

        const rawShowNotes = body.showNotes;
        const showNotes = asBoolean(rawShowNotes);
        if (rawShowNotes !== undefined && showNotes === undefined)
          return badRequest("showNotes должен быть boolean");
        if (showNotes !== undefined) prefs.showNotes = showNotes;

        db.users.update("u0", { sharePrefs: prefs });
        return ok({ name: prefs.name, showTodo: prefs.showTodo, showNotes: prefs.showNotes });
      });

      this.post("/share", () => {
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
          created: todayIso,
          views: 0,
          active: true,
          list: meRow.items.map((item) => ({ ...item })), // снимок полки на момент ссылки
        };
        db.shares.insert(share);
        return ok({ code: share.code, createdAt: share.created }, 201);
      });

      this.get("/share/:code", (_schema, request) => {
        const code = request.params["code"] ?? "";
        const share = db.shares.find(code);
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
      });

      /* ----- друзья ----- */

      this.get("/friends", () => {
        const links = linksOf(me());
        return ok({
          friends: resolveFriends(links.friends),
          incoming: resolveFriends(links.incoming),
          outgoing: resolveFriends(links.outgoing),
        });
      });

      this.post("/friends", (_schema, request) => {
        const meRow = me();
        const links = linksOf(meRow);
        const id = asString(parseBody(request).id);
        if (!id) return badRequest("Не передан id пользователя");
        if (id === meRow.id) return badRequest("Нельзя добавить в друзья самого себя");
        const row = findUser(id);
        if (!row) return notFound("Пользователь не найден");
        if (links.friends.includes(id)) return badRequest("Пользователь уже в друзьях");
        db.users.update("u0", {
          friendLinks: {
            friends: [...links.friends, id],
            incoming: links.incoming.filter((x) => x !== id),
            outgoing: links.outgoing,
          },
        });
        return ok(toFriendUser(row), 201);
      });

      this.delete("/friends/:id", (_schema, request) => {
        const links = linksOf(me());
        const id = request.params["id"] ?? "";
        if (!links.friends.includes(id)) return notFound("Пользователя нет в друзьях");
        db.users.update("u0", {
          friendLinks: { ...links, friends: links.friends.filter((x) => x !== id) },
        });
        return noContent();
      });

      // статические пути (/feed, /discover) — до параметрического /friends/:id
      this.get("/friends/feed", () => {
        const links = linksOf(me());
        const feed = links.friends
          .flatMap((id) => {
            const row = findUser(id);
            return row ? [row] : [];
          })
          .flatMap((row) =>
            row.items
              .filter((item) => item.status === "done" && item.finished !== null)
              .map((item) => ({ user: toFriendUser(row), item })),
          )
          .sort((a, b) => (b.item.finished ?? "").localeCompare(a.item.finished ?? ""))
          .slice(0, 8);
        return ok(feed);
      });

      this.get("/friends/discover", (_schema, request) => {
        const links = linksOf(me());
        const known = new Set([...links.friends, ...links.incoming, ...links.outgoing]);
        const rawQ = request.queryParams["q"];
        const q = typeof rawQ === "string" ? rawQ.trim().toLowerCase() : "";
        const found = adminUsers()
          .filter(
            (row) =>
              !known.has(row.id) && (!q || `${row.name} ${row.username}`.toLowerCase().includes(q)),
          )
          .slice(0, 6)
          .map(toFriendUser);
        return ok(found);
      });

      this.get("/friends/:id", (_schema, request) => {
        const row = findUser(request.params["id"] ?? "");
        if (!row) return notFound("Пользователь не найден");
        return ok({ ...toFriendUser(row), items: row.items });
      });

      const applyFriendRequest = (request: Request, accept: boolean): Response => {
        const links = linksOf(me());
        const id = request.params["id"] ?? "";
        if (!links.incoming.includes(id)) return notFound("Заявка не найдена");
        db.users.update("u0", {
          friendLinks: {
            friends: accept ? [...links.friends, id] : links.friends,
            incoming: links.incoming.filter((x) => x !== id),
            outgoing: links.outgoing,
          },
        });
        return noContent();
      };
      this.post("/friend-requests/:id/accept", (_schema, request) =>
        applyFriendRequest(request, true),
      );
      this.post("/friend-requests/:id/decline", (_schema, request) =>
        applyFriendRequest(request, false),
      );

      /* ----- админ-панель ----- */

      this.get("/admin/users", () => ok(adminUsers().map(toAdminUser)));

      this.get("/admin/users/:id", (_schema, request) => {
        const row = findUser(request.params["id"] ?? "");
        return row ? ok(toAdminUser(row)) : notFound("Пользователь не найден");
      });

      this.patch("/admin/users/:id", (_schema, request) => {
        const id = request.params["id"] ?? "";
        const row = findUser(id);
        if (!row) return notFound("Пользователь не найден");
        const body = parseBody(request);

        const rawRole = body.role;
        const role = asRole(rawRole);
        if (rawRole !== undefined && role === undefined)
          return badRequest("role должен быть «admin» или «user»");

        const rawBanned = body.banned;
        const banned = asBoolean(rawBanned);
        if (rawBanned !== undefined && banned === undefined)
          return badRequest("banned должен быть boolean");

        const bannedReason = asString(body.bannedReason);

        const attrs: Partial<UserRow> = {};
        if (role !== undefined) attrs.role = role;
        if (banned !== undefined) {
          attrs.banned = banned;
          if (banned) attrs.bannedReason = bannedReason ?? "Заблокирован модератором";
          else attrs.bannedReason = "";
        } else if (bannedReason !== undefined) {
          attrs.bannedReason = bannedReason;
        }
        const fresh = db.users.update(id, attrs);

        // журнал — только по фактическим изменениям
        if (banned !== undefined && banned !== row.banned) {
          logAudit(banned ? "ban" : "unban", row.name, fresh.bannedReason);
        }
        if (role !== undefined && role !== row.role) {
          logAudit(role === "admin" ? "promote" : "demote", row.name);
        }
        return ok(toAdminUser(fresh));
      });

      this.delete("/admin/users/:id/items", (_schema, request) => {
        const id = request.params["id"] ?? "";
        const row = findUser(id);
        if (!row) return notFound("Пользователь не найден");
        const fresh = db.users.update(id, { items: [] });
        logAudit("clear_shelf", row.name);
        return ok(toAdminUser(fresh));
      });

      this.delete("/admin/users/:id", (_schema, request) => {
        const id = request.params["id"] ?? "";
        const row = findUser(id);
        if (!row) return notFound("Пользователь не найден");
        db.users.remove(id);
        logAudit("delete_user", row.name);
        return noContent();
      });

      this.get("/admin/shares", () => ok(db.shares.all().map(toShareInfo)));

      this.patch("/admin/shares/:code", (_schema, request) => {
        const code = request.params["code"] ?? "";
        const share = db.shares.find(code);
        if (!share) return notFound("Ссылка не найдена");
        const rawActive = parseBody(request).active;
        const active = asBoolean(rawActive);
        if (rawActive !== undefined && active === undefined)
          return badRequest("active должен быть boolean");
        const nextActive = active ?? !share.active; // без явного значения — toggle
        if (nextActive !== share.active) {
          const fresh = db.shares.update(code, { active: nextActive });
          logAudit(nextActive ? "share_restore" : "share_revoke", share.owner, code);
          return ok(toShareInfo(fresh));
        }
        return ok(toShareInfo(share));
      });

      this.get("/admin/audit", () => ok([...db.audits.all()].reverse().map(toAuditEntry)));

      this.post("/admin/demo/regen", () => {
        const generated = genAdminData();
        for (const row of adminUsers()) db.users.remove(row.id);
        for (const share of db.shares.all()) db.shares.remove(share.code);
        for (const row of generated.users) db.users.insert(row);
        for (const share of generated.shares) db.shares.insert(share);
        logAudit("regen_demo", "демо-данные"); // журнал при регенерации сохраняется
        return ok({ users: generated.users.length, shares: generated.shares.length });
      });
    },
  });

  return server;
};
