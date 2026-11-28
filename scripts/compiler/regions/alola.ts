import type { NpcTrainerDef, PokemonSpecies, QuestDef, RaidBossDef } from '../../../packages/game-data/src/types.ts';
import {
  DUSK_NIGHT,
  type PortalLink,
  type RegionPack,
  type ZoneBlueprint,
  distributeRegionalSpecies,
  mkLink,
  mkMon,
  mkZone,
  sp,
} from './regionHelpers.ts';

export function buildAlolaRegion(pokemonList: PokemonSpecies[]): RegionPack {
  const zones: ZoneBlueprint[] = [
    mkZone({ id: 'iki_town', name: 'Iki Town', name_vi: 'Làng Cổ Iki (Melemele)', region: 'alola', chapter: 41, minLv: 80, maxLv: 84, biome: 'island', accent: '#FACC15', seed: 701, pokecenter: true, fly: true, gymId: 'kahuna_hala', spawns: [sp(722, 80, 82, 5), sp(725, 80, 82, 5), sp(728, 80, 82, 5), sp(731, 80, 83, 22), sp(785, 84, 84, 1)] }),
    mkZone({ id: 'hauoli_city', name: "Hau'oli City", name_vi: 'Thành Phố Biển Hau\'oli', region: 'alola', chapter: 41, minLv: 80, maxLv: 84, biome: 'town', accent: '#38BDF8', seed: 702, pokecenter: true, pokemart: true, fly: true, spawns: [sp(734, 80, 83, 22), sp(736, 80, 83, 20), sp(742, 80, 84, 16)] }),
    mkZone({ id: 'melemele_meadow', name: 'Melemele Meadow', name_vi: 'Đồng Hoa Melemele', region: 'alola', chapter: 41, minLv: 81, maxLv: 85, biome: 'forest', accent: '#EC4899', seed: 703, spawns: [sp(741, 81, 84, 18), sp(743, 81, 85, 14)] }),
    mkZone({ id: 'ten_carat_hill', name: 'Ten Carat Hill', name_vi: 'Đồi Kim Cương Ten Carat', region: 'alola', chapter: 41, minLv: 81, maxLv: 85, biome: 'cave', accent: '#78716C', seed: 704, spawns: [sp(744, 81, 84, 18, { method: 'cave' }), sp(745, 82, 85, 12, { method: 'cave' })] }),
    mkZone({ id: 'heahea_city', name: "Heahea City", name_vi: 'Cảng Thành Phố Heahea (Akala)', region: 'alola', chapter: 42, minLv: 82, maxLv: 86, biome: 'island', accent: '#EC4899', seed: 705, pokecenter: true, pokemart: true, fly: true, spawns: [sp(746, 82, 85, 16, { method: 'water' }), sp(747, 82, 85, 14, { method: 'water' })] }),
    mkZone({ id: 'wela_volcano_park', name: 'Wela Volcano Park', name_vi: 'Công Viên Núi Lửa Wela', region: 'alola', chapter: 42, minLv: 82, maxLv: 86, biome: 'volcano', accent: '#EF4444', seed: 706, spawns: [sp(757, 82, 85, 18), sp(758, 83, 86, 12), sp(776, 83, 86, 10)] }),
    mkZone({ id: 'lush_jungle', name: 'Lush Jungle', name_vi: 'Rừng Nhiệt Đới Lush Jungle', region: 'alola', chapter: 42, minLv: 83, maxLv: 87, biome: 'forest', accent: '#16A34A', seed: 707, spawns: [sp(753, 83, 86, 18), sp(761, 83, 86, 18), sp(764, 83, 87, 12), sp(786, 87, 87, 1)] }),
    mkZone({ id: 'konikoni_city', name: "Konikoni City", name_vi: 'Cổ Trấn Ngọc Konikoni', region: 'alola', chapter: 42, minLv: 83, maxLv: 87, biome: 'town', accent: '#D97706', seed: 708, pokecenter: true, pokemart: true, gymId: 'kahuna_olivia', spawns: [sp(767, 83, 86, 16), sp(771, 83, 87, 14, { method: 'water' })] }),
    mkZone({ id: 'aether_paradise', name: 'Aether Paradise', name_vi: 'Đảo Nhân Tạo Aether Paradise', region: 'alola', chapter: 43, minLv: 84, maxLv: 88, biome: 'city_metro', accent: '#F8FAFC', seed: 709, pokecenter: true, pokemart: true, fly: true, spawns: [sp(772, 84, 88, 6), sp(773, 86, 88, 4), sp(789, 88, 88, 1)] }),
    mkZone({ id: 'malie_city', name: "Malie City", name_vi: 'Thành Phố Đông Phương Malie (Ula\'ula)', region: 'alola', chapter: 43, minLv: 85, maxLv: 89, biome: 'town', accent: '#DC2626', seed: 710, pokecenter: true, pokemart: true, fly: true, gymId: 'kahuna_nanu', spawns: [sp(775, 85, 88, 14), sp(777, 85, 88, 16)] }),
    mkZone({ id: 'mount_hokulani', name: 'Mount Hokulani Observatory', name_vi: 'Đài Thiên Văn Hokulani', region: 'alola', chapter: 43, minLv: 85, maxLv: 89, biome: 'canyon', accent: '#F59E0B', seed: 711, spawns: [sp(738, 85, 89, 14), sp(774, 85, 88, 16), sp(801, 89, 89, 1)] }),
    mkZone({ id: 'tapu_village', name: "Tapu Village & Abandoned Site", name_vi: 'Làng Tapu & Siêu Thị Bỏ Hoang', region: 'alola', chapter: 44, minLv: 86, maxLv: 90, biome: 'ruins', accent: '#9333EA', seed: 712, spawns: [sp(778, 86, 89, 14), sp(781, 86, 90, 12), sp(787, 90, 90, 1)] }),
    mkZone({ id: 'po_town', name: 'Po Town (Team Skull)', name_vi: 'Thị Trấn Mưa Gió Po Town', region: 'alola', chapter: 44, minLv: 86, maxLv: 90, biome: 'swamp', accent: '#475569', seed: 713, spawns: [sp(768, 87, 90, 12), sp(758, 86, 90, 14)] }),
    mkZone({ id: 'seafolk_village', name: 'Seafolk Village (Poni)', name_vi: 'Làng Thuyền Biển Poni', region: 'alola', chapter: 44, minLv: 87, maxLv: 91, biome: 'water', accent: '#0EA5E9', seed: 714, pokecenter: true, pokemart: true, fly: true, gymId: 'kahuna_hapu', spawns: [sp(779, 87, 90, 16, { method: 'water' }), sp(788, 91, 91, 1, { method: 'water' })] }),
    mkZone({ id: 'poni_meadow', name: 'Poni Meadow', name_vi: 'Thảo Nguyên Poni', region: 'alola', chapter: 45, minLv: 88, maxLv: 92, biome: 'route', accent: '#A855F7', seed: 715, spawns: [sp(760, 88, 91, 14), sp(763, 88, 91, 14), sp(802, 92, 92, 1)] }),
    mkZone({ id: 'vast_poni_canyon', name: 'Vast Poni Canyon', name_vi: 'Đại Hẻm Núi Poni', region: 'alola', chapter: 45, minLv: 88, maxLv: 92, biome: 'canyon', accent: '#B45309', seed: 716, spawns: [sp(782, 88, 91, 14), sp(783, 89, 92, 10), sp(784, 90, 92, 6)] }),
    mkZone({ id: 'altar_of_the_sunne', name: 'Altar of the Sunne & Moone', name_vi: 'Tế Đàn Nhật Nguyệt Alola', region: 'alola', chapter: 45, minLv: 89, maxLv: 93, biome: 'ruins', accent: '#F59E0B', seed: 717, spawns: [sp(791, 92, 92, 1), sp(792, 92, 92, 1)] }),
    mkZone({ id: 'ultra_megalopolis', name: 'Ultra Megalopolis', name_vi: 'Đại Đô Thị Ngoại Không Gian Ultra', region: 'alola', chapter: 46, minLv: 90, maxLv: 93, biome: 'ultra_space', accent: '#A855F7', seed: 718, pokecenter: true, spawns: [sp(800, 93, 93, 1), sp(803, 90, 92, 4), sp(807, 92, 92, 1)] }),
    mkZone({ id: 'ultra_space_wilds', name: 'Ultra Space Wilds', name_vi: 'Hoang Dã Siêu Không Gian (Ultra Beasts)', region: 'alola', chapter: 46, minLv: 90, maxLv: 93, biome: 'ultra_space', accent: '#D946EF', seed: 719, spawns: [sp(793, 90, 93, 4), sp(794, 90, 93, 4), sp(795, 90, 93, 4), sp(796, 90, 93, 4), sp(797, 90, 93, 4), sp(798, 90, 93, 4), sp(799, 90, 93, 4), sp(805, 90, 93, 3), sp(806, 90, 93, 3)] }),
    mkZone({ id: 'mount_lanakila', name: 'Mount Lanakila', name_vi: 'Đỉnh Tuyết Mount Lanakila', region: 'alola', chapter: 46, minLv: 90, maxLv: 93, biome: 'ice', accent: '#7DD3FC', seed: 720, spawns: [sp(740, 90, 93, 14), sp(770, 90, 93, 12)] }),
    mkZone({ id: 'alola_league', name: 'Alola League (Kukui)', name_vi: 'Liên Minh Đầu Tiên Alola', region: 'alola', chapter: 46, minLv: 90, maxLv: 93, biome: 'league', accent: '#F59E0B', seed: 721, pokecenter: true, pokemart: true, fly: true, spawns: [sp(784, 90, 93, 8), sp(809, 93, 93, 1)] }),
    mkZone({ id: 'battle_tree_alola', name: 'Battle Tree (Red & Blue)', name_vi: 'Cây Đại Chiến Battle Tree', region: 'alola', chapter: 46, minLv: 91, maxLv: 93, biome: 'forest', accent: '#10B981', seed: 722, pokecenter: true, spawns: [sp(778, 91, 93, 12), sp(768, 91, 93, 12)] }),
  ];

  distributeRegionalSpecies(zones, 722, 809, pokemonList);

  const portals: PortalLink[] = [
    mkLink('sevii_islands', 'hauoli_city', 'Phà Đại Dương → Alola (Hau\'oli)', 'Phà → Sevii Islands', { fromPos: [4, 22], toPos: [0, 12] }),
    mkLink('hauoli_city', 'iki_town', 'Iki Town', "Hau'oli City"),
    mkLink('hauoli_city', 'melemele_meadow', 'Đồng Hoa Melemele', "Hau'oli City", { fromPos: [15, 0], toPos: [15, 23] }),
    mkLink('hauoli_city', 'ten_carat_hill', 'Đồi Ten Carat', "Hau'oli City", { fromPos: [15, 23], toPos: [15, 0] }),
    mkLink('hauoli_city', 'heahea_city', 'Thuyền → Đảo Akala (Heahea)', 'Thuyền → Đảo Melemele', { fromPos: [25, 22], toPos: [0, 12] }),
    mkLink('heahea_city', 'wela_volcano_park', 'Núi Lửa Wela', 'Heahea City', { fromPos: [15, 0], toPos: [15, 23] }),
    mkLink('wela_volcano_park', 'lush_jungle', 'Rừng Lush Jungle', 'Wela Volcano'),
    mkLink('lush_jungle', 'konikoni_city', 'Konikoni City', 'Lush Jungle'),
    mkLink('heahea_city', 'aether_paradise', 'Phà Aether → Aether Paradise', 'Heahea City', { fromPos: [29, 6], toPos: [0, 12] }),
    mkLink('aether_paradise', 'malie_city', 'Đảo Ula\'ula (Malie City)', 'Aether Paradise'),
    mkLink('malie_city', 'mount_hokulani', 'Núi Hokulani', 'Malie City', { fromPos: [15, 0], toPos: [15, 23] }),
    mkLink('malie_city', 'tapu_village', 'Tapu Village', 'Malie City'),
    mkLink('tapu_village', 'po_town', 'Po Town (Team Skull)', 'Tapu Village', { fromPos: [0, 12], toPos: [29, 12] }),
    mkLink('tapu_village', 'mount_lanakila', 'Lên Đỉnh Mount Lanakila', 'Tapu Village', { fromPos: [15, 0], toPos: [15, 23] }),
    mkLink('mount_lanakila', 'alola_league', 'Liên Minh Alola', 'Mount Lanakila'),
    mkLink('aether_paradise', 'seafolk_village', 'Đảo Poni (Seafolk Village)', 'Aether Paradise', { fromPos: [15, 23], toPos: [15, 0] }),
    mkLink('seafolk_village', 'poni_meadow', 'Thảo Nguyên Poni', 'Seafolk Village'),
    mkLink('poni_meadow', 'vast_poni_canyon', 'Đại Hẻm Núi Poni', 'Poni Meadow'),
    mkLink('poni_meadow', 'battle_tree_alola', 'Battle Tree Alola', 'Poni Meadow', { fromPos: [15, 0], toPos: [15, 23], reqQuestTo: 'MQ-A09' }),
    mkLink('vast_poni_canyon', 'altar_of_the_sunne', 'Tế Đàn Nhật Nguyệt', 'Vast Poni Canyon'),
    mkLink('altar_of_the_sunne', 'ultra_megalopolis', 'Khe Nứt Ultra Wormhole → Ultra Megalopolis', 'Altar of the Sunne', { fromPos: [15, 0], toPos: [15, 23], reqQuestTo: 'MQ-A05' }),
    mkLink('ultra_megalopolis', 'ultra_space_wilds', 'Ultra Space Wilds', 'Ultra Megalopolis'),
  ];

  const npcs: NpcTrainerDef[] = [
    { id: 'npc_prof_kukui', name: 'Giáo sư Kukui', title: 'Người Sáng Lập Liên Minh Alola', zone_id: 'iki_town', x: 10, y: 10, facing: 'down', role: 'NPC_QUEST', reward_pokedollars: 0, dialogue_intro: 'Chào cậu tới quần đảo Alola! Ở đây các Đảo Chủ dùng Sức Mạnh Pha Lê Z-Move!', dialogue_win: 'Quá dữ dội!', team: [] },
    { id: 'kahuna_hala', name: 'Đảo Chủ Hala', title: 'Melemele Grand Trial — Fightinium-Z', zone_id: 'iki_town', x: 15, y: 6, facing: 'down', role: 'GYM_LEADER', badge: 'Melemele Stamp', outfit_type: 'fighting', reward_pokedollars: 15000, dialogue_intro: 'Hỡi lữ khách phương xa! Tiếp chiêu nắm đấm Đại Thử Thách Melemele!', dialogue_win: 'Võ đạo tuyệt vời! Hãy nhận lấy Vòng Z-Ring!', team: [mkMon(740, 82), mkMon(760, 83), mkMon(62, 83)] },
    { id: 'kahuna_olivia', name: 'Đảo Chủ Olivia', title: 'Akala Grand Trial — Rockium-Z', zone_id: 'konikoni_city', x: 15, y: 6, facing: 'down', role: 'GYM_LEADER', badge: 'Akala Stamp', outfit_type: 'rock', reward_pokedollars: 16000, dialogue_intro: 'Đá quý của Akala rắn chắc nhưng lấp lánh!', dialogue_win: 'Akala Stamp là của cậu!', team: [mkMon(745, 85), mkMon(476, 85), mkMon(774, 86)] },
    { id: 'boss_guzma_skull', name: 'Ông Trùm Guzma (Team Skull)', title: 'Hủy Diệt Toàn Bộ — Po Town', zone_id: 'po_town', x: 15, y: 8, facing: 'down', role: 'BOSS', reward_pokedollars: 16500, dialogue_intro: 'YA BOY GUZMA ĐÂY! Golisopod sẽ chém nát tất cả!', dialogue_win: 'Cái quái gì thế này?! Thua mất mặt rồi!', team: [mkMon(768, 88), mkMon(212, 88), mkMon(168, 87)] },
    { id: 'kahuna_nanu', name: 'Đảo Chủ Nanu', title: "Ula'ula Grand Trial — Darkinium-Z", zone_id: 'malie_city', x: 15, y: 6, facing: 'down', role: 'GYM_LEADER', badge: "Ula'ula Stamp", outfit_type: 'dark', reward_pokedollars: 17000, dialogue_intro: 'Chậc... phiền phức thật đấy, nhưng đừng hòng coi thường Ula\'ula.', dialogue_win: 'Cũng khá đấy. Cầm lấy Ula\'ula Stamp đi.', team: [mkMon(302, 88), mkMon(53, 88), mkMon(553, 89)] },
    { id: 'kahuna_hapu', name: 'Đảo Chủ Hapu', title: 'Poni Grand Trial — Groundium-Z', zone_id: 'seafolk_village', x: 15, y: 6, facing: 'down', role: 'GYM_LEADER', badge: 'Poni Stamp', outfit_type: 'ground', reward_pokedollars: 18000, dialogue_intro: 'Ta được Tapu Fini công nhận làm Đảo Chủ Poni! Tiếp chiêu Mudsdale!', dialogue_win: 'Mạch đất Poni chúc phúc cho cậu!', team: [mkMon(423, 89), mkMon(330, 90), mkMon(750, 91)] },
    { id: 'boss_lusamine_aether', name: 'Chủ Tịch Lusamine', title: 'Bí Ẩn Ultra Wormhole — Ultra Megalopolis', zone_id: 'aether_paradise', x: 15, y: 6, facing: 'down', role: 'BOSS', reward_pokedollars: 21000, dialogue_intro: 'Các Ultra Beast đẹp tuyệt trần! Không ai được phép chia cắt ta khỏi chúng!', dialogue_win: 'Ánh sáng của Necrozma và tình cảm chân thành đã thức tỉnh bà ấy...', team: [mkMon(36, 87), mkMon(760, 88), mkMon(780, 88), mkMon(793, 90)] },
    { id: 'champion_kukui_alola', name: 'Nhà Vô Địch Giáo Sư Kukui', title: 'Quán Quân Đầu Tiên Alola — Mount Lanakila', zone_id: 'alola_league', x: 15, y: 5, facing: 'down', role: 'CHAMPION', reward_pokedollars: 38000, dialogue_intro: 'Đây chính là đỉnh cao của Alola! Cho tôi xem Tuyệt Kỹ Z-Move mạnh nhất của cậu đi!', dialogue_win: 'VÔ ĐỊCH ALOLA ĐẦU TIÊN TRONG LỊCH SỬ! Chúc mừng cậu!', team: [mkMon(745, 91), mkMon(738, 91), mkMon(766, 92), mkMon(143, 92), mkMon(724, 92), mkMon(727, 93)] },
    { id: 'legendary_necrozma', name: 'Necrozma', title: 'Lăng Kính Hắc Ám — Ultra Megalopolis', zone_id: 'ultra_megalopolis', x: 15, y: 5, facing: 'down', role: 'LEGENDARY', reward_pokedollars: 0, dialogue_intro: 'Gyuuuooh! Ánh sáng chói lòa rực rỡ từ Ultra Necrozma!', dialogue_win: 'Ánh sáng Alola được bảo toàn!', team: [mkMon(800, 93)] },
  ];

  const quests: QuestDef[] = [
    { id: 'MQ-A01', category: 'MAIN', chapter: 41, title: 'Chào Mừng Tới Quần Đảo Alola & Đảo Chủ Hala', zone_id: 'iki_town', npc_giver: 'npc_prof_kukui', prereq_quests: ['MQ-K09'], summary: 'Tới Hau\'oli và Iki Town gặp Kukui, hoàn thành Đại Thử Thách của Đảo Chủ Hala để mở khóa Vòng Z-Ring!', objectives: [{ id: 'a01_1', type: 'TALK_NPC', target: 'npc_prof_kukui', count: 1, description: 'Nói chuyện với Giáo sư Kukui' }, { id: 'a01_2', type: 'DEFEAT_TRAINER', target: 'kahuna_hala', count: 1, description: 'Đánh bại Đảo Chủ Hala' }], rewards: { pokedollars: 18000, exp: 34000, region_unlock: 'alola', z_ring: true, z_crystal: 'fightinium-z', badge: 'Melemele Stamp', tms: ['TM83'] } },
    { id: 'MQ-A02', category: 'MAIN', chapter: 42, title: 'Đại Thử Thách Akala — Olivia', zone_id: 'konikoni_city', npc_giver: 'kahuna_olivia', prereq_quests: ['MQ-A01'], summary: 'Vượt Núi lửa Wela, Rừng Lush và thắng Đảo Chủ Olivia tại Konikoni.', objectives: [{ id: 'a02_1', type: 'VISIT_ZONE', target: 'wela_volcano_park', count: 1, description: 'Thăm Công viên Núi lửa Wela' }, { id: 'a02_2', type: 'DEFEAT_TRAINER', target: 'kahuna_olivia', count: 1, description: 'Đánh bại Đảo Chủ Olivia' }], rewards: { pokedollars: 22000, exp: 38000, z_crystal: 'rockium-z', badge: 'Akala Stamp', tms: ['TM84'] } },
    { id: 'MQ-A03', category: 'MAIN', chapter: 43, title: 'Đảo Aether Paradise & Đội Đầu Lâu Team Skull', zone_id: 'malie_city', npc_giver: 'kahuna_nanu', prereq_quests: ['MQ-A02'], summary: 'Dẹp loạn Guzma tại Po Town, đối đầu Lusamine và vượt qua Đảo Chủ Nanu.', objectives: [{ id: 'a03_1', type: 'DEFEAT_TRAINER', target: 'boss_guzma_skull', count: 1, description: 'Đánh bại Guzma tại Po Town' }, { id: 'a03_2', type: 'DEFEAT_TRAINER', target: 'boss_lusamine_aether', count: 1, description: 'Đánh bại Lusamine tại Aether Paradise' }, { id: 'a03_3', type: 'DEFEAT_TRAINER', target: 'kahuna_nanu', count: 1, description: 'Đánh bại Đảo Chủ Nanu' }], rewards: { pokedollars: 28000, exp: 44000, z_crystal: 'darkinium-z', badge: "Ula'ula Stamp", tutor_scrolls: ['TUTOR-46'] } },
    { id: 'MQ-A05', category: 'MAIN', chapter: 45, title: 'Tế Đàn Nhật Nguyệt & Ultra Megalopolis', zone_id: 'vast_poni_canyon', npc_giver: 'kahuna_hapu', prereq_quests: ['MQ-A03'], summary: 'Thắng Đảo Chủ Hapu, băng qua Hẻm Núi Poni bước vào Khe Nứt Ultra Wormhole đối đầu Necrozma.', objectives: [{ id: 'a05_1', type: 'DEFEAT_TRAINER', target: 'kahuna_hapu', count: 1, description: 'Đánh bại Đảo Chủ Hapu' }, { id: 'a05_2', type: 'VISIT_ZONE', target: 'altar_of_the_sunne', count: 1, description: 'Lên Tế Đàn Nhật Nguyệt' }], rewards: { pokedollars: 32000, exp: 50000, z_crystal: 'groundium-z', badge: 'Poni Stamp', tms: ['TM85'] } },
    { id: 'MQ-A09', category: 'MAIN', chapter: 46, title: 'Quán Quân Đầu Tiên Alola — Mount Lanakila', zone_id: 'alola_league', npc_giver: 'champion_kukui_alola', prereq_quests: ['MQ-A05'], summary: 'Làm dịu Necrozma tại Ultra Megalopolis và đánh bại Nhà Vô Địch Kukui trên Đỉnh Lanakila!', objectives: [{ id: 'a09_1', type: 'DEFEAT_TRAINER', target: 'legendary_necrozma', count: 1, description: 'Chạm trán Necrozma' }, { id: 'a09_2', type: 'DEFEAT_TRAINER', target: 'champion_kukui_alola', count: 1, description: 'Đánh bại Quán Quân Kukui' }], rewards: { pokedollars: 48000, bp: 280, exp: 60000, z_crystal: 'electrium-z', tms: ['TM86'], tutor_scrolls: ['TUTOR-47'] } },
    { id: 'SQ-A01', category: 'SIDE', chapter: 46, title: 'Thám Hiểm Hoang Dã Ultra Space Wilds', zone_id: 'ultra_space_wilds', npc_giver: 'npc_prof_kukui', prereq_quests: ['MQ-A05'], summary: 'Khám phá vùng đất các Ultra Beast và săn tìm Ngoại Hình Pha Lê Z.', objectives: [{ id: 'sqa01_1', type: 'VISIT_ZONE', target: 'ultra_space_wilds', count: 1, description: 'Bước vào Ultra Space Wilds' }], rewards: { pokedollars: 26000, exp: 36000, z_crystal: 'psychium-z' } },
    { id: 'WE-23', category: 'WORLD_EVENT', chapter: 46, title: 'Co-op Raid Alola — Ultra Necrozma Thiên Quang', zone_id: 'ultra_megalopolis', npc_giver: 'champion_kukui_alola', prereq_quests: ['MQ-A09'], summary: 'World Raid Boss Alola: Necrozma Prism Armor Lv.96.', objectives: [{ id: 'we23_1', type: 'RAID_CLEAR', target: 'WE-23', count: 1, description: 'Hạ gục Raid Boss Necrozma Lv.96' }], rewards: { pokedollars: 44000, bp: 300, exp: 42000 } },
    { id: 'WE-24', category: 'WORLD_EVENT', chapter: 46, title: 'Co-op Raid Alola — Solgaleo & Lunala Hộ Pháp', zone_id: 'altar_of_the_sunne', npc_giver: 'kahuna_hapu', prereq_quests: ['MQ-A09'], summary: 'World Raid Boss Alola: Solgaleo Full Metal Body Lv.95.', objectives: [{ id: 'we24_1', type: 'RAID_CLEAR', target: 'WE-24', count: 1, description: 'Hạ gục Raid Boss Solgaleo Lv.95' }], rewards: { pokedollars: 42000, bp: 290, exp: 40000 } },
  ];

  const raidBosses: RaidBossDef[] = [
    { event_id: 'WE-23', name_vi: 'Ultra Necrozma Thiên Quang (Alola)', species_id: 800, level: 96, hp_mult_4p: 12, hp_mult_12p: 36, shield_bars: 5, moves: ['photon-geyser', 'prismatic-laser', 'dragon-pulse', 'heat-wave'], ability: 'prism-armor', reward_emblems: 360, reward_bp: 300, featured_relics: ['RLC-PSY-01', 'RLC-DRA-01'], featured_tm: 'TM85' },
    { event_id: 'WE-24', name_vi: 'Solgaleo Nhật Thần (Alola)', species_id: 791, level: 95, hp_mult_4p: 12, hp_mult_12p: 36, shield_bars: 5, moves: ['sunsteel-strike', 'flare-blitz', 'earthquake', 'morning-sun'], ability: 'full-metal-body', reward_emblems: 350, reward_bp: 290, featured_relics: ['RLC-STE-01', 'RLC-FIR-01'], featured_tm: 'TM86' },
  ];

  return { zones, portals, npcs, quests, raidBosses };
}
