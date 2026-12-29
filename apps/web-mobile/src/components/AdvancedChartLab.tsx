import { useEffect, useState } from 'react';
import { Printer, RotateCcw, Lock, Trash2 } from 'lucide-react';

interface PlanetItem {
  body: string;
  sign: string;
  degreeInSign: number;
  house: number;
  nakshatra: string;
  pada: number;
}

interface AdvancedResponse {
  chart: {
    ascendantSign: string;
    moonSign: string;
    sunSign: string;
    moonNakshatra: string;
    moonPada: number;
    planets: PlanetItem[];
  };
  adjusted: {
    system: 'lahiri' | 'raman' | 'kp';
    ayanamshaDeg: number;
    ascendantSign: string;
    ascendantDeg: number;
    planets: PlanetItem[];
  };
  shodashvarga: Record<string, Record<string, string>>;
  bhavaChalit: Array<{ house: number; startDeg: number; midDeg: number; endDeg: number; sign: string; planets: string[] }>;
  ashtakvarga: { bhinna: Record<string, number[]>; sarva: number[]; totalPoints: number };
  sadeSati: {
    moonSign: string;
    currentSaturnSign: string;
    status: string;
    summary: string;
    phases: Array<{ phase: string; sign: string; guidance: string }>;
    mangalFact: { marsHouseFromLagna: number; marsHouseFromMoon: number; isMangalPlacement: boolean; calmNote: string };
  };
  kpLite: {
    cusps: Array<{ house: number; sign: string; degree: number; signLord: string; starLord: string; subLord: string }>;
    planets: Array<{ body: string; sign: string; degree: number; signLord: string; starLord: string; subLord: string }>;
    horary?: { number: number; sign: string; degree: number; signLord: string; starLord: string; subLord: string };
  };
  lalKitab: Array<{ house: number; fixedSign: string; planets: string[]; theme: string }>;
  loShu: {
    grid: number[][];
    counts: Record<number, number>;
    presentNumbers: number[];
    missingNumbers: number[];
    repeatingNumbers: number[];
    summary: string;
  };
  varshaphal: { year: number; solarReturnUtc: string; munthaSign: string; munthaHouse: number; varshaLagna: string };
}

interface ChartNote {
  id: string;
  title: string;
  body: string;
  authorRole: string;
  createdAt: string;
}

const SIGNS_SHORT = ['Ar', 'Ta', 'Ge', 'Ca', 'Le', 'Vi', 'Li', 'Sc', 'Sa', 'Cp', 'Aq', 'Pi'];
const VARGAS = ['D1', 'D2', 'D3', 'D4', 'D7', 'D9', 'D10', 'D12', 'D16', 'D20', 'D24', 'D27', 'D30', 'D40', 'D45', 'D60'];

export function AdvancedChartLab({
  dob,
  tob,
  latitude,
  longitude,
  ianaTimezone,
  userId,
  onAskAiPersona,
}: {
  dob: string;
  tob: string;
  latitude: number;
  longitude: number;
  ianaTimezone: string;
  userId: string | null;
  onAskAiPersona: (slug: string, prompt: string) => void;
}) {
  const [ayanamsha, setAyanamsha] = useState<'lahiri' | 'raman' | 'kp'>('lahiri');
  const [chartStyle, setChartStyle] = useState<'north' | 'south'>('north');
  const [rotatedHouse, setRotatedHouse] = useState<number>(1);
  const [showDegrees, setShowDegrees] = useState<boolean>(true);
  const [selectedVarga, setSelectedVarga] = useState<string>('D9');
  const [horaryNum, setHoraryNum] = useState<number>(108);
  const [varshaYear, setVarshaYear] = useState<number>(2027);
  const [data, setData] = useState<AdvancedResponse | null>(null);
  const [loading, setLoading] = useState(false);

  // Private encrypted chart notes
  const [notes, setNotes] = useState<ChartNote[]>([]);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteBody, setNoteBody] = useState('');

  async function fetchAdvanced() {
    setLoading(true);
    try {
      const res = await fetch('/api/astrology/advanced', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dob, tob, latitude, longitude, ianaTimezone, ayanamsha, horaryNumber: horaryNum, varshaphalYear: varshaYear }),
      });
      if (res.ok) setData(await res.json());
    } finally {
      setLoading(false);
    }
  }

  async function loadNotes() {
    if (!userId) return;
    const res = await fetch('/api/chart-notes', { headers: { 'x-user-id': userId } });
    if (res.ok) {
      const d = await res.json();
      setNotes(d.notes ?? []);
    }
  }

  async function saveNote() {
    if (!userId || !noteTitle.trim() || !noteBody.trim()) return;
    const res = await fetch('/api/chart-notes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-id': userId },
      body: JSON.stringify({ title: noteTitle.trim(), body: noteBody.trim() }),
    });
    if (res.ok) {
      setNoteTitle('');
      setNoteBody('');
      await loadNotes();
    }
  }

  async function deleteNote(id: string) {
    if (!userId) return;
    await fetch(`/api/chart-notes/${id}`, { method: 'DELETE', headers: { 'x-user-id': userId } });
    await loadNotes();
  }

  useEffect(() => {
    fetchAdvanced();
  }, [dob, tob, latitude, longitude, ianaTimezone, ayanamsha, horaryNum, varshaYear]);

  useEffect(() => {
    loadNotes();
  }, [userId]);

  if (!data) {
    return (
      <div className="rounded-2xl border border-gold/20 bg-slatecard p-6 text-center text-xs text-muted">
        {loading ? 'Calculating advanced Vedic suite (Shodashvarga, Ashtakvarga, KP, Lo Shu, Varshaphal)...' : 'Generate a chart above to inspect the full deterministic suite.'}
      </div>
    );
  }

  const planets = data.adjusted.planets;
  const houses = Array.from({ length: 12 }, (_, i) => {
    const hNum = ((i + (rotatedHouse - 1)) % 12) + 1;
    const occupants = planets.filter((p) => p.house === hNum);
    return { displayHouse: i + 1, originalHouse: hNum, occupants };
  });

  const vargaMap = data.shodashvarga[selectedVarga] ?? {};

  return (
    <div className="space-y-5 print:space-y-3">
      {/* Toolbar: North/South + Ayanamsha + Degree Overlay + Reset Rotation + Print PDF */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-gold/20 bg-slatecard p-3 shadow-sm print:hidden">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-xl bg-obsidian p-0.5 text-xs">
            <button onClick={() => setChartStyle('north')} className={`rounded-lg px-3 py-1 font-semibold ${chartStyle === 'north' ? 'bg-gold text-white' : 'text-muted'}`}>North Indian</button>
            <button onClick={() => setChartStyle('south')} className={`rounded-lg px-3 py-1 font-semibold ${chartStyle === 'south' ? 'bg-gold text-white' : 'text-muted'}`}>South Indian</button>
          </div>
          <select
            value={ayanamsha}
            onChange={(e) => setAyanamsha(e.target.value as 'lahiri' | 'raman' | 'kp')}
            className="rounded-xl border border-gold/20 bg-obsidian px-2.5 py-1.5 text-xs font-medium text-ivory outline-none"
          >
            <option value="lahiri">Lahiri / Chitrapaksha</option>
            <option value="raman">B.V. Raman</option>
            <option value="kp">KP (Krishnamurti)</option>
          </select>
          <button
            onClick={() => setShowDegrees((v) => !v)}
            className={`rounded-xl border px-3 py-1.5 text-xs font-medium ${showDegrees ? 'border-gold bg-elevated text-gold' : 'border-gold/20 bg-white text-muted'}`}
          >
            Degrees &amp; Nakshatra: {showDegrees ? 'ON' : 'OFF'}
          </button>
          {rotatedHouse !== 1 && (
            <button
              onClick={() => setRotatedHouse(1)}
              className="inline-flex items-center gap-1 rounded-xl border border-gold/30 bg-white px-2.5 py-1.5 text-xs font-semibold text-gold"
            >
              <RotateCcw className="h-3 w-3" /> Reset Lagna
            </button>
          )}
        </div>
        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 rounded-xl bg-gold px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-gold-dark"
        >
          <Printer className="h-3.5 w-3.5" /> Export / Print PDF Report
        </button>
      </div>

      {/* 1. Interactive Rotatable House Grid */}
      <div className="rounded-2xl border border-gold/20 bg-slatecard p-5 shadow-sm">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-ivory">
              Interactive {chartStyle === 'north' ? 'North' : 'South'} Indian Chart ({data.adjusted.system.toUpperCase()} · {data.adjusted.ayanamshaDeg}°)
            </h3>
            <p className="text-[11px] text-muted">
              Tap any house to rotate Lagna (currently viewing House {rotatedHouse} as temporary 1st house).
            </p>
          </div>
          <span className="rounded-full bg-elevated px-3 py-1 text-[11px] font-semibold text-gold">
            Asc: {data.adjusted.ascendantSign} {data.adjusted.ascendantDeg}°
          </span>
        </div>

        <div className={`grid gap-2 ${chartStyle === 'south' ? 'grid-cols-4' : 'grid-cols-3 sm:grid-cols-4'}`}>
          {houses.map((h) => (
            <button
              key={h.displayHouse}
              onClick={() => setRotatedHouse(h.originalHouse)}
              className={`min-h-[82px] rounded-xl border p-2.5 text-left transition ${
                h.displayHouse === 1
                  ? 'border-gold bg-elevated ring-1 ring-gold/30'
                  : 'border-gold/15 bg-obsidian hover:border-gold'
              }`}
            >
              <div className="flex items-center justify-between text-[10px]">
                <span className="font-bold text-gold">H{h.displayHouse}</span>
                {rotatedHouse !== 1 && <span className="text-muted">(natal H{h.originalHouse})</span>}
              </div>
              <div className="mt-1 space-y-0.5">
                {h.occupants.length === 0 ? (
                  <span className="text-[10px] text-muted">—</span>
                ) : (
                  h.occupants.map((p) => (
                    <div key={p.body} className="text-[11px] text-ivory">
                      <strong>{p.body.slice(0, 3)}</strong>
                      {showDegrees && (
                        <span className="ml-1 text-[10px] text-muted">
                          {p.degreeInSign.toFixed(1)}° {p.nakshatra.slice(0, 4)} P{p.pada}
                        </span>
                      )}
                    </div>
                  ))
                )}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* 2. Shodashvarga (16 Divisional Charts) */}
      <div className="rounded-2xl border border-gold/20 bg-slatecard p-5 shadow-sm">
        <div className="text-sm font-bold text-ivory">Shodashvarga — All 16 Divisional Charts</div>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {VARGAS.map((v) => (
            <button
              key={v}
              onClick={() => setSelectedVarga(v)}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                selectedVarga === v ? 'bg-gold text-white' : 'bg-obsidian text-ivory hover:bg-elevated'
              }`}
            >
              {v}
            </button>
          ))}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
          {Object.entries(vargaMap).map(([body, sign]) => (
            <div key={body} className="rounded-xl bg-obsidian p-2.5 text-xs">
              <div className="text-[10px] text-muted">{body}</div>
              <div className="font-semibold text-ivory">{sign}</div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Ashtakvarga (337 Points) & Calm Sade Sati / Mangal */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-gold/20 bg-slatecard p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-ivory">Sarva Ashtakvarga</h3>
            <span className="rounded-full bg-elevated px-2.5 py-0.5 text-[11px] font-bold text-gold">Total: {data.ashtakvarga.totalPoints} pts</span>
          </div>
          <div className="mt-3 grid grid-cols-6 gap-1.5 text-center text-[11px]">
            {data.ashtakvarga.sarva.map((pts, i) => (
              <div key={SIGNS_SHORT[i]} className={`rounded-lg p-2 ${pts >= 28 ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-obsidian text-ivory'}`}>
                <div className="font-bold">{SIGNS_SHORT[i]}</div>
                <div>{pts}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-gold/20 bg-slatecard p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-ivory">Sade Sati &amp; Mangal Check</h3>
            <span className="rounded-full bg-elevated px-2.5 py-0.5 text-[11px] font-semibold text-gold">{data.sadeSati.status}</span>
          </div>
          <p className="mt-2 text-xs text-muted">{data.sadeSati.summary}</p>
          <div className="mt-2.5 rounded-xl bg-obsidian p-2.5 text-[11px] text-ivory">
            <strong>Mars Placement (H{data.sadeSati.mangalFact.marsHouseFromLagna} Lagna / H{data.sadeSati.mangalFact.marsHouseFromMoon} Moon):</strong>{' '}
            {data.sadeSati.mangalFact.calmNote}
          </div>
        </div>
      </div>

      {/* 4. KP Lite (1-249 Horary), Lal Kitab & Lo Shu Grid */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-gold/20 bg-slatecard p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-ivory">KP Horary (1–249)</h3>
            <button onClick={() => onAskAiPersona('kp-vivek', `Explain KP Horary number ${horaryNum} (${data.kpLite.horary?.sign ?? ''} · Sub-lord ${data.kpLite.horary?.subLord ?? ''}) calmly.`)} className="text-[11px] font-semibold text-gold hover:underline">Ask Vivek AI →</button>
          </div>
          <div className="mt-2 flex items-center gap-2">
            <input type="number" min={1} max={249} value={horaryNum} onChange={(e) => setHoraryNum(Math.min(249, Math.max(1, Number(e.target.value) || 1)))} className="w-24 rounded-lg border border-gold/25 bg-obsidian px-2 py-1 text-xs" />
            {data.kpLite.horary && (
              <div className="text-[11px] text-ivory">
                <strong>{data.kpLite.horary.sign}</strong> {data.kpLite.horary.degree}° · Sub: <strong>{data.kpLite.horary.subLord}</strong>
              </div>
            )}
          </div>
          <div className="mt-2 max-h-32 overflow-y-auto text-[10px] text-muted space-y-0.5">
            {data.kpLite.cusps.slice(0, 6).map((c) => (
              <div key={c.house}>Cusp {c.house}: {c.sign} {c.degree}° · Star {c.starLord} · Sub {c.subLord}</div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-gold/20 bg-slatecard p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-ivory">Lal Kitab House Chart</h3>
            <button onClick={() => onAskAiPersona('lalkitab-raghav', `Share calm everyday Lal Kitab habits for my chart.`)} className="text-[11px] font-semibold text-gold hover:underline">Ask Raghav AI →</button>
          </div>
          <div className="mt-2 max-h-36 overflow-y-auto space-y-1 text-[11px]">
            {data.lalKitab.filter((h) => h.planets.length > 0).map((h) => (
              <div key={h.house} className="rounded-lg bg-obsidian px-2.5 py-1 text-ivory">
                <strong>H{h.house}</strong> ({h.theme}): {h.planets.join(', ')}
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-gold/20 bg-slatecard p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-ivory">Lo Shu Grid ({dob})</h3>
            <button onClick={() => onAskAiPersona('numerology-nandini', `Interpret my Lo Shu grid repeating (${data.loShu.repeatingNumbers.join(',')}) and missing (${data.loShu.missingNumbers.join(',')}) numbers.`)} className="text-[11px] font-semibold text-gold hover:underline">Ask Nandini AI →</button>
          </div>
          <div className="mt-2 grid grid-cols-3 gap-1 text-center text-xs">
            {data.loShu.grid.flat().map((n) => (
              <div key={n} className={`rounded-lg py-2 font-bold ${data.loShu.counts[n] > 0 ? 'bg-elevated text-gold' : 'bg-obsidian text-muted/50'}`}>
                {data.loShu.counts[n] > 0 ? String(n).repeat(Math.min(3, data.loShu.counts[n])) : '—'}
              </div>
            ))}
          </div>
          <p className="mt-2 text-[10px] text-muted">{data.loShu.summary}</p>
        </div>
      </div>

      {/* 5. Tajik Varshaphal (Solar Return 2026–2030) */}
      <div className="rounded-2xl border border-gold/20 bg-slatecard p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-ivory">Tajik Varshaphal (Annual Solar Return)</h3>
            <p className="text-[11px] text-muted">Solar Return UTC: {data.varshaphal.solarReturnUtc.slice(0, 16).replace('T', ' ')}</p>
          </div>
          <div className="flex gap-1">
            {[2026, 2027, 2028, 2029, 2030].map((yr) => (
              <button key={yr} onClick={() => setVarshaYear(yr)} className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${varshaYear === yr ? 'bg-gold text-white' : 'bg-obsidian text-ivory'}`}>
                {yr}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
          <div className="rounded-xl bg-obsidian p-3"><div className="text-[10px] text-muted">Varsha Lagna</div><div className="font-bold text-ivory">{data.varshaphal.varshaLagna}</div></div>
          <div className="rounded-xl bg-obsidian p-3"><div className="text-[10px] text-muted">Muntha Sign</div><div className="font-bold text-ivory">{data.varshaphal.munthaSign}</div></div>
          <div className="rounded-xl bg-obsidian p-3"><div className="text-[10px] text-muted">Muntha House</div><div className="font-bold text-ivory">House {data.varshaphal.munthaHouse}</div></div>
        </div>
      </div>

      {/* 6. Private Encrypted Chart Notes & Scholar Worksheet */}
      <div className="rounded-2xl border border-gold/20 bg-slatecard p-5 shadow-sm print:hidden">
        <div className="flex items-center gap-2 text-sm font-bold text-ivory">
          <Lock className="h-4 w-4 text-gold" /> Private Chart Notes &amp; Worksheet (Encrypted)
        </div>
        <p className="mt-0.5 text-[11px] text-muted">Encrypted at rest with AES-256-GCM. Private to you and your assigned expert during active consultations.</p>
        {!userId ? (
          <div className="mt-3 rounded-xl bg-obsidian p-3 text-xs text-muted">Sign in to save private chart notes.</div>
        ) : (
          <div className="mt-3 space-y-2">
            <input value={noteTitle} onChange={(e) => setNoteTitle(e.target.value)} placeholder="Note title (e.g., 2027 Career Goals)" className="w-full rounded-xl border border-gold/20 bg-obsidian px-3 py-2 text-xs outline-none focus:border-gold" />
            <textarea value={noteBody} onChange={(e) => setNoteBody(e.target.value)} placeholder="Write private observations or questions for your scholar..." rows={2} className="w-full rounded-xl border border-gold/20 bg-obsidian px-3 py-2 text-xs outline-none focus:border-gold" />
            <button onClick={saveNote} className="rounded-xl bg-gold px-4 py-2 text-xs font-semibold text-white hover:bg-gold-dark">Save Encrypted Note</button>
            <div className="space-y-2 pt-2">
              {notes.map((n) => (
                <div key={n.id} className="flex items-start justify-between gap-2 rounded-xl bg-obsidian p-3 text-xs">
                  <div>
                    <div className="font-bold text-ivory">{n.title}</div>
                    <p className="mt-0.5 text-muted">{n.body}</p>
                  </div>
                  <button onClick={() => deleteNote(n.id)} aria-label="Delete note" className="text-muted hover:text-gold"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
