# Environment direction for every new episode

Use the project renderer and Ensemble. Read the episode's location references, not just the previous market.js. Inspect tools/world.html for executable examples. These are demonstration sets, not ready-made shots. The three poses are for lighting tests only.

## Design before coding

For every new location, specify region, period, weather, time, use, occupant, wear, budget and a story event that changes the space. Draw a top view in metres. Block the actor path, camera path and object contact first. Plan a near framing element, an unobstructed action area, a functional work zone and a distance cue (open door, view, atmospheric layers). In a close-up preserve the visible cues that identify the room. Avoid furnishing an empty middle with signs or decorative noise. Look at the previous two sets and explicitly change the floor plan, silhouette, materials and key direction where appropriate. Swapping tints, seeds or mirroring alone does not establish a new place.

- Outdoors build the actual landform under every foot and tyre, plant roots and posts on it, expose soil under traffic, vary stone shape and sediment, break up canopy edges, separate ridges with atmospheric colour, show weather and coherent shadows. Author local species and directional wear. Use the specific place's architecture, landmarks, distant travel and motivated movement. Inspect horizon edges over the entire move. The hillside sky covers a forward view only. Extend it for orbits.
- Interiors start from openings and light paths. Select windows, doors, trims, joints and flooring for this building. Add the owner's habits through grouped used objects, dated paperwork, readable labels, cloth folds, clean and worn patches. Show working hinges, grounded feet and proper depth around handles. Design adjoining spaces and window views. Keep the action visible in silhouette. A clock in front of shelves needs a mounting surface. Place appliances within reach. Never reuse the demo's blind/window wall by default.
- Streets, trains, workshops, shops and fantasy locations need original geometry around the cause of the story. A train needs ballast, sleepers, fasteners, wheel tread, steel wear and track perspective, cab controls and a landscape beyond. Give shops storage, pricing on the item, traffic routes, packaging variety and people doing jobs. Preserve near and far scale. Use approved assets with a provenance record or create original art. Model the hero mechanism in detail.
- Light according to actual openings. Design the brightest contrast around evidence, preserve the eyes, avoid flat fill, clipped whites and black corners. Use a motivated practical, keyed cast shadows, contact under furniture, temperature contrast, restrained highlight rolloff and a deliberate accent. Focus the camera at a measured face or object point. Keep aperture small for two-person interactions. Plan focus changes before the edit. Check small text and fingers against bright windows. Do not double-apply a post chain.

## Production API

Import cinema and workshop from './lib/world.js', hillside and interior from './lib/locations3d.js' in market.js. Use your episode's Three namespace. Build once, keep the camera perspective, metres and Y-up. Use the same WebGL renderer as capture. Inspect tools/world.html for the reference lighting and target. In film.js draw(f) return the world entry beside all existing cast evidence. Preserve that evidence during the displaced-hand challenge.

    const set = hillside(T, scene, {seed:164, curve:2.3})
    const film = cinema(T, renderer, scene, {sun:[3,6,2], density:.029, exposure:1.24})
    // per frame, after blocking, before captions
    set.animate(f/30)
    const world = {id:'pass', ...film.render(camera, actorPose.head)}
    c.drawImage(renderer.domElement, 0, 0, 540, 960) // logical canvas, then captions
    // return {f,world,shot,regions,...otherEvidence} per DIRECTING.md

For a custom place use workshop(T,scene,seed) and its mesh, box, tube, ring, batch, finish and tex helpers, plus authored assets. Unit box and cylinder helpers create base forms; finish edges and build functional detail for anything near camera. Use set.height(x,z) on hillside. Workshop takes ownership of supplied materials and geometry. Clone shared materials first. Call set.dispose() and film.dispose() when retiring the scene. Keep separate scenes for locations. Measure performance before long renders. Shadow maps, depth texture and half-float targets require a compatible WebGL2 path. Check the output on the target GPU.

New studio.py new episodes initialise worlds in episode.json. Fill it before episode encoding. Use one unique key per set. Example:

    "worlds":{"pass":{"place":"Monsoon pass outside Munnar","action":"Rider stops at washed-out bend","foreground":"Wet fence posts","midground":"Broken drain and tea rows","distance":"Cloud tops across two ridges","key":"Late sun through western gap","variation":"Switchback replaces the straight avenue"}}

Keep worlds and the measured per-frame world.id and world.focus (positive camera-space metres) on every new episode. Only the historical IDs listed in tools/world_review.py without worlds remain compatible and have no world audit. Never delete the field to bypass review. For an existing episode receiving a new set, migrate it. A custom camera pass must calculate its own focus from the camera inverse transform. world-review.json samples first, last, changes of set and every 15 frames. Flat tiles, luma and contrast are diagnostics. They cannot certify composition, exclude hidden props, or prove authenticity. Blank samples or missing evidence stop the new episode encode.

## Before approval

Run python js-studio/tools/pose_sheets.py js-studio/runs/world-review hill kitchen office hill-b kitchen-b office-b to test the shared modules. Run python js-studio/tools/world_review.py followed by the PNG paths. Review the actual episode separately. For each set save wide, action and reverse or detail views. Review the first frame, worst foreground occlusion, turns and contact frames at phone size and 100%. Compare location recognisability, parallax, textures, focal contrast, readable silhouette, shadow direction and physical contact to specific user references. Correct visible gaps even with green tests. Check decoded motion for shimmer, shadow crawl, focus pumping and sliding at normal and half speed. Follow WORKFLOW.md proof and approval rules before long renders. Keep original audio untouched. No publication without user approval.
