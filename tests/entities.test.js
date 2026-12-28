/** docs/entitasok.md, the contract with the integration. */

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { documentedKeys, missingKeys } from "../scripts/check-entities.js";
import { createHass } from "./hass.js";

const documented = documentedKeys();
const translations = () => ({
  entity: Object.fromEntries(
    Object.entries(documented).map(([domain, keys]) => [
      domain,
      Object.fromEntries(keys.map((key) => [key, { name: key }])),
    ]),
  ),
});

test("every entity of the test data is documented", () => {
  assert.ok(documented.sensor.length > 30 && documented.binary_sensor.length === 5);
  for (const { entity_id: id, translation_key: key } of Object.values(
    createHass({ stations: 2 }).entities,
  )) {
    if (key) assert.ok(documented[id.split(".")[0]].includes(key), key);
  }
});

test("a key that disappears from the integration is reported", () => {
  const changed = translations();
  assert.deepEqual(missingKeys(changed), []);
  delete changed.entity.sensor.alert_fog;
  delete changed.entity.binary_sensor;
  assert.equal(missingKeys(changed).length, 6);
  assert.ok(missingKeys(changed).includes("sensor.alert_fog"));
  assert.throws(() => documentedKeys("# Empty"), /Missing section/);
});

test("the script reads the translations of the integration", () => {
  const folder = mkdtempSync(join(tmpdir(), "idokep-"));
  mkdirSync(join(folder, "translations"));
  const run = (content) => {
    writeFileSync(join(folder, "translations", "en.json"), JSON.stringify(content));
    const script = fileURLToPath(new URL("../scripts/check-entities.js", import.meta.url));
    return spawnSync(process.execPath, [script, folder], { encoding: "utf8" });
  };
  try {
    assert.equal(run(translations()).status, 0);
    const { status, stderr } = run({ entity: {} });
    assert.equal(status, 1);
    assert.match(stderr, /sensor\.sunrise/);
  } finally {
    rmSync(folder, { recursive: true });
  }
});
