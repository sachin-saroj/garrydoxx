# Ensemble • Antigravity production handoff

Use the repository root. Read the active project skill and both .agents/rules masters. Keep one renderer, garrydoxx-js-webgl-1. Never restore an archived skill, copy an older episode's default people, publish, or modify the frozen pilot. This release includes original human artwork, a Three.js market and a silent handoff proof. Local extra production libraries and external material are not prerequisites for this proof.

## Start in PowerShell

Use Node 24, Python with Pillow, FFmpeg and FFprobe on PATH and Chrome installed or CHROME pointing to it. Pick a fresh output directory. No npm install.

    python js-studio/studio.py check
    node js-studio/tools/test_ensemble.mjs
    python js-studio/tools/cast_gallery.py
    ffmpeg -v error -n -f lavfi -i anullsrc=r=48000:cl=stereo -t 7.5 -c:a aac js-studio/runs/silence.m4a
    python js-studio/studio.py episode --episode ensemble-proof --audio js-studio/runs/silence.m4a --out js-studio/runs/first-check --chunk-size 225
    python js-studio/tools/verify_cast.py js-studio/runs/first-check/audit.json js-studio/episodes/ensemble-proof/episode.json

Open js-studio/runs/ensemble.html offline. Search by role, click a card to inspect, cycle actions and expressions, mirror, slow down and copy the ID. Append #sheet for a lineup or #verify for the browser drawing exercise. The gallery walks in place for inspection.

## Direct the performance

Select by role, age, silhouette, era and goal. Record each cast ID, costume, dominant hand, gaze target, beat and reaction in the brief. Read cast, expressions and actions directly from js-studio/lib/ensemble.js. Extend that library when a role actually needs new art. Keep Garry separate. Never default an unknown ID to the driver. The template below assumes canvas y increases downward, ground at groundY, time t in seconds.

    import {drawActor, performance as act} from './lib/ensemble.js'
    const id='GD06', pose=act(id,'Walk',t), turn=-1
    c.save()
    c.translate(startX+turn*scale*pose.x,groundY)
    c.scale(scale,scale)
    const body=drawActor(c,id,t,{...pose,action:'Walk',turn,expr:'focused',look:[.9,0]})
    c.restore()

Hands l and r target actor-local coordinates before mirroring. Set hands to a pair of rest, point, open, fist or grip. Use heldR or heldL callbacks for small items. For shared props paint bodies with deferFront, paint the object once, then body.paintFront() under the same translation and scale. Use actual returned endpoints, including misses. The preview uses a common vertical plane for illustrated subjects. For angled cameras unproject onto each actor plane and check the real socket in depth. Inspect finger silhouettes separately from point distances.

Show intention first in gaze. Settle the weight over a support foot, prepare the reach, close the grip, apply the load and recover. Keep stillness where useful. Distinguish a face reaction from a later physical recoil. Reserve talk for audible character dialogue. Rehearse difficult shots at actual camera scale. Follow the provided narration without time stretching.

## Required QA

Read episodes/ensemble-proof/film.js and episode.json together. Author your own scene. Declare grips as [unique grip ID, first frame, last frame] inclusive, or [] if none. Use distinct IDs for simultaneous hands. Set planted true only for fully planted scenes. For travelling actors also check each stance interval against world travel. Export geometry on every frame with lib/clearance.js using real blocking meshes and actor boxes. This is a conservative bounding-box test. Inspect occlusion, silhouettes and transparent foregrounds visually as well.

Return f, probe fields, contacts and contactErrorPx. Record hand and anchor independently in metres plus screen and goal in output pixels, with px measured between them. When capture calls draw(f,12), move the actual wrist target 12 output pixels right, keep the socket fixed and render deterministically. Each new grip combination triggers this test. Never displace only the report. Missing evidence stops the encode. Old traces require a fresh instrumented render. Never fabricate zeros or remove contacts to pass. Use tools/verify_cast.py for this format.

Review the decoded clip at normal and half speed, muted and at phone size. Check ankles, wrists, weight, readable faces, hat edges, actual thumb overlap, witnesses and camera clipping. Present a corrected 6–10 second proof before long production unless explicitly waived. Technical success still needs artistic review. Keep source audio and generated media local.
