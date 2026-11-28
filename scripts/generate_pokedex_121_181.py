"""Generate e:\\Project\\Pokemon\\docs\\plan\\06_pokedex_121_181.md with 100% JSON-verified canonical data."""

from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

from pokedex_121_181_expansion import EXPANSION_META
from pokedex_121_181_kanto import KANTO_META

DATA_DIR = Path(r"e:\Project\Pokemon\docs\plan\data")
OUT_PATH = Path(r"e:\Project\Pokemon\docs\plan\06_pokedex_121_181.md")

EXPECTED_IDS = list(range(121, 152)) + [
    169, 182, 186, 196, 197, 208, 212, 230, 233, 242,
    248, 282, 359, 376, 445, 448, 462, 464, 465, 466,
    467, 470, 471, 474, 658, 700, 778, 887, 900, 979,
]

TYPE_VN: dict[str, tuple[str, str]] = {
    "normal": ("Normal", "Thường"),
    "fire": ("Fire", "Lửa"),
    "water": ("Water", "Nước"),
    "grass": ("Grass", "Cỏ"),
    "electric": ("Electric", "Điện"),
    "ice": ("Ice", "Băng"),
    "fighting": ("Fighting", "Giác đấu"),
    "poison": ("Poison", "Độc"),
    "ground": ("Ground", "Đất"),
    "flying": ("Flying", "Bay"),
    "psychic": ("Psychic", "Siêu linh"),
    "bug": ("Bug", "Côn trùng"),
    "rock": ("Rock", "Đá"),
    "ghost": ("Ghost", "Ma"),
    "dragon": ("Dragon", "Rồng"),
    "dark": ("Dark", "Bóng tối"),
    "steel": ("Steel", "Thép"),
    "fairy": ("Fairy", "Tiên"),
}

CAT_VN: dict[str, str] = {
    "physical": "Vật lý",
    "special": "Đặc biệt",
    "status": "Trạng thái",
}

GROWTH_VN: dict[str, str] = {
    "slow": "Slow — Chậm (1.250.000 EXP ở Lv.100)",
    "medium-slow": "Medium-Slow — Trung bình Chậm (1.059.860 EXP ở Lv.100)",
    "medium": "Medium-Fast — Trung bình (1.000.000 EXP ở Lv.100)",
    "fast": "Fast — Nhanh (800.000 EXP ở Lv.100)",
    "erratic": "Erratic — Đột biến (600.000 EXP ở Lv.100)",
    "fluctuating": "Fluctuating — Biến thiên (1.640.000 EXP ở Lv.100)",
}

# Exact Vietnamese localization matching abilities_database.json mechanics for all 83 abilities used by the 61 species
ABILITY_VN: dict[str, tuple[str, str]] = {
    "adaptability": ("Thích Nghi", "Tăng hệ số sát thương cùng hệ (STAB) từ 1.5× lên 2.0×."),
    "analytic": ("Phân Tích", "Tăng 1.3× sức mạnh chiêu thức khi người dùng ra đòn sau mục tiêu (hoặc khi địch đổi người)."),
    "anger-point": ("Điểm Phẫn Nộ", "Tăng ATK lên tối đa +6 bậc ngay lập tức khi nhận một đòn Chí mạng."),
    "anticipation": ("Dự Cảm", "Cảnh báo ngay khi vào sân nếu đối thủ sở hữu chiêu siêu hiệu quả, Self-Destruct, Explosion hoặc chiêu OHKO."),
    "battle-armor": ("Giáp Chiến Đấu", "Chặn hoàn toàn các đòn đánh Chí mạng từ đối thủ."),
    "chlorophyll": ("Diệp Lục", "Nhân đôi tốc độ (SPD) dưới thời tiết Nắng gắt."),
    "clear-body": ("Cơ Thể Trong Suốt", "Ngăn chặn đối phương làm giảm bất kỳ chỉ số chiến đấu nào của Pokémon này."),
    "cursed-body": ("Thân Thể Bị Nguyền", "Có 30% xác suất khóa (Disable) chiêu thức vừa đánh trúng Pokémon này."),
    "cute-charm": ("Duyên Dáng", "Có 30% xác suất gây Mê hoặc (Infatuation) cho đối thủ đánh đòn tiếp xúc."),
    "damp": ("Ẩm Ướt", "Ngăn chặn Self-Destruct, Explosion và Nội tại Aftermath kích hoạt trên toàn sân đấu."),
    "defiant": ("Bất Khuất", "Tăng ngay +2 bậc ATK mỗi khi bị đối phương làm giảm bất kỳ chỉ số nào."),
    "disguise": ("Ngụy Trang", "Hóa giải hoàn toàn sát thương của đòn tấn công đầu tiên đánh trúng Pokémon này."),
    "download": ("Tải Dữ Liệu", "Khi vào sân, tăng +1 ATK nếu DEF địch thấp hơn SpD, hoặc tăng +1 SpA nếu DEF địch lớn hơn hoặc bằng SpD."),
    "drizzle": ("Mưa Phùn", "Tự động triệu hồi thời tiết Mưa ngay khi bước vào sân đấu."),
    "dry-skin": ("Da Khô", "Hấp thụ đòn hệ Water để hồi 1/4 HP tối đa và hồi 1/8 HP mỗi lượt dưới Mưa; nhận 1.25× sát thương Fire và mất 1/8 HP mỗi lượt dưới Nắng gắt."),
    "filter": ("Lọc Sát Thương", "Giảm 1/4 (25%) sát thương nhận vào từ các đòn đánh siêu hiệu quả."),
    "flame-body": ("Cơ Thể Bốc Cháy", "Có 30% gây Bỏng đối thủ dùng đòn tiếp xúc (và giảm nửa bước ấp Trứng ngoài bản đồ)."),
    "flash-fire": ("Hấp Thụ Lửa", "Miễn nhiễm hoàn toàn đòn hệ Fire; sau khi chặn được đòn Fire, chiêu hệ Fire của bản thân tăng 1.5× sát thương."),
    "forewarn": ("Cảnh Báo Trước", "Tiết lộ chiêu thức có sức mạnh cao nhất của đối phương ngay khi bước vào sân."),
    "gluttony": ("Phàm Ăn", "Cho phép ăn sớm các Quả Berry kích hoạt theo ngưỡng máu thấp ngay khi HP xuống dưới 50%."),
    "guts": ("Ý Chí Thép", "Tăng 1.5× ATK khi mắc trạng thái xấu chính (Bỏng, Độc, Tê liệt, Ngủ) và bỏ qua hiệu ứng giảm ATK của Bỏng."),
    "healer": ("Người Chữa Lành", "Có 30% xác suất chữa khỏi trạng thái xấu chính cho mỗi đồng minh kề bên sau mỗi lượt."),
    "hydration": ("Dưỡng Ẩm", "Tự động chữa sạch mọi trạng thái xấu chính vào cuối mỗi lượt khi trời đang Mưa."),
    "hyper-cutter": ("Kìm Sắc Bén", "Ngăn đối phương làm giảm chỉ số ATK của Pokémon này."),
    "ice-body": ("Cơ Thể Băng", "Hồi 1/16 HP tối đa mỗi cuối lượt dưới Tuyết/Mưa đá và miễn sát thương Mưa đá."),
    "illuminate": ("Phát Sáng", "Tăng gấp đôi tỷ lệ chạm trán Pokémon hoang dã ngoài bản đồ."),
    "immunity": ("Miễn Dịch", "Miễn nhiễm hoàn toàn với trạng thái Trúng độc và Độc nặng."),
    "imposter": ("Kẻ Mạo Danh", "Tự động kích hoạt Transform biến hình thành đối thủ ngay khi vừa bước vào sân."),
    "infiltrator": ("Xâm Nhập", "Đòn đánh bỏ qua hoàn toàn Reflect, Light Screen, Safeguard, Mist và Substitute."),
    "inner-focus": ("Tập Trung Nội Tâm", "Miễn nhiễm hoàn toàn trạng thái Chùn bước (Flinch)."),
    "intimidate": ("Hăm Dọa", "Giảm -1 bậc ATK của tất cả đối phương ngay khi bước vào sân đấu."),
    "justified": ("Chính Nghĩa", "Tăng +1 bậc ATK mỗi khi nhận sát thương từ chiêu thức hệ Dark."),
    "leaf-guard": ("Lá Chắn Lá", "Miễn nhiễm mọi trạng thái xấu chính dưới thời tiết Nắng gắt."),
    "light-metal": ("Kim Loại Nhẹ", "Giảm một nửa trọng lượng cơ thể Pokémon."),
    "lightning-rod": ("Cột Thu Lôi", "Hút mọi đòn hệ Electric đơn mục tiêu về mình, miễn nhiễm sát thương và tăng +1 bậc SpA."),
    "limber": ("Mềm Dẻo", "Miễn nhiễm hoàn toàn trạng thái Tê liệt."),
    "magic-bounce": ("Phản Xạ Phép Thuật", "Phản ngược hầu hết chiêu Trạng thái (bẫy sân, gây trạng thái, Taunt) trả về chính kẻ thi triển."),
    "magnet-pull": ("Lực Hút Nam Châm", "Giam giữ Pokémon hệ Steel của đối phương, ngăn không cho bỏ chạy hoặc đổi ra khỏi sân."),
    "marvel-scale": ("Vảy Kỳ Diệu", "Tăng 1.5× DEF khi mắc trạng thái xấu chính."),
    "mold-breaker": ("Phá Khuôn", "Bỏ qua mọi Nội tại phòng thủ hoặc cản trở chiêu thức của mục tiêu khi tấn công."),
    "motor-drive": ("Động Cơ Điện", "Hấp thụ và miễn nhiễm đòn hệ Electric, đồng thời tăng ngay +1 bậc SPD."),
    "moxie": ("Hăng Máu", "Tăng +1 bậc ATK mỗi khi hạ gục một Pokémon trên sân."),
    "multiscale": ("Vảy Đa Tầng", "Giảm một nửa (50%) mọi sát thương nhận vào khi HP đang ở mức đầy 100%."),
    "natural-cure": ("Chữa Lành Tự Nhiên", "Tự động chữa sạch mọi trạng thái xấu chính ngay khi đổi ra khỏi sân."),
    "oblivious": ("Vô Tư", "Miễn nhiễm trạng thái Mê hoặc và bảo vệ khỏi chiêu Captivate."),
    "pixilate": ("Tiên Hóa", "Chuyển mọi chiêu hệ Normal thành hệ Fairy và tăng mạnh uy lực thêm 1.3× (theo chuẩn dữ liệu gốc)."),
    "pressure": ("Áp Lực", "Làm mọi chiêu thức nhắm vào Pokémon này tiêu tốn thêm +1 PP (tổng 2 PP mỗi lần dùng)."),
    "protean": ("Biến Hóa", "Đổi Hệ của bản thân thành đúng Hệ của chiêu thức chuẩn bị thi triển."),
    "quick-feet": ("Bước Chân Chớp", "Tăng 1.5× SPD khi mắc trạng thái xấu chính (bỏ qua hiệu ứng giảm tốc của Tê liệt)."),
    "rattled": ("Hoảng Loạn", "Tăng +1 bậc SPD mỗi khi trúng đòn hệ Dark, Ghost hoặc Bug."),
    "reckless": ("Liều Lĩnh", "Tăng 1.2× sức mạnh các chiêu thức có sát thương phản đòn (Recoil)."),
    "regenerator": ("Tái Sinh", "Hồi ngay 1/3 HP tối đa mỗi khi đổi ra khỏi sân đấu."),
    "rock-head": ("Đầu Đá", "Bảo vệ hoàn toàn khỏi sát thương phản đòn (Recoil) từ các chiêu như Double-Edge, Head Smash."),
    "rough-skin": ("Da Nhám", "Gây sát thương phản lại bằng 1/8 HP tối đa cho kẻ tấn công bằng đòn tiếp xúc."),
    "run-away": ("Tháo Chạy", "Đảm bảo 100% chạy thoát thành công khỏi mọi trận đấu Pokémon hoang dã."),
    "sand-stream": ("Dòng Bão Cát", "Tự động triệu hồi thời tiết Bão Cát ngay khi bước vào sân đấu."),
    "sand-veil": ("Màn Cát", "Tăng né tránh lên 1.25× trong Bão Cát và miễn sát thương Bão Cát."),
    "serene-grace": ("Ân Sủng Thanh Cao", "Nhân đôi xác suất kích hoạt mọi hiệu ứng phụ của chiêu thức."),
    "sharpness": ("Sắc Bén", "Cường hóa mạnh (×1.5) sát thương của tất cả các chiêu thức dạng cắt/chém (Slicing Moves)."),
    "shed-skin": ("Lột Da", "Có 33% xác suất tự chữa sạch trạng thái xấu chính vào cuối mỗi lượt."),
    "sheer-force": ("Sức Mạnh Tuyệt Đối", "Tăng 1.3× sức mạnh các chiêu có hiệu ứng phụ nhưng vô hiệu hóa hiệu ứng phụ đó."),
    "shell-armor": ("Giáp Vỏ Sò", "Chặn hoàn toàn các đòn đánh Chí mạng từ đối thủ."),
    "sniper": ("Xạ Thủ", "Cường hóa sát thương đòn Chí mạng vượt trội hơn hẳn bình thường."),
    "snow-cloak": ("Áo Choàng Tuyết", "Tăng né tránh lên 1.25× dưới Tuyết/Mưa đá và miễn sát thương Mưa đá."),
    "solid-rock": ("Đá Rắn Chắc", "Giảm 1/4 (25%) sát thương nhận vào từ các đòn đánh siêu hiệu quả."),
    "soundproof": ("Cách Âm", "Miễn nhiễm hoàn toàn trước tất cả các chiêu thức dạng âm thanh."),
    "static": ("Tĩnh Điện", "Có 30% xác suất gây Tê liệt cho kẻ tấn công bằng đòn tiếp xúc."),
    "steadfast": ("Kiên Định", "Tăng +1 bậc SPD mỗi khi bị đối thủ làm Chùn bước (Flinch)."),
    "sturdy": ("Vững Chãi", "Không thể bị hạ trong 1 hit từ đầy HP (còn lại đúng 1 HP) và miễn nhiễm hoàn toàn chiêu OHKO."),
    "super-luck": ("Siêu May Mắn", "Tăng +1 bậc tỷ lệ Chí mạng cho toàn bộ chiêu thức tấn công."),
    "swarm": ("Bầy Đàn", "Tăng 1.5× sát thương các chiêu hệ Bug khi HP xuống mức 1/3 tối đa hoặc thấp hơn."),
    "swift-swim": ("Bơi Nhanh", "Nhân đôi tốc độ (SPD) khi thời tiết đang có Mưa."),
    "synchronize": ("Đồng Bộ", "Truyền ngược trạng thái Bỏng, Tê liệt hoặc Độc vừa nhận sang chính đối thủ gây ra."),
    "technician": ("Kỹ Thuật Viên", "Tăng 1.5× sức mạnh mọi chiêu thức có chỉ số Sức mạnh gốc từ 60 trở xuống."),
    "telepathy": ("Thần Giao Cách Cảm", "Miễn nhiễm sát thương từ các chiêu diện rộng của đồng minh trong Đấu đôi."),
    "thick-fat": ("Mỡ Dày", "Giảm một nửa (50%) sát thương nhận vào từ các chiêu thức hệ Fire và Ice."),
    "torrent": ("Thác Lũ", "Tăng 1.5× sát thương các chiêu hệ Water khi HP xuống mức 1/3 tối đa hoặc thấp hơn."),
    "trace": ("Sao Chép", "Sao chép Nội tại của một đối thủ trên sân ngay khi vừa ra trận."),
    "unnerve": ("Căng Thẳng", "Ngăn cản đối phương ăn bất kỳ Quả Berry nào đang cầm trên người."),
    "vital-spirit": ("Tinh Thần Sục Sôi", "Miễn nhiễm hoàn toàn với trạng thái Ngủ (Sleep)."),
    "volt-absorb": ("Hấp Thụ Điện", "Miễn nhiễm đòn hệ Electric và hồi lại 1/4 HP tối đa khi bị đánh trúng."),
    "water-absorb": ("Hấp Thụ Nước", "Miễn nhiễm đòn hệ Water và hồi lại 1/4 HP tối đa khi bị đánh trúng."),
    "weak-armor": ("Giáp Yếu", "Khi trúng đòn Vật lý, giảm -1 bậc DEF nhưng tăng mạnh tốc độ (SPD)."),
}

# 17 Regional Forms explicitly specified in requirements (9 Alolan + 6 Galarian + 2 Hisuian)
REGIONAL_FORMS: list[dict[str, Any]] = [
    {
        "dex": "#026",
        "name": "Alolan Raichu",
        "region": "Alola",
        "orig_type": "Electric",
        "new_type": "Electric / Psychic",
        "stats": (60, 85, 50, 95, 85, 110, 485),
        "abilities": "Surge Surfer / Không có (Ẩn)",
        "unlock": "Dùng **Thunder Stone** lên Pikachu khi đang đứng tại **Bãi biển Nhiệt đới Resort Gorgeous (Five Island)** hoặc trao đổi với Du khách Alola tại **Vermilion Harbor**.",
    },
    {
        "dex": "#028",
        "name": "Alolan Sandslash",
        "region": "Alola",
        "orig_type": "Ground",
        "new_type": "Ice / Steel",
        "stats": (75, 100, 120, 25, 65, 65, 450),
        "abilities": "Snow Cloak / Slush Rush (Ẩn)",
        "unlock": "Bắt **Alolan Sandshrew** tại khu vực băng sâu **Icefall Cave B2F (Four Island)** trong Sự kiện Bão Tuyết rồi dùng **Ice Stone** để tiến hóa.",
    },
    {
        "dex": "#038",
        "name": "Alolan Ninetales",
        "region": "Alola",
        "orig_type": "Fire",
        "new_type": "Ice / Fairy",
        "stats": (73, 67, 75, 81, 100, 109, 505),
        "abilities": "Snow Cloak / Snow Warning (Ẩn)",
        "unlock": "Đổi Vulpix Kanto lấy **Alolan Vulpix** từ Nhà nghiên cứu Alola tại **Cinnabar Lab** hoặc săn trong **Raid 5 Sao Động Băng Seafoam**, sau đó dùng **Ice Stone** tiến hóa.",
    },
    {
        "dex": "#051",
        "name": "Alolan Dugtrio",
        "region": "Alola",
        "orig_type": "Ground",
        "new_type": "Ground / Steel",
        "stats": (35, 100, 60, 50, 70, 110, 425),
        "abilities": "Sand Veil, Tangling Hair / Sand Force (Ẩn)",
        "unlock": "Trao đổi Diglett Kanto với Thợ mỏ Alola tại lối ra **Diglett's Cave (Route 11)** để nhận Alolan Diglett rồi luyện lên **Lv.26**, hoặc săn tại **Treasure Beach (One Island)**.",
    },
    {
        "dex": "#053",
        "name": "Alolan Persian",
        "region": "Alola",
        "orig_type": "Normal",
        "new_type": "Dark",
        "stats": (65, 60, 60, 75, 65, 115, 440),
        "abilities": "Fur Coat, Technician / Rattled (Ẩn)",
        "unlock": "Nhận **Alolan Meowth** từ Quý bà Selphy sau nhiệm vụ giải cứu tại **Resort Gorgeous (Five Island)** rồi nâng **Độ thân thiết ≥ 160** để tiến hóa.",
    },
    {
        "dex": "#076",
        "name": "Alolan Golem",
        "region": "Alola",
        "orig_type": "Rock / Ground",
        "new_type": "Rock / Electric",
        "stats": (80, 120, 130, 55, 65, 45, 495),
        "abilities": "Magnet Pull, Sturdy / Galvanize (Ẩn)",
        "unlock": "Bắt **Alolan Geodude / Graveler** trong Sự kiện Bão Từ Trường tại **Rock Tunnel Hậu truyện** hoặc trao đổi tại **Vermilion City**, sau đó dùng **Link Cable** (hoặc Trao đổi) để tiến hóa.",
    },
    {
        "dex": "#089",
        "name": "Alolan Muk",
        "region": "Alola",
        "orig_type": "Poison",
        "new_type": "Poison / Dark",
        "stats": (105, 105, 75, 65, 100, 50, 500),
        "abilities": "Poison Touch, Gluttony / Power of Alchemy (Ẩn)",
        "unlock": "Trao đổi Grimer Kanto lấy **Alolan Grimer** tại **Nhà máy Tái chế Cinnabar / Celadon** rồi luyện lên **Lv.38**, hoặc săn trong **Raid 4 Sao Bãi Độc Five Island**.",
    },
    {
        "dex": "#103",
        "name": "Alolan Exeggutor",
        "region": "Alola",
        "orig_type": "Grass / Psychic",
        "new_type": "Grass / Dragon",
        "stats": (95, 105, 85, 125, 75, 45, 530),
        "abilities": "Frisk / Harvest (Ẩn)",
        "unlock": "Dùng **Leaf Stone** lên Exeggcute khi đang ở **Bãi Cọ Nhiệt đới Kindle Road (One Island)** hoặc săn hoang dã hiếm tại **Bond Bridge (Three Island)** lúc trời Nắng gắt.",
    },
    {
        "dex": "#105",
        "name": "Alolan Marowak",
        "region": "Alola",
        "orig_type": "Ground",
        "new_type": "Fire / Ghost",
        "stats": (60, 80, 110, 50, 80, 45, 425),
        "abilities": "Cursed Body, Lightning Rod / Rock Head (Ẩn)",
        "unlock": "Luyện **Cubone lên Lv.28 vào Ban đêm (20:00–04:59)** ngay tại sườn núi lửa **Mt. Ember (One Island)** hoặc tầng đỉnh **Pokémon Tower (Lavender Town)**.",
    },
    {
        "dex": "#078",
        "name": "Galarian Rapidash",
        "region": "Galar",
        "orig_type": "Fire",
        "new_type": "Psychic / Fairy",
        "stats": (65, 100, 70, 80, 80, 105, 500),
        "abilities": "Run Away, Pastel Veil / Anticipation (Ẩn)",
        "unlock": "Săn **Galarian Ponyta** trong Sự kiện Sương Mù Hồng tại **Berry Forest (Three Island)** rồi luyện lên **Lv.40**, hoặc hạ **Raid 5 Sao Rừng Kỳ Lân**.",
    },
    {
        "dex": "#080",
        "name": "Galarian Slowbro",
        "region": "Galar",
        "orig_type": "Water / Psychic",
        "new_type": "Poison / Psychic",
        "stats": (95, 100, 95, 100, 70, 30, 490),
        "abilities": "Quick Draw, Own Tempo / Regenerator (Ẩn)",
        "unlock": "Bắt **Galarian Slowpoke** tại bãi biển **Four Island** rồi dùng vật phẩm **Galarica Cuff** (chế tác từ 8 Nhành Galarica nhặt dọc bờ biển Quần đảo Sevii).",
    },
    {
        "dex": "#110",
        "name": "Galarian Weezing",
        "region": "Galar",
        "orig_type": "Poison",
        "new_type": "Poison / Fairy",
        "stats": (65, 90, 120, 85, 70, 60, 490),
        "abilities": "Levitate, Neutralizing Gas / Misty Surge (Ẩn)",
        "unlock": "Luyện **Koffing lên Lv.35** tại khu công nghiệp sạch **Saffron Power Station / Celadon Conservatory** (khi đang kích hoạt Hương Sương Mù) hoặc săn tại **Raid 5 Sao Nhà Máy Lọc Khí**.",
    },
    {
        "dex": "#144",
        "name": "Galarian Articuno",
        "region": "Galar",
        "orig_type": "Ice / Flying",
        "new_type": "Psychic / Flying",
        "stats": (90, 85, 85, 125, 100, 95, 580),
        "abilities": "Competitive / Không có (Ẩn)",
        "unlock": "**Sự kiện Chim Du mục Galar (Hậu truyện)**: Mở khóa sau khi bắt xong Articuno Kanto; bay du mục trên bầu trời **Seafoam & Four Island** (Lv.70, dùng bản sao phân thân cần đoán đúng bản thật để vào chiến đấu).",
    },
    {
        "dex": "#145",
        "name": "Galarian Zapdos",
        "region": "Galar",
        "orig_type": "Electric / Flying",
        "new_type": "Fighting / Flying",
        "stats": (90, 125, 90, 85, 90, 100, 580),
        "abilities": "Defiant / Không có (Ẩn)",
        "unlock": "**Sự kiện Chim Du mục Galar (Hậu truyện)**: Mở khóa sau khi bắt xong Zapdos Kanto; chạy siêu tốc dọc **Route 16–18 (Cycling Road) & Kindle Road** (Lv.70, cần dùng xe đạp Mach Bike đuổi kịp để khiêu chiến).",
    },
    {
        "dex": "#146",
        "name": "Galarian Moltres",
        "region": "Galar",
        "orig_type": "Fire / Flying",
        "new_type": "Dark / Flying",
        "stats": (90, 85, 90, 100, 125, 90, 580),
        "abilities": "Berserk / Không có (Ẩn)",
        "unlock": "**Sự kiện Chim Du mục Galar (Hậu truyện)**: Mở khóa sau khi bắt xong Moltres Kanto; lượn quanh **Mt. Ember, Five Island & Seven Island** vào Ban đêm (Lv.70, chủ động lao thẳng vào người chơi khi lại gần).",
    },
    {
        "dex": "#059",
        "name": "Hisuian Arcanine",
        "region": "Hisui",
        "orig_type": "Fire",
        "new_type": "Fire / Rock",
        "stats": (95, 115, 80, 95, 80, 90, 555),
        "abilities": "Intimidate, Flash Fire / Rock Head (Ẩn)",
        "unlock": "Thu phục **Hisuian Growlithe** trong **Khe nứt Thời không Cổ đại (Space-Time Distortion)** tại **Mt. Ember Summit (One Island)** rồi dùng **Fire Stone** tiến hóa.",
    },
    {
        "dex": "#101",
        "name": "Hisuian Electrode",
        "region": "Hisui",
        "orig_type": "Electric",
        "new_type": "Electric / Grass",
        "stats": (60, 50, 70, 80, 80, 150, 490),
        "abilities": "Soundproof, Static / Aftermath (Ẩn)",
        "unlock": "Bắt **Hisuian Voltorb** trong **Khe nứt Thời không Cổ đại** tại **Power Plant / Pattern Bush (Six Island)** rồi dùng **Leaf Stone** để tiến hóa.",
    },
]

# 15 Iconic Mega Evolutions across the 181 roster (every stat sum verified == base_bst + 100!)
MEGA_EVOLUTIONS: list[dict[str, Any]] = [
    {
        "id": 3,
        "name": "Mega Venusaur",
        "stone": "Venusaurite",
        "type_change": "Grass / Poison (Giữ nguyên)",
        "ability_change": "Overgrow / Chlorophyll → **Thick Fat** (Mỡ Dày — giảm 50% sát thương Fire và Ice!)",
        "mega_stats": (80, 100, 123, 122, 120, 80, 625),
        "unlock": "Quà của Giáo sư Oak sau khi mở khóa Mega Ring (nếu chọn Bulbasaur) hoặc mua tại Cửa hàng Đá Quý **Cinnabar / Battle Tower**.",
        "role": "Pháo đài phòng ngự hỗn hợp siêu bền bỉ, xóa bỏ 2 điểm yếu lớn nhất là Fire và Ice.",
    },
    {
        "id": 6,
        "name": "Mega Charizard X",
        "stone": "Charizardite X",
        "type_change": "Fire / Flying → **Fire / Dragon** (Bỏ điểm yếu ×4 Rock!)",
        "ability_change": "Blaze / Solar Power → **Tough Claws** (Vuốt Cứng — tăng 1.3× mọi đòn tiếp xúc!)",
        "mega_stats": (78, 130, 111, 130, 85, 100, 634),
        "unlock": "Nhận tại **Phòng thí nghiệm Oak** hoặc phần thưởng đánh bại Rematch **Red / Lance** tại Đỉnh Indigo.",
        "role": "Dragon Dance Physical Sweeper huyền thoại với Flare Blitz và Dragon Claw được cường hóa cực đại.",
    },
    {
        "id": 6,
        "name": "Mega Charizard Y",
        "stone": "Charizardite Y",
        "type_change": "Fire / Flying (Giữ nguyên)",
        "ability_change": "Blaze / Solar Power → **Drought** (Hạn Hán — tự triệu hồi Nắng gắt ngay khi tiến hóa Mega!)",
        "mega_stats": (78, 104, 78, 159, 115, 100, 634),
        "unlock": "Nhận tại **Đỉnh Mt. Ember (One Island)** sau khi thu phục Moltres hoặc đổi tại Battle Tower.",
        "role": "Pháo đài tấn công Đặc biệt SpA 159 dưới Nắng gắt, bắn Fire Blast hủy diệt và Solar Beam không cần chờ nạp.",
    },
    {
        "id": 9,
        "name": "Mega Blastoise",
        "stone": "Blastoisinite",
        "type_change": "Water (Giữ nguyên)",
        "ability_change": "Torrent / Rain Dish → **Mega Launcher** (Pháo Kích Siêu Cấp — tăng 1.5× đòn dạng Pulse & Aura!)",
        "mega_stats": (79, 103, 120, 135, 115, 78, 630),
        "unlock": "Nhận tại **S.S. Anne Pier / Seafoam Shrine** hoặc đổi thưởng tại Battle Tower.",
        "role": "Pháo hạm Shell Smash / Special Wallbreaker với Water Pulse, Dark Pulse, Aura Sphere và Dragon Pulse siêu uy lực.",
    },
    {
        "id": 94,
        "name": "Mega Gengar",
        "stone": "Gengarite",
        "type_change": "Ghost / Poison (Giữ nguyên)",
        "ability_change": "Cursed Body → **Shadow Tag** (Dấu Ấn Bóng Đêm — khóa chân mọi đối thủ không phải Ghost!)",
        "mega_stats": (60, 65, 80, 170, 95, 130, 600),
        "unlock": "Phần thưởng đánh bại Rematch **Agatha (Elite Four)** hoặc khám phá tầng bí mật **Pokémon Tower**.",
        "role": "Sát thủ Trapper SpA 170 / SPD 130 khét tiếng với combo Shadow Tag + Perish Song hoặc Sludge Wave + Shadow Ball.",
    },
    {
        "id": 130,
        "name": "Mega Gyarados",
        "stone": "Gyaradosite",
        "type_change": "Water / Flying → **Water / Dark** (Bỏ điểm yếu ×4 Electric!)",
        "ability_change": "Intimidate / Moxie → **Mold Breaker** (Phá Khuôn — đánh xuyên Sturdy, Levitate, Disguise!)",
        "mega_stats": (95, 155, 109, 70, 130, 81, 640),
        "unlock": "Nhặt tại hồ sâu **Cape Brink (Two Island)** sau sự kiện Red Gyarados hoặc thắng Rematch **Misty**.",
        "role": "Chiến thần Dragon Dance ATK 155 / SpD 130 đánh xuyên mọi Nội tại phòng thủ (cả Mimikyu Disguise và Multiscale).",
    },
    {
        "id": 142,
        "name": "Mega Aerodactyl",
        "stone": "Aerodactylite",
        "type_change": "Rock / Flying (Giữ nguyên)",
        "ability_change": "Rock Head / Pressure → **Tough Claws** (Vuốt Cứng — tăng 1.3× đòn tiếp xúc!)",
        "mega_stats": (80, 135, 85, 70, 95, 150, 615),
        "unlock": "Phần thưởng từ Viện trưởng **Pewter Museum of Science** sau khi đăng ký đủ 3 Hóa thạch Kanto.",
        "role": "Siêu sát thủ tốc độ **SPD 150** (nhanh hơn cả Dragapult!), chuyên áp đảo bằng Dual Wingbeat, Crunch và Elemental Fangs.",
    },
    {
        "id": 150,
        "name": "Mega Mewtwo X",
        "stone": "Mewtwonite X",
        "type_change": "Psychic → **Psychic / Fighting** (Thêm STAB Giác đấu!)",
        "ability_change": "Pressure / Unnerve → **Steadfast** (Kiên Định — tăng +1 SPD khi bị Chùn bước)",
        "mega_stats": (106, 190, 100, 154, 100, 130, 780),
        "unlock": "Phần thưởng tối thượng tại **Cerulean Cave B1F (Rương Bí mật)** sau khi thắng Tháp Thử thách Siêu cấp.",
        "role": "Quái vật tấn công Vật lý sở hữu **ATK 190 cao nhất toàn bộ thế giới Pokémon** cùng BST 780 ngang tầm Thần sáng tạo.",
    },
    {
        "id": 150,
        "name": "Mega Mewtwo Y",
        "stone": "Mewtwonite Y",
        "type_change": "Psychic (Giữ nguyên)",
        "ability_change": "Pressure / Unnerve → **Insomnia** (Mất Ngủ — miễn nhiễm hoàn toàn trạng thái Ngủ)",
        "mega_stats": (106, 150, 70, 194, 120, 140, 780),
        "unlock": "Phần thưởng tối thượng tại **Phòng thí nghiệm Pokémon Mansion B1F (Tủ Hồ sơ Bí mật)** sau khi thu phục Mewtwo.",
        "role": "Thần lực Đặc biệt tối thượng với **SpA 194 cao nhất mọi thời đại** và SPD 140 nghiền nát mọi Boss bằng Psystrike.",
    },
    {
        "id": 212,
        "name": "Mega Scizor",
        "stone": "Scizorite",
        "type_change": "Bug / Steel (Giữ nguyên)",
        "ability_change": "Technician (Giữ nguyên Technician trên nền DEF 140 / ATK 150!)",
        "mega_stats": (70, 150, 140, 65, 100, 75, 600),
        "unlock": "Nhặt tại **Lò Rèn Five Island** hoặc đổi bằng 64 BP tại **Battle Tower (Seven Island)**.",
        "role": "Pháo đài công thủ hoàn hảo DEF 140 / ATK 150 kết hợp Roost + Swords Dance + Technician Bullet Punch.",
    },
    {
        "id": 248,
        "name": "Mega Tyranitar",
        "stone": "Tyranitarite",
        "type_change": "Rock / Dark (Giữ nguyên)",
        "ability_change": "Sand Stream (Giữ nguyên — tái kích hoạt Bão Cát thêm lần nữa khi hóa Mega!)",
        "mega_stats": (100, 164, 150, 95, 120, 71, 700),
        "unlock": "Hạ gục Boss **Raid 6 Sao Đỉnh Hẻm Núi (Sevault Canyon)** hoặc đổi bằng 64 BP tại Battle Tower.",
        "role": "Bá chủ BST 700 với chỉ số phòng thủ 100/150/120 (×1.5 SpD dưới Bão Cát) và ATK 164 bất khả chiến bại.",
    },
    {
        "id": 282,
        "name": "Mega Gardevoir",
        "stone": "Gardevoirite",
        "type_change": "Psychic / Fairy (Giữ nguyên)",
        "ability_change": "Trace / Synchronize → **Pixilate** (Tiên Hóa — chuyển Hyper Voice thành hệ Fairy ×1.3!)",
        "mega_stats": (68, 85, 65, 165, 135, 100, 618),
        "unlock": "Hoàn thành nhiệm vụ **Rừng Sương Mù Berry Forest (Three Island)** hoặc đổi bằng 64 BP tại Battle Tower.",
        "role": "Nữ hoàng phá tường Đặc biệt với SpA 165 và Pixilate Hyper Voice xuyên Substitute quét sạch cả Đấu đơn lẫn Đấu đôi.",
    },
    {
        "id": 376,
        "name": "Mega Metagross",
        "stone": "Metagrossite",
        "type_change": "Steel / Psychic (Giữ nguyên)",
        "ability_change": "Clear Body → **Tough Claws** (Vuốt Cứng — tăng 1.3× Meteor Mash, Zen Headbutt, Ice Punch!)",
        "mega_stats": (80, 145, 150, 105, 110, 110, 700),
        "unlock": "Phần thưởng đánh bại **Khách mời Nhà Vô địch Steven** tại **Battle Tower Seven Island**.",
        "role": "Siêu chiến hạm BST 700 kết hợp tốc độ SPD 110, độ cứng 80/150/110 và sức càn quét Tough Claws khủng khiếp.",
    },
    {
        "id": 445,
        "name": "Mega Garchomp",
        "stone": "Garchompite",
        "type_change": "Dragon / Ground (Giữ nguyên)",
        "ability_change": "Sand Veil / Rough Skin → **Sand Force** (Sức Mạnh Cát — tăng 1.3× đòn Ground, Rock, Steel dưới Bão Cát!)",
        "mega_stats": (108, 170, 115, 120, 95, 92, 700),
        "unlock": "Phần thưởng đánh bại **Khách mời Nhà Vô địch Cynthia** tại **Đỉnh Tanoby Ruins (Seven Island)**.",
        "role": "Cỗ máy phá hủy tường Mixed Wallbreaker với ATK 170 và SpA 120, đặc biệt hủy diệt khi đi cùng Tyranitar Bão Cát.",
    },
    {
        "id": 448,
        "name": "Mega Lucario",
        "stone": "Lucarionite",
        "type_change": "Fighting / Steel (Giữ nguyên)",
        "ability_change": "Inner Focus / Justified → **Adaptability** (Thích Nghi — tăng STAB Fighting & Steel lên **2.0×**!)",
        "mega_stats": (70, 145, 88, 140, 70, 112, 625),
        "unlock": "Phần thưởng vượt chuỗi 10 trận thắng liên tiếp tại **Fighting Dojo Grandmaster Challenge (Saffron City)**.",
        "role": "Sát thủ tối thượng cả hai đường Vật lý (ATK 145) lẫn Đặc biệt (SpA 140) với Close Combat / Meteor Mash / Aura Sphere nhân 2.0× STAB!",
    },
]


def format_types_short(types: list[str]) -> str:
    return " / ".join(TYPE_VN[t][0] for t in types)


def format_types_bilingual(types: list[str]) -> str:
    return " / ".join(f"{TYPE_VN[t][0]} ({TYPE_VN[t][1]})" for t in types)


def format_abilities_table(abilities: list[dict[str, Any]], ab_db: dict[str, Any]) -> str:
    normal = [ab_db[a["name"]]["display_name"] for a in abilities if not a["is_hidden"]]
    hidden = [ab_db[a["name"]]["display_name"] for a in abilities if a["is_hidden"]]
    norm_str = ", ".join(normal) if normal else "Không có"
    hid_str = f"{', '.join(hidden)} (Ẩn)" if hidden else "Không có (Ẩn)"
    return f"{norm_str} / {hid_str}"


def compute_defensive_matchups(types: list[str], matrix: dict[str, dict[str, float]]) -> dict[str, list[str]]:
    buckets: dict[str, list[str]] = {"4x": [], "2x": [], "0.5x": [], "0.25x": [], "0x": []}
    for atk_type in TYPE_VN:
        mult = 1.0
        for def_type in types:
            mult *= matrix[atk_type][def_type]
        label = f"{TYPE_VN[atk_type][0]} ({TYPE_VN[atk_type][1]})"
        if mult == 4.0:
            buckets["4x"].append(label)
        elif mult == 2.0:
            buckets["2x"].append(label)
        elif mult == 0.5:
            buckets["0.5x"].append(label)
        elif mult == 0.25:
            buckets["0.25x"].append(label)
        elif mult == 0.0:
            buckets["0x"].append(label)
    return buckets


def format_power(move: dict[str, Any]) -> str:
    if move["category"] == "status":
        return "—"
    if move["power"] is None:
        return "Biến thiên"
    return str(move["power"])


def format_accuracy(move: dict[str, Any]) -> str:
    if move["accuracy"] is None:
        return "—"
    return f"{move['accuracy']}%"


def format_level(lv: int) -> str:
    if lv == 0:
        return "Tiến hóa (Lv.0)"
    return f"Lv.{lv}"


def build_document() -> tuple[str, list[dict[str, Any]], dict[str, Any], dict[str, Any], dict[str, Any]]:
    roster_all: list[dict[str, Any]] = json.loads((DATA_DIR / "pokemon_roster.json").read_text(encoding="utf-8"))
    moves_list: list[dict[str, Any]] = json.loads((DATA_DIR / "moves_database.json").read_text(encoding="utf-8"))
    abilities_list: list[dict[str, Any]] = json.loads((DATA_DIR / "abilities_database.json").read_text(encoding="utf-8"))
    types_raw: dict[str, Any] = json.loads((DATA_DIR / "types_18.json").read_text(encoding="utf-8"))

    roster_by_id = {p["id"]: p for p in roster_all}
    moves_db = {m["name"]: m for m in moves_list}
    ab_db = {a["name"]: a for a in abilities_list}
    matrix = types_raw["matrix_18x18"]

    sub_roster = roster_all[120:]
    assert len(sub_roster) == 61, f"Expected 61 Pokemon, got {len(sub_roster)}"
    assert [p["id"] for p in sub_roster] == EXPECTED_IDS, "Roster IDs mismatch expected 61 IDs!"

    meta_all = {**KANTO_META, **EXPANSION_META}
    assert set(meta_all.keys()) == set(EXPECTED_IDS), f"Meta keys mismatch: {set(EXPECTED_IDS) ^ set(meta_all.keys())}"

    # Verify Regional Forms & Mega Evolution stat sums
    for rf in REGIONAL_FORMS:
        hp, atk, df, spa, spd, spe, bst = rf["stats"]
        assert hp + atk + df + spa + spd + spe == bst, f"Regional stat sum error for {rf['name']}"
    for mg in MEGA_EVOLUTIONS:
        hp, atk, df, spa, spd, spe, bst = mg["mega_stats"]
        assert hp + atk + df + spa + spd + spe == bst, f"Mega stat sum error for {mg['name']}"
        base_bst = roster_by_id[mg["id"]]["base_stats"]["bst"]
        assert bst == base_bst + 100, f"Mega {mg['name']} BST {bst} != base {base_bst} + 100"

    lines: list[str] = []

    # Title & Introduction
    lines.append("# Pokédex Chuẩn Hóa — Phần 3: Cuối Kanto, Huyền Thoại & Mở rộng Liên thế hệ (#121–#151 & 30 Loài Mở rộng)")
    lines.append("")
    lines.append(
        "Tài liệu này là **Phần 3 (61 loài cuối cùng trong tổng số 181 Pokémon)** của bộ hồ sơ thiết kế Pokédex chuẩn hóa, "
        "được đồng bộ **100% chính xác** với bốn tệp dữ liệu gốc tại `docs/plan/data/` (`pokemon_roster.json`, `moves_database.json`, `abilities_database.json`, `types_18.json`). "
        "Mọi chỉ số gốc (HP/ATK/DEF/SpA/SpD/SPD/BST), Hệ, Nội tại (Thường và Ẩn), Tỷ lệ bắt, Sức mạnh chiêu, Độ chính xác, PP và bảng hệ số khắc hệ phòng thủ đều được kiểm chứng tự động không sai lệch."
    )
    lines.append("")
    lines.append("## Tổng quan Cơ cấu 61 Loài & Hệ thống Mở khóa Cuối Game")
    lines.append("")
    lines.append("61 Pokémon trong Phần 3 chia thành **3 trụ cột nội dung cốt lõi** định hình nửa sau hành trình Kanto và toàn bộ giai đoạn Hậu truyện (Post-Game):")
    lines.append("")
    lines.append("1. **31 loài Cuối Kanto (#121 Starmie – #151 Mew)**: Bao gồm dàn đặc hữu giá trị cao tại Safari Zone, Power Plant, Pokémon Mansion, Seafoam Islands; bộ ba Hóa thạch Cổ đại (Omanyte, Kabuto, Aerodactyl); dòng Bán huyền thoại Kanto (Dratini–Dragonite); và **5 Huyền thoại / Thần thoại Kanto** (Articuno, Zapdos, Moltres, Mewtwo, Mew).")
    lines.append("2. **21 loài Tiến hóa Liên thế hệ (Cross-Gen Evolutions)**: Nâng cấp toàn diện các dòng Kanto kinh điển (`#169 Crobat`, `#182 Bellossom`, `#186 Politoed`, `#196 Espeon`, `#197 Umbreon`, `#208 Steelix`, `#212 Scizor`, `#230 Kingdra`, `#233 Porygon2`, `#242 Blissey`, `#462 Magnezone`, `#464 Rhyperior`, `#465 Tangrowth`, `#466 Electivire`, `#467 Magmortar`, `#470 Leafeon`, `#471 Glaceon`, `#474 Porygon-Z`, `#700 Sylveon`, `#900 Kleavor`, `#979 Annihilape`). Toàn bộ nhánh tiến hóa trao đổi đều hỗ trợ song song **Trao đổi trực tuyến** lẫn vật phẩm đơn chơi **Link Cable (Dây Liên Kết)** để người chơi offline vẫn hoàn thành 181/181 Pokédex.")
    lines.append("3. **9 Siêu sao Mở rộng Đa thế hệ (Iconic Expansion Superstars)**: Dàn biểu tượng chiến thuật bậc nhất các thế hệ sau (`#248 Tyranitar`, `#282 Gardevoir`, `#359 Absol`, `#376 Metagross`, `#445 Garchomp`, `#448 Lucario`, `#658 Greninja`, `#778 Mimikyu`, `#887 Dragapult`), đóng vai trò mục tiêu săn tìm Hậu truyện thông qua **Quần đảo Sevii (Đảo 1 đến Đảo 7)**, **Hang Raid 5–6 Sao (Raid Den)**, **Sự kiện Thời tiết Đặc biệt** và **Thử thách Rematch Võ đường / Gym**.")
    lines.append("")

    # Quick reference table for 18 Types VN
    lines.append("### Quy chiếu Song ngữ 18 Hệ Chuẩn")
    lines.append("")
    lines.append("| Tiếng Anh | Việt hóa | Tiếng Anh | Việt hóa | Tiếng Anh | Việt hóa |")
    lines.append("| :--- | :--- | :--- | :--- | :--- | :--- |")
    type_keys = list(TYPE_VN.keys())
    for idx in range(0, 18, 3):
        row_cells = []
        for k in type_keys[idx : idx + 3]:
            en, vn = TYPE_VN[k]
            row_cells.extend([f"**{en}**", vn])
        lines.append("| " + " | ".join(row_cells) + " |")
    lines.append("")

    # Quick Unlock Matrix for 5 Legendaries, 21 Cross-Gen, 9 Superstars
    lines.append("### Lộ trình Mở khóa 5 Huyền thoại Kanto, 21 Tiến hóa Liên thế hệ & 9 Siêu sao Mở rộng")
    lines.append("")
    lines.append("#### A. 5 Huyền thoại & Thần thoại Kanto")
    lines.append("")
    lines.append("| #ID | Pokémon | Phân loại | Địa điểm Sào huyệt | Điều kiện Mở khóa & Cấp độ |")
    lines.append("| :---: | :--- | :--- | :--- | :--- |")
    lines.append("| #144 | **Articuno** | Huyền thoại (BST 580) | Seafoam Islands (B4F) | Dùng Surf + Strength giải đố đẩy đá chặn dòng nước ngầm; Lv.50 (Tỷ lệ bắt 3). |")
    lines.append("| #145 | **Zapdos** | Huyền thoại (BST 580) | Power Plant (Route 10) | Dùng Surf dọc sông Bắc Route 10, tiến tới cuối nhà máy bỏ hoang; Lv.50 (Tỷ lệ bắt 3). |")
    lines.append("| #146 | **Moltres** | Huyền thoại (BST 580) | Mt. Ember Summit (One Island) | Đạt 7 Huy hiệu Gym, theo Bill lên One Island, dùng Strength + Rock Smash lên đỉnh núi lửa; Lv.50 (Tỷ lệ bắt 3). |")
    lines.append("| #150 | **Mewtwo** | Siêu Huyền thoại (BST 680) | Cerulean Cave (B1F) | Thắng Elite Four + hoàn thành nhiệm vụ Ruby & Sapphire tại Quần đảo Sevii mở rào Cerulean Cave; Lv.70 (Tỷ lệ bắt 3). |")
    lines.append("| #151 | **Mew** | Thần thoại (BST 600) | Faraway Island (Đảo Bí ẩn) | Đăng ký đủ 150 loài Kanto gốc (#001–#150), nhận Old Sea Map từ Giáo sư Oak và đi tàu từ Vermilion Harbor; Lv.30 (Tỷ lệ bắt 45). |")
    lines.append("")

    lines.append("#### B. Cơ chế Mở khóa 21 Tiến hóa Liên thế hệ")
    lines.append("")
    lines.append("| Nhóm Cơ chế | Danh sách Pokémon (#ID) | Cách thức Mở khóa chuẩn hóa trong game |")
    lines.append("| :--- | :--- | :--- |")
    lines.append("| **Đá & Khoáng thạch (4 loài)** | `#182 Bellossom`, `#470 Leafeon`, `#471 Glaceon`, `#900 Kleavor` | Bellossom dùng **Sun Stone** (Ruin Valley); Leafeon dùng **Leaf Stone** hoặc Moss Rock (Viridian Forest); Glaceon dùng **Ice Stone** hoặc Ice Rock (Seafoam/Icefall Cave); Kleavor dùng **Black Augurite** (Mt. Ember / Tanoby Ruins). |")
    lines.append("| **Độ thân thiết & Thời gian / Chiêu (4 loài)** | `#169 Crobat`, `#196 Espeon`, `#197 Umbreon`, `#242 Blissey` | Crobat (Golbat Friendship ≥ 160); Blissey (Chansey Friendship ≥ 160); Espeon (Eevee Friendship ≥ 160 lên cấp Ban ngày); Umbreon (Eevee Friendship ≥ 160 lên cấp Ban đêm). |")
    lines.append("| **Chiêu thức / Gắn kết / Vùng Từ trường (4 loài)** | `#462 Magnezone`, `#465 Tangrowth`, `#700 Sylveon`, `#979 Annihilape` | Magnezone (Magneton lên cấp tại Power Plant hoặc dùng Thunder Stone); Tangrowth (Tangela lên cấp khi biết Ancient Power); Sylveon (Eevee biết chiêu hệ Fairy + Affection ≥ 2 / Friendship ≥ 160); Annihilape (Primeape dùng **Rage Fist 20 lần** rồi lên cấp). |")
    lines.append("| **Vật phẩm Cầm nắm + Trao đổi / Link Cable (9 loài)** | `#186 Politoed`, `#208 Steelix`, `#212 Scizor`, `#230 Kingdra`, `#233 Porygon2`, `#464 Rhyperior`, `#466 Electivire`, `#467 Magmortar`, `#474 Porygon-Z` | Cầm đúng vật phẩm đặc trưng (`King's Rock`, `Metal Coat`, `Dragon Scale`, `Up-Grade`, `Protector`, `Electirizer`, `Magmarizer`, `Dubious Disc`) rồi thực hiện **Trao đổi** HOẶC sử dụng trực tiếp **Link Cable** (bán tại Celadon Department Store tầng 4 và Battle Tower). |")
    lines.append("")

    lines.append("#### C. Cơ chế Săn 9 Siêu sao Mở rộng Hậu truyện")
    lines.append("")
    lines.append("| #ID | Siêu sao | Nhánh Tiền tiến hóa | Khu vực Quần đảo Sevii / Sự kiện Thời tiết / Raid Mở khóa |")
    lines.append("| :---: | :--- | :--- | :--- |")
    lines.append("| #248 | **Tyranitar** | Larvitar → Pupitar → Tyranitar | Bắt Larvitar tại **Sevault Canyon (Seven Island)**; săn Tyranitar trực tiếp trong **Bão Cát** hoặc **Raid 6 Sao Hẻm Núi**. |")
    lines.append("| #282 | **Gardevoir** | Ralts → Kirlia → Gardevoir | Bắt Ralts trong **Sương Mù** tại **Berry Forest & Bond Bridge (Three Island)**; săn Gardevoir tại **Raid 5 Sao Rừng Tiên Cảnh**. |")
    lines.append("| #359 | **Absol** | Đơn cấp | Săn trong **Sự kiện Cảnh báo Thiên tai / Bão Tố** tại **Mt. Ember Foothills (One Island)** và **Raid 5 Sao Đêm Bão**. |")
    lines.append("| #376 | **Metagross** | Beldum → Metang → Metagross | Quà tặng Beldum tại **Trạm Thiên thạch Four Island** (Post-Hall of Fame); săn trực tiếp tại **Raid 6 Sao Pháo Đài Thép**. |")
    lines.append("| #445 | **Garchomp** | Gible → Gabite → Garchomp | Bắt Gible trong hang **Sevault Canyon Cave (Seven Island)**; săn trực tiếp trong **Bão Cát** hoặc **Raid 6 Sao Hang Rồng Cát**. |")
    lines.append("| #448 | **Lucario** | Riolu → Lucario (Ngày, Friendship ≥ 160) | Nhận Trứng Riolu từ **Fighting Dojo Rematch (Saffron)**; săn hoang dã Ban ngày tại **Cape Brink Highland (Two Island)** và **Raid 5 Sao Đền Khí Công**. |")
    lines.append("| #658 | **Greninja** | Froakie → Frogadier → Greninja | Nhận Froakie từ **Fuchsia Gym Rematch (Koga/Janine)**; săn trực tiếp trong **Mưa Đêm Outcast Island** và **Raid 6 Sao Đền Nhẫn Giả**. |")
    lines.append("| #778 | **Mimikyu** | Đơn cấp (Dạng Disguised) | Nhiệm vụ **Bí ẩn Tháp Ma Lavender** Ban đêm, hang **Lost Cave (Five Island)** Ban đêm và **Raid 5 Sao Bóng Ma**. |")
    lines.append("| #887 | **Dragapult** | Dreepy → Drakloak → Dragapult | Bắt Dreepy Ban đêm Sương Mù tại **Ruin Valley / Altering Cave (Six Island)**; săn trực tiếp tại **Raid 6 Sao Đảo Bóng Đêm**. |")
    lines.append("")

    # SECTION 1: Summary Table (61/61 rows)
    lines.append("---")
    lines.append("")
    lines.append("## 1. Bảng Tổng hợp Chỉ số 61 Pokémon (#121–#151 & 30 Loài Mở rộng)")
    lines.append("")
    lines.append(
        "Toàn bộ 61 hàng dữ liệu dưới đây khớp **100%** với `pokemon_roster.json` (lưu ý cột `SPD` ánh xạ chính xác từ trường `spe` — Tốc độ trong JSON)."
    )
    lines.append("")
    lines.append("| #ID | Tên | Hệ | Độ hiếm | HP | ATK | DEF | SpA | SpD | SPD | BST | Tỷ lệ bắt | Nội tại (Thường / Ẩn) |")
    lines.append("| :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |")

    for p in sub_roster:
        pid = p["id"]
        meta = meta_all[pid]
        bs = p["base_stats"]
        t_str = format_types_short(p["types"])
        ab_str = format_abilities_table(p["abilities"], ab_db)
        lines.append(
            f"| #{pid:03d} | **{meta['title']}** | {t_str} | {meta['rarity']} | "
            f"{bs['hp']} | {bs['atk']} | {bs['def']} | {bs['spa']} | {bs['spd']} | {bs['spe']} | "
            f"**{bs['bst']}** | {p['capture_rate']} | {ab_str} |"
        )
    lines.append("")

    # SECTION 2: Detailed Profiles (61/61 species)
    lines.append("---")
    lines.append("")
    lines.append("## 2. Hồ sơ Chi tiết 61 Pokémon (Đầy đủ 61/61 Loài)")
    lines.append("")

    def render_profile(p: dict[str, Any]) -> None:
        pid = p["id"]
        meta = meta_all[pid]
        bs = p["base_stats"]
        matchups = compute_defensive_matchups(p["types"], matrix)
        lvl_map = {lm["move"]: lm["level"] for lm in p["level_up_moves"]}

        lines.append(f"### #{pid:03d} {meta['title']}")
        lines.append("")
        extra_form = " — Dữ liệu gốc dạng `Mimikyu-Disguised`" if pid == 778 else ""
        lines.append(
            f"- **Định danh & Phân loại**: {meta['genus_vn']} (*{p['genus_en']}*){extra_form} | **Nhóm**: {meta['group']} | **Độ hiếm**: **{meta['rarity']}**"
        )
        lines.append(
            f"- **Hệ**: {format_types_bilingual(p['types'])} | **Tỷ lệ bắt**: `{p['capture_rate']}` | **Độ thân thiết gốc**: `{p['base_happiness']}` | **Tăng trưởng**: {GROWTH_VN[p['growth_rate']]}"
        )
        lines.append(f"- **Vai trò chiến thuật**: **{meta['role_tag']}** — {meta['role_desc']}")
        lines.append("")

        # Base stats mini table
        lines.append("#### Chỉ số gốc & Khắc hệ Phòng thủ (Chuẩn 18 Hệ)")
        lines.append("")
        lines.append("| HP | ATK | DEF | SpA | SpD | SPD | Tổng (BST) |")
        lines.append("| :---: | :---: | :---: | :---: | :---: | :---: | :---: |")
        lines.append(f"| {bs['hp']} | {bs['atk']} | {bs['def']} | {bs['spa']} | {bs['spd']} | {bs['spe']} | **{bs['bst']}** |")
        lines.append("")

        matchup_parts = []
        if matchups["4x"]:
            matchup_parts.append(f"- **Yếu cực nặng (×4)**: {', '.join(matchups['4x'])}")
        if matchups["2x"]:
            matchup_parts.append(f"- **Yếu (×2)**: {', '.join(matchups['2x'])}")
        if matchups["0.5x"]:
            matchup_parts.append(f"- **Kháng (×0.5)**: {', '.join(matchups['0.5x'])}")
        if matchups["0.25x"]:
            matchup_parts.append(f"- **Kháng cực tốt (×0.25)**: {', '.join(matchups['0.25x'])}")
        if matchups["0x"]:
            matchup_parts.append(f"- **Miễn nhiễm (×0)**: {', '.join(matchups['0x'])}")
        lines.extend(matchup_parts)
        lines.append("")

        # Abilities
        lines.append("#### Nội tại (Abilities)")
        lines.append("")
        for a in p["abilities"]:
            aname = a["name"]
            assert aname in ABILITY_VN, f"Missing ABILITY_VN entry for {aname}"
            disp = ab_db[aname]["display_name"]
            vn_name, vn_desc = ABILITY_VN[aname]
            tag = "Nội tại Ẩn" if a["is_hidden"] else "Nội tại Thường"
            lines.append(f"- **{disp} — {vn_name}** (*{tag}*): {vn_desc}")
        if not any(a["is_hidden"] for a in p["abilities"]):
            lines.append("- **Nội tại Ẩn**: Không có (loài này sử dụng cố định Nội tại đặc thù ở trên).")
        lines.append(f"- **Khuyến nghị xây dựng**: {meta['ability_advice']}")
        lines.append("")

        # Evolution & Habitat
        lines.append("#### Chuỗi tiến hóa, Điều kiện mở khóa & Khu vực xuất hiện")
        lines.append("")
        chain_raw = " ; ".join(p["evolution_chain"])
        lines.append(f"- **Chuỗi tiến hóa gốc (JSON)**: `{chain_raw}`")
        lines.append(f"- **Chi tiết tiến hóa & Mở khóa**: {meta['evo_unlock']}")
        lines.append(f"- **Khu vực xuất hiện & Cách săn**: {meta['location']}")
        lines.append("")

        # Level-up moves table
        selected = meta["moves"]
        if pid not in (129, 132):
            assert 6 <= len(selected) <= 10, f"#{pid} has {len(selected)} moves (must be 6..10)"
        else:
            assert len(selected) == len(p["level_up_moves"]), f"#{pid} must list all available level-up moves"

        # Sort selected moves by exact level in JSON (tie-break by move name)
        resolved_moves: list[tuple[int, str, str]] = []
        seen_slugs: set[str] = set()
        for slug, note in selected:
            assert slug in lvl_map, f"Move '{slug}' not in level_up_moves of #{pid} {meta['title']}!"
            assert slug not in seen_slugs, f"Duplicate move '{slug}' in #{pid}!"
            seen_slugs.add(slug)
            resolved_moves.append((lvl_map[slug], slug, note))
        resolved_moves.sort(key=lambda x: (x[0], x[1]))

        move_count_label = (
            f"{len(resolved_moves)}/{len(p['level_up_moves'])} chiêu toàn phần theo dữ liệu JSON"
            if pid in (129, 132)
            else f"{len(resolved_moves)} chiêu chủ lực tuyển chọn từ {len(p['level_up_moves'])} chiêu trong JSON"
        )
        lines.append(f"#### Bộ chiêu thức chủ lực theo cấp độ ({move_count_label})")
        lines.append("")
        lines.append("| Cấp | Chiêu thức | Hệ | Phân loại | Sức mạnh | Chính xác | PP | Vai trò chiến thuật |")
        lines.append("| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :--- |")
        for lv, slug, note in resolved_moves:
            m = moves_db[slug]
            t_en, t_vn = TYPE_VN[m["type"]]
            lines.append(
                f"| {format_level(lv)} | **{m['display_name']}** | {t_en} ({t_vn}) | {CAT_VN[m['category']]} | "
                f"{format_power(m)} | {format_accuracy(m)} | {m['pp']} | {note} |"
            )
        lines.append("")

        # TM & Held Items
        lines.append("#### TM & Bảo vật Hệ / Vật phẩm Khuyến nghị")
        lines.append("")
        tm_items = []
        for tm_slug, tm_reason in meta["tms"]:
            assert tm_slug in moves_db, f"TM move '{tm_slug}' not found in moves_database.json for #{pid}!"
            m = moves_db[tm_slug]
            t_en = TYPE_VN[m["type"]][0]
            if pid == 132:
                tm_items.append(f"**Lưu ý TM cho Ditto**: {tm_reason}")
            else:
                tm_items.append(
                    f"**{m['display_name']}** ({t_en}, {CAT_VN[m['category']]}, Lực {format_power(m)}, CX {format_accuracy(m)}, PP {m['pp']}): {tm_reason}"
                )
        lines.append("- **TM khuyến nghị**:")
        for item in tm_items:
            lines.append(f"  - {item}")
        lines.append(f"- **Bảo vật Hệ (Type-Boosting Item)**: {meta['type_item']}.")
        lines.append(f"- **Vật phẩm chiến thuật khuyến nghị**: {meta['comp_items']}.")
        lines.append("")

    # Split Section 2 cleanly into 2.1 (Kanto #121-#151) and 2.2 (Expansion #169-#979)
    lines.append("## 2.1. Cuối Kanto, Hóa thạch Cổ đại & 5 Huyền thoại (#121–#151 — 31 loài)")
    lines.append("")
    for p in sub_roster[:31]:
        render_profile(p)

    lines.append("---")
    lines.append("")
    lines.append("## 2.2. Mở rộng Liên thế hệ & Siêu sao Biểu tượng (#169–#979 — 30 loài)")
    lines.append("")
    for p in sub_roster[31:]:
        render_profile(p)

    # SECTION 3: Variants Catalog (Regional Forms + Mega Evolutions)
    lines.append("---")
    lines.append("")
    lines.append("## 3. Phụ lục Biến thể Đặc biệt (Variants Catalog)")
    lines.append("")
    lines.append(
        "Bên cạnh 181 loài tiêu chuẩn, hệ thống Hậu truyện tại Kanto và Quần đảo Sevii mở khóa hai nhánh sưu tầm – chiến thuật đỉnh cao gồm "
        "**Biến thể Vùng miền (Regional Forms)** của dàn Kanto và **15 Tiến hóa Mega (Mega Evolutions)** biểu tượng xuyên suốt toàn bộ 181 loài."
    )
    lines.append("")

    # 3.1 Regional Forms (all 17 named in prompt: 9 Alolan + 6 Galarian + 2 Hisuian)
    lines.append("### 3.1. Danh mục Biến thể Vùng miền của Dàn Kanto (17 Biến thể Tiêu biểu: 9 Alola, 6 Galar & 2 Hisui)")
    lines.append("")
    lines.append(
        "Danh mục dưới đây bao quát đầy đủ **15 Biến thể Alola & Galar** cùng **2 Biến thể Hisui Mở rộng** của dàn Kanto (tổng 17 biến thể), "
        "cung cấp Hệ mới, Chỉ số gốc chuẩn hóa, Nội tại và lộ trình săn tìm cụ thể trong game:"
    )
    lines.append("")
    lines.append("| #Dex Gốc | Tên Biến thể | Vùng | Hệ Gốc → Hệ Mới | HP/ATK/DEF/SpA/SpD/SPD (BST) | Nội tại (Thường / Ẩn) | Cách săn & Mở khóa trong game |")
    lines.append("| :---: | :--- | :---: | :--- | :---: | :--- | :--- |")
    for rf in REGIONAL_FORMS:
        hp, atk, df, spa, spd, spe, bst = rf["stats"]
        stat_str = f"{hp}/{atk}/{df}/{spa}/{spd}/{spe} (**{bst}**)"
        lines.append(
            f"| {rf['dex']} | **{rf['name']}** | {rf['region']} | {rf['orig_type']} → **{rf['new_type']}** | "
            f"{stat_str} | {rf['abilities']} | {rf['unlock']} |"
        )
    lines.append("")
    lines.append("#### Quy tắc Thiết kế Biến thể Vùng miền")
    lines.append("")
    lines.append("- **Di truyền Everstone (Nhân giống tại Four Island Nursery)**: Khi cho Biến thể Vùng miền (như Alolan Vulpix hay Galarian Ponyta) giữ **Everstone** lúc phối giống cùng Ditto, 100% Trứng nở ra sẽ bảo tồn đúng Biến thể Vùng miền đó thay vì quay về dạng Kanto gốc.")
    lines.append("- **Cơ chế Tiến hóa theo Địa điểm Kanto/Sevii**: Bốn dòng tiến hóa đổi dạng từ tiền tiến hóa Kanto gốc (**Pikachu → Alolan Raichu**, **Exeggcute → Alolan Exeggutor**, **Cubone → Alolan Marowak**, **Koffing → Galarian Weezing**) được gắn cố định với các địa danh đặc trưng trên Quần đảo Sevii hoặc khung giờ Ban đêm để người chơi luôn chủ động lựa chọn giữa dạng Kanto và dạng Vùng miền.")
    lines.append("- **Chuỗi Nhiệm vụ Bộ ba Chim Du mục Galar**: Chỉ kích hoạt sau khi đã thu phục đủ Bộ ba Chim Huyền thoại Kanto (Articuno, Zapdos, Moltres) và hoàn thành nhiệm vụ Quần đảo Sevii; mỗi con có hành vi tương tác bản đồ riêng biệt (phân thân ảo ảnh, đua tốc độ xe đạp, phục kích ban đêm).")
    lines.append("")

    # 3.2 Mega Evolutions (15 iconic Megas)
    lines.append("### 3.2. Danh mục 15 Tiến hóa Mega (Mega Evolutions) Tiêu biểu trong Dàn 181 Loài")
    lines.append("")
    lines.append(
        "Tiến hóa Mega là cơ chế bùng nổ sức mạnh tạm thời trong trận đấu, cộng trực tiếp **+100 Tổng chỉ số gốc (BST)** (HP giữ nguyên, 5 chỉ số còn lại tái phân bổ mạnh), "
        "thay đổi Nội tại và đôi khi thay đổi cả Hệ chiến đấu:"
    )
    lines.append("")
    lines.append("| #ID | Tiến hóa Mega | Đá Mega | Thay đổi Hệ | Thay đổi Nội tại | Chỉ số Mega (HP/ATK/DEF/SpA/SpD/SPD — BST) | Cách nhận Đá Mega & Vai trò Chiến thuật |")
    lines.append("| :---: | :--- | :--- | :--- | :--- | :---: | :--- |")
    for mg in MEGA_EVOLUTIONS:
        hp, atk, df, spa, spd, spe, bst = mg["mega_stats"]
        stat_str = f"{hp}/{atk}/{df}/{spa}/{spd}/{spe} (**{bst}**)"
        lines.append(
            f"| #{mg['id']:03d} | **{mg['name']}** | `{mg['stone']}` | {mg['type_change']} | {mg['ability_change']} | "
            f"{stat_str} | {mg['unlock']} — *{mg['role']}* |"
        )
    lines.append("")
    lines.append("#### Quy tắc Vận hành Hệ thống Tiến hóa Mega trong Game")
    lines.append("")
    lines.append("1. **Mở khóa Vòng Tay Mega (Mega Ring)**: Sau khi đánh bại Nhà Vô địch Elite Four lần đầu, Giáo sư Oak và Mr. Fuji trao tặng **Key Stone / Mega Ring** tại Đài Tưởng niệm Đá Cổ (Pewter / Cinnabar), cho phép kích hoạt Tiến hóa Mega trong mọi trận chiến Hậu truyện, Rematch Gym, Raid và Battle Tower.")
    lines.append("2. **Giới hạn 1 Mega mỗi trận**: Mỗi huấn luyện viên chỉ được kích hoạt Tiến hóa Mega cho **tối đa 1 Pokémon** trong suốt trận đấu; Pokémon đó bắt buộc phải cầm đúng **Đá Mega (Mega Stone)** tương ứng (chiếm ô Vật phẩm cầm nắm và không thể bị gỡ bỏ bởi Knock Off hoặc Trick).")
    lines.append("3. **Ưu tiên tốc độ theo luật hiện đại**: Ngay tại lượt bấm nút kích hoạt Mega Evolution, chỉ số Tốc độ mới của dạng Mega (ví dụ Mega Aerodactyl SPD 150, Mega Metagross SPD 110, Mega Mewtwo Y SPD 140) có hiệu lực ngay lập tức trong việc xét thứ tự ra đòn của lượt đó.")
    lines.append("4. **Bổ sung Đá Mega ngoài Top 15**: Các loài thuộc dàn 181 có Tiến hóa Mega khác (như Beedrillite, Pidgeotite, Alakazite, Slowbronite, Kangaskhanite, Pinsirite, Steelixite, Absolite) đều có thể mở khóa thêm trong cửa hàng Battle Tower (Seven Island) sau khi sưu tập đủ 15 Đá Mega tiêu biểu ở bảng trên.")
    lines.append("")

    content = "\n".join(lines)
    return content, sub_roster, moves_db, ab_db, types_raw


def verify_document(
    content: str,
    sub_roster: list[dict[str, Any]],
    moves_db: dict[str, Any],
    ab_db: dict[str, Any],
    types_raw: dict[str, Any],
) -> None:
    # 1. Check forbidden truncation/placeholder strings
    forbidden_patterns = [
        (r"\.\.\.", "ellipsis '...'"),
        (r"…", "unicode ellipsis '…'"),
        (r"\bv\.v\.", "'v.v.'"),
        (r"\bTBD\b", "'TBD'"),
        (r"\bTODO\b", "'TODO'"),
        (r"tương tự cho", "'tương tự cho'"),
    ]
    for pat, label in forbidden_patterns:
        matches = re.findall(pat, content, flags=re.IGNORECASE)
        assert not matches, f"Forbidden pattern found ({label}): {matches[:5]}"

    # 2. Check exact 61 summary table rows
    summary_section = content.split("## 1. Bảng Tổng hợp Chỉ số 61 Pokémon")[1].split("## 2. Hồ sơ Chi tiết 61 Pokémon")[0]
    table_rows = [ln for ln in summary_section.splitlines() if re.match(r"^\| #\d{3} \|", ln)]
    assert len(table_rows) == 61, f"Expected 61 summary table rows, got {len(table_rows)}"

    # Verify every row's exact numbers against JSON
    for row, p in zip(table_rows, sub_roster):
        cols = [c.strip() for c in row.strip("|").split("|")]
        bs = p["base_stats"]
        assert cols[0] == f"#{p['id']:03d}", f"ID mismatch: {cols[0]} vs #{p['id']:03d}"
        assert int(cols[4]) == bs["hp"], f"HP mismatch on #{p['id']}"
        assert int(cols[5]) == bs["atk"], f"ATK mismatch on #{p['id']}"
        assert int(cols[6]) == bs["def"], f"DEF mismatch on #{p['id']}"
        assert int(cols[7]) == bs["spa"], f"SpA mismatch on #{p['id']}"
        assert int(cols[8]) == bs["spd"], f"SpD mismatch on #{p['id']}"
        assert int(cols[9]) == bs["spe"], f"SPD mismatch on #{p['id']}"
        assert int(cols[10].strip("*")) == bs["bst"], f"BST mismatch on #{p['id']}"
        assert int(cols[11]) == p["capture_rate"], f"Capture rate mismatch on #{p['id']}"
        for a in p["abilities"]:
            disp = ab_db[a["name"]]["display_name"]
            assert disp in cols[12], f"Ability {disp} missing in table row for #{p['id']}"

    # 3. Check exact 61 H3 profile headings
    h3_headings = re.findall(r"^### #(\d{3}) (.+)$", content, flags=re.MULTILINE)
    assert len(h3_headings) == 61, f"Expected 61 H3 profile headings, got {len(h3_headings)}"
    found_ids = [int(h[0]) for h in h3_headings]
    assert found_ids == EXPECTED_IDS, f"H3 IDs mismatch! Diff: {set(found_ids) ^ set(EXPECTED_IDS)}"

    # 4. Check Regional Forms (17 rows) and Mega Evolutions (15 rows)
    reg_section = content.split("### 3.1. Danh mục Biến thể Vùng miền")[1].split("### 3.2. Danh mục 15 Tiến hóa Mega")[0]
    reg_rows = [ln for ln in reg_section.splitlines() if re.match(r"^\| #\d{3} \|", ln)]
    assert len(reg_rows) == 17, f"Expected 17 Regional Form rows, got {len(reg_rows)}"

    mega_section = content.split("### 3.2. Danh mục 15 Tiến hóa Mega")[1]
    mega_rows = [ln for ln in mega_section.splitlines() if re.match(r"^\| #\d{3} \|", ln)]
    assert len(mega_rows) == 15, f"Expected 15 Mega Evolution rows, got {len(mega_rows)}"

    # 5. Double-check every single move row inside every profile matches moves_database.json
    move_rows = re.findall(
        r"^\| (Lv\.\d+|Tiến hóa \(Lv\.0\)) \| \*\*(.+?)\*\* \| ([A-Za-z]+) \(.+?\) \| (Vật lý|Đặc biệt|Trạng thái) \| ([^|]+) \| ([^|]+) \| (\d+) \|",
        content,
        flags=re.MULTILINE,
    )
    assert len(move_rows) >= 59 * 6 + 4, f"Too few move rows parsed: {len(move_rows)}"
    by_display = {m["display_name"]: m for m in moves_db.values()}
    for lv_str, m_disp, m_type, m_cat, m_pwr, m_acc, m_pp in move_rows:
        m_pwr = m_pwr.strip()
        m_acc = m_acc.strip()
        assert m_disp in by_display, f"Unknown move display name: {m_disp}"
        m = by_display[m_disp]
        assert TYPE_VN[m["type"]][0] == m_type, f"Type mismatch for {m_disp}"
        assert CAT_VN[m["category"]] == m_cat, f"Category mismatch for {m_disp}"
        assert format_power(m) == m_pwr, f"Power mismatch for {m_disp}: {m_pwr} vs {format_power(m)}"
        assert format_accuracy(m) == m_acc, f"Accuracy mismatch for {m_disp}: {m_acc} vs {format_accuracy(m)}"
        assert str(m["pp"]) == m_pp, f"PP mismatch for {m_disp}: {m_pp} vs {m['pp']}"

    print("ALL VERIFICATIONS PASSED!")
    print(f"- Summary table rows verified: {len(table_rows)}/61")
    print(f"- Detailed H3 profiles verified: {len(h3_headings)}/61")
    print(f"- Level-up move rows verified 100% against moves_database.json: {len(move_rows)}")
    print(f"- Regional Form rows verified: {len(reg_rows)} (17 named Kanto Regional Forms)")
    print(f"- Mega Evolution rows verified: {len(mega_rows)}/15")
    print(f"- Output file size: {len(content.encode('utf-8')):,} bytes ({len(content.splitlines()):,} lines)")


def main() -> None:
    content, sub_roster, moves_db, ab_db, types_raw = build_document()
    verify_document(content, sub_roster, moves_db, ab_db, types_raw)
    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUT_PATH.write_text(content, encoding="utf-8")
    print(f"Successfully wrote {OUT_PATH}")


if __name__ == "__main__":
    main()
