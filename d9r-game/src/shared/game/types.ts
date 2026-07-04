export type HeroRole =
  | 'Frontend'
  | 'Backend'
  | 'DevOps'
  | 'QA'
  | 'Security'
  | 'Data';

export type HeroRarity = 'Common' | 'Rare' | 'Epic' | 'Legendary' | 'Mythic';

export type EquipmentSlot = 'Weapon' | 'Armor' | 'Accessory';

export type StatBlock = {
  hp: number;
  atk: number;
  def: number;
  int: number;
  res: number;
  spd: number;
};

export const STAT_LABELS: Record<EquipmentStat, string> = {
  hp: 'HP',
  atk: 'ATK',
  def: 'DEF',
  int: 'INT',
  res: 'RES',
  spd: 'SPD',
  str: 'STR',
};

export type HeroSkill = {
  id: string;
  name: string;
  summary: string;
  power: number;
  kind: 'strike' | 'spell' | 'heal' | 'rally';
  accuracyBonus?: number;
  critBonus?: number;
  ipCost?: number; // Insanity Points required to use — defaults to DEFAULT_SKILL_IP_COST
  effect?: {
    target: 'boss' | 'party' | 'self';
    accuracyModifier?: number;
    evasionModifier?: number;
    duration: number;
  };
};

export type HeroSkillUnlock = {
  level: number;
  skill: HeroSkill;
};

export type HeroPose =
  | 'idle'
  | 'walk1'
  | 'walk2'
  | 'attack'
  | 'cast'
  | 'hit'
  | 'ko'
  | 'victory';

export type BossSpecialEffectType =
  | 'confuse'
  | 'blind'
  | 'berserk'
  | 'silence'
  | 'daze'
  | 'rage'
  | 'fortify'
  | 'precision'
  | 'evade';

export type BossSpecialSkill = {
  name: string;
  icon: string;
  effectType: BossSpecialEffectType;
  target: 'single' | 'party' | 'self';
  duration: number;
};

export type BattleStatusEffect = {
  id: string;
  name: string;
  effectType?: BossSpecialEffectType;
  accuracyModifier?: number;
  evasionModifier?: number;
  atkModifier?: number;
  defModifier?: number;
  duration: number;
};

// Dota-style primary attribute — governs which class-specific bonuses a hero gets
// from leveling and gear (see getScaledStats/buildBattleHero in progression/battleSetup).
export type HeroClass = 'STR' | 'INT' | 'SPD';

export type HeroTemplate = {
  id: string;
  name: string;
  title: string;
  role: HeroRole;
  rarity: HeroRarity;
  heroClass: HeroClass;
  icon: string;
  spriteFrame: number;
  stats: StatBlock;
  skill: HeroSkill;
  secondarySkill: HeroSkill;
  skillUnlocks?: HeroSkillUnlock[];
  ultimate: HeroSkill;
};

export type HeroProgress = {
  heroId: string;
  level: number;
  exp: number;
  rarity?: HeroRarity;
  starLevel?: number; // 0–10, unlocked after max rarity via gem upgrades
};

// 'str' is a Dota-style raw attribute, not a StatBlock battle stat — it only takes
// effect via class-specific conversion (STR-class heroes: +1 atk per point; see
// buildBattleHero in battleSetup.ts).
export type EquipmentStat = keyof StatBlock | 'str';

export type EquipmentItem = {
  id: string;
  name: string;
  slot: EquipmentSlot;
  rarity: HeroRarity;
  stat: EquipmentStat;
  bonus: number;
  bonusLevel?: number;   // 0–10 token upgrades applied
  extraStats?: Partial<Record<EquipmentStat, number>>; // secondary/tertiary stat bonuses (Rare+)
};

export type PlayerSave = {
  version: 1;
  username: string;
  gold: number;
  gems: number;
  energy: number;
  energyRefillAt: string | null;      // ISO timestamp for when next +1 energy is due
  lastCommunityBoostAt: string | null; // ISO timestamp of last community "agile" boost received
  lastShipItAt: string | null;          // ISO timestamp of last community "ship it" gold boost
  raidTokens: number;
  heroes: HeroProgress[];
  party: string[];
  inventory: EquipmentItem[];
  equippedLoot?: Record<string, string[]>; // heroId → [itemId, itemId, itemId] (max 3)
  raidLevel: number;
  totalRaidDamage: number;
  bestRaidDamage: number;
  dailyClaimedAt: string | null;
  updatedAt: string;
};

export type RaidNode = {
  id: string;
  level: number;
  bossId: string;
  name: string;
  title: string;
  summary: string;
  minBattles: number;
  maxBattles: number;
  isHiddenFloor?: boolean;
};

export type RaidBossTemplate = {
  id: string;
  name: string;
  title: string;
  icon: string;
  spriteKey: string;
  spriteFrame?: number;
  stats: StatBlock & {
    countdown: number;
  };
  attackName?: string;
  specialSkill?: BossSpecialSkill;
  specialSkills?: BossSpecialSkill[];
};

export type RewardBundle = {
  gold: number;
  gems: number;
  energy: number;
  raidTokens: number;
  exp: number;
  equipment: EquipmentItem[];
};

export type BattleHero = {
  id: string;
  name: string;
  title: string;
  role: HeroRole;
  rarity: HeroRarity;
  icon: string;
  spriteFrame: number;
  level: number;
  maxHp: number;
  hp: number;
  atk: number;
  def: number;
  int: number;
  res: number;
  spd: number;
  charge: number;
  ip: number;
  maxIp: number;
  heroClass: HeroClass;
  isDefending?: boolean;
  skill: HeroSkill;
  skillOptions: HeroSkill[];
  ultimate: HeroSkill;
  statusEffects: BattleStatusEffect[];
};

export type RaidBoss = {
  id: string;
  name: string;
  title: string;
  icon: string;
  spriteKey: string;
  spriteFrame?: number;
  maxHp: number;
  hp: number;
  atk: number;
  def: number;
  int: number;
  res: number;
  spd: number;
  countdown: number;
  statusEffects: BattleStatusEffect[];
  isElite?: boolean;
  attackName?: string;
  specialSkill?: BossSpecialSkill;
  specialSkills?: BossSpecialSkill[];
  sideSprites?: Array<{ spriteKey: string; spriteFrame?: number }>;
};

export type BattleLogEntry = {
  id: string;
  tone: 'hero' | 'boss' | 'reward' | 'system';
  message: string;
  attackName?: string;
  effectType?: BossSpecialEffectType;
  targetHeroIds?: string[];
};

export type BattleStatus = 'active' | 'won' | 'lost';

export type BattleState = {
  status: BattleStatus;
  heroes: BattleHero[];
  boss: RaidBoss;
  bossList?: RaidBoss[];    // all bosses for hidden floor multi-boss; boss === bossList[activeBossIndex]
  activeBossIndex?: number; // index into bossList of the currently targeted boss
  activeHeroIndex: number;
  round: number;
  totalDamage: number;
  logs: BattleLogEntry[];
  raidLevel: number;
  encounterIndex: number;
  encounterCount: number;
};

export type BattleAction = 'attack' | 'skill' | 'ultimate' | 'defend';
