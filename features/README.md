# Gherkin specifications

Each `.feature` file in this directory is an executable-intent specification for Wallfacer.

- `game-setup.feature` — board, starting positions, and random first player
- `movement.feature` — orthogonal movement, walls, edges, and shared cells
- `wall-building.feature` — clicking, wall colors, and turn consumption
- `validity.feature` — path-preserving builds for both players
- `victory.feature` — home-row victory and end-of-game behavior
- `controls.feature` — keyboard, on-screen, mouse, and state display
- `board-presentation.feature` — flat grass board and stable cell sizes
- `help.feature` — instruction overlay and close behavior
- `feedback.feature` — blocked-wall feedback and turn announcements
- `url-state.feature` — compressed state, history, sharing, and malformed input

These features are executed by Playwright-BDD. Run `npx bddgen test` to regenerate the tests after changing a feature file, then run `npx playwright test`.
