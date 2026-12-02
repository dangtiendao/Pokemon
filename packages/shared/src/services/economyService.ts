import {
  COSMETICS_BY_ID,
  HELD_ITEMS_BY_ID,
  MOVES_BY_NAME,
  OUTFIT_PIECES_BY_ID,
  OUTFIT_SETS_BY_ID,
  POKEMON_BY_ID,
  POKEMON_BY_NAME,
  POKEMON_TYPES_18,
  RELICS_BY_ID,
  SHOP_ITEMS_BY_ID,
  SPECIAL_OUTFITS_BY_ID,
  TMS_BY_CODE,
  TUTORS_BY_CODE,
  ZONES_BY_ID,
  type OutfitSlot,
  type OutfitTier,
  type PokemonType,
} from '@pokemon/game-data';
import {
  SeededRng,
  STAT_KEYS,
  applyEvolution,
  checkEvolution,
  computeEvolutionSuccessChance,
  createPokemonInstance,
  getWorldClock,
  hashSeed,
  type BattleSnapshot,
  type GuildInfo,
  type MarketListing,
  type PlayerProfile,
  type PokemonInstance,
  type StatBlock,
  type WorldClockState,
} from '../core';
import { BattleService, resolveNpcForPlayer } from './battleService';
import type { IGameDatabase } from './dbInterface';
import { badRequest, conflict, notFound } from './errors';
import type { QuestService } from './questService';
import {
  advanceDailyMission,
  ensureDailyState,
  evaluateAchievements,
} from './retentionService';

const VALID_OUTFIT_SLOTS = new Set<OutfitSlot>([
  'HEAD',
  'BODY',
  'LEGS_BOOTS',
  'ACCESSORY_CLOAK',
]);

const OUTFIT_TIER_COSTS: Readonly<Record<OutfitTier, { pokedollars: number; raid_emblems: number }>> = {
  1: { pokedollars: 5000, raid_emblems: 0 },
  2: { pokedollars: 15000, raid_emblems: 100 },
  3: { pokedollars: 40000, raid_emblems: 200 },
  4: { pokedollars: 100000, raid_emblems: 300 },
};

const STARTER_SPECIES_ID: Readonly<Record<'bulbasaur' | 'charmander' | 'squirtle', number>> = {
  bulbasaur: 1,
  charmander: 4,
  squirtle: 7,
};

function addUnique<T>(arr: T[], value: T): void {
  if (!arr.includes(value)) arr.push(value);
}

function findOwnedPokemon(
  profile: PlayerProfile,
  uid: string,
): { container: 'party' | 'pc_box'; index: number; pokemon: PokemonInstance } | null {
  const partyIdx = profile.party.findIndex((p) => p.uid === uid);
  if (partyIdx >= 0) {
    return { container: 'party', index: partyIdx, pokemon: profile.party[partyIdx]! };
  }
  const boxIdx = profile.pc_box.findIndex((p) => p.uid === uid);
  if (boxIdx >= 0) {
    return { container: 'pc_box', index: boxIdx, pokemon: profile.pc_box[boxIdx]! };
  }
  return null;
}

function resolveBaseSpeciesId(speciesId: number): number {
  const sp = POKEMON_BY_ID[speciesId];
  if (!sp || sp.evolution_chain.length === 0) return speciesId;
  const firstChain = sp.evolution_chain[0]!;
  const rootToken = firstChain.split('->')[0]!.split('(')[0]!.trim().toLowerCase();
  const rootSpecies = POKEMON_BY_NAME[rootToken];
  return rootSpecies ? rootSpecies.id : speciesId;
}

export interface NpcInteractResult {
  dialogue: {
    npc_id: string;
    npc_name: string;
    text: string;
    action?: 'BATTLE' | 'HEAL' | 'SHOP' | 'QUEST';
  };
  battle?: BattleSnapshot;
  profile: PlayerProfile;
}

export class EconomyService {
  constructor(
    private readonly db: IGameDatabase,
    private readonly questService: QuestService,
    private readonly battleService: BattleService,
  ) {}

  // ==================== STARTER & POKEMON MANAGEMENT ====================

  chooseStarter(
    profile: PlayerProfile,
    starter: 'bulbasaur' | 'charmander' | 'squirtle',
  ): PlayerProfile {
    if (profile.starter_choice !== null) {
      throw conflict(`Starter already chosen (${profile.starter_choice}).`);
    }
    const speciesId = STARTER_SPECIES_ID[starter];
    if (!speciesId) {
      throw badRequest(`Invalid starter "${starter}".`);
    }

    const rng = new SeededRng(hashSeed(`starter:${profile.id}:${starter}:${Date.now()}`));
    const starterMon = createPokemonInstance({
      speciesId,
      level: 5,
      rng,
      ivs: {
        hp: rng.int(18, 31),
        atk: rng.int(18, 31),
        def: rng.int(18, 31),
        spa: rng.int(18, 31),
        spd: rng.int(18, 31),
        spe: rng.int(18, 31),
      },
      isShiny: false,
      isAlpha: false,
      caughtZone: 'pallet_town',
      caughtAt: new Date().toISOString(),
      otName: profile.display_name,
    });

    profile.starter_choice = starter;
    profile.party.push(starterMon);
    profile.partner_uid = starterMon.uid;
    addUnique(profile.pokedex_seen, speciesId);
    addUnique(profile.pokedex_caught, speciesId);

    this.questService.recordEvent(profile, { type: 'TALK_NPC', npcId: 'npc_prof_oak' });
    this.db.saveProfile(profile);
    this.db.logAudit(profile.id, 'CHOOSE_STARTER', { starter, species_id: speciesId });
    return profile;
  }

  reorderParty(
    profile: PlayerProfile,
    partyUids: string[],
    boxUids: string[],
    partnerUid: string | null,
  ): PlayerProfile {
    if (partyUids.length > 6) {
      throw badRequest('Active party cannot hold more than 6 Pokémon.');
    }

    const allOwned = new Map<string, PokemonInstance>();
    for (const p of profile.party) allOwned.set(p.uid, p);
    for (const p of profile.pc_box) allOwned.set(p.uid, p);

    if (allOwned.size > 0 && partyUids.length === 0) {
      throw badRequest('Active party must contain at least 1 Pokémon.');
    }

    const combined = [...partyUids, ...boxUids];
    const uniqueCombined = new Set(combined);
    if (uniqueCombined.size !== combined.length || uniqueCombined.size !== allOwned.size) {
      throw badRequest('Party and box UIDs must match your exact owned Pokémon without duplicates.');
    }
    for (const uid of combined) {
      if (!allOwned.has(uid)) {
        throw badRequest(`Unknown Pokémon UID "${uid}".`);
      }
    }
    if (partnerUid !== null && !allOwned.has(partnerUid)) {
      throw badRequest(`Invalid partner_uid "${partnerUid}".`);
    }
    for (const uid of partyUids) {
      if (profile.daycare_uids.includes(uid)) {
        throw badRequest(`Pokémon "${uid}" is currently in Daycare and cannot be moved into party.`);
      }
    }

    profile.party = partyUids.map((uid) => allOwned.get(uid)!);
    profile.pc_box = boxUids.map((uid) => allOwned.get(uid)!);
    profile.partner_uid = partnerUid;

    this.db.saveProfile(profile);
    return profile;
  }

  equipPokemon(
    profile: PlayerProfile,
    pokemonUid: string,
    heldItemId?: string | null,
    cosmeticId?: string | null,
  ): PlayerProfile {
    const found = findOwnedPokemon(profile, pokemonUid);
    if (!found) {
      throw notFound(`Pokémon "${pokemonUid}" not found.`);
    }
    const pkmn = found.pokemon;

    if (heldItemId !== undefined) {
      if (heldItemId === null) {
        if (pkmn.held_item_id) {
          profile.inventory[pkmn.held_item_id] = (profile.inventory[pkmn.held_item_id] ?? 0) + 1;
          pkmn.held_item_id = null;
        }
      } else {
        const shopDef = SHOP_ITEMS_BY_ID[heldItemId];
        const isEquippable = Boolean(
          RELICS_BY_ID[heldItemId] ||
            HELD_ITEMS_BY_ID[heldItemId] ||
            shopDef?.category === 'stone' ||
            shopDef?.category === 'relic' ||
            heldItemId === 'destiny-knot' ||
            heldItemId === 'oval-stone',
        );
        if (!isEquippable) {
          throw badRequest(`Item "${heldItemId}" cannot be equipped as a held item.`);
        }

        if (pkmn.held_item_id !== heldItemId) {
          const ownedQty = profile.inventory[heldItemId] ?? 0;
          if (ownedQty <= 0) {
            throw badRequest(`You do not own "${heldItemId}" in your inventory.`);
          }
          if (pkmn.held_item_id) {
            profile.inventory[pkmn.held_item_id] = (profile.inventory[pkmn.held_item_id] ?? 0) + 1;
          }
          profile.inventory[heldItemId] = ownedQty - 1;
          if (profile.inventory[heldItemId] === 0) delete profile.inventory[heldItemId];
          pkmn.held_item_id = heldItemId;
        }
      }
    }

    if (cosmeticId !== undefined) {
      if (cosmeticId === null) {
        pkmn.cosmetic_id = null;
      } else {
        if (!COSMETICS_BY_ID[cosmeticId]) {
          throw badRequest(`Unknown cosmetic "${cosmeticId}".`);
        }
        const unlocked =
          profile.wardrobe.unlocked_cosmetics.includes(cosmeticId) ||
          (profile.inventory[cosmeticId] ?? 0) > 0;
        if (!unlocked) {
          throw badRequest(`Cosmetic "${cosmeticId}" is not unlocked.`);
        }
        pkmn.cosmetic_id = cosmeticId;
      }
    }

    this.db.saveProfile(profile);
    return profile;
  }

  learnMove(
    profile: PlayerProfile,
    pokemonUid: string,
    sourceType: 'tm' | 'tutor',
    code: string,
    replaceIndex: number,
  ): PlayerProfile {
    const found = findOwnedPokemon(profile, pokemonUid);
    if (!found) {
      throw notFound(`Pokémon "${pokemonUid}" not found.`);
    }
    const pkmn = found.pokemon;

    let moveName: string;
    if (sourceType === 'tm') {
      const tm = TMS_BY_CODE[code];
      if (!tm) throw notFound(`TM "${code}" does not exist.`);
      if (!profile.unlocked_tms.includes(code)) {
        throw badRequest(`You have not unlocked "${code}" yet.`);
      }
      moveName = tm.move_name;
    } else {
      const tutor = TUTORS_BY_CODE[code];
      if (!tutor) throw notFound(`Move Tutor Scroll "${code}" does not exist.`);
      if (!profile.unlocked_tutors.includes(code)) {
        if (profile.bp < tutor.bp_cost) {
          throw badRequest(
            `Tutor Scroll "${code}" is locked and requires ${tutor.bp_cost} BP to learn.`,
          );
        }
        profile.bp -= tutor.bp_cost;
        addUnique(profile.unlocked_tutors, code);
      }
      moveName = tutor.move_name;
    }

    const moveDef = MOVES_BY_NAME[moveName];
    if (!moveDef) {
      throw badRequest(`Move definition "${moveName}" not found in SSOT registry.`);
    }
    if (pkmn.moves.some((m) => m.move_name === moveDef.name)) {
      throw conflict(`Pokémon already knows "${moveDef.display_name}".`);
    }
    if (!Number.isInteger(replaceIndex) || replaceIndex < 0 || replaceIndex > 3) {
      throw badRequest('replace_index must be an integer between 0 and 3.');
    }

    const newSlot = { move_name: moveDef.name, pp: moveDef.pp, max_pp: moveDef.pp };
    if (pkmn.moves.length < 4 && replaceIndex >= pkmn.moves.length) {
      pkmn.moves.push(newSlot);
    } else {
      pkmn.moves[replaceIndex] = newSlot;
    }
    if (!pkmn.learned_move_pool) {
      pkmn.learned_move_pool = pkmn.moves.map((m) => m.move_name);
    }
    addUnique(pkmn.learned_move_pool, moveDef.name);

    this.db.saveProfile(profile);
    return profile;
  }

  resolvePendingMoveLearn(
    profile: PlayerProfile,
    pokemonUid: string,
    moveName: string,
    replaceIndex: number | null,
  ): PlayerProfile {
    const found = findOwnedPokemon(profile, pokemonUid);
    if (!found) {
      throw notFound(`Pokémon "${pokemonUid}" not found.`);
    }
    const pkmn = found.pokemon;
    const moveDef = MOVES_BY_NAME[moveName];
    if (!moveDef) {
      throw badRequest(`Move definition "${moveName}" not found.`);
    }

    if (!pkmn.learned_move_pool) {
      pkmn.learned_move_pool = pkmn.moves.map((m) => m.move_name);
    }
    addUnique(pkmn.learned_move_pool, moveDef.name);

    if (replaceIndex !== null) {
      if (!Number.isInteger(replaceIndex) || replaceIndex < 0 || replaceIndex > 3) {
        throw badRequest('replace_index must be null or an integer between 0 and 3.');
      }
      if (!pkmn.moves.some((m) => m.move_name === moveDef.name)) {
        const newSlot = { move_name: moveDef.name, pp: moveDef.pp, max_pp: moveDef.pp };
        if (pkmn.moves.length < 4 && replaceIndex >= pkmn.moves.length) {
          pkmn.moves.push(newSlot);
        } else {
          pkmn.moves[replaceIndex] = newSlot;
        }
      }
    }

    if (profile.pending_move_learns) {
      profile.pending_move_learns = profile.pending_move_learns.filter(
        (p) => !(p.pokemon_uid === pokemonUid && p.move_name === moveDef.name),
      );
    }

    this.db.saveProfile(profile);
    return profile;
  }

  relearnMove(
    profile: PlayerProfile,
    pokemonUid: string,
    moveName: string,
    replaceIndex: number,
  ): PlayerProfile {
    const found = findOwnedPokemon(profile, pokemonUid);
    if (!found) {
      throw notFound(`Pokémon "${pokemonUid}" not found.`);
    }
    const pkmn = found.pokemon;
    const sp = POKEMON_BY_ID[pkmn.species_id];
    const moveDef = MOVES_BY_NAME[moveName];
    if (!moveDef) {
      throw badRequest(`Move definition "${moveName}" not found.`);
    }
    const pool = new Set(pkmn.learned_move_pool ?? pkmn.moves.map((m) => m.move_name));
    if (sp) {
      for (const entry of sp.level_up_moves) {
        if (entry.level <= pkmn.level) pool.add(entry.move);
      }
    }
    if (!pool.has(moveDef.name)) {
      throw badRequest(`"${moveDef.display_name}" is not in this Pokémon's Move Relearner pool.`);
    }
    if (pkmn.moves.some((m) => m.move_name === moveDef.name)) {
      throw conflict(`Pokémon already knows "${moveDef.display_name}".`);
    }
    if (!Number.isInteger(replaceIndex) || replaceIndex < 0 || replaceIndex > 3) {
      throw badRequest('replace_index must be an integer between 0 and 3.');
    }

    const RELEARN_COST = 500;
    if (profile.pokedollars < RELEARN_COST) {
      throw badRequest(`Cần ${RELEARN_COST} Pokédollar để Nhớ Lại Chiêu.`);
    }
    profile.pokedollars -= RELEARN_COST;

    const newSlot = { move_name: moveDef.name, pp: moveDef.pp, max_pp: moveDef.pp };
    if (pkmn.moves.length < 4 && replaceIndex >= pkmn.moves.length) {
      pkmn.moves.push(newSlot);
    } else {
      pkmn.moves[replaceIndex] = newSlot;
    }
    if (!pkmn.learned_move_pool) pkmn.learned_move_pool = [];
    addUnique(pkmn.learned_move_pool, moveDef.name);

    this.db.saveProfile(profile);
    return profile;
  }

  evolvePokemon(
    profile: PlayerProfile,
    pokemonUid: string,
    itemId?: string,
    clock: WorldClockState = getWorldClock(),
    rollOverride?: number,
  ): {
    profile: PlayerProfile;
    success: boolean;
    evolved_from: number;
    evolved_to: number;
    chance: number;
    pity_count: number;
  } {
    const found = findOwnedPokemon(profile, pokemonUid);
    if (!found) {
      throw notFound(`Pokémon "${pokemonUid}" not found.`);
    }

    if (!itemId) {
      throw badRequest(
        'Bắt buộc sử dụng Vật phẩm Tiến hóa (Đá Hệ, Linking Cord hoặc Tinh Thể Tiến Hóa).',
      );
    }

    const qty = profile.inventory[itemId] ?? 0;
    if (qty <= 0) {
      throw badRequest(`You do not have "${itemId}" in your inventory.`);
    }

    const check = checkEvolution(found.pokemon, 'item', {
      itemId,
      clock,
      zoneId: profile.zone_id,
    });

    if (!check.canEvolve || !check.targetSpeciesId) {
      throw badRequest(
        `This Pokémon does not meet evolution requirements with "${itemId}".`,
      );
    }

    // Consume 1 evolution item upfront on every attempt
    profile.inventory[itemId] = (profile.inventory[itemId] ?? 1) - 1;
    if (profile.inventory[itemId] <= 0) delete profile.inventory[itemId];

    const breakdown = computeEvolutionSuccessChance(found.pokemon, check.targetSpeciesId);
    const rng = new SeededRng(
      hashSeed(`evolve:${profile.id}:${pokemonUid}:${itemId}:${Date.now()}`),
    );
    const roll = rollOverride !== undefined ? rollOverride : rng.next();
    const succeeded = roll < breakdown.finalChance;

    const evolvedFrom = found.pokemon.species_id;

    if (!succeeded) {
      const nextPity = (found.pokemon.evolution_pity ?? 0) + 1;
      found.pokemon.evolution_pity = nextPity;
      this.db.saveProfile(profile);
      this.db.logAudit(profile.id, 'EVOLVE_FAILED', {
        pokemon_uid: pokemonUid,
        from: evolvedFrom,
        attempted_to: check.targetSpeciesId,
        item_id: itemId,
        chance: breakdown.finalChance,
        pity_count: nextPity,
      });

      return {
        profile,
        success: false,
        evolved_from: evolvedFrom,
        evolved_to: evolvedFrom,
        chance: breakdown.finalChance,
        pity_count: nextPity,
      };
    }

    const evolved = applyEvolution(found.pokemon, check.targetSpeciesId, {
      consumeHeldItem: check.consumeHeldItem,
    });

    if (found.container === 'party') {
      profile.party[found.index] = evolved;
    } else {
      profile.pc_box[found.index] = evolved;
    }

    addUnique(profile.pokedex_seen, evolved.species_id);
    addUnique(profile.pokedex_caught, evolved.species_id);
    evaluateAchievements(profile);

    const targetSp = POKEMON_BY_ID[evolved.species_id];
    this.questService.recordEvent(profile, {
      type: 'EVOLVE',
      speciesId: evolved.species_id,
      isCrossGen: Boolean(targetSp && !targetSp.is_kanto),
    });

    this.db.saveProfile(profile);
    this.db.logAudit(profile.id, 'EVOLVE', {
      pokemon_uid: pokemonUid,
      from: evolvedFrom,
      to: evolved.species_id,
      item_id: itemId,
      chance: breakdown.finalChance,
    });

    return {
      profile,
      success: true,
      evolved_from: evolvedFrom,
      evolved_to: evolved.species_id,
      chance: breakdown.finalChance,
      pity_count: 0,
    };
  }

  healPokemon(
    profile: PlayerProfile,
    itemId?: string,
    pokemonUid?: string,
  ): PlayerProfile {
    if (!itemId) {
      // Pokémon Center / Nurse Joy full restoration
      const targets = pokemonUid
        ? profile.party.filter((p) => p.uid === pokemonUid)
        : profile.party;
      if (pokemonUid && targets.length === 0) {
        throw notFound(`Pokémon "${pokemonUid}" not found in party.`);
      }
      for (const mon of targets) {
        mon.current_hp = mon.max_hp;
        mon.status = 'none';
        mon.moves = mon.moves.map((m) => ({ ...m, pp: m.max_pp }));
      }
      this.db.saveProfile(profile);
      return profile;
    }

    const itemDef = SHOP_ITEMS_BY_ID[itemId];
    if (!itemDef || itemDef.category !== 'medicine') {
      throw badRequest(`"${itemId}" is not a valid healing medicine.`);
    }
    const owned = profile.inventory[itemId] ?? 0;
    if (owned <= 0) {
      throw badRequest(`You do not have "${itemId}" in your inventory.`);
    }

    const target = pokemonUid
      ? findOwnedPokemon(profile, pokemonUid)?.pokemon
      : profile.party.find((p) =>
          itemDef.revive
            ? p.current_hp <= 0
            : p.current_hp > 0 && (p.current_hp < p.max_hp || p.status !== 'none'),
        ) ?? profile.party[0];

    if (!target) {
      throw notFound('No target Pokémon found to heal.');
    }

    if (itemDef.revive) {
      if (target.current_hp > 0) {
        throw badRequest('Target Pokémon has not fainted.');
      }
      target.current_hp =
        itemDef.item_id === 'max-revive'
          ? target.max_hp
          : Math.max(1, Math.floor(target.max_hp / 2));
      target.status = 'none';
    } else {
      if (target.current_hp <= 0) {
        throw badRequest('Cannot heal a fainted Pokémon without a Revive.');
      }
      if (itemDef.heal_hp) {
        target.current_hp = Math.min(target.max_hp, target.current_hp + itemDef.heal_hp);
      }
      if (itemDef.cures_status) {
        target.status = 'none';
      }
    }

    profile.inventory[itemId] = owned - 1;
    if (profile.inventory[itemId] === 0) delete profile.inventory[itemId];

    this.db.saveProfile(profile);
    return profile;
  }

  // ==================== WARDROBE (SSOT-2: 4 SLOTS + TRANSMOG + TIER I-IV CRAFT) ====================

  equipWardrobe(
    profile: PlayerProfile,
    slot: OutfitSlot,
    pieceId: string | null,
    isTransmog: boolean,
  ): PlayerProfile {
    if (!VALID_OUTFIT_SLOTS.has(slot)) {
      throw badRequest(`Invalid outfit slot "${slot}".`);
    }

    if (pieceId === null) {
      if (isTransmog) {
        profile.wardrobe.transmog[slot] = null;
      } else {
        profile.wardrobe.equipped[slot] = null;
      }
      this.db.saveProfile(profile);
      return profile;
    }

    const piece = OUTFIT_PIECES_BY_ID[pieceId];
    if (piece) {
      if (piece.slot !== slot) {
        throw badRequest(`Piece "${pieceId}" belongs to slot ${piece.slot}, not ${slot}.`);
      }
      const unlockedTier = profile.wardrobe.unlocked_sets[piece.set_id] ?? 0;
      if (unlockedTier < 1) {
        throw badRequest(`Outfit set "${piece.set_id}" is not unlocked yet.`);
      }
      if (isTransmog) {
        profile.wardrobe.transmog[slot] = pieceId;
      } else {
        profile.wardrobe.equipped[slot] = pieceId;
      }
      this.db.saveProfile(profile);
      return profile;
    }

    // Special Outfits are Transmog-only (0% PvP stats, SSOT-2)
    if (isTransmog && SPECIAL_OUTFITS_BY_ID[pieceId]) {
      if (!profile.wardrobe.unlocked_special.includes(pieceId)) {
        throw badRequest(`Special outfit "${pieceId}" is not unlocked yet.`);
      }
      profile.wardrobe.transmog[slot] = pieceId;
      this.db.saveProfile(profile);
      return profile;
    }

    throw badRequest(`Unknown outfit piece "${pieceId}" for ${isTransmog ? 'transmog' : 'functional'} slot.`);
  }

  craftWardrobe(profile: PlayerProfile, setId: string): { profile: PlayerProfile; new_tier: OutfitTier } {
    const setDef = OUTFIT_SETS_BY_ID[setId];
    if (!setDef) {
      throw notFound(`Outfit set "${setId}" does not exist.`);
    }

    const currentTier = profile.wardrobe.unlocked_sets[setId] ?? 0;
    if (currentTier >= 4) {
      throw conflict(`Outfit set "${setId}" is already at maximum Tier IV.`);
    }

    const nextTier = (currentTier + 1) as OutfitTier;
    const cost = OUTFIT_TIER_COSTS[nextTier];

    if (profile.pokedollars < cost.pokedollars) {
      throw badRequest(
        `Insufficient Pokédollars: Tier ${nextTier} requires ${cost.pokedollars}₽ (have ${profile.pokedollars}₽).`,
      );
    }

    let usedPityVoucher = false;
    if (cost.raid_emblems > 0) {
      if (profile.raid_emblems >= cost.raid_emblems) {
        profile.raid_emblems -= cost.raid_emblems;
      } else if ((profile.inventory['pity-voucher'] ?? 0) > 0) {
        // Pity Voucher earned after 5 Raids waives Raid Emblem requirement!
        profile.inventory['pity-voucher'] = (profile.inventory['pity-voucher'] ?? 1) - 1;
        if (profile.inventory['pity-voucher'] <= 0) delete profile.inventory['pity-voucher'];
        usedPityVoucher = true;
      } else {
        throw badRequest(
          `Insufficient Raid Emblems: Tier ${nextTier} requires ${cost.raid_emblems} Raid Emblems (or 1 Pity Voucher).`,
        );
      }
    }

    profile.pokedollars -= cost.pokedollars;
    profile.wardrobe.unlocked_sets[setId] = nextTier;

    this.db.saveProfile(profile);
    this.db.logAudit(profile.id, 'WARDROBE_CRAFT', {
      set_id: setId,
      new_tier: nextTier,
      used_pity_voucher: usedPityVoucher,
    });

    return { profile, new_tier: nextTier };
  }

  // ==================== SHOP ====================

  buyShopItem(profile: PlayerProfile, itemId: string, qty: number): PlayerProfile {
    if (!Number.isInteger(qty) || qty < 1 || qty > 99) {
      throw badRequest('Quantity must be an integer between 1 and 99.');
    }

    const item = SHOP_ITEMS_BY_ID[itemId];
    if (!item) {
      throw notFound(`Shop item "${itemId}" does not exist.`);
    }
    if (item.price <= 0) {
      throw badRequest(`Item "${itemId}" cannot be purchased in the shop.`);
    }

    // TMs and Cosmetics are one-time permanent unlocks
    const effectiveQty = item.category === 'tm' || item.category === 'cosmetic' ? 1 : qty;
    if (item.category === 'tm' && profile.unlocked_tms.includes(item.item_id)) {
      throw conflict(`TM "${item.item_id}" is already unlocked.`);
    }
    if (item.category === 'cosmetic' && profile.wardrobe.unlocked_cosmetics.includes(item.item_id)) {
      throw conflict(`Cosmetic "${item.item_id}" is already unlocked.`);
    }

    const totalCost = item.price * effectiveQty;
    if (item.currency === 'pokedollars') {
      if (profile.pokedollars < totalCost) {
        throw badRequest(`Insufficient Pokédollars: need ${totalCost}₽, have ${profile.pokedollars}₽.`);
      }
      profile.pokedollars -= totalCost;
    } else if (item.currency === 'bp') {
      if (profile.bp < totalCost) {
        throw badRequest(`Insufficient BP: need ${totalCost} BP, have ${profile.bp} BP.`);
      }
      profile.bp -= totalCost;
    } else if (item.currency === 'raid_emblems') {
      if (profile.raid_emblems < totalCost) {
        throw badRequest(
          `Insufficient Raid Emblems: need ${totalCost}, have ${profile.raid_emblems}.`,
        );
      }
      profile.raid_emblems -= totalCost;
    }

    if (item.category === 'tm') {
      addUnique(profile.unlocked_tms, item.item_id);
    } else if (item.category === 'cosmetic') {
      addUnique(profile.wardrobe.unlocked_cosmetics, item.item_id);
    } else {
      profile.inventory[item.item_id] = (profile.inventory[item.item_id] ?? 0) + effectiveQty;
      // Classic Pokémon Mart bonus: 1 free Premier Ball per 10 Poké Balls purchased
      if (item.item_id === 'poke-ball' && effectiveQty >= 10) {
        const bonusPremier = Math.floor(effectiveQty / 10);
        profile.inventory['premier-ball'] = (profile.inventory['premier-ball'] ?? 0) + bonusPremier;
      }
    }

    this.questService.recordEvent(profile, {
      type: 'COLLECT_ITEM',
      itemId: item.item_id,
      qty: effectiveQty,
    });

    this.db.saveProfile(profile);
    this.db.logAudit(profile.id, 'SHOP_BUY', {
      item_id: item.item_id,
      qty: effectiveQty,
      currency: item.currency,
      total_cost: totalCost,
    });
    return profile;
  }

  // ==================== GLOBAL MARKET (GTS) ====================

  listMarket(): MarketListing[] {
    return this.db.listActiveMarketListings();
  }

  createMarketListing(
    profile: PlayerProfile,
    pokemonUid: string,
    pricePokedollars: number,
  ): { profile: PlayerProfile; listing: MarketListing } {
    if (!Number.isInteger(pricePokedollars) || pricePokedollars < 100 || pricePokedollars > 10_000_000) {
      throw badRequest('Price must be an integer between 100 and 10,000,000 Pokédollars.');
    }

    if (profile.daycare_uids.includes(pokemonUid)) {
      throw badRequest('Withdraw this Pokémon from Daycare before listing on the Global Market.');
    }

    const found = findOwnedPokemon(profile, pokemonUid);
    if (!found) {
      throw notFound(`Pokémon "${pokemonUid}" not found.`);
    }
    if (found.container === 'party' && profile.party.length <= 1) {
      throw badRequest('You cannot list the last Pokémon in your active party.');
    }

    return this.db.runInTransaction(() => {
      const removed =
        found.container === 'party'
          ? profile.party.splice(found.index, 1)[0]!
          : profile.pc_box.splice(found.index, 1)[0]!;

      if (profile.partner_uid === pokemonUid) {
        profile.partner_uid = profile.party[0]?.uid ?? null;
      }

      const listing = this.db.createMarketListing(
        profile.id,
        profile.display_name,
        removed,
        pricePokedollars,
      );
      this.db.saveProfile(profile);
      this.db.logAudit(profile.id, 'MARKET_LIST', {
        listing_id: listing.id,
        species_id: removed.species_id,
        price: pricePokedollars,
      });

      return { profile, listing };
    });
  }

  buyMarketListing(buyerProfile: PlayerProfile, listingId: string): PlayerProfile {
    return this.db.runInTransaction(() => {
      const listing = this.db.getMarketListingById(listingId);
      if (!listing || !listing.active) {
        throw notFound(`Market listing "${listingId}" is not available.`);
      }
      if (listing.seller_id === buyerProfile.id) {
        throw badRequest('You cannot purchase your own market listing.');
      }
      if (buyerProfile.pokedollars < listing.price_pokedollars) {
        throw badRequest(
          `Insufficient Pokédollars: need ${listing.price_pokedollars}₽, have ${buyerProfile.pokedollars}₽.`,
        );
      }

      const markedSold = this.db.markMarketListingSold(listingId);
      if (!markedSold) {
        throw conflict('Listing was already purchased by another player.');
      }

      buyerProfile.pokedollars -= listing.price_pokedollars;
      const boughtMon = listing.pokemon;
      if (buyerProfile.party.length < 6) {
        buyerProfile.party.push(boughtMon);
      } else {
        buyerProfile.pc_box.push(boughtMon);
      }
      addUnique(buyerProfile.pokedex_seen, boughtMon.species_id);
      addUnique(buyerProfile.pokedex_caught, boughtMon.species_id);

      const sellerProfile = this.db.getProfileById(listing.seller_id);
      if (sellerProfile) {
        sellerProfile.pokedollars += listing.price_pokedollars;
        this.db.saveProfile(sellerProfile);
      }

      this.db.saveProfile(buyerProfile);
      this.db.logAudit(buyerProfile.id, 'MARKET_BUY', {
        listing_id: listingId,
        seller_id: listing.seller_id,
        price: listing.price_pokedollars,
        species_id: boughtMon.species_id,
      });

      return buyerProfile;
    });
  }

  // ==================== NPC TRADE ====================

  npcTrade(
    profile: PlayerProfile,
    speciesId: number,
    pokemonUid: string,
  ): { profile: PlayerProfile; received: PokemonInstance } {
    const targetSpecies = POKEMON_BY_ID[speciesId];
    if (!targetSpecies) {
      throw notFound(`Target species #${speciesId} does not exist.`);
    }
    if (targetSpecies.is_legendary || targetSpecies.is_mythical) {
      throw badRequest('Legendary and Mythical Pokémon cannot be obtained via NPC Trade.');
    }
    if (profile.daycare_uids.includes(pokemonUid)) {
      throw badRequest('Withdraw this Pokémon from Daycare before trading.');
    }

    const found = findOwnedPokemon(profile, pokemonUid);
    if (!found) {
      throw notFound(`Offered Pokémon "${pokemonUid}" not found.`);
    }

    const rng = new SeededRng(hashSeed(`npctrade:${profile.id}:${speciesId}:${Date.now()}`));
    const received = createPokemonInstance({
      speciesId: targetSpecies.id,
      level: found.pokemon.level,
      rng,
      ivs: {
        hp: rng.int(20, 31),
        atk: rng.int(20, 31),
        def: rng.int(20, 31),
        spa: rng.int(20, 31),
        spd: rng.int(20, 31),
        spe: rng.int(20, 31),
      },
      caughtZone: profile.zone_id,
      caughtAt: new Date().toISOString(),
      otName: 'Kanto NPC Trader',
    });

    if (found.container === 'party') {
      profile.party[found.index] = received;
    } else {
      profile.pc_box[found.index] = received;
    }
    if (profile.partner_uid === pokemonUid) {
      profile.partner_uid = received.uid;
    }

    addUnique(profile.pokedex_seen, received.species_id);
    addUnique(profile.pokedex_caught, received.species_id);

    this.questService.recordEvent(profile, { type: 'TALK_NPC', npcId: 'npc_trade_collector' });
    this.db.saveProfile(profile);
    this.db.logAudit(profile.id, 'NPC_TRADE', {
      offered_species: found.pokemon.species_id,
      received_species: received.species_id,
    });

    return { profile, received };
  }

  // ==================== GUILDS ====================

  listGuilds(): GuildInfo[] {
    return this.db.listGuilds();
  }

  createGuild(
    profile: PlayerProfile,
    name: string,
    tag: string,
    gymType: PokemonType,
  ): { profile: PlayerProfile; guild: GuildInfo } {
    if (profile.guild_id) {
      throw conflict('You are already a member of a Guild.');
    }
    const cleanName = name.trim();
    const cleanTag = tag.trim().toUpperCase();
    if (cleanName.length < 3 || cleanName.length > 32) {
      throw badRequest('Guild name must be 3-32 characters.');
    }
    if (cleanTag.length < 2 || cleanTag.length > 6) {
      throw badRequest('Guild tag must be 2-6 characters.');
    }
    if (!POKEMON_TYPES_18.includes(gymType)) {
      throw badRequest(`Invalid gym_type "${gymType}".`);
    }
    if (this.db.getGuildByName(cleanName)) {
      throw conflict(`Guild name "${cleanName}" already exists.`);
    }

    return this.db.runInTransaction(() => {
      const guild = this.db.createGuild(
        cleanName,
        cleanTag,
        profile.id,
        profile.display_name,
        gymType,
      );
      profile.guild_id = guild.id;
      this.db.saveProfile(profile);
      this.db.logAudit(profile.id, 'GUILD_CREATE', { guild_id: guild.id, name: cleanName, gym_type: gymType });
      return { profile, guild };
    });
  }

  joinGuild(profile: PlayerProfile, guildId: string): { profile: PlayerProfile; guild: GuildInfo } {
    if (profile.guild_id) {
      throw conflict('You are already a member of a Guild.');
    }
    const guild = this.db.getGuildById(guildId);
    if (!guild) {
      throw notFound(`Guild "${guildId}" not found.`);
    }
    if (guild.members.some((m) => m.id === profile.id)) {
      profile.guild_id = guild.id;
      this.db.saveProfile(profile);
      return { profile, guild };
    }

    return this.db.runInTransaction(() => {
      guild.members.push({
        id: profile.id,
        display_name: profile.display_name,
        role: 'MEMBER',
      });
      this.db.updateGuild(guild);
      profile.guild_id = guild.id;
      this.db.saveProfile(profile);
      this.db.logAudit(profile.id, 'GUILD_JOIN', { guild_id: guild.id });
      return { profile, guild };
    });
  }

  // ==================== DAYCARE & BREEDING ====================

  depositDaycare(profile: PlayerProfile, pokemonUid: string): PlayerProfile {
    if (profile.daycare_uids.length >= 2) {
      throw badRequest('Daycare already holds the maximum of 2 Pokémon.');
    }
    if (profile.daycare_uids.includes(pokemonUid)) {
      throw conflict('Pokémon is already deposited in Daycare.');
    }

    const found = findOwnedPokemon(profile, pokemonUid);
    if (!found) {
      throw notFound(`Pokémon "${pokemonUid}" not found.`);
    }
    if (found.container === 'party' && profile.party.length <= 1) {
      throw badRequest('You must keep at least 1 Pokémon in your active party.');
    }

    if (found.container === 'party') {
      const mon = profile.party.splice(found.index, 1)[0]!;
      profile.pc_box.push(mon);
      if (profile.partner_uid === pokemonUid) {
        profile.partner_uid = profile.party[0]?.uid ?? null;
      }
    }

    profile.daycare_uids.push(pokemonUid);
    this.db.saveProfile(profile);
    return profile;
  }

  withdrawDaycare(profile: PlayerProfile, pokemonUid: string): PlayerProfile {
    const idx = profile.daycare_uids.indexOf(pokemonUid);
    if (idx < 0) {
      throw notFound(`Pokémon "${pokemonUid}" is not in Daycare.`);
    }
    profile.daycare_uids.splice(idx, 1);

    const boxIdx = profile.pc_box.findIndex((p) => p.uid === pokemonUid);
    if (boxIdx >= 0 && profile.party.length < 6) {
      const mon = profile.pc_box.splice(boxIdx, 1)[0]!;
      profile.party.push(mon);
    }

    this.db.saveProfile(profile);
    return profile;
  }

  breedDaycare(profile: PlayerProfile): { profile: PlayerProfile; hatched: PokemonInstance } {
    if (profile.daycare_uids.length < 2) {
      throw badRequest('Daycare requires 2 deposited Pokémon to breed.');
    }

    const p1 = findOwnedPokemon(profile, profile.daycare_uids[0]!)?.pokemon;
    const p2 = findOwnedPokemon(profile, profile.daycare_uids[1]!)?.pokemon;
    if (!p1 || !p2) {
      throw badRequest('Both Daycare parents must exist in your collection.');
    }

    const sp1 = POKEMON_BY_ID[p1.species_id];
    const sp2 = POKEMON_BY_ID[p2.species_id];
    if (!sp1 || !sp2) {
      throw badRequest('Invalid parent species.');
    }
    if (sp1.is_legendary || sp1.is_mythical || sp2.is_legendary || sp2.is_mythical) {
      throw badRequest('Legendary and Mythical Pokémon cannot breed.');
    }

    // Ditto (#132) can breed with any non-legendary species; otherwise base form of Parent 1
    const sourceParent = p1.species_id === 132 && p2.species_id !== 132 ? p2 : p1;
    const eggSpeciesId = resolveBaseSpeciesId(sourceParent.species_id);
    const rng = new SeededRng(hashSeed(`breed:${profile.id}:${p1.uid}:${p2.uid}:${Date.now()}`));

    // Inherit 3 IVs (or 5 with Destiny Knot) directly from parents
    const inheritCount =
      p1.held_item_id === 'destiny-knot' || p2.held_item_id === 'destiny-knot' ? 5 : 3;
    const shuffledKeys = [...STAT_KEYS];
    for (let i = shuffledKeys.length - 1; i > 0; i--) {
      const j = rng.int(0, i);
      const tmp = shuffledKeys[i]!;
      shuffledKeys[i] = shuffledKeys[j]!;
      shuffledKeys[j] = tmp;
    }
    const inheritedKeys = new Set(shuffledKeys.slice(0, inheritCount));

    const ivs: StatBlock = {
      hp: rng.int(0, 31),
      atk: rng.int(0, 31),
      def: rng.int(0, 31),
      spa: rng.int(0, 31),
      spd: rng.int(0, 31),
      spe: rng.int(0, 31),
    };
    for (const key of inheritedKeys) {
      const parentChoice = rng.chance(0.5) ? p1 : p2;
      ivs[key] = parentChoice.ivs[key];
    }

    const hatched = createPokemonInstance({
      speciesId: eggSpeciesId,
      level: 1,
      rng,
      ivs,
      isAlpha: false,
      pokeballId: 'poke-ball',
      caughtZone: 'daycare',
      caughtAt: new Date().toISOString(),
      otName: profile.display_name,
    });

    if (profile.party.length < 6) {
      profile.party.push(hatched);
    } else {
      profile.pc_box.push(hatched);
    }

    addUnique(profile.pokedex_seen, hatched.species_id);
    addUnique(profile.pokedex_caught, hatched.species_id);
    ensureDailyState(profile);
    profile.stats_counters!.eggs_hatched += 1;
    advanceDailyMission(profile, 'hatch', 1);
    evaluateAchievements(profile);
    this.questService.recordEvent(profile, { type: 'TALK_NPC', npcId: 'npc_daycare_couple' });
    this.db.saveProfile(profile);
    this.db.logAudit(profile.id, 'DAYCARE_BREED', {
      parents: [p1.species_id, p2.species_id],
      hatched_species: hatched.species_id,
    });

    return { profile, hatched };
  }

  // ==================== WORLD FLY & NPC INTERACT ====================

  flyToZone(profile: PlayerProfile, targetZone: string): { profile: PlayerProfile; oldZoneId: string } {
    const zone = ZONES_BY_ID[targetZone];
    if (!zone) {
      throw notFound(`Zone "${targetZone}" does not exist.`);
    }

    const isFlyHub = Boolean(zone.fly_unlocked_by_default || zone.has_pokecenter);
    if (!isFlyHub && !profile.unlocked_bfs.includes('BFS-04')) {
      throw badRequest(
        `Fast travel to "${zone.name_vi}" requires BFS-04 Fly (unlock via MQ-13).`,
      );
    }

    const oldZoneId = profile.zone_id;
    profile.zone_id = zone.id;
    profile.x = zone.spawn_x;
    profile.y = zone.spawn_y;
    profile.interior_return_pos = null;

    this.questService.recordEvent(profile, { type: 'VISIT_ZONE', zoneId: zone.id });
    this.db.saveProfile(profile);
    return { profile, oldZoneId };
  }

  interactWithNpc(
    profile: PlayerProfile,
    npcId: string,
    clock: WorldClockState = getWorldClock(),
  ): NpcInteractResult {
    const npc = resolveNpcForPlayer(npcId, profile);
    if (!npc) {
      throw notFound(`NPC "${npcId}" does not exist.`);
    }

    // Track TALK_NPC quest objective for both requested ID and resolved variant ID
    this.questService.recordEvent(profile, { type: 'TALK_NPC', npcId });
    if (npc.id !== npcId) {
      this.questService.recordEvent(profile, { type: 'TALK_NPC', npcId: npc.id });
    }

    // Story key-item delivery hooks
    if (npc.id === 'npc_mart_viridian' && profile.quests['MQ-02']?.status === 'ACTIVE') {
      if (!profile.key_items.includes('oaks-parcel')) {
        addUnique(profile.key_items, 'oaks-parcel');
        this.questService.recordEvent(profile, { type: 'COLLECT_ITEM', itemId: 'oaks-parcel', qty: 1 });
      }
    }
    if (npc.id === 'npc_safari_warden' && profile.quests['SQ-12']?.status === 'ACTIVE') {
      if (!profile.key_items.includes('gold-teeth')) {
        addUnique(profile.key_items, 'gold-teeth');
        this.questService.recordEvent(profile, { type: 'COLLECT_ITEM', itemId: 'gold-teeth', qty: 1 });
      }
    }

    if (npc.role === 'NURSE') {
      this.healPokemon(profile);
      return {
        dialogue: {
          npc_id: npc.id,
          npc_name: npc.name,
          text: npc.dialogue_intro,
          action: 'HEAL',
        },
        profile,
      };
    }

    if (npc.role === 'MART') {
      this.db.saveProfile(profile);
      return {
        dialogue: {
          npc_id: npc.id,
          npc_name: npc.name,
          text: npc.dialogue_intro,
          action: 'SHOP',
        },
        profile,
      };
    }

    const isCombatRole =
      npc.role === 'GYM_LEADER' ||
      npc.role === 'RIVAL' ||
      npc.role === 'ROCKET' ||
      npc.role === 'ELITE_FOUR' ||
      npc.role === 'CHAMPION' ||
      npc.role === 'LEGENDARY' ||
      npc.id.startsWith('npc_interior_gym_t');

    if (isCombatRole && npc.team.length > 0) {
      const battle = this.battleService.startNpcBattle(profile, npc.id, clock);
      return {
        dialogue: {
          npc_id: npc.id,
          npc_name: npc.name,
          text: npc.dialogue_intro,
          action: 'BATTLE',
        },
        battle,
        profile,
      };
    }

    this.db.saveProfile(profile);
    return {
      dialogue: {
        npc_id: npc.id,
        npc_name: npc.name,
        text: npc.dialogue_intro,
        action: 'QUEST',
      },
      profile,
    };
  }
}
