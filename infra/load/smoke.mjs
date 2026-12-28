import { performance } from 'node:perf_hooks';
import { calculateVedicChart } from '../../packages/astrology/dist/index.js';

const iterations = 200;
const times = [];
for (let i = 0; i < iterations; i++) {
  const t0 = performance.now();
  calculateVedicChart({
    dob: '1990-08-15',
    tob: '10:30',
    latitude: 28.6139,
    longitude: 77.209,
    ianaTimezone: 'Asia/Kolkata',
  });
  times.push(performance.now() - t0);
}
times.sort((a, b) => a - b);
const p50 = times[Math.floor(iterations * 0.5)];
const p95 = times[Math.floor(iterations * 0.95)];
const p99 = times[Math.floor(iterations * 0.99)];
console.log(`Kundli Calc Smoke (${iterations} runs): p50=${p50.toFixed(2)}ms | p95=${p95.toFixed(2)}ms | p99=${p99.toFixed(2)}ms`);
