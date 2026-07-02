/**
 * body.ts — Skeleton builder and skin-layer drawing for the corporate-fantasy
 * RPG character generator.
 *
 * Exported:
 *   buildSkeleton  – Computes all landmark coordinates for a character.
 *   drawNeck       – Fills the neck trapezoid with a skin gradient.
 *   drawBodyBase   – Draws the head, neck, and exposed hands beneath the suit.
 *
 * Canvas is 512 × 512 with a transparent background.
 * Characters stand on GROUND_Y = 476 and grow upward.
 */

import { Race, Gender, Body, CharConfig, Skeleton, CharPalette } from './types';

// ──────────────────────────────────────────────────────────────────────────────
// Layout constants
// ──────────────────────────────────────────────────────────────────────────────

const GROUND_Y     = 476;  // bottom of character area
const FULL_HEIGHT  = 440;  // standard height  (top y = 36, bottom y = 476)
const DWARF_HEIGHT = 320;  // 440 × 0.727 ≈ 320  (still ground-aligned)

// ──────────────────────────────────────────────────────────────────────────────
// buildSkeleton
// ──────────────────────────────────────────────────────────────────────────────

/**
 * Computes skeletal landmark coordinates from race, body type, and gender.
 *
 * Short races (dwarf / halfling / gnome) use a 320 px total height, still
 * ground-aligned at y = 476. All other races use 440 px.
 *
 * Proportions (% of totalH):
 *   head  19.5 %, neck 5 %, torso shoulder→hip 42 %,
 *   upper-arm 17.5 %, forearm 17.5 %
 *   upper-leg / lower-leg share remaining height in a 23.5 : 22 ratio.
 *
 * Width multipliers:
 *   slim 0.85, average 1.0, athletic 1.18, heavy 1.28
 *   female: shoulderW × 0.92, hipW × 1.10
 *   tiefling / dragonborn: shoulderW × 1.10
 *   dwarf: shoulderW × 1.30
 */
export function buildSkeleton(race: Race, body: Body, gender: Gender): Skeleton {
  const cx = 256;

  // ── Height ───────────────────────────────────────────────────────────────

  const isShortRace = race === 'dwarf' || race === 'halfling' || race === 'gnome';
  const totalH  = isShortRace ? DWARF_HEIGHT : FULL_HEIGHT;
  const groundY = GROUND_Y;
  const headTop = groundY - totalH;

  // ── Vertical landmarks ───────────────────────────────────────────────────

  const headH   = Math.round(totalH * 0.195);
  const headCy  = headTop + Math.round(headH / 2);

  const neckH   = Math.round(totalH * 0.05);
  const neckBot = headTop + headH + neckH;   // same as shoulderY
  const shoulderY = neckBot;

  const torsoH  = Math.round(totalH * 0.42);
  const hipY    = shoulderY + torsoH;
  const waistY  = Math.round(shoulderY + torsoH * 0.5);

  // Legs fill remaining space in the documented ratio
  const legTotalH = groundY - hipY;
  const kneeY   = Math.round(hipY + legTotalH * (23.5 / 45.5));
  const ankleY  = groundY - 8;              // 8 px foot stub

  // Arms alongside the torso (not stacked vertically)
  const elbowY  = shoulderY + Math.round(totalH * 0.175);
  const handY   = Math.min(elbowY + Math.round(totalH * 0.175), hipY + 12);

  // ── Horizontal widths ────────────────────────────────────────────────────

  const bodyMults: Record<Body, number> = {
    slim: 0.85, average: 1.0, athletic: 1.18, heavy: 1.28,
  };
  const bm  = bodyMults[body] ?? 1.0;
  const scl = totalH / FULL_HEIGHT;   // proportional scale for short races

  let shoulderW = Math.round(160 * bm * scl);
  let waistW    = Math.round(100 * bm * scl);
  let hipW      = Math.round(120 * bm * scl);
  const armW    = Math.round(22  * bm * scl);
  const legW    = Math.round(30  * bm * scl);
  let headW     = Math.round(totalH * 0.20);

  // Gender adjustments
  if (gender === 'female') {
    shoulderW = Math.round(shoulderW * 0.92);
    hipW      = Math.round(hipW      * 1.10);
  }

  // Race-specific width tweaks
  switch (race) {
    case 'tiefling':
    case 'dragonborn':
      shoulderW = Math.round(shoulderW * 1.10);  // imposing silhouette
      break;
    case 'dwarf':
      shoulderW = Math.round(shoulderW * 1.30);  // stocky
      headW     = Math.round(headW     * 1.15);  // wider square jaw
      break;
    case 'orc':
      shoulderW = Math.round(shoulderW * 1.15);  // hulking
      headW     = Math.round(headW     * 1.10);
      break;
    case 'elf':
      headW     = Math.round(headW     * 0.90);  // narrower temples
      break;
    case 'halfling':
    case 'gnome':
      headW     = Math.round(headW     * 1.08);  // proportionally big head
      break;
  }

  return {
    cx,
    headCy, headW, headH,
    neckBot,
    shoulderY, shoulderW,
    waistY, waistW,
    hipY, hipW,
    kneeY, ankleY, groundY,
    elbowY, handY,
    armW, legW,
  };
}

// ──────────────────────────────────────────────────────────────────────────────
// Internal drawing helpers
// ──────────────────────────────────────────────────────────────────────────────

/**
 * Trace a rounded-rectangle path.
 * Caller must call ctx.beginPath() before and ctx.fill()/stroke() after.
 */
function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, w: number, h: number, r: number,
): void {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y,     x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h,     x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y,         x + rr, y);
  ctx.closePath();
}

// ── Per-race head path tracers ────────────────────────────────────────────────
//
// Each function calls ctx.moveTo + bezierCurveTo to trace the head silhouette.
// ctx.beginPath() must be called before; ctx.closePath() is called inside.
// Parameters:
//   cx  – horizontal centre
//   top – topmost y of the head
//   bot – bottommost y of the head (chin level)
//   hw  – half-width  (headW / 2)
//   hh  – half-height (headH / 2)

function headPathHuman(
  ctx: CanvasRenderingContext2D,
  cx: number, top: number, bot: number, hw: number, hh: number,
): void {
  // Slightly oval, softly rounded jaw
  const cy     = top + hh;
  const cheekY = cy + hh * 0.12;
  ctx.moveTo(cx, top);
  ctx.bezierCurveTo(
    cx + hw,        top,
    cx + hw,        cy,
    cx + hw * 0.88, cheekY,
  );
  ctx.bezierCurveTo(
    cx + hw * 0.80, bot - hh * 0.18,
    cx + hw * 0.38, bot,
    cx,             bot,
  );
  ctx.bezierCurveTo(
    cx - hw * 0.38, bot,
    cx - hw * 0.80, bot - hh * 0.18,
    cx - hw * 0.88, cheekY,
  );
  ctx.bezierCurveTo(
    cx - hw,        cy,
    cx - hw,        top,
    cx,             top,
  );
  ctx.closePath();
}

function headPathElf(
  ctx: CanvasRenderingContext2D,
  cx: number, top: number, bot: number, hw: number, hh: number,
): void {
  // Narrower temples, high cheekbones, lightly pointed chin
  const cy     = top + hh;
  const cheekY = cy - hh * 0.08;
  const chinY  = bot + hh * 0.04;
  ctx.moveTo(cx, top);
  ctx.bezierCurveTo(
    cx + hw * 0.86, top,
    cx + hw,        cheekY - hh * 0.10,
    cx + hw * 0.70, cheekY,
  );
  ctx.bezierCurveTo(
    cx + hw * 0.58, bot - hh * 0.18,
    cx + hw * 0.20, bot,
    cx,             chinY,
  );
  ctx.bezierCurveTo(
    cx - hw * 0.20, bot,
    cx - hw * 0.58, bot - hh * 0.18,
    cx - hw * 0.70, cheekY,
  );
  ctx.bezierCurveTo(
    cx - hw,        cheekY - hh * 0.10,
    cx - hw * 0.86, top,
    cx,             top,
  );
  ctx.closePath();
}

function headPathDwarf(
  ctx: CanvasRenderingContext2D,
  cx: number, top: number, bot: number, hw: number, hh: number,
): void {
  // Wide, heavy cheekbones, squared jaw, nearly flat chin
  const cy      = top + hh;
  const jawTopY = bot - hh * 0.44;
  const jawBotY = bot - hh * 0.06;
  ctx.moveTo(cx, top);
  ctx.bezierCurveTo(
    cx + hw,        top,
    cx + hw * 1.04, cy,
    cx + hw,        cy + hh * 0.20,
  );
  ctx.bezierCurveTo(
    cx + hw * 0.95, jawTopY,
    cx + hw * 0.82, jawBotY,
    cx + hw * 0.46, jawBotY,
  );
  ctx.lineTo(cx - hw * 0.46, jawBotY);
  ctx.bezierCurveTo(
    cx - hw * 0.82, jawBotY,
    cx - hw * 0.95, jawTopY,
    cx - hw,        cy + hh * 0.20,
  );
  ctx.bezierCurveTo(
    cx - hw * 1.04, cy,
    cx - hw,        top,
    cx,             top,
  );
  ctx.closePath();
}

function headPathTiefling(
  ctx: CanvasRenderingContext2D,
  cx: number, top: number, bot: number, hw: number, hh: number,
): void {
  // Angular jaw, defined cheekbones, pointed chin — devil aesthetic
  const cy     = top + hh;
  const cheekY = cy - hh * 0.06;
  const jawY   = bot - hh * 0.32;
  const chinY  = bot + hh * 0.07;
  ctx.moveTo(cx, top);
  ctx.bezierCurveTo(
    cx + hw,        top,
    cx + hw,        cheekY,
    cx + hw * 0.84, cheekY,
  );
  ctx.bezierCurveTo(
    cx + hw * 0.74, jawY,
    cx + hw * 0.28, bot,
    cx,             chinY,
  );
  ctx.bezierCurveTo(
    cx - hw * 0.28, bot,
    cx - hw * 0.74, jawY,
    cx - hw * 0.84, cheekY,
  );
  ctx.bezierCurveTo(
    cx - hw,        cheekY,
    cx - hw,        top,
    cx,             top,
  );
  ctx.closePath();
}

function headPathOrc(
  ctx: CanvasRenderingContext2D,
  cx: number, top: number, bot: number, hw: number, hh: number,
): void {
  // Wide skull, heavy brow overhang, blunt square jaw
  const cy     = top + hh;
  const browY  = top + hh * 0.32;
  const cheekY = cy + hh * 0.08;
  const jawY   = bot - hh * 0.22;
  ctx.moveTo(cx, top);
  ctx.bezierCurveTo(
    cx + hw * 0.55, top,
    cx + hw * 1.06, browY,
    cx + hw,        cheekY,
  );
  ctx.bezierCurveTo(
    cx + hw * 0.94, jawY,
    cx + hw * 0.55, bot,
    cx,             bot,
  );
  ctx.bezierCurveTo(
    cx - hw * 0.55, bot,
    cx - hw * 0.94, jawY,
    cx - hw,        cheekY,
  );
  ctx.bezierCurveTo(
    cx - hw * 1.06, browY,
    cx - hw * 0.55, top,
    cx,             top,
  );
  ctx.closePath();
}

function headPathDragonborn(
  ctx: CanvasRenderingContext2D,
  cx: number, top: number, bot: number, hw: number, hh: number,
): void {
  // Slightly elongated snout/muzzle, angular reptilian brow
  const cy     = top + hh;
  const snoutY = bot + hh * 0.06;
  ctx.moveTo(cx, top - hh * 0.04);
  ctx.bezierCurveTo(
    cx + hw * 0.88, top,
    cx + hw,        cy - hh * 0.10,
    cx + hw * 0.82, cy + hh * 0.20,
  );
  ctx.bezierCurveTo(
    cx + hw * 0.66, bot - hh * 0.12,
    cx + hw * 0.26, snoutY,
    cx,             snoutY,
  );
  ctx.bezierCurveTo(
    cx - hw * 0.26, snoutY,
    cx - hw * 0.66, bot - hh * 0.12,
    cx - hw * 0.82, cy + hh * 0.20,
  );
  ctx.bezierCurveTo(
    cx - hw,        cy - hh * 0.10,
    cx - hw * 0.88, top,
    cx,             top - hh * 0.04,
  );
  ctx.closePath();
}

function headPathHalfling(
  ctx: CanvasRenderingContext2D,
  cx: number, top: number, bot: number, hw: number, hh: number,
): void {
  // Round, full cheeks, soft jaw — child-like proportions (halfling / gnome)
  const cy = top + hh;
  ctx.moveTo(cx, top);
  ctx.bezierCurveTo(
    cx + hw * 1.06, top,
    cx + hw * 1.06, cy,
    cx + hw * 0.90, cy + hh * 0.18,
  );
  ctx.bezierCurveTo(
    cx + hw * 0.72, bot,
    cx + hw * 0.30, bot,
    cx,             bot,
  );
  ctx.bezierCurveTo(
    cx - hw * 0.30, bot,
    cx - hw * 0.72, bot,
    cx - hw * 0.90, cy + hh * 0.18,
  );
  ctx.bezierCurveTo(
    cx - hw * 1.06, cy,
    cx - hw * 1.06, top,
    cx,             top,
  );
  ctx.closePath();
}

/** Dispatch to the correct head-path tracer for this race. */
function traceHeadPath(
  ctx: CanvasRenderingContext2D,
  race: Race,
  cx: number, top: number, bot: number, hw: number, hh: number,
): void {
  switch (race) {
    case 'elf':        headPathElf(ctx,        cx, top, bot, hw, hh); break;
    case 'dwarf':      headPathDwarf(ctx,      cx, top, bot, hw, hh); break;
    case 'tiefling':   headPathTiefling(ctx,   cx, top, bot, hw, hh); break;
    case 'orc':        headPathOrc(ctx,        cx, top, bot, hw, hh); break;
    case 'dragonborn': headPathDragonborn(ctx, cx, top, bot, hw, hh); break;
    case 'halfling':
    case 'gnome':      headPathHalfling(ctx,   cx, top, bot, hw, hh); break;
    default:           headPathHuman(ctx,      cx, top, bot, hw, hh); break;
  }
}

// ──────────────────────────────────────────────────────────────────────────────
// drawNeck
// ──────────────────────────────────────────────────────────────────────────────

/**
 * Draws the skin-coloured neck trapezoid between the head and the shoulders.
 * Width narrows slightly toward the head (classic anatomical taper).
 */
export function drawNeck(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette,
): void {
  const neckTopY  = sk.headCy + sk.headH / 2;   // bottom of head shape
  const neckBotY  = sk.neckBot;
  const neckTopHW = sk.headW * 0.165;            // half-width at chin join
  const neckBotHW = sk.headW * 0.200;            // half-width at shoulder join

  const grad = ctx.createLinearGradient(sk.cx, neckTopY, sk.cx, neckBotY);
  grad.addColorStop(0.0, pal.skinLight);
  grad.addColorStop(0.6, pal.skin);
  grad.addColorStop(1.0, pal.skinDark);

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(sk.cx - neckTopHW, neckTopY);
  ctx.lineTo(sk.cx + neckTopHW, neckTopY);
  ctx.lineTo(sk.cx + neckBotHW, neckBotY);
  ctx.lineTo(sk.cx - neckBotHW, neckBotY);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = pal.outline;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

// ──────────────────────────────────────────────────────────────────────────────
// drawBodyBase
// ──────────────────────────────────────────────────────────────────────────────

/**
 * Draws the skin-coloured body layer that sits beneath the suit:
 *   1. Head shape  — race-specific bezier silhouette with vertical gradient.
 *   2. Neck        — delegates to drawNeck().
 *   3. Hands       — small rounded rectangles at sk.handY, one per side,
 *                    centred at cx ± (sk.shoulderW / 2 + 4 px).
 *
 * Face features (eyes, nose, mouth, etc.) are NOT drawn here — see face.ts.
 */
export function drawBodyBase(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette,
  cfg: CharConfig,
): void {
  const { cx, headCy, headW, headH } = sk;
  const top = headCy - headH / 2;
  const bot = headCy + headH / 2;
  const hw  = headW  / 2;
  const hh  = headH  / 2;

  // ── Head ─────────────────────────────────────────────────────────────────

  const headGrad = ctx.createLinearGradient(cx, top, cx, bot);
  headGrad.addColorStop(0.00, pal.skinLight);
  headGrad.addColorStop(0.45, pal.skin);
  headGrad.addColorStop(1.00, pal.skinDark);

  ctx.save();
  ctx.beginPath();
  traceHeadPath(ctx, cfg.race, cx, top, bot, hw, hh);
  ctx.fillStyle = headGrad;
  ctx.fill();
  ctx.strokeStyle = pal.outline;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // ── Neck ─────────────────────────────────────────────────────────────────

  drawNeck(ctx, sk, pal);

  // ── Hands (wrists visible below suit sleeves) ────────────────────────────

  const handW  = Math.max(14, Math.round(sk.armW * 1.30));
  const handH  = Math.max(20, Math.round(sk.armW * 1.60));
  const radius = 4;

  const handGrad = ctx.createLinearGradient(0, sk.handY, 0, sk.handY + handH);
  handGrad.addColorStop(0, pal.skin);
  handGrad.addColorStop(1, pal.skinDark);

  for (const side of [-1, 1] as const) {
    // Centre of each hand is at ±(shoulderW/2 + 4) from the character centre
    const handCx = cx + side * (sk.shoulderW / 2 + 4);
    const hx     = handCx - handW / 2;
    const hy     = sk.handY;

    ctx.save();
    ctx.beginPath();
    roundRect(ctx, hx, hy, handW, handH, radius);
    ctx.fillStyle = handGrad;
    ctx.fill();
    ctx.strokeStyle = pal.outline;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }
}
