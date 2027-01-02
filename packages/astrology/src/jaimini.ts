import { ZODIAC_SIGNS, type VedicChart } from './vedic.js';

export type CharaKarakaCode = 'AK' | 'AmK' | 'BK' | 'MK' | 'PK' | 'GK' | 'DK';

export interface CharaKarakaRow {
  code: CharaKarakaCode;
  role: string;
  body: string;
  sign: string;
  degreeInSign: number;
  theme: string;
}

export interface JaiminiSummary {
  engine: 'astronomy-engine-mit';
  karakas: CharaKarakaRow[];
  atmakaraka: CharaKarakaRow;
  amatyakaraka: CharaKarakaRow;
  arudhaLagnaSign: string;
  arudhaLagnaHouse: number;
  karakamshaSign: string;
  swamshaNote: string;
  preReadSummary: string;
}

const SIGN_LORDS_JAIMINI = [
  'Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury',
  'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter',
] as const;

const KARAKA_META: Array<{ code: CharaKarakaCode; role: string; theme: string }> = [
  { code: 'AK', role: 'Atmakaraka', theme: 'Core purpose, personal growth & inner compass' },
  { code: 'AmK', role: 'Amatyakaraka', theme: 'Career direction, craft & trusted advisors' },
  { code: 'BK', role: 'Bhratrukaraka', theme: 'Mentors, siblings & steady support' },
  { code: 'MK', role: 'Matrukaraka', theme: 'Home roots, nourishment & emotional balance' },
  { code: 'PK', role: 'Putrakaraka', theme: 'Creativity, learning & future projects' },
  { code: 'GK', role: 'Gnatikaraka', theme: 'Effort, resilience & constructive problem-solving' },
  { code: 'DK', role: 'Darakaraka', theme: 'Partnerships, teamwork & mutual understanding' },
];

const NAVAMSA_START = [0, 9, 6, 3, 0, 9, 6, 3, 0, 9, 6, 3]; // Aries, Capricorn, Libra, Cancer cycle

function computeNavamsaSignIndex(signIndex: number, degreeInSign: number): number {
  const pada = Math.min(8, Math.max(0, Math.floor(degreeInSign / (30 / 9))));
  return (NAVAMSA_START[signIndex] + pada) % 12;
}

/**
 * Computes Jaimini Chara Karakas (7-karaka scheme), Arudha Lagna (AL),
 * and Karakamsha (Navamsa of Atmakaraka) deterministically from an existing MIT VedicChart.
 */
export function computeJaiminiSummary(chart: VedicChart): JaiminiSummary {
  const classical = chart.planets.filter((p) =>
    ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'].includes(p.body),
  );

  // Order strictly descending by degree within sign (longitude % 30)
  const ranked = [...classical].sort((a, b) => b.degreeInSign - a.degreeInSign);

  const karakas: CharaKarakaRow[] = ranked.slice(0, 7).map((p, idx) => ({
    code: KARAKA_META[idx].code,
    role: KARAKA_META[idx].role,
    body: p.body,
    sign: p.sign,
    degreeInSign: Number(p.degreeInSign.toFixed(2)),
    theme: KARAKA_META[idx].theme,
  }));

  const atmakaraka = karakas[0];
  const amatyakaraka = karakas[1] ?? karakas[0];

  // Arudha Lagna (AL): count from Lagna to Lagna lord, project equal distance again.
  // Classic Jaimini exception: if AL lands in 1st or 7th from Lagna, shift by 10th house (9 steps).
  const lagnaIdx = Math.max(0, ZODIAC_SIGNS.indexOf(chart.ascendantSign as (typeof ZODIAC_SIGNS)[number]));
  const lagnaLordName = SIGN_LORDS_JAIMINI[lagnaIdx];
  const lagnaLordPlanet = classical.find((p) => p.body === lagnaLordName);
  const lordSignIdx = lagnaLordPlanet
    ? Math.max(0, ZODIAC_SIGNS.indexOf(lagnaLordPlanet.sign as (typeof ZODIAC_SIGNS)[number]))
    : lagnaIdx;

  const dist = (lordSignIdx - lagnaIdx + 12) % 12;
  let alIdx = (lordSignIdx + dist) % 12;
  const relHouse = ((alIdx - lagnaIdx + 12) % 12) + 1;
  if (relHouse === 1 || relHouse === 7) {
    alIdx = (alIdx + 9) % 12;
  }
  const arudhaLagnaHouse = ((alIdx - lagnaIdx + 12) % 12) + 1;
  const arudhaLagnaSign = ZODIAC_SIGNS[alIdx];

  // Karakamsha = Navamsa (D9) sign of the Atmakaraka
  const akPlanet = classical.find((p) => p.body === atmakaraka.body) ?? ranked[0];
  const akSignIdx = Math.max(0, ZODIAC_SIGNS.indexOf(akPlanet.sign as (typeof ZODIAC_SIGNS)[number]));
  const karakamshaIdx = computeNavamsaSignIndex(akSignIdx, akPlanet.degreeInSign);
  const karakamshaSign = ZODIAC_SIGNS[karakamshaIdx];

  const swamshaNote = `Your Atmakaraka (${atmakaraka.body} at ${atmakaraka.degreeInSign.toFixed(1)}° ${atmakaraka.sign}) moves into ${karakamshaSign} in Navamsa (Karakamsha), emphasizing steady self-development and purposeful work.`;

  const preReadSummary = [
    `Jaimini snapshot for calm pre-read briefing:`,
    `Atmakaraka is ${atmakaraka.body} (${atmakaraka.sign}),`,
    `Amatyakaraka is ${amatyakaraka.body} (${amatyakaraka.sign}),`,
    `Arudha Lagna sits in ${arudhaLagnaSign} (House ${arudhaLagnaHouse}),`,
    `and Karakamsha is ${karakamshaSign}.`,
  ].join(' ');

  return {
    engine: 'astronomy-engine-mit',
    karakas,
    atmakaraka,
    amatyakaraka,
    arudhaLagnaSign,
    arudhaLagnaHouse,
    karakamshaSign,
    swamshaNote,
    preReadSummary,
  };
}
