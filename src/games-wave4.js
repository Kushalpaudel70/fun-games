/* Fun Games — Wave 4 Playable Games (#016–#020: Brain, Math & Logic)
 * 016. Minesweeper Classic (minesweeper-pro)
 * 017. Slide Tile 15 (slide-fifteen)
 * 018. Lights Out Matrix (lights-out)
 * 019. Simon Rhythm Pulse (rhythm-pulse)
 * 020. Speed Math Sprint (speed-math)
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
   * GAME 016: MINESWEEPER CLASSIC (Safe First Click + Flood Fill)
   * ========================================================================= */
  const MinesweeperLogic = {
    createField(size, mines, safeR, safeC) {
      const grid = Array.from({ length: size }, () => Array.from({ length: size }, () => ({ mine: false, adj: 0, open: false, flag: false })));
      const coords = [];
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          if (Math.abs(r - safeR) <= 1 && Math.abs(c - safeC) <= 1) continue;
          coords.push([r, c]);
        }
      }
      for (let i = coords.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [coords[i], coords[j]] = [coords[j], coords[i]];
      }
      for (let i = 0; i < Math.min(mines, coords.length); i++) {
        const [r, c] = coords[i];
        grid[r][c].mine = true;
      }
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          if (grid[r][c].mine) continue;
          let count = 0;
          for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
            const nr = r + dr, nc = c + dc;
            if (nr >= 0 && nr < size && nc >= 0 && nc < size && grid[nr][nc].mine) count++;
          }
          grid[r][c].adj = count;
        }
      }
      return grid;
    },
  };

  function createMinesweeper(container, ctxApi) {
    const MODES = {
      relaxed: { label: '9×9 Easy (10 Mines)', size: 9, mines: 10 },
      standard: { label: '11×11 Medium (18 Mines)', size: 11, mines: 18 },
      master: { label: '13×13 Pro (28 Mines)', size: 13, mines: 28 },
    };
    const NUM_COLORS = ['', '#2573D9', '#159968', '#E04F44', '#1B4E9B', '#B8342A', '#13826B', '#334155', '#64748B'];
    let mode = 'relaxed', grid = [], initialized = false, flagMode = false, done = false, secs = 0, tmr = null, overlayEl = null;

    const stage = el('div', { className: 'fg-puzzle-stage' });
    const minesEl = el('span', { className: 'fg-hud-pill', id: 'msw-mines' });
    const timeEl = el('span', { className: 'fg-hud-pill', id: 'msw-time' });
    const flagBtn = el('button', {
      type: 'button', id: 'msw-flag-btn', className: 'fg-btn fg-btn-secondary',
      onClick: () => { flagMode = !flagMode; ctxApi.sfx.tap(); render(); },
    });
    const wrap = el('div', { className: 'fg-sdk-wrap' });
    const board = el('div', { className: 'fg-msw-board', id: 'msw-board' });
    wrap.appendChild(board);
    stage.append(el('div', { className: 'fg-inline-hud' }, [minesEl, timeEl, flagBtn]), wrap);
    container.appendChild(stage);

    function reset() {
      if (tmr) { clearInterval(tmr); tmr = null; }
      if (overlayEl) { overlayEl.remove(); overlayEl = null; }
      const sz = MODES[mode].size;
      grid = Array.from({ length: sz }, () => Array.from({ length: sz }, () => ({ mine: false, adj: 0, open: false, flag: false })));
      initialized = false; flagMode = false; done = false; secs = 0;
      ctxApi.onScoreUpdate(0);
      render();
    }

    function flood(r, c) {
      const sz = MODES[mode].size, stack = [[r, c]];
      while (stack.length) {
        const [cr, cc] = stack.pop();
        const cell = grid[cr][cc];
        if (cell.open || cell.flag) continue;
        cell.open = true;
        if (cell.adj === 0 && !cell.mine) {
          for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
            const nr = cr + dr, nc = cc + dc;
            if (nr >= 0 && nr < sz && nc >= 0 && nc < sz && !grid[nr][nc].open) stack.push([nr, nc]);
          }
        }
      }
    }

    function clickCell(r, c, forceFlag = false) {
      if (done) return;
      const cfg = MODES[mode];
      if (!initialized) {
        grid = MinesweeperLogic.createField(cfg.size, cfg.mines, r, c);
        initialized = true;
        tmr = setInterval(() => { secs++; timeEl.textContent = `Time: ${secs}s`; }, 1000);
      }
      const cell = grid[r][c];
      if (forceFlag || flagMode) {
        if (!cell.open) { cell.flag = !cell.flag; ctxApi.sfx.tap(); render(); }
        return;
      }
      if (cell.flag || cell.open) return;
      if (cell.mine) {
        done = true;
        if (tmr) clearInterval(tmr);
        grid.forEach((row) => row.forEach((cl) => { if (cl.mine) cl.open = true; }));
        ctxApi.sfx.over();
        render();
        overlayEl = createOverlay('Boom! Mine Hit', 'First click is always safe — give it another shot!', 0, false, reset);
        wrap.appendChild(overlayEl);
        return;
      }
      flood(r, c);
      ctxApi.sfx.pop();
      let opened = 0;
      grid.forEach((row) => row.forEach((cl) => { if (cl.open && !cl.mine) opened++; }));
      const totalSafe = cfg.size * cfg.size - cfg.mines;
      const liveScore = opened * 10;
      ctxApi.onScoreUpdate(liveScore);
      if (opened === totalSafe) {
        done = true;
        if (tmr) clearInterval(tmr);
        const finalSc = liveScore + Math.max(50, 400 - secs * 2);
        const st = secs < 60 ? 3 : secs < 140 ? 2 : 1;
        ctxApi.onScoreUpdate(finalSc);
        const sv = ctxApi.onGameOver(finalSc, st);
        ctxApi.sfx.win();
        render();
        overlayEl = createOverlay('Field Cleared!', `Cleared in ${secs}s • Score ${finalSc}.`, st, sv.isNewBest, reset);
        wrap.appendChild(overlayEl);
        return;
      }
      render();
    }

    function render() {
      const cfg = MODES[mode];
      let flags = 0;
      grid.forEach((row) => row.forEach((c) => { if (c.flag) flags++; }));
      minesEl.textContent = `Mines: ${Math.max(0, cfg.mines - flags)}`;
      timeEl.textContent = `Time: ${secs}s`;
      flagBtn.textContent = flagMode ? 'Mode: Flag 🚩' : 'Mode: Dig ⛏';
      flagBtn.className = flagMode ? 'fg-btn fg-btn-primary' : 'fg-btn fg-btn-secondary';

      board.style.gridTemplateColumns = `repeat(${cfg.size}, minmax(0, 1fr))`;
      board.innerHTML = '';
      for (let r = 0; r < cfg.size; r++) for (let c = 0; c < cfg.size; c++) {
        const cl = grid[r][c];
        const b = el('button', {
          type: 'button',
          className: 'fg-msw-cell' + (cl.open ? ' fg-msw-open' : '') + (cl.open && cl.mine ? ' fg-msw-mine' : ''),
          onClick: () => clickCell(r, c, false),
          onContextmenu: (e) => { e.preventDefault(); clickCell(r, c, true); },
        });
        if (cl.open) {
          if (cl.mine) b.textContent = '💣';
          else if (cl.adj > 0) { b.textContent = String(cl.adj); b.style.color = NUM_COLORS[cl.adj]; }
        } else if (cl.flag) {
          b.textContent = '🚩';
        }
        board.appendChild(b);
      }
    }

    reset();
    return {
      modes: Object.entries(MODES).map(([id, m]) => ({ id, label: m.label })),
      getMode: () => mode, setMode(m) { if (MODES[m]) { mode = m; reset(); } },
      restart: reset, togglePause: () => false,
      destroy() { if (tmr) clearInterval(tmr); },
    };
  }

  /* =========================================================================
   * GAME 017: SLIDE TILE 15 (Parity-Verified Always-Solvable Sliding Puzzle)
   * ========================================================================= */
  const Slide15Logic = {
    isSolvable(tiles, size) {
      let inv = 0;
      const flat = tiles.filter((x) => x !== 0);
      for (let i = 0; i < flat.length; i++) for (let j = i + 1; j < flat.length; j++) if (flat[i] > flat[j]) inv++;
      if (size % 2 === 1) return inv % 2 === 0;
      const blankRowFromBottom = size - Math.floor(tiles.indexOf(0) / size);
      return (blankRowFromBottom % 2 === 0) ? (inv % 2 === 1) : (inv % 2 === 0);
    },
    isSolved(tiles) {
      for (let i = 0; i < tiles.length - 1; i++) if (tiles[i] !== i + 1) return false;
      return tiles[tiles.length - 1] === 0;
    },
    generate(size) {
      const n = size * size;
      let tiles = Array.from({ length: n }, (_, i) => (i + 1) % n);
      // Perform guaranteed-solvable legal random moves from solved state
      let blank = n - 1;
      let prev = -1;
      const steps = size === 3 ? 60 : 140;
      for (let s = 0; s < steps; s++) {
        const r = Math.floor(blank / size), c = blank % size;
        const nbrs = [];
        if (r > 0) nbrs.push(blank - size);
        if (r < size - 1) nbrs.push(blank + size);
        if (c > 0) nbrs.push(blank - 1);
        if (c < size - 1) nbrs.push(blank + 1);
        const choices = nbrs.filter((x) => x !== prev);
        const pick = choices[Math.floor(Math.random() * choices.length)];
        [tiles[blank], tiles[pick]] = [tiles[pick], tiles[blank]];
        prev = blank;
        blank = pick;
      }
      if (this.isSolved(tiles)) {
        [tiles[n - 2], tiles[n - 1]] = [tiles[n - 1], tiles[n - 2]];
      }
      return tiles;
    },
  };

  function createSlideFifteen(container, ctxApi) {
    const MODES = {
      relaxed: { label: '3×3 Kids (8-Puzzle)', size: 3, par: 30 },
      standard: { label: '4×4 Classic 15', size: 4, par: 90 },
    };
    let mode = 'relaxed', tiles = [], moves = 0, done = false, overlayEl = null;

    const stage = el('div', { className: 'fg-puzzle-stage' });
    const movesEl = el('span', { className: 'fg-hud-pill', id: 's15-moves' });
    const wrap = el('div', { className: 'fg-cm-wrap' });
    const board = el('div', { className: 'fg-cm-board', id: 's15-board' });
    wrap.appendChild(board);
    stage.append(el('div', { className: 'fg-inline-hud' }, [movesEl]), wrap, el('p', { className: 'fg-hud-note', textContent: 'Tap any tile next to the empty space (or use Arrow Keys) to put numbers 1–N in order.' }));
    container.appendChild(stage);

    function reset() {
      if (overlayEl) { overlayEl.remove(); overlayEl = null; }
      tiles = Slide15Logic.generate(MODES[mode].size);
      moves = 0; done = false;
      ctxApi.onScoreUpdate(0);
      render();
    }

    function tapTile(idx) {
      if (done) return;
      const sz = MODES[mode].size, blank = tiles.indexOf(0);
      const r1 = Math.floor(idx / sz), c1 = idx % sz, r0 = Math.floor(blank / sz), c0 = blank % sz;
      if (Math.abs(r1 - r0) + Math.abs(c1 - c0) !== 1) return;
      [tiles[idx], tiles[blank]] = [tiles[blank], tiles[idx]];
      moves++;
      ctxApi.sfx.tap();
      if (Slide15Logic.isSolved(tiles)) {
        done = true;
        const par = MODES[mode].par;
        const score = Math.max(150, 900 - moves * 4);
        const st = moves <= par ? 3 : moves <= par * 1.6 ? 2 : 1;
        ctxApi.onScoreUpdate(score);
        const sv = ctxApi.onGameOver(score, st);
        ctxApi.sfx.win();
        overlayEl = createOverlay('Puzzle Solved!', `Finished in ${moves} moves • Score ${score}.`, st, sv.isNewBest, reset);
        wrap.appendChild(overlayEl);
      }
      render();
    }

    function render() {
      const sz = MODES[mode].size;
      movesEl.textContent = `Moves: ${moves}`;
      board.style.gridTemplateColumns = `repeat(${sz}, minmax(0, 1fr))`;
      board.innerHTML = '';
      tiles.forEach((v, idx) => {
        const rightSpot = v === idx + 1;
        const b = el('button', {
          type: 'button',
          className: 'fg-cm-tile' + (v ? '' : ' fg-s15-empty'),
          style: v ? { background: rightSpot ? '#159968' : '#2573D9', color: '#FFFFFF', fontSize: sz === 3 ? '28px' : '22px', cursor: 'pointer', border: 'none' } : { border: 'none' },
          textContent: v ? String(v) : '',
          onClick: () => tapTile(idx),
        });
        board.appendChild(b);
      });
    }

    function onKey(e) {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      const sz = MODES[mode].size, blank = tiles.indexOf(0), r = Math.floor(blank / sz), c = blank % sz;
      if (e.key === 'ArrowUp' && r < sz - 1) { e.preventDefault(); tapTile(blank + sz); }
      else if (e.key === 'ArrowDown' && r > 0) { e.preventDefault(); tapTile(blank - sz); }
      else if (e.key === 'ArrowLeft' && c < sz - 1) { e.preventDefault(); tapTile(blank + 1); }
      else if (e.key === 'ArrowRight' && c > 0) { e.preventDefault(); tapTile(blank - 1); }
    }
    window.addEventListener('keydown', onKey);
    reset();
    return {
      modes: Object.entries(MODES).map(([id, m]) => ({ id, label: m.label })),
      getMode: () => mode, setMode(m) { if (MODES[m]) { mode = m; reset(); } },
      restart: reset, togglePause: () => false,
      destroy() { window.removeEventListener('keydown', onKey); },
    };
  }

  /* =========================================================================
   * GAME 018: LIGHTS OUT MATRIX (Always-Solvable Logic Grid)
   * ========================================================================= */
  function createLightsOut(container, ctxApi) {
    const MODES = {
      relaxed: { label: '4×4 Relaxed', size: 4 },
      standard: { label: '5×5 Classic', size: 5 },
    };
    let mode = 'relaxed', level = 1, grid = [], moves = 0, score = 0;

    const stage = el('div', { className: 'fg-puzzle-stage' });
    const lvlEl = el('span', { className: 'fg-hud-pill fg-pill-amber', id: 'lo-lvl' });
    const movEl = el('span', { className: 'fg-hud-pill', id: 'lo-moves' });
    const board = el('div', { className: 'fg-lo-board', id: 'lo-board' });
    stage.append(el('div', { className: 'fg-inline-hud' }, [lvlEl, movEl]), board, el('p', { className: 'fg-hud-note', textContent: 'Tap any cell to flip it and its 4 neighbors. Turn ALL golden lights off to clear the level!' }));
    container.appendChild(stage);

    function toggleAt(g, r, c) {
      const sz = g.length;
      [[0,0],[1,0],[-1,0],[0,1],[0,-1]].forEach(([dr, dc]) => {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < sz && nc >= 0 && nc < sz) g[nr][nc] = !g[nr][nc];
      });
    }

    function buildLevel() {
      const sz = MODES[mode].size;
      grid = Array.from({ length: sz }, () => Array(sz).fill(false));
      const taps = Math.min(sz * sz - 2, 3 + level * 2);
      for (let i = 0; i < taps; i++) {
        toggleAt(grid, Math.floor(Math.random() * sz), Math.floor(Math.random() * sz));
      }
      if (grid.every((row) => row.every((x) => !x))) toggleAt(grid, 1, 1);
      moves = 0;
      render();
    }

    function reset() { level = 1; score = 0; ctxApi.onScoreUpdate(0); buildLevel(); }

    function tap(r, c) {
      toggleAt(grid, r, c);
      moves++;
      ctxApi.sfx.tap();
      if (grid.every((row) => row.every((x) => !x))) {
        score += 120 + level * 35;
        level++;
        ctxApi.onScoreUpdate(score);
        ctxApi.onGameOver(score, starsFor(score, [200, 600, 1200]));
        ctxApi.sfx.win();
        buildLevel();
        return;
      }
      render();
    }

    function render() {
      const sz = MODES[mode].size;
      lvlEl.textContent = `Level ${level}`;
      movEl.textContent = `Moves: ${moves}`;
      board.style.gridTemplateColumns = `repeat(${sz}, minmax(0, 1fr))`;
      board.innerHTML = '';
      for (let r = 0; r < sz; r++) for (let c = 0; c < sz; c++) {
        board.appendChild(el('button', {
          type: 'button',
          className: 'fg-lo-cell' + (grid[r][c] ? ' fg-lo-on' : ''),
          'aria-label': `Light row ${r + 1} col ${c + 1} ${grid[r][c] ? 'on' : 'off'}`,
          onClick: () => tap(r, c),
        }));
      }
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
   * GAME 019: SIMON RHYTHM PULSE (Musical Color Memory)
   * ========================================================================= */
  function createRhythmPulse(container, ctxApi) {
    const PADS = [
      { id: 0, label: 'Coral', color: '#E04F44', freq: 261.63 },
      { id: 1, label: 'Cobalt', color: '#2573D9', freq: 329.63 },
      { id: 2, label: 'Jade', color: '#159968', freq: 392.0 },
      { id: 3, label: 'Amber', color: '#E59524', freq: 523.25 },
    ];
    const MODES = {
      relaxed: { label: 'Kids Tempo (Slow)', stepMs: 700 },
      standard: { label: 'Classic Tempo', stepMs: 500 },
      master: { label: 'Virtuoso Fast', stepMs: 340 },
    };
    let mode = 'relaxed', seq = [], idx = 0, playingSeq = false, lit = -1, score = 0, timers = [], status = 'Tap Start Round to watch & listen!';

    const stage = el('div', { className: 'fg-puzzle-stage' });
    const statusEl = el('span', { className: 'fg-hud-pill', id: 'rp-status' });
    const startBtn = el('button', { type: 'button', id: 'rp-start-btn', className: 'fg-btn fg-btn-primary', textContent: 'Start Round', onClick: startFresh });
    const padsEl = el('div', { className: 'fg-rp-grid', id: 'rp-board' });
    stage.append(el('div', { className: 'fg-inline-hud' }, [statusEl, startBtn]), padsEl);
    container.appendChild(stage);

    function clearAll() { timers.forEach(clearTimeout); timers = []; }

    function playNote(padId) {
      lit = padId;
      if (ctxApi.sfx && ctxApi.sfx._tone) ctxApi.sfx._tone(PADS[padId].freq, PADS[padId].freq, 0.22, 'triangle', 0.1);
      render();
      timers.push(setTimeout(() => { lit = -1; render(); }, Math.min(320, MODES[mode].stepMs * 0.6)));
    }

    function playSequence() {
      playingSeq = true;
      idx = 0;
      status = `Watch round ${seq.length}...`;
      render();
      const gap = MODES[mode].stepMs;
      seq.forEach((padId, i) => {
        timers.push(setTimeout(() => playNote(padId), 400 + i * gap));
      });
      timers.push(setTimeout(() => {
        playingSeq = false;
        status = `Your turn! Repeat ${seq.length} note(s).`;
        render();
      }, 450 + seq.length * gap));
    }

    function startFresh() {
      clearAll();
      seq = [Math.floor(Math.random() * 4)];
      score = 0;
      ctxApi.onScoreUpdate(0);
      startBtn.classList.add('fg-hidden');
      playSequence();
    }

    function pressPad(padId) {
      if (playingSeq || seq.length === 0) return;
      playNote(padId);
      if (seq[idx] !== padId) {
        ctxApi.sfx.over();
        const st = starsFor(score, [100, 300, 600]);
        ctxApi.onGameOver(score, st);
        status = `Missed! Final round: ${seq.length - 1} • Score ${score}`;
        seq = [];
        startBtn.textContent = 'Play Again';
        startBtn.classList.remove('fg-hidden');
        render();
        return;
      }
      idx++;
      if (idx === seq.length) {
        score += seq.length * 40;
        ctxApi.onScoreUpdate(score);
        seq.push(Math.floor(Math.random() * 4));
        timers.push(setTimeout(playSequence, 650));
      }
    }

    function render() {
      statusEl.textContent = status;
      padsEl.innerHTML = '';
      PADS.forEach((p) => {
        padsEl.appendChild(el('button', {
          type: 'button',
          className: 'fg-rp-pad' + (lit === p.id ? ' fg-rp-lit' : ''),
          style: { background: p.color },
          textContent: p.label,
          onClick: () => pressPad(p.id),
        }));
      });
    }

    render();
    return {
      modes: Object.entries(MODES).map(([id, m]) => ({ id, label: m.label })),
      getMode: () => mode, setMode(m) { if (MODES[m]) { mode = m; clearAll(); seq = []; status = 'Tap Start Round!'; startBtn.textContent = 'Start Round'; startBtn.classList.remove('fg-hidden'); render(); } },
      restart: startFresh, togglePause: () => false,
      destroy: clearAll,
    };
  }

  /* =========================================================================
   * GAME 020: SPEED MATH SPRINT (All-Ages Mental Math)
   * ========================================================================= */
  function createSpeedMath(container, ctxApi) {
    const MODES = {
      relaxed: { label: 'Kids (+ / − to 20)', ops: ['+', '-'], max: 15, secs: 60 },
      standard: { label: 'Standard (+ / − / ×)', ops: ['+', '-', '×'], max: 20, secs: 60 },
      master: { label: 'Math Pro (+ / − / × / ÷)', ops: ['+', '-', '×', '÷'], max: 30, secs: 45 },
    };
    let mode = 'relaxed', q = null, score = 0, streak = 0, timeLeft = 60, tmr = null, over = false, feedback = '';

    const stage = el('div', { className: 'fg-puzzle-stage' });
    const timeEl = el('span', { className: 'fg-hud-pill', id: 'sm-time' });
    const streakEl = el('span', { className: 'fg-hud-pill fg-pill-amber', id: 'sm-streak' });
    const card = el('div', { className: 'fg-quiz-card' });
    const qEl = el('div', { className: 'fg-math-q', id: 'sm-q' });
    const fbEl = el('p', { className: 'fg-hud-note', id: 'sm-fb' });
    const optsEl = el('div', { className: 'fg-quiz-opts', id: 'sm-opts' });
    card.append(qEl, fbEl, optsEl);
    stage.append(el('div', { className: 'fg-inline-hud' }, [timeEl, streakEl]), card);
    container.appendChild(stage);

    function makeQuestion() {
      const cfg = MODES[mode], op = cfg.ops[Math.floor(Math.random() * cfg.ops.length)];
      let a, b, ans;
      if (op === '+') { a = 2 + Math.floor(Math.random() * cfg.max); b = 2 + Math.floor(Math.random() * cfg.max); ans = a + b; }
      else if (op === '-') { a = 5 + Math.floor(Math.random() * cfg.max); b = 1 + Math.floor(Math.random() * a); ans = a - b; }
      else if (op === '×') { a = 2 + Math.floor(Math.random() * 12); b = 2 + Math.floor(Math.random() * 12); ans = a * b; }
      else { b = 2 + Math.floor(Math.random() * 11); ans = 2 + Math.floor(Math.random() * 12); a = b * ans; }
      const set = new Set([ans]);
      while (set.size < 4) {
        const delta = (Math.floor(Math.random() * 9) - 4) || 1;
        const cand = Math.max(0, ans + delta * (op === '×' ? 2 : 1));
        set.add(cand);
      }
      const choices = Array.from(set).sort(() => Math.random() - 0.5);
      q = { text: `${a} ${op} ${b} = ?`, ans, choices };
    }

    function reset() {
      if (tmr) clearInterval(tmr);
      score = 0; streak = 0; timeLeft = MODES[mode].secs; over = false; feedback = 'Pick the right answer fast! (Keys 1–4)';
      makeQuestion(); ctxApi.onScoreUpdate(0); render();
      tmr = setInterval(() => {
        timeLeft--;
        if (timeLeft <= 0) {
          clearInterval(tmr); tmr = null; over = true;
          const st = starsFor(score, [120, 320, 600]);
          ctxApi.onGameOver(score, st);
          ctxApi.sfx.win();
          feedback = `Time up! Final score: ${score}. Press Restart to go again!`;
        }
        render();
      }, 1000);
    }

    function answer(val) {
      if (over || !q) return;
      if (val === q.ans) {
        streak++;
        score += 20 + Math.min(30, streak * 4);
        feedback = `Correct! +${20 + Math.min(30, streak * 4)} pts`;
        ctxApi.sfx.pop();
      } else {
        streak = 0;
        feedback = `Oops — ${q.text.replace('?', String(q.ans))}`;
        ctxApi.sfx.over();
      }
      ctxApi.onScoreUpdate(score);
      makeQuestion();
      render();
    }

    function render() {
      timeEl.textContent = `Time: ${timeLeft}s`;
      streakEl.textContent = `Streak: ×${streak}`;
      qEl.textContent = over ? 'Sprint Complete!' : q.text;
      fbEl.textContent = feedback;
      optsEl.innerHTML = '';
      if (!over && q) {
        q.choices.forEach((val, idx) => {
          optsEl.appendChild(el('button', {
            type: 'button', className: 'fg-btn fg-btn-secondary fg-quiz-btn',
            textContent: `${idx + 1}.  ${val}`,
            onClick: () => answer(val),
          }));
        });
      }
    }

    function onKey(e) {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      if (['1','2','3','4'].includes(e.key) && q && !over) answer(q.choices[Number(e.key) - 1]);
    }
    window.addEventListener('keydown', onKey);
    reset();
    return {
      modes: Object.entries(MODES).map(([id, m]) => ({ id, label: m.label })),
      getMode: () => mode, setMode(m) { if (MODES[m]) { mode = m; reset(); } },
      restart: reset, togglePause: () => false,
      destroy() { if (tmr) clearInterval(tmr); window.removeEventListener('keydown', onKey); },
    };
  }

  const exported = { MinesweeperLogic, Slide15Logic, createMinesweeper, createSlideFifteen, createLightsOut, createRhythmPulse, createSpeedMath };
  if (typeof module === 'object' && module.exports) module.exports = exported;
  root.FunGamesWave4 = exported;
})(typeof globalThis !== 'undefined' ? globalThis : this);
