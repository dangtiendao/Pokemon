import {
  MOVES_BY_NAME,
  TYPE_CHART,
  type MoveCategory,
  type PokemonType,
} from '@pokemon/game-data';

export interface TypeEffectivenessOptions {
  moveName?: string;
  attackerAbility?: string;
  defenderAbility?: string;
}

export type EffectivenessBadge = '4×' | '2×' | '0.5×' | '0.25×' | '0×' | null;

export type EffectivenessCategory =
  | 'double_super'
  | 'super'
  | 'neutral'
  | 'resist'
  | 'double_resist'
  | 'immune'
  | 'status';

export interface MovePreview {
  moveName: string;
  displayName: string;
  effectiveType: PokemonType;
  category: MoveCategory;
  power: number | null;
  accuracy: number | null;
  pp: number;
  effectiveness: number;
  stabMultiplier: number;
  isStab: boolean;
  badge: EffectivenessBadge;
  effectivenessCategory: EffectivenessCategory;
  label: string;
  typeColor: string;
}

/**
 * Calculates dual-type effectiveness (0, 0.25, 0.5, 1, 2, 4) strictly from
 * @pokemon/game-data TYPE_CHART (18x18 SSOT matrix), with optional canonical
 * move/ability overrides (Freeze-Dry, Scrappy, Levitate, Absorb abilities, Mold Breaker).
 */
export function getTypeEffectiveness(
  moveType: PokemonType,
  defenderTypes: readonly PokemonType[],
  options?: TypeEffectivenessOptions,
): number {
  const moldBreaker = options?.attackerAbility === 'mold-breaker';
  const defAbility = moldBreaker ? undefined : options?.defenderAbility;

  // Defender ability-based full type immunities
  if (defAbility) {
    if (defAbility === 'levitate' && moveType === 'ground') return 0;
    if ((defAbility === 'water-absorb' || defAbility === 'dry-skin') && moveType === 'water') return 0;
    if (
      (defAbility === 'volt-absorb' ||
        defAbility === 'lightning-rod' ||
        defAbility === 'motor-drive') &&
      moveType === 'electric'
    ) {
      return 0;
    }
    if (defAbility === 'flash-fire' && moveType === 'fire') return 0;
  }

  const row = TYPE_CHART.matrix_18x18[moveType];
  let mult = 1;

  for (const defType of defenderTypes) {
    // Freeze-Dry is 2x super effective against Water instead of 0.5x
    if (options?.moveName === 'freeze-dry' && defType === 'water') {
      mult *= 2;
      continue;
    }

    // Scrappy lets Normal and Fighting hit Ghost neutrally (1x instead of 0x)
    if (
      options?.attackerAbility === 'scrappy' &&
      (moveType === 'normal' || moveType === 'fighting') &&
      defType === 'ghost'
    ) {
      mult *= 1;
      continue;
    }

    mult *= row[defType] ?? 1;
  }

  return mult;
}

/**
 * Returns STAB multiplier:
 * - 2.0 with Adaptability when moveType matches any of attackerTypes
 * - 1.5 normally when moveType matches any of attackerTypes
 * - 1.0 otherwise
 */
export function getStabMultiplier(
  moveType: PokemonType,
  attackerTypes: readonly PokemonType[],
  ability?: string,
): number {
  if (!attackerTypes.includes(moveType)) return 1.0;
  return ability === 'adaptability' ? 2.0 : 1.5;
}

/**
 * Evaluates a move for PC Hover Tooltip & Mobile Corner Badges (4×/2×/0.5×/0.25×/0×).
 */
export function evaluateMovePreview(
  moveName: string,
  attackerTypes: readonly PokemonType[],
  defenderTypes: readonly PokemonType[],
  ability?: string,
  defenderAbility?: string,
): MovePreview {
  const move = MOVES_BY_NAME[moveName];
  if (!move) {
    throw new Error(`Unknown move in evaluateMovePreview: "${moveName}"`);
  }

  // Pixilate turns Normal damaging moves into Fairy type
  const effectiveType: PokemonType =
    ability === 'pixilate' && move.type === 'normal' && move.category !== 'status'
      ? 'fairy'
      : move.type;

  const typeInfo = TYPE_CHART.types[effectiveType];

  if (move.category === 'status') {
    return {
      moveName: move.name,
      displayName: move.name_vi ?? move.display_name,
      effectiveType,
      category: move.category,
      power: move.power,
      accuracy: move.accuracy,
      pp: move.pp,
      effectiveness: 1,
      stabMultiplier: 1,
      isStab: false,
      badge: null,
      effectivenessCategory: 'status',
      label: 'Trạng thái',
      typeColor: typeInfo.color,
    };
  }

  const effectiveness = getTypeEffectiveness(effectiveType, defenderTypes, {
    moveName: move.name,
    attackerAbility: ability,
    defenderAbility,
  });
  const stabMultiplier = getStabMultiplier(effectiveType, attackerTypes, ability);

  let badge: EffectivenessBadge = null;
  let effectivenessCategory: EffectivenessCategory = 'neutral';
  let label = 'Trung tính';

  if (effectiveness === 0) {
    badge = '0×';
    effectivenessCategory = 'immune';
    label = 'Miễn nhiễm (0×)';
  } else if (effectiveness >= 4) {
    badge = '4×';
    effectivenessCategory = 'double_super';
    label = 'Siêu khắc kép (4×)';
  } else if (effectiveness >= 2) {
    badge = '2×';
    effectivenessCategory = 'super';
    label = 'Siêu khắc (2×)';
  } else if (effectiveness <= 0.25) {
    badge = '0.25×';
    effectivenessCategory = 'double_resist';
    label = 'Kháng kép (0.25×)';
  } else if (effectiveness < 1) {
    badge = '0.5×';
    effectivenessCategory = 'resist';
    label = 'Kháng (0.5×)';
  }

  return {
    moveName: move.name,
    displayName: move.name_vi ?? move.display_name,
    effectiveType,
    category: move.category,
    power: move.power,
    accuracy: move.accuracy,
    pp: move.pp,
    effectiveness,
    stabMultiplier,
    isStab: stabMultiplier > 1,
    badge,
    effectivenessCategory,
    label,
    typeColor: typeInfo.color,
  };
}
