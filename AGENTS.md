# AGENTS.md

Skyscape Weather Cards: dashboard cards for the Időkép integration of Home Assistant ([ha-idokep-hu](https://github.com/FabianGabor/ha-idokep-hu)) and for other weather integrations, installed with HACS as a dashboard (plugin) repository.

## Layout

- `src/`: plain ES modules without runtime dependencies. `card.js` is the base class, the other modules hold one card each, `index.js` registers them. `location.js` finds entities by device and `translation_key`, never by entity ID. The living sky of the panorama is in `sky.js` (when it runs), `sky-renderer.js` and `sky-shaders.js` (WebGL 2), `sky-scenes.js` (colors of every weather), `sky-lightning.js`, `sky-moon.js` (a map of the moon) and `sky-stars.js` (the real stars and where they are); `weather.js` has the drawings for forecasts and for devices without WebGL 2. In the shaders keep `precision highp int` and random numbers from integers: phones calculate wrongly without them. Texts are in `i18n.js`, in Hungarian and English with the same keys.
- `dist/ha-skyscape-cards.js`: the build of `src/`, committed because HACS installs from it. Never edit it by hand. It has to stay a single file: HACS puts a version only in the URL of the main file and browsers cache `/hacsfiles/` for a month, so separate modules would stay old after an update.
- `tests/*.test.js`: Node's own runner on a small stand-in for the browser (`dom.js`), no network. `tests/browser/`: the bundle in Chromium, Firefox and WebKit, with layout and accessibility checks. `tests/home-assistant/`: the bundle in a real Home Assistant with a stand-in integration.
- `docs/entitasok.md`: the entities and attributes that the cards need from the integration. Update it with the code.

## Commands

Node.js 22.8+. `npm install`, then `npm run check` before every commit (format, ESLint and type check, build, tests with coverage limits). `npm run test:browser` and `npm run test:ha` run the other suites; CI runs all of them, also every night. Every change needs tests with edge cases. Check layout changes in a real Home Assistant too: light, dark, wide and narrow.

## Rules

- Never change a card type (`custom:skyscape-…-card`) or the meaning of an option: existing dashboards depend on them.
- The cards work with both domains of the integration, `idokep_hu` and `idokep` (`DOMAINS` in `location.js`). The cards were called `custom:idokep-…-card` until the end of 2026: `index.js` still defines these names for old dashboards, but the card picker doesn't list them. Older versions of the integration bring cards with the old names too; whichever loads first stays, and loading both must not fail. The built-in ones usually win and know only `idokep`. The theme variables `idokep-…-color` stay valid too.
- Cards with `anySource` (panorama, daily, locations) work with the `weather` entity of every integration, with standard fields only. The others need the sensors of Időkép and say so.
- Missing entities must give a readable message or be left out; never show a guess, and never report "no alert" when it is unknown. Show the wording of Időkép unchanged; don't turn it into numbers.
- Everything that goes into the markup passes `escapeHtml`.
- User-facing text (README, card texts, release notes, workflow step names, issue templates) is Hungarian, informal. Code, comments and commit messages are English.
- **Conventional Commits are mandatory** for commit subjects, PR titles and squash titles; the hook and a workflow check them. PR titles and descriptions are Hungarian. Add a `Changelog: <Hungarian sentence>` line to the commit body for changes that users notice.
- Branches: `dev` collects the work, `beta` holds the betas, `main` only stable releases. Start descriptively named branches from `dev` and open every PR into `dev`, urgent fixes too; rebase, then squash merge only. The squash title is the PR title plus ` (#<number>)`.
- `beta` takes PRs only from `dev` and `main` only from `beta`, only as a merge commit (never squash: the histories would diverge). The title of the PR and of the merge commit is a Conventional Commits subject too, e.g. `chore(release): <Hungarian summary> (#<number>)`.
- Merging into `dev` publishes nothing. **Merging `dev` into `beta` publishes a beta of everything collected, merging `beta` into `main` a stable release**, both automatically after CI passes. So do the first only when the maintainer wants a beta, and the second only with their explicit approval of that stable release. The „Kiadás” workflow can still be started by hand, for a beta of another branch or to repeat a failed release. Never edit the version by hand.
- The rulesets of `dev`, `beta` and `main` require the CI checks by their job names; when you rename a job, update them too.
- Pin GitHub Actions to a full commit SHA with a version comment, and pass `${{ }}` values to scripts through `env:`.
