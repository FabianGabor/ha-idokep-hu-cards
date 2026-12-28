/**
 * Computes the next release version from the Git tags.
 *
 * Versions are `YYYY.M.N`, like those of the integration: the month has no leading
 * zero and `N` restarts at 0 every month. Betas of it are `YYYY.M.N-beta.K`.
 * Prints `key=value` lines for `$GITHUB_OUTPUT`.
 */

import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const TAG = /^(\d{4})\.(\d{1,2})\.(\d+)(?:-beta\.(\d+))?$/;

function parse(tag) {
  const match = TAG.exec(tag);
  if (!match) return null;
  const [year, month, number, beta] = match.slice(1).map((part) => part && Number(part));
  return { tag, year, month, number, beta };
}

const parseAll = (tags) => tags.map(parse).filter(Boolean);
const nextAfter = (numbers, first) => (numbers.length ? Math.max(...numbers) + 1 : first);

export function nextVersion(tags, year, month, channel) {
  const ofMonth = parseAll(tags).filter((item) => item.year === year && item.month === month);
  const stable = ofMonth.filter((item) => item.beta === undefined).map((item) => item.number);
  const number = nextAfter(stable, 0);
  const version = `${year}.${month}.${number}`;
  if (channel === "stable") return version;
  const betas = ofMonth.filter((item) => item.beta !== undefined && item.number === number);
  return `${version}-beta.${nextAfter(
    betas.map((item) => item.beta),
    1,
  )}`;
}

/** Return the highest stable tag, or an empty string if there is none. */
export function previousStable(tags) {
  const stable = parseAll(tags).filter((item) => item.beta === undefined);
  stable.sort((a, b) => a.year - b.year || a.month - b.month || a.number - b.number);
  return stable.at(-1)?.tag ?? "";
}

function main() {
  const channel = process.argv[2];
  if (!["stable", "beta"].includes(channel)) {
    console.error("Használat: next-version.js stable|beta");
    process.exitCode = 1;
    return;
  }
  const [year, month] = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Budapest",
    year: "numeric",
    month: "2-digit",
  })
    .format(new Date())
    .split("-")
    .map(Number);
  const tags = execFileSync("git", ["tag", "--list"], { encoding: "utf8" }).split("\n");
  console.log(`version=${nextVersion(tags, year, month, channel)}`);
  console.log(`previous=${previousStable(tags)}`);
  console.log(`prerelease=${channel === "beta"}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
