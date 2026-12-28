import { describe, expect, it } from 'vitest';
import { calculateVedicChart, computeCompatibilitySummary, getDailyPanchang, localToUtc } from '../src/index.js';

const REFERENCE_CHARTS = [
  { label: 'New Delhi modern', dob: '1990-08-15', tob: '10:30', latitude: 28.6139, longitude: 77.209, ianaTimezone: 'Asia/Kolkata' },
  { label: 'Mumbai modern', dob: '1995-03-21', tob: '06:15', latitude: 19.076, longitude: 72.8777, ianaTimezone: 'Asia/Kolkata' },
  { label: 'Pre-1947 IST (Calcutta)', dob: '1945-06-10', tob: '14:00', latitude: 22.5726, longitude: 88.3639, ianaTimezone: 'Asia/Kolkata' },
  { label: 'New York Summer DST', dob: '1988-07-04', tob: '20:45', latitude: 40.7128, longitude: -74.006, ianaTimezone: 'America/New_York' },
  { label: 'New York Winter EST', dob: '1992-01-15', tob: '08:00', latitude: 40.7128, longitude: -74.006, ianaTimezone: 'America/New_York' },
  { label: 'London Summer BST', dob: '1993-07-20', tob: '15:30', latitude: 51.5072, longitude: -0.1276, ianaTimezone: 'Europe/London' },
  { label: 'London Winter GMT', dob: '1985-12-01', tob: '23:10', latitude: 51.5072, longitude: -0.1276, ianaTimezone: 'Europe/London' },
  { label: 'Bengaluru night birth', dob: '2000-11-11', tob: '22:05', latitude: 12.9716, longitude: 77.5946, ianaTimezone: 'Asia/Kolkata' },
  { label: 'San Francisco PDT', dob: '1998-09-09', tob: '09:20', latitude: 37.7749, longitude: -122.4194, ianaTimezone: 'America/Los_Angeles' },
  { label: 'Unknown birth time (Chandra Lagna)', dob: '1991-04-14', isTimeUnknown: true, latitude: 26.9124, longitude: 75.7873, ianaTimezone: 'Asia/Kolkata' },
];

describe('MIT astronomy-engine Vedic calculator', () => {
  it('computes all 10 diverse reference charts cleanly', () => {
    for (const c of REFERENCE_CHARTS) {
      const chart = calculateVedicChart(c);
      expect(chart.engine).toBe('astronomy-engine-mit');
      expect(chart.ayanamsha).toBe('lahiri');
      expect(chart.planets).toHaveLength(9); // Sun..Saturn + Rahu + Ketu
      expect(chart.vimshottariDasha).toHaveLength(9);
      const rahu = chart.planets.find((p) => p.body === 'Rahu')!;
      const ketu = chart.planets.find((p) => p.body === 'Ketu')!;
      const sep = Math.abs(((ketu.siderealLon - rahu.siderealLon) + 360) % 360);
      expect(sep).toBeCloseTo(180, 2);
      if (c.isTimeUnknown) {
        expect(chart.ascendantSign).toBe(chart.moonSign);
      }
    }
  });

  it('handles US DST offset correctly (EDT = UTC-4, EST = UTC-5)', () => {
    expect(localToUtc('2026-07-04', '12:00', 'America/New_York').toISOString()).toBe('2026-07-04T16:00:00.000Z');
    expect(localToUtc('2026-01-15', '12:00', 'America/New_York').toISOString()).toBe('2026-01-15T17:00:00.000Z');
  });

  it('produces non-romantic compatibility insight and daily panchang', () => {
    const a = calculateVedicChart(REFERENCE_CHARTS[0]);
    const b = calculateVedicChart(REFERENCE_CHARTS[1]);
    const comp = computeCompatibilitySummary(a, b);
    expect(comp.scoreOutOf36).toBeGreaterThanOrEqual(16);
    expect(comp.scoreOutOf36).toBeLessThanOrEqual(34);
    const p = getDailyPanchang(new Date('2026-12-28T06:00:00Z'));
    expect(p.tithiNumber).toBeGreaterThanOrEqual(1);
    expect(p.tithiNumber).toBeLessThanOrEqual(30);
  });
});
