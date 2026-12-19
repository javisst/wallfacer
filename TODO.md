# TODO

## Completed

- [x] Clarify the game rules and product decisions
- [x] Record the agreed rules in `docs/findings.md`
- [x] Write Gherkin specifications in `features/`
- [x] Add the project task plan and goals

## Next: container verification and visual polish

- [ ] Verify the Apple container build/test/startup workflow
- [ ] Polish the minimal cozy pixel-art presentation

## Completed implementation

- [x] Scaffold a static SvelteKit application
- [x] Add Playwright with Gherkin integration
- [x] Implement step definitions for the scenarios in `features/`
- [x] Implement the versioned game-state model
- [x] Implement compressed URL encoding, decoding, and action history
- [x] Implement orthogonal movement and turn switching
- [x] Implement wall building and occupied-cell validation
- [x] Implement path-to-victory validation for both players
- [x] Implement victory detection and end-of-game action rejection
- [x] Render a minimal 16×16 board with characters, walls, and external castles
- [x] Add keyboard, WASD, on-screen arrow, and click controls
- [x] Add current-player, turn, wall-count, winner, and copy-URL UI
- [x] Make every Gherkin scenario pass through Playwright (45/45)
- [x] Verify copied URLs restore the complete state and history
- [x] Check malformed URLs fail safely
- [x] Review the behavior against every feature file

## Not planned for the initial phase

- [ ] Separate unit-test suite (explicitly deferred by the product decision)
- [ ] Backend persistence or multiplayer server
- [ ] Edge wrapping or diagonal movement
- [ ] Pass/skip turns
