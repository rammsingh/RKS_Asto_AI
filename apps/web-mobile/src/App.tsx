import { useEffect, useState } from 'react';
import {
  ShieldCheck,
  Sparkles,
  Users,
  MessageSquare,
  Phone,
  Flag,
  Trash2,
  AlertTriangle,
  Settings,
  Globe,
} from 'lucide-react';

type Tab = 'home' | 'chat' | 'vault' | 'scholars' | 'privacy' | 'admin';

interface ChatMsg {
  id: string;
  sender: 'user' | 'assistant' | 'system';
  text: string;
  blockedCategory?: string;
  helplines?: Array<{ service: string; region: string; number: string; hours: string }>;
  upgradePrompt?: string;
}

interface ScholarItem {
  id: string;
  displayName: string;
  bio: string;
  disciplines: string[];
  languages: string[];
  sessionFeeInr: number;
  sessionFeeUsd: number;
  avgRating: number;
}

interface VaultItem {
  id: string;
  profileName: string;
  relationTag: string;
  dob: string;
  birthPlace: string;
  isMinor: boolean;
  chart?: { ascendantSign: string; moonSign: string; moonNakshatra: string };
}

const LANGUAGES = [
  { code: 'en-IN', label: 'English (India)' },
  { code: 'en-US', label: 'English (US)' },
  { code: 'en-GB', label: 'English (UK)' },
  { code: 'hi-IN', label: 'हिन्दी (Hindi)' },
  { code: 'hinglish', label: 'Hinglish' },
  { code: 'gu', label: 'ગુજરાતી' },
  { code: 'mr-IN', label: 'मराठी' },
  { code: 'ta-IN', label: 'தமிழ்' },
  { code: 'te-IN', label: 'తెలుగు' },
  { code: 'bn-IN', label: 'বাংলা' },
  { code: 'kn-IN', label: 'ಕನ್ನಡ' },
  { code: 'ml-IN', label: 'മലയാളം' },
  { code: 'pa-IN', label: 'ਪੰਜਾਬੀ' },
  { code: 'ur-IN', label: 'اردو (RTL)' },
  { code: 'or-IN', label: 'ଓଡ଼ିଆ' },
  { code: 'as-IN', label: 'অসমীয়া' },
  { code: 'ne-NP', label: 'नेपाली' },
  { code: 'bho-IN', label: 'भोजपुरी' },
];

function detectLocalCountry(): 'IN' | 'GLOBAL' {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (tz === 'Asia/Kolkata' || tz === 'Asia/Calcutta') return 'IN';
    const navLang = (navigator.language || '').toLowerCase();
    if (navLang.endsWith('-in') || ['hi', 'gu', 'mr', 'ta', 'te', 'bn', 'kn', 'ml', 'pa', 'or', 'as'].some((p) => navLang.startsWith(p))) {
      return 'IN';
    }
  } catch {
    // ignore
  }
  return 'GLOBAL';
}

const TIERS = [
  { code: 'free', name: 'S0 · Free Discovery', inr: '₹0', usd: '$0', desc: 'Kundli, Panchang & 5 lifetime AI Qs' },
  { code: 'starter', name: 'S1 · Starter Clarity', inr: '₹199/mo', usd: '$4.99/mo', desc: '40 AI Qs/mo · 1-to-1 voice preview in all languages · 3 Vault profiles' },
  { code: 'pro', name: 'S2 · Pro Executive', inr: '₹699/mo', usd: '$19.99/mo', desc: '100 AI Qs/mo · 1-to-1 voice conversation in all languages · 25 Vault profiles · Clarity Mode' },
  { code: 'session_1to1', name: 'S3 · 1:1 Master Session', inr: '₹5,000', usd: '$120', desc: '45–60m 1-to-1 live voice conversation in all languages + 12-mo blueprint PDF' },
];

const ADMIN_DEMO_ID = '00000000-0000-4000-8000-000000000001';

export default function App() {
  const initialIsIndia = detectLocalCountry() === 'IN';
  const [tab, setTab] = useState<Tab>('home');
  const [countryCode, setCountryCode] = useState<string>(initialIsIndia ? 'IN' : 'US');
  const [currency, setCurrency] = useState<'INR' | 'USD'>(initialIsIndia ? 'INR' : 'USD');
  const [lang, setLang] = useState(initialIsIndia ? 'en-IN' : 'en-US');
  const [userId, setUserId] = useState<string | null>(null);
  const [userTier, setUserTier] = useState<string>('free');
  const [age18, setAge18] = useState(false);
  const [consent, setConsent] = useState(false);
  const [onboarded, setOnboarded] = useState(false);
  const [panchang, setPanchang] = useState<Record<string, string | number> | null>(null);
  const [statusNote, setStatusNote] = useState('');

  // Chat state
  const [agentSlug, setAgentSlug] = useState('vedic-guru-aarav');
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [remaining, setRemaining] = useState<number>(5);

  // Vault state
  const [vaultProfiles, setVaultProfiles] = useState<VaultItem[]>([]);
  const [vaultMax, setVaultMax] = useState(1);
  const [vName, setVName] = useState('');
  const [vRel, setVRel] = useState('self');
  const [vDob, setVDob] = useState('1992-05-15');
  const [vPlace, setVPlace] = useState('New Delhi');
  const [vSec6, setVSec6] = useState(false);
  const [vSec9, setVSec9] = useState(false);

  // Scholars state
  const [scholars, setScholars] = useState<ScholarItem[]>([]);

  // DPDP Rights state
  const [dpdpType, setDpdpType] = useState('access');
  const [dpdpDetails, setDpdpDetails] = useState('');
  const [deleteEmail, setDeleteEmail] = useState('');

  // Admin state
  const [adminData, setAdminData] = useState<{
    digest?: { capturedRevenueInr: number; trackedSpendInr: number; ebitdaPct: number; estPatPct: number };
    budgetGuardrails?: Array<{ categoryKey: string; displayName: string; currentSpendInr: number; monthlyCapInr: number; lastAlertLevel: string }>;
    featureFlags?: Record<string, boolean>;
  } | null>(null);

  useEffect(() => {
    fetch('/api/config/public')
      .then((r) => (r.ok ? r.json() : null))
      .then((cfg) => {
        if (cfg?.detectedCountry && cfg.detectedCountry !== 'UNKNOWN') {
          setCountryCode(cfg.detectedCountry);
          setCurrency(cfg.detectedCurrency === 'INR' ? 'INR' : 'USD');
          if (cfg.detectedCountry === 'IN') {
            setLang((prev) => (prev === 'en-US' ? 'en-IN' : prev));
          }
        }
      })
      .catch(() => undefined);
    fetch('/api/panchang/today')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setPanchang(d))
      .catch(() => undefined);
    fetch('/api/scholars')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.scholars && setScholars(d.scholars))
      .catch(() => undefined);
  }, []);

  async function mockLogin(provider: 'google' | 'apple') {
    const res = await fetch('/api/auth/oauth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        provider,
        idToken: `demo-${provider}-token`,
        deviceIdHash: 'local-browser-device-01',
        platform: 'web',
        preferredLanguage: lang,
        fullName: 'RKS Member',
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setUserId(data.user.id);
      setUserTier(data.user.tierCode);
      setRemaining(Math.max(0, 5 - (data.user.lifetimeChatUsed ?? 0)));
      setStatusNote(`Signed in via ${provider === 'apple' ? 'Apple' : 'Google'}.`);
    }
  }

  async function completeOnboarding() {
    if (!userId || !age18 || !consent) return;
    const res = await fetch('/api/auth/onboarding', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-id': userId },
      body: JSON.stringify({ age18Confirmed: true, coreConsentAccepted: true, marketingOptIn: false, preferredLanguage: lang }),
    });
    if (res.ok) {
      setOnboarded(true);
      await loadVault(userId);
    }
  }

  async function loadVault(uid = userId) {
    if (!uid) return;
    const res = await fetch('/api/vault', { headers: { 'x-user-id': uid } });
    if (res.ok) {
      const data = await res.json();
      setVaultProfiles(data.profiles ?? []);
      setVaultMax(data.maxProfiles ?? 1);
    }
  }

  async function createVaultProfile() {
    if (!userId || !vName.trim()) return;
    const res = await fetch('/api/vault', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-id': userId },
      body: JSON.stringify({
        profileName: vName.trim(),
        relationTag: vRel,
        dob: vDob,
        birthPlace: vPlace,
        latitude: 28.6139,
        longitude: 77.209,
        ianaTimezone: 'Asia/Kolkata',
        thirdPartyConsentConfirmed: vSec6,
        guardianConfirmed: vSec9,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setStatusNote(data.error || 'Could not save profile.');
      return;
    }
    setVName('');
    setStatusNote(`Saved ${data.profileName} (${data.chart?.ascendantSign} Asc / ${data.chart?.moonSign} Moon).`);
    await loadVault();
  }

  async function sendChat() {
    if (!input.trim() || !userId) return;
    const userText = input.trim();
    setInput('');
    setMessages((m) => [...m, { id: crypto.randomUUID(), sender: 'user', text: userText }]);

    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-id': userId },
      body: JSON.stringify({ agentSlug, message: userText, language: lang }),
    });
    if (res.ok) {
      const data = await res.json();
      setRemaining(data.remainingMessages);
      setMessages((m) => [
        ...m,
        {
          id: data.messageId,
          sender: data.sender,
          text: data.text,
          blockedCategory: data.blockedCategory,
          helplines: data.helplines,
          upgradePrompt: data.upgradePrompt,
        },
      ]);
    }
  }

  async function flagMessage(messageId: string) {
    if (!userId) return;
    await fetch('/api/chat/report', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-id': userId },
      body: JSON.stringify({ messageId, reasonCode: 'inaccurate_chart', notes: 'Flagged from chat UI' }),
    });
    setStatusNote('Thank you — AI response reported for safety review.');
  }

  async function bookScholarSession(scholarId: string) {
    if (!userId) {
      setStatusNote('Please sign in first to book a 1:1 Master Scholar session.');
      return;
    }
    const res = await fetch('/api/sessions/book', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-id': userId },
      body: JSON.stringify({ scholarId }),
    });
    const data = await res.json();
    if (res.ok) {
      setStatusNote(`1:1 session scheduled! Invoice: ${data.invoiceNumber} (50/50 split, 7-day hold).`);
    } else {
      setStatusNote(data.error || 'Booking failed.');
    }
  }

  async function submitDpdpRequest() {
    if (!userId) {
      setStatusNote('Sign in to submit an authenticated DPDP rights request.');
      return;
    }
    const res = await fetch('/api/dpdp/rights', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-id': userId },
      body: JSON.stringify({ requestType: dpdpType, details: dpdpDetails }),
    });
    if (res.ok) {
      setDpdpDetails('');
      setStatusNote(`DPDP ${dpdpType} request logged (SLA ≤ 90 days, target 7–15 days).`);
    }
  }

  async function requestAccountDeletion() {
    if (userId) {
      const res = await fetch('/api/users/me', { method: 'DELETE', headers: { 'x-user-id': userId } });
      if (res.ok) {
        setStatusNote('In-app account deletion initiated (30-day purge; anonymized GST records retained per law).');
        setUserId(null);
        setOnboarded(false);
        return;
      }
    }
    if (!deleteEmail.trim()) {
      setStatusNote('Enter your account email to submit a public deletion request.');
      return;
    }
    const res = await fetch('/api/public/delete-account', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: deleteEmail.trim() }),
    });
    const data = await res.json();
    setStatusNote(data.message || data.error || 'Deletion request processed.');
  }

  async function loadAdmin() {
    const res = await fetch('/api/admin/dashboard', { headers: { 'x-user-id': ADMIN_DEMO_ID } });
    if (res.ok) setAdminData(await res.json());
  }

  async function toggleFlag(key: string, enabled: boolean) {
    const res = await fetch(`/api/admin/config/${key}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'x-user-id': ADMIN_DEMO_ID },
      body: JSON.stringify({ enabled }),
    });
    if (res.ok) {
      setStatusNote(`Flag ${key} set to ${enabled}`);
      await loadAdmin();
    }
  }

  async function testAlert() {
    await fetch('/api/admin/budget/test-alert', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-id': ADMIN_DEMO_ID },
      body: JSON.stringify({ categoryKey: 'ai_voice' }),
    });
    setStatusNote('Test alert dispatched to configured n8n webhook.');
  }

  return (
    <div dir={lang === 'ur-IN' ? 'rtl' : 'ltr'} className="min-h-screen bg-obsidian text-ivory">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-gold/20 bg-obsidian/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full border border-gold/40 bg-slatecard font-semibold text-gold">
              R
            </div>
            <div>
              <div className="text-sm font-semibold tracking-wide text-ivory">RKS Astro</div>
              <div className="text-[11px] text-muted">by RKS Global AI · Zero Ads</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Globe className="h-4 w-4 text-gold" />
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value)}
              className="rounded-lg border border-gold/25 bg-slatecard px-2 py-1 text-xs text-ivory"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>{l.label}</option>
              ))}
            </select>
            <span className="rounded-full border border-gold/30 bg-elevated px-2.5 py-1 text-[11px] uppercase text-gold">
              {userTier}
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-4 py-6 pb-24">
        {statusNote && (
          <div className="mb-4 rounded-xl border border-gold/25 bg-slatecard px-4 py-2 text-xs text-gold">
            {statusNote}
          </div>
        )}

        {/* Auth & DPDP Onboarding Gate */}
        {(!userId || !onboarded) && tab !== 'privacy' && tab !== 'admin' && (
          <section className="mx-auto mb-8 max-w-xl rounded-2xl border border-gold/25 bg-slatecard p-6">
            <h1 className="text-xl font-semibold text-ivory">Namaste — Calm Guidance, Zero Ads</h1>
            <p className="mt-1 text-sm text-muted">
              Deterministic Vedic charts (MIT astronomy-engine), AI voice &amp; clarity, and live 1:1 Master Scholars.
            </p>
            {!userId ? (
              <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                <button onClick={() => mockLogin('google')} className="min-h-[44px] flex-1 rounded-xl bg-gold px-4 py-2.5 text-sm font-medium text-obsidian">
                  Continue with Google
                </button>
                <button onClick={() => mockLogin('apple')} className="min-h-[44px] flex-1 rounded-xl border border-ivory/30 bg-elevated px-4 py-2.5 text-sm font-medium text-ivory">
                  Sign in with Apple
                </button>
              </div>
            ) : (
              <div className="mt-5 space-y-3 text-sm">
                <label className="flex items-start gap-2.5">
                  <input type="checkbox" checked={age18} onChange={(e) => setAge18(e.target.checked)} className="mt-1" />
                  <span>I confirm I am 18 years or older (DPDP Act Sec 9).</span>
                </label>
                <label className="flex items-start gap-2.5">
                  <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1" />
                  <span>
                    I consent to processing birth details and prompts via AI vendors solely for charts and clarity guidance.
                    (No bank statements, ITR, or Demat docs are ever requested.)
                  </span>
                </label>
                <button
                  disabled={!age18 || !consent}
                  onClick={completeOnboarding}
                  className="min-h-[44px] w-full rounded-xl bg-gold px-4 py-2.5 font-medium text-obsidian disabled:opacity-40"
                >
                  Enter RKS Astro
                </button>
              </div>
            )}
          </section>
        )}

        {/* Home / Value Ladder */}
        {tab === 'home' && (
          <div className="space-y-6">
            {panchang && (
              <div className="rounded-2xl border border-gold/20 bg-slatecard p-5">
                <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-gold">
                  <Sparkles className="h-4 w-4" /> Today&apos;s Cached Panchang
                </div>
                <div className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-4">
                  <div><div className="text-xs text-muted">Paksha / Tithi</div><div className="text-sm font-medium">{panchang.paksha} · {panchang.tithiNumber}</div></div>
                  <div><div className="text-xs text-muted">Moon Nakshatra</div><div className="text-sm font-medium">{panchang.nakshatra}</div></div>
                  <div><div className="text-xs text-muted">Moon Sign</div><div className="text-sm font-medium">{panchang.moonSign}</div></div>
                  <div><div className="text-xs text-muted">Sun Sign</div><div className="text-sm font-medium">{panchang.sunSign}</div></div>
                </div>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {TIERS.map((t) => (
                <div key={t.code} className="rounded-2xl border border-gold/20 bg-slatecard p-5">
                  <div className="text-xs text-gold">{t.name}</div>
                  <div className="mt-2 text-2xl font-semibold text-ivory">{currency === 'INR' ? t.inr : t.usd}</div>
                  <p className="mt-2 text-xs text-muted">{t.desc}</p>
                </div>
              ))}
            </div>
            <p className="text-xs text-muted">
              Showing pricing in <strong>{currency}</strong> ({countryCode === 'IN' ? 'India · ex-GST' : 'International'}). Stage 4 Private Circle ({currency === 'INR' ? '₹60,000/yr' : '$1,200/yr'}) is architected behind a Day-1 feature flag. All guidance is for spiritual reflection and clarity only — not medical, legal, or SEBI investment advice.
            </p>
          </div>
        )}

        {/* AI Chat & Executive Clarity */}
        {tab === 'chat' && (
          <div className="mx-auto max-w-3xl space-y-4">
            <div className="rounded-xl border border-gold/25 bg-elevated px-4 py-2 text-xs text-muted">
              AI Disclosure (NY Companion Policy, repeated every 3 hours): You are chatting with an AI Wellness &amp; Astrology Companion — not a human, doctor, or therapist.
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                { slug: 'vedic-guru-aarav', label: 'Guru Aarav (Vedic)' },
                { slug: 'career-guide-dev', label: 'Coach Dev (Career)' },
                { slug: 'positive-saathi', label: 'RKS Saathi (Clarity)' },
                { slug: 'vastu-meera', label: 'Meera (Vastu & Tarot)' },
              ].map((a) => (
                <button
                  key={a.slug}
                  onClick={() => setAgentSlug(a.slug)}
                  className={`min-h-[40px] rounded-full px-3.5 text-xs ${
                    agentSlug === a.slug ? 'bg-gold font-medium text-obsidian' : 'border border-gold/20 bg-slatecard text-ivory'
                  }`}
                >
                  {a.label}
                </button>
              ))}
              <span className="ms-auto self-center text-xs text-muted">Questions left: {remaining}</span>
            </div>

            <div className="min-h-[300px] space-y-3 rounded-2xl border border-gold/20 bg-slatecard p-4">
              {messages.length === 0 && (
                <p className="text-sm text-muted">Ask a calm question about your chart, career focus, or everyday stress.</p>
              )}
              {messages.map((m) => (
                <div key={m.id} className={`rounded-xl p-3 text-sm ${m.sender === 'user' ? 'ms-auto max-w-[80%] bg-elevated text-ivory' : 'max-w-[90%] border border-gold/15 bg-obsidian text-ivory'}`}>
                  <p>{m.text}</p>
                  {m.helplines && (
                    <div className="mt-3 space-y-1 rounded-lg border border-amber-400/40 bg-amber-950/30 p-3 text-xs">
                      <div className="flex items-center gap-1.5 font-semibold text-amber-300">
                        <AlertTriangle className="h-4 w-4" /> Free, Confidential Support
                      </div>
                      {m.helplines.map((h) => (
                        <div key={h.number}>{h.service} ({h.region}): <strong>{h.number}</strong> · {h.hours}</div>
                      ))}
                    </div>
                  )}
                  {m.sender === 'assistant' && (
                    <button onClick={() => flagMessage(m.id)} className="mt-2 inline-flex items-center gap-1 text-[11px] text-muted hover:text-gold">
                      <Flag className="h-3 w-3" /> Report AI response
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && sendChat()}
                placeholder={userId ? 'Write your question...' : 'Sign in above first...'}
                className="min-h-[44px] flex-1 rounded-xl border border-gold/25 bg-slatecard px-4 text-sm text-ivory outline-none"
              />
              <button onClick={sendChat} disabled={!userId} className="min-h-[44px] rounded-xl bg-gold px-5 text-sm font-medium text-obsidian disabled:opacity-40">
                Send
              </button>
            </div>
          </div>
        )}

        {/* Family Vault */}
        {tab === 'vault' && (
          <div className="mx-auto max-w-2xl space-y-4 rounded-2xl border border-gold/20 bg-slatecard p-6">
            <h2 className="text-lg font-semibold text-gold">Family Vault ({vaultProfiles.length} / {vaultMax})</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <input value={vName} onChange={(e) => setVName(e.target.value)} placeholder="Profile name" className="min-h-[42px] rounded-xl border border-gold/20 bg-obsidian px-3 text-sm" />
              <select value={vRel} onChange={(e) => setVRel(e.target.value)} className="min-h-[42px] rounded-xl border border-gold/20 bg-obsidian px-3 text-sm">
                <option value="self">Self</option>
                <option value="spouse">Spouse</option>
                <option value="parent">Parent</option>
                <option value="child">Child</option>
                <option value="heir">Heir</option>
                <option value="business_partner">Business Partner</option>
              </select>
              <input type="date" value={vDob} onChange={(e) => setVDob(e.target.value)} className="min-h-[42px] rounded-xl border border-gold/20 bg-obsidian px-3 text-sm" />
              <input value={vPlace} onChange={(e) => setVPlace(e.target.value)} placeholder="Birth city" className="min-h-[42px] rounded-xl border border-gold/20 bg-obsidian px-3 text-sm" />
            </div>
            <label className="flex items-start gap-2 text-xs text-muted">
              <input type="checkbox" checked={vSec6} onChange={(e) => setVSec6(e.target.checked)} className="mt-0.5" />
              <span>DPDP Sec 6: I have consent to store this non-self person&apos;s birth details privately.</span>
            </label>
            <label className="flex items-start gap-2 text-xs text-muted">
              <input type="checkbox" checked={vSec9} onChange={(e) => setVSec9(e.target.checked)} className="mt-0.5" />
              <span>DPDP Sec 9: If under 18, I confirm I am the parent or legal guardian.</span>
            </label>
            <button onClick={createVaultProfile} disabled={!userId} className="min-h-[44px] w-full rounded-xl bg-gold text-sm font-medium text-obsidian disabled:opacity-40">
              Save Birth Profile
            </button>
            <div className="space-y-2 pt-2">
              {vaultProfiles.map((p) => (
                <div key={p.id} className="rounded-xl border border-gold/15 bg-obsidian p-3 text-xs">
                  <div className="font-medium text-ivory">{p.profileName} · <span className="text-gold">{p.relationTag}</span> {p.isMinor && '(Minor)'}</div>
                  {p.chart && <div className="text-muted">Asc: {p.chart.ascendantSign} · Moon: {p.chart.moonSign} ({p.chart.moonNakshatra})</div>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Master Scholars (S3) */}
        {tab === 'scholars' && (
          <div className="mx-auto max-w-3xl space-y-4">
            <h2 className="text-lg font-semibold text-gold">1:1 Master Scholars (Live Voice Conversation)</h2>
            <p className="text-sm text-muted">
              Private, real-time 1-to-1 voice conversation in your preferred language.
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              {scholars.map((s) => (
                <div key={s.id} className="rounded-2xl border border-gold/20 bg-slatecard p-5">
                  <div className="font-medium text-ivory">{s.displayName}</div>
                  <div className="mt-1 text-xs text-muted">
                    {s.disciplines.join(' / ')} · {currency === 'INR' ? `₹${s.sessionFeeInr.toLocaleString('en-IN')}` : `$${s.sessionFeeUsd}`} · ★ {s.avgRating}
                  </div>
                  <p className="mt-2 text-xs text-muted">{s.bio}</p>
                  <button onClick={() => bookScholarSession(s.id)} className="mt-4 min-h-[40px] w-full rounded-xl border border-gold/40 text-xs text-gold hover:bg-gold/10">
                    Book Private 1:1 Session
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Privacy & Delete Account */}
        {tab === 'privacy' && (
          <div className="mx-auto max-w-2xl space-y-5 rounded-2xl border border-gold/20 bg-slatecard p-6">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-gold">
              <ShieldCheck className="h-5 w-5" /> Privacy, DPDP Rights &amp; Delete Account
            </h2>
            <p className="text-sm text-muted">
              Compliant with India DPDP Act 2023 &amp; Rules 2025 (G.S.R. 843(E) / 846(E)). Grievance Officer: <code>director@rksglobal.co.in</code> (SLA ≤ 90 days, target 7–15 days).
            </p>
            <div className="space-y-2 rounded-xl border border-gold/15 bg-obsidian p-4">
              <div className="text-xs font-medium text-gold">Submit DPDP Rights Request</div>
              <select value={dpdpType} onChange={(e) => setDpdpType(e.target.value)} className="min-h-[40px] w-full rounded-lg border border-gold/20 bg-slatecard px-3 text-xs">
                <option value="access">Access My Data</option>
                <option value="correction">Correction</option>
                <option value="erasure">Erasure</option>
                <option value="nomination">Nomination (Sec 14)</option>
                <option value="grievance">Grievance</option>
              </select>
              <input value={dpdpDetails} onChange={(e) => setDpdpDetails(e.target.value)} placeholder="Optional details..." className="min-h-[40px] w-full rounded-lg border border-gold/20 bg-slatecard px-3 text-xs" />
              <button onClick={submitDpdpRequest} className="min-h-[40px] rounded-lg bg-gold px-4 text-xs font-medium text-obsidian">Submit Request</button>
            </div>
            <div className="space-y-2">
              {!userId && (
                <input value={deleteEmail} onChange={(e) => setDeleteEmail(e.target.value)} placeholder="Account email for public deletion request" className="min-h-[42px] w-full rounded-xl border border-red-500/30 bg-obsidian px-3 text-xs" />
              )}
              <button onClick={requestAccountDeletion} className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-red-500/40 bg-red-950/30 px-4 text-sm text-red-200">
                <Trash2 className="h-4 w-4" /> Request Permanent Account Deletion
              </button>
            </div>
          </div>
        )}

        {/* Admin Command Center */}
        {tab === 'admin' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gold">Admin Command Center &amp; Budget Watchdog</h2>
              <div className="flex gap-2">
                <button onClick={loadAdmin} className="min-h-[40px] rounded-xl bg-gold px-4 text-xs font-medium text-obsidian">Refresh Live</button>
                <button onClick={testAlert} className="min-h-[40px] rounded-xl border border-gold/30 px-4 text-xs text-gold">Send Test Alert</button>
              </div>
            </div>
            {adminData?.digest && (
              <div className="grid gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-gold/20 bg-slatecard p-4"><div className="text-xs text-muted">Captured Rev</div><div className="text-lg font-semibold">₹{adminData.digest.capturedRevenueInr}</div></div>
                <div className="rounded-xl border border-gold/20 bg-slatecard p-4"><div className="text-xs text-muted">Tracked Spend</div><div className="text-lg font-semibold">₹{adminData.digest.trackedSpendInr}</div></div>
                <div className="rounded-xl border border-gold/20 bg-slatecard p-4"><div className="text-xs text-muted">EBITDA %</div><div className="text-lg font-semibold text-gold">{adminData.digest.ebitdaPct}%</div></div>
                <div className="rounded-xl border border-gold/20 bg-slatecard p-4"><div className="text-xs text-muted">Est. PAT %</div><div className="text-lg font-semibold text-gold">{adminData.digest.estPatPct}%</div></div>
              </div>
            )}
            {adminData?.featureFlags && (
              <div className="flex flex-wrap gap-2">
                {Object.entries(adminData.featureFlags).map(([k, v]) => (
                  <button
                    key={k}
                    onClick={() => toggleFlag(k, !v)}
                    className={`rounded-full px-3 py-1.5 text-xs border ${v ? 'border-gold bg-gold/20 text-gold' : 'border-gold/20 bg-slatecard text-muted'}`}
                  >
                    {k}: {v ? 'ON' : 'OFF'}
                  </button>
                ))}
              </div>
            )}
            <div className="grid gap-3 sm:grid-cols-2">
              {(adminData?.budgetGuardrails ?? []).map((g) => {
                const pct = Math.min(100, Math.round((g.currentSpendInr / g.monthlyCapInr) * 100));
                return (
                  <div key={g.categoryKey} className="rounded-xl border border-gold/20 bg-slatecard p-4 text-xs">
                    <div className="flex justify-between font-medium text-ivory">
                      <span>{g.displayName}</span>
                      <span className="text-gold">{g.lastAlertLevel.toUpperCase()} ({pct}%)</span>
                    </div>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-obsidian">
                      <div className="h-full bg-gold" style={{ width: `${pct}%` }} />
                    </div>
                    <div className="mt-1 text-muted">₹{g.currentSpendInr.toLocaleString('en-IN')} / ₹{g.monthlyCapInr.toLocaleString('en-IN')}</div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>

      {/* Bottom Safe-Area Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 border-t border-gold/20 bg-obsidian/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl justify-around px-2 py-2 text-[11px]">
          {[
            { id: 'home', label: 'Home', icon: Sparkles },
            { id: 'chat', label: 'AI & Clarity', icon: MessageSquare },
            { id: 'vault', label: 'Vault', icon: Users },
            { id: 'scholars', label: '1:1 Experts', icon: Phone },
            { id: 'privacy', label: 'DPDP', icon: ShieldCheck },
            { id: 'admin', label: 'Admin', icon: Settings },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setTab(item.id as Tab);
                  if (item.id === 'admin') loadAdmin();
                  if (item.id === 'vault' && userId) loadVault();
                }}
                className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 px-2 ${
                  tab === item.id ? 'text-gold' : 'text-muted'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
