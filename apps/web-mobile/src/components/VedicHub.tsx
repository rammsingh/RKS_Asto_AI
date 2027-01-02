import { useEffect, useState } from 'react';
import {
  CalendarDays,
  Sparkles,
  Sun,
  BookOpen,
  Compass,
  HeartHandshake,
  Calculator,
  Orbit,
  Star,
  Leaf,
} from 'lucide-react';
import {
  INDIAN_CALENDAR_2027,
  MONTHS_2027,
  type CalendarCategory,
} from '../data/indianCalendar2027';
import {
  LAL_KITAB_REMEDIES,
  GOCHAR_TRANSITS_2027,
  RASHI_PROFILES,
} from '../data/vedicHubData';
import { PlaceAutocomplete, type SelectedPlace } from './PlaceAutocomplete';
import { AdSlot } from './AdSlot';
import { AdvancedChartLab } from './AdvancedChartLab';
import { JaiminiTransitCard } from './JaiminiTransitCard';

export type HubSection =
  | 'kundli'
  | 'matching'
  | 'panchang'
  | 'calendar'
  | 'festivals'
  | 'gochar'
  | 'rashi'
  | 'lalkitab'
  | 'wellness'
  | 'calculators';

interface KundliResult {
  ascendantSign?: string;
  moonSign?: string;
  sunSign?: string;
  moonNakshatra?: string;
  moonPada?: number;
  navamsaAscendant?: string;
  vimshottariDasha?: { currentMahadasha?: string };
}

interface VedicHubProps {
  initialSection: HubSection;
  panchang: Record<string, string | number> | null;
  userId?: string | null;
  onSectionChange?: (section: HubSection) => void;
  onAskAi: (prompt: string) => void;
  onAskAiPersona?: (slug: string, prompt: string) => void;
  onSaveToVault: (name: string, dob: string, place: string) => void;
}

const SAMPLE_CITIES = [
  { name: 'New Delhi', lat: 28.6139, lon: 77.209, tz: 'Asia/Kolkata' },
  { name: 'Mumbai', lat: 19.076, lon: 72.8777, tz: 'Asia/Kolkata' },
  { name: 'Bengaluru', lat: 12.9716, lon: 77.5946, tz: 'Asia/Kolkata' },
  { name: 'Kolkata', lat: 22.5726, lon: 88.3639, tz: 'Asia/Kolkata' },
  { name: 'London', lat: 51.5074, lon: -0.1278, tz: 'Europe/London' },
  { name: 'New York', lat: 40.7128, lon: -74.006, tz: 'America/New_York' },
];

function computeLifePath(dob: string): number | null {
  const digits = dob.replace(/\D/g, '').split('').map(Number);
  if (digits.length < 8) return null;
  let sum = digits.reduce((a, b) => a + b, 0);
  while (sum > 9 && sum !== 11 && sum !== 22) {
    sum = String(sum).split('').map(Number).reduce((a, b) => a + b, 0);
  }
  return sum;
}

const LIFE_PATH_MEANING: Record<number, string> = {
  1: 'Independent initiative, fresh starts, and calm leadership.',
  2: 'Harmony, empathy, partnership, and patient listening.',
  3: 'Creative expression, joy, writing, and uplifting communication.',
  4: 'Practical discipline, steady foundations, and dependability.',
  5: 'Curiosity, adaptability, learning, and thoughtful exploration.',
  6: 'Care, family warmth, responsibility, and balanced home life.',
  7: 'Reflection, wisdom, research, and peaceful inner stillness.',
  8: 'Resilience, organization, fairness, and long-term stewardship.',
  9: 'Compassion, service, generosity, and big-picture perspective.',
  11: 'Intuitive inspiration paired with grounded everyday habits.',
  22: 'Visionary planning turned into practical, lasting contribution.',
};

export function VedicHub({
  initialSection,
  panchang,
  userId = null,
  onSectionChange,
  onAskAi,
  onAskAiPersona,
  onSaveToVault,
}: VedicHubProps) {
  const [section, setSection] = useState<HubSection>(initialSection);

  useEffect(() => {
    setSection(initialSection);
    if (initialSection === 'festivals') setCalMonth('all');
  }, [initialSection]);

  // Calendar / Festivals state
  const [calMonth, setCalMonth] = useState<number | 'all'>(0);
  const [calCategory, setCalCategory] = useState<'all' | CalendarCategory>(
    initialSection === 'festivals' ? 'festival' : 'all',
  );
  const [calQuery, setCalQuery] = useState('');

  // Free Kundli state
  const [kName, setKName] = useState('');
  const [kGender, setKGender] = useState<'Male' | 'Female'>('Male');
  const [kDob, setKDob] = useState('1995-05-15');
  const [kTob, setKTob] = useState('09:30');
  const [kCity, setKCity] = useState('New Delhi, Delhi, India');
  const [kCoords, setKCoords] = useState<{ lat: number; lon: number; tz: string }>({
    lat: 28.6139,
    lon: 77.209,
    tz: 'Asia/Kolkata',
  });
  const [kLoading, setKLoading] = useState(false);
  const [kError, setKError] = useState('');
  const [kResult, setKResult] = useState<KundliResult | null>(null);

  // Kundli Matching state
  const [mNameA, setMNameA] = useState('Person A');
  const [mRashiA, setMRashiA] = useState('aries');
  const [mNameB, setMNameB] = useState('Person B');
  const [mRashiB, setMRashiB] = useState('leo');
  const [mScore, setMScore] = useState<{ points: number; summary: string; tip: string } | null>(null);

  // Calculator state
  const [calcDob, setCalcDob] = useState('1995-05-15');

  // Panchang city selector
  const [pCity, setPCity] = useState('New Delhi');

  const subTabs: Array<{ id: HubSection; label: string; icon: typeof Sparkles }> = [
    { id: 'kundli', label: 'Free Kundli', icon: Compass },
    { id: 'matching', label: 'Matching', icon: HeartHandshake },
    { id: 'panchang', label: 'Panchang', icon: Sun },
    { id: 'calendar', label: '2027 Calendar', icon: CalendarDays },
    { id: 'festivals', label: 'Festivals', icon: Sparkles },
    { id: 'gochar', label: 'Gochar', icon: Orbit },
    { id: 'rashi', label: '12 Rashis', icon: Star },
    { id: 'lalkitab', label: 'Lal Kitab / Upay', icon: BookOpen },
    { id: 'wellness', label: 'Wellness', icon: Leaf },
    { id: 'calculators', label: 'Calculators', icon: Calculator },
  ];

  async function generateKundli() {
    setKError('');
    setKLoading(true);
    try {
      const res = await fetch('/api/kundli', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dob: kDob,
          tob: kTob,
          latitude: kCoords.lat,
          longitude: kCoords.lon,
          ianaTimezone: kCoords.tz,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setKError(data.error || 'Could not calculate chart. Please check date & time.');
      } else {
        setKResult(data);
      }
    } catch {
      setKError('Unable to reach server. Please ensure API is running.');
    } finally {
      setKLoading(false);
    }
  }

  function calculateMatchingPreview() {
    const a = RASHI_PROFILES.find((r) => r.id === mRashiA) ?? RASHI_PROFILES[0];
    const b = RASHI_PROFILES.find((r) => r.id === mRashiB) ?? RASHI_PROFILES[4];
    const sameElement = a.element === b.element;
    const complementary =
      (a.element === 'Fire' && b.element === 'Air') ||
      (a.element === 'Air' && b.element === 'Fire') ||
      (a.element === 'Earth' && b.element === 'Water') ||
      (a.element === 'Water' && b.element === 'Earth');
    const points = sameElement ? 29 : complementary ? 26 : a.id === b.id ? 27 : 21;
    const summary =
      points >= 26
        ? 'Natural warmth & supportive rhythm between Moon signs.'
        : 'Complementary differences — grows strong with patient communication.';
    setMScore({
      points,
      summary,
      tip: `For full 36-point Ashtakoot Guna Milan, add both full birth times in Family Circle or ask our AI Guide / 1-to-1 Expert.`,
    });
  }

  const effectiveCat = section === 'festivals' ? 'festival' : calCategory;
  const q = calQuery.trim().toLowerCase();
  const filteredEvents = INDIAN_CALENDAR_2027.filter((ev) => {
    if (section === 'calendar' && calMonth !== 'all' && ev.month !== calMonth) return false;
    if (effectiveCat !== 'all' && ev.category !== effectiveCat) return false;
    if (q && !`${ev.title} ${ev.hindi} ${ev.note} ${ev.dayLabel}`.toLowerCase().includes(q)) return false;
    return true;
  });

  const catMeta: Record<CalendarCategory, { label: string; badge: string }> = {
    festival: { label: 'Festival', badge: 'bg-amber-50 text-gold border-gold/25' },
    vrat: { label: 'Vrat / Ekadashi', badge: 'bg-amber-50 text-amber-700 border-amber-200' },
    lunar: { label: 'Purnima / Amavasya', badge: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
    national: { label: 'National Day', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  };

  const lp = computeLifePath(calcDob);

  return (
    <div className="space-y-6">
      {/* Sub-navigation bar */}
      <div className="flex flex-wrap gap-1.5 rounded-2xl border border-gold/20 bg-slatecard p-2 shadow-sm">
        {subTabs.map((t) => {
          const Icon = t.icon;
          const active = section === t.id;
          return (
            <button
              key={t.id}
              onClick={() => {
                setSection(t.id);
                onSectionChange?.(t.id);
                if (t.id === 'festivals') setCalMonth('all');
              }}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                active ? 'bg-gold text-white shadow-sm' : 'text-muted hover:bg-obsidian hover:text-ivory'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* 1. FREE KUNDLI */}
      {section === 'kundli' && (
        <div className="space-y-5">
          <div className="rounded-3xl bg-gradient-to-br from-[#C62828] to-[#9E1F1F] p-6 text-white shadow-sm">
            <h1 className="text-2xl font-bold">Free Vedic Kundli (Birth Chart)</h1>
            <p className="mt-1 text-xs text-white/90 sm:text-sm">
              Generate your Lagna, Moon Sign, Nakshatra, and Navamsa (D9) insights instantly — simple and private.
            </p>
          </div>
          <div className="grid gap-5 lg:grid-cols-12">
            <div className="space-y-3 rounded-2xl border border-gold/20 bg-slatecard p-5 shadow-sm lg:col-span-5">
              <div className="text-sm font-semibold text-ivory">Get Your Kundli by Date of Birth</div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                <input
                  value={kName}
                  onChange={(e) => setKName(e.target.value)}
                  placeholder="Full Name (optional)"
                  className="min-h-[42px] rounded-xl border border-gold/20 bg-obsidian px-3 text-xs outline-none focus:border-gold sm:col-span-7"
                />
                <div className="flex overflow-hidden rounded-xl border border-gold/25 bg-obsidian sm:col-span-5">
                  {(['Male', 'Female'] as const).map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setKGender(g)}
                      className={`flex-1 py-2 text-xs font-semibold transition ${
                        kGender === g ? 'bg-gold text-white' : 'text-muted hover:text-ivory'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div><label className="mb-1 block text-[11px] text-muted">Date of Birth</label><input type="date" value={kDob} onChange={(e) => setKDob(e.target.value)} className="min-h-[42px] w-full rounded-xl border border-gold/20 bg-obsidian px-3 text-xs outline-none focus:border-gold" /></div>
                <div><label className="mb-1 block text-[11px] text-muted">Time of Birth</label><input type="time" value={kTob} onChange={(e) => setKTob(e.target.value)} className="min-h-[42px] w-full rounded-xl border border-gold/20 bg-obsidian px-3 text-xs outline-none focus:border-gold" /></div>
              </div>
              <div>
                <label className="mb-1 block text-[11px] text-muted">Place of Birth</label>
                <PlaceAutocomplete
                  value={kCity}
                  onChange={setKCity}
                  onSelectPlace={(p: SelectedPlace) =>
                    setKCoords({ lat: p.latitude, lon: p.longitude, tz: p.ianaTimezone })
                  }
                  placeholder="Type city, town, or village (e.g. Koath, Delhi)..."
                  className="min-h-[42px] w-full rounded-xl border border-gold/20 bg-obsidian pl-9 pr-3 text-xs text-ivory outline-none focus:border-gold"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={() => {
                    if (!navigator.geolocation) {
                      setKError('Location access is not supported on this browser.');
                      return;
                    }
                    setKError('');
                    navigator.geolocation.getCurrentPosition(
                      (pos) => {
                        const lat = Number(pos.coords.latitude.toFixed(4));
                        const lon = Number(pos.coords.longitude.toFixed(4));
                        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata';
                        setKCoords({ lat, lon, tz });
                        setKCity(`Current Location (${lat}, ${lon})`);
                      },
                      () => setKError('Please allow location permission or type your city manually.'),
                    );
                  }}
                  className="rounded-lg border border-gold/30 bg-white px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide text-gold hover:bg-elevated"
                >
                  Current Location
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const now = new Date();
                    const y = now.getFullYear();
                    const m = String(now.getMonth() + 1).padStart(2, '0');
                    const d = String(now.getDate()).padStart(2, '0');
                    const hh = String(now.getHours()).padStart(2, '0');
                    const mm = String(now.getMinutes()).padStart(2, '0');
                    setKDob(`${y}-${m}-${d}`);
                    setKTob(`${hh}:${mm}`);
                  }}
                  className="rounded-lg border border-gold/30 bg-white px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide text-gold hover:bg-elevated"
                >
                  Now
                </button>
              </div>
              {kError && <div className="rounded-xl bg-red-50 p-2.5 text-xs text-red-700">{kError}</div>}
              <button onClick={generateKundli} disabled={kLoading} className="min-h-[44px] w-full rounded-xl bg-gold text-xs font-bold uppercase tracking-wide text-white hover:bg-gold-dark disabled:opacity-60">
                {kLoading ? 'Calculating Chart...' : 'Show Kundli →'}
              </button>
            </div>
            <div className="rounded-2xl border border-gold/20 bg-slatecard p-5 shadow-sm lg:col-span-7">
              {!kResult ? (
                <div className="flex h-full flex-col items-center justify-center py-8 text-center">
                  <Compass className="h-10 w-10 text-gold/60" />
                  <div className="mt-3 text-sm font-semibold text-ivory">Your Chart Summary Will Appear Here</div>
                  <p className="mt-1 max-w-sm text-xs text-muted">Enter birth date, time, and city to view Lagna, Moon Sign, Nakshatra, and D9 Navamsa details.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-semibold uppercase tracking-wider text-gold">Birth Chart Summary</div>
                      <h2 className="text-lg font-bold text-ivory">{kName.trim() || 'Your Vedic Kundli'}</h2>
                    </div>
                    <button onClick={() => onSaveToVault(kName.trim() || 'My Chart', kDob, kCity)} className="rounded-xl border border-gold/30 bg-elevated px-3 py-1.5 text-xs font-semibold text-gold hover:bg-gold hover:text-white">
                      + Save to Family Circle
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    <div className="rounded-xl bg-obsidian p-3"><div className="text-[11px] text-muted">Ascendant (Lagna)</div><div className="mt-1 text-sm font-bold text-ivory">{kResult.ascendantSign ?? '—'}</div></div>
                    <div className="rounded-xl bg-obsidian p-3"><div className="text-[11px] text-muted">Moon Sign (Rashi)</div><div className="mt-1 text-sm font-bold text-ivory">{kResult.moonSign ?? '—'}</div></div>
                    <div className="rounded-xl bg-obsidian p-3"><div className="text-[11px] text-muted">Sun Sign</div><div className="mt-1 text-sm font-bold text-ivory">{kResult.sunSign ?? '—'}</div></div>
                    <div className="rounded-xl bg-obsidian p-3"><div className="text-[11px] text-muted">Nakshatra</div><div className="mt-1 text-sm font-bold text-ivory">{kResult.moonNakshatra ?? '—'}{kResult.moonPada ? ` · Pada ${kResult.moonPada}` : ''}</div></div>
                    <div className="rounded-xl bg-obsidian p-3"><div className="text-[11px] text-muted">Navamsa (D9)</div><div className="mt-1 text-sm font-bold text-ivory">{kResult.navamsaAscendant ?? '—'}</div></div>
                    <div className="rounded-xl bg-obsidian p-3"><div className="text-[11px] text-muted">Current Dasha</div><div className="mt-1 text-sm font-bold text-ivory">{kResult.vimshottariDasha?.currentMahadasha ?? 'Computed'}</div></div>
                  </div>
                  <button onClick={() => onAskAi(`Please share calm, practical reflection for my chart: Ascendant ${kResult.ascendantSign ?? ''}, Moon Sign ${kResult.moonSign ?? ''}, Nakshatra ${kResult.moonNakshatra ?? ''}.`)} className="min-h-[42px] w-full rounded-xl bg-gold text-xs font-semibold text-white hover:bg-gold-dark">
                    Ask AI Guide About This Chart →
                  </button>
                </div>
              )}
            </div>
          </div>
          <AdvancedChartLab
            dob={kDob}
            tob={kTob}
            latitude={kCoords.lat}
            longitude={kCoords.lon}
            ianaTimezone={kCoords.tz}
            userId={userId}
            onAskAiPersona={(slug, prompt) => {
              if (onAskAiPersona) onAskAiPersona(slug, prompt);
              else onAskAi(prompt);
            }}
          />
          <JaiminiTransitCard
            dob={kDob}
            tob={kTob}
            latitude={kCoords.lat}
            longitude={kCoords.lon}
            ianaTimezone={kCoords.tz}
          />
          <AdSlot slotId="kundli-below-chart" format="horizontal" />
        </div>
      )}

      {/* 2. KUNDLI MATCHING */}
      {section === 'matching' && (
        <div className="space-y-5">
          <div className="rounded-3xl bg-gradient-to-br from-[#C62828] to-[#9E1F1F] p-6 text-white shadow-sm">
            <h1 className="text-2xl font-bold">Kundli Matching — Harmony Check</h1>
            <p className="mt-1 text-xs text-white/90 sm:text-sm">Explore positive communication &amp; compatibility insights based on Moon signs (Rashi) — calm and constructive, never fear-based.</p>
          </div>
          <div className="grid gap-4 rounded-2xl border border-gold/20 bg-slatecard p-5 shadow-sm sm:grid-cols-2">
            <div className="space-y-2.5">
              <div className="text-xs font-bold text-gold">First Person</div>
              <input value={mNameA} onChange={(e) => setMNameA(e.target.value)} className="min-h-[40px] w-full rounded-xl border border-gold/20 bg-obsidian px-3 text-xs outline-none focus:border-gold" />
              <select value={mRashiA} onChange={(e) => setMRashiA(e.target.value)} className="min-h-[40px] w-full rounded-xl border border-gold/20 bg-obsidian px-3 text-xs outline-none focus:border-gold">
                {RASHI_PROFILES.map((r) => <option key={r.id} value={r.id}>{r.en} ({r.hi}) — {r.element}</option>)}
              </select>
            </div>
            <div className="space-y-2.5">
              <div className="text-xs font-bold text-gold">Second Person</div>
              <input value={mNameB} onChange={(e) => setMNameB(e.target.value)} className="min-h-[40px] w-full rounded-xl border border-gold/20 bg-obsidian px-3 text-xs outline-none focus:border-gold" />
              <select value={mRashiB} onChange={(e) => setMRashiB(e.target.value)} className="min-h-[40px] w-full rounded-xl border border-gold/20 bg-obsidian px-3 text-xs outline-none focus:border-gold">
                {RASHI_PROFILES.map((r) => <option key={r.id} value={r.id}>{r.en} ({r.hi}) — {r.element}</option>)}
              </select>
            </div>
            <div className="sm:col-span-2">
              <button onClick={calculateMatchingPreview} className="min-h-[44px] w-full rounded-xl bg-gold text-xs font-semibold text-white hover:bg-gold-dark">Check Compatibility →</button>
            </div>
          </div>
          {mScore && (
            <div className="rounded-2xl border border-gold/20 bg-elevated p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-semibold text-gold">{mNameA} &amp; {mNameB}</div>
                  <div className="mt-1 text-2xl font-bold text-ivory">{mScore.points} / 36 Guna Preview</div>
                </div>
                <button onClick={() => onAskAi(`Share warm, balanced relationship harmony guidance for ${mNameA} (${mRashiA}) and ${mNameB} (${mRashiB}).`)} className="rounded-xl bg-gold px-4 py-2 text-xs font-semibold text-white hover:bg-gold-dark">
                  Ask AI Deeper →
                </button>
              </div>
              <p className="mt-2 text-xs text-ivory">{mScore.summary}</p>
              <p className="mt-1 text-[11px] text-muted">{mScore.tip}</p>
            </div>
          )}
        </div>
      )}

      {/* 3. AAJ KA PANCHANG */}
      {section === 'panchang' && (
        <div className="space-y-5">
          <div className="rounded-3xl bg-gradient-to-br from-[#C62828] to-[#9E1F1F] p-6 text-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-bold">Aaj Ka Panchang (Daily Almanac)</h1>
                <p className="mt-1 text-xs text-white/90 sm:text-sm">Today&apos;s Tithi, Nakshatra, Moon Sign, Sun Sign, and simple daily timing windows.</p>
              </div>
              <select value={pCity} onChange={(e) => setPCity(e.target.value)} className="rounded-xl bg-white px-3 py-2 text-xs font-semibold text-ivory outline-none">
                {SAMPLE_CITIES.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
              </select>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-gold/20 bg-slatecard p-4 shadow-sm"><div className="text-xs text-muted">Paksha / Tithi</div><div className="mt-1 text-base font-bold text-ivory">{panchang ? `${panchang.paksha} · ${panchang.tithiNumber}` : 'Loading...'}</div></div>
            <div className="rounded-2xl border border-gold/20 bg-slatecard p-4 shadow-sm"><div className="text-xs text-muted">Nakshatra</div><div className="mt-1 text-base font-bold text-ivory">{panchang?.nakshatra ?? 'Loading...'}</div></div>
            <div className="rounded-2xl border border-gold/20 bg-slatecard p-4 shadow-sm"><div className="text-xs text-muted">Moon Sign (Rashi)</div><div className="mt-1 text-base font-bold text-ivory">{panchang?.moonSign ?? 'Loading...'}</div></div>
            <div className="rounded-2xl border border-gold/20 bg-slatecard p-4 shadow-sm"><div className="text-xs text-muted">Sun Sign</div><div className="mt-1 text-base font-bold text-ivory">{panchang?.sunSign ?? 'Loading...'}</div></div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5">
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-700">Supportive Focus Windows ({pCity})</div>
              <div className="mt-3 space-y-2 text-xs text-ivory">
                <div className="flex justify-between"><span>Sunrise (approx.)</span><strong>6:45 AM – 7:15 AM</strong></div>
                <div className="flex justify-between"><span>Abhijit Muhurat (midday)</span><strong>11:55 AM – 12:40 PM</strong></div>
                <div className="flex justify-between"><span>Calm Evening Reflection</span><strong>6:15 PM – 7:00 PM</strong></div>
              </div>
            </div>
            <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-5">
              <div className="text-xs font-bold uppercase tracking-wider text-amber-800">Mindful Pause Windows</div>
              <div className="mt-3 space-y-2 text-xs text-ivory">
                <div className="flex justify-between"><span>Rahu Kaal (general guide)</span><strong>~1.5 hr daily window</strong></div>
                <div className="flex justify-between"><span>Recommended Approach</span><strong>Review, plan &amp; breathe</strong></div>
                <div className="flex justify-between"><span>Note</span><strong>Exact times vary by city</strong></div>
              </div>
            </div>
          </div>

          {/* Weekly Rahu Kaal Table (auto-highlights today) */}
          <div className="rounded-2xl border border-gold/20 bg-slatecard p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-ivory">Rahu Kaal Timings (Weekly Guide)</h2>
                <p className="text-xs text-muted">Standard daytime reference assuming ~6:00 AM sunrise — exact minutes vary by city.</p>
              </div>
              <button
                onClick={() => onAskAi(`Explain Rahu Kaal in calm, practical terms and how to make good use of that window without fear.`)}
                className="text-xs font-semibold text-gold hover:underline"
              >
                Ask AI About Rahu Kaal →
              </button>
            </div>
            <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { day: 'Monday', dow: 1, window: '7:30 AM – 9:00 AM', tip: 'Good for quiet planning' },
                { day: 'Tuesday', dow: 2, window: '3:00 PM – 4:30 PM', tip: 'Review pending tasks' },
                { day: 'Wednesday', dow: 3, window: '12:00 PM – 1:30 PM', tip: 'Mindful lunch break' },
                { day: 'Thursday', dow: 4, window: '1:30 PM – 3:00 PM', tip: 'Organize notes & study' },
                { day: 'Friday', dow: 5, window: '10:30 AM – 12:00 PM', tip: 'Steady routine work' },
                { day: 'Saturday', dow: 6, window: '9:00 AM – 10:30 AM', tip: 'Reflect & declutter' },
                { day: 'Sunday', dow: 0, window: '4:30 PM – 6:00 PM', tip: 'Rest & family time' },
              ].map((rk) => {
                const isToday = new Date().getDay() === rk.dow;
                return (
                  <div
                    key={rk.day}
                    className={`rounded-xl border p-3 text-xs ${
                      isToday
                        ? 'border-gold bg-elevated ring-1 ring-gold/30'
                        : 'border-gold/15 bg-obsidian'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-ivory">{rk.day}</span>
                      {isToday && (
                        <span className="rounded-full bg-gold px-2 py-0.5 text-[10px] font-semibold text-white">
                          Today
                        </span>
                      )}
                    </div>
                    <div className="mt-1 font-semibold text-gold">{rk.window}</div>
                    <div className="mt-0.5 text-[11px] text-muted">{rk.tip}</div>
                  </div>
                );
              })}
            </div>
          </div>
          <AdSlot slotId="panchang-below-rahu" format="horizontal" />
        </div>
      )}

      {/* 4. 2027 CALENDAR & 5. FESTIVALS */}
      {(section === 'calendar' || section === 'festivals') && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-gradient-to-br from-[#C62828] to-[#9E1F1F] p-6 text-white shadow-sm">
            <div>
              <h1 className="text-2xl font-bold">{section === 'festivals' ? 'Major Indian Festivals — 2027' : 'Festivals, Vrats & Lunar Dates — 2027'}</h1>
              <p className="mt-1 max-w-2xl text-xs text-white/90 sm:text-sm">Browse dates across all 12 months. Tap &ldquo;Ask AI&rdquo; on any occasion for calm traditions and meaning.</p>
            </div>
            <button
              onClick={() => {
                const lines = [
                  'BEGIN:VCALENDAR',
                  'VERSION:2.0',
                  'PRODID:-//RKS Astro//2027 Indian Calendar//EN',
                  'CALSCALE:GREGORIAN',
                  ...filteredEvents.flatMap((ev) => {
                    const ymd = ev.date.replace(/-/g, '');
                    return [
                      'BEGIN:VEVENT',
                      `UID:${ymd}-${ev.title.replace(/[^a-z0-9]/gi, '').toLowerCase()}@rksastro.ai`,
                      `DTSTART;VALUE=DATE:${ymd}`,
                      `SUMMARY:${ev.title} (${ev.hindi})`,
                      `DESCRIPTION:${ev.note.replace(/\n/g, ' ')} — RKS Astro`,
                      'END:VEVENT',
                    ];
                  }),
                  'END:VCALENDAR',
                ];
                const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'rks-astro-2027-calendar.ics';
                a.click();
                URL.revokeObjectURL(url);
              }}
              className="rounded-xl border border-white/40 bg-white/15 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white hover:text-[#9E1F1F]"
            >
              Export .ics ({filteredEvents.length})
            </button>
          </div>
          <div className="space-y-3 rounded-2xl border border-gold/20 bg-slatecard p-4 shadow-sm">
            {section === 'calendar' && (
              <div className="flex flex-wrap gap-1.5">
                <button onClick={() => setCalMonth('all')} className={`rounded-lg px-3 py-1.5 text-xs font-medium ${calMonth === 'all' ? 'bg-gold text-white' : 'bg-obsidian text-ivory hover:bg-elevated'}`}>All Year</button>
                {MONTHS_2027.map((m, idx) => (
                  <button key={m} onClick={() => setCalMonth(idx)} className={`rounded-lg px-2.5 py-1.5 text-xs font-medium ${calMonth === idx ? 'bg-gold text-white' : 'bg-obsidian text-ivory hover:bg-elevated'}`}>{m.slice(0, 3)}</button>
                ))}
              </div>
            )}
            <div className="flex flex-wrap items-center justify-between gap-2">
              {section === 'calendar' ? (
                <div className="flex flex-wrap gap-1.5">
                  {([
                    { id: 'all', label: 'All' },
                    { id: 'festival', label: 'Festivals' },
                    { id: 'vrat', label: 'Vrat / Ekadashi' },
                    { id: 'lunar', label: 'Purnima / Amavasya' },
                    { id: 'national', label: 'National' },
                  ] as const).map((c) => (
                    <button key={c.id} onClick={() => setCalCategory(c.id)} className={`rounded-full border px-3 py-1 text-[11px] font-medium ${calCategory === c.id ? 'border-gold bg-gold text-white' : 'border-gold/20 bg-white text-muted hover:text-ivory'}`}>{c.label}</button>
                  ))}
                </div>
              ) : (
                <span className="text-xs font-semibold text-gold">All Major Festivals in 2027</span>
              )}
              <input value={calQuery} onChange={(e) => setCalQuery(e.target.value)} placeholder="Search Diwali, Holi, Ekadashi..." className="min-h-[36px] w-full rounded-xl border border-gold/20 bg-obsidian px-3 text-xs outline-none focus:border-gold sm:w-56" />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredEvents.map((ev) => {
              const meta = catMeta[ev.category];
              return (
                <div key={`${ev.date}-${ev.title}`} className="flex flex-col justify-between rounded-2xl border border-gold/20 bg-slatecard p-4 shadow-sm transition hover:border-gold">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="rounded-lg bg-elevated px-2.5 py-1 text-xs font-bold text-gold">{ev.dayLabel}</span>
                      <span className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${meta.badge}`}>{meta.label}</span>
                    </div>
                    <h3 className="mt-2.5 text-sm font-semibold text-ivory">{ev.title}</h3>
                    <div className="text-[11px] font-medium text-gold">{ev.hindi}</div>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted">{ev.note}</p>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-gold/10 pt-2.5 text-[11px]">
                    <span className="text-muted">{MONTHS_2027[ev.month]} 2027</span>
                    <button onClick={() => onAskAi(`Share the calm spiritual significance and simple traditions for ${ev.title} (${ev.dayLabel}, 2027).`)} className="font-semibold text-gold hover:underline">Ask AI →</button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 6. GOCHAR (PLANETARY TRANSITS) */}
      {section === 'gochar' && (
        <div className="space-y-5">
          <div className="rounded-3xl bg-gradient-to-br from-[#C62828] to-[#9E1F1F] p-6 text-white shadow-sm">
            <h1 className="text-2xl font-bold">Graha Gochar (Planetary Transits — 2027)</h1>
            <p className="mt-1 text-xs text-white/90 sm:text-sm">Understand major slow &amp; fast planetary rhythms in calm, practical language.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {GOCHAR_TRANSITS_2027.map((g) => (
              <div key={g.planet} className="rounded-2xl border border-gold/20 bg-slatecard p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-gold">{g.planet}</span>
                  <span className="rounded-full bg-elevated px-2 py-0.5 text-[10px] font-medium text-ivory">{g.periodLabel}</span>
                </div>
                <div className="mt-1 text-xs font-semibold text-ivory">{g.hindi} · {g.signTheme}</div>
                <p className="mt-2 text-xs leading-relaxed text-muted">{g.guidance}</p>
                <button onClick={() => onAskAi(`How can I align my daily routine positively with ${g.planet} transit (${g.signTheme})?`)} className="mt-3 text-xs font-semibold text-gold hover:underline">Ask AI →</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 7. 12 RASHI PROFILES */}
      {section === 'rashi' && (
        <div className="space-y-5">
          <div className="rounded-3xl bg-gradient-to-br from-[#C62828] to-[#9E1F1F] p-6 text-white shadow-sm">
            <h1 className="text-2xl font-bold">12 Rashi (Zodiac Sign) Profiles</h1>
            <p className="mt-1 text-xs text-white/90 sm:text-sm">Elements, ruling planets, core strengths, and everyday balance tips for every Moon sign.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {RASHI_PROFILES.map((r) => (
              <div key={r.id} className="rounded-2xl border border-gold/20 bg-slatecard p-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-bold text-gold">{r.en} ({r.hi})</div>
                  <span className="rounded-full bg-elevated px-2 py-0.5 text-[10px] font-medium text-ivory">{r.element} · {r.ruler}</span>
                </div>
                <div className="mt-2 text-xs text-ivory"><strong>Strengths:</strong> {r.strengths}</div>
                <div className="mt-1 text-xs text-muted"><strong>Balance Tip:</strong> {r.balanceTip}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 8. LAL KITAB & SIMPLE UPAY */}
      {section === 'lalkitab' && (
        <div className="space-y-5">
          <div className="rounded-3xl bg-gradient-to-br from-[#C62828] to-[#9E1F1F] p-6 text-white shadow-sm">
            <h1 className="text-2xl font-bold">Lal Kitab &amp; Simple Upay (Everyday Practices)</h1>
            <p className="mt-1 max-w-2xl text-xs text-white/90 sm:text-sm">Calm, practical, zero-fear traditional habits centered on kindness, gratitude, cleanliness, and mindfulness — no costly rituals or superstition.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {LAL_KITAB_REMEDIES.map((r) => (
              <div key={r.id} className="flex flex-col justify-between rounded-2xl border border-gold/20 bg-slatecard p-5 shadow-sm transition hover:border-gold">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-gold">{r.planet}</span>
                    <span className="rounded-full bg-elevated px-2.5 py-0.5 text-[11px] font-medium text-ivory">{r.hindi}</span>
                  </div>
                  <div className="mt-1 text-xs font-semibold text-ivory">{r.focus}</div>
                  <p className="mt-2 text-xs leading-relaxed text-muted">{r.simplePractice}</p>
                  <div className="mt-2.5 rounded-xl bg-obsidian p-2.5 text-[11px] text-ivory"><strong>Daily Habit:</strong> {r.everydayTip}</div>
                </div>
                <button onClick={() => onAskAi(`Suggest gentle, practical Lal Kitab / Upay style everyday mindfulness habits for ${r.planet} (${r.focus}).`)} className="mt-3 self-start text-xs font-semibold text-gold hover:underline">Ask AI More →</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 9. EVERYDAY WELLNESS & TRADITIONAL BALANCE (non-clinical, calm habits) */}
      {section === 'wellness' && (
        <div className="space-y-5">
          <div className="rounded-3xl bg-gradient-to-br from-[#C62828] to-[#9E1F1F] p-6 text-white shadow-sm">
            <h1 className="text-2xl font-bold">Everyday Wellness &amp; Traditional Balance</h1>
            <p className="mt-1 max-w-2xl text-xs text-white/90 sm:text-sm">
              Simple, non-clinical practices inspired by Indian mindfulness traditions to invite calm, focus, and steady daily rhythm.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { title: 'Gentle Breathwork (Pranayama)', tag: '5 min daily', persona: 'reiki-shanti', desc: 'Slow box breathing or alternate-nostril pauses between work blocks to settle restless thoughts.' },
              { title: 'Sound & Mantra Calm', tag: 'Morning / Dusk', persona: 'positive-saathi', desc: 'Quiet humming or gentle instrumental listening to ease transition into focused work or restful sleep.' },
              { title: 'Color & Natural Light Balance', tag: 'Environment', persona: 'vastu-meera', desc: 'Welcome morning sunlight and keep warm, uncluttered cream or soft yellow tones where you relax.' },
              { title: 'Gratitude & Evening Journaling', tag: '3 lines nightly', persona: 'positive-saathi', desc: 'Write down one small win, one lesson, and one person you appreciate before putting away your phone.' },
              { title: 'Grounding & Nature Walk', tag: '10–15 min', persona: 'reiki-shanti', desc: 'A calm unhurried walk outdoors with steady posture helps clear mental fatigue naturally.' },
              { title: 'Clutter-Free Space Reset', tag: 'Feng Shui & Vastu', persona: 'fengshui-lin', desc: 'Clearing your desk and entryway for 5 minutes creates an immediate feeling of openness and order.' },
            ].map((w) => (
              <div key={w.title} className="flex flex-col justify-between rounded-2xl border border-gold/20 bg-slatecard p-5 shadow-sm transition hover:border-gold">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-sm font-bold text-gold">{w.title}</span>
                    <span className="shrink-0 rounded-full bg-elevated px-2 py-0.5 text-[10px] font-semibold text-ivory">{w.tag}</span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-muted">{w.desc}</p>
                </div>
                <button
                  onClick={() => {
                    if (onAskAiPersona) onAskAiPersona(w.persona, `Guide me through a simple 5-minute ${w.title} routine for everyday calm.`);
                    else onAskAi(`Guide me through a simple 5-minute ${w.title} routine for everyday calm.`);
                  }}
                  className="mt-3 self-start text-xs font-semibold text-gold hover:underline"
                >
                  Try with AI Guide →
                </button>
              </div>
            ))}
          </div>
          <p className="rounded-xl border border-gold/20 bg-elevated p-3 text-center text-[11px] text-muted">
            Wellness note: Shared strictly for relaxation, positive mindset, and cultural reflection — not medical diagnosis, therapy, or clinical treatment. Always consult a qualified doctor for health concerns.
          </p>
        </div>
      )}

      {/* 10. FREE CALCULATORS */}
      {section === 'calculators' && (
        <div className="space-y-5">
          <div className="rounded-3xl bg-gradient-to-br from-[#C62828] to-[#9E1F1F] p-6 text-white shadow-sm">
            <h1 className="text-2xl font-bold">Free Vedic &amp; Numerology Calculators</h1>
            <p className="mt-1 text-xs text-white/90 sm:text-sm">Quick, private tools for personal reflection — zero data sent externally.</p>
          </div>
          <div className="rounded-2xl border border-gold/20 bg-slatecard p-6 shadow-sm">
            <div className="text-sm font-bold text-ivory">Life Path Number Calculator</div>
            <p className="mt-0.5 text-xs text-muted">Enter your date of birth to explore your core numerology reflection theme.</p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <input type="date" value={calcDob} onChange={(e) => setCalcDob(e.target.value)} className="min-h-[42px] rounded-xl border border-gold/20 bg-obsidian px-3 text-xs outline-none focus:border-gold" />
              {lp && (
                <div className="rounded-2xl border border-gold/25 bg-elevated px-4 py-2.5">
                  <span className="text-xs font-semibold text-gold">Life Path {lp}: </span>
                  <span className="text-xs text-ivory">{LIFE_PATH_MEANING[lp] ?? 'Balanced growth and self-discovery.'}</span>
                </div>
              )}
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <button onClick={() => setSection('kundli')} className="rounded-2xl border border-gold/20 bg-slatecard p-4 text-left shadow-sm hover:border-gold">
              <div className="text-sm font-semibold text-gold">Lagna &amp; Moon Sign Calculator →</div>
              <div className="mt-1 text-xs text-muted">Full birth chart with Nakshatra &amp; D9</div>
            </button>
            <button onClick={() => setSection('matching')} className="rounded-2xl border border-gold/20 bg-slatecard p-4 text-left shadow-sm hover:border-gold">
              <div className="text-sm font-semibold text-gold">Kundli Matching Calculator →</div>
              <div className="mt-1 text-xs text-muted">Rashi-based harmony preview</div>
            </button>
            <button onClick={() => setSection('panchang')} className="rounded-2xl border border-gold/20 bg-slatecard p-4 text-left shadow-sm hover:border-gold">
              <div className="text-sm font-semibold text-gold">Daily Panchang &amp; Muhurat →</div>
              <div className="mt-1 text-xs text-muted">Today&apos;s Tithi, Nakshatra &amp; windows</div>
            </button>
          </div>
        </div>
      )}

      <p className="text-center text-[11px] text-muted">
        All tools are shared for cultural reflection and calm personal clarity — never medical, legal, or investment advice.
      </p>
    </div>
  );
}
