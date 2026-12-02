import type {
  BattleRelicDef,
  CosmeticDef,
  HeldItemDef,
  MegaEvolutionDef,
  OutfitSetDef,
  PokeBallDef,
  PokemonType,
  ShopItemDef,
  SpecialOutfitDef,
  TMDef,
  ZCrystalDef,
} from '../../packages/game-data/src/types.ts';

export const TYPE_META_18: Record<PokemonType, { name_vi: string; color: string }> = {
  normal: { name_vi: 'Thường', color: '#A8A77A' },
  fire: { name_vi: 'Lửa', color: '#EE8130' },
  water: { name_vi: 'Nước', color: '#6390F0' },
  grass: { name_vi: 'Cỏ', color: '#7AC74C' },
  electric: { name_vi: 'Điện', color: '#F7D02C' },
  ice: { name_vi: 'Băng', color: '#96D9D6' },
  fighting: { name_vi: 'Giác Đấu', color: '#C22E28' },
  poison: { name_vi: 'Độc', color: '#A33EA1' },
  ground: { name_vi: 'Đất', color: '#E2BF65' },
  flying: { name_vi: 'Bay', color: '#A98FF3' },
  psychic: { name_vi: 'Tâm Linh', color: '#F95587' },
  bug: { name_vi: 'Côn Trùng', color: '#A6B91A' },
  rock: { name_vi: 'Đá', color: '#B6A136' },
  ghost: { name_vi: 'Ma', color: '#735797' },
  dragon: { name_vi: 'Rồng', color: '#6F35FC' },
  dark: { name_vi: 'Bóng Tối', color: '#705746' },
  steel: { name_vi: 'Thép', color: '#B7B7CE' },
  fairy: { name_vi: 'Tiên', color: '#D685AD' },
};

export const OUTFIT_SETS_18: OutfitSetDef[] = [
  {
    id: 'outfit-normal',
    type: 'normal',
    name_vi: 'Bộ Lữ Khách Nguyên Bản',
    bonus_gear_2pc: 1.15,
    set_2pc_desc: '+15% tỷ lệ bắt Hệ Normal (1.15x); +15% EXP PvE Normal; giảm 20% thể lực chạy.',
    set_4pc_desc: 'Mở Bí cảnh Thảo Nguyên Tinh Khiết; +20% rơi vật phẩm Pickup; +25% Hidden Ability & +1 roll Alpha/Shiny.',
    biome_immunity: 'Không tiêu hao thể lực chạy đường dài',
    pieces: [
      { id: 'outfit-normal-head', slot: 'HEAD', name_vi: 'Mũ Lưỡi Trai Khởi Hành' },
      { id: 'outfit-normal-body', slot: 'BODY', name_vi: 'Áo Khoác Vải Bố Kanto' },
      { id: 'outfit-normal-legs', slot: 'LEGS_BOOTS', name_vi: 'Quần Túi Hộp & Giày Chạy Bộ Đệm Khí' },
      { id: 'outfit-normal-cloak', slot: 'ACCESSORY_CLOAK', name_vi: 'Khăn Choàng Đa Năng & Ba Lô Dã Ngoại' },
    ],
    source_hint: 'MQ-01, SQ-01, SQ-08, SQ-09, MQ-24, RQ-02, RQ-04',
  },
  {
    id: 'outfit-fire',
    type: 'fire',
    name_vi: 'Bộ Tiên Phong Dung Nham',
    bonus_gear_2pc: 1.18,
    set_2pc_desc: '+18% tỷ lệ bắt Hệ Fire (1.18x); +20% tốc độ ấp trứng với Flame Body; +15% sản lượng quặng núi lửa.',
    set_4pc_desc: 'Miễn Sốc Nhiệt & Bỏng Môi Trường; mở Bí cảnh Lõi Hỏa Diệm; +25% Hidden Ability & +1 roll Alpha/Shiny dưới Nắng Gắt.',
    biome_immunity: 'Miễn nhiễm Sốc Nhiệt & Bỏng Môi Trường (Mt. Ember / Cinnabar)',
    pieces: [
      { id: 'outfit-fire-head', slot: 'HEAD', name_vi: 'Mũ Kính Bảo Hộ Chống Khói Tro' },
      { id: 'outfit-fire-body', slot: 'BODY', name_vi: 'Áo Giáp Dệt Sợi Bazan Cách Nhiệt' },
      { id: 'outfit-fire-legs', slot: 'LEGS_BOOTS', name_vi: 'Quần Bọc Hợp Kim & Ủng Đi Tro Nóng' },
      { id: 'outfit-fire-cloak', slot: 'ACCESSORY_CLOAK', name_vi: 'Áo Choàng Tro Tàn Phát Quang' },
    ],
    source_hint: 'MQ-18, MQ-19 (Blaine), MQ-25, SQ-22, WE-02 (Moltres)',
  },
  {
    id: 'outfit-water',
    type: 'water',
    name_vi: 'Bộ Kình Ngư Triều Dâng',
    bonus_gear_2pc: 1.18,
    set_2pc_desc: '+18% tỷ lệ bắt Hệ Water (1.18x); +25% tốc độ Surf & Dive; +20% cá hiếm Super Rod.',
    set_4pc_desc: 'Miễn Áp Suất Đáy Biển & Hết Dưỡng Khí; mở Rãnh Biển Seafoam & Tanoby; +25% Hidden Ability & +1 roll Alpha/Shiny.',
    biome_immunity: 'Miễn nhiễm Áp Suất Đáy Biển & Hết Dưỡng Khí',
    pieces: [
      { id: 'outfit-water-head', slot: 'HEAD', name_vi: 'Mặt Nạ Dưỡng Khí Áp Suất Cao' },
      { id: 'outfit-water-body', slot: 'BODY', name_vi: 'Áo Lặn Vảy Lam Kháng Áp' },
      { id: 'outfit-water-legs', slot: 'LEGS_BOOTS', name_vi: 'Quần Lặn Khí Động & Chân Vịt Cơ Khí' },
      { id: 'outfit-water-cloak', slot: 'ACCESSORY_CLOAK', name_vi: 'Áo Choàng Sóng Bạc Tỏa Sương' },
    ],
    source_hint: 'MQ-07 (Misty), SQ-03, SQ-06, SQ-11, SQ-24, WE-05',
  },
  {
    id: 'outfit-grass',
    type: 'grass',
    name_vi: 'Bộ Hiền Giả Rừng Xanh',
    bonus_gear_2pc: 1.18,
    set_2pc_desc: '+18% tỷ lệ bắt Hệ Grass (1.18x); x2 sản lượng hái Berry & thảo dược; giảm 50% tầm phát hiện trong cỏ cao.',
    set_4pc_desc: 'Miễn Mê Cung Gai Độc & Bào Tử Gây Mê; mở Thánh Địa Cổ Mộc; +25% Hidden Ability & +1 roll Alpha/Shiny.',
    biome_immunity: 'Miễn nhiễm Mê Cung Gai Độc & Bào Tử Gây Mê',
    pieces: [
      { id: 'outfit-grass-head', slot: 'HEAD', name_vi: 'Mũ Lá Rừng Đan Dây Leo' },
      { id: 'outfit-grass-body', slot: 'BODY', name_vi: 'Áo Choàng Thân Mộc Bện Thảo Dược' },
      { id: 'outfit-grass-legs', slot: 'LEGS_BOOTS', name_vi: 'Quần Rừng Chống Gai & Ủng Rễ Cây' },
      { id: 'outfit-grass-cloak', slot: 'ACCESSORY_CLOAK', name_vi: 'Đai Bình Thu Thập Bào Tử & Hoa Tươi' },
    ],
    source_hint: 'MQ-08, MQ-12 (Erika), MQ-26, RQ-03, SQ-19',
  },
  {
    id: 'outfit-electric',
    type: 'electric',
    name_vi: 'Bộ Kỹ Sư Xung Điện',
    bonus_gear_2pc: 1.18,
    set_2pc_desc: '+18% tỷ lệ bắt Hệ Electric (1.18x); +20% tốc độ chạy/xe đạp điện; -20% hồi chiêu Alpha Radar.',
    set_4pc_desc: 'Miễn Từ Trường Nhiễu Loạn & Sét Môi Trường; mở Lò Phản Ứng Cao Thế Power Plant; +25% HA & +1 roll trong Giông Sét.',
    biome_immunity: 'Miễn nhiễm Từ Trường Nhiễu Loạn & Sét Môi Trường',
    pieces: [
      { id: 'outfit-electric-head', slot: 'HEAD', name_vi: 'Tai Nghe Cách Điện & Kính Đo Tần Số' },
      { id: 'outfit-electric-body', slot: 'BODY', name_vi: 'Áo Giáp Cao Su Tổng Hợp Dẫn Tụ' },
      { id: 'outfit-electric-legs', slot: 'LEGS_BOOTS', name_vi: 'Quần Nối Đất & Giày Chống Tĩnh Điện' },
      { id: 'outfit-electric-cloak', slot: 'ACCESSORY_CLOAK', name_vi: 'Cuộn Cảm Tesla Sau Lưng' },
    ],
    source_hint: 'MQ-03, MQ-09 (Lt. Surge), MQ-28, SQ-04, SQ-14, SQ-23, WE-02/05',
  },
  {
    id: 'outfit-ice',
    type: 'ice',
    name_vi: 'Bộ Hộ Vệ Băng Hà',
    bonus_gear_2pc: 1.18,
    set_2pc_desc: '+18% tỷ lệ bắt Hệ Ice (1.18x); chống trơn trượt 100% sàn băng; +20% tầm nhìn Bão Tuyết.',
    set_4pc_desc: 'Miễn Cóng Lạnh (Hypothermia); mở Đỉnh Băng Phong Ấn Seafoam & Icefall; +25% HA & +1 roll khi Tuyết rơi.',
    biome_immunity: 'Miễn nhiễm Cóng Lạnh (Hypothermia) & Trơn Trượt Băng',
    pieces: [
      { id: 'outfit-ice-head', slot: 'HEAD', name_vi: 'Mũ Trùm Lông Tuyết & Kính Chống Chói Băng' },
      { id: 'outfit-ice-body', slot: 'BODY', name_vi: 'Áo Khoác Giữ Nhiệt Lõi Pha Lê' },
      { id: 'outfit-ice-legs', slot: 'LEGS_BOOTS', name_vi: 'Quần Lót Nỉ & Giày Đinh Bám Băng' },
      { id: 'outfit-ice-cloak', slot: 'ACCESSORY_CLOAK', name_vi: 'Khăn Choàng Tuyết Kết Tinh' },
    ],
    source_hint: 'SQ-11, MQ-22 (Lorelei), MQ-27, SQ-21, WE-02/08',
  },
  {
    id: 'outfit-fighting',
    type: 'fighting',
    name_vi: 'Bộ Võ Sư Cực Đạo',
    bonus_gear_2pc: 1.18,
    set_2pc_desc: '+18% tỷ lệ bắt Hệ Fighting (1.18x); +20% điểm EV tập luyện PvE; +50% tốc độ đập đá Rock Smash.',
    set_4pc_desc: 'Miễn Kiệt Sức Địa Hình Dốc Đứng; mở Đỉnh Thử Thách Chiến Thần; +25% Hidden Ability & +1 roll Alpha/Shiny.',
    biome_immunity: 'Miễn nhiễm Kiệt Sức Địa Hình Dốc Đứng',
    pieces: [
      { id: 'outfit-fighting-head', slot: 'HEAD', name_vi: 'Băng Đô Ý Chí Bất Khuất' },
      { id: 'outfit-fighting-body', slot: 'BODY', name_vi: 'Võ Phục Khâu Sợi Cương Thiết' },
      { id: 'outfit-fighting-legs', slot: 'LEGS_BOOTS', name_vi: 'Quần Võ Rộng & Giày Vải Đế Bám' },
      { id: 'outfit-fighting-cloak', slot: 'ACCESSORY_CLOAK', name_vi: 'Đai Lưng Bậc Thầy & Băng Quấn Tay Hào Khí' },
    ],
    source_hint: 'SQ-10 (Fighting Dojo), MQ-21, MQ-22 (Bruno), SQ-20',
  },
  {
    id: 'outfit-poison',
    type: 'poison',
    name_vi: 'Bộ Giả Kim Độc Vụ',
    bonus_gear_2pc: 1.18,
    set_2pc_desc: '+18% tỷ lệ bắt Hệ Poison (1.18x); giảm 50% độc tố bản đồ; +25% sản lượng chế thuốc giải/hồi máu.',
    set_4pc_desc: 'Miễn Đầm Lầy Axit & Khí Độc Hầm Mỏ; mở Hầm Cống Cổ Fuchsia; +25% Hidden Ability & +1 roll tại đầm lầy.',
    biome_immunity: 'Miễn nhiễm Đầm Lầy Axit & Khí Độc Hầm Mỏ',
    pieces: [
      { id: 'outfit-poison-head', slot: 'HEAD', name_vi: 'Mặt Nạ Lọc Khí Độc Mỏ Hạc' },
      { id: 'outfit-poison-body', slot: 'BODY', name_vi: 'Áo Choàng Da Kháng Ăn Mòn' },
      { id: 'outfit-poison-legs', slot: 'LEGS_BOOTS', name_vi: 'Quần Bọc Màng Chống Thấm & Ủng Đầm Lầy' },
      { id: 'outfit-poison-cloak', slot: 'ACCESSORY_CLOAK', name_vi: 'Giá Ống Nghiệm Huyết Thanh & Khăn Phủ Vai' },
    ],
    source_hint: 'MQ-14 (Koga), WE-03 (Mega Gengar), WE-11 (Rocket Siege)',
  },
  {
    id: 'outfit-ground',
    type: 'ground',
    name_vi: 'Bộ Du Mục Sa Mạc',
    bonus_gear_2pc: 1.18,
    set_2pc_desc: '+18% tỷ lệ bắt Hệ Ground (1.18x); Itemfinder thụ động bán kính 15m; +20% đào Hóa thạch & Mảnh Sao.',
    set_4pc_desc: 'Miễn Cát Lún & Giảm Tầm Nhìn Bão Cát PvE; mở Địa Cung Hầm Mỏ Diglett Sâu; +25% HA & +1 roll trong Bão Cát.',
    biome_immunity: 'Miễn nhiễm Cát Lún & Giảm Tầm Nhìn Bão Cát',
    pieces: [
      { id: 'outfit-ground-head', slot: 'HEAD', name_vi: 'Khăn Trùm Chống Cát & Kính Bão Sa Mạc' },
      { id: 'outfit-ground-body', slot: 'BODY', name_vi: 'Áo Giáp Da Thằn Lằn Đất Khô' },
      { id: 'outfit-ground-legs', slot: 'LEGS_BOOTS', name_vi: 'Quần Đệm Đầu Gối & Ủng Đi Cát Lún' },
      { id: 'outfit-ground-cloak', slot: 'ACCESSORY_CLOAK', name_vi: 'Áo Choàng Cát Vàng & Xẻng Dò Hóa Thạch' },
    ],
    source_hint: 'MQ-06, SQ-07, SQ-12, SQ-15, MQ-20 (Giovanni), SQ-27, WE-07',
  },
  {
    id: 'outfit-flying',
    type: 'flying',
    name_vi: 'Bộ Không Kỵ Trường Phong',
    bonus_gear_2pc: 1.18,
    set_2pc_desc: '+18% tỷ lệ bắt Hệ Flying (1.18x); +25% tầm lượn trên cao; giảm 50% thời gian chờ dịch chuyển Fly.',
    set_4pc_desc: 'Miễn Gió Giật Đỉnh Núi & Áp Suất Tầng Mây; mở Đảo Nổi Tầng Không; +25% Hidden Ability & +1 roll trên đỉnh núi.',
    biome_immunity: 'Miễn nhiễm Gió Giật Đỉnh Núi & Áp Suất Tầng Mây',
    pieces: [
      { id: 'outfit-flying-head', slot: 'HEAD', name_vi: 'Mũ Phi Công Cánh Gió & Kính Lọc Mây' },
      { id: 'outfit-flying-body', slot: 'BODY', name_vi: 'Áo Khoác Phi Công Siêu Nhẹ Khí Động' },
      { id: 'outfit-flying-legs', slot: 'LEGS_BOOTS', name_vi: 'Quần Dây Đai Dù & Giày Đệm Đáp Đất' },
      { id: 'outfit-flying-cloak', slot: 'ACCESSORY_CLOAK', name_vi: 'Cánh Lượn Cơ Học Lông Vũ' },
    ],
    source_hint: 'MQ-02, SQ-05, MQ-15, WE-02, WE-04 (Dragonite)',
  },
  {
    id: 'outfit-psychic',
    type: 'psychic',
    name_vi: 'Bộ Tiên Tri Tinh Tú',
    bonus_gear_2pc: 1.18,
    set_2pc_desc: '+18% tỷ lệ bắt Hệ Psychic (1.18x); Thấu Thị PvE hiển thị trước Nature & dấu hiệu IV cao hệ Psychic.',
    set_4pc_desc: 'Miễn Mê Cung Dịch Chuyển Ảo Giác; mở Phòng Thí Nghiệm Hư Không Cerulean Cave; +25% HA & +1 roll Alpha/Shiny.',
    biome_immunity: 'Miễn nhiễm Mê Cung Dịch Chuyển Ảo Giác',
    pieces: [
      { id: 'outfit-psychic-head', slot: 'HEAD', name_vi: 'Vương Miện Cảm Ứng Niệm Lực' },
      { id: 'outfit-psychic-body', slot: 'BODY', name_vi: 'Trường Bào Dệt Chữ Cổ Siêu Linh' },
      { id: 'outfit-psychic-legs', slot: 'LEGS_BOOTS', name_vi: 'Quần Lụa Không Trọng Lực & Giày Niệm Khí' },
      { id: 'outfit-psychic-cloak', slot: 'ACCESSORY_CLOAK', name_vi: 'Vòng Hào Quang Phù Chú Xoay Sau Lưng' },
    ],
    source_hint: 'SQ-04, MQ-17 (Sabrina), SQ-18, SQ-26, MQ-30, MQ-31, WE-01',
  },
  {
    id: 'outfit-bug',
    type: 'bug',
    name_vi: 'Bộ Thợ Săn Giáp Trùng',
    bonus_gear_2pc: 1.20,
    set_2pc_desc: '+20% tỷ lệ bắt Hệ Bug (1.20x — trần tối đa 18 bộ); x2 thời lượng Mật Hoa (Honey); +20% tốc độ Giải Bắt Bọ.',
    set_4pc_desc: 'Miễn Tơ Nhện Trói Chân & Phấn Gây Ngứa; mở Tổ Kén Cổ Đại Rừng Viridian; +25% HA & +1 roll trong rừng.',
    biome_immunity: 'Miễn nhiễm Tơ Nhện Trói Chân & Phấn Gây Ngứa',
    pieces: [
      { id: 'outfit-bug-head', slot: 'HEAD', name_vi: 'Mũ Kính Đa Giác Phóng Đại' },
      { id: 'outfit-bug-body', slot: 'BODY', name_vi: 'Áo Giáp Nhẹ Phủ Vỏ Kitin' },
      { id: 'outfit-bug-legs', slot: 'LEGS_BOOTS', name_vi: 'Quần Trèo Cây & Giày Móc Bám Thân Gỗ' },
      { id: 'outfit-bug-cloak', slot: 'ACCESSORY_CLOAK', name_vi: 'Vợt Lưới Năng Lượng & Hộp Đựng Mật Hoa' },
    ],
    source_hint: 'MQ-03, RQ-03, SQ-19 (Giải Bắt Bọ & Rừng Sâu Viridian)',
  },
  {
    id: 'outfit-rock',
    type: 'rock',
    name_vi: 'Bộ Thợ Mỏ Cự Thạch',
    bonus_gear_2pc: 1.18,
    set_2pc_desc: '+18% tỷ lệ bắt Hệ Rock (1.18x); +30% sản lượng khoáng thạch, Đá Tiến Hóa & Hóa thạch khi đập đá.',
    set_4pc_desc: 'Miễn Sập Đá Hầm Mỏ & Mảnh Vỡ Bão Đá; mở Mỏ Pha Lê Ngầm Mt. Moon; +25% HA & +1 roll trong hang đá.',
    biome_immunity: 'Miễn nhiễm Sập Đá Hầm Mỏ & Mảnh Vỡ Bão Đá',
    pieces: [
      { id: 'outfit-rock-head', slot: 'HEAD', name_vi: 'Mũ Bảo Hộ Đèn Pha Khoáng Thạch' },
      { id: 'outfit-rock-body', slot: 'BODY', name_vi: 'Áo Giáp Phiến Đá Hoa Cương Siêu Bền' },
      { id: 'outfit-rock-legs', slot: 'LEGS_BOOTS', name_vi: 'Quần Bảo Hộ Hầm Mỏ & Ủng Mũi Đá' },
      { id: 'outfit-rock-cloak', slot: 'ACCESSORY_CLOAK', name_vi: 'Ba Lô Khoan Khai Thác & Đai Búa Địa Chất' },
    ],
    source_hint: 'MQ-04 (Brock), MQ-05, SQ-02, SQ-13, MQ-21, MQ-29, WE-07',
  },
  {
    id: 'outfit-ghost',
    type: 'ghost',
    name_vi: 'Bộ Linh Mục U Ảnh',
    bonus_gear_2pc: 1.18,
    set_2pc_desc: '+18% tỷ lệ bắt Hệ Ghost (1.18x); xua sương mù bán kính 25m ban đêm (20:00–05:59); +20% gặp Ghost ban đêm.',
    set_4pc_desc: 'Miễn Lời Nguyền Hoảng Sợ & Sương Mù Hút Hồn; mở Tầng Ẩn Cõi U Minh; +25% HA & +1 roll ban đêm/Heavy Fog.',
    biome_immunity: 'Miễn nhiễm Lời Nguyền Hoảng Sợ & Sương Mù Hút Hồn',
    pieces: [
      { id: 'outfit-ghost-head', slot: 'HEAD', name_vi: 'Mặt Nạ Hồ Ly Linh Giới & Mũ Trùm Tím' },
      { id: 'outfit-ghost-body', slot: 'BODY', name_vi: 'Áo Haori Bóng Đêm Thêu Lửa Ma Trơi' },
      { id: 'outfit-ghost-legs', slot: 'LEGS_BOOTS', name_vi: 'Quần Lụa Âm Ảnh & Giày Không Tiếng Động' },
      { id: 'outfit-ghost-cloak', slot: 'ACCESSORY_CLOAK', name_vi: 'Đèn Lồng Linh Hồn Dẫn Lối' },
    ],
    source_hint: 'MQ-10, MQ-13, SQ-07, SQ-20, WE-03, WE-06',
  },
  {
    id: 'outfit-dragon',
    type: 'dragon',
    name_vi: 'Bộ Long Kỵ Hoàng Gia',
    bonus_gear_2pc: 1.18,
    set_2pc_desc: '+18% tỷ lệ bắt Hệ Dragon (1.18x); +20% EXP PvE cho nhóm tăng trưởng chậm (Dratini, Garchomp, Dragapult).',
    set_4pc_desc: 'Miễn Áp Lực Long Uy (Draconic Pressure); mở Thánh Điện Hang Rồng; +25% Hidden Ability & +1 roll Alpha/Shiny.',
    biome_immunity: 'Miễn nhiễm Áp Lực Long Uy (Draconic Pressure)',
    pieces: [
      { id: 'outfit-dragon-head', slot: 'HEAD', name_vi: 'Mũ Chiến Giáp Sừng Rồng' },
      { id: 'outfit-dragon-body', slot: 'BODY', name_vi: 'Chiến Giáp Vảy Rồng Cổ Đại' },
      { id: 'outfit-dragon-legs', slot: 'LEGS_BOOTS', name_vi: 'Quần Giáp Kỵ Sĩ & Ủng Vuốt Rồng' },
      { id: 'outfit-dragon-cloak', slot: 'ACCESSORY_CLOAK', name_vi: 'Áo Choàng Đỏ Thẫm Biểu Tượng Nhà Vô Địch' },
    ],
    source_hint: 'MQ-23 (Lance), MQ-29, SQ-24, SQ-27, WE-04',
  },
  {
    id: 'outfit-dark',
    type: 'dark',
    name_vi: 'Bộ Dạ Hành Ám Ảnh',
    bonus_gear_2pc: 1.18,
    set_2pc_desc: '+18% tỷ lệ bắt Hệ Dark (1.18x); +20% tốc độ chạy ban đêm (20:00–05:59); giảm 60% cảnh giác Back Strike.',
    set_4pc_desc: 'Miễn Bóng Tối Tuyệt Đối & Bẫy Đột Kích Ban Đêm; mở Chợ Đêm & Hẻm Núi Nguyệt Thực; +25% HA & +1 roll ban đêm.',
    biome_immunity: 'Miễn nhiễm Bóng Tối Tuyệt Đối & Bẫy Đột Kích Ban Đêm',
    pieces: [
      { id: 'outfit-dark-head', slot: 'HEAD', name_vi: 'Mũ Trùm Bóng Tối & Kính Nhìn Đêm' },
      { id: 'outfit-dark-body', slot: 'BODY', name_vi: 'Áo Khoác Da Đen Hấp Thụ Ánh Sáng' },
      { id: 'outfit-dark-legs', slot: 'LEGS_BOOTS', name_vi: 'Quần Tác Chiến Linh Hoạt & Ủng Đệm Đế Mềm' },
      { id: 'outfit-dark-cloak', slot: 'ACCESSORY_CLOAK', name_vi: 'Khăn Quấn Mặt & Áo Choàng Trăng Khuyết' },
    ],
    source_hint: 'MQ-11 (Rocket Hideout), SQ-25, WE-06, WE-11',
  },
  {
    id: 'outfit-steel',
    type: 'steel',
    name_vi: 'Bộ Thiết Giáp Đúc Lò',
    bonus_gear_2pc: 1.18,
    set_2pc_desc: '+18% tỷ lệ bắt Hệ Steel (1.18x); giảm 20% nguyên liệu chế Heavy/Timer Ball & nâng cấp Lò Rèn.',
    set_4pc_desc: 'Miễn Từ Trường Kéo Nặng & Bụi Kim Loại Sắc Nhọn; mở Pháo Đài Công Xưởng Cổ Đại; +25% HA & +1 roll Alpha/Shiny.',
    biome_immunity: 'Miễn nhiễm Từ Trường Kéo Nặng & Bụi Kim Loại Sắc Nhọn',
    pieces: [
      { id: 'outfit-steel-head', slot: 'HEAD', name_vi: 'Mũ Giáp Thép Titan Kính Thẳng' },
      { id: 'outfit-steel-body', slot: 'BODY', name_vi: 'Giáp Ngực Hợp Kim Cường Độ Cao' },
      { id: 'outfit-steel-legs', slot: 'LEGS_BOOTS', name_vi: 'Quần Đai Cơ Khí & Ủng Khóa Từ Tính' },
      { id: 'outfit-steel-cloak', slot: 'ACCESSORY_CLOAK', name_vi: 'Khiên Năng Lượng Gắn Vai & Áo Choàng Lưới Thép' },
    ],
    source_hint: 'MQ-08, MQ-16 (Silph Co.), MQ-28, SQ-23, SQ-26, WE-07/11',
  },
  {
    id: 'outfit-fairy',
    type: 'fairy',
    name_vi: 'Bộ Nguyệt Hoa Yêu Tinh',
    bonus_gear_2pc: 1.18,
    set_2pc_desc: '+18% tỷ lệ bắt Hệ Fairy (1.18x); +30% tốc độ tăng Độ Thân Thiết (Friendship/Affection) toàn đội.',
    set_4pc_desc: 'Miễn Bụi Mê Hoặc & Ảo Ảnh Rừng Tiên; mở Khu Vườn Ánh Trăng Mt. Moon; +25% HA & +1 roll ban đêm.',
    biome_immunity: 'Miễn nhiễm Bụi Mê Hoặc & Ảo Ảnh Rừng Tiên',
    pieces: [
      { id: 'outfit-fairy-head', slot: 'HEAD', name_vi: 'Vòng Hoa Ánh Trăng Rung Chuông' },
      { id: 'outfit-fairy-body', slot: 'BODY', name_vi: 'Áo Choàng Lụa Ánh Xà Cừ' },
      { id: 'outfit-fairy-legs', slot: 'LEGS_BOOTS', name_vi: 'Quần/Váy Dệt Bụi Tiên & Giày Dải Ruy-Băng' },
      { id: 'outfit-fairy-cloak', slot: 'ACCESSORY_CLOAK', name_vi: 'Cánh Bướm Ánh Sáng & Dải Lụa Mơ Màng' },
    ],
    source_hint: 'MQ-05, MQ-26, SQ-16, SQ-17, SQ-18, SQ-25, WE-06/08',
  },
];

export const SPECIAL_OUTFITS_6: SpecialOutfitDef[] = [
  {
    id: 'special-red-leaf',
    name_vi: 'Trang Phục Huyền Thoại Red / Leaf',
    unlock_source: 'MQ-24 (Ghi danh Hall of Fame Indigo Plateau)',
    pve_perk: 'Ngoại hình Ảo hóa Transmog biểu tượng vinh danh Nhà Vô Địch Kanto kèm Danh hiệu Kanto Champion (0% PvP).',
  },
  {
    id: 'special-prismatic-master',
    name_vi: 'Bộ Lễ Phục Đại Sư 18 Hệ',
    unlock_source: 'SQ-28 (Đền Thờ Sóng Ba Động Navel & Birth Sanctuary — Đại Sư Riley)',
    pve_perk: 'Transmog tự đổi Hào quang 18 màu theo Bộ Hệ đang mặc + 2 Huy Chương Raid 6★ & 3 Phiếu Đổi Bản Vẽ (0% PvP).',
  },
  {
    id: 'special-kanto-professor',
    name_vi: 'Bộ Áo Blouse Giáo Sư Kanto',
    unlock_source: 'RQ-08 (Viện Sĩ Kanto — 150/150 Kanto Pokédex)',
    pve_perk: 'Transmog Phòng Lab 4 vị trí + Đặc quyền Tài khoản +15% Điểm Nghiên Cứu Pokédex (0% PvP).',
  },
  {
    id: 'special-mythic-professor',
    name_vi: 'Lễ Phục Giáo Sư Huyền Thoại',
    unlock_source: 'RQ-10 (Giáo Sư Huyền Thoại — 180/181 Dex + thắng Giao hữu Giáo sư Oak)',
    pve_perk: 'Transmog Đỉnh Cao + +20% Điểm Nghiên Cứu + Giảm 30% phí Phòng Lab Oak VIP (Mint & Bottle Cap) (0% PvP).',
  },
  {
    id: 'special-genesis-mew',
    name_vi: 'Bộ Lễ Phục Khởi Nguyên Mew',
    unlock_source: 'MQ-32 (Hành Trình Tới Đảo Xa Faraway Island & Thủy Tổ Mew)',
    pve_perk: 'Transmog vinh danh Thủy Tổ Mew + 3 Huy Chương Raid 6★ Đa Hệ nâng cấp Tier IV Masterwork (0% PvP).',
  },
  {
    id: 'special-tower-sovereign',
    name_vi: 'Bộ Trang Phục Quán Quân Tháp Bí Cảnh',
    unlock_source: 'WE-12 (Top 100 Tầng Vô Tận Indigo Battle Tower Co-op)',
    pve_perk: 'Transmog Quán Quân + Đặc quyền +15% Battle Points (BP) trong Tháp Bí Cảnh WE-12 + Khung Kim Cương (0% PvP).',
  },
];

export const RELICS_36: BattleRelicDef[] = [
  { id: 'RLC-NOR-01', type: 'normal', role: 'offense', name: 'Silk Resonance Crest', name_vi: 'Huy Hiệu Lụa Cộng Hưởng', bp_cost: 40, boost_multiplier: 1.18, effect_desc: '+18% sát thương chiêu Normal; chiêu Normal Power <= 60 tăng thêm +2% (tổng +20%).' },
  { id: 'RLC-NOR-02', type: 'normal', role: 'defense', name: 'Chople Barrier Talisman', name_vi: 'Bùa Hộ Mệnh Kháng Đấu', bp_cost: 40, super_effective_reduction: 0.65, effect_desc: 'Giảm 35% (0.65x) đòn Fighting siêu khắc đầu tiên mỗi trận và tăng +1 bậc DEF.' },

  { id: 'RLC-FIR-01', type: 'fire', role: 'offense', name: 'Emberheart Cinder Core', name_vi: 'Lõi Hỏa Tâm Rực Cháy', bp_cost: 40, boost_multiplier: 1.15, effect_desc: '+15% sát thương chiêu Fire và +5% xác suất gây Burn cho chiêu Fire có hiệu ứng Burn.' },
  { id: 'RLC-FIR-02', type: 'fire', role: 'defense', name: 'Obsidian Steam Ward', name_vi: 'Hộ Phù Hắc Diện Kháng Thủy', bp_cost: 40, super_effective_reduction: 0.65, effect_desc: 'Giảm 35% (0.65x) đòn Water/Rock siêu khắc đầu tiên; hồi 10% HP nếu đang Nắng Gắt.' },

  { id: 'RLC-WAT-01', type: 'water', role: 'offense', name: 'Abyssal Pearl Catalyst', name_vi: 'Trân Châu Hấp Thủy', bp_cost: 40, boost_multiplier: 1.18, effect_desc: '+18% sát thương chiêu Water; trong Mưa/Giông hồi 5% Max HP khi đánh trúng.' },
  { id: 'RLC-WAT-02', type: 'water', role: 'defense', name: 'Tidebreaker Surge Shell', name_vi: 'Vỏ Sò Chống Xung Điện', bp_cost: 40, super_effective_reduction: 0.65, effect_desc: 'Giảm 35% (0.65x) đòn Electric/Grass siêu khắc đầu tiên và xóa hiệu ứng giảm Speed.' },

  { id: 'RLC-GRA-01', type: 'grass', role: 'offense', name: 'Verdant Seed Amplifier', name_vi: 'Hạt Giống Khuếch Đại Sinh Khí', bp_cost: 40, boost_multiplier: 1.15, effect_desc: '+15% sát thương chiêu Grass; chiêu hút máu hệ Grass tăng thêm 15% lượng HP hồi phục.' },
  { id: 'RLC-GRA-02', type: 'grass', role: 'defense', name: 'Dewbark Fire-Shield', name_vi: 'Vỏ Mộc Ngậm Sương Chống Hỏa', bp_cost: 40, super_effective_reduction: 0.65, effect_desc: 'Giảm 35% (0.65x) đòn Fire/Ice siêu khắc đầu tiên; +1 SpD trong Grassy Terrain.' },

  { id: 'RLC-ELE-01', type: 'electric', role: 'offense', name: 'Magnetron Arc Coil', name_vi: 'Cuộn Từ Trường Cao Thế', bp_cost: 40, boost_multiplier: 1.16, effect_desc: '+16% sát thương chiêu Electric và +5% độ chính xác cho chiêu Electric có Acc < 100%.' },
  { id: 'RLC-ELE-02', type: 'electric', role: 'defense', name: 'Aero-Static Grounding Orb', name_vi: 'Cầu Tĩnh Điện Kháng Địa', bp_cost: 40, super_effective_reduction: 0.65, effect_desc: 'Giảm 35% (0.65x) đòn Ground siêu khắc đầu tiên và tăng +1 bậc Speed.' },

  { id: 'RLC-ICE-01', type: 'ice', role: 'offense', name: 'Permafrost Prism Shard', name_vi: 'Lăng Kính Băng Vĩnh Cửu', bp_cost: 40, boost_multiplier: 1.18, effect_desc: '+18% sát thương chiêu Ice (+2% thành +20% trong thời tiết Snow/Hail).' },
  { id: 'RLC-ICE-02', type: 'ice', role: 'defense', name: 'Glacial Bastion Mirror', name_vi: 'Gương Băng Phản Lực', bp_cost: 40, super_effective_reduction: 0.65, effect_desc: 'Giảm 35% (0.65x) đòn Fire/Fighting/Rock/Steel siêu khắc đầu tiên và giảm -1 Speed kẻ tiếp xúc.' },

  { id: 'RLC-FIG-01', type: 'fighting', role: 'offense', name: 'Iron-Will Knuckle Band', name_vi: 'Băng Tay Thiết Quyền', bp_cost: 40, boost_multiplier: 1.16, effect_desc: '+16% sát thương chiêu Fighting và giảm 25% sát thương phản lực.' },
  { id: 'RLC-FIG-02', type: 'fighting', role: 'defense', name: 'Zen Counter Sash', name_vi: 'Đai Thiền Hóa Giải', bp_cost: 40, super_effective_reduction: 0.65, effect_desc: 'Giảm 35% (0.65x) đòn Fairy/Psychic/Flying siêu khắc đầu tiên và chống Flinch lượt đó.' },

  { id: 'RLC-POI-01', type: 'poison', role: 'offense', name: 'Viper Fang Distiller', name_vi: 'Nanh Độc Tinh Luyện', bp_cost: 40, boost_multiplier: 1.14, effect_desc: '+14% sát thương chiêu Poison và +10% tỷ lệ kích hoạt trạng thái Poison.' },
  { id: 'RLC-POI-02', type: 'poison', role: 'defense', name: 'Miasma Regrowth Vial', name_vi: 'Lọ Huyết Thanh Tái Tạo', bp_cost: 40, super_effective_reduction: 0.75, effect_desc: 'Hồi 1/16 Max HP mỗi lượt cho hệ Poison (Black Sludge) và giảm 25% đòn Ground/Psychic đầu tiên khi HP > 75%.' },

  { id: 'RLC-GRO-01', type: 'ground', role: 'offense', name: 'Tectonic Silt Core', name_vi: 'Lõi Địa Chấn Hoàng Thổ', bp_cost: 40, boost_multiplier: 1.18, effect_desc: '+18% sát thương chiêu Ground; trong Sandstorm bỏ qua giảm 0.5x của Grassy Terrain.' },
  { id: 'RLC-GRO-02', type: 'ground', role: 'defense', name: 'Permafrost-Proof Slab', name_vi: 'Phiến Đá Kháng Hàn', bp_cost: 40, super_effective_reduction: 0.65, effect_desc: 'Giảm 35% (0.65x) đòn Ice/Water/Grass siêu khắc đầu tiên mỗi trận.' },

  { id: 'RLC-FLY-01', type: 'flying', role: 'offense', name: 'Gale-Feather Crest', name_vi: 'Lông Vũ Cuồng Phong', bp_cost: 40, boost_multiplier: 1.16, effect_desc: '+16% sát thương chiêu Flying và +5% độ chính xác cho chiêu Flying có Acc < 100%.' },
  { id: 'RLC-FLY-02', type: 'flying', role: 'defense', name: 'Cloudstep Hazard Boots', name_vi: 'Ủng Vân Bộ Xuyên Bẫy', bp_cost: 40, effect_desc: 'Miễn nhiễm hoàn toàn sát thương và hiệu ứng của 4 Bẫy Sân (Stealth Rock, Spikes, Toxic Spikes, Sticky Web).' },

  { id: 'RLC-PSY-01', type: 'psychic', role: 'offense', name: 'Twisted Astral Spoon', name_vi: 'Thìa Niệm Lực Xoắn', bp_cost: 40, boost_multiplier: 1.18, effect_desc: '+18% sát thương chiêu Psychic; trên Psychic Terrain giảm một nửa hiệu lực Light Screen địch.' },
  { id: 'RLC-PSY-02', type: 'psychic', role: 'defense', name: 'Mind-Mirror Aegis', name_vi: 'Lá Chắn Gương Tâm', bp_cost: 40, super_effective_reduction: 0.65, effect_desc: 'Giảm 35% (0.65x) đòn Dark/Ghost/Bug siêu khắc đầu tiên và phản xạ hiệu ứng giảm chỉ số.' },

  { id: 'RLC-BUG-01', type: 'bug', role: 'offense', name: 'Silver Pollen Lens', name_vi: 'Thấu Kính Phấn Bạc', bp_cost: 40, boost_multiplier: 1.20, effect_desc: '+20% sát thương mọi chiêu hệ Bug (chạm trần Nhóm A).' },
  { id: 'RLC-BUG-02', type: 'bug', role: 'defense', name: 'Molting Escape Husk', name_vi: 'Vỏ Lột Thoát Xác', bp_cost: 40, super_effective_reduction: 0.65, effect_desc: 'Giảm 35% (0.65x) đòn Fire/Rock/Flying siêu khắc đầu tiên và cho phép đổi sân an toàn cuối lượt.' },

  { id: 'RLC-ROC-01', type: 'rock', role: 'offense', name: 'Meteorite Edge Stone', name_vi: 'Thiên Thạch Mài Sắc', bp_cost: 40, boost_multiplier: 1.14, effect_desc: '+14% sát thương chiêu Rock và +8% độ chính xác cho chiêu Rock có Acc < 100%.' },
  { id: 'RLC-ROC-02', type: 'rock', role: 'defense', name: 'Monolith Bracing Plate', name_vi: 'Tấm Cố Định Cự Thạch', bp_cost: 40, super_effective_reduction: 0.65, effect_desc: 'Giảm 35% (0.65x) đòn siêu khắc đầu tiên; tăng +1 DEF nếu đang trong Sandstorm.' },

  { id: 'RLC-GHO-01', type: 'ghost', role: 'offense', name: 'Spellbound Spirit Tag', name_vi: 'Bùa Chú U Linh', bp_cost: 40, boost_multiplier: 1.16, effect_desc: '+16% sát thương chiêu Ghost (+4% thành +20% lên mục tiêu đang mang Trạng thái chính).' },
  { id: 'RLC-GHO-02', type: 'ghost', role: 'defense', name: 'Phase-Shift Veil', name_vi: 'Màn Che Hoán Ảnh', bp_cost: 40, super_effective_reduction: 0.65, effect_desc: 'Giảm 35% (0.65x) đòn Ghost/Dark siêu khắc đầu tiên và hạ -1 ATK/SpA kẻ tấn công tiếp xúc.' },

  { id: 'RLC-DRA-01', type: 'dragon', role: 'offense', name: 'Elder Wyrm Fang', name_vi: 'Nanh Cổ Long', bp_cost: 40, boost_multiplier: 1.18, effect_desc: '+18% sát thương chiêu Dragon và ngăn tự gây Confusion sau Outrage 1 lần/trận.' },
  { id: 'RLC-DRA-02', type: 'dragon', role: 'defense', name: 'Frost-Bane Dragon Scale', name_vi: 'Vảy Rồng Kháng Băng Tiên', bp_cost: 40, super_effective_reduction: 0.65, effect_desc: 'Giảm 35% (0.65x) đòn Ice/Fairy/Dragon siêu khắc đầu tiên mỗi trận.' },

  { id: 'RLC-DAR-01', type: 'dark', role: 'offense', name: 'Eclipse Dread Shades', name_vi: 'Kính Đen Nhật Thực', bp_cost: 40, boost_multiplier: 1.16, effect_desc: '+16% sát thương chiêu Dark (+4% thành +20% lên mục tiêu đang có ít nhất +1 bậc buff).' },
  { id: 'RLC-DAR-02', type: 'dark', role: 'defense', name: 'Umbral Counter Cloak', name_vi: 'Áo Choàng Ám Phản', bp_cost: 40, super_effective_reduction: 0.65, effect_desc: 'Giảm 35% (0.65x) đòn Fighting/Fairy/Bug siêu khắc đầu tiên và miễn hiệu ứng hạ chỉ số đi kèm.' },

  { id: 'RLC-STE-01', type: 'steel', role: 'offense', name: 'Tempered Alloy Coat', name_vi: 'Lớp Phủ Hợp Kim Tôi Luyện', bp_cost: 40, boost_multiplier: 1.16, effect_desc: '+16% sát thương chiêu Steel và +5% tỷ lệ kích hoạt hiệu ứng phụ của chiêu Steel.' },
  { id: 'RLC-STE-02', type: 'steel', role: 'defense', name: 'Thermite-Proof Alloy Core', name_vi: 'Lõi Cách Nhiệt Chống Hỏa', bp_cost: 40, super_effective_reduction: 0.65, effect_desc: 'Giảm 35% (0.65x) đòn Fire/Ground/Fighting siêu khắc đầu tiên và miễn Burn từ đòn đó.' },

  { id: 'RLC-FAI-01', type: 'fairy', role: 'offense', name: 'Pixie Starlight Ribbon', name_vi: 'Dải Lụa Tinh Quang', bp_cost: 40, boost_multiplier: 1.15, effect_desc: '+15% sát thương chiêu Fairy và +10% lượng HP hồi phục cho Moonlight/Draining Kiss.' },
  { id: 'RLC-FAI-02', type: 'fairy', role: 'defense', name: 'Silver-Mist Purification Charm', name_vi: 'Bùa Thanh Tẩy Sương Bạc', bp_cost: 40, super_effective_reduction: 0.65, effect_desc: 'Giảm 35% (0.65x) đòn Steel/Poison siêu khắc đầu tiên và tự giải trừ Trạng thái chính.' },
];

export const HELD_ITEMS_19: HeldItemDef[] = [
  { id: 'choice-band', name: 'Choice Band', name_vi: 'Băng Đeo Lựa Chọn Vật Lý', group: 'B', pvp_ranked_allowed: false, pve_raid_allowed: true, bp_cost: 250, effect_desc: 'Nhân 1.5x ATK nhưng khóa người cầm vào chiêu đầu tiên cho đến khi đổi sân.' },
  { id: 'choice-specs', name: 'Choice Specs', name_vi: 'Kính Lựa Chọn Đặc Biệt', group: 'B', pvp_ranked_allowed: false, pve_raid_allowed: true, bp_cost: 250, effect_desc: 'Nhân 1.5x SpA nhưng khóa người cầm vào chiêu đầu tiên cho đến khi đổi sân.' },
  { id: 'choice-scarf', name: 'Choice Scarf', name_vi: 'Khăn Quàng Tốc Độ Lựa Chọn', group: 'B', pvp_ranked_allowed: false, pve_raid_allowed: true, bp_cost: 250, effect_desc: 'Nhân 1.5x Speed thực chiến nhưng khóa người cầm vào chiêu đầu tiên cho đến khi đổi sân.' },
  { id: 'life-orb', name: 'Life Orb', name_vi: 'Ngọc Sinh Mệnh', group: 'B', pvp_ranked_allowed: false, pve_raid_allowed: true, bp_cost: 300, effect_desc: 'Nhân 1.3x sát thương mọi đòn đánh; tự mất 10% Max HP mỗi đòn đánh trúng (miễn khi có Magic Guard/Sheer Force).' },
  { id: 'leftovers', name: 'Leftovers', name_vi: 'Thức Ăn Thừa Tái Tạo', group: 'B', pvp_ranked_allowed: false, pve_raid_allowed: true, bp_cost: 250, effect_desc: 'Hồi 1/16 Max HP vào cuối mỗi lượt đấu cho mọi Hệ Pokémon.' },
  { id: 'focus-sash', name: 'Focus Sash', name_vi: 'Dải Băng Sinh Tử', group: 'B', pvp_ranked_allowed: false, pve_raid_allowed: true, bp_cost: 200, effect_desc: 'Nếu ở 100% HP và chịu đòn hạ gục, sống sót với đúng 1 HP (1 lần/trận).' },
  { id: 'assault-vest', name: 'Assault Vest', name_vi: 'Áo Giáp Xung Kích', group: 'B', pvp_ranked_allowed: false, pve_raid_allowed: true, bp_cost: 250, effect_desc: 'Nhân 1.5x SpD suốt trận nhưng cấm sử dụng mọi chiêu Trạng thái (Status).' },
  { id: 'eviolite', name: 'Eviolite', name_vi: 'Đá Bảo Hộ Tiến Hóa', group: 'B', pvp_ranked_allowed: false, pve_raid_allowed: true, bp_cost: 250, effect_desc: 'Nhân 1.5x DEF và 1.5x SpD cho Pokémon chưa tiến hóa cấp cuối.' },
  { id: 'weakness-policy', name: 'Weakness Policy', name_vi: 'Bảo Hiểm Khắc Hệ', group: 'B', pvp_ranked_allowed: false, pve_raid_allowed: true, bp_cost: 250, effect_desc: 'Khi trúng đòn Siêu khắc (2x/4x) và sống sót, tăng +2 ATK và +2 SpA (1 lần/trận).' },
  { id: 'rocky-helmet', name: 'Rocky Helmet', name_vi: 'Mũ Đá Gai Phản Đòn', group: 'B', pvp_ranked_allowed: false, pve_raid_allowed: true, bp_cost: 200, effect_desc: 'Gây sát thương phản đòn 1/6 Max HP lên kẻ đánh đòn tiếp xúc trực tiếp.' },
  { id: 'light-clay', name: 'Light Clay', name_vi: 'Đất Sét Ánh Sáng', group: 'B', pvp_ranked_allowed: false, pve_raid_allowed: true, bp_cost: 150, effect_desc: 'Kéo dài thời lượng Reflect, Light Screen và Aurora Veil từ 5 lượt lên 8 lượt.' },
  { id: 'scope-lens', name: 'Scope Lens', name_vi: 'Thấu Kính Chí Mạng', group: 'B', pvp_ranked_allowed: false, pve_raid_allowed: true, bp_cost: 150, effect_desc: 'Tăng cố định +1 bậc Chí mạng (Critical Hit Stage).' },
  { id: 'thick-club', name: 'Thick Club', name_vi: 'Gậy Xương Dày', group: 'B', pvp_ranked_allowed: false, pve_raid_allowed: true, bp_cost: 200, effect_desc: 'Nhân đôi 2.0x ATK dành riêng cho Cubone và Marowak.' },
  { id: 'light-ball', name: 'Light Ball', name_vi: 'Cầu Ánh Sáng', group: 'B', pvp_ranked_allowed: false, pve_raid_allowed: true, bp_cost: 200, effect_desc: 'Nhân đôi 2.0x ATK và 2.0x SpA dành riêng cho Pikachu.' },
  { id: 'flame-orb', name: 'Flame Orb', name_vi: 'Cầu Hỏa Diệm', group: 'B', pvp_ranked_allowed: false, pve_raid_allowed: true, bp_cost: 150, effect_desc: 'Tự gây trạng thái Burn cuối lượt đầu đứng sân để kích hoạt Guts hoặc Facade.' },
  { id: 'toxic-orb', name: 'Toxic Orb', name_vi: 'Cầu Kịch Độc', group: 'B', pvp_ranked_allowed: false, pve_raid_allowed: true, bp_cost: 150, effect_desc: 'Tự gây trạng thái Badly Poisoned cuối lượt đầu đứng sân để kích hoạt Quick Feet hoặc Magic Guard.' },
  { id: 'sitrus-berry', name: 'Sitrus Berry', name_vi: 'Quả Phục Hồi Sitrus', group: 'B', pvp_ranked_allowed: false, pve_raid_allowed: true, bp_cost: 50, effect_desc: 'Tự động hồi 25% Max HP khi máu tụt xuống <= 50% (1 lần/trận).' },
  { id: 'lum-berry', name: 'Lum Berry', name_vi: 'Quả Thanh Tẩy Lum', group: 'B', pvp_ranked_allowed: false, pve_raid_allowed: true, bp_cost: 50, effect_desc: 'Tự động giải sạch bất kỳ Trạng thái chính hoặc Confusion nào (1 lần/trận).' },
  { id: 'expert-belt', name: 'Expert Belt', name_vi: 'Đai Đen Chuyên Gia', group: 'B', pvp_ranked_allowed: false, pve_raid_allowed: true, bp_cost: 200, effect_desc: 'Nhân 1.2x sát thương cho mọi đòn đánh Siêu khắc (>= 2x).' },
];

export const COSMETICS_18: CosmeticDef[] = [
  { id: 'COS-NOR-01', type: 'normal', anchor: 'neck', name_vi: 'Nơ Lụa Nhà Vô Địch', color: '#A8A77A' },
  { id: 'COS-FIR-01', type: 'fire', anchor: 'neck', name_vi: 'Khăn Quàng Tàn Hỏa', color: '#EE8130' },
  { id: 'COS-WAT-01', type: 'water', anchor: 'head', name_vi: 'Vương Miện Bong Bóng Lam', color: '#6390F0' },
  { id: 'COS-GRA-01', type: 'grass', anchor: 'head', name_vi: 'Vòng Hoa Xuân Nở', color: '#7AC74C' },
  { id: 'COS-ELE-01', type: 'electric', anchor: 'head', name_vi: 'Kính Râm Tia Chớp', color: '#F7D02C' },
  { id: 'COS-ICE-01', type: 'ice', anchor: 'aura', name_vi: 'Vòng Hào Quang Bông Tuyết', color: '#96D9D6' },
  { id: 'COS-FIG-01', type: 'fighting', anchor: 'head', name_vi: 'Băng Trán Chiến Hồn', color: '#C22E28' },
  { id: 'COS-POI-01', type: 'poison', anchor: 'neck', name_vi: 'Vòng Cổ Độc Thạch Tím', color: '#A33EA1' },
  { id: 'COS-GRO-01', type: 'ground', anchor: 'neck', name_vi: 'Khăn Hoàng Sa Cổ Đại', color: '#E2BF65' },
  { id: 'COS-FLY-01', type: 'flying', anchor: 'aura', name_vi: 'Đôi Cánh Quang Phong', color: '#A98FF3' },
  { id: 'COS-PSY-01', type: 'psychic', anchor: 'head', name_vi: 'Vương Miện Quỹ Đạo Tinh Cầu', color: '#F95587' },
  { id: 'COS-BUG-01', type: 'bug', anchor: 'aura', name_vi: 'Áo Choàng Tơ Lục Bảo', color: '#A6B91A' },
  { id: 'COS-ROC-01', type: 'rock', anchor: 'head', name_vi: 'Mũ Vương Miện Thiên Thạch', color: '#B6A136' },
  { id: 'COS-GHO-01', type: 'ghost', anchor: 'aura', name_vi: 'Vòng Ma Trơi Dẫn Hồn', color: '#735797' },
  { id: 'COS-DRA-01', type: 'dragon', anchor: 'aura', name_vi: 'Áo Choàng Đế Long', color: '#6F35FC' },
  { id: 'COS-DAR-01', type: 'dark', anchor: 'neck', name_vi: 'Kính Một Mắt & Khăn Trăng Khuyết', color: '#705746' },
  { id: 'COS-STE-01', type: 'steel', anchor: 'aura', name_vi: 'Giáp Vai Hợp Kim Bạch Kim', color: '#B7B7CE' },
  { id: 'COS-FAI-01', type: 'fairy', anchor: 'aura', name_vi: 'Cánh Bướm Ánh Sao', color: '#D685AD' },
];

export const POKEBALLS_16: PokeBallDef[] = [
  { id: 'poke-ball', name: 'Poké Ball', name_vi: 'Poké Ball', price: 200, base_multiplier: 1.0, condition_desc: 'Bóng thu phục tiêu chuẩn 1.0x cho mọi Pokémon hoang dã.', color: '#EF4444' },
  { id: 'great-ball', name: 'Great Ball', name_vi: 'Great Ball', price: 600, base_multiplier: 1.5, condition_desc: 'Hiệu quả 1.5x ổn định cho Pokémon đầu và giữa hành trình.', color: '#3B82F6' },
  { id: 'ultra-ball', name: 'Ultra Ball', name_vi: 'Ultra Ball', price: 1200, base_multiplier: 2.0, condition_desc: 'Hiệu quả 2.0x cao cấp cho Pokémon tiến hóa cuối và Huyền thoại.', color: '#F59E0B' },
  { id: 'master-ball', name: 'Master Ball', name_vi: 'Master Ball', price: 0, base_multiplier: 255.0, condition_desc: 'Bắt thành công tuyệt đối 100% (chỉ 2 quả từ MQ-16 & RQ-09).', color: '#9333EA' },
  { id: 'net-ball', name: 'Net Ball', name_vi: 'Net Ball', price: 1000, base_multiplier: 3.5, condition_desc: 'Đạt 3.5x với Pokémon hệ Water hoặc Bug; 1.0x với hệ khác.', color: '#06B6D4' },
  { id: 'dive-ball', name: 'Dive Ball', name_vi: 'Dive Ball', price: 1000, base_multiplier: 3.5, condition_desc: 'Đạt 3.5x khi câu cá, lướt sóng Surf, lặn Dive hoặc trong động thủy sinh.', color: '#0284C7' },
  { id: 'dusk-ball', name: 'Dusk Ball', name_vi: 'Dusk Ball', price: 1000, base_multiplier: 3.0, condition_desc: 'Đạt 3.0x vào Ban đêm (20:00–05:59), trong hang động tối hoặc Sự kiện WE-06.', color: '#15803D' },
  { id: 'quick-ball', name: 'Quick Ball', name_vi: 'Quick Ball', price: 1000, base_multiplier: 5.0, condition_desc: 'Đạt 5.0x nếu ném ngay ở Lượt 1; giảm về 1.0x từ Lượt 2 trở đi.', color: '#2563EB' },
  { id: 'timer-ball', name: 'Timer Ball', name_vi: 'Timer Ball', price: 1000, base_multiplier: 4.0, condition_desc: 'Tăng dần 1.0 + 0.3 × số lượt, đạt tối đa 4.0x từ Lượt 11 trở đi.', color: '#DC2626' },
  { id: 'repeat-ball', name: 'Repeat Ball', name_vi: 'Repeat Ball', price: 1000, base_multiplier: 3.5, condition_desc: 'Đạt 3.5x nếu loài Pokémon đó đã từng được bắt trong Pokédex.', color: '#EA580C' },
  { id: 'nest-ball', name: 'Nest Ball', name_vi: 'Nest Ball', price: 1000, base_multiplier: 4.0, condition_desc: 'Tăng đến 4.0x cho Pokémon cấp thấp: max(1.0, (41 - Level) / 10).', color: '#65A30D' },
  { id: 'luxury-ball', name: 'Luxury Ball', name_vi: 'Luxury Ball', price: 3000, base_multiplier: 1.0, condition_desc: '1.0x tỷ lệ bắt nhưng nhân đôi 2.0x tốc độ tăng Độ Thân Thiết.', color: '#1F2937' },
  { id: 'premier-ball', name: 'Premier Ball', name_vi: 'Premier Ball', price: 200, base_multiplier: 1.0, condition_desc: 'Quà tặng khi mua 10 Poké Ball; hiệu ứng ánh sáng Đỏ-Trắng sang trọng.', color: '#F8FAFC' },
  { id: 'heavy-ball', name: 'Heavy Ball', name_vi: 'Heavy Ball', price: 1500, base_multiplier: 1.0, condition_desc: 'Cộng thẳng vào capture_rate cho Pokémon siêu nặng (+20 ở 200kg+, +30 ở 300kg+).', color: '#64748B' },
  { id: 'heal-ball', name: 'Heal Ball', name_vi: 'Heal Ball', price: 300, base_multiplier: 1.0, condition_desc: 'Hồi phục 100% HP, PP và giải sạch Trạng thái ngay khi bắt thành công.', color: '#EC4899' },
  { id: 'safari-ball', name: 'Safari Ball', name_vi: 'Safari Ball', price: 500, base_multiplier: 1.5, condition_desc: '1.5x chuyên biệt trong Khu Bảo Tồn Safari Zone Fuchsia.', color: '#4D7C0F' },
];

export const MEGA_EVOLUTIONS_15: MegaEvolutionDef[] = [
  { id: 'mega-venusaur', species_id: 3, name: 'Mega Venusaur', stone_name: 'Venusaurite', types: ['grass', 'poison'], ability: 'thick-fat', base_stats: { hp: 80, atk: 100, def: 123, spa: 122, spd: 120, spe: 80, bst: 625 } },
  { id: 'mega-charizard-x', species_id: 6, name: 'Mega Charizard X', stone_name: 'Charizardite X', types: ['fire', 'dragon'], ability: 'tough-claws', base_stats: { hp: 78, atk: 130, def: 111, spa: 130, spd: 85, spe: 100, bst: 634 } },
  { id: 'mega-charizard-y', species_id: 6, name: 'Mega Charizard Y', stone_name: 'Charizardite Y', types: ['fire', 'flying'], ability: 'drought', base_stats: { hp: 78, atk: 104, def: 78, spa: 159, spd: 115, spe: 100, bst: 634 } },
  { id: 'mega-blastoise', species_id: 9, name: 'Mega Blastoise', stone_name: 'Blastoisinite', types: ['water'], ability: 'mega-launcher', base_stats: { hp: 79, atk: 103, def: 120, spa: 135, spd: 115, spe: 78, bst: 630 } },
  { id: 'mega-gengar', species_id: 94, name: 'Mega Gengar', stone_name: 'Gengarite', types: ['ghost', 'poison'], ability: 'shadow-tag', base_stats: { hp: 60, atk: 65, def: 80, spa: 170, spd: 95, spe: 130, bst: 600 } },
  { id: 'mega-gyarados', species_id: 130, name: 'Mega Gyarados', stone_name: 'Gyaradosite', types: ['water', 'dark'], ability: 'mold-breaker', base_stats: { hp: 95, atk: 155, def: 109, spa: 70, spd: 130, spe: 81, bst: 640 } },
  { id: 'mega-aerodactyl', species_id: 142, name: 'Mega Aerodactyl', stone_name: 'Aerodactylite', types: ['rock', 'flying'], ability: 'tough-claws', base_stats: { hp: 80, atk: 135, def: 85, spa: 70, spd: 95, spe: 150, bst: 615 } },
  { id: 'mega-mewtwo-x', species_id: 150, name: 'Mega Mewtwo X', stone_name: 'Mewtwonite X', types: ['psychic', 'fighting'], ability: 'steadfast', base_stats: { hp: 106, atk: 190, def: 100, spa: 154, spd: 100, spe: 130, bst: 780 } },
  { id: 'mega-mewtwo-y', species_id: 150, name: 'Mega Mewtwo Y', stone_name: 'Mewtwonite Y', types: ['psychic'], ability: 'insomnia', base_stats: { hp: 106, atk: 150, def: 70, spa: 194, spd: 120, spe: 140, bst: 780 } },
  { id: 'mega-scizor', species_id: 212, name: 'Mega Scizor', stone_name: 'Scizorite', types: ['bug', 'steel'], ability: 'technician', base_stats: { hp: 70, atk: 150, def: 140, spa: 65, spd: 100, spe: 75, bst: 600 } },
  { id: 'mega-tyranitar', species_id: 248, name: 'Mega Tyranitar', stone_name: 'Tyranitarite', types: ['rock', 'dark'], ability: 'sand-stream', base_stats: { hp: 100, atk: 164, def: 150, spa: 95, spd: 120, spe: 71, bst: 700 } },
  { id: 'mega-gardevoir', species_id: 282, name: 'Mega Gardevoir', stone_name: 'Gardevoirite', types: ['psychic', 'fairy'], ability: 'pixilate', base_stats: { hp: 68, atk: 85, def: 65, spa: 165, spd: 135, spe: 100, bst: 618 } },
  { id: 'mega-metagross', species_id: 376, name: 'Mega Metagross', stone_name: 'Metagrossite', types: ['steel', 'psychic'], ability: 'tough-claws', base_stats: { hp: 80, atk: 145, def: 150, spa: 105, spd: 110, spe: 110, bst: 700 } },
  { id: 'mega-garchomp', species_id: 445, name: 'Mega Garchomp', stone_name: 'Garchompite', types: ['dragon', 'ground'], ability: 'sand-force', base_stats: { hp: 108, atk: 170, def: 115, spa: 120, spd: 95, spe: 92, bst: 700 } },
  { id: 'mega-lucario', species_id: 448, name: 'Mega Lucario', stone_name: 'Lucarionite', types: ['fighting', 'steel'], ability: 'adaptability', base_stats: { hp: 70, atk: 145, def: 88, spa: 140, spd: 70, spe: 112, bst: 625 } },
];

export const Z_CRYSTALS_18: ZCrystalDef[] = [
  { id: 'normalium-z', type: 'normal', name: 'Normalium Z', name_vi: 'Pha Lê Z Thường', z_move_name: 'Breakneck Blitz', z_move_name_vi: 'Xung Kích Phá Tốc', bp_cost: 50 },
  { id: 'firium-z', type: 'fire', name: 'Firium Z', name_vi: 'Pha Lê Z Lửa', z_move_name: 'Inferno Overdrive', z_move_name_vi: 'Hỏa Ngục Cực Đại', bp_cost: 50 },
  { id: 'waterium-z', type: 'water', name: 'Waterium Z', name_vi: 'Pha Lê Z Nước', z_move_name: 'Hydro Vortex', z_move_name_vi: 'Xoáy Nước Khổng Lồ', bp_cost: 50 },
  { id: 'grassium-z', type: 'grass', name: 'Grassium Z', name_vi: 'Pha Lê Z Cỏ', z_move_name: 'Bloom Doom', z_move_name_vi: 'Hoa Nở Hủy Diệt', bp_cost: 50 },
  { id: 'electrium-z', type: 'electric', name: 'Electrium Z', name_vi: 'Pha Lê Z Điện', z_move_name: 'Gigavolt Havoc', z_move_name_vi: 'Tỷ Vôn Tàn Phá', bp_cost: 50 },
  { id: 'icium-z', type: 'ice', name: 'Icium Z', name_vi: 'Pha Lê Z Băng', z_move_name: 'Subzero Slammer', z_move_name_vi: 'Nghiền Nát Âm Độ', bp_cost: 50 },
  { id: 'fightinium-z', type: 'fighting', name: 'Fightinium Z', name_vi: 'Pha Lê Z Giác Đấu', z_move_name: 'All-Out Pummeling', z_move_name_vi: 'Liên Hoàn Toàn Lực', bp_cost: 50 },
  { id: 'poisonium-z', type: 'poison', name: 'Poisonium Z', name_vi: 'Pha Lê Z Độc', z_move_name: 'Acid Downpour', z_move_name_vi: 'Mưa Axit Kịch Độc', bp_cost: 50 },
  { id: 'groundium-z', type: 'ground', name: 'Groundium Z', name_vi: 'Pha Lê Z Đất', z_move_name: 'Tectonic Rage', z_move_name_vi: 'Thịnh Nộ Địa Chấn', bp_cost: 50 },
  { id: 'flyinium-z', type: 'flying', name: 'Flyinium Z', name_vi: 'Pha Lê Z Bay', z_move_name: 'Supersonic Skystrike', z_move_name_vi: 'Thiên Kích Siêu Thanh', bp_cost: 50 },
  { id: 'psychium-z', type: 'psychic', name: 'Psychium Z', name_vi: 'Pha Lê Z Tâm Linh', z_move_name: 'Shattered Psyche', z_move_name_vi: 'Niệm Lực Vỡ Vụn', bp_cost: 50 },
  { id: 'buginium-z', type: 'bug', name: 'Buginium Z', name_vi: 'Pha Lê Z Côn Trùng', z_move_name: 'Savage Spin-Out', z_move_name_vi: 'Kén Tơ Cuồng Nộ', bp_cost: 50 },
  { id: 'rockium-z', type: 'rock', name: 'Rockium Z', name_vi: 'Pha Lê Z Đá', z_move_name: 'Continental Crush', z_move_name_vi: 'Thiên Thạch Nghiền Nát', bp_cost: 50 },
  { id: 'ghostium-z', type: 'ghost', name: 'Ghostium Z', name_vi: 'Pha Lê Z Ma', z_move_name: 'Never-Ending Nightmare', z_move_name_vi: 'Ác Mộng Vô Tận', bp_cost: 50 },
  { id: 'dragonium-z', type: 'dragon', name: 'Dragonium Z', name_vi: 'Pha Lê Z Rồng', z_move_name: 'Devastating Drake', z_move_name_vi: 'Long Vương Hủy Diệt', bp_cost: 50 },
  { id: 'darkinium-z', type: 'dark', name: 'Darkinium Z', name_vi: 'Pha Lê Z Bóng Tối', z_move_name: 'Black Hole Eclipse', z_move_name_vi: 'Hố Đen Nhật Thực', bp_cost: 50 },
  { id: 'steelium-z', type: 'steel', name: 'Steelium Z', name_vi: 'Pha Lê Z Thép', z_move_name: 'Corkscrew Crash', z_move_name_vi: 'Mũi Khoan Cương Thiết', bp_cost: 50 },
  { id: 'fairium-z', type: 'fairy', name: 'Fairium Z', name_vi: 'Pha Lê Z Tiên', z_move_name: 'Twinkle Tackle', z_move_name_vi: 'Tinh Tú Lấp Lánh', bp_cost: 50 },
];

export function buildShopCatalog(tms: TMDef[]): ShopItemDef[] {
  const catalog: ShopItemDef[] = [];

  // 1. All 16 Poke Balls
  for (const ball of POKEBALLS_16) {
    catalog.push({
      item_id: ball.id,
      name_vi: ball.name_vi,
      category: 'ball',
      currency: ball.id === 'master-ball' ? 'raid_emblems' : 'pokedollars',
      price: ball.id === 'master-ball' ? 0 : ball.price,
      description: ball.condition_desc,
    });
  }

  // 2. Medicines (Heal / Status / Revive)
  const medicines: ShopItemDef[] = [
    { item_id: 'potion', name_vi: 'Potion', category: 'medicine', currency: 'pokedollars', price: 300, description: 'Hồi phục 20 HP cho 1 Pokémon.', heal_hp: 20 },
    { item_id: 'super-potion', name_vi: 'Super Potion', category: 'medicine', currency: 'pokedollars', price: 700, description: 'Hồi phục 60 HP cho 1 Pokémon.', heal_hp: 60 },
    { item_id: 'hyper-potion', name_vi: 'Hyper Potion', category: 'medicine', currency: 'pokedollars', price: 1200, description: 'Hồi phục 120 HP cho 1 Pokémon.', heal_hp: 120 },
    { item_id: 'max-potion', name_vi: 'Max Potion', category: 'medicine', currency: 'pokedollars', price: 2500, description: 'Hồi phục toàn bộ 100% HP cho 1 Pokémon.', heal_hp: 9999 },
    { item_id: 'full-restore', name_vi: 'Full Restore', category: 'medicine', currency: 'pokedollars', price: 3000, description: 'Hồi phục 100% HP và giải sạch mọi Trạng thái bất lợi.', heal_hp: 9999, cures_status: true },
    { item_id: 'antidote', name_vi: 'Antidote (Giải Độc)', category: 'medicine', currency: 'pokedollars', price: 200, description: 'Giải trạng thái Trúng Độc (Poison / Badly Poisoned).', cures_status: true },
    { item_id: 'paralyze-heal', name_vi: 'Paralyze Heal (Giải Tê)', category: 'medicine', currency: 'pokedollars', price: 200, description: 'Giải trạng thái Tê Liệt (Paralysis).', cures_status: true },
    { item_id: 'burn-heal', name_vi: 'Burn Heal (Trị Bỏng)', category: 'medicine', currency: 'pokedollars', price: 200, description: 'Giải trạng thái Bỏng (Burn).', cures_status: true },
    { item_id: 'ice-heal', name_vi: 'Ice Heal (Tan Băng)', category: 'medicine', currency: 'pokedollars', price: 200, description: 'Giải trạng thái Đóng Băng (Freeze).', cures_status: true },
    { item_id: 'awakening', name_vi: 'Awakening (Đánh Thức)', category: 'medicine', currency: 'pokedollars', price: 250, description: 'Đánh thức Pokémon đang bị Ngủ (Sleep).', cures_status: true },
    { item_id: 'full-heal', name_vi: 'Full Heal (Giải Bách Trạng)', category: 'medicine', currency: 'pokedollars', price: 600, description: 'Giải sạch toàn bộ Trạng thái chính và Hỗn loạn.', cures_status: true },
    { item_id: 'revive', name_vi: 'Revive (Hồi Sinh)', category: 'medicine', currency: 'pokedollars', price: 1500, description: 'Hồi sinh 1 Pokémon đã ngất với 50% Max HP.', revive: true },
    { item_id: 'max-revive', name_vi: 'Max Revive (Đại Hồi Sinh)', category: 'medicine', currency: 'pokedollars', price: 4000, description: 'Hồi sinh 1 Pokémon đã ngất với 100% Max HP.', revive: true, heal_hp: 9999 },
    { item_id: 'ether', name_vi: 'Ether (Hồi PP)', category: 'medicine', currency: 'pokedollars', price: 1200, description: 'Hồi phục 10 PP cho 1 chiêu thức của Pokémon.' },
    { item_id: 'max-elixir', name_vi: 'Max Elixir (Hồi Toàn Bộ PP)', category: 'medicine', currency: 'pokedollars', price: 4500, description: 'Hồi phục 100% PP cho cả 4 chiêu thức của Pokémon.' },
  ];
  catalog.push(...medicines);

  // 3. Evolution Stones & Evolution Items
  const stones: ShopItemDef[] = [
    { item_id: 'fire-stone', name_vi: 'Đá Lửa (Fire Stone)', category: 'stone', currency: 'pokedollars', price: 3000, description: 'Tiến hóa Vulpix, Growlithe, Eevee (Flareon).' },
    { item_id: 'water-stone', name_vi: 'Đá Nước (Water Stone)', category: 'stone', currency: 'pokedollars', price: 3000, description: 'Tiến hóa Poliwhirl, Shellder, Staryu, Eevee (Vaporeon).' },
    { item_id: 'thunder-stone', name_vi: 'Đá Sấm Sét (Thunder Stone)', category: 'stone', currency: 'pokedollars', price: 3000, description: 'Tiến hóa Pikachu, Eevee (Jolteon), Magneton (Magnezone).' },
    { item_id: 'leaf-stone', name_vi: 'Đá Lá (Leaf Stone)', category: 'stone', currency: 'pokedollars', price: 3000, description: 'Tiến hóa Gloom, Weepinbell, Exeggcute, Eevee (Leafeon).' },
    { item_id: 'moon-stone', name_vi: 'Đá Mặt Trăng (Moon Stone)', category: 'stone', currency: 'pokedollars', price: 5000, description: 'Tiến hóa Nidorina, Nidorino, Clefairy, Jigglypuff.' },
    { item_id: 'sun-stone', name_vi: 'Đá Mặt Trời (Sun Stone)', category: 'stone', currency: 'pokedollars', price: 5000, description: 'Tiến hóa Gloom thành Bellossom.' },
    { item_id: 'ice-stone', name_vi: 'Đá Băng (Ice Stone)', category: 'stone', currency: 'pokedollars', price: 5000, description: 'Tiến hóa Eevee thành Glaceon.' },
    { item_id: 'dusk-stone', name_vi: 'Đá Hoàng Hôn (Dusk Stone)', category: 'stone', currency: 'pokedollars', price: 5000, description: 'Đá tiến hóa hệ Bóng Tối / Ma đặc biệt.' },
    { item_id: 'shiny-stone', name_vi: 'Đá Tinh Quang (Shiny Stone)', category: 'stone', currency: 'pokedollars', price: 5000, description: 'Đá tiến hóa ánh sáng cao cấp.' },
    { item_id: 'linking-cord', name_vi: 'Dây Liên Kết (Linking Cord)', category: 'stone', currency: 'pokedollars', price: 8000, description: 'Tiến hóa Solo các loài tiến hóa Giao dịch (Alakazam, Machamp, Golem, Gengar).' },
    { item_id: 'metal-coat', name_vi: 'Lớp Phủ Kim Loại (Metal Coat)', category: 'stone', currency: 'bp', price: 30, description: 'Tiến hóa Onix thành Steelix và Scyther thành Scizor.' },
    { item_id: 'kings-rock', name_vi: 'Vương Miện Đá (King\'s Rock)', category: 'stone', currency: 'bp', price: 30, description: 'Tiến hóa Poliwhirl thành Politoed và Slowpoke thành Slowking.' },
    { item_id: 'dragon-scale', name_vi: 'Vảy Rồng (Dragon Scale)', category: 'stone', currency: 'bp', price: 30, description: 'Tiến hóa Seadra thành Kingdra.' },
    { item_id: 'up-grade', name_vi: 'Module Nâng Cấp (Upgrade)', category: 'stone', currency: 'bp', price: 30, description: 'Tiến hóa Porygon thành Porygon2.' },
    { item_id: 'dubious-disc', name_vi: 'Đĩa Dữ Liệu Ẩn (Dubious Disc)', category: 'stone', currency: 'bp', price: 35, description: 'Tiến hóa Porygon2 thành Porygon-Z.' },
    { item_id: 'protector', name_vi: 'Giáp Bảo Hộ (Protector)', category: 'stone', currency: 'bp', price: 35, description: 'Tiến hóa Rhydon thành Rhyperior.' },
    { item_id: 'electirizer', name_vi: 'Bộ Kích Điện (Electirizer)', category: 'stone', currency: 'bp', price: 35, description: 'Tiến hóa Electabuzz thành Electivire.' },
    { item_id: 'magmarizer', name_vi: 'Bộ Kích Dung Nham (Magmarizer)', category: 'stone', currency: 'bp', price: 35, description: 'Tiến hóa Magmar thành Magmortar.' },
    { item_id: 'black-augurite', name_vi: 'Khoáng Thạch Đen (Black Augurite)', category: 'stone', currency: 'bp', price: 40, description: 'Tiến hóa Scyther thành Kleavor.' },
    // Gen 2-9 Evolution Stones & Items
    { item_id: 'dawn-stone', name_vi: 'Đá Bình Minh (Dawn Stone)', category: 'stone', currency: 'pokedollars', price: 5000, description: 'Tiến hóa Kirlia (Nam) thành Gallade và Snorunt (Nữ) thành Froslass.' },
    { item_id: 'oval-stone', name_vi: 'Đá Trứng (Oval Stone)', category: 'stone', currency: 'pokedollars', price: 4000, description: 'Tiến hóa Happiny thành Chansey.' },
    { item_id: 'prism-scale', name_vi: 'Vảy Lăng Kính (Prism Scale)', category: 'stone', currency: 'bp', price: 30, description: 'Tiến hóa Feebas thành Milotic.' },
    { item_id: 'razor-claw', name_vi: 'Vuốt Sắc (Razor Claw)', category: 'stone', currency: 'bp', price: 30, description: 'Tiến hóa Sneasel thành Weavile.' },
    { item_id: 'razor-fang', name_vi: 'Nanh Sắc (Razor Fang)', category: 'stone', currency: 'bp', price: 30, description: 'Tiến hóa Gligar thành Gliscor.' },
    { item_id: 'reaper-cloth', name_vi: 'Vải Tử Thần (Reaper Cloth)', category: 'stone', currency: 'bp', price: 35, description: 'Tiến hóa Dusclops thành Dusknoir.' },
    { item_id: 'deep-sea-tooth', name_vi: 'Răng Biển Sâu (Deep Sea Tooth)', category: 'stone', currency: 'bp', price: 30, description: 'Tiến hóa Clamperl thành Huntail.' },
    { item_id: 'deep-sea-scale', name_vi: 'Vảy Biển Sâu (Deep Sea Scale)', category: 'stone', currency: 'bp', price: 30, description: 'Tiến hóa Clamperl thành Gorebyss.' },
    { item_id: 'whipped-dream', name_vi: 'Kem Ngọt (Whipped Dream)', category: 'stone', currency: 'bp', price: 25, description: 'Tiến hóa Swirlix thành Slurpuff.' },
    { item_id: 'sachet', name_vi: 'Túi Hương (Sachet)', category: 'stone', currency: 'bp', price: 25, description: 'Tiến hóa Spritzee thành Aromatisse.' },
    { item_id: 'tart-apple', name_vi: 'Táo Chua (Tart Apple)', category: 'stone', currency: 'pokedollars', price: 5000, description: 'Tiến hóa Applin thành Flapple.' },
    { item_id: 'sweet-apple', name_vi: 'Táo Ngọt (Sweet Apple)', category: 'stone', currency: 'pokedollars', price: 5000, description: 'Tiến hóa Applin thành Appletun.' },
    { item_id: 'syrupy-apple', name_vi: 'Táo Mật (Syrupy Apple)', category: 'stone', currency: 'pokedollars', price: 6000, description: 'Tiến hóa Applin thành Dipplin.' },
    { item_id: 'cracked-pot', name_vi: 'Ấm Trà Nứt (Cracked Pot)', category: 'stone', currency: 'pokedollars', price: 5000, description: 'Tiến hóa Sinistea thành Polteageist.' },
    { item_id: 'chipped-pot', name_vi: 'Ấm Trà Mẻ (Chipped Pot)', category: 'stone', currency: 'pokedollars', price: 6000, description: 'Tiến hóa Sinistea (Antique) thành Polteageist.' },
    { item_id: 'galarica-cuff', name_vi: 'Vòng Tay Galarica (Galarica Cuff)', category: 'stone', currency: 'bp', price: 30, description: 'Tiến hóa Slowpoke thành Slowbro (Galar).' },
    { item_id: 'galarica-wreath', name_vi: 'Vòng Hoa Galarica (Galarica Wreath)', category: 'stone', currency: 'bp', price: 30, description: 'Tiến hóa Slowpoke thành Slowking (Galar).' },
    { item_id: 'scroll-of-darkness', name_vi: 'Cuộn Trục Bóng Tối (Scroll of Darkness)', category: 'stone', currency: 'bp', price: 80, description: 'Tiến hóa Kubfu thành Urshifu (Single Strike).' },
    { item_id: 'scroll-of-waters', name_vi: 'Cuộn Trục Thủy Lưu (Scroll of Waters)', category: 'stone', currency: 'bp', price: 80, description: 'Tiến hóa Kubfu thành Urshifu (Rapid Strike).' },
    { item_id: 'peat-block', name_vi: 'Khối Than Bùn (Peat Block)', category: 'stone', currency: 'bp', price: 40, description: 'Tiến hóa Ursaring thành Ursaluna.' },
    { item_id: 'auspicious-armor', name_vi: 'Giáp Cát Tường (Auspicious Armor)', category: 'stone', currency: 'bp', price: 45, description: 'Tiến hóa Charcadet thành Armarouge.' },
    { item_id: 'malicious-armor', name_vi: 'Giáp Ác Ý (Malicious Armor)', category: 'stone', currency: 'bp', price: 45, description: 'Tiến hóa Charcadet thành Ceruledge.' },
    { item_id: 'leaders-crest', name_vi: 'Huy Chương Thủ Lĩnh (Leader\'s Crest)', category: 'stone', currency: 'bp', price: 45, description: 'Tiến hóa Bisharp thành Kingambit.' },
    { item_id: 'gimmighoul-coin-pouch', name_vi: 'Túi 999 Xu Gimmighoul', category: 'stone', currency: 'bp', price: 60, description: 'Tiến hóa Gimmighoul thành Gholdengo.' },
    { item_id: 'unremarkable-teacup', name_vi: 'Tách Trà Thường', category: 'stone', currency: 'pokedollars', price: 5000, description: 'Tiến hóa Poltchageist thành Sinistcha.' },
    { item_id: 'masterpiece-teacup', name_vi: 'Tách Trà Tuyệt Tác', category: 'stone', currency: 'pokedollars', price: 6000, description: 'Tiến hóa Poltchageist (Artisan) thành Sinistcha.' },
    { item_id: 'metal-alloy', name_vi: 'Hợp Kim Cương Thiết (Metal Alloy)', category: 'stone', currency: 'bp', price: 50, description: 'Tiến hóa Duraludon thành Archaludon.' },
    { item_id: 'evolution-catalyst', name_vi: 'Tinh Thể Tiến Hóa (Evolution Catalyst)', category: 'stone', currency: 'pokedollars', price: 1500, description: 'Tinh thể kích hoạt tiến hóa thủ công cho các loài đã đạt điều kiện cấp độ, tình bạn hoặc chiêu thức (có tỷ lệ thất bại theo độ hiếm & bậc).' },
  ];
  catalog.push(...stones);

  // 4. Shop TMs (Celadon TM09-TM26 + Regional TM61-TM100)
  for (const tm of tms) {
    if ((tm.source_group === 'celadon' || tm.source_group === 'regional') && tm.price) {
      catalog.push({
        item_id: tm.code,
        name_vi: `${tm.code} — ${tm.move_name}`,
        category: 'tm',
        currency: 'pokedollars',
        price: tm.price,
        description: `Đĩa Kỹ Thuật tái sử dụng vô hạn (${tm.source_label}).`,
      });
    }
  }

  // 4B. 18 Z-Crystals (BP Shop)
  for (const zc of Z_CRYSTALS_18) {
    catalog.push({
      item_id: zc.id,
      name_vi: `${zc.name_vi} (${zc.name})`,
      category: 'relic',
      currency: 'bp',
      price: zc.bp_cost,
      description: `Kích hoạt Z-Move ${zc.z_move_name_vi} (${zc.z_move_name}) hệ ${TYPE_META_18[zc.type].name_vi} (1 lần/trận).`,
    });
  }

  // 5. All 36 Battle Relics (BP Shop: 40 BP)
  for (const rlc of RELICS_36) {
    catalog.push({
      item_id: rlc.id,
      name_vi: `${rlc.name_vi} (${rlc.name})`,
      category: 'relic',
      currency: 'bp',
      price: rlc.bp_cost,
      description: rlc.effect_desc,
    });
  }

  // 6. All 19 Competitive Held Items Group B (BP Shop)
  for (const item of HELD_ITEMS_19) {
    catalog.push({
      item_id: item.id,
      name_vi: `${item.name_vi} (${item.name})`,
      category: 'relic',
      currency: 'bp',
      price: item.bp_cost,
      description: `${item.effect_desc} [PvE / Raid / Battle Tower / Sandbox]`,
    });
  }

  // 7. All 18 Cosmetics (Salon Celadon)
  for (const cos of COSMETICS_18) {
    catalog.push({
      item_id: cos.id,
      name_vi: cos.name_vi,
      category: 'cosmetic',
      currency: 'pokedollars',
      price: 15000,
      description: `Trang sức ngoại hình Pokémon hệ ${TYPE_META_18[cos.type].name_vi} (0% chỉ số chiến đấu).`,
    });
  }

  // 8. Endgame Materials & Training Items
  const materials: ShopItemDef[] = [
    { item_id: 'rare-candy', name_vi: 'Kẹo Thần Kỳ (Rare Candy)', category: 'material', currency: 'bp', price: 20, description: 'Tăng ngay 1 cấp độ cho Pokémon.' },
    { item_id: 'ability-capsule', name_vi: 'Viên Đổi Nội Tại (Ability Capsule)', category: 'material', currency: 'bp', price: 50, description: 'Chuyển đổi qua lại giữa 2 Nội tại Thường của Pokémon.' },
    { item_id: 'ability-patch', name_vi: 'Bản Vá Nội Tại Ẩn (Ability Patch)', category: 'material', currency: 'bp', price: 150, description: 'Mở khóa Nội tại Ẩn (Hidden Ability) cho Pokémon.' },
    { item_id: 'bottle-cap', name_vi: 'Nắp Chai Bạc (Bottle Cap)', category: 'material', currency: 'bp', price: 50, description: 'Hyper Training nâng tối đa 1 chỉ số IV lên 31.' },
    { item_id: 'gold-bottle-cap', name_vi: 'Nắp Chai Vàng (Gold Bottle Cap)', category: 'material', currency: 'raid_emblems', price: 300, description: 'Hyper Training nâng tối đa toàn bộ 6 chỉ số IV lên 31.' },
    { item_id: 'nature-mint', name_vi: 'Bạc Hà Tính Cách (Nature Mint)', category: 'material', currency: 'bp', price: 40, description: 'Thay đổi hiệu ứng tăng/giảm chỉ số của Nature.' },
    { item_id: 'elemental-core', name_vi: 'Lõi Nguyên Tố (Elemental Core)', category: 'material', currency: 'raid_emblems', price: 100, description: 'Nguyên liệu nâng cấp Trang phục Hệ lên Tier II–IV.' },
  ];
  catalog.push(...materials);

  return catalog;
}
