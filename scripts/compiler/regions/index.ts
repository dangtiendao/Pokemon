import type { PokemonSpecies } from '../../../packages/game-data/src/types.ts';
import { initRegionRosterContext, type RegionPack } from './regionHelpers.ts';
import { buildAlolaRegion } from './alola.ts';
import { buildGalarHisuiRegion } from './galarHisui.ts';
import { buildHoennRegion } from './hoenn.ts';
import { buildJohtoRegion } from './johto.ts';
import { buildKalosRegion } from './kalos.ts';
import { buildPaldeaRegion } from './paldea.ts';
import { buildSinnohRegion } from './sinnoh.ts';
import { buildUnovaRegion } from './unova.ts';

export function buildAllExpansionRegions(
  pokemonList: PokemonSpecies[],
  validMoveNames: Set<string>,
): RegionPack {
  initRegionRosterContext(pokemonList, validMoveNames);

  const packs = [
    buildJohtoRegion(pokemonList),
    buildHoennRegion(pokemonList),
    buildSinnohRegion(pokemonList),
    buildUnovaRegion(pokemonList),
    buildKalosRegion(pokemonList),
    buildAlolaRegion(pokemonList),
    buildGalarHisuiRegion(pokemonList),
    buildPaldeaRegion(pokemonList),
  ];

  return {
    zones: packs.flatMap((p) => p.zones),
    portals: packs.flatMap((p) => p.portals),
    npcs: packs.flatMap((p) => p.npcs),
    quests: packs.flatMap((p) => p.quests),
    raidBosses: packs.flatMap((p) => p.raidBosses),
  };
}
