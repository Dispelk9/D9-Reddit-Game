import type {
  CharConfig,
  MagicElement,
  HeroRarity,
  AuraColor,
  Skeleton,
} from './types';

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

/** Clamp a value between lo and hi */
function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

/** Linear interpolation */
function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/** Seeded pseudo-random number generator (LCG) so effects are deterministic */
function makePrng(seed: number): () => number {
  let s = seed | 0;
  return (): number => {
    s = (Math.imul(1664525, s) + 1013904223) | 0;
    return (s >>> 0) / 0xffffffff;
  };
}

/** Convert a hex colour string to {r,g,b} */
function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const h = hex.replace('#', '');
  return {
    r: parseInt(h.slice(0, 2), 16),
    g: parseInt(h.slice(2, 4), 16),
    b: parseInt(h.slice(4, 6), 16),
  };
}

/** Build an rgba() string from a hex colour and an alpha [0‥1] */
function rgba(hex: string, alpha: number): string {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r},${g},${b},${clamp(alpha, 0, 1).toFixed(3)})`;
}

// ---------------------------------------------------------------------------
// Aura colour lookup — covers every member of the AuraColor union
// ---------------------------------------------------------------------------

const AURA_HEX: Record<AuraColor, string> = {
  none: '#888888',
  red: '#ff2200',
  orange: '#ff7700',
  yellow: '#ffee00',
  green: '#00cc44',
  blue: '#2244ff',
  indigo: '#4400cc',
  violet: '#aa00ff',
  white: '#ffffff',
  black: '#330033',
  gold: '#ffcc00',
  silver: '#bbccdd',
};

// ---------------------------------------------------------------------------
// drawAura
// ---------------------------------------------------------------------------

/**
 * Draws a subtle ambient glow/aura matching cfg.auraColor.
 * Centred at the character torso (cx, waistY). Inner radius 0, outer 200 px.
 * Very low opacity (0.15–0.30). Must be called BEFORE drawing the character.
 */
export function drawAura(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  cfg: CharConfig
): void {
  if (cfg.auraColor === 'none') return;

  const hex = AURA_HEX[cfg.auraColor];
  const cx = sk.cx;
  const cy = lerp(sk.shoulderY, sk.waistY, 0.5);

  ctx.save();
  ctx.globalCompositeOperation = 'screen';

  const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 200);
  grad.addColorStop(0, rgba(hex, 0.28));
  grad.addColorStop(0.4, rgba(hex, 0.18));
  grad.addColorStop(0.75, rgba(hex, 0.08));
  grad.addColorStop(1, rgba(hex, 0));

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  ctx.restore();
}

// ---------------------------------------------------------------------------
// drawMagicEffect
// ---------------------------------------------------------------------------

/**
 * Called AFTER drawing the character. Overlays element-specific visual effects.
 * element 'none' → no-op.
 */
export function drawMagicEffect(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  cfg: CharConfig
): void {
  const el = cfg.element as MagicElement;
  switch (el) {
    case 'none':
      return;
    case 'lightning':
      drawLightning(ctx, sk);
      break;
    case 'fire':
      drawFire(ctx, sk);
      break;
    case 'ice':
      drawIce(ctx, sk);
      break;
    case 'shadow':
      drawShadow(ctx, sk);
      break;
    case 'holy':
      drawHoly(ctx, sk);
      break;
    case 'nature':
      drawNature(ctx, sk);
      break;
  }
}

// ---------------------------------------------------------------------------
// Lightning
// ---------------------------------------------------------------------------

function drawLightning(ctx: CanvasRenderingContext2D, sk: Skeleton): void {
  const rng = makePrng(42);
  const NUM_BOLTS = 4;

  const originX = sk.cx;
  const originY = lerp(sk.shoulderY, sk.waistY, 0.5);

  // Fixed spread targets around the character
  const targets: [number, number][] = [
    [sk.cx - 110, sk.shoulderY - 40],
    [sk.cx + 110, sk.shoulderY - 40],
    [sk.cx - 90, sk.waistY + 30],
    [sk.cx + 90, sk.waistY + 30],
    [sk.cx, sk.headCy - sk.headH * 0.6 - 40],
  ];

  ctx.save();
  ctx.globalCompositeOperation = 'screen';

  for (let b = 0; b < NUM_BOLTS; b++) {
    const [tx, ty] = targets[b % targets.length];
    const segments = 5 + Math.floor(rng() * 3);

    const points: [number, number][] = [[originX, originY]];
    for (let i = 1; i < segments; i++) {
      const t = i / segments;
      const mx = lerp(originX, tx, t) + (rng() - 0.5) * 28;
      const my = lerp(originY, ty, t) + (rng() - 0.5) * 14;
      points.push([mx, my]);
    }
    points.push([tx, ty]);

    const drawPath = (): void => {
      ctx.beginPath();
      ctx.moveTo(points[0][0], points[0][1]);
      for (let i = 1; i < points.length; i++) {
        ctx.lineTo(points[i][0], points[i][1]);
      }
    };

    // Yellow outer glow
    drawPath();
    ctx.strokeStyle = '#ffff00';
    ctx.lineWidth = 2.5;
    ctx.globalAlpha = 0.5;
    ctx.shadowColor = '#ffff88';
    ctx.shadowBlur = 8;
    ctx.stroke();

    // White core
    drawPath();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.7;
    ctx.shadowBlur = 0;
    ctx.stroke();
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// Fire
// ---------------------------------------------------------------------------

function drawFire(ctx: CanvasRenderingContext2D, sk: Skeleton): void {
  const rng = makePrng(7);

  // Emit from both hands and both feet
  const emitPoints: [number, number][] = [
    [sk.cx - sk.shoulderW * 0.5 - sk.armW, sk.handY],
    [sk.cx + sk.shoulderW * 0.5 + sk.armW, sk.handY],
    [sk.cx - sk.legW * 1.2, sk.groundY],
    [sk.cx + sk.legW * 1.2, sk.groundY],
  ];

  ctx.save();
  ctx.globalCompositeOperation = 'screen';

  for (const [ex, ey] of emitPoints) {
    const FLAMES = 3 + Math.floor(rng() * 2);

    for (let f = 0; f < FLAMES; f++) {
      const spread = (rng() - 0.5) * 22;
      const bx = ex + spread;
      const height = 40 + rng() * 36;
      const flameW = 8 + rng() * 6;

      const cpX1 = bx + (rng() - 0.5) * 18;
      const cpY1 = ey - height * 0.4;
      const cpX2 = bx + (rng() - 0.5) * 12;
      const cpY2 = ey - height * 0.75;
      const tipX = bx + (rng() - 0.5) * 8;
      const tipY = ey - height;

      const grad = ctx.createLinearGradient(bx, ey, tipX, tipY);
      grad.addColorStop(0, rgba('#ff6600', 0.85));
      grad.addColorStop(0.35, rgba('#ff2200', 0.75));
      grad.addColorStop(0.7, rgba('#ff8800', 0.6));
      grad.addColorStop(1, rgba('#ffaa00', 0));

      ctx.beginPath();
      ctx.moveTo(bx - flameW * 0.5, ey);
      ctx.bezierCurveTo(
        cpX1 - flameW * 0.3,
        cpY1,
        cpX2 - flameW * 0.1,
        cpY2,
        tipX,
        tipY
      );
      ctx.bezierCurveTo(
        cpX2 + flameW * 0.1,
        cpY2,
        cpX1 + flameW * 0.3,
        cpY1,
        bx + flameW * 0.5,
        ey
      );
      ctx.closePath();

      ctx.fillStyle = grad;
      ctx.shadowColor = '#ff4400';
      ctx.shadowBlur = 12;
      ctx.fill();
    }
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// Ice
// ---------------------------------------------------------------------------

function drawIce(ctx: CanvasRenderingContext2D, sk: Skeleton): void {
  const rng = makePrng(13);
  const cx = sk.cx;
  const midY = lerp(sk.headCy, sk.groundY, 0.5);
  const spreadX = sk.shoulderW * 0.5 + 40;

  const crystalPositions: [number, number][] = [
    [cx - spreadX - 20, sk.shoulderY - 20],
    [cx + spreadX + 20, sk.shoulderY - 20],
    [cx - spreadX - 10, sk.waistY],
    [cx + spreadX + 10, sk.waistY],
    [cx - spreadX + 10, midY + 30],
    [cx + spreadX - 10, midY + 30],
    [cx, sk.headCy - sk.headH * 0.5 - 40],
  ];

  ctx.save();
  ctx.globalCompositeOperation = 'screen';

  for (const [px, py] of crystalPositions) {
    const size = 10 + rng() * 12;
    drawHexCrystal(ctx, px, py, size, rng);
  }

  ctx.restore();
}

function drawHexCrystal(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  rng: () => number
): void {
  const rotation = rng() * Math.PI;
  const SIDES = 6;

  // Outer hexagon fill
  ctx.beginPath();
  for (let i = 0; i < SIDES; i++) {
    const angle = rotation + (i * Math.PI * 2) / SIDES;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();

  const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
  grad.addColorStop(0, rgba('#ddf8ff', 0.7));
  grad.addColorStop(0.5, rgba('#88eeff', 0.55));
  grad.addColorStop(1, rgba('#aaddff', 0.2));
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.strokeStyle = rgba('#ccf4ff', 0.8);
  ctx.lineWidth = 0.8;
  ctx.stroke();

  // Inner spoke lines
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 0.5;
  for (let i = 0; i < SIDES; i++) {
    const angle = rotation + (i * Math.PI * 2) / SIDES;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(angle) * r * 0.9, cy + Math.sin(angle) * r * 0.9);
    ctx.stroke();
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Shadow
// ---------------------------------------------------------------------------

function drawShadow(ctx: CanvasRenderingContext2D, sk: Skeleton): void {
  const rng = makePrng(99);

  // Dark vignette
  ctx.save();
  ctx.globalCompositeOperation = 'multiply';
  const vgrad = ctx.createRadialGradient(
    sk.cx,
    sk.waistY,
    60,
    sk.cx,
    sk.waistY,
    230
  );
  vgrad.addColorStop(0, rgba('#220033', 0));
  vgrad.addColorStop(0.6, rgba('#220033', 0.12));
  vgrad.addColorStop(1, rgba('#110022', 0));
  ctx.fillStyle = vgrad;
  ctx.fillRect(0, 0, 512, 512);
  ctx.restore();

  // Dark wisps
  ctx.save();
  ctx.globalCompositeOperation = 'screen';

  const WISPS = 6;
  for (let w = 0; w < WISPS; w++) {
    const wx = sk.cx + (rng() - 0.5) * sk.hipW * 1.4;
    const baseY = sk.groundY + 4;
    const height = 60 + rng() * 70;
    const wispW = 8 + rng() * 12;

    const cp1x = wx + (rng() - 0.5) * 20;
    const cp1y = baseY - height * 0.35;
    const cp2x = wx + (rng() - 0.5) * 28;
    const cp2y = baseY - height * 0.7;
    const tipX = wx + (rng() - 0.5) * 16;
    const tipY = baseY - height;

    const grad = ctx.createLinearGradient(wx, baseY, tipX, tipY);
    grad.addColorStop(0, rgba('#440055', 0.55));
    grad.addColorStop(0.5, rgba('#330044', 0.3));
    grad.addColorStop(1, rgba('#220033', 0));

    ctx.beginPath();
    ctx.moveTo(wx - wispW * 0.4, baseY);
    ctx.bezierCurveTo(
      cp1x - wispW * 0.2,
      cp1y,
      cp2x - wispW * 0.1,
      cp2y,
      tipX,
      tipY
    );
    ctx.bezierCurveTo(
      cp2x + wispW * 0.1,
      cp2y,
      cp1x + wispW * 0.2,
      cp1y,
      wx + wispW * 0.4,
      baseY
    );
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();
  }

  // Ground shadow pool
  const footGrad = ctx.createRadialGradient(
    sk.cx,
    sk.groundY,
    0,
    sk.cx,
    sk.groundY,
    60
  );
  footGrad.addColorStop(0, rgba('#440055', 0.4));
  footGrad.addColorStop(0.5, rgba('#220033', 0.2));
  footGrad.addColorStop(1, rgba('#110022', 0));
  ctx.fillStyle = footGrad;
  ctx.beginPath();
  ctx.ellipse(sk.cx, sk.groundY, 60, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

// ---------------------------------------------------------------------------
// Holy
// ---------------------------------------------------------------------------

function drawHoly(ctx: CanvasRenderingContext2D, sk: Skeleton): void {
  const haloX = sk.cx;
  const haloY = sk.headCy - sk.headH * 0.55 - 16;
  const haloRX = sk.headW * 0.52;
  const haloRY = haloRX * 0.28;

  ctx.save();
  ctx.globalCompositeOperation = 'screen';

  // Elliptical halo stroke
  ctx.beginPath();
  ctx.ellipse(haloX, haloY, haloRX + 8, haloRY + 5, 0, 0, Math.PI * 2);
  ctx.strokeStyle = rgba('#ffdd44', 0.9);
  ctx.lineWidth = 5;
  ctx.shadowColor = '#ffee88';
  ctx.shadowBlur = 18;
  ctx.stroke();

  // Bright inner ring
  ctx.beginPath();
  ctx.ellipse(haloX, haloY, haloRX + 2, haloRY + 1, 0, 0, Math.PI * 2);
  ctx.strokeStyle = rgba('#ffffff', 0.7);
  ctx.lineWidth = 2;
  ctx.shadowBlur = 6;
  ctx.stroke();

  // Radiating light rays
  const RAY_COUNT = 12;
  for (let i = 0; i < RAY_COUNT; i++) {
    const angle = (i / RAY_COUNT) * Math.PI * 2 - Math.PI * 0.5;
    const startR = haloRX * 1.1;
    const endR = startR + 30 + (i % 3) * 12;

    const sx = haloX + Math.cos(angle) * startR;
    const sy = haloY + Math.sin(angle) * haloRY;
    const ex = haloX + Math.cos(angle) * endR;
    const ey = haloY + Math.sin(angle) * (haloRY / haloRX) * endR;

    const rayGrad = ctx.createLinearGradient(sx, sy, ex, ey);
    rayGrad.addColorStop(0, rgba('#ffdd44', 0.65));
    rayGrad.addColorStop(1, rgba('#ffdd44', 0));

    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(ex, ey);
    ctx.strokeStyle = rayGrad;
    ctx.lineWidth = i % 2 === 0 ? 2 : 1;
    ctx.shadowColor = '#ffee88';
    ctx.shadowBlur = 6;
    ctx.stroke();
  }

  // Gentle golden body glow
  const bodyGlow = ctx.createRadialGradient(
    sk.cx,
    sk.waistY,
    0,
    sk.cx,
    sk.waistY,
    190
  );
  bodyGlow.addColorStop(0, rgba('#ffee88', 0.12));
  bodyGlow.addColorStop(0.5, rgba('#ffdd44', 0.07));
  bodyGlow.addColorStop(1, rgba('#ffcc00', 0));
  ctx.fillStyle = bodyGlow;
  ctx.shadowBlur = 0;
  ctx.fillRect(0, 0, 512, 512);

  ctx.restore();
}

// ---------------------------------------------------------------------------
// Nature
// ---------------------------------------------------------------------------

function drawNature(ctx: CanvasRenderingContext2D, sk: Skeleton): void {
  const rng = makePrng(55);

  ctx.save();
  ctx.globalCompositeOperation = 'screen';

  drawVineSpiral(ctx, sk, rng, -1);
  drawVineSpiral(ctx, sk, rng, +1);

  // Floating leaf particles
  const LEAVES = 12;
  for (let i = 0; i < LEAVES; i++) {
    const lx = sk.cx + (rng() - 0.5) * (sk.shoulderW + 80);
    const ly = sk.headCy + rng() * (sk.groundY - sk.headCy + 20) - 10;
    const ls = 5 + rng() * 8;
    const angle = rng() * Math.PI * 2;
    drawLeaf(ctx, lx, ly, ls, angle, rng);
  }

  ctx.restore();
}

function drawVineSpiral(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  rng: () => number,
  side: -1 | 1
): void {
  const baseX = sk.cx + side * (sk.shoulderW * 0.5 + 20);
  const baseY = sk.groundY;
  const topY = sk.headCy - sk.headH * 0.3;
  const height = baseY - topY;
  const SEGMENTS = 10;

  const points: [number, number][] = [];
  for (let i = 0; i <= SEGMENTS; i++) {
    const t = i / SEGMENTS;
    const y = baseY - height * t;
    const wave = Math.sin(t * Math.PI * 3 + side * 0.5) * (12 + t * 18);
    const x = baseX + side * wave + (rng() - 0.5) * 6;
    points.push([x, y]);
  }

  // Stem
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) {
    const [px, py] = points[i - 1];
    const [cx2, cy2] = points[i];
    const cpx = (px + cx2) * 0.5 + (rng() - 0.5) * 8;
    const cpy = (py + cy2) * 0.5;
    ctx.quadraticCurveTo(cpx, cpy, cx2, cy2);
  }
  ctx.strokeStyle = '#228822';
  ctx.lineWidth = 2;
  ctx.globalAlpha = 0.7;
  ctx.shadowColor = '#44bb44';
  ctx.shadowBlur = 6;
  ctx.stroke();

  // Leaf sprouts along vine
  for (let i = 1; i < points.length - 1; i += 2) {
    const [lx, ly] = points[i];
    const angle = (rng() - 0.5) * Math.PI * 0.8 + (side > 0 ? 0.3 : -0.3);
    drawLeaf(ctx, lx, ly, 7 + rng() * 6, angle, rng);
  }
}

function drawLeaf(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  angle: number,
  rng: () => number
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);

  const colours = ['#44bb44', '#228822', '#88ff44'];
  const col = colours[Math.floor(rng() * colours.length)];

  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-size * 0.5, -size * 0.4, -size * 0.3, -size, 0, -size);
  ctx.bezierCurveTo(size * 0.3, -size, size * 0.5, -size * 0.4, 0, 0);
  ctx.closePath();

  ctx.fillStyle = rgba(col, 0.65);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -size * 0.9);
  ctx.strokeStyle = rgba('#228822', 0.5);
  ctx.lineWidth = 0.6;
  ctx.stroke();

  ctx.restore();
}

// ---------------------------------------------------------------------------
// drawRarityShine
// ---------------------------------------------------------------------------

/**
 * Draws a rarity-appropriate shine effect over the character.
 *
 * common / uncommon : no effect
 * rare              : subtle blue shimmer line across the suit
 * epic              : purple glow outline around character silhouette
 * legendary / mythic: gold animated-style shine — multiple arcs + starbursts (static)
 */
export function drawRarityShine(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  cfg: CharConfig
): void {
  // Shadow-element characters (security roles) skip rarity shine entirely —
  // the glow outline reads as a stray coloured square against their dark vignette.
  if (cfg.element === 'shadow') return;

  switch (cfg.rarity as HeroRarity) {
    case 'common':
    case 'uncommon':
      return;
    case 'rare':
      drawRareShimmer(ctx, sk);
      break;
    case 'epic':
      drawEpicOutline(ctx, sk);
      break;
    case 'legendary':
    case 'mythic':
      drawLegendaryShine(ctx, sk);
      break;
  }
}

// -- rare --------------------------------------------------------------------

function drawRareShimmer(ctx: CanvasRenderingContext2D, sk: Skeleton): void {
  ctx.save();
  ctx.globalCompositeOperation = 'screen';

  const suitTop = sk.shoulderY;
  const suitBot = sk.hipY;
  const suitLeft = sk.cx - sk.shoulderW * 0.5 - sk.armW;
  const suitRight = sk.cx + sk.shoulderW * 0.5 + sk.armW;
  const suitW = suitRight - suitLeft;
  const suitH = suitBot - suitTop;

  // Diagonal shimmer sweep (upper-left to lower-right)
  const shX1 = suitLeft + suitW * 0.2;
  const shY1 = suitTop;
  const shX2 = suitLeft + suitW * 0.8;
  const shY2 = suitBot;

  const shimmer = ctx.createLinearGradient(shX1, shY1, shX2, shY2);
  shimmer.addColorStop(0, rgba('#4488ff', 0));
  shimmer.addColorStop(0.35, rgba('#aaccff', 0));
  shimmer.addColorStop(0.48, rgba('#aaccff', 0.45));
  shimmer.addColorStop(0.5, rgba('#ffffff', 0.6));
  shimmer.addColorStop(0.52, rgba('#aaccff', 0.45));
  shimmer.addColorStop(0.65, rgba('#4488ff', 0));
  shimmer.addColorStop(1, rgba('#4488ff', 0));

  ctx.save();
  ctx.beginPath();
  ctx.rect(suitLeft, suitTop, suitW, suitH);
  ctx.clip();
  ctx.fillStyle = shimmer;
  ctx.fillRect(suitLeft, suitTop, suitW, suitH);
  ctx.restore();

  ctx.restore();
}

// -- epic --------------------------------------------------------------------

function drawEpicOutline(ctx: CanvasRenderingContext2D, sk: Skeleton): void {
  ctx.save();
  ctx.globalCompositeOperation = 'screen';

  const bodyLeft = sk.cx - sk.shoulderW * 0.5 - sk.armW - 4;
  const bodyRight = sk.cx + sk.shoulderW * 0.5 + sk.armW + 4;
  const bodyTop = sk.shoulderY - 6;
  const bodyBot = sk.groundY + 4;
  const radius = 12;

  const roundedRect = (): void => {
    ctx.beginPath();
    ctx.moveTo(bodyLeft + radius, bodyTop);
    ctx.lineTo(bodyRight - radius, bodyTop);
    ctx.quadraticCurveTo(bodyRight, bodyTop, bodyRight, bodyTop + radius);
    ctx.lineTo(bodyRight, bodyBot - radius);
    ctx.quadraticCurveTo(bodyRight, bodyBot, bodyRight - radius, bodyBot);
    ctx.lineTo(bodyLeft + radius, bodyBot);
    ctx.quadraticCurveTo(bodyLeft, bodyBot, bodyLeft, bodyBot - radius);
    ctx.lineTo(bodyLeft, bodyTop + radius);
    ctx.quadraticCurveTo(bodyLeft, bodyTop, bodyLeft + radius, bodyTop);
    ctx.closePath();
  };

  // Outer purple glow
  ctx.shadowColor = '#cc44ff';
  ctx.shadowBlur = 20;
  ctx.strokeStyle = rgba('#bb33ff', 0.8);
  ctx.lineWidth = 3;
  roundedRect();
  ctx.stroke();

  // Head circle
  ctx.beginPath();
  ctx.arc(sk.cx, sk.headCy, sk.headW * 0.56, 0, Math.PI * 2);
  ctx.stroke();

  // Secondary softer pass
  ctx.shadowBlur = 35;
  ctx.strokeStyle = rgba('#9900cc', 0.35);
  ctx.lineWidth = 6;
  roundedRect();
  ctx.stroke();

  ctx.restore();
}

// -- legendary / mythic -------------------------------------------------------

function drawLegendaryShine(ctx: CanvasRenderingContext2D, sk: Skeleton): void {
  ctx.save();
  ctx.globalCompositeOperation = 'screen';

  // 1. Warm gold body glow
  const bodyGlow = ctx.createRadialGradient(
    sk.cx,
    sk.waistY,
    20,
    sk.cx,
    sk.waistY,
    220
  );
  bodyGlow.addColorStop(0, rgba('#ffcc00', 0.2));
  bodyGlow.addColorStop(0.45, rgba('#ffaa00', 0.12));
  bodyGlow.addColorStop(0.8, rgba('#ff8800', 0.05));
  bodyGlow.addColorStop(1, rgba('#ff8800', 0));
  ctx.fillStyle = bodyGlow;
  ctx.fillRect(0, 0, 512, 512);

  // 2. Main starburst at chest
  drawStarburst(
    ctx,
    sk.cx,
    lerp(sk.shoulderY, sk.waistY, 0.35),
    45,
    14,
    '#ffcc00',
    '#ffee88'
  );

  // 3. Small starburst near head
  drawStarburst(
    ctx,
    sk.cx + sk.headW * 0.4,
    sk.headCy - sk.headH * 0.3,
    22,
    8,
    '#ffdd44',
    '#ffffff'
  );

  // 4. Sweeping arcs
  const arcCX = sk.cx;
  const arcCY = lerp(sk.headCy, sk.groundY, 0.45);
  const arcR = 130;

  const arcSpans: [number, number][] = [
    [-0.55 * Math.PI, -0.25 * Math.PI],
    [0.05 * Math.PI, 0.28 * Math.PI],
    [-0.15 * Math.PI, 0.05 * Math.PI],
  ];

  for (const [startA, endA] of arcSpans) {
    ctx.beginPath();
    ctx.arc(arcCX, arcCY, arcR, startA, endA);
    ctx.strokeStyle = rgba('#ffcc00', 0.55);
    ctx.lineWidth = 4;
    ctx.shadowColor = '#ffee44';
    ctx.shadowBlur = 14;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(arcCX, arcCY, arcR - 5, startA, endA);
    ctx.strokeStyle = rgba('#ffffff', 0.35);
    ctx.lineWidth = 1.5;
    ctx.shadowBlur = 6;
    ctx.stroke();
  }

  // 5. Corner sparkle dots
  const sparklePts: [number, number][] = [
    [sk.cx - 70, sk.shoulderY - 30],
    [sk.cx + 65, sk.shoulderY - 45],
    [sk.cx - 55, sk.waistY + 10],
    [sk.cx + 80, sk.waistY - 15],
  ];
  for (const [px, py] of sparklePts) {
    drawSparkle(ctx, px, py, 8);
  }

  ctx.restore();
}

/** Draw a starburst: `spokes` radial lines, alternating long/short */
function drawStarburst(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  spokes: number,
  innerCol: string,
  outerCol: string
): void {
  for (let i = 0; i < spokes; i++) {
    const angle = (i / spokes) * Math.PI * 2;
    const lineLen = i % 2 === 0 ? radius : radius * 0.55;
    const ex = cx + Math.cos(angle) * lineLen;
    const ey = cy + Math.sin(angle) * lineLen;

    const grad = ctx.createLinearGradient(cx, cy, ex, ey);
    grad.addColorStop(0, rgba(innerCol, 0.8));
    grad.addColorStop(1, rgba(outerCol, 0));

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(ex, ey);
    ctx.strokeStyle = grad;
    ctx.lineWidth = i % 2 === 0 ? 2 : 1;
    ctx.shadowColor = outerCol;
    ctx.shadowBlur = 8;
    ctx.stroke();
  }
}

/** Draw a 4-point sparkle cross */
function drawSparkle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number
): void {
  ctx.save();
  ctx.globalAlpha = 0.75;
  ctx.strokeStyle = '#ffee88';
  ctx.lineWidth = 1;
  ctx.shadowColor = '#ffcc00';
  ctx.shadowBlur = 10;

  for (let i = 0; i < 4; i++) {
    const angle = (i / 4) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r);
    ctx.stroke();
  }

  ctx.restore();
}
