export interface Rashifal2027Item {
  id: string;
  en: string;
  hi: string;
  theme: string;
  overview: string;
  career: string;
  family: string;
  mindset: string;
}

export const RASHIFAL_2027: Rashifal2027Item[] = [
  { id: 'aries', en: 'Aries', hi: 'मेष', theme: 'Steady Growth & Clear Priorities', overview: '2027 favors focused, step-by-step effort over rushing. Choosing two meaningful goals builds strong momentum by mid-year.', career: 'Skill upgrades and calm leadership bring steady recognition.', family: 'Patient listening strengthens warmth across generations.', mindset: 'Regular morning movement keeps energy grounded.' },
  { id: 'taurus', en: 'Taurus', hi: 'वृषभ', theme: 'Stability & Thoughtful Expansion', overview: 'A year for consolidating foundations, refining routines, and investing time in lasting learning and relationships.', career: 'Consistent reliability opens dependable new responsibilities.', family: 'Home comfort and shared traditions feel deeply fulfilling.', mindset: 'Balance practical planning with light creative hobbies.' },
  { id: 'gemini', en: 'Gemini', hi: 'मिथुन', theme: 'Communication & Fresh Connections', overview: 'Ideas flow easily in 2027. Writing, teaching, and collaborative projects thrive when paired with clean scheduling.', career: 'Networking and clear documentation spark helpful opportunities.', family: 'Short trips and candid talks keep bonds lively.', mindset: 'Digital quiet hours restore sharp focus.' },
  { id: 'cancer', en: 'Cancer', hi: 'कर्क', theme: 'Inner Calm & Family Harmony', overview: '2027 encourages nurturing your emotional rhythm while stepping gently into new responsibilities.', career: 'Supportive teamwork and mentoring highlight your strengths.', family: 'Celebrations and mutual care anchor the year.', mindset: 'Protect restful evenings and simple journaling.' },
  { id: 'leo', en: 'Leo', hi: 'सिंह', theme: 'Warm Leadership & Creative Purpose', overview: 'Confidence deepens through humility this year. Projects that uplift others bring the most lasting satisfaction.', career: 'Organizing teams and sharing credit amplify results.', family: 'Open gratitude eases small misunderstandings quickly.', mindset: 'Make space for playful joy alongside duty.' },
  { id: 'virgo', en: 'Virgo', hi: 'कन्या', theme: 'Order, Craft & Well-Being', overview: 'Refining daily systems pays off across 2027. Progress accelerates when you release perfectionism on minor details.', career: 'Structured planning and quality focus stand out.', family: 'Kind flexibility brings greater ease at home.', mindset: 'Consistent sleep and nature walks boost clarity.' },
  { id: 'libra', en: 'Libra', hi: 'तुला', theme: 'Balance & Meaningful Partnerships', overview: '2027 rewards fair agreements, calm boundaries, and honoring both personal rest and shared commitments.', career: 'Collaborative roles and mediation strengths shine.', family: 'Harmonious communication supports smooth decisions.', mindset: 'Art, music, or quiet reflection recharge you.' },
  { id: 'scorpio', en: 'Scorpio', hi: 'वृश्चिक', theme: 'Focus, Insight & Renewal', overview: 'A transformative year for letting go of old clutter and committing deeply to purposeful study or craft.', career: 'Research, strategy, and problem-solving yield solid wins.', family: 'Honest, gentle openness builds deep trust.', mindset: 'Breathing practices ease mental intensity.' },
  { id: 'sagittarius', en: 'Sagittarius', hi: 'धनु', theme: 'Learning, Horizons & Optimism', overview: '2027 widens your perspective through study, travel, and mentoring. Ground big visions in simple monthly steps.', career: 'Teaching, advisory, and growth initiatives flourish.', family: 'Shared adventures create joyful memories.', mindset: 'Curiosity paired with steady routine keeps joy high.' },
  { id: 'capricorn', en: 'Capricorn', hi: 'मकर', theme: 'Resilience & Lasting Milestones', overview: 'Disciplined effort bears fruit in 2027. Remember to pause and appreciate how far you have already come.', career: 'Long-term projects reach dependable milestones.', family: 'Unplugged evenings strengthen close bonds.', mindset: 'Gentle rest prevents unnecessary fatigue.' },
  { id: 'aquarius', en: 'Aquarius', hi: 'कुंभ', theme: 'Innovation & Community Spirit', overview: 'Original ideas gain traction when translated into practical, easy-to-share steps throughout 2027.', career: 'Tech, design, and community efforts prosper.', family: 'Respecting everyone’s pace deepens harmony.', mindset: 'Stay connected with uplifting peers and mentors.' },
  { id: 'pisces', en: 'Pisces', hi: 'मीन', theme: 'Clarity, Compassion & Rhythm', overview: '2027 blends imagination with grounded structure, helping you turn quiet inspiration into tangible progress.', career: 'Creative, counseling, and thoughtful work flourishes.', family: 'Warm empathy makes home feel like a sanctuary.', mindset: 'Morning stillness sets a peaceful tone all day.' },
];

export interface LalKitabRemedy {
  id: string;
  planet: string;
  hindi: string;
  focus: string;
  simplePractice: string;
  everydayTip: string;
}

export const LAL_KITAB_REMEDIES: LalKitabRemedy[] = [
  { id: 'sun', planet: 'Sun (Surya)', hindi: 'सूर्य', focus: 'Confidence, Clarity & Vitality', simplePractice: 'Offer morning water (Arghya) to the rising sun and speak respectfully with elders and fathers.', everydayTip: 'Keep your workspace bright, clean, and well-ventilated.' },
  { id: 'moon', planet: 'Moon (Chandra)', hindi: 'चंद्र', focus: 'Calm Mind & Emotional Balance', simplePractice: 'Drink water calmly from a clean glass or silver vessel and show kindness to your mother or maternal elders.', everydayTip: 'Avoid unnecessary late-night screen scrolling before sleep.' },
  { id: 'mars', planet: 'Mars (Mangal)', hindi: 'मंगल', focus: 'Courage, Patience & Healthy Energy', simplePractice: 'Channel restless energy into steady exercise and share warm, sweet hospitality with siblings and friends.', everydayTip: 'Pause for 3 deep breaths before replying in heated moments.' },
  { id: 'mercury', planet: 'Mercury (Budh)', hindi: 'बुध', focus: 'Communication, Learning & Focus', simplePractice: 'Care for a green plant, donate a book or stationery to a student, and keep promises crisp and honest.', everydayTip: 'Write down top 3 priorities every morning on paper.' },
  { id: 'jupiter', planet: 'Jupiter (Guru)', hindi: 'बृहस्पति', focus: 'Wisdom, Gratitude & Growth', simplePractice: 'Honor teachers and mentors, spend quiet time reading uplifting wisdom, and practice humble charity.', everydayTip: 'Begin each week by noting one lesson you are grateful for.' },
  { id: 'venus', planet: 'Venus (Shukra)', hindi: 'शुक्र', focus: 'Harmony, Grace & Relationships', simplePractice: 'Keep your home neat and welcoming, appreciate beauty in simple things, and treat partners with gentle respect.', everydayTip: 'Declutter one drawer or shelf every weekend.' },
  { id: 'saturn', planet: 'Saturn (Shani)', hindi: 'शनि', focus: 'Discipline, Service & Patience', simplePractice: 'Help workers, elders, or those in need quietly without seeking praise, and stay punctual with small commitments.', everydayTip: 'Consistency beats intensity — take small steady steps daily.' },
  { id: 'rahu', planet: 'Rahu', hindi: 'राहु', focus: 'Grounded Thinking & Mental Simplicity', simplePractice: 'Reduce information overload, keep kitchen and dining spaces tidy, and share meals calmly without distractions.', everydayTip: 'Cross-check facts patiently before reacting to rumors.' },
  { id: 'ketu', planet: 'Ketu', hindi: 'केतु', focus: 'Peace, Detachment & Inner Stillness', simplePractice: 'Feed stray dogs or birds kindly, spend a few minutes in silent meditation, and release past regrets gently.', everydayTip: 'Practice 5 minutes of quiet breathing every evening.' },
];

export interface GocharTransit {
  planet: string;
  hindi: string;
  signTheme: string;
  periodLabel: string;
  guidance: string;
}

export const GOCHAR_TRANSITS_2027: GocharTransit[] = [
  { planet: 'Jupiter (Guru)', hindi: 'बृहस्पति गोचर', signTheme: 'Learning, Growth & Wisdom', periodLabel: '2027 Slow Transit', guidance: 'Supports education, mentoring, gratitude, and steady expansion of positive habits.' },
  { planet: 'Saturn (Shani)', hindi: 'शनि गोचर', signTheme: 'Discipline & Long-Term Foundations', periodLabel: '2027 Slow Transit', guidance: 'Rewards patience, punctuality, consistent service, and realistic planning.' },
  { planet: 'Rahu & Ketu', hindi: 'राहु-केतु गोचर', signTheme: 'Focus vs. Simplicity', periodLabel: '18-Month Axis', guidance: 'Encourages balancing modern ambition with quiet inner stillness and clear priorities.' },
  { planet: 'Sun (Surya)', hindi: 'सूर्य संक्रांति', signTheme: 'Monthly Vitality Cycle', periodLabel: 'Changes ~14–17 Monthly', guidance: 'Fresh monthly intentions around clarity, leadership, and healthy morning routines.' },
  { planet: 'Moon (Chandra)', hindi: 'चंद्र गोचर', signTheme: 'Emotional Rhythm', periodLabel: 'Every ~2.25 Days', guidance: 'Gentle ebb and flow reminding us to balance work with rest and kindness.' },
  { planet: 'Mercury (Budh)', hindi: 'बुध गोचर', signTheme: 'Communication & Planning', periodLabel: 'Changes ~Monthly', guidance: 'Great reminder to pause, review messages calmly, and organize tasks clearly.' },
];

export interface RashiProfile {
  id: string;
  en: string;
  hi: string;
  element: string;
  ruler: string;
  strengths: string;
  balanceTip: string;
}

export const RASHI_PROFILES: RashiProfile[] = [
  { id: 'aries', en: 'Aries', hi: 'मेष', element: 'Fire', ruler: 'Mars', strengths: 'Courageous, energetic, decisive', balanceTip: 'Slow down briefly before big decisions.' },
  { id: 'taurus', en: 'Taurus', hi: 'वृषभ', element: 'Earth', ruler: 'Venus', strengths: 'Steady, patient, dependable', balanceTip: 'Welcome small changes with curiosity.' },
  { id: 'gemini', en: 'Gemini', hi: 'मिथुन', element: 'Air', ruler: 'Mercury', strengths: 'Curious, expressive, adaptable', balanceTip: 'Focus on finishing one task before starting the next.' },
  { id: 'cancer', en: 'Cancer', hi: 'कर्क', element: 'Water', ruler: 'Moon', strengths: 'Caring, intuitive, loyal', balanceTip: 'Protect calm personal time alongside helping others.' },
  { id: 'leo', en: 'Leo', hi: 'सिंह', element: 'Fire', ruler: 'Sun', strengths: 'Warm, confident, generous', balanceTip: 'Share the spotlight to build even stronger teams.' },
  { id: 'virgo', en: 'Virgo', hi: 'कन्या', element: 'Earth', ruler: 'Mercury', strengths: 'Thoughtful, organized, helpful', balanceTip: 'Let go of perfectionism on small details.' },
  { id: 'libra', en: 'Libra', hi: 'तुला', element: 'Air', ruler: 'Venus', strengths: 'Balanced, diplomatic, artistic', balanceTip: 'Make clear, gentle choices without over-delaying.' },
  { id: 'scorpio', en: 'Scorpio', hi: 'वृश्चिक', element: 'Water', ruler: 'Mars', strengths: 'Focused, resilient, insightful', balanceTip: 'Practice open trust and light relaxation.' },
  { id: 'sagittarius', en: 'Sagittarius', hi: 'धनु', element: 'Fire', ruler: 'Jupiter', strengths: 'Optimistic, curious, philosophical', balanceTip: 'Ground big ideas in simple weekly steps.' },
  { id: 'capricorn', en: 'Capricorn', hi: 'मकर', element: 'Earth', ruler: 'Saturn', strengths: 'Disciplined, reliable, ambitious', balanceTip: 'Celebrate small milestones along the journey.' },
  { id: 'aquarius', en: 'Aquarius', hi: 'कुंभ', element: 'Air', ruler: 'Saturn', strengths: 'Original, thoughtful, community-minded', balanceTip: 'Pair innovative vision with warm one-on-one connection.' },
  { id: 'pisces', en: 'Pisces', hi: 'मीन', element: 'Water', ruler: 'Jupiter', strengths: 'Compassionate, creative, reflective', balanceTip: 'Anchor inspiration in a calm daily routine.' },
];
