import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  webServer: {
    command:
      "bun run preview --host 127.0.0.1 --port 4187 --strictPort",
    url: "http://127.0.0.1:4187",
  },
  testDir: "./e2e",
  use: {
    baseURL: "http://127.0.0.1:4187",
    headless: true,
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
});
