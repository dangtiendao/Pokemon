import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import {
  ABILITIES_BY_NAME,
  ABILITIES_LIST,
  AbilityDefSchema,
  BFS_BY_ID,
  BFS_LIST,
  COSMETICS_BY_ID,
  COSMETICS_LIST,
  getTypeEffectiveness,
  HELD_ITEMS_BY_ID,
  HELD_ITEMS_LIST,
  MEGA_EVOLUTIONS_LIST,
  MEGA_EVOS_BY_ID,
  MEGA_EVOS_BY_SPECIES,
  MoveDefSchema,
  MOVES_BY_NAME,
  MOVES_LIST,
  NATIONAL_POKEDEX_BY_ID,
  NATIONAL_POKEDEX_LIST,
  NationalPokemonEntrySchema,
  NPCS_BY_ID,
  NPCS_LIST,
  OUTFIT_PIECES_BY_ID,
  OUTFIT_SETS_BY_ID,
  OUTFIT_SETS_LIST,
  OutfitsRelicsBundleSchema,
  POKEBALLS_BY_ID,
  POKEBALLS_LIST,
  POKEMON_BY_ID,
  POKEMON_BY_NAME,
  POKEMON_FORMS_BY_ID,
  POKEMON_FORMS_LIST,
  POKEMON_LIST,
  POKEMON_TYPES_18,
  PokemonFormDefSchema,
  PokemonSpeciesSchema,
  QUESTS_BY_ID,
  QUESTS_LIST,
  QuestsBundleSchema,
  RAID_BOSSES_BY_EVENT,
  RAID_BOSSES_LIST,
  REGION_IDS_ALL,
  RELICS_BY_ID,
  RELICS_LIST,
  SHOP_CATALOG,
  SHOP_ITEMS_BY_ID,
  SPECIAL_OUTFITS_BY_ID,
  SPECIAL_OUTFITS_LIST,
  TMS_BY_CODE,
  TMS_LIST,
  TmsTutorsBfsBundleSchema,
  TUTOR_SCROLLS_LIST,
  TUTORS_BY_CODE,
  TYPE_CHART,
  TypeChartDataSchema,
  WorldMapsBundleSchema,
  Z_CRYSTALS_BY_ID,
  Z_CRYSTALS_LIST,
  ZONES_BY_ID,
  ZONES_LIST,
} from './index';

describe('@pokemon/game-data SSOT v2.0 Full National Integrity Suite', () => {
  it('validates all compiled datasets against Zod schemas with 0 errors', () => {
    expect(() => TypeChartDataSchema.parse(TYPE_CHART)).not.toThrow();
    expect(() => z.array(PokemonSpeciesSchema).length(1025).parse(POKEMON_LIST)).not.toThrow();
    expect(() => z.array(PokemonFormDefSchema).min(300).parse(POKEMON_FORMS_LIST)).not.toThrow();
    expect(() => z.array(MoveDefSchema).min(800).parse(MOVES_LIST)).not.toThrow();
    expect(() => z.array(AbilityDefSchema).min(300).parse(ABILITIES_LIST)).not.toThrow();
    expect(() =>
      TmsTutorsBfsBundleSchema.parse({
        tms: TMS_LIST,
        tutors: TUTOR_SCROLLS_LIST,
        bfs: BFS_LIST,
      }),
    ).not.toThrow();
    expect(() =>
      OutfitsRelicsBundleSchema.parse({
        outfit_sets: OUTFIT_SETS_LIST,
        special_outfits: SPECIAL_OUTFITS_LIST,
        relics: RELICS_LIST,
        held_items: HELD_ITEMS_LIST,
        cosmetics: COSMETICS_LIST,
        pokeballs: POKEBALLS_LIST,
        mega_evolutions: MEGA_EVOLUTIONS_LIST,
        z_crystals: Z_CRYSTALS_LIST,
        shop_catalog: SHOP_CATALOG,
      }),
    ).not.toThrow();
    expect(() =>
      QuestsBundleSchema.parse({
        quests: QUESTS_LIST,
        raid_bosses: RAID_BOSSES_LIST,
      }),
    ).not.toThrow();
    expect(() =>
      WorldMapsBundleSchema.parse({
        zones: ZONES_LIST,
        npcs: NPCS_LIST,
      }),
    ).not.toThrow();
  });

  it('enforces 18x18 Type Chart accuracy (324 pairs, 51 super, 204 neutral, 61 resist, 8 immune)', () => {
    expect(Object.keys(TYPE_CHART.types)).toHaveLength(18);
    let superCount = 0;
    let neutralCount = 0;
    let resistCount = 0;
    let immuneCount = 0;

    for (const atk of POKEMON_TYPES_18) {
      expect(TYPE_CHART.types[atk].name_vi.length).toBeGreaterThan(0);
      expect(TYPE_CHART.types[atk].color).toMatch(/^#[0-9A-Fa-f]{6}$/);
      for (const def of POKEMON_TYPES_18) {
        const val = TYPE_CHART.matrix_18x18[atk][def];
        if (val === 2) superCount++;
        else if (val === 1) neutralCount++;
        else if (val === 0.5) resistCount++;
        else if (val === 0) immuneCount++;
      }
    }

    expect(superCount + neutralCount + resistCount + immuneCount).toBe(324);
    expect(superCount).toBe(51);
    expect(neutralCount).toBe(204);
    expect(resistCount).toBe(61);
    expect(immuneCount).toBe(8);

    expect(getTypeEffectiveness('fire', ['bug', 'steel'])).toBe(4);
    expect(getTypeEffectiveness('normal', ['ghost'])).toBe(0);
    expect(getTypeEffectiveness('electric', ['ground'])).toBe(0);
    expect(getTypeEffectiveness('dragon', ['fairy'])).toBe(0);
    expect(getTypeEffectiveness('ice', ['dragon', 'ground'])).toBe(4);
  });

  it('verifies 1025 Pokemon (all 9 generations + 326 forms), rarity tiers, stats, moves, and abilities', () => {
    expect(POKEMON_LIST).toHaveLength(1025);
    expect(Object.keys(POKEMON_BY_ID)).toHaveLength(1025);
    expect(Object.keys(POKEMON_BY_NAME)).toHaveLength(1025);
    expect(POKEMON_FORMS_LIST.length).toBeGreaterThanOrEqual(326);
    expect(Object.keys(POKEMON_FORMS_BY_ID)).toHaveLength(POKEMON_FORMS_LIST.length);

    const kanto = POKEMON_LIST.filter((p) => p.is_kanto);
    const expansion = POKEMON_LIST.filter((p) => !p.is_kanto);
    expect(kanto).toHaveLength(151);
    expect(expansion).toHaveLength(874);

    const pseudos = POKEMON_LIST.filter((p) => p.rarity === 'pseudo_legendary').map((p) => p.id).sort((a, b) => a - b);
    expect(pseudos).toEqual([149, 248, 373, 376, 445, 635, 706, 784, 887, 998]);

    const legendaries = POKEMON_LIST.filter((p) => p.rarity === 'legendary');
    expect(legendaries.length).toBeGreaterThanOrEqual(50);

    const mythicals = POKEMON_LIST.filter((p) => p.rarity === 'mythical');
    expect(mythicals.length).toBeGreaterThanOrEqual(20);

    // All 6 rarity tiers must be used
    const usedRarities = new Set(POKEMON_LIST.map((p) => p.rarity));
    expect(usedRarities.size).toBe(6);

    for (const p of POKEMON_LIST) {
      const sum =
        p.base_stats.hp +
        p.base_stats.atk +
        p.base_stats.def +
        p.base_stats.spa +
        p.base_stats.spd +
        p.base_stats.spe;
      expect(p.base_stats.bst).toBe(sum);
      for (const ab of p.abilities) {
        expect(ABILITIES_BY_NAME[ab.name], `Missing ability ${ab.name} on ${p.name}`).toBeDefined();
      }
      for (const lm of p.level_up_moves) {
        expect(MOVES_BY_NAME[lm.move], `Missing move ${lm.move} on ${p.name}`).toBeDefined();
      }
    }
  });

  it('verifies 800+ Moves and 300+ Abilities with Vietnamese names', () => {
    expect(MOVES_LIST.length).toBeGreaterThanOrEqual(800);
    expect(Object.keys(MOVES_BY_NAME)).toHaveLength(MOVES_LIST.length);
    expect(MOVES_LIST.filter((m) => m.category === 'physical').length).toBeGreaterThan(300);
    expect(MOVES_LIST.filter((m) => m.category === 'special').length).toBeGreaterThan(150);
    expect(MOVES_LIST.filter((m) => m.category === 'status').length).toBeGreaterThan(200);
    expect(MOVES_LIST.every((m) => typeof m.name_vi === 'string' && m.name_vi.length > 0)).toBe(true);

    expect(ABILITIES_LIST.length).toBeGreaterThanOrEqual(300);
    expect(Object.keys(ABILITIES_BY_NAME)).toHaveLength(ABILITIES_LIST.length);
    expect(ABILITIES_LIST.every((a) => typeof a.name_vi === 'string' && a.name_vi.length > 0)).toBe(true);
  });

  it('verifies SSOT v2.0 (100 TMs + 50 Move Tutor Scrolls) and SSOT-4 (8 BFS)', () => {
    expect(TMS_LIST).toHaveLength(100);
    expect(Object.keys(TMS_BY_CODE)).toHaveLength(100);
    expect(TMS_LIST.filter((t) => t.source_group === 'gym')).toHaveLength(8);
    expect(TMS_LIST.filter((t) => t.source_group === 'celadon')).toHaveLength(18);
    expect(TMS_LIST.filter((t) => t.source_group === 'quest')).toHaveLength(12);
    expect(TMS_LIST.filter((t) => t.source_group === 'bfs_chest')).toHaveLength(12);
    expect(TMS_LIST.filter((t) => t.source_group === 'raid_endgame')).toHaveLength(10);
    expect(TMS_LIST.filter((t) => t.source_group === 'regional')).toHaveLength(40);

    // Must cover all 18 types across the TMs
    const tmTypes = new Set(TMS_LIST.map((t) => t.type));
    expect(tmTypes.size).toBe(18);

    // Key locked TM slots
    expect(TMS_BY_CODE['TM01'].move_name).toBe('rock-tomb');
    expect(TMS_BY_CODE['TM02'].move_name).toBe('water-pulse');
    expect(TMS_BY_CODE['TM03'].move_name).toBe('volt-switch');
    expect(TMS_BY_CODE['TM04'].move_name).toBe('giga-drain');
    expect(TMS_BY_CODE['TM05'].move_name).toBe('sludge-bomb');
    expect(TMS_BY_CODE['TM06'].move_name).toBe('calm-mind');
    expect(TMS_BY_CODE['TM07'].move_name).toBe('flamethrower');
    expect(TMS_BY_CODE['TM08'].move_name).toBe('earthquake');
    expect(TMS_BY_CODE['TM28'].move_name).toBe('taunt');
    expect(TMS_BY_CODE['TM30'].move_name).toBe('toxic');
    expect(TMS_BY_CODE['TM31'].move_name).toBe('psychic');
    expect(TMS_BY_CODE['TM57'].move_name).toBe('trick-room');
    expect(TMS_BY_CODE['TM100']).toBeDefined();

    for (const tm of TMS_LIST) {
      const move = MOVES_BY_NAME[tm.move_name];
      expect(move, `TM ${tm.code} move ${tm.move_name} missing`).toBeDefined();
      expect(tm.type).toBe(move.type);
    }

    // 50 Tutors
    expect(TUTOR_SCROLLS_LIST).toHaveLength(50);
    expect(Object.keys(TUTORS_BY_CODE)).toHaveLength(50);
    expect(TUTORS_BY_CODE['TUTOR-01'].move_name).toBe('fire-blast');
    expect(TUTORS_BY_CODE['TUTOR-15'].move_name).toBe('dig');
    expect(TUTORS_BY_CODE['TUTOR-18'].move_name).toBe('bulk-up');
    expect(TUTORS_BY_CODE['TUTOR-28'].move_name).toBe('expanding-force');
    expect(TUTORS_BY_CODE['TUTOR-33'].move_name).toBe('psystrike');
    expect(TUTORS_BY_CODE['TUTOR-34'].move_name).toBe('solar-beam');
    expect(TUTORS_BY_CODE['TUTOR-35'].move_name).toBe('hail');

    const tmMoveNames = new Set(TMS_LIST.map((t) => t.move_name));
    for (const tut of TUTOR_SCROLLS_LIST) {
      const move = MOVES_BY_NAME[tut.move_name];
      expect(move, `Tutor ${tut.code} move ${tut.move_name} missing`).toBeDefined();
      expect(tut.type).toBe(move.type);
      expect(tmMoveNames.has(tut.move_name)).toBe(false);
    }

    // 8 BFS in exact SSOT-4 order
    expect(BFS_LIST.map((b) => b.id)).toEqual([
      'BFS-01',
      'BFS-02',
      'BFS-03',
      'BFS-04',
      'BFS-05',
      'BFS-06',
      'BFS-07',
      'BFS-08',
    ]);
    expect(BFS_LIST.map((b) => b.name)).toEqual([
      'Cut',
      'Flash',
      'Rock Smash',
      'Fly',
      'Surf',
      'Strength',
      'Waterfall',
      'Dive & Whirlpool',
    ]);
    expect(Object.keys(BFS_BY_ID)).toHaveLength(8);
  });

  it('verifies SSOT v2.0 Outfits, Special Outfits, 36 Relics, 18 Z-Crystals, 19 Held Items, 18 Cosmetics, 16 Balls, 90+ Megas & Shop', () => {
    // 18 Outfits + 72 pieces
    expect(OUTFIT_SETS_LIST).toHaveLength(18);
    expect(Object.keys(OUTFIT_SETS_BY_ID)).toHaveLength(18);
    expect(Object.keys(OUTFIT_PIECES_BY_ID)).toHaveLength(72);
    expect(OUTFIT_SETS_BY_ID['outfit-normal'].name_vi).toBe('Bộ Lữ Khách Nguyên Bản');
    expect(OUTFIT_SETS_BY_ID['outfit-normal'].bonus_gear_2pc).toBe(1.15);
    expect(OUTFIT_SETS_BY_ID['outfit-bug'].bonus_gear_2pc).toBe(1.2);
    expect(OUTFIT_SETS_BY_ID['outfit-fairy'].name_vi).toBe('Bộ Nguyệt Hoa Yêu Tinh');

    for (const set of OUTFIT_SETS_LIST) {
      const slots = set.pieces.map((p) => p.slot).sort();
      expect(slots).toEqual(['ACCESSORY_CLOAK', 'BODY', 'HEAD', 'LEGS_BOOTS']);
      if (set.type !== 'normal' && set.type !== 'bug') {
        expect(set.bonus_gear_2pc).toBe(1.18);
      }
    }

    // 6 Special Outfits
    expect(SPECIAL_OUTFITS_LIST).toHaveLength(6);
    expect(Object.keys(SPECIAL_OUTFITS_BY_ID)).toHaveLength(6);

    // 36 Relics
    expect(RELICS_LIST).toHaveLength(36);
    expect(Object.keys(RELICS_BY_ID)).toHaveLength(36);
    expect(RELICS_BY_ID['RLC-NOR-02'].name).toBe('Chople Barrier Talisman');
    for (const rlc of RELICS_LIST) {
      expect(rlc.bp_cost).toBe(40);
      if (rlc.boost_multiplier !== undefined) {
        expect(rlc.boost_multiplier).toBeLessThanOrEqual(1.2);
      }
    }

    // 18 Z-Crystals
    expect(Z_CRYSTALS_LIST).toHaveLength(18);
    expect(Object.keys(Z_CRYSTALS_BY_ID)).toHaveLength(18);

    // 19 Held Items Group B
    expect(HELD_ITEMS_LIST).toHaveLength(19);
    expect(Object.keys(HELD_ITEMS_BY_ID)).toHaveLength(19);
    for (const item of HELD_ITEMS_LIST) {
      expect(item.group).toBe('B');
      expect(item.pvp_ranked_allowed).toBe(false);
      expect(item.pve_raid_allowed).toBe(true);
    }

    // 18 Cosmetics
    expect(COSMETICS_LIST).toHaveLength(18);
    expect(Object.keys(COSMETICS_BY_ID)).toHaveLength(18);

    // 16 PokeBalls
    expect(POKEBALLS_LIST).toHaveLength(16);
    expect(Object.keys(POKEBALLS_BY_ID)).toHaveLength(16);

    // Mega Evolutions (91+ canonical Megas)
    expect(MEGA_EVOLUTIONS_LIST.length).toBeGreaterThanOrEqual(90);
    expect(Object.keys(MEGA_EVOS_BY_ID)).toHaveLength(MEGA_EVOLUTIONS_LIST.length);
    expect(MEGA_EVOS_BY_SPECIES[6]).toHaveLength(2); // Charizard X & Y
    expect(MEGA_EVOS_BY_SPECIES[150]).toHaveLength(2); // Mewtwo X & Y
    for (const mega of MEGA_EVOLUTIONS_LIST) {
      expect(POKEMON_BY_ID[mega.species_id]).toBeDefined();
      const s = mega.base_stats;
      expect(s.bst).toBe(s.hp + s.atk + s.def + s.spa + s.spd + s.spe);
    }

    // Shop Catalog completeness (including Gen 2-9 solo evolution items & Z-Crystals)
    for (const ball of POKEBALLS_LIST) expect(SHOP_ITEMS_BY_ID[ball.id]).toBeDefined();
    for (const rlc of RELICS_LIST) expect(SHOP_ITEMS_BY_ID[rlc.id]).toBeDefined();
    for (const held of HELD_ITEMS_LIST) expect(SHOP_ITEMS_BY_ID[held.id]).toBeDefined();
    for (const cos of COSMETICS_LIST) expect(SHOP_ITEMS_BY_ID[cos.id]).toBeDefined();
    for (const zc of Z_CRYSTALS_LIST) expect(SHOP_ITEMS_BY_ID[zc.id]).toBeDefined();
    for (const stoneId of [
      'fire-stone',
      'water-stone',
      'thunder-stone',
      'leaf-stone',
      'moon-stone',
      'sun-stone',
      'ice-stone',
      'dusk-stone',
      'shiny-stone',
      'dawn-stone',
      'oval-stone',
      'linking-cord',
      'metal-coat',
      'kings-rock',
      'dragon-scale',
      'up-grade',
      'dubious-disc',
      'protector',
      'electirizer',
      'magmarizer',
      'black-augurite',
      'tart-apple',
      'sweet-apple',
      'auspicious-armor',
      'malicious-armor',
      'gimmighoul-coin-pouch',
      'metal-alloy',
    ]) {
      expect(SHOP_ITEMS_BY_ID[stoneId], `Missing stone ${stoneId} in shop`).toBeDefined();
    }
  });

  it('verifies 170+ Quests across all 9 regions, 20 Raid Bosses, and acyclic quest graph', () => {
    expect(QUESTS_LIST.length).toBeGreaterThanOrEqual(170);
    expect(Object.keys(QUESTS_BY_ID)).toHaveLength(QUESTS_LIST.length);
    expect(QUESTS_LIST.filter((q) => q.category === 'MAIN').length).toBeGreaterThanOrEqual(80);
    expect(QUESTS_LIST.filter((q) => q.category === 'SIDE').length).toBeGreaterThanOrEqual(40);
    expect(QUESTS_LIST.filter((q) => q.category === 'RESEARCH')).toHaveLength(20);
    expect(QUESTS_LIST.filter((q) => q.category === 'WORLD_EVENT')).toHaveLength(28);

    // Cycle check (DFS)
    const state = new Map<string, 'visiting' | 'done'>();
    const visit = (id: string) => {
      if (state.get(id) === 'visiting') throw new Error(`Cycle detected in quest prereqs at ${id}`);
      if (state.get(id) === 'done') return;
      state.set(id, 'visiting');
      for (const pre of QUESTS_BY_ID[id].prereq_quests) {
        expect(QUESTS_BY_ID[pre], `Missing prereq ${pre} on ${id}`).toBeDefined();
        visit(pre);
      }
      state.set(id, 'done');
    };

    for (const q of QUESTS_LIST) {
      visit(q.id);
      expect(ZONES_BY_ID[q.zone_id], `Quest ${q.id} unknown zone ${q.zone_id}`).toBeDefined();
      expect(NPCS_BY_ID[q.npc_giver], `Quest ${q.id} unknown npc ${q.npc_giver}`).toBeDefined();
      for (const tm of q.rewards.tms ?? []) expect(TMS_BY_CODE[tm]).toBeDefined();
      for (const tut of q.rewards.tutor_scrolls ?? []) expect(TUTORS_BY_CODE[tut]).toBeDefined();
      if (q.rewards.outfit_unlock) expect(OUTFIT_SETS_BY_ID[q.rewards.outfit_unlock]).toBeDefined();
      if (q.rewards.special_outfit) expect(SPECIAL_OUTFITS_BY_ID[q.rewards.special_outfit]).toBeDefined();
      if (q.rewards.relic_unlock) expect(RELICS_BY_ID[q.rewards.relic_unlock]).toBeDefined();
      for (const obj of q.objectives) {
        if (obj.type === 'VISIT_ZONE') expect(ZONES_BY_ID[obj.target]).toBeDefined();
        if (obj.type === 'TALK_NPC') expect(NPCS_BY_ID[obj.target]).toBeDefined();
        if (obj.type === 'RAID_CLEAR') expect(RAID_BOSSES_BY_EVENT[obj.target]).toBeDefined();
        if (obj.type === 'CATCH_SPECIES' || obj.type === 'DEFEAT_WILD') {
          expect(POKEMON_BY_ID[Number(obj.target)]).toBeDefined();
        }
      }
    }

    // 20 Raid Bosses across 9 regions
    expect(RAID_BOSSES_LIST).toHaveLength(20);
    expect(Object.keys(RAID_BOSSES_BY_EVENT)).toHaveLength(20);
    for (const rb of RAID_BOSSES_LIST) {
      expect(rb.hp_mult_4p).toBe(12);
      expect(rb.hp_mult_12p).toBe(36);
      expect(POKEMON_BY_ID[rb.species_id]).toBeDefined();
      expect(ABILITIES_BY_NAME[rb.ability]).toBeDefined();
      for (const mv of rb.moves) expect(MOVES_BY_NAME[mv]).toBeDefined();
      for (const rlc of rb.featured_relics) expect(RELICS_BY_ID[rlc]).toBeDefined();
    }
  });

  it('verifies 216 Zones across all 11 regions/subregions, strict 2-way connected portals, 1025/1025 wild spawns & valid NPC teams', () => {
    expect(ZONES_LIST.length).toBeGreaterThanOrEqual(216);
    expect(Object.keys(ZONES_BY_ID)).toHaveLength(ZONES_LIST.length);

    // All 11 RegionId zones present
    const presentRegions = new Set(ZONES_LIST.map((z) => z.region));
    for (const reg of REGION_IDS_ALL) {
      expect(presentRegions.has(reg), `Missing zones for region ${reg}`).toBe(true);
    }

    // Graph connectivity from pallet_town across ALL 216 zones
    const visited = new Set<string>(['pallet_town']);
    const queue = ['pallet_town'];
    while (queue.length > 0) {
      const cur = queue.shift()!;
      for (const p of ZONES_BY_ID[cur].portals) {
        expect(ZONES_BY_ID[p.target_zone]).toBeDefined();
        const reverse = ZONES_BY_ID[p.target_zone].portals.find((rp) => rp.target_zone === cur);
        expect(reverse, `Portal ${cur} -> ${p.target_zone} must be bidirectional`).toBeDefined();
        if (!visited.has(p.target_zone)) {
          visited.add(p.target_zone);
          queue.push(p.target_zone);
        }
      }
    }
    expect(visited.size).toBe(ZONES_LIST.length);

    // All 8 BFS obstacles present on world maps
    const usedBfs = new Set(ZONES_LIST.flatMap((z) => z.obstacles.map((o) => o.bfs_id)));
    expect(usedBfs.size).toBe(8);

    // All 1025 species covered in wild spawns across all regions
    const spawnedIds = new Set<number>();
    let hasTimeRestricted = false;
    let hasWeatherRestricted = false;
    for (const z of ZONES_LIST) {
      for (const s of z.spawns) {
        expect(POKEMON_BY_ID[s.species_id]).toBeDefined();
        expect(s.min_level).toBeLessThanOrEqual(s.max_level);
        spawnedIds.add(s.species_id);
        if (s.time_periods && s.time_periods.length > 0) hasTimeRestricted = true;
        if (s.weathers && s.weathers.length > 0) hasWeatherRestricted = true;
      }
      for (const npcId of z.npcs) {
        expect(NPCS_BY_ID[npcId]).toBeDefined();
        expect(NPCS_BY_ID[npcId].zone_id).toBe(z.id);
      }
    }
    expect(spawnedIds.size).toBe(1025);
    expect(hasTimeRestricted).toBe(true);
    expect(hasWeatherRestricted).toBe(true);

    // NPCs & Trainers validation
    expect(NPCS_LIST.length).toBeGreaterThanOrEqual(210);
    expect(Object.keys(NPCS_BY_ID)).toHaveLength(NPCS_LIST.length);
    expect(NPCS_LIST.filter((n) => n.role === 'GYM_LEADER').length).toBeGreaterThanOrEqual(60);
    expect(NPCS_LIST.filter((n) => n.role === 'ELITE_FOUR').length).toBeGreaterThanOrEqual(7);
    expect(NPCS_LIST.filter((n) => n.role === 'LEGENDARY').length).toBeGreaterThanOrEqual(10);
    expect(NPCS_LIST.filter((n) => n.role === 'RIVAL' && n.starter_variant === 'bulbasaur').length).toBe(7);
    expect(NPCS_LIST.filter((n) => n.role === 'RIVAL' && n.starter_variant === 'charmander').length).toBe(7);
    expect(NPCS_LIST.filter((n) => n.role === 'RIVAL' && n.starter_variant === 'squirtle').length).toBe(7);
    expect(NPCS_BY_ID['champion_blue_bulba']).toBeDefined();
    expect(NPCS_BY_ID['champion_blue_char']).toBeDefined();
    expect(NPCS_BY_ID['champion_blue_squirt']).toBeDefined();

    for (const npc of NPCS_LIST) {
      expect(ZONES_BY_ID[npc.zone_id]).toBeDefined();
      if (npc.reward_tm) expect(TMS_BY_CODE[npc.reward_tm]).toBeDefined();
      for (const mon of npc.team) {
        expect(POKEMON_BY_ID[mon.species_id], `NPC ${npc.id} invalid species ${mon.species_id}`).toBeDefined();
        if (mon.ability) {
          expect(ABILITIES_BY_NAME[mon.ability], `NPC ${npc.id} invalid ability ${mon.ability}`).toBeDefined();
        }
        for (const mv of mon.moves) {
          expect(MOVES_BY_NAME[mv], `NPC ${npc.id} invalid move ${mv}`).toBeDefined();
        }
      }
    }
  });

  it('verifies integrated 1,025-species National Pokédex (VN Portal + PokemonDB) and Vietnamese enrichments', () => {
    expect(() => z.array(NationalPokemonEntrySchema).length(1025).parse(NATIONAL_POKEDEX_LIST)).not.toThrow();
    expect(Object.keys(NATIONAL_POKEDEX_BY_ID)).toHaveLength(1025);
    expect(NATIONAL_POKEDEX_BY_ID[1]?.display_name).toBe('Bulbasaur');
    expect(NATIONAL_POKEDEX_BY_ID[1]?.category_vi).toBe('Pokémon Hạt Giống');
    expect(NATIONAL_POKEDEX_BY_ID[1025]?.display_name).toBe('Pecharunt');
    expect(NATIONAL_POKEDEX_BY_ID[1025]?.base_stats.bst).toBe(600);

    // All 1,025 playable species must be marked playable and carry official Normal & Shiny sprite URLs
    const playableInNational = NATIONAL_POKEDEX_LIST.filter((e) => e.playable_in_kanto);
    expect(playableInNational).toHaveLength(1025);
    for (const p of POKEMON_LIST) {
      expect(p.sprite_normal).toMatch(/^\/assets\/pokemon\/normal\/\d{4}\.png$/);
      expect(p.sprite_shiny).toMatch(/^\/assets\/pokemon\/shiny\/\d{4}\.png$/);
    }
  });
});
