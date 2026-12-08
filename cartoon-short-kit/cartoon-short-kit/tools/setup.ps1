<#
.SYNOPSIS
Creates a new cartoon-short v2 project directory on Windows (GPU WebGL, GLB loader, Foley SFX, kinetic captions).
Usage: .\tools\setup.ps1 <project_dir>
#>
param(
    [Parameter(Mandatory = $true, Position = 0)]
    [string]$ProjectDir
)

$ErrorActionPreference = "Stop"

$Kit = Split-Path -Parent $PSScriptRoot
$RootParent = Split-Path -Parent (Split-Path -Parent $Kit)

$WebLib = Join-Path $ProjectDir "web\lib"
$WebLibJsm = Join-Path $WebLib "jsm\loaders"
$WebAssetsModels = Join-Path $ProjectDir "web\assets\models"
$WebAssetsTextures = Join-Path $ProjectDir "web\assets\textures"
$AssetsSfx = Join-Path $ProjectDir "assets\sfx"
$AssetsMusic = Join-Path $ProjectDir "assets\music"
$WorkDir = Join-Path $ProjectDir "work"
$StillsDir = Join-Path $ProjectDir "stills"
$OutDir = Join-Path $ProjectDir "out"
$WebDir = Join-Path $ProjectDir "web"

New-Item -ItemType Directory -Force -Path $WebLib, $WebLibJsm, $WebAssetsModels, $WebAssetsTextures, $AssetsSfx, $AssetsMusic, $WorkDir, $StillsDir, $OutDir | Out-Null

# Copy engine, example starter files, and all tools (v2/v6: props3d, char25d, cam, envs3d, vfx, foley, captions, GPU render.mjs)
Copy-Item (Join-Path $Kit "engine\*.js") $WebDir -Force
Copy-Item (Join-Path $Kit "engine\index.html") $WebDir -Force
if (Test-Path (Join-Path $Kit "engine\index_hybrid.html")) {
    Copy-Item (Join-Path $Kit "engine\index_hybrid.html") $WebDir -Force
}
Copy-Item (Join-Path $Kit "example\soldier\story.js") (Join-Path $WebDir "story.js") -Force
Copy-Item (Join-Path $Kit "example\soldier\audio.py") (Join-Path $ProjectDir "audio.py") -Force
Copy-Item (Join-Path $Kit "tools\*.mjs") $ProjectDir -Force
Copy-Item (Join-Path $Kit "tools\*.py") $ProjectDir -Force
Copy-Item (Join-Path $Kit "tools\finish.*") $ProjectDir -Force

# Copy CC0 GLB 3D models, PBR textures & CC0 Foley SFX library if bundled in kit
if (Test-Path (Join-Path $Kit "assets\models")) {
    Copy-Item (Join-Path $Kit "assets\models\*") $WebAssetsModels -Recurse -Force
}
if (Test-Path (Join-Path $Kit "assets\textures")) {
    Copy-Item (Join-Path $Kit "assets\textures\*") $WebAssetsTextures -Recurse -Force
}
if (Test-Path (Join-Path $Kit "assets\sfx")) {
    Copy-Item (Join-Path $Kit "assets\sfx\*") $AssetsSfx -Force
}
if (Test-Path (Join-Path $Kit "assets\music")) {
    Copy-Item (Join-Path $Kit "assets\music\*") $AssetsMusic -Force
}
Copy-Item (Join-Path $Kit "assets\catalog.json") (Join-Path $ProjectDir "assets\catalog.json") -Force
if (Test-Path (Join-Path $Kit "assets\LICENSES.md")) {
    Copy-Item (Join-Path $Kit "assets\LICENSES.md") (Join-Path $ProjectDir "assets\LICENSES.md") -Force
}

# Locate three.module.js + jsm addons
$ThreeDst = Join-Path $WebLib "three.module.js"
$ThreeCandidates = @(
    (Join-Path $Kit "vendor\three.module.js"),
    (Join-Path $RootParent "three.module.js")
)
$ThreeSrc = $ThreeCandidates | Where-Object { Test-Path $_ } | Select-Object -First 1
if ($ThreeSrc) {
    Copy-Item $ThreeSrc $ThreeDst -Force
}
if (Test-Path (Join-Path $Kit "vendor\hybrid_bundle.js")) {
    Copy-Item (Join-Path $Kit "vendor\hybrid_bundle.js") (Join-Path $WebLib "hybrid_bundle.js") -Force
}
if (Test-Path (Join-Path $Kit "vendor\jsm")) {
    Copy-Item (Join-Path $Kit "vendor\jsm\*") (Join-Path $WebLib "jsm") -Recurse -Force
}

# Locate toon.ts and strip TS types via Node >= 22.6
$ToonCandidates = @(
    (Join-Path $Kit "vendor\toon.ts"),
    (Join-Path $RootParent "toon.ts")
)
$ToonSrc = $ToonCandidates | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $ToonSrc) {
    throw "Missing toon.ts in $Kit\vendor\ or $RootParent"
}

$ToonBase = Join-Path $WebDir "toonbase.js"
$RomanJs = Join-Path $WebDir "roman.js"
$ToonOut = Join-Path $WebDir "toon.js"

node -e "const m=require('node:module'),fs=require('fs');fs.writeFileSync(process.argv[2],m.stripTypeScriptTypes(fs.readFileSync(process.argv[1],'utf8'),{mode:'transform'}),'utf8')" $ToonSrc $ToonBase

$Utf8NoBom = New-Object System.Text.UTF8Encoding($false)
$Combined = [System.IO.File]::ReadAllText($ToonBase, $Utf8NoBom) + "`n" + [System.IO.File]::ReadAllText($RomanJs, $Utf8NoBom)
[System.IO.File]::WriteAllText($ToonOut, $Combined, $Utf8NoBom)

# Ensure Playwright module resolves from project node_modules
$NodeModules = Join-Path $ProjectDir "node_modules"
$PwTarget = Join-Path $NodeModules "playwright"
if (-not (Test-Path $PwTarget)) {
    $GlobalRoot = (npm root -g).Trim()
    $GlobalPw = Join-Path $GlobalRoot "playwright"
    if (Test-Path $GlobalPw) {
        New-Item -ItemType Directory -Force -Path $NodeModules | Out-Null
        cmd /c mklink /J "`"$PwTarget`"" "`"$GlobalPw`"" | Out-Null
    } else {
        Push-Location $ProjectDir
        $env:PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD = "1"
        npm install --no-save playwright | Out-Null
        Pop-Location
    }
}

Write-Host "ready v2: $ProjectDir  (GLB models in web/assets/models, Foley SFX in assets/sfx)"
