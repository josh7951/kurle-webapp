import type { MessageThread, Session, User } from '../types';

export const MOCK_USER: User = {
  id: 'u1',
  displayName: 'Amara Johnson',
  email: 'amara@example.com',
  avatarUrl: 'https://picsum.photos/seed/kurle-avatar/128/128',
  role: 'CLIENT',
  city: 'Midtown',
  hairProfile: {
    curlType: '4b',
    length: 'medium',
    goals: ['protective'],
    sensitivities: ['gentle-scalp'],
  },
};

export const SESSIONS: Session[] = [
  {
    id: 'sess1',
    businessId: 'b1',
    tagIds: ['knotless-braids'],
    scheduledFor: '2026-08-02T10:00:00',
    status: 'CONFIRMED',
  },
  {
    id: 'sess2',
    businessId: 'b3',
    tagIds: ['loc-retwist'],
    scheduledFor: '2026-08-10T14:30:00',
    status: 'REQUESTED',
  },
  {
    id: 'sess3',
    businessId: 'b2',
    tagIds: ['taper-fade', 'beard-lineup'],
    scheduledFor: '2026-07-05T16:00:00',
    status: 'COMPLETED',
  },
  {
    id: 'sess4',
    businessId: 'b5',
    tagIds: ['silk-press'],
    scheduledFor: '2026-06-20T11:00:00',
    status: 'CANCELLED',
  },
];

export const THREADS: MessageThread[] = [
  {
    id: 't1',
    businessId: 'b1',
    messages: [
      {
        id: 'm1',
        from: 'USER',
        text: 'Hi! Do you have any openings Saturday for knotless braids?',
        sentAt: '2026-07-26T09:12:00',
      },
      {
        id: 'm2',
        from: 'BUSINESS',
        text: 'Hey Amara! We have 10 AM or 2 PM open. Mid-back length?',
        sentAt: '2026-07-26T09:40:00',
      },
      {
        id: 'm3',
        from: 'USER',
        text: '10 AM works, and yes mid-back please 🙌',
        sentAt: '2026-07-26T10:02:00',
      },
      {
        id: 'm4',
        from: 'BUSINESS',
        text: "You're booked! Reminder: come washed & blow-dried, or add prep for $25.",
        sentAt: '2026-07-26T10:05:00',
      },
    ],
  },
  {
    id: 't2',
    businessId: 'b3',
    messages: [
      {
        id: 'm5',
        from: 'USER',
        text: 'Is the retwist price the same for shoulder-length locs?',
        sentAt: '2026-07-24T18:20:00',
      },
      {
        id: 'm6',
        from: 'BUSINESS',
        text: 'Yes! $65 flat up to 150 locs. See you soon?',
        sentAt: '2026-07-24T19:03:00',
      },
    ],
  },
];
