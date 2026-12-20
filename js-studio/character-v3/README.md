# Illustrated character engine V3

Local opt-in module for GarryDoxx JS Studio. Nandu is the tested costume. Existing production entry points and V2 stay untouched.

## Using the module

Import {kit,draw,pose,letter,world} from './nandu-v3.mjs'. Use a Canvas2D context with Path2D. World y increases downwards. Floor y=748, positive z recedes. Set a common camera transform for the stage and actor. See render.cjs for the compositing example and the letterbox.

    const K = kit(ctx, Path2D)
    const P = pose(seconds)
    ctx.save()
    ctx.translate(270,440)
    ctx.scale(zoom,zoom)
    ctx.translate(dx-270,-440)
    world(K,seconds,dx,zoom)
    draw(K,P,letter,{headWidth:.91,headHeight:.93,bodyWidth:1.025,legWidth:8,armWidth:9})
    ctx.restore()

rig.js supplies gait, curves, solve, hand paths and drawing methods. puppet.js accepts a pose, optional illustrated prop callback and proportion controls. face.js renders head directions and expressions. delivery.js owns the shot-specific motion, leg order and grip targets. Use separate pose tracks for other actions. world.js uses software perspective projection for station geometry with illustrated train layers. The actor and envelope are 2D. No WebGL, rigid body or full hand collision simulation. The floor shadow is stylized.

## Rebuild

Use Node 24, npm ci, Python with numpy and Pillow, and FFmpeg. Create frames directory. Run node build.cjs, node check.cjs, python audio.py, node render.cjs, python sheet.py. For selected frames run node render.cjs test. Encode using

    ffmpeg -framerate 30 -i frames/%03d.jpg -i sound.wav -c:v libx264 -crf 15 -preset veryfast -threads 6 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart Nandu-V3.mp4

The checks cover planted ankle x, wrist target coincidence and reach. They do not verify final pixels, weight, finger occlusion or timing. Review the rendered film separately. Comparison footage is excluded.