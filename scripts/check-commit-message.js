/**
 * Checks that commit subjects and pull request titles follow Conventional Commits:
 * `type(scope)!: description`, where the scope and the `!` are optional.
 *
 * Used by the `commit-msg` Git hook and by the workflow of the same name, so it
 * needs no packages.
 */

import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const TYPES = [
  "build",
  "chore",
  "ci",
  "docs",
  "feat",
  "fix",
  "perf",
  "refactor",
  "revert",
  "style",
  "test",
];
const SUBJECT = new RegExp(`^(?:${TYPES.join("|")})(?:\\([a-z0-9][a-z0-9._/-]*\\))?!?: \\S`);
const MERGE = /^Merge (?:branch|remote-tracking branch|commit|tag) /;

export const isConventional = (subject) => SUBJECT.test(subject);

/** Return the first line of a message that is not a Git comment. */
export const messageSubject = (message) =>
  message.split(/\r?\n/).find((line) => line.trim() && !line.startsWith("#")) ?? "";

/**
 * Return the subjects in a revision range.
 *
 * Merge commits of a pull request are skipped, because Git writes them when `main`
 * is merged into the branch. On `main` (first parent) every commit counts.
 */
function commitSubjects(range, firstParent) {
  const mode = firstParent ? "--first-parent" : "--no-merges";
  return execFileSync("git", ["log", mode, "--format=%s", range, "--"], { encoding: "utf8" })
    .split("\n")
    .filter(Boolean);
}

function main() {
  const { values } = parseArgs({
    options: {
      file: { type: "string" },
      title: { type: "string" },
      range: { type: "string" },
      "first-parent": { type: "boolean", default: false },
    },
  });
  const subjects = [];
  if (values.file !== undefined) {
    const subject = messageSubject(readFileSync(values.file, "utf8"));
    // Git itself aborts on an empty message and writes the subjects of local merges.
    if (subject && !MERGE.test(subject)) subjects.push(subject);
  }
  if (values.title !== undefined) subjects.push(values.title);
  if (values.range !== undefined) {
    subjects.push(...commitSubjects(values.range, values["first-parent"]));
  }

  const invalid = subjects.filter((subject) => !isConventional(subject));
  if (!invalid.length) return;
  for (const subject of invalid) {
    console.error(`Not a Conventional Commits subject: ${JSON.stringify(subject)}`);
  }
  console.error(
    "Expected: type(optional-scope): description, e.g. 'fix: handle missing rain data'",
  );
  console.error(`Types: ${TYPES.join(", ")}`);
  process.exitCode = 1;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
