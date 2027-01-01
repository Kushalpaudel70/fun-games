/* Fun Games — Wave 5 Playable Games (#021–#025: Board, Cards & World)
 * 021. Tic-Tac-Toe Ultimate (tic-tac-toe-pro)
 * 022. Reversi / Othello Club (reversi-club)
 * 023. TriPeaks Solitaire (tripeaks-solitaire)
 * 024. Bubble Pop Shooter (bubble-pop)
 * 025. World Flags & Capitals Quiz (world-flags)
 */
(function (root) {
  'use strict';

  function el(tag, attrs, children) {
    const n = document.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (k === 'className') n.className = v;
        else if (k === 'textContent') n.textContent = v;
        else if (k === 'style' && typeof v === 'object') Object.assign(n.style, v);
        else if (k.startsWith('on') && typeof v === 'function') n.addEventListener(k.slice(2).toLowerCase(), v);
        else if (v !== null && v !== undefined && v !== false) n.setAttribute(k, v === true ? '' : String(v));
      }
    }
    if (children) {
      (Array.isArray(children) ? children : [children]).forEach((c) => {
        if (c != null) n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
      });
    }
    return n;
  }

  function setupHiDPI(canvas, w, h) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); return ctx;
  }

  function starsFor(sc, th) { return sc >= th[2] ? 3 : sc >= th[1] ? 2 : sc >= th[0] ? 1 : 0; }

  function createOverlay(title, summary, stars, isNewBest, onRestart) {
    const ov = el('div', { className: 'fg-overlay', role: 'dialog', 'aria-label': title });
    ov.appendChild(el('div', { className: 'fg-overlay-card' }, [
      el('div', { className: 'fg-overlay-stars', textContent: '★'.repeat(stars) + '☆'.repeat(Math.max(0, 3 - stars)) }),
      el('h3', { className: 'fg-overlay-title', textContent: title }),
      isNewBest ? el('div', { className: 'fg-new-best', textContent: 'New Personal Best!' }) : null,
      el('p', { className: 'fg-overlay-summary', textContent: summary }),
      el('button', { type: 'button', className: 'fg-btn fg-btn-primary', textContent: 'Play Again', onClick: () => { ov.remove(); onRestart(); } }),
    ]));
    return ov;
  }

  /* =========================================================================
   * GAME 021: TIC-TAC-TOE ULTIMATE (3x3 Unbeatable AI, 4x4 Pro, & 2P)
   * ========================================================================= */
  function createTicTacToePro(container, ctxApi) {
    const MODES = {
      easy: { label: '3×3 vs Kids Bot', size: 3, need: 3, ai: 'easy' },
      master: { label: '3×3 vs Unbeatable AI', size: 3, need: 3, ai: 'master' },
      pro4: { label: '4×4 Connect-3 Pro', size: 4, need: 3, ai: 'medium' },
      'two-player': { label: '2 Players (Pass & Play)', size: 3, need: 3, ai: 'none' },
    };
    let mode = 'easy', cells = [], turn = 'X', winLine = [], done = false, wins = 0, losses = 0, draws = 0, tmr = null;

    const stage = el('div', { className: 'fg-puzzle-stage' });
    const scoreEl = el('span', { className: 'fg-hud-pill', id: 'ttt-score' });
    const turnEl = el('span', { className: 'fg-hud-pill fg-pill-coral', id: 'ttt-turn' });
    const board = el('div', { className: 'fg-ttt-board', id: 'ttt-board' });
    stage.append(el('div', { className: 'fg-inline-hud' }, [scoreEl, turnEl]), board);
    container.appendChild(stage);

    function checkWin(arr, sz, need) {
      const dirs = [[0,1],[1,0],[1,1],[1,-1]];
      for (let r = 0; r < sz; r++) for (let c = 0; c < sz; c++) {
        const p = arr[r * sz + c]; if (!p) continue;
        for (const [dr, dc] of dirs) {
          const line = [r * sz + c]; let ok = true;
          for (let k = 1; k < need; k++) {
            const nr = r + dr * k, nc = c + dc * k;
            if (nr < 0 || nr >= sz || nc < 0 || nc >= sz || arr[nr * sz + nc] !== p) { ok = false; break; }
            line.push(nr * sz + nc);
          }
          if (ok) return { winner: p, line };
        }
      }
      if (arr.every(Boolean)) return { winner: 'draw', line: [] };
      return { winner: null, line: [] };
    }

    function minimax3(arr, isMax) {
      const w = checkWin(arr, 3, 3).winner;
      if (w === 'O') return 10;
      if (w === 'X') return -10;
      if (w === 'draw') return 0;
      let best = isMax ? -99 : 99;
      for (let i = 0; i < 9; i++) {
        if (!arr[i]) {
          arr[i] = isMax ? 'O' : 'X';
          const sc = minimax3(arr, !isMax);
          arr[i] = null;
          best = isMax ? Math.max(best, sc) : Math.min(best, sc);
        }
      }
      return best;
    }

    function pickAI() {
      const cfg = MODES[mode], empties = cells.map((v, i) => v ? -1 : i).filter((i) => i >= 0);
      if (!empties.length) return -1;
      if (cfg.ai === 'easy') return empties[Math.floor(Math.random() * empties.length)];
      if (cfg.size === 3 && cfg.ai === 'master') {
        let bestSc = -99, bestMove = empties[0];
        for (const i of empties) {
          cells[i] = 'O'; const sc = minimax3(cells, false); cells[i] = null;
          if (sc > bestSc) { bestSc = sc; bestMove = i; }
        }
        return bestMove;
      }
      for (const p of ['O', 'X']) {
        for (const i of empties) {
          cells[i] = p; const w = checkWin(cells, cfg.size, cfg.need).winner; cells[i] = null;
          if (w === p) return i;
        }
      }
      return empties[Math.floor(Math.random() * empties.length)];
    }

    function reset() {
      if (tmr) { clearTimeout(tmr); tmr = null; }
      const sz = MODES[mode].size;
      cells = Array(sz * sz).fill(null);
      turn = 'X'; winLine = []; done = false;
      render();
    }

    function play(idx) {
      if (done || cells[idx]) return;
      cells[idx] = turn;
      ctxApi.sfx.tap();
      const res = checkWin(cells, MODES[mode].size, MODES[mode].need);
      if (res.winner) {
        done = true; winLine = res.line;
        if (res.winner === 'X') { wins++; ctxApi.onScoreUpdate(wins * 100); ctxApi.onGameOver(wins * 100, mode === 'master' ? 3 : 2); ctxApi.sfx.win(); }
        else if (res.winner === 'O') { losses++; ctxApi.sfx.over(); }
        else { draws++; ctxApi.sfx.pop(); }
        render(res.winner);
        return;
      }
      turn = turn === 'X' ? 'O' : 'X';
      render();
      if (MODES[mode].ai !== 'none' && turn === 'O' && !done) {
        tmr = setTimeout(() => { const m = pickAI(); if (m !== -1) play(m); }, 260);
      }
    }

    function render(w = null) {
      const sz = MODES[mode].size;
      scoreEl.textContent = `X Wins: ${wins} • Draws: ${draws} • O Wins: ${losses}`;
      turnEl.textContent = done ? (w === 'draw' ? 'Draw! Press Restart' : `${w} Wins!`) : `${turn}'s Turn`;
      board.style.gridTemplateColumns = `repeat(${sz}, minmax(0, 1fr))`;
      board.innerHTML = '';
      cells.forEach((v, i) => {
        board.appendChild(el('button', {
          type: 'button',
          className: 'fg-ttt-cell' + (winLine.includes(i) ? ' fg-ttt-win' : ''),
          style: { color: v === 'X' ? '#E04F44' : '#2573D9' },
          textContent: v || '',
          onClick: () => { if (!(MODES[mode].ai !== 'none' && turn === 'O')) play(i); },
        }));
      });
    }

    reset();
    return {
      modes: Object.entries(MODES).map(([id, m]) => ({ id, label: m.label })),
      getMode: () => mode, setMode(m) { if (MODES[m]) { mode = m; reset(); } },
      restart: reset, togglePause: () => false,
      destroy() { if (tmr) clearTimeout(tmr); },
    };
  }

  /* =========================================================================
   * GAME 022: REVERSI / OTHELLO CLUB (8x8 Flip Strategy + AI / 2P)
   * ========================================================================= */
  const ReversiLogic = {
    DIRS: [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]],
    createBoard() {
      const b = Array.from({ length: 8 }, () => Array(8).fill(0));
      b[3][3] = 2; b[3][4] = 1; b[4][3] = 1; b[4][4] = 2;
      return b;
    },
    getFlips(b, r, c, p) {
      if (b[r][c] !== 0) return [];
      const opp = p === 1 ? 2 : 1, flips = [];
      for (const [dr, dc] of this.DIRS) {
        const line = []; let nr = r + dr, nc = c + dc;
        while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && b[nr][nc] === opp) {
          line.push([nr, nc]); nr += dr; nc += dc;
        }
        if (line.length && nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && b[nr][nc] === p) flips.push(...line);
      }
      return flips;
    },
    getValidMoves(b, p) {
      const out = [];
      for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
        const fl = this.getFlips(b, r, c, p);
        if (fl.length) out.push({ r, c, flips: fl });
      }
      return out;
    },
    applyMove(b, r, c, p) {
      const fl = this.getFlips(b, r, c, p);
      if (!fl.length) return null;
      const next = b.map((row) => row.slice());
      next[r][c] = p;
      fl.forEach(([fr, fc]) => { next[fr][fc] = p; });
      return next;
    },
  };

  function createReversiClub(container, ctxApi) {
    const MODES = {
      easy: { label: 'vs Kids Bot' },
      master: { label: 'vs Strategic AI' },
      'two-player': { label: '2 Players (Pass & Play)' },
    };
    let mode = 'easy', board = ReversiLogic.createBoard(), turn = 1, done = false, tmr = null;

    const stage = el('div', { className: 'fg-puzzle-stage' });
    const tallyEl = el('span', { className: 'fg-hud-pill', id: 'rev-tally' });
    const turnEl = el('span', { className: 'fg-hud-pill fg-pill-jade', id: 'rev-turn' });
    const gridEl = el('div', { className: 'fg-rev-board', id: 'rev-board' });
    stage.append(el('div', { className: 'fg-inline-hud' }, [tallyEl, turnEl]), gridEl);
    container.appendChild(stage);

    function counts() {
      let c1 = 0, c2 = 0;
      board.forEach((row) => row.forEach((v) => { if (v === 1) c1++; else if (v === 2) c2++; }));
      return [c1, c2];
    }

    function reset() {
      if (tmr) { clearTimeout(tmr); tmr = null; }
      board = ReversiLogic.createBoard(); turn = 1; done = false;
      ctxApi.onScoreUpdate(0);
      render();
    }

    function play(r, c) {
      if (done) return;
      const next = ReversiLogic.applyMove(board, r, c, turn);
      if (!next) return;
      board = next;
      ctxApi.sfx.pop();
      const [c1, c2] = counts();
      ctxApi.onScoreUpdate(c1 * 15);

      const opp = turn === 1 ? 2 : 1;
      if (ReversiLogic.getValidMoves(board, opp).length) turn = opp;
      else if (!ReversiLogic.getValidMoves(board, turn).length) {
        done = true;
        if (c1 > c2) { ctxApi.onGameOver(c1 * 15 + 200, mode === 'master' ? 3 : 2); ctxApi.sfx.win(); }
        else ctxApi.sfx.over();
      }
      render();

      if (!done && mode !== 'two-player' && turn === 2) {
        tmr = setTimeout(() => {
          const moves = ReversiLogic.getValidMoves(board, 2);
          if (!moves.length) return;
          let pick = moves[Math.floor(Math.random() * moves.length)];
          if (mode === 'master') {
            const scoreMove = (m) => ((m.r === 0 || m.r === 7) && (m.c === 0 || m.c === 7) ? 50 : 0) + m.flips.length;
            moves.sort((a, b) => scoreMove(b) - scoreMove(a));
            pick = moves[0];
          }
          play(pick.r, pick.c);
        }, 320);
      }
    }

    function render() {
      const [c1, c2] = counts();
      tallyEl.textContent = `Coral: ${c1}  •  Gold: ${c2}`;
      turnEl.textContent = done ? (c1 > c2 ? 'Coral Wins!' : c2 > c1 ? 'Gold Wins!' : 'Draw!') : (turn === 1 ? "Coral's Turn" : (mode === 'two-player' ? "Gold's Turn" : 'AI Thinking...'));
      const valid = done ? [] : ReversiLogic.getValidMoves(board, turn);
      const validSet = new Set(valid.map((m) => `${m.r},${m.c}`));

      gridEl.innerHTML = '';
      for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
        const v = board[r][c], isV = validSet.has(`${r},${c}`);
        const cell = el('button', {
          type: 'button', className: 'fg-rev-cell',
          onClick: () => { if (!(mode !== 'two-player' && turn === 2)) play(r, c); },
        });
        if (v) cell.appendChild(el('span', { className: 'fg-chk-disc ' + (v === 1 ? 'fg-fiar-p1' : 'fg-fiar-p2') }));
        else if (isV) cell.appendChild(el('span', { className: 'fg-chk-dot' }));
        gridEl.appendChild(cell);
      }
    }

    reset();
    return {
      modes: Object.entries(MODES).map(([id, m]) => ({ id, label: m.label })),
      getMode: () => mode, setMode(m) { if (MODES[m]) { mode = m; reset(); } },
      restart: reset, togglePause: () => false,
      destroy() { if (tmr) clearTimeout(tmr); },
    };
  }

  /* =========================================================================
   * GAME 023: TRIPEAKS SOLITAIRE (Relaxing Classic Card Chain)
   * ========================================================================= */
  function createTriPeaksSolitaire(container, ctxApi) {
    const SUITS = [
      { s: '♥', red: true }, { s: '♦', red: true }, { s: '♣', red: false }, { s: '♠', red: false },
    ];
    const RANKS = ['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
    const MODES = {
      relaxed: { label: 'Relaxed (Wild + Undo)', wilds: 2 },
      standard: { label: 'Classic TriPeaks', wilds: 0 },
    };
    let mode = 'relaxed', tableau = [], stock = [], waste = null, streak = 0, score = 0, wildsLeft = 2, hist = [], overlayEl = null;

    const stage = el('div', { className: 'fg-puzzle-stage' });
    const streakEl = el('span', { className: 'fg-hud-pill fg-pill-amber', id: 'tp-streak' });
    const undoBtn = el('button', { type: 'button', className: 'fg-btn fg-btn-secondary', textContent: 'Undo', onClick: undo });
    const wildBtn = el('button', { type: 'button', className: 'fg-btn fg-btn-jade', onClick: useWild });
    const wrap = el('div', { className: 'fg-tp-wrap' });
    const tabEl = el('div', { className: 'fg-tp-tab', id: 'tp-board' });
    const dockEl = el('div', { className: 'fg-tp-dock' });
    wrap.append(tabEl, dockEl);
    stage.append(el('div', { className: 'fg-inline-hud' }, [streakEl, undoBtn, wildBtn]), wrap, el('p', { className: 'fg-hud-note', textContent: 'Tap any open card that is 1 rank higher or lower than the waste card (A wraps to K). Clear all 18 peak cards!' }));
    container.appendChild(stage);

    function makeDeck() {
      const d = [];
      for (const st of SUITS) for (let r = 0; r < 13; r++) d.push({ rank: r, label: RANKS[r], suit: st.s, red: st.red });
      for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
      return d;
    }

    function isAdjacent(r1, r2) {
      const d = Math.abs(r1 - r2);
      return d === 1 || d === 12;
    }

    // 3 rows of 6 cards = 18 cards; row 2 always uncovered; row r covered by (r+1, c) and (r+1, (c+1)%6 or c)
    function isOpen(idx) {
      if (!tableau[idx]) return false;
      const r = Math.floor(idx / 6);
      if (r === 2) return true;
      const c = idx % 6;
      const child1 = (r + 1) * 6 + c;
      const child2 = (r + 1) * 6 + Math.min(5, c + (c % 2 === 0 ? 1 : 0));
      return !tableau[child1] && !tableau[child2];
    }

    function saveHist() {
      hist.push({ tableau: tableau.slice(), stock: stock.slice(), waste, streak, score, wildsLeft });
      if (hist.length > 15) hist.shift();
    }

    function undo() {
      if (!hist.length) return;
      const s = hist.pop();
      tableau = s.tableau; stock = s.stock; waste = s.waste; streak = s.streak; score = s.score; wildsLeft = s.wildsLeft;
      ctxApi.onScoreUpdate(score);
      ctxApi.sfx.tap();
      render();
    }

    function useWild() {
      if (wildsLeft <= 0) return;
      saveHist();
      wildsLeft--;
      waste = { rank: -1, label: '★', suit: 'WILD', red: false, wild: true };
      ctxApi.sfx.powerup();
      render();
    }

    function reset() {
      if (overlayEl) { overlayEl.remove(); overlayEl = null; }
      const d = makeDeck();
      tableau = d.slice(0, 18);
      waste = d[18];
      stock = d.slice(19);
      streak = 0; score = 0; wildsLeft = MODES[mode].wilds; hist = [];
      ctxApi.onScoreUpdate(0);
      render();
    }

    function pickCard(idx) {
      const card = tableau[idx];
      if (!card || !isOpen(idx)) return;
      if (!waste.wild && !isAdjacent(card.rank, waste.rank)) return;
      saveHist();
      tableau[idx] = null;
      waste = card;
      streak++;
      score += 30 + streak * 15;
      ctxApi.onScoreUpdate(score);
      ctxApi.sfx.pop();
      if (tableau.every((x) => !x)) {
        score += stock.length * 25 + 250;
        ctxApi.onScoreUpdate(score);
        const st = starsFor(score, [500, 950, 1400]);
        const sv = ctxApi.onGameOver(score, st);
        ctxApi.sfx.win();
        overlayEl = createOverlay('Peaks Cleared!', `Score ${score} with ${stock.length} stock cards left!`, st, sv.isNewBest, reset);
        wrap.appendChild(overlayEl);
      }
      render();
    }

    function drawStock() {
      if (!stock.length) return;
      saveHist();
      waste = stock.pop();
      streak = 0;
      ctxApi.sfx.tap();
      render();
    }

    function render() {
      streakEl.textContent = `Chain: ×${streak} • Stock: ${stock.length}`;
      undoBtn.disabled = hist.length === 0;
      wildBtn.textContent = `Wild (${wildsLeft})`;
      wildBtn.disabled = wildsLeft <= 0;

      tabEl.innerHTML = '';
      tableau.forEach((card, idx) => {
        if (!card) { tabEl.appendChild(el('div', { className: 'fg-tp-empty' })); return; }
        const open = isOpen(idx);
        const playable = open && (waste.wild || isAdjacent(card.rank, waste.rank));
        const btn = el('button', {
          type: 'button',
          className: 'fg-tp-card' + (open ? ' fg-tp-open' : ' fg-tp-closed') + (playable ? ' fg-tp-playable' : ''),
          style: open ? { color: card.red ? '#D93830' : '#141B26' } : null,
          textContent: open ? `${card.label}${card.suit}` : '❖',
          onClick: () => pickCard(idx),
        });
        tabEl.appendChild(btn);
      });

      dockEl.innerHTML = '';
      const stockBtn = el('button', {
        type: 'button', className: 'fg-tp-card fg-tp-closed',
        textContent: stock.length ? `Draw (${stock.length})` : 'Empty',
        disabled: stock.length === 0,
        onClick: drawStock,
      });
      const wasteBox = el('div', {
        className: 'fg-tp-card fg-tp-open fg-tp-waste',
        style: { color: waste.wild ? '#159968' : (waste.red ? '#D93830' : '#141B26') },
        textContent: waste.wild ? '★ WILD' : `${waste.label}${waste.suit}`,
      });
      dockEl.append(stockBtn, wasteBox);
    }

    reset();
    return {
      modes: Object.entries(MODES).map(([id, m]) => ({ id, label: m.label })),
      getMode: () => mode, setMode(m) { if (MODES[m]) { mode = m; reset(); } },
      restart: reset, togglePause: () => false,
      destroy() {},
    };
  }

  /* =========================================================================
   * GAME 024: BUBBLE POP SHOOTER (Aim & Match-3 Canvas)
   * ========================================================================= */
  function createBubblePop(container, ctxApi) {
    const W = 440, H = 520, COLS = 10, R = 21;
    const COLORS = ['#E04F44', '#E59524', '#159968', '#2573D9', '#D96B27'];
    const MODES = {
      relaxed: { label: 'Kids Bubble (4 Colors)', numColors: 4, rows: 4 },
      standard: { label: 'Classic Shooter (5 Colors)', numColors: 5, rows: 5 },
    };
    let mode = 'relaxed', raf = null, lastTs = 0, destroyed = false, over = false;
    let grid = [], aim = -Math.PI / 2, curColor = COLORS[0], nextColor = COLORS[1], shot = null, score = 0, overlayEl = null;

    const stage = el('div', { className: 'fg-canvas-stage' });
    const wrap = el('div', { className: 'fg-canvas-wrap' });
    const canvas = el('canvas', { id: 'canvas-bubble-pop', className: 'fg-canvas', style: { maxWidth: '440px', aspectRatio: '440 / 520', touchAction: 'none' } });
    wrap.appendChild(canvas);
    stage.append(wrap, el('p', { className: 'fg-hud-note', textContent: 'Aim with mouse or finger and tap/click to shoot! Match 3+ same-color bubbles to pop them.' }));
    container.appendChild(stage);
    const ctx = setupHiDPI(canvas, W, H);

    const cellX = (r, c) => 22 + c * (R * 2) + (r % 2 === 1 ? R : 0);
    const cellY = (r) => 24 + r * (R * 1.78);
    const randCol = () => COLORS[Math.floor(Math.random() * MODES[mode].numColors)];

    function reset() {
      if (overlayEl) { overlayEl.remove(); overlayEl = null; }
      grid = Array.from({ length: 12 }, () => Array(COLS).fill(null));
      for (let r = 0; r < MODES[mode].rows; r++) {
        for (let c = 0; c < (r % 2 === 1 ? COLS - 1 : COLS); c++) grid[r][c] = randCol();
      }
      curColor = randCol(); nextColor = randCol(); shot = null; score = 0; over = false; aim = -Math.PI / 2;
      ctxApi.onScoreUpdate(0);
    }

    function neighbors(r, c) {
      const even = r % 2 === 0;
      const offsets = even ? [[-1,-1],[-1,0],[0,-1],[0,1],[1,-1],[1,0]] : [[-1,0],[-1,1],[0,-1],[0,1],[1,0],[1,1]];
      return offsets.map(([dr, dc]) => [r + dr, c + dc]).filter(([nr, nc]) => nr >= 0 && nr < 12 && nc >= 0 && nc < (nr % 2 === 1 ? COLS - 1 : COLS));
    }

    function snapBubble(x, y, color) {
      let best = [0, 0], bestD = 1e9;
      for (let r = 0; r < 12; r++) {
        for (let c = 0; c < (r % 2 === 1 ? COLS - 1 : COLS); c++) {
          if (grid[r][c]) continue;
          const d = Math.hypot(x - cellX(r, c), y - cellY(r));
          if (d < bestD) { bestD = d; best = [r, c]; }
        }
      }
      const [br, bc] = best;
      grid[br][bc] = color;

      // BFS cluster match
      const visited = new Set([`${br},${bc}`]), queue = [[br, bc]], cluster = [[br, bc]];
      while (queue.length) {
        const [cr, cc] = queue.shift();
        for (const [nr, nc] of neighbors(cr, cc)) {
          const k = `${nr},${nc}`;
          if (!visited.has(k) && grid[nr][nc] === color) { visited.add(k); queue.push([nr, nc]); cluster.push([nr, nc]); }
        }
      }
      if (cluster.length >= 3) {
        cluster.forEach(([r, c]) => { grid[r][c] = null; });
        // Drop disconnected floating bubbles
        const anchored = new Set(), aq = [];
        for (let c = 0; c < COLS; c++) if (grid[0][c]) { anchored.add(`0,${c}`); aq.push([0, c]); }
        while (aq.length) {
          const [cr, cc] = aq.shift();
          for (const [nr, nc] of neighbors(cr, cc)) {
            const k = `${nr},${nc}`;
            if (!anchored.has(k) && grid[nr][nc]) { anchored.add(k); aq.push([nr, nc]); }
          }
        }
        let dropped = 0;
        for (let r = 0; r < 12; r++) for (let c = 0; c < COLS; c++) {
          if (grid[r][c] && !anchored.has(`${r},${c}`)) { grid[r][c] = null; dropped++; }
        }
        score += cluster.length * 25 + dropped * 40;
        ctxApi.sfx.clear(cluster.length);
      } else {
        ctxApi.sfx.tap();
      }
      ctxApi.onScoreUpdate(score);

      const remaining = grid.flat().filter(Boolean).length;
      if (remaining === 0) {
        over = true; score += 300; ctxApi.onScoreUpdate(score);
        const st = 3, sv = ctxApi.onGameOver(score, st); ctxApi.sfx.win();
        overlayEl = createOverlay('All Bubbles Cleared!', `Perfect pop! Score ${score}.`, st, sv.isNewBest, reset);
        wrap.appendChild(overlayEl);
      } else if (grid[10].some(Boolean) || grid[11].some(Boolean)) {
        over = true; const st = starsFor(score, [150, 400, 800]), sv = ctxApi.onGameOver(score, st); ctxApi.sfx.over();
        overlayEl = createOverlay('Bubbles Reached Bottom', `Score ${score}. Try again!`, st, sv.isNewBest, reset);
        wrap.appendChild(overlayEl);
      }
    }

    function shoot() {
      if (over || shot) return;
      shot = { x: W / 2, y: H - 44, vx: Math.cos(aim) * 520, vy: Math.sin(aim) * 520, color: curColor };
      curColor = nextColor; nextColor = randCol();
      ctxApi.sfx.bounce();
    }

    function step(dt) {
      if (!shot || over) return;
      shot.x += shot.vx * dt; shot.y += shot.vy * dt;
      if (shot.x < R) { shot.x = R; shot.vx = Math.abs(shot.vx); }
      if (shot.x > W - R) { shot.x = W - R; shot.vx = -Math.abs(shot.vx); }
      let hit = shot.y <= 24;
      if (!hit) {
        outer: for (let r = 0; r < 12; r++) for (let c = 0; c < (r % 2 === 1 ? COLS - 1 : COLS); c++) {
          if (grid[r][c] && Math.hypot(shot.x - cellX(r, c), shot.y - cellY(r)) <= R * 1.85) { hit = true; break outer; }
        }
      }
      if (hit) { const s = shot; shot = null; snapBubble(s.x, s.y, s.color); }
    }

    function draw() {
      ctx.fillStyle = '#131E2C'; ctx.fillRect(0, 0, W, H);
      for (let r = 0; r < 12; r++) for (let c = 0; c < (r % 2 === 1 ? COLS - 1 : COLS); c++) {
        if (!grid[r][c]) continue;
        const bx = cellX(r, c), by = cellY(r);
        ctx.fillStyle = grid[r][c]; ctx.beginPath(); ctx.arc(bx, by, R - 1.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.beginPath(); ctx.arc(bx - 6, by - 6, 5, 0, Math.PI * 2); ctx.fill();
      }
      // Aim guide
      ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.setLineDash([6, 6]); ctx.beginPath();
      ctx.moveTo(W / 2, H - 44); ctx.lineTo(W / 2 + Math.cos(aim) * 140, H - 44 + Math.sin(aim) * 140); ctx.stroke(); ctx.setLineDash([]);
      if (shot) { ctx.fillStyle = shot.color; ctx.beginPath(); ctx.arc(shot.x, shot.y, R - 1.5, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = curColor; ctx.beginPath(); ctx.arc(W / 2, H - 44, R - 1, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = nextColor; ctx.beginPath(); ctx.arc(W / 2 + 54, H - 36, 12, 0, Math.PI * 2); ctx.fill();
    }

    function loop(ts) { if (destroyed) return; if (!lastTs) lastTs = ts; const dt = Math.min(0.03, (ts - lastTs) / 1000); lastTs = ts; step(dt); draw(); raf = requestAnimationFrame(loop); }
    const updateAim = (e) => {
      const r = canvas.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * W, y = ((e.clientY - r.top) / r.height) * H;
      aim = Math.max(-Math.PI + 0.2, Math.min(-0.2, Math.atan2(y - (H - 44), x - W / 2)));
    };
    canvas.addEventListener('pointermove', updateAim);
    canvas.addEventListener('pointerdown', (e) => { updateAim(e); shoot(); });
    reset(); raf = requestAnimationFrame(loop);
    return {
      modes: Object.entries(MODES).map(([id, m]) => ({ id, label: m.label })),
      getMode: () => mode, setMode(m) { if (MODES[m]) { mode = m; reset(); } },
      restart: reset, togglePause: () => false,
      destroy() { destroyed = true; if (raf) cancelAnimationFrame(raf); },
    };
  }

  /* =========================================================================
   * GAME 025: WORLD FLAGS & CAPITALS QUIZ (All Continents, Including Nepal!)
   * ========================================================================= */
  function createWorldFlags(container, ctxApi) {
    const COUNTRIES = [
      { flag: '🇳🇵', name: 'Nepal', capital: 'Kathmandu', region: 'Asia' },
      { flag: '🇮🇳', name: 'India', capital: 'New Delhi', region: 'Asia' },
      { flag: '🇯🇵', name: 'Japan', capital: 'Tokyo', region: 'Asia' },
      { flag: '🇰🇷', name: 'South Korea', capital: 'Seoul', region: 'Asia' },
      { flag: '🇨🇳', name: 'China', capital: 'Beijing', region: 'Asia' },
      { flag: '🇹🇭', name: 'Thailand', capital: 'Bangkok', region: 'Asia' },
      { flag: '🇸🇬', name: 'Singapore', capital: 'Singapore', region: 'Asia' },
      { flag: '🇧🇹', name: 'Bhutan', capital: 'Thimphu', region: 'Asia' },
      { flag: '🇬🇧', name: 'United Kingdom', capital: 'London', region: 'Europe' },
      { flag: '🇫🇷', name: 'France', capital: 'Paris', region: 'Europe' },
      { flag: '🇩🇪', name: 'Germany', capital: 'Berlin', region: 'Europe' },
      { flag: '🇮🇹', name: 'Italy', capital: 'Rome', region: 'Europe' },
      { flag: '🇪🇸', name: 'Spain', capital: 'Madrid', region: 'Europe' },
      { flag: '🇳🇱', name: 'Netherlands', capital: 'Amsterdam', region: 'Europe' },
      { flag: '🇨🇭', name: 'Switzerland', capital: 'Bern', region: 'Europe' },
      { flag: '🇸🇪', name: 'Sweden', capital: 'Stockholm', region: 'Europe' },
      { flag: '🇺🇸', name: 'United States', capital: 'Washington, D.C.', region: 'Americas' },
      { flag: '🇨🇦', name: 'Canada', capital: 'Ottawa', region: 'Americas' },
      { flag: '🇧🇷', name: 'Brazil', capital: 'Brasília', region: 'Americas' },
      { flag: '🇲🇽', name: 'Mexico', capital: 'Mexico City', region: 'Americas' },
      { flag: '🇦🇷', name: 'Argentina', capital: 'Buenos Aires', region: 'Americas' },
      { flag: '🇦🇺', name: 'Australia', capital: 'Canberra', region: 'Oceania' },
      { flag: '🇳🇿', name: 'New Zealand', capital: 'Wellington', region: 'Oceania' },
      { flag: '🇿🇦', name: 'South Africa', capital: 'Pretoria', region: 'Africa' },
      { flag: '🇪🇬', name: 'Egypt', capital: 'Cairo', region: 'Africa' },
      { flag: '🇰🇪', name: 'Kenya', capital: 'Nairobi', region: 'Africa' },
      { flag: '🇳🇬', name: 'Nigeria', capital: 'Abuja', region: 'Africa' },
      { flag: '🇲🇦', name: 'Morocco', capital: 'Rabat', region: 'Africa' },
      { flag: '🇹🇷', name: 'Turkey', capital: 'Ankara', region: 'Asia' },
      { flag: '🇦🇪', name: 'United Arab Emirates', capital: 'Abu Dhabi', region: 'Asia' },
    ];
    const MODES = {
      flags: { label: 'Guess the Flag (10 Qs)', kind: 'flag', total: 10 },
      capitals: { label: 'World Capitals (10 Qs)', kind: 'capital', total: 10 },
      endless: { label: 'Global Endless', kind: 'mixed', total: 20 },
    };
    let mode = 'flags', deck = [], idx = 0, score = 0, streak = 0, feedback = '', done = false, options = [];

    const stage = el('div', { className: 'fg-puzzle-stage' });
    const progEl = el('span', { className: 'fg-hud-pill', id: 'wf-prog' });
    const streakEl = el('span', { className: 'fg-hud-pill fg-pill-amber', id: 'wf-streak' });
    const card = el('div', { className: 'fg-quiz-card' });
    const flagEl = el('div', { className: 'fg-flag-big', id: 'wf-flag' });
    const promptEl = el('div', { className: 'fg-flag-prompt', id: 'wf-prompt' });
    const fbEl = el('p', { className: 'fg-hud-note', id: 'wf-fb' });
    const optsEl = el('div', { className: 'fg-quiz-opts', id: 'wf-opts' });
    card.append(flagEl, promptEl, fbEl, optsEl);
    stage.append(el('div', { className: 'fg-inline-hud' }, [progEl, streakEl]), card);
    container.appendChild(stage);

    function prepareOptions() {
      const cur = deck[idx];
      const others = COUNTRIES.filter((c) => c.name !== cur.name).sort(() => Math.random() - 0.5).slice(0, 3);
      options = [cur, ...others].sort(() => Math.random() - 0.5);
    }

    function reset() {
      deck = COUNTRIES.slice().sort(() => Math.random() - 0.5).slice(0, MODES[mode].total);
      idx = 0; score = 0; streak = 0; done = false; feedback = 'Choose the correct country or capital!';
      prepareOptions();
      ctxApi.onScoreUpdate(0);
      render();
    }

    function answer(choice) {
      if (done) return;
      const cur = deck[idx];
      if (choice.name === cur.name) {
        streak++;
        score += 50 + streak * 10;
        feedback = `Correct! ${cur.flag} ${cur.name} — Capital: ${cur.capital} (${cur.region})`;
        ctxApi.sfx.pop();
      } else {
        streak = 0;
        feedback = `It was ${cur.flag} ${cur.name} (Capital: ${cur.capital})`;
        ctxApi.sfx.over();
      }
      ctxApi.onScoreUpdate(score);
      idx++;
      if (idx >= deck.length) {
        done = true;
        const st = starsFor(score, [250, 500, 750]);
        ctxApi.onGameOver(score, st);
        ctxApi.sfx.win();
      } else {
        prepareOptions();
      }
      render();
    }

    function render() {
      progEl.textContent = done ? `Finished ${deck.length}/${deck.length}` : `Question ${idx + 1} / ${deck.length}`;
      streakEl.textContent = `Streak: ×${streak}`;
      fbEl.textContent = feedback;
      optsEl.innerHTML = '';
      if (done) {
        flagEl.textContent = '🌍';
        promptEl.textContent = `World Explorer Score: ${score}! Press Restart for a new set.`;
        return;
      }
      const cur = deck[idx];
      const askCapital = MODES[mode].kind === 'capital' || (MODES[mode].kind === 'mixed' && idx % 2 === 1);
      flagEl.textContent = cur.flag;
      promptEl.textContent = askCapital ? `What is the capital of ${cur.name}?` : 'Which country does this flag belong to?';
      options.forEach((opt) => {
        optsEl.appendChild(el('button', {
          type: 'button', className: 'fg-btn fg-btn-secondary fg-quiz-btn',
          textContent: askCapital ? opt.capital : opt.name,
          onClick: () => answer(opt),
        }));
      });
    }

    reset();
    return {
      modes: Object.entries(MODES).map(([id, m]) => ({ id, label: m.label })),
      getMode: () => mode, setMode(m) { if (MODES[m]) { mode = m; reset(); } },
      restart: reset, togglePause: () => false,
      destroy() {},
    };
  }

  const exported = { ReversiLogic, createTicTacToePro, createReversiClub, createTriPeaksSolitaire, createBubblePop, createWorldFlags };
  if (typeof module === 'object' && module.exports) module.exports = exported;
  root.FunGamesWave5 = exported;
})(typeof globalThis !== 'undefined' ? globalThis : this);
