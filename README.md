# D9 Raid Keeper

A five-hero raid RPG built as a Reddit iframe app for the [Reddit Developer Hackathon](https://developers.reddit.com/). Powered by [Devvit](https://developers.reddit.com/docs) and [Phaser 3](https://phaser.io/).

---
## Where to play
prod:
https://www.reddit.com/r/d9rk/
dev:
https://www.reddit.com/r/d9r_game_dev/
## Quick Start

```bash
cd d9r-game
npm install

npm run login     # Devvit OAuth — opens a browser window
npm run dev       # live playtest with hot-reload on Reddit
npm run deploy    # type-check + upload to Reddit
```

> **Requires Node 22+** and a Reddit account with moderator access to a subreddit for playtesting.

---

## Repo Layout

```
D9-Reddit-Game/
├── d9r-game/     Devvit app — Phaser game, server, shared game logic
└── README.md     This file
```

See [d9r-game/README.md](d9r-game/README.md) for the full developer reference: commands, project structure, hero roster, boss rotation, battle system, save format, and stack.

---

## Changelog

### 2026-07-02 — Procedural corporate-fantasy character generator

- Replaced every hero and boss PNG with a fully procedural Canvas 2D generator (`client/phaser/generator/`, ~8,900 lines across 13 modules: races, hairstyles, faces, suits, accessories, magic-element effects, rarity shine). `generateAllCorporateSprites(scene)` builds all hero/boss/mini-boss textures at 512×512 in one pass during `PreloadScene`.
- Removed the 15 static hero/boss sprite PNGs from `public/assets/sprites/` (no longer loaded).
- Fixed heal skills always playing their effect at the boss position instead of the healed hero's slot; healed hero icons now flash green.

### 2026-07-01 — Battle transition polish, defeat timing, title screen version

- Simplified the battle transition to floor label + hero row + loading bar (dropped the hard-to-read node name, boss preview, and vs/divider row).
- Fixed the defeat modal appearing while the boss was still mid-attack-animation on a loss; it now waits for all attack cues to settle.
- Title screen now shows a live `v{package.json version}` label (top-left), injected at build time via `__APP_VERSION__` (Vite `define`) so it auto-updates on every `devvit upload --bump patch`.

### 2026-06-30 — HP carry-over, per-stat loot rarity bonuses

- Heroes now carry their exact HP (clamped to max) from one boss into the next on multi-encounter nodes, instead of resetting to full; dead heroes stay dead.
- Loot drops gained `extraStats`: rarity gates how many stats an item boosts (Common 1 · Rare 2 · Epic 3 · Legendary 4 · Mythic 5), rarity-weighted on drop.

### 2026-06-29 — TypeScript cleanup, ship-it community buff

- Fixed 38 TypeScript errors (stale unused imports, Phaser 3.90 API changes, strict-index-access defaults).
- Added a "ship it" community buff: commenting exactly `ship it` on the game post broadcasts +200 gold to all players on their next load (mirrors the existing `agile` → +10 energy buff).
- Fixed 3 post-review bugs: a `game.tsx` destructuring bug that corrupted game state on load, boost increments silently lost during the localSave/serverSave timestamp merge, and a stale `updatedAt` that caused the comment-gold award to be discarded.

### 2026-06-25 — Runner-style map, multi-boss floor 7, loot sell/equip

- Replaced the building-facade map with a horizontal side-scroller: the party's lead hero runs along a track, boss floors are obstacle blocks (green = cleared, orange = current, dark = locked). An intermediate horizontal swipe-carousel design was tried and replaced the same day — **do not revert to either the carousel or the building-facade map.**
- Added hidden **floor 7 — Executive Suite**: two encounters, each against 3 independent bosses at once, each with its own HP bar and attack sequence; tap a boss slot to target it.
- Added loot **sell** (convert to gold by rarity) and **equip** (up to 3 items per hero, equipped-only items count toward damage bonus).
- Removed the post-battle energy refund so a full 10 energy is spent per raid; randomised the deploy button label; showed item rarity on loot rows.

### 2026-06-24 — Codebase refactor: modular file structure

All source files are now under 500 lines. The three large monolithic files were split into focused modules:

- **`GameScene.ts`** (3929 → 470 lines) split into `scenes/GameSceneTypes.ts`, `builders/` (6 files: mapView, partyHelpView, headerSettings, raidBattle, overlays, heroesLoot), `refresh/` (battle, views), `handlers/` (actions, animations, navigation, transition).
- **`combat.ts`** (842 → 282 lines) split into `combatCalcs.ts`, `combatEffects.ts`, `combatBoss.ts`, `battleSetup.ts`; public API unchanged.
- **`game.tsx`** (870 → 356 lines) split into `components/uiComponents.tsx`, `battleComponents.tsx`, `heroComponents.tsx`, `viewComponents.tsx`.

Also fixed two bugs in the raid transition: black screen on second raid start (canvas texture removal invalidated live sprites), and boss invisible on floors 2+ (defeat animation alpha/position not reset between raids).

### 2026-06-24 — Energy refill timer, community agile boost, loot display & icons

- **Energy refill timer**: Energy regenerates at 1 per 3 minutes. A live countdown (`⚡ Next energy in M:SS`) shows in the Settings panel (inside the Energy tile) and in the party select view below the disabled Start button. Offline regen is applied server-side on load so players earn energy while away.
- **Community "agile" command**: Any player commenting `agile` on the game post triggers a global +10 Energy broadcast. Every player receives the bonus on their next session load with an in-game toast notification.
- **End-of-stage loot display**: The result overlay (RAID CLEARED / RAID FAILED) now shows a **LOOT FOUND** section listing each dropped equipment item with its icon, name, rarity, and damage bonus — appears between the rewards line and the next-boss preview.
- **Equipment icons in Loot page**: Each item now displays a unique emoji icon (💾 USB Debug Stick, ⌨️ Mechanical Keyboard, 💻 Company MacBook, 🪑 Standing Desk, 🧥 Noise-Canceling Hoodie, ✒️ Lucky Deploy Pen, 🔑 Root Access YubiKey) to the left of the item name in both the Loot view and the end-of-stage overlay.

### 2026-06-20 — Battle log, elite bosses, status effects, damage sprites

- Replaced hero-stats bar with a live **battle log panel** (7 events, color-coded by type: green/red/gold/gray); header shows active hero and alive count
- Level-up messages injected into battle log at battle end (`⭐ Hero leveled up!`)
- **Elite bosses** every 5 raid levels: +30% HP/ATK/MAG, gold aura, `⚡ ELITE` badge
- 5 rotating elite special debuff skills: Blinding Flash (blind), Mind Warp (confuse), Blood Rage (berserk), Void Silence (silence), Concussion (daze)
- **Status effect handling** in combat: daze skips turn; silence/berserk block skill/ult; berserk adds +50% ATK; confuse +32% miss chance; blind −28% accuracy
- Preloaded `Damage_effect.png` as 4×4 spritesheet (Fire / Thunder / Blizzard / Slash rows); role-matched frames play on hero actions and boss attacks
- Boss image shakes on damage; boss name displays elite skill icon
- Extended types: `BossSpecialEffectType`, `BossSpecialSkill`, `effectType`/`atkModifier` on `BattleStatusEffect`, `isElite`/`specialSkill` on `RaidBoss`

### 2026-06-19 — Phaser 3 rewrite + pixel art sprites

- Full client rewrite using **Phaser 3** replacing the previous HTML/CSS renderer
- Pixel art sprite sheets for heroes and bosses
- Devvit iframe integration cleaned up for the new Phaser scene graph

### 2026-06-18 — First MVP

- Core raid loop: 5-hero party vs. rotating boss roster
- Reddit Devvit iframe scaffold, shared game logic, server-side state via Redis
- Hero progression (EXP/level), skill unlocks, basic combat

###
Special thanks:
https://opengameart.org

Damage effects: https://www.patreon.com/cethiel