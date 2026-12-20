# GarryDoxx Motion & Light Quick Spec (Merged JS + Master v4)

Reference lookup for `js-studio/lib/lookmotion.js`, `js-studio/lib/lights.js`, `js-studio/lib/audit_probes.js`, and `js-studio/lib/ink2-expressions.js`.

## 1. Action & Motion Benchmarks (30 fps)

| Parameter | Target / Range | JS Helper |
|---|---|---|
| Rest stillness (head) | `<= 0.016 D/frame` between accents | `studio.py track-head` |
| Breathing / idle | `<= 1 px` head drift, zero sway loops during authored beats | Author explicitly or omit idle |
| Wind-up (anticipation) | `6–12 f` back at `1/4–1/6` action speed | `actEnvelope(f, at, wind, hit, hold)` |
| Main move / accent | `3–7 f` fast move (`4–6×` wind-up) | `actEnvelope(...)` |
| Impact stop vs gesture | `1 f` dead stop on impact; ease-out on gestures | `actEnvelope(..., { impact: true })` |
| Pose smoother | Critically damped `WN = 1.1`, `95%` in `~4 f`, **0 overshoot** | `criticallyDampedPose(...)` |
| Face swap timing | `1 f` hard swap, `0–3 f` after trigger word; hold `8–30 f` (rest `<= 90 f`) | Never smooth discrete face enums |
| Shock body lag & scale | Body arms/recoil `~12 f` after face swap; **0% size pop** | `validateNoScalePop(...)` |
| Head tilt on beat | `0.12–0.30 rad` (`7–17°`), max `0.40 rad`; **cap `0.06 rad` in narrow spaces** | `clampHeadTilt(rad, narrow)` |
| Automatic blinks | `[half, line, line, half]` (`4 f`) every `2.3–5 s`, 20% double blink `+15 f`, off near swaps | `deterministicBlink(id, f, ...)` |
| Walk / Run | Walk `15–20°` swing, `6 f` stride, `< 0.03 D` head bob, 0 actor lift; Run `4 f`/step, `0.1–0.12 D` bob | `walkCycle(...)` |
| Secondary follow | Hat/cloth/strap lags `2–4 f`, single hop, zero ringing | Offset phase by `-2..-4 f` |
| Contact & camera clearance | `gap_mm <= 2`, `foot_slide_mm <= 2`, `contactErrorPx <= 2.0`, `6 cm` camera probe `0` hits | `checkCameraClearance`, `audit-js` |

## 2. 19 Core Facial Moods (for `cast.js` / `ink2-expressions.js` choreography)

| Mood | Eyes | Mouth | Brow Bias | Head Tilt (`rad`) | Gaze / Notes |
|---|---|---|---|---|---|
| Smug | half | smirk | `+0.25` | `-0.16` | Side-eye toward lens/target |
| Proud | half | grin | `-0.25` | `+0.22` | Chin up, slight lean back |
| Devious | half | teeth | `+0.55` | `-0.12` | Lean forward `+0.12` |
| Greedy | dot / glint | grin | `+0.35` | `-0.24` | Lock gaze onto prize |
| Gloating laugh | arc | open | `-0.20` | `-0.28` | `3 px` body bounce accent |
| Worried | dot | line | `-0.45` | `+0.14` | Gaze locked on threat |
| Alarm | ring | o | `-0.40` | `-0.10` | Lean back `-0.05` |
| Shock | ring | open | `-0.70` | `-0.30` | Sweat drop; arms react `+12 f`, **0% scale pop** |
| Gulp | dot | squiggle | `-0.55` | `+0.12` | Eyes snap threat ↔ lens every `~7 f` |
| Rage | half | teeth | `+0.65` | `-0.22` | Steam/squash `-0.04` |
| Brave / Determined | half | line | `+0.40` | `-0.20` | Chin level, forward focus |
| Defeated | half | line | `-0.55` | `+0.26` | Head drop, arms hang |
| Tender | arc | smile | `-0.15` | `+0.20` | Soft tilt toward partner |
| Beaming | dot | grin | `-0.35` | `-0.14` | Direct lens gaze + blush |
| Belly laugh | squeezed `> <` | open | `-0.30` | `-0.22` | Blush + 3-frame drop accent |
| Suspicion | dot | line | `+0.15` | `-0.04` | Sharp side gaze (`0.85`) |
| Scowl | half | squiggle | `+0.60` | `+0.16` | Chin tucked |
| Outrage | ring | open | `-0.60` | `-0.26` | Arms up, lean `-0.08` |
| Deadpan (Garry) | half / flat | flat leaf | `0.00` | `0.00..0.08` | Delayed blink, restrained micro-glances |

## 3. Lighting, Violet Shadow & QA Envelopes (`LIGHT.md` + `qa_gates.py`)

| Setup (`lights.js`) | Visible Source | Rim (`px` / strength) | Violet Shadow / Contact | Bloom / Grade Target | `qa_gates.py` Mood & `L*` Range |
|---|---|---|---|---|---|
| `LT006` Indoor warm / Lamp-lit | Bulb / tube / stall lamp | Strong warm rim on lit side (`~9 px` equiv) | `#1A0E38` @ `0.6` contact pool; `#978cbb` hemi ground | Warm key, restrained bloom (`<= 0.42`) | `interior`: `L_mean 32–58`, `shadow 18–58%` |
| `LT001`/`LT002` Morning / Midday | Sun (high/mid-morning) | **`0` rim at overhead midday**; subtle at low morning | `#1A0E38` @ `0.6`, blue-biased shadow (`0.4 R / 0.43 G / 0.7 B`) | Crisp day, `L_p95 < 94`, `blowout < 5%` | `bright`: `L_mean 40–64`, `shadow 12–48%` |
| `LT003`/`LT009` Golden / Historical | Low sun / lantern | Warm gold rim (`~0.6` on sun) | `#7c5a8a` / `#1A0E38` violet ground bounce | Warm `a* +12, b* +20` feel | `auto`: `L_mean 34–64`, `shadow 14–56%` |
| `LT005`/`LT010` Night / Dramatic | Streetlamp / neon / fire | Strong rim from practical behind/side | Deep violet `#1E1436` / `#241326`, darkest 5% not crushed (`~30/255`) | Keep signage readable (`bloom ~0.14` near text) | `night`: `L_mean 12–40`, `shadow 42–88%` |

- **Universal visual invariants (`qa_gates.py`):** `ink_pct >= 2.2%`, `warm_pct >= 8%`, `cool_pct >= 8%`, `blowout_pct < 5%`, `flicker_stride == null`.
- **Universal audio invariants (`audio_pipeline.py`):** `-14 LUFS` (`[-16, -13]`), `LRA 1.8–3.5 LU`, `true_peak <= -1 dBTP`, supplied voice `1.0x`.
