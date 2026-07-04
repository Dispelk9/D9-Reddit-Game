/**
 * roles.ts — Canonical role catalogue for the corporate-fantasy RPG.
 *
 * Each entry provides a full CharConfig so the factory can produce a
 * deterministic DrawableChar for any game role without additional input.
 *
 * Type mapping notes (spec vocabulary → actual types.ts values):
 *   Race:        devil       → tiefling
 *   Body:        muscular    → athletic
 *   HornStyle:   devil       → swept_back  | curved → large_curved
 *                long        → straight    | broken → ram
 *   SuitVariant: formal      → classic     | executive → three_piece
 *                security    → military    | engineering → blazer_casual
 *                tactical    → military
 *   SuitColor:   red         → burgundy    | blue → navy
 *                yellow      → gold        | gray → grey
 *                purple      → silver
 *   Element:     holy        → light       | ice → water
 *   AuraColor:   purple      → violet
 *   Accessory:   clipboard   → briefcase   | security_badge/engineering_badge/id_card → badge
 *                radio       → headset     | laptop → (weapon: laptop)
 *                tablet      → (weapon: phone)
 *   Weapon:      baton       → staff       | pistol/smg → dagger | shield → shield
 */

import type { RoleConfig } from './types';

export const ALL_ROLES: RoleConfig[] = [
  // ── Playable hero: Frontend Developer ────────────────────────────────────
  {
    id: 'frontend-developer',
    title: 'Frontend Developer',
    rarity: 'rare',
    config: {
      race: 'human',
      gender: 'female',
      body: 'slim',
      hairStyle: 10,
      eyeStyle: 1,
      eyebrowStyle: 1,
      facialHair: 'none',
      hornStyle: 'none',
      suitVariant: 'classic',        // formal → classic
      suitColor: 'silver',           // purple → silver (closest available)
      accessories: ['briefcase'],    // clipboard → briefcase
      weapons: ['laptop'],
      element: 'light',              // holy → light
      auraColor: 'violet',           // purple → violet
      pose: 'casual',
      rarity: 'rare',
      skinTone: '#F5DEB3',
      hairColor: '#8B4513',
      eyeColor: '#6495ED',
    },
  },

  // ── Playable hero: Backend Developer ─────────────────────────────────────
  {
    id: 'backend-developer',
    title: 'Backend Developer',
    rarity: 'rare',
    config: {
      race: 'human',
      gender: 'male',
      body: 'average',
      hairStyle: 5,
      eyeStyle: 2,
      eyebrowStyle: 2,
      facialHair: 'none',
      hornStyle: 'none',
      suitVariant: 'blazer_casual',  // engineering → blazer_casual
      suitColor: 'navy',             // blue → navy
      accessories: ['briefcase'],
      weapons: ['laptop'],
      element: 'lightning',
      auraColor: 'blue',
      pose: 'idle',
      rarity: 'rare',
      skinTone: '#D2A679',
      hairColor: '#2C1810',
      eyeColor: '#4169E1',
    },
  },

  // ── Playable hero: DevOps Engineer ───────────────────────────────────────
  {
    id: 'devops-engineer',
    title: 'DevOps Engineer',
    rarity: 'rare',
    config: {
      race: 'elf',
      gender: 'male',
      body: 'slim',
      hairStyle: 2,
      eyeStyle: 5,
      eyebrowStyle: 2,
      facialHair: 'none',
      hornStyle: 'none',
      suitVariant: 'blazer_casual',  // engineering → blazer_casual
      suitColor: 'grey',             // gray → grey
      accessories: ['badge'],        // engineering_badge → badge
      weapons: ['phone'],            // tablet → phone
      element: 'nature',
      auraColor: 'green',
      pose: 'idle',
      rarity: 'rare',
      skinTone: '#E8D5C4',
      hairColor: '#C8A96E',
      eyeColor: '#22AA55',
    },
  },

  // ── Playable hero: QA Tester ──────────────────────────────────────────────
  {
    id: 'qa-tester',
    title: 'QA Tester',
    rarity: 'common',
    config: {
      race: 'human',
      gender: 'female',
      body: 'average',
      hairStyle: 12,
      eyeStyle: 3,
      eyebrowStyle: 1,
      facialHair: 'none',
      hornStyle: 'none',
      suitVariant: 'classic',              // formal → classic
      suitColor: 'grey',
      accessories: ['briefcase', 'badge'], // clipboard → briefcase, id_card → badge
      weapons: ['none'],
      element: 'water',                    // ice → water
      auraColor: 'blue',
      pose: 'casual',
      rarity: 'common',
      skinTone: '#F0C8A0',
      hairColor: '#C8860A',
      eyeColor: '#5B92E5',
    },
  },

  // ── Playable hero: Security Engineer ─────────────────────────────────────
  {
    id: 'security-engineer',
    title: 'Security Engineer',
    rarity: 'epic',
    config: {
      race: 'dwarf',
      gender: 'female',
      body: 'athletic',              // muscular → athletic
      hairStyle: 13,
      eyeStyle: 8,
      eyebrowStyle: 3,
      facialHair: 'none',
      hornStyle: 'none',
      suitVariant: 'military',       // security → military
      suitColor: 'black',
      accessories: ['badge', 'headset'], // security_badge → badge, radio → headset
      weapons: ['staff'],                // baton → staff
      element: 'shadow',
      auraColor: 'violet',               // purple → violet
      pose: 'boxer',
      rarity: 'epic',
      skinTone: '#C4956A',
      hairColor: '#2C1810',
      eyeColor: '#5C3A1E',
    },
  },

  // ── Playable hero: Data Engineer ──────────────────────────────────────────
  {
    id: 'data-engineer',
    title: 'Data Engineer',
    rarity: 'rare',
    config: {
      race: 'elf',
      gender: 'male',
      body: 'slim',
      hairStyle: 1,
      eyeStyle: 6,
      eyebrowStyle: 1,
      facialHair: 'none',
      hornStyle: 'none',
      suitVariant: 'blazer_casual',  // engineering → blazer_casual
      suitColor: 'navy',             // blue → navy
      accessories: [],
      weapons: ['phone'],            // tablet → phone
      element: 'water',              // ice → water
      auraColor: 'blue',
      pose: 'idle',
      rarity: 'rare',
      skinTone: '#E8D5C4',
      hairColor: '#D4A853',
      eyeColor: '#22AA55',
    },
  },

  // ── Boss: Product Owner ───────────────────────────────────────────────────
  {
    id: 'product-owner',
    title: 'Product Owner',
    rarity: 'common', // cosmetic only, matches config.rarity below
    config: {
      race: 'human',
      gender: 'male',
      body: 'average',
      hairStyle: 0,
      eyeStyle: 4,
      eyebrowStyle: 2,
      facialHair: 'none',
      hornStyle: 'none',
      suitVariant: 'three_piece',    // executive → three_piece
      suitColor: 'gold',             // yellow → gold
      accessories: ['briefcase'],    // clipboard → briefcase
      weapons: ['phone'],            // tablet → phone
      element: 'light',              // holy → light
      auraColor: 'yellow',
      pose: 'guard',
      rarity: 'common', // bosses skip the collectible-hero rarity shine
      skinTone: '#E8C49A',
      hairColor: '#8B6914',
      eyeColor: '#8B6914',
    },
  },

  // ── Boss: Project Manager ─────────────────────────────────────────────────
  {
    id: 'project-manager',
    title: 'Project Manager',
    rarity: 'common', // cosmetic only, matches config.rarity below
    config: {
      race: 'human',
      gender: 'female',
      body: 'average',
      hairStyle: 18,
      eyeStyle: 1,
      eyebrowStyle: 1,
      facialHair: 'none',
      hornStyle: 'none',
      suitVariant: 'three_piece',    // executive → three_piece
      suitColor: 'gold',             // yellow → gold
      accessories: ['briefcase'],    // clipboard → briefcase
      weapons: ['none'],
      element: 'light',              // holy → light
      auraColor: 'yellow',
      pose: 'casual',
      rarity: 'common', // bosses skip the collectible-hero rarity shine
      skinTone: '#F5CDA0',
      hairColor: '#4A1942',
      eyeColor: '#7B68EE',
    },
  },

  // ── Boss: Tech Lead ───────────────────────────────────────────────────────
  {
    id: 'tech-lead',
    title: 'Tech Lead',
    rarity: 'common', // cosmetic only, matches config.rarity below
    config: {
      race: 'elf',
      gender: 'male',
      body: 'average',
      hairStyle: 5,
      eyeStyle: 2,
      eyebrowStyle: 2,
      facialHair: 'none',
      hornStyle: 'none',
      suitVariant: 'three_piece',    // executive → three_piece
      suitColor: 'royal_blue',       // blue (distinct from navy used for ICs)
      accessories: ['watch'],
      weapons: ['phone'],            // tablet → phone
      element: 'lightning',
      auraColor: 'blue',
      pose: 'boxer',
      rarity: 'common', // bosses skip the collectible-hero rarity shine
      skinTone: '#E8D5C4',
      hairColor: '#A8C8D8',
      eyeColor: '#22AA55',
    },
  },

  // ── Boss: Engineering Manager ─────────────────────────────────────────────
  {
    id: 'engineering-manager',
    title: 'Engineering Manager',
    rarity: 'common', // cosmetic only, matches config.rarity below
    config: {
      race: 'elf',
      gender: 'male',
      body: 'average',
      hairStyle: 5,
      eyeStyle: 9,
      eyebrowStyle: 2,
      facialHair: 'none',
      hornStyle: 'none',
      suitVariant: 'classic',        // formal → classic
      suitColor: 'navy',             // blue → navy
      accessories: ['briefcase'],    // clipboard → briefcase
      weapons: ['phone'],            // tablet → phone
      element: 'nature',
      auraColor: 'green',
      pose: 'guard',
      rarity: 'common', // bosses skip the collectible-hero rarity shine
      skinTone: '#E8D5C4',
      hairColor: '#6B4C2A',
      eyeColor: '#22AA55',
    },
  },

  // ── Boss: Director of Engineering ─────────────────────────────────────────
  {
    id: 'director-of-engineering',
    title: 'Director of Engineering',
    rarity: 'legendary',
    config: {
      race: 'tiefling',              // devil → tiefling
      gender: 'female',
      body: 'slim',
      hairStyle: 10,
      eyeStyle: 8,
      eyebrowStyle: 3,
      facialHair: 'none',
      hornStyle: 'swept_back',       // devil → swept_back
      suitVariant: 'three_piece',    // executive → three_piece
      suitColor: 'burgundy',         // red → burgundy
      accessories: ['watch'],
      weapons: ['phone'],            // tablet → phone
      element: 'fire',
      auraColor: 'red',
      pose: 'guard',
      rarity: 'legendary',
      skinTone: '#8B0000',
      hairColor: '#1A0000',
      eyeColor: '#FF3300',
    },
  },

  // ── Boss: Chief Chaos Officer (CCO) ──────────────────────────────────────
  {
    id: 'cco',
    title: 'Chief Chaos Officer',
    rarity: 'legendary',
    config: {
      race: 'tiefling',              // devil → tiefling
      gender: 'male',
      body: 'athletic',             // muscular → athletic
      hairStyle: 1,
      eyeStyle: 8,
      eyebrowStyle: 3,
      facialHair: 'goatee',
      hornStyle: 'straight',         // long → straight
      suitVariant: 'three_piece',    // executive → three_piece
      suitColor: 'burgundy',         // red → burgundy
      accessories: ['watch'],
      weapons: ['none'],
      element: 'fire',
      auraColor: 'red',
      pose: 'boxer',
      rarity: 'legendary',
      skinTone: '#8B0000',
      hairColor: '#1A0000',
      eyeColor: '#FF3300',
    },
  },

  // ── Mini-boss: Secretary ──────────────────────────────────────────────────
  {
    id: 'secretary',
    title: 'Secretary',
    rarity: 'common',
    config: {
      race: 'human',
      gender: 'female',
      body: 'slim',
      hairStyle: 10,
      eyeStyle: 0,
      eyebrowStyle: 1,
      facialHair: 'none',
      hornStyle: 'none',
      suitVariant: 'classic',        // formal → classic
      suitColor: 'grey',
      accessories: ['briefcase'],    // clipboard → briefcase
      weapons: ['none'],
      element: 'none',
      auraColor: 'white',
      pose: 'casual',
      rarity: 'common',
      skinTone: '#F5E6D3',
      hairColor: '#D4A8B8',
      eyeColor: '#7B68EE',
    },
  },

  // ── Mini-boss: Security Guard ─────────────────────────────────────────────
  {
    id: 'security-guard',
    title: 'Security Guard',
    rarity: 'common',
    config: {
      race: 'dwarf',
      gender: 'male',
      body: 'heavy',
      hairStyle: 3,
      eyeStyle: 5,
      eyebrowStyle: 3,
      facialHair: 'beard',
      hornStyle: 'none',
      suitVariant: 'military',       // security → military
      suitColor: 'black',
      accessories: ['badge'],        // security_badge → badge
      weapons: ['staff', 'shield'],  // baton → staff
      element: 'shadow',
      auraColor: 'violet',           // purple → violet
      pose: 'boxer',
      rarity: 'common',
      skinTone: '#C4956A',
      hairColor: '#3D2010',
      eyeColor: '#5C3A1E',
    },
  },

  // ── Non-playable: Intern ──────────────────────────────────────────────────
  {
    id: 'intern',
    title: 'Intern',
    rarity: 'common',
    config: {
      race: 'human',
      gender: 'male',
      body: 'slim',
      hairStyle: 7,
      eyeStyle: 1,
      eyebrowStyle: 1,
      facialHair: 'none',
      hornStyle: 'none',
      suitVariant: 'blazer_casual',
      suitColor: 'charcoal',
      accessories: ['briefcase'],
      weapons: ['none'],
      element: 'none',
      auraColor: 'none',
      pose: 'idle',
      rarity: 'common',
      skinTone: '#F0D0A8',
      hairColor: '#1A0A00',
      eyeColor: '#5B4030',
    },
  },

  // ── Non-playable: Junior Developer ───────────────────────────────────────
  {
    id: 'junior-developer',
    title: 'Junior Developer',
    rarity: 'common',
    config: {
      race: 'human',
      gender: 'male',
      body: 'slim',
      hairStyle: 4,
      eyeStyle: 2,
      eyebrowStyle: 2,
      facialHair: 'none',
      hornStyle: 'none',
      suitVariant: 'blazer_casual',
      suitColor: 'navy',
      accessories: [],
      weapons: ['laptop'],
      element: 'none',
      auraColor: 'none',
      pose: 'idle',
      rarity: 'common',
      skinTone: '#E8C498',
      hairColor: '#2C1810',
      eyeColor: '#4169E1',
    },
  },

  // ── Non-playable: Senior Developer ───────────────────────────────────────
  {
    id: 'senior-developer',
    title: 'Senior Developer',
    rarity: 'uncommon',
    config: {
      race: 'human',
      gender: 'male',
      body: 'average',
      hairStyle: 6,
      eyeStyle: 3,
      eyebrowStyle: 2,
      facialHair: 'mustache',
      hornStyle: 'none',
      suitVariant: 'classic',
      suitColor: 'navy',
      accessories: ['glasses'],
      weapons: ['laptop'],
      element: 'lightning',
      auraColor: 'blue',
      pose: 'idle',
      rarity: 'uncommon',
      skinTone: '#D2A679',
      hairColor: '#1A0A00',
      eyeColor: '#4169E1',
    },
  },

  // ── Non-playable: SRE ─────────────────────────────────────────────────────
  {
    id: 'sre',
    title: 'Site Reliability Engineer',
    rarity: 'uncommon',
    config: {
      race: 'elf',
      gender: 'male',
      body: 'slim',
      hairStyle: 3,
      eyeStyle: 6,
      eyebrowStyle: 2,
      facialHair: 'none',
      hornStyle: 'none',
      suitVariant: 'blazer_casual',
      suitColor: 'grey',
      accessories: ['headset'],
      weapons: ['phone'],
      element: 'nature',
      auraColor: 'green',
      pose: 'idle',
      rarity: 'uncommon',
      skinTone: '#E8D5C4',
      hairColor: '#C4A870',
      eyeColor: '#22AA55',
    },
  },

  // ── Non-playable: Automation Engineer ────────────────────────────────────
  {
    id: 'automation-engineer',
    title: 'Automation Engineer',
    rarity: 'common',
    config: {
      race: 'human',
      gender: 'female',
      body: 'slim',
      hairStyle: 8,
      eyeStyle: 4,
      eyebrowStyle: 1,
      facialHair: 'none',
      hornStyle: 'none',
      suitVariant: 'blazer_casual',
      suitColor: 'grey',
      accessories: [],
      weapons: ['laptop'],
      element: 'none',
      auraColor: 'none',
      pose: 'idle',
      rarity: 'common',
      skinTone: '#F5DEB3',
      hairColor: '#8B4513',
      eyeColor: '#4169E1',
    },
  },

  // ── Non-playable: Security Analyst ───────────────────────────────────────
  {
    id: 'security-analyst',
    title: 'Security Analyst',
    rarity: 'uncommon',
    config: {
      race: 'dwarf',
      gender: 'female',
      body: 'athletic',
      hairStyle: 9,
      eyeStyle: 7,
      eyebrowStyle: 3,
      facialHair: 'none',
      hornStyle: 'none',
      suitVariant: 'military',
      suitColor: 'black',
      accessories: ['badge', 'glasses'],
      weapons: ['none'],
      element: 'shadow',
      auraColor: 'violet',
      pose: 'boxer',
      rarity: 'uncommon',
      skinTone: '#C4956A',
      hairColor: '#1A0800',
      eyeColor: '#5C3A1E',
    },
  },

  // ── Non-playable: Cloud Engineer ─────────────────────────────────────────
  {
    id: 'cloud-engineer',
    title: 'Cloud Engineer',
    rarity: 'uncommon',
    config: {
      race: 'elf',
      gender: 'male',
      body: 'average',
      hairStyle: 2,
      eyeStyle: 5,
      eyebrowStyle: 2,
      facialHair: 'none',
      hornStyle: 'none',
      suitVariant: 'blazer_casual',
      suitColor: 'grey',
      accessories: [],
      weapons: ['phone'],
      element: 'lightning',
      auraColor: 'blue',
      pose: 'idle',
      rarity: 'uncommon',
      skinTone: '#E8D5C4',
      hairColor: '#B8C8D8',
      eyeColor: '#22AA55',
    },
  },

  // ── Non-playable: Platform Engineer ──────────────────────────────────────
  {
    id: 'platform-engineer',
    title: 'Platform Engineer',
    rarity: 'uncommon',
    config: {
      race: 'human',
      gender: 'male',
      body: 'average',
      hairStyle: 4,
      eyeStyle: 3,
      eyebrowStyle: 2,
      facialHair: 'none',
      hornStyle: 'none',
      suitVariant: 'blazer_casual',
      suitColor: 'charcoal',
      accessories: ['badge'],
      weapons: ['laptop'],
      element: 'earth',
      auraColor: 'green',
      pose: 'idle',
      rarity: 'uncommon',
      skinTone: '#C8906A',
      hairColor: '#2C1810',
      eyeColor: '#4169E1',
    },
  },

  // ── Non-playable: Mobile Engineer ────────────────────────────────────────
  {
    id: 'mobile-engineer',
    title: 'Mobile Engineer',
    rarity: 'uncommon',
    config: {
      race: 'human',
      gender: 'female',
      body: 'slim',
      hairStyle: 11,
      eyeStyle: 2,
      eyebrowStyle: 1,
      facialHair: 'none',
      hornStyle: 'none',
      suitVariant: 'blazer_casual',
      suitColor: 'royal_blue',
      accessories: [],
      weapons: ['phone'],
      element: 'lightning',
      auraColor: 'blue',
      pose: 'casual',
      rarity: 'uncommon',
      skinTone: '#F5CDA0',
      hairColor: '#8B4513',
      eyeColor: '#6495ED',
    },
  },

  // ── Non-playable: Database Engineer ──────────────────────────────────────
  {
    id: 'database-engineer',
    title: 'Database Engineer',
    rarity: 'uncommon',
    config: {
      race: 'dwarf',
      gender: 'male',
      body: 'average',
      hairStyle: 0,
      eyeStyle: 4,
      eyebrowStyle: 2,
      facialHair: 'beard',
      hornStyle: 'none',
      suitVariant: 'blazer_casual',
      suitColor: 'charcoal',
      accessories: ['glasses'],
      weapons: ['tome'],
      element: 'earth',
      auraColor: 'green',
      pose: 'idle',
      rarity: 'uncommon',
      skinTone: '#C4956A',
      hairColor: '#3D2010',
      eyeColor: '#5C3A1E',
    },
  },

  // ── Non-playable: AI Engineer ─────────────────────────────────────────────
  {
    id: 'ai-engineer',
    title: 'AI Engineer',
    rarity: 'rare',
    config: {
      race: 'human',
      gender: 'female',
      body: 'slim',
      hairStyle: 14,
      eyeStyle: 0,
      eyebrowStyle: 1,
      facialHair: 'none',
      hornStyle: 'none',
      suitVariant: 'classic',
      suitColor: 'silver',
      accessories: ['glasses'],
      weapons: ['laptop'],
      element: 'arcane',
      auraColor: 'violet',
      pose: 'casual',
      rarity: 'rare',
      skinTone: '#F5E6D3',
      hairColor: '#C0C0C0',
      eyeColor: '#9370DB',
    },
  },

  // ── Non-playable: ML Engineer ─────────────────────────────────────────────
  {
    id: 'ml-engineer',
    title: 'ML Engineer',
    rarity: 'rare',
    config: {
      race: 'human',
      gender: 'male',
      body: 'average',
      hairStyle: 6,
      eyeStyle: 7,
      eyebrowStyle: 2,
      facialHair: 'none',
      hornStyle: 'none',
      suitVariant: 'blazer_casual',
      suitColor: 'navy',
      accessories: ['glasses'],
      weapons: ['laptop'],
      element: 'arcane',
      auraColor: 'indigo',
      pose: 'idle',
      rarity: 'rare',
      skinTone: '#D2A679',
      hairColor: '#1A0A00',
      eyeColor: '#483D8B',
    },
  },

  // ── Non-playable: Data Scientist ─────────────────────────────────────────
  {
    id: 'data-scientist',
    title: 'Data Scientist',
    rarity: 'rare',
    config: {
      race: 'human',
      gender: 'female',
      body: 'average',
      hairStyle: 15,
      eyeStyle: 1,
      eyebrowStyle: 1,
      facialHair: 'none',
      hornStyle: 'none',
      suitVariant: 'classic',
      suitColor: 'royal_blue',
      accessories: ['glasses'],
      weapons: ['tome'],
      element: 'arcane',
      auraColor: 'violet',
      pose: 'idle',
      rarity: 'rare',
      skinTone: '#E8C498',
      hairColor: '#8B4513',
      eyeColor: '#6495ED',
    },
  },

  // ── Non-playable: UX Designer ────────────────────────────────────────────
  {
    id: 'ux-designer',
    title: 'UX Designer',
    rarity: 'uncommon',
    config: {
      race: 'human',
      gender: 'female',
      body: 'slim',
      hairStyle: 16,
      eyeStyle: 2,
      eyebrowStyle: 1,
      facialHair: 'none',
      hornStyle: 'none',
      suitVariant: 'blazer_casual',
      suitColor: 'royal_blue',
      accessories: ['earrings_both', 'necklace'],
      weapons: ['pen'],
      element: 'light',
      auraColor: 'gold',
      pose: 'casual',
      rarity: 'uncommon',
      skinTone: '#F5DEB3',
      hairColor: '#DAA520',
      eyeColor: '#6B8E23',
    },
  },

  // ── Non-playable: UI Designer ────────────────────────────────────────────
  {
    id: 'ui-designer',
    title: 'UI Designer',
    rarity: 'uncommon',
    config: {
      race: 'human',
      gender: 'female',
      body: 'slim',
      hairStyle: 17,
      eyeStyle: 0,
      eyebrowStyle: 1,
      facialHair: 'none',
      hornStyle: 'none',
      suitVariant: 'blazer_casual',
      suitColor: 'silver',
      accessories: ['earring_left', 'necklace'],
      weapons: ['pen'],
      element: 'light',
      auraColor: 'gold',
      pose: 'casual',
      rarity: 'uncommon',
      skinTone: '#F5E6D3',
      hairColor: '#8B008B',
      eyeColor: '#FF69B4',
    },
  },

  // ── Non-playable: Product Designer ───────────────────────────────────────
  {
    id: 'product-designer',
    title: 'Product Designer',
    rarity: 'uncommon',
    config: {
      race: 'human',
      gender: 'female',
      body: 'average',
      hairStyle: 19,
      eyeStyle: 3,
      eyebrowStyle: 1,
      facialHair: 'none',
      hornStyle: 'none',
      suitVariant: 'classic',
      suitColor: 'royal_blue',
      accessories: ['necklace'],
      weapons: ['pen'],
      element: 'light',
      auraColor: 'gold',
      pose: 'guard',
      rarity: 'uncommon',
      skinTone: '#F0C8A0',
      hairColor: '#8B4513',
      eyeColor: '#6B8E23',
    },
  },

  // ── Non-playable: Business Analyst ───────────────────────────────────────
  {
    id: 'business-analyst',
    title: 'Business Analyst',
    rarity: 'common',
    config: {
      race: 'human',
      gender: 'female',
      body: 'average',
      hairStyle: 13,
      eyeStyle: 4,
      eyebrowStyle: 1,
      facialHair: 'none',
      hornStyle: 'none',
      suitVariant: 'classic',
      suitColor: 'charcoal',
      accessories: ['briefcase'],
      weapons: ['none'],
      element: 'none',
      auraColor: 'none',
      pose: 'casual',
      rarity: 'common',
      skinTone: '#F5D0A0',
      hairColor: '#4A2820',
      eyeColor: '#8B6914',
    },
  },

  // ── Non-playable: Scrum Master ────────────────────────────────────────────
  {
    id: 'scrum-master',
    title: 'Scrum Master',
    rarity: 'uncommon',
    config: {
      race: 'human',
      gender: 'male',
      body: 'average',
      hairStyle: 5,
      eyeStyle: 6,
      eyebrowStyle: 2,
      facialHair: 'none',
      hornStyle: 'none',
      suitVariant: 'three_piece',
      suitColor: 'gold',
      accessories: ['briefcase'],
      weapons: ['none'],
      element: 'light',
      auraColor: 'gold',
      pose: 'guard',
      rarity: 'uncommon',
      skinTone: '#D8A878',
      hairColor: '#2C1810',
      eyeColor: '#5B4030',
    },
  },

  // ── Non-playable: VP of Engineering ──────────────────────────────────────
  {
    id: 'vp-engineering',
    title: 'VP of Engineering',
    rarity: 'epic',
    config: {
      race: 'elf',
      gender: 'male',
      body: 'average',
      hairStyle: 1,
      eyeStyle: 7,
      eyebrowStyle: 2,
      facialHair: 'goatee',
      hornStyle: 'none',
      suitVariant: 'three_piece',
      suitColor: 'navy',
      accessories: ['watch', 'glasses'],
      weapons: ['none'],
      element: 'lightning',
      auraColor: 'blue',
      pose: 'guard',
      rarity: 'epic',
      skinTone: '#E8D5C4',
      hairColor: '#D4C0A8',
      eyeColor: '#22AA55',
    },
  },

  // ── Non-playable: CTO ─────────────────────────────────────────────────────
  {
    id: 'cto',
    title: 'Chief Technology Officer',
    rarity: 'legendary',
    config: {
      race: 'tiefling',              // devil archetype
      gender: 'male',
      body: 'athletic',
      hairStyle: 0,
      eyeStyle: 8,
      eyebrowStyle: 3,
      facialHair: 'goatee',
      hornStyle: 'swept_back',
      suitVariant: 'three_piece',
      suitColor: 'burgundy',
      accessories: ['watch', 'crown'],
      weapons: ['none'],
      element: 'fire',
      auraColor: 'red',
      pose: 'guard',
      rarity: 'legendary',
      skinTone: '#8B0000',
      hairColor: '#000000',
      eyeColor: '#FF3300',
    },
  },
];
