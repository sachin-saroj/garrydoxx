# GarryDoxx character performance V6

Default illustrated cast for new JS Studio episodes. Run python viewer.py first. Open Cast-Studio.html offline in Chrome. Personal gestures gives each role a three-beat pantomime. Packet exchange is a shared 2D rehearsal for comparing timing. The CHIK film uses the separate WebGL object contact implementation.

## How to direct the next story

- Listen to the original recording. For each verb, specify who initiates, what changes in the frame, who sees it, and when they respond. Give a witness a different reaction or hold. Let the viewer see the decision before the next move.
- Choose from 144 catalogue humans, Garry and Nandu. roles.mjs binds a gesture sequence, temperament and tempo to each ID. Use signature(id,seconds) for an isolated gesture test. Use act with a score for production. Script targets and prop contacts take precedence over generic gestures. Shared gestures are reused across characters. A role cue such as hammer is pantomime until a tool, contact track and appropriate staging are provided.
- acting.mjs applies gaze, head delay, anticipation, transfer of weight, recovery and a free arm. Set score.origin to the first beat in seconds and supply a local attention track, accents, speech windows, hand tracks and expression states. Use direct dialogue for mouth timing. Do not speak the narrator's lines through every actor.
- blocking.mjs owns shot positions, elevations, cuts and seven crowd performances. Each crowd member has a floor-aligned actor plane with an individual depth, shadow, pickup, direction and response. Keep camera height and screen direction consistent with story geography. Avoid hiding contact in a cut.
- contact.mjs makes the two packet states and carton in Three.js. Define two points in object space, update the camera, project each point onto the drawing plane, then solve the limbs. During transfer use distinct edges. The receiver must close before the giver lets go. The fingers are simplified mesh shapes. This is constrained animation, without force feedback, arbitrary collision solving or deformable packaging. Crowd props and the tally insert are illustrated.
- story.mjs is the CHIK performance score for source seconds 17.8 to 36.233. It is authored for this narration. Loading another audio file alone will not generate a new performance.

## Reproduction

Use Chrome, Node 24, FFmpeg, Python with Pillow and numpy. Install package.json dependencies when needed. The default Three build is the studio pilot vendor. Use THREE_BUILD only for development comparisons. Run npm test, then npm run render. To inspect 21 frames first run node run.cjs test. For a full export, run python mix.py with the original CHIK narration in its existing local path, then encode with

    ffmpeg -framerate 30 -i frames/%03d.jpg -i mix.wav -c:v libx264 -threads 6 -crf 15 -preset veryfast -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart CHIK-V6.mp4

verify.cjs checks all 553 frames, 146 distinct role sequences, sampled pose differences and full-grip contact errors. Scene units measure wrist alignment on the drawing plane. Test results do not prove continuous contact during transitions, natural motion or aesthetic parity. Inspect the handoff, crowd pickup, support feet and carton placement at normal speed. Tests are local. No reference footage or narration is in the source bundle.
