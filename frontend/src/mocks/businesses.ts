import type { Business } from '../types'
import { salonImage, tagImage } from './tagImages'

const WEEK_HOURS: Business['hours'] = [
  { day: 'Mon', hours: 'Closed' },
  { day: 'Tue', hours: '9:00 AM – 6:00 PM' },
  { day: 'Wed', hours: '9:00 AM – 6:00 PM' },
  { day: 'Thu', hours: '9:00 AM – 8:00 PM' },
  { day: 'Fri', hours: '9:00 AM – 8:00 PM' },
  { day: 'Sat', hours: '8:00 AM – 5:00 PM' },
  { day: 'Sun', hours: '11:00 AM – 4:00 PM' },
]

export const BUSINESSES: Business[] = [
  {
    id: 'b1',
    name: 'Crown & Curl Studio',
    verified: true,
    rating: 4.9,
    ratingCount: 312,
    coverPhotoUrl: salonImage(101, 1200, 500, 'Crown & Curl Studio'),
    photos: [
      { id: 'b1p1', url: tagImage('knotless-braids', 201), tagIds: ['knotless-braids'], rating: 4.9 },
      { id: 'b1p2', url: tagImage('box-braids', 202), tagIds: ['box-braids'], rating: 4.8 },
      { id: 'b1p3', url: tagImage('silk-press', 203), tagIds: ['silk-press'], rating: 5.0 },
      { id: 'b1p4', url: tagImage('two-strand-twists', 204), tagIds: ['two-strand-twists'], rating: 4.7 },
    ],
    tagIds: [
      'knotless-braids', 'box-braids', 'silk-press', 'two-strand-twists', 'cornrows',
      'online-booking', 'product-recs', 'wifi', 'card-payments',
      'lgbtq-friendly', 'gentle-scalp',
    ],
    hours: WEEK_HOURS,
    phone: '(555) 014-2201',
    email: 'hello@crownandcurl.example',
    website: 'https://crownandcurl.example',
    socials: { instagram: '@crownandcurlstudio', tiktok: '@crownandcurl' },
    address: '412 Juniper Ave, Midtown',
    distanceKm: 1.2,
    priceLevel: 2,
    notes: 'Book braids at least 3 days ahead. Come with hair washed, detangled, and blow-dried — or add our prep service ($25).',
    licensing: 'Licensed cosmetology establishment #C-48812. All stylists state-certified.',
  },
  {
    id: 'b2',
    name: "Malik's Fade Lab",
    verified: true,
    rating: 4.8,
    ratingCount: 208,
    coverPhotoUrl: salonImage(102, 1200, 500, "Malik's Fade Lab"),
    photos: [
      { id: 'b2p1', url: tagImage('taper-fade', 205), tagIds: ['taper-fade'], rating: 4.9 },
      { id: 'b2p2', url: tagImage('beard-lineup', 206), tagIds: ['beard-lineup'], rating: 4.8 },
      { id: 'b2p3', url: tagImage('afro-shape-up', 207), tagIds: ['afro-shape-up'], rating: 4.7 },
    ],
    tagIds: [
      'taper-fade', 'beard-lineup', 'afro-shape-up', 'kids-styles',
      'walk-ins', 'card-payments', 'parking',
      'kid-friendly', 'multilingual',
    ],
    hours: WEEK_HOURS,
    phone: '(555) 014-7789',
    website: 'https://fadelab.example',
    socials: { instagram: '@maliksfadelab' },
    address: '88 Border St, Eastside',
    distanceKm: 2.8,
    priceLevel: 1,
    notes: 'Walk-ins served in order of arrival — check the live queue on our Instagram story.',
    licensing: 'Licensed barbershop #B-10422.',
  },
  {
    id: 'b3',
    name: 'Roots Natural Hair Lounge',
    verified: false,
    rating: 4.7,
    ratingCount: 154,
    coverPhotoUrl: salonImage(103, 1200, 500, 'Roots Natural Hair Lounge'),
    photos: [
      { id: 'b3p1', url: tagImage('starter-locs', 208), tagIds: ['starter-locs'], rating: 4.8 },
      { id: 'b3p2', url: tagImage('loc-retwist', 209), tagIds: ['loc-retwist'], rating: 4.7 },
      { id: 'b3p3', url: tagImage('wash-n-go', 210), tagIds: ['wash-n-go'], rating: 4.6 },
      { id: 'b3p4', url: tagImage('sisterlocs', 211), tagIds: ['sisterlocs'], rating: 4.9 },
    ],
    tagIds: [
      'starter-locs', 'loc-retwist', 'wash-n-go', 'bantu-knots', 'big-chop',
      'sisterlocs', 'microlocs', 'natural-hair-care', 'twist-out', 'scalp-treatment',
      'product-recs', 'refreshments', 'online-booking',
      'gentle-scalp', 'low-sensory', 'lgbtq-friendly',
    ],
    hours: WEEK_HOURS,
    phone: '(555) 014-9034',
    email: 'roots@lounge.example',
    socials: { instagram: '@rootsnaturalhair', tiktok: '@rootslounge' },
    address: '230 Cedar Walk, Riverside',
    distanceKm: 3.5,
    priceLevel: 2,
    notes: 'Low-sensory appointments available Tue & Wed mornings — request when booking.',
  },
  {
    id: 'b4',
    name: 'Adanna Braiding House',
    verified: true,
    rating: 4.6,
    ratingCount: 421,
    coverPhotoUrl: salonImage(104, 1200, 500, 'Adanna Braiding House'),
    photos: [
      { id: 'b4p1', url: tagImage('box-braids', 212), tagIds: ['box-braids'], rating: 4.7 },
      { id: 'b4p2', url: tagImage('cornrows', 213), tagIds: ['cornrows'], rating: 4.6 },
      { id: 'b4p3', url: tagImage('faux-locs', 214), tagIds: ['faux-locs'], rating: 4.5 },
      { id: 'b4p4', url: tagImage('twists', 215), tagIds: ['twists'], rating: 4.6 },
    ],
    tagIds: [
      'box-braids', 'cornrows', 'crochet-styles', 'knotless-braids', 'kids-styles',
      'braids', 'twists', 'faux-locs',
      'walk-ins', 'card-payments', 'wifi',
      'kid-friendly', 'multilingual', 'wheelchair-accessible',
    ],
    hours: WEEK_HOURS,
    phone: '(555) 014-5510',
    website: 'https://adannabraids.example',
    socials: { instagram: '@adannabraidinghouse', facebook: 'AdannaBraidingHouse' },
    address: '17 Market Sq, Old Town',
    distanceKm: 5.1,
    priceLevel: 1,
    notes: 'Group bookings for events welcome. Hair extensions sold on-site.',
    licensing: 'Licensed braiding establishment #N-33871.',
  },
  {
    id: 'b5',
    name: 'The Silk Suite',
    verified: true,
    rating: 4.9,
    ratingCount: 98,
    coverPhotoUrl: salonImage(105, 1200, 500, 'The Silk Suite'),
    photos: [
      { id: 'b5p1', url: tagImage('silk-press', 216), tagIds: ['silk-press'], rating: 5.0 },
      { id: 'b5p2', url: tagImage('color-treatment', 217), tagIds: ['color-treatment'], rating: 4.8 },
      { id: 'b5p3', url: tagImage('big-chop', 218), tagIds: ['big-chop'], rating: 4.9 },
      { id: 'b5p4', url: tagImage('relaxer', 219), tagIds: ['relaxer'], rating: 4.8 },
      { id: 'b5p5', url: tagImage('bridal-hair', 220), tagIds: ['bridal-hair'], rating: 5.0 },
    ],
    tagIds: [
      'silk-press', 'color-treatment', 'big-chop', 'wash-n-go',
      'relaxer', 'deep-conditioning', 'bridal-hair', 'scalp-treatment',
      'online-booking', 'refreshments', 'parking', 'product-recs',
      'gentle-scalp', 'lgbtq-friendly',
    ],
    hours: WEEK_HOURS,
    phone: '(555) 014-3300',
    email: 'book@silksuite.example',
    website: 'https://silksuite.example',
    socials: { instagram: '@thesilksuite' },
    address: '901 Aurora Blvd, Uptown',
    distanceKm: 6.4,
    priceLevel: 3,
    notes: 'Color services require a consultation + patch test 48 hours before your appointment.',
    licensing: 'Licensed salon #S-77120. Color specialists certified.',
  },
  {
    id: 'b6',
    name: 'Little Coils Kids Salon',
    verified: false,
    rating: 4.5,
    ratingCount: 67,
    coverPhotoUrl: salonImage(106, 1200, 500, 'Little Coils Kids Salon'),
    photos: [
      { id: 'b6p1', url: tagImage('kids-styles', 221), tagIds: ['kids-styles'], rating: 4.6 },
      { id: 'b6p2', url: tagImage('cornrows', 222), tagIds: ['cornrows'], rating: 4.5 },
      { id: 'b6p3', url: tagImage('two-strand-twists', 223), tagIds: ['two-strand-twists'], rating: 4.4 },
      { id: 'b6p4', url: tagImage('trim', 224), tagIds: ['trim'], rating: 4.5 },
    ],
    tagIds: [
      'kids-styles', 'cornrows', 'two-strand-twists', 'afro-shape-up', 'trim', 'haircut',
      'walk-ins', 'wifi', 'refreshments',
      'kid-friendly', 'low-sensory', 'gentle-scalp',
    ],
    hours: WEEK_HOURS,
    phone: '(555) 014-8181',
    socials: { instagram: '@littlecoilskids' },
    address: '55 Poplar Lane, Riverside',
    distanceKm: 4.0,
    priceLevel: 1,
    notes: 'First visit? Come 10 minutes early so your little one can settle in. Tablets and snacks provided.',
  },
]

export const businessById = (id: string): Business | undefined =>
  BUSINESSES.find((b) => b.id === id)

/** Mock "matching": businesses that offer at least one of the requested tags. */
export function matchBusinesses(tagIds: string[]): Business[] {
  if (tagIds.length === 0) return BUSINESSES
  return BUSINESSES
    .map((b) => ({ b, matches: tagIds.filter((t) => b.tagIds.includes(t)).length }))
    .filter(({ matches }) => matches > 0)
    .sort((x, y) => y.matches - x.matches || y.b.rating - x.b.rating)
    .map(({ b }) => b)
}
