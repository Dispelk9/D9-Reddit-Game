/**
 * index.ts — Public API for the corporate-fantasy character generator
 * and its Phaser integration layer.
 *
 * Re-exports all types, factory helpers, and the role catalogue so
 * consumers only need a single import path.
 */

import Phaser from 'phaser';

// ---------------------------------------------------------------------------
// Public re-exports
// ---------------------------------------------------------------------------

export * from './types';
export {
  createRole,
  createRoleByTitle,
  drawCharacter,
  createCharCanvas,
} from './factory';
export { ALL_ROLES } from './roles';

// ---------------------------------------------------------------------------
// Local imports needed by generateAllCorporateSprites
// ---------------------------------------------------------------------------

import { createRole, createCharCanvas } from './factory';

// ---------------------------------------------------------------------------
// Sprite-key maps
// ---------------------------------------------------------------------------

/** Maps each Phaser texture key to the roleId used to build the character. */
const HERO_KEYS: Record<string, string> = {
  'hero-frontend-developer': 'frontend-developer',
  'hero-backend-developer': 'backend-developer',
  'hero-devops-engineer': 'devops-engineer',
  'hero-qa-tester': 'qa-tester',
  'hero-security-engineer': 'security-engineer',
  'hero-data-engineer': 'data-engineer',
};

const BOSS_KEYS: Record<string, string> = {
  'boss-product-owner': 'product-owner',
  'boss-project-manager': 'project-manager',
  'boss-tech-lead': 'tech-lead',
  'boss-engineering-manager': 'engineering-manager',
  'boss-director-of-engineering': 'director-of-engineering',
  'boss-cco': 'cco',
};

const MINI_BOSS_KEYS: Record<string, string> = {
  'mini-boss-secretary': 'secretary',
  'mini-boss-security': 'security-guard',
};

// ---------------------------------------------------------------------------
// generateAllCorporateSprites
// ---------------------------------------------------------------------------

/**
 * Generates Canvas textures for all hero and boss sprites used by the Phaser
 * game. Call this once inside a scene's `create()` method (or preload phase)
 * before any sprite that references these texture keys is instantiated.
 *
 * Sprite key naming convention:
 *   heroes     — 'hero-<roleId>'
 *   bosses     — 'boss-<roleId>'
 *   mini-bosses — 'mini-boss-<roleId>'
 *
 * All canvases are 512×512 pixels and use LINEAR filtering so they scale
 * cleanly at non-integer display sizes.
 *
 * @param scene - The Phaser.Scene whose texture manager will own the textures.
 */
export function generateAllCorporateSprites(scene: Phaser.Scene): void {
  const allKeys: Record<string, string> = {
    ...HERO_KEYS,
    ...BOSS_KEYS,
    ...MINI_BOSS_KEYS,
  };

  for (const [key, roleId] of Object.entries(allKeys)) {
    const char = createRole(roleId);

    // Idle texture, plus a '-victory' variant (arms raised) used to animate
    // the end-of-node celebration until the summary dialog is closed.
    const variants: Array<{ textureKey: string; armsUp: boolean }> = [
      { textureKey: key, armsUp: false },
      { textureKey: `${key}-victory`, armsUp: true },
    ];

    for (const { textureKey, armsUp } of variants) {
      // Remove stale texture so Phaser does not warn about duplicate keys
      if (scene.textures.exists(textureKey)) {
        scene.textures.remove(textureKey);
      }

      const canvas = createCharCanvas(char.config, armsUp);

      // Register with Phaser's texture manager
      scene.textures.addCanvas(
        textureKey,
        canvas as unknown as HTMLImageElement
      );

      // Apply linear filtering for smooth scaling
      scene.textures
        .get(textureKey)
        .setFilter(Phaser.Textures.FilterMode.LINEAR);
    }
  }
}
