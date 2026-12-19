# TODO

## Completed

- [x] Clarify the game rules and product decisions
- [x] Record the agreed rules in `docs/findings.md`
- [x] Write Gherkin specifications in `features/`
- [x] Add the project task plan and goals

## Completed follow-up

- [x] Remove the isometric transform and keep all grass cells the same size
- [x] Add colored raised wall and knight artwork
- [x] Add the GitHub Pages deployment workflow and `/wallfacer` base path
- [x] Document BDD generation, Playwright execution, and slowed-down testing
- [x] Make every Gherkin scenario pass through Playwright (50/50)

## Security and future research

- [ ] Evaluate development-container isolation for Pi and project workflows.
- [ ] Evaluate Apple-container isolation for Pi and project workflows.
- [ ] Research Pi auto-approval mode and safe permission-gate behavior.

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
- [x] Render a minimal 8×8 board with characters, walls, and external castles
- [x] Add keyboard, WASD, on-screen arrow, and click controls
- [x] Add current-player, turn, wall-count, winner, and copy-URL UI
- [x] Add blocked-wall visual and acoustic feedback plus turn announcements
- [x] Replace the rain animation with a restrained Bauhaus-inspired style
- [x] Add Oxlint for TypeScript and an `npm run lint` script
- [x] Review and publish the flat grass board and GitHub Pages update
- [x] Verify copied URLs restore the complete state and history
- [x] Check malformed URLs fail safely
- [x] Review the behavior against every feature file

## Not planned for the initial phase

- [ ] Separate unit-test suite (explicitly deferred by the product decision)
- [ ] Backend persistence or multiplayer server
- [ ] Edge wrapping or diagonal movement
- [ ] Pass/skip turns
