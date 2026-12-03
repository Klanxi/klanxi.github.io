# Changelog

## Next Core preview — 2026-12-03
- Independent reducer and per-pet state, stable roster slots, common baseline.
- Responsive stage with horizontal scrolling for narrow devices.
- Sequential bath actions; blanket and sleep independent.
- Existing wardrobe textures, calibration profiles and selected paw masks; live fitting preview.
- Local speech voices only; existing cat/dog/pig recordings and 13 simple oscillator fallbacks.
- Three UI languages, separate save key and migration.
- No production changes. Not feature-complete: mini-games, detailed room interactions, richer animation, music, PWA and comprehensive asset QA remain.

## Next Core — Stage 2
- Fixed full-scene DOM churn, lost focus, interrupted reactions, duplicate-speech suppression across pets, invalid saved values, night-light interaction and wake access in other rooms.
- Recalibrated clothing using source photos, retained paw masks for hippo, koala and penguin, constrained unicorn headgear outside its horn zone and reserved vertical space for hats.
- Added 8 live blanket previews, individual idle timing and event-specific whole-sprite reactions.
- Added contact sheet for all 208 individual outfit/accessory combinations and numerical regression tests. No new source images or recordings; layered facial/limb art remains outstanding.

## Next Core — Stage 3
- Replaced shared speech/animal cancellation with independently managed sound, voice, effects and music channels.
- Added distinct pet profiles, action sounds, room music, automatic ducking, persistent volume sliders, local speech availability and voice test. Added media error fallback, stale async guards, leave/room/background cleanup, disabled speaker indicator, stricter malformed-save numeric handling. No autoplay before gesture; music opt-in.
- Added offline speech generator and loader; 297 locally generated synthetic clips validated in Chromium, provided separately as ZIP (not committed to branch). No professional recordings. Added audio regression test.
