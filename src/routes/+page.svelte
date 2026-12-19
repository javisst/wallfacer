<script lang="ts">
  import { onMount } from 'svelte';
  import { WallMazeHarness } from '$lib/harness';
  import { PLAYERS, type Direction, type GameState, type Player, type Wall } from '$lib/game';
  import Knight from '$lib/components/Knight.svelte';
  import WallArt from '$lib/components/Wall.svelte';
  import Castle from '$lib/components/Castle.svelte';

  const rows = Array.from({ length: 16 }, (_, index) => index);
  const columns = Array.from({ length: 16 }, (_, index) => index);
  let harness: WallMazeHarness | undefined;
  let state: GameState | null = null;
  let error = '';
  let helpOpen = false;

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
    });
    (window as Window & { __wallMaze?: WallMazeHarness }).__wallMaze = instance;
    return () => {
      unsubscribe();
      delete (window as Window & { __wallMaze?: WallMazeHarness }).__wallMaze;
    };
  });

  function move(direction: Direction): void {
    if (!helpOpen) harness?.moveCurrent(direction);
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
</script>

<svelte:window on:keydown={keydown} />

<svelte:head>
  <title>Wallfacer — a forgotten road</title>
  <meta name="description" content="A quiet two-player wall and knight game." />
</svelte:head>

<div class="rain" aria-hidden="true"></div>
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
      <div data-testid="current-player">Current player: {state.currentPlayer}</div>
      <div data-testid="turn-count">Turn: {state.turnCount}</div>
      <div data-testid="wall-count-blue">Blue walls: {wallCount('Blue')}</div>
      <div data-testid="wall-count-red">Red walls: {wallCount('Red')}</div>
      {#if state.winner}<div data-testid="winner">Winner: {state.winner}</div>{/if}
    </section>

    <section class="game-area" aria-label="Wallfacer game">
      <div class="castle castle-red" data-testid="castle-red" data-outside="true">
        <Castle player="Red" />
        <span>Red castle</span>
      </div>

      <div class="board-stage">
        <div
          class="board"
          data-testid="board"
          data-rows="16"
          data-columns="16"
          aria-label="16 by 16 mechanics board"
        >
          {#each cells as cell}
            <button
              type="button"
              class="cell"
              class:wall-blue={cell.wall?.color === 'Blue'}
              class:wall-red={cell.wall?.color === 'Red'}
              class:shared={cell.players.length > 1}
              data-testid={`cell-${cell.row}-${cell.column}`}
              data-row={cell.row}
              data-column={cell.column}
              data-wall={cell.wall?.color ?? ''}
              data-players={cell.players.join(',')}
              aria-label={cellDescription(cell)}
              on:click={() => harness?.clickCell(cell.row, cell.column)}
            >
              {#if cell.wall}
                <WallArt player={cell.wall.color} />
              {/if}
              {#each cell.players as player}
                <Knight {player} />
              {/each}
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
      <p class="help-note">Walls block both knights. Every accepted wall must leave both players a path to victory. Copy the URL to share the exact game, including its history.</p>
      <button type="button" class="help-done" on:click={() => (helpOpen = false)}>Back to the rain</button>
    </div>
  </div>
{/if}

<style>
  :global(body) {
    margin: 0;
    min-height: 100vh;
    background:
      radial-gradient(circle at 50% -10%, #26383d 0, transparent 42%),
      linear-gradient(180deg, #111e25 0%, #0c151b 100%);
    color: #d8cfb9;
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  }

  :global(button) {
    font: inherit;
  }

  .rain {
    position: fixed;
    inset: 0;
    z-index: 0;
    pointer-events: none;
    opacity: .18;
    background-image: repeating-linear-gradient(105deg, transparent 0 18px, #a7b4b3 19px, transparent 20px 37px);
    background-size: 80px 80px;
    animation: rain-fall 1.8s linear infinite;
  }

  main {
    position: relative;
    z-index: 1;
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
  }

  .eyebrow {
    margin: 0 0 8px;
    color: #8fa3a5;
    font-size: .68rem;
    letter-spacing: .18em;
    text-transform: uppercase;
  }

  h1 {
    margin: 0;
    color: #d8c9a8;
    font-family: Georgia, 'Times New Roman', serif;
    font-size: clamp(2.8rem, 7vw, 5rem);
    font-weight: 400;
    letter-spacing: .08em;
    line-height: .95;
    text-shadow: 3px 3px 0 #091116;
  }

  .tagline {
    max-width: 520px;
    margin: 14px 0 0;
    color: #9ba9a6;
    font-size: .82rem;
    line-height: 1.6;
  }

  .help-button {
    flex: 0 0 auto;
    padding: 8px 12px;
    border: 1px solid #6f7f7c;
    background: #17262c;
    color: #d8c9a8;
    cursor: pointer;
  }

  .help-button span {
    display: inline-grid;
    place-items: center;
    width: 18px;
    height: 18px;
    margin-left: 5px;
    border: 1px solid #8fa3a5;
    border-radius: 50%;
  }

  .help-button:hover,
  .help-button:focus-visible {
    background: #2b3d42;
    outline: 2px solid #c49a5a;
    outline-offset: 2px;
  }

  .status {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 8px 20px;
    max-width: 900px;
    margin: 0 auto 18px;
    padding: 10px 0;
    border-top: 1px solid #34464a;
    border-bottom: 1px solid #34464a;
    color: #b7c0b5;
    font-size: .78rem;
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
    color: #aeb8ad;
    font-size: .68rem;
    letter-spacing: .12em;
    text-transform: uppercase;
  }

  .castle-red {
    color: #c58a7d;
  }

  .castle-blue {
    color: #8fb2c1;
  }

  :global(.castle-art) {
    width: 76px;
    height: 58px;
    filter: drop-shadow(3px 4px 0 #091116);
  }

  .board-stage {
    display: flex;
    align-items: center;
    justify-content: center;
    width: min(90vw, 700px);
    height: min(66vw, 480px);
    perspective: 1200px;
  }

  .board {
    display: grid;
    grid-template-columns: repeat(16, minmax(0, 1fr));
    width: min(76vw, 540px);
    aspect-ratio: 1;
    overflow: hidden;
    border: 3px solid #77817a;
    background: #26343a;
    box-shadow: 18px 24px 0 #091116, 0 20px 35px #0008;
    transform: rotateX(54deg) rotateZ(-12deg);
    transform-origin: center;
    transform-style: preserve-3d;
  }

  .cell {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    min-width: 0;
    min-height: 0;
    padding: 0;
    border: 1px solid #2b3a3e;
    background: #53605a;
    color: #d8cfb9;
    cursor: pointer;
    line-height: 1;
    transform: translateZ(1px);
  }

  .cell:nth-child(even) {
    background: #4b5954;
  }

  .cell:hover,
  .cell:focus-visible {
    z-index: 2;
    background: #68736a;
    outline: 2px solid #c49a5a;
    outline-offset: -2px;
  }

  .cell.wall-blue,
  .cell.wall-red {
    background: #34474e;
  }

  :global(.wall-art) {
    width: 92%;
    height: 92%;
    filter: drop-shadow(2px 3px 0 #0b1216);
  }

  :global(.knight) {
    width: 82%;
    height: 82%;
    overflow: visible;
    filter: drop-shadow(2px 3px 0 #0b1216);
  }

  :global(.cell.shared .knight) {
    width: 62%;
  }

  :global(.cell.shared .knight + .knight) {
    margin-left: -18%;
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
    padding: 8px 12px;
    border: 1px solid #5f6d68;
    background: #1d2b31;
    color: #d8c9a8;
    cursor: pointer;
  }

  .controls button:hover,
  .secondary-controls button:hover,
  .controls button:focus-visible,
  .secondary-controls button:focus-visible {
    background: #33454a;
    outline: 2px solid #c49a5a;
    outline-offset: 2px;
  }

  .help-backdrop {
    position: fixed;
    inset: 0;
    z-index: 20;
    display: grid;
    place-items: center;
    padding: 20px;
    background: #071016d9;
    backdrop-filter: blur(3px);
  }

  .help-panel {
    position: relative;
    width: min(100%, 430px);
    padding: 24px;
    border: 3px solid #77817a;
    background: #d8c9a8;
    box-shadow: 8px 8px 0 #091116;
    color: #243238;
    line-height: 1.5;
  }

  .help-panel .eyebrow {
    color: #6b624e;
  }

  .help-panel h2 {
    margin: 0 0 12px;
    color: #243238;
    font-family: Georgia, 'Times New Roman', serif;
    font-size: 1.65rem;
    font-weight: 400;
  }

  .help-panel p,
  .help-panel li {
    font-size: .82rem;
  }

  .help-panel ul {
    padding-left: 18px;
  }

  .help-panel li + li {
    margin-top: 8px;
  }

  .help-note {
    padding-top: 10px;
    border-top: 1px solid #a99b7d;
    color: #5b5142;
  }

  .help-close {
    position: absolute;
    top: 8px;
    right: 10px;
    padding: 0 4px;
    border: 0;
    background: transparent;
    color: #243238;
    font-size: 1.5rem;
    cursor: pointer;
  }

  .help-done {
    padding: 8px 12px;
    border: 1px solid #243238;
    background: #243238;
    color: #d8c9a8;
    cursor: pointer;
  }

  .help-done:hover,
  .help-done:focus-visible,
  .help-close:focus-visible {
    outline: 2px solid #8e332d;
    outline-offset: 2px;
  }

  @keyframes rain-fall {
    from { background-position: 0 0; }
    to { background-position: -37px 80px; }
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
      font-size: .74rem;
    }

    .status {
      gap: 6px 12px;
      font-size: .7rem;
    }

    .board-stage {
      width: 96vw;
      height: 62vw;
    }

    .board {
      width: 82vw;
      box-shadow: 10px 14px 0 #091116, 0 15px 25px #0008;
    }

    :global(.castle-art) {
      width: 58px;
      height: 44px;
    }

    .castle {
      font-size: .6rem;
    }

    .controls,
    .secondary-controls {
      gap: 6px;
    }

    .controls button,
    .secondary-controls button {
      padding: 7px 9px;
      font-size: .72rem;
    }

    .help-panel {
      padding: 20px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .rain {
      animation: none;
    }
  }
</style>
