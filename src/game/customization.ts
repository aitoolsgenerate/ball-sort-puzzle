import { BALL_COLORS, BallColorDef } from './data';
import {
  BallColorId,
  BallPaletteId,
  BallShapeId,
  MusicTrackId,
} from './types';

export interface BallShapeDef {
  id: BallShapeId;
  name: string;
  description: string;
}

export const BALL_SHAPES: BallShapeDef[] = [
  { id: 'sphere', name: 'Sphere', description: 'Classic glossy round ball' },
  { id: 'cube', name: 'Soft Cube', description: 'Rounded 3D jewel block' },
  { id: 'diamond', name: 'Diamond', description: 'Cut faceted gem shape' },
  { id: 'heart', name: 'Heart', description: 'Sweet glossy heart token' },
  { id: 'star', name: 'Star', description: 'Five-point shiny star' },
  { id: 'hexagon', name: 'Hexagon', description: 'Sleek honeycomb tile' },
];

export interface BallPaletteDef {
  id: BallPaletteId;
  name: string;
  description: string;
  colors: Partial<Record<BallColorId, string>>;
}

export const BALL_PALETTES: BallPaletteDef[] = [
  {
    id: 'classic',
    name: 'Classic Vibrant',
    description: 'Bold, crisp arcade colors',
    colors: {},
  },
  {
    id: 'pastel',
    name: 'Pastel Dream',
    description: 'Soft macaron & candy tones',
    colors: {
      red: '#fb7185',
      blue: '#60a5fa',
      green: '#4ade80',
      yellow: '#fde047',
      purple: '#c084fc',
      pink: '#f472b6',
      orange: '#fdba74',
      cyan: '#67e8f9',
      white: '#f8fafc',
      black: '#52525b',
      brown: '#c2855c',
      lightGreen: '#bef264',
      darkBlue: '#6366f1',
      golden: '#fcd34d',
    },
  },
  {
    id: 'neon',
    name: 'Neon Electric',
    description: 'High-energy luminous pop',
    colors: {
      red: '#ff1744',
      blue: '#2979ff',
      green: '#00e676',
      yellow: '#ffea00',
      purple: '#d500f9',
      pink: '#ff4081',
      orange: '#ff9100',
      cyan: '#00e5ff',
      white: '#e0f7fa',
      black: '#37474f',
      brown: '#ff6e40',
      lightGreen: '#c6ff00',
      darkBlue: '#3d5afe',
      golden: '#ffc400',
    },
  },
  {
    id: 'jewel',
    name: 'Royal Jewel',
    description: 'Rich ruby, sapphire & emerald',
    colors: {
      red: '#be123c',
      blue: '#1d4ed8',
      green: '#047857',
      yellow: '#eab308',
      purple: '#6d28d9',
      pink: '#db2777',
      orange: '#ea580c',
      cyan: '#0e7490',
      white: '#e2e8f0',
      black: '#1f2937',
      brown: '#78350f',
      lightGreen: '#4d7c0f',
      darkBlue: '#1e3a8a',
      golden: '#d97706',
    },
  },
  {
    id: 'sunset',
    name: 'Warm Sunset',
    description: 'Cozy coral, amber & dusk hues',
    colors: {
      red: '#e11d48',
      blue: '#4f46e5',
      green: '#0d9488',
      yellow: '#fbbf24',
      purple: '#a21caf',
      pink: '#fb7185',
      orange: '#f97316',
      cyan: '#22d3ee',
      white: '#fef3c7',
      black: '#312e81',
      brown: '#b45309',
      lightGreen: '#84cc16',
      darkBlue: '#3730a3',
      golden: '#f59e0b',
    },
  },
  {
    id: 'contrast',
    name: 'High Contrast',
    description: 'Ultra-distinct accessible set',
    colors: {
      red: '#dc2626',
      blue: '#2563eb',
      green: '#16a34a',
      yellow: '#facc15',
      purple: '#9333ea',
      pink: '#f43f5e',
      orange: '#f97316',
      cyan: '#06b6d4',
      white: '#ffffff',
      black: '#18181b',
      brown: '#7c2d12',
      lightGreen: '#a3e635',
      darkBlue: '#1e3a8a',
      golden: '#fbbf24',
    },
  },
];

export interface MusicTrackDef {
  id: MusicTrackId;
  name: string;
  subtitle: string;
  bpm: number;
}

export const MUSIC_TRACKS: MusicTrackDef[] = [
  { id: 'musicbox', name: 'Music Box', subtitle: 'Dreamy celesta & twinkling notes', bpm: 78 },
  { id: 'piano', name: 'Calm Piano', subtitle: 'Warm relaxing chord progressions', bpm: 66 },
  { id: 'lofi', name: 'Lo-Fi Chill', subtitle: 'Soft mellow groove with warm bass', bpm: 84 },
  { id: 'bells', name: 'Holiday Bells', subtitle: 'Cheerful sparkling winter melody', bpm: 92 },
  { id: 'ambient', name: 'Cosmic Pad', subtitle: 'Floating atmospheric synth harmonies', bpm: 54 },
];

// Color utilities for deriving highlight/shadow/glow from any hex color
function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const clean = hex.replace('#', '').trim();
  if (clean.length !== 6) return null;
  const num = parseInt(clean, 16);
  if (Number.isNaN(num)) return null;
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((x) => x.toString(16).padStart(2, '0'))
      .join('')
  );
}

function mixHex(a: string, b: string, amount: number): string {
  const ra = hexToRgb(a);
  const rb = hexToRgb(b);
  if (!ra || !rb) return a;
  return rgbToHex(
    ra.r + (rb.r - ra.r) * amount,
    ra.g + (rb.g - ra.g) * amount,
    ra.b + (rb.b - ra.b) * amount
  );
}

function luminance(hex: string): number {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0.5;
  return (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
}

export function resolveBallColor(
  colorId: BallColorId,
  paletteId: BallPaletteId = 'classic',
  customColors: Partial<Record<BallColorId, string>> = {}
): BallColorDef {
  const baseDef = BALL_COLORS[colorId];
  if (colorId === 'rainbow') return baseDef;

  const palette = BALL_PALETTES.find((p) => p.id === paletteId);
  const overrideHex = customColors[colorId] ?? palette?.colors[colorId];
  if (!overrideHex) return baseDef;

  const rgb = hexToRgb(overrideHex);
  if (!rgb) return baseDef;

  const highlight = mixHex(overrideHex, '#ffffff', 0.68);
  const shadow = mixHex(overrideHex, '#05070e', 0.55);
  const rim = mixHex(overrideHex, '#ffffff', 0.38);
  const glow = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.55)`;
  const textOnBall = luminance(overrideHex) > 0.66 ? '#0f172a' : '#ffffff';

  return {
    ...baseDef,
    base: overrideHex,
    highlight,
    shadow,
    rim,
    glow,
    textOnBall,
  };
}
