/**
 * Draws race-specific ears and horn styles for a corporate fantasy RPG character.
 *
 * Position in the full draw pipeline:
 *   head → hair-back → face → [drawEars / drawHorns] → hair-front → accessories → magic aura
 *
 * Ears attach at the sides of the head at y ≈ sk.headCy.
 *   Left head edge:  sk.cx − sk.headW / 2
 *   Right head edge: sk.cx + sk.headW / 2
 *
 * Horns are drawn before hair-front so the hair-front layer can naturally
 * overlay the horn bases, giving a "growing through hair" look.
 */

import { CharConfig, CharPalette, Skeleton } from './types';

// ---------------------------------------------------------------------------
// Internal colour utilities
// ---------------------------------------------------------------------------

function darkenHex(hex: string, factor: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const ch = (c: number): string =>
    Math.max(0, Math.round(c * (1 - factor))).toString(16).padStart(2, '0');
  return `#${ch(r)}${ch(g)}${ch(b)}`;
}

function lightenHex(hex: string, factor: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const ch = (c: number): string =>
    Math.min(255, Math.round(c + (255 - c) * factor)).toString(16).padStart(2, '0');
  return `#${ch(r)}${ch(g)}${ch(b)}`;
}

// ---------------------------------------------------------------------------
// Per-race ear helpers
//
// Convention for all helpers:
//   edgeX — x coordinate of the head's outer boundary on this side
//   cy    — vertical centre of the head (sk.headCy)
//   dir   — -1 for the left ear (horn extends leftward), +1 for right
// ---------------------------------------------------------------------------

/**
 * Human ear — 16 px wide, 20 px tall, soft ellipse with inner canal detail.
 */
function drawHumanEar(
  ctx: CanvasRenderingContext2D,
  edgeX: number,
  cy: number,
  dir: number,
  pal: CharPalette,
): void {
  const w = 16;
  const h = 20;
  // Centre is flush with the head edge so the outer half protrudes visibly.
  const earCx = edgeX + dir * (w * 0.25); // 25 % inside, 75 % outside

  // Main ear ellipse
  ctx.beginPath();
  ctx.ellipse(earCx, cy, w / 2, h / 2, 0, 0, Math.PI * 2);
  ctx.fillStyle = pal.skin;
  ctx.fill();
  ctx.strokeStyle = pal.outline;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Inner canal — small darker ellipse shifted toward the head
  ctx.beginPath();
  ctx.ellipse(earCx - dir * 2, cy, 3.5, 8, 0, 0, Math.PI * 2);
  ctx.fillStyle = pal.skinDark;
  ctx.fill();
}

/**
 * Elf ear — 12 px wide at base, 36 px tall, pointed tip angled outward+upward.
 */
function drawElfEar(
  ctx: CanvasRenderingContext2D,
  edgeX: number,
  cy: number,
  dir: number,
  pal: CharPalette,
): void {
  // Ear base spans ~12 px vertically along the head edge
  const baseTopY = cy - 6;
  const baseBotY = cy + 6;

  // Tip extends outward and upward (overall ~36 px from base-bottom to tip)
  const tipX = edgeX + dir * 18;
  const tipY  = cy - 30;

  // Outer (upper) edge control point — creates the sweeping outward arc
  const ctrlOutX = edgeX + dir * 22;
  const ctrlOutY = cy - 14;

  // Inner (lower) edge control point — creates a gentle concave inner edge
  const ctrlInX = edgeX + dir * 7;
  const ctrlInY = cy - 4;

  // Main ear shape
  ctx.beginPath();
  ctx.moveTo(edgeX, baseTopY);
  ctx.quadraticCurveTo(ctrlOutX, ctrlOutY, tipX, tipY);      // outer arc to tip
  ctx.quadraticCurveTo(ctrlInX,  ctrlInY,  edgeX, baseBotY); // inner arc back to base
  ctx.closePath();

  ctx.fillStyle = pal.skin;
  ctx.fill();
  ctx.strokeStyle = pal.outline;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Subtle highlight ridge along the outer edge
  ctx.beginPath();
  ctx.moveTo(edgeX, baseTopY);
  ctx.quadraticCurveTo(edgeX + dir * 15, cy - 20, tipX, tipY);
  ctx.strokeStyle = pal.skinLight;
  ctx.lineWidth = 1;
  ctx.stroke();
}

/**
 * Dwarf ear — 22 px wide, 18 px tall, rounded with a small outer notch.
 */
function drawDwarfEar(
  ctx: CanvasRenderingContext2D,
  edgeX: number,
  cy: number,
  dir: number,
  pal: CharPalette,
): void {
  const w = 22;
  const h = 18;
  const earCx = edgeX + dir * (w * 0.25);

  // Main ear ellipse (wider than tall for the stocky dwarf look)
  ctx.beginPath();
  ctx.ellipse(earCx, cy, w / 2, h / 2, 0, 0, Math.PI * 2);
  ctx.fillStyle = pal.skin;
  ctx.fill();
  ctx.strokeStyle = pal.outline;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Inner canal
  ctx.beginPath();
  ctx.ellipse(earCx - dir * 3, cy, 4, 6, 0, 0, Math.PI * 2);
  ctx.fillStyle = pal.skinDark;
  ctx.fill();

  // Small triangular notch on the outer rim
  const notchX = earCx + dir * (w / 2 - 3);
  ctx.beginPath();
  ctx.moveTo(notchX, cy - 4);
  ctx.lineTo(notchX + dir * 4, cy);
  ctx.lineTo(notchX, cy + 4);
  ctx.closePath();
  ctx.fillStyle = pal.skinMid;
  ctx.fill();
  ctx.strokeStyle = pal.outline;
  ctx.lineWidth = 0.8;
  ctx.stroke();
}

/**
 * Orc ear — 24 px wide, 22 px tall, large and rounded with two rough notches.
 */
function drawOrcEar(
  ctx: CanvasRenderingContext2D,
  edgeX: number,
  cy: number,
  dir: number,
  pal: CharPalette,
): void {
  const w = 24;
  const h = 22;
  const earCx = edgeX + dir * (w * 0.25);

  ctx.beginPath();
  ctx.ellipse(earCx, cy, w / 2, h / 2, 0, 0, Math.PI * 2);
  ctx.fillStyle = pal.skin;
  ctx.fill();
  ctx.strokeStyle = pal.outline;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Two rough notches — battle-worn orc styling
  for (const dy of [-6, 4]) {
    const notchX = earCx + dir * (w / 2 - 3);
    ctx.beginPath();
    ctx.moveTo(notchX, cy + dy - 4);
    ctx.lineTo(notchX + dir * 5, cy + dy);
    ctx.lineTo(notchX, cy + dy + 4);
    ctx.closePath();
    ctx.fillStyle = pal.skinDark;
    ctx.fill();
    ctx.strokeStyle = pal.outline;
    ctx.lineWidth = 0.8;
    ctx.stroke();
  }

  // Inner canal
  ctx.beginPath();
  ctx.ellipse(earCx - dir * 3, cy, 4, 7, 0, 0, Math.PI * 2);
  ctx.fillStyle = pal.skinDark;
  ctx.fill();
}

/**
 * Tiefling ear — slightly pointed, between human and elf:
 * 12 px wide base, 28 px tall, gentle outward point.
 */
function drawTieflingEar(
  ctx: CanvasRenderingContext2D,
  edgeX: number,
  cy: number,
  dir: number,
  pal: CharPalette,
): void {
  const baseTopY = cy - 5;
  const baseBotY = cy + 7;
  const tipX = edgeX + dir * 14;
  const tipY  = cy - 20;

  ctx.beginPath();
  ctx.moveTo(edgeX, baseTopY);
  ctx.quadraticCurveTo(edgeX + dir * 17, cy - 9, tipX, tipY);
  ctx.quadraticCurveTo(edgeX + dir *  6, cy + 2, edgeX, baseBotY);
  ctx.closePath();

  ctx.fillStyle = pal.skin;
  ctx.fill();
  ctx.strokeStyle = pal.outline;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Small inner oval near the base
  ctx.beginPath();
  ctx.ellipse(edgeX + dir * 4, cy + 2, 3, 6, 0, 0, Math.PI * 2);
  ctx.fillStyle = pal.skinDark;
  ctx.fill();
}

/**
 * Dragonborn fin-ear — angular, scale-ridged fin instead of a fleshy ear.
 * 14 px wide, 24 px tall, three angular points.
 */
function drawDragonbornEar(
  ctx: CanvasRenderingContext2D,
  edgeX: number,
  cy: number,
  dir: number,
  pal: CharPalette,
): void {
  // Three outer points give the fin its angular draconic silhouette
  const topX  = edgeX + dir * 12;
  const topY  = cy - 22;
  const midX  = edgeX + dir * 16;
  const midY  = cy;
  const botX  = edgeX + dir * 10;
  const botY  = cy + 16;

  ctx.beginPath();
  ctx.moveTo(edgeX, cy - 10);
  ctx.lineTo(topX, topY);
  ctx.lineTo(midX, midY);
  ctx.lineTo(botX, botY);
  ctx.lineTo(edgeX, cy + 12);
  ctx.closePath();

  ctx.fillStyle = pal.skinMid;
  ctx.fill();
  ctx.strokeStyle = pal.outline;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Scale ridge lines running across the fin
  ctx.strokeStyle = pal.skinDark;
  ctx.lineWidth = 0.8;
  for (let i = 0; i < 3; i++) {
    const fy = cy - 8 + i * 10;
    ctx.beginPath();
    ctx.moveTo(edgeX, fy);
    ctx.lineTo(edgeX + dir * (8 + i * 2), fy - 5);
    ctx.stroke();
  }
}

// ---------------------------------------------------------------------------
// Horn colour / gradient utilities
// ---------------------------------------------------------------------------

interface HornColors {
  base: string; // darkened hair → horn body
  mid:  string; // mid tone for ridges / spirals
  tip:  string; // light tan → horn tip
}

function getHornColors(pal: CharPalette): HornColors {
  return {
    base: darkenHex(pal.hair, 0.42),
    mid:  darkenHex(pal.hair, 0.20),
    tip:  '#D4B896',
  };
}

/**
 * Fill the current path using a linear gradient from (x0,y0)=base to (x1,y1)=tip.
 */
function fillHornGradient(
  ctx: CanvasRenderingContext2D,
  x0: number, y0: number,
  x1: number, y1: number,
  base: string,
  tip: string,
): void {
  const grad = ctx.createLinearGradient(x0, y0, x1, y1);
  grad.addColorStop(0, base);
  grad.addColorStop(1, tip);
  ctx.fillStyle = grad;
  ctx.fill();
}

function strokeOutline(ctx: CanvasRenderingContext2D, color: string, width = 1.5): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

// ---------------------------------------------------------------------------
// Per-style horn helpers
// ---------------------------------------------------------------------------

/**
 * small_curved — sharp devil horns curving outward then upward, ~45 px long.
 * Uses a fixed dark-maroon palette as specified for this "devil horn" variant.
 */
function drawSmallCurvedHorns(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  outlineColor: string,
): void {
  const { cx, headCy, headW, headH } = sk;
  const headTop = headCy - headH / 2;

  const BASE      = '#5A0A0A'; // dark maroon horn body
  const TIP       = '#D4B896'; // light tan tip
  const HIGHLIGHT = '#C04040'; // inner highlight strip

  for (const dir of [-1, 1]) {
    // Horn base sits near the top-side of the head
    const bx = cx + dir * (headW / 2 - 8);
    const by = headTop + 8;

    // Tip sweeps outward then curves upward (total arc ≈ 45 px)
    const tx = cx + dir * (headW / 2 + 18);
    const ty = headTop - 32;

    const cp1x = cx + dir * (headW / 2 + 14);
    const cp1y = by - 5;
    const cp2x = cx + dir * (headW / 2 + 22);
    const cp2y = headTop - 12;

    // Perpendicular offsets for the tapered horn silhouette
    const HW0 = 6;   // half-width at base
    const HW1 = 1.5; // half-width at tip

    const btx = cp1x - bx;
    const bty = cp1y - by;
    const bLen = Math.hypot(btx, bty) || 1;
    const bPX = -bty / bLen;
    const bPY =  btx / bLen;

    const ttx = tx - cp2x;
    const tty = ty - cp2y;
    const tLen = Math.hypot(ttx, tty) || 1;
    const tPX = -tty / tLen;
    const tPY =  ttx / tLen;

    ctx.beginPath();
    ctx.moveTo(bx + bPX * HW0, by + bPY * HW0);
    ctx.bezierCurveTo(
      cp1x + bPX * HW0 * 0.7, cp1y + bPY * HW0 * 0.7,
      cp2x + tPX * HW1 * 1.5, cp2y + tPY * HW1 * 1.5,
      tx   + tPX * HW1,       ty   + tPY * HW1,
    );
    ctx.bezierCurveTo(
      cp2x - tPX * HW1 * 1.5, cp2y - tPY * HW1 * 1.5,
      cp1x - bPX * HW0 * 0.7, cp1y - bPY * HW0 * 0.7,
      bx   - bPX * HW0,       by   - bPY * HW0,
    );
    ctx.closePath();

    fillHornGradient(ctx, bx, by, tx, ty, BASE, TIP);
    strokeOutline(ctx, outlineColor, 1.5);

    // Highlight strip along the forward face of the horn
    ctx.beginPath();
    ctx.moveTo(bx + bPX * (HW0 * 0.3), by + bPY * (HW0 * 0.3));
    ctx.bezierCurveTo(
      cp1x + bPX * (HW0 * 0.2), cp1y + bPY * (HW0 * 0.2),
      cp2x, cp2y,
      tx, ty,
    );
    ctx.strokeStyle = HIGHLIGHT;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}

/**
 * large_curved — ox/buffalo-style horns sweeping far outward and back, ~55 px.
 * Horn base derived from pal.hair.
 */
function drawLargeCurvedHorns(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette,
  outlineColor: string,
): void {
  const { cx, headCy, headW, headH } = sk;
  const headTop = headCy - headH / 2;
  const { base, tip } = getHornColors(pal);

  for (const dir of [-1, 1]) {
    const bx = cx + dir * (headW / 2 - 6);
    const by = headTop + 6;

    // Sweeps wide outward and back (tip roughly level with base)
    const tx = cx + dir * (headW / 2 + 30);
    const ty = headTop + 10;

    const cp1x = cx + dir * (headW / 2 + 36);
    const cp1y = headTop - 15;
    const cp2x = cx + dir * (headW / 2 + 40);
    const cp2y = headTop + 20;

    const HW0 = 8;
    const HW1 = 2;

    const btx = cp1x - bx;
    const bty = cp1y - by;
    const bLen = Math.hypot(btx, bty) || 1;
    const bPX = -bty / bLen;
    const bPY =  btx / bLen;

    const ttx = tx - cp2x;
    const tty = ty - cp2y;
    const tLen = Math.hypot(ttx, tty) || 1;
    const tPX = -tty / tLen;
    const tPY =  ttx / tLen;

    ctx.beginPath();
    ctx.moveTo(bx + bPX * HW0, by + bPY * HW0);
    ctx.bezierCurveTo(
      cp1x + bPX * HW0 * 0.6, cp1y + bPY * HW0 * 0.6,
      cp2x + tPX * HW1 * 2,   cp2y + tPY * HW1 * 2,
      tx   + tPX * HW1,       ty   + tPY * HW1,
    );
    ctx.bezierCurveTo(
      cp2x - tPX * HW1 * 2,   cp2y - tPY * HW1 * 2,
      cp1x - bPX * HW0 * 0.6, cp1y - bPY * HW0 * 0.6,
      bx   - bPX * HW0,       by   - bPY * HW0,
    );
    ctx.closePath();

    fillHornGradient(ctx, bx, by, tx, ty, base, tip);
    strokeOutline(ctx, outlineColor, 1.5);
  }
}

/**
 * straight — two tall straight horns, 70 px, slight outward lean and taper.
 */
function drawStraightHorns(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette,
  outlineColor: string,
): void {
  const { cx, headCy, headW, headH } = sk;
  const headTop = headCy - headH / 2;
  const { base, tip } = getHornColors(pal);

  for (const dir of [-1, 1]) {
    const bx = cx + dir * (headW / 2 - 14);
    const by = headTop + 4;

    // Slight outward lean keeps horns from looking perfectly parallel
    const tx = bx + dir * 4;
    const ty = by - 70;

    const HW0 = 6;
    const HW1 = 1.5;

    ctx.beginPath();
    ctx.moveTo(bx - HW0, by);
    ctx.lineTo(tx - HW1, ty);
    ctx.lineTo(tx + HW1, ty);
    ctx.lineTo(bx + HW0, by);
    ctx.closePath();

    fillHornGradient(ctx, bx, by, tx, ty, base, tip);
    strokeOutline(ctx, outlineColor, 1.5);

    // Forward-face highlight — thin strip slightly to the outer side
    const hlX = bx + dir * 1.5;
    const hlTX = tx + dir * 1.5;
    ctx.beginPath();
    ctx.moveTo(hlX, by - 2);
    ctx.lineTo(hlTX, ty + 4);
    ctx.strokeStyle = lightenHex(base, 0.3);
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

/**
 * spiral — coiling spiral horns (demon/sorcerer style), one per side.
 * The shaft is straight; overlapping elliptical bands give the coil illusion.
 */
function drawSpiralHorns(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette,
  outlineColor: string,
): void {
  const { cx, headCy, headW, headH } = sk;
  const headTop = headCy - headH / 2;
  const { base, mid, tip } = getHornColors(pal);

  const HORN_H = 60;
  const BANDS   = 5;

  for (const dir of [-1, 1]) {
    const bx = cx + dir * (headW / 2 - 12);
    const by = headTop + 4;
    const tx = bx + dir * 3; // very slight lean
    const ty = by - HORN_H;

    const HW0 = 6;
    const HW1 = 1.5;

    // Horn shaft
    ctx.beginPath();
    ctx.moveTo(bx - HW0, by);
    ctx.lineTo(tx - HW1, ty);
    ctx.lineTo(tx + HW1, ty);
    ctx.lineTo(bx + HW0, by);
    ctx.closePath();

    fillHornGradient(ctx, bx, by, tx, ty, base, tip);
    strokeOutline(ctx, outlineColor, 1.5);

    // Coil bands — alternating dark/mid ellipses that suggest the spiral groove
    for (let i = 0; i < BANDS; i++) {
      const t0 = i / BANDS;
      const t1 = (i + 1) / BANDS;
      const tm = (t0 + t1) / 2;

      const bandCX = bx + (tx - bx) * tm;
      const bandCY = by + (ty - by) * tm;
      const halfRX  = HW0 + (HW1 - HW0) * tm + 1; // slightly wider for overlap illusion
      const halfRY  = (by - ty) / BANDS / 2 + 1;

      ctx.beginPath();
      ctx.ellipse(bandCX, bandCY, halfRX, halfRY, 0, 0, Math.PI * 2);
      ctx.strokeStyle = i % 2 === 0 ? mid : darkenHex(base, 0.18);
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
}

/**
 * ram — large sweeping ram horns curling outward, upward, then down forward.
 */
function drawRamHorns(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette,
  outlineColor: string,
): void {
  const { cx, headCy, headW, headH } = sk;
  const headTop = headCy - headH / 2;
  const { base, tip } = getHornColors(pal);

  for (const dir of [-1, 1]) {
    // Base sits at the upper-side of the head (ear-level area)
    const bx = cx + dir * (headW / 2 - 4);
    const by = headTop + 14;

    // Ram curl: out + up, then arcs down toward face level
    const cp1x = cx + dir * (headW / 2 + 28);
    const cp1y = headTop - 18;
    const cp2x = cx + dir * (headW / 2 + 38);
    const cp2y = headCy - 10;
    const tx   = cx + dir * (headW / 2 + 20);
    const ty   = headCy + 5;

    const HW0 = 9;
    const HW1 = 3;

    // Outer edge of the curl
    ctx.beginPath();
    ctx.moveTo(bx - dir * HW0 * 0.5, by - HW0);
    ctx.bezierCurveTo(
      cp1x - dir * HW0 * 0.3, cp1y - HW0 * 0.5,
      cp2x - dir * HW1 * 0.3, cp2y - HW1 * 0.5,
      tx   + dir * HW1 * 0.5, ty   - HW1,
    );
    // Inner edge of the curl (traced back to base)
    ctx.bezierCurveTo(
      cp2x + dir * HW1 * 0.3, cp2y + HW1 * 0.5,
      cp1x + dir * HW0 * 0.3, cp1y + HW0 * 0.5,
      bx   + dir * HW0 * 0.5, by   + HW0,
    );
    ctx.closePath();

    fillHornGradient(ctx, bx, by, tx, ty, base, tip);
    strokeOutline(ctx, outlineColor, 1.8);

    // Centre ridge along the horn's spine for the typical ram-horn look
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, tx, ty);
    ctx.strokeStyle = darkenHex(base, 0.25);
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}

/**
 * swept_back — sleek horns that sweep outward and back over the skull, ~50 px.
 * They start at the upper-side of the head and angle outward+rearward.
 */
function drawSweptBackHorns(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette,
  outlineColor: string,
): void {
  const { cx, headCy, headW, headH } = sk;
  const headTop = headCy - headH / 2;
  const { base, tip } = getHornColors(pal);

  for (const dir of [-1, 1]) {
    const bx = cx + dir * (headW / 2 - 8);
    const by = headTop + 6;

    // Sweep: first rises slightly, then rakes outward and back
    const cp1x = cx + dir * (headW / 2 + 8);
    const cp1y = headTop - 18;
    const cp2x = cx + dir * (headW / 2 + 28);
    const cp2y = headTop - 8;
    const tx   = cx + dir * (headW / 2 + 36);
    const ty   = headTop + 8;

    const HW0 = 7;
    const HW1 = 2;

    const btx = cp1x - bx;
    const bty = cp1y - by;
    const bLen = Math.hypot(btx, bty) || 1;
    const bPX = -bty / bLen;
    const bPY =  btx / bLen;

    const ttx = tx - cp2x;
    const tty = ty - cp2y;
    const tLen = Math.hypot(ttx, tty) || 1;
    const tPX = -tty / tLen;
    const tPY =  ttx / tLen;

    ctx.beginPath();
    ctx.moveTo(bx + bPX * HW0, by + bPY * HW0);
    ctx.bezierCurveTo(
      cp1x + bPX * HW0 * 0.65, cp1y + bPY * HW0 * 0.65,
      cp2x + tPX * HW1 * 1.8,  cp2y + tPY * HW1 * 1.8,
      tx   + tPX * HW1,        ty   + tPY * HW1,
    );
    ctx.bezierCurveTo(
      cp2x - tPX * HW1 * 1.8,  cp2y - tPY * HW1 * 1.8,
      cp1x - bPX * HW0 * 0.65, cp1y - bPY * HW0 * 0.65,
      bx   - bPX * HW0,        by   - bPY * HW0,
    );
    ctx.closePath();

    fillHornGradient(ctx, bx, by, tx, ty, base, tip);
    strokeOutline(ctx, outlineColor, 1.5);

    // Aerodynamic highlight along the upper edge
    ctx.beginPath();
    ctx.moveTo(bx + bPX * (HW0 * 0.4), by + bPY * (HW0 * 0.4));
    ctx.bezierCurveTo(
      cp1x + bPX * (HW0 * 0.3), cp1y + bPY * (HW0 * 0.3),
      cp2x, cp2y,
      tx, ty,
    );
    ctx.strokeStyle = lightenHex(base, 0.25);
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Draw race-appropriate ears on both sides of the character's head.
 *
 * Must be called after drawFace() and before drawHairFront().
 *
 * Dispatches to a per-race helper based on cfg.race.
 * Races not listed below fall back to the human ear shape.
 */
export function drawEars(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette,
  cfg: CharConfig,
): void {
  const { cx, headCy, headW } = sk;
  const leftX  = cx - headW / 2;
  const rightX = cx + headW / 2;

  ctx.save();

  switch (cfg.race) {
    case 'elf':
      drawElfEar(ctx, leftX,  headCy, -1, pal);
      drawElfEar(ctx, rightX, headCy,  1, pal);
      break;

    case 'dwarf':
      drawDwarfEar(ctx, leftX,  headCy, -1, pal);
      drawDwarfEar(ctx, rightX, headCy,  1, pal);
      break;

    case 'orc':
      drawOrcEar(ctx, leftX,  headCy, -1, pal);
      drawOrcEar(ctx, rightX, headCy,  1, pal);
      break;

    case 'tiefling':
      drawTieflingEar(ctx, leftX,  headCy, -1, pal);
      drawTieflingEar(ctx, rightX, headCy,  1, pal);
      break;

    case 'dragonborn':
      drawDragonbornEar(ctx, leftX,  headCy, -1, pal);
      drawDragonbornEar(ctx, rightX, headCy,  1, pal);
      break;

    // 'human' | 'halfling' | 'gnome' — and any future race: soft human ear
    default:
      drawHumanEar(ctx, leftX,  headCy, -1, pal);
      drawHumanEar(ctx, rightX, headCy,  1, pal);
      break;
  }

  ctx.restore();
}

/**
 * Draw the horn style specified by cfg.hornStyle, anchored at the top of the head.
 *
 * Must be called after drawFace() and before drawHairFront() so that hair
 * naturally overlays the horn bases.
 *
 * If hornStyle is 'none' this function is a no-op.
 */
export function drawHorns(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette,
  cfg: CharConfig,
): void {
  if (cfg.hornStyle === 'none') return;

  ctx.save();

  switch (cfg.hornStyle) {
    case 'small_curved':
      drawSmallCurvedHorns(ctx, sk, pal.outline);
      break;

    case 'large_curved':
      drawLargeCurvedHorns(ctx, sk, pal, pal.outline);
      break;

    case 'straight':
      drawStraightHorns(ctx, sk, pal, pal.outline);
      break;

    case 'spiral':
      drawSpiralHorns(ctx, sk, pal, pal.outline);
      break;

    case 'ram':
      drawRamHorns(ctx, sk, pal, pal.outline);
      break;

    case 'swept_back':
      drawSweptBackHorns(ctx, sk, pal, pal.outline);
      break;

    // defensive default — hornStyle values added to the enum in the future
    default:
      break;
  }

  ctx.restore();
}
