import { NPCS_BY_ID, ZONES_BY_ID, type MapZoneDef, type NpcTrainerDef, type TrainerPokemonSpec } from '@pokemon/game-data';
import type { PlayerProfile } from './protocol';

export const INTERIOR_ZONE_IDS = [
  'interior_pokecenter',
  'interior_pokemart',
  'interior_oaks_lab',
  'interior_gym',
] as const;

export type InteriorZoneId = (typeof INTERIOR_ZONE_IDS)[number];

export const EXIT_INTERIOR_TARGET = '__EXIT_INTERIOR__';

const INTERIOR_SET = new Set<string>(INTERIOR_ZONE_IDS);

export function isInteriorZoneId(zoneId: string): zoneId is InteriorZoneId {
  return INTERIOR_SET.has(zoneId);
}

export const INTERIOR_ZONES_BY_ID: Record<InteriorZoneId, MapZoneDef> = {
  interior_pokecenter: {
    id: 'interior_pokecenter',
    name: 'Pokémon Center Interior',
    name_vi: 'Trung Tâm Pokémon',
    region: 'kanto',
    chapter: 1,
    tier_min_level: 1,
    tier_max_level: 1,
    biome: 'indoor',
    width: 14,
    height: 12,
    spawn_x: 7,
    spawn_y: 9,
    has_pokecenter: true,
    has_pokemart: false,
    portals: [
      {
        x: 7,
        y: 11,
        target_zone: EXIT_INTERIOR_TARGET,
        target_x: 0,
        target_y: 0,
        label: 'Ra Ngoài',
      },
    ],
    obstacles: [],
    spawns: [],
    npcs: ['npc_interior_joy', 'npc_interior_pc_guide'],
    layout_seed: 9001,
    accent_color: '#EF4444',
  },
  interior_pokemart: {
    id: 'interior_pokemart',
    name: 'Poké Mart Interior',
    name_vi: 'Cửa Hàng PokéMart',
    region: 'kanto',
    chapter: 1,
    tier_min_level: 1,
    tier_max_level: 1,
    biome: 'indoor',
    width: 14,
    height: 12,
    spawn_x: 7,
    spawn_y: 9,
    has_pokecenter: false,
    has_pokemart: true,
    portals: [
      {
        x: 7,
        y: 11,
        target_zone: EXIT_INTERIOR_TARGET,
        target_x: 0,
        target_y: 0,
        label: 'Ra Ngoài',
      },
    ],
    obstacles: [],
    spawns: [],
    npcs: ['npc_interior_clerk'],
    layout_seed: 9002,
    accent_color: '#3B82F6',
  },
  interior_oaks_lab: {
    id: 'interior_oaks_lab',
    name: "Prof. Oak's Research Lab",
    name_vi: 'Phòng Thí Nghiệm GS. Oak',
    region: 'kanto',
    chapter: 1,
    tier_min_level: 1,
    tier_max_level: 1,
    biome: 'indoor',
    width: 16,
    height: 14,
    spawn_x: 8,
    spawn_y: 11,
    has_pokecenter: false,
    has_pokemart: false,
    portals: [
      {
        x: 8,
        y: 13,
        target_zone: EXIT_INTERIOR_TARGET,
        target_x: 0,
        target_y: 0,
        label: 'Ra Ngoài',
      },
    ],
    obstacles: [],
    spawns: [],
    npcs: ['npc_interior_oak', 'npc_interior_aide'],
    layout_seed: 9003,
    accent_color: '#10B981',
  },
  interior_gym: {
    id: 'interior_gym',
    name: 'Pokémon Gym Arena',
    name_vi: 'Đấu Trường Hội Quán',
    region: 'kanto',
    chapter: 1,
    tier_min_level: 10,
    tier_max_level: 55,
    biome: 'indoor',
    width: 16,
    height: 18,
    spawn_x: 8,
    spawn_y: 15,
    has_pokecenter: false,
    has_pokemart: false,
    portals: [
      {
        x: 8,
        y: 17,
        target_zone: EXIT_INTERIOR_TARGET,
        target_x: 0,
        target_y: 0,
        label: 'Ra Ngoài',
      },
    ],
    obstacles: [],
    spawns: [],
    npcs: ['npc_interior_gym_t1', 'npc_interior_gym_t2'],
    layout_seed: 9004,
    accent_color: '#F59E0B',
  },
};

const STATIC_INTERIOR_NPCS: Record<string, NpcTrainerDef> = {
  npc_interior_joy: {
    id: 'npc_interior_joy',
    name: 'Y Tá Joy',
    title: 'Trung Tâm Pokémon',
    zone_id: 'interior_pokecenter',
    x: 7,
    y: 4,
    facing: 'down',
    role: 'NURSE',
    reward_pokedollars: 0,
    dialogue_intro:
      'Chào mừng bạn đến Trung Tâm Pokémon! Mình đã hồi phục 100% HP, PP và xóa mọi trạng thái bất lợi cho cả đội hình của bạn!',
    dialogue_win: 'Chúc bạn và các Pokémon luôn khỏe mạnh!',
    team: [],
  },
  npc_interior_pc_guide: {
    id: 'npc_interior_pc_guide',
    name: 'Kỹ Thuật Viên Bill',
    title: 'Quản Trị PC Box',
    zone_id: 'interior_pokecenter',
    x: 10,
    y: 4,
    facing: 'down',
    role: 'NPC',
    reward_pokedollars: 0,
    dialogue_intro:
      'Hệ thống PC Box hỗ trợ lưu trữ toàn bộ 1,025 loài Pokémon & 326 dạng đặc biệt! Nhấn [B] bất kỳ lúc nào để đổi đội hình hoặc kiểm tra PokéRadar!',
    dialogue_win: 'Hãy hoàn thiện Pokédex của bạn nhé!',
    team: [],
  },
  npc_interior_clerk: {
    id: 'npc_interior_clerk',
    name: 'Nhân Viên PokéMart',
    title: 'Cửa Hàng Vật Phẩm',
    zone_id: 'interior_pokemart',
    x: 4,
    y: 5,
    facing: 'right',
    role: 'MART',
    reward_pokedollars: 0,
    dialogue_intro:
      'Xin chào! PokéMart luôn sẵn sàng PokéBall, Ultra Ball, Potion và Evolution Catalyst — mời bạn chọn mua vật phẩm!',
    dialogue_win: 'Cảm ơn quý khách đã ghé thăm!',
    team: [],
  },
  npc_interior_oak: {
    id: 'npc_interior_oak',
    name: 'Giáo Sư Samuel Oak',
    title: 'Viện Nghiên Cứu Pallet',
    zone_id: 'interior_oaks_lab',
    x: 8,
    y: 4,
    facing: 'down',
    role: 'NPC',
    reward_pokedollars: 0,
    dialogue_intro:
      'Thế giới Pokémon rộng lớn trải dài 9 vùng đất từ Kanto tới Paldea! Hãy săn tìm Catch Combo từ Bụi Cỏ Rung và thách đấu các Hội Quán nhé!',
    dialogue_win: 'Pokédex của bạn đang tiến triển rất ấn tượng!',
    team: [],
  },
  npc_interior_aide: {
    id: 'npc_interior_aide',
    name: 'Trợ Lý Nghiên Cứu',
    title: 'Phòng Lab GS. Oak',
    zone_id: 'interior_oaks_lab',
    x: 4,
    y: 8,
    facing: 'right',
    role: 'NPC',
    reward_pokedollars: 0,
    dialogue_intro:
      'Mẹo chuyên gia: Sử dụng Evolution Catalyst trong Cửa Hàng để giảm hoặc kích hoạt Tiến Hóa thủ công ngay khi đủ cấp độ!',
    dialogue_win: 'Chúc bạn khám phá vui vẻ!',
    team: [],
  },
};

export function resolveZoneOrInteriorDef(
  zoneId: string,
  returnZoneId?: string | null,
): MapZoneDef | undefined {
  const worldZone = ZONES_BY_ID[zoneId];
  if (worldZone) return worldZone;
  const interior = INTERIOR_ZONES_BY_ID[zoneId as InteriorZoneId];
  if (!interior) return undefined;
  if (zoneId === 'interior_gym' && returnZoneId) {
    const outerZone = ZONES_BY_ID[returnZoneId];
    const leader = resolveGymLeaderForZone(returnZoneId);
    const gymType = leader?.outfit_type ?? 'rock';
    return {
      ...interior,
      region: outerZone?.region ?? interior.region,
      gym_id: gymType,
      accent_color: outerZone?.accent_color ?? interior.accent_color,
      name_vi: leader ? `Hội Quán ${leader.name}` : interior.name_vi,
    };
  }
  return interior;
}

export function resolveInteriorForBuilding(
  kind: 'pokecenter' | 'pokemart' | 'gym' | 'house',
  label?: string,
): InteriorZoneId | null {
  switch (kind) {
    case 'pokecenter':
      return 'interior_pokecenter';
    case 'pokemart':
      return 'interior_pokemart';
    case 'gym':
      return 'interior_gym';
    case 'house':
      if (label && /OAK|LAB/i.test(label)) {
        return 'interior_oaks_lab';
      }
      return null;
  }
}

export function resolveGymLeaderForZone(returnZoneId?: string | null): NpcTrainerDef | undefined {
  if (returnZoneId) {
    const outerZone = ZONES_BY_ID[returnZoneId];
    if (outerZone?.gym_id && NPCS_BY_ID[outerZone.gym_id]) {
      return NPCS_BY_ID[outerZone.gym_id];
    }
    const zoneList = (outerZone?.npcs ?? [])
      .map((id) => NPCS_BY_ID[id])
      .filter((n): n is NpcTrainerDef => Boolean(n));
    const found = zoneList.find((n) => n.role === 'GYM_LEADER');
    if (found) return found;
  }
  return NPCS_BY_ID['gym_brock'];
}

function buildInteriorGymTrainer(
  id: string,
  name: string,
  x: number,
  y: number,
  facing: 'left' | 'right',
  leader: NpcTrainerDef | undefined,
): NpcTrainerDef {
  const baseTeam: TrainerPokemonSpec[] = leader?.team?.length
    ? leader.team.slice(0, 2).map((mon) => ({
        ...mon,
        level: Math.max(6, Math.round(mon.level * 0.78)),
      }))
    : [
        { species_id: 74, level: 9, moves: ['tackle', 'defense-curl'], ability: 'sturdy' },
        { species_id: 95, level: 10, moves: ['tackle', 'rock-throw'], ability: 'rock-head' },
      ];
  return {
    id,
    name,
    title: 'Đệ Tử Hội Quán',
    zone_id: 'interior_gym',
    x,
    y,
    facing,
    role: 'NPC',
    reward_pokedollars: 320,
    dialogue_intro: `Muốn gặp Thủ Lĩnh ${leader?.name ?? 'Hội Quán'}, trước hết hãy vượt qua bài kiểm tra thực chiến của tôi!`,
    dialogue_win: 'Không tệ chút nào! Bạn đủ bản lĩnh thách đấu Thủ Lĩnh rồi đấy!',
    team: baseTeam,
    outfit_type: leader?.outfit_type,
  };
}

export function getNpcsForZoneOrInterior(
  zoneId: string,
  returnZoneId?: string | null,
): NpcTrainerDef[] {
  if (!isInteriorZoneId(zoneId)) {
    return (ZONES_BY_ID[zoneId]?.npcs ?? [])
      .map((id) => NPCS_BY_ID[id])
      .filter((n): n is NpcTrainerDef => Boolean(n));
  }
  switch (zoneId) {
    case 'interior_pokecenter':
      return [STATIC_INTERIOR_NPCS.npc_interior_joy!, STATIC_INTERIOR_NPCS.npc_interior_pc_guide!];
    case 'interior_pokemart':
      return [STATIC_INTERIOR_NPCS.npc_interior_clerk!];
    case 'interior_oaks_lab':
      return [STATIC_INTERIOR_NPCS.npc_interior_oak!, STATIC_INTERIOR_NPCS.npc_interior_aide!];
    case 'interior_gym': {
      const leader = resolveGymLeaderForZone(returnZoneId);
      const t1 = buildInteriorGymTrainer('npc_interior_gym_t1', 'Võ Sinh Hội Quán I', 5, 11, 'right', leader);
      const t2 = buildInteriorGymTrainer('npc_interior_gym_t2', 'Võ Sinh Hội Quán II', 10, 8, 'left', leader);
      const leaderPlaced: NpcTrainerDef | null = leader
        ? { ...leader, x: 8, y: 4, facing: 'down' }
        : null;
      return leaderPlaced ? [t1, t2, leaderPlaced] : [t1, t2];
    }
  }
}

export function resolveInteriorNpc(npcId: string, profile: PlayerProfile): NpcTrainerDef | undefined {
  if (STATIC_INTERIOR_NPCS[npcId]) {
    return STATIC_INTERIOR_NPCS[npcId];
  }
  if (npcId === 'npc_interior_gym_t1' || npcId === 'npc_interior_gym_t2') {
    const leader = resolveGymLeaderForZone(profile.interior_return_pos?.zone_id);
    return buildInteriorGymTrainer(
      npcId,
      npcId.endsWith('1') ? 'Võ Sinh Hội Quán I' : 'Võ Sinh Hội Quán II',
      npcId.endsWith('1') ? 5 : 10,
      npcId.endsWith('1') ? 11 : 8,
      npcId.endsWith('1') ? 'right' : 'left',
      leader,
    );
  }
  return undefined;
}
