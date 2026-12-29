/**
 * Checks that the integration still has every entity that docs/entitasok.md lists.
 *
 *   node scripts/check-entities.js <custom_components/idokep_hu of the integration>
 */

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const DOCUMENT = new URL("../docs/entitasok.md", import.meta.url);
const names = (text) => [...text.matchAll(/`([a-z][a-z0-9_]*)`/g)].map(([, name]) => name);

/** Return the translation keys by the type of the entity. */
export function documentedKeys(markdown = readFileSync(DOCUMENT, "utf8")) {
  const section = (title) => {
    const [, text] = markdown.split(`\n## ${title}`);
    if (text === undefined) throw new Error(`Missing section: ${title}`);
    return text.split("\n## ")[0];
  };
  // The keys are in the first column; the brackets after them list the states.
  const firstColumn = (text) =>
    text
      .split("\n")
      .filter((line) => line.startsWith("| `"))
      .flatMap((line) => names(line.split("|")[1].split("(")[0]));
  return {
    sensor: [
      ...firstColumn(section("Szenzorok")),
      ...names(section("Az állomások eszközeinek szenzorai")),
    ],
    binary_sensor: firstColumn(section("Bináris szenzorok")),
  };
}

/** Return the documented keys that the integration has no translation for. */
export const missingKeys = (translations, documented = documentedKeys()) =>
  Object.entries(documented).flatMap(([domain, keys]) =>
    keys.filter((key) => !translations.entity?.[domain]?.[key]).map((key) => `${domain}.${key}`),
  );

function main() {
  const file = join(process.argv[2] ?? "", "translations", "en.json");
  const missing = missingKeys(JSON.parse(readFileSync(file, "utf8")));
  for (const key of missing) console.error(`Not in the integration: ${key}`);
  if (missing.length) process.exitCode = 1;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
