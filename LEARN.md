# LEARN.md — Inside `fun-games`

Created by **Kushal Paudel** (`https://github.com/Kushalpaudel70`).

## 1. Problem & One-Page Architecture

Most free browser game portals are cluttered with intrusive ads, trackers, and heavy third-party embeds. `fun-games` is a lightweight, zero-ad, all-ages HTML5 Canvas arcade housing 25+ instant-play games sharing one modular game loop, responsive touch/keyboard input layer, and optional score persistence.

```mermaid
flowchart LR
  Portal["Portal UI (index.html + src/portal.js)"] --> Engine["Shared Arcade Loop (src/engine.js)"]
  Engine --> Waves["25+ Modular Games (src/games*.js)"]
  Portal --> Persist["Local High Scores + Optional Cloud Leaderboard (firestore.rules)"]
  Waves --> Tests["Automated Logic & 1,200-Game Scalability Suite (tests/verify_games.mjs)"]
```

## 2. Five Key Engineering Decisions & Rejected Alternatives

1. **Pure HTML5 Canvas 2D + modular wave files over a multi-MB WebGL engine:** Enables sub-second loading on budget phones and effortless GitHub Pages hosting.
2. **Strict separation of game modules (`games.js` through `games-wave5.js`) registered into one portal:** Lets the catalog scale cleanly (verified to 1,200 registered games in tests) without monolithic spaghetti code.
3. **Zero advertisements, popups, or third-party trackers:** Safe for students and families.
4. **Static GitHub Pages compatibility (`./` relative paths):** Works directly at `https://kushalpaudel70.github.io/fun-games/` with zero server bills.
5. **Security-linted `firestore.rules`:** Keeps optional leaderboard writes bounded and validated.

## 3. Ten Likely Interview Questions & Honest Answers

1. **How do 25+ games share one portal without leaking `requestAnimationFrame` loops?** Switching games cleanly cancels the active animation frame ID and detaches previous keyboard/canvas listeners before mounting the next game.
2. **How do you test browser canvas games headlessly?** `tests/verify_games.mjs` validates every game registry entry, core scoring/collision helpers, and catalog scaling in Node.js without needing a GPU.
3. **Why is a Firebase `apiKey` visible in `public/firebase-bundle.js`?** Firebase Web API keys are public client project identifiers by design; real security is enforced by `firestore.rules` on the server.
4. **Does it work offline?** Yes — core single-player arcade play runs 100% in the browser; cloud leaderboard sync simply degrades gracefully to local scores when offline.
5. **How are touch devices supported?** Responsive canvas scaling and on-screen directional/tap controls adapt automatically for mobile screens.
6. **How did you guarantee MIT licensing and CI?** `v1.1.0` added the MIT `LICENSE`, GitHub Actions CI workflow, privacy notice, and `CHANGELOG.md`.
7. **How does `fun-games` differ from the upcoming `kushal-games` repo?** `fun-games` is the rapid 25-game arcade portal, whereas `kushal-games` houses deep standalone board/strategy engines like Bagh-Chal (10,000-game proof) and Chess (perft depth 5 proof).
8. **What happens if a user enters HTML in a player name?** Display strings use safe text rendering (`textContent`), preventing XSS.
9. **What are the current limitations?** No real-time multiplayer server (by design, to keep running cost at zero) and no Service Worker precache manifest yet.
10. **What was tested vs not tested?** Automated Node logic tests, GitHub Actions CI, and Chromium QA passed; physical touch-phone frame-rate benchmarks are not yet measured.

## 4. Three Hands-On Exercises

1. Add a Service Worker (`sw.js`) and `manifest.webmanifest` so all 25 games install cleanly as an offline PWA.
2. Add a `prefers-reduced-motion` check in `src/engine.js` to tone down screen-shake/particle bursts automatically.
3. Add a pause-on-tab-blur listener (`visibilitychange`) so games auto-pause when switching tabs.

## 5. Five-Minute Demonstration Script

1. **0:00–1:00:** Open `https://kushalpaudel70.github.io/fun-games/` and filter across categories.
2. **1:00–2:30:** Launch two games, demonstrate instant keyboard/touch play and clean game switching.
3. **2:30–4:00:** Inspect `src/engine.js` and `firestore.rules` to explain lifecycle cleanup and data safety.
4. **4:00–5:00:** Run `npm test` in the terminal to verify all 25 games and scalability checks pass.
