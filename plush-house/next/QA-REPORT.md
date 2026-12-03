# QA report — 2026-12-03

Status: development preview; **NOT approved for production**.

- 13,728 ordered three-pet layout/size cases across eight scene dimensions passed in Node.
- All 13 pet IDs passed core care, sleep, style independence and serialized-state tests.
- Real Chromium via Playwright: 84 checks, zero page JavaScript errors. Native pointer drag, selected friend, roster order, bathing, sleep/blanket, fitting preview, locale switch, restored serialized state and all 13 oscillator start paths.
- Browser viewport matrix: 320x568, 390x844, 768x1024, 820x1180, 1024x768, 1180x820, 1280x800, 1920x1080. All three targets aligned at bottom, same height, no horizontal overlap or page-wide overflow. Stage scrolls on first two sizes.
- Browser test injected exact index.html/core.js/app.js/style.css into real DOM; source hashes matched repository. The environment blocked URL navigation (including local HTTP) and did not expose public page. Artwork, garments and persistent storage were test fixtures. Actual original asset strings were independently compared with 0.8: all 13 exactly identical.
- Visual inspection of fixture screenshots identified a label alignment issue; corrected fixed label height and repeated 84-check run successfully.

Not verified: actual original artwork/garment fitting matrix, real deployed page, network loading, physical iPad/Android, Safari/Firefox, real localStorage across sessions, recorded audio playback/listening or speech intelligibility, full existing feature parity. No new recordings or custom rig. Do not merge as replacement for 0.8 or label 1.0. The existing public version was not altered.

## Stage 2 — code review, wardrobe and motion
**Still a development preview; not production-approved.**
- Re-inspected all 13 original pet photos and all seven actual hat textures via GitHub; inspected representative garment images. Verified actual WebP headers of all 13 pets, 9 garments and 7 accessories against fitting dimensions.
- Node: existing 13,728 ordered lineup scenarios and 13 individual pet scenarios passed. New tests: 117 garment geometries, 91 accessory geometries, 1,040 combined garment/hat states (including none), 4,160 clearance scenarios. All passed. Initially caught a unicorn sun-hat crossing the calibrated horn boundary; fixed and retested.
- Chromium: original 84 assertions passed; 25 additional assertions passed. No page JavaScript errors in either run. The new checks covered preserved DOM identity/focus, an actual Web Animation continuing after another pet's action, wake shortcut, light toggle, blanket preview, masks and contact sheet counts/width. A wide-dog contact sheet overlap was found by inspecting a fixture screenshot, fixed and retested.
- Browser tests used actual source code injected in Chromium with test image and storage fixtures. Direct published URL / raw asset access from the container remained blocked; original composited fitting on actual photos has NOT been visually validated, no physical devices or live speech/audio were listened to. Contact sheet uses the real repository assets when run normally, but the browser test used fixtures.
- The previous stage source hashes and new code copies were checked against GitHub. Original toy, garment and accessory source files were not modified.
- Next release gates: visually review each real contact-sheet combination, add true layered character art or verified facial animations, integrate richer action effects and audio, restore remaining 0.8 features and device-test. Do not replace main with incomplete preview.

## Stage 3 — audio manager review
- Executed exact fetched repository sources in the JS runtime: core suite 13,728 layout cases and 13 pet cases; wardrobe suite 117 garment / 91 accessory / 1,040 combined / 4,160 clearance cases. All passed. New deterministic audio test: 95 assertions passed with simulated media, speech, timers and Web Audio objects, including all 13 animal paths, four channel independence, failed media fallback, stale async guards, room/visibility cleanup, mute/duck, speech dedup and all effect keys. Syntax compilation of final app.js passed. Additional state checks for invalid numeric volumes, all four toggle/volume keys and invalid volume actions passed. No full browser UI regression rerun for stage 3.
- Parsed actual WAV resources in parent animal-audio.js: cat 1.25s, dog 1.00s, pig 0.97s; mono 24kHz 16-bit PCM, nonzero RMS. No listening test.
- Generated offline speech locally using the included generator: 297 MP3 clips (33 phrases x 3 languages x 3 presets), 2,088,472 bytes of compressed audio. Real Chromium decoded all 297: duration 0.859–2.554s, minimum RMS 0.0372, maximum peak 0.7272, no failed clips. One Russian drying response played in an HTML Audio element through ended, readyState=4, no page errors. This verified media/PCM, not audibility or pronunciation. The generated pack is delivered separately in a ZIP; the GitHub branch contains generator and empty placeholder, not the generated pack, due to unavailable direct binary transfer. Browser integration, actual Safari/iPad/Android playback, real audio listening, visual original wardrobe and feature parity remain release gates.
- No changes to production main; PR stays draft. No new natural animal recordings or voice actors, and music is a simple procedural prototype.
