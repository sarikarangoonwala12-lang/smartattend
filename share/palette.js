// Colour maths for the Share Your Journey card kit.
// Mirrors the Naam Jap Counter helpers: hexToHsv, adjustColor, withAlpha, grey.

const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const round = (v) => Math.max(0, Math.min(255, Math.floor(v + 0.5 - 1e-9)));
const hex2 = (v) => round(v).toString(16).padStart(2, '0');

export function parseHex(hex) {
  let h = String(hex || '').trim().replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  if (h.length === 8) h = h.slice(0, 6);
  if (!/^[0-9a-fA-F]{6}$/.test(h)) h = 'A78BFA';
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

export function toHex([r, g, b]) {
  return '#' + hex2(r) + hex2(g) + hex2(b);
}

export function hexToHsv(hex) {
  const [r0, g0, b0] = parseHex(hex);
  const r = r0 / 255, g = g0 / 255, b = b0 / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h /= 6;
    if (h < 0) h += 1;
  }
  const s = max === 0 ? 0 : d / max;
  return { h, s, v: max };
}

export function hsvToRgb(h, s, v) {
  h = ((h % 1) + 1) % 1;
  const i = Math.floor(h * 6), f = h * 6 - i;
  const p = v * (1 - s), q = v * (1 - f * s), t = v * (1 - (1 - f) * s);
  let r, g, b;
  switch (i % 6) {
    case 0: r = v; g = t; b = p; break;
    case 1: r = q; g = v; b = p; break;
    case 2: r = p; g = v; b = t; break;
    case 3: r = p; g = q; b = v; break;
    case 4: r = t; g = p; b = v; break;
    default: r = v; g = p; b = q;
  }
  return [r * 255, g * 255, b * 255];
}

export function adjustColor(hex, { hueShift = 0, s, sScale, v, vScale } = {}) {
  const c = hexToHsv(hex);
  const hh = ((c.h + hueShift) % 1 + 1) % 1;
  const ss = clamp(s != null ? s : c.s * (sScale != null ? sScale : 1));
  const vv = clamp(v != null ? v : c.v * (vScale != null ? vScale : 1));
  return toHex(hsvToRgb(hh, ss, vv));
}

export function withAlpha(hex, a) {
  const [r, g, b] = parseHex(hex);
  return '#' + hex2(r) + hex2(g) + hex2(b) + hex2(clamp(a) * 255);
}

export function grey(level, a) {
  const g = hex2(clamp(level) * 255);
  return '#' + g + g + g + (a != null ? hex2(clamp(a) * 255) : '');
}

export const WHITE = '#FFFFFF';
export const whiteA = (a) => withAlpha(WHITE, a);

export const ACCENTS = [
  ['theme', 'App Theme', null],
  ['gold', 'Gold', '#CC9E33'],
  ['kumkum', 'Kumkum', '#D6294A'],
  ['lotus', 'Lotus', '#E3619E'],
  ['peacock', 'Peacock', '#0D859E'],
  ['tulsi', 'Tulsi', '#33945C'],
];

// The app accent that "App Theme" resolves to. SmartAttend's own accent is the
// indigo used by the app chrome, so App Theme follows it.
export const APP_THEME_ACCENT = '#6C5CE7';

export function accentHex(id) {
  const row = ACCENTS.find((a) => a[0] === id);
  return (row && row[2]) || APP_THEME_ACCENT;
}

export function paletteFor(style, accent, opts = {}) {
  const hex = accent || APP_THEME_ACCENT;
  const { s, v } = hexToHsv(hex);

  if (style === 'mono') {
    return {
      base: grey(0.045), isLight: false, grainOpacity: 0.08,
      blobs: [whiteA(0.22), whiteA(0.12), grey(0.55, 0.18), whiteA(0.08)],
      ink: WHITE, inkSecondary: whiteA(0.7), inkTertiary: whiteA(0.46),
      accent: WHITE, accentEnd: grey(0.82),
      unlit: whiteA(0.14), panelFill: whiteA(0.07),
      panelStroke: [whiteA(0.36), whiteA(0.05), whiteA(0.08)],
      storyTop: grey(0.16), storyBottom: grey(0.045),
    };
  }

  if (style === 'duo') {
    // The Message-off Journey card keeps the Duo palette it shipped with.
    if (!opts.duoReference) {
      const sl = Math.max(0.45, s);
      const L = adjustColor(hex, { s: Math.min(1, 1.05 * sl), v: 0.3 });
      return {
        base: adjustColor(hex, { s: 0.075, v: 0.975 }), isLight: true, grainOpacity: 0.07,
        blobs: [
          withAlpha(adjustColor(hex, { s: 0.55 * sl, v: 0.96 }), 0.55),
          withAlpha(adjustColor(hex, { s: 0.35 * sl, v: 1 }), 0.7),
          withAlpha(L, 0.1),
          whiteA(0.7),
        ],
        ink: L, inkSecondary: withAlpha(L, 0.72), inkTertiary: withAlpha(L, 0.5),
        accent: L, accentEnd: adjustColor(hex, { s: sl, v: 0.62 }),
        unlit: withAlpha(L, 0.13), panelFill: whiteA(0.42),
        panelStroke: [whiteA(0.95), withAlpha(L, 0.06), withAlpha(L, 0.12)],
        storyTop: adjustColor(hex, { s: 0.3 * sl, v: 0.95 }),
        storyBottom: adjustColor(hex, { s: 0.55 * sl, v: 0.85 }),
      };
    }
    // Measured off the reference Duo card: deep navy ink (#171C4B) on periwinkle
    // paper. That card sits about 12 degrees bluer than the app accent, so the
    // whole Duo surface is turned that far round the wheel.
    const H = adjustColor(hex, { hueShift: -0.035 });
    const s0 = Math.max(0.45, hexToHsv(H).s);
    const D = adjustColor(H, { s: 0.74, v: 0.29 });
    return {
      base: adjustColor(H, { s: 0.14, v: 0.93 }), isLight: true, grainOpacity: 0.09,
      blobs: [
        withAlpha(adjustColor(H, { s: 0.09, v: 0.95 }), 0.6),
        withAlpha(adjustColor(H, { s: 0.12, v: 0.94 }), 0.6),
        withAlpha(D, 0.07),
        whiteA(0.3),
      ],
      markGlow: 'white',
      ink: D,
      // The reference sets its secondary text as a desaturated slate rather than
      // a transparent ink, so these are mixed from the hue at lower saturation.
      inkSecondary: adjustColor(H, { s: 0.43, v: 0.295 }),
      inkMuted: adjustColor(H, { s: 0.25, v: 0.48 }),
      inkTertiary: adjustColor(H, { s: 0.27, v: 0.65 }),
      accent: D, accentEnd: adjustColor(H, { s: s0, v: 0.62 }),
      unlit: withAlpha(D, 0.13), panelFill: whiteA(0.45),
      panelStroke: [whiteA(0.95), withAlpha(D, 0.06), withAlpha(D, 0.14)],
      storyTop: adjustColor(H, { s: 0.3 * s0, v: 0.95 }),
      storyBottom: adjustColor(H, { s: 0.55 * s0, v: 0.85 }),
    };
  }

  const s0 = Math.max(0.55, s);
  const M = adjustColor(hex, { s: s0, v: Math.max(0.75, v) });
  return {
    base: adjustColor(M, { s: Math.min(1, 1.05 * s0), v: 0.13 }), isLight: false, grainOpacity: 0.11,
    blobs: [
      withAlpha(adjustColor(M, { v: 0.92 }), 0.95),
      withAlpha(adjustColor(M, { hueShift: 0.075, sScale: 0.95, v: 0.9 }), 0.8),
      withAlpha(adjustColor(M, { hueShift: -0.085, v: 0.78 }), 0.85),
      withAlpha(adjustColor(M, { hueShift: 0.03, sScale: 0.55, v: 1 }), 0.55),
    ],
    ink: WHITE, inkSecondary: whiteA(0.74), inkTertiary: whiteA(0.5),
    accent: adjustColor(M, { sScale: 0.45, v: 1 }), accentEnd: WHITE,
    unlit: whiteA(0.16), panelFill: whiteA(0.09),
    panelStroke: [whiteA(0.42), whiteA(0.06), whiteA(0.16)],
    storyTop: adjustColor(M, { v: 0.42 }), storyBottom: adjustColor(M, { s: Math.min(1, 1.05 * s0), v: 0.13 }),
  };
}

export const BLOB_VARIANTS = [
  [[0.05, 0.02, 0.85, 0], [1, 0.3, 0.7, 1], [0.2, 0.95, 0.75, 2], [0.75, 0.7, 0.45, 3]],
  [[0.95, 0, 0.85, 0], [0, 0.45, 0.7, 2], [0.85, 1, 0.8, 1], [0.35, 0.25, 0.4, 3]],
  [[0.5, -0.05, 0.9, 0], [0, 0.75, 0.7, 0], [1, 0.85, 0.7, 2], [0.6, 0.45, 0.35, 3]],
];
