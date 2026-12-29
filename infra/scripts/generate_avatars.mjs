/**
 * Optional one-shot script to populate real licensed human portraits into:
 *   apps/web-mobile/public/avatars/<slug>.jpg
 *
 * Uses Pexels official API (free API key at https://www.pexels.com/api/).
 * Never scrapes Google Images or copyrighted sites.
 *
 * Usage:
 *   PEXELS_API_KEY=your_key node infra/scripts/generate_avatars.mjs
 */
import fs from 'node:fs';
import path from 'node:path';

const API_KEY = process.env.PEXELS_API_KEY || '';
if (!API_KEY) {
  console.error('Missing PEXELS_API_KEY. Get a free key at https://www.pexels.com/api/ and rerun.');
  process.exit(1);
}

const OUT_DIR = path.resolve('apps/web-mobile/public/avatars');
fs.mkdirSync(OUT_DIR, { recursive: true });

// 9 flagship female + 141 generated female = 150 (75%)
const FEMALE_SLUGS = [
  'positive-saathi', 'vastu-meera', 'numerology-nandini', 'tarot-tara',
  'family-kavya', 'prashna-ananya', 'love-guru-aaruhi', 'reiki-shanti', 'fengshui-lin',
  ...Array.from({ length: 141 }, (_, i) => `ai-expert-${String(18 + i).padStart(3, '0')}`),
];

// 8 flagship male + 42 generated male = 50 (25%)
const MALE_SLUGS = [
  'vedic-guru-aarav', 'career-guide-dev', 'kp-vivek', 'lalkitab-raghav',
  'panchang-somesh', 'student-rohan', 'horary-vikram', 'nadi-siddharth',
  ...Array.from({ length: 42 }, (_, i) => `ai-expert-${String(159 + i).padStart(3, '0')}`),
];

async function fetchPool(query, needed) {
  const urls = [];
  for (let page = 1; urls.length < needed && page <= 5; page++) {
    const res = await fetch(
      `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=80&page=${page}`,
      { headers: { Authorization: API_KEY } },
    );
    if (!res.ok) throw new Error(`Pexels API HTTP ${res.status}`);
    const data = await res.json();
    for (const p of data.photos || []) {
      if (p.src?.medium) urls.push(p.src.medium);
      if (urls.length >= needed) break;
    }
  }
  return urls;
}

async function downloadMissing(slugs, urls) {
  let saved = 0;
  for (let i = 0; i < slugs.length; i++) {
    const target = path.join(OUT_DIR, `${slugs[i]}.jpg`);
    if (fs.existsSync(target)) continue;
    const url = urls[i % urls.length];
    if (!url) continue;
    const r = await fetch(url);
    if (r.ok) {
      fs.writeFileSync(target, Buffer.from(await r.arrayBuffer()));
      saved += 1;
    }
  }
  return saved;
}

const femaleUrls = await fetchPool('indian woman portrait headshot warm smile', FEMALE_SLUGS.length);
const maleUrls = await fetchPool('indian man portrait headshot warm smile', MALE_SLUGS.length);
const fSaved = await downloadMissing(FEMALE_SLUGS, femaleUrls);
const mSaved = await downloadMissing(MALE_SLUGS, maleUrls);
console.log(`Done! Saved ${fSaved} female + ${mSaved} male portraits to ${OUT_DIR}`);
