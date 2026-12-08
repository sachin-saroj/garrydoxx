// 19_buffet_choice_trap light story: warm golden restaurant interior + cozy neon exterior + golden profit payoff.
import type {Tod} from '../../engine/look/look';
import {SHOT_REAL as R} from './timeline';

export const TOD: [number, Tod][] = [
  [0, 'day'],
  [R.chintu_enters, 'workshop'],
  [R.garry_profit_cta, 'golden'],
];

export const INTERIOR = {
  shots: [
    'chintu_enters', 'three_traps_intro', 'trap1_cheap_carbs', 'people_start_carbs',
    'trap1_far_corner', 'trap2_plate_size', 'trap2_walk_back', 'trap3_20min_clock',
    'trap3_full_stuffed', 'concept_reveal', 'garry_profit_cta',
  ],
  centre: [0, -50] as [number, number],
  pool: [1.0, 2.2, -50] as [number, number, number],
  lamp: [0.0, 3.8, -50.6] as [number, number, number],
  lampPt: [0.0, 3.6, -50.5] as [number, number, number],
  cool: [-2.8, 3.2, -49.5] as [number, number, number],
  warm: [2.4, 3.2, -50.0] as [number, number, number],
};

export const MOOD = (_f: number) => 0;
