param(
    [string]$Blender = "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe",
    [string]$Output = (Join-Path $env:TEMP ("GarryChai-" + (Get-Date -Format yyyyMMdd-HHmmss))),
    [switch]$Motion
)
$ErrorActionPreference = 'Stop'
if (Test-Path -LiteralPath $Output) { throw "Choose a new output directory to avoid stale frames." }
New-Item -Path $Output -ItemType Directory | Out-Null
$faces = Join-Path $Output 'faces'
python (Join-Path $PSScriptRoot 'face_generator.py') $faces
if ($LASTEXITCODE) { throw 'Face generation failed. Check Python and Pillow.' }
$mode = if ($Motion) { 'motion' } else { 'stills' }
& $Blender -b --python-exit-code 1 -P (Join-Path $PSScriptRoot 'tea_preview.py') -- $faces $Output $mode
if ($LASTEXITCODE) { throw 'Scene build or contact check failed.' }
if ($Motion) {
    ffmpeg -v error -n -framerate 30 -i (Join-Path $Output '%04d.jpg') -c:v libx264 -crf 16 -pix_fmt yuv420p -movflags +faststart (Join-Path $Output 'Chai.mp4')
    if ($LASTEXITCODE) { throw 'Video encoding failed.' }
}
Write-Output $Output
