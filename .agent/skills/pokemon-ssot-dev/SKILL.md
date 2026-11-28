---
name: pokemon-ssot-dev
description: Enforces SSOT v2.0 rules for the Pokemon Online Adventure MMORPG monorepo (1,025 Pokemon across Gen 1-9, 326 Alternate Forms, 816 Moves, 313 Abilities, 18x18 Types, 100 TMs, 50 Move Tutor Scrolls, 8 BFS, 91 Megas, 18 Z-Crystals, Dynamax/G-Max, Terastallize, 216 Zones across all 9 regions, Zero-P2W PvP Ranked Firewall vs Full-Gimmick PvP Custom).
---

# Pokemon MMORPG SSOT v2.0 Engineering Skill

Always follow these locked Single Source of Truth (SSOT) constraints when editing gameplay data, engines, server services, or client UIs:

1. **Data-Driven SSOT (`docs/plan/data/` -> `@pokemon/game-data`)**:
   - Never hardcode base stats, types, moves, abilities, or type effectiveness multipliers. Always import from `@pokemon/game-data`.
   - Rebuild compiled registries via `npm run compile:data` after updating source data (`compile-game-data.ts` enforces 1,025/1,025 spawn coverage, 2-way portal graph, and acyclic quest DAG).
2. **SSOT-1 (100 TMs + 50 Tutor Scrolls)**:
   - `TM01`..`TM60` (Kanto/Sevii) + `TM61`..`TM100` (Regional expansion). `TUTOR-01`..`TUTOR-50` must have 0 move-name overlap with TMs.
3. **SSOT-2 (18 Elemental Outfits + 6 Special Outfits & Battle Gimmicks)**:
   - 4 slots: `HEAD`, `BODY`, `LEGS_BOOTS`, `ACCESSORY_CLOAK`.
   - **Zero-P2W PvP Firewall**: Outfit stats MUST be `0%` in Ranked PvP (`WE-09`) and GvG (`WE-10`). `PVP_CUSTOM` unlocks Mega + Z-Move + Dynamax/G-Max + Terastallize freely.
4. **SSOT-3 (12x World Clock)**:
   - `MORNING_06_10` (06:00-09:59), `DAY_10_18` (10:00-17:59), `DUSK_18_20` (18:00-19:59), `NIGHT_20_06` (20:00-05:59).
   - Espeon evolves `06:00-17:59`; Umbreon evolves `20:00-05:59`.
5. **SSOT-4 (8 Buddy Field Skills — No HM Slaves)**:
   - `BFS-01` Cut, `BFS-02` Flash, `BFS-03` Rock Smash, `BFS-04` Fly, `BFS-05` Surf, `BFS-06` Strength, `BFS-07` Waterfall, `BFS-08` Dive & Whirlpool. `Dig` is Tutor Scroll #15.
6. **SSOT-5 (Progression & Balance Locks)**:
   - **Linear Endgame (`Lv.50 → Lv.100`)**: Kanto/Sevii (1–55) -> Johto (50–68) -> Hoenn (58–74) -> Sinnoh (64–80) -> Unova (70–85) -> Kalos (75–89) -> Alola (80–93) -> Galar/Hisui (85–97) -> Paldea (90–100).
   - `Heavy Fog` has NO `0.6x` Accuracy penalty.
   - `Mega Ring` unlocks after `MQ-24`, `Z-Ring` after `MQ-A01`, `Dynamax Band` after `MQ-G01`, `Tera Orb` after `MQ-P01`.
7. **Server Authority & Anti-Dupe**:
   - All battle resolution, catch rolls, shiny/alpha rolls, quest reward grants (`reward_claim_token`), trades, and auction settlements execute strictly on `apps/server`.
