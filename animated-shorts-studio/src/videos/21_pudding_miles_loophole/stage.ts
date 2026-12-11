// 21_pudding_miles_loophole staging: 11 causal high-craft beats across Grocery Checkout, 1999 Promo, Clearance Shelf, Cleanout Montage, Panic Desk, Charity Porch & First-Class Cabin.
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
    // 1. 0.00-2.40s: Tight DOPAMINE HOOK — David beams behind towering 12,000 pudding mountain on checkout belt!
    case 'hook_pudding_mountain': {
      P.push({
        who: 'george',
        p: [-1.85, 0, -48.95],
        ...seq(lf, [[0, 'proud', 'grin'], [28, 'cheer', 'grin']]),
        gaze: 'cam',
        talk: true,
      });
      P.push({
        who: 'woman',
        p: [2.15, 0, -49.1],
        ...seq(lf, [[0, 'lookSide', 'shock'], [32, 'slump', 'worried']]),
        gaze: [0.0, 1.2, -50.8],
      });
      break;
    }

    // 2. 2.40-4.98s: WHIP TO FIRST-CLASS SKY CABIN TEASER — "poori duniya FREE First-Class mein ghoom li!"
    case 'hook_first_class': {
      P.push({
        who: 'george',
        p: [76.0, 0, -49.25],
        sit: true,
        ...seq(lf, [[0, 'cheer', 'grin'], [38, 'wink', 'grin']]),
        gaze: 'cam',
        talk: true,
      });
      break;
    }

    // 3. 4.98-7.34s: Brand Exec Crying — "Kahani suno, company wale aaj bhi rote honge!"
    case 'brand_cry': {
      P.push({
        who: 'boss',
        p: [-13.7, 0, -49.0],
        ...seq(lf, [[0, 'slump', 'sad'], [34, 'tired', 'worried']]),
        sweat: true,
        gaze: 'cam',
      });
      break;
    }

    // 4. 7.34-14.22s: 1999 Promo Arch — "10 dabbe khareedo, 1,000 miles pao... log 2-4 soup lenge bas!"
    case 'promo_offer': {
      const w = cl(lf / 90);
      P.push({
        who: 'woman',
        p: [12.1 + w * 0.4, 0, -49.0],
        ...seq(lf, [[0, 'walk', 'happy'], [55, 'point', 'happy']]),
        pointUp: true,
        gaze: [14.0, 2.2, -50.8],
      });
      P.push({
        who: 'shopper2',
        p: [15.9 - w * 0.4, 0, -49.0],
        ...seq(lf, [[0, 'walk', 'neutral'], [80, 'idle', 'happy']]),
        basket: true,
        gaze: [14.0, 1.3, -50.8],
      });
      break;
    }

    // 5. 14.22-19.72s: David Finds ₹20 Clearance Pudding — "Par unka paala pada David Phillips se!"
    case 'david_sale': {
      const walkX = cl(lf / 48);
      P.push({
        who: 'george',
        p: [25.1 + walkX * 1.3, 0, -48.95],
        ...seq(lf, [[0, 'walk', 'neutral'], [50, 'lookSide', 'surprised'], [95, 'point', 'grin']]),
        pointUp: true,
        gaze: [28.2, 1.55, -50.8],
        talk: lf > 70,
      });
      break;
    }

    // 6. 19.72-22.84s: EUREKA! — "Dimaag ki ghanti baji: ₹200 ki pudding pe 1,000 flight miles?!"
    case 'calculator_spark': {
      P.push({
        who: 'george',
        p: [26.8, 0, -48.95],
        ...seq(lf, [[0, 'eureka', 'shock'], [32, 'cheer', 'grin']]),
        gaze: 'cam',
        talk: true,
      });
      break;
    }

    // 7. 22.84-29.30s: 10 Stores Cleanout — "Cashier dekhta reh gaya... 12,150 cups ₹2.5 lakh mein!"
    case 'store_cleanout': {
      const roll = cl(lf / 110);
      P.push({
        who: 'george',
        p: [39.3 + roll * 1.4, 0, -49.0],
        ...seq(lf, [[0, 'walk', 'grin'], [90, 'proud', 'grin']]),
        gaze: [43.5, 1.15, -49.1],
      });
      P.push({
        who: 'goldman',
        p: [44.1, 0, -49.05],
        ...seq(lf, [[0, 'lookSide', 'shock'], [80, 'shrug', 'worried']]),
        sweat: lf > 70,
        gaze: [41.5, 1.2, -50.5],
      });
      break;
    }

    // 8. 29.30-33.66s: Deadline Sticker Panic — "Akele itne stickers kaatne mein toh haath toot jaate!"
    case 'sticker_panic': {
      P.push({
        who: 'george',
        p: [58.0, 0, -48.9],
        ...seq(lf, [[0, 'tired', 'worried'], [55, 'slump', 'shock']]),
        sweat: true,
        gaze: [58.0, 0.9, -50.6],
      });
      break;
    }

    // 9. 33.66-40.24s: Charity Masterstroke (Outdoor Sunlit Hall) — Happy Volunteers Cut Stickers Fast!
    case 'charity_stroke': {
      const gift = cl(lf / 60);
      P.push({
        who: 'george',
        p: [98.2 + gift * 0.8, 0, 4.35],
        ...seq(lf, [[0, 'present', 'grin'], [55, 'cheer', 'grin']]),
        gaze: [102.0, 1.1, 3.8],
        talk: true,
      });
      P.push({
        who: 'woman',
        p: [101.6, 0, 4.25],
        ...seq(lf, [[0, 'cheer', 'happy'], [75, 'point', 'grin']]),
        gaze: [99.5, 1.1, 4.3],
      });
      P.push({
        who: 'youngman',
        p: [103.5, 0, 4.35],
        ...seq(lf, [[0, 'bounce', 'grin'], [65, 'cheer', 'happy']]),
        gaze: [101.6, 1.1, 4.25],
      });
      P.push({
        who: 'shopper',
        p: [105.4, 0, 4.5],
        ...seq(lf, [[0, 'cheer', 'happy'], [90, 'proud', 'grin']]),
        gaze: [102.0, 1.0, 3.0],
      });
      break;
    }

    // 10. 40.24-44.74s: Golden First-Class Jackpot — "12.5 LAKH FREE flight miles + tax bachat alag!"
    case 'miles_jackpot': {
      P.push({
        who: 'george',
        p: [76.0, 0, -49.25],
        sit: true,
        ...seq(lf, [[0, 'cheer', 'grin'], [65, 'wink', 'grin']]),
        gaze: 'cam',
        talk: true,
      });
      break;
    }

    // 11. 44.74-48.06s: Brand Crying Loop Closer — "Brand apna sir peet-ti reh gayi, kyunki ek chhote loophole se..."
    case 'brand_loop_closer': {
      P.push({
        who: 'boss',
        p: [-13.6, 0, -49.0],
        ...seq(lf, [[0, 'slump', 'shock'], [42, 'shrug', 'sad']]),
        sweat: true,
        gaze: 'cam',
      });
      break;
    }
  }

  return {
    people: P,
    carts: [],
    extra: s.name === 'brand_cry' || s.name === 'sticker_panic' ? ['spot'] : [],
    cars: [],
    meters: [],
    things: {},
    clock: f,
    nStoryCars: 0,
  };
}
