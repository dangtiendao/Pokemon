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

export function buildKalosRegion(pokemonList: PokemonSpecies[]): RegionPack {
  const zones: ZoneBlueprint[] = [
    mkZone({ id: 'vaniville_town', name: 'Vaniville Town', name_vi: 'Thị Trấn Vaniville', region: 'kalos', chapter: 35, minLv: 75, maxLv: 79, biome: 'town', accent: '#EC4899', seed: 601, pokecenter: true, fly: true, spawns: [sp(650, 75, 77, 5), sp(653, 75, 77, 5), sp(656, 75, 77, 5), sp(659, 75, 78, 25), sp(661, 75, 78, 25)] }),
    mkZone({ id: 'santalune_forest', name: 'Santalune Forest', name_vi: 'Rừng Santalune', region: 'kalos', chapter: 35, minLv: 75, maxLv: 79, biome: 'forest', accent: '#22C55E', seed: 602, spawns: [sp(664, 75, 78, 20), sp(666, 76, 79, 12), sp(667, 75, 78, 16)] }),
    mkZone({ id: 'santalune_city', name: 'Santalune City', name_vi: 'Thành Phố Santalune', region: 'kalos', chapter: 35, minLv: 76, maxLv: 80, biome: 'town', accent: '#84CC16', seed: 603, pokecenter: true, pokemart: true, gymId: 'gym_viola', spawns: [sp(669, 76, 79, 20), sp(672, 76, 79, 18)] }),
    mkZone({ id: 'lumiose_city', name: 'Lumiose City', name_vi: 'Kinh Đô Ánh Sáng Lumiose', region: 'kalos', chapter: 36, minLv: 77, maxLv: 81, biome: 'city_metro', accent: '#3B82F6', seed: 604, pokecenter: true, pokemart: true, fly: true, gymId: 'gym_clemont', spawns: [sp(676, 77, 80, 18), sp(694, 77, 80, 16), sp(719, 81, 81, 1)] }),
    mkZone({ id: 'parfum_palace', name: 'Parfum Palace Gardens', name_vi: 'Cung Điện Parfum', region: 'kalos', chapter: 36, minLv: 77, maxLv: 81, biome: 'route', accent: '#FACC15', seed: 605, spawns: [sp(677, 77, 80, 18), sp(679, 77, 81, 14)] }),
    mkZone({ id: 'cyllage_city', name: 'Cyllage City', name_vi: 'Thành Phố Vách Đá Cyllage', region: 'kalos', chapter: 36, minLv: 78, maxLv: 82, biome: 'canyon', accent: '#B45309', seed: 606, pokecenter: true, pokemart: true, gymId: 'gym_grant', spawns: [sp(696, 78, 81, 12), sp(698, 78, 81, 12)] }),
    mkZone({ id: 'glittering_cave', name: 'Glittering Cave', name_vi: 'Hang Pha Lê Lấp Lánh', region: 'kalos', chapter: 37, minLv: 78, maxLv: 82, biome: 'cave', accent: '#A855F7', seed: 607, spawns: [sp(688, 78, 81, 16, { method: 'cave' }), sp(697, 79, 82, 8, { method: 'cave' }), sp(699, 79, 82, 8, { method: 'cave' })] }),
    mkZone({ id: 'geosenge_town', name: 'Geosenge Town', name_vi: 'Thị Trấn Đá Cổ Geosenge', region: 'kalos', chapter: 37, minLv: 79, maxLv: 83, biome: 'ruins', accent: '#DC2626', seed: 608, pokecenter: true, spawns: [sp(701, 79, 82, 16), sp(675, 79, 83, 14)] }),
    mkZone({ id: 'reflection_cave', name: 'Reflection Cave', name_vi: 'Hang Phản Chiếu Gương', region: 'kalos', chapter: 37, minLv: 79, maxLv: 83, biome: 'cave', accent: '#60A5FA', seed: 609, spawns: [sp(680, 79, 82, 14, { method: 'cave' }), sp(703, 79, 83, 14, { method: 'cave' })] }),
    mkZone({ id: 'shalour_city', name: 'Shalour City', name_vi: 'Thành Phố Hải Đăng Mega Shalour', region: 'kalos', chapter: 37, minLv: 80, maxLv: 84, biome: 'town', accent: '#F97316', seed: 610, pokecenter: true, pokemart: true, fly: true, gymId: 'gym_korrina', spawns: [sp(690, 80, 83, 15, { method: 'water' }), sp(692, 80, 83, 15, { method: 'water' })] }),
    mkZone({ id: 'tower_of_mastery', name: 'Tower of Mastery', name_vi: 'Tháp Tinh Thông Mega Kalos', region: 'kalos', chapter: 37, minLv: 80, maxLv: 84, biome: 'league', accent: '#F59E0B', seed: 611, spawns: [sp(681, 80, 84, 10), sp(700, 80, 84, 10)] }),
    mkZone({ id: 'coumarine_city', name: 'Coumarine City', name_vi: 'Thành Phố Cảng Xanh Coumarine', region: 'kalos', chapter: 38, minLv: 81, maxLv: 85, biome: 'town', accent: '#16A34A', seed: 612, pokecenter: true, pokemart: true, gymId: 'gym_ramos', spawns: [sp(673, 81, 84, 16), sp(658, 82, 85, 8)] }),
    mkZone({ id: 'kalos_power_plant', name: 'Kalos Badlands Power Plant', name_vi: 'Nhà Máy Điện Sa Mạc Kalos', region: 'kalos', chapter: 38, minLv: 81, maxLv: 85, biome: 'desert', accent: '#EAB308', seed: 613, spawns: [sp(695, 81, 84, 14), sp(721, 85, 85, 1)] }),
    mkZone({ id: 'laverre_city', name: 'Laverre City', name_vi: 'Thị Trấn Cổ Tích Laverre', region: 'kalos', chapter: 38, minLv: 82, maxLv: 86, biome: 'swamp', accent: '#F472B6', seed: 614, pokecenter: true, pokemart: true, fly: true, gymId: 'gym_valerie', spawns: [sp(682, 82, 85, 16), sp(684, 82, 85, 16), sp(702, 82, 86, 14)] }),
    mkZone({ id: 'frost_cavern', name: 'Frost Cavern', name_vi: 'Động Băng Giá Frost Cavern', region: 'kalos', chapter: 39, minLv: 83, maxLv: 87, biome: 'ice', accent: '#7DD3FC', seed: 615, spawns: [sp(712, 83, 86, 18, { weathers: SNOW_ONLY }), sp(713, 84, 87, 12)] }),
    mkZone({ id: 'anistar_city', name: 'Anistar City', name_vi: 'Thành Phố Đồng Hồ Mặt Trời Anistar', region: 'kalos', chapter: 39, minLv: 83, maxLv: 87, biome: 'city_metro', accent: '#8B5CF6', seed: 616, pokecenter: true, pokemart: true, gymId: 'gym_olympia', spawns: [sp(678, 83, 86, 16), sp(686, 83, 86, 16), sp(720, 87, 87, 1)] }),
    mkZone({ id: 'couriway_town', name: 'Couriway Town', name_vi: 'Thị Trấn Thác Nước Couriway', region: 'kalos', chapter: 39, minLv: 84, maxLv: 88, biome: 'water', accent: '#06B6D4', seed: 617, pokecenter: true, spawns: [sp(704, 84, 87, 14), sp(705, 85, 88, 10)] }),
    mkZone({ id: 'snowbelle_city', name: 'Snowbelle City', name_vi: 'Thành Phố Tuyết Rơi Snowbelle', region: 'kalos', chapter: 39, minLv: 84, maxLv: 88, biome: 'ice', accent: '#BAE6FD', seed: 618, pokecenter: true, pokemart: true, fly: true, gymId: 'gym_wulfric', spawns: [sp(713, 84, 88, 14), sp(714, 84, 87, 16)] }),
    mkZone({ id: 'pokemon_village', name: 'Pokémon Village & Team Flare HQ', name_vi: 'Thánh Địa Tự Do & Trụ Sở Team Flare', region: 'kalos', chapter: 40, minLv: 85, maxLv: 89, biome: 'forest', accent: '#DC2626', seed: 619, spawns: [sp(716, 88, 88, 1), sp(717, 88, 88, 1)] }),
    mkZone({ id: 'terminus_cave', name: 'Terminus Cave (Zygarde)', name_vi: 'Hang Tận Cùng Zygarde', region: 'kalos', chapter: 40, minLv: 85, maxLv: 89, biome: 'cave', accent: '#10B981', seed: 620, spawns: [sp(715, 86, 89, 12, { method: 'cave' }), sp(718, 89, 89, 1, { method: 'cave' })] }),
    mkZone({ id: 'kalos_victory_road', name: 'Kalos Victory Road', name_vi: 'Con Đường Chiến Thắng Kalos', region: 'kalos', chapter: 40, minLv: 85, maxLv: 89, biome: 'canyon', accent: '#6366F1', seed: 621, spawns: [sp(706, 86, 89, 8), sp(701, 85, 88, 14)] }),
    mkZone({ id: 'kalos_league', name: 'Kalos Radiant League', name_vi: 'Điện Liên Minh Hoàng Gia Kalos', region: 'kalos', chapter: 40, minLv: 86, maxLv: 89, biome: 'league', accent: '#FACC15', seed: 622, pokecenter: true, pokemart: true, fly: true, spawns: [sp(706, 86, 89, 8), sp(681, 86, 89, 10)] }),
  ];

  distributeRegionalSpecies(zones, 650, 721, pokemonList);

  const portals: PortalLink[] = [
    mkLink('celadon_city', 'lumiose_city', 'Chuyến Bay Quốc Tế → Kalos (Lumiose)', 'Chuyến Bay → Kanto (Celadon)', { fromPos: [4, 22], toPos: [0, 12] }),
    mkLink('lumiose_city', 'santalune_city', 'Route 4 → Santalune City', 'Lumiose City'),
    mkLink('santalune_city', 'santalune_forest', 'Rừng Santalune', 'Santalune City'),
    mkLink('santalune_forest', 'vaniville_town', 'Vaniville Town', 'Rừng Santalune'),
    mkLink('lumiose_city', 'parfum_palace', 'Cung Điện Parfum', 'Lumiose City', { fromPos: [15, 23], toPos: [15, 0] }),
    mkLink('parfum_palace', 'cyllage_city', 'Cyllage City', 'Cung Điện Parfum'),
    mkLink('cyllage_city', 'glittering_cave', 'Hang Glittering Cave', 'Cyllage City'),
    mkLink('cyllage_city', 'geosenge_town', 'Geosenge Town (Bắc)', 'Cyllage City', { fromPos: [15, 0], toPos: [15, 23] }),
    mkLink('geosenge_town', 'reflection_cave', 'Hang Reflection Cave', 'Geosenge Town'),
    mkLink('reflection_cave', 'shalour_city', 'Shalour City', 'Reflection Cave'),
    mkLink('shalour_city', 'tower_of_mastery', 'Tháp Tinh Thông Mega', 'Shalour City', { fromPos: [15, 0], toPos: [15, 23] }),
    mkLink('shalour_city', 'coumarine_city', 'Coumarine City', 'Shalour City'),
    mkLink('coumarine_city', 'kalos_power_plant', 'Nhà Máy Điện Sa Mạc Kalos', 'Coumarine City', { fromPos: [15, 23], toPos: [15, 0] }),
    mkLink('coumarine_city', 'laverre_city', 'Route 14 → Laverre City', 'Coumarine City'),
    mkLink('laverre_city', 'frost_cavern', 'Động Băng Frost Cavern', 'Laverre City', { fromPos: [15, 0], toPos: [15, 23] }),
    mkLink('laverre_city', 'anistar_city', 'Anistar City', 'Laverre City'),
    mkLink('anistar_city', 'couriway_town', 'Couriway Town', 'Anistar City'),
    mkLink('couriway_town', 'snowbelle_city', 'Snowbelle City', 'Couriway Town'),
    mkLink('couriway_town', 'terminus_cave', 'Hang Terminus Cave (Zygarde)', 'Couriway Town', { fromPos: [15, 23], toPos: [15, 0] }),
    mkLink('snowbelle_city', 'pokemon_village', 'Rừng Mê Cung → Pokémon Village', 'Snowbelle City', { fromPos: [0, 12], toPos: [29, 12] }),
    mkLink('snowbelle_city', 'kalos_victory_road', 'Kalos Victory Road', 'Snowbelle City'),
    mkLink('kalos_victory_road', 'kalos_league', 'Liên Minh Kalos', 'Victory Road Kalos'),
  ];

  const npcs: NpcTrainerDef[] = [
    { id: 'npc_prof_sycamore', name: 'Giáo sư Sycamore', title: 'Chuyên Gia Tiến Hóa Mega Kalos', zone_id: 'lumiose_city', x: 10, y: 10, facing: 'down', role: 'NPC_QUEST', reward_pokedollars: 0, dialogue_intro: 'Kalos là cái nôi của sức mạnh Tiến hóa Mega và những bí ẩn Ánh Sáng & Hủy Diệt!', dialogue_win: 'Rất tốt!', team: [] },
    { id: 'gym_viola', name: 'Thủ Lĩnh Viola', title: 'Santalune Gym — Bug Badge (#1 Kalos)', zone_id: 'santalune_city', x: 15, y: 6, facing: 'down', role: 'GYM_LEADER', badge: 'Bug Badge', outfit_type: 'bug', reward_pokedollars: 12000, dialogue_intro: 'Khoảnh khắc tuyệt đẹp qua ống kính máy ảnh — Bug Badge bắt đầu!', dialogue_win: 'Pha chụp ảnh chiến thắng tuyệt vời! Bug Badge!', team: [mkMon(284, 77), mkMon(666, 79)] },
    { id: 'gym_grant', name: 'Thủ Lĩnh Grant', title: 'Cyllage Gym — Cliff Badge (#2 Kalos)', zone_id: 'cyllage_city', x: 15, y: 6, facing: 'down', role: 'GYM_LEADER', badge: 'Cliff Badge', outfit_type: 'rock', reward_pokedollars: 12500, dialogue_intro: 'Leo vách đá Cyllage đòi hỏi sự kiên định!', dialogue_win: 'Đỉnh cao thực sự! Cliff Badge!', team: [mkMon(697, 80), mkMon(699, 80)] },
    { id: 'gym_korrina', name: 'Thủ Lĩnh Korrina', title: 'Shalour Gym — Rumble Badge (#3 Kalos)', zone_id: 'shalour_city', x: 15, y: 6, facing: 'down', role: 'GYM_LEADER', badge: 'Rumble Badge', outfit_type: 'fighting', reward_pokedollars: 13000, dialogue_intro: 'Người kế thừa Mega Evolution tại Tower of Mastery xuất chiến!', dialogue_win: 'Sức mạnh Mega hòa quyện tuyệt vời! Rumble Badge!', team: [mkMon(701, 81), mkMon(448, 83)] },
    { id: 'gym_ramos', name: 'Thủ Lĩnh Ramos', title: 'Coumarine Gym — Plant Badge (#4 Kalos)', zone_id: 'coumarine_city', x: 15, y: 6, facing: 'down', role: 'GYM_LEADER', badge: 'Plant Badge', outfit_type: 'grass', reward_pokedollars: 13500, dialogue_intro: 'Cây cổ thụ sâu rễ không ngại bão tố!', dialogue_win: 'Tràn đầy sinh khí! Plant Badge!', team: [mkMon(189, 82), mkMon(673, 84)] },
    { id: 'gym_clemont', name: 'Thủ Lĩnh Clemont', title: 'Lumiose Prism Tower — Voltage Badge (#5 Kalos)', zone_id: 'lumiose_city', x: 18, y: 8, facing: 'down', role: 'GYM_LEADER', badge: 'Voltage Badge', outfit_type: 'electric', reward_pokedollars: 14000, dialogue_intro: 'Tương lai thuộc về khoa học và Pokémon Điện!', dialogue_win: 'Tính toán chuẩn xác! Voltage Badge!', team: [mkMon(82, 82), mkMon(695, 84)] },
    { id: 'gym_valerie', name: 'Thủ Lĩnh Valerie', title: 'Laverre Gym — Fairy Badge (#6 Kalos)', zone_id: 'laverre_city', x: 15, y: 6, facing: 'down', role: 'GYM_LEADER', badge: 'Fairy Badge', outfit_type: 'fairy', reward_pokedollars: 14500, dialogue_intro: 'Nếu tôi có thể hóa thành Pokémon hệ Fairy thì thật tuyệt...', dialogue_win: 'Vẻ đẹp huyền ảo! Fairy Badge!', team: [mkMon(303, 83), mkMon(683, 84), mkMon(700, 85)] },
    { id: 'gym_olympia', name: 'Thủ Lĩnh Olympia', title: 'Anistar Gym — Psychic Badge (#7 Kalos)', zone_id: 'anistar_city', x: 15, y: 6, facing: 'down', role: 'GYM_LEADER', badge: 'Psychic Badge', outfit_type: 'psychic', reward_pokedollars: 15000, dialogue_intro: 'Định mệnh các vì sao đã soi sáng trận chiến hôm nay.', dialogue_win: 'Ánh sao chúc phúc cho cậu! Psychic Badge!', team: [mkMon(561, 84), mkMon(678, 86)] },
    { id: 'gym_wulfric', name: 'Thủ Lĩnh Wulfric', title: 'Snowbelle Gym — Iceberg Badge (#8 Kalos)', zone_id: 'snowbelle_city', x: 15, y: 6, facing: 'down', role: 'GYM_LEADER', badge: 'Iceberg Badge', outfit_type: 'ice', reward_pokedollars: 15500, dialogue_intro: 'Tảng băng trôi rắn chắc như tình đồng đội!', dialogue_win: 'Rất ấm áp và mạnh mẽ! Iceberg Badge!', team: [mkMon(460, 86), mkMon(713, 87)] },
    { id: 'boss_lysandre_flare', name: 'Thủ Lĩnh Lysandre (Team Flare)', title: 'Chủ Nhân Vũ Khí Tối Thượng — Kalos', zone_id: 'pokemon_village', x: 15, y: 8, facing: 'down', role: 'BOSS', reward_pokedollars: 19000, dialogue_intro: 'Để bảo toàn cái đẹp vĩnh cửu, thế giới phải được tái thiết bằng Vũ Khí Tối Thượng!', dialogue_win: 'Ánh sáng của Xerneas & Yveltal đã chọn cậu...', team: [mkMon(668, 86), mkMon(130, 87), mkMon(430, 87), mkMon(689, 88)] },
    { id: 'champion_diantha_kalos', name: 'Nhà Vô Địch Diantha', title: 'Minh Tinh & Quán Quân Kalos — Mega Gardevoir', zone_id: 'kalos_league', x: 15, y: 5, facing: 'down', role: 'CHAMPION', outfit_type: 'fairy', reward_pokedollars: 35000, dialogue_intro: 'Hãy cùng tạo nên khoảnh khắc tỏa sáng rực rỡ nhất tại Điện Hoàng Gia Kalos!', dialogue_win: 'Cậu thật chói lọi! Nhà Vô Địch mới của Kalos!', team: [mkMon(701, 86), mkMon(697, 87), mkMon(699, 87), mkMon(711, 88), mkMon(706, 88), mkMon(282, 89)] },
  ];

  const quests: QuestDef[] = [
    { id: 'MQ-K01', category: 'MAIN', chapter: 35, title: 'Đặt Chân Tới Kinh Đô Ánh Sáng Lumiose', zone_id: 'lumiose_city', npc_giver: 'npc_prof_sycamore', prereq_quests: ['MQ-U09'], summary: 'Tới Lumiose City gặp Giáo sư Sycamore và bắt đầu hành trình Kalos.', objectives: [{ id: 'k01_1', type: 'VISIT_ZONE', target: 'lumiose_city', count: 1, description: 'Tới Lumiose City' }, { id: 'k01_2', type: 'TALK_NPC', target: 'npc_prof_sycamore', count: 1, description: 'Gặp Giáo sư Sycamore' }], rewards: { pokedollars: 16000, exp: 30000, region_unlock: 'kalos', tms: ['TM79'] } },
    { id: 'MQ-K02', category: 'MAIN', chapter: 36, title: 'Bộ Ba Huy Hiệu Khởi Đầu Kalos', zone_id: 'shalour_city', npc_giver: 'gym_korrina', prereq_quests: ['MQ-K01'], summary: 'Thắng Viola, Grant và Korrina tại Tháp Tinh Thông Shalour.', objectives: [{ id: 'k02_1', type: 'DEFEAT_TRAINER', target: 'gym_viola', count: 1, description: 'Đánh bại Viola' }, { id: 'k02_2', type: 'DEFEAT_TRAINER', target: 'gym_grant', count: 1, description: 'Đánh bại Grant' }, { id: 'k02_3', type: 'DEFEAT_TRAINER', target: 'gym_korrina', count: 1, description: 'Đánh bại Korrina' }], rewards: { pokedollars: 22000, exp: 36000, badge: 'Rumble Badge', tms: ['TM80'] } },
    { id: 'MQ-K03', category: 'MAIN', chapter: 38, title: 'Cảng Xanh, Lăng Kính & Cổ Tích Laverre', zone_id: 'laverre_city', npc_giver: 'gym_valerie', prereq_quests: ['MQ-K02'], summary: 'Thắng Ramos, Clemont và Valerie lấy trọn 3 huy hiệu giữa Kalos.', objectives: [{ id: 'k03_1', type: 'DEFEAT_TRAINER', target: 'gym_ramos', count: 1, description: 'Đánh bại Ramos' }, { id: 'k03_2', type: 'DEFEAT_TRAINER', target: 'gym_clemont', count: 1, description: 'Đánh bại Clemont' }, { id: 'k03_3', type: 'DEFEAT_TRAINER', target: 'gym_valerie', count: 1, description: 'Đánh bại Valerie' }], rewards: { pokedollars: 26000, exp: 42000, badge: 'Fairy Badge', tutor_scrolls: ['TUTOR-44'] } },
    { id: 'MQ-K04', category: 'MAIN', chapter: 39, title: 'Vì Sao Anistar & Băng Sơn Snowbelle', zone_id: 'snowbelle_city', npc_giver: 'gym_wulfric', prereq_quests: ['MQ-K03'], summary: 'Chiến thắng Olympia và Wulfric để mở đường vào hang ổ Team Flare.', objectives: [{ id: 'k04_1', type: 'DEFEAT_TRAINER', target: 'gym_olympia', count: 1, description: 'Đánh bại Olympia' }, { id: 'k04_2', type: 'DEFEAT_TRAINER', target: 'gym_wulfric', count: 1, description: 'Đánh bại Wulfric' }], rewards: { pokedollars: 28000, exp: 46000, badge: 'Iceberg Badge', tms: ['TM81'] } },
    { id: 'MQ-K05', category: 'MAIN', chapter: 40, title: 'Ngăn Chặn Vũ Khí Tối Thượng Team Flare', zone_id: 'pokemon_village', npc_giver: 'boss_lysandre_flare', prereq_quests: ['MQ-K04'], summary: 'Đánh bại Thủ lĩnh Lysandre và bảo vệ cân bằng Kalos.', objectives: [{ id: 'k05_1', type: 'DEFEAT_TRAINER', target: 'boss_lysandre_flare', count: 1, description: 'Đánh bại Lysandre' }], rewards: { pokedollars: 32000, exp: 50000, tutor_scrolls: ['TUTOR-45'] } },
    { id: 'MQ-K09', category: 'MAIN', chapter: 40, title: 'Đăng Quang Liên Minh Hoàng Gia Kalos', zone_id: 'kalos_league', npc_giver: 'champion_diantha_kalos', prereq_quests: ['MQ-K05'], summary: 'Vượt Kalos Victory Road và đánh bại Nhà Vô Địch Diantha!', objectives: [{ id: 'k09_1', type: 'DEFEAT_TRAINER', target: 'champion_diantha_kalos', count: 1, description: 'Đánh bại Quán Quân Diantha' }], rewards: { pokedollars: 45000, bp: 260, exp: 58000, tms: ['TM82'], items: [{ item_id: 'whipped-dream', qty: 1 }, { item_id: 'sachet', qty: 1 }] } },
    { id: 'SQ-K01', category: 'SIDE', chapter: 40, title: 'Tế Bào Trật Tự Zygarde Tại Terminus Cave', zone_id: 'terminus_cave', npc_giver: 'npc_prof_sycamore', prereq_quests: ['MQ-K05'], summary: 'Thám hiểm Terminus Cave truy tìm thần giám hộ Zygarde.', objectives: [{ id: 'sqk01_1', type: 'VISIT_ZONE', target: 'terminus_cave', count: 1, description: 'Thám hiểm Terminus Cave' }], rewards: { pokedollars: 24000, exp: 32000 } },
    { id: 'WE-21', category: 'WORLD_EVENT', chapter: 40, title: 'Co-op Raid Kalos — Xerneas Rừng Ánh Sáng', zone_id: 'pokemon_village', npc_giver: 'champion_diantha_kalos', prereq_quests: ['MQ-K09'], summary: 'World Raid Boss Kalos: Xerneas Fairy Aura Lv.94.', objectives: [{ id: 'we21_1', type: 'RAID_CLEAR', target: 'WE-21', count: 1, description: 'Hạ gục Raid Boss Xerneas Lv.94' }], rewards: { pokedollars: 42000, bp: 280, exp: 40000 } },
    { id: 'WE-22', category: 'WORLD_EVENT', chapter: 40, title: 'Co-op Raid Kalos — Yveltal Kén Hủy Diệt', zone_id: 'terminus_cave', npc_giver: 'champion_diantha_kalos', prereq_quests: ['MQ-K09'], summary: 'World Raid Boss Kalos: Yveltal Dark Aura Lv.94.', objectives: [{ id: 'we22_1', type: 'RAID_CLEAR', target: 'WE-22', count: 1, description: 'Hạ gục Raid Boss Yveltal Lv.94' }], rewards: { pokedollars: 42000, bp: 280, exp: 40000 } },
  ];

  const raidBosses: RaidBossDef[] = [
    { event_id: 'WE-21', name_vi: 'Xerneas Ánh Sáng Vĩnh Cửu (Kalos)', species_id: 716, level: 94, hp_mult_4p: 12, hp_mult_12p: 36, shield_bars: 5, moves: ['moonblast', 'geomancy', 'thunderbolt', 'focus-blast'], ability: 'fairy-aura', reward_emblems: 340, reward_bp: 280, featured_relics: ['RLC-FAI-01', 'RLC-FAI-02'], featured_tm: 'TM81' },
    { event_id: 'WE-22', name_vi: 'Yveltal Cánh Đen Hủy Diệt (Kalos)', species_id: 717, level: 94, hp_mult_4p: 12, hp_mult_12p: 36, shield_bars: 5, moves: ['oblivion-wing', 'dark-pulse', 'heat-wave', 'sucker-punch'], ability: 'dark-aura', reward_emblems: 340, reward_bp: 280, featured_relics: ['RLC-DAR-01', 'RLC-FLY-01'], featured_tm: 'TM82' },
  ];

  return { zones, portals, npcs, quests, raidBosses };
}
