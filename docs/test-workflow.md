# Specification-driven test workflow

## Source of truth

The `.feature` files in `features/` describe the intended behavior. Playwright provides the browser runner and Gherkin integration will connect those scenarios to step definitions.

The initial phase does not include a separate unit-test suite.

## Planned structure

- `features/*.feature` — behavior specifications
- `tests/steps/` — planned Playwright/Gherkin step definitions
- `tests/fixtures/` — planned reusable browser fixtures, if needed
- `playwright.config.*` — planned browser test configuration

These paths are plans, not claims that the test runner exists yet.

## Red–green–refactor loop

1. **Write or update a Gherkin scenario** for the behavior being delivered.
2. **Add the corresponding Playwright step definitions** so the scenario is executable.
3. **Run the scenarios** and confirm the new scenario fails for the expected missing behavior.
4. **Implement the smallest change** needed to make that scenario pass.
5. **Run the full feature suite** and check for regressions.
6. **Refactor** without changing the specified behavior.
7. **Repeat** with the next scenario.

Once the project is scaffolded, the intended test command will be defined in `package.json` and documented here. No test command is claimed to work in the current specification-only repository.

## Rule changes

When a rule changes, update the relevant feature file and its step definitions together. Do not silently change an existing scenario to make an implementation pass; make the product decision explicit first.

## Important verification scenarios

- Both players retain a path to victory after every accepted build.
- Rejected actions do not consume a turn or alter history.
- Players can share cells and do not obstruct pathfinding.
- Victory works on every cell of the opponent's home row.
- A copied URL restores positions, walls, current player, turn count, and ordered history.
- Loading a URL never rerolls the random starting player.
