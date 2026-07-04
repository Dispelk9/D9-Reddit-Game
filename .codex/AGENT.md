# Agent Instructions

Read `ad` folder for all `.md` instructions before starting any work.

## Project Context

**D9 Raid Keeper** — a Reddit hackathon RPG running inside a Devvit custom-post iframe.
Priority: playable, demo-ready, mobile-friendly. Ship over architect.

- Stack: **Phaser 3** (game canvas) · **React 19** (splash card) · **Devvit** (Reddit platform) · **tRPC** (client↔server) · **Redis** (persistence)
- Working directory for all game code: `d9r-game/`
- Shared game logic lives in `src/shared/` (runs on both client and server)
- All Phaser rendering lives in `src/client/phaser/`

## Deploy Workflow

After every meaningful change:

```bash
# 1. Type-check (must pass — zero errors)
npx tsc --noEmit

# 2. Build
npm run build

# 3. Commit & push
git add <files>
git commit -m "..."
git push

# 4. Upload to Devvit (always run after push)
npx devvit upload
```

`npx devvit upload` requires an authenticated Devvit token (`npm run login` if missing).

## Codex Quick-Start

Fresh session setup — run these first:

```bash
cd d9r-game
npm install
npx tsc --noEmit   # confirm baseline is clean
```

Then read: `.codex/AGENT.md`, `ad/mechanic.md`, `d9r-game/Readme.md`.

## Claude Code Quick-Start

- Read memory at `/home/vho/.claude/projects/.../memory/MEMORY.md` for session context
- Use `Read` + `Edit` tools directly — no need to `cat` files
- Run `npx tsc --noEmit` before any commit
- After push, always run `npx devvit upload`

---

## Current Architecture Snapshot (2026-06-25)

### Map Screen — Runner Style
The corporate map is a **side-scrolling runner** (Chrome dino game style):
- Hero sprite (first party member) runs along a neon-lit cityscape track
- Each boss floor is an **obstacle block** with a mini boss sprite above it
- `refreshMap` auto-scrolls the container so the hero stays at ~26% from the left
- Boss obstacles: green = cleared · orange border = current floor · dark = locked
- Tap an accessible obstacle → `openPartySelect(level)`
- **Do NOT revert to carousel or building-facade designs** — both were rejected

### Key Game Files

```
src/client/phaser/
├── scenes/
│   ├── GameScene.ts          Core Phaser scene class — fields, create(), update(), stubs
│   ├── GameSceneTypes.ts     Types, layout constants, HERO_SPRITE_CONFIG layout
│   └── BootScene.ts          Asset loading, HERO_SPRITE_CONFIG definition
├── builders/
│   ├── mapView.ts            buildTitleView, buildMapView (runner track)
│   ├── headerSettings.ts     buildHeader, buildSettingsPanel, daily-claim button
│   └── raidBattle.ts         buildRaidView, buildSideBossSprites
├── refresh/
│   ├── views.ts              refreshMap (runner scroll), refreshPartySelect, refreshLoot, refreshHeroes
│   └── battle.ts             refreshBoss (multi-boss support), refreshHeroSlots
├── handlers/
│   ├── navigation.ts         openPartySelect (randomised deploy label), setView
│   └── animations.ts         animateBossDefeat, float numbers, skill banners
└── constants.ts              W, H, PAD, FONT, COLORS, RARITY_COLOR

src/shared/game/
├── types.ts                  RaidBoss (sideSprites), RaidNode (isHiddenFloor), etc.
├── data/
│   ├── raidBosses.ts         RAID_NODES (7 floors), BOSS_SPRITE_FRAMES, getBossAppearance
│   └── heroes.ts             HEROES, STARTER_PARTY, HERO_SPRITE_CONFIG shapes
└── logic/
    ├── progression.ts        createBattleRewards (energy: 0 — no post-battle energy reward)
    ├── battleSetup.ts        createRaidBoss — hidden floor multi-boss formation
    └── combat.ts             turn resolution
```

### Hidden Floor 7
- Unlocked after all 6 regular bosses cleared (`raidLevel > 6`)
- Shows as `???` / `F?` on the map until accessible
- Two multi-boss battles: bosses 1-2-3 then 4-5-6 in formation
- `createRaidBoss` in `battleSetup.ts` handles the multi-boss path via `sideSprites`

### Energy System
- `ENERGY_COST = 10` per raid (in `GameSceneTypes.ts`)
- **No energy reward after battle** — `energy: 0` in `createBattleRewards` (progression.ts)
- Regen: 1 energy per 3 minutes (`ENERGY_REGEN_MS`)

### Deploy Button Labels (randomised)
Chosen randomly in `openPartySelect()` from:
- "Start Refinement", "Join Daily Standup", "Start Alignment Sync", "Join Quick Sync"

---

## Working Principles

- Keep changes scoped to the current task — no opportunistic refactors
- Preserve user changes; never revert intentional design decisions listed above
- Follow the existing file/function naming conventions
- Do not commit `.codex/`, `.claude/`, `.agents/`, editor state, secrets, or env files

## Game and UX Priorities

- Readable game state at a glance — mobile-first, fits 430×760 viewport
- Clear feedback for every player action
- Text labels must fit at common mobile sizes (test at 430px wide)
- Use `FONT.sans` for UI text, `FONT.emoji` for emoji-heavy strings

## Engineering Guidelines

- Use `rg` (ripgrep) for codebase searches
- Run `npx tsc --noEmit` to verify types; zero errors required before commit
- 500-line limit per `.ts`/`.tsx` file — split by responsibility when reached
- Keep public APIs and shared types explicit in `src/shared/game/types.ts`

## File Size Rule — 500-Line Limit

No source file may exceed 500 lines. When a file reaches this limit:

1. Identify natural split points (builders vs. refresh vs. handlers)
2. Create new files in a logical sub-folder (`builders/`, `refresh/`, `handlers/`)
3. Extract functions as named exports; use `import type { GameScene }` to avoid circular imports
4. Replace original with thin stubs; keep public API unchanged
5. Run `npx tsc --noEmit` to confirm zero errors
6. Update `d9r-game/Readme.md` "Where to Find What" tree

### Phaser scene split pattern
```
scenes/GameScene.ts          core class, fields, create(), update(), setView()
scenes/GameSceneTypes.ts     local types + layout constants
builders/mapView.ts          buildTitleView, buildMapView (runner)
builders/headerSettings.ts   buildHeader, buildSettingsPanel
refresh/battle.ts            refreshBoss, refreshHeroSlots, refreshBattleLog
refresh/views.ts             refreshMap, refreshPartySelect, refreshLoot, refreshHeroes
handlers/actions.ts          handleAction, spawnEffectSprite, animateBossDefeat
handlers/navigation.ts       handleStartRaid, openPartySelect, showDetail
```

## Before Finishing Work

1. Run `npx tsc --noEmit` — must be zero errors
2. Run `npm run build` — must succeed
3. Commit with a clear message describing what changed and why
4. Run `git push`
5. Run `npx devvit upload`
6. Update `d9r-game/Readme.md` if files were added or commands changed
