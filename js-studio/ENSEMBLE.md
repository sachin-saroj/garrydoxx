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

Use the Angle selector in the gallery. Use yaw from 0 (front) through .47 (three-quarter) to 1 (profile), with turn set to 1 or -1 to choose the facing direction. Use bodyYaw independently for a look over the shoulder. The head, ear, eye visibility and accessory details are drawn on the card. This is a stylized side view with a flat torso. For a camera orbit, direct the relative head yaw per frame and update the texture. Do not rotate the plane edge-on.

Use the Reach action for gaze lead, body preparation, elbow extension, finger closure and release. Its built-in right-hand target in actor coordinates is [65, -member(id).legs - 34], held from .49 to .69 of the cycle. For a custom target, animate r or l before the contact and keep the prop socket fixed during a static hold. An explicit wrists pair is measured in radians, curl controls the right hand from open to closed. Check arms[i].miss, projectedElbow and wristAngle after solving. Review both mirrored poses at final pixel scale.

    python js-studio/tools/pose_sheets.py js-studio/runs/turn-test turns reach hands acting depth

The Reach study is an illustrated contact test. For 3D, solve the actual mesh separately. Configure its local Y along the grip. The hand can swivel up to .50 rad around that axis. Fingers close at staggered times. Avoid any wrist approach that would require a sharp sideways kink and review thumb clearance from the reverse angle.

## Physical acting and solid handles

    node js-studio/tools/test_grip3d.mjs
    python js-studio/tools/pose_sheets.py js-studio/runs/poses

The second command captures seven still sheets with local Chrome. Append turns, reach, depth, hands, acting, faces or cast to select sheets. See tools/pose_lab.html for the executable two-handed pot setup. The images are diagnostic poses. Do not infer real-time timing from stills.

For illustrated movement use act(id, action, seconds) or performance from ensemble.js. Use the actor's tempo when placing an action on a word. Catch and Lift expose a local load centre and accept paintLoad(ctx) for drawing a ball of radius 13 or parcel of half-width 16. Use the actual prop dimensions for new choreography. Keep the support under the parcel until the fingers have closed. Check the supporting leg before launch and both feet in flight for running. Body mechanics are authored poses, not a dynamics simulation.

For contact in depth, use lib/grip3d.js. New episode cast.js exposes createGrip, shoulderFromCard and challengeOffset. Place the actor on a centred PlaneGeometry with hideArms enabled only for replaced limbs. Solve after updating camera and prop transforms, before rendering. Pass each actual straight cylindrical handle mesh at unit world scale. The solver expects local Y along the handle, radius 12–32 mm and length at least 90 mm. Use one instance per arm. Keep the scene root untransformed. Orient each mesh around its axis to match the wrist. Keep the pole away from the reach axis. Avoid pushing a smaller actor beyond reach. Reblock the approach, stance or prop distance if a grip fails.

    // During setup. T is the same Three namespace used by the episode.
    const arm = createGrip(T, scene, {side:-1, radius:.021, sleeve:0xb83327})
    // During draw(f, offsetPx=0). Canvas origin and scale must match the drawing.
    const shoulder = shoulderFromCard(T, plate, body, 1, {
      origin:[600,1130], pixels:6.4, size:[1200,1200], turn:1
    })
    const offset = challengeOffset(T, handle, camera, offsetPx, width)
    const hit = arm.solve({shoulder, socket:handle, pole:new T.Vector3(.65,-1,0), close:1, offset})
    const entry = arm.evidence('chef.right',hit,camera,width,height)

Return entry in contacts during the scheduled hold. Declare spatialGrips with these IDs alongside grips in episode.json. Use actual output pixel dimensions. The 12 px test must move the arm, leaving the mesh fixed. Use close from zero to one to animate wrapping. On exit release before moving the handle. Dispose the rig when the scene is discarded. Check all five tip distances and independent handle-centre alignment. This solver covers round handles only. A sheet, phone, fabric, tapered grip or flexible wrapper needs its own contact model. Do not certify one using a proxy cylinder.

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
