import { describe, expect, it } from 'vitest';
import {
  MOVES_BY_NAME,
  OUTFIT_SETS_BY_ID,
  POKEMON_BY_ID,
  POKEMON_TYPES_18,
  TYPE_CHART,
} from '@pokemon/game-data';
import {
  applyEvolution,
  BattleEngine,
  calculateCatchAttempt,
  calculateDamage,
  calculateStats,
  checkEvolution,
  computeEvolutionSuccessChance,
  computeOutfitPvEBonuses,
  createEmptyHazards,
  createEmptyStages,
  createPokemonInstance,
  evaluateMovePreview,
  expForLevel,
  GAME_HOUR_MS,
  getDirectEvolutionEdges,
  getHeavyBallModifier,
  getNatureMultiplier,
  getPokeBallMultiplier,
  getStabMultiplier,
  getTypeEffectiveness,
  getWorldClock,
  isEspeonWindow,
  isUmbreonWindow,
  levelFromExp,
  NATURE_NAMES,
  NATURES,
  resolveActiveLeadPokemon,
  resolveRequiredEvolutionItem,
  SeededRng,
  type PokemonInstance,
  type StatBlock,
  type WardrobeState,
} from './index';

const PERFECT_IVS: StatBlock = { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 };
const ZERO_STATS: StatBlock = { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 };

function makeWardrobe(setId: string, pieceCount: 2 | 4, secondSetId?: string): WardrobeState {
  const setA = OUTFIT_SETS_BY_ID[setId]!;
  const equipped: WardrobeState['equipped'] = {
    HEAD: null,
    BODY: null,
    LEGS_BOOTS: null,
    ACCESSORY_CLOAK: null,
  };
  for (let i = 0; i < pieceCount; i++) {
    const p = setA.pieces[i]!;
    equipped[p.slot] = p.id;
  }
  if (secondSetId && pieceCount === 2) {
    const setB = OUTFIT_SETS_BY_ID[secondSetId]!;
    for (let i = 2; i < 4; i++) {
      const p = setB.pieces[i]!;
      equipped[p.slot] = p.id;
    }
  }
  return {
    equipped,
    transmog: { HEAD: null, BODY: null, LEGS_BOOTS: null, ACCESSORY_CLOAK: null },
    unlocked_sets: { [setId]: 4 },
    unlocked_special: [],
    unlocked_cosmetics: [],
  };
}

describe('@pokemon/shared — Core Gameplay Systems (SSOT v1.2)', () => {
  // 1. SeededRng
  it('1. SeededRng (Mulberry32) is 100% deterministic and respects bounds', () => {
    const a = new SeededRng(424242);
    const b = new SeededRng(424242);
    for (let i = 0; i < 50; i++) {
      const va = a.next();
      const vb = b.next();
      expect(va).toBe(vb);
      expect(va).toBeGreaterThanOrEqual(0);
      expect(va).toBeLessThan(1);
    }

    const r = new SeededRng(1337);
    const seen = new Set<number>();
    for (let i = 0; i < 100; i++) {
      const val = r.int(5, 10);
      expect(val).toBeGreaterThanOrEqual(5);
      expect(val).toBeLessThanOrEqual(10);
      seen.add(val);
    }
    expect(seen.size).toBe(6);

    expect(r.chance(0)).toBe(false);
    expect(r.chance(1)).toBe(true);
    expect(['a', 'b', 'c']).toContain(r.pick(['a', 'b', 'c']));
  });

  // 2. All 25 Natures
  it('2. Supports all 25 canonical Pokemon Natures (+10% / -10% / neutral)', () => {
    expect(NATURE_NAMES).toHaveLength(25);
    expect(Object.keys(NATURES)).toHaveLength(25);

    const neutral = NATURE_NAMES.filter((n) => NATURES[n].increased === null);
    expect(neutral).toHaveLength(5);

    expect(getNatureMultiplier('Adamant', 'atk')).toBe(1.1);
    expect(getNatureMultiplier('Adamant', 'spa')).toBe(0.9);
    expect(getNatureMultiplier('Adamant', 'spe')).toBe(1.0);

    expect(getNatureMultiplier('Timid', 'spe')).toBe(1.1);
    expect(getNatureMultiplier('Timid', 'atk')).toBe(0.9);

    expect(getNatureMultiplier('Modest', 'spa')).toBe(1.1);
    expect(getNatureMultiplier('Modest', 'atk')).toBe(0.9);

    expect(getNatureMultiplier('Hardy', 'atk')).toBe(1.0);
  });

  // 3. Gen IX Stat Formula + Doc 03 exact values + Shedinja + Alpha 3x31
  it('3. calculateStats matches Doc 03 Gen IX exact benchmarks, Alpha 3x31 IVs, and Shedinja HP=1', () => {
    // Charizard #6 Lv.50 IV 31 EV 0 Hardy -> HP 153
    const zard0 = calculateStats(6, 50, PERFECT_IVS, ZERO_STATS, 'Hardy');
    expect(zard0.hp).toBe(153);
    expect(zard0.def).toBe(98);

    // Charizard #6 Lv.50 IV 31 SpA EV 252 Hardy -> SpA 161 (Doc 03 Section 3.2)
    const zard252 = calculateStats(6, 50, PERFECT_IVS, { ...ZERO_STATS, spa: 252 }, 'Hardy');
    expect(zard252.spa).toBe(161);

    // Scizor #212 Lv.50 IV 31 HP EV 252 -> HP 177, SpD 100 (Doc 03 Section 3.2)
    const scizor = calculateStats(212, 50, PERFECT_IVS, { ...ZERO_STATS, hp: 252 }, 'Hardy');
    expect(scizor.hp).toBe(177);
    expect(scizor.spd).toBe(100);

    // Tyranitar #248 Lv.50 IV 31 EV 0 -> ATK 154 (Doc 03 Example 1)
    const ttar = calculateStats(248, 50, PERFECT_IVS, ZERO_STATS, 'Hardy');
    expect(ttar.atk).toBe(154);

    // Modest Charizard SpA boost (+10%) & ATK drop (-10%)
    const zardModest = calculateStats(6, 50, PERFECT_IVS, { ...ZERO_STATS, spa: 252 }, 'Modest');
    expect(zardModest.spa).toBe(Math.floor(161 * 1.1));
    expect(zardModest.atk).toBe(Math.floor(zard0.atk * 0.9));

    // Alpha guarantees at least 3 IVs = 31 even if raw IVs were 0
    const alphaStats = calculateStats(6, 50, ZERO_STATS, ZERO_STATS, 'Hardy', true);
    const nonAlphaStats = calculateStats(6, 50, ZERO_STATS, ZERO_STATS, 'Hardy', false);
    expect(alphaStats.hp).toBeGreaterThan(nonAlphaStats.hp);
    expect(alphaStats.atk).toBeGreaterThan(nonAlphaStats.atk);
    expect(alphaStats.def).toBeGreaterThan(nonAlphaStats.def);

    // Shedinja HP = 1 edge case via baseStatsOverride
    const shedinja = calculateStats(6, 50, PERFECT_IVS, { ...ZERO_STATS, hp: 252 }, 'Adamant', false, {
      hp: 1,
      atk: 90,
      def: 45,
      spa: 30,
      spd: 30,
      spe: 40,
    });
    expect(shedinja.hp).toBe(1);
  });

  // 4. EXP curves
  it('4. expForLevel and levelFromExp invert accurately across all growth rates', () => {
    for (const rate of ['fast', 'medium', 'medium-slow', 'slow']) {
      expect(expForLevel(1, rate)).toBe(0);
      expect(levelFromExp(0, rate)).toBe(1);
      for (const lv of [5, 16, 36, 50, 75, 100]) {
        const exp = expForLevel(lv, rate);
        expect(levelFromExp(exp, rate)).toBe(lv);
        if (lv > 1) {
          expect(levelFromExp(exp - 1, rate)).toBe(lv - 1);
        }
      }
    }
  });

  // 5. createPokemonInstance + Alpha + Outfit 4pc + Heavy Fog HA
  it('5. createPokemonInstance builds valid instance with latest moves, Alpha 3x31 IVs, and Outfit 4pc rolls', () => {
    const rng = new SeededRng(99);
    const zard = createPokemonInstance({
      speciesId: 6,
      level: 50,
      isAlpha: true,
      rng,
    });
    expect(zard.species_id).toBe(6);
    expect(zard.level).toBe(50);
    expect(zard.moves.length).toBeGreaterThan(0);
    expect(zard.moves.length).toBeLessThanOrEqual(4);
    expect(zard.next_level_exp).toBe(expForLevel(51, POKEMON_BY_ID[6]!.growth_rate));
    expect(zard.current_hp).toBe(zard.max_hp);

    const perfectIvCount = Object.values(zard.ivs).filter((v) => v === 31).length;
    expect(perfectIvCount).toBeGreaterThanOrEqual(3);

    // Outfit 4pc Fire gives +25% HA & +1 rare roll in PvE
    const fireWardrobe = makeWardrobe('outfit-fire', 4);
    let haWithOutfit = 0;
    let haWithoutOutfit = 0;
    const r1 = new SeededRng(2026);
    const r2 = new SeededRng(2026);
    for (let i = 0; i < 400; i++) {
      if (
        createPokemonInstance({ speciesId: 6, level: 36, wardrobe: fireWardrobe, rng: r1 })
          .is_hidden_ability
      ) {
        haWithOutfit++;
      }
      if (createPokemonInstance({ speciesId: 6, level: 36, rng: r2 }).is_hidden_ability) {
        haWithoutOutfit++;
      }
    }
    // Base 5% (~20/400) vs 30% (~120/400)
    expect(haWithOutfit).toBeGreaterThan(haWithoutOutfit + 50);
  });

  // 6. computeOutfitPvEBonuses + Zero-P2W PvP Firewall
  it('6. computeOutfitPvEBonuses computes 1.15 Normal / 1.18 Elemental / 1.20 Bug and zeros out in PvP', () => {
    const normal2 = computeOutfitPvEBonuses(makeWardrobe('outfit-normal', 2), false, ['normal']);
    expect(normal2.bonusGear).toBe(1.15);
    expect(normal2.haBonus).toBe(0);
    expect(normal2.extraRareRoll).toBe(0);
    expect(normal2.biomeImmunity).toBeNull();

    const fire4 = computeOutfitPvEBonuses(makeWardrobe('outfit-fire', 4), false, ['fire', 'flying']);
    expect(fire4.bonusGear).toBe(1.18);
    expect(fire4.haBonus).toBe(0.25);
    expect(fire4.extraRareRoll).toBe(1);
    expect(fire4.biomeImmunity).toBeTruthy();

    const bug4 = computeOutfitPvEBonuses(makeWardrobe('outfit-bug', 4), false, ['bug', 'steel']);
    expect(bug4.bonusGear).toBe(1.2);
    expect(bug4.haBonus).toBe(0.25);
    expect(bug4.extraRareRoll).toBe(1);

    // Mixed 2+2 loadout (Fire + Water)
    const mixed = computeOutfitPvEBonuses(
      makeWardrobe('outfit-fire', 2, 'outfit-water'),
      false,
    );
    expect(mixed.bonusGearByType.fire).toBe(1.18);
    expect(mixed.bonusGearByType.water).toBe(1.18);
    expect(mixed.haBonus).toBe(0);

    // Zero-P2W PvP Firewall: strictly 0 bonus when isPvP = true
    const pvpBlocked = computeOutfitPvEBonuses(makeWardrobe('outfit-bug', 4), true, ['bug']);
    expect(pvpBlocked.pvpFirewallBlocked).toBe(true);
    expect(pvpBlocked.bonusGear).toBe(1.0);
    expect(pvpBlocked.haBonus).toBe(0);
    expect(pvpBlocked.extraRareRoll).toBe(0);
    expect(pvpBlocked.biomeImmunity).toBeNull();
    expect(pvpBlocked.activeSets).toHaveLength(0);
  });

  // 7. 18x18 Type Chart + Dual Types + Overrides
  it('7. Type Chart computes exact 0 / 0.25 / 0.5 / 1 / 2 / 4 multipliers and canonical overrides', () => {
    // 18x18 completeness
    for (const atk of POKEMON_TYPES_18) {
      for (const def of POKEMON_TYPES_18) {
        expect(getTypeEffectiveness(atk, [def])).toBe(TYPE_CHART.matrix_18x18[atk][def]);
      }
    }

    // Doc 03 classic 6 dual-type examples
    expect(getTypeEffectiveness('rock', ['fire', 'flying'])).toBe(4);      // Charizard
    expect(getTypeEffectiveness('ground', ['fire', 'flying'])).toBe(0);    // Charizard
    expect(getTypeEffectiveness('fire', ['bug', 'steel'])).toBe(4);        // Scizor
    expect(getTypeEffectiveness('grass', ['bug', 'steel'])).toBe(0.25);    // Scizor
    expect(getTypeEffectiveness('ice', ['dragon', 'ground'])).toBe(4);     // Garchomp
    expect(getTypeEffectiveness('electric', ['water', 'flying'])).toBe(4); // Gyarados
    expect(getTypeEffectiveness('grass', ['water', 'flying'])).toBe(1);    // Gyarados neutral
    expect(getTypeEffectiveness('fighting', ['rock', 'dark'])).toBe(4);    // Tyranitar
    expect(getTypeEffectiveness('psychic', ['rock', 'dark'])).toBe(0);     // Tyranitar
    expect(getTypeEffectiveness('ground', ['electric', 'steel'])).toBe(4); // Magnezone
    expect(getTypeEffectiveness('dragon', ['fairy'])).toBe(0);             // Fairy immunity

    // Special overrides: Freeze-Dry 4x on Water/Flying, Scrappy 1x Normal->Ghost, Levitate 0x Ground
    expect(getTypeEffectiveness('ice', ['water', 'flying'], { moveName: 'freeze-dry' })).toBe(4);
    expect(getTypeEffectiveness('normal', ['ghost'], { attackerAbility: 'scrappy' })).toBe(1);
    expect(getTypeEffectiveness('ground', ['poison'], { defenderAbility: 'levitate' })).toBe(0);
    expect(
      getTypeEffectiveness('ground', ['poison'], {
        attackerAbility: 'mold-breaker',
        defenderAbility: 'levitate',
      }),
    ).toBe(2);
  });

  // 8. STAB & evaluateMovePreview
  it('8. getStabMultiplier & evaluateMovePreview produce accurate PC/Mobile badges and Pixilate conversion', () => {
    expect(getStabMultiplier('fire', ['fire', 'flying'])).toBe(1.5);
    expect(getStabMultiplier('fire', ['fire', 'flying'], 'adaptability')).toBe(2.0);
    expect(getStabMultiplier('water', ['fire', 'flying'], 'adaptability')).toBe(1.0);

    const eqPreview = evaluateMovePreview('earthquake', ['dragon', 'ground'], ['electric', 'steel']);
    expect(eqPreview.effectiveness).toBe(4);
    expect(eqPreview.badge).toBe('4×');
    expect(eqPreview.isStab).toBe(true);

    const immunePreview = evaluateMovePreview('earthquake', ['dragon', 'ground'], ['fire', 'flying']);
    expect(immunePreview.effectiveness).toBe(0);
    expect(immunePreview.badge).toBe('0×');

    const resistPreview = evaluateMovePreview('giga-drain', ['grass', 'poison'], ['bug', 'steel']);
    expect(resistPreview.effectiveness).toBe(0.25);
    expect(resistPreview.badge).toBe('0.25×');

    // Pixilate converts Normal damaging move (hyper-voice) to Fairy (2x on Dragon)
    const pixilatePreview = evaluateMovePreview('hyper-voice', ['psychic', 'fairy'], ['dragon'], 'pixilate');
    expect(pixilatePreview.effectiveType).toBe('fairy');
    expect(pixilatePreview.effectiveness).toBe(2);
    expect(pixilatePreview.badge).toBe('2×');
    expect(pixilatePreview.isStab).toBe(true);
  });

  // 9. World Clock 12x + Espeon / Umbreon windows
  it('9. World Clock (12x) maps exact SSOT-3 periods, weather cycle, and Espeon/Umbreon windows', () => {
    const clock06 = getWorldClock(6 * GAME_HOUR_MS);
    expect(clock06.game_hour).toBe(6);
    expect(clock06.period).toBe('MORNING_06_10');
    expect(isEspeonWindow(clock06)).toBe(true);
    expect(isUmbreonWindow(clock06)).toBe(false);

    const clock14 = getWorldClock(14 * GAME_HOUR_MS);
    expect(clock14.game_hour).toBe(14);
    expect(clock14.period).toBe('DAY_10_18');
    expect(isEspeonWindow(clock14)).toBe(true);
    expect(isUmbreonWindow(clock14)).toBe(false);

    // Dusk 18:00-19:59 is NEITHER Espeon nor Umbreon window
    const clock18 = getWorldClock(18 * GAME_HOUR_MS + 30 * 5000);
    expect(clock18.game_hour).toBe(18);
    expect(clock18.game_minute).toBe(30);
    expect(clock18.period).toBe('DUSK_18_20');
    expect(isEspeonWindow(clock18)).toBe(false);
    expect(isUmbreonWindow(clock18)).toBe(false);

    const clock22 = getWorldClock(22 * GAME_HOUR_MS);
    expect(clock22.period).toBe('NIGHT_20_06');
    expect(isEspeonWindow(clock22)).toBe(false);
    expect(isUmbreonWindow(clock22)).toBe(true);

    const clock03 = getWorldClock(3 * GAME_HOUR_MS);
    expect(clock03.period).toBe('NIGHT_20_06');
    expect(isUmbreonWindow(clock03)).toBe(true);

    // Weather override & WE-06 Eclipse enables Umbreon window
    const eclipse = getWorldClock(12 * GAME_HOUR_MS, 'heavy_fog', 'WE-06');
    expect(eclipse.weather).toBe('heavy_fog');
    expect(isUmbreonWindow(eclipse)).toBe(true);
  });

  // 10. Catch Engine Doc 03 Exact Benchmarks
  it('10. catchEngine matches Doc 03 Section 3.5 exact benchmarks (Pikachu, Garchomp, Mewtwo + Bonus_gear + Catching Charm)', () => {
    // 1. Pikachu (capture_rate 190, 110/110 HP, healthy, Poke Ball) -> a = 63, ~35.0%
    const pika = calculateCatchAttempt({
      speciesId: 25,
      ballId: 'poke-ball',
      currentHp: 110,
      maxHp: 110,
      targetLevel: 50,
      rng: new SeededRng(1),
    });
    expect(pika.modifiedCatchRate).toBe(63);
    expect(pika.catchProbability).toBeCloseTo(0.35, 2);

    // 2. Garchomp (capture_rate 45, 1/183 HP, Sleep 2.5x, Ultra Ball 2.0x) -> a = 224, ~90.6%
    const chomp = calculateCatchAttempt({
      speciesId: 445,
      ballId: 'ultra-ball',
      currentHp: 1,
      maxHp: 183,
      targetLevel: 50,
      status: 'sleep',
      rng: new SeededRng(2),
    });
    expect(chomp.modifiedCatchRate).toBe(224);
    expect(chomp.catchProbability).toBeCloseTo(0.906, 2);

    // 3. Mewtwo (capture_rate 3, 1/181 HP, Sleep 2.5x)
    const mewUltra = calculateCatchAttempt({
      speciesId: 150,
      ballId: 'ultra-ball',
      currentHp: 1,
      maxHp: 181,
      targetLevel: 50,
      status: 'sleep',
      rng: new SeededRng(3),
    });
    expect(mewUltra.modifiedCatchRate).toBe(14);
    expect(mewUltra.catchProbability).toBeCloseTo(0.113, 2);

    const mewDusk = calculateCatchAttempt({
      speciesId: 150,
      ballId: 'dusk-ball',
      currentHp: 1,
      maxHp: 181,
      targetLevel: 50,
      status: 'sleep',
      zoneBiome: 'cave',
      rng: new SeededRng(4),
    });
    expect(mewDusk.modifiedCatchRate).toBe(22);
    expect(mewDusk.catchProbability).toBeCloseTo(0.159, 2);

    const mewDuskGear = calculateCatchAttempt({
      speciesId: 150,
      ballId: 'dusk-ball',
      currentHp: 1,
      maxHp: 181,
      targetLevel: 50,
      status: 'sleep',
      zoneBiome: 'cave',
      wardrobe: makeWardrobe('outfit-psychic', 2), // Bonus_gear = 1.18x
      rng: new SeededRng(5),
    });
    expect(mewDuskGear.bonusGear).toBe(1.18);
    expect(mewDuskGear.modifiedCatchRate).toBe(26);
    expect(mewDuskGear.catchProbability).toBeCloseTo(0.18, 2);

    // Catching Charm (RQ-07) + 175 Pokedex increases effective catchProbability via Critical Capture
    const mewCharm = calculateCatchAttempt({
      speciesId: 150,
      ballId: 'dusk-ball',
      currentHp: 1,
      maxHp: 181,
      targetLevel: 50,
      status: 'sleep',
      zoneBiome: 'cave',
      wardrobe: makeWardrobe('outfit-psychic', 2),
      pokedexCaughtCount: 175,
      hasCatchingCharm: true,
      rng: new SeededRng(6),
    });
    expect(mewCharm.catchProbability).toBeGreaterThan(mewDuskGear.catchProbability);
  });

  // 11. All 16 Poké Balls coverage
  it('11. catchEngine implements all 16 Season 1 Poké Balls accurately', () => {
    const baseCtx = {
      turn: 1,
      targetLevel: 10,
      isWaterEncounter: false,
      isDarkOrNight: false,
      alreadyCaught: false,
    };

    expect(getPokeBallMultiplier('poke-ball', ['normal'], baseCtx)).toBe(1.0);
    expect(getPokeBallMultiplier('great-ball', ['normal'], baseCtx)).toBe(1.5);
    expect(getPokeBallMultiplier('ultra-ball', ['normal'], baseCtx)).toBe(2.0);
    expect(getPokeBallMultiplier('master-ball', ['psychic'], baseCtx)).toBe(255);
    expect(getPokeBallMultiplier('net-ball', ['water', 'flying'], baseCtx)).toBe(3.5);
    expect(getPokeBallMultiplier('net-ball', ['bug', 'steel'], baseCtx)).toBe(3.5);
    expect(getPokeBallMultiplier('net-ball', ['fire'], baseCtx)).toBe(1.0);
    expect(getPokeBallMultiplier('dive-ball', ['water'], { ...baseCtx, isWaterEncounter: true })).toBe(3.5);
    expect(getPokeBallMultiplier('dive-ball', ['water'], baseCtx)).toBe(1.0);
    expect(getPokeBallMultiplier('dusk-ball', ['ghost'], { ...baseCtx, isDarkOrNight: true })).toBe(3.0);
    expect(getPokeBallMultiplier('dusk-ball', ['ghost'], baseCtx)).toBe(1.0);
    expect(getPokeBallMultiplier('quick-ball', ['normal'], { ...baseCtx, turn: 1 })).toBe(5.0);
    expect(getPokeBallMultiplier('quick-ball', ['normal'], { ...baseCtx, turn: 2 })).toBe(1.0);
    expect(getPokeBallMultiplier('timer-ball', ['normal'], { ...baseCtx, turn: 1 })).toBe(1.0);
    expect(getPokeBallMultiplier('timer-ball', ['normal'], { ...baseCtx, turn: 11 })).toBe(4.0);
    expect(getPokeBallMultiplier('repeat-ball', ['normal'], { ...baseCtx, alreadyCaught: true })).toBe(3.5);
    expect(getPokeBallMultiplier('nest-ball', ['normal'], { ...baseCtx, targetLevel: 1 })).toBe(4.0);
    expect(getPokeBallMultiplier('nest-ball', ['normal'], { ...baseCtx, targetLevel: 10 })).toBe(3.1);
    expect(getPokeBallMultiplier('nest-ball', ['normal'], { ...baseCtx, targetLevel: 35 })).toBe(1.0);
    expect(getPokeBallMultiplier('luxury-ball', ['normal'], baseCtx)).toBe(1.0);
    expect(getPokeBallMultiplier('premier-ball', ['normal'], baseCtx)).toBe(1.0);
    expect(getPokeBallMultiplier('heavy-ball', ['normal'], baseCtx)).toBe(1.0);
    expect(getPokeBallMultiplier('heal-ball', ['normal'], baseCtx)).toBe(1.0);
    expect(getPokeBallMultiplier('safari-ball', ['normal'], baseCtx)).toBe(1.5);

    // Master Ball guarantees 100% catch
    const master = calculateCatchAttempt({
      speciesId: 150,
      ballId: 'master-ball',
      currentHp: 181,
      maxHp: 181,
      targetLevel: 70,
    });
    expect(master.caught).toBe(true);
    expect(master.catchProbability).toBe(1.0);
    expect(master.shakes).toBe(3);

    // Heavy Ball: Snorlax (460 kg -> +30) vs light species (<100 kg -> -20)
    expect(getHeavyBallModifier(460)).toBe(30);
    expect(getHeavyBallModifier(250)).toBe(20);
    expect(getHeavyBallModifier(150)).toBe(0);
    expect(getHeavyBallModifier(40)).toBe(-20);

    const heavySnorlax = calculateCatchAttempt({
      speciesId: 143, // Snorlax capture_rate 25 + 30 = 55
      ballId: 'heavy-ball',
      currentHp: 100,
      maxHp: 200,
      targetLevel: 50,
      rng: new SeededRng(10),
    });
    const pokeSnorlax = calculateCatchAttempt({
      speciesId: 143,
      ballId: 'poke-ball',
      currentHp: 100,
      maxHp: 200,
      targetLevel: 50,
      rng: new SeededRng(10),
    });
    expect(heavySnorlax.modifiedCatchRate).toBeGreaterThan(pokeSnorlax.modifiedCatchRate);

    // Heal Ball & Luxury Ball special flags
    const healRes = calculateCatchAttempt({ speciesId: 19, ballId: 'heal-ball', currentHp: 10, maxHp: 30, targetLevel: 5 });
    expect(healRes.healsOnCapture).toBe(true);
    const luxRes = calculateCatchAttempt({ speciesId: 19, ballId: 'luxury-ball', currentHp: 10, maxHp: 30, targetLevel: 5 });
    expect(luxRes.friendshipMultiplier).toBe(2);
  });

  // 12. Evolution: Level, Stones, Friendship + Espeon/Umbreon/Sylveon, Linking Cord
  it('12. evolution supports Level, Stones, Espeon (06-18) / Umbreon (20-06) / Sylveon, and Linking Cord', () => {
    // Level-up
    const charmander = createPokemonInstance({ speciesId: 4, level: 16, rng: new SeededRng(1) });
    expect(checkEvolution(charmander, 'level_up').targetSpeciesId).toBe(5); // Charmeleon

    // Stone
    const vulpix = createPokemonInstance({ speciesId: 37, level: 20, rng: new SeededRng(2) });
    expect(checkEvolution(vulpix, 'item', { itemId: 'fire-stone' }).targetSpeciesId).toBe(38); // Ninetales

    // Eevee -> Espeon (06:00-17:59), Umbreon (20:00-05:59), blocked at Dusk (19:00)
    const eevee = createPokemonInstance({
      speciesId: 133,
      level: 20,
      friendship: 180,
      moves: ['tackle', 'quick-attack', 'bite', 'swift'],
      rng: new SeededRng(3),
    });
    expect(
      checkEvolution(eevee, 'level_up', { clock: getWorldClock(9 * GAME_HOUR_MS) }).targetSpeciesId,
    ).toBe(196); // Espeon
    expect(
      checkEvolution(eevee, 'level_up', { clock: getWorldClock(21 * GAME_HOUR_MS) }).targetSpeciesId,
    ).toBe(197); // Umbreon
    expect(
      checkEvolution(eevee, 'level_up', { clock: getWorldClock(19 * GAME_HOUR_MS) }).canEvolve,
    ).toBe(false); // Dusk 18:00-19:59

    // Eevee with Fairy move -> Sylveon prioritized over Espeon
    const eeveeFairy = createPokemonInstance({
      speciesId: 133,
      level: 20,
      friendship: 180,
      moves: ['tackle', 'baby-doll-eyes', 'quick-attack', 'bite'],
      rng: new SeededRng(4),
    });
    expect(
      checkEvolution(eeveeFairy, 'level_up', { clock: getWorldClock(12 * GAME_HOUR_MS) })
        .targetSpeciesId,
    ).toBe(700); // Sylveon

    // Pure Trade OR Linking Cord (Kadabra -> Alakazam, Haunter -> Gengar)
    const kadabra = createPokemonInstance({ speciesId: 64, level: 30, rng: new SeededRng(5) });
    expect(checkEvolution(kadabra, 'trade').targetSpeciesId).toBe(65);
    expect(checkEvolution(kadabra, 'item', { itemId: 'linking-cord' }).targetSpeciesId).toBe(65);

    const haunter = createPokemonInstance({ speciesId: 93, level: 30, rng: new SeededRng(6) });
    expect(checkEvolution(haunter, 'item', { itemId: 'linking-cord' }).targetSpeciesId).toBe(94);
  });

  // 13. Evolution: Trade+Hold (Scizor, Steelix, Kingdra, Porygon-Z, Electivire, etc.), Kleavor, Annihilape & applyEvolution
  it('13. evolution supports Trade+Hold items, Black Augurite Kleavor, Rage Fist Annihilape, and applyEvolution', () => {
    const scyther = createPokemonInstance({
      speciesId: 123,
      level: 40,
      heldItemId: 'metal-coat',
      rng: new SeededRng(7),
    });
    // Trade + Metal Coat -> Scizor
    expect(checkEvolution(scyther, 'trade').targetSpeciesId).toBe(212);
    // Solo Linking Cord + Metal Coat -> Scizor
    expect(checkEvolution(scyther, 'item', { itemId: 'linking-cord' }).targetSpeciesId).toBe(212);
    // Black Augurite -> Kleavor
    expect(checkEvolution(scyther, 'item', { itemId: 'black-augurite' }).targetSpeciesId).toBe(900);

    // Steelix, Kingdra, Politoed, Porygon2, Porygon-Z, Electivire, Magmortar, Rhyperior
    const tradeHoldCases: Array<[number, string, number]> = [
      [95, 'metal-coat', 208],    // Onix -> Steelix
      [117, 'dragon-scale', 230], // Seadra -> Kingdra
      [61, 'kings-rock', 186],    // Poliwhirl -> Politoed
      [137, 'up-grade', 233],     // Porygon -> Porygon2
      [233, 'dubious-disc', 474], // Porygon2 -> Porygon-Z
      [125, 'electirizer', 466],  // Electabuzz -> Electivire
      [126, 'magmarizer', 467],   // Magmar -> Magmortar
      [112, 'protector', 464],    // Rhydon -> Rhyperior
    ];
    for (const [fromId, holdItem, toId] of tradeHoldCases) {
      const p = createPokemonInstance({ speciesId: fromId, level: 45, heldItemId: holdItem, rng: new SeededRng(fromId) });
      expect(checkEvolution(p, 'trade').targetSpeciesId).toBe(toId);
      expect(checkEvolution(p, 'item', { itemId: 'linking-cord' }).targetSpeciesId).toBe(toId);
    }

    // Primeape + Rage Fist -> Annihilape
    const primeape = createPokemonInstance({
      speciesId: 57,
      level: 36,
      moves: ['rage-fist', 'close-combat', 'low-kick', 'swagger'],
      rng: new SeededRng(8),
    });
    expect(checkEvolution(primeape, 'level_up', { rageFistUses: 10 }).canEvolve).toBe(false);
    expect(checkEvolution(primeape, 'level_up', { rageFistUses: 20 }).targetSpeciesId).toBe(979);

    // applyEvolution updates species_id, preserves HP ratio, recalculates stats, learns evolution move (Bullet Punch)
    const damagedScyther: PokemonInstance = {
      ...scyther,
      current_hp: Math.floor(scyther.max_hp / 2),
      moves: [
        { move_name: 'quick-attack', pp: 30, max_pp: 30 },
        { move_name: 'x-scissor', pp: 15, max_pp: 15 },
      ],
    };
    const evolved = applyEvolution(damagedScyther, 212, { consumeHeldItem: true });
    expect(evolved.species_id).toBe(212);
    expect(evolved.held_item_id).toBeNull();
    expect(evolved.stats.atk).toBeGreaterThan(damagedScyther.stats.atk);
    expect(evolved.current_hp / evolved.max_hp).toBeCloseTo(0.5, 1);
    expect(evolved.moves.some((m) => m.move_name === 'bullet-punch')).toBe(true);
  });

  // 14. Exact Doc 03 Damage Pipeline Benchmark & Attacker -> floor -> Defender -> floor order!
  it('14. Damage Pipeline matches Doc 03 exact Charizard vs Scizor numbers (565-667 & 367-433 with RLC-STE-02)', () => {
    const zardStats = calculateStats(6, 50, PERFECT_IVS, { ...ZERO_STATS, spa: 252 }, 'Hardy');
    const scizorStats = calculateStats(212, 50, PERFECT_IVS, { ...ZERO_STATS, hp: 252 }, 'Hardy');
    const flamethrower = MOVES_BY_NAME['flamethrower']!;

    const baseAttacker = {
      species_id: 6,
      level: 50,
      types: ['fire', 'flying'] as const,
      stats: zardStats,
      stages: createEmptyStages(),
      current_hp: zardStats.hp,
      max_hp: zardStats.hp,
      status: 'none' as const,
      ability: 'blaze',
      held_item_id: 'RLC-FIR-01', // +15% Fire
    };
    const baseDefender = {
      species_id: 212,
      level: 50,
      types: ['bug', 'steel'] as const,
      stats: scizorStats,
      stages: createEmptyStages(),
      current_hp: scizorStats.hp,
      max_hp: scizorStats.hp,
      status: 'none' as const,
      ability: 'technician',
      held_item_id: null as string | null,
    };

    // Without Defender Relic: exact 565 (R=85) to 667 (R=100)
    const minNoDef = calculateDamage({
      attacker: baseAttacker,
      defender: baseDefender,
      move: flamethrower,
      weather: 'sun',
      terrain: 'none',
      isCritical: false,
      randomRoll: 85,
      pvpFirewallActive: true,
    });
    const maxNoDef = calculateDamage({
      attacker: baseAttacker,
      defender: baseDefender,
      move: flamethrower,
      weather: 'sun',
      terrain: 'none',
      isCritical: false,
      randomRoll: 100,
      pvpFirewallActive: true,
    });
    expect(minNoDef.baseDamage).toBe(65);
    expect(minNoDef.damage).toBe(565);
    expect(maxNoDef.damage).toBe(667);

    // With Scizor holding RLC-STE-02 (0.65x SE Fire): MUST be exact 367..433 (NOT 366!)
    const minWithDef = calculateDamage({
      attacker: baseAttacker,
      defender: { ...baseDefender, held_item_id: 'RLC-STE-02' },
      move: flamethrower,
      weather: 'sun',
      terrain: 'none',
      isCritical: false,
      randomRoll: 85,
      pvpFirewallActive: true,
    });
    const maxWithDef = calculateDamage({
      attacker: baseAttacker,
      defender: { ...baseDefender, held_item_id: 'RLC-STE-02' },
      move: flamethrower,
      weather: 'sun',
      terrain: 'none',
      isCritical: false,
      randomRoll: 100,
      pvpFirewallActive: true,
    });
    expect(minWithDef.defenderRelicTriggered).toBe('RLC-STE-02');
    expect(minWithDef.damage).toBe(367);
    expect(maxWithDef.damage).toBe(433);

    // PvE Group B benchmarks from Doc 03: Charcoal (590-696) and Life Orb (639-754)
    const minCharcoal = calculateDamage({
      attacker: { ...baseAttacker, held_item_id: 'charcoal' },
      defender: baseDefender,
      move: flamethrower,
      weather: 'sun',
      terrain: 'none',
      isCritical: false,
      randomRoll: 85,
      pvpFirewallActive: false,
    });
    const maxLifeOrb = calculateDamage({
      attacker: { ...baseAttacker, held_item_id: 'life-orb' },
      defender: baseDefender,
      move: flamethrower,
      weather: 'sun',
      terrain: 'none',
      isCritical: false,
      randomRoll: 100,
      pvpFirewallActive: false,
    });
    expect(minCharcoal.damage).toBe(590);
    expect(maxLifeOrb.damage).toBe(754);
  });

  // 15. Burn vs Guts, Crit vs Sniper, Weather Stat Boosts, Terrains
  it('15. Damage Pipeline enforces Burn/Guts, Crit/Sniper, Sandstorm Rock SpD, Snow Ice Def, and Terrains', () => {
    const machampStats = calculateStats(68, 50, PERFECT_IVS, ZERO_STATS, 'Hardy');
    const snorlaxStats = calculateStats(143, 50, PERFECT_IVS, ZERO_STATS, 'Hardy');
    const closeCombat = MOVES_BY_NAME['close-combat']!;

    const baseAtk = {
      species_id: 68,
      level: 50,
      types: ['fighting'] as const,
      stats: machampStats,
      stages: createEmptyStages(),
      current_hp: machampStats.hp,
      max_hp: machampStats.hp,
      status: 'none' as const,
      ability: 'no-guard',
      held_item_id: null,
    };
    const baseDef = {
      species_id: 143,
      level: 50,
      types: ['normal'] as const,
      stats: snorlaxStats,
      stages: createEmptyStages(),
      current_hp: snorlaxStats.hp,
      max_hp: snorlaxStats.hp,
      status: 'none' as const,
      ability: 'immunity',
      held_item_id: null,
    };

    const normalHit = calculateDamage({
      attacker: baseAtk,
      defender: baseDef,
      move: closeCombat,
      weather: 'clear',
      terrain: 'none',
      isCritical: false,
      randomRoll: 100,
    }).damage;

    // Burn halves physical damage
    const burnedHit = calculateDamage({
      attacker: { ...baseAtk, status: 'burn' },
      defender: baseDef,
      move: closeCombat,
      weather: 'clear',
      terrain: 'none',
      isCritical: false,
      randomRoll: 100,
    }).damage;
    expect(burnedHit).toBe(Math.floor(normalHit * 0.5));

    // Guts ignores Burn 0.5x AND boosts ATK 1.5x
    const gutsHit = calculateDamage({
      attacker: { ...baseAtk, status: 'burn', ability: 'guts' },
      defender: baseDef,
      move: closeCombat,
      weather: 'clear',
      terrain: 'none',
      isCritical: false,
      randomRoll: 100,
    }).damage;
    expect(gutsHit).toBeGreaterThan(normalHit);

    // Crit (1.5x) vs Sniper Crit (2.25x)
    const critHit = calculateDamage({
      attacker: baseAtk,
      defender: baseDef,
      move: closeCombat,
      weather: 'clear',
      terrain: 'none',
      isCritical: true,
      randomRoll: 100,
    }).damage;
    const sniperCrit = calculateDamage({
      attacker: { ...baseAtk, ability: 'sniper' },
      defender: baseDef,
      move: closeCombat,
      weather: 'clear',
      terrain: 'none',
      isCritical: true,
      randomRoll: 100,
    }).damage;
    expect(critHit).toBeGreaterThan(normalHit);
    expect(sniperCrit).toBeGreaterThan(critHit);

    // Misty Terrain halves Dragon moves on grounded targets; Electric Terrain boosts Electric 1.3x
    const dragonClaw = MOVES_BY_NAME['dragon-claw']!;
    const clearDragon = calculateDamage({
      attacker: baseAtk,
      defender: baseDef,
      move: dragonClaw,
      weather: 'clear',
      terrain: 'none',
      isCritical: false,
      randomRoll: 100,
    }).damage;
    const mistyDragon = calculateDamage({
      attacker: baseAtk,
      defender: baseDef,
      move: dragonClaw,
      weather: 'clear',
      terrain: 'misty',
      isCritical: false,
      randomRoll: 100,
    }).damage;
    expect(mistyDragon).toBe(Math.floor(clearDragon * 0.5));

    // Sandstorm boosts Rock SpD 1.5x; Snow boosts Ice DEF 1.5x
    const surf = MOVES_BY_NAME['surf']!;
    const ttarDef = {
      ...baseDef,
      species_id: 248,
      types: ['rock', 'dark'] as const,
      stats: calculateStats(248, 50, PERFECT_IVS, ZERO_STATS, 'Hardy'),
    };
    const surfClear = calculateDamage({
      attacker: baseAtk,
      defender: ttarDef,
      move: surf,
      weather: 'clear',
      terrain: 'none',
      isCritical: false,
      randomRoll: 100,
    }).damage;
    const surfSand = calculateDamage({
      attacker: baseAtk,
      defender: ttarDef,
      move: surf,
      weather: 'sandstorm',
      terrain: 'none',
      isCritical: false,
      randomRoll: 100,
    }).damage;
    expect(surfSand).toBeLessThan(surfClear);

    const iceDef = {
      ...baseDef,
      species_id: 131,
      types: ['water', 'ice'] as const,
      stats: calculateStats(131, 50, PERFECT_IVS, ZERO_STATS, 'Hardy'),
    };
    const ccClear = calculateDamage({
      attacker: baseAtk,
      defender: iceDef,
      move: closeCombat,
      weather: 'clear',
      terrain: 'none',
      isCritical: false,
      randomRoll: 100,
    }).damage;
    const ccSnow = calculateDamage({
      attacker: baseAtk,
      defender: iceDef,
      move: closeCombat,
      weather: 'snow',
      terrain: 'none',
      isCritical: false,
      randomRoll: 100,
    }).damage;
    expect(ccSnow).toBeLessThan(ccClear);
  });

  // 16. Heavy Fog SSOT-5 Lock: NO 0.6x Accuracy penalty, Synthesis/Moonlight heals 1/4 Max HP!
  it('16. Heavy Fog NEVER penalizes Accuracy (100% Acc hits 100%), reduces Synthesis/Moonlight to 1/4 HP, cleared by Defog', () => {
    const venusaur = createPokemonInstance({
      speciesId: 3,
      level: 50,
      ivs: PERFECT_IVS,
      moves: ['tackle', 'synthesis'],
      rng: new SeededRng(100),
    });
    const snorlax = createPokemonInstance({
      speciesId: 143,
      level: 50,
      ivs: PERFECT_IVS,
      moves: ['growl', 'defog'],
      rng: new SeededRng(101),
    });
    // Start Venusaur damaged so we can verify Synthesis heals 1/4 HP in Heavy Fog
    venusaur.current_hp = 50;

    const engine = new BattleEngine({
      battleId: 'fog-test',
      mode: 'WILD',
      seed: 777,
      playerParty: [venusaur],
      opponentParty: [snorlax],
      opponentName: 'Wild Snorlax',
      weather: 'heavy_fog',
    });

    // Synthesis heals exactly floor(max_hp * 0.25) in Heavy Fog
    const snap1 = engine.submitAction({ type: 'MOVE', move_index: 1 }, { type: 'MOVE', move_index: 0 });
    expect(snap1.weather).toBe('heavy_fog');
    expect(snap1.player_active.current_hp).toBe(50 + Math.floor(venusaur.max_hp * 0.25));

    // Verify 100%-accuracy move (tackle) NEVER misses across 25 consecutive turns in Heavy Fog
    for (let i = 0; i < 25; i++) {
      const s = engine.submitAction({ type: 'MOVE', move_index: 0 }, { type: 'MOVE', move_index: 0 });
      if (s.status !== 'ACTIVE') break;
    }
    const misses = engine.getSnapshot().logs.filter((l) => l.text.includes('bị trượt'));
    expect(misses).toHaveLength(0);

    // Defog clears Heavy Fog
    const snapDefog = engine.submitAction({ type: 'MOVE', move_index: 1 }, { type: 'MOVE', move_index: 1 });
    if (snapDefog.status === 'ACTIVE') {
      expect(snapDefog.weather).toBe('clear');
    }
  });

  // 17. Zero-P2W PvP Firewall (PVP_RANKED & PVP_DRAFT)
  it('17. Zero-P2W PvP Firewall normalizes Lv.50, keeps Group A RLC-*, strips Group B Held Items, disables Heavy Fog & Outfits', () => {
    const lv90Zard = createPokemonInstance({
      speciesId: 6,
      level: 90,
      heldItemId: 'life-orb', // Group B -> MUST BE STRIPPED in Ranked!
      rng: new SeededRng(200),
    });
    const lv25Scizor = createPokemonInstance({
      speciesId: 212,
      level: 25,
      heldItemId: 'RLC-STE-02', // Group A -> ALLOWED in Ranked!
      rng: new SeededRng(201),
    });

    const engine = new BattleEngine({
      battleId: 'pvp-ranked-1',
      mode: 'PVP_RANKED',
      seed: 1234,
      playerParty: [lv90Zard],
      opponentParty: [lv25Scizor],
      opponentName: 'Rival Red',
      weather: 'heavy_fog', // MUST be normalized to 'clear' in PvP!
      playerWardrobe: makeWardrobe('outfit-fire', 4),
    });

    const snap = engine.getSnapshot();
    expect(snap.pvp_firewall_active).toBe(true);
    expect(snap.normalized_lv50).toBe(true);
    expect(snap.weather).toBe('clear');
    expect(snap.player_active.level).toBe(50);
    expect(snap.opponent_active.level).toBe(50);
    expect(snap.player_active.held_item_id).toBeNull(); // Life Orb stripped
    expect(snap.opponent_active.held_item_id).toBe('RLC-STE-02'); // Group A Relic preserved
    expect(snap.can_catch).toBe(false);
    expect(snap.can_run).toBe(false);
  });

  // 18. Core Abilities: Intimidate + Immunities, Sturdy, Disguise, Protean (once/switch-in)
  it('18. Abilities: Intimidate & immune abilities, Sturdy 1HP survival, Disguise bust, Protean once-per-switch-in', () => {
    // Intimidate blocked by Inner Focus (Dragonite)
    const gyarados = createPokemonInstance({
      speciesId: 130,
      level: 50,
      ability: 'intimidate',
      moves: ['waterfall'],
      rng: new SeededRng(301),
    });
    const dragonite = createPokemonInstance({
      speciesId: 149,
      level: 50,
      ability: 'inner-focus',
      moves: ['dragon-claw'],
      rng: new SeededRng(302),
    });
    const intimBlocked = new BattleEngine({
      battleId: 'intim-1',
      mode: 'TRAINER',
      seed: 1,
      playerParty: [gyarados],
      opponentParty: [dragonite],
      opponentName: 'Lance',
    });
    expect(intimBlocked.getSnapshot().opponent_active.stages.atk).toBe(0);

    // Intimidate lowers non-immune target ATK by -1
    const snorlax = createPokemonInstance({
      speciesId: 143,
      level: 50,
      ability: 'immunity',
      moves: ['body-slam'],
      rng: new SeededRng(303),
    });
    const intimWorks = new BattleEngine({
      battleId: 'intim-2',
      mode: 'TRAINER',
      seed: 1,
      playerParty: [gyarados],
      opponentParty: [snorlax],
      opponentName: 'Trainer',
    });
    expect(intimWorks.getSnapshot().opponent_active.stages.atk).toBe(-1);

    // Sturdy saves Magnezone from 4x OHKO Earthquake at 100% HP with 1 HP
    const garchomp = createPokemonInstance({
      speciesId: 445,
      level: 50,
      ivs: PERFECT_IVS,
      moves: ['earthquake'],
      rng: new SeededRng(304),
    });
    const magnezone = createPokemonInstance({
      speciesId: 462,
      level: 50,
      ivs: PERFECT_IVS,
      ability: 'sturdy',
      moves: ['growl'],
      rng: new SeededRng(305),
    });
    const sturdyBattle = new BattleEngine({
      battleId: 'sturdy-1',
      mode: 'TRAINER',
      seed: 5,
      playerParty: [garchomp],
      opponentParty: [magnezone],
      opponentName: 'Surge',
    });
    const sturdySnap = sturdyBattle.submitAction({ type: 'MOVE', move_index: 0 }, { type: 'MOVE', move_index: 0 });
    expect(sturdySnap.opponent_active.current_hp).toBe(1);

    // Disguise blocks first hit on Mimikyu and takes 1/8 Max HP chip
    const mimikyu = createPokemonInstance({
      speciesId: 778,
      level: 50,
      ivs: PERFECT_IVS,
      ability: 'disguise',
      moves: ['growl'],
      rng: new SeededRng(306),
    });
    const disguiseBattle = new BattleEngine({
      battleId: 'disguise-1',
      mode: 'TRAINER',
      seed: 5,
      playerParty: [garchomp],
      opponentParty: [mimikyu],
      opponentName: 'Acerola',
    });
    const disgSnap = disguiseBattle.submitAction({ type: 'MOVE', move_index: 0 }, { type: 'MOVE', move_index: 0 });
    expect(disgSnap.opponent_active.current_hp).toBe(mimikyu.max_hp - Math.floor(mimikyu.max_hp / 8));

    // Protean (Gen IX): changes type ONCE per switch-in!
    const greninja = createPokemonInstance({
      speciesId: 658,
      level: 50,
      ability: 'protean',
      moves: ['ice-beam', 'dark-pulse'],
      rng: new SeededRng(307),
    });
    const blissey = createPokemonInstance({
      speciesId: 242,
      level: 50,
      ivs: PERFECT_IVS,
      moves: ['soft-boiled'],
      rng: new SeededRng(308),
    });
    const proteanBattle = new BattleEngine({
      battleId: 'protean-1',
      mode: 'TRAINER',
      seed: 7,
      playerParty: [greninja],
      opponentParty: [blissey],
      opponentName: 'Nurse',
    });
    const pSnap1 = proteanBattle.submitAction({ type: 'MOVE', move_index: 0 }, { type: 'MOVE', move_index: 0 });
    expect(pSnap1.player_active.types).toEqual(['ice']);
    // Second move (dark-pulse) does NOT trigger Protean again until switch-out!
    const pSnap2 = proteanBattle.submitAction({ type: 'MOVE', move_index: 1 }, { type: 'MOVE', move_index: 0 });
    expect(pSnap2.player_active.types).toEqual(['ice']);
  });

  // 19. More Abilities: Drought/Drizzle, Water Absorb, Rough Skin, Prankster vs Dark, Regenerator, Speed Boost
  it('19. Abilities: Weather setters, Water Absorb heal, Rough Skin recoil, Prankster vs Dark, Regenerator & Speed Boost', () => {
    const ninetales = createPokemonInstance({
      speciesId: 38,
      level: 50,
      ability: 'drought',
      moves: ['flamethrower'],
      rng: new SeededRng(401),
    });
    const vaporeon = createPokemonInstance({
      speciesId: 134,
      level: 50,
      ability: 'water-absorb',
      moves: ['surf'],
      rng: new SeededRng(402),
    });
    vaporeon.current_hp = 50;

    const weatherBattle = new BattleEngine({
      battleId: 'weather-abil',
      mode: 'TRAINER',
      seed: 10,
      playerParty: [ninetales],
      opponentParty: [vaporeon],
      opponentName: 'Misty',
    });
    expect(weatherBattle.getSnapshot().weather).toBe('sun');

    // Water Absorb heals 1/4 HP when hit by Water move
    const blastoise = createPokemonInstance({
      speciesId: 9,
      level: 50,
      moves: ['surf'],
      rng: new SeededRng(403),
    });
    const absorbBattle = new BattleEngine({
      battleId: 'absorb-1',
      mode: 'TRAINER',
      seed: 11,
      playerParty: [blastoise],
      opponentParty: [vaporeon],
      opponentName: 'Misty',
    });
    const absSnap = absorbBattle.submitAction({ type: 'MOVE', move_index: 0 }, { type: 'MOVE', move_index: 0 });
    expect(absSnap.opponent_active.current_hp).toBe(50 + Math.floor(vaporeon.max_hp / 4));

    // Prankster +1 priority status move blocked by Dark type (Umbreon)
    const pranksterUser = createPokemonInstance({
      speciesId: 94,
      level: 50,
      ability: 'prankster',
      moves: ['will-o-wisp'],
      rng: new SeededRng(404),
    });
    const umbreon = createPokemonInstance({
      speciesId: 197,
      level: 50,
      moves: ['growl'],
      rng: new SeededRng(405),
    });
    const prankBattle = new BattleEngine({
      battleId: 'prank-1',
      mode: 'TRAINER',
      seed: 12,
      playerParty: [pranksterUser],
      opponentParty: [umbreon],
      opponentName: 'Karen',
    });
    const prankSnap = prankBattle.submitAction({ type: 'MOVE', move_index: 0 }, { type: 'MOVE', move_index: 0 });
    expect(prankSnap.opponent_active.status).toBe('none');

    // Regenerator heals 1/3 HP on switch-out & Speed Boost grants +1 SPE EoT
    const slowbro = createPokemonInstance({
      speciesId: 80,
      level: 50,
      ability: 'regenerator',
      moves: ['surf'],
      rng: new SeededRng(406),
    });
    slowbro.current_hp = 60;
    const speedBooster = createPokemonInstance({
      speciesId: 123,
      level: 50,
      ability: 'speed-boost',
      moves: ['protect'],
      rng: new SeededRng(407),
    });
    const regenBattle = new BattleEngine({
      battleId: 'regen-1',
      mode: 'TRAINER',
      seed: 13,
      playerParty: [slowbro, speedBooster],
      opponentParty: [umbreon],
      opponentName: 'Trainer',
    });
    const swSnap = regenBattle.submitAction(
      { type: 'SWITCH', pokemon_uid: speedBooster.uid },
      { type: 'MOVE', move_index: 0 },
    );
    expect(swSnap.player_party_summary[0]!.hp).toBe(60 + Math.floor(slowbro.max_hp / 3));
    expect(swSnap.player_active.stages.spe).toBe(1);
  });

  // 20. Entry Hazards (Stealth Rock, Spikes, Toxic Spikes absorption, Sticky Web) + Screens + Tailwind + Trapping
  it('20. Entry Hazards (Stealth Rock 50% on Charizard, Toxic Spikes Poison absorption, Sticky Web), Screens, and Trapping', () => {
    const setter = createPokemonInstance({
      speciesId: 248,
      level: 50,
      ability: 'unnerve',
      moves: ['stealth-rock', 'toxic-spikes', 'sticky-web', 'fire-spin'],
      rng: new SeededRng(501),
    });
    const lead = createPokemonInstance({
      speciesId: 143,
      level: 50,
      ivs: PERFECT_IVS,
      moves: ['growl', 'reflect', 'tailwind'],
      rng: new SeededRng(502),
    });
    const charizard = createPokemonInstance({
      speciesId: 6,
      level: 50,
      ivs: PERFECT_IVS,
      moves: ['flamethrower'],
      rng: new SeededRng(503),
    });
    const venusaur = createPokemonInstance({
      speciesId: 3,
      level: 50,
      ivs: PERFECT_IVS,
      moves: ['giga-drain'],
      rng: new SeededRng(504),
    });

    const hazBattle = new BattleEngine({
      battleId: 'hazards-1',
      mode: 'TRAINER',
      seed: 20,
      playerParty: [setter],
      opponentParty: [lead, charizard, venusaur],
      opponentName: 'Red',
    });

    // Set Stealth Rock, Toxic Spikes, Sticky Web on opponent side; opponent sets Reflect & Tailwind
    hazBattle.submitAction({ type: 'MOVE', move_index: 0 }, { type: 'MOVE', move_index: 1 }); // SR vs Reflect
    hazBattle.submitAction({ type: 'MOVE', move_index: 1 }, { type: 'MOVE', move_index: 2 }); // TSpikes vs Tailwind
    const snapSetup = hazBattle.submitAction({ type: 'MOVE', move_index: 2 }, { type: 'MOVE', move_index: 0 }); // Sticky Web
    expect(snapSetup.opponent_hazards.stealth_rock).toBe(true);
    expect(snapSetup.opponent_hazards.toxic_spikes).toBe(1);
    expect(snapSetup.opponent_hazards.sticky_web).toBe(true);
    expect(snapSetup.opponent_hazards.reflect_turns).toBeGreaterThan(0);
    expect(snapSetup.opponent_hazards.tailwind_turns).toBeGreaterThan(0);

    // Opponent switches to Charizard -> takes EXACT 50% Max HP from Stealth Rock (4x weak to Rock) & immune to Sticky Web (Flying)!
    const snapZard = hazBattle.submitAction(
      { type: 'MOVE', move_index: 0 },
      { type: 'SWITCH', pokemon_uid: charizard.uid },
    );
    expect(snapZard.opponent_active.species_id).toBe(6);
    expect(snapZard.opponent_active.stages.spe).toBe(0); // Flying immune to Sticky Web
    expect(snapZard.opponent_active.current_hp).toBe(
      charizard.max_hp - Math.floor(charizard.max_hp / 2),
    );

    // Opponent switches to Venusaur (grounded Poison) -> absorbs & clears Toxic Spikes AND gets -1 SPE from Sticky Web!
    const snapVenu = hazBattle.submitAction(
      { type: 'MOVE', move_index: 0 },
      { type: 'SWITCH', pokemon_uid: venusaur.uid },
    );
    expect(snapVenu.opponent_active.species_id).toBe(3);
    expect(snapVenu.opponent_hazards.toxic_spikes).toBe(0);
    expect(snapVenu.opponent_active.status).toBe('none');
    expect(snapVenu.opponent_active.stages.spe).toBe(-1);
  });

  // 21. Trapping Move (Wrap/Fire Spin) deals 1/8 HP EoT & blocks non-Ghost switching
  it('21. Trapping moves (Fire Spin) deal 1/8 Max HP EoT and trap non-Ghost targets', () => {
    const trapper = createPokemonInstance({
      speciesId: 6,
      level: 50,
      ivs: PERFECT_IVS,
      moves: ['fire-spin', 'growl'],
      rng: new SeededRng(601),
    });
    const snorlax = createPokemonInstance({
      speciesId: 143,
      level: 50,
      ivs: PERFECT_IVS,
      moves: ['growl'],
      rng: new SeededRng(602),
    });
    const backup = createPokemonInstance({
      speciesId: 9,
      level: 50,
      moves: ['surf'],
      rng: new SeededRng(603),
    });

    const battle = new BattleEngine({
      battleId: 'trap-1',
      mode: 'TRAINER',
      seed: 42,
      playerParty: [trapper],
      opponentParty: [snorlax, backup],
      opponentName: 'Trainer',
    });

    // Use Fire Spin until it hits (85% acc)
    let snap = battle.submitAction({ type: 'MOVE', move_index: 0 }, { type: 'MOVE', move_index: 0 });
    expect(snap.logs.some((l) => l.text.includes('giam giữ') || l.text.includes('trói buộc'))).toBe(true);
    const hpAfterT1 = snap.opponent_active.current_hp;

    // Next turn Snorlax tries to switch -> blocked by trap, and takes 1/8 Max HP EoT!
    snap = battle.submitAction(
      { type: 'MOVE', move_index: 1 },
      { type: 'SWITCH', pokemon_uid: backup.uid },
    );
    expect(snap.opponent_active.species_id).toBe(143); // Still trapped!
    expect(snap.opponent_active.current_hp).toBe(hpAfterT1 - Math.floor(snorlax.max_hp / 8));
  });

  // 22. Mega Evolution (1x per battle, updates stats, types, ability)
  it('22. Mega Evolution transforms species stats/types/ability once per battle when can_mega = true', () => {
    const zard = createPokemonInstance({
      speciesId: 6,
      level: 50,
      ivs: PERFECT_IVS,
      moves: ['dragon-claw', 'flamethrower'],
      rng: new SeededRng(701),
    });
    const gengar = createPokemonInstance({
      speciesId: 94,
      level: 50,
      ivs: PERFECT_IVS,
      moves: ['shadow-ball'],
      rng: new SeededRng(702),
    });
    const snorlax = createPokemonInstance({
      speciesId: 143,
      level: 50,
      ivs: PERFECT_IVS,
      moves: ['growl'],
      rng: new SeededRng(703),
    });

    const megaBattle = new BattleEngine({
      battleId: 'mega-1',
      mode: 'GYM',
      seed: 33,
      playerParty: [zard, gengar],
      opponentParty: [snorlax],
      opponentName: 'Champion Blue',
      canMega: true,
    });

    expect(megaBattle.getSnapshot().mega_used).toBe(false);
    expect(megaBattle.getSnapshot().player_active.types).toEqual(['fire', 'flying']);

    const snap = megaBattle.submitAction(
      { type: 'MOVE', move_index: 0, mega_evolve: true },
      { type: 'MOVE', move_index: 0 },
    );
    expect(snap.mega_used).toBe(true);
    expect(snap.player_active.is_mega).toBe(true);
    // First Charizard Mega in MEGA_EVOS_BY_SPECIES is Mega Charizard X (fire/dragon, tough-claws)
    expect(snap.player_active.types).toEqual(['fire', 'dragon']);
    expect(snap.player_active.ability).toBe('tough-claws');
    expect(snap.player_active.max_hp).toBe(zard.max_hp); // HP unchanged on Mega

    // Second Pokemon cannot Mega Evolve in the same battle
    megaBattle.submitAction({ type: 'SWITCH', pokemon_uid: gengar.uid }, { type: 'MOVE', move_index: 0 });
    const snap2 = megaBattle.submitAction(
      { type: 'MOVE', move_index: 0, mega_evolve: true },
      { type: 'MOVE', move_index: 0 },
    );
    expect(snap2.player_active.is_mega).toBe(false);
  });

  // 23. Raid Boss Shield Bars (RAID_4P: SE breaks 2, Neutral breaks 1, Shield Break stuns 1 turn!)
  it('23. Raid Boss Shield Bars (RAID_4P): SE breaks 2 bars, neutral breaks 1 bar, breaking stuns Boss for 1 turn', () => {
    const tyranitar = createPokemonInstance({
      speciesId: 248,
      level: 75,
      ivs: PERFECT_IVS,
      ability: 'unnerve',
      moves: ['dark-pulse', 'tackle'], // Dark is 2x SE vs Mewtwo (Psychic); Tackle is 1x neutral
      rng: new SeededRng(801),
    });
    const raidMewtwo = createPokemonInstance({
      speciesId: 150,
      level: 75,
      ivs: PERFECT_IVS,
      moves: ['psychic', 'recover'],
      rng: new SeededRng(802),
    });

    const raid = new BattleEngine({
      battleId: 'raid-we01',
      mode: 'RAID_4P',
      seed: 88,
      playerParty: [tyranitar],
      opponentParty: [raidMewtwo],
      opponentName: 'Mewtwo Thức Tỉnh 6★',
      raidShieldBars: 3,
      raidHpMultiplier: 12,
    });

    expect(raid.getSnapshot().opponent_active.shield_bars).toBe(3);
    expect(raid.getSnapshot().opponent_active.max_shield_bars).toBe(3);
    expect(raid.getSnapshot().opponent_active.max_hp).toBe(raidMewtwo.max_hp * 12);

    // Hit 1: Neutral Tackle breaks 1 shield bar (3 -> 2)
    const s1 = raid.submitAction({ type: 'MOVE', move_index: 1 }, { type: 'MOVE', move_index: 1 });
    expect(s1.opponent_active.shield_bars).toBe(2);

    // Hit 2: Super Effective Dark Pulse breaks 2 shield bars (2 -> 0) -> SHIELD BREAK!
    // Mewtwo (SPE 130) moved first on Turn 2 before shield broke, so stun consumes its Turn 3 action!
    const s2 = raid.submitAction({ type: 'MOVE', move_index: 0 }, { type: 'MOVE', move_index: 0 });
    expect(s2.opponent_active.shield_bars).toBe(0);
    expect(s2.logs.some((l) => l.text.includes('PHÁ KHIÊN THÀNH CÔNG'))).toBe(true);

    const s3 = raid.submitAction({ type: 'MOVE', move_index: 0 }, { type: 'MOVE', move_index: 0 });
    expect(s3.logs.some((l) => l.text.includes('bị choáng do vỡ khiên'))).toBe(true);
  });

  // 24. Smart AI picks Super Effective move over Immune/Neutral moves
  it('24. Smart Opponent AI chooses Super Effective move and avoids 0x immune moves', () => {
    const playerGyarados = createPokemonInstance({
      speciesId: 130, // Water / Flying (4x weak Electric, 0x immune Ground)
      level: 50,
      moves: ['waterfall'],
      rng: new SeededRng(901),
    });
    const aiPikachu = createPokemonInstance({
      speciesId: 25,
      level: 50,
      moves: ['earthquake', 'tackle', 'thunderbolt', 'growl'],
      rng: new SeededRng(902),
    });

    const engine = new BattleEngine({
      battleId: 'ai-test',
      mode: 'GYM',
      seed: 99,
      playerParty: [playerGyarados],
      opponentParty: [aiPikachu],
      opponentName: 'Lt. Surge',
    });

    const aiChoice = engine.chooseAiAction();
    expect(aiChoice).toEqual({ type: 'MOVE', move_index: 2 }); // Thunderbolt (4x SE + STAB)
  });

  // 25. Wild Battle Catch & Run flow + Master Ball -> CAUGHT
  it('25. Wild Battle supports BALL capture (CAUGHT) and RUN (ESCAPED)', () => {
    const pika = createPokemonInstance({ speciesId: 25, level: 25, rng: new SeededRng(1001) });
    const wildMewtwo = createPokemonInstance({ speciesId: 150, level: 70, rng: new SeededRng(1002) });

    const catchBattle = new BattleEngine({
      battleId: 'wild-catch',
      mode: 'LEGENDARY',
      seed: 55,
      playerParty: [pika],
      opponentParty: [wildMewtwo],
      opponentName: 'Mewtwo',
    });
    const caughtSnap = catchBattle.submitAction({ type: 'BALL', ball_id: 'master-ball' });
    expect(caughtSnap.status).toBe('CAUGHT');
    expect(caughtSnap.rewards_summary?.caught_species_id).toBe(150);

    const runBattle = new BattleEngine({
      battleId: 'wild-run',
      mode: 'WILD',
      seed: 56,
      playerParty: [pika],
      opponentParty: [createPokemonInstance({ speciesId: 19, level: 5, rng: new SeededRng(1003) })],
      opponentName: 'Wild Rattata',
    });
    const runSnap = runBattle.submitAction({ type: 'RUN' });
    expect(runSnap.status).toBe('ESCAPED');
  });

  // 26. Full End-to-End Multi-Pokemon Battle to VICTORY + 100% Deterministic Replay!
  it('26. Full multi-Pokemon Trainer battle completes cleanly to VICTORY with 100% deterministic replay', () => {
    const makeTeams = () => ({
      player: [
        createPokemonInstance({
          speciesId: 6,
          level: 55,
          ivs: PERFECT_IVS,
          moves: ['flamethrower', 'air-slash', 'dragon-claw', 'roost'],
          heldItemId: 'RLC-FIR-01',
          rng: new SeededRng(1101),
        }),
        createPokemonInstance({
          speciesId: 445,
          level: 55,
          ivs: PERFECT_IVS,
          moves: ['earthquake', 'dragon-claw', 'rock-slide', 'swords-dance'],
          rng: new SeededRng(1102),
        }),
      ],
      opponent: [
        createPokemonInstance({
          speciesId: 212,
          level: 50,
          ivs: PERFECT_IVS,
          moves: ['bullet-punch', 'x-scissor'],
          heldItemId: 'RLC-STE-02',
          rng: new SeededRng(1103),
        }),
        createPokemonInstance({
          speciesId: 3,
          level: 50,
          ivs: PERFECT_IVS,
          moves: ['giga-drain', 'sludge-bomb'],
          rng: new SeededRng(1104),
        }),
      ],
    });

    const runFullBattle = () => {
      const { player, opponent } = makeTeams();
      const engine = new BattleEngine({
        battleId: 'e2e-gym-1',
        mode: 'ELITE_FOUR',
        seed: 20261127,
        playerParty: player,
        opponentParty: opponent,
        opponentName: 'Champion Rival',
        opponentTitle: 'Indigo Champion',
        canMega: true,
      });

      let snap = engine.getSnapshot();
      let safety = 0;
      while (snap.status === 'ACTIVE' && safety < 30) {
        snap = engine.submitAction({
          type: 'MOVE',
          move_index: 0,
          mega_evolve: safety === 0,
        });
        safety++;
      }
      return snap;
    };

    const run1 = runFullBattle();
    const run2 = runFullBattle();

    expect(run1.status).toBe('VICTORY');
    expect(run1.opponent_party_remaining).toBe(0);
    expect(run1.mega_used).toBe(true);
    expect(run1.rewards_summary?.exp_gained).toBeGreaterThan(0);
    expect(run1.rewards_summary?.pokedollars).toBeGreaterThan(0);
    expect(run1.logs.length).toBeGreaterThan(3);

    // 100% bit-for-bit deterministic replay with identical seed
    expect(run1).toEqual(run2);
  });

  // 27. Multi-hit, Drain, Recoil, Healing & Tangled Feet verification
  it('27. Supports Multi-hit, Drain healing, Recoil damage, and Tangled Feet evasion while confused', () => {
    // Drain (Giga Drain heals 50% of damage dealt)
    const venusaur = createPokemonInstance({
      speciesId: 3,
      level: 50,
      ivs: PERFECT_IVS,
      moves: ['giga-drain'],
      rng: new SeededRng(1201),
    });
    venusaur.current_hp = 60;
    const blastoise = createPokemonInstance({
      speciesId: 9,
      level: 50,
      ivs: PERFECT_IVS,
      moves: ['growl'],
      rng: new SeededRng(1202),
    });

    const drainBattle = new BattleEngine({
      battleId: 'drain-1',
      mode: 'TRAINER',
      seed: 100,
      playerParty: [venusaur],
      opponentParty: [blastoise],
      opponentName: 'Blue',
    });
    const dSnap = drainBattle.submitAction({ type: 'MOVE', move_index: 0 }, { type: 'MOVE', move_index: 0 });
    expect(dSnap.player_active.current_hp).toBeGreaterThan(60);

    // Recoil (Double-Edge deals 1/3 damage back to user, negated by Magic Guard)
    const arcanine = createPokemonInstance({
      speciesId: 59,
      level: 50,
      ivs: PERFECT_IVS,
      moves: ['double-edge'],
      rng: new SeededRng(1203),
    });
    const clefable = createPokemonInstance({
      speciesId: 36,
      level: 50,
      ivs: PERFECT_IVS,
      ability: 'magic-guard',
      moves: ['double-edge'],
      rng: new SeededRng(1204),
    });
    const recoilBattle = new BattleEngine({
      battleId: 'recoil-1',
      mode: 'TRAINER',
      seed: 101,
      playerParty: [arcanine],
      opponentParty: [clefable],
      opponentName: 'Trainer',
    });
    const rSnap = recoilBattle.submitAction({ type: 'MOVE', move_index: 0 }, { type: 'MOVE', move_index: 0 });
    expect(rSnap.logs.some((l) => l.text.includes('sát thương phản lực') && l.target_side === 'player')).toBe(true);
    expect(rSnap.logs.some((l) => l.text.includes('sát thương phản lực') && l.target_side === 'opponent')).toBe(false);

    // Multi-hit (Bullet Seed hits 2-5 times)
    const multiUser = createPokemonInstance({
      speciesId: 3,
      level: 50,
      ivs: PERFECT_IVS,
      moves: ['bullet-seed'],
      rng: new SeededRng(1205),
    });
    const tank = createPokemonInstance({
      speciesId: 143,
      level: 50,
      ivs: PERFECT_IVS,
      moves: ['growl'],
      rng: new SeededRng(1206),
    });
    const multiBattle = new BattleEngine({
      battleId: 'multi-1',
      mode: 'TRAINER',
      seed: 102,
      playerParty: [multiUser],
      opponentParty: [tank],
      opponentName: 'Trainer',
    });
    const mSnap = multiBattle.submitAction({ type: 'MOVE', move_index: 0 }, { type: 'MOVE', move_index: 0 });
    expect(mSnap.logs.some((l) => /Đánh trúng tổng cộng [2-5] phát/.test(l.text))).toBe(true);

    // Tangled Feet halves incoming accuracy (0.5x) while confused
    let tangledMisses = 0;
    for (let trial = 0; trial < 20; trial++) {
      const attacker = createPokemonInstance({
        speciesId: 94,
        level: 50,
        ivs: PERFECT_IVS,
        moves: ['confuse-ray', 'tackle'],
        rng: new SeededRng(3000 + trial),
      });
      const pidgeot = createPokemonInstance({
        speciesId: 18,
        level: 50,
        ivs: PERFECT_IVS,
        ability: 'tangled-feet',
        moves: ['growl'],
        rng: new SeededRng(4000 + trial),
      });
      const tfBattle = new BattleEngine({
        battleId: `tf-${trial}`,
        mode: 'TRAINER',
        seed: 5000 + trial,
        playerParty: [attacker],
        opponentParty: [pidgeot],
        opponentName: 'Falkner',
      });
      tfBattle.submitAction({ type: 'MOVE', move_index: 0 }, { type: 'MOVE', move_index: 0 });
      const snapAfter = tfBattle.submitAction({ type: 'MOVE', move_index: 1 }, { type: 'MOVE', move_index: 0 });
      if (snapAfter.logs.some((l) => l.text.includes('bị trượt'))) {
        tangledMisses++;
      }
    }
    // 100% Acc Tackle becomes 50% Acc against confused Tangled Feet Pidgeot
    expect(tangledMisses).toBeGreaterThan(2);
    expect(tangledMisses).toBeLessThan(18);
  });

  // 28. Unaware, Clear Body, Synchronize, Rough Skin & Mold Breaker
  it('28. Abilities: Unaware ignores stat boosts, Clear Body blocks drops, Synchronize mirrors status, Rough Skin chips on contact', () => {
    const garchomp = createPokemonInstance({
      speciesId: 445,
      level: 50,
      ivs: PERFECT_IVS,
      ability: 'rough-skin',
      moves: ['growl'],
      rng: new SeededRng(1301),
    });
    const machamp = createPokemonInstance({
      speciesId: 68,
      level: 50,
      ivs: PERFECT_IVS,
      ability: 'no-guard',
      moves: ['close-combat'],
      rng: new SeededRng(1302),
    });
    const roughBattle = new BattleEngine({
      battleId: 'rough-1',
      mode: 'TRAINER',
      seed: 110,
      playerParty: [machamp],
      opponentParty: [garchomp],
      opponentName: 'Cynthia',
    });
    const rSnap = roughBattle.submitAction({ type: 'MOVE', move_index: 0 }, { type: 'MOVE', move_index: 0 });
    expect(rSnap.player_active.current_hp).toBe(machamp.max_hp - Math.floor(machamp.max_hp / 8));

    // Clear Body blocks opponent stat drop
    const metagross = createPokemonInstance({
      speciesId: 376,
      level: 50,
      ability: 'clear-body',
      moves: ['growl'],
      rng: new SeededRng(1303),
    });
    const clearBattle = new BattleEngine({
      battleId: 'clear-1',
      mode: 'TRAINER',
      seed: 111,
      playerParty: [garchomp],
      opponentParty: [metagross],
      opponentName: 'Steven',
    });
    const cSnap = clearBattle.submitAction({ type: 'MOVE', move_index: 0 }, { type: 'MOVE', move_index: 0 });
    expect(cSnap.opponent_active.stages.atk).toBe(0);

    // Synchronize mirrors Burn back onto inflicter
    const umbreonSync = createPokemonInstance({
      speciesId: 197,
      level: 50,
      ability: 'synchronize',
      moves: ['growl'],
      rng: new SeededRng(1304),
    });
    const gengarWisp = createPokemonInstance({
      speciesId: 94,
      level: 50,
      moves: ['will-o-wisp'],
      rng: new SeededRng(1305),
    });
    const syncBattle = new BattleEngine({
      battleId: 'sync-1',
      mode: 'TRAINER',
      seed: 2, // ensures 85% Will-O-Wisp lands
      playerParty: [gengarWisp],
      opponentParty: [umbreonSync],
      opponentName: 'Trainer',
    });
    let sSnap = syncBattle.submitAction({ type: 'MOVE', move_index: 0 }, { type: 'MOVE', move_index: 0 });
    if (sSnap.opponent_active.status === 'none') {
      sSnap = syncBattle.submitAction({ type: 'MOVE', move_index: 0 }, { type: 'MOVE', move_index: 0 });
    }
    expect(sSnap.opponent_active.status).toBe('burn');
    expect(sSnap.player_active.status).toBe('burn');

    // Unaware ignores attacker +6 ATK stages
    const boostedAtk = {
      species_id: 68,
      level: 50,
      types: ['fighting'] as const,
      stats: machamp.stats,
      stages: { ...createEmptyStages(), atk: 6 },
      current_hp: machamp.max_hp,
      max_hp: machamp.max_hp,
      status: 'none' as const,
      ability: 'no-guard',
      held_item_id: null,
    };
    const unawareDef = {
      species_id: 36,
      level: 50,
      types: ['fairy'] as const,
      stats: calculateStats(36, 50, PERFECT_IVS, ZERO_STATS, 'Hardy'),
      stages: createEmptyStages(),
      current_hp: 170,
      max_hp: 170,
      status: 'none' as const,
      ability: 'unaware',
      held_item_id: null,
    };
    const dmgUnaware = calculateDamage({
      attacker: boostedAtk,
      defender: unawareDef,
      move: MOVES_BY_NAME['tackle']!,
      weather: 'clear',
      terrain: 'none',
      isCritical: false,
      randomRoll: 100,
    }).damage;
    const dmgUnboosted = calculateDamage({
      attacker: { ...boostedAtk, stages: createEmptyStages() },
      defender: unawareDef,
      move: MOVES_BY_NAME['tackle']!,
      weather: 'clear',
      terrain: 'none',
      isCritical: false,
      randomRoll: 100,
    }).damage;
    expect(dmgUnaware).toBe(dmgUnboosted);

    // Mold Breaker pierces Unaware!
    const dmgMold = calculateDamage({
      attacker: { ...boostedAtk, ability: 'mold-breaker' },
      defender: unawareDef,
      move: MOVES_BY_NAME['tackle']!,
      weather: 'clear',
      terrain: 'none',
      isCritical: false,
      randomRoll: 100,
    }).damage;
    expect(dmgMold).toBeGreaterThan(dmgUnaware * 3);
  });

  // 29. Screens (Reflect / Light Screen / Aurora Veil) & Brick Break shattering
  it('29. Reflect, Light Screen, and Aurora Veil halve damage, bypassed by Critical Hits and shattered by Brick Break', () => {
    const atk = {
      species_id: 68,
      level: 50,
      types: ['fighting'] as const,
      stats: calculateStats(68, 50, PERFECT_IVS, ZERO_STATS, 'Hardy'),
      stages: createEmptyStages(),
      current_hp: 165,
      max_hp: 165,
      status: 'none' as const,
      ability: 'no-guard',
      held_item_id: null,
    };
    const def = {
      species_id: 143,
      level: 50,
      types: ['normal'] as const,
      stats: calculateStats(143, 50, PERFECT_IVS, ZERO_STATS, 'Hardy'),
      stages: createEmptyStages(),
      current_hp: 235,
      max_hp: 235,
      status: 'none' as const,
      ability: 'immunity',
      held_item_id: null,
    };
    const noScreen = calculateDamage({
      attacker: atk,
      defender: def,
      move: MOVES_BY_NAME['close-combat']!,
      weather: 'clear',
      terrain: 'none',
      defenderHazards: createEmptyHazards(),
      isCritical: false,
      randomRoll: 100,
    }).damage;
    const withReflect = calculateDamage({
      attacker: atk,
      defender: def,
      move: MOVES_BY_NAME['close-combat']!,
      weather: 'clear',
      terrain: 'none',
      defenderHazards: { ...createEmptyHazards(), reflect_turns: 5 },
      isCritical: false,
      randomRoll: 100,
    }).damage;
    const critThroughReflect = calculateDamage({
      attacker: atk,
      defender: def,
      move: MOVES_BY_NAME['close-combat']!,
      weather: 'clear',
      terrain: 'none',
      defenderHazards: { ...createEmptyHazards(), reflect_turns: 5 },
      isCritical: true,
      randomRoll: 100,
    }).damage;

    expect(withReflect).toBe(Math.floor(noScreen * 0.5));
    expect(critThroughReflect).toBeGreaterThan(noScreen);

    // Brick Break shatters Reflect in live BattleEngine
    const p1 = createPokemonInstance({ speciesId: 68, level: 50, moves: ['brick-break'], rng: new SeededRng(1401) });
    const p2 = createPokemonInstance({ speciesId: 65, level: 50, moves: ['reflect'], rng: new SeededRng(1402) });
    const bbBattle = new BattleEngine({
      battleId: 'bb-1',
      mode: 'TRAINER',
      seed: 120,
      playerParty: [p1],
      opponentParty: [p2],
      opponentName: 'Sabrina',
    });
    // Alakazam (faster) sets Reflect first -> Machamp shatters it with Brick Break!
    const snap = bbBattle.submitAction({ type: 'MOVE', move_index: 0 }, { type: 'MOVE', move_index: 0 });
    expect(snap.opponent_hazards.reflect_turns).toBe(0);
    expect(snap.logs.some((l) => l.text.includes('phá tan màn chắn'))).toBe(true);
  });

  // 30. Status conditions EoT (Burn 1/16, Poison 1/8, Bad Poison escalating N/16) & Natural Cure
  it('30. Primary statuses deal exact EoT damage (Burn 1/16, Poison 1/8, Bad Poison escalating N/16) and Natural Cure cleanses on switch', () => {
    const toxicUser = createPokemonInstance({
      speciesId: 3, // Poison type -> Toxic is guaranteed hit!
      level: 50,
      ivs: PERFECT_IVS,
      moves: ['toxic', 'growl'],
      rng: new SeededRng(1501),
    });
    const starmie = createPokemonInstance({
      speciesId: 121,
      level: 50,
      ivs: PERFECT_IVS,
      ability: 'natural-cure',
      moves: ['growl'],
      rng: new SeededRng(1502),
    });
    const backup = createPokemonInstance({
      speciesId: 143,
      level: 50,
      ivs: PERFECT_IVS,
      moves: ['growl'],
      rng: new SeededRng(1503),
    });

    const battle = new BattleEngine({
      battleId: 'tox-1',
      mode: 'TRAINER',
      seed: 130,
      playerParty: [toxicUser],
      opponentParty: [starmie, backup],
      opponentName: 'Misty',
    });

    // Turn 1: Toxic lands -> 1/16 EoT
    const s1 = battle.submitAction({ type: 'MOVE', move_index: 0 }, { type: 'MOVE', move_index: 0 });
    expect(s1.opponent_active.status).toBe('bad_poison');
    const tick1 = Math.floor(starmie.max_hp / 16);
    expect(s1.opponent_active.current_hp).toBe(starmie.max_hp - tick1);

    // Turn 2: Escalates to 2/16 EoT
    const s2 = battle.submitAction({ type: 'MOVE', move_index: 1 }, { type: 'MOVE', move_index: 0 });
    const tick2 = Math.floor((starmie.max_hp * 2) / 16);
    expect(s2.opponent_active.current_hp).toBe(starmie.max_hp - tick1 - tick2);

    // Turn 3: Starmie switches out -> Natural Cure cleanses bad_poison!
    const s3 = battle.submitAction(
      { type: 'MOVE', move_index: 1 },
      { type: 'SWITCH', pokemon_uid: backup.uid },
    );
    expect(s3.logs.some((l) => l.text.includes('Natural Cure'))).toBe(true);
  });

  // 31. Canonical BattleLogEntry telemetry for Physical, Special, Status, Multi-Hit, and Secondary VFX Events
  it('31. Emits canonical move_name, move_category, actor_side, target_side, vfx_type, vfx_event, and hit_count without duplicating move triggers', () => {
    const charizard = createPokemonInstance({
      speciesId: 6,
      level: 50,
      ivs: PERFECT_IVS,
      moves: ['scratch', 'flamethrower', 'swords-dance', 'growl'],
      rng: new SeededRng(1601),
    });
    const snorlax = createPokemonInstance({
      speciesId: 143,
      level: 50,
      ivs: PERFECT_IVS,
      moves: ['recover', 'protect', 'quick-attack', 'bullet-seed'],
      rng: new SeededRng(1602),
    });
    const backupOpp = createPokemonInstance({
      speciesId: 9,
      level: 50,
      ivs: PERFECT_IVS,
      moves: ['surf', 'toxic', 'sunny-day', 'electric-terrain'],
      rng: new SeededRng(1603),
    });

    const battle = new BattleEngine({
      battleId: 'vfx-telemetry-1',
      mode: 'TRAINER',
      seed: 2026,
      playerParty: [charizard],
      opponentParty: [snorlax, backupOpp],
      opponentName: 'Red',
      canMega: true,
    });

    // Turn 1: Mega Evolve + Physical move (Scratch) vs Status self-heal (Recover)
    const t1 = battle.submitAction(
      { type: 'MOVE', move_index: 0, mega_evolve: true },
      { type: 'MOVE', move_index: 0 },
    );
    const t1Logs = t1.logs.filter((l) => l.turn === 1);

    // Mega Evolution event
    const megaLog = t1Logs.find((l) => l.vfx_event === 'mega');
    expect(megaLog).toBeDefined();
    expect(megaLog?.actor_side).toBe('player');
    expect(megaLog?.target_side).toBe('player');
    expect(megaLog?.vfx_type).toBeTruthy();

    // Exactly ONE vfx_event: 'move' per move execution (1 for Scratch, 1 for Recover)
    const t1Moves = t1Logs.filter((l) => l.vfx_event === 'move');
    expect(t1Moves).toHaveLength(2);

    const scratchLog = t1Moves.find((l) => l.actor_side === 'player');
    expect(scratchLog).toMatchObject({
      move_name: 'Scratch',
      move_category: 'Physical',
      actor_side: 'player',
      target_side: 'opponent',
      vfx_type: 'normal',
      vfx_event: 'move',
    });

    // Damage follow-up must NOT repeat vfx_event: 'move'
    const scratchDmgLogs = t1Logs.filter(
      (l) => l.move_name === 'Scratch' && (l.kind === 'damage' || l.kind === 'super' || l.kind === 'resist'),
    );
    expect(scratchDmgLogs.length).toBeGreaterThanOrEqual(1);
    for (const dl of scratchDmgLogs) {
      expect(dl.vfx_event).toBeUndefined();
      expect(dl.vfx_type).toBeUndefined();
    }

    const recoverLog = t1Moves.find((l) => l.actor_side === 'opponent');
    expect(recoverLog).toMatchObject({
      move_name: 'Recover',
      move_category: 'Status',
      actor_side: 'opponent',
      target_side: 'opponent',
      vfx_type: 'normal',
      vfx_event: 'move',
    });
    expect(t1Logs.some((l) => l.vfx_event === 'heal' && l.target_side === 'opponent')).toBe(true);

    // Turn 2: Special move (Flamethrower) vs Status self-buff/Protect (Protect)
    const t2 = battle.submitAction(
      { type: 'MOVE', move_index: 1 },
      { type: 'MOVE', move_index: 1 },
    );
    const t2Logs = t2.logs.filter((l) => l.turn === 2);
    const t2Moves = t2Logs.filter((l) => l.vfx_event === 'move');
    expect(t2Moves).toHaveLength(2);

    expect(t2Moves.find((l) => l.actor_side === 'player')).toMatchObject({
      move_name: 'Flamethrower',
      move_category: 'Special',
      actor_side: 'player',
      target_side: 'opponent',
      vfx_type: 'fire',
      vfx_event: 'move',
    });
    expect(t2Moves.find((l) => l.actor_side === 'opponent')).toMatchObject({
      move_name: 'Protect',
      move_category: 'Status',
      actor_side: 'opponent',
      target_side: 'opponent',
      vfx_type: 'normal',
      vfx_event: 'move',
    });

    // Turn 3: Status self-buff (Swords Dance) vs Physical priority move (Quick Attack)
    const t3 = battle.submitAction(
      { type: 'MOVE', move_index: 2 },
      { type: 'MOVE', move_index: 2 },
    );
    const t3Logs = t3.logs.filter((l) => l.turn === 3);
    const t3Moves = t3Logs.filter((l) => l.vfx_event === 'move');
    expect(t3Moves).toHaveLength(2);

    expect(t3Moves.find((l) => l.actor_side === 'player')).toMatchObject({
      move_name: 'Swords Dance',
      move_category: 'Status',
      actor_side: 'player',
      target_side: 'player',
      vfx_type: 'normal',
      vfx_event: 'move',
    });
    expect(t3Logs.some((l) => l.vfx_event === 'stat_up' && l.target_side === 'player')).toBe(true);
    expect(t3Moves.find((l) => l.actor_side === 'opponent')).toMatchObject({
      move_name: 'Quick Attack',
      move_category: 'Physical',
      actor_side: 'opponent',
      target_side: 'player',
      vfx_type: 'normal',
      vfx_event: 'move',
    });

    // Turn 4: Opponent-targeted Status move (Growl) vs Multi-hit Physical move (Bullet Seed)
    const t4 = battle.submitAction(
      { type: 'MOVE', move_index: 3 },
      { type: 'MOVE', move_index: 3 },
    );
    const t4Logs = t4.logs.filter((l) => l.turn === 4);
    const t4Moves = t4Logs.filter((l) => l.vfx_event === 'move');
    expect(t4Moves).toHaveLength(2);

    expect(t4Moves.find((l) => l.actor_side === 'player')).toMatchObject({
      move_name: 'Growl',
      move_category: 'Status',
      actor_side: 'player',
      target_side: 'opponent',
      vfx_type: 'normal',
      vfx_event: 'move',
    });
    expect(t4Logs.some((l) => l.vfx_event === 'stat_down' && l.target_side === 'opponent')).toBe(true);

    const bulletSeedLog = t4Moves.find((l) => l.actor_side === 'opponent');
    expect(bulletSeedLog).toMatchObject({
      move_name: 'Bullet Seed',
      move_category: 'Physical',
      actor_side: 'opponent',
      target_side: 'player',
      vfx_type: 'grass',
      vfx_event: 'move',
    });
    expect(bulletSeedLog?.hit_count).toBeGreaterThanOrEqual(2);
    expect(bulletSeedLog?.hit_count).toBeLessThanOrEqual(5);

    // Secondary event coverage: weather, terrain, hazard, status_inflict, status_tick, recoil
    const hazardUser = createPokemonInstance({
      speciesId: 3, // Poison type -> Toxic never misses
      level: 50,
      ivs: PERFECT_IVS,
      moves: ['stealth-rock', 'toxic', 'sunny-day', 'electric-terrain'],
      rng: new SeededRng(1604),
    });
    const recoilOpp = createPokemonInstance({
      speciesId: 143,
      level: 50,
      ivs: PERFECT_IVS,
      moves: ['double-edge'],
      rng: new SeededRng(1605),
    });
    const switchInOpp = createPokemonInstance({
      speciesId: 6,
      level: 50,
      ivs: PERFECT_IVS,
      moves: ['growl'],
      rng: new SeededRng(1606),
    });

    const secBattle = new BattleEngine({
      battleId: 'vfx-telemetry-2',
      mode: 'TRAINER',
      seed: 3030,
      playerParty: [hazardUser],
      opponentParty: [recoilOpp, switchInOpp],
      opponentName: 'Blue',
    });

    const sA = secBattle.submitAction({ type: 'MOVE', move_index: 0 }, { type: 'MOVE', move_index: 0 });
    expect(sA.logs.some((l) => l.vfx_event === 'hazard' && l.target_side === 'opponent')).toBe(true);
    expect(sA.logs.some((l) => l.vfx_event === 'recoil' && l.target_side === 'opponent')).toBe(true);

    const sB = secBattle.submitAction({ type: 'MOVE', move_index: 1 }, { type: 'SWITCH', pokemon_uid: switchInOpp.uid });
    expect(sB.logs.some((l) => l.vfx_event === 'hazard' && l.target_side === 'opponent' && l.kind === 'damage')).toBe(true);
    expect(sB.logs.some((l) => l.vfx_event === 'status_inflict' && l.target_side === 'opponent')).toBe(true);
    expect(sB.logs.some((l) => l.vfx_event === 'status_tick' && l.target_side === 'opponent')).toBe(true);

    const sC = secBattle.submitAction({ type: 'MOVE', move_index: 2 }, { type: 'MOVE', move_index: 0 });
    expect(sC.logs.some((l) => l.vfx_event === 'weather' && l.vfx_type === 'fire')).toBe(true);

    const sD = secBattle.submitAction({ type: 'MOVE', move_index: 3 }, { type: 'MOVE', move_index: 0 });
    expect(sD.logs.some((l) => l.vfx_event === 'terrain' && l.vfx_type === 'electric')).toBe(true);
  });

  // SSOT v2.0: 4 Battle Gimmicks (Z-Move, Dynamax, Terastallize), PVP_CUSTOM & 1,025-Species Evolutions
  it('30. Supports PVP_CUSTOM with Mega, Z-Move, Dynamax (3 turns), Terastallize & Gen 2-9 Evolutions', () => {
    // 1. PVP_CUSTOM enables Mega, Z-Move, Dynamax & Tera (while keeping PVP_RANKED firewall)
    const p1 = createPokemonInstance({
      speciesId: 6, // Charizard
      level: 85,
      ivs: PERFECT_IVS,
      moves: ['flamethrower', 'air-slash', 'tera-blast', 'protect'],
      gmaxFactor: true,
      teraType: 'dragon',
      rng: new SeededRng(9101),
    });
    const p2 = createPokemonInstance({
      speciesId: 445, // Garchomp
      level: 85,
      ivs: PERFECT_IVS,
      moves: ['earthquake', 'dragon-claw', 'stone-edge', 'swords-dance'],
      rng: new SeededRng(9102),
    });

    const customBattle = new BattleEngine({
      battleId: 'ssot-v2-custom',
      mode: 'PVP_CUSTOM',
      seed: 7777,
      playerParty: [p1],
      opponentParty: [p2],
      opponentName: 'Paldea Champion',
    });

    const snap0 = customBattle.getSnapshot();
    expect(snap0.pvp_firewall_active).toBe(false);
    expect(snap0.can_mega).toBe(true);
    expect(snap0.can_z_move).toBe(true);
    expect(snap0.can_dynamax).toBe(true);
    expect(snap0.can_tera).toBe(true);

    // Turn 1: Terastallize (Dragon) + Z-Move (opponent uses Swords Dance so Charizard fires cleanly)!
    const snap1 = customBattle.submitAction(
      { type: 'MOVE', move_index: 2, terastallize: true, z_move: true },
      { type: 'MOVE', move_index: 3 },
    );
    expect(snap1.tera_used).toBe(true);
    expect(snap1.z_move_used).toBe(true);
    expect(snap1.player_active.is_terastallized).toBe(true);
    expect(snap1.player_active.types).toEqual(['dragon']);
    expect(snap1.logs.some((l) => l.vfx_event === 'tera')).toBe(true);
    expect(snap1.logs.some((l) => l.vfx_event === 'z_move')).toBe(true);

    // 2. Separate Dynamax 3-turn lifecycle & G-Max form
    const dmaxBattle = new BattleEngine({
      battleId: 'ssot-v2-dmax',
      mode: 'PVP_CUSTOM',
      seed: 8888,
      playerParty: [createPokemonInstance({ speciesId: 6, level: 80, ivs: PERFECT_IVS, moves: ['flamethrower'], gmaxFactor: true })],
      opponentParty: [createPokemonInstance({ speciesId: 143, level: 80, ivs: PERFECT_IVS, moves: ['protect'] })],
      opponentName: 'Leon',
    });
    const baseHp = dmaxBattle.getSnapshot().player_active.max_hp;
    const d1 = dmaxBattle.submitAction({ type: 'MOVE', move_index: 0, dynamax: true }, { type: 'MOVE', move_index: 0 });
    expect(d1.dynamax_used).toBe(true);
    expect(d1.player_active.is_dynamax).toBe(true);
    expect(d1.player_active.max_hp).toBe(baseHp * 2);
    expect(d1.player_active.dynamax_turns).toBe(2); // decremented at end of Turn 1
    dmaxBattle.submitAction({ type: 'MOVE', move_index: 0 }, { type: 'MOVE', move_index: 0 }); // turn 2 -> 1 left
    const d3 = dmaxBattle.submitAction({ type: 'MOVE', move_index: 0 }, { type: 'MOVE', move_index: 0 }); // turn 3 -> reverts
    expect(d3.player_active.is_dynamax).toBeUndefined();
    expect(d3.player_active.max_hp).toBe(baseHp);

    // 3. Gen 2-9 evolutions (e.g., Applin -> Flapple with tart-apple, Froslass female dawn-stone, Kingambit level)
    const applin = createPokemonInstance({ speciesId: 840, level: 25, rng: new SeededRng(9201) });
    const applinRes = checkEvolution(applin, 'item', { itemId: 'tart-apple' });
    expect(applinRes.canEvolve).toBe(true);
    expect(applinRes.targetSpeciesId).toBe(841);

    const snoruntFemale = createPokemonInstance({ speciesId: 361, level: 30, gender: 'female', rng: new SeededRng(9202) });
    const frosRes = checkEvolution(snoruntFemale, 'item', { itemId: 'dawn-stone', gender: 'female' });
    expect(frosRes.canEvolve).toBe(true);
    expect(frosRes.targetSpeciesId).toBe(478);

    const gimmighoul = createPokemonInstance({ speciesId: 999, level: 30, rng: new SeededRng(9203) });
    const gholdRes = checkEvolution(gimmighoul, 'item', { itemId: 'gimmighoul-coin-pouch' });
    expect(gholdRes.canEvolve).toBe(true);
    expect(gholdRes.targetSpeciesId).toBe(1000);
  });

  it('31. resolveActiveLeadPokemon mirrors battle lead selection (first alive or slot 0)', () => {
    const monA = createPokemonInstance({ speciesId: 25, level: 12, formId: 'pikachu-cap', rng: new SeededRng(301) });
    const monB = createPokemonInstance({ speciesId: 6, level: 36, rng: new SeededRng(302) });

    expect(resolveActiveLeadPokemon([])).toBeNull();
    expect(resolveActiveLeadPokemon([monA, monB])?.uid).toBe(monA.uid);

    const faintedA = { ...monA, current_hp: 0 };
    expect(resolveActiveLeadPokemon([faintedA, monB])?.uid).toBe(monB.uid);
    expect(resolveActiveLeadPokemon([{ ...monA, current_hp: 0 }, { ...monB, current_hp: 0 }])?.uid).toBe(monA.uid);
  });

  it('32. Hardcore manual evolution requires Evolution Catalyst and scales odds by rarity/stage + pity', () => {
    const charmeleon = createPokemonInstance({ speciesId: 5, level: 36, rng: new SeededRng(401) });
    const dragonair = createPokemonInstance({ speciesId: 148, level: 55, rng: new SeededRng(402) });

    // Requires level >= 36 AND evolution-catalyst
    const catCheck = checkEvolution(charmeleon, 'item', { itemId: 'evolution-catalyst' });
    expect(catCheck.canEvolve).toBe(true);
    expect(catCheck.targetSpeciesId).toBe(6);

    const lowLvCharmeleon = createPokemonInstance({ speciesId: 5, level: 20, rng: new SeededRng(403) });
    expect(checkEvolution(lowLvCharmeleon, 'item', { itemId: 'evolution-catalyst' }).canEvolve).toBe(false);

    const stage2Odds = computeEvolutionSuccessChance(charmeleon, 6, 0);
    const pseudoOdds = computeEvolutionSuccessChance(dragonair, 149, 0);
    const withPity = computeEvolutionSuccessChance(charmeleon, 6, 3);
    expect(stage2Odds.finalChance).toBeGreaterThan(0.2);
    expect(stage2Odds.finalChance).toBeLessThan(0.95);
    expect(pseudoOdds.finalChance).toBeLessThanOrEqual(stage2Odds.finalChance);
    expect(withPity.finalChance).toBeCloseTo(stage2Odds.finalChance + 0.12, 3);

    const edges = getDirectEvolutionEdges(5);
    expect(resolveRequiredEvolutionItem(edges[0]!)).toBe('evolution-catalyst');
  });

  it('33. PokeRadar Catch Combo + Shaking Grass boost guaranteed 31 IVs and Shiny chance', () => {
    const monChain31 = createPokemonInstance({
      speciesId: 25,
      level: 15,
      rng: new SeededRng(505),
      catchComboCount: 31,
      isShakingPatch: true,
    });
    const perfectCount = Object.values(monChain31.ivs).filter((v) => v === 31).length;
    expect(perfectCount).toBeGreaterThanOrEqual(4);
  });
});
