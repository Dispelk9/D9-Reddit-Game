/**
 * factory.ts — Main orchestrator for the corporate-fantasy RPG character renderer.
 *
 * Canvas: 512×512. Character 440 px tall, centered at x=256, top at y=36.
 *
 * Draw order:
 *   1.  clearRect
 *   2.  drawAura          — background glow
 *   3.  drawHairBack      — long hair behind body
 *   4.  drawBodyBase      — skin body + head shape
 *   5.  drawSuit          — clothing
 *   6.  drawNeck          — neck above collar
 *   7.  drawEars          — ears on head sides
 *   8.  drawHorns         — horns if any
 *   9.  drawHairFront     — hair front layers
 *   10. drawFace          — eyes, nose, mouth, brows, facial hair
 *   11. drawAccessories   — accessories
 *   12. drawWeapons       — weapons if any
 *   13. drawMagicEffect   — element magic
 *   14. drawRarityShine   — rarity glow
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

import type { CharConfig, DrawableChar } from './types';

// ---------------------------------------------------------------------------
// Skeleton + palette builders
// ---------------------------------------------------------------------------

import { buildSkeleton, drawBodyBase, drawNeck } from './body';
import { buildPalette } from './colors';

// ---------------------------------------------------------------------------
// Drawing modules
// ---------------------------------------------------------------------------

import { drawHairBack, drawHairFront } from './hair';
import { drawFace } from './face';
import { drawEars, drawHorns } from './ears';
import { drawSuit } from './suits';
import { drawAccessories, drawWeapons } from './accessories';
import { drawAura, drawMagicEffect, drawRarityShine } from './effects';

// ---------------------------------------------------------------------------
// Role catalogue
// ---------------------------------------------------------------------------

import { ALL_ROLES } from './roles';

// ---------------------------------------------------------------------------
// Default config — used as a fallback for unknown role IDs / titles
// ---------------------------------------------------------------------------

const DEFAULT_CONFIG: CharConfig = {
  race: 'human',
  gender: 'nonbinary',
  body: 'average',
  hairStyle: 0,
  eyeStyle: 0,
  eyebrowStyle: 0,
  facialHair: 'none',
  hornStyle: 'none',
  suitVariant: 'blazer_casual',
  suitColor: 'grey',
  accessories: ['badge'],
  weapons: [],
  element: 'none',
  auraColor: 'none',
  pose: 'idle',
  rarity: 'common',
  skinTone: '#E8B074',
  hairColor: '#3D1F0F',
  eyeColor: '#6B3A2A',
};

// ---------------------------------------------------------------------------
// drawCharacter — core renderer, 512×512 canvas
// ---------------------------------------------------------------------------

/**
 * Renders a complete character into an existing 512×512 CanvasRenderingContext2D.
 *
 * The function is intentionally stateless — it derives all geometry from the
 * CharConfig on every call, so the same context can be reused across frames
 * or for sprite-sheet generation.
 *
 * Draw order follows the z-layer contract documented in the module header.
 */
export function drawCharacter(
  ctx: CanvasRenderingContext2D,
  cfg: CharConfig,
  armsUp = false
): void {
  // Build geometry + colour palette from config
  const sk = buildSkeleton(cfg.race, cfg.body, cfg.gender);
  const pal = buildPalette(cfg);

  // 1. Clear canvas
  ctx.clearRect(0, 0, 512, 512);

  // 2. Background aura glow (behind everything)
  drawAura(ctx, sk, cfg);

  // 3. Back hair (behind face and body)
  drawHairBack(ctx, sk, pal, cfg);

  // 4. Skin body base: head shape, neck placeholder, visible hands
  drawBodyBase(ctx, sk, pal, cfg, armsUp);

  // 5. Suit: trousers, boots, jacket body, arms, shirt, tie, lapels
  drawSuit(ctx, sk, pal, cfg, armsUp);

  // 6. Neck above collar (drawn after suit so it sits on top of the collar)
  drawNeck(ctx, sk, pal);

  // 7. Ears (race-specific shapes at the sides of the head)
  drawEars(ctx, sk, pal, cfg);

  // 8. Horns (tiefling / fantasy races; no-op when hornStyle === 'none')
  drawHorns(ctx, sk, pal, cfg);

  // 9. Front hair layer (drawn after ears/horns so it overlaps them naturally)
  drawHairFront(ctx, sk, pal, cfg);

  // 10. Face features: eyebrows, eyes, nose, mouth, facial hair
  drawFace(ctx, sk, pal, cfg);

  // 11. Accessories (glasses, badge, watch, briefcase, …)
  drawAccessories(ctx, sk, pal, cfg, armsUp);

  // 12. Weapons (staff, sword, tome, laptop, …)
  drawWeapons(ctx, sk, pal, cfg, armsUp);

  // 13. Element magic visual effect
  drawMagicEffect(ctx, sk, cfg);

  // 14. Rarity shine / glow overlay
  drawRarityShine(ctx, sk, cfg);
}

// ---------------------------------------------------------------------------
// createCharCanvas — convenience factory for offscreen canvases
// ---------------------------------------------------------------------------

/**
 * Creates a fresh 512×512 HTMLCanvasElement, renders the character into it,
 * and returns the element.
 *
 * Useful for generating sprites, thumbnails, or Phaser textures without
 * supplying an existing canvas.
 */
export function createCharCanvas(
  cfg: CharConfig,
  armsUp = false
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error(
      'factory: could not get 2D context from newly created canvas'
    );
  }

  drawCharacter(ctx, cfg, armsUp);
  return canvas;
}

// ---------------------------------------------------------------------------
// Internal: build a DrawableChar from an arbitrary CharConfig
// ---------------------------------------------------------------------------

function makeDrawable(cfg: CharConfig): DrawableChar {
  return {
    config: cfg,
    render(ctx: CanvasRenderingContext2D): void {
      drawCharacter(ctx, cfg);
    },
  };
}

// ---------------------------------------------------------------------------
// createRole — look up by roleId
// ---------------------------------------------------------------------------

/**
 * Returns a DrawableChar for the given roleId.
 *
 * The lookup is case-sensitive and matches the `id` field on RoleConfig
 * entries in ALL_ROLES. If no match is found, a default human intern
 * config is used so callers always receive a valid DrawableChar.
 *
 * @param roleId - e.g. 'frontend-developer', 'tech-lead', 'cco'
 */
export function createRole(roleId: string): DrawableChar {
  const found = ALL_ROLES.find((r) => r.id === roleId);
  return makeDrawable(found ? found.config : DEFAULT_CONFIG);
}

// ---------------------------------------------------------------------------
// createRoleByTitle — look up by human-readable title
// ---------------------------------------------------------------------------

/**
 * Returns a DrawableChar for the given role title.
 *
 * Matching is case-insensitive and trims surrounding whitespace.
 * Falls back to the default human intern config when no match is found.
 *
 * @param title - e.g. 'Tech Lead', 'QA Tester', 'Chief Chaos Officer'
 */
export function createRoleByTitle(title: string): DrawableChar {
  const needle = title.trim().toLowerCase();
  const found = ALL_ROLES.find((r) => r.title.toLowerCase() === needle);
  return makeDrawable(found ? found.config : DEFAULT_CONFIG);
}
