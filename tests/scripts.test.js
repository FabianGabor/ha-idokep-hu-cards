/** The scripts of the Git hook and of the releases. */

import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

import { isConventional, messageSubject } from "../scripts/check-commit-message.js";
import { nextVersion, previousStable } from "../scripts/next-version.js";
import { changelogEntries, render } from "../scripts/release-notes.js";

const script = (name) => fileURLToPath(new URL(`../scripts/${name}`, import.meta.url));

// A repository with a stable release, a beta and a merge.
const repository = mkdtempSync(join(tmpdir(), "idokep-"));
after(() => rmSync(repository, { recursive: true }));
const git = (...args) =>
  execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", ...args], {
    cwd: repository,
    stdio: "pipe",
  });
const commit = (...message) =>
  git("commit", "--allow-empty", "--no-verify", ...message.flatMap((text) => ["-m", text]));
git("init", "-b", "main");
commit("feat: first", "Changelog: Régi.");
git("tag", "2026.1.0");
git("checkout", "-b", "branch");
commit("feat: second", "Changelog: Új kártya.");
git("checkout", "main");
commit("chore: third");
git("merge", "--no-ff", "--no-verify", "-m", "Merge branch 'branch'", "branch");

const run = (name, ...args) => {
  const result = spawnSync(process.execPath, [script(name), ...args], {
    cwd: repository,
    encoding: "utf8",
  });
  return { code: result.status, out: result.stdout, err: result.stderr };
};

for (const [subject, valid] of [
  ["fix: magyar cím is jó (#3)", true],
  ["feat(panorama)!: drop an option", true],
  ["Handle rain", false],
  ["Merge pull request #1 from a/b", false],
  ["feature: add card", false],
  ["Fix: add card", false],
  ["fix:add card", false],
  ["fix: ", false],
  ["", false],
]) {
  test(`commit subject ${JSON.stringify(subject)} is ${valid ? "valid" : "invalid"}`, () => {
    assert.equal(isConventional(subject), valid);
  });
}

test("the subject is the first line that is not a comment", () => {
  assert.equal(messageSubject("# comment\n\nfix: rain\n\nBody"), "fix: rain");
  assert.equal(messageSubject("# only a comment\n"), "");
});

test("the hook checks the message file", () => {
  const check = (message) => {
    const file = join(repository, "MESSAGE");
    writeFileSync(file, message);
    return run("check-commit-message.js", "--file", file).code;
  };
  assert.equal(check("fix: rain\n"), 0);
  assert.equal(check("Merge branch 'main' into feature\n"), 0);
  assert.equal(check("# empty\n"), 0);
  assert.equal(check("Handle rain\n\nfix: not the subject\n"), 1);
});

test("the workflow checks the title and the range", () => {
  assert.equal(run("check-commit-message.js", "--title=fix: a", "--range=2026.1.0..main").code, 0);
  const title = run("check-commit-message.js", "--title=Új kártya");
  assert.equal(title.code, 1);
  assert.match(title.err, /"Új kártya"/);
  const merged = run("check-commit-message.js", "--first-parent", "--range=2026.1.0..main");
  assert.equal(merged.code, 1);
  assert.match(merged.err, /Merge branch/);
});

const TAGS = ["2026.1.9", "2026.1.10", "2026.7.1", "2026.12.0-beta.1", "v1.0.0", ""];

test("the number restarts every month and betas precede the next stable", () => {
  assert.equal(nextVersion(TAGS, 2026, 12, "stable"), "2026.12.0");
  assert.equal(nextVersion(TAGS, 2026, 12, "beta"), "2026.12.0-beta.2");
  assert.equal(nextVersion(TAGS, 2026, 1, "stable"), "2026.1.11");
  assert.equal(nextVersion([...TAGS, "2026.12.0"], 2026, 12, "beta"), "2026.12.1-beta.1");
  assert.equal(nextVersion([], 2027, 1, "beta"), "2027.1.0-beta.1");
});

test("the previous stable is the highest one, never a beta", () => {
  assert.equal(previousStable(TAGS), "2026.7.1");
  assert.equal(previousStable(["2026.12.0-beta.1"]), "");
});

test("the version script reads the tags of the repository", () => {
  const { out } = run("next-version.js", "beta");
  assert.match(out, /^version=\d{4}\.\d{1,2}\.0-beta\.1\nprevious=2026\.1\.0\nprerelease=true\n$/);
  assert.equal(run("next-version.js", "nightly").code, 1);
});

test("only Changelog lines are listed, each of them once", () => {
  assert.deepEqual(
    changelogEntries([
      "fix: a\n\nChangelog: Egy.  \nCo-authored-by: X <x@example.com>",
      "feat: b\n\n  Changelog:   Egy.\nChangelog: Kettő.",
      "docs: mention Changelog: inline\n\nChangelog:\nnext line",
    ]),
    ["Egy.", "Kettő."],
  );
});

test("release notes of a beta, a first and an empty release", () => {
  const beta = run("release-notes.js", "2026.2.0-beta.1", "--previous=2026.1.0", "--prerelease");
  assert.match(
    beta.out,
    /Pre-release.*\n\n### Változások a\(z\) 2026\.1\.0 verzió óta\n\n- Új kártya\.\n\n/,
  );
  assert.match(beta.out, /compare\/2026\.1\.0\.\.\.2026\.2\.0-beta\.1\n$/);
  const first = run("release-notes.js", "2026.2.0").out;
  assert.match(first, /### Változások\n\n- Régi\.\n- Új kártya\.\n/);
  assert.doesNotMatch(first, /Pre-release|compare/);
  assert.match(render({ version: "1", previous: "", entries: [] }), /Nincs felhasználókat érintő/);
});
