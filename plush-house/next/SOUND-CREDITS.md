# Sound credits
Existing recordings in ../animal-audio.js are reused where available (cat, dog, pig). See ../SOUND-CREDITS.md for the original attribution; no new recording or external sound source was added. All other toy sounds are simple Web Audio oscillator fallbacks with distinct frequencies, not authentic animal recordings. Speech uses the device's local speech synthesis voices when available; language/voice availability depends on device. Playback audibility and quality require actual listening tests.

## Stage 3
Preserved the original cat/dog/pig recordings and their original credits in ../SOUND-CREDITS.md (including pig CC BY-SA 3.0). All newly implemented tones, action effects and room music motifs are original procedural synthesis. Other pet profiles remain stylized synthesized effects, not real animal calls. Offline voice pack generated from the project's own phrases with eSpeak and FFmpeg; 33 phrase variants, RU/EN/RO, three presets. The individual profiles use playback rate variation. Synthetic development audio, not voice actors. The generated pack is provided separately; voice-pack.js in GitHub is an empty placeholder until installation. No additional external recording was added. Subjective audio quality and pronunciation not verified by listening.

## Stage 4
Added 27 original procedural effect patterns and 37 additional phrase variants in rooms.js. The generator now covers 70 variants in three languages and three presets (630 expected files), but the expanded voice pack has NOT been generated or committed; older 297-clip archive is partial. Existing recordings, licenses and local fallback are unchanged. No new natural animal recordings, no listening validation.

## Stage 5
Eight original Web Audio piano notes using the existing effects channel; no recorded piano sample or new natural animal sound. One new localized success phrase; generator now targets 639 clips, not yet generated/committed. No listening validation.

## Stage 8.6
Existing animal recordings and credits retained; missing animal calls remain stylized oscillator tones, softened in volume and timbre. Local speech fallback now has profile-specific rates. Generated separate 639-clip synthetic eSpeak/LAME package from original phrases (RU/EN/RO x three presets); all clips decoded in Chromium, no subjective listening test. Package is not committed; repository CI generates the corresponding eSpeak/FFmpeg pack and exports artifact. No additional natural animal recording or voice actor audio added. Synthetic voices are development-quality.
