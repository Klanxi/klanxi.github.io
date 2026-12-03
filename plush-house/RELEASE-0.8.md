# Plush House 0.8 — code review and corrective release

## Findings and fixes
- Friends were explicitly 39% of scene height while the main pet was approximately 70%. Their sizing was also capped by the widest dog ratio regardless of which pet was selected. Replaced with a single responsive lineup geometry based on the actual selected sprite ratios. Equal height and bottom baseline, no overlap; maximizes available stage area.
- Bath foam, shower, tub, bed, blanket and sleep stars were fixed to the center of the room. They now follow the active pet in the lineup.
- Garment profiles did not constrain native asset aspect ratios. Re-measured collar and safe hem positions; bound geometric stretch to 12% and preserved front paws for hippo, koala and penguin with garment masks. Cards and fitting-room previews maintain physical aspect ratio.
- Audio used a global throttle and asynchronous decode, and a tap in feeding mode was not a reliable way to hear an animal. Added individual sound controls, per-pet throttling, all 13 local distinct synthesized fallback samples, immediate playback path and room-change cleanup. Recorded cat, dog and pig clips remain available; other voices are synthesized, not field recordings. Existing sound credits apply.
- One shared resize observer instead of individual observers on replaced friends. Friend selection deduplicated. Friend blink and mouth layers hidden until active.

## QA
20 regression assertions executed against combined production scripts in a simulated DOM and mocked AudioContext, including 4290 three-pet geometries across five viewport sizes (858 ordered main/friend selections per size), all 117 garment and 91 accessory coordinate combinations, all 13 non-silent synthesized profiles and 13 requested playback paths. Checked feeding target, care sequence, state persistence, matching outfit textures and sound controls. JavaScript syntax checked. Physical tablet, actual browser audio output and complete visual rendering not yet verified.
