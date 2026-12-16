import { ref } from "vue";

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

function toggle(): void {
  apply(theme.value === "dark" ? "light" : "dark");
}

export function useTheme() {
  return { theme, set, toggle, initTheme };
}
