# Specification-driven test workflow

## Source of truth

The `.feature` files in `features/` describe the intended behavior. They use **Gherkin** syntax (`Feature`, `Scenario`, `Given`, `When`, `Then`, and `And`).

**Playwright-BDD** connects those Gherkin scenarios to **Playwright**. Gherkin itself is not a browser test runner: `bddgen` converts the feature files into Playwright tests, and the step definitions in `tests/steps/steps.ts` connect each sentence to browser actions and assertions.

## Project structure

- `features/*.feature` — Gherkin behavior specifications
- `tests/steps/steps.ts` — Playwright-BDD step definitions
- `.features-gen/` — generated Playwright test files; do not edit these manually
- `playwright.config.ts` — browser runner configuration

## Generate and run tests

Run the complete specification suite:

```bash
npm run test:e2e
```

That command runs:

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

Playwright can show the browser while tests run. Use one worker so you can follow each action easily:

```bash
npx playwright test --headed --workers=1
```

For a slowed-down run, set `PLAYWRIGHT_SLOW_MO` to the number of milliseconds to add to Playwright operations:

```bash
PLAYWRIGHT_SLOW_MO=300 npx playwright test --headed --workers=1
```

For the Playwright Inspector, which opens a visible browser and lets you inspect steps:

```bash
npx playwright test --debug
```

You can also record a trace for later inspection:

```bash
npx playwright test --trace on
npx playwright show-trace test-results/<test-directory>/trace.zip
```

## Other useful checks

```bash
npm run lint
npm run check
npm run build
```

- `npm run lint` runs Oxlint, the Rust-based JavaScript/TypeScript linter.
- `npm run check` runs SvelteKit synchronization and TypeScript checking.
- `npm run build` creates the static site in `build/`.

## Rule changes

When a rule changes, update the relevant feature file and its step definitions together. Do not silently change an existing scenario to make an implementation pass; make the product decision explicit first.

## Important verification scenarios

- Both players retain a path to victory after every accepted build.
- Rejected actions do not consume a turn or alter history.
- Players can share cells and do not obstruct pathfinding.
- Victory works on every cell of the opponent's home row.
- A copied URL restores positions, walls, current player, turn count, and ordered history.
- Loading a URL never rerolls the random starting player.
- The board remains flat, and grass cells keep the same dimensions when walls and knights are added.
