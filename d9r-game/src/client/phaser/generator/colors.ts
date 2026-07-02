/**
 * Color palettes for the corporate-fantasy RPG character generator.
 *
 * Defines skin tones, hair colors, eye colors, suit color swatches, and
 * role-to-color mappings used when building a CharPalette from a CharConfig.
 */

import { CharConfig, CharPalette, SuitColor as SuitColorVariant } from './types';
import { SeededRand } from './rand';

// ---------------------------------------------------------------------------
// Local suit-color vocabulary (used by SUIT_COLOR_MAP and ROLE_PRIMARY_COLORS)
// ---------------------------------------------------------------------------

/** Canonical suit-color keys used internally by this module. */
export type SuitColor =
  | 'red'
  | 'blue'
  | 'black'
  | 'white'
  | 'yellow'
  | 'gray'
  | 'purple'
  | 'green';

// ---------------------------------------------------------------------------
// Skin tones — 8 values from light to dark
// ---------------------------------------------------------------------------

export const SKIN_TONES: string[] = [
  '#FDDBB4', // ivory / very light
  '#F5C89A', // light peach
  '#E8B074', // light-medium warm
  '#D4956A', // medium warm
  '#C07840', // medium tan
  '#A05830', // tan / olive
  '#7A3E20', // deep brown
  '#4A2212', // dark brown
];

// ---------------------------------------------------------------------------
// Hair colors — 12 values (natural + fantasy)
// ---------------------------------------------------------------------------

export const HAIR_COLORS: string[] = [
  '#3D1F0F', // dark brown
  '#1A1A1A', // black
  '#8B4513', // auburn
  '#C8A050', // blonde
  '#C0C0C0', // silver
  '#F5F5F5', // white
  '#8B2222', // red
  '#1C1C3D', // blue-black
  '#2E8B57', // green-teal
  '#7B3FA0', // purple
  '#D4870A', // orange-gold
  '#E8E8F5', // white-platinum
];

// ---------------------------------------------------------------------------
// Eye colors — 10 values
// ---------------------------------------------------------------------------

export const EYE_COLORS: string[] = [
  '#6B3A2A', // brown
  '#228B22', // green
  '#4169E1', // blue
  '#808080', // gray
  '#8B7355', // hazel
  '#D4870A', // amber
  '#8A2BE2', // violet
  '#DC143C', // red
  '#DAA520', // gold
  '#C0C0C8', // silver
];

// ---------------------------------------------------------------------------
// Suit color map
// ---------------------------------------------------------------------------

export const SUIT_COLOR_MAP: Record<
  SuitColor,
  { base: string; light: string; dark: string; accent: string }
> = {
  red:    { base: '#8B2020', light: '#C04040', dark: '#5A1010', accent: '#FFD700' },
  blue:   { base: '#1A3A6B', light: '#2E5FA8', dark: '#0F2040', accent: '#87CEEB' },
  black:  { base: '#1A1A1A', light: '#3A3A3A', dark: '#0A0A0A', accent: '#C0C0C0' },
  white:  { base: '#F0F0F0', light: '#FFFFFF', dark: '#C8C8C8', accent: '#808080' },
  yellow: { base: '#C8A800', light: '#E8C840', dark: '#806800', accent: '#FFFFFF' },
  gray:   { base: '#5A5A5A', light: '#808080', dark: '#303030', accent: '#C0C0C0' },
  purple: { base: '#4A1A6B', light: '#7A3AA8', dark: '#2A0A40', accent: '#DDA0DD' },
  green:  { base: '#1A5A30', light: '#2E8A50', dark: '#0A3018', accent: '#90EE90' },
};

// ---------------------------------------------------------------------------
// Role → primary suit color
// ---------------------------------------------------------------------------

export const ROLE_PRIMARY_COLORS: Record<string, SuitColor> = {
  'frontend-developer':     'purple',
  'backend-developer':      'blue',
  'devops-engineer':        'gray',
  'qa-tester':              'green',   // closest match to role identity color
  'security-engineer':      'black',
  'data-engineer':          'blue',
  'product-owner':          'yellow',
  'project-manager':        'yellow',
  'tech-lead':              'blue',
  'engineering-manager':    'blue',
  'director-of-engineering':'red',
  'cco':                    'red',
  'secretary':              'gray',
  'security':               'black',
};

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

/** Translate the types.ts SuitColor variant into the local SuitColor key. */
const SUIT_COLOR_REMAP: Record<SuitColorVariant, SuitColor> = {
  charcoal:     'gray',
  navy:         'blue',
  black:        'black',
  grey:         'gray',
  brown:        'gray',
  tan:          'white',
  white:        'white',
  burgundy:     'red',
  forest_green: 'green',
  royal_blue:   'blue',
  gold:         'yellow',
  silver:       'gray',
};

/** Darken a CSS hex color by `factor` (0–1). */
function darken(hex: string, factor: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const ch = (c: number): string =>
    Math.max(0, Math.round(c * (1 - factor))).toString(16).padStart(2, '0');
  return `#${ch(r)}${ch(g)}${ch(b)}`;
}

/** Lighten a CSS hex color by `factor` (0–1). */
function lighten(hex: string, factor: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const ch = (c: number): string =>
    Math.min(255, Math.round(c + (255 - c) * factor)).toString(16).padStart(2, '0');
  return `#${ch(r)}${ch(g)}${ch(b)}`;
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Build a complete CharPalette from a CharConfig.
 *
 * - Skin tone variants are derived by darkening / lightening cfg.skinTone.
 * - Hair dark tone is derived from cfg.hairColor.
 * - Suit swatches come from SUIT_COLOR_MAP, keyed via cfg.suitColor.
 * - Shirt defaults to off-white; tie and outline are derived from the suit.
 */
export function buildPalette(cfg: CharConfig): CharPalette {
  const skin = cfg.skinTone;
  const suitKey: SuitColor = SUIT_COLOR_REMAP[cfg.suitColor] ?? 'gray';
  const suitEntry = SUIT_COLOR_MAP[suitKey];

  return {
    skin,
    skinMid:     darken(skin, 0.10),
    skinDark:    darken(skin, 0.28),
    skinLight:   lighten(skin, 0.20),
    hair:        cfg.hairColor,
    hairDark:    darken(cfg.hairColor, 0.32),
    eye:         cfg.eyeColor,
    suit:        suitEntry.base,
    suitLight:   suitEntry.light,
    suitDark:    suitEntry.dark,
    suitAccent:  suitEntry.accent,
    shirt:       '#F8F8F8',
    tie:         suitEntry.accent,
    outline:     '#1A1A1A',
  };
}

/**
 * Pick a random skin tone, hair color, and eye color using a SeededRand.
 * Useful for procedurally generating character appearances.
 */
export function randomPalette(
  rand: SeededRand,
): { skinTone: string; hairColor: string; eyeColor: string } {
  return {
    skinTone:  rand.pick(SKIN_TONES),
    hairColor: rand.pick(HAIR_COLORS),
    eyeColor:  rand.pick(EYE_COLORS),
  };
}
