# Local performance and release workflow

Read before blocking. A candidate is a diagnostic render. Only tools/delivery_guard.py can promote a rendered episode. No manual concat, rename, studio upload or replacement of an approved opening. If a review fails, keep the failed candidate in runs, show the actual failure and redo the affected action. A new render invalidates approval. Never claim a successful test solely from the presence of a report.

## Before full production
Use one complete episode timeline. For an existing approved start, record its independent absolute source path, SHA-256 and exact frame count in episode.json before editing. Reproduce those frames with the same camera and animation. The guard compares every opening frame after decoding. For a wholly new film use "opening":{"mode":"original"}. An example for a continuation is "opening":{"mode":"pinned","path":"C:/.../approved.mp4","frames":324,"sha256":"..."} . Do not select original to evade a pinned brief.

Add a performance object keyed by every actual shot id. Example entries follow. Author intent in the language of the story. Use a separate shot for each ownership change.
```json
{
  "S01":{"type":"prop","intent":"Lift the can to line up with the distant plane","peak":64,"subject":"can","movingGrips":["john_can"]},
  "S02":{"type":"acting","intent":"Manager recoils and looks back at John","peak":220,"subject":"manager"},
  "S03":{"type":"transfer","intent":"Buyer passes the note into the vendor's fingers","peak":345,"subject":"note","grips":["buyer_note","vendor_note"],"interval":[330,343,347,361]}
}
```
A purposeful pause may use type hold with peak and intent, up to 36 frames. A static sign is not an action. Prop and acting beats need measurable motion of the actual subject in world space. The checks look for a weak or frozen subject over 90 frames, sampled every 15 frames. Camera, subtitles or background jitter do not count. The 18 mm body and 20 mm prop span tests are diagnostic minimums, not creative goals. Review short and sustained movement by eye too.

## Per frame
Import performanceTrace, gripPhase and handoff from ./lib/performance.js. Save the results of actor.update. Return performance:performanceTrace(T,camera,{john:aJohn,manager:aMgr},{can:P.can,jet:sets.studioJet}) alongside regions and contacts AFTER camera, transforms and IK. Pass only active poses and visible story objects, including every hero prop, label or verdict, even during an acting beat. Keys must match the subject IDs used in stage.inspect. For a camera insert remove actors actually outside the view from the shot and collision list together. Never omit a partially visible actor or shrink a radius to satisfy safety. Keep secondary faces clear and intentionally stage over-shoulder shots with the foreground back as geometry. Inspect the actual rendered silhouette. Box checks are conservative and cannot detect every obstruction or transparent texture error.

Use gripPhase(f,[approach,lock,last,release]) with integer frames. Animate the arm and curl during active, call solve with close and only emit contacts, grip challenge and schedule while contact is true. Start already held only if fingers already close in frame one. A lifted object follows the hand. Support loose objects on the desk before and after. For a pass use handoff(node,start,meet,end,f,interval) in parent coordinates, two separate child sockets and grip solvers. Giver holds through interval[2], receiver from interval[1], both for at least three frames. Lock the fingers to their own sockets. Test challenge at every owner change. No independent floating note. Use movingGrips for lifted or sliding objects.

## Visual production checks
Inspect a moving first proof before the long render. Use python tools/shot_scan.py runs/SLUG on saved checkpoints. Untracked counts identify frames where actor coverage is incomplete, not guaranteed crops. The 200 ms difference statistic is a warning, not a quality score. Track attention, turn the head then shoulders, shift weight and settle. Check wrists, elbows, grounded feet, sight lines and who owns each prop at normal speed and on the contact frames. Inspect all cuts at their entry, peak and exit, plus handheld phone size. Show a price or calendar change with a physical consequence. Reject repeated presenter shots, full-frame lecture boards and invisible trades.

Build foreground, usable work surface, middle action, background route and a distant light source for each set. Offices need lived-in period props, doors, sockets, paper wear, blinds and light falloff. Avoid repeated walls and furniture across distinct locations. Stage crowd traffic behind the subject. Show separate highlight and contact shadow on feet and props. Use practical key, restrained fill, rim and focus on the interacting hands, never flood the frame with blur. Confirm caption and prop text stay in view.

For final release run python tools/delivery_guard.py episodes/SLUG runs/SLUG PATH_TO_NEW_MP4. Retain the existing visual-review.json fields and add inspection keyed by shot with descriptive acting, readability, set_light and occlusion notes for each. Require real owner approval for that exact movie hash. Run fresh measured QA on the final candidate. Any missing performance data, old run hashes, stale trace, cut change or failure blocks release. Earlier projects remain viewable and require migration before a new release. No automatic publication.
