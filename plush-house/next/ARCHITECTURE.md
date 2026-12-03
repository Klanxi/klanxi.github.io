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
