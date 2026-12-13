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

The first command renders six key poses. The second creates 126 frames at 432×768,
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
