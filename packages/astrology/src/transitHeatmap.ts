import { calculateVedicChart, ZODIAC_SIGNS, type VedicChart } from './vedic.js';

export type WindowIntensity = 'quiet' | 'steady' | 'high_focus' | 'review';

export interface TransitWindowEntry {
  date: string; // YYYY-MM-DD
  moonTransitSign: string;
  moonHouseFromNatal: number;
  jupiterHouseFromNatal: number;
  saturnHouseFromNatal: number;
  dashaLord: string;
  intensity: WindowIntensity;
  guidance: string;
}

export interface TransitHeatmapResult {
  horizonDays: 30 | 90 | 365;
  dashaLord: string;
  windows: TransitWindowEntry[];
  counts: Record<WindowIntensity, number>;
  disclaimer: string;
}

const HOUSE_INTENSITY: Record<number, { intensity: WindowIntensity; guidance: string }> = {
  1: { intensity: 'high_focus', guidance: 'Clear self-direction — good for setting intentions and visible initiatives.' },
  2: { intensity: 'steady', guidance: 'Calm practical planning, household discussions, and steady pacing.' },
  3: { intensity: 'high_focus', guidance: 'Productive for communication, interviews, writing, and short follow-ups.' },
  4: { intensity: 'quiet', guidance: 'Prioritize home comfort, inner calm, and restorative rest.' },
  5: { intensity: 'steady', guidance: 'Supportive for creative work, study, and thoughtful planning.' },
  6: { intensity: 'high_focus', guidance: 'Strong window for clearing backlogs and disciplined routines.' },
  7: { intensity: 'steady', guidance: 'Smooth collaboration when paired with patient listening.' },
  8: { intensity: 'review', guidance: 'Slow down major commitments; ideal for research and quiet review.' },
  9: { intensity: 'steady', guidance: 'Favourable for learning, mentorship, and big-picture reflection.' },
  10: { intensity: 'high_focus', guidance: 'Peak focus for career milestones and structured execution.' },
  11: { intensity: 'steady', guidance: 'Supportive for networking, community, and reviewing long-term goals.' },
  12: { intensity: 'quiet', guidance: 'Lighter pace recommended — reflection, sleep, and winding down loose ends.' },
};

function signHouseFrom(natalSign: string, transitSign: string): number {
  const nIdx = ZODIAC_SIGNS.indexOf(natalSign as (typeof ZODIAC_SIGNS)[number]);
  const tIdx = ZODIAC_SIGNS.indexOf(transitSign as (typeof ZODIAC_SIGNS)[number]);
  if (nIdx === -1 || tIdx === -1) return 1;
  return ((tIdx - nIdx + 12) % 12) + 1;
}

/**
 * Generates deterministic 30 / 90 / 365-day Transit × Dasha Decision Windows.
 * - Uses MIT astronomy-engine only (zero LLM cost).
 * - Samples daily for 30d, every 3 days for 90d, and every 7 days for 365d for crisp performance.
 * - Strictly calm, reflective labels (zero guaranteed outcomes or market/SEBI signals).
 */
export function generateTransitHeatmap(
  natalChart: VedicChart,
  horizonDays: 30 | 90 | 365 = 30,
  startDate: Date = new Date(),
): TransitHeatmapResult {
  const stepDays = horizonDays === 30 ? 1 : horizonDays === 90 ? 3 : 7;
  const dashaLord = natalChart.vimshottariDasha?.[0]?.lord ?? 'Saturn';
  const windows: TransitWindowEntry[] = [];
  const counts: Record<WindowIntensity, number> = {
    quiet: 0,
    steady: 0,
    high_focus: 0,
    review: 0,
  };

  for (let offset = 0; offset < horizonDays; offset += stepDays) {
    const dt = new Date(startDate.getTime() + offset * 86_400_000);
    const isoDate = dt.toISOString().slice(0, 10);
    const transit = calculateVedicChart({
      dob: isoDate,
      tob: '12:00',
      latitude: 28.6139,
      longitude: 77.209,
      ianaTimezone: 'Asia/Kolkata',
    });

    const moonHouse = signHouseFrom(natalChart.moonSign, transit.moonSign);
    const jupPlanet = transit.planets.find((p) => p.body === 'Jupiter');
    const satPlanet = transit.planets.find((p) => p.body === 'Saturn');
    const jupHouse = jupPlanet ? signHouseFrom(natalChart.moonSign, jupPlanet.sign) : 1;
    const satHouse = satPlanet ? signHouseFrom(natalChart.moonSign, satPlanet.sign) : 1;

    const base = HOUSE_INTENSITY[moonHouse] ?? HOUSE_INTENSITY[2];
    counts[base.intensity] += 1;

    windows.push({
      date: isoDate,
      moonTransitSign: transit.moonSign,
      moonHouseFromNatal: moonHouse,
      jupiterHouseFromNatal: jupHouse,
      saturnHouseFromNatal: satHouse,
      dashaLord,
      intensity: base.intensity,
      guidance: base.guidance,
    });
  }

  return {
    horizonDays,
    dashaLord,
    windows,
    counts,
    disclaimer:
      'Reflective timing windows derived deterministically from Moon, Jupiter, Saturn transits and Vimshottari Dasha — not guaranteed predictions or financial/market advice.',
  };
}
