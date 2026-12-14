# GarryDox Blender studio

Run these commands from the repository root in a Windows terminal, including Antigravity.
The self-contained chai example uses Blender 5.3, Python with Pillow, and FFmpeg for H.264.
It uses procedural geometry and the repository face generator. No downloaded models, API keys,
narration files, or earlier render caches are required for this example.

```powershell
$studio = 'cartoon-short-kit/cartoon-short-kit/tools/blender_studio'
& "$studio/preview_tea.ps1"
& "$studio/preview_tea.ps1" -Motion
```

The first command renders six key poses. The second creates 126 frames at 432Ã—768,
30 fps and a silent Chai.mp4. Each run prints a fresh output directory with packed
Chai.blend and generated faces. Use -Blender to supply another executable path.
For the six-role casting sheet, reuse the faces from either run.

```powershell
$run = Read-Host 'Paste the output directory'
& 'C:/Program Files/Blender Foundation/Blender 5.3/blender.exe' -b --python-exit-code 1 -P "$studio/cast_preview.py" -- "$run/faces" "$run/cast.png"
```

## Directing another story

Start with the build function in tea_preview.py. Pick an action with a visible cause,
a prop, and a consequence. Decide who notices first. Block the camera on the prop
and open up for the witnesses. Change the example timings to match the narration.

- Build human rigs at rest. Apply costume once, before setup_multi_face_swaps. Use a cap
  for the driver. Define new roles in story_design.py when the story calls for them.
  Garry uses the existing face atlas layout, a shaped nose and muzzle, and two UV strips.
- Position tea_house by its floor origin, facing negative Y. Its countertop is at local
  Z 0.78. Use turned for pottery and metalwork. dress_location adds only shelf dressing
  for tea_stall, records, cafe or home. Build walls, surfaces and lighting to fit the story.
- Use walk_world on level ground and check_stance after all animation. For a held item
  animate its origin and use hold_prop. For an unparented item returning to the same
  surface height, lift_and_return checks the order of the grip and prop keys. Give
  check_contact the same touch and release frames after keying the camera.
- startle begins three frames before its cue and ends 58 frames later. Reserve that
  range for the reaction. Offset different witnesses. Avoid stacking idle keys over acting.
- Check the render at playback speed. Wrist checks cannot detect a hidden face, object
  interpenetration or a confusing camera move. Inspect contact, extreme poses, cuts,
  and the first frame separately. Older episode builds can require extra local assets.

The examples are animation tests. For production, adjust resolution, samples, shot timing
and sound in the episode build. Keep old renders separate from the new frame sequence.

## Outdoor benchmark and shared directing tools

Run preview_market.ps1 from the studio directory in PowerShell. Supply a fresh -Output folder. Inspect its eleven test frames, then repeat with the same -Output and -Motion for the reviewed scene. The second command resumes completed JPEG frames tied to that scene revision. Use a new folder after scene edits. Blender 5.3, Python with Pillow and FFmpeg are required.

    ./preview_market.ps1 -Output "$env:TEMP/GarryOutdoor01"
    ./preview_market.ps1 -Output "$env:TEMP/GarryOutdoor01" -Motion

Market.mp4 is 360 frames at 576 x 1024, 30 fps. Market.blend is packed with the faces and defaults to 432 x 768 proof settings. The renderer overrides these to the reference resolution. Sound is a separate original synthesized cue mixed during export. No external art or prior episode caches are required.

- Use cast_shape after costume and before face swaps, once at rest. Height scales the full actor. Build and taper change torso geometry. Test accessory fit and planned stride speed.
- perform takes explicit physical beats. Positive pitch means look up. Gaze is a local angle in degrees. Key the weight transfer before the hand accelerates. Offset secondary reactions.
- socket reads evaluated wrist tails plus a world offset, or a head-local point. transfer bakes free flight under constant gravity between ordered support intervals. Keep launch velocity plausible and inspect intersections. It does not simulate grip fingers or collisions.
- verify_transfer checks support positions and projected prop radius across visible intervals. Split checks around cutaways. Zero support error means an attachment followed the authored point, not that surfaces touched perfectly.
- portrait_camera takes frame, position, focus point and focal length. Use adjacent keys for intentional cuts. contact_pool adds a stylized supplement to real shadows on level floors only.
- market and Batch provide seeded outdoor staging and grouped geometry. Adapt to the setting rather than repeating the same architecture. Use motion_compare.py with Python, NumPy and FFmpeg to compare equal 12-second openings. Supply a new CSV path followed by the clips. Median luma change includes camera and lighting. Quiet intervals use at least 15 consecutive deltas below 2 at 144 x 256 excluding rows 142 through 214. Neither measure scores acting or smoothness.


## Acting revision and verification

Run the two market commands above in order. Keep the first output path for the second call. The launcher checks the saved scene on both runs. To diagnose an existing benchmark separately, from this directory run

    & 'C:/Program Files/Blender Foundation/Blender 5.3/blender.exe' -b 'PATH/Market.blend' --python-exit-code 1 -P ./verify_market.py

A valid run prints Market scene checks passed. The check reads actual evaluated meshes, 360 expression states per actor, planted ankles, prop projection and support points. Clearance is measured against four head meshes up to frame 232 using a spherical approximation. The stem, leaf, individual finger intersections and intentional head landing are outside this collision test. Inspect these at frames 106, 119, 148–155, 188, 208, 232–241 and 300. Check both playback speed and consecutive images.

- New Chintu and Garry rigs get joint-centred skinning with volume preservation by default. Existing saved scenes need rebuilding to adopt it.
- For palm-up holds call glove(scene, rig, side, keys) once per featured hand. Each key has frame, curled amount from 0 to 1, roll and pitch in degrees. Its wrist follows the evaluated forearm. It is a stylized thumb and three fingers, not a contact solver. Change the grip offset to match each prop.
- Apply counterpose(rig, [(frame,twist_degrees),...]) after blocking. It authors the local Y channel of the spine and pelvis at those frames. Avoid conflicting keys. Reserve both hand channels during applause(rig, start, cycles, interval).
- Regenerate faces for new scenes. expression_pack.py adds actor_ and cap_ versions of check, anticipate, track, half, wow, pleased, laugh and side. Set gaze for the subject's screen position. Use ordinary blinks between expressive changes.
- Use canopy, balcony, shopfront and sky in the appropriate setting. The bazaar is an example. These tools do not design, light or choreograph a different story automatically.
