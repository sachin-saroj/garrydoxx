# Nandu V2 · Railway letter delivery

Experimental illustrated 2D puppet. Local opt-in module. No production defaults changed.
Import {kit,draw,pose,letter} from './nandu.mjs' in a browser module. Create K = kit(ctx, Path2D) on a Canvas2D context and call draw(K, pose(seconds), letter) inside your camera transform. World baseline 748, character travels x=0 to x=1310. See render.cjs for the station, camera and box.

rig.js supplies time curves, gait, joint solving, hand rendering and drawing utilities. face.js and puppet.js draw the postal character. delivery.js directs this specific action and owns its contact targets. The envelope and slot use illustrated layers, not rigid body simulation. Rebuild nandu.mjs via node build.cjs after edits.

Reproduce in this directory using Node, FFmpeg, Python with numpy and Pillow. Run npm ci, create frames directory, run node check.cjs, node render.cjs, python audio.py and python sheet.py. Then run

    ffmpeg -framerate 30 -i frames/%03d.jpg -i sound.wav -c:v libx264 -crf 15 -preset veryfast -threads 5 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart Nandu-V2.mp4

Tests check planted ankle x, wrist reach and target coincidence. They cannot judge finger contact, silhouette overlaps or actor appeal. Inspect the video. Do not distribute comparison footage with the module.
