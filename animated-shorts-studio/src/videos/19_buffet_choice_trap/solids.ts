// 19_buffet_choice_trap solids: Street Exterior Restaurant Facade, Buffet Lobby Shell (5.4m ceiling), Cheap Carb Station, VIP Paneer Corner & Cash Counter.
type Box = [number, number, number, number, number, number, string];

export const SOLIDS: Box[] = [
  // Interior Buffet Banquet Hall (spacious x in [-6.5, 29.0], z in [-53.5, -41.5], y=5.4 high ceiling)
  [-6.5, -6.3, 0, 5.4, -53.5, -41.5, 'hall left wall'],
  [28.8, 29.0, 0, 5.4, -53.5, -41.5, 'hall right wall'],
  [-6.5, 29.0, 0, 5.4, -53.5, -53.3, 'hall back wall'],
  [-6.5, 29.0, 5.2, 5.4, -53.5, -41.5, 'hall ceiling'],

  // Front Entrance Cheap-Carb Buffet Barricade Table (Rice, Naan, Cold Drink)
  [-2.1, 0.7, 0, 0.85, -51.55, -50.25, 'carb buffet table'],

  // Macro Plate Physics & Cash Register Desk (`[-0.8..0.8]`, `[0..0.78]`, `[-51.4..-50.3]` shares center in different shots via visual swaps? Better separate!)
  // Right VIP Paneer & Gulab Jamun Buffet Table (`x in [20.5, 23.9]`, `z in [-51.5, -50.2]`)
  [20.5, 23.9, 0, 0.88, -51.55, -50.25, 'vip paneer table'],

  // Center Cash Counter & Plate Demo Pedestal (`x in [2.4, 4.4]`, `z in [-51.35, -50.15]`)
  [2.4, 4.4, 0, 0.82, -51.35, -50.15, 'cash counter desk'],

  // Exterior Zone A: City Restaurant Storefront (`x in [-24.0, -16.0]`, `z in [-1.5, 2.8]`)
  [-24.0, -16.0, 0, 5.8, -1.5, 2.8, 'buffet restaurant building'],
  [-28.5, -24.5, 0, 8.5, -1.2, 2.6, 'neighbor plaza left'],
  [-15.5, -11.5, 0, 9.5, -1.2, 2.6, 'neighbor plaza right'],
];

export const LOGIC_SOLIDS: Box[] = SOLIDS.filter((b) => b[6] !== 'hall ceiling');
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
