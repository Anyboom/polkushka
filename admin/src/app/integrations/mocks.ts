/**
 * Интеграция мок-бэкенда MSW (Mock Service Worker). Поднимается до mount'а
 * приложения и только в dev: динамический импорт выбрасывает msw из
 * продового бандла. Перехват идёт на уровне service worker
 * (`public/mockServiceWorker.js`), поэтому запросы видны во вкладке
 * Network как настоящие.
 */
export async function startMocks(): Promise<void> {
  if (!import.meta.env.DEV) return;
  const { worker } = await import("./mock-worker");
  // важно дождаться активации worker'а до первых запросов приложения
  await worker.start({ onUnhandledFrame: "bypass" });
}
