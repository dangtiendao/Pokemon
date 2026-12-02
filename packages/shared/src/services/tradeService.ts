import { POKEMON_BY_ID } from '@pokemon/game-data';
import { applyEvolution, checkEvolution, getWorldClock } from '../core';
import type {
  P2pTradeSessionView,
  PlayerProfile,
  PokemonInstance,
} from '../protocol';
import type { IGameDatabase } from './dbInterface';
import { badRequest, conflict, notFound } from './errors';
import { evaluateAchievements } from './retentionService';

const STARTER_FAMILY_IDS = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9]);

function addUnique<T>(arr: T[], value: T): void {
  if (!arr.includes(value)) arr.push(value);
}

interface InternalTradeSession {
  tradeId: string;
  zoneId: string;
  channel: number;
  leftId: string;
  rightId: string;
  accepted: boolean;
  leftOfferUid: string | null;
  rightOfferUid: string | null;
  leftLocked: boolean;
  rightLocked: boolean;
  leftConfirmed: boolean;
  rightConfirmed: boolean;
  status: 'OPEN' | 'LOCKED' | 'COMPLETED' | 'CANCELLED';
}

export class P2pTradeService {
  private readonly sessions = new Map<string, InternalTradeSession>();

  constructor(private readonly db: IGameDatabase) {}

  static validateTradeEligibility(profile: PlayerProfile): void {
    if (profile.badges.length < 1) {
      throw badRequest(
        `${profile.display_name} cần tối thiểu 1 Huy Hiệu Gym để mở khóa Giao dịch P2P!`,
      );
    }
  }

  static isPokemonTradeLocked(profile: PlayerProfile, mon: PokemonInstance): string | null {
    const sp = POKEMON_BY_ID[mon.species_id];
    if (sp?.is_mythical) {
      return `Pokémon Huyền Ảo (${sp.display_name}) được khóa không thể giao dịch P2P.`;
    }
    if (STARTER_FAMILY_IDS.has(mon.species_id) && mon.caught_zone === 'pallet_town') {
      return `Pokémon Khởi đầu (${sp?.display_name ?? mon.species_id}) được khóa bảo vệ tài khoản!`;
    }
    if (profile.daycare_uids.includes(mon.uid)) {
      return 'Pokémon đang gửi ở Nhà Trẻ Daycare, hãy rút ra trước khi giao dịch.';
    }
    const inParty = profile.party.some((p) => p.uid === mon.uid);
    if (inParty && profile.party.length <= 1) {
      return 'Không thể giao dịch Pokémon duy nhất còn lại trong đội hình!';
    }
    return null;
  }

  private findOwnedPokemon(
    profile: PlayerProfile,
    uid: string,
  ): { pokemon: PokemonInstance; container: 'party' | 'pc_box'; index: number } | null {
    const pIdx = profile.party.findIndex((p) => p.uid === uid);
    if (pIdx >= 0) return { pokemon: profile.party[pIdx]!, container: 'party', index: pIdx };
    const bIdx = profile.pc_box.findIndex((p) => p.uid === uid);
    if (bIdx >= 0) return { pokemon: profile.pc_box[bIdx]!, container: 'pc_box', index: bIdx };
    return null;
  }

  createInvite(fromProfile: PlayerProfile, toProfile: PlayerProfile): P2pTradeSessionView {
    if (fromProfile.id === toProfile.id) {
      throw badRequest('Không thể tự giao dịch với chính mình.');
    }
    if (fromProfile.zone_id !== toProfile.zone_id || fromProfile.channel !== toProfile.channel) {
      throw badRequest('Hai Huấn Luyện Viên phải đứng cùng Bản đồ và cùng Kênh để giao dịch P2P!');
    }
    P2pTradeService.validateTradeEligibility(fromProfile);
    P2pTradeService.validateTradeEligibility(toProfile);

    const existing = [...this.sessions.values()].find(
      (s) =>
        (s.status === 'OPEN' || s.status === 'LOCKED') &&
        (s.leftId === fromProfile.id ||
          s.rightId === fromProfile.id ||
          s.leftId === toProfile.id ||
          s.rightId === toProfile.id),
    );
    if (existing) {
      throw conflict('Một trong hai người chơi đang có phiên giao dịch khác.');
    }

    const tradeId = `trade_${globalThis.crypto.randomUUID().slice(0, 12)}`;
    const session: InternalTradeSession = {
      tradeId,
      zoneId: fromProfile.zone_id,
      channel: fromProfile.channel,
      leftId: fromProfile.id,
      rightId: toProfile.id,
      accepted: false,
      leftOfferUid: null,
      rightOfferUid: null,
      leftLocked: false,
      rightLocked: false,
      leftConfirmed: false,
      rightConfirmed: false,
      status: 'OPEN',
    };
    this.sessions.set(tradeId, session);
    return this.buildView(session);
  }

  respondInvite(tradeId: string, playerId: string, accept: boolean): P2pTradeSessionView {
    const s = this.sessions.get(tradeId);
    if (!s) throw notFound('Phiên giao dịch không tồn tại hoặc đã hết hạn.');
    if (s.rightId !== playerId) throw badRequest('Bạn không phải người được mời trong phiên này.');
    if (!accept) {
      s.status = 'CANCELLED';
      this.sessions.delete(tradeId);
      return this.buildView(s);
    }
    s.accepted = true;
    return this.buildView(s);
  }

  setOffer(tradeId: string, playerId: string, pokemonUid: string | null): P2pTradeSessionView {
    const s = this.sessions.get(tradeId);
    if (!s || (s.status !== 'OPEN' && s.status !== 'LOCKED')) {
      throw notFound('Phiên giao dịch không khả dụng.');
    }
    const profile = this.db.getProfileById(playerId);
    if (!profile) throw notFound('Hồ sơ không tồn tại.');

    if (pokemonUid) {
      const found = this.findOwnedPokemon(profile, pokemonUid);
      if (!found) throw notFound('Không tìm thấy Pokémon muốn đặt lên bàn giao dịch.');
      const lockReason = P2pTradeService.isPokemonTradeLocked(profile, found.pokemon);
      if (lockReason) throw badRequest(lockReason);
    }

    if (s.leftId === playerId) s.leftOfferUid = pokemonUid;
    else if (s.rightId === playerId) s.rightOfferUid = pokemonUid;
    else throw badRequest('Bạn không thuộc phiên giao dịch này.');

    // Modifying offer resets locks & confirmations for fairness
    s.leftLocked = false;
    s.rightLocked = false;
    s.leftConfirmed = false;
    s.rightConfirmed = false;
    s.status = 'OPEN';
    return this.buildView(s);
  }

  lockOffer(tradeId: string, playerId: string): P2pTradeSessionView {
    const s = this.sessions.get(tradeId);
    if (!s || s.status === 'COMPLETED' || s.status === 'CANCELLED') {
      throw notFound('Phiên giao dịch đã kết thúc.');
    }
    if (s.leftId === playerId) s.leftLocked = true;
    else if (s.rightId === playerId) s.rightLocked = true;
    else throw badRequest('Bạn không thuộc phiên giao dịch này.');

    if (s.leftLocked && s.rightLocked) {
      s.status = 'LOCKED';
    }
    return this.buildView(s);
  }

  confirmTrade(
    tradeId: string,
    playerId: string,
  ): {
    view: P2pTradeSessionView;
    completed: boolean;
    leftProfile?: PlayerProfile;
    rightProfile?: PlayerProfile;
  } {
    const s = this.sessions.get(tradeId);
    if (!s || s.status === 'COMPLETED' || s.status === 'CANCELLED') {
      throw notFound('Phiên giao dịch đã đóng.');
    }
    if (!s.leftLocked || !s.rightLocked) {
      throw badRequest('Cả hai bên phải nhấn Khóa (Lock) trước khi Xác nhận (Confirm)!');
    }
    if (s.leftId === playerId) s.leftConfirmed = true;
    else if (s.rightId === playerId) s.rightConfirmed = true;
    else throw badRequest('Bạn không thuộc phiên giao dịch này.');

    if (!(s.leftConfirmed && s.rightConfirmed)) {
      return { view: this.buildView(s), completed: false };
    }

    // Both locked & confirmed -> execute atomic swap inside DB transaction
    const clock = getWorldClock();
    const result = this.db.runInTransaction(() => {
      const left = this.db.getProfileById(s.leftId);
      const right = this.db.getProfileById(s.rightId);
      if (!left || !right) throw notFound('Không tìm thấy tài khoản đối tác.');
      if (left.zone_id !== right.zone_id || left.channel !== right.channel) {
        throw badRequest('Hai người chơi đã rời khỏi cùng Bản đồ/Kênh.');
      }

      const leftItem = s.leftOfferUid ? this.findOwnedPokemon(left, s.leftOfferUid) : null;
      const rightItem = s.rightOfferUid ? this.findOwnedPokemon(right, s.rightOfferUid) : null;
      if (!leftItem || !rightItem) {
        throw badRequest('Cần cả hai bên đặt 1 Pokémon hợp lệ lên bàn trước khi hoàn tất!');
      }

      const leftLock = P2pTradeService.isPokemonTradeLocked(left, leftItem.pokemon);
      const rightLock = P2pTradeService.isPokemonTradeLocked(right, rightItem.pokemon);
      if (leftLock) throw badRequest(leftLock);
      if (rightLock) throw badRequest(rightLock);

      // Remove originals from owners
      if (leftItem.container === 'party') left.party.splice(leftItem.index, 1);
      else left.pc_box.splice(leftItem.index, 1);

      if (rightItem.container === 'party') right.party.splice(rightItem.index, 1);
      else right.pc_box.splice(rightItem.index, 1);

      // Process trade evolution on receipt!
      const evos: Array<{ player_id: string; from_species_id: number; to_species_id: number }> = [];
      let toRight = { ...leftItem.pokemon };
      const evoRight = checkEvolution(toRight, 'trade', { clock, zoneId: right.zone_id });
      if (evoRight.canEvolve && evoRight.targetSpeciesId) {
        const prevSp = toRight.species_id;
        toRight = applyEvolution(toRight, evoRight.targetSpeciesId, {
          consumeHeldItem: evoRight.consumeHeldItem,
        });
        evos.push({ player_id: right.id, from_species_id: prevSp, to_species_id: toRight.species_id });
      } else if (POKEMON_BY_ID[toRight.species_id]) {
        // Trade friendship boost + bonus Linking Cord drop when trading trade-evo line
        toRight.friendship = Math.min(255, toRight.friendship + 25);
      }

      let toLeft = { ...rightItem.pokemon };
      const evoLeft = checkEvolution(toLeft, 'trade', { clock, zoneId: left.zone_id });
      if (evoLeft.canEvolve && evoLeft.targetSpeciesId) {
        const prevSp = toLeft.species_id;
        toLeft = applyEvolution(toLeft, evoLeft.targetSpeciesId, {
          consumeHeldItem: evoLeft.consumeHeldItem,
        });
        evos.push({ player_id: left.id, from_species_id: prevSp, to_species_id: toLeft.species_id });
      } else {
        toLeft.friendship = Math.min(255, toLeft.friendship + 25);
      }

      // Insert swapped Pokemon into Party (or PC Box if 6/6)
      if (right.party.length < 6) right.party.push(toRight);
      else right.pc_box.push(toRight);

      if (left.party.length < 6) left.party.push(toLeft);
      else left.pc_box.push(toLeft);

      if (left.partner_uid === leftItem.pokemon.uid) {
        left.partner_uid = left.party[0]?.uid ?? null;
      }
      if (right.partner_uid === rightItem.pokemon.uid) {
        right.partner_uid = right.party[0]?.uid ?? null;
      }

      addUnique(left.pokedex_seen, toLeft.species_id);
      addUnique(left.pokedex_caught, toLeft.species_id);
      addUnique(right.pokedex_seen, toRight.species_id);
      addUnique(right.pokedex_caught, toRight.species_id);

      evaluateAchievements(left);
      evaluateAchievements(right);

      this.db.saveProfile(left);
      this.db.saveProfile(right);
      this.db.logAudit(left.id, 'P2P_TRADE', {
        partner_id: right.id,
        gave_species: leftItem.pokemon.species_id,
        received_species: toLeft.species_id,
      });

      s.status = 'COMPLETED';
      const view = this.buildView(s);
      view.trade_evolutions = evos;
      this.sessions.delete(tradeId);
      return { view, leftProfile: left, rightProfile: right };
    });

    return {
      view: result.view,
      completed: true,
      leftProfile: result.leftProfile,
      rightProfile: result.rightProfile,
    };
  }

  cancelTrade(tradeId: string): P2pTradeSessionView | null {
    const s = this.sessions.get(tradeId);
    if (!s) return null;
    s.status = 'CANCELLED';
    this.sessions.delete(tradeId);
    return this.buildView(s);
  }

  getActiveTradeForPlayer(playerId: string): InternalTradeSession | undefined {
    for (const s of this.sessions.values()) {
      if ((s.status === 'OPEN' || s.status === 'LOCKED') && (s.leftId === playerId || s.rightId === playerId)) {
        return s;
      }
    }
    return undefined;
  }

  getTrade(tradeId: string): P2pTradeSessionView | null {
    const s = this.sessions.get(tradeId);
    return s ? this.buildView(s) : null;
  }

  private buildView(s: InternalTradeSession): P2pTradeSessionView {
    const left = this.db.getProfileById(s.leftId);
    const right = this.db.getProfileById(s.rightId);
    const leftMon = left && s.leftOfferUid ? this.findOwnedPokemon(left, s.leftOfferUid)?.pokemon ?? null : null;
    const rightMon = right && s.rightOfferUid ? this.findOwnedPokemon(right, s.rightOfferUid)?.pokemon ?? null : null;

    return {
      trade_id: s.tradeId,
      zone_id: s.zoneId,
      channel: s.channel,
      left: {
        player_id: s.leftId,
        display_name: left?.display_name ?? s.leftId,
        offer_pokemon: leftMon,
        locked: s.leftLocked,
        confirmed: s.leftConfirmed,
      },
      right: {
        player_id: s.rightId,
        display_name: right?.display_name ?? s.rightId,
        offer_pokemon: rightMon,
        locked: s.rightLocked,
        confirmed: s.rightConfirmed,
      },
      status: s.status,
    };
  }
}
