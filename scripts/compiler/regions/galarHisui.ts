import type { NpcTrainerDef, PokemonSpecies, QuestDef, RaidBossDef } from '../../../packages/game-data/src/types.ts';
import {
  DUSK_NIGHT,
  SNOW_ONLY,
  type PortalLink,
  type RegionPack,
  type ZoneBlueprint,
  distributeRegionalSpecies,
  mkLink,
  mkMon,
  mkZone,
  sp,
} from './regionHelpers.ts';

export function buildGalarHisuiRegion(pokemonList: PokemonSpecies[]): RegionPack {
  const zones: ZoneBlueprint[] = [
    // Galar (16 zones)
    mkZone({ id: 'postwick', name: 'Postwick', name_vi: 'Làng Thảo Nguyên Postwick', region: 'galar', chapter: 47, minLv: 85, maxLv: 88, biome: 'town', accent: '#16A34A', seed: 801, pokecenter: true, fly: true, spawns: [sp(810, 85, 87, 5), sp(813, 85, 87, 5), sp(816, 85, 87, 5), sp(831, 85, 88, 25), sp(821, 85, 88, 22)] }),
    mkZone({ id: 'wedgehurst', name: 'Wedgehurst', name_vi: 'Thị Trấn Viện Nghiên Cứu Wedgehurst', region: 'galar', chapter: 47, minLv: 85, maxLv: 88, biome: 'town', accent: '#EF4444', seed: 802, pokecenter: true, pokemart: true, spawns: [sp(819, 85, 88, 20), sp(827, 85, 88, 18)] }),
    mkZone({ id: 'galar_wild_area', name: 'Galar Wild Area', name_vi: 'Vùng Hoang Dã Max Raid Galar', region: 'galar', chapter: 47, minLv: 86, maxLv: 90, biome: 'route', accent: '#65A30D', seed: 803, spawns: [sp(835, 86, 89, 18), sp(848, 86, 89, 16), sp(885, 87, 90, 10)] }),
    mkZone({ id: 'motostoke', name: 'Motostoke Stadium', name_vi: 'Thành Phố Hơi Nước Motostoke', region: 'galar', chapter: 47, minLv: 86, maxLv: 90, biome: 'city_metro', accent: '#EA580C', seed: 804, pokecenter: true, pokemart: true, fly: true, gymId: 'gym_kabu', spawns: [sp(838, 86, 89, 16), sp(850, 86, 90, 14)] }),
    mkZone({ id: 'turffield', name: 'Turffield Stadium', name_vi: 'Đồi Địa Hình Turffield', region: 'galar', chapter: 48, minLv: 87, maxLv: 91, biome: 'route', accent: '#22C55E', seed: 805, pokecenter: true, gymId: 'gym_milo', spawns: [sp(829, 87, 90, 18), sp(840, 87, 90, 14)] }),
    mkZone({ id: 'hulbury', name: 'Hulbury Harbor', name_vi: 'Thành Phố Hải Sản Hulbury', region: 'galar', chapter: 48, minLv: 87, maxLv: 91, biome: 'water', accent: '#0284C7', seed: 806, pokecenter: true, pokemart: true, gymId: 'gym_nessa', spawns: [sp(833, 87, 90, 18, { method: 'water' }), sp(846, 87, 91, 14, { method: 'water' })] }),
    mkZone({ id: 'hammerlocke', name: 'Hammerlocke Vault', name_vi: 'Pháo Đài Năng Lượng Hammerlocke', region: 'galar', chapter: 48, minLv: 88, maxLv: 92, biome: 'city_metro', accent: '#4F46E5', seed: 807, pokecenter: true, pokemart: true, fly: true, gymId: 'gym_raihan', spawns: [sp(884, 88, 92, 12), sp(890, 92, 92, 1)] }),
    mkZone({ id: 'stow_on_side', name: 'Stow-on-Side Ruins', name_vi: 'Thành Cổ Bích Họa Stow-on-Side', region: 'galar', chapter: 49, minLv: 89, maxLv: 93, biome: 'canyon', accent: '#D97706', seed: 808, pokecenter: true, gymId: 'gym_bea', spawns: [sp(852, 89, 92, 16), sp(870, 89, 92, 14)] }),
    mkZone({ id: 'glimwood_tangle', name: 'Glimwood Tangle', name_vi: 'Rừng Nấm Phát Sáng Glimwood', region: 'galar', chapter: 49, minLv: 89, maxLv: 93, biome: 'forest', accent: '#EC4899', seed: 809, spawns: [sp(854, 89, 92, 14), sp(859, 89, 92, 18), sp(877, 89, 92, 14)] }),
    mkZone({ id: 'ballonlea', name: 'Ballonlea Stadium', name_vi: 'Thị Trấn Cổ Tích Ballonlea', region: 'galar', chapter: 49, minLv: 90, maxLv: 94, biome: 'swamp', accent: '#F472B6', seed: 810, pokecenter: true, gymId: 'gym_opal', spawns: [sp(857, 90, 93, 14), sp(869, 90, 94, 12)] }),
    mkZone({ id: 'circhester', name: 'Circhester Thermal Baths', name_vi: 'Thành Phố Suối Tuyết Circhester', region: 'galar', chapter: 50, minLv: 90, maxLv: 94, biome: 'ice', accent: '#38BDF8', seed: 811, pokecenter: true, pokemart: true, gymId: 'gym_gordie', spawns: [sp(872, 90, 93, 16, { weathers: SNOW_ONLY }), sp(874, 90, 94, 12)] }),
    mkZone({ id: 'spikemuth', name: 'Spikemuth Street', name_vi: 'Khu Phố Nhạc Rock Spikemuth', region: 'galar', chapter: 50, minLv: 91, maxLv: 95, biome: 'city_metro', accent: '#1E293B', seed: 812, pokecenter: true, gymId: 'gym_piers', spawns: [sp(862, 91, 94, 14), sp(861, 91, 95, 12)] }),
    mkZone({ id: 'slumbering_weald', name: 'Slumbering Weald Shrine', name_vi: 'Rừng Sương Mù Cổ Đại (Zacian & Zamazenta)', region: 'galar', chapter: 50, minLv: 91, maxLv: 95, biome: 'forest', accent: '#60A5FA', seed: 813, spawns: [sp(888, 95, 95, 1), sp(889, 95, 95, 1)] }),
    mkZone({ id: 'wyndon_stadium', name: 'Wyndon Champion Stadium', name_vi: 'Đấu Trường Vô Địch Wyndon (Leon)', region: 'galar', chapter: 51, minLv: 92, maxLv: 96, biome: 'league', accent: '#DC2626', seed: 814, pokecenter: true, pokemart: true, fly: true, spawns: [sp(887, 92, 96, 8), sp(823, 92, 95, 12)] }),
    mkZone({ id: 'isle_of_armor', name: 'Isle of Armor (Master Dojo)', name_vi: 'Đảo Giáp Trụ Isle of Armor', region: 'galar', chapter: 51, minLv: 92, maxLv: 96, biome: 'island', accent: '#FACC15', seed: 815, pokecenter: true, spawns: [sp(891, 93, 93, 2), sp(892, 95, 95, 1), sp(893, 95, 95, 1)] }),
    mkZone({ id: 'crown_tundra', name: 'Crown Tundra (Calyrex)', name_vi: 'Lãnh Nguyên Vương Miện Crown Tundra', region: 'galar', chapter: 51, minLv: 93, maxLv: 97, biome: 'ice', accent: '#A855F7', seed: 816, pokecenter: true, spawns: [sp(894, 96, 96, 1), sp(895, 96, 96, 1), sp(896, 96, 96, 1), sp(897, 96, 96, 1), sp(898, 97, 97, 1)] }),

    // Hisui (8 zones)
    mkZone({ id: 'jubilife_village_hisui', name: 'Jubilife Village (Hisui)', name_vi: 'Làng Cổ Jubilife (Hisui Cổ Đại)', region: 'hisui', chapter: 52, minLv: 92, maxLv: 96, biome: 'town', accent: '#D97706', seed: 851, pokecenter: true, pokemart: true, fly: true, spawns: [sp(899, 92, 95, 14)] }),
    mkZone({ id: 'obsidian_fieldlands', name: 'Obsidian Fieldlands', name_vi: 'Đồng Bằng Hắc Diện Thạch Hisui', region: 'hisui', chapter: 52, minLv: 92, maxLv: 96, biome: 'route', accent: '#16A34A', seed: 852, spawns: [sp(900, 92, 95, 14)] }),
    mkZone({ id: 'crimson_mirelands', name: 'Crimson Mirelands', name_vi: 'Đầm Lầy Đỏ Thẫm Hisui', region: 'hisui', chapter: 52, minLv: 93, maxLv: 96, biome: 'swamp', accent: '#DC2626', seed: 853, spawns: [sp(901, 93, 96, 12)] }),
    mkZone({ id: 'cobalt_coastlands', name: 'Cobalt Coastlands', name_vi: 'Vịnh Bờ Biển Coban Hisui', region: 'hisui', chapter: 52, minLv: 93, maxLv: 97, biome: 'water', accent: '#0EA5E9', seed: 854, spawns: [sp(902, 93, 96, 12, { method: 'water' }), sp(905, 97, 97, 1)] }),
    mkZone({ id: 'coronet_highlands', name: 'Coronet Highlands (Hisui)', name_vi: 'Cao Nguyên Thần Sơn Hisui', region: 'hisui', chapter: 53, minLv: 94, maxLv: 97, biome: 'canyon', accent: '#7C3AED', seed: 855, spawns: [sp(903, 94, 97, 12)] }),
    mkZone({ id: 'alabaster_icelands', name: 'Alabaster Icelands', name_vi: 'Lãnh Nguyên Băng Tuyết Hisui', region: 'hisui', chapter: 53, minLv: 94, maxLv: 97, biome: 'ice', accent: '#E0F2FE', seed: 856, spawns: [sp(904, 94, 97, 12)] }),
    mkZone({ id: 'temple_of_sinnoh', name: 'Temple of Sinnoh', name_vi: 'Đền Thờ Đấng Sáng Tạo Hisui', region: 'hisui', chapter: 53, minLv: 95, maxLv: 97, biome: 'ruins', accent: '#FACC15', seed: 857, spawns: [sp(483, 96, 97, 1), sp(484, 96, 97, 1)] }),
    mkZone({ id: 'hisui_distortion_rift', name: 'Hisui Space-Time Rift', name_vi: 'Khe Nứt Không-Thời Gian Hisui', region: 'hisui', chapter: 53, minLv: 95, maxLv: 97, biome: 'ultra_space', accent: '#A855F7', seed: 858, spawns: [sp(487, 97, 97, 1), sp(493, 97, 97, 1)] }),
  ];

  distributeRegionalSpecies(zones.filter((z) => z.region === 'galar'), 810, 898, pokemonList);
  distributeRegionalSpecies(zones.filter((z) => z.region === 'hisui'), 899, 905, pokemonList);

  const portals: PortalLink[] = [
    mkLink('saffron_city', 'hammerlocke', 'Tàu Cao Tốc → Galar (Hammerlocke)', 'Tàu Cao Tốc → Kanto (Saffron)', { fromPos: [25, 22], toPos: [0, 12] }),
    mkLink('hammerlocke', 'galar_wild_area', 'Vùng Hoang Dã Galar Wild Area (Nam)', 'Hammerlocke', { fromPos: [15, 23], toPos: [15, 0] }),
    mkLink('galar_wild_area', 'motostoke', 'Thành Phố Motostoke', 'Galar Wild Area'),
    mkLink('motostoke', 'turffield', 'Turffield', 'Motostoke'),
    mkLink('turffield', 'hulbury', 'Cảng Hulbury', 'Turffield'),
    mkLink('motostoke', 'wedgehurst', 'Tàu Ray → Wedgehurst', 'Motostoke', { fromPos: [0, 12], toPos: [29, 12] }),
    mkLink('wedgehurst', 'postwick', 'Postwick', 'Wedgehurst'),
    mkLink('postwick', 'slumbering_weald', 'Rừng Slumbering Weald', 'Postwick', { fromPos: [15, 0], toPos: [15, 23] }),
    mkLink('wedgehurst', 'isle_of_armor', 'Taxi Bay → Đảo Giáp Trụ Isle of Armor', 'Wedgehurst', { fromPos: [15, 23], toPos: [15, 0] }),
    mkLink('wedgehurst', 'crown_tundra', 'Tàu Tuyết → Lãnh Nguyên Crown Tundra', 'Wedgehurst', { fromPos: [0, 12], toPos: [29, 12] }),
    mkLink('hammerlocke', 'stow_on_side', 'Stow-on-Side (Tây)', 'Hammerlocke', { fromPos: [0, 12], toPos: [29, 12] }),
    mkLink('stow_on_side', 'glimwood_tangle', 'Rừng Nấm Glimwood', 'Stow-on-Side'),
    mkLink('glimwood_tangle', 'ballonlea', 'Ballonlea', 'Rừng Glimwood'),
    mkLink('hammerlocke', 'circhester', 'Circhester (Đông)', 'Hammerlocke'),
    mkLink('circhester', 'spikemuth', 'Spikemuth', 'Circhester'),
    mkLink('hammerlocke', 'wyndon_stadium', 'Tàu Tốc Hành → Đấu Trường Wyndon (Bắc)', 'Hammerlocke', { fromPos: [15, 0], toPos: [15, 23] }),
    // Galar -> Hisui Space-Time Rift
    mkLink('crown_tundra', 'jubilife_village_hisui', 'Khe Nứt Thời Gian → Hisui (Làng Jubilife)', 'Trở Về Hiện Tại → Crown Tundra', { fromPos: [15, 0], toPos: [15, 23], reqQuestTo: 'MQ-G09' }),
    mkLink('jubilife_village_hisui', 'obsidian_fieldlands', 'Đồng Bằng Hắc Diện', 'Làng Jubilife'),
    mkLink('obsidian_fieldlands', 'crimson_mirelands', 'Đầm Lầy Đỏ Thẫm', 'Đồng Bằng Hắc Diện'),
    mkLink('crimson_mirelands', 'cobalt_coastlands', 'Bờ Biển Coban', 'Đầm Lầy Đỏ Thẫm'),
    mkLink('obsidian_fieldlands', 'coronet_highlands', 'Cao Nguyên Thần Sơn Coronet', 'Đồng Bằng Hắc Diện', { fromPos: [15, 0], toPos: [15, 23] }),
    mkLink('coronet_highlands', 'alabaster_icelands', 'Lãnh Nguyên Băng Tuyết Alabaster', 'Cao Nguyên Coronet'),
    mkLink('coronet_highlands', 'temple_of_sinnoh', 'Đền Thờ Sinnoh Cổ', 'Cao Nguyên Coronet', { fromPos: [0, 12], toPos: [29, 12] }),
    mkLink('temple_of_sinnoh', 'hisui_distortion_rift', 'Khe Nứt Thời Gian Volo', 'Đền Thờ Sinnoh', { fromPos: [15, 0], toPos: [15, 23] }),
  ];

  const npcs: NpcTrainerDef[] = [
    { id: 'npc_prof_magnolia', name: 'Giáo sư Magnolia & Sonia', title: 'Chuyên Gia Năng Lượng Dynamax Galar', zone_id: 'wedgehurst', x: 10, y: 10, facing: 'down', role: 'NPC_QUEST', reward_pokedollars: 0, dialogue_intro: 'Hạt Wishing Star tạo nên sức mạnh hóa khổng lồ Dynamax & Gigantamax tại các Đấu Trường Galar!', dialogue_win: 'Cố lên!', team: [] },
    { id: 'gym_milo', name: 'Thủ Lĩnh Milo', title: 'Turffield Stadium — Grass Badge (#1 Galar)', zone_id: 'turffield', x: 15, y: 6, facing: 'down', role: 'GYM_LEADER', badge: 'Galar Grass Badge', outfit_type: 'grass', reward_pokedollars: 18000, dialogue_intro: 'Nào cùng cảm nhận sức sống thảo nguyên Turffield với Vòng Dynamax Band!', dialogue_win: 'Quá tuyệt! Nhận lấy Dynamax Band & Grass Badge!', team: [mkMon(830, 88), mkMon(841, 89), mkMon(842, 89)] },
    { id: 'gym_nessa', name: 'Thủ Lĩnh Nessa', title: 'Hulbury Stadium — Water Badge (#2 Galar)', zone_id: 'hulbury', x: 15, y: 6, facing: 'down', role: 'GYM_LEADER', badge: 'Galar Water Badge', outfit_type: 'water', reward_pokedollars: 18500, dialogue_intro: 'Sóng trào Hulbury sẽ nhấn chìm đối thủ!', dialogue_win: 'Một trận thủy chiến mãn nhãn! Water Badge!', team: [mkMon(847, 89), mkMon(834, 90)] },
    { id: 'gym_kabu', name: 'Thủ Lĩnh Kabu', title: 'Motostoke Stadium — Fire Badge (#3 Galar)', zone_id: 'motostoke', x: 15, y: 6, facing: 'down', role: 'GYM_LEADER', badge: 'Galar Fire Badge', outfit_type: 'fire', reward_pokedollars: 19000, dialogue_intro: 'Lửa nhiệt huyết Motostoke không bao giờ tắt!', dialogue_win: 'Tuyệt vời! Fire Badge!', team: [mkMon(839, 90), mkMon(851, 91)] },
    { id: 'gym_bea', name: 'Thủ Lĩnh Bea / Allister', title: 'Stow-on-Side Stadium — Fighting Badge (#4 Galar)', zone_id: 'stow_on_side', x: 15, y: 6, facing: 'down', role: 'GYM_LEADER', badge: 'Galar Fighting Badge', outfit_type: 'fighting', reward_pokedollars: 19500, dialogue_intro: 'Võ đạo Galar kết hợp cùng Gigantamax Machamp!', dialogue_win: 'Sức mạnh đáng nể! Fighting Badge!', team: [mkMon(865, 91), mkMon(870, 91), mkMon(68, 92)] },
    { id: 'gym_opal', name: 'Thủ Lĩnh Opal', title: 'Ballonlea Stadium — Fairy Badge (#5 Galar)', zone_id: 'ballonlea', x: 15, y: 6, facing: 'down', role: 'GYM_LEADER', badge: 'Galar Fairy Badge', outfit_type: 'fairy', reward_pokedollars: 20000, dialogue_intro: 'Màu hồng rực rỡ chính là linh hồn của Ballonlea!', dialogue_win: 'Thật tao nhã! Fairy Badge!', team: [mkMon(858, 92), mkMon(869, 93)] },
    { id: 'gym_gordie', name: 'Thủ Lĩnh Gordie & Melony', title: 'Circhester Stadium — Rock Badge (#6 Galar)', zone_id: 'circhester', x: 15, y: 6, facing: 'down', role: 'GYM_LEADER', badge: 'Galar Rock Badge', outfit_type: 'rock', reward_pokedollars: 21000, dialogue_intro: 'Đá và Băng hòa quyện trên sân vận động Circhester!', dialogue_win: 'Rất ấn tượng! Rock Badge!', team: [mkMon(874, 92), mkMon(873, 93), mkMon(839, 93)] },
    { id: 'gym_piers', name: 'Thủ Lĩnh Piers', title: 'Spikemuth Street — Dark Badge (#7 Galar)', zone_id: 'spikemuth', x: 15, y: 6, facing: 'down', role: 'GYM_LEADER', badge: 'Galar Dark Badge', outfit_type: 'dark', reward_pokedollars: 21500, dialogue_intro: 'Không cần Dynamax, Spikemuth vẫn đánh bại cậu bằng âm nhạc thuần túy!', dialogue_win: 'Cậu thật đẳng cấp! Dark Badge!', team: [mkMon(862, 93), mkMon(861, 94)] },
    { id: 'gym_raihan', name: 'Thủ Lĩnh Raihan', title: 'Hammerlocke Stadium — Dragon Badge (#8 Galar)', zone_id: 'hammerlocke', x: 15, y: 6, facing: 'down', role: 'GYM_LEADER', badge: 'Galar Dragon Badge', outfit_type: 'dragon', reward_pokedollars: 23000, dialogue_intro: 'Đối thủ truyền kiếp của Leon đây! Chuẩn bị đón bão cát và Rồng Thép Duraludon!', dialogue_win: 'Cậu sẵn sàng thách thức Leon tại Wyndon rồi!', team: [mkMon(248, 93), mkMon(330, 94), mkMon(884, 95)] },
    { id: 'boss_rose_eternatus', name: 'Chủ Tịch Rose & Eternatus', title: 'Ngày Đen Tối — Hammerlocke Vault', zone_id: 'hammerlocke', x: 22, y: 12, facing: 'left', role: 'BOSS', reward_pokedollars: 25000, dialogue_intro: 'Nguồn năng lượng vô tận từ Eternatus sẽ cứu Galar ngàn năm tới!', dialogue_win: 'Eternatus đã bị phong ấn an toàn!', team: [mkMon(879, 93), mkMon(823, 94), mkMon(890, 95)] },
    { id: 'champion_leon_galar', name: 'Nhà Vô Địch Bất Bại Leon', title: 'Quán Quân Galar — Wyndon Stadium', zone_id: 'wyndon_stadium', x: 15, y: 5, facing: 'down', role: 'CHAMPION', reward_pokedollars: 45000, dialogue_intro: 'Chào mừng tới Wyndon! Hãy biến trận đấu hôm nay thành Thời Khắc Vô Địch Rực Cháy!', dialogue_win: 'KHÔNG THỂ TIN NỔI! Chuỗi bất bại của ta đã nhường chỗ cho Huyền Thoại Mới!', team: [mkMon(681, 94), mkMon(887, 95), mkMon(812, 95), mkMon(815, 95), mkMon(818, 95), mkMon(6, 96)] },
    { id: 'boss_volo_hisui', name: 'Học Giả Tối Cổ Volo (Hisui)', title: 'Kẻ Thách Thức Đấng Sáng Thế — Hisui Rift', zone_id: 'hisui_distortion_rift', x: 15, y: 5, facing: 'down', role: 'BOSS', reward_pokedollars: 50000, dialogue_intro: 'Chính ta đã xé toạc Khe Nứt Thời Gian để đoạt lấy Arceus! Hãy tiếp 6 đồng đội cổ đại + Giratina!', dialogue_win: 'Làm sao... ngay cả sức mạnh Cổ Đại cũng thua cậu sao?!', team: [mkMon(442, 95), mkMon(407, 95), mkMon(468, 96), mkMon(59, 96), mkMon(445, 96), mkMon(487, 97)] },
  ];

  const quests: QuestDef[] = [
    { id: 'MQ-G01', category: 'MAIN', chapter: 47, title: 'Khám Phá Galar & Giải Đấu Vòng Tròn Vô Địch', zone_id: 'wedgehurst', npc_giver: 'npc_prof_magnolia', prereq_quests: ['MQ-A09'], summary: 'Tới Galar gặp Giáo sư Magnolia và thắng Milo tại Turffield để mở khóa Dynamax Band!', objectives: [{ id: 'g01_1', type: 'TALK_NPC', target: 'npc_prof_magnolia', count: 1, description: 'Nói chuyện với Giáo sư Magnolia' }, { id: 'g01_2', type: 'DEFEAT_TRAINER', target: 'gym_milo', count: 1, description: 'Đánh bại Thủ Lĩnh Milo' }], rewards: { pokedollars: 22000, exp: 40000, region_unlock: 'galar', dynamax_band: true, badge: 'Galar Grass Badge', tms: ['TM87'] } },
    { id: 'MQ-G02', category: 'MAIN', chapter: 48, title: 'Cảng Hulbury, Lửa Motostoke & Cổ Thành Stow', zone_id: 'motostoke', npc_giver: 'gym_kabu', prereq_quests: ['MQ-G01'], summary: 'Giành trọn huy hiệu từ Nessa, Kabu và Bea.', objectives: [{ id: 'g02_1', type: 'DEFEAT_TRAINER', target: 'gym_nessa', count: 1, description: 'Đánh bại Nessa' }, { id: 'g02_2', type: 'DEFEAT_TRAINER', target: 'gym_kabu', count: 1, description: 'Đánh bại Kabu' }, { id: 'g02_3', type: 'DEFEAT_TRAINER', target: 'gym_bea', count: 1, description: 'Đánh bại Bea' }], rewards: { pokedollars: 28000, exp: 48000, badge: 'Galar Fire Badge', tms: ['TM88'] } },
    { id: 'MQ-G03', category: 'MAIN', chapter: 50, title: 'Ballonlea, Circhester, Spikemuth & Raihan', zone_id: 'hammerlocke', npc_giver: 'gym_raihan', prereq_quests: ['MQ-G02'], summary: 'Đánh bại 4 Thủ Lĩnh nửa sau Galar trước khi tới Đấu Trường Wyndon.', objectives: [{ id: 'g03_1', type: 'DEFEAT_TRAINER', target: 'gym_opal', count: 1, description: 'Đánh bại Opal' }, { id: 'g03_2', type: 'DEFEAT_TRAINER', target: 'gym_gordie', count: 1, description: 'Đánh bại Gordie' }, { id: 'g03_3', type: 'DEFEAT_TRAINER', target: 'gym_piers', count: 1, description: 'Đánh bại Piers' }, { id: 'g03_4', type: 'DEFEAT_TRAINER', target: 'gym_raihan', count: 1, description: 'Đánh bại Raihan' }], rewards: { pokedollars: 34000, exp: 55000, badge: 'Galar Dragon Badge', tutor_scrolls: ['TUTOR-48'] } },
    { id: 'MQ-G05', category: 'MAIN', chapter: 51, title: 'Ngăn Ngày Đen Tối & Hạ Nhà Vô Địch Leon', zone_id: 'wyndon_stadium', npc_giver: 'champion_leon_galar', prereq_quests: ['MQ-G03'], summary: 'Đánh bại Chủ Tịch Rose tại Hammerlocke và soán ngôi Quán Quân Bất Bại Leon!', objectives: [{ id: 'g05_1', type: 'DEFEAT_TRAINER', target: 'boss_rose_eternatus', count: 1, description: 'Đánh bại Chủ Tịch Rose' }, { id: 'g05_2', type: 'DEFEAT_TRAINER', target: 'champion_leon_galar', count: 1, description: 'Đánh bại Quán Quân Leon tại Wyndon' }], rewards: { pokedollars: 52000, bp: 300, exp: 68000, tms: ['TM89'], items: [{ item_id: 'scroll-of-darkness', qty: 1 }, { item_id: 'scroll-of-waters', qty: 1 }] } },
    { id: 'MQ-G09', category: 'MAIN', chapter: 53, title: 'Khe Nứt Cổ Đại Hisui — Quyết Đấu Volo', zone_id: 'hisui_distortion_rift', npc_giver: 'boss_volo_hisui', prereq_quests: ['MQ-G05'], summary: 'Bước qua Khe Nứt Thời Gian tại Crown Tundra tới vùng đất cổ Hisui (mở khóa Hisui) và đánh bại Volo!', objectives: [{ id: 'g09_1', type: 'VISIT_ZONE', target: 'jubilife_village_hisui', count: 1, description: 'Tới Làng Cổ Jubilife (Hisui)' }, { id: 'g09_2', type: 'DEFEAT_TRAINER', target: 'boss_volo_hisui', count: 1, description: 'Đánh bại Volo tại Khe Nứt Hisui' }], rewards: { pokedollars: 60000, bp: 350, exp: 75000, region_unlock: 'hisui', tms: ['TM90'], items: [{ item_id: 'peat-block', qty: 1 }] } },
    { id: 'SQ-G01', category: 'SIDE', chapter: 51, title: 'Thử Thách Võ Đường Isle of Armor & Vương Miện Calyrex', zone_id: 'isle_of_armor', npc_giver: 'npc_prof_magnolia', prereq_quests: ['MQ-G05'], summary: 'Khám phá Isle of Armor và Crown Tundra tìm kiếm Kubfu & Calyrex.', objectives: [{ id: 'sqg01_1', type: 'VISIT_ZONE', target: 'isle_of_armor', count: 1, description: 'Thăm Isle of Armor' }, { id: 'sqg01_2', type: 'VISIT_ZONE', target: 'crown_tundra', count: 1, description: 'Thăm Crown Tundra' }], rewards: { pokedollars: 30000, exp: 45000 } },
    { id: 'WE-25', category: 'WORLD_EVENT', chapter: 51, title: 'Co-op Raid Galar — Eternamax Eternatus', zone_id: 'hammerlocke', npc_giver: 'champion_leon_galar', prereq_quests: ['MQ-G05'], summary: 'World Raid Boss Galar: Eternatus Pressure Lv.98.', objectives: [{ id: 'we25_1', type: 'RAID_CLEAR', target: 'WE-25', count: 1, description: 'Hạ gục Raid Boss Eternatus Lv.98' }], rewards: { pokedollars: 46000, bp: 320, exp: 48000 } },
    { id: 'WE-26', category: 'WORLD_EVENT', chapter: 53, title: 'Co-op Raid Hisui — Calyrex & Vua Băng Tuyết', zone_id: 'crown_tundra', npc_giver: 'boss_volo_hisui', prereq_quests: ['MQ-G09'], summary: 'World Raid Boss Crown Tundra: Calyrex Unnerve Lv.98.', objectives: [{ id: 'we26_1', type: 'RAID_CLEAR', target: 'WE-26', count: 1, description: 'Hạ gục Raid Boss Calyrex Lv.98' }], rewards: { pokedollars: 46000, bp: 320, exp: 48000 } },
  ];

  const raidBosses: RaidBossDef[] = [
    { event_id: 'WE-25', name_vi: 'Eternatus Vô Cực Hạt Wishing Star (Galar)', species_id: 890, level: 98, hp_mult_4p: 12, hp_mult_12p: 36, shield_bars: 6, moves: ['eternabeam', 'dynamax-cannon', 'sludge-bomb', 'flamethrower'], ability: 'pressure', reward_emblems: 380, reward_bp: 320, featured_relics: ['RLC-POI-01', 'RLC-DRA-01'], featured_tm: 'TM89' },
    { event_id: 'WE-26', name_vi: 'Calyrex Bạch Vương Lãnh Nguyên (Galar)', species_id: 898, level: 98, hp_mult_4p: 12, hp_mult_12p: 36, shield_bars: 5, moves: ['astral-barrage', 'psychic', 'energy-ball', 'calm-mind'], ability: 'unnerve', reward_emblems: 380, reward_bp: 320, featured_relics: ['RLC-PSY-01', 'RLC-ICE-01'], featured_tm: 'TM90' },
  ];

  return { zones, portals, npcs, quests, raidBosses };
}
