import { smooth, lerp } from './palette.js';
import { evalMove } from './moves.js';
import { STATUS, strictResolve } from './registry.js';

// 25 crowd behaviors matching library.json CB001..CB025
const CROWD_NAMES = [
  'Browse', 'Shop', 'Restock', 'Queue', 'Join queue', 'Leave queue', 'Converse',
  'Look over', 'Recoil', 'Cheer', 'Clap', 'Pass by', 'Cross street', 'Enter shop',
  'Exit shop', 'Cycle past', 'Carry bags', 'Pay', 'Receive goods', 'Read sign',
  'Wait seated', 'Check phone', 'Call vendor', 'Load crate', 'Make way',
];

export const CROWD_BEHAVIORS = CROWD_NAMES.map((name, i) => ({
  id: `CB${String(i + 1).padStart(3, '0')}`,
  name,
  status: STATUS.IMPLEMENTED,
}));

const BY_KEY = new Map();
for (const cb of CROWD_BEHAVIORS) {
  BY_KEY.set(cb.id.toLowerCase(), cb);
  BY_KEY.set(cb.name.toLowerCase(), cb);
}

export function resolveCrowdBehavior(key = 'Browse') {
  return strictResolve(BY_KEY, key, 'crowd_behavior');
}

/**
 * Evaluate individualized background crowd transform + acting pose for actor slot `slotIndex`.
 * Ensures no robotic clones or synchronized crowd waves.
 */
export function evalCrowdActor(behaviorKey, t, slotIndex = 0, basePos = [0, 0]) {
  const b = resolveCrowdBehavior(behaviorKey);
  const seedPhase = (slotIndex * 0.37) % 1;
  const speed = 0.82 + ((slotIndex * 19) % 7) * 0.06;
  const p = ((t * 0.45 * speed) + seedPhase) % 1;
  const dir = slotIndex % 2 === 0 ? 1 : -1;

  let x = basePos[0], z = basePos[1], move = 'Walk', expr = 'Neutral', turn = dir;

  switch (b.name) {
    case 'Pass by':
    case 'Cross street':
      x = basePos[0] + lerp(-2.2, 2.2, p) * dir;
      move = 'Walk';
      break;
    case 'Cycle past':
      x = basePos[0] + lerp(-3.0, 3.0, p) * dir;
      move = 'Cycle';
      break;
    case 'Queue':
      x = basePos[0] + Math.sin(t * 1.4 + slotIndex) * 0.03;
      z = basePos[1] + Math.sin(t * 0.8 + slotIndex) * 0.02;
      move = (slotIndex % 3 === 0) ? 'Hips' : 'Walk';
      break;
    case 'Join queue':
    case 'Enter shop':
      x = basePos[0] + (1 - smooth(p)) * 1.4 * dir;
      z = basePos[1] - smooth(p) * 0.8;
      move = p < 0.85 ? 'Walk' : 'StopShort';
      break;
    case 'Leave queue':
    case 'Exit shop':
      x = basePos[0] + smooth(p) * 1.6 * dir;
      z = basePos[1] + smooth(p) * 0.9;
      move = 'Walk';
      break;
    case 'Browse':
    case 'Shop':
      x = basePos[0] + Math.sin(t * 0.9 + slotIndex * 1.7) * 0.25;
      move = (Math.floor(t + slotIndex) % 3 === 0) ? 'PickUp' : 'Point';
      expr = 'Curious';
      break;
    case 'Restock':
    case 'Load crate':
      move = 'CarryBox';
      x = basePos[0] + Math.sin(t * 0.7 + slotIndex) * 0.35;
      break;
    case 'Converse':
      move = slotIndex % 2 === 0 ? 'Talk' : 'Nod';
      expr = 'Happy';
      break;
    case 'Look over':
    case 'Read sign':
      move = 'Lean';
      expr = 'Curious';
      break;
    case 'Recoil':
      move = 'Recoil';
      expr = 'Shocked';
      break;
    case 'Cheer':
    case 'Clap':
      move = 'Cheer';
      expr = 'Delighted';
      break;
    case 'Carry bags':
      move = 'Walk';
      x = basePos[0] + lerp(-1.5, 1.5, p) * dir;
      break;
    case 'Pay':
      move = 'PayCash';
      break;
    case 'Receive goods':
      move = 'Receive';
      expr = 'Happy';
      break;
    case 'Wait seated':
      move = 'Sit';
      expr = 'Bored';
      break;
    case 'Check phone':
      move = 'PhoneCall';
      break;
    case 'Call vendor':
      move = 'Wave';
      break;
    case 'Make way':
      move = 'Sidestep';
      x = basePos[0] + dir * 0.45 * smooth(p);
      break;
    default:
      move = 'Walk';
  }

  const pose = evalMove(move, (t * speed + seedPhase) % 1, { cycles: 1 });
  return { x, z, turn, expr, ...pose, behavior: b.id };
}
