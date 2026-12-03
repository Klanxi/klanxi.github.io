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
