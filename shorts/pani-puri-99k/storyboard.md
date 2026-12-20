# Storyboard & Spatial World Plan — `pani-puri-99k`

## 1. Connected Nagpur-Inspired Street World Layout (Meters, Y-Up)

All shots take place inside ONE continuous `76m` Nagpur market block (`X: -38..+38 m`, `Z: -12..+18 m`) — never isolated floating sets.

- **Road & Sidewalk Geometry:**
  - Main Asphalt Street: `Z = +2.2 m` to `+9.8 m` (`7.6 m` wide, two-way lane markings, drainage grate along curb, `asphalt_02` Poly Haven 1k PBR Diffuse/Normal/Roughness).
  - Beveled Granite Curb + Drain Gutter: `Z = +2.0 m` (`height +0.16 m`).
  - Red Sandstone Tile Sidewalk: `Z = -2.4 m` to `+2.0 m` (`4.4 m` wide, `red_sandstone_pavement` PBR tiles with tile grooves & recessed steel drain covers).
- **Hero Zone (`X = -3.0..+3.0 m`, Sidewalk Front):**
  - **Nagpur Pani Puri Cart (`x = 0.0, y = 0.16, z = 0.0`):** Countertop height `0.94 m` above pavement (`world y = 1.10 m`), width `1.82 m`, depth `0.96 m`. Steel chassis (`MT034`), 4 spoked pneumatic wheels resting solidly on `y = 0.16 m` pavement tiles, walnut wood lower shutters with handles/hinges, clear framed glass vitrine (`x = -0.35..+0.45 m`), large central steel *pani handi* + flared rim + ladle, acrylic/glass puri dome jar filled with varied crispy *pani puris*, potato mash *parat*, green mint & red tamarind *chutney katoris*, masala shakers, UPI QR plaque, lower pull-out cash drawer, and bolted overhead/side **₹99,000 LIFETIME PANI PURI PASS** signboard (`width 1.15 m x height 0.56 m x 24 mm thick`) with steel brackets and hex bolts.
- **Storefront Row (`Z = -2.6 m` to `-9.5 m`, Continuous Facade):**
  - 6 architectural Indian market shops spanning `X = -22 m` to `+22 m`:
    - `X = -10.5..-4.5`: *Nagpur Kirana & General Store* (ochre stucco, striped red/cream awning, open steel rolling shutter slats, recessed doorway, hanging retail display).
    - `X = -4.5..+2.8`: *Wardha Textiles & Tailors* (teal masonry `medieval_blocks_02`, upper balcony iron railing, deeply recessed double-mullion glass windows reflecting sky, AC outdoor condenser unit, Hindi signboard *"वर्धा वस्त्र भंडार"*).
    - `X = +2.8..+9.8`: *Amarjyoti Medical & Pharmacy* (cream & sandstone facade, rolling shutter half-up, vertical illuminated medical cross blade sign, corrugated rain pipe, overhead electrical cables).
    - Flanking shops (`-20..-10.5` & `+9.8..+20`): distinct heights (2-story and 3-story), concrete parapets, rooftop water tanks (`Syntex` style), window AC units.
- **Vehicles & Street Dressing (`Class B / C`):**
  - Classic vintage Indian scooter parked cleanly on kick-stand at `x = +3.6, z = +2.75` (`street curb`).
  - Iconic black-and-yellow Nagpur auto-rickshaw parked/idling down-street at `x = -5.8, z = +3.6`.
  - Steel street lamp posts at `x = -6.2, z = +1.85` & `x = +7.2, z = +1.85`, wooden market benches, distant MIT/CC0 `city-kit` skyline blocks at `Z = -26..-38 m` for urban horizon depth.

---

## 2. Character Cast Sheet (`ensemble.js` IDs + Story Roles)

| Role | ID | Visual Identity & Costume | Acting Temperament |
| :--- | :--- | :--- | :--- |
| **Pani Puri Vendor** | `GD02` (Mohan) + custom 3D striped cotton apron w/ pocket & straps | Mature approachable Indian vendor, cloth wrap/curly dark hair, crisp moustache, collar shirt + vest + stitched apron + rubber-soled sandals | Calm, confident, clever, unfazed smirk during chaos |
| **Curious Customer** | `GD48` (Neel) | Young Nagpur regular, messy hair, round specs, casual teal hoodie & sneakers | Audience proxy — skeptical, shocked, amused, tempted |
| **Lifetime Buyer 1** | `GD46` (Asha) | Crisp corporate manager, bob hair, glasses, tailored indigo blazer suit | Decisive, signs stamp agreement cleanly, flashes VIP pass |
| **Lifetime Buyer 2** | `GD37` (Chirag) | Enthusiastic young foodie, baseball cap, blue/orange sports jersey | Over-eager, eats 18 puris, hits stomach limit, brings friends |
| **Paying Friends** | `GD06` (Ravi), `GD03` (Saira), `GD13` (Rafiq) | Distinct silhouettes (`GD06` helmet/jersey, `GD03` kurta/bun, `GD13` khaki) | Hungry companions paying normal ₹30/plate cash/UPI |
| **Witnesses / Media** | `GD01` (Ila), `GD24` (Rohan), `GD25` (Anu) | Sari kirana neighbor, street filmer w/ phone, field reporter w/ unbranded foam mic | Staggered disbelief, mobile filming, street buzz |
| **Mascot Cameo** | `Garry` (`ink2-garry.js`) | Deadpan Capybara with round gold glasses & orange crewneck | Brief side-bench reaction in CTA dilemma (`Shot J01`) |
