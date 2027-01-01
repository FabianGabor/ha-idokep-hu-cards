/** The bundle that HACS installs. */

import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

import "./dom.js";
import { bundle, OUTPUT } from "../scripts/build.js";

test("the committed bundle is the build of the current sources", async () => {
  const { outputFiles } = await bundle({ write: false });
  assert.equal(outputFiles[0].path, OUTPUT);
  assert.ok(
    outputFiles[0].text === (await readFile(OUTPUT, "utf8")),
    "run `npm run build` and commit dist/",
  );
});

test("the bundle has the name HACS looks for and loads no other file", async () => {
  const { filename } = JSON.parse(await readFile(new URL("../hacs.json", import.meta.url), "utf8"));
  const { name } = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"));
  assert.equal(filename, `${name}.js`);
  assert.ok(OUTPUT.endsWith(`/dist/${filename}`));
  assert.doesNotMatch(await readFile(OUTPUT, "utf8"), /^\s*import\b|\bimport\(/m);
});

test("next to the cards of an older integration nothing is defined or listed twice", async () => {
  // The integration brings the cards with their old names.
  class BuiltIn extends HTMLElement {}
  customElements.define("idokep-daily-card", BuiltIn);
  globalThis.customCards = [{ type: "idokep-daily-card" }, { type: "other-card" }];
  await import(OUTPUT);
  const Daily = customElements.get("skyscape-daily-card");
  await import(`${OUTPUT}?hacstag=2`); // after an update without a page reload
  assert.equal(customElements.get("idokep-daily-card"), BuiltIn);
  assert.equal(customElements.get("skyscape-daily-card"), Daily);
  assert.deepEqual(globalThis.customCards.map(({ type }) => type).sort(), [
    "idokep-daily-card",
    "other-card",
    "skyscape-alerts-card",
    "skyscape-daily-card",
    "skyscape-day-card",
    "skyscape-locations-card",
    "skyscape-panorama-card",
    "skyscape-rain-card",
    "skyscape-stations-card",
    "skyscape-summary-card",
  ]);
});

test("the old names of the cards still work, but are not offered", () => {
  for (const key of ["panorama", "summary", "alerts", "stations", "locations"]) {
    const Old = customElements.get(`idokep-${key}-card`);
    const Card = customElements.get(`skyscape-${key}-card`);
    assert.ok(new Old() instanceof Card, key);
    assert.notEqual(Old, Card, "a class can have only one name");
    assert.equal(Old.getConfigForm().schema.length, Card.getConfigForm().schema.length);
    assert.ok(!globalThis.customCards.some(({ type }) => type === `idokep-${key}-card`));
  }
});
