# Fun Games (`फन गेम्स`)

All-ages (4–99), 100% free online game portal engineered to scale cleanly to **1,000+ games**.

## Milestone 1 Contents
- **5 Playable Flagship Games:**
  1. **Sky Glider Deluxe** (`sky-glider`) — 60fps canvas flyer with Kids/Relaxed, Standard, and Pro Flyer modes, changing skies, stars & shields.
  2. **Block Craft 8×8** (`block-craft`) — Untimed polyomino puzzle with tap-or-drag placement, simultaneous row/column clearing preview, combos, and tray refresh.
  3. **Prism Breaker** (`prism-breaker`) — 5 handcrafted brick stages with Wide Paddle, Multiball, Fireball, and extra heart capsules.
  4. **Crown Merge 2048+** (`crown-merge`) — Classic `4×4` & forgiving `5×5` modes with Undo stack, swipe/D-pad/keyboard support, endless past 2048.
  5. **Four-in-a-Row Arena** (`four-in-a-row`) — `7×6` Connect-4 with Kids Bot, Smart Bot, alpha-beta Minimax Grandmaster AI, and 2-Player pass & play.
- **Wave 2 Queue (#006–#010):** Memory Match Safari, Sudoku Zen Master, Word Hunt Arena, Classic Snake Deluxe, Royal Checkers Club (with interactive priority voting persisted in `SafeStore`).
- **1,000+ Scalable Architecture:** Tokenized search, pagination, and single-call registration in `src/engine.js`.

## Adding Games #006 Through #1,000+
1. Implement a factory function `(container, ctxApi) => ({ modes, getMode, setMode, restart, togglePause, destroy })`.
2. Register the game once via `registry.register({ id, number, title, subtitle, category, ageGroup, ageLabel, players, controls, accent, tags, playable: true, rules, cover, factory })`.
3. Add deterministic pure logic helpers to `src/engine.js` and tests to `tests/verify_games.mjs`.

## Running Tests
```bash
node /home/antigravity/fun-games/tests/verify_games.mjs
```
