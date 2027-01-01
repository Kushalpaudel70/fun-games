/* Fun Games Portal UI Controller — 25 Playable All-Ages Games + Cloud Scores, Leaderboard & 1,000+ Registry */
(function (root) {
  'use strict';

  function makeBadgeCover(bg1, bg2, accent, glyph, label) {
    return `<svg viewBox="0 0 320 180" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label} artwork">
      <defs><linearGradient id="g_${label.replace(/[^a-zA-Z0-9]/g, '')}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${bg1}"/><stop offset="100%" stop-color="${bg2}"/></linearGradient></defs>
      <rect width="320" height="180" fill="url(#g_${label.replace(/[^a-zA-Z0-9]/g, '')})"/>
      <circle cx="272" cy="36" r="46" fill="rgba(255,255,255,0.08)"/>
      <circle cx="48" cy="154" r="56" fill="rgba(255,255,255,0.07)"/>
      <rect x="112" y="28" width="96" height="96" rx="22" fill="${accent}" opacity="0.95"/>
      <text x="160" y="88" text-anchor="middle" font-size="48" font-family="sans-serif" fill="#FFFFFF">${glyph}</text>
      <text x="160" y="156" text-anchor="middle" font-size="15" font-weight="800" font-family="sans-serif" fill="#FFFFFF" opacity="0.94">${label}</text>
    </svg>`;
  }

  const COVERS = {
    'sky-glider': `<svg viewBox="0 0 320 180" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Sky Glider Deluxe artwork"><defs><linearGradient id="sgBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#2573D9"/><stop offset="68%" stop-color="#76B9E8"/><stop offset="100%" stop-color="#F6DFB0"/></linearGradient></defs><rect width="320" height="180" fill="url(#sgBg)"/><circle cx="268" cy="42" r="22" fill="#FFE6A3"/><rect x="190" y="0" width="38" height="54" rx="6" fill="#159968"/><rect x="190" y="124" width="38" height="56" rx="6" fill="#159968"/><polygon points="209,79 213,88 223,89 215,95 218,105 209,99 200,105 203,95 195,89 205,88" fill="#F7C948"/><g transform="translate(106,88) rotate(-10)"><rect x="-18" y="-14" width="38" height="28" rx="14" fill="#E04F44"/><rect x="-8" y="2" width="22" height="9" rx="4.5" fill="#F7C948"/><circle cx="9" cy="-4" r="6" fill="#FFFDF7"/><circle cx="11" cy="-4" r="2.8" fill="#1B2430"/></g><rect x="0" y="160" width="320" height="20" fill="#C98A3E"/></svg>`,
    'block-craft': `<svg viewBox="0 0 320 180" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Block Craft 8x8 artwork"><rect width="320" height="180" fill="#1D2736"/><rect x="74" y="16" width="172" height="148" rx="12" fill="#2A374C"/><g transform="translate(88,26)"><rect x="0" y="0" width="28" height="28" rx="5" fill="#3A4A63"/><rect x="34" y="0" width="28" height="28" rx="5" fill="#E59524"/><rect x="68" y="0" width="28" height="28" rx="5" fill="#E59524"/><rect x="102" y="0" width="28" height="28" rx="5" fill="#3A4A63"/><rect x="0" y="34" width="28" height="28" rx="5" fill="#2573D9"/><rect x="34" y="34" width="28" height="28" rx="5" fill="#E59524"/><rect x="68" y="34" width="28" height="28" rx="5" fill="#159968"/><rect x="102" y="34" width="28" height="28" rx="5" fill="#159968"/><rect x="0" y="68" width="28" height="28" rx="5" fill="#2573D9"/><rect x="34" y="68" width="28" height="28" rx="5" fill="#2573D9"/><rect x="68" y="68" width="28" height="28" rx="5" fill="#E04F44"/><rect x="102" y="68" width="28" height="28" rx="5" fill="#159968"/><rect x="0" y="102" width="28" height="28" rx="5" fill="#E04F44"/><rect x="34" y="102" width="28" height="28" rx="5" fill="#E04F44"/><rect x="68" y="102" width="28" height="28" rx="5" fill="#E04F44"/><rect x="102" y="102" width="28" height="28" rx="5" fill="#D96B27"/></g></svg>`,
    'prism-breaker': `<svg viewBox="0 0 320 180" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Prism Breaker artwork"><rect width="320" height="180" fill="#16202E"/><rect x="26" y="22" width="50" height="16" rx="4" fill="#E04F44"/><rect x="82" y="22" width="50" height="16" rx="4" fill="#E59524"/><rect x="138" y="22" width="50" height="16" rx="4" fill="#159968"/><rect x="194" y="22" width="50" height="16" rx="4" fill="#2573D9"/><rect x="250" y="22" width="44" height="16" rx="4" fill="#D96B27"/><rect x="26" y="44" width="50" height="16" rx="4" fill="#E59524"/><rect x="82" y="44" width="50" height="16" rx="4" fill="#159968"/><rect x="138" y="44" width="50" height="16" rx="4" fill="#2573D9"/><rect x="194" y="44" width="50" height="16" rx="4" fill="#D96B27"/><rect x="250" y="44" width="44" height="16" rx="4" fill="#E04F44"/><circle cx="164" cy="84" r="9" fill="#FFFDF7"/><rect x="108" y="146" width="96" height="14" rx="7" fill="#2573D9"/></svg>`,
    'crown-merge': `<svg viewBox="0 0 320 180" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Crown Merge 2048+ artwork"><rect width="320" height="180" fill="#D8C8B4"/><rect x="74" y="14" width="172" height="152" rx="14" fill="#9E8B76"/><g font-family="sans-serif" font-weight="800" text-anchor="middle" dominant-baseline="central"><rect x="86" y="26" width="68" height="60" rx="8" fill="#159968"/><text x="120" y="56" font-size="22" fill="#FFFFFF">512</text><rect x="166" y="26" width="68" height="60" rx="8" fill="#E0703B"/><text x="200" y="56" font-size="24" fill="#FFFFFF">16</text><rect x="86" y="94" width="68" height="60" rx="8" fill="#EFE6D8"/><text x="120" y="124" font-size="24" fill="#3E362C">4</text><rect x="166" y="94" width="68" height="60" rx="8" fill="#1B4E9B"/><text x="200" y="124" font-size="19" fill="#F7C948">2048</text></g></svg>`,
    'four-in-a-row': `<svg viewBox="0 0 320 180" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Four in a Row Arena artwork"><rect width="320" height="180" fill="#EFF3F9"/><rect x="52" y="20" width="216" height="140" rx="16" fill="#2573D9"/><circle cx="88" cy="130" r="15" fill="#E04F44" stroke="#FFF" stroke-width="3"/><circle cx="136" cy="130" r="15" fill="#E04F44" stroke="#FFF" stroke-width="3"/><circle cx="184" cy="130" r="15" fill="#E04F44" stroke="#FFF" stroke-width="3"/><circle cx="232" cy="130" r="15" fill="#E04F44" stroke="#FFF" stroke-width="3"/><circle cx="184" cy="92" r="15" fill="#E59524"/><circle cx="136" cy="92" r="15" fill="#E59524"/></svg>`,
    'memory-safari': makeBadgeCover('#1C3D34', '#159968', '#E59524', '🦁', 'Memory Match Safari'),
    'sudoku-zen': makeBadgeCover('#193252', '#2573D9', '#159968', '9×9', 'Sudoku Zen Master'),
    'word-hunt': makeBadgeCover('#1B3B36', '#199A6B', '#E59524', 'ABC', 'Word Hunt Arena'),
    'snake-deluxe': makeBadgeCover('#152533', '#1E3C4C', '#159968', '🐍', 'Classic Snake Deluxe'),
    'royal-checkers': makeBadgeCover('#4A3222', '#7C5438', '#E04F44', '♛', 'Royal Checkers Club'),
    'astro-dodger': makeBadgeCover('#0B1526', '#1C3554', '#E04F44', '🚀', 'Astro Dodger'),
    'turbo-racer': makeBadgeCover('#1E293B', '#334155', '#E04F44', '🏎️', 'Turbo Lane Racer'),
    'paddle-pong': makeBadgeCover('#132236', '#21456B', '#E59524', '🏓', 'Paddle Duel Pong'),
    'critter-pop': makeBadgeCover('#244A34', '#3D784E', '#E59524', '🐹', 'Whack-a-Critter Fiesta'),
    'tower-stacker': makeBadgeCover('#14273E', '#2D5885', '#D96B27', '🏗️', 'Tower Stacker 3D'),
    'minesweeper-pro': makeBadgeCover('#233042', '#3B4F69', '#E04F44', '🚩', 'Minesweeper Classic'),
    'slide-fifteen': makeBadgeCover('#1B3A5C', '#2573D9', '#159968', '15', 'Slide Tile 15'),
    'lights-out': makeBadgeCover('#131E2E', '#263952', '#E59524', '💡', 'Lights Out Matrix'),
    'rhythm-pulse': makeBadgeCover('#1E293B', '#334155', '#159968', '🎵', 'Simon Rhythm Pulse'),
    'speed-math': makeBadgeCover('#1D3D5A', '#2573D9', '#D96B27', '±×÷', 'Speed Math Sprint'),
    'tic-tac-toe-pro': makeBadgeCover('#1F2D3D', '#354D66', '#E04F44', '✕○', 'Tic-Tac-Toe Ultimate'),
    'reversi-club': makeBadgeCover('#104731', '#158258', '#E59524', '●○', 'Reversi / Othello Club'),
    'tripeaks-solitaire': makeBadgeCover('#154734', '#1F6E4E', '#E04F44', '♠♥', 'TriPeaks Solitaire'),
    'bubble-pop': makeBadgeCover('#142033', '#223A5C', '#2573D9', '🫧', 'Bubble Pop Shooter'),
    'world-flags': makeBadgeCover('#163352', '#2573D9', '#159968', '🌍', 'World Flags & Capitals'),
  };

  const BLUEPRINT_CATEGORIES = [
    { name: 'Brain & Puzzle', target: 220, color: '#2573D9', examples: 'Block Craft, Sudoku, Minesweeper, Slide 15, Lights Out' },
    { name: 'Action & Arcade', target: 210, color: '#E04F44', examples: 'Sky Glider, Prism Breaker, Snake, Astro Dodger, Turbo Racer' },
    { name: 'Board & Card Classics', target: 170, color: '#D96B27', examples: 'Four-in-a-Row, Checkers, Reversi, Tic-Tac-Toe, TriPeaks' },
    { name: 'Kids & Creative Studio', target: 150, color: '#E59524', examples: 'Memory Safari, Critter Fiesta, Simon Rhythm, Bubble Pop' },
    { name: 'Words, Math & Trivia', target: 140, color: '#159968', examples: 'Word Hunt, Speed Math Sprint, World Flags & Capitals' },
    { name: 'Seniors & Relaxed Zen', target: 110, color: '#1C78C0', examples: '5×5 Merge, Sudoku Zen, TriPeaks Solitaire, Calm Mode' },
  ];

  function createPortal(rootEl) {
    const Engine = root.FunGamesEngine;
    const W1 = root.FunGamesPlayable;
    const W2 = root.FunGamesWave2 || {};
    const W3 = root.FunGamesWave3 || {};
    const W4 = root.FunGamesWave4 || {};
    const W5 = root.FunGamesWave5 || {};
    const CloudLib = root.FunGamesFirebase || null;

    let soundEnabled = true;
    const sfx = new Engine.SoundFX({ isSoundEnabled: () => soundEnabled });
    const registry = new Engine.GameRegistry();

    const cloudState = { user: null, ready: !CloudLib, ownScores: {}, leaderboard: [], votes: [], lastError: null };
    let pendingUnsavedRound = null;
    let authNotice = null;
    let leaderboardFilter = 'all';

    const PLAYABLE_GAMES = [
      // Wave 1 (#001–#005)
      { id: 'sky-glider', number: '001', title: 'Sky Glider Deluxe', subtitle: 'Soar through changing skies, collect golden stars & shields, and beat your best distance.', category: 'Action & Reflex', ageLabel: 'Ages 4–99', players: '1P', controls: 'Tap • Mouse • Space', accent: '#2573D9', tags: ['kids','arcade','action','relax'], rules: 'Tap canvas, FLAP button, or press Space to fly through green sky gates. Collect Stars (+5) and Emerald Shields!', factory: W1.createSkyGlider },
      { id: 'block-craft', number: '002', title: 'Block Craft 8×8', subtitle: 'Untimed brain puzzle — drop colorful blocks, shatter full rows & columns, and chain combos.', category: 'Brain & Puzzle', ageLabel: 'Ages 6–99', players: '1P • Zen', controls: 'Tap/Drag • Arrows', accent: '#D96B27', tags: ['kids','puzzle','seniors','relax'], rules: 'Select or drag a piece from the tray onto the 8×8 board. Fill complete rows or columns to clear and score combos.', factory: W1.createBlockCraft },
      { id: 'prism-breaker', number: '003', title: 'Prism Breaker', subtitle: '5 handcrafted brick stages with Multiball, Wide Paddle, Fireball & extra heart capsules.', category: 'Arcade Physics', ageLabel: 'Ages 5–99', players: '1P', controls: 'Drag • Buttons • A/D', accent: '#E04F44', tags: ['kids','arcade','action'], rules: 'Keep the ball in play, smash every brick, and catch falling WIDE, MULTI, FIRE, and +HEART capsules.', factory: W1.createPrismBreaker },
      { id: 'crown-merge', number: '004', title: 'Crown Merge 2048+', subtitle: 'Slide matching number tiles past 2048 & 4096 — includes forgiving 5×5 Relaxed mode + Undo.', category: 'Logic & Numbers', ageLabel: 'Ages 7–99', players: '1P', controls: 'Swipe • D-Pad • Arrows', accent: '#159968', tags: ['puzzle','seniors','relax'], rules: 'Swipe or press arrow keys to slide tiles. Matching numbers merge into double value!', factory: W1.createCrownMerge },
      { id: 'four-in-a-row', number: '005', title: 'Four-in-a-Row Arena', subtitle: 'Connect 4 discs vs Kids Bot, Grandmaster Minimax AI, or 2-player family pass & play.', category: 'Board & Strategy', ageLabel: 'Ages 5–99', players: '1–2P', controls: 'Tap Column • 1–7', accent: '#E59524', tags: ['kids','board','multiplayer','seniors','puzzle'], rules: 'Drop discs into the 7 columns and connect 4 horizontally, vertically, or diagonally.', factory: W1.createFourInARow },
      // Wave 2 (#006–#010)
      { id: 'memory-safari', number: '006', title: 'Memory Match Safari', subtitle: 'Flip wildlife cards across 4×3 Kids, 4×4 Family, and 6×4 Master boards with streak bonuses.', category: 'Kids & Memory', ageLabel: 'Ages 4–99', players: '1P', controls: 'Tap / Click Cards', accent: '#E59524', tags: ['kids','puzzle','seniors','relax'], rules: 'Flip two cards at a time to find all matching animal pairs in the fewest moves.', factory: W2.createMemorySafari },
      { id: 'sudoku-zen', number: '007', title: 'Sudoku Zen Master', subtitle: 'Freshly generated 6×6 Kids & 9×9 Classic Sudoku boards with pencil notes & smart hints.', category: 'Brain & Puzzle', ageLabel: 'Ages 7–99', players: '1P • Zen', controls: 'Tap Pad • Keys 1–9', accent: '#2573D9', tags: ['puzzle','seniors','relax'], rules: 'Fill every row, column, and box with unique numbers without repeating.', factory: W2.createSudokuZen },
      { id: 'word-hunt', number: '008', title: 'Word Hunt Arena', subtitle: 'Guess the hidden 5-letter English word with color clues, streaks, and helpful hints.', category: 'Words & Trivia', ageLabel: 'Ages 7–99', players: '1P', controls: 'On-Screen or Physical Keyboard', accent: '#159968', tags: ['puzzle','kids','seniors'], rules: 'Green = right spot, Amber = wrong spot, Gray = not in word. Solve words to build your streak!', factory: W2.createWordHunt },
      { id: 'snake-deluxe', number: '009', title: 'Classic Snake Deluxe', subtitle: 'Smooth modern arcade snake with wrap-around Relaxed mode, apples & golden bonus fruits.', category: 'Arcade Classic', ageLabel: 'Ages 5–99', players: '1P', controls: 'Swipe • D-Pad • Arrows', accent: '#159968', tags: ['kids','arcade','action'], rules: 'Eat red apples (+10) and golden fruits (+35) to grow without crashing into yourself.', factory: W2.createSnakeDeluxe },
      { id: 'royal-checkers', number: '010', title: 'Royal Checkers Club', subtitle: 'Full 8×8 draughts with forced jumps, multi-jumps, King crowns, AI & 2-player mode.', category: 'Board & Strategy', ageLabel: 'Ages 6–99', players: '1–2P', controls: 'Tap Piece & Target Square', accent: '#D96B27', tags: ['board','multiplayer','seniors','puzzle'], rules: 'Move diagonally forward, jump over opponent discs to capture them, and reach the far row to crown a King!', factory: W2.createRoyalCheckers },
      // Wave 3 (#011–#015)
      { id: 'astro-dodger', number: '011', title: 'Astro Dodger', subtitle: 'Pilot a starship through rotating meteor showers while grabbing gems & plasma shields.', category: 'Action & Reflex', ageLabel: 'Ages 5–99', players: '1P', controls: 'Drag • Touch Buttons • A/D', accent: '#E04F44', tags: ['kids','arcade','action'], rules: 'Steer left and right to dodge asteroids while collecting gold gems (+45) and emerald shields.', factory: W3.createAstroDodger },
      { id: 'turbo-racer', number: '012', title: 'Turbo Lane Racer', subtitle: '3-lane high-speed highway dodger with smooth lane switching and gold coin pickups.', category: 'Action & Racing', ageLabel: 'Ages 5–99', players: '1P', controls: 'Tap Left/Right • Arrows', accent: '#E04F44', tags: ['kids','arcade','action'], rules: 'Switch between the 3 highway lanes to dodge traffic and collect gold coins (+50).', factory: W3.createTurboRacer },
      { id: 'paddle-pong', number: '013', title: 'Paddle Duel Pong', subtitle: 'Classic arcade paddle sports — challenge Kids/Pro Bot or play 2-Player on one screen.', category: 'Arcade Sports', ageLabel: 'Ages 5–99', players: '1–2P', controls: 'Drag Table • W/S & ↑/↓', accent: '#E59524', tags: ['kids','arcade','board','multiplayer'], rules: 'Defend your side of the table and be the first player to score 7 points!', factory: W3.createPaddlePong },
      { id: 'critter-pop', number: '014', title: 'Whack-a-Critter Fiesta', subtitle: 'Fast garden reflex game with cute critters, Golden Crowns (+30), and combo multipliers.', category: 'Kids & Reflex', ageLabel: 'Ages 4–99', players: '1P', controls: 'Tap / Click Burrows', accent: '#159968', tags: ['kids','arcade','action'], rules: 'Tap popping critters and golden crowns fast for combos — avoid tapping bombs in Standard/Master!', factory: W3.createCritterPop },
      { id: 'tower-stacker', number: '015', title: 'Tower Stacker 3D', subtitle: 'Drop sliding skyscraper blocks with pinpoint timing — chain Perfect drops to widen your tower!', category: 'Action & Timing', ageLabel: 'Ages 5–99', players: '1P', controls: 'Tap / Space / Enter', accent: '#D96B27', tags: ['kids','arcade','action','relax'], rules: 'Drop each moving floor cleanly onto the stack below. Chain 4+ Perfect drops to regrow width!', factory: W3.createTowerStacker },
      // Wave 4 (#016–#020)
      { id: 'minesweeper-pro', number: '016', title: 'Minesweeper Classic', subtitle: 'Safe first-click minefield with flood-fill clearing, Flag mode, and 3 grid sizes.', category: 'Brain & Logic', ageLabel: 'Ages 8–99', players: '1P', controls: 'Tap Dig/Flag • Right-Click', accent: '#E04F44', tags: ['puzzle','seniors'], rules: 'Numbers show how many mines touch that square. Flag mines and uncover every safe tile!', factory: W4.createMinesweeper },
      { id: 'slide-fifteen', number: '017', title: 'Slide Tile 15', subtitle: 'Parity-verified always-solvable 3×3 Kids & 4×4 Classic number sliding puzzle.', category: 'Brain & Puzzle', ageLabel: 'Ages 6–99', players: '1P • Zen', controls: 'Tap Tiles • Arrow Keys', accent: '#2573D9', tags: ['kids','puzzle','seniors','relax'], rules: 'Slide tiles into the open slot until all numbers are sorted from 1 to 8 (or 1 to 15).', factory: W4.createSlideFifteen },
      { id: 'lights-out', number: '018', title: 'Lights Out Matrix', subtitle: 'Glowing switchboard logic puzzle with guaranteed-solvable progressive levels.', category: 'Brain & Logic', ageLabel: 'Ages 7–99', players: '1P • Zen', controls: 'Tap / Click Grid', accent: '#E59524', tags: ['puzzle','seniors','relax'], rules: 'Tapping a light flips it and its 4 neighbors. Turn every golden light off to advance!', factory: W4.createLightsOut },
      { id: 'rhythm-pulse', number: '019', title: 'Simon Rhythm Pulse', subtitle: 'Musical color-and-tone memory sequence powered by crisp Web Audio chords.', category: 'Kids & Memory', ageLabel: 'Ages 4–99', players: '1P', controls: 'Tap / Click 4 Pads', accent: '#159968', tags: ['kids','puzzle','seniors'], rules: 'Watch and listen to the glowing sequence, then tap the color pads back in exact order.', factory: W4.createRhythmPulse },
      { id: 'speed-math', number: '020', title: 'Speed Math Sprint', subtitle: 'Energizing mental math game from Kids +/- up to Master ×/÷ with streak multipliers.', category: 'Math & Education', ageLabel: 'Ages 6–99', players: '1P', controls: 'Tap Choices • Keys 1–4', accent: '#2573D9', tags: ['kids','puzzle','seniors'], rules: 'Solve as many math questions as possible before time runs out to rack up combo streaks!', factory: W4.createSpeedMath },
      // Wave 5 (#021–#025)
      { id: 'tic-tac-toe-pro', number: '021', title: 'Tic-Tac-Toe Ultimate', subtitle: 'Classic 3×3 (with Unbeatable AI), 4×4 Connect-3 Pro, and 2-Player family duels.', category: 'Board & Family', ageLabel: 'Ages 4–99', players: '1–2P', controls: 'Tap / Click Squares', accent: '#E04F44', tags: ['kids','board','multiplayer','seniors'], rules: 'Line up 3 marks in a row horizontally, vertically, or diagonally to win the match.', factory: W5.createTicTacToePro },
      { id: 'reversi-club', number: '022', title: 'Reversi / Othello Club', subtitle: '8×8 strategic disc-flipping classic with legal move hints, corner-smart AI & 2-Player.', category: 'Board & Strategy', ageLabel: 'Ages 7–99', players: '1–2P', controls: 'Tap Valid Squares', accent: '#159968', tags: ['board','multiplayer','puzzle','seniors'], rules: 'Trap opponent discs between your own to flip them. Control the corners to win!', factory: W5.createReversiClub },
      { id: 'tripeaks-solitaire', number: '023', title: 'TriPeaks Solitaire', subtitle: 'Relaxing card-clearing chain puzzle with Wild cards, Undo, and crisp readable suits.', category: 'Cards & Zen', ageLabel: 'Ages 8–99', players: '1P • Zen', controls: 'Tap Open Cards & Stock', accent: '#159968', tags: ['puzzle','seniors','relax'], rules: 'Tap any open card 1 rank higher or lower than the waste card (A wraps to K) to clear all peaks!', factory: W5.createTriPeaksSolitaire },
      { id: 'bubble-pop', number: '024', title: 'Bubble Pop Shooter', subtitle: 'Aim, bank off walls, pop 3+ color clusters, and trigger huge floating-bubble avalanches!', category: 'Arcade Puzzle', ageLabel: 'Ages 4–99', players: '1P', controls: 'Aim & Tap / Click', accent: '#2573D9', tags: ['kids','arcade','puzzle','relax'], rules: 'Aim the dashed guide and shoot bubbles to match 3+ of the same color and clear the board.', factory: W5.createBubblePop },
      { id: 'world-flags', number: '025', title: 'World Flags & Capitals', subtitle: 'Explore 30 countries across Asia (including Nepal!), Europe, Americas, Africa & Oceania.', category: 'World & Trivia', ageLabel: 'Ages 6–99', players: '1P', controls: 'Tap / Click Answers', accent: '#159968', tags: ['kids','puzzle','seniors'], rules: 'Identify world flags and capitals across every continent to build your explorer streak!', factory: W5.createWorldFlags },
    ];

    for (const g of PLAYABLE_GAMES) {
      registry.register(Object.assign({}, g, { ageGroup: 'all', playable: true, cover: COVERS[g.id] }));
    }

    const NEXT_WAVE = [
      { id: 'chess-grandmaster', number: '026', title: 'Chess Grandmaster', subtitle: 'Full 8×8 chess with legal move highlights, castling, AI difficulty levels & 2P mode.', category: 'Board & Strategy', ageLabel: 'Ages 7–99', accent: '#2573D9', tags: ['board','multiplayer','seniors'] },
      { id: 'ludo-royal', number: '027', title: 'Ludo Royal Family', subtitle: 'Classic 4-player family dice race vs bots or pass-and-play on one device.', category: 'Board & Family', ageLabel: 'Ages 4–99', accent: '#E04F44', tags: ['kids','board','multiplayer'] },
      { id: 'mahjong-zen', number: '028', title: 'Mahjong Zen Tiles', subtitle: 'Calming layered tile-matching puzzle designed for seniors and relaxation.', category: 'Seniors & Zen', ageLabel: 'Ages 8–99', accent: '#159968', tags: ['puzzle','seniors','relax'] },
      { id: 'tangram-studio', number: '029', title: 'Tangram Shape Studio', subtitle: 'Rotate & snap colorful geometric shapes to solve creative silhouettes.', category: 'Kids & Creative', ageLabel: 'Ages 5–99', accent: '#E59524', tags: ['kids','puzzle','relax'] },
      { id: 'crossword-daily', number: '030', title: 'Daily Mini Crossword', subtitle: 'Bite-sized 5×5 & 7×7 daily crosswords with smart clues and hints.', category: 'Words & Trivia', ageLabel: 'Ages 8–99', accent: '#D96B27', tags: ['puzzle','seniors'] },
    ];
    for (const w of NEXT_WAVE) {
      registry.register(Object.assign({}, w, { playable: false, ageGroup: 'all', players: '1–4P', controls: 'Next Wave Queue' }));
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
              <p class="fg-subtitle">25 Free Online Games Live • Ages 4–99 • Open Source by Kushal</p>
            </div>
          </div>
          <div class="fg-header-actions">
            <div class="fg-search-wrap">
              <input id="game-search-input" type="search" placeholder="Search 25 games, genres, ages..." aria-label="Search games" class="fg-search-input" />
            </div>
            <span id="total-stars-badge" class="fg-stat-pill" title="Total stars earned">★ 0 / 75</span>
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
              <h2 id="grid-heading" class="fg-section-title">All Playable Games (25 Live)</h2>
              <span id="result-count" class="fg-section-meta">25 playable • 0 ads • 100% free</span>
            </div>
            <div id="games-grid" class="fg-games-grid"></div>
          </section>
          <section id="leaderboard-section" class="fg-section" aria-label="Top Players Leaderboard"></section>
          <section id="roadmap-section" class="fg-section" aria-label="Next Wave and 1000+ Library Plan">
            <div class="fg-section-head">
              <h2 class="fg-section-title">Next Up: Games #026–#030 (Community Vote)</h2>
              <span class="fg-section-meta">Sign in with Google to vote which games launch next</span>
            </div>
            <div id="wave2-grid" class="fg-wave2-grid"></div>
            <div class="fg-blueprint-card">
              <div class="fg-blueprint-head">
                <div>
                  <h3 class="fg-blueprint-title">1,000+ Free Game Library Plan</h3>
                  <p class="fg-blueprint-sub">Modular game catalog with instant search, age filters, and saved high scores built to expand past 1,000 free titles.</p>
                </div>
                <span class="fg-stat-pill" id="registry-capacity-pill">25 Live • 5 Queued • 1,000+ Target</span>
              </div>
              <div id="blueprint-bars" class="fg-blueprint-grid"></div>
            </div>
          </section>
        </main>

        <section id="theater-view" class="fg-theater fg-hidden" aria-label="Active Game Stage">
          <div class="fg-theater-topbar">
            <div class="fg-theater-left">
              <button type="button" id="back-to-lobby-btn" class="fg-btn fg-btn-secondary">← All 25 Games</button>
              <div>
                <h2 id="theater-title" class="fg-theater-title">Game</h2>
                <div id="theater-meta" class="fg-theater-meta"></div>
              </div>
            </div>
            <div class="fg-theater-right">
              <div class="fg-score-box"><span class="fg-score-label">Score</span><span id="theater-score" class="fg-score-value">0</span></div>
              <div class="fg-score-box"><span class="fg-score-label">Best</span><span id="theater-best" class="fg-score-value">0</span></div>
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
          <span>Fun Games by Kushal — 25 free online games for phone, tablet &amp; desktop. Zero ads, zero paywalls.</span>
          <span id="footer-stats"></span>
        </footer>
      </div>
    `;

    const q = (s) => rootEl.querySelector(s);
    const refs = {
      lobbyView: q('#lobby-view'), theaterView: q('#theater-view'), searchInput: q('#game-search-input'),
      totalStars: q('#total-stars-badge'), soundBtn: q('#sound-toggle-btn'), theaterSoundBtn: q('#theater-sound-btn'),
      authSlot: q('#auth-header-slot'), authNotice: q('#auth-notice-banner'), heroSpotlight: q('#hero-spotlight'),
      filterStrip: q('#filter-strip'), gridHeading: q('#grid-heading'), resultCount: q('#result-count'),
      gamesGrid: q('#games-grid'), leaderboardSec: q('#leaderboard-section'), wave2Grid: q('#wave2-grid'),
      roadmapSection: q('#roadmap-section'), blueprintBars: q('#blueprint-bars'), backBtn: q('#back-to-lobby-btn'),
      theaterTitle: q('#theater-title'), theaterMeta: q('#theater-meta'), theaterScore: q('#theater-score'),
      theaterBest: q('#theater-best'), theaterRestart: q('#theater-restart-btn'), theaterSaveBar: q('#theater-save-bar'),
      theaterModes: q('#theater-modes'), theaterRules: q('#theater-rules'), theaterMount: q('#theater-mount'),
      footerStats: q('#footer-stats'),
    };

    const FILTERS = [
      { id: 'all', label: 'All Playable (25)' },
      { id: 'kids', label: 'Kids & Family (4+)' },
      { id: 'puzzle', label: 'Brain & Puzzle' },
      { id: 'arcade', label: 'Action & Arcade' },
      { id: 'board', label: 'Board & 2-Player' },
      { id: 'seniors', label: 'Seniors & Relax' },
      { id: 'roadmap', label: 'Next Wave & 1,000+ Plan' },
    ];

    const getBest = (id) => Number((cloudState.ownScores[id] && cloudState.ownScores[id].bestScore) || 0);
    const getStars = (id) => Number((cloudState.ownScores[id] && cloudState.ownScores[id].stars) || 0);
    const getTotalStars = () => Object.values(cloudState.ownScores).reduce((s, r) => s + Number(r.stars || 0), 0);
    const hasVoted = (id) => cloudState.votes.includes(id);

    function showAuthNotice(message, standaloneUrl) { authNotice = { message, standaloneUrl }; renderAuthNotice(); }
    function clearAuthNotice() { authNotice = null; renderAuthNotice(); }
    function renderAuthNotice() {
      if (!authNotice) { refs.authNotice.classList.add('fg-hidden'); refs.authNotice.innerHTML = ''; return; }
      refs.authNotice.classList.remove('fg-hidden'); refs.authNotice.innerHTML = '';
      const span = document.createElement('span'); span.textContent = authNotice.message; refs.authNotice.appendChild(span);
      const actions = document.createElement('div'); actions.className = 'fg-notice-actions';
      if (authNotice.standaloneUrl) {
        const a = document.createElement('a'); a.href = authNotice.standaloneUrl; a.target = '_blank'; a.rel = 'noopener noreferrer';
        a.className = 'fg-btn fg-btn-primary'; a.textContent = 'Open in Browser to Sign In'; actions.appendChild(a);
      }
      const dis = document.createElement('button'); dis.type = 'button'; dis.className = 'fg-btn fg-btn-secondary';
      dis.textContent = 'Dismiss'; dis.addEventListener('click', clearAuthNotice); actions.appendChild(dis);
      refs.authNotice.appendChild(actions);
    }

    async function handleSignInClick() {
      if (!cloud) return;
      clearAuthNotice();
      const res = await cloud.signInWithGoogle();
      if (res.redirected) return;
      if (!res.user && res.fallbackNeeded) showAuthNotice('Open Fun Games in a full browser tab to sign in with Google:', res.standaloneUrl || cloud.getStandaloneUrl());
      else if (!res.user && res.errorMessage) showAuthNotice(`Could not sign in: ${res.errorMessage}`, cloud.getStandaloneUrl());
      else if (res.user && pendingUnsavedRound) { const p = pendingUnsavedRound; pendingUnsavedRound = null; await saveRoundToCloud(p.gameId, p.score, p.stars); }
    }

    async function saveRoundToCloud(gameId, score, stars) {
      if (!cloud) return { isNewBest: false, best: score, stars };
      try {
        const res = await cloud.saveGameScore(gameId, score, stars);
        if (res && res.saved) { pendingUnsavedRound = null; renderSaveBar(`Saved score ${score} to your profile!`, false); return res; }
        if (res && res.authResult && res.authResult.fallbackNeeded) showAuthNotice('Open Fun Games in a full browser tab to sign in with Google and save your score:', res.authResult.standaloneUrl || cloud.getStandaloneUrl());
      } catch (err) { showAuthNotice(`Could not save score: ${err instanceof Error ? err.message : String(err)}`, null); }
      return { isNewBest: false, best: getBest(gameId), stars: getStars(gameId) };
    }

    function renderSaveBar(msg, showBtn) {
      if (!msg && !showBtn) { refs.theaterSaveBar.classList.add('fg-hidden'); refs.theaterSaveBar.innerHTML = ''; return; }
      refs.theaterSaveBar.classList.remove('fg-hidden'); refs.theaterSaveBar.innerHTML = '';
      const txt = document.createElement('span'); txt.textContent = msg; refs.theaterSaveBar.appendChild(txt);
      if (showBtn && pendingUnsavedRound) {
        const btn = document.createElement('button'); btn.type = 'button'; btn.id = 'save-score-google-btn';
        btn.className = 'fg-btn fg-btn-primary'; btn.textContent = 'Save Score with Google';
        btn.addEventListener('click', () => { sfx.tap(); handleSignInClick(); });
        refs.theaterSaveBar.appendChild(btn);
      }
    }

    function renderAuthHeader() {
      refs.authSlot.innerHTML = '';
      if (!cloud) return;
      if (cloudState.user) {
        const name = (cloudState.user.displayName || 'Player').split(' ')[0].slice(0, 18);
        const badge = document.createElement('span'); badge.className = 'fg-stat-pill'; badge.id = 'auth-user-pill'; badge.textContent = `Hi, ${name}`;
        const outBtn = document.createElement('button'); outBtn.type = 'button'; outBtn.id = 'auth-signout-btn'; outBtn.className = 'fg-btn fg-btn-secondary'; outBtn.textContent = 'Sign out';
        outBtn.addEventListener('click', () => { sfx.tap(); cloud.signOutPlayer(); });
        refs.authSlot.append(badge, outBtn);
      } else {
        const inBtn = document.createElement('button'); inBtn.type = 'button'; inBtn.id = 'auth-signin-btn'; inBtn.className = 'fg-btn fg-btn-primary'; inBtn.textContent = 'Sign in with Google';
        inBtn.addEventListener('click', () => { sfx.tap(); handleSignInClick(); });
        refs.authSlot.appendChild(inBtn);
      }
    }

    function syncSoundButtons() {
      const lbl = soundEnabled ? 'Sound: On' : 'Sound: Off';
      refs.soundBtn.textContent = lbl; refs.theaterSoundBtn.textContent = lbl;
      refs.soundBtn.setAttribute('aria-pressed', String(soundEnabled)); refs.theaterSoundBtn.setAttribute('aria-pressed', String(soundEnabled));
    }

    function syncGlobalStats() {
      const pc = registry.countPlayable();
      refs.totalStars.textContent = `★ ${getTotalStars()} / ${pc * 3}`;
      refs.footerStats.textContent = `Catalog: ${registry.all().length} titles (${pc} playable live)`;
      if (activeGameDef && getBest(activeGameDef.id) > Number(refs.theaterBest.textContent || 0)) refs.theaterBest.textContent = String(getBest(activeGameDef.id));
    }

    function renderHero() {
      const g = registry.get(spotlightId) || registry.all()[0];
      const b = getBest(g.id), st = getStars(g.id);
      refs.heroSpotlight.innerHTML = `<div class="fg-hero-copy"><div class="fg-hero-meta-row"><span class="fg-badge" style="background:${g.accent};color:#FFF">#${g.number} • ${g.category}</span><span class="fg-tag">${g.ageLabel}</span><span class="fg-tag">${g.players}</span></div><h2 class="fg-hero-title">${g.title}</h2><p class="fg-hero-desc">${g.subtitle}</p><div class="fg-hero-info"><span>Controls: <strong>${g.controls}</strong></span><span>Best: <strong>${b}</strong> • ${'★'.repeat(st)}${'☆'.repeat(3 - st)}</span></div><div class="fg-hero-actions"><button type="button" id="hero-play-btn" class="fg-btn fg-btn-primary">Play Free Now</button><button type="button" id="hero-random-btn" class="fg-btn fg-btn-secondary">Surprise Me (25 Games)</button></div></div><div class="fg-hero-art">${g.cover}</div>`;
      refs.heroSpotlight.querySelector('#hero-play-btn').addEventListener('click', () => { sfx.tap(); launchGame(g.id); });
      refs.heroSpotlight.querySelector('#hero-random-btn').addEventListener('click', () => {
        const list = registry.all().filter((x) => x.playable); sfx.powerup(); launchGame(list[Math.floor(Math.random() * list.length)].id);
      });
    }

    function renderFilters() {
      refs.filterStrip.innerHTML = '';
      for (const f of FILTERS) {
        const btn = document.createElement('button'); btn.type = 'button'; btn.id = `filter-btn-${f.id}`;
        btn.className = 'fg-filter-pill' + (activeFilter === f.id ? ' fg-filter-active' : ''); btn.textContent = f.label;
        btn.addEventListener('click', () => { activeFilter = f.id; sfx.tap(); renderFilters(); renderGrid(); });
        refs.filterStrip.appendChild(btn);
      }
    }

    function renderGameCard(g) {
      const b = getBest(g.id), st = getStars(g.id), card = document.createElement('article'); card.className = 'fg-card';
      card.innerHTML = `<div class="fg-card-art">${g.cover}</div><div class="fg-card-body"><div class="fg-card-top"><span class="fg-card-cat" style="color:${g.accent}">#${g.number} ${g.category}</span><span class="fg-card-age">${g.ageLabel} • ${g.players}</span></div><h3 class="fg-card-title">${g.title}</h3><p class="fg-card-sub">${g.subtitle}</p><div class="fg-card-foot"><div class="fg-card-score"><span class="fg-stars">${'★'.repeat(st)}${'☆'.repeat(3 - st)}</span><span>Best: ${b}</span></div><button type="button" id="play-btn-${g.id}" class="fg-btn fg-btn-primary">Play Now</button></div></div>`;
      card.querySelector(`#play-btn-${g.id}`).addEventListener('click', () => { sfx.tap(); launchGame(g.id); });
      card.querySelector('.fg-card-art').addEventListener('click', () => { sfx.tap(); launchGame(g.id); });
      return card;
    }

    function renderLeaderboard() {
      refs.leaderboardSec.innerHTML = '';
      if (!cloud) return;
      const head = document.createElement('div'); head.className = 'fg-section-head';
      head.innerHTML = `<h2 class="fg-section-title">Community Leaderboard</h2><span class="fg-section-meta">Top scores across all 25 playable games</span>`;
      refs.leaderboardSec.appendChild(head);
      const card = document.createElement('div'); card.className = 'fg-leaderboard-card';
      if (!cloudState.user) {
        card.innerHTML = `<div class="fg-lb-cta"><div><h3 class="fg-blueprint-title">Save Your High Scores &amp; Compete Worldwide</h3><p class="fg-blueprint-sub">Play all 25 games right away for free. Sign in with Google to save your personal bests, stars, and votes across devices.</p></div><button type="button" id="lb-signin-btn" class="fg-btn fg-btn-primary">Sign in with Google</button></div>`;
        card.querySelector('#lb-signin-btn').addEventListener('click', () => { sfx.tap(); handleSignInClick(); });
        refs.leaderboardSec.appendChild(card); return;
      }
      const select = document.createElement('select');
      select.className = 'fg-search-input'; select.style.maxWidth = '260px';
      select.innerHTML = `<option value="all">All 25 Games</option>` + PLAYABLE_GAMES.map((g) => `<option value="${g.id}" ${leaderboardFilter === g.id ? 'selected' : ''}>#${g.number} ${g.title}</option>`).join('');
      select.addEventListener('change', (e) => { leaderboardFilter = e.target.value; renderLeaderboard(); });
      card.appendChild(select);
      const rows = cloudState.leaderboard.filter((r) => leaderboardFilter === 'all' || r.gameId === leaderboardFilter).slice(0, 10);
      if (!rows.length) {
        const p = document.createElement('p'); p.className = 'fg-blueprint-sub'; p.textContent = 'No scores posted yet for this selection — finish a round to claim #1!'; card.appendChild(p);
      } else {
        const list = document.createElement('div'); list.className = 'fg-lb-list';
        rows.forEach((r, idx) => {
          const gDef = registry.get(r.gameId), isMe = cloudState.user && r.ownerId === cloudState.user.uid;
          const item = document.createElement('div'); item.className = 'fg-lb-row' + (isMe ? ' fg-lb-me' : '');
          const rk = document.createElement('span'); rk.className = 'fg-lb-rank'; rk.textContent = `#${idx + 1}`;
          const nm = document.createElement('span'); nm.className = 'fg-lb-name'; nm.textContent = isMe ? `${r.playerName} (You)` : r.playerName;
          const gm = document.createElement('span'); gm.className = 'fg-lb-game'; gm.textContent = gDef ? gDef.title : r.gameId;
          const sc = document.createElement('span'); sc.className = 'fg-lb-score'; sc.textContent = `${r.bestScore}  ${'★'.repeat(r.stars)}`;
          item.append(rk, nm, gm, sc); list.appendChild(item);
        });
        card.appendChild(list);
      }
      refs.leaderboardSec.appendChild(card);
    }

    function renderWave2() {
      const res = registry.search({ filter: 'roadmap', pageSize: 20 });
      refs.wave2Grid.innerHTML = '';
      for (const g of res.items) {
        const voted = hasVoted(g.id), card = document.createElement('div'); card.className = 'fg-wave2-card';
        card.innerHTML = `<div class="fg-wave2-top"><span class="fg-wave2-num" style="background:${g.accent};color:#FFF">#${g.number}</span><span class="fg-card-age">${g.ageLabel}</span></div><h3 class="fg-wave2-title">${g.title}</h3><p class="fg-wave2-sub">${g.subtitle}</p><div class="fg-wave2-foot"><span class="fg-wave2-tag">${g.category}</span><button type="button" id="vote-btn-${g.id}" class="fg-btn ${voted ? 'fg-btn-jade' : 'fg-btn-secondary'}">${voted ? '✓ Voted Next' : 'Vote Next'}</button></div>`;
        card.querySelector(`#vote-btn-${g.id}`).addEventListener('click', async () => {
          sfx.pop(); if (!cloud) return;
          try {
            const r = await cloud.toggleWave2Vote(g.id);
            if (r && r.authResult && r.authResult.fallbackNeeded) showAuthNotice('Open Fun Games in a full browser tab to sign in with Google and save your vote:', r.authResult.standaloneUrl || cloud.getStandaloneUrl());
          } catch (err) { showAuthNotice(`Could not save vote: ${err instanceof Error ? err.message : String(err)}`, null); }
        });
        refs.wave2Grid.appendChild(card);
      }
      refs.blueprintBars.innerHTML = BLUEPRINT_CATEGORIES.map((cat) => `<div class="fg-bp-item"><div class="fg-bp-row"><strong>${cat.name}</strong><span>${cat.target}+ planned</span></div><div class="fg-bp-track"><div class="fg-bp-fill" style="width:${Math.round((cat.target / 220) * 100)}%;background:${cat.color}"></div></div><p class="fg-bp-ex">${cat.examples}</p></div>`).join('');
    }

    function renderGrid() {
      const playSec = rootEl.querySelector('#playable-section');
      if (activeFilter === 'roadmap') { playSec.classList.add('fg-hidden'); refs.leaderboardSec.classList.add('fg-hidden'); refs.roadmapSection.classList.remove('fg-hidden'); renderWave2(); return; }
      playSec.classList.remove('fg-hidden'); refs.leaderboardSec.classList.remove('fg-hidden'); refs.roadmapSection.classList.remove('fg-hidden');
      const res = registry.search({ query: searchQuery, filter: activeFilter, pageSize: 50 });
      refs.gamesGrid.innerHTML = '';
      if (!res.items.length) {
        const em = document.createElement('div'); em.className = 'fg-empty';
        em.innerHTML = `<p>No playable games match "<strong></strong>".</p><button type="button" id="clear-search-btn" class="fg-btn fg-btn-secondary">Reset Filter</button>`;
        em.querySelector('strong').textContent = searchQuery;
        em.querySelector('#clear-search-btn').addEventListener('click', () => { searchQuery = ''; activeFilter = 'all'; refs.searchInput.value = ''; renderFilters(); renderGrid(); });
        refs.gamesGrid.appendChild(em);
      } else {
        for (const g of res.items) refs.gamesGrid.appendChild(renderGameCard(g));
      }
      refs.gridHeading.textContent = searchQuery ? `Search Results (${res.total})` : (FILTERS.find((f) => f.id === activeFilter)?.label || 'Games');
      refs.resultCount.textContent = `${res.total} playable now • 5 more in community vote`;
      renderLeaderboard(); renderWave2();
    }

    function launchGame(gameId) {
      const def = registry.get(gameId); if (!def || !def.playable || typeof def.factory !== 'function') return;
      if (activeGameInstance && activeGameInstance.destroy) activeGameInstance.destroy();
      currentView = 'play'; activeGameDef = def; spotlightId = gameId; pendingUnsavedRound = null; renderSaveBar('', false);
      refs.lobbyView.classList.add('fg-hidden'); refs.theaterView.classList.remove('fg-hidden');
      refs.theaterTitle.textContent = def.title; refs.theaterMeta.textContent = `#${def.number} • ${def.category} • ${def.ageLabel} • ${def.players}`;
      refs.theaterScore.textContent = '0'; refs.theaterBest.textContent = String(getBest(gameId)); refs.theaterRules.textContent = def.rules; refs.theaterMount.innerHTML = '';
      activeGameInstance = def.factory(refs.theaterMount, {
        engine: Engine, sfx,
        onScoreUpdate(sc) { refs.theaterScore.textContent = String(sc); if (sc > getBest(gameId)) refs.theaterBest.textContent = String(sc); },
        onGameOver(sc, stars) {
          const prev = getBest(gameId), isNewBest = sc > prev;
          if (cloud && cloudState.user) { saveRoundToCloud(gameId, sc, stars); return { isNewBest, best: Math.max(prev, sc), stars: Math.max(getStars(gameId), stars) }; }
          if (cloud) { pendingUnsavedRound = { gameId, score: sc, stars }; renderSaveBar(`Great round (${sc} pts)! Sign in with Google to save your score & stars:`, true); }
          return { isNewBest: false, best: prev, stars: getStars(gameId) };
        },
      });
      refs.theaterModes.innerHTML = '';
      const am = activeGameInstance.getMode ? activeGameInstance.getMode() : '';
      (activeGameInstance.modes || []).forEach((m) => {
        const pill = document.createElement('button'); pill.type = 'button'; pill.id = `mode-btn-${m.id}`;
        pill.className = 'fg-mode-pill' + (m.id === am ? ' fg-mode-active' : ''); pill.textContent = m.label;
        pill.addEventListener('click', () => {
          sfx.tap(); pendingUnsavedRound = null; renderSaveBar('', false);
          activeGameInstance.setMode(m.id);
          Array.from(refs.theaterModes.children).forEach((ch) => ch.classList.remove('fg-mode-active'));
          pill.classList.add('fg-mode-active');
        });
        refs.theaterModes.appendChild(pill);
      });
      syncSoundButtons(); window.scrollTo({ top: 0, behavior: 'auto' });
    }

    function returnToLobby() {
      if (activeGameInstance && activeGameInstance.destroy) activeGameInstance.destroy();
      activeGameInstance = null; activeGameDef = null; currentView = 'lobby'; pendingUnsavedRound = null; renderSaveBar('', false);
      refs.theaterView.classList.add('fg-hidden'); refs.lobbyView.classList.remove('fg-hidden');
      syncGlobalStats(); renderHero(); renderGrid(); window.scrollTo({ top: 0, behavior: 'auto' });
    }

    const cloud = CloudLib ? CloudLib.createCloudBridge({
      onChange(next) {
        Object.assign(cloudState, next);
        renderAuthHeader(); syncGlobalStats();
        if (currentView === 'lobby') { renderHero(); renderGrid(); }
      },
    }) : null;

    refs.searchInput.addEventListener('input', (e) => { searchQuery = e.target.value; if (activeFilter === 'roadmap' && searchQuery.trim()) activeFilter = 'all'; renderFilters(); renderGrid(); });
    const tSnd = () => { soundEnabled = !soundEnabled; syncSoundButtons(); if (soundEnabled) sfx.pop(); };
    refs.soundBtn.addEventListener('click', tSnd); refs.theaterSoundBtn.addEventListener('click', tSnd);
    refs.backBtn.addEventListener('click', () => { sfx.tap(); returnToLobby(); });
    refs.theaterRestart.addEventListener('click', () => { sfx.tap(); pendingUnsavedRound = null; renderSaveBar('', false); if (activeGameInstance && activeGameInstance.restart) activeGameInstance.restart(); });

    syncSoundButtons(); renderAuthHeader(); syncGlobalStats(); renderHero(); renderFilters(); renderGrid();
    return { sfx, registry, cloud, launchGame, returnToLobby, getCurrentView: () => currentView };
  }

  root.FunGamesPortal = { createPortal };
})(typeof globalThis !== 'undefined' ? globalThis : this);
