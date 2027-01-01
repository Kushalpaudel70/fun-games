/* Fun Games — Wave 2 Playable Games (#006–#010: Classics & Kids)
 * 006. Memory Match Safari (memory-safari)
 * 007. Sudoku Zen Master (sudoku-zen)
 * 008. Word Hunt Arena (word-hunt)
 * 009. Classic Snake Deluxe (snake-deluxe)
 * 010. Royal Checkers Club (royal-checkers)
 */
(function (root) {
  'use strict';

  function el(tag, attrs, children) {
    const n = document.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (k === 'className') n.className = v;
        else if (k === 'textContent') n.textContent = v;
        else if (k === 'innerHTML') n.innerHTML = v;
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

  function starsFor(sc, th) {
    return sc >= th[2] ? 3 : sc >= th[1] ? 2 : sc >= th[0] ? 1 : 0;
  }

  function createOverlay(title, summary, stars, isNewBest, onRestart) {
    const ov = el('div', { className: 'fg-overlay', role: 'dialog', 'aria-label': title });
    ov.appendChild(el('div', { className: 'fg-overlay-card' }, [
      el('div', { className: 'fg-overlay-stars', textContent: '★'.repeat(stars) + '☆'.repeat(Math.max(0, 3 - stars)) }),
      el('h3', { className: 'fg-overlay-title', textContent: title }),
      isNewBest ? el('div', { className: 'fg-new-best', textContent: 'New Personal Best!' }) : null,
      el('p', { className: 'fg-overlay-summary', textContent: summary }),
      el('button', {
        type: 'button',
        className: 'fg-btn fg-btn-primary',
        textContent: 'Play Again',
        onClick: () => { ov.remove(); onRestart(); },
      }),
    ]));
    return ov;
  }

  function roundedRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function setupHiDPI(canvas, w, h) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return ctx;
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  /* =========================================================================
   * GAME 006: MEMORY MATCH SAFARI
   * ========================================================================= */
  function createMemorySafari(container, ctxApi) {
    const DECK = [
      { id: 'lion', icon: '🦁', name: 'Lion', bg: '#E59524' },
      { id: 'elephant', icon: '🐘', name: 'Elephant', bg: '#2573D9' },
      { id: 'panda', icon: '🐼', name: 'Panda', bg: '#159968' },
      { id: 'fox', icon: '🦊', name: 'Fox', bg: '#D96B27' },
      { id: 'tiger', icon: '🐯', name: 'Tiger', bg: '#E04F44' },
      { id: 'giraffe', icon: '🦒', name: 'Giraffe', bg: '#C68B2C' },
      { id: 'zebra', icon: '🦓', name: 'Zebra', bg: '#3B556E' },
      { id: 'monkey', icon: '🐒', name: 'Monkey', bg: '#A65D2E' },
      { id: 'koala', icon: '🐨', name: 'Koala', bg: '#4E7D96' },
      { id: 'owl', icon: '🦉', name: 'Owl', bg: '#7E5734' },
      { id: 'whale', icon: '🐋', name: 'Whale', bg: '#1C78C0' },
      { id: 'turtle', icon: '🐢', name: 'Turtle', bg: '#199A6B' },
    ];
    const MODES = {
      relaxed: { label: 'Kids 4×3 (6 Pairs)', cols: 4, pairs: 6, par: 10 },
      standard: { label: 'Family 4×4 (8 Pairs)', cols: 4, pairs: 8, par: 15 },
      master: { label: 'Safari Master 6×4 (12 Pairs)', cols: 6, pairs: 12, par: 24 },
    };

    let mode = 'relaxed';
    let cards = [];
    let flipped = [];
    let matched = new Set();
    let moves = 0;
    let streak = 0;
    let score = 0;
    let locked = false;
    let timer = null;
    let overlayEl = null;

    const stage = el('div', { className: 'fg-puzzle-stage' });
    const movesEl = el('span', { className: 'fg-hud-pill', id: 'ms-moves' });
    const pairsEl = el('span', { className: 'fg-hud-pill fg-pill-jade', id: 'ms-pairs' });
    const streakEl = el('span', { className: 'fg-hud-pill', id: 'ms-streak' });
    const wrap = el('div', { className: 'fg-mem-wrap' });
    const board = el('div', { className: 'fg-mem-grid', id: 'ms-board' });
    wrap.appendChild(board);
    stage.append(el('div', { className: 'fg-inline-hud' }, [movesEl, pairsEl, streakEl]), wrap);
    container.appendChild(stage);

    function reset() {
      if (timer) { clearTimeout(timer); timer = null; }
      if (overlayEl) { overlayEl.remove(); overlayEl = null; }
      const cfg = MODES[mode];
      const chosen = shuffle(DECK).slice(0, cfg.pairs);
      cards = shuffle(chosen.concat(chosen)).map((c, idx) => Object.assign({ uid: idx }, c));
      flipped = [];
      matched = new Set();
      moves = 0;
      streak = 0;
      score = 0;
      locked = false;
      ctxApi.onScoreUpdate(0);
      render();
    }

    function pick(idx) {
      if (locked || matched.has(idx) || flipped.includes(idx)) return;
      flipped.push(idx);
      ctxApi.sfx.tap();
      render();

      if (flipped.length === 2) {
        moves += 1;
        const [a, b] = flipped;
        if (cards[a].id === cards[b].id) {
          matched.add(a);
          matched.add(b);
          streak += 1;
          score += 100 + streak * 25;
          flipped = [];
          ctxApi.sfx.clear(streak);
          ctxApi.onScoreUpdate(score);
          render();
          if (matched.size === cards.length) {
            const cfg = MODES[mode];
            const efficiencyBonus = Math.max(0, (cfg.par * 2 - moves) * 20);
            score += efficiencyBonus;
            ctxApi.onScoreUpdate(score);
            const stars = moves <= cfg.par + 3 ? 3 : moves <= cfg.par + 8 ? 2 : 1;
            const sv = ctxApi.onGameOver(score, stars);
            ctxApi.sfx.win();
            overlayEl = createOverlay('Safari Cleared!', `Finished in ${moves} moves • Score ${score}.`, stars, sv.isNewBest, reset);
            wrap.appendChild(overlayEl);
          }
        } else {
          streak = 0;
          locked = true;
          timer = setTimeout(() => {
            flipped = [];
            locked = false;
            render();
          }, 720);
        }
      }
    }

    function render() {
      const cfg = MODES[mode];
      movesEl.textContent = `Moves: ${moves}`;
      pairsEl.textContent = `Pairs: ${matched.size / 2} / ${cfg.pairs}`;
      streakEl.textContent = streak > 1 ? `Streak ×${streak}!` : 'Match 2 cards';
      streakEl.className = streak > 1 ? 'fg-hud-pill fg-pill-amber' : 'fg-hud-pill';

      board.style.gridTemplateColumns = `repeat(${cfg.cols}, minmax(0, 1fr))`;
      board.innerHTML = '';
      cards.forEach((c, idx) => {
        const open = matched.has(idx) || flipped.includes(idx);
        const btn = el('button', {
          type: 'button',
          className: 'fg-mem-card' + (open ? ' fg-mem-open' : '') + (matched.has(idx) ? ' fg-mem-matched' : ''),
          'aria-label': open ? c.name : `Hidden card ${idx + 1}`,
          onClick: () => pick(idx),
        });
        if (open) {
          btn.style.background = c.bg;
          btn.append(
            el('span', { className: 'fg-mem-emoji', textContent: c.icon }),
            el('span', { className: 'fg-mem-label', textContent: c.name })
          );
        } else {
          btn.appendChild(el('span', { className: 'fg-mem-back', textContent: '?' }));
        }
        board.appendChild(btn);
      });
    }

    reset();
    return {
      modes: Object.entries(MODES).map(([id, m]) => ({ id, label: m.label })),
      getMode: () => mode,
      setMode(m) { if (MODES[m]) { mode = m; reset(); } },
      restart: reset,
      togglePause: () => false,
      destroy() { if (timer) clearTimeout(timer); },
    };
  }

  /* =========================================================================
   * GAME 007: SUDOKU ZEN MASTER (6x6 Kids & 9x9 Classic with Generator + Hints)
   * ========================================================================= */
  const SudokuGenerator = {
    generate(size, blanks) {
      const boxR = size === 6 ? 2 : 3;
      const boxC = 3;
      const grid = Array.from({ length: size }, () => Array(size).fill(0));
      const nums = Array.from({ length: size }, (_, i) => i + 1);

      function isSafe(r, c, v) {
        for (let i = 0; i < size; i++) {
          if (grid[r][i] === v || grid[i][c] === v) return false;
        }
        const sr = Math.floor(r / boxR) * boxR;
        const sc = Math.floor(c / boxC) * boxC;
        for (let rr = sr; rr < sr + boxR; rr++) {
          for (let cc = sc; cc < sc + boxC; cc++) {
            if (grid[rr][cc] === v) return false;
          }
        }
        return true;
      }

      function solve(pos) {
        if (pos === size * size) return true;
        const r = Math.floor(pos / size);
        const c = pos % size;
        const order = shuffle(nums);
        for (const v of order) {
          if (isSafe(r, c, v)) {
            grid[r][c] = v;
            if (solve(pos + 1)) return true;
            grid[r][c] = 0;
          }
        }
        return false;
      }
      solve(0);
      const solution = grid.map((r) => r.slice());
      const puzzle = grid.map((r) => r.slice());
      const coords = shuffle(Array.from({ length: size * size }, (_, i) => [Math.floor(i / size), i % size]));
      for (let i = 0; i < Math.min(blanks, coords.length); i++) {
        const [r, c] = coords[i];
        puzzle[r][c] = 0;
      }
      return { puzzle, solution, size, boxR, boxC };
    },
  };

  function createSudokuZen(container, ctxApi) {
    const MODES = {
      relaxed: { label: '6×6 Kids & Relaxed', size: 6, blanks: 14, hints: 5 },
      standard: { label: '9×9 Classic', size: 9, blanks: 36, hints: 3 },
      master: { label: '9×9 Master', size: 9, blanks: 48, hints: 1 },
    };

    let mode = 'relaxed';
    let data = null;
    let board = [];
    let fixed = [];
    let notes = [];
    let noteMode = false;
    let sel = { r: 0, c: 0 };
    let hintsLeft = 5;
    let mistakes = 0;
    let score = 0;
    let done = false;
    let overlayEl = null;

    const stage = el('div', { className: 'fg-puzzle-stage' });
    const mistakeEl = el('span', { className: 'fg-hud-pill', id: 'sz-mistakes' });
    const noteBtn = el('button', {
      type: 'button', id: 'sz-note-btn', className: 'fg-btn fg-btn-secondary',
      onClick: () => { noteMode = !noteMode; ctxApi.sfx.tap(); render(); },
    });
    const hintBtn = el('button', {
      type: 'button', id: 'sz-hint-btn', className: 'fg-btn fg-btn-secondary',
      onClick: useHint,
    });
    const wrap = el('div', { className: 'fg-sdk-wrap' });
    const gridEl = el('div', { className: 'fg-sdk-grid', id: 'sz-board' });
    wrap.appendChild(gridEl);
    const padEl = el('div', { className: 'fg-sdk-pad', id: 'sz-pad' });
    stage.append(el('div', { className: 'fg-inline-hud' }, [mistakeEl, noteBtn, hintBtn]), wrap, padEl);
    container.appendChild(stage);

    function reset() {
      if (overlayEl) { overlayEl.remove(); overlayEl = null; }
      const cfg = MODES[mode];
      data = SudokuGenerator.generate(cfg.size, cfg.blanks);
      board = data.puzzle.map((r) => r.slice());
      fixed = data.puzzle.map((r) => r.map((v) => v !== 0));
      notes = Array.from({ length: cfg.size }, () => Array.from({ length: cfg.size }, () => new Set()));
      noteMode = false;
      hintsLeft = cfg.hints;
      mistakes = 0;
      score = 0;
      done = false;
      sel = { r: 0, c: 0 };
      outer: for (let r = 0; r < cfg.size; r++) {
        for (let c = 0; c < cfg.size; c++) {
          if (!fixed[r][c]) { sel = { r, c }; break outer; }
        }
      }
      ctxApi.onScoreUpdate(0);
      render();
    }

    function useHint() {
      if (done || hintsLeft <= 0) return;
      const { r, c } = sel;
      if (fixed[r][c] || board[r][c] === data.solution[r][c]) {
        for (let rr = 0; rr < data.size; rr++) {
          for (let cc = 0; cc < data.size; cc++) {
            if (board[rr][cc] !== data.solution[rr][cc]) {
              sel = { r: rr, c: cc };
              break;
            }
          }
        }
      }
      hintsLeft -= 1;
      board[sel.r][sel.c] = data.solution[sel.r][sel.c];
      notes[sel.r][sel.c].clear();
      ctxApi.sfx.powerup();
      checkWin();
      render();
    }

    function inputVal(val) {
      if (done || fixed[sel.r][sel.c]) return;
      if (val === 0) {
        board[sel.r][sel.c] = 0;
        notes[sel.r][sel.c].clear();
        ctxApi.sfx.tap();
        render();
        return;
      }
      if (noteMode) {
        if (notes[sel.r][sel.c].has(val)) notes[sel.r][sel.c].delete(val);
        else notes[sel.r][sel.c].add(val);
        ctxApi.sfx.tap();
        render();
        return;
      }
      board[sel.r][sel.c] = val;
      notes[sel.r][sel.c].clear();
      if (val === data.solution[sel.r][sel.c]) {
        score += mode === 'master' ? 45 : mode === 'standard' ? 30 : 20;
        ctxApi.sfx.pop();
      } else {
        mistakes += 1;
        ctxApi.sfx.over();
      }
      ctxApi.onScoreUpdate(score);
      checkWin();
      render();
    }

    function checkWin() {
      for (let r = 0; r < data.size; r++) {
        for (let c = 0; c < data.size; c++) {
          if (board[r][c] !== data.solution[r][c]) return;
        }
      }
      done = true;
      score += Math.max(100, 400 - mistakes * 40);
      ctxApi.onScoreUpdate(score);
      const stars = mistakes <= 1 ? 3 : mistakes <= 4 ? 2 : 1;
      const sv = ctxApi.onGameOver(score, stars);
      ctxApi.sfx.win();
      overlayEl = createOverlay('Sudoku Solved!', `Score ${score} • ${mistakes} mistake(s).`, stars, sv.isNewBest, reset);
      wrap.appendChild(overlayEl);
    }

    function render() {
      const sz = data.size;
      mistakeEl.textContent = `Mistakes: ${mistakes}`;
      noteBtn.textContent = noteMode ? 'Pencil: ON' : 'Pencil: Off';
      noteBtn.className = noteMode ? 'fg-btn fg-btn-jade' : 'fg-btn fg-btn-secondary';
      hintBtn.textContent = `Hint (${hintsLeft})`;
      hintBtn.disabled = hintsLeft <= 0 || done;

      gridEl.style.gridTemplateColumns = `repeat(${sz}, minmax(0, 1fr))`;
      gridEl.innerHTML = '';
      for (let r = 0; r < sz; r++) {
        for (let c = 0; c < sz; c++) {
          const v = board[r][c];
          const isSel = sel.r === r && sel.c === c;
          const isWrong = v !== 0 && v !== data.solution[r][c];
          const isSame = !isSel && board[sel.r][sel.c] !== 0 && v === board[sel.r][sel.c];
          const cell = el('button', {
            type: 'button',
            className:
              'fg-sdk-cell' +
              (fixed[r][c] ? ' fg-sdk-fixed' : '') +
              (isSel ? ' fg-sdk-sel' : isSame ? ' fg-sdk-same' : '') +
              (isWrong ? ' fg-sdk-wrong' : ''),
            onClick: () => { sel = { r, c }; render(); },
          });
          if ((c + 1) % data.boxC === 0 && c < sz - 1) cell.style.borderRight = '2px solid #2573D9';
          if ((r + 1) % data.boxR === 0 && r < sz - 1) cell.style.borderBottom = '2px solid #2573D9';
          if (v !== 0) {
            cell.textContent = String(v);
          } else if (notes[r][c].size > 0) {
            cell.classList.add('fg-sdk-notes');
            cell.textContent = Array.from(notes[r][c]).sort((a, b) => a - b).join(' ');
          }
          gridEl.appendChild(cell);
        }
      }

      padEl.innerHTML = '';
      for (let n = 1; n <= sz; n++) {
        padEl.appendChild(el('button', {
          type: 'button', className: 'fg-btn fg-btn-secondary fg-sdk-num',
          textContent: String(n), onClick: () => inputVal(n),
        }));
      }
      padEl.appendChild(el('button', {
        type: 'button', className: 'fg-btn fg-btn-secondary fg-sdk-num',
        textContent: '⌫', 'aria-label': 'Erase', onClick: () => inputVal(0),
      }));
    }

    function onKey(e) {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      if (e.key >= '1' && e.key <= String(data.size)) inputVal(Number(e.key));
      else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') inputVal(0);
      else if (e.key === 'ArrowUp') { e.preventDefault(); sel.r = (sel.r + data.size - 1) % data.size; render(); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); sel.r = (sel.r + 1) % data.size; render(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); sel.c = (sel.c + data.size - 1) % data.size; render(); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); sel.c = (sel.c + 1) % data.size; render(); }
    }

    window.addEventListener('keydown', onKey);
    reset();
    return {
      modes: Object.entries(MODES).map(([id, m]) => ({ id, label: m.label })),
      getMode: () => mode,
      setMode(m) { if (MODES[m]) { mode = m; reset(); } },
      restart: reset,
      togglePause: () => false,
      destroy() { window.removeEventListener('keydown', onKey); },
    };
  }

  /* =========================================================================
   * GAME 008: WORD HUNT ARENA (5-Letter Word Puzzle)
   * ========================================================================= */
  function createWordHunt(container, ctxApi) {
    const WORDS = [
      'APPLE','BRAIN','CROWN','DREAM','EARTH','FLAME','GRAPE','HEART','ISLAND'.slice(0,5),'LIGHT',
      'MAGIC','MOUNT','MUSIC','NOBLE','OCEAN','PEACE','PLANT','PRIDE','QUEST','RIVER',
      'ROYAL','SHINE','SMILE','SOLAR','SPARK','STORM','SUGAR','SUNNY','SWEET','TIGER',
      'TOWER','TRAIL','TRAIN','TRUST','UNITY','VALOR','VIVID','WATER','WHALE','WORLD',
      'AMBER','BEACH','BLOOM','BRAVE','BREAD','BRICK','CHARM','CHESS','CLEAN','CLEAR',
      'CLIMB','CLOUD','CORAL','CRAFT','CRISP','DANCE','EAGLE','FAITH','FEAST','FIELD',
      'FLINT','FLORA','FOCUS','FORCE','FRESH','FRONT','FRUIT','GIANT','GLIDE','GLOBE',
      'GLORY','GRACE','GRAIN','GRAND','GREEN','GROVE','GUARD','GUIDE','HAPPY','HAVEN',
      'HONEY','HOUSE','HUMAN','IDEAL','IMAGE','IVORY','JEWEL','JOLLY','JUICE','KNIFE',
      'LAUGH','LAYER','LEARN','LEMON','LEVEL','LOTUS','LOYAL','LUCKY','LUNAR','MANGO',
      'MAPLE','MARCH','MATCH','MEDAL','MELON','MERCY','MIGHT','MIRTH','MODEL','MONEY',
      'MONTH','MORAL','MOTOR','NERVE','NIGHT','NORTH','NOVEL','NURSE','OLIVE','OPERA',
      'ORBIT','ORDER','ORGAN','OTTER','OZONE','PAINT','PANDA','PANEL','PAPER','PARTY',
      'PASTA','PATCH','PEACH','PEARL','PEDAL','PENNY','PETAL','PHASE','PHONE','PHOTO',
      'PIANO','PILOT','PIZZA','PLACE','PLAIN','PLANE','PLATE','PLAZA','PLUME','POINT',
      'POLAR','POWER','PRESS','PRICE','PRIME','PRINT','PRISM','PRIZE','PROOF','PROUD',
      'PULSE','PUPIL','QUART','QUEEN','QUICK','QUIET','QUILL','QUILT','RADAR','RADIO',
      'RAISE','RALLY','RANCH','RANGE','RAPID','RATIO','REACH','REACT','READY','REALM',
    ].filter((w) => w.length === 5);

    const MODES = {
      relaxed: { label: 'Kids & Relaxed (7 Tries + Hint)', maxRows: 7, hints: 2 },
      standard: { label: 'Classic (6 Tries)', maxRows: 6, hints: 1 },
      master: { label: 'Master (5 Tries)', maxRows: 5, hints: 0 },
    };

    let mode = 'relaxed';
    let target = 'CROWN';
    let rows = [];
    let current = '';
    let keyStates = {};
    let streak = 0;
    let score = 0;
    let hintsLeft = 2;
    let roundDone = false;
    let msg = '';

    const stage = el('div', { className: 'fg-puzzle-stage' });
    const streakEl = el('span', { className: 'fg-hud-pill fg-pill-amber', id: 'wh-streak' });
    const hintBtn = el('button', { type: 'button', id: 'wh-hint-btn', className: 'fg-btn fg-btn-secondary', onClick: revealHint });
    const nextBtn = el('button', { type: 'button', id: 'wh-next-btn', className: 'fg-btn fg-btn-jade fg-hidden', textContent: 'Next Word →', onClick: nextWord });
    const msgEl = el('p', { className: 'fg-hud-note', id: 'wh-msg' });
    const boardEl = el('div', { className: 'fg-wh-board', id: 'wh-board' });
    const kbdEl = el('div', { className: 'fg-wh-kbd', id: 'wh-kbd' });
    stage.append(el('div', { className: 'fg-inline-hud' }, [streakEl, hintBtn, nextBtn]), msgEl, boardEl, kbdEl);
    container.appendChild(stage);

    function scoreGuess(guess, ans) {
      const res = Array(5).fill('miss');
      const rem = {};
      for (let i = 0; i < 5; i++) {
        if (guess[i] === ans[i]) res[i] = 'hit';
        else rem[ans[i]] = (rem[ans[i]] || 0) + 1;
      }
      for (let i = 0; i < 5; i++) {
        if (res[i] === 'hit') continue;
        if (rem[guess[i]] > 0) {
          res[i] = 'near';
          rem[guess[i]] -= 1;
        }
      }
      return res;
    }

    function nextWord() {
      target = WORDS[Math.floor(Math.random() * WORDS.length)];
      rows = [];
      current = '';
      keyStates = {};
      hintsLeft = MODES[mode].hints;
      roundDone = false;
      msg = 'Guess the 5-letter English word!';
      nextBtn.classList.add('fg-hidden');
      render();
    }

    function reset() {
      streak = 0;
      score = 0;
      ctxApi.onScoreUpdate(0);
      nextWord();
    }

    function revealHint() {
      if (roundDone || hintsLeft <= 0) return;
      hintsLeft -= 1;
      const unguessedIdx = [];
      for (let i = 0; i < 5; i++) {
        const solvedPos = rows.some((r) => r.eval[i] === 'hit');
        if (!solvedPos) unguessedIdx.push(i);
      }
      const pos = unguessedIdx.length ? unguessedIdx[0] : 0;
      msg = `Hint: Letter #${pos + 1} is "${target[pos]}"`;
      ctxApi.sfx.powerup();
      render();
    }

    function submitGuess() {
      if (roundDone) return;
      if (current.length !== 5) {
        msg = 'Enter all 5 letters first.';
        render();
        return;
      }
      const ev = scoreGuess(current, target);
      rows.push({ word: current, eval: ev });
      const prio = { hit: 3, near: 2, miss: 1 };
      for (let i = 0; i < 5; i++) {
        const ch = current[i];
        if (!keyStates[ch] || prio[ev[i]] > prio[keyStates[ch]]) keyStates[ch] = ev[i];
      }
      const guessWord = current;
      current = '';

      if (guessWord === target) {
        roundDone = true;
        streak += 1;
        const pts = (MODES[mode].maxRows - rows.length + 1) * 50 + streak * 30;
        score += pts;
        ctxApi.onScoreUpdate(score);
        ctxApi.onGameOver(score, starsFor(score, [120, 350, 700]));
        ctxApi.sfx.win();
        msg = `Brilliant! "${target}" solved (+${pts} pts)!`;
        nextBtn.classList.remove('fg-hidden');
      } else if (rows.length >= MODES[mode].maxRows) {
        roundDone = true;
        streak = 0;
        ctxApi.sfx.over();
        msg = `The word was "${target}". Tap Next Word to keep playing!`;
        nextBtn.classList.remove('fg-hidden');
      } else {
        ctxApi.sfx.pop();
        msg = `${MODES[mode].maxRows - rows.length} tries left.`;
      }
      render();
    }

    function pressChar(ch) {
      if (roundDone) return;
      if (ch === 'ENTER') { submitGuess(); return; }
      if (ch === 'DEL') { current = current.slice(0, -1); ctxApi.sfx.tap(); render(); return; }
      if (/^[A-Z]$/.test(ch) && current.length < 5) {
        current += ch;
        ctxApi.sfx.tap();
        render();
      }
    }

    function render() {
      streakEl.textContent = `Streak: ${streak} • Score: ${score}`;
      hintBtn.textContent = `Hint (${hintsLeft})`;
      hintBtn.disabled = hintsLeft <= 0 || roundDone;
      msgEl.textContent = msg;

      const maxR = MODES[mode].maxRows;
      boardEl.innerHTML = '';
      for (let r = 0; r < maxR; r++) {
        const rowDiv = el('div', { className: 'fg-wh-row' });
        const submitted = rows[r];
        for (let c = 0; c < 5; c++) {
          const ch = submitted ? submitted.word[c] : (r === rows.length ? (current[c] || '') : '');
          const st = submitted ? ` fg-wh-${submitted.eval[c]}` : (ch ? ' fg-wh-typed' : '');
          rowDiv.appendChild(el('div', { className: 'fg-wh-cell' + st, textContent: ch }));
        }
        boardEl.appendChild(rowDiv);
      }

      const layout = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
      kbdEl.innerHTML = '';
      layout.forEach((line, li) => {
        const row = el('div', { className: 'fg-wh-krow' });
        if (li === 2) row.appendChild(el('button', { type: 'button', className: 'fg-wh-key fg-wh-wide', textContent: 'ENTER', onClick: () => pressChar('ENTER') }));
        for (const ch of line) {
          const st = keyStates[ch] ? ` fg-wh-${keyStates[ch]}` : '';
          row.appendChild(el('button', { type: 'button', className: 'fg-wh-key' + st, textContent: ch, onClick: () => pressChar(ch) }));
        }
        if (li === 2) row.appendChild(el('button', { type: 'button', className: 'fg-wh-key fg-wh-wide', textContent: '⌫', onClick: () => pressChar('DEL') }));
        kbdEl.appendChild(row);
      });
    }

    function onKey(e) {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      if (e.key === 'Enter') { e.preventDefault(); pressChar('ENTER'); }
      else if (e.key === 'Backspace') { e.preventDefault(); pressChar('DEL'); }
      else if (/^[a-zA-Z]$/.test(e.key)) pressChar(e.key.toUpperCase());
    }
    window.addEventListener('keydown', onKey);
    reset();
    return {
      modes: Object.entries(MODES).map(([id, m]) => ({ id, label: m.label })),
      getMode: () => mode,
      setMode(m) { if (MODES[m]) { mode = m; reset(); } },
      restart: reset,
      togglePause: () => false,
      destroy() { window.removeEventListener('keydown', onKey); },
    };
  }

  /* =========================================================================
   * GAME 009: CLASSIC SNAKE DELUXE (Smooth Canvas • Wrap/Wall Modes)
   * ========================================================================= */
  function createSnakeDeluxe(container, ctxApi) {
    const GRID = 20;
    const SIZE = 440;
    const CELL = SIZE / GRID;
    const MODES = {
      relaxed: { label: 'Kids & Relaxed (Wrap Walls)', stepMs: 145, wrap: true },
      standard: { label: 'Classic Arcade', stepMs: 108, wrap: false },
      master: { label: 'Turbo Pro', stepMs: 78, wrap: false },
    };

    let mode = 'relaxed';
    let snake = [];
    let dir = { x: 1, y: 0 };
    let nextDir = { x: 1, y: 0 };
    let food = { x: 14, y: 10 };
    let bonus = null;
    let score = 0;
    let over = false;
    let timer = null;
    let overlayEl = null;

    const stage = el('div', { className: 'fg-canvas-stage' });
    const wrap = el('div', { className: 'fg-canvas-wrap' });
    const canvas = el('canvas', { id: 'canvas-snake-deluxe', className: 'fg-canvas', style: { maxWidth: '440px', aspectRatio: '1 / 1', touchAction: 'none' } });
    wrap.appendChild(canvas);
    const dpad = el('div', { className: 'fg-dpad' }, [
      el('div'), el('button', { type: 'button', className: 'fg-btn fg-btn-secondary fg-dpad-btn', textContent: '▲', onClick: () => setDir(0, -1) }), el('div'),
      el('button', { type: 'button', className: 'fg-btn fg-btn-secondary fg-dpad-btn', textContent: '◀', onClick: () => setDir(-1, 0) }),
      el('button', { type: 'button', className: 'fg-btn fg-btn-secondary fg-dpad-btn', textContent: '▼', onClick: () => setDir(0, 1) }),
      el('button', { type: 'button', className: 'fg-btn fg-btn-secondary fg-dpad-btn', textContent: '▶', onClick: () => setDir(1, 0) }),
    ]);
    stage.append(wrap, dpad);
    container.appendChild(stage);
    const ctx = setupHiDPI(canvas, SIZE, SIZE);

    function spawnFood() {
      const occ = new Set(snake.map((s) => `${s.x},${s.y}`));
      const free = [];
      for (let y = 0; y < GRID; y++) for (let x = 0; x < GRID; x++) if (!occ.has(`${x},${y}`)) free.push({ x, y });
      return free.length ? free[Math.floor(Math.random() * free.length)] : { x: 0, y: 0 };
    }

    function setDir(x, y) {
      if (dir.x === -x && dir.y === -y) return;
      nextDir = { x, y };
    }

    function reset() {
      if (timer) clearInterval(timer);
      if (overlayEl) { overlayEl.remove(); overlayEl = null; }
      snake = [{ x: 9, y: 10 }, { x: 8, y: 10 }, { x: 7, y: 10 }];
      dir = { x: 1, y: 0 };
      nextDir = { x: 1, y: 0 };
      food = spawnFood();
      bonus = null;
      score = 0;
      over = false;
      ctxApi.onScoreUpdate(0);
      draw();
      timer = setInterval(tick, MODES[mode].stepMs);
    }

    function tick() {
      if (over) return;
      dir = nextDir;
      let nx = snake[0].x + dir.x;
      let ny = snake[0].y + dir.y;
      if (MODES[mode].wrap) {
        nx = (nx + GRID) % GRID;
        ny = (ny + GRID) % GRID;
      } else if (nx < 0 || nx >= GRID || ny < 0 || ny >= GRID) {
        return endGame();
      }
      if (snake.some((s) => s.x === nx && s.y === ny)) return endGame();

      snake.unshift({ x: nx, y: ny });
      if (nx === food.x && ny === food.y) {
        score += 10;
        ctxApi.sfx.pop();
        food = spawnFood();
        if (!bonus && score % 50 === 0) {
          const pos = spawnFood();
          bonus = { x: pos.x, y: pos.y, ttl: 45 };
        }
        ctxApi.onScoreUpdate(score);
      } else if (bonus && nx === bonus.x && ny === bonus.y) {
        score += 35;
        bonus = null;
        ctxApi.sfx.powerup();
        ctxApi.onScoreUpdate(score);
      } else {
        snake.pop();
      }
      if (bonus) {
        bonus.ttl -= 1;
        if (bonus.ttl <= 0) bonus = null;
      }
      draw();
    }

    function endGame() {
      over = true;
      if (timer) clearInterval(timer);
      const st = starsFor(score, [40, 120, 250]);
      const sv = ctxApi.onGameOver(score, st);
      ctxApi.sfx.over();
      overlayEl = createOverlay('Snake Run Complete!', `Length ${snake.length} • Score ${score}.`, st, sv.isNewBest, reset);
      wrap.appendChild(overlayEl);
    }

    function draw() {
      for (let y = 0; y < GRID; y++) {
        for (let x = 0; x < GRID; x++) {
          ctx.fillStyle = (x + y) % 2 === 0 ? '#182534' : '#1D2C3D';
          ctx.fillRect(x * CELL, y * CELL, CELL, CELL);
        }
      }
      // Apple
      ctx.fillStyle = '#E04F44';
      ctx.beginPath();
      ctx.arc(food.x * CELL + CELL / 2, food.y * CELL + CELL / 2, CELL * 0.38, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#25E2A0';
      ctx.fillRect(food.x * CELL + CELL / 2 - 1, food.y * CELL + 3, 4, 5);

      if (bonus) {
        ctx.fillStyle = '#F7C948';
        ctx.beginPath();
        ctx.arc(bonus.x * CELL + CELL / 2, bonus.y * CELL + CELL / 2, CELL * 0.42, 0, Math.PI * 2);
        ctx.fill();
      }

      snake.forEach((s, i) => {
        ctx.fillStyle = i === 0 ? '#23C483' : '#159968';
        roundedRect(ctx, s.x * CELL + 2, s.y * CELL + 2, CELL - 4, CELL - 4, 6);
        ctx.fill();
        if (i === 0) {
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(s.x * CELL + CELL * 0.35, s.y * CELL + CELL * 0.38, 2.6, 0, Math.PI * 2);
          ctx.arc(s.x * CELL + CELL * 0.65, s.y * CELL + CELL * 0.38, 2.6, 0, Math.PI * 2);
          ctx.fill();
        }
      });
    }

    let sw = null;
    canvas.addEventListener('pointerdown', (e) => { sw = { x: e.clientX, y: e.clientY }; });
    canvas.addEventListener('pointerup', (e) => {
      if (!sw) return;
      const dx = e.clientX - sw.x, dy = e.clientY - sw.y;
      sw = null;
      if (Math.abs(dx) < 20 && Math.abs(dy) < 20) return;
      if (Math.abs(dx) > Math.abs(dy)) setDir(dx > 0 ? 1 : -1, 0);
      else setDir(0, dy > 0 ? 1 : -1);
    });
    function onKey(e) {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      if (e.code === 'ArrowUp' || e.code === 'KeyW') { e.preventDefault(); setDir(0, -1); }
      else if (e.code === 'ArrowDown' || e.code === 'KeyS') { e.preventDefault(); setDir(0, 1); }
      else if (e.code === 'ArrowLeft' || e.code === 'KeyA') { e.preventDefault(); setDir(-1, 0); }
      else if (e.code === 'ArrowRight' || e.code === 'KeyD') { e.preventDefault(); setDir(1, 0); }
    }
    window.addEventListener('keydown', onKey);
    reset();
    return {
      modes: Object.entries(MODES).map(([id, m]) => ({ id, label: m.label })),
      getMode: () => mode,
      setMode(m) { if (MODES[m]) { mode = m; reset(); } },
      restart: reset,
      togglePause: () => false,
      destroy() { if (timer) clearInterval(timer); window.removeEventListener('keydown', onKey); },
    };
  }

  /* =========================================================================
   * GAME 010: ROYAL CHECKERS CLUB (8x8 Draughts with Jumps, Kings & AI/2P)
   * ========================================================================= */
  const CheckersLogic = {
    createBoard() {
      const b = Array.from({ length: 8 }, () => Array(8).fill(null));
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          if ((r + c) % 2 === 1) {
            if (r < 3) b[r][c] = { p: 2, k: false };
            else if (r > 4) b[r][c] = { p: 1, k: false };
          }
        }
      }
      return b;
    },
    getMovesForPiece(board, r, c) {
      const piece = board[r][c];
      if (!piece) return { steps: [], jumps: [] };
      const dirs = piece.k ? [[-1,-1],[-1,1],[1,-1],[1,1]] : (piece.p === 1 ? [[-1,-1],[-1,1]] : [[1,-1],[1,1]]);
      const steps = [], jumps = [];
      for (const [dr, dc] of dirs) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && !board[nr][nc]) {
          steps.push({ fr: r, fc: c, tr: nr, tc: nc, cap: null });
        }
        const jr = r + dr * 2, jc = c + dc * 2;
        if (jr >= 0 && jr < 8 && jc >= 0 && jc < 8 && board[nr] && board[nr][nc] && board[nr][nc].p !== piece.p && !board[jr][jc]) {
          jumps.push({ fr: r, fc: c, tr: jr, tc: jc, cap: [nr, nc] });
        }
      }
      return { steps, jumps };
    },
    getAllLegalMoves(board, player) {
      const allJumps = [], allSteps = [];
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          if (board[r][c] && board[r][c].p === player) {
            const { steps, jumps } = this.getMovesForPiece(board, r, c);
            allJumps.push(...jumps);
            allSteps.push(...steps);
          }
        }
      }
      return allJumps.length ? allJumps : allSteps;
    },
    applyMove(board, m) {
      const next = board.map((row) => row.map((cell) => (cell ? { p: cell.p, k: cell.k } : null)));
      const pc = next[m.fr][m.fc];
      next[m.fr][m.fc] = null;
      if (m.cap) next[m.cap[0]][m.cap[1]] = null;
      if ((pc.p === 1 && m.tr === 0) || (pc.p === 2 && m.tr === 7)) pc.k = true;
      next[m.tr][m.tc] = pc;
      return next;
    },
  };

  function createRoyalCheckers(container, ctxApi) {
    const MODES = {
      easy: { label: 'vs Kids Bot' },
      standard: { label: 'vs Smart Bot' },
      'two-player': { label: '2 Players (Pass & Play)' },
    };
    let mode = 'easy';
    let board = CheckersLogic.createBoard();
    let turn = 1;
    let sel = null;
    let score = 0;
    let done = false;
    let tmr = null;

    const stage = el('div', { className: 'fg-puzzle-stage' });
    const statusEl = el('span', { className: 'fg-hud-pill', id: 'rc-status' });
    const countEl = el('span', { className: 'fg-hud-pill', id: 'rc-count' });
    const boardEl = el('div', { className: 'fg-chk-board', id: 'rc-board' });
    stage.append(el('div', { className: 'fg-inline-hud' }, [statusEl, countEl]), boardEl);
    container.appendChild(stage);

    function reset() {
      if (tmr) { clearTimeout(tmr); tmr = null; }
      board = CheckersLogic.createBoard();
      turn = 1;
      sel = null;
      done = false;
      render();
    }

    function countPieces(p) {
      let c = 0;
      for (let r = 0; r < 8; r++) for (let col = 0; col < 8; col++) if (board[r][col] && board[r][col].p === p) c++;
      return c;
    }

    function executeMove(m) {
      board = CheckersLogic.applyMove(board, m);
      if (m.cap && turn === 1) { score += 50; ctxApi.onScoreUpdate(score); ctxApi.sfx.clear(1); }
      else ctxApi.sfx.bounce();

      if (m.cap) {
        const more = CheckersLogic.getMovesForPiece(board, m.tr, m.tc).jumps;
        if (more.length) {
          sel = { r: m.tr, c: m.tc };
          render();
          if (mode !== 'two-player' && turn === 2) {
            tmr = setTimeout(() => executeMove(more[0]), 320);
          }
          return;
        }
      }

      sel = null;
      turn = turn === 1 ? 2 : 1;
      const legal = CheckersLogic.getAllLegalMoves(board, turn);
      if (!legal.length) {
        done = true;
        if (turn === 2) {
          score += 300;
          ctxApi.onScoreUpdate(score);
          ctxApi.onGameOver(score, mode === 'standard' ? 3 : 2);
          ctxApi.sfx.win();
        } else {
          ctxApi.sfx.over();
        }
        render();
        return;
      }

      render();
      if (mode !== 'two-player' && turn === 2 && !done) {
        tmr = setTimeout(() => {
          const moves = CheckersLogic.getAllLegalMoves(board, 2);
          if (!moves.length) return;
          let pick = moves[Math.floor(Math.random() * moves.length)];
          if (mode === 'standard') {
            moves.sort((a, b) => (b.cap ? 20 : 0) + b.tr - ((a.cap ? 20 : 0) + a.tr));
            pick = moves[0];
          }
          executeMove(pick);
        }, 360);
      }
    }

    function render() {
      const p1 = countPieces(1), p2 = countPieces(2);
      countEl.textContent = `Coral: ${p1} • Gold: ${p2}`;
      if (done) statusEl.textContent = turn === 2 ? 'Coral Wins!' : 'Gold Wins!';
      else statusEl.textContent = turn === 1 ? "Player 1's Turn (Coral)" : (mode === 'two-player' ? "Player 2's Turn (Gold)" : 'Bot Thinking...');

      const legal = done ? [] : CheckersLogic.getAllLegalMoves(board, turn);
      const activeMoves = sel ? legal.filter((m) => m.fr === sel.r && m.fc === sel.c) : [];
      const targetMap = new Map(activeMoves.map((m) => [`${m.tr},${m.tc}`, m]));

      boardEl.innerHTML = '';
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const dark = (r + c) % 2 === 1;
          const pc = board[r][c];
          const move = targetMap.get(`${r},${c}`);
          const cell = el('button', {
            type: 'button',
            className: 'fg-chk-cell ' + (dark ? 'fg-chk-dark' : 'fg-chk-light') + (sel && sel.r === r && sel.c === c ? ' fg-chk-sel' : '') + (move ? ' fg-chk-target' : ''),
            onClick: () => {
              if (done || (mode !== 'two-player' && turn === 2)) return;
              if (move) { executeMove(move); return; }
              if (pc && pc.p === turn && legal.some((m) => m.fr === r && m.fc === c)) {
                sel = { r, c };
                ctxApi.sfx.tap();
                render();
              }
            },
          });
          if (pc) {
            cell.appendChild(el('span', {
              className: 'fg-chk-disc ' + (pc.p === 1 ? 'fg-fiar-p1' : 'fg-fiar-p2'),
              textContent: pc.k ? '♛' : '',
            }));
          } else if (move) {
            cell.appendChild(el('span', { className: 'fg-chk-dot' }));
          }
          boardEl.appendChild(cell);
        }
      }
    }

    reset();
    return {
      modes: Object.entries(MODES).map(([id, m]) => ({ id, label: m.label })),
      getMode: () => mode,
      setMode(m) { if (MODES[m]) { mode = m; reset(); } },
      restart: reset,
      togglePause: () => false,
      destroy() { if (tmr) clearTimeout(tmr); },
    };
  }

  const exported = {
    SudokuGenerator,
    CheckersLogic,
    createMemorySafari,
    createSudokuZen,
    createWordHunt,
    createSnakeDeluxe,
    createRoyalCheckers,
  };
  if (typeof module === 'object' && module.exports) module.exports = exported;
  root.FunGamesWave2 = exported;
})(typeof globalThis !== 'undefined' ? globalThis : this);
