// 22_false_urgency_timer_trap solids: 4 Spacious Studio Zones (Midnight Buyer Desk, Incognito Tech Desk, Explainer Loft, CCPA Law Studio).
type Box = [number, number, number, number, number, number, string];

export const SOLIDS: Box[] = [
  // Continuous open studio envelope (`x in [-12, 80]`, back wall behind `z = -54.2`, ceiling at `y = 5.4..5.6` — open in front so camera `z > -50` is always clear!)
  [-12.2, -12.0, 0, 5.6, -54.2, -42.0, 'studio left wall'],
  [79.8, 80.0, 0, 5.6, -54.2, -42.0, 'studio right wall'],
  [-12.0, 80.0, 0, 5.6, -54.4, -54.2, 'studio back wall'],
  [-12.0, 80.0, 5.4, 5.6, -54.2, -42.0, 'studio ceiling'],

  // Zone 1 (`x = 0`): Chintu Midnight Panic Bedroom Desk (`z in [-51.8, -50.7]`)
  [-1.3, 1.3, 0, 0.85, -51.8, -50.7, 'panic bedroom desk'],

  // Zone 2 (`x = 22`): Garry & Vikram Incognito Tech Studio Desk (`z in [-51.8, -50.7]`)
  [20.6, 23.4, 0, 0.85, -51.8, -50.7, 'incognito tech desk'],

  // Zone 3 (`x = 44`): Explainer Loft Lounge Display Counter (`z in [-52.6, -51.4]`)
  [42.4, 45.6, 0, 0.95, -52.6, -51.4, 'explainer display console'],

  // Zone 4 (`x = 66`): CCPA 2023 Legal Podium (`z in [-51.8, -50.7]`)
  [64.7, 67.3, 0, 0.92, -51.8, -50.7, 'ccpa court podium'],
];

export const LOGIC_SOLIDS: Box[] = SOLIDS.filter((b) => b[6] !== 'studio ceiling');
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
