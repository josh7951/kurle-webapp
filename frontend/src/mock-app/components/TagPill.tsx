import {
  CalendarCheck,
  Coffee,
  CreditCard,
  DoorOpen,
  ShoppingBag,
  SquareParking,
  Wifi,
  type LucideIcon,
} from 'lucide-react';

import { useLongPress } from '../hooks/useLongPress';
import type { ServiceTag } from '../types';

interface TagPillProps {
  tag: ServiceTag;
  /** Highlight as matching the user's search. */
  matched?: boolean;
  selected?: boolean;
  onClick?: (tag: ServiceTag) => void;
  /** Press-and-hold opens more info (used on the business detail page). */
  onLongPress?: (tag: ServiceTag) => void;
}

const KIND_CLASS: Record<ServiceTag['kind'], string> = {
  SPECIALTY: 'tag-kind-specialty',
  AMENITY: 'tag-kind-amenity',
  CARE: 'tag-kind-care',
};

// Specialties get a rotating palette of distinct, high-contrast colors instead
// of a single hue, so the (often long) services list reads with real color
// variety rather than one repeated color. Assignment is deterministic per tag
// id, so a given specialty always renders in the same color.
const SPECIALTY_PALETTE = [
  'tag-color-terracotta',
  'tag-color-plum',
  'tag-color-rose',
  'tag-color-amber',
  'tag-color-indigo',
  'tag-color-slate',
];

function hashId(id: string): number {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  return hash;
}

function colorClassFor(tag: ServiceTag): string {
  if (tag.kind === 'SPECIALTY') {
    return SPECIALTY_PALETTE[hashId(tag.id) % SPECIALTY_PALETTE.length];
  }
  return KIND_CLASS[tag.kind];
}

// Amenities get a small icon so they're recognizable at a glance.
const AMENITY_ICON: Record<string, LucideIcon> = {
  'walk-ins': DoorOpen,
  'online-booking': CalendarCheck,
  'product-recs': ShoppingBag,
  wifi: Wifi,
  'card-payments': CreditCard,
  parking: SquareParking,
  refreshments: Coffee,
};

export function TagPill({ tag, matched, selected, onClick, onLongPress }: TagPillProps) {
  const longPress = useLongPress(() => onLongPress?.(tag));

  const stateClass = selected
    ? 'tag-pill-selected'
    : matched
      ? 'tag-pill-matched'
      : 'tag-pill-default';
  const AmenityIcon = tag.kind === 'AMENITY' ? AMENITY_ICON[tag.id] : undefined;

  const handlers = onLongPress
    ? {
        onPointerDown: longPress.onPointerDown,
        onPointerUp: longPress.onPointerUp,
        onPointerLeave: longPress.onPointerLeave,
        onPointerCancel: longPress.onPointerCancel,
        onContextMenu: longPress.onContextMenu,
      }
    : {};

  return (
    <span
      className={`tag tag-pill ${colorClassFor(tag)} ${stateClass}`}
      role={onClick || onLongPress ? 'button' : undefined}
      tabIndex={onClick || onLongPress ? 0 : undefined}
      onClick={() => {
        if (longPress.didLongPress()) return;
        onClick?.(tag);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick?.(tag);
        }
      }}
      {...handlers}
    >
      {selected && <span className="mr-1">✓</span>}
      {AmenityIcon && <AmenityIcon size={12} className="mr-1" style={{ verticalAlign: '-1px' }} />}
      {tag.label}
    </span>
  );
}
