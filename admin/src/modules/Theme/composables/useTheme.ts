import { nextTick, ref } from "vue";

export type Theme = "dark" | "light";

const STORAGE_KEY = "polkushka.theme";

/** Реактивная тема; единый ref на всё приложение */
const theme = ref<Theme>("dark");

function apply(t: Theme): void {
  theme.value = t;
  document.documentElement.dataset.theme = t;
  try {
    localStorage.setItem(STORAGE_KEY, t);
  } catch {
    /* приватный режим — тема просто не переживёт перезагрузку */
  }
}

/** Вызывается из entry до mount'а — без вспышки неверной темы */
function initTheme(): void {
  const current = document.documentElement.dataset.theme;
  apply(current === "light" ? "light" : "dark");
}
export { initTheme };

function set(t: Theme): void {
  apply(t);
}

/** View Transitions API поддерживается и движение не отключено пользователем */
function canSweep(): boolean {
  return (
    typeof document !== "undefined" &&
    typeof document.startViewTransition === "function" &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/**
 * Смена темы «волной через всю страницу»: снапшот старой темы остаётся снизу,
 * новая раскрывается окружностью из левого нижнего угла и накрывает страницу
 * до дальнего (правого верхнего) угла — View Transitions API.
 * Без поддержки API или при prefers-reduced-motion — обычное переключение.
 */
function toggle(): void {
  const next: Theme = theme.value === "dark" ? "light" : "dark";
  if (!canSweep()) {
    apply(next);
    return;
  }

  // origin — левый нижний угол; радиус — до дальнего угла (правый верхний)
  const rootStyle = document.documentElement.style;
  rootStyle.setProperty("--vt-r", `${Math.hypot(window.innerWidth, window.innerHeight)}px`);

  document.startViewTransition(async () => {
    apply(next);
    // ждём отрисовку Vue (иконка кнопки), чтобы она попала в новый снапшот
    await nextTick();
  });
}

export function useTheme() {
  return { theme, set, toggle, initTheme };
}
