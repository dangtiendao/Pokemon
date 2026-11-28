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
  applyEvolution,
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
import { badRequest, notFound } from './errors';
import type { QuestService } from './questService';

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
  guildChallengeId?: string;
  wildInstance?: PokemonInstance;
  lastBallUsed?: string;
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
      throw badRequest('You need at least one Pokémon in your party. Choose a starter first.');
    }
    const hasAlive = profile.party.some((p) => p.current_hp > 0);
    if (!hasAlive) {
      throw badRequest('All Pokémon in your party have fainted. Heal at a Pokémon Center first.');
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

  startWildBattle(profile: PlayerProfile, clock: WorldClockState = getWorldClock()): BattleSnapshot {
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
    const pool =
      timeWeatherFiltered.length > 0
        ? timeWeatherFiltered
        : zone.spawns.length > 0
          ? zone.spawns
          : [{ species_id: 16, min_level: 2, max_level: 4, weight: 50, method: 'grass' as const }];

    const entry = weightedPickSpawn(pool, rng);
    const level = rng.int(entry.min_level, entry.max_level);

    // SSOT-2: createPokemonInstance automatically applies 4pc Outfit (+25% HA & +1 Shiny/Alpha roll)
    // and Heavy Fog (+15% HA) in PvE mode (isPvP: false)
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
      settled: false,
      createdAt: Date.now(),
    });

    return engine.getSnapshot();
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

    const zone = ZONES_BY_ID[npc.zone_id] ?? ZONES_BY_ID[profile.zone_id];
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
      // Random Draft: 3 balanced Lv.50 Pokémon generated from 1,025-species roster
      playerTeam = this.generateCompetitiveTeam(3, rng, profile.display_name, undefined, true);
      opponentTeam = this.generateCompetitiveTeam(3, rng, 'Draft Challenger', undefined, true);
      opponentName = 'Draft Rival';
      opponentTitle = 'PvP Random Draft (Lv.50 • Zero-P2W)';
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
      opponentTitle = 'PvP Tự Do (Mega + Z-Move + Dynamax + Terastallize)';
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
      opponentTitle = 'PvP Ranked Arena (Lv.50 • Zero-P2W Firewall)';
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
      opponentTitle = `Indigo Battle Tower — Streak ${profile.battle_tower_streak}`;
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
      opponentTitle: `Co-op Raid ${raidMode} (${boss.event_id} • HP ×${hpMult})`,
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

  // ==================== GUILD GYM CHALLENGE (GvG WE-10 — ZERO-P2W FIREWALL) ====================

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
      opponentTitle: `Guild Gym War (${guild.gym_type.toUpperCase()} • Zero-P2W Lv.50)`,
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

  // ==================== TURN SUBMISSION & POST-BATTLE SETTLEMENT ====================

  submitAction(
    profile: PlayerProfile,
    battleId: string,
    action: BattleAction,
    clock: WorldClockState = getWorldClock(),
  ): { battle: BattleSnapshot; profile: PlayerProfile } {
    const session = this.sessions.get(battleId);
    if (!session || session.playerId !== profile.id) {
      throw notFound(`Active battle "${battleId}" not found.`);
    }

    if (session.settled) {
      return { battle: session.engine.getSnapshot(), profile };
    }

    // Validate & consume inventory items on server before executing turn
    if (action.type === 'BALL') {
      if (!session.engine.canCatch) {
        throw badRequest('Cannot throw Poké Balls in this battle mode.');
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

    const snapshot = session.engine.submitAction(action);

    if (snapshot.status !== 'ACTIVE') {
      this.settleBattle(session, profile, snapshot, clock);
    } else {
      // Persist bag consumption mid-battle
      this.db.saveProfile(profile);
    }

    return { battle: snapshot, profile };
  }

  private applyPartyExpAndLevelUp(
    profile: PlayerProfile,
    expGained: number,
    clock: WorldClockState,
  ): number[] {
    if (expGained <= 0 || profile.party.length === 0) return [];
    const alive = profile.party.filter((p) => p.current_hp > 0);
    const recipients = alive.length > 0 ? alive : [profile.party[0]!];
    const perMon = Math.max(1, Math.floor(expGained / recipients.length));
    const evolvedTo: number[] = [];

    for (let i = 0; i < profile.party.length; i++) {
      let mon = profile.party[i]!;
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

        // Learn newly unlocked level-up moves if < 4 moves
        const known = new Set(mon.moves.map((m) => m.move_name));
        for (const entry of sp.level_up_moves) {
          if (entry.level > oldLevel && entry.level <= newLevel && !known.has(entry.move)) {
            const def = MOVES_BY_NAME[entry.move];
            if (def && mon.moves.length < 4) {
              mon.moves.push({ move_name: def.name, pp: def.pp, max_pp: def.pp });
              known.add(def.name);
            }
          }
        }

        // Check level-up evolution (SSOT-3 clock & zone-aware)
        const evoCheck = checkEvolution(mon, 'level_up', {
          clock,
          zoneId: profile.zone_id,
        });
        if (evoCheck.canEvolve && evoCheck.targetSpeciesId) {
          mon = applyEvolution(mon, evoCheck.targetSpeciesId, {
            consumeHeldItem: evoCheck.consumeHeldItem,
          });
          profile.party[i] = mon;
          evolvedTo.push(evoCheck.targetSpeciesId);
          addUnique(profile.pokedex_seen, evoCheck.targetSpeciesId);
          addUnique(profile.pokedex_caught, evoCheck.targetSpeciesId);
          const evolvedSp = POKEMON_BY_ID[evoCheck.targetSpeciesId];
          this.questService.recordEvent(profile, {
            type: 'EVOLVE',
            speciesId: evoCheck.targetSpeciesId,
            isCrossGen: Boolean(evolvedSp && !evolvedSp.is_kanto),
          });
        }
      }
    }

    return evolvedTo;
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

      const expGained = snapshot.rewards_summary?.exp_gained ?? caughtMon.level * 30;
      const evolvedTo = this.applyPartyExpAndLevelUp(profile, expGained, clock);
      if (evolvedTo.length > 0) {
        snapshot.rewards_summary = {
          ...(snapshot.rewards_summary ?? {}),
          evolved_to: evolvedTo,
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
      if (rw?.pokedollars) profile.pokedollars += rw.pokedollars;
      if (rw?.bp) profile.bp += rw.bp;
      if (rw?.raid_emblems) profile.raid_emblems += rw.raid_emblems;
      if (rw?.badge) addUnique(profile.badges, rw.badge);
      if (rw?.tm_unlocked) addUnique(profile.unlocked_tms, rw.tm_unlocked);

      if (!session.engine.normalizedLv50 && rw?.exp_gained) {
        const evolvedTo = this.applyPartyExpAndLevelUp(profile, rw.exp_gained, clock);
        if (evolvedTo.length > 0) {
          snapshot.rewards_summary = {
            ...rw,
            evolved_to: evolvedTo,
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
        this.questService.recordEvent(profile, {
          type: 'RAID_CLEAR',
          eventId: session.raidBoss.event_id,
        });
      }
    } else if (snapshot.status === 'DEFEAT') {
      if (session.mode === 'PVP_RANKED' && !session.guildChallengeId) {
        profile.pvp_losses += 1;
        profile.pvp_elo = Math.max(100, profile.pvp_elo - 15);
      } else if (session.mode === 'BATTLE_TOWER') {
        profile.battle_tower_streak = 0;
      } else if (!session.engine.normalizedLv50) {
        // White-out recovery at Pokémon Center so player isn't soft-locked
        for (const mon of profile.party) {
          mon.current_hp = mon.max_hp;
          mon.status = 'none';
          mon.moves = mon.moves.map((m) => ({ ...m, pp: m.max_pp }));
        }
      }
      if (session.raidLobbyId) {
        this.activeRaidLobbies.delete(session.raidLobbyId);
      }
    }

    // 3. Cleanup & persist
    this.sessions.delete(session.battleId);
    if (this.playerActiveBattle.get(profile.id) === session.battleId) {
      this.playerActiveBattle.delete(profile.id);
    }

    this.questService.syncAvailableQuests(profile, false);
    this.db.saveProfile(profile);
    this.db.logAudit(profile.id, 'BATTLE_END', {
      battle_id: session.battleId,
      mode: session.mode,
      status: snapshot.status,
    });
  }
}
