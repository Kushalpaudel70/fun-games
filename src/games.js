/* Fun Games — 5 Flagship Playable Games (Milestone 1)
 * 1. Sky Glider Deluxe (sky-glider)
 * 2. Block Craft 8x8 (block-craft)
 * 3. Prism Breaker (prism-breaker)
 * 4. Crown Merge 2048+ (crown-merge)
 * 5. Four-in-a-Row Arena (four-in-a-row)
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.FunGamesPlayable = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function isLightTheme() {
    if (typeof document === 'undefined') return true;
    const html = document.documentElement;
    if (html.classList.contains('light')) return true;
    if (html.classList.contains('dark')) return false;
    try {
      const bg = getComputedStyle(html).getPropertyValue('--background').trim();
      if (bg.startsWith('#')) {
        const hex = bg.slice(1);
        const full = hex.length === 3 ? hex.split('').map((c) => c + c).join('') : hex;
        const r = parseInt(full.slice(0, 2), 16);
        const g = parseInt(full.slice(2, 4), 16);
        const b = parseInt(full.slice(4, 6), 16);
        return (r * 0.299 + g * 0.587 + b * 0.114) > 150;
      }
      const m = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
      if (m) {
        return (Number(m[1]) * 0.299 + Number(m[2]) * 0.587 + Number(m[3]) * 0.114) > 150;
      }
    } catch (_) {}
    return false;
  }

  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (k === 'className') node.className = v;
        else if (k === 'textContent') node.textContent = v;
        else if (k === 'innerHTML') node.innerHTML = v;
        else if (k === 'style' && typeof v === 'object') Object.assign(node.style, v);
        else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
        else if (v !== null && v !== undefined && v !== false) node.setAttribute(k, v === true ? '' : String(v));
      }
    }
    if (children) {
      const list = Array.isArray(children) ? children : [children];
      for (const child of list) {
        if (child == null) continue;
        node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
      }
    }
    return node;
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

  function setupHiDPICanvas(canvas, logicalW, logicalH) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(logicalW * dpr);
    canvas.height = Math.round(logicalH * dpr);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return ctx;
  }

  function starCountFor(score, thresholds) {
    if (score >= thresholds[2]) return 3;
    if (score >= thresholds[1]) return 2;
    if (score >= thresholds[0]) return 1;
    return 0;
  }

  function starsText(n) {
    return '★'.repeat(n) + '☆'.repeat(Math.max(0, 3 - n));
  }

  function createGameOverOverlay(title, summary, stars, isNewBest, onRestart) {
    const overlay = el('div', {
      className: 'fg-overlay',
      role: 'dialog',
      'aria-label': title,
    });
    const card = el('div', { className: 'fg-overlay-card' }, [
      el('div', { className: 'fg-overlay-stars', textContent: starsText(stars) }),
      el('h3', { className: 'fg-overlay-title', textContent: title }),
      isNewBest ? el('div', { className: 'fg-new-best', textContent: 'New Personal Best!' }) : null,
      el('p', { className: 'fg-overlay-summary', textContent: summary }),
      el('button', {
        type: 'button',
        className: 'fg-btn fg-btn-primary',
        id: 'fg-overlay-play-again',
        textContent: 'Play Again',
        onClick: () => {
          overlay.remove();
          onRestart();
        },
      }),
    ]);
    overlay.appendChild(card);
    return overlay;
  }

  /* =========================================================================
   * GAME 1: SKY GLIDER DELUXE (Action & Reflex • 60fps Canvas)
   * ========================================================================= */
  function createSkyGlider(container, ctxApi) {
    const W = 480;
    const H = 560;
    const MODES = {
      relaxed: { label: 'Kids & Relaxed', hearts: 3, gravity: 780, flap: -310, gap: 196, speed: 158, mult: 1.0, osc: 0 },
      standard: { label: 'Standard', hearts: 2, gravity: 960, flap: -345, gap: 164, speed: 192, mult: 1.0, osc: 18 },
      master: { label: 'Pro Flyer', hearts: 1, gravity: 1120, flap: -370, gap: 142, speed: 230, mult: 1.5, osc: 34 },
    };

    let mode = ctxApi.initialMode && MODES[ctxApi.initialMode] ? ctxApi.initialMode : 'relaxed';
    let rafId = null;
    let lastTs = 0;
    let destroyed = false;
    let paused = false;
    let phase = 'ready'; // ready | playing | over
    let score = 0;
    let rawGates = 0;
    let hearts = MODES[mode].hearts;
    let shield = false;
    let invuln = 0;
    let starStreak = 0;
    let spawnTimer = 0;
    let overlayEl = null;

    const bird = { x: 128, y: H * 0.44, vy: 0, tilt: 0, r: 16 };
    let gates = [];
    let collectibles = [];
    let particles = [];
    let clouds = [
      { x: 70, y: 80, s: 1.0 },
      { x: 260, y: 140, s: 0.75 },
      { x: 420, y: 95, s: 1.1 },
      { x: 170, y: 270, s: 0.65 },
      { x: 390, y: 310, s: 0.85 },
    ];

    const stage = el('div', { className: 'fg-canvas-stage' });
    const wrap = el('div', { className: 'fg-canvas-wrap' });
    const canvas = el('canvas', {
      id: 'canvas-sky-glider',
      className: 'fg-canvas',
      style: { maxWidth: '480px', aspectRatio: '480 / 560', touchAction: 'manipulation' },
    });
    wrap.appendChild(canvas);

    const statusBar = el('div', { className: 'fg-inline-hud' });
    const heartsEl = el('span', { className: 'fg-hud-pill', id: 'sg-hearts' });
    const shieldEl = el('span', { className: 'fg-hud-pill', id: 'sg-shield' });
    const phaseEl = el('span', { className: 'fg-hud-note', id: 'sg-phase' });
    statusBar.append(heartsEl, shieldEl, phaseEl);

    const flapBtn = el('button', {
      type: 'button',
      id: 'sg-flap-btn',
      className: 'fg-btn fg-btn-primary fg-big-tap-btn',
      textContent: 'FLAP / BOOST',
    });
    const controlsRow = el('div', { className: 'fg-controls-row' }, [flapBtn]);
    stage.append(statusBar, wrap, controlsRow);
    container.appendChild(stage);

    let ctx = setupHiDPICanvas(canvas, W, H);

    function syncHud() {
      const heartStr = '❤'.repeat(Math.max(0, hearts)) + '♡'.repeat(Math.max(0, MODES[mode].hearts - hearts));
      heartsEl.textContent = `Lives: ${heartStr}`;
      shieldEl.textContent = shield ? 'Shield: Active' : 'Shield: None';
      shieldEl.className = shield ? 'fg-hud-pill fg-pill-jade' : 'fg-hud-pill';
      if (phase === 'ready') phaseEl.textContent = 'Tap canvas, button, or Space to launch';
      else if (paused) phaseEl.textContent = 'Paused';
      else if (phase === 'playing') phaseEl.textContent = `Gates: ${rawGates}`;
      else phaseEl.textContent = 'Run ended';
      ctxApi.onScoreUpdate(Math.floor(score));
    }

    function addBurst(x, y, color, count = 10) {
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const spd = 60 + Math.random() * 140;
        particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0.45 + Math.random() * 0.25,
          maxLife: 0.7,
          r: 2.5 + Math.random() * 3.5,
          color,
        });
      }
    }

    function spawnGate() {
      const cfg = MODES[mode];
      const marginTop = 76;
      const marginBot = 112;
      const gapCenter = marginTop + cfg.gap / 2 + Math.random() * (H - marginTop - marginBot - cfg.gap);
      const gate = {
        x: W + 44,
        baseCenter: gapCenter,
        center: gapCenter,
        gap: cfg.gap,
        w: 62,
        passed: false,
        oscAmp: cfg.osc * (Math.random() < 0.65 ? 1 : 0.4),
        oscPhase: Math.random() * Math.PI * 2,
      };
      gates.push(gate);

      const roll = Math.random();
      if (roll < 0.75) {
        collectibles.push({
          x: gate.x + gate.w / 2,
          y: gapCenter + (Math.random() - 0.5) * (cfg.gap * 0.36),
          kind: 'star',
          r: 13,
          bob: Math.random() * Math.PI * 2,
        });
      } else if (!shield) {
        collectibles.push({
          x: gate.x + gate.w / 2,
          y: gapCenter,
          kind: 'shield',
          r: 14,
          bob: Math.random() * Math.PI * 2,
        });
      }
    }

    function resetState() {
      if (overlayEl) {
        overlayEl.remove();
        overlayEl = null;
      }
      const cfg = MODES[mode];
      phase = 'ready';
      paused = false;
      score = 0;
      rawGates = 0;
      hearts = cfg.hearts;
      shield = false;
      invuln = 0;
      starStreak = 0;
      spawnTimer = 0.6;
      bird.y = H * 0.44;
      bird.vy = 0;
      bird.tilt = 0;
      gates = [];
      collectibles = [];
      particles = [];
      syncHud();
    }

    function endRun() {
      phase = 'over';
      const finalScore = Math.floor(score);
      const stars = starCountFor(finalScore, [10, 35, 75]);
      const res = ctxApi.onGameOver(finalScore, stars);
      ctxApi.sfx.over();
      syncHud();
      overlayEl = createGameOverOverlay(
        'Great Flight!',
        `Score ${finalScore} across ${rawGates} sky gates.`,
        stars,
        res.isNewBest,
        resetState
      );
      wrap.appendChild(overlayEl);
    }

    function flap() {
      if (destroyed || paused) return;
      if (phase === 'over') {
        resetState();
        return;
      }
      if (phase === 'ready') {
        phase = 'playing';
        spawnGate();
      }
      bird.vy = MODES[mode].flap;
      ctxApi.sfx.bounce();
      addBurst(bird.x - 14, bird.y + 8, '#FFF3D1', 5);
      syncHud();
    }

    function triggerHit() {
      if (invuln > 0) return;
      if (shield) {
        shield = false;
        invuln = 1.1;
        bird.vy = -210;
        addBurst(bird.x, bird.y, '#159968', 16);
        ctxApi.sfx.powerup();
        syncHud();
        return;
      }
      hearts -= 1;
      starStreak = 0;
      addBurst(bird.x, bird.y, '#E04F44', 18);
      if (hearts <= 0) {
        endRun();
      } else {
        invuln = 1.5;
        bird.vy = -260;
        ctxApi.sfx.over();
        syncHud();
      }
    }

    function step(dt) {
      const cfg = MODES[mode];
      const worldSpeed = phase === 'playing' ? cfg.speed + Math.min(85, rawGates * 1.4) : 45;

      for (const c of clouds) {
        c.x -= worldSpeed * 0.22 * c.s * dt;
        if (c.x < -90) {
          c.x = W + 70 + Math.random() * 60;
          c.y = 55 + Math.random() * 290;
        }
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        if (p.life <= 0) particles.splice(i, 1);
      }

      if (phase === 'ready') {
        bird.y = H * 0.44 + Math.sin(performance.now() * 0.004) * 10;
        bird.tilt = Math.sin(performance.now() * 0.004) * 0.08;
        return;
      }
      if (phase !== 'playing' || paused) return;

      if (invuln > 0) invuln = Math.max(0, invuln - dt);

      bird.vy += cfg.gravity * dt;
      bird.vy = Math.min(bird.vy, 540);
      bird.y += bird.vy * dt;
      bird.tilt = Math.max(-0.48, Math.min(0.85, bird.vy / 460));

      if (bird.y < 18) {
        bird.y = 18;
        bird.vy = 0;
      }
      if (bird.y > H - 56) {
        bird.y = H - 56;
        triggerHit();
      }

      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        spawnGate();
        spawnTimer = Math.max(1.45, 2.35 - rawGates * 0.012) * (190 / cfg.speed);
      }

      for (let i = gates.length - 1; i >= 0; i--) {
        const g = gates[i];
        g.x -= worldSpeed * dt;
        g.oscPhase += dt * 1.9;
        if (g.oscAmp > 0) {
          g.center = g.baseCenter + Math.sin(g.oscPhase) * g.oscAmp;
        }

        if (!g.passed && g.x + g.w < bird.x) {
          g.passed = true;
          rawGates += 1;
          score += 2 * cfg.mult;
          ctxApi.sfx.pop();
          syncHud();
        }

        const topBottom = g.center - g.gap / 2;
        const botTop = g.center + g.gap / 2;
        const hitX = bird.x + bird.r - 4 > g.x && bird.x - bird.r + 4 < g.x + g.w;
        if (hitX && (bird.y - bird.r + 4 < topBottom || bird.y + bird.r - 4 > botTop)) {
          triggerHit();
        }

        if (g.x + g.w < -20) gates.splice(i, 1);
      }

      for (let i = collectibles.length - 1; i >= 0; i--) {
        const item = collectibles[i];
        item.x -= worldSpeed * dt;
        item.bob += dt * 4;
        const iy = item.y + Math.sin(item.bob) * 6;
        const dx = bird.x - item.x;
        const dy = bird.y - iy;
        if (dx * dx + dy * dy <= (bird.r + item.r) * (bird.r + item.r)) {
          if (item.kind === 'star') {
            starStreak += 1;
            const bonus = Math.min(10, starStreak);
            score += (5 + (bonus > 1 ? 1 : 0)) * cfg.mult;
            addBurst(item.x, iy, '#F4C542', 12);
            ctxApi.sfx.clear(starStreak);
          } else {
            shield = true;
            addBurst(item.x, iy, '#159968', 14);
            ctxApi.sfx.powerup();
          }
          collectibles.splice(i, 1);
          syncHud();
          continue;
        }
        if (item.x < -30) collectibles.splice(i, 1);
      }
    }

    function drawSky() {
      const cycle = Math.floor(rawGates / 15) % 3;
      const light = isLightTheme();
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      if (cycle === 0) {
        grad.addColorStop(0, light ? '#3E92D6' : '#1E4E7E');
        grad.addColorStop(0.75, light ? '#9FD3F5' : '#4C8EC4');
        grad.addColorStop(1, light ? '#F6E7C8' : '#79B3DC');
      } else if (cycle === 1) {
        grad.addColorStop(0, '#C95A3A');
        grad.addColorStop(0.55, '#E99448');
        grad.addColorStop(1, '#F6CE86');
      } else {
        grad.addColorStop(0, '#10243E');
        grad.addColorStop(0.65, '#1D446E');
        grad.addColorStop(1, '#316C8F');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      if (cycle === 2) {
        ctx.fillStyle = 'rgba(255,244,200,0.85)';
        for (let i = 0; i < 20; i++) {
          const sx = (i * 89 + 23) % W;
          const sy = (i * 53 + 17) % (H * 0.55);
          ctx.beginPath();
          ctx.arc(sx, sy, (i % 3 === 0 ? 2 : 1.2), 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Soft sun/moon
      ctx.fillStyle = cycle === 2 ? 'rgba(255,248,220,0.88)' : 'rgba(255,232,163,0.92)';
      ctx.beginPath();
      ctx.arc(390, 92, 34, 0, Math.PI * 2);
      ctx.fill();

      // Clouds
      ctx.fillStyle = cycle === 2 ? 'rgba(210,230,250,0.18)' : 'rgba(255,255,255,0.68)';
      for (const c of clouds) {
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.scale(c.s, c.s);
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, Math.PI * 2);
        ctx.arc(22, -6, 26, 0, Math.PI * 2);
        ctx.arc(48, 2, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    function drawGates() {
      for (const g of gates) {
        const topH = Math.max(0, g.center - g.gap / 2);
        const botY = g.center + g.gap / 2;
        const botH = Math.max(0, H - 40 - botY);

        const gGrad = ctx.createLinearGradient(g.x, 0, g.x + g.w, 0);
        gGrad.addColorStop(0, '#127A54');
        gGrad.addColorStop(0.5, '#19A874');
        gGrad.addColorStop(1, '#0F6243');

        if (topH > 0) {
          ctx.fillStyle = gGrad;
          roundedRect(ctx, g.x, -8, g.w, topH + 8, 8);
          ctx.fill();
          ctx.fillStyle = '#0D5238';
          roundedRect(ctx, g.x - 5, topH - 22, g.w + 10, 22, 6);
          ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.18)';
          ctx.fillRect(g.x + 8, 0, 8, Math.max(0, topH - 22));
        }

        if (botH > 0) {
          ctx.fillStyle = gGrad;
          roundedRect(ctx, g.x, botY, g.w, botH + 10, 8);
          ctx.fill();
          ctx.fillStyle = '#0D5238';
          roundedRect(ctx, g.x - 5, botY, g.w + 10, 22, 6);
          ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.18)';
          ctx.fillRect(g.x + 8, botY + 22, 8, Math.max(0, botH - 22));
        }
      }
    }

    function drawCollectibles() {
      for (const item of collectibles) {
        const y = item.y + Math.sin(item.bob) * 6;
        ctx.save();
        ctx.translate(item.x, y);
        if (item.kind === 'star') {
          ctx.fillStyle = '#F7C948';
          ctx.strokeStyle = '#9E6200';
          ctx.lineWidth = 2;
          ctx.beginPath();
          for (let i = 0; i < 10; i++) {
            const ang = (Math.PI / 5) * i - Math.PI / 2;
            const rad = i % 2 === 0 ? 14 : 6.5;
            if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
            else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else {
          ctx.fillStyle = '#159968';
          ctx.strokeStyle = '#E8FFF5';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(0, 0, 14, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 13px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('+', 0, 1);
        }
        ctx.restore();
      }
    }

    function drawGlider() {
      if (invuln > 0 && Math.floor(invuln * 14) % 2 === 0) return;
      ctx.save();
      ctx.translate(bird.x, bird.y);
      ctx.rotate(bird.tilt);

      if (shield) {
        ctx.strokeStyle = '#25E2A0';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, bird.r + 11, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Tail fin
      ctx.fillStyle = '#C63D34';
      ctx.beginPath();
      ctx.moveTo(-22, 0);
      ctx.lineTo(-10, -11);
      ctx.lineTo(-10, 7);
      ctx.closePath();
      ctx.fill();

      // Glider body
      ctx.fillStyle = '#E04F44';
      roundedRect(ctx, -18, -13, 36, 26, 13);
      ctx.fill();
      ctx.strokeStyle = '#7A1F18';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Gold wing stripe
      ctx.fillStyle = '#F7C948';
      roundedRect(ctx, -9, 1, 20, 9, 4.5);
      ctx.fill();

      // Pilot visor/eye
      ctx.fillStyle = '#FFFDF7';
      ctx.beginPath();
      ctx.arc(8, -4, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1B2430';
      ctx.beginPath();
      ctx.arc(10, -4, 2.8, 0, Math.PI * 2);
      ctx.fill();

      // Nose cone
      ctx.fillStyle = '#E59524';
      ctx.beginPath();
      ctx.moveTo(16, -2);
      ctx.lineTo(25, 3);
      ctx.lineTo(16, 7);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    function draw() {
      drawSky();
      drawGates();
      drawCollectibles();

      for (const p of particles) {
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      drawGlider();

      // Ground ribbon
      ctx.fillStyle = '#C98A3E';
      ctx.fillRect(0, H - 40, W, 40);
      ctx.fillStyle = '#2A9D68';
      ctx.fillRect(0, H - 44, W, 10);

      // Crisp score badge on canvas
      ctx.fillStyle = 'rgba(15,23,42,0.52)';
      roundedRect(ctx, W / 2 - 48, 16, 96, 40, 20);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 24px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(Math.floor(score)), W / 2, 37);

      if (phase === 'ready') {
        ctx.fillStyle = 'rgba(15,23,42,0.58)';
        roundedRect(ctx, 84, H * 0.62, W - 168, 54, 16);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 16px sans-serif';
        ctx.fillText('Tap / Space to Fly', W / 2, H * 0.62 + 28);
      }
    }

    function loop(ts) {
      if (destroyed) return;
      if (!lastTs) lastTs = ts;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      step(dt);
      draw();
      rafId = requestAnimationFrame(loop);
    }

    function onCanvasPointer(e) {
      e.preventDefault();
      flap();
    }

    function onKey(e) {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        flap();
      }
    }

    function onTheme() {
      ctx = setupHiDPICanvas(canvas, W, H);
      draw();
    }

    canvas.addEventListener('pointerdown', onCanvasPointer);
    flapBtn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      flap();
    });
    window.addEventListener('keydown', onKey);
    window.addEventListener('themechange', onTheme);

    resetState();
    draw();
    rafId = requestAnimationFrame(loop);

    return {
      modes: Object.entries(MODES).map(([id, m]) => ({ id, label: m.label })),
      getMode: () => mode,
      setMode(nextMode) {
        if (!MODES[nextMode]) return;
        mode = nextMode;
        resetState();
      },
      restart: resetState,
      togglePause() {
        if (phase === 'playing') {
          paused = !paused;
          syncHud();
        }
        return paused;
      },
      destroy() {
        destroyed = true;
        if (rafId) cancelAnimationFrame(rafId);
        canvas.removeEventListener('pointerdown', onCanvasPointer);
        window.removeEventListener('keydown', onKey);
        window.removeEventListener('themechange', onTheme);
      },
    };
  }

  /* =========================================================================
   * GAME 2: BLOCK CRAFT 8x8 (Brain & Puzzle • Tap OR Drag-and-Drop)
   * ========================================================================= */
  function createBlockCraft(container, ctxApi) {
    const Logic = ctxApi.engine.BlockCraftLogic;
    const COLORS = ['#E04F44', '#E59524', '#159968', '#2573D9', '#D96B27'];

    const RELAXED_SHAPES = [
      [[0, 0]],
      [[0, 0], [0, 1]],
      [[0, 0], [1, 0]],
      [[0, 0], [0, 1], [0, 2]],
      [[0, 0], [1, 0], [2, 0]],
      [[0, 0], [0, 1], [1, 0], [1, 1]],
      [[0, 0], [1, 0], [1, 1]],
      [[0, 0], [0, 1], [1, 1]],
    ];

    const STANDARD_SHAPES = RELAXED_SHAPES.concat([
      [[0, 0], [0, 1], [0, 2], [0, 3]],
      [[0, 0], [1, 0], [2, 0], [3, 0]],
      [[0, 0], [1, 0], [2, 0], [2, 1]],
      [[0, 0], [0, 1], [0, 2], [1, 1]],
      [[0, 0], [0, 1], [1, 1], [1, 2]],
      [[0, 0], [1, 0], [1, 1], [2, 1]],
    ]);

    const MASTER_SHAPES = STANDARD_SHAPES.concat([
      [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4]],
      [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]],
      [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2]],
      [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2]],
      [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2]],
    ]);

    const MODES = {
      relaxed: { label: 'Relaxed (3 Refreshes)', pool: RELAXED_SHAPES, refreshes: 3, mult: 1.0 },
      standard: { label: 'Classic 8×8 (1 Refresh)', pool: STANDARD_SHAPES, refreshes: 1, mult: 1.0 },
      master: { label: 'Master (No Refresh)', pool: MASTER_SHAPES, refreshes: 0, mult: 1.5 },
    };

    let mode = ctxApi.initialMode && MODES[ctxApi.initialMode] ? ctxApi.initialMode : 'relaxed';
    let grid = Logic.createGrid(8);
    let tray = [];
    let selectedIdx = 0;
    let hoverCell = { r: 3, c: 3 };
    let score = 0;
    let combo = 0;
    let refreshesLeft = MODES[mode].refreshes;
    let gameOver = false;
    let flashSet = new Set();
    let dragState = null; // { idx, ghostEl }
    let overlayEl = null;

    const stage = el('div', { className: 'fg-puzzle-stage' });
    const hud = el('div', { className: 'fg-inline-hud' });
    const comboEl = el('span', { className: 'fg-hud-pill', id: 'bc-combo', textContent: 'Combo: 0' });
    const refreshBtn = el('button', {
      type: 'button',
      id: 'bc-refresh-btn',
      className: 'fg-btn fg-btn-secondary',
      onClick: () => {
        if (gameOver || refreshesLeft <= 0) return;
        refreshesLeft -= 1;
        dealTray();
        ctxApi.sfx.powerup();
        checkEnd();
        renderAll();
      },
    });
    hud.append(comboEl, refreshBtn);

    const boardWrap = el('div', { className: 'fg-bc-board-wrap' });
    const boardEl = el('div', { className: 'fg-bc-board', id: 'bc-board', role: 'grid', 'aria-label': '8 by 8 Block Craft board' });
    boardWrap.appendChild(boardEl);

    const hintEl = el('p', {
      className: 'fg-hud-note',
      textContent: 'Tap a piece then tap the board, OR drag a piece onto the grid (Keyboard: 1–3, Arrows, Enter).',
    });

    const trayEl = el('div', { className: 'fg-bc-tray', id: 'bc-tray' });
    stage.append(hud, boardWrap, hintEl, trayEl);
    container.appendChild(stage);

    function shapeDims(shape) {
      let maxR = 0;
      let maxC = 0;
      for (const [r, c] of shape) {
        if (r > maxR) maxR = r;
        if (c > maxC) maxC = c;
      }
      return { rows: maxR + 1, cols: maxC + 1 };
    }

    function randomPiece() {
      const pool = MODES[mode].pool;
      const shape = pool[Math.floor(Math.random() * pool.length)];
      const color = COLORS[Math.floor(Math.random() * COLORS.length)];
      return { shape, color, id: Math.random().toString(36).slice(2, 8) };
    }

    function dealTray() {
      tray = [randomPiece(), randomPiece(), randomPiece()];
      selectedIdx = 0;
    }

    function resetState() {
      if (overlayEl) {
        overlayEl.remove();
        overlayEl = null;
      }
      grid = Logic.createGrid(8);
      score = 0;
      combo = 0;
      refreshesLeft = MODES[mode].refreshes;
      gameOver = false;
      flashSet.clear();
      hoverCell = { r: 3, c: 3 };
      dealTray();
      ctxApi.onScoreUpdate(0);
      renderAll();
    }

    function checkEnd() {
      const remaining = tray.filter(Boolean);
      if (remaining.length === 0) return;
      if (!Logic.hasAnyValidMove(grid, remaining)) {
        if (refreshesLeft > 0) return;
        gameOver = true;
        const finalScore = Math.floor(score);
        const stars = starCountFor(finalScore, [120, 400, 900]);
        const res = ctxApi.onGameOver(finalScore, stars);
        ctxApi.sfx.over();
        overlayEl = createGameOverOverlay(
          'No More Moves',
          `Final score ${finalScore}. Best combo ${combo}.`,
          stars,
          res.isNewBest,
          resetState
        );
        boardWrap.appendChild(overlayEl);
      }
    }

    function tryPlaceAt(pieceIdx, r, c) {
      if (gameOver) return false;
      const piece = tray[pieceIdx];
      if (!piece) return false;
      const result = Logic.placeAndClear(grid, piece.shape, r, c, piece.color);
      if (!result.placed) return false;

      grid = result.grid;
      tray[pieceIdx] = null;

      let gained = piece.shape.length * 10;
      if (result.lines > 0) {
        combo += 1;
        gained += result.lines * result.lines * 60 + (combo > 1 ? combo * 25 : 0);
        flashSet = new Set(result.clearedCells.map(([rr, cc]) => rr + ',' + cc));
        ctxApi.sfx.clear(combo);
        setTimeout(() => {
          flashSet.clear();
          renderBoard();
        }, 280);
      } else {
        combo = 0;
        ctxApi.sfx.pop();
      }
      score += Math.round(gained * MODES[mode].mult);
      ctxApi.onScoreUpdate(Math.floor(score));

      if (tray.every((p) => p === null)) {
        dealTray();
      } else {
        const nextAvail = tray.findIndex((p) => p !== null);
        selectedIdx = nextAvail === -1 ? 0 : nextAvail;
      }

      checkEnd();
      renderAll();
      return true;
    }

    function renderBoard() {
      boardEl.innerHTML = '';
      const activePiece = tray[selectedIdx] || null;
      const previewSet = new Set();
      let previewValid = false;
      let clearRows = new Set();
      let clearCols = new Set();

      if (activePiece && hoverCell && !gameOver) {
        previewValid = Logic.canPlace(grid, activePiece.shape, hoverCell.r, hoverCell.c);
        for (const [dr, dc] of activePiece.shape) {
          const rr = hoverCell.r + dr;
          const cc = hoverCell.c + dc;
          if (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) previewSet.add(rr + ',' + cc);
        }
        if (previewValid) {
          const clears = Logic.previewClears(grid, activePiece.shape, hoverCell.r, hoverCell.c);
          clearRows = new Set(clears.rows);
          clearCols = new Set(clears.cols);
        }
      }

      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const key = r + ',' + c;
          const cellColor = grid[r][c];
          const isPreview = previewSet.has(key);
          const isClearHint = clearRows.has(r) || clearCols.has(c);
          const isFlashing = flashSet.has(key);

          const cell = el('button', {
            type: 'button',
            className: 'fg-bc-cell',
            'data-r': r,
            'data-c': c,
            'aria-label': `Row ${r + 1} Column ${c + 1}`,
          });

          if (cellColor) {
            cell.style.background = cellColor;
            cell.classList.add('fg-bc-filled');
          }
          if (isClearHint && cellColor) {
            cell.classList.add('fg-bc-will-clear');
          }
          if (isPreview && activePiece) {
            if (previewValid) {
              cell.style.background = activePiece.color;
              cell.style.opacity = '0.58';
              cell.classList.add('fg-bc-ghost-ok');
            } else {
              cell.classList.add('fg-bc-ghost-bad');
            }
          }
          if (isFlashing) {
            cell.classList.add('fg-bc-flash');
          }

          cell.addEventListener('pointerenter', () => {
            if (!dragState) {
              hoverCell = { r, c };
              updateBoardPreviewClasses();
            }
          });
          cell.addEventListener('click', () => {
            hoverCell = { r, c };
            tryPlaceAt(selectedIdx, r, c);
          });

          boardEl.appendChild(cell);
        }
      }
    }

    function updateBoardPreviewClasses() {
      const cells = boardEl.children;
      const activePiece = tray[selectedIdx] || null;
      const previewSet = new Set();
      let previewValid = false;
      let clearRows = new Set();
      let clearCols = new Set();

      if (activePiece && hoverCell && !gameOver) {
        previewValid = Logic.canPlace(grid, activePiece.shape, hoverCell.r, hoverCell.c);
        for (const [dr, dc] of activePiece.shape) {
          const rr = hoverCell.r + dr;
          const cc = hoverCell.c + dc;
          if (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) previewSet.add(rr + ',' + cc);
        }
        if (previewValid) {
          const clears = Logic.previewClears(grid, activePiece.shape, hoverCell.r, hoverCell.c);
          clearRows = new Set(clears.rows);
          clearCols = new Set(clears.cols);
        }
      }

      for (let i = 0; i < cells.length; i++) {
        const cell = cells[i];
        const r = Math.floor(i / 8);
        const c = i % 8;
        const key = r + ',' + c;
        const val = grid[r][c];
        cell.classList.remove('fg-bc-ghost-ok', 'fg-bc-ghost-bad', 'fg-bc-will-clear');
        cell.style.opacity = '';
        cell.style.background = val || '';
        if (previewSet.has(key) && activePiece) {
          if (previewValid) {
            cell.style.background = activePiece.color;
            cell.style.opacity = '0.58';
            cell.classList.add('fg-bc-ghost-ok');
          } else {
            cell.classList.add('fg-bc-ghost-bad');
          }
        }
        if ((clearRows.has(r) || clearCols.has(c)) && val) {
          cell.classList.add('fg-bc-will-clear');
        }
      }
    }

    function cellFromPoint(clientX, clientY, isTouch) {
      const rect = boardEl.getBoundingClientRect();
      const yOffset = isTouch ? -44 : 0;
      const cellSize = rect.width / 8;
      const c = Math.floor((clientX - rect.left) / cellSize);
      const r = Math.floor((clientY + yOffset - rect.top) / cellSize);
      if (r < 0 || r >= 8 || c < 0 || c >= 8) return null;
      return { r, c };
    }

    function renderPieceMini(piece) {
      const dims = shapeDims(piece.shape);
      const mini = el('div', {
        className: 'fg-bc-mini',
        style: {
          gridTemplateColumns: `repeat(${dims.cols}, 16px)`,
          gridTemplateRows: `repeat(${dims.rows}, 16px)`,
        },
      });
      const filled = new Set(piece.shape.map(([r, c]) => r + ',' + c));
      for (let r = 0; r < dims.rows; r++) {
        for (let c = 0; c < dims.cols; c++) {
          const sq = el('div', {
            className: filled.has(r + ',' + c) ? 'fg-bc-mini-sq' : 'fg-bc-mini-empty',
            style: filled.has(r + ',' + c) ? { background: piece.color } : null,
          });
          mini.appendChild(sq);
        }
      }
      return mini;
    }

    function startDrag(idx, e) {
      const piece = tray[idx];
      if (!piece || gameOver) return;
      selectedIdx = idx;
      const isTouch = e.pointerType === 'touch';
      const ghost = renderPieceMini(piece);
      ghost.classList.add('fg-bc-drag-ghost');
      ghost.style.left = e.clientX + 'px';
      ghost.style.top = (e.clientY + (isTouch ? -48 : 0)) + 'px';
      document.body.appendChild(ghost);
      dragState = { idx, ghost, isTouch, moved: false, startX: e.clientX, startY: e.clientY };

      const onMove = (ev) => {
        if (!dragState) return;
        if (Math.hypot(ev.clientX - dragState.startX, ev.clientY - dragState.startY) > 6) {
          dragState.moved = true;
        }
        dragState.ghost.style.left = ev.clientX + 'px';
        dragState.ghost.style.top = (ev.clientY + (dragState.isTouch ? -48 : 0)) + 'px';
        const hit = cellFromPoint(ev.clientX, ev.clientY, dragState.isTouch);
        hoverCell = hit;
        updateBoardPreviewClasses();
      };

      const onUp = (ev) => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onUp);
        if (!dragState) return;
        const st = dragState;
        dragState = null;
        st.ghost.remove();
        if (st.moved) {
          const hit = cellFromPoint(ev.clientX, ev.clientY, st.isTouch);
          if (hit) {
            tryPlaceAt(st.idx, hit.r, hit.c);
            return;
          }
        }
        renderAll();
      };

      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);
    }

    function renderTray() {
      trayEl.innerHTML = '';
      tray.forEach((piece, idx) => {
        const slot = el('button', {
          type: 'button',
          id: `bc-piece-${idx}`,
          className: 'fg-bc-slot' + (idx === selectedIdx && piece ? ' fg-bc-slot-active' : ''),
          disabled: !piece || gameOver,
          'aria-label': piece ? `Piece ${idx + 1}` : 'Empty tray slot',
        });
        if (piece) {
          const fits = Logic.hasAnyValidMove(grid, [piece]);
          if (!fits) slot.classList.add('fg-bc-slot-stuck');
          slot.appendChild(renderPieceMini(piece));
          slot.addEventListener('pointerdown', (e) => {
            if (e.button !== 0 && e.pointerType === 'mouse') return;
            startDrag(idx, e);
          });
          slot.addEventListener('click', () => {
            selectedIdx = idx;
            ctxApi.sfx.tap();
            renderAll();
          });
        }
        trayEl.appendChild(slot);
      });
    }

    function renderAll() {
      comboEl.textContent = combo > 0 ? `Combo ×${combo}!` : 'Combo: 0';
      comboEl.className = combo > 0 ? 'fg-hud-pill fg-pill-amber' : 'fg-hud-pill';
      refreshBtn.textContent = `Refresh Tray (${refreshesLeft})`;
      refreshBtn.disabled = refreshesLeft <= 0 || gameOver;
      renderBoard();
      renderTray();
    }

    function onKey(e) {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      if (gameOver) return;
      if (e.key === '1' || e.key === '2' || e.key === '3') {
        const idx = Number(e.key) - 1;
        if (tray[idx]) {
          selectedIdx = idx;
          renderAll();
        }
        return;
      }
      if (!hoverCell) hoverCell = { r: 3, c: 3 };
      if (e.key === 'ArrowUp') { e.preventDefault(); hoverCell.r = Math.max(0, hoverCell.r - 1); updateBoardPreviewClasses(); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); hoverCell.r = Math.min(7, hoverCell.r + 1); updateBoardPreviewClasses(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); hoverCell.c = Math.max(0, hoverCell.c - 1); updateBoardPreviewClasses(); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); hoverCell.c = Math.min(7, hoverCell.c + 1); updateBoardPreviewClasses(); }
      else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        tryPlaceAt(selectedIdx, hoverCell.r, hoverCell.c);
      }
    }

    window.addEventListener('keydown', onKey);
    resetState();

    return {
      modes: Object.entries(MODES).map(([id, m]) => ({ id, label: m.label })),
      getMode: () => mode,
      setMode(nextMode) {
        if (!MODES[nextMode]) return;
        mode = nextMode;
        resetState();
      },
      restart: resetState,
      togglePause: () => false,
      destroy() {
        window.removeEventListener('keydown', onKey);
        if (dragState && dragState.ghost) dragState.ghost.remove();
      },
    };
  }

  /* =========================================================================
   * GAME 3: PRISM BREAKER (Arcade Physics • 5 Handcrafted Stages)
   * ========================================================================= */
  function createPrismBreaker(container, ctxApi) {
    const W = 480;
    const H = 560;
    const MODES = {
      relaxed: { label: 'Kids & Relaxed', paddleW: 118, ballSpeed: 260, hearts: 5, armor: 0 },
      standard: { label: 'Standard', paddleW: 92, ballSpeed: 315, hearts: 3, armor: 0 },
      master: { label: 'Master', paddleW: 74, ballSpeed: 375, hearts: 2, armor: 1 },
    };

    const STAGE_NAMES = ['Coral Arch', 'Amber Diamond', 'Jade Fortress', 'Cobalt Twin-Towers', 'Royal Crown'];
    const BRICK_COLORS = ['#E04F44', '#E59524', '#159968', '#2573D9', '#D96B27'];

    let mode = ctxApi.initialMode && MODES[ctxApi.initialMode] ? ctxApi.initialMode : 'relaxed';
    let rafId = null;
    let lastTs = 0;
    let destroyed = false;
    let paused = false;
    let score = 0;
    let hearts = MODES[mode].hearts;
    let stageNum = 1;
    let paddle = { x: W / 2 - 59, y: H - 46, w: 118, h: 14, wideTimer: 0 };
    let balls = [];
    let bricks = [];
    let powerups = [];
    let particles = [];
    let fireTimer = 0;
    let keys = { left: false, right: false };
    let holdDir = 0;
    let overlayEl = null;

    const stage = el('div', { className: 'fg-canvas-stage' });
    const hud = el('div', { className: 'fg-inline-hud' });
    const heartsEl = el('span', { className: 'fg-hud-pill', id: 'pb-hearts' });
    const stageEl = el('span', { className: 'fg-hud-pill', id: 'pb-stage' });
    const buffEl = el('span', { className: 'fg-hud-note', id: 'pb-buff' });
    hud.append(heartsEl, stageEl, buffEl);

    const wrap = el('div', { className: 'fg-canvas-wrap' });
    const canvas = el('canvas', {
      id: 'canvas-prism-breaker',
      className: 'fg-canvas',
      style: { maxWidth: '480px', aspectRatio: '480 / 560', touchAction: 'none' },
    });
    wrap.appendChild(canvas);

    const leftBtn = el('button', { type: 'button', id: 'pb-left-btn', className: 'fg-btn fg-btn-secondary', textContent: '◀ Left' });
    const launchBtn = el('button', { type: 'button', id: 'pb-launch-btn', className: 'fg-btn fg-btn-primary', textContent: 'Launch Ball' });
    const rightBtn = el('button', { type: 'button', id: 'pb-right-btn', className: 'fg-btn fg-btn-secondary', textContent: 'Right ▶' });
    const controlsRow = el('div', { className: 'fg-controls-row' }, [leftBtn, launchBtn, rightBtn]);

    stage.append(hud, wrap, controlsRow);
    container.appendChild(stage);

    let ctx = setupHiDPICanvas(canvas, W, H);

    function syncHud() {
      heartsEl.textContent = `Lives: ${'❤'.repeat(Math.max(0, hearts))}`;
      stageEl.textContent = `Stage ${stageNum}: ${STAGE_NAMES[(stageNum - 1) % 5]}`;
      const buffs = [];
      if (fireTimer > 0) buffs.push(`FIRE ${Math.ceil(fireTimer)}s`);
      if (paddle.wideTimer > 0) buffs.push(`WIDE ${Math.ceil(paddle.wideTimer)}s`);
      if (balls.length > 1) buffs.push(`${balls.length} Balls`);
      buffEl.textContent = paused ? 'Paused' : buffs.length ? buffs.join(' • ') : 'Drag paddle or press Space to launch';
      ctxApi.onScoreUpdate(Math.floor(score));
    }

    function buildBricks(num) {
      bricks = [];
      const cols = 8;
      const rows = 6;
      const pad = 6;
      const offX = 24;
      const offY = 72;
      const bw = (W - offX * 2 - pad * (cols - 1)) / cols;
      const bh = 22;
      const idx = (num - 1) % 5;
      const extraArmor = MODES[mode].armor + Math.floor((num - 1) / 5);

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          let active = false;
          let hp = 1 + extraArmor;
          if (idx === 0) active = !(r >= 4 && c >= 2 && c <= 5);
          else if (idx === 1) active = Math.abs(c - 3.5) + Math.abs(r - 2.5) <= 3.6;
          else if (idx === 2) { active = r === 0 || r === 5 || c === 0 || c === 7 || (r === 2 && c >= 2 && c <= 5); if (r === 0) hp += 1; }
          else if (idx === 3) { active = (c <= 2 || c >= 5) || r === 2; if (r === 0) hp += 1; }
          else { active = r >= 1 && ((c === 0 || c === 7 || c === 3 || c === 4) || r >= 3); if (r === 1) hp += 1; }

          if (active) {
            bricks.push({
              x: offX + c * (bw + pad),
              y: offY + r * (bh + pad),
              w: bw,
              h: bh,
              hp,
              maxHp: hp,
              color: BRICK_COLORS[(r + idx) % BRICK_COLORS.length],
            });
          }
        }
      }
    }

    function makeBall(stuck = false, x = paddle.x + paddle.w / 2, y = paddle.y - 10, vx = null, vy = null) {
      const spd = MODES[mode].ballSpeed + (stageNum - 1) * 18;
      const ang = -Math.PI / 2 + (Math.random() - 0.5) * 0.7;
      return {
        x,
        y,
        r: 8,
        vx: vx !== null ? vx : Math.cos(ang) * spd,
        vy: vy !== null ? vy : Math.sin(ang) * spd,
        stuck,
      };
    }

    function resetBallOnPaddle() {
      balls = [makeBall(true)];
    }

    function resetState() {
      if (overlayEl) {
        overlayEl.remove();
        overlayEl = null;
      }
      const cfg = MODES[mode];
      score = 0;
      hearts = cfg.hearts;
      stageNum = 1;
      paused = false;
      fireTimer = 0;
      paddle.w = cfg.paddleW;
      paddle.x = W / 2 - paddle.w / 2;
      paddle.wideTimer = 0;
      powerups = [];
      particles = [];
      buildBricks(stageNum);
      resetBallOnPaddle();
      syncHud();
    }

    function launch() {
      let launched = false;
      for (const b of balls) {
        if (b.stuck) {
          b.stuck = false;
          const spd = MODES[mode].ballSpeed + (stageNum - 1) * 18;
          b.vx = (Math.random() - 0.5) * spd * 0.65;
          b.vy = -Math.sqrt(Math.max(10000, spd * spd - b.vx * b.vx));
          launched = true;
        }
      }
      if (launched) ctxApi.sfx.bounce();
    }

    function addBurst(x, y, color, count = 8) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const s = 40 + Math.random() * 140;
        particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.4, maxLife: 0.4, color });
      }
    }

    function maybeSpawnPowerup(x, y) {
      if (Math.random() > 0.24) return;
      const kinds = ['WIDE', 'MULTI', 'FIRE', '+HEART'];
      const kind = kinds[Math.floor(Math.random() * kinds.length)];
      powerups.push({ x, y, vy: 115, kind, w: 54, h: 20 });
    }

    function applyPowerup(kind) {
      ctxApi.sfx.powerup();
      if (kind === 'WIDE') {
        paddle.wideTimer = 10;
        paddle.w = Math.min(180, MODES[mode].paddleW + 52);
      } else if (kind === 'FIRE') {
        fireTimer = 8;
      } else if (kind === '+HEART') {
        hearts = Math.min(7, hearts + 1);
      } else if (kind === 'MULTI' && balls.length < 6) {
        const src = balls[0];
        if (src) {
          balls.push(makeBall(false, src.x, src.y, -Math.abs(src.vx) - 45, -Math.abs(src.vy)));
          balls.push(makeBall(false, src.x, src.y, Math.abs(src.vx) + 45, -Math.abs(src.vy)));
        }
      }
      syncHud();
    }

    function clampMinVy(b) {
      const spd = Math.hypot(b.vx, b.vy);
      if (spd < 10) return;
      const minVy = spd * 0.28;
      if (Math.abs(b.vy) < minVy) {
        const signY = b.vy >= 0 ? 1 : -1;
        const signX = b.vx >= 0 ? 1 : -1;
        b.vy = signY * minVy;
        b.vx = signX * Math.sqrt(Math.max(0, spd * spd - b.vy * b.vy));
      }
    }

    function endGame() {
      const finalScore = Math.floor(score);
      const stars = starCountFor(finalScore, [250, 900, 1800]);
      const res = ctxApi.onGameOver(finalScore, stars);
      ctxApi.sfx.over();
      overlayEl = createGameOverOverlay(
        'Bricks Cleared!',
        `Reached Stage ${stageNum} with ${finalScore} points.`,
        stars,
        res.isNewBest,
        resetState
      );
      wrap.appendChild(overlayEl);
    }

    function step(dt) {
      if (paused || overlayEl) return;

      const moveDir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0) + holdDir;
      if (moveDir !== 0) {
        paddle.x += moveDir * 390 * dt;
      }
      paddle.x = Math.max(8, Math.min(W - paddle.w - 8, paddle.x));

      if (fireTimer > 0) fireTimer = Math.max(0, fireTimer - dt);
      if (paddle.wideTimer > 0) {
        paddle.wideTimer = Math.max(0, paddle.wideTimer - dt);
        if (paddle.wideTimer === 0) paddle.w = MODES[mode].paddleW;
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
        if (p.life <= 0) particles.splice(i, 1);
      }

      for (let i = powerups.length - 1; i >= 0; i--) {
        const p = powerups[i];
        p.y += p.vy * dt;
        if (p.y + p.h >= paddle.y && p.y <= paddle.y + paddle.h && p.x + p.w / 2 >= paddle.x && p.x - p.w / 2 <= paddle.x + paddle.w) {
          applyPowerup(p.kind);
          powerups.splice(i, 1);
          continue;
        }
        if (p.y > H + 30) powerups.splice(i, 1);
      }

      for (let i = balls.length - 1; i >= 0; i--) {
        const b = balls[i];
        if (b.stuck) {
          b.x = paddle.x + paddle.w / 2;
          b.y = paddle.y - b.r - 2;
          continue;
        }
        b.x += b.vx * dt;
        b.y += b.vy * dt;

        if (b.x - b.r < 0) { b.x = b.r; b.vx = Math.abs(b.vx); ctxApi.sfx.tap(); }
        if (b.x + b.r > W) { b.x = W - b.r; b.vx = -Math.abs(b.vx); ctxApi.sfx.tap(); }
        if (b.y - b.r < 0) { b.y = b.r; b.vy = Math.abs(b.vy); ctxApi.sfx.tap(); }

        if (b.vy > 0 && b.y + b.r >= paddle.y && b.y - b.r <= paddle.y + paddle.h && b.x >= paddle.x - 4 && b.x <= paddle.x + paddle.w + 4) {
          const hitNorm = (b.x - (paddle.x + paddle.w / 2)) / (paddle.w / 2);
          const spd = Math.hypot(b.vx, b.vy);
          const ang = -Math.PI / 2 + hitNorm * 1.05;
          b.vx = Math.cos(ang) * spd;
          b.vy = -Math.abs(Math.sin(ang) * spd);
          b.y = paddle.y - b.r - 1;
          clampMinVy(b);
          ctxApi.sfx.bounce();
        }

        for (let k = bricks.length - 1; k >= 0; k--) {
          const br = bricks[k];
          if (b.x + b.r > br.x && b.x - b.r < br.x + br.w && b.y + b.r > br.y && b.y - b.r < br.y + br.h) {
            if (fireTimer <= 0) {
              const overlapX = Math.min(b.x + b.r - br.x, br.x + br.w - (b.x - b.r));
              const overlapY = Math.min(b.y + b.r - br.y, br.y + br.h - (b.y - b.r));
              if (overlapX < overlapY) b.vx = -b.vx;
              else b.vy = -b.vy;
              clampMinVy(b);
            }
            br.hp -= fireTimer > 0 ? 2 : 1;
            if (br.hp <= 0) {
              score += 20 + stageNum * 5;
              addBurst(br.x + br.w / 2, br.y + br.h / 2, br.color, 9);
              maybeSpawnPowerup(br.x + br.w / 2, br.y + br.h / 2);
              bricks.splice(k, 1);
              ctxApi.sfx.pop();
            } else {
              score += 10;
              ctxApi.sfx.tap();
            }
            syncHud();
            break;
          }
        }

        if (b.y - b.r > H + 12) {
          balls.splice(i, 1);
        }
      }

      if (balls.length === 0) {
        hearts -= 1;
        syncHud();
        if (hearts <= 0) {
          endGame();
        } else {
          ctxApi.sfx.over();
          resetBallOnPaddle();
        }
      }

      if (bricks.length === 0) {
        stageNum += 1;
        score += 150;
        ctxApi.sfx.win();
        buildBricks(stageNum);
        resetBallOnPaddle();
        syncHud();
      }
    }

    function draw() {
      const light = isLightTheme();
      ctx.fillStyle = light ? '#F2F5FA' : '#121821';
      ctx.fillRect(0, 0, W, H);

      // Subtle arena frame lines
      ctx.strokeStyle = light ? 'rgba(15,23,42,0.08)' : 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 2;
      ctx.strokeRect(1, 1, W - 2, H - 2);

      // Bricks
      for (const br of bricks) {
        ctx.fillStyle = br.color;
        roundedRect(ctx, br.x, br.y, br.w, br.h, 6);
        ctx.fill();
        if (br.hp > 1) {
          ctx.strokeStyle = 'rgba(255,255,255,0.75)';
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 11px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(String(br.hp), br.x + br.w / 2, br.y + br.h / 2 + 1);
        }
      }

      // Power-ups
      for (const p of powerups) {
        ctx.fillStyle = p.kind === 'FIRE' ? '#E04F44' : p.kind === 'WIDE' ? '#2573D9' : p.kind === 'MULTI' ? '#E59524' : '#159968';
        roundedRect(ctx, p.x - p.w / 2, p.y, p.w, p.h, 10);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(p.kind, p.x, p.y + p.h / 2 + 1);
      }

      // Paddle
      ctx.fillStyle = paddle.wideTimer > 0 ? '#159968' : '#2573D9';
      roundedRect(ctx, paddle.x, paddle.y, paddle.w, paddle.h, 7);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      roundedRect(ctx, paddle.x + 8, paddle.y + 2, paddle.w - 16, 4, 2);
      ctx.fill();

      // Particles
      for (const p of particles) {
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - 3, p.y - 3, 6, 6);
      }
      ctx.globalAlpha = 1;

      // Balls
      for (const b of balls) {
        ctx.fillStyle = fireTimer > 0 ? '#E04F44' : (light ? '#1D2939' : '#F8FAFC');
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
        if (fireTimer > 0) {
          ctx.strokeStyle = '#F7C948';
          ctx.lineWidth = 2.5;
          ctx.stroke();
        }
      }
    }

    function loop(ts) {
      if (destroyed) return;
      if (!lastTs) lastTs = ts;
      const dt = Math.min(0.04, (ts - lastTs) / 1000);
      lastTs = ts;
      step(dt);
      draw();
      rafId = requestAnimationFrame(loop);
    }

    function movePaddleToClientX(clientX) {
      const rect = canvas.getBoundingClientRect();
      const x = ((clientX - rect.left) / rect.width) * W;
      paddle.x = Math.max(8, Math.min(W - paddle.w - 8, x - paddle.w / 2));
    }

    canvas.addEventListener('pointerdown', (e) => {
      movePaddleToClientX(e.clientX);
      launch();
    });
    canvas.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'mouse' || e.buttons > 0) movePaddleToClientX(e.clientX);
    });

    leftBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); holdDir = -1; });
    rightBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); holdDir = 1; });
    const stopHold = () => { holdDir = 0; };
    window.addEventListener('pointerup', stopHold);
    window.addEventListener('pointercancel', stopHold);
    launchBtn.addEventListener('click', launch);

    function onKeyDown(e) {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') { e.preventDefault(); keys.left = true; }
      else if (e.code === 'ArrowRight' || e.code === 'KeyD') { e.preventDefault(); keys.right = true; }
      else if (e.code === 'Space') { e.preventDefault(); launch(); }
    }
    function onKeyUp(e) {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = false;
      else if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = false;
    }
    function onTheme() {
      ctx = setupHiDPICanvas(canvas, W, H);
      draw();
    }

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('themechange', onTheme);

    resetState();
    rafId = requestAnimationFrame(loop);

    return {
      modes: Object.entries(MODES).map(([id, m]) => ({ id, label: m.label })),
      getMode: () => mode,
      setMode(nextMode) {
        if (!MODES[nextMode]) return;
        mode = nextMode;
        resetState();
      },
      restart: resetState,
      togglePause() {
        paused = !paused;
        syncHud();
        return paused;
      },
      destroy() {
        destroyed = true;
        if (rafId) cancelAnimationFrame(rafId);
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('keyup', onKeyUp);
        window.removeEventListener('pointerup', stopHold);
        window.removeEventListener('pointercancel', stopHold);
        window.removeEventListener('themechange', onTheme);
      },
    };
  }

  /* =========================================================================
   * GAME 4: CROWN MERGE 2048+ (Logic & Numbers • 5x5 & 4x4 + Undo)
   * ========================================================================= */
  function createCrownMerge(container, ctxApi) {
    const Logic = ctxApi.engine.CrownMergeLogic;
    const MODES = {
      relaxed: { label: '5×5 Relaxed (5 Undos)', size: 5, undos: 5 },
      standard: { label: '4×4 Classic (3 Undos)', size: 4, undos: 3 },
      master: { label: '4×4 Pro (No Undo)', size: 4, undos: 0 },
    };

    const TILE_STYLES = {
      0: { bg: 'transparent', fg: 'transparent' },
      2: { bg: '#EFE6D8', fg: '#3E362C' },
      4: { bg: '#EAD6B3', fg: '#3E362C' },
      8: { bg: '#E59546', fg: '#FFFFFF' },
      16: { bg: '#E0703B', fg: '#FFFFFF' },
      32: { bg: '#D95338', fg: '#FFFFFF' },
      64: { bg: '#C63D34', fg: '#FFFFFF' },
      128: { bg: '#E2B43E', fg: '#FFFFFF' },
      256: { bg: '#D59C23', fg: '#FFFFFF' },
      512: { bg: '#199A6B', fg: '#FFFFFF' },
      1024: { bg: '#1C78C0', fg: '#FFFFFF' },
      2048: { bg: '#1B4E9B', fg: '#FFFFFF' },
      4096: { bg: '#1E293B', fg: '#F7C948' },
    };

    let mode = ctxApi.initialMode && MODES[ctxApi.initialMode] ? ctxApi.initialMode : 'relaxed';
    let grid = [];
    let score = 0;
    let undosLeft = MODES[mode].undos;
    let history = [];
    let reached2048 = false;
    let overlayEl = null;

    const stage = el('div', { className: 'fg-puzzle-stage' });
    const hud = el('div', { className: 'fg-inline-hud' });
    const maxTileEl = el('span', { className: 'fg-hud-pill', id: 'cm-max-tile' });
    const undoBtn = el('button', {
      type: 'button',
      id: 'cm-undo-btn',
      className: 'fg-btn fg-btn-secondary',
      onClick: undoMove,
    });
    hud.append(maxTileEl, undoBtn);

    const boardWrap = el('div', { className: 'fg-cm-wrap' });
    const boardEl = el('div', { className: 'fg-cm-board', id: 'cm-board', style: { touchAction: 'none' } });
    boardWrap.appendChild(boardEl);

    const dpad = el('div', { className: 'fg-dpad' }, [
      el('div'),
      el('button', { type: 'button', id: 'cm-up', className: 'fg-btn fg-btn-secondary fg-dpad-btn', textContent: '▲', 'aria-label': 'Slide up', onClick: () => doMove('up') }),
      el('div'),
      el('button', { type: 'button', id: 'cm-left', className: 'fg-btn fg-btn-secondary fg-dpad-btn', textContent: '◀', 'aria-label': 'Slide left', onClick: () => doMove('left') }),
      el('button', { type: 'button', id: 'cm-down', className: 'fg-btn fg-btn-secondary fg-dpad-btn', textContent: '▼', 'aria-label': 'Slide down', onClick: () => doMove('down') }),
      el('button', { type: 'button', id: 'cm-right', className: 'fg-btn fg-btn-secondary fg-dpad-btn', textContent: '▶', 'aria-label': 'Slide right', onClick: () => doMove('right') }),
    ]);

    const hintEl = el('p', {
      className: 'fg-hud-note',
      textContent: 'Swipe on the board, use arrow buttons, or press Arrow Keys / WASD.',
    });

    stage.append(hud, boardWrap, dpad, hintEl);
    container.appendChild(stage);

    function resetState() {
      if (overlayEl) {
        overlayEl.remove();
        overlayEl = null;
      }
      const cfg = MODES[mode];
      grid = Logic.createGrid(cfg.size);
      grid = Logic.spawnTile(grid).grid;
      grid = Logic.spawnTile(grid).grid;
      score = 0;
      undosLeft = cfg.undos;
      history = [];
      reached2048 = false;
      ctxApi.onScoreUpdate(0);
      render();
    }

    function undoMove() {
      if (undosLeft <= 0 || history.length === 0) return;
      if (overlayEl) {
        overlayEl.remove();
        overlayEl = null;
      }
      const snap = history.pop();
      grid = snap.grid;
      score = snap.score;
      undosLeft -= 1;
      ctxApi.sfx.tap();
      ctxApi.onScoreUpdate(score);
      render();
    }

    function doMove(dir) {
      if (overlayEl) return;
      const res = Logic.move(grid, dir);
      if (!res.moved) return;

      history.push({ grid: Logic.cloneGrid(grid), score });
      if (history.length > 10) history.shift();

      grid = Logic.spawnTile(res.grid).grid;
      score += res.gained;
      ctxApi.onScoreUpdate(score);
      if (res.gained > 0) ctxApi.sfx.pop();
      else ctxApi.sfx.tap();

      const maxVal = Logic.maxTile(grid);
      if (!reached2048 && maxVal >= 2048) {
        reached2048 = true;
        ctxApi.sfx.win();
      }

      render(res.mergedCoords);

      if (!Logic.hasMovesLeft(grid)) {
        const stars = starCountFor(maxVal, [128, 512, 2048]);
        const saved = ctxApi.onGameOver(score, stars);
        ctxApi.sfx.over();
        overlayEl = createGameOverOverlay(
          maxVal >= 2048 ? 'Crown Champion!' : 'Board Full',
          `Score ${score} • Highest tile ${maxVal}.`,
          stars,
          saved.isNewBest,
          resetState
        );
        boardWrap.appendChild(overlayEl);
      }
    }

    function render(mergedCoords = []) {
      const size = MODES[mode].size;
      const mergedSet = new Set(mergedCoords.map(([r, c]) => r + ',' + c));
      boardEl.style.gridTemplateColumns = `repeat(${size}, minmax(0, 1fr))`;
      boardEl.innerHTML = '';

      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          const val = grid[r][c];
          const st = TILE_STYLES[val] || TILE_STYLES[4096];
          const tile = el('div', {
            className: 'fg-cm-tile' + (val > 0 ? ' fg-cm-tile-filled' : '') + (mergedSet.has(r + ',' + c) ? ' fg-cm-pop' : ''),
            textContent: val > 0 ? String(val) : '',
          });
          if (val > 0) {
            tile.style.background = st.bg;
            tile.style.color = st.fg;
            tile.style.fontSize = val >= 1024 ? '18px' : val >= 128 ? '22px' : '26px';
          }
          boardEl.appendChild(tile);
        }
      }
      maxTileEl.textContent = `Top Tile: ${Logic.maxTile(grid)}`;
      undoBtn.textContent = `Undo (${undosLeft})`;
      undoBtn.disabled = undosLeft <= 0 || history.length === 0;
    }

    let swipeStart = null;
    boardEl.addEventListener('pointerdown', (e) => {
      swipeStart = { x: e.clientX, y: e.clientY };
    });
    boardEl.addEventListener('pointerup', (e) => {
      if (!swipeStart) return;
      const dx = e.clientX - swipeStart.x;
      const dy = e.clientY - swipeStart.y;
      swipeStart = null;
      if (Math.abs(dx) < 24 && Math.abs(dy) < 24) return;
      if (Math.abs(dx) > Math.abs(dy)) doMove(dx > 0 ? 'right' : 'left');
      else doMove(dy > 0 ? 'down' : 'up');
    });

    function onKey(e) {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      const map = {
        ArrowUp: 'up', KeyW: 'up',
        ArrowDown: 'down', KeyS: 'down',
        ArrowLeft: 'left', KeyA: 'left',
        ArrowRight: 'right', KeyD: 'right',
      };
      if (map[e.code]) {
        e.preventDefault();
        doMove(map[e.code]);
      }
    }
    window.addEventListener('keydown', onKey);
    resetState();

    return {
      modes: Object.entries(MODES).map(([id, m]) => ({ id, label: m.label })),
      getMode: () => mode,
      setMode(nextMode) {
        if (!MODES[nextMode]) return;
        mode = nextMode;
        resetState();
      },
      restart: resetState,
      togglePause: () => false,
      destroy() {
        window.removeEventListener('keydown', onKey);
      },
    };
  }

  /* =========================================================================
   * GAME 5: FOUR-IN-A-ROW ARENA (Family Board & AI Minimax • 1–2P)
   * ========================================================================= */
  function createFourInARow(container, ctxApi) {
    const Logic = ctxApi.engine.FourInARowLogic;
    const MODES = {
      easy: { label: 'vs Kids Bot (Easy)' },
      medium: { label: 'vs Smart Bot' },
      master: { label: 'vs Grandmaster AI' },
      'two-player': { label: '2 Players (Pass & Play)' },
    };

    let mode = ctxApi.initialMode && MODES[ctxApi.initialMode] ? ctxApi.initialMode : 'easy';
    let grid = Logic.createGrid();
    let currentPlayer = 1;
    let hoverCol = 3;
    let aiBusy = false;
    let winCells = new Set();
    let matchDone = false;
    let scores = { p1: 0, draws: 0, p2: 0 };
    let aiTimer = null;

    const stage = el('div', { className: 'fg-puzzle-stage' });
    const scoreboard = el('div', { className: 'fg-inline-hud' });
    const p1El = el('span', { className: 'fg-hud-pill fg-pill-coral', id: 'fiar-p1' });
    const drawEl = el('span', { className: 'fg-hud-pill', id: 'fiar-draws' });
    const p2El = el('span', { className: 'fg-hud-pill fg-pill-amber', id: 'fiar-p2' });
    scoreboard.append(p1El, drawEl, p2El);

    const turnBanner = el('div', { className: 'fg-hud-note', id: 'fiar-turn' });
    const colBtnsRow = el('div', { className: 'fg-fiar-colbar', id: 'fiar-colbar' });
    const boardEl = el('div', { className: 'fg-fiar-board', id: 'fiar-board', role: 'grid', 'aria-label': 'Four in a Row board' });
    const hintEl = el('p', {
      className: 'fg-hud-note',
      textContent: 'Tap any column to drop a disc (Keyboard: 1–7, or Left/Right + Enter).',
    });

    stage.append(scoreboard, turnBanner, colBtnsRow, boardEl, hintEl);
    container.appendChild(stage);

    function oppName() {
      if (mode === 'two-player') return 'Player 2';
      if (mode === 'easy') return 'Kids Bot';
      if (mode === 'master') return 'Grandmaster AI';
      return 'Smart Bot';
    }

    function resetBoard() {
      if (aiTimer) {
        clearTimeout(aiTimer);
        aiTimer = null;
      }
      grid = Logic.createGrid();
      currentPlayer = 1;
      aiBusy = false;
      matchDone = false;
      winCells.clear();
      render();
    }

    function finishMatch(res) {
      matchDone = true;
      winCells = new Set(res.cells.map(([r, c]) => r + ',' + c));
      if (res.winner === 1) {
        scores.p1 += 1;
        const pts = scores.p1 * 100;
        const stars = mode === 'master' ? 3 : mode === 'medium' ? 2 : 1;
        ctxApi.onGameOver(pts, stars);
        ctxApi.sfx.win();
      } else if (res.winner === 2) {
        scores.p2 += 1;
        ctxApi.sfx.over();
      } else {
        scores.draws += 1;
        ctxApi.sfx.pop();
      }
      ctxApi.onScoreUpdate(scores.p1 * 100);
      render(res.winner);
    }

    function playColumn(col, isAI = false) {
      if (matchDone || (aiBusy && !isAI)) return;
      const drop = Logic.dropDisc(grid, col, currentPlayer);
      if (!drop.ok) return;
      grid = drop.grid;
      ctxApi.sfx.bounce();

      const res = Logic.checkWinner(grid);
      if (res.winner !== 0) {
        finishMatch(res);
        return;
      }

      currentPlayer = currentPlayer === 1 ? 2 : 1;
      render(0, { r: drop.row, c: drop.col });

      if (mode !== 'two-player' && currentPlayer === 2 && !matchDone) {
        aiBusy = true;
        turnBanner.textContent = `${oppName()} is thinking...`;
        aiTimer = setTimeout(() => {
          const aiCol = Logic.chooseAIMove(grid, mode, 2);
          aiBusy = false;
          if (aiCol !== -1) playColumn(aiCol, true);
        }, mode === 'master' ? 240 : 320);
      }
    }

    function render(winner = 0, lastDrop = null) {
      p1El.textContent = `P1 Coral: ${scores.p1}`;
      drawEl.textContent = `Draws: ${scores.draws}`;
      p2El.textContent = `${oppName()}: ${scores.p2}`;

      if (matchDone) {
        if (winner === 'draw') turnBanner.textContent = "It's a Draw! Press Restart for next round.";
        else if (winner === 1) turnBanner.textContent = 'Player 1 Wins! Connect-4 achieved!';
        else turnBanner.textContent = `${oppName()} Wins! Try again!`;
      } else {
        turnBanner.textContent = currentPlayer === 1 ? "Player 1's Turn (Coral)" : `${oppName()}'s Turn (Gold)`;
      }

      colBtnsRow.innerHTML = '';
      for (let c = 0; c < 7; c++) {
        const disabled = matchDone || aiBusy || grid[0][c] !== 0;
        const btn = el('button', {
          type: 'button',
          id: `fiar-col-${c}`,
          className: 'fg-fiar-colbtn' + (hoverCol === c && !disabled ? ' fg-fiar-colbtn-active' : ''),
          textContent: `↓ ${c + 1}`,
          disabled,
          'aria-label': `Drop disc in column ${c + 1}`,
          onPointerenter: () => { hoverCol = c; renderColHighlights(); },
          onClick: () => playColumn(c),
        });
        if (!disabled && hoverCol === c) {
          btn.style.background = currentPlayer === 1 ? '#E04F44' : '#E59524';
          btn.style.color = '#FFFFFF';
        }
        colBtnsRow.appendChild(btn);
      }

      boardEl.innerHTML = '';
      for (let r = 0; r < 6; r++) {
        for (let c = 0; c < 7; c++) {
          const val = grid[r][c];
          const isWin = winCells.has(r + ',' + c);
          const isLast = lastDrop && lastDrop.r === r && lastDrop.c === c;
          const slot = el('button', {
            type: 'button',
            className: 'fg-fiar-slot',
            'aria-label': `Column ${c + 1}, Row ${r + 1}`,
            onPointerenter: () => { hoverCol = c; renderColHighlights(); },
            onClick: () => playColumn(c),
          });
          const disc = el('span', {
            className:
              'fg-fiar-disc' +
              (val === 1 ? ' fg-fiar-p1' : val === 2 ? ' fg-fiar-p2' : '') +
              (isWin ? ' fg-fiar-win' : '') +
              (isLast ? ' fg-fiar-drop' : ''),
          });
          slot.appendChild(disc);
          boardEl.appendChild(slot);
        }
      }
    }

    function renderColHighlights() {
      const btns = colBtnsRow.children;
      for (let c = 0; c < btns.length; c++) {
        const b = btns[c];
        const disabled = b.disabled;
        b.classList.toggle('fg-fiar-colbtn-active', !disabled && hoverCol === c);
        if (!disabled && hoverCol === c) {
          b.style.background = currentPlayer === 1 ? '#E04F44' : '#E59524';
          b.style.color = '#FFFFFF';
        } else {
          b.style.background = '';
          b.style.color = '';
        }
      }
    }

    function onKey(e) {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      if (e.key >= '1' && e.key <= '7') {
        playColumn(Number(e.key) - 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        hoverCol = Math.max(0, hoverCol - 1);
        renderColHighlights();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        hoverCol = Math.min(6, hoverCol + 1);
        renderColHighlights();
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        playColumn(hoverCol);
      }
    }

    window.addEventListener('keydown', onKey);
    resetBoard();

    return {
      modes: Object.entries(MODES).map(([id, m]) => ({ id, label: m.label })),
      getMode: () => mode,
      setMode(nextMode) {
        if (!MODES[nextMode]) return;
        mode = nextMode;
        resetBoard();
      },
      restart: resetBoard,
      togglePause: () => false,
      destroy() {
        if (aiTimer) clearTimeout(aiTimer);
        window.removeEventListener('keydown', onKey);
      },
    };
  }

  return {
    createSkyGlider,
    createBlockCraft,
    createPrismBreaker,
    createCrownMerge,
    createFourInARow,
  };
});
