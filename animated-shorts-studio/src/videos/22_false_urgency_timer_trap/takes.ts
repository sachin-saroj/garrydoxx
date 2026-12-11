// 22_false_urgency_timer_trap camera: 11 tight cinematic takes (MS/CU 45-60% height, whip pans, low/high angles, twist impact & infinite loop).
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';

export const PROPS: Props = {
  panicDesk:       [[0.1, 1.18, -50.95], [1.75, 1.35, 0.9]],
  incognitoDesk:   [[21.95, 1.2, -50.95], [1.95, 1.4, 0.9]],
  explainerBoard:  [[44.1, 1.25, -51.35], [2.1, 1.45, 0.95]],
  ccpaPodium:      [[65.85, 1.22, -50.95], [1.85, 1.4, 0.9]],
};

export const TAKES: Take[] = [
  // 1. 0.00-2.56s: Tight MCU Hook push onto Chintu + red blinking 00:08 ONLY 1 ROOM LEFT clock
  {
    name: 'hook_red_timer',
    why: '0-2.5s tight urgent MS/CU framing Chintu & glowing 00:08 clock for immediate Stayed-to-Watch hold',
    keys: [
      K(R.hook_red_timer, ['george', 'prop:panicDesk'], 'MS', -7, 4, 36, {push: 1.12}),
      K(T('hook_red_timer', 'timer'), ['prop:panicDesk', 'george'], 'MS', 5, 5, 36, {move: 'arc', lead: 0.12, dur: 0.55, push: 1.09}),
    ],
  },
  // 2. 2.56-5.47s: "Chintu ne kaanpte haathon se paanch hazaar UPI thok diye!"
  {
    name: 'chintu_upi_pay',
    why: 'Low hero push onto UPI ₹5,000 payment confirmation + disapproving Garry beside desk',
    keys: [
      K(R.chintu_upi_pay, ['george', 'prop:panicDesk'], 'MS', 7, -3, 37, {push: 1.10}),
    ],
  },
  // 3. 5.47-8.59s: Whip to Zone 2 Bright Incognito Desk ("Par Garry ne bagal mein same link incognito pe kholi")
  {
    name: 'garry_incognito_open',
    why: 'Whip into sleek daylight tech studio with Vikram opening incognito tab + Garry peeking',
    keys: [
      K(R.garry_incognito_open, ['teen', 'prop:incognitoDesk'], 'MS', -8, 5, 37, {push: 1.08}),
      K(T('garry_incognito_open', 'incognito'), ['prop:incognitoDesk', 'teen'], 'MS', 5, 5, 36, {move: 'dolly', lead: 0.15, dur: 0.65, push: 1.08}),
    ],
  },
  // 4. 8.59-10.89s: "wahi zero timer wapas paanch minute pe chalu!"
  {
    name: 'timer_resets_five_min',
    why: 'Split reveal as 00:00 timer resets to 05:00 while Chintu drops jaw beside desk',
    keys: [
      K(R.timer_resets_five_min, ['prop:incognitoDesk', 'teen', 'george'], 'MS', -4, 5, 40, {push: 1.09}),
    ],
  },
  // 5. 10.89-13.67s: "Aur Only One Left achanak nau rooms ban gaya!"
  {
    name: 'one_to_nine_rooms',
    why: 'Punch on dynamic 1 -> 9 ROOMS AVAILABLE matrix flip behind shocked Chintu',
    keys: [
      K(R.one_to_nine_rooms, ['prop:incognitoDesk', 'teen', 'george'], 'MS', 7, 4, 40, {push: 1.11}),
    ],
  },
  // 6. 13.67-16.02s: Named Concept Board Reveal — "Ise kehte hain False Urgency."
  {
    name: 'false_urgency_board',
    why: 'Crisp studio punch onto bold FALSE URGENCY concept board + Garry explainer stance',
    keys: [
      K(R.false_urgency_board, ['teen', 'prop:explainerBoard'], 'MS', -6, 4, 37, {push: 1.10}),
    ],
  },
  // 7. 16.02-20.25s: "Laal ghadi dekh ke dimaag price compare karna band kar deta hai."
  {
    name: 'brain_hijack_scam',
    why: 'Dynamic arc showing frozen brain gears + red timer override next to Chintu facepalm',
    keys: [
      K(R.brain_hijack_scam, ['george', 'prop:explainerBoard', 'teen'], 'MS', -6, 5, 40, {push: 1.07}),
      K(T('brain_hijack_scam', 'compare'), ['prop:explainerBoard', 'george', 'teen'], 'MS', 7, 6, 39, {move: 'arc', lead: 0.15, dur: 0.7, push: 1.08}),
    ],
  },
  // 8. 20.25-23.49s: Post-Twist Drop — "Aur bada shock? 2023 se India mein aise timers illegal hain!"
  {
    name: 'ccpa_illegal_shock',
    why: 'High-impact legal reveal at CCPA 2023 podium as gavel smashes fake red timer',
    keys: [
      K(R.ccpa_illegal_shock, ['judge', 'prop:ccpaPodium'], 'MS', -5, 4, 37, {push: 1.12}),
      K(T('ccpa_illegal_shock', 'illegal'), ['prop:ccpaPodium', 'judge'], 'MS', 6, 5, 36, {move: 'dolly', lead: 0.12, dur: 0.5, push: 1.10}),
    ],
  },
  // 9. 23.49-27.45s: Saveable 2-Step Checklist — "Agali baar Pay dabane se pehle incognito kholo, page reload maaro."
  {
    name: 'incognito_reload_rule',
    why: 'Clean save-friendly shot framing 2-Step Incognito + Reload checklist & Vikram demonstration',
    keys: [
      K(R.incognito_reload_rule, ['teen', 'prop:explainerBoard'], 'MS', -5, 5, 37, {push: 1.07}),
      K(T('incognito_reload_rule', 'reload'), ['prop:explainerBoard', 'teen'], 'MS', 5, 5, 36, {move: 'dolly', lead: 0.15, dur: 0.65, push: 1.08}),
    ],
  },
  // 10. 27.45-30.13s: "Agar clock phir zero se chale toh deal nahi, trap hai!"
  {
    name: 'trap_mousetrap',
    why: 'Sharp close push as giant glowing DEAL mousetrap snaps shut beside startled Chintu',
    keys: [
      K(R.trap_mousetrap, ['george', 'prop:explainerBoard'], 'MS', -7, 6, 38, {push: 1.11}),
    ],
  },
  // 11. 30.13-33.53s: Infinite Loop Closer — bridges seamlessly into Frame 0 Chintu phone panic
  {
    name: 'loop_closer',
    why: 'Snap back to Chintu Midnight Panic Desk mirroring Frame 0 composition for >=100% loop bridge',
    keys: [
      K(R.loop_closer, ['george', 'prop:panicDesk', 'teen'], 'MS', -7, 4, 39, {push: 1.10}),
    ],
  },
];

export const WHIPS: Whip[] = [
  {t: R.garry_incognito_open, s: 1},
  {t: R.false_urgency_board, s: -1},
  {t: R.ccpa_illegal_shock, s: 1},
  {t: R.incognito_reload_rule, s: -1},
  {t: R.loop_closer, s: 1},
];

export const KICKS: Kick[] = [
  {t: 0.34, a: 1.05, z: 0.024},
  {t: T('chintu_upi_pay', 'UPI'), a: 1.15, z: 0.026},
  {t: T('timer_resets_five_min', 'wapas'), a: 1.05, z: 0.024},
  {t: T('one_to_nine_rooms', 'nau'), a: 1.2, z: 0.028},
  {t: T('false_urgency_board', 'False'), a: 1.05, z: 0.022},
  {t: T('ccpa_illegal_shock', '2023'), a: 1.35, z: 0.032},
  {t: T('trap_mousetrap', 'trap'), a: 1.25, z: 0.028},
];

export const FLASHES: Flash[] = [
  {t: T('one_to_nine_rooms', 'nau'), a: 0.22},
  {t: T('ccpa_illegal_shock', '2023'), a: 0.36},
];
