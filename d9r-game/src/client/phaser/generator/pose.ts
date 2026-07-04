/**
 * pose.ts — Shared arm-raise transform for the "victory" render pose.
 *
 * The victory pose is produced by rigidly rotating whatever draws onto an
 * arm (sleeve, hand, held weapon, hand-anchored accessory) around the
 * shoulder pivot, swinging it from hanging down to raised up-and-outward.
 * Every caller uses the same pivot formula so the sleeve, hand, and any
 * weapon/accessory in that hand stay visually attached after rotation.
 */

import type { Skeleton } from './types';

// Swings a straight-down arm to roughly straight-up-and-outward (~20° from vertical).
const VICTORY_ARM_ANGLE = (160 * Math.PI) / 180;

/**
 * Runs `draw` inside a canvas transform that rotates around the shoulder
 * pivot for `side`, raising the arm into the victory pose.
 */
export function withArmRaised(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  side: 'left' | 'right',
  draw: () => void
): void {
  const sign = side === 'left' ? -1 : 1;
  const pivotX = sk.cx + sign * (sk.shoulderW / 2);
  const pivotY = sk.shoulderY + 10;
  const angle = -sign * VICTORY_ARM_ANGLE;

  ctx.save();
  ctx.translate(pivotX, pivotY);
  ctx.rotate(angle);
  ctx.translate(-pivotX, -pivotY);
  draw();
  ctx.restore();
}
