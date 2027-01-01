import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { performance } from 'node:perf_hooks';

const require = createRequire(import.meta.url);
const Engine = require('../src/engine.js');
const { SafeStore, GameRegistry, BlockCraftLogic, CrownMergeLogic, FourInARowLogic } = Engine;

console.log('1. Testing SafeStore fallback persistence...');
const store = new SafeStore('test_fungames');
assert.equal(store.getBest('sky-glider'), 0);
const s1 = store.recordScore('sky-glider', 42, 2);
assert.equal(s1.isNewBest, true);
assert.equal(s1.best, 42);
assert.equal(s1.stars, 2);
const s2 = store.recordScore('sky-glider', 20, 1);
assert.equal(s2.isNewBest, false);
assert.equal(s2.best, 42);
assert.equal(s2.stars, 2);
assert.equal(store.toggleWave2Vote('sudoku-zen'), true);
assert.equal(store.hasVotedWave2('sudoku-zen'), true);
assert.equal(store.toggleWave2Vote('sudoku-zen'), false);
console.log('   OK');

console.log('2. Testing BlockCraftLogic simultaneous row+col clear & game-over...');
const bc = BlockCraftLogic.createGrid(8);
// Fill row 3 except col 4, and fill col 4 except row 3
for (let c = 0; c < 8; c++) if (c !== 4) bc[3][c] = '#E04F44';
for (let r = 0; r < 8; r++) if (r !== 3) bc[r][4] = '#2573D9';
assert.equal(BlockCraftLogic.canPlace(bc, [[0, 0]], 3, 4), true);
const prev = BlockCraftLogic.previewClears(bc, [[0, 0]], 3, 4);
assert.deepEqual(prev.rows, [3]);
assert.deepEqual(prev.cols, [4]);
const placed = BlockCraftLogic.placeAndClear(bc, [[0, 0]], 3, 4, '#159968');
assert.equal(placed.placed, true);
assert.equal(placed.lines, 2);
assert.equal(placed.clearedCount, 15); // 8 + 8 - 1 intersection
assert.equal(placed.grid[3][4], null);
for (let i = 0; i < 8; i++) {
  assert.equal(placed.grid[3][i], null);
  assert.equal(placed.grid[i][4], null);
}
// Game over detection when board is full except single holes and piece is 1x2
const full = BlockCraftLogic.createGrid(8).map((row, r) => row.map((_, c) => ((r === 0 && c === 0) ? null : '#2573D9')));
assert.equal(BlockCraftLogic.hasAnyValidMove(full, [{ shape: [[0, 0], [0, 1]] }]), false);
assert.equal(BlockCraftLogic.hasAnyValidMove(full, [{ shape: [[0, 0]] }]), true);
console.log('   OK');

console.log('3. Testing CrownMergeLogic 4x4 & 5x5 no-double-merge and undo/game-over...');
const rowTest = [[2, 2, 2, 2], [4, 4, 8, 0], [0, 0, 0, 0], [2, 0, 2, 4]];
const mvLeft = CrownMergeLogic.move(rowTest, 'left');
assert.equal(mvLeft.moved, true);
assert.deepEqual(mvLeft.grid[0], [4, 4, 0, 0]); // NOT [8, 0, 0, 0]
assert.deepEqual(mvLeft.grid[1], [8, 8, 0, 0]); // NOT [16, 0, 0, 0]
assert.deepEqual(mvLeft.grid[3], [4, 4, 0, 0]);
assert.equal(mvLeft.gained, 8 + 8 + 4);
const g5 = CrownMergeLogic.createGrid(5);
assert.equal(g5.length, 5);
assert.equal(g5[0].length, 5);
const g5s = CrownMergeLogic.spawnTile(g5, () => 0.5).grid;
assert.equal(CrownMergeLogic.emptyCells(g5s).length, 24);
// Deadlock checkerboard
const dead = [
  [2, 4, 2, 4],
  [4, 2, 4, 2],
  [2, 4, 2, 4],
  [4, 2, 4, 2],
];
assert.equal(CrownMergeLogic.hasMovesLeft(dead), false);
dead[0][0] = 4;
assert.equal(CrownMergeLogic.hasMovesLeft(dead), true);
console.log('   OK');

console.log('4. Testing FourInARowLogic wins & Master Minimax AI...');
// Horizontal
let f = FourInARowLogic.createGrid();
for (let c = 1; c <= 4; c++) f = FourInARowLogic.dropDisc(f, c, 1).grid;
assert.equal(FourInARowLogic.checkWinner(f).winner, 1);
// Vertical
f = FourInARowLogic.createGrid();
for (let i = 0; i < 4; i++) f = FourInARowLogic.dropDisc(f, 2, 2).grid;
assert.equal(FourInARowLogic.checkWinner(f).winner, 2);
// Diagonal /
f = FourInARowLogic.createGrid();
f[5][0] = 1; f[4][1] = 1; f[3][2] = 1; f[2][3] = 1;
assert.equal(FourInARowLogic.checkWinner(f).winner, 1);
// Diagonal \
f = FourInARowLogic.createGrid();
f[2][0] = 2; f[3][1] = 2; f[4][2] = 2; f[5][3] = 2;
assert.equal(FourInARowLogic.checkWinner(f).winner, 2);
// AI takes immediate win
f = FourInARowLogic.createGrid();
f[5][0] = 2; f[5][1] = 2; f[5][2] = 2;
assert.equal(FourInARowLogic.chooseAIMove(f, 'master', 2), 3);
// AI blocks opponent 3-in-a-row threat
f = FourInARowLogic.createGrid();
f[5][1] = 1; f[5][2] = 1; f[5][3] = 1;
const blockMove = FourInARowLogic.chooseAIMove(f, 'master', 2);
assert.ok(blockMove === 0 || blockMove === 4, `Expected 0 or 4, got ${blockMove}`);
console.log('   OK');

console.log('5. Testing GameRegistry scaling with 1,200 game entries (< 25ms search)...');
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
assert.equal(searchRes.items[0].id, 'game-777');
assert.ok(elapsed < 25, `Search took too long: ${elapsed.toFixed(2)}ms`);
const paged = reg.search({ filter: 'puzzle', page: 3, pageSize: 20 });
assert.equal(paged.items.length, 20);
assert.equal(paged.total, 600);
console.log(`   OK (1,200-game search took ${elapsed.toFixed(2)}ms)`);

console.log('ALL FUN GAMES LOGIC & SCALABILITY TESTS PASSED!');
