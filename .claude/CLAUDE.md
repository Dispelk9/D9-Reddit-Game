# Claude Instructions

Read `.codex/AGENT.md` first — it is the authoritative source of truth for architecture, design decisions, and workflow. Everything in that file applies to Claude Code.

## Claude Code-Specific Behaviour

- Use `Read` and `Edit` tools directly; avoid `cat`/`sed`/`echo` shell commands for file access
- Run `npx tsc --noEmit` before every commit — zero errors required
- After every `git push`, run `npx devvit upload` to deploy to Devvit
- If the user needs to authenticate: suggest they type `! npm run login` in the prompt
- Keep implementation plans short and practical — act directly when the task is clear
- Preserve user changes; never revert a design decision recorded in `.codex/AGENT.md`

## Before Generating Code

- Check `.claude/rules/README.md` for path-scoped rules matching the files you're about to touch, not just the always-loaded ones — a glob mismatch (e.g. `frontend.md` only matches `.tsx`/`.jsx`/`.css`, not the Phaser `.ts` generator/scene files) means the rule silently won't apply.
- Check `.claude/skills/README.md` for a skill that already covers the task (e.g. `test-writer` for new functions, `refactor --diff` before committing) and invoke it instead of reimplementing its workflow ad hoc.
- Re-read `.codex/AGENT.md` when it's been a while — it's the architecture source of truth and changes as the game evolves.

## Memory System

Session memories are stored in:
`/home/vho/.claude/projects/-mnt-c-Users-VietHoang-Downloads-VM-shared-folder-Codebase-D9-Reddit-Game/memory/`

Check `MEMORY.md` there at the start of any session to restore context from prior work.

## Quick Reference — Most-Edited Files

| What | File |
|------|------|
| Map runner design | `src/client/phaser/builders/mapView.ts` |
| Map refresh + hero scroll | `src/client/phaser/refresh/views.ts` |
| Battle boss display | `src/client/phaser/refresh/battle.ts` |
| Floor/boss data | `src/shared/game/data/raidBosses.ts` |
| Energy / rewards | `src/shared/game/logic/progression.ts` |
| Deploy label randomisation | `src/client/phaser/handlers/navigation.ts` |
| Daily claim button | `src/client/phaser/builders/headerSettings.ts` |
| Layout constants | `src/client/phaser/scenes/GameSceneTypes.ts` |
| Scene fields | `src/client/phaser/scenes/GameScene.ts` |

## Docs to Read for New Features

- `ad/mechanic.md` — game mechanics reference
- `d9r-game/Readme.md` — full file tree + commands
- `src/shared/game/types.ts` — canonical type definitions

## Update Targets

- `Readme.md` (root) — for GitHub and development notes
- `d9r-game/Readme.md` — for all game functions, file tree, and commands
