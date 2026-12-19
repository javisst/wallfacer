import {
  BOARD_SIZE,
  START_COLUMN,
  buildWall,
  createGameFromSnapshot,
  createInitialGame,
  cloneSnapshot,
  getMoveDestination,
  hasPathToRow,
  movePlayer,
  replayHistory,
  validateGameState,
  type ActionResult,
  type Direction,
  type GameSnapshot,
  type GameState,
  type Player,
  type Position,
  type Wall,
} from './game';
import { decodeGameState, encodeGameState } from './state-codec';

// Keep the harness independent of Svelte so Playwright can drive the same mechanics.
export interface FixturePatch {
  blue?: Position;
  red?: Position;
  walls?: Wall[];
  currentPlayer?: Player;
  turnCount?: number;
  winner?: Player | null;
}

export type HarnessListener = (state: GameState | null, error: string) => void;

export type ActionFeedbackKind = 'turn' | 'win' | 'blocked-wall' | 'blocked-edge' | 'invalid';

export interface ActionFeedback {
  kind: ActionFeedbackKind;
  player: Player;
  message: string;
  position?: Position;
}

const DEFAULT_FIXTURE: GameSnapshot = {
  players: {
    Blue: { row: BOARD_SIZE - 1, column: START_COLUMN },
    Red: { row: 0, column: START_COLUMN },
  },
  walls: [],
  currentPlayer: 'Blue',
  turnCount: 0,
  winner: null,
};

export class WallMazeHarness {
  state: GameState | null = null;
  error = '';
  feedback: ActionFeedback | null = null;
  private fixture: GameSnapshot = createGameFromSnapshot(DEFAULT_FIXTURE).initial;
  private forcedStartingPlayer?: Player;
  private historyBeforeAction: GameState['history'] = [];
  private listeners = new Set<HarnessListener>();

  constructor() {
    this.loadFromLocation();
  }

  subscribe(listener: HarnessListener): () => void {
    this.listeners.add(listener);
    listener(this.state, this.error);
    return () => this.listeners.delete(listener);
  }

  private emit(): void {
    for (const listener of this.listeners) listener(this.state, this.error);
  }

  private loadFromLocation(): void {
    const encoded = new URLSearchParams(window.location.search).get('state');
    if (!encoded) {
      this.newGame();
      return;
    }
    try {
      this.state = decodeGameState(encoded);
      this.fixture = cloneSnapshot(this.state.initial);
      this.error = '';
      this.feedback = null;
    } catch {
      this.state = null;
      this.error = 'Invalid game state in URL';
    }
  }

  private syncUrl(): void {
    if (!this.state) return;
    const url = new URL(window.location.href);
    url.searchParams.set('state', encodeGameState(this.state));
    window.history.replaceState({}, '', url);
  }

  private update(patch: FixturePatch): void {
    const next: GameSnapshot = {
      players: {
        Blue: patch.blue ? { ...patch.blue } : { ...this.fixture.players.Blue },
        Red: patch.red ? { ...patch.red } : { ...this.fixture.players.Red },
      },
      walls: patch.walls ? patch.walls.map((wall) => ({ ...wall })) : this.fixture.walls.map((wall) => ({ ...wall })),
      currentPlayer: patch.currentPlayer ?? this.fixture.currentPlayer,
      turnCount: patch.turnCount ?? this.fixture.turnCount,
      winner: patch.winner === undefined ? this.fixture.winner : patch.winner,
    };
    const validationError = validateGameState(createGameFromSnapshot(next));
    if (validationError) throw new Error(`Invalid fixture: ${validationError}`);
    this.fixture = createGameFromSnapshot(next).initial;
    this.state = createGameFromSnapshot(next);
    this.error = '';
    this.feedback = null;
    this.syncUrl();
    this.emit();
  }

  setFixture(patch: FixturePatch): void {
    this.update(patch);
  }

  setRandomStartingPlayer(player: Player): void {
    this.forcedStartingPlayer = player;
  }

  newGame(startingPlayer?: Player): void {
    this.state = createInitialGame(startingPlayer ?? this.forcedStartingPlayer);
    this.fixture = cloneSnapshot(this.state.initial);
    this.error = '';
    this.feedback = null;
    this.syncUrl();
    this.emit();
  }

  getState(): GameState | null {
    return this.state;
  }

  getError(): string {
    return this.error;
  }

  getHistoryBeforeAction(): GameState['history'] {
    return this.historyBeforeAction;
  }

  getFeedback(): ActionFeedback | null {
    return this.feedback;
  }

  private recordFeedback(result: ActionResult, player: Player, position?: Position): void {
    if (!result.accepted) {
      const wallBlocked = result.error === 'A wall blocks this cell';
      const edgeBlocked = result.error === 'Movement cannot wrap around an edge';
      this.feedback = {
        kind: wallBlocked ? 'blocked-wall' : edgeBlocked ? 'blocked-edge' : 'invalid',
        player,
        message: wallBlocked
          ? `${player} is blocked by a wall`
          : edgeBlocked
            ? `${player} hit the edge of the field`
            : result.error ?? 'Action not allowed',
        position,
      };
      return;
    }
    const winner = result.state.winner;
    this.feedback = winner
      ? { kind: 'win', player: winner, message: `${winner} wins!` }
      : { kind: 'turn', player: result.state.currentPlayer, message: `${result.state.currentPlayer}'s turn` };
  }

  move(player: Player, direction: Direction): ActionResult | null {
    if (!this.state) return null;
    this.historyBeforeAction = this.state.history.map((action) => ({ ...action }));
    const destination = getMoveDestination(this.state, player, direction);
    const result = movePlayer(this.state, player, direction);
    this.recordFeedback(result, player, destination);
    if (result.accepted) {
      this.state = result.state;
      this.syncUrl();
    }
    this.emit();
    return result;
  }

  build(player: Player, row: number, column: number): ActionResult | null {
    if (!this.state) return null;
    this.historyBeforeAction = this.state.history.map((action) => ({ ...action }));
    const result = buildWall(this.state, player, { row, column });
    this.recordFeedback(result, player, { row, column });
    if (result.accepted) {
      this.state = result.state;
      this.syncUrl();
    }
    this.emit();
    return result;
  }

  moveCurrent(direction: Direction): ActionResult | null {
    return this.state ? this.move(this.state.currentPlayer, direction) : null;
  }

  clickCell(row: number, column: number): ActionResult | null {
    return this.state ? this.build(this.state.currentPlayer, row, column) : null;
  }

  copyUrl(): Promise<void> {
    const url = window.location.href;
    (window as Window & { __copiedUrl?: string }).__copiedUrl = url;
    return navigator.clipboard.writeText(url);
  }

  getUrl(): string {
    return window.location.href;
  }

  replayHistory(): GameState | null {
    return this.state ? replayHistory(this.state) : null;
  }

  hasPath(player: Player, targetRow: number): boolean {
    return this.state ? hasPathToRow(this.state, player, targetRow) : false;
  }
}
