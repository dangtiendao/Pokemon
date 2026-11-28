import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type {
  AbilityDef,
  MoveDef,
  NationalPokemonEntry,
  PokemonSpecies,
  PokemonType,
  RarityTier,
  TypeChartData,
} from '../packages/game-data/src/types.ts';
import { POKEMON_TYPES_18 } from '../packages/game-data/src/types.ts';
import { buildTmsTutorsBfs } from './compiler/tmsTutorsBfs.ts';
import {
  buildShopCatalog,
  COSMETICS_18,
  HELD_ITEMS_19,
  MEGA_EVOLUTIONS_15,
  OUTFIT_SETS_18,
  POKEBALLS_16,
  RELICS_36,
  SPECIAL_OUTFITS_6,
  TYPE_META_18,
} from './compiler/outfitsRelics.ts';
import { ALL_QUESTS_82, RAID_BOSSES_4 } from './compiler/questsRaids.ts';
import { buildWorldMapsAndNpcs } from './compiler/worldMapsNpcs.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const SOURCE_DATA_DIR = path.join(ROOT_DIR, 'docs', 'plan', 'data');
const DOC_07_PATH = path.join(ROOT_DIR, 'docs', 'plan', '07_moves_tms_and_abilities.md');
const NATIONAL_MERGED_PATH = path.join(ROOT_DIR, 'data', 'pokemondb', 'national_merged_vn_pdb.json');
const OUTPUT_DIR = path.join(ROOT_DIR, 'packages', 'game-data', 'src', 'generated');

interface RawPokemon extends Omit<PokemonSpecies, 'rarity' | 'habitat'> {
  habitat: string | null;
}

interface RawMove extends Omit<MoveDef, 'ailment' | 'name_vi'> {
  ailment: string | null;
}

interface RawTypesJson {
  types: Record<
    PokemonType,
    {
      name: PokemonType;
      double_damage_to: PokemonType[];
      half_damage_to: PokemonType[];
      no_damage_to: PokemonType[];
      double_damage_from: PokemonType[];
      half_damage_from: PokemonType[];
      no_damage_from: PokemonType[];
    }
  >;
  matrix_18x18: Record<PokemonType, Record<PokemonType, number>>;
}

const PSEUDO_LEGENDARY_IDS = new Set([149, 248, 376, 445, 887]);
const STARTER_IDS = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9]);
const KANTO_RARE_IDS = new Set([
  26, 31, 34, 36, 38, 59, 62, 65, 68, 73, 76, 78, 80, 83, 89, 91, 94, 103, 106, 107, 108, 110, 112,
  113, 114, 115, 121, 122, 123, 124, 125, 126, 127, 128, 130, 131, 132, 133, 134, 135, 136, 137,
  138, 139, 140, 141, 142, 143, 147, 148,
]);

const EXPANSION_HABITAT_FALLBACK: Record<number, string> = {
  445: 'mountain',
  448: 'mountain',
  462: 'rough-terrain',
  464: 'mountain',
  465: 'grassland',
  466: 'grassland',
  467: 'mountain',
  470: 'forest',
  471: 'cave',
  474: 'urban',
  658: 'waters-edge',
  700: 'urban',
  778: 'cave',
  887: 'rare',
  900: 'forest',
  979: 'mountain',
};

function classifyRarity(raw: RawPokemon): RarityTier {
  if (raw.is_mythical) return 'mythical';
  if (raw.is_legendary) return 'legendary';
  if (PSEUDO_LEGENDARY_IDS.has(raw.id)) return 'pseudo_legendary';
  if (!raw.is_kanto) return 'rare';
  if (STARTER_IDS.has(raw.id)) return 'rare';
  if (KANTO_RARE_IDS.has(raw.id)) return 'rare';
  if (raw.base_stats.bst >= 490) return 'rare';
  if (raw.capture_rate >= 190 && raw.base_stats.bst <= 340 && raw.id !== 25 && raw.id !== 37) {
    return 'common';
  }
  return 'uncommon';
}

function parseVietnameseNamesFromDoc07(
  rawMoves: RawMove[],
  rawAbilities: AbilityDef[],
): { moveVi: Map<string, string>; abilityVi: Map<string, string> } {
  const moveVi = new Map<string, string>();
  const abilityVi = new Map<string, string>();

  if (!fs.existsSync(DOC_07_PATH)) {
    return { moveVi, abilityVi };
  }

  const content = fs.readFileSync(DOC_07_PATH, 'utf-8');
  const moveByDisplay = new Map(rawMoves.map((m) => [m.display_name.toLowerCase(), m.name]));
  const abilByDisplay = new Map(rawAbilities.map((a) => [a.display_name.toLowerCase(), a.name]));

  const moveRegex = /^\|\s*\*\*([^*]+)\*\*\s*\(([^)]+)\)\s*\|\s*(?:Vật lý|Đặc biệt|Trạng thái)/gm;
  for (const match of content.matchAll(moveRegex)) {
    const slug = moveByDisplay.get(match[1].trim().toLowerCase());
    if (slug) {
      moveVi.set(slug, match[2].trim());
    }
  }

  const abilRegex = /^\|\s*\d+\s*\|\s*\*\*([^*]+)\*\*\s*\(([^)]+)\)\s*\|/gm;
  for (const match of content.matchAll(abilRegex)) {
    const slug = abilByDisplay.get(match[1].trim().toLowerCase());
    if (slug) {
      abilityVi.set(slug, match[2].trim());
    }
  }

  return { moveVi, abilityVi };
}

function writeJson(fileName: string, data: unknown): void {
  const outPath = path.join(OUTPUT_DIR, fileName);
  fs.writeFileSync(outPath, `${JSON.stringify(data, null, 2)}\n`, 'utf-8');
}

function main(): void {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  const rawTypes = JSON.parse(
    fs.readFileSync(path.join(SOURCE_DATA_DIR, 'types_18.json'), 'utf-8'),
  ) as RawTypesJson;
  const rawPokemon = JSON.parse(
    fs.readFileSync(path.join(SOURCE_DATA_DIR, 'pokemon_roster.json'), 'utf-8'),
  ) as RawPokemon[];
  const rawMoves = JSON.parse(
    fs.readFileSync(path.join(SOURCE_DATA_DIR, 'moves_database.json'), 'utf-8'),
  ) as RawMove[];
  const rawAbilities = JSON.parse(
    fs.readFileSync(path.join(SOURCE_DATA_DIR, 'abilities_database.json'), 'utf-8'),
  ) as AbilityDef[];

  const { moveVi, abilityVi } = parseVietnameseNamesFromDoc07(rawMoves, rawAbilities);

  // 1. types_18.json
  const enrichedTypes = {} as TypeChartData['types'];
  for (const t of POKEMON_TYPES_18) {
    const base = rawTypes.types[t];
    if (!base) throw new Error(`Missing type "${t}" in source types_18.json`);
    enrichedTypes[t] = {
      ...base,
      name_vi: TYPE_META_18[t].name_vi,
      color: TYPE_META_18[t].color,
    };
  }
  const typeChart: TypeChartData = {
    types: enrichedTypes,
    matrix_18x18: rawTypes.matrix_18x18,
  };

  // 2. abilities.json (127)
  const abilities: AbilityDef[] = rawAbilities.map((a) => ({
    ...a,
    ...(abilityVi.has(a.name) ? { name_vi: abilityVi.get(a.name) } : {}),
  }));
  const abilitiesByName = new Map(abilities.map((a) => [a.name, a]));

  // 3. moves.json (551)
  const moves: MoveDef[] = rawMoves.map((m) => ({
    id: m.id,
    name: m.name,
    display_name: m.display_name,
    ...(moveVi.has(m.name) ? { name_vi: moveVi.get(m.name) } : {}),
    type: m.type,
    category: m.category,
    power: m.category === 'status' && m.power === 0 ? null : m.power,
    accuracy: m.accuracy,
    pp: m.pp,
    priority: m.priority,
    target: m.target,
    ailment: m.ailment ?? 'none',
    ailment_chance: m.ailment_chance,
    effect_chance: m.effect_chance,
    effect_en: m.effect_en,
  }));
  const movesByName = new Map(moves.map((m) => [m.name, m]));

  // 4. pokemon.json (181) + national_pokedex.json (1,025 from PokemonDB + VN Portal)
  interface RawMergedNational {
    id: number;
    zukan_id: string;
    slug: string;
    display_name: string;
    generation: number;
    region_id: string;
    region_vi: string;
    category_vi: string;
    types: PokemonType[];
    types_vi: string[];
    base_stats: PokemonSpecies['base_stats'];
    height_m: number | null;
    weight_kg: number | null;
    gender_label: string;
    abilities_vi: Array<{ ability_id: string; name_vi: string; description_vi: string }>;
    weaknesses: Array<{ type_id: PokemonType; type_name_vi: string; is_4x: boolean }>;
    flavor_vi: string;
    descriptions_vi: string[];
    evolutions: Array<{ slug: string; name: string; stage: number }>;
    forms_count: number;
    pokemondb_forms: Array<{
      form_name: string;
      icon_stem: string;
      types: PokemonType[];
      base_stats: PokemonSpecies['base_stats'];
    }>;
    assets: {
      sprite_normal: string;
      sprite_shiny: string;
    };
  }

  const rawNationalMerged: RawMergedNational[] = fs.existsSync(NATIONAL_MERGED_PATH)
    ? (JSON.parse(fs.readFileSync(NATIONAL_MERGED_PATH, 'utf-8')) as RawMergedNational[])
    : [];
  const mergedById = new Map(rawNationalMerged.map((m) => [m.id, m]));

  const pokemon: PokemonSpecies[] = rawPokemon.map((p) => {
    const ext = mergedById.get(p.id);
    const zid = String(p.id).padStart(4, '0');
    return {
      id: p.id,
      name: p.name,
      display_name: p.display_name,
      is_kanto: p.is_kanto,
      rarity: classifyRarity(p),
      types: p.types,
      base_stats: p.base_stats,
      abilities: p.abilities,
      capture_rate: p.capture_rate,
      base_happiness: p.base_happiness,
      growth_rate: p.growth_rate,
      habitat: p.habitat ?? EXPANSION_HABITAT_FALLBACK[p.id] ?? 'rare',
      is_legendary: p.is_legendary,
      is_mythical: p.is_mythical,
      genus_en: p.genus_en,
      flavor_en: p.flavor_en,
      ...(ext?.category_vi ? { category_vi: ext.category_vi } : {}),
      ...(ext?.flavor_vi ? { flavor_vi: ext.flavor_vi } : {}),
      ...(ext?.region_vi ? { region_vi: ext.region_vi } : {}),
      ...(typeof ext?.height_m === 'number' ? { height_m: ext.height_m } : {}),
      ...(typeof ext?.weight_kg === 'number' ? { weight_kg: ext.weight_kg } : {}),
      ...(ext?.slug ? { pokemondb_slug: ext.slug } : {}),
      sprite_normal: ext?.assets?.sprite_normal ?? `/assets/pokemon/normal/${zid}.png`,
      sprite_shiny: ext?.assets?.sprite_shiny ?? `/assets/pokemon/shiny/${zid}.png`,
      evolution_chain: p.evolution_chain,
      level_up_moves: p.level_up_moves,
    };
  });
  const pokemonById = new Map(pokemon.map((p) => [p.id, p]));

  const nationalPokedex: NationalPokemonEntry[] = rawNationalMerged.map((m) => ({
    id: m.id,
    zukan_id: m.zukan_id,
    slug: m.slug,
    display_name: m.display_name,
    generation: m.generation,
    region_id: m.region_id,
    region_vi: m.region_vi,
    category_vi: m.category_vi,
    types: m.types,
    types_vi: m.types_vi,
    base_stats: m.base_stats,
    height_m: m.height_m,
    weight_kg: m.weight_kg,
    gender_label: m.gender_label,
    abilities_vi: m.abilities_vi,
    weaknesses: m.weaknesses,
    flavor_vi: m.flavor_vi,
    descriptions_vi: m.descriptions_vi,
    evolutions: m.evolutions,
    forms_count: m.forms_count,
    pokemondb_forms: m.pokemondb_forms,
    playable_in_kanto: pokemonById.has(m.id),
    sprite_normal: m.assets.sprite_normal,
    sprite_shiny: m.assets.sprite_shiny,
  }));

  // 5. tms_tutors_bfs.json (60 TMs, 35 Tutors, 8 BFS)
  const tmsTutorsBfs = buildTmsTutorsBfs(movesByName);
  const tmsByCode = new Map(tmsTutorsBfs.tms.map((t) => [t.code, t]));
  const tutorsByCode = new Map(tmsTutorsBfs.tutors.map((t) => [t.code, t]));

  // 6. outfits_relics.json
  const shopCatalog = buildShopCatalog(tmsTutorsBfs.tms);
  const outfitsRelics = {
    outfit_sets: OUTFIT_SETS_18,
    special_outfits: SPECIAL_OUTFITS_6,
    relics: RELICS_36,
    held_items: HELD_ITEMS_19,
    cosmetics: COSMETICS_18,
    pokeballs: POKEBALLS_16,
    mega_evolutions: MEGA_EVOLUTIONS_15,
    shop_catalog: shopCatalog,
  };
  const outfitSetsById = new Map(OUTFIT_SETS_18.map((s) => [s.id, s]));
  const specialOutfitsById = new Map(SPECIAL_OUTFITS_6.map((s) => [s.id, s]));
  const relicsById = new Map(RELICS_36.map((r) => [r.id, r]));
  const shopById = new Map(shopCatalog.map((i) => [i.item_id, i]));

  // 7. world_maps.json (29 Zones + 85+ NPCs & Trainers)
  const worldMaps = buildWorldMapsAndNpcs();
  const zonesById = new Map(worldMaps.zones.map((z) => [z.id, z]));
  const npcsById = new Map(worldMaps.npcs.map((n) => [n.id, n]));

  // 8. quests.json (82 Quests + 4 Raid Bosses)
  const questsBundle = {
    quests: ALL_QUESTS_82,
    raid_bosses: RAID_BOSSES_4,
  };
  const questsById = new Map(ALL_QUESTS_82.map((q) => [q.id, q]));

  // ==================== STRICT INTEGRITY VALIDATION ====================
  const errors: string[] = [];

  if (pokemon.length !== 181) errors.push(`Expected 181 Pokemon, got ${pokemon.length}`);
  if (moves.length !== 551) errors.push(`Expected 551 Moves, got ${moves.length}`);
  if (abilities.length !== 127) errors.push(`Expected 127 Abilities, got ${abilities.length}`);
  if (tmsTutorsBfs.tms.length !== 60) errors.push(`Expected 60 TMs, got ${tmsTutorsBfs.tms.length}`);
  if (tmsTutorsBfs.tutors.length !== 35) errors.push(`Expected 35 Tutors, got ${tmsTutorsBfs.tutors.length}`);
  if (tmsTutorsBfs.bfs.length !== 8) errors.push(`Expected 8 BFS, got ${tmsTutorsBfs.bfs.length}`);
  if (OUTFIT_SETS_18.length !== 18) errors.push(`Expected 18 Outfit Sets, got ${OUTFIT_SETS_18.length}`);
  if (SPECIAL_OUTFITS_6.length !== 6) errors.push(`Expected 6 Special Outfits, got ${SPECIAL_OUTFITS_6.length}`);
  if (RELICS_36.length !== 36) errors.push(`Expected 36 Relics, got ${RELICS_36.length}`);
  if (HELD_ITEMS_19.length !== 19) errors.push(`Expected 19 Held Items, got ${HELD_ITEMS_19.length}`);
  if (COSMETICS_18.length !== 18) errors.push(`Expected 18 Cosmetics, got ${COSMETICS_18.length}`);
  if (POKEBALLS_16.length !== 16) errors.push(`Expected 16 PokeBalls, got ${POKEBALLS_16.length}`);
  if (MEGA_EVOLUTIONS_15.length !== 15) errors.push(`Expected 15 Megas, got ${MEGA_EVOLUTIONS_15.length}`);
  if (ALL_QUESTS_82.length !== 82) errors.push(`Expected 82 Quests, got ${ALL_QUESTS_82.length}`);
  if (RAID_BOSSES_4.length !== 4) errors.push(`Expected 4 Raid Bosses, got ${RAID_BOSSES_4.length}`);
  if (worldMaps.zones.length !== 29) errors.push(`Expected 29 Zones, got ${worldMaps.zones.length}`);

  // Validate Mega Evolution species
  for (const mega of MEGA_EVOLUTIONS_15) {
    if (!pokemonById.has(mega.species_id)) {
      errors.push(`Mega ${mega.id} references missing species_id ${mega.species_id}`);
    }
  }

  // Validate Raid Bosses
  for (const rb of RAID_BOSSES_4) {
    if (!pokemonById.has(rb.species_id)) errors.push(`RaidBoss ${rb.event_id} missing species ${rb.species_id}`);
    if (!abilitiesByName.has(rb.ability)) errors.push(`RaidBoss ${rb.event_id} missing ability ${rb.ability}`);
    for (const mv of rb.moves) {
      if (!movesByName.has(mv)) errors.push(`RaidBoss ${rb.event_id} missing move "${mv}"`);
    }
    for (const rlc of rb.featured_relics) {
      if (!relicsById.has(rlc)) errors.push(`RaidBoss ${rb.event_id} missing relic ${rlc}`);
    }
    if (rb.featured_tm && !tmsByCode.has(rb.featured_tm)) {
      errors.push(`RaidBoss ${rb.event_id} missing featured_tm ${rb.featured_tm}`);
    }
  }

  // Validate Quests cross-references
  for (const q of ALL_QUESTS_82) {
    if (!zonesById.has(q.zone_id)) errors.push(`Quest ${q.id} unknown zone_id "${q.zone_id}"`);
    if (!npcsById.has(q.npc_giver)) errors.push(`Quest ${q.id} unknown npc_giver "${q.npc_giver}"`);
    for (const pre of q.prereq_quests) {
      if (!questsById.has(pre)) errors.push(`Quest ${q.id} unknown prereq "${pre}"`);
    }
    for (const tm of q.rewards.tms ?? []) {
      if (!tmsByCode.has(tm)) errors.push(`Quest ${q.id} unknown reward TM "${tm}"`);
    }
    for (const tut of q.rewards.tutor_scrolls ?? []) {
      if (!tutorsByCode.has(tut)) errors.push(`Quest ${q.id} unknown reward Tutor "${tut}"`);
    }
    if (q.rewards.outfit_unlock && !outfitSetsById.has(q.rewards.outfit_unlock)) {
      errors.push(`Quest ${q.id} unknown outfit_unlock "${q.rewards.outfit_unlock}"`);
    }
    if (q.rewards.special_outfit && !specialOutfitsById.has(q.rewards.special_outfit)) {
      errors.push(`Quest ${q.id} unknown special_outfit "${q.rewards.special_outfit}"`);
    }
    if (q.rewards.relic_unlock && !relicsById.has(q.rewards.relic_unlock)) {
      errors.push(`Quest ${q.id} unknown relic_unlock "${q.rewards.relic_unlock}"`);
    }
    for (const it of q.rewards.items ?? []) {
      if (!shopById.has(it.item_id)) {
        errors.push(`Quest ${q.id} unknown reward item_id "${it.item_id}"`);
      }
    }
  }

  // Validate NPCs & Trainers
  for (const npc of worldMaps.npcs) {
    const zone = zonesById.get(npc.zone_id);
    if (!zone) {
      errors.push(`NPC ${npc.id} unknown zone_id "${npc.zone_id}"`);
    } else if (npc.x < 0 || npc.x >= zone.width || npc.y < 0 || npc.y >= zone.height) {
      errors.push(`NPC ${npc.id} out of bounds (${npc.x},${npc.y}) in ${zone.id}`);
    }
    if (npc.reward_tm && !tmsByCode.has(npc.reward_tm)) {
      errors.push(`NPC ${npc.id} unknown reward_tm "${npc.reward_tm}"`);
    }
    for (const mon of npc.team) {
      if (!pokemonById.has(mon.species_id)) {
        errors.push(`NPC ${npc.id} unknown species_id ${mon.species_id}`);
      }
      if (mon.ability && !abilitiesByName.has(mon.ability)) {
        errors.push(`NPC ${npc.id} unknown ability "${mon.ability}"`);
      }
      for (const mv of mon.moves) {
        if (!movesByName.has(mv)) {
          errors.push(`NPC ${npc.id} (species #${mon.species_id}) unknown move "${mv}"`);
        }
      }
    }
  }

  // Validate Portals 2-way symmetry, bounds, and 181/181 spawn coverage
  const spawnedSpecies = new Set<number>();
  for (const zone of worldMaps.zones) {
    for (const p of zone.portals) {
      const targetZone = zonesById.get(p.target_zone);
      if (!targetZone) {
        errors.push(`Zone ${zone.id} portal points to unknown zone "${p.target_zone}"`);
        continue;
      }
      if (p.x < 0 || p.x >= zone.width || p.y < 0 || p.y >= zone.height) {
        errors.push(`Zone ${zone.id} portal (${p.x},${p.y}) out of bounds`);
      }
      if (p.target_x < 0 || p.target_x >= targetZone.width || p.target_y < 0 || p.target_y >= targetZone.height) {
        errors.push(`Zone ${zone.id} portal target (${p.target_x},${p.target_y}) out of bounds in ${targetZone.id}`);
      }
      const reverse = targetZone.portals.find((rp) => rp.target_zone === zone.id);
      if (!reverse) {
        errors.push(`Portal ${zone.id} -> ${targetZone.id} is NOT bidirectional!`);
      }
    }
    for (const s of zone.spawns) {
      if (!pokemonById.has(s.species_id)) {
        errors.push(`Zone ${zone.id} spawn references unknown species_id ${s.species_id}`);
      }
      spawnedSpecies.add(s.species_id);
    }
  }

  const missingSpawns = pokemon.filter((p) => !spawnedSpecies.has(p.id));
  if (missingSpawns.length > 0) {
    errors.push(
      `Missing ${missingSpawns.length} species from wild spawns: ${missingSpawns
        .map((p) => `#${p.id} ${p.name}`)
        .join(', ')}`,
    );
  }

  if (errors.length > 0) {
    console.error('❌ Game data compilation failed with validation errors:');
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  // Write all 9 clean generated JSON files
  writeJson('types_18.json', typeChart);
  writeJson('pokemon.json', pokemon);
  writeJson('national_pokedex.json', nationalPokedex);
  writeJson('moves.json', moves);
  writeJson('abilities.json', abilities);
  writeJson('tms_tutors_bfs.json', tmsTutorsBfs);
  writeJson('outfits_relics.json', outfitsRelics);
  writeJson('quests.json', questsBundle);
  writeJson('world_maps.json', worldMaps);

  console.log('✅ Compiled @pokemon/game-data successfully!');
  console.log(
    `   Types: 18 | Playable Pokemon: ${pokemon.length} | National Pokédex (VN+PDB): ${nationalPokedex.length} | Moves: ${moves.length} (${moveVi.size} VI) | Abilities: ${abilities.length} (${abilityVi.size} VI)`,
  );
  console.log(
    `   TMs: ${tmsTutorsBfs.tms.length} | Tutors: ${tmsTutorsBfs.tutors.length} | BFS: ${tmsTutorsBfs.bfs.length}`,
  );
  console.log(
    `   Outfits: ${OUTFIT_SETS_18.length} (+${SPECIAL_OUTFITS_6.length} Special) | Relics: ${RELICS_36.length} | Held: ${HELD_ITEMS_19.length} | Cosmetics: ${COSMETICS_18.length} | Balls: ${POKEBALLS_16.length} | Megas: ${MEGA_EVOLUTIONS_15.length} | Shop: ${shopCatalog.length}`,
  );
  console.log(
    `   Quests: ${ALL_QUESTS_82.length} | Raid Bosses: ${RAID_BOSSES_4.length} | Zones: ${worldMaps.zones.length} | NPCs/Trainers: ${worldMaps.npcs.length} | Spawn Coverage: ${spawnedSpecies.size}/181`,
  );
}

main();
