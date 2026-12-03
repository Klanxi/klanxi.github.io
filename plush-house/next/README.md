# Plush House — Next Core Preview

Development preview; not a 1.0 release. Existing 0.8 remains the production version.
Clone the branch, then from repository root run `python -m http.server 8000` and open http://localhost:8000/plush-house/next/. No npm dependencies for the game.

Original 13 WebP toys and existing garment/accessory/audio resources are reused. Five rooms; up to three independently selectable pets; feeding, sequential bathing, play, sleeping, garden and wardrobe; RU/EN/RO. Touch/tap or pointer drag. Separate preview save key, one-way import from 0.8. No external APIs.

Run `node plush-house/next/tests/core.test.cjs` from repo root. See QA-REPORT.md for actual test scope and release blockers.

## Stage 2: wardrobe and animation
Run both `node plush-house/next/tests/core.test.cjs` and `node plush-house/next/tests/wardrobe.test.cjs` from repository root. Open http://localhost:8000/plush-house/next/wardrobe-qa.html for all 117 garment and 91 accessory combinations rendered with the original resources and the same fitting module as the game. Scroll the contact sheet horizontally on narrow displays. This is a QA page, not part of the children's UI.

## Stage 3: audio
Run `node plush-house/next/tests/audio.test.cjs` in addition to the existing core and wardrobe tests. Four independent channels (animal, speech, action effects, music); music is opt-in. In Settings, each channel has a toggle and persisted volume; speech shows availability and has a test button. The bundled voice-pack.js is intentionally empty in GitHub until a generated pack is installed. To generate the full offline pack locally, install Node, eSpeak/eSpeak NG and FFmpeg with libmp3lame, then run `node plush-house/next/tools/build-voice-pack.cjs`. This replaces only next/voice-pack.js. The generated pack contains 297 clips (33 phrase variants x 3 languages x 3 voice presets), about 2.7 MiB uncompressed JS. The existing local-device voice fallback and text remain available if clips fail. No remote speech calls. This is still a development preview.
