import { expect, type BrowserContext, type Page } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import type { Direction, GameState, Player } from '../../src/lib/game';
import type { FixturePatch, WallMazeHarness } from '../../src/lib/harness';

const { Step } = createBdd();

type HarnessWindow = Window & { __wallMaze?: WallMazeHarness };
type HarnessMethod = (...args: any[]) => any;

const activePages = new WeakMap<BrowserContext, Page>();
const copiedUrls = new WeakMap<BrowserContext, string>();
const initialCellSizes = new WeakMap<BrowserContext, { width: number; height: number }>();

function activePage(page: Page): Page {
  return activePages.get(page.context()) ?? page;
}

async function ensureHarness(page: Page): Promise<Page> {
  const active = activePage(page);
  const ready = await active
    .evaluate(() => Boolean((window as HarnessWindow).__wallMaze))
    .catch(() => false);
  if (!ready) {
    if (active.url() === 'about:blank') await active.goto('/');
    await active.waitForFunction(() => Boolean((window as HarnessWindow).__wallMaze));
  }
  return active;
}

async function harnessCall<T>(page: Page, method: string, args: unknown[] = []): Promise<T> {
  const active = await ensureHarness(page);
  return active.evaluate(
    ({ method, args }) => {
      const harness = (window as HarnessWindow).__wallMaze;
      if (!harness) throw new Error('Wall maze harness is not ready');
      const target = harness as unknown as Record<string, HarnessMethod>;
      return target[method](...args);
    },
    { method, args },
  ) as Promise<T>;
}

async function getState(page: Page): Promise<GameState | null> {
  return harnessCall<GameState | null>(page, 'getState');
}

async function setFixture(page: Page, patch: FixturePatch): Promise<void> {
  await harnessCall(page, 'setFixture', [patch]);
}

async function addFixtureWall(page: Page, color: Player, row: number, column: number): Promise<void> {
  const state = await getState(page);
  if (!state) throw new Error('Cannot add a fixture wall without a game state');
  await setFixture(page, {
    walls: [...state.walls, { color, row, column }],
  });
}

async function clickCell(page: Page, row: number, column: number): Promise<void> {
  const active = await ensureHarness(page);
  await active.getByTestId(`cell-${row}-${column}`).click();
}

Step(/^the random starting player is (Blue|Red)$/, async ({ page }, player: Player) => {
  const active = await ensureHarness(page);
  await harnessCall(active, 'setRandomStartingPlayer', [player]);
});

Step(
  /^a valid game with Blue at row (\d+) column (\d+) and Red at row (\d+) column (\d+)$/,
  async ({ page }, blueRow: string, blueColumn: string, redRow: string, redColumn: string) => {
    await setFixture(page, {
      blue: { row: Number(blueRow), column: Number(blueColumn) },
      red: { row: Number(redRow), column: Number(redColumn) },
      walls: [],
      currentPlayer: 'Blue',
      turnCount: 0,
      winner: null,
    });
  },
);

Step(/^there are no walls$/, async ({ page }) => {
  await setFixture(page, { walls: [] });
});

Step(/^there is a (Blue|Red) wall at row (\d+) column (\d+)$/, async ({ page }, color: Player, row: string, column: string) => {
  await addFixtureWall(page, color, Number(row), Number(column));
});

Step(/^(Blue|Red) is the current player$/, async ({ page }, player: Player) => {
  await setFixture(page, { currentPlayer: player });
});

Step(/^the turn count is (\d+)$/, async ({ page }, turnCount: string) => {
  await setFixture(page, { turnCount: Number(turnCount) });
});

Step(/^Blue has won the game$/, async ({ page }) => {
  await setFixture(page, {
    blue: { row: 0, column: 3 },
    red: { row: 4, column: 4 },
    walls: [],
    currentPlayer: 'Red',
    turnCount: 1,
    winner: 'Blue',
  });
});

Step(/^a new game is started$/, async ({ page }) => {
  await harnessCall(page, 'newGame');
});

Step(/^(Blue|Red) moves (north|south|east|west)$/, async ({ page }, player: Player, direction: Direction) => {
  await harnessCall(page, 'move', [player, direction]);
});

Step(/^(Blue|Red) attempts to move (north|south|east|west)$/, async ({ page }, player: Player, direction: Direction) => {
  await harnessCall(page, 'move', [player, direction]);
});

Step(/^(Blue|Red) clicks row (\d+) column (\d+) to build a wall$/, async ({ page }, _player: Player, row: string, column: string) => {
  await clickCell(page, Number(row), Number(column));
});

Step(/^(Blue|Red) attempts to build a wall at row (\d+) column (\d+)$/, async ({ page }, player: Player, row: string, column: string) => {
  await harnessCall(page, 'build', [player, Number(row), Number(column)]);
});

Step(/^the (\S+) key is pressed$/, async ({ page }, key: string) => {
  const active = await ensureHarness(page);
  await active.keyboard.press(key);
});

Step(/^the on-screen (north|south|east|west) arrow is clicked$/, async ({ page }, direction: Direction) => {
  const active = await ensureHarness(page);
  await active.getByTestId(`arrow-${direction}`).click();
});

Step(/^row (\d+) column (\d+) is clicked$/, async ({ page }, row: string, column: string) => {
  await clickCell(page, Number(row), Number(column));
});

Step(/^the help button is clicked$/, async ({ page }) => {
  const active = await ensureHarness(page);
  await active.getByTestId('help').click();
});

Step(/^the instruction overlay should be visible$/, async ({ page }) => {
  const active = activePage(page);
  await expect(active.getByTestId('help-overlay')).toBeVisible();
});

Step(/^it should explain movement and wall building$/, async ({ page }) => {
  const active = activePage(page);
  const overlay = active.getByTestId('help-overlay');
  await expect(overlay).toContainText('Move');
  await expect(overlay).toContainText('Build');
  await expect(overlay).toContainText('Win');
});

Step(/^the close help button is clicked$/, async ({ page }) => {
  const active = activePage(page);
  await active.getByTestId('close-help').click();
});

Step(/^the instruction overlay should not be visible$/, async ({ page }) => {
  const active = activePage(page);
  await expect(active.getByTestId('help-overlay')).toHaveCount(0);
});

Step(/^the current URL is copied$/, async ({ page }) => {
  const active = await ensureHarness(page);
  copiedUrls.set(active.context(), active.url());
  await harnessCall(active, 'copyUrl');
});

Step(/^the copied URL is opened in a new page$/, async ({ page }) => {
  const original = await ensureHarness(page);
  const context = original.context();
  const copiedUrl = copiedUrls.get(context) ?? original.url();
  const newPage = await context.newPage();
  await newPage.goto(copiedUrl);
  activePages.set(context, newPage);
  await ensureHarness(newPage);
});

Step(/^the current URL is reloaded$/, async ({ page }) => {
  const active = await ensureHarness(page);
  await active.reload();
  await active.waitForFunction(() => Boolean((window as HarnessWindow).__wallMaze));
});

Step(/^the copy URL button is clicked$/, async ({ page }) => {
  const active = await ensureHarness(page);
  await active.getByTestId('copy-url').click();
});

Step(/^a URL with malformed game state is opened$/, async ({ page }) => {
  const active = activePage(page);
  await active.goto('/?state=not-a-valid-state');
});

Step(/^the board should be flat$/, async ({ page }) => {
  const active = await ensureHarness(page);
  const transform = await active.getByTestId('board').evaluate((element) => getComputedStyle(element).transform);
  expect(transform).toBe('none');
});

Step(/^the grass cells should keep their size$/, async ({ page }) => {
  const active = await ensureHarness(page);
  const cells = active.locator('[data-testid^="cell-"]');
  const sizes = await cells.evaluateAll((elements) => elements.map((element) => {
    const rect = element.getBoundingClientRect();
    return { width: rect.width, height: rect.height };
  }));
  expect(sizes.length).toBe(64);
  const first = sizes[0];
  for (const size of sizes) {
    expect(Math.abs(size.width - first.width)).toBeLessThanOrEqual(1);
    expect(Math.abs(size.height - first.height)).toBeLessThanOrEqual(1);
  }
  const context = active.context();
  const initial = initialCellSizes.get(context);
  if (initial) {
    expect(Math.abs(first.width - initial.width)).toBeLessThanOrEqual(1);
    expect(Math.abs(first.height - initial.height)).toBeLessThanOrEqual(1);
  } else {
    initialCellSizes.set(context, first);
  }
});

Step(/^the board should have (\d+) rows and (\d+) columns$/,  async ({ page }, rows: string, columns: string) => {
  const active = await ensureHarness(page);
  const state = await getState(active);
  expect(state?.boardSize).toBe(Number(rows));
  await expect(active.getByTestId('board')).toHaveAttribute('data-rows', String(rows));
  await expect(active.getByTestId('board')).toHaveAttribute('data-columns', String(columns));
  await expect(active.locator('[data-testid^="cell-"]')).toHaveCount(Number(rows) * Number(columns));
});

Step(/^(Blue|Red) should be at row (\d+) column (\d+)$/, async ({ page }, player: Player, row: string, column: string) => {
  const state = await getState(page);
  expect(state?.players[player]).toEqual({ row: Number(row), column: Number(column) });
});

Step(/^there should be no walls$/, async ({ page }) => {
  const state = await getState(page);
  expect(state?.walls).toEqual([]);
});

Step(/^the turn count should be (\d+)$/, async ({ page }, turnCount: string) => {
  const state = await getState(page);
  expect(state?.turnCount).toBe(Number(turnCount));
});

Step(/^the castles should be outside the playable grid$/, async ({ page }) => {
  const active = await ensureHarness(page);
  await expect(active.getByTestId('castle-blue')).toHaveAttribute('data-outside', 'true');
  await expect(active.getByTestId('castle-red')).toHaveAttribute('data-outside', 'true');
});

Step(/^(Blue|Red) should be the current player$/, async ({ page }, player: Player) => {
  const state = await getState(page);
  expect(state?.currentPlayer).toBe(player);
});

Step(/^(Blue|Red) should remain the current player$/, async ({ page }, player: Player) => {
  const state = await getState(page);
  expect(state?.currentPlayer).toBe(player);
});

Step(/^there should be a (Blue|Red) wall at row (\d+) column (\d+)$/, async ({ page }, color: Player, row: string, column: string) => {
  const state = await getState(page);
  expect(state?.walls).toContainEqual({ color, row: Number(row), column: Number(column) });
});

Step(/^there should be no wall at row (\d+) column (\d+)$/, async ({ page }, row: string, column: string) => {
  const state = await getState(page);
  expect(state?.walls.some((wall) => wall.row === Number(row) && wall.column === Number(column))).toBe(false);
});

Step(/^the action feedback should say (.*)$/, async ({ page }, message: string) => {
  const active = activePage(page);
  await expect(active.getByTestId('action-feedback')).toHaveText(message);
});

Step(/^the blocked cell should be marked at row (\d+) column (\d+)$/, async ({ page }, row: string, column: string) => {
  const active = activePage(page);
  await expect(active.getByTestId(`cell-${row}-${column}`)).toHaveClass(/blocked/);
});

Step(/^the action history should contain (Blue|Red) building a wall at row (\d+) column (\d+)$/, async ({ page }, player: Player, row: string, column: string) => {
  const state = await getState(page);
  expect(state?.history).toContainEqual({
    type: 'build',
    player,
    position: { row: Number(row), column: Number(column) },
  });
});

Step(/^the action history should contain (Blue|Red) moving (north|south|east|west)$/, async ({ page }, player: Player, direction: Direction) => {
  const state = await getState(page);
  expect(state?.history).toContainEqual({ type: 'move', player, direction });
});

Step(/^the action history should not change$/, async ({ page }) => {
  const state = await getState(page);
  const before = await harnessCall<GameState['history']>(page, 'getHistoryBeforeAction');
  expect(state?.history).toEqual(before);
});

Step(/^the game should be won by (Blue|Red)$/, async ({ page }, player: Player) => {
  const state = await getState(page);
  expect(state?.winner).toBe(player);
});

Step(/^the game should be over$/, async ({ page }) => {
  const state = await getState(page);
  expect(state?.winner).not.toBeNull();
});

Step(/^(Blue|Red) should still have a path to row (\d+)$/, async ({ page }, player: Player, row: string) => {
  expect(await harnessCall<boolean>(page, 'hasPath', [player, Number(row)])).toBe(true);
});

Step(/^the current player indicator should show (Blue|Red)$/, async ({ page }, player: Player) => {
  const active = await ensureHarness(page);
  await expect(active.getByTestId('current-player')).toHaveText(`Current player: ${player}`);
});

Step(/^the turn count should be visible$/, async ({ page }) => {
  const active = await ensureHarness(page);
  await expect(active.getByTestId('turn-count')).toBeVisible();
});

Step(/^the wall counts should be visible$/, async ({ page }) => {
  const active = await ensureHarness(page);
  await expect(active.getByTestId('wall-count-blue')).toBeVisible();
  await expect(active.getByTestId('wall-count-red')).toBeVisible();
});

Step(/^there should be no pass or skip control$/, async ({ page }) => {
  const active = await ensureHarness(page);
  await expect(active.getByRole('button', { name: /pass|skip/i })).toHaveCount(0);
});

Step(/^the current URL should contain the updated state$/, async ({ page }) => {
  const active = await ensureHarness(page);
  const url = new URL(active.url());
  expect(url.searchParams.get('state')).toBeTruthy();
  const state = await getState(active);
  expect(state).not.toBeNull();
});

Step(/^replaying the action history should produce the current state$/, async ({ page }) => {
  const current = await getState(page);
  const replayed = await harnessCall<GameState | null>(page, 'replayHistory');
  expect(replayed).toEqual(current);
});

Step(/^the URL should contain a compressed state parameter$/, async ({ page }) => {
  const active = await ensureHarness(page);
  const encoded = new URL(active.url()).searchParams.get('state');
  expect(encoded).toBeTruthy();
  expect(encoded).not.toContain('{');
});

Step(/^the clipboard should contain the current shareable URL$/, async ({ page }) => {
  const active = await ensureHarness(page);
  const clipboard = await active.evaluate(() => navigator.clipboard.readText());
  expect(clipboard).toBe(active.url());
});

Step(/^an invalid-state error should be shown$/, async ({ page }) => {
  const active = activePage(page);
  await expect(active.getByTestId('invalid-state')).toBeVisible();
});

Step(/^no game action should be accepted$/, async ({ page }) => {
  const move = await harnessCall<unknown>(page, 'move', ['Blue', 'north']);
  const build = await harnessCall<unknown>(page, 'build', ['Blue', 3, 3]);
  expect(move).toBeNull();
  expect(build).toBeNull();
  expect(await getState(page)).toBeNull();
});
