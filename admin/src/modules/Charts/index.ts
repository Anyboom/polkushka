/* Публичный API модуля Charts (FEOD: наружу — только отсюда, глубокие
   импорты внутрь модуля запрещены). Порт графиков ванильного демо
   «Полкушка» (charts.js): пять Vue-компонентов, рисующих SVG/DOM в
   ref-контейнер, цвета — только из CSS-переменных (токены в app/styles/tailwind.css). */

export { default as ChartBars } from "./components/ChartBars.vue";
export { default as ChartLine } from "./components/ChartLine.vue";
export { default as ChartRing } from "./components/ChartRing.vue";
export { default as ChartBarList } from "./components/ChartBarList.vue";
export { default as ChartPlan } from "./components/ChartPlan.vue";

export type { BarRow, ChartFormat, ChartSeries, PlanRow } from "./charts.types";
