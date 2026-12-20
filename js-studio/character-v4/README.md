# Nandu V4 · Illustrated actor in a Three.js station

Experimental JS Studio module, isolated from the existing episode renderer. One tested character and scene. No publishing, remote writes or external calls during rendering.

## Render locally
Use Node 24, Three 0.187.0, Playwright 1.65.2, Chrome with WebGL2 and FFmpeg. Install the exact dependencies in package.json if absent. THREE_BUILD can point to an existing Three build folder containing three.module.js and three.core.js. Run npm run render from this directory. For the short still test use node build.cjs then node run.cjs test. Full rendering overwrites frames and stats.json. The optional sheet.py uses Pillow. sound.wav contains the original benchmark foley from V3. audio.py can regenerate it using numpy.

    ffmpeg -framerate 30 -i frames/%03d.jpg -i sound.wav -c:v libx264 -crf 15 -preset veryfast -threads 6 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart Nandu-V4.mp4

## Integration
- Edit rig.js, face.js, puppet.js and delivery.js. Rebuild actor.mjs with node build.cjs.
- Use spine(hip,lean,length) for the neck and shoulders. Draw the shirt with the opposite canvas rotation because local up is negative Y. Preserve overlap under the face. Never keyframe an independent skull translation to reach a prop.
- Actor coordinates are x right, y down, floor y=748. World mapping is (x,748-y,z), camera on positive Z. scene.mjs renders the illustrated actor on a transparent plane, casts its silhouette and aligns contact shadows. station.mjs creates meshes, light, procedural surfaces, train and commuters.
- grip.mjs is a specific two-sided thin-sheet grasp. Finger shapes are parented through the same transform as the paper. The elbow comes from a 3D two-segment solve with a pole. The wrist is projected back onto the drawing plane. The letter bends into a scripted slot. Other prop types need their own contact geometry, collision behaviour and tests.
- verify.cjs checks the saved full run. Alpha coverage samples a narrow strip across the neck in the actor texture. Reprojection checks numerical alignment of the palm target and prop contact. Neither check detects arbitrary visual occlusion, finger penetration or weak acting. Inspect close-ups and playback before acceptance.
- References and comparison footage are excluded from this package.