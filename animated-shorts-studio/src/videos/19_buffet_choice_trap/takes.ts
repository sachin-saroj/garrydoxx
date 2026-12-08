// 19_buffet_choice_trap camera: 12 restaurant-engineering takes with whips, plate macro & 20-min clock push.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';

export const PROPS: Props = {
  buffetSign:   [[-20.0, 2.5, 4.1], [5.8, 3.8, 2.2]],
  carbTable:    [[-0.7, 1.0, -50.85], [2.5, 1.15, 1.2]],
  vipCorner:    [[22.2, 1.0, -50.85], [2.8, 1.25, 1.25]],
  plateBoard:   [[3.4, 1.05, -50.75], [1.65, 0.78, 0.9]],
  clockMachine: [[14.8, 1.25, -50.9], [2.1, 1.7, 0.9]],
  garryConcept: [[3.4, 0.9, -49.45], [1.45, 1.05, 0.9]],
  cashDesk:     [[3.4, 0.95, -50.1], [2.4, 1.1, 1.4]],
};

export const TAKES: Take[] = [
  // 1. Exterior Storefront Neon Sign + Hungry Walkers
  {
    name: 'buffet_ext',
    why: '0-2s wide street establishing ₹799 Unlimited Buffet storefront & hungry passersby',
    keys: [
      K(R.buffet_ext, ['youngman', 'woman', 'prop:buffetSign'], 'FS', -10, 8, 52, {push: 1.07}),
      K(T('buffet_ext', 'OWNER'), ['prop:buffetSign', 'youngman'], 'FS', 8, 12, 48, {move: 'arc', lead: 0.2, dur: 0.8, push: 1.06}),
    ],
  },
  // 2. Chintu Struts In Rubbing Stomach Boasting 2,000 Loot
  {
    name: 'chintu_enters',
    why: 'Push onto grinning Chintu strutting into buffet lobby while waiter watches slyly',
    keys: [
      K(R.chintu_enters, ['george', 'goldman'], 'FS', -8, 6, 48, {push: 1.06}),
      K(T('chintu_enters', 'DIWALA'), 'george', 'MCU', 8, 4, 42, {move: 'dolly', lead: 0.2, dur: 0.75, push: 1.08}),
    ],
  },
  // 3. 3 Physical Traps Overview
  {
    name: 'three_traps_intro',
    why: 'Wide buffet lobby revealing waiter and Chintu surrounded by stacked traps',
    keys: [
      K(R.three_traps_intro, ['george', 'goldman', 'prop:carbTable'], 'FS', 6, 8, 52, {push: 1.06}),
    ],
  },
  // 4. Trap 1 — Front Cheap-Carb Barricade (Rice, Naan, Cold Drink)
  {
    name: 'trap1_cheap_carbs',
    why: 'Angle along entrance carb counter piled with rice mound, naan rack & cold drinks',
    keys: [
      K(R.trap1_cheap_carbs, ['prop:carbTable', 'george', 'goldman'], 'FS', -10, 10, 50, {move: 'arc', lead: 0.2, dur: 0.85, push: 1.07}),
    ],
  },
  // 5. Customers Automatically Loading Cheap Carbs Upfront
  {
    name: 'people_start_carbs',
    why: 'Crowd stacking plates at the very front entrance station',
    keys: [
      K(R.people_start_carbs, ['woman', 'george', 'shopper2'], 'FS', 8, 6, 50, {push: 1.05}),
    ],
  },
  // 6. Trap 1B — Whip Right to Distant VIP Paneer & Dessert Corner
  {
    name: 'trap1_far_corner',
    why: 'Whip right to far guarded brass-roped Paneer & Gulab Jamun buffet corner',
    keys: [
      K(R.trap1_far_corner, ['prop:vipCorner', 'goldman', 'shopper'], 'FS', -8, 10, 52, {push: 1.07}),
    ],
  },
  // 7. Trap 2 — Tight Macro Plate Comparison (8-Inch Buffet vs 12-Inch Home Plate)
  {
    name: 'trap2_plate_size',
    why: 'Clean tilted macro desk shot contrasting tiny 8-inch buffet plate against 12-inch plate',
    keys: [
      K(R.trap2_plate_size, 'prop:plateBoard', 'FS', 0, 14, 40, {move: 'dolly', lead: 0.2, dur: 0.85, push: 1.08}),
    ],
  },
  // 8. Trap 2B — Multiple Walking Trips Along Hall
  {
    name: 'trap2_walk_back',
    why: 'Tracking side angle following tired Chintu carrying tiny overflowing 8-inch plate',
    keys: [
      K(R.trap2_walk_back, ['george', 'goldman'], 'FS', 12, 8, 52, {push: 1.06}),
    ],
  },
  // 9. Trap 3 — 20-Minute Mechanical Clock & Stomach-to-Brain Satiety Pipe
  {
    name: 'trap3_20min_clock',
    why: 'Frame Chintu beside large wall clock ticking 0->20 MIN while green satiety gauge rises',
    keys: [
      K(R.trap3_20min_clock, ['george', 'prop:clockMachine'], 'FS', -8, 8, 48, {move: 'arc', lead: 0.2, dur: 0.85, push: 1.07}),
    ],
  },
  // 10. Trap 3B — Brain Hits 100% FULL -> Bhukh Khatam!
  {
    name: 'trap3_full_stuffed',
    why: 'Punch onto bloated Chintu beside glowing 100% FULL satiety bulb',
    keys: [
      K(R.trap3_full_stuffed, ['george', 'prop:clockMachine'], 'FS', 8, 6, 48, {push: 1.08}),
    ],
  },
  // 11. Named Concept Reveal — BUFFET CHOICE ARCHITECTURE
  {
    name: 'concept_reveal',
    why: 'Deadpan Owner Garry steps center with BUFFET CHOICE ARCHITECTURE board',
    keys: [
      K(R.concept_reveal, ['prop:garryConcept', 'george'], 'FS', -6, 6, 48, {push: 1.08}),
    ],
  },
  // 12. Golden Sunset Finale — Brass Cash Register (`+₹599 PROFIT`) + Poll Podiums (`STARTER` vs `MAIN COURSE`)
  {
    name: 'garry_profit_cta',
    why: 'Warm close showing Garry counting ₹599 net profit beside binary Starter vs Main Course poll',
    keys: [
      K(R.garry_profit_cta, ['prop:cashDesk', 'george', 'goldman'], 'FS', 4, 7, 52, {push: 1.06}),
      K(T('garry_profit_cta', 'STARTER'), ['prop:garryConcept', 'george', 'goldman'], 'FS', -4, 5, 50, {move: 'dolly', lead: 0.2, dur: 0.9, push: 1.05}),
    ],
  },
];

export const WHIPS: Whip[] = [
  {t: R.chintu_enters, s: 1},
  {t: R.trap1_far_corner, s: 1},
  {t: R.trap2_plate_size, s: -1},
];

export const KICKS: Kick[] = [
  {t: T('chintu_enters', 'DIWALA'), a: 0.9, z: 0.025},
  {t: R.trap1_cheap_carbs, a: 0.85, z: 0.022},
  {t: R.trap3_full_stuffed + 0.25, a: 1.15, z: 0.028},
  {t: R.concept_reveal + 0.35, a: 1.05, z: 0.025},
];

export const FLASHES: Flash[] = [
  {t: R.trap3_full_stuffed + 0.1, a: 0.28},
  {t: R.concept_reveal + 0.25, a: 0.25},
];
