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
