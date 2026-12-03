# QA report — 2026-12-03

Status: development preview; **NOT approved for production**.

- 13,728 ordered three-pet layout/size cases across eight scene dimensions passed in Node.
- All 13 pet IDs passed core care, sleep, style independence and serialized-state tests.
- Real Chromium via Playwright: 84 checks, zero page JavaScript errors. Native pointer drag, selected friend, roster order, bathing, sleep/blanket, fitting preview, locale switch, restored serialized state and all 13 oscillator start paths.
- Browser viewport matrix: 320x568, 390x844, 768x1024, 820x1180, 1024x768, 1180x820, 1280x800, 1920x1080. All three targets aligned at bottom, same height, no horizontal overlap or page-wide overflow. Stage scrolls on first two sizes.
- Browser test injected exact index.html/core.js/app.js/style.css into real DOM; source hashes matched repository. The environment blocked URL navigation (including local HTTP) and did not expose public page. Artwork, garments and persistent storage were test fixtures. Actual original asset strings were independently compared with 0.8: all 13 exactly identical.
- Visual inspection of fixture screenshots identified a label alignment issue; corrected fixed label height and repeated 84-check run successfully.

Not verified: actual original artwork/garment fitting matrix, real deployed page, network loading, physical iPad/Android, Safari/Firefox, real localStorage across sessions, recorded audio playback/listening or speech intelligibility, full existing feature parity. No new recordings or custom rig. Do not merge as replacement for 0.8 or label 1.0. The existing public version was not altered.
