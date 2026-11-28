import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type {
  AbilityDef,
  MegaEvolutionDef,
  MoveDef,
  NationalPokemonEntry,
  PokemonFormDef,
  PokemonFormKind,
  PokemonSpecies,
  PokemonType,
  RarityTier,
  RegionId,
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
  Z_CRYSTALS_18,
} from './compiler/outfitsRelics.ts';
import { ALL_QUESTS_82, RAID_BOSSES_4 } from './compiler/questsRaids.ts';
import { buildWorldMapsAndNpcs } from './compiler/worldMapsNpcs.ts';
import { buildAllExpansionRegions } from './compiler/regions/index.ts';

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

const PSEUDO_LEGENDARY_IDS = new Set([149, 248, 373, 376, 445, 635, 706, 784, 887, 998]);
const STARTER_IDS = new Set([
  1, 2, 3, 4, 5, 6, 7, 8, 9,
  152, 153, 154, 155, 156, 157, 158, 159, 160,
  252, 253, 254, 255, 256, 257, 258, 259, 260,
  387, 388, 389, 390, 391, 392, 393, 394, 395,
  495, 496, 497, 498, 499, 500, 501, 502, 503,
  650, 651, 652, 653, 654, 655, 656, 657, 658,
  722, 723, 724, 725, 726, 727, 728, 729, 730,
  810, 811, 812, 813, 814, 815, 816, 817, 818,
  906, 907, 908, 909, 910, 911, 912, 913, 914,
]);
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
  if (STARTER_IDS.has(raw.id)) return 'rare';
  if (raw.is_kanto && KANTO_RARE_IDS.has(raw.id)) return 'rare';
  if (raw.base_stats.bst >= 490) return 'rare';
  if (raw.capture_rate >= 190 && raw.base_stats.bst <= 340 && raw.id !== 25 && raw.id !== 37) {
    return 'common';
  }
  if (raw.capture_rate <= 60) return 'rare';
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

  // 2. abilities.json & 3. moves.json (also pull Vietnamese ability names from national_merged_vn_pdb)
  const rawNationalMerged: RawMergedNational[] = fs.existsSync(NATIONAL_MERGED_PATH)
    ? (JSON.parse(fs.readFileSync(NATIONAL_MERGED_PATH, 'utf-8')) as RawMergedNational[])
    : [];
  const mergedById = new Map(rawNationalMerged.map((m) => [m.id, m]));
  for (const m of rawNationalMerged) {
    for (const ab of m.abilities_vi ?? []) {
      if (ab.ability_id && ab.name_vi && !abilityVi.has(ab.ability_id)) {
        abilityVi.set(ab.ability_id, ab.name_vi);
      }
    }
  }

  const abilities: AbilityDef[] = rawAbilities.map((a) => ({
    ...a,
    name_vi: abilityVi.get(a.name) || a.display_name,
  }));
  const abilitiesByName = new Map(abilities.map((a) => [a.name, a]));

  const moves: MoveDef[] = rawMoves.map((m) => ({
    id: m.id,
    name: m.name,
    display_name: m.display_name,
    name_vi: moveVi.get(m.name) || m.display_name,
    type: m.type,
    category: m.category,
    power: m.category === 'status' && m.power === 0 ? null : m.power,
    accuracy: m.accuracy === 0 ? null : m.accuracy,
    pp: m.pp,
    priority: m.priority,
    target: m.target,
    ailment: m.ailment ?? 'none',
    ailment_chance: m.ailment_chance,
    effect_chance: m.effect_chance,
    effect_en: m.effect_en,
    ...(m.stat_changes && m.stat_changes.length > 0 ? { stat_changes: m.stat_changes } : {}),
    ...(m.drain ? { drain: m.drain } : {}),
    ...(m.healing ? { healing: m.healing } : {}),
    ...(m.flinch_chance ? { flinch_chance: m.flinch_chance } : {}),
    ...(m.min_hits != null ? { min_hits: m.min_hits } : {}),
    ...(m.max_hits != null ? { max_hits: m.max_hits } : {}),
    ...(m.crit_rate ? { crit_rate: m.crit_rate } : {}),
    ...(m.stat_chance ? { stat_chance: m.stat_chance } : {}),
  }));
  const movesByName = new Map(moves.map((m) => [m.name, m]));

  // 4. pokemon.json (1,025) + pokemon_forms.json + national_pokedex.json (1,025 from PokemonDB + VN Portal)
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

  interface RawPokemonForm {
    id: string;
    species_id: number;
    pokeapi_id: number;
    display_name: string;
    form_kind: PokemonFormKind;
    types: PokemonType[];
    base_stats: PokemonSpecies['base_stats'];
    abilities: PokemonSpecies['abilities'];
    level_up_moves: PokemonSpecies['level_up_moves'];
  }

  const rawFormsPath = path.join(SOURCE_DATA_DIR, 'pokemon_forms.json');
  const rawForms: RawPokemonForm[] = fs.existsSync(rawFormsPath)
    ? (JSON.parse(fs.readFileSync(rawFormsPath, 'utf-8')) as RawPokemonForm[])
    : [];
  const rawPokemonById = new Map(rawPokemon.map((p) => [p.id, p]));

  const pokemonForms: PokemonFormDef[] = rawForms.map((f) => {
    const parentAbilities = rawPokemonById.get(f.species_id)?.abilities ?? ['pressure'];
    return {
      id: f.id,
      species_id: f.species_id,
      pokeapi_id: f.pokeapi_id,
      display_name: f.display_name,
      form_kind: f.form_kind,
      types: f.types,
      base_stats: f.base_stats,
      abilities: f.abilities && f.abilities.length > 0 ? f.abilities : parentAbilities,
      level_up_moves: f.level_up_moves,
      sprite_normal: `/assets/pokemon/forms/normal/${f.id}.png`,
      sprite_shiny: `/assets/pokemon/forms/shiny/${f.id}.png`,
    };
  });

  const pokemon: PokemonSpecies[] = rawPokemon.map((p) => {
    const ext = mergedById.get(p.id);
    const zid = String(p.id).padStart(4, '0');
    const reg = (ext?.region_id ?? p.region_id ?? 'kanto') as RegionId;
    return {
      id: p.id,
      name: p.name,
      display_name: p.display_name,
      is_kanto: p.is_kanto,
      generation: ext?.generation ?? p.generation ?? 1,
      region_id: reg,
      rarity: classifyRarity(p),
      types: p.types,
      base_stats: p.base_stats,
      abilities: p.abilities,
      capture_rate: p.capture_rate,
      base_happiness: p.base_happiness,
      growth_rate: p.growth_rate,
      habitat: p.habitat ?? EXPANSION_HABITAT_FALLBACK[p.id] ?? reg,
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

  // 5. tms_tutors_bfs.json (100 TMs, 50 Tutors, 8 BFS)
  const tmsTutorsBfs = buildTmsTutorsBfs(movesByName);
  const tmsByCode = new Map(tmsTutorsBfs.tms.map((t) => [t.code, t]));
  const tutorsByCode = new Map(tmsTutorsBfs.tutors.map((t) => [t.code, t]));

  // 6. outfits_relics.json (include all Mega forms beyond the initial 15)
  const existingMegaKey = new Set(MEGA_EVOLUTIONS_15.map((m) => `${m.species_id}:${m.types.join(',')}:${m.base_stats.bst}`));
  const allMegas: MegaEvolutionDef[] = [...MEGA_EVOLUTIONS_15];
  for (const fm of pokemonForms) {
    if (fm.form_kind !== 'mega') continue;
    const key = `${fm.species_id}:${fm.types.join(',')}:${fm.base_stats.bst}`;
    if (existingMegaKey.has(key)) continue;
    existingMegaKey.add(key);
    const sp = pokemonById.get(fm.species_id);
    allMegas.push({
      id: fm.id,
      species_id: fm.species_id,
      name: fm.display_name,
      stone_name: `${sp?.display_name ?? fm.display_name}ite`,
      types: fm.types,
      ability: fm.abilities[0]?.name ?? 'pressure',
      base_stats: fm.base_stats,
    });
  }

  const shopCatalog = buildShopCatalog(tmsTutorsBfs.tms);
  const outfitsRelics = {
    outfit_sets: OUTFIT_SETS_18,
    special_outfits: SPECIAL_OUTFITS_6,
    relics: RELICS_36,
    held_items: HELD_ITEMS_19,
    cosmetics: COSMETICS_18,
    pokeballs: POKEBALLS_16,
    mega_evolutions: allMegas,
    z_crystals: Z_CRYSTALS_18,
    shop_catalog: shopCatalog,
  };
  const outfitSetsById = new Map(OUTFIT_SETS_18.map((s) => [s.id, s]));
  const specialOutfitsById = new Map(SPECIAL_OUTFITS_6.map((s) => [s.id, s]));
  const relicsById = new Map(RELICS_36.map((r) => [r.id, r]));
  const shopById = new Map(shopCatalog.map((i) => [i.item_id, i]));

  // 7. Build all 8 expansion regions (Johto, Hoenn, Sinnoh, Unova, Kalos, Alola, Galar/Hisui, Paldea)
  const expansion = buildAllExpansionRegions(pokemon, new Set(movesByName.keys()));

  // 8. world_maps.json (214+ Zones across 9 regions + 240+ NPCs & Trainers)
  const worldMaps = buildWorldMapsAndNpcs(expansion);
  const zonesById = new Map(worldMaps.zones.map((z) => [z.id, z]));
  const npcsById = new Map(worldMaps.npcs.map((n) => [n.id, n]));

  // 9. quests.json (Kanto + Research 11..20 + 8 Regions + 20 World Raid Bosses)
  const ALL_QUESTS = [...ALL_QUESTS_82, ...expansion.quests];
  const ALL_RAID_BOSSES = [...RAID_BOSSES_4, ...expansion.raidBosses];
  const questsBundle = {
    quests: ALL_QUESTS,
    raid_bosses: ALL_RAID_BOSSES,
  };
  const questsById = new Map(ALL_QUESTS.map((q) => [q.id, q]));

  // ==================== STRICT INTEGRITY VALIDATION ====================
  const errors: string[] = [];

  if (pokemon.length !== 1025) errors.push(`Expected 1025 Pokemon, got ${pokemon.length}`);
  if (moves.length < 800) errors.push(`Expected >= 800 Moves, got ${moves.length}`);
  if (abilities.length < 300) errors.push(`Expected >= 300 Abilities, got ${abilities.length}`);
  if (tmsTutorsBfs.tms.length < 60) errors.push(`Expected >= 60 TMs, got ${tmsTutorsBfs.tms.length}`);
  if (tmsTutorsBfs.tutors.length < 35) errors.push(`Expected >= 35 Tutors, got ${tmsTutorsBfs.tutors.length}`);
  if (tmsTutorsBfs.bfs.length !== 8) errors.push(`Expected 8 BFS, got ${tmsTutorsBfs.bfs.length}`);
  if (OUTFIT_SETS_18.length !== 18) errors.push(`Expected 18 Outfit Sets, got ${OUTFIT_SETS_18.length}`);
  if (SPECIAL_OUTFITS_6.length !== 6) errors.push(`Expected 6 Special Outfits, got ${SPECIAL_OUTFITS_6.length}`);
  if (RELICS_36.length !== 36) errors.push(`Expected 36 Relics, got ${RELICS_36.length}`);
  if (HELD_ITEMS_19.length !== 19) errors.push(`Expected 19 Held Items, got ${HELD_ITEMS_19.length}`);
  if (COSMETICS_18.length !== 18) errors.push(`Expected 18 Cosmetics, got ${COSMETICS_18.length}`);
  if (POKEBALLS_16.length !== 16) errors.push(`Expected 16 PokeBalls, got ${POKEBALLS_16.length}`);
  if (allMegas.length < 15) errors.push(`Expected >= 15 Megas, got ${allMegas.length}`);
  if (ALL_QUESTS.length < 150) errors.push(`Expected >= 150 Quests, got ${ALL_QUESTS.length}`);
  if (ALL_RAID_BOSSES.length < 20) errors.push(`Expected >= 20 Raid Bosses, got ${ALL_RAID_BOSSES.length}`);
  if (worldMaps.zones.length < 200) errors.push(`Expected >= 200 Zones, got ${worldMaps.zones.length}`);

  // Validate Mega Evolution species
  for (const mega of allMegas) {
    if (!pokemonById.has(mega.species_id)) {
      errors.push(`Mega ${mega.id} references missing species_id ${mega.species_id}`);
    }
  }

  // Validate Raid Bosses
  for (const rb of ALL_RAID_BOSSES) {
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

  // Validate Quests cross-references & acyclic DAG
  for (const q of ALL_QUESTS) {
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

  // Validate Quest DAG acyclicity
  const qVisitState = new Map<string, number>();
  const hasCycle = (qid: string): boolean => {
    const st = qVisitState.get(qid) ?? 0;
    if (st === 1) return true;
    if (st === 2) return false;
    qVisitState.set(qid, 1);
    const q = questsById.get(qid);
    for (const pre of q?.prereq_quests ?? []) {
      if (hasCycle(pre)) return true;
    }
    qVisitState.set(qid, 2);
    return false;
  };
  for (const q of ALL_QUESTS) {
    if (hasCycle(q.id)) {
      errors.push(`Quest cycle detected involving "${q.id}"`);
      break;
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

  // Validate Portals 2-way symmetry, bounds, full graph reachability from pallet_town, and 1025/1025 spawn coverage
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

  // BFS from pallet_town across portal graph
  const visitedZones = new Set<string>();
  const zQueue: string[] = ['pallet_town'];
  visitedZones.add('pallet_town');
  while (zQueue.length > 0) {
    const cur = zQueue.shift()!;
    const z = zonesById.get(cur);
    for (const p of z?.portals ?? []) {
      if (!visitedZones.has(p.target_zone)) {
        visitedZones.add(p.target_zone);
        zQueue.push(p.target_zone);
      }
    }
  }
  if (visitedZones.size !== worldMaps.zones.length) {
    const unreachable = worldMaps.zones.filter((z) => !visitedZones.has(z.id)).map((z) => z.id);
    errors.push(`Unreachable zones from pallet_town (${unreachable.length}): ${unreachable.slice(0, 10).join(', ')}`);
  }

  if (spawnedSpecies.size < 1025) {
    const missingIds: number[] = [];
    for (let id = 1; id <= 1025; id++) {
      if (!spawnedSpecies.has(id)) missingIds.push(id);
    }
    errors.push(`Expected all 1025 spawned species, got ${spawnedSpecies.size}. Missing (${missingIds.length}): ${missingIds.slice(0, 15).join(', ')}`);
  }

  if (errors.length > 0) {
    console.error('❌ Game data compilation failed with validation errors:');
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  // Write all 10 clean generated JSON files
  writeJson('types_18.json', typeChart);
  writeJson('pokemon.json', pokemon);
  writeJson('pokemon_forms.json', pokemonForms);
  writeJson('national_pokedex.json', nationalPokedex);
  writeJson('moves.json', moves);
  writeJson('abilities.json', abilities);
  writeJson('tms_tutors_bfs.json', tmsTutorsBfs);
  writeJson('outfits_relics.json', outfitsRelics);
  writeJson('quests.json', questsBundle);
  writeJson('world_maps.json', worldMaps);

  console.log('✅ Compiled @pokemon/game-data successfully!');
  console.log(
    `   Types: 18 | Playable Pokemon: ${pokemon.length} | Forms: ${pokemonForms.length} | National Pokédex (VN+PDB): ${nationalPokedex.length} | Moves: ${moves.length} (${moveVi.size} VI) | Abilities: ${abilities.length} (${abilityVi.size} VI)`,
  );
  console.log(
    `   TMs: ${tmsTutorsBfs.tms.length} | Tutors: ${tmsTutorsBfs.tutors.length} | BFS: ${tmsTutorsBfs.bfs.length}`,
  );
  console.log(
    `   Outfits: ${OUTFIT_SETS_18.length} (+${SPECIAL_OUTFITS_6.length} Special) | Relics: ${RELICS_36.length} | Z-Crystals: ${Z_CRYSTALS_18.length} | Held: ${HELD_ITEMS_19.length} | Cosmetics: ${COSMETICS_18.length} | Balls: ${POKEBALLS_16.length} | Megas: ${allMegas.length} | Shop: ${shopCatalog.length}`,
  );
  console.log(
    `   Quests: ${ALL_QUESTS.length} | Raid Bosses: ${ALL_RAID_BOSSES.length} | Zones: ${worldMaps.zones.length} | NPCs/Trainers: ${worldMaps.npcs.length} | Spawn Coverage: ${spawnedSpecies.size}/${pokemon.length}`,
  );
}

main();
