// 20_starbucks_float_bank camera: 10 sleek fintech-coffee-vault takes with breakage macro & banker Garry closer.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';

export const PROPS: Props = {
  cafeExt:      [[-20.0, 2.5, 4.1], [5.8, 3.8, 2.2]],
  espressoBar:  [[-0.2, 1.0, -50.85], [2.7, 1.25, 1.25]],
  posPad:       [[-0.2, 0.95, -50.6], [1.4, 0.9, 0.9]],
  bankVault:    [[14.5, 1.35, -49.85], [3.6, 2.35, 1.1]],
  breakageDesk: [[25.0, 1.15, -50.65], [2.2, 1.15, 1.15]],
  garryBanker:  [[0.0, 0.9, -49.35], [1.5, 1.05, 0.95]],
  ctaStage:     [[0.0, 0.95, -50.0], [2.8, 1.1, 1.5]],
};

export const TAKES: Take[] = [
  // 1. Cafe Plaza Exterior -> Push onto ₹15,000 Cr Free Bank Banner
  {
    name: 'cafe_street',
    why: '0-2s coffee storefront establishing the ₹15,000 Cr Free Bank hook',
    keys: [
      K(R.cafe_street, ['youngman', 'woman', 'prop:cafeExt'], 'FS', -10, 8, 52, {push: 1.07}),
      K(T('cafe_street', 'BANK'), ['prop:cafeExt', 'youngman'], 'FS', 8, 11, 48, {move: 'arc', lead: 0.2, dur: 0.8, push: 1.06}),
    ],
  },
  // 2. Barista Counter Pitch (₹400 Coffee vs Load ₹2,000)
  {
    name: 'counter_pitch',
    why: 'Espresso counter showdown as barista pitches ₹2,000 app preload for bonus stars',
    keys: [
      K(R.counter_pitch, ['george', 'goldman', 'prop:espressoBar'], 'FS', -8, 7, 50, {push: 1.06}),
      K(T('counter_pitch', 'LOAD'), ['prop:posPad', 'goldman', 'george'], 'FS', 8, 9, 50, {move: 'dolly', lead: 0.2, dur: 0.75, push: 1.06}),
    ],
  },
  // 3. Chintu Taps POS & Cash Flows Before Coffee Is Made
  {
    name: 'chintu_loads_2k',
    why: 'Hero push onto delighted Chintu tapping POS pad while barista grins knowingly',
    keys: [
      K(R.chintu_loads_2k, ['george', 'goldman', 'prop:posPad'], 'FS', -6, 6, 48, {push: 1.08}),
    ],
  },
  // 4. Whip Right to Massive ₹15,000 Crore Bank Vault
  {
    name: 'vault_15k_cr',
    why: 'Whip right to glass money pipeline filling towering emerald ₹15,000 Cr bank vault',
    keys: [
      K(R.vault_15k_cr, ['prop:bankVault', 'woman', 'shopper'], 'FS', -10, 8, 54, {push: 1.06}),
    ],
  },
  // 5. 0% Interest-Free Customer Loan Reveal
  {
    name: 'zero_interest_loan',
    why: 'Push across shocked Chintu & giant ZERO PERCENT INTEREST LOAN vault ticker',
    keys: [
      K(R.zero_interest_loan, ['prop:bankVault', 'george', 'goldman'], 'FS', 8, 7, 52, {move: 'arc', lead: 0.2, dur: 0.9, push: 1.07}),
    ],
  },
  // 6. Macro Dusty Forgotten Card & Wallet Drawer — BREAKAGE!
  {
    name: 'breakage_forgotten',
    why: 'Tight tilted macro shot onto dusty drawer sliding open with unspent gift cards & ₹80-₹150 balances',
    keys: [
      K(R.breakage_forgotten, 'prop:breakageDesk', 'FS', -6, 13, 42, {move: 'dolly', lead: 0.2, dur: 0.9, push: 1.08}),
    ],
  },
  // 7. ₹1,800 Crore Annual Breakage Profit Stack
  {
    name: 'drawer_1800cr',
    why: 'Frame towering golden profit bars +₹1,800 Cr/yr beside proud accountant',
    keys: [
      K(R.drawer_1800cr, ['prop:breakageDesk', 'goldman'], 'FS', 8, 9, 48, {push: 1.07}),
    ],
  },
  // 8. Back to Empty Coffee Saucer ("Ek boond coffee pilaye BINA!")
  {
    name: 'zero_coffee_served',
    why: 'Whip back to empty espresso cup beside crisp gold cash piles',
    keys: [
      K(R.zero_coffee_served, ['prop:espressoBar', 'george'], 'FS', -8, 10, 48, {push: 1.08}),
    ],
  },
  // 9. Named Concept Reveal — ZERO-INTEREST FLOAT
  {
    name: 'float_concept',
    why: 'Banker Garry steps center holding ZERO-INTEREST FLOAT plaque deadpan',
    keys: [
      K(R.float_concept, ['prop:garryBanker', 'george'], 'FS', -6, 6, 48, {push: 1.08}),
    ],
  },
  // 10. Golden Coffee-Bank Closer + App Wallet Poll CTA
  {
    name: 'garry_wallet_cta',
    why: 'Warm golden close with Garry sipping deadpan beside binary ₹50-₹200 wallet poll podiums',
    keys: [
      K(R.garry_wallet_cta, ['prop:ctaStage', 'george', 'goldman'], 'FS', 4, 7, 52, {push: 1.06}),
      K(T('garry_wallet_cta', 'COMMENT'), ['prop:garryBanker', 'george', 'goldman'], 'FS', -4, 5, 50, {move: 'dolly', lead: 0.2, dur: 0.9, push: 1.05}),
    ],
  },
];

export const WHIPS: Whip[] = [
  {t: R.counter_pitch, s: 1},
  {t: R.vault_15k_cr, s: 1},
  {t: R.zero_coffee_served, s: -1},
];

export const KICKS: Kick[] = [
  {t: T('cafe_street', 'BANK'), a: 0.85, z: 0.022},
  {t: R.vault_15k_cr + 0.3, a: 1.15, z: 0.028},
  {t: R.drawer_1800cr + 0.25, a: 1.0, z: 0.024},
  {t: R.float_concept + 0.3, a: 1.05, z: 0.025},
];

export const FLASHES: Flash[] = [
  {t: R.vault_15k_cr + 0.1, a: 0.30},
  {t: R.float_concept + 0.2, a: 0.25},
];
