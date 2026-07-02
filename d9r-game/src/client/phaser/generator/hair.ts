/**
 * Hair drawing module for the corporate-fantasy RPG character generator.
 * Provides 20 visually distinct hairstyles drawn on Canvas 2D.
 *
 * Draw-order contract:
 *   drawHairBack  — call BEFORE face/ears  (z-layer: behind face)
 *   drawHairFront — call AFTER  face/ears  (z-layer: in front of face)
 *   drawHair      — convenience that calls both in sequence (ignores z-order)
 */

import { CharConfig, CharPalette, Skeleton } from './types';

// ---------------------------------------------------------------------------
// Internal coordinate helper
// ---------------------------------------------------------------------------

interface H {
  cx: number;   // horizontal centre of head
  hy: number;   // vertical centre of head
  hw: number;   // half-width
  hh: number;   // half-height
  top: number;  // head oval top y
  bot: number;  // head oval bottom y (chin)
  left: number;
  right: number;
}

function hc(sk: Skeleton): H {
  const hw = sk.headW / 2;
  const hh = sk.headH / 2;
  return {
    cx: sk.cx, hy: sk.headCy, hw, hh,
    top:  sk.headCy - hh,
    bot:  sk.headCy + hh,
    left: sk.cx - hw,
    right: sk.cx + hw,
  };
}

function push(ctx: CanvasRenderingContext2D, fn: () => void): void {
  ctx.save();
  fn();
  ctx.restore();
}

/** Fill path with hair colour and hairDark outline. */
function hairFill(ctx: CanvasRenderingContext2D, pal: CharPalette, lw = 1.5): void {
  ctx.fillStyle = pal.hair;
  ctx.fill();
  ctx.strokeStyle = pal.hairDark;
  ctx.lineWidth = lw;
  ctx.stroke();
}

/** Draw a single quadratic strand in hairDark. */
function strand(
  ctx: CanvasRenderingContext2D, pal: CharPalette,
  x1: number, y1: number,
  cpx: number, cpy: number,
  x2: number, y2: number,
  lw = 0.9,
): void {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(cpx, cpy, x2, y2);
  ctx.strokeStyle = pal.hairDark;
  ctx.lineWidth = lw;
  ctx.stroke();
}

// ===========================================================================
// STYLE 0 — Short neat side-part  (corporate classic)
// ===========================================================================
function h0Front(ctx: CanvasRenderingContext2D, sk: Skeleton, pal: CharPalette): void {
  const { cx, hy, hw, hh, top, left, right } = hc(sk);
  const partX  = cx - hw * 0.12;   // part slightly left of centre
  const hairTop = top - 10;

  push(ctx, () => {
    // Right (larger) swept section
    ctx.beginPath();
    ctx.moveTo(partX, top + 2);
    ctx.bezierCurveTo(cx + hw * 0.1, hairTop - 6, right - 6, hairTop, right + 5, hy - hh * 0.22);
    ctx.quadraticCurveTo(right + 7, hy + 2, right, hy + hh * 0.1);
    ctx.bezierCurveTo(right - 8, hy, cx + hw * 0.5, hy - hh * 0.38, partX + 5, hy - hh * 0.54);
    ctx.closePath();
    hairFill(ctx, pal);

    // Left (smaller) section
    ctx.beginPath();
    ctx.moveTo(partX, top + 2);
    ctx.bezierCurveTo(cx - hw * 0.55, hairTop + 2, left + 4, hairTop + 5, left - 5, hy - hh * 0.18);
    ctx.quadraticCurveTo(left - 7, hy + 2, left, hy + hh * 0.1);
    ctx.bezierCurveTo(left + 10, hy, partX - 10, hy - hh * 0.42, partX - 3, hy - hh * 0.56);
    ctx.closePath();
    hairFill(ctx, pal);

    // Part line shadow
    ctx.beginPath();
    ctx.moveTo(partX, hairTop + 5);
    ctx.bezierCurveTo(partX - 2, top + 6, partX - 3, hy - hh * 0.42, partX, hy - hh * 0.38);
    ctx.strokeStyle = pal.hairDark;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // A few depth strands on the right sweep
    ctx.lineWidth = 0.8;
    for (let i = 0; i < 3; i++) {
      const t = i / 2;
      strand(ctx, pal,
        partX + t * hw * 0.7, hairTop + 2 + i * 6,
        cx + hw * 0.3 + i * 6,  hy - hh * 0.55 + i * 8,
        right - 4, hy - hh * 0.05 + i * 8,
      );
    }
  });
}

// ===========================================================================
// STYLE 1 — Short slicked back
// ===========================================================================
function h1Front(ctx: CanvasRenderingContext2D, sk: Skeleton, pal: CharPalette): void {
  const { cx, hy, hw, hh, top, left, right } = hc(sk);
  const hairTop = top - 7;

  push(ctx, () => {
    // Smooth cap, peaked at front, tapering toward nape
    ctx.beginPath();
    ctx.moveTo(left - 3, hy - hh * 0.15);
    ctx.bezierCurveTo(left - 4, top - 4, cx - hw * 0.3, hairTop - 6, cx, hairTop - 8);
    ctx.bezierCurveTo(cx + hw * 0.3, hairTop - 6, right + 4, top - 4, right + 3, hy - hh * 0.15);
    ctx.bezierCurveTo(right + 2, hy + hh * 0.2, cx + hw * 0.5, hy - hh * 0.1, cx, hy - hh * 0.05);
    ctx.bezierCurveTo(cx - hw * 0.5, hy - hh * 0.1, left + 2, hy + hh * 0.2, left - 3, hy - hh * 0.15);
    ctx.closePath();
    hairFill(ctx, pal);

    // Slick-back depth lines (front to back direction)
    ctx.lineWidth = 0.9;
    for (let i = -2; i <= 2; i++) {
      const sx = cx + i * hw * 0.35;
      strand(ctx, pal, sx, hairTop - 5 + Math.abs(i) * 2, sx + i * 3, hy - hh * 0.35, sx + i * 6, hy + hh * 0.15);
    }
  });
}

// ===========================================================================
// STYLE 2 — Undercut fade
// ===========================================================================
function h2Front(ctx: CanvasRenderingContext2D, sk: Skeleton, pal: CharPalette): void {
  const { cx, hy, hw, hh, top, left, right } = hc(sk);
  const fadeY   = hy - hh * 0.35;  // hard line where fade begins
  const hairTop = top - 14;

  push(ctx, () => {
    // Top mass — falls to one side (right)
    ctx.beginPath();
    ctx.moveTo(left + hw * 0.25, fadeY);
    ctx.bezierCurveTo(left + hw * 0.1, top - 2, cx - hw * 0.1, hairTop - 4, cx + hw * 0.15, hairTop - 8);
    ctx.bezierCurveTo(right - 4, hairTop - 4, right + 5, top + 2, right + 4, fadeY - hh * 0.05);
    ctx.lineTo(right - 2, fadeY + 4);
    ctx.bezierCurveTo(cx + hw * 0.5, fadeY + 2, left + hw * 0.5, fadeY + 3, left + hw * 0.25, fadeY);
    ctx.closePath();
    hairFill(ctx, pal);

    // Shaved-side hint — thin stubble arc on sides
    ctx.strokeStyle = pal.hairDark;
    ctx.lineWidth = 0.7;
    ctx.globalAlpha = 0.5;
    for (let i = 0; i < 4; i++) {
      const y = fadeY + i * hh * 0.08;
      ctx.beginPath();
      ctx.moveTo(left - 4, y);
      ctx.quadraticCurveTo(left + hw * 0.15, y + 2, left + hw * 0.25 + i * 2, fadeY - i * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(right + 4, y);
      ctx.quadraticCurveTo(right - hw * 0.15, y + 2, right - hw * 0.25 - i * 2, fadeY - i * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Top detail strands swept right
    ctx.lineWidth = 0.8;
    for (let i = 0; i < 4; i++) {
      strand(ctx, pal,
        cx - hw * 0.4 + i * hw * 0.15, hairTop - 4 + i * 3,
        cx + hw * 0.1 + i * 5,         hairTop + 8 + i * 5,
        right - 2, fadeY - 4 - i * 3,
      );
    }
  });
}

// ===========================================================================
// STYLE 3 — Buzz cut
// ===========================================================================
function h3Front(ctx: CanvasRenderingContext2D, sk: Skeleton, pal: CharPalette): void {
  const { cx, hy, hw, hh, top, left, right } = hc(sk);

  push(ctx, () => {
    // Ultra-thin cap — 5px above head oval
    ctx.beginPath();
    ctx.moveTo(left - 4, hy + hh * 0.05);
    ctx.bezierCurveTo(left - 5, top - 5, cx - hw * 0.4, top - 7, cx, top - 6);
    ctx.bezierCurveTo(cx + hw * 0.4, top - 7, right + 5, top - 5, right + 4, hy + hh * 0.05);
    ctx.bezierCurveTo(right + 3, hy + hh * 0.25, cx + hw * 0.6, hy + hh * 0.05, cx, hy + hh * 0.1);
    ctx.bezierCurveTo(cx - hw * 0.6, hy + hh * 0.05, left + 3, hy + hh * 0.25, left - 4, hy + hh * 0.05);
    ctx.closePath();
    hairFill(ctx, pal, 1.0);

    // Stipple texture (short strokes)
    ctx.strokeStyle = pal.hairDark;
    ctx.lineWidth = 0.6;
    ctx.globalAlpha = 0.6;
    for (let i = -3; i <= 3; i++) {
      for (let j = 0; j < 2; j++) {
        const px = cx + i * hw * 0.26;
        const py = top - 4 + j * hh * 0.18;
        ctx.beginPath();
        ctx.moveTo(px - 2, py);
        ctx.lineTo(px + 2, py);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  });
}

// ===========================================================================
// STYLE 4 — Short spiky
// ===========================================================================
function h4Front(ctx: CanvasRenderingContext2D, sk: Skeleton, pal: CharPalette): void {
  const { cx, hy, hw, hh, top, left, right } = hc(sk);
  const baseY = top + hh * 0.1;   // base of spikes sits just above head-top
  const spikes = 6;
  const spikeH = hh * 0.7;

  push(ctx, () => {
    // Base cap
    ctx.beginPath();
    ctx.moveTo(left - 3, hy - hh * 0.08);
    ctx.bezierCurveTo(left - 4, top - 2, cx - hw * 0.3, baseY - 2, cx, baseY);
    ctx.bezierCurveTo(cx + hw * 0.3, baseY - 2, right + 4, top - 2, right + 3, hy - hh * 0.08);
    ctx.bezierCurveTo(right + 2, hy + hh * 0.18, cx, hy, cx, hy);
    ctx.bezierCurveTo(cx, hy, left + 2, hy + hh * 0.18, left - 3, hy - hh * 0.08);
    ctx.closePath();
    hairFill(ctx, pal);

    // Spikes
    for (let i = 0; i < spikes; i++) {
      const t    = (i + 0.5) / spikes;          // 0..1 across head width
      const bx   = left + t * sk.headW;
      const lean = (t - 0.5) * 8;               // lean outward
      const h_i  = spikeH * (0.7 + 0.3 * Math.sin(t * Math.PI));
      ctx.beginPath();
      ctx.moveTo(bx - hw * 0.09, baseY);
      ctx.bezierCurveTo(
        bx - hw * 0.05 + lean * 0.3, baseY - h_i * 0.6,
        bx + lean * 0.5,             baseY - h_i * 0.85,
        bx + lean,                   baseY - h_i,
      );
      ctx.bezierCurveTo(
        bx + lean * 0.6,              baseY - h_i * 0.8,
        bx + hw * 0.06 + lean * 0.3,  baseY - h_i * 0.55,
        bx + hw * 0.09,               baseY,
      );
      ctx.closePath();
      hairFill(ctx, pal);
    }
  });
}

// ===========================================================================
// STYLE 5 — Medium professional (swept side)
// ===========================================================================
function h5Front(ctx: CanvasRenderingContext2D, sk: Skeleton, pal: CharPalette): void {
  const { cx, hy, hw, hh, top, left, right } = hc(sk);
  const hairTop = top - 18;

  push(ctx, () => {
    // Main asymmetric mass (sweeps hard to the right)
    ctx.beginPath();
    ctx.moveTo(left - 2, hy - hh * 0.05);
    ctx.bezierCurveTo(left - 5, top, cx - hw * 0.6, hairTop, cx - hw * 0.1, hairTop - 5);
    ctx.bezierCurveTo(cx + hw * 0.4, hairTop - 3, right + 8, top + 4, right + 10, hy - hh * 0.35);
    ctx.bezierCurveTo(right + 12, hy, right + 6, hy + hh * 0.28, right - 4, hy + hh * 0.32);
    ctx.bezierCurveTo(cx + hw * 0.3, hy + hh * 0.32, cx - hw * 0.3, hy - hh * 0.52, left + 4, hy - hh * 0.6);
    ctx.bezierCurveTo(left + 2, hy - hh * 0.35, left - 2, hy + hh * 0.05, left - 2, hy - hh * 0.05);
    ctx.closePath();
    hairFill(ctx, pal);

    // Left-side bang over forehead
    ctx.beginPath();
    ctx.moveTo(left - 2, hy - hh * 0.05);
    ctx.bezierCurveTo(left - 5, top + 4, left - 3, hy - hh * 0.65, cx - hw * 0.7, hy - hh * 0.55);
    ctx.bezierCurveTo(cx - hw * 0.4, hy - hh * 0.45, left + 6, hy - hh * 0.2, left + 4, hy - hh * 0.08);
    ctx.closePath();
    ctx.fillStyle = pal.hairDark;
    ctx.fill();

    // Swept strands
    ctx.lineWidth = 0.9;
    for (let i = 0; i < 4; i++) {
      strand(ctx, pal,
        cx - hw * 0.5 + i * hw * 0.15, hairTop - 2 + i * 4,
        cx + hw * 0.3 + i * 6,         hy - hh * 0.4 + i * 6,
        right + 2,                      hy - hh * 0.05 + i * 7,
      );
    }
  });
}

// ===========================================================================
// STYLE 6 — Short wavy
// ===========================================================================
function h6Front(ctx: CanvasRenderingContext2D, sk: Skeleton, pal: CharPalette): void {
  const { cx, hy, hw, hh, top, left, right } = hc(sk);
  const hairTop = top - 11;

  push(ctx, () => {
    // Wavy silhouette — bezier waves around the perimeter
    ctx.beginPath();
    ctx.moveTo(left - 4, hy - hh * 0.05);

    // Left side waves
    ctx.bezierCurveTo(left - 8, hy - hh * 0.3, left - 6, top, left - 3, top - 4);
    ctx.bezierCurveTo(left + 4, top - 9, left + hw * 0.4, hairTop - 3, cx - hw * 0.3, hairTop - 6);
    // Top waves
    ctx.bezierCurveTo(cx - hw * 0.1, hairTop - 10, cx + hw * 0.1, hairTop - 10, cx + hw * 0.3, hairTop - 6);
    ctx.bezierCurveTo(right - hw * 0.4, hairTop - 3, right - 4, top - 9, right + 3, top - 4);
    // Right side waves
    ctx.bezierCurveTo(right + 6, top, right + 8, hy - hh * 0.3, right + 4, hy - hh * 0.05);
    ctx.bezierCurveTo(right + 2, hy + hh * 0.12, right - 2, hy + hh * 0.08, right - 6, hy + hh * 0.05);
    // Bottom waves
    ctx.bezierCurveTo(cx + hw * 0.4, hy + hh * 0.02, cx + hw * 0.1, hy + hh * 0.06, cx, hy + hh * 0.04);
    ctx.bezierCurveTo(cx - hw * 0.1, hy + hh * 0.06, cx - hw * 0.4, hy + hh * 0.02, left + 6, hy + hh * 0.05);
    ctx.bezierCurveTo(left + 2, hy + hh * 0.08, left - 2, hy + hh * 0.12, left - 4, hy - hh * 0.05);
    ctx.closePath();
    hairFill(ctx, pal);

    // Wave texture strands
    ctx.lineWidth = 0.8;
    ctx.strokeStyle = pal.hairDark;
    for (let i = 0; i < 3; i++) {
      const y = top - 2 + i * hh * 0.22;
      ctx.beginPath();
      ctx.moveTo(left + 2, y);
      ctx.bezierCurveTo(left + hw * 0.4, y - 5, cx - hw * 0.2, y + 5, cx, y);
      ctx.bezierCurveTo(cx + hw * 0.2, y - 5, right - hw * 0.4, y + 5, right - 2, y);
      ctx.stroke();
    }
  });
}

// ===========================================================================
// STYLE 7 — Crew cut flat top
// ===========================================================================
function h7Front(ctx: CanvasRenderingContext2D, sk: Skeleton, pal: CharPalette): void {
  const { cx, hy, hw, hh, top, left, right } = hc(sk);
  const flatY   = top - 14;   // flat-top line
  const sideOff = hw * 0.08;  // how much narrower the flat-top is vs head

  push(ctx, () => {
    // Main flat-top block
    ctx.beginPath();
    ctx.moveTo(left - 4, hy - hh * 0.05);
    ctx.bezierCurveTo(left - 6, top, left - 6, flatY + 4, left + sideOff, flatY);
    ctx.lineTo(right - sideOff, flatY);
    ctx.bezierCurveTo(right + 6, flatY + 4, right + 6, top, right + 4, hy - hh * 0.05);
    ctx.bezierCurveTo(right + 2, hy + hh * 0.15, cx, hy, cx, hy);
    ctx.bezierCurveTo(cx, hy, left + 2, hy + hh * 0.15, left - 4, hy - hh * 0.05);
    ctx.closePath();
    hairFill(ctx, pal);

    // Flat-top highlight line
    ctx.beginPath();
    ctx.moveTo(left + sideOff + 2, flatY + 1);
    ctx.lineTo(right - sideOff - 2, flatY + 1);
    ctx.strokeStyle = pal.hair;
    ctx.lineWidth = 1.5;
    ctx.globalAlpha = 0.4;
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Vertical texture strands
    ctx.strokeStyle = pal.hairDark;
    ctx.lineWidth = 0.8;
    for (let i = -3; i <= 3; i++) {
      const sx = cx + i * hw * 0.24;
      ctx.beginPath();
      ctx.moveTo(sx, flatY);
      ctx.lineTo(sx, flatY + hh * 0.35 + Math.abs(i) * 4);
      ctx.stroke();
    }
  });
}

// ===========================================================================
// STYLE 8 — Short mohawk
// ===========================================================================
function h8Front(ctx: CanvasRenderingContext2D, sk: Skeleton, pal: CharPalette): void {
  const { cx, hy, hw, hh, top } = hc(sk);
  const stripW = hw * 0.28;
  const mohawkH = hh * 0.9;

  push(ctx, () => {
    // Shaved sides (stubble colour)
    ctx.fillStyle = pal.hairDark;
    ctx.globalAlpha = 0.25;
    ctx.beginPath();
    ctx.ellipse(cx, hy, hw + 4, hh + 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Central mohawk strip (slightly angled)
    ctx.beginPath();
    ctx.moveTo(cx - stripW, top + hh * 0.1);
    // Left edge — wavy
    ctx.bezierCurveTo(cx - stripW - 3, top - hh * 0.2, cx - stripW + 2, top - hh * 0.55, cx - stripW * 0.3, top - mohawkH);
    ctx.bezierCurveTo(cx - stripW * 0.1, top - mohawkH - 5, cx + stripW * 0.1, top - mohawkH - 5, cx + stripW * 0.3, top - mohawkH);
    // Right edge
    ctx.bezierCurveTo(cx + stripW - 2, top - hh * 0.55, cx + stripW + 3, top - hh * 0.2, cx + stripW, top + hh * 0.1);
    ctx.bezierCurveTo(cx + stripW * 0.7, top + hh * 0.25, cx + stripW * 0.3, top + hh * 0.35, cx, top + hh * 0.38);
    ctx.bezierCurveTo(cx - stripW * 0.3, top + hh * 0.35, cx - stripW * 0.7, top + hh * 0.25, cx - stripW, top + hh * 0.1);
    ctx.closePath();
    hairFill(ctx, pal);

    // Ridge strands
    ctx.lineWidth = 0.8;
    for (let i = -1; i <= 1; i++) {
      strand(ctx, pal,
        cx + i * stripW * 0.4, top + hh * 0.3,
        cx + i * stripW * 0.3, top - mohawkH * 0.5,
        cx + i * stripW * 0.25, top - mohawkH + 3,
      );
    }
  });
}

// ===========================================================================
// STYLE 9 — Bald  (no hair drawn)
// ===========================================================================
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function h9Front(_ctx: CanvasRenderingContext2D, _sk: Skeleton, _pal: CharPalette): void {
  // intentionally empty
}

// ===========================================================================
// STYLE 10 — Long straight  (back + front)
// ===========================================================================
function h10Back(ctx: CanvasRenderingContext2D, sk: Skeleton, pal: CharPalette): void {
  const { cx, hy, hw, hh, top } = hc(sk);
  const curtainW   = hw * 1.1;
  const curtainBot = sk.shoulderY + (sk.waistY - sk.shoulderY) * 0.2;

  push(ctx, () => {
    ctx.fillStyle = pal.hair;
    ctx.strokeStyle = pal.hairDark;
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.moveTo(cx - curtainW, top + 10);
    ctx.bezierCurveTo(cx - curtainW - 6, sk.shoulderY - 10, cx - curtainW * 0.95, curtainBot - 20, cx - curtainW * 0.75, curtainBot);
    ctx.bezierCurveTo(cx - curtainW * 0.4, curtainBot + 6, cx + curtainW * 0.4, curtainBot + 6, cx + curtainW * 0.75, curtainBot);
    ctx.bezierCurveTo(cx + curtainW * 0.95, curtainBot - 20, cx + curtainW + 6, sk.shoulderY - 10, cx + curtainW, top + 10);
    ctx.bezierCurveTo(cx + hw * 0.9, top + 2, cx - hw * 0.9, top + 2, cx - curtainW, top + 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Straight depth strands
    ctx.lineWidth = 0.9;
    for (let i = -3; i <= 3; i++) {
      const sx = cx + i * curtainW * 0.28;
      strand(ctx, pal, sx, top + 14, sx + i * 3, sk.shoulderY + 10, sx + i * 6, curtainBot - 5);
    }
  });
}

function h10Front(ctx: CanvasRenderingContext2D, sk: Skeleton, pal: CharPalette): void {
  const { cx, hy, hw, hh, top, left, right } = hc(sk);
  const hairTop = top - 8;
  const partX   = cx;   // centre part

  push(ctx, () => {
    // Flat top cap — two sections from centre part
    for (const side of [-1, 1] as const) {
      const edgeX = side === -1 ? left - 3 : right + 3;
      ctx.beginPath();
      ctx.moveTo(partX, top + 4);
      ctx.bezierCurveTo(partX + side * hw * 0.2, hairTop - 2, partX + side * hw * 0.65, hairTop, edgeX, hy - hh * 0.1);
      ctx.bezierCurveTo(edgeX + side * 2, hy + hh * 0.08, edgeX - side * 4, hy + hh * 0.2, partX + side * hw * 0.6, hy - hh * 0.55);
      ctx.lineTo(partX, top + 4);
      ctx.closePath();
      hairFill(ctx, pal);
    }

    // Centre part line
    ctx.beginPath();
    ctx.moveTo(partX, hairTop - 2);
    ctx.lineTo(partX, hy - hh * 0.42);
    ctx.strokeStyle = pal.hairDark;
    ctx.lineWidth = 1.2;
    ctx.stroke();
  });
}

// ===========================================================================
// STYLE 11 — Long wavy  (back + front)
// ===========================================================================
function h11Back(ctx: CanvasRenderingContext2D, sk: Skeleton, pal: CharPalette): void {
  const { cx, hw, hh, top } = hc(sk);
  const curtainW   = hw * 1.15;
  const curtainBot = sk.shoulderY + (sk.waistY - sk.shoulderY) * 0.18;

  push(ctx, () => {
    ctx.fillStyle = pal.hair;
    ctx.strokeStyle = pal.hairDark;
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.moveTo(cx - curtainW, top + 12);
    // Left wavy edge
    ctx.bezierCurveTo(cx - curtainW - 10, sk.shoulderY - 15, cx - curtainW * 0.85, sk.shoulderY + 10, cx - curtainW * 1.05, sk.shoulderY + 30);
    ctx.bezierCurveTo(cx - curtainW * 0.9, sk.shoulderY + 60, cx - curtainW * 0.65, curtainBot - 15, cx - curtainW * 0.7, curtainBot);
    // Bottom
    ctx.bezierCurveTo(cx - curtainW * 0.3, curtainBot + 8, cx + curtainW * 0.3, curtainBot + 8, cx + curtainW * 0.7, curtainBot);
    // Right wavy edge
    ctx.bezierCurveTo(cx + curtainW * 0.65, curtainBot - 15, cx + curtainW * 0.9, sk.shoulderY + 60, cx + curtainW * 1.05, sk.shoulderY + 30);
    ctx.bezierCurveTo(cx + curtainW * 0.85, sk.shoulderY + 10, cx + curtainW + 10, sk.shoulderY - 15, cx + curtainW, top + 12);
    ctx.bezierCurveTo(cx + hw * 0.85, top + 3, cx - hw * 0.85, top + 3, cx - curtainW, top + 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Wavy texture strands
    ctx.lineWidth = 0.9;
    for (let i = -2; i <= 2; i++) {
      const sx = cx + i * curtainW * 0.32;
      ctx.beginPath();
      ctx.moveTo(sx, top + 16);
      ctx.bezierCurveTo(sx + i * 8, sk.shoulderY - 10, sx - i * 10, sk.shoulderY + 30, sx + i * 6, curtainBot - 8);
      ctx.strokeStyle = pal.hairDark;
      ctx.lineWidth = 0.9;
      ctx.stroke();
    }
  });
}

function h11Front(ctx: CanvasRenderingContext2D, sk: Skeleton, pal: CharPalette): void {
  const { cx, hy, hw, hh, top, left, right } = hc(sk);
  const hairTop = top - 12;

  push(ctx, () => {
    // Wavy top cap
    ctx.beginPath();
    ctx.moveTo(left - 4, hy - hh * 0.08);
    ctx.bezierCurveTo(left - 8, top - 2, cx - hw * 0.5, hairTop - 6, cx - hw * 0.1, hairTop - 8);
    ctx.bezierCurveTo(cx + hw * 0.1, hairTop - 10, cx + hw * 0.4, hairTop - 5, right + 4, top - 2);
    ctx.bezierCurveTo(right + 8, top + 6, right + 5, hy - hh * 0.1, right - 2, hy + hh * 0.05);
    ctx.bezierCurveTo(cx + hw * 0.5, hy + hh * 0.12, cx, hy + hh * 0.08, cx, hy + hh * 0.08);
    ctx.bezierCurveTo(cx, hy + hh * 0.08, cx - hw * 0.5, hy + hh * 0.12, left + 2, hy + hh * 0.05);
    ctx.bezierCurveTo(left - 3, hy - hh * 0.1, left - 4, hy - hh * 0.08, left - 4, hy - hh * 0.08);
    ctx.closePath();
    hairFill(ctx, pal);

    // Wavy strands across cap
    ctx.lineWidth = 0.8;
    ctx.strokeStyle = pal.hairDark;
    for (let i = 0; i < 3; i++) {
      const y = top - 4 + i * hh * 0.22;
      ctx.beginPath();
      ctx.moveTo(left, y);
      ctx.bezierCurveTo(left + hw * 0.5, y - 5, cx - hw * 0.2, y + 6, cx, y + 1);
      ctx.bezierCurveTo(cx + hw * 0.2, y - 5, right - hw * 0.5, y + 6, right, y);
      ctx.stroke();
    }
  });
}

// ===========================================================================
// STYLE 12 — Bob cut  (jaw length — all front, no back layer)
// ===========================================================================
function h12Front(ctx: CanvasRenderingContext2D, sk: Skeleton, pal: CharPalette): void {
  const { cx, hy, hw, hh, top, left, right, bot } = hc(sk);
  const hairTop  = top - 10;
  const bobBot   = bot + hh * 0.28;    // jaw level below chin
  const bobW     = hw * 1.08;

  push(ctx, () => {
    ctx.beginPath();
    ctx.moveTo(cx - bobW, hy);
    ctx.bezierCurveTo(cx - bobW - 5, top + 4, cx - hw * 0.5, hairTop - 2, cx, hairTop - 5);
    ctx.bezierCurveTo(cx + hw * 0.5, hairTop - 2, cx + bobW + 5, top + 4, cx + bobW, hy);
    ctx.bezierCurveTo(cx + bobW + 3, hy + hh * 0.5, cx + bobW - 2, bobBot, cx + bobW * 0.5, bobBot + 2);
    ctx.bezierCurveTo(cx + bobW * 0.2, bobBot + 4, cx - bobW * 0.2, bobBot + 4, cx - bobW * 0.5, bobBot + 2);
    ctx.bezierCurveTo(cx - bobW + 2, bobBot, cx - bobW - 3, hy + hh * 0.5, cx - bobW, hy);
    ctx.closePath();
    hairFill(ctx, pal);

    // Inner volume shading — darker inner ring
    ctx.beginPath();
    ctx.moveTo(cx - bobW + 8, hy + 2);
    ctx.bezierCurveTo(cx - bobW + 5, hy + hh * 0.45, cx - bobW * 0.4, bobBot - 2, cx, bobBot - 1);
    ctx.bezierCurveTo(cx + bobW * 0.4, bobBot - 2, cx + bobW - 5, hy + hh * 0.45, cx + bobW - 8, hy + 2);
    ctx.strokeStyle = pal.hairDark;
    ctx.lineWidth = 0.9;
    ctx.stroke();

    // Blunt-cut edge highlight
    ctx.beginPath();
    ctx.moveTo(cx - bobW * 0.55, bobBot + 2);
    ctx.bezierCurveTo(cx - bobW * 0.2, bobBot + 5, cx + bobW * 0.2, bobBot + 5, cx + bobW * 0.55, bobBot + 2);
    ctx.strokeStyle = pal.hair;
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.5;
    ctx.stroke();
    ctx.globalAlpha = 1;
  });
}

// ===========================================================================
// STYLE 13 — Pixie cut  (all front)
// ===========================================================================
function h13Front(ctx: CanvasRenderingContext2D, sk: Skeleton, pal: CharPalette): void {
  const { cx, hy, hw, hh, top, left, right } = hc(sk);
  const hairTop = top - 14;

  push(ctx, () => {
    // Asymmetric main mass (slightly longer left, shorter right)
    ctx.beginPath();
    ctx.moveTo(left - 3, hy - hh * 0.12);
    ctx.bezierCurveTo(left - 6, top - 2, cx - hw * 0.55, hairTop - 4, cx - hw * 0.15, hairTop - 8);
    ctx.bezierCurveTo(cx + hw * 0.15, hairTop - 10, right - 6, hairTop, right + 3, top + 4);
    ctx.bezierCurveTo(right + 5, hy - hh * 0.3, right + 2, hy, right - 4, hy + hh * 0.1);
    ctx.bezierCurveTo(cx + hw * 0.4, hy + hh * 0.12, cx, hy + hh * 0.05, cx, hy + hh * 0.05);
    ctx.bezierCurveTo(cx - hw * 0.4, hy + hh * 0.12, left + 4, hy - hh * 0.3, left - 3, hy - hh * 0.12);
    ctx.closePath();
    hairFill(ctx, pal);

    // Wispy front pieces (textured)
    ctx.strokeStyle = pal.hairDark;
    ctx.lineWidth = 1.2;
    // Forehead wisps
    for (let i = 0; i < 5; i++) {
      const bx = cx - hw * 0.45 + i * hw * 0.22;
      const by = hairTop - 6 + i * 2;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(bx + (i - 2) * 4, by + 10, bx + (i - 2) * 7, top + 5 + i * 3);
      ctx.stroke();
    }

    // Sideburn texture on left (pixie-specific)
    ctx.lineWidth = 0.9;
    for (let i = 0; i < 3; i++) {
      strand(ctx, pal,
        left - 2, hy - hh * 0.18 + i * 5,
        left + 4, hy + hh * 0.05 + i * 3,
        left + 10, hy + hh * 0.2 + i * 2,
      );
    }
  });
}

// ===========================================================================
// STYLE 14 — High ponytail  (back + front)
// ===========================================================================
function h14Back(ctx: CanvasRenderingContext2D, sk: Skeleton, pal: CharPalette): void {
  const { cx, hh, top } = hc(sk);
  const tieY  = top - hh * 0.15;    // gather point at crown
  const tailW = 10;
  const tailBot = sk.shoulderY + (sk.waistY - sk.shoulderY) * 0.25;

  push(ctx, () => {
    ctx.fillStyle = pal.hair;
    ctx.strokeStyle = pal.hairDark;
    ctx.lineWidth = 1.5;

    // Tail — widens slightly then tapers
    ctx.beginPath();
    ctx.moveTo(cx - tailW, tieY + 4);
    ctx.bezierCurveTo(cx - tailW - 8, sk.shoulderY - 10, cx - tailW - 10, sk.shoulderY + 20, cx - tailW * 0.5, tailBot);
    ctx.bezierCurveTo(cx - tailW * 0.2, tailBot + 8, cx + tailW * 0.2, tailBot + 8, cx + tailW * 0.5, tailBot);
    ctx.bezierCurveTo(cx + tailW + 10, sk.shoulderY + 20, cx + tailW + 8, sk.shoulderY - 10, cx + tailW, tieY + 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tail strand lines
    ctx.lineWidth = 0.9;
    for (let i = -1; i <= 1; i++) {
      strand(ctx, pal,
        cx + i * tailW * 0.5, tieY + 8,
        cx + i * tailW * 0.8, sk.shoulderY + 10,
        cx + i * tailW * 0.3, tailBot - 5,
      );
    }
  });
}

function h14Front(ctx: CanvasRenderingContext2D, sk: Skeleton, pal: CharPalette): void {
  const { cx, hy, hw, hh, top, left, right } = hc(sk);
  const tieY    = top - hh * 0.15;
  const hairTop = tieY - 6;

  push(ctx, () => {
    // Smooth tight cap — hair drawn to crown gather
    ctx.beginPath();
    ctx.moveTo(left - 2, hy - hh * 0.05);
    ctx.bezierCurveTo(left - 5, top - 2, cx - hw * 0.5, hairTop + 2, cx - hw * 0.15, tieY - 2);
    ctx.bezierCurveTo(cx - hw * 0.05, tieY - 4, cx + hw * 0.05, tieY - 4, cx + hw * 0.15, tieY - 2);
    ctx.bezierCurveTo(cx + hw * 0.5, hairTop + 2, right + 5, top - 2, right + 2, hy - hh * 0.05);
    ctx.bezierCurveTo(right + 1, hy + hh * 0.18, cx, hy + hh * 0.05, cx, hy + hh * 0.05);
    ctx.bezierCurveTo(cx, hy + hh * 0.05, left + 1, hy + hh * 0.18, left - 2, hy - hh * 0.05);
    ctx.closePath();
    hairFill(ctx, pal);

    // Hair band
    ctx.beginPath();
    ctx.ellipse(cx, tieY + 2, 10, 5, 0, 0, Math.PI * 2);
    ctx.fillStyle = pal.hairDark;
    ctx.fill();
    ctx.strokeStyle = pal.outline ?? '#1a1a1a';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Gather lines
    ctx.strokeStyle = pal.hairDark;
    ctx.lineWidth = 0.8;
    for (let i = -2; i <= 2; i++) {
      const sx = cx + i * hw * 0.28;
      ctx.beginPath();
      ctx.moveTo(sx, hy - hh * 0.1);
      ctx.bezierCurveTo(sx + i * -2, hy - hh * 0.5, cx + i * 4, tieY + 4, cx + i * 3, tieY + 1);
      ctx.stroke();
    }
  });
}

// ===========================================================================
// STYLE 15 — Low bun  (back + front)
// ===========================================================================
function h15Back(ctx: CanvasRenderingContext2D, sk: Skeleton, pal: CharPalette): void {
  const { cx } = hc(sk);
  const bunY = sk.neckBot + (sk.shoulderY - sk.neckBot) * 0.55;
  const bunRx = 14;
  const bunRy = 12;

  push(ctx, () => {
    // Bun shadow
    ctx.beginPath();
    ctx.ellipse(cx + 3, bunY + 3, bunRx, bunRy, 0, 0, Math.PI * 2);
    ctx.fillStyle = pal.hairDark;
    ctx.fill();

    // Main bun
    ctx.beginPath();
    ctx.ellipse(cx, bunY, bunRx, bunRy, 0, 0, Math.PI * 2);
    ctx.fillStyle = pal.hair;
    ctx.fill();
    ctx.strokeStyle = pal.hairDark;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Bun spiral detail
    ctx.strokeStyle = pal.hairDark;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.ellipse(cx, bunY, bunRx * 0.55, bunRy * 0.55, 0, 0, Math.PI * 1.7);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(cx + 2, bunY - 1, bunRx * 0.25, bunRy * 0.25, 0.3, 0, Math.PI * 1.5);
    ctx.stroke();
  });
}

function h15Front(ctx: CanvasRenderingContext2D, sk: Skeleton, pal: CharPalette): void {
  const { cx, hy, hw, hh, top, left, right } = hc(sk);
  const hairTop = top - 6;

  push(ctx, () => {
    // Smooth, sleek cap pulled back to nape
    ctx.beginPath();
    ctx.moveTo(left - 2, hy - hh * 0.05);
    ctx.bezierCurveTo(left - 5, top - 2, cx - hw * 0.5, hairTop - 3, cx, hairTop - 5);
    ctx.bezierCurveTo(cx + hw * 0.5, hairTop - 3, right + 5, top - 2, right + 2, hy - hh * 0.05);
    ctx.bezierCurveTo(right, hy + hh * 0.22, cx, hy + hh * 0.12, cx, hy + hh * 0.12);
    ctx.bezierCurveTo(cx, hy + hh * 0.12, left, hy + hh * 0.22, left - 2, hy - hh * 0.05);
    ctx.closePath();
    hairFill(ctx, pal);

    // Pull-back lines (horizontal arcs toward back)
    ctx.strokeStyle = pal.hairDark;
    ctx.lineWidth = 0.7;
    ctx.globalAlpha = 0.6;
    for (let i = 0; i < 4; i++) {
      const y = top + i * hh * 0.22;
      ctx.beginPath();
      ctx.moveTo(left + 2, y);
      ctx.bezierCurveTo(cx - hw * 0.3, y - 3, cx + hw * 0.3, y - 3, right - 2, y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  });
}

// ===========================================================================
// STYLE 16 — Afro  (all front — symmetric, no back layer needed)
// ===========================================================================
function h16Front(ctx: CanvasRenderingContext2D, sk: Skeleton, pal: CharPalette): void {
  const { cx, hy, hw, hh } = hc(sk);
  const aRx = hw * 1.72;    // wide halo
  const aRy = hh * 1.55;

  push(ctx, () => {
    // Outer halo (slightly darker for volume)
    ctx.beginPath();
    ctx.ellipse(cx, hy - hh * 0.12, aRx + 4, aRy + 4, 0, 0, Math.PI * 2);
    ctx.fillStyle = pal.hairDark;
    ctx.fill();

    // Main afro mass
    ctx.beginPath();
    ctx.ellipse(cx, hy - hh * 0.12, aRx, aRy, 0, 0, Math.PI * 2);
    ctx.fillStyle = pal.hair;
    ctx.fill();
    ctx.strokeStyle = pal.hairDark;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Texture — small curved bumps on surface
    ctx.strokeStyle = pal.hairDark;
    ctx.lineWidth = 0.7;
    ctx.globalAlpha = 0.55;
    const rows = 5;
    const cols = 7;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const px = cx - aRx * 0.75 + c * aRx * 1.5 / (cols - 1);
        const py = (hy - hh * 0.12 - aRy * 0.8) + r * aRy * 1.6 / (rows - 1);
        // Check inside ellipse
        const nx = (px - cx) / aRx;
        const ny = (py - (hy - hh * 0.12)) / aRy;
        if (nx * nx + ny * ny < 0.78) {
          ctx.beginPath();
          ctx.arc(px, py, 3.5, Math.PI * 0.1, Math.PI * 0.9);
          ctx.stroke();
        }
      }
    }
    ctx.globalAlpha = 1;

    // Inner highlight
    ctx.beginPath();
    ctx.ellipse(cx - aRx * 0.18, hy - hh * 0.35, aRx * 0.45, aRy * 0.38, -0.3, 0, Math.PI * 2);
    ctx.fillStyle = pal.hair;
    ctx.globalAlpha = 0.25;
    ctx.fill();
    ctx.globalAlpha = 1;
  });
}

// ===========================================================================
// STYLE 17 — Braided  (back + front)
// ===========================================================================
function h17Back(ctx: CanvasRenderingContext2D, sk: Skeleton, pal: CharPalette): void {
  const { cx, hw, hh, top } = hc(sk);
  const braidW  = hw * 0.22;
  const braidBot = sk.shoulderY + (sk.waistY - sk.shoulderY) * 0.3;
  const segH    = 14;   // height of one braid segment

  push(ctx, () => {
    // Single thick braid down centre-back
    const startY = top + hh * 0.05;

    // Braid silhouette
    ctx.beginPath();
    ctx.moveTo(cx - braidW, startY);
    ctx.bezierCurveTo(cx - braidW - 4, sk.shoulderY, cx - braidW * 0.8, braidBot - 20, cx - braidW * 0.6, braidBot);
    ctx.bezierCurveTo(cx - braidW * 0.2, braidBot + 8, cx + braidW * 0.2, braidBot + 8, cx + braidW * 0.6, braidBot);
    ctx.bezierCurveTo(cx + braidW * 0.8, braidBot - 20, cx + braidW + 4, sk.shoulderY, cx + braidW, startY);
    ctx.closePath();
    ctx.fillStyle = pal.hair;
    ctx.fill();
    ctx.strokeStyle = pal.hairDark;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Braid segments (alternating overlap)
    const numSegs = Math.floor((braidBot - startY) / segH);
    for (let i = 0; i < numSegs; i++) {
      const sy = startY + i * segH;
      const even = i % 2 === 0;

      ctx.fillStyle = even ? pal.hair : pal.hairDark;
      ctx.globalAlpha = 0.55;

      // Left strand
      ctx.beginPath();
      ctx.ellipse(cx - braidW * 0.38, sy + segH * 0.5, braidW * 0.45, segH * 0.48, even ? -0.3 : 0.3, 0, Math.PI * 2);
      ctx.fill();

      // Right strand
      ctx.beginPath();
      ctx.ellipse(cx + braidW * 0.38, sy + segH * 0.5, braidW * 0.45, segH * 0.48, even ? 0.3 : -0.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Hair tie at bottom of braid
    ctx.beginPath();
    ctx.ellipse(cx, braidBot - 6, braidW * 0.7, 5, 0, 0, Math.PI * 2);
    ctx.fillStyle = pal.hairDark;
    ctx.globalAlpha = 0.9;
    ctx.fill();
    ctx.globalAlpha = 1;
  });
}

function h17Front(ctx: CanvasRenderingContext2D, sk: Skeleton, pal: CharPalette): void {
  const { cx, hy, hw, hh, top, left, right } = hc(sk);
  const hairTop = top - 8;

  push(ctx, () => {
    // Crown — cornrow-style cap
    ctx.beginPath();
    ctx.moveTo(left - 2, hy - hh * 0.08);
    ctx.bezierCurveTo(left - 5, top - 2, cx - hw * 0.5, hairTop - 2, cx, hairTop - 5);
    ctx.bezierCurveTo(cx + hw * 0.5, hairTop - 2, right + 5, top - 2, right + 2, hy - hh * 0.08);
    ctx.bezierCurveTo(right, hy + hh * 0.15, cx, hy, cx, hy);
    ctx.bezierCurveTo(cx, hy, left, hy + hh * 0.15, left - 2, hy - hh * 0.08);
    ctx.closePath();
    hairFill(ctx, pal);

    // Cornrow lines (parallel arcs)
    ctx.strokeStyle = pal.hairDark;
    ctx.lineWidth = 1.0;
    const rows = 4;
    for (let i = 0; i < rows; i++) {
      const t = i / (rows - 1);
      const lx = left + t * hw * 0.9;
      const rx = right - t * hw * 0.9;
      const py = top - 2 + t * hh * 0.5;
      ctx.beginPath();
      ctx.moveTo(lx, py + hh * 0.4);
      ctx.bezierCurveTo(lx - 2, py - 2, cx, py - hh * 0.08, rx + 2, py - 2);
      ctx.quadraticCurveTo(rx + 2, py + hh * 0.25, rx, py + hh * 0.4);
      ctx.stroke();
    }
  });
}

// ===========================================================================
// STYLE 18 — Layered medium  (back + front)
// ===========================================================================
function h18Back(ctx: CanvasRenderingContext2D, sk: Skeleton, pal: CharPalette): void {
  const { cx, hw, hh, top } = hc(sk);
  const curtainW = hw * 1.05;
  const curtainBot = sk.shoulderY + (sk.waistY - sk.shoulderY) * 0.08;

  push(ctx, () => {
    ctx.fillStyle = pal.hair;
    ctx.strokeStyle = pal.hairDark;
    ctx.lineWidth = 1.5;

    // Back layer — straight curtain
    ctx.beginPath();
    ctx.moveTo(cx - curtainW, top + 8);
    ctx.bezierCurveTo(cx - curtainW - 5, sk.shoulderY - 12, cx - curtainW * 0.85, curtainBot - 10, cx - curtainW * 0.65, curtainBot);
    ctx.bezierCurveTo(cx - curtainW * 0.3, curtainBot + 5, cx + curtainW * 0.3, curtainBot + 5, cx + curtainW * 0.65, curtainBot);
    ctx.bezierCurveTo(cx + curtainW * 0.85, curtainBot - 10, cx + curtainW + 5, sk.shoulderY - 12, cx + curtainW, top + 8);
    ctx.bezierCurveTo(cx + hw * 0.9, top + 2, cx - hw * 0.9, top + 2, cx - curtainW, top + 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Layer separation lines
    ctx.lineWidth = 0.9;
    const layerY = sk.shoulderY - 5;
    ctx.beginPath();
    ctx.moveTo(cx - curtainW * 0.8, layerY);
    ctx.bezierCurveTo(cx - curtainW * 0.5, layerY + 4, cx + curtainW * 0.5, layerY + 4, cx + curtainW * 0.8, layerY);
    ctx.strokeStyle = pal.hairDark;
    ctx.stroke();
  });
}

function h18Front(ctx: CanvasRenderingContext2D, sk: Skeleton, pal: CharPalette): void {
  const { cx, hy, hw, hh, top, left, right, bot } = hc(sk);
  const hairTop  = top - 12;
  const layerBot = bot + hh * 0.1;   // chin-length front layer

  push(ctx, () => {
    // Front layer (chin length on sides)
    ctx.beginPath();
    ctx.moveTo(cx - hw * 1.05, hy - hh * 0.05);
    ctx.bezierCurveTo(cx - hw * 1.08, hy + hh * 0.3, cx - hw * 0.9, layerBot - 2, cx - hw * 0.65, layerBot + 4);
    ctx.bezierCurveTo(cx - hw * 0.3, layerBot + 8, cx + hw * 0.3, layerBot + 8, cx + hw * 0.65, layerBot + 4);
    ctx.bezierCurveTo(cx + hw * 0.9, layerBot - 2, cx + hw * 1.08, hy + hh * 0.3, cx + hw * 1.05, hy - hh * 0.05);
    // Top cap
    ctx.bezierCurveTo(cx + hw * 1.02, top + 2, cx + hw * 0.5, hairTop - 2, cx, hairTop - 5);
    ctx.bezierCurveTo(cx - hw * 0.5, hairTop - 2, cx - hw * 1.02, top + 2, cx - hw * 1.05, hy - hh * 0.05);
    ctx.closePath();
    hairFill(ctx, pal);

    // Layer lines across front
    ctx.strokeStyle = pal.hairDark;
    ctx.lineWidth = 0.9;
    const ys = [hy - hh * 0.3, hy + hh * 0.05];
    for (const y of ys) {
      ctx.beginPath();
      ctx.moveTo(left - 5, y);
      ctx.bezierCurveTo(cx - hw * 0.4, y - 5, cx + hw * 0.4, y - 5, right + 5, y);
      ctx.stroke();
    }

    // Wispy fringe
    ctx.lineWidth = 1.1;
    for (let i = 0; i < 5; i++) {
      const bx = cx - hw * 0.55 + i * hw * 0.28;
      strand(ctx, pal, bx, hairTop - 4, bx + (i - 2) * 5, hy - hh * 0.55, bx + (i - 2) * 9, hy - hh * 0.35, 1.0);
    }
  });
}

// ===========================================================================
// STYLE 19 — Windswept / fantasy wild  (back + front)
// ===========================================================================
function h19Back(ctx: CanvasRenderingContext2D, sk: Skeleton, pal: CharPalette): void {
  const { cx, hw, hh, top } = hc(sk);
  const sweepRight = cx + hw * 0.5;   // dominant sweep direction (right)

  push(ctx, () => {
    ctx.fillStyle = pal.hair;
    ctx.strokeStyle = pal.hairDark;
    ctx.lineWidth = 1.2;

    // Wild back mass — asymmetric sweep right
    ctx.beginPath();
    ctx.moveTo(cx - hw * 0.8, top + 8);
    ctx.bezierCurveTo(cx - hw * 1.2, sk.shoulderY - 20, cx + hw * 0.2, sk.shoulderY + 30, sweepRight + hw * 0.9, sk.shoulderY + 15);
    ctx.bezierCurveTo(sweepRight + hw * 1.4, sk.shoulderY - 10, sweepRight + hw * 0.8, top - 20, cx + hw * 0.5, top - 18);
    ctx.bezierCurveTo(cx + hw * 0.2, top - 15, cx, top + 3, cx - hw * 0.8, top + 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Wild strand wisps
    ctx.lineWidth = 1.1;
    const wisps: [number, number, number, number, number, number][] = [
      [cx - hw * 0.6, top + 10, cx - hw * 0.4, sk.shoulderY, cx + hw * 0.8, sk.shoulderY + 25],
      [cx - hw * 0.2, top + 5,  cx + hw * 0.5, sk.shoulderY - 20, cx + hw * 1.2, sk.shoulderY + 5],
      [cx + hw * 0.2, top - 5,  cx + hw * 0.9, top + 20, cx + hw * 1.5, sk.shoulderY - 5],
      [cx, top + 2,             cx + hw * 0.3, sk.shoulderY + 15, cx - hw * 0.3, sk.shoulderY + 40],
    ];
    for (const [x1, y1, cpx, cpy, x2, y2] of wisps) {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(cpx, cpy, x2, y2);
      ctx.strokeStyle = pal.hairDark;
      ctx.lineWidth = 1.1;
      ctx.stroke();
    }
  });
}

function h19Front(ctx: CanvasRenderingContext2D, sk: Skeleton, pal: CharPalette): void {
  const { cx, hy, hw, hh, top, left, right } = hc(sk);
  const hairTop = top - 22;

  push(ctx, () => {
    // Dynamic main front mass (swept right)
    ctx.beginPath();
    ctx.moveTo(left - 5, hy - hh * 0.08);
    ctx.bezierCurveTo(left - 10, top - 8, cx - hw * 0.7, hairTop - 6, cx + hw * 0.2, hairTop - 14);
    ctx.bezierCurveTo(right - 4, hairTop - 10, right + 12, top - 4, right + 14, hy - hh * 0.3);
    ctx.bezierCurveTo(right + 16, hy + 4, right + 8, hy + hh * 0.35, right, hy + hh * 0.3);
    ctx.bezierCurveTo(cx + hw * 0.5, hy + hh * 0.3, cx, hy - hh * 0.45, cx - hw * 0.5, hy - hh * 0.6);
    ctx.bezierCurveTo(left + 4, hy - hh * 0.3, left - 4, hy + hh * 0.08, left - 5, hy - hh * 0.08);
    ctx.closePath();
    hairFill(ctx, pal);

    // Dramatic wind-blown wisps over forehead
    const frontWisps: [number, number, number, number, number, number][] = [
      [cx - hw * 0.6, hairTop - 2, cx + hw * 0.1, hairTop + 12, right + 5, hy - hh * 0.55],
      [cx - hw * 0.3, hairTop - 8, cx + hw * 0.3, hairTop + 4,  right + 10, hy - hh * 0.38],
      [cx - hw * 0.5, top - 4,    cx - hw * 0.1, top + 10,      cx + hw * 0.7, hy - hh * 0.2],
      [left + 5, top - 2,         cx - hw * 0.4, hy - hh * 0.35, cx, hy - hh * 0.15],
      [cx + hw * 0.2, hairTop - 10, right - 2, top - 6, right + 12, hy - hh * 0.5],
    ];
    ctx.lineWidth = 1.4;
    for (const [x1, y1, cpx, cpy, x2, y2] of frontWisps) {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(cpx, cpy, x2, y2);
      ctx.strokeStyle = pal.hairDark;
      ctx.stroke();
    }
  });
}

// ===========================================================================
// Dispatch tables
// ===========================================================================

/** Styles whose back hair must be drawn before the face. */
const BACK_HAIR_STYLES = new Set([10, 11, 14, 15, 17, 18, 19]);

type DrawFn = (ctx: CanvasRenderingContext2D, sk: Skeleton, pal: CharPalette) => void;

const BACK_FNS: Record<number, DrawFn> = {
  10: h10Back,
  11: h11Back,
  14: h14Back,
  15: h15Back,
  17: h17Back,
  18: h18Back,
  19: h19Back,
};

const FRONT_FNS: Record<number, DrawFn> = {
  0:  h0Front,
  1:  h1Front,
  2:  h2Front,
  3:  h3Front,
  4:  h4Front,
  5:  h5Front,
  6:  h6Front,
  7:  h7Front,
  8:  h8Front,
  9:  h9Front,
  10: h10Front,
  11: h11Front,
  12: h12Front,
  13: h13Front,
  14: h14Front,
  15: h15Front,
  16: h16Front,
  17: h17Front,
  18: h18Front,
  19: h19Front,
};

// ===========================================================================
// Public exports
// ===========================================================================

/**
 * Draws the back/behind-face layer of the character's hair.
 * Must be called BEFORE the face, ears, and horns are drawn.
 * Only produces output for styles that have long back hair (10,11,14,15,17,18,19).
 */
export function drawHairBack(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette,
  cfg: CharConfig,
): void {
  const style = Math.max(0, Math.min(19, cfg.hairStyle));
  if (BACK_HAIR_STYLES.has(style)) {
    BACK_FNS[style](ctx, sk, pal);
  }
}

/**
 * Draws the front/top layer of the character's hair.
 * Must be called AFTER the face, ears, and horns are drawn.
 * Covers all 20 styles.
 */
export function drawHairFront(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette,
  cfg: CharConfig,
): void {
  const style = Math.max(0, Math.min(19, cfg.hairStyle));
  const fn = FRONT_FNS[style];
  if (fn) fn(ctx, sk, pal);
}

/**
 * Convenience function — draws the complete hairstyle (back + front) in one call.
 * Use only when z-ordering with face/ears is not required.
 * For correct layer order, call drawHairBack then drawHairFront separately.
 */
export function drawHair(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette,
  cfg: CharConfig,
): void {
  drawHairBack(ctx, sk, pal, cfg);
  drawHairFront(ctx, sk, pal, cfg);
}
