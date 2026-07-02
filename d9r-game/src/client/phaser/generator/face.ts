/**
 * face.ts — Draw face features for the corporate-fantasy RPG character generator.
 *
 * Draw order within a full character render:
 *   background glow → legs → torso/arms-back → torso-front → head →
 *   hair-back → face (this module) → ears/horns → hair-front →
 *   accessories → magic aura
 *
 * Coordinate system: Canvas 512×512.
 * Character 440 px tall, centered at x=256, top at y=36.
 */

import { CharConfig, CharPalette, Skeleton } from './types';

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

/** Clamp a number to [min, max]. */
function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

/** Convert a hex color string to { r, g, b } components (0–255). */
function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const h = hex.replace('#', '');
  const full = h.length === 3
    ? h.split('').map(c => c + c).join('')
    : h;
  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  };
}

/** Build a rgba() string from a hex color + alpha. */
function hexA(hex: string, a: number): string {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r},${g},${b},${clamp(a, 0, 1)})`;
}

/** Derived face geometry computed from the skeleton. */
interface FaceGeo {
  cx: number;
  cy: number;
  hw: number;   // half head width
  hh: number;   // half head height
  eyeY: number;
  eyeSpan: number;   // x offset from cx to each eye center
  browY: number;
  noseX: number;
  noseY: number;
  mouthX: number;
  mouthY: number;
  /** Eye size derived from head dimensions. */
  eyeRx: number;
  eyeRy: number;
}

function buildFaceGeo(sk: Skeleton): FaceGeo {
  const cx = sk.cx;
  const cy = sk.headCy;
  const hw = sk.headW / 2;
  const hh = sk.headH / 2;
  const eyeY   = cy - sk.headH * 0.08;
  const eyeSpan = sk.headW * 0.22;
  const browY  = eyeY - sk.headH * 0.12;
  const noseX  = cx;
  const noseY  = cy + sk.headH * 0.08;
  const mouthX = cx;
  const mouthY = cy + sk.headH * 0.22;
  const eyeRx  = sk.headW * 0.085;
  const eyeRy  = sk.headH * 0.060;
  return { cx, cy, hw, hh, eyeY, eyeSpan, browY, noseX, noseY, mouthX, mouthY, eyeRx, eyeRy };
}

// ---------------------------------------------------------------------------
// Eyes — 10 styles
// ---------------------------------------------------------------------------

/** Draw a single eye at (ex, ey) with the given half-axes. */
function drawSingleAlmondEye(
  ctx: CanvasRenderingContext2D,
  ex: number, ey: number,
  rx: number, ry: number,
  pal: CharPalette,
  flip = false,
): void {
  const sign = flip ? -1 : 1;
  ctx.save();

  // Whites
  ctx.beginPath();
  ctx.ellipse(ex, ey, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#FAFAFA';
  ctx.fill();

  // Iris
  const irisFrac = 0.58;
  ctx.beginPath();
  ctx.ellipse(ex, ey, rx * irisFrac, ry * 0.90, 0, 0, Math.PI * 2);
  ctx.fillStyle = pal.eye;
  ctx.fill();

  // Pupil
  ctx.beginPath();
  ctx.ellipse(ex, ey, rx * 0.28, ry * 0.55, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#0D0D0D';
  ctx.fill();

  // Highlight
  ctx.beginPath();
  ctx.ellipse(ex - rx * 0.15 * sign, ey - ry * 0.25, rx * 0.10, ry * 0.12, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fill();

  // Eyelid outline
  ctx.beginPath();
  ctx.ellipse(ex, ey, rx, ry, 0, 0, Math.PI * 2);
  ctx.strokeStyle = pal.outline;
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.restore();
}

export function drawEyes(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette,
  cfg: CharConfig,
): void {
  const g = buildFaceGeo(sk);
  const style = cfg.eyeStyle % 10;

  // Left and right eye centers
  const lx = g.cx - g.eyeSpan;
  const rx = g.cx + g.eyeSpan;
  const ey = g.eyeY;
  const erx = g.eyeRx;
  const ery = g.eyeRy;

  ctx.save();

  switch (style) {
    // 0: Simple almond
    case 0: {
      for (const [ex, flip] of [[lx, false], [rx, true]] as [number, boolean][]) {
        drawSingleAlmondEye(ctx, ex, ey, erx, ery, pal, flip);
      }
      break;
    }

    // 1: Large anime — oversized, heavy iris, bright highlight
    case 1: {
      const aRx = erx * 1.35;
      const aRy = ery * 1.55;
      for (const [ex, flip] of [[lx, false], [rx, true]] as [number, boolean][]) {
        const sign = flip ? -1 : 1;
        ctx.beginPath();
        ctx.ellipse(ex, ey, aRx, aRy, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#FAFAFA';
        ctx.fill();
        ctx.strokeStyle = pal.outline;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Large iris
        ctx.beginPath();
        ctx.ellipse(ex, ey, aRx * 0.72, aRy * 0.88, 0, 0, Math.PI * 2);
        ctx.fillStyle = pal.eye;
        ctx.fill();

        // Shine gradient
        const grad = ctx.createRadialGradient(
          ex - aRx * 0.2 * sign, ey - aRy * 0.3,
          aRx * 0.04,
          ex, ey,
          aRx * 0.72,
        );
        grad.addColorStop(0, 'rgba(255,255,255,0.50)');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.beginPath();
        ctx.ellipse(ex, ey, aRx * 0.72, aRy * 0.88, 0, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();

        // Pupil
        ctx.beginPath();
        ctx.ellipse(ex, ey, aRx * 0.30, aRy * 0.50, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#0D0D0D';
        ctx.fill();

        // Big highlight spot
        ctx.beginPath();
        ctx.ellipse(ex - aRx * 0.22 * sign, ey - aRy * 0.28, aRx * 0.14, aRy * 0.16, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.90)';
        ctx.fill();

        // Second small highlight
        ctx.beginPath();
        ctx.ellipse(ex + aRx * 0.22 * sign, ey + aRy * 0.22, aRx * 0.06, aRy * 0.07, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        ctx.fill();
      }
      break;
    }

    // 2: Narrow intense — horizontally elongated, thin
    case 2: {
      const nRx = erx * 1.25;
      const nRy = ery * 0.45;
      for (const [ex, flip] of [[lx, false], [rx, true]] as [number, boolean][]) {
        const sign = flip ? -1 : 1;
        ctx.beginPath();
        ctx.ellipse(ex, ey, nRx, nRy, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#FAFAFA';
        ctx.fill();
        ctx.strokeStyle = pal.outline;
        ctx.lineWidth = 1.0;
        ctx.stroke();

        ctx.beginPath();
        ctx.ellipse(ex, ey, nRx * 0.55, nRy * 0.85, 0, 0, Math.PI * 2);
        ctx.fillStyle = pal.eye;
        ctx.fill();

        ctx.beginPath();
        ctx.ellipse(ex, ey, nRx * 0.22, nRy * 0.80, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#0D0D0D';
        ctx.fill();

        ctx.beginPath();
        ctx.ellipse(ex - nRx * 0.12 * sign, ey - nRy * 0.25, nRx * 0.08, nRy * 0.18, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.80)';
        ctx.fill();

        // Upper lid heavy line
        ctx.beginPath();
        ctx.moveTo(ex - nRx, ey);
        ctx.bezierCurveTo(ex - nRx * 0.5, ey - nRy * 1.5, ex + nRx * 0.5, ey - nRy * 1.5, ex + nRx, ey);
        ctx.strokeStyle = pal.outline;
        ctx.lineWidth = 1.8;
        ctx.stroke();
      }
      break;
    }

    // 3: Wide round — almost circular, wide-eyed
    case 3: {
      const wRx = erx * 1.10;
      const wRy = ery * 1.20;
      for (const [ex, flip] of [[lx, false], [rx, true]] as [number, boolean][]) {
        const sign = flip ? -1 : 1;
        ctx.beginPath();
        ctx.ellipse(ex, ey, wRx, wRy, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#FAFAFA';
        ctx.fill();
        ctx.strokeStyle = pal.outline;
        ctx.lineWidth = 1.2;
        ctx.stroke();

        ctx.beginPath();
        ctx.ellipse(ex, ey, wRx * 0.65, wRy * 0.82, 0, 0, Math.PI * 2);
        ctx.fillStyle = pal.eye;
        ctx.fill();

        ctx.beginPath();
        ctx.ellipse(ex, ey, wRx * 0.30, wRy * 0.40, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#0D0D0D';
        ctx.fill();

        ctx.beginPath();
        ctx.ellipse(ex - wRx * 0.18 * sign, ey - wRy * 0.28, wRx * 0.12, wRy * 0.14, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.88)';
        ctx.fill();
      }
      break;
    }

    // 4: Half-lid sleepy — upper lid droops halfway down iris
    case 4: {
      for (const [ex, flip] of [[lx, false], [rx, true]] as [number, boolean][]) {
        const sign = flip ? -1 : 1;
        // Whites
        ctx.beginPath();
        ctx.ellipse(ex, ey, erx, ery, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#FAFAFA';
        ctx.fill();

        // Iris
        ctx.beginPath();
        ctx.ellipse(ex, ey, erx * 0.60, ery * 0.88, 0, 0, Math.PI * 2);
        ctx.fillStyle = pal.eye;
        ctx.fill();

        // Pupil
        ctx.beginPath();
        ctx.ellipse(ex, ey, erx * 0.27, ery * 0.52, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#0D0D0D';
        ctx.fill();

        // Highlight
        ctx.beginPath();
        ctx.ellipse(ex - erx * 0.15 * sign, ey - ery * 0.22, erx * 0.10, ery * 0.12, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.fill();

        // Drooping upper-lid overlay (skin-colored half-cover)
        ctx.beginPath();
        ctx.rect(ex - erx * 1.1, ey - ery * 1.6, erx * 2.2, ery * 1.2);
        ctx.save();
        ctx.clip();
        ctx.beginPath();
        ctx.ellipse(ex, ey, erx * 1.05, ery * 1.05, 0, 0, Math.PI * 2);
        ctx.fillStyle = hexA(pal.skin, 0.88);
        ctx.fill();
        ctx.restore();

        // Eyelid outline
        ctx.beginPath();
        ctx.moveTo(ex - erx, ey);
        ctx.bezierCurveTo(ex - erx * 0.5, ey - ery * 0.65, ex + erx * 0.5, ey - ery * 0.65, ex + erx, ey);
        ctx.strokeStyle = pal.outline;
        ctx.lineWidth = 1.4;
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(ex - erx, ey);
        ctx.bezierCurveTo(ex - erx * 0.5, ey + ery, ex + erx * 0.5, ey + ery, ex + erx, ey);
        ctx.strokeStyle = pal.outline;
        ctx.lineWidth = 1.0;
        ctx.stroke();
      }
      break;
    }

    // 5: Upturned — outer corners lifted
    case 5: {
      for (const [ex, flip] of [[lx, false], [rx, true]] as [number, boolean][]) {
        const sign = flip ? -1 : 1;
        // Define upturned shape via path
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(ex - erx, ey + ery * 0.1);
        ctx.bezierCurveTo(
          ex - erx * 0.3, ey - ery * 1.1,
          ex + erx * 0.3, ey - ery * 1.1,
          ex + erx, ey - ery * 0.4,
        );
        ctx.bezierCurveTo(
          ex + erx * 0.4, ey + ery * 0.5,
          ex - erx * 0.4, ey + ery * 0.7,
          ex - erx, ey + ery * 0.1,
        );
        ctx.fillStyle = '#FAFAFA';
        ctx.fill();
        ctx.clip();

        // Iris
        ctx.beginPath();
        ctx.ellipse(ex, ey, erx * 0.58, ery * 0.88, 0, 0, Math.PI * 2);
        ctx.fillStyle = pal.eye;
        ctx.fill();

        // Pupil
        ctx.beginPath();
        ctx.ellipse(ex, ey, erx * 0.26, ery * 0.52, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#0D0D0D';
        ctx.fill();

        ctx.restore();

        // Outline
        ctx.beginPath();
        ctx.moveTo(ex - erx, ey + ery * 0.1);
        ctx.bezierCurveTo(
          ex - erx * 0.3, ey - ery * 1.1,
          ex + erx * 0.3, ey - ery * 1.1,
          ex + erx, ey - ery * 0.4,
        );
        ctx.bezierCurveTo(
          ex + erx * 0.4, ey + ery * 0.5,
          ex - erx * 0.4, ey + ery * 0.7,
          ex - erx, ey + ery * 0.1,
        );
        ctx.strokeStyle = pal.outline;
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Highlight
        ctx.beginPath();
        ctx.ellipse(ex - erx * 0.15 * sign, ey - ery * 0.22, erx * 0.10, ery * 0.12, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.fill();
      }
      break;
    }

    // 6: Downturned — outer corners droop
    case 6: {
      for (const [ex, flip] of [[lx, false], [rx, true]] as [number, boolean][]) {
        const sign = flip ? -1 : 1;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(ex - erx, ey - ery * 0.1);
        ctx.bezierCurveTo(
          ex - erx * 0.3, ey - ery * 1.0,
          ex + erx * 0.3, ey - ery * 1.0,
          ex + erx, ey + ery * 0.3,
        );
        ctx.bezierCurveTo(
          ex + erx * 0.4, ey + ery * 0.9,
          ex - erx * 0.4, ey + ery * 0.7,
          ex - erx, ey - ery * 0.1,
        );
        ctx.fillStyle = '#FAFAFA';
        ctx.fill();
        ctx.clip();

        ctx.beginPath();
        ctx.ellipse(ex, ey, erx * 0.58, ery * 0.88, 0, 0, Math.PI * 2);
        ctx.fillStyle = pal.eye;
        ctx.fill();

        ctx.beginPath();
        ctx.ellipse(ex, ey, erx * 0.26, ery * 0.52, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#0D0D0D';
        ctx.fill();

        ctx.restore();

        ctx.beginPath();
        ctx.moveTo(ex - erx, ey - ery * 0.1);
        ctx.bezierCurveTo(
          ex - erx * 0.3, ey - ery * 1.0,
          ex + erx * 0.3, ey - ery * 1.0,
          ex + erx, ey + ery * 0.3,
        );
        ctx.bezierCurveTo(
          ex + erx * 0.4, ey + ery * 0.9,
          ex - erx * 0.4, ey + ery * 0.7,
          ex - erx, ey - ery * 0.1,
        );
        ctx.strokeStyle = pal.outline;
        ctx.lineWidth = 1.2;
        ctx.stroke();

        ctx.beginPath();
        ctx.ellipse(ex - erx * 0.15 * sign, ey - ery * 0.22, erx * 0.10, ery * 0.12, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.fill();
      }
      break;
    }

    // 7: Deep-set — shadow band above each eye
    case 7: {
      for (const [ex, flip] of [[lx, false], [rx, true]] as [number, boolean][]) {
        const sign = flip ? -1 : 1;
        drawSingleAlmondEye(ctx, ex, ey, erx, ery, pal, flip as boolean);

        // Dark shadow above eye
        const shadowGrad = ctx.createLinearGradient(ex, ey - ery * 1.8, ex, ey - ery * 0.4);
        shadowGrad.addColorStop(0, hexA(pal.skinDark, 0.55));
        shadowGrad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.beginPath();
        ctx.ellipse(ex, ey - ery * 0.7, erx * 1.2, ery * 1.1, 0, 0, Math.PI * 2);
        ctx.fillStyle = shadowGrad;
        ctx.fill();
      }
      break;
    }

    // 8: Glowing — radial glow halo in eye color
    case 8: {
      for (const [ex, flip] of [[lx, false], [rx, true]] as [number, boolean][]) {
        const sign = flip ? -1 : 1;
        // Outer glow halo
        const glowGrad = ctx.createRadialGradient(ex, ey, erx * 0.3, ex, ey, erx * 1.9);
        glowGrad.addColorStop(0, hexA(pal.eye, 0.55));
        glowGrad.addColorStop(0.5, hexA(pal.eye, 0.18));
        glowGrad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.beginPath();
        ctx.ellipse(ex, ey, erx * 1.9, ery * 2.0, 0, 0, Math.PI * 2);
        ctx.fillStyle = glowGrad;
        ctx.fill();

        // Whites
        ctx.beginPath();
        ctx.ellipse(ex, ey, erx, ery, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#FAFAFA';
        ctx.fill();
        ctx.strokeStyle = pal.outline;
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Glowing iris
        ctx.beginPath();
        ctx.ellipse(ex, ey, erx * 0.60, ery * 0.88, 0, 0, Math.PI * 2);
        ctx.fillStyle = pal.eye;
        ctx.fill();

        // Inner glow on iris
        const irisGlow = ctx.createRadialGradient(ex, ey, 0, ex, ey, erx * 0.60);
        irisGlow.addColorStop(0, 'rgba(255,255,255,0.55)');
        irisGlow.addColorStop(1, hexA(pal.eye, 0.0));
        ctx.beginPath();
        ctx.ellipse(ex, ey, erx * 0.60, ery * 0.88, 0, 0, Math.PI * 2);
        ctx.fillStyle = irisGlow;
        ctx.fill();

        // Pupil
        ctx.beginPath();
        ctx.ellipse(ex, ey, erx * 0.22, ery * 0.40, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#0D0D0D';
        ctx.fill();

        // Bright specular
        ctx.beginPath();
        ctx.ellipse(ex - erx * 0.12 * sign, ey - ery * 0.22, erx * 0.10, ery * 0.12, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.95)';
        ctx.fill();
      }
      break;
    }

    // 9: Heterochromia — left uses pal.eye, right uses a contrasting hue
    case 9: {
      const altColor = deriveHeterochromiaColor(pal.eye);
      const eyes: [number, string, boolean][] = [
        [lx, pal.eye,   false],
        [rx, altColor, true],
      ];
      for (const [ex, eyeColor, flip] of eyes) {
        const sign = flip ? -1 : 1;
        ctx.beginPath();
        ctx.ellipse(ex, ey, erx, ery, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#FAFAFA';
        ctx.fill();
        ctx.strokeStyle = pal.outline;
        ctx.lineWidth = 1.2;
        ctx.stroke();

        ctx.beginPath();
        ctx.ellipse(ex, ey, erx * 0.58, ery * 0.88, 0, 0, Math.PI * 2);
        ctx.fillStyle = eyeColor;
        ctx.fill();

        ctx.beginPath();
        ctx.ellipse(ex, ey, erx * 0.26, ery * 0.52, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#0D0D0D';
        ctx.fill();

        ctx.beginPath();
        ctx.ellipse(ex - erx * 0.15 * sign, ey - ery * 0.22, erx * 0.10, ery * 0.12, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.fill();
      }
      break;
    }
  }

  ctx.restore();
}

/** Derive an alternate eye color for heterochromia by rotating the hue ~180°. */
function deriveHeterochromiaColor(hex: string): string {
  const { r, g, b } = hexToRgb(hex);
  // Simple hue complement: invert dominant channel relationships
  return `rgb(${255 - r},${255 - g},${255 - b})`;
}

// ---------------------------------------------------------------------------
// Eyebrows — 10 styles
// ---------------------------------------------------------------------------

export function drawEyebrows(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette,
  cfg: CharConfig,
): void {
  const g = buildFaceGeo(sk);
  const style = cfg.eyebrowStyle % 10;

  const browY = g.browY;
  const lx = g.cx - g.eyeSpan;
  const rx = g.cx + g.eyeSpan;
  // Half-width of one brow
  const bw = g.eyeRx * 1.10;
  // Thickness
  const bt = Math.max(2, sk.headH * 0.028);

  ctx.save();
  ctx.strokeStyle = pal.hairDark;
  ctx.fillStyle   = pal.hairDark;
  ctx.lineCap     = 'round';

  switch (style) {
    // 0: Straight horizontal
    case 0: {
      for (const ex of [lx, rx]) {
        ctx.beginPath();
        ctx.moveTo(ex - bw, browY);
        ctx.lineTo(ex + bw, browY);
        ctx.lineWidth = bt;
        ctx.stroke();
      }
      break;
    }

    // 1: Arched — graceful curve
    case 1: {
      const arch = sk.headH * 0.04;
      for (const [ex, sign] of [[lx, -1], [rx, 1]] as [number, number][]) {
        ctx.beginPath();
        ctx.moveTo(ex - bw, browY + arch * 0.3);
        ctx.quadraticCurveTo(ex, browY - arch, ex + bw * sign * 0.3, browY + arch * 0.3);
        ctx.lineWidth = bt * 0.9;
        ctx.stroke();
      }
      break;
    }

    // 2: Bushy thick
    case 2: {
      for (const [ex, sign] of [[lx, -1], [rx, 1]] as [number, number][]) {
        ctx.beginPath();
        ctx.moveTo(ex - bw, browY + bt * 0.5);
        ctx.quadraticCurveTo(ex, browY - bt * 0.6, ex + bw, browY + bt * 0.5);
        ctx.lineTo(ex + bw, browY + bt * 1.5);
        ctx.quadraticCurveTo(ex, browY + bt * 0.5, ex - bw, browY + bt * 1.5);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }

    // 3: Thin sculpted — very thin precise line
    case 3: {
      const arch = sk.headH * 0.03;
      for (const [ex, sign] of [[lx, -1], [rx, 1]] as [number, number][]) {
        ctx.beginPath();
        ctx.moveTo(ex - bw * 0.85, browY + arch * 0.2);
        ctx.quadraticCurveTo(ex, browY - arch, ex + bw * 0.85, browY + arch * 0.2);
        ctx.lineWidth = Math.max(1, bt * 0.45);
        ctx.stroke();
      }
      break;
    }

    // 4: Angry / furrowed — angled inward (inner end lower)
    case 4: {
      for (const [ex, sign] of [[lx, -1], [rx, 1]] as [number, number][]) {
        // Inner end lower, outer end higher
        const innerY = browY + sk.headH * 0.04;
        const outerY = browY - sk.headH * 0.01;
        ctx.beginPath();
        ctx.moveTo(ex - bw * sign, outerY);
        ctx.lineTo(ex + bw * sign, innerY);
        ctx.lineWidth = bt * 1.05;
        ctx.stroke();
      }
      break;
    }

    // 5: Raised concerned — outer end higher, inner lower; arched upward
    case 5: {
      for (const [ex, sign] of [[lx, -1], [rx, 1]] as [number, number][]) {
        const innerY = browY + sk.headH * 0.03;
        const outerY = browY - sk.headH * 0.04;
        ctx.beginPath();
        ctx.moveTo(ex - bw, innerY);
        ctx.quadraticCurveTo(ex, browY - sk.headH * 0.05, ex + bw, outerY);
        ctx.lineWidth = bt * 0.85;
        ctx.stroke();
      }
      break;
    }

    // 6: Unibrow — connected across the bridge
    case 6: {
      ctx.beginPath();
      ctx.moveTo(lx - bw, browY + sk.headH * 0.02);
      ctx.quadraticCurveTo(lx, browY - sk.headH * 0.02, g.cx, browY + sk.headH * 0.015);
      ctx.quadraticCurveTo(rx, browY - sk.headH * 0.02, rx + bw, browY + sk.headH * 0.02);
      ctx.lineWidth = bt * 1.3;
      ctx.stroke();
      break;
    }

    // 7: Feathered — multiple thin overlapping strokes
    case 7: {
      const arch = sk.headH * 0.035;
      for (const [ex, sign] of [[lx, -1], [rx, 1]] as [number, number][]) {
        for (let i = -1; i <= 1; i++) {
          const yOff = i * bt * 0.55;
          ctx.globalAlpha = i === 0 ? 1.0 : 0.50;
          ctx.beginPath();
          ctx.moveTo(ex - bw, browY + arch * 0.3 + yOff);
          ctx.quadraticCurveTo(ex, browY - arch + yOff, ex + bw, browY + arch * 0.3 + yOff);
          ctx.lineWidth = bt * 0.55;
          ctx.stroke();
        }
        ctx.globalAlpha = 1.0;
      }
      break;
    }

    // 8: Sparse broken — dashed look
    case 8: {
      for (const [ex, sign] of [[lx, -1], [rx, 1]] as [number, number][]) {
        const arch = sk.headH * 0.025;
        const segments = 5;
        const segLen = (bw * 2) / segments;
        for (let i = 0; i < segments; i++) {
          if (i % 2 === 1) continue; // skip alternate segments
          const tx0 = ex - bw + i * segLen;
          const tx1 = tx0 + segLen * 0.75;
          const mid = (tx0 + tx1) / 2;
          const t = (mid - (ex - bw)) / (bw * 2);
          const ty = browY - arch * Math.sin(Math.PI * t);
          ctx.beginPath();
          ctx.moveTo(tx0, ty + arch * 0.15);
          ctx.lineTo(tx1, ty + arch * 0.15);
          ctx.lineWidth = bt * 0.70;
          ctx.stroke();
        }
      }
      break;
    }

    // 9: Bold flat — thick flat rectangular block
    case 9: {
      for (const [ex, sign] of [[lx, -1], [rx, 1]] as [number, number][]) {
        ctx.beginPath();
        ctx.roundRect(ex - bw, browY - bt * 0.8, bw * 2, bt * 1.6, 2);
        ctx.fill();
      }
      break;
    }
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// Nose — 4 variants by race
// ---------------------------------------------------------------------------

export function drawNose(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette,
  cfg: CharConfig,
): void {
  const g = buildFaceGeo(sk);
  const nx = g.noseX;
  const ny = g.noseY;
  const nW = sk.headW * 0.10; // half nose width
  const nH = sk.headH * 0.12;

  ctx.save();
  ctx.strokeStyle = pal.skinDark;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  switch (cfg.race) {
    // Elf: delicate, gently pointed
    case 'elf':
    case 'halfling': {
      ctx.lineWidth = 1.0;
      // Subtle central ridge ending at a soft pointed tip
      ctx.beginPath();
      ctx.moveTo(nx - nW * 0.35, ny - nH * 0.5);
      ctx.quadraticCurveTo(nx, ny + nH * 0.5, nx + nW * 0.35, ny - nH * 0.5);
      ctx.stroke();
      // Nostrils — very delicate
      ctx.beginPath();
      ctx.arc(nx - nW * 0.50, ny + nH * 0.15, nW * 0.22, Math.PI * 0.1, Math.PI * 0.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(nx + nW * 0.50, ny + nH * 0.15, nW * 0.22, Math.PI * 0.1, Math.PI * 0.9);
      ctx.stroke();
      break;
    }

    // Dwarf / Orc: wide, flat, broad nostrils
    case 'dwarf':
    case 'orc': {
      ctx.lineWidth = 1.5;
      // Wide flat nose bridge
      ctx.beginPath();
      ctx.moveTo(nx - nW * 0.25, ny - nH * 0.5);
      ctx.lineTo(nx - nW * 0.25, ny + nH * 0.1);
      ctx.quadraticCurveTo(nx, ny + nH * 0.55, nx + nW * 0.25, ny + nH * 0.1);
      ctx.lineTo(nx + nW * 0.25, ny - nH * 0.5);
      ctx.stroke();
      // Wide nostrils
      ctx.beginPath();
      ctx.arc(nx - nW * 0.72, ny + nH * 0.1, nW * 0.38, Math.PI * 0.05, Math.PI * 0.95);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(nx + nW * 0.72, ny + nH * 0.1, nW * 0.38, Math.PI * 0.05, Math.PI * 0.95);
      ctx.stroke();
      break;
    }

    // Tiefling / Dragonborn: angular or hooked
    case 'tiefling':
    case 'dragonborn':
    case 'gnome': {
      ctx.lineWidth = 1.2;
      // Angular bridge with a slight hook
      ctx.beginPath();
      ctx.moveTo(nx - nW * 0.18, ny - nH * 0.6);
      ctx.lineTo(nx - nW * 0.30, ny + nH * 0.0);
      ctx.lineTo(nx - nW * 0.50, ny + nH * 0.3);
      ctx.moveTo(nx + nW * 0.18, ny - nH * 0.6);
      ctx.lineTo(nx + nW * 0.30, ny + nH * 0.0);
      ctx.lineTo(nx + nW * 0.50, ny + nH * 0.3);
      ctx.stroke();
      // Defined nostrils
      ctx.beginPath();
      ctx.arc(nx - nW * 0.48, ny + nH * 0.20, nW * 0.26, Math.PI * 0.1, Math.PI * 0.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(nx + nW * 0.48, ny + nH * 0.20, nW * 0.26, Math.PI * 0.1, Math.PI * 0.9);
      ctx.stroke();
      break;
    }

    // Human (default): soft button nose
    case 'human':
    default: {
      ctx.lineWidth = 1.0;
      // Central soft arch
      ctx.beginPath();
      ctx.moveTo(nx - nW * 0.22, ny - nH * 0.45);
      ctx.quadraticCurveTo(nx, ny + nH * 0.45, nx + nW * 0.22, ny - nH * 0.45);
      ctx.stroke();
      // Soft nostrils
      ctx.beginPath();
      ctx.arc(nx - nW * 0.55, ny + nH * 0.08, nW * 0.28, Math.PI * 0.1, Math.PI * 0.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(nx + nW * 0.55, ny + nH * 0.08, nW * 0.28, Math.PI * 0.1, Math.PI * 0.9);
      ctx.stroke();
      break;
    }
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// Mouth — subtle, varies by gender
// ---------------------------------------------------------------------------

export function drawMouth(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette,
  cfg: CharConfig,
): void {
  const g = buildFaceGeo(sk);
  const mx = g.mouthX;
  const my = g.mouthY;
  const mw = sk.headW * 0.18; // half mouth width
  const isFemale = cfg.gender === 'female';
  const isNonBinary = cfg.gender === 'nonbinary';

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Lip colors
  const lipColor    = isFemale ? '#C06070' : (isNonBinary ? '#A06878' : '#A05060');
  const lipDark     = isFemale ? '#8B3545' : (isNonBinary ? '#7B3555' : '#703040');
  const lipHighlight = 'rgba(255,220,210,0.55)';

  // Upper lip — Cupid's bow
  const bowDip    = isFemale ? my - sk.headH * 0.018 : my - sk.headH * 0.012;
  const bowPeak   = isFemale ? my - sk.headH * 0.042 : my - sk.headH * 0.030;
  const lowerBot  = my + sk.headH * (isFemale ? 0.038 : 0.028);
  const mwScale   = isFemale ? 1.0 : 0.88;

  // Draw upper lip
  ctx.beginPath();
  ctx.moveTo(mx - mw * mwScale, bowDip);
  ctx.bezierCurveTo(
    mx - mw * 0.55 * mwScale, bowPeak,
    mx - mw * 0.15 * mwScale, bowDip,
    mx, bowDip + sk.headH * 0.010,
  );
  ctx.bezierCurveTo(
    mx + mw * 0.15 * mwScale, bowDip,
    mx + mw * 0.55 * mwScale, bowPeak,
    mx + mw * mwScale, bowDip,
  );
  ctx.strokeStyle = lipDark;
  ctx.lineWidth   = 0.8;
  ctx.stroke();

  // Fill full lip shape
  ctx.beginPath();
  // Upper lip path
  ctx.moveTo(mx - mw * mwScale, bowDip);
  ctx.bezierCurveTo(
    mx - mw * 0.55 * mwScale, bowPeak,
    mx - mw * 0.15 * mwScale, bowDip,
    mx, bowDip + sk.headH * 0.010,
  );
  ctx.bezierCurveTo(
    mx + mw * 0.15 * mwScale, bowDip,
    mx + mw * 0.55 * mwScale, bowPeak,
    mx + mw * mwScale, bowDip,
  );
  // Lower lip
  ctx.bezierCurveTo(
    mx + mw * 0.75 * mwScale, lowerBot,
    mx - mw * 0.75 * mwScale, lowerBot,
    mx - mw * mwScale, bowDip,
  );
  ctx.closePath();
  ctx.fillStyle = lipColor;
  ctx.fill();
  ctx.strokeStyle = lipDark;
  ctx.lineWidth   = 0.9;
  ctx.stroke();

  // Lower lip highlight (female / nonbinary more pronounced)
  if (isFemale || isNonBinary) {
    const hlW = mw * 0.45 * mwScale;
    const hlY = my + sk.headH * 0.018;
    const hlGrad = ctx.createRadialGradient(mx, hlY, 0, mx, hlY, hlW);
    hlGrad.addColorStop(0, lipHighlight);
    hlGrad.addColorStop(1, 'rgba(255,220,210,0)');
    ctx.beginPath();
    ctx.ellipse(mx, hlY, hlW, sk.headH * 0.012, 0, 0, Math.PI * 2);
    ctx.fillStyle = hlGrad;
    ctx.fill();
  }

  // Center line between lips
  ctx.beginPath();
  ctx.moveTo(mx - mw * 0.78 * mwScale, bowDip + sk.headH * 0.003);
  ctx.quadraticCurveTo(mx, bowDip + sk.headH * 0.008, mx + mw * 0.78 * mwScale, bowDip + sk.headH * 0.003);
  ctx.strokeStyle = lipDark;
  ctx.lineWidth   = 0.7;
  ctx.stroke();

  ctx.restore();
}

// ---------------------------------------------------------------------------
// Facial hair — beard, mustache, goatee
// ---------------------------------------------------------------------------

export function drawFacialHair(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette,
  cfg: CharConfig,
): void {
  if (cfg.facialHair === 'none') return;

  const g = buildFaceGeo(sk);
  const mx = g.mouthX;
  const my = g.mouthY;
  const chinY = g.cy + g.hh * 0.88;
  const jawW  = sk.headW * 0.42;

  ctx.save();
  ctx.fillStyle   = pal.hairDark;
  ctx.strokeStyle = pal.hairDark;
  ctx.lineCap     = 'round';
  ctx.lineJoin    = 'round';

  switch (cfg.facialHair) {
    // Mustache — above/over the upper lip
    case 'mustache': {
      const muw = sk.headW * 0.155;
      const muy = my - sk.headH * 0.012;
      ctx.globalAlpha = 0.88;
      ctx.beginPath();
      // Left wing
      ctx.moveTo(mx, muy);
      ctx.bezierCurveTo(mx - muw * 0.3, muy - sk.headH * 0.025, mx - muw * 0.80, muy - sk.headH * 0.015, mx - muw, muy + sk.headH * 0.02);
      ctx.bezierCurveTo(mx - muw * 0.70, muy + sk.headH * 0.040, mx - muw * 0.2, muy + sk.headH * 0.030, mx, muy);
      // Right wing
      ctx.moveTo(mx, muy);
      ctx.bezierCurveTo(mx + muw * 0.3, muy - sk.headH * 0.025, mx + muw * 0.80, muy - sk.headH * 0.015, mx + muw, muy + sk.headH * 0.02);
      ctx.bezierCurveTo(mx + muw * 0.70, muy + sk.headH * 0.040, mx + muw * 0.2, muy + sk.headH * 0.030, mx, muy);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1.0;
      break;
    }

    // Goatee — chin tuft only
    case 'goatee': {
      const gw = sk.headW * 0.115;
      const gtop = my + sk.headH * 0.028;
      const gbot = chinY - sk.headH * 0.04;
      ctx.globalAlpha = 0.88;
      ctx.beginPath();
      ctx.moveTo(mx - gw, gtop);
      ctx.bezierCurveTo(mx - gw * 1.1, (gtop + gbot) / 2, mx - gw * 0.7, gbot - sk.headH * 0.01, mx, gbot);
      ctx.bezierCurveTo(mx + gw * 0.7, gbot - sk.headH * 0.01, mx + gw * 1.1, (gtop + gbot) / 2, mx + gw, gtop);
      ctx.bezierCurveTo(mx + gw * 0.5, gtop + sk.headH * 0.015, mx - gw * 0.5, gtop + sk.headH * 0.015, mx - gw, gtop);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1.0;
      break;
    }

    // Beard — full lower-face coverage
    case 'beard': {
      const btop = my - sk.headH * 0.010;
      const bbot = chinY + sk.headH * 0.01;
      const bSideW = jawW * 1.02;

      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      // Outer shape following jawline
      ctx.moveTo(mx - bSideW * 0.55, btop);
      ctx.bezierCurveTo(
        mx - bSideW * 1.0,  btop + (bbot - btop) * 0.25,
        mx - bSideW * 0.80, bbot - sk.headH * 0.03,
        mx, bbot,
      );
      ctx.bezierCurveTo(
        mx + bSideW * 0.80, bbot - sk.headH * 0.03,
        mx + bSideW * 1.0,  btop + (bbot - btop) * 0.25,
        mx + bSideW * 0.55, btop,
      );
      // Upper edge — follow mouth contour
      ctx.bezierCurveTo(
        mx + bSideW * 0.3,  btop - sk.headH * 0.008,
        mx - bSideW * 0.3,  btop - sk.headH * 0.008,
        mx - bSideW * 0.55, btop,
      );
      ctx.closePath();
      ctx.fill();

      // Texture highlight strokes
      ctx.globalAlpha = 0.22;
      ctx.strokeStyle = pal.hair;
      ctx.lineWidth   = 0.8;
      const stripes = 6;
      for (let i = 0; i < stripes; i++) {
        const t  = (i + 0.5) / stripes;
        const sx = mx + (t - 0.5) * 2 * bSideW * 0.70;
        ctx.beginPath();
        ctx.moveTo(sx, btop + (bbot - btop) * 0.08);
        ctx.lineTo(sx + (t - 0.5) * sk.headW * 0.04, bbot - sk.headH * 0.05);
        ctx.stroke();
      }
      ctx.globalAlpha = 1.0;
      break;
    }
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// Main entry point
// ---------------------------------------------------------------------------

/**
 * Draw all face features onto ctx.
 * Call this after the head shape has been filled and before ears/horns are drawn.
 */
export function drawFace(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  pal: CharPalette,
  cfg: CharConfig,
): void {
  drawEyebrows(ctx, sk, pal, cfg);
  drawEyes(ctx, sk, pal, cfg);
  drawNose(ctx, sk, pal, cfg);
  drawMouth(ctx, sk, pal, cfg);
  drawFacialHair(ctx, sk, pal, cfg);
}
