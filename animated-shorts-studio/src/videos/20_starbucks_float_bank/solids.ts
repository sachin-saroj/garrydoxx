// 20_starbucks_float_bank solids: Cafe Plaza Exterior, Espresso POS Bar, 15,000 Cr Bank Vault, Forgotten Card Breakage Cabinet & 5.4m High Ceiling.
type Box = [number, number, number, number, number, number, string];

export const SOLIDS: Box[] = [
  // Interior Grand Emerald Coffee-Bank Hall (x in [-6.5, 31.0], z in [-53.5, -41.5], y=5.4m ceiling)
  [-6.5, -6.3, 0, 5.4, -53.5, -41.5, 'cafe left wall'],
  [30.8, 31.0, 0, 5.4, -53.5, -41.5, 'cafe right wall'],
  [-6.5, 31.0, 0, 5.4, -53.5, -53.3, 'cafe back wall'],
  [-6.5, 31.0, 5.2, 5.4, -53.5, -41.5, 'cafe ceiling'],

  // Zone B: Espresso & Digital POS Counter (`x in [-1.8, 1.4], z in [-51.55, -50.25]`)
  [-1.8, 1.4, 0, 0.88, -51.55, -50.25, 'espresso counter'],

  // Zone C: Bank Cash Vault Stand (`x in [12.5, 16.5], z in [-51.8, -50.2]`)
  [12.5, 16.5, 0, 2.55, -51.8, -50.2, 'float bank vault'],

  // Zone D: Dusty Breakage Forgotten Card Drawer Desk (`x in [23.2, 26.8], z in [-51.5, -50.2]`)
  [23.2, 26.8, 0, 0.85, -51.5, -50.2, 'breakage drawer desk'],

  // Exterior Zone A: City Coffee Storefront (`x in [-24.0, -16.0], z in [-1.5, 2.8]`)
  [-24.0, -16.0, 0, 5.8, -1.5, 2.8, 'coffee house building'],
  [-28.5, -24.5, 0, 8.5, -1.2, 2.6, 'city neighbor left'],
  [-15.5, -11.5, 0, 9.5, -1.2, 2.6, 'city neighbor right'],
];

export const LOGIC_SOLIDS: Box[] = SOLIDS.filter((b) => b[6] !== 'cafe ceiling');
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
