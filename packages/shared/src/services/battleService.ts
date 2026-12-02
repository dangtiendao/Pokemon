import {
  MOVES_BY_NAME,
  NPCS_BY_ID,
  POKEMON_BY_ID,
  POKEMON_LIST,
  RAID_BOSSES_BY_EVENT,
  RAID_BOSSES_LIST,
  RELICS_BY_ID,
  RELICS_LIST,
  SHOP_ITEMS_BY_ID,
  ZONES_BY_ID,
  type NpcTrainerDef,
  type PokemonType,
  type RaidBossDef,
  type TrainerPokemonSpec,
  type WildSpawnEntry,
} from '@pokemon/game-data';
import {
  BattleEngine,
  SeededRng,
  calculateStats,
  checkEvolution,
  createPokemonInstance,
  expForLevel,
  getWorldClock,
  hashSeed,
  isGroupARelic,
  levelFromExp,
  type BattleAction,
  type BattleMode,
  type BattleSnapshot,
  type GuildInfo,
  type PlayerProfile,
  type PokemonInstance,
  type RaidLobbyInfo,
  type WorldClockState,
} from '../core';
import type { IGameDatabase } from './dbInterface';
import { resolveInteriorNpc, resolveZoneOrInteriorDef } from '../interiors';
import { badRequest, notFound } from './errors';
import type { QuestService } from './questService';
import {
  advanceDailyMission,
  ensureDailyState,
  evaluateAchievements,
} from './retentionService';

export interface LivePvpRoom {
  roomId: string;
  mode: 'PVP_RANKED' | 'PVP_CUSTOM';
  engine: BattleEngine;
  leftPlayerId: string;
  leftName: string;
  leftBattleId: string;
  rightPlayerId: string;
  rightName: string;
  rightBattleId: string;
  leftAction: BattleAction | null;
  rightAction: BattleAction | null;
  turnDeadlineMs: number;
  settled: boolean;
}

export interface CoopRaidRoom {
  lobbyId: string;
  eventId: string;
  bossName: string;
  mode: '4P' | '12P';
  bossHp: number;
  bossMaxHp: number;
  bossShields: number;
  participantBattleIds: Map<string, string>; // playerId -> battleId
  turnDeadlineMs: number;
}

export interface ActiveBattleSession {
  battleId: string;
  playerId: string;
  engine: BattleEngine;
  mode: BattleMode;
  zoneId: string;
  npc?: NpcTrainerDef;
  raidBoss?: RaidBossDef;
  raidMode?: '4P' | '12P';
  raidLobbyId?: string;
  coopRaidRoomId?: string;
  livePvpRoomId?: string;
  guildChallengeId?: string;
  wildInstance?: PokemonInstance;
  lastBallUsed?: string;
  comboCount?: number;
  isShakingPatch?: boolean;
  settled: boolean;
  createdAt: number;
}

function addUnique<T>(arr: T[], value: T): void {
  if (!arr.includes(value)) arr.push(value);
}

function clonePokemon(p: PokemonInstance): PokemonInstance {
  return {
    ...p,
    stats: { ...p.stats },
    ivs: { ...p.ivs },
    evs: { ...p.evs },
    moves: p.moves.map((m) => ({ ...m })),
  };
}

/**
 * Resolves starter-branched Rival Blue / Champion Blue NPC IDs to match
 * the player's chosen starter ('bulbasaur' | 'charmander' | 'squirtle').
 */
export function resolveNpcForPlayer(npcId: string, profile: PlayerProfile): NpcTrainerDef | undefined {
  const interiorNpc = resolveInteriorNpc(npcId, profile);
  if (interiorNpc) {
    return interiorNpc;
  }

  const suffix =
    profile.starter_choice === 'charmander'
      ? 'char'
      : profile.starter_choice === 'squirtle'
        ? 'squirt'
        : 'bulba';

  if (/^(rival_blue_[a-z0-9]+|champion_blue)_(bulba|char|squirt)$/i.test(npcId)) {
    const matchedId = npcId.replace(/_(bulba|char|squirt)$/i, `_${suffix}`);
    if (NPCS_BY_ID[matchedId]) {
      return NPCS_BY_ID[matchedId];
    }
  }

  if (NPCS_BY_ID[npcId]) {
    return NPCS_BY_ID[npcId];
  }

  const withSuffix = `${npcId}_${suffix}`;
  return NPCS_BY_ID[withSuffix];
}

function buildTrainerTeam(
  specs: readonly TrainerPokemonSpec[],
  rng: SeededRng,
  otName: string,
  zoneId: string,
): PokemonInstance[] {
  return specs.map((spec, idx) =>
    createPokemonInstance({
      speciesId: spec.species_id,
      level: spec.level,
      rng,
      uid: `npc_${spec.species_id}_${idx}_${rng.int(1000, 9999)}`,
      moves: spec.moves,
      ability: spec.ability,
      heldItemId: spec.held_item ?? null,
      isShiny: spec.is_shiny ?? false,
      isAlpha: false,
      ivs: { hp: 20, atk: 20, def: 20, spa: 20, spd: 20, spe: 20 },
      otName,
      caughtZone: zoneId,
      caughtAt: new Date().toISOString(),
    }),
  );
}

function weightedPickSpawn(entries: readonly WildSpawnEntry[], rng: SeededRng): WildSpawnEntry {
  const totalWeight = entries.reduce((sum, e) => sum + Math.max(1, e.weight), 0);
  let roll = rng.next() * totalWeight;
  for (const entry of entries) {
    roll -= Math.max(1, entry.weight);
    if (roll <= 0) return entry;
  }
  return entries[entries.length - 1]!;
}

export class BattleService {
  private readonly sessions = new Map<string, ActiveBattleSession>();
  private readonly playerActiveBattle = new Map<string, string>();
  private readonly activeRaidLobbies = new Map<string, RaidLobbyInfo>();
  private readonly livePvpRooms = new Map<string, LivePvpRoom>();
  private readonly coopRaidRooms = new Map<string, CoopRaidRoom>();

  constructor(
    private readonly db: IGameDatabase,
    private readonly questService: QuestService,
  ) {}

  isPlayerInBattle(playerId: string): boolean {
    const battleId = this.playerActiveBattle.get(playerId);
    if (!battleId) return false;
    const session = this.sessions.get(battleId);
    return Boolean(session && !session.settled);
  }

  getActiveBattleForPlayer(playerId: string): ActiveBattleSession | undefined {
    const battleId = this.playerActiveBattle.get(playerId);
    if (!battleId) return undefined;
    return this.sessions.get(battleId);
  }

  getRaidBosses(): readonly RaidBossDef[] {
    return RAID_BOSSES_LIST;
  }

  getActiveRaidLobbies(): RaidLobbyInfo[] {
    return [...this.activeRaidLobbies.values()];
  }

  private ensureUsableParty(profile: PlayerProfile): PokemonInstance[] {
    if (profile.party.length === 0) {
      throw badRequest('You need at least one PokÃ©mon in your party. Choose a starter first.');
    }
    const hasAlive = profile.party.some((p) => p.current_hp > 0);
    if (!hasAlive) {
      throw badRequest('All PokÃ©mon in your party have fainted. Heal at a PokÃ©mon Center first.');
    }
    return profile.party;
  }

  private registerSession(session: ActiveBattleSession): void {
    // Clean up any stale previous battle session for this player
    const prevId = this.playerActiveBattle.get(session.playerId);
    if (prevId) {
      this.sessions.delete(prevId);
    }
    this.sessions.set(session.battleId, session);
    this.playerActiveBattle.set(session.playerId, session.battleId);
  }

  // ==================== WILD ENCOUNTER ====================

  startWildBattle(
    profile: PlayerProfile,
    clock: WorldClockState = getWorldClock(),
    options?: { shaking?: boolean; targetSpeciesId?: number },
  ): BattleSnapshot {
    const party = this.ensureUsableParty(profile);
    const zone = ZONES_BY_ID[profile.zone_id] ?? ZONES_BY_ID['route_1'] ?? ZONES_BY_ID['pallet_town']!;
    const battleId = `bat_wild_${globalThis.crypto.randomUUID().slice(0, 12)}`;
    const rng = new SeededRng(hashSeed(`${battleId}:${Date.now()}:${profile.id}`));

    // Filter zone spawns by WorldClock period & weather (fallback to full table if empty)
    const timeWeatherFiltered = zone.spawns.filter((s) => {
      const periodOk = !s.time_periods || s.time_periods.length === 0 || s.time_periods.includes(clock.period);
      const weatherOk = !s.weathers || s.weathers.length === 0 || s.weathers.includes(clock.weather);
      return periodOk && weatherOk;
    });
    let pool =
      timeWeatherFiltered.length > 0
        ? timeWeatherFiltered
        : zone.spawns.length > 0
          ? zone.spawns
          : [{ species_id: 16, min_level: 2, max_level: 4, weight: 50, method: 'grass' as const }];

    const requestedSpeciesId =
      options?.targetSpeciesId ??
      (options?.shaking && profile.catch_combo && profile.catch_combo.count > 0
        ? profile.catch_combo.species_id
        : undefined);
    if (options?.shaking && requestedSpeciesId) {
      const matching = pool.filter((s) => s.species_id === requestedSpeciesId);
      if (matching.length > 0) {
        pool = matching;
      }
    }

    const entry = weightedPickSpawn(pool, rng);
    const level = rng.int(entry.min_level, entry.max_level);

    // Strict PokÃ©Radar Catch Combo: encountering a DIFFERENT species resets active combo to 0
    let activeCombo = 0;
    if (profile.catch_combo && profile.catch_combo.count > 0) {
      if (profile.catch_combo.species_id === entry.species_id) {
        activeCombo = profile.catch_combo.count;
      } else {
        profile.catch_combo = {
          species_id: entry.species_id,
          count: 0,
          best_count: profile.catch_combo.best_count,
        };
      }
    }

    // SSOT-2 + PokÃ©Radar Combo: applies 4pc Outfit (+25% HA & +1 Shiny/Alpha roll),
    // Heavy Fog (+15% HA), and Catch Combo / Shaking Grass odds boost
    const wildPokemon = createPokemonInstance({
      speciesId: entry.species_id,
      level,
      rng,
      wardrobe: profile.wardrobe,
      weather: clock.weather,
      isPvP: false,
      caughtZone: zone.id,
      caughtAt: new Date().toISOString(),
      otName: profile.display_name,
      catchComboCount: activeCombo,
      isShakingPatch: Boolean(options?.shaking),
    });

    addUnique(profile.pokedex_seen, wildPokemon.species_id);
    this.db.saveProfile(profile);

    const species = POKEMON_BY_ID[wildPokemon.species_id]!;
    const engine = new BattleEngine({
      battleId,
      mode: 'WILD',
      seed: hashSeed(`${battleId}:engine:${Date.now()}`),
      playerParty: party.map(clonePokemon),
      opponentParty: [clonePokemon(wildPokemon)],
      opponentName: `Wild ${species.display_name}`,
      weather: clock.weather,
      canMega: profile.has_mega_ring,
      canZMove: profile.has_z_ring,
      canDynamax: profile.has_dynamax_band,
      canTera: profile.has_tera_orb,
      playerWardrobe: profile.wardrobe,
      pokedexCaught: profile.pokedex_caught,
      hasCatchingCharm: profile.key_items.includes('catching-charm'),
      worldClock: clock,
      zoneBiome: zone.biome,
      encounterMethod: entry.method ?? 'grass',
    });

    this.registerSession({
      battleId,
      playerId: profile.id,
      engine,
      mode: 'WILD',
      zoneId: zone.id,
      wildInstance: wildPokemon,
      comboCount: activeCombo,
      isShakingPatch: Boolean(options?.shaking),
      settled: false,
      createdAt: Date.now(),
    });

    return {
      ...engine.getSnapshot(),
      ...(activeCombo > 0 ? { combo_count: activeCombo } : {}),
      ...(options?.shaking ? { is_shaking_patch: true } : {}),
    };
  }

  // ==================== NPC / RIVAL / GYM / E4 / LEGENDARY ====================

  startNpcBattle(
    profile: PlayerProfile,
    npcId: string,
    clock: WorldClockState = getWorldClock(),
  ): BattleSnapshot {
    const party = this.ensureUsableParty(profile);
    const npc = resolveNpcForPlayer(npcId, profile);
    if (!npc) {
      throw notFound(`NPC "${npcId}" not found.`);
    }
    if (npc.team.length === 0) {
      throw badRequest(`NPC "${npc.name}" does not have a battle team.`);
    }

    const battleId = `bat_npc_${globalThis.crypto.randomUUID().slice(0, 12)}`;
    const rng = new SeededRng(hashSeed(`${battleId}:${npc.id}:${Date.now()}`));

    let mode: BattleMode = 'TRAINER';
    if (npc.role === 'GYM_LEADER') mode = 'GYM';
    else if (npc.role === 'ELITE_FOUR' || npc.role === 'CHAMPION') mode = 'ELITE_FOUR';
    else if (npc.role === 'LEGENDARY') mode = 'LEGENDARY';

    const oppTeam = buildTrainerTeam(npc.team, rng, npc.name, npc.zone_id);
    for (const mon of oppTeam) {
      addUnique(profile.pokedex_seen, mon.species_id);
    }
    this.db.saveProfile(profile);

    const zone = resolveZoneOrInteriorDef(npc.zone_id) ?? resolveZoneOrInteriorDef(profile.zone_id);
    const engine = new BattleEngine({
      battleId,
      mode,
      seed: hashSeed(`${battleId}:engine:${Date.now()}`),
      playerParty: party.map(clonePokemon),
      opponentParty: oppTeam.map(clonePokemon),
      opponentName: npc.name,
      opponentTitle: npc.title,
      weather: clock.weather,
      canMega: profile.has_mega_ring,
      canZMove: profile.has_z_ring,
      canDynamax: profile.has_dynamax_band,
      canTera: profile.has_tera_orb,
      playerWardrobe: profile.wardrobe,
      pokedexCaught: profile.pokedex_caught,
      hasCatchingCharm: profile.key_items.includes('catching-charm'),
      worldClock: clock,
      zoneBiome: zone?.biome,
      rewards: {
        ...(npc.reward_pokedollars > 0 ? { pokedollars: npc.reward_pokedollars } : {}),
        ...(npc.badge ? { badge: npc.badge } : {}),
        ...(npc.reward_tm ? { tm_unlocked: npc.reward_tm } : {}),
      },
    });

    this.registerSession({
      battleId,
      playerId: profile.id,
      engine,
      mode,
      zoneId: npc.zone_id,
      npc,
      wildInstance: mode === 'LEGENDARY' ? oppTeam[0] : undefined,
      settled: false,
      createdAt: Date.now(),
    });

    return engine.getSnapshot();
  }

  // ==================== PVP RANKED (ZERO-P2W FIREWALL) / DRAFT / BATTLE TOWER ====================

  private generateCompetitiveTeam(
    count: number,
    rng: SeededRng,
    otName: string,
    preferType?: PokemonType,
    assignRelics: boolean = true,
  ): PokemonInstance[] {
    let pool = POKEMON_LIST.filter((p) => p.base_stats.bst >= 430 && !p.is_mythical && !p.is_legendary);
    if (preferType) {
      const typed = POKEMON_LIST.filter(
        (p) => p.types.includes(preferType) && p.base_stats.bst >= 380 && !p.is_mythical,
      );
      if (typed.length >= count) pool = typed;
    }
    if (pool.length < count) {
      pool = [...POKEMON_LIST];
    }

    const pickedIds = new Set<number>();
    const usedRelics = new Set<string>();
    const team: PokemonInstance[] = [];

    for (let i = 0; i < count; i++) {
      let sp = rng.pick(pool);
      let guard = 0;
      while (pickedIds.has(sp.id) && guard < 30) {
        sp = rng.pick(pool);
        guard += 1;
      }
      pickedIds.add(sp.id);

      let relicId: string | null = null;
      if (assignRelics) {
        const typeRelics = RELICS_LIST.filter(
          (r) => sp.types.includes(r.type) && !usedRelics.has(r.id),
        );
        const chosenRelic =
          typeRelics.length > 0
            ? rng.pick(typeRelics)
            : RELICS_LIST.find((r) => !usedRelics.has(r.id));
        if (chosenRelic) {
          relicId = chosenRelic.id;
          usedRelics.add(chosenRelic.id);
        }
      }

      team.push(
        createPokemonInstance({
          speciesId: sp.id,
          level: 50,
          rng,
          uid: `comp_${sp.id}_${i}_${rng.int(1000, 9999)}`,
          ivs: { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 },
          evs: { hp: 4, atk: 252, def: 0, spa: 0, spd: 0, spe: 252 },
          heldItemId: relicId,
          isPvP: true,
          otName,
          caughtZone: 'indigo_plateau',
          caughtAt: new Date().toISOString(),
        }),
      );
    }

    return team;
  }

  startPvpBattle(
    profile: PlayerProfile,
    mode: 'PVP_RANKED' | 'PVP_DRAFT' | 'PVP_CUSTOM' | 'BATTLE_TOWER',
    rentalRelics?: Record<string, string>,
    clock: WorldClockState = getWorldClock(),
  ): BattleSnapshot {
    const battleId = `bat_${mode.toLowerCase()}_${globalThis.crypto.randomUUID().slice(0, 12)}`;
    const rng = new SeededRng(hashSeed(`${battleId}:${profile.id}:${Date.now()}`));

    let playerTeam: PokemonInstance[];
    let opponentTeam: PokemonInstance[];
    let opponentName: string;
    let opponentTitle: string;
    let bpReward = 30;

    if (mode === 'PVP_DRAFT') {
      // Random Draft: 3 balanced Lv.50 PokÃ©mon generated from 1,025-species roster
      playerTeam = this.generateCompetitiveTeam(3, rng, profile.display_name, undefined, true);
      opponentTeam = this.generateCompetitiveTeam(3, rng, 'Draft Challenger', undefined, true);
      opponentName = 'Draft Rival';
      opponentTitle = 'PvP Random Draft (Lv.50 â€¢ Zero-P2W)';
      bpReward = 25;
    } else if (mode === 'PVP_CUSTOM') {
      const party = this.ensureUsableParty(profile);
      playerTeam = party.map((mon) => {
        const copy = clonePokemon(mon);
        copy.current_hp = copy.max_hp;
        copy.status = 'none';
        return copy;
      });
      opponentTeam = this.generateCompetitiveTeam(Math.min(3, Math.max(1, playerTeam.length)), rng, 'Custom Rival', undefined, true);
      opponentName = 'Custom Champion Arena';
      opponentTitle = 'PvP Tá»± Do (Mega + Z-Move + Dynamax + Terastallize)';
      bpReward = 20;
    } else if (mode === 'PVP_RANKED') {
      const party = this.ensureUsableParty(profile);
      playerTeam = party.map((mon) => {
        const copy = clonePokemon(mon);
        // Full HP restore inside normalized Lv.50 Ranked arena
        copy.current_hp = copy.max_hp;
        copy.status = 'none';
        return copy;
      });

      // Competitive Rental Box (36 Group A RLC-* free in Ranked PvP) + Relic Clause validation
      const usedRelics = new Set<string>();
      if (rentalRelics) {
        for (const [pokemonUid, relicId] of Object.entries(rentalRelics)) {
          if (!relicId) continue;
          if (!isGroupARelic(relicId) || !RELICS_BY_ID[relicId]) {
            throw badRequest(
              `Zero-P2W PvP Firewall: "${relicId}" is not a legal Season 1 Group A Relic (RLC-*).`,
            );
          }
          const targetMon = playerTeam.find((m) => m.uid === pokemonUid);
          if (!targetMon) {
            throw badRequest(`Rental relic target "${pokemonUid}" is not in your active party.`);
          }
          targetMon.held_item_id = relicId;
        }
      }

      // Enforce Relic Clause across the active Ranked PvP team (no duplicate RLC-*)
      for (const mon of playerTeam) {
        if (mon.held_item_id && isGroupARelic(mon.held_item_id)) {
          if (usedRelics.has(mon.held_item_id)) {
            throw badRequest(
              `Relic Clause violation: duplicate Relic "${mon.held_item_id}" in PvP Ranked team.`,
            );
          }
          usedRelics.add(mon.held_item_id);
        }
      }

      const oppCount = Math.max(1, Math.min(3, playerTeam.length));
      opponentTeam = this.generateCompetitiveTeam(oppCount, rng, 'Ranked Ace', undefined, true);
      opponentName = `Ace Trainer (ELO ${profile.pvp_elo})`;
      opponentTitle = 'PvP Ranked Arena (Lv.50 â€¢ Zero-P2W Firewall)';
      bpReward = 35;
    } else {
      // BATTLE_TOWER
      const party = this.ensureUsableParty(profile);
      playerTeam = party.map((mon) => {
        const copy = clonePokemon(mon);
        copy.current_hp = copy.max_hp;
        copy.status = 'none';
        return copy;
      });
      const floor = profile.battle_tower_streak + 1;
      opponentTeam = this.generateCompetitiveTeam(
        Math.min(3, Math.max(1, playerTeam.length)),
        rng,
        `Tower Boss #${floor}`,
        undefined,
        true,
      );
      opponentName = `Tower Challenger #${floor}`;
      opponentTitle = `Indigo Battle Tower â€” Streak ${profile.battle_tower_streak}`;
      bpReward = 20 + Math.min(80, floor * 5);
    }

    const engine = new BattleEngine({
      battleId,
      mode,
      seed: hashSeed(`${battleId}:engine:${Date.now()}`),
      playerParty: playerTeam,
      opponentParty: opponentTeam,
      opponentName,
      opponentTitle,
      weather: mode === 'BATTLE_TOWER' ? clock.weather : 'clear',
      canMega: profile.has_mega_ring,
      playerWardrobe: mode === 'BATTLE_TOWER' ? profile.wardrobe : null,
      worldClock: clock,
      rewards: { bp: bpReward },
    });

    this.registerSession({
      battleId,
      playerId: profile.id,
      engine,
      mode,
      zoneId: profile.zone_id,
      settled: false,
      createdAt: Date.now(),
    });

    return engine.getSnapshot();
  }

  // ==================== CO-OP RAID BOSS (WE-01..WE-04) ====================

  startRaidBattle(
    profile: PlayerProfile,
    eventId: string,
    raidMode: '4P' | '12P',
    clock: WorldClockState = getWorldClock(),
  ): BattleSnapshot {
    const party = this.ensureUsableParty(profile);
    const boss = RAID_BOSSES_BY_EVENT[eventId];
    if (!boss) {
      throw notFound(`Raid Boss event "${eventId}" not found.`);
    }

    const battleId = `bat_raid_${eventId.toLowerCase()}_${globalThis.crypto.randomUUID().slice(0, 10)}`;
    const rng = new SeededRng(hashSeed(`${battleId}:${Date.now()}`));

    const bossInstance = createPokemonInstance({
      speciesId: boss.species_id,
      level: boss.level,
      rng,
      uid: `raid_${boss.event_id}_${rng.int(1000, 9999)}`,
      nickname: boss.name_vi,
      moves: boss.moves,
      ability: boss.ability,
      isAlpha: true,
      isShiny: false,
      ivs: { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 },
      otName: 'World Raid',
      caughtZone: profile.zone_id,
      caughtAt: new Date().toISOString(),
    });

    addUnique(profile.pokedex_seen, boss.species_id);
    this.db.saveProfile(profile);

    const hpMult = raidMode === '12P' ? boss.hp_mult_12p : boss.hp_mult_4p;
    const lobbyId = `lobby_${eventId}_${battleId.slice(-6)}`;
    this.activeRaidLobbies.set(lobbyId, {
      lobby_id: lobbyId,
      event_id: boss.event_id,
      boss_name: boss.name_vi,
      species_id: boss.species_id,
      mode: raidMode,
      members: [{ id: profile.id, display_name: profile.display_name, ready: true }],
      status: 'IN_BATTLE',
    });

    const engine = new BattleEngine({
      battleId,
      mode: 'RAID_4P',
      seed: hashSeed(`${battleId}:engine:${Date.now()}`),
      playerParty: party.map(clonePokemon),
      opponentParty: [bossInstance],
      opponentName: boss.name_vi,
      opponentTitle: `Co-op Raid ${raidMode} (${boss.event_id} â€¢ HP Ã—${hpMult})`,
      weather: clock.weather,
      canMega: profile.has_mega_ring,
      canZMove: profile.has_z_ring,
      canDynamax: profile.has_dynamax_band,
      canTera: profile.has_tera_orb,
      playerWardrobe: profile.wardrobe,
      worldClock: clock,
      raidShieldBars: boss.shield_bars,
      raidHpMultiplier: hpMult,
      rewards: {
        raid_emblems: boss.reward_emblems,
        bp: boss.reward_bp,
        ...(boss.featured_tm ? { tm_unlocked: boss.featured_tm } : {}),
      },
    });

    this.registerSession({
      battleId,
      playerId: profile.id,
      engine,
      mode: 'RAID_4P',
      zoneId: profile.zone_id,
      raidBoss: boss,
      raidMode,
      raidLobbyId: lobbyId,
      settled: false,
      createdAt: Date.now(),
    });

    return engine.getSnapshot();
  }

  // ==================== GUILD GYM CHALLENGE (GvG WE-10 â€” ZERO-P2W FIREWALL) ====================

  startGuildGymChallenge(
    profile: PlayerProfile,
    guild: GuildInfo,
    clock: WorldClockState = getWorldClock(),
  ): BattleSnapshot {
    const party = this.ensureUsableParty(profile);
    const battleId = `bat_gvg_${globalThis.crypto.randomUUID().slice(0, 12)}`;
    const rng = new SeededRng(hashSeed(`${battleId}:${guild.id}:${Date.now()}`));

    const playerTeam = party.map((m) => {
      const c = clonePokemon(m);
      c.current_hp = c.max_hp;
      c.status = 'none';
      return c;
    });

    const defenderTeam = this.generateCompetitiveTeam(
      Math.min(3, Math.max(1, playerTeam.length)),
      rng,
      `[${guild.tag}] Guardian`,
      guild.gym_type,
      true,
    );

    const engine = new BattleEngine({
      battleId,
      mode: 'PVP_RANKED',
      seed: hashSeed(`${battleId}:engine:${Date.now()}`),
      playerParty: playerTeam,
      opponentParty: defenderTeam,
      opponentName: `[${guild.tag}] ${guild.name} Gym`,
      opponentTitle: `Guild Gym War (${guild.gym_type.toUpperCase()} â€¢ Zero-P2W Lv.50)`,
      weather: 'clear',
      canMega: profile.has_mega_ring,
      playerWardrobe: null,
      worldClock: clock,
      rewards: { bp: 45, pokedollars: 5000 },
    });

    this.registerSession({
      battleId,
      playerId: profile.id,
      engine,
      mode: 'PVP_RANKED',
      zoneId: profile.zone_id,
      guildChallengeId: guild.id,
      settled: false,
      createdAt: Date.now(),
    });

    return engine.getSnapshot();
  }

  // ==================== LIVE 1v1 PVP MATCHMAKING & DUEL ====================

  startLivePvpPair(
    leftProfile: PlayerProfile,
    rightProfile: PlayerProfile,
    mode: 'PVP_RANKED' | 'PVP_CUSTOM' = 'PVP_RANKED',
    clock: WorldClockState = getWorldClock(),
  ): {
    roomId: string;
    left: { playerId: string; battle: BattleSnapshot };
    right: { playerId: string; battle: BattleSnapshot };
  } {
    const leftParty = this.ensureUsableParty(leftProfile).map((m) => {
      const c = clonePokemon(m);
      c.current_hp = c.max_hp;
      c.status = 'none';
      return c;
    });
    const rightParty = this.ensureUsableParty(rightProfile).map((m) => {
      const c = clonePokemon(m);
      c.current_hp = c.max_hp;
      c.status = 'none';
      return c;
    });

    const roomId = `pvp_room_${globalThis.crypto.randomUUID().slice(0, 10)}`;
    const leftBattleId = `${roomId}_L`;
    const rightBattleId = `${roomId}_R`;

    const engine = new BattleEngine({
      battleId: leftBattleId,
      mode,
      seed: hashSeed(`${roomId}:${Date.now()}`),
      playerParty: leftParty,
      opponentParty: rightParty,
      opponentName: rightProfile.display_name,
      opponentTitle: `Live PvP ${mode === 'PVP_RANKED' ? 'Ranked Lv.50' : 'Custom'} (ELO ${rightProfile.pvp_elo})`,
      weather: 'clear',
      canMega: leftProfile.has_mega_ring || mode === 'PVP_CUSTOM',
      canZMove: mode === 'PVP_CUSTOM',
      canDynamax: mode === 'PVP_CUSTOM',
      canTera: mode === 'PVP_CUSTOM',
      playerWardrobe: null,
      worldClock: clock,
      rewards: { bp: mode === 'PVP_RANKED' ? 40 : 25 },
    });

    const deadline = Date.now() + 20_000;
    const room: LivePvpRoom = {
      roomId,
      mode,
      engine,
      leftPlayerId: leftProfile.id,
      leftName: leftProfile.display_name,
      leftBattleId,
      rightPlayerId: rightProfile.id,
      rightName: rightProfile.display_name,
      rightBattleId,
      leftAction: null,
      rightAction: null,
      turnDeadlineMs: deadline,
      settled: false,
    };
    this.livePvpRooms.set(roomId, room);

    this.registerSession({
      battleId: leftBattleId,
      playerId: leftProfile.id,
      engine,
      mode,
      zoneId: leftProfile.zone_id,
      livePvpRoomId: roomId,
      settled: false,
      createdAt: Date.now(),
    });
    this.registerSession({
      battleId: rightBattleId,
      playerId: rightProfile.id,
      engine,
      mode,
      zoneId: rightProfile.zone_id,
      livePvpRoomId: roomId,
      settled: false,
      createdAt: Date.now(),
    });

    const leftSnap = { ...engine.getPerspectiveSnapshot('player', leftBattleId, rightProfile.display_name), turn_deadline_ms: deadline };
    const rightSnap = { ...engine.getPerspectiveSnapshot('opponent', rightBattleId, leftProfile.display_name), turn_deadline_ms: deadline };
    return {
      roomId,
      left: { playerId: leftProfile.id, battle: leftSnap },
      right: { playerId: rightProfile.id, battle: rightSnap },
    };
  }

  // ==================== TURN-SYNCED 20S CO-OP RAID LOBBY ====================

  joinOrCreateRaidLobby(
    profile: PlayerProfile,
    eventId: string,
    mode: '4P' | '12P',
  ): RaidLobbyInfo {
    this.ensureUsableParty(profile);
    const boss = RAID_BOSSES_BY_EVENT[eventId];
    if (!boss) {
      throw notFound(`Raid Boss event "${eventId}" not found.`);
    }

    const maxMembers = mode === '12P' ? 12 : 4;
    let lobby = [...this.activeRaidLobbies.values()].find(
      (l) => l.event_id === eventId && l.mode === mode && l.status === 'OPEN' && l.members.length < maxMembers,
    );

    if (!lobby) {
      const lobbyId = `lobby_${eventId.toLowerCase()}_${globalThis.crypto.randomUUID().slice(0, 8)}`;
      lobby = {
        lobby_id: lobbyId,
        event_id: boss.event_id,
        boss_name: boss.name_vi,
        species_id: boss.species_id,
        mode,
        members: [],
        status: 'OPEN',
        host_id: profile.id,
        countdown_ends_at: Date.now() + 20_000,
      };
      this.activeRaidLobbies.set(lobbyId, lobby);
    }

    if (!lobby.members.some((m) => m.id === profile.id)) {
      lobby.members.push({ id: profile.id, display_name: profile.display_name, ready: false });
    }
    return { ...lobby, members: lobby.members.map((m) => ({ ...m })) };
  }

  toggleRaidLobbyReady(profileId: string, lobbyId: string): RaidLobbyInfo {
    const lobby = this.activeRaidLobbies.get(lobbyId);
    if (!lobby || lobby.status !== 'OPEN') {
      throw notFound('PhÃ²ng chá» Raid khÃ´ng kháº£ dá»¥ng hoáº·c Ä‘Ã£ báº¯t Ä‘áº§u.');
    }
    const member = lobby.members.find((m) => m.id === profileId);
    if (!member) {
      throw badRequest('Báº¡n khÃ´ng thuá»™c phÃ²ng chá» Raid nÃ y.');
    }
    member.ready = !member.ready;
    return { ...lobby, members: lobby.members.map((m) => ({ ...m })) };
  }

  startCoopRaidFromLobby(
    lobbyId: string,
    clock: WorldClockState = getWorldClock(),
  ): Array<{ playerId: string; battle: BattleSnapshot; profile: PlayerProfile }> {
    const lobby = this.activeRaidLobbies.get(lobbyId);
    if (!lobby || lobby.status !== 'OPEN') {
      throw notFound('PhÃ²ng chá» Raid khÃ´ng tá»“n táº¡i hoáº·c Ä‘Ã£ báº¯t Ä‘áº§u.');
    }
    const boss = RAID_BOSSES_BY_EVENT[lobby.event_id];
    if (!boss) {
      throw notFound(`Raid Boss "${lobby.event_id}" not found.`);
    }

    lobby.status = 'IN_BATTLE';
    const hpMult = lobby.mode === '12P' ? boss.hp_mult_12p : boss.hp_mult_4p;
    const rng = new SeededRng(hashSeed(`coop:${lobbyId}:${Date.now()}`));
    const sharedBossTemplate = createPokemonInstance({
      speciesId: boss.species_id,
      level: boss.level,
      rng,
      uid: `raid_${boss.event_id}_${rng.int(1000, 9999)}`,
      nickname: boss.name_vi,
      moves: boss.moves,
      ability: boss.ability,
      isAlpha: true,
      isShiny: false,
      ivs: { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 },
      otName: 'World Raid',
      caughtZone: 'indigo_plateau',
      caughtAt: new Date().toISOString(),
    });

    const participantNames = lobby.members.map((m) => m.display_name);
    const maxSlots = lobby.mode === '12P' ? 12 : 4;
    if (participantNames.length < maxSlots) {
      participantNames.push(`+${maxSlots - participantNames.length} AI Äá»“ng HÃ nh`);
    }

    const participantBattleIds = new Map<string, string>();
    const deadline = Date.now() + 20_000;
    const coopMaxHp = Math.floor(sharedBossTemplate.max_hp * hpMult);
    const room: CoopRaidRoom = {
      lobbyId,
      eventId: boss.event_id,
      bossName: boss.name_vi,
      mode: lobby.mode,
      bossHp: coopMaxHp,
      bossMaxHp: coopMaxHp,
      bossShields: boss.shield_bars,
      participantBattleIds,
      turnDeadlineMs: deadline,
    };
    this.coopRaidRooms.set(lobbyId, room);

    const results: Array<{ playerId: string; battle: BattleSnapshot; profile: PlayerProfile }> = [];
    for (const member of lobby.members) {
      const prof = this.db.getProfileById(member.id);
      if (!prof || prof.party.length === 0) continue;
      addUnique(prof.pokedex_seen, boss.species_id);
      this.db.saveProfile(prof);

      const battleId = `bat_coop_${lobbyId.slice(-6)}_${member.id.slice(0, 6)}`;
      participantBattleIds.set(prof.id, battleId);

      const engine = new BattleEngine({
        battleId,
        mode: 'RAID_4P',
        seed: hashSeed(`${battleId}:${Date.now()}`),
        playerParty: prof.party.map(clonePokemon),
        opponentParty: [clonePokemon(sharedBossTemplate)],
        opponentName: boss.name_vi,
        opponentTitle: `Co-op Raid ${lobby.mode} (${participantNames.join(', ')})`,
        weather: clock.weather,
        canMega: prof.has_mega_ring,
        canZMove: prof.has_z_ring,
        canDynamax: prof.has_dynamax_band,
        canTera: prof.has_tera_orb,
        playerWardrobe: prof.wardrobe,
        worldClock: clock,
        raidShieldBars: boss.shield_bars,
        raidHpMultiplier: hpMult,
        rewards: {
          raid_emblems: boss.reward_emblems,
          bp: boss.reward_bp,
          ...(boss.featured_tm ? { tm_unlocked: boss.featured_tm } : {}),
        },
      });

      this.registerSession({
        battleId,
        playerId: prof.id,
        engine,
        mode: 'RAID_4P',
        zoneId: prof.zone_id,
        raidBoss: boss,
        raidMode: lobby.mode,
        raidLobbyId: lobbyId,
        coopRaidRoomId: lobbyId,
        settled: false,
        createdAt: Date.now(),
      });

      results.push({
        playerId: prof.id,
        profile: prof,
        battle: {
          ...engine.getSnapshot(),
          turn_deadline_ms: deadline,
          coop_participants: participantNames,
        },
      });
    }

    return results;
  }

  processExpiredLobbies(
    clock: WorldClockState = getWorldClock(),
  ): Array<{
    lobbyId: string;
    started: Array<{ playerId: string; battle: BattleSnapshot; profile: PlayerProfile }>;
  }> {
    const now = Date.now();
    const out: Array<{
      lobbyId: string;
      started: Array<{ playerId: string; battle: BattleSnapshot; profile: PlayerProfile }>;
    }> = [];
    for (const lobby of this.activeRaidLobbies.values()) {
      if (lobby.status === 'OPEN' && lobby.countdown_ends_at && now >= lobby.countdown_ends_at) {
        const started = this.startCoopRaidFromLobby(lobby.lobby_id, clock);
        out.push({ lobbyId: lobby.lobby_id, started });
      }
    }
    return out;
  }

  // ==================== TURN SUBMISSION & POST-BATTLE SETTLEMENT ====================

  submitAction(
    profile: PlayerProfile,
    battleId: string,
    action: BattleAction,
    clock: WorldClockState = getWorldClock(),
  ): {
    battle: BattleSnapshot;
    profile: PlayerProfile;
    peerUpdates?: Array<{ playerId: string; battle: BattleSnapshot; profile: PlayerProfile }>;
  } {
    const session = this.sessions.get(battleId);
    if (!session || session.playerId !== profile.id) {
      throw notFound(`Active battle "${battleId}" not found.`);
    }

    if (session.settled) {
      return { battle: session.engine.getSnapshot(), profile };
    }

    // Live 1v1 PvP Dual-Player Turn Sync
    if (session.livePvpRoomId) {
      const room = this.livePvpRooms.get(session.livePvpRoomId);
      if (room && !room.settled) {
        const isLeft = profile.id === room.leftPlayerId;
        if (isLeft) room.leftAction = action;
        else room.rightAction = action;

        if (!room.leftAction || !room.rightAction) {
          const waitSnap = room.engine.getPerspectiveSnapshot(
            isLeft ? 'player' : 'opponent',
            battleId,
            isLeft ? room.rightName : room.leftName,
          );
          return {
            battle: {
              ...waitSnap,
              waiting_for_opponent: true,
              turn_deadline_ms: room.turnDeadlineMs,
            },
            profile,
          };
        }

        const la = room.leftAction;
        const ra = room.rightAction;
        room.leftAction = null;
        room.rightAction = null;
        room.turnDeadlineMs = Date.now() + 20_000;

        room.engine.submitAction(la, ra);

        const leftProfile = this.db.getProfileById(room.leftPlayerId) ?? profile;
        const rightProfile = this.db.getProfileById(room.rightPlayerId) ?? profile;
        const leftSnap: BattleSnapshot = {
          ...room.engine.getPerspectiveSnapshot('player', room.leftBattleId, room.rightName),
          turn_deadline_ms: room.turnDeadlineMs,
        };
        const rightSnap: BattleSnapshot = {
          ...room.engine.getPerspectiveSnapshot('opponent', room.rightBattleId, room.leftName),
          turn_deadline_ms: room.turnDeadlineMs,
        };

        if (leftSnap.status !== 'ACTIVE') {
          room.settled = true;
          const leftSess = this.sessions.get(room.leftBattleId);
          const rightSess = this.sessions.get(room.rightBattleId);
          if (leftSess) this.settleBattle(leftSess, leftProfile, leftSnap, clock);
          if (rightSess) this.settleBattle(rightSess, rightProfile, rightSnap, clock);
          this.livePvpRooms.delete(room.roomId);
        }

        const callerSnap = isLeft ? leftSnap : rightSnap;
        const callerProf = isLeft ? leftProfile : rightProfile;
        const peerSnap = isLeft ? rightSnap : leftSnap;
        const peerProf = isLeft ? rightProfile : leftProfile;
        const peerId = isLeft ? room.rightPlayerId : room.leftPlayerId;

        return {
          battle: callerSnap,
          profile: callerProf,
          peerUpdates: [{ playerId: peerId, battle: peerSnap, profile: peerProf }],
        };
      }
    }

    // Validate & consume inventory items on server before executing turn
    if (action.type === 'BALL') {
      if (!session.engine.canCatch) {
        throw badRequest('Cannot throw PokÃ© Balls in this battle mode.');
      }
      const owned = profile.inventory[action.ball_id] ?? 0;
      if (owned <= 0) {
        throw badRequest(`You do not have any "${action.ball_id}" left in your bag.`);
      }
      profile.inventory[action.ball_id] = owned - 1;
      if (profile.inventory[action.ball_id] === 0) {
        delete profile.inventory[action.ball_id];
      }
      session.lastBallUsed = action.ball_id;
    } else if (action.type === 'ITEM') {
      if (session.engine.pvpFirewallActive) {
        throw badRequest('Bag items are disabled by Zero-P2W PvP Firewall.');
      }
      const itemDef = SHOP_ITEMS_BY_ID[action.item_id];
      if (!itemDef || itemDef.category !== 'medicine') {
        throw badRequest(`"${action.item_id}" cannot be used as a battle medicine.`);
      }
      const owned = profile.inventory[action.item_id] ?? 0;
      if (owned <= 0) {
        throw badRequest(`You do not have any "${action.item_id}" left in your bag.`);
      }
      profile.inventory[action.item_id] = owned - 1;
      if (profile.inventory[action.item_id] === 0) {
        delete profile.inventory[action.item_id];
      }
    }

    const preBossHp = session.engine.getSnapshot().opponent_active.current_hp;
    const preBossShields = session.engine.getSnapshot().opponent_active.shield_bars ?? 0;

    const snapshot = session.engine.submitAction(action);
    const peerUpdates: Array<{ playerId: string; battle: BattleSnapshot; profile: PlayerProfile }> = [];

    // Shared Boss HP & Shield Bar Synchronization across Co-op Raid Room participants
    if (session.coopRaidRoomId) {
      const room = this.coopRaidRooms.get(session.coopRaidRoomId);
      if (room) {
        const dmgDealt = Math.max(0, preBossHp - snapshot.opponent_active.current_hp);
        const shieldDelta = Math.max(0, preBossShields - (snapshot.opponent_active.shield_bars ?? 0));
        room.bossHp = Math.max(0, room.bossHp - dmgDealt);
        room.bossShields = Math.max(0, room.bossShields - shieldDelta);
        room.turnDeadlineMs = Date.now() + 20_000;
        const syncedSelf = session.engine.syncSharedRaidBossState(room.bossHp, room.bossShields);
        if (syncedSelf) {
          snapshot.opponent_active.current_hp = syncedSelf.opponent_active.current_hp;
          snapshot.opponent_active.shield_bars = syncedSelf.opponent_active.shield_bars;
          snapshot.status = syncedSelf.status;
          snapshot.logs = syncedSelf.logs;
          if (syncedSelf.rewards_summary) snapshot.rewards_summary = syncedSelf.rewards_summary;
        }
        snapshot.turn_deadline_ms = room.turnDeadlineMs;

        for (const [peerId, peerBattleId] of room.participantBattleIds.entries()) {
          if (peerId === profile.id) continue;
          const peerSess = this.sessions.get(peerBattleId);
          const peerProf = this.db.getProfileById(peerId);
          if (!peerSess || !peerProf || peerSess.settled) continue;
          const syncedPeer = peerSess.engine.syncSharedRaidBossState(room.bossHp, room.bossShields);
          if (syncedPeer) {
            syncedPeer.turn_deadline_ms = room.turnDeadlineMs;
            if (syncedPeer.status !== 'ACTIVE') {
              this.settleBattle(peerSess, peerProf, syncedPeer, clock);
            }
            peerUpdates.push({ playerId: peerId, battle: syncedPeer, profile: peerProf });
          }
        }
        if (room.bossHp <= 0) {
          this.coopRaidRooms.delete(room.lobbyId);
        }
      }
    }

    if (snapshot.status !== 'ACTIVE') {
      this.settleBattle(session, profile, snapshot, clock);
    } else {
      // Persist bag consumption mid-battle
      this.db.saveProfile(profile);
    }

    return peerUpdates.length > 0
      ? { battle: snapshot, profile, peerUpdates }
      : { battle: snapshot, profile };
  }

  private applyPartyExpAndLevelUp(
    profile: PlayerProfile,
    expGained: number,
    clock: WorldClockState,
  ): {
    readyToEvolve: Array<{ pokemon_uid: string; species_id: number; target_species_id: number }>;
    pendingMoves: Array<{ pokemon_uid: string; move_name: string }>;
  } {
    const readyToEvolve: Array<{ pokemon_uid: string; species_id: number; target_species_id: number }> = [];
    const pendingMoves: Array<{ pokemon_uid: string; move_name: string }> = [];
    if (expGained <= 0 || profile.party.length === 0) {
      return { readyToEvolve, pendingMoves };
    }
    const alive = profile.party.filter((p) => p.current_hp > 0);
    const recipients = alive.length > 0 ? alive : [profile.party[0]!];
    const perMon = Math.max(1, Math.floor(expGained / recipients.length));

    for (let i = 0; i < profile.party.length; i++) {
      const mon = profile.party[i]!;
      if (!recipients.includes(mon)) continue;
      const sp = POKEMON_BY_ID[mon.species_id];
      if (!sp || mon.level >= 100) continue;

      mon.exp += perMon;
      const newLevel = levelFromExp(mon.exp, sp.growth_rate);
      if (newLevel > mon.level) {
        const oldLevel = mon.level;
        const oldMaxHp = mon.max_hp;
        mon.level = newLevel;
        const newStats = calculateStats(sp.id, newLevel, mon.ivs, mon.evs, mon.nature, mon.is_alpha);
        mon.stats = newStats;
        mon.max_hp = newStats.hp;
        if (mon.current_hp > 0) {
          mon.current_hp = Math.min(newStats.hp, mon.current_hp + Math.max(0, newStats.hp - oldMaxHp));
        }
        mon.next_level_exp =
          newLevel >= 100
            ? expForLevel(100, sp.growth_rate)
            : expForLevel(newLevel + 1, sp.growth_rate);

        // Learn newly unlocked level-up moves, or queue into pending_move_learns + learned_move_pool when 4 moves full
        if (!mon.learned_move_pool) {
          mon.learned_move_pool = mon.moves.map((m) => m.move_name);
        }
        if (!profile.pending_move_learns) {
          profile.pending_move_learns = [];
        }
        const known = new Set(mon.moves.map((m) => m.move_name));
        for (const entry of sp.level_up_moves) {
          if (entry.level > oldLevel && entry.level <= newLevel) {
            const def = MOVES_BY_NAME[entry.move];
            if (!def) continue;
            addUnique(mon.learned_move_pool, def.name);
            if (!known.has(def.name)) {
              if (mon.moves.length < 4) {
                mon.moves.push({ move_name: def.name, pp: def.pp, max_pp: def.pp });
                known.add(def.name);
              } else {
                const alreadyQueued = profile.pending_move_learns.some(
                  (q) => q.pokemon_uid === mon.uid && q.move_name === def.name,
                );
                if (!alreadyQueued) {
                  const item = { pokemon_uid: mon.uid, move_name: def.name };
                  profile.pending_move_learns.push(item);
                  pendingMoves.push(item);
                }
              }
            }
          }
        }

        // Manual Hardcore Evolution: never auto-evolve on level-up; notify eligibility for Evolution Catalyst
        const evoCheck = checkEvolution(mon, 'level_up', {
          clock,
          zoneId: profile.zone_id,
        });
        if (evoCheck.canEvolve && evoCheck.targetSpeciesId) {
          readyToEvolve.push({
            pokemon_uid: mon.uid,
            species_id: mon.species_id,
            target_species_id: evoCheck.targetSpeciesId,
          });
        }
      }
    }

    return { readyToEvolve, pendingMoves };
  }

  private settleBattle(
    session: ActiveBattleSession,
    profile: PlayerProfile,
    snapshot: BattleSnapshot,
    clock: WorldClockState,
  ): void {
    session.settled = true;

    // 1. Sync HP / PP / Status from engine back to party for non-normalized PvE battles
    if (!session.engine.normalizedLv50) {
      const exported = session.engine.exportPlayerPartyState();
      const byUid = new Map(exported.map((p) => [p.uid, p]));
      for (let i = 0; i < profile.party.length; i++) {
        const updated = byUid.get(profile.party[i]!.uid);
        if (updated) {
          profile.party[i] = {
            ...profile.party[i]!,
            current_hp: updated.current_hp,
            status: updated.status,
            moves: updated.moves,
          };
        }
      }
    }

    // 2. Process outcome
    if (snapshot.status === 'CAUGHT' && session.wildInstance) {
      const ballId = session.lastBallUsed ?? 'poke-ball';
      const caughtMon: PokemonInstance = clonePokemon(session.wildInstance);
      caughtMon.current_hp =
        ballId === 'heal-ball'
          ? caughtMon.max_hp
          : Math.max(1, Math.min(caughtMon.max_hp, snapshot.opponent_active.current_hp));
      caughtMon.status = ballId === 'heal-ball' ? 'none' : snapshot.opponent_active.status;
      if (ballId === 'heal-ball') {
        caughtMon.moves = caughtMon.moves.map((m) => ({ ...m, pp: m.max_pp }));
      }
      if (ballId === 'luxury-ball') {
        caughtMon.friendship = Math.min(255, caughtMon.friendship + 50);
      }
      caughtMon.pokeball_id = ballId;
      caughtMon.caught_at = new Date().toISOString();
      caughtMon.caught_zone = session.zoneId;
      caughtMon.ot_name = profile.display_name;

      if (profile.party.length < 6) {
        profile.party.push(caughtMon);
      } else {
        profile.pc_box.push(caughtMon);
      }

      addUnique(profile.pokedex_seen, caughtMon.species_id);
      addUnique(profile.pokedex_caught, caughtMon.species_id);
      ensureDailyState(profile);
      if (caughtMon.is_shiny) {
        profile.stats_counters!.shiny_caught += 1;
      }
      if (session.mode === 'WILD') {
        const prevCombo = profile.catch_combo;
        const nextCount =
          prevCombo && prevCombo.species_id === caughtMon.species_id ? prevCombo.count + 1 : 1;
        profile.catch_combo = {
          species_id: caughtMon.species_id,
          count: nextCount,
          best_count: Math.max(prevCombo?.best_count ?? 0, nextCount),
        };
      }
      advanceDailyMission(profile, 'catch', 1);

      const expGained = snapshot.rewards_summary?.exp_gained ?? caughtMon.level * 30;
      const levelResult = this.applyPartyExpAndLevelUp(profile, expGained, clock);
      if (levelResult.pendingMoves.length > 0 || levelResult.readyToEvolve.length > 0) {
        snapshot.rewards_summary = {
          ...(snapshot.rewards_summary ?? {}),
          ...(levelResult.pendingMoves.length > 0 ? { pending_moves: levelResult.pendingMoves } : {}),
          ...(levelResult.readyToEvolve.length > 0 ? { ready_to_evolve: levelResult.readyToEvolve } : {}),
        };
      }

      const sp = POKEMON_BY_ID[caughtMon.species_id];
      this.questService.recordEvent(profile, {
        type: 'CATCH_SPECIES',
        speciesId: caughtMon.species_id,
        types: sp ? [...sp.types] : [],
      });
    } else if (snapshot.status === 'VICTORY') {
      const rw = snapshot.rewards_summary;
      ensureDailyState(profile);
      profile.stats_counters!.battles_won += 1;
      advanceDailyMission(profile, 'battle_win', 1);
      if (session.mode === 'WILD' && profile.catch_combo && profile.catch_combo.count > 0) {
        // Strict PokÃ©Radar: knocking out target wild PokÃ©mon breaks the combo chain
        profile.catch_combo = { ...profile.catch_combo, count: 0 };
      }
      if (rw?.pokedollars) profile.pokedollars += rw.pokedollars;
      if (rw?.bp) profile.bp += rw.bp;
      if (rw?.raid_emblems) profile.raid_emblems += rw.raid_emblems;
      if (rw?.badge) addUnique(profile.badges, rw.badge);
      if (rw?.tm_unlocked) addUnique(profile.unlocked_tms, rw.tm_unlocked);

      if (!session.engine.normalizedLv50 && rw?.exp_gained) {
        const levelResult = this.applyPartyExpAndLevelUp(profile, rw.exp_gained, clock);
        if (levelResult.pendingMoves.length > 0 || levelResult.readyToEvolve.length > 0) {
          snapshot.rewards_summary = {
            ...rw,
            ...(levelResult.pendingMoves.length > 0 ? { pending_moves: levelResult.pendingMoves } : {}),
            ...(levelResult.readyToEvolve.length > 0 ? { ready_to_evolve: levelResult.readyToEvolve } : {}),
          };
        }
      }

      if (session.mode === 'WILD' && session.wildInstance) {
        this.questService.recordEvent(profile, {
          type: 'DEFEAT_WILD',
          speciesId: session.wildInstance.species_id,
        });
      } else if (session.npc) {
        this.questService.recordEvent(profile, {
          type: 'DEFEAT_TRAINER',
          trainerId: session.npc.id,
        });
      } else if (session.mode === 'PVP_RANKED') {
        if (session.guildChallengeId) {
          const challengedGuild = this.db.getGuildById(session.guildChallengeId);
          if (profile.guild_id) {
            const challengerGuild = this.db.getGuildById(profile.guild_id);
            if (challengerGuild) {
              challengerGuild.points += 100;
              challengerGuild.controls_gym = true;
              this.db.updateGuild(challengerGuild);
              if (challengedGuild && challengedGuild.id !== challengerGuild.id) {
                challengedGuild.controls_gym = false;
                this.db.updateGuild(challengedGuild);
              }
            }
          }
          this.questService.recordEvent(profile, {
            type: 'DEFEAT_TRAINER',
            trainerId: 'gvg_match',
          });
        } else {
          profile.pvp_wins += 1;
          profile.pvp_elo += 25;
          this.questService.recordEvent(profile, {
            type: 'DEFEAT_TRAINER',
            trainerId: 'pvp_ranked',
          });
        }
      } else if (session.mode === 'PVP_DRAFT') {
        profile.pvp_wins += 1;
      } else if (session.mode === 'BATTLE_TOWER') {
        profile.battle_tower_streak += 1;
        this.questService.recordEvent(profile, {
          type: 'DEFEAT_TRAINER',
          trainerId: 'battle_tower_streak',
        });
      } else if (session.mode === 'RAID_4P' && session.raidBoss) {
        profile.pity_raid_counter += 1;
        if (profile.pity_raid_counter >= 5) {
          profile.pity_raid_counter -= 5;
          profile.inventory['pity-voucher'] = (profile.inventory['pity-voucher'] ?? 0) + 1;
        }
        if (session.raidLobbyId) {
          const lobby = this.activeRaidLobbies.get(session.raidLobbyId);
          if (lobby) lobby.status = 'CLEARED';
        }
        profile.stats_counters!.raids_won += 1;
        advanceDailyMission(profile, 'raid', 1);
        this.questService.recordEvent(profile, {
          type: 'RAID_CLEAR',
          eventId: session.raidBoss.event_id,
        });
      }
    } else if (snapshot.status === 'DEFEAT') {
      if (session.mode === 'WILD' && profile.catch_combo && profile.catch_combo.count > 0) {
        profile.catch_combo = { ...profile.catch_combo, count: 0 };
      }
      if (session.mode === 'PVP_RANKED' && !session.guildChallengeId) {
        profile.pvp_losses += 1;
        profile.pvp_elo = Math.max(100, profile.pvp_elo - 15);
      } else if (session.mode === 'BATTLE_TOWER') {
        profile.battle_tower_streak = 0;
      } else if (!session.engine.normalizedLv50) {
        // White-out recovery at PokÃ©mon Center so player isn't soft-locked
        for (const mon of profile.party) {
          mon.current_hp = mon.max_hp;
          mon.status = 'none';
          mon.moves = mon.moves.map((m) => ({ ...m, pp: m.max_pp }));
        }
      }
      if (session.raidLobbyId) {
        this.activeRaidLobbies.delete(session.raidLobbyId);
      }
    } else if (snapshot.status === 'ESCAPED') {
      if (session.mode === 'WILD' && profile.catch_combo && profile.catch_combo.count > 0) {
        // Strict PokÃ©Radar: running from battle resets Catch Combo chain to 0
        profile.catch_combo = { ...profile.catch_combo, count: 0 };
      }
    }

    // 3. Cleanup & persist
    this.sessions.delete(session.battleId);
    if (this.playerActiveBattle.get(profile.id) === session.battleId) {
      this.playerActiveBattle.delete(profile.id);
    }

    evaluateAchievements(profile);
    this.questService.syncAvailableQuests(profile, false);
    this.db.saveProfile(profile);
    this.db.logAudit(profile.id, 'BATTLE_END', {
      battle_id: session.battleId,
      mode: session.mode,
      status: snapshot.status,
    });
  }
}
