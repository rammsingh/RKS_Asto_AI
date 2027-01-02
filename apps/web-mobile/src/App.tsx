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
  CheckCircle2,
  Ban,
  Eye,
  HeartHandshake,
  Crown,
  Lock,
  LogIn,
  CreditCard,
  CalendarDays,
  Bookmark,
  Volume2,
} from 'lucide-react';
import { VedicHub, type HubSection } from './components/VedicHub';
import { PlaceAutocomplete } from './components/PlaceAutocomplete';
import { AdSlot } from './components/AdSlot';
import { PersonaAvatar } from './components/PersonaAvatar';
import { VisionReadingPanel } from './components/VisionReadingPanel';
import { applySeoMeta } from './lib/seoManager';
import { RASHIFAL_2027 } from './data/vedicHubData';
import { AI_ASTROLOGERS, AI_DISCIPLINES, AI_LANGUAGES } from './data/aiAstrologers';

type Tab = 'home' | 'calendar' | 'chat' | 'vault' | 'scholars' | 'pricing' | 'account' | 'admin' | 'auth';
type ViewMode = 'member' | 'scholar' | 'concierge' | 'ops' | 'admin';

interface ChatMsg {
  id: string;
  sender: 'user' | 'assistant' | 'system';
  text: string;
  helplines?: Array<{ service: string; region: string; number: string; hours: string }>;
  chartSummary?: {
    profileName?: string;
    dob?: string;
    ascendantSign: string;
    moonSign: string;
    moonNakshatra: string;
    currentDasha?: string;
  };
  languageDetected?: 'hi' | 'hinglish' | 'en';
}

interface ScholarItem {
  id: string;
  displayName: string;
  bio: string;
  disciplines: string[];
  languages: string[];
  experienceYears?: number;
  sessionFeeInr: number;
  sessionFeeUsd: number;
  avgRating: number;
  totalSessions?: number;
  availability?: 'online' | 'busy' | 'scheduled';
  verified?: boolean;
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

interface AdminUserRow {
  id: string;
  fullName: string;
  email: string;
  role: string;
  tierCode: string;
  isBlocked: boolean;
  activeMode: ViewMode;
  allowedModes: ViewMode[];
}

interface AccessRequestRow {
  id: string;
  userName: string;
  userEmail: string;
  requestedModes: ViewMode[];
  reason?: string;
  status: 'pending' | 'approved' | 'rejected';
}

const MODE_META: Record<ViewMode, { label: string; desc: string }> = {
  member: { label: 'Member View', desc: 'Daily guidance, chat, family & booking' },
  scholar: { label: 'Expert View', desc: 'Manage live 1-to-1 consultations' },
  concierge: { label: 'Concierge View', desc: 'Assist VIP & repeat members' },
  ops: { label: 'Support View', desc: 'Help requests & safety reviews' },
  admin: { label: 'Super Admin', desc: 'Full access, approvals & user control' },
};

const ALL_MODES: ViewMode[] = ['member', 'scholar', 'concierge', 'ops', 'admin'];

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
  { code: 'ur-IN', label: 'اردو' },
  { code: 'or-IN', label: 'ଓଡ଼ିଆ' },
  { code: 'as-IN', label: 'অসমীয়া' },
  { code: 'ne-NP', label: 'नेपाली' },
  { code: 'bho-IN', label: 'भोजपुरी' },
];

const PLANS = [
  {
    code: 'free',
    badge: 'FREE FOREVER',
    name: 'Free Start',
    inr: '₹0',
    usd: '$0',
    desc: 'Your free daily Vedic guide & AI text chat',
    features: [
      'Free instant Kundli (Lagna, Rashi & D9)',
      'Free Today’s Panchang & Rahu Kaal',
      'Free Daily, Weekly, Monthly & 2027 Rashifal',
      'Free 2027 Indian Calendar & Festivals',
      'Free AI text chat questions (fair-use)',
      'Free Lal Kitab, Upay & Numerology tools',
      'Free Family Circle starter profile',
    ],
  },
  {
    code: 'starter',
    badge: '',
    name: 'Starter Voice Plan',
    inr: '₹199/mo',
    usd: '$4.99/mo',
    desc: 'Step into 1-to-1 AI Voice calling',
    features: [
      'Everything FREE in Free Start',
      '1-to-1 AI Voice calling in all languages',
      'Hindi, English, Tamil, Telugu & 13 more',
      'Unlimited fair-use AI text chat priority',
      '3 saved Family Circle profiles',
      'Free Kundli Matching harmony preview',
      'Cancel anytime with no hidden fees',
    ],
  },
  {
    code: 'pro',
    badge: 'MOST POPULAR',
    name: 'Pro Voice Plan',
    inr: '₹699/mo',
    usd: '$19.99/mo',
    desc: 'Complete unlimited-feel voice & family plan',
    features: [
      'Everything included in Starter Voice',
      'Extended 1-to-1 AI Voice calling monthly',
      'All 200 specialized AI guides across 16 fields',
      'Unlimited-feel access to 25 Family profiles',
      'Full 2027 yearly guidance & reminders',
      'Bookmark favorite human experts',
      'Private, encrypted birth profile vault',
    ],
  },
  {
    code: 'session_1to1',
    badge: 'PREMIUM',
    name: 'Premium 1-to-1 Human Expert',
    inr: '₹5,000',
    usd: '$120',
    desc: 'Premium private live session with a senior verified astrologer',
    features: [
      'Premium 45–60 min live 1-to-1 voice call',
      'Unlimited chart questions during session',
      'Unlimited family charts reviewed on call',
      'Verified senior certified human astrologer',
      'Speak in your preferred regional language',
      'Premium private non-recorded guarantee',
      'Transparent one-time fee & GST invoice',
    ],
  },
];

const RASHI_LIST = [
  { id: 'aries', en: 'Aries', hi: 'मेष', num: 9, color: 'Coral Blue', time: '9:00 AM – 11:00 AM', tip: 'Channel your natural initiative into one clear priority today; calm pacing brings stronger results.', career: 'Clear focus helps finish a pending project smoothly.', family: 'Warm, patient listening deepens trust at home.', energy: 'Take a short morning walk to stay balanced.' },
  { id: 'taurus', en: 'Taurus', hi: 'वृषभ', num: 6, color: 'Soft White', time: '10:30 AM – 12:00 PM', tip: 'Steady planning pays off today. Take a short pause before major commitments and trust practical facts.', career: 'Reliable follow-through earns quiet appreciation.', family: 'Share a relaxed meal or conversation with loved ones.', energy: 'Keep hydration and meal timings consistent.' },
  { id: 'gemini', en: 'Gemini', hi: 'मिथुन', num: 5, color: 'Mint Green', time: '11:00 AM – 1:00 PM', tip: 'Meaningful conversations open fresh perspectives. Keep communication crisp and listen actively.', career: 'Brainstorming and emails go smoothly before afternoon.', family: 'A thoughtful message brightens a sibling or friend’s day.', energy: 'Short screen breaks refresh mental clarity.' },
  { id: 'cancer', en: 'Cancer', hi: 'कर्क', num: 2, color: 'Pearl Cream', time: '8:00 AM – 10:00 AM', tip: 'Home and family harmony take center stage. A kind check-in with a loved one lifts your mood.', career: 'Supportive teamwork moves tasks ahead effortlessly.', family: 'Prioritize calm quality time with elders or family.', energy: 'Protect peaceful sleep hours tonight.' },
  { id: 'leo', en: 'Leo', hi: 'सिंह', num: 1, color: 'Warm Gold', time: '12:00 PM – 2:00 PM', tip: 'Lead with warmth and clarity. Collaborative discussions move smoothly when you invite input.', career: 'Step up confidently to organize group priorities.', family: 'Express gratitude openly — it brings instant smiles.', energy: 'Steady posture and deep breathing recharge focus.' },
  { id: 'virgo', en: 'Virgo', hi: 'कन्या', num: 5, color: 'Sage Green', time: '9:30 AM – 11:30 AM', tip: 'Organizing one pending task clears mental space. Avoid over-analyzing small details today.', career: 'Reviewing plans calmly spots a simple improvement.', family: 'Keep expectations gentle and celebrate small efforts.', energy: 'Decluttering your desk eases mental fatigue.' },
  { id: 'libra', en: 'Libra', hi: 'तुला', num: 6, color: 'Sky Blue', time: '2:00 PM – 4:00 PM', tip: 'Balance focus with rest. Honest, gentle conversations strengthen both work and personal trust.', career: 'Diplomacy resolves a scheduling or team difference.', family: 'Shared plans feel lighter when discussed calmly.', energy: 'Evening stretching helps release tension.' },
  { id: 'scorpio', en: 'Scorpio', hi: 'वृश्चिक', num: 8, color: 'Deep Teal', time: '4:00 PM – 6:00 PM', tip: 'Deep focus supports research and problem-solving. Let go of minor distractions calmly.', career: 'Uninterrupted focus yields strong analytical progress.', family: 'Open, calm honesty builds stronger understanding.', energy: 'Quiet evening music helps unwind smoothly.' },
  { id: 'sagittarius', en: 'Sagittarius', hi: 'धनु', num: 3, color: 'Saffron', time: '10:00 AM – 12:00 PM', tip: 'Optimism and curiosity guide your day. Explore a new skill or plan an upcoming milestone.', career: 'Learning something practical sparks fresh motivation.', family: 'Plan a joyful weekend outing or catch-up.', energy: 'Sunlight and light movement boost your mood.' },
  { id: 'capricorn', en: 'Capricorn', hi: 'मकर', num: 8, color: 'Slate Blue', time: '11:30 AM – 1:30 PM', tip: 'Consistent effort builds lasting momentum. Celebrate small wins alongside long-term goals.', career: 'Disciplined execution puts you ahead of schedule.', family: 'Unplug briefly to be fully present at home.', energy: 'Steady pacing prevents late-day burnout.' },
  { id: 'aquarius', en: 'Aquarius', hi: 'कुंभ', num: 4, color: 'Electric Blue', time: '3:00 PM – 5:00 PM', tip: 'Creative thinking shines today. Share practical ideas with trusted colleagues or mentors.', career: 'Innovative approaches simplify a routine task.', family: 'Connect with a friend who shares your curiosity.', energy: 'Try 5 minutes of quiet breathing between tasks.' },
  { id: 'pisces', en: 'Pisces', hi: 'मीन', num: 7, color: 'Lavender', time: '6:00 PM – 7:30 PM', tip: 'Quiet reflection restores clarity. Protect calm personal time and keep boundaries gentle.', career: 'Creative and thoughtful work flows best quietly.', family: 'Compassionate listening makes someone feel valued.', energy: 'Restful evening routines sharpen tomorrow’s focus.' },
];

const ADMIN_DEMO_ID = '00000000-0000-4000-8000-000000000001';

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

function detectIsIosDevice(): boolean {
  try {
    const ua = navigator.userAgent || '';
    if (/iPhone|iPad|iPod/i.test(ua)) return true;
    // Modern iPadOS reports MacIntel with touch points
    if (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) return true;
  } catch {
    // ignore
  }
  return false;
}

export default function App() {
  const initialIsIndia = detectLocalCountry() === 'IN';
  const isIosDevice = detectIsIosDevice();
  const [tab, setTab] = useState<Tab>('home');
  const [countryCode, setCountryCode] = useState<string>(initialIsIndia ? 'IN' : 'US');
  const [currency, setCurrency] = useState<'INR' | 'USD'>(initialIsIndia ? 'INR' : 'USD');
  const [lang, setLang] = useState(initialIsIndia ? 'en-IN' : 'en-US');

  // Auth & multi-view state
  const [userId, setUserId] = useState<string | null>(null);
  const [userName, setUserName] = useState<string>('Guest');
  const [userTier, setUserTier] = useState<string>('free');
  const [isSuperAdmin, setIsSuperAdmin] = useState<boolean>(false);
  const [activeMode, setActiveMode] = useState<ViewMode>('member');
  const [allowedModes, setAllowedModes] = useState<ViewMode[]>(['member']);
  const [age18, setAge18] = useState(false);
  const [consent, setConsent] = useState(false);
  const [onboarded, setOnboarded] = useState(false);
  const [toast, setToast] = useState('');

  // Default registration birth profile (saved automatically as 'self' in Family Circle)
  const [regName, setRegName] = useState('');
  const [regGender, setRegGender] = useState('Not Specified');
  const [regPlace, setRegPlace] = useState('');
  const [regDob, setRegDob] = useState('');
  const [regTob, setRegTob] = useState('');
  const [regMarital, setRegMarital] = useState('Not Specified');
  const [regOccupation, setRegOccupation] = useState('Not Specified');

  // Public content
  const [panchang, setPanchang] = useState<Record<string, string | number> | null>(null);
  const [scholars, setScholars] = useState<ScholarItem[]>([]);
  const [selectedRashi, setSelectedRashi] = useState(RASHI_LIST[0].id);
  const [rashiPeriod, setRashiPeriod] = useState<'today' | 'weekly' | 'monthly' | '2027'>('today');
  const [quickName, setQuickName] = useState('');
  const [quickDob, setQuickDob] = useState('1995-05-15');
  const [quickTob, setQuickTob] = useState('09:30');
  const [quickCity, setQuickCity] = useState('New Delhi');
  const [expertQuery, setExpertQuery] = useState('');
  const [expertDiscipline, setExpertDiscipline] = useState('All');
  const [expertLang, setExpertLang] = useState('All');
  const [expertSort, setExpertSort] = useState<'rating' | 'experience' | 'price'>('rating');
  const [expertMode, setExpertMode] = useState<'call' | 'chat'>('call');
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [savedExperts, setSavedExperts] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('rks_saved_experts');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [hubSection, setHubSection] = useState<HubSection>('calendar');

  // Chat state
  const [agentSlug, setAgentSlug] = useState('vedic-guru-aarav');
  const [aiQuery, setAiQuery] = useState('');
  const [aiDiscipline, setAiDiscipline] = useState('All');
  const [aiLang, setAiLang] = useState('All');
  const [aiVisibleCount, setAiVisibleCount] = useState(24);
  const [showSavedAiOnly, setShowSavedAiOnly] = useState(false);
  const [savedAi, setSavedAi] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('rks_saved_ai');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [chatResponseMode, setChatResponseMode] = useState<'live' | 'offline_demo' | 'offline_fallback' | null>(null);
  const [remaining, setRemaining] = useState<number>(5);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [voiceSession, setVoiceSession] = useState<{
    sessionId: string;
    provider: 'sarvam' | 'elevenlabs';
    maxAllowedSec: number;
    language: string;
    burstEnabled: boolean;
  } | null>(null);
  const [voiceElapsedSec, setVoiceElapsedSec] = useState(0);
  const [voiceLanguage, setVoiceLanguage] = useState<'hi-IN' | 'en-US' | 'en-GB'>('hi-IN');
  const [voiceSummary, setVoiceSummary] = useState<string | null>(null);
  const [paymentModal, setPaymentModal] = useState<{
    open: boolean;
    loading: boolean;
    planName: string;
    amountLabel: string;
    status: 'loading' | 'mock' | 'error';
    message: string;
  } | null>(null);

  // Family vault state
  const [vaultProfiles, setVaultProfiles] = useState<VaultItem[]>([]);
  const [vaultMax, setVaultMax] = useState(1);
  const [vName, setVName] = useState('');
  const [vRel, setVRel] = useState('self');
  const [vDob, setVDob] = useState('1992-05-15');
  const [vPlace, setVPlace] = useState('New Delhi');
  const [vSec6, setVSec6] = useState(false);
  const [vSec9, setVSec9] = useState(false);

  // Account / Extra view request
  const [authSubMode, setAuthSubMode] = useState<'login' | 'register'>('login');
  const [reqMode, setReqMode] = useState<ViewMode>('scholar');
  const [reqReason, setReqReason] = useState('');
  const [deleteEmail, setDeleteEmail] = useState('');
  const [helpType, setHelpType] = useState('access');
  const [helpNote, setHelpNote] = useState('');

  // Admin state
  const [adminUsers, setAdminUsers] = useState<AdminUserRow[]>([]);
  const [accessRequests, setAccessRequests] = useState<AccessRequestRow[]>([]);
  const [adminData, setAdminData] = useState<{
    digest?: { capturedRevenueInr: number; trackedSpendInr: number; ebitdaPct: number; estPatPct: number };
    budgetGuardrails?: Array<{ categoryKey: string; displayName: string; currentSpendInr: number; monthlyCapInr: number; lastAlertLevel: string }>;
    featureFlags?: Record<string, boolean>;
  } | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const payment = params.get('payment');
    const plan = params.get('plan');
    if (payment === 'success') {
      notify(`Payment successful for ${plan || 'your plan'}! 1-to-1 AI Voice calling is now unlocked.`);
      window.history.replaceState({}, '', window.location.pathname);
    } else if (payment === 'cancelled') {
      notify('Payment was cancelled. You can retry anytime from Pricing.');
      window.history.replaceState({}, '', window.location.pathname);
    } else if (payment === 'error') {
      notify('Could not verify payment signature. Please contact support if deducted.');
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  useEffect(() => {
    if (!voiceSession) return;
    const t = window.setInterval(() => setVoiceElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [voiceSession]);

  useEffect(() => {
    fetch('/api/config/public')
      .then((r) => (r.ok ? r.json() : null))
      .then((cfg) => {
        if (cfg?.detectedCountry && cfg.detectedCountry !== 'UNKNOWN') {
          setCountryCode(cfg.detectedCountry);
          setCurrency(cfg.detectedCurrency === 'INR' ? 'INR' : 'USD');
          if (cfg.detectedCountry === 'IN') setLang((prev) => (prev === 'en-US' ? 'en-IN' : prev));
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

  useEffect(() => {
    applySeoMeta(tab, hubSection);
  }, [tab, hubSection]);

  function notify(msg: string) {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 3500);
  }

  async function signIn(provider: 'google' | 'apple' | 'super_admin') {
    if (provider === 'super_admin') {
      setUserId(ADMIN_DEMO_ID);
      setUserName('Ramakant Singh (Super Admin)');
      setUserTier('private_circle');
      setIsSuperAdmin(true);
      setAllowedModes([...ALL_MODES]);
      setActiveMode('admin');
      setOnboarded(true);
      setTab('admin');
      notify('Signed in as Super Admin (ramakant1352@gmail.com · 9654946353).');
      await loadAdminPanel(ADMIN_DEMO_ID);
      return;
    }

    const res = await fetch('/api/auth/oauth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        provider,
        idToken: `demo-${provider}-${Date.now()}`,
        deviceIdHash: 'local-browser-device-01',
        platform: 'web',
        preferredLanguage: lang,
        fullName: provider === 'apple' ? 'Apple Member' : 'Google Member',
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || 'Could not sign in right now.');
      return;
    }
    setUserId(data.user.id);
    setUserName(data.user.fullName || 'Member');
    setRegName((prev) => prev || data.user.fullName || '');
    setUserTier(data.user.tierCode);
    setIsSuperAdmin(data.user.role === 'super_admin');
    setAllowedModes(data.user.allowedModes || ['member']);
    setActiveMode(data.user.activeMode || 'member');
    setRemaining(Math.max(0, 5 - (data.user.lifetimeChatUsed ?? 0)));
    notify(`Welcome! Signed in with ${provider === 'apple' ? 'Apple' : 'Google'}.`);
  }

  async function switchMode(mode: ViewMode) {
    if (!userId) {
      notify('Please sign in first.');
      return;
    }

    const applyModeView = async (target: ViewMode, note?: string) => {
      setActiveMode(target);
      if (target === 'admin') {
        setTab('admin');
        await loadAdminPanel(userId);
      } else if (target === 'scholar') {
        setTab('scholars');
      } else if (target === 'concierge') {
        setTab('vault');
      } else if (target === 'ops') {
        setTab('account');
      } else {
        setTab('home');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      notify(note ?? `Switched to ${MODE_META[target].label}`);
    };

    try {
      const res = await fetch('/api/access/switch-mode', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-user-id': userId },
        body: JSON.stringify({ mode }),
      });
      if (res.ok) {
        const data = await res.json();
        await applyModeView(data.activeMode || mode);
        return;
      }
      // If Super Admin hits an older API instance (404) or offline mock, still allow instant UI preview
      if (isSuperAdmin && (res.status === 404 || res.status >= 500)) {
        await applyModeView(mode, `Previewing ${MODE_META[mode].label} (restart API on port 4000 to sync live controls)`);
        return;
      }
      const data = await res.json().catch(() => ({}));
      notify(data.error || 'Super Admin approval is needed for this view.');
    } catch {
      if (isSuperAdmin) {
        await applyModeView(mode, `Previewing ${MODE_META[mode].label} (API offline/older version)`);
      } else {
        notify('Could not reach server to switch mode.');
      }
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
      const profileName = regName.trim() || userName || 'My Profile';
      if (regDob && regPlace.trim().length >= 3) {
        await fetch('/api/vault', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-user-id': userId },
          body: JSON.stringify({
            profileName,
            relationTag: 'self',
            dob: regDob,
            birthPlace: regPlace.trim(),
            latitude: 28.6139,
            longitude: 77.209,
            ianaTimezone: 'Asia/Kolkata',
            thirdPartyConsentConfirmed: true,
            guardianConfirmed: false,
          }),
        }).catch(() => undefined);
      }
      try {
        localStorage.setItem(
          'rks_default_profile',
          JSON.stringify({
            name: profileName,
            gender: regGender,
            birthPlace: regPlace.trim(),
            dob: regDob,
            tob: regTob,
            maritalStatus: regMarital,
            occupation: regOccupation,
          }),
        );
      } catch {
        // ignore storage errors
      }
      if (regName.trim()) setUserName(regName.trim());
      setOnboarded(true);
      setTab('home');
      await loadVault(userId);
      notify('Default profile saved! Welcome to RKS Astro.');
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

  async function saveFamilyMember() {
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
        thirdPartyConsentConfirmed: vRel === 'self' ? true : vSec6,
        guardianConfirmed: vSec9,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || 'Please confirm consent checkboxes and try again.');
      return;
    }
    setVName('');
    notify(`Added ${data.profileName} to your Family Circle.`);
    await loadVault();
  }

  async function sendChat() {
    if (!input.trim() || !userId) return;
    if (remaining <= 0) {
      setShowUpgradeModal(true);
      return;
    }
    const text = input.trim();
    setInput('');
    setMessages((m) => [...m, { id: crypto.randomUUID(), sender: 'user', text }]);

    const activeVaultProfile =
      vaultProfiles.find((p) => p.relationTag === 'self') || vaultProfiles[0] || null;
    const activeProfileId = activeVaultProfile?.id || undefined;

    let savedProf: {
      name?: string;
      dob?: string;
      tob?: string;
      birthPlace?: string;
      latitude?: number;
      longitude?: number;
      ianaTimezone?: string;
    } | null = null;
    try {
      const raw = localStorage.getItem('rks_default_profile');
      if (raw) savedProf = JSON.parse(raw);
    } catch {
      savedProf = null;
    }

    const birthDob = regDob || activeVaultProfile?.dob || savedProf?.dob || '';
    const birthProfile = birthDob
      ? {
          name: regName.trim() || activeVaultProfile?.profileName || savedProf?.name || userName || undefined,
          dob: birthDob,
          tob: regTob || savedProf?.tob || '09:30',
          birthPlace: regPlace.trim() || activeVaultProfile?.birthPlace || savedProf?.birthPlace || undefined,
          latitude: savedProf?.latitude ?? 28.6139,
          longitude: savedProf?.longitude ?? 77.209,
          ianaTimezone: savedProf?.ianaTimezone ?? 'Asia/Kolkata',
        }
      : undefined;

    const detectedLanguage = /[\u0900-\u097F]/.test(text)
      ? 'hi-IN'
      : /\b(aaj|mera|meri|mere|din|kaisa|kaisi|kab|hogi|hoga|rahega|rahegi|kya|karu|chahiye|shadi|shaadi|naukri|paisa|parivar|ghar|kamra|disha|vastu|upay|mann|kal|batao|mujhe|apna|apni|padhai|rishta)\b/i.test(
          text,
        )
      ? 'hinglish'
      : lang;

    const languageMode =
      detectedLanguage === 'hi-IN' ||
      detectedLanguage === 'hinglish' ||
      detectedLanguage === 'en-IN' ||
      detectedLanguage === 'en-US' ||
      detectedLanguage === 'en-GB'
        ? detectedLanguage
        : 'en-IN';

    const conversationHistory = messages
      .filter((m) => (m.sender === 'user' || m.sender === 'assistant') && m.text.trim().length > 0)
      .slice(-10)
      .map((m) => ({
        role: m.sender === 'user' ? ('user' as const) : ('assistant' as const),
        text: m.text.slice(0, 1200),
      }));

    const selectedPersona = AI_ASTROLOGERS.find((p) => p.slug === agentSlug);
    const payload = {
      agentSlug,
      personaId: agentSlug,
      personaName: selectedPersona?.name,
      personaSpecialty: selectedPersona ? `${selectedPersona.discipline} — ${selectedPersona.specialty}` : undefined,
      activeProfileId,
      kundliId: activeProfileId,
      message: text,
      language: detectedLanguage,
      languageMode,
      conversationHistory,
      birthProfile,
    };

    const res = await fetch('/api/chat/stream', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'text/event-stream',
        'x-user-id': userId,
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      let errMsg = 'Could not send message.';
      try {
        const errData = await res.json();
        errMsg = errData.error || errMsg;
      } catch {
        // ignore non-json error body
      }
      if (res.status === 402 || res.status === 429) setShowUpgradeModal(true);
      notify(errMsg);
      return;
    }

    const tempId = crypto.randomUUID();
    setMessages((m) => [...m, { id: tempId, sender: 'assistant', text: '' }]);

    const contentType = res.headers.get('content-type') || '';
    if (contentType.includes('text/event-stream') && res.body) {
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let assembled = '';
      let finalData: {
        messageId?: string;
        sender?: 'assistant' | 'system';
        text?: string;
        helplines?: Array<{ service: string; region: string; number: string; hours: string }>;
        remainingMessages?: number;
        responseMode?: 'live' | 'offline_demo' | 'offline_fallback';
        chartSummary?: ChatMsg['chartSummary'];
        languageDetected?: ChatMsg['languageDetected'];
      } | null = null;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const parts = buffer.split('\n\n');
        buffer = parts.pop() ?? '';
        for (const block of parts) {
          const lines = block.split('\n');
          const eventLine = lines.find((l) => l.startsWith('event: '));
          const dataLine = lines.find((l) => l.startsWith('data: '));
          if (!dataLine) continue;
          const eventName = eventLine ? eventLine.slice(7).trim() : 'message';
          try {
            const parsed = JSON.parse(dataLine.slice(6));
            if (eventName === 'meta') {
              if (parsed.responseMode) setChatResponseMode(parsed.responseMode);
              if (parsed.chartSummary || parsed.languageDetected) {
                setMessages((m) =>
                  m.map((msg) =>
                    msg.id === tempId
                      ? {
                          ...msg,
                          chartSummary: parsed.chartSummary || msg.chartSummary,
                          languageDetected: parsed.languageDetected || msg.languageDetected,
                        }
                      : msg,
                  ),
                );
              }
            } else if (eventName === 'chunk' && typeof parsed.text === 'string') {
              assembled += parsed.text;
              setMessages((m) => m.map((msg) => (msg.id === tempId ? { ...msg, text: assembled } : msg)));
            } else if (eventName === 'done') {
              finalData = parsed;
              if (parsed.responseMode) setChatResponseMode(parsed.responseMode);
            }
          } catch {
            // ignore malformed chunk
          }
        }
      }

      if (finalData) {
        if (typeof finalData.remainingMessages === 'number') {
          setRemaining(finalData.remainingMessages);
          if (finalData.remainingMessages === 0) setShowUpgradeModal(true);
        }
        setMessages((m) =>
          m.map((msg) =>
            msg.id === tempId
              ? {
                  id: finalData!.messageId || tempId,
                  sender: finalData!.sender || 'assistant',
                  text: finalData!.text || assembled,
                  helplines: finalData!.helplines,
                  chartSummary: finalData!.chartSummary || msg.chartSummary,
                  languageDetected: finalData!.languageDetected || msg.languageDetected,
                }
              : msg,
          ),
        );
      }
      return;
    }

    const data = await res.json();
    setRemaining(data.remainingMessages);
    if (data.remainingMessages === 0) setShowUpgradeModal(true);
    setMessages((m) =>
      m.map((msg) =>
        msg.id === tempId
          ? { id: data.messageId, sender: data.sender, text: data.text, helplines: data.helplines }
          : msg,
      ),
    );
  }

  async function flagReply(messageId: string) {
    if (!userId) return;
    await fetch('/api/chat/report', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-id': userId },
      body: JSON.stringify({ messageId, reasonCode: 'inaccurate_chart', notes: 'Flagged by user' }),
    });
    notify('Thanks for letting us know. Our team will review this reply.');
  }

  async function startVoiceCall() {
    if (!userId) {
      notify('Please sign in first to start a 1-to-1 AI Voice call.');
      setTab('auth');
      return;
    }
    setVoiceSummary(null);
    const res = await fetch('/api/voice/session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-id': userId },
      body: JSON.stringify({ language: voiceLanguage }),
    });
    const data = await res.json();
    if (!res.ok || !data.allowed) {
      setVoiceSummary(data.reason || 'Voice calling requires a Starter or Pro Voice Plan.');
      setShowUpgradeModal(true);
      return;
    }
    setVoiceElapsedSec(0);
    setVoiceSession({
      sessionId: data.sessionId,
      provider: data.provider,
      maxAllowedSec: data.maxAllowedSec,
      language: voiceLanguage,
      burstEnabled: data.burstEnabled,
    });
  }

  async function endVoiceCall(overrideSec?: number) {
    if (!voiceSession || !userId) return;
    const connectedSec = overrideSec ?? Math.max(1, voiceElapsedSec);
    const res = await fetch('/api/voice/end', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-id': userId },
      body: JSON.stringify({ sessionId: voiceSession.sessionId, connectedSec }),
    });
    const data = await res.json();
    const providerLabel = voiceSession.provider === 'sarvam' ? 'Sarvam Voice' : 'ElevenAgents (Burst OFF)';
    setVoiceSession(null);
    if (res.ok) {
      setVoiceSummary(
        `Call ended (${providerLabel}) · Duration: ${data.connectedSec}s · Est. Cost: ₹${Number(data.estCostInr || 0).toFixed(2)}${data.connectedSec <= 5 ? ' (<5s drop = ₹0)' : ''}`,
      );
      notify(`Voice call completed (${data.connectedSec}s · ₹${Number(data.estCostInr || 0).toFixed(2)})`);
    } else {
      notify(data.error || 'Could not end voice session.');
    }
  }

  async function bookSession(scholarId: string) {
    if (!userId) {
      notify('Please sign in first to book your 1-to-1 voice conversation.');
      return;
    }
    const res = await fetch('/api/sessions/book', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-id': userId },
      body: JSON.stringify({ scholarId }),
    });
    const data = await res.json();
    if (res.ok) notify(`Booked! Your confirmation invoice is ${data.invoiceNumber}.`);
    else notify(data.error || 'Booking could not be completed.');
  }

  async function submitExtraViewRequest() {
    if (!userId) {
      notify('Please sign in first.');
      return;
    }
    const res = await fetch('/api/access/request', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-id': userId },
      body: JSON.stringify({ requestedModes: [reqMode], reason: reqReason }),
    });
    const data = await res.json();
    if (res.ok) {
      setReqReason('');
      notify(`Request sent for ${MODE_META[reqMode].label}. Waiting for Super Admin approval.`);
    } else {
      notify(data.error || 'Could not submit request.');
    }
  }

  async function submitHelpRequest() {
    if (!userId) {
      notify('Please sign in to submit a privacy or support request.');
      return;
    }
    const res = await fetch('/api/dpdp/rights', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-id': userId },
      body: JSON.stringify({ requestType: helpType, details: helpNote }),
    });
    if (res.ok) {
      setHelpNote('');
      notify('Your request has been received. Our team will reply shortly.');
    }
  }

  async function deleteAccount() {
    if (userId) {
      const res = await fetch('/api/users/me', { method: 'DELETE', headers: { 'x-user-id': userId } });
      if (res.ok) {
        setUserId(null);
        setOnboarded(false);
        setIsSuperAdmin(false);
        notify('Account deletion started. Your personal data will be removed safely.');
        return;
      }
    }
    if (!deleteEmail.trim()) {
      notify('Please enter your email address first.');
      return;
    }
    const res = await fetch('/api/public/delete-account', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: deleteEmail.trim() }),
    });
    const data = await res.json();
    notify(data.message || data.error || 'Request submitted.');
  }

  async function loadAdminPanel(uid = ADMIN_DEMO_ID) {
    const headers = { 'x-user-id': uid };
    const [dashRes, usersRes, reqRes] = await Promise.all([
      fetch('/api/admin/dashboard', { headers }),
      fetch('/api/admin/users', { headers }),
      fetch('/api/admin/access-requests', { headers }),
    ]);
    if (dashRes.ok) setAdminData(await dashRes.json());
    if (usersRes.ok) setAdminUsers((await usersRes.json()).users ?? []);
    if (reqRes.ok) setAccessRequests((await reqRes.json()).requests ?? []);
  }

  async function setUserBlocked(targetId: string, isBlocked: boolean) {
    const res = await fetch(`/api/admin/users/${targetId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'x-user-id': ADMIN_DEMO_ID },
      body: JSON.stringify({ isBlocked }),
    });
    if (res.ok) {
      notify(isBlocked ? 'User has been blocked.' : 'User is now allowed.');
      await loadAdminPanel();
    }
  }

  async function toggleUserMode(target: AdminUserRow, mode: ViewMode) {
    const has = target.allowedModes.includes(mode);
    const next = has ? target.allowedModes.filter((m) => m !== mode) : [...target.allowedModes, mode];
    if (next.length === 0) return;
    const res = await fetch(`/api/admin/users/${target.id}/modes`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'x-user-id': ADMIN_DEMO_ID },
      body: JSON.stringify({ allowedModes: next }),
    });
    if (res.ok) {
      notify(`Updated allowed views for ${target.fullName}.`);
      await loadAdminPanel();
    }
  }

  async function reviewAccessRequest(reqId: string, decision: 'approved' | 'rejected') {
    const res = await fetch(`/api/admin/access-requests/${reqId}/review`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-id': ADMIN_DEMO_ID },
      body: JSON.stringify({ decision }),
    });
    if (res.ok) {
      notify(`Request ${decision}.`);
      await loadAdminPanel();
    }
  }

  async function toggleFlag(key: string, enabled: boolean) {
    await fetch(`/api/admin/config/${key}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'x-user-id': ADMIN_DEMO_ID },
      body: JSON.stringify({ enabled }),
    });
    await loadAdminPanel();
  }

  async function testAlert() {
    await fetch('/api/admin/budget/test-alert', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-id': ADMIN_DEMO_ID },
      body: JSON.stringify({ categoryKey: 'ai_voice' }),
    });
    notify('Test alert sent!');
  }

  const navItems: Array<{ id: Tab; label: string; icon: typeof Sparkles }> = [
    { id: 'home', label: 'Home', icon: Sparkles },
    { id: 'calendar', label: 'Hub', icon: CalendarDays },
    { id: 'chat', label: 'Ask AI', icon: MessageSquare },
    { id: 'vault', label: 'Family', icon: Users },
    { id: 'scholars', label: 'Experts', icon: Phone },
    { id: 'pricing', label: 'Pricing', icon: CreditCard },
    { id: 'account', label: 'Account', icon: ShieldCheck },
    ...(isSuperAdmin || allowedModes.includes('admin')
      ? [{ id: 'admin' as Tab, label: 'Admin', icon: Settings }]
      : []),
  ];

  return (
    <div dir={lang === 'ur-IN' ? 'rtl' : 'ltr'} className="min-h-screen bg-obsidian text-ivory">
      {/* Clean Header */}
      <header className="sticky top-0 z-20 border-b border-gold/20 bg-obsidian/95 backdrop-blur print:hidden">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-3 py-2.5 sm:px-4 sm:py-3">
          <button
            onClick={() => {
              setTab('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-3 text-left transition hover:opacity-90"
            aria-label="Go to RKS Astro Home"
          >
            <img
              src="/rks-astro-logo.svg"
              alt="RKS Astro"
              className="h-10 w-10 rounded-full border border-gold/25 bg-white object-cover shadow-sm"
            />
            <div>
              <div className="text-sm font-bold tracking-tight text-ivory">RKS Astro</div>
              <div className="text-[11px] font-medium text-muted">by RKS Global AI</div>
            </div>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {/* Multi-View Mode Switcher (visible to Super Admin or multi-view approved users) */}
            {userId && (isSuperAdmin || allowedModes.length > 1) && (
              <div className="flex items-center gap-1.5 rounded-full border border-gold/30 bg-slatecard px-2.5 py-1">
                <Eye className="h-3.5 w-3.5 text-gold" />
                <select
                  value={activeMode}
                  onChange={(e) => switchMode(e.target.value as ViewMode)}
                  className="bg-transparent text-xs text-gold outline-none"
                >
                  {(isSuperAdmin ? ALL_MODES : allowedModes).map((m) => (
                    <option key={m} value={m} className="bg-slatecard text-ivory">
                      {MODE_META[m].label}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="flex items-center gap-1 rounded-full border border-gold/20 bg-slatecard px-2.5 py-1">
              <Globe className="h-3.5 w-3.5 text-gold" />
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value)}
                className="bg-transparent text-xs text-ivory outline-none"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code} className="bg-slatecard text-ivory">
                    {l.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={() => setTab('pricing')}
              className="hidden rounded-full border border-gold/20 bg-slatecard px-3 py-1.5 text-xs font-medium text-ivory hover:border-gold hover:text-gold sm:inline-flex"
            >
              Pricing
            </button>

            {userId ? (
              <button
                onClick={() => setTab('account')}
                className="rounded-full bg-elevated px-3 py-1.5 text-xs font-semibold text-gold"
              >
                {userName}
              </button>
            ) : (
              <button
                onClick={() => {
                  setAuthSubMode('login');
                  setTab('auth');
                }}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-gold px-4 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-gold-dark"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Login / Sign In</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 pb-24">
        {toast && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-gold/30 bg-slatecard px-4 py-2.5 text-xs text-gold shadow-sm">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{toast}</span>
          </div>
        )}

        {/* Active View Banner for Super Admin */}
        {isSuperAdmin && activeMode !== 'admin' && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gold/30 bg-elevated px-4 py-2 text-xs">
            <span className="flex items-center gap-1.5 text-gold">
              <Crown className="h-4 w-4" /> Viewing as <strong>{MODE_META[activeMode].label}</strong>
            </span>
            <button onClick={() => switchMode('admin')} className="rounded-lg bg-gold px-3 py-1 font-medium text-white">
              Back to Super Admin
            </button>
          </div>
        )}

        {/* DEDICATED LOGIN / NEW REGISTRATION PAGE */}
        {tab === 'auth' && (
          <section className="mx-auto my-4 max-w-lg rounded-3xl border border-gold/25 bg-slatecard p-6 sm:p-8 shadow-sm">
            <div className="mb-5 flex rounded-2xl bg-obsidian p-1">
              <button
                onClick={() => setAuthSubMode('login')}
                className={`flex-1 rounded-xl py-2.5 text-xs font-semibold transition ${
                  authSubMode === 'login' ? 'bg-gold text-white shadow-sm' : 'text-muted hover:text-ivory'
                }`}
              >
                Sign In
              </button>
              <button
                onClick={() => setAuthSubMode('register')}
                className={`flex-1 rounded-xl py-2.5 text-xs font-semibold transition ${
                  authSubMode === 'register' ? 'bg-gold text-white shadow-sm' : 'text-muted hover:text-ivory'
                }`}
              >
                New Registration
              </button>
            </div>

            <h1 className="text-2xl font-semibold text-ivory">
              {authSubMode === 'login' ? 'Welcome Back' : 'Namaste — Create Your Account'}
            </h1>
            <p className="mt-1.5 text-sm text-muted">
              Your daily Panchang, personal birth chart, 1-to-1 voice conversation in all languages, and private family profiles.
            </p>

            {!userId ? (
              <div className="mt-6 space-y-3">
                <button
                  onClick={() => signIn('google')}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-gold px-4 text-sm font-semibold text-white shadow-sm hover:bg-gold-dark"
                >
                  Continue with Google
                </button>

                {isIosDevice && (
                  <button
                    onClick={() => signIn('apple')}
                    className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-ivory px-4 text-sm font-semibold text-white shadow-sm hover:opacity-95"
                  >
                    Continue with Apple
                  </button>
                )}

                <p className="text-center text-[11px] text-muted">
                  {isIosDevice
                    ? 'Sign in securely with Google or Apple on your iPhone.'
                    : 'Fast, secure 1-tap sign in with Google.'}
                </p>

                <button
                  onClick={() => signIn('super_admin')}
                  className="mt-2 flex min-h-[42px] w-full items-center justify-center gap-2 rounded-2xl border border-gold/30 bg-obsidian px-4 text-xs font-medium text-gold hover:bg-elevated"
                >
                  <Crown className="h-4 w-4" /> Super Admin Sign In (ramakant1352@gmail.com)
                </button>
              </div>
            ) : !onboarded ? (
              <div className="mt-5 space-y-4 text-sm">
                <div className="rounded-2xl border border-gold/20 bg-obsidian/60 p-4 space-y-3">
                  <div>
                    <div className="text-sm font-bold text-ivory">Share Birth Details</div>
                    <p className="text-[11px] text-muted">Creates your default profile so you save time during AI &amp; expert consultations.</p>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-ivory">Name</label>
                      <input
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        placeholder="Please enter your name"
                        className="min-h-[42px] w-full rounded-xl border border-gold/25 bg-white px-3 text-xs text-ivory outline-none focus:border-gold"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-ivory">Gender</label>
                      <select
                        value={regGender}
                        onChange={(e) => setRegGender(e.target.value)}
                        className="min-h-[42px] w-full rounded-xl border border-gold/25 bg-white px-3 text-xs text-ivory outline-none focus:border-gold"
                      >
                        <option>Not Specified</option>
                        <option>Male</option>
                        <option>Female</option>
                        <option>Other</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-ivory">Place of Birth</label>
                    <PlaceAutocomplete
                      value={regPlace}
                      onChange={setRegPlace}
                      placeholder="Type city, town, or village (e.g. Koath, Delhi)..."
                      className="min-h-[42px] w-full rounded-xl border border-gold/25 bg-white pl-9 pr-3 text-xs text-ivory outline-none focus:border-gold"
                    />
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-ivory">Date of Birth</label>
                      <input
                        type="date"
                        value={regDob}
                        onChange={(e) => setRegDob(e.target.value)}
                        className="min-h-[42px] w-full rounded-xl border border-gold/25 bg-white px-3 text-xs text-ivory outline-none focus:border-gold"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-ivory">Time of Birth</label>
                      <input
                        type="time"
                        value={regTob}
                        onChange={(e) => setRegTob(e.target.value)}
                        className="min-h-[42px] w-full rounded-xl border border-gold/25 bg-white px-3 text-xs text-ivory outline-none focus:border-gold"
                      />
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-ivory">Marital Status</label>
                      <select
                        value={regMarital}
                        onChange={(e) => setRegMarital(e.target.value)}
                        className="min-h-[42px] w-full rounded-xl border border-gold/25 bg-white px-3 text-xs text-ivory outline-none focus:border-gold"
                      >
                        <option>Not Specified</option>
                        <option>Single</option>
                        <option>Married</option>
                        <option>Engaged</option>
                        <option>Divorced</option>
                        <option>Widowed</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-ivory">Occupation</label>
                      <select
                        value={regOccupation}
                        onChange={(e) => setRegOccupation(e.target.value)}
                        className="min-h-[42px] w-full rounded-xl border border-gold/25 bg-white px-3 text-xs text-ivory outline-none focus:border-gold"
                      >
                        <option>Not Specified</option>
                        <option>Salaried</option>
                        <option>Business / Self-Employed</option>
                        <option>Student</option>
                        <option>Homemaker</option>
                        <option>Retired</option>
                        <option>Other</option>
                      </select>
                    </div>
                  </div>
                </div>

                <label className="flex cursor-pointer items-start gap-2.5 rounded-xl bg-obsidian p-3 text-xs">
                  <input type="checkbox" checked={age18} onChange={(e) => setAge18(e.target.checked)} className="mt-0.5" />
                  <span>I am 18 years or older.</span>
                </label>
                <label className="flex cursor-pointer items-start gap-2.5 rounded-xl bg-obsidian p-3 text-xs">
                  <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5" />
                  <span>I agree to keep my birth details and chats private for personal guidance only.</span>
                </label>
                <button
                  disabled={!age18 || !consent}
                  onClick={completeOnboarding}
                  className="min-h-[46px] w-full rounded-2xl bg-gold px-4 py-3 font-semibold text-white hover:bg-gold-dark disabled:opacity-40"
                >
                  Save Default Profile &amp; Start
                </button>
              </div>
            ) : (
              <div className="mt-6 text-center">
                <p className="text-sm text-ivory">You are signed in as <strong>{userName}</strong>.</p>
                <button onClick={() => setTab('home')} className="mt-4 min-h-[42px] rounded-xl bg-gold px-6 text-xs font-semibold text-white">
                  Go to Home
                </button>
              </div>
            )}
          </section>
        )}

        {/* HOME — Clean AstroSage-inspired layout (Zero Ads, Zero Clutter) */}
        {tab === 'home' && (
          <div className="space-y-6">
            {/* Top Marketing Highlight Banner — 1 Free Past Question -> ₹151 / $5 */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#C62828]/25 bg-gradient-to-r from-[#FFF8D6] via-[#FFFDF2] to-[#FFE7D6] p-4 shadow-sm sm:px-6 sm:py-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#C62828] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                    New · Highlight
                  </span>
                  <span className="text-sm font-bold text-[#7F1D1D] sm:text-base">
                    1 Free Past-Pattern Question — DOB + Optional Palm &amp; Face AI Reflection
                  </span>
                </div>
                <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] font-medium text-ivory">
                  <li>• <strong>1st Past Question FREE</strong> (Then {currency === 'INR' ? '₹151' : '$5'} Deep-Dive Pack)</li>
                  <li>• Grounded in Lagna, Moon &amp; Dasha</li>
                  <li>• Ephemeral &amp; DPDP Sec 6 Consented (18+)</li>
                  <li>• Hindi · Hinglish · English</li>
                </ul>
              </div>
              <button
                onClick={() => setTab('chat')}
                className="shrink-0 rounded-xl bg-[#C62828] px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#9E1F1F]"
              >
                Try 1 Free Question →
              </button>
            </div>

            {/* Hero Banner + Iconic Quick Free Kundli Form */}
            <section className="grid gap-6 rounded-3xl bg-gradient-to-br from-gold to-gold-dark p-6 text-white shadow-md lg:grid-cols-12 lg:items-center lg:p-8">
              <div className="space-y-4 lg:col-span-7">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-medium text-white">
                  <Sparkles className="h-3.5 w-3.5" /> Free · Private · 17 Languages
                </span>
                <h1 className="text-2xl font-bold leading-tight sm:text-3xl">
                  Your Daily Vedic Astrology &amp; Calm Life Guide
                </h1>
                <p className="max-w-xl text-sm text-white/90">
                  Instant birth charts, today&apos;s Panchang, positive Rashifal, and private 1-to-1 voice conversations with AI guides or verified experts in 17 languages.
                </p>
                <div className="flex flex-wrap gap-3 pt-1">
                  <button
                    onClick={() => setTab('chat')}
                    className="min-h-[44px] rounded-xl bg-white px-5 text-sm font-semibold text-gold shadow-sm hover:bg-obsidian"
                  >
                    Ask AI Guide Free
                  </button>
                  <button
                    onClick={() => setTab('scholars')}
                    className="min-h-[44px] rounded-xl border border-white/40 bg-white/10 px-5 text-sm font-semibold text-white hover:bg-white/20"
                  >
                    Talk to Verified Experts
                  </button>
                </div>
              </div>

              {/* Quick Free Kundli Mini-Form */}
              <div className="rounded-2xl bg-white p-5 text-ivory shadow-sm lg:col-span-5">
                <div className="text-sm font-bold text-gold">Free Instant Kundli</div>
                <p className="mt-0.5 text-[11px] text-muted">Enter birth details to get started in seconds</p>
                <div className="mt-3 space-y-2.5">
                  <input
                    value={quickName}
                    onChange={(e) => setQuickName(e.target.value)}
                    placeholder="Full Name"
                    className="min-h-[40px] w-full rounded-xl border border-gold/20 bg-obsidian px-3 text-xs outline-none focus:border-gold"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="date"
                      value={quickDob}
                      onChange={(e) => setQuickDob(e.target.value)}
                      className="min-h-[40px] w-full rounded-xl border border-gold/20 bg-obsidian px-3 text-xs outline-none focus:border-gold"
                    />
                    <input
                      type="time"
                      value={quickTob}
                      onChange={(e) => setQuickTob(e.target.value)}
                      className="min-h-[40px] w-full rounded-xl border border-gold/20 bg-obsidian px-3 text-xs outline-none focus:border-gold"
                    />
                  </div>
                  <PlaceAutocomplete
                    value={quickCity}
                    onChange={setQuickCity}
                    placeholder="Birth City / Town (e.g. Koath, Delhi)"
                    className="min-h-[40px] w-full rounded-xl border border-gold/20 bg-obsidian pl-9 pr-3 text-xs text-ivory outline-none focus:border-gold"
                  />
                  <button
                    onClick={() => {
                      setVName(quickName.trim() || 'My Chart');
                      setVDob(quickDob);
                      setVPlace(quickCity || 'New Delhi');
                      setHubSection('kundli');
                      setTab('calendar');
                    }}
                    className="min-h-[42px] w-full rounded-xl bg-gold text-xs font-semibold text-white hover:bg-gold-dark"
                  >
                    Get Free Kundli →
                  </button>
                </div>
              </div>
            </section>

            {/* Quick Tools Grid */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {[
                { label: 'Free Kundli', sub: 'Instant Birth Chart', action: () => { setHubSection('kundli'); setTab('calendar'); }, icon: Sparkles },
                { label: 'Kundli Matching', sub: '36-Point Harmony', action: () => { setHubSection('matching'); setTab('calendar'); }, icon: HeartHandshake },
                { label: '2027 Calendar', sub: 'Festivals & Vrat', action: () => { setHubSection('calendar'); setTab('calendar'); }, icon: CalendarDays },
                { label: 'Lal Kitab / Upay', sub: 'Simple Practices', action: () => { setHubSection('lalkitab'); setTab('calendar'); }, icon: Eye },
                { label: 'Ask AI Guide', sub: '1-to-1 Voice & Chat', action: () => setTab('chat'), icon: MessageSquare },
                { label: 'Live Experts', sub: '1-to-1 Voice Call', action: () => setTab('scholars'), icon: Phone },
              ].map((tool) => {
                const Icon = tool.icon;
                return (
                  <button
                    key={tool.label}
                    onClick={tool.action}
                    className="flex flex-col items-center rounded-2xl border border-gold/20 bg-slatecard p-4 text-center shadow-sm transition hover:border-gold hover:bg-elevated"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-elevated text-gold">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="mt-2.5 text-xs font-semibold text-ivory">{tool.label}</div>
                    <div className="mt-0.5 text-[10px] text-muted">{tool.sub}</div>
                  </button>
                );
              })}
            </div>

            {panchang && (
              <div className="rounded-3xl border border-gold/20 bg-slatecard p-6 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-gold">
                    <Sparkles className="h-4 w-4" /> Today&apos;s Panchang
                  </div>
                  <button
                    onClick={() => { setHubSection('panchang'); setTab('calendar'); }}
                    className="text-xs font-semibold text-gold hover:underline"
                  >
                    Open Panchang &amp; 2027 Hub →
                  </button>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
                  <div className="rounded-xl bg-obsidian p-3"><div className="text-xs text-muted">Tithi</div><div className="mt-1 text-sm font-medium">{panchang.paksha} · {panchang.tithiNumber}</div></div>
                  <div className="rounded-xl bg-obsidian p-3"><div className="text-xs text-muted">Nakshatra</div><div className="mt-1 text-sm font-medium">{panchang.nakshatra}</div></div>
                  <div className="rounded-xl bg-obsidian p-3"><div className="text-xs text-muted">Moon Sign</div><div className="mt-1 text-sm font-medium">{panchang.moonSign}</div></div>
                  <div className="rounded-xl bg-obsidian p-3"><div className="text-xs text-muted">Sun Sign</div><div className="mt-1 text-sm font-medium">{panchang.sunSign}</div></div>
                </div>
              </div>
            )}

            {/* Sponsored Ad Placement near Public Chart / Panchang Window */}
            <AdSlot slotId="home-below-panchang" format="horizontal" />

            {/* Interactive 12-Rashi Daily Horoscope (AstroSage-inspired, calm & positive) */}
            <div className="rounded-3xl border border-gold/20 bg-slatecard p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-semibold text-ivory">Today&apos;s Rashifal (Horoscope)</h2>
                  <p className="text-xs text-muted">Calm, practical guidance for every Moon sign</p>
                </div>
                <div className="flex rounded-xl bg-obsidian p-1 text-xs">
                  {(['today', 'weekly', 'monthly', '2027'] as const).map((p) => (
                    <button
                      key={p}
                      onClick={() => setRashiPeriod(p)}
                      className={`rounded-lg px-3 py-1 font-medium capitalize transition ${
                        rashiPeriod === p ? 'bg-gold text-white' : 'text-muted hover:text-ivory'
                      }`}
                    >
                      {p === '2027' ? '2027 Yearly' : p}
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-6">
                {RASHI_LIST.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => setSelectedRashi(r.id)}
                    className={`rounded-xl border px-2 py-2.5 text-center text-xs transition ${
                      selectedRashi === r.id
                        ? 'border-gold bg-gold font-semibold text-white'
                        : 'border-gold/15 bg-obsidian text-ivory hover:border-gold/50'
                    }`}
                  >
                    <div>{r.en}</div>
                    <div className={`text-[10px] ${selectedRashi === r.id ? 'text-white/90' : 'text-muted'}`}>{r.hi}</div>
                  </button>
                ))}
              </div>
              {(() => {
                const active = RASHI_LIST.find((x) => x.id === selectedRashi) ?? RASHI_LIST[0];
                const y27 = RASHIFAL_2027.find((x) => x.id === selectedRashi) ?? RASHIFAL_2027[0];
                const isYearly = rashiPeriod === '2027';
                const prefix = rashiPeriod === 'today' ? 'Today' : rashiPeriod === 'weekly' ? 'This Week' : rashiPeriod === 'monthly' ? 'This Month' : `2027 Yearly · ${y27.theme}`;
                return (
                  <div className="mt-4 space-y-3 rounded-2xl border border-gold/15 bg-elevated p-5 text-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="font-bold text-gold">{active.en} ({active.hi}) — {prefix}</div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          onClick={async () => {
                            const summary = isYearly ? y27.overview : active.tip;
                            const shareText = `${active.en} (${active.hi}) — ${prefix}\n\n${summary}\n\nCareer: ${isYearly ? y27.career : active.career}\nFamily: ${isYearly ? y27.family : active.family}${!isYearly ? `\nLucky Number: ${active.num} · Color: ${active.color}` : ''}\n\nRead yours on RKS Astro`;
                            if (navigator.share) {
                              try {
                                await navigator.share({ title: `${active.en} ${prefix} — RKS Astro`, text: shareText });
                                return;
                              } catch {
                                // user cancelled or share unavailable
                              }
                            }
                            try {
                              await navigator.clipboard.writeText(shareText);
                              notify('Rashifal story card copied — ready to share on WhatsApp!');
                            } catch {
                              notify('Could not copy story card automatically.');
                            }
                          }}
                          className="rounded-lg border border-gold/30 bg-white px-3 py-1 text-[11px] font-semibold text-gold hover:bg-obsidian"
                        >
                          Share Card
                        </button>
                        <button
                          onClick={() => {
                            setInput(`Share ${isYearly ? '2027 yearly' : rashiPeriod} calm guidance for my ${active.en} Moon sign.`);
                            setTab('chat');
                          }}
                          className="rounded-lg bg-gold px-3 py-1 text-[11px] font-semibold text-white hover:bg-gold-dark"
                        >
                          Ask AI About {active.en} →
                        </button>
                      </div>
                    </div>
                    <p className="text-xs leading-relaxed text-ivory">{isYearly ? y27.overview : active.tip}</p>
                    <div className="grid gap-2.5 sm:grid-cols-3">
                      <div className="rounded-xl bg-white p-3 text-xs"><div className="font-semibold text-gold">Career &amp; Work</div><p className="mt-1 text-muted">{isYearly ? y27.career : active.career}</p></div>
                      <div className="rounded-xl bg-white p-3 text-xs"><div className="font-semibold text-gold">Family &amp; Harmony</div><p className="mt-1 text-muted">{isYearly ? y27.family : active.family}</p></div>
                      <div className="rounded-xl bg-white p-3 text-xs"><div className="font-semibold text-gold">{isYearly ? 'Mindset & Rhythm' : 'Focus & Energy'}</div><p className="mt-1 text-muted">{isYearly ? y27.mindset : active.energy}</p></div>
                    </div>
                    {!isYearly && (
                      <div className="flex flex-wrap gap-2 text-[11px]">
                        <span className="rounded-full bg-white px-3 py-1 text-ivory"><strong>Lucky Number:</strong> {active.num}</span>
                        <span className="rounded-full bg-white px-3 py-1 text-ivory"><strong>Lucky Color:</strong> {active.color}</span>
                        <span className="rounded-full bg-white px-3 py-1 text-ivory"><strong>Best Window:</strong> {active.time}</span>
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>

            {/* Sponsored Ad Placement near Rashifal Window */}
            <AdSlot slotId="home-below-rashifal" format="horizontal" />

            {/* Top Verified Experts Preview */}
            {scholars.length > 0 && (
              <div className="rounded-3xl border border-gold/20 bg-slatecard p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-semibold text-ivory">Talk to Verified Experts</h2>
                    <p className="text-xs text-muted">Private 1-to-1 voice conversation in all languages</p>
                  </div>
                  <button onClick={() => setTab('scholars')} className="text-xs font-semibold text-gold hover:underline">
                    View All →
                  </button>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  {scholars.slice(0, 3).map((s) => (
                    <div key={s.id} className="rounded-2xl border border-gold/15 bg-obsidian p-4">
                      <div className="flex items-center justify-between gap-2">
                        <div className="truncate text-sm font-semibold text-ivory">{s.displayName}</div>
                        <span className={`shrink-0 text-[10px] font-medium ${s.availability === 'online' ? 'text-emerald-600' : 'text-amber-600'}`}>
                          ● {s.availability === 'online' ? 'Online' : 'Busy'}
                        </span>
                      </div>
                      <div className="mt-1 text-[11px] text-gold">{s.disciplines.join(' · ')}</div>
                      <div className="mt-2 flex items-center justify-between text-xs">
                        <span className="font-semibold text-ivory">{currency === 'INR' ? `₹${s.sessionFeeInr.toLocaleString('en-IN')}` : `$${s.sessionFeeUsd}`}</span>
                        <button onClick={() => setTab('scholars')} className="font-semibold text-gold hover:underline">Connect</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Premium Services Row (Varta-inspired circular icons, mapped to real v3.0 services) */}
            <div className="rounded-3xl border border-gold/20 bg-slatecard p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-semibold text-ivory">Premium Services</h2>
                  <p className="text-xs text-muted">Curated guidance designed for clarity, family harmony, and peace of mind</p>
                </div>
                <button
                  onClick={() => setTab('pricing')}
                  className="rounded-full bg-gold px-4 py-1.5 text-xs font-semibold text-white hover:bg-gold-dark"
                >
                  View All
                </button>
              </div>
              <div className="mt-5 grid grid-cols-3 gap-4 sm:grid-cols-6">
                {[
                  { label: 'Talk to Experts', action: () => setTab('scholars'), icon: Phone },
                  { label: 'AI Astrologers', action: () => setTab('chat'), icon: MessageSquare },
                  { label: 'Vastu Harmony', action: () => { setAgentSlug('vastu-meera'); setTab('chat'); }, icon: Sparkles },
                  { label: '2027 Guide', action: () => setTab('pricing'), icon: CalendarDays },
                  { label: 'Family Circle', action: () => setTab('vault'), icon: Users },
                  { label: 'Lal Kitab / Upay', action: () => { setHubSection('lalkitab'); setTab('calendar'); }, icon: Eye },
                ].map((svc) => {
                  const Icon = svc.icon;
                  return (
                    <button
                      key={svc.label}
                      onClick={svc.action}
                      className="group flex flex-col items-center text-center"
                    >
                      <div className="flex h-14 w-14 items-center justify-center rounded-full border border-gold/35 bg-elevated text-gold shadow-sm transition group-hover:bg-gold group-hover:text-white">
                        <Icon className="h-6 w-6" />
                      </div>
                      <span className="mt-2 text-xs font-medium text-ivory group-hover:text-gold">
                        {svc.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Clean Trust Strip */}
            <div className="grid grid-cols-2 gap-3 rounded-2xl border border-gold/15 bg-elevated p-4 text-center text-xs sm:grid-cols-4">
              <div><div className="font-semibold text-gold">Calm &amp; Simple</div><div className="text-[11px] text-muted">Easy to use daily</div></div>
              <div><div className="font-semibold text-gold">Private &amp; Secure</div><div className="text-[11px] text-muted">Your data stays yours</div></div>
              <div><div className="font-semibold text-gold">17 Languages</div><div className="text-[11px] text-muted">India, UK &amp; US</div></div>
              <div><div className="font-semibold text-gold">Verified Experts</div><div className="text-[11px] text-muted">Calm, honest guidance</div></div>
            </div>
          </div>
        )}

        {/* VEDIC HUB: Free Kundli, Matching, Panchang, 2027 Calendar, Festivals, Gochar, Rashis, Lal Kitab, Calculators */}
        {tab === 'calendar' && (
          <VedicHub
            initialSection={hubSection}
            panchang={panchang}
            userId={userId}
            onSectionChange={setHubSection}
            onAskAi={(prompt) => {
              setInput(prompt);
              setTab('chat');
            }}
            onAskAiPersona={(slug, prompt) => {
              setAgentSlug(slug);
              setInput(prompt);
              setTab('chat');
            }}
            onSaveToVault={(name, dob, place) => {
              setVName(name);
              setVDob(dob);
              setVPlace(place);
              if (!userId) {
                setAuthSubMode('register');
                setTab('auth');
                notify('Sign in quickly with Google to save this chart to your Family Circle.');
              } else {
                setTab('vault');
                loadVault();
              }
            }}
          />
        )}

        {/* DEDICATED PRICING PAGE */}
        {tab === 'pricing' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h1 className="text-2xl font-semibold text-ivory">Simple, Transparent Plans</h1>
                <p className="mt-1 text-sm text-muted">Choose what fits you best. Transparent pricing, cancel anytime.</p>
              </div>
              <span className="rounded-full border border-gold/25 bg-elevated px-3.5 py-1.5 text-xs font-medium text-gold">
                {countryCode === 'IN' ? 'Showing India prices (₹)' : 'Showing International prices ($)'}
              </span>
            </div>

            {/* Clean Current Plan & Balance Summary Card (Varta-inspired, transparent v3.0 plans) */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-gradient-to-br from-[#C62828] to-[#9E1F1F] p-6 text-white shadow-sm">
              <div>
                <div className="text-xs font-medium text-white/80">Active Plan &amp; Available Quota</div>
                <div className="mt-1 text-2xl font-bold capitalize">
                  {userTier === 'free' ? 'Free Start' : userTier === 'starter' ? 'Starter Plan' : userTier === 'pro' ? 'Pro Plan' : userTier.replace(/_/g, ' ')}
                </div>
                <div className="mt-1 text-xs text-white/90">
                  {remaining} AI {remaining === 1 ? 'question' : 'questions'} available · {vaultProfiles.length} / {vaultMax} Family Circle profiles
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setTab('account')}
                  className="rounded-xl border border-white/35 bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-white/20"
                >
                  Account &amp; History
                </button>
                <button
                  onClick={() => setTab('scholars')}
                  className="rounded-xl bg-white px-4 py-2 text-xs font-semibold text-gold shadow-sm hover:bg-obsidian"
                >
                  Book 1-to-1 Expert
                </button>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {PLANS.map((p) => {
                const isPopular = p.code === 'pro';
                const isPremium = p.code === 'session_1to1';
                return (
                  <div
                    key={p.code}
                    className={`relative flex flex-col justify-between rounded-2xl border p-5 shadow-sm transition hover:border-gold ${
                      isPopular
                        ? 'border-gold bg-elevated ring-2 ring-gold/20'
                        : isPremium
                        ? 'border-amber-500 bg-amber-50/40 ring-1 ring-amber-400/30'
                        : 'border-gold/20 bg-slatecard'
                    }`}
                  >
                    {p.badge && (
                      <span
                        className={`absolute -top-2.5 right-4 rounded-full px-2.5 py-0.5 text-[10px] font-bold shadow-sm ${
                          isPremium
                            ? 'bg-gradient-to-r from-amber-600 to-gold text-white'
                            : isPopular
                            ? 'bg-gold text-white'
                            : 'bg-emerald-600 text-white'
                        }`}
                      >
                        {p.badge}
                      </span>
                    )}
                    <div>
                      <div className="text-xs font-semibold text-gold">{p.name}</div>
                      <div className="mt-2 text-2xl font-bold text-ivory">{currency === 'INR' ? p.inr : p.usd}</div>
                      <p className="mt-1.5 text-xs leading-relaxed text-muted">{p.desc}</p>
                      <ul className="mt-4 space-y-2 border-t border-gold/15 pt-3 text-xs text-ivory">
                        {p.features.map((f) => (
                          <li key={f} className="flex items-start gap-2">
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" />
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <button
                      onClick={async () => {
                        if (p.code === 'free') {
                          setTab('chat');
                          return;
                        }
                        if (!userId) {
                          setAuthSubMode('register');
                          setTab('auth');
                          notify('Sign in quickly to continue to secure Razorpay checkout.');
                          return;
                        }
                        const amountLabel = currency === 'INR' ? p.inr : p.usd;
                        setPaymentModal({
                          open: true,
                          loading: true,
                          planName: p.name,
                          amountLabel,
                          status: 'loading',
                          message: `Connecting to Razorpay to create your secure payment link for ${p.name}...`,
                        });
                        try {
                          const res = await fetch('/api/payments/razorpay/create-link', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                              planCode: p.code,
                              currency,
                              customerName: regName.trim() || userName || undefined,
                            }),
                          });
                          const data = await res.json();
                          if (res.ok && data.paymentUrl) {
                            window.location.href = data.paymentUrl;
                            return;
                          }
                          if (res.ok && data.mode === 'mock') {
                            setPaymentModal({
                              open: true,
                              loading: false,
                              planName: p.name,
                              amountLabel,
                              status: 'mock',
                              message:
                                data.message ||
                                'Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to your .env file and restart the API server to redirect to live Razorpay checkout.',
                            });
                            return;
                          }
                          setPaymentModal({
                            open: true,
                            loading: false,
                            planName: p.name,
                            amountLabel,
                            status: 'error',
                            message: data.error || 'Could not create payment link. Please try again.',
                          });
                        } catch {
                          setPaymentModal({
                            open: true,
                            loading: false,
                            planName: p.name,
                            amountLabel,
                            status: 'error',
                            message: 'Unable to reach the API server on port 4000. Make sure pnpm.cmd dev is running.',
                          });
                        }
                      }}
                      className={`mt-5 min-h-[42px] w-full rounded-xl text-xs font-semibold transition ${
                        isPopular
                          ? 'bg-gold text-white hover:bg-gold-dark'
                          : 'border border-gold/30 text-gold hover:bg-gold hover:text-white'
                      }`}
                    >
                      {p.code === 'session_1to1' ? 'Choose & Pay Now →' : p.code === 'free' ? 'Start Free →' : 'Get Started & Pay →'}
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Services & Report Categories Directory (real v3.0 offerings, zero gemstones/ads) */}
            <div className="rounded-3xl border border-gold/20 bg-slatecard p-6 shadow-sm">
              <h2 className="text-base font-bold text-ivory">All Services &amp; Guidance Categories</h2>
              <p className="mt-0.5 text-xs text-muted">Choose the exact kind of clarity you need — private and honest.</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { title: 'Instant Birth Chart', desc: 'Lagna, Moon Sign, Nakshatra & D9 summary', action: () => { setHubSection('kundli'); setTab('calendar'); } },
                  { title: 'Quick AI Questions', desc: 'Calm instant answers across 17 languages', action: () => setTab('chat') },
                  { title: '1-to-1 Voice Sessions', desc: 'Private voice conversation with human experts', action: () => setTab('scholars') },
                  { title: 'Family Circle & Vault', desc: 'Save charts securely for loved ones', action: () => setTab('vault') },
                ].map((item) => (
                  <button
                    key={item.title}
                    onClick={item.action}
                    className="rounded-2xl border border-gold/15 bg-obsidian p-4 text-left transition hover:border-gold hover:bg-elevated"
                  >
                    <div className="text-sm font-semibold text-gold">{item.title} →</div>
                    <p className="mt-1 text-xs text-muted">{item.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Clean Support & Help Strip */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gold/20 bg-elevated p-4 text-xs">
              <div>
                <div className="font-semibold text-ivory">Need help choosing a plan or checking a booking?</div>
                <div className="text-muted">Our support team is happy to help — transparent pricing, zero hidden fees, cancel anytime.</div>
              </div>
              <button
                onClick={() => setTab('account')}
                className="rounded-xl bg-gold px-4 py-2 font-semibold text-white hover:bg-gold-dark"
              >
                Open Support →
              </button>
            </div>

            <p className="text-center text-xs text-muted">
              For personal reflection and everyday clarity. We never ask for financial documents.
            </p>
          </div>
        )}

        {/* AI ASTROLOGERS SHOWCASE (12 Specialized Experts + Filters) + CHAT */}
        {tab === 'chat' && (() => {
          const activePersona = AI_ASTROLOGERS.find((a) => a.slug === agentSlug) ?? AI_ASTROLOGERS[0];
          const aq = aiQuery.trim().toLowerCase();
          const filteredAi = AI_ASTROLOGERS.filter((a) => {
            if (showSavedAiOnly && !savedAi.includes(a.slug)) return false;
            if (aiDiscipline !== 'All' && a.discipline !== aiDiscipline) return false;
            if (aiLang !== 'All' && !a.langList.includes(aiLang)) return false;
            if (aq && !`${a.name} ${a.discipline} ${a.specialty} ${a.langs} ${a.desc}`.toLowerCase().includes(aq)) return false;
            return true;
          });
          let savedProfile: {
            name?: string;
            gender?: string;
            birthPlace?: string;
            dob?: string;
            tob?: string;
            maritalStatus?: string;
            occupation?: string;
          } | null = null;
          try {
            const raw = localStorage.getItem('rks_default_profile');
            if (raw) savedProfile = JSON.parse(raw);
          } catch {
            savedProfile = null;
          }
          const profileLines = [
            (regName.trim() || savedProfile?.name) && ['Name', regName.trim() || savedProfile?.name],
            (regDob || savedProfile?.dob) && ['Date of Birth', regDob || savedProfile?.dob],
            (regTob || savedProfile?.tob) && ['Time of Birth', regTob || savedProfile?.tob],
            (regPlace.trim() || savedProfile?.birthPlace) && ['Place of Birth', regPlace.trim() || savedProfile?.birthPlace],
            (regGender !== 'Not Specified' ? regGender : savedProfile?.gender && savedProfile.gender !== 'Not Specified' ? savedProfile.gender : '') && ['Gender', regGender !== 'Not Specified' ? regGender : savedProfile?.gender],
            (regOccupation !== 'Not Specified' ? regOccupation : savedProfile?.occupation && savedProfile.occupation !== 'Not Specified' ? savedProfile.occupation : '') && ['Profession', regOccupation !== 'Not Specified' ? regOccupation : savedProfile?.occupation],
            (regMarital !== 'Not Specified' ? regMarital : savedProfile?.maritalStatus && savedProfile.maritalStatus !== 'Not Specified' ? savedProfile.maritalStatus : '') && ['Marital Status', regMarital !== 'Not Specified' ? regMarital : savedProfile?.maritalStatus],
          ].filter(Boolean) as Array<[string, string]>;

          return (
            <div className="mx-auto max-w-5xl space-y-5">
              {/* Attractive AI Astrologers Banner */}
              <div className="rounded-3xl bg-gradient-to-br from-[#C62828] to-[#9E1F1F] p-6 text-white shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-medium">
                      <span className="h-2 w-2 rounded-full bg-emerald-300" /> Online 24×7 · Instant Replies
                    </div>
                    <h1 className="mt-2.5 text-2xl font-bold">AI Astrologers &amp; 1-to-1 Voice</h1>
                    <p className="mt-1 max-w-xl text-xs text-white/90 sm:text-sm">
                      Choose a specialized AI guide for instant replies or 1-to-1 voice conversation in all languages (Hindi, English, Tamil, Telugu, Marathi, Gujarati, Bengali &amp; more) — or connect anytime with a certified human astrologer.
                    </p>
                  </div>
                  <div className="flex flex-col gap-2 sm:items-end">
                    <span className="rounded-full bg-white/20 px-3.5 py-1 text-xs font-semibold">
                      Free AI Text Chat · Voice Paid
                    </span>
                    <button
                      onClick={() => setTab('scholars')}
                      className="rounded-xl bg-white px-4 py-2 text-xs font-semibold text-gold shadow-sm hover:bg-obsidian"
                    >
                      Talk to Premium Human Astrologers →
                    </button>
                  </div>
                </div>
              </div>

              {/* DPDP-Consented Palm & Face Reflection (1 Free Past Question -> ₹151 / $5) */}
              <VisionReadingPanel
                userId={userId}
                defaultDob={regDob || '1995-05-15'}
                defaultTob={regTob || '09:30'}
                currency={currency}
                locale={lang}
                onNotify={notify}
                onRequireAuth={() => {
                  setAuthSubMode('login');
                  setTab('auth');
                  notify('Sign in first to claim your 1 free past-pattern reflection.');
                }}
                onUnlockPack={async () => {
                  const amountLabel = currency === 'INR' ? '₹151' : '$5';
                  setPaymentModal({
                    open: true,
                    loading: true,
                    planName: 'Vision Deep-Dive Pack',
                    amountLabel,
                    status: 'loading',
                    message: 'Creating your secure Razorpay payment link...',
                  });
                  try {
                    const res = await fetch('/api/payments/razorpay/create-link', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        planCode: 'vision_deep_dive_pack',
                        currency,
                        customerName: userName || undefined,
                      }),
                    });
                    const data = await res.json();
                    if (data.paymentUrl) {
                      window.location.href = data.paymentUrl;
                      return;
                    }
                    setPaymentModal({
                      open: true,
                      loading: false,
                      planName: 'Vision Deep-Dive Pack',
                      amountLabel,
                      status: 'mock',
                      message:
                        data.message ||
                        'Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to .env to redirect to live Razorpay checkout.',
                    });
                  } catch {
                    setPaymentModal({
                      open: true,
                      loading: false,
                      planName: 'Vision Deep-Dive Pack',
                      amountLabel,
                      status: 'error',
                      message: 'Unable to reach Razorpay API right now.',
                    });
                  }
                }}
              />

              {/* Dual Mode Switcher */}
              <div className="flex flex-wrap items-center gap-2">
                <button className="rounded-full bg-gold px-4 py-2 text-xs font-semibold text-white shadow-sm">
                  AI Astrologers (24×7 Instant)
                </button>
                <button
                  onClick={() => setTab('scholars')}
                  className="rounded-full border border-gold/25 bg-slatecard px-4 py-2 text-xs font-semibold text-ivory hover:border-gold"
                >
                  Premium Human Astrologers (1-to-1 Voice)
                </button>
              </div>

              {/* Left Filter Sidebar (Expertise + Language checkboxes) + Right 3-Column AI Astrologers Grid */}
              <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
                <aside className="w-full shrink-0 space-y-4 rounded-2xl border border-gold/20 bg-slatecard p-4 shadow-sm lg:sticky lg:top-20 lg:w-60">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-ivory">Filter</span>
                    {(aiDiscipline !== 'All' || aiLang !== 'All' || aiQuery || showSavedAiOnly) && (
                      <button
                        onClick={() => {
                          setAiDiscipline('All');
                          setAiLang('All');
                          setAiQuery('');
                          setShowSavedAiOnly(false);
                        }}
                        className="text-[11px] font-semibold text-gold hover:underline"
                      >
                        Clear All
                      </button>
                    )}
                  </div>

                  <input
                    value={aiQuery}
                    onChange={(e) => setAiQuery(e.target.value)}
                    placeholder="Search name or skill..."
                    className="min-h-[38px] w-full rounded-xl border border-gold/20 bg-obsidian px-3 text-xs text-ivory outline-none focus:border-gold"
                  />

                  <div className="space-y-2 border-t border-gold/10 pt-3">
                    <div className="text-xs font-bold text-ivory">Expertise</div>
                    <div className="max-h-56 space-y-1.5 overflow-y-auto pr-1 text-xs">
                      {AI_DISCIPLINES.filter((d) => d !== 'All').map((d) => (
                        <label key={d} className="flex cursor-pointer items-center gap-2 text-ivory hover:text-gold">
                          <input
                            type="checkbox"
                            checked={aiDiscipline === d}
                            onChange={() => setAiDiscipline((cur) => (cur === d ? 'All' : d))}
                            className="h-3.5 w-3.5 accent-[#C62828]"
                          />
                          <span>{d}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2 border-t border-gold/10 pt-3">
                    <div className="text-xs font-bold text-ivory">Language</div>
                    <div className="max-h-48 space-y-1.5 overflow-y-auto pr-1 text-xs">
                      {AI_LANGUAGES.filter((l) => l !== 'All').map((l) => (
                        <label key={l} className="flex cursor-pointer items-center gap-2 text-ivory hover:text-gold">
                          <input
                            type="checkbox"
                            checked={aiLang === l}
                            onChange={() => setAiLang((cur) => (cur === l ? 'All' : l))}
                            className="h-3.5 w-3.5 accent-[#C62828]"
                          />
                          <span>{l}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </aside>

                <div className="min-w-0 flex-1 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
                    <span>Showing <strong className="text-ivory">{filteredAi.length}</strong> of {AI_ASTROLOGERS.length} AI guides</span>
                    <button
                      onClick={() => setShowSavedAiOnly((v) => !v)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
                        showSavedAiOnly ? 'border-gold bg-gold text-white' : 'border-gold/25 bg-white text-gold'
                      }`}
                    >
                      <Bookmark className="h-3.5 w-3.5" /> Saved ({savedAi.length})
                    </button>
                  </div>
                  <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
                {filteredAi.slice(0, aiVisibleCount).map((a) => {
                  const selected = agentSlug === a.slug;
                  const isSaved = savedAi.includes(a.slug);
                  const toggleAiSave = () => {
                    setSavedAi((prev) => {
                      const next = prev.includes(a.slug) ? prev.filter((id) => id !== a.slug) : [...prev, a.slug];
                      try {
                        localStorage.setItem('rks_saved_ai', JSON.stringify(next));
                      } catch {
                        // ignore
                      }
                      return next;
                    });
                  };
                  return (
                    <div
                      key={a.slug}
                      className={`flex flex-col justify-between rounded-2xl border p-4 shadow-sm transition ${
                        selected
                          ? 'border-gold bg-elevated ring-2 ring-gold/25'
                          : 'border-gold/20 bg-slatecard hover:border-gold'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-3">
                            <PersonaAvatar slug={a.slug} name={a.name} size="lg" />
                            <div>
                              <div className="text-sm font-bold text-ivory">{a.name}</div>
                              <div className="text-[11px] font-semibold text-gold">{a.discipline}</div>
                            </div>
                          </div>
                          <div className="flex shrink-0 items-center gap-1">
                            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                              ● 24×7
                            </span>
                            <button
                              onClick={toggleAiSave}
                              aria-label="Bookmark AI guide"
                              className={`flex h-7 w-7 items-center justify-center rounded-full border transition ${
                                isSaved ? 'border-gold bg-gold text-white' : 'border-gold/20 bg-obsidian text-muted hover:text-gold'
                              }`}
                            >
                              <Bookmark className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                        <div className="mt-2.5 text-xs font-medium text-ivory">{a.specialty}</div>
                        <p className="mt-1 text-[11px] leading-relaxed text-muted">{a.desc}</p>
                        <div className="mt-2 text-[11px] text-muted">{a.langs}</div>
                      </div>
                      <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-gold/10 pt-3">
                        <div className="flex shrink-0 items-center gap-1">
                          <span className="whitespace-nowrap rounded-full bg-elevated px-2 py-0.5 text-[10px] font-semibold text-gold">
                            AI Guide
                          </span>
                          <span className="whitespace-nowrap rounded-full bg-obsidian px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                            Free Chat
                          </span>
                        </div>
                        <button
                          onClick={() => {
                            setAgentSlug(a.slug);
                            document.getElementById('ai-chat-window')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                          }}
                          className={`shrink-0 whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                            selected
                              ? 'bg-emerald-600 text-white'
                              : 'bg-gold text-white hover:bg-gold-dark'
                          }`}
                        >
                          {selected ? 'Chatting ✓' : 'Chat Now →'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {filteredAi.length > aiVisibleCount && (
                <div className="text-center">
                  <button
                    onClick={() => setAiVisibleCount((c) => c + 24)}
                    className="rounded-2xl border border-gold/30 bg-white px-6 py-2.5 text-xs font-bold text-gold shadow-sm transition hover:bg-gold hover:text-white"
                  >
                    Load More AI Astrologers ({filteredAi.length - aiVisibleCount} remaining)
                  </button>
                </div>
              )}
                </div>
              </div>

              {/* Active Chat Window */}
              <div id="ai-chat-window" className="scroll-mt-24 rounded-3xl border border-gold/20 bg-slatecard p-5 shadow-sm">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-gold/10 pb-3">
                  <div className="flex items-center gap-3">
                    <PersonaAvatar slug={activePersona.slug} name={activePersona.name} size="md" />
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-ivory">
                        <span>Chatting with {activePersona.name}</span>
                        {chatResponseMode === 'offline_demo' && (
                          <span className="rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                            Chart Engine Mode
                          </span>
                        )}
                        {chatResponseMode === 'offline_fallback' && (
                          <span className="rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-[10px] font-semibold text-red-700">
                            Offline Fallback
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-muted">{activePersona.specialty} · {activePersona.langs}</div>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      aria-label="Voice language"
                      value={voiceLanguage}
                      onChange={(e) => setVoiceLanguage(e.target.value as 'hi-IN' | 'en-US' | 'en-GB')}
                      className="rounded-xl border border-gold/25 bg-white px-2.5 py-1.5 text-[11px] font-medium text-ivory"
                    >
                      <option value="hi-IN">Hindi (Sarvam)</option>
                      <option value="en-US">English US (Eleven)</option>
                      <option value="en-GB">English UK (Eleven)</option>
                    </select>
                    {!voiceSession ? (
                      <button
                        onClick={startVoiceCall}
                        className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-700"
                      >
                        <Phone className="h-3.5 w-3.5" />
                        Call AI (Voice)
                      </button>
                    ) : (
                      <button
                        onClick={() => endVoiceCall()}
                        className="rounded-xl bg-red-600 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-red-700"
                      >
                        End Call ({voiceElapsedSec}s)
                      </button>
                    )}
                    <button
                      onClick={() => setTab('pricing')}
                      className="rounded-xl border border-gold/30 bg-elevated px-3 py-1.5 text-[11px] font-semibold text-gold hover:bg-gold hover:text-white"
                    >
                      Plans →
                    </button>
                  </div>
                </div>

                {voiceSession && (
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-900">
                    <div>
                      <strong>Live Voice UAT:</strong>{' '}
                      {voiceSession.provider === 'sarvam' ? 'Sarvam Voice Agents (IN)' : 'ElevenAgents (Burst OFF)'} ·{' '}
                      <span>{voiceElapsedSec}s / {voiceSession.maxAllowedSec}s allowance</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        onClick={() => endVoiceCall(3)}
                        className="rounded-lg border border-emerald-300 bg-white px-2.5 py-1 text-[10px] font-semibold text-emerald-800"
                      >
                        Test 3s Drop (₹0)
                      </button>
                      <button
                        onClick={() => endVoiceCall(30)}
                        className="rounded-lg border border-emerald-300 bg-white px-2.5 py-1 text-[10px] font-semibold text-emerald-800"
                      >
                        Test 30s Pulse
                      </button>
                      <button
                        onClick={() => endVoiceCall(60)}
                        className="rounded-lg border border-emerald-300 bg-white px-2.5 py-1 text-[10px] font-semibold text-emerald-800"
                      >
                        Test 60s Pulse
                      </button>
                    </div>
                  </div>
                )}

                {voiceSummary && !voiceSession && (
                  <div className="mb-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-900">
                    {voiceSummary}
                  </div>
                )}

                <div className="min-h-[280px] space-y-3 rounded-2xl bg-obsidian/70 p-4">
                  {/* Auto-shared Default Birth Details Bubble */}
                  {profileLines.length > 0 && (
                    <div className="ms-auto max-w-[82%] rounded-2xl rounded-tr-sm border border-amber-200 bg-amber-50 p-3.5 text-xs text-ivory shadow-sm">
                      <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-amber-800">
                        Shared Birth Profile
                      </div>
                      <div className="space-y-0.5">
                        {profileLines.map(([label, value]) => (
                          <div key={label}>
                            <span className="text-muted">{label}:</span> <strong>{value}</strong>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Instant Warm Greeting Bubble */}
                  <div className="max-w-[88%] rounded-2xl rounded-tl-sm border border-gold/15 bg-white p-3.5 text-xs leading-relaxed text-ivory shadow-sm sm:text-sm">
                    <p>
                      Namaste! As your <strong>{activePersona.name}</strong>, I&apos;m here to offer calm, thoughtful guidance tailored to your journey ahead. What&apos;s on your mind today?
                    </p>
                  </div>

                  {messages.length === 0 && (
                    <div className="pt-2">
                      <div className="flex flex-wrap gap-2">
                        {activePersona.prompts.map((pr) => (
                          <button
                            key={pr}
                            onClick={() => setInput(pr)}
                            className="rounded-full border border-gold/25 bg-white px-3.5 py-1.5 text-xs font-medium text-gold shadow-sm hover:bg-elevated"
                          >
                            “{pr}”
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  {messages.map((m) => (
                    <div
                      key={m.id}
                      className={`rounded-2xl p-3.5 text-sm leading-relaxed ${
                        m.sender === 'user' ? 'ms-auto max-w-[80%] bg-elevated text-ivory' : 'max-w-[90%] border border-gold/15 bg-obsidian text-ivory'
                      }`}
                    >
                      <p>{m.text}</p>
                      {m.helplines && (
                        <div className="mt-3 space-y-1 rounded-xl border border-amber-400 bg-amber-50 p-3 text-xs text-amber-950">
                          <div className="flex items-center gap-1.5 font-semibold text-amber-800">
                            <AlertTriangle className="h-4 w-4" /> Free, Confidential Support Is Available
                          </div>
                          {m.helplines.map((h) => (
                            <div key={h.number}>{h.service} ({h.region}): <strong>{h.number}</strong> · {h.hours}</div>
                          ))}
                        </div>
                      )}
                      {m.sender === 'assistant' && m.chartSummary && (
                        <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[10px] font-medium text-amber-900">
                          <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5">
                            Grounded in: {m.chartSummary.ascendantSign} Lagna · {m.chartSummary.moonSign} Moon · {m.chartSummary.moonNakshatra}
                            {m.chartSummary.currentDasha ? ` · ${m.chartSummary.currentDasha} Dasha` : ''}
                          </span>
                        </div>
                      )}
                      {m.sender === 'assistant' && (
                        <div className="mt-2 flex items-center gap-3">
                          <button
                            onClick={() => {
                              if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
                                notify('Audio read-aloud is not supported in this browser.');
                                return;
                              }
                              window.speechSynthesis.cancel();
                              const utter = new SpeechSynthesisUtterance(m.text);
                              utter.lang = m.languageDetected === 'hi' || m.languageDetected === 'hinglish' ? 'hi-IN' : 'en-IN';
                              window.speechSynthesis.speak(utter);
                            }}
                            className="inline-flex items-center gap-1 text-[11px] text-muted hover:text-gold"
                          >
                            <Volume2 className="h-3 w-3" /> Listen
                          </button>
                          <button onClick={() => flagReply(m.id)} className="inline-flex items-center gap-1 text-[11px] text-muted hover:text-gold">
                            <Flag className="h-3 w-3" /> Report reply
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex gap-2">
                  <input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && sendChat()}
                    placeholder={userId ? `Ask ${activePersona.name} your question...` : 'Sign in first to start chatting...'}
                    className="min-h-[46px] flex-1 rounded-2xl border border-gold/25 bg-obsidian px-4 text-sm text-ivory outline-none focus:border-gold"
                  />
                  <button
                    onClick={() => {
                      if (!userId) {
                        setAuthSubMode('login');
                        setTab('auth');
                        return;
                      }
                      sendChat();
                    }}
                    className="min-h-[46px] rounded-2xl bg-gold px-6 text-sm font-semibold text-white hover:bg-gold-dark"
                  >
                    {userId ? 'Send' : 'Sign In'}
                  </button>
                </div>

                {/* Bottom Status Bar: Free AI Text Chat · Upgrade ONLY for Voice AI Calling */}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white">
                  <span>
                    Free AI Text Chat active — ask multiple questions · Charges apply only for 1-to-1 AI Voice calling
                  </span>
                  <button
                    onClick={() => setShowUpgradeModal(true)}
                    className="rounded-lg bg-white/20 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-white/30"
                  >
                    Unlock Voice Calling →
                  </button>
                </div>

                <p className="mt-3 text-center text-[11px] text-muted">
                  You are chatting with an AI companion — not a human, doctor, or therapist.
                </p>
              </div>
            </div>
          );
        })()}

        {/* FAMILY CIRCLE */}
        {tab === 'vault' && (
          <div className="mx-auto max-w-2xl space-y-5 rounded-3xl border border-gold/20 bg-slatecard p-6">
            <div>
              <h2 className="text-lg font-semibold text-gold">My Family Circle ({vaultProfiles.length} / {vaultMax})</h2>
              <p className="text-xs text-muted">Keep birth profiles for yourself and loved ones privately in one place.</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <input value={vName} onChange={(e) => setVName(e.target.value)} placeholder="Name" className="min-h-[44px] rounded-xl border border-gold/20 bg-obsidian px-3 text-sm" />
              <select value={vRel} onChange={(e) => setVRel(e.target.value)} className="min-h-[44px] rounded-xl border border-gold/20 bg-obsidian px-3 text-sm">
                <option value="self">Myself</option>
                <option value="spouse">Spouse / Partner</option>
                <option value="parent">Parent</option>
                <option value="child">Child</option>
                <option value="sibling">Sibling</option>
                <option value="friend">Friend</option>
              </select>
              <input type="date" value={vDob} onChange={(e) => setVDob(e.target.value)} className="min-h-[44px] rounded-xl border border-gold/20 bg-obsidian px-3 text-sm" />
              <PlaceAutocomplete
                value={vPlace}
                onChange={setVPlace}
                placeholder="Birth city / town"
                className="min-h-[44px] w-full rounded-xl border border-gold/20 bg-obsidian pl-9 pr-3 text-sm text-ivory outline-none focus:border-gold"
              />
            </div>
            {vRel !== 'self' && (
              <label className="flex items-start gap-2 text-xs text-muted">
                <input type="checkbox" checked={vSec6} onChange={(e) => setVSec6(e.target.checked)} className="mt-0.5" />
                <span>I have permission to save this person&apos;s birth details privately.</span>
              </label>
            )}
            {vRel === 'child' && (
              <label className="flex items-start gap-2 text-xs text-muted">
                <input type="checkbox" checked={vSec9} onChange={(e) => setVSec9(e.target.checked)} className="mt-0.5" />
                <span>I confirm I am the parent or legal guardian.</span>
              </label>
            )}
            <button onClick={saveFamilyMember} disabled={!userId} className="min-h-[46px] w-full rounded-2xl bg-gold text-sm font-semibold text-white disabled:opacity-40">
              Save Profile
            </button>
            <div className="space-y-2">
              {vaultProfiles.map((p) => (
                <div key={p.id} className="rounded-xl border border-gold/15 bg-obsidian p-3.5 text-xs">
                  <div className="font-medium text-ivory">{p.profileName} · <span className="text-gold">{p.relationTag}</span></div>
                  {p.chart && <div className="mt-0.5 text-muted">Ascendant: {p.chart.ascendantSign} · Moon: {p.chart.moonSign} ({p.chart.moonNakshatra})</div>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 1-TO-1 PREMIUM HUMAN ASTROLOGERS (Varta-inspired discovery, 3-mode tabs, bookmarks & filters) */}
        {tab === 'scholars' && (
          <div className="mx-auto max-w-5xl space-y-5">
            {/* Clean Verified Banner */}
            <div className="rounded-3xl bg-gradient-to-br from-[#C62828] to-[#9E1F1F] p-6 text-white shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-medium">
                    <span className="h-2 w-2 rounded-full bg-emerald-300" /> {scholars.filter((s) => s.availability === 'online').length} Certified Human Experts Online
                  </div>
                  <h2 className="mt-2.5 text-2xl font-bold">Talk to Certified Human Astrologers</h2>
                  <p className="mt-1 text-xs text-white/90 sm:text-sm">
                    Real, verified experts — private 1-to-1 voice conversation in all languages.
                  </p>
                </div>
                <button
                  onClick={() => setTab('chat')}
                  className="rounded-xl bg-white px-4 py-2 text-xs font-semibold text-gold shadow-sm hover:bg-obsidian"
                >
                  Try 24×7 AI Astrologers →
                </button>
              </div>
            </div>

            {/* 3-Column Mode Switcher (Call / Chat with Human Experts / AI Astrologers) */}
            <div className="grid grid-cols-1 gap-2 rounded-2xl border border-gold/20 bg-slatecard p-2 shadow-sm sm:grid-cols-3">
              <button
                onClick={() => setExpertMode('call')}
                className={`rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
                  expertMode === 'call' ? 'bg-gold text-white shadow-sm' : 'text-ivory hover:bg-obsidian'
                }`}
              >
                Call with Human Experts
              </button>
              <button
                onClick={() => setExpertMode('chat')}
                className={`rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
                  expertMode === 'chat' ? 'bg-gold text-white shadow-sm' : 'text-ivory hover:bg-obsidian'
                }`}
              >
                Chat with Human Experts
              </button>
              <button
                onClick={() => setTab('chat')}
                className="rounded-xl border border-gold/25 bg-elevated px-4 py-2.5 text-xs font-semibold text-gold hover:bg-gold hover:text-white"
              >
                AI Astrologers (24×7 Instant)
              </button>
            </div>

            {/* Search & Filters */}
            <div className="grid gap-2.5 rounded-2xl border border-gold/20 bg-slatecard p-4 shadow-sm sm:grid-cols-4">
              <input
                value={expertQuery}
                onChange={(e) => setExpertQuery(e.target.value)}
                placeholder="Search name, skill, language..."
                className="min-h-[42px] rounded-xl border border-gold/20 bg-obsidian px-3 text-xs text-ivory outline-none focus:border-gold"
              />
              <select
                value={expertDiscipline}
                onChange={(e) => setExpertDiscipline(e.target.value)}
                className="min-h-[42px] rounded-xl border border-gold/20 bg-obsidian px-3 text-xs text-ivory outline-none"
              >
                {['All', 'Vedic / Parashari', 'KP Astrology', 'Vastu Shastra', 'Tarot', 'Numerology', 'Prashna'].map((d) => (
                  <option key={d} value={d}>{d === 'All' ? 'All Specialties' : d}</option>
                ))}
              </select>
              <select
                value={expertLang}
                onChange={(e) => setExpertLang(e.target.value)}
                className="min-h-[42px] rounded-xl border border-gold/20 bg-obsidian px-3 text-xs text-ivory outline-none"
              >
                {['All', 'English', 'Hindi', 'Tamil', 'Marathi', 'Malayalam', 'Gujarati', 'Sanskrit'].map((l) => (
                  <option key={l} value={l}>{l === 'All' ? 'All Languages' : l}</option>
                ))}
              </select>
              <select
                value={expertSort}
                onChange={(e) => setExpertSort(e.target.value as 'rating' | 'experience' | 'price')}
                className="min-h-[42px] rounded-xl border border-gold/20 bg-obsidian px-3 text-xs text-ivory outline-none"
              >
                <option value="rating">Sort: Highest Rated</option>
                <option value="experience">Sort: Most Experienced</option>
                <option value="price">Sort: Price Low → High</option>
              </select>
            </div>

            {/* Optional Family Profile tip + Saved Experts filter */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gold/15 bg-elevated px-4 py-2.5 text-xs text-muted">
              <span>
                Tip: Save your birth profile in <button onClick={() => setTab('vault')} className="font-semibold text-gold underline">Family</button> so your expert can review your chart smoothly during your {expertMode === 'call' ? '1-to-1 voice conversation' : 'guided consultation'}.
              </span>
              <button
                onClick={() => setShowSavedOnly((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold transition ${
                  showSavedOnly ? 'border-gold bg-gold text-white' : 'border-gold/25 bg-white text-gold'
                }`}
              >
                <Bookmark className="h-3.5 w-3.5" /> Saved ({savedExperts.length})
              </button>
            </div>

            {(() => {
              const filteredScholars = scholars
                .filter((s) => {
                  if (showSavedOnly && !savedExperts.includes(s.id)) return false;
                  const q = expertQuery.trim().toLowerCase();
                  if (q && !`${s.displayName} ${s.disciplines.join(' ')} ${s.languages.join(' ')}`.toLowerCase().includes(q)) return false;
                  if (expertDiscipline !== 'All' && !s.disciplines.includes(expertDiscipline)) return false;
                  if (expertLang !== 'All' && !s.languages.includes(expertLang)) return false;
                  return true;
                })
                .sort((a, b) => {
                  if (expertSort === 'experience') return (b.experienceYears ?? 0) - (a.experienceYears ?? 0);
                  if (expertSort === 'price') return (currency === 'INR' ? a.sessionFeeInr - b.sessionFeeInr : a.sessionFeeUsd - b.sessionFeeUsd);
                  return b.avgRating - a.avgRating;
                });

              if (filteredScholars.length === 0) {
                return (
                  <div className="rounded-2xl border border-gold/20 bg-elevated p-8 text-center">
                    <Bookmark className="mx-auto h-8 w-8 text-gold/70" />
                    <div className="mt-2 text-sm font-semibold text-ivory">
                      {showSavedOnly ? 'You have not saved any expert yet' : 'No matching experts found'}
                    </div>
                    <p className="mt-1 text-xs text-muted">
                      {showSavedOnly
                        ? 'Tap the bookmark icon on any certified expert card to find them quickly here.'
                        : 'Try clearing your search or selecting a different language or specialty.'}
                    </p>
                    <button
                      onClick={() => {
                        setShowSavedOnly(false);
                        setExpertQuery('');
                        setExpertDiscipline('All');
                        setExpertLang('All');
                      }}
                      className="mt-4 rounded-xl bg-gold px-4 py-2 text-xs font-semibold text-white hover:bg-gold-dark"
                    >
                      Browse All Certified Experts
                    </button>
                  </div>
                );
              }

              return (
                <div className="grid gap-4 sm:grid-cols-2">
                  {filteredScholars.map((s) => {
                  const status = s.availability ?? 'online';
                  const isSaved = savedExperts.includes(s.id);
                  const statusCls =
                    status === 'online'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : status === 'busy'
                      ? 'bg-amber-50 text-amber-700 border-amber-200'
                      : 'bg-slate-100 text-slate-600 border-slate-200';
                  const statusLabel = status === 'online' ? 'Online' : status === 'busy' ? 'Busy' : 'By Schedule';
                  const toggleBookmark = () => {
                    setSavedExperts((prev) => {
                      const next = prev.includes(s.id) ? prev.filter((id) => id !== s.id) : [...prev, s.id];
                      try {
                        localStorage.setItem('rks_saved_experts', JSON.stringify(next));
                      } catch {
                        // ignore
                      }
                      return next;
                    });
                  };
                  return (
                    <div key={s.id} className="flex flex-col justify-between rounded-2xl border border-gold/20 bg-slatecard p-5 shadow-sm transition hover:border-gold">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-1.5 font-semibold text-ivory">
                              <span>{s.displayName}</span>
                              {s.verified && <CheckCircle2 className="h-4 w-4 text-gold" />}
                            </div>
                            <div className="mt-1 text-xs font-medium text-gold">{s.disciplines.join(' · ')}</div>
                          </div>
                          <div className="flex shrink-0 items-center gap-1.5">
                            <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${statusCls}`}>
                              ● {statusLabel}
                            </span>
                            <button
                              onClick={toggleBookmark}
                              aria-label="Save expert"
                              className={`flex h-7 w-7 items-center justify-center rounded-full border transition ${
                                isSaved ? 'border-gold bg-gold text-white' : 'border-gold/20 bg-obsidian text-muted hover:text-gold'
                              }`}
                            >
                              <Bookmark className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                        <p className="mt-2.5 text-xs leading-relaxed text-muted">{s.bio}</p>
                        <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] text-muted">
                          <span className="rounded-md bg-obsidian px-2 py-0.5">{s.languages.join(', ')}</span>
                          <span className="rounded-md bg-obsidian px-2 py-0.5">{s.experienceYears ?? 10}+ yrs exp</span>
                          <span className="rounded-md bg-obsidian px-2 py-0.5">★ {s.avgRating} ({s.totalSessions ?? 100}+ sessions)</span>
                        </div>
                      </div>
                      <div className="mt-4 flex items-center justify-between gap-3 border-t border-gold/10 pt-3">
                        <div className="text-base font-bold text-ivory">
                          {currency === 'INR' ? `₹${s.sessionFeeInr.toLocaleString('en-IN')}` : `$${s.sessionFeeUsd}`}
                          <span className="text-[11px] font-normal text-muted"> / session</span>
                        </div>
                        <button
                          onClick={() => bookSession(s.id)}
                          className="min-h-[40px] rounded-xl bg-gold px-4 text-xs font-semibold text-white hover:bg-gold-dark"
                        >
                          {expertMode === 'chat'
                            ? 'Book Guided Chat'
                            : status === 'online'
                            ? 'Book 1-to-1 Voice Now'
                            : 'Schedule Session'}
                        </button>
                      </div>
                    </div>
                  );
                  })}
                </div>
              );
            })()}
          </div>
        )}

        {/* ACCOUNT, EXTRA VIEWS & PRIVACY */}
        {tab === 'account' && (
          <div className="mx-auto max-w-2xl space-y-5">
            {/* Multi-View Access Request Card */}
            <div className="rounded-3xl border border-gold/20 bg-slatecard p-6 space-y-3">
              <div className="flex items-center gap-2 text-base font-semibold text-gold">
                <HeartHandshake className="h-5 w-5" /> Request Multiple Views
              </div>
              <p className="text-xs text-muted">
                Want to use more than one view (e.g. Expert View + Concierge View)? Send a request — Super Admin will review and approve it.
              </p>
              <div className="flex flex-wrap gap-2 text-xs">
                {allowedModes.map((m) => (
                  <span key={m} className="rounded-full bg-gold/15 px-3 py-1 text-gold">✓ {MODE_META[m].label}</span>
                ))}
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                <select value={reqMode} onChange={(e) => setReqMode(e.target.value as ViewMode)} className="min-h-[42px] rounded-xl border border-gold/20 bg-obsidian px-3 text-xs">
                  {ALL_MODES.filter((m) => m !== 'admin').map((m) => (
                    <option key={m} value={m}>{MODE_META[m].label}</option>
                  ))}
                </select>
                <input value={reqReason} onChange={(e) => setReqReason(e.target.value)} placeholder="Short reason (optional)" className="min-h-[42px] rounded-xl border border-gold/20 bg-obsidian px-3 text-xs" />
              </div>
              <button onClick={submitExtraViewRequest} disabled={!userId} className="min-h-[42px] rounded-xl bg-gold px-5 text-xs font-semibold text-white disabled:opacity-40">
                Request Approval
              </button>
            </div>

            {/* Privacy & Support */}
            <div className="rounded-3xl border border-gold/20 bg-slatecard p-6 space-y-4">
              <h2 className="flex items-center gap-2 text-base font-semibold text-gold">
                <ShieldCheck className="h-5 w-5" /> Privacy &amp; Support
              </h2>
              <select value={helpType} onChange={(e) => setHelpType(e.target.value)} className="min-h-[42px] w-full rounded-xl border border-gold/20 bg-obsidian px-3 text-xs">
                <option value="access">Download my data</option>
                <option value="correction">Correct my details</option>
                <option value="erasure">Delete specific data</option>
                <option value="grievance">Contact support / feedback</option>
              </select>
              <input value={helpNote} onChange={(e) => setHelpNote(e.target.value)} placeholder="How can we help?" className="min-h-[42px] w-full rounded-xl border border-gold/20 bg-obsidian px-3 text-xs" />
              <button onClick={submitHelpRequest} disabled={!userId} className="min-h-[40px] rounded-xl bg-elevated px-4 text-xs text-ivory disabled:opacity-40">
                Send Request
              </button>

              <div className="border-t border-gold/15 pt-4 space-y-2">
                {!userId && (
                  <input value={deleteEmail} onChange={(e) => setDeleteEmail(e.target.value)} placeholder="Enter your email to delete account" className="min-h-[42px] w-full rounded-xl border border-red-500/30 bg-obsidian px-3 text-xs" />
                )}
                <button onClick={deleteAccount} className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-red-300 bg-red-50 px-4 text-xs font-medium text-red-700 hover:bg-red-100">
                  <Trash2 className="h-4 w-4" /> Delete My Account
                </button>
              </div>
            </div>
          </div>
        )}

        {/* SUPER ADMIN CONTROL CENTER */}
        {tab === 'admin' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="flex items-center gap-2 text-lg font-semibold text-gold">
                  <Crown className="h-5 w-5" /> Super Admin Control Center
                </h2>
                <p className="text-xs text-muted">Switch any mode, approve multi-view requests, and allow or block users.</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => loadAdminPanel()} className="min-h-[40px] rounded-xl bg-gold px-4 text-xs font-semibold text-white">Refresh</button>
                <button onClick={testAlert} className="min-h-[40px] rounded-xl border border-gold/30 px-4 text-xs text-gold">Test Alert</button>
              </div>
            </div>

            {/* 1. Quick Mode Preview Bar */}
            <div className="rounded-2xl border border-gold/20 bg-slatecard p-5">
              <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-gold">Switch &amp; Preview Any Mode</div>
              <div className="grid gap-2 sm:grid-cols-5">
                {ALL_MODES.map((m) => (
                  <button
                    key={m}
                    onClick={() => switchMode(m)}
                    className={`rounded-xl border p-3 text-start text-xs transition ${
                      activeMode === m ? 'border-gold bg-gold/20 text-gold' : 'border-gold/15 bg-obsidian text-ivory hover:border-gold/40'
                    }`}
                  >
                    <div className="font-semibold">{MODE_META[m].label}</div>
                    <div className="mt-0.5 text-[10px] text-muted">{MODE_META[m].desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Multi-View Approval Requests */}
            <div className="rounded-2xl border border-gold/20 bg-slatecard p-5">
              <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gold">
                <Lock className="h-4 w-4" /> Multi-View Access Requests ({accessRequests.filter((r) => r.status === 'pending').length} pending)
              </div>
              {accessRequests.length === 0 ? (
                <p className="text-xs text-muted">No pending requests right now.</p>
              ) : (
                <div className="space-y-2">
                  {accessRequests.map((r) => (
                    <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gold/15 bg-obsidian p-3 text-xs">
                      <div>
                        <div className="font-medium text-ivory">{r.userName} ({r.userEmail})</div>
                        <div className="text-muted">Requested: <strong>{r.requestedModes.join(', ')}</strong> {r.reason ? `· "${r.reason}"` : ''}</div>
                      </div>
                      <div className="flex gap-2">
                        {r.status === 'pending' ? (
                          <>
                            <button onClick={() => reviewAccessRequest(r.id, 'approved')} className="rounded-lg bg-emerald-600 px-3 py-1.5 font-medium text-white">Approve</button>
                            <button onClick={() => reviewAccessRequest(r.id, 'rejected')} className="rounded-lg bg-red-700 px-3 py-1.5 font-medium text-white">Reject</button>
                          </>
                        ) : (
                          <span className="rounded-full bg-elevated px-3 py-1 uppercase text-gold">{r.status}</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 3. Users — Allow / Block & Assign Modes */}
            <div className="rounded-2xl border border-gold/20 bg-slatecard p-5">
              <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-gold">Manage Users — Allow / Block &amp; Views ({adminUsers.length})</div>
              <div className="space-y-3">
                {adminUsers.map((u) => (
                  <div key={u.id} className="rounded-xl border border-gold/15 bg-obsidian p-4 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="font-medium text-ivory">{u.fullName} <span className="text-muted">({u.email})</span></div>
                        <div className="mt-0.5 text-[11px] text-muted">Role: {u.role} · Plan: {u.tierCode} · Status: {u.isBlocked ? 'BLOCKED' : 'ACTIVE'}</div>
                      </div>
                      {u.role !== 'super_admin' && (
                        <button
                          onClick={() => setUserBlocked(u.id, !u.isBlocked)}
                          className={`inline-flex items-center gap-1 rounded-xl px-3.5 py-1.5 font-medium ${
                            u.isBlocked ? 'bg-emerald-600 text-white' : 'bg-red-700/80 text-white'
                          }`}
                        >
                          {u.isBlocked ? <><CheckCircle2 className="h-3.5 w-3.5" /> Allow User</> : <><Ban className="h-3.5 w-3.5" /> Block User</>}
                        </button>
                      )}
                    </div>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {ALL_MODES.map((m) => {
                        const on = u.allowedModes.includes(m);
                        return (
                          <button
                            key={m}
                            disabled={u.role === 'super_admin'}
                            onClick={() => toggleUserMode(u, m)}
                            className={`rounded-full border px-2.5 py-1 text-[11px] ${
                              on ? 'border-gold bg-gold/20 text-gold' : 'border-gold/15 bg-slatecard text-muted'
                            }`}
                          >
                            {on ? '✓ ' : '+ '}
                            {MODE_META[m].label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 4. Business Digest & Spending Caps */}
            {adminData?.digest && (
              <div className="grid gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-gold/20 bg-slatecard p-4"><div className="text-xs text-muted">Revenue</div><div className="text-lg font-semibold">₹{adminData.digest.capturedRevenueInr}</div></div>
                <div className="rounded-xl border border-gold/20 bg-slatecard p-4"><div className="text-xs text-muted">Spending</div><div className="text-lg font-semibold">₹{adminData.digest.trackedSpendInr}</div></div>
                <div className="rounded-xl border border-gold/20 bg-slatecard p-4"><div className="text-xs text-muted">Operating Margin</div><div className="text-lg font-semibold text-gold">{adminData.digest.ebitdaPct}%</div></div>
                <div className="rounded-xl border border-gold/20 bg-slatecard p-4"><div className="text-xs text-muted">Net Profit %</div><div className="text-lg font-semibold text-gold">{adminData.digest.estPatPct}%</div></div>
              </div>
            )}
            {adminData?.featureFlags && (
              <div className="flex flex-wrap gap-2">
                {Object.entries(adminData.featureFlags).map(([k, v]) => (
                  <button
                    key={k}
                    onClick={() => toggleFlag(k, !v)}
                    className={`rounded-full border px-3 py-1.5 text-xs ${v ? 'border-gold bg-gold/20 text-gold' : 'border-gold/20 bg-slatecard text-muted'}`}
                  >
                    {k.replace(/_/g, ' ')}: {v ? 'ON' : 'OFF'}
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
                      <span className="text-gold">{pct}%</span>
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

      {/* Instant Razorpay Checkout Status Modal */}
      {paymentModal?.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]">
          <div className="relative w-full max-w-md rounded-3xl border border-gold/25 bg-white p-6 text-center shadow-2xl">
            <button
              onClick={() => setPaymentModal(null)}
              aria-label="Close"
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-obsidian text-sm font-bold text-muted hover:text-ivory"
            >
              ×
            </button>
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-elevated text-gold">
              <CreditCard className="h-7 w-7" />
            </div>
            <h3 className="mt-3 text-lg font-bold text-ivory">{paymentModal.planName}</h3>
            <div className="mt-1 text-2xl font-bold text-gold">{paymentModal.amountLabel}</div>
            <p className="mt-3 text-xs leading-relaxed text-muted">{paymentModal.message}</p>
            {paymentModal.status === 'mock' && (
              <pre className="mt-3 overflow-x-auto rounded-xl bg-obsidian p-3 text-left text-[11px] text-ivory">
{`RAZORPAY_KEY_ID=rzp_test_or_live_xxx
RAZORPAY_KEY_SECRET=your_secret_here
PUBLIC_WEB_URL=http://localhost:5173`}
              </pre>
            )}
            <button
              onClick={() => setPaymentModal(null)}
              className="mt-5 min-h-[44px] w-full rounded-2xl bg-gold text-sm font-semibold text-white hover:bg-gold-dark"
            >
              {paymentModal.loading ? 'Please wait...' : 'Close'}
            </button>
          </div>
        </div>
      )}

      {/* Calm, Honest Upgrade Modal (shown when free questions end or user clicks View Plans) */}
      {showUpgradeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]">
          <div className="relative w-full max-w-md rounded-3xl border border-gold/25 bg-white p-6 text-center shadow-2xl">
            <button
              onClick={() => setShowUpgradeModal(false)}
              aria-label="Close"
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-obsidian text-sm font-bold text-muted hover:text-ivory"
            >
              ×
            </button>

            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#C62828] to-[#9E1F1F] text-white shadow-md">
              <Sparkles className="h-8 w-8" />
            </div>

            <h2 className="mt-4 text-2xl font-bold text-gold">Upgrade for 1-to-1 AI Voice</h2>
            <p className="mt-1 text-sm font-medium text-ivory">Text Chat Is Free — Pay Only for Voice Calling</p>
            <p className="mt-1 text-xs text-muted">
              Speak naturally in Hindi, English, Tamil, Telugu, Marathi, Gujarati, Bengali &amp; more with our 1-to-1 AI Voice guides.
            </p>

            <div className="mt-5 grid gap-2.5 text-left sm:grid-cols-2">
              <div className="rounded-2xl border border-gold/20 bg-obsidian p-3.5">
                <div className="text-[11px] font-semibold text-gold">Starter Voice Plan</div>
                <div className="mt-1 text-lg font-bold text-ivory">
                  {currency === 'INR' ? '₹199/mo' : '$4.99/mo'}
                </div>
                <div className="mt-0.5 text-[11px] text-muted">1-to-1 AI Voice · 3 family profiles</div>
              </div>
              <div className="rounded-2xl border border-gold bg-elevated p-3.5">
                <div className="text-[11px] font-semibold text-gold">Pro Voice Plan · Popular</div>
                <div className="mt-1 text-lg font-bold text-ivory">
                  {currency === 'INR' ? '₹699/mo' : '$19.99/mo'}
                </div>
                <div className="mt-0.5 text-[11px] text-muted">Extended AI Voice · 25 family profiles</div>
              </div>
            </div>

            <button
              onClick={() => {
                setShowUpgradeModal(false);
                setTab('pricing');
              }}
              className="mt-5 min-h-[46px] w-full rounded-2xl bg-gold text-sm font-semibold text-white shadow-sm hover:bg-gold-dark"
            >
              View Plans &amp; Continue →
            </button>
            <button
              onClick={() => {
                setShowUpgradeModal(false);
                setTab('scholars');
              }}
              className="mt-2.5 w-full text-xs font-semibold text-gold hover:underline"
            >
              Or Talk to a Premium Human Astrologer →
            </button>
            <p className="mt-3 text-[10px] text-muted">
              Transparent pricing · Cancel anytime
            </p>
          </div>
        </div>
      )}

      {/* Subtle Floating Support Help Button (links to Account → Support) */}
      {tab !== 'account' && tab !== 'auth' && (
        <button
          onClick={() => {
            setTab('account');
            notify('Open Support below to message our team anytime.');
          }}
          aria-label="Need Help? Open Support"
          title="Need help? Open Support"
          className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] right-3 z-30 flex h-12 w-12 items-center justify-center rounded-full bg-gold text-white shadow-lg transition hover:scale-105 hover:bg-gold-dark print:hidden sm:bottom-20 sm:right-4"
        >
          <MessageSquare className="h-5 w-5" />
        </button>
      )}

      {/* Bottom Safe-Area Navigation (scroll-safe on narrow 360px phones) */}
      <nav className="fixed bottom-0 left-0 right-0 z-20 border-t border-gold/20 bg-obsidian/95 pb-[max(0.25rem,env(safe-area-inset-bottom))] backdrop-blur print:hidden">
        <div className="no-scrollbar mx-auto flex max-w-6xl items-center justify-start gap-0.5 overflow-x-auto px-1.5 py-1.5 text-[11px] sm:justify-around sm:px-2 sm:py-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setTab(item.id);
                  if (item.id === 'admin') loadAdminPanel();
                  if (item.id === 'vault' && userId) loadVault();
                }}
                className={`relative flex min-h-[46px] min-w-[54px] shrink-0 flex-col items-center justify-center gap-0.5 rounded-xl px-2 transition sm:min-w-[68px] ${
                  active ? 'bg-elevated font-semibold text-gold' : 'text-muted hover:text-ivory'
                }`}
              >
                {active && <span className="absolute top-0 h-0.5 w-6 rounded-full bg-gold" />}
                <Icon className="h-4 w-4" />
                <span className="whitespace-nowrap">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
