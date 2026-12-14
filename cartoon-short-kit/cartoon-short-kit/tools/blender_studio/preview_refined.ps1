param(
 [string]$Blender = "C:/Program Files/Blender Foundation/Blender 5.3/blender.exe",
 [string]$BaseScene,
 [Parameter(Mandatory=$true)][string]$Output,
 [switch]$Motion
)
$ErrorActionPreference='Stop'
$o=[IO.Path]::GetFullPath($Output)
if (!$Motion) {
 if (Test-Path -LiteralPath $o) {throw 'Choose a fresh output directory'}
 $base=(Resolve-Path -LiteralPath $BaseScene).Path
 New-Item -ItemType Directory -Path $o | Out-Null
}
Push-Location -LiteralPath $PSScriptRoot
try {
 if (!$Motion) {
  & $Blender -b $base --python-exit-code 1 -P refine_take.py -- "$o/take"
  if ($LASTEXITCODE) {throw 'Refinement failed'}
 }
 if (!(Test-Path -LiteralPath "$o/take/Catch.blend")) {throw 'Missing proof scene'}
 & $Blender -b "$o/take/Catch.blend" --python-exit-code 1 -P verify_take.py
 if ($LASTEXITCODE) {throw 'Contact QA failed'}
 if (!$Motion) {return}
 if (Test-Path -LiteralPath "$o/Last-Order-v9.1.mp4") {throw 'Movie already exists'}
 & $Blender -b "$o/take/Catch.blend" --python-exit-code 1 -P render_range.py -- "$o/frames" 0 389
 if ($LASTEXITCODE) {throw 'Render failed'}
 python second_score.py "$o/score.wav"
 if ($LASTEXITCODE) {throw 'Score failed'}
 python ../master_audio.py "$o/score.wav" "$o/master.m4a"
 if ($LASTEXITCODE) {throw 'Master failed'}
 $film="$o/Last-Order-v9.1.mp4"
ffmpeg -v error -xerror -n -framerate 30 -i "$o/frames/%04d.jpg" -i "$o/master.m4a" -t 13 -vf "hqdn3d=1.5:1.2:1.7:1.25,curves=all='0/0 0.08/0.064 0.25/0.29 0.48/0.583 0.78/0.89 1/1',eq=saturation=0.92" -c:v libx264 -preset medium -crf 15 -pix_fmt yuv420p -c:a copy -movflags +faststart $film
if ($LASTEXITCODE) {throw 'encode'}
ffprobe -v error -count_frames -show_entries stream=codec_name,width,height,r_frame_rate,nb_read_frames,duration -of csv=p=0 $film
ffmpeg -v error -xerror -i $film -f null -
if ($LASTEXITCODE){throw 'decode'}
python reference_stats.py --output "$o/compare.json" $film
if ($LASTEXITCODE) {throw 'Metrics failed'}
python ../qa_gates.py measure --input $film --json "$o/qa_report.json"
 if ($LASTEXITCODE) {throw 'Movie QA failed'}
} finally {Pop-Location}
