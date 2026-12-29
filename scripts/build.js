/**
 * Bundles `src/` into the single file that HACS installs.
 *
 * HACS adds a version only to the URL of the main file, and browsers cache every
 * file for a month. Separately loaded modules would stay old after an update.
 */

import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

import { build } from "esbuild";

const path = (name) => fileURLToPath(new URL(`../${name}`, import.meta.url));

export const OUTPUT = path("dist/ha-skyscape-cards.js");

export async function bundle(options = {}) {
  const { version } = JSON.parse(await readFile(path("package.json"), "utf8"));
  return build({
    entryPoints: [path("src/index.js")],
    outfile: OUTPUT,
    bundle: true,
    format: "esm",
    // Wall tablets often have an older browser.
    target: "es2022",
    charset: "utf8",
    legalComments: "none",
    banner: {
      js: `/*! Skyscape Weather Cards ${version} | MIT | https://github.com/FabianGabor/ha-skyscape-cards */`,
    },
    ...options,
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await bundle();
