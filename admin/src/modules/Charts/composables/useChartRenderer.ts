import { onBeforeUnmount, onMounted, ref, watch, type Ref } from "vue";

/**
 * Обобщённый движок отрисовки графиков — порт поведения charts.js
 * (draw(); watch(el, draw); settle(draw)) для Vue-компонентов:
 *
 * - отрисовка в контейнер `div ref` после монтирования;
 * - перерисовка при изменении пропов (watch deep);
 * - ResizeObserver на контейнер с порогом 4px (как `watch()` в оригинале);
 * - перерисовка, когда догрузятся шрифты страницы: график раскладывается
 *   по измеренному тексту (settle() в оригинале).
 *
 * Сама отрисовка — переданная функция `draw(el, props)`, императивная,
 * как в charts.js: она сама чистит контейнер и строит SVG/DOM.
 */
export function useChartRenderer<P extends object>(
  props: P,
  draw: (el: HTMLElement, props: P) => void,
): { container: Ref<HTMLElement | null> } {
  const container = ref<HTMLElement | null>(null);

  let observer: ResizeObserver | null = null;
  let lastWidth = 0;
  let disposed = false;

  const render = (): void => {
    const el = container.value;
    if (el) draw(el, props);
  };

  onMounted(() => {
    const el = container.value;
    if (!el) return;
    lastWidth = el.clientWidth;
    render();
    if ("ResizeObserver" in window) {
      observer = new ResizeObserver(() => {
        if (Math.abs(el.clientWidth - lastWidth) > 4) {
          lastWidth = el.clientWidth;
          render();
        }
      });
      observer.observe(el);
    }
    // подписи измеряются текстом: перерисовать, когда шрифты страницы дойдут
    if (document.fonts) {
      void document.fonts.ready.then(() => {
        if (!disposed) render();
      });
    }
  });

  watch(props, render, { deep: true });

  onBeforeUnmount(() => {
    disposed = true;
    observer?.disconnect();
    observer = null;
  });

  return { container };
}
