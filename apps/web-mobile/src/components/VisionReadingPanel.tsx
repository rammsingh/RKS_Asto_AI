import { useState } from 'react';
import { AlertTriangle, Camera, ShieldCheck, Trash2, Sparkles } from 'lucide-react';

type SlotKey = 'left_palm' | 'right_palm' | 'face_photo';

interface ResizedPhoto {
  slot: SlotKey;
  mimeType: 'image/jpeg';
  dataBase64: string;
  previewUrl: string;
}

interface VisionReadingPanelProps {
  userId: string | null;
  defaultDob: string;
  defaultTob: string;
  currency: 'INR' | 'USD';
  locale: string;
  onNotify: (msg: string) => void;
  onRequireAuth: () => void;
  onUnlockPack: () => void;
}

const SLOT_META: Array<{ key: SlotKey; label: string; hi: string }> = [
  { key: 'left_palm', label: 'Left Palm', hi: 'बायां हाथ' },
  { key: 'right_palm', label: 'Right Palm', hi: 'दायां हाथ' },
  { key: 'face_photo', label: 'Face Photo', hi: 'चेहरा (ऐच्छिक)' },
];

async function resizeImageToJpeg(file: File, maxDim = 640, quality = 0.72): Promise<{ base64: string; previewUrl: string }> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = reject;
    el.src = dataUrl;
  });
  const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(img.width * scale));
  canvas.height = Math.max(1, Math.round(img.height * scale));
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  const outUrl = canvas.toDataURL('image/jpeg', quality);
  return { base64: outUrl.split(',')[1] || '', previewUrl: outUrl };
}

export function VisionReadingPanel({
  userId,
  defaultDob,
  defaultTob,
  currency,
  locale,
  onNotify,
  onRequireAuth,
  onUnlockPack,
}: VisionReadingPanelProps) {
  const [expanded, setExpanded] = useState(false);
  const [dob, setDob] = useState(defaultDob || '1995-05-15');
  const [tob, setTob] = useState(defaultTob || '09:30');
  const [question, setQuestion] = useState('');
  const [consentChecked, setConsentChecked] = useState(false);
  const [photos, setPhotos] = useState<Partial<Record<SlotKey, ResizedPhoto>>>({});
  const [loading, setLoading] = useState(false);
  const [paywallHit, setPaywallHit] = useState(false);
  const [result, setResult] = useState<{
    text: string;
    helplines?: Array<{ service: string; region: string; number: string; hours: string }>;
    mode?: string;
    freePastRemaining?: number;
  } | null>(null);

  async function handleFile(slot: SlotKey, file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      onNotify('Please upload a JPG, PNG, or WebP photo only.');
      return;
    }
    try {
      const { base64, previewUrl } = await resizeImageToJpeg(file);
      setPhotos((prev) => ({
        ...prev,
        [slot]: { slot, mimeType: 'image/jpeg', dataBase64: base64, previewUrl },
      }));
    } catch {
      onNotify('Could not process that image. Please try another photo.');
    }
  }

  function clearAllPhotos() {
    setPhotos({});
    setResult(null);
  }

  async function withdrawConsentAndDelete() {
    setConsentChecked(false);
    clearAllPhotos();
    setPaywallHit(false);
    if (!userId) {
      onNotify('Local photos cleared.');
      return;
    }
    await fetch('/api/vision/consent/withdraw', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-id': userId },
      body: JSON.stringify({ locale }),
    });
    onNotify('DPDP Section 6 consent withdrawn & all ephemeral photos deleted.');
  }

  async function submitVisionReading() {
    if (!userId) {
      onRequireAuth();
      return;
    }
    if (!consentChecked) {
      onNotify('Please tick the DPDP Section 6 consent checkbox first.');
      return;
    }
    if (!question.trim()) {
      onNotify('Please type your question.');
      return;
    }

    setLoading(true);
    setPaywallHit(false);
    try {
      const photoList = Object.values(photos)
        .filter((p): p is ResizedPhoto => Boolean(p))
        .map(({ slot, mimeType, dataBase64 }) => ({ slot, mimeType, dataBase64 }));

      const deviceIdHash =
        localStorage.getItem('rks_device_id') ||
        (() => {
          const id = `web_${crypto.randomUUID()}`;
          localStorage.setItem('rks_device_id', id);
          return id;
        })();

      const res = await fetch('/api/vision/reading', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-user-id': userId },
        body: JSON.stringify({
          deviceIdHash,
          dob,
          tob,
          question: question.trim(),
          locale,
          dpdpConsentAccepted: true,
          photos: photoList,
        }),
      });
      const data = await res.json();
      if (res.status === 402 || data.paywall) {
        setPaywallHit(true);
        setResult({ text: data.error });
        return;
      }
      if (!res.ok) {
        onNotify(data.error || 'Could not process reading.');
        return;
      }
      setResult({
        text: data.text,
        helplines: data.helplines,
        mode: data.mode,
        freePastRemaining: data.freePastRemaining,
      });
      // Immediately purge local resized base64 previews after successful response
      setPhotos({});
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="rounded-3xl border border-gold/25 bg-gradient-to-br from-[#FFFDF2] via-[#FFF6D6] to-[#FFE7D6] p-4 shadow-sm sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-gold px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
            <Sparkles className="h-3 w-3" /> 1 Free Past Question · Then {currency === 'INR' ? '₹151' : '$5'}
          </div>
          <h3 className="text-sm font-bold text-ivory sm:text-base">
            Palm (Left / Right) + Face AI Reflection — DPDP Section 6 Ephemeral Intake
          </h3>
          <p className="text-[11px] text-muted">
            Ask 1 free past-pattern question with your DOB + optional photos. Images are used ephemerally for traditional reflection only and purged immediately (zero biometric storage).
          </p>
        </div>
        <button
          onClick={() => setExpanded((v) => !v)}
          className="rounded-xl bg-gold px-4 py-2 text-xs font-semibold text-white hover:bg-gold-dark"
        >
          {expanded ? 'Hide Intake' : 'Try 1 Free Question →'}
        </button>
      </div>

      {expanded && (
        <div className="mt-4 space-y-4 border-t border-gold/20 pt-4">
          {/* 3 Photo Slots (Client-side Resize & Compression) */}
          <div className="grid gap-3 sm:grid-cols-3">
            {SLOT_META.map(({ key, label, hi }) => {
              const p = photos[key];
              return (
                <div key={key} className="rounded-2xl border border-gold/20 bg-white p-3 text-center">
                  <div className="text-xs font-semibold text-ivory">{label}</div>
                  <div className="text-[10px] text-muted">{hi}</div>
                  {p ? (
                    <div className="mt-2 space-y-2">
                      <img src={p.previewUrl} alt={label} className="mx-auto h-24 w-24 rounded-xl object-cover" />
                      <button
                        type="button"
                        onClick={() => setPhotos((prev) => ({ ...prev, [key]: undefined }))}
                        className="inline-flex items-center gap-1 text-[10px] font-medium text-red-700 hover:underline"
                      >
                        <Trash2 className="h-3 w-3" /> Remove
                      </button>
                    </div>
                  ) : (
                    <label className="mt-2 flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-gold/40 bg-obsidian/60 py-4 text-[11px] text-gold hover:bg-elevated">
                      <Camera className="mb-1 h-4 w-4" />
                      <span>Upload Photo</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={(e) => handleFile(key, e.target.files?.[0])}
                      />
                    </label>
                  )}
                </div>
              );
            })}
          </div>

          {/* DOB & Time (18+ Age Gate enforced server-side) */}
          <div className="grid gap-2 sm:grid-cols-3">
            <input
              type="date"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              className="min-h-[40px] rounded-xl border border-gold/25 bg-white px-3 text-xs text-ivory"
            />
            <input
              type="time"
              value={tob}
              onChange={(e) => setTob(e.target.value)}
              className="min-h-[40px] rounded-xl border border-gold/25 bg-white px-3 text-xs text-ivory"
            />
            <input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask your 1 free past question (e.g. Mera career phase kaisa raha?)"
              className="min-h-[40px] rounded-xl border border-gold/25 bg-white px-3 text-xs text-ivory"
            />
          </div>

          {/* Unchecked-by-default Itemized DPDP Section 6 Consent Checkbox (Hindi + English) */}
          <label className="flex items-start gap-2.5 rounded-2xl border border-amber-300 bg-amber-50 p-3 text-[11px] leading-relaxed text-amber-950">
            <input
              type="checkbox"
              checked={consentChecked}
              onChange={(e) => setConsentChecked(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[#C62828]"
            />
            <span>
              <strong className="inline-flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" /> DPDP Act 2023 Section 6 Consent (18+ only):
              </strong>{' '}
              I explicitly consent to ephemeral processing of my uploaded palm/face photo(s) strictly for AI palmistry/reflection paired with my birth chart — <strong>not</strong> for biometric identification, fingerprinting, or storage. Images are purged immediately after the response.{' '}
              <span className="text-amber-900">
                (मैं सहमति देता/देती हूँ कि मेरी फ़ोटो केवल AI reflection के लिए तुरंत प्रोसेस कर हटा दी जाएगी — कोई बायोमेट्रिक स्टोरेज नहीं। कोई बैंक/ITR/Aadhaar डॉक्यूमेंट अपलोड न करें।)
              </span>
            </span>
          </label>

          <div className="flex flex-wrap items-center gap-2">
            <button
              disabled={!consentChecked || loading}
              onClick={submitVisionReading}
              className="rounded-xl bg-gold px-5 py-2 text-xs font-semibold text-white hover:bg-gold-dark disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? 'Processing ephemerally...' : 'Get Reflection (1 Free Past Question)'}
            </button>
            <button
              type="button"
              onClick={withdrawConsentAndDelete}
              className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50"
            >
              <Trash2 className="h-3.5 w-3.5" /> Withdraw Consent &amp; Delete
            </button>
          </div>

          {result && (
            <div className="rounded-2xl border border-gold/25 bg-white p-4 text-xs leading-relaxed text-ivory">
              <p>{result.text}</p>
              {result.helplines && (
                <div className="mt-3 space-y-1 rounded-xl border border-amber-400 bg-amber-50 p-3 text-amber-950">
                  <div className="flex items-center gap-1 font-semibold text-amber-800">
                    <AlertTriangle className="h-4 w-4" /> Support Is Available
                  </div>
                  {result.helplines.map((h) => (
                    <div key={h.number}>{h.service}: <strong>{h.number}</strong> ({h.hours})</div>
                  ))}
                </div>
              )}
              {paywallHit && (
                <button
                  onClick={onUnlockPack}
                  className="mt-3 rounded-xl bg-gold px-4 py-2 text-xs font-semibold text-white hover:bg-gold-dark"
                >
                  Unlock Deep-Dive Pack — {currency === 'INR' ? '₹151' : '$5'} via Razorpay →
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
