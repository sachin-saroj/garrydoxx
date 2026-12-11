// 22_false_urgency_timer_trap staging: 11 causal high-craft beats across Chintu's Midnight Desk, Garry/Vikram Incognito Tech Studio, False Urgency Explainer Loft, and CCPA 2023 Consumer Court.
import {TOTAL, shotAt} from '../../engine/core/clock';
import {PersonP, seq} from '../../engine/chars/rig';
import type {Look} from '../../engine/chars/charparts';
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

const CHINTU_LOOK: Partial<Look> = {
  outfit: 'hoodie',
  main: '#1f2937',
  second: '#374151',
  accent: '#ef4444',
  pants: '#111827',
  hairStyle: 'messy',
  hair: '#1b1613',
  glasses: true,
  glassesStyle: 'rect',
  eyebags: true,
  shoe: '#334155',
};

const VIKRAM_LOOK: Partial<Look> = {
  outfit: 'blazer',
  main: '#1e3a5f',
  second: '#f8fafc',
  accent: '#38bdf8',
  pants: '#0f172a',
  hairStyle: 'fade',
  hair: '#1e1b18',
  glasses: true,
  glassesStyle: 'round',
  earbuds: true,
  shoe: '#0f172a',
};

const JUDGE_LOOK: Partial<Look> = {
  outfit: 'blazer',
  main: '#1e293b',
  second: '#f8fafc',
  accent: '#f59e0b',
  pants: '#0f172a',
  hairStyle: 'part',
  hair: '#d6d3d1',
  glasses: true,
  glassesStyle: 'rect',
  lanyard: true,
  shoe: '#0f172a',
};

export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, P: PersonP[] = [];

  switch (s.name) {
    // 1. 0.00-2.56s: TIGHT HOOK — Chintu panics at blinking ONLY 1 ROOM LEFT 00:08 clock!
    case 'hook_red_timer': {
      P.push({
        who: 'george',
        variant: 'chintu_midnight',
        customLook: CHINTU_LOOK,
        p: [-0.45, 0, -49.65],
        ...seq(lf, [[0, 'panicPhone', 'worried'], [38, 'leanShock', 'shock']]),
        gaze: [0.3, 1.25, -51.1],
        talk: true,
        energy: 1.2,
      });
      break;
    }

    // 2. 2.56-5.47s: "Chintu ne kaanpte haathon se paanch hazaar UPI thok diye!"
    case 'chintu_upi_pay': {
      P.push({
        who: 'george',
        variant: 'chintu_midnight',
        customLook: CHINTU_LOOK,
        p: [-0.45, 0, -49.65],
        ...seq(lf, [[0, 'panicPhone', 'worried'], [48, 'typeLaptop', 'shock']]),
        gaze: [0.3, 1.15, -51.1],
        talk: true,
        energy: 1.15,
      });
      break;
    }

    // 3. 5.47-8.59s: "Par Garry ne bagal mein same link incognito pe kholi"
    case 'garry_incognito_open': {
      P.push({
        who: 'teen',
        variant: 'vikram_analyst',
        customLook: VIKRAM_LOOK,
        p: [21.0, 0, -49.65],
        ...seq(lf, [[0, 'typeLaptop', 'grin'], [52, 'present', 'wink']]),
        gaze: [22.2, 1.15, -51.1],
        talk: true,
      });
      break;
    }

    // 4. 8.59-10.89s: "wahi zero timer wapas paanch minute pe chalu!"
    case 'timer_resets_five_min': {
      P.push({
        who: 'teen',
        variant: 'vikram_analyst',
        customLook: VIKRAM_LOOK,
        p: [20.95, 0, -49.65],
        ...seq(lf, [[0, 'point', 'grin'], [34, 'holdDrink', 'smug']]),
        gaze: 'cam',
        talk: true,
      });
      P.push({
        who: 'george',
        variant: 'chintu_midnight',
        customLook: CHINTU_LOOK,
        p: [23.35, 0, -49.65],
        ...seq(lf, [[0, 'leanShock', 'shock']]),
        gaze: [22.0, 1.35, -51.1],
      });
      break;
    }

    // 5. 10.89-13.67s: "Aur Only One Left achanak nau rooms ban gaya!"
    case 'one_to_nine_rooms': {
      P.push({
        who: 'teen',
        variant: 'vikram_analyst',
        customLook: VIKRAM_LOOK,
        p: [20.95, 0, -49.65],
        ...seq(lf, [[0, 'eureka', 'grin'], [40, 'present', 'grin']]),
        gaze: 'cam',
        talk: true,
      });
      P.push({
        who: 'george',
        variant: 'chintu_midnight',
        customLook: CHINTU_LOOK,
        p: [23.35, 0, -49.65],
        ...seq(lf, [[0, 'facepalm', 'shock']]),
        gaze: [22.0, 1.35, -51.1],
      });
      break;
    }

    // 6. 13.67-16.02s: Named Concept Board Reveal — "Ise kehte hain False Urgency."
    case 'false_urgency_board': {
      P.push({
        who: 'teen',
        variant: 'vikram_analyst',
        customLook: VIKRAM_LOOK,
        p: [42.85, 0, -49.65],
        ...seq(lf, [[0, 'present', 'grin'], [35, 'point', 'angry']]),
        gaze: 'cam',
        talk: true,
      });
      break;
    }

    // 7. 16.02-20.25s: "Laal ghadi dekh ke dimaag price compare karna band kar deta hai."
    case 'brain_hijack_scam': {
      P.push({
        who: 'george',
        variant: 'chintu_midnight',
        customLook: CHINTU_LOOK,
        p: [42.85, 0, -49.65],
        ...seq(lf, [[0, 'facepalm', 'shock'], [60, 'leanShock', 'worried']]),
        gaze: 'cam',
        talk: true,
      });
      P.push({
        who: 'teen',
        variant: 'vikram_analyst',
        customLook: VIKRAM_LOOK,
        p: [45.25, 0, -49.65],
        ...seq(lf, [[0, 'lookSide', 'angry'], [55, 'talk', 'smirk']]),
        gaze: [42.85, 1.15, -49.65],
      });
      break;
    }

    // 8. 20.25-23.49s: Post-Twist Drop — "Aur bada shock? 2023 se India mein aise timers illegal hain!"
    case 'ccpa_illegal_shock': {
      P.push({
        who: 'judge',
        variant: 'ccpa_judge',
        customLook: JUDGE_LOOK,
        p: [64.75, 0, -49.65],
        ...seq(lf, [[0, 'point', 'angry'], [28, 'flex', 'angry'], [58, 'present', 'smug']]),
        gaze: 'cam',
        talk: true,
        energy: 1.2,
      });
      break;
    }

    // 9. 23.49-27.45s: 2-Step Checklist — "Agali baar Pay dabane se pehle incognito kholo, page reload maaro."
    case 'incognito_reload_rule': {
      P.push({
        who: 'teen',
        variant: 'vikram_analyst',
        customLook: VIKRAM_LOOK,
        p: [42.85, 0, -49.65],
        ...seq(lf, [[0, 'typeLaptop', 'grin'], [55, 'proud', 'grin']]),
        gaze: 'cam',
        talk: true,
      });
      break;
    }

    // 10. 27.45-30.13s: Mousetrap Snap — "Agar clock phir zero se chale toh deal nahi, trap hai!"
    case 'trap_mousetrap': {
      P.push({
        who: 'george',
        variant: 'chintu_midnight',
        customLook: CHINTU_LOOK,
        p: [42.85, 0, -49.65],
        ...seq(lf, [[0, 'point', 'worried'], [42, 'leanShock', 'shock']]),
        gaze: [44.2, 1.05, -51.1],
        talk: true,
        energy: 1.25,
      });
      break;
    }

    // 11. 30.13-33.53s: Infinite Loop Closer — "Hack save karo, aur us dost ko bhejo jo roz chillata hai -> Sirf ek room!"
    case 'loop_closer': {
      P.push({
        who: 'george',
        variant: 'chintu_midnight',
        customLook: CHINTU_LOOK,
        p: [-0.45, 0, -49.65],
        ...seq(lf, [[0, 'panicPhone', 'worried']]),
        gaze: [0.3, 1.25, -51.1],
        talk: true,
        energy: 1.25,
      });
      P.push({
        who: 'teen',
        variant: 'vikram_analyst',
        customLook: VIKRAM_LOOK,
        p: [-2.15, 0, -49.65],
        ...seq(lf, [[0, 'point', 'happy'], [45, 'wink', 'grin']]),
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
