/**
 * suits.ts — Corporate-fantasy business outfit renderer.
 *
 * Draws Diablo+WoW-styled professional attire on a 512×512 Canvas 2D context.
 * Character is 440px tall, centered at x=256, top at y=36.
 *
 * Draw order (called from the main character renderer):
 *   trousers → boots → jacket body → shirt/tie → lapels → arms → hands → shoulder details
 */

import { CharConfig, Skeleton, CharPalette, SuitVariant } from './types';
import { withArmRaised, withArmAtAngle, getStanceArmAngle } from './pose';

// ---------------------------------------------------------------------------
// Utility helpers
// ---------------------------------------------------------------------------

/** Fill a path with a left-to-right linear gradient. */
function fillGradLR(
  ctx: CanvasRenderingContext2D,
  x0: number,
  x1: number,
  colorLeft: string,
  colorMid: string,
  colorRight: string
): void {
  const g = ctx.createLinearGradient(x0, 0, x1, 0);
  g.addColorStop(0, colorLeft);
  g.addColorStop(0.45, colorMid);
  g.addColorStop(0.75, colorMid);
  g.addColorStop(1, colorRight);
  ctx.fillStyle = g;
}

/** Fill a path with a top-to-bottom linear gradient. */
function fillGradTB(
  ctx: CanvasRenderingContext2D,
  y0: number,
  y1: number,
  colorTop: string,
  colorBot: string
): void {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, colorTop);
  g.addColorStop(1, colorBot);
  ctx.fillStyle = g;
}

/** Stroke with a fixed outline width. */
function stroke(ctx: CanvasRenderingContext2D, color: string, width = 2): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

/** Rounded rectangle path helper. */
function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

// Whether the character reads as female for shape adjustments
function isFeminine(cfg: CharConfig): boolean {
  return cfg.gender === 'female';
}

// ---------------------------------------------------------------------------
// Trousers
// ---------------------------------------------------------------------------

/**
 * drawTrousers — Both legs from hip down to ankle with gradient depth shading.
 * Female characters get a slight hip flare. Security/military variants get
 * cargo-style leg breaks; executive gets a tapered straight cut.
 */
export function drawTrousers(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette,
  variant: SuitVariant
): void {
  const { cx, hipY, hipW, kneeY, ankleY, legW, waistY, waistW } = sk;
  const fem = false; // shape flag handled via hipW already in skeleton

  // Cargo / utility crease for military & security
  const isTactical = variant === 'military' || variant === 'armor_suit';

  // Half-widths at various levels
  const hw = hipW / 2;
  const lw = legW / 2;
  const cuf = lw * 0.85; // cuff taper at ankle

  // Extra hip flare for pencil-skirt executive (handled below per variant)
  const executiveSkirt =
    (variant === 'double_breasted' || variant === 'three_piece') && false; // placeholder

  // --- Left leg ---
  ctx.save();
  ctx.beginPath();
  // outer left edge: hip → knee → ankle
  ctx.moveTo(cx - hw, hipY);
  ctx.bezierCurveTo(
    cx - hw - 4,
    hipY + (kneeY - hipY) * 0.4,
    cx - lw - 2,
    hipY + (kneeY - hipY) * 0.8,
    cx - lw,
    kneeY
  );
  ctx.bezierCurveTo(
    cx - lw,
    kneeY + (ankleY - kneeY) * 0.4,
    cx - cuf,
    ankleY - 10,
    cx - cuf,
    ankleY
  );
  // crotch bottom
  ctx.lineTo(cx, ankleY + 2); // inner seam base — meets right leg
  ctx.lineTo(cx, ankleY + 2);
  // inner left edge: ankle → knee → hip
  ctx.bezierCurveTo(cx + 2, ankleY - 8, cx + 2, kneeY + 4, cx, kneeY);
  ctx.bezierCurveTo(
    cx,
    kneeY - (kneeY - hipY) * 0.4,
    cx + 2,
    hipY + 8,
    cx + 2,
    hipY
  );
  ctx.closePath();

  fillGradLR(ctx, cx - hw - 4, cx + 4, pal.suitDark, pal.suit, pal.suitLight);
  ctx.fill();
  stroke(ctx, pal.outline);

  // --- Right leg ---
  ctx.beginPath();
  ctx.moveTo(cx + hw, hipY);
  ctx.bezierCurveTo(
    cx + hw + 4,
    hipY + (kneeY - hipY) * 0.4,
    cx + lw + 2,
    hipY + (kneeY - hipY) * 0.8,
    cx + lw,
    kneeY
  );
  ctx.bezierCurveTo(
    cx + lw,
    kneeY + (ankleY - kneeY) * 0.4,
    cx + cuf,
    ankleY - 10,
    cx + cuf,
    ankleY
  );
  ctx.lineTo(cx, ankleY + 2);
  ctx.bezierCurveTo(cx - 2, ankleY - 8, cx - 2, kneeY + 4, cx, kneeY);
  ctx.bezierCurveTo(
    cx,
    kneeY - (kneeY - hipY) * 0.4,
    cx - 2,
    hipY + 8,
    cx - 2,
    hipY
  );
  ctx.closePath();

  fillGradLR(ctx, cx - 4, cx + hw + 4, pal.suitLight, pal.suit, pal.suitDark);
  ctx.fill();
  stroke(ctx, pal.outline);

  // Crease line — center front
  ctx.beginPath();
  ctx.moveTo(cx - lw * 0.3, hipY + 10);
  ctx.bezierCurveTo(
    cx - lw * 0.25,
    kneeY,
    cx - lw * 0.2,
    ankleY - 20,
    cx - lw * 0.15,
    ankleY
  );
  ctx.strokeStyle = pal.suitDark;
  ctx.lineWidth = 1;
  ctx.globalAlpha = 0.4;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx + lw * 0.3, hipY + 10);
  ctx.bezierCurveTo(
    cx + lw * 0.25,
    kneeY,
    cx + lw * 0.2,
    ankleY - 20,
    cx + lw * 0.15,
    ankleY
  );
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Tactical: cargo pocket on left thigh
  if (isTactical) {
    const pocketX = cx - lw - 2;
    const pocketY = hipY + (kneeY - hipY) * 0.25;
    const pocketW = lw * 0.6;
    const pocketH = (kneeY - hipY) * 0.28;
    ctx.beginPath();
    roundRect(ctx, pocketX, pocketY, pocketW, pocketH, 3);
    ctx.fillStyle = pal.suitDark;
    ctx.globalAlpha = 0.55;
    ctx.fill();
    ctx.globalAlpha = 1;
    stroke(ctx, pal.outline, 1.5);
    // pocket flap
    ctx.beginPath();
    ctx.moveTo(pocketX, pocketY + pocketH * 0.35);
    ctx.lineTo(pocketX + pocketW, pocketY + pocketH * 0.35);
    ctx.strokeStyle = pal.outline;
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// Boots / Dress Shoes
// ---------------------------------------------------------------------------

/**
 * drawBoots — Ankle boots or dress shoes with a 2px outline.
 * Tactical variants get chunky combat boots. Executive/classic get slim dress shoes.
 */
export function drawBoots(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette,
  variant: SuitVariant
): void {
  const { cx, ankleY, groundY, legW } = sk;
  const lw = legW / 2;
  const isTactical = variant === 'military' || variant === 'armor_suit';
  const bootH = groundY - ankleY;
  const shoeColor = isTactical ? '#2A1A0A' : '#1A1A1A';
  const shoeMid = isTactical ? '#4A2E14' : '#333333';
  const shoeLight = isTactical ? '#6A4422' : '#555555';

  const drawSingleBoot = (side: 'left' | 'right'): void => {
    const sign = side === 'left' ? -1 : 1;
    const bx = cx + sign * lw * 0.1; // inner edge x
    const ox = cx + sign * (lw + (isTactical ? 8 : 4)); // outer edge x

    // Sole extrusion
    const soleH = isTactical ? 8 : 5;
    ctx.beginPath();
    if (side === 'left') {
      ctx.moveTo(cx + 4, groundY);
      ctx.lineTo(ox - 2, groundY);
      ctx.lineTo(ox, groundY - soleH);
      ctx.lineTo(cx + 6, groundY - soleH);
    } else {
      ctx.moveTo(cx - 4, groundY);
      ctx.lineTo(ox + 2, groundY);
      ctx.lineTo(ox, groundY - soleH);
      ctx.lineTo(cx - 6, groundY - soleH);
    }
    ctx.closePath();
    ctx.fillStyle = '#111111';
    ctx.fill();
    stroke(ctx, pal.outline, 1.5);

    // Upper boot body
    ctx.beginPath();
    if (side === 'left') {
      ctx.moveTo(ox, ankleY);
      ctx.bezierCurveTo(
        ox + 4,
        ankleY + bootH * 0.3,
        ox + 6,
        ankleY + bootH * 0.7,
        ox + 2,
        groundY - soleH
      );
      ctx.lineTo(cx + 6, groundY - soleH);
      ctx.bezierCurveTo(
        cx + 4,
        ankleY + bootH * 0.6,
        cx + 2,
        ankleY + bootH * 0.3,
        cx + 2,
        ankleY
      );
    } else {
      ctx.moveTo(ox, ankleY);
      ctx.bezierCurveTo(
        ox - 4,
        ankleY + bootH * 0.3,
        ox - 6,
        ankleY + bootH * 0.7,
        ox - 2,
        groundY - soleH
      );
      ctx.lineTo(cx - 6, groundY - soleH);
      ctx.bezierCurveTo(
        cx - 4,
        ankleY + bootH * 0.6,
        cx - 2,
        ankleY + bootH * 0.3,
        cx - 2,
        ankleY
      );
    }
    ctx.closePath();

    if (side === 'left') {
      fillGradLR(ctx, ox, cx + 2, shoeColor, shoeMid, shoeLight);
    } else {
      fillGradLR(ctx, cx - 2, ox, shoeLight, shoeMid, shoeColor);
    }
    ctx.fill();
    stroke(ctx, pal.outline, 2);

    // Toecap highlight
    ctx.beginPath();
    if (side === 'left') {
      ctx.ellipse(ox + 1, groundY - soleH - 3, 6, 3, -0.2, 0, Math.PI * 2);
    } else {
      ctx.ellipse(ox - 1, groundY - soleH - 3, 6, 3, 0.2, 0, Math.PI * 2);
    }
    ctx.fillStyle = shoeLight;
    ctx.globalAlpha = 0.45;
    ctx.fill();
    ctx.globalAlpha = 1;

    // Tactical: lace detail
    if (isTactical) {
      const laceY0 = ankleY + bootH * 0.15;
      const laceY1 = ankleY + bootH * 0.55;
      const steps = 4;
      ctx.strokeStyle = '#8B7355';
      ctx.lineWidth = 1;
      ctx.globalAlpha = 0.7;
      for (let i = 0; i < steps; i++) {
        const ly = laceY0 + (laceY1 - laceY0) * (i / (steps - 1));
        const innerX = cx + sign * 4;
        const outerX = cx + sign * (lw + 2);
        ctx.beginPath();
        ctx.moveTo(innerX, ly);
        ctx.lineTo(outerX, ly);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    } else {
      // Dress shoe: thin stitching line
      ctx.beginPath();
      const tx1 = side === 'left' ? ox - 2 : cx - 2;
      const tx2 = side === 'left' ? cx + 4 : ox - 4;
      ctx.moveTo(tx1, ankleY + bootH * 0.2);
      ctx.bezierCurveTo(
        tx1 + sign * 2,
        ankleY + bootH * 0.5,
        tx2 + sign * 2,
        ankleY + bootH * 0.7,
        tx2,
        groundY - soleH - 1
      );
      ctx.strokeStyle = '#555555';
      ctx.lineWidth = 1;
      ctx.globalAlpha = 0.5;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  };

  ctx.save();
  drawSingleBoot('left');
  drawSingleBoot('right');
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Jacket Body (torso)
// ---------------------------------------------------------------------------

/**
 * drawJacketBody — Main torso jacket with gradient shading.
 * Shape varies by variant: executive gets broader padded shoulders,
 * military gets squared-off angular silhouette, turtleneck omits lapel gap.
 */
export function drawJacketBody(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette,
  variant: SuitVariant
): void {
  const { cx, neckBot, shoulderY, shoulderW, waistY, waistW, hipY, hipW } = sk;
  const sw = shoulderW / 2;
  const ww = waistW / 2;
  const hw = hipW / 2;

  // Shoulder padding for executive / armor
  const padExtra =
    variant === 'double_breasted' || variant === 'armor_suit' ? 8 : 0;

  // Left body half
  ctx.save();
  ctx.beginPath();
  // Start at neck-left
  ctx.moveTo(cx - 12, neckBot);
  // Shoulder curve left
  ctx.bezierCurveTo(
    cx - sw * 0.5,
    neckBot + 4,
    cx - sw - padExtra,
    shoulderY + 4,
    cx - sw - padExtra,
    shoulderY + 8
  );
  // Down outer arm edge to waist
  ctx.bezierCurveTo(
    cx - sw - padExtra - 2,
    shoulderY + (waistY - shoulderY) * 0.35,
    cx - ww - 4,
    waistY - 10,
    cx - ww,
    waistY
  );
  // Waist to hip flare
  ctx.bezierCurveTo(
    cx - ww - 2,
    waistY + (hipY - waistY) * 0.4,
    cx - hw,
    hipY - 6,
    cx - hw,
    hipY
  );
  // Bottom center
  ctx.lineTo(cx, hipY);
  // Center-front back up to collar
  ctx.lineTo(cx, neckBot + 2);
  ctx.closePath();

  fillGradLR(
    ctx,
    cx - sw - padExtra - 4,
    cx + 2,
    pal.suitDark,
    pal.suit,
    pal.suitLight
  );
  ctx.fill();
  stroke(ctx, pal.outline, 2);

  // Right body half
  ctx.beginPath();
  ctx.moveTo(cx + 12, neckBot);
  ctx.bezierCurveTo(
    cx + sw * 0.5,
    neckBot + 4,
    cx + sw + padExtra,
    shoulderY + 4,
    cx + sw + padExtra,
    shoulderY + 8
  );
  ctx.bezierCurveTo(
    cx + sw + padExtra + 2,
    shoulderY + (waistY - shoulderY) * 0.35,
    cx + ww + 4,
    waistY - 10,
    cx + ww,
    waistY
  );
  ctx.bezierCurveTo(
    cx + ww + 2,
    waistY + (hipY - waistY) * 0.4,
    cx + hw,
    hipY - 6,
    cx + hw,
    hipY
  );
  ctx.lineTo(cx, hipY);
  ctx.lineTo(cx, neckBot + 2);
  ctx.closePath();

  fillGradLR(
    ctx,
    cx - 2,
    cx + sw + padExtra + 4,
    pal.suitLight,
    pal.suit,
    pal.suitDark
  );
  ctx.fill();
  stroke(ctx, pal.outline, 2);

  // Jacket hem band (bottom edge reinforcement)
  const hemH = 10;
  ctx.beginPath();
  ctx.rect(cx - hw, hipY - hemH, hipW, hemH + 2);
  ctx.fillStyle = pal.suitDark;
  ctx.globalAlpha = 0.3;
  ctx.fill();
  ctx.globalAlpha = 1;

  // Button placket center seam
  ctx.beginPath();
  ctx.moveTo(cx, neckBot + 8);
  ctx.lineTo(cx, hipY);
  ctx.strokeStyle = pal.suitDark;
  ctx.lineWidth = 1;
  ctx.globalAlpha = 0.5;
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Buttons
  const buttonCount = variant === 'double_breasted' ? 4 : 2;
  const btnSpacing = (hipY - waistY + 20) / (buttonCount + 1);
  const btnY0 = waistY - 20;
  for (let i = 0; i < buttonCount; i++) {
    const by = btnY0 + btnSpacing * (i + 1);
    const bxOffset = variant === 'double_breasted' ? 10 : 0;
    [-bxOffset - 4, bxOffset + 4].forEach((bx) => {
      if (variant !== 'double_breasted' && bx !== -4) return;
      ctx.beginPath();
      ctx.arc(cx + bx, by, 3, 0, Math.PI * 2);
      ctx.fillStyle = pal.suitAccent;
      ctx.fill();
      stroke(ctx, pal.outline, 1);
    });
  }

  // Armor plating for armor_suit variant
  if (variant === 'armor_suit') {
    // Left chest plate
    ctx.beginPath();
    ctx.moveTo(cx - 8, shoulderY + 12);
    ctx.bezierCurveTo(
      cx - sw * 0.7,
      shoulderY + 16,
      cx - sw * 0.65,
      waistY - 20,
      cx - ww * 0.5,
      waistY - 10
    );
    ctx.lineTo(cx - 6, waistY - 8);
    ctx.bezierCurveTo(
      cx - 6,
      waistY - 30,
      cx - sw * 0.3,
      shoulderY + 30,
      cx - 6,
      shoulderY + 14
    );
    ctx.closePath();
    ctx.fillStyle = pal.suitLight;
    ctx.globalAlpha = 0.35;
    ctx.fill();
    stroke(ctx, pal.outline, 1.5);
    ctx.globalAlpha = 1;
    // Right chest plate
    ctx.beginPath();
    ctx.moveTo(cx + 8, shoulderY + 12);
    ctx.bezierCurveTo(
      cx + sw * 0.7,
      shoulderY + 16,
      cx + sw * 0.65,
      waistY - 20,
      cx + ww * 0.5,
      waistY - 10
    );
    ctx.lineTo(cx + 6, waistY - 8);
    ctx.bezierCurveTo(
      cx + 6,
      waistY - 30,
      cx + sw * 0.3,
      shoulderY + 30,
      cx + 6,
      shoulderY + 14
    );
    ctx.closePath();
    ctx.fillStyle = pal.suitLight;
    ctx.globalAlpha = 0.35;
    ctx.fill();
    stroke(ctx, pal.outline, 1.5);
    ctx.globalAlpha = 1;
  }

  // Military zip down center
  if (variant === 'military') {
    ctx.beginPath();
    ctx.moveTo(cx - 1, neckBot + 14);
    ctx.lineTo(cx - 1, hipY - 8);
    ctx.moveTo(cx + 1, neckBot + 14);
    ctx.lineTo(cx + 1, hipY - 8);
    ctx.strokeStyle = pal.suitAccent;
    ctx.lineWidth = 1.5;
    ctx.globalAlpha = 0.8;
    ctx.stroke();
    ctx.globalAlpha = 1;
    // Zip puller
    ctx.beginPath();
    ctx.arc(cx, neckBot + 22, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = '#C0C0C0';
    ctx.fill();
    stroke(ctx, pal.outline, 1);
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// Lapels
// ---------------------------------------------------------------------------

/**
 * drawLapels — Lapel shapes vary strongly by suit variant.
 * classic: notched lapels. double_breasted: wide peak lapels.
 * three_piece: standard notch + vest peek. military: no traditional lapel, collar tabs.
 * armor_suit: plate gorget.
 */
export function drawLapels(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette,
  variant: SuitVariant
): void {
  const { cx, neckBot, shoulderY, waistY } = sk;
  const collarBase = neckBot + 4;
  const lapelBottom = waistY - 30;

  ctx.save();

  if (variant === 'turtleneck') {
    // Turtleneck collar — high folded band
    const tw = 18;
    const th = 26;
    // Outer fold
    ctx.beginPath();
    ctx.moveTo(cx - tw, neckBot - th * 0.3);
    ctx.bezierCurveTo(
      cx - tw + 2,
      neckBot + th * 0.3,
      cx - tw + 4,
      neckBot + th,
      cx - 6,
      neckBot + th
    );
    ctx.lineTo(cx + 6, neckBot + th);
    ctx.bezierCurveTo(
      cx + tw - 4,
      neckBot + th,
      cx + tw - 2,
      neckBot + th * 0.3,
      cx + tw,
      neckBot - th * 0.3
    );
    ctx.bezierCurveTo(
      cx + tw * 0.7,
      neckBot - 4,
      cx + 10,
      neckBot - 8,
      cx,
      neckBot - 6
    );
    ctx.bezierCurveTo(
      cx - 10,
      neckBot - 8,
      cx - tw * 0.7,
      neckBot - 4,
      cx - tw,
      neckBot - th * 0.3
    );
    ctx.closePath();
    fillGradTB(ctx, neckBot - th * 0.3, neckBot + th, pal.suit, pal.suitDark);
    ctx.fill();
    stroke(ctx, pal.outline, 2);
    // Fold crease
    ctx.beginPath();
    ctx.moveTo(cx - tw + 4, neckBot + 4);
    ctx.bezierCurveTo(
      cx - 8,
      neckBot + th * 0.6,
      cx + 8,
      neckBot + th * 0.6,
      cx + tw - 4,
      neckBot + 4
    );
    ctx.strokeStyle = pal.suitDark;
    ctx.lineWidth = 1.5;
    ctx.globalAlpha = 0.6;
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.restore();
    return;
  }

  if (variant === 'military') {
    // Military mandarin/stand collar + shoulder tab hints
    const cw = 14;
    // Stand collar left
    ctx.beginPath();
    ctx.moveTo(cx - 2, neckBot - 6);
    ctx.bezierCurveTo(
      cx - cw,
      neckBot - 4,
      cx - cw - 2,
      collarBase + 10,
      cx - cw + 2,
      collarBase + 18
    );
    ctx.lineTo(cx - 4, collarBase + 16);
    ctx.bezierCurveTo(
      cx - 6,
      collarBase + 8,
      cx - 4,
      neckBot + 2,
      cx - 2,
      neckBot + 1
    );
    ctx.closePath();
    fillGradLR(ctx, cx - cw - 4, cx - 2, pal.suitDark, pal.suit, pal.suitLight);
    ctx.fill();
    stroke(ctx, pal.outline, 1.5);
    // Stand collar right
    ctx.beginPath();
    ctx.moveTo(cx + 2, neckBot - 6);
    ctx.bezierCurveTo(
      cx + cw,
      neckBot - 4,
      cx + cw + 2,
      collarBase + 10,
      cx + cw - 2,
      collarBase + 18
    );
    ctx.lineTo(cx + 4, collarBase + 16);
    ctx.bezierCurveTo(
      cx + 6,
      collarBase + 8,
      cx + 4,
      neckBot + 2,
      cx + 2,
      neckBot + 1
    );
    ctx.closePath();
    fillGradLR(ctx, cx + 2, cx + cw + 4, pal.suitLight, pal.suit, pal.suitDark);
    ctx.fill();
    stroke(ctx, pal.outline, 1.5);
    // Collar insignia pip
    ctx.beginPath();
    ctx.arc(cx - cw * 0.5, collarBase + 8, 3, 0, Math.PI * 2);
    ctx.fillStyle = pal.suitAccent;
    ctx.fill();
    stroke(ctx, pal.outline, 1);
    ctx.beginPath();
    ctx.arc(cx + cw * 0.5, collarBase + 8, 3, 0, Math.PI * 2);
    ctx.fillStyle = pal.suitAccent;
    ctx.fill();
    stroke(ctx, pal.outline, 1);
    ctx.restore();
    return;
  }

  if (variant === 'armor_suit') {
    // Gorget / plate collar
    ctx.beginPath();
    ctx.moveTo(cx - 20, neckBot);
    ctx.bezierCurveTo(
      cx - 22,
      neckBot + 8,
      cx - 18,
      collarBase + 22,
      cx - 8,
      collarBase + 28
    );
    ctx.lineTo(cx + 8, collarBase + 28);
    ctx.bezierCurveTo(
      cx + 18,
      collarBase + 22,
      cx + 22,
      neckBot + 8,
      cx + 20,
      neckBot
    );
    ctx.bezierCurveTo(
      cx + 14,
      neckBot - 4,
      cx - 14,
      neckBot - 4,
      cx - 20,
      neckBot
    );
    ctx.closePath();
    const gGorget = ctx.createLinearGradient(
      cx - 22,
      neckBot,
      cx + 22,
      neckBot
    );
    gGorget.addColorStop(0, pal.suitDark);
    gGorget.addColorStop(0.4, pal.suitLight);
    gGorget.addColorStop(0.6, pal.suitLight);
    gGorget.addColorStop(1, pal.suitDark);
    ctx.fillStyle = gGorget;
    ctx.fill();
    stroke(ctx, pal.outline, 2);
    // Rivet detail
    [cx - 14, cx, cx + 14].forEach((rx) => {
      ctx.beginPath();
      ctx.arc(rx, collarBase + 10, 2, 0, Math.PI * 2);
      ctx.fillStyle = '#D0C080';
      ctx.fill();
    });
    ctx.restore();
    return;
  }

  // Classic / double_breasted / three_piece / blazer_casual — notched or peak lapels
  const isPeak = variant === 'double_breasted';
  const lapelW = isPeak ? 28 : 22;
  const lapelTip = isPeak ? shoulderY + 20 : shoulderY + 28;

  // Left lapel
  ctx.beginPath();
  ctx.moveTo(cx - 4, collarBase);
  if (isPeak) {
    // Peak lapel: sharp upward point
    ctx.lineTo(cx - lapelW - 6, lapelTip - 10);
    ctx.lineTo(cx - lapelW + 4, lapelTip + 14);
  } else {
    // Notch lapel: stepped gorge notch
    ctx.lineTo(cx - lapelW, lapelTip);
    ctx.lineTo(cx - lapelW + 6, lapelTip + 10);
  }
  ctx.bezierCurveTo(
    cx - lapelW * 0.5,
    lapelBottom + 10,
    cx - 12,
    lapelBottom + 4,
    cx - 6,
    lapelBottom
  );
  ctx.lineTo(cx - 4, collarBase + 10);
  ctx.closePath();
  fillGradLR(
    ctx,
    cx - lapelW - 6,
    cx - 3,
    pal.suitDark,
    pal.suit,
    pal.suitLight
  );
  ctx.fill();
  stroke(ctx, pal.outline, 1.5);

  // Right lapel
  ctx.beginPath();
  ctx.moveTo(cx + 4, collarBase);
  if (isPeak) {
    ctx.lineTo(cx + lapelW + 6, lapelTip - 10);
    ctx.lineTo(cx + lapelW - 4, lapelTip + 14);
  } else {
    ctx.lineTo(cx + lapelW, lapelTip);
    ctx.lineTo(cx + lapelW - 6, lapelTip + 10);
  }
  ctx.bezierCurveTo(
    cx + lapelW * 0.5,
    lapelBottom + 10,
    cx + 12,
    lapelBottom + 4,
    cx + 6,
    lapelBottom
  );
  ctx.lineTo(cx + 4, collarBase + 10);
  ctx.closePath();
  fillGradLR(
    ctx,
    cx + 3,
    cx + lapelW + 6,
    pal.suitLight,
    pal.suit,
    pal.suitDark
  );
  ctx.fill();
  stroke(ctx, pal.outline, 1.5);

  // Pocket square (executive / double-breasted)
  if (isPeak) {
    const psx = cx + lapelW * 0.6;
    const psy = shoulderY + (waistY - shoulderY) * 0.18;
    ctx.beginPath();
    ctx.moveTo(psx, psy);
    ctx.lineTo(psx + 10, psy - 2);
    ctx.lineTo(psx + 12, psy + 10);
    ctx.lineTo(psx + 2, psy + 12);
    ctx.closePath();
    ctx.fillStyle = '#F8F4E8';
    ctx.fill();
    stroke(ctx, pal.outline, 1);
  }

  // Three-piece: vest lapel peek
  if (variant === 'three_piece') {
    ctx.beginPath();
    ctx.moveTo(cx - 5, lapelBottom + 2);
    ctx.lineTo(cx - 5, waistY + 10);
    ctx.lineTo(cx + 5, waistY + 10);
    ctx.lineTo(cx + 5, lapelBottom + 2);
    ctx.strokeStyle = pal.suitLight;
    ctx.lineWidth = 6;
    ctx.globalAlpha = 0.6;
    ctx.stroke();
    ctx.globalAlpha = 1;
    // Vest buttons
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(cx, lapelBottom + 10 + i * 12, 2, 0, Math.PI * 2);
      ctx.fillStyle = pal.suitAccent;
      ctx.fill();
    }
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// Shirt and Tie
// ---------------------------------------------------------------------------

/**
 * drawShirtTie — White shirt visible at collar and center, plus tie.
 * Turtleneck / military / armor variants skip the shirt peek.
 */
export function drawShirtTie(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette
): void {
  const { cx, neckBot, waistY } = sk;
  const collarBase = neckBot + 4;
  const shirtVisible = waistY - 20;

  ctx.save();

  // Shirt center strip
  ctx.beginPath();
  ctx.moveTo(cx - 6, collarBase + 4);
  ctx.bezierCurveTo(
    cx - 8,
    collarBase + 20,
    cx - 7,
    shirtVisible - 10,
    cx - 5,
    shirtVisible
  );
  ctx.lineTo(cx + 5, shirtVisible);
  ctx.bezierCurveTo(
    cx + 7,
    shirtVisible - 10,
    cx + 8,
    collarBase + 20,
    cx + 6,
    collarBase + 4
  );
  ctx.closePath();
  ctx.fillStyle = pal.shirt;
  ctx.fill();

  // Collar wings
  // Left collar
  ctx.beginPath();
  ctx.moveTo(cx - 4, collarBase);
  ctx.bezierCurveTo(
    cx - 14,
    collarBase - 2,
    cx - 18,
    collarBase + 8,
    cx - 16,
    collarBase + 16
  );
  ctx.lineTo(cx - 6, collarBase + 12);
  ctx.bezierCurveTo(
    cx - 4,
    collarBase + 6,
    cx - 4,
    collarBase + 3,
    cx - 4,
    collarBase
  );
  ctx.closePath();
  ctx.fillStyle = pal.shirt;
  ctx.fill();
  stroke(ctx, pal.outline, 1.5);
  // Right collar
  ctx.beginPath();
  ctx.moveTo(cx + 4, collarBase);
  ctx.bezierCurveTo(
    cx + 14,
    collarBase - 2,
    cx + 18,
    collarBase + 8,
    cx + 16,
    collarBase + 16
  );
  ctx.lineTo(cx + 6, collarBase + 12);
  ctx.bezierCurveTo(
    cx + 4,
    collarBase + 6,
    cx + 4,
    collarBase + 3,
    cx + 4,
    collarBase
  );
  ctx.closePath();
  ctx.fillStyle = pal.shirt;
  ctx.fill();
  stroke(ctx, pal.outline, 1.5);

  // Shirt button placket
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(cx, collarBase + 18 + i * 12, 1.5, 0, Math.PI * 2);
    ctx.fillStyle = '#CCCCCC';
    ctx.fill();
  }

  // Tie
  const tieKnotY = collarBase + 14;
  const tieTopW = 6;
  const tieMidW = 11;
  const tieBotY = shirtVisible - 4;
  const tieBotW = 9;

  // Tie body
  ctx.beginPath();
  ctx.moveTo(cx - tieKnotY * 0 - 4, tieKnotY);
  ctx.bezierCurveTo(
    cx - tieMidW,
    tieKnotY + (tieBotY - tieKnotY) * 0.3,
    cx - tieBotW,
    tieBotY - 16,
    cx - tieBotW + 2,
    tieBotY - 8
  );
  ctx.lineTo(cx, tieBotY + 8); // point
  ctx.lineTo(cx + tieBotW - 2, tieBotY - 8);
  ctx.bezierCurveTo(
    cx + tieBotW,
    tieBotY - 16,
    cx + tieMidW,
    tieKnotY + (tieBotY - tieKnotY) * 0.3,
    cx + 4,
    tieKnotY
  );
  ctx.closePath();

  const tieGrad = ctx.createLinearGradient(
    cx - tieMidW,
    tieKnotY,
    cx + tieMidW,
    tieBotY
  );
  tieGrad.addColorStop(0, pal.tie);
  tieGrad.addColorStop(0.5, pal.suitAccent);
  tieGrad.addColorStop(1, pal.suitDark);
  ctx.fillStyle = tieGrad;
  ctx.fill();
  stroke(ctx, pal.outline, 1.5);

  // Tie highlight stripe
  ctx.beginPath();
  ctx.moveTo(cx - 2, tieKnotY + 10);
  ctx.bezierCurveTo(
    cx - 1,
    tieKnotY + (tieBotY - tieKnotY) * 0.5,
    cx - 2,
    tieBotY - 14,
    cx - 1,
    tieBotY
  );
  ctx.strokeStyle = pal.suitLight;
  ctx.lineWidth = 1.5;
  ctx.globalAlpha = 0.4;
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Tie knot
  ctx.beginPath();
  ctx.moveTo(cx - tieTopW, tieKnotY);
  ctx.bezierCurveTo(
    cx - tieTopW + 1,
    tieKnotY - 6,
    cx + tieTopW - 1,
    tieKnotY - 6,
    cx + tieTopW,
    tieKnotY
  );
  ctx.bezierCurveTo(
    cx + tieTopW - 2,
    tieKnotY + 6,
    cx - tieTopW + 2,
    tieKnotY + 6,
    cx - tieTopW,
    tieKnotY
  );
  ctx.closePath();
  ctx.fillStyle = pal.suitAccent;
  ctx.fill();
  stroke(ctx, pal.outline, 1.5);

  ctx.restore();
}

// ---------------------------------------------------------------------------
// Jacket Arms
// ---------------------------------------------------------------------------

/**
 * drawJacketArms — Both arms with sleeve shading.
 * Engineering / blazer_casual: slightly shorter sleeve, rolled cuff hint.
 * Armor_suit: armored vambrace over sleeve.
 * Double_breasted: gold cufflink dots near handY.
 */
export function drawJacketArms(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette,
  variant: SuitVariant,
  armsUp = false,
  stanceAngle = 0
): void {
  const { cx, shoulderY, shoulderW, elbowY, handY, armW } = sk;
  const sw = shoulderW / 2;
  const aw = armW / 2;
  const padExtra =
    variant === 'double_breasted' || variant === 'armor_suit' ? 8 : 0;

  // Rolled sleeves for casual/engineering
  const isRolled = variant === 'blazer_casual';

  const drawArm = (side: 'left' | 'right'): void => {
    const sign = side === 'left' ? -1 : 1;
    const shouldX = cx + sign * (sw + padExtra);
    const elbowX = cx + sign * (sw + padExtra * 0.5 + 6);
    const handX = cx + sign * (sw * 0.6 + 4);

    // Sleeve body
    ctx.beginPath();
    // Outer edge: shoulder → elbow → hand
    ctx.moveTo(shouldX, shoulderY + 10);
    ctx.bezierCurveTo(
      shouldX + sign * 4,
      shoulderY + (elbowY - shoulderY) * 0.4,
      elbowX + sign * 2,
      elbowY - 6,
      elbowX,
      elbowY
    );
    ctx.bezierCurveTo(
      elbowX - sign * 2,
      elbowY + (handY - elbowY) * 0.4,
      handX + sign * aw,
      handY - 8,
      handX + sign * aw,
      handY
    );
    // Cuff bottom
    ctx.lineTo(handX - sign * aw, handY);
    // Inner edge: hand → elbow → shoulder
    ctx.bezierCurveTo(
      handX - sign * aw,
      handY - 8,
      elbowX - sign * (aw + 4),
      elbowY + (handY - elbowY) * 0.4,
      elbowX - sign * (aw + 2),
      elbowY
    );
    ctx.bezierCurveTo(
      elbowX - sign * (aw + 4),
      elbowY - 6,
      shouldX - sign * aw,
      shoulderY + (elbowY - shoulderY) * 0.4,
      shouldX - sign * aw,
      shoulderY + 10
    );
    ctx.closePath();

    if (side === 'left') {
      fillGradLR(
        ctx,
        shouldX - aw - 2,
        shouldX + 2,
        pal.suitDark,
        pal.suit,
        pal.suitLight
      );
    } else {
      fillGradLR(
        ctx,
        shouldX - 2,
        shouldX + aw + 2,
        pal.suitLight,
        pal.suit,
        pal.suitDark
      );
    }
    ctx.fill();
    stroke(ctx, pal.outline, 2);

    // Elbow shading crease
    ctx.beginPath();
    ctx.moveTo(elbowX + sign * aw * 0.5, elbowY - 8);
    ctx.bezierCurveTo(
      elbowX + sign * aw * 0.3,
      elbowY + 4,
      elbowX - sign * aw * 0.1,
      elbowY + 6,
      elbowX - sign * aw * 0.4,
      elbowY + 2
    );
    ctx.strokeStyle = pal.suitDark;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.4;
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Cuff
    const cuffH = isRolled ? 14 : 10;
    ctx.beginPath();
    ctx.rect(handX - sign * aw - 1, handY - cuffH, sign * aw * 2 + 2, cuffH);
    if (isRolled) {
      // Rolled cuff: shirt fabric revealed
      ctx.fillStyle = pal.shirt;
    } else {
      ctx.fillStyle = pal.suitDark;
    }
    ctx.fill();
    stroke(ctx, pal.outline, 1.5);

    // Rolled cuff detail crease
    if (isRolled) {
      ctx.beginPath();
      ctx.moveTo(handX - sign * aw, handY - cuffH * 0.5);
      ctx.lineTo(handX + sign * aw, handY - cuffH * 0.5);
      ctx.strokeStyle = '#CCCCCC';
      ctx.lineWidth = 1;
      ctx.globalAlpha = 0.6;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Cufflink (executive / double_breasted)
    if (variant === 'double_breasted') {
      ctx.beginPath();
      ctx.arc(handX, handY - 5, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#D4AF37'; // gold
      ctx.fill();
      stroke(ctx, pal.outline, 1);
    }

    // Armor vambrace (armor_suit)
    if (variant === 'armor_suit') {
      const vx0 = handX - sign * aw - 2;
      const vx1 = handX + sign * aw + 2;
      const vy0 = elbowY + (handY - elbowY) * 0.15;
      const vy1 = handY - 2;
      ctx.beginPath();
      roundRect(
        ctx,
        Math.min(vx0, vx1),
        vy0,
        Math.abs(vx1 - vx0),
        vy1 - vy0,
        4
      );
      const vGrad = ctx.createLinearGradient(
        Math.min(vx0, vx1),
        0,
        Math.max(vx0, vx1),
        0
      );
      vGrad.addColorStop(0, pal.suitDark);
      vGrad.addColorStop(0.45, pal.suitLight);
      vGrad.addColorStop(1, pal.suitDark);
      ctx.fillStyle = vGrad;
      ctx.globalAlpha = 0.85;
      ctx.fill();
      ctx.globalAlpha = 1;
      stroke(ctx, pal.outline, 1.5);
      // Rivet row
      const midX = (Math.min(vx0, vx1) + Math.max(vx0, vx1)) / 2;
      [vy0 + 8, vy0 + (vy1 - vy0) * 0.5, vy1 - 8].forEach((ry) => {
        ctx.beginPath();
        ctx.arc(midX + sign * aw * 0.5, ry, 2, 0, Math.PI * 2);
        ctx.fillStyle = '#C0A840';
        ctx.fill();
      });
    }

    // Shoulder seam line
    ctx.beginPath();
    ctx.moveTo(shouldX - sign * aw * 0.5, shoulderY + 8);
    ctx.lineTo(shouldX + sign * aw * 0.5, shoulderY + 8);
    ctx.strokeStyle = pal.suitDark;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.5;
    ctx.stroke();
    ctx.globalAlpha = 1;
  };

  ctx.save();
  if (armsUp) {
    withArmRaised(ctx, sk, 'left', () => drawArm('left'));
    withArmRaised(ctx, sk, 'right', () => drawArm('right'));
  } else {
    withArmAtAngle(ctx, sk, 'left', stanceAngle, () => drawArm('left'));
    withArmAtAngle(ctx, sk, 'right', stanceAngle, () => drawArm('right'));
  }

  // Shoulder epaulettes for military
  if (variant === 'military') {
    (['left', 'right'] as const).forEach((side) => {
      const sign = side === 'left' ? -1 : 1;
      const epX = cx + sign * (sw + padExtra);
      const epY = shoulderY + 4;
      ctx.beginPath();
      ctx.moveTo(epX - sign * 14, epY - 4);
      ctx.lineTo(epX + sign * 4, epY - 6);
      ctx.lineTo(epX + sign * 6, epY + 10);
      ctx.lineTo(epX - sign * 12, epY + 12);
      ctx.closePath();
      ctx.fillStyle = pal.suitAccent;
      ctx.fill();
      stroke(ctx, pal.outline, 1.5);
      // Epaulette pip
      ctx.beginPath();
      ctx.arc(epX - sign * 4, epY + 3, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#FFD700';
      ctx.fill();
    });
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// Variant-specific suit draw functions
// ---------------------------------------------------------------------------

function drawClassicSuit(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette,
  cfg: CharConfig,
  armsUp = false
): void {
  drawTrousers(ctx, sk, pal, 'classic');
  drawBoots(ctx, sk, pal, 'classic');
  drawJacketBody(ctx, sk, pal, 'classic');
  drawShirtTie(ctx, sk, pal);
  drawLapels(ctx, sk, pal, 'classic');
  drawJacketArms(ctx, sk, pal, 'classic', armsUp, getStanceArmAngle(cfg.pose));
}

function drawDoubleBreasted(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette,
  cfg: CharConfig,
  armsUp = false
): void {
  drawTrousers(ctx, sk, pal, 'double_breasted');
  drawBoots(ctx, sk, pal, 'double_breasted');
  drawJacketBody(ctx, sk, pal, 'double_breasted');
  drawShirtTie(ctx, sk, pal);
  drawLapels(ctx, sk, pal, 'double_breasted');
  drawJacketArms(ctx, sk, pal, 'double_breasted', armsUp, getStanceArmAngle(cfg.pose));
}

function drawThreePiece(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette,
  cfg: CharConfig,
  armsUp = false
): void {
  drawTrousers(ctx, sk, pal, 'three_piece');
  drawBoots(ctx, sk, pal, 'three_piece');
  drawJacketBody(ctx, sk, pal, 'three_piece');
  drawShirtTie(ctx, sk, pal);
  drawLapels(ctx, sk, pal, 'three_piece');
  drawJacketArms(ctx, sk, pal, 'three_piece', armsUp, getStanceArmAngle(cfg.pose));
}

function drawTurtleneck(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette,
  cfg: CharConfig,
  armsUp = false
): void {
  drawTrousers(ctx, sk, pal, 'turtleneck');
  drawBoots(ctx, sk, pal, 'turtleneck');
  drawJacketBody(ctx, sk, pal, 'turtleneck');
  // No shirt/tie for turtleneck — lapel draws the collar
  drawLapels(ctx, sk, pal, 'turtleneck');
  drawJacketArms(ctx, sk, pal, 'turtleneck', armsUp, getStanceArmAngle(cfg.pose));
}

function drawBlazerCasual(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette,
  cfg: CharConfig,
  armsUp = false
): void {
  drawTrousers(ctx, sk, pal, 'blazer_casual');
  drawBoots(ctx, sk, pal, 'blazer_casual');
  drawJacketBody(ctx, sk, pal, 'blazer_casual');
  drawShirtTie(ctx, sk, pal);
  drawLapels(ctx, sk, pal, 'blazer_casual');
  drawJacketArms(ctx, sk, pal, 'blazer_casual', armsUp, getStanceArmAngle(cfg.pose));
}

function drawMilitary(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette,
  cfg: CharConfig,
  armsUp = false
): void {
  drawTrousers(ctx, sk, pal, 'military');
  drawBoots(ctx, sk, pal, 'military');
  drawJacketBody(ctx, sk, pal, 'military');
  // No tie for military; collar rendered in lapels
  drawLapels(ctx, sk, pal, 'military');
  drawJacketArms(ctx, sk, pal, 'military', armsUp, getStanceArmAngle(cfg.pose));
  // Utility belt
  _drawUtilityBelt(ctx, sk, pal);
}

function drawRobe(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette,
  cfg: CharConfig,
  armsUp = false
): void {
  const { cx, neckBot, shoulderY, shoulderW, waistY, hipY, hipW, ankleY } = sk;
  const sw = shoulderW / 2;
  const hw = hipW / 2;

  // Full robe body
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - 10, neckBot + 6);
  ctx.bezierCurveTo(
    cx - sw - 2,
    shoulderY + 6,
    cx - sw - 8,
    waistY - 10,
    cx - hw - 14,
    hipY + 10
  );
  ctx.bezierCurveTo(
    cx - hw - 16,
    hipY + 30,
    cx - hw - 12,
    ankleY - 20,
    cx - hw - 6,
    ankleY + 2
  );
  ctx.lineTo(cx + hw + 6, ankleY + 2);
  ctx.bezierCurveTo(
    cx + hw + 12,
    ankleY - 20,
    cx + hw + 16,
    hipY + 30,
    cx + hw + 14,
    hipY + 10
  );
  ctx.bezierCurveTo(
    cx + sw + 8,
    waistY - 10,
    cx + sw + 2,
    shoulderY + 6,
    cx + 10,
    neckBot + 6
  );
  ctx.closePath();
  fillGradLR(
    ctx,
    cx - sw - 16,
    cx + sw + 16,
    pal.suitDark,
    pal.suit,
    pal.suitDark
  );
  ctx.fill();
  stroke(ctx, pal.outline, 2);

  // Robe center opening / placket
  ctx.beginPath();
  ctx.moveTo(cx - 8, neckBot + 10);
  ctx.bezierCurveTo(cx - 12, waistY, cx - 10, hipY, cx - 16, ankleY);
  ctx.moveTo(cx + 8, neckBot + 10);
  ctx.bezierCurveTo(cx + 12, waistY, cx + 10, hipY, cx + 16, ankleY);
  ctx.strokeStyle = pal.suitDark;
  ctx.lineWidth = 1.5;
  ctx.globalAlpha = 0.5;
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Robe decorative trim (hem and cuffs)
  ctx.beginPath();
  ctx.moveTo(cx - hw - 6, ankleY + 2);
  ctx.lineTo(cx + hw + 6, ankleY + 2);
  ctx.moveTo(cx - hw - 6, ankleY - 8);
  ctx.lineTo(cx + hw + 6, ankleY - 8);
  ctx.strokeStyle = pal.suitAccent;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Robe belt / sash
  ctx.beginPath();
  ctx.rect(cx - sw * 0.7, waistY - 10, sw * 1.4, 16);
  ctx.fillStyle = pal.suitAccent;
  ctx.globalAlpha = 0.75;
  ctx.fill();
  ctx.globalAlpha = 1;
  stroke(ctx, pal.outline, 1.5);

  // Robe wide sleeves
  (['left', 'right'] as const).forEach((side) => {
    const sign = side === 'left' ? -1 : 1;
    const sx = cx + sign * (sw + 2);
    const ex = cx + sign * (sw + 18);
    const drawSleeve = (): void => {
      ctx.beginPath();
      ctx.moveTo(sx, shoulderY + 8);
      ctx.bezierCurveTo(
        sx + sign * 6,
        shoulderY + 30,
        ex + sign * 4,
        waistY + 10,
        ex,
        waistY + 30
      );
      ctx.bezierCurveTo(
        ex - sign * 8,
        waistY + 40,
        sx - sign * 4,
        waistY + 20,
        sx - sign * 8,
        waistY - 10
      );
      ctx.closePath();
      if (side === 'left') {
        fillGradLR(ctx, ex - 4, sx + 2, pal.suitDark, pal.suit, pal.suitLight);
      } else {
        fillGradLR(ctx, sx - 2, ex + 4, pal.suitLight, pal.suit, pal.suitDark);
      }
      ctx.fill();
      stroke(ctx, pal.outline, 2);
      // Cuff trim
      ctx.beginPath();
      ctx.moveTo(sx - sign * 8, waistY - 5);
      ctx.bezierCurveTo(
        cx + sign * sw * 0.4,
        waistY + 25,
        ex - sign * 4,
        waistY + 35,
        ex,
        waistY + 30
      );
      ctx.strokeStyle = pal.suitAccent;
      ctx.lineWidth = 3;
      ctx.stroke();
    };

    if (armsUp) {
      withArmRaised(ctx, sk, side, drawSleeve);
    } else {
      withArmAtAngle(ctx, sk, side, getStanceArmAngle(cfg.pose), drawSleeve);
    }
  });

  drawLapels(ctx, sk, pal, 'classic');
  ctx.restore();
}

function drawArmorSuit(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette,
  cfg: CharConfig,
  armsUp = false
): void {
  drawTrousers(ctx, sk, pal, 'armor_suit');
  drawBoots(ctx, sk, pal, 'armor_suit');
  drawJacketBody(ctx, sk, pal, 'armor_suit');
  drawLapels(ctx, sk, pal, 'armor_suit');
  drawJacketArms(ctx, sk, pal, 'armor_suit', armsUp, getStanceArmAngle(cfg.pose));
  _drawUtilityBelt(ctx, sk, pal);
}

// ---------------------------------------------------------------------------
// Shared internal details
// ---------------------------------------------------------------------------

/** Utility belt for tactical/military characters. */
function _drawUtilityBelt(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette
): void {
  const { cx, waistY, waistW } = sk;
  const bh = 14;
  const bw = waistW + 10;
  ctx.save();
  ctx.beginPath();
  roundRect(ctx, cx - bw / 2, waistY - bh / 2, bw, bh, 3);
  const bg = ctx.createLinearGradient(cx - bw / 2, 0, cx + bw / 2, 0);
  bg.addColorStop(0, '#2A2A2A');
  bg.addColorStop(0.45, '#4A4A4A');
  bg.addColorStop(0.75, '#3A3A3A');
  bg.addColorStop(1, '#2A2A2A');
  ctx.fillStyle = bg;
  ctx.fill();
  stroke(ctx, pal.outline, 2);
  // Buckle center
  ctx.beginPath();
  roundRect(ctx, cx - 10, waistY - 7, 20, 14, 2);
  ctx.fillStyle = '#8B7A50';
  ctx.fill();
  stroke(ctx, pal.outline, 1.5);
  ctx.beginPath();
  roundRect(ctx, cx - 6, waistY - 4, 12, 8, 1);
  ctx.strokeStyle = '#5A5030';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Main dispatch
// ---------------------------------------------------------------------------

/**
 * drawSuit — Entry point. Dispatches to variant-specific draw functions.
 *
 * Draw order within: trousers → boots → jacket body → shirt/tie →
 *   jacket lapels → arms → hands → shoulder details.
 */
export function drawSuit(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette,
  cfg: CharConfig,
  armsUp = false
): void {
  switch (cfg.suitVariant) {
    case 'classic':
      drawClassicSuit(ctx, sk, pal, cfg, armsUp);
      break;
    case 'double_breasted':
      drawDoubleBreasted(ctx, sk, pal, cfg, armsUp);
      break;
    case 'three_piece':
      drawThreePiece(ctx, sk, pal, cfg, armsUp);
      break;
    case 'turtleneck':
      drawTurtleneck(ctx, sk, pal, cfg, armsUp);
      break;
    case 'blazer_casual':
      drawBlazerCasual(ctx, sk, pal, cfg, armsUp);
      break;
    case 'military':
      drawMilitary(ctx, sk, pal, cfg, armsUp);
      break;
    case 'robe':
      drawRobe(ctx, sk, pal, cfg, armsUp);
      break;
    case 'armor_suit':
      drawArmorSuit(ctx, sk, pal, cfg, armsUp);
      break;
    default: {
      // Exhaustive fallback — treat unknown as classic
      const _exhaustive: never = cfg.suitVariant;
      drawClassicSuit(ctx, sk, pal, cfg);
      break;
    }
  }
}
