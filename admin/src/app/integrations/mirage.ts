/**
 * Интеграция мок-сервера Mirage JS. Поднимается до mount'а приложения и только
 * в dev: динамический импорт выбрасывает miragejs из продового бандла.
 * Pretender (зависимость Mirage) патчит и XHR, и window.fetch, поэтому ofetch
 * с baseURL `/api` перехватывается без дополнительных полифиллов.
 */
export async function startMockServer(): Promise<void> {
  if (!import.meta.env.DEV) return;
  const { makeServer } = await import("./mirage-server");
  makeServer({ environment: "development" });
}
