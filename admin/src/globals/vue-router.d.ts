import "vue-router";

declare module "vue-router" {
  interface RouteMeta {
    /** Каркас страницы: основной (сайдбар+топбар) или гостевой (публичный профиль) */
    layout?: "shell" | "guest";
    title?: string;
  }
}
