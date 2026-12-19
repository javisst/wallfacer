# Task Plan: Wallfacer Specifications

## Goal

Capture the agreed two-player browser game as Gherkin specifications and a task breakdown before implementing SvelteKit or Playwright.

## Current Phase

Flat grass board and GitHub Pages workflow complete

## Next Step

No pending implementation tasks. The flat grass board and GitHub Pages update was pushed as commit `6c58e0e`, with release notes updated in `48b91b9`.

## Agreed Decisions

| Area | Decision |
| --- | --- |
| Platform | Browser-only, static SvelteKit |
| Board | Logical 8×8 flat grass grid with stable cells and raised fake-3D SVG artwork |
| Players | Blue and Red, one character each; characters do not block each other |
| Start | Blue at row 7, column 3; Red at row 0, column 3; zero-based coordinates |
| Castles | Decorative and outside the playable grid; Blue at the bottom, Red at the top |
| Victory | Move onto any cell in the opponent's home row: Blue targets row 0, Red targets row 7 |
| Turns | Random starting player; exactly one move or one wall build per turn; no skipping |
| Movement | One orthogonal step using arrows/WASD or on-screen arrow buttons; no wrapping |
| Building | Click any eligible empty cell to build one wall in the current player's color |
| Validity | Every state must preserve at least one path to victory for both players; characters do not obstruct paths |
| State | Compressed URL containing the complete current state and action history |
| Presentation | Flat whole board visible, Bauhaus-inspired geometric styling, grass texture, colored raised walls and knights, current-player and action-feedback display |
| Feedback | Blocked moves show a message and cell highlight with an optional Web Audio BANG; turns are announced visually and audibly |
| Testing | Oxlint, TypeScript, Playwright with Gherkin integration; feature files in `features/`; no separate unit-test suite |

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
| Resize board to 8×8 and add action feedback | Complete |
| Remove isometric transform and add GitHub Pages workflow | Complete |
| Verify stable tiles, BDD commands, and slowed-down testing | Complete |

## Errors Encountered

| Error | Resolution |
| --- | --- |
| `plan.sh init` failed because `pi-memory-md.memoryDir.localPath` is not configured | Used repo-local planning documents under `docs/` instead |
