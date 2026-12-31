/**
 * NOVAPLAY SpaceBackground — static decorative data.
 * Seeded PRNG => identical output on server and client (no hydration mismatch).
 */

const mulberry32 = (seed) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const rand = mulberry32(20260714);
const range = (min, max) => min + rand() * (max - min);
const round = (n, d = 2) => Number(n.toFixed(d));
const pick = (list) => list[Math.floor(rand() * list.length)];

const DOT_COLORS = ['#00d6c4', '#19e3cf', '#2ee6d6', '#5eead4', '#22d3ee', '#ffc83d'];
const STAR_COLORS = ['#ffd54a', '#ffc83d', '#ffe08a', '#ffd54a', '#2ee6d6', '#67e8f9', '#a5f3fc'];
const GOLD_COLORS = ['#ffc933', '#ffd75e', '#ffb703', '#ffe08a'];

/** Tiny glowing turquoise dots (the original dotted look). */
export const DOTS = Array.from({ length: 46 }, (_, id) => ({
  id,
  x: round(range(1, 99)),
  y: round(range(1, 99)),
  size: round(range(1, 2.8)),
  color: id % 6 === 0 ? pick(GOLD_COLORS) : pick(DOT_COLORS),
  opacity: round(range(0.45, 0.9)),
  duration: round(range(4, 10), 1),
  delay: round(range(0, 10), 1),
}));

/** Four-point twinkling stars. */
export const STARS = Array.from({ length: 18 }, (_, id) => ({
  id,
  x: round(range(2, 98)),
  y: round(range(2, 98)),
  size: round(range(8, 15), 1),
  color: id % 3 === 1 ? pick(GOLD_COLORS) : pick(STAR_COLORS),
  minOpacity: round(range(0.12, 0.3)),
  maxOpacity: round(range(0.7, 1)),
  duration: round(range(3, 7.5), 1),
  delay: round(range(0, 7), 1),
  glow: id % 4 === 0,
}));

/** Very faint blurred horizontal rounded shapes from the original reference. */
export const PILLS = [
  { id: 0, x: 6, y: 18, w: 190, h: 20 },
  { id: 1, x: 62, y: 11, w: 240, h: 24 },
  { id: 2, x: 74, y: 44, w: 170, h: 18 },
  { id: 3, x: 12, y: 52, w: 220, h: 22 },
  { id: 4, x: 38, y: 74, w: 260, h: 26 },
  { id: 5, x: 70, y: 86, w: 180, h: 20 },
];

/** Dark staggered rounded bars (from the original reference image). */
export const BAR_CLUSTERS = [
  { id: 0, side: 'right', y: 13, widths: [70, 140, 100, 170, 120, 90] },
  { id: 1, side: 'left', y: 56, widths: [150, 100, 190, 120, 80], hideOnMobile: true },
  { id: 2, side: 'right', y: 74, widths: [130, 190, 110, 160], hideOnMobile: true },
];

/**
 * Small realistic planets (solar-system inspired) + two teal ones.
 * surface: 'craters' | 'banded' | 'plain'
 * c1 = light accent, c2 = base body, c3 = dark accent
 */
export const PLANETS = [
  {
    id: 'teal-ice', surface: 'craters', cap: true, ring: null,
    x: 6, y: 12, size: 76,
    c1: '#1fb2ba', c2: '#10808a', c3: '#0a5560', glow: 'rgba(34, 211, 238, 0.35)',
    floatDuration: 11, amp: 10, swayDuration: 15, swayDeg: 4, spinDuration: 90, delay: 0,
  },
  {
    id: 'saturn', surface: 'banded', cap: false, ring: '#e9d3a0', tilt: -18,
    x: 84, y: 16, size: 56,
    c1: '#f6e3b4', c2: '#d9b878', c3: '#b08a4f', glow: 'rgba(255, 200, 90, 0.28)',
    floatDuration: 9, amp: 9, swayDuration: 13, swayDeg: 5, spinDuration: 80, delay: 2,
  },
  {
    id: 'mars', surface: 'craters', cap: false, ring: null,
    x: 92, y: 44, size: 30,
    c1: '#e07b39', c2: '#c1440e', c3: '#7d2a08', glow: 'rgba(255, 110, 60, 0.3)',
    floatDuration: 8, amp: 6, swayDuration: 12, swayDeg: 4, spinDuration: 75, delay: 3,
  },
  {
    id: 'jupiter', surface: 'banded', cap: false, ring: null,
    x: 4, y: 62, size: 68,
    c1: '#f4e1c0', c2: '#d8a468', c3: '#a8562c', glow: 'rgba(255, 170, 90, 0.28)',
    floatDuration: 13, amp: 12, swayDuration: 18, swayDeg: 3, spinDuration: 100, delay: 5,
  },
  {
    id: 'earth', surface: 'plain', cap: false, ring: null,
    x: 88, y: 70, size: 38,
    c1: '#3fae55', c2: '#1d70c2', c3: '#e8f6ff', glow: 'rgba(90, 170, 255, 0.3)',
    floatDuration: 7.5, amp: 7, swayDuration: 11, swayDeg: 5, spinDuration: 60, delay: 1,
  },
  {
    id: 'venus', surface: 'plain', cap: false, ring: null,
    x: 46, y: 90, size: 34,
    c1: '#f6dca0', c2: '#e8b86a', c3: '#c98a3c', glow: 'rgba(255, 200, 120, 0.28)',
    floatDuration: 10, amp: 8, swayDuration: 16, swayDeg: 4, spinDuration: 85, delay: 4,
  },
  {
    id: 'neptune', surface: 'banded', cap: false, ring: null,
    x: 60, y: 7, size: 28,
    c1: '#8bbcf5', c2: '#3a7bd5', c3: '#1f4fa0', glow: 'rgba(90, 150, 255, 0.3)',
    floatDuration: 6.5, amp: 5, swayDuration: 9, swayDeg: 5, spinDuration: 55, delay: 6,
    hideOnMobile: true,
  },
  {
    id: 'teal-ringed', surface: 'plain', cap: false, ring: '#8ff0e6', tilt: 16,
    x: 22, y: 86, size: 40,
    c1: '#5eead4', c2: '#1fc3d6', c3: '#0e8fa3', glow: 'rgba(34, 211, 238, 0.4)',
    floatDuration: 8, amp: 8, swayDuration: 12, swayDeg: 5, spinDuration: 70, delay: 2,
    hideOnMobile: true,
  },
  {
    id: 'mercury', surface: 'craters', cap: false, ring: null,
    x: 24, y: 36, size: 22,
    c1: '#b9b2a8', c2: '#8d867c', c3: '#5f5a52', glow: 'rgba(200, 190, 170, 0.2)',
    floatDuration: 6, amp: 5, swayDuration: 9, swayDeg: 4, spinDuration: 50, delay: 7,
    hideOnMobile: true,
  },
];