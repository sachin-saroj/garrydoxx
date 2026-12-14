# Proof and checkpointed benchmark. Use an unused path for the proof, then resume with -Motion.
param(
 [string]$Blender = "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe",
 [Parameter(Mandatory=$true)][string]$Output,
 [switch]$Motion
)
$ErrorActionPreference='Stop'
$Output=[IO.Path]::GetFullPath($Output)
$studio=$PSScriptRoot
$tools=Split-Path -Parent $studio
$faces=Join-Path $Output faces
$scene=Join-Path $Output Coffee.blend
$frames=Join-Path $Output frames
$wav=Join-Path $Output score.wav
$master=Join-Path $Output master.m4a
$candidate=Join-Path $Output Coffee.review.mp4
$report=Join-Path $Output qa_report.json
if (!$Motion) {
    if (Test-Path -LiteralPath $Output) { throw 'Use a fresh proof directory.' }
    New-Item -ItemType Directory -Path $Output | Out-Null
    python "$studio/face_generator.py" $faces
    if ($LASTEXITCODE) { throw 'Face generation failed' }
    & $Blender -b --python-exit-code 1 -P "$studio/coffee_test.py" -- $Output
    if ($LASTEXITCODE) { throw 'Scene build failed' }
}
if (!(Test-Path -LiteralPath $scene)) { throw 'Generate and inspect proof frames before -Motion.' }
if (Test-Path -LiteralPath $candidate) { throw 'Review file exists. Preserve it and use a new build folder.' }
& $Blender -b $scene --python-exit-code 1 -P "$studio/check_coffee.py"
if ($LASTEXITCODE) { throw 'Check physical.json and the failing frames.' }
& $Blender -b $scene --python-exit-code 1 -P "$studio/proximity.py"
if ($LASTEXITCODE) { throw 'Inspect crossings.json before rendering.' }
if ($Motion) {
    & $Blender -b $scene --python-exit-code 1 --python-expr "import bpy; s=bpy.context.scene; s.render.resolution_x=576; s.render.resolution_y=1024" -P "$studio/render_range.py" -- $frames 0 449
    if ($LASTEXITCODE) { throw 'Resume with the same scene and directory.' }
    python "$studio/coffee_sound.py" $wav
    if ($LASTEXITCODE) { throw 'Score creation failed' }
    python "$tools/master_audio.py" $wav $master
    if ($LASTEXITCODE) { throw 'AAC mastering failed' }
    ffmpeg -v error -xerror -n -framerate 30 -i (Join-Path $frames '%04d.jpg') -i $master -t 15 -vf "hqdn3d=1.4:1:1.7:1.25,curves=all='0/0 0.08/0.062 0.25/0.293 0.48/0.585 0.78/0.883 1/1'" -c:v libx264 -preset medium -crf 15 -pix_fmt yuv420p -c:a copy -movflags +faststart $candidate
    if ($LASTEXITCODE) { throw 'Encode failed' }
    $count=ffprobe -v error -select_streams v:0 -count_frames -show_entries stream=nb_read_frames -of csv=p=0 $candidate
    if ($LASTEXITCODE -or $count -ne '450') { throw 'Expected 450 decoded frames.' }
    python "$tools/qa_gates.py" measure --input $candidate --json $report
    if ($LASTEXITCODE) { throw 'Benchmark failed QA. Inspect the review file and report.' }
}
Write-Output $Output
