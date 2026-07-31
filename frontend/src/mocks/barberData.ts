import type {
  IncomingRequest,
  License,
  MessageThread,
  PayoutMethod,
  Transaction,
  User,
} from '../types'

/**
 * Barber-side fixtures. The demo barber account owns business `b1`
 * (Crown & Curl Studio) from `./businesses`.
 */

export const BARBER_BUSINESS_ID = 'b1'

export const MOCK_BARBER_USER: User = {
  id: 'u-barber-1',
  displayName: 'Nia Adeyemi',
  email: 'nia@crownandcurl.example',
  avatarUrl: 'https://picsum.photos/seed/kurle-barber/128/128',
  role: 'BARBER',
  city: 'Midtown',
  businessId: BARBER_BUSINESS_ID,
}

// Dates are written relative to the mock "today" used across the app fixtures
// (late July 2026) so the dashboard, expiry warnings, and month grouping all
// have something meaningful to show.

export const INCOMING_REQUESTS: IncomingRequest[] = [
  {
    id: 'req1',
    clientName: 'Amara Johnson',
    clientAvatarUrl: 'https://picsum.photos/seed/kurle-avatar/96/96',
    tagIds: ['knotless-braids', 'gentle-scalp'],
    note: 'Mid-back length please. Sensitive edges — low tension if possible.',
    preferredWindow: 'Sat 2 Aug, morning',
    distanceKm: 1.2,
    createdAt: '2026-07-29T08:15:00',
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
    createdAt: '2026-07-29T17:42:00',
    status: 'PENDING',
  },
  {
    id: 'req3',
    clientName: 'Simone Baptiste',
    clientAvatarUrl: 'https://picsum.photos/seed/kurle-client-3/96/96',
    tagIds: ['silk-press', 'deep-conditioning'],
    note: 'Event on the 9th — would love a trim check too.',
    preferredWindow: 'Thu 6 Aug, afternoon',
    distanceKm: 5.9,
    createdAt: '2026-07-28T12:05:00',
    status: 'PENDING',
  },
  {
    id: 'req4',
    clientName: 'Keisha Moore',
    clientAvatarUrl: 'https://picsum.photos/seed/kurle-client-4/96/96',
    tagIds: ['box-braids'],
    note: 'Bringing my own hair. Waist length, medium size.',
    preferredWindow: 'Sun 3 Aug',
    distanceKm: 2.1,
    createdAt: '2026-07-25T09:30:00',
    status: 'ACCEPTED',
    proposedTime: '2026-08-03T11:00:00',
  },
  {
    id: 'req5',
    clientName: 'Tobi Ade',
    clientAvatarUrl: 'https://picsum.photos/seed/kurle-client-5/96/96',
    tagIds: ['relaxer'],
    note: 'First relaxer in years.',
    preferredWindow: 'Tue 28 Jul, morning',
    distanceKm: 8.7,
    createdAt: '2026-07-22T14:50:00',
    status: 'DECLINED',
    declineReason: "We don't offer this service",
  },
]

export const LICENSES: License[] = [
  {
    id: 'lic1',
    type: 'Cosmetology license',
    number: 'C-48812',
    issuingAuthority: 'State Board of Cosmetology',
    issuedOn: '2023-03-14',
    expiresOn: '2027-03-14',
    status: 'VERIFIED',
    documentName: 'cosmetology-license-2023.pdf',
  },
  {
    id: 'lic2',
    type: 'Establishment permit',
    number: 'EST-20194',
    issuingAuthority: 'City Health Department',
    issuedOn: '2025-09-01',
    // Within 60 days of the mock "today" — exercises the expiry warning.
    expiresOn: '2026-09-01',
    status: 'VERIFIED',
    documentName: 'establishment-permit.pdf',
  },
  {
    id: 'lic3',
    type: 'Barber license',
    number: 'B-77310',
    issuingAuthority: 'State Board of Barbering',
    issuedOn: '2026-07-10',
    expiresOn: '2030-07-10',
    status: 'PENDING',
    documentName: 'barber-license-renewal.jpg',
  },
  {
    id: 'lic4',
    type: 'Braiding specialty certificate',
    number: 'BR-1145',
    issuingAuthority: 'State Board of Cosmetology',
    issuedOn: '2021-05-02',
    expiresOn: '2025-05-02',
    status: 'EXPIRED',
    documentName: 'braiding-certificate.pdf',
  },
]

interface TxnSeed {
  id: string
  clientName: string
  tagIds: string[]
  occurredAt: string
  gross: number
  status: Transaction['status']
  method: Transaction['method']
  sessionId?: string
}

const PLATFORM_FEE_RATE = 0.08

const TXN_SEEDS: TxnSeed[] = [
  { id: 'tx1', clientName: 'Amara Johnson', tagIds: ['knotless-braids'], occurredAt: '2026-07-28T13:20:00', gross: 195, status: 'PAID', method: 'CARD' },
  { id: 'tx2', clientName: 'Dele Okafor', tagIds: ['taper-fade', 'beard-lineup'], occurredAt: '2026-07-27T18:05:00', gross: 55, status: 'PAID', method: 'APPLE_PAY' },
  { id: 'tx3', clientName: 'Keisha Moore', tagIds: ['box-braids'], occurredAt: '2026-07-25T16:40:00', gross: 160, status: 'PENDING', method: 'CARD' },
  { id: 'tx4', clientName: 'Simone Baptiste', tagIds: ['silk-press', 'deep-conditioning'], occurredAt: '2026-07-21T11:10:00', gross: 120, status: 'PAID', method: 'CARD' },
  { id: 'tx5', clientName: 'Rae Whitfield', tagIds: ['loc-retwist'], occurredAt: '2026-07-18T09:45:00', gross: 65, status: 'PAID', method: 'CASH' },
  { id: 'tx6', clientName: 'Imani Cole', tagIds: ['cornrows'], occurredAt: '2026-07-14T15:00:00', gross: 70, status: 'REFUNDED', method: 'CARD' },
  { id: 'tx7', clientName: 'Jordan Blake', tagIds: ['two-strand-twists'], occurredAt: '2026-07-09T10:30:00', gross: 85, status: 'PAID', method: 'GOOGLE_PAY' },
  { id: 'tx8', clientName: 'Aisha Bello', tagIds: ['wig-install'], occurredAt: '2026-07-03T14:15:00', gross: 110, status: 'PAID', method: 'CARD' },
  { id: 'tx9', clientName: 'Marcus Reid', tagIds: ['haircut'], occurredAt: '2026-06-27T17:20:00', gross: 40, status: 'PAID', method: 'CASH' },
  { id: 'tx10', clientName: 'Nadia Farrow', tagIds: ['bridal-hair'], occurredAt: '2026-06-20T08:00:00', gross: 240, status: 'PAID', method: 'CARD' },
  { id: 'tx11', clientName: 'Chidi Nwosu', tagIds: ['starter-locs'], occurredAt: '2026-06-13T12:45:00', gross: 130, status: 'PAID', method: 'CARD' },
  { id: 'tx12', clientName: 'Yara Mensah', tagIds: ['crochet-styles'], occurredAt: '2026-06-06T13:30:00', gross: 105, status: 'FAILED', method: 'CARD' },
  { id: 'tx13', clientName: 'Priya Osei', tagIds: ['silk-press'], occurredAt: '2026-05-29T16:10:00', gross: 95, status: 'PAID', method: 'APPLE_PAY' },
  { id: 'tx14', clientName: 'Layla Duarte', tagIds: ['sew-in'], occurredAt: '2026-05-16T11:00:00', gross: 175, status: 'PAID', method: 'CARD' },
]

export const TRANSACTIONS: Transaction[] = TXN_SEEDS.map((seed) => {
  const platformFee = Math.round(seed.gross * PLATFORM_FEE_RATE * 100) / 100
  return { ...seed, platformFee, net: Math.round((seed.gross - platformFee) * 100) / 100 }
})

export const PAYOUT_METHODS: PayoutMethod[] = [
  { id: 'po1', kind: 'BANK', label: 'Meridian Bank · Checking', last4: '4417', isDefault: true },
  { id: 'po2', kind: 'CARD', label: 'Visa Debit', last4: '9032', isDefault: false },
]

/**
 * Threads from the business side: `USER` messages are the client, `BUSINESS`
 * messages are the barber (rendered as "mine" in the barber inbox).
 */
export const BARBER_THREADS: MessageThread[] = [
  {
    id: 'bt1',
    businessId: BARBER_BUSINESS_ID,
    messages: [
      { id: 'bm1', from: 'USER', text: 'Hi! Do you have any openings Saturday for knotless braids?', sentAt: '2026-07-26T09:12:00' },
      { id: 'bm2', from: 'BUSINESS', text: 'Hey Amara! We have 10 AM or 2 PM open. Mid-back length?', sentAt: '2026-07-26T09:40:00' },
      { id: 'bm3', from: 'USER', text: '10 AM works, and yes mid-back please 🙌', sentAt: '2026-07-26T10:02:00' },
      { id: 'bm4', from: 'BUSINESS', text: "You're booked! Reminder: come washed & blow-dried, or add prep for $25.", sentAt: '2026-07-26T10:05:00' },
    ],
  },
  {
    id: 'bt2',
    businessId: BARBER_BUSINESS_ID,
    messages: [
      { id: 'bm5', from: 'USER', text: 'How much extra for waist-length box braids with my own hair?', sentAt: '2026-07-28T14:22:00' },
      { id: 'bm6', from: 'BUSINESS', text: 'Waist length is +$30 on the base price, and there’s no charge if you bring your own hair.', sentAt: '2026-07-28T15:01:00' },
      { id: 'bm7', from: 'USER', text: 'Perfect, let’s do Sunday then.', sentAt: '2026-07-28T15:12:00' },
    ],
  },
  {
    id: 'bt3',
    businessId: BARBER_BUSINESS_ID,
    messages: [
      { id: 'bm8', from: 'USER', text: 'Do you take walk-ins for a beard line-up on Fridays?', sentAt: '2026-07-29T11:48:00' },
    ],
  },
  {
    id: 'bt4',
    businessId: BARBER_BUSINESS_ID,
    messages: [
      { id: 'bm9', from: 'USER', text: 'Thank you for the silk press — it lasted two whole weeks!', sentAt: '2026-07-24T19:30:00' },
      { id: 'bm10', from: 'BUSINESS', text: 'That makes our day 💛 See you at the next one!', sentAt: '2026-07-24T20:02:00' },
    ],
  },
]

export const DECLINE_REASONS = [
  'Fully booked for that window',
  "We don't offer this service",
  'Outside our service area',
  'Needs an in-person consultation first',
  'Other',
]

export const LICENSE_TYPES = [
  'Cosmetology license',
  'Barber license',
  'Establishment permit',
  'Braiding specialty certificate',
  'Health & sanitation certificate',
  'Business license',
]
