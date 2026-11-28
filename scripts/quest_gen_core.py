"""Core canonical data loader and Markdown formatting utilities for 02_quests_and_events.md.

Strictly reads from e:/Project/Pokemon/docs/plan/data/*.json and raises errors on any mismatch
between referenced Pokemon, Abilities, Moves, or Types and the canonical dataset.
"""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

DATA_DIR = Path(r"e:\Project\Pokemon\docs\plan\data")

TYPES_18_DATA = json.loads((DATA_DIR / "types_18.json").read_text(encoding="utf-8"))
ROSTER_LIST = json.loads((DATA_DIR / "pokemon_roster.json").read_text(encoding="utf-8"))
MOVES_LIST = json.loads((DATA_DIR / "moves_database.json").read_text(encoding="utf-8"))
ABILITIES_LIST = json.loads((DATA_DIR / "abilities_database.json").read_text(encoding="utf-8"))

ROSTER: dict[str, dict[str, Any]] = {p["name"]: p for p in ROSTER_LIST}
ROSTER_BY_ID: dict[int, dict[str, Any]] = {p["id"]: p for p in ROSTER_LIST}
MOVES: dict[str, dict[str, Any]] = {m["name"]: m for m in MOVES_LIST}
ABILITIES: dict[str, dict[str, Any]] = {a["name"]: a for a in ABILITIES_LIST}
TYPE_MATRIX: dict[str, dict[str, float]] = TYPES_18_DATA["matrix_18x18"]
TYPES_META: dict[str, dict[str, Any]] = TYPES_18_DATA["types"]

TYPE_VI: dict[str, str] = {
    "normal": "Thường",
    "fire": "Lửa",
    "water": "Nước",
    "grass": "Cỏ",
    "electric": "Điện",
    "ice": "Băng",
    "fighting": "Giác Đấu",
    "poison": "Độc",
    "ground": "Đất",
    "flying": "Bay",
    "psychic": "Tâm Linh",
    "bug": "Côn Trùng",
    "rock": "Đá",
    "ghost": "Ma",
    "dragon": "Rồng",
    "dark": "Bóng Tối",
    "steel": "Thép",
    "fairy": "Tiên",
}

CAT_VI: dict[str, str] = {
    "physical": "Vật Lý (Physical)",
    "special": "Đặc Biệt (Special)",
    "status": "Trạng Thái (Status)",
}

CAT_SHORT: dict[str, str] = {
    "physical": "Vật Lý",
    "special": "Đặc Biệt",
    "status": "Trạng Thái",
}

PRETTY_MON_NAME: dict[str, str] = {
    "nidoran-f": "Nidoran♀",
    "nidoran-m": "Nidoran♂",
    "farfetchd": "Farfetch'd",
    "mr-mime": "Mr. Mime",
    "porygon-z": "Porygon-Z",
    "mimikyu-disguised": "Mimikyu",
}

ABILITY_VI: dict[str, str] = {
    "adaptability": "Thích Nghi",
    "aftermath": "Hậu Quả Nổ",
    "analytic": "Phân Tích",
    "anger-point": "Bùng Nổ Phẫn Nộ",
    "anticipation": "Dự Cảm Nguy Hiểm",
    "arena-trap": "Bẫy Đấu Trường",
    "battle-armor": "Giáp Chiến Đấu",
    "big-pecks": "Ngực Khỏe",
    "blaze": "Rực Cháy",
    "chlorophyll": "Diệp Lục",
    "clear-body": "Cơ Thể Thuần Khiết",
    "cloud-nine": "Trời Quang",
    "competitive": "Hiếu Thắng",
    "compound-eyes": "Mắt Kép",
    "cursed-body": "Cơ Thể Nguyền Rủa",
    "cute-charm": "Mê Hoặc",
    "damp": "Ẩm Ướt",
    "defiant": "Bất Khuất",
    "disguise": "Ngụy Trang",
    "download": "Tải Dữ Liệu",
    "drizzle": "Gọi Mưa",
    "drought": "Hạn Hán",
    "dry-skin": "Da Khô",
    "early-bird": "Thức Sớm",
    "effect-spore": "Bào Tử Hiệu Ứng",
    "filter": "Bộ Lọc Giảm Thương",
    "flame-body": "Cơ Thể Lửa",
    "flash-fire": "Hấp Thụ Hỏa",
    "forewarn": "Tiên Tri Đòn",
    "friend-guard": "Bảo Vệ Đồng Minh",
    "frisk": "Dò Vật Phẩm",
    "gluttony": "Tham Ăn",
    "guts": "Ý Chí Thép",
    "harvest": "Thu Hoạch",
    "healer": "Trị Liệu",
    "hustle": "Hấp Tấp",
    "hydration": "Thủy Hóa Giải Độc",
    "hyper-cutter": "Càng Siêu Bén",
    "ice-body": "Cơ Thể Băng",
    "illuminate": "Phát Sáng",
    "immunity": "Miễn Nhiễm Độc",
    "imposter": "Giả Mạo Tức Thì",
    "infiltrator": "Thâm Nhập",
    "inner-focus": "Tập Trung Nội Tâm",
    "insomnia": "Mất Ngủ",
    "intimidate": "Uy Hiếp",
    "iron-fist": "Thiết Quyền",
    "justified": "Chính Nghĩa",
    "keen-eye": "Mắt Tinh",
    "leaf-guard": "Lá Chắn Thảo Mộc",
    "levitate": "Lơ Lửng",
    "light-metal": "Kim Loại Nhẹ",
    "lightning-rod": "Cột Thu Lôi",
    "limber": "Dẻo Dai",
    "liquid-ooze": "Dịch Nhầy Độc",
    "magic-bounce": "Phản Xạ Phép",
    "magic-guard": "Hộ Vệ Ma Pháp",
    "magnet-pull": "Từ Trường Giữ Chân",
    "marvel-scale": "Vảy Kỳ Diệu",
    "mold-breaker": "Phá Vỡ Khuôn Mẫu",
    "motor-drive": "Động Cơ Sấm",
    "moxie": "Tự Tin Bùng Phát",
    "multiscale": "Đa Vảy Giảm Thương",
    "natural-cure": "Hồi Phục Tự Nhiên",
    "neutralizing-gas": "Khí Vô Hiệu Hóa",
    "no-guard": "Không Phòng Thủ",
    "oblivious": "Vô Tư",
    "overcoat": "Áo Choàng Chống Thời Tiết",
    "overgrow": "Tăng Trưởng Cỏ",
    "own-tempo": "Nhịp Điệu Riêng",
    "pickup": "Nhặt Vật Phẩm",
    "pixilate": "Tiên Hóa",
    "poison-point": "Gai Độc",
    "poison-touch": "Chạm Độc",
    "pressure": "Áp Lực",
    "protean": "Biến Hóa Hệ",
    "quick-feet": "Chân Nhanh",
    "rain-dish": "Hứng Mưa",
    "rattled": "Hoảng Loạn Tăng Tốc",
    "reckless": "Liều Lĩnh",
    "regenerator": "Tái Sinh",
    "rivalry": "Cạnh Tranh",
    "rock-head": "Đầu Đá",
    "rough-skin": "Da Nhám",
    "run-away": "Chạy Trốn",
    "sand-force": "Sức Mạnh Cát",
    "sand-rush": "Lướt Bão Cát",
    "sand-stream": "Triệu Hồi Bão Cát",
    "sand-veil": "Màn Cát Ẩn Thân",
    "scrappy": "Gan Góc",
    "serene-grace": "Ân Huệ Thanh Thản",
    "sharpness": "Sắc Bén",
    "shed-skin": "Lột Xác",
    "sheer-force": "Thuần Lực",
    "shell-armor": "Giáp Vỏ Cứng",
    "shield-dust": "Bụi Chắn",
    "skill-link": "Liên Hoàn Kỹ",
    "sniper": "Xạ Thủ Chí Mạng",
    "snow-cloak": "Áo Choàng Tuyết",
    "solar-power": "Năng Lượng Mặt Trời",
    "solid-rock": "Đá Nguyên Khối",
    "soundproof": "Cách Âm",
    "static": "Tĩnh Điện",
    "steadfast": "Kiên Định",
    "stench": "Mùi Hôi",
    "sticky-hold": "Bám Dính",
    "sturdy": "Vững Chắc",
    "super-luck": "Siêu May Mắn",
    "swarm": "Bầy Đàn",
    "swift-swim": "Bơi Thần Tốc",
    "synchronize": "Đồng Bộ Trạng Thái",
    "tangled-feet": "Bước Loạng Choạng",
    "technician": "Kỹ Thuật Viên",
    "telepathy": "Thần Giao Cách Cảm",
    "thick-fat": "Mỡ Dày",
    "tinted-lens": "Thấu Kính Xuyên Kháng",
    "torrent": "Thác Lũ",
    "trace": "Sao Chép Nội Tại",
    "unaware": "Vô Tri Bỏ Qua Buff",
    "unburden": "Trút Gánh Nặng",
    "unnerve": "Gây Căng Thẳng",
    "vital-spirit": "Tinh Thần Sôi Nổi",
    "volt-absorb": "Hấp Thụ Điện",
    "water-absorb": "Hấp Thụ Nước",
    "water-veil": "Màn Nước",
    "weak-armor": "Giáp Nứt Tăng Tốc",
    "wonder-skin": "Làn Da Kỳ Diệu",
}

MOVE_VI: dict[str, str] = {
    "tackle": "Húc Thân",
    "scratch": "Cào Móng",
    "pound": "Đập Mạnh",
    "vine-whip": "Roi Dây Leo",
    "ember": "Tia Lửa",
    "water-gun": "Súng Nước",
    "thunder-shock": "Giật Điện",
    "quick-attack": "Tấn Công Nhanh",
    "growl": "Gầm Gừ",
    "tail-whip": "Quẫy Đuôi",
    "leer": "Lườm Sắc",
    "sand-attack": "Tung Cát",
    "gust": "Gió Lốc",
    "bite": "Cắn Xé",
    "peck": "Mổ Nhọn",
    "string-shot": "Phun Tơ",
    "poison-sting": "Kim Độc",
    "rock-throw": "Ném Đá",
    "rock-tomb": "Lăng Mộ Đá",
    "defense-curl": "Cuộn Phòng Thủ",
    "bind": "Trói Chặt",
    "rock-slide": "Lở Đá",
    "rock-blast": "Liên Hoàn Đá",
    "stone-edge": "Lưỡi Đá Sắc",
    "stealth-rock": "Đá Ngầm",
    "power-gem": "Tia Đá Quý",
    "stone-axe": "Rìu Đá Cổ",
    "ancient-power": "Sức Mạnh Cổ Đại",
    "water-pulse": "Sóng Xung Nước",
    "bubble-beam": "Tia Bong Bóng",
    "surf": "Lướt Sóng",
    "hydro-pump": "Thủy Pháo",
    "waterfall": "Vượt Thác",
    "dive": "Lặn Sâu",
    "whirlpool": "Xoáy Nước",
    "scald": "Nước Sôi",
    "liquidation": "Thủy Kích",
    "aqua-jet": "Xung Kích Nước",
    "rain-dance": "Vũ Điệu Gọi Mưa",
    "water-shuriken": "Phi Tiêu Nước",
    "flip-turn": "Lộn Vòng Đổi Chỗ",
    "shock-wave": "Sóng Giật Điện",
    "thunderbolt": "Mười Vạn Vôn",
    "thunder": "Sấm Sét Trời Giáng",
    "thunder-wave": "Sóng Điện Tê Liệt",
    "volt-switch": "Chuyển Mạch Điện",
    "wild-charge": "Xung Điện Hoang Dã",
    "discharge": "Phóng Điện Lan",
    "spark": "Tia Chớp",
    "double-team": "Phân Thân Ảo",
    "electro-ball": "Cầu Điện Tốc",
    "thunder-punch": "Đấm Sấm Sét",
    "nuzzle": "Cọ Tĩnh Điện",
    "charge-beam": "Tia Tích Điện",
    "volt-tackle": "Xung Kích Điện Thế",
    "electric-terrain": "Địa Hình Điện Trường",
    "giga-drain": "Hút Sinh Lực Cực Đại",
    "razor-leaf": "Lá Dao Sắc",
    "solar-beam": "Tia Mặt Trời",
    "energy-ball": "Cầu Năng Lượng",
    "leaf-blade": "Lưỡi Kiếm Lá",
    "power-whip": "Roi Cỏ Hủy Diệt",
    "sleep-powder": "Phấn Gây Ngủ",
    "stun-spore": "Bào Tử Tê Liệt",
    "poison-powder": "Phấn Độc",
    "leech-seed": "Hạt Giống Hút Máu",
    "synthesis": "Quang Hợp",
    "petal-dance": "Vũ Điệu Cánh Hoa",
    "leaf-storm": "Bão Lá",
    "bullet-seed": "Đạn Hạt Liên Hoàn",
    "grassy-terrain": "Địa Hình Thảo Nguyên",
    "sludge-bomb": "Bom Bùn Độc",
    "sludge-wave": "Sóng Bùn Độc",
    "poison-jab": "Đâm Độc",
    "gunk-shot": "Bắn Rác Độc",
    "toxic": "Kịch Độc",
    "toxic-spikes": "Gai Độc Rải Sàn",
    "venoshock": "Xung Kích Độc Dược",
    "smog": "Khói Độc",
    "sludge": "Bùn Độc",
    "minimize": "Thu Nhỏ Thân Hình",
    "acid-armor": "Giáp Axit",
    "self-destruct": "Tự Hủy",
    "explosion": "Đại Nổ",
    "clear-smog": "Khói Tẩy Trạng Thái",
    "cross-poison": "Chém Chữ Thập Độc",
    "psychic": "Niệm Lực",
    "psybeam": "Tia Tâm Linh",
    "psyshock": "Sốc Tâm Linh",
    "psystrike": "Tâm Linh Phá Kích",
    "confusion": "Sóng Hỗn Loạn",
    "calm-mind": "Tĩnh Tâm",
    "future-sight": "Tiên Tri Giáng Đòn",
    "recover": "Tự Phục Hồi",
    "reflect": "Tường Phản Vật Lý",
    "light-screen": "Màn Chắn Ánh Sáng",
    "teleport": "Dịch Chuyển Tức Thời",
    "hypnosis": "Thôi Miên",
    "dream-eater": "Ăn Giấc Mơ",
    "zen-headbutt": "Thiết Đầu Công Tâm Linh",
    "trick-room": "Không Gian Đảo Ngược",
    "psychic-terrain": "Địa Hình Tâm Linh",
    "agility": "Linh Hoạt Cao Tốc",
    "amnesia": "Quên Lãng Kháng Phép",
    "flamethrower": "Phun Lửa",
    "fire-blast": "Đại Tự Hỏa",
    "fire-spin": "Vòng Xoáy Lửa",
    "fire-punch": "Đấm Lửa",
    "flare-blitz": "Lao Mình Rực Lửa",
    "overheat": "Quá Nhiệt",
    "will-o-wisp": "Lửa Ma Trơi",
    "sunny-day": "Trời Nắng Gắt",
    "heat-wave": "Sóng Nhiệt",
    "flame-charge": "Xung Kích Tích Lửa",
    "lava-plume": "Cột Dung Nham",
    "mystical-fire": "Hỏa Pháp Huyền Bí",
    "earthquake": "Động Đất",
    "earth-power": "Địa Lực Phun Trào",
    "dig": "Đào Hang",
    "bulldoze": "Ủi Đất",
    "high-horsepower": "Cú Đá Thiên Mã",
    "drill-run": "Mũi Khoan Xuyên Đất",
    "bonemerang": "Xương Boomerang",
    "mud-slap": "Vả Bùn",
    "spikes": "Rải Chông Đất",
    "fissure": "Nứt Địa Chấn",
    "scorching-sands": "Cát Cháy",
    "headlong-rush": "Xung Phong Bạt Mạng",
    "stomping-tantrum": "Giậm Đất Cuồng Nộ",
    "ice-beam": "Tia Băng Giá",
    "blizzard": "Bão Tuyết",
    "aurora-beam": "Tia Cực Quang",
    "ice-shard": "Mảnh Băng Ưu Tiên",
    "icicle-crash": "Băng Trụ Giáng Xuống",
    "freeze-dry": "Đóng Băng Khô",
    "aurora-veil": "Màn Cực Quang",
    "hail": "Mưa Đá",
    "snowscape": "Cảnh Tuyết Rơi",
    "ice-punch": "Đấm Băng",
    "icy-wind": "Gió Lạnh",
    "sheer-cold": "Hàn Khí Tuyệt Đối",
    "triple-axel": "Liên Hoàn Ba Vòng Băng",
    "avalanche": "Tuyết Lở Phản Đòn",
    "frost-breath": "Hơi Thở Băng Giá",
    "haze": "Sương Xóa Chỉ Số",
    "karate-chop": "Chặt Karate",
    "brick-break": "Phá Gạch Xuyên Giáp",
    "close-combat": "Cận Chiến Toàn Lực",
    "aura-sphere": "Cầu Sóng Ba Động",
    "focus-blast": "Khí Công Pháo",
    "mach-punch": "Đấm Siêu Thanh",
    "drain-punch": "Đấm Hút Sinh Lực",
    "bulk-up": "Cường Hóa Cơ Bắp",
    "superpower": "Siêu Sức Mạnh",
    "high-jump-kick": "Phi Cước Nhảy Cao",
    "cross-chop": "Chặt Chéo Chí Mạng",
    "seismic-toss": "Ném Địa Cầu",
    "dynamic-punch": "Đấm Cuồng Bạo",
    "body-press": "Ép Thân Giáp Sắt",
    "rock-smash": "Đập Đá",
    "low-kick": "Đá Quét Hạ Bộ",
    "counter": "Phản Đòn Vật Lý",
    "revenge": "Đòn Báo Thù",
    "shadow-ball": "Cầu Bóng Ma",
    "shadow-claw": "Móng Vuốt Bóng Đêm",
    "shadow-sneak": "Bóng Đêm Đánh Lén",
    "poltergeist": "Hồn Ma Điều Khiển Vật",
    "hex": "Nguyền Rủa Đau Đớn",
    "destiny-bond": "Liên Kết Định Mệnh",
    "night-shade": "Ảo Ảnh Đêm Đen",
    "curse": "Lời Nguyền",
    "confuse-ray": "Tia Mê Hoặc",
    "phantom-force": "Ám Ảnh Hư Không",
    "rage-fist": "Thiết Quyền Phẫn Nộ",
    "lick": "Liếm Lạnh Gáy",
    "ominous-wind": "Gió Điềm Gở",
    "dragon-claw": "Vuốt Rồng",
    "dragon-pulse": "Sóng Rồng",
    "outrage": "Long Nộ Cuồng Loạn",
    "draco-meteor": "Thiên Thạch Quần Long",
    "dragon-dance": "Vũ Điệu Long Thần",
    "dragon-tail": "Quất Đuôi Rồng",
    "dragon-darts": "Song Tiễn Long Hồn",
    "dragon-breath": "Hơi Thở Rồng",
    "dragon-rage": "Nộ Khí Rồng",
    "twister": "Lốc Xoáy Rồng",
    "scale-shot": "Bắn Vảy Rồng",
    "dragon-rush": "Long Xung Kích",
    "dual-chop": "Song Chặt Rồng",
    "crunch": "Nghiến Răng",
    "dark-pulse": "Sóng Hắc Ám",
    "knock-off": "Đánh Rơi Vật Phẩm",
    "sucker-punch": "Đánh Úp Tức Thì",
    "foul-play": "Chơi Xấu Phản Lực",
    "nasty-plot": "Âm Mưu Xảo Quyệt",
    "taunt": "Khiêu Khích",
    "pursuit": "Truy Kích Rút Lui",
    "night-slash": "Trảm Đêm",
    "throat-chop": "Chặt Yết Hầu",
    "snarl": "Gầm Hắc Ám",
    "payback": "Trả Đũa",
    "metal-claw": "Vuốt Kim Loại",
    "iron-head": "Thiết Đầu Công",
    "flash-cannon": "Pháo Quang Kim",
    "bullet-punch": "Đấm Viên Đạn",
    "meteor-mash": "Quyền Thiên Thạch",
    "iron-tail": "Đuôi Sắt",
    "steel-wing": "Cánh Thép",
    "gyro-ball": "Cầu Quay Chậm Nặng",
    "iron-defense": "Thiết Giáp",
    "heavy-slam": "Đè Nặng Khổng Lồ",
    "smart-strike": "Sừng Thép Truy Đuổi",
    "dazzling-gleam": "Ánh Sáng Chói Lòa",
    "moonblast": "Nguyệt Pháo",
    "play-rough": "Đùa Thô Bạo",
    "draining-kiss": "Nụ Hôn Hút Máu",
    "misty-terrain": "Địa Hình Sương Tiên",
    "charm": "Làm Duyên Giảm Công",
    "moonlight": "Ánh Trăng Trị Liệu",
    "disarming-voice": "Tiếng Hát Quyến Rũ",
    "fairy-wind": "Gió Tiên",
    "sweet-kiss": "Nụ Hôn Ngọt Ngào",
    "bug-bite": "Cắn Trộm Quả",
    "x-scissor": "Kéo Chữ Thập",
    "bug-buzz": "Tiếng Vo Ve Chấn Động",
    "u-turn": "Quay Đầu Đổi Người",
    "megahorn": "Đại Giác Xuyên Phá",
    "quiver-dance": "Vũ Điệu Cánh Bướm",
    "sticky-web": "Mạng Nhện Dính",
    "leech-life": "Hút Sinh Mệnh",
    "signal-beam": "Tia Tín Hiệu",
    "pin-missile": "Tên Lửa Gai",
    "silver-wind": "Gió Bạc",
    "wing-attack": "Cánh Chém",
    "aerial-ace": "Én Lượn Tuyệt Kỹ",
    "air-slash": "Trảm Không Khí",
    "hurricane": "Cuồng Phong",
    "brave-bird": "Thần Điểu Xung Kích",
    "fly": "Bay Lượn",
    "roost": "Đậu Nghỉ Hồi Máu",
    "defog": "Xua Tan Sương Mù",
    "tailwind": "Thuận Gió Tăng Tốc",
    "acrobatics": "Nhào Lộn Không Mang Đồ",
    "drill-peck": "Mỏ Khoan Xoáy",
    "sky-attack": "Thần Điểu Công Kích",
    "bounce": "Nhảy Vọt Đè Xuống",
    "dual-wingbeat": "Song Kích Cánh",
    "cut": "Chặt Cây",
    "strength": "Sức Mạnh Đẩy Đá",
    "flash": "Ánh Sáng Chói",
    "hyper-beam": "Tia Hủy Diệt",
    "body-slam": "Đè Thân Tê Liệt",
    "extreme-speed": "Thần Tốc",
    "swords-dance": "Kiếm Vũ",
    "protect": "Bảo Vệ",
    "substitute": "Thế Thân",
    "shell-smash": "Phá Vỏ Bộc Phát",
    "rapid-spin": "Xoay Tròn Phá Bẫy",
    "fake-out": "Vỗ Tay Gây Choáng",
    "encore": "Khuyến Khích Lặp Đòn",
    "belly-drum": "Gõ Bụng Cực Đại",
    "tri-attack": "Tam Hệ Quang Pháo",
    "facade": "Hùng Dũng Vượt Nghịch Cảnh",
    "false-swipe": "Nhát Chém Giữ 1 HP",
    "pay-day": "Mưa Đồng Xu",
    "soft-boiled": "Đẻ Trứng Hồi Phục",
    "rest": "Ngủ Say Hồi Đầy",
    "snore": "Ngáy Chấn Động",
    "sleep-talk": "Nói Mớ Ra Đòn",
    "yawn": "Ngáp Ru Ngủ",
    "double-edge": "Xung Kích Liều Thân",
    "slash": "Chém Mạnh",
    "headbutt": "Húc Đầu",
    "take-down": "Lao Húc",
    "hyper-fang": "Nanh Cực Độc",
    "super-fang": "Nanh Cắt Nửa Máu",
    "mega-punch": "Siêu Quyền",
    "mega-kick": "Siêu Cước",
    "splash": "Vùng Vẫy",
    "sonic-boom": "Sóng Siêu Thanh",
    "transform": "Biến Hình",
    "metronome": "Vẫy Ngón Ngẫu Nhiên",
    "smokescreen": "Màn Khói Đen",
    "disable": "Phong Ấn Chiêu",
    "poison-gas": "Khí Độc Lan Tỏa",
    "glare": "Ánh Nhìn Tê Liệt",
    "acid": "Phun Axit",
    "screech": "Tiếng Thét Xé Tai",
    "poison-fang": "Nanh Kịch Độc",
    "supersonic": "Sóng Siêu Âm Gây Rối",
    "bone-club": "Chùy Xương",
    "thrash": "Cuồng Nộ Càn Quét",
    "frenzy-plant": "Địa Thảo Hủy Diệt",
    "blast-burn": "Bộc Phá Hỏa Ngục",
    "hydro-cannon": "Đại Pháo Thủy Thần",
    "expanding-force": "Siêu Lực Bành Trướng",
    "mind-reader": "Đọc Tâm Chuẩn Xác",
    "mist": "Sương Mù Bảo Hộ",
    "detect": "Phát Hiện Né Tránh",
    "endure": "Kiên Cường Trụ Mạng",
    "feather-dance": "Vũ Điệu Lông Vũ",
    "withdraw": "Rút Vào Mai",
    "growth": "Sinh Trưởng",
    "sandstorm": "Bão Cát",
    "coil": "Cuộn Mình Cường Hóa",
    "horn-drill": "Sừng Khoan Xuyên Thấu",
}

# Canonical 60 Core TMs (TM01 -> TM60) used in 02 (and unified in 07 Section 2.1 / 01 / 03)
CANONICAL_60_TMS: dict[str, str] = {
    "TM01": "rock-tomb",
    "TM02": "water-pulse",
    "TM03": "volt-switch",
    "TM04": "giga-drain",
    "TM05": "sludge-bomb",
    "TM06": "calm-mind",
    "TM07": "flamethrower",
    "TM08": "earthquake",
    "TM09": "protect",
    "TM10": "substitute",
    "TM11": "light-screen",
    "TM12": "reflect",
    "TM13": "sunny-day",
    "TM14": "rain-dance",
    "TM15": "sandstorm",
    "TM16": "snowscape",
    "TM17": "brick-break",
    "TM18": "aerial-ace",
    "TM19": "thunder-wave",
    "TM20": "will-o-wisp",
    "TM21": "thunderbolt",
    "TM22": "ice-beam",
    "TM23": "shadow-ball",
    "TM24": "dark-pulse",
    "TM25": "energy-ball",
    "TM26": "dazzling-gleam",
    "TM27": "false-swipe",
    "TM28": "taunt",
    "TM29": "roost",
    "TM30": "toxic",
    "TM31": "psychic",
    "TM32": "drain-punch",
    "TM33": "hex",
    "TM34": "flash-cannon",
    "TM35": "freeze-dry",
    "TM36": "dragon-pulse",
    "TM37": "play-rough",
    "TM38": "x-scissor",
    "TM39": "bullet-seed",
    "TM40": "rock-slide",
    "TM41": "facade",
    "TM42": "iron-head",
    "TM43": "scald",
    "TM44": "earth-power",
    "TM45": "air-slash",
    "TM46": "poison-jab",
    "TM47": "leech-life",
    "TM48": "dragon-claw",
    "TM49": "icy-wind",
    "TM50": "heat-wave",
    "TM51": "swords-dance",
    "TM52": "nasty-plot",
    "TM53": "stealth-rock",
    "TM54": "u-turn",
    "TM55": "close-combat",
    "TM56": "body-press",
    "TM57": "trick-room",
    "TM58": "knock-off",
    "TM59": "draco-meteor",
    "TM60": "moonblast",
}

# Cross-reference mapping: 02 Core 60 TM codes -> Extended 83-code FRLG/Gen-IX numbering
# (used in 01 Section 1.5A, 05, and 07's extended compatibility index)
TM_EXTENDED_CROSS_REF: dict[str, tuple[str, str]] = {
    "TM01": ("TM39", "MQ-04 (Gym 1 Brock)"),
    "TM02": ("TM03", "MQ-07 (Gym 2 Misty)"),
    "TM03": ("TM72", "MQ-09 (Gym 3 Lt. Surge — 01/05 ghi thêm Sách `Shock Wave` [TM34]; bản mở rộng gán `Volt Switch` ở SQ-23)"),
    "TM04": ("TM19", "MQ-12 (Gym 4 Erika)"),
    "TM05": ("TM36", "MQ-14 (Gym 5 Koga Fuchsia)"),
    "TM06": ("TM04", "MQ-17 (Gym 6 Sabrina Saffron)"),
    "TM07": ("TM35", "MQ-19 (Gym 7 Blaine & WE-02 Moltres — kèm Sách `Fire Blast` [TM38])"),
    "TM08": ("TM26", "MQ-20 (Gym 8 Giovanni)"),
    "TM09": ("TM17", "Celadon Dept. Store 2F & RQ-04"),
    "TM10": ("TM90", "Celadon Dept. Store 2F & MQ-11"),
    "TM11": ("TM16", "Celadon Dept. Store 2F & SQ-16"),
    "TM12": ("TM33", "Celadon Dept. Store 2F & SQ-16"),
    "TM13": ("TM11", "Celadon Dept. Store 3F & SQ-22"),
    "TM14": ("TM18", "Celadon Dept. Store 3F & WE-05"),
    "TM15": ("TM37", "Celadon Dept. Store 3F & WE-07"),
    "TM16": ("TM07B", "Celadon Dept. Store 3F, MQ-27 & WE-08 (bản Gen IX cặp TM07 Hail)"),
    "TM17": ("TM31", "Celadon Dept. Store 2F & MQ-08"),
    "TM18": ("TM40", "Celadon Dept. Store 2F & MQ-15 (Cổng Saffron)"),
    "TM19": ("TM73", "Celadon Dept. Store 3F & RQ-02"),
    "TM20": ("TM61", "Celadon Dept. Store 3F & MQ-23"),
    "TM21": ("TM24", "Celadon Game Corner, MQ-28 & WE-02 (Zapdos)"),
    "TM22": ("TM13", "Celadon Game Corner, MQ-22 & WE-02 (Articuno)"),
    "TM23": ("TM30", "Celadon Game Corner, MQ-13 & WE-03"),
    "TM24": ("TM97", "Celadon Game Corner & SQ-18"),
    "TM25": ("TM53", "Celadon Game Corner & MQ-25"),
    "TM26": ("TM99", "Celadon Game Corner & MQ-31"),
    "TM27": ("TM54", "SQ-01 & RQ-01 (Trợ lý Oak Route 2 — mốc 15 loài)"),
    "TM28": ("TM12", "MQ-05 (Mt. Moon; khớp câu đố số 6 Gym Blaine tại 07 L814; riêng `Dig` trong bảng mở rộng 83 TM là `TM28`, ở `02`/`07` là Sách Truyền Chiêu `MQ-06`)"),
    "TM29": ("— (Bổ trợ 60 TM)", "MQ-14 & SQ-06 (Nhà Điểu Học Route 12)"),
    "TM30": ("TM06", "SQ-12 (Quản Lý Safari Fuchsia — trao kèm BFS-06 Strength khớp 07 L850)"),
    "TM31": ("TM29", "MQ-16 (Chủ Tịch Silph Co. cùng Master Ball #1)"),
    "TM32": ("TM60", "SQ-10 (Võ Đường Fighting Dojo Saffron)"),
    "TM33": ("TM77", "MQ-13 (Tháp Ma Lavender)"),
    "TM34": ("TM91", "SQ-14 & SQ-23 (Power Plant)"),
    "TM35": ("TM106", "SQ-21 (Hang Băng Seafoam Islands)"),
    "TM36": ("TM59", "SQ-24 & SQ-27 (Tanoby Trench & Động Rồng Lance)"),
    "TM37": ("TM95", "SQ-04 (Lễ Hội Cerulean Cape) & SQ-25 (Thung Lũng Hoàng Hôn)"),
    "TM38": ("TM81", "SQ-19 (Giải Bắt Bọ & Rừng Sâu Viridian)"),
    "TM39": ("TM09", "MQ-03 (Rương ẩn Rừng Viridian cần BFS-01 Cut)"),
    "TM40": ("TM80", "MQ-10 (Rock Tunnel B1F) & MQ-29 (Tanoby)"),
    "TM41": ("— (Bổ trợ 60 TM)", "SQ-08 (Trạm gác ẩn Route 16 cần BFS-01 Cut)"),
    "TM42": ("TM74", "MQ-21 (Victory Road 2F) & SQ-26 (Mt. Moon Crater Core)"),
    "TM43": ("TM55", "SQ-24 (Đền Đá Ngầm Eo biển Route 19–20 & Tanoby Trench cần BFS-05/08)"),
    "TM44": ("TM110", "SQ-15 (Tường đất Hang Diglett) & SQ-27 (Động Rồng Victory Road 3F)"),
    "TM45": ("— (Bổ trợ 60 TM)", "MQ-21 (Đỉnh Vách Gió Hú Route 23 cần BFS-04 Fly Tier 2)"),
    "TM46": ("— (Bổ trợ 60 TM)", "MQ-14 & SQ-12 (Đầm Lầy Tây Safari cần BFS-05 Surf)"),
    "TM47": ("— (Bổ trợ 60 TM)", "MQ-30 (Cerulean Cave B1F sau thác cần BFS-07 Waterfall)"),
    "TM48": ("TM02", "MQ-23 (Mật thất Đỉnh Thác Victory Road & Thiên Vương Lance)"),
    "TM49": ("— (Bổ trợ 60 TM)", "SQ-21 & RQ-05 (Rãnh Đáy Biển Seafoam cần BFS-08 Dive)"),
    "TM50": ("TM107", "MQ-18 (Tầng hầm B1F Pokémon Mansion) & SQ-22 (Mt. Ember)"),
    "TM51": ("TM75", "SQ-19 (Co-op Raid 4★ Scizor/Kleavor Rừng Viridian)"),
    "TM52": ("TM63", "SQ-25 & WE-03 (Co-op Raid 4P/12P Tháp Ma Lavender)"),
    "TM53": ("TM76", "SQ-13 & WE-07 (Co-op Raid 4★ Tyranitar/Rhyperior Mt. Moon)"),
    "TM54": ("TM89", "SQ-18 & WE-06 (Co-op Raid 4★ Dragapult/Crobat Victory Road)"),
    "TM55": ("TM105", "SQ-20 (Co-op Raid 5★ Lucario/Annihilape Indigo Plateau)"),
    "TM56": ("TM88", "SQ-23, SQ-26 & WE-08 (Co-op Raid 5★ Steelix/Metagross Power Plant B2)"),
    "TM57": ("TM92", "WE-12 (Battle Tower Co-op — đạt chuỗi 20 trận thắng Đấu Đôi)"),
    "TM58": ("TM46", "MQ-30 & WE-11 (Co-op Raid 5★ Absol/Tyranitar & Rocket Bounty Box)"),
    "TM59": ("TM113", "WE-04 (Co-op Raid 4P/12P Dragonite Bão Tố & Raid 5★ Garchomp)"),
    "TM60": ("TM111", "SQ-28 (Đền Thờ Sóng Ba Động & Co-op Raid 5★ Gardevoir/Sylveon/Clefable)"),
}

# Canonical 33 Move Tutor Scrolls — 100% 1-to-1 matched with actual {TUTOR:...} quest rewards in 02 (and 07 Section 2.3)
CANONICAL_33_TUTORS: list[tuple[str, str, str]] = [
    ("mega-punch", "MQ-05", "TM01 (bảng mở rộng 83 TM — Cổng Mt. Moon)"),
    ("dig", "MQ-06", "TM28 (bảng mở rộng 83 TM — Sau nhà Cerulean)"),
    ("shock-wave", "MQ-09", "TM34 (bảng mở rộng 83 TM — Gym 3 Canon)"),
    ("bulk-up", "MQ-16", "TM08 (bảng mở rộng 83 TM — Silph Co.)"),
    ("fire-blast", "MQ-19, WE-02", "TM38 (bảng mở rộng 83 TM — Gym 7 Canon)"),
    ("overheat", "MQ-21", "TM50 (bảng mở rộng 83 TM — Victory Road)"),
    ("focus-blast", "MQ-22", "TM52 (bảng mở rộng 83 TM — Thiên Vương Bruno)"),
    ("hyper-beam", "MQ-24", "TM15 (bảng mở rộng 83 TM — Hall of Fame)"),
    ("frenzy-plant", "MQ-24", "Tutor Cape Brink (Độc quyền Starter Grass)"),
    ("blast-burn", "MQ-24", "Tutor Cape Brink (Độc quyền Starter Fire)"),
    ("hydro-cannon", "MQ-24", "Tutor Cape Brink (Độc quyền Starter Water)"),
    ("expanding-force", "MQ-26, RQ-07", "Tutor Độc Bản (Berry Forest & Nghiên cứu RQ-07)"),
    ("blizzard", "MQ-27, WE-02", "TM14 (bảng mở rộng 83 TM — Icefall Cave & Articuno)"),
    ("tri-attack", "MQ-28", "Tutor Độc Bản (Rocket Warehouse Five Island)"),
    ("stone-edge", "MQ-29", "TM71 (bảng mở rộng 83 TM — Tanoby Ruins)"),
    ("aura-sphere", "MQ-32, WE-01", "TM96 (bảng mở rộng 83 TM — Thủy Tổ Mew & Raid Mewtwo)"),
    ("metronome", "MQ-32", "TM100 (bảng mở rộng 83 TM — Kỷ niệm Đảo Xa Mew)"),
    ("waterfall", "SQ-03", "TM98 (bảng mở rộng 83 TM — chiêu chiến đấu tách BFS-07)"),
    ("dragon-tail", "SQ-03", "TM23 (bảng mở rộng 83 TM — Thương vụ Magikarp)"),
    ("liquidation", "SQ-06", "TM94 (bảng mở rộng 83 TM — Nghề Câu Cá 3 Chặng)"),
    ("bulldoze", "SQ-07", "TM78 (bảng mở rộng 83 TM — Kỷ vật Cubone Lavender)"),
    ("body-slam", "SQ-08", "TM08B (bảng mở rộng 83 TM — Đánh thức Snorlax)"),
    ("stomping-tantrum", "SQ-12", "TM26B (bảng mở rộng 83 TM — Răng Vàng Safari Fuchsia)"),
    ("thunder", "SQ-14, WE-02", "TM25 (bảng mở rộng 83 TM — Power Plant & Zapdos)"),
    ("soft-boiled", "SQ-17", "TM102 (bảng mở rộng 83 TM — Trang trại Daycare)"),
    ("aurora-veil", "SQ-21", "TM70 (bảng mở rộng 83 TM — Hang Băng Seafoam)"),
    ("meteor-mash", "SQ-26", "TM108 (bảng mở rộng 83 TM — Hố Thiên Thạch Metagross)"),
    ("outrage", "SQ-27", "TM109 (bảng mở rộng 83 TM — Động Rồng Victory Road 3F)"),
    ("brave-bird", "SQ-28", "TM112 (bảng mở rộng 83 TM — Đền Thờ Sóng Ba Động)"),
    ("frost-breath", "RQ-05", "TM79 (bảng mở rộng 83 TM — Học Giả Khắc Hệ)"),
    ("psystrike", "WE-01", "Tutor Độc Bản (Đổi Genetic Core Raid 6★ Mewtwo)"),
    ("sludge-wave", "WE-03", "TM34B (bảng mở rộng 83 TM — Co-op Raid 4P/12P Mega Gengar)"),
    ("hurricane", "WE-04", "TM114 (bảng mở rộng 83 TM — Co-op Raid 4P/12P Dragonite Bão Tố)"),
]


def mon_name(slug: str) -> str:
    p = ROSTER[slug]
    return PRETTY_MON_NAME.get(slug, p["display_name"])


def fmt_type(t: str) -> str:
    assert t in TYPE_VI, f"Unknown type: {t}"
    return f"{t.title()} ({TYPE_VI[t]})"


def fmt_types(types: list[str]) -> str:
    return " / ".join(fmt_type(t) for t in types)


def fmt_ability(slug: str, is_hidden: bool = False) -> str:
    a = ABILITIES[slug]
    vi = ABILITY_VI.get(slug, "")
    base = f"{a['display_name']} ({vi})" if vi else a["display_name"]
    return f"{base} [Ẩn]" if is_hidden else base


def fmt_all_abilities(mon_slug: str) -> str:
    p = ROSTER[mon_slug]
    return ", ".join(fmt_ability(ab["name"], ab["is_hidden"]) for ab in p["abilities"])


def fmt_stats_inline(mon_slug: str) -> str:
    bs = ROSTER[mon_slug]["base_stats"]
    return f"{bs['hp']}/{bs['atk']}/{bs['def']}/{bs['spa']}/{bs['spd']}/{bs['spe']} (BST {bs['bst']})"


def fmt_move_spec(move_slug: str, include_vi: bool = True) -> str:
    m = MOVES[move_slug]
    name = m["display_name"]
    if include_vi and move_slug in MOVE_VI:
        name = f"{name} ({MOVE_VI[move_slug]})"
    t = m["type"].title()
    cat = CAT_SHORT[m["category"]]
    if m["category"] == "status":
        pw = "—"
    elif m["power"] is None:
        pw = "Biến thiên"
    else:
        pw = str(m["power"])
    acc = "∞" if m["accuracy"] is None else f"{m['accuracy']}%"
    pp = str(m["pp"])
    return f"**{name}** [{t} • {cat} • Pow {pw} • Acc {acc} • PP {pp}]"


def fmt_tm_reward(tm_code: str, move_slug: str) -> str:
    assert tm_code in CANONICAL_60_TMS, f"Invalid non-canonical TM code: {tm_code}"
    assert CANONICAL_60_TMS[tm_code] == move_slug, (
        f"TM mismatch for {tm_code}: got '{move_slug}', expected '{CANONICAL_60_TMS[tm_code]}'"
    )
    m = MOVES[move_slug]
    vi = MOVE_VI.get(move_slug, "")
    label = f"{m['display_name']} ({vi})" if vi else m["display_name"]
    t = fmt_type(m["type"])
    cat = CAT_SHORT[m["category"]]
    if m["category"] == "status":
        pw = "—"
    elif m["power"] is None:
        pw = "Biến thiên"
    else:
        pw = str(m["power"])
    acc = "∞" if m["accuracy"] is None else f"{m['accuracy']}%"
    return f"`{tm_code}` **{label}** ({t} • {cat} • Pow {pw} • Acc {acc} • PP {m['pp']})"


def fmt_tutor_reward(move_slug: str) -> str:
    m = MOVES[move_slug]
    vi = MOVE_VI.get(move_slug, "")
    label = f"{m['display_name']} ({vi})" if vi else m["display_name"]
    t = fmt_type(m["type"])
    cat = CAT_SHORT[m["category"]]
    if m["category"] == "status":
        pw = "—"
    elif m["power"] is None:
        pw = "Biến thiên"
    else:
        pw = str(m["power"])
    acc = "∞" if m["accuracy"] is None else f"{m['accuracy']}%"
    return f"**Sách Truyền Chiêu (Move Tutor Scroll): {label}** ({t} • {cat} • Pow {pw} • Acc {acc} • PP {m['pp']})"


def compute_defensive_matchups(types: list[str]) -> dict[str, list[str]]:
    buckets: dict[str, list[str]] = {
        "x4": [],
        "x2": [],
        "x05": [],
        "x025": [],
        "x0": [],
    }
    for atk_type in TYPE_MATRIX:
        mult = 1.0
        for def_type in types:
            mult *= TYPE_MATRIX[atk_type][def_type]
        if mult == 4.0:
            buckets["x4"].append(atk_type)
        elif mult == 2.0:
            buckets["x2"].append(atk_type)
        elif mult == 0.5:
            buckets["x05"].append(atk_type)
        elif mult == 0.25:
            buckets["x025"].append(atk_type)
        elif mult == 0.0:
            buckets["x0"].append(atk_type)
    return buckets


def fmt_weaknesses(mon_slug: str) -> str:
    p = ROSTER[mon_slug]
    b = compute_defensive_matchups(p["types"])
    parts: list[str] = []
    if b["x4"]:
        parts.append("Yếu ×4.0: " + ", ".join(fmt_type(t) for t in b["x4"]))
    if b["x2"]:
        parts.append("Yếu ×2.0: " + ", ".join(fmt_type(t) for t in b["x2"]))
    if b["x0"]:
        parts.append("Miễn nhiễm ×0.0: " + ", ".join(fmt_type(t) for t in b["x0"]))
    return " ; ".join(parts) if parts else "Không có điểm yếu nổi bật"


def render_roster_table(entries: list[dict[str, Any]]) -> str:
    """Render an exact canonical Markdown table for a Trainer/Boss/Wild team.

    Each entry:
      {
        "mon": "onix",
        "lv": 14,
        "ability": "sturdy",
        "moves": ["tackle", "bind", "rock-tomb", "defense-curl"],
        "item": "Oran Berry" (optional),
        "note": "..." (optional)
      }
    """
    lines = [
        "| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |",
        "|---|---:|---|---|---|---|---|",
    ]
    for e in entries:
        slug = e["mon"]
        p = ROSTER[slug]
        valid_abs = {a["name"]: a["is_hidden"] for a in p["abilities"]}
        ab_slug = e["ability"]
        assert ab_slug in valid_abs, f"Ability '{ab_slug}' is NOT canonical for '{slug}' (valid: {list(valid_abs)})"
        ab_txt = fmt_ability(ab_slug, valid_abs[ab_slug])
        if e.get("item"):
            ab_txt += f"<br>*Cầm:* {e['item']}"
        moves_txt = "<br>".join(fmt_move_spec(mv) for mv in e["moves"])
        label = f"**{mon_name(slug)}** (`#{p['id']:03d}`)"
        if e.get("tag"):
            safe_tag = e["tag"].replace(" | ", " • ").replace("|", "•")
            label += f"<br>_{safe_tag}_"
        weak_txt = fmt_weaknesses(slug)
        if e.get("note"):
            safe_note = e["note"].replace(" | ", " • ").replace("|", "•")
            weak_txt += f"<br>*Chiến thuật:* {safe_note}"
        lines.append(
            f"| {label} | {e['lv']} | {fmt_types(p['types'])} | `{fmt_stats_inline(slug)}` | {ab_txt} | {moves_txt} | {weak_txt} |"
        )
    return "\n".join(lines)


def render_species_summary_table(mon_slugs: list[str], extra_notes: dict[str, str] | None = None) -> str:
    extra_notes = extra_notes or {}
    lines = [
        "| #ID | Pokémon | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại Chuẩn & Ẩn | Tỷ lệ Bắt | Chuỗi Tiến Hóa / Ghi chú |",
        "|---:|---|---|---|---|---:|---|",
    ]
    for slug in mon_slugs:
        p = ROSTER[slug]
        evo = " ; ".join(p["evolution_chain"])
        if slug in extra_notes:
            evo = f"{extra_notes[slug]}<br>*Chuỗi gốc:* `{evo}`"
        else:
            evo = f"`{evo}`"
        lines.append(
            f"| `#{p['id']:03d}` | **{mon_name(slug)}** | {fmt_types(p['types'])} | `{fmt_stats_inline(slug)}` | {fmt_all_abilities(slug)} | `{p['capture_rate']}` | {evo} |"
        )
    return "\n".join(lines)
