param(
    [string]$Blender = "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe",
    [string]$Output = (Join-Path $env:TEMP ("GarryMarket-" + (Get-Date -Format yyyyMMdd-HHmmss))),
    [switch]$Motion
)
$ErrorActionPreference = 'Stop'
$Output = [IO.Path]::GetFullPath($Output)
$blend = Join-Path $Output 'Market.blend'
$frames = Join-Path $Output 'frames'
$audio = Join-Path $Output 'Market.wav'
$movie = Join-Path $Output 'Market.mp4'
if (!(Test-Path -LiteralPath $Output)) {
    New-Item -Path $Output -ItemType Directory | Out-Null
    $faces = Join-Path $Output 'faces'
    python (Join-Path $PSScriptRoot 'face_generator.py') $faces
    if ($LASTEXITCODE) { throw 'Face generation failed. Check Python and Pillow.' }
    & $Blender -b --python-exit-code 1 -P (Join-Path $PSScriptRoot 'market_test.py') -- $faces $Output
    if ($LASTEXITCODE) { throw 'Build or verification failed.' }
} elseif (!$Motion -or !(Test-Path -LiteralPath $blend) -or (Test-Path -LiteralPath $movie)) {
    throw 'Choose a fresh directory or resume the previously reviewed market scene.'
}
& $Blender -b $blend --python-exit-code 1 -P (Join-Path $PSScriptRoot 'verify_market.py')
if ($LASTEXITCODE) { throw 'Market scene verification failed. Inspect the failing frame before rendering.' }
if ($Motion) {
    & $Blender -b $blend --python-exit-code 1 --python-expr "import bpy; s=bpy.context.scene; s.render.resolution_x=576; s.render.resolution_y=1024" -P (Join-Path $PSScriptRoot 'render_range.py') -- $frames 0 359
    if ($LASTEXITCODE) { throw 'Render interrupted. Resume with the same -Output and -Motion.' }
    if (!(Test-Path -LiteralPath $audio)) {
        python (Join-Path $PSScriptRoot 'market_sound.py') $audio
        if ($LASTEXITCODE) { throw 'Sound generation failed.' }
    }
    $tools = Split-Path -Parent $PSScriptRoot
    $master = Join-Path $Output 'Market.m4a'
    python (Join-Path $tools 'master_audio.py') $audio $master
    if ($LASTEXITCODE) { throw 'Audio mastering failed.' }
    $candidate = Join-Path $Output 'Market.candidate.mp4'
    ffmpeg -v error -xerror -y -framerate 30 -i (Join-Path $frames '%04d.jpg') -i $master -t 12 -c:v libx264 -crf 15 -pix_fmt yuv420p -c:a copy -movflags +faststart $candidate
    if ($LASTEXITCODE) { throw 'Encoding failed.' }
    python (Join-Path $tools 'qa_gates.py') measure --input $candidate --strict-motion --json (Join-Path $Output 'qa_report.json')
    if ($LASTEXITCODE) { throw 'Final QA failed. Review candidate and qa_report.json.' }
    Move-Item -LiteralPath $candidate -Destination $movie
}
Write-Output $Output
