import * as Astronomy from 'astronomy-engine';
import {
  calculateVedicChart,
  norm360,
  ZODIAC_SIGNS,
  NAKSHATRAS,
  type BirthInput,
  type PlanetPlacement,
  type VedicChart,
} from './vedic.js';

export type AyanamshaSystem = 'lahiri' | 'raman' | 'kp';

const SIGN_LORDS = [
  'Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury',
  'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter',
] as const;

const VIMSHOTTARI_ORDER = [
  { lord: 'Ketu', years: 7 },
  { lord: 'Venus', years: 20 },
  { lord: 'Sun', years: 6 },
  { lord: 'Moon', years: 10 },
  { lord: 'Mars', years: 7 },
  { lord: 'Rahu', years: 18 },
  { lord: 'Jupiter', years: 16 },
  { lord: 'Saturn', years: 19 },
  { lord: 'Mercury', years: 17 },
] as const;

/**
 * Deterministic ayanamsha approximations (J2000 reference + precession ~50.29"/yr).
 * - Lahiri / Chitrapaksha: ~23.856° at J2000
 * - B.V. Raman: ~22.460° at J2000 (~1.40° lower than Lahiri)
 * - Krishnamurti (KP New): ~23.758° at J2000 (~0.098° lower than Lahiri)
 */
export function computeAyanamshaDeg(date: Date, system: AyanamshaSystem = 'lahiri'): number {
  const j2000Ms = Date.UTC(2000, 0, 1, 12, 0, 0);
  const years = (date.getTime() - j2000Ms) / (365.25 * 86400 * 1000);
  const base = system === 'raman' ? 22.46 : system === 'kp' ? 23.758 : 23.856;
  return base + years * (50.290966 / 3600);
}

/**
 * Converts a chart's Lahiri placements cleanly to another ayanamsha (Raman / KP).
 */
export function adjustChartAyanamsha(chart: VedicChart, system: AyanamshaSystem): {
  system: AyanamshaSystem;
  ayanamshaDeg: number;
  ascendantSign: string;
  ascendantDeg: number;
  planets: Array<PlanetPlacement & { adjustedLon: number }>;
} {
  const utc = new Date(chart.utcIso);
  const newAy = computeAyanamshaDeg(utc, system);
  const delta = chart.ayanamshaDeg - newAy;
  const ascLon = norm360(chart.ascendantDeg + ZODIAC_SIGNS.indexOf(chart.ascendantSign as (typeof ZODIAC_SIGNS)[number]) * 30 + delta);
  const ascSignIdx = Math.floor(ascLon / 30);

  const planets = chart.planets.map((p) => {
    const adjustedLon = norm360(p.siderealLon + delta);
    const signIndex = Math.floor(adjustedLon / 30);
    const degreeInSign = adjustedLon % 30;
    const house = ((signIndex - ascSignIdx + 12) % 12) + 1;
    const nakIdx = Math.floor(adjustedLon / (360 / 27)) % 27;
    const pada = Math.floor((adjustedLon % (360 / 27)) / (360 / 108)) + 1;
    return {
      ...p,
      adjustedLon,
      siderealLon: adjustedLon,
      signIndex,
      sign: ZODIAC_SIGNS[signIndex],
      degreeInSign,
      house,
      nakshatra: NAKSHATRAS[nakIdx],
      pada,
    };
  });

  return {
    system,
    ayanamshaDeg: Number(newAy.toFixed(4)),
    ascendantSign: ZODIAC_SIGNS[ascSignIdx],
    ascendantDeg: Number((ascLon % 30).toFixed(2)),
    planets,
  };
}

// ---------- 1. SHODASHVARGA (16 Divisional Charts) ----------

export type VargaCode =
  | 'D1' | 'D2' | 'D3' | 'D4' | 'D7' | 'D9' | 'D10' | 'D12'
  | 'D16' | 'D20' | 'D24' | 'D27' | 'D30' | 'D40' | 'D45' | 'D60';

export const SHODASHVARGA_CODES: VargaCode[] = [
  'D1', 'D2', 'D3', 'D4', 'D7', 'D9', 'D10', 'D12',
  'D16', 'D20', 'D24', 'D27', 'D30', 'D40', 'D45', 'D60',
];

function vargaSignIndex(siderealLon: number, code: VargaCode): number {
  const lon = norm360(siderealLon);
  const sign = Math.floor(lon / 30);
  const deg = lon % 30;
  const isOdd = sign % 2 === 0; // Aries(0) is 1st (odd)

  switch (code) {
    case 'D1': return sign;
    case 'D2': // Hora: Odd -> Leo(4)/Cancer(3), Even -> Cancer(3)/Leo(4)
      return isOdd ? (deg < 15 ? 4 : 3) : (deg < 15 ? 3 : 4);
    case 'D3': return (sign + Math.floor(deg / 10) * 4) % 12;
    case 'D4': return (sign + Math.floor(deg / 7.5) * 3) % 12;
    case 'D7': {
      const part = Math.floor(deg / (30 / 7));
      return (isOdd ? sign + part : sign + 6 + part) % 12;
    }
    case 'D9': return Math.floor(lon / (30 / 9)) % 12;
    case 'D10': {
      const part = Math.floor(deg / 3);
      return (isOdd ? sign + part : sign + 8 + part) % 12;
    }
    case 'D12': return (sign + Math.floor(deg / 2.5)) % 12;
    case 'D16': {
      const part = Math.floor(deg / (30 / 16));
      const start = sign % 3 === 0 ? 0 : sign % 3 === 1 ? 4 : 8;
      return (start + part) % 12;
    }
    case 'D20': {
      const part = Math.floor(deg / 1.5);
      const start = sign % 3 === 0 ? 0 : sign % 3 === 1 ? 8 : 4;
      return (start + part) % 12;
    }
    case 'D24': {
      const part = Math.floor(deg / 1.25);
      return ((isOdd ? 4 : 3) + part) % 12;
    }
    case 'D27': {
      const part = Math.floor(deg / (30 / 27));
      const el = sign % 4; // Fire=0, Earth=1, Air=2, Water=3
      const start = el === 0 ? 0 : el === 1 ? 3 : el === 2 ? 6 : 9;
      return (start + part) % 12;
    }
    case 'D30': {
      // Parashari Trimsamsa (odd vs even unequal arcs)
      if (isOdd) {
        if (deg < 5) return 0;      // Aries
        if (deg < 10) return 10;    // Aquarius
        if (deg < 18) return 8;     // Sagittarius
        if (deg < 25) return 2;     // Gemini
        return 6;                   // Libra
      }
      if (deg < 5) return 1;        // Taurus
      if (deg < 12) return 5;       // Virgo
      if (deg < 20) return 11;      // Pisces
      if (deg < 25) return 9;       // Capricorn
      return 7;                     // Scorpio
    }
    case 'D40': {
      const part = Math.floor(deg / 0.75);
      return ((isOdd ? 0 : 6) + part) % 12;
    }
    case 'D45': {
      const part = Math.floor(deg / (30 / 45));
      const start = sign % 3 === 0 ? 0 : sign % 3 === 1 ? 4 : 8;
      return (start + part) % 12;
    }
    case 'D60': {
      const part = Math.floor(deg / 0.5);
      return (sign + part) % 12;
    }
  }
}

export function calculateShodashvarga(chart: VedicChart): Record<VargaCode, Record<string, string>> {
  const ascIdx = ZODIAC_SIGNS.indexOf(chart.ascendantSign as (typeof ZODIAC_SIGNS)[number]);
  const ascLon = ascIdx * 30 + chart.ascendantDeg;
  const out = {} as Record<VargaCode, Record<string, string>>;

  for (const code of SHODASHVARGA_CODES) {
    const map: Record<string, string> = {
      Ascendant: ZODIAC_SIGNS[vargaSignIndex(ascLon, code)],
    };
    for (const p of chart.planets) {
      map[p.body] = ZODIAC_SIGNS[vargaSignIndex(p.siderealLon, code)];
    }
    out[code] = map;
  }
  return out;
}

// ---------- 2. BHAVA CHALIT & ASHTAKVARGA ----------

export interface BhavaChalitRow {
  house: number;
  startDeg: number;
  midDeg: number;
  endDeg: number;
  sign: string;
  planets: string[];
}

export function calculateBhavaChalit(chart: VedicChart): BhavaChalitRow[] {
  const ascIdx = ZODIAC_SIGNS.indexOf(chart.ascendantSign as (typeof ZODIAC_SIGNS)[number]);
  const ascAbs = norm360(ascIdx * 30 + chart.ascendantDeg);

  return Array.from({ length: 12 }, (_, i) => {
    const mid = norm360(ascAbs + i * 30);
    const start = norm360(mid - 15);
    const end = norm360(mid + 15);
    const inside = chart.planets
      .filter((p) => {
        const diff = norm360(p.siderealLon - start);
        return diff >= 0 && diff < 30;
      })
      .map((p) => p.body);
    return {
      house: i + 1,
      startDeg: Number(start.toFixed(2)),
      midDeg: Number(mid.toFixed(2)),
      endDeg: Number(end.toFixed(2)),
      sign: ZODIAC_SIGNS[Math.floor(mid / 30)],
      planets: inside,
    };
  });
}

// Classic Parashari Sarva Ashtakvarga benefic offset tables (relative to each contributor)
const BAV_TABLES: Record<string, Record<string, number[]>> = {
  Sun: {
    Sun: [1, 2, 4, 7, 8, 9, 10, 11], Moon: [3, 6, 10, 11], Mars: [1, 2, 4, 7, 8, 9, 10, 11],
    Mercury: [3, 5, 6, 9, 10, 11, 12], Jupiter: [5, 6, 9, 11], Venus: [6, 7, 12],
    Saturn: [1, 2, 4, 7, 8, 9, 10, 11], Ascendant: [3, 4, 6, 10, 11, 12],
  },
  Moon: {
    Sun: [3, 6, 7, 8, 10, 11], Moon: [1, 3, 6, 7, 10, 11], Mars: [2, 3, 5, 6, 9, 10, 11],
    Mercury: [1, 3, 4, 5, 7, 8, 10, 11], Jupiter: [1, 4, 7, 8, 10, 11, 12], Venus: [3, 4, 5, 7, 9, 10, 11],
    Saturn: [3, 5, 6, 11], Ascendant: [3, 6, 10, 11],
  },
  Mars: {
    Sun: [3, 5, 6, 10, 11], Moon: [3, 6, 11], Mars: [1, 2, 4, 7, 8, 10, 11],
    Mercury: [3, 5, 6, 11], Jupiter: [6, 10, 11, 12], Venus: [6, 8, 11, 12],
    Saturn: [1, 4, 7, 8, 9, 10, 11], Ascendant: [1, 3, 6, 10, 11],
  },
  Mercury: {
    Sun: [5, 6, 9, 11, 12], Moon: [2, 4, 6, 8, 10, 11], Mars: [1, 2, 4, 7, 8, 9, 10, 11],
    Mercury: [1, 3, 5, 6, 9, 10, 11, 12], Jupiter: [6, 8, 11, 12], Venus: [1, 2, 3, 4, 5, 8, 9, 11],
    Saturn: [1, 2, 4, 7, 8, 9, 10, 11], Ascendant: [1, 2, 4, 6, 8, 10, 11],
  },
  Jupiter: {
    Sun: [1, 2, 3, 4, 7, 8, 9, 10, 11], Moon: [2, 5, 7, 9, 11], Mars: [1, 2, 4, 7, 8, 10, 11],
    Mercury: [1, 2, 4, 5, 6, 9, 10, 11], Jupiter: [1, 2, 3, 4, 7, 8, 10, 11], Venus: [2, 5, 6, 9, 10, 11],
    Saturn: [3, 5, 6, 12], Ascendant: [1, 2, 4, 5, 6, 7, 9, 10, 11],
  },
  Venus: {
    Sun: [8, 11, 12], Moon: [1, 2, 3, 4, 5, 8, 9, 11, 12], Mars: [3, 5, 6, 9, 11, 12],
    Mercury: [3, 5, 6, 9, 11], Jupiter: [5, 8, 9, 10, 11], Venus: [1, 2, 3, 4, 5, 8, 9, 10, 11],
    Saturn: [3, 4, 5, 8, 9, 10, 11], Ascendant: [1, 2, 3, 4, 5, 8, 9, 11],
  },
  Saturn: {
    Sun: [1, 2, 4, 7, 8, 10, 11], Moon: [3, 6, 11], Mars: [3, 5, 6, 10, 11, 12],
    Mercury: [6, 8, 9, 10, 11, 12], Jupiter: [5, 6, 11, 12], Venus: [6, 11, 12],
    Saturn: [3, 5, 6, 11], Ascendant: [1, 3, 4, 6, 10, 11],
  },
};

export interface AshtakvargaResult {
  bhinna: Record<string, number[]>; // 12 signs (0=Aries..11=Pisces)
  sarva: number[];                  // 12 signs summed
  totalPoints: number;              // Parashari canonical total = 337
}

export function calculateAshtakvarga(chart: VedicChart): AshtakvargaResult {
  const ascIdx = ZODIAC_SIGNS.indexOf(chart.ascendantSign as (typeof ZODIAC_SIGNS)[number]);
  const pos: Record<string, number> = { Ascendant: ascIdx };
  for (const p of chart.planets) pos[p.body] = p.signIndex;

  const bhinna: Record<string, number[]> = {};
  const sarva = new Array<number>(12).fill(0);

  for (const [target, contribs] of Object.entries(BAV_TABLES)) {
    const row = new Array<number>(12).fill(0);
    for (const [src, offsets] of Object.entries(contribs)) {
      const base = pos[src];
      if (base === undefined) continue;
      for (const off of offsets) {
        const sIdx = (base + off - 1) % 12;
        row[sIdx] += 1;
        sarva[sIdx] += 1;
      }
    }
    bhinna[target] = row;
  }

  return {
    bhinna,
    sarva,
    totalPoints: sarva.reduce((a, b) => a + b, 0),
  };
}

// ---------- 3. CALM SADE SATI & MANGAL PLACEMENT ----------

export interface SadeSatiTimeline {
  moonSign: string;
  currentSaturnSign: string;
  status: 'Not Active' | 'Rising Phase' | 'Peak Phase' | 'Setting Phase';
  summary: string;
  phases: Array<{ phase: string; sign: string; guidance: string }>;
  mangalFact: {
    marsHouseFromLagna: number;
    marsHouseFromMoon: number;
    isMangalPlacement: boolean;
    calmNote: string;
  };
}

export function calculateSadeSatiAndMangal(
  chart: VedicChart,
  referenceDate: Date = new Date(),
): SadeSatiTimeline {
  const moonSignIdx = ZODIAC_SIGNS.indexOf(chart.moonSign as (typeof ZODIAC_SIGNS)[number]);
  const ay = computeAyanamshaDeg(referenceDate, 'lahiri');
  const satVec = Astronomy.GeoVector(Astronomy.Body.Saturn, referenceDate, true);
  const satEcl = Astronomy.Ecliptic(satVec);
  const satSignIdx = Math.floor(norm360(satEcl.elon - ay) / 30);

  const rel = (satSignIdx - moonSignIdx + 12) % 12;
  const status =
    rel === 11 ? 'Rising Phase'
    : rel === 0 ? 'Peak Phase'
    : rel === 1 ? 'Setting Phase'
    : 'Not Active';

  const mars = chart.planets.find((p) => p.body === 'Mars');
  const marsFromLagna = mars?.house ?? 0;
  const marsFromMoon = mars ? ((mars.signIndex - moonSignIdx + 12) % 12) + 1 : 0;
  const mangalHouses = new Set([1, 2, 4, 7, 8, 12]);
  const isMangal = mangalHouses.has(marsFromLagna) || mangalHouses.has(marsFromMoon);

  return {
    moonSign: chart.moonSign,
    currentSaturnSign: ZODIAC_SIGNS[satSignIdx],
    status,
    summary:
      status === 'Not Active'
        ? 'Saturn is currently outside the 12th/1st/2nd signs from your natal Moon — a steady, neutral cycle.'
        : `Saturn is in the ${status} relative to your ${chart.moonSign} Moon. Traditionally viewed as a constructive period for patience, discipline, and long-term habits.`,
    phases: [
      { phase: 'Rising (~2.5 yrs)', sign: ZODIAC_SIGNS[(moonSignIdx + 11) % 12], guidance: 'Focus on simplifying routines and pacing commitments.' },
      { phase: 'Peak (~2.5 yrs)', sign: ZODIAC_SIGNS[moonSignIdx], guidance: 'Emphasize steady effort, rest, and thoughtful communication.' },
      { phase: 'Setting (~2.5 yrs)', sign: ZODIAC_SIGNS[(moonSignIdx + 1) % 12], guidance: 'Consolidate lessons learned and build lasting foundations.' },
    ],
    mangalFact: {
      marsHouseFromLagna: marsFromLagna,
      marsHouseFromMoon: marsFromMoon,
      isMangalPlacement: isMangal,
      calmNote: isMangal
        ? 'Traditional Mars house placement noted (1/2/4/7/8/12). It simply indicates strong drive and direct energy — balanced easily with patient listening and healthy routines.'
        : 'Standard Mars house placement — steady, balanced energy.',
    },
  };
}

// ---------- 4. KP LITE & 1–249 HORARY ----------

export interface KpCuspRow {
  house: number;
  sign: string;
  degree: number;
  signLord: string;
  starLord: string;
  subLord: string;
}

function getStarAndSubLord(siderealLon: number): { starLord: string; subLord: string } {
  const lon = norm360(siderealLon);
  const nakArc = 360 / 27; // 13°20'
  const nakIdx = Math.floor(lon / nakArc) % 27;
  const starLordIdx = nakIdx % 9;
  const starLord = VIMSHOTTARI_ORDER[starLordIdx].lord;
  const posInNak = lon - nakIdx * nakArc;

  let acc = 0;
  let subLord: string = starLord;
  for (let i = 0; i < 9; i++) {
    const idx = (starLordIdx + i) % 9;
    const span = (VIMSHOTTARI_ORDER[idx].years / 120) * nakArc;
    acc += span;
    if (posInNak <= acc) {
      subLord = VIMSHOTTARI_ORDER[idx].lord;
      break;
    }
  }
  return { starLord, subLord };
}

export function calculateKpLite(chart: VedicChart, horaryNumber?: number): {
  cusps: KpCuspRow[];
  planets: Array<{ body: string; sign: string; degree: number; signLord: string; starLord: string; subLord: string }>;
  horary?: { number: number; sign: string; degree: number; signLord: string; starLord: string; subLord: string };
} {
  const kp = adjustChartAyanamsha(chart, 'kp');
  const ascIdx = ZODIAC_SIGNS.indexOf(kp.ascendantSign as (typeof ZODIAC_SIGNS)[number]);
  const ascAbs = norm360(ascIdx * 30 + kp.ascendantDeg);

  const cusps: KpCuspRow[] = Array.from({ length: 12 }, (_, i) => {
    const lon = norm360(ascAbs + i * 30);
    const sIdx = Math.floor(lon / 30);
    const { starLord, subLord } = getStarAndSubLord(lon);
    return {
      house: i + 1,
      sign: ZODIAC_SIGNS[sIdx],
      degree: Number((lon % 30).toFixed(2)),
      signLord: SIGN_LORDS[sIdx],
      starLord,
      subLord,
    };
  });

  const planets = kp.planets.map((p) => {
    const { starLord, subLord } = getStarAndSubLord(p.adjustedLon);
    return {
      body: p.body,
      sign: p.sign,
      degree: Number(p.degreeInSign.toFixed(2)),
      signLord: SIGN_LORDS[p.signIndex],
      starLord,
      subLord,
    };
  });

  let horary;
  if (horaryNumber !== undefined && horaryNumber >= 1 && horaryNumber <= 249) {
    // 249 KP sub-divisions map deterministically across 0°..360°
    const hLon = norm360(((horaryNumber - 1) / 249) * 360);
    const sIdx = Math.floor(hLon / 30);
    const { starLord, subLord } = getStarAndSubLord(hLon);
    horary = {
      number: horaryNumber,
      sign: ZODIAC_SIGNS[sIdx],
      degree: Number((hLon % 30).toFixed(2)),
      signLord: SIGN_LORDS[sIdx],
      starLord,
      subLord,
    };
  }

  return { cusps, planets, horary };
}

// ---------- 5. LAL KITAB HOUSE CHART ----------

export interface LalKitabHouse {
  house: number;
  fixedSign: string;
  planets: string[];
  theme: string;
}

const LK_THEMES = [
  'Self & Vitality', 'Family & Resources', 'Effort & Courage', 'Home & Peace',
  'Learning & Creativity', 'Routine & Service', 'Partnerships', 'Research & Change',
  'Wisdom & Gratitude', 'Work & Duty', 'Community & Gains', 'Rest & Reflection',
];

export function calculateLalKitabChart(chart: VedicChart): LalKitabHouse[] {
  return Array.from({ length: 12 }, (_, i) => {
    const house = i + 1;
    const planets = chart.planets.filter((p) => p.house === house).map((p) => p.body);
    return {
      house,
      fixedSign: ZODIAC_SIGNS[i], // Lal Kitab treats House 1 as Aries, etc.
      planets,
      theme: LK_THEMES[i],
    };
  });
}

// ---------- 6. LO SHU NUMEROLOGY GRID ----------

export interface LoShuResult {
  dob: string;
  grid: number[][]; // 3x3: [[4,9,2],[3,5,7],[8,1,6]]
  counts: Record<number, number>;
  presentNumbers: number[];
  missingNumbers: number[];
  repeatingNumbers: number[];
  summary: string;
}

export function calculateLoShuGrid(dob: string): LoShuResult {
  const digits = dob.replace(/\D/g, '').split('').map(Number).filter((n) => n >= 1 && n <= 9);
  const counts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0 };
  for (const d of digits) counts[d] += 1;

  const present = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((n) => counts[n] > 0);
  const missing = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((n) => counts[n] === 0);
  const repeating = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((n) => counts[n] >= 2);

  return {
    dob,
    grid: [
      [4, 9, 2],
      [3, 5, 7],
      [8, 1, 6],
    ],
    counts,
    presentNumbers: present,
    missingNumbers: missing,
    repeatingNumbers: repeating,
    summary:
      repeating.length > 0
        ? `Strong emphasis on ${repeating.join(', ')}. Balance missing traits (${missing.join(', ') || 'none'}) through calm daily habits.`
        : `Well-distributed birth digits (${present.join(', ')}).`,
  };
}

// ---------- 7. TAJIK VARSHAPHAL (ANNUAL SOLAR RETURN) ----------

export interface VarshaphalResult {
  year: number;
  solarReturnUtc: string;
  munthaSign: string;
  munthaHouse: number;
  varshaLagna: string;
  annualChart: VedicChart;
}

export function calculateVarshaphal(birth: BirthInput, targetYear: number): VarshaphalResult {
  const natal = calculateVedicChart(birth);
  const natalSun = natal.planets.find((p) => p.body === 'Sun')!;
  const [, mo, d] = birth.dob.split('-').map(Number);
  const birthYear = Number(birth.dob.split('-')[0]);
  const ageYears = Math.max(0, targetYear - birthYear);

  // Estimate Solar Return UTC near birthday in targetYear, then refine in 4 passes
  let guess = new Date(Date.UTC(targetYear, mo - 1, d, 12, 0, 0));
  for (let i = 0; i < 4; i++) {
    const ay = computeAyanamshaDeg(guess, 'lahiri');
    const sunLon = norm360(Astronomy.Ecliptic(Astronomy.GeoVector(Astronomy.Body.Sun, guess, true)).elon - ay);
    let diff = natalSun.siderealLon - sunLon;
    if (diff > 180) diff -= 360;
    if (diff < -180) diff += 360;
    guess = new Date(guess.getTime() + (diff / 0.9856) * 86400 * 1000);
  }

  const retDob = `${guess.getUTCFullYear()}-${String(guess.getUTCMonth() + 1).padStart(2, '0')}-${String(guess.getUTCDate()).padStart(2, '0')}`;
  const retTob = `${String(guess.getUTCHours()).padStart(2, '0')}:${String(guess.getUTCMinutes()).padStart(2, '0')}`;
  const annualChart = calculateVedicChart({
    ...birth,
    dob: retDob,
    tob: retTob,
    ianaTimezone: 'UTC',
  });

  const natalAscIdx = ZODIAC_SIGNS.indexOf(natal.ascendantSign as (typeof ZODIAC_SIGNS)[number]);
  const munthaSignIdx = (natalAscIdx + ageYears) % 12;
  const varshaAscIdx = ZODIAC_SIGNS.indexOf(annualChart.ascendantSign as (typeof ZODIAC_SIGNS)[number]);

  return {
    year: targetYear,
    solarReturnUtc: guess.toISOString(),
    munthaSign: ZODIAC_SIGNS[munthaSignIdx],
    munthaHouse: ((munthaSignIdx - varshaAscIdx + 12) % 12) + 1,
    varshaLagna: annualChart.ascendantSign,
    annualChart,
  };
}

// ---------- 8. 36-GUNA ASHTAKOOTA MATCHING ----------

export interface AshtakootaKoota {
  name: string;
  maxPoints: number;
  points: number;
  note: string;
}

export interface AshtakootaResult {
  totalPoints: number;
  maxPoints: 36;
  verdict: string;
  kootas: AshtakootaKoota[];
}

const SIGN_VARNA = [2, 1, 0, 3, 2, 1, 0, 3, 2, 1, 0, 3]; // Brahmin=3, Kshatriya=2, Vaishya=1, Shudra=0
const SIGN_ELEMENT = [0, 1, 2, 3, 0, 1, 2, 3, 0, 1, 2, 3];
const NAK_NADI = Array.from({ length: 27 }, (_, i) => [0, 1, 2][i % 3]);
const NAK_GANA = [0, 1, 2, 1, 0, 1, 0, 0, 2, 2, 1, 1, 0, 2, 0, 2, 0, 2, 2, 1, 1, 0, 2, 2, 1, 1, 0];

export function calculateAshtakoota36(chartA: VedicChart, chartB: VedicChart): AshtakootaResult {
  const sA = ZODIAC_SIGNS.indexOf(chartA.moonSign as (typeof ZODIAC_SIGNS)[number]);
  const sB = ZODIAC_SIGNS.indexOf(chartB.moonSign as (typeof ZODIAC_SIGNS)[number]);
  const nA = Math.max(0, NAKSHATRAS.indexOf(chartA.moonNakshatra as (typeof NAKSHATRAS)[number]));
  const nB = Math.max(0, NAKSHATRAS.indexOf(chartB.moonNakshatra as (typeof NAKSHATRAS)[number]));

  const varna = SIGN_VARNA[sA] >= SIGN_VARNA[sB] ? 1 : 0.5;
  const vashya = sA === sB ? 2 : SIGN_ELEMENT[sA] === SIGN_ELEMENT[sB] ? 2 : 1;
  const taraDiff = (nB - nA + 27) % 9;
  const tara = [0, 2, 4, 6, 8].includes(taraDiff) ? 3 : 1.5;
  const yoni = nA === nB ? 4 : Math.abs(nA - nB) % 4 === 0 ? 3 : 2;
  const maitri = SIGN_LORDS[sA] === SIGN_LORDS[sB] ? 5 : SIGN_ELEMENT[sA] === SIGN_ELEMENT[sB] ? 4 : 3;
  const gana = NAK_GANA[nA] === NAK_GANA[nB] ? 6 : Math.abs(NAK_GANA[nA] - NAK_GANA[nB]) === 1 ? 5 : 2;
  const bhakootDist = ((sB - sA + 12) % 12) + 1;
  const bhakoot = [2, 12, 6, 8].includes(bhakootDist) ? 0 : 7;
  const nadi = NAK_NADI[nA] !== NAK_NADI[nB] ? 8 : 0;

  const kootas: AshtakootaKoota[] = [
    { name: 'Varna', maxPoints: 1, points: varna, note: 'Shared values & outlook' },
    { name: 'Vashya', maxPoints: 2, points: vashya, note: 'Natural comfort & mutual support' },
    { name: 'Tara', maxPoints: 3, points: tara, note: 'Everyday rhythm & flow' },
    { name: 'Yoni', maxPoints: 4, points: yoni, note: 'Warmth & emotional temperament' },
    { name: 'Graha Maitri', maxPoints: 5, points: maitri, note: 'Friendship & mental rapport' },
    { name: 'Gana', maxPoints: 6, points: gana, note: 'Day-to-day lifestyle harmony' },
    { name: 'Bhakoot', maxPoints: 7, points: bhakoot, note: 'Long-term growth balance' },
    { name: 'Nadi', maxPoints: 8, points: nadi, note: 'Complementary vitality & balance' },
  ];

  const total = Number(kootas.reduce((acc, k) => acc + k.points, 0).toFixed(1));
  const verdict =
    total >= 25
      ? 'Strong natural harmony and supportive communication.'
      : total >= 18
      ? 'Balanced match — thrives with openness, kindness, and shared goals.'
      : 'Different rhythms — constructive conversation helps bridge perspectives calmly.';

  return { totalPoints: total, maxPoints: 36, verdict, kootas };
}
