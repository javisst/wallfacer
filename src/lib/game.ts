export const BOARD_SIZE = 8;
export const START_COLUMN = Math.floor(BOARD_SIZE / 2) - 1;
export const PLAYERS = ['Blue', 'Red'] as const;

export type Player = (typeof PLAYERS)[number];
export type Direction = 'north' | 'south' | 'east' | 'west';

export interface Position {
  row: number;
  column: number;
}

export interface Wall extends Position {
  color: Player;
}

export interface GameSnapshot {
  players: Record<Player, Position>;
  walls: Wall[];
  currentPlayer: Player;
  turnCount: number;
  winner: Player | null;
}

export type Action =
  | { type: 'move'; player: Player; direction: Direction }
  | { type: 'build'; player: Player; position: Position };

export interface GameState extends GameSnapshot {
  version: 1;
  boardSize: typeof BOARD_SIZE;
  history: Action[];
  initial: GameSnapshot;
}

export interface ActionResult {
  accepted: boolean;
  state: GameState;
  error?: string;
}

const DIRECTION_DELTAS: Record<Direction, Position> = {
  north: { row: -1, column: 0 },
  south: { row: 1, column: 0 },
  east: { row: 0, column: 1 },
  west: { row: 0, column: -1 },
};

export function otherPlayer(player: Player): Player {
  return player === 'Blue' ? 'Red' : 'Blue';
}

export function winningRow(player: Player): number {
  return player === 'Blue' ? 0 : BOARD_SIZE - 1;
}

export function isInside(position: Position): boolean {
  return (
    Number.isInteger(position.row) &&
    Number.isInteger(position.column) &&
    position.row >= 0 &&
    position.row < BOARD_SIZE &&
    position.column >= 0 &&
    position.column < BOARD_SIZE
  );
}

export function clonePosition(position: Position): Position {
  return { row: position.row, column: position.column };
}

export function cloneSnapshot(snapshot: GameSnapshot): GameSnapshot {
  return {
    players: {
      Blue: clonePosition(snapshot.players.Blue),
      Red: clonePosition(snapshot.players.Red),
    },
    walls: snapshot.walls.map((wall) => ({ ...wall })),
    currentPlayer: snapshot.currentPlayer,
    turnCount: snapshot.turnCount,
    winner: snapshot.winner,
  };
}

export function snapshotFromState(state: GameState): GameSnapshot {
  return cloneSnapshot(state);
}

export function createGameFromSnapshot(snapshot: GameSnapshot): GameState {
  const initial = cloneSnapshot(snapshot);
  return {
    ...cloneSnapshot(snapshot),
    version: 1,
    boardSize: BOARD_SIZE,
    history: [],
    initial,
  };
}

export function createInitialGame(
  startingPlayer?: Player,
  random: () => number = Math.random,
): GameState {
  const currentPlayer = startingPlayer ?? (random() < 0.5 ? 'Blue' : 'Red');
  return createGameFromSnapshot({
    players: {
      Blue: { row: BOARD_SIZE - 1, column: START_COLUMN },
      Red: { row: 0, column: START_COLUMN },
    },
    walls: [],
    currentPlayer,
    turnCount: 0,
    winner: null,
  });
}

export function wallAt(state: GameSnapshot, position: Position): Wall | undefined {
  return state.walls.find(
    (wall) => wall.row === position.row && wall.column === position.column,
  );
}

export function playerAt(state: GameSnapshot, position: Position): Player | undefined {
  return PLAYERS.find((player) => {
    const candidate = state.players[player];
    return candidate.row === position.row && candidate.column === position.column;
  });
}

export function getMoveDestination(state: GameSnapshot, player: Player, direction: Direction): Position {
  const delta = DIRECTION_DELTAS[direction];
  return {
    row: state.players[player].row + delta.row,
    column: state.players[player].column + delta.column,
  };
}

export function hasLegalMove(state: GameSnapshot, player: Player): boolean {
  const position = state.players[player];
  return (Object.keys(DIRECTION_DELTAS) as Direction[]).some((direction) => {
    const delta = DIRECTION_DELTAS[direction];
    const destination = {
      row: position.row + delta.row,
      column: position.column + delta.column,
    };
    return isInside(destination) && !wallAt(state, destination);
  });
}

/** Characters are deliberately ignored: only walls and board edges obstruct paths. */
export function hasPathToRow(
  state: GameSnapshot,
  player: Player,
  targetRow = winningRow(player),
): boolean {
  const start = state.players[player];
  if (start.row === targetRow) return true;

  const walls = new Set(state.walls.map((wall) => `${wall.row},${wall.column}`));
  const queue: Position[] = [clonePosition(start)];
  const visited = new Set([`${start.row},${start.column}`]);

  for (let index = 0; index < queue.length; index += 1) {
    const current = queue[index];
    for (const delta of Object.values(DIRECTION_DELTAS)) {
      const next = { row: current.row + delta.row, column: current.column + delta.column };
      if (!isInside(next)) continue;
      const key = `${next.row},${next.column}`;
      if (walls.has(key) || visited.has(key)) continue;
      if (next.row === targetRow) return true;
      visited.add(key);
      queue.push(next);
    }
  }

  return false;
}

function isPosition(value: unknown): value is Position {
  if (!value || typeof value !== 'object') return false;
  const position = value as Partial<Position>;
  return isInside(position as Position);
}

function isPlayer(value: unknown): value is Player {
  return value === 'Blue' || value === 'Red';
}

function isSnapshotShape(value: unknown): value is GameSnapshot {
  if (!value || typeof value !== 'object') return false;
  const snapshot = value as Partial<GameSnapshot>;
  if (!snapshot.players || !isPosition(snapshot.players.Blue) || !isPosition(snapshot.players.Red)) {
    return false;
  }
  if (!Array.isArray(snapshot.walls)) return false;
  const walls: unknown[] = snapshot.walls;
  if (!walls.every((wall) => wall && typeof wall === 'object')) return false;
  const validWalls = walls as Wall[];
  if (
    !validWalls.every(
      (wall, index) =>
        isPosition(wall) &&
        isPlayer(wall.color) &&
        !validWalls.some(
          (other, otherIndex) =>
            otherIndex !== index && other.row === wall.row && other.column === wall.column,
        ),
    )
  ) {
    return false;
  }
  if (!isPlayer(snapshot.currentPlayer)) return false;
  if (!Number.isInteger(snapshot.turnCount) || (snapshot.turnCount as number) < 0) return false;
  return snapshot.winner === null || isPlayer(snapshot.winner);
}

function isActionShape(value: unknown): value is Action {
  if (!value || typeof value !== 'object') return false;
  const action = value as Partial<Action>;
  if (!isPlayer(action.player)) return false;
  if (action.type === 'move') {
    return (
      action.direction === 'north' ||
      action.direction === 'south' ||
      action.direction === 'east' ||
      action.direction === 'west'
    );
  }
  if (action.type === 'build') return isPosition(action.position);
  return false;
}

export function isGameStateShape(value: unknown): value is GameState {
  if (!value || typeof value !== 'object') return false;
  const state = value as Partial<GameState>;
  const snapshot = state as GameSnapshot;
  return (
    state.version === 1 &&
    state.boardSize === BOARD_SIZE &&
    isSnapshotShape(snapshot) &&
    isSnapshotShape(state.initial) &&
    Array.isArray(state.history) &&
    state.history.every(isActionShape)
  );
}

/** Validates both the current snapshot and the invariant required after every action. */
export function isSnapshotValid(snapshot: GameSnapshot): boolean {
  if (!isSnapshotShape(snapshot)) return false;
  if (snapshot.walls.some((wall) => playerAt(snapshot, wall))) return false;

  const blueOnTarget = snapshot.players.Blue.row === winningRow('Blue');
  const redOnTarget = snapshot.players.Red.row === winningRow('Red');
  if (snapshot.winner === null && (blueOnTarget || redOnTarget)) return false;
  if (snapshot.winner === 'Blue' && !blueOnTarget) return false;
  if (snapshot.winner === 'Red' && !redOnTarget) return false;
  if (snapshot.winner && blueOnTarget && redOnTarget) return false;

  if (!hasPathToRow(snapshot, 'Blue') || !hasPathToRow(snapshot, 'Red')) return false;
  if (snapshot.winner === null && (!hasLegalMove(snapshot, 'Blue') || !hasLegalMove(snapshot, 'Red'))) {
    return false;
  }
  return true;
}

function rejected(state: GameState, error: string): ActionResult {
  return { accepted: false, state, error };
}

function accepted(state: GameState): ActionResult {
  return { accepted: true, state };
}

function canAct(state: GameState, player: Player): string | undefined {
  if (state.winner !== null) return 'The game is already over';
  if (state.currentPlayer !== player) return 'It is not this player\'s turn';
  return undefined;
}

function withAction(
  state: GameState,
  snapshot: GameSnapshot,
  action: Action,
): GameState {
  return {
    ...snapshot,
    version: 1,
    boardSize: BOARD_SIZE,
    history: [...state.history, action],
    initial: cloneSnapshot(state.initial),
  };
}

export function movePlayer(
  state: GameState,
  player: Player,
  direction: Direction,
): ActionResult {
  const turnError = canAct(state, player);
  if (turnError) return rejected(state, turnError);

  const destination = getMoveDestination(state, player, direction);
  if (!isInside(destination)) return rejected(state, 'Movement cannot wrap around an edge');
  if (wallAt(state, destination)) return rejected(state, 'A wall blocks this cell');

  const wins = destination.row === winningRow(player);
  const snapshot: GameSnapshot = {
    ...snapshotFromState(state),
    players: {
      ...snapshotFromState(state).players,
      [player]: destination,
    },
    currentPlayer: otherPlayer(player),
    turnCount: state.turnCount + 1,
    winner: wins ? player : null,
  };
  if (!isSnapshotValid(snapshot)) return rejected(state, 'This move would leave an invalid state');

  return accepted(
    withAction(
      state,
      snapshot,
      { type: 'move', player, direction },
    ),
  );
}

export function buildWall(
  state: GameState,
  player: Player,
  position: Position,
): ActionResult {
  const turnError = canAct(state, player);
  if (turnError) return rejected(state, turnError);
  if (!isInside(position)) return rejected(state, 'The cell is outside the board');
  if (wallAt(state, position)) return rejected(state, 'The cell already contains a wall');
  if (playerAt(state, position)) return rejected(state, 'A character occupies this cell');

  const snapshot: GameSnapshot = {
    ...snapshotFromState(state),
    walls: [...state.walls, { ...position, color: player }],
    currentPlayer: otherPlayer(player),
    turnCount: state.turnCount + 1,
    winner: null,
  };
  if (!isSnapshotValid(snapshot)) {
    return rejected(state, 'This wall would leave a player without a path to victory');
  }

  return accepted(
    withAction(
      state,
      snapshot,
      { type: 'build', player, position: clonePosition(position) },
    ),
  );
}

export function applyAction(state: GameState, action: Action): ActionResult {
  if (action.type === 'move') return movePlayer(state, action.player, action.direction);
  return buildWall(state, action.player, action.position);
}

export function replayHistory(state: GameState): GameState {
  let replayed = createGameFromSnapshot(state.initial);
  for (const action of state.history) {
    const result = applyAction(replayed, action);
    if (!result.accepted) throw new Error(`Invalid history action: ${result.error}`);
    replayed = result.state;
  }
  return replayed;
}

function snapshotsEqual(left: GameSnapshot, right: GameSnapshot): boolean {
  return (
    left.currentPlayer === right.currentPlayer &&
    left.turnCount === right.turnCount &&
    left.winner === right.winner &&
    left.players.Blue.row === right.players.Blue.row &&
    left.players.Blue.column === right.players.Blue.column &&
    left.players.Red.row === right.players.Red.row &&
    left.players.Red.column === right.players.Red.column &&
    left.walls.length === right.walls.length &&
    left.walls.every((wall, index) => {
      const other = right.walls[index];
      return (
        other &&
        wall.row === other.row &&
        wall.column === other.column &&
        wall.color === other.color
      );
    })
  );
}

function actionsEqual(left: Action[], right: Action[]): boolean {
  return (
    left.length === right.length &&
    left.every((action, index) => {
      const other = right[index];
      if (!other || action.type !== other.type || action.player !== other.player) return false;
      if (action.type === 'move' && other.type === 'move') {
        return action.direction === other.direction;
      }
      if (action.type === 'build' && other.type === 'build') {
        return (
          action.position.row === other.position.row &&
          action.position.column === other.position.column
        );
      }
      return false;
    })
  );
}

/** Returns an error instead of throwing so malformed shared URLs can be handled safely. */
export function validateGameState(value: unknown): string | null {
  if (!isGameStateShape(value)) return 'Invalid game-state structure';
  if (!isSnapshotValid(value)) return 'Invalid current game state';
  if (!isSnapshotValid(value.initial)) return 'Invalid initial game state';
  try {
    const replayed = replayHistory(value);
    if (!snapshotsEqual(replayed, value) || !actionsEqual(replayed.history, value.history)) {
      return 'Action history does not match the current state';
    }
  } catch {
    return 'Invalid action history';
  }
  return null;
}
