import { tagById } from './tags';

// ---------------------------------------------------------------------------
// Deterministic, locally-generated placeholder "photo" cards (inline SVG data
// URIs) for styles/business photos. No network/third-party image service is
// used here: hand-testing a free keyword stock-photo API (LoremFlickr) showed
// it frequently returns completely unrelated photos (dogs, cars, bowling
// alleys, statues...) even for broad, common tags, and the same tag returns
// wildly different — often irrelevant — results at different `lock` values.
// That makes it unsuitable for a polished mockup, so instead each tag/style
// gets a themed gradient card with its label rendered directly on it. This
// guarantees the card always correctly represents its style/service, at the
// cost of not being real photography. Swap for a licensed photo library or
// real business uploads in production.
// ---------------------------------------------------------------------------

function hashString(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) >>> 0;
  }
  return h;
}

/** Deterministic warm two-tone gradient derived from a seed string + variation. */
function paletteFor(seed: string, variation: number): [string, string] {
  const hue = (hashString(seed) + variation * 11) % 360;
  const hue2 = (hue + 32) % 360;
  return [`hsl(${hue} 58% 40%)`, `hsl(${hue2} 62% 26%)`];
}

function escapeXml(str: string): string {
  return str.replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[c] ?? c,
  );
}

/** Splits a label into at most 2 roughly-balanced lines for SVG text wrapping. */
function wrapLabel(label: string): string[] {
  const words = label.split(' ');
  if (words.length <= 2) return [label];
  const mid = Math.ceil(words.length / 2);
  return [words.slice(0, mid).join(' '), words.slice(mid).join(' ')];
}

function placeholderSvg(label: string, w: number, h: number, seed: string, variation = 0): string {
  const [c1, c2] = paletteFor(seed, variation);
  const lines = wrapLabel(label);
  const fontSize = Math.max(15, Math.round(Math.min(w, h) / (lines.length > 1 ? 9 : 7.5)));
  const lineHeight = fontSize * 1.25;
  const startY = h / 2 - ((lines.length - 1) * lineHeight) / 2;
  const text = lines
    .map(
      (line, i) =>
        `<text x="50%" y="${startY + i * lineHeight}" text-anchor="middle" dominant-baseline="middle" font-family="Poppins, Arial, sans-serif" font-weight="700" font-size="${fontSize}" fill="#ffffff" style="paint-order: stroke; stroke: rgba(0,0,0,0.18); stroke-width: 3px;">${escapeXml(line)}</text>`,
    )
    .join('');
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">` +
    `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">` +
    `<stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs>` +
    `<rect width="${w}" height="${h}" fill="url(#g)"/>` +
    `<circle cx="${w * 0.85}" cy="${h * 0.16}" r="${Math.min(w, h) * 0.26}" fill="#ffffff" opacity="0.08"/>` +
    `<circle cx="${w * 0.1}" cy="${h * 0.9}" r="${Math.min(w, h) * 0.32}" fill="#000000" opacity="0.1"/>` +
    text +
    `</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

// A handful of tags for which a real, freely-licensed Wikimedia Commons photo
// was hand-verified (downloaded and visually checked) to actually depict the
// style. Wikimedia Commons search coverage for niche salon-service terms is
// very thin (most of the 26 requested categories have no relevant photo at
// all, and repeated automated queries get rate-limited), so this list is
// intentionally small — everything else falls back to the SVG placeholder.
const REAL_PHOTO_OVERRIDES: Record<string, string> = {
  cornrows:
    'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c4/Cornrow_Braid_Local_Hairstyle_in_NIGERIA.jpg/500px-Cornrow_Braid_Local_Hairstyle_in_NIGERIA.jpg',
  'box-braids':
    'https://upload.wikimedia.org/wikipedia/commons/thumb/4/46/African_girl_braids.jpg/500px-African_girl_braids.jpg',
  twists:
    'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b4/Adepa_hairstyle.jpg/500px-Adepa_hairstyle.jpg',
  'bantu-knots':
    'https://upload.wikimedia.org/wikipedia/commons/thumb/d/df/Bantu_Knots_2_-_hairstyle_-_model_Gwyneth_Ellis.jpg/500px-Bantu_Knots_2_-_hairstyle_-_model_Gwyneth_Ellis.jpg',
};

/** Real verified photo for a handful of tags, otherwise a labeled gradient card. */
export function tagImage(tagId: string, lock: number, w = 400, h = 500): string {
  const real = REAL_PHOTO_OVERRIDES[tagId];
  if (real) return real;
  const label = tagById(tagId)?.label ?? tagId.replace(/-/g, ' ');
  return placeholderSvg(label, w, h, tagId, lock);
}

/** Deterministic labeled gradient card for shop covers/backgrounds. */
export function salonImage(lock: number, w = 1200, h = 500, label = 'Kurle Salon'): string {
  return placeholderSvg(label, w, h, label, lock);
}
