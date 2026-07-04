/**
 * accessories.ts
 * Draws accessories and weapons for a corporate-fantasy character on Canvas 2D.
 * Call drawAccessories() and drawWeapons() after the suit layer has been drawn.
 */

import type {
  Accessory,
  CharConfig,
  CharPalette,
  Skeleton,
  Weapon,
} from './types';
import { withArmRaised, withArmAtAngle, getStanceArmAngle } from './pose';

// ---------------------------------------------------------------------------
// Geometry helpers
// ---------------------------------------------------------------------------

/** X-centre of the right arm at any height (dominant / weapon hand) */
function rightArmX(sk: Skeleton): number {
  return sk.cx + sk.shoulderW * 0.5 + sk.armW * 0.5;
}

/** X-centre of the left arm at any height (off hand / shield hand) */
function leftArmX(sk: Skeleton): number {
  return sk.cx - sk.shoulderW * 0.5 - sk.armW * 0.5;
}

// ---------------------------------------------------------------------------
// Canvas path / stroke helpers
// ---------------------------------------------------------------------------

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const cr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + cr, y);
  ctx.lineTo(x + w - cr, y);
  ctx.arcTo(x + w, y, x + w, y + cr, cr);
  ctx.lineTo(x + w, y + h - cr);
  ctx.arcTo(x + w, y + h, x + w - cr, y + h, cr);
  ctx.lineTo(x + cr, y + h);
  ctx.arcTo(x, y + h, x, y + h - cr, cr);
  ctx.lineTo(x, y + cr);
  ctx.arcTo(x, y, x + cr, y, cr);
  ctx.closePath();
}

function outline(
  ctx: CanvasRenderingContext2D,
  color: string,
  width = 1.5
): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

// ---------------------------------------------------------------------------
// Accessory: glasses
// ---------------------------------------------------------------------------

function drawGlasses(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette
): void {
  const eyeY = sk.headCy + sk.headH * 0.05;
  const lensR = sk.headW * 0.13;
  const lensGap = lensR * 0.22;
  const lx = sk.cx - lensR - lensGap;
  const rx = sk.cx + lensR + lensGap;
  const frameC = '#3a3a4a';

  ctx.save();
  ctx.globalAlpha = 0.92;

  for (const cx2 of [lx, rx]) {
    const g = ctx.createRadialGradient(
      cx2 - lensR * 0.25,
      eyeY - lensR * 0.25,
      1,
      cx2,
      eyeY,
      lensR
    );
    g.addColorStop(0, 'rgba(185,225,255,0.38)');
    g.addColorStop(1, 'rgba(100,160,220,0.08)');
    ctx.beginPath();
    ctx.arc(cx2, eyeY, lensR, 0, Math.PI * 2);
    ctx.fillStyle = g;
    ctx.fill();
    outline(ctx, frameC, 1.8);
  }

  // Bridge
  ctx.beginPath();
  ctx.moveTo(lx + lensR, eyeY);
  ctx.lineTo(rx - lensR, eyeY);
  outline(ctx, frameC, 1.5);

  // Temple arms
  for (const [ex, dir] of [
    [lx - lensR, -1],
    [rx + lensR, 1],
  ] as [number, number][]) {
    ctx.beginPath();
    ctx.moveTo(ex, eyeY);
    ctx.lineTo(ex + dir * sk.headW * 0.18, eyeY + sk.headH * 0.06);
    outline(ctx, frameC, 1.5);
  }

  // Lens highlights
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 0.8;
  for (const cx2 of [lx, rx]) {
    ctx.beginPath();
    ctx.arc(
      cx2 - lensR * 0.2,
      eyeY - lensR * 0.2,
      lensR * 0.4,
      -Math.PI * 0.8,
      -Math.PI * 0.2
    );
    ctx.stroke();
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// Accessory: monocle
// ---------------------------------------------------------------------------

function drawMonocle(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette
): void {
  const eyeY = sk.headCy + sk.headH * 0.05;
  const ox = sk.cx + sk.headW * 0.12;
  const lensR = sk.headW * 0.13;

  ctx.save();

  const lg = ctx.createRadialGradient(
    ox - lensR * 0.25,
    eyeY - lensR * 0.25,
    1,
    ox,
    eyeY,
    lensR
  );
  lg.addColorStop(0, 'rgba(185,225,255,0.42)');
  lg.addColorStop(1, 'rgba(100,160,220,0.1)');
  ctx.beginPath();
  ctx.arc(ox, eyeY, lensR, 0, Math.PI * 2);
  ctx.fillStyle = lg;
  ctx.fill();

  // Gold frame
  const fg = ctx.createLinearGradient(
    ox - lensR,
    eyeY - lensR,
    ox + lensR,
    eyeY + lensR
  );
  fg.addColorStop(0, '#c8a000');
  fg.addColorStop(0.5, '#ffd700');
  fg.addColorStop(1, '#a07800');
  ctx.strokeStyle = fg;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Chain to lapel
  const chainEnd = {
    x: sk.cx + sk.headW * 0.05,
    y: sk.neckBot + (sk.waistY - sk.neckBot) * 0.15,
  };
  ctx.beginPath();
  ctx.moveTo(ox + lensR * 0.7, eyeY + lensR * 0.7);
  ctx.quadraticCurveTo(ox + lensR + 8, eyeY + 20, chainEnd.x, chainEnd.y);
  ctx.strokeStyle = '#c8a800';
  ctx.lineWidth = 1.2;
  ctx.setLineDash([2.5, 2]);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.restore();
}

// ---------------------------------------------------------------------------
// Accessory: earrings
// ---------------------------------------------------------------------------

function drawEarring(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette,
  side: 'left' | 'right' | 'both'
): void {
  const earY = sk.headCy + sk.headH * 0.1;
  const earXR = sk.cx + sk.headW * 0.47;
  const earXL = sk.cx - sk.headW * 0.47;

  const drawSingle = (ex: number): void => {
    ctx.save();
    // Stud
    ctx.beginPath();
    ctx.arc(ex, earY, 2.5, 0, Math.PI * 2);
    const sg = ctx.createRadialGradient(ex - 1, earY - 1, 0.3, ex, earY, 2.5);
    sg.addColorStop(0, '#fff');
    sg.addColorStop(0.45, pal.suitAccent);
    sg.addColorStop(1, pal.suitDark);
    ctx.fillStyle = sg;
    ctx.fill();
    outline(ctx, '#c8a800', 1);

    // Drop pendant
    ctx.beginPath();
    ctx.moveTo(ex, earY + 2.5);
    ctx.lineTo(ex - 2, earY + 11);
    ctx.lineTo(ex + 2, earY + 11);
    ctx.closePath();
    const dg = ctx.createLinearGradient(ex - 2, earY + 2, ex + 2, earY + 11);
    dg.addColorStop(0, '#ffd700');
    dg.addColorStop(1, '#b8860b');
    ctx.fillStyle = dg;
    ctx.fill();
    outline(ctx, '#a07800', 0.8);

    ctx.restore();
  };

  if (side === 'right' || side === 'both') drawSingle(earXR);
  if (side === 'left' || side === 'both') drawSingle(earXL);
}

// ---------------------------------------------------------------------------
// Accessory: necklace
// ---------------------------------------------------------------------------

function drawNecklace(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette
): void {
  const neckY = sk.neckBot;
  const chainBot = neckY + (sk.waistY - neckY) * 0.22;
  const chainW = sk.shoulderW * 0.55;

  ctx.save();

  // Chain arc
  ctx.beginPath();
  ctx.moveTo(sk.cx - chainW * 0.7, neckY + 4);
  ctx.quadraticCurveTo(sk.cx, chainBot + 10, sk.cx + chainW * 0.7, neckY + 4);
  const cg = ctx.createLinearGradient(
    sk.cx - chainW,
    neckY,
    sk.cx + chainW,
    neckY
  );
  cg.addColorStop(0, '#a07800');
  cg.addColorStop(0.5, '#ffd700');
  cg.addColorStop(1, '#a07800');
  ctx.strokeStyle = cg;
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Pendant gem (diamond shape)
  const px = sk.cx;
  const py = chainBot + 10;
  ctx.beginPath();
  ctx.moveTo(px, py - 5);
  ctx.lineTo(px - 4, py);
  ctx.lineTo(px, py + 6);
  ctx.lineTo(px + 4, py);
  ctx.closePath();
  const gg = ctx.createLinearGradient(px - 4, py - 5, px + 4, py + 6);
  gg.addColorStop(0, pal.suitLight);
  gg.addColorStop(0.5, pal.suitAccent);
  gg.addColorStop(1, pal.suitDark);
  ctx.fillStyle = gg;
  ctx.fill();
  outline(ctx, '#ffd700', 1);

  // Gem highlight
  ctx.beginPath();
  ctx.moveTo(px - 1, py - 4);
  ctx.lineTo(px - 3, py - 0.5);
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 0.8;
  ctx.stroke();

  ctx.restore();
}

// ---------------------------------------------------------------------------
// Accessory: watch
// ---------------------------------------------------------------------------

function drawWatch(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette
): void {
  const lx = leftArmX(sk);
  const wy = sk.handY - 10;
  const bw = sk.armW + 4;
  const bh = 12;

  ctx.save();

  // Strap bands
  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(lx - bw / 2, wy - 4, bw, 4);
  ctx.fillRect(lx - bw / 2, wy + bh, bw, 4);

  // Case
  const caseg = ctx.createLinearGradient(lx - bw / 2, wy, lx + bw / 2, wy + bh);
  caseg.addColorStop(0, '#c8c8c8');
  caseg.addColorStop(0.3, '#f8f8f8');
  caseg.addColorStop(0.7, '#b8b8b8');
  caseg.addColorStop(1, '#888');
  ctx.fillStyle = caseg;
  roundRect(ctx, lx - bw / 2, wy, bw, bh, 3);
  ctx.fill();
  outline(ctx, '#777');

  // Face
  const fy = wy + bh / 2;
  const fr = bh / 2 - 1.5;
  const faceg = ctx.createRadialGradient(lx - 1, fy - 1, 0.5, lx, fy, fr);
  faceg.addColorStop(0, '#1a2a3a');
  faceg.addColorStop(1, '#060e18');
  ctx.beginPath();
  ctx.arc(lx, fy, fr, 0, Math.PI * 2);
  ctx.fillStyle = faceg;
  ctx.fill();

  // Hands
  ctx.save();
  ctx.translate(lx, fy);
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.cos(-1.9) * fr * 0.62, Math.sin(-1.9) * fr * 0.62);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.cos(-0.3) * fr * 0.78, Math.sin(-0.3) * fr * 0.78);
  ctx.stroke();
  ctx.restore();

  // Crown
  ctx.fillStyle = '#aaa';
  ctx.fillRect(lx + bw / 2, wy + bh * 0.28, 2.5, bh * 0.44);

  ctx.restore();
}

// ---------------------------------------------------------------------------
// Accessory: briefcase
// ---------------------------------------------------------------------------

function drawBriefcase(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette
): void {
  const rx = rightArmX(sk);
  const bw = 42;
  const bh = 30;
  const bx = rx - bw / 2;
  const ty = sk.handY - bh;

  ctx.save();

  // Body
  const bg = ctx.createLinearGradient(bx, ty, bx + bw, sk.handY);
  bg.addColorStop(0, '#8b6914');
  bg.addColorStop(0.4, '#c49a28');
  bg.addColorStop(1, '#6b4f10');
  ctx.fillStyle = bg;
  roundRect(ctx, bx, ty, bw, bh, 4);
  ctx.fill();
  outline(ctx, pal.outline);

  // Stitching inset
  ctx.strokeStyle = '#9a7520';
  ctx.lineWidth = 0.8;
  roundRect(ctx, bx + 2, ty + 2, bw - 4, bh - 4, 3);
  ctx.stroke();

  // Centre latch
  const lw2 = 12,
    lh2 = 7;
  const latchg = ctx.createLinearGradient(
    rx - lw2 / 2,
    ty + bh / 2 - lh2 / 2,
    rx + lw2 / 2,
    ty + bh / 2 + lh2 / 2
  );
  latchg.addColorStop(0, '#ccc');
  latchg.addColorStop(0.5, '#fff');
  latchg.addColorStop(1, '#999');
  ctx.fillStyle = latchg;
  roundRect(ctx, rx - lw2 / 2, ty + bh / 2 - lh2 / 2, lw2, lh2, 2);
  ctx.fill();
  outline(ctx, '#999', 1);

  // Handle
  const hx = rx - 10;
  const hg = ctx.createLinearGradient(hx, ty - 6, hx + 20, ty);
  hg.addColorStop(0, '#7a5810');
  hg.addColorStop(0.4, '#b08030');
  hg.addColorStop(1, '#5a3808');
  ctx.beginPath();
  ctx.moveTo(hx, ty + 2);
  ctx.lineTo(hx, ty - 3);
  ctx.arcTo(hx, ty - 7, hx + 3, ty - 7, 3);
  ctx.lineTo(hx + 17, ty - 7);
  ctx.arcTo(hx + 20, ty - 7, hx + 20, ty - 3, 3);
  ctx.lineTo(hx + 20, ty + 2);
  ctx.strokeStyle = hg;
  ctx.lineWidth = 3.5;
  ctx.stroke();
  outline(ctx, pal.outline, 1);

  // Bracket rivets
  for (const bkx of [hx - 1, hx + 19]) {
    ctx.fillStyle = '#aaa';
    ctx.fillRect(bkx, ty, 3, 4);
    outline(ctx, '#888', 0.8);
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// Accessory: badge (ID badge with lanyard)
// ---------------------------------------------------------------------------

function drawBadge(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette
): void {
  const bw = 22,
    bh = 30;
  const bx = sk.cx - 11;
  const by = sk.neckBot + (sk.waistY - sk.neckBot) * 0.22;

  ctx.save();

  // Lanyard
  ctx.beginPath();
  ctx.moveTo(sk.cx, sk.neckBot);
  ctx.quadraticCurveTo(sk.cx + 12, by - 10, bx + bw * 0.5, by);
  ctx.strokeStyle = pal.suitAccent;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Card body
  const bg = ctx.createLinearGradient(bx, by, bx + bw, by + bh);
  bg.addColorStop(0, '#f8f8f8');
  bg.addColorStop(1, '#d8d8d8');
  ctx.fillStyle = bg;
  roundRect(ctx, bx, by, bw, bh, 2);
  ctx.fill();
  outline(ctx, pal.outline);

  // Colour stripe (company colour)
  ctx.fillStyle = pal.suit;
  roundRect(ctx, bx, by, bw, 8, 2);
  ctx.fill();
  ctx.fillStyle = pal.suitLight;
  ctx.fillRect(bx, by + 4, bw, 4);

  // Photo placeholder
  ctx.fillStyle = '#a8bcc8';
  ctx.fillRect(bx + 2, by + 10, 9, 11);
  ctx.fillStyle = 'rgba(255,255,255,0.3)';
  ctx.fillRect(bx + 2, by + 10, 4, 5);

  // Name lines
  ctx.fillStyle = '#333';
  ctx.fillRect(bx + 13, by + 11, bw - 16, 2);
  ctx.fillRect(bx + 13, by + 15, bw - 18, 2);
  ctx.fillRect(bx + 13, by + 19, bw - 20, 2);

  // Barcode
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = i % 3 === 0 ? '#111' : '#555';
    ctx.fillRect(bx + 2 + i * 2, by + bh - 5, i % 2 === 0 ? 1 : 1.5, 4);
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// Accessory: scarf
// ---------------------------------------------------------------------------

function drawScarf(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette
): void {
  const neckTop = sk.headCy + sk.headH * 0.44;
  const neckMid = sk.neckBot;
  const sw = sk.headW * 0.36;

  ctx.save();

  // Neck wrap
  const wg = ctx.createLinearGradient(sk.cx - sw, neckTop, sk.cx + sw, neckMid);
  wg.addColorStop(0, pal.suitDark);
  wg.addColorStop(1, pal.suit);
  ctx.fillStyle = wg;
  ctx.beginPath();
  ctx.ellipse(
    sk.cx,
    neckTop + (neckMid - neckTop) * 0.5,
    sw,
    (neckMid - neckTop) * 0.72,
    0,
    0,
    Math.PI * 2
  );
  ctx.fill();
  outline(ctx, pal.outline, 1.2);

  // Drape (front)
  const drapeX = sk.cx - sw * 0.15;
  const drapeBot = neckMid + (sk.waistY - neckMid) * 0.45;

  ctx.beginPath();
  ctx.moveTo(drapeX - sw * 0.5, neckMid);
  ctx.quadraticCurveTo(
    drapeX - sw * 0.35,
    drapeBot + 8,
    drapeX - sw * 0.4,
    drapeBot
  );
  ctx.lineTo(drapeX + sw * 0.2, drapeBot);
  ctx.quadraticCurveTo(
    drapeX + sw * 0.25,
    drapeBot - 4,
    drapeX + sw * 0.35,
    neckMid
  );
  ctx.closePath();
  const dg = ctx.createLinearGradient(drapeX, neckMid, drapeX, drapeBot);
  dg.addColorStop(0, pal.suit);
  dg.addColorStop(1, pal.suitLight);
  ctx.fillStyle = dg;
  ctx.fill();
  outline(ctx, pal.outline);

  // Fringe
  ctx.strokeStyle = pal.suitDark;
  ctx.lineWidth = 0.8;
  for (let i = 0; i < 5; i++) {
    const fx = drapeX - sw * 0.35 + i * ((sw * 0.6) / 4);
    ctx.beginPath();
    ctx.moveTo(fx, drapeBot - 1);
    ctx.lineTo(fx + (i % 2 === 0 ? -1 : 1), drapeBot + 6);
    ctx.stroke();
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// Accessory: hat_fedora
// ---------------------------------------------------------------------------

function drawHatFedora(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette
): void {
  const brimY = sk.headCy - sk.headH * 0.44;
  const topY = brimY - sk.headH * 0.38;
  const brimW = sk.headW * 0.62;
  const crownW = sk.headW * 0.44;

  ctx.save();

  // Brim
  const brg = ctx.createLinearGradient(
    sk.cx - brimW,
    brimY,
    sk.cx + brimW,
    brimY + 6
  );
  brg.addColorStop(0, pal.suitDark);
  brg.addColorStop(0.5, pal.suit);
  brg.addColorStop(1, pal.suitDark);
  ctx.fillStyle = brg;
  ctx.beginPath();
  ctx.ellipse(sk.cx, brimY + 3, brimW, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  outline(ctx, pal.outline);

  // Crown
  const crg = ctx.createLinearGradient(
    sk.cx - crownW,
    topY,
    sk.cx + crownW,
    brimY
  );
  crg.addColorStop(0, pal.suitLight);
  crg.addColorStop(0.5, pal.suit);
  crg.addColorStop(1, pal.suitDark);
  ctx.fillStyle = crg;
  ctx.beginPath();
  ctx.moveTo(sk.cx - crownW * 0.85, brimY);
  ctx.bezierCurveTo(
    sk.cx - crownW * 0.9,
    topY + 4,
    sk.cx - crownW * 0.75,
    topY,
    sk.cx - crownW * 0.3,
    topY - 3
  );
  ctx.bezierCurveTo(
    sk.cx,
    topY - 6,
    sk.cx,
    topY - 6,
    sk.cx + crownW * 0.3,
    topY - 3
  );
  ctx.bezierCurveTo(
    sk.cx + crownW * 0.75,
    topY,
    sk.cx + crownW * 0.9,
    topY + 4,
    sk.cx + crownW * 0.85,
    brimY
  );
  ctx.closePath();
  ctx.fill();
  outline(ctx, pal.outline);

  // Hat band
  const bandY = brimY - 6;
  const bag = ctx.createLinearGradient(
    sk.cx - crownW * 0.85,
    bandY,
    sk.cx + crownW * 0.85,
    bandY + 5
  );
  bag.addColorStop(0, pal.suitAccent);
  bag.addColorStop(0.5, pal.suitLight);
  bag.addColorStop(1, pal.suitAccent);
  ctx.fillStyle = bag;
  ctx.fillRect(sk.cx - crownW * 0.82, bandY, crownW * 1.64, 5);

  // Crown indent (fedora crease)
  ctx.beginPath();
  ctx.moveTo(sk.cx - crownW * 0.18, topY - 2);
  ctx.quadraticCurveTo(sk.cx, topY + 3, sk.cx + crownW * 0.18, topY - 2);
  ctx.strokeStyle = pal.suitDark;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.restore();
}

// ---------------------------------------------------------------------------
// Accessory: hat_top
// ---------------------------------------------------------------------------

function drawHatTop(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette
): void {
  const brimY = sk.headCy - sk.headH * 0.44;
  const topY = brimY - sk.headH * 0.55;
  const brimW = sk.headW * 0.54;
  const crownW = sk.headW * 0.42;

  ctx.save();

  // Brim ellipse
  const brg = ctx.createLinearGradient(
    sk.cx - brimW,
    brimY,
    sk.cx + brimW,
    brimY + 5
  );
  brg.addColorStop(0, pal.suitDark);
  brg.addColorStop(0.5, pal.suitLight);
  brg.addColorStop(1, pal.suitDark);
  ctx.fillStyle = brg;
  ctx.beginPath();
  ctx.ellipse(sk.cx, brimY + 2, brimW, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  outline(ctx, pal.outline);

  // Crown cylinder
  const crg = ctx.createLinearGradient(
    sk.cx - crownW,
    topY,
    sk.cx + crownW,
    brimY
  );
  crg.addColorStop(0, pal.suitLight);
  crg.addColorStop(0.4, pal.suit);
  crg.addColorStop(1, pal.suitDark);
  ctx.fillStyle = crg;
  roundRect(ctx, sk.cx - crownW, topY, crownW * 2, brimY - topY, 3);
  ctx.fill();
  outline(ctx, pal.outline);

  // Crown top ellipse
  const tg = ctx.createLinearGradient(
    sk.cx - crownW,
    topY - 4,
    sk.cx + crownW,
    topY + 4
  );
  tg.addColorStop(0, pal.suitDark);
  tg.addColorStop(0.4, pal.suitLight);
  tg.addColorStop(1, pal.suitDark);
  ctx.fillStyle = tg;
  ctx.beginPath();
  ctx.ellipse(sk.cx, topY, crownW, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  outline(ctx, pal.outline);

  // Hat band
  ctx.fillStyle = pal.suitAccent;
  ctx.fillRect(sk.cx - crownW, brimY - 7, crownW * 2, 5);

  ctx.restore();
}

// ---------------------------------------------------------------------------
// Accessory: crown
// ---------------------------------------------------------------------------

function drawCrown(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette
): void {
  const botY = sk.headCy - sk.headH * 0.44;
  const topY = botY - sk.headH * 0.26;
  const crownW = sk.headW * 0.52;
  const baseL = sk.cx - crownW;
  const baseR = sk.cx + crownW;

  ctx.save();

  const cg = ctx.createLinearGradient(baseL, topY, baseR, botY);
  cg.addColorStop(0, '#ffd700');
  cg.addColorStop(0.35, '#fff8a0');
  cg.addColorStop(0.65, '#ffd700');
  cg.addColorStop(1, '#b8860b');
  ctx.fillStyle = cg;

  const PEAKS = 5;
  ctx.beginPath();
  ctx.moveTo(baseL, botY);
  ctx.lineTo(baseL, topY + 8);
  for (let i = 0; i < PEAKS; i++) {
    const t1 = i / PEAKS,
      t2 = (i + 0.5) / PEAKS,
      t3 = (i + 1) / PEAKS;
    const x1 = baseL + (baseR - baseL) * t1;
    const xm = baseL + (baseR - baseL) * t2;
    const x2 = baseL + (baseR - baseL) * t3;
    const py = i % 2 === 0 ? topY - 8 : topY + 2;
    ctx.lineTo(x1, topY + 8);
    ctx.lineTo(xm, py);
    ctx.lineTo(x2, topY + 8);
  }
  ctx.lineTo(baseR, botY);
  ctx.closePath();
  ctx.fill();
  outline(ctx, '#a07800');

  // Gems at peaks
  const gemColors = ['#ff4444', '#4488ff', '#44ff88', '#ff88cc', '#ffffaa'];
  ctx.save();
  ctx.shadowBlur = 6;
  for (let i = 0; i < PEAKS; i++) {
    const t = (i + 0.5) / PEAKS;
    const gx = baseL + (baseR - baseL) * t;
    const gy = (i % 2 === 0 ? topY - 8 : topY + 2) + 2;
    ctx.shadowColor = gemColors[i % gemColors.length];
    const gg = ctx.createRadialGradient(gx - 1.5, gy - 1.5, 0.5, gx, gy, 4);
    gg.addColorStop(0, '#fff');
    gg.addColorStop(0.4, gemColors[i % gemColors.length]);
    gg.addColorStop(1, '#333');
    ctx.beginPath();
    ctx.arc(gx, gy, 4, 0, Math.PI * 2);
    ctx.fillStyle = gg;
    ctx.fill();
    outline(ctx, '#ffd700', 0.8);
  }
  ctx.restore();

  // Inner band
  ctx.strokeStyle = '#b8860b';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(baseL + 3, botY - 4);
  ctx.lineTo(baseR - 3, botY - 4);
  ctx.stroke();

  ctx.restore();
}

// ---------------------------------------------------------------------------
// Accessory: headset
// ---------------------------------------------------------------------------

function drawHeadset(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette
): void {
  const earY = sk.headCy + sk.headH * 0.06;
  const headR = sk.headW * 0.5;

  ctx.save();

  // Headband arc
  ctx.beginPath();
  ctx.arc(sk.cx, sk.headCy, headR * 0.9, -Math.PI, 0, true);
  ctx.strokeStyle = '#2a2a2a';
  ctx.lineWidth = 4;
  ctx.stroke();
  // Highlight
  ctx.beginPath();
  ctx.arc(
    sk.cx,
    sk.headCy,
    headR * 0.9,
    -Math.PI * 0.82,
    -Math.PI * 0.18,
    false
  );
  ctx.strokeStyle = '#555';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Ear cups
  for (const side of [-1, 1] as const) {
    const ex = sk.cx + side * headR * 0.9;
    const cg = ctx.createRadialGradient(
      ex - side * 2,
      earY - 2,
      1,
      ex,
      earY,
      9
    );
    cg.addColorStop(0, '#555');
    cg.addColorStop(0.6, '#333');
    cg.addColorStop(1, '#111');
    ctx.beginPath();
    ctx.ellipse(ex, earY, 9, 10, 0, 0, Math.PI * 2);
    ctx.fillStyle = cg;
    ctx.fill();
    outline(ctx, '#1a1a1a');

    // Speaker grille
    ctx.strokeStyle = '#444';
    ctx.lineWidth = 0.8;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(ex - 5, earY + i * 2.4);
      ctx.lineTo(ex + 5, earY + i * 2.4);
      ctx.stroke();
    }

    // Mic boom on left side
    if (side === -1) {
      ctx.beginPath();
      ctx.moveTo(ex - 8, earY + 6);
      ctx.quadraticCurveTo(ex - 18, earY + 14, ex - 14, earY + 22);
      ctx.strokeStyle = '#333';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(ex - 14, earY + 22, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = '#1a1a1a';
      ctx.fill();
      outline(ctx, '#444', 1);
    }
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// Accessory: ring
// ---------------------------------------------------------------------------

function drawRing(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette
): void {
  const rx = rightArmX(sk);
  const ry = sk.handY - 4;

  ctx.save();

  // Band
  const bg = ctx.createLinearGradient(rx - 5, ry - 3, rx + 5, ry + 3);
  bg.addColorStop(0, '#a07800');
  bg.addColorStop(0.4, '#ffd700');
  bg.addColorStop(0.6, '#fff8a0');
  bg.addColorStop(1, '#a07800');
  ctx.strokeStyle = bg;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(rx, ry, 5, 3, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Gem
  const gg = ctx.createRadialGradient(rx - 1.5, ry - 6.5, 0.5, rx, ry - 5, 3.5);
  gg.addColorStop(0, '#fff');
  gg.addColorStop(0.4, pal.suitAccent);
  gg.addColorStop(1, pal.suitDark);
  ctx.beginPath();
  ctx.arc(rx, ry - 5, 3.5, 0, Math.PI * 2);
  ctx.fillStyle = gg;
  ctx.fill();
  outline(ctx, '#ffd700', 1);

  ctx.restore();
}

// ---------------------------------------------------------------------------
// drawAccessories — public export
// ---------------------------------------------------------------------------

export function drawAccessories(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette,
  cfg: CharConfig,
  armsUp = false
): void {
  if (!cfg.accessories || cfg.accessories.length === 0) return;

  const toRender = cfg.accessories.slice(0, 3);

  for (const acc of toRender) {
    ctx.save();
    switch (acc as Accessory) {
      case 'glasses':
        drawGlasses(ctx, sk, pal);
        break;
      case 'monocle':
        drawMonocle(ctx, sk, pal);
        break;
      case 'earring_left':
        drawEarring(ctx, sk, pal, 'left');
        break;
      case 'earring_right':
        drawEarring(ctx, sk, pal, 'right');
        break;
      case 'earrings_both':
        drawEarring(ctx, sk, pal, 'both');
        break;
      case 'necklace':
        drawNecklace(ctx, sk, pal);
        break;
      case 'watch':
        if (armsUp) {
          withArmRaised(ctx, sk, 'left', () => drawWatch(ctx, sk, pal));
        } else {
          withArmAtAngle(ctx, sk, 'left', getStanceArmAngle(cfg.pose), () =>
            drawWatch(ctx, sk, pal)
          );
        }
        break;
      case 'briefcase':
        if (armsUp) {
          withArmRaised(ctx, sk, 'right', () => drawBriefcase(ctx, sk, pal));
        } else {
          withArmAtAngle(ctx, sk, 'right', getStanceArmAngle(cfg.pose), () =>
            drawBriefcase(ctx, sk, pal)
          );
        }
        break;
      case 'badge':
        drawBadge(ctx, sk, pal);
        break;
      case 'scarf':
        drawScarf(ctx, sk, pal);
        break;
      case 'hat_fedora':
        drawHatFedora(ctx, sk, pal);
        break;
      case 'hat_top':
        drawHatTop(ctx, sk, pal);
        break;
      case 'crown':
        drawCrown(ctx, sk, pal);
        break;
      case 'headset':
        drawHeadset(ctx, sk, pal);
        break;
      case 'ring':
        if (armsUp) {
          withArmRaised(ctx, sk, 'right', () => drawRing(ctx, sk, pal));
        } else {
          withArmAtAngle(ctx, sk, 'right', getStanceArmAngle(cfg.pose), () =>
            drawRing(ctx, sk, pal)
          );
        }
        break;
    }
    ctx.restore();
  }
}

// ===========================================================================
// Weapon drawers
// ===========================================================================

// ---------------------------------------------------------------------------
// Weapon: sword
// ---------------------------------------------------------------------------

function drawSword(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette
): void {
  const rx = rightArmX(sk);
  const tipY = sk.handY - (sk.handY - sk.shoulderY) * 0.9;

  ctx.save();

  // Blade
  ctx.beginPath();
  ctx.moveTo(rx - 2.5, sk.handY);
  ctx.lineTo(rx + 2.5, sk.handY);
  ctx.lineTo(rx + 0.5, tipY);
  ctx.lineTo(rx - 0.5, tipY);
  ctx.closePath();
  const bg = ctx.createLinearGradient(rx - 2.5, sk.handY, rx + 2.5, sk.handY);
  bg.addColorStop(0, '#aaa');
  bg.addColorStop(0.3, '#eee');
  bg.addColorStop(0.5, '#fff');
  bg.addColorStop(0.7, '#ddd');
  bg.addColorStop(1, '#999');
  ctx.fillStyle = bg;
  ctx.fill();
  outline(ctx, pal.outline);

  // Fuller (blood groove)
  ctx.beginPath();
  ctx.moveTo(rx, sk.handY - 6);
  ctx.lineTo(rx, tipY + 10);
  ctx.strokeStyle = '#bbb';
  ctx.lineWidth = 0.9;
  ctx.stroke();

  // Guard
  const gg = ctx.createLinearGradient(
    rx - 12,
    sk.handY - 6,
    rx + 12,
    sk.handY - 1
  );
  gg.addColorStop(0, '#888');
  gg.addColorStop(0.4, '#ddd');
  gg.addColorStop(0.6, '#ccc');
  gg.addColorStop(1, '#777');
  ctx.fillStyle = gg;
  roundRect(ctx, rx - 12, sk.handY - 6, 24, 5, 2);
  ctx.fill();
  outline(ctx, pal.outline);

  // Grip
  const gripT = sk.handY - 1;
  const gripB = sk.handY + 16;
  const grg = ctx.createLinearGradient(rx - 4, gripT, rx + 4, gripT);
  grg.addColorStop(0, '#5c3010');
  grg.addColorStop(0.4, '#8b4a18');
  grg.addColorStop(1, '#4a2008');
  ctx.fillStyle = grg;
  roundRect(ctx, rx - 4, gripT, 8, gripB - gripT, 2);
  ctx.fill();
  outline(ctx, pal.outline);
  ctx.strokeStyle = '#3a1808';
  ctx.lineWidth = 1;
  for (let i = 0; i < 4; i++) {
    const ly = gripT + 3 + i * ((gripB - gripT - 6) / 3);
    ctx.beginPath();
    ctx.moveTo(rx - 4, ly);
    ctx.lineTo(rx + 4, ly);
    ctx.stroke();
  }

  // Pommel
  const pg = ctx.createRadialGradient(rx - 2, gripB, 1, rx, gripB + 1, 5);
  pg.addColorStop(0, '#ddd');
  pg.addColorStop(0.6, '#999');
  pg.addColorStop(1, '#666');
  ctx.beginPath();
  ctx.arc(rx, gripB, 5, 0, Math.PI * 2);
  ctx.fillStyle = pg;
  ctx.fill();
  outline(ctx, pal.outline);

  ctx.restore();
}

// ---------------------------------------------------------------------------
// Weapon: staff
// ---------------------------------------------------------------------------

function drawStaff(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette
): void {
  const rx = rightArmX(sk);
  const tipY = sk.headCy - sk.headH * 0.5 - 28;
  const botY = sk.groundY;
  const orbCY = tipY + 12;

  ctx.save();

  // Shaft
  const sg = ctx.createLinearGradient(rx - 4, tipY, rx + 4, botY);
  sg.addColorStop(0, '#5a3010');
  sg.addColorStop(0.2, '#8b5020');
  sg.addColorStop(0.5, '#a06030');
  sg.addColorStop(0.8, '#7a4018');
  sg.addColorStop(1, '#4a2808');
  ctx.fillStyle = sg;
  roundRect(ctx, rx - 4, orbCY + 12, 8, botY - orbCY - 12, 3);
  ctx.fill();
  outline(ctx, pal.outline);

  // Grain
  ctx.strokeStyle = '#5a3010';
  ctx.lineWidth = 0.7;
  for (let i = 0; i < 5; i++) {
    const ly = orbCY + 20 + i * ((botY - orbCY - 20) / 5);
    ctx.beginPath();
    ctx.moveTo(rx - 3, ly);
    ctx.lineTo(rx + 1, ly + 6);
    ctx.stroke();
  }

  // Orb
  ctx.save();
  ctx.shadowColor = pal.suitAccent;
  ctx.shadowBlur = 14;
  const og = ctx.createRadialGradient(rx - 4, orbCY - 4, 2, rx, orbCY, 12);
  og.addColorStop(0, '#fff');
  og.addColorStop(0.3, pal.suitLight);
  og.addColorStop(0.7, pal.suit);
  og.addColorStop(1, pal.suitDark);
  ctx.beginPath();
  ctx.arc(rx, orbCY, 12, 0, Math.PI * 2);
  ctx.fillStyle = og;
  ctx.fill();
  outline(ctx, pal.outline);
  ctx.beginPath();
  ctx.arc(rx - 4, orbCY - 4, 4, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.42)';
  ctx.fill();
  ctx.restore();

  // Collar
  const cg = ctx.createLinearGradient(rx - 6, orbCY + 10, rx + 6, orbCY + 18);
  cg.addColorStop(0, '#aaa');
  cg.addColorStop(0.5, '#fff');
  cg.addColorStop(1, '#888');
  ctx.fillStyle = cg;
  roundRect(ctx, rx - 6, orbCY + 10, 12, 8, 2);
  ctx.fill();
  outline(ctx, pal.outline);

  ctx.restore();
}

// ---------------------------------------------------------------------------
// Weapon: wand
// ---------------------------------------------------------------------------

function drawWand(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette
): void {
  const rx = rightArmX(sk);
  const handY = sk.handY;
  const wandLen = sk.headH * 0.7 + 10;
  const angle = -0.2;

  ctx.save();
  ctx.translate(rx, handY - 4);
  ctx.rotate(angle);

  // Shaft
  const sg = ctx.createLinearGradient(-3, -wandLen, 3, 0);
  sg.addColorStop(0, '#2a1008');
  sg.addColorStop(0.35, '#5a3018');
  sg.addColorStop(0.65, '#8b5030');
  sg.addColorStop(1, '#4a2010');
  ctx.fillStyle = sg;
  roundRect(ctx, -3, -wandLen + 10, 6, wandLen, 2);
  ctx.fill();
  outline(ctx, pal.outline);

  // Tip glow
  ctx.save();
  ctx.shadowColor = pal.suitAccent;
  ctx.shadowBlur = 16;
  const tg = ctx.createRadialGradient(
    -2,
    -wandLen + 6,
    0.5,
    0,
    -wandLen + 6,
    5
  );
  tg.addColorStop(0, '#fff');
  tg.addColorStop(0.5, pal.suitLight);
  tg.addColorStop(1, pal.suit);
  ctx.beginPath();
  ctx.arc(0, -wandLen + 6, 5, 0, Math.PI * 2);
  ctx.fillStyle = tg;
  ctx.fill();
  ctx.restore();

  // Sparkle rays
  ctx.strokeStyle = pal.suitLight;
  ctx.lineWidth = 0.8;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 6, -wandLen + 6 + Math.sin(a) * 6);
    ctx.lineTo(
      Math.cos(a) * 11,
      -wandLen + 6 + Math.sin(a) * (10 + (i % 2) * 3)
    );
    ctx.stroke();
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// Weapon: dagger
// ---------------------------------------------------------------------------

function drawDagger(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette
): void {
  const rx = rightArmX(sk);
  const handY = sk.handY;
  const tipY = handY - sk.headH * 0.4;

  ctx.save();

  // Blade
  const bg = ctx.createLinearGradient(rx - 2, handY, rx + 2, handY);
  bg.addColorStop(0, '#aaa');
  bg.addColorStop(0.4, '#fff');
  bg.addColorStop(0.6, '#eee');
  bg.addColorStop(1, '#888');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.moveTo(rx - 2, handY);
  ctx.lineTo(rx + 2, handY);
  ctx.lineTo(rx, tipY);
  ctx.closePath();
  ctx.fill();
  outline(ctx, pal.outline);

  // Crossguard
  ctx.fillStyle = '#888';
  roundRect(ctx, rx - 8, handY - 5, 16, 4, 1);
  ctx.fill();
  outline(ctx, pal.outline);

  // Grip
  const gg = ctx.createLinearGradient(rx - 3, handY - 1, rx + 3, handY + 13);
  gg.addColorStop(0, '#4a1810');
  gg.addColorStop(1, '#2a0808');
  ctx.fillStyle = gg;
  roundRect(ctx, rx - 3, handY - 1, 6, 14, 2);
  ctx.fill();
  outline(ctx, pal.outline);

  // Pommel
  ctx.beginPath();
  ctx.arc(rx, handY + 13, 3.5, 0, Math.PI * 2);
  ctx.fillStyle = '#999';
  ctx.fill();
  outline(ctx, pal.outline);

  ctx.restore();
}

// ---------------------------------------------------------------------------
// Weapon: axe
// ---------------------------------------------------------------------------

function drawAxe(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette
): void {
  const rx = rightArmX(sk);
  const shaftTop = sk.handY - (sk.handY - sk.shoulderY) * 0.82;

  ctx.save();

  // Shaft
  const sg = ctx.createLinearGradient(rx - 3, shaftTop, rx + 3, sk.handY);
  sg.addColorStop(0, '#4a2808');
  sg.addColorStop(0.4, '#8b5020');
  sg.addColorStop(1, '#3a1808');
  ctx.fillStyle = sg;
  roundRect(ctx, rx - 3, shaftTop, 6, sk.handY - shaftTop + 5, 2);
  ctx.fill();
  outline(ctx, pal.outline);

  // Axe head
  const headTop = shaftTop + 6;
  const headBot = shaftTop + (sk.handY - shaftTop) * 0.42;
  const edgeX = rx - 28;

  ctx.beginPath();
  ctx.moveTo(rx - 3, headTop);
  ctx.lineTo(rx - 3, headBot);
  ctx.lineTo(edgeX - 4, headBot - (headBot - headTop) * 0.3);
  ctx.quadraticCurveTo(
    edgeX - 12,
    headTop + (headBot - headTop) * 0.5,
    edgeX - 4,
    headTop + (headBot - headTop) * 0.15
  );
  ctx.closePath();

  const hg = ctx.createLinearGradient(edgeX - 12, headTop, rx, headBot);
  hg.addColorStop(0, '#888');
  hg.addColorStop(0.3, '#ddd');
  hg.addColorStop(0.6, '#fff');
  hg.addColorStop(0.8, '#ccc');
  hg.addColorStop(1, '#777');
  ctx.fillStyle = hg;
  ctx.fill();
  outline(ctx, pal.outline);

  // Edge highlight
  ctx.beginPath();
  ctx.moveTo(edgeX - 10, headTop + 4);
  ctx.quadraticCurveTo(
    edgeX - 13,
    headTop + (headBot - headTop) * 0.5,
    edgeX - 10,
    headBot - 5
  );
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.restore();
}

// ---------------------------------------------------------------------------
// Weapon: bow
// ---------------------------------------------------------------------------

function drawBow(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette
): void {
  const lx = leftArmX(sk);
  const handY = sk.handY;
  const bowH = (sk.handY - sk.shoulderY) * 0.85;
  const topY = handY - bowH;
  const bend = 18;

  ctx.save();

  // Limb
  const lg = ctx.createLinearGradient(lx, topY, lx + bend, handY);
  lg.addColorStop(0, '#4a2808');
  lg.addColorStop(0.35, '#8b5020');
  lg.addColorStop(0.7, '#6b3818');
  lg.addColorStop(1, '#3a1808');
  ctx.beginPath();
  ctx.moveTo(lx, handY);
  ctx.quadraticCurveTo(lx + bend, handY - bowH * 0.5, lx, topY);
  ctx.strokeStyle = lg;
  ctx.lineWidth = 5;
  ctx.stroke();
  outline(ctx, pal.outline, 1);

  // String
  ctx.beginPath();
  ctx.moveTo(lx, topY);
  ctx.lineTo(lx - 6, handY - bowH * 0.5);
  ctx.lineTo(lx, handY);
  ctx.strokeStyle = '#e0d0a8';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Nocked arrow
  const arrowCX = lx - 4;
  const arrowCY = handY - bowH * 0.5;
  ctx.beginPath();
  ctx.moveTo(arrowCX - 20, arrowCY - 2);
  ctx.lineTo(arrowCX + 22, arrowCY + 2);
  ctx.strokeStyle = '#7a5018';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Arrowhead
  ctx.beginPath();
  ctx.moveTo(arrowCX + 22, arrowCY + 2);
  ctx.lineTo(arrowCX + 18, arrowCY - 2);
  ctx.lineTo(arrowCX + 26, arrowCY + 2);
  ctx.lineTo(arrowCX + 18, arrowCY + 6);
  ctx.closePath();
  ctx.fillStyle = '#ccc';
  ctx.fill();
  // Fletching
  ctx.beginPath();
  ctx.moveTo(arrowCX - 20, arrowCY - 2);
  ctx.lineTo(arrowCX - 26, arrowCY - 6);
  ctx.lineTo(arrowCX - 16, arrowCY - 2);
  ctx.closePath();
  ctx.fillStyle = '#cc4444';
  ctx.fill();

  ctx.restore();
}

// ---------------------------------------------------------------------------
// Weapon: shield
// ---------------------------------------------------------------------------

function drawShield(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette
): void {
  const lx = leftArmX(sk);
  const forearmY = sk.elbowY + (sk.handY - sk.elbowY) * 0.5;
  const sr = (sk.handY - sk.shoulderY) * 0.22;
  const sx = lx - sr * 0.5;
  const sy = forearmY - sr;
  const sw = sr * 2;
  const sh = sr * 2.6;

  ctx.save();

  // Kite / heater shield silhouette
  ctx.beginPath();
  ctx.moveTo(sx + sw * 0.5, sy);
  ctx.lineTo(sx + sw, sy + sh * 0.3);
  ctx.lineTo(sx + sw, sy + sh * 0.6);
  ctx.quadraticCurveTo(sx + sw * 0.8, sy + sh * 0.95, sx + sw * 0.5, sy + sh);
  ctx.quadraticCurveTo(sx + sw * 0.2, sy + sh * 0.95, sx, sy + sh * 0.6);
  ctx.lineTo(sx, sy + sh * 0.3);
  ctx.closePath();

  const sg = ctx.createLinearGradient(sx, sy, sx + sw, sy + sh);
  sg.addColorStop(0, pal.suitLight);
  sg.addColorStop(0.4, pal.suit);
  sg.addColorStop(1, pal.suitDark);
  ctx.fillStyle = sg;
  ctx.fill();
  outline(ctx, pal.outline);

  // Cross emblem
  const ex = sx + sw * 0.5;
  const ey = sy + sh * 0.42;
  const er = sw * 0.28;
  ctx.save();
  ctx.shadowColor = pal.suitAccent;
  ctx.shadowBlur = 5;
  ctx.strokeStyle = pal.suitAccent;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(ex, ey - er);
  ctx.lineTo(ex, ey + er);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(ex - er, ey);
  ctx.lineTo(ex + er, ey);
  ctx.stroke();
  ctx.restore();

  // Rim highlight
  ctx.globalAlpha = 0.35;
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(sx + sw * 0.5, sy + 2);
  ctx.lineTo(sx + sw - 2, sy + sh * 0.3);
  ctx.stroke();

  ctx.restore();
}

// ---------------------------------------------------------------------------
// Weapon: tome
// ---------------------------------------------------------------------------

function drawTome(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette
): void {
  const lx = leftArmX(sk);
  const bw = 36,
    bh = 44;
  const bx = lx - bw * 0.55;
  const by = sk.handY - bh;

  ctx.save();

  // Back cover
  ctx.fillStyle = '#3a1808';
  roundRect(ctx, bx - 2, by - 2, bw + 4, bh + 4, 3);
  ctx.fill();
  outline(ctx, '#1a0800');

  // Page edges
  ctx.fillStyle = '#e8e0c8';
  ctx.fillRect(bx + 2, by, bw - 4, bh);
  ctx.strokeStyle = '#c8c0a0';
  ctx.lineWidth = 0.6;
  for (let i = 2; i < bh - 2; i += 2.5) {
    ctx.beginPath();
    ctx.moveTo(bx + 2, by + i);
    ctx.lineTo(bx + bw - 4, by + i);
    ctx.stroke();
  }

  // Front cover
  const fg = ctx.createLinearGradient(bx, by, bx + bw, by + bh);
  fg.addColorStop(0, '#5a2c10');
  fg.addColorStop(0.4, '#8b4820');
  fg.addColorStop(1, '#4a1c08');
  ctx.fillStyle = fg;
  roundRect(ctx, bx, by, bw - 3, bh, 3);
  ctx.fill();
  outline(ctx, '#2a1008');

  // Inset border
  ctx.strokeStyle = '#c8a060';
  ctx.lineWidth = 1;
  roundRect(ctx, bx + 3, by + 3, bw - 9, bh - 6, 2);
  ctx.stroke();

  // Eye symbol
  const mx = bx + (bw - 3) * 0.5;
  const my = by + bh * 0.45;
  ctx.save();
  ctx.shadowColor = pal.suitAccent;
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.arc(mx, my, 10, 0, Math.PI * 2);
  ctx.strokeStyle = '#d4a030';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(mx - 8, my);
  ctx.quadraticCurveTo(mx, my - 6, mx + 8, my);
  ctx.quadraticCurveTo(mx, my + 6, mx - 8, my);
  ctx.closePath();
  ctx.strokeStyle = '#ffd700';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  const pg = ctx.createRadialGradient(mx - 1, my - 1, 0.5, mx, my, 3);
  pg.addColorStop(0, 'rgba(255,255,255,0.85)');
  pg.addColorStop(0.4, pal.suitAccent);
  pg.addColorStop(1, '#000');
  ctx.beginPath();
  ctx.arc(mx, my, 3, 0, Math.PI * 2);
  ctx.fillStyle = pg;
  ctx.fill();
  ctx.restore();

  // Corner clasps
  for (const [cx2, cy2] of [
    [bx + 3, by + 3],
    [bx + bw - 6, by + 3],
    [bx + 3, by + bh - 6],
    [bx + bw - 6, by + bh - 6],
  ] as [number, number][]) {
    ctx.beginPath();
    ctx.arc(cx2, cy2, 3, 0, Math.PI * 2);
    ctx.fillStyle = '#c8a020';
    ctx.fill();
  }

  // Title lines
  ctx.fillStyle = '#c8a040';
  ctx.fillRect(bx + 5, by + 12, bw - 14, 2);
  ctx.fillRect(bx + 7, by + 16, bw - 18, 1.5);

  ctx.restore();
}

// ---------------------------------------------------------------------------
// Weapon: pen (corporate weapon — fountain pen)
// ---------------------------------------------------------------------------

function drawPen(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette
): void {
  const rx = rightArmX(sk);
  const handY = sk.handY;
  const pLen = 34;
  const angle = -0.15;

  ctx.save();
  ctx.translate(rx, handY - 4);
  ctx.rotate(angle);

  // Barrel
  const bg = ctx.createLinearGradient(-2.5, -pLen, 2.5, 0);
  bg.addColorStop(0, '#0a0a0a');
  bg.addColorStop(0.25, '#2a2a2a');
  bg.addColorStop(0.5, '#444');
  bg.addColorStop(0.75, '#2a2a2a');
  bg.addColorStop(1, '#0a0a0a');
  ctx.fillStyle = bg;
  roundRect(ctx, -2.5, -pLen + 5, 5, pLen, 2);
  ctx.fill();
  outline(ctx, '#111');

  // Gold band
  const gg = ctx.createLinearGradient(-3, -pLen + 6, 3, -pLen + 12);
  gg.addColorStop(0, '#a07800');
  gg.addColorStop(0.5, '#ffd700');
  gg.addColorStop(1, '#a07800');
  ctx.fillStyle = gg;
  ctx.fillRect(-3, -pLen + 6, 6, 6);

  // Clip
  ctx.fillStyle = '#ffd700';
  ctx.fillRect(1.5, -pLen + 8, 2, 20);
  ctx.beginPath();
  ctx.arc(2.5, -pLen + 29, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a07800';
  ctx.lineWidth = 0.8;
  ctx.strokeRect(1.5, -pLen + 8, 2, 20);

  // Nib
  ctx.beginPath();
  ctx.moveTo(-2.5, 5);
  ctx.lineTo(2.5, 5);
  ctx.lineTo(0, 10);
  ctx.closePath();
  const ng = ctx.createLinearGradient(-2.5, 5, 2.5, 10);
  ng.addColorStop(0, '#777');
  ng.addColorStop(0.5, '#ddd');
  ng.addColorStop(1, '#555');
  ctx.fillStyle = ng;
  ctx.fill();
  outline(ctx, '#444');

  // Ink split on nib
  ctx.beginPath();
  ctx.moveTo(0, 5.5);
  ctx.lineTo(0, 9.5);
  ctx.strokeStyle = '#333';
  ctx.lineWidth = 0.6;
  ctx.stroke();

  // Cap
  const capg = ctx.createRadialGradient(-1, -pLen + 4, 0.5, 0, -pLen + 5, 3);
  capg.addColorStop(0, '#ccc');
  capg.addColorStop(1, '#777');
  ctx.beginPath();
  ctx.arc(0, -pLen + 5, 3, 0, Math.PI * 2);
  ctx.fillStyle = capg;
  ctx.fill();
  outline(ctx, '#555');

  ctx.restore();
}

// ---------------------------------------------------------------------------
// Weapon: laptop (open, held in both hands — corporate weapon)
// ---------------------------------------------------------------------------

function drawLaptopWeapon(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette
): void {
  const lw = 60,
    lh = 38;
  const cx = sk.cx;
  const handY = sk.handY;
  const screenAngle = 0.26;

  ctx.save();
  ctx.translate(cx, handY - 4);

  // Keyboard deck
  const dg = ctx.createLinearGradient(-lw / 2, -8, lw / 2, 0);
  dg.addColorStop(0, '#1a1a1a');
  dg.addColorStop(0.3, '#333');
  dg.addColorStop(1, '#111');
  ctx.fillStyle = dg;
  roundRect(ctx, -lw / 2, -8, lw, 10, 3);
  ctx.fill();
  outline(ctx, '#222');

  // Keyboard keys
  ctx.fillStyle = '#444';
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 8; c++) {
      ctx.fillRect(-lw / 2 + 3 + c * 7.2, -7 + r * 2.8, 6, 2);
    }
  }

  // Trackpad
  ctx.fillStyle = '#2a2a2a';
  roundRect(ctx, -10, -4, 20, 5, 1);
  ctx.fill();

  // Screen (tilted back)
  ctx.save();
  ctx.translate(0, -8);
  ctx.rotate(-screenAngle);

  const scg = ctx.createLinearGradient(-lw / 2, -lh, lw / 2, 0);
  scg.addColorStop(0, '#222');
  scg.addColorStop(0.4, '#333');
  scg.addColorStop(1, '#111');
  ctx.fillStyle = scg;
  roundRect(ctx, -lw / 2, -lh, lw, lh, 3);
  ctx.fill();
  outline(ctx, '#1a1a1a');

  // Display bezel
  ctx.fillStyle = '#080808';
  roundRect(ctx, -lw / 2 + 3, -lh + 3, lw - 6, lh - 5, 2);
  ctx.fill();

  // Display content
  const dispX = -lw / 2 + 4,
    dispY = -lh + 4,
    dispW = lw - 8,
    dispH = lh - 8;
  const displ = ctx.createLinearGradient(
    dispX,
    dispY,
    dispX + dispW,
    dispY + dispH
  );
  displ.addColorStop(0, '#0a1a2a');
  displ.addColorStop(1, '#050d14');
  ctx.fillStyle = displ;
  roundRect(ctx, dispX, dispY, dispW, dispH, 1);
  ctx.fill();

  // Screen glow edge
  ctx.save();
  ctx.shadowColor = '#4af';
  ctx.shadowBlur = 7;
  ctx.strokeStyle = 'rgba(68,170,255,0.3)';
  ctx.lineWidth = 1;
  roundRect(ctx, dispX, dispY, dispW, dispH, 1);
  ctx.stroke();
  ctx.restore();

  // Spreadsheet UI
  ctx.fillStyle = 'rgba(34,102,170,0.5)';
  ctx.fillRect(dispX + 1, dispY + 1, dispW - 2, 4);
  ctx.fillStyle = 'rgba(68,170,255,0.22)';
  for (let row = 0; row < 4; row++) {
    ctx.fillRect(dispX + 2, dispY + 7 + row * 4, dispW - 4, 2);
  }

  // Camera dot
  ctx.beginPath();
  ctx.arc(0, -lh + 2, 1.5, 0, Math.PI * 2);
  ctx.fillStyle = '#333';
  ctx.fill();

  ctx.restore(); // end screen tilt
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Weapon: phone (smartphone — corporate weapon)
// ---------------------------------------------------------------------------

function drawPhoneWeapon(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette
): void {
  const rx = rightArmX(sk);
  const pw = 18,
    ph = 34;
  const px = rx - pw / 2;
  const py = sk.handY - ph;

  ctx.save();

  // Case
  const cg = ctx.createLinearGradient(px, py, px + pw, py + ph);
  cg.addColorStop(0, '#1a1a1a');
  cg.addColorStop(0.4, '#2a2a2a');
  cg.addColorStop(1, '#111');
  ctx.fillStyle = cg;
  roundRect(ctx, px, py, pw, ph, 5);
  ctx.fill();
  outline(ctx, '#333');

  // Screen
  const sx = px + 2,
    sy = py + 4,
    sw2 = pw - 4,
    sh2 = ph - 8;
  const scg = ctx.createLinearGradient(sx, sy, sx + sw2, sy + sh2);
  scg.addColorStop(0, '#0d2a3a');
  scg.addColorStop(1, '#050f14');
  ctx.fillStyle = scg;
  roundRect(ctx, sx, sy, sw2, sh2, 3);
  ctx.fill();

  // Screen glow
  ctx.save();
  ctx.shadowColor = '#4af';
  ctx.shadowBlur = 6;
  ctx.strokeStyle = 'rgba(68,170,255,0.28)';
  ctx.lineWidth = 1;
  roundRect(ctx, sx, sy, sw2, sh2, 3);
  ctx.stroke();
  ctx.restore();

  // App icons
  ctx.fillStyle = 'rgba(68,170,255,0.28)';
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 2; col++) {
      roundRect(ctx, sx + 2 + col * 7, sy + 3 + row * 7, 5, 5, 1);
      ctx.fill();
    }
  }

  // Home indicator
  ctx.strokeStyle = '#444';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(px + pw * 0.3, py + ph - 3);
  ctx.lineTo(px + pw * 0.7, py + ph - 3);
  ctx.stroke();

  // Power button
  ctx.fillStyle = '#3a3a3a';
  ctx.fillRect(px + pw, py + sh2 * 0.28, 2.5, 7);
  outline(ctx, '#2a2a2a', 0.8);

  // Camera
  ctx.beginPath();
  ctx.arc(px + pw / 2, py + 2, 1.5, 0, Math.PI * 2);
  ctx.fillStyle = '#333';
  ctx.fill();

  ctx.restore();
}

// ---------------------------------------------------------------------------
// drawWeapons — public export
// ---------------------------------------------------------------------------

// Which arm each single-hand weapon is anchored to (matches rightArmX/leftArmX
// usage in each drawer below) — used to keep the weapon glued to its hand when
// the victory pose raises that arm. 'laptop' is held two-handed and centred,
// so it has no side and stays put.
const WEAPON_SIDE: Partial<Record<Weapon, 'left' | 'right'>> = {
  sword: 'right',
  staff: 'right',
  wand: 'right',
  dagger: 'right',
  axe: 'right',
  bow: 'left',
  shield: 'left',
  tome: 'left',
  pen: 'right',
  phone: 'right',
};

export function drawWeapons(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette,
  cfg: CharConfig,
  armsUp = false
): void {
  if (!cfg.weapons || cfg.weapons.length === 0) return;

  for (const weapon of cfg.weapons) {
    if ((weapon as Weapon) === 'none') continue;
    ctx.save();

    const side = WEAPON_SIDE[weapon as Weapon];
    const withSide = (draw: () => void): void => {
      if (armsUp && side) {
        withArmRaised(ctx, sk, side, draw);
      } else if (side) {
        withArmAtAngle(ctx, sk, side, getStanceArmAngle(cfg.pose), draw);
      } else {
        draw();
      }
    };

    switch (weapon as Weapon) {
      case 'sword':
        withSide(() => drawSword(ctx, sk, pal));
        break;
      case 'staff':
        withSide(() => drawStaff(ctx, sk, pal));
        break;
      case 'wand':
        withSide(() => drawWand(ctx, sk, pal));
        break;
      case 'dagger':
        withSide(() => drawDagger(ctx, sk, pal));
        break;
      case 'axe':
        withSide(() => drawAxe(ctx, sk, pal));
        break;
      case 'bow':
        withSide(() => drawBow(ctx, sk, pal));
        break;
      case 'shield':
        withSide(() => drawShield(ctx, sk, pal));
        break;
      case 'tome':
        withSide(() => drawTome(ctx, sk, pal));
        break;
      case 'pen':
        withSide(() => drawPen(ctx, sk, pal));
        break;
      case 'laptop':
        drawLaptopWeapon(ctx, sk, pal);
        break;
      case 'phone':
        withSide(() => drawPhoneWeapon(ctx, sk, pal));
        break;
    }
    ctx.restore();
  }
}
