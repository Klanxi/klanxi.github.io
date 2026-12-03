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

## Stage 5
- games.js: pure deterministic board generator and per-game normalization/move reducer; revision tokens reject stale or duplicate moves, solved rounds award one star, wrong attempts never remove progress. The core validates room, pet, activity, revision and choice. New per-pet activities book migrates preview saves with defaults. Invalid saved care flags and incompatible wet/sleep state are normalized.
- games-ui.js: localized menu and renderer, distinct shapes, count/size/sort, card reveal/matching, bubble masks, ordered puzzle/ring steps, empty chests, free piano and coloring; original pet images retain aspect ratio in the puzzle. Stale callbacks cannot switch the targeted pet/mode. Drawing remains the earlier local canvas.
- props.js: 15 original SVG furniture/control illustrations and 40 item illustrations; deterministic data URIs, no external asset requests. Selected/open cupboard, tap, tub, bed, cup and garden states are represented. Drag ghost and successful pet reactions reuse the same item art. Actual background furniture remains decorative; no photographic replacement or independent scene rig.
- Drag cleanup releases pointer capture on cancellation, modal open and page hide. Audio note uses existing effects channel with bounded cancellation and mute support.

## Stage 6
- rig.js: 13 manually calibrated photographic pixel-coordinate profiles; two eye regions each and 12 conservative muzzle regions. Canvas generates feathered overlays from original local source pixels, one texture read per mounted pet. Dimensions must match original assets; fail closed if texture read is unavailable. Optional opt-in state, stable layer lifecycle, sleeping/reduced motion support. No face patch changes original source image or layout. Fur sampling is a closure approximation, not authored eyelid art. No separate head, limbs, gaze tracking or phoneme lip-sync.
- audio.js exposes one actual-playing observer. HTMLAudio playing/waiting/pause/ended/error and utterance start/pause/resume/end/error plus cancellation tokens determine speaking state. Stale callbacks cannot restart it. Rig tracks active speaker independently of mounted preview layers. Room changes, mute, removal and visibility stop state safely.
- motion.js adds individual breathing amplitudes and join/miniWin reactions. Memory mismatch UI re-enables both revealed cards; size game uses same color, mobile piano uses two rows.
- rig-qa.html / rig-qa.js: standalone photographic comparison matrix; no save mutation. Full real-photo visual approval remains outstanding.

## Stage 7
- save.js owns primary/backup keys, strict version/shape validation, one-way legacy import, explicit recovery/import, portable JSON export, storage failure reporting and best-effort cross-tab conflict detection. Normalization remains in core.js. No automatic overwrite when prior state is damaged or unsupported, no cloud service, no remote transfer. Explicit import can replace existing progress. Backup retains the previous valid primary; simultaneous multi-tab writes are not atomic across tabs.
- sw.js is scoped to next/ and caches the 21 declared shell resources; install failure deletes incomplete new cache, activation removes only namespaced old preview caches, no skipWaiting. Known resources are cache-first with network fallback if missing; preview root/index navigations use the cached entrypoint. Unknown, cross-origin, non-GET and other site navigation requests are not intercepted. Bump release ID for every shell update. offline.js verifies all resource keys through the current controller and handles status races. No claim of guaranteed storage persistence or complete offline voice content.
- Audio guards abandoned utterance callbacks when speak throws; rig readiness requires both eye patches. Existing experimental face motion remains opt-in.

## Stage 8.1–8.2 prototype
- Stable per-pet target contains separate bed back/mattress/pillow, animated photo + wardrobe, blanket and front rail. The front rail is hidden for awake pets; bed colors remain per pet. Sleep pose is whole-photo, not a rig.
- rooms.js classifies furniture-targeted items; app.js routes taps and pointer drops by target type, rejects wrong target actions, and avoids pet FX for furniture actions. Shared plant work can proceed while the selected pet sleeps. Kitchen prep/cup state remains per pet for save compatibility.
- Existing illustrated object strip placed in a reserved scene zone; scene layout and full artistic backgrounds remain outstanding. PWA shell release bumped, no new storage schema.

## Stage 8.3 — bedroom prototype
Bedroom art is a pair of original standalone SVG resources with matched perspective, independent of the pet and furniture layers. app.js swaps them by room/dark state, with original art fallback on load failure. The bedroom lamp is a direct toggle and selects the night tools; pressed state consistently means light on. Short landscape viewports reserve a lateral object strip rather than reducing the pet height. rooms.js rejects unknown tool IDs before target classification. Bed preview palette matches bed layer styles. Service worker shell contains 23 resources; RELEASE stage8-bedroom-preview-2.

## Stage 8.3–8.8 development candidate
- Six standalone original SVG backgrounds (kitchen, bath, play, garden, day/night bedroom) are selected by room and dark flag; failed images fall back to previous art. Foreground object controls are separate, state-aware illustrated targets, not fully rigged furniture. Direct lamp/tap/piano controls preserve existing tool access. No animal motion/effects on room or shared-object actions.
- styles[i].shirtFit is an additive normalized 10-entry array (index 0 fixed at zero, 1–9 bounded integers -2..2). Existing v1 saves normalize to zeros. Reducer validates active shirt and adjustment; fitter changes collar and available width while retaining original aspect bounds and safe hem. App uses adjusted style in visual cache key. Crown SVG is shared by stage and chooser. Rest pose uniformly scales the photo/outfit wrapper to avoid letterboxing drift.
- Motion catches animation errors; adds blanket/story/music poses. Audio fallback tones softened; local voice rate follows three presets; original recordings unchanged. Full generated pack delivered separately. CI on branch/PR builds pack and executes unit, Chromium and offline tests without deploy permissions. 27 cached shell assets; release stage8-all-rooms-preview-4.
