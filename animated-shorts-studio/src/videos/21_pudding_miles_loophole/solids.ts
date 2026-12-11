// 21_pudding_miles_loophole solids: Grand Store + CEO Desk + Panic Desk + Jet Bulkhead + Sunny Charity Porch.
type Box = [number, number, number, number, number, number, string];

export const SOLIDS: Box[] = [
  // Interior Grand Multi-Zone Shell (`x in [-18, 92]`, `z in [-53.5, -41.5]`, `y = 5.4m`)
  [-18.0, -17.8, 0, 5.4, -53.5, -41.5, 'hall left wall'],
  [91.8, 92.0, 0, 5.4, -53.5, -41.5, 'hall right wall'],
  [-18.0, 92.0, 0, 5.4, -53.5, -53.3, 'hall back wall'],
  [-18.0, 92.0, 5.2, 5.4, -53.5, -41.5, 'hall ceiling'],

  // Zone 0: Brand CEO Cry Desk (`x = -12`)
  [-13.8, -10.2, 0, 0.9, -51.7, -50.3, 'ceo cry desk'],

  // Zone 1: Supermarket Checkout Conveyor (`x = 0`)
  [-1.8, 1.8, 0, 0.92, -51.7, -50.3, 'checkout belt counter'],

  // Zone 2: 1999 Promo Arch & Soup Display (`x = 14`)
  [12.2, 15.8, 0, 1.0, -51.7, -50.3, 'promo display counter'],

  // Zone 3: Clearance ₹20 Pudding Shelf (`x = 28`)
  [26.2, 29.8, 0, 2.35, -51.8, -50.4, 'clearance pudding shelf'],

  // Zone 4: 10 Stores Cleanout Scanner Desk (`x = 42`)
  [40.2, 43.8, 0, 1.0, -51.7, -50.3, 'cleanout scanner counter'],

  // Zone 5: David Sticker Panic Desk (`x = 58`)
  [56.2, 59.8, 0, 0.88, -51.7, -50.3, 'sticker panic desk'],

  // Zone 6: First-Class Cabin Wall Bulkhead (`x = 76`, back behind seated passenger)
  [73.5, 78.5, 0, 3.2, -52.2, -50.8, 'first class cabin wall'],

  // Exterior World: Charity Hall Building & Distribution Counter (`x in [96, 108]`)
  [97.5, 106.5, 0, 5.2, -2.5, 1.5, 'charity hall building'],
  [99.2, 104.8, 0, 0.9, 1.9, 3.1, 'charity food table'],
];

export const LOGIC_SOLIDS: Box[] = SOLIDS.filter((b) => b[6] !== 'hall ceiling');
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
