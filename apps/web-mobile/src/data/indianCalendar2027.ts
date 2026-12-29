export type CalendarCategory = 'festival' | 'vrat' | 'national' | 'lunar';

export interface CalendarEvent2027 {
  month: number; // 0 = Jan .. 11 = Dec
  date: string;  // YYYY-MM-DD
  dayLabel: string; // e.g., "14 Jan (Thu)"
  title: string;
  hindi: string;
  category: CalendarCategory;
  note: string;
}

export const MONTHS_2027 = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

/**
 * Curated 2027 Indian Calendar (Festivals, Vrats, National Days & Major Lunar Dates).
 * Exact tithi start/end times vary slightly by city sunrise; use Panchang for local timings.
 */
export const INDIAN_CALENDAR_2027: CalendarEvent2027[] = [
  // January
  { month: 0, date: '2027-01-01', dayLabel: '1 Jan', title: 'New Year Day', hindi: 'नव वर्ष', category: 'national', note: 'Start the year with calm intentions and gratitude.' },
  { month: 0, date: '2027-01-03', dayLabel: '3 Jan', title: 'Pausha Putrada Ekadashi', hindi: 'पुत्रदा एकादशी', category: 'vrat', note: 'Traditional Ekadashi fast for peace and family well-being.' },
  { month: 0, date: '2027-01-07', dayLabel: '7 Jan', title: 'Pausha Purnima', hindi: 'पौष पूर्णिमा', category: 'lunar', note: 'Full moon day ideal for reflection, charity, and meditation.' },
  { month: 0, date: '2027-01-13', dayLabel: '13 Jan', title: 'Lohri', hindi: 'लोहड़ी', category: 'festival', note: 'Harvest celebration honoring warmth, community, and gratitude.' },
  { month: 0, date: '2027-01-14', dayLabel: '14 Jan', title: 'Makar Sankranti / Pongal', hindi: 'मकर संक्रांति / पोंगल', category: 'festival', note: 'Sun enters Capricorn (Uttarayana); auspicious harvest festival.' },
  { month: 0, date: '2027-01-18', dayLabel: '18 Jan', title: 'Shattila Ekadashi', hindi: 'षटतिला एकादशी', category: 'vrat', note: 'Day of quiet discipline and sesame charity.' },
  { month: 0, date: '2027-01-22', dayLabel: '22 Jan', title: 'Mauni Amavasya', hindi: 'मौनी अमावस्या', category: 'lunar', note: 'Traditional day of silence, prayer, and inner stillness.' },
  { month: 0, date: '2027-01-26', dayLabel: '26 Jan', title: 'Republic Day', hindi: 'गणतंत्र दिवस', category: 'national', note: 'National celebration of India’s Constitution.' },

  // February
  { month: 1, date: '2027-02-02', dayLabel: '2 Feb', title: 'Jaya Ekadashi', hindi: 'जया एकादशी', category: 'vrat', note: 'Observed for mental steadiness and harmony.' },
  { month: 1, date: '2027-02-06', dayLabel: '6 Feb', title: 'Magha Purnima', hindi: 'माघ पूर्णिमा', category: 'lunar', note: 'Full moon of Magha month; time for charity and reflection.' },
  { month: 1, date: '2027-02-11', dayLabel: '11 Feb', title: 'Vasant Panchami', hindi: 'वसंत पंचमी', category: 'festival', note: 'Celebrating learning, arts, wisdom, and the arrival of spring.' },
  { month: 1, date: '2027-02-17', dayLabel: '17 Feb', title: 'Vijaya Ekadashi', hindi: 'विजया एकादशी', category: 'vrat', note: 'Fasting day symbolizing patience and righteous effort.' },
  { month: 1, date: '2027-02-21', dayLabel: '21 Feb', title: 'Magha Amavasya', hindi: 'माघ अमावस्या', category: 'lunar', note: 'Quiet lunar day suited for gratitude toward ancestors.' },

  // March
  { month: 2, date: '2027-03-04', dayLabel: '4 Mar', title: 'Amalaki Ekadashi', hindi: 'आमलकी एकादशी', category: 'vrat', note: 'Traditional fast observed before Holi festivities.' },
  { month: 2, date: '2027-03-06', dayLabel: '6 Mar', title: 'Maha Shivratri', hindi: 'महाशिवरात्रि', category: 'festival', note: 'Night of quiet devotion, fasting, and inner awareness.' },
  { month: 2, date: '2027-03-08', dayLabel: '8 Mar', title: 'Phalguna Purnima', hindi: 'फाल्गुन पूर्णिमा', category: 'lunar', note: 'Full moon marking seasonal transition into spring.' },
  { month: 2, date: '2027-03-19', dayLabel: '19 Mar', title: 'Papamochani Ekadashi', hindi: 'पापमोचिनी एकादशी', category: 'vrat', note: 'Day for forgiveness, light meals, and calm reflection.' },
  { month: 2, date: '2027-03-21', dayLabel: '21 Mar', title: 'Holika Dahan', hindi: 'होलिका दहन', category: 'festival', note: 'Symbolic bonfire celebrating positivity over negativity.' },
  { month: 2, date: '2027-03-22', dayLabel: '22 Mar', title: 'Holi (Rangwali)', hindi: 'होली', category: 'festival', note: 'Festival of colors, joy, warmth, and renewed friendship.' },

  // April
  { month: 3, date: '2027-04-02', dayLabel: '2 Apr', title: 'Kamada Ekadashi', hindi: 'कामदा एकादशी', category: 'vrat', note: 'First Ekadashi of the traditional lunar new year cycle.' },
  { month: 3, date: '2027-04-07', dayLabel: '7 Apr', title: 'Ugadi / Gudi Padwa / Chaitra Navratri', hindi: 'गुड़ी पड़वा / चैत्र नवरात्रि', category: 'festival', note: 'Traditional lunar new year celebrating fresh beginnings.' },
  { month: 3, date: '2027-04-14', dayLabel: '14 Apr', title: 'Baisakhi / Ambedkar Jayanti', hindi: 'बैसाखी / अम्बेडकर जयंती', category: 'festival', note: 'Solar new year & harvest festival across India.' },
  { month: 3, date: '2027-04-15', dayLabel: '15 Apr', title: 'Ram Navami', hindi: 'राम नवमी', category: 'festival', note: 'Celebrating integrity, dharma, and calm leadership.' },
  { month: 3, date: '2027-04-21', dayLabel: '21 Apr', title: 'Hanuman Jayanti / Chaitra Purnima', hindi: 'हनुमान जयंती / चैत्र पूर्णिमा', category: 'lunar', note: 'Full moon honoring courage, humility, and devotion.' },

  // May
  { month: 4, date: '2027-05-02', dayLabel: '2 May', title: 'Varuthini Ekadashi', hindi: 'वरूथिनी एकादशी', category: 'vrat', note: 'Traditional day for charity and gentle self-discipline.' },
  { month: 4, date: '2027-05-09', dayLabel: '9 May', title: 'Akshaya Tritiya', hindi: 'अक्षय तृतीया', category: 'festival', note: 'Auspicious day for charity, learning, and new positive habits.' },
  { month: 4, date: '2027-05-17', dayLabel: '17 May', title: 'Mohini Ekadashi', hindi: 'मोहिनी एकादशी', category: 'vrat', note: 'Ekadashi fast emphasizing clarity of mind and balance.' },
  { month: 4, date: '2027-05-20', dayLabel: '20 May', title: 'Buddha Purnima', hindi: 'बुद्ध पूर्णिमा', category: 'lunar', note: 'Full moon honoring compassion, mindfulness, and peace.' },

  // June
  { month: 5, date: '2027-06-01', dayLabel: '1 Jun', title: 'Apara Ekadashi', hindi: 'अपरा एकादशी', category: 'vrat', note: 'Observed with simple sattvik food and gratitude.' },
  { month: 5, date: '2027-06-15', dayLabel: '15 Jun', title: 'Nirjala Ekadashi', hindi: 'निर्जला एकादशी', category: 'vrat', note: 'Significant summer Ekadashi; prioritize health & hydration as advised.' },
  { month: 5, date: '2027-06-19', dayLabel: '19 Jun', title: 'Jyeshtha Purnima / Vat Purnima', hindi: 'ज्येष्ठ पूर्णिमा / वट पूर्णिमा', category: 'lunar', note: 'Full moon celebrating family harmony and longevity.' },
  { month: 5, date: '2027-06-21', dayLabel: '21 Jun', title: 'International Yoga Day', hindi: 'अंतर्राष्ट्रीय योग दिवस', category: 'national', note: 'Global day celebrating breath, movement, and calm mind.' },

  // July
  { month: 6, date: '2027-07-05', dayLabel: '5 Jul', title: 'Rath Yatra', hindi: 'रथ यात्रा', category: 'festival', note: 'Celebration of devotion, humility, and community unity.' },
  { month: 6, date: '2027-07-14', dayLabel: '14 Jul', title: 'Devshayani Ekadashi', hindi: 'देवशयनी एकादशी', category: 'vrat', note: 'Marks the start of the traditional Chaturmas period of study & stillness.' },
  { month: 6, date: '2027-07-18', dayLabel: '18 Jul', title: 'Guru Purnima', hindi: 'गुरु पूर्णिमा', category: 'lunar', note: 'Day of gratitude for teachers, mentors, and lifelong wisdom.' },
  { month: 6, date: '2027-07-29', dayLabel: '29 Jul', title: 'Kamika Ekadashi', hindi: 'कामिका एकादशी', category: 'vrat', note: 'Shravana month Ekadashi observed with calm reflection.' },

  // August
  { month: 7, date: '2027-08-02', dayLabel: '2 Aug', title: 'Shravana Amavasya', hindi: 'श्रावण अमावस्या', category: 'lunar', note: 'New moon of the monsoon season; gratitude toward nature.' },
  { month: 7, date: '2027-08-13', dayLabel: '13 Aug', title: 'Shravana Putrada Ekadashi', hindi: 'पुत्रदा एकादशी', category: 'vrat', note: 'Monsoon Ekadashi for family harmony.' },
  { month: 7, date: '2027-08-15', dayLabel: '15 Aug', title: 'Independence Day', hindi: 'स्वतंत्रता दिवस', category: 'national', note: 'India’s Independence Day.' },
  { month: 7, date: '2027-08-17', dayLabel: '17 Aug', title: 'Raksha Bandhan', hindi: 'रक्षाबंधन', category: 'festival', note: 'Celebrating the caring bond between siblings and family.' },
  { month: 7, date: '2027-08-25', dayLabel: '25 Aug', title: 'Janmashtami', hindi: 'जन्माष्टमी', category: 'festival', note: 'Celebrating wisdom, joy, and selfless action.' },

  // September
  { month: 8, date: '2027-09-04', dayLabel: '4 Sep', title: 'Ganesh Chaturthi', hindi: 'गणेश चतुर्थी', category: 'festival', note: 'Welcoming clarity, learning, and auspicious beginnings.' },
  { month: 8, date: '2027-09-12', dayLabel: '12 Sep', title: 'Parsva Ekadashi', hindi: 'पार्श्व एकादशी', category: 'vrat', note: 'Observed during Bhadrapada month for balance and charity.' },
  { month: 8, date: '2027-09-15', dayLabel: '15 Sep', title: 'Anant Chaturdashi / Bhadrapada Purnima', hindi: 'अनंत चतुर्दशी', category: 'lunar', note: 'Concludes Ganesh festivities with community prayers.' },
  { month: 8, date: '2027-09-26', dayLabel: '26 Sep', title: 'Indira Ekadashi', hindi: 'इंदिरा एकादशी', category: 'vrat', note: 'Day of remembrance, gratitude, and simplicity.' },

  // October
  { month: 9, date: '2027-10-01', dayLabel: '1 Oct', title: 'Sharad Navratri Begins', hindi: 'शारदीय नवरात्रि आरंभ', category: 'festival', note: 'Nine nights celebrating inner strength, wisdom, and grace.' },
  { month: 9, date: '2027-10-02', dayLabel: '2 Oct', title: 'Gandhi Jayanti', hindi: 'गांधी जयंती', category: 'national', note: 'Honoring truth, non-violence, and simplicity.' },
  { month: 9, date: '2027-10-09', dayLabel: '9 Oct', title: 'Maha Ashtami / Navami', hindi: 'महाअष्टमी / नवमी', category: 'festival', note: 'Sacred culmination of Sharad Navratri prayers.' },
  { month: 9, date: '2027-10-10', dayLabel: '10 Oct', title: 'Vijayadashami (Dussehra)', hindi: 'दशहरा / विजयादशमी', category: 'festival', note: 'Celebrating clarity, courage, and goodness prevailing.' },
  { month: 9, date: '2027-10-15', dayLabel: '15 Oct', title: 'Sharad Purnima', hindi: 'शरद पूर्णिमा', category: 'lunar', note: 'Bright autumn full moon honoring peace and nourishment.' },
  { month: 9, date: '2027-10-18', dayLabel: '18 Oct', title: 'Karwa Chauth', hindi: 'करवा चौथ', category: 'vrat', note: 'Traditional fast honoring partnership and mutual care.' },
  { month: 9, date: '2027-10-27', dayLabel: '27 Oct', title: 'Dhanteras', hindi: 'धनतेरस', category: 'festival', note: 'Welcoming health, well-being, and gratitude into the home.' },
  { month: 9, date: '2027-10-29', dayLabel: '29 Oct', title: 'Diwali (Deepavali)', hindi: 'दीपावली', category: 'festival', note: 'Festival of lights celebrating hope, warmth, and togetherness.' },
  { month: 9, date: '2027-10-31', dayLabel: '31 Oct', title: 'Bhai Dooj', hindi: 'भाई दूज', category: 'festival', note: 'Celebrating sibling love, respect, and mutual support.' },

  // November
  { month: 10, date: '2027-11-04', dayLabel: '4 Nov', title: 'Chhath Puja', hindi: 'छठ पूजा', category: 'festival', note: 'Gratitude to the Sun for vitality, clarity, and nature’s gifts.' },
  { month: 10, date: '2027-11-09', dayLabel: '9 Nov', title: 'Devutthana Ekadashi', hindi: 'देवउठनी एकादशी', category: 'vrat', note: 'Marks the conclusion of Chaturmas and auspicious season.' },
  { month: 10, date: '2027-11-14', dayLabel: '14 Nov', title: 'Kartika Purnima / Guru Nanak Jayanti', hindi: 'कार्तिक पूर्णिमा / गुरुपुरब', category: 'lunar', note: 'Sacred full moon honoring light, service, and equality.' },
  { month: 10, date: '2027-11-24', dayLabel: '24 Nov', title: 'Utpanna Ekadashi', hindi: 'उत्पन्ना एकादशी', category: 'vrat', note: 'Traditional Ekadashi fast for steadiness and peace.' },

  // December
  { month: 11, date: '2027-12-09', dayLabel: '9 Dec', title: 'Mokshada Ekadashi / Gita Jayanti', hindi: 'मोक्षदा एकादशी / गीता जयंती', category: 'vrat', note: 'Day for reading timeless wisdom and calm self-inquiry.' },
  { month: 11, date: '2027-12-13', dayLabel: '13 Dec', title: 'Margashirsha Purnima', hindi: 'मार्गशीर्ष पूर्णिमा', category: 'lunar', note: 'Year-end full moon ideal for gratitude and reflection.' },
  { month: 11, date: '2027-12-23', dayLabel: '23 Dec', title: 'Saphala Ekadashi', hindi: 'सफला एकादशी', category: 'vrat', note: 'Closing Ekadashi of the year honoring steady effort.' },
  { month: 11, date: '2027-12-25', dayLabel: '25 Dec', title: 'Christmas', hindi: 'क्रिसमस', category: 'festival', note: 'Celebration of kindness, warmth, and family joy.' },
];
