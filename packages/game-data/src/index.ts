import typesJson from './generated/types_18.json';
import pokemonJson from './generated/pokemon.json';
import pokemonFormsJson from './generated/pokemon_forms.json';
import nationalPokedexJson from './generated/national_pokedex.json';
import movesJson from './generated/moves.json';
import abilitiesJson from './generated/abilities.json';
import tmsTutorsBfsJson from './generated/tms_tutors_bfs.json';
import outfitsRelicsJson from './generated/outfits_relics.json';
import questsJson from './generated/quests.json';
import worldMapsJson from './generated/world_maps.json';

import type {
  AbilityDef,
  BattleRelicDef,
  BFSDef,
  BFSId,
  CosmeticDef,
  HeldItemDef,
  MapZoneDef,
  MegaEvolutionDef,
  MoveDef,
  NationalPokemonEntry,
  NpcTrainerDef,
  OutfitPieceDef,
  OutfitSetDef,
  PokeBallDef,
  PokemonFormDef,
  PokemonSpecies,
  PokemonType,
  QuestDef,
  RaidBossDef,
  ShopItemDef,
  SpecialOutfitDef,
  TMDef,
  TutorScrollDef,
  TypeChartData,
  ZCrystalDef,
} from './types';

export * from './types';
export * from './schemas';

export const TYPE_CHART: TypeChartData = typesJson as TypeChartData;
export const POKEMON_LIST: readonly PokemonSpecies[] = pokemonJson as PokemonSpecies[];
export const POKEMON_FORMS_LIST: readonly PokemonFormDef[] = pokemonFormsJson as PokemonFormDef[];
export const NATIONAL_POKEDEX_LIST: readonly NationalPokemonEntry[] =
  nationalPokedexJson as NationalPokemonEntry[];
export const MOVES_LIST: readonly MoveDef[] = movesJson as MoveDef[];
export const ABILITIES_LIST: readonly AbilityDef[] = abilitiesJson as AbilityDef[];

const tmsBundle = tmsTutorsBfsJson as {
  tms: TMDef[];
  tutors: TutorScrollDef[];
  bfs: BFSDef[];
};
export const TMS_LIST: readonly TMDef[] = tmsBundle.tms;
export const TUTOR_SCROLLS_LIST: readonly TutorScrollDef[] = tmsBundle.tutors;
export const BFS_LIST: readonly BFSDef[] = tmsBundle.bfs;

const gearBundle = outfitsRelicsJson as {
  outfit_sets: OutfitSetDef[];
  special_outfits: SpecialOutfitDef[];
  relics: BattleRelicDef[];
  held_items: HeldItemDef[];
  cosmetics: CosmeticDef[];
  pokeballs: PokeBallDef[];
  mega_evolutions: MegaEvolutionDef[];
  z_crystals?: ZCrystalDef[];
  shop_catalog: ShopItemDef[];
};
export const OUTFIT_SETS_LIST: readonly OutfitSetDef[] = gearBundle.outfit_sets;
export const SPECIAL_OUTFITS_LIST: readonly SpecialOutfitDef[] = gearBundle.special_outfits;
export const RELICS_LIST: readonly BattleRelicDef[] = gearBundle.relics;
export const HELD_ITEMS_LIST: readonly HeldItemDef[] = gearBundle.held_items;
export const COSMETICS_LIST: readonly CosmeticDef[] = gearBundle.cosmetics;
export const POKEBALLS_LIST: readonly PokeBallDef[] = gearBundle.pokeballs;
export const MEGA_EVOLUTIONS_LIST: readonly MegaEvolutionDef[] = gearBundle.mega_evolutions;
export const Z_CRYSTALS_LIST: readonly ZCrystalDef[] = gearBundle.z_crystals ?? [];
export const SHOP_CATALOG: readonly ShopItemDef[] = gearBundle.shop_catalog;

const questsBundle = questsJson as {
  quests: QuestDef[];
  raid_bosses: RaidBossDef[];
};
export const QUESTS_LIST: readonly QuestDef[] = questsBundle.quests;
export const RAID_BOSSES_LIST: readonly RaidBossDef[] = questsBundle.raid_bosses;

const worldBundle = worldMapsJson as {
  zones: MapZoneDef[];
  npcs: NpcTrainerDef[];
};
export const ZONES_LIST: readonly MapZoneDef[] = worldBundle.zones;
export const NPCS_LIST: readonly NpcTrainerDef[] = worldBundle.npcs;

// ==================== O(1) LOOKUP REGISTRIES ====================

export const POKEMON_BY_ID: Record<number, PokemonSpecies> = Object.fromEntries(
  POKEMON_LIST.map((p) => [p.id, p]),
);

export const NATIONAL_POKEDEX_BY_ID: Record<number, NationalPokemonEntry> = Object.fromEntries(
  NATIONAL_POKEDEX_LIST.map((p) => [p.id, p]),
);

export const POKEMON_BY_NAME: Record<string, PokemonSpecies> = Object.fromEntries(
  POKEMON_LIST.map((p) => [p.name, p]),
);

export const POKEMON_FORMS_BY_ID: Record<string, PokemonFormDef> = Object.fromEntries(
  POKEMON_FORMS_LIST.map((f) => [f.id, f]),
);

export const POKEMON_FORMS_BY_SPECIES: Record<number, PokemonFormDef[]> = POKEMON_FORMS_LIST.reduce<
  Record<number, PokemonFormDef[]>
>((acc, form) => {
  if (!acc[form.species_id]) {
    acc[form.species_id] = [];
  }
  acc[form.species_id].push(form);
  return acc;
}, {});

export const Z_CRYSTALS_BY_ID: Record<string, ZCrystalDef> = Object.fromEntries(
  Z_CRYSTALS_LIST.map((z) => [z.id, z]),
);

export const MOVES_BY_NAME: Record<string, MoveDef> = Object.fromEntries(
  MOVES_LIST.map((m) => [m.name, m]),
);

export const ABILITIES_BY_NAME: Record<string, AbilityDef> = Object.fromEntries(
  ABILITIES_LIST.map((a) => [a.name, a]),
);

export const QUESTS_BY_ID: Record<string, QuestDef> = Object.fromEntries(
  QUESTS_LIST.map((q) => [q.id, q]),
);

export const TMS_BY_CODE: Record<string, TMDef> = Object.fromEntries(
  TMS_LIST.map((tm) => [tm.code, tm]),
);

export const TUTORS_BY_CODE: Record<string, TutorScrollDef> = Object.fromEntries(
  TUTOR_SCROLLS_LIST.map((t) => [t.code, t]),
);

export const BFS_BY_ID: Record<BFSId, BFSDef> = Object.fromEntries(
  BFS_LIST.map((b) => [b.id, b]),
) as Record<BFSId, BFSDef>;

export const OUTFIT_SETS_BY_ID: Record<string, OutfitSetDef> = Object.fromEntries(
  OUTFIT_SETS_LIST.map((s) => [s.id, s]),
);

export interface IndexedOutfitPiece extends OutfitPieceDef {
  set_id: string;
  type: PokemonType;
}

export const OUTFIT_PIECES_BY_ID: Record<string, IndexedOutfitPiece> = Object.fromEntries(
  OUTFIT_SETS_LIST.flatMap((set) =>
    set.pieces.map((piece) => [
      piece.id,
      {
        ...piece,
        set_id: set.id,
        type: set.type,
      },
    ]),
  ),
);

export const SPECIAL_OUTFITS_BY_ID: Record<string, SpecialOutfitDef> = Object.fromEntries(
  SPECIAL_OUTFITS_LIST.map((s) => [s.id, s]),
);

export const RELICS_BY_ID: Record<string, BattleRelicDef> = Object.fromEntries(
  RELICS_LIST.map((r) => [r.id, r]),
);

export const HELD_ITEMS_BY_ID: Record<string, HeldItemDef> = Object.fromEntries(
  HELD_ITEMS_LIST.map((h) => [h.id, h]),
);

export const COSMETICS_BY_ID: Record<string, CosmeticDef> = Object.fromEntries(
  COSMETICS_LIST.map((c) => [c.id, c]),
);

export const POKEBALLS_BY_ID: Record<string, PokeBallDef> = Object.fromEntries(
  POKEBALLS_LIST.map((b) => [b.id, b]),
);

export const MEGA_EVOS_BY_ID: Record<string, MegaEvolutionDef> = Object.fromEntries(
  MEGA_EVOLUTIONS_LIST.map((m) => [m.id, m]),
);

export const MEGA_EVOS_BY_SPECIES: Record<number, MegaEvolutionDef[]> = MEGA_EVOLUTIONS_LIST.reduce<
  Record<number, MegaEvolutionDef[]>
>((acc, mega) => {
  if (!acc[mega.species_id]) {
    acc[mega.species_id] = [];
  }
  acc[mega.species_id].push(mega);
  return acc;
}, {});

export const ZONES_BY_ID: Record<string, MapZoneDef> = Object.fromEntries(
  ZONES_LIST.map((z) => [z.id, z]),
);

export const NPCS_BY_ID: Record<string, NpcTrainerDef> = Object.fromEntries(
  NPCS_LIST.map((n) => [n.id, n]),
);

export const RAID_BOSSES_BY_EVENT: Record<string, RaidBossDef> = Object.fromEntries(
  RAID_BOSSES_LIST.map((rb) => [rb.event_id, rb]),
);

export const SHOP_ITEMS_BY_ID: Record<string, ShopItemDef> = Object.fromEntries(
  SHOP_CATALOG.map((item) => [item.item_id, item]),
);

export function getTypeEffectiveness(moveType: PokemonType, defenderTypes: readonly PokemonType[]): number {
  let mult = 1;
  const row = TYPE_CHART.matrix_18x18[moveType];
  for (const defType of defenderTypes) {
    mult *= row[defType] ?? 1;
  }
  return mult;
}
