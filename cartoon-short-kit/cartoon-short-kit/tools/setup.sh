#!/usr/bin/env bash
# Creates a new v2 short project:  bash tools/setup.sh <project_dir>
set -e
KIT="$(cd "$(dirname "$0")/.." && pwd)"; P="${1:?project dir}"
mkdir -p "$P/web/lib/jsm/loaders" "$P/web/assets/models" "$P/assets/sfx" "$P/work" "$P/stills" "$P/out"
cp "$KIT"/engine/*.js "$KIT"/engine/index.html "$P/web/"
cp "$KIT"/example/soldier/story.js "$P/web/story.js"
cp "$KIT"/example/soldier/audio.py "$P/audio.py"
cp "$KIT"/tools/*.mjs "$KIT"/tools/*.py "$KIT"/tools/finish.* "$P/" 2>/dev/null || true
[ -d "$KIT/assets/models" ] && cp -r "$KIT"/assets/models/* "$P/web/assets/models/" 2>/dev/null || true
[ -d "$KIT/assets/sfx" ] && cp "$KIT"/assets/sfx/* "$P/assets/sfx/" 2>/dev/null || true
[ -f "$KIT/assets/catalog.json" ] && cp "$KIT/assets/catalog.json" "$P/assets/catalog.json" 2>/dev/null || true
[ -d "$KIT/vendor/jsm" ] && cp -r "$KIT"/vendor/jsm/* "$P/web/lib/jsm/" 2>/dev/null || true
if [ -f "$KIT/vendor/three.module.js" ]; then cp "$KIT/vendor/three.module.js" "$P/web/lib/"; fi
if [ ! -f "$KIT/vendor/toon.ts" ]; then mkdir -p "$KIT/vendor"; git clone -q --depth 1 https://github.com/mromidev/claude-animated-shorts /tmp/_cas && cp /tmp/_cas/templates/bridge/toon.ts "$KIT/vendor/toon.ts"; fi
node -e "const m=require('node:module'),fs=require('fs');fs.writeFileSync('$P/web/toonbase.js',m.stripTypeScriptTypes(fs.readFileSync('$KIT/vendor/toon.ts','utf8'),{mode:'transform'}))" 2>/dev/null
cat "$P/web/toonbase.js" "$P/web/roman.js" > "$P/web/toon.js"
mkdir -p "$P/node_modules"; [ -e "$P/node_modules/playwright" ] || ln -sf "$(npm root -g)/playwright" "$P/node_modules/playwright"
echo "ready v2: $P"
