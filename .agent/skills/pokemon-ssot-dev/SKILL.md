---
name: pokemon-ssot-dev
description: Enforces SSOT v1.2 rules for the Pokemon Online Adventure MMORPG monorepo (181 Pokemon, 551 Moves, 127 Abilities, 18x18 Types, 60 TMs, 35 Move Tutor Scrolls, 8 BFS, 18 Elemental Outfits, 36 RLC-* Relics, Zero-P2W PvP Firewall, PC-Lead & Mobile-Parallel architecture).
---

# Pokemon MMORPG SSOT v1.2 Engineering Skill

Always follow these locked Single Source of Truth (SSOT) constraints when editing gameplay data, engines, server services, or client UIs:

1. **Data-Driven SSOT (`docs/plan/data/` -> `@pokemon/game-data`)**:
   - Never hardcode base stats, types, moves, abilities, or type effectiveness multipliers. Always import from `@pokemon/game-data`.
   - Rebuild compiled registries via `npm run compile:data` after updating source data.
2. **SSOT-1 (60 TMs + 35 Tutor Scrolls)**:
   - Only `TM01`..`TM60` exist as infinite-use TMs. Heavy moves (`Fire Blast`, `Blizzard`, `Thunder`, `Dig`, `Outrage`, `Psystrike`, etc.) live in the 35 Move Tutor Scrolls registry.
3. **SSOT-2 (18 Elemental Outfits + 6 Special Outfits)**:
   - 4 slots: `HEAD`, `BODY`, `LEGS_BOOTS`, `ACCESSORY_CLOAK`.
   - Set 2-piece `Bonus_gear`: `1.15` (Normal), `1.18` (16 elemental types), `1.20` (Bug).
   - Set 4-piece: biome immunity + hidden realm unlock + `+25%` Hidden Ability + `+1` Alpha/Shiny roll.
   - **Zero-P2W PvP Firewall**: Outfit stats MUST be `0%` in Ranked PvP (`WE-09`) and GvG (`WE-10`).
4. **SSOT-3 (12x World Clock)**:
   - `MORNING_06_10` (06:00-09:59), `DAY_10_18` (10:00-17:59), `DUSK_18_20` (18:00-19:59), `NIGHT_20_06` (20:00-05:59).
   - Espeon evolves `06:00-17:59`; Umbreon evolves `20:00-05:59`.
5. **SSOT-4 (8 Buddy Field Skills — No HM Slaves)**:
   - `BFS-01` Cut, `BFS-02` Flash, `BFS-03` Rock Smash, `BFS-04` Fly, `BFS-05` Surf, `BFS-06` Strength, `BFS-07` Waterfall, `BFS-08` Dive & Whirlpool. `Dig` is Tutor Scroll #15.
6. **SSOT-5 (Balance Locks)**:
   - PvP Ranked/GvG Season 1 allows Group A (`36 RLC-*`, 40 BP or free via Competitive Rental Box) with Relic Clause. Group B Competitive Held Items are enabled in PvE, Raid, Battle Tower, and Custom Sandbox OU 6v6.
   - `Heavy Fog` has NO `0.6x` Accuracy penalty.
   - `Mega Ring` unlocks after Hall of Fame (`MQ-24`).
7. **Server Authority & Anti-Dupe**:
   - All battle resolution, catch rolls, shiny/alpha rolls, quest reward grants (`reward_claim_token`), trades, and auction settlements execute strictly on `apps/server`.
