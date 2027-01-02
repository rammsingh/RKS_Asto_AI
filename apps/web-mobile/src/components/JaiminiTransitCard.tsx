import { useEffect, useState } from 'react';
import { CalendarDays, Compass } from 'lucide-react';

interface JaiminiKaraka {
  code: string;
  role: string;
  body: string;
  sign: string;
  degreeInSign: number;
  theme: string;
}

interface JaiminiData {
  atmakaraka: JaiminiKaraka;
  amatyakaraka: JaiminiKaraka;
  arudhaLagnaSign: string;
  arudhaLagnaHouse: number;
  karakamshaSign: string;
  preReadSummary: string;
  karakas: JaiminiKaraka[];
}

interface WindowEntry {
  date: string;
  moonTransitSign: string;
  moonHouseFromNatal: number;
  intensity: 'quiet' | 'steady' | 'high_focus' | 'review';
  guidance: string;
}

interface HeatmapData {
  horizonDays: 30 | 90 | 365;
  dashaLord: string;
  windows: WindowEntry[];
  counts: Record<'quiet' | 'steady' | 'high_focus' | 'review', number>;
  disclaimer: string;
}

const INTENSITY_STYLE: Record<'quiet' | 'steady' | 'high_focus' | 'review', { label: string; cls: string }> = {
  high_focus: { label: 'High Focus', cls: 'bg-[#C62828] text-white' },
  steady: { label: 'Steady', cls: 'bg-emerald-100 text-emerald-900 border border-emerald-200' },
  quiet: { label: 'Quiet', cls: 'bg-amber-50 text-amber-900 border border-amber-200' },
  review: { label: 'Review', cls: 'bg-slate-200 text-slate-800 border border-slate-300' },
};

export function JaiminiTransitCard({
  dob,
  tob,
  latitude = 28.6139,
  longitude = 77.209,
  ianaTimezone = 'Asia/Kolkata',
}: {
  dob: string;
  tob: string;
  latitude?: number;
  longitude?: number;
  ianaTimezone?: string;
}) {
  const [jaimini, setJaimini] = useState<JaiminiData | null>(null);
  const [heatmap, setHeatmap] = useState<HeatmapData | null>(null);
  const [horizon, setHorizon] = useState<30 | 90 | 365>(30);

  useEffect(() => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dob)) return;
    fetch('/api/astrology/jaimini', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dob, tob: tob || '09:30', latitude, longitude, ianaTimezone }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.jaimini && setJaimini(d.jaimini))
      .catch(() => null);
  }, [dob, tob, latitude, longitude, ianaTimezone]);

  useEffect(() => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dob)) return;
    fetch('/api/astrology/transit-heatmap', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dob, tob: tob || '09:30', latitude, longitude, ianaTimezone, horizonDays: horizon }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.windows && setHeatmap(d))
      .catch(() => null);
  }, [dob, tob, latitude, longitude, ianaTimezone, horizon]);

  if (!jaimini && !heatmap) return null;

  return (
    <div className="space-y-4 rounded-3xl border border-gold/25 bg-slatecard p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Compass className="h-5 w-5 text-gold" />
          <h3 className="text-base font-bold text-ivory">Jaimini Suite &amp; Transit × Dasha Windows</h3>
        </div>
        <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[10px] font-semibold text-amber-900">
          Zero-LLM Deterministic Engine
        </span>
      </div>

      {jaimini && (
        <div className="space-y-3">
          <div className="grid gap-2.5 sm:grid-cols-4">
            <div className="rounded-2xl border border-gold/15 bg-obsidian/70 p-3 text-xs">
              <div className="text-[10px] font-semibold uppercase text-muted">Atmakaraka (AK)</div>
              <div className="mt-1 font-bold text-gold">{jaimini.atmakaraka.body}</div>
              <div className="text-[11px] text-ivory">{jaimini.atmakaraka.sign} · {jaimini.atmakaraka.degreeInSign}°</div>
            </div>
            <div className="rounded-2xl border border-gold/15 bg-obsidian/70 p-3 text-xs">
              <div className="text-[10px] font-semibold uppercase text-muted">Amatyakaraka (AmK)</div>
              <div className="mt-1 font-bold text-gold">{jaimini.amatyakaraka.body}</div>
              <div className="text-[11px] text-ivory">{jaimini.amatyakaraka.sign} · {jaimini.amatyakaraka.degreeInSign}°</div>
            </div>
            <div className="rounded-2xl border border-gold/15 bg-obsidian/70 p-3 text-xs">
              <div className="text-[10px] font-semibold uppercase text-muted">Arudha Lagna (AL)</div>
              <div className="mt-1 font-bold text-gold">{jaimini.arudhaLagnaSign}</div>
              <div className="text-[11px] text-ivory">House {jaimini.arudhaLagnaHouse}</div>
            </div>
            <div className="rounded-2xl border border-gold/15 bg-obsidian/70 p-3 text-xs">
              <div className="text-[10px] font-semibold uppercase text-muted">Karakamsha (D9 AK)</div>
              <div className="mt-1 font-bold text-gold">{jaimini.karakamshaSign}</div>
              <div className="text-[11px] text-ivory">Navamsa anchor</div>
            </div>
          </div>
          <p className="rounded-xl bg-amber-50/70 px-3 py-2 text-[11px] text-amber-950">{jaimini.preReadSummary}</p>
        </div>
      )}

      {heatmap && (
        <div className="space-y-3 border-t border-gold/15 pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-ivory">
              <CalendarDays className="h-4 w-4 text-gold" />
              Decision Windows ({heatmap.dashaLord} Dasha)
            </div>
            <div className="flex gap-1.5">
              {([30, 90, 365] as const).map((h) => (
                <button
                  key={h}
                  onClick={() => setHorizon(h)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                    horizon === h ? 'bg-gold text-white' : 'bg-obsidian text-ivory hover:bg-elevated'
                  }`}
                >
                  {h}d
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 text-[10px]">
            {(['high_focus', 'steady', 'quiet', 'review'] as const).map((k) => (
              <span key={k} className={`rounded-full px-2.5 py-0.5 font-semibold ${INTENSITY_STYLE[k].cls}`}>
                {INTENSITY_STYLE[k].label}: {heatmap.counts[k]}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-10">
            {heatmap.windows.slice(0, 30).map((w) => (
              <div
                key={w.date}
                title={`${w.date} · Moon H${w.moonHouseFromNatal} (${w.moonTransitSign}) — ${w.guidance}`}
                className={`rounded-lg px-1.5 py-2 text-center text-[10px] font-semibold ${INTENSITY_STYLE[w.intensity].cls}`}
              >
                {w.date.slice(5)}
              </div>
            ))}
          </div>
          <p className="text-[10px] text-muted">{heatmap.disclaimer}</p>
        </div>
      )}
    </div>
  );
}
