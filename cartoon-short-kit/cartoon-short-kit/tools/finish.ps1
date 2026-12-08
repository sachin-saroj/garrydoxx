<#
.SYNOPSIS
Encode frames/ + mix_raw.wav (+ optional work/captions.ass) -> out/<Title>.mp4 with 2-pass loudnorm, True Peak audit & QA.
Usage: .\finish.ps1 "Title Of Short" [-NoCaptions]
#>
param(
    [Parameter(Position = 0)]
    [string]$Title = "short",
    [int]$Fps = 0,
    [switch]$NoCaptions
)

$ErrorActionPreference = "Stop"

if (-not (Get-Command ffmpeg -ErrorAction SilentlyContinue)) {
    throw "Full ffmpeg binary (with libx264, aac, loudnorm, freezedetect) is required on PATH."
}
if (-not (Test-Path "mix_raw.wav")) {
    throw "mix_raw.wav not found. Run mix.py first."
}

New-Item -ItemType Directory -Force -Path "out" | Out-Null
$Slug = ($Title -replace '\s+', '-')
$OutMp4 = Join-Path "out" "$Slug.mp4"

# Two-pass linear EBU R128 loudness normalization (-14 LUFS, -1.5 dBTP)
$LnJsonOut = (& cmd /c "ffmpeg -hide_banner -i mix_raw.wav -af `"loudnorm=I=-14:TP=-1.5:LRA=7:print_format=json`" -f null - 2>&1") -join "`n"
$LnFilter = "loudnorm=I=-14:TP=-1.5:LRA=7"
if ($LnJsonOut -match '(?s)(\{[^{}]*"input_i"[^{}]*\})') {
    try {
        $LnData = $Matches[1] | ConvertFrom-Json
        $LnFilter = "loudnorm=I=-14:TP=-1.5:LRA=7:linear=true:measured_I=$($LnData.input_i):measured_TP=$($LnData.input_tp):measured_LRA=$($LnData.input_lra):measured_thresh=$($LnData.input_thresh):offset=$($LnData.target_offset)"
        Write-Host "2-pass linear loudnorm (measured_I=$($LnData.input_i) LUFS, measured_TP=$($LnData.input_tp) dBTP)"
    } catch {
        Write-Host "2-pass JSON parse fallback -> using 1-pass loudnorm"
    }
}
ffmpeg -v error -y -i mix_raw.wav -af $LnFilter -ar 48000 -ac 2 mix.wav
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

if ((-not $NoCaptions) -and (Test-Path "work\words.json") -and (-not (Test-Path "work\captions.ass")) -and (Test-Path "captions.py")) {
    python captions.py "work\words.json" --out "work\captions.ass"
}

$VfArgs = @()
if ((-not $NoCaptions) -and (Test-Path "work\captions.ass")) {
    $VfArgs = @("-vf", "ass=work/captions.ass")
    Write-Host "Burning kinetic captions from work/captions.ass"
}

$ResolvedFps = $Fps
if ($ResolvedFps -le 0 -and (Test-Path "work\scene_manifest.json")) {
    try {
        $Man = Get-Content "work\scene_manifest.json" -Raw | ConvertFrom-Json
        if ($Man.fps) { $ResolvedFps = [int]$Man.fps }
    } catch {}
}
if ($ResolvedFps -le 0) { $ResolvedFps = 30 }

$FrameExt = if (Test-Path "frames\f0000.png") { "png" } elseif (Test-Path "frames\f0000.jpg") { "jpg" } else {
    $FirstFrame = Get-ChildItem "frames" -File -ErrorAction SilentlyContinue | Where-Object { $_.Name -match '^f\d+\.(png|jpg|jpeg)$' } | Select-Object -First 1
    if ($FirstFrame) { $FirstFrame.Extension.TrimStart('.') } else { "png" }
}

Write-Host "Encoding @ $ResolvedFps fps (frames/*.$FrameExt) -> $OutMp4"
ffmpeg -v error -y -framerate $ResolvedFps -i "frames/f%04d.$FrameExt" -i mix.wav -map 0:v:0 -map 1:a:0 @VfArgs -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart $OutMp4
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

$ErrorActionPreference = "Continue"
$DurLine = (ffprobe -v error -show_entries format=duration -of csv=p=0 $OutMp4 2>$null)
$DurationSec = 30.0
if ($DurLine -and ($DurLine.Trim() -as [double])) {
    $DurationSec = [double]$DurLine.Trim()
}

if (Get-Command ffprobe -ErrorAction SilentlyContinue) {
    ffprobe -v error -show_entries format=duration -show_entries stream=codec_name,width,height,r_frame_rate,channels -of compact $OutMp4
}

Write-Host "--- QA (empty = no black/frozen spans)"
$QaOut = & cmd /c "ffmpeg -i `"$OutMp4`" -vf `"freezedetect=n=0.0005:d=0.4,blackdetect=d=0.05`" -an -f null - 2>&1"
$QaOut | Select-String -Pattern "freeze_start|black_start"

$LoudOut = & cmd /c "ffmpeg -i `"$OutMp4`" -af ebur128=peak=true -f null - 2>&1"
$LoudOut | Select-String -Pattern "^\s+(I|LRA|Peak):" | Select-Object -Last 3

if (Test-Path "qa_gates.py") {
    python qa_gates.py measure --input "$OutMp4" --fps $ResolvedFps --json "work\qa_report.json"
}
if ((Test-Path "validate_scene.mjs") -and (Test-Path "web\index.html")) {
    $ValEntry = "index.html"
    if ((Test-Path "web\index_hybrid.html") -and (Test-Path "web\story.js")) {
        $StoryTxt = Get-Content "web\story.js" -Raw
        if ($StoryTxt -match "buildHistoricalHall|buildCanyonRailroad|buildRoadsideCorridor|LIGHT_PRESETS_V6|ENVS\.|CHAR\.") {
            $ValEntry = "index_hybrid.html"
        }
    }
    node validate_scene.mjs --web web --entry $ValEntry --captions "work\captions.ass" --json "work\scene_validation.json"
}

# Generate tightly cropped contact sheet without wasted empty black cells
$TileCols = if ($DurationSec -le 12.0) { 4 } elseif ($DurationSec -le 28.0) { 6 } else { 8 }
$TileRows = if ($DurationSec -le 12.0) { 3 } elseif ($DurationSec -le 28.0) { 4 } else { 5 }
$TileCount = $TileCols * $TileRows
$TileFps = [Math]::Round($TileCount / [Math]::Max($DurationSec, 0.5), 4)
ffmpeg -v error -y -i $OutMp4 -vf "fps=$TileFps,scale=270:-1,tile=${TileCols}x${TileRows}" -frames:v 1 (Join-Path "out" "qa_sheet.jpg")

Write-Host "Done: $OutMp4"
