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
import type { Stance } from './types';

// Swings a straight-down arm to roughly straight-up-and-outward (~20° from vertical).
const VICTORY_ARM_ANGLE = (160 * Math.PI) / 180;

// Per-stance arm angle from hanging straight down, mirrored per side by withArmAtAngle.
// Kept deliberately symmetric (same angle both arms) so every hand-anchored element
// (sleeve, hand, watch/briefcase/ring, weapon) stays attached via the same proven pivot
// math used for the victory pose — an asymmetric stance would risk misaligning whichever
// accessory anchors to the "wrong" arm.
const STANCE_ARM_ANGLE_DEG: Record<Stance, number> = {
  idle: 0,
  casual: 22,
  guard: 50,
  boxer: 82,
};

export function getStanceArmAngle(stance: Stance): number {
  return (STANCE_ARM_ANGLE_DEG[stance] * Math.PI) / 180;
}

/**
 * Runs `draw` inside a canvas transform that rotates around the shoulder
 * pivot for `side` by `angleRad` (0 = no rotation, straight down).
 */
export function withArmAtAngle(
  ctx: CanvasRenderingContext2D,
  sk: Skeleton,
  side: 'left' | 'right',
  angleRad: number,
  draw: () => void
): void {
  if (angleRad === 0) {
    draw();
    return;
  }

  const sign = side === 'left' ? -1 : 1;
  const pivotX = sk.cx + sign * (sk.shoulderW / 2);
  const pivotY = sk.shoulderY + 10;
  const angle = -sign * angleRad;

  ctx.save();
  ctx.translate(pivotX, pivotY);
  ctx.rotate(angle);
  ctx.translate(-pivotX, -pivotY);
  draw();
  ctx.restore();
}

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
  withArmAtAngle(ctx, sk, side, VICTORY_ARM_ANGLE, draw);
}
