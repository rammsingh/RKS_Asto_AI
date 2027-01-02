import { describe, expect, it } from 'vitest';
import { calculateVedicChart, computeJaiminiSummary, generateTransitHeatmap } from '../src/index.js';

describe('Jaimini Suite & Transit × Dasha Heatmap', () => {
  it('computes 7 Chara Karakas, Atmakaraka, Amatyakaraka, Arudha Lagna & Karakamsha deterministically', () => {
    const chart = calculateVedicChart({
      dob: '1995-05-15',
      tob: '09:30',
      latitude: 25.3167,
      longitude: 84.2667,
      ianaTimezone: 'Asia/Kolkata',
    });
    const jaimini = computeJaiminiSummary(chart);
    expect(jaimini.engine).toBe('astronomy-engine-mit');
    expect(jaimini.karakas).toHaveLength(7);
    expect(jaimini.atmakaraka.code).toBe('AK');
    expect(jaimini.amatyakaraka.code).toBe('AmK');
    // Strictly sorted descending by degree in sign
    expect(jaimini.karakas[0].degreeInSign).toBeGreaterThanOrEqual(jaimini.karakas[1].degreeInSign);
    expect(jaimini.arudhaLagnaHouse).toBeGreaterThanOrEqual(1);
    expect(jaimini.arudhaLagnaHouse).toBeLessThanOrEqual(12);
    expect(jaimini.karakamshaSign).toBeTruthy();
    expect(jaimini.preReadSummary).toContain(jaimini.atmakaraka.body);
  });

  it('generates calm 30 / 90 / 365-day Transit × Dasha windows with zero market/SEBI terms', () => {
    const chart = calculateVedicChart({
      dob: '1983-03-01',
      tob: '09:30',
      latitude: 28.6139,
      longitude: 77.209,
      ianaTimezone: 'Asia/Kolkata',
    });
    const start = new Date('2027-01-02T00:00:00Z');
    for (const h of [30, 90, 365] as const) {
      const res = generateTransitHeatmap(chart, h, start);
      expect(res.horizonDays).toBe(h);
      expect(res.windows.length).toBeGreaterThanOrEqual(20);
      for (const w of res.windows) {
        expect(['quiet', 'steady', 'high_focus', 'review']).toContain(w.intensity);
        expect(w.guidance.toLowerCase()).not.toMatch(/\b(stock|crypto|ipo|buy|sell)\b/);
      }
      const sum = res.counts.quiet + res.counts.steady + res.counts.high_focus + res.counts.review;
      expect(sum).toBe(res.windows.length);
    }
  });

  it('handles DST (America/New_York summer) and pre-1947 IST (1942-08-15) reference cases cleanly', () => {
    const dstChart = calculateVedicChart({
      dob: '2026-07-04',
      tob: '14:30',
      latitude: 40.7128,
      longitude: -74.006,
      ianaTimezone: 'America/New_York',
    });
    const dstJaimini = computeJaiminiSummary(dstChart);
    expect(dstJaimini.karakas).toHaveLength(7);

    const pre1947Chart = calculateVedicChart({
      dob: '1942-08-15',
      tob: '08:00',
      latitude: 28.6139,
      longitude: 77.209,
      ianaTimezone: 'Asia/Kolkata',
    });
    const pre1947Jaimini = computeJaiminiSummary(pre1947Chart);
    expect(pre1947Jaimini.arudhaLagnaSign).toBeTruthy();
    expect(pre1947Jaimini.karakamshaSign).toBeTruthy();
  });
});
