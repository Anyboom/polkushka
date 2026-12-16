/**
 * Генератор демо-каталога на faker с русской локалью (имена, подписи).
 * Детерминирован: `fakerRU.seed(424242)` — данные одинаковы при каждой
 * перезагрузке страницы. Полки собираются из сидов `SEED` (реальные названия),
 * случайные статусы/прогрессы/даты — от faker.
 */
import { fakerRU } from "@faker-js/faker";
import type { ItemStatus, MediaItem } from "@/common/types/media";

import type { ShareRow, UserRow } from "./types";
import { SEED } from "./shelf-seed";

const int = (min: number, max: number): number => fakerRU.number.int({ min, max });
const float = (): number => fakerRU.number.float({ min: 0, max: 1 });
const daysAgoIso = (days: number): string => {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().slice(0, 10);
};

/** Транслит для логина: «Аня» → «anya» (латиница, как принято в логинах) */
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

const statusOf = (): ItemStatus => {
  const r = float();
  return r < 0.25
    ? "doing"
    : r < 0.6
      ? "done"
      : r < 0.85
        ? "todo"
        : r < 0.95
          ? "paused"
          : "dropped";
};

const shelfOf = (userId: string, registered: string): MediaItem[] => {
  const count = int(5, 30);
  return Array.from({ length: count }, (_, k) => {
    const src = SEED[int(0, SEED.length - 1)] ?? SEED[0];
    if (!src) throw new Error("catalog: SEED пуст");
    const status = statusOf();
    const done = status === "done";
    return {
      id: `${userId}-i${k + 1}`,
      type: src.type,
      title: src.title,
      creator: src.creator,
      year: src.year,
      genre: src.genre,
      total: src.total,
      progress: status === "todo" ? 0 : done ? src.total : int(0, src.total),
      status,
      rating: done && float() < 0.65 ? int(3, 5) : 0,
      added: registered,
      finished: done ? daysAgoIso(int(0, 89)) : null,
      last: null,
      fav: false,
      notes: "",
    };
  });
};

export const CATALOG_SIZE = 40;

export function genCatalog(): { users: UserRow[]; shares: ShareRow[] } {
  // фиксируем сид — каталог одинаков при каждой перезагрузке страницы
  fakerRU.seed(424242);

  const users: UserRow[] = Array.from({ length: CATALOG_SIZE }, (_, i) => {
    const name = fakerRU.person.fullName();
    const username = translit(name.split(" ")[0] ?? "") + (i % 9 === 0 ? String(int(10, 99)) : "");
    const registered = daysAgoIso(int(3, 362));
    return {
      id: `u${i + 1}`,
      name,
      username,
      email: `${username}@${fakerRU.internet.domainName()}`,
      role: i < 2 ? "admin" : "user",
      banned: i % 13 === 5,
      bannedReason: i % 13 === 5 ? "Спам в публичных профилях" : "",
      registered,
      lastSeen: daysAgoIso(int(0, 29)),
      items: shelfOf(`u${i + 1}`, registered),
    };
  });

  const shares: ShareRow[] = users
    .filter((_, i) => i % 4 === 1)
    .slice(0, 8)
    .map((owner, i) => {
      const code = fakerRU.string.alphanumeric({ casing: "lower", length: 8 });
      return {
        id: code,
        code,
        owner: owner.name,
        ownerUsername: owner.username,
        includeTodo: i % 2 === 0,
        includeNotes: i % 3 === 0,
        created: daysAgoIso(int(2, 121)),
        views: int(10, 909),
        active: i % 5 !== 4,
        list: owner.items.map((item) => ({ ...item })),
      };
    });

  return { users, shares };
}
