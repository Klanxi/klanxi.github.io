# Plush House — Next Core Preview

Development preview; not a 1.0 release. Existing 0.8 remains the production version.
Clone the branch, then from repository root run `python -m http.server 8000` and open http://localhost:8000/plush-house/next/. No npm dependencies for the game.

Original 13 WebP toys and existing garment/accessory/audio resources are reused. Five rooms; up to three independently selectable pets; feeding, sequential bathing, play, sleeping, garden and wardrobe; RU/EN/RO. Touch/tap or pointer drag. Separate preview save key, one-way import from 0.8. No external APIs.

Run `node plush-house/next/tests/core.test.cjs` from repo root. See QA-REPORT.md for actual test scope and release blockers.

## Stage 2: wardrobe and animation
Run both `node plush-house/next/tests/core.test.cjs` and `node plush-house/next/tests/wardrobe.test.cjs` from repository root. Open http://localhost:8000/plush-house/next/wardrobe-qa.html for all 117 garment and 91 accessory combinations rendered with the original resources and the same fitting module as the game. Scroll the contact sheet horizontally on narrow displays. This is a QA page, not part of the children's UI.

## Stage 3: audio
Run `node plush-house/next/tests/audio.test.cjs` in addition to the existing core and wardrobe tests. Four independent channels (animal, speech, action effects, music); music is opt-in. In Settings, each channel has a toggle and persisted volume; speech shows availability and has a test button. The bundled voice-pack.js is intentionally empty in GitHub until a generated pack is installed. To generate the full offline pack locally, install Node, eSpeak/eSpeak NG and FFmpeg with libmp3lame, then run `node plush-house/next/tools/build-voice-pack.cjs`. This replaces only next/voice-pack.js. The generated pack contains 297 clips (33 phrase variants x 3 languages x 3 voice presets), about 2.7 MiB uncompressed JS. The existing local-device voice fallback and text remain available if clips fail. No remote speech calls. This is still a development preview.

## Stage 4: interactive rooms
Open the room-object shelf to change between groups, select an item and tap or drag to a pet. The kitchen has food/drinks, a cut/mix/serve recipe and pour/drink cup sequence; bathroom has faucet/tub controls and care tools; playroom has toy reactions, shape matching and a free drawing canvas; bedroom has four individual bed styles, night light and a short story; garden has plant/water/harvest progression and outdoor play. Game state is saved under the existing preview key, with defaults for old saves. Drawing is session-only; no timed challenges or penalties. The new voice table contains 70 phrase variants; the generator targets 630 synthetic clips (3 languages x 3 presets). The previous 297-clip pack remains partial, new audio has not been generated/committed.

Run `node plush-house/next/tests/rooms.test.cjs` plus core, wardrobe and audio tests. For real Chromium with a checkout: install Python Playwright and Chromium (`python -m pip install playwright`, `python -m playwright install chromium`), then run `python plush-house/next/tests/browser.test.py`. Optional `PLUSH_SCREENSHOTS=./qa-screens` saves viewport screenshots. Restricted runners can pass `--inject` with explicit local assets; that mode uses a storage fixture and must not be mistaken for end-to-end HTTP/asset testing.

## Stage 5: games and illustrated objects
In Playroom → Creativity → All games, open any of 12 activities: color, shape, count, size, matching pet cards, bubbles, stacking rings, three-piece photo puzzle, hidden toy, sorting, eight-key piano, or flower coloring. The previous shape-matching and free drawing shortcuts still work. The ten validated modes save independent round, progress, and wins per pet; piano and coloring are free play, not scored. No timers or penalties. Original pet photos are used for matching and puzzle pieces. The object shelf and 40 tool/food slots now use original state-aware SVG illustrations; some other tools remain emoji. This is an illustrated control shelf, not fully animated scene furniture.
Run `node plush-house/next/tests/games.test.cjs` and `node plush-house/next/tests/games-ui.test.cjs` in addition to prior suites. The Chromium script includes Stage 5 scenarios, but its new cases have NOT been executed in the current restricted environment. The updated phrase table contains 71 variants (639 expected synthesized clips); the expanded pack is not generated or installed.
