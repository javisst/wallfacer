# Wallfacer testing README

## Main intention

The main intention of this project was to create a **reusable, specification-driven browser-game setup**, not only a one-off game.

Wallfacer is the current example: a two-player, turn-based wall-maze game built with SvelteKit. The important part for future work is the testing structure:

- Gherkin feature files describe the intended behavior.
- Playwright-BDD connects those scenarios to Playwright.
- Step definitions implement the browser actions and assertions.
- Playwright runs the tests in Chromium.

This structure is intended to be reusable for other Svelte/TypeScript projects, not just Wallfacer.

## Does Gherkin make sense with Playwright?

**Yes. Gherkin and Playwright make sense together through Playwright-BDD.**

Gherkin and Playwright solve different problems:

- **Gherkin** describes behavior in a readable format using `Feature`, `Scenario`, `Given`, `When`, `Then`, and `And`.
- **Playwright** runs browser automation and assertions.
- **Playwright-BDD** is the bridge between them.

Gherkin by itself does not execute tests. In this project, `bddgen` reads the `.feature` files and generates Playwright tests in `.features-gen/`. The step definitions in `tests/steps/steps.ts` connect each Gherkin sentence to Playwright code.

So the answer is: **yes, Gherkin makes sense with Playwright when you use Playwright-BDD**. It is useful when you want readable, specification-driven tests that non-developers can also understand.

## Current project structure

- `features/*.feature` — Gherkin behavior specifications
- `tests/steps/steps.ts` — Playwright-BDD step definitions
- `.features-gen/` — generated Playwright tests; do not edit these manually
- `playwright.config.ts` — Playwright browser and test configuration

The current Wallfacer suite contains 50 scenarios covering movement, wall building, path validation, victory, controls, Help, feedback, board presentation, and URL state.

## Run the tests

Run the complete suite:

```bash
npm run test:e2e
```

This runs:

```bash
bddgen test && playwright test
```

You can also run the steps separately:

```bash
# Regenerate Playwright tests after editing a .feature file
npx bddgen test

# Run all generated Playwright tests
npx playwright test

# Run one generated feature file
npx playwright test .features-gen/features/movement.feature.spec.js

# Run scenarios matching a name
npx playwright test -g "Moving through the middle"
```

## Watch and slow down the tests

Use one worker so you can follow each action easily:

```bash
npx playwright test --headed --workers=1
```

Slow Playwright operations down by 300 milliseconds:

```bash
PLAYWRIGHT_SLOW_MO=300 npx playwright test --headed --workers=1
```

`PLAYWRIGHT_SLOW_MO` is read by `playwright.config.ts` and passed to Playwright as `launchOptions.slowMo`.

For the Playwright Inspector:

```bash
npx playwright test --debug
```

For a trace that can be inspected later:

```bash
npx playwright test --trace on
npx playwright show-trace test-results/<test-directory>/trace.zip
```

## Headed-mode note

Headed mode did not work in this environment. The verified test path is **headless Chromium**.

This does **not** mean that Gherkin or Playwright-BDD is invalid. Headed mode depends on the local display and browser environment. On a machine with a working desktop browser, the headed commands above can be used. For CI, headless mode is the appropriate default.

Do not run Playwright browser installation commands in this repository. See `AGENTS.md` for the browser-repair instruction and the user-provided `~/fix-playwright.sh` fallback.

## Reusing this setup for work

The reusable pattern is:

1. Write behavior in Gherkin `.feature` files.
2. Implement the sentences as Playwright-BDD step definitions.
3. Generate Playwright tests with `bddgen`.
4. Run them with Playwright, headless for CI or headed for local inspection.
5. Update the feature and step definitions together when behavior changes.

The current dependencies are already declared in `package.json`: `@playwright/test`, `playwright-bdd`, and `oxlint`.
