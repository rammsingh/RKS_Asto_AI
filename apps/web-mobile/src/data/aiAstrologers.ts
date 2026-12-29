export interface AiAstrologerPersona {
  slug: string;
  name: string;
  initials: string;
  discipline: string;
  specialty: string;
  langs: string;
  langList: string[];
  desc: string;
  prompts: string[];
  accent: string;
}

export const AI_DISCIPLINES = [
  'All',
  'Vedic',
  'Love & Relationships',
  'KP System',
  'Lal Kitab',
  'Numerology',
  'Tarot',
  'Marriage Matching',
  'Vastu',
  'Reiki & Calm',
  'Feng Shui',
  'Horary',
  'Nadi Astrology',
  'Career & Study',
  'Mindfulness',
  'Panchang',
  'Prashna',
];

export const AI_LANGUAGES = [
  'All',
  'English',
  'Hindi',
  'Hinglish',
  'Gujarati',
  'Marathi',
  'Tamil',
  'Telugu',
  'Bengali',
  'Kannada',
  'Malayalam',
  'Punjabi',
  'Odia',
  'Urdu',
];

/**
 * Curated roster of 12 specialized AI Astrologers & Clarity Companions.
 * Zero fabricated ratings, follower counts, or medical/financial claims.
 */
export const AI_ASTROLOGERS: AiAstrologerPersona[] = [
  {
    slug: 'vedic-guru-aarav',
    name: 'Acharya Devrat',
    initials: 'AD',
    discipline: 'Vedic',
    specialty: 'Birth Chart, Dasha & Life Path',
    langs: 'English · Hindi · Hinglish + 14 more',
    langList: ['English', 'Hindi', 'Hinglish', 'Gujarati', 'Marathi', 'Tamil', 'Telugu', 'Bengali'],
    desc: 'Structured Vedic birth chart insights for clarity on strengths, timing cycles, and calm direction.',
    prompts: ['Explain my career strengths calmly', 'What should I focus on this week?'],
    accent: 'from-[#C62828] to-[#9E1F1F]',
  },
  {
    slug: 'career-guide-dev',
    name: 'Rajeev Kapoor',
    initials: 'RK',
    discipline: 'Career & Study',
    specialty: 'Career, Leadership & Growth',
    langs: 'English · Hindi · Tamil · Telugu',
    langList: ['English', 'Hindi', 'Tamil', 'Telugu', 'Kannada'],
    desc: 'Practical decision frameworks for job transitions, workplace balance, interviews, and long-term goals.',
    prompts: ['Help me prepare for a career move', 'How can I stay focused under pressure?'],
    accent: 'from-[#D97706] to-[#B45309]',
  },
  {
    slug: 'positive-saathi',
    name: 'Guide Pragya',
    initials: 'GP',
    discipline: 'Mindfulness',
    specialty: 'Positive Mindset & Everyday Calm',
    langs: 'English · Hindi · Hinglish · Marathi',
    langList: ['English', 'Hindi', 'Hinglish', 'Marathi', 'Punjabi'],
    desc: 'Warm, grounding companion for daily stress, confidence building, and peaceful evening routines.',
    prompts: ['Give me a 2-minute calm reset', 'Help me reframe a stressful day'],
    accent: 'from-[#0F766E] to-[#115E59]',
  },
  {
    slug: 'vastu-meera',
    name: 'Meera Kulkarni',
    initials: 'MK',
    discipline: 'Vastu',
    specialty: 'Vastu & Home Harmony',
    langs: 'English · Hindi · Gujarati · Bengali',
    langList: ['English', 'Hindi', 'Gujarati', 'Bengali', 'Marathi'],
    desc: 'Simple, practical suggestions for peaceful living spaces, study desks, lighting, and balanced rooms.',
    prompts: ['Simple tips for a calmer workspace', 'Best direction ideas for a study desk?'],
    accent: 'from-[#9E1F1F] to-[#7F1D1D]',
  },
  {
    slug: 'kp-vivek',
    name: 'Acharya Vivek Shastri',
    initials: 'VS',
    discipline: 'KP System',
    specialty: 'KP Astrology & Event Timing',
    langs: 'English · Hindi · Tamil · Malayalam',
    langList: ['English', 'Hindi', 'Tamil', 'Malayalam', 'Kannada'],
    desc: 'Calm, analytical KP-style guidance explaining house significators and thoughtful planning windows.',
    prompts: ['How does KP look at career planning?', 'Explain my upcoming timing themes'],
    accent: 'from-[#B45309] to-[#92400E]',
  },
  {
    slug: 'lalkitab-raghav',
    name: 'Pt. Raghuram Mishra',
    initials: 'RM',
    discipline: 'Lal Kitab',
    specialty: 'Lal Kitab & Simple Upay',
    langs: 'Hindi · Punjabi · English · Hinglish',
    langList: ['Hindi', 'Punjabi', 'English', 'Hinglish', 'Urdu'],
    desc: 'Zero-fear, practical Lal Kitab habits centered on kindness, service, gratitude, and simple routines.',
    prompts: ['Share simple zero-cost Upay for peace', 'Daily habits for steady focus?'],
    accent: 'from-[#DC2626] to-[#B91C1C]',
  },
  {
    slug: 'numerology-nandini',
    name: 'Nandini Rao',
    initials: 'NR',
    discipline: 'Numerology',
    specialty: 'Life Path & Name Numbers',
    langs: 'English · Hindi · Gujarati · Marathi',
    langList: ['English', 'Hindi', 'Gujarati', 'Marathi', 'Bengali'],
    desc: 'Explore Life Path numbers, personal year themes, and balanced daily habits through numerology.',
    prompts: ['What does my Life Path number mean?', 'Share my personal theme for 2027'],
    accent: 'from-[#D97706] to-[#C2410C]',
  },
  {
    slug: 'tarot-tara',
    name: 'Tara Sengupta',
    initials: 'TS',
    discipline: 'Tarot',
    specialty: 'Tarot Reflection & Perspective',
    langs: 'English · Hindi · Hinglish · Bengali',
    langList: ['English', 'Hindi', 'Hinglish', 'Bengali', 'Odia'],
    desc: 'Thoughtful symbolic prompts using Tarot archetypes to pause, reflect, and see choices clearly.',
    prompts: ['Give me a 1-card daily reflection', 'Help me weigh two life options calmly'],
    accent: 'from-[#7C2D12] to-[#9A3412]',
  },
  {
    slug: 'family-kavya',
    name: 'Kavya Joshi',
    initials: 'KJ',
    discipline: 'Marriage Matching',
    specialty: 'Marriage & Family Harmony',
    langs: 'Hindi · English · Marathi · Gujarati',
    langList: ['Hindi', 'English', 'Marathi', 'Gujarati', 'Telugu'],
    desc: 'Constructive communication tips and Moon-sign harmony reflections for couples and families.',
    prompts: ['How to improve family communication?', 'Check Moon-sign harmony tips'],
    accent: 'from-[#BE123C] to-[#9F1239]',
  },
  {
    slug: 'panchang-somesh',
    name: 'Acharya Somesh',
    initials: 'AS',
    discipline: 'Panchang',
    specialty: 'Panchang, Vrat & 2027 Festivals',
    langs: 'Hindi · English · Odia · Bengali',
    langList: ['Hindi', 'English', 'Odia', 'Bengali', 'Marathi'],
    desc: 'Simple explanations of daily Tithi, Nakshatra, Rahu Kaal, Ekadashi fasts, and Indian festivals.',
    prompts: ['Explain today’s Panchang simply', 'Meaning of the next Ekadashi in 2027?'],
    accent: 'from-[#CA8A04] to-[#A16207]',
  },
  {
    slug: 'student-rohan',
    name: 'Rohan Iyer',
    initials: 'RI',
    discipline: 'Career & Study',
    specialty: 'Student Focus & Exam Clarity',
    langs: 'English · Hindi · Hinglish · Telugu',
    langList: ['English', 'Hindi', 'Hinglish', 'Telugu', 'Tamil'],
    desc: 'Encouraging study routines, concentration habits, and calm mindset tips for exams and projects.',
    prompts: ['Give me a calm study schedule tip', 'How to handle exam nervousness?'],
    accent: 'from-[#0369A1] to-[#075985]',
  },
  {
    slug: 'prashna-ananya',
    name: 'Ananya Deshmukh',
    initials: 'AD',
    discipline: 'Prashna',
    specialty: 'Prashna & Everyday Decisions',
    langs: 'English · Hindi · Kannada · Malayalam',
    langList: ['English', 'Hindi', 'Kannada', 'Malayalam', 'Urdu'],
    desc: 'Calm step-by-step reflection when you have one immediate question and want structured clarity.',
    prompts: ['Help me think through one decision', 'What small step helps today?'],
    accent: 'from-[#9333EA] to-[#7E22CE]',
  },
  {
    slug: 'love-guru-aaruhi',
    name: 'Aaruhi Verma',
    initials: 'AV',
    discipline: 'Love & Relationships',
    specialty: 'Healthy Relationships & Compatibility',
    langs: 'English · Hindi · Hinglish · Punjabi',
    langList: ['English', 'Hindi', 'Hinglish', 'Punjabi', 'Marathi', 'Gujarati'],
    desc: 'Warm, respectful guidance for healthy communication, mutual understanding, and Moon-sign compatibility (zero explicit/romantic roleplay).',
    prompts: ['How can we communicate better?', 'Tips for building deeper trust calmly'],
    accent: 'from-[#E11D48] to-[#BE123C]',
  },
  {
    slug: 'reiki-shanti',
    name: 'Guide Shanti',
    initials: 'GS',
    discipline: 'Reiki & Calm',
    specialty: 'Reiki-Style Relaxation & Grounding',
    langs: 'English · Hindi · Marathi · Tamil',
    langList: ['English', 'Hindi', 'Marathi', 'Tamil', 'Telugu'],
    desc: 'Peaceful breathing cues and gentle mindfulness habits for everyday relaxation (non-medical wellness reflection).',
    prompts: ['Guide a calm breathing reset', 'Simple evening wind-down habit?'],
    accent: 'from-[#0D9488] to-[#0F766E]',
  },
  {
    slug: 'fengshui-lin',
    name: 'Maya Lin',
    initials: 'ML',
    discipline: 'Feng Shui',
    specialty: 'Feng Shui & Clutter-Free Spaces',
    langs: 'English · Hindi · Hinglish',
    langList: ['English', 'Hindi', 'Hinglish', 'Gujarati'],
    desc: 'Practical home layout, natural light, and decluttering ideas inspired by classical Feng Shui harmony.',
    prompts: ['Easy Feng Shui tips for a small desk', 'How to refresh a cluttered entryway?'],
    accent: 'from-[#059669] to-[#047857]',
  },
  {
    slug: 'horary-vikram',
    name: 'Vikramaditya Nair',
    initials: 'VN',
    discipline: 'Horary',
    specialty: 'Horary (Prashna) Timing Clarity',
    langs: 'English · Hindi · Tamil · Kannada',
    langList: ['English', 'Hindi', 'Tamil', 'Kannada', 'Malayalam'],
    desc: 'Structured Horary-style perspective to clarify one focused question and organize practical next steps.',
    prompts: ['Frame my immediate question clearly', 'What factors should I weigh first?'],
    accent: 'from-[#B45309] to-[#92400E]',
  },
  {
    slug: 'nadi-siddharth',
    name: 'Dr. Siddharth Subramanian',
    initials: 'SS',
    discipline: 'Nadi Astrology',
    specialty: 'Nadi Life Themes & Karma Reflection',
    langs: 'Tamil · English · Hindi · Telugu',
    langList: ['Tamil', 'English', 'Hindi', 'Telugu', 'Kannada'],
    desc: 'Respectful overview of traditional Nadi astrology themes focused on personal growth, duty, and gratitude.',
    prompts: ['Introduce Nadi astrology themes simply', 'Share a calm life-purpose reflection'],
    accent: 'from-[#9A3412] to-[#7C2D12]',
  },
];

// Deterministic expansion to EXACT 200 specialized AI Astrologers:
// 75% Female = 150 Female (9 flagship + 141 generated) + 50 Male (8 flagship + 42 generated) = 200
const MALE_PREFIXES = ['', 'Acharya ', 'Pt. ', 'Guide ', 'Dr. '];
const FEMALE_PREFIXES = ['', 'Guide ', 'Dr. ', 'Acharya '];

const MALE_FIRST = [
  'Aarav', 'Aditya', 'Ajay', 'Akash', 'Alok', 'Amit', 'Anil', 'Ankur', 'Arjun', 'Ashok',
  'Atul', 'Bhaskar', 'Deepak', 'Devendra', 'Dinesh', 'Gaurav', 'Girish', 'Harish', 'Hemant', 'Jagdish',
  'Kailash', 'Kishore', 'Mahesh', 'Manish', 'Manoj', 'Mohit', 'Mukesh', 'Narendra', 'Naresh', 'Nikhil',
  'Nitin', 'Pankaj', 'Prakash', 'Praveen', 'Rajesh', 'Ramesh', 'Ravi', 'Rohit', 'Sachin', 'Sandeep',
  'Sanjay', 'Santosh', 'Satish', 'Saurabh', 'Shankar', 'Shivam', 'Subhash', 'Sunil', 'Suresh', 'Umesh',
];

const FEMALE_FIRST = [
  'Aditi', 'Anjali', 'Archana', 'Bhavna', 'Deepika', 'Divya', 'Ekta', 'Gargi', 'Geeta', 'Hema',
  'Indira', 'Jaya', 'Jyoti', 'Kamala', 'Kanchan', 'Komal', 'Lakshmi', 'Lata', 'Madhu', 'Mala',
  'Mamta', 'Meenakshi', 'Neha', 'Nisha', 'Padma', 'Pallavi', 'Pooja', 'Prabha', 'Preeti', 'Priya',
  'Radha', 'Ragini', 'Rashmi', 'Rekha', 'Renu', 'Richa', 'Ritu', 'Sadhna', 'Sarita', 'Seema',
  'Shalini', 'Shikha', 'Shobha', 'Sneha', 'Sonia', 'Sudha', 'Suman', 'Sunita', 'Swati', 'Vandana',
  'Aishwarya', 'Aparna', 'Chitra', 'Damini', 'Garima', 'Ishita', 'Kirti', 'Kritika', 'Madhuri', 'Nandita',
  'Neelam', 'Nikita', 'Parvati', 'Shruti', 'Smriti', 'Tanvi', 'Aarti', 'Asha', 'Bina', 'Charu',
  'Chhaya', 'Deeksha', 'Gauri', 'Gayatri', 'Harshita', 'Heena', 'Hemlata', 'Isha', 'Juhi', 'Kajal',
  'Kalpana', 'Karuna', 'Kavita', 'Khushi', 'Kiran', 'Krupa', 'Leela', 'Lipika', 'Manisha', 'Manju',
  'Megha', 'Minal', 'Mona', 'Monika', 'Mridula', 'Namrata', 'Neeru', 'Neetu', 'Nidhi', 'Nirmala',
  'Nupur', 'Payal', 'Poonam', 'Pragati', 'Pratibha', 'Prerna', 'Purnima', 'Rachna', 'Rajni', 'Rakhi',
  'Rama', 'Ranjana', 'Reema', 'Reena', 'Roshni', 'Ruchi', 'Rupali', 'Sangeeta', 'Sanjana', 'Sapna',
  'Savita', 'Sejal', 'Sharda', 'Sheetal', 'Shilpa', 'Shweta', 'Smita', 'Sonali', 'Srishti', 'Sujata',
  'Sulekha', 'Supriya', 'Sushma', 'Tanu', 'Trisha', 'Urmila', 'Usha', 'Vaishali', 'Varsha', 'Veena',
  'Vibha',
];

const EXTRA_LAST = [
  'Sharma', 'Verma', 'Shastri', 'Joshi', 'Kulkarni', 'Iyer', 'Nair', 'Rao', 'Patel', 'Desai',
  'Mishra', 'Tiwari', 'Dubey', 'Pandey', 'Tripathi', 'Chaturvedi', 'Bhatt', 'Trivedi', 'Deshmukh', 'Sawant',
  'Banerjee', 'Chatterjee', 'Mukherjee', 'Sen', 'Bose', 'Menon', 'Pillai', 'Reddy', 'Naidu', 'Choudhary',
  'Gupta', 'Agarwal', 'Mehta', 'Kapoor', 'Malhotra', 'Bhatia', 'Saxena', 'Srivastava', 'Upadhyay', 'Dwivedi',
];

const DISCIPLINE_POOL = AI_DISCIPLINES.filter((d) => d !== 'All');
const LANG_SETS = [
  ['English', 'Hindi', 'Hinglish'],
  ['Hindi', 'English', 'Gujarati'],
  ['Hindi', 'English', 'Marathi'],
  ['English', 'Tamil', 'Hindi'],
  ['English', 'Telugu', 'Hindi'],
  ['Hindi', 'Bengali', 'English'],
  ['English', 'Kannada', 'Hindi'],
  ['English', 'Malayalam', 'Hindi'],
  ['Hindi', 'Punjabi', 'English'],
  ['Hindi', 'Odia', 'English'],
  ['Hindi', 'Urdu', 'English'],
];
const SPECIALTY_BY_DISC: Record<string, string> = {
  'Vedic': 'Vedic Chart, Dasha & Life Timing',
  'Love & Relationships': 'Healthy Relationships & Compatibility',
  'KP System': 'KP Cusps, Sub-Lords & Timing',
  'Lal Kitab': 'Lal Kitab & Practical Zero-Cost Upay',
  'Numerology': 'Lo Shu Grid & Life Path Numbers',
  'Tarot': 'Tarot Archetype Reflection & Clarity',
  'Marriage Matching': '36-Guna Harmony & Communication',
  'Vastu': 'Vastu, Lighting & Home Harmony',
  'Reiki & Calm': 'Peaceful Breathing & Grounding Habits',
  'Feng Shui': 'Feng Shui & Clutter-Free Spaces',
  'Horary': 'Horary (Prashna) Focused Clarity',
  'Nadi Astrology': 'Nadi Life Themes & Gratitude',
  'Career & Study': 'Career Growth, Exams & Decisions',
  'Mindfulness': 'Positive Mindset & Everyday Calm',
  'Panchang': 'Tithi, Nakshatra, Vrat & 2027 Calendar',
  'Prashna': 'Immediate Question & Step-by-Step Guide',
};
const ACCENT_POOL = [
  'from-[#C62828] to-[#9E1F1F]',
  'from-[#D97706] to-[#B45309]',
  'from-[#9E1F1F] to-[#7F1D1D]',
  'from-[#B45309] to-[#92400E]',
  'from-[#0F766E] to-[#115E59]',
  'from-[#BE123C] to-[#9F1239]',
  'from-[#C2410C] to-[#9A3412]',
  'from-[#A16207] to-[#854D0E]',
];

const BASE_COUNT = AI_ASTROLOGERS.length; // 17 flagship (9 female + 8 male)
const FEMALE_TO_ADD = 141;                // 9 + 141 = 150 female (exact 75% of 200!)
const MALE_TO_ADD = 42;                   // 8 + 42  = 50 male (exact 25% of 200!)

for (let i = 0; i < FEMALE_TO_ADD + MALE_TO_ADD; i++) {
  const isFemale = i < FEMALE_TO_ADD;
  const localIdx = isFemale ? i : i - FEMALE_TO_ADD;
  const first = isFemale
    ? FEMALE_FIRST[localIdx % FEMALE_FIRST.length]
    : MALE_FIRST[localIdx % MALE_FIRST.length];
  const last = EXTRA_LAST[(i * 7 + Math.floor(i / 5)) % EXTRA_LAST.length];
  const prefix = isFemale
    ? FEMALE_PREFIXES[localIdx % FEMALE_PREFIXES.length]
    : MALE_PREFIXES[(localIdx * 3) % MALE_PREFIXES.length];
  const name = `${prefix}${first} ${last}`.trim();
  const discipline = DISCIPLINE_POOL[i % DISCIPLINE_POOL.length];
  const langList = LANG_SETS[i % LANG_SETS.length];
  const slug = `ai-expert-${String(i + BASE_COUNT + 1).padStart(3, '0')}`;
  const initials = `${first[0]}${last[0]}`.toUpperCase();

  AI_ASTROLOGERS.push({
    slug,
    name,
    initials,
    discipline,
    specialty: SPECIALTY_BY_DISC[discipline] ?? 'Calm Guidance & Everyday Clarity',
    langs: langList.join(' · '),
    langList,
    desc: `Thoughtful ${discipline} perspective for calm reflection, practical planning, and everyday clarity in ${langList[0]} & ${langList[1]}.`,
    prompts: [
      `Share calm ${discipline} reflection for my week`,
      `Help me plan one clear priority today`,
    ],
    accent: ACCENT_POOL[i % ACCENT_POOL.length],
  });
}
