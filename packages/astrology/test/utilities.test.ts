import { describe, expect, it } from 'vitest';
import {
  calculateVedicChart,
  calculateShodashvarga,
  SHODASHVARGA_CODES,
  calculateBhavaChalit,
  calculateAshtakvarga,
  calculateSadeSatiAndMangal,
  calculateKpLite,
  calculateLalKitabChart,
  calculateLoShuGrid,
  calculateVarshaphal,
  calculateAshtakoota36,
  adjustChartAyanamsha,
} from '../src/index.js';

const sampleA = {
  dob: '1992-05-15',
  tob: '09:30',
  latitude: 28.6139,
  longitude: 77.209,
  ianaTimezone: 'Asia/Kolkata',
};

const sampleB = {
  dob: '1994-11-22',
  tob: '18:15',
  latitude: 19.076,
  longitude: 72.8777,
  ianaTimezone: 'Asia/Kolkata',
};

describe('AstroSage-parity deterministic utilities (v3.1)', () => {
  const chartA = calculateVedicChart(sampleA);
  const chartB = calculateVedicChart(sampleB);

  it('computes all 16 Shodashvarga divisional charts', () => {
    const vargas = calculateShodashvarga(chartA);
    expect(Object.keys(vargas)).toHaveLength(16);
    for (const code of SHODASHVARGA_CODES) {
      expect(vargas[code].Ascendant).toBeTruthy();
      expect(vargas[code].Sun).toBeTruthy();
      expect(vargas[code].Moon).toBeTruthy();
    }
  });

  it('computes Bhava Chalit 12 houses and Ashtakvarga summing to 337 points', () => {
    const bhava = calculateBhavaChalit(chartA);
    expect(bhava).toHaveLength(12);
    const av = calculateAshtakvarga(chartA);
    expect(av.sarva).toHaveLength(12);
    expect(av.totalPoints).toBe(337);
  });

  it('computes calm Sade Sati & Mangal factual placement', () => {
    const ss = calculateSadeSatiAndMangal(chartA, new Date('2026-12-29T00:00:00Z'));
    expect(['Not Active', 'Rising Phase', 'Peak Phase', 'Setting Phase']).toContain(ss.status);
    expect(ss.phases).toHaveLength(3);
    expect(ss.mangalFact.calmNote).not.toMatch(/curse|danger|death|divorce/i);
  });

  it('computes KP Lite cusps, sub-lords and 1-249 Horary lookup', () => {
    const kp = calculateKpLite(chartA, 108);
    expect(kp.cusps).toHaveLength(12);
    expect(kp.planets.length).toBeGreaterThanOrEqual(7);
    expect(kp.horary?.number).toBe(108);
    expect(kp.horary?.subLord).toBeTruthy();
  });

  it('switches ayanamsha cleanly between Lahiri, Raman and KP', () => {
    const raman = adjustChartAyanamsha(chartA, 'raman');
    const kp = adjustChartAyanamsha(chartA, 'kp');
    expect(raman.ayanamshaDeg).toBeLessThan(chartA.ayanamshaDeg);
    expect(kp.ayanamshaDeg).toBeLessThan(chartA.ayanamshaDeg);
  });

  it('computes Lal Kitab 12-house chart and deterministic Lo Shu Grid', () => {
    const lk = calculateLalKitabChart(chartA);
    expect(lk).toHaveLength(12);
    const ls = calculateLoShuGrid('1992-05-15');
    expect(ls.grid).toEqual([
      [4, 9, 2],
      [3, 5, 7],
      [8, 1, 6],
    ]);
    expect(ls.counts[1]).toBe(2);
    expect(ls.counts[9]).toBe(2);
    expect(ls.repeatingNumbers).toContain(1);
    expect(ls.missingNumbers).toContain(3);
  });

  it('computes Tajik Varshaphal solar return for 2027', () => {
    const v27 = calculateVarshaphal(sampleA, 2027);
    expect(v27.year).toBe(2027);
    expect(v27.solarReturnUtc.startsWith('2027-')).toBe(true);
    expect(v27.munthaHouse).toBeGreaterThanOrEqual(1);
    expect(v27.munthaHouse).toBeLessThanOrEqual(12);
  });

  it('computes 36-Guna Ashtakoota matching with calm feedback', () => {
    const match = calculateAshtakoota36(chartA, chartB);
    expect(match.maxPoints).toBe(36);
    expect(match.kootas).toHaveLength(8);
    expect(match.kootas.reduce((s, k) => s + k.maxPoints, 0)).toBe(36);
    expect(match.totalPoints).toBeGreaterThanOrEqual(0);
    expect(match.totalPoints).toBeLessThanOrEqual(36);
  });
});
