# Task Plan: Wallfacer Specifications

## Goal

Capture the agreed two-player browser game as Gherkin specifications and a task breakdown before implementing SvelteKit or Playwright.

## Current Phase

Wallfacer UI and container verification complete

## Next Step

Commit and push the verified project to `javisst/wallfacer`.

## Agreed Decisions

| Area | Decision |
| --- | --- |
| Platform | Browser-only, static SvelteKit |
| Board | Logical 16×16 square grid; top-down tiles with isometric-style pixel art |
| Players | Blue and Red, one character each; characters do not block each other |
| Start | Blue at row 15, column 7; Red at row 0, column 7; zero-based coordinates |
| Castles | Decorative and outside the playable grid; Blue at the bottom, Red at the top |
| Victory | Move onto any cell in the opponent's home row: Blue targets row 0, Red targets row 15 |
| Turns | Random starting player; exactly one move or one wall build per turn; no skipping |
| Movement | One orthogonal step using arrows/WASD or on-screen arrow buttons; no wrapping |
| Building | Click any eligible empty cell to build one wall in the current player's color |
| Validity | Every state must preserve at least one path to victory for both players; characters do not obstruct paths |
| State | Compressed URL containing the complete current state and action history |
| Presentation | Whole board visible, cozy minimal pixel art, current-player and game-state display |
| Testing | Playwright with Gherkin integration; feature files in `features/`; no separate unit-test suite |

## Phases

| Phase | Status |
| --- | --- |
| Capture agreed rules and goals | Complete |
| Write Gherkin feature specifications | Complete |
| Add repository task breakdown and test-loop workflow | Complete |
| Review specifications against every user decision | Complete |
| Scaffold SvelteKit and implement mechanics | Complete |
| Integrate Playwright with Gherkin | Complete |
| Add minimal playable board visuals | Complete |
| Verify Apple container workflow | Complete |

## Errors Encountered

| Error | Resolution |
| --- | --- |
| `plan.sh init` failed because `pi-memory-md.memoryDir.localPath` is not configured | Used repo-local planning documents under `docs/` instead |
