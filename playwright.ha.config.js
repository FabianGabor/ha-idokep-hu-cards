import { defineConfig, devices } from "@playwright/test";

import { STATE } from "./tests/home-assistant/setup.js";

const url = "http://127.0.0.1:8123";

/** The bundle in a real Home Assistant; HA_VERSION chooses its version. */
export default defineConfig({
  testDir: "tests/home-assistant",
  globalSetup: "./tests/home-assistant/setup.js",
  forbidOnly: Boolean(process.env.CI),
  reporter: process.env.CI ? [["list"], ["github"]] : "list",
  timeout: 45_000,
  expect: { timeout: 15_000 },
  workers: 2,
  use: {
    ...devices["Desktop Chrome"],
    baseURL: url,
    storageState: STATE,
    locale: "hu-HU",
    timezoneId: "Europe/Budapest",
    // The service worker reloads the page once, which would close the dialogs.
    serviceWorkers: "block",
    contextOptions: { reducedMotion: "reduce" },
  },
  webServer: {
    command: "tests/home-assistant/start.sh",
    url: `${url}/manifest.json`,
    timeout: 300_000,
  },
});
