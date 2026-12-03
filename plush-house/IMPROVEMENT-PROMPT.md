# Plush House — release 0.4 engineering brief

## Role and goal
Act as a senior children's game designer, 2D animation engineer, web audio designer, accessibility specialist, and QA engineer. Improve the existing browser prototype in place, not with a new unrelated design. Make familiar plush toys feel alive and encourage gentle, creative care for children aged 3–5.

## Requirements
- Retain all 13 original sprites and five rooms, Russian/English/Romanian, existing mini-games, offline-capable core, touch/mouse controls, and save migration.
- Add individually calibrated facial overlays, blinking, sleep eyes, mouth movement during chewing/speech, expressive idle and feedback animation.
- Give rooms distinct objects children can touch. Feed by tap or drag, show food moving to the mouth, make bathing a soap/rinse/dry sequence, allow blankets and lighting in the bedroom, bouncing ball and free bubbles, an untimed musical toy and garden activities.
- Add a wardrobe with visible outfit previews, different clothes, hats and accessories, blanket designs and per-pet persistent choices. Friends should wear saved outfits and be independently interactable.
- Add contextual voice guidance and distinct, gentle audio feedback. Respect independent audio switches and browser autoplay restrictions. No external tracking, ads, paid items, punitive timers, or loss of care while away.
- Large controls and forgiving interactions, appropriate for pre-readers; use icons and localized text; respect reduced motion.
- Verify syntax, core state transitions, persistence, and integrations. Report what has and has not been tested honestly; device and visual QA remain essential.
- Publish only within plush-house/ in the existing GitHub Pages repository; do not alter other games or the homepage.

## Implementation note
Version 0.4 adds a separate enhancement script over the existing self-contained HTML and uses 2D sprite overlays, not a complete skeletal animation system. The game must be tested on actual iPad/Android hardware before production distribution.
