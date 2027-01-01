/* Fun Games Core Engine: SafeStore, SoundFX, GameRegistry (1,000+ ready), and Pure Logic Modules */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.FunGamesEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const STORAGE_KEY = 'fungames_v1';

  function defaultState() {
    return {
      bestScores: {},
      plays: {},
      starsEarned: {},
      soundEnabled: true,
      comfortMode: false,
      favorites: [],
      wave2Votes: [],
    };
  }

  class SafeStore {
    constructor(storageKey = STORAGE_KEY) {
      this.key = storageKey;
      this.memory = null;
      this.state = this._load();
    }

    _hasLocalStorage() {
      try {
        return typeof window !== 'undefined' && window.localStorage != null;
      } catch (_) {
        return false;
      }
    }

    _load() {
      const base = defaultState();
      try {
        if (this._hasLocalStorage()) {
          const raw = window.localStorage.getItem(this.key);
          if (raw) {
            const parsed = JSON.parse(raw);
            return Object.assign(base, parsed, {
              bestScores: Object.assign({}, base.bestScores, parsed.bestScores || {}),
              plays: Object.assign({}, base.plays, parsed.plays || {}),
              starsEarned: Object.assign({}, base.starsEarned, parsed.starsEarned || {}),
              favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
              wave2Votes: Array.isArray(parsed.wave2Votes) ? parsed.wave2Votes : [],
            });
          }
        }
      } catch (_) {
        // Fallback to in-memory storage inside restricted sandboxes
      }
      if (this.memory) {
        return JSON.parse(JSON.stringify(this.memory));
      }
      return base;
    }

    _save() {
      this.memory = JSON.parse(JSON.stringify(this.state));
      try {
        if (this._hasLocalStorage()) {
          window.localStorage.setItem(this.key, JSON.stringify(this.state));
        }
      } catch (_) {
        // Ignore quota or sandbox security errors
      }
    }

    getBest(gameId) {
      return Number(this.state.bestScores[gameId] || 0);
    }

    getPlays(gameId) {
      return Number(this.state.plays[gameId] || 0);
    }

    getStars(gameId) {
      return Number(this.state.starsEarned[gameId] || 0);
    }

    getTotalStars() {
      return Object.values(this.state.starsEarned).reduce((sum, v) => sum + Number(v || 0), 0);
    }

    recordPlay(gameId) {
      this.state.plays[gameId] = this.getPlays(gameId) + 1;
      this._save();
    }

    recordScore(gameId, score, stars = 0) {
      const numericScore = Math.max(0, Math.floor(Number(score) || 0));
      let isNewBest = false;
      if (numericScore > this.getBest(gameId)) {
        this.state.bestScores[gameId] = numericScore;
        isNewBest = true;
      }
      const clampedStars = Math.max(0, Math.min(3, Math.floor(Number(stars) || 0)));
      if (clampedStars > this.getStars(gameId)) {
        this.state.starsEarned[gameId] = clampedStars;
      }
      this._save();
      return { isNewBest, best: this.getBest(gameId), stars: this.getStars(gameId) };
    }

    isSoundEnabled() {
      return this.state.soundEnabled !== false;
    }

    toggleSound() {
      this.state.soundEnabled = !this.isSoundEnabled();
      this._save();
      return this.state.soundEnabled;
    }

    isComfortMode() {
      return Boolean(this.state.comfortMode);
    }

    toggleComfortMode() {
      this.state.comfortMode = !this.isComfortMode();
      this._save();
      return this.state.comfortMode;
    }

    isFavorite(gameId) {
      return this.state.favorites.includes(gameId);
    }

    toggleFavorite(gameId) {
      if (this.isFavorite(gameId)) {
        this.state.favorites = this.state.favorites.filter((id) => id !== gameId);
      } else {
        this.state.favorites.push(gameId);
      }
      this._save();
      return this.isFavorite(gameId);
    }

    hasVotedWave2(gameId) {
      return this.state.wave2Votes.includes(gameId);
    }

    toggleWave2Vote(gameId) {
      if (this.hasVotedWave2(gameId)) {
        this.state.wave2Votes = this.state.wave2Votes.filter((id) => id !== gameId);
      } else {
        this.state.wave2Votes.push(gameId);
      }
      this._save();
      return this.hasVotedWave2(gameId);
    }
  }

  class SoundFX {
    constructor(store) {
      this.store = store;
      this.ctx = null;
    }

    _ensureCtx() {
      if (!this.store || !this.store.isSoundEnabled()) return null;
      try {
        const AudioCtor =
          typeof window !== 'undefined' &&
          (window.AudioContext || window.webkitAudioContext);
        if (!AudioCtor) return null;
        if (!this.ctx) {
          this.ctx = new AudioCtor();
        }
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        return this.ctx;
      } catch (_) {
        return null;
      }
    }

    _tone(freq, endFreq, duration, type = 'sine', volume = 0.08, delay = 0) {
      const ctx = this._ensureCtx();
      if (!ctx) return;
      try {
        const now = ctx.currentTime + delay;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        if (endFreq && endFreq !== freq) {
          osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
        }
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(volume, now + Math.min(0.015, duration * 0.25));
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + duration + 0.02);
      } catch (_) {
        // Never crash gameplay on audio failures
      }
    }

    tap() {
      this._tone(420, 520, 0.06, 'triangle', 0.06);
    }

    pop() {
      this._tone(320, 620, 0.09, 'sine', 0.08);
    }

    bounce() {
      this._tone(240, 420, 0.075, 'triangle', 0.07);
    }

    clear(combo = 1) {
      const base = 392 * Math.pow(1.08, Math.min(combo, 6));
      this._tone(base, base * 1.15, 0.12, 'triangle', 0.08, 0);
      this._tone(base * 1.25, base * 1.5, 0.16, 'sine', 0.075, 0.055);
    }

    powerup() {
      this._tone(440, 660, 0.1, 'triangle', 0.08, 0);
      this._tone(660, 880, 0.12, 'sine', 0.08, 0.07);
      this._tone(880, 1175, 0.18, 'sine', 0.07, 0.14);
    }

    win() {
      this._tone(523.25, 523.25, 0.14, 'triangle', 0.09, 0);
      this._tone(659.25, 659.25, 0.14, 'triangle', 0.09, 0.1);
      this._tone(783.99, 783.99, 0.16, 'triangle', 0.09, 0.2);
      this._tone(1046.5, 1046.5, 0.35, 'sine', 0.1, 0.32);
    }

    over() {
      this._tone(330, 240, 0.18, 'sawtooth', 0.05, 0);
      this._tone(220, 140, 0.28, 'triangle', 0.07, 0.12);
    }
  }

  class GameRegistry {
    constructor() {
      this.items = [];
      this.byId = new Map();
    }

    register(gameDef) {
      if (!gameDef || !gameDef.id) {
        throw new Error('GameRegistry.register requires a gameDef with an id.');
      }
      const searchTokens = [
        gameDef.id,
        gameDef.title,
        gameDef.subtitle,
        gameDef.category,
        gameDef.ageGroup,
        gameDef.ageLabel,
        gameDef.players,
        Array.isArray(gameDef.tags) ? gameDef.tags.join(' ') : '',
      ]
        .join(' ')
        .toLowerCase();

      const record = Object.assign({ playable: false, tags: [] }, gameDef, {
        _searchText: searchTokens,
      });

      if (this.byId.has(record.id)) {
        const idx = this.items.findIndex((g) => g.id === record.id);
        this.items[idx] = record;
      } else {
        this.items.push(record);
      }
      this.byId.set(record.id, record);
      return record;
    }

    get(id) {
      return this.byId.get(id) || null;
    }

    all() {
      return this.items.slice();
    }

    countPlayable() {
      let c = 0;
      for (let i = 0; i < this.items.length; i++) {
        if (this.items[i].playable) c++;
      }
      return c;
    }

    search({ query = '', filter = 'all', page = 1, pageSize = 24 } = {}) {
      const qTokens = String(query || '')
        .trim()
        .toLowerCase()
        .split(/\s+/)
        .filter(Boolean);

      const matched = [];
      for (let i = 0; i < this.items.length; i++) {
        const g = this.items[i];
        if (!this._matchesFilter(g, filter)) continue;
        if (qTokens.length > 0) {
          let ok = true;
          for (let t = 0; t < qTokens.length; t++) {
            if (!g._searchText.includes(qTokens[t])) {
              ok = false;
              break;
            }
          }
          if (!ok) continue;
        }
        matched.push(g);
      }

      const safePageSize = Math.max(1, Number(pageSize) || 24);
      const total = matched.length;
      const totalPages = Math.max(1, Math.ceil(total / safePageSize));
      const safePage = Math.max(1, Math.min(totalPages, Number(page) || 1));
      const start = (safePage - 1) * safePageSize;

      return {
        items: matched.slice(start, start + safePageSize),
        total,
        page: safePage,
        pageSize: safePageSize,
        totalPages,
      };
    }

    _matchesFilter(g, filter) {
      switch (filter) {
        case 'all':
          return g.playable;
        case 'kids':
          return g.playable && (g.tags.includes('kids') || g.ageGroup === 'kids' || g.ageGroup === 'all');
        case 'puzzle':
          return g.playable && g.tags.includes('puzzle');
        case 'arcade':
          return g.playable && (g.tags.includes('arcade') || g.tags.includes('action'));
        case 'board':
          return g.playable && (g.tags.includes('board') || g.tags.includes('multiplayer'));
        case 'seniors':
          return g.playable && (g.tags.includes('seniors') || g.tags.includes('relax'));
        case 'roadmap':
          return !g.playable;
        case 'everything':
          return true;
        default:
          return g.category === filter || g.tags.includes(filter);
      }
    }
  }

  /* =========================================================================
   * PURE TESTABLE LOGIC #1: BlockCraftLogic (8x8 Polyomino Puzzle)
   * ========================================================================= */
  const BlockCraftLogic = {
    SIZE: 8,

    createGrid(size = 8) {
      return Array.from({ length: size }, () => Array(size).fill(null));
    },

    cloneGrid(grid) {
      return grid.map((row) => row.slice());
    },

    canPlace(grid, shape, r, c) {
      const size = grid.length;
      for (let i = 0; i < shape.length; i++) {
        const [dr, dc] = shape[i];
        const nr = r + dr;
        const nc = c + dc;
        if (nr < 0 || nr >= size || nc < 0 || nc >= size) return false;
        if (grid[nr][nc] !== null) return false;
      }
      return true;
    },

    /** Returns rows and cols that would become full if shape is placed at (r, c). */
    previewClears(grid, shape, r, c) {
      if (!this.canPlace(grid, shape, r, c)) return { rows: [], cols: [] };
      const size = grid.length;
      const temp = this.cloneGrid(grid);
      for (let i = 0; i < shape.length; i++) {
        const [dr, dc] = shape[i];
        temp[r + dr][c + dc] = '#temp';
      }
      const rows = [];
      const cols = [];
      for (let rr = 0; rr < size; rr++) {
        let full = true;
        for (let cc = 0; cc < size; cc++) {
          if (temp[rr][cc] === null) {
            full = false;
            break;
          }
        }
        if (full) rows.push(rr);
      }
      for (let cc = 0; cc < size; cc++) {
        let full = true;
        for (let rr = 0; rr < size; rr++) {
          if (temp[rr][cc] === null) {
            full = false;
            break;
          }
        }
        if (full) cols.push(cc);
      }
      return { rows, cols };
    },

    /**
     * Places a piece and simultaneously clears all full rows AND columns
     * before erasing either so row/column intersections clear together.
     */
    placeAndClear(grid, shape, r, c, color = '#2573D9') {
      if (!this.canPlace(grid, shape, r, c)) {
        return { placed: false, grid, clearedRows: [], clearedCols: [], clearedCount: 0, lines: 0 };
      }
      const size = grid.length;
      const next = this.cloneGrid(grid);
      for (let i = 0; i < shape.length; i++) {
        const [dr, dc] = shape[i];
        next[r + dr][c + dc] = color;
      }

      const clearedRows = [];
      const clearedCols = [];

      // Detect both axes BEFORE clearing either axis
      for (let rr = 0; rr < size; rr++) {
        if (next[rr].every((cell) => cell !== null)) clearedRows.push(rr);
      }
      for (let cc = 0; cc < size; cc++) {
        let full = true;
        for (let rr = 0; rr < size; rr++) {
          if (next[rr][cc] === null) {
            full = false;
            break;
          }
        }
        if (full) clearedCols.push(cc);
      }

      const clearedSet = new Set();
      for (const rr of clearedRows) {
        for (let cc = 0; cc < size; cc++) {
          clearedSet.add(rr + ',' + cc);
        }
      }
      for (const cc of clearedCols) {
        for (let rr = 0; rr < size; rr++) {
          clearedSet.add(rr + ',' + cc);
        }
      }
      clearedSet.forEach((key) => {
        const [rr, cc] = key.split(',').map(Number);
        next[rr][cc] = null;
      });

      return {
        placed: true,
        grid: next,
        clearedRows,
        clearedCols,
        clearedCount: clearedSet.size,
        lines: clearedRows.length + clearedCols.length,
        clearedCells: Array.from(clearedSet).map((k) => k.split(',').map(Number)),
      };
    },

    hasAnyValidMove(grid, pieces) {
      const size = grid.length;
      for (let p = 0; p < pieces.length; p++) {
        const piece = pieces[p];
        if (!piece || !piece.shape) continue;
        for (let r = 0; r < size; r++) {
          for (let c = 0; c < size; c++) {
            if (this.canPlace(grid, piece.shape, r, c)) return true;
          }
        }
      }
      return false;
    },
  };

  /* =========================================================================
   * PURE TESTABLE LOGIC #2: CrownMergeLogic (2048+ on 4x4 or 5x5)
   * ========================================================================= */
  const CrownMergeLogic = {
    createGrid(size = 4) {
      return Array.from({ length: size }, () => Array(size).fill(0));
    },

    cloneGrid(grid) {
      return grid.map((row) => row.slice());
    },

    emptyCells(grid) {
      const out = [];
      for (let r = 0; r < grid.length; r++) {
        for (let c = 0; c < grid[r].length; c++) {
          if (grid[r][c] === 0) out.push([r, c]);
        }
      }
      return out;
    },

    spawnTile(grid, rng = Math.random) {
      const empties = this.emptyCells(grid);
      if (empties.length === 0) return { grid: this.cloneGrid(grid), spawned: null };
      const [r, c] = empties[Math.floor(rng() * empties.length)];
      const value = rng() < 0.9 ? 2 : 4;
      const next = this.cloneGrid(grid);
      next[r][c] = value;
      return { grid: next, spawned: { r, c, value } };
    },

    /** Slides and merges one 1D line left, preventing double-merge in a single move. */
    _slideLineLeft(line) {
      const compact = line.filter((v) => v !== 0);
      const out = [];
      let gained = 0;
      const mergedIndices = [];
      let i = 0;
      while (i < compact.length) {
        if (i + 1 < compact.length && compact[i] === compact[i + 1]) {
          const val = compact[i] * 2;
          out.push(val);
          mergedIndices.push(out.length - 1);
          gained += val;
          i += 2;
        } else {
          out.push(compact[i]);
          i += 1;
        }
      }
      while (out.length < line.length) out.push(0);
      let moved = false;
      for (let k = 0; k < line.length; k++) {
        if (out[k] !== line[k]) {
          moved = true;
          break;
        }
      }
      return { line: out, gained, moved, mergedIndices };
    },

    move(grid, direction) {
      const size = grid.length;
      const next = this.createGrid(size);
      let moved = false;
      let gained = 0;
      const mergedCoords = [];

      if (direction === 'left' || direction === 'right') {
        for (let r = 0; r < size; r++) {
          const src = direction === 'left' ? grid[r].slice() : grid[r].slice().reverse();
          const res = this._slideLineLeft(src);
          if (res.moved) moved = true;
          gained += res.gained;
          const finalRow = direction === 'left' ? res.line : res.line.reverse();
          next[r] = finalRow;
          for (const idx of res.mergedIndices) {
            mergedCoords.push([r, direction === 'left' ? idx : size - 1 - idx]);
          }
        }
      } else if (direction === 'up' || direction === 'down') {
        for (let c = 0; c < size; c++) {
          const col = [];
          for (let r = 0; r < size; r++) col.push(grid[r][c]);
          const src = direction === 'up' ? col : col.reverse();
          const res = this._slideLineLeft(src);
          if (res.moved) moved = true;
          gained += res.gained;
          const finalCol = direction === 'up' ? res.line : res.line.reverse();
          for (let r = 0; r < size; r++) next[r][c] = finalCol[r];
          for (const idx of res.mergedIndices) {
            mergedCoords.push([direction === 'up' ? idx : size - 1 - idx, c]);
          }
        }
      } else {
        throw new Error('Invalid direction: ' + direction);
      }

      return { grid: next, moved, gained, mergedCoords };
    },

    maxTile(grid) {
      let best = 0;
      for (let r = 0; r < grid.length; r++) {
        for (let c = 0; c < grid[r].length; c++) {
          if (grid[r][c] > best) best = grid[r][c];
        }
      }
      return best;
    },

    hasMovesLeft(grid) {
      const size = grid.length;
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          const v = grid[r][c];
          if (v === 0) return true;
          if (c + 1 < size && grid[r][c + 1] === v) return true;
          if (r + 1 < size && grid[r + 1][c] === v) return true;
        }
      }
      return false;
    },
  };

  /* =========================================================================
   * PURE TESTABLE LOGIC #3: FourInARowLogic (6x7 Connect-4 + Alpha-Beta AI)
   * ========================================================================= */
  const FourInARowLogic = {
    ROWS: 6,
    COLS: 7,

    createGrid() {
      return Array.from({ length: 6 }, () => Array(7).fill(0));
    },

    cloneGrid(grid) {
      return grid.map((r) => r.slice());
    },

    getValidCols(grid) {
      const order = [3, 2, 4, 1, 5, 0, 6];
      return order.filter((c) => grid[0][c] === 0);
    },

    getDropRow(grid, col) {
      if (col < 0 || col >= 7 || grid[0][col] !== 0) return -1;
      for (let r = 5; r >= 0; r--) {
        if (grid[r][col] === 0) return r;
      }
      return -1;
    },

    dropDisc(grid, col, player) {
      const row = this.getDropRow(grid, col);
      if (row === -1) return { ok: false, row: -1, grid };
      const next = this.cloneGrid(grid);
      next[row][col] = player;
      return { ok: true, row, col, grid: next };
    },

    checkWinner(grid) {
      const dirs = [
        [0, 1],
        [1, 0],
        [1, 1],
        [1, -1],
      ];
      for (let r = 0; r < 6; r++) {
        for (let c = 0; c < 7; c++) {
          const p = grid[r][c];
          if (p === 0) continue;
          for (const [dr, dc] of dirs) {
            const cells = [[r, c]];
            let ok = true;
            for (let k = 1; k < 4; k++) {
              const nr = r + dr * k;
              const nc = c + dc * k;
              if (nr < 0 || nr >= 6 || nc < 0 || nc >= 7 || grid[nr][nc] !== p) {
                ok = false;
                break;
              }
              cells.push([nr, nc]);
            }
            if (ok) return { winner: p, cells };
          }
        }
      }
      if (this.getValidCols(grid).length === 0) {
        return { winner: 'draw', cells: [] };
      }
      return { winner: 0, cells: [] };
    },

    _scoreWindow(w, player) {
      const opp = player === 1 ? 2 : 1;
      let pCount = 0;
      let oCount = 0;
      let empty = 0;
      for (let i = 0; i < 4; i++) {
        if (w[i] === player) pCount++;
        else if (w[i] === opp) oCount++;
        else empty++;
      }
      if (pCount === 4) return 10000;
      if (pCount === 3 && empty === 1) return 10;
      if (pCount === 2 && empty === 2) return 4;
      if (oCount === 3 && empty === 1) return -9;
      if (oCount === 2 && empty === 2) return -2;
      return 0;
    },

    _evaluate(grid, player) {
      let score = 0;
      for (let r = 0; r < 6; r++) {
        if (grid[r][3] === player) score += 6;
      }
      for (let r = 0; r < 6; r++) {
        for (let c = 0; c < 4; c++) {
          score += this._scoreWindow([grid[r][c], grid[r][c + 1], grid[r][c + 2], grid[r][c + 3]], player);
        }
      }
      for (let c = 0; c < 7; c++) {
        for (let r = 0; r < 3; r++) {
          score += this._scoreWindow([grid[r][c], grid[r + 1][c], grid[r + 2][c], grid[r + 3][c]], player);
        }
      }
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 4; c++) {
          score += this._scoreWindow(
            [grid[r][c], grid[r + 1][c + 1], grid[r + 2][c + 2], grid[r + 3][c + 3]],
            player
          );
          score += this._scoreWindow(
            [grid[r + 3][c], grid[r + 2][c + 1], grid[r + 1][c + 2], grid[r][c + 3]],
            player
          );
        }
      }
      return score;
    },

    _minimax(grid, depth, alpha, beta, maximizing, aiPlayer) {
      const opp = aiPlayer === 1 ? 2 : 1;
      const res = this.checkWinner(grid);
      if (res.winner === aiPlayer) return { score: 100000 + depth, col: -1 };
      if (res.winner === opp) return { score: -100000 - depth, col: -1 };
      if (res.winner === 'draw') return { score: 0, col: -1 };
      if (depth === 0) return { score: this._evaluate(grid, aiPlayer), col: -1 };

      const validCols = this.getValidCols(grid);
      let bestCol = validCols[0];

      if (maximizing) {
        let value = -Infinity;
        for (const col of validCols) {
          const row = this.getDropRow(grid, col);
          grid[row][col] = aiPlayer;
          const child = this._minimax(grid, depth - 1, alpha, beta, false, aiPlayer);
          grid[row][col] = 0;
          if (child.score > value) {
            value = child.score;
            bestCol = col;
          }
          alpha = Math.max(alpha, value);
          if (alpha >= beta) break;
        }
        return { score: value, col: bestCol };
      } else {
        let value = Infinity;
        for (const col of validCols) {
          const row = this.getDropRow(grid, col);
          grid[row][col] = opp;
          const child = this._minimax(grid, depth - 1, alpha, beta, true, aiPlayer);
          grid[row][col] = 0;
          if (child.score < value) {
            value = child.score;
            bestCol = col;
          }
          beta = Math.min(beta, value);
          if (alpha >= beta) break;
        }
        return { score: value, col: bestCol };
      }
    },

    chooseAIMove(grid, difficulty = 'medium', aiPlayer = 2, rng = Math.random) {
      const validCols = this.getValidCols(grid);
      if (validCols.length === 0) return -1;
      const opp = aiPlayer === 1 ? 2 : 1;

      // Immediate winning move check for medium/master (and 70% for easy)
      for (const col of validCols) {
        const drop = this.dropDisc(grid, col, aiPlayer);
        if (drop.ok && this.checkWinner(drop.grid).winner === aiPlayer) {
          if (difficulty !== 'easy' || rng() < 0.7) return col;
        }
      }

      if (difficulty === 'easy') {
        // Friendly bot for kids: sometimes blocks, otherwise picks center-leaning random
        if (rng() < 0.4) {
          for (const col of validCols) {
            const drop = this.dropDisc(grid, col, opp);
            if (drop.ok && this.checkWinner(drop.grid).winner === opp) return col;
          }
        }
        return validCols[Math.floor(rng() * Math.min(validCols.length, 5))];
      }

      // Always block immediate opponent win for medium & master
      for (const col of validCols) {
        const drop = this.dropDisc(grid, col, opp);
        if (drop.ok && this.checkWinner(drop.grid).winner === opp) {
          return col;
        }
      }

      const depth = difficulty === 'master' ? 5 : 3;
      const boardCopy = this.cloneGrid(grid);
      const best = this._minimax(boardCopy, depth, -Infinity, Infinity, true, aiPlayer);
      return best.col !== -1 ? best.col : validCols[0];
    },
  };

  return {
    STORAGE_KEY,
    SafeStore,
    SoundFX,
    GameRegistry,
    BlockCraftLogic,
    CrownMergeLogic,
    FourInARowLogic,
  };
});
