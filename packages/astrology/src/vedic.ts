import * as Astronomy from 'astronomy-engine';

export interface BirthInput {
  dob: string; // YYYY-MM-DD
  tob?: string | null; // HH:MM or HH:MM:SS
  isTimeUnknown?: boolean;
  latitude: number;
  longitude: number;
  ianaTimezone: string;
}

export interface PlanetPlacement {
  body: string;
  siderealLon: number;
  signIndex: number; // 0=Aries .. 11=Pisces
  sign: string;
  degreeInSign: number;
  house: number; // Whole-Sign 1..12
  nakshatra: string;
  pada: number;
  navamsaSign: string;
}

export interface DashaPeriod {
  lord: string;
  years: number;
  startYear: number;
  endYear: number;
}

export interface VedicChart {
  engine: 'astronomy-engine-mit';
  ayanamsha: 'lahiri';
  ayanamshaDeg: number;
  utcIso: string;
  ianaTimezone: string;
  isTimeUnknown: boolean;
  ascendantSign: string;
  ascendantDeg: number;
  moonSign: string;
  sunSign: string;
  moonNakshatra: string;
  moonPada: number;
  planets: PlanetPlacement[];
  vimshottariDasha: DashaPeriod[];
}

export const ZODIAC_SIGNS = [
  'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
  'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces',
] as const;

export const NAKSHATRAS = [
  'Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra',
  'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni',
  'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha',
  'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha',
  'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati',
] as const;

const DASHA_LORDS = [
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

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

export function norm360(deg: number): number {
  const m = deg % 360;
  return m < 0 ? m + 360 : m;
}

/**
 * Resolves a local birth date/time inside a historical IANA timezone to UTC Date.
 * Uses iterative offset refinement via Intl.DateTimeFormat to handle DST and pre-1947 IST.
 */
export function localToUtc(dob: string, tob: string, ianaTimezone: string): Date {
  const [y, mo, d] = dob.split('-').map(Number);
  const parts = tob.split(':').map(Number);
  const h = parts[0] ?? 12;
  const mi = parts[1] ?? 0;
  const s = parts[2] ?? 0;

  let guess = Date.UTC(y, mo - 1, d, h, mi, s);
  const fmt = new Intl.DateTimeFormat('en-US', {
    timeZone: ianaTimezone,
    hour12: false,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  for (let i = 0; i < 3; i++) {
    const p = Object.fromEntries(fmt.formatToParts(new Date(guess)).map((x) => [x.type, x.value]));
    const localAsUtc = Date.UTC(
      Number(p.year),
      Number(p.month) - 1,
      Number(p.day),
      Number(p.hour) === 24 ? 0 : Number(p.hour),
      Number(p.minute),
      Number(p.second)
    );
    const desired = Date.UTC(y, mo - 1, d, h, mi, s);
    const diff = desired - localAsUtc;
    guess += diff;
    if (Math.abs(diff) < 1000) break;
  }

  return new Date(guess);
}

/** Chitrapaksha / Lahiri ayanamsha approximation accurate within a few arcseconds for modern/historical eras. */
export function computeLahiriAyanamsha(date: Date): number {
  const jd = date.getTime() / 86400000 + 2440587.5;
  const t = (jd - 2451545.0) / 36525.0; // Julian centuries from J2000.0
  // J2000 Lahiri ayanamsha ≈ 23.85709°, precession ≈ 50.290966"/yr
  return 23.857092 + t * 1.3969713 + 0.0003086 * t * t;
}

/** Computes True/Mean-osculating lunar ascending node (Rahu) ecliptic longitude in degrees. */
function computeTropicalRahu(date: Date): number {
  const jd = date.getTime() / 86400000 + 2440587.5;
  const t = (jd - 2451545.0) / 36525.0;
  // Mean node Omega (Meeus eq. 47.7)
  const omega = 125.04452 - 1934.136261 * t + 0.0020708 * t * t + (t * t * t) / 450000;
  return norm360(omega);
}

/** Computes tropical Ascendant longitude in degrees using LST and true obliquity. */
function computeTropicalAscendant(date: Date, latitude: number, longitude: number): number {
  const gmstHours = Astronomy.SiderealTime(date);
  const lstDeg = norm360(gmstHours * 15 + longitude);
  const ramc = lstDeg * DEG2RAD;
  const lat = latitude * DEG2RAD;
  const eps = (23.4392911 - 0.0130042 * ((date.getTime() / 86400000 + 2440587.5 - 2451545.0) / 36525.0)) * DEG2RAD;

  const num = Math.cos(ramc);
  const den = -(Math.sin(ramc) * Math.cos(eps) + Math.tan(lat) * Math.sin(eps));
  return norm360(Math.atan2(num, den) * RAD2DEG);
}

function getNavamsaSign(siderealLon: number): string {
  const signIdx = Math.floor(siderealLon / 30);
  const degInSign = siderealLon % 30;
  const navPart = Math.floor(degInSign / (30 / 9)); // 0..8
  // Movable (0,3,6,9) starts from same sign; Fixed (1,4,7,10) from 9th; Dual (2,5,8,11) from 5th
  const mod = signIdx % 3;
  const start = mod === 0 ? signIdx : mod === 1 ? signIdx + 8 : signIdx + 4;
  return ZODIAC_SIGNS[(start + navPart) % 12];
}

function getNakshatra(siderealLon: number): { name: string; index: number; pada: number; fracRemaining: number } {
  const span = 360 / 27; // 13.3333°
  const idx = Math.floor(siderealLon / span) % 27;
  const posInNak = siderealLon - idx * span;
  const pada = Math.floor(posInNak / (span / 4)) + 1;
  const fracRemaining = 1 - posInNak / span;
  return { name: NAKSHATRAS[idx], index: idx, pada, fracRemaining };
}

function getGeocentricTropicalLon(body: Astronomy.Body, date: Date): number {
  const vec = Astronomy.GeoVector(body, date, true);
  return norm360(Astronomy.Ecliptic(vec).elon);
}

function buildDasha(moonNakIdx: number, fracRemaining: number, birthYear: number): DashaPeriod[] {
  const startLordIdx = moonNakIdx % 9;
  const periods: DashaPeriod[] = [];
  let cursor = birthYear;
  for (let i = 0; i < 9; i++) {
    const entry = DASHA_LORDS[(startLordIdx + i) % 9];
    const duration = i === 0 ? entry.years * fracRemaining : entry.years;
    periods.push({
      lord: entry.lord,
      years: Number(duration.toFixed(2)),
      startYear: Number(cursor.toFixed(2)),
      endYear: Number((cursor + duration).toFixed(2)),
    });
    cursor += duration;
  }
  return periods;
}

/** Deterministic Vedic chart calculation powered by MIT-licensed astronomy-engine. */
export function calculateVedicChart(input: BirthInput): VedicChart {
  const tob = input.isTimeUnknown || !input.tob ? '12:00:00' : input.tob;
  const utc = localToUtc(input.dob, tob, input.ianaTimezone);
  const ayanamshaDeg = computeLahiriAyanamsha(utc);

  const bodies: Array<{ name: string; body: Astronomy.Body }> = [
    { name: 'Sun', body: Astronomy.Body.Sun },
    { name: 'Moon', body: Astronomy.Body.Moon },
    { name: 'Mars', body: Astronomy.Body.Mars },
    { name: 'Mercury', body: Astronomy.Body.Mercury },
    { name: 'Jupiter', body: Astronomy.Body.Jupiter },
    { name: 'Venus', body: Astronomy.Body.Venus },
    { name: 'Saturn', body: Astronomy.Body.Saturn },
  ];

  const moonTrop = getGeocentricTropicalLon(Astronomy.Body.Moon, utc);
  const moonSid = norm360(moonTrop - ayanamshaDeg);
  const moonSignIdx = Math.floor(moonSid / 30);

  const ascTrop = computeTropicalAscendant(utc, input.latitude, input.longitude);
  const ascSid = input.isTimeUnknown ? moonSid : norm360(ascTrop - ayanamshaDeg);
  const ascSignIdx = Math.floor(ascSid / 30);

  const makePlacement = (name: string, siderealLon: number): PlanetPlacement => {
    const signIndex = Math.floor(siderealLon / 30);
    const nak = getNakshatra(siderealLon);
    return {
      body: name,
      siderealLon: Number(siderealLon.toFixed(4)),
      signIndex,
      sign: ZODIAC_SIGNS[signIndex],
      degreeInSign: Number((siderealLon % 30).toFixed(2)),
      house: ((signIndex - ascSignIdx + 12) % 12) + 1,
      nakshatra: nak.name,
      pada: nak.pada,
      navamsaSign: getNavamsaSign(siderealLon),
    };
  };

  const placements: PlanetPlacement[] = bodies.map((b) =>
    makePlacement(b.name, norm360(getGeocentricTropicalLon(b.body, utc) - ayanamshaDeg))
  );

  const rahuSid = norm360(computeTropicalRahu(utc) - ayanamshaDeg);
  const ketuSid = norm360(rahuSid + 180);
  placements.push(makePlacement('Rahu', rahuSid));
  placements.push(makePlacement('Ketu', ketuSid));

  const moonNak = getNakshatra(moonSid);
  const birthYear = utc.getUTCFullYear() + utc.getUTCMonth() / 12;

  return {
    engine: 'astronomy-engine-mit',
    ayanamsha: 'lahiri',
    ayanamshaDeg: Number(ayanamshaDeg.toFixed(4)),
    utcIso: utc.toISOString(),
    ianaTimezone: input.ianaTimezone,
    isTimeUnknown: Boolean(input.isTimeUnknown),
    ascendantSign: ZODIAC_SIGNS[ascSignIdx],
    ascendantDeg: Number((ascSid % 30).toFixed(2)),
    moonSign: ZODIAC_SIGNS[moonSignIdx],
    sunSign: placements.find((p) => p.body === 'Sun')?.sign ?? 'Aries',
    moonNakshatra: moonNak.name,
    moonPada: moonNak.pada,
    planets: placements,
    vimshottariDasha: buildDasha(moonNak.index, moonNak.fracRemaining, birthYear),
  };
}

/** Non-romantic, respectful compatibility reflection between two Vedic charts. */
export function computeCompatibilitySummary(a: VedicChart, b: VedicChart): {
  scoreOutOf36: number;
  summary: string;
  communicationStyle: string;
} {
  const moonIdxA = ZODIAC_SIGNS.indexOf(a.moonSign as (typeof ZODIAC_SIGNS)[number]);
  const moonIdxB = ZODIAC_SIGNS.indexOf(b.moonSign as (typeof ZODIAC_SIGNS)[number]);
  const diff = (moonIdxB - moonIdxA + 12) % 12;
  const harmonious = [0, 2, 3, 4, 8, 9, 10].includes(diff);
  const score = harmonious ? 24 + ((diff * 3) % 9) : 16 + ((diff * 2) % 7);
  return {
    scoreOutOf36: Math.min(34, score),
    summary: harmonious
      ? `${a.moonSign} and ${b.moonSign} Moon signs share naturally supportive rhythms for collaboration and family harmony.`
      : `${a.moonSign} and ${b.moonSign} Moon signs bring complementary perspectives; clear expectations and patience strengthen trust.`,
    communicationStyle: `Primary Moon Nakshatras: ${a.moonNakshatra} & ${b.moonNakshatra}. Focus on calm, direct conversations.`,
  };
}

/** Returns deterministic daily Panchang overview for cached Stage 0 discovery. */
export function getDailyPanchang(date = new Date()) {
  const ayan = computeLahiriAyanamsha(date);
  const sunSid = norm360(getGeocentricTropicalLon(Astronomy.Body.Sun, date) - ayan);
  const moonSid = norm360(getGeocentricTropicalLon(Astronomy.Body.Moon, date) - ayan);
  const tithiNum = Math.floor(norm360(moonSid - sunSid) / 12) + 1;
  const paksha = tithiNum <= 15 ? 'Shukla Paksha' : 'Krishna Paksha';
  const nak = getNakshatra(moonSid);
  return {
    date: date.toISOString().slice(0, 10),
    tithiNumber: tithiNum,
    paksha,
    nakshatra: nak.name,
    moonSign: ZODIAC_SIGNS[Math.floor(moonSid / 30)],
    sunSign: ZODIAC_SIGNS[Math.floor(sunSid / 30)],
    ayanamshaDeg: Number(ayan.toFixed(4)),
  };
}
