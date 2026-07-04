# D9 Raid Keeper — App Documentation

Full technical reference for the `d9r-game` Devvit app.

---

## Requirements

- **Node 22+** — verify with `node -v`
- **Devvit CLI** — installed via `npm install` inside `d9r-game/`
- A Reddit account with **moderator access** to a subreddit (required for playtesting)

---

## Commands

All commands run from inside `d9r-game/`.

```bash
npm install           # install dependencies
npm run login         # Devvit OAuth — opens browser
npm run dev           # live playtest on Reddit (hot-reload)
npm run deploy        # type-check + lint + upload
npm run launch        # deploy + devvit publish (public)
npm run type-check    # TypeScript only
npm run lint          # ESLint only
npm run build         # Vite production build (no upload)
npm run prettier      # auto-format source files
```

---

## Where to Find What

```
d9r-game/
├── public/
│   └── assets/
│       ├── backgrounds/
│       │   ├── Battle-background-hazy-hills-files/PNG/
│       │   │   ├── battle-background-sunny-hillsx4.png   Fallback battle stage BG
│       │   │   └── HUD.png                               Action bar overlay
│       │   └── offices/offices.png   3×2 spritesheet (512×512/frame) — per-floor backdrops
│       ├── effects/
│       │   ├── Attack_Effect/            3 alternates + Classic, 30 frames each — hero/boss strikes
│       │   ├── CosmicTimeMagicEffect/    25 frames — hero skill casts
│       │   ├── Fireball_Effect_2/        24 frames — fire skill
│       │   ├── LightEffects/             25 frames — light skill + boss strike
│       │   └── Water_Effect/             5 sub-folders × 5 frames — water skill
│       │       (all loaded as flip-book sequences by scenes/BootScene.ts; no static hero/boss
│       │        sprite PNGs remain — that art is generated procedurally, see generator/ below)
│       └── screens/
│           ├── title_screen.png
│           └── title_screen_fast.webp   Lightweight title preview shown while PreloadScene loads
│
└── src/
    ├── client/
    │   ├── game.ts               Phaser entry point (Scale.FIT 430×760, mounts Boot → Preload → Game)
    │   ├── game.html             Game iframe shell
    │   ├── game.tsx              React game UI (App component, view shell, handlers)
    │   ├── splash.tsx            Reddit feed card (React only, no Phaser)
    │   ├── index.css
    │   ├── global.ts             `declare module '*.css'`
    │   ├── module.d.ts           `*.png`/`*.jpg` module declarations + `__APP_VERSION__`
    │   │                         (injected at build time from package.json, see vite.config.ts)
    │   ├── components/
    │   │   ├── uiComponents.tsx  StatTile, CurrencyTile, shared helpers + FloatEvent type
    │   │   ├── battleComponents.tsx  HeroSprite, BossSprite, ActiveHeroStats
    │   │   ├── heroComponents.tsx    CompactHeroCard, HeroDetailSheet
    │   │   └── viewComponents.tsx    RaidView, HeroesView, LootView (full view JSX)
    │   ├── keeper/api.ts         Save/load helpers (Redis + localStorage fallback)
    │   └── phaser/
    │       ├── constants.ts      Layout constants (W, H, PAD), colour palette,
    │       │                     COLORS, FONT, ROLE_COLOR, RARITY_COLOR
    │       ├── generator/        Procedural corporate-fantasy character generator (Canvas 2D,
    │       │   │                 ~9K lines across 13 modules) — replaced all hero/boss PNGs
    │       │   ├── index.ts          Public API: generateAllCorporateSprites(scene) builds every
    │       │   │                     hero/boss/mini-boss texture (512×512, LINEAR-filtered) in one pass
    │       │   ├── factory.ts        createRole(), drawCharacter(), createCharCanvas() — draw-order compositor
    │       │   ├── roles.ts          31 role configs mapping sprite keys → race/gender/body/outfit
    │       │   ├── types.ts          CharConfig, Skeleton, CharPalette, RoleConfig
    │       │   ├── rand.ts           Mulberry32 seeded RNG for deterministic generation
    │       │   ├── colors.ts         Skin/hair/eye palettes, per-role suit colour maps
    │       │   ├── body.ts           Skeleton builder + race/gender/body-type shapes
    │       │   ├── hair.ts           20 hairstyles (back + front layers)
    │       │   ├── face.ts           10 eye styles, 10 brow styles, nose/mouth/facial hair
    │       │   ├── ears.ts           Human/Elf/Dwarf ears + 5 horn variants (Devil race)
    │       │   ├── suits.ts          5 suit variants (formal/executive/security/engineering/tactical)
    │       │   ├── accessories.ts    12 accessories + 4 weapons
    │       │   └── effects.ts        6 magic elements, aura glow, rarity shine (common → legendary)
    │       ├── heroSpriteGen.ts, miniBossSpriteGen.ts, heroes/*.ts
    │       │                     Legacy hand-drawn pixel-art canvas generator, superseded by
    │       │                     generator/ above — no longer wired into any scene, kept for reference
    │       ├── scenes/
    │       │   ├── BootScene.ts       Splash + title-preview loader; also defines EFFECT_ASSETS,
    │       │   │                      SEQ_ASSETS, and EFFECT_SEQUENCES (flip-book frame lists)
    │       │   │                      consumed by handlers/animations.ts
    │       │   ├── PreloadScene.ts    Loads battle backgrounds + effect sequences, calls
    │       │   │                      generateAllCorporateSprites(this), hands off to Game
    │       │   ├── GameScene.ts       Core scene: create(), update(), setView(),
    │       │   │                      refreshAll(), showNotification(), thin method stubs
    │       │   └── GameSceneTypes.ts  All local types (View, HeroSlotRef, MapNodeRef…)
    │       │                          and layout constants (STAGE_W, BOSS_AREA_W…)
    │       ├── builders/              UI construction — called once in create()
    │       │   ├── mapView.ts         buildTitleView, buildMapView (runner-style side-scroller),
    │       │   │                      drawMapPath, getMapNodePositions
    │       │   ├── partyHelpView.ts   buildPartyView, buildHelpView
    │       │   ├── headerSettings.ts  buildHeader, buildSettingsPanel,
    │       │   │                      toggleSettingsPanel, refreshDailyAction
    │       │   ├── raidBattle.ts      buildRaidView, buildBattleField, buildBossInfoBar, buildBossSprite,
    │       │   │                      buildSideBossSprites (multi-boss floor 7), buildHeroGrid, buildBattleLog
    │       │   ├── overlays.ts        buildResultOverlay, buildSkillChoiceOverlay,
    │       │   │                      buildNewGameConfirmOverlay
    │       │   └── heroesLoot.ts      buildHeroesView, buildHeroCard, buildDetailSheet, buildLootView,
    │       │                          EQUIPMENT_ICONS / getEquipmentIcon
    │       ├── refresh/               State-to-UI sync — called on data change
    │       │   ├── battle.ts          refreshBoss, refreshHeroSlots,
    │       │   │                      refreshButtons, refreshBattleLog
    │       │   └── views.ts           refreshHeader, refreshMap, refreshPartySelect,
    │       │                          refreshRaid, refreshRaidPanel, refreshResultOverlay,
    │       │                          refreshHeroes, refreshLoot
    │       └── handlers/              User action + scene-transition logic
    │           ├── actions.ts         handleAction, handleHeroAction, getNewBossAttackCues,
    │           │                      playBossAttackCues
    │           ├── animations.ts      showBossAttackBanner, showHeroSkillBanner,
    │           │                      animateBossDefeat, spawnEffectSprite, spawnEffectSequence,
    │           │                      spawnFloat, animateActiveHeroAction
    │           ├── navigation.ts      handleContinue, confirmNewGame, openPartySelect, showDetail,
    │           │                      openSkillChoice, handleStartRaid, handleSellLoot,
    │           │                      handleEquipLoot, moveMapSelection, showLootDetail
    │           └── transition.ts      showBattleTransition (heroes + loading bar overlay)
    │
    ├── server/
    │   ├── index.ts              Devvit app entry + Hono router
    │   ├── core/post.ts          createPost() — submits the custom game post via reddit.submitCustomPost
    │   └── routes/
    │       ├── api.ts            /api/keeper, /api/raid — Redis save/load + community raid endpoints
    │       ├── menu.ts           Reddit moderator menu actions
    │       ├── forms.ts          Devvit form handlers
    │       └── triggers.ts       Devvit event triggers (on-comment-submit: gold, "agile", "ship it")
    │
    └── shared/
        ├── api.ts                Request/response types shared by client + server (Keeper + Raid)
        └── game/
            ├── types.ts          All TypeScript types:
            │                     PlayerSave, BattleHero, RaidBoss, HeroSkill,
            │                     BattleStatusEffect, BattleLogEntry, BattleState,
            │                     BossSpecialEffectType, BossSpecialSkill
            ├── validators.ts     Save-data schema validation (called on load)
            ├── data/
            │   ├── heroes.ts     HEROES[] + STARTER_PARTY — assembles the 6 templates below
            │   ├── heroes/       One file per hero: frontendDeveloper.ts, backendDeveloper.ts,
            │   │                 devopsEngineer.ts, qaTester.ts, securityEngineer.ts, dataEngineer.ts
            │   ├── raidBosses.ts RAID_BOSSES[], RAID_NODES[] (incl. hidden floor 7), getBossAppearance(),
            │   │                 isEliteBoss(), getEliteSkill() — assembles the 6 templates below
            │   ├── bosses/       One file per boss: productOwner.ts, projectManager.ts, techLead.ts,
            │   │                 engineeringManager.ts, directorOfEngineering.ts, cco.ts
            │   └── equipment.ts  Loot drop pool
            └── logic/
                ├── combat.ts       Public API: resolveHeroAction(), getActiveHero(),
                │                   canUseSkill/Ultimate(), hero resolution helpers.
                │                   Re-exports MAX_LOGS + createBattleState.
                ├── combatCalcs.ts  Pure math: getDamage(), getMissChance(),
                │                   getCritChance(), createLogEntry(), addLog()
                ├── combatEffects.ts Status-effect logic: createStatusEffect(),
                │                   addStatusEffect(), tickBattleEffects(),
                │                   applySkillEffect()
                ├── combatBoss.ts   Boss turn: resolveSingleBossAttack(),
                │                   resolveEliteBossSkill(), resolveBossTurnPhase() — multi-boss aware
                │                   (independent HP per boss via BattleState.bossList)
                ├── battleSetup.ts  State init: buildBattleHero(), createRaidBoss(), createBattleState()
                │                   (carryHeroes option preserves HP across multi-encounter nodes)
                └── progression.ts  Levelling, upgrade costs, daily rewards,
                                    rarity-weighted loot rewards (extraStats)
```

---

## Hero Roster

Six developer heroes — each maps to a spritesheet frame and has a unique role skill:

| Hero                | Role     | Frame | Rarity    | Base Skill      | Skill unlocks at |
| ------------------- | -------- | ----- | --------- | --------------- | ---------------- |
| Frontend Developer  | Frontend | 0     | Rare      | CSS Cascade     | Lv 6, Lv 17     |
| Backend Developer   | Backend  | 1     | Rare      | Endpoint Strike | Lv 7, Lv 19     |
| DevOps Engineer     | DevOps   | 2     | Epic      | Pipeline Shield | Lv 8, Lv 20     |
| QA Tester           | QA       | 3     | Rare      | Regression Shot | Lv 8, Lv 18     |
| Security Engineer   | Security | 4     | Epic      | Firewall Bash   | Lv 9, Lv 21     |
| Data Engineer       | Data     | 5     | Legendary | ETL Mend        | Lv 10, Lv 22    |

Stats scale per level: `base × (1 + (level − 1) × 0.085)`.
Upgrade cost: `75 + level × 45` gold.

---

## Map

The Corporate Tower map is a horizontal side-scroller (`builders/mapView.ts`):

- The first party member's hero sprite runs along a dark cityscape track; each boss floor
  is an obstacle block with a mini-boss sprite above it.
- `refreshMap` (`refresh/views.ts`) scrolls the container to keep the hero at 26% of screen
  width and tweens the hero to the correct track position as raid progress advances.
- Boss obstacles are colour-coded: green = cleared, orange = current, dark = locked; tap to deploy.
- **Floor 7 — Executive Suite (hidden)** unlocks after all 6 story bosses are cleared: two
  encounters, each pitting the party against three independent bosses at once (see
  [Multi-boss floor 7](#boss-turn) below).

> Earlier map designs (a building-facade layout, then a horizontal swipe carousel) were both
> tried and rejected — do not revert to either.

---

## Battle System

### Actions
- **Attack** — basic damage, fills the gold LB (Limit Break) charge.
- **Skill** — level-aware role action; 3-turn cooldown after use (button shows `CD:N`).
- **Ult** — unlocks when LB charge hits 100%. High-damage or party-wide effect.

### Accuracy & crits
- Attacks can miss; miss chance scales with speed gap and active debuffs.
- Crit chance scales with `SPD`.
- Some skills add `accuracyBonus` or `critBonus`; some apply evasion/accuracy modifiers.

### Status effects (from elite bosses)
| Effect | Target | Game behaviour |
|---|---|---|
| **Daze** | Hero | Hero loses their full turn; boss immediately gets a turn |
| **Silence** | Hero | Skill/Ult actions fall back to basic attack; logged in battle log |
| **Berserk** | Hero | +50% physical ATK multiplier; Skill/Ult blocked |
| **Confuse** | Hero | +32% miss penalty added to miss chance roll |
| **Blind** | Hero | −28% `accuracyModifier` on the hero's status effect stack |
| **Rage** | Boss | Boss ATK × 1.4 for normal attacks while active |
| **Fortify** | Boss | Boss DEF and RES × 1.35; heroes deal less damage |
| **Precision** | Boss | +35% boss accuracy; boss attacks miss far less often |
| **Evade** | Boss | +30% boss evasion; hero attacks miss more often |

### Boss turn
- **Countdown** ticks down by 1 each round.
- At countdown = 0: normal boss uses **Thread Quake** (party AoE spell); elite boss uses its **special debuff skill** instead.
- Countdown resets to 4 after the special.
- **Multi-boss floor 7**: the hidden Executive Suite floor pits the party against 3 independent
  bosses at once (`BattleState.bossList`), each with its own HP bar, skills, and attack sequence.
  Tap a boss slot to target it (amber ring marks the selection); defeated bosses render at 30% alpha.

### Battle log (bottom panel)
- Displays the last 5 events (newest first) with tone-coded colours.
- Green = hero action · Red = boss action · Gold = reward/level-up · Gray = system.
- Header shows the active hero name, heroes alive count, and current round.
- Level-up notifications (⭐ Hero leveled up!) appear when the battle ends.

### Visual effects
- Float numbers: red = damage taken, blue = heal, yellow ⚡ = ultimate.
- Effect sprite (procedural sequence, see `handlers/animations.ts`) flashes over the boss when
  a hero acts, and over the hero slot when the boss attacks or debuffs.
- Boss image shakes when it takes damage.
- **Boss skill banner** — red banner with the boss's skill name appears before each boss attack.
- **Hero skill banner** — blue banner with the hero's skill/ultimate name appears before the hero acts; the attack resolves after the banner fades (~400 ms delay).
- **Battle transition** — deploying into a raid shows the floor label, the party's hero sprites, and a loading bar (`handlers/transition.ts`); the defeat/victory modal is deferred until all boss attack animations finish.

#### Hero → effect mapping
| Hero                | Basic attack sequence            | Skill effect              |
| ------------------- | --------------------------------- | -------------------------- |
| Frontend Developer  | `hero-atk-frontend-developer`     | Fire (`skill-fire`)        |
| Backend Developer   | `hero-atk-backend-developer`      | Cosmic 1                   |
| DevOps Engineer     | `hero-atk-devops-engineer`        | Light (`skill-light`)      |
| QA Tester           | `hero-atk-qa-tester`              | Cosmic 2                   |
| Security Engineer   | `hero-atk-security-engineer`      | Cosmic 4 (default strike)  |
| Data Engineer       | `hero-atk-data-engineer`          | Cosmic 3 / Water           |

---

## Community Comments

Commenting on the game's Reddit post is a passive way to contribute to your run. All three
triggers fire server-side via Devvit's `on-comment-submit` event (`src/server/routes/triggers.ts`)
— no in-game action needed.

| Trigger                       | Effect                                                              |
| ------------------------------ | -------------------------------------------------------------------- |
| Any comment                     | **+300 gold**, credited to the commenter's save in Redis immediately |
| Comment body is exactly `agile`   | **+10 Energy**, broadcast to every player on their next session load, with an in-game toast |
| Comment body is exactly `ship it` | **+200 gold**, broadcast to every player on their next session load |

Comment body match is trimmed and case-insensitive.

---

## Community Raid

Every run contributes damage to a **shared weekly boss** visible on the Corporate Tower map.

### How it works
- After a solo raid ends (win or loss), the total run damage is submitted to the community pool via `POST /api/raid/damage`.
- The community boss has a large HP pool (50 K – 1.5 M depending on the week) shared by all players.
- When the community boss reaches 0 HP, all players receive a victory notification and the boss resets to the next boss in the cycle.
- A per-run damage cap (100 K) prevents single runs from dominating.

### Weekly cycle (6 bosses)
| Week | Boss                   | HP Pool   |
| ---- | ---------------------- | --------- |
| 1    | Product Owner          | 50,000    |
| 2    | Project Manager        | 150,000   |
| 3    | Tech Lead              | 300,000   |
| 4    | Engineering Manager    | 600,000   |
| 5    | Director of Engineering| 1,000,000 |
| 6    | CCO                    | 1,500,000 |

Week = ISO week number of the year mod 6 (cycles continuously).

### Map panel
The Corporate Tower map shows a live community panel at the top:
- Current boss name + ISO week
- HP bar (red, percentage remaining)
- Your personal damage this week
- Top contributor name + damage (🏆)

### Server endpoints
| Method | Path                | Description                                  |
| ------ | ------------------- | -------------------------------------------- |
| GET    | `/api/raid`         | Returns current boss HP, week, top-10 list  |
| POST   | `/api/raid/damage`  | Body: `{ damage: number }` — adds to pool, returns updated status + `bossKilled` flag |

### Redis keys
| Key                       | Type        | Contents                                  |
| ------------------------- | ----------- | ----------------------------------------- |
| `raid:week`               | string      | Current ISO week key (e.g. `2025-22`)    |
| `raid:boss`               | hash        | `{ bossIndex, hp, hpMax }`               |
| `raid:leaderboard:<week>` | sorted set  | username → cumulative damage this week   |
| `raid:user:<week>:<user>` | string      | Individual user damage for the week      |

---

## Currency

| Currency | Earned from               | Used for                  |
| -------- | ------------------------- | ------------------------- |
| Gold     | Raid damage               | Hero upgrades             |
| Gems     | Daily rewards, milestones | —                         |
| Energy   | Daily rewards             | Starting raids (costs 10) |
| Tokens   | Raid victories            | —                         |

---

## Progression

- **Daily reward** — claimable once per UTC day; gives gold, gems, and energy.
- **Equipment** — drops on raid victory; rarity-weighted, up to 8 items shown in Loot view.
  Rarity gates how many stats an item boosts: Common 1 · Rare 2 · Epic 3 · Legendary 4 · Mythic 5 (all).
- **Loot sell/equip** — each item can be sold for gold (rate scales with rarity) or equipped;
  each hero can hold up to 3 items, and equipping re-equips an item from whichever hero
  currently has it. `getLootDamageBonus` only counts a hero's *equipped* items.
- **Hero EXP** — party members gain EXP proportional to raid damage dealt.
- **Skill upgrades** — each hero has 2 skill unlock levels; the Detail sheet shows the next unlock.
- **HP carry-over** — on multi-encounter nodes (elite floors, hidden floor 7), heroes carry their
  exact HP from one boss into the next instead of resetting to full.

---

## Save Format

Saves stored in **Devvit Redis** under the player's username. `localStorage` used as fallback in dev mode. Schema validated on load in `validators.ts`.

| Field             | Type              | Notes                        |
| ----------------- | ----------------- | ---------------------------- |
| `version`         | `1`               | Schema version for migration |
| `raidLevel`       | `number`          | Current boss tier            |
| `energy`          | `number`          | Costs 10 per raid            |
| `heroes`          | `HeroProgress[]`  | Per-hero level + EXP         |
| `party`           | `string[]`        | Active hero IDs              |
| `inventory`       | `EquipmentItem[]` | Dropped gear                 |
| `bestRaidDamage`  | `number`          | Personal best                |
| `totalRaidDamage` | `number`          | Lifetime total               |
| `dailyClaimedAt`  | `string \| null`  | ISO timestamp of last claim  |

---

## Stack

| Layer       | Tech                                 |
| ----------- | ------------------------------------ |
| Platform    | Devvit 0.13                          |
| Game Engine | Phaser 3.90                          |
| Feed Card   | React 19 (splash only)               |
| Build       | Vite 8                               |
| Server      | Hono on Devvit web                   |
| Storage     | Devvit Redis + localStorage fallback |
| Language    | TypeScript 6                         |
