# Antigravity — GarryDoxx engine setup and acceptance

Run this on request when opening this repository for production. This is a verification task, not permission to download dependencies, publish, schedule or start a new episode. Report evidence in Hinglish.

## 1. Check the workspace

- Confirm the repository root, branch, official origin https://github.com/sachin-saroj/garrydoxx.git and status. Read AGENTS.md and both files in .agents/rules/. Run the prescribed memory boot in UTF-8.
- Fetch origin/main when available. Only fast-forward a clean matching tracking branch. Preserve dirty files, local assets, unpublished episodes, secrets, analytics and other agents' changes. Never reset, stash or delete work automatically. If local work diverges, verify in an isolated fresh checkout of the official repository where possible and say which copy was tested.
- Record the current commit and remote main SHA. Check the requested commit is an ancestor of the tested source. A prior benchmark or a screenshot cannot verify a newer version.
- Open the studio README, inspect scripts before execution and confirm Blender 5.3 EEVEE, Python with Pillow, FFmpeg and FFprobe. NumPy is required for measured QA and audio mastering. Report missing dependencies and request approval before installing them.

## 2. Run the technical proof

From the repository root, use a new folder and keep its exact path for both invocations.

```powershell
$studio = 'cartoon-short-kit/cartoon-short-kit/tools/blender_studio'
$run = Join-Path $env:TEMP ('GarryProof-' + [guid]::NewGuid().ToString('N'))
& "$studio/preview_market.ps1" -Output $run
```

If Blender is elsewhere pass -Blender with the verified executable path. Inspect the log for the actual scene check result. Confirm the newly packed Market.blend, 11 proof images and generated face files. Inspect the images at normal size and crop the hands and eyes. Check the hero's path, camera, grip, silhouette, overhead tracking and background behaviour. If tests fail, identify the exact failing frame and reason. Never suppress a check to obtain a pass.

If the proof passes, render this benchmark using the same folder. This is the only full test render requested by this handoff.

```powershell
& "$studio/preview_market.ps1" -Output $run -Motion
ffprobe -v error -count_frames -show_entries stream=codec_name,width,height,r_frame_rate,nb_read_frames,duration "$run/Market.mp4"
ffmpeg -v error -xerror -i "$run/Market.mp4" -f null -
```

Expect 360 decoded H.264 frames at 576 × 1024, 30 fps, 12 seconds with AAC. Confirm sound timing on the generated file. Check consecutive frames around 106, 119, 132, 148–155, 188, 208, 220, 232–241, 251, 300 and 359. Report what you actually saw and heard, and any limitations. Inspect the prior café and tea workflows for compatibility before relying on them. Use motion_compare.py only as a diagnostic.

Verify the launcher exit code and qa_report.json. A candidate MP4 is diagnostic only. The report identifies the candidate checked immediately before rename. Recheck the delivered file with:

    python "$studio/../qa_gates.py" measure --input "$run/Market.mp4" --json "$run/delivery.json"
    if ($LASTEXITCODE) { throw "Delivery failed" }

## 3. Continue future production

For every new story apply the permanent animation and production rules. Author the cast, props, expression timing, physical beats, location and camera for the particular narration. Use joint_skin automatically via the shared rig builders. Use glove, counterpose, applause, expression_pack, clearance and street_detail where the story calls for them. Give each supporting actor a reason to move. Do not recycle the market scene as a universal set. Adapt validation to actual episode names and geometry. Use the original narration unchanged. Show the corrected 6–10 second episode preview and respect the user's approval decision before a full episode.

End this setup with a concise pass/fail table, paths, commit IDs, missing tools, measured results and remaining visual issues. Do not modify global Antigravity configuration or claim that automatic rule loading was verified solely from file existence.
