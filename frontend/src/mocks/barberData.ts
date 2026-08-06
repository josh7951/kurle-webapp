import type {
  IncomingRequest,
  License,
  MessageThread,
  PayoutMethod,
  Transaction,
  User,
} from '../types';

/**
 * Barber-side fixtures. The demo barber account owns business `b1`
 * (Crown & Curl Studio) from `./businesses`.
 */

export const BARBER_BUSINESS_ID = 'b1';

export const MOCK_BARBER_USER: User = {
  id: 'u-barber-1',
  displayName: 'Nia Adeyemi',
  email: 'nia@crownandcurl.example',
  avatarUrl: 'https://picsum.photos/seed/kurle-barber/128/128',
  role: 'BARBER',
  city: 'Midtown',
  businessId: BARBER_BUSINESS_ID,
};

// Dates are generated relative to "now" so the dashboard stats, month grouping,
// and expiry warnings always have meaningful data no matter when the demo runs.

function at(daysFromNow: number, hour = 12, minute = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

/** Date-only (YYYY-MM-DD) for license issue/expiry fields. */
const onDay = (daysFromNow: number): string => at(daysFromNow).slice(0, 10);

export const INCOMING_REQUESTS: IncomingRequest[] = [
  {
    id: 'req1',
    clientName: 'Amara Johnson',
    clientAvatarUrl: 'https://picsum.photos/seed/kurle-avatar/96/96',
    tagIds: ['knotless-braids', 'gentle-scalp'],
    note: 'Mid-back length please. Sensitive edges — low tension if possible.',
    preferredWindow: 'This Saturday, morning',
    distanceKm: 1.2,
    createdAt: at(-1, 8, 15),
    status: 'PENDING',
  },
  {
    id: 'req2',
    clientName: 'Dele Okafor',
    clientAvatarUrl: 'https://picsum.photos/seed/kurle-client-2/96/96',
    tagIds: ['taper-fade', 'beard-lineup'],
    note: 'Skin fade on the sides, keep the top. Reference photo to follow.',
    preferredWindow: 'Any weekday after 5 PM',
    distanceKm: 3.4,
    createdAt: at(-1, 17, 42),
    status: 'PENDING',
  },
  {
    id: 'req3',
    clientName: 'Simone Baptiste',
    clientAvatarUrl: 'https://picsum.photos/seed/kurle-client-3/96/96',
    tagIds: ['silk-press', 'deep-conditioning'],
    note: 'Event next weekend — would love a trim check too.',
    preferredWindow: 'Next Thursday, afternoon',
    distanceKm: 5.9,
    createdAt: at(-2, 12, 5),
    status: 'PENDING',
  },
  {
    id: 'req4',
    clientName: 'Keisha Moore',
    clientAvatarUrl: 'https://picsum.photos/seed/kurle-client-4/96/96',
    tagIds: ['box-braids'],
    note: 'Bringing my own hair. Waist length, medium size.',
    preferredWindow: 'This Sunday',
    distanceKm: 2.1,
    createdAt: at(-5, 9, 30),
    status: 'ACCEPTED',
    proposedTime: at(3, 11, 0),
  },
  {
    id: 'req5',
    clientName: 'Tobi Ade',
    clientAvatarUrl: 'https://picsum.photos/seed/kurle-client-5/96/96',
    tagIds: ['relaxer'],
    note: 'First relaxer in years.',
    preferredWindow: 'Last Tuesday, morning',
    distanceKm: 8.7,
    createdAt: at(-8, 14, 50),
    status: 'DECLINED',
    declineReason: "We don't offer this service",
  },
  {
    id: 'req6',
    clientName: 'Jordan Reyes',
    clientAvatarUrl: 'https://picsum.photos/seed/kurle-client-6/96/96',
    tagIds: ['cornrows'],
    note: 'Straight-backs, nothing too fancy.',
    preferredWindow: 'Early Tuesday morning',
    distanceKm: 1.8,
    createdAt: at(-4, 10, 0),
    status: 'ACCEPTED',
    proposedTime: at(3, 9, 0),
  },
  {
    id: 'req7',
    clientName: 'Priya Nair',
    clientAvatarUrl: 'https://picsum.photos/seed/kurle-client-7/96/96',
    tagIds: ['two-strand-twists'],
    note: 'First time going natural — a little nervous!',
    preferredWindow: 'Wednesday morning',
    distanceKm: 4.2,
    createdAt: at(-3, 9, 20),
    status: 'ACCEPTED',
    proposedTime: at(4, 9, 30),
  },
  {
    id: 'req8',
    clientName: 'Marcus Bell',
    clientAvatarUrl: 'https://picsum.photos/seed/kurle-client-8/96/96',
    tagIds: ['taper-fade', 'beard-lineup'],
    note: 'Same as last time, please.',
    preferredWindow: 'Wednesday, late afternoon',
    distanceKm: 2.6,
    createdAt: at(-2, 18, 10),
    status: 'ACCEPTED',
    proposedTime: at(4, 16, 0),
  },
  {
    id: 'req9',
    clientName: 'Layla Osei',
    clientAvatarUrl: 'https://picsum.photos/seed/kurle-client-9/96/96',
    tagIds: ['silk-press'],
    note: 'Wedding guest the next day — need it to last!',
    preferredWindow: 'Next Saturday, early afternoon',
    distanceKm: 6.3,
    createdAt: at(-6, 11, 45),
    status: 'ACCEPTED',
    proposedTime: at(7, 13, 0),
  },
  {
    id: 'req10',
    clientName: 'Andre Coleman',
    clientAvatarUrl: 'https://picsum.photos/seed/kurle-client-10/96/96',
    tagIds: ['box-braids'],
    note: 'Shoulder length, medium size box braids.',
    preferredWindow: 'A week from Tuesday',
    distanceKm: 3.9,
    createdAt: at(-7, 16, 30),
    status: 'ACCEPTED',
    proposedTime: at(10, 10, 0), // Aug 11, 10:00 AM — box-braids 300min, ends 3pm
  },
  {
    id: 'req11',
    clientName: 'Jasmine Foster',
    clientAvatarUrl: 'https://picsum.photos/seed/kurle-client-11/96/96',
    tagIds: ['afro-shape-up'],
    note: 'Quick shape-up, keep it full on top.',
    preferredWindow: 'Thursday afternoon',
    distanceKm: 2.9,
    createdAt: at(-3, 13, 15),
    status: 'ACCEPTED',
    proposedTime: at(5, 10, 30), // Aug 6, 10:30 AM — afro-shape-up 40min, ends 11:10am
  },
  {
    id: 'req12',
    clientName: 'Malik Thompson',
    clientAvatarUrl: 'https://picsum.photos/seed/kurle-client-12/96/96',
    tagIds: ['loc-retwist'],
    note: 'Just the retwist today, no styling.',
    preferredWindow: 'Friday afternoon',
    distanceKm: 4.5,
    createdAt: at(-2, 9, 0),
    status: 'ACCEPTED',
    proposedTime: at(6, 14, 0), // Aug 7, 2:00 PM — loc-retwist 90min, ends 3:30pm
  },
  {
    id: 'req13',
    clientName: 'Chiamaka Eze',
    clientAvatarUrl: 'https://picsum.photos/seed/kurle-client-13/96/96',
    tagIds: ['bantu-knots'],
    note: 'Want them a little smaller than last time.',
    preferredWindow: 'Sunday, midday',
    distanceKm: 3.3,
    createdAt: at(-4, 16, 20),
    status: 'ACCEPTED',
    proposedTime: at(8, 12, 0), // Aug 9, 12:00 PM — bantu-knots 90min, ends 1:30pm
  },
  {
    id: 'req14',
    clientName: 'Tyrell Banks',
    clientAvatarUrl: 'https://picsum.photos/seed/kurle-client-14/96/96',
    tagIds: ['taper-fade'],
    note: 'Line up and shape-up combo.',
    preferredWindow: 'A week from Tuesday, late afternoon',
    distanceKm: 1.5,
    createdAt: at(-1, 19, 40),
    status: 'ACCEPTED',
    proposedTime: at(10, 16, 0), // Aug 11, 4:00 PM — taper-fade 45min, after Andre's 10am-3pm slot
  },
];

export const LICENSES: License[] = [
  {
    id: 'lic1',
    type: 'Cosmetology license',
    number: 'C-48812',
    issuingAuthority: 'State Board of Cosmetology',
    issuedOn: onDay(-1230),
    expiresOn: onDay(230),
    status: 'VERIFIED',
    documentName: 'cosmetology-license.pdf',
  },
  {
    id: 'lic2',
    type: 'Establishment permit',
    number: 'EST-20194',
    issuingAuthority: 'City Health Department',
    issuedOn: onDay(-333),
    // Inside the 60-day window — exercises the expiry warning.
    expiresOn: onDay(32),
    status: 'VERIFIED',
    documentName: 'establishment-permit.pdf',
  },
  {
    id: 'lic3',
    type: 'Barber license',
    number: 'B-77310',
    issuingAuthority: 'State Board of Barbering',
    issuedOn: onDay(-20),
    expiresOn: onDay(1440),
    status: 'PENDING',
    documentName: 'barber-license-renewal.jpg',
  },
  {
    id: 'lic4',
    type: 'Braiding specialty certificate',
    number: 'BR-1145',
    issuingAuthority: 'State Board of Cosmetology',
    issuedOn: onDay(-1900),
    expiresOn: onDay(-450),
    status: 'EXPIRED',
    documentName: 'braiding-certificate.pdf',
  },
];

interface TxnSeed {
  id: string;
  clientName: string;
  tagIds: string[];
  daysAgo: number;
  gross: number;
  status: Transaction['status'];
  method: Transaction['method'];
}

const PLATFORM_FEE_RATE = 0.08;

const TXN_SEEDS: TxnSeed[] = [
  {
    id: 'tx1',
    clientName: 'Amara Johnson',
    tagIds: ['knotless-braids'],
    daysAgo: 2,
    gross: 195,
    status: 'PAID',
    method: 'CARD',
  },
  {
    id: 'tx2',
    clientName: 'Dele Okafor',
    tagIds: ['taper-fade', 'beard-lineup'],
    daysAgo: 3,
    gross: 55,
    status: 'PAID',
    method: 'APPLE_PAY',
  },
  {
    id: 'tx3',
    clientName: 'Keisha Moore',
    tagIds: ['box-braids'],
    daysAgo: 5,
    gross: 160,
    status: 'PENDING',
    method: 'CARD',
  },
  {
    id: 'tx4',
    clientName: 'Simone Baptiste',
    tagIds: ['silk-press', 'deep-conditioning'],
    daysAgo: 9,
    gross: 120,
    status: 'PAID',
    method: 'CARD',
  },
  {
    id: 'tx5',
    clientName: 'Rae Whitfield',
    tagIds: ['loc-retwist'],
    daysAgo: 12,
    gross: 65,
    status: 'PAID',
    method: 'CASH',
  },
  {
    id: 'tx6',
    clientName: 'Imani Cole',
    tagIds: ['cornrows'],
    daysAgo: 16,
    gross: 70,
    status: 'REFUNDED',
    method: 'CARD',
  },
  {
    id: 'tx7',
    clientName: 'Jordan Blake',
    tagIds: ['two-strand-twists'],
    daysAgo: 21,
    gross: 85,
    status: 'PAID',
    method: 'GOOGLE_PAY',
  },
  {
    id: 'tx8',
    clientName: 'Aisha Bello',
    tagIds: ['wig-install'],
    daysAgo: 27,
    gross: 110,
    status: 'PAID',
    method: 'CARD',
  },
  {
    id: 'tx9',
    clientName: 'Marcus Reid',
    tagIds: ['haircut'],
    daysAgo: 34,
    gross: 40,
    status: 'PAID',
    method: 'CASH',
  },
  {
    id: 'tx10',
    clientName: 'Nadia Farrow',
    tagIds: ['bridal-hair'],
    daysAgo: 41,
    gross: 240,
    status: 'PAID',
    method: 'CARD',
  },
  {
    id: 'tx11',
    clientName: 'Chidi Nwosu',
    tagIds: ['starter-locs'],
    daysAgo: 48,
    gross: 130,
    status: 'PAID',
    method: 'CARD',
  },
  {
    id: 'tx12',
    clientName: 'Yara Mensah',
    tagIds: ['crochet-styles'],
    daysAgo: 55,
    gross: 105,
    status: 'FAILED',
    method: 'CARD',
  },
  {
    id: 'tx13',
    clientName: 'Priya Osei',
    tagIds: ['silk-press'],
    daysAgo: 63,
    gross: 95,
    status: 'PAID',
    method: 'APPLE_PAY',
  },
  {
    id: 'tx14',
    clientName: 'Layla Duarte',
    tagIds: ['sew-in'],
    daysAgo: 76,
    gross: 175,
    status: 'PAID',
    method: 'CARD',
  },
];

export const TRANSACTIONS: Transaction[] = TXN_SEEDS.map(({ daysAgo, ...seed }) => {
  const platformFee = Math.round(seed.gross * PLATFORM_FEE_RATE * 100) / 100;
  return {
    ...seed,
    occurredAt: at(-daysAgo, 14, 0),
    platformFee,
    net: Math.round((seed.gross - platformFee) * 100) / 100,
  };
});

export const PAYOUT_METHODS: PayoutMethod[] = [
  { id: 'po1', kind: 'BANK', label: 'Meridian Bank · Checking', last4: '4417', isDefault: true },
  { id: 'po2', kind: 'CARD', label: 'Visa Debit', last4: '9032', isDefault: false },
];

/**
 * Threads from the business side: `USER` messages are the client, `BUSINESS`
 * messages are the barber (rendered as "mine" in the barber inbox).
 */
export const BARBER_THREADS: MessageThread[] = [
  {
    id: 'bt1',
    businessId: BARBER_BUSINESS_ID,
    messages: [
      {
        id: 'bm1',
        from: 'USER',
        text: 'Hi! Do you have any openings Saturday for knotless braids?',
        sentAt: at(-4, 9, 12),
      },
      {
        id: 'bm2',
        from: 'BUSINESS',
        text: 'Hey Amara! We have 10 AM or 2 PM open. Mid-back length?',
        sentAt: at(-4, 9, 40),
      },
      {
        id: 'bm3',
        from: 'USER',
        text: '10 AM works, and yes mid-back please 🙌',
        sentAt: at(-4, 10, 2),
      },
      {
        id: 'bm4',
        from: 'BUSINESS',
        text: "You're booked! Reminder: come washed & blow-dried, or add prep for $25.",
        sentAt: at(-4, 10, 5),
      },
    ],
  },
  {
    id: 'bt2',
    businessId: BARBER_BUSINESS_ID,
    messages: [
      {
        id: 'bm5',
        from: 'USER',
        text: 'How much extra for waist-length box braids with my own hair?',
        sentAt: at(-2, 14, 22),
      },
      {
        id: 'bm6',
        from: 'BUSINESS',
        text: 'Waist length is +$30 on the base price, and there’s no charge if you bring your own hair.',
        sentAt: at(-2, 15, 1),
      },
      { id: 'bm7', from: 'USER', text: 'Perfect, let’s do Sunday then.', sentAt: at(-2, 15, 12) },
    ],
  },
  {
    id: 'bt3',
    businessId: BARBER_BUSINESS_ID,
    messages: [
      {
        id: 'bm8',
        from: 'USER',
        text: 'Do you take walk-ins for a beard line-up on Fridays?',
        sentAt: at(-1, 11, 48),
      },
    ],
  },
  {
    id: 'bt4',
    businessId: BARBER_BUSINESS_ID,
    messages: [
      {
        id: 'bm9',
        from: 'USER',
        text: 'Thank you for the silk press — it lasted two whole weeks!',
        sentAt: at(-6, 19, 30),
      },
      {
        id: 'bm10',
        from: 'BUSINESS',
        text: 'That makes our day 💛 See you at the next one!',
        sentAt: at(-6, 20, 2),
      },
    ],
  },
];

export const DECLINE_REASONS = [
  'Fully booked for that window',
  "We don't offer this service",
  'Outside our service area',
  'Needs an in-person consultation first',
  'Other',
];

export const LICENSE_TYPES = [
  'Cosmetology license',
  'Barber license',
  'Establishment permit',
  'Braiding specialty certificate',
  'Health & sanitation certificate',
  'Business license',
];
