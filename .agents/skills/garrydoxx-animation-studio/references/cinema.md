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
