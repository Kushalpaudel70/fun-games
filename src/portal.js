/* Fun Games Portal UI Controller — Cloud Auth, Saved Scores, Leaderboard & 1,000+ Registry */
(function (root) {
  'use strict';

  const COVERS = {
    'sky-glider': `<svg viewBox="0 0 320 180" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Sky Glider Deluxe artwork">
      <defs>
        <linearGradient id="sgBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2573D9"/><stop offset="68%" stop-color="#76B9E8"/><stop offset="100%" stop-color="#F6DFB0"/></linearGradient>
      </defs>
      <rect width="320" height="180" fill="url(#sgBg)"/>
      <circle cx="268" cy="42" r="22" fill="#FFE6A3"/>
      <g fill="rgba(255,255,255,0.68)"><circle cx="52" cy="46" r="14"/><circle cx="68" cy="40" r="18"/><circle cx="88" cy="47" r="12"/><circle cx="195" cy="70" r="12"/><circle cx="210" cy="66" r="15"/></g>
      <rect x="190" y="0" width="38" height="54" rx="6" fill="#159968"/><rect x="184" y="42" width="50" height="14" rx="4" fill="#0F6B49"/>
      <rect x="190" y="124" width="38" height="56" rx="6" fill="#159968"/><rect x="184" y="120" width="50" height="14" rx="4" fill="#0F6B49"/>
      <polygon points="209,79 213,88 223,89 215,95 218,105 209,99 200,105 203,95 195,89 205,88" fill="#F7C948" stroke="#9E6200" stroke-width="1.5"/>
      <g transform="translate(106,88) rotate(-10)">
        <polygon points="-24,0 -10,-12 -10,8" fill="#B8342A"/>
        <rect x="-18" y="-14" width="38" height="28" rx="14" fill="#E04F44" stroke="#7A1F18" stroke-width="2"/>
        <rect x="-8" y="2" width="22" height="9" rx="4.5" fill="#F7C948"/>
        <circle cx="9" cy="-4" r="6" fill="#FFFDF7"/><circle cx="11" cy="-4" r="2.8" fill="#1B2430"/>
        <polygon points="18,-2 28,4 18,8" fill="#E59524"/>
      </g>
      <rect x="0" y="160" width="320" height="20" fill="#C98A3E"/><rect x="0" y="156" width="320" height="8" fill="#2A9D68"/>
    </svg>`,

    'block-craft': `<svg viewBox="0 0 320 180" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Block Craft 8x8 artwork">
      <rect width="320" height="180" fill="#1D2736"/>
      <rect x="74" y="16" width="172" height="148" rx="12" fill="#2A374C"/>
      <g transform="translate(88,26)">
        <rect x="0" y="0" width="28" height="28" rx="5" fill="#3A4A63"/><rect x="34" y="0" width="28" height="28" rx="5" fill="#E59524"/><rect x="68" y="0" width="28" height="28" rx="5" fill="#E59524"/><rect x="102" y="0" width="28" height="28" rx="5" fill="#3A4A63"/>
        <rect x="0" y="34" width="28" height="28" rx="5" fill="#2573D9"/><rect x="34" y="34" width="28" height="28" rx="5" fill="#E59524"/><rect x="68" y="34" width="28" height="28" rx="5" fill="#159968"/><rect x="102" y="34" width="28" height="28" rx="5" fill="#159968"/>
        <rect x="0" y="68" width="28" height="28" rx="5" fill="#2573D9"/><rect x="34" y="68" width="28" height="28" rx="5" fill="#2573D9"/><rect x="68" y="68" width="28" height="28" rx="5" fill="#E04F44"/><rect x="102" y="68" width="28" height="28" rx="5" fill="#159968"/>
        <rect x="0" y="102" width="28" height="28" rx="5" fill="#E04F44"/><rect x="34" y="102" width="28" height="28" rx="5" fill="#E04F44"/><rect x="68" y="102" width="28" height="28" rx="5" fill="#E04F44"/><rect x="102" y="102" width="28" height="28" rx="5" fill="#D96B27"/>
      </g>
      <g fill="#F7C948" opacity="0.9"><circle cx="48" cy="52" r="5"/><circle cx="272" cy="118" r="6"/><rect x="34" y="114" width="18" height="18" rx="4" fill="#159968"/><rect x="264" y="42" width="18" height="18" rx="4" fill="#E04F44"/></g>
    </svg>`,

    'prism-breaker': `<svg viewBox="0 0 320 180" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Prism Breaker artwork">
      <rect width="320" height="180" fill="#16202E"/>
      <g>
        <rect x="26" y="22" width="50" height="16" rx="4" fill="#E04F44"/><rect x="82" y="22" width="50" height="16" rx="4" fill="#E59524"/><rect x="138" y="22" width="50" height="16" rx="4" fill="#159968"/><rect x="194" y="22" width="50" height="16" rx="4" fill="#2573D9"/><rect x="250" y="22" width="44" height="16" rx="4" fill="#D96B27"/>
        <rect x="26" y="44" width="50" height="16" rx="4" fill="#E59524"/><rect x="82" y="44" width="50" height="16" rx="4" fill="#159968"/><rect x="138" y="44" width="50" height="16" rx="4" fill="#2573D9"/><rect x="194" y="44" width="50" height="16" rx="4" fill="#D96B27"/><rect x="250" y="44" width="44" height="16" rx="4" fill="#E04F44"/>
        <rect x="82" y="66" width="50" height="16" rx="4" fill="#E04F44"/><rect x="194" y="66" width="50" height="16" rx="4" fill="#159968"/>
      </g>
      <line x1="164" y1="84" x2="128" y2="144" stroke="#F7C948" stroke-width="2" stroke-dasharray="5 5"/>
      <circle cx="164" cy="84" r="9" fill="#FFFDF7"/><circle cx="218" cy="108" r="7" fill="#E04F44" stroke="#F7C948" stroke-width="2"/>
      <rect x="108" y="146" width="96" height="14" rx="7" fill="#2573D9"/>
    </svg>`,

    'crown-merge': `<svg viewBox="0 0 320 180" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Crown Merge 2048+ artwork">
      <rect width="320" height="180" fill="#D8C8B4"/>
      <rect x="74" y="14" width="172" height="152" rx="14" fill="#9E8B76"/>
      <g font-family="sans-serif" font-weight="800" text-anchor="middle" dominant-baseline="central">
        <rect x="86" y="26" width="68" height="60" rx="8" fill="#159968"/><text x="120" y="56" font-size="22" fill="#FFFFFF">512</text>
        <rect x="166" y="26" width="68" height="60" rx="8" fill="#E0703B"/><text x="200" y="56" font-size="24" fill="#FFFFFF">16</text>
        <rect x="86" y="94" width="68" height="60" rx="8" fill="#EFE6D8"/><text x="120" y="124" font-size="24" fill="#3E362C">4</text>
        <rect x="166" y="94" width="68" height="60" rx="8" fill="#1B4E9B"/><text x="200" y="124" font-size="19" fill="#F7C948">2048</text>
      </g>
    </svg>`,

    'four-in-a-row': `<svg viewBox="0 0 320 180" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Four in a Row Arena artwork">
      <rect width="320" height="180" fill="#EFF3F9"/>
      <rect x="52" y="20" width="216" height="140" rx="16" fill="#2573D9"/>
      <g>
        <circle cx="88" cy="54" r="15" fill="#DCE6F5"/><circle cx="136" cy="54" r="15" fill="#DCE6F5"/><circle cx="184" cy="54" r="15" fill="#E59524"/><circle cx="232" cy="54" r="15" fill="#DCE6F5"/>
        <circle cx="88" cy="92" r="15" fill="#DCE6F5"/><circle cx="136" cy="92" r="15" fill="#E04F44"/><circle cx="184" cy="92" r="15" fill="#E59524"/><circle cx="232" cy="92" r="15" fill="#E04F44"/>
        <circle cx="88" cy="130" r="15" fill="#E04F44" stroke="#FFFFFF" stroke-width="3"/><circle cx="136" cy="130" r="15" fill="#E04F44" stroke="#FFFFFF" stroke-width="3"/><circle cx="184" cy="130" r="15" fill="#E04F44" stroke="#FFFFFF" stroke-width="3"/><circle cx="232" cy="130" r="15" fill="#E04F44" stroke="#FFFFFF" stroke-width="3"/>
      </g>
    </svg>`,
  };

  const BLUEPRINT_CATEGORIES = [
    { name: 'Brain & Puzzle', target: 220, color: '#2573D9', examples: 'Block Craft, Sudoku, Tangram, Nonogram, Match-3' },
    { name: 'Action & Arcade', target: 210, color: '#E04F44', examples: 'Sky Glider, Prism Breaker, Endless Runner, Space Dodger' },
    { name: 'Board & Card Classics', target: 170, color: '#D96B27', examples: 'Four-in-a-Row, Checkers, Chess, Ludo, Solitaire' },
    { name: 'Kids & Creative Studio', target: 150, color: '#E59524', examples: 'Memory Safari, Coloring Pad, Shape Builder, Rhythm' },
    { name: 'Words, Math & Trivia', target: 140, color: '#159968', examples: 'Word Hunt, Crossword, Speed Math, World Flags' },
    { name: 'Seniors & Relaxed Zen', target: 110, color: '#1C78C0', examples: 'Mahjong Pairs, Jigsaw, 5×5 Merge, Calm Coloring' },
  ];

  function createPortal(rootEl) {
    const Engine = root.FunGamesEngine;
    const Playable = root.FunGamesPlayable;
    const CloudLib = root.FunGamesFirebase || null;

    // UI-only sound preference (in-memory; cloud scores/votes persist strictly under signed-in user)
    let soundEnabled = true;
    const soundStoreAdapter = {
      isSoundEnabled: () => soundEnabled,
    };
    const sfx = new Engine.SoundFX(soundStoreAdapter);
    const registry = new Engine.GameRegistry();

    const cloudState = {
      user: null,
      ready: !CloudLib,
      ownScores: {},
      leaderboard: [],
      votes: [],
      lastError: null,
    };

    let pendingUnsavedRound = null; // { gameId, score, stars } when visitor finishes a round signed out
    let authNotice = null; // { message, standaloneUrl }
    let leaderboardFilter = 'all';

    // Register Milestone 1: 5 Fully Playable Flagship Games
    registry.register({
      id: 'sky-glider',
      number: '001',
      title: 'Sky Glider Deluxe',
      subtitle: 'Tap to soar through changing skies, collect golden stars & shields, and beat your best distance.',
      category: 'Action & Reflex',
      ageGroup: 'all',
      ageLabel: 'Ages 4–99',
      players: '1P',
      controls: 'Tap • Mouse • Space/Up',
      accent: '#2573D9',
      tags: ['kids', 'arcade', 'action', 'relax'],
      playable: true,
      rules: 'Tap the canvas, FLAP button, or press Space to fly through green sky gates. Collect Stars (+5) and Emerald Shields!',
      cover: COVERS['sky-glider'],
      factory: Playable.createSkyGlider,
    });

    registry.register({
      id: 'block-craft',
      number: '002',
      title: 'Block Craft 8×8',
      subtitle: 'Untimed brain puzzle — drop colorful blocks, shatter full rows & columns together, and chain combos.',
      category: 'Brain & Puzzle',
      ageGroup: 'all',
      ageLabel: 'Ages 6–99',
      players: '1P • Zen',
      controls: 'Tap or Drag • Arrows + Enter',
      accent: '#D96B27',
      tags: ['kids', 'puzzle', 'seniors', 'relax'],
      playable: true,
      rules: 'Select or drag a piece from the tray onto the 8×8 board. Fill any complete row or column to clear it and score combos.',
      cover: COVERS['block-craft'],
      factory: Playable.createBlockCraft,
    });

    registry.register({
      id: 'prism-breaker',
      number: '003',
      title: 'Prism Breaker',
      subtitle: '5 handcrafted brick stages packed with Multiball, Wide Paddle, Fireball, and extra heart capsules.',
      category: 'Arcade Physics',
      ageGroup: 'all',
      ageLabel: 'Ages 5–99',
      players: '1P',
      controls: 'Drag Paddle • Touch Buttons • A/D',
      accent: '#E04F44',
      tags: ['kids', 'arcade', 'action'],
      playable: true,
      rules: 'Move the paddle to keep the ball in play, shatter all prism bricks, and catch falling WIDE, MULTI, FIRE, and +HEART capsules.',
      cover: COVERS['prism-breaker'],
      factory: Playable.createPrismBreaker,
    });

    registry.register({
      id: 'crown-merge',
      number: '004',
      title: 'Crown Merge 2048+',
      subtitle: 'Slide matching number tiles to build 2048, 4096 & beyond — includes forgiving 5×5 Relaxed mode + Undo.',
      category: 'Logic & Numbers',
      ageGroup: 'all',
      ageLabel: 'Ages 7–99',
      players: '1P',
      controls: 'Swipe • D-Pad • Arrows/WASD',
      accent: '#159968',
      tags: ['puzzle', 'seniors', 'relax'],
      playable: true,
      rules: 'Swipe or press arrow keys to slide every tile. Matching numbers merge into double value — reach 2048 and keep going!',
      cover: COVERS['crown-merge'],
      factory: Playable.createCrownMerge,
    });

    registry.register({
      id: 'four-in-a-row',
      number: '005',
      title: 'Four-in-a-Row Arena',
      subtitle: 'Drop coral & gold discs to connect 4! Play solo vs Kids Bot / Grandmaster AI, or 2-player family mode.',
      category: 'Board & Strategy',
      ageGroup: 'all',
      ageLabel: 'Ages 5–99',
      players: '1–2P',
      controls: 'Tap Column • Keys 1–7',
      accent: '#E59524',
      tags: ['kids', 'board', 'multiplayer', 'seniors', 'puzzle'],
      playable: true,
      rules: 'Take turns dropping discs into the 7 columns. Connect 4 horizontally, vertically, or diagonally to win the round.',
      cover: COVERS['four-in-a-row'],
      factory: Playable.createFourInARow,
    });

    // Register Wave 2 Slate (Games 006–010)
    const WAVE2 = [
      { id: 'memory-safari', number: '006', title: 'Memory Match Safari', subtitle: 'Flip illustrated animal cards with 4×3 Kids, 4×4 Family, and 6×4 Master rounds.', category: 'Kids & Memory', ageLabel: 'Ages 4–99', accent: '#E59524', tags: ['kids', 'seniors', 'puzzle'] },
      { id: 'sudoku-zen', number: '007', title: 'Sudoku Zen Master', subtitle: 'Unlimited generated 6×6 & 9×9 puzzles with smart hints, pencil notes & calm mode.', category: 'Brain & Puzzle', ageLabel: 'Ages 8–99', accent: '#2573D9', tags: ['puzzle', 'seniors'] },
      { id: 'word-hunt', number: '008', title: 'Word Hunt Arena', subtitle: 'Daily word guessing & word search puzzles built for vocab growth across all ages.', category: 'Words & Trivia', ageLabel: 'Ages 7–99', accent: '#159968', tags: ['puzzle', 'kids'] },
      { id: 'snake-deluxe', number: '009', title: 'Classic Snake Deluxe', subtitle: 'Smooth modern arcade snake with wrap-around Relaxed walls & speed bonus fruits.', category: 'Arcade Classic', ageLabel: 'Ages 5–99', accent: '#E04F44', tags: ['arcade', 'kids'] },
      { id: 'royal-checkers', number: '010', title: 'Royal Checkers Club', subtitle: 'Classic 8×8 draughts vs smart bot or pass-and-play family board battles.', category: 'Board & Strategy', ageLabel: 'Ages 6–99', accent: '#D96B27', tags: ['board', 'multiplayer', 'seniors'] },
    ];
    for (const w of WAVE2) {
      registry.register(Object.assign({}, w, { playable: false, ageGroup: 'all', players: '1–2P', controls: 'Wave 2 Queue' }));
    }

    let currentView = 'lobby';
    let activeFilter = 'all';
    let searchQuery = '';
    let activeGameDef = null;
    let activeGameInstance = null;
    let spotlightId = 'sky-glider';

    rootEl.innerHTML = `
      <div class="fg-app">
        <header class="fg-header">
          <div class="fg-brand">
            <div class="fg-logo-mark" aria-hidden="true">
              <svg viewBox="0 0 36 36" width="28" height="28"><rect width="36" height="36" rx="10" fill="#E04F44"/><circle cx="13" cy="18" r="5" fill="#FFFDF7"/><rect x="21" y="13" width="6" height="10" rx="3" fill="#F7C948"/></svg>
            </div>
            <div>
              <h1 class="fg-title">Fun Games</h1>
              <p class="fg-subtitle">Free Forever • Ages 4–99 • Growing to 1,000+ Games</p>
            </div>
          </div>
          <div class="fg-header-actions">
            <div class="fg-search-wrap">
              <input id="game-search-input" type="search" placeholder="Search games, genres, ages..." aria-label="Search games" class="fg-search-input" />
            </div>
            <span id="total-stars-badge" class="fg-stat-pill" title="Total stars earned">★ 0 / 15</span>
            <button type="button" id="sound-toggle-btn" class="fg-btn fg-btn-secondary" aria-pressed="true">Sound: On</button>
            <div id="auth-header-slot" class="fg-auth-slot"></div>
          </div>
        </header>

        <div id="auth-notice-banner" class="fg-notice fg-hidden" role="alert"></div>

        <main id="lobby-view" class="fg-lobby">
          <section id="hero-spotlight" class="fg-hero" aria-label="Featured Game"></section>

          <nav id="filter-strip" class="fg-filter-strip" aria-label="Game categories"></nav>

          <section id="playable-section" class="fg-section" aria-label="Playable Games">
            <div class="fg-section-head">
              <h2 id="grid-heading" class="fg-section-title">Playable Flagship Games (5 Ready)</h2>
              <span id="result-count" class="fg-section-meta">First 5 of 10 launch games live</span>
            </div>
            <div id="games-grid" class="fg-games-grid"></div>
          </section>

          <section id="leaderboard-section" class="fg-section" aria-label="Top Players Leaderboard"></section>

          <section id="roadmap-section" class="fg-section" aria-label="Wave 2 and 1000+ Library Roadmap">
            <div class="fg-section-head">
              <h2 class="fg-section-title">Next Up: Games #006–#010 (Wave 2 Queue)</h2>
              <span class="fg-section-meta">Sign in with Google to vote which games launch next</span>
            </div>
            <div id="wave2-grid" class="fg-wave2-grid"></div>

            <div class="fg-blueprint-card">
              <div class="fg-blueprint-head">
                <div>
                  <h3 class="fg-blueprint-title">1,000+ Free Game Library Plan</h3>
                  <p class="fg-blueprint-sub">Modular game catalog with instant search, age filters, and saved high scores built to expand past 1,000 free titles.</p>
                </div>
                <span class="fg-stat-pill" id="registry-capacity-pill">5 Live • 5 Queued • 1,000+ Target</span>
              </div>
              <div id="blueprint-bars" class="fg-blueprint-grid"></div>
            </div>
          </section>
        </main>

        <section id="theater-view" class="fg-theater fg-hidden" aria-label="Active Game Stage">
          <div class="fg-theater-topbar">
            <div class="fg-theater-left">
              <button type="button" id="back-to-lobby-btn" class="fg-btn fg-btn-secondary">← Lobby</button>
              <div>
                <h2 id="theater-title" class="fg-theater-title">Game</h2>
                <div id="theater-meta" class="fg-theater-meta"></div>
              </div>
            </div>
            <div class="fg-theater-right">
              <div class="fg-score-box">
                <span class="fg-score-label">Score</span>
                <span id="theater-score" class="fg-score-value">0</span>
              </div>
              <div class="fg-score-box">
                <span class="fg-score-label">Best</span>
                <span id="theater-best" class="fg-score-value">0</span>
              </div>
              <button type="button" id="theater-sound-btn" class="fg-btn fg-btn-secondary">Sound: On</button>
              <button type="button" id="theater-restart-btn" class="fg-btn fg-btn-primary">Restart</button>
            </div>
          </div>

          <div id="theater-save-bar" class="fg-save-bar fg-hidden"></div>

          <div class="fg-theater-controls">
            <div id="theater-modes" class="fg-mode-pills" role="group" aria-label="Difficulty and mode selector"></div>
            <p id="theater-rules" class="fg-theater-rules"></p>
          </div>

          <div id="theater-mount" class="fg-theater-mount"></div>
        </section>

        <footer class="fg-footer">
          <span>Fun Games — Play free online on phone, tablet &amp; desktop. Zero ads, zero paywalls.</span>
          <span id="footer-stats"></span>
        </footer>
      </div>
    `;

    const q = (s) => rootEl.querySelector(s);
    const refs = {
      lobbyView: q('#lobby-view'),
      theaterView: q('#theater-view'),
      searchInput: q('#game-search-input'),
      totalStars: q('#total-stars-badge'),
      soundBtn: q('#sound-toggle-btn'),
      theaterSoundBtn: q('#theater-sound-btn'),
      authSlot: q('#auth-header-slot'),
      authNotice: q('#auth-notice-banner'),
      heroSpotlight: q('#hero-spotlight'),
      filterStrip: q('#filter-strip'),
      gridHeading: q('#grid-heading'),
      resultCount: q('#result-count'),
      gamesGrid: q('#games-grid'),
      leaderboardSec: q('#leaderboard-section'),
      wave2Grid: q('#wave2-grid'),
      roadmapSection: q('#roadmap-section'),
      blueprintBars: q('#blueprint-bars'),
      backBtn: q('#back-to-lobby-btn'),
      theaterTitle: q('#theater-title'),
      theaterMeta: q('#theater-meta'),
      theaterScore: q('#theater-score'),
      theaterBest: q('#theater-best'),
      theaterRestart: q('#theater-restart-btn'),
      theaterSaveBar: q('#theater-save-bar'),
      theaterModes: q('#theater-modes'),
      theaterRules: q('#theater-rules'),
      theaterMount: q('#theater-mount'),
      footerStats: q('#footer-stats'),
    };

    const FILTERS = [
      { id: 'all', label: 'All Playable (5)' },
      { id: 'kids', label: 'Kids & Family (4+)' },
      { id: 'puzzle', label: 'Brain & Puzzle' },
      { id: 'arcade', label: 'Action & Arcade' },
      { id: 'board', label: 'Board & 2-Player' },
      { id: 'seniors', label: 'Seniors & Relax' },
      { id: 'roadmap', label: 'Wave 2 & 1,000+ Plan' },
    ];

    function getBest(gameId) {
      return Number((cloudState.ownScores[gameId] && cloudState.ownScores[gameId].bestScore) || 0);
    }

    function getStars(gameId) {
      return Number((cloudState.ownScores[gameId] && cloudState.ownScores[gameId].stars) || 0);
    }

    function getTotalStars() {
      return Object.values(cloudState.ownScores).reduce((sum, rec) => sum + Number(rec.stars || 0), 0);
    }

    function hasVotedWave2(gameId) {
      return cloudState.votes.includes(gameId);
    }

    function showAuthNotice(message, standaloneUrl) {
      authNotice = { message, standaloneUrl };
      renderAuthNotice();
    }

    function clearAuthNotice() {
      authNotice = null;
      renderAuthNotice();
    }

    function renderAuthNotice() {
      if (!authNotice) {
        refs.authNotice.classList.add('fg-hidden');
        refs.authNotice.innerHTML = '';
        return;
      }
      refs.authNotice.classList.remove('fg-hidden');
      refs.authNotice.innerHTML = '';
      const span = document.createElement('span');
      span.textContent = authNotice.message;
      refs.authNotice.appendChild(span);

      const actions = document.createElement('div');
      actions.className = 'fg-notice-actions';
      if (authNotice.standaloneUrl) {
        const a = document.createElement('a');
        a.href = authNotice.standaloneUrl;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.className = 'fg-btn fg-btn-primary';
        a.textContent = 'Open in Browser to Sign In';
        actions.appendChild(a);
      }
      const dismiss = document.createElement('button');
      dismiss.type = 'button';
      dismiss.className = 'fg-btn fg-btn-secondary';
      dismiss.textContent = 'Dismiss';
      dismiss.addEventListener('click', clearAuthNotice);
      actions.appendChild(dismiss);
      refs.authNotice.appendChild(actions);
    }

    async function handleSignInClick() {
      if (!cloud) return;
      clearAuthNotice();
      const res = await cloud.signInWithGoogle();
      if (res.redirected) return;
      if (!res.user && res.fallbackNeeded) {
        showAuthNotice(
          'Sign-in popup could not complete inside this window. Open Fun Games in a full browser tab to sign in with Google:',
          res.standaloneUrl || cloud.getStandaloneUrl()
        );
      } else if (!res.user && res.errorMessage) {
        showAuthNotice(`Could not sign in: ${res.errorMessage}`, cloud.getStandaloneUrl());
      } else if (res.user && pendingUnsavedRound) {
        const pending = pendingUnsavedRound;
        pendingUnsavedRound = null;
        await saveRoundToCloud(pending.gameId, pending.score, pending.stars);
      }
    }

    async function saveRoundToCloud(gameId, score, stars) {
      if (!cloud) return { isNewBest: false, best: score, stars };
      try {
        const res = await cloud.saveGameScore(gameId, score, stars);
        if (res && res.saved) {
          pendingUnsavedRound = null;
          renderSaveBar(`Saved score ${score} to your profile!`, false);
          return res;
        }
        if (res && res.authResult && res.authResult.fallbackNeeded) {
          showAuthNotice(
            'Open Fun Games in a full browser tab to sign in with Google and save your score:',
            res.authResult.standaloneUrl || cloud.getStandaloneUrl()
          );
        }
      } catch (err) {
        showAuthNotice(`Could not save score: ${err instanceof Error ? err.message : String(err)}`, null);
      }
      return { isNewBest: false, best: getBest(gameId), stars: getStars(gameId) };
    }

    function renderSaveBar(statusMsg, showSaveButton) {
      if (!statusMsg && !showSaveButton) {
        refs.theaterSaveBar.classList.add('fg-hidden');
        refs.theaterSaveBar.innerHTML = '';
        return;
      }
      refs.theaterSaveBar.classList.remove('fg-hidden');
      refs.theaterSaveBar.innerHTML = '';
      const txt = document.createElement('span');
      txt.textContent = statusMsg;
      refs.theaterSaveBar.appendChild(txt);
      if (showSaveButton && pendingUnsavedRound) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.id = 'save-score-google-btn';
        btn.className = 'fg-btn fg-btn-primary';
        btn.textContent = 'Save Score with Google';
        btn.addEventListener('click', () => {
          sfx.tap();
          handleSignInClick();
        });
        refs.theaterSaveBar.appendChild(btn);
      }
    }

    function renderAuthHeader() {
      refs.authSlot.innerHTML = '';
      if (!cloud) return;
      if (cloudState.user) {
        const name = (cloudState.user.displayName || 'Player').split(' ')[0].slice(0, 18);
        const badge = document.createElement('span');
        badge.className = 'fg-stat-pill';
        badge.id = 'auth-user-pill';
        badge.textContent = `Hi, ${name}`;
        const outBtn = document.createElement('button');
        outBtn.type = 'button';
        outBtn.id = 'auth-signout-btn';
        outBtn.className = 'fg-btn fg-btn-secondary';
        outBtn.textContent = 'Sign out';
        outBtn.addEventListener('click', () => {
          sfx.tap();
          cloud.signOutPlayer();
        });
        refs.authSlot.append(badge, outBtn);
      } else {
        const inBtn = document.createElement('button');
        inBtn.type = 'button';
        inBtn.id = 'auth-signin-btn';
        inBtn.className = 'fg-btn fg-btn-primary';
        inBtn.textContent = 'Sign in with Google';
        inBtn.addEventListener('click', () => {
          sfx.tap();
          handleSignInClick();
        });
        refs.authSlot.appendChild(inBtn);
      }
    }

    function syncSoundButtons() {
      const label = soundEnabled ? 'Sound: On' : 'Sound: Off';
      refs.soundBtn.textContent = label;
      refs.soundBtn.setAttribute('aria-pressed', String(soundEnabled));
      refs.theaterSoundBtn.textContent = label;
      refs.theaterSoundBtn.setAttribute('aria-pressed', String(soundEnabled));
    }

    function syncGlobalStats() {
      const playableCount = registry.countPlayable();
      const totalStars = getTotalStars();
      refs.totalStars.textContent = `★ ${totalStars} / ${playableCount * 3}`;
      refs.footerStats.textContent = `Catalog: ${registry.all().length} titles (${playableCount} playable now)`;
      if (activeGameDef) {
        const b = getBest(activeGameDef.id);
        if (b > Number(refs.theaterBest.textContent || 0)) {
          refs.theaterBest.textContent = String(b);
        }
      }
    }

    function renderHero() {
      const g = registry.get(spotlightId) || registry.all()[0];
      const best = getBest(g.id);
      const stars = getStars(g.id);
      refs.heroSpotlight.innerHTML = `
        <div class="fg-hero-copy">
          <div class="fg-hero-meta-row">
            <span class="fg-badge" style="background:${g.accent};color:#FFFFFF">#${g.number} • ${g.category}</span>
            <span class="fg-tag">${g.ageLabel}</span>
            <span class="fg-tag">${g.players}</span>
          </div>
          <h2 class="fg-hero-title">${g.title}</h2>
          <p class="fg-hero-desc">${g.subtitle}</p>
          <div class="fg-hero-info">
            <span>Controls: <strong>${g.controls}</strong></span>
            <span>Best: <strong>${best}</strong> • ${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</span>
          </div>
          <div class="fg-hero-actions">
            <button type="button" id="hero-play-btn" class="fg-btn fg-btn-primary">Play Free Now</button>
            <button type="button" id="hero-random-btn" class="fg-btn fg-btn-secondary">Random Fun Game</button>
          </div>
        </div>
        <div class="fg-hero-art">${g.cover}</div>
      `;
      refs.heroSpotlight.querySelector('#hero-play-btn').addEventListener('click', () => {
        sfx.tap();
        launchGame(g.id);
      });
      refs.heroSpotlight.querySelector('#hero-random-btn').addEventListener('click', () => {
        const playable = registry.all().filter((x) => x.playable);
        const pick = playable[Math.floor(Math.random() * playable.length)];
        sfx.powerup();
        launchGame(pick.id);
      });
    }

    function renderFilters() {
      refs.filterStrip.innerHTML = '';
      for (const f of FILTERS) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.id = `filter-btn-${f.id}`;
        btn.className = 'fg-filter-pill' + (activeFilter === f.id ? ' fg-filter-active' : '');
        btn.textContent = f.label;
        btn.addEventListener('click', () => {
          activeFilter = f.id;
          sfx.tap();
          renderFilters();
          renderGrid();
        });
        refs.filterStrip.appendChild(btn);
      }
    }

    function renderGameCard(g) {
      const best = getBest(g.id);
      const stars = getStars(g.id);
      const card = document.createElement('article');
      card.className = 'fg-card';
      card.innerHTML = `
        <div class="fg-card-art">${g.cover}</div>
        <div class="fg-card-body">
          <div class="fg-card-top">
            <span class="fg-card-cat" style="color:${g.accent}">${g.category}</span>
            <span class="fg-card-age">${g.ageLabel} • ${g.players}</span>
          </div>
          <h3 class="fg-card-title">${g.title}</h3>
          <p class="fg-card-sub">${g.subtitle}</p>
          <div class="fg-card-foot">
            <div class="fg-card-score">
              <span class="fg-stars" aria-label="${stars} out of 3 stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</span>
              <span>Best: ${best}</span>
            </div>
            <button type="button" id="play-btn-${g.id}" class="fg-btn fg-btn-primary">Play Now</button>
          </div>
        </div>
      `;
      card.querySelector(`#play-btn-${g.id}`).addEventListener('click', () => {
        sfx.tap();
        launchGame(g.id);
      });
      card.querySelector('.fg-card-art').addEventListener('click', () => {
        sfx.tap();
        launchGame(g.id);
      });
      return card;
    }

    function renderLeaderboard() {
      refs.leaderboardSec.innerHTML = '';
      if (!cloud) return;

      const head = document.createElement('div');
      head.className = 'fg-section-head';
      head.innerHTML = `<h2 class="fg-section-title">Community Leaderboard</h2><span class="fg-section-meta">Top scores across all 5 flagship games</span>`;
      refs.leaderboardSec.appendChild(head);

      const card = document.createElement('div');
      card.className = 'fg-leaderboard-card';

      if (!cloudState.user) {
        card.innerHTML = `
          <div class="fg-lb-cta">
            <div>
              <h3 class="fg-blueprint-title">Save Your High Scores &amp; Compete Worldwide</h3>
              <p class="fg-blueprint-sub">Play any game right away for free. Sign in with Google whenever you want to keep your personal bests, stars, and Wave 2 votes synced across devices.</p>
            </div>
            <button type="button" id="lb-signin-btn" class="fg-btn fg-btn-primary">Sign in with Google</button>
          </div>
        `;
        card.querySelector('#lb-signin-btn').addEventListener('click', () => {
          sfx.tap();
          handleSignInClick();
        });
        refs.leaderboardSec.appendChild(card);
        return;
      }

      const tabs = document.createElement('div');
      tabs.className = 'fg-mode-pills';
      const playableList = registry.all().filter((g) => g.playable);
      const lbOptions = [{ id: 'all', title: 'All Games' }].concat(playableList.map((g) => ({ id: g.id, title: g.title })));
      lbOptions.forEach((opt) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'fg-mode-pill' + (leaderboardFilter === opt.id ? ' fg-mode-active' : '');
        b.textContent = opt.title;
        b.addEventListener('click', () => {
          leaderboardFilter = opt.id;
          renderLeaderboard();
        });
        tabs.appendChild(b);
      });
      card.appendChild(tabs);

      const filtered = cloudState.leaderboard
        .filter((row) => leaderboardFilter === 'all' || row.gameId === leaderboardFilter)
        .slice(0, 10);

      if (filtered.length === 0) {
        const empty = document.createElement('p');
        empty.className = 'fg-blueprint-sub';
        empty.textContent = 'No scores posted yet for this selection — finish a round to claim the #1 spot!';
        card.appendChild(empty);
      } else {
        const table = document.createElement('div');
        table.className = 'fg-lb-list';
        filtered.forEach((row, idx) => {
          const gDef = registry.get(row.gameId);
          const isMe = cloudState.user && row.ownerId === cloudState.user.uid;
          const item = document.createElement('div');
          item.className = 'fg-lb-row' + (isMe ? ' fg-lb-me' : '');
          const rankEl = document.createElement('span');
          rankEl.className = 'fg-lb-rank';
          rankEl.textContent = `#${idx + 1}`;
          const nameEl = document.createElement('span');
          nameEl.className = 'fg-lb-name';
          nameEl.textContent = isMe ? `${row.playerName} (You)` : row.playerName;
          const gameEl = document.createElement('span');
          gameEl.className = 'fg-lb-game';
          gameEl.textContent = gDef ? gDef.title : row.gameId;
          const scoreEl = document.createElement('span');
          scoreEl.className = 'fg-lb-score';
          scoreEl.textContent = `${row.bestScore}  ${'★'.repeat(row.stars)}`;
          item.append(rankEl, nameEl, gameEl, scoreEl);
          table.appendChild(item);
        });
        card.appendChild(table);
      }

      refs.leaderboardSec.appendChild(card);
    }

    function renderWave2() {
      const res = registry.search({ filter: 'roadmap', pageSize: 20 });
      refs.wave2Grid.innerHTML = '';
      for (const g of res.items) {
        const voted = hasVotedWave2(g.id);
        const card = document.createElement('div');
        card.className = 'fg-wave2-card';
        card.innerHTML = `
          <div class="fg-wave2-top">
            <span class="fg-wave2-num" style="background:${g.accent};color:#FFFFFF">#${g.number}</span>
            <span class="fg-card-age">${g.ageLabel}</span>
          </div>
          <h3 class="fg-wave2-title">${g.title}</h3>
          <p class="fg-wave2-sub">${g.subtitle}</p>
          <div class="fg-wave2-foot">
            <span class="fg-wave2-tag">${g.category}</span>
            <button type="button" id="vote-btn-${g.id}" class="fg-btn ${voted ? 'fg-btn-jade' : 'fg-btn-secondary'}">
              ${voted ? '✓ Voted Next' : 'Vote Next'}
            </button>
          </div>
        `;
        card.querySelector(`#vote-btn-${g.id}`).addEventListener('click', async () => {
          sfx.pop();
          if (!cloud) return;
          try {
            const r = await cloud.toggleWave2Vote(g.id);
            if (r && r.authResult && r.authResult.fallbackNeeded) {
              showAuthNotice(
                'Open Fun Games in a full browser tab to sign in with Google and save your vote:',
                r.authResult.standaloneUrl || cloud.getStandaloneUrl()
              );
            }
          } catch (err) {
            showAuthNotice(`Could not save vote: ${err instanceof Error ? err.message : String(err)}`, null);
          }
        });
        refs.wave2Grid.appendChild(card);
      }

      refs.blueprintBars.innerHTML = '';
      for (const cat of BLUEPRINT_CATEGORIES) {
        const pct = Math.round((cat.target / 220) * 100);
        const row = document.createElement('div');
        row.className = 'fg-bp-item';
        row.innerHTML = `
          <div class="fg-bp-row">
            <strong>${cat.name}</strong>
            <span>${cat.target}+ planned</span>
          </div>
          <div class="fg-bp-track"><div class="fg-bp-fill" style="width:${pct}%;background:${cat.color}"></div></div>
          <p class="fg-bp-ex">${cat.examples}</p>
        `;
        refs.blueprintBars.appendChild(row);
      }
    }

    function renderGrid() {
      const showRoadmapOnly = activeFilter === 'roadmap';
      const playableSection = rootEl.querySelector('#playable-section');

      if (showRoadmapOnly) {
        playableSection.classList.add('fg-hidden');
        refs.leaderboardSec.classList.add('fg-hidden');
        refs.roadmapSection.classList.remove('fg-hidden');
        renderWave2();
        return;
      }

      playableSection.classList.remove('fg-hidden');
      refs.leaderboardSec.classList.remove('fg-hidden');
      refs.roadmapSection.classList.remove('fg-hidden');

      const res = registry.search({ query: searchQuery, filter: activeFilter, pageSize: 24 });
      refs.gamesGrid.innerHTML = '';

      if (res.items.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'fg-empty';
        empty.innerHTML = `<p>No playable games match "<strong></strong>".</p><button type="button" id="clear-search-btn" class="fg-btn fg-btn-secondary">Reset Filter</button>`;
        empty.querySelector('strong').textContent = searchQuery;
        empty.querySelector('#clear-search-btn').addEventListener('click', () => {
          searchQuery = '';
          activeFilter = 'all';
          refs.searchInput.value = '';
          renderFilters();
          renderGrid();
        });
        refs.gamesGrid.appendChild(empty);
      } else {
        for (const g of res.items) {
          refs.gamesGrid.appendChild(renderGameCard(g));
        }
      }

      const activeLabel = FILTERS.find((f) => f.id === activeFilter)?.label || 'Games';
      refs.gridHeading.textContent = searchQuery ? `Search Results (${res.total})` : activeLabel;
      refs.resultCount.textContent = `${res.total} playable • 5 more queued for Wave 2`;
      renderLeaderboard();
      renderWave2();
    }

    function launchGame(gameId) {
      const def = registry.get(gameId);
      if (!def || !def.playable || typeof def.factory !== 'function') return;

      destroyActiveGame();
      currentView = 'play';
      activeGameDef = def;
      spotlightId = gameId;
      pendingUnsavedRound = null;
      renderSaveBar('', false);

      refs.lobbyView.classList.add('fg-hidden');
      refs.theaterView.classList.remove('fg-hidden');
      refs.theaterTitle.textContent = def.title;
      refs.theaterMeta.textContent = `#${def.number} • ${def.category} • ${def.ageLabel} • ${def.players}`;
      refs.theaterScore.textContent = '0';
      refs.theaterBest.textContent = String(getBest(gameId));
      refs.theaterRules.textContent = def.rules;
      refs.theaterMount.innerHTML = '';

      const instance = def.factory(refs.theaterMount, {
        engine: Engine,
        sfx,
        onScoreUpdate(sc) {
          refs.theaterScore.textContent = String(sc);
          if (sc > getBest(gameId)) {
            refs.theaterBest.textContent = String(sc);
          }
        },
        onGameOver(sc, stars) {
          const prevBest = getBest(gameId);
          const isNewBest = sc > prevBest;
          if (cloud && cloudState.user) {
            saveRoundToCloud(gameId, sc, stars);
            return { isNewBest, best: Math.max(prevBest, sc), stars: Math.max(getStars(gameId), stars) };
          }
          if (cloud) {
            pendingUnsavedRound = { gameId, score: sc, stars };
            renderSaveBar(`Great round (${sc} pts)! Sign in with Google to save your score & stars:`, true);
          }
          return { isNewBest: false, best: prevBest, stars: getStars(gameId) };
        },
      });
      activeGameInstance = instance;

      refs.theaterModes.innerHTML = '';
      const activeMode = instance.getMode ? instance.getMode() : '';
      for (const m of (instance.modes || [])) {
        const pill = document.createElement('button');
        pill.type = 'button';
        pill.id = `mode-btn-${m.id}`;
        pill.className = 'fg-mode-pill' + (m.id === activeMode ? ' fg-mode-active' : '');
        pill.textContent = m.label;
        pill.addEventListener('click', () => {
          sfx.tap();
          pendingUnsavedRound = null;
          renderSaveBar('', false);
          instance.setMode(m.id);
          Array.from(refs.theaterModes.children).forEach((ch) => ch.classList.remove('fg-mode-active'));
          pill.classList.add('fg-mode-active');
        });
        refs.theaterModes.appendChild(pill);
      }

      syncSoundButtons();
      window.scrollTo({ top: 0, behavior: 'auto' });
    }

    function destroyActiveGame() {
      if (activeGameInstance && typeof activeGameInstance.destroy === 'function') {
        activeGameInstance.destroy();
      }
      activeGameInstance = null;
      activeGameDef = null;
      refs.theaterMount.innerHTML = '';
    }

    function returnToLobby() {
      destroyActiveGame();
      currentView = 'lobby';
      pendingUnsavedRound = null;
      renderSaveBar('', false);
      refs.theaterView.classList.add('fg-hidden');
      refs.lobbyView.classList.remove('fg-hidden');
      syncGlobalStats();
      renderHero();
      renderGrid();
      window.scrollTo({ top: 0, behavior: 'auto' });
    }

    // Wire cloud bridge (attaches Firestore listeners ONLY when signed in)
    const cloud = CloudLib
      ? CloudLib.createCloudBridge({
          onChange(next) {
            cloudState.user = next.user;
            cloudState.ready = next.ready;
            cloudState.ownScores = next.ownScores || {};
            cloudState.leaderboard = next.leaderboard || [];
            cloudState.votes = next.votes || [];
            cloudState.lastError = next.lastError || null;
            renderAuthHeader();
            syncGlobalStats();
            if (currentView === 'lobby') {
              renderHero();
              renderGrid();
            }
          },
        })
      : null;

    refs.searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      if (activeFilter === 'roadmap' && searchQuery.trim()) activeFilter = 'all';
      renderFilters();
      renderGrid();
    });

    const toggleSound = () => {
      soundEnabled = !soundEnabled;
      syncSoundButtons();
      if (soundEnabled) sfx.pop();
    };
    refs.soundBtn.addEventListener('click', toggleSound);
    refs.theaterSoundBtn.addEventListener('click', toggleSound);

    refs.backBtn.addEventListener('click', () => {
      sfx.tap();
      returnToLobby();
    });

    refs.theaterRestart.addEventListener('click', () => {
      sfx.tap();
      pendingUnsavedRound = null;
      renderSaveBar('', false);
      if (activeGameInstance && typeof activeGameInstance.restart === 'function') {
        activeGameInstance.restart();
      }
    });

    syncSoundButtons();
    renderAuthHeader();
    syncGlobalStats();
    renderHero();
    renderFilters();
    renderGrid();

    return {
      sfx,
      registry,
      cloud,
      launchGame,
      returnToLobby,
      getCurrentView: () => currentView,
    };
  }

  root.FunGamesPortal = { createPortal };
})(typeof globalThis !== 'undefined' ? globalThis : this);
