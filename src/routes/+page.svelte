<script lang="ts">
  import { onMount } from 'svelte';
  import { WallMazeHarness, type ActionFeedback } from '$lib/harness';
  import { BOARD_SIZE, PLAYERS, type ActionResult, type Direction, type GameState, type Player, type Wall } from '$lib/game';
  import { playSound } from '$lib/sound';
  import Knight from '$lib/components/Knight.svelte';
  import WallArt from '$lib/components/Wall.svelte';
  import Castle from '$lib/components/Castle.svelte';

  const rows = Array.from({ length: BOARD_SIZE }, (_, index) => index);
  const columns = Array.from({ length: BOARD_SIZE }, (_, index) => index);
  let harness: WallMazeHarness | undefined;
  let state: GameState | null = null;
  let error = '';
  let helpOpen = false;
  let feedback: ActionFeedback | null = null;

  type BoardCell = {
    row: number;
    column: number;
    wall?: Wall;
    players: Player[];
  };

  $: cells = rows.flatMap((row) =>
    columns.map((column): BoardCell => {
      const currentState = state;
      const wall = currentState?.walls.find(
        (candidate) => candidate.row === row && candidate.column === column,
      );
      const players = currentState
        ? PLAYERS.filter((player) => {
            const position = currentState.players[player];
            return position.row === row && position.column === column;
          })
        : [];
      return { row, column, wall, players };
    }),
  );

  onMount(() => {
    const instance = new WallMazeHarness();
    harness = instance;
    const unsubscribe = instance.subscribe((nextState, nextError) => {
      state = nextState;
      error = nextError;
      feedback = instance.getFeedback();
    });
    (window as Window & { __wallMaze?: WallMazeHarness }).__wallMaze = instance;
    return () => {
      unsubscribe();
      delete (window as Window & { __wallMaze?: WallMazeHarness }).__wallMaze;
    };
  });

  function playCue(result: ActionResult | null | undefined): void {
    if (!result) return;
    if (!result.accepted) {
      playSound('blocked');
      return;
    }
    if (result.state.winner) {
      playSound('win');
      return;
    }
    playSound('turn');
  }

  function move(direction: Direction): void {
    if (helpOpen || !harness) return;
    playCue(harness.moveCurrent(direction));
  }

  function buildCell(row: number, column: number): void {
    if (helpOpen || !harness) return;
    playCue(harness.clickCell(row, column));
  }

  function keydown(event: KeyboardEvent): void {
    if (event.key === 'Escape' && helpOpen) {
      helpOpen = false;
      return;
    }
    if (helpOpen) return;
    const directions: Record<string, Direction> = {
      ArrowUp: 'north',
      w: 'north',
      ArrowDown: 'south',
      s: 'south',
      ArrowLeft: 'west',
      a: 'west',
      ArrowRight: 'east',
      d: 'east',
    };
    const direction = directions[event.key];
    if (direction) {
      event.preventDefault();
      move(direction);
    }
  }

  function wallCount(player: Player): number {
    return state?.walls.filter((wall) => wall.color === player).length ?? 0;
  }

  function cellDescription(cell: BoardCell): string {
    const contents = [
      cell.wall ? `${cell.wall.color} wall` : '',
      ...cell.players.map((player) => `${player} knight`),
    ].filter(Boolean);
    return `Row ${cell.row}, column ${cell.column}${contents.length ? `: ${contents.join(', ')}` : ': empty'}`;
  }

  function isBlockedCell(cell: BoardCell): boolean {
    return feedback?.kind === 'blocked-wall'
      && feedback.position?.row === cell.row
      && feedback.position?.column === cell.column;
  }
</script>

<svelte:window on:keydown={keydown} />

<svelte:head>
  <title>Wallfacer — 8×8</title>
  <meta name="description" content="A quiet two-player wall and knight game." />
</svelte:head>

<main>
  <header class="masthead">
    <div>
      <p class="eyebrow">A forgotten road · two knights</p>
      <h1>Wallfacer</h1>
      <p class="tagline">Raise a wall. Choose a road. Leave the other knight a way home.</p>
    </div>
    <button
      type="button"
      class="help-button"
      data-testid="help"
      aria-expanded={helpOpen}
      on:click={() => (helpOpen = true)}
    >
      Help <span aria-hidden="true">?</span>
    </button>
  </header>

  {#if error}
    <p data-testid="invalid-state" role="alert">{error}</p>
  {/if}

  {#if state}
    <section class="status" aria-label="Game state">
      <div class="turn-indicator" data-testid="turn-indicator" data-player={state.currentPlayer}>
        <span class="turn-dot" aria-hidden="true"></span>
        <div data-testid="current-player">Current player: {state.currentPlayer}</div>
      </div>
      <div data-testid="turn-count">Turn: {state.turnCount}</div>
      <div data-testid="wall-count-blue">Blue walls: {wallCount('Blue')}</div>
      <div data-testid="wall-count-red">Red walls: {wallCount('Red')}</div>
      {#if state.winner}<div data-testid="winner">Winner: {state.winner}</div>{/if}
    </section>

    {#if feedback}
      <div
        class="action-feedback"
        data-testid="action-feedback"
        data-kind={feedback.kind}
        data-player={feedback.player}
        role="status"
        aria-live="polite"
      >
        {feedback.message}
      </div>
    {/if}

    <section class="game-area" aria-label="Wallfacer game">
      <div class="castle castle-red" data-testid="castle-red" data-outside="true">
        <Castle player="Red" />
        <span>Red castle</span>
      </div>

      <div class="board-stage">
        <div
          class="board"
          data-testid="board"
          data-rows={BOARD_SIZE}
          data-columns={BOARD_SIZE}
          aria-label={`${BOARD_SIZE} by ${BOARD_SIZE} mechanics board`}
          style={`grid-template-columns: repeat(${BOARD_SIZE}, minmax(0, 1fr)); grid-template-rows: repeat(${BOARD_SIZE}, minmax(0, 1fr))`}
        >
          {#each cells as cell}
            <button
              type="button"
              class="cell"
              class:wall-blue={cell.wall?.color === 'Blue'}
              class:wall-red={cell.wall?.color === 'Red'}
              class:shared={cell.players.length > 1}
              class:blocked={isBlockedCell(cell)}
              data-testid={`cell-${cell.row}-${cell.column}`}
              data-row={cell.row}
              data-column={cell.column}
              data-wall={cell.wall?.color ?? ''}
              data-players={cell.players.join(',')}
              aria-label={cellDescription(cell)}
              on:click={() => buildCell(cell.row, cell.column)}
            >
              <span class="cell-art" aria-hidden="true">
                {#if cell.wall}
                  <WallArt player={cell.wall.color} />
                {/if}
                {#each cell.players as player}
                  <Knight {player} />
                {/each}
              </span>
            </button>
          {/each}
        </div>
      </div>

      <div class="castle castle-blue" data-testid="castle-blue" data-outside="true">
        <Castle player="Blue" />
        <span>Blue castle</span>
      </div>
    </section>

    <div class="controls" aria-label="Movement controls">
      <button type="button" data-testid="arrow-north" on:click={() => move('north')}>↑ North</button>
      <button type="button" data-testid="arrow-south" on:click={() => move('south')}>↓ South</button>
      <button type="button" data-testid="arrow-west" on:click={() => move('west')}>← West</button>
      <button type="button" data-testid="arrow-east" on:click={() => move('east')}>→ East</button>
    </div>

    <div class="secondary-controls">
      <button type="button" data-testid="new-game" on:click={() => harness?.newGame()}>New game</button>
      <button type="button" data-testid="copy-url" on:click={() => harness?.copyUrl()}>Copy URL</button>
    </div>
  {/if}
</main>

{#if helpOpen}
  <div class="help-backdrop" data-testid="help-overlay">
    <div
      class="help-panel"
      role="dialog"
      aria-modal="true"
      aria-labelledby="help-title"
    >
      <button
        type="button"
        class="help-close"
        data-testid="close-help"
        aria-label="Close help"
        on:click={() => (helpOpen = false)}
      >
        ×
      </button>
      <p class="eyebrow">Field notes</p>
      <h2 id="help-title">How to walk the wall</h2>
      <p>You and your opponent take turns. On your turn, choose one action:</p>
      <ul>
        <li><strong>Move</strong> one orthogonal step with arrows, WASD, or the arrow buttons.</li>
        <li><strong>Build</strong> by clicking any empty cell. Your wall takes that player's color.</li>
        <li><strong>Win</strong> by moving onto any cell of the enemy's home row.</li>
      </ul>
      <p class="help-note">A wall collision plays a BANG and flashes the cell. The turn indicator shows whose action comes next. Copy the URL to share the exact game, including its history.</p>
      <button type="button" class="help-done" on:click={() => (helpOpen = false)}>Back to the game</button>
    </div>
  </div>
{/if}

<style>
  :global(body) {
    margin: 0;
    min-height: 100vh;
    background: #f4f1e8;
    color: #171717;
    font-family: Arial, Helvetica, sans-serif;
  }

  :global(button) {
    font: inherit;
  }

  main {
    width: min(96vw, 1060px);
    margin: 0 auto;
    padding: 28px 24px 40px;
  }

  .masthead {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 20px;
    max-width: 900px;
    margin: 0 auto 22px;
    padding-bottom: 18px;
    border-bottom: 4px solid #171717;
  }

  .eyebrow {
    margin: 0 0 8px;
    color: #2563eb;
    font-size: .72rem;
    font-weight: 700;
    letter-spacing: .16em;
    text-transform: uppercase;
  }

  h1 {
    margin: 0;
    color: #171717;
    font-family: 'Arial Black', Arial, Helvetica, sans-serif;
    font-size: clamp(2.8rem, 7vw, 5rem);
    font-weight: 900;
    letter-spacing: -.04em;
    line-height: .9;
    text-transform: uppercase;
  }

  .tagline {
    max-width: 520px;
    margin: 14px 0 0;
    color: #4b5563;
    font-size: .86rem;
    line-height: 1.5;
  }

  .help-button {
    flex: 0 0 auto;
    padding: 9px 13px;
    border: 2px solid #171717;
    background: #f2c14e;
    color: #171717;
    font-weight: 700;
    box-shadow: 4px 4px 0 #171717;
    cursor: pointer;
  }

  .help-button span {
    display: inline-grid;
    place-items: center;
    width: 18px;
    height: 18px;
    margin-left: 5px;
    border: 2px solid #171717;
    border-radius: 50%;
  }

  .help-button:hover,
  .help-button:focus-visible {
    background: #171717;
    color: #f4f1e8;
    outline: 3px solid #2563eb;
    outline-offset: 2px;
  }

  .status {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 10px 20px;
    max-width: 900px;
    margin: 0 auto 16px;
    padding: 10px 0;
    border-top: 2px solid #171717;
    border-bottom: 2px solid #171717;
    color: #171717;
    font-size: .82rem;
    font-weight: 700;
  }

  .turn-indicator {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 10px;
    border: 2px solid #171717;
    background: #fff;
  }

  .turn-indicator[data-player='Blue'] {
    background: #dbeafe;
  }

  .turn-indicator[data-player='Red'] {
    background: #fee2e2;
  }

  .turn-dot {
    width: 14px;
    height: 14px;
    border: 2px solid #171717;
    border-radius: 50%;
    background: #2563eb;
  }

  .turn-indicator[data-player='Red'] .turn-dot {
    background: #dc2626;
  }

  .action-feedback {
    max-width: 900px;
    margin: 0 auto 16px;
    padding: 10px 12px;
    border: 2px solid #171717;
    background: #fff;
    color: #171717;
    font-weight: 700;
    text-align: center;
  }

  .action-feedback[data-kind='blocked-wall'],
  .action-feedback[data-kind='blocked-edge'] {
    border-color: #dc2626;
    background: #fee2e2;
    color: #991b1b;
  }

  .action-feedback[data-kind='turn'] {
    border-color: #2563eb;
    background: #dbeafe;
    color: #1e40af;
  }

  .action-feedback[data-kind='win'] {
    border-color: #d97706;
    background: #fef3c7;
    color: #92400e;
  }

  .game-area {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
  }

  .castle {
    display: flex;
    align-items: center;
    gap: 8px;
    color: #171717;
    font-size: .72rem;
    font-weight: 700;
    letter-spacing: .08em;
    text-transform: uppercase;
  }

  .castle-red {
    color: #b91c1c;
  }

  .castle-blue {
    color: #1d4ed8;
  }

  :global(.castle-art) {
    width: 76px;
    height: 58px;
    filter: drop-shadow(3px 3px 0 #171717);
  }

  .board-stage {
    display: flex;
    align-items: center;
    justify-content: center;
    width: min(90vw, 700px);
    padding: 12px 0 24px;
  }

  .board {
    display: grid;
    width: min(78vw, 560px);
    aspect-ratio: 1;
    overflow: visible;
    border: 3px solid #171717;
    background-color: #9fbf6a;
    background-image:
      repeating-linear-gradient(90deg, transparent 0 9px, rgba(39, 92, 45, .08) 10px, transparent 11px 18px),
      repeating-linear-gradient(0deg, transparent 0 13px, rgba(255, 255, 255, .08) 14px, transparent 15px 26px);
    box-shadow: 12px 12px 0 #171717;
  }

  .cell {
    position: relative;
    display: block;
    box-sizing: border-box;
    width: 100%;
    height: 100%;
    min-width: 0;
    min-height: 0;
    padding: 0;
    border: 1px solid rgba(23, 23, 23, .45);
    background: #b7d88a;
    color: #171717;
    cursor: pointer;
    line-height: 1;
    overflow: visible;
  }

  .cell::before {
    content: '';
    position: absolute;
    inset: 0;
    pointer-events: none;
    opacity: .28;
    background-image:
      repeating-linear-gradient(90deg, transparent 0 7px, rgba(39, 92, 45, .18) 8px, transparent 9px 14px),
      repeating-linear-gradient(0deg, transparent 0 11px, rgba(255, 255, 255, .12) 12px, transparent 13px 22px);
  }

  .cell-art {
    position: absolute;
    inset: 0;
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 2px;
    pointer-events: none;
    transform: translateY(-4px);
  }

  .cell-art :global(svg) {
    width: 82%;
    height: 82%;
    flex: 0 0 auto;
    filter: drop-shadow(2px 4px 0 rgba(23, 23, 23, .45));
  }

  .cell:nth-child(even) {
    background: #a9c97f;
  }

  .cell:hover,
  .cell:focus-visible {
    z-index: 2;
    background: #f2c14e;
    outline: 3px solid #2563eb;
    outline-offset: -3px;
  }

  .cell.wall-blue {
    background: #93c5fd;
  }

  .cell.wall-red {
    background: #fca5a5;
  }

  .cell.blocked {
    z-index: 3;
    outline: 4px solid #dc2626;
    outline-offset: -4px;
    animation: wall-bang .3s ease 1;
  }

  .cell.shared .cell-art :global(.knight) {
    width: 58%;
  }

  .cell.shared .cell-art :global(.knight + .knight) {
    margin-left: -12%;
  }

  .controls,
  .secondary-controls {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 8px;
    margin-top: 18px;
  }

  .secondary-controls {
    margin-top: 10px;
  }

  .controls button,
  .secondary-controls button {
    padding: 9px 14px;
    border: 2px solid #171717;
    background: #171717;
    color: #f4f1e8;
    font-weight: 700;
    cursor: pointer;
  }

  .secondary-controls button {
    background: #fff;
    color: #171717;
  }

  .controls button:hover,
  .secondary-controls button:hover,
  .controls button:focus-visible,
  .secondary-controls button:focus-visible {
    background: #f2c14e;
    color: #171717;
    outline: 3px solid #2563eb;
    outline-offset: 2px;
  }

  .help-backdrop {
    position: fixed;
    inset: 0;
    z-index: 20;
    display: grid;
    place-items: center;
    padding: 20px;
    background: #17171799;
    backdrop-filter: blur(2px);
  }

  .help-panel {
    position: relative;
    width: min(100%, 430px);
    padding: 24px;
    border: 3px solid #171717;
    background: #f4f1e8;
    box-shadow: 10px 10px 0 #171717;
    color: #171717;
    line-height: 1.5;
  }

  .help-panel .eyebrow {
    color: #2563eb;
  }

  .help-panel h2 {
    margin: 0 0 12px;
    color: #171717;
    font-family: 'Arial Black', Arial, Helvetica, sans-serif;
    font-size: 1.65rem;
    font-weight: 900;
  }

  .help-panel p,
  .help-panel li {
    font-size: .86rem;
  }

  .help-panel ul {
    padding-left: 20px;
  }

  .help-panel li + li {
    margin-top: 8px;
  }

  .help-note {
    padding-top: 10px;
    border-top: 2px solid #171717;
    color: #4b5563;
  }

  .help-close {
    position: absolute;
    top: 8px;
    right: 10px;
    padding: 0 4px;
    border: 0;
    background: transparent;
    color: #171717;
    font-size: 1.5rem;
    cursor: pointer;
  }

  .help-done {
    padding: 8px 12px;
    border: 2px solid #171717;
    background: #171717;
    color: #f4f1e8;
    font-weight: 700;
    cursor: pointer;
  }

  .help-done:hover,
  .help-done:focus-visible,
  .help-close:focus-visible {
    background: #f2c14e;
    color: #171717;
    outline: 3px solid #2563eb;
    outline-offset: 2px;
  }

  @keyframes wall-bang {
    0%, 100% { filter: brightness(1); }
    50% { filter: brightness(1.35); }
  }

  @media (max-width: 600px) {
    main {
      padding: 18px 12px 28px;
    }

    .masthead {
      margin-bottom: 16px;
    }

    h1 {
      font-size: 2.8rem;
    }

    .tagline {
      font-size: .78rem;
    }

    .status {
      gap: 6px 10px;
      font-size: .72rem;
    }

    .board-stage {
      width: 96vw;
      padding: 8px 0 20px;
    }

    .board {
      width: 84vw;
      box-shadow: 8px 8px 0 #171717;
    }

    :global(.castle-art) {
      width: 58px;
      height: 44px;
    }

    .castle {
      font-size: .62rem;
    }

    .controls,
    .secondary-controls {
      gap: 6px;
    }

    .controls button,
    .secondary-controls button {
      padding: 7px 9px;
      font-size: .75rem;
    }

    .help-panel {
      padding: 20px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .cell.blocked {
      animation: none;
    }
  }
</style>
