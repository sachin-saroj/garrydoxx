// 20_starbucks_float_bank light story: emerald coffee house interior + bright cafe plaza + golden vault float closer.
import type {Tod} from '../../engine/look/look';
import {SHOT_REAL as R} from './timeline';

export const TOD: [number, Tod][] = [
  [0, 'day'],
  [R.counter_pitch, 'workshop'],
  [R.float_concept, 'golden'],
];

export const INTERIOR = {
  shots: [
    'counter_pitch', 'chintu_loads_2k', 'vault_15k_cr', 'zero_interest_loan',
    'breakage_forgotten', 'drawer_1800cr', 'zero_coffee_served', 'float_concept', 'garry_wallet_cta',
  ],
  centre: [10, -50] as [number, number],
  pool: [1.5, 2.2, -50] as [number, number, number],
  lamp: [0.0, 3.8, -50.6] as [number, number, number],
  lampPt: [0.0, 3.6, -50.5] as [number, number, number],
  cool: [-2.8, 3.2, -49.5] as [number, number, number],
  warm: [2.6, 3.2, -50.0] as [number, number, number],
};

export const MOOD = (_f: number) => 0;
