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

## Next Core — Stage 4
- Fixed failed-speech watchdog cleanup and speech mute/re-enable, invalid audio IDs, repeat bath reward, wet/foamy sleep, running faucet on room exit, and success effects on denied actions.
- Added five grouped room catalogs (58 mapped tool slots plus matching game), item-specific food, recipe/cup sequencing, bath water level, per-pet bed colors, story, shared garden progression, shape matching and free drawing. Added mouth-anchored food effects and drag-point care particles, 27 extra procedural effects, 37 new localized phrase variants. Old voice pack now reported as partial; generator supports all 70 variants.
- Actual Chromium regression found reduced size on 320x568 (118 px), corrected to 188 px. Compact header and tray preserve accessibility. Still draft, not full fidelity to 0.8 or master specification.

## Next Core — Stage 5
- Reviewed 0.8 mini-game catalog; added/recovered seven prior activity concepts, retained legacy matching/drawing, and added size, stacking, photo puzzle, hiding, sorting and coloring. Twelve gallery entries. Ten modes use validated saved progress per pet; free play piano/coloring are unscored.
- Fixed invalid boolean saves, sleeping-with-wet-state restoration, invalid room/art keys, pointer capture cleanup, stale mini-game callbacks and puzzle aspect ratio.
- Added 15 original illustrated furniture controls and 40 SVG tool/food assets; state-dependent artwork and shared drag/reaction images. These are original vector illustrations, not photographic objects or animated scene furniture.
- 33,490 mini-game logical assertions / 1,560 completed rounds / 5,304 transitions, 2,481 mock-node UI checks / 780 renders; 178 audio assertions. Existing suites pass. New real-browser scenarios written, not run. Remain draft.

## Next Core — Stage 6
- Fixed blocked next choice after memory mismatch, missing new-game win reaction, stale speech event handling, small-screen piano keys and size/color confounding. Added per-pet breathing amplitudes.
- Introduced optional experimental photo-texture face rig: 13 profiles, 26 eye regions and 12 muzzle regions, actual audio lifecycle-driven speaking state. Off by default pending real photographic visual approval. Added comparison page and tests. No independent limb assets or phoneme lip-sync.

## Next Core — Stage 7
- Fixed late TTS callback after synchronous failure and incomplete facial patch readiness. Added safe save manager, previous-valid backup, legacy migration protection, explicit JSON export/import confirmation, storage warnings and conflict detection.
- Added scoped PWA manifest, original SVG icon, versioned service-worker shell (21 resources), offline cache status and failed-install cleanup. Main unchanged. 42 save and 60 simulated cache assertions passed; 197 audio assertions and all prior pure suites passed. Real HTTP/offline test written, not executed because Chromium localhost navigation is blocked. No stable release claim.

## Stage 8.1–8.2 prototype (development branch)
- Independent layered bedroom furniture with four palettes and awake front-rail suppression; static-photo sleep approximation.
- Room-object hit targets for planting, watering, harvesting, fruit preparation, pouring and clearing dishes. Existing pet care and immediate room controls remain available.
- Room object strip moved inside the room; PWA cache release advanced. No new photographic assets or production deployment.

## Stage 8.3 — bedroom prototype
- Created original daytime and nighttime bedroom SVG backgrounds with soft lighting, floor perspective, textile details and window scenery. Other rooms unchanged.
- Added direct scene night-light toggle, fallback original art, corrected pressed state and bed palette, improved mattress/blanket shading.
- Fixed tiny pet geometry on short landscape screens, guarded unknown tool IDs, expanded browser tests and fixed cache resource/missing count assertions.
- Two new assets cached; no production merge or save schema change.

## Stage 8.3–8.8 — development candidate
- Added new kitchen, bathroom, playroom and garden SVG backdrops, joining day/night bedroom; integrated with fallback and offline caching.
- Added direct tub tap and piano actions; distinguished selected furniture from toggle state, removed pet FX from global actions; water fill level changes visual.
- Fixed sleep photo/outfit aspect mismatch, improved crown and outfit shading, introduced independent bounded fit tuning for 13 x 9 pet/item slots with backwards-compatible saves.
- Added blanket/story/music motion poses, unsupported animation guard, gentler oscillator tones and distinct local speech rates. Larger action art and labels.
- Updated unit, wardrobe, save, browser/offline regression scripts; added motion tests and non-deploying GitHub Actions QA. 639-clip local synthetic voice pack generated and decoded separately; not committed. No production merge. Stable release remains blocked.

## Stage 9 release candidate preparation
- Target hints now follow a fresh drag; clear drag source and highlights on cleanup; opening dialogs clears stale tools. Furniture animation failure cannot abort a successful action.
- Scope cache names by application path to prevent preview/production cross-deletion. Existing legacy unscoped caches retained.
- Build immutable voice-enabled overlay with per-file SHA-256, content fingerprint, full phrase coverage and MP3 header validation. CI tests overlay rather than source placeholder, including representative offline speech playback in all three languages, uploads candidate only on success; no auto-deployment.

## 11.0 Living House
- Five generated room backdrops in portrait and landscape, 50 alpha-cropped WebP furniture/tool assets, scene-local click targets.
- Direct tap actions with native drag still supported. Fridge door, overhead shower on/off, rain/foam/drying, separate duck, bed/cover/night mode, rolling ball, piano/drawing and existing games, garden cycle.
- Original 13 photos, outfits, all 639 clips, existing game state and offline cache maintained. All tests passed in Actions 47328797066; physical iOS review pending.
