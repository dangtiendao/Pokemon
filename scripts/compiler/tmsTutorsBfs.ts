import type { BFSDef, MoveDef, TMDef, TutorScrollDef } from '../../packages/game-data/src/types.ts';

interface RawTM {
  code: string;
  move_name: string;
  source_group: TMDef['source_group'];
  source_label: string;
  price?: number;
}

interface RawTutor {
  id: number;
  move_name: string;
  source_label: string;
  bp_cost: number;
}

const RAW_TMS: RawTM[] = [
  // 1. 8 Kanto Gyms (TM01-TM08)
  { code: 'TM01', move_name: 'rock-tomb', source_group: 'gym', source_label: 'Gym 1 Pewter — Brock (MQ-04, Boulder Badge)' },
  { code: 'TM02', move_name: 'water-pulse', source_group: 'gym', source_label: 'Gym 2 Cerulean — Misty (MQ-07, Cascade Badge)' },
  { code: 'TM03', move_name: 'volt-switch', source_group: 'gym', source_label: 'Gym 3 Vermilion — Lt. Surge (MQ-09, Thunder Badge)' },
  { code: 'TM04', move_name: 'giga-drain', source_group: 'gym', source_label: 'Gym 4 Celadon — Erika (MQ-12, Rainbow Badge)' },
  { code: 'TM05', move_name: 'sludge-bomb', source_group: 'gym', source_label: 'Gym 5 Fuchsia — Koga (MQ-14, Soul Badge)' },
  { code: 'TM06', move_name: 'calm-mind', source_group: 'gym', source_label: 'Gym 6 Saffron — Sabrina (MQ-17, Marsh Badge)' },
  { code: 'TM07', move_name: 'flamethrower', source_group: 'gym', source_label: 'Gym 7 Cinnabar — Blaine (MQ-19, Volcano Badge) & WE-02 Moltres' },
  { code: 'TM08', move_name: 'earthquake', source_group: 'gym', source_label: 'Gym 8 Viridian — Giovanni (MQ-20, Earth Badge)' },

  // 2. Celadon Dept. Store & Game Corner (TM09-TM26)
  { code: 'TM09', move_name: 'protect', source_group: 'celadon', source_label: 'Celadon Dept. Store 2F & RQ-04', price: 3000 },
  { code: 'TM10', move_name: 'substitute', source_group: 'celadon', source_label: 'Celadon Dept. Store 2F & MQ-11', price: 5000 },
  { code: 'TM11', move_name: 'light-screen', source_group: 'celadon', source_label: 'Celadon Dept. Store 2F & SQ-16', price: 3000 },
  { code: 'TM12', move_name: 'reflect', source_group: 'celadon', source_label: 'Celadon Dept. Store 2F & SQ-16', price: 3000 },
  { code: 'TM13', move_name: 'sunny-day', source_group: 'celadon', source_label: 'Celadon Dept. Store 3F & SQ-22', price: 4000 },
  { code: 'TM14', move_name: 'rain-dance', source_group: 'celadon', source_label: 'Celadon Dept. Store 3F & WE-05', price: 4000 },
  { code: 'TM15', move_name: 'sandstorm', source_group: 'celadon', source_label: 'Celadon Dept. Store 3F & WE-07', price: 4000 },
  { code: 'TM16', move_name: 'snowscape', source_group: 'celadon', source_label: 'Celadon Dept. Store 3F, MQ-27 & WE-08', price: 4000 },
  { code: 'TM17', move_name: 'brick-break', source_group: 'celadon', source_label: 'Celadon Dept. Store 2F & MQ-08', price: 3500 },
  { code: 'TM18', move_name: 'aerial-ace', source_group: 'celadon', source_label: 'Celadon Dept. Store 2F & MQ-15', price: 3500 },
  { code: 'TM19', move_name: 'thunder-wave', source_group: 'celadon', source_label: 'Celadon Dept. Store 3F & RQ-02', price: 3500 },
  { code: 'TM20', move_name: 'will-o-wisp', source_group: 'celadon', source_label: 'Celadon Dept. Store 3F & MQ-23', price: 4500 },
  { code: 'TM21', move_name: 'thunderbolt', source_group: 'celadon', source_label: 'Celadon Game Corner, MQ-28 & WE-02 Zapdos', price: 4000 },
  { code: 'TM22', move_name: 'ice-beam', source_group: 'celadon', source_label: 'Celadon Game Corner, MQ-22 & WE-02 Articuno', price: 4000 },
  { code: 'TM23', move_name: 'shadow-ball', source_group: 'celadon', source_label: 'Celadon Game Corner, MQ-13 & WE-03', price: 4000 },
  { code: 'TM24', move_name: 'dark-pulse', source_group: 'celadon', source_label: 'Celadon Game Corner & SQ-18', price: 4000 },
  { code: 'TM25', move_name: 'energy-ball', source_group: 'celadon', source_label: 'Celadon Game Corner & MQ-25', price: 4000 },
  { code: 'TM26', move_name: 'dazzling-gleam', source_group: 'celadon', source_label: 'Celadon Game Corner & MQ-31', price: 4500 },

  // 3. Quest Rewards (TM27-TM38)
  { code: 'TM27', move_name: 'false-swipe', source_group: 'quest', source_label: 'SQ-01 (Ông Già Viridian) & RQ-01 (Trợ Lý Oak Route 2)' },
  { code: 'TM28', move_name: 'taunt', source_group: 'quest', source_label: 'MQ-05 (Mt. Moon — khớp câu đố số 6 Gym Blaine)' },
  { code: 'TM29', move_name: 'roost', source_group: 'quest', source_label: 'MQ-14 & SQ-06 (Nhà Điểu Học Route 12)' },
  { code: 'TM30', move_name: 'toxic', source_group: 'quest', source_label: 'SQ-12 (Quản Lý Safari Zone Fuchsia — Răng Vàng)' },
  { code: 'TM31', move_name: 'psychic', source_group: 'quest', source_label: 'MQ-16 (Chủ Tịch Silph Co. cùng Master Ball #1)' },
  { code: 'TM32', move_name: 'drain-punch', source_group: 'quest', source_label: 'SQ-10 (Võ Đường Fighting Dojo Saffron)' },
  { code: 'TM33', move_name: 'hex', source_group: 'quest', source_label: 'MQ-13 (Thanh Tẩy Tháp Ma Lavender)' },
  { code: 'TM34', move_name: 'flash-cannon', source_group: 'quest', source_label: 'SQ-14 & SQ-23 (Nhà Máy Điện Power Plant)' },
  { code: 'TM35', move_name: 'freeze-dry', source_group: 'quest', source_label: 'SQ-21 (Hang Băng Seafoam Islands)' },
  { code: 'TM36', move_name: 'dragon-pulse', source_group: 'quest', source_label: 'SQ-24 (Rãnh Biển Tanoby) & SQ-27 (Động Rồng)' },
  { code: 'TM37', move_name: 'play-rough', source_group: 'quest', source_label: 'SQ-04 (Cerulean Cape) & SQ-25 (Thung Lũng Hoàng Hôn)' },
  { code: 'TM38', move_name: 'x-scissor', source_group: 'quest', source_label: 'SQ-19 (Giải Bắt Bọ & Rừng Sâu Viridian)' },

  // 4. BFS Terrain Chests (TM39-TM50)
  { code: 'TM39', move_name: 'bullet-seed', source_group: 'bfs_chest', source_label: 'Rương Ẩn Rừng Viridian (MQ-03 — BFS-01 Cut)' },
  { code: 'TM40', move_name: 'rock-slide', source_group: 'bfs_chest', source_label: 'Rương Rock Tunnel B1F (MQ-10 — BFS-02/03) & MQ-29' },
  { code: 'TM41', move_name: 'facade', source_group: 'bfs_chest', source_label: 'Rương Trạm Gác Ẩn Route 16 (SQ-08 — BFS-01 Cut)' },
  { code: 'TM42', move_name: 'iron-head', source_group: 'bfs_chest', source_label: 'Rương Victory Road 2F (MQ-21 — BFS-06) & SQ-26' },
  { code: 'TM43', move_name: 'scald', source_group: 'bfs_chest', source_label: 'Đền Đá Ngầm Eo Biển & Tanoby Trench (SQ-24 — BFS-05/08)' },
  { code: 'TM44', move_name: 'earth-power', source_group: 'bfs_chest', source_label: 'Tường Đất Hang Diglett (SQ-15) & Victory Road 3F (SQ-27)' },
  { code: 'TM45', move_name: 'air-slash', source_group: 'bfs_chest', source_label: 'Đỉnh Vách Gió Hú Route 23 (MQ-21 — BFS-04 Fly Tier 2)' },
  { code: 'TM46', move_name: 'poison-jab', source_group: 'bfs_chest', source_label: 'Rương Đầm Lầy Tây Safari Fuchsia (MQ-14 — BFS-05 Surf)' },
  { code: 'TM47', move_name: 'leech-life', source_group: 'bfs_chest', source_label: 'Rương Cerulean Cave B1F sau Thác (MQ-30 — BFS-07)' },
  { code: 'TM48', move_name: 'dragon-claw', source_group: 'bfs_chest', source_label: 'Mật Thất Đỉnh Thác Victory Road (MQ-23 — BFS-07)' },
  { code: 'TM49', move_name: 'icy-wind', source_group: 'bfs_chest', source_label: 'Rãnh Đáy Biển Seafoam (SQ-21/RQ-05 — BFS-08 Dive)' },
  { code: 'TM50', move_name: 'heat-wave', source_group: 'bfs_chest', source_label: 'Tầng Hầm B1F Pokémon Mansion (MQ-18/SQ-22 — BFS-06/03)' },

  // 5. Raid & Endgame (TM51-TM60)
  { code: 'TM51', move_name: 'swords-dance', source_group: 'raid_endgame', source_label: 'SQ-19 & Co-op Raid 4★ Scizor/Kleavor' },
  { code: 'TM52', move_name: 'nasty-plot', source_group: 'raid_endgame', source_label: 'SQ-25 & Weekly Raid WE-03 Mega Gengar' },
  { code: 'TM53', move_name: 'stealth-rock', source_group: 'raid_endgame', source_label: 'SQ-13, WE-07 & Co-op Raid 4★ Tyranitar/Rhyperior' },
  { code: 'TM54', move_name: 'u-turn', source_group: 'raid_endgame', source_label: 'SQ-18, WE-06 & Co-op Raid 4★ Dragapult/Crobat' },
  { code: 'TM55', move_name: 'close-combat', source_group: 'raid_endgame', source_label: 'SQ-20 & Co-op Raid 5★ Lucario/Annihilape' },
  { code: 'TM56', move_name: 'body-press', source_group: 'raid_endgame', source_label: 'SQ-23, SQ-26, WE-08 & Co-op Raid 5★ Steelix/Metagross' },
  { code: 'TM57', move_name: 'trick-room', source_group: 'raid_endgame', source_label: 'WE-12 Battle Tower Co-op (Chuỗi 20 thắng Đấu Đôi)' },
  { code: 'TM58', move_name: 'knock-off', source_group: 'raid_endgame', source_label: 'MQ-30, WE-11 & Co-op Raid 5★ Absol/Tyranitar' },
  { code: 'TM59', move_name: 'draco-meteor', source_group: 'raid_endgame', source_label: 'Weekly Raid WE-04 Dragonite Bão Tố' },
  { code: 'TM60', move_name: 'moonblast', source_group: 'raid_endgame', source_label: 'SQ-28 & Co-op Raid 5★ Gardevoir/Sylveon/Clefable' },
];

const RAW_TUTORS: RawTutor[] = [
  { id: 1, move_name: 'fire-blast', source_label: 'Gym 7 Cinnabar (MQ-19 Blaine) & WE-02 Moltres', bp_cost: 40 },
  { id: 2, move_name: 'blizzard', source_label: 'MQ-27 (Icefall Cave) & WE-02 Articuno', bp_cost: 40 },
  { id: 3, move_name: 'thunder', source_label: 'SQ-14 (Power Plant) & WE-02 Zapdos', bp_cost: 40 },
  { id: 4, move_name: 'stone-edge', source_label: 'MQ-29 (Di Tích Tanoby Seven Island)', bp_cost: 40 },
  { id: 5, move_name: 'outrage', source_label: 'SQ-27 (Động Rồng Victory Road 3F)', bp_cost: 45 },
  { id: 6, move_name: 'brave-bird', source_label: 'SQ-28 (Đền Thờ Sóng Ba Động)', bp_cost: 45 },
  { id: 7, move_name: 'hurricane', source_label: 'Weekly Raid WE-04 (Dragonite Bão Tố)', bp_cost: 45 },
  { id: 8, move_name: 'aura-sphere', source_label: 'MQ-32 (Thủy Tổ Mew) & Rương Raid 6★ WE-01', bp_cost: 50 },
  { id: 9, move_name: 'meteor-mash', source_label: 'SQ-26 (Hố Thiên Thạch Mt. Moon Crater Core)', bp_cost: 45 },
  { id: 10, move_name: 'hyper-beam', source_label: 'MQ-24 (Hall of Fame Indigo Plateau)', bp_cost: 40 },
  { id: 11, move_name: 'overheat', source_label: 'MQ-21 (Mê Cung Victory Road)', bp_cost: 40 },
  { id: 12, move_name: 'focus-blast', source_label: 'MQ-22 (Thiên Vương Bruno)', bp_cost: 40 },
  { id: 13, move_name: 'aurora-veil', source_label: 'SQ-21 (Hang Băng Seafoam Islands)', bp_cost: 35 },
  { id: 14, move_name: 'liquidation', source_label: 'SQ-06 (Bậc Thầy Câu Cá Route 12)', bp_cost: 35 },
  { id: 15, move_name: 'dig', source_label: 'MQ-06 (Tên Trộm Cerulean — Tiện ích thoát hang & SQ-15)', bp_cost: 25 },
  { id: 16, move_name: 'shock-wave', source_label: 'MQ-09 (Gym 3 Vermilion Lt. Surge)', bp_cost: 20 },
  { id: 17, move_name: 'mega-punch', source_label: 'MQ-05 (Sư Phụ Cổng Mt. Moon)', bp_cost: 20 },
  { id: 18, move_name: 'bulk-up', source_label: 'MQ-16 (Silph Co.) & Võ Đường Saffron', bp_cost: 30 },
  { id: 19, move_name: 'body-slam', source_label: 'SQ-08 (Nhạc Sáo Đánh Thức Snorlax)', bp_cost: 30 },
  { id: 20, move_name: 'sludge-wave', source_label: 'Weekly Raid WE-03 (Mega Gengar Tháp Ma)', bp_cost: 40 },
  { id: 21, move_name: 'stomping-tantrum', source_label: 'SQ-12 (Quản Lý Safari Zone Fuchsia)', bp_cost: 30 },
  { id: 22, move_name: 'bulldoze', source_label: 'SQ-07 (Bóng Ma Cubone Tháp Lavender)', bp_cost: 25 },
  { id: 23, move_name: 'frost-breath', source_label: 'RQ-05 (Học Giả Khắc Hệ)', bp_cost: 25 },
  { id: 24, move_name: 'dragon-tail', source_label: 'SQ-03 (Thương Vụ Magikarp) & BP Shop WE-12', bp_cost: 30 },
  { id: 25, move_name: 'soft-boiled', source_label: 'SQ-17 (Daycare) & Sư Phụ Celadon', bp_cost: 35 },
  { id: 26, move_name: 'metronome', source_label: 'MQ-32 (Faraway Island — Kỷ niệm Mew)', bp_cost: 30 },
  { id: 27, move_name: 'waterfall', source_label: 'SQ-03 (Thương Vụ Magikarp) & BP Shop WE-12', bp_cost: 30 },
  { id: 28, move_name: 'expanding-force', source_label: 'MQ-26 (Berry Forest) & RQ-07 (Chuyên Gia Liên Thế Hệ)', bp_cost: 45 },
  { id: 29, move_name: 'tri-attack', source_label: 'MQ-28 (Nhà Kho Đội Hỏa Tiễn Five Island)', bp_cost: 35 },
  { id: 30, move_name: 'frenzy-plant', source_label: 'MQ-24 (Sư Phụ Cape Brink Two Island — Starter Grass)', bp_cost: 50 },
  { id: 31, move_name: 'blast-burn', source_label: 'MQ-24 (Sư Phụ Cape Brink Two Island — Starter Fire)', bp_cost: 50 },
  { id: 32, move_name: 'hydro-cannon', source_label: 'MQ-24 (Sư Phụ Cape Brink Two Island — Starter Water)', bp_cost: 50 },
  { id: 33, move_name: 'psystrike', source_label: 'Rương Raid 6★ WE-01 (Đổi Genetic Core — Mewtwo)', bp_cost: 60 },
  { id: 34, move_name: 'solar-beam', source_label: 'Sư Phụ Pokémon Mansion B1F & BP Shop WE-12', bp_cost: 40 },
  { id: 35, move_name: 'hail', source_label: 'Sư Phụ Victory Road & BP Shop WE-12 (Cặp Classic TM16)', bp_cost: 30 },
];

export const BFS_LIST: BFSDef[] = [
  {
    id: 'BFS-01',
    name: 'Cut',
    name_vi: 'Chặt Cây',
    unlock_quest: 'MQ-08',
    eligible_types: ['grass', 'bug', 'steel', 'normal'],
    description: 'Chặt bụi cây gai chắn đường vào Vermilion Gym, Celadon Gym, lối tắt Route 2, Khu Rừng Nguyên Sinh Viridian và cửa thép Dotted Hole.',
  },
  {
    id: 'BFS-02',
    name: 'Flash',
    name_vi: 'Chiếu Sáng Hang Động',
    unlock_quest: 'SQ-15',
    eligible_types: ['electric', 'psychic', 'fairy', 'fire'],
    description: 'Thắp sáng 100% tầm nhìn trong Rock Tunnel, Seafoam B2F, Power Plant Sub-Core, Lost Cave và Cerulean Cave.',
  },
  {
    id: 'BFS-03',
    name: 'Rock Smash',
    name_vi: 'Đập Đá Ẩn',
    unlock_quest: 'MQ-05',
    eligible_types: ['fighting', 'rock', 'ground', 'steel'],
    description: 'Đập vỡ tảng đá nứt mở đường tắt, khai quật Hóa thạch Cổ, Đá Tiến Hóa, Black Augurite và phá đá magma Mt. Ember (Tier 2).',
  },
  {
    id: 'BFS-04',
    name: 'Fly',
    name_vi: 'Bay Nhanh',
    unlock_quest: 'MQ-13',
    eligible_types: ['flying', 'dragon'],
    description: 'Dịch chuyển nhanh (Fast Travel) tức thì giữa các Thành phố Kanto, Quần đảo Sevii và điểm Raid đã mở khóa.',
  },
  {
    id: 'BFS-05',
    name: 'Surf',
    name_vi: 'Lướt Sóng',
    unlock_quest: 'MQ-14',
    eligible_types: ['water', 'ice', 'dragon'],
    description: 'Vượt sông biển Kanto tới Seafoam Islands, Cinnabar Island, Power Plant, đầm lầy Safari Zone và lối vào Cerulean Cave.',
  },
  {
    id: 'BFS-06',
    name: 'Strength',
    name_vi: 'Đẩy Đá Khổng Lồ',
    unlock_quest: 'SQ-12',
    eligible_types: ['fighting', 'rock', 'ground', 'steel', 'normal'],
    description: 'Đẩy các tảng đá khổng lồ xuống công tắc giải đố tại Seafoam Islands, Victory Road, Pokémon Mansion, Mt. Ember và Cerulean Cave.',
  },
  {
    id: 'BFS-07',
    name: 'Waterfall',
    name_vi: 'Vượt Thác',
    unlock_quest: 'MQ-21',
    eligible_types: ['water'],
    description: 'Leo ngược dòng thác dựng đứng tới Mật thất Đỉnh Thác Victory Road, Hang Cerulean B1F, Icefall Cave và Đền Thờ Sóng Ba Động.',
  },
  {
    id: 'BFS-08',
    name: 'Dive & Whirlpool',
    name_vi: 'Lặn Sâu & Phá Xoáy Nước',
    unlock_quest: 'MQ-19',
    eligible_types: ['water', 'dragon'],
    description: 'Lặn xuống đáy đại dương (Đền Đá Ngầm, Seafoam, Tanoby Trench) và phá xoáy nước lớn tại Quần đảo Sevii.',
  },
];

export function buildTmsTutorsBfs(movesByName: Map<string, MoveDef>): {
  tms: TMDef[];
  tutors: TutorScrollDef[];
  bfs: BFSDef[];
} {
  const tms: TMDef[] = RAW_TMS.map((raw) => {
    const move = movesByName.get(raw.move_name);
    if (!move) {
      throw new Error(`TM ${raw.code} references unknown move "${raw.move_name}"`);
    }
    const tm: TMDef = {
      code: raw.code,
      move_name: move.name,
      type: move.type,
      source_group: raw.source_group,
      source_label: raw.source_label,
    };
    if (raw.price !== undefined) {
      tm.price = raw.price;
    }
    return tm;
  });

  const tutors: TutorScrollDef[] = RAW_TUTORS.map((raw) => {
    const move = movesByName.get(raw.move_name);
    if (!move) {
      throw new Error(`Tutor #${raw.id} references unknown move "${raw.move_name}"`);
    }
    return {
      id: raw.id,
      code: `TUTOR-${String(raw.id).padStart(2, '0')}`,
      move_name: move.name,
      type: move.type,
      source_label: raw.source_label,
      bp_cost: raw.bp_cost,
    };
  });

  return { tms, tutors, bfs: BFS_LIST };
}
