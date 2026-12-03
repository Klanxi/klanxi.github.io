# Architecture

Dependency-free browser JavaScript/DOM/CSS; selected to support existing static GitHub Pages hosting and avoid another layer of overrides.
- core.js: normalization, state reducer, allowed actions, responsive stage math. No DOM dependency.
- app.js: render/dispatch, input, persistence, asset fitting, speech/audio.
- original-assets.js: exact 13 original WebP data strings, names, reused room illustrations.
- style.css/index.html: preview UI and responsive layout.
- ../wardrobe-assets.js, ../fit-assets-v07.js, ../animal-audio.js: unchanged existing resources.
- tests/core.test.cjs: dependency-free regression test.
Preview storage plush-house-next-preview-v1; import plush-house-v2 only when preview data does not exist. Never overwrite the old key. Stable party order independent of active ID.
Next: split audio/wardrobe into modules, richer interactions, accessible parental settings, PWA, actual production asset matrix and physical device QA.

## Stage 2
- wardrobe.js: 13 torso and head profiles, 9 cut profiles, aspect-ratio bounds, paw occlusion, headgear clearance and blanket preview. Shared renderer for stage, fitting room, and QA matrix.
- motion.js: 13 idle profiles and event-specific Web Animations, one cancellable animation per pet. These are whole-sprite animations, not a skeletal rig.
- app.js now reconciles stable pet DOM nodes by ID, keeps action/navigation buttons stable when possible, and updates only changed visual layers. The layout accounts for hats above the original image bounds. Sleeping pets can be explicitly woken outside the bedroom.
- wardrobe-qa.html / wardrobe-qa.js: separate contact sheet (no game state mutation).

## Stage 3
- audio.js owns four separate channel lifecycles, one shared Web Audio context, per-channel gain and cancellation tokens, media failure/timeout fallback, speech ducking, user-gesture unlock, page visibility cleanup, and room music scheduling. Music is initially disabled. Each channel has independent saved volume/toggle; a new event supersedes the previous event on its own channel, not others. System speech can be stopped when its volume is changed; media and Web Audio volumes are adjustable live.
- 13 animal profiles, existing cat/dog/pig clips, 20 original synthesized action patterns, five room-specific short original synthesized music motifs. The remaining animal sounds are stylized synthetic patterns, not species recordings.
- voice-pack.js is an optional offline resource (empty placeholder in branch); generator creates three presets per phrase/language and the manager applies individual playback rates. Device speech is local-only fallback; text is always shown. No personal data sent by this code to voice services.

## Stage 4
- core.js owns the validated room action catalog, alias mapping, per-pet preparation/cup/bed/game state and shared bath/plant state. Distinguishes successful performance from a rejected action that still selects a pet; rejected actions may offer guidance but never trigger success animation or reward. Full-bath credit is consumed when dried, and wet/foamy pets cannot be put to bed. Old base action IDs remain accepted.
- rooms.js defines localized grouped props, additional phrases and bounded pet-local transient feedback layers. The app renders at most four shelf groups and six regular tools (+ wake when needed), with global faucet/tub/light controls separate from pet targeting. The original decorative room artwork is retained. Visual props remain icons/particles, not independent animated furniture models.
- Matching uses deterministic round IDs, shape and position variations, replay rejection, no timer and no punishment. Drawing uses a pointer-captured local canvas, with no upload or persistent artwork. New state is backward-compatible within preview version 1.
- Audio guards validate IDs and language, clear failed-speech watchdogs and reset dedup on stop. New actions have procedural sound effects; voice pack completeness is checked against the actual phrase table. The generator merges room phrases.
