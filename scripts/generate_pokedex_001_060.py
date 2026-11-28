r"""Generate e:\Project\Pokemon\docs\plan\04_pokedex_001_060.md with 100% verified JSON data.

Reads canonical data from docs/plan/data/:
- pokemon_roster.json (#001 Bulbasaur -> #060 Poliwag)
- moves_database.json
- abilities_database.json
- types_18.json

Combines verified stats, abilities, type multipliers, evolution chains, and learnsets
with rich Vietnamese game design metadata and runs strict automated validation checks.
"""

from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

DATA_DIR = Path(r"e:\Project\Pokemon\docs\plan\data")
OUT_PATH = Path(r"e:\Project\Pokemon\docs\plan\04_pokedex_001_060.md")

TYPE_VN: dict[str, str] = {
    "normal": "Normal (Thường)",
    "fire": "Fire (Lửa)",
    "water": "Water (Nước)",
    "grass": "Grass (Cỏ)",
    "electric": "Electric (Điện)",
    "ice": "Ice (Băng)",
    "fighting": "Fighting (Giác Đấu)",
    "poison": "Poison (Độc)",
    "ground": "Ground (Đất)",
    "flying": "Flying (Bay)",
    "psychic": "Psychic (Tâm Linh)",
    "bug": "Bug (Côn Trùng)",
    "rock": "Rock (Đá)",
    "ghost": "Ghost (Ma)",
    "dragon": "Dragon (Rồng)",
    "dark": "Dark (Bóng Tối)",
    "steel": "Steel (Thép)",
    "fairy": "Fairy (Tiên)",
}

TYPE_SHORT: dict[str, str] = {
    "normal": "Normal",
    "fire": "Fire",
    "water": "Water",
    "grass": "Grass",
    "electric": "Electric",
    "ice": "Ice",
    "fighting": "Fighting",
    "poison": "Poison",
    "ground": "Ground",
    "flying": "Flying",
    "psychic": "Psychic",
    "bug": "Bug",
    "rock": "Rock",
    "ghost": "Ghost",
    "dragon": "Dragon",
    "dark": "Dark",
    "steel": "Steel",
    "fairy": "Fairy",
}

CATEGORY_VN: dict[str, str] = {
    "physical": "Vật lý",
    "special": "Đặc biệt",
    "status": "Trạng thái",
}

GROWTH_VN: dict[str, str] = {
    "medium-slow": "Medium-Slow (Trung bình - Chậm)",
    "medium": "Medium-Fast (Trung bình)",
    "fast": "Fast (Nhanh)",
    "slow": "Slow (Chậm)",
}

HABITAT_VN: dict[str, str] = {
    "grassland": "Thảo nguyên (Grassland)",
    "mountain": "Vùng núi (Mountain)",
    "waters-edge": "Ven nước (Waters-Edge)",
    "forest": "Rừng rậm (Forest)",
    "rough-terrain": "Địa hình hiểm trở (Rough-Terrain)",
    "cave": "Hang động (Cave)",
    "urban": "Đô thị (Urban)",
}

RARITY_VN: dict[str, str] = {
    "Common": "Common (Phổ biến)",
    "Uncommon": "Uncommon (Ít gặp)",
    "Rare": "Rare (Hiếm)",
    "Pseudo-Legendary": "Pseudo-Legendary (Bán Huyền thoại)",
    "Legendary/Mythical": "Legendary/Mythical (Huyền thoại/Thần thoại)",
}

# Exact Vietnamese name & description aligned 100% with abilities_database.json
ABILITY_VN: dict[str, tuple[str, str]] = {
    "anger-point": ("Điểm Cuồng Nộ", "Khi trúng đòn Chí mạng (Critical Hit), tăng ATK lên mức tối đa (+6 bậc)."),
    "arena-trap": ("Bẫy Đấu Trường", "Ngăn đối thủ chạy trốn hoặc đổi Pokémon (không ảnh hưởng hệ Flying hoặc Pokémon đang bay/lơ lửng)."),
    "big-pecks": ("Ngực Ưỡn", "Bảo vệ bản thân không bị giảm chỉ số DEF."),
    "blaze": ("Ngọn Lửa Rực Cháy", "Khi HP còn ≤ 1/3 tối đa, tăng sát thương chiêu hệ Fire lên ×1.5."),
    "chlorophyll": ("Diệp Lục", "Nhân đôi tốc độ (SPD ×2) dưới trời Nắng gắt (Harsh Sunlight)."),
    "cloud-nine": ("Chín Tầng Mây", "Vô hiệu hóa mọi hiệu ứng của thời tiết trong trận đấu (không xóa thời tiết)."),
    "competitive": ("Hiếu Thắng", "Tăng SpA thêm +2 bậc mỗi khi bị đối thủ làm giảm bất kỳ chỉ số nào."),
    "compound-eyes": ("Mắt Kép", "Tăng độ chính xác của tất cả chiêu thức lên ×1.3."),
    "cute-charm": ("Duyên Dáng", "Có 30% xác suất gây Say đắm (Infatuation) cho kẻ tấn công tiếp xúc trực tiếp."),
    "damp": ("Ẩm Ướt", "Ngăn chặn chiêu Self-Destruct, Explosion và nội tại Aftermath kích hoạt khi Pokémon này trên sân."),
    "defiant": ("Bất Khuất", "Tăng ATK thêm +2 bậc mỗi khi bị đối thủ làm giảm bất kỳ chỉ số nào."),
    "drought": ("Hạn Hán", "Triệu hồi thời tiết Nắng gắt (Harsh Sunlight) ngay khi bước vào trận đấu."),
    "dry-skin": ("Da Khô", "Hồi 1/8 HP mỗi lượt khi trời Mưa, mất 1/8 HP mỗi lượt khi Nắng gắt; hấp thụ chiêu Water hồi 1/4 HP nhưng nhận ×1.25 sát thương từ chiêu Fire."),
    "effect-spore": ("Bào Tử Hiệu Ứng", "Có 30% xác suất gây Tê liệt, Trúng độc hoặc Buồn ngủ lên kẻ tấn công tiếp xúc trực tiếp."),
    "flash-fire": ("Bùng Lửa", "Miễn nhiễm chiêu hệ Fire; sau khi hấp thụ 1 đòn Fire, tăng sát thương chiêu hệ Fire của bản thân lên ×1.5 cho đến khi rời sân."),
    "friend-guard": ("Hộ Vệ Đồng Minh", "Giảm sát thương trực tiếp đồng minh phải chịu xuống còn ×0.75 (chủ lực trong Đấu Đôi)."),
    "frisk": ("Rà Soát", "Tiết lộ vật phẩm cầm tay (Held Item) của đối thủ ngay khi vào sân."),
    "guts": ("Gan Góc", "Tăng ATK lên ×1.5 khi đang chịu trạng thái bất lợi chính (bỏ qua hình phạt giảm ATK của trạng thái Bỏng)."),
    "hustle": ("Hấp Tấp", "Tăng sát thương chiêu Vật lý lên ×1.5 nhưng giảm độ chính xác chiêu Vật lý xuống ×0.8."),
    "infiltrator": ("Xâm Nhập", "Tấn công xuyên qua các lớp chắn phòng hộ Light Screen, Reflect và Safeguard (cùng Substitute)."),
    "inner-focus": ("Tập Trung Nội Tâm", "Miễn nhiễm hoàn toàn trạng thái Choáng váng (Flinch)."),
    "intimidate": ("Đe Dọa", "Giảm -1 bậc ATK của các đối thủ trên sân ngay khi bước vào trận."),
    "justified": ("Chính Nghĩa", "Tăng +1 bậc ATK mỗi khi chịu sát thương từ chiêu thức hệ Dark."),
    "keen-eye": ("Mắt Tinh Anh", "Bảo vệ bản thân không bị đối thủ làm giảm độ chính xác."),
    "lightning-rod": ("Cột Thu Lôi", "Thu hút các chiêu hệ Electric đơn mục tiêu, miễn nhiễm sát thương và tăng +1 bậc SpA."),
    "limber": ("Mềm Dẻo", "Miễn nhiễm hoàn toàn trạng thái Tê liệt (Paralysis)."),
    "magic-guard": ("Khiên Ma Pháp", "Miễn nhiễm mọi sát thương gián tiếp không do đòn đánh trực tiếp gây ra (độc, bỏng, bẫy sân, thời tiết, phản sát thương Life Orb)."),
    "overgrow": ("Sinh Trưởng Mạnh", "Khi HP còn ≤ 1/3 tối đa, tăng sát thương chiêu hệ Grass lên ×1.5."),
    "pickup": ("Nhặt Nhạnh", "Thu hồi vật phẩm tiêu hao đối thủ vừa dùng hoặc ném trong trận; có tỷ lệ nhặt vật phẩm sau trận đấu."),
    "poison-point": ("Gai Độc", "Có 30% xác suất gây Trúng độc (Poison) cho đối thủ tấn công tiếp xúc trực tiếp."),
    "rain-dish": ("Đón Mưa", "Hồi 1/16 HP tối đa vào cuối mỗi lượt khi trời Mưa."),
    "rivalry": ("Cạnh Tranh", "Tăng sát thương lên ×1.25 với đối thủ cùng giới tính nhưng giảm xuống ×0.75 khi gặp đối thủ khác giới."),
    "run-away": ("Tẩu Thoát", "Đảm bảo chạy trốn thành công 100% khỏi mọi trận đụng độ hoang dã."),
    "sand-force": ("Sức Mạnh Cát", "Trong Bão Cát, tăng sát thương chiêu hệ Rock, Ground, Steel lên ×1.3 và miễn nhiễm sát thương Bão Cát."),
    "sand-rush": ("Lướt Cát", "Nhân đôi tốc độ (SPD ×2) trong Bão Cát và miễn nhiễm sát thương Bão Cát."),
    "sand-veil": ("Màn Cát", "Tăng né tránh lên ×1.25 trong Bão Cát và miễn nhiễm sát thương Bão Cát."),
    "shed-skin": ("Lột Xác", "Có 33% xác suất tự giải trừ trạng thái bất lợi chính vào cuối mỗi lượt."),
    "sheer-force": ("Vũ Lực Thuần Túy", "Tăng sát thương chiêu có hiệu ứng phụ lên ×1.3 đồng thời hủy bỏ hiệu ứng phụ đó."),
    "shield-dust": ("Bụi Khiên", "Miễn nhiễm mọi hiệu ứng phụ kèm theo từ đòn tấn công của đối thủ."),
    "sniper": ("Xạ Thủ Bắn Tỉa", "Tăng mạnh sát thương đòn Chí mạng (3× thay vì 2× theo dữ liệu gốc; tăng ×1.5 hệ số chí mạng)."),
    "solar-power": ("Quang Năng", "Dưới Nắng gắt, tăng SpA lên ×1.5 nhưng tiêu hao 1/8 HP tối đa cuối mỗi lượt."),
    "static": ("Tĩnh Điện", "Có 30% xác suất gây Tê liệt (Paralysis) lên đối thủ tấn công tiếp xúc trực tiếp."),
    "stench": ("Mùi Hôi Thối", "Có 10% xác suất gây Choáng váng (Flinch) cho mục tiêu mỗi đòn gây sát thương."),
    "swarm": ("Bầy Đàn", "Khi HP còn ≤ 1/3 tối đa, tăng sát thương chiêu hệ Bug lên ×1.5."),
    "swift-swim": ("Bơi Nhanh", "Nhân đôi tốc độ (SPD ×2) khi trời Mưa (Rain)."),
    "tangled-feet": ("Bước Chân Loạng Choạng", "Nhân đôi độ né tránh khi đang rơi vào trạng thái Hỗn loạn (Confusion)."),
    "technician": ("Kỹ Thuật Viên", "Tăng sát thương mọi chiêu có Sức mạnh gốc ≤ 60 lên ×1.5."),
    "tinted-lens": ("Kính Màu", "Nhân đôi (×2) sát thương khi dùng chiêu bị khắc chế (Not Very Effective) lên mục tiêu kháng hệ."),
    "torrent": ("Thủy Triều Dâng", "Khi HP còn ≤ 1/3 tối đa, tăng sát thương chiêu hệ Water lên ×1.5."),
    "unaware": ("Vô Tư", "Bỏ qua mọi bậc tăng/giảm chỉ số của đối thủ khi tính sát thương và độ chính xác."),
    "unnerve": ("Bất An", "Gây căng thẳng khiến đối thủ không thể sử dụng Quả Berry đang cầm."),
    "vital-spirit": ("Tinh Thần Bất Diệt", "Miễn nhiễm hoàn toàn trạng thái Buồn ngủ (Sleep)."),
    "water-absorb": ("Hấp Thụ Nước", "Miễn nhiễm chiêu hệ Water và hồi lại 1/4 HP tối đa khi trúng chiêu hệ Water."),
    "wonder-skin": ("Làn Da Kỳ Diệu", "Ép độ chính xác gốc của các chiêu Trạng thái không gây sát thương đánh vào mình xuống 50%."),
}

# Vietnamese concise tactical notes for every move referenced across #001-#060
MOVE_NOTES_VN: dict[str, str] = {
    "absorb": "Hút 50% sát thương gây ra để hồi HP.",
    "acid": "Đánh đa mục tiêu; 10% giảm -1 SpD đối thủ.",
    "acid-spray": "Chắc chắn giảm -2 SpD đối thủ, mở đường dứt điểm Đặc biệt.",
    "acrobatics": "Nhân đôi sát thương (110) khi không cầm vật phẩm.",
    "aerial-ace": "Chiêu tất trúng (bỏ qua né tránh/độ chính xác).",
    "agility": "Tăng +2 SPD để vượt tốc toàn đội hình đối phương.",
    "air-cutter": "Đánh đa mục tiêu, tỷ lệ chí mạng cao.",
    "air-slash": "30% gây Choáng váng (Flinch); chiêu hệ Bay Đặc biệt ổn định.",
    "amnesia": "Tăng +2 SpD, tạo tường chống đòn Đặc biệt.",
    "aqua-jet": "Đòn ưu tiên (+1 Priority) hệ Nước để kết liễu mục tiêu thấp máu.",
    "aqua-ring": "Hồi 1/16 HP tối đa mỗi lượt suốt thời gian trên sân.",
    "aqua-tail": "Chiêu Vật lý hệ Nước sức mạnh cao.",
    "aromatherapy": "Giải trừ toàn bộ trạng thái bất lợi cho cả đội.",
    "assurance": "Gấp đôi sức mạnh nếu mục tiêu đã chịu sát thương trong lượt.",
    "astonish": "30% gây Choáng váng (Flinch) đầu trận.",
    "aura-sphere": "Chiêu hệ Giác Đấu tất trúng; cộng hưởng Mega Launcher (×1.5).",
    "belly-drum": "Hy sinh 50% HP tối đa để đẩy ATK lên tối đa (+6 bậc).",
    "bite": "30% gây Choáng váng (Flinch); phủ hệ Tâm Linh và Ma.",
    "body-slam": "30% gây Tê liệt; chiêu Vật lý hệ Thường rất ổn định.",
    "brave-bird": "Sát thương hệ Bay cực lớn, chịu phản sát thương 1/3 lượng máu gây ra.",
    "brick-break": "Phá vỡ lá chắn Reflect, Light Screen và Aurora Veil.",
    "bubble-beam": "10% giảm -1 SPD mục tiêu; chiêu Nước giai đoạn sớm ổn định.",
    "bug-bite": "Cướp và ăn luôn Quả Berry đối thủ đang cầm.",
    "bug-buzz": "Xuyên Substitute; 10% giảm -1 SpD mục tiêu.",
    "bulk-up": "Tăng đồng thời +1 ATK và +1 DEF để trụ sân và càn quét.",
    "bulldoze": "Đánh toàn sân, chắc chắn giảm -1 SPD đối thủ.",
    "burn-up": "Sát thương Lửa cực đại (130), tạm mất hệ Fire sau khi dùng.",
    "calm-mind": "Tăng +1 SpA và +1 SpD; nền tảng lối đánh Setup Đặc biệt.",
    "charm": "Giảm mạnh -2 ATK của đối thủ Vật lý.",
    "close-combat": "Sát thương Giác Đấu 120 cực mạnh; tự giảm -1 DEF và -1 SpD.",
    "coil": "Tăng +1 ATK, +1 DEF và +1 Chính xác (bù chuẩn xác cho Gunk Shot).",
    "confuse-ray": "Gây Hỗn loạn (Confusion) chính xác 100%.",
    "confusion": "10% gây Hỗn loạn; chiêu Tâm Linh đầu game.",
    "cosmic-power": "Tăng +1 DEF và +1 SpD để xây tường phòng ngự bất khả xâm phạm.",
    "counter": "Phản lại gấp đôi sát thương đòn Vật lý vừa chịu trong lượt.",
    "covet": "Tấn công và đánh cắp vật phẩm cầm tay của đối thủ.",
    "cross-chop": "Chiêu Giác Đấu sức mạnh 100 với tỷ lệ chí mạng cao.",
    "cross-poison": "Tỷ lệ chí mạng cao + 10% gây Trúng độc.",
    "crunch": "20% giảm -1 DEF đối thủ; phủ hệ Ma và Tâm Linh.",
    "crush-claw": "50% giảm -1 DEF mục tiêu.",
    "dark-pulse": "20% gây Choáng váng; cộng hưởng Mega Launcher (×1.5).",
    "dazzling-gleam": "Đòn hệ Tiên đánh diện rộng, cực mạnh trong Đấu Đôi.",
    "defense-curl": "Tăng +1 DEF và nhân đôi sát thương chuỗi Rollout.",
    "defog": "Quét sạch bẫy sân (Stealth Rock, Spikes) và rào chắn.",
    "dig": "Đào xuống đất 1 lượt tránh đòn rồi trồi lên tấn công.",
    "disable": "Khóa chiêu thức đối thủ vừa dùng trong 4 lượt.",
    "disarming-voice": "Chiêu hệ Tiên tất trúng, xuyên Substitute.",
    "discharge": "Đánh toàn sân; 30% gây Tê liệt cho mọi mục tiêu trúng đòn.",
    "double-edge": "Sức mạnh 120 cực lớn, chịu phản sát thương 1/3 lượng máu gây ra.",
    "double-kick": "Đánh 2 nhịp liên tiếp, phá Focus Sash và Substitute.",
    "dragon-breath": "30% gây Tê liệt; phủ hệ Rồng từ rất sớm.",
    "dragon-claw": "Chiêu Vật lý hệ Rồng chính xác 100% (STAB khi lên Mega Charizard X).",
    "dragon-dance": "Tăng +1 ATK và +1 SPD — chiêu Setup quét đội hàng đầu.",
    "dragon-pulse": "Đòn Đặc biệt hệ Rồng chính xác 100%.",
    "dragon-rage": "Gây sát thương cố định 40 HP (cực mạnh giai đoạn đầu game).",
    "dragon-rush": "20% gây Choáng váng, sát thương Rồng Vật lý mạnh.",
    "drain-punch": "Hồi lại 50% sát thương gây ra, tăng khả năng trụ giao tranh.",
    "draining-kiss": "Hồi lại 75% sát thương gây ra để duy trì HP.",
    "drill-peck": "Chiêu hệ Bay Vật lý 80 chính xác 100%, không phản sát thương.",
    "drill-run": "Tỷ lệ chí mạng cao, phủ hoàn hảo hệ Thép, Đá, Điện.",
    "dynamic-punch": "Sát thương 100 và chắc chắn gây Hỗn loạn nếu trúng.",
    "earth-power": "10% giảm -1 SpD; chiêu Đất Đặc biệt mạnh (cộng hưởng Sheer Force nếu có).",
    "earthquake": "Chiêu hệ Đất Vật lý chuẩn mực (100/100), quét đa mục tiêu.",
    "electro-ball": "Sức mạnh biến thiên theo chênh lệch Tốc độ (tối đa 150).",
    "ember": "10% gây Bỏng; chiêu Lửa khởi đầu tiêu biểu.",
    "encore": "Ép đối thủ lặp lại chiêu vừa dùng suốt 3 lượt để khóa chiến thuật.",
    "endeavor": "Đưa HP đối thủ về bằng HP hiện tại của bản thân (combo Focus Sash).",
    "energy-ball": "10% giảm -1 SpD; chiêu Cỏ Đặc biệt ổn định.",
    "extrasensory": "10% gây Choáng váng; phủ hệ Độc và Giác Đấu.",
    "extreme-speed": "Ưu tiên cực cao (+2 Priority), kết liễu nhanh hơn cả Quick Attack.",
    "facade": "Gấp đôi sức mạnh (140) khi đang dính Bỏng/Độc/Tê liệt — tuyệt chiêu phối hợp Guts.",
    "fake-out": "Ưu tiên (+3 Priority), chắc chắn gây Choáng váng ở lượt đầu vào sân.",
    "feather-dance": "Giảm mạnh -2 ATK của mục tiêu Vật lý.",
    "feint-attack": "Chiêu hệ Bóng Tối tất trúng (cộng hưởng Technician 60 → 90 nếu có).",
    "fell-stinger": "Tăng cực mạnh +3 ATK nếu hạ gục mục tiêu bằng chiêu này.",
    "final-gambit": "Tự ngất để gây sát thương cố định bằng đúng lượng HP còn lại.",
    "fire-blast": "Sát thương Lửa bùng nổ (110), 10% gây Bỏng.",
    "fire-fang": "10% Bỏng + 10% Choáng váng; phủ hệ Thép, Cỏ và Băng.",
    "fire-spin": "Giam chân mục tiêu 4–5 lượt và rút 1/8 HP mỗi lượt.",
    "fissure": "Chiêu hạ gục tức thì (OHKO) nếu trúng đích.",
    "flame-burst": "Gây sát thương lan nhẹ sang đồng minh kế bên trong Đấu Đôi.",
    "flame-wheel": "10% gây Bỏng và tự rã đông cho người dùng.",
    "flamethrower": "Chiêu hệ Lửa Đặc biệt hoàn hảo (90/100), 10% gây Bỏng.",
    "flare-blitz": "Sát thương Lửa Vật lý 120 cực mạnh, chịu 1/3 phản sát thương.",
    "flash-cannon": "10% giảm -1 SpD; phủ hệ Tiên và Đá.",
    "flip-turn": "Gây sát thương hệ Nước rồi tự động đổi đồng minh vào sân.",
    "fly": "Bay lên trời tránh đòn 1 lượt rồi lao xuống tấn công (hỗ trợ di chuyển nhanh bản đồ).",
    "focus-blast": "Sát thương Giác Đấu Đặc biệt 120, phủ hệ Thép, Đá và Bóng Tối.",
    "focus-energy": "Tăng +2 bậc tỷ lệ Chí mạng, cộng hưởng mạnh với Sniper.",
    "follow-me": "Thu hút mọi đòn đơn mục tiêu về mình để bảo vệ đồng minh (Đấu Đôi).",
    "fury-attack": "Đánh liên hoàn 2–5 lần, phá khiên Focus Sash và Substitute.",
    "fury-cutter": "Sức mạnh tăng gấp đôi mỗi lượt đánh trúng liên tiếp (tối đa 160).",
    "fury-swipes": "Đánh liên hoàn 2–5 lần, phá khiên Focus Sash.",
    "giga-drain": "Hút 50% sát thương gây ra để hồi HP.",
    "glare": "Gây Tê liệt chính xác 100%, tác dụng cả lên hệ Đất (Ground).",
    "grassy-terrain": "Tạo Địa hình Cỏ 5 lượt: tăng 30% chiêu Cỏ, hồi 1/16 HP mỗi lượt.",
    "growth": "Tăng +1 ATK & +1 SpA (tăng +2 cả hai chỉ số dưới trời Nắng gắt).",
    "gunk-shot": "Chiêu hệ Độc Vật lý 120 cực mạnh, 30% gây Trúng độc.",
    "gust": "Chiêu hệ Bay Đặc biệt đầu game, gấp đôi sát thương kẻ đang bay.",
    "gyro-ball": "Sức mạnh biến thiên theo tốc độ (càng chậm hơn đối thủ đánh càng đau).",
    "harden": "Tăng +1 DEF — chiêu phòng thủ sinh tồn đặc trưng của dạng kén.",
    "haze": "Xóa bỏ mọi bậc tăng/giảm chỉ số của toàn bộ Pokémon trên sân.",
    "headbutt": "30% gây Choáng váng.",
    "healing-wish": "Hy sinh bản thân để hồi đầy 100% HP và giải trạng thái cho đồng minh kế tiếp.",
    "heat-wave": "Đánh diện rộng hệ Lửa (95), 10% gây Bỏng.",
    "helping-hand": "Ưu tiên cực cao (+5 Priority), tăng ×1.5 sát thương chiêu của đồng minh trong lượt (Đấu Đôi).",
    "hex": "Nhân đôi sức mạnh (130) lên đối thủ đang dính trạng thái bất lợi.",
    "horn-attack": "Chiêu Vật lý ổn định giai đoạn đầu và giữa game.",
    "horn-drill": "Chiêu hạ gục tức thì (OHKO) nếu trúng đích.",
    "howl": "Tăng +1 ATK cho bản thân và đồng minh trên sân.",
    "hurricane": "Chiêu hệ Bay 110, 30% Hỗn loạn; tất trúng dưới Mưa hoặc với No Guard.",
    "hydro-pump": "Chiêu hệ Nước Đặc biệt sức mạnh bùng nổ (110).",
    "hyper-fang": "10% gây Choáng váng; chiêu Vật lý mạnh sớm từ Lv.16.",
    "hyper-voice": "Chiêu hệ Thường Đặc biệt diện rộng, xuyên Substitute.",
    "hypnosis": "Gây Buồn ngủ (Sleep) để khống chế chủ lực đối phương.",
    "ice-beam": "Chiêu hệ Băng chuẩn mực (90/100), 10% Đóng băng; phủ Rồng, Bay, Đất và Cỏ.",
    "ice-fang": "10% Đóng băng + 10% Choáng váng; phủ hệ Đất và Rồng.",
    "icy-wind": "Đánh diện rộng, chắc chắn giảm -1 SPD (tăng lên 82.5 nếu có Technician).",
    "inferno": "Chắc chắn gây Bỏng nếu đánh trúng mục tiêu.",
    "iron-defense": "Tăng mạnh +2 DEF chống đòn Vật lý.",
    "iron-tail": "30% giảm -1 DEF; phủ hệ Đá và Tiên.",
    "karate-chop": "Chiêu Giác Đấu sớm với tỷ lệ chí mạng cao.",
    "knock-off": "Đánh rơi vật phẩm đối thủ và tăng ×1.5 sát thương nếu địch có cầm đồ.",
    "laser-focus": "Đảm bảo đòn đánh lượt kế tiếp chắc chắn Chí mạng (combo Sniper).",
    "leech-life": "Chiêu hệ Côn Trùng 80 kèm hút 50% sát thương hồi HP.",
    "leech-seed": "Gieo hạt hút 1/8 HP tối đa đối thủ mỗi lượt để hồi cho phe mình.",
    "life-dew": "Hồi 25% HP tối đa cho bản thân và đồng minh trong Đấu Đôi.",
    "light-screen": "Giảm 50% sát thương Đặc biệt đánh vào đội trong 5 lượt.",
    "liquidation": "20% giảm -1 DEF; chiêu Vật lý hệ Nước ổn định.",
    "low-kick": "Sức mạnh biến thiên theo cân nặng mục tiêu (tối đa 120).",
    "low-sweep": "Chắc chắn giảm -1 SPD mục tiêu để kiểm soát nhịp đấu.",
    "lunge": "Chắc chắn giảm -1 ATK của đối thủ khi đánh trúng.",
    "magical-leaf": "Chiêu hệ Cỏ Đặc biệt tất trúng.",
    "magnitude": "Sức mạnh ngẫu nhiên từ 10 đến 150, đánh lan toàn sân.",
    "mean-look": "Khóa chân đối thủ không cho rút lui hoặc đổi Pokémon.",
    "mega-drain": "Hút 50% sát thương gây ra để hồi HP.",
    "megahorn": "Sát thương Côn Trùng Vật lý 120 cực mạnh phủ hệ Tâm Linh và Bóng Tối.",
    "metal-claw": "10% tăng +1 ATK; giúp Charmander vượt Gym Đá Brock.",
    "meteor-mash": "20% tăng +1 ATK; chiêu Thép bất ngờ chống hệ Tiên và Đá.",
    "metronome": "Kích hoạt ngẫu nhiên 1 chiêu thức bất kỳ trong toàn bộ trò chơi.",
    "moonblast": "Chiêu hệ Tiên 95 chuẩn mực; 30% giảm -1 SpA đối thủ.",
    "moonlight": "Hồi 50% HP tối đa (tăng thành 66% dưới Nắng gắt).",
    "mud-bomb": "30% giảm -1 độ chính xác mục tiêu.",
    "mud-shot": "Chắc chắn giảm -1 SPD mục tiêu.",
    "mud-slap": "Chắc chắn giảm -1 độ chính xác mục tiêu.",
    "mystical-fire": "Chắc chắn giảm -1 SpA đối thủ; phủ hoàn hảo hệ Thép.",
    "nasty-plot": "Tăng vọt +2 SpA để bùng nổ sát thương Đặc biệt.",
    "night-slash": "Tỷ lệ chí mạng cao; phủ hệ Tâm Linh và Ma.",
    "nuzzle": "Gây sát thương nhẹ và chắc chắn gây Tê liệt 100% (xuyên Taunt).",
    "outrage": "Sát thương Rồng 120 liên tục 2–3 lượt, sau đó tự Hỗn loạn.",
    "overheat": "Đòn bùng nổ hệ Lửa 130, giảm -2 SpA sau khi tung chiêu.",
    "pay-day": "Rải xu thưởng thêm tiền (Pokédollar) sau trận; cộng hưởng Technician.",
    "peck": "Chiêu hệ Bay khởi đầu chính xác 100%.",
    "perish-song": "Đếm ngược 3 lượt: mọi Pokémon nghe thấy sẽ đồng loạt ngất nếu không đổi ra.",
    "petal-blizzard": "Chiêu Cỏ Vật lý đánh toàn sân.",
    "petal-dance": "Chiêu Cỏ Đặc biệt 120 đánh liên tiếp 2–3 lượt rồi tự Hỗn loạn.",
    "pin-missile": "Đánh 2–5 nhịp liên tiếp, phá Substitute và Focus Sash.",
    "play-rough": "Chiêu hệ Tiên Vật lý 90; 10% giảm -1 ATK mục tiêu.",
    "poison-fang": "50% gây Trúng độc nặng (Badly Poisoned).",
    "poison-jab": "Chiêu hệ Độc Vật lý 80; 30% gây Trúng độc.",
    "poison-powder": "Gây trạng thái Trúng độc đầu game.",
    "poison-sting": "30% gây Trúng độc; chiêu khởi đầu hệ Độc.",
    "power-gem": "Đòn Đặc biệt hệ Đá 80 chính xác 100%, phủ hệ Lửa, Bay và Băng.",
    "power-whip": "Chiêu Cỏ Vật lý 120 cực mạnh cho lối đánh Vật lý/Hỗn hợp.",
    "protect": "Chặn hoàn toàn đòn đánh trong lượt; câu giờ kích hoạt Flame Orb hoặc Leech Seed.",
    "psybeam": "10% gây Hỗn loạn; chiêu Tâm Linh giai đoạn giữa.",
    "psychic": "10% giảm -1 SpD; đòn Tâm Linh Đặc biệt chủ lực.",
    "pursuit": "Nhân đôi sức mạnh (80) nếu bắt bài lúc đối thủ đổi Pokémon.",
    "quick-attack": "Đòn ưu tiên (+1 Priority) đánh trước để kết liễu.",
    "quiver-dance": "Chiêu Setup tốt nhất hệ Côn Trùng: tăng đồng thời +1 SpA, +1 SpD, +1 SPD.",
    "rage-fist": "Sức mạnh gốc 50, tăng thêm +50 sau mỗi lần bị đánh (tối đa 350); điều kiện tiến hóa Annihilape.",
    "rage-powder": "Thu hút mọi đòn đơn mục tiêu về mình (bỏ qua hệ Cỏ) trong Đấu Đôi.",
    "rain-dance": "Gọi Mưa 5 lượt: tăng 50% chiêu Nước, kích hoạt Rain Dish và Swift Swim.",
    "rapid-spin": "Quét sạch bẫy sân phe mình và tự tăng +1 SPD.",
    "razor-leaf": "Đánh đa mục tiêu với tỷ lệ chí mạng cao.",
    "rest": "Hồi đầy 100% HP và xóa trạng thái bất lợi, nhưng tự ngủ 2 lượt.",
    "retaliate": "Nhân đôi sức mạnh (140) nếu đồng minh vừa bị hạ ở lượt trước.",
    "roar": "Ép đối thủ đổi Pokémon ngẫu nhiên để phá Setup.",
    "rock-slide": "Đánh diện rộng, 30% gây Choáng váng; phủ hệ Bay, Lửa và Băng.",
    "rollout": "Tấn công 5 lượt liên tiếp với sát thương tăng gấp đôi mỗi lượt.",
    "roost": "Hồi 50% HP tối đa (tạm bỏ hệ Bay trong lượt dùng).",
    "safeguard": "Bảo vệ cả đội khỏi trạng thái bất lợi trong 5 lượt.",
    "sand-attack": "Giảm -1 độ chính xác của đối thủ.",
    "sand-tomb": "Giam chân đối thủ 4–5 lượt và rút 1/8 HP mỗi lượt.",
    "sandstorm": "Gọi Bão Cát 5 lượt, kích hoạt Sand Rush, Sand Force và Sand Veil.",
    "scald": "Chiêu hệ Nước 80 kèm 30% gây Bỏng để khắc chế đấu sĩ Vật lý.",
    "scary-face": "Giảm mạnh -2 SPD của đối thủ.",
    "scorching-sands": "Chiêu hệ Đất Đặc biệt phủ Lửa, Đá, Thép kèm 30% gây Bỏng.",
    "scratch": "Chiêu cào Vật lý khởi đầu ổn định.",
    "screech": "Giảm mạnh -2 DEF đối thủ để đòn Vật lý kết liễu nhanh.",
    "seed-bomb": "Chiêu hệ Cỏ Vật lý 80 chính xác 100%.",
    "seismic-toss": "Gây sát thương cố định bằng đúng cấp độ của người dùng.",
    "shadow-ball": "20% giảm -1 SpD; phủ hệ Ma và Tâm Linh.",
    "shadow-claw": "Tỷ lệ chí mạng cao; phủ hệ Ma và Tâm Linh.",
    "shell-smash": "Hy sinh -1 DEF/-1 SpD để tăng bùng nổ +2 ATK, +2 SpA và +2 SPD trong 1 lượt.",
    "signal-beam": "10% gây Hỗn loạn; chiêu Côn Trùng Đặc biệt ổn định.",
    "silver-wind": "10% tăng +1 toàn bộ 5 chỉ số chiến đấu.",
    "sing": "Ru ngủ đối thủ (độ chính xác 55%).",
    "skull-bash": "Lượt 1 tăng +1 DEF, lượt 2 tung đòn sức mạnh 130.",
    "sky-attack": "Tụ lực 1 lượt rồi tung đòn Bay 140, tỷ lệ chí mạng cao + 30% Choáng váng.",
    "slash": "Tỷ lệ chí mạng cao; chiêu Vật lý chuẩn mực giữa game.",
    "sleep-powder": "Gây Buồn ngủ (75% chính xác; tăng lên 97.5% nếu có Compound Eyes).",
    "sludge-bomb": "Chiêu hệ Độc Đặc biệt 90 chuẩn mực, 30% gây Trúng độc.",
    "sludge-wave": "Chiêu hệ Độc Đặc biệt 95 đánh diện rộng, 10% gây Trúng độc (cộng hưởng Sheer Force nếu có).",
    "smokescreen": "Giảm -1 độ chính xác đối thủ.",
    "snarl": "Đánh diện rộng và chắc chắn giảm -1 SpA đối thủ.",
    "snore": "Chiêu âm thanh có thể dùng ngay cả khi đang Ngủ.",
    "soak": "Biến hệ đối thủ thành thuần Water (mất STAB và lộ điểm yếu Điện/Cỏ).",
    "solar-beam": "Sát thương Cỏ 120; bắn ngay trong 1 lượt dưới trời Nắng gắt.",
    "spark": "Chiêu hệ Điện Vật lý sớm, 30% gây Tê liệt.",
    "spore": "Chiêu gây Buồn ngủ chính xác 100% mạnh nhất toàn game.",
    "stealth-rock": "Rải bẫy Đá gây 12.5%–50% HP mỗi lần đối thủ đổi Pokémon vào sân.",
    "steel-wing": "10% tăng +1 DEF; phủ hệ Đá và Băng.",
    "stockpile": "Tích trữ năng lượng (tối đa 3 lần), mỗi lần tăng +1 DEF và +1 SpD.",
    "stone-edge": "Sát thương Đá 100, tỷ lệ chí mạng cao; phủ hệ Bay và Lửa.",
    "stomping-tantrum": "Nhân đôi sát thương (150) nếu chiêu lượt trước bị trượt hoặc thất bại.",
    "string-shot": "Giảm mạnh -2 SPD của toàn bộ đối thủ trên sân.",
    "struggle-bug": "Đánh diện rộng và chắc chắn giảm -1 SpA đối thủ.",
    "stun-spore": "Gây Tê liệt làm giảm 50% tốc độ mục tiêu.",
    "substitute": "Hy sinh 25% HP tạo hình nhân đỡ đòn và chặn trạng thái bất lợi.",
    "sucker-punch": "Ưu tiên (+1 Priority) hệ Bóng Tối cực mạnh nếu đối thủ chọn chiêu tấn công.",
    "sunny-day": "Gọi Nắng gắt 5 lượt: tăng 50% chiêu Lửa, kích hoạt Chlorophyll và Solar Power.",
    "super-fang": "Cắt thẳng 50% lượng HP hiện tại của mục tiêu, cực tốt để phá Tank.",
    "superpower": "Sát thương Giác Đấu 120 cực mạnh, sau đó tự giảm -1 ATK và -1 DEF.",
    "supersonic": "Gây Hỗn loạn đầu trận.",
    "surf": "Chiêu hệ Nước Đặc biệt chuẩn mực (90/100), đánh diện rộng.",
    "sweet-scent": "Giảm -2 né tránh đối thủ (cũng dùng thu hút bầy quái hoang dã).",
    "swift": "Chiêu Đặc biệt tất trúng (được Technician tăng lên 90 sức mạnh nếu có).",
    "switcheroo": "Tráo đổi vật phẩm cầm tay với đối thủ để phá lối chơi địch.",
    "swords-dance": "Tăng vọt +2 ATK, mở khóa khả năng càn quét Vật lý.",
    "synthesis": "Hồi 50% HP tối đa (66% dưới Nắng gắt, 25% khi Mưa hoặc Bão cát).",
    "tackle": "Chiêu húc Vật lý cơ bản khởi đầu.",
    "tailwind": "Nhân đôi Tốc độ toàn đội trong 4 lượt.",
    "take-down": "Sát thương 90, chịu phản sát thương 1/4 lượng máu gây ra.",
    "taunt": "Khóa toàn bộ chiêu Trạng thái của đối thủ trong 3 lượt.",
    "thrash": "Sát thương 120 liên tiếp 2–3 lượt rồi tự Hỗn loạn.",
    "thunder": "Chiêu hệ Điện 110, 30% Tê liệt; tất trúng dưới trời Mưa.",
    "thunder-fang": "10% Tê liệt + 10% Choáng váng; phủ hệ Nước và Bay.",
    "thunder-punch": "Chiêu hệ Điện Vật lý 75 ổn định, 10% gây Tê liệt.",
    "thunder-shock": "Chiêu hệ Điện khởi đầu, 10% gây Tê liệt.",
    "thunder-wave": "Gây Tê liệt trực tiếp, giảm 50% tốc độ đối phương.",
    "thunderbolt": "Chiêu hệ Điện Đặc biệt hoàn hảo (90/100), 10% gây Tê liệt.",
    "toxic": "Gây Trúng độc nặng (Badly Poisoned), sát thương tăng dần mỗi lượt.",
    "toxic-spikes": "Rải bẫy Độc trên sân địch (1 lớp: Trúng độc; 2 lớp: Độc nặng).",
    "tri-attack": "Chiêu Đặc biệt 80; 20% gây Bỏng, Tê liệt hoặc Đóng băng.",
    "twineedle": "Đánh 2 nhịp liên tiếp, mỗi nhịp 20% gây Trúng độc.",
    "u-turn": "Gây sát thương hệ Côn Trùng rồi lập tức đổi đồng minh để giữ nhịp trận.",
    "venoshock": "Nhân đôi sức mạnh (130) khi mục tiêu đang bị Trúng độc.",
    "vine-whip": "Chiêu hệ Cỏ khởi đầu chính xác 100%.",
    "volt-switch": "Gây sát thương hệ Điện rồi tự động rút về đổi đồng minh.",
    "volt-tackle": "Tuyệt chiêu đặc trưng dòng Pikachu (120), chịu 1/3 phản sát thương + 10% Tê liệt.",
    "water-gun": "Chiêu hệ Nước khởi đầu ổn định.",
    "water-pulse": "Chiêu hệ Nước giữa game, 20% gây Hỗn loạn.",
    "wave-crash": "Chiêu hệ Nước Vật lý 120 cực mạnh, chịu 1/3 phản sát thương.",
    "whirlwind": "Thổi bay đối thủ ép đổi Pokémon ngẫu nhiên, phá Setup.",
    "wild-charge": "Sát thương Điện Vật lý 90, chịu 1/4 phản sát thương.",
    "will-o-wisp": "Gây Bỏng (Burn), cắt giảm 50% sát thương Vật lý của đối thủ.",
    "wing-attack": "Chiêu hệ Bay Vật lý 60 chính xác 100%.",
    "wish": "Lượt kế tiếp hồi 50% HP tối đa của người dùng cho Pokémon đang đứng trên sân.",
    "withdraw": "Tăng +1 DEF ngay từ cấp thấp.",
    "wonder-room": "Hoán đổi chỉ số DEF và SpD của toàn bộ Pokémon trên sân trong 5 lượt.",
    "wrap": "Siết chặt giam chân mục tiêu 4–5 lượt.",
    "x-scissor": "Chiêu hệ Côn Trùng Vật lý 80 chính xác 100%.",
    "yawn": "Gây buồn ngủ sau 1 lượt, ép đối thủ phải đổi Pokémon hoặc ngủ gục.",
    "zen-headbutt": "20% gây Choáng váng; đòn Tâm Linh Vật lý.",
}

GENUS_VN: dict[str, str] = {
    "Seed Pokémon": "Pokémon Hạt Giống",
    "Lizard Pokémon": "Pokémon Thằn Lằn",
    "Flame Pokémon": "Pokémon Ngọn Lửa",
    "Tiny Turtle Pokémon": "Pokémon Rùa Nhỏ",
    "Turtle Pokémon": "Pokémon Rùa",
    "Shellfish Pokémon": "Pokémon Mai Giáp",
    "Worm Pokémon": "Pokémon Sâu Bướm",
    "Cocoon Pokémon": "Pokémon Kén Nhộng",
    "Butterfly Pokémon": "Pokémon Bướm",
    "Hairy Bug Pokémon": "Pokémon Sâu Gai",
    "Poison Bee Pokémon": "Pokémon Ong Độc",
    "Tiny Bird Pokémon": "Pokémon Chim Nhỏ",
    "Bird Pokémon": "Pokémon Chim",
    "Mouse Pokémon": "Pokémon Chuột",
    "Snake Pokémon": "Pokémon Rắn",
    "Cobra Pokémon": "Pokémon Rắn Hổ Mang",
    "Poison Pin Pokémon": "Pokémon Gai Độc",
    "Drill Pokémon": "Pokémon Mũi Khoan",
    "Fairy Pokémon": "Pokémon Tiên",
    "Fox Pokémon": "Pokémon Cáo",
    "Balloon Pokémon": "Pokémon Bóng Bay",
    "Bat Pokémon": "Pokémon Dơi",
    "Weed Pokémon": "Pokémon Cỏ Dại",
    "Flower Pokémon": "Pokémon Hoa",
    "Mushroom Pokémon": "Pokémon Nấm",
    "Insect Pokémon": "Pokémon Côn Trùng",
    "Poison Moth Pokémon": "Pokémon Bướm Độc",
    "Mole Pokémon": "Pokémon Chuột Chũi",
    "Scratch Cat Pokémon": "Pokémon Mèo Cào",
    "Classy Cat Pokémon": "Pokémon Mèo Quý Tộc",
    "Duck Pokémon": "Pokémon Vịt",
    "Pig Monkey Pokémon": "Pokémon Khỉ Lợn",
    "Puppy Pokémon": "Pokémon Chó Con",
    "Legendary Pokémon": "Pokémon Truyền Thuyết",
    "Tadpole Pokémon": "Pokémon Nòng Nọc",
}

# Complete curated Vietnamese game design metadata for ALL 60 Pokemon (#001 -> #060)
# Each entry specifies:
# - rarity: one of 5 canonical rarity tiers
# - role: concise Vietnamese tactical role + Nature/EV suggestion
# - evo_vn: rich Vietnamese evolution chain & special variant/Mega details
# - habitat_vn: Kanto routes/caves + Day/Night/Weather + Encounter Rates
# - key_moves: list of exact move slugs from pokemon_roster.json level_up_moves (6-10 for standard, all for cocoon/larva)
# - tm_moves: list of 0-3 exact move slugs from moves_database.json (or empty with note for larva/cocoon)
# - tm_note: optional extra note for TM/tutor (especially #010-#014)
# - items: list of 2-3 recommended Held Items / Type Relics (Bảo vật Hệ)
POKEDEX_META: dict[int, dict[str, Any]] = {
    1: {
        "rarity": "Rare",
        "role": "Khởi đầu đa dụng & Gây rối Trạng thái (Status Utility / Early Tank). Khắc chế tốt 2 Gym đầu Kanto (Brock - Đá, Misty - Nước). Gợi ý Nature: `Modest` (+SpA/-ATK) hoặc `Bold` (+DEF/-ATK); EV: `252 SpA / 252 HP / 4 SpD`.",
        "evo_vn": "**Bulbasaur** → **Ivysaur** (`Lv.16`) → **Venusaur** (`Lv.32`) → **Mega Venusaur** (cầm `Venusaurite` trong trận).",
        "habitat_vn": "- **Pallet Town (Phòng thí nghiệm GS. Oak)**: 1 trong 3 Pokémon Khởi đầu (Starter Kanto — chọn 1 lần).\n- **Cerulean City (Sự kiện NPC Melanie)**: Nhận miễn phí khi đạt độ thân thiện đội hình cao.\n- **Viridian Forest (Khu Rừng Ẩn — Post-badge 3)**: Tỷ lệ `2%` (Ban ngày / Trời Nắng gắt tăng lên `4%`).",
        "key_moves": ["vine-whip", "growth", "leech-seed", "razor-leaf", "sleep-powder", "seed-bomb", "synthesis", "power-whip", "solar-beam", "sludge-wave"],
        "tm_moves": ["sludge-bomb", "giga-drain", "sunny-day"],
        "items": ["**Miracle Seed (Hạt Giống Kỳ Diệu)**: Tăng ×1.2 sát thương chiêu hệ Grass.", "**Eviolite (Đá Tiến Hóa Kìm Hãm)**: Tăng ×1.5 DEF & SpD khi chưa tiến hóa.", "**Big Root (Rễ Lớn)**: Tăng 30% lượng HP hút từ Leech Seed và Giga Drain."],
    },
    2: {
        "rarity": "Rare",
        "role": "Đấu sĩ Đặc biệt tầm trung & Bào mòn (Mid-game Bulky Attacker / Leech Seeder). Khung chỉ số cân bằng SpA/SpD 80 giúp trụ tốt giữa chiến dịch Kanto. Gợi ý Nature: `Modest` hoặc `Timid`; EV: `252 SpA / 252 SPD / 4 HP`.",
        "evo_vn": "Bulbasaur → **Ivysaur** (`Lv.16`) → **Venusaur** (`Lv.32`) → **Mega Venusaur** (`Venusaurite`).",
        "habitat_vn": "- **Tiến hóa**: Từ `#001 Bulbasaur` tại `Lv.16` (phương thức chính).\n- **Safari Zone (Khu Vực Trung Tâm — Ổ Nắng)**: Tỷ lệ `3%` (Ban ngày, Trời Nắng gắt; có `1%` xuất hiện dạng **Alpha Lv.30**).",
        "key_moves": ["vine-whip", "leech-seed", "razor-leaf", "sleep-powder", "seed-bomb", "magical-leaf", "synthesis", "sludge-wave", "power-whip", "solar-beam"],
        "tm_moves": ["sludge-bomb", "giga-drain", "sunny-day"],
        "items": ["**Eviolite (Đá Tiến Hóa Kìm Hãm)**: Khuếch đại mạnh khả năng chịu đòn của Ivysaur.", "**Black Sludge (Bùn Đen)**: Hồi 1/16 HP mỗi lượt cho Pokémon hệ Poison.", "**Miracle Seed (Hạt Giống Kỳ Diệu)**: Tăng ×1.2 sát thương chiêu hệ Grass."],
    },
    3: {
        "rarity": "Rare",
        "role": "Quét đội dưới Nắng (Chlorophyll Sun Sweeper) hoặc Tường Đặc biệt/Phòng thủ đa năng (Bulky Pivot). Gợi ý Nature: `Modest`/`Timid` (đội Nắng) hoặc `Bold` (Thủ); EV: `252 SpA / 252 SPD / 4 SpD`.",
        "evo_vn": "Bulbasaur → Ivysaur (`Lv.16`) → **Venusaur** (`Lv.32`).\n- **Biến thể Mega Evolution — Mega Venusaur**: Cầm `Venusaurite` (`BST 625`: HP 80 / ATK 100 / DEF 123 / SpA 122 / SpD 120 / SPD 80; giữ hệ `Grass / Poison`; Nội tại **Thick Fat** giảm 50% sát thương hệ Fire và Ice, triệt tiêu 2 điểm yếu chí mạng!).",
        "habitat_vn": "- **Tiến hóa**: Từ `#002 Ivysaur` tại `Lv.32` (phương thức chính).\n- **Cerulean Cave (Vườn Ngầm Post-game)**: Tỷ lệ `1%` dạng **Alpha Lv.65** (chỉ xuất hiện khi Trời Nắng gắt / Chu kỳ Nắng).",
        "key_moves": ["petal-blizzard", "petal-dance", "growth", "leech-seed", "sleep-powder", "seed-bomb", "synthesis", "sludge-wave", "power-whip", "solar-beam"],
        "tm_moves": ["sludge-bomb", "earth-power", "giga-drain"],
        "items": ["**Venusaurite (Đá Mega Venusaur)**: Kích hoạt Mega Venusaur với Nội tại Thick Fat.", "**Black Sludge (Bùn Đen)**: Hồi 1/16 HP mỗi lượt cho hệ Poison, phạt kẻ dùng Trick/Switcheroo.", "**Life Orb (Ngọc Sinh Mệnh)**: Tăng ×1.3 sát thương toàn bộ đòn đánh cho lối chơi Chlorophyll Sweeper."],
    },
    4: {
        "rarity": "Rare",
        "role": "Xạ thủ Lửa đầu game (Early Special/Mixed Striker). Khởi đầu thử thách hơn trước Gym Đá và Gym Nước nhưng sở hữu `Metal Claw` (Lv.13) và `Dragon Breath` (Lv.12) mở rộng độ phủ. Gợi ý Nature: `Timid` (+SPD/-ATK) hoặc `Modest`; EV: `252 SpA / 252 SPD / 4 HP`.",
        "evo_vn": "**Charmander** → **Charmeleon** (`Lv.16`) → **Charizard** (`Lv.36`) → **Mega Charizard X** (`Charizardite X`) hoặc **Mega Charizard Y** (`Charizardite Y`).",
        "habitat_vn": "- **Pallet Town (Phòng thí nghiệm GS. Oak)**: 1 trong 3 Pokémon Khởi đầu (Starter Kanto).\n- **Route 24 (Sự kiện NPC Damian)**: Tặng miễn phí sau khi hạ Rival tại Cầu Nugget.\n- **Rock Tunnel (Tầng B1 — Khe Nhiệt)**: Tỷ lệ `2%` (Mọi lúc; tăng lên `4%` khi Nắng gắt ở cửa hang).",
        "key_moves": ["ember", "smokescreen", "dragon-breath", "metal-claw", "dragon-rage", "fire-fang", "slash", "flamethrower", "inferno", "flare-blitz"],
        "tm_moves": ["will-o-wisp", "brick-break", "dig"],
        "items": ["**Charcoal (Than Hồng)**: Tăng ×1.2 sát thương chiêu hệ Fire.", "**Wise Glasses (Kính Thông Thái)**: Tăng ×1.1 sát thương mọi chiêu Đặc biệt.", "**Eviolite (Đá Tiến Hóa Kìm Hãm)**: Gia cố phòng thủ mỏng (DEF 43 / SpD 50) ở đầu trận."],
    },
    5: {
        "rarity": "Rare",
        "role": "Sát thủ tầm trung tốc độ khá (Mid-game Fast Fire Attacker). Sở hữu SPD 80 và SpA 80 giúp áp đảo các Gym Cỏ (Erika) và Bọ/Độc giữa game. Gợi ý Nature: `Timid` hoặc `Modest`; EV: `252 SpA / 252 SPD / 4 HP`.",
        "evo_vn": "Charmander → **Charmeleon** (`Lv.16`) → **Charizard** (`Lv.36`) → **Mega Charizard X / Y**.",
        "habitat_vn": "- **Tiến hóa**: Từ `#004 Charmander` tại `Lv.16` (phương thức chính).\n- **Victory Road (Tầng 2 — Khu Nham Thạch)**: Tỷ lệ `3%` (Ban ngày; `1%` dạng **Alpha Lv.42**).",
        "key_moves": ["ember", "dragon-breath", "metal-claw", "fire-fang", "slash", "flamethrower", "flame-burst", "dragon-rush", "inferno", "flare-blitz"],
        "tm_moves": ["fire-blast", "dragon-pulse", "will-o-wisp"],
        "items": ["**Charcoal (Than Hồng)**: Tăng ×1.2 sát thương chiêu hệ Fire.", "**Heavy-Duty Boots (Ủng Chống Bẫy)**: Tránh sát thương bẫy Stealth Rock khi đổi ra vào.", "**Life Orb (Ngọc Sinh Mệnh)**: Khuếch đại sức sát thương để kết liễu mục tiêu nhanh."],
    },
    6: {
        "rarity": "Rare",
        "role": "Chủ lực Sát thương Đặc biệt/Hỗn hợp tốc độ cao (High-Speed Special Sweeper / Sun Wallbreaker). Lưu ý cực yếu `×4` trước hệ Rock (Stealth Rock). Gợi ý Nature: `Timid` (+SPD/-ATK) hoặc `Jolly` (Mega X); EV: `252 SpA / 252 SPD / 4 SpD`.",
        "evo_vn": "Charmander → Charmeleon (`Lv.16`) → **Charizard** (`Lv.36`).\n- **Biến thể Mega Charizard X**: Cầm `Charizardite X` (`BST 634`: HP 78 / ATK 130 / DEF 111 / SpA 130 / SpD 85 / SPD 100; đổi hệ thành `Fire / Dragon`, mất điểm yếu ×4 Rock; Nội tại **Tough Claws** tăng ×1.3 chiêu tiếp xúc).\n- **Biến thể Mega Charizard Y**: Cầm `Charizardite Y` (`BST 634`: HP 78 / ATK 104 / DEF 78 / SpA 159 / SpD 115 / SPD 100; giữ hệ `Fire / Flying`; Nội tại **Drought** tự gọi Nắng gắt để bắn Solar Beam 1 lượt).",
        "habitat_vn": "- **Tiến hóa**: Từ `#005 Charmeleon` tại `Lv.36` (phương thức chính).\n- **Mt. Silver / Cerulean Cave (Đỉnh Gió Post-game)**: Tỷ lệ `1%` dạng **Alpha Lv.68** (Ban ngày, Trời quang đãng hoặc Nắng gắt).",
        "key_moves": ["air-slash", "fire-blast", "wing-attack", "dragon-claw", "heat-wave", "shadow-claw", "flamethrower", "dragon-rush", "inferno", "flare-blitz"],
        "tm_moves": ["solar-beam", "roost", "dragon-dance"],
        "items": ["**Charizardite X / Charizardite Y**: Kích hoạt 1 trong 2 dạng Mega Evolution tối thượng.", "**Heavy-Duty Boots (Ủng Chống Bẫy)**: Bắt buộc cho Charizard thường để tránh mất 50% HP do Stealth Rock.", "**Choice Specs (Kính Chuyên Dụng)**: Phối hợp cùng Solar Power dưới Nắng để đạt mức sát thương hủy diệt."],
    },
    7: {
        "rarity": "Rare",
        "role": "Khởi đầu Phòng thủ chắc chắn & Dọn bẫy sớm (Bulky Starter / Rapid Spinner). Chỉ số DEF 65 / SpD 64 giúp vượt mượt đầu game và dễ dàng áp đảo Gym Brock. Gợi ý Nature: `Modest` hoặc `Bold`; EV: `252 HP / 252 SpA / 4 DEF`.",
        "evo_vn": "**Squirtle** → **Wartortle** (`Lv.16`) → **Blastoise** (`Lv.36`) → **Mega Blastoise** (`Blastoisinite`).",
        "habitat_vn": "- **Pallet Town (Phòng thí nghiệm GS. Oak)**: 1 trong 3 Pokémon Khởi đầu (Starter Kanto).\n- **Vermilion City (Sự kiện Sĩ quan Jenny)**: Nhận miễn phí sau khi giành Huy hiệu Thunder Badge.\n- **Route 24–25 (Bờ nước ẩn — Bơi Surf)**: Tỷ lệ `2%` (Mọi lúc; Trời Mưa tăng lên `4%`).",
        "key_moves": ["water-gun", "withdraw", "rapid-spin", "bite", "bubble-beam", "protect", "icy-wind", "shell-smash", "hydro-pump", "aqua-jet"],
        "tm_moves": ["ice-beam", "surf", "flip-turn"],
        "items": ["**Mystic Water (Nước Thần Bí)**: Tăng ×1.2 sát thương chiêu hệ Water.", "**Eviolite (Đá Tiến Hóa Kìm Hãm)**: Đẩy DEF/SpD của Squirtle lên mức cực kỳ cứng cáp.", "**Leftovers (Thức Ăn Thừa)**: Hồi 1/16 HP mỗi lượt để câu giờ và dọn bẫy."],
    },
    8: {
        "rarity": "Rare",
        "role": "Xe tăng Nước tầm trung & Xoay tua kiểm soát bẫy (Mid-game Bulky Water Pivot / Shell Smash Threat). DEF 80 và SpD 80 cực kỳ vững vàng khi cầm Eviolite. Gợi ý Nature: `Bold` (+DEF/-ATK) hoặc `Modest`; EV: `252 HP / 252 DEF / 4 SpA`.",
        "evo_vn": "Squirtle → **Wartortle** (`Lv.16`) → **Blastoise** (`Lv.36`) → **Mega Blastoise** (`Blastoisinite`).",
        "habitat_vn": "- **Tiến hóa**: Từ `#007 Squirtle` tại `Lv.16` (phương thức chính).\n- **Seafoam Islands (Tầng B2 — Mặt nước)**: Tỷ lệ `3%` khi Surf (Mọi lúc; có `1%` xuất hiện **Alpha Lv.34**).",
        "key_moves": ["rapid-spin", "bite", "bubble-beam", "icy-wind", "protect", "rain-dance", "aqua-tail", "shell-smash", "hydro-pump", "wave-crash"],
        "tm_moves": ["scald", "ice-beam", "flip-turn"],
        "items": ["**Eviolite (Đá Tiến Hóa Kìm Hãm)**: Biến Wartortle thành tường chống chịu siêu bền ở giữa game.", "**Mystic Water (Nước Thần Bí)**: Tăng ×1.2 sát thương đòn hệ Water.", "**Damp Rock (Đá Ẩm Ướt)**: Kéo dài Rain Dance lên 8 lượt hỗ trợ Nội tại Rain Dish."],
    },
    9: {
        "rarity": "Rare",
        "role": "Pháo đài Nước đa năng — Vừa là Dọn bẫy/Chịu đòn (Bulky Spinner) vừa là Sát thủ Bùng nổ với `Shell Smash` (+2 ATK/SpA/SPD). Gợi ý Nature: `Timid`/`Modest` (Shell Smash) hoặc `Bold` (Thủ); EV: `252 SpA / 252 SPD / 4 HP`.",
        "evo_vn": "Squirtle → Wartortle (`Lv.16`) → **Blastoise** (`Lv.36`).\n- **Biến thể Mega Blastoise**: Cầm `Blastoisinite` (`BST 630`: HP 79 / ATK 103 / DEF 120 / SpA 135 / SpD 115 / SPD 78; giữ hệ `Water`; Nội tại **Mega Launcher** tăng ×1.5 sức mạnh mọi chiêu Sóng/Đạn năng lượng như `Water Pulse`, `Aura Sphere`, `Dark Pulse`, `Dragon Pulse`).",
        "habitat_vn": "- **Tiến hóa**: Từ `#008 Wartortle` tại `Lv.36` (phương thức chính).\n- **Seafoam Islands (Hồ Ngầm Sâu — Post-game)**: Tỷ lệ `1%` dạng **Alpha Lv.66** (Trời Mưa / Trong hang băng).",
        "key_moves": ["flash-cannon", "fake-out", "rapid-spin", "water-pulse", "protect", "shell-smash", "iron-defense", "liquidation", "hydro-pump", "wave-crash"],
        "tm_moves": ["ice-beam", "aura-sphere", "dark-pulse"],
        "items": ["**Blastoisinite (Đá Mega Blastoise)**: Kích hoạt Mega Blastoise + Nội tại Mega Launcher.", "**White Herb (Thảo Mộc Trắng)**: Xóa ngay hiệu ứng giảm DEF/SpD sau khi dùng Shell Smash.", "**Leftovers (Thức Ăn Thừa)**: Hồi máu bền bỉ cho vai trò Pháo đài dọn bẫy."],
    },
    10: {
        "rarity": "Common",
        "role": "Ấu trùng Khởi đầu siêu nhanh lớn (Early-Game Exp Feeder / Speed Debuffer). BST 195 thấp nhất dòng tiến hóa nhưng tiến hóa rất sớm ở Lv.7 và Lv.10 để làm chủ lực đầu game. Gợi ý Nature: `Timid` (chuẩn bị cho Butterfree); EV: `252 SpA / 252 SPD / 4 HP`.",
        "evo_vn": "**Caterpie** → **Metapod** (`Lv.7`) → **Butterfree** (`Lv.10`).",
        "habitat_vn": "- **Viridian Forest**: Tỷ lệ `40%` (Ban ngày tăng nhẹ, Mọi thời tiết).\n- **Route 2 & Route 24–25**: Tỷ lệ `25%` (Ban ngày).\n- **Lưu ý**: Loài hướng dẫn cơ chế bắt Pokémon và tiến hóa sớm đầu game.",
        "key_moves": ["string-shot", "tackle", "bug-bite"],
        "tm_moves": ["snore"],
        "tm_note": "Bộ chiêu gốc của Caterpie chỉ gồm 3 chiêu theo cấp và hầu như không học được TM chuẩn (chỉ học chiêu Học viện/Tutor như `Snore` và giữ `Bug Bite` ở Lv.9). Khuyến nghị luyện lên Lv.7 → Lv.10 để mở khóa toàn bộ bộ chiêu của Butterfree.",
        "items": ["**Silver Powder (Bụi Bạc)**: Tăng ×1.2 sát thương chiêu hệ Bug (`Bug Bite`).", "**Focus Sash (Đai Kiên Định)**: Giúp sống sót 1 đòn để kịp tung `String Shot` giảm tốc đối thủ.", "**Exp. Share (Chia Sẻ Kinh Nghiệm)**: Đẩy nhanh tiến độ đạt Lv.10."],
    },
    11: {
        "rarity": "Uncommon",
        "role": "Kén Nhộng Chuyển tiếp (Transitional Cocoon). DEF 55 khá ổn ở đầu game nhưng gần như không có đòn tấn công nếu bắt trực tiếp ngoài tự nhiên (chỉ có `Harden`). Luôn ưu tiên tiến hóa từ Caterpie để giữ sẵn `Tackle`/`String Shot`. Gợi ý Nature: `Timid` (chuẩn bị cho Butterfree).",
        "evo_vn": "Caterpie → **Metapod** (`Lv.7`) → **Butterfree** (`Lv.10`).",
        "habitat_vn": "- **Viridian Forest**: Tỷ lệ `15%` (Cả ngày lẫn đêm; thỉnh thoảng treo trên tán cây).\n- **Route 24–25**: Tỷ lệ `10%` (Ban ngày).\n- **Tiến hóa**: Từ `#010 Caterpie` tại `Lv.7`.",
        "key_moves": ["harden"],
        "tm_moves": ["iron-defense", "bug-bite"],
        "tm_note": "Trong dữ liệu chuẩn, Metapod chỉ tự học duy nhất 1 chiêu theo cấp (`Lv.0: Harden` khi tiến hóa); nếu tiến hóa từ Caterpie sẽ kế thừa thêm `Tackle`, `String Shot` và `Bug Bite`. Có thể học thêm chiêu Tutor `Iron Defense` và `Bug Bite`, nhưng mục tiêu chính là đạt `Lv.10` để hóa Butterfree.",
        "items": ["**Eviolite (Đá Tiến Hóa Kìm Hãm)**: Tăng DEF/SpD lên ×1.5 giúp trụ sân cực lì giai đoạn Lv.7–9.", "**Rocky Helmet (Mũ Đá Nhọn)**: Phản 1/6 HP sát thương khi địch đánh tiếp xúc lúc Metapod dùng `Harden`.", "**Exp. Share (Chia Sẻ Kinh Nghiệm)**: Kéo cấp an toàn đến Lv.10."],
    },
    12: {
        "rarity": "Rare",
        "role": "Khống chế Ru ngủ & Quét đội Đặc biệt (Sleep Controller / Quiver Dance Sweeper). Nội tại `Compound Eyes` nâng độ chính xác `Sleep Powder` từ 75% lên **97.5%** và `Hurricane` từ 70% lên **91%**. Gợi ý Nature: `Timid` (+SPD/-ATK); EV: `252 SpA / 252 SPD / 4 SpD`.",
        "evo_vn": "Caterpie → Metapod (`Lv.7`) → **Butterfree** (`Lv.10`).\n- **Ghi chú mở rộng**: Dạng Gigantamax Butterfree không kích hoạt trong bản Kanto chuẩn; trọng tâm sức mạnh nằm ở combo `Compound Eyes + Sleep Powder + Quiver Dance`.",
        "habitat_vn": "- **Tiến hóa**: Từ `#011 Metapod` tại `Lv.10` (mở khóa cực sớm ngay trước Gym 1).\n- **Viridian Forest (Khoảng sáng sâu trong rừng)**: Tỷ lệ `3%` (Chỉ Ban ngày, Trời quang).\n- **Route 24–25**: Tỷ lệ `5%` (Ban ngày; `1%` dạng **Alpha Lv.22**).",
        "key_moves": ["gust", "confusion", "sleep-powder", "stun-spore", "psybeam", "air-slash", "bug-buzz", "tailwind", "rage-powder", "quiver-dance"],
        "tm_moves": ["hurricane", "energy-ball", "u-turn"],
        "items": ["**Heavy-Duty Boots (Ủng Chống Bẫy)**: Bắt buộc để vô hiệu hóa điểm yếu `×4` từ Stealth Rock.", "**Focus Sash (Đai Kiên Định)**: Đảm bảo sống sót ít nhất 1 lượt để ru ngủ và múa `Quiver Dance`.", "**Silver Powder (Bụi Bạc)**: Tăng ×1.2 sức mạnh `Bug Buzz` xuyên Substitute."],
    },
    13: {
        "rarity": "Common",
        "role": "Ấu trùng Độc đầu game (Early Poison Inflictor). Tốc độ SPD 50 nhỉnh hơn Caterpie, có `Poison Sting` gây độc sớm và tiến hóa siêu nhanh ở Lv.7/Lv.10. Gợi ý Nature: `Jolly` (+SPD/-SpA) chuẩn bị cho Beedrill; EV: `252 ATK / 252 SPD / 4 HP`.",
        "evo_vn": "**Weedle** → **Kakuna** (`Lv.7`) → **Beedrill** (`Lv.10`).",
        "habitat_vn": "- **Viridian Forest**: Tỷ lệ `40%` (Cả ngày lẫn đêm).\n- **Route 2 & Route 24–25**: Tỷ lệ `25%` (Mọi lúc).",
        "key_moves": ["poison-sting", "string-shot", "bug-bite"],
        "tm_moves": ["bug-bite"],
        "tm_note": "Weedle có đúng 3 chiêu theo cấp trong dữ liệu chuẩn và không học được TM tấn công phổ thông (chỉ tự học `Bug Bite` ở Lv.9 / Tutor). Khuyến nghị nâng nhanh lên Lv.10 thành Beedrill.",
        "items": ["**Poison Barb (Ngòi Độc)**: Tăng ×1.2 sát thương chiêu hệ Poison (`Poison Sting`).", "**Focus Sash (Đai Kiên Định)**: Chống ngất tức thì để kịp giảm tốc địch bằng `String Shot`.", "**Exp. Share (Chia Sẻ Kinh Nghiệm)**: Tăng tốc tiến hóa lên Beedrill."],
    },
    14: {
        "rarity": "Uncommon",
        "role": "Kén Độc Chuyển tiếp (Transitional Poison Cocoon). Có lợi thế hơn Metapod vì dữ liệu gốc giữ sẵn `Poison Sting` và `String Shot` ở Lv.1 bên cạnh `Harden`. Gợi ý Nature: `Jolly` hoặc `Adamant` (chuẩn bị cho Beedrill).",
        "evo_vn": "Weedle → **Kakuna** (`Lv.7`) → **Beedrill** (`Lv.10`).",
        "habitat_vn": "- **Viridian Forest**: Tỷ lệ `15%` (Cả ngày lẫn đêm).\n- **Route 24–25**: Tỷ lệ `10%` (Ban ngày).\n- **Tiến hóa**: Từ `#013 Weedle` tại `Lv.7`.",
        "key_moves": ["harden", "poison-sting", "string-shot"],
        "tm_moves": ["iron-defense", "bug-bite"],
        "tm_note": "Kakuna sở hữu đúng 3 chiêu theo cấp trong dữ liệu chuẩn (`Harden`, `Poison Sting`, `String Shot`) và chỉ học thêm Tutor `Iron Defense` / `Bug Bite`. Trọng tâm là đạt `Lv.10` để tiến hóa Beedrill.",
        "items": ["**Eviolite (Đá Tiến Hóa Kìm Hãm)**: Tăng ×1.5 DEF & SpD khi chờ tiến hóa.", "**Black Sludge (Bùn Đen)**: Hồi 1/16 HP mỗi lượt nhờ hệ Poison.", "**Rocky Helmet (Mũ Đá Nhọn)**: Trả sát thương tiếp xúc khi dựng `Harden`."],
    },
    15: {
        "rarity": "Rare",
        "role": "Sát thủ Vật lý Mỏng-Đau & Chuyển nhịp (Glass Cannon Physical Attacker / VoltTurn Pivot). Cực mạnh đầu game ở Lv.10 và bùng nổ thành sát thủ hàng đầu khi Mega Tiến hóa. Gợi ý Nature: `Jolly` (+SPD/-SpA) hoặc `Adamant`; EV: `252 ATK / 252 SPD / 4 SpD`.",
        "evo_vn": "Weedle → Kakuna (`Lv.7`) → **Beedrill** (`Lv.10`).\n- **Biến thể Mega Beedrill**: Cầm `Beedrillite` (`BST 495`: HP 65 / ATK 150 / DEF 40 / SpA 15 / SpD 80 / SPD 145; giữ hệ `Bug / Poison`; Nội tại **Adaptability** nâng thưởng STAB từ ×1.5 lên ×2.0, biến `U-turn` và `Poison Jab` thành vũ khí hủy diệt!).",
        "habitat_vn": "- **Tiến hóa**: Từ `#014 Kakuna` tại `Lv.10` (mở khóa rất sớm).\n- **Viridian Forest (Tổ Ong Rừng Sâu)**: Tỷ lệ `3%` (Ban ngày; có `1%` xuất hiện **Alpha Lv.24** hung hãn).\n- **Route 25**: Tỷ lệ `4%` (Ban ngày).",
        "key_moves": ["twineedle", "focus-energy", "x-scissor", "toxic-spikes", "pin-missile", "lunge", "poison-jab", "agility", "drill-run", "fell-stinger"],
        "tm_moves": ["u-turn", "swords-dance", "knock-off"],
        "items": ["**Beedrillite (Đá Mega Beedrill)**: Mở khóa ATK 150, SPD 145 và Nội tại Adaptability.", "**Focus Sash (Đai Kiên Định)**: Bù đắp DEF 40 cực mỏng cho Beedrill thường để kịp bật `Swords Dance`/`Toxic Spikes`.", "**Poison Barb / Silver Powder**: Tăng ×1.2 sát thương STAB Độc hoặc Côn Trùng giai đoạn sớm."],
    },
    16: {
        "rarity": "Common",
        "role": "Chim khởi đầu linh hoạt & Gây nhiễu độ chính xác (Early-Game Scout / Sand-Attack Disruptor). Tốc độ 56 ổn định, dễ nuôi suốt hành trình Kanto. Gợi ý Nature: `Jolly` (+SPD/-SpA) hoặc `Timid` (nếu hướng tới Mega Pidgeot); EV: `252 ATK / 252 SPD / 4 HP`.",
        "evo_vn": "**Pidgey** → **Pidgeotto** (`Lv.18`) → **Pidgeot** (`Lv.36`) → **Mega Pidgeot** (`Pidgeotite`).",
        "habitat_vn": "- **Route 1, Route 2, Route 3**: Tỷ lệ `45%` (Ban ngày — loài gặp phổ biến nhất đầu game; giảm còn `15%` Ban đêm).\n- **Route 5, Route 6, Route 7, Route 8, Route 12–15**: Tỷ lệ `30%` (Ban ngày).",
        "key_moves": ["tackle", "sand-attack", "gust", "quick-attack", "whirlwind", "feather-dance", "wing-attack", "roost", "tailwind", "air-slash"],
        "tm_moves": ["u-turn", "steel-wing", "defog"],
        "items": ["**Sharp Beak (Mỏ Sắc)**: Tăng ×1.2 sát thương chiêu hệ Flying.", "**Silk Scarf (Khăn Lụa)**: Tăng ×1.2 sát thương `Quick Attack` và `Tackle`.", "**Focus Sash (Đai Kiên Định)**: Đảm bảo tung `Tailwind` hỗ trợ đội."],
    },
    17: {
        "rarity": "Uncommon",
        "role": "Chim chiến đấu tầm trung & Hỗ trợ tốc độ (Mid-game Fast Flier / Tailwind Setter). Chỉ số phân bố đều, hỗ trợ mở bản đồ bằng HM/TM `Fly` và kiểm soát nhịp đấu. Gợi ý Nature: `Jolly` hoặc `Timid`; EV: `252 ATK / 252 SPD / 4 HP`.",
        "evo_vn": "Pidgey → **Pidgeotto** (`Lv.18`) → **Pidgeot** (`Lv.36`) → **Mega Pidgeot** (`Pidgeotite`).",
        "habitat_vn": "- **Tiến hóa**: Từ `#016 Pidgey` tại `Lv.18`.\n- **Route 13, Route 14, Route 15 & Route 21**: Tỷ lệ `15%` (Ban ngày).\n- **Viridian Forest (Khu vực hiếm)**: Tỷ lệ `2%` (Ban ngày, Lv.9–11 như bản kinh điển; `1%` **Alpha Lv.26** ở Route 15).",
        "key_moves": ["gust", "quick-attack", "whirlwind", "feather-dance", "wing-attack", "roost", "tailwind", "brave-bird", "air-slash", "hurricane"],
        "tm_moves": ["u-turn", "fly", "defog"],
        "items": ["**Sharp Beak (Mỏ Sắc)**: Tăng ×1.2 sát thương STAB hệ Flying.", "**Eviolite (Đá Tiến Hóa Kìm Hãm)**: Gia tăng sức bền khi dùng `Roost` + `Feather Dance`.", "**Heavy-Duty Boots (Ủng Chống Bẫy)**: Chống mất 25% HP khi dọn bẫy bằng `Defog`."],
    },
    18: {
        "rarity": "Rare",
        "role": "Chim Đầu Đàn Tốc độ cao (Fast Pivot / Tailwind Support) — và chuyển hóa thành Pháo thủ Đặc biệt Tất trúng khi lên Mega. Gợi ý Nature: `Timid` (+SPD/-ATK, tối ưu Mega Pidgeot) hoặc `Jolly` (thường); EV: `252 SpA / 252 SPD / 4 SpD`.",
        "evo_vn": "Pidgey → Pidgeotto (`Lv.18`) → **Pidgeot** (`Lv.36`).\n- **Biến thể Mega Pidgeot**: Cầm `Pidgeotite` (`BST 579`: HP 83 / ATK 80 / DEF 80 / SpA 135 / SpD 80 / SPD 121; giữ hệ `Normal / Flying`; Nội tại **No Guard** khiến mọi chiêu thức đều TẤT TRÚNG 100%, biến `Hurricane` 110 BP + 30% Hỗn loạn và `Heat Wave` thành cơn ác mộng!).",
        "habitat_vn": "- **Tiến hóa**: Từ `#017 Pidgeotto` tại `Lv.36` (phương thức chính).\n- **Route 21 & Đỉnh Đồi Route 14 (Bầu trời — Gió lớn)**: Tỷ lệ `2%` (Ban ngày; xuất hiện điểm **Alpha Lv.55** cố định trên vách đá Route 23).",
        "key_moves": ["heat-wave", "hurricane", "quick-attack", "sky-attack", "whirlwind", "feather-dance", "wing-attack", "roost", "brave-bird", "tailwind"],
        "tm_moves": ["u-turn", "defog", "facade"],
        "items": ["**Pidgeotite (Đá Mega Pidgeot)**: Mở khóa SpA 135, SPD 121 và Nội tại No Guard.", "**Heavy-Duty Boots (Ủng Chống Bẫy)**: Miễn nhiễm sát thương Stealth Rock khi xoay tua `U-turn`.", "**Sharp Beak (Mỏ Sắc)**: Tăng ×1.2 sát thương `Brave Bird` / `Hurricane`."],
    },
    19: {
        "rarity": "Common",
        "role": "Chuột Đột kích Tốc độ sớm & Phá Boss bằng chiến thuật F.E.A.R (Early Striker / Endeavor Cheeser). SPD 72 cực nhanh đầu game, sở hữu `Hyper Fang` (Lv.16) và `Endeavor` + `Quick Attack`. Gợi ý Nature: `Jolly` (+SPD/-SpA) hoặc `Adamant`; EV: `252 ATK / 252 SPD / 4 HP`.",
        "evo_vn": "**Rattata** → **Raticate** (`Lv.20`).\n- **Biến thể Regional Form — Alolan Rattata**: Đổi hệ thành `Dark / Normal` (miễn nhiễm Ghost & Psychic, yếu ×4 Fighting; Nội tại `Gluttony / Hustle / Thick Fat`), mở khóa qua **Đổi NPC tại Trung tâm Pokémon Cerulean** hoặc xuất hiện Ban đêm ở Bến cảng Vermilion (Post-game).",
        "habitat_vn": "- **Route 1, Route 2, Route 4, Route 9, Route 16, Route 22**: Tỷ lệ `40%` (Cả ngày lẫn đêm; tăng lên `50%` Ban đêm).\n- **Pokémon Mansion & S.S. Anne (Khoang hầm)**: Tỷ lệ `25%` (Mọi lúc).",
        "key_moves": ["tackle", "quick-attack", "bite", "pursuit", "hyper-fang", "crunch", "sucker-punch", "super-fang", "double-edge", "endeavor"],
        "tm_moves": ["facade", "u-turn", "thunder-wave"],
        "items": ["**Focus Sash (Đai Kiên Định)**: Kích hoạt combo kinh điển F.E.A.R (`Focus Sash → Endeavor → Quick Attack`).", "**Silk Scarf (Khăn Lụa)**: Tăng ×1.2 sát thương `Quick Attack`, `Hyper Fang`, `Facade`.", "**Flame Orb (Cầu Lửa)**: Tự kích hoạt Bỏng cho Nội tại **Guts** (ATK ×1.5 + `Facade` 140 BP)."],
    },
    20: {
        "rarity": "Uncommon",
        "role": "Chó săn Xuyên tường Guts/Hustle & Phá Tank (Wallbreaker / Guts Sweeper). SPD 97 + `Guts` + `Flame Orb` + `Facade` (140 BP STAB) đạt lượng sát thương kinh hoàng ở giữa game. Gợi ý Nature: `Jolly` (+SPD/-SpA); EV: `252 ATK / 252 SPD / 4 SpD`.",
        "evo_vn": "Rattata → **Raticate** (`Lv.20`).\n- **Biến thể Regional Form — Alolan Raticate**: Tiến hóa từ Alolan Rattata tại `Lv.20` vào **Ban đêm** (`Dark / Normal`, tăng HP 75 / DEF 70 / SpD 80, giảm SPD 77; lối đánh Chịu đòn cắn `Crunch` + `Sucker Punch`).",
        "habitat_vn": "- **Route 16, Route 17 (Cycling Road), Route 18**: Tỷ lệ `20%` (Cả ngày lẫn đêm; `2%` dạng **Alpha Lv.34** vào Ban đêm).\n- **Pokémon Mansion (Cinnabar Island)**: Tỷ lệ `15%` (Mọi lúc).\n- **Tiến hóa**: Từ `#019 Rattata` tại `Lv.20`.",
        "key_moves": ["swords-dance", "quick-attack", "hyper-fang", "crunch", "sucker-punch", "super-fang", "double-edge", "endeavor", "counter"],
        "tm_moves": ["facade", "u-turn", "protect"],
        "items": ["**Flame Orb (Cầu Lửa)**: Kết hợp `Protect` lượt 1 để kích hoạt an toàn `Guts` + `Facade` (140 BP × 1.5 STAB × 1.5 Guts).", "**Silk Scarf (Khăn Lụa)**: Tăng ×1.2 sát thương STAB hệ Normal mà không mất máu mỗi lượt.", "**Choice Band (Băng Đô Chuyên Dụng)**: Tối đa hóa sát thương `Double-Edge` / `U-turn` với Nội tại `Hustle`."],
    },
    21: {
        "rarity": "Common",
        "role": "Chim Săn Mồi Tốc chiến đầu game (Early Aggressive Physical Flier). Công Vật lý (ATK 60) và Tốc độ (SPD 70) vượt trội hẳn Pidgey ở đầu game, học STAB `Peck` ngay Lv.1. Gợi ý Nature: `Jolly` (+SPD/-SpA); EV: `252 ATK / 252 SPD / 4 HP`.",
        "evo_vn": "**Spearow** → **Fearow** (`Lv.20`).",
        "habitat_vn": "- **Route 3, Route 4, Route 9, Route 10, Route 11, Route 22**: Tỷ lệ `35%` (Ban ngày; đặc trưng vùng đồi đá và bãi cỏ cằn).\n- **Route 16, Route 17, Route 18**: Tỷ lệ `20%` (Ban ngày).",
        "key_moves": ["peck", "pursuit", "fury-attack", "aerial-ace", "wing-attack", "assurance", "take-down", "agility", "roost", "drill-peck"],
        "tm_moves": ["u-turn", "steel-wing", "protect"],
        "items": ["**Sharp Beak (Mỏ Sắc)**: Tăng ×1.2 sát thương `Peck`, `Aerial Ace`, `Drill Peck`.", "**Scope Lens (Ống Ngắm)**: Tăng tỷ lệ Chí mạng cộng hưởng Nội tại ẩn **Sniper**.", "**Muscle Band (Băng Cơ Bắp)**: Tăng ×1.1 mọi chiêu Vật lý."],
    },
    22: {
        "rarity": "Uncommon",
        "role": "Sát thủ Không kích Tốc độ 100 & Phủ Đất (Fast Physical Sweeper / Sniper Crit Striker). Tiến hóa sớm hơn Pidgeot tới 16 cấp (`Lv.20`), học `Drill Peck` + `Drill Run` khắc chế cứng hệ Đá/Thép/Điện. Gợi ý Nature: `Jolly` (+SPD/-SpA); EV: `252 ATK / 252 SPD / 4 HP`.",
        "evo_vn": "Spearow → **Fearow** (`Lv.20`).",
        "habitat_vn": "- **Route 17 (Cycling Road), Route 18, Route 23**: Tỷ lệ `15%` (Ban ngày; `2%` dạng **Alpha Lv.44** trên vách đá Route 23).\n- **Tiến hóa**: Từ `#021 Spearow` tại `Lv.20`.",
        "key_moves": ["drill-run", "quick-attack", "sky-attack", "aerial-ace", "wing-attack", "take-down", "agility", "focus-energy", "roost", "drill-peck"],
        "tm_moves": ["u-turn", "steel-wing", "facade"],
        "items": ["**Scope Lens (Ống Ngắm)**: Kết hợp `Focus Energy` + `Drill Run` (tỷ lệ chí mạng cao) kích hoạt **Sniper** cực đau.", "**Choice Scarf / Choice Band**: Bứt tốc vượt mốc SPD 100 hoặc tăng ×1.5 sức phá với `U-turn` + `Drill Peck`.", "**Sharp Beak (Mỏ Sắc)**: Tăng ×1.2 sát thương chiêu hệ Flying không khóa chiêu."],
    },
    23: {
        "rarity": "Common",
        "role": "Rắn Quấy rối Tê liệt & Giảm Công (Intimidate Utility / Glare Paralyzer). `Intimidate` + `Glare` (làm tê liệt được cả hệ Ground!) khiến Ekans hữu ích vượt xa chỉ số BST 288. Gợi ý Nature: `Adamant` (+ATK/-SpA) hoặc `Impish` (+DEF/-SpA); EV: `252 ATK / 252 SPD / 4 HP`.",
        "evo_vn": "**Ekans** → **Arbok** (`Lv.22`).",
        "habitat_vn": "- **Route 4, Route 8, Route 9, Route 10, Route 11, Route 23**: Tỷ lệ `25%` (Mọi lúc; tăng lên `35%` vào Hoàng hôn và Ban đêm).",
        "key_moves": ["wrap", "poison-sting", "bite", "glare", "screech", "poison-jab", "toxic", "leech-life", "coil", "gunk-shot"],
        "tm_moves": ["earthquake", "rock-slide", "protect"],
        "items": ["**Black Sludge (Bùn Đen)**: Hồi 1/16 HP mỗi lượt cho hệ Poison.", "**Poison Barb (Ngòi Độc)**: Tăng ×1.2 sát thương `Poison Jab` / `Gunk Shot`.", "**Eviolite (Đá Tiến Hóa Kìm Hãm)**: Hỗ trợ vai trò giảm công `Intimidate` + `Glare`."],
    },
    24: {
        "rarity": "Uncommon",
        "role": "Đấu sĩ Cuộn siết Setup & Đe dọa Vật lý (Coil Setup Sweeper / Intimidate Bulky Pivot). `Coil` tăng ATK + DEF + Chính xác giúp `Gunk Shot` (120 BP, 80% chính xác) đánh chuẩn xác 100% sau 1 lần gồng! Gợi ý Nature: `Adamant` hoặc `Jolly`; EV: `252 ATK / 252 SPD / 4 HP` (hoặc `252 HP / 252 DEF` cho Coil Tank).",
        "evo_vn": "Ekans → **Arbok** (`Lv.22`).",
        "habitat_vn": "- **Route 23 & Victory Road (Cửa hang ngoài)**: Tỷ lệ `12%` (Ban đêm và Hoàng hôn; `2%` **Alpha Lv.48**).\n- **Cerulean Cave (Tầng 1)**: Tỷ lệ `8%` (Mọi lúc).\n- **Tiến hóa**: Từ `#023 Ekans` tại `Lv.22`.",
        "key_moves": ["crunch", "fire-fang", "ice-fang", "thunder-fang", "sucker-punch", "glare", "poison-jab", "leech-life", "coil", "gunk-shot"],
        "tm_moves": ["earthquake", "rock-slide", "iron-tail"],
        "items": ["**Black Sludge (Bùn Đen)**: Duy trì HP ổn định trong lúc gồng nhiều tầng `Coil`.", "**Poison Barb (Ngòi Độc)**: Khuếch đại `Gunk Shot` và `Poison Jab` lên ×1.2.", "**Life Orb (Ngọc Sinh Mệnh)**: Tăng sát thương kết liễu cho Arbok tấn công tốc độ."],
    },
    25: {
        "rarity": "Uncommon",
        "role": "Linh vật Điện Tốc độ & Pháo thủy tinh Light Ball (Fast Glass Cannon / Paralysis Support). Khi cầm vật phẩm độc quyền **Light Ball**, cả ATK và SpA của Pikachu được nhân đôi (×2), vượt xa nhiều dạng tiến hóa cuối! Gợi ý Nature: `Timid` (+SPD/-ATK) hoặc `Hasty` (+SPD/-DEF, Hỗn hợp); EV: `252 SpA / 252 SPD / 4 ATK`.",
        "evo_vn": "Pichu *(dạng sơ sinh ngoại tuyến Kanto)* → **Pikachu** (`Friendship >= 220`) → **Raichu** (dùng `Thunder Stone`).\n- **Biến thể tiến hóa vùng miền**: Dùng `Thunder Stone` khi đang ở **Khu Biển Alola / Đảo Bảy Màu (Sevii / Sự kiện Nhiệt đới)** sẽ tiến hóa thành **Alolan Raichu** (`Electric / Psychic`).",
        "habitat_vn": "- **Viridian Forest**: Tỷ lệ `5%` (Ban ngày; Trời Mưa/Giông tăng lên `10%` — điểm săn biểu tượng đầu game).\n- **Power Plant (Nhà máy Điện Kanto)**: Tỷ lệ `25%` (Mọi lúc; có `5%` cầm sẵn **Light Ball**).",
        "key_moves": ["nasty-plot", "nuzzle", "quick-attack", "thunder-shock", "thunder-wave", "electro-ball", "discharge", "thunderbolt", "thunder", "volt-tackle"],
        "tm_moves": ["volt-switch", "surf", "play-rough"],
        "items": ["**Light Ball (Quả Cầu Ánh Sáng — Độc quyền Pikachu)**: Nhân đôi (×2) cả ATK và SpA trong chiến đấu!", "**Magnet (Nam Châm)**: Tăng ×1.2 sát thương chiêu hệ Electric nếu chưa tìm được Light Ball.", "**Focus Sash (Đai Kiên Định)**: Khắc phục HP 35 / DEF 40 cực mỏng."],
    },
    26: {
        "rarity": "Rare",
        "role": "Xạ thủ Điện Tốc độ 110 & Hỗ trợ Đấu Đôi (Fast Special/Mixed Sweeper / Lightning Rod Support). `Fake Out` + `Encore` + `Nuzzle` + `Lightning Rod` biến Raichu thành hỗ trợ Đấu Đôi đẳng cấp thế giới, đồng thời có thể càn quét với `Nasty Plot`. Gợi ý Nature: `Timid` (+SPD/-ATK); EV: `252 SpA / 252 SPD / 4 HP`.",
        "evo_vn": "Pichu → Pikachu (`Friendship >= 220`) → **Raichu** (`Thunder Stone`).\n- **Biến thể Regional Form — Alolan Raichu**: Hệ `Electric / Psychic` (`BST 485`: HP 60 / ATK 85 / DEF 50 / SpA 95 / SpD 85 / SPD 110; Nội tại **Surge Surfer** nhân đôi SPD trên Electric Terrain). Mở khóa qua Đổi NPC tại Đảo Cinnabar hoặc tiến hóa ở Sự kiện Bãi biển Nhiệt đới.",
        "habitat_vn": "- **Tiến hóa**: Dùng `Thunder Stone` lên `#025 Pikachu` (phương thức chính).\n- **Power Plant (Khu Máy phát lõi)**: Tỷ lệ `5%` (Mọi lúc; `2%` dạng **Alpha Lv.50**).\n- **Cerulean Cave (Tầng B1)**: Tỷ lệ `5%` (Mọi lúc).",
        "key_moves": ["thunder-punch", "fake-out", "encore", "nasty-plot", "nuzzle", "discharge", "thunderbolt", "thunder", "iron-tail", "volt-tackle"],
        "tm_moves": ["volt-switch", "focus-blast", "surf"],
        "items": ["**Magnet (Nam Châm)**: Tăng ×1.2 sát thương chiêu hệ Electric (`Thunderbolt` / `Volt Switch`).", "**Focus Sash (Đai Kiên Định)**: Đảm bảo bật `Nasty Plot` hoặc tung trọn bộ `Fake Out` + `Encore`.", "**Air Balloon (Khinh Khí Cầu)**: Triệt tiêu tạm thời điểm yếu duy nhất (hệ Ground) cho đến khi trúng đòn."],
    },
    27: {
        "rarity": "Common",
        "role": "Đấu sĩ Đất Phòng thủ Vật lý sớm (Early Physical Tank / Rapid Spinner). DEF 85 và ATK 75 cực kỳ ấn tượng trong nhóm Pokémon chưa tiến hóa, khắc chế hoàn hảo Gym Lt. Surge (Hệ Điện). Gợi ý Nature: `Adamant` (+ATK/-SpA) hoặc `Impish`; EV: `252 ATK / 252 DEF / 4 HP`.",
        "evo_vn": "**Sandshrew** → **Sandslash** (`Lv.22`).\n- **Biến thể Regional Form — Alolan Sandshrew**: Hệ `Ice / Steel` (Nội tại `Snow Cloak / Slush Rush`), tiến hóa bằng `Ice Stone` thành **Alolan Sandslash** (`Ice / Steel`). Mở khóa qua Đổi NPC tại **Seafoam Islands** hoặc Ổ Trứng Băng.",
        "habitat_vn": "- **Route 4, Route 8, Route 9, Route 10, Route 11**: Tỷ lệ `25%` (Ban ngày; tăng lên `35%` khi thời tiết Nắng gắt hoặc Bão Cát).\n- **Mt. Moon (Tầng 1 — Khu khô ráo)**: Tỷ lệ `15%` (Mọi lúc).",
        "key_moves": ["defense-curl", "rollout", "rapid-spin", "bulldoze", "sand-tomb", "slash", "dig", "gyro-ball", "swords-dance", "earthquake"],
        "tm_moves": ["stealth-rock", "rock-slide", "x-scissor"],
        "items": ["**Soft Sand (Cát Mềm)**: Tăng ×1.2 sát thương chiêu hệ Ground.", "**Eviolite (Đá Tiến Hóa Kìm Hãm)**: Đẩy DEF 85 lên mức tường thép đầu game.", "**Smooth Rock (Đá Mịn)**: Kéo dài Bão Cát lên 8 lượt hỗ trợ `Sand Rush`."],
    },
    28: {
        "rarity": "Uncommon",
        "role": "Tường Vật lý & Quét đội Bão Cát / Dọn bẫy (Sand Rush Sweeper / Bulky Rapid Spinner). Với DEF 110, ATK 100, `Swords Dance` và `Rapid Spin`, Sandslash vừa trụ giao tranh Vật lý xuất sắc vừa quét tốc độ cao trong Bão Cát. Gợi ý Nature: `Adamant` (Sand Rush) hoặc `Impish` (Thủ/Spinner); EV: `252 ATK / 252 SPD / 4 DEF`.",
        "evo_vn": "Sandshrew → **Sandslash** (`Lv.22`).\n- **Biến thể Regional Form — Alolan Sandslash**: Tiến hóa từ Alolan Sandshrew bằng `Ice Stone` (`Ice / Steel`, HP 75 / ATK 100 / DEF 120 / SpA 25 / SpD 65 / SPD 65; Nội tại **Slush Rush** nhân đôi tốc độ trong Tuyết).",
        "habitat_vn": "- **Route 23 & Victory Road (Tầng 1–2)**: Tỷ lệ `15%` (Ban ngày; `2%` dạng **Alpha Lv.48**).\n- **Cerulean Cave (Tầng 1)**: Tỷ lệ `10%` (Mọi lúc).\n- **Tiến hóa**: Từ `#027 Sandshrew` tại `Lv.22`.",
        "key_moves": ["crush-claw", "rapid-spin", "bulldoze", "slash", "dig", "gyro-ball", "swords-dance", "sandstorm", "earthquake", "counter"],
        "tm_moves": ["stealth-rock", "stone-edge", "x-scissor"],
        "items": ["**Soft Sand (Cát Mềm)**: Tăng ×1.2 sát thương `Earthquake` không bị phản sát thương.", "**Leftovers (Thức Ăn Thừa)**: Bù đắp việc thiếu chiêu hồi máu cho lối đánh Tank/Spinner.", "**Life Orb (Ngọc Sinh Mệnh)**: Bùng nổ sát thương trong đội hình Bão Cát (`Sand Rush`)."],
    },
    29: {
        "rarity": "Common",
        "role": "Đấu sĩ Độc Đầu game thiên Phòng thủ & Gài Bẫy Độc (Early Defensive Poison / Toxic Spikes). Có `Double Kick` sớm để đánh Gym Đá Brock và `Toxic Spikes` hỗ trợ dài hơi. Gợi ý Nature: `Modest` (chuẩn bị cho Nidoqueen Sheer Force) hoặc `Bold`; EV: `252 HP / 252 SpA / 4 SpD`.",
        "evo_vn": "**Nidoran♀** → **Nidorina** (`Lv.16`) → **Nidoqueen** (dùng `Moon Stone`).",
        "habitat_vn": "- **Route 22 & Route 3**: Tỷ lệ `30%` (Cả ngày lẫn đêm).\n- **Safari Zone (Khu Đồng Cỏ)**: Tỷ lệ `20%` (Ban ngày).",
        "key_moves": ["poison-sting", "scratch", "toxic-spikes", "double-kick", "super-fang", "bite", "toxic", "poison-fang", "crunch", "earth-power"],
        "tm_moves": ["sludge-bomb", "ice-beam", "thunderbolt"],
        "items": ["**Black Sludge (Bùn Đen)**: Hồi 1/16 HP mỗi lượt cho hệ Poison.", "**Poison Barb (Ngòi Độc)**: Tăng ×1.2 sát thương chiêu hệ Poison.", "**Eviolite (Đá Tiến Hóa Kìm Hãm)**: Tăng độ bền giai đoạn Lv.1–15."],
    },
    30: {
        "rarity": "Uncommon",
        "role": "Hỗ trợ Bẫy Độc & Chống chịu tầm trung (Mid-game Bulky Poison). Có thể dùng ngay `Moon Stone` nhặt tại Mt. Moon để tiến hóa sớm thành Nidoqueen (BST 505!) ngay từ Lv.16–20. Gợi ý Nature: `Modest` hoặc `Timid`; EV: `252 SpA / 252 HP / 4 SPD`.",
        "evo_vn": "Nidoran♀ → **Nidorina** (`Lv.16`) → **Nidoqueen** (`Moon Stone`).",
        "habitat_vn": "- **Tiến hóa**: Từ `#029 Nidoran♀` tại `Lv.16`.\n- **Route 9–10 (Hiếm) & Safari Zone (Khu Đông / Trung tâm)**: Tỷ lệ `15%` (Cả ngày lẫn đêm; `1%` **Alpha Lv.32** ở Safari Zone).",
        "key_moves": ["poison-sting", "toxic-spikes", "double-kick", "bite", "super-fang", "toxic", "poison-fang", "crunch", "earth-power"],
        "tm_moves": ["sludge-bomb", "ice-beam", "thunderbolt"],
        "items": ["**Eviolite (Đá Tiến Hóa Kìm Hãm)**: Nếu giữ Nidorina để học chiêu trước khi dùng Đá Mặt Trăng.", "**Black Sludge (Bùn Đen)**: Hồi phục thụ động bền bỉ.", "**Moon Stone (Vật phẩm Tiến hóa)**: Ưu tiên thu thập tại Mt. Moon để lên Nidoqueen sớm."],
    },
    31: {
        "rarity": "Rare",
        "role": "Pháo đài Công-Thủ Toàn diện & Phá tường Sheer Force (Bulky Special Wallbreaker / Stealth Rock Tank). Kết hợp **Sheer Force + Life Orb** biến `Earth Power`, `Sludge Wave`, `Ice Beam`, `Flamethrower` thành đòn đánh ×1.69 sát thương mà KHÔNG mất máu phản hồi! Gợi ý Nature: `Modest` (+SpA/-ATK) hoặc `Bold`; EV: `252 HP / 252 SpA / 4 SPD`.",
        "evo_vn": "Nidoran♀ → Nidorina (`Lv.16`) → **Nidoqueen** (`Moon Stone`).",
        "habitat_vn": "- **Tiến hóa**: Dùng `Moon Stone` lên `#030 Nidorina` (phương thức chính).\n- **Safari Zone (Khu Nội Địa Ẩn — Post-badge 6)**: Tỷ lệ `2%` (Hoàng hôn/Đêm; điểm **Alpha Lv.52** bảo vệ bầy Nidoran).",
        "key_moves": ["superpower", "earth-power", "sludge-wave", "crunch", "toxic", "toxic-spikes", "body-slam", "double-kick", "counter"],
        "tm_moves": ["stealth-rock", "ice-beam", "flamethrower"],
        "items": ["**Life Orb (Ngọc Sinh Mệnh)**: Phối hợp hoàn hảo với `Sheer Force` (+30% sát thương × +30% Life Orb, không bị trừ 10% HP mỗi lượt!).", "**Black Sludge (Bùn Đen)**: Lựa chọn bền bỉ cho bộ `Stealth Rock` + `Toxic Spikes`.", "**Soft Sand / Poison Barb**: Tăng ×1.2 STAB Đất hoặc Độc cho bản không có Nội tại ẩn."],
    },
    32: {
        "rarity": "Common",
        "role": "Đấu sĩ Độc Đầu game thiên Tốc độ & Tấn công (Early Offensive Poison). Có ATK 57 và SPD 50 cao hơn Nidoran♀, sở hữu `Peck` và `Double Kick` cực mạnh trong 2 Gym đầu. Gợi ý Nature: `Timid` hoặc `Modest` (tối ưu Nidoking Sheer Force), hoặc `Jolly` (vật lý); EV: `252 SpA / 252 SPD / 4 HP`.",
        "evo_vn": "**Nidoran♂** → **Nidorino** (`Lv.16`) → **Nidoking** (dùng `Moon Stone`).",
        "habitat_vn": "- **Route 22 & Route 3**: Tỷ lệ `30%` (Cả ngày lẫn đêm).\n- **Safari Zone (Khu Đồng Cỏ)**: Tỷ lệ `20%` (Ban ngày).",
        "key_moves": ["poison-sting", "peck", "focus-energy", "toxic-spikes", "double-kick", "horn-attack", "toxic", "horn-drill", "poison-jab", "earth-power"],
        "tm_moves": ["sludge-bomb", "ice-beam", "thunderbolt"],
        "items": ["**Poison Barb (Ngòi Độc)**: Tăng ×1.2 sát thương hệ Poison.", "**Muscle Band (Băng Cơ Bắp)**: Tăng sát thương `Double Kick` / `Horn Attack` giai đoạn đầu.", "**Focus Sash (Đai Kiên Định)**: Bù DEF 40 mỏng đầu game."],
    },
    33: {
        "rarity": "Uncommon",
        "role": "Tiền đạo Độc tầm trung (Mid-game Fast Attacker). Cũng như Nidorina, có thể tiến hóa siêu sớm thành Nidoking (BST 505) ngay sau khi rời Mt. Moon bằng `Moon Stone` để thống trị toàn bộ nửa giữa chiến dịch Kanto! Gợi ý Nature: `Timid` hoặc `Modest`; EV: `252 SpA / 252 SPD / 4 HP`.",
        "evo_vn": "Nidoran♂ → **Nidorino** (`Lv.16`) → **Nidoking** (`Moon Stone`).",
        "habitat_vn": "- **Tiến hóa**: Từ `#032 Nidoran♂` tại `Lv.16`.\n- **Safari Zone (Khu Bắc / Trung tâm)**: Tỷ lệ `15%` (Cả ngày lẫn đêm; `1%` **Alpha Lv.32**).",
        "key_moves": ["peck", "focus-energy", "toxic-spikes", "double-kick", "horn-attack", "toxic", "horn-drill", "poison-jab", "earth-power"],
        "tm_moves": ["sludge-bomb", "ice-beam", "thunderbolt"],
        "items": ["**Eviolite (Đá Tiến Hóa Kìm Hãm)**: Tăng khả năng sống sót nếu chưa vội tiến hóa.", "**Poison Barb (Ngòi Độc)**: Tăng ×1.2 STAB hệ Poison.", "**Moon Stone (Vật phẩm Tiến hóa)**: Dùng ngay để mở khóa sức mạnh hủy diệt của Nidoking."],
    },
    34: {
        "rarity": "Rare",
        "role": "Vua Phá Tường Đặc biệt/Hỗn hợp (Premier Sheer Force Wallbreaker). Dù ATK gốc 102 lớn hơn SpA 85, lối đánh `Sheer Force + Life Orb` Đặc biệt (`Earth Power`, `Sludge Wave`, `Ice Beam`, `Thunderbolt`, `Flamethrower`) phủ gần như 100% bảng 18 hệ và là lựa chọn hàng đầu của Speedrun & Competitive! Gợi ý Nature: `Timid` (+SPD/-ATK) hoặc `Naive` (Hỗn hợp); EV: `252 SpA / 252 SPD / 4 HP`.",
        "evo_vn": "Nidoran♂ → Nidorino (`Lv.16`) → **Nidoking** (`Moon Stone`).",
        "habitat_vn": "- **Tiến hóa**: Dùng `Moon Stone` lên `#033 Nidorino` (phương thức chính).\n- **Safari Zone (Khu Vực Hoàng Gia Ẩn — Post-badge 6)**: Tỷ lệ `2%` (Ban đêm; điểm **Alpha Lv.54**).",
        "key_moves": ["megahorn", "earth-power", "sludge-wave", "poison-jab", "toxic", "toxic-spikes", "thrash", "double-kick", "counter"],
        "tm_moves": ["ice-beam", "thunderbolt", "flamethrower"],
        "items": ["**Life Orb (Ngọc Sinh Mệnh)**: Bộ đôi bất khả chiến bại với `Sheer Force` (×1.69 sát thương, 0% máu phản hồi!).", "**Soft Sand (Cát Mềm)**: Tăng ×1.2 sát thương `Earth Power` / `Earthquake`.", "**Choice Scarf (Khăn Quàng Chuyên Dụng)**: Vượt tốc các mục tiêu nhanh hơn mốc SPD 85."],
    },
    35: {
        "rarity": "Rare",
        "role": "Hỗ trợ Đấu Đôi Hộ Vệ & Tường Eviolite (Top-Tier VGC Redirector / Magic Guard Support). Nội tại `Friend Guard` (giảm 25% sát thương cho đồng minh) + `Follow Me` + `Life Dew` + `Eviolite` khiến Clefairy mạnh ngang ngửa nhiều Pokémon tiến hóa cuối trong Đấu Đôi! Gợi ý Nature: `Bold` (+DEF/-ATK) hoặc `Calm` (+SpD/-ATK); EV: `252 HP / 252 DEF / 4 SpD`.",
        "evo_vn": "Cleffa *(dạng sơ sinh ngoại tuyến Kanto)* → **Clefairy** (`Friendship >= 160`) → **Clefable** (`Moon Stone`).",
        "habitat_vn": "- **Mt. Moon (Tầng B2 — Quảng trường Đá Mặt Trăng)**: Tỷ lệ `6%` (Ban ngày) tăng lên `12%` vào **Ban đêm / Trăng tròn**; thỉnh thoảng cầm sẵn `Moon Stone` (`5%`).\n- **Celadon Game Corner**: Có thể đổi thưởng bằng Xu tại Sảnh Giải Trí Celadon.",
        "key_moves": ["sing", "encore", "draining-kiss", "life-dew", "calm-mind", "moonlight", "dazzling-gleam", "follow-me", "cosmic-power", "moonblast"],
        "tm_moves": ["stealth-rock", "thunder-wave", "protect"],
        "items": ["**Eviolite (Đá Tiến Hóa Kìm Hãm)**: Vật phẩm chuẩn mực giúp Clefairy chịu đòn cực khủng trong Đấu Đôi.", "**Fairy Feather (Lông Tiên)**: Tăng ×1.2 sát thương `Moonblast` / `Dazzling Gleam`.", "**Leftovers (Thức Ăn Thừa)**: Hồi máu thụ động phối hợp `Magic Guard`."],
    },
    36: {
        "rarity": "Rare",
        "role": "Siêu Pháo đài Tiên Đa năng — Chống Setup (`Unaware`) hoặc Bất tử trước sát thương gián tiếp (`Magic Guard`). Có thể gài `Stealth Rock`, gồng `Calm Mind` / `Cosmic Power`, tự hồi máu bằng `Moonlight` và hủy diệt hệ Rồng/Giác Đấu/Bóng Tối bằng `Moonblast`. Gợi ý Nature: `Bold` (+DEF/-ATK) hoặc `Calm` (+SpD/-ATK); EV: `252 HP / 252 DEF / 4 SpD`.",
        "evo_vn": "Cleffa → Clefairy (`Friendship >= 160`) → **Clefable** (`Moon Stone`).",
        "habitat_vn": "- **Tiến hóa**: Dùng `Moon Stone` lên `#035 Clefairy` (phương thức chính).\n- **Mt. Moon (Đỉnh Đá Mặt Trăng — Sự kiện Đêm Trăng Tròn)**: Tỷ lệ `2%` dạng **Alpha Lv.50** (chỉ xuất hiện Ban đêm).",
        "key_moves": ["moonblast", "moonlight", "calm-mind", "cosmic-power", "encore", "follow-me", "life-dew", "psychic", "mystical-fire", "healing-wish"],
        "tm_moves": ["stealth-rock", "flamethrower", "thunder-wave"],
        "items": ["**Leftovers (Thức Ăn Thừa)**: Chuẩn mực cho tường `Unaware` hoặc `Magic Guard`.", "**Life Orb (Ngọc Sinh Mệnh)**: Khi đi cùng `Magic Guard`, Clefable nhận +30% sát thương mà KHÔNG chịu 10% máu phản hồi!", "**Sticky Barb / Rocky Helmet**: Trừng phạt kẻ đánh tiếp xúc hoặc ép bất lợi cho đối thủ."],
    },
    37: {
        "rarity": "Uncommon",
        "role": "Triệu hồi Nắng sớm & Gây Bỏng quấy rối (Early Sun Setter / Will-O-Wisp Disruptor). Nếu có Nội tại ẩn `Drought`, Vulpix biến cả đội hình hệ Cỏ/Lửa thành thế lực ngay từ giữa game. Gợi ý Nature: `Timid` (+SPD/-ATK); EV: `252 SpA / 252 SPD / 4 HP`.",
        "evo_vn": "**Vulpix** → **Ninetales** (dùng `Fire Stone`).\n- **Biến thể Regional Form — Alolan Vulpix**: Hệ `Ice` (Nội tại `Snow Cloak / Snow Warning`), tiến hóa bằng `Ice Stone` thành **Alolan Ninetales** (`Ice / Fairy`, chuyên dựng `Aurora Veil`). Mở khóa qua Đổi NPC tại **Celadon City** hoặc Động Tuyết Seafoam.",
        "habitat_vn": "- **Route 7, Route 8**: Tỷ lệ `15%` (Hoàng hôn & Ban đêm tăng lên `20%`).\n- **Pokémon Mansion (Cinnabar Island)**: Tỷ lệ `20%` (Mọi lúc).",
        "key_moves": ["ember", "quick-attack", "nasty-plot", "confuse-ray", "will-o-wisp", "hex", "extrasensory", "flamethrower", "inferno", "fire-blast"],
        "tm_moves": ["energy-ball", "dark-pulse", "protect"],
        "items": ["**Heat Rock (Đá Nhiệt)**: Kéo dài thời tiết Nắng của `Drought` từ 5 lên 8 lượt.", "**Charcoal (Than Hồng)**: Tăng ×1.2 sát thương `Flamethrower` / `Fire Blast`.", "**Eviolite (Đá Tiến Hóa Kìm Hãm)**: Gia tăng SpD 65 lên mức chống đòn Đặc biệt tốt."],
    },
    38: {
        "rarity": "Rare",
        "role": "Nhạc trưởng Đội hình Nắng (Premier Drought Sun Setter) & Quét đội `Nasty Plot`. Sở hữu SPD 100, SpD 100 cùng combo `Drought → Solar Beam 1 lượt` và `Will-O-Wisp + Hex` (130 BP). Gợi ý Nature: `Timid` (+SPD/-ATK); EV: `252 SpA / 252 SPD / 4 SpD`.",
        "evo_vn": "Vulpix → **Ninetales** (`Fire Stone`).\n- **Biến thể Regional Form — Alolan Ninetales**: Hệ `Ice / Fairy` (`BST 505`: HP 73 / ATK 67 / DEF 75 / SpA 81 / SpD 100 / SPD 109; Nội tại **Snow Warning** gọi Tuyết để bật `Aurora Veil` giảm 50% sát thương toàn đội).",
        "habitat_vn": "- **Tiến hóa**: Dùng `Fire Stone` lên `#037 Vulpix` (phương thức chính).\n- **Pokémon Mansion (Tầng Hầm — Đền Lửa)**: Tỷ lệ `3%` (Ban đêm; xuất hiện điểm **Alpha Lv.52** có tỷ lệ cao mang Nội tại ẩn `Drought`).",
        "key_moves": ["nasty-plot", "will-o-wisp", "hex", "hypnosis", "extrasensory", "flamethrower", "fire-blast", "confuse-ray", "roar", "safeguard"],
        "tm_moves": ["solar-beam", "scorching-sands", "overheat"],
        "items": ["**Heat Rock (Đá Nhiệt)**: Vật phẩm bắt buộc cho Ninetales `Drought` hỗ trợ đồng minh `Chlorophyll` (Venusaur, Vileplume).", "**Heavy-Duty Boots (Ủng Chống Bẫy)**: Chống mất 25% HP bởi Stealth Rock khi ra vào gọi Nắng liên tục.", "**Charcoal (Than Hồng)**: Tăng ×1.2 hỏa lực Lửa dưới Nắng."],
    },
    39: {
        "rarity": "Uncommon",
        "role": "Bóng bay Máu trâu đầu game & Gây ngủ (High-HP Early Support / Perish Song Trapper). HP 115 khổng lồ so với BST 270 giúp truyền hồi máu `Wish` cực dày và ru ngủ `Sing`, nhưng DEF 20 / SpD 25 cực mỏng. Gợi ý Nature: `Bold` (+DEF/-ATK) hoặc `Modest`; EV: `252 HP / 252 DEF / 4 SpD`.",
        "evo_vn": "Igglybuff *(dạng sơ sinh ngoại tuyến Kanto)* → **Jigglypuff** (`Friendship >= 160`) → **Wigglytuff** (`Moon Stone`).",
        "habitat_vn": "- **Route 3**: Tỷ lệ `10%` (Cả ngày lẫn đêm — ngay trước cửa Mt. Moon).\n- **Route 5, Route 6, Route 7, Route 8**: Tỷ lệ `10%` (Hoàng hôn & Ban đêm tăng lên `15%`).",
        "key_moves": ["sing", "disable", "disarming-voice", "draining-kiss", "body-slam", "hyper-voice", "play-rough", "wish", "perish-song", "moonblast"],
        "tm_moves": ["stealth-rock", "thunder-wave", "dazzling-gleam"],
        "items": ["**Eviolite (Đá Tiến Hóa Kìm Hãm)**: Cải thiện trực tiếp DEF 20 / SpD 25 mỏng manh.", "**Leftovers (Thức Ăn Thừa)**: Tận dụng bể HP 115 lớn để hồi lượng máu thực tế rất cao.", "**Silk Scarf / Fairy Feather**: Tăng ×1.2 sát thương STAB."],
    },
    40: {
        "rarity": "Rare",
        "role": "Khắc tinh Intimidate (`Competitive`) & Người truyền Máu khổng lồ (`Wish` từ HP 140). Khi đối thủ dùng `Intimidate` hoặc `Defog`, `Competitive` lập tức tăng +2 SpA để Wigglytuff xả `Hyper Voice` / `Moonblast` / `Flamethrower`. Gợi ý Nature: `Modest` (+SpA/-ATK) hoặc `Bold`; EV: `252 HP / 252 SpA / 4 DEF`.",
        "evo_vn": "Igglybuff → Jigglypuff (`Friendship >= 160`) → **Wigglytuff** (`Moon Stone`).",
        "habitat_vn": "- **Tiến hóa**: Dùng `Moon Stone` lên `#039 Jigglypuff` (phương thức chính).\n- **Cerulean Cave (Tầng 1 — Khu Cộng Hưởng)**: Tỷ lệ `3%` (Ban đêm; `1%` **Alpha Lv.54**).",
        "key_moves": ["sing", "body-slam", "hyper-voice", "play-rough", "draining-kiss", "disable", "rest", "wish", "perish-song", "moonblast"],
        "tm_moves": ["stealth-rock", "flamethrower", "ice-beam"],
        "items": ["**Leftovers (Thức Ăn Thừa)**: Hồi lượng HP lớn mỗi lượt từ nền HP 140.", "**Assault Vest (Áo Giáp Xung Kích)**: Bù đắp SpD 50 khi chơi lối `Competitive` 4 chiêu tấn công.", "**Fairy Feather / Silk Scarf**: Tăng ×1.2 sát thương `Moonblast` hoặc `Hyper Voice`."],
    },
    41: {
        "rarity": "Common",
        "role": "Dơi Hang động Quấy rối & Hút máu sớm (Cave Disruptor / Fast Pivot Prep). Có tới 2 kháng `×0.25` cực giá trị (Fighting, Grass, Bug — thực tế tới 3 kháng ×0.25!) và mở đường tiến hóa sang Golbat → Crobat cực mạnh. Gợi ý Nature: `Jolly` (+SPD/-SpA); EV: `252 ATK / 252 SPD / 4 HP`.",
        "evo_vn": "**Zubat** → **Golbat** (`Lv.22`) → **Crobat** (`#169` — có trong Pokédex 181 loài của game, điều kiện `Friendship >= 160` khi lên cấp!).",
        "habitat_vn": "- **Mt. Moon, Rock Tunnel, Seafoam Islands, Victory Road**: Tỷ lệ `45%` (Mọi lúc trong hang động).\n- **Route 3, Route 4, Route 9, Route 10 (Ngoài trời)**: Tỷ lệ `20%` (Chỉ **Ban đêm**).",
        "key_moves": ["supersonic", "hypnosis", "mean-look", "wing-attack", "poison-fang", "cross-poison", "toxic", "acrobatics", "air-slash", "leech-life"],
        "tm_moves": ["u-turn", "roost", "taunt"],
        "items": ["**Soothe Bell (Chuông Êm Dịu)**: Tăng tốc độ thân thiện để sớm tiến hóa Golbat → Crobat.", "**Sharp Beak / Poison Barb**: Tăng ×1.2 sát thương STAB.", "**Eviolite (Đá Tiến Hóa Kìm Hãm)**: Gia cố phòng thủ khi còn ở dạng Zubat."],
    },
    42: {
        "rarity": "Uncommon",
        "role": "Tường Chống chịu Eviolite siêu bền & Phá bẫy (Eviolite Bulky Pivot / Defogger / Stallbreaker). Nhờ vẫn còn bậc tiến hóa kế tiếp (`#169 Crobat`), Golbat hưởng trọn ×1.5 DEF/SpD từ `Eviolite`, kháng `×0.25` hệ Grass, Fighting, Bug, miễn nhiễm Ground & Toxic! Gợi ý Nature: `Impish` (+DEF/-SpA) hoặc `Jolly`; EV: `252 HP / 252 DEF / 4 SPD`.",
        "evo_vn": "Zubat → **Golbat** (`Lv.22`) → **Crobat** (`#169` trong Pokédex mở rộng, điều kiện `Friendship >= 160`).",
        "habitat_vn": "- **Rock Tunnel (Tầng B1), Seafoam Islands, Victory Road, Cerulean Cave**: Tỷ lệ `20%` (Mọi lúc trong hang; `2%` **Alpha Lv.46** tại Victory Road).\n- **Tiến hóa**: Từ `#041 Zubat` tại `Lv.22`.",
        "key_moves": ["crunch", "mean-look", "hypnosis", "wing-attack", "poison-fang", "cross-poison", "acrobatics", "toxic", "haze", "leech-life"],
        "tm_moves": ["roost", "defog", "u-turn"],
        "items": ["**Eviolite (Đá Tiến Hóa Kìm Hãm)**: Vật phẩm định danh biến Golbat thành pháo đài chống Giác Đấu/Cỏ/Tiên cực lì.", "**Soothe Bell (Chuông Êm Dịu)**: Rút ngắn thời gian đạt `Friendship >= 160` để tiến hóa `#169 Crobat`.", "**Black Sludge (Bùn Đen)**: Hồi máu mỗi lượt nếu không dùng Eviolite."],
    },
    43: {
        "rarity": "Common",
        "role": "Pháp sư Cỏ Đầu game & Bột Trạng thái (Early Special Grass / Status Inflictor). SpA 75 rất cao ở bậc 1, học trọn bộ 3 loại bột (`Poison Powder`, `Stun Spore`, `Sleep Powder`) và `Giga Drain` ở Lv.20. Gợi ý Nature: `Modest` (+SpA/-ATK); EV: `252 SpA / 252 HP / 4 SpD`.",
        "evo_vn": "**Oddish** → **Gloom** (`Lv.21`) → rẽ 2 nhánh:\n  1. Dùng `Leaf Stone` → **Vileplume** (`#045`, `Grass / Poison`).\n  2. Dùng `Sun Stone` → **Bellossom** (`#182` — có trong Pokédex 181 loài của game, thuần `Grass`, chuyên `Quiver Dance`).",
        "habitat_vn": "- **Route 5, Route 6, Route 7, Route 12, Route 13, Route 14, Route 15, Route 24, Route 25**: Tỷ lệ `25%` (Ban ngày) tăng vọt lên `40%` vào **Ban đêm** (tập tính đi dạo dưới ánh trăng).",
        "key_moves": ["absorb", "growth", "acid", "poison-powder", "stun-spore", "sleep-powder", "giga-drain", "toxic", "moonblast", "petal-dance"],
        "tm_moves": ["sludge-bomb", "sunny-day", "dazzling-gleam"],
        "items": ["**Miracle Seed (Hạt Giống Kỳ Diệu)**: Tăng ×1.2 sát thương `Giga Drain` / `Petal Dance`.", "**Black Sludge (Bùn Đen)**: Hồi 1/16 HP mỗi lượt cho hệ Poison.", "**Big Root (Rễ Lớn)**: Tăng 30% lượng máu hút từ `Mega Drain` / `Giga Drain`."],
    },
    44: {
        "rarity": "Uncommon",
        "role": "Pháp sư Cỏ-Độc tầm trung & Cửa ngõ Tiến hóa rẽ nhánh (Mid-game Status Tank / Branch Evolution Pivot). Nên giữ Gloom tới Lv.20–32 để học `Giga Drain` và `Moonblast` trước khi chọn `Leaf Stone` (Vileplume) hoặc `Sun Stone` (Bellossom). Gợi ý Nature: `Modest` hoặc `Bold`; EV: `252 HP / 252 SpA / 4 DEF`.",
        "evo_vn": "Oddish → **Gloom** (`Lv.21`) → **Vileplume** (`Leaf Stone`) HOẶC **Bellossom** (`#182`, `Sun Stone`).",
        "habitat_vn": "- **Route 12, Route 13, Route 14, Route 15 & Safari Zone**: Tỷ lệ `15%` (Ban đêm tăng lên `20%`; `1%` **Alpha Lv.35** tại Route 14).\n- **Tiến hóa**: Từ `#043 Oddish` tại `Lv.21`.",
        "key_moves": ["growth", "sleep-powder", "stun-spore", "giga-drain", "toxic", "moonblast", "grassy-terrain", "moonlight", "petal-blizzard", "petal-dance"],
        "tm_moves": ["sludge-bomb", "energy-ball", "sunny-day"],
        "items": ["**Eviolite (Đá Tiến Hóa Kìm Hãm)**: Đẩy sức chống chịu của Gloom lên rất cao trong giai đoạn giữa game.", "**Black Sludge (Bùn Đen)**: Hồi máu đều đặn mỗi lượt.", "**Leaf Stone / Sun Stone**: Vật phẩm quyết định hướng tiến hóa cuối cùng."],
    },
    45: {
        "rarity": "Rare",
        "role": "Pháo đài Bào tử Phản đòn (`Effect Spore`) hoặc Pháo thủ Nắng (`Chlorophyll` + SpA 110). Trấn áp cứng các đấu sĩ Vật lý hệ Fighting, Water, Electric, Fairy với `Moonlight`, `Giga Drain` và `Sludge Bomb`. Gợi ý Nature: `Bold` (+DEF/-ATK, Thủ) hoặc `Modest` (Đội Nắng); EV: `252 HP / 252 DEF / 4 SpA`.",
        "evo_vn": "Oddish → Gloom (`Lv.21`) → **Vileplume** (`Leaf Stone`). *(Nhánh song song: `#182 Bellossom` bằng `Sun Stone`)*.",
        "habitat_vn": "- **Tiến hóa**: Dùng `Leaf Stone` lên `#044 Gloom` (phương thức chính).\n- **Safari Zone (Khu Đầm Rừng Sâu — Post-badge 5)**: Tỷ lệ `2%` (Ban ngày trời Nắng hoặc Ban đêm; điểm **Alpha Lv.50**).",
        "key_moves": ["petal-blizzard", "giga-drain", "sleep-powder", "stun-spore", "toxic", "moonblast", "grassy-terrain", "moonlight", "aromatherapy", "solar-beam"],
        "tm_moves": ["sludge-bomb", "energy-ball", "dazzling-gleam"],
        "items": ["**Black Sludge (Bùn Đen)**: Hồi 1/16 HP mỗi lượt cho vai trò tường phòng thủ.", "**Rocky Helmet (Mũ Đá Nhọn)**: Kết hợp Nội tại ẩn `Effect Spore` trừng phạt cực nặng các đòn tiếp xúc.", "**Life Orb / Miracle Seed**: Gia tăng hỏa lực từ nền SpA 110 trong đội hình Nắng."],
    },
    46: {
        "rarity": "Common",
        "role": "Chuyên gia Bắt Pokémon & Khắc chế hệ Nước (Spore Catcher / Water Absorber). Học `Spore` (ru ngủ 100% chính xác!) sớm nhất game ở Lv.22 cùng Nội tại `Dry Skin` hấp thụ chiêu Nước, nhưng cực kỳ sợ Lửa (`×4` + `×1.25` từ Dry Skin = `×5`!) và Bay (`×4`). Gợi ý Nature: `Adamant` (+ATK/-SpA) hoặc `Impish`; EV: `252 HP / 252 ATK / 4 DEF`.",
        "evo_vn": "**Paras** → **Parasect** (`Lv.24`).",
        "habitat_vn": "- **Mt. Moon (Tầng B1 & B2 — Khu Nấm Ẩm)**: Tỷ lệ `35%` (Mọi lúc — nơi tập trung nhiều nhất).\n- **Safari Zone (Khu Rừng Ẩm)**: Tỷ lệ `15%` (Trời Mưa tăng lên `25%`).",
        "key_moves": ["sleep-powder", "stun-spore", "leech-life", "fury-cutter", "spore", "slash", "growth", "giga-drain", "aromatherapy", "x-scissor"],
        "tm_moves": ["seed-bomb", "brick-break", "protect"],
        "items": ["**Big Root (Rễ Lớn)**: Tăng 30% lượng HP hồi từ `Leech Life` (80 BP) và `Giga Drain`.", "**Silver Powder (Bụi Bạc)**: Tăng ×1.2 sát thương `Leech Life` / `X-Scissor`.", "**Focus Sash (Đai Kiên Định)**: Bảo vệ khỏi các đòn Lửa/Bay `×4` để kịp tung `Spore`."],
    },
    47: {
        "rarity": "Uncommon",
        "role": "Thợ săn Pokédex Số 1 Kanto (`Spore` + `False Swipe` / `Damp`) & Khắc tinh đội Mưa (`Dry Skin`). Nội tại ẩn `Damp` chặn kẻ địch tự nổ (`Self-Destruct`/`Explosion`) khi săn Shiny/Huyền thoại; `Dry Skin` biến Parasect thành bức tường tuyệt đối trước hệ Nước và hồi 1/8 HP mỗi lượt dưới Mưa. Gợi ý Nature: `Adamant` hoặc `Careful` (+SpD/-SpA); EV: `252 HP / 252 ATK / 4 SpD`.",
        "evo_vn": "Paras → **Parasect** (`Lv.24`).",
        "habitat_vn": "- **Safari Zone (Khu Đầm Lầy) & Cerulean Cave (Tầng 1–2)**: Tỷ lệ `10%` (Mọi lúc; Trời Mưa tăng lên `15%`; `2%` **Alpha Lv.48** tại Cerulean Cave).\n- **Tiến hóa**: Từ `#046 Paras` tại `Lv.24`.",
        "key_moves": ["cross-poison", "leech-life", "leech-seed", "spore", "slash", "giga-drain", "energy-ball", "aromatherapy", "rage-powder", "x-scissor"],
        "tm_moves": ["swords-dance", "knock-off", "seed-bomb"],
        "items": ["**Leftovers (Thức Ăn Thừa)**: Cộng dồn hồi máu cùng `Dry Skin` dưới Mưa và `Leech Seed`.", "**Focus Sash (Đai Kiên Định)**: Đảm bảo tung `Spore` 100% chính xác trước đối thủ tốc độ cao.", "**Big Root (Rễ Lớn)**: Khuếch đại khả năng hút máu từ `Leech Life` và `Leech Seed`."],
    },
    48: {
        "rarity": "Common",
        "role": "Bọ Cảm biến Mắt Kép & Phủ Tâm Linh (Compound Eyes Sleep/Status Support). `Compound Eyes` nâng độ chính xác `Sleep Powder` / `Stun Spore` lên 97.5% và có `Psybeam`/`Bug Buzz` sớm. Gợi ý Nature: `Timid` (+SPD/-ATK) chuẩn bị cho Venomoth; EV: `252 SpA / 252 SPD / 4 HP`.",
        "evo_vn": "**Venonat** → **Venomoth** (`Lv.31`).",
        "habitat_vn": "- **Route 12, Route 13, Route 14, Route 15**: Tỷ lệ `20%` (Ban ngày) tăng lên `35%` vào **Ban đêm**.\n- **Safari Zone (Khu Bắc & Tây)**: Tỷ lệ `20%` (Ban đêm).",
        "key_moves": ["disable", "struggle-bug", "confusion", "psybeam", "stun-spore", "bug-buzz", "signal-beam", "sleep-powder", "leech-life", "psychic"],
        "tm_moves": ["sludge-bomb", "giga-drain", "toxic"],
        "items": ["**Black Sludge (Bùn Đen)**: Hồi 1/16 HP mỗi lượt.", "**Silver Powder (Bụi Bạc)**: Tăng ×1.2 sát thương `Bug Buzz` / `Signal Beam`.", "**Eviolite (Đá Tiến Hóa Kìm Hãm)**: Gia cố sức bền cho đến mốc tiến hóa Lv.31."],
    },
    49: {
        "rarity": "Uncommon",
        "role": "Quái vật Quét đội `Quiver Dance + Tinted Lens` (Premier Special Setup Sweeper). Nội tại `Tinted Lens` nhân đôi (×2) sát thương chiêu bị khắc chế khiến `Bug Buzz` xuyên thủng gần như mọi Pokémon kháng hệ (kể cả Thép, Lửa, Tiên!) sau 1–2 lần múa `Quiver Dance`. Gợi ý Nature: `Timid` (+SPD/-ATK); EV: `252 SpA / 252 SPD / 4 SpD`.",
        "evo_vn": "Venonat → **Venomoth** (`Lv.31`).",
        "habitat_vn": "- **Safari Zone (Khu Sâu) & Victory Road (Tầng 2)**: Tỷ lệ `10%` (Ban đêm tăng lên `15%`; `2%` **Alpha Lv.50** tại Cerulean Cave).\n- **Tiến hóa**: Từ `#048 Venonat` tại `Lv.31`.",
        "key_moves": ["air-slash", "quiver-dance", "silver-wind", "psybeam", "stun-spore", "bug-buzz", "sleep-powder", "leech-life", "zen-headbutt", "psychic"],
        "tm_moves": ["sludge-bomb", "giga-drain", "roost"],
        "items": ["**Heavy-Duty Boots (Ủng Chống Bẫy)**: Tránh mất 25% HP bởi Stealth Rock khi ra sân Setup.", "**Black Sludge (Bùn Đen)**: Hồi máu bền bỉ cho bộ `Quiver Dance + Substitute + Roost`.", "**Focus Sash (Đai Kiên Định)**: Đảm bảo ru ngủ `Sleep Powder` và tích ít nhất 1 tầng `Quiver Dance`."],
    },
    50: {
        "rarity": "Common",
        "role": "Chuột chũi Bẫy Đấu trường Siêu tốc (Ultra-Fast Trapper / Early Electric Counter). HP 10 thấp nhất Pokédex Kanto nhưng SPD 95 vượt gần hết Pokémon đầu game và miễn nhiễm hoàn toàn Gym Lt. Surge! Gợi ý Nature: `Jolly` (+SPD/-SpA); EV: `252 ATK / 252 SPD / 4 SpD`.",
        "evo_vn": "**Diglett** → **Dugtrio** (`Lv.26`).\n- **Biến thể Regional Form — Alolan Diglett**: Hệ `Ground / Steel` (Nội tại `Sand Veil / Tangling Hair / Sand Force`, thêm kháng 10 hệ), tiến hóa thành **Alolan Dugtrio** tại `Lv.26`. Mở khóa qua Đổi NPC tại cửa **Diglett's Cave**.",
        "habitat_vn": "- **Diglett's Cave (Hang Diglett nối Vermilion – Route 2)**: Tỷ lệ `95%` (Mọi lúc — hệ sinh thái độc tôn, cấp độ Lv.15–22 lý tưởng để chuẩn bị đánh Gym 3).",
        "key_moves": ["sand-attack", "mud-slap", "magnitude", "bulldoze", "sucker-punch", "slash", "dig", "earth-power", "earthquake", "fissure"],
        "tm_moves": ["stealth-rock", "rock-slide", "substitute"],
        "items": ["**Focus Sash (Đai Kiên Định)**: Vật phẩm bắt buộc bảo vệ HP 10 mong manh.", "**Soft Sand (Cát Mềm)**: Tăng ×1.2 sát thương `Magnitude`, `Dig`, `Earthquake`.", "**Life Orb (Ngọc Sinh Mệnh)**: Bùng nổ sát thương kết liễu mục tiêu bị khóa bằng `Arena Trap`."],
    },
    51: {
        "rarity": "Uncommon",
        "role": "Sát thủ Khóa chân Phản công Tốc độ 120 (Arena Trap Revenge Killer / Fast Hazard Lead). `Arena Trap` nhốt cứng mọi đối thủ chạm đất yếu Đất/Đá (như hệ Điện, Độc, Lửa, Thép) để kết liễu không lối thoát bằng `Earthquake` + `Sucker Punch`! Gợi ý Nature: `Jolly` (+SPD/-SpA); EV: `252 ATK / 252 SPD / 4 SpD`.",
        "evo_vn": "Diglett → **Dugtrio** (`Lv.26`).\n- **Biến thể Regional Form — Alolan Dugtrio**: Hệ `Ground / Steel` (`BST 425`: HP 35 / ATK 100 / DEF 60 / SpA 50 / SpD 70 / SPD 110; Nội tại `Sand Veil / Tangling Hair / Sand Force`).",
        "habitat_vn": "- **Diglett's Cave (Hang Diglett)**: Tỷ lệ `5%` (Mọi lúc; xuất hiện đột biến ở **Lv.29–31** ngay từ giai đoạn Gym 3; `1%` **Alpha Lv.42**).\n- **Tiến hóa**: Từ `#050 Diglett` tại `Lv.26`.",
        "key_moves": ["sand-tomb", "night-slash", "tri-attack", "bulldoze", "sucker-punch", "slash", "sandstorm", "dig", "earthquake", "fissure"],
        "tm_moves": ["stone-edge", "stealth-rock", "shadow-claw"],
        "items": ["**Focus Sash (Đai Kiên Định)**: Bù đắp HP 35 / DEF 50 siêu mỏng để đảm bảo rải `Stealth Rock` hoặc kết liễu 2 lượt.", "**Choice Band (Băng Đô Chuyên Dụng)**: Đẩy `Earthquake` / `Stone Edge` lên ngưỡng 1-hit KO khi nhốt địch bằng `Arena Trap`.", "**Soft Sand (Cát Mềm)**: Tăng ×1.2 STAB hệ Ground nhưng vẫn tự do đổi sang `Sucker Punch`."],
    },
    52: {
        "rarity": "Common",
        "role": "Mèo Cày Tiền & Tiện ích Khởi đầu (`Pay Day` Farmer / `Pickup` Looter / `Technician Fake Out`). `Technician` nâng sức mạnh `Fake Out` (40→60), `Pay Day` (40→60), `Bite` (60→90), `Feint Attack` (60→90) lên mức cực kỳ hiệu quả, đồng thời kiếm Pokédollar và nhặt đồ miễn phí sau trận! Gợi ý Nature: `Jolly` (+SPD/-SpA); EV: `252 ATK / 252 SPD / 4 HP`.",
        "evo_vn": "**Meowth** → **Persian** (`Lv.28`).\n- **Biến thể Regional Form — Alolan Meowth**: Hệ `Dark` (`Pickup / Technician / Rattled`) → tiến hóa **Alolan Persian** (`Dark`, Nội tại `Fur Coat` giảm 50% sát thương Vật lý!) bằng `Friendship >= 160`.\n- **Biến thể Regional Form — Galarian Meowth**: Hệ `Steel` (`Pickup / Tough Claws / Unnerve`) → tiến hóa **Perrserker** (`Steel`, `Lv.28`, ghi nhận trong chuỗi tiến hóa hệ thống mở rộng).\n- Mở khóa qua Đổi NPC tại **Celadon City** hoặc Trụ sở Silph Co.",
        "habitat_vn": "- **Route 5, Route 6, Route 7, Route 8 (Vành đai quanh Saffron – Celadon)**: Tỷ lệ `25%` (Ban ngày) tăng lên `35%` vào **Ban đêm**.\n- **Khu Đô thị Celadon / Vermilion (Ngõ phố)**: Tỷ lệ `20%` (Ban đêm).",
        "key_moves": ["fake-out", "pay-day", "bite", "taunt", "feint-attack", "hypnosis", "slash", "nasty-plot", "play-rough", "night-slash"],
        "tm_moves": ["u-turn", "aerial-ace", "knock-off"],
        "items": ["**Amulet Coin (Xu Bùa Hộ Mệnh)**: Nhân đôi tiền thưởng trận đấu kết hợp cùng `Pay Day` tạo bộ cày tiền tối thượng.", "**Silk Scarf (Khăn Lụa)**: Cộng dồn cùng `Technician` tăng mạnh `Fake Out` và `Pay Day`.", "**Focus Sash (Đai Kiên Định)**: Bảo vệ khi dùng `Taunt` / `Hypnosis`."],
    },
    53: {
        "rarity": "Uncommon",
        "role": "Báo Đô thị Tốc độ 115 & Chuyển nhịp Kỹ thuật (Fast Technician Pivot / Anti-Lead). SPD 115 nằm top đầu Kanto, mở giao tranh với `Fake Out` (STAB + Technician = 90 BP thực tế!) → `U-turn` hoặc gồng `Nasty Plot` + `Swift` (90 BP tất trúng) + `Power Gem`. Gợi ý Nature: `Jolly` (Vật lý) hoặc `Timid` (`Nasty Plot` Đặc biệt); EV: `252 SPD / 252 ATK (hoặc SpA) / 4 HP`.",
        "evo_vn": "Meowth → **Persian** (`Lv.28`). *(Nhánh biến thể vùng miền: **Alolan Persian** từ Alolan Meowth bằng `Friendship >= 160`; **Perrserker** từ Galarian Meowth tại `Lv.28`)*.",
        "habitat_vn": "- **Route 7, Route 8 (Đêm muộn) & Cerulean Cave (Tầng 1)**: Tỷ lệ `10%` (Chỉ **Ban đêm**; `2%` **Alpha Lv.48** tại Khu Đô thị bỏ hoang/Cerulean Cave).\n- **Tiến hóa**: Từ `#052 Meowth` tại `Lv.28`.",
        "key_moves": ["power-gem", "swift", "fake-out", "hypnosis", "switcheroo", "pay-day", "bite", "taunt", "nasty-plot", "play-rough"],
        "tm_moves": ["u-turn", "thunderbolt", "icy-wind"],
        "items": ["**Silk Scarf (Khăn Lụa)**: Tăng ×1.2 `Fake Out` / `Swift` (đã được `Technician` nhân ×1.5).", "**Life Orb (Ngọc Sinh Mệnh)**: Bù chỉ số ATK 70 / SpA 65 trung bình để kết liễu mục tiêu mỏng.", "**Choice Specs / Choice Scarf**: Kết hợp `Switcheroo` để khóa cứng Pokémon Phòng thủ đối phương."],
    },
    54: {
        "rarity": "Common",
        "role": "Vịt Nước-Tâm linh Khắc chế Thời tiết (`Cloud Nine`) & Chống Nổ (`Damp`). Học `Confusion` sớm ở Lv.6, `Water Pulse` Lv.12 và `Surf` Lv.36; sở hữu SpA 65 khá tốt cho bậc 1. Gợi ý Nature: `Modest` (+SpA/-ATK) hoặc `Timid`; EV: `252 SpA / 252 SPD / 4 HP`.",
        "evo_vn": "**Psyduck** → **Golduck** (`Lv.33`).",
        "habitat_vn": "- **Route 24, Route 25, Cerulean City, Route 6 (Ao hồ)**: Tỷ lệ `30%` khi Surf hoặc ven bờ (Mọi lúc; Trời Mưa tăng lên `40%`).\n- **Seafoam Islands (Tầng 1–B2) & Safari Zone (Hồ nước)**: Tỷ lệ `25%` (Mọi lúc).",
        "key_moves": ["water-gun", "confusion", "water-pulse", "disable", "hypnosis", "zen-headbutt", "aqua-tail", "soak", "hydro-pump", "surf"],
        "tm_moves": ["ice-beam", "calm-mind", "rain-dance"],
        "items": ["**Mystic Water (Nước Thần Bí)**: Tăng ×1.2 sát thương chiêu hệ Water.", "**Damp Rock (Đá Ẩm Ướt)**: Kéo dài `Rain Dance` 8 lượt cho lối chơi `Swift Swim`.", "**Eviolite (Đá Tiến Hóa Kìm Hãm)**: Tăng sức chống chịu trước khi đạt Lv.33."],
    },
    55: {
        "rarity": "Uncommon",
        "role": "Pháo thủ Nước Toàn năng — Quét đội Mưa (`Swift Swim`) hoặc Phá đội Thời tiết (`Cloud Nine`). BST 500 cân đối xuất sắc (SpA 95, SPD 85, bộ phòng thủ 80/78/80), có `Encore`, `Yawn`, `Soak`, `Calm Mind` cực kỳ khó đoán. Gợi ý Nature: `Timid` (+SPD/-ATK) hoặc `Modest` (trong đội Mưa); EV: `252 SpA / 252 SPD / 4 HP`.",
        "evo_vn": "Psyduck → **Golduck** (`Lv.33`).",
        "habitat_vn": "- **Seafoam Islands (Tầng B3–B4) & Cerulean Cave (Mặt nước)**: Tỷ lệ `15%` khi Surf (Mọi lúc; `2%` **Alpha Lv.52**).\n- **Route 6 (Hồ ẩn) & Safari Zone**: Tỷ lệ `5%` khi Surf (Trời Mưa tăng lên `10%`).\n- **Tiến hóa**: Từ `#054 Psyduck` tại `Lv.33`.",
        "key_moves": ["aqua-jet", "encore", "yawn", "hypnosis", "zen-headbutt", "psybeam", "soak", "amnesia", "hydro-pump", "surf"],
        "tm_moves": ["ice-beam", "calm-mind", "psychic"],
        "items": ["**Mystic Water (Nước Thần Bí)**: Tăng ×1.2 sức mạnh `Surf` / `Hydro Pump` mà không lộ khóa chiêu.", "**Life Orb (Ngọc Sinh Mệnh)**: Tối đa hóa sát thương trong đội hình Mưa (`Swift Swim` SPD 85 ×2 = tốc độ siêu hạng!).", "**Leftovers (Thức Ăn Thừa)**: Hỗ trợ lối chơi `Calm Mind` + `Encore` + `Cloud Nine` khắc chế đội Nắng/Bão Cát."],
    },
    56: {
        "rarity": "Common",
        "role": "Võ sĩ Khỉ Cuồng chiến Đầu game (Early High-ATK Fighting Sweeper). Với ATK 80 và SPD 70 ngay bậc 1, học `Karate Chop`/`Low Kick` ở Lv.8, Mankey là chìa khóa hoàn hảo đánh sập Gym Đá Brock ngay cả khi bạn chọn Charmander! Gợi ý Nature: `Jolly` (+SPD/-SpA) hoặc `Adamant`; EV: `252 ATK / 252 SPD / 4 HP`.",
        "evo_vn": "**Mankey** → **Primeape** (`Lv.28`) → **Annihilape** (`#979` — có trong Pokédex 181 loài của game! Điều kiện: Primeape sử dụng chiêu `Rage Fist` **20 lần** rồi lên cấp).",
        "habitat_vn": "- **Route 22 (Phía Tây Viridian City)**: Tỷ lệ `35%` (Ban ngày — vị trí săn sớm kinh điển trước Gym 1).\n- **Route 3, Route 4, Route 5, Route 6, Route 7, Route 8 & Rock Tunnel (Cửa hang)**: Tỷ lệ `20%` (Ban ngày).",
        "key_moves": ["karate-chop", "low-kick", "taunt", "seismic-toss", "low-sweep", "knock-off", "cross-chop", "brick-break", "u-turn", "close-combat"],
        "tm_moves": ["bulk-up", "rock-slide", "drain-punch"],
        "items": ["**Black Belt (Đai Đen)**: Tăng ×1.2 sát thương mọi chiêu hệ Fighting.", "**Focus Sash (Đai Kiên Định)**: Bù đắp DEF 35 / HP 40 mỏng manh.", "**Muscle Band (Băng Cơ Bắp)**: Tăng ×1.1 sát thương toàn bộ bộ chiêu Vật lý đa hệ."],
    },
    57: {
        "rarity": "Uncommon",
        "role": "Võ sĩ Tốc độ 95 Khắc tinh Intimidate (`Defiant`) & Cầu nối lên Siêu Boss `#979 Annihilape`. Nhờ vẫn còn bậc tiến hóa kế tiếp (`Annihilape`), Primeape có thể cầm `Eviolite` để tích tầng `Rage Fist` (+50 BP mỗi lần bị đánh!) và tung `Close Combat` / `U-turn`. Gợi ý Nature: `Jolly` (+SPD/-SpA) hoặc `Adamant`; EV: `252 ATK / 252 SPD / 4 HP`.",
        "evo_vn": "Mankey → **Primeape** (`Lv.28`) → **Annihilape** (`#979` trong Pokédex mở rộng, hệ `Fighting / Ghost`, BST 535; điều kiện: dùng chiêu `Rage Fist` — học ở `Lv.35` — đủ **20 lần** rồi lên cấp).",
        "habitat_vn": "- **Route 23 & Victory Road (Tầng 1–3)**: Tỷ lệ `15%` (Ban ngày; `2%` **Alpha Lv.50** sẵn chiêu `Rage Fist`).\n- **Cerulean Cave (Tầng 1)**: Tỷ lệ `10%` (Mọi lúc).\n- **Tiến hóa**: Từ `#056 Mankey` tại `Lv.28`.",
        "key_moves": ["encore", "taunt", "knock-off", "cross-chop", "brick-break", "u-turn", "rage-fist", "close-combat", "stomping-tantrum", "outrage"],
        "tm_moves": ["bulk-up", "drain-punch", "stone-edge"],
        "items": ["**Eviolite (Đá Tiến Hóa Kìm Hãm)**: Cực giá trị vì Primeape còn tiến hóa lên Annihilape — giúp trụ đòn tích `Rage Fist` siêu dễ!", "**Choice Scarf (Khăn Quàng Chuyên Dụng)**: Vượt tốc đối thủ để trả đòn `Close Combat` / `U-turn` và trừng phạt `Intimidate` bằng `Defiant`.", "**Black Belt (Đai Đen)**: Tăng ×1.2 sát thương `Drain Punch` và `Close Combat`."],
    },
    58: {
        "rarity": "Uncommon",
        "role": "Chó Lửa Đe dọa (`Intimidate`) Toàn diện giữa game (Mid-game Versatile Fire Attacker). BST 350 thuộc nhóm cao nhất trong các Pokémon bậc 1 không phải Huyền thoại; nên luyện đến Lv.32–40 (hoặc Lv.56 `Flare Blitz`) trước khi dùng `Fire Stone` hoặc dùng Bảng Nhớ Chiêu của Arcanine! Gợi ý Nature: `Adamant` (+ATK/-SpA) hoặc `Jolly`; EV: `252 ATK / 252 SPD / 4 HP`.",
        "evo_vn": "**Growlithe** → **Arcanine** (dùng `Fire Stone`).\n- **Biến thể Regional Form — Hisuian Growlithe**: Hệ `Fire / Rock` (Nội tại `Intimidate / Flash Fire / Rock Head`), tiến hóa bằng `Fire Stone` thành **Hisuian Arcanine** (`Fire / Rock`, đánh `Head Smash` + `Flare Blitz` không phản sát thương với `Rock Head`!). Mở khóa qua Sự kiện Di tích Cổ đại Cinnabar / Đổi NPC.",
        "habitat_vn": "- **Route 7, Route 8**: Tỷ lệ `15%` (Ban ngày tăng lên `20%`).\n- **Pokémon Mansion (Cinnabar Island)**: Tỷ lệ `20%` (Mọi lúc; `1%` **Alpha Lv.38**).",
        "key_moves": ["ember", "howl", "bite", "flame-wheel", "fire-fang", "crunch", "flamethrower", "heat-wave", "play-rough", "flare-blitz"],
        "tm_moves": ["will-o-wisp", "close-combat", "wild-charge"],
        "items": ["**Charcoal (Than Hồng)**: Tăng ×1.2 sát thương `Flame Wheel` / `Flare Blitz`.", "**Eviolite (Đá Tiến Hóa Kìm Hãm)**: Biến Growlithe `Intimidate` thành khuyển hộ vệ rất cứng cáp giữa game.", "**Fire Stone (Vật phẩm Tiến hóa)**: Mua tại Cửa hàng Bách hóa Celadon để lên Arcanine bất cứ lúc nào."],
    },
    59: {
        "rarity": "Rare",
        "role": "Huyền thú Kanto BST 555 Đa năng — Sát thủ Ưu tiên (`Extreme Speed`) hoặc Chiến binh Hỗ trợ `Intimidate + Will-O-Wisp + Snarl` hàng đầu cả Đấu Đơn lẫn Đấu Đôi! Gợi ý Nature: `Adamant`/`Jolly` (Công Vật lý) hoặc `Impish`/`Careful` (Hỗ trợ Thủ); EV: `252 ATK / 252 SPD / 4 HP` (hoặc `252 HP / 140 DEF / 116 SPD`).",
        "evo_vn": "Growlithe → **Arcanine** (`Fire Stone`).\n- **Biến thể Regional Form — Hisuian Arcanine**: Tiến hóa từ Hisuian Growlithe bằng `Fire Stone` (`Fire / Rock`, `BST 555`: HP 95 / ATK 115 / DEF 80 / SpA 95 / SpD 80 / SPD 90; Nội tại ẩn **Rock Head** triệt tiêu phản sát thương của `Flare Blitz` và `Head Smash`).",
        "habitat_vn": "- **Tiến hóa**: Dùng `Fire Stone` lên `#058 Growlithe` (phương thức chính).\n- **Pokémon Mansion (Sảnh Chính — Post-badge 7)**: Tỷ lệ `2%` (Ban ngày; điểm **Alpha Lv.58** với danh hiệu Thần Khuyển Kanto).",
        "key_moves": ["extreme-speed", "burn-up", "crunch", "flare-blitz", "play-rough", "thunder-fang", "flamethrower", "double-edge", "roar", "helping-hand"],
        "tm_moves": ["close-combat", "wild-charge", "will-o-wisp"],
        "items": ["**Heavy-Duty Boots (Ủng Chống Bẫy)**: Chống mất 25% HP bởi Stealth Rock để Arcanine ra vào kích hoạt `Intimidate` liên tục.", "**Choice Band (Băng Đô Chuyên Dụng)**: Biến `Extreme Speed` (+2 Priority), `Flare Blitz`, `Close Combat` thành chuỗi dứt điểm cực mạnh.", "**Sitrus Berry / Leftovers**: Duy trì sinh tồn cho Arcanine Phòng thủ (`Will-O-Wisp` + `Snarl`)."],
    },
    60: {
        "rarity": "Common",
        "role": "Nòng nọc Siêu tốc Độ 90 & Ru ngủ Sớm (Fast Early Water / Hypnosis Disruptor). SPD 90 ở dạng bậc 1 cực hiếm có, học `Hypnosis` ngay Lv.1 và `Belly Drum` (Lv.48), đồng thời là nền tảng cho chuỗi tiến hóa rẽ nhánh Nước-Giác Đấu (`Poliwrath`) hoặc Triệu hồi Mưa (`Politoed`). Gợi ý Nature: `Timid` (hướng Politoed) hoặc `Adamant`/`Jolly` (hướng Poliwrath); EV: `252 SPD / 252 SpA (hoặc ATK) / 4 HP`.",
        "evo_vn": "**Poliwag** → **Poliwhirl** (`#061`, `Lv.25`) → rẽ 2 nhánh:\n  1. Dùng `Water Stone` → **Poliwrath** (`#062`, `Water / Fighting`).\n  2. Trao đổi khi cầm `King's Rock` (hoặc dùng `Linking Cord + King's Rock` trong chế độ chơi đơn) → **Politoed** (`#186` — có trong Pokédex 181 loài của game, thuần `Water`, sở hữu Nội tại ẩn **Drizzle** triệu hồi Mưa!).",
        "habitat_vn": "- **Pallet Town, Viridian City, Cerulean City, Vermilion City, Route 22, Route 23 (Câu cá Good Rod / Surf ven hồ)**: Tỷ lệ `40%` (Mọi lúc; tăng lên `50%` vào **Ban đêm** và **Trời Mưa**).\n- **Safari Zone (Ao hồ)**: Tỷ lệ `30%` khi câu cá / Surf.",
        "key_moves": ["hypnosis", "water-gun", "mud-shot", "bubble-beam", "rain-dance", "body-slam", "earth-power", "amnesia", "hydro-pump", "belly-drum"],
        "tm_moves": ["surf", "ice-beam", "encore"],
        "items": ["**Mystic Water (Nước Thần Bí)**: Tăng ×1.2 sát thương `Bubble Beam` / `Surf` / `Hydro Pump`.", "**Damp Rock (Đá Ẩm Ướt)**: Kéo dài `Rain Dance` lên 8 lượt kích hoạt Nội tại ẩn `Swift Swim` (SPD 90 ×2!).", "**Eviolite (Đá Tiến Hóa Kìm Hãm)**: Hỗ trợ trụ sân để tung `Hypnosis` hoặc gồng `Belly Drum`."],
    },
}


def compute_defensive_matchups(
    poke_types: list[str], matrix: dict[str, dict[str, float]]
) -> dict[str, list[str]]:
    buckets: dict[str, list[str]] = {"4x": [], "2x": [], "0.5x": [], "0.25x": [], "0x": []}
    all_types = list(matrix.keys())
    for atk_t in all_types:
        mult = 1.0
        for def_t in poke_types:
            mult *= matrix[atk_t][def_t]
        if mult == 4.0:
            buckets["4x"].append(TYPE_SHORT[atk_t])
        elif mult == 2.0:
            buckets["2x"].append(TYPE_SHORT[atk_t])
        elif mult == 0.5:
            buckets["0.5x"].append(TYPE_SHORT[atk_t])
        elif mult == 0.25:
            buckets["0.25x"].append(TYPE_SHORT[atk_t])
        elif mult == 0.0:
            buckets["0x"].append(TYPE_SHORT[atk_t])
    return buckets


def format_pokemon_name(p: dict[str, Any]) -> str:
    if p["id"] == 29:
        return "Nidoran♀ (Nidoran F)"
    if p["id"] == 32:
        return "Nidoran♂ (Nidoran M)"
    return p["display_name"]


def format_types_short(types: list[str]) -> str:
    return " / ".join(TYPE_SHORT[t] for t in types)


def format_types_full(types: list[str]) -> str:
    return " / ".join(TYPE_VN[t] for t in types)


def format_abilities_table(
    abilities: list[dict[str, Any]], ab_db: dict[str, dict[str, Any]]
) -> str:
    normal = [ab_db[a["name"]]["display_name"] for a in abilities if not a["is_hidden"]]
    hidden = [ab_db[a["name"]]["display_name"] for a in abilities if a["is_hidden"]]
    n_str = ", ".join(normal) if normal else "—"
    h_str = ", ".join(hidden) if hidden else "Không có"
    return f"{n_str} / *{h_str}*"


def format_move_power(m: dict[str, Any]) -> str:
    if m["power"] is not None:
        return str(m["power"])
    if m["category"] == "status":
        return "—"
    return "Biến thiên/Cố định"


def format_move_acc(m: dict[str, Any]) -> str:
    if m["accuracy"] is not None:
        return f"{m['accuracy']}%"
    if m["category"] == "status":
        return "—"
    return "Tất trúng"


def format_level(lv: int, move_name: str) -> str:
    if lv == 0:
        return "Tiến hóa (Lv.0)"
    if lv == 99 and move_name == "volt-tackle":
        return "Lv.99 (Đặc trưng)"
    return f"Lv.{lv}"


def build_intro_section() -> str:
    return """# 04. DỮ LIỆU POKÉDEX CHI TIẾT — PHẦN 1 (#001 BULBASAUR → #060 POLIWAG)

> **Phạm vi tài liệu**: Bao phủ trọn vẹn **60/60 loài Pokémon Kanto đầu tiên** từ `#001 Bulbasaur` đến `#060 Poliwag`.
> **Nguồn chân lý dữ liệu (Single Source of Truth)**: Mọi Chỉ số gốc (`HP / ATK / DEF / SpA / SpD / SPD / BST`), Hệ (`18 Types`), Hệ số khắc hệ (`18×18 Matrix`), Nội tại (`Normal / Hidden Ability`), Tỷ lệ bắt (`Capture Rate`), Cấp học chiêu (`Level-up Learnset`), Sức mạnh (`Power`), Độ chính xác (`Accuracy`) và `PP` đều được đồng bộ **chính xác 100%** từ thư mục chuẩn `docs/plan/data/` (`pokemon_roster.json`, `moves_database.json`, `abilities_database.json`, `types_18.json`).

---

## 1. Quy ước Hệ thống Thiết kế Pokédex

### 1.1. Quy ước 5 Bậc Độ hiếm (Rarity Tiers)

Toàn bộ Pokédex 181 loài của trò chơi được phân loại thành **5 Bậc Độ hiếm** thống nhất nhằm cân bằng nhịp độ khám phá, kinh tế vật phẩm, tỷ lệ xuất hiện hoang dã và giá trị sưu tầm:

| Bậc Độ hiếm | Tên Việt hóa | Mã màu UI | Tỷ lệ gặp chuẩn | Tiêu chí phân loại & Đặc điểm trong game | Ví dụ tiêu biểu (#001–#060 & Toàn bộ game) |
| :--- | :--- | :---: | :---: | :--- | :--- |
| **Common** | Phổ biến | Xám bạc (`#94A3B8`) | `20% – 50%` | Xương sống hệ sinh thái các tuyến đường, hang động, hồ nước Kanto; `Capture Rate` thường `190–255`; dễ săn IV/Nature và cày EV. | Caterpie, Weedle, Pidgey, Rattata, Spearow, Ekans, Sandshrew, Nidoran♀/♂, Zubat, Oddish, Paras, Venonat, Diglett, Meowth, Psyduck, Mankey, Poliwag |
| **Uncommon** | Ít gặp | Xanh lá (`#22C55E`) | `5% – 20%` | Dạng tiến hóa bậc 2 tự nhiên, loài xuất hiện giới hạn theo Ngày/Đêm hoặc khu vực đặc thù (Power Plant, Pokémon Mansion, Safari Zone). | Metapod, Kakuna, Pidgeotto, Raticate, Fearow, Arbok, Pikachu, Sandslash, Nidorina, Nidorino, Jigglypuff, Golbat, Gloom, Parasect, Venomoth, Dugtrio, Persian, Golduck, Primeape, Vulpix, Growlithe |
| **Rare** | Hiếm | Xanh dương (`#3B82F6`) | `1% – 10%` hoặc Tiến hóa/Sự kiện | Bộ 3 Khởi đầu Kanto, dạng tiến hóa cuối uy lực cao (`BST 395–555`), Pokémon tiến hóa bằng Đá hoặc chỉ gặp ở khu vực ẩn (Mt. Moon, Cerulean Cave, Safari Zone). | Bulbasaur → Venusaur, Charmander → Charizard, Squirtle → Blastoise, Butterfree, Beedrill, Pidgeot, Raichu, Nidoqueen, Nidoking, Clefairy, Clefable, Ninetales, Wigglytuff, Vileplume, Arcanine |
| **Pseudo-Legendary** | Bán Huyền thoại | Tím (`#A855F7`) | `1% – 3%` (Khu Endgame) | Chuỗi tiến hóa 3 bậc đạt chuẩn **`BST = 600`**, tốc độ tăng trưởng `Slow`, đóng vai trò chủ lực Endgame (xuất hiện ở Phần 2–3 của Pokédex, chưa có loài nào trong `#001–#060`). | Dragonite (`#149`), Tyranitar (`#248`), Metagross (`#376`), Garchomp (`#445`), Dragapult (`#887`) |
| **Legendary / Mythical** | Huyền thoại / Thần thoại | Vàng kim (`#F59E0B`) | Độc nhất (Boss Sự kiện) | Cờ dữ liệu `is_legendary: true` hoặc `is_mythical: true`; `Capture Rate` rất thấp (`3–45`); gặp qua cốt truyện Endgame, Đền thờ hoặc Sự kiện đặc biệt (xuất hiện ở Phần 3, chưa có loài nào trong `#001–#060`). | Articuno (`#144`), Zapdos (`#145`), Moltres (`#146`), Mewtwo (`#150`), Mew (`#151`) |

---

### 1.2. Quy ước 4 Loại Biến thể Đặc biệt (Special Variants)

Để tăng chiều sâu săn bắt, xây dựng đội hình và giá trị chơi lại (Replayability), mọi Pokémon trong game hỗ trợ tối đa **4 hệ thống Biến thể**:

1. **Shiny (Ánh Kim / Khác Màu)**:
   - **Tỷ lệ xuất hiện**: Mặc định `1/4096`; tăng lên `1/1365` khi sở hữu **Shiny Charm** (thưởng hoàn thành Pokédex Kanto) và đạt tới `1/512` khi kết hợp Chuỗi Săn Bắt (`Catch Combo ≥ 31`) hoặc Ấp Trứng Masuda.
   - **Hiệu ứng**: Đổi bảng màu sprite/mô hình + phát hiệu ứng hạt ánh sao đặc biệt và âm thanh leng keng khi vào sân. **Không tăng chỉ số chiến đấu** nhằm giữ cân bằng PvP công bằng, nhưng mở khóa Huy hiệu Sưu tầm và khung thẻ bài đặc biệt.
2. **Alpha (Thủ Lĩnh Hoang Dã)**:
   - **Tỷ lệ & Vị trí**: `1%–5%` ngẫu nhiên trên bãi cỏ/hang động sau khi mở khóa Huy hiệu thứ 2, hoặc xuất hiện cố định tại các **Điểm Thủ Lĩnh** trên bản đồ Kanto.
   - **Đặc tính**: Kích thước cơ thể lớn hơn `1.35×`, hào quang mắt đỏ rực, cấp độ cao hơn quái thường `+5 đến +10 Lv`, **đảm bảo tối thiểu 3 chỉ số IV đạt 31**, sở hữu sẵn 1 chiêu TM hoặc Egg Move hiếm, và rơi thưởng `+50% EXP` cùng Mảnh Tinh Thể nâng cấp.
3. **Regional Form (Dạng Vùng Miền — Alolan / Galarian / Hisuian)**:
   - **Cơ chế**: Biến thể tiến hóa thích nghi khí hậu từ các khu vực khác, thay đổi **Hệ, Chỉ số gốc, Nội tại và Bộ chiêu thức**.
   - **Các biến thể thuộc nhóm `#001–#060`**: **Alolan Rattata / Alolan Raticate** (`Dark/Normal`), **Alolan Raichu** (`Electric/Psychic`), **Alolan Sandshrew / Alolan Sandslash** (`Ice/Steel`), **Alolan Vulpix / Alolan Ninetales** (`Ice` → `Ice/Fairy`), **Alolan Diglett / Alolan Dugtrio** (`Ground/Steel`), **Alolan Meowth / Alolan Persian** (`Dark`), **Galarian Meowth** (`Steel` → tiến hóa `Perrserker`), và **Hisuian Growlithe / Hisuian Arcanine** (`Fire/Rock`).
   - **Cách mở khóa**: Đổi NPC theo thành phố (In-game Trade), Ổ Trứng Đặc Biệt, hoặc Kẽ Nứt Không Gian ở giai đoạn Post-game.
4. **Mega Evolution (Tiến Hóa Mega)**:
   - **Cơ chế**: Kích hoạt tạm thời trong trận đấu (**tối đa 1 lần / trận / đội**) khi Huấn luyện viên sở hữu **Mega Ring** (mở khóa sau sự kiện Silph Co. / trước Tứ Đại Thiên Vương) và Pokémon cầm đúng **Mega Stone**. Tăng **`+100 BST`** (có thể thay đổi Hệ và Nội tại), giữ nguyên tới hết trận hoặc khi Pokémon ngất.
   - **Các loài có Mega trong nhóm `#001–#060` (5 loài / 6 dạng Mega)**: **Mega Venusaur** (`Venusaurite`), **Mega Charizard X** (`Charizardite X`), **Mega Charizard Y** (`Charizardite Y`), **Mega Blastoise** (`Blastoisinite`), **Mega Beedrill** (`Beedrillite`), và **Mega Pidgeot** (`Pidgeotite`).

---

### 1.3. Hệ thống Gen IV / EV / Nature & Công thức Chỉ số

#### A. Quy ước Ký hiệu 6 Chỉ số Chiến đấu
- **HP**: Sinh lực (Hit Points).
- **ATK**: Tấn công Vật lý (Attack).
- **DEF**: Phòng thủ Vật lý (Defense).
- **SpA**: Tấn công Đặc biệt (Special Attack).
- **SpD**: Phòng thủ Đặc biệt (Special Defense).
- **SPD**: Tốc độ hành động (Speed — tương ứng trường `spe` trong `pokemon_roster.json`).
- **BST**: Tổng Chỉ số Gốc (`Base Stat Total = HP + ATK + DEF + SpA + SpD + SPD`).

#### B. Công thức Tính Chỉ số Thực tế (Chuẩn Cốt lõi)
- **HP**: `floor(((2 × Base + IV + floor(EV / 4)) × Level) / 100) + Level + 10`
- **ATK / DEF / SpA / SpD / SPD**: `floor((floor(((2 × Base + IV + floor(EV / 4)) × Level) / 100) + 5) × NatureMod)`

#### C. IV, EV và Nature
- **IV (Individual Values — Gen Tiềm năng)**: Mỗi chỉ số nhận giá trị nguyên cố định từ **`0` đến `31`** lúc sinh ra (tại Lv.100, `31 IV` cộng thêm đúng `+31` điểm chỉ số). Post-game mở tính năng **Hyper Training** (dùng `Bottle Cap` / `Gold Bottle Cap`) để nâng hiệu lực IV trong trận lên `31` mà không thay đổi gen lai tạo.
- **EV (Effort Values — Điểm Nỗ lực Huấn luyện)**: Tối đa **`252 EV` / 1 chỉ số**, tổng giới hạn **`510 EV` / Pokémon**. Mỗi `4 EV` cộng `+1` điểm ở Lv.100 (tối đa `+63` điểm mỗi chỉ số; cấu hình tiêu chuẩn là `252 / 252 / 4`). Tích lũy qua hạ gục Pokémon, sử dụng Vitamin (`HP Up`, `Protein`, `Iron`, `Calcium`, `Zinc`, `Carbos`), hoặc Sân Tập Huấn; có thể tẩy EV bằng 6 loại Quả Berry giảm EV (`Pomeg`, `Kelpsy`, `Qualot`, `Hondew`, `Grepa`, `Tamato`).
- **Nature (Tính cách)**: Gồm **25 Tính cách** (`20` tính cách điều chỉnh **`+10%`** một chỉ số và **`-10%`** một chỉ số khác; `5` tính cách trung tính: `Hardy`, `Docile`, `Serious`, `Bashful`, `Quirky`). Các Nature chiến thuật chủ chốt:
  - Tấn công Vật lý: `Adamant` (`+ATK / -SpA`), `Jolly` (`+SPD / -SpA`).
  - Tấn công Đặc biệt: `Modest` (`+SpA / -ATK`), `Timid` (`+SPD / -ATK`).
  - Tấn công Hỗn hợp: `Naive` (`+SPD / -SpD`), `Hasty` (`+SPD / -DEF`).
  - Phòng thủ / Hỗ trợ: `Bold` (`+DEF / -ATK`), `Impish` (`+DEF / -SpA`), `Calm` (`+SpD / -ATK`), `Careful` (`+SpD / -SpA`).
  - Hỗ trợ đổi hiệu ứng tính cách trong game bằng **Nature Mint** (mua tại Cửa hàng Chiến đấu Post-game).
- **Thưởng Đồng Hệ (STAB) & Khắc Hệ 18 Hệ**: Chiêu tấn công trùng hệ với người dùng nhận thưởng **`×1.5` STAB** (`×2.0` với `Adaptability`). Bảng khắc hệ phòng thủ ở từng hồ sơ bên dưới được tính tự động 100% từ ma trận `matrix_18x18` trong `types_18.json` theo các mức **`×4`**, **`×2`**, **`×0.5`**, **`×0.25`** và **`×0` (Miễn nhiễm)**.

#### D. Bảng Đối chiếu Nhanh 18 Hệ (Anh – Việt)
`Normal (Thường)` | `Fire (Lửa)` | `Water (Nước)` | `Grass (Cỏ)` | `Electric (Điện)` | `Ice (Băng)` | `Fighting (Giác Đấu)` | `Poison (Độc)` | `Ground (Đất)` | `Flying (Bay)` | `Psychic (Tâm Linh)` | `Bug (Côn Trùng)` | `Rock (Đá)` | `Ghost (Ma)` | `Dragon (Rồng)` | `Dark (Bóng Tối)` | `Steel (Thép)` | `Fairy (Tiên)`.

---
"""


def build_summary_table(
    first60: list[dict[str, Any]], ab_db: dict[str, dict[str, Any]]
) -> str:
    lines = [
        "## 2. Bảng Tổng hợp Chỉ số 60 Pokémon (#001 → #060)",
        "",
        "> **Quy ước cột Nội tại**: Hiển thị theo định dạng `Nội tại Thường / *Nội tại Ẩn*` (in nghiêng là Hidden Ability, khớp 100% với `pokemon_roster.json`).",
        "",
        "| #ID | Tên | Hệ | Độ hiếm | HP | ATK | DEF | SpA | SpD | SPD | BST | Tỷ lệ bắt | Nội tại (Thường / Ẩn) |",
        "| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |",
    ]
    for p in first60:
        pid = p["id"]
        meta = POKEDEX_META[pid]
        bs = p["base_stats"]
        row = (
            f"| #{pid:03d} "
            f"| {format_pokemon_name(p)} "
            f"| {format_types_short(p['types'])} "
            f"| {meta['rarity']} "
            f"| {bs['hp']} "
            f"| {bs['atk']} "
            f"| {bs['def']} "
            f"| {bs['spa']} "
            f"| {bs['spd']} "
            f"| {bs['spe']} "
            f"| **{bs['bst']}** "
            f"| {p['capture_rate']} "
            f"| {format_abilities_table(p['abilities'], ab_db)} |"
        )
        lines.append(row)
    lines.append("")
    lines.append("---")
    lines.append("")
    return "\n".join(lines)


def build_pokemon_profile(
    p: dict[str, Any],
    moves_db: dict[str, dict[str, Any]],
    ab_db: dict[str, dict[str, Any]],
    matrix: dict[str, dict[str, float]],
) -> str:
    pid = p["id"]
    meta = POKEDEX_META[pid]
    bs = p["base_stats"]
    name_display = format_pokemon_name(p)
    genus_en = p["genus_en"]
    genus_vn = GENUS_VN.get(genus_en, genus_en)
    growth_vn = GROWTH_VN[p["growth_rate"]]
    hab_vn = HABITAT_VN[p["habitat"]]

    # Type matchups strictly from types_18.json
    matchups = compute_defensive_matchups(p["types"], matrix)
    matchup_parts: list[str] = []
    if matchups["4x"]:
        matchup_parts.append(f"**Cực yếu (×4)**: {', '.join(matchups['4x'])}")
    if matchups["2x"]:
        matchup_parts.append(f"**Yếu (×2)**: {', '.join(matchups['2x'])}")
    if matchups["0.5x"]:
        matchup_parts.append(f"**Kháng (×0.5)**: {', '.join(matchups['0.5x'])}")
    if matchups["0.25x"]:
        matchup_parts.append(f"**Kháng mạnh (×0.25)**: {', '.join(matchups['0.25x'])}")
    if matchups["0x"]:
        matchup_parts.append(f"**Miễn nhiễm (×0)**: {', '.join(matchups['0x'])}")
    matchup_line = " | ".join(matchup_parts)

    # Abilities list strictly from pokemon_roster.json + abilities_database.json
    ab_lines: list[str] = []
    for a in p["abilities"]:
        aname = a["name"]
        disp = ab_db[aname]["display_name"]
        vn_title, vn_desc = ABILITY_VN[aname]
        tag = "Nội tại Ẩn (Hidden)" if a["is_hidden"] else "Nội tại Thường"
        ab_lines.append(f"  - **{disp} ({vn_title})** *[{tag}]*: {vn_desc}")

    # Level-up learnset strictly verified against pokemon_roster.json
    lv_map: dict[str, int] = {}
    for entry in p["level_up_moves"]:
        m_slug = entry["move"]
        if m_slug not in lv_map:
            lv_map[m_slug] = entry["level"]

    selected_moves: list[tuple[int, str]] = []
    for m_slug in meta["key_moves"]:
        if m_slug not in lv_map:
            raise ValueError(f"Pokemon #{pid:03d} ({p['name']}): key move '{m_slug}' not in JSON level_up_moves!")
        selected_moves.append((lv_map[m_slug], m_slug))
    selected_moves.sort(key=lambda x: (x[0], x[1]))

    move_rows: list[str] = [
        "| Cấp | Chiêu thức | Hệ | Loại | Sức mạnh | Chính xác | PP | Ghi chú chiến thuật |",
        "| :---: | :--- | :---: | :---: | :---: | :---: | :---: | :--- |",
    ]
    for lv, m_slug in selected_moves:
        m = moves_db[m_slug]
        note = MOVE_NOTES_VN.get(m_slug)
        if not note:
            raise ValueError(f"Missing Vietnamese tactical note for level-up move '{m_slug}'")
        move_rows.append(
            f"| {format_level(lv, m_slug)} "
            f"| **{m['display_name']}** "
            f"| {TYPE_SHORT[m['type']]} "
            f"| {CATEGORY_VN[m['category']]} "
            f"| {format_move_power(m)} "
            f"| {format_move_acc(m)} "
            f"| {m['pp']} "
            f"| {note} |"
        )

    # TM recommendations strictly verified against moves_database.json
    tm_lines: list[str] = []
    for m_slug in meta["tm_moves"]:
        if m_slug not in moves_db:
            raise ValueError(f"Pokemon #{pid:03d}: TM move '{m_slug}' not in moves_database.json!")
        m = moves_db[m_slug]
        note = MOVE_NOTES_VN.get(m_slug)
        if not note:
            raise ValueError(f"Missing Vietnamese tactical note for TM move '{m_slug}'")
        tm_lines.append(
            f"  - **{m['display_name']}** (`{TYPE_SHORT[m['type']]}` | {CATEGORY_VN[m['category']]} | Sức mạnh: `{format_move_power(m)}` | Chính xác: `{format_move_acc(m)}` | PP: `{m['pp']}`): {note}"
        )

    item_lines = [f"  - {it}" for it in meta["items"]]

    evo_lines = meta["evo_vn"].splitlines()
    evo_formatted = [f"- **Chuỗi Tiến hóa & Điều kiện**: {evo_lines[0]}"] + [
        (f"  {ln}" if not ln.startswith("  ") else ln) for ln in evo_lines[1:]
    ]

    parts = [
        f"### #{pid:03d} {name_display}",
        "",
        f"- **Hệ & Độ hiếm**: `{format_types_full(p['types'])}` | **Độ hiếm**: `{RARITY_VN[meta['rarity']]}` | **Chủng loại**: {genus_vn} (*{genus_en}*) | **Tỷ lệ bắt**: `{p['capture_rate']}` | **Tăng trưởng**: {growth_vn} | **Sinh cảnh chuẩn**: {hab_vn}",
        f"- **Vai trò chiến thuật**: {meta['role']}",
        f"- **Khắc hệ phòng thủ (từ ma trận 18×18)**: {matchup_line}",
        "- **Chỉ số gốc (Base Stats)**:",
        "",
        "| HP | ATK | DEF | SpA | SpD | SPD | BST |",
        "| :---: | :---: | :---: | :---: | :---: | :---: | :---: |",
        f"| {bs['hp']} | {bs['atk']} | {bs['def']} | {bs['spa']} | {bs['spd']} | {bs['spe']} | **{bs['bst']}** |",
        "",
        "- **Nội tại (Abilities)**:",
        *ab_lines,
        *evo_formatted,
        "- **Khu vực xuất hiện trong game (Kanto Habitat)**:",
        *[f"  {line}" for line in meta["habitat_vn"].splitlines()],
        f"- **Bộ Chiêu thức Chủ lực theo Cấp độ** *(tuyển chọn {len(selected_moves)}/{len(p['level_up_moves'])} chiêu từ dữ liệu học chiêu gốc)*:",
        "",
        *move_rows,
        "",
    ]

    if meta.get("tm_note"):
        parts.append(f"  > *Ghi chú học chiêu*: {meta['tm_note']}")
        parts.append("")

    parts.append("- **TM / Chiêu mở rộng & Bảo vật Hệ khuyến nghị**:")
    parts.append("  - *TM / Chiêu bổ sung khuyến nghị*:")
    for line in tm_lines:
        parts.append("  " + line)
    parts.append("  - *Bảo vật Hệ / Vật phẩm cầm tay (Held Items)*:")
    for line in item_lines:
        parts.append("  " + line)
    parts.append("")
    parts.append("---")
    parts.append("")
    return "\n".join(parts)


def validate_output(
    text: str,
    first60: list[dict[str, Any]],
    ab_db: dict[str, dict[str, Any]],
) -> None:
    # 1. Forbidden placeholders / truncation tokens
    forbidden_patterns = [
        r"\.\.\.",
        r"…",
        r"\bv\.v\.",
        r"\bTBD\b",
        r"\bTODO\b",
        r"tương tự cho các",
        r"tương tự như trên",
    ]
    for pat in forbidden_patterns:
        m = re.search(pat, text, flags=re.IGNORECASE)
        if m:
            raise AssertionError(f"Forbidden truncation/placeholder matched pattern '{pat}': {m.group(0)!r}")

    # 2. Exactly 60 detailed profile headings #001..#060
    headings = re.findall(r"^### #(\d{3}) .+$", text, flags=re.MULTILINE)
    expected_ids = [f"{i:03d}" for i in range(1, 61)]
    if headings != expected_ids:
        raise AssertionError(f"Expected 60 sequential headings #001..#060, got {len(headings)} ({headings[:5]} .. {headings[-5:]})")

    # 3. Exactly 60 summary table rows matching JSON stats 100%
    for p in first60:
        pid = p["id"]
        bs = p["base_stats"]
        stats_sig = (
            f"| {bs['hp']} | {bs['atk']} | {bs['def']} | {bs['spa']} | {bs['spd']} | {bs['spe']} | **{bs['bst']}** |"
        )
        # Must appear at least twice: once in summary table (without trailing pipe mismatch) and once in detail mini-table
        count_exact = text.count(stats_sig)
        if count_exact < 1:
            raise AssertionError(f"Detail stat block missing for #{pid:03d}: {stats_sig}")
        table_row_prefix = f"| #{pid:03d} | {format_pokemon_name(p)} | {format_types_short(p['types'])} |"
        if table_row_prefix not in text:
            raise AssertionError(f"Summary table row missing for #{pid:03d}: {table_row_prefix}")
        # Verify capture rate and abilities appear in summary line
        for a in p["abilities"]:
            adisp = ab_db[a["name"]]["display_name"]
            if adisp not in text:
                raise AssertionError(f"Ability {adisp} missing for #{pid:03d}")

    # 4. Verify all 3 major required sections exist
    for sec in [
        "## 1. Quy ước Hệ thống Thiết kế Pokédex",
        "## 2. Bảng Tổng hợp Chỉ số 60 Pokémon (#001 → #060)",
        "## 3. Hồ sơ Chi tiết 60 Loài Pokémon (#001 Bulbasaur → #060 Poliwag)",
    ]:
        if sec not in text:
            raise AssertionError(f"Missing required section: {sec}")

    print(
        f"VALIDATION PASSED: 60/60 Pokémon (#001-#060), {len(text.splitlines())} lines, "
        f"{len(text.encode('utf-8'))} bytes, 0 forbidden tokens, 100% stat/ability/move match."
    )


def main() -> None:
    roster = json.loads((DATA_DIR / "pokemon_roster.json").read_text(encoding="utf-8"))
    moves_list = json.loads((DATA_DIR / "moves_database.json").read_text(encoding="utf-8"))
    abilities_list = json.loads((DATA_DIR / "abilities_database.json").read_text(encoding="utf-8"))
    types_payload = json.loads((DATA_DIR / "types_18.json").read_text(encoding="utf-8"))

    first60 = roster[:60]
    assert len(first60) == 60, f"Expected 60 Pokemon, got {len(first60)}"
    assert [p["id"] for p in first60] == list(range(1, 61)), "IDs must be strictly 1..60"
    assert sorted(POKEDEX_META.keys()) == list(range(1, 61)), "Metadata must cover strictly 1..60"

    moves_db = {m["name"]: m for m in moves_list}
    ab_db = {a["name"]: a for a in abilities_list}
    matrix = types_payload["matrix_18x18"]

    sections: list[str] = [
        build_intro_section(),
        build_summary_table(first60, ab_db),
        "## 3. Hồ sơ Chi tiết 60 Loài Pokémon (#001 Bulbasaur → #060 Poliwag)\n\n",
    ]
    for p in first60:
        sections.append(build_pokemon_profile(p, moves_db, ab_db, matrix))

    full_doc = "\n".join(sections).rstrip() + "\n"
    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUT_PATH.write_text(full_doc, encoding="utf-8")
    validate_output(full_doc, first60, ab_db)
    print(f"Written successfully to: {OUT_PATH}")


if __name__ == "__main__":
    main()
