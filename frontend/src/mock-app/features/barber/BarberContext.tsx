import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

import {
  BARBER_BUSINESS_ID,
  BARBER_THREADS,
  INCOMING_REQUESTS,
  LICENSES,
  PAYOUT_METHODS,
  TRANSACTIONS,
} from '../../mocks/barberData';
import { businessById } from '../../mocks/businesses';
import type {
  Business,
  BusinessPhoto,
  CatalogEntry,
  IncomingRequest,
  IncomingRequestStatus,
  License,
  MessageThread,
  PayoutMethod,
  Transaction,
} from '../../types';
import { tagById } from '../../mocks/tags';

const STORAGE_KEY = 'kurle.barber';

/** The editable slice of a Business the barber owns. */
type ProfileDraft = Pick<
  Business,
  | 'name'
  | 'coverPhotoUrl'
  | 'address'
  | 'phone'
  | 'email'
  | 'website'
  | 'socials'
  | 'notes'
  | 'hours'
  | 'priceLevel'
>;

interface BarberState {
  profile: ProfileDraft;
  catalog: CatalogEntry[];
  photos: BusinessPhoto[];
  requests: IncomingRequest[];
  licenses: License[];
  transactions: Transaction[];
  payoutMethods: PayoutMethod[];
  threads: MessageThread[];
  verificationRequestedAt?: string;
}

function seedState(): BarberState {
  const business = businessById(BARBER_BUSINESS_ID);
  if (!business) throw new Error(`Missing seed business ${BARBER_BUSINESS_ID}`);

  return {
    profile: {
      name: business.name,
      coverPhotoUrl: business.coverPhotoUrl,
      address: business.address,
      phone: business.phone,
      email: business.email,
      website: business.website,
      socials: business.socials ?? {},
      notes: business.notes,
      hours: business.hours,
      priceLevel: business.priceLevel,
    },
    catalog: business.tagIds.map((tagId) => {
      const tag = tagById(tagId);
      return { tagId, priceFrom: tag?.priceFrom, durationMin: tag?.durationMin, note: tag?.info };
    }),
    photos: business.photos,
    requests: INCOMING_REQUESTS,
    licenses: LICENSES,
    transactions: TRANSACTIONS,
    payoutMethods: PAYOUT_METHODS,
    threads: BARBER_THREADS,
  };
}

function loadState(): BarberState {
  const seed = seedState();
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return seed;
  try {
    const parsed = JSON.parse(raw) as Partial<BarberState>;
    // Shallow-merge so fixtures added in later versions still show up.
    return { ...seed, ...parsed, profile: { ...seed.profile, ...parsed.profile } };
  } catch {
    return seed;
  }
}

interface RespondPayload {
  proposedTime?: string;
  declineReason?: string;
}

interface BarberContextValue extends BarberState {
  /** Seed business merged with the barber's edits — same shape as any Business. */
  business: Business;
  updateProfile: (patch: Partial<ProfileDraft>) => void;
  toggleCatalogTag: (tagId: string) => void;
  setCatalogEntry: (entry: CatalogEntry) => void;
  isInCatalog: (tagId: string) => boolean;
  addPhoto: (photo: BusinessPhoto) => void;
  setPhotoTags: (photoId: string, tagIds: string[]) => void;
  removePhoto: (photoId: string) => void;
  respondToRequest: (id: string, status: IncomingRequestStatus, payload?: RespondPayload) => void;
  addLicense: (license: License) => void;
  removeLicense: (id: string) => void;
  requestVerification: () => void;
  refundTransaction: (id: string) => void;
  addPayoutMethod: (method: PayoutMethod) => void;
  setDefaultPayoutMethod: (id: string) => void;
  sendBusinessReply: (threadId: string, text: string) => void;
  resetBarberData: () => void;
}

const BarberContext = createContext<BarberContextValue | null>(null);

export function BarberProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<BarberState>(loadState);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const patch = useCallback((updater: (prev: BarberState) => BarberState) => setState(updater), []);

  const updateProfile = useCallback(
    (p: Partial<ProfileDraft>) => patch((s) => ({ ...s, profile: { ...s.profile, ...p } })),
    [patch],
  );

  const toggleCatalogTag = useCallback(
    (tagId: string) =>
      patch((s) => {
        const exists = s.catalog.some((e) => e.tagId === tagId);
        if (exists) return { ...s, catalog: s.catalog.filter((e) => e.tagId !== tagId) };
        const tag = tagById(tagId);
        return {
          ...s,
          catalog: [
            ...s.catalog,
            { tagId, priceFrom: tag?.priceFrom, durationMin: tag?.durationMin, note: tag?.info },
          ],
        };
      }),
    [patch],
  );

  const setCatalogEntry = useCallback(
    (entry: CatalogEntry) =>
      patch((s) => ({
        ...s,
        catalog: s.catalog.some((e) => e.tagId === entry.tagId)
          ? s.catalog.map((e) => (e.tagId === entry.tagId ? entry : e))
          : [...s.catalog, entry],
      })),
    [patch],
  );

  const addPhoto = useCallback(
    (photo: BusinessPhoto) => patch((s) => ({ ...s, photos: [photo, ...s.photos] })),
    [patch],
  );

  const setPhotoTags = useCallback(
    (photoId: string, tagIds: string[]) =>
      patch((s) => ({
        ...s,
        photos: s.photos.map((p) => (p.id === photoId ? { ...p, tagIds } : p)),
      })),
    [patch],
  );

  const removePhoto = useCallback(
    (photoId: string) => patch((s) => ({ ...s, photos: s.photos.filter((p) => p.id !== photoId) })),
    [patch],
  );

  const respondToRequest = useCallback(
    (id: string, status: IncomingRequestStatus, payload: RespondPayload = {}) =>
      patch((s) => ({
        ...s,
        requests: s.requests.map((r) => (r.id === id ? { ...r, status, ...payload } : r)),
      })),
    [patch],
  );

  const addLicense = useCallback(
    (license: License) => patch((s) => ({ ...s, licenses: [license, ...s.licenses] })),
    [patch],
  );

  const removeLicense = useCallback(
    (id: string) => patch((s) => ({ ...s, licenses: s.licenses.filter((l) => l.id !== id) })),
    [patch],
  );

  const requestVerification = useCallback(
    () => patch((s) => ({ ...s, verificationRequestedAt: new Date().toISOString() })),
    [patch],
  );

  const refundTransaction = useCallback(
    (id: string) =>
      patch((s) => ({
        ...s,
        transactions: s.transactions.map((t) =>
          t.id === id ? { ...t, status: 'REFUNDED' as const } : t,
        ),
      })),
    [patch],
  );

  const addPayoutMethod = useCallback(
    (method: PayoutMethod) =>
      patch((s) => ({
        ...s,
        payoutMethods: [
          ...s.payoutMethods.map((m) => (method.isDefault ? { ...m, isDefault: false } : m)),
          method,
        ],
      })),
    [patch],
  );

  const setDefaultPayoutMethod = useCallback(
    (id: string) =>
      patch((s) => ({
        ...s,
        payoutMethods: s.payoutMethods.map((m) => ({ ...m, isDefault: m.id === id })),
      })),
    [patch],
  );

  const sendBusinessReply = useCallback(
    (threadId: string, text: string) =>
      patch((s) => ({
        ...s,
        threads: s.threads.map((t) =>
          t.id === threadId
            ? {
                ...t,
                messages: [
                  ...t.messages,
                  {
                    id: `bm-${Date.now()}`,
                    from: 'BUSINESS' as const,
                    text,
                    sentAt: new Date().toISOString(),
                  },
                ],
              }
            : t,
        ),
      })),
    [patch],
  );

  const resetBarberData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState(seedState());
  }, []);

  const value = useMemo<BarberContextValue>(() => {
    const seed = businessById(BARBER_BUSINESS_ID)!;
    const business: Business = {
      ...seed,
      ...state.profile,
      photos: state.photos,
      tagIds: state.catalog.map((e) => e.tagId),
      verified: state.licenses.some((l) => l.status === 'VERIFIED'),
    };

    return {
      ...state,
      business,
      updateProfile,
      toggleCatalogTag,
      setCatalogEntry,
      isInCatalog: (tagId: string) => state.catalog.some((e) => e.tagId === tagId),
      addPhoto,
      setPhotoTags,
      removePhoto,
      respondToRequest,
      addLicense,
      removeLicense,
      requestVerification,
      refundTransaction,
      addPayoutMethod,
      setDefaultPayoutMethod,
      sendBusinessReply,
      resetBarberData,
    };
  }, [
    state,
    updateProfile,
    toggleCatalogTag,
    setCatalogEntry,
    addPhoto,
    setPhotoTags,
    removePhoto,
    respondToRequest,
    addLicense,
    removeLicense,
    requestVerification,
    refundTransaction,
    addPayoutMethod,
    setDefaultPayoutMethod,
    sendBusinessReply,
    resetBarberData,
  ]);

  return <BarberContext.Provider value={value}>{children}</BarberContext.Provider>;
}

export function useBarber(): BarberContextValue {
  const ctx = useContext(BarberContext);
  if (!ctx) throw new Error('useBarber must be used within BarberProvider');
  return ctx;
}
