// 21_pudding_miles_loophole light story: bright grocery interior, tense midnight panic desk, sunny charity porch, golden jet jackpot.
import type {Tod} from '../../engine/look/look';
import {SHOT_REAL as R} from './timeline';

export const TOD: [number, Tod][] = [
  [0, 'workshop'],
  [R.hook_first_class, 'golden'],
  [R.brand_cry, 'workshop'],
  [R.sticker_panic, 'workshop'],
  [R.charity_stroke, 'day'],
  [R.miles_jackpot, 'golden'],
  [R.brand_loop_closer, 'workshop'],
];

export const INTERIOR = {
  shots: [
    'hook_pudding_mountain',
    'hook_first_class',
    'brand_cry',
    'promo_offer',
    'david_sale',
    'calculator_spark',
    'store_cleanout',
    'sticker_panic',
    'miles_jackpot',
    'brand_loop_closer',
  ],
  centre: [34, -50] as [number, number],
  pool: [1.5, 2.2, -50] as [number, number, number],
  lamp: [0.0, 3.8, -50.6] as [number, number, number],
  lampPt: [0.0, 3.6, -50.5] as [number, number, number],
  cool: [-2.8, 3.2, -49.5] as [number, number, number],
  warm: [2.6, 3.2, -50.0] as [number, number, number],
};

export const MOOD = (_f: number) => 0;
