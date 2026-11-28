import crypto from 'node:crypto';
import {
  MOVES_BY_NAME,
  OUTFIT_SETS_BY_ID,
  POKEMON_BY_ID,
  QUESTS_BY_ID,
  QUESTS_LIST,
  type OutfitTier,
  type PokemonType,
  type QuestDef,
} from '@pokemon/game-data';
import {
  calculateStats,
  expForLevel,
  levelFromExp,
  type PlayerProfile,
  type QuestProgressState,
} from '@pokemon/shared';
import type { GameDatabase } from './db';
import { badRequest, conflict, notFound } from './errors';

export type QuestEvent =
  | { type: 'TALK_NPC'; npcId: string }
  | { type: 'VISIT_ZONE'; zoneId: string }
  | { type: 'CATCH_SPECIES'; speciesId: number; types: PokemonType[] }
  | { type: 'CATCH_COUNT'; speciesId?: number; types?: PokemonType[] }
  | { type: 'DEFEAT_TRAINER'; trainerId: string }
  | { type: 'DEFEAT_WILD'; speciesId: number }
  | { type: 'COLLECT_ITEM'; itemId: string; qty?: number }
  | { type: 'EVOLVE'; speciesId: number; isCrossGen?: boolean }
  | { type: 'RAID_CLEAR'; eventId: string };

/**
 * Normalizes starter-branched Rival / Champion NPC IDs back to the canonical
 * quest objective target (`*_bulba`) so players choosing Bulbasaur, Charmander,
 * or Squirtle all receive credit for MQ-01, MQ-06, MQ-08, MQ-13, MQ-16, MQ-21, MQ-24.
 */
export function normalizeRivalTrainerId(trainerId: string): string {
  if (/^(rival_blue_[a-z0-9]+|champion_blue)_(bulba|char|squirt)$/i.test(trainerId)) {
    return trainerId.replace(/_(bulba|char|squirt)$/i, '_bulba');
  }
  return trainerId;
}

function addUnique<T>(arr: T[], value: T): void {
  if (!arr.includes(value)) {
    arr.push(value);
  }
}

function matchesCatchCountTarget(target: string, types: readonly PokemonType[] = []): boolean {
  switch (target) {
    case 'any':
      return true;
    case 'water':
      return types.includes('water');
    case 'ghost_dark':
      return types.includes('ghost') || types.includes('dark');
    case 'rock_ground':
      return types.includes('rock') || types.includes('ground') || types.includes('steel');
    case 'ice_steel':
      return types.includes('ice') || types.includes('steel') || types.includes('fairy');
    default:
      return types.includes(target as PokemonType);
  }
}

function countKantoCaught(profile: PlayerProfile): number {
  let count = 0;
  for (const id of profile.pokedex_caught) {
    const sp = POKEMON_BY_ID[id];
    if (sp?.is_kanto || id <= 151) count += 1;
  }
  return count;
}

function countRegionalCaught(profile: PlayerProfile, target: string): number {
  if (target === 'kanto_pokedex') return countKantoCaught(profile);
  const regionId = target.replace(/_pokedex$/i, '');
  let count = 0;
  for (const id of profile.pokedex_caught) {
    const sp = POKEMON_BY_ID[id];
    if (sp?.region_id === regionId) count += 1;
  }
  return count;
}

function grantPartyQuestExp(profile: PlayerProfile, expGain: number): void {
  if (expGain <= 0 || profile.party.length === 0) return;
  const targets = profile.party.filter((p) => p.current_hp > 0);
  const recipients = targets.length > 0 ? targets : [profile.party[0]!];
  const perMon = Math.max(1, Math.floor(expGain / recipients.length));

  for (const pkmn of recipients) {
    const sp = POKEMON_BY_ID[pkmn.species_id];
    if (!sp || pkmn.level >= 100) continue;
    pkmn.exp += perMon;
    const newLevel = levelFromExp(pkmn.exp, sp.growth_rate);
    if (newLevel > pkmn.level) {
      const oldMaxHp = pkmn.max_hp;
      const oldLevel = pkmn.level;
      pkmn.level = newLevel;
      const newStats = calculateStats(sp.id, newLevel, pkmn.ivs, pkmn.evs, pkmn.nature, pkmn.is_alpha);
      pkmn.stats = newStats;
      pkmn.max_hp = newStats.hp;
      if (pkmn.current_hp > 0) {
        pkmn.current_hp = Math.min(newStats.hp, pkmn.current_hp + Math.max(0, newStats.hp - oldMaxHp));
      }
      pkmn.next_level_exp = newLevel >= 100 ? expForLevel(100, sp.growth_rate) : expForLevel(newLevel + 1, sp.growth_rate);

      // Learn newly unlocked moves if slots < 4
      const known = new Set(pkmn.moves.map((m) => m.move_name));
      for (const entry of sp.level_up_moves) {
        if (entry.level > oldLevel && entry.level <= newLevel && !known.has(entry.move)) {
          const def = MOVES_BY_NAME[entry.move];
          if (def && pkmn.moves.length < 4) {
            pkmn.moves.push({ move_name: def.name, pp: def.pp, max_pp: def.pp });
            known.add(def.name);
          }
        }
      }
    }
  }
}

export class QuestService {
  constructor(private readonly db: GameDatabase) {}

  private checkObjectivesComplete(qDef: QuestDef, qState: QuestProgressState): boolean {
    return qDef.objectives.every((obj) => (qState.progress[obj.id] ?? 0) >= obj.count);
  }

  private evaluatePassiveObjectives(profile: PlayerProfile, qDef: QuestDef, qState: QuestProgressState): void {
    if (qState.status !== 'ACTIVE') return;

    for (const obj of qDef.objectives) {
      if (obj.type === 'CATCH_COUNT') {
        if (obj.target === 'pokedex') {
          qState.progress[obj.id] = Math.min(obj.count, profile.pokedex_caught.length);
        } else if (obj.target === 'kanto_pokedex') {
          qState.progress[obj.id] = Math.min(obj.count, countKantoCaught(profile));
        }
      } else if (obj.type === 'COLLECT_ITEM') {
        const owned =
          (profile.inventory[obj.target] ?? 0) +
          (profile.key_items.includes(obj.target) ? 1 : 0);
        if (owned > 0) {
          qState.progress[obj.id] = Math.min(
            obj.count,
            Math.max(qState.progress[obj.id] ?? 0, owned),
          );
        }
      } else if (obj.type === 'DEFEAT_TRAINER' && obj.target === 'battle_tower_streak') {
        qState.progress[obj.id] = Math.min(
          obj.count,
          Math.max(qState.progress[obj.id] ?? 0, profile.battle_tower_streak),
        );
      }
    }

    if (this.checkObjectivesComplete(qDef, qState)) {
      qState.status = 'READY_TO_CLAIM';
      if (!qState.reward_claim_token) {
        qState.reward_claim_token = crypto.randomUUID();
      }
    }
  }

  /**
   * Unlocks any quest whose prerequisites are satisfied and checks passive
   * completion thresholds (Pokédex count, collected items, Battle Tower streak).
   */
  syncAvailableQuests(profile: PlayerProfile, autoActivateNextMain: boolean = false): void {
    for (const qDef of QUESTS_LIST) {
      const existing = profile.quests[qDef.id];
      if (!existing) {
        const prereqsMet = qDef.prereq_quests.every(
          (reqId) => profile.quests[reqId]?.status === 'CLAIMED',
        );
        if (prereqsMet) {
          const shouldAutoActivate = autoActivateNextMain && qDef.category === 'MAIN';
          const qState: QuestProgressState = {
            quest_id: qDef.id,
            status: shouldAutoActivate ? 'ACTIVE' : 'AVAILABLE',
            progress: {},
          };
          profile.quests[qDef.id] = qState;
          if (shouldAutoActivate) {
            this.evaluatePassiveObjectives(profile, qDef, qState);
          }
        }
      } else if (existing.status === 'ACTIVE') {
        this.evaluatePassiveObjectives(profile, qDef, existing);
      }
    }
  }

  acceptQuest(profile: PlayerProfile, questId: string): PlayerProfile {
    const qDef = QUESTS_BY_ID[questId];
    if (!qDef) {
      throw notFound(`Quest "${questId}" does not exist.`);
    }

    this.syncAvailableQuests(profile, false);

    let qState = profile.quests[questId];
    if (qState) {
      if (qState.status === 'ACTIVE' || qState.status === 'READY_TO_CLAIM') {
        return profile;
      }
      if (qState.status === 'CLAIMED') {
        if (qDef.category === 'WORLD_EVENT') {
          qState = {
            quest_id: questId,
            status: 'ACTIVE',
            progress: {},
          };
          profile.quests[questId] = qState;
        } else {
          throw conflict(`Quest "${questId}" has already been claimed.`);
        }
      } else {
        qState.status = 'ACTIVE';
      }
    } else {
      const prereqsMet = qDef.prereq_quests.every(
        (reqId) => profile.quests[reqId]?.status === 'CLAIMED',
      );
      // World Events can always be accepted from the Event Board; others require prereqs
      if (!prereqsMet && qDef.category !== 'WORLD_EVENT') {
        throw badRequest(
          `Prerequisites not met for quest "${questId}": requires ${qDef.prereq_quests.join(', ')}.`,
        );
      }
      qState = {
        quest_id: questId,
        status: 'ACTIVE',
        progress: {},
      };
      profile.quests[questId] = qState;
    }

    this.evaluatePassiveObjectives(profile, qDef, qState);
    this.db.saveProfile(profile);
    this.db.logAudit(profile.id, 'QUEST_ACCEPT', { quest_id: questId });
    return profile;
  }

  /**
   * Tracks gameplay events against all ACTIVE quests across all 82 quest lines.
   * Transitions completed quests to READY_TO_CLAIM with a unique reward_claim_token.
   */
  recordEvent(profile: PlayerProfile, event: QuestEvent): boolean {
    let changed = false;

    for (const qState of Object.values(profile.quests)) {
      if (qState.status !== 'ACTIVE') continue;
      const qDef = QUESTS_BY_ID[qState.quest_id];
      if (!qDef) continue;

      let questTouched = false;

      for (const obj of qDef.objectives) {
        const cur = qState.progress[obj.id] ?? 0;
        if (cur >= obj.count) continue;

        switch (event.type) {
          case 'TALK_NPC': {
            if (
              obj.type === 'TALK_NPC' &&
              (obj.target === event.npcId ||
                normalizeRivalTrainerId(obj.target) === normalizeRivalTrainerId(event.npcId))
            ) {
              qState.progress[obj.id] = Math.min(obj.count, cur + 1);
              questTouched = true;
            }
            break;
          }

          case 'VISIT_ZONE': {
            if (obj.type === 'VISIT_ZONE' && obj.target === event.zoneId) {
              qState.progress[obj.id] = Math.min(obj.count, cur + 1);
              questTouched = true;
            }
            break;
          }

          case 'CATCH_SPECIES': {
            if (obj.type === 'CATCH_SPECIES' && Number(obj.target) === event.speciesId) {
              qState.progress[obj.id] = Math.min(obj.count, cur + 1);
              questTouched = true;
            } else if (obj.type === 'CATCH_COUNT') {
              if (obj.target === 'pokedex') {
                const next = Math.min(obj.count, profile.pokedex_caught.length);
                if (next !== cur) {
                  qState.progress[obj.id] = next;
                  questTouched = true;
                }
              } else if (obj.target.endsWith('_pokedex')) {
                const next = Math.min(obj.count, countRegionalCaught(profile, obj.target));
                if (next !== cur) {
                  qState.progress[obj.id] = next;
                  questTouched = true;
                }
              } else if (matchesCatchCountTarget(obj.target, event.types)) {
                qState.progress[obj.id] = Math.min(obj.count, cur + 1);
                questTouched = true;
              }
            }
            break;
          }

          case 'CATCH_COUNT': {
            if (obj.type === 'CATCH_COUNT') {
              if (obj.target === 'pokedex') {
                const next = Math.min(obj.count, profile.pokedex_caught.length);
                if (next !== cur) {
                  qState.progress[obj.id] = next;
                  questTouched = true;
                }
              } else if (obj.target.endsWith('_pokedex')) {
                const next = Math.min(obj.count, countRegionalCaught(profile, obj.target));
                if (next !== cur) {
                  qState.progress[obj.id] = next;
                  questTouched = true;
                }
              } else if (matchesCatchCountTarget(obj.target, event.types)) {
                qState.progress[obj.id] = Math.min(obj.count, cur + 1);
                questTouched = true;
              }
            }
            break;
          }

          case 'DEFEAT_TRAINER': {
            if (obj.type === 'DEFEAT_TRAINER') {
              const normEvent = normalizeRivalTrainerId(event.trainerId);
              const normTarget = normalizeRivalTrainerId(obj.target);
              if (obj.target === event.trainerId || normTarget === normEvent) {
                if (obj.target === 'battle_tower_streak') {
                  qState.progress[obj.id] = Math.min(
                    obj.count,
                    Math.max(cur + 1, profile.battle_tower_streak),
                  );
                } else {
                  qState.progress[obj.id] = Math.min(obj.count, cur + 1);
                }
                questTouched = true;
              }
            }
            break;
          }

          case 'DEFEAT_WILD': {
            if (obj.type === 'DEFEAT_WILD' && Number(obj.target) === event.speciesId) {
              qState.progress[obj.id] = Math.min(obj.count, cur + 1);
              questTouched = true;
            }
            break;
          }

          case 'COLLECT_ITEM': {
            if (obj.type === 'COLLECT_ITEM' && obj.target === event.itemId) {
              qState.progress[obj.id] = Math.min(obj.count, cur + (event.qty ?? 1));
              questTouched = true;
            }
            break;
          }

          case 'EVOLVE': {
            if (obj.type === 'EVOLVE') {
              if (
                Number(obj.target) === event.speciesId ||
                (obj.target === 'cross_gen' && event.isCrossGen)
              ) {
                qState.progress[obj.id] = Math.min(obj.count, cur + 1);
                questTouched = true;
              }
            }
            break;
          }

          case 'RAID_CLEAR': {
            if (obj.type === 'RAID_CLEAR' && obj.target === event.eventId) {
              qState.progress[obj.id] = Math.min(obj.count, cur + 1);
              questTouched = true;
            }
            break;
          }
        }
      }

      if (questTouched) {
        changed = true;
        if (this.checkObjectivesComplete(qDef, qState)) {
          qState.status = 'READY_TO_CLAIM';
          if (!qState.reward_claim_token) {
            qState.reward_claim_token = crypto.randomUUID();
          }
        }
      }
    }

    return changed;
  }

  /**
   * Idempotent quest reward settlement protected by `claimed_rewards(player_id, quest_id, reward_claim_token)`.
   * Never double-grants rewards even under retries or concurrent duplicate claims.
   */
  claimQuestReward(
    profile: PlayerProfile,
    questId: string,
    rewardClaimToken: string,
  ): { profile: PlayerProfile; already_claimed: boolean } {
    const qDef = QUESTS_BY_ID[questId];
    if (!qDef) {
      throw notFound(`Quest "${questId}" does not exist.`);
    }
    if (!rewardClaimToken || rewardClaimToken.trim().length === 0) {
      throw badRequest('reward_claim_token is required.');
    }

    return this.db.runInTransaction(() => {
      // 1. Absolute anti-dupe idempotency check against SQLite claimed_rewards PK
      if (this.db.hasClaimedReward(profile.id, questId, rewardClaimToken)) {
        return { profile, already_claimed: true };
      }

      const qState = profile.quests[questId];
      if (!qState) {
        throw badRequest(`Quest "${questId}" has not been started.`);
      }
      if (qState.status === 'CLAIMED') {
        if (qState.reward_claim_token === rewardClaimToken) {
          return { profile, already_claimed: true };
        }
        throw conflict(`Quest "${questId}" was already claimed.`);
      }
      if (qState.status !== 'READY_TO_CLAIM') {
        throw badRequest(`Quest "${questId}" is not ready to claim (status: ${qState.status}).`);
      }
      if (qState.reward_claim_token !== rewardClaimToken) {
        throw badRequest('Invalid reward_claim_token for this quest.');
      }

      const inserted = this.db.recordClaimedReward(profile.id, questId, rewardClaimToken);
      if (!inserted) {
        return { profile, already_claimed: true };
      }

      // 2. Grant every reward declared in SSOT QuestDef
      const r = qDef.rewards;
      if (r.pokedollars) profile.pokedollars += r.pokedollars;
      if (r.bp) profile.bp += r.bp;
      if (r.exp) grantPartyQuestExp(profile, r.exp);

      if (r.items) {
        for (const item of r.items) {
          profile.inventory[item.item_id] = (profile.inventory[item.item_id] ?? 0) + item.qty;
        }
      }

      if (r.tms) {
        for (const tm of r.tms) {
          addUnique(profile.unlocked_tms, tm);
        }
      }

      if (r.tutor_scrolls) {
        for (const tutor of r.tutor_scrolls) {
          addUnique(profile.unlocked_tutors, tutor);
        }
      }

      if (r.bfs_unlock) {
        addUnique(profile.unlocked_bfs, r.bfs_unlock);
      }

      if (r.badge) {
        addUnique(profile.badges, r.badge);
      }

      if (r.outfit_unlock && OUTFIT_SETS_BY_ID[r.outfit_unlock]) {
        const curTier = profile.wardrobe.unlocked_sets[r.outfit_unlock] ?? 0;
        profile.wardrobe.unlocked_sets[r.outfit_unlock] = Math.max(1, curTier) as OutfitTier;
      }

      if (r.special_outfit) {
        addUnique(profile.wardrobe.unlocked_special, r.special_outfit);
      }

      if (r.relic_unlock) {
        profile.inventory[r.relic_unlock] = (profile.inventory[r.relic_unlock] ?? 0) + 1;
      }

      if (r.key_item) {
        addUnique(profile.key_items, r.key_item);
        if (r.key_item === 'mega-ring') {
          profile.has_mega_ring = true;
        }
      }

      if (r.region_unlock) {
        if (!profile.unlocked_regions) profile.unlocked_regions = ['kanto'];
        addUnique(profile.unlocked_regions, r.region_unlock);
      }

      if (r.z_ring) {
        profile.has_z_ring = true;
        addUnique(profile.key_items, 'z-ring');
      }

      if (r.z_crystal) {
        addUnique(profile.key_items, r.z_crystal);
      }

      if (r.dynamax_band) {
        profile.has_dynamax_band = true;
        addUnique(profile.key_items, 'dynamax-band');
      }

      if (r.tera_orb) {
        profile.has_tera_orb = true;
        addUnique(profile.key_items, 'tera-orb');
      }

      // SSOT-5c lock: Mega Ring unlocks upon Hall of Fame (MQ-24)
      if (questId === 'MQ-24') {
        profile.has_mega_ring = true;
        addUnique(profile.key_items, 'mega-ring');
      }

      qState.status = 'CLAIMED';

      // Auto-unlock & activate next eligible Main quest + unlock eligible Side/Research/WE quests
      this.syncAvailableQuests(profile, true);

      this.db.saveProfile(profile);
      this.db.logAudit(profile.id, 'QUEST_CLAIM', {
        quest_id: questId,
        reward_claim_token: rewardClaimToken,
      });

      return { profile, already_claimed: false };
    });
  }
}
