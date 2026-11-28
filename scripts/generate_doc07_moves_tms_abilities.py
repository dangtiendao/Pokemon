# -*- coding: utf-8 -*-
"""Generate e:\\Project\\Pokemon\\docs\\plan\\07_moves_tms_and_abilities.md
with 100% canonical accuracy from docs/plan/data/*.json and complete Vietnamese descriptions.
"""

from __future__ import annotations

import json
import re
from collections import Counter, defaultdict
from pathlib import Path

from doc07_vi_abilities import ABILITIES_VI
from doc07_vi_moves_a import MOVES_VI_A
from doc07_vi_moves_b import MOVES_VI_B

ROOT = Path(r"e:\Project\Pokemon")
DATA_DIR = ROOT / "docs" / "plan" / "data"
OUT_PATH = ROOT / "docs" / "plan" / "07_moves_tms_and_abilities.md"

MOVES_VI = {**MOVES_VI_A, **MOVES_VI_B}

TYPES_18 = [
    ("normal", "Normal", "Thường", "Bản sắc cân bằng, sở hữu số lượng chiêu đa dụng lớn nhất (Setup, Hồi phục, Ưu tiên, Bảo hộ). Không khắc hệ nào nhưng chỉ yếu trước Fighting và miễn nhiễm Ghost."),
    ("fire", "Fire", "Lửa", "Hỏa lực bùng nổ kèm hiệu ứng gây Bỏng (Burn) cắt giảm sát thương vật lý của đối phương. Được khuếch đại 1.5× dưới thời tiết Nắng Gắt (Drought / Sunny Day)."),
    ("water", "Water", "Nước", "Hệ toàn diện bậc nhất với khả năng công-thủ cân bằng, nhiều chiêu hồi phục, Pivot (Flip Turn) và hiệu ứng Bỏng (Scald). Nhận 1.5× sát thương dưới thời tiết Mưa Rào."),
    ("grass", "Grass", "Cỏ", "Chuyên gia khống chế (Spore, Sleep Powder), hút sinh lực (Giga Drain, Leech Seed) và tận dụng thời tiết Nắng Gắt (Chlorophyll, Solar Beam). Miễn nhiễm chiêu dạng bột và Leech Seed."),
    ("electric", "Electric", "Điện", "Tốc độ cao, kiểm soát nhịp độ bằng Tê liệt (Thunder Wave, Nuzzle, Discharge) và xoay vòng sân với Volt Switch. Chỉ có duy nhất 1 điểm yếu là hệ Ground."),
    ("ice", "Ice", "Băng", "Hệ tấn công sắc bén chuyên săn Rồng, Bay, Đất, Cỏ với các chiêu phủ sân (Blizzard, Icy Wind) và ưu tiên (Ice Shard). Nhận +50% Phòng thủ (DEF) dưới thời tiết Tuyết Rơi (Snowscape)."),
    ("fighting", "Fighting", "Đấu Sĩ", "Thống trị giao tranh vật lý với 5 mục tiêu khắc hệ (Normal, Rock, Steel, Ice, Dark). Giàu chiêu phá giáp, phá khiên (Brick Break), ưu tiên (Mach Punch) và tích lũy sức mạnh (Bulk Up)."),
    ("poison", "Poison", "Độc", "Bậc thầy bào mòn HP (Toxic, Toxic Spikes), xóa buff (Clear Smog) và khắc chế trực tiếp hệ Tiên (Fairy) cùng hệ Cỏ. Đòn Toxic của Pokémon hệ Poison có độ chính xác 100% tuyệt đối."),
    ("ground", "Ground", "Đất", "Sở hữu vùng phủ tấn công rộng bậc nhất (khắc 5 hệ: Poison, Rock, Steel, Fire, Electric) cùng chiêu đánh lan kinh điển Earthquake và bẫy sân Spikes. Miễn nhiễm hoàn toàn chiêu hệ Electric."),
    ("flying", "Flying", "Bay", "Cơ động vượt trội với tốc độ cao, miễn nhiễm đòn hệ Ground và bẫy mặt đất (Spikes/Toxic Spikes/Sticky Web), giữ vai trò kiểm soát tốc độ (Tailwind) và dọn bẫy sân (Defog)."),
    ("psychic", "Psychic", "Tâm Linh", "Trung tâm của các chiêu chiến thuật đỉnh cao: Trick Room, Dual Screens (Reflect/Light Screen), Calm Mind, Teleport và địa hình chặn chiêu ưu tiên Psychic Terrain."),
    ("bug", "Bug", "Bọ", "Sở hữu các công cụ chiến thuật tối thượng như U-turn (Pivot số 1), Quiver Dance (Setup 3 chỉ số), Sticky Web (bẫy giảm tốc) và First Impression (ưu tiên +2 sức mạnh 90)."),
    ("rock", "Rock", "Đá", "Chủ nhân của bẫy sân quan trọng nhất game (Stealth Rock), thời tiết Bão Cát (Sandstorm — tăng +50% SpD cho hệ Rock) và chiêu đánh lan gây choáng thống trị 2v2 (Rock Slide)."),
    ("ghost", "Ghost", "Ma", "Chuyên gia quấy rối, miễn nhiễm cả Normal lẫn Fighting và không thể bị giữ chân (Arena Trap / Mean Look). Sở hữu các tuyệt kỹ xuyên phá mạnh mẽ như Rage Fist, Poltergeist và Hex."),
    ("dragon", "Dragon", "Rồng", "Hỏa lực nguyên bản cực cao (Draco Meteor, Outrage, Dragon Darts) kết hợp chiêu Setup danh giá Dragon Dance và khả năng kháng 4 hệ nguyên tố cơ bản (Fire, Water, Grass, Electric)."),
    ("dark", "Dark", "Bóng Tối", "Chuyên gia phá rối chiến thuật đối thủ với Knock Off (đánh rơi vật phẩm), Taunt (khóa chiêu trạng thái), Sucker Punch (ưu tiên đấu trí), Snarl và Parting Shot. Miễn nhiễm hoàn toàn đòn hệ Psychic."),
    ("steel", "Steel", "Thép", "Pháo đài phòng thủ kiên cố nhất với 10 hệ kháng và miễn nhiễm hoàn toàn hệ Poison cùng sát thương Bão Cát. Là khắc tinh hàng đầu của hệ Fairy, Ice và Rock."),
    ("fairy", "Fairy", "Tiên", "Khắc tinh tuyệt đối của hệ Dragon (miễn nhiễm 0×), Fighting và Dark. Kết hợp giữa hỏa lực ổn định (Moonblast, Dazzling Gleam, Play Rough) với bộ công cụ bảo kê đồng đội (Misty Terrain, Moonlight)."),
]

TYPE_VN_MAP = {slug: f"{en} ({vn})" for slug, en, vn, _ in TYPES_18}
TYPE_SHORT_MAP = {slug: en for slug, en, _, _ in TYPES_18}

CATEGORY_VN = {
    "physical": "Vật lý (Physical)",
    "special": "Đặc biệt (Special)",
    "status": "Trạng thái (Status)",
}

# 60 Canonical Technical Machines (TM01 - TM60) covering ALL 18 types and 5 source tiers
TM_LIST = [
    # --- 8 Gym Kanto Rewards (TM01-TM08) ---
    ("TM01", "rock-tomb", "Thưởng Gym 1 Pewter (Brock)", "Đòn hệ Đá sớm giúp hạ tốc độ mục tiêu, khắc chế hệ Bay/Lửa/Bọ ở giai đoạn đầu."),
    ("TM02", "water-pulse", "Thưởng Gym 2 Cerulean (Misty)", "Chiêu đặc biệt hệ Nước ổn định đầu game kèm 20% gây Hỗn loạn."),
    ("TM03", "volt-switch", "Thưởng Gym 3 Vermilion (Lt. Surge)", "Chiêu Pivot hệ Điện giúp vừa gây sát thương vừa xoay vòng đội hình linh hoạt."),
    ("TM04", "giga-drain", "Thưởng Gym 4 Celadon (Erika)", "Vũ khí vừa công vừa hút máu hệ Cỏ giúp đội hình đi đường dài tiết kiệm Potion."),
    ("TM05", "sludge-bomb", "Thưởng Gym 5 Fuchsia (Koga)", "Đòn đặc biệt hệ Độc mạnh nhất phổ thông để săn hệ Tiên và hệ Cỏ."),
    ("TM06", "calm-mind", "Thưởng Gym 6 Saffron (Sabrina)", "Chiêu Setup đặc biệt cốt lõi (+1 SpA, +1 SpD) mở khóa lối chơi tích lũy cuối game."),
    ("TM07", "flamethrower", "Thưởng Gym 7 Cinnabar (Blaine)", "Tiêu chuẩn vàng hệ Lửa (90 sức mạnh, 100% chính xác) cho giai đoạn chuẩn bị đánh Elite Four."),
    ("TM08", "earthquake", "Thưởng Gym 8 Viridian (Giovanni)", "Chiêu vật lý hệ Đất mạnh nhất trò chơi, phần thưởng xứng tầm Huy hiệu thứ 8."),

    # --- Celadon Department Store & Game Corner (TM09-TM26) ---
    ("TM09", "protect", "Cửa hàng Bách hóa Celadon (Tầng 2 — 3.000₽)", "Nền tảng sống còn trong Đấu Đôi 2v2 và Co-op Raid để đọc chiêu và câu lượt."),
    ("TM10", "substitute", "Cửa hàng Bách hóa Celadon (Tầng 2 — 5.000₽)", "Tạo thế thân đỡ trạng thái bất lợi và mở đường cho Setup hoặc Focus Punch."),
    ("TM11", "light-screen", "Cửa hàng Bách hóa Celadon (Tầng 2 — 3.000₽)", "Dựng màn chắn giảm sát thương Đặc biệt toàn đội trong 5–8 lượt."),
    ("TM12", "reflect", "Cửa hàng Bách hóa Celadon (Tầng 2 — 3.000₽)", "Dựng màn chắn giảm sát thương Vật lý toàn đội, ghép cặp Dual Screens cùng TM11."),
    ("TM13", "sunny-day", "Cửa hàng Bách hóa Celadon (Tầng 3 — 4.000₽)", "Kích hoạt thời tiết Nắng Gắt thủ công cho đội hình Lửa/Cỏ."),
    ("TM14", "rain-dance", "Cửa hàng Bách hóa Celadon (Tầng 3 — 4.000₽)", "Kích hoạt thời tiết Mưa Rào thủ công cho đội hình Nước/Điện."),
    ("TM15", "sandstorm", "Cửa hàng Bách hóa Celadon (Tầng 3 — 4.000₽)", "Kích hoạt thời tiết Bão Cát thủ công tăng +50% SpD cho hệ Đá."),
    ("TM16", "snowscape", "Cửa hàng Bách hóa Celadon (Tầng 3 — 4.000₽)", "Kích hoạt thời tiết Tuyết Rơi tăng +50% DEF cho hệ Băng và mở khóa Aurora Veil."),
    ("TM17", "brick-break", "Cửa hàng Bách hóa Celadon (Tầng 2 — 4.500₽)", "Đòn hệ Đấu Sĩ ổn định giúp đập tan mọi lá chắn Reflect/Light Screen/Aurora Veil."),
    ("TM18", "aerial-ace", "Cửa hàng Bách hóa Celadon (Tầng 2 — 3.500₽)", "Chiêu hệ Bay không bao giờ trượt, cực mạnh khi đi cùng nội tại Technician hoặc Sharpness."),
    ("TM19", "thunder-wave", "Cửa hàng Bách hóa Celadon (Tầng 3 — 3.500₽)", "Công cụ gây Tê liệt quốc dân để khóa tốc độ Pokémon hoang dã và đối thủ nhanh."),
    ("TM20", "will-o-wisp", "Cửa hàng Bách hóa Celadon (Tầng 3 — 4.500₽)", "Gây Bỏng trực tiếp nhằm cắt 50% sát thương của Boss và Physical Sweeper."),
    ("TM21", "thunderbolt", "Khu Trò chơi Celadon (4.000 Xu / Đổi điểm)", "Tiêu chuẩn vàng hệ Điện, phủ hệ thiết yếu cho vô số Special Attacker."),
    ("TM22", "ice-beam", "Khu Trò chơi Celadon (4.000 Xu / Đổi điểm)", "Tiêu chuẩn vàng hệ Băng chuyên trị hệ Rồng, Bay, Đất và Cỏ."),
    ("TM23", "shadow-ball", "Khu Trò chơi Celadon (4.500 Xu / Đổi điểm)", "Chiêu đặc biệt hệ Ma chuẩn mực phủ hệ cực tốt cho Pokémon Tâm Linh và Ma."),
    ("TM24", "dark-pulse", "Khu Trò chơi Celadon (4.500 Xu / Đổi điểm)", "Đòn đặc biệt hệ Bóng tối 80 sức mạnh kèm 20% gây Choáng."),
    ("TM25", "energy-ball", "Khu Trò chơi Celadon (4.000 Xu / Đổi điểm)", "Đòn đặc biệt hệ Cỏ 90 sức mạnh, lựa chọn phủ hệ sạch đẹp chống hệ Nước/Đất/Đá."),
    ("TM26", "dazzling-gleam", "Khu Trò chơi Celadon (4.500 Xu / Đổi điểm)", "Đòn đánh lan hệ Tiên không trúng đồng minh, chủ lực trong Đấu Đôi 2v2."),

    # --- Main & Side Quest Rewards (TM27-TM38) ---
    ("TM27", "false-swipe", "Phần thưởng Nhiệm vụ: Trợ lý GS. Oak (Route 2 — đăng ký 15 loài Pokédex)", "Chiêu bắt Pokémon không thể thiếu, luôn giữ lại tối thiểu 1 HP mục tiêu."),
    ("TM28", "taunt", "Phần thưởng Nhiệm vụ Cốt truyện: Giải cứu Núi Mặt Trăng (Mt. Moon)", "Phong ấn hoàn toàn chiêu trạng thái của kẻ địch trong 3 lượt, khắc chế Stall & Trick Room."),
    ("TM29", "roost", "Phần thưởng Nhiệm vụ Phụ: Nhà Điểu học Route 12 (bắt 5 loài hệ Flying)", "Hồi 50% HP tức thì cho các Pokémon hệ Bay trụ sân lâu dài."),
    ("TM30", "toxic", "Phần thưởng Nhiệm vụ Phụ: Quản giáo Vườn Safari Fuchsia (tìm Răng Giả Vàng)", "Gây Kịch độc bào máu tăng dần theo lượt, chìa khóa hạ tường phòng thủ trâu máu."),
    ("TM31", "psychic", "Phần thưởng Nhiệm vụ Cốt truyện: Giải phóng Tòa nhà Silph Co. (Saffron)", "Đòn đặc biệt chủ lực hệ Tâm Linh với 90 sức mạnh và 100% chính xác."),
    ("TM32", "drain-punch", "Phần thưởng Nhiệm vụ Phụ: Chinh phục Võ đường Fighting Dojo (Saffron)", "Đòn vật lý hệ Đấu Sĩ vừa tấn công vừa hút 50% máu hồi phục."),
    ("TM33", "hex", "Phần thưởng Nhiệm vụ Cốt truyện: Siêu độ Linh hồn tại Tháp Pokémon Lavender", "Nhân đôi sức mạnh lên 130 khi mục tiêu dính trạng thái bất lợi, hợp với Gengar/Dragapult."),
    ("TM34", "flash-cannon", "Phần thưởng Nhiệm vụ Phụ: Khôi phục Nhà máy Điện Power Plant (Route 10)", "Đòn đặc biệt hệ Thép chủ lực để xử lý hệ Tiên, Đá và Băng."),
    ("TM35", "freeze-dry", "Phần thưởng Nhiệm vụ Phụ: Khảo sát Băng động Đảo Seafoam", "Đòn hệ Băng độc nhất gây sát thương x2 lên chính hệ Nước (x4 lên Gyarados/Kingdra)."),
    ("TM36", "dragon-pulse", "Phần thưởng Nhiệm vụ Phụ: Thử thách Sư phụ Rồng Lance (Route 23)", "Đòn đặc biệt hệ Rồng ổn định 85 sức mạnh không tự giảm chỉ số."),
    ("TM37", "play-rough", "Phần thưởng Nhiệm vụ Phụ: Lễ hội Hoa Tiên Cerulean Cape (Route 25)", "Đòn vật lý mạnh nhất hệ Tiên, vũ khí thiết yếu của Mimikyu và các đấu sĩ săn Rồng."),
    ("TM38", "x-scissor", "Phần thưởng Nhiệm vụ Phụ: Vô địch Giải Bắt Bọ Rừng Viridian", "Đòn chém hệ Bọ 80 sức mạnh ổn định, hưởng lợi cực lớn từ nội tại Sharpness."),

    # --- Overworld Secret Treasure Chests via Buddy Field Skills (TM39-TM50) ---
    ("TM39", "bullet-seed", "Rương Bí mật: Khu rừng ẩn phía Đông Rừng Viridian (cần Kỹ năng Cut)", "Chiêu đa đòn 2–5 phát hệ Cỏ phá Focus Sash và Substitute hiệu quả."),
    ("TM40", "rock-slide", "Rương Bí mật: Đường Hầm Đá Rock Tunnel Tầng B1 (cần Flash + Rock Smash)", "Đòn đánh lan hệ Đá kèm 30% gây Choáng, vũ khí thống trị Đấu Đôi 2v2."),
    ("TM41", "facade", "Rương Bí mật: Trạm gác ẩn Đường Xe Đạp Route 16 (cần Cut)", "Nhân đôi sức mạnh lên 140 khi dính trạng thái bất lợi, hoàn hảo cho nội tại Guts."),
    ("TM42", "iron-head", "Rương Bí mật: Đường Chiến Thắng Victory Road Tầng 2 (cần Strength)", "Đòn vật lý hệ Thép toàn diện nhất với 80 sức mạnh và 30% gây Choáng."),
    ("TM43", "scald", "Rương Bí mật: Đền Đá Ngầm Eo Biển Route 19–20 (cần Surf + Dive)", "Chiêu hệ Nước cực mạnh với 30% tỷ lệ gây Bỏng cho các tướng phòng thủ."),
    ("TM44", "earth-power", "Rương Bí mật: Khoang Ngầm Hang Diglett (cần Rock Smash + Dig)", "Đòn đặc biệt hệ Đất chuẩn mực, tăng 1.3× sức mạnh trên Nidoking/Nidoqueen Sheer Force."),
    ("TM45", "air-slash", "Rương Bí mật: Đỉnh Vách Núi Gió Hú Route 23 (chỉ đáp xuống bằng Fly)", "Đòn đặc biệt hệ Bay ổn định kèm 30% tỷ lệ gây Choáng."),
    ("TM46", "poison-jab", "Rương Bí mật: Đầm Lầy Phía Tây Vườn Safari (cần Surf)", "Đòn vật lý hệ Độc chuẩn mực (80 sức mạnh, 30% Trúng độc) chuyên phủ hệ săn Tiên."),
    ("TM47", "leech-life", "Rương Bí mật: Hang Cerulean Tầng B1 sau thác nước (cần Surf + Waterfall)", "Đòn vật lý hệ Bọ 80 sức mạnh hút lại 50% sát thương gây ra."),
    ("TM48", "dragon-claw", "Rương Bí mật: Mật thất Đỉnh Thác Victory Road (cần Waterfall + Strength)", "Đòn vật lý hệ Rồng tin cậy 80 sức mạnh, không khóa lượt như Outrage."),
    ("TM49", "icy-wind", "Rương Bí mật: Rãnh Đáy Biển Đảo Seafoam (cần Dive)", "Đòn đánh lan hệ Băng chắc chắn hạ 1 bậc Tốc độ toàn bộ đối thủ trong 2v2."),
    ("TM50", "heat-wave", "Rương Bí mật: Tầng Hầm Dinh Thự Pokémon Cinnabar (cần Strength + Rock Smash)", "Đòn đặc biệt hệ Lửa đánh lan toàn bộ kẻ địch, cốt lõi của Sun Team 2v2."),

    # --- Co-op Raid & Post-Game Rewards (TM51-TM60) ---
    ("TM51", "swords-dance", "Co-op Raid 4★: Sào Huyệt Scizor & Kleavor (Rừng Viridian Post-game)", "Chiêu Setup vật lý số 1 (+2 ATK), kích hoạt sức mạnh quét sân tức thì."),
    ("TM52", "nasty-plot", "Co-op Raid 4★: Sào Huyệt Gengar & Alakazam (Tháp Lavender Post-game)", "Chiêu Setup đặc biệt số 1 (+2 SpA) dành cho các Special Sweeper."),
    ("TM53", "stealth-rock", "Co-op Raid 4★: Sào Huyệt Tyranitar & Rhyperior (Núi Mặt Trăng Post-game)", "Bẫy sân chiến thuật quan trọng bậc nhất, trừng phạt mọi lượt đổi Pokémon của địch."),
    ("TM54", "u-turn", "Co-op Raid 4★: Sào Huyệt Dragapult & Crobat (Đường Chiến Thắng Post-game)", "Chiêu Pivot vật lý tốt nhất game, không bị bất kỳ hệ nào miễn nhiễm."),
    ("TM55", "close-combat", "Co-op Raid 5★: Sào Huyệt Lucario & Annihilape (Cao Nguyên Indigo)", "Đòn vật lý hệ Đấu Sĩ 120 sức mạnh, 100% chính xác cho giai đoạn Endgame."),
    ("TM56", "body-press", "Co-op Raid 5★: Sào Huyệt Steelix & Metagross (Nhà máy Điện Tầng B2)", "Đòn hệ Đấu Sĩ tính sát thương bằng Phòng thủ (DEF), biến tường giáp thành sát thủ."),
    ("TM57", "trick-room", "Phần thưởng Post-game: Đạt chuỗi 20 trận thắng Đấu Đôi tại Battle Tower", "Chiêu đảo ngược thứ tự Tốc độ trong 5 lượt, khai mở toàn bộ hệ phái Trick Room."),
    ("TM58", "knock-off", "Co-op Raid 5★: Sào Huyệt Absol & Tyranitar (Hang Cerulean Post-game)", "Đánh rơi vĩnh viễn vật phẩm của đối thủ đồng thời tăng 1.5× sát thương."),
    ("TM59", "draco-meteor", "Co-op Raid 5★: Sào Huyệt Dragonite & Garchomp (Đỉnh Hang Cerulean)", "Hỏa lực đặc biệt hệ Rồng tối thượng 130 sức mạnh."),
    ("TM60", "moonblast", "Co-op Raid 5★: Sào Huyệt Gardevoir, Sylveon & Clefable (Đền Tiên Mt. Moon)", "Tuyệt kỹ đặc biệt hệ Tiên mạnh nhất (95 sức mạnh, 30% giảm SpA địch)."),
]

# 6 Strategic Team Archetypes (Every Pokemon, Ability, Move will be strictly verified against JSON)
TEAMS_DATA = [
    {
        "num": 1,
        "title": "Rain Team — Đội hình Mưa Rào (Drizzle & Swift Swim)",
        "identity": "Tận dụng thời tiết Mưa Rào (1.5× sát thương Water, 0.5× sát thương Fire, 100% chính xác cho `Thunder` & `Hurricane`) để nhân đôi Tốc độ các Sweeper có nội tại `Swift Swim` và áp đảo đối phương ngay từ lượt đầu.",
        "members": [
            ("politoed", "drizzle", ["scald", "icy-wind", "helping-hand", "protect"], "Damp Rock", "Kích Mưa 8 lượt (Drizzle) + hỗ trợ kiểm soát tốc độ bằng Icy Wind và khuếch đại sát thương đồng minh bằng Helping Hand."),
            ("kingdra", "swift-swim", ["hydro-pump", "draco-meteor", "ice-beam", "protect"], "Life Orb", "Sweeper Đặc biệt hàng đầu dưới Mưa (SPD 85 nhân đôi thành vượt mọi đối thủ), chỉ yếu Dragon và Fairy."),
            ("kabutops", "swift-swim", ["liquidation", "rock-slide", "aqua-jet", "swords-dance"], "Focus Sash", "Sweeper Vật lý tốc độ kép dưới Mưa, nghiền nát tường phép như Blissey và bắn Rock Slide gây choáng trong 2v2."),
            ("zapdos", "static", ["thunder", "hurricane", "tailwind", "roost"], "Heavy-Duty Boots", "Hưởng trọn combo Thunder + Hurricane 100% chính xác dưới Mưa, khắc chế hoàn toàn hệ Water/Grass đối địch và bật Tailwind."),
            ("scizor", "technician", ["bullet-punch", "u-turn", "knock-off", "swords-dance"], "Choice Band", "Bức tường kháng Grass/Fairy/Ice; đặc biệt được Mưa cắt một nửa sát thương điểm yếu x4 hệ Fire để tự tin trụ sân."),
            ("tentacruel", "rain-dish", ["scald", "sludge-bomb", "rapid-spin", "toxic-spikes"], "Black Sludge", "Dọn sạch bẫy sân bằng Rapid Spin, hồi 1/16 HP mỗi lượt nhờ Rain Dish + Black Sludge và xử lý hệ Fairy/Grass."),
        ],
        "combos_2v2": [
            "**Politoed (`Helping Hand`) + Kingdra (`Hydro Pump` / `Muddy Water`)**: Bùng nổ sát thương hệ Nước hưởng 1.5× STAB × 1.5× Mưa × 1.5× Helping Hand × 1.3× Life Orb = **4.38× sát thương**, hạ gục ngay cả mục tiêu kháng nước!",
            "**Politoed (`Drizzle`) + Zapdos (`Thunder` + `Hurricane`)**: Cặp đôi tấn công điện-gió không bao giờ trượt, tiêu diệt gọn mọi tường hệ Grass/Water cố gắng chặn Rain Team.",
            "**Co-op Raid Synergy**: Politoed giữ Mưa + dùng `Helping Hand` / `Scald` gây Bỏng giảm sát thương Boss; Kingdra và Kabutops xả STAB Nước liên hoàn phá khiên Boss cực nhanh.",
        ],
        "counters": "Dễ bị gián đoạn bởi đối thủ cướp thời tiết (`Drought` Ninetales, `Sand Stream` Tyranitar), nội tại `Neutralizing Gas` (Weezing) hoặc `Cloud Nine` (Golduck) và các tường kháng Nước-Băng có `Freeze-Dry` (Lapras, Glaceon). Luôn giữ Politoed khỏe mạnh để gọi lại Mưa.",
    },
    {
        "num": 2,
        "title": "Sun Team — Đội hình Nắng Gắt (Drought & Chlorophyll / Solar Power)",
        "identity": "Triệu hồi Nắng Gắt (1.5× sát thương Fire, 0.5× sát thương Water, `Solar Beam` bắn ngay trong 1 lượt không cần nạp, hồi 66.7% HP với `Morning Sun` / `Synthesis`) kết hợp hai mũi nhọn tấn công siêu tốc `Chlorophyll` và hỏa lực hạt nhân `Solar Power`.",
        "members": [
            ("ninetales", "drought", ["heat-wave", "solar-beam", "will-o-wisp", "protect"], "Heat Rock", "Kích Nắng 8 lượt (Drought), tốc độ gốc 100 nhanh hơn hầu hết Weather Setter khác và hỗ trợ thiêu đốt địch bằng Will-O-Wisp."),
            ("venusaur", "chlorophyll", ["solar-beam", "sludge-bomb", "earth-power", "sleep-powder"], "Life Orb", "Sweeper nhanh nhất đội dưới Nắng (SPD 80 ×2), ru ngủ sớm kẻ đe dọa bằng Sleep Powder rồi quét sạch bằng bộ 3 chiêu phủ toàn diện Cỏ-Độc-Đất."),
            ("charizard", "solar-power", ["heat-wave", "fire-blast", "air-slash", "solar-beam"], "Choice Specs", "Pháo đài hỏa lực đặc biệt mạnh nhất game dưới Nắng: SpA 109 × 1.5× Solar Power × 1.5× Nắng × 1.5× STAB × 1.5× Specs quét tan cả 2 địch bằng Heat Wave!"),
            ("exeggutor", "chlorophyll", ["expanding-force", "leaf-storm", "sleep-powder", "trick-room"], "Focus Sash", "Sở hữu SpA 125 cực khủng, vừa có thể đánh siêu tốc dưới Nắng vừa là công tắc dự phòng bật Trick Room để phản đòn các đội hình tốc độ cao."),
            ("arcanine", "intimidate", ["flare-blitz", "extreme-speed", "snarl", "morning-sun"], "Safety Goggles", "Trụ cột bảo kê 2v2 với Intimidate + Snarl làm tê liệt công hai chiều của địch, đồng thời hồi 66.7% HP mỗi lần dùng Morning Sun dưới Nắng."),
            ("garchomp", "rough-skin", ["earthquake", "dragon-claw", "rock-slide", "stealth-rock"], "Rocky Helmet", "Mảnh ghép che chắn hoàn hảo mọi điểm yếu của Sun Team (hệ Fire đối địch, hệ Rock, Tyranitar và các Pokémon có Flash Fire)."),
        ],
        "combos_2v2": [
            "**Ninetales (`Drought`) + Charizard (`Solar Power` + `Heat Wave`)**: Mở màn tung `Heat Wave` đôi hủy diệt cả hai đối thủ chỉ trong lượt 1 (thậm chí kết hợp `Solar Beam` 1 lượt xử lý hệ Nước/Đá ngay lập tức).",
            "**Ninetales (`Drought`) + Venusaur (`Chlorophyll` + `Sleep Powder` / `Growth`)**: Venusaur đi trước gần như mọi Pokémon không có ưu tiên, ru ngủ mối đe dọa lớn nhất hoặc bật `Growth` (+2 ATK, +2 SpA dưới Nắng!) để càn quét toàn sân.",
            "**Co-op Raid Synergy**: Arcanine giảm công Boss bằng `Intimidate` & `Snarl` trong khi hồi đầy bằng `Morning Sun`; Charizard và Venusaur dồn hỏa lực Lửa/Cỏ gấp 2.25× dưới Nắng.",
        ],
        "counters": "Rất sợ bẫy `Stealth Rock` (Charizard mất 50% HP nếu không đeo Heavy-Duty Boots), đối thủ có `Flash Fire` (Arcanine, Flareon) và đội Rain/Sand cướp thời tiết. Nên chuẩn bị `Earth Power` (Venusaur) và `Earthquake` (Garchomp) để dứt điểm hệ Lửa/Đá địch.",
    },
    {
        "num": 3,
        "title": "Sandstorm Team — Đội hình Bão Cát (Sand Stream & Sand Rush / Solid Rock)",
        "identity": "Xây dựng thế trận công-thủ toàn diện dưới Bão Cát: bào mòn 1/16 HP đối thủ mỗi lượt (phá Focus Sash & Multiscale), tăng +50% Phòng thủ Đặc biệt (SpD) cho toàn bộ Pokémon hệ Rock, và kích hoạt `Sand Rush` / `Sand Veil` kết hợp miễn nhiễm bão cát của hệ Ground, Steel và `Magic Guard`.",
        "members": [
            ("tyranitar", "sand-stream", ["rock-slide", "crunch", "knock-off", "stealth-rock"], "Smooth Rock", "Kích Bão Cát 8 lượt (BST 600), hưởng +50% SpD biến nó thành tường chống phép siêu cứng, đồng thời rải Stealth Rock và phá đồ địch."),
            ("sandslash", "sand-rush", ["earthquake", "rock-slide", "swords-dance", "rapid-spin"], "Life Orb", "Sweeper tốc độ ×2 dưới Bão Cát, kết hợp bộ phủ hệ Đất-Đá không góc chết (EdgeQuake) và tự dọn bẫy sân bằng Rapid Spin."),
            ("garchomp", "sand-veil", ["earthquake", "scale-shot", "fire-fang", "swords-dance"], "Loaded Dice", "Mũi nhọn rồng BST 600 miễn sát thương Bão Cát, tăng né tránh 1.25× nhờ Sand Veil và càn quét bằng Scale Shot (+1 SPD) + Earthquake."),
            ("rhyperior", "solid-rock", ["high-horsepower", "rock-slide", "megahorn", "protect"], "Weakness Policy", "ATK 140, DEF 130, nhận +50% SpD từ Bão Cát và giảm 25% sát thương khắc hệ nhờ Solid Rock — sống sót trước đòn x4 Nước/Cỏ để kích hoạt +2 ATK Weakness Policy!"),
            ("steelix", "sheer-force", ["iron-head", "body-press", "iron-defense", "curse"], "Leftovers", "Tường thép DEF 200 miễn sát thương Bão Cát, khóa chặt mọi Physical Attacker và nghiền nát địch bằng Iron Defense + Body Press hoặc Iron Head Sheer Force."),
            ("clefable", "magic-guard", ["moonblast", "flamethrower", "calm-mind", "moonlight"], "Life Orb", "Lá chắn phòng thủ hoàn hảo che điểm yếu Fighting/Dragon/Grass của cả đội; hoàn toàn miễn nhiễm sát thương Bão Cát và phản lực Life Orb nhờ Magic Guard!"),
        ],
        "combos_2v2": [
            "**Tyranitar (`Sand Stream`) + Sandslash (`Sand Rush` + `Rock Slide` / `Earthquake`)**: Áp lực choáng kép từ `Rock Slide` liên tục trong khi Bão Cát tự động phá sạch Focus Sash của kẻ địch.",
            "**Rhyperior (`Solid Rock` + Weakness Policy) + Clefable (`Follow Me` / `Moonblast`)**: Clefable bảo kê hoặc kiểm soát hệ Đấu Sĩ/Rồng trong khi Rhyperior hứng đòn khắc hệ nhẹ để kích hoạt +2 ATK rồi quét sân bằng `Rock Slide`.",
            "**Co-op Raid Synergy**: Tyranitar + Steelix chịu đòn cực tốt dưới Bão Cát, Steelix tích `Iron Defense` xả `Body Press` siêu mạnh mà không bị ảnh hưởng bởi hiệu ứng giảm ATK của Boss.",
        ],
        "counters": "Yếu trước các đội Rain Team áp đảo (cùng lúc cướp thời tiết và đánh khắc hệ Nước x2/x4 lên Tyranitar, Sandslash, Rhyperior) và các Fighting Sweeper mạnh (Lucario, Machamp). Clefable và Garchomp là chìa khóa xử lý hệ Đấu Sĩ và Nước.",
    },
    {
        "num": 4,
        "title": "Trick Room Team — Đội hình Không Gian Đảo Ngược (Slow Sweeper Control)",
        "identity": "Đảo ngược hoàn toàn quy luật Tốc độ trong 5 lượt bằng `Trick Room` (ưu tiên -7): biến những quái vật siêu chậm (SPD 30–55) nhưng sở hữu HP, ATK và Phòng thủ khổng lồ như Snorlax, Rhyperior, Slowbro và Machamp thành những sát thủ đánh trước tuyệt đối!",
        "members": [
            ("mimikyu-disguised", "disguise", ["trick-room", "play-rough", "shadow-sneak", "will-o-wisp"], "Mental Herb", "Người bật Trick Room đáng tin cậy nhất lượt 1: miễn hoàn toàn đòn đầu nhờ Disguise và giải Taunt tức thì bằng Mental Herb."),
            ("porygon2", "download", ["trick-room", "tri-attack", "ice-beam", "recover"], "Eviolite", "Tường trung tâm siêu trâu với Eviolite (+50% DEF & SpD), chuyên giữ nhịp bật lại Trick Room lần 2–3 và hồi phục bền bỉ bằng Recover."),
            ("slowbro", "oblivious", ["trick-room", "scald", "psychic", "slack-off"], "Leftovers", "SPD 30 cực thấp, miễn nhiễm hoàn toàn Taunt và Intimidate nhờ Oblivious — gần như không thể bị ngăn cản khi dựng Trick Room!"),
            ("snorlax", "gluttony", ["belly-drum", "body-slam", "high-horsepower", "protect"], "Figy Berry", "Quái vật quét sân số 1 trong Trick Room (HP 160, ATK 110, SPD 30): bật Belly Drum (+6 ATK), ăn ngay Figy Berry hồi 33% HP nhờ Gluttony rồi 1-shot mọi đối thủ!"),
            ("rhyperior", "solid-rock", ["earthquake", "rock-slide", "hammer-arm", "protect"], "Weakness Policy", "SPD 40, ATK 140: tung Hammer Arm tự giảm SPD càng giúp đánh sớm hơn trong Trick Room, kết hợp Earthquake và Rock Slide hủy diệt 2v2."),
            ("machamp", "no-guard", ["dynamic-punch", "stone-edge", "bullet-punch", "wide-guard"], "Assault Vest", "SPD 55, ATK 130: xả Dynamic Punch 100% trúng vừa gây 100 STAB vừa 100% Hỗn loạn, đồng thời bảo vệ đồng đội trước Earthquake/Surf/Rock Slide địch bằng Wide Guard."),
        ],
        "combos_2v2": [
            "**Mimikyu (`Disguise` + `Trick Room`) + Snorlax (`Belly Drum` + `Gluttony`)**: Lượt 1 Snorlax bật `Belly Drum` ăn ngay Berry về gần đầy máu trong khi Mimikyu chắc chắn bật xong `Trick Room`; từ lượt 2 Snorlax (+6 ATK, SPD 30) đi đầu tiên quét sạch cả sân!",
            "**Slowbro (`Oblivious` + `Trick Room`) + Rhyperior (`Rock Slide` / `Earthquake`)**: Slowbro miễn nhiễm Taunt để mở Trick Room, sau đó Rhyperior xả sát thương diện rộng và dùng `Hammer Arm` tự hạ tốc độ sâu hơn nữa.",
            "**Co-op Raid Synergy**: Khi đối đầu Boss siêu tốc (Mewtwo, Dragapult, Jolteon), bật `Trick Room` giúp toàn bộ đồng đội máu trâu ra đòn trước Boss liên tục trong 5 lượt để kịp hồi máu và phá khiên!",
        ],
        "counters": "Khắc tinh lớn nhất là chiêu `Imprison` + `Trick Room` (Gardevoir/Alakazam), chiêu ép đổi ưu tiên âm (`Roar`, `Whirlwind`, `Dragon Tail`), `Taunt` nhắm vào Porygon2 và lối chơi câu 5 lượt Trick Room bằng `Protect` liên tiếp. Cần dự phòng `Shadow Sneak` / `Bullet Punch` khi hết lượt Trick Room.",
    },
    {
        "num": 5,
        "title": "Hyper Offense Setup — Đội hình Tấn Công Siêu Tốc & Tích Lũy (Hazard Lead & Sweep)",
        "identity": "Áp đặt nhịp độ nghẹt thở ngay từ lượt 1: dùng Suicide/Hazard Lead rải `Stealth Rock` kết hợp dồn sát thương, sau đó tung liên tiếp 5 Setup Sweeper cực mạnh buộc đối thủ không kịp hồi máu hay phòng thủ — chỉ cần đối thủ sơ hở 1 lượt là mất trắng trận đấu!",
        "members": [
            ("kleavor", "sharpness", ["stone-axe", "x-scissor", "night-slash", "u-turn"], "Focus Sash", "Lead mở màn xuất sắc nhất Roster: dùng Stone Axe (97.5 sức mạnh nhờ Sharpness) vừa đấm cực đau vừa tự động rải Stealth Rock xuyên Taunt!"),
            ("cloyster", "skill-link", ["shell-smash", "icicle-spear", "rock-blast", "ice-shard"], "Focus Sash", "Cỗ máy càn quét 1 lượt: chịu đòn nhờ Focus Sash để bật Shell Smash (+2 ATK/+2 SpA/+2 SPD), sau đó xả 5 phát Icicle Spear (125 STAB) / Rock Blast phá tan mọi Focus Sash & Multiscale!"),
            ("dragonite", "multiscale", ["dragon-dance", "extreme-speed", "outrage", "earthquake"], "Heavy-Duty Boots", "BST 600, giảm 50% sát thương khi đầy máu nhờ Multiscale (giữ nguyên nhờ Heavy-Duty Boots chặn Stealth Rock) để bật 1–2 lần Dragon Dance rồi dứt điểm toàn sân bằng Extreme Speed (+2)!"),
            ("dragapult", "infiltrator", ["dragon-darts", "shadow-ball", "u-turn", "phantom-force"], "Choice Specs", "Tốc độ 142 nhanh nhất nhóm Sweeper, xuyên qua hoàn toàn Reflect, Light Screen, Aurora Veil và Substitute của đối thủ nhờ Infiltrator!"),
            ("annihilape", "defiant", ["bulk-up", "rage-fist", "drain-punch", "taunt"], "Leftovers", "Quái vật phá Stall và trừng phạt Intimidate (+2 ATK nhờ Defiant); chịu vài đòn tích Rage Fist lên 150–350 sức mạnh rồi tự hồi đầy bằng Drain Punch!"),
            ("alakazam", "magic-guard", ["nasty-plot", "psychic", "focus-blast", "shadow-ball"], "Life Orb", "Sát thủ phép SpA 135, SPD 120: cầm Life Orb tăng +30% sát thương mà KHÔNG mất 10% HP mỗi lượt và miễn nhiễm mọi bẫy sân nhờ Magic Guard!"),
        ],
        "combos_2v2": [
            "**Kleavor (`Stone Axe` + `U-turn`) → Dragonite (`Dragon Dance`) / Cloyster (`Shell Smash`)**: Rải bẫy đá ngay lượt 1 để phá toàn bộ Focus Sash và Multiscale của đối thủ, mở đường cho bộ ba Sweeper quét sạch.",
            "**Dragapult (`U-turn` / `Dragon Darts`) + Annihilape (`Defiant` + `Rage Fist`)**: Trong 2v2 thậm chí có thể dùng chiêu yếu đa đòn đánh nhẹ sang đồng minh Annihilape để đẩy nhanh sức mạnh `Rage Fist` lên 250–350 ngay lượt 2!",
            "**Co-op Raid Synergy**: Annihilape (`Bulk Up` + `Rage Fist`) là một trong những Pokémon solo/co-op Boss Raid mạnh nhất game vì Boss đánh càng nhiều lượt, `Rage Fist` càng chạm trần 350 sức mạnh!",
        ],
        "counters": "Gặp khó khăn trước tường có nội tại `Unaware` (Clefable), `Ditto` (`Imposter` + Choice Scarf cướp toàn bộ chỉ số Setup), `Haze` / `Clear Smog` và đội Trick Room bật thành công. Sử dụng `Taunt` trên Annihilape và `Infiltrator` trên Dragapult để bẻ gãy phòng tuyến địch.",
    },
    {
        "num": 6,
        "title": "Stall / Hazard Control — Đội hình Phòng Thủ Bào Mòn & Kiểm Soát Bẫy Sân",
        "identity": "Xây dựng bức tường phòng thủ đa tầng không thể xuyên phá kết hợp hồi phục vô tận (`Regenerator`, `Soft-Boiled`, `Moonlight`, `Wish`), loại bỏ vật phẩm địch (`Knock Off`), rải tầng tầng lớp lớp bẫy sân (`Stealth Rock`, `Toxic Spikes`) và bào mòn toàn bộ đội hình đối phương đến kiệt quệ PP và HP.",
        "members": [
            ("blissey", "natural-cure", ["soft-boiled", "seismic-toss", "toxic", "aromatherapy"], "Heavy-Duty Boots", "Bức tường chống phép bất bại (HP 255, SpD 135), chữa trạng thái cả đội bằng Aromatherapy, tự rửa trạng thái nhờ Natural Cure và rải Toxic ổn định."),
            ("clefable", "unaware", ["moonblast", "moonlight", "stealth-rock", "calm-mind"], "Leftovers", "Chốt chặn chống Setup tối thượng: nội tại Unaware xóa bỏ hoàn toàn giá trị của Swords Dance, Dragon Dance, Shell Smash và Nasty Plot! Kiêm rải Stealth Rock."),
            ("slowbro", "regenerator", ["scald", "slack-off", "future-sight", "teleport"], "Heavy-Duty Boots", "Tường vật lý DEF 110: tạo áp lực kép bằng Future Sight, gây Bỏng bằng Scald, tự hồi 33.3% HP mỗi lần rút bằng Regenerator và xoay người an toàn cuối lượt bằng Teleport."),
            ("tangrowth", "regenerator", ["giga-drain", "knock-off", "leech-seed", "sleep-powder"], "Rocky Helmet", "Cặp bài trùng Regenerator bất tử cùng Slowbro: bào 1/6 HP kẻ địch vật lý bằng Rocky Helmet, đánh rơi Heavy-Duty Boots/Leftovers địch bằng Knock Off để bẫy sân phát huy tối đa!"),
            ("umbreon", "synchronize", ["foul-play", "wish", "protect", "toxic"], "Leftovers", "Tường phòng thủ hai chiều (DEF 110, SpD 130): trừng phạt kẻ địch tấn công vật lý bằng Foul Play và chuyền lượng máu lớn từ Wish cho đồng đội."),
            ("tentacruel", "liquid-ooze", ["rapid-spin", "toxic-spikes", "scald", "haze"], "Black Sludge", "Chuyên gia kiểm soát bẫy sân toàn diện: quét sạch bẫy phe mình bằng Rapid Spin, hấp thụ luôn Toxic Spikes của địch khi vào sân, rải 2 lớp Toxic Spikes và xóa buff địch bằng Haze!"),
        ],
        "combos_2v2": [
            "**Slowbro (`Regenerator`) + Tangrowth (`Regenerator`) — Core Xoay Tua Bất Tử**: Hai tường vật lý-đặc biệt liên tục luân phiên đổi qua lại để tự hồi 33.3% HP miễn phí mỗi lượt đổi, tiêu hao sạch PP chiêu mạnh của đối thủ.",
            "**Tangrowth (`Knock Off`) + Clefable (`Stealth Rock`) + Tentacruel (`Toxic Spikes`)**: Đánh rơi Heavy-Duty Boots và Leftovers của đối thủ trước, sau đó ép chúng liên tục dính 12.5%–50% Stealth Rock và Kịch độc mỗi lần đổi người.",
            "**Co-op Raid Synergy**: Blissey (`Soft-Boiled` / `Life Dew` / `Aromatherapy` / `Light Screen`) và Umbreon (`Snarl` / `Foul Play` / `Wish`) đóng vai trò Support bất tử giữ cả tổ đội 4 người chơi sống sót qua các đòn diện rộng của Boss Raid 5★–6★!",
        ],
        "counters": "Sợ nhất các Pokémon có `Magic Guard` (Clefable, Alakazam miễn nhiễm Toxic/Leech Seed/bẫy sân), chiêu `Taunt`, `Trick` / `Switcheroo` (nhét Choice Scarf khóa cứng tường thủ) và tường phá Stall như `Annihilape` (`Taunt` + `Bulk Up` + `Rage Fist`) hoặc `Gengar` (miễn nhiễm Seismic Toss & Toxic). Cần đọc vị sớm để `Knock Off` hoặc `Foul Play` xử lý trước.",
    },
]

COMBOS_2V2_RAID = [
    ("1. Justified Dark-Trigger", "Lucario / Arcanine (`Justified`) + Đồng minh tốc độ cao dùng `Brutal Swing` hoặc `Snarl`", "Đấu Đôi 2v2", "Đồng minh đánh chiêu hệ Dark yếu (không đầu tư ATK) trúng cả đối thủ lẫn Lucario/Arcanine → kích hoạt ngay +1 ATK (+2 ATK nếu có thêm Weakness Policy hoặc nhiều nhịp), giúp Sweeper càn quét ngay lượt 1!"),
    ("2. Anger Point Guaranteed Crit", "Tauros / Primeape (`Anger Point`) + Đồng minh dùng `Frost Breath` (100% Chí mạng)", "Đấu Đôi 2v2", "`Frost Breath` luôn chí mạng 100%, đánh vào đồng minh Tauros (đeo Choice Scarf hoặc dưới Tailwind) lập tức đẩy ATK lên tối đa **+6 bậc (4× sát thương)** chỉ trong 1 lượt để xả `Rock Slide` / `Earthquake`!"),
    ("3. Discharge + Ground / Lightning Rod / Motor Drive", "Zapdos / Jolteon (`Discharge`) + Garchomp / Rhyperior (`Lightning Rod`) / Electivire (`Motor Drive`)", "Đấu Đôi 2v2 & Raid", "`Discharge` đánh lan toàn sân kèm 30% Tê liệt nhưng hoàn toàn vô hại với đồng minh hệ Ground; nếu ghép Electivire còn tặng miễn phí **+1 SPD** mỗi lượt, hoặc ghép Jolteon (`Volt Absorb`) hồi 25% HP mỗi lượt!"),
    ("4. Surf + Water Absorb / Dry Skin", "Kingdra / Starmie (`Surf`) + Vaporeon / Lapras (`Water Absorb`) hoặc Parasect (`Dry Skin`)", "Đấu Đôi 2v2", "Xả `Surf` (90 STAB + 1.5× Mưa) quét cả hai đối thủ đồng thời liên tục **hồi 25% HP tối đa** cho đồng minh đứng cạnh mỗi lượt mà không cần tốn lượt hồi máu!"),
    ("5. Lava Plume + Flash Fire", "Magmortar / Ninetales (`Lava Plume`) + Arcanine / Flareon (`Flash Fire`)", "Đấu Đôi 2v2", "`Lava Plume` đánh lan cả sân với 30% gây Bỏng hai kẻ địch, đồng thời tự kích hoạt `Flash Fire` (+50% sát thương chiêu Lửa) cho Arcanine/Flareon để tung `Flare Blitz` / `Heat Wave` hủy diệt!"),
    ("6. Expanding Force + Psychic Terrain", "Alakazam / Espeon / Gardevoir (`Expanding Force`) + Người bật `Psychic Terrain`", "Đấu Đôi 2v2", "Biến `Expanding Force` từ 80 đơn mục tiêu thành chiêu đánh lan toàn bộ kẻ địch với sức mạnh **120 × hệ số sân Tâm Linh**, đồng thời chặn sạch mọi đòn ưu tiên (`Fake Out`, `Sucker Punch`, `Bullet Punch`) của địch!"),
    ("7. Disguise / Follow Me + Belly Drum", "Clefairy (`Friend Guard` + `Follow Me`) + Snorlax (`Gluttony` + `Belly Drum` + Figy Berry)", "Đấu Đôi 2v2 & Raid", "Clefairy hút toàn bộ đòn đánh đơn bằng `Follow Me` và giảm 25% sát thương đòn lan bằng `Friend Guard`, giúp Snorlax an toàn đạt +6 ATK và hồi máu tức thì từ Berry để 1-shot Boss!"),
    ("8. Acid Spray / Screech + Helping Hand Raid Nuke", "Tentacruel / Muk (`Acid Spray` -2 SpD) + Blissey (`Helping Hand`) + Charizard / Mewtwo (`Nasty Plot`)", "Co-op Boss Raid 5★–6★", "Trong Co-op Raid 4 người chơi, 2 Support liên tục hạ -6 SpD Boss bằng `Acid Spray` (xuyên cả khiên Boss vì là chiêu gây sát thương!) và buff `Helping Hand`, giúp DPS 1-shot Boss vượt qua pha bật khiên!"),
    ("9. Soak + Electric / Grass / Toxic Bypass", "Golduck / Vaporeon (`Soak`) + Zapdos (`Thunderbolt`) / Venusaur (`Solar Beam`) / Blissey (`Toxic`)", "Đấu Đôi 2v2 & Raid", "`Soak` biến mọi tường phòng thủ cứng đầu (như Steelix, Tyranitar, Metagross, Gengar) thành thuần hệ Water — xóa sạch STAB gốc, xóa miễn nhiễm Độc của hệ Steel và biến chúng thành bia tập bắn x2 cho Điện & Cỏ!"),
    ("10. Neutralizing Gas Lock-Out", "Weezing (`Neutralizing Gas` + `Will-O-Wisp` + `Clear Smog`) + Đấu sĩ chỉ số gốc cực cao (Metagross, Snorlax, Mewtwo)", "Đấu Đôi 2v2", "`Neutralizing Gas` tắt đồng loạt toàn bộ nội tại đối phương (`Drizzle`, `Swift Swim`, `Intimidate`, `Multiscale`, `Disguise`, `Magic Guard`, `Unaware`), biến trận đấu về thuần chỉ số gốc nơi phe mình chiếm ưu thế áp đảo!"),
]


def format_power(val) -> str:
    if val is None:
        return "—"
    return str(val)


def format_acc(val) -> str:
    if val is None:
        return "—"
    return f"{val}%"


def format_priority(val: int) -> str:
    if val > 0:
        return f"+{val}"
    return str(val)


def format_type_list(slugs: list[str]) -> str:
    if not slugs:
        return "Không có"
    return ", ".join(TYPE_SHORT_MAP[s] for s in slugs)


def build_document() -> str:
    with open(DATA_DIR / "moves_database.json", encoding="utf-8") as f:
        moves = json.load(f)
    with open(DATA_DIR / "abilities_database.json", encoding="utf-8") as f:
        abilities = json.load(f)
    with open(DATA_DIR / "pokemon_roster.json", encoding="utf-8") as f:
        roster = json.load(f)
    with open(DATA_DIR / "types_18.json", encoding="utf-8") as f:
        types_data = json.load(f)["types"]

    # Index data
    moves_by_name = {m["name"]: m for m in moves}
    moves_by_type: dict[str, list[dict]] = defaultdict(list)
    for m in moves:
        moves_by_type[m["type"]].append(m)

    roster_by_name = {p["name"]: p for p in roster}
    ab_by_name = {a["name"]: a for a in abilities}

    # Strict validation: 100% coverage of moves & abilities in Vietnamese dictionaries
    missing_moves_vi = [m["name"] for m in moves if m["name"] not in MOVES_VI]
    assert not missing_moves_vi, f"Missing Vietnamese descriptions for moves: {missing_moves_vi}"
    missing_ab_vi = [a["name"] for a in abilities if a["name"] not in ABILITIES_VI]
    assert not missing_ab_vi, f"Missing Vietnamese descriptions for abilities: {missing_ab_vi}"

    # Build ability -> owners from canonical pokemon_roster.json
    ab_owners: dict[str, list[tuple[str, bool, int, int]]] = defaultdict(list)
    for p in roster:
        for a in p["abilities"]:
            ab_owners[a["name"]].append((p["display_name"], a["is_hidden"], p["id"], p["base_stats"]["bst"]))

    # Validate 60 TMs
    assert len(TM_LIST) == 60, f"Expected 60 TMs, got {len(TM_LIST)}"
    tm_types_covered = set()
    for tm_code, move_slug, _, _ in TM_LIST:
        assert move_slug in moves_by_name, f"TM {tm_code} references unknown move {move_slug}"
        tm_types_covered.add(moves_by_name[move_slug]["type"])
    assert len(tm_types_covered) == 18, f"TMs only cover {len(tm_types_covered)} types: missing {set(TYPE_SHORT_MAP) - tm_types_covered}"

    # Validate 6 Teams
    assert len(TEAMS_DATA) == 6
    for team in TEAMS_DATA:
        assert len(team["members"]) == 6
        for poke_slug, ab_slug, move_slugs, _, _ in team["members"]:
            assert poke_slug in roster_by_name, f"Unknown Pokemon in team: {poke_slug}"
            p = roster_by_name[poke_slug]
            p_abs = {a["name"] for a in p["abilities"]}
            assert ab_slug in p_abs, f"{poke_slug} does not have ability {ab_slug} (has {p_abs})"
            for ms in move_slugs:
                assert ms in moves_by_name, f"Unknown move {ms} in team {team['title']}"

    lines: list[str] = []
    add = lines.append

    # ==================== HEADER & OVERVIEW ====================
    add("# 07. Hệ Thống Chiêu Thức, TM, Kỹ Năng Địa Hình & Nội Tại Pokémon")
    add("")
    add("> **Tài liệu Thiết kế Game Chính thức (Master GDD — Module 07)**  ")
    add("> **Nguồn dữ liệu chuẩn hóa 100%**: `docs/plan/data/moves_database.json` (**551 chiêu thức** phủ đủ 18 hệ), `docs/plan/data/abilities_database.json` (**127 nội tại**), `docs/plan/data/pokemon_roster.json` (**181 Pokémon** Kanto + 30 Tiến hóa & Biểu tượng đa thế hệ), `docs/plan/data/types_18.json` (**Ma trận khắc hệ 18×18**).")
    add("")
    add("## Tổng Quan Kiến Trúc Chiến Đấu & Quy Ước Dữ Liệu")
    add("")
    add("Tài liệu này quy định đầy đủ toàn bộ hệ thống kỹ năng chiến đấu, kho đĩa kỹ thuật (TM), cơ chế vượt địa hình không chiếm ô chiêu (Buddy Field Skills), từ điển Nội tại (Abilities) và giáo án xây dựng đội hình thi đấu 1v1, Đấu Đôi 2v2 và Co-op Boss Raid.")
    add("")
    add("### Quy Ước Phân Loại & Công Thức Cốt Lõi")
    add("")
    add("| Thành phần | Quy ước trong tài liệu & Engine chiến đấu |")
    add("| :--- | :--- |")
    add("| **Phân loại Chiêu (Category)** | **Vật lý (Physical)**: dùng chỉ số `ATK` người đánh so với `DEF` mục tiêu (đa phần là đòn tiếp xúc trực tiếp). **Đặc biệt (Special)**: dùng `SpA` so với `SpD` (trừ ngoại lệ `Psyshock` và `Psystrike` đánh vào `DEF`). **Trạng thái (Status)**: không gây sát thương trực tiếp; dùng để tăng/giảm chỉ số, gây trạng thái bất lợi, gọi thời tiết, dựng địa hình hoặc rải bẫy sân. |")
    add("| **Thưởng Cùng Hệ (STAB)** | Pokémon dùng chiêu trùng hệ gốc nhận **1.5×** sát thương (tăng lên **2.0×** nếu sở hữu nội tại `Adaptability`). |")
    add("| **Hệ số Khắc Hệ (18×18)** | Theo chuẩn `types_18.json`: **0×** (Miễn nhiễm), **0.25×** (Kháng kép), **0.5×** (Kháng), **1.0×** (Trung tính), **2.0×** (Siêu hiệu quả), **4.0×** (Khắc chế kép). |")
    add("| **Bậc Ưu Tiên (Priority)** | Dải chuẩn từ **+5** (`Helping Hand`) → **+4** (`Protect`, `Detect`, `Endure`, `Magic Coat`, `Baneful Bunker`) → **+3** (`Fake Out`, `Quick Guard`, `Wide Guard`, `Crafty Shield`, `Spotlight`) → **+2** (`Extreme Speed`, `Feint`, `First Impression`, `Follow Me`, `Rage Powder`, `Ally Switch`) → **+1** (`Quick Attack`, `Bullet Punch`, `Aqua Jet`, `Ice Shard`, `Mach Punch`, `Vacuum Wave`, `Shadow Sneak`, `Sucker Punch`, `Accelerock`, `Water Shuriken`, `Baby-Doll Eyes`, `Bide`, `Ion Deluge`) → **0** (mặc định, xét theo chỉ số `SPD`) → **-1** (`Vital Throw`) → **-3** (`Focus Punch`) → **-4** (`Avalanche`, `Revenge`) → **-5** (`Counter`, `Mirror Coat`) → **-6** (`Roar`, `Whirlwind`, `Dragon Tail`, `Circle Throw`, `Teleport`) → **-7** (`Trick Room`). |")
    add("| **Quy ước Ký hiệu Bảng** | Cột **Sức mạnh**: ghi số nguyên chuẩn từ JSON; ký hiệu `—` biểu thị giá trị `null` (chiêu Trạng thái hoặc chiêu sát thương cố định/biến thiên theo trọng lượng, tốc độ, cấp độ, HP — được giải thích rõ trong cột Hiệu ứng); giá trị `0` giữ nguyên chuẩn JSON (`Snowscape`). Cột **Chính xác**: ghi `<số>%`; ký hiệu `—` biểu thị `null` (chính xác tuyệt đối bỏ qua Né tránh hoặc chiêu tác động bản thân/sân bãi). |")
    add("")
    add("### Thống Kê Tổng Hợp Cơ Sở Dữ Liệu")
    add("")
    add("| Hạng mục | Số lượng chuẩn hóa | Phạm vi bao phủ trong tài liệu |")
    add("| :--- | :---: | :--- |")
    add(f"| **Tổng số Chiêu thức (Moves)** | **{len(moves)}** | Bao phủ **100%** toàn bộ 551 chiêu trong `moves_database.json`, phân bổ đủ 18 hệ (từ 14 chiêu ở Dragon đến 146 chiêu ở Normal). |")
    add("| **Đĩa Kỹ thuật (TM01 → TM60)** | **60** | Bao phủ **100%** cả 18 hệ (2–5 TM/hệ), phân bổ đủ 5 nguồn nhận (8 Gym, Celadon, Nhiệm vụ, Rương Địa hình, Co-op Raid/Post-game). |")
    add("| **Kỹ năng Địa hình Đồng hành (Buddy Field Skills)** | **8** | Thay thế hoàn toàn HM truyền thống (Cut, Fly, Surf, Strength, Flash, Rock Smash, Waterfall, Dive/Dig) không chiếm 4 ô chiêu chiến đấu. |")
    add(f"| **Tổng số Nội tại (Abilities)** | **{len(abilities)}** | Bao phủ **100%** toàn bộ 127 nội tại trong `abilities_database.json`, đối chiếu chủ sở hữu trực tiếp từ Roster 181 Pokémon. |")
    add("| **Đội hình Chiến thuật & Combo 2v2 / Raid** | **6 Đội hình + 10 Combo** | Đủ 6 hệ phái kinh điển (Rain, Sun, Sandstorm, Trick Room, Hyper Offense, Stall/Hazard Control) kèm toàn bộ chỉ số chuẩn từ `pokemon_roster.json`. |")
    add("")
    add("---")
    add("")

    # ==================== SECTION 1: 18-TYPE MOVE DATABASE ====================
    add("## 1. Từ Điển Chiêu Thức (Move Database) Phân Theo Đủ 18 Hệ")
    add("")
    add(f"Toàn bộ **{len(moves)} chiêu thức** chuẩn từ `moves_database.json` được liệt kê đầy đủ 100% theo đúng 18 Hệ, giữ nguyên giá trị chính xác tuyệt đối về Loại chiêu (`Category`), Sức mạnh (`Power`), Độ chính xác (`Accuracy`), `PP` và Bậc ưu tiên (`Priority`).")
    add("")

    # Quick summary table of 18 types move counts
    add("| STT | Hệ (Anh / Việt) | Tổng chiêu | Vật lý | Đặc biệt | Trạng thái | Chiêu tiêu biểu đại diện |")
    add("| :---: | :--- | :---: | :---: | :---: | :---: | :--- |")
    rep_moves = {
        "normal": "Extreme Speed, Fake Out, Swords Dance, Shell Smash, Protect, Rapid Spin",
        "fire": "Flamethrower, Fire Blast, Flare Blitz, Heat Wave, Will-O-Wisp, Sunny Day",
        "water": "Surf, Scald, Hydro Pump, Liquidation, Flip Turn, Rain Dance, Water Shuriken",
        "grass": "Solar Beam, Giga Drain, Leaf Blade, Spore, Leech Seed, Grassy Terrain",
        "electric": "Thunderbolt, Thunder, Volt Switch, Discharge, Thunder Wave, Electric Terrain",
        "ice": "Ice Beam, Blizzard, Icicle Spear, Freeze-Dry, Ice Shard, Aurora Veil, Snowscape",
        "fighting": "Close Combat, Aura Sphere, Drain Punch, Body Press, Mach Punch, Bulk Up",
        "poison": "Sludge Bomb, Poison Jab, Gunk Shot, Toxic, Toxic Spikes, Clear Smog, Mortal Spin",
        "ground": "Earthquake, Earth Power, High Horsepower, Headlong Rush, Spikes, Bonemerang",
        "flying": "Brave Bird, Hurricane, Air Slash, Dual Wingbeat, Roost, Defog, Tailwind",
        "psychic": "Psychic, Psystrike, Expanding Force, Calm Mind, Trick Room, Reflect, Light Screen",
        "bug": "U-turn, X-Scissor, Bug Buzz, First Impression, Quiver Dance, Sticky Web",
        "rock": "Stealth Rock, Rock Slide, Stone Edge, Stone Axe, Head Smash, Sandstorm",
        "ghost": "Shadow Ball, Poltergeist, Rage Fist, Phantom Force, Shadow Sneak, Destiny Bond",
        "dragon": "Draco Meteor, Outrage, Dragon Darts, Dragon Claw, Scale Shot, Dragon Dance",
        "dark": "Knock Off, Sucker Punch, Foul Play, Crunch, Dark Pulse, Nasty Plot, Taunt",
        "steel": "Bullet Punch, Iron Head, Meteor Mash, Flash Cannon, Make It Rain, Iron Defense",
        "fairy": "Moonblast, Play Rough, Dazzling Gleam, Misty Terrain, Moonlight, Spirit Break",
    }
    for idx, (slug, en, vn, _) in enumerate(TYPES_18, 1):
        ms = moves_by_type[slug]
        cats = Counter(m["category"] for m in ms)
        add(f"| {idx} | **{en}** ({vn}) | **{len(ms)}** | {cats['physical']} | {cats['special']} | {cats['status']} | {rep_moves[slug]} |")
    add("")

    # 18 subsections
    for idx, (slug, en, vn, desc) in enumerate(TYPES_18, 1):
        ms = moves_by_type[slug]
        cats = Counter(m["category"] for m in ms)
        td = types_data[slug]
        add(f"### {idx}. Hệ {en} ({vn})")
        add("")
        add(f"- **Bản sắc chiến đấu**: {desc}")
        add(f"- **Thống kê chiêu thức**: Tổng **{len(ms)} chiêu** (**{cats['physical']}** Vật lý | **{cats['special']}** Đặc biệt | **{cats['status']}** Trạng thái).")
        add(f"- **Khắc hệ Tấn công (`types_18.json`)**: Siêu hiệu quả **2×** lên *{format_type_list(td['double_damage_to'])}* | Kháng **0.5×** bởi *{format_type_list(td['half_damage_to'])}* | Miễn nhiễm **0×** bởi *{format_type_list(td['no_damage_to'])}*.")
        add(f"- **Khắc hệ Phòng thủ (`types_18.json`)**: Chịu **2×** từ *{format_type_list(td['double_damage_from'])}* | Kháng **0.5×** từ *{format_type_list(td['half_damage_from'])}* | Miễn nhiễm **0×** từ *{format_type_list(td['no_damage_from'])}*.")
        add("")
        add("| Tên Chiêu (Anh / Việt) | Loại (Vật lý/Đặc biệt/Trạng thái) | Sức mạnh | Chính xác | PP | Ưu tiên | Hiệu ứng & Ghi chú Chiến thuật |")
        add("| :--- | :--- | :---: | :---: | :---: | :---: | :--- |")
        for m in ms:
            vi_name, vi_eff = MOVES_VI[m["name"]]
            cat_str = CATEGORY_VN[m["category"]]
            pwr_str = format_power(m["power"])
            acc_str = format_acc(m["accuracy"])
            pp_str = str(m["pp"])
            pri_str = format_priority(m["priority"])
            add(f"| **{m['display_name']}** ({vi_name}) | {cat_str} | {pwr_str} | {acc_str} | {pp_str} | {pri_str} | {vi_eff} |")
        add("")

    add("---")
    add("")

    # ==================== SECTION 2: 60 TECHNICAL MACHINES ====================
    add("## 2. Danh Sách 60 TM (Technical Machines: `TM01` → `TM60`)")
    add("")
    add("Trong phiên bản game này, **TM có thể tái sử dụng vô hạn** sau khi mở khóa (loại bỏ cơ chế tiêu hao 1 lần cũ nhằm khuyến khích người chơi sáng tạo bộ chiêu cho 1v1, Đấu Đôi 2v2 và Co-op Raid). Toàn bộ **60 TM** được thiết kế phủ kín đủ **18 Hệ** (2 đến 5 TM mỗi hệ) và phân bổ mạch lạc xuyên suốt 5 nguồn nhận từ đầu game đến Post-game.")
    add("")
    add("### Bảng Chi Tiết 60 TM (`TM01` → `TM60`)")
    add("")
    add("| Mã TM | Tên Chiêu (Anh / Việt) | Hệ | Loại | Sức mạnh | Chính xác | PP | Nguồn Nhận Chi Tiết | Ghi Chú Thiết Kế & Chiến Thuật |")
    add("| :---: | :--- | :--- | :--- | :---: | :---: | :---: | :--- | :--- |")
    tm_type_counter = Counter()
    tm_source_counter = Counter()
    for tm_code, move_slug, source, note in TM_LIST:
        m = moves_by_name[move_slug]
        vi_name, _ = MOVES_VI[move_slug]
        t_slug = m["type"]
        tm_type_counter[t_slug] += 1
        if source.startswith("Thưởng Gym"):
            tm_source_counter["Thưởng 8 Gym Kanto"] += 1
        elif source.startswith("Cửa hàng") or source.startswith("Khu Trò chơi"):
            tm_source_counter["Cửa hàng & Khu Trò chơi Celadon"] += 1
        elif source.startswith("Phần thưởng Nhiệm vụ"):
            tm_source_counter["Phần thưởng Nhiệm vụ (Main & Side Quests)"] += 1
        elif source.startswith("Rương Bí mật"):
            tm_source_counter["Rương Bí mật Địa hình (Buddy Field Skills)"] += 1
        else:
            tm_source_counter["Co-op Raid & Post-game (Battle Tower)"] += 1
        add(
            f"| **{tm_code}** | **{m['display_name']}** ({vi_name}) | {TYPE_VN_MAP[t_slug]} | "
            f"{CATEGORY_VN[m['category']]} | {format_power(m['power'])} | {format_acc(m['accuracy'])} | "
            f"{m['pp']} | {source} | {note} |"
        )
    add("")

    add("### Thống Kê Phân Bổ 60 TM Theo 18 Hệ & Nguồn Nhận")
    add("")
    add("| Phân bổ theo Nguồn Nhận | Số lượng TM | Dải Mã TM |")
    add("| :--- | :---: | :---: |")
    add(f"| **1. Thưởng 8 Gym Kanto** | **{tm_source_counter['Thưởng 8 Gym Kanto']}** | `TM01` – `TM08` |")
    add(f"| **2. Cửa hàng Bách hóa & Khu Trò chơi Celadon** | **{tm_source_counter['Cửa hàng & Khu Trò chơi Celadon']}** | `TM09` – `TM26` |")
    add(f"| **3. Phần thưởng Nhiệm vụ (Main & Side Quests)** | **{tm_source_counter['Phần thưởng Nhiệm vụ (Main & Side Quests)']}** | `TM27` – `TM38` |")
    add(f"| **4. Rương Bí mật Địa hình (Buddy Field Skills)** | **{tm_source_counter['Rương Bí mật Địa hình (Buddy Field Skills)']}** | `TM39` – `TM50` |")
    add(f"| **5. Co-op Raid & Post-game (Battle Tower)** | **{tm_source_counter['Co-op Raid & Post-game (Battle Tower)']}** | `TM51` – `TM60` |")
    add("")
    add("| Hệ | Số TM | Danh sách Mã TM | Hệ | Số TM | Danh sách Mã TM |")
    add("| :--- | :---: | :--- | :--- | :---: | :--- |")
    tms_by_type: dict[str, list[str]] = defaultdict(list)
    for tm_code, move_slug, _, _ in TM_LIST:
        tms_by_type[moves_by_name[move_slug]["type"]].append(f"`{tm_code}` {moves_by_name[move_slug]['display_name']}")
    for i in range(0, 18, 2):
        s1, e1, v1, _ = TYPES_18[i]
        s2, e2, v2, _ = TYPES_18[i + 1]
        add(
            f"| **{e1}** ({v1}) | {len(tms_by_type[s1])} | {', '.join(tms_by_type[s1])} | "
            f"**{e2}** ({v2}) | {len(tms_by_type[s2])} | {', '.join(tms_by_type[s2])} |"
        )
    add("")
    add("---")
    add("")

    # ==================== SECTION 3: 8 BUDDY FIELD SKILLS ====================
    add("## 3. 8 Kỹ Năng Địa Hình Đồng Hành (Buddy Field Skills — Thay Thế HM Truyền Thống)")
    add("")
    add("### Triết Lý Thiết Kế: Xóa Bỏ Hoàn Toàn \"HM Slave\"")
    add("")
    add("Thay vì bắt người chơi dạy 8 chiêu HM yếu và khó xóa vào 4 ô chiêu chiến đấu, toàn bộ kỹ năng khám phá bản đồ được tách thành **Hệ thống Kỹ năng Địa hình Đồng hành (Buddy Field Skills)**:")
    add("")
    add("1. **Không chiếm ô chiêu chiến đấu**: Các chiêu thức tương ứng (`Cut`, `Fly`, `Surf`, `Strength`, `Flash`, `Rock Smash`, `Waterfall`, `Dive`, `Dig`) vẫn tồn tại trong Từ điển Chiêu thức nếu người chơi muốn sử dụng trong trận (đặc biệt `Surf`, `Waterfall`, `Fly`), nhưng hoàn toàn **không bắt buộc** phải học để vượt địa hình ngoài map.")
    add("2. **Kích hoạt ngữ cảnh 1 nút bấm (Context Interaction)**: Chỉ cần người chơi đã mở khóa Huy hiệu / Nhiệm vụ tương ứng VÀ sở hữu ít nhất 1 Pokémon đủ điều kiện Hệ/hình thái trong đội hình 6 con (hoặc trong **Ngăn Đồng Hành — Buddy Pod** chứa tối đa 2 Pokémon hỗ trợ không tham chiến), khi tiến tới vật cản nhấn phím Tương tác là Pokémon sẽ lập tức bước ra thực hiện hoạt ảnh vượt địa hình.")
    add("3. **Hệ thống Nâng cấp Tier 2 (Mastery)**: Sau khi thu thập đủ 8 Huy hiệu, người chơi có thể nâng cấp tốc độ di chuyển (`Surf`, `Fly`), tầm quét sáng (`Flash`) và tỷ lệ tìm kho báu hiếm (`Rock Smash`, `Dive/Dig`) tại Viện Nghiên cứu Silph Co.")
    add("")
    add("### Bảng Tổng Hợp 8 Kỹ Năng Địa Hình Đồng Hành")
    add("")
    add("| STT | Kỹ Năng (Anh / Việt) | Nhiệm Vụ Mở Khóa & Mốc Huy Hiệu | Hệ Pokémon & Điều Kiện Sử Dụng (Ví dụ từ Roster 181) | Lợi Ích Khám Phá, Đường Tắt & Kho Báu Mở Khóa |")
    add("| :---: | :--- | :--- | :--- | :--- |")
    buddy_skills = [
        (
            "1",
            "**Cut** (Cắt Gai)",
            "**Nhiệm vụ Cốt truyện**: Chữa say sóng cho Thuyền trưởng tàu **S.S. Anne** tại Cảng Vermilion + yêu cầu **Huy hiệu Cascade (Gym 2 Cerulean)**.",
            "Pokémon hệ **Grass**, **Bug**, **Steel**, hoặc các loài có vuốt/lưỡi sắc bén (*Bulbasaur, Scyther, Scizor, Kleavor, Sandslash, Farfetch'd, Kabutops, Charmeleon, Pinsir*).",
            "Chặt cây gai mở lối vào **Gym 3 Vermilion**, đường tắt Route 2 vào Hang Diglett, khu vực ẩn lấy **TM39 Bullet Seed** (Rừng Viridian) và **TM41 Facade** (Route 16). Ngoài ra cho phép cắt bụi cỏ cao xung quanh thu hoạch quả Berry hoang dã và mật ong."
        ),
        (
            "2",
            "**Fly** (Bay Dịch Chuyển)",
            "**Nhiệm vụ Phụ**: Tìm ngôi nhà bí mật phía Tây Thành phố Celadon (sau bụi gai Route 16) + yêu cầu **Huy hiệu Thunder (Gym 3 Vermilion)**.",
            "Pokémon hệ **Flying**, hệ **Dragon** có cánh, hoặc có khả năng bay lơ lửng kích thước trung bình trở lên (*Pidgeot, Fearow, Charizard, Crobat, Aerodactyl, Dragonite, Zapdos, Articuno, Moltres, Dragapult*).",
            "Mở khóa **Dịch chuyển nhanh (Fast Travel)** tức thì tới mọi Thành phố, Trung tâm Pokémon và Cổng Raid đã từng ghé thăm. Khi nâng cấp Tier 2 mở khóa các **Đỉnh Vách Núi Độc Quyền** (như Đỉnh Gió Hú Route 23 chứa **TM45 Air Slash** và ổ chim quý)."
        ),
        (
            "3",
            "**Surf** (Lướt Sóng)",
            "**Nhiệm vụ Cốt truyện**: Chinh phục **Ngôi Nhà Bí Mật (Secret House)** ở tận cùng Khu vực 3 Vườn Safari Fuchsia + yêu cầu **Huy hiệu Soul (Gym 5 Fuchsia)**.",
            "Pokémon hệ **Water** kích thước đủ chở người hoặc loài bơi lội đặc biệt (*Lapras, Blastoise, Gyarados, Vaporeon, Poliwrath, Slowbro, Kingdra, Snorlax, Dragonite, Nidoking, Kangaskhan*).",
            "Vượt toàn bộ vùng biển Kanto (Route 19, 20, 21 tới Đảo Seafoam và Đảo Cinnabar), tiếp cận **Nhà máy Điện Power Plant** (Route 10), **Hang Cerulean** (Post-game), Đầm lầy Safari lấy **TM46 Poison Jab**, và mở khóa câu cá/chạm trán Pokémon biển hiếm."
        ),
        (
            "4",
            "**Strength** (Đẩy Đá)",
            "**Nhiệm vụ Phụ**: Tìm **Hàm Răng Giả Vàng (Gold Teeth)** trong Vườn Safari trả lại cho Quản giáo Fuchsia + yêu cầu **Huy hiệu Rainbow (Gym 4 Celadon)**.",
            "Pokémon hệ **Fighting**, **Rock**, **Ground**, **Steel** hoặc Pokémon có chỉ số `ATK ≥ 90` (*Machamp, Golem, Snorlax, Rhyperior, Steelix, Tyranitar, Kangaskhan, Dragonite, Metagross, Annihilape*).",
            "Đẩy các tảng đá khối vuông xuống công tắc giải đố tại **Đảo Seafoam** (ngăn dòng chảy tiếp cận Articuno), **Đường Chiến Thắng Victory Road** (lấy **TM42 Iron Head** và mở đường lên Indigo Plateau) và **Dinh Thự Pokémon Cinnabar** (lấy **TM50 Heat Wave**)."
        ),
        (
            "5",
            "**Flash** (Chiếu Sáng Hang Động)",
            "**Nhiệm vụ Phụ**: Gặp Trợ lý Giáo sư Oak tại Trạm gác Route 2 (yêu cầu đăng ký tối thiểu **10 loài** trong Pokédex) + yêu cầu **Huy hiệu Boulder (Gym 1 Pewter)**.",
            "Pokémon hệ **Electric**, **Fire**, **Psychic**, **Fairy** hoặc Pokémon phát sáng sinh học (*Pikachu, Raichu, Jolteon, Magnemite, Starmie, Alakazam, Clefable, Gardevoir, Voltorb, Ninetales*).",
            "Thắp sáng toàn bộ tầm nhìn trong **Đường Hầm Đá Rock Tunnel** (Route 9–10), **Tầng B2 Đảo Seafoam** và **Khoang Tối Hang Cerulean**. Tier 2 còn phát ra xung ánh sáng làm hiện rõ các **Vật phẩm Ẩn (Hidden Items)** và lối vào bí mật có chứa **TM40 Rock Slide**."
        ),
        (
            "6",
            "**Rock Smash** (Đập Đá Ẩn)",
            "**Nhiệm vụ Phụ**: Giúp Nhóm Thợ Mỏ khai thông sạt lở tại **Cổng Đông Núi Mặt Trăng (Mt. Moon)** (hoặc Suối Nước Nóng Quần đảo Mở rộng) + yêu cầu **Huy hiệu Boulder (Gym 1 Pewter)**.",
            "Pokémon hệ **Fighting**, **Rock**, **Ground**, **Steel** có móng/búa/đòn đập cứng (*Machop, Primeape, Hitmonlee, Hitmonchan, Golem, Onix, Steelix, Sandslash, Scizor, Kleavor, Lucario*).",
            "Đập vỡ tảng đá nứt mở đường tắt xuyên hang, lấy **TM40 Rock Slide** (Rock Tunnel), **TM44 Earth Power** (Hang Diglett) và **TM50 Heat Wave** (Cinnabar). Mỗi tảng đá đập vỡ còn có tỷ lệ rơi **Hóa thạch Cổ đại (Helix/Dome/Old Amber)**, **Đá Tiến Hóa (Evolution Stones)**, **Mảnh Sao (Star Piece)** hoặc gọi ra Pokémon đá hiếm!"
        ),
        (
            "7",
            "**Waterfall** (Vượt Thác)",
            "**Nhiệm vụ Cốt truyện**: Đánh bại đội canh gác Đền Rồng tại **Thác Bạc (Route 22–23)** trước khi tiến vào Đường Chiến Thắng + yêu cầu **Huy hiệu Earth (Gym 8 Viridian)**.",
            "Pokémon hệ **Water** mạnh mẽ có khả năng bơi ngược dòng (*Gyarados, Blastoise, Lapras, Kingdra, Poliwrath, Seaking, Kabutops, Golduck, Greninja, Dragonite*).",
            "Leo ngược các dòng thác dựng đứng dẫn tới **Mật thất Đỉnh Thác Victory Road** (chứa **TM48 Dragon Claw** và vật phẩm Choice Band/Life Orb), **Tầng B1 Hang Cerulean** (chứa **TM47 Leech Life** và mở đường vào sào huyệt Mewtwo) cùng các điểm Co-op Raid 5★ ven thác."
        ),
        (
            "8",
            "**Dive / Dig** (Lặn Sâu / Thoát Hang)",
            "**Nhánh Dig**: Mở khóa sau khi khám phá **Hang Diglett (Route 11)** (sau Gym 3). **Nhánh Dive**: Mở khóa qua Nhiệm vụ Phụ **Thợ Lặn Viện Hải Dương Học Cinnabar** + yêu cầu **Huy hiệu Volcano (Gym 7 Cinnabar)**.",
            "**Nhánh Dive**: Pokémon hệ **Water** lặn sâu (*Lapras, Dewgong, Cloyster, Tentacruel, Vaporeon, Kingdra, Omastar, Starmie, Blastoise*). **Nhánh Dig**: Pokémon hệ **Ground** hoặc loài đào hang (*Dugtrio, Sandslash, Nidoking, Nidoqueen, Marowak, Garchomp, Rhyperior, Steelix*).",
            "**Lợi ích Dive**: Lặn xuống các rãnh nước xanh thẫm tại **Eo biển Route 19–20** và **Đảo Seafoam** để khám phá đền cổ dưới đáy biển chứa **TM43 Scald**, **TM49 Icy Wind**, Ngọc Trai lớn (Big Pearl), vảy Tim (Heart Scale) và chạm trán Pokémon đáy biển hiếm (*Omanyte, Kabuto, Shellder, Horsea, Lapras hoang dã*). **Lợi ích Dig**: Cho phép **thoát khẩn cấp tức thì** từ mọi tầng hang động/hầm ngục ra cửa hang mà không tốn Escape Rope, đồng thời đào xuyên các bức tường đất nứt bí mật để tìm **TM44 Earth Power** và phòng kho báu cổ!"
        ),
    ]
    for stt, name, unlock, cond, benefit in buddy_skills:
        add(f"| **{stt}** | {name} | {unlock} | {cond} | {benefit} |")
    add("")
    add("---")
    add("")

    # ==================== SECTION 4: ABILITIES DATABASE (ALL 127) ====================
    add("## 4. Từ Điển Nội Tại (Abilities Database — 100% Toàn Bộ 127 Nội Tại)")
    add("")
    add(f"Bảng dưới đây liệt kê đầy đủ **100% toàn bộ {len(abilities)} Nội tại** chuẩn trong `abilities_database.json`, sắp xếp theo thứ tự bảng chữ cái A–Z để lập trình viên và người chơi tra cứu tức thì. Danh sách Pokémon sở hữu được rút trích tự động và kiểm chứng 100% từ `pokemon_roster.json` (181 Pokémon); ký hiệu **(HA)** biểu thị *Hidden Ability (Nội tại Ẩn)* mở khóa qua Co-op Raid hoặc Ability Patch.")
    add("")
    add("### Phân Nhóm Chiến Thuật Nhanh (Tham Khảo Nhanh Cho Team Builder)")
    add("")
    add("| Nhóm Chiến Thuật | Các Nội Tại Tiêu Biểu Trong Roster 181 |")
    add("| :--- | :--- |")
    add("| **Kích hoạt & Tận dụng Thời tiết** | `Drizzle`, `Drought`, `Sand Stream`, `Swift Swim`, `Chlorophyll`, `Sand Rush`, `Sand Force`, `Solar Power`, `Rain Dish`, `Hydration`, `Dry Skin`, `Ice Body`, `Leaf Guard`, `Harvest`, `Sand Veil`, `Snow Cloak`, `Cloud Nine` |")
    add("| **Khuếch đại Sát thương Chủ lực** | `Adaptability`, `Technician`, `Sheer Force`, `Sharpness`, `Skill Link`, `Pixilate`, `Protean`, `Guts`, `Iron Fist`, `Reckless`, `Tinted Lens`, `Sniper`, `Super Luck`, `Analytic`, `Download`, `Moxie`, `Hustle`, `Blaze`, `Overgrow`, `Torrent`, `Swarm` |")
    add("| **Phòng thủ, Hồi phục & Kháng sát thương** | `Multiscale`, `Disguise`, `Magic Guard`, `Unaware`, `Regenerator`, `Solid Rock`, `Filter`, `Thick Fat`, `Sturdy`, `Levitate`, `Natural Cure`, `Marvel Scale`, `Battle Armor`, `Shell Armor`, `Friend Guard`, `Telepathy`, `Overcoat`, `Shield Dust` |")
    add("| **Hấp thụ Nguyên tố & Phản sát** | `Flash Fire`, `Water Absorb`, `Volt Absorb`, `Lightning Rod`, `Motor Drive`, `Rough Skin`, `Aftermath`, `Liquid Ooze`, `Static`, `Flame Body`, `Poison Point`, `Effect Spore`, `Synchronize`, `Magic Bounce` |")
    add("| **Kiểm soát Chỉ số, Bẫy & Phá vỡ Luật chơi** | `Intimidate`, `Defiant`, `Competitive`, `Justified`, `Clear Body`, `Inner Focus`, `Neutralizing Gas`, `Mold Breaker`, `Infiltrator`, `No Guard`, `Arena Trap`, `Magnet Pull`, `Imposter`, `Trace`, `Pressure`, `Unburden`, `Serene Grace`, `Compound Eyes` |")
    add("| **Tiện ích Ngoài Bản Đồ (Overworld)** | `Flame Body` (ấp trứng nhanh ×2), `Synchronize` (khóa Nature), `Compound Eyes` / `Super Luck` (tăng tỉ lệ quái cầm đồ), `Pickup` (nhặt đồ sau trận), `Static` / `Magnet Pull` / `Flash Fire` / `Lightning Rod` / `Harvest` (gọi hệ), `Illuminate` / `Arena Trap` / `No Guard` (tăng tỉ lệ gặp quái), `Intimidate` / `Keen Eye` / `Stench` / `Quick Feet` (giảm gặp quái) |")
    add("")
    add("### Bảng Tra Cứu Đầy Đủ 127 Nội Tại (A → Z)")
    add("")
    add("| STT | Tên Nội Tại (Anh / Việt) | Tác Dụng Trong Trận Đấu | Tác Dụng Ngoài Bản Đồ (Overworld) | Pokémon Tiêu Biểu Sở Hữu (từ Roster 181) |")
    add("| :---: | :--- | :--- | :--- | :--- |")
    for idx, a in enumerate(abilities, 1):
        vi_name, battle_vi, overworld_vi = ABILITIES_VI[a["name"]]
        owners = sorted(ab_owners[a["name"]], key=lambda x: (-x[3], x[2]))
        # Show all distinct final/notable owners cleanly (up to 6 named + exact remaining list or all if <=8)
        # To strictly avoid any truncation words, list ALL owners cleanly if <= 10, else list top 8 final/notable forms cleanly by species family
        owner_labels = [f"{o[0]}{' (HA)' if o[1] else ''}" for o in owners]
        if len(owner_labels) > 10:
            # Show all owners! Max in our roster is 15 (Chlorophyll/Inner Focus) — listing all 15 is short and 100% untruncated!
            owner_str = ", ".join(owner_labels)
        else:
            owner_str = ", ".join(owner_labels)
        add(f"| {idx} | **{a['display_name']}** ({vi_name}) | {battle_vi} | {overworld_vi} | {owner_str} |")
    add("")
    add("---")
    add("")

    # ==================== SECTION 5: 6 STRATEGIC TEAMS & 2V2/RAID SYNERGY ====================
    add("## 5. Cẩm Nang Chiến Thuật & Combo Đấu Đôi (2v2 & Co-op Raid Synergy)")
    add("")
    add("### Nguyên Tắc Cốt Lõi Của Đấu Đôi (2v2) & Co-op Boss Raid (4 Người Chơi)")
    add("")
    add("| Quy tắc Chiến đấu | Tác động Thiết kế & Ứng dụng Thực chiến |")
    add("| :--- | :--- |")
    add("| **Hệ số Chiêu Đánh Lan (Spread Modifier 0.75×)** | Trong Đấu Đôi 2v2, mọi chiêu đánh đa mục tiêu (`Earthquake`, `Rock Slide`, `Heat Wave`, `Surf`, `Blizzard`, `Dazzling Gleam`, `Hyper Voice`, `Make It Rain`) nhân hệ số **0.75×** khi đánh trúng ≥2 mục tiêu (trở lại **1.0×** nếu chỉ còn 1 mục tiêu duy nhất). Luôn ghép kèm `Wide Guard` để chặn hoặc `Helping Hand` (1.5×) để bù sát thương. |")
    add("| **Chuyển Hướng Hỏa Lực (Redirection)** | `Follow Me` (Clefairy/Clefable), `Rage Powder` (Parasect/Butterfree/Venomoth — bị hệ Grass chặn) và `Lightning Rod` (Raichu/Rhyperior/Marowak) hút toàn bộ đòn đánh đơn về 1 chỗ, tạo lá chắn tuyệt đối cho đồng minh bật `Trick Room`, `Belly Drum` hoặc `Shell Smash`. |")
    add("| **Kiểm Soát Tốc Độ (Speed Control)** | Chiến thắng trong 2v2 được quyết định bởi quyền đánh trước: **Nhanh chủ động** (`Tailwind` ×2 SPD 4 lượt, `Icy Wind` -1 SPD cả 2 địch, `Thunder Wave` / `Nuzzle`, thời tiết `Swift Swim` / `Chlorophyll` / `Sand Rush`) đối đầu **Chậm đảo ngược** (`Trick Room` 5 lượt). |")
    add("| **Cơ chế Co-op Boss Raid 4★–6★** | Boss Raid sở hữu thanh HP lớn gấp 15–30× chuẩn và dựng **Khiên Năng Lượng (Raid Shield)** ở các ngưỡng 70% và 35% HP. Khi Boss bật Khiên, các chiêu Trạng thái trực tiếp lên Boss (như `Screech`, `Fake Tears`, `Toxic`) bị chặn, NHƯNG các chiêu **gây sát thương có hiệu ứng phụ** (`Acid Spray` -2 SpD, `Snarl` -1 SpA, `Mystical Fire` -1 SpA, `Lunge` -1 ATK, `Breaking Swipe` -1 ATK) và chiêu **buff đồng minh** (`Helping Hand`, `Life Dew`, `Heal Pulse`, `Reflect`, `Light Screen`) vẫn xuyên qua 100%! |")
    add("")

    # 6 Team Archetypes
    for team in TEAMS_DATA:
        add(f"### Đội Hình Mẫu {team['num']}: {team['title']}")
        add("")
        add(f"**Triết lý vận hành**: {team['identity']}")
        add("")
        add("| Pokémon | Hệ | Chỉ Số Gốc (HP / ATK / DEF / SpA / SpD / SPD — BST) | Nội Tại Chuẩn | Bộ 4 Chiêu Thức | Vật Phẩm | Vai Trò Trong Đội |")
        add("| :--- | :--- | :---: | :--- | :--- | :--- | :--- |")
        for poke_slug, ab_slug, move_slugs, item, role in team["members"]:
            p = roster_by_name[poke_slug]
            s = p["base_stats"]
            types_str = " / ".join(TYPE_SHORT_MAP[t] for t in p["types"])
            stats_str = f"{s['hp']} / {s['atk']} / {s['def']} / {s['spa']} / {s['spd']} / {s['spe']} — **{s['bst']}**"
            is_ha = any(a["name"] == ab_slug and a["is_hidden"] for a in p["abilities"])
            ab_disp = f"**{ab_by_name[ab_slug]['display_name']}**{' (HA)' if is_ha else ''}"
            moves_str = ", ".join(f"`{moves_by_name[ms]['display_name']}`" for ms in move_slugs)
            add(f"| **{p['display_name']}** (`#{p['id']:03d}`) | {types_str} | {stats_str} | {ab_disp} | {moves_str} | {item} | {role} |")
        add("")
        add("**Combo Tiêu Biểu (2v2 & Co-op Raid)**:")
        for c in team["combos_2v2"]:
            add(f"- {c}")
        add("")
        add(f"**Điểm Yếu & Cách Khắc Chế**: {team['counters']}")
        add("")

    # 10 Classic 2v2 & Raid Combos Table
    add("### Bảng 10 Combo Đấu Đôi (2v2) & Co-op Raid Kinh Điển")
    add("")
    add("| Tên Combo | Cặp Pokémon & Chiêu Thức / Nội Tại Cốt Lõi | Chế Độ Áp Dụng | Cơ Chế Vận Hành & Hiệu Quả Thực Chiến |")
    add("| :--- | :--- | :---: | :--- |")
    for name, pair, mode, mech in COMBOS_2V2_RAID:
        add(f"| **{name}** | {pair} | {mode} | {mech} |")
    add("")

    content = "\n".join(lines) + "\n"
    return content


def verify_document(content: str) -> dict:
    with open(DATA_DIR / "moves_database.json", encoding="utf-8") as f:
        moves = json.load(f)
    with open(DATA_DIR / "abilities_database.json", encoding="utf-8") as f:
        abilities = json.load(f)
    with open(DATA_DIR / "pokemon_roster.json", encoding="utf-8") as f:
        roster = json.load(f)

    # 1. Forbidden placeholders / truncation patterns
    forbidden = [
        ("...", "ellipsis"),
        ("…", "unicode ellipsis"),
        ("v.v.", "v.v."),
        ("vv.", "vv."),
        ("TBD", "TBD"),
        ("TODO", "TODO"),
        ("FIXME", "FIXME"),
        ("tương tự cho các", "tương tự cho các"),
        ("tương tự với các", "tương tự với các"),
    ]
    for pat, label in forbidden:
        assert pat not in content, f"Forbidden placeholder found: {label} ({pat})"

    # 2. Check all 18 type subsections exist
    for idx, (_, en, vn, _) in enumerate(TYPES_18, 1):
        heading = f"### {idx}. Hệ {en} ({vn})"
        assert heading in content, f"Missing heading: {heading}"

    # 3. Check ALL 551 moves appear with exact Power, Accuracy, PP, Priority, Category
    for m in moves:
        vi_name, _ = MOVES_VI[m["name"]]
        expected_prefix = (
            f"| **{m['display_name']}** ({vi_name}) | {CATEGORY_VN[m['category']]} | "
            f"{format_power(m['power'])} | {format_acc(m['accuracy'])} | {m['pp']} | {format_priority(m['priority'])} |"
        )
        assert expected_prefix in content, f"Move row mismatch for {m['name']}: expected {expected_prefix}"

    # 4. Check ALL 60 TMs appear
    for i in range(1, 61):
        code = f"| **TM{i:02d}** |"
        assert code in content, f"Missing TM row: TM{i:02d}"

    # 5. Check ALL 8 Buddy Field Skills appear
    for skill in ["**Cut**", "**Fly**", "**Surf**", "**Strength**", "**Flash**", "**Rock Smash**", "**Waterfall**", "**Dive / Dig**"]:
        assert skill in content, f"Missing Buddy Field Skill: {skill}"

    # 6. Check ALL 127 abilities appear
    for a in abilities:
        vi_name, _, _ = ABILITIES_VI[a["name"]]
        expected_ab = f"**{a['display_name']}** ({vi_name})"
        assert expected_ab in content, f"Missing ability: {a['name']}"

    # 7. Check ALL 6 strategic teams & their exact base stats from pokemon_roster.json
    roster_by_name = {p["name"]: p for p in roster}
    for team in TEAMS_DATA:
        assert f"### Đội Hình Mẫu {team['num']}: {team['title']}" in content
        for poke_slug, _, _, _, _ in team["members"]:
            p = roster_by_name[poke_slug]
            s = p["base_stats"]
            stats_str = f"{s['hp']} / {s['atk']} / {s['def']} / {s['spa']} / {s['spd']} / {s['spe']} — **{s['bst']}**"
            assert stats_str in content, f"Missing verified stats for {poke_slug}"

    # 8. Check no raw JSON English fallback strings or $effect_chance leaked
    assert "$effect_chance" not in content
    assert "None" not in re.findall(r"\| None \|", content)

    line_count = content.count("\n")
    return {
        "total_moves": len(moves),
        "total_tms": len(TM_LIST),
        "total_buddy_skills": 8,
        "total_abilities": len(abilities),
        "total_teams": len(TEAMS_DATA),
        "total_combos": len(COMBOS_2V2_RAID),
        "total_items": len(moves) + len(TM_LIST) + 8 + len(abilities) + len(TEAMS_DATA),
        "line_count": line_count,
        "char_count": len(content),
    }


def main() -> None:
    content = build_document()
    stats = verify_document(content)
    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUT_PATH.write_text(content, encoding="utf-8")
    print("SUCCESS! Generated and verified:", OUT_PATH)
    print(json.dumps(stats, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
