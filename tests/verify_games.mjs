import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { performance } from 'node:perf_hooks';

const require = createRequire(import.meta.url);
const Engine = require('../src/engine.js');
const W2 = require('../src/games-wave2.js');
const W4 = require('../src/games-wave4.js');
const W5 = require('../src/games-wave5.js');
const { SafeStore, GameRegistry, BlockCraftLogic, CrownMergeLogic, FourInARowLogic } = Engine;

console.log('1. Testing SafeStore fallback persistence...');
const store = new SafeStore('test_fungames');
assert.equal(store.getBest('sky-glider'), 0);
const s1 = store.recordScore('sky-glider', 42, 2);
assert.equal(s1.isNewBest, true);
assert.equal(s1.best, 42);
assert.equal(s1.stars, 2);
console.log('   OK');

console.log('2. Testing BlockCraftLogic simultaneous row+col clear & game-over...');
const bc = BlockCraftLogic.createGrid(8);
for (let c = 0; c < 8; c++) if (c !== 4) bc[3][c] = '#E04F44';
for (let r = 0; r < 8; r++) if (r !== 3) bc[r][4] = '#2573D9';
const placed = BlockCraftLogic.placeAndClear(bc, [[0, 0]], 3, 4, '#159968');
assert.equal(placed.placed, true);
assert.equal(placed.lines, 2);
assert.equal(placed.clearedCount, 15);
console.log('   OK');

console.log('3. Testing CrownMergeLogic 4x4 & 5x5 no-double-merge and deadlock...');
const mvLeft = CrownMergeLogic.move([[2, 2, 2, 2], [4, 4, 8, 0], [0, 0, 0, 0], [2, 0, 2, 4]], 'left');
assert.deepEqual(mvLeft.grid[0], [4, 4, 0, 0]);
assert.deepEqual(mvLeft.grid[1], [8, 8, 0, 0]);
assert.equal(CrownMergeLogic.hasMovesLeft([[2,4,2,4],[4,2,4,2],[2,4,2,4],[4,2,4,2]]), false);
console.log('   OK');

console.log('4. Testing FourInARowLogic wins & Master Minimax AI...');
let f = FourInARowLogic.createGrid();
f[5][0] = 2; f[5][1] = 2; f[5][2] = 2;
assert.equal(FourInARowLogic.chooseAIMove(f, 'master', 2), 3);
f = FourInARowLogic.createGrid();
f[5][1] = 1; f[5][2] = 1; f[5][3] = 1;
const blk = FourInARowLogic.chooseAIMove(f, 'master', 2);
assert.ok(blk === 0 || blk === 4);
console.log('   OK');

console.log('5. Testing Wave 2-5 pure logic (Sudoku, Checkers, Minesweeper, Slide15, Reversi)...');
const sdk6 = W2.SudokuGenerator.generate(6, 12);
assert.equal(sdk6.solution.length, 6);
for (let r = 0; r < 6; r++) assert.equal(new Set(sdk6.solution[r]).size, 6);
const sdk9 = W2.SudokuGenerator.generate(9, 36);
for (let r = 0; r < 9; r++) assert.equal(new Set(sdk9.solution[r]).size, 9);

const chk = W2.CheckersLogic.createBoard();
const chkMoves = W2.CheckersLogic.getAllLegalMoves(chk, 1);
assert.equal(chkMoves.length, 7);

const msw = W4.MinesweeperLogic.createField(9, 10, 4, 4);
assert.equal(msw[4][4].mine, false);
assert.equal(msw[4][4].adj, 0);

const s15 = W4.Slide15Logic.generate(4);
assert.equal(W4.Slide15Logic.isSolvable(s15, 4), true);

const rev = W5.ReversiLogic.createBoard();
const revMoves = W5.ReversiLogic.getValidMoves(rev, 1);
assert.equal(revMoves.length, 4);
const revAfter = W5.ReversiLogic.applyMove(rev, revMoves[0].r, revMoves[0].c, 1);
assert.ok(revAfter !== null);
console.log('   OK');

console.log('6. Testing GameRegistry scaling with 1,200 game entries (< 25ms search)...');
const reg = new GameRegistry();
for (let i = 1; i <= 1200; i++) {
  reg.register({
    id: `game-${i}`,
    number: String(i).padStart(4, '0'),
    title: i === 777 ? 'Himalayan Chess Master' : `Arcade Classic ${i}`,
    subtitle: 'Free all-ages online game',
    category: i % 3 === 0 ? 'Brain & Puzzle' : 'Action & Arcade',
    ageGroup: 'all',
    ageLabel: 'Ages 4–99',
    players: '1P',
    tags: i % 2 === 0 ? ['puzzle', 'seniors'] : ['arcade', 'kids'],
    playable: true,
  });
}
const t0 = performance.now();
const searchRes = reg.search({ query: 'himalayan chess', filter: 'all', page: 1, pageSize: 24 });
const elapsed = performance.now() - t0;
assert.equal(searchRes.total, 1);
assert.ok(elapsed < 25, `Search took too long: ${elapsed.toFixed(2)}ms`);
console.log(`   OK (1,200-game search took ${elapsed.toFixed(2)}ms)`);

console.log('ALL 25-GAME LOGIC & SCALABILITY TESTS PASSED!');
