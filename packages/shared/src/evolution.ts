import {
  MOVES_BY_NAME,
  POKEMON_BY_ID,
  POKEMON_BY_NAME,
  type PokemonSpecies,
} from '@pokemon/game-data';
import type { PokemonInstance, WorldClockState } from './protocol';
import { calculateStats, expForLevel } from './stats';
import { isEspeonWindow, isUmbreonWindow } from './worldClock';

export type EvolutionTrigger = 'level_up' | 'item' | 'trade' | 'battle_end';

export interface EvolutionContext {
  /** Evolution stone / item used directly (e.g. 'fire-stone', 'linking-cord', 'black-augurite', 'metal-coat'). */
  itemId?: string;
  /** Optional held item override (defaults to pokemon.held_item_id). */
  heldItemId?: string | null;
  /** World Clock state (required for Espeon 06:00-17:59, Umbreon 20:00-05:59, Lucario/Chansey day). */
  clock?: WorldClockState | null;
  /** Current map zone ID (e.g. 'power-plant' for Magnezone, 'viridian-forest' for Leafeon, 'icefall-cave' for Glaceon). */
  zoneId?: string;
  /** Affection level (for Sylveon; friendship >= 160 also qualifies). */
  affection?: number;
  /** Cumulative Rage Fist uses (for Primeape -> Annihilape; if omitted, knowing 'rage-fist' suffices). */
  rageFistUses?: number;
  /** Critical hits landed in a single battle (3+ for Farfetch'd -> Sirfetch'd if present in roster). */
  criticalHitsInBattle?: number;
  /** Optional gender for gender-gated evolutions (e.g. male Kirlia -> Gallade if present). */
  gender?: 'male' | 'female' | 'genderless';
  /** Regional form hint if applicable. */
  regionalForm?: 'kanto' | 'galar';
}

export interface EvolutionEdge {
  fromName: string;
  toName: string;
  toSpeciesId: number;
  kind:
    | 'level'
    | 'item'
    | 'friendship'
    | 'trade'
    | 'trade_hold'
    | 'move'
    | 'sylveon'
    | 'annihilape'
    | 'tyrogue'
    | 'hold_day'
    | 'zone_or_stone'
    | 'three_crits';
  minLevel?: number;
  itemId?: string;
  heldItemId?: string;
  minFriendship?: number;
  timeWindow?: 'day' | 'night';
  gender?: 'male' | 'female';
  statConstraint?: 'atk>def' | 'def>atk' | 'atk=def';
  requiredMove?: string;
  magneticZones?: string[];
  raw: string;
}

export interface EvolutionCheckResult {
  canEvolve: boolean;
  targetSpeciesId: number | null;
  targetSpeciesName: string | null;
  method: string | null;
  consumeHeldItem: boolean;
}

const MOSSY_ZONES = new Set(['viridian-forest', 'berry-forest', 'safari-zone']);
const ICY_ZONES = new Set(['seafoam-islands', 'icefall-cave']);
const MAGNETIC_ZONES = new Set(['power-plant', 'cerulean-cave']);

/**
 * Parses a species' evolution_chain strings from @pokemon/game-data into structured
 * direct outgoing EvolutionEdges for that species (filtering to targets in the 181 roster).
 */
export function getDirectEvolutionEdges(speciesId: number): EvolutionEdge[] {
  const species = POKEMON_BY_ID[speciesId];
  if (!species) return [];

  const edges: EvolutionEdge[] = [];
  const seenTargets = new Set<string>();

  for (const chainStr of species.evolution_chain) {
    const segments = chainStr.split('->').map((s) => s.trim());
    for (let i = 0; i < segments.length - 1; i++) {
      const fromToken = segments[i]!.split('(')[0]!.trim().toLowerCase();
      if (fromToken !== species.name) continue;

      const toSeg = segments[i + 1]!;
      const match = /^([a-z0-9-]+)(?:\s*\((.+)\))?$/i.exec(toSeg);
      if (!match) continue;

      const toName = match[1]!.toLowerCase();
      const condRaw = (match[2] ?? '').trim();
      const targetSpecies = POKEMON_BY_NAME[toName];
      if (!targetSpecies) continue;

      const dedupeKey = `${toName}:${condRaw}`;
      if (seenTargets.has(dedupeKey)) continue;
      seenTargets.add(dedupeKey);

      const parsed = parseEdgeCondition(species.name, toName, targetSpecies.id, condRaw);
      if (parsed) edges.push(parsed);
    }
  }

  return edges;
}

function parseEdgeCondition(
  fromName: string,
  toName: string,
  toSpeciesId: number,
  condRaw: string,
): EvolutionEdge | null {
  // Special roster rules
  if (fromName === 'tyrogue') {
    return {
      fromName,
      toName,
      toSpeciesId,
      kind: 'tyrogue',
      minLevel: 20,
      raw: condRaw,
    };
  }
  if (fromName === 'primeape' && toName === 'annihilape') {
    return {
      fromName,
      toName,
      toSpeciesId,
      kind: 'annihilape',
      requiredMove: 'rage-fist',
      raw: condRaw,
    };
  }
  if (fromName === 'eevee' && toName === 'sylveon') {
    return {
      fromName,
      toName,
      toSpeciesId,
      kind: 'sylveon',
      minFriendship: 160,
      raw: condRaw,
    };
  }
  if (fromName === 'eevee' && toName === 'leafeon') {
    return {
      fromName,
      toName,
      toSpeciesId,
      kind: 'zone_or_stone',
      itemId: 'leaf-stone',
      raw: condRaw,
    };
  }
  if (fromName === 'eevee' && toName === 'glaceon') {
    return {
      fromName,
      toName,
      toSpeciesId,
      kind: 'zone_or_stone',
      itemId: 'ice-stone',
      raw: condRaw,
    };
  }
  if (fromName === 'magneton' && toName === 'magnezone') {
    return {
      fromName,
      toName,
      toSpeciesId,
      kind: 'zone_or_stone',
      itemId: 'thunder-stone',
      raw: condRaw,
    };
  }
  if (fromName === 'nosepass' && toName === 'probopass') {
    return { fromName, toName, toSpeciesId, kind: 'zone_or_stone', itemId: 'thunder-stone', raw: condRaw };
  }
  if (fromName === 'charjabug' && toName === 'vikavolt') {
    return { fromName, toName, toSpeciesId, kind: 'zone_or_stone', itemId: 'thunder-stone', raw: condRaw };
  }
  if (fromName === 'crabrawler' && toName === 'crabominable') {
    return { fromName, toName, toSpeciesId, kind: 'zone_or_stone', itemId: 'ice-stone', raw: condRaw };
  }
  if (fromName === 'kubfu' && toName === 'urshifu') {
    return { fromName, toName, toSpeciesId, kind: 'item', itemId: 'scroll-of-darkness', raw: condRaw };
  }
  if (fromName === 'bisharp' && toName === 'kingambit') {
    return { fromName, toName, toSpeciesId, kind: 'zone_or_stone', itemId: 'leaders-crest', minLevel: 52, raw: condRaw };
  }
  if (fromName === 'gimmighoul' && toName === 'gholdengo') {
    return { fromName, toName, toSpeciesId, kind: 'zone_or_stone', itemId: 'gimmighoul-coin-pouch', minLevel: 45, raw: condRaw };
  }
  if (fromName === 'meltan' && toName === 'melmetal') {
    return { fromName, toName, toSpeciesId, kind: 'zone_or_stone', itemId: 'metal-alloy', minLevel: 50, raw: condRaw };
  }
  if (condRaw === 'three-critical-hits') {
    return {
      fromName,
      toName,
      toSpeciesId,
      kind: 'three_crits',
      raw: condRaw,
    };
  }
  if (condRaw === 'shed') {
    return null;
  }
  if (/^(level-up|agile-style-move|strong-style-move|use-move)$/i.test(condRaw)) {
    const fallbackLevel = fromName === 'finizen' ? 38 : 32;
    return {
      fromName,
      toName,
      toSpeciesId,
      kind: 'level',
      minLevel: fallbackLevel,
      raw: condRaw,
    };
  }

  // Trade + Held Item (e.g. "Trade, Hold:metal-coat")
  const tradeHoldMatch = /Trade,\s*Hold:([a-z0-9-]+)/i.exec(condRaw);
  if (tradeHoldMatch) {
    return {
      fromName,
      toName,
      toSpeciesId,
      kind: 'trade_hold',
      heldItemId: tradeHoldMatch[1]!.toLowerCase(),
      raw: condRaw,
    };
  }

  // Pure Trade (e.g. "Trade" -> also works with Linking Cord)
  if (/^Trade$/i.test(condRaw)) {
    return {
      fromName,
      toName,
      toSpeciesId,
      kind: 'trade',
      raw: condRaw,
    };
  }

  // Evolution Stone / Direct Item (e.g. "Item:fire-stone", "Item:dawn-stone, Gender:male")
  const itemMatch = /Item:([a-z0-9-]+)/i.exec(condRaw);
  if (itemMatch) {
    const genderMatch = /Gender:(male|female)/i.exec(condRaw);
    return {
      fromName,
      toName,
      toSpeciesId,
      kind: 'item',
      itemId: itemMatch[1]!.toLowerCase(),
      ...(genderMatch ? { gender: genderMatch[1]!.toLowerCase() as 'male' | 'female' } : {}),
      raw: condRaw,
    };
  }

  // Hold item + optional Time (e.g. Happiny -> Chansey: "Hold:oval-stone, Time:day", Sneasel -> Weavile: "Hold:razor-claw, Time:night")
  const holdDayMatch = /Hold:([a-z0-9-]+)(?:,\s*Time:(day|night))?/i.exec(condRaw);
  if (holdDayMatch) {
    return {
      fromName,
      toName,
      toSpeciesId,
      kind: 'hold_day',
      heldItemId: holdDayMatch[1]!.toLowerCase(),
      timeWindow: (holdDayMatch[2]?.toLowerCase() as 'day' | 'night' | undefined),
      raw: condRaw,
    };
  }

  // Move requirement (e.g. "Move:rollout", "Move:ancient-power", "Move:mimic")
  const moveMatch = /^Move:([a-z0-9-]+)$/i.exec(condRaw);
  if (moveMatch) {
    return {
      fromName,
      toName,
      toSpeciesId,
      kind: 'move',
      requiredMove: moveMatch[1]!.toLowerCase(),
      raw: condRaw,
    };
  }

  // Friendship + optional Time (e.g. "Friendship>=160, Time:day" / "Friendship>=220")
  const friendMatch = /(?:Friendship|Affection)>=(\d+)(?:,\s*Time:(day|night))?/i.exec(condRaw);
  if (friendMatch) {
    const isAffection = /Affection>=/i.test(condRaw);
    return {
      fromName,
      toName,
      toSpeciesId,
      kind: 'friendship',
      minFriendship: isAffection ? 160 : Number(friendMatch[1]),
      timeWindow: friendMatch[2]?.toLowerCase() as 'day' | 'night' | undefined,
      raw: condRaw,
    };
  }

  // Level-up with optional qualifiers ("Lv.16", "Lv.20, Gender:female", "Lv.30, Special:upside-down", "Lv.50, Weather:rain", etc.)
  const levelMatch = /Lv\.(\d+)/i.exec(condRaw);
  if (levelMatch) {
    const genderMatch = /Gender:(male|female)/i.exec(condRaw);
    const timeMatch = /Time:(day|night|dusk)/i.exec(condRaw);
    const moveInsideMatch = /Move:([a-z0-9-]+)/i.exec(condRaw);
    const statsMatch = /Stats:(ATK>DEF|DEF>ATK|ATK=DEF)/i.exec(condRaw);
    const mappedTime = timeMatch
      ? ((timeMatch[1]!.toLowerCase() === 'dusk' ? 'night' : timeMatch[1]!.toLowerCase()) as 'day' | 'night')
      : undefined;
    return {
      fromName,
      toName,
      toSpeciesId,
      kind: 'level',
      minLevel: Number(levelMatch[1]),
      ...(genderMatch ? { gender: genderMatch[1]!.toLowerCase() as 'male' | 'female' } : {}),
      ...(mappedTime ? { timeWindow: mappedTime } : {}),
      ...(moveInsideMatch ? { requiredMove: moveInsideMatch[1]!.toLowerCase() } : {}),
      ...(statsMatch ? { statConstraint: statsMatch[1]!.toLowerCase() as 'atk>def' | 'def>atk' | 'atk=def' } : {}),
      raw: condRaw,
    };
  }

  return null;
}

/**
 * Returns true if the given species can still evolve into another species
 * present in the 181-Pokemon roster (used by Eviolite & UI hints).
 */
export function canSpeciesEvolve(speciesId: number): boolean {
  return getDirectEvolutionEdges(speciesId).length > 0;
}

/**
 * Evaluates whether a PokemonInstance can evolve under the given trigger and context.
 * Supports all 181 roster species methods:
 * - Level-up (including Tyrogue ATK/DEF branching)
 * - Evolution Stones & Black Augurite (Kleavor)
 * - Friendship + SSOT-3 Espeon (06:00-17:59) / Umbreon (20:00-05:59) windows
 * - Sylveon (knows Fairy move + Friendship >= 160 or Affection >= 2; prioritized over Espeon/Umbreon)
 * - Move-based evolutions (Lickilicky Rollout, Tangrowth Ancient Power, Mr. Mime Mimic, Annihilape Rage Fist)
 * - Trade OR Solo `linking-cord` (Alakazam, Machamp, Golem, Gengar)
 * - Trade + Held Item OR `linking-cord` + Held Item OR direct evolution item (Scizor, Steelix, Kingdra,
 *   Politoed, Slowking, Porygon2, Porygon-Z, Electivire, Magmortar, Rhyperior)
 */
export function checkEvolution(
  pokemon: PokemonInstance,
  trigger: EvolutionTrigger,
  context: EvolutionContext = {},
): EvolutionCheckResult {
  const noEvo: EvolutionCheckResult = {
    canEvolve: false,
    targetSpeciesId: null,
    targetSpeciesName: null,
    method: null,
    consumeHeldItem: false,
  };

  const edges = getDirectEvolutionEdges(pokemon.species_id);
  if (edges.length === 0) return noEvo;

  const heldItem = context.heldItemId !== undefined ? context.heldItemId : pokemon.held_item_id;
  const itemId = context.itemId?.toLowerCase();
  const isCatalyst = trigger === 'item' && itemId === 'evolution-catalyst';
  const allowConditionTrigger = trigger === 'level_up' || isCatalyst;
  const knownMoves = new Set(pokemon.moves.map((m) => m.move_name));

  // Priority ordering so Sylveon & location/move checks precede generic friendship/level branches
  const priorityOrder: Record<EvolutionEdge['kind'], number> = {
    item: 1,
    trade_hold: 2,
    trade: 3,
    zone_or_stone: 4,
    sylveon: 5,
    annihilape: 6,
    move: 7,
    hold_day: 8,
    friendship: 9,
    tyrogue: 10,
    three_crits: 11,
    level: 12,
  };

  const sortedEdges = [...edges].sort((a, b) => priorityOrder[a.kind] - priorityOrder[b.kind]);

  for (const edge of sortedEdges) {
    switch (edge.kind) {
      case 'item': {
        if (trigger === 'item' && itemId === edge.itemId) {
          const effGender = context.gender ?? pokemon.gender;
          if (edge.gender && effGender && effGender !== edge.gender) {
            break;
          }
          return {
            canEvolve: true,
            targetSpeciesId: edge.toSpeciesId,
            targetSpeciesName: edge.toName,
            method: `item:${edge.itemId}`,
            consumeHeldItem: false,
          };
        }
        break;
      }

      case 'zone_or_stone': {
        if (trigger === 'item' && itemId === edge.itemId) {
          return {
            canEvolve: true,
            targetSpeciesId: edge.toSpeciesId,
            targetSpeciesName: edge.toName,
            method: `item:${edge.itemId}`,
            consumeHeldItem: false,
          };
        }
        if ((trigger === 'level_up' || isCatalyst) && context.zoneId) {
          const z = context.zoneId.toLowerCase();
          if (
            (edge.toName === 'leafeon' && MOSSY_ZONES.has(z)) ||
            (edge.toName === 'glaceon' && ICY_ZONES.has(z)) ||
            ((edge.toName === 'magnezone' || edge.toName === 'probopass' || edge.toName === 'vikavolt') && MAGNETIC_ZONES.has(z)) ||
            (edge.toName === 'crabominable' && ICY_ZONES.has(z))
          ) {
            return {
              canEvolve: true,
              targetSpeciesId: edge.toSpeciesId,
              targetSpeciesName: edge.toName,
              method: `zone:${z}`,
              consumeHeldItem: false,
            };
          }
        }
        break;
      }

      case 'trade': {
        if (trigger === 'trade') {
          return {
            canEvolve: true,
            targetSpeciesId: edge.toSpeciesId,
            targetSpeciesName: edge.toName,
            method: 'trade',
            consumeHeldItem: false,
          };
        }
        if (trigger === 'item' && itemId === 'linking-cord') {
          return {
            canEvolve: true,
            targetSpeciesId: edge.toSpeciesId,
            targetSpeciesName: edge.toName,
            method: 'item:linking-cord',
            consumeHeldItem: false,
          };
        }
        break;
      }

      case 'trade_hold': {
        // Trade while holding required item (classic)
        if (trigger === 'trade' && heldItem === edge.heldItemId) {
          return {
            canEvolve: true,
            targetSpeciesId: edge.toSpeciesId,
            targetSpeciesName: edge.toName,
            method: `trade+hold:${edge.heldItemId}`,
            consumeHeldItem: true,
          };
        }
        // Solo Linking Cord while holding required item
        if (trigger === 'item' && itemId === 'linking-cord' && heldItem === edge.heldItemId) {
          return {
            canEvolve: true,
            targetSpeciesId: edge.toSpeciesId,
            targetSpeciesName: edge.toName,
            method: `linking-cord+hold:${edge.heldItemId}`,
            consumeHeldItem: true,
          };
        }
        // Direct MMO use of the evolution item (matches shop_catalog descriptions)
        if (trigger === 'item' && itemId === edge.heldItemId) {
          return {
            canEvolve: true,
            targetSpeciesId: edge.toSpeciesId,
            targetSpeciesName: edge.toName,
            method: `item:${edge.heldItemId}`,
            consumeHeldItem: false,
          };
        }
        break;
      }

      case 'sylveon': {
        if (allowConditionTrigger) {
          const knowsFairyMove = pokemon.moves.some(
            (m) => MOVES_BY_NAME[m.move_name]?.type === 'fairy',
          );
          const hasBond =
            pokemon.friendship >= (edge.minFriendship ?? 160) || (context.affection ?? 0) >= 2;
          if (knowsFairyMove && hasBond) {
            return {
              canEvolve: true,
              targetSpeciesId: edge.toSpeciesId,
              targetSpeciesName: edge.toName,
              method: 'fairy-move+friendship',
              consumeHeldItem: false,
            };
          }
        }
        break;
      }

      case 'annihilape': {
        if (allowConditionTrigger) {
          const knowsRageFist = knownMoves.has('rage-fist');
          const enoughUses =
            context.rageFistUses === undefined ? true : context.rageFistUses >= 20;
          if (knowsRageFist && enoughUses) {
            return {
              canEvolve: true,
              targetSpeciesId: edge.toSpeciesId,
              targetSpeciesName: edge.toName,
              method: 'move:rage-fist',
              consumeHeldItem: false,
            };
          }
        }
        break;
      }

      case 'move': {
        if (allowConditionTrigger && edge.requiredMove && knownMoves.has(edge.requiredMove)) {
          return {
            canEvolve: true,
            targetSpeciesId: edge.toSpeciesId,
            targetSpeciesName: edge.toName,
            method: `move:${edge.requiredMove}`,
            consumeHeldItem: false,
          };
        }
        break;
      }

      case 'hold_day': {
        if (trigger === 'item' && itemId === edge.heldItemId) {
          return {
            canEvolve: true,
            targetSpeciesId: edge.toSpeciesId,
            targetSpeciesName: edge.toName,
            method: `item:${edge.heldItemId}`,
            consumeHeldItem: false,
          };
        }
        if (allowConditionTrigger && heldItem === edge.heldItemId) {
          const timeOk =
            !edge.timeWindow ||
            !context.clock ||
            (edge.timeWindow === 'day'
              ? isEspeonWindow(context.clock)
              : isUmbreonWindow(context.clock));
          if (timeOk) {
            return {
              canEvolve: true,
              targetSpeciesId: edge.toSpeciesId,
              targetSpeciesName: edge.toName,
              method: `hold:${edge.heldItemId}+${edge.timeWindow ?? 'any'}`,
              consumeHeldItem: true,
            };
          }
        }
        break;
      }

      case 'friendship': {
        if (allowConditionTrigger && pokemon.friendship >= (edge.minFriendship ?? 160)) {
          if (edge.timeWindow === 'day') {
            // SSOT-3: Espeon / Day friendship window is strictly 06:00-17:59
            if (context.clock && isEspeonWindow(context.clock)) {
              return {
                canEvolve: true,
                targetSpeciesId: edge.toSpeciesId,
                targetSpeciesName: edge.toName,
                method: 'friendship+day_06_18',
                consumeHeldItem: false,
              };
            }
          } else if (edge.timeWindow === 'night') {
            // SSOT-3: Umbreon / Night friendship window is strictly 20:00-05:59
            if (context.clock && isUmbreonWindow(context.clock)) {
              return {
                canEvolve: true,
                targetSpeciesId: edge.toSpeciesId,
                targetSpeciesName: edge.toName,
                method: 'friendship+night_20_06',
                consumeHeldItem: false,
              };
            }
          } else {
            return {
              canEvolve: true,
              targetSpeciesId: edge.toSpeciesId,
              targetSpeciesName: edge.toName,
              method: 'friendship',
              consumeHeldItem: false,
            };
          }
        }
        break;
      }

      case 'tyrogue': {
        if (allowConditionTrigger && pokemon.level >= 20) {
          const { atk, def } = pokemon.stats;
          if (
            (edge.toName === 'hitmonlee' && atk > def) ||
            (edge.toName === 'hitmonchan' && atk < def) ||
            (edge.toName === 'hitmontop' && atk === def)
          ) {
            return {
              canEvolve: true,
              targetSpeciesId: edge.toSpeciesId,
              targetSpeciesName: edge.toName,
              method: 'level+atk_def_ratio',
              consumeHeldItem: false,
            };
          }
        }
        break;
      }

      case 'three_crits': {
        if (
          (allowConditionTrigger || trigger === 'battle_end') &&
          (context.criticalHitsInBattle ?? 0) >= 3
        ) {
          return {
            canEvolve: true,
            targetSpeciesId: edge.toSpeciesId,
            targetSpeciesName: edge.toName,
            method: 'three-critical-hits',
            consumeHeldItem: false,
          };
        }
        break;
      }

      case 'level': {
        if (allowConditionTrigger && pokemon.level >= (edge.minLevel ?? 1)) {
          // Guard Kanto Meowth -> Persian over Galarian Perrserker unless specified
          if (edge.fromName === 'meowth' && edge.toName === 'perrserker' && context.regionalForm !== 'galar') {
            continue;
          }
          const effGender = context.gender ?? pokemon.gender;
          if (edge.gender && effGender && effGender !== 'genderless' && effGender !== edge.gender) {
            continue;
          }
          if (edge.requiredMove && !knownMoves.has(edge.requiredMove)) {
            continue;
          }
          if (edge.timeWindow && context.clock) {
            const timeOk = edge.timeWindow === 'day' ? isEspeonWindow(context.clock) : isUmbreonWindow(context.clock);
            if (!timeOk) continue;
          }
          if (edge.statConstraint) {
            const { atk, def } = pokemon.stats;
            if (edge.statConstraint === 'atk>def' && !(atk > def)) continue;
            if (edge.statConstraint === 'def>atk' && !(def > atk)) continue;
            if (edge.statConstraint === 'atk=def' && atk !== def) continue;
          }
          return {
            canEvolve: true,
            targetSpeciesId: edge.toSpeciesId,
            targetSpeciesName: edge.toName,
            method: `level:${edge.minLevel}`,
            consumeHeldItem: false,
          };
        }
        break;
      }
    }
  }

  return noEvo;
}

function resolveEvolvedAbility(
  oldSpecies: PokemonSpecies | undefined,
  newSpecies: PokemonSpecies,
  currentAbility: string,
  isHiddenAbility: boolean,
): { ability: string; isHidden: boolean } {
  const newNormals = newSpecies.abilities.filter((a) => !a.is_hidden);
  const newHiddens = newSpecies.abilities.filter((a) => a.is_hidden);

  if (isHiddenAbility && newHiddens.length > 0) {
    return { ability: newHiddens[0]!.name, isHidden: true };
  }

  // Keep same ability if the evolved species also has it
  const matchingNormal = newNormals.find((a) => a.name === currentAbility);
  if (matchingNormal) {
    return { ability: matchingNormal.name, isHidden: false };
  }

  // Preserve ability slot index (slot 0 -> slot 0, slot 1 -> slot 1)
  if (oldSpecies) {
    const oldNormals = oldSpecies.abilities.filter((a) => !a.is_hidden);
    const slotIdx = oldNormals.findIndex((a) => a.name === currentAbility);
    if (slotIdx >= 0 && newNormals[slotIdx]) {
      return { ability: newNormals[slotIdx]!.name, isHidden: false };
    }
  }

  return {
    ability: newNormals[0]?.name ?? newSpecies.abilities[0]?.name ?? currentAbility,
    isHidden: false,
  };
}

export interface ApplyEvolutionOptions {
  /** Consume held item (e.g. Metal Coat on Trade+Hold evolution). */
  consumeHeldItem?: boolean;
}

/**
 * Applies evolution to a PokemonInstance (pure, returns new instance):
 * - Updates species_id and preserves ability slot / hidden ability
 * - Recalculates Gen IX stats and preserves current_hp / max_hp ratio
 * - Updates next_level_exp for target growth rate
 * - Learns newly unlocked evolution moves (level === 0 or level === pokemon.level)
 */
export function applyEvolution(
  pokemon: PokemonInstance,
  targetSpeciesId: number,
  options: ApplyEvolutionOptions = {},
): PokemonInstance {
  const targetSpecies = POKEMON_BY_ID[targetSpeciesId];
  if (!targetSpecies) {
    throw new Error(`Unknown targetSpeciesId in applyEvolution: ${targetSpeciesId}`);
  }
  const oldSpecies = POKEMON_BY_ID[pokemon.species_id];

  const newStats = calculateStats(
    targetSpecies.id,
    pokemon.level,
    pokemon.ivs,
    pokemon.evs,
    pokemon.nature,
    pokemon.is_alpha,
  );

  // Preserve HP ratio cleanly (fainted stays 0; full HP stays 100%)
  let newCurrentHp: number;
  if (pokemon.current_hp <= 0) {
    newCurrentHp = 0;
  } else if (pokemon.current_hp >= pokemon.max_hp) {
    newCurrentHp = newStats.hp;
  } else {
    const ratio = pokemon.current_hp / Math.max(1, pokemon.max_hp);
    newCurrentHp = Math.max(1, Math.min(newStats.hp, Math.round(ratio * newStats.hp)));
  }

  const { ability, isHidden } = resolveEvolvedAbility(
    oldSpecies,
    targetSpecies,
    pokemon.ability,
    pokemon.is_hidden_ability,
  );

  // Learn evolution moves (level === 0 signature evolution moves or current level moves)
  const moves = pokemon.moves.map((m) => ({ ...m }));
  const known = new Set(moves.map((m) => m.move_name));
  const newEvoMoves = targetSpecies.level_up_moves
    .filter((m) => (m.level === 0 || m.level === pokemon.level) && !known.has(m.move) && MOVES_BY_NAME[m.move])
    .sort((a, b) => (MOVES_BY_NAME[b.move]?.power ?? 0) - (MOVES_BY_NAME[a.move]?.power ?? 0));

  for (const entry of newEvoMoves) {
    const def = MOVES_BY_NAME[entry.move]!;
    if (known.has(def.name)) continue;
    known.add(def.name);
    const newSlot = { move_name: def.name, pp: def.pp, max_pp: def.pp };
    if (moves.length < 4) {
      moves.push(newSlot);
    } else if (entry.level === 0) {
      // Replace the weakest/oldest move slot so signature evolution moves (e.g. Bullet Punch, Stone Axe) are learned
      let weakestIdx = 0;
      let weakestScore = Infinity;
      for (let i = 0; i < moves.length; i++) {
        const mDef = MOVES_BY_NAME[moves[i]!.move_name];
        const score = mDef?.category === 'status' ? 20 : (mDef?.power ?? 0);
        if (score < weakestScore) {
          weakestScore = score;
          weakestIdx = i;
        }
      }
      moves[weakestIdx] = newSlot;
    }
  }

  const nextLevelExp =
    pokemon.level >= 100
      ? expForLevel(100, targetSpecies.growth_rate)
      : expForLevel(pokemon.level + 1, targetSpecies.growth_rate);

  const mergedMovePool = Array.from(
    new Set([
      ...(pokemon.learned_move_pool ?? pokemon.moves.map((m) => m.move_name)),
      ...moves.map((m) => m.move_name),
    ]),
  );

  return {
    ...pokemon,
    species_id: targetSpecies.id,
    stats: newStats,
    max_hp: newStats.hp,
    current_hp: newCurrentHp,
    ability,
    is_hidden_ability: isHidden,
    next_level_exp: nextLevelExp,
    moves,
    learned_move_pool: mergedMovePool,
    evolution_pity: 0,
    held_item_id: options.consumeHeldItem ? null : pokemon.held_item_id,
  };
}

export interface EvolutionSuccessBreakdown {
  baseChance: number;
  pityBonus: number;
  finalChance: number;
  pityCount: number;
  isFinalStage: boolean;
  stageStep: 1 | 2;
  rarity: string;
}

/**
 * Resolves the required item ID to trigger an EvolutionEdge manually.
 */
export function resolveRequiredEvolutionItem(edge: EvolutionEdge): string {
  if (edge.itemId) return edge.itemId;
  if (edge.kind === 'trade') return 'linking-cord';
  if (edge.heldItemId) return edge.heldItemId;
  return 'evolution-catalyst';
}

/**
 * Computes manual item-based evolution success rate scaling with species rarity and stage,
 * plus a small +4% pity increment per failed evolution attempt (capped at +40%).
 */
export function computeEvolutionSuccessChance(
  pokemon: PokemonInstance,
  targetSpeciesId: number,
  pityOverride?: number,
): EvolutionSuccessBreakdown {
  const currentSp = POKEMON_BY_ID[pokemon.species_id];
  const targetSp = POKEMON_BY_ID[targetSpeciesId];
  let rarity = targetSp?.rarity ?? currentSp?.rarity ?? 'common';

  // Detect whether this is stage 1->2 or stage 2->3 / final evolution, and check pseudo_legendary line
  let stageStep: 1 | 2 = 1;
  const isFinalStage = getDirectEvolutionEdges(targetSpeciesId).length === 0;
  if (currentSp && currentSp.evolution_chain.length > 0) {
    const chain = currentSp.evolution_chain[0]!;
    const segs = chain.split('->').map((s) => s.split('(')[0]!.trim().toLowerCase());
    const idx = segs.indexOf(currentSp.name);
    if (idx >= 1) stageStep = 2;
    const lastSp = POKEMON_BY_NAME[segs[segs.length - 1] ?? ''];
    if (lastSp?.rarity === 'pseudo_legendary' && rarity !== 'legendary' && rarity !== 'mythical') {
      rarity = 'pseudo_legendary';
    }
  }

  let baseChance = 0.82;
  switch (rarity) {
    case 'common':
      baseChance = stageStep === 2 || isFinalStage ? 0.72 : 0.85;
      break;
    case 'uncommon':
      baseChance = stageStep === 2 || isFinalStage ? 0.62 : 0.75;
      break;
    case 'rare':
      baseChance = stageStep === 2 ? 0.48 : isFinalStage ? 0.56 : 0.66;
      break;
    case 'pseudo_legendary':
      baseChance = stageStep === 2 ? 0.35 : 0.50;
      break;
    case 'legendary':
    case 'mythical':
      baseChance = 0.25;
      break;
    default:
      baseChance = stageStep === 2 ? 0.55 : 0.75;
      break;
  }

  const pityCount = Math.max(0, Math.floor(pityOverride ?? pokemon.evolution_pity ?? 0));
  const pityBonus = Math.min(0.4, pityCount * 0.04);
  const finalChance = Math.min(0.98, Math.max(0.15, Number((baseChance + pityBonus).toFixed(4))));

  return {
    baseChance,
    pityBonus,
    finalChance,
    pityCount,
    isFinalStage,
    stageStep,
    rarity,
  };
}
