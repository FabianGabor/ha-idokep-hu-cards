/**
 * Prints the Hungarian notes of a release.
 *
 * Only what users notice is listed: every `Changelog: <Hungarian sentence>` line of
 * the commit messages since the previous stable release.
 */

import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const REPOSITORY = "FabianGabor/ha-skyscape-cards";
const FILE = "ha-skyscape-cards.js";
const HACS_LINK =
  "https://my.home-assistant.io/redirect/hacs_repository/?owner=FabianGabor&repository=ha-skyscape-cards&category=plugin";
const NO_CHANGES = "- Nincs felhasználókat érintő változás.";
const BETA_NOTICE =
  "> Ez előzetes (béta) kiadás tesztelésre. A HACS csak akkor ajánlja fel, ha a Skyscape Weather Cards HACS-eszközén engedélyezed és bekapcsolod a „Pre-release” diagnosztikai kapcsolót.";

/** Return the entries in the order of the commits, each of them once. */
export const changelogEntries = (messages) => [
  ...new Set(
    messages.flatMap((message) =>
      [...message.matchAll(/^[ \t]*Changelog:[ \t]*(\S.*?)\s*$/gm)].map(([, entry]) => entry),
    ),
  ),
];

export function render({ version, previous, entries, prerelease }) {
  const lines = [`## Újdonságok a v${version} verzióban`, ""];
  if (prerelease) lines.push(BETA_NOTICE, "");
  lines.push(previous ? `### Változások a(z) ${previous} verzió óta` : "### Változások", "");
  lines.push(...(entries.length ? entries.map((entry) => `- ${entry}`) : [NO_CHANGES]));
  lines.push(
    "",
    "## Telepítés",
    "",
    `1. [Add hozzá a HACS-hoz](${HACS_LINK}), és töltsd le.`,
    "2. Töltsd újra a Home Assistant oldalát a böngészőben.",
    "",
    `Kézi telepítéshez a mellékelt \`${FILE}\` fájl kell, a lépések a [README-ben](https://github.com/${REPOSITORY}#kézi-telepítés) vannak.`,
  );
  if (previous) {
    lines.push(
      "",
      `**Teljes változásnapló**: https://github.com/${REPOSITORY}/compare/${previous}...${version}`,
    );
  }
  return `${lines.join("\n")}\n`;
}

function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      previous: { type: "string", default: "" },
      prerelease: { type: "boolean", default: false },
    },
  });
  const { previous, prerelease } = values;
  const range = previous ? `${previous}..HEAD` : "HEAD";
  const log = execFileSync("git", ["log", "--reverse", "--format=%B%x00", range], {
    encoding: "utf8",
  });
  const entries = changelogEntries(log.split("\0"));
  process.stdout.write(render({ version: positionals[0], previous, entries, prerelease }));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
