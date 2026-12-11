import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./qa/tests",
  fullyParallel: false,
  workers: 1,
  timeout: 60000,
  use: {
    baseURL: process.env.QA_URL || "http://127.0.0.1:3217",
    channel:
      process.env.QA_BROWSER_CHANNEL ||
      (process.platform === "win32" ? "msedge" : undefined),
    reducedMotion: "reduce",
  },
  reporter: "list",
});
