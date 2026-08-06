// ---------------------------------------------------------------------------
// Domain models — designed to mirror the future GraphQL schema.
// Keep field names GraphQL-friendly (camelCase, explicit enums as unions).
// ---------------------------------------------------------------------------

export type TagKind = 'SPECIALTY' | 'AMENITY' | 'CARE';

export interface ServiceTag {
  id: string;
  label: string;
  kind: TagKind;
  /** Long-press modal content (booking notes, prep info, etc.) */
  info?: string;
  priceFrom?: number;
  durationMin?: number;
}

/** A popular hairstyle/service shown on the Home grid. */
export interface Style {
  id: string;
  name: string;
  imageUrl: string;
  tagIds: string[];
  likes: number;
  /** Card design is video-ready; mockup uses images only. */
  isVideo?: boolean;
}

export type CurlType = '3a' | '3b' | '3c' | '4a' | '4b' | '4c' | 'unsure';

export interface HairProfile {
  curlType: CurlType;
  length: 'short' | 'medium' | 'long';
  goals: string[];
  sensitivities: string[];
}

export type UserRole = 'CLIENT' | 'BARBER' | 'ADMIN';

export interface User {
  id: string;
  displayName: string;
  email: string;
  avatarUrl?: string;
  role: UserRole;
  hairProfile?: HairProfile;
  city?: string;
  /** Set for BARBER users — the business this account manages. */
  businessId?: string;
}

export interface BusinessPhoto {
  id: string;
  url: string;
  tagIds: string[];
  rating?: number;
}

export interface DayHours {
  day: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';
  hours: string; // e.g. "9:00 AM – 6:00 PM" or "Closed"
}

export interface SocialLinks {
  instagram?: string;
  tiktok?: string;
  facebook?: string;
}

export interface Business {
  id: string;
  name: string;
  verified: boolean;
  rating: number;
  ratingCount: number;
  coverPhotoUrl: string;
  photos: BusinessPhoto[];
  tagIds: string[];
  hours: DayHours[];
  phone?: string;
  email?: string;
  website?: string;
  socials?: SocialLinks;
  address: string;
  distanceKm: number;
  priceLevel: 1 | 2 | 3;
  /** Booking instructions / notes shown near the bottom of the detail page. */
  notes?: string;
  licensing?: string;
}

export type RequestStatus = 'SENT' | 'ACCEPTED' | 'DECLINED' | 'EXPIRED';

export interface ServiceRequest {
  id: string;
  tagIds: string[];
  status: RequestStatus;
  createdAt: string;
  matchedBusinessIds: string[];
}

export interface Review {
  id: string;
  businessId: string;
  authorName: string;
  rating: number;
  text: string;
  createdAt: string;
}

export type SessionStatus = 'REQUESTED' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';

export interface Session {
  id: string;
  businessId: string;
  tagIds: string[];
  scheduledFor: string;
  status: SessionStatus;
}

export interface Message {
  id: string;
  from: 'USER' | 'BUSINESS';
  text: string;
  sentAt: string;
}

export interface MessageThread {
  id: string;
  businessId: string;
  messages: Message[];
}

// --- Quiz / search -----------------------------------------------------------

export interface QuizOption {
  id: string;
  label: string;
  /** Tags this answer maps onto as search filters. */
  filterTagIds?: string[];
}

export interface QuizQuestion {
  id: string;
  question: string;
  hint?: string;
  multiSelect?: boolean;
  options: QuizOption[];
}

export interface SearchFilters {
  query?: string;
  tagIds: string[];
  maxDistanceKm?: number;
  priceLevel?: 1 | 2 | 3;
  minRating?: number;
}

// --- Barber / business console -----------------------------------------------

export type IncomingRequestStatus = 'PENDING' | 'ACCEPTED' | 'DECLINED';

/** A client service request as seen from the business side. */
export interface IncomingRequest {
  id: string;
  clientName: string;
  clientAvatarUrl?: string;
  tagIds: string[];
  note?: string;
  /** Human-readable availability the client offered, e.g. "Sat morning". */
  preferredWindow: string;
  distanceKm: number;
  createdAt: string;
  status: IncomingRequestStatus;
  /** ISO timestamp the business proposed when accepting. */
  proposedTime?: string;
  declineReason?: string;
}

/** Per-business pricing/duration override for a tag in the services catalog. */
export interface CatalogEntry {
  tagId: string;
  priceFrom?: number;
  durationMin?: number;
  note?: string;
}

export type LicenseStatus = 'VERIFIED' | 'PENDING' | 'EXPIRED' | 'REJECTED';

export interface License {
  id: string;
  /** e.g. "Cosmetology license", "Barber license", "Establishment permit". */
  type: string;
  number: string;
  issuingAuthority: string;
  issuedOn: string;
  expiresOn: string;
  status: LicenseStatus;
  /** File name of the uploaded proof document (mock — no file is stored). */
  documentName?: string;
}

export type TransactionStatus = 'PAID' | 'PENDING' | 'REFUNDED' | 'FAILED';

export type PaymentMethodKind = 'CARD' | 'CASH' | 'APPLE_PAY' | 'GOOGLE_PAY';

export interface Transaction {
  id: string;
  clientName: string;
  tagIds: string[];
  occurredAt: string;
  /** Amount charged to the client, before the platform fee. */
  gross: number;
  platformFee: number;
  /** gross - platformFee */
  net: number;
  status: TransactionStatus;
  method: PaymentMethodKind;
  sessionId?: string;
}

export interface PayoutMethod {
  id: string;
  kind: 'BANK' | 'CARD';
  label: string;
  /** Last four digits only — no full account/card numbers are ever stored. */
  last4: string;
  isDefault: boolean;
}
