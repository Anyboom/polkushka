import "./styles/shadcn.css";
import "./styles/app.css";
import "./styles/tokens.css";
import "./styles/polka.css";

import { createApp } from "vue";
import { VueQueryPlugin } from "@tanstack/vue-query";
import { createPinia } from "pinia";

import App from "./App.vue";
import router from "./router";
import { queryClient } from "./config/query";
import { startMocks } from "./integrations/mocks";
import { initTheme } from "@/modules/Theme";

async function bootstrap(): Promise<void> {
  // тема ставится на <html> до первой отрисовки — без вспышки
  initTheme();

  // MSW поднимается до mount'а, чтобы перехватить самый первый запрос
  await startMocks();

  const app = createApp(App);
  app.use(createPinia());
  app.use(router);
  app.use(VueQueryPlugin, { queryClient });

  await router.isReady();
  app.mount("#app");
}

void bootstrap();
