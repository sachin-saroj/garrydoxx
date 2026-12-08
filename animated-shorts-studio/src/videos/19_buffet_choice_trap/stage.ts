// 19_buffet_choice_trap staging: 12 detailed causal shots across Neon Storefront, Carb Trap, VIP Corner, Plate Physics & 20-Min Satiety Clock.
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
    // 1. 0.00-6.58s: City Restaurant Plaza (`₹799 UNLIMITED BUFFET`) — passersby & hungry Chintu approaching entrance
    case 'buffet_ext': {
      const w = cl(lf / 110);
      P.push({
        who: 'youngman',
        p: [-22.4 + w * 2.0, 0, 5.4],
        ...seq(lf, [[0, 'walk', 'happy'], [75, 'point', 'surprised']]),
        pointUp: true,
        gaze: [-20.0, 3.6, 2.8],
      });
      P.push({
        who: 'woman',
        p: [-17.8 - w * 1.4, 0, 5.8],
        ...seq(lf, [[0, 'walk', 'neutral'], [65, 'lookSide', 'surprised']]),
        gaze: [-20.0, 3.6, 2.8],
      });
      P.push({
        who: 'shopper',
        p: [-23.6 + w * 1.1, 0, 6.2],
        ...seq(lf, [[0, 'walk', 'neutral'], [80, 'idle', 'happy']]),
        gaze: [-20.0, 3.2, 2.8],
      });
      break;
    }

    // 2. 6.58-14.00s: Chintu struts inside rubbing belly ("2,000 ka paneer aur mithai khaa ke diwala nikaal dunga!")
    case 'chintu_enters': {
      const w = cl(lf / 55);
      P.push({
        who: 'george',
        p: [-2.6 + w * 1.3, 0, -49.25],
        ...seq(lf, [[0, 'walk', 'grin'], [56, 'present', 'proud'], [125, 'cheer', 'grin']]),
        gaze: 'cam',
        talk: lf > 56,
      });
      P.push({
        who: 'goldman',
        p: [0.95, 0, -50.25],
        ...seq(lf, [[0, 'idle', 'smug'], [90, 'cross', 'smug']]),
        gaze: [-1.3, 1.1, -49.25],
      });
      break;
    }

    // 3. 14.00-17.92s: Wide Interior Overview ("Par owner ne andar TEEN physical traps bicha rakhe hain!")
    case 'three_traps_intro': {
      P.push({
        who: 'george',
        p: [-1.75, 0, -49.4],
        ...seq(lf, [[0, 'lookSide', 'surprised'], [55, 'think', 'worried']]),
        gaze: [-0.7, 1.0, -50.85],
      });
      P.push({
        who: 'goldman',
        p: [1.35, 0, -49.75],
        ...seq(lf, [[0, 'cross', 'smug'], [45, 'present', 'proud']]),
        gaze: 'cam',
      });
      break;
    }

    // 4. 17.92-25.14s: Trap #1 Front Barricade (Rice, Naan, Cold Drink stacked right inside door)
    case 'trap1_cheap_carbs': {
      P.push({
        who: 'george',
        p: [-2.55, 0, -49.65],
        ...seq(lf, [[0, 'point', 'happy'], [95, 'present', 'grin']]),
        gaze: [-0.7, 1.0, -50.85],
      });
      P.push({
        who: 'goldman',
        p: [1.35, 0, -49.85],
        ...seq(lf, [[0, 'present', 'smug']]),
        gaze: [-0.7, 1.0, -50.85],
      });
      break;
    }

    // 5. 25.14-27.10s: Diners automatically piling heavy cheap carbs right at entrance
    case 'people_start_carbs': {
      P.push({
        who: 'woman',
        p: [-2.45, 0, -49.65],
        ...seq(lf, [[0, 'present', 'happy']]),
        gaze: [-0.7, 0.9, -50.85],
      });
      P.push({
        who: 'george',
        p: [-0.65, 0, -49.4],
        ...seq(lf, [[0, 'cheer', 'grin']]),
        gaze: [-0.7, 0.95, -50.85],
      });
      P.push({
        who: 'shopper2',
        p: [1.25, 0, -49.65],
        ...seq(lf, [[0, 'idle', 'happy']]),
        gaze: [-0.7, 0.9, -50.85],
      });
      break;
    }

    // 6. 27.10-31.74s: Far VIP Gold Corner ("Paneer aur Desserts bilkul aakhri corner mein chhupe hote hain!")
    case 'trap1_far_corner': {
      P.push({
        who: 'goldman',
        p: [19.45, 0, -49.85],
        ...seq(lf, [[0, 'cross', 'smug'], [65, 'present', 'proud']]),
        gaze: [22.2, 1.0, -50.85],
      });
      P.push({
        who: 'shopper',
        p: [24.65, 0, -49.85],
        ...seq(lf, [[0, 'lookSide', 'surprised']]),
        gaze: [22.2, 1.0, -50.85],
      });
      break;
    }

    // 7. 31.74-37.88s: Trap #2 Macro Plate Size Physics (8-inch Buffet Plate vs 12-inch Home Plate) — pure tabletop focus!
    case 'trap2_plate_size': {
      break;
    }

    // 8. 37.88-41.82s: Side corridor walk carrying overflowing small 8" plate across multiple trips
    case 'trap2_walk_back': {
      const sp = cl(lf / 98);
      P.push({
        who: 'george',
        p: [5.8 + sp * 4.2, 0, -49.2],
        ...seq(lf, [[0, 'walk', 'worried'], [52, 'walk', 'tired']]),
        gaze: [12.5, 1.0, -49.2],
      });
      P.push({
        who: 'goldman',
        p: [11.4, 0, -50.1],
        ...seq(lf, [[0, 'cross', 'smug']]),
        gaze: [7.8 + sp * 2.5, 1.0, -49.2],
      });
      break;
    }

    // 9. 41.82-48.52s: Trap #3 Mechanical Wall Clock 0->20 MIN & Green Satiety Signal Climbing Belly -> Brain!
    case 'trap3_20min_clock': {
      P.push({
        who: 'george',
        p: [12.75, 0, -49.55],
        ...seq(lf, [[0, 'walk', 'worried'], [85, 'lookSide', 'shock']]),
        gaze: [14.8, 1.35, -50.9],
      });
      break;
    }

    // 10. 48.52-52.68s: 20 Minutes Complete — Satiety 100% FULL -> Chintu Slumps Defeated!
    case 'trap3_full_stuffed': {
      P.push({
        who: 'george',
        p: [12.85, 0, -49.5],
        ...seq(lf, [[0, 'slump', 'sad'], [65, 'tired', 'sad']]),
        gaze: 'cam',
      });
      break;
    }

    // 11. 52.68-56.52s: Garry Steps Forward Deadpan Holding BUFFET CHOICE ARCHITECTURE Plaque!
    case 'concept_reveal': {
      P.push({
        who: 'george',
        p: [1.85, 0, -49.75],
        ...seq(lf, [[0, 'slump', 'sad']]),
        gaze: [3.4, 0.9, -49.45],
      });
      break;
    }

    // 12. 56.52-66.50s: Cash Register Pop (`+₹599 PROFIT`) + Poll Podiums (`1. STARTER` vs `2. MAIN COURSE`)
    case 'garry_profit_cta': {
      P.push({
        who: 'george',
        p: [1.75, 0, -49.85],
        ...seq(lf, [[0, 'slump', 'sad'], [120, 'shrug', 'worried']]),
        gaze: 'cam',
      });
      P.push({
        who: 'goldman',
        p: [5.05, 0, -49.85],
        ...seq(lf, [[0, 'present', 'happy'], [130, 'proud', 'grin']]),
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
