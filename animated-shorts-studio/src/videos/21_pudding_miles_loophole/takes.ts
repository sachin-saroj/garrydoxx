// 21_pudding_miles_loophole camera: 11 dynamic takes following words with low/high angles, whips, kicks & loop finish.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';

export const PROPS: Props = {
  checkoutBelt:  [[0.0, 1.05, -50.85], [2.4, 1.35, 1.15]],
  ceoDesk:       [[-12.0, 1.15, -50.85], [2.2, 1.25, 1.1]],
  promoKiosk:    [[14.0, 1.35, -50.85], [2.6, 1.65, 1.15]],
  clearanceRack: [[28.0, 1.35, -50.25], [2.0, 1.45, 0.65]],
  cleanoutZone:  [[42.0, 1.15, -50.65], [2.8, 1.35, 1.25]],
  panicDesk:     [[58.0, 1.05, -50.75], [2.2, 1.25, 1.15]],
  jetCabin:      [[76.0, 1.1, -50.0], [2.6, 1.35, 1.4]],
  charityPorch:  [[102.0, 1.35, 2.5], [3.8, 1.85, 1.8]],
};

export const TAKES: Take[] = [
  // 1. 0.00-2.40s: Tight DOPAMINE HOOK push onto 12,000 Pudding Mountain + Checkout
  {
    name: 'hook_pudding_mountain',
    why: '0-2.4s instant shock MCU/FS onto David behind towering pudding pyramid + shocked Cashier',
    keys: [
      K(R.hook_pudding_mountain, ['george', 'woman', 'prop:checkoutBelt'], 'FS', -8, 6, 46, {push: 1.11}),
      K(T('hook_pudding_mountain', 'CHOCOLATE'), ['prop:checkoutBelt', 'george', 'woman'], 'FS', 6, 8, 46, {move: 'arc', lead: 0.15, dur: 0.65, push: 1.07}),
    ],
  },
  // 2. 2.40-4.98s: WHIP to Golden First-Class Jet Cabin ("aur agle hi mahine... FREE First-Class!")
  {
    name: 'hook_first_class',
    why: 'High-contrast whip tease straight to First-Class reclining cabin window with clouds drifting',
    keys: [
      K(R.hook_first_class, ['george', 'prop:jetCabin'], 'FS', -10, 5, 48, {push: 1.09}),
    ],
  },
  // 3. 4.98-7.34s: Brand Exec Slumped Crying ("Kahani suno, company wale aaj bhi rote honge!")
  {
    name: 'brand_cry',
    why: 'Tight push onto crying CEO slumped behind dropping loss chart',
    keys: [
      K(R.brand_cry, ['boss', 'prop:ceoDesk'], 'FS', 8, 7, 46, {push: 1.09}),
    ],
  },
  // 4. 7.34-14.22s: 1999 Food Promo Display & Soup Buyers
  {
    name: 'promo_offer',
    why: 'Push in on 1999 10 CUPS = 1,000 MILES banner as casual shoppers grab a few soup cans',
    keys: [
      K(R.promo_offer, ['prop:promoKiosk', 'woman', 'shopper2'], 'FS', -8, 8, 52, {push: 1.06}),
      K(T('promo_offer', '1,000'), ['prop:promoKiosk', 'woman'], 'FS', 6, 7, 48, {move: 'dolly', lead: 0.2, dur: 0.75, push: 1.07}),
    ],
  },
  // 5. 14.22-19.72s: David Spots ₹20 Clearance Pudding Shelf
  {
    name: 'david_sale',
    why: 'Track David spotting the glowing red ₹20 clearance price tag on pudding shelf',
    keys: [
      K(R.david_sale, ['george', 'prop:clearanceRack'], 'FS', -10, 6, 48, {push: 1.07}),
      K(T('david_sale', '₹20'), ['prop:clearanceRack', 'george'], 'FS', 8, 7, 46, {move: 'arc', lead: 0.2, dur: 0.75, push: 1.08}),
    ],
  },
  // 6. 19.72-22.84s: Lightbulb Eureka! ("Dimaag ki ghanti baji — ₹200 -> 1,000 flight miles?!")
  {
    name: 'calculator_spark',
    why: 'Snap push onto glowing lightbulb above David + math board ₹200 -> 1,000 MILES',
    keys: [
      K(R.calculator_spark, ['george', 'prop:clearanceRack'], 'FS', -4, 4, 44, {push: 1.12}),
    ],
  },
  // 7. 22.84-29.30s: Dramatic Low Angle (`el: -4`) Store Shelves Wipeout + Frantic Scanner
  {
    name: 'store_cleanout',
    why: 'Dynamic low-angle cleanout shot of 3 overflowing carts racing past empty shelves to stunned cashier',
    keys: [
      K(R.store_cleanout, ['george', 'goldman', 'prop:cleanoutZone'], 'FS', -12, -4, 52, {push: 1.06}),
      K(T('store_cleanout', '12,150'), ['prop:cleanoutZone', 'george', 'goldman'], 'FS', 10, -2, 48, {move: 'dolly', lead: 0.2, dur: 0.85, push: 1.08}),
    ],
  },
  // 8. 29.30-33.66s: High Angle (`el: 12`, safe under 5.4m ceiling) Sticker Panic Desk
  {
    name: 'sticker_panic',
    why: 'High angle looking down on David buried under pudding boxes beside ticking deadline clock & scissors',
    keys: [
      K(R.sticker_panic, ['george', 'prop:panicDesk'], 'FS', -6, 12, 46, {move: 'dolly', lead: 0.2, dur: 0.7, push: 1.09}),
    ],
  },
  // 9. 33.66-40.24s: Bright Sunny Outdoor Charity Porch — Volunteers Cutting Stickers Fast!
  {
    name: 'charity_stroke',
    why: 'Crisp sunlit wide-to-medium dolly across David handing crates to cheering Charity team',
    keys: [
      K(R.charity_stroke, ['george', 'woman', 'youngman', 'shopper'], 'FS', -6, 6, 46, {push: 1.08}),
      K(T('charity_stroke', 'maze'), ['george', 'woman', 'youngman', 'shopper'], 'FS', 6, 7, 45, {move: 'arc', lead: 0.2, dur: 0.75, push: 1.08}),
    ],
  },
  // 10. 40.24-44.74s: Golden Jackpot Return — 12.5 Lakh Free Miles + Tax Savings!
  {
    name: 'miles_jackpot',
    why: 'Golden punch onto relaxing David raising juice beside 12.5 LAKH MILES & TAX SAVED board',
    keys: [
      K(R.miles_jackpot, ['george', 'prop:jetCabin'], 'FS', 8, 5, 48, {push: 1.10}),
    ],
  },
  // 11. 44.74-48.06s: Brand Head-Slam Loop Closer — bridges seamlessly into Frame 0
  {
    name: 'brand_loop_closer',
    why: 'Push on weeping CEO Garry holding LOOPHOLE HACK plaque before rapid whip back to Frame 0',
    keys: [
      K(R.brand_loop_closer, ['boss', 'prop:ceoDesk'], 'FS', -6, 6, 46, {push: 1.08}),
    ],
  },
];

export const WHIPS: Whip[] = [
  {t: R.hook_first_class, s: 1},
  {t: R.brand_cry, s: -1},
  {t: R.charity_stroke, s: 1},
  {t: R.miles_jackpot, s: -1},
];

export const KICKS: Kick[] = [
  {t: 0.58, a: 1.1, z: 0.028},                                // 12,000 pudding smash
  {t: T('hook_first_class', 'FIRST-CLASS'), a: 0.9, z: 0.022},
  {t: R.calculator_spark + 0.2, a: 1.15, z: 0.028},           // Dimaag ki GHANTI!
  {t: T('store_cleanout', '12,150'), a: 1.0, z: 0.024},
  {t: R.miles_jackpot + 0.12, a: 1.25, z: 0.030},             // Post-twist CHARITY PARTY!
  {t: R.brand_loop_closer + 0.15, a: 0.85, z: 0.020},
];

export const FLASHES: Flash[] = [
  {t: R.calculator_spark + 0.15, a: 0.25},
  {t: R.miles_jackpot + 0.05, a: 0.35},
];
