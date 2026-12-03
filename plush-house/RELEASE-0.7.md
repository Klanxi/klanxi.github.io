# Plush House 0.7

- Retains 13 original toy sprites and the prior wardrobe, activities, room music, sounds and saves.
- Adds seven separately generated transparent WebP fabric accessories. Individual fitting coordinates for 13 toys and each garment type; placement respects torso, neck and head anatomy, with special handling for horns. Uses the same overlay renderer on the main pet, roster, wardrobe preview and invited friends.
- Contextual Russian, English and Romanian spoken reactions for food, bath, drying, dressing, bedtime, play and friends. Randomized non-repeating lines; explicit talk button enables voice on request. No microphone, speech recognition or external chatbot.
- Correct speaker captured before asynchronous speech; cancel stale speech on room changes. Bath gratitude depends on actual successful state transition. Existing cat, dog and pig recordings retained.
- QA: 20 simulated DOM assertions, including 117 clothing and 91 accessory fit computations, state transitions, save persistence, speech trigger and language coverage. Visual contact sheet manually inspected for one outfit/accessory combination per pet. JavaScript syntax validated. Full browser visual/touch and actual device audio remain unverified.
