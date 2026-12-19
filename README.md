# Wallfacer

A quiet, browser-only two-player medieval dream built with Svelte and SvelteKit. Raise walls, guide your knight, and share the exact game through a compressed URL.

> **Status:** playable Wallfacer preview with an 8×8 Bauhaus-inspired board, original SVG pixel art, Help overlay, blocked-move visual and audio feedback, and a 49-scenario Playwright/Gherkin suite. The production image builds and starts successfully with Apple container.

## Game summary

- 8×8 logical square board, rendered with a subtle isometric-style tilt and original pixel-art SVG details.
- Blue starts at row 7, column 3; Red starts at row 0, column 3.
- The starting player is random and is stored in the shared state.
- Each turn is exactly one action: move one orthogonal step or build one wall.
- Players can share cells; only walls and board edges block movement.
- Blue wins by reaching any cell in row 0; Red wins by reaching any cell in row 7.
- Every state must preserve a path to victory for both players.
- Blocked moves show a visible message and cell highlight with an optional Web Audio BANG; turn changes are also announced.
- The complete current state and action history are encoded in a compressed, copyable URL.
- Static SvelteKit output; no backend or server-side game state.

## Specification and planning

- [Gherkin features](features/)
- [Agreed rules and findings](docs/findings.md)
- [Task plan](docs/task_plan.md)
- [TODO list](TODO.md)
- [Specification-driven test workflow](docs/test-workflow.md)
- [Progress log](docs/progress.md)

## Development approach

The Gherkin features are the source of truth for behavior. Implementation proceeds through failing Playwright scenarios, minimal changes, passing scenarios, and refactoring. See the [test workflow](docs/test-workflow.md) for the intended loop.

## Local development

```bash
npm run dev
npm run check
npm run lint
npm run build
npx playwright test
```

## Container

```bash
container build -t wallfacer:local .
container create --name wallfacer -p 8080:80 wallfacer:local
container start wallfacer
```

Then open `http://localhost:8080`.

The current preview is available at `http://localhost:5173/` when the dev server is running.
