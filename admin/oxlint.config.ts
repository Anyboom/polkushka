import { fileURLToPath } from "node:url";

import { defineConfig } from "oxlint";
import { configFromProject } from "@o-feod/oxlint-structure-plugin/configs";

export default defineConfig({
  // FEOD-структурные правила из feod.config.json + feod.profile.md
  ...configFromProject({
    rootDir: fileURLToPath(new URL(".", import.meta.url)),
    preset: "recommended",
  }),
  // существующие общие плагины проекта сохраняются
  plugins: ["eslint", "typescript", "unicorn", "oxc", "vue"],
});
