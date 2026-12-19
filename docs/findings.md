# Findings: Agreed Game Rules

These are the explicit product decisions captured before implementation.

## Board and Players

- The logical board is an 8×8 square grid with zero-based `(row, column)` coordinates.
- Row 0 is the top edge; row 7 is the bottom edge. Column 0 is the left edge; column 7 is the right edge.
- Blue starts at `(7, 3)` and Red starts at `(0, 3)`.
- Blue's castle is decorative and outside the bottom edge; Red's castle is decorative and outside the top edge.
- The castles are not playable cells and do not affect movement or pathfinding.
- Blue wins by moving onto any cell in row 0. Red wins by moving onto any cell in row 7.
- The whole 8×8 board remains playable, including both home rows.

## Turns and Actions

- A new game randomly chooses Blue or Red to move first.
- The chosen starting player is part of the encoded state so loading or sharing a URL does not reroll it.
- A turn consists of exactly one action: move one step or build one wall.
- The turn count starts at 0 and increases by 1 after each accepted action.
- Passing, skipping, and building more than one wall in a turn are not allowed.
- Rejected actions leave the board, turn count, current player, and action history unchanged.
- Movement is one cell north, south, east, or west. Diagonal movement and edge wrapping are not allowed.
- Players do not block each other. They may share a cell and walk through each other; a shared cell renders both characters side by side.
- Building uses a click on a board cell. Movement uses arrow keys, WASD, or the on-screen arrow buttons.

## Walls and Validity

- A wall can be built on any empty, non-occupied cell, including a home-row cell or a previously visited cell.
- A cell already containing a wall or character cannot receive another wall.
- Walls belong to the player who built them and use that player's color.
- Walls block movement and pathfinding for both players.
- After every action, both players must retain at least one path through non-wall cells to the opponent's winning row.
- A wall build that would violate this invariant is illegal and must not change the state or consume the turn.
- The same invariant applies after movement: a move that would leave the moving player unable to reach the winning row is illegal.
- Because characters do not block, they are ignored during pathfinding.

## Presentation and State

- The board uses square tiles with a subtle isometric-style tilt and original pixel-art SVG details.
- The entire board is visible without requiring panning or zooming.
- The UI uses a restrained Bauhaus-inspired geometric style with bold sans-serif typography and no rain animation.
- The UI shows the current player, turn number, wall counts, game status or winner, and a copyable URL.
- Blocked moves show a visible message and highlight the target cell; successful actions announce the next player.
- Web Audio provides optional blocked-move, turn-change, and win cues.
- The URL contains a compressed representation of the complete current state and action history.
- Loading a shared URL restores the same state without requiring a backend.

## Engineering Approach

- Use Svelte and SvelteKit with static output and no server-side game state.
- Keep Gherkin feature files in `features/`.
- Integrate Gherkin scenarios with Playwright step definitions.
- Drive implementation through the specification loop: failing scenario, minimal implementation, passing scenario, then refactor.
- Do not add a separate unit-test suite for this initial specification-driven phase.
