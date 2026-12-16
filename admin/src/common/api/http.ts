import { ofetch } from "ofetch";

/**
 * Единый HTTP-клиент «Полкушки». Базовый URL относительный (`/api`) — он совпадает
 * с namespace Mirage-сервера в dev и с настоящим бэкендом в prod.
 * Ошибки приходят типизированными `FetchError<T>` с разобранным телом в `.data`.
 */
export const http = ofetch.create({
  baseURL: "/api",
  retry: 0,
  onRequestError({ error }) {
    // сеть недоступна — ошибка уйдёт в query как есть; тут можно добавить телеметрию
    console.warn("[http] network error", error);
  },
});
