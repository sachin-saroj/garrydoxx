# Cinema pass for illustrated WebGL stories

Keep the GarryDox renderer and V6 cast. The design study was NoCodeHack animation-engine at 6f317821. These are original Three.js implementations. Do not register another skill or run its installer.

Start by choosing the hardest physical handoff or consequence. Record the opening object, the moving subject, the timed word that changes the audience's attention and the ending frame. Use the native audio clock. Write an observable failure for each beat. A procedural crowd cannot stand in for an individual decision. Never use zoom solely to improve a frame-change statistic.

For new episodes use ./lib/v6/cinema.mjs through the studio launcher. See js-studio/character-v6/scene.mjs and cinema-test.cjs for the CHIK rehearsal. Use follow(path, seconds, sortedCutSeconds) to smooth [targetX,targetY,width,eyeOffsetX,eyeOffsetY] within each shot. Recalculate prop sockets after updating the camera at each exposure. Keep all actors, foreground objects and ground in the same camera space. Stage faces in safe areas, with the contacting hand seen throughout the exchange.

Use rim(material,1/atlasWidth,strength) on the actor texture before shader compilation. Tune direction against the set key and keep ink visible. Create optics(renderer,width,height) at capture resolution. For every output frame use sample(scene,camera,0,focusDistance) with the camera distance to the important subject. For fast action evaluate the scene again about 6 ms later, sample with index 1, and finish(true). Otherwise finish(false). Never cross a shot boundary. Record performance probes for the primary exposure only. Keep captions sharp after the composite. Inspect thin hair, label contrast, bright outlines and background blur. Dispose the pass when done.

For walk and run drive stride by cumulative world travel divided by actor scale. Keep a stance foot fixed until support changes. For 3D pinches use distinct edge anchors, preserve grip overlap, keep the thumb clear of lettering and set meshHandR only while the replacement glove mesh is visible. A projected contact target cannot prove force, overlap depth or material response. Inspect the approach, closure, release and the three frames on either side. Alternate crowd timings and poses. Never hide contact behind foreground elements.

Capture records actor-plane joints for C001–C144. Run python js-studio/tools/acting_review.py RUN/audit.json. Inspect flagged motion relative to the actor root, neck attachment, wrist, elbows, planted feet and camera reversals. Reframe any partly cropped witness who looks accidentally cut. Assign unique cast IDs per simultaneous human. Check Garry and Nandu in the same dimensional pass. Compare decoded footage at native speed, muted and 0.25x with the same-story baseline and at least one similar reference action. Include timestamps of unresolved issues. Preview approval, physical contact probes and delivery review remain required.

Local rehearsal from js-studio/character-v6 using a fresh output directory OUT outside the episode
- node cinema-test.cjs OUT audit
- python ../tools/acting_review.py OUT/audit.json
- node cinema-test.cjs OUT
- python audit-cut.py OUT/full.json (append replacement trace files in render order when patching)
- python benchmark-cut.py OUT PATH_TO_CHIK_V6_MIX_WAV
- python review-cut.py OUT PATH_TO_V6_MP4 PATH_TO_LOCAL_REFERENCE_DIRECTORY

The benchmark removes 10 and 5 frames from two pauses only. Never apply those cuts to a different narration. Keep reference comparisons private. This benchmark is not a production approval.

## Continuous camera and dimensional Ink2 acting

For every visible actor use inkVolume(scene, id) with C001–C144, GARRY or NANDU. Import inkVolume, cameraRail, lightStage and optics from the new cast.js exports. See js-studio/character-v6/bell.mjs for a working rehearsal. Use their integrated wardrobe and mascot geometry. Check the specific costume, hair and accessories at the actual lens angle before accepting a curved surface. If the angle breaks the design, adjust the wardrobe or blocking and repeat the preview. Never switch to an actor card.

Use lightStage once per set with morning, noon, dusk or night and a shadow radius covering the performance. Disable shop houseLights if replacing its key. Motivate a local practical, check both sides of the face, floor contact and readable highlights. Drive cameraRail with strictly increasing [seconds, eyeX, eyeY, eyeZ, aimX, aimY, aimZ, verticalFOV, focusOffset]. Call the resulting function at each exposure time and pass focus distance to optics. Reframe for the full moving prop.

Call actor.pose(seconds, score, opts, hands) once per sample. Author attention before reach, pelvic shift against load, delayed elbow and free hand response, closure before lift, release after support. Hands L/R take at in unmirrored actor space with Y up, pole, roll radians and curl scalar or five values ending in thumb. Track actual returned centre against the independently transformed prop socket. This grip assumes a vertical handle radius about 2.5 local units. Author another contact shape for other objects. Reject missed targets, knuckle intersections or foot slip. Never infer finger contact solely from wrist data.

Rehearsal only, from js-studio/character-v6 run node bell-test.cjs OUT full then python check-bell.py OUT/full.json. Review the opening, closure, ringing extremes, ear pose and release in motion. Keep existing story and delivery checks.

## Reproduce the approved look

Use the repository copy of js-studio/character-v6. Run node bell-test.cjs OUT gallery then python gallery.py OUT --verify in that directory with a fresh output folder. Run node bell-test.cjs SECOND_OUT duo for the 180-frame mascot rehearsal. Run python check-bell.py SECOND_OUT/duo.json --duo and compare key frames with ink146/duo.jpg. Each proof must use real browser rendering. Other repositories and installed examples are study material only. Do not copy an old episode into a fresh one or bypass studio.py. Keep market.js and film.js on one renderer. Use the page canvas for WebGL or composite the WebGL result onto the visible canvas. Preserve stage.frame, stage.inspect, region, grip, audio and story evidence.

For each story author its own action and reaction beats. Start with a readable goal and independent targets. Check head, shoulders, feet, grip, free hand, expression, cast shadows, foreground occlusion and camera at the start, contact and release. Compare at phone size and full resolution before a full render. Stop on any missing actor, unsupported angle, clipping or unexplained mismatch. A passing geometry check alone does not approve an image.

## Rail rehearsal and contact review

Before introducing a new prop mechanic run node bell-test.cjs OUT rail from js-studio/character-v6 in a new folder, then python check-rail.py OUT/rail.json. Compare frames 54, 115, 242, 257, 279, 284–286 and 405 with references/ink146/rail.jpg. For the movie check encode the 450 frames at 30 fps and supply the MP4 as the second argument to check-rail.py. The technical rehearsal is silent. Story narration still runs at native speed.

At closure pass socket as a real Object3D parented to the handle. Use radius in actor units for 1.5–3.5 unit shafts. For an independently solved local point set locked true. Match handle roll. When the hand releases, drop the socket and animate release from zero to one plus a local at target that clears the shoulder. The release arc assumes positive local Z clearance. For other obstacles author a custom free-hand path. Never widen the elbow limit to pass. Recheck wrist, inside elbow, object silhouette, face edges and foot contact at full size. Keep actor IDs in grip evidence. The head centre and active grip must project into the camera. This does not establish visibility behind occluders or fingertip pressure.

Frame a cause, an attempt, a release and a visible consequence. Set camera keys and scale changes to follow those actions. Check a phone-size view of the smallest critical part and give it contrasting material and clear travel. Confirm the background event happens at the correct beat. Near-static rate is diagnostic for this rehearsal, not an acting score. Remove dead holds through performance. Avoid arbitrary movement.

## Shared art and direction
Read character-v6/art.mjs and direct.mjs before coding. Use artDepartment to dress a bazaar, courtyard, workshop or hillside in design units. Choose time, seed and a motivated practical. Extend the architecture for the actual story. Use material for wood, brick, tile, stone, metal, cloth and paint. prop builds a crate, trunk, counter, lamp, jar or socket handle. Check the older lib/props.js and lib/materials.js catalogs for other supported assets. Never enable placeholders. Author missing hero geometry and physical sockets.
Use perform with timed attention and independent reaction beats. Mirror the free arm correctly. Use grasp for approach, attachment and withdrawal with an independent socket. Use choreography to change the visible area and point of interest on action. The scene is responsible for blocking and contact, including shoulder clearance. Rehearsal is an isolated technical harness, not the episode renderer. For production use cast.js exports with stage.frame and stage.inspect, the actual audio clock, contact challenges, owner approval and studio.py. Never emit fake probes.
In an isolated character-v6 copy create film.mjs exporting frame(i) and trace via rehearsal. Run node bell-test.cjs OUT filmprobe, inspect contacts, then node bell-test.cjs OUT film. Encode frames/%03d.jpg to OUT/film.mp4 at 30fps. Run python ../tools/film_review.py OUT with the reference MP4 paths as additional arguments. Resolve failures and compare the actual footage with the approved gallery and example scenes. Use the existing gallery.py --verify for visual drift. Do not optimise scores by shaking the camera.

## Mango catch regression
From js-studio/character-v6 use node bell-test.cjs OUT mango in a fresh output folder. Encode and review as above. Compare against references/ink146/mango.jpg. Use mango.mjs as a timing and contact example only. Design new framing for each beat. Keep the action readable at phone size and change shot scale when attention shifts from a lever to an impact or a face. Use cup for a round catch. Lead with the eyes and intercept the moving object before parenting. Check frames before, during and after contact. Watch the whole take at real speed.
Reject cropped head samples and contacts hidden behind the actor's head or body. Independently check occlusion from props, fingers, hats and other actors. The trace alone cannot prove acting or visibility. Check the actual contrast, foot plants and story progression before approving the 6-10 second preview.
