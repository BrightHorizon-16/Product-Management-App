import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  workers: 1, // one test at a time, because the tests share one database
  reporter: [["list"], ["html", { open: "never" }]],
  use: { baseURL: "http://localhost:3000" },
  webServer: {
    command: "npm run dev",
    url: "http://localhost:3000",
    reuseExistingServer: true,
    env: { NODE_ENV: "development" },
  },
});
