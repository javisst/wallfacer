# Progress Log

## Specification capture

- Inspected the repository: it contains only an uncommitted placeholder `Dockerfile` and Git metadata; there are no existing commits or application files to preserve.
- Clarified and recorded the board layout, exact starting cells, victory rows, movement, wall building, path validity, character collision, projection, state sharing, and testing approach.
- Attempted to initialize the external planning helper, but it failed because no pi-memory-md local path is configured.
- Fallback: created repo-local planning documents in `docs/`.

## Gherkin specifications

- Wrote feature files for setup, movement, wall building, path validity, victory, controls, and URL state.
- Added explicit scenarios for sealing either player, shared cells, home-row walls, rejected actions, and history round-trips.
- Added the repository README, TODO list, feature index, and specification-driven test workflow.

## Specification review

- Reviewed all decisions against the feature files and project documentation.
- Added an explicit compressed-URL-state scenario.
- Validated basic Gherkin structure for 32 scenarios across 7 feature files.
- Confirmed that no SvelteKit or Playwright scaffold has been added yet.
- Added `.gitignore` for tool metadata and future generated application/test output.

## Minimal playable preview

- Scaffolded static SvelteKit with TypeScript mechanics and compressed URL state.
- Added Playwright-BDD step definitions and a browser harness for the Gherkin scenarios.
- Replaced the coordinate-only grid with a minimal CSS board, colored wall blocks, emoji player markers, castles, and controls.
- Captured and inspected full-page Playwright screenshots; both players and the complete board are visible.
- Verification: `npm run check` passed, `npm run build` passed, and `npx playwright test` passed all 45 scenarios.
- Fixed the remaining test-step type mismatch by converting board dimensions to strings; no feature specifications were changed.
- The host dev server is running at `http://localhost:5173/`.
- Apple container bind-mount verification was attempted but failed; container-specific verification remains pending.

## Wallfacer visual and container pass

- Renamed the project to Wallfacer and added the rainy medieval visual direction.
- Added original SVG pixel-art knights with distinct swords, brick wall art, and stone castles with warm windows.
- Added a restrained isometric-style board tilt and a Help button with an instruction overlay.
- Added `features/help.feature` and Playwright steps for opening and closing Help.
- Verified `npm run check`, `npm run lint` (Oxlint), `npm run build`, and all 46 Gherkin scenarios.
- Inspected board, wall, and Help screenshots with Playwright.
- Replaced the placeholder Dockerfile with a multi-stage Node build and nginx static server.
- Built the image from both the repo and a clean temporary context.
- Verified the containerized UI with Playwright and HTTP requests using Apple container `create` + `start`.
- Apple container `run --rm` crashes for all tested images; this is a runtime/CLI issue, not an application build failure. The working create/start flow is documented in `README.md`.

## 8×8 Bauhaus and feedback update

- Clarified that the reported movement issue was a stuck knight and turn confusion rather than a reproduced engine defect.
- Added a middle-crossing regression scenario to guard movement direction and turn switching.
- Resized the logical board and starting positions to 8×8 with Blue at `(7, 3)` and Red at `(0, 3)`.
- Removed the rain animation and introduced a restrained Bauhaus-inspired geometric style with bold sans-serif typography.
- Added blocked-wall and blocked-edge messages, cell highlighting, turn announcements, and optional Web Audio cues.
- Updated all Gherkin fixtures and Playwright steps for the 8×8 board.
- Verification: Oxlint, TypeScript, production build, and all 49 Gherkin scenarios pass.
- Inspected the 8×8 board and blocked-wall feedback screenshots with Playwright.

## Flat grass board and GitHub Pages

- Removed the board's isometric transform and perspective completely.
- Added explicit grid rows and columns so all 64 grass cells keep identical dimensions when walls and knights are added.
- Moved wall and knight SVGs into an absolutely positioned art layer with colored artwork, shadows, and slight fake-3D elevation.
- Added a GitHub Pages workflow using `BASE_PATH=/wallfacer` and the static `build/` output.
- Added `PLAYWRIGHT_SLOW_MO` support and documented headed, debug, trace, and slowed-down test commands in `docs/test-workflow.md`.
- Added `features/board-presentation.feature` to verify flat rendering and stable cell sizes.
- Verification: Oxlint, TypeScript, production build, Pages base-path build, and all 50 Gherkin scenarios pass.

## Next

No pending implementation tasks. The flat grass board and GitHub Pages update was pushed as commit `6c58e0e`; release notes were updated in `48b91b9`.
