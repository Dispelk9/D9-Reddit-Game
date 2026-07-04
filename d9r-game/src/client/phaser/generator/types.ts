export type Race =
  | 'human'
  | 'elf'
  | 'dwarf'
  | 'orc'
  | 'tiefling'
  | 'dragonborn'
  | 'halfling'
  | 'gnome';

export type Gender = 'male' | 'female' | 'nonbinary';

export type Body = 'slim' | 'average' | 'athletic' | 'heavy';

export type HornStyle =
  | 'none'
  | 'small_curved'
  | 'large_curved'
  | 'straight'
  | 'spiral'
  | 'ram'
  | 'swept_back';

export type EarStyle =
  | 'human'
  | 'elf_long'
  | 'elf_short'
  | 'round'
  | 'pointed'
  | 'drooping';

export type MagicElement =
  | 'none'
  | 'fire'
  | 'water'
  | 'earth'
  | 'air'
  | 'lightning'
  | 'shadow'
  | 'light'
  | 'arcane'
  | 'nature';

export type AuraColor =
  | 'none'
  | 'red'
  | 'orange'
  | 'yellow'
  | 'green'
  | 'blue'
  | 'indigo'
  | 'violet'
  | 'white'
  | 'black'
  | 'gold'
  | 'silver';

export type Accessory =
  | 'glasses'
  | 'monocle'
  | 'earring_left'
  | 'earring_right'
  | 'earrings_both'
  | 'necklace'
  | 'watch'
  | 'briefcase'
  | 'badge'
  | 'scarf'
  | 'hat_fedora'
  | 'hat_top'
  | 'crown'
  | 'headset'
  | 'ring';

export type Weapon =
  | 'none'
  | 'sword'
  | 'staff'
  | 'wand'
  | 'dagger'
  | 'axe'
  | 'bow'
  | 'shield'
  | 'tome'
  | 'pen'
  | 'laptop'
  | 'phone';

export type SuitVariant =
  | 'classic'
  | 'double_breasted'
  | 'three_piece'
  | 'turtleneck'
  | 'blazer_casual'
  | 'military'
  | 'robe'
  | 'armor_suit';

export type SuitColor =
  | 'charcoal'
  | 'navy'
  | 'black'
  | 'grey'
  | 'brown'
  | 'tan'
  | 'white'
  | 'burgundy'
  | 'forest_green'
  | 'royal_blue'
  | 'gold'
  | 'silver';

export type HeroRarity =
  | 'common'
  | 'uncommon'
  | 'rare'
  | 'epic'
  | 'legendary'
  | 'mythic';

// Combat-ready standing stance — drives arm angle so characters don't all
// stand identically straight (see pose.ts for the actual angle-per-stance table).
export type Stance = 'idle' | 'casual' | 'guard' | 'boxer';

export interface CharConfig {
  race: Race;
  gender: Gender;
  body: Body;
  hairStyle: number; // 0-19
  eyeStyle: number; // 0-9
  eyebrowStyle: number; // 0-9
  facialHair: 'none' | 'beard' | 'mustache' | 'goatee';
  hornStyle: HornStyle;
  suitVariant: SuitVariant;
  suitColor: SuitColor;
  accessories: Accessory[];
  weapons: Weapon[];
  element: MagicElement;
  auraColor: AuraColor;
  pose: Stance;
  rarity: HeroRarity;
  skinTone: string;
  hairColor: string;
  eyeColor: string;
}

export interface Skeleton {
  cx: number;
  headCy: number;
  headW: number;
  headH: number;
  neckBot: number;
  shoulderY: number;
  shoulderW: number;
  waistY: number;
  waistW: number;
  hipY: number;
  hipW: number;
  kneeY: number;
  ankleY: number;
  groundY: number;
  elbowY: number;
  handY: number;
  armW: number;
  legW: number;
}

export interface CharPalette {
  skin: string;
  skinMid: string;
  skinDark: string;
  skinLight: string;
  hair: string;
  hairDark: string;
  eye: string;
  suit: string;
  suitLight: string;
  suitDark: string;
  suitAccent: string;
  shirt: string;
  tie: string;
  outline: string;
}

export interface RoleConfig {
  id: string;
  title: string;
  config: CharConfig;
  rarity: HeroRarity;
}

export interface DrawableChar {
  config: CharConfig;
  render(ctx: CanvasRenderingContext2D): void;
}
