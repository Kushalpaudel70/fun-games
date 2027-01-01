/* Fun Games — Wave 3 Playable Games (#011–#015: Action & Arcade)
 * 011. Astro Dodger (astro-dodger)
 * 012. Turbo Lane Racer (turbo-racer)
 * 013. Paddle Duel Pong (paddle-pong)
 * 014. Whack-a-Critter Fiesta (critter-pop)
 * 015. Tower Stacker 3D (tower-stacker)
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

  function roundedRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath(); ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr); ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr); ctx.arcTo(x, y, x + w, y, rr); ctx.closePath();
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
   * GAME 011: ASTRO DODGER (60fps Space Asteroid Pilot)
   * ========================================================================= */
  function createAstroDodger(container, ctxApi) {
    const W = 460, H = 540;
    const MODES = {
      relaxed: { label: 'Kids Space (4 Hearts)', hearts: 4, spawn: 0.72, speed: 170 },
      standard: { label: 'Orbit Standard (3 Hearts)', hearts: 3, spawn: 0.52, speed: 220 },
      master: { label: 'Meteor Storm (1 Heart)', hearts: 1, spawn: 0.36, speed: 280 },
    };
    let mode = 'relaxed', raf = null, lastTs = 0, destroyed = false, over = false;
    let ship = { x: W / 2, y: H - 64, r: 16 };
    let rocks = [], crystals = [], stars = Array.from({ length: 48 }, () => ({ x: Math.random() * W, y: Math.random() * H, s: 1 + Math.random() * 2 }));
    let score = 0, hearts = 4, shield = false, invuln = 0, spT = 0, keys = { l: false, r: false }, hold = 0, overlayEl = null;

    const stage = el('div', { className: 'fg-canvas-stage' });
    const heartsEl = el('span', { className: 'fg-hud-pill', id: 'ad-hearts' });
    const wrap = el('div', { className: 'fg-canvas-wrap' });
    const canvas = el('canvas', { id: 'canvas-astro-dodger', className: 'fg-canvas', style: { maxWidth: '460px', aspectRatio: '460 / 540', touchAction: 'none' } });
    wrap.appendChild(canvas);
    const lBtn = el('button', { type: 'button', className: 'fg-btn fg-btn-secondary', textContent: '◀ Steer Left' });
    const rBtn = el('button', { type: 'button', className: 'fg-btn fg-btn-secondary', textContent: 'Steer Right ▶' });
    stage.append(el('div', { className: 'fg-inline-hud' }, [heartsEl]), wrap, el('div', { className: 'fg-controls-row' }, [lBtn, rBtn]));
    container.appendChild(stage);
    const ctx = setupHiDPI(canvas, W, H);

    function reset() {
      if (overlayEl) { overlayEl.remove(); overlayEl = null; }
      ship.x = W / 2; rocks = []; crystals = []; score = 0; hearts = MODES[mode].hearts; shield = false; invuln = 0; spT = 0.4; over = false;
      ctxApi.onScoreUpdate(0);
      heartsEl.textContent = `Hull: ${'❤'.repeat(hearts)}`;
    }

    function step(dt) {
      stars.forEach((s) => { s.y += (50 + s.s * 35) * dt; if (s.y > H) { s.y = 0; s.x = Math.random() * W; } });
      if (over) return;
      const cfg = MODES[mode];
      const dir = (keys.r ? 1 : 0) - (keys.l ? 1 : 0) + hold;
      ship.x = Math.max(24, Math.min(W - 24, ship.x + dir * 340 * dt));
      if (invuln > 0) invuln = Math.max(0, invuln - dt);
      score += dt * 12;
      ctxApi.onScoreUpdate(Math.floor(score));

      spT -= dt;
      if (spT <= 0) {
        spT = Math.max(0.22, cfg.spawn - score * 0.00025);
        rocks.push({ x: 24 + Math.random() * (W - 48), y: -26, r: 15 + Math.random() * 14, vy: cfg.speed + Math.random() * 90, rot: 0, vr: (Math.random() - 0.5) * 4 });
        if (Math.random() < 0.35) {
          crystals.push({ x: 24 + Math.random() * (W - 48), y: -20, kind: Math.random() < 0.2 && !shield ? 'shield' : 'gem', vy: cfg.speed * 0.85 });
        }
      }

      for (let i = rocks.length - 1; i >= 0; i--) {
        const r = rocks[i]; r.y += r.vy * dt; r.rot += r.vr * dt;
        if (invuln <= 0 && Math.hypot(ship.x - r.x, ship.y - r.y) < ship.r + r.r - 4) {
          rocks.splice(i, 1);
          if (shield) { shield = false; invuln = 1.0; ctxApi.sfx.powerup(); }
          else {
            hearts -= 1;
            heartsEl.textContent = `Hull: ${'❤'.repeat(Math.max(0, hearts))}`;
            if (hearts <= 0) {
              over = true;
              const fs = Math.floor(score), st = starsFor(fs, [150, 450, 900]), sv = ctxApi.onGameOver(fs, st);
              ctxApi.sfx.over();
              overlayEl = createOverlay('Mission Complete!', `Survived to ${fs} points!`, st, sv.isNewBest, reset);
              wrap.appendChild(overlayEl);
            } else { invuln = 1.2; ctxApi.sfx.over(); }
          }
          continue;
        }
        if (r.y > H + 40) rocks.splice(i, 1);
      }

      for (let i = crystals.length - 1; i >= 0; i--) {
        const c = crystals[i]; c.y += c.vy * dt;
        if (Math.hypot(ship.x - c.x, ship.y - c.y) < ship.r + 14) {
          if (c.kind === 'shield') { shield = true; ctxApi.sfx.powerup(); }
          else { score += 45; ctxApi.sfx.pop(); }
          crystals.splice(i, 1);
          continue;
        }
        if (c.y > H + 30) crystals.splice(i, 1);
      }
    }

    function draw() {
      ctx.fillStyle = '#0D1522'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      stars.forEach((s) => ctx.fillRect(s.x, s.y, s.s, s.s));

      crystals.forEach((c) => {
        ctx.save(); ctx.translate(c.x, c.y);
        ctx.fillStyle = c.kind === 'shield' ? '#159968' : '#F7C948';
        ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(10, 0); ctx.lineTo(0, 12); ctx.lineTo(-10, 0); ctx.closePath(); ctx.fill();
        ctx.restore();
      });

      rocks.forEach((r) => {
        ctx.save(); ctx.translate(r.x, r.y); ctx.rotate(r.rot);
        ctx.fillStyle = '#738299'; ctx.strokeStyle = '#475569'; ctx.lineWidth = 2;
        ctx.beginPath();
        for (let k = 0; k < 7; k++) {
          const a = (Math.PI * 2 * k) / 7, rad = r.r * (k % 2 === 0 ? 1 : 0.8);
          if (k === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
          else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
        }
        ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
      });

      if (!(invuln > 0 && Math.floor(invuln * 14) % 2 === 0)) {
        ctx.save(); ctx.translate(ship.x, ship.y);
        if (shield) { ctx.strokeStyle = '#25E2A0'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.stroke(); }
        ctx.fillStyle = '#E04F44'; ctx.beginPath(); ctx.moveTo(0, -22); ctx.lineTo(16, 16); ctx.lineTo(0, 9); ctx.lineTo(-16, 16); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#FFFDF7'; ctx.beginPath(); ctx.arc(0, -2, 5, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    }

    function loop(ts) { if (destroyed) return; if (!lastTs) lastTs = ts; const dt = Math.min(0.04, (ts - lastTs) / 1000); lastTs = ts; step(dt); draw(); raf = requestAnimationFrame(loop); }
    const mv = (cx) => { const r = canvas.getBoundingClientRect(); ship.x = Math.max(24, Math.min(W - 24, ((cx - r.left) / r.width) * W)); };
    canvas.addEventListener('pointerdown', (e) => mv(e.clientX));
    canvas.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' || e.buttons > 0) mv(e.clientX); });
    lBtn.addEventListener('pointerdown', () => { hold = -1; }); rBtn.addEventListener('pointerdown', () => { hold = 1; });
    const stopH = () => { hold = 0; };
    window.addEventListener('pointerup', stopH);
    const kd = (e) => { if (e.code === 'ArrowLeft' || e.code === 'KeyA') { e.preventDefault(); keys.l = true; } else if (e.code === 'ArrowRight' || e.code === 'KeyD') { e.preventDefault(); keys.r = true; } };
    const ku = (e) => { if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.l = false; else if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.r = false; };
    window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
    reset(); raf = requestAnimationFrame(loop);
    return {
      modes: Object.entries(MODES).map(([id, m]) => ({ id, label: m.label })),
      getMode: () => mode, setMode(m) { if (MODES[m]) { mode = m; reset(); } },
      restart: reset, togglePause: () => false,
      destroy() { destroyed = true; if (raf) cancelAnimationFrame(raf); window.removeEventListener('pointerup', stopH); window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); },
    };
  }

  /* =========================================================================
   * GAME 012: TURBO LANE RACER (3-Lane Highway Dodger)
   * ========================================================================= */
  function createTurboRacer(container, ctxApi) {
    const W = 420, H = 540, LANES = [105, 210, 315];
    const MODES = {
      relaxed: { label: 'Sunday Cruise', speed: 240, spawn: 1.05 },
      standard: { label: 'Highway Rush', speed: 320, spawn: 0.78 },
      master: { label: 'Formula Turbo', speed: 410, spawn: 0.58 },
    };
    let mode = 'relaxed', raf = null, lastTs = 0, destroyed = false, over = false;
    let lane = 1, carX = LANES[1], roadOff = 0, cars = [], coins = [], score = 0, spT = 0.6, overlayEl = null;

    const stage = el('div', { className: 'fg-canvas-stage' });
    const wrap = el('div', { className: 'fg-canvas-wrap' });
    const canvas = el('canvas', { id: 'canvas-turbo-racer', className: 'fg-canvas', style: { maxWidth: '420px', aspectRatio: '420 / 540', touchAction: 'manipulation' } });
    wrap.appendChild(canvas);
    const lBtn = el('button', { type: 'button', className: 'fg-btn fg-btn-primary', textContent: '◀ Lane Left', onClick: () => shift(-1) });
    const rBtn = el('button', { type: 'button', className: 'fg-btn fg-btn-primary', textContent: 'Lane Right ▶', onClick: () => shift(1) });
    stage.append(wrap, el('div', { className: 'fg-controls-row' }, [lBtn, rBtn]));
    container.appendChild(stage);
    const ctx = setupHiDPI(canvas, W, H);

    function shift(d) {
      if (over) return;
      const next = Math.max(0, Math.min(2, lane + d));
      if (next !== lane) { lane = next; ctxApi.sfx.tap(); }
    }

    function reset() {
      if (overlayEl) { overlayEl.remove(); overlayEl = null; }
      lane = 1; carX = LANES[1]; cars = []; coins = []; score = 0; spT = 0.6; over = false;
      ctxApi.onScoreUpdate(0);
    }

    function step(dt) {
      if (over) return;
      const cfg = MODES[mode], spd = cfg.speed + Math.min(180, score * 0.12);
      roadOff = (roadOff + spd * dt) % 60;
      carX += (LANES[lane] - carX) * Math.min(1, dt * 16);
      score += dt * 18;
      ctxApi.onScoreUpdate(Math.floor(score));

      spT -= dt;
      if (spT <= 0) {
        spT = Math.max(0.42, cfg.spawn - score * 0.00018);
        const l = Math.floor(Math.random() * 3);
        const palette = ['#2573D9', '#E59524', '#159968', '#D96B27'];
        cars.push({ lane: l, y: -70, color: palette[Math.floor(Math.random() * palette.length)] });
        const cl = (l + 1 + Math.floor(Math.random() * 2)) % 3;
        if (Math.random() < 0.65) coins.push({ lane: cl, y: -50 });
      }

      for (let i = cars.length - 1; i >= 0; i--) {
        const c = cars[i]; c.y += spd * 0.85 * dt;
        if (Math.abs(LANES[c.lane] - carX) < 38 && Math.abs(c.y - (H - 92)) < 58) {
          over = true;
          const fs = Math.floor(score), st = starsFor(fs, [200, 550, 1100]), sv = ctxApi.onGameOver(fs, st);
          ctxApi.sfx.over();
          overlayEl = createOverlay('Checkered Flag!', `Highway score: ${fs} pts.`, st, sv.isNewBest, reset);
          wrap.appendChild(overlayEl);
          return;
        }
        if (c.y > H + 80) cars.splice(i, 1);
      }

      for (let i = coins.length - 1; i >= 0; i--) {
        const cn = coins[i]; cn.y += spd * dt;
        if (Math.abs(LANES[cn.lane] - carX) < 36 && Math.abs(cn.y - (H - 92)) < 44) {
          score += 50; ctxApi.sfx.pop(); coins.splice(i, 1); continue;
        }
        if (cn.y > H + 40) coins.splice(i, 1);
      }
    }

    function drawCar(x, y, color) {
      ctx.fillStyle = color; roundedRect(ctx, x - 22, y - 34, 44, 68, 12); ctx.fill();
      ctx.fillStyle = '#0F172A'; roundedRect(ctx, x - 16, y - 16, 32, 22, 5); ctx.fill();
      ctx.fillStyle = '#F7C948'; ctx.fillRect(x - 18, y - 33, 9, 5); ctx.fillRect(x + 9, y - 33, 9, 5);
    }

    function draw() {
      ctx.fillStyle = '#197D4F'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#2A3441'; ctx.fillRect(48, 0, W - 96, H);
      ctx.fillStyle = '#E04F44'; ctx.fillRect(42, 0, 8, H); ctx.fillRect(W - 50, 0, 8, H);
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      for (let y = -60 + roadOff; y < H; y += 60) {
        ctx.fillRect(156, y, 5, 32); ctx.fillRect(259, y, 5, 32);
      }
      coins.forEach((cn) => {
        ctx.fillStyle = '#F7C948'; ctx.beginPath(); ctx.arc(LANES[cn.lane], cn.y, 13, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#9E6200'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('$', LANES[cn.lane], cn.y + 1);
      });
      cars.forEach((c) => drawCar(LANES[c.lane], c.y, c.color));
      drawCar(carX, H - 92, '#E04F44');
    }

    function loop(ts) { if (destroyed) return; if (!lastTs) lastTs = ts; const dt = Math.min(0.04, (ts - lastTs) / 1000); lastTs = ts; step(dt); draw(); raf = requestAnimationFrame(loop); }
    canvas.addEventListener('pointerdown', (e) => {
      const r = canvas.getBoundingClientRect();
      shift((e.clientX - r.left) < r.width / 2 ? -1 : 1);
    });
    const onKey = (e) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') { e.preventDefault(); shift(-1); }
      else if (e.code === 'ArrowRight' || e.code === 'KeyD') { e.preventDefault(); shift(1); }
    };
    window.addEventListener('keydown', onKey);
    reset(); raf = requestAnimationFrame(loop);
    return {
      modes: Object.entries(MODES).map(([id, m]) => ({ id, label: m.label })),
      getMode: () => mode, setMode(m) { if (MODES[m]) { mode = m; reset(); } },
      restart: reset, togglePause: () => false,
      destroy() { destroyed = true; if (raf) cancelAnimationFrame(raf); window.removeEventListener('keydown', onKey); },
    };
  }

  /* =========================================================================
   * GAME 013: PADDLE DUEL PONG (1P AI & 2P Shared Screen)
   * ========================================================================= */
  function createPaddlePong(container, ctxApi) {
    const W = 480, H = 340;
    const MODES = {
      easy: { label: 'vs Kids Bot (to 7)', aiSpd: 185, target: 7, twoP: false },
      master: { label: 'vs Pro Bot (to 7)', aiSpd: 315, target: 7, twoP: false },
      'two-player': { label: '2 Players (W/S vs ↑/↓)', aiSpd: 0, target: 7, twoP: true },
    };
    let mode = 'easy', raf = null, lastTs = 0, destroyed = false, over = false;
    let p1 = { y: H / 2 - 42, h: 84, sc: 0 }, p2 = { y: H / 2 - 42, h: 84, sc: 0 };
    let ball = { x: W / 2, y: H / 2, vx: 230, vy: 110, r: 8 };
    let keys = {}, overlayEl = null;

    const stage = el('div', { className: 'fg-canvas-stage' });
    const wrap = el('div', { className: 'fg-canvas-wrap' });
    const canvas = el('canvas', { id: 'canvas-paddle-pong', className: 'fg-canvas', style: { maxWidth: '480px', aspectRatio: '480 / 340', touchAction: 'none' } });
    wrap.appendChild(canvas);
    stage.append(wrap, el('p', { className: 'fg-hud-note', textContent: 'Drag left side of table (or W/S) to move Coral paddle. In 2P mode, drag right side or use Up/Down arrows.' }));
    container.appendChild(stage);
    const ctx = setupHiDPI(canvas, W, H);

    function serve(dir) {
      ball.x = W / 2; ball.y = H / 2;
      ball.vx = dir * 245;
      ball.vy = (Math.random() - 0.5) * 210;
    }

    function reset() {
      if (overlayEl) { overlayEl.remove(); overlayEl = null; }
      p1.y = H / 2 - 42; p2.y = H / 2 - 42; p1.sc = 0; p2.sc = 0; over = false;
      ctxApi.onScoreUpdate(0);
      serve(1);
    }

    function step(dt) {
      if (over) return;
      const cfg = MODES[mode];
      if (keys.KeyW || (!cfg.twoP && keys.ArrowUp)) p1.y -= 340 * dt;
      if (keys.KeyS || (!cfg.twoP && keys.ArrowDown)) p1.y += 340 * dt;
      p1.y = Math.max(8, Math.min(H - p1.h - 8, p1.y));

      if (cfg.twoP) {
        if (keys.ArrowUp) p2.y -= 340 * dt;
        if (keys.ArrowDown) p2.y += 340 * dt;
      } else {
        const diff = ball.y - (p2.y + p2.h / 2);
        p2.y += Math.sign(diff) * Math.min(Math.abs(diff), cfg.aiSpd * dt);
      }
      p2.y = Math.max(8, Math.min(H - p2.h - 8, p2.y));

      ball.x += ball.vx * dt; ball.y += ball.vy * dt;
      if (ball.y - ball.r < 0) { ball.y = ball.r; ball.vy = Math.abs(ball.vy); ctxApi.sfx.tap(); }
      if (ball.y + ball.r > H) { ball.y = H - ball.r; ball.vy = -Math.abs(ball.vy); ctxApi.sfx.tap(); }

      if (ball.vx < 0 && ball.x - ball.r <= 28 && ball.x >= 12 && ball.y >= p1.y - 6 && ball.y <= p1.y + p1.h + 6) {
        const rel = (ball.y - (p1.y + p1.h / 2)) / (p1.h / 2);
        ball.vx = Math.min(480, Math.abs(ball.vx) * 1.06);
        ball.vy = rel * 280;
        ctxApi.sfx.bounce();
      }
      if (ball.vx > 0 && ball.x + ball.r >= W - 28 && ball.x <= W - 12 && ball.y >= p2.y - 6 && ball.y <= p2.y + p2.h + 6) {
        const rel = (ball.y - (p2.y + p2.h / 2)) / (p2.h / 2);
        ball.vx = -Math.min(480, Math.abs(ball.vx) * 1.06);
        ball.vy = rel * 280;
        ctxApi.sfx.bounce();
      }

      if (ball.x < -12) { p2.sc++; ctxApi.sfx.over(); checkWin() || serve(1); }
      if (ball.x > W + 12) { p1.sc++; ctxApi.onScoreUpdate(p1.sc * 100); ctxApi.sfx.pop(); checkWin() || serve(-1); }
    }

    function checkWin() {
      const tgt = MODES[mode].target;
      if (p1.sc >= tgt || p2.sc >= tgt) {
        over = true;
        const p1Won = p1.sc >= tgt;
        const fs = p1.sc * 100 + (p1Won ? 200 : 0);
        const st = p1Won ? (mode === 'master' ? 3 : 2) : 1;
        const sv = ctxApi.onGameOver(fs, st);
        if (p1Won) ctxApi.sfx.win(); else ctxApi.sfx.over();
        overlayEl = createOverlay(p1Won ? 'Player 1 Wins!' : 'Opponent Wins!', `Final score ${p1.sc} – ${p2.sc}`, st, sv.isNewBest, reset);
        wrap.appendChild(overlayEl);
        return true;
      }
      return false;
    }

    function draw() {
      ctx.fillStyle = '#14202E'; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.setLineDash([8, 8]); ctx.beginPath(); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#E04F44'; roundedRect(ctx, 16, p1.y, 12, p1.h, 6); ctx.fill();
      ctx.fillStyle = '#E59524'; roundedRect(ctx, W - 28, p2.y, 12, p2.h, 6); ctx.fill();
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2); ctx.fill();
      ctx.font = 'bold 28px sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.fillText(String(p1.sc), W / 2 - 48, 42); ctx.fillText(String(p2.sc), W / 2 + 48, 42);
    }

    function loop(ts) { if (destroyed) return; if (!lastTs) lastTs = ts; const dt = Math.min(0.04, (ts - lastTs) / 1000); lastTs = ts; step(dt); draw(); raf = requestAnimationFrame(loop); }
    canvas.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' && e.buttons === 0) return;
      const r = canvas.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * W, y = ((e.clientY - r.top) / r.height) * H;
      if (!MODES[mode].twoP || x < W / 2) p1.y = Math.max(8, Math.min(H - p1.h - 8, y - p1.h / 2));
      else p2.y = Math.max(8, Math.min(H - p2.h - 8, y - p2.h / 2));
    });
    const kd = (e) => { if (['ArrowUp', 'ArrowDown', 'KeyW', 'KeyS'].includes(e.code)) { e.preventDefault(); keys[e.code] = true; } };
    const ku = (e) => { keys[e.code] = false; };
    window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
    reset(); raf = requestAnimationFrame(loop);
    return {
      modes: Object.entries(MODES).map(([id, m]) => ({ id, label: m.label })),
      getMode: () => mode, setMode(m) { if (MODES[m]) { mode = m; reset(); } },
      restart: reset, togglePause: () => false,
      destroy() { destroyed = true; if (raf) cancelAnimationFrame(raf); window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); },
    };
  }

  /* =========================================================================
   * GAME 014: WHACK-A-CRITTER FIESTA (Fast Reflex Tap)
   * ========================================================================= */
  function createCritterPop(container, ctxApi) {
    const MODES = {
      relaxed: { label: 'Kids Fiesta (60s, No Bombs)', secs: 60, rate: 900, bombs: false },
      standard: { label: 'Garden Rush (45s)', secs: 45, rate: 680, bombs: true },
      master: { label: 'Lightning Fiesta (45s)', secs: 45, rate: 480, bombs: true },
    };
    let mode = 'relaxed', slots = Array(9).fill(null), score = 0, timeLeft = 60, streak = 0, intv = null, clk = null, overlayEl = null;

    const stage = el('div', { className: 'fg-puzzle-stage' });
    const timeEl = el('span', { className: 'fg-hud-pill', id: 'cp-time' });
    const streakEl = el('span', { className: 'fg-hud-pill fg-pill-amber', id: 'cp-streak' });
    const wrap = el('div', { className: 'fg-mem-wrap' });
    const grid = el('div', { className: 'fg-critter-grid', id: 'cp-board' });
    wrap.appendChild(grid);
    stage.append(el('div', { className: 'fg-inline-hud' }, [timeEl, streakEl]), wrap);
    container.appendChild(stage);

    function clearTimers() { if (intv) clearInterval(intv); if (clk) clearInterval(clk); intv = null; clk = null; }

    function reset() {
      clearTimers();
      if (overlayEl) { overlayEl.remove(); overlayEl = null; }
      slots = Array(9).fill(null);
      score = 0; streak = 0; timeLeft = MODES[mode].secs;
      ctxApi.onScoreUpdate(0);
      render();
      intv = setInterval(spawn, MODES[mode].rate);
      clk = setInterval(() => {
        timeLeft -= 1;
        if (timeLeft <= 0) {
          clearTimers();
          slots = Array(9).fill(null);
          render();
          const st = starsFor(score, [150, 400, 750]);
          const sv = ctxApi.onGameOver(score, st);
          ctxApi.sfx.win();
          overlayEl = createOverlay('Time Up!', `You scored ${score} fiesta points!`, st, sv.isNewBest, reset);
          wrap.appendChild(overlayEl);
        } else render();
      }, 1000);
    }

    function spawn() {
      slots = Array(9).fill(null);
      const count = Math.random() < 0.35 ? 2 : 1;
      for (let i = 0; i < count; i++) {
        const idx = Math.floor(Math.random() * 9);
        const roll = Math.random();
        if (MODES[mode].bombs && roll < 0.2) slots[idx] = { kind: 'bomb', icon: '💣' };
        else if (roll > 0.8) slots[idx] = { kind: 'gold', icon: '👑' };
        else slots[idx] = { kind: 'critter', icon: ['🐹', '🐰', '🦊'][Math.floor(Math.random() * 3)] };
      }
      render();
    }

    function bonk(idx) {
      const it = slots[idx];
      if (!it || timeLeft <= 0) return;
      slots[idx] = null;
      if (it.kind === 'bomb') {
        streak = 0;
        score = Math.max(0, score - 25);
        ctxApi.sfx.over();
      } else {
        streak += 1;
        score += (it.kind === 'gold' ? 30 : 12) + Math.min(20, streak * 2);
        ctxApi.sfx.pop();
      }
      ctxApi.onScoreUpdate(score);
      render();
    }

    function render() {
      timeEl.textContent = `Time: ${timeLeft}s`;
      streakEl.textContent = `Combo: ×${streak}`;
      grid.innerHTML = '';
      for (let i = 0; i < 9; i++) {
        const it = slots[i];
        const b = el('button', {
          type: 'button',
          className: 'fg-critter-hole' + (it ? ' fg-critter-up' : '') + (it && it.kind === 'gold' ? ' fg-critter-gold' : ''),
          textContent: it ? it.icon : '•',
          'aria-label': it ? `Tap ${it.kind}` : `Empty burrow ${i + 1}`,
          onClick: () => bonk(i),
        });
        grid.appendChild(b);
      }
    }

    reset();
    return {
      modes: Object.entries(MODES).map(([id, m]) => ({ id, label: m.label })),
      getMode: () => mode, setMode(m) { if (MODES[m]) { mode = m; reset(); } },
      restart: reset, togglePause: () => false,
      destroy: clearTimers,
    };
  }

  /* =========================================================================
   * GAME 015: TOWER STACKER 3D (Precision Timing Skyscraper)
   * ========================================================================= */
  function createTowerStacker(container, ctxApi) {
    const W = 440, H = 520, BH = 28;
    const COLORS = ['#E04F44', '#E59524', '#159968', '#2573D9', '#D96B27'];
    const MODES = {
      relaxed: { label: 'Kids Builder (Slow)', spd: 165, tol: 12 },
      standard: { label: 'Skyscraper Standard', spd: 235, tol: 7 },
      master: { label: 'Architect Pro', spd: 315, tol: 4 },
    };
    let mode = 'relaxed', raf = null, lastTs = 0, destroyed = false, over = false;
    let stack = [], moving = null, debris = [], perfectStreak = 0, score = 0, overlayEl = null;

    const stage = el('div', { className: 'fg-canvas-stage' });
    const wrap = el('div', { className: 'fg-canvas-wrap' });
    const canvas = el('canvas', { id: 'canvas-tower-stacker', className: 'fg-canvas', style: { maxWidth: '440px', aspectRatio: '440 / 520', touchAction: 'manipulation' } });
    wrap.appendChild(canvas);
    const dropBtn = el('button', { type: 'button', id: 'ts-drop-btn', className: 'fg-btn fg-btn-primary fg-big-tap-btn', textContent: 'DROP BLOCK' });
    stage.append(wrap, el('div', { className: 'fg-controls-row' }, [dropBtn]));
    container.appendChild(stage);
    const ctx = setupHiDPI(canvas, W, H);

    function spawnMoving() {
      const top = stack[stack.length - 1];
      const level = stack.length;
      moving = {
        x: level % 2 === 0 ? 12 : W - top.w - 12,
        w: top.w,
        dir: level % 2 === 0 ? 1 : -1,
        spd: MODES[mode].spd + Math.min(180, level * 6),
        color: COLORS[level % COLORS.length],
      };
    }

    function reset() {
      if (overlayEl) { overlayEl.remove(); overlayEl = null; }
      stack = [{ x: W / 2 - 110, w: 220, color: '#2573D9' }];
      debris = []; perfectStreak = 0; score = 0; over = false;
      ctxApi.onScoreUpdate(0);
      spawnMoving();
    }

    function drop() {
      if (over || !moving) return;
      const top = stack[stack.length - 1];
      const diff = moving.x - top.x;
      if (Math.abs(diff) <= MODES[mode].tol) {
        perfectStreak += 1;
        const grow = perfectStreak >= 4 ? Math.min(220, top.w + 10) : top.w;
        stack.push({ x: top.x - (grow - top.w) / 2, w: grow, color: moving.color });
        score += 25 + perfectStreak * 10;
        ctxApi.sfx.clear(perfectStreak);
      } else {
        perfectStreak = 0;
        const left = Math.max(moving.x, top.x);
        const right = Math.min(moving.x + moving.w, top.x + top.w);
        const overlap = right - left;
        if (overlap <= 4) {
          over = true;
          debris.push({ x: moving.x, y: H - 70 - stack.length * BH, w: moving.w, vy: 0, color: moving.color });
          moving = null;
          const st = starsFor(score, [120, 350, 750]), sv = ctxApi.onGameOver(score, st);
          ctxApi.sfx.over();
          overlayEl = createOverlay('Tower Complete!', `${stack.length - 1} floors stacked • Score ${score}.`, st, sv.isNewBest, reset);
          wrap.appendChild(overlayEl);
          return;
        }
        const cutX = diff > 0 ? right : moving.x;
        debris.push({ x: cutX, y: H - 70 - stack.length * BH, w: Math.abs(diff), vy: 0, color: moving.color });
        stack.push({ x: left, w: overlap, color: moving.color });
        score += 15;
        ctxApi.sfx.pop();
      }
      ctxApi.onScoreUpdate(score);
      spawnMoving();
    }

    function step(dt) {
      if (moving && !over) {
        moving.x += moving.dir * moving.spd * dt;
        if (moving.x <= 8) { moving.x = 8; moving.dir = 1; }
        if (moving.x + moving.w >= W - 8) { moving.x = W - 8 - moving.w; moving.dir = -1; }
      }
      for (let i = debris.length - 1; i >= 0; i--) {
        debris[i].vy += 520 * dt;
        debris[i].y += debris[i].vy * dt;
        if (debris[i].y > H + 80) debris.splice(i, 1);
      }
    }

    function draw() {
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, '#13263E'); grad.addColorStop(1, '#315C86');
      ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
      const camY = Math.max(0, (stack.length - 10) * BH);

      stack.forEach((b, i) => {
        const y = H - 60 - i * BH + camY;
        if (y > H + 40) return;
        ctx.fillStyle = b.color;
        roundedRect(ctx, b.x, y, b.w, BH - 2, 5);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.22)';
        ctx.fillRect(b.x + 4, y + 2, Math.max(0, b.w - 8), 4);
      });

      if (moving) {
        const y = H - 60 - stack.length * BH + camY;
        ctx.fillStyle = moving.color;
        roundedRect(ctx, moving.x, y, moving.w, BH - 2, 5);
        ctx.fill();
      }
      debris.forEach((d) => {
        ctx.fillStyle = d.color;
        ctx.globalAlpha = 0.7;
        ctx.fillRect(d.x, d.y + camY, d.w, BH - 2);
        ctx.globalAlpha = 1;
      });
      ctx.fillStyle = '#FFF'; ctx.font = 'bold 20px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(`Floor ${stack.length - 1}` + (perfectStreak > 1 ? ` • Perfect ×${perfectStreak}` : ''), W / 2, 34);
    }

    function loop(ts) { if (destroyed) return; if (!lastTs) lastTs = ts; const dt = Math.min(0.04, (ts - lastTs) / 1000); lastTs = ts; step(dt); draw(); raf = requestAnimationFrame(loop); }
    canvas.addEventListener('pointerdown', (e) => { e.preventDefault(); drop(); });
    dropBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); drop(); });
    const onKey = (e) => { if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); drop(); } };
    window.addEventListener('keydown', onKey);
    reset(); raf = requestAnimationFrame(loop);
    return {
      modes: Object.entries(MODES).map(([id, m]) => ({ id, label: m.label })),
      getMode: () => mode, setMode(m) { if (MODES[m]) { mode = m; reset(); } },
      restart: reset, togglePause: () => false,
      destroy() { destroyed = true; if (raf) cancelAnimationFrame(raf); window.removeEventListener('keydown', onKey); },
    };
  }

  const exported = { createAstroDodger, createTurboRacer, createPaddlePong, createCritterPop, createTowerStacker };
  if (typeof module === 'object' && module.exports) module.exports = exported;
  root.FunGamesWave3 = exported;
})(typeof globalThis !== 'undefined' ? globalThis : this);
