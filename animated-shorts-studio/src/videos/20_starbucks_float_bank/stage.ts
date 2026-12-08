// 20_starbucks_float_bank staging: 10 detailed shots across Cafe Exterior, POS App Load Counter, ₹15,000 Cr Float Bank Vault, Breakage Drawer & Garry Closer.
import {TOTAL, shotAt, cl} from '../../engine/core/clock';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';

export {TOTAL, shotAt};

export type Stage = {
  people: PersonP[];
  carts: CartP[];
  extra: string[];
  cars: CarP[];
  meters: MeterP[];
  things: Things;
  clock: number;
  nStoryCars: number;
};

export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, P: PersonP[] = [];

  switch (s.name) {
    // 1. 0.00-4.42s: Emerald Coffee Shop Exterior ("Ek coffee shop ke paas 15,000 CRORE ka FREE BANK kaise aa gaya?!")
    case 'cafe_street': {
      const w = cl(lf / 90);
      P.push({
        who: 'youngman',
        p: [-22.4 + w * 2.1, 0, 5.4],
        ...seq(lf, [[0, 'walk', 'surprised'], [55, 'point', 'shock']]),
        pointUp: true,
        gaze: [-20.0, 3.8, 2.8],
      });
      P.push({
        who: 'woman',
        p: [-18.0 - w * 1.4, 0, 5.8],
        ...seq(lf, [[0, 'walk', 'neutral'], [50, 'lookSide', 'surprised']]),
        gaze: [-20.0, 3.8, 2.8],
      });
      P.push({
        who: 'shopper2',
        p: [-23.6 + w * 1.0, 0, 6.2],
        ...seq(lf, [[0, 'walk', 'neutral']]),
        gaze: [-20.0, 3.0, 2.8],
      });
      break;
    }

    // 2. 4.42-14.28s: Cafe Espresso POS Bar — Barista pitches ₹2,000 App Load for Free Bonus Points!
    case 'counter_pitch': {
      P.push({
        who: 'george',
        p: [-1.55, 0, -49.35],
        ...seq(lf, [[0, 'walk', 'happy'], [75, 'idle', 'surprised'], [140, 'think', 'happy']]),
        gaze: [1.85, 1.1, -49.55],
      });
      P.push({
        who: 'goldman',
        p: [1.85, 0, -49.55],
        ...seq(lf, [[0, 'present', 'smug'], [115, 'point', 'grin']]),
        gaze: [-1.55, 1.1, -49.35],
        talk: lf > 80,
      });
      break;
    }

    // 3. 14.28-20.62s: Chintu Excitedly Loads ₹2,000 — "Asli business coffee banne se PEHLE shuru hota hai!"
    case 'chintu_loads_2k': {
      P.push({
        who: 'george',
        p: [-0.35, 0, -49.35],
        ...seq(lf, [[0, 'cheer', 'grin'], [72, 'lookSide', 'surprised']]),
        gaze: [1.85, 1.1, -49.65],
      });
      P.push({
        who: 'goldman',
        p: [1.85, 0, -49.65],
        ...seq(lf, [[0, 'cross', 'smug'], [90, 'proud', 'grin']]),
        gaze: 'cam',
      });
      break;
    }

    // 4. 20.62-28.44s: Giant ₹15,000 Crore Bank Vault Filling From Millions of App Loads
    case 'vault_15k_cr': {
      P.push({
        who: 'woman',
        p: [11.2, 0, -49.35],
        ...seq(lf, [[0, 'present', 'happy']]),
        gaze: [14.5, 1.4, -50.9],
      });
      P.push({
        who: 'shopper',
        p: [17.5, 0, -49.35],
        ...seq(lf, [[0, 'point', 'happy']]),
        gaze: [14.5, 1.4, -50.9],
      });
      break;
    }

    // 5. 28.44-36.44s: ZERO PERCENT Interest-Free Loan to Company
    case 'zero_interest_loan': {
      P.push({
        who: 'george',
        p: [11.55, 0, -49.35],
        ...seq(lf, [[0, 'lookSide', 'shock'], [95, 'shrug', 'worried']]),
        gaze: [14.5, 1.35, -50.9],
      });
      P.push({
        who: 'goldman',
        p: [17.45, 0, -49.55],
        ...seq(lf, [[0, 'proud', 'grin'], [100, 'cross', 'smug']]),
        gaze: 'cam',
      });
      break;
    }

    // 6. 36.44-47.70s: Macro Dusty Drawer — Forgotten ₹80-₹150 & Expired Gift Cards -> BREAKAGE!
    case 'breakage_forgotten': {
      break;
    }

    // 7. 47.70-53.68s: Gold Bars Stack +₹1,800 CRORE/Year Profit From Forgotten Breakage!
    case 'drawer_1800cr': {
      P.push({
        who: 'goldman',
        p: [22.4, 0, -49.55],
        ...seq(lf, [[0, 'proud', 'grin'], [85, 'cheer', 'happy']]),
        gaze: [25.0, 1.25, -50.7],
      });
      break;
    }

    // 8. 53.68-55.94s: Empty Bone-Dry Cup Beside Cash Stack — ZERO COFFEE SERVED!
    case 'zero_coffee_served': {
      P.push({
        who: 'george',
        p: [-1.75, 0, -49.45],
        ...seq(lf, [[0, 'shrug', 'shock']]),
        gaze: [-0.2, 0.95, -50.7],
      });
      break;
    }

    // 9. 55.94-58.66s: Banker Garry Capybara Holds ZERO-INTEREST FLOAT Board Deadpan
    case 'float_concept': {
      P.push({
        who: 'george',
        p: [-1.7, 0, -49.65],
        ...seq(lf, [[0, 'slump', 'sad']]),
        gaze: [0.0, 0.9, -49.35],
      });
      break;
    }

    // 10. 58.66-67.20s: Golden Closer — Garry Deadpan Coffee Cup + Binary App Wallet Poll CTA
    case 'garry_wallet_cta': {
      P.push({
        who: 'george',
        p: [-1.7, 0, -49.65],
        ...seq(lf, [[0, 'think', 'worried'], [110, 'shrug', 'surprised']]),
        gaze: 'cam',
      });
      P.push({
        who: 'goldman',
        p: [1.85, 0, -49.65],
        ...seq(lf, [[0, 'present', 'happy'], [110, 'proud', 'grin']]),
        gaze: 'cam',
      });
      break;
    }
  }

  return {
    people: P,
    carts: [],
    extra: [],
    cars: [],
    meters: [],
    things: {},
    clock: f,
    nStoryCars: 0,
  };
}
