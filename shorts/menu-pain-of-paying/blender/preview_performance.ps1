# Run from any directory. Keep the source video and the review outputs separate.
$ErrorActionPreference = 'Stop'
$story = Split-Path $PSScriptRoot -Parent
$repo = Split-Path (Split-Path $story -Parent) -Parent
$review = Join-Path $story 'performance_review'
$blender = Join-Path $env:ProgramFiles 'Blender Foundation/Blender 5.3/blender.exe'
if (!(Test-Path $blender)) { $blender = (Get-Command blender.exe).Source }
& $blender -b --python-exit-code 1 -P "$PSScriptRoot/build_menu.py" -- --performance --preview
if ($LASTEXITCODE -ne 0) { throw 'Blender preview failed' }
$original = Join-Path $repo 'final-shots/24-Why-Cafes-Hide-Rupee-Sign.mp4'
$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$output = Join-Path $review "Cafe-$stamp.mp4"
& ffmpeg -v error -n -framerate 30 -start_number 0 -i "$review/%04d.jpg" -i $original -map 0:v -map 1:a -t 8 -c:v libx264 -crf 16 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart $output
if ($LASTEXITCODE -ne 0) { throw 'Preview encoding failed' }
Write-Output $output
