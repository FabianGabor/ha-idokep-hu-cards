import { defineConfig, devices } from "@playwright/test";

/** The bundle in real browsers. The iOS app of Home Assistant uses WebKit. */
export default defineConfig({
  testDir: "tests/browser",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: process.env.CI ? [["list"], ["github"]] : "list",
  use: {
    locale: "hu-HU",
    timezoneId: "Europe/Budapest",
    contextOptions: { reducedMotion: "reduce" },
  },
  projects: [
    { name: "chromium", use: devices["Desktop Chrome"] },
    { name: "firefox", use: devices["Desktop Firefox"] },
    { name: "webkit", use: devices["Desktop Safari"] },
  ],
});
