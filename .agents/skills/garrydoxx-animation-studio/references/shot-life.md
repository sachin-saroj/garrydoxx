# GarryDox V6 • Physical action and inhabited locations

Use the working tree's js-studio. Read this before authoring film.js or market.js. Run python tools/test_shot_life.py from js-studio after changing rig or set code. It runs offline, without making a movie. Keep the user's 1x narration and preview approval. For old episodes preserve the sources and migrate a copy before a new render.

## Start from the audible verb

For each plan shot write the actor's objective, what resists it, the exact sound or word of impact, and the visible result. Pick a lead ID from show, default first. Set the lead explicitly when another person reacts. Stage the cause and result in the same axis. Record the before state, hand owner and after state of every recurring object across cuts. The next shot inherits that result. For example, a vendor first looks down at an empty scale pan, braces the saucer and lifts a cup. A weight lands, his cup stops halfway up, tea overshoots the rim, his shoulders recoil and he looks at the buyer. The buyer keeps watching the scale. Give background people occupations and delayed reactions with different silhouettes and timing. No synchronized swaying, eyebrow-only delivery, or full-length poses with waving hands.

## Act with the shared rig

Use inkVolume.pose(t, score, opts, hands). Time is absolute seconds on the audio clock, including resumed checkpoints. Within score.physical give each actor independent nonoverlapping cues. Pick lift, push, pull, inspect, recoil, catch, point, laugh, brace or offer. Side is rig-local 1 or -1, effort 0.4–1.25. Leave at least .15 seconds before hit and .2 after. Preserve the actor's voice-specific face and eye targets. A hand command or authored l/r takes precedence. Use custom trajectories for actions outside the vocabulary.

    const score = {physical:[
      {verb:'brace',start:1.1,hit:1.52,end:1.93,side:1,effort:.85},
      {verb:'recoil',start:1.96,hit:2.21,end:2.86,side:-1}
    ]}
    actor.pose(t,score,{expr:reaction},{R:grasp(actor,handle,t,1.44,2.52,rest)})

Use the real mesh's socket, set the prop transform before the solve and check actual contact clearance. Drive the object after contact only. Time inertia, tilt and secondary motion from its load. An unreachable target requires reblocking. Never stretch an arm or move a hand through the face. Keep the root at the actor's real position. For straight travel set root.position.x from the path before pose and use score.walk = {initial:0,steps:[[0,.34,0,10],[.34,.68,1,10]]}. Use the same clock and signed travel as the path. For turns or stairs author world foot plants. Inspect heel contact and support during transfer.

## Build a location around that action

Start from the story's work surface, doorway and source of light. Choose objects that reveal a trade, time and activity. Show material transitions at edges, worn contact areas, working hinges, actual contents and negative space around the hands. Revisit the set from a new axis when the balance of power changes. Keep one motivated key, cooler fill, rim separation, real contact shadows and depth falloff. Keep the action in focus. Avoid the same front counter and oversized store name in every shot.

Use artDepartment once per location. Call art.landmark(meshOrGroup,'fg','scale chains') on a finished custom group under art.root. Repeat for mg and bg on separate mapped, lit geometry. Register each mesh once. Mark the actual moving piece separately if a static parent dominates. Keep layers named by what is there. Or place appropriate built-in detail with art.dress once at setup. Available kinds are reeds, awning, workbench and pendant. Example anchors are local to the set and must be composed for the actual lens.

    art.dress([
      {kind:'workbench',name:'repair bench',layer:'mg',at:[-18,0,-15]},
      {kind:'pendant',name:'rear brass lamp',layer:'bg',at:[24,130,-110]}
    ])

Add a near-frame prop as fg. Place the pendant at a credible support. lightShot updates these components on absolute time before fx.sample. For a custom lighting pass call art.animateDetails(t) before projection and preserve the worldFrame binding. Build an ambient action that physically belongs there, such as a swinging handle, a closing shutter or a bending leaf. Keep its direction and strength consistent with the scene. A moving sky offset alone cannot establish life.

## Review actual performance

Run studio.py through preview and approved episode. Inspect the lead every rolling 45 frames, including the tail. A local torso change must accompany independent head or limb motion. A short motivated still may use hold_intent for a shot up to one second. For an actual object insert use kind insert and hand_only where appropriate. Use action_subject set to prop only when the object carries the action. Record the moving object itself in performanceTrace, including the moving lever or pan if its parent is stationary. Capture real mesh transforms and box. No invented contact, dummy motion, hidden actors, fabricated traces, camera shake or exception flags to pass.

The checkpoint, assembled timeline, approval, delivery and upload paths check tools/shot_life.py. Standard framing needs fg/mg/bg in depth order. Reactions and inserts need mg/bg. A projected landmark can still be occluded. At phone size inspect the actor and object first without sound, then at normal speed with narration. Review load, contact, release, cut continuity, secondary reactions, screen direction and foreground obstruction at each peak. If motion feels slow, compress anticipation and let the outcome settle at the original audio timing. Fix the specific performance or location and rerun the affected shot. Report missing evidence openly. No automatic approval or publishing.