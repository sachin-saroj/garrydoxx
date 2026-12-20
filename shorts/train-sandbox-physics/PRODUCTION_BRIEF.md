# GarryDoxx Episode Production Brief — `train-sandbox-physics`

## 0. Topic, Memory & Honesty Check
- **Slug / Title:** `train-sandbox-physics` | `₹25 Crore Ki Train Mein ₹50 Ki Ret Kyun?! 😱🚆`
- **Pillar:** Pillar 2 — Everyday Design & Invisible Physics (*"The Unseen Logic"*)
- **Memory duplicate check (`memory_sync.py check-topic "train sand box rail"`):** `TOPIC_CLEAR: unique, safe to produce.`
- **Hidden mechanism:** Steel railway wheel-to-rail contact area is ~1 cm² (`~1 rupee coin` size). Crushed wet leaves under wheel weight + frictional heat bake into a black, Teflon-slick cellulose/pectin hydrogel film (**railway "black ice"**), collapsing railhead adhesion from dry `0.15–0.25` to `< 0.05`. Locomotive **pneumatic sandboxes (`sanders`)** inject dry silica grit ~`60 mm` above the rail ahead of the wheel-rail nip; sand grains crush into micro-abrasive sandpaper texture inside the contact patch, restoring traction.
- **What looks wrong at first glance:** Installing grey sand hoppers next to the wheels of a multi-crore modern locomotive looks absurd (*"ghar ka plaster karna hai?!"*).
- **Verified facts & sources:**
  - Indian Railways electric freight locomotives **WAG-5** (Co-Co Trimount cast bogie, `17.16 m`) & **WAG-7** (Co-Co fabricated heavy-duty bogie, `20.93 m`, twin pantographs, cab noses) carry railhead sanders feeding delivery pipes calibrated ~`60 mm` above railhead.
  - UK Network Rail / RSSB / Sheffield-York tribology studies confirm crushed wet autumn leaves form a tenacious pectin/polyphenol black low-adhesion glaze.
- **Dramatized / fictionalized elements (honesty note):**
  - The competitive "pahadi track contract race", Captain's tea-spill gag, giant red single cab button, and tow-rope rescue are stylized comedic dramatizations used to demonstrate real sanding adhesion physics clearly. Real WAG-5/WAG-7 locomotives trigger sanding via cab pedal/switch or automated slip relay.

## 1. Narration & Story Lock
- **Source raw voiceover:** `shorts/train-sandbox-physics/work/raw_narration.mp3` (`123.87 s`, Niraj).
- **Adjusted narration (user-requested speed-up):** `shorts/train-sandbox-physics/work/narration.mp3` (`silenceremove >0.26s`, pitch-preserving `atempo=1.34`, `loudnorm -16 LUFS`, measured `86.70 s` / **`2601 frames @ 30 fps`**, exact window `1:20–1:30 min`).
- **Word alignment:** `shorts/train-sandbox-physics/work/words.json` (`313` Hinglish tokens) & `phrases.json`.
- **Three Anti-Skip Hooks:**
  1. `0.00–5.26s` (`f 0..157`): Visual shock — `₹25 Crore` modern locomotive steel chassis vs dusty grey `SAND` hopper + *"Train chalani hai ya ghar ka plaster karna hai?!"*
  2. `27.13–33.10s` (`f 813..993`): *"Par Senior Captain ko ek aisi cheez nahi pata thi jo har 4,000 ton ke steel engine ko khilona bana deti hai!"*
  3. `49.26–60.06s` (`f 1477..1801`): Full emergency brake fails -> `4,000`-tonne train slides backward -> hot chai splashes Captain's face -> Naya Driver hits the **SANDER (`RET`)** button!
- **Closer & Pinned Comment (`@garrydoxx`):** *"Kyunki jab 25 Crore ki high-tech physics fail ho jaye... toh 50 rupaye ki ret hi izzat bachati hai!"* | Pinned comment: `Kya aapko aaj se pehle pata tha ki asli train ke engine mein wheel ke aage 'Sand Box' laga hota hai? Aur agar patte na hataye jaayein toh kya hoga? 👇`

## 2. Hero Objects & Real References
| Prop / Set ID | Reference Basis | Size & Mechanical Parts | Material & Details |
|---|---|---|---|
| **Senior's Red Loco (`LOCO_RED`)** | Streamlined crimson/gold heritage heavy express-freight hero | `~14 m` coupled to 4 freight wagons; sloped dual windshield cab, golden waist stripes, twin headlight lamps, brass whistle horn, roof pantograph + insulators, 2 Co-Co 3-axle bogies w/ coil suspension springs, flanged steel wheels, brake shoes, center buffer coupler | Painted gloss crimson (`#b8242c`), brass accents, weathered oiled dark steel bogies (`#1f232b`), rotating spoked wheels aligned to `1676 mm` gauge rails |
| **New Driver's `WAG-7` Sandbox Loco (`LOCO_BLUE`)** | Real Indian Railways **WAG-7** (`25 kV AC`, Co-Co `20.93 m`, blue-yellow tiger stripes) | Twin-window cab, yellow/black hazard buffer chevron stripes, twin diamond pantograph, roof resistor grids, side louvers, bogie-mounted grey **riveted `SAND` hoppers** + curved rubber/steel **delivery pipes** aimed `60 mm` above railhead nip | Matte sapphire blue (`#1d498c`), hazard yellow stripe, riveted slate-grey sand hoppers with yellow `SAND / RET` stencils, metallic brass sander nozzles |
| **Macro Railhead & Pectin Leaf Stage** | Authentic BS/IRS flat-bottom rail profile on concrete sleepers & crushed granite ballast | Polished rail crown, dark iron web/foot, Pandrol clips, PSC sleepers, stacked granite ballast | Steel sheen changing dry -> rain glossy dark-grey -> glossy black pectin glaze -> golden silica sand grains crushed into gritty track contact! |
| **Steam Cab Interior** | Real WAG cab control desk | Throttle notched quadrant (`NOTCH 1..8`), red emergency brake handle, illuminated speedometer/air-pressure gauges, steel cab desk, glowing **RED `SANDER (RET)` button** | Brushed steel console, warm instrument dials, crisp glass windshield with rain droplets |

## 3. Ricks-Clips Custom Cast Sheet (`js-studio/lib/ricks_cast.js`)
*(Upgraded proportions: slim tapered torso, compact expressive white head `#fcf9f2`, `1.45 px` varied ink outline, long slender articulated legs `hipY=-62`, sculpted heel+sole shoes, thin elbows/wrists, small proportionate 5-finger hands)*
- **`NEW_DRIVER`:** Youthful loco pilot, slim build, navy railway uniform jacket (`#1f3a5c`) with rolled shirt sleeves, light-blue crisp collar, brass pocket whistle lanyard, peaked navy railway cap, black lace-up work boots with brown soles & heels.
- **`SEN_CAPTAIN`:** Proud veteran captain, slightly broader chest, crisp cream formal coat (`#f3efe2`), crimson tie, gold shoulder epaulettes, double brass buttons, peaked white captain cap w/ gold wing crest, sweeping handlebar moustache, polished dark chestnut Oxford shoes with heel & sole seam.
- **`GARRY` (Story-Motivated Inspector / Closer):** Compact capybara in warm orange crewneck & round gold glasses watching platform mockery quietly + delivering the final ₹25 Crore vs ₹50 Sand contrast punchline at trackside!
- **4 Distinct Platform Spectators:**
  - `SPEC_SM`: Station Master (tall thin build, bald crown + grey side hair, crisp white shirt, red neck-scarf, green/red rolled signal flags, sandals/oxfords).
  - `SPEC_VENDOR`: Station Chaiwala (short sturdy build, sleeveless ochre kurta vest, white lungi/dhoti drape, towel on shoulder, holding brass kettle).
  - `SPEC_LADY`: Commuter Lady (sari drape w/ border weave, low hair bun w/ bindi, purse strap).
  - `SPEC_COMMUTER`: Glasses Commuter (olive Nehru vest over cream shirt, side-parted hair, briefcase).

## 4. Beat-by-Beat Shot, Light & Contact Plan (`0..2601` frames | `30 fps`)
- `shot_01_yard_hook [0..160]` (`0.00–5.33s`): **Hook #1** — Morning locomotive yard (`LT002` warm low golden sun + soft `#1A0E38` contact shadow pools). Push along steel rail from `₹25 CRORE ENGINE` side plaque onto gleaming blue WAG loco, tilt down to riveted `SAND` box & nozzle pipe; `NEW_DRIVER` inspects nozzle (`Soft touch` / `Point` w/ exact wrench/pipe contact `<= 2 px`). Garry watches deadpan from foreground platform edge.
- `shot_02_mock_tea [161..340]` (`5.33–11.33s`): Over-the-shoulder & two-shot beside red `SUPER ENGINE`. `SEN_CAPTAIN` leans smoothly holding steaming ceramic chai cup (`Cylinder grip` hand contact `<= 2 px`), points & belly-laughs at `NEW_DRIVER`'s sand hopper (*"ghar ka plaster?!"*).
- `shot_03_mountain_contract [341..540]` (`11.33–18.00s`): Aerial mountain railway reveal — winding steep track climbing misty pine valleys toward red `SUMMIT` arch + `4,000 TONNE` loaded freight wagons.
- `shot_04_signal_race [541..815]` (`18.00–27.17s`): Signal lamp snaps Red -> Green (`542`). Cut to red cab: `SEN_CAPTAIN` pushes throttle lever (`Handle grip` `<= 2 px`); low wheel tracking shows red loco surging ahead; station platform crowd laughs & waves mockingly at `NEW_DRIVER` passing steadily behind.
- `shot_05_storm_threat [816..993]` (`27.17–33.10s`): **Hook #2** — Clouds thicken (`LT007` cool slate overcast), ominous low wheel-to-rail tracking emphasizes tiny `1 cm²` steel contact holding `4,000 tonnes` up steep gradient.
- `shot_06_black_ice_macro [994..1329]` (`33.10–44.30s`): Rain sheets fall across misty forest; wind blows wet green leaves sticking onto gleaming wet steel rails. Smooth dive into **macro railhead sequence**: wheel crushes wet leaf into glistening dark oily pectin glaze (`black ice` low-adhesion sheen, `0.05` slip arrows — zero frozen ice blocks!).
- `shot_07_wheelspin_chai [1330..1695]` (`44.30–56.50s`): Red cab interior: Captain slams throttle notch max (`Handle grip`); macro wheel close-up spins violently without advancing, kicking sparse orange sparks; Captain slams emergency brake -> `4,000`-tonne train reverses downhill -> inertia launches hot chai cup splash right onto Captain's panicked face!
- `shot_08_sand_button [1696..1805]` (`56.50–60.17s`): **Hook #3** — Cut inside blue WAG-7 cab: `NEW_DRIVER` calm, focussed (`0.08 rad` tilt), close-up of proportionate hand pressing glowing red `SANDER (RET)` dashboard button (`Point` / push contact `<= 2 px` at `f 1752`).
- `shot_09_sand_macro [1806..2085]` (`60.17–69.50s`): **Core Educational Cutaway Hero Shot** — Cutaway grey `SAND` hopper feeds golden dry silica grains down curved delivery pipe `60 mm` above railhead; grains drop straight into wheel-rail nip, crush beneath wheel rim into micro-rough sandpaper teeth piercing black pectin film -> spinning wheel bites steel cleanly and pulls uphill!
- `shot_10_summit_rescue [2086..2285]` (`69.50–76.17s`): Rain clears to hopeful mist break; wide cinematic ridge sweep as blue sandbox WAG-7 crests `SUMMIT` banner towing humbled `SEN_CAPTAIN`'s crimson engine via steel tow cable (exaggerated comedy beat).
- `shot_11_wag7_closer [2286..2600]` (`76.17–86.67s`): Clean trackside showcase of authentic Indian Railways **WAG-7** cobalt/yellow stripe locomotive & riveted sander pipe beside wheel, racking focus onto foreground **Garry** tapping `₹50 RET` pouch next to `₹25 CRORE` manual (`Pinch` contact `<= 2 px`), holding steady (`<= 0.016 D/f`) on deadpan punchline!
