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

## Turn, reach and recover

Use the Angle selector in the gallery. Use yaw from 0 (front) through .47 (three-quarter) to 1 (profile), with turn set to 1 or -1 to choose the facing direction. Use bodyYaw independently for a look over the shoulder. The head, ear, eye visibility and accessory details are drawn on the card. The gallery is a 2D casting aid. For production use createActor3D below. Its garment is a solid mesh. Its illustrated head tracks the camera for front and side views. Author a separate rear design before crossing behind a character.

Use the Reach action for gaze lead, body preparation, elbow extension, finger closure and release. Its built-in right-hand target in actor coordinates is [65, -member(id).legs - 34], held from .49 to .69 of the cycle. For a custom target, animate r or l before the contact and keep the prop socket fixed during a static hold. An explicit wrists pair is measured in radians, curl controls the right hand from open to closed. Check arms[i].miss, projectedElbow and wristAngle after solving. Review both mirrored poses at final pixel scale.

    python js-studio/tools/pose_sheets.py js-studio/runs/turn-test turns reach hands acting depth

The Reach study is an illustrated contact test. For 3D, solve the actual mesh separately. Configure its local Y along the grip. The hand can swivel up to .50 rad around that axis. Fingers close at staggered times. Avoid any wrist approach that would require a sharp sideways kink and review thumb clearance from the reverse angle.

## Physical acting and solid handles

    node js-studio/tools/test_grip3d.mjs
    python js-studio/tools/pose_sheets.py js-studio/runs/poses

The second command captures ten still sheets with local Chrome. Append solidcast, volume, objects, turns, reach, depth, hands, acting, faces or cast to select sheets. See tools/pose_lab.html for the executable two-handed pot setup. The images are diagnostic poses. Do not infer real-time timing from stills.

For illustrated movement use act(id, action, seconds) or performance from ensemble.js. Use the actor's tempo when placing an action on a word. Catch and Lift expose a local load centre and accept paintLoad(ctx) for drawing a ball of radius 13 or parcel of half-width 16. Use the actual prop dimensions for new choreography. Keep the support under the parcel until the fingers have closed. Check the supporting leg before launch and both feet in flight for running. Body mechanics are authored poses, not a dynamics simulation.

## Production body and object contact

Start every new human shot with createActor3D from lib/volume.js. See tools/pose_lab.html modes volume, solidcast and depth. The first two show closed torso meshes. The last is a working two-hand pot example. The original cake episode and 2D selector are historical diagnostics. Do not use their planar body for new orbit shots. Use the episode's own Three namespace, a lit scene in metres and an untransformed scene root. Aim the camera before update. Move actor.root for world placement. Use twist and pitch in radians for torso turns. The head remains illustrated. Update the actor once per frame, including when only the camera moves. Dispose the actor and each grip after use.

    // New cast.js exports these helpers. Import them directly for older JS episodes.
    import {createActor3D} from './lib/volume.js'
    import {createGrip,challengeOffset} from './lib/grip3d.js'
    const actor = createActor3D(T, scene, 'GD06')
    const arm = createGrip(T, scene, {side:-1, profile:'pinch', sleeve:0x187b91})
    // During draw(f, offsetPx=0), phone is the visible rigid phone mesh.
    const {shoulders} = actor.update(f/30, {
      hideArms:[false,true], twist:.12, expr:'focused', look:[.5,.6]
    }, camera)
    const offset = challengeOffset(T, phone, camera, offsetPx, width)
    const hit = arm.solve({shoulder:shoulders[1],socket:phone,close:1,offset})
    const entry = arm.evidence('courier.right',hit,camera,width,height)

Declare spatialGrips with these IDs alongside grips. Measure contact in actual output pixels. Use close 0 to 1 for finger motion and move the wrist with offset during approach and release. Submit contacts only during scheduled holds. Keep the prop fixed during a 12 px fault test. Author the actual approach, effort and recovery. Idle hands are simple shapes. Hide only the replaced limb. For each arm use its own rig, elbow pole and real contact geometry.

* round uses the exact matching straight Y cylinder and configured radius. This retains the older handle solver.
* wrap uses mesh triangle intersections for curved handles, tapered bottles, balls and non-round tool shafts. Anchor inside the intended grasp region, local Y along the handle. Avoid other surfaces along the grasp rays. Split a compound object into visible parts. Pass its actual handle mesh.
* pinch places fingers behind a thin mesh and the thumb on the front (+Z). See tools/prop_samples.js for phone and rigid sachet examples. Local X spans the width. Set side for the approaching hand.
* Use static unit-scale solids with outward normals. Bake transforms into geometry. Set origin in local metres if the grasp is off-centre. Ensure the grasp region surrounds the origin at all five finger heights. For a custom origin, pass that same vector as the sixth argument to challengeOffset. Inspect close-ups for palm, forearm and adjacent part collisions. Finger sampling does not certify the entire hand. Flexible packets, liquid, skinned props and arbitrary concave regions require additional work.

    node js-studio/tools/test_volume.mjs
    python js-studio/tools/pose_sheets.py js-studio/runs/body-review volume objects depth solidcast

## Direct the performance

The drawActor example below is for 2D inspection only. Select by role, age, silhouette, era and goal. Record each cast ID, costume, dominant hand, gaze target, beat and reaction in the brief. Read cast, expressions and actions directly from js-studio/lib/ensemble.js. Extend that library when a role actually needs new art. Keep Garry separate. Never default an unknown ID to the driver. The template below assumes canvas y increases downward, ground at groundY, time t in seconds.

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
