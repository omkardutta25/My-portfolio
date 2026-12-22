export type FestivalId =
  | 'christmas'
  | 'new-year'
  | 'makar-sankranti'
  | 'republic-day'
  | 'valentines-day'
  | 'holi'
  | 'eid-fitr'
  | 'eid-adha'
  | 'independence-day'
  | 'raksha-bandhan'
  | 'ganesh-chaturthi'
  | 'durga-puja'
  | 'halloween'
  | 'diwali'
  | 'thanksgiving';

export interface FestivalInfo {
  id: FestivalId;
  name: string;
  greeting: string;
  message: string;
  accent: string;
  secondaryAccent: string;
  dateKey: string;
}

interface FestivalDateWindow {
  start: string; // MM-DD
  end: string; // MM-DD
}

const LUNAR_FESTIVAL_WINDOWS: Record<
  'holi' | 'eid-fitr' | 'eid-adha' | 'raksha-bandhan' | 'ganesh-chaturthi' | 'durga-puja' | 'diwali',
  Partial<Record<number, FestivalDateWindow>>
> = {
  holi: {
    2025: { start: '03-13', end: '03-15' },
    2026: { start: '03-03', end: '03-05' },
    2027: { start: '03-21', end: '03-23' },
    2028: { start: '03-10', end: '03-12' },
    2029: { start: '02-28', end: '03-02' },
    2030: { start: '03-19', end: '03-21' },
  },
  'eid-fitr': {
    2025: { start: '03-30', end: '04-01' },
    2026: { start: '03-19', end: '03-21' },
    2027: { start: '03-09', end: '03-11' },
    2028: { start: '02-26', end: '02-28' },
    2029: { start: '02-14', end: '02-16' },
    2030: { start: '02-04', end: '02-06' },
  },
  'eid-adha': {
    2025: { start: '06-06', end: '06-08' },
    2026: { start: '05-26', end: '05-28' },
    2027: { start: '05-16', end: '05-18' },
    2028: { start: '05-05', end: '05-07' },
    2029: { start: '04-24', end: '04-26' },
    2030: { start: '04-13', end: '04-15' },
  },
  'raksha-bandhan': {
    2025: { start: '08-09', end: '08-09' },
    2026: { start: '08-28', end: '08-28' },
    2027: { start: '08-17', end: '08-17' },
    2028: { start: '08-05', end: '08-05' },
    2029: { start: '08-23', end: '08-23' },
    2030: { start: '08-13', end: '08-13' },
  },
  'ganesh-chaturthi': {
    2025: { start: '08-27', end: '08-28' },
    2026: { start: '09-14', end: '09-15' },
    2027: { start: '09-04', end: '09-05' },
    2028: { start: '08-23', end: '08-24' },
    2029: { start: '09-11', end: '09-12' },
    2030: { start: '09-01', end: '09-02' },
  },
  'durga-puja': {
    2025: { start: '09-28', end: '10-02' },
    2026: { start: '10-17', end: '10-21' },
    2027: { start: '10-06', end: '10-10' },
    2028: { start: '09-24', end: '09-28' },
    2029: { start: '10-13', end: '10-17' },
    2030: { start: '10-02', end: '10-06' },
  },
  diwali: {
    2025: { start: '10-19', end: '10-22' },
    2026: { start: '11-07', end: '11-10' },
    2027: { start: '10-28', end: '10-31' },
    2028: { start: '10-16', end: '10-19' },
    2029: { start: '11-04', end: '11-07' },
    2030: { start: '10-24', end: '10-27' },
  },
};

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function toMonthDay(date: Date): string {
  return `${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

function isInWindow(mmdd: string, start: string, end: string): boolean {
  if (start <= end) {
    return mmdd >= start && mmdd <= end;
  }
  // Wraps across year boundary (e.g., Dec 30 – Jan 02)
  return mmdd >= start || mmdd <= end;
}

function isThanksgivingWindow(date: Date): boolean {
  if (date.getMonth() !== 10) return false; // November
  const firstDay = new Date(date.getFullYear(), 10, 1).getDay();
  const firstThursday = 1 + ((4 - firstDay + 7) % 7);
  const fourthThursday = firstThursday + 21;
  const day = date.getDate();
  return day >= fourthThursday - 1 && day <= fourthThursday + 1;
}

const FESTIVAL_META: Record<
  FestivalId,
  Omit<FestivalInfo, 'id' | 'dateKey'>
> = {
  christmas: {
    name: 'Christmas',
    greeting: 'Merry Christmas!',
    message:
      'Wishing you warmth, joy, and bright beginnings this holiday season — from Omkar & Desi Muchads.',
    accent: '#FB7185',
    secondaryAccent: '#FBBF24',
  },
  'new-year': {
    name: 'New Year',
    greeting: 'Happy New Year!',
    message:
      'Here is to a focused, joyful, and rewarding year ahead for you and your team.',
    accent: '#FBBF24',
    secondaryAccent: '#A78BFA',
  },
  'makar-sankranti': {
    name: 'Makar Sankranti & Pongal',
    greeting: 'Happy Makar Sankranti!',
    message:
      'Wishing you soaring ambitions, harvest joy, and bright sunny days ahead.',
    accent: '#38BDF8',
    secondaryAccent: '#FBBF24',
  },
  'republic-day': {
    name: 'Republic Day',
    greeting: 'Happy Republic Day!',
    message:
      'Celebrating pride, unity, and progress across India today.',
    accent: '#FB923C',
    secondaryAccent: '#38BDF8',
  },
  'valentines-day': {
    name: "Valentine's Day",
    greeting: "Happy Valentine's Day!",
    message:
      'Sending warmth and appreciation to everyone building, creating, and celebrating love today.',
    accent: '#FB7185',
    secondaryAccent: '#C084FC',
  },
  holi: {
    name: 'Holi',
    greeting: 'Happy Holi!',
    message:
      'May your days be painted with joy, laughter, bright colors, and wonderful memories.',
    accent: '#F472B6',
    secondaryAccent: '#38BDF8',
  },
  'eid-fitr': {
    name: 'Eid al-Fitr',
    greeting: 'Eid Mubarak!',
    message:
      'Wishing you and your loved ones peace, warmth, gratitude, and joyful celebrations.',
    accent: '#FBBF24',
    secondaryAccent: '#A78BFA',
  },
  'eid-adha': {
    name: 'Eid al-Adha',
    greeting: 'Eid al-Adha Mubarak!',
    message:
      'Wishing you harmony, kindness, and blessings with family and friends today.',
    accent: '#FBBF24',
    secondaryAccent: '#38BDF8',
  },
  'independence-day': {
    name: 'Independence Day',
    greeting: 'Happy Independence Day!',
    message:
      'Honoring freedom, creativity, and the spirit of building forward together.',
    accent: '#FB923C',
    secondaryAccent: '#38BDF8',
  },
  'raksha-bandhan': {
    name: 'Raksha Bandhan',
    greeting: 'Happy Raksha Bandhan!',
    message:
      'Celebrating bonds of trust, care, and lasting togetherness today.',
    accent: '#F472B6',
    secondaryAccent: '#FBBF24',
  },
  'ganesh-chaturthi': {
    name: 'Ganesh Chaturthi',
    greeting: 'Happy Ganesh Chaturthi!',
    message:
      'Wishing you wisdom, fresh momentum, and bright new beginnings.',
    accent: '#FB923C',
    secondaryAccent: '#FBBF24',
  },
  'durga-puja': {
    name: 'Durga Puja & Navratri',
    greeting: 'Shubho Durga Puja!',
    message:
      'Wishing you strength, festive warmth, and joyful gatherings with everyone dear to you.',
    accent: '#FB7185',
    secondaryAccent: '#FBBF24',
  },
  halloween: {
    name: 'Halloween',
    greeting: 'Happy Halloween!',
    message:
      'Wishing you a fun, playful, and delightfully spooky autumn evening.',
    accent: '#FB923C',
    secondaryAccent: '#A78BFA',
  },
  diwali: {
    name: 'Diwali',
    greeting: 'Happy Diwali!',
    message:
      'May the festival of lights bring clarity, warmth, and bright moments to your home and work.',
    accent: '#FBBF24',
    secondaryAccent: '#FB923C',
  },
  thanksgiving: {
    name: 'Thanksgiving',
    greeting: 'Happy Thanksgiving!',
    message:
      'Grateful for every conversation, partnership, and moment shared along the way.',
    accent: '#FB923C',
    secondaryAccent: '#FBBF24',
  },
};

/**
 * Detects an active worldwide or Indian festival for the provided date.
 * Returns null on ordinary non-festival days so the portfolio remains uncluttered.
 */
export function detectActiveFestival(date: Date = new Date()): FestivalInfo | null {
  const year = date.getFullYear();
  const mmdd = toMonthDay(date);

  const build = (id: FestivalId): FestivalInfo => ({
    id,
    dateKey: `${id}-${year}`,
    ...FESTIVAL_META[id],
  });

  // Check lunar/lunisolar lookup tables first
  for (const [id, byYear] of Object.entries(LUNAR_FESTIVAL_WINDOWS) as Array<
    [keyof typeof LUNAR_FESTIVAL_WINDOWS, Partial<Record<number, FestivalDateWindow>>]
  >) {
    const win = byYear[year];
    if (win && isInWindow(mmdd, win.start, win.end)) {
      return build(id);
    }
  }

  // Solar & fixed global festivals
  if (isInWindow(mmdd, '12-20', '12-26')) return build('christmas');
  if (isInWindow(mmdd, '12-30', '01-02')) return build('new-year');
  if (isInWindow(mmdd, '01-13', '01-15')) return build('makar-sankranti');
  if (mmdd === '01-26') return build('republic-day');
  if (mmdd === '02-14') return build('valentines-day');
  if (mmdd === '08-15') return build('independence-day');
  if (isInWindow(mmdd, '10-29', '10-31')) return build('halloween');
  if (isThanksgivingWindow(date)) return build('thanksgiving');

  return null;
}
