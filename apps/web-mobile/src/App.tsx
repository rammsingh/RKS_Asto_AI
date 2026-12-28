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

const LANGUAGES = [
  { code: 'en-US', label: 'English (US)' },
  { code: 'en-GB', label: 'English (UK)' },
  { code: 'hi-IN', label: 'हिन्दी (Hindi)' },
  { code: 'hinglish', label: 'Hinglish' },
  { code: 'gu', label: 'ગુજરાતી' },
  { code: 'mr-IN', label: 'मराठी' },
  { code: 'ta-IN', label: 'தமிழ்' },
  { code: 'te-IN', label: 'తెలుగు' },
];

const TIERS = [
  { code: 'free', name: 'S0 · Free Discovery', inr: '₹0', usd: '$0', desc: 'Kundli, Panchang & 5 lifetime AI Qs (no free voice)' },
  { code: 'starter', name: 'S1 · Starter Clarity', inr: '₹199/mo', usd: '$4.99/mo', desc: '40 AI Qs/mo · 3m Sarvam / 2m Eleven · 3 Vault profiles' },
  { code: 'pro', name: 'S2 · Pro Executive', inr: '₹699/mo', usd: '$19.99/mo', desc: '100 AI Qs/mo · 15m voice/mo · 25 Vault profiles · Clarity Mode' },
  { code: 'session_1to1', name: 'S3 · 1:1 Master Session', inr: '₹5,000', usd: '$120', desc: '45–60m live non-recorded video + 12-mo blueprint PDF' },
];

export default function App() {
  const [tab, setTab] = useState<Tab>('home');
  const [lang, setLang] = useState('en-US');
  const [userId, setUserId] = useState<string | null>(null);
  const [userTier, setUserTier] = useState<string>('free');
  const [age18, setAge18] = useState(false);
  const [consent, setConsent] = useState(false);
  const [onboarded, setOnboarded] = useState(false);
  const [panchang, setPanchang] = useState<Record<string, string | number> | null>(null);

  // Chat state
  const [agentSlug, setAgentSlug] = useState('vedic-guru-aarav');
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [remaining, setRemaining] = useState<number>(5);
  const [statusNote, setStatusNote] = useState('');

  // Admin state
  const [adminData, setAdminData] = useState<{
    digest?: { capturedRevenueInr: number; trackedSpendInr: number; ebitdaPct: number; estPatPct: number };
    budgetGuardrails?: Array<{ categoryKey: string; displayName: string; currentSpendInr: number; monthlyCapInr: number; lastAlertLevel: string }>;
    featureFlags?: Record<string, boolean>;
  } | null>(null);

  useEffect(() => {
    fetch('/api/panchang/today')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setPanchang(d))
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
      setRemaining(5 - (data.user.lifetimeChatUsed ?? 0));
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
    if (res.ok) setOnboarded(true);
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

  async function loadAdmin() {
    const res = await fetch('/api/admin/dashboard', {
      headers: { 'x-user-id': '00000000-0000-4000-8000-000000000001' },
    });
    if (res.ok) setAdminData(await res.json());
  }

  async function testAlert() {
    await fetch('/api/admin/budget/test-alert', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-id': '00000000-0000-4000-8000-000000000001' },
      body: JSON.stringify({ categoryKey: 'ai_voice' }),
    });
    setStatusNote('Test alert dispatched to configured n8n webhook.');
  }

  return (
    <div className="min-h-screen bg-obsidian text-ivory">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-gold/20 bg-obsidian/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full border border-gold/40 bg-slatecard text-gold font-semibold">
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
            <span className="rounded-full border border-gold/30 bg-elevated px-2.5 py-1 text-[11px] text-gold uppercase">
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
                <button
                  onClick={() => mockLogin('google')}
                  className="min-h-[44px] flex-1 rounded-xl bg-gold px-4 py-2.5 text-sm font-medium text-obsidian"
                >
                  Continue with Google
                </button>
                <button
                  onClick={() => mockLogin('apple')}
                  className="min-h-[44px] flex-1 rounded-xl border border-ivory/30 bg-elevated px-4 py-2.5 text-sm font-medium text-ivory"
                >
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
                  <div className="mt-2 text-2xl font-semibold text-ivory">{lang === 'en-US' || lang === 'en-GB' ? t.usd : t.inr}</div>
                  <p className="mt-2 text-xs text-muted">{t.desc}</p>
                </div>
              ))}
            </div>
            <p className="text-xs text-muted">
              Stage 4 Private Circle (₹60,000/yr | $1,200/yr) is architected behind a Day-1 feature flag. All guidance is for spiritual reflection and clarity only — not medical, legal, or SEBI investment advice.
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
                    agentSlug === a.slug ? 'bg-gold text-obsidian font-medium' : 'border border-gold/20 bg-slatecard text-ivory'
                  }`}
                >
                  {a.label}
                </button>
              ))}
              <span className="ml-auto self-center text-xs text-muted">Questions left: {remaining}</span>
            </div>

            <div className="min-h-[300px] space-y-3 rounded-2xl border border-gold/20 bg-slatecard p-4">
              {messages.length === 0 && (
                <p className="text-sm text-muted">Ask a calm question about your chart, career focus, or everyday stress. Try testing SEBI or crisis safety guardrails too.</p>
              )}
              {messages.map((m) => (
                <div key={m.id} className={`rounded-xl p-3 text-sm ${m.sender === 'user' ? 'ml-auto max-w-[80%] bg-elevated text-ivory' : 'max-w-[90%] border border-gold/15 bg-obsidian text-ivory'}`}>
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
              <button
                onClick={sendChat}
                disabled={!userId}
                className="min-h-[44px] rounded-xl bg-gold px-5 text-sm font-medium text-obsidian disabled:opacity-40"
              >
                Send
              </button>
            </div>
          </div>
        )}

        {/* Family Vault */}
        {tab === 'vault' && (
          <div className="mx-auto max-w-2xl rounded-2xl border border-gold/20 bg-slatecard p-6">
            <h2 className="text-lg font-semibold text-gold">Family Vault (Private Only)</h2>
            <p className="mt-1 text-sm text-muted">
              Add family or colleague birth profiles. DPDP Section 6 third-party consent is required for non-self profiles, and Section 9 guardian confirmation is required for profiles under 18.
            </p>
            <div className="mt-4 text-xs text-muted">Tier cap enforced dynamically via <code>tier_entitlements.max_vault_profiles</code>.</div>
          </div>
        )}

        {/* Master Scholars (S3) */}
        {tab === 'scholars' && (
          <div className="mx-auto max-w-3xl space-y-4">
            <h2 className="text-lg font-semibold text-gold">1:1 Master Scholars (Non-Recorded Live Video)</h2>
            <p className="text-sm text-muted">
              External billing under Apple Guideline 3.1.3(d). 50/50 split with 7-day dispute hold and CA-configured Section 393 TDS.
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              {['Acharya Raghavendra Shastri', 'Dr. Kavita Nair'].map((name) => (
                <div key={name} className="rounded-2xl border border-gold/20 bg-slatecard p-5">
                  <div className="font-medium text-ivory">{name}</div>
                  <div className="mt-1 text-xs text-muted">Vedic / KP / Vastu · ₹5,000 (IN) / $120 (US-UK)</div>
                  <button className="mt-4 min-h-[40px] w-full rounded-xl border border-gold/40 text-xs text-gold">
                    Book Private 1:1 Session
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Privacy & Delete Account */}
        {tab === 'privacy' && (
          <div className="mx-auto max-w-2xl space-y-4 rounded-2xl border border-gold/20 bg-slatecard p-6">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-gold">
              <ShieldCheck className="h-5 w-5" /> Privacy, DPDP Rights &amp; Delete Account
            </h2>
            <p className="text-sm text-muted">
              Compliant with India DPDP Act 2023 &amp; Rules 2025 (G.S.R. 843(E) / 846(E)). Grievance Officer: <code>director@rksglobal.co.in</code> (SLA ≤ 90 days, target 7–15 days).
            </p>
            <button
              onClick={() => setStatusNote('Delete-account verification flow available at POST /api/public/delete-account (30-day purge; GST records retained per law).')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-red-500/40 bg-red-950/30 px-4 text-sm text-red-200"
            >
              <Trash2 className="h-4 w-4" /> Request Permanent Account Deletion
            </button>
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
            <div className="grid gap-3 sm:grid-cols-2">
              {(adminData?.budgetGuardrails ?? []).map((g) => (
                <div key={g.categoryKey} className="rounded-xl border border-gold/20 bg-slatecard p-4 text-xs">
                  <div className="flex justify-between font-medium text-ivory">
                    <span>{g.displayName}</span>
                    <span className="text-gold">{g.lastAlertLevel.toUpperCase()}</span>
                  </div>
                  <div className="mt-1 text-muted">₹{g.currentSpendInr.toLocaleString('en-IN')} / ₹{g.monthlyCapInr.toLocaleString('en-IN')}</div>
                </div>
              ))}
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
