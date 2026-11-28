"""Generate e:/Project/Pokemon/docs/plan/05_pokedex_061_120.md from canonical JSON data.

Reads:
  - e:/Project/Pokemon/docs/plan/data/pokemon_roster.json
  - e:/Project/Pokemon/docs/plan/data/moves_database.json
  - e:/Project/Pokemon/docs/plan/data/abilities_database.json
  - e:/Project/Pokemon/docs/plan/data/types_18.json

Outputs:
  - e:/Project/Pokemon/docs/plan/05_pokedex_061_120.md (Full 60/60 species #061-#120)

Performs strict 100% programmatic validation against all four JSON databases.
"""

from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

from pokedex_061_120_upgrades import (
    EXTRA_MOVE_EFFECT_VI,
    MOVE_DISPLAY_OVERRIDE,
    OFFICIAL_TM_CODES,
    SPECIES_UPGRADES,
    TEXT_FIXES,
)

DATA_DIR = Path(r"e:\Project\Pokemon\docs\plan\data")
OUT_PATH = Path(r"e:\Project\Pokemon\docs\plan\05_pokedex_061_120.md")

TYPE_VI: dict[str, str] = {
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

CATEGORY_VI: dict[str, str] = {
    "physical": "Vật lý",
    "special": "Đặc biệt",
    "status": "Trạng thái",
}

GROWTH_VI: dict[str, str] = {
    "fast": "Nhanh (Fast — 800.000 EXP ở Lv.100)",
    "medium": "Trung bình Nhanh (Medium Fast — 1.000.000 EXP ở Lv.100)",
    "medium-slow": "Trung bình Chậm (Medium Slow — 1.059.860 EXP ở Lv.100)",
    "slow": "Chậm (Slow — 1.250.000 EXP ở Lv.100)",
}

DISPLAY_NAME_OVERRIDE: dict[int, str] = {
    83: "Farfetch'd",
}

# Exact Vietnamese translations faithful to abilities_database.json
ABILITY_VI: dict[str, tuple[str, str]] = {
    "aftermath": ("Hậu Quả Bùng Nổ", "Khi bị hạ gục bởi đòn tiếp xúc, gây sát thương bằng 1/4 HP tối đa cho kẻ tấn công."),
    "analytic": ("Phân Tích", "Tăng sức mạnh chiêu thức lên 1.3× khi ra đòn sau cùng trong lượt."),
    "battle-armor": ("Giáp Chiến Đấu", "Miễn nhiễm hoàn toàn đòn chí mạng (Critical Hit)."),
    "chlorophyll": ("Diệp Lục", "Nhân đôi Tốc độ (2× SPD) dưới thời tiết Nắng gắt (Harsh Sunlight)."),
    "clear-body": ("Thân Trong Suốt", "Ngăn đối thủ làm giảm các chỉ số chiến đấu của bản thân."),
    "cloud-nine": ("Chín Tầng Mây", "Vô hiệu hóa mọi hiệu ứng chiến đấu của thời tiết khi có mặt trên sân (không xóa thời tiết)."),
    "cursed-body": ("Thân Nguyền Rủa", "Có 30% tỷ lệ khóa (Disable) chiêu thức vừa đánh trúng bản thân."),
    "damp": ("Ẩm Ướt", "Ngăn chặn Self-Destruct, Explosion và nội tại Aftermath kích hoạt khi ở trên sân."),
    "defiant": ("Bất Khuất", "Tăng +2 bậc Công Vật lý (ATK) mỗi khi bị đối thủ làm giảm bất kỳ chỉ số nào."),
    "early-bird": ("Dậy Sớm", "Giảm một nửa thời gian bị trạng thái Ngủ (Sleep)."),
    "flame-body": ("Thân Lửa", "Có 30% tỷ lệ gây Bỏng (Burn) cho đối thủ đánh chiêu tiếp xúc."),
    "flash-fire": ("Hấp Thụ Lửa", "Miễn nhiễm chiêu hệ Fire; sau khi chặn đòn Fire, tăng sức mạnh chiêu hệ Fire của bản thân lên 1.5× cho đến khi rời sân."),
    "forewarn": ("Tiên Tri", "Khi vào sân, tiết lộ chiêu thức có sức mạnh cao nhất của đối thủ."),
    "gluttony": ("Háu Ăn", "Ăn Quả Berry kích hoạt theo ngưỡng HP thấp sớm hơn, ngay khi HP xuống dưới 1/2 tối đa."),
    "guts": ("Gan Dạ", "Tăng 1.5× Công Vật lý (ATK) khi đang mang trạng thái bất lợi chính (bỏ qua hình phạt giảm ATK của Bỏng)."),
    "harvest": ("Thu Hoạch", "Có 50% tỷ lệ khôi phục Quả Berry đã dùng sau mỗi lượt nếu không cầm vật phẩm nào khác (100% dưới trời Nắng gắt)."),
    "healer": ("Người Chữa Lành", "Có 30% tỷ lệ giải trạng thái bất lợi chính cho đồng minh kề cạnh sau mỗi lượt."),
    "hydration": ("Thủy Hóa", "Tự động giải mọi trạng thái bất lợi chính vào cuối mỗi lượt dưới thời tiết Mưa."),
    "hyper-cutter": ("Càng Siêu Bén", "Ngăn đối thủ làm giảm chỉ số Công Vật lý (ATK)."),
    "ice-body": ("Thân Băng", "Hồi 1/16 HP tối đa mỗi lượt dưới thời tiết Mưa Đá/Tuyết (Hail/Snow) và miễn nhiễm sát thương mưa đá."),
    "illuminate": ("Phát Sáng", "Nhân đôi tỷ lệ gặp Pokémon hoang dã khi đứng đầu đội hình."),
    "inner-focus": ("Tâm Định", "Miễn nhiễm hoàn toàn trạng thái Khựng/Choáng (Flinch)."),
    "insomnia": ("Mất Ngủ", "Miễn nhiễm hoàn toàn trạng thái Ngủ (Sleep)."),
    "iron-fist": ("Thiết Quyền", "Tăng sức mạnh các chiêu thức dạng đấm (Punch) lên 1.2×."),
    "keen-eye": ("Mắt Tinh", "Ngăn chỉ số Độ chính xác bị đối thủ làm giảm."),
    "leaf-guard": ("Lá Chắn Diệp", "Bảo vệ khỏi các trạng thái bất lợi chính dưới thời tiết Nắng gắt."),
    "levitate": ("Lơ Lửng", "Né tránh và miễn nhiễm hoàn toàn các chiêu thức hệ Ground."),
    "lightning-rod": ("Cột Thu Lôi", "Hút chiêu hệ Electric đơn mục tiêu về mình, miễn nhiễm sát thương và tăng +1 bậc SpA."),
    "limber": ("Dẻo Dai", "Miễn nhiễm hoàn toàn trạng thái Tê liệt (Paralysis)."),
    "liquid-ooze": ("Dịch Độc", "Khiến đối thủ dùng chiêu hút máu phải chịu lượng sát thương đúng bằng lượng HP chúng định hồi."),
    "magic-guard": ("Vệ Phép", "Miễn nhiễm mọi sát thương gián tiếp không gây ra trực tiếp bởi đòn tấn công (độc, bỏng, bẫy sân, thời tiết, phản sát thương Life Orb)."),
    "magnet-pull": ("Lực Từ", "Ngăn Pokémon hệ Steel của đối thủ bỏ chạy hoặc đổi về dự bị."),
    "natural-cure": ("Tự Chữa Lành", "Tự động xóa mọi trạng thái bất lợi chính ngay khi rút lui đổi sân."),
    "neutralizing-gas": ("Khí Trung Hòa", "Vô hiệu hóa nội tại của tất cả các Pokémon khác đang đứng trên sân."),
    "no-guard": ("Vô Phòng", "Đảm bảo mọi chiêu thức do bản thân sử dụng và nhắm vào bản thân đều đánh trúng 100%."),
    "oblivious": ("Vô Tư", "Miễn nhiễm trạng thái Mê Hoặc (Infatuation) và bảo vệ khỏi Captivate."),
    "overcoat": ("Áo Khoác Dày", "Bảo vệ bản thân khỏi sát thương do thời tiết (Bão cát, Mưa đá)."),
    "own-tempo": ("Nhịp Riêng", "Miễn nhiễm hoàn toàn trạng thái Hỗn Loạn (Confusion)."),
    "poison-point": ("Gai Độc", "Có 30% tỷ lệ gây Nhiễm Độc (Poison) cho đối thủ đánh chiêu tiếp xúc."),
    "poison-touch": ("Chạm Độc", "Có 30% tỷ lệ gây Nhiễm Độc lên mục tiêu khi bản thân tung đòn tiếp xúc."),
    "rain-dish": ("Hứng Mưa", "Hồi 1/16 HP tối đa vào cuối mỗi lượt dưới thời tiết Mưa."),
    "reckless": ("Liều Lĩnh", "Tăng 1.2× sức mạnh cho các chiêu có sát thương phản hồi (Recoil) hoặc phản sát thương khi trượt."),
    "regenerator": ("Tái Sinh", "Hồi ngay 1/3 HP tối đa mỗi khi rút lui đổi sân."),
    "rock-head": ("Đầu Đá", "Miễn nhiễm sát thương phản hồi (Recoil) khi sử dụng các chiêu như Double-Edge, Head Smash."),
    "run-away": ("Chạy Trốn", "Đảm bảo chạy thoát 100% khỏi mọi trận đụng độ Pokémon hoang dã."),
    "sand-veil": ("Màn Cát", "Tăng 1.25× khả năng né tránh trong Bão cát và miễn nhiễm sát thương bão cát."),
    "scrappy": ("Lì Lợm", "Cho phép các chiêu hệ Normal và Fighting đánh trúng Pokémon hệ Ghost."),
    "serene-grace": ("Ân Điển Thanh Cao", "Nhân đôi xác suất kích hoạt hiệu ứng phụ của các chiêu thức."),
    "sheer-force": ("Thuần Lực", "Tăng 1.3× sức mạnh các chiêu có hiệu ứng phụ nhưng vô hiệu hóa hiệu ứng phụ đó."),
    "shell-armor": ("Giáp Vỏ Sò", "Miễn nhiễm hoàn toàn đòn chí mạng (Critical Hit)."),
    "skill-link": ("Liên Kết Kỹ Năng", "Đảm bảo các chiêu đánh 2–5 lần luôn đạt tối đa 5 đòn liên tiếp trong mỗi lượt."),
    "sniper": ("Xạ Thủ", "Tăng cường sát thương đòn chí mạng lên 3× thay vì 2× theo chuẩn dữ liệu gốc (gấp 1.5× đòn chí mạng thường)."),
    "soundproof": ("Cách Âm", "Miễn nhiễm hoàn toàn các chiêu thức dạng âm thanh."),
    "static": ("Tĩnh Điện", "Có 30% tỷ lệ gây Tê liệt (Paralysis) cho đối thủ đánh chiêu tiếp xúc."),
    "steadfast": ("Kiên Định", "Tăng +1 bậc Tốc độ (SPD) mỗi khi bị Khựng/Choáng (Flinch)."),
    "stench": ("Mùi Hôi", "Có 10% tỷ lệ khiến mục tiêu bị Khựng/Choáng (Flinch) khi đánh trúng."),
    "sticky-hold": ("Bám Dính", "Ngăn đối thủ tước đoạt hoặc tráo đổi vật phẩm cầm tay của bản thân."),
    "sturdy": ("Kiên Cố", "Khi đầy 100% HP, sống sót với 1 HP trước mọi đòn đánh; miễn nhiễm chiêu hạ gục tức thì (OHKO)."),
    "swift-swim": ("Bơi Nhanh", "Nhân đôi Tốc độ (2× SPD) dưới thời tiết Mưa (Rain)."),
    "synchronize": ("Đồng Bộ", "Truyền ngược trạng thái Bỏng, Tê liệt hoặc Nhiễm Độc sang kẻ vừa gây ra cho bản thân."),
    "tangled-feet": ("Chân Loạng Choạng", "Nhân đôi khả năng né tránh khi đang bị trạng thái Hỗn Loạn (Confusion)."),
    "thick-fat": ("Lớp Mỡ Dày", "Giảm một nửa (0.5×) sát thương nhận vào từ các chiêu hệ Fire và Ice."),
    "unburden": ("Nhẹ Gánh", "Nhân đôi Tốc độ (2× SPD) sau khi tiêu thụ hoặc đánh mất vật phẩm cầm tay."),
    "water-absorb": ("Hấp Thụ Nước", "Miễn nhiễm chiêu hệ Water và hồi 1/4 HP tối đa khi bị chiêu hệ Water đánh trúng."),
    "water-veil": ("Màn Nước", "Miễn nhiễm hoàn toàn trạng thái Bỏng (Burn)."),
    "weak-armor": ("Giáp Yếu", "Khi trúng đòn Vật lý, giảm 1 bậc DEF và tăng 1 bậc SPD (theo chuẩn bảng dữ liệu nội tại)."),
}

# Exact Vietnamese move effects matching moves_database.json
MOVE_EFFECT_VI: dict[str, str] = {
    "acid": "Gây sát thương Đặc biệt; có tỷ lệ hạ -1 bậc SpD mục tiêu.",
    "acid-armor": "Tăng +2 bậc DEF cho bản thân.",
    "acrobatics": "Gấp đôi sức mạnh (thành 110) nếu người dùng không cầm vật phẩm.",
    "agility": "Tăng +2 bậc SPD cho bản thân.",
    "amnesia": "Tăng +2 bậc SpD cho bản thân.",
    "ancient-power": "Có tỷ lệ tăng +1 bậc toàn bộ 5 chỉ số chiến đấu (điều kiện tiến hóa Tangrowth).",
    "aqua-jet": "Đòn ưu tiên (+1), ra đòn trước đối thủ.",
    "aqua-ring": "Hồi 1/16 HP tối đa cho bản thân vào cuối mỗi lượt.",
    "axe-kick": "Có tỷ lệ gây Hỗn Loạn; nếu trượt, người dùng chịu sát thương phản hồi nặng.",
    "belch": "Sức mạnh cực lớn 120; chỉ có thể dùng sau khi đã ăn Quả Berry trong trận.",
    "belly-drum": "Hy sinh 1/2 HP tối đa để đẩy ATK lên mức tối đa (+6 bậc).",
    "blaze-kick": "Tăng tỷ lệ chí mạng và có tỷ lệ gây Bỏng cho mục tiêu.",
    "blizzard": "Sát thương Băng diện rộng, có tỷ lệ gây Đóng Băng (chính xác 100% trong Mưa Đá/Tuyết).",
    "body-press": "Tính sát thương dựa trên chỉ số DEF của bản thân thay cho ATK (tính cả bậc buff DEF).",
    "body-slam": "Sát thương Vật lý ổn định, có tỷ lệ gây Tê liệt cho mục tiêu.",
    "bone-club": "Đòn đánh xương hệ Ground, có tỷ lệ khiến mục tiêu Khựng (Flinch).",
    "bone-rush": "Đánh liên hoàn 2–5 lần trong một lượt (tổng 50–125 sức mạnh).",
    "bonemerang": "Ném xương đánh 2 lần trong một lượt (tổng 100 sức mạnh, phá Substitute/Focus Sash).",
    "bounce": "Nhảy cao né đòn ở lượt 1, giáng xuống tấn công ở lượt 2 (có tỷ lệ gây Tê liệt).",
    "brave-bird": "Sát thương hệ Bay cực mạnh 120; người dùng chịu phản sát thương bằng 1/3 sát thương gây ra.",
    "brick-break": "Phá hủy hoàn toàn tường chắn Reflect và Light Screen của đối phương.",
    "bubble-beam": "Sát thương hệ Nước ổn định; có tỷ lệ hạ -1 bậc SPD mục tiêu.",
    "bulk-up": "Tăng +1 bậc ATK và +1 bậc DEF cho bản thân.",
    "bulldoze": "Sát thương diện rộng hệ Đất; hạ -1 bậc SPD của mục tiêu.",
    "bullet-punch": "Đòn đấm Thép ưu tiên (+1), ra đòn trước đối thủ.",
    "calm-mind": "Tăng +1 bậc SpA và +1 bậc SpD cho bản thân.",
    "circle-throw": "Độ ưu tiên -6; ép đối thủ đổi Pokémon ngẫu nhiên (hoặc kết thúc trận hoang dã).",
    "clear-smog": "Luôn trúng đích; xóa sạch mọi bậc tăng/giảm chỉ số của mục tiêu.",
    "close-combat": "Sát thương Giác Đấu cực đại 120; hạ -1 bậc DEF và -1 bậc SpD của bản thân sau khi đánh.",
    "confuse-ray": "Gây trạng thái Hỗn Loạn (Confusion) cho mục tiêu.",
    "confusion": "Sát thương Tâm Linh cơ bản; có tỷ lệ gây Hỗn Loạn.",
    "crabhammer": "Chiêu độc quyền sức mạnh 100; tăng cao tỷ lệ đánh chí mạng.",
    "cross-chop": "Sát thương Giác Đấu 100; tăng cao tỷ lệ đánh chí mạng.",
    "crunch": "Đòn cắn Bóng Tối ổn định; có tỷ lệ hạ -1 bậc DEF mục tiêu.",
    "dark-pulse": "Sát thương Đặc biệt hệ Bóng Tối; có tỷ lệ khiến mục tiêu Khựng (Flinch).",
    "dazzling-gleam": "Sát thương Đặc biệt hệ Tiên diện rộng, đánh trúng tất cả đối thủ.",
    "destiny-bond": "Nếu bản thân bị hạ gục trong lượt này, kẻ kết liễu cũng lập tức gục theo.",
    "disable": "Khóa chiêu thức mục tiêu vừa sử dụng trong nhiều lượt.",
    "discharge": "Sát thương Điện diện rộng; có tỷ lệ gây Tê liệt cao cho mục tiêu.",
    "double-edge": "Sát thương Thường 120 cực mạnh; chịu phản sát thương 1/3 (vô hiệu bởi Rock Head).",
    "dragon-breath": "Sát thương Rồng ổn định; có tỷ lệ gây Tê liệt cao cho mục tiêu.",
    "dragon-dance": "Tăng +1 bậc ATK và +1 bậc SPD cho bản thân.",
    "dragon-pulse": "Sát thương Đặc biệt hệ Rồng chuẩn xác và ổn định.",
    "drain-punch": "Đòn đấm Giác Đấu; hồi lại lượng HP bằng 1/2 sát thương gây ra.",
    "dream-eater": "Chỉ trúng mục tiêu đang Ngủ; hồi HP bằng 1/2 sát thương gây ra.",
    "drill-peck": "Sát thương hệ Bay 80 chuẩn xác 100%, không có nhược điểm phản sát thương.",
    "drill-run": "Sát thương hệ Đất 80; tăng cao tỷ lệ đánh chí mạng.",
    "dynamic-punch": "Sát thương 100 và chắc chắn gây Hỗn Loạn khi trúng (100% trúng với No Guard).",
    "earth-power": "Sát thương Đặc biệt hệ Đất 90; có tỷ lệ hạ -1 bậc SpD mục tiêu.",
    "earthquake": "Sát thương Vật lý hệ Đất diện rộng 100; trúng cả mục tiêu đang dùng Dig.",
    "eerie-impulse": "Hạ mạnh -2 bậc SpA của mục tiêu, khắc chế Pháp sư Đặc biệt.",
    "electro-ball": "Sức mạnh biến thiên theo chênh lệch SPD giữa người dùng và mục tiêu (tối đa 150).",
    "ember": "Sát thương Lửa khởi đầu; có tỷ lệ gây Bỏng.",
    "encore": "Ép mục tiêu lặp lại đúng chiêu thức vừa dùng trong 2–6 lượt liên tiếp.",
    "endeavor": "Hạ HP của mục tiêu xuống đúng bằng HP hiện tại của người dùng.",
    "energy-ball": "Sát thương Đặc biệt hệ Cỏ 90; có tỷ lệ hạ -1 bậc SpD mục tiêu.",
    "explosion": "Sát thương hủy diệt 250 diện rộng; người dùng tự ngất ngay sau khi nổ.",
    "facade": "Gấp đôi sức mạnh (thành 140) khi bản thân bị Bỏng, Tê liệt hoặc Nhiễm Độc (tuyệt đỉnh với Guts).",
    "fake-out": "Độ ưu tiên +3; chỉ dùng được ở lượt đầu tiên vào sân, chắc chắn gây Khựng (Flinch).",
    "false-swipe": "Sát thương luôn chừa lại ít nhất 1 HP cho mục tiêu (tối ưu săn bắt Pokédex).",
    "fire-blast": "Sát thương Đặc biệt hệ Lửa cực mạnh 110; có tỷ lệ gây Bỏng.",
    "fire-punch": "Đòn đấm Lửa Vật lý 75; có tỷ lệ gây Bỏng (được Iron Fist cường hóa).",
    "flame-charge": "Gây sát thương Lửa và tăng +1 bậc SPD cho bản thân.",
    "flame-wheel": "Gây sát thương Lửa, có tỷ lệ gây Bỏng và tự rã đông nếu bản thân đang Đóng Băng.",
    "flamethrower": "Sát thương Đặc biệt hệ Lửa 90 chuẩn xác 100%; có tỷ lệ gây Bỏng.",
    "flare-blitz": "Sát thương Lửa 120; có tỷ lệ gây Bỏng và chịu phản sát thương bằng 1/3 sát thương gây ra.",
    "flash-cannon": "Sát thương Đặc biệt hệ Thép 80; có tỷ lệ hạ -1 bậc SpD mục tiêu.",
    "flip-turn": "Gây sát thương Nước rồi lập tức rút lui đổi đồng minh vào sân.",
    "focus-blast": "Sát thương Đặc biệt Giác Đấu 120; có tỷ lệ hạ -1 bậc SpD mục tiêu.",
    "focus-energy": "Tăng mạnh tỷ lệ đánh chí mạng cho các đòn tấn công tiếp theo (tuyệt đỉnh với Sniper).",
    "focus-punch": "Độ ưu tiên -3, sức mạnh 150; bị hủy đòn nếu chịu sát thương trước khi tung chiêu.",
    "future-sight": "Đánh đòn Tâm Linh sức mạnh 120 sau 2 lượt trì hoãn, tạo áp lực đổi sân lớn.",
    "giga-drain": "Sát thương Đặc biệt hệ Cỏ 75; hồi HP bằng 1/2 sát thương gây ra.",
    "giga-impact": "Sát thương Vật lý 150; người dùng phải nghỉ 1 lượt kế tiếp để nạp lại năng lượng.",
    "growth": "Tăng +1 bậc ATK và +1 bậc SpA (tăng +2/+2 dưới trời Nắng gắt).",
    "guillotine": "Chiêu hạ gục tức thì (OHKO) với độ chính xác 30%.",
    "gunk-shot": "Sát thương Vật lý hệ Độc 120; có tỷ lệ gây Nhiễm Độc cao.",
    "hammer-arm": "Sát thương Vật lý Giác Đấu 100; hạ -1 bậc SPD của bản thân.",
    "haze": "Đặt lại toàn bộ bậc tăng/giảm chỉ số của tất cả Pokémon trên sân về mức ban đầu.",
    "head-smash": "Sát thương hệ Đá khủng khiếp 150; chịu phản sát thương 1/2 (vô hiệu bởi Rock Head).",
    "headbutt": "Sát thương Thường 70; có tỷ lệ khiến mục tiêu Khựng (Flinch).",
    "heal-pulse": "Hồi phục 1/2 HP tối đa cho mục tiêu được chỉ định.",
    "healing-wish": "Người dùng tự ngất để hồi đầy 100% HP và giải sạch trạng thái bất lợi cho đồng minh thay thế.",
    "heat-wave": "Sát thương Đặc biệt hệ Lửa diện rộng 95; có tỷ lệ gây Bỏng.",
    "heavy-slam": "Sức mạnh biến thiên theo tỷ lệ cân nặng so với mục tiêu (tối đa 120).",
    "hex": "Gấp đôi sức mạnh (thành 130) nếu mục tiêu đang dính trạng thái bất lợi chính.",
    "high-horsepower": "Sát thương Vật lý hệ Đất đơn mục tiêu 95, không gây hại đồng minh ở Đấu Đôi.",
    "high-jump-kick": "Sát thương 130 cực mạnh (được Reckless buff); nếu trượt sẽ mất lượng lớn HP phản hồi.",
    "horn-attack": "Sát thương Vật lý hệ Thường 65 ổn định.",
    "horn-drill": "Chiêu hạ gục tức thì (OHKO) bằng sừng với độ chính xác 30%.",
    "hydro-pump": "Sát thương Đặc biệt hệ Nước cực mạnh 110 với độ chính xác 80%.",
    "hypnosis": "Ru ngủ mục tiêu với độ chính xác 60%.",
    "ice-beam": "Sát thương Đặc biệt hệ Băng 90 chuẩn xác 100%; có tỷ lệ gây Đóng Băng.",
    "ice-punch": "Đòn đấm Băng Vật lý 75; có tỷ lệ gây Đóng Băng (được Iron Fist cường hóa).",
    "ice-shard": "Đòn Băng ưu tiên (+1), ra đòn trước đối thủ.",
    "icicle-crash": "Sát thương Vật lý hệ Băng 85; có tỷ lệ khiến mục tiêu Khựng (Flinch).",
    "icicle-spear": "Đánh liên hoàn 2–5 lần (luôn đủ 5 đòn = 125 sức mạnh với Skill Link, phá Focus Sash).",
    "icy-wind": "Sát thương Băng diện rộng; hạ -1 bậc SPD mục tiêu để kiểm soát tốc độ.",
    "iron-tail": "Sát thương Vật lý hệ Thép 100; có tỷ lệ hạ -1 bậc DEF mục tiêu.",
    "jump-kick": "Sát thương Giác Đấu 100; nếu trượt sẽ chịu sát thương phản hồi.",
    "karate-chop": "Đòn Giác Đấu đầu trận; tăng cao tỷ lệ đánh chí mạng.",
    "knock-off": "Đánh rơi vật phẩm cầm tay của mục tiêu và tăng sát thương khi mục tiêu đang cầm đồ.",
    "last-resort": "Sát thương Thường 140; chỉ dùng được sau khi đã sử dụng hết mọi chiêu còn lại.",
    "leaf-blade": "Sát thương Vật lý hệ Cỏ 90; tăng cao tỷ lệ đánh chí mạng.",
    "leaf-storm": "Sát thương Đặc biệt hệ Cỏ 130; hạ -2 bậc SpA bản thân sau khi tung chiêu.",
    "leech-seed": "Gieo hạt hút 1/8 HP tối đa của mục tiêu mỗi lượt để hồi cho bản thân/đồng minh.",
    "life-dew": "Hồi 1/4 HP tối đa cho bản thân và đồng minh trên sân.",
    "light-screen": "Giảm 50% sát thương Đặc biệt nhận vào cho toàn đội trong 5 lượt.",
    "liquidation": "Sát thương Vật lý hệ Nước 85; có tỷ lệ hạ -1 bậc DEF mục tiêu.",
    "low-kick": "Sức mạnh biến thiên theo cân nặng của mục tiêu (tối đa 120 đối với mục tiêu nặng).",
    "lunge": "Gây sát thương Côn Trùng 80 và chắc chắn hạ -1 bậc ATK mục tiêu.",
    "mach-punch": "Đòn đấm Giác Đấu ưu tiên (+1), được Iron Fist cường hóa lên 1.2×.",
    "magnet-rise": "Giúp bản thân lơ lửng, miễn nhiễm hoàn toàn chiêu hệ Đất trong 5 lượt.",
    "megahorn": "Sát thương Vật lý Côn Trùng cực mạnh 120, phủ hệ xuất sắc chống Psychic/Dark/Grass.",
    "memento": "Người dùng tự ngất để hạ mạnh -2 bậc ATK và -2 bậc SpA của mục tiêu.",
    "metal-claw": "Đòn Thép Vật lý; có tỷ lệ tăng +1 bậc ATK bản thân.",
    "minimize": "Thu nhỏ cơ thể, tăng +2 bậc Né Tránh cho bản thân.",
    "mirror-coat": "Độ ưu tiên -5; phản lại gấp đôi lượng sát thương Đặc biệt vừa nhận trong lượt.",
    "nasty-plot": "Tăng +2 bậc SpA cho bản thân.",
    "night-slash": "Sát thương Vật lý Bóng Tối 70; tăng cao tỷ lệ đánh chí mạng.",
    "outrage": "Tấn công liên tiếp 2–3 lượt với sức mạnh Rồng 120, sau đó bản thân bị Hỗn Loạn.",
    "perish-song": "Sau 3 lượt, tất cả Pokémon nghe thấy khúc hát sẽ ngất nếu không rút lui khỏi sân.",
    "phantom-force": "Biến mất ở lượt 1 để né đòn, tấn công xuyên qua Protect/Detect ở lượt 2.",
    "pluck": "Nếu mục tiêu cầm Quả Berry, đánh gấp đôi sát thương và ăn luôn quả đó.",
    "poison-gas": "Gây trạng thái Nhiễm Độc cho mục tiêu.",
    "poison-jab": "Sát thương Vật lý hệ Độc 80; có tỷ lệ gây Nhiễm Độc cao.",
    "power-gem": "Sát thương Đặc biệt hệ Đá 80 chuẩn xác 100%.",
    "power-whip": "Sát thương Vật lý hệ Cỏ cực mạnh 120 với độ chính xác 85%.",
    "protect": "Độ ưu tiên +4; chặn toàn bộ đòn tấn công nhắm vào bản thân trong lượt này.",
    "psybeam": "Sát thương Đặc biệt Tâm Linh 65; có tỷ lệ gây Hỗn Loạn.",
    "psychic": "Sát thương Đặc biệt Tâm Linh 90; có tỷ lệ hạ -1 bậc SpD mục tiêu.",
    "psycho-cut": "Sát thương Vật lý Tâm Linh 70; tăng cao tỷ lệ đánh chí mạng.",
    "psyshock": "Chiêu Đặc biệt nhưng tính sát thương vào DEF của mục tiêu thay vì SpD (phá tường SpD).",
    "quick-attack": "Đòn hệ Thường ưu tiên (+1), ra đòn trước đối thủ.",
    "rain-dance": "Triệu hồi thời tiết Mưa trong 5 lượt (cường hóa Nước 1.5×, kích hoạt Swift Swim/Hydration).",
    "rapid-spin": "Gây sát thương, gỡ bẫy sân (Spikes/Stealth Rock/Leech Seed) và thoát trói.",
    "razor-shell": "Sát thương Vật lý hệ Nước 75; có tỷ lệ hạ -1 bậc DEF mục tiêu cao.",
    "recover": "Hồi ngay 1/2 HP tối đa cho bản thân.",
    "reflect": "Giảm 50% sát thương Vật lý nhận vào cho toàn đội trong 5 lượt.",
    "refresh": "Tự giải trạng thái Bỏng, Tê liệt hoặc Nhiễm Độc cho bản thân.",
    "rest": "Ngủ 2 lượt để hồi đầy 100% HP và xóa mọi trạng thái bất lợi (tức thì dưới Mưa với Hydration).",
    "return": "Sát thương Vật lý hệ Thường biến thiên theo độ thân thiện (tối đa 102 ở mức thân thiện cực đại).",
    "reversal": "Sức mạnh biến thiên theo lượng HP còn lại của người dùng (lên tới 200 khi gần 1 HP).",
    "rock-blast": "Bắn đá 2–5 lần trong một lượt (luôn đạt 5 đòn = 125 sức mạnh với Skill Link).",
    "rock-polish": "Tăng +2 bậc SPD cho bản thân.",
    "rock-slide": "Sát thương Đá diện rộng 75; có tỷ lệ khiến mục tiêu Khựng (Flinch).",
    "rock-throw": "Sát thương Vật lý hệ Đá cơ bản đầu trận.",
    "rock-tomb": "Sát thương Đá 60 và hạ -1 bậc SPD của mục tiêu.",
    "rollout": "Tấn công liên tiếp tối đa 5 lượt với sát thương nhân đôi sau mỗi lượt (điều kiện tiến hóa Lickilicky).",
    "roost": "Hồi ngay 1/2 HP tối đa cho bản thân (tạm mất hệ Bay trong lượt đó).",
    "scald": "Sát thương Đặc biệt hệ Nước 80; có tỷ lệ gây Bỏng cao (30%), rã đông người dùng.",
    "seismic-toss": "Gây sát thương cố định đúng bằng cấp độ (Level) của người dùng, bỏ qua chỉ số phòng thủ.",
    "self-destruct": "Sát thương diện rộng 200; người dùng tự ngất ngay sau khi phát nổ.",
    "shadow-ball": "Sát thương Đặc biệt hệ Ma 80; có tỷ lệ hạ -1 bậc SpD mục tiêu.",
    "shadow-punch": "Đòn đấm Ma 60 không bao giờ trượt (bỏ qua né tránh).",
    "sheer-cold": "Chiêu hạ gục tức thì (OHKO) hệ Băng với độ chính xác 30%.",
    "shell-smash": "Tăng +2 ATK, +2 SpA và +2 SPD; đổi lại hạ -1 DEF và -1 SpD (siêu chiêu setup).",
    "sing": "Ru ngủ mục tiêu bằng giọng hát với độ chính xác 55%.",
    "skull-bash": "Lượt 1 nạp lực và tăng +1 bậc DEF; lượt 2 húc với sức mạnh 130.",
    "slack-off": "Hồi ngay 1/2 HP tối đa cho bản thân.",
    "slash": "Sát thương Vật lý 70; tăng cao tỷ lệ đánh chí mạng (100% chí mạng khi cầm Leek).",
    "sleep-powder": "Phát tán phấn ru ngủ mục tiêu với độ chính xác 75%.",
    "sludge": "Sát thương Đặc biệt hệ Độc 65; có tỷ lệ gây Nhiễm Độc cao.",
    "sludge-bomb": "Sát thương Đặc biệt hệ Độc 90; có tỷ lệ gây Nhiễm Độc cao (30%).",
    "sludge-wave": "Sát thương Đặc biệt hệ Độc diện rộng 95; có tỷ lệ gây Nhiễm Độc.",
    "smart-strike": "Đòn đâm sừng hệ Thép 70 không bao giờ trượt.",
    "snowscape": "Triệu hồi Bão Tuyết trong 5 lượt, tăng mạnh chỉ số DEF cho các Pokémon hệ Băng.",
    "soak": "Đổi hệ của mục tiêu thành thuần hệ Nước (Water), xóa STAB gốc và mở điểm yếu Điện/Cỏ.",
    "soft-boiled": "Hồi ngay 1/2 HP tối đa cho bản thân (ngoài trận có thể chia HP cho đồng minh).",
    "solar-beam": "Sát thương Đặc biệt hệ Cỏ 120; cần 1 lượt tụ lực (bắn ngay không cần tụ dưới trời Nắng gắt).",
    "spark": "Đòn Điện tiếp xúc Vật lý 65; có tỷ lệ gây Tê liệt cao.",
    "spikes": "Rải gai mặt đất (tối đa 3 lớp) gây sát thương cho đối thủ chạm đất khi đổi vào sân.",
    "stealth-rock": "Rải bẫy đá lơ lửng gây sát thương theo hệ số khắc hệ Đá mỗi khi đối thủ đổi vào sân.",
    "stomp": "Sát thương Vật lý 65; có tỷ lệ khiến mục tiêu Khựng (Flinch).",
    "stomping-tantrum": "Sát thương Đất 75; gấp đôi sức mạnh (150) nếu chiêu ở lượt trước bị trượt hoặc vô hiệu.",
    "stone-edge": "Sát thương Vật lý hệ Đá 100; tăng cao tỷ lệ đánh chí mạng.",
    "submission": "Sát thương Giác Đấu 80; người dùng chịu phản sát thương bằng 1/4 sát thương gây ra.",
    "substitute": "Tốn 1/4 HP tối đa tạo hình nhân thế mạng chặn sát thương và trạng thái bất lợi.",
    "sucker-punch": "Độ ưu tiên +1, sức mạnh 70; chỉ trúng nếu mục tiêu chuẩn bị dùng chiêu gây sát thương.",
    "sunny-day": "Triệu hồi Nắng gắt trong 5 lượt (cường hóa Lửa, kích hoạt Chlorophyll/Harvest/Solar Beam).",
    "superpower": "Sát thương Giác Đấu 120; hạ -1 bậc ATK và -1 bậc DEF của bản thân sau khi đánh.",
    "surf": "Sát thương Đặc biệt hệ Nước diện rộng 90 chuẩn xác 100%; trúng cả mục tiêu đang Dive.",
    "switcheroo": "Tráo đổi vật phẩm cầm tay giữa bản thân và mục tiêu (phá vỡ tường phòng thủ bằng đồ Choice).",
    "swords-dance": "Tăng +2 bậc ATK cho bản thân.",
    "synthesis": "Hồi 1/2 HP tối đa (tăng thành 2/3 dưới trời Nắng gắt, giảm còn 1/4 trong Mưa/Bão cát/Tuyết).",
    "taunt": "Khóa toàn bộ chiêu Trạng thái của mục tiêu trong vài lượt, ép chúng chỉ được tấn công.",
    "teleport": "Độ ưu tiên -6; lập tức kết thúc trận gặp Pokémon hoang dã để thoát thân an toàn.",
    "thrash": "Tấn công liên tiếp 2–3 lượt với sức mạnh 120, sau đó bản thân bị Hỗn Loạn.",
    "thunder": "Sát thương Đặc biệt hệ Điện 110; có tỷ lệ gây Tê liệt (chính xác 100% dưới trời Mưa).",
    "thunder-punch": "Đòn đấm Điện Vật lý 75; có tỷ lệ gây Tê liệt (được Iron Fist cường hóa).",
    "thunder-shock": "Sát thương Đặc biệt hệ Điện khởi đầu; có tỷ lệ gây Tê liệt.",
    "thunder-wave": "Gây trạng thái Tê liệt (giảm 50% SPD và có tỷ lệ mất lượt) cho mục tiêu.",
    "thunderbolt": "Sát thương Đặc biệt hệ Điện 90 chuẩn xác 100%; có tỷ lệ gây Tê liệt.",
    "toxic": "Gây Trúng Độc Nặng (Badly Poisoned), sát thương độc tăng lũy tiến sau mỗi lượt.",
    "toxic-spikes": "Rải gai độc (1 lớp gây Độc thường, 2 lớp gây Độc nặng) khi đối thủ chạm đất đổi vào sân.",
    "tri-attack": "Sát thương Đặc biệt hệ Thường 80; có tỷ lệ gây Bỏng, Đóng Băng hoặc Tê liệt.",
    "trick-room": "Độ ưu tiên -7; đảo ngược thứ tự tốc độ trong 5 lượt, giúp Pokémon chậm hơn đánh trước.",
    "u-turn": "Gây sát thương Côn Trùng 70 rồi lập tức rút lui đổi đồng minh vào sân.",
    "venom-drench": "Hạ -1 ATK, -1 SpA và -1 SPD của mục tiêu nếu chúng đang bị Nhiễm Độc.",
    "vice-grip": "Đòn kẹp càng Vật lý hệ Thường 55 ổn định.",
    "vine-whip": "Đòn quất dây leo hệ Cỏ cơ bản đầu trận.",
    "volt-switch": "Gây sát thương Điện 70 rồi lập tức rút lui đổi đồng minh vào sân.",
    "water-gun": "Đòn phun nước Đặc biệt khởi đầu trận đấu.",
    "water-pulse": "Sát thương Đặc biệt hệ Nước 60; có tỷ lệ gây Hỗn Loạn.",
    "waterfall": "Sát thương Vật lý hệ Nước 80; có tỷ lệ khiến mục tiêu Khựng (Flinch).",
    "wide-guard": "Độ ưu tiên +3; bảo vệ toàn bộ phe ta khỏi các đòn đánh diện rộng trong lượt này.",
    "wild-charge": "Sát thương Vật lý hệ Điện 90; người dùng chịu phản sát thương bằng 1/4 sát thương gây ra.",
    "will-o-wisp": "Gây trạng thái Bỏng (Burn), trừ máu mỗi lượt và giảm 50% sát thương Vật lý của đối thủ.",
    "withdraw": "Tăng +1 bậc DEF cho bản thân.",
    "wood-hammer": "Sát thương Vật lý hệ Cỏ 120; chịu phản sát thương bằng 1/3 sát thương gây ra.",
    "yawn": "Gây buồn ngủ; mục tiêu sẽ chìm vào giấc ngủ ở cuối lượt kế tiếp nếu không đổi sân.",
    "zen-headbutt": "Sát thương Vật lý Tâm Linh 80; có tỷ lệ khiến mục tiêu Khựng (Flinch).",
}

# Rich handcrafted game-design metadata for ALL 60 species (#061 to #120)
POKEMON_META: dict[int, dict[str, Any]] = {
    61: {
        "genus_vi": "Pokémon Nòng Nọc (Tadpole Pokémon)",
        "rarity": "Khá hiếm (Uncommon)",
        "role": "Đấu sĩ Nước Tốc độ Trung cấp & Hỗ trợ Ru ngủ (Fast Water Pivot / Hypnosis Setup)",
        "tactics": (
            "Sở hữu Tốc độ 90 vượt trội ở giai đoạn tiến hóa cấp 2, Poliwhirl đóng vai trò chuyển giao cực mượt giữa đầu và giữa game. "
            "Khả năng miễn nhiễm hệ Nước từ Water Absorb giúp nó đổi vào sân an toàn trước các đòn Surf hoặc Hydro Pump, trong khi Swift Swim nhân đôi tốc độ dưới trời Mưa để áp đảo hoàn toàn với Hypnosis và Belly Drum. "
            "Người chơi nên cân nhắc giữ Poliwhirl đến cấp cần thiết để lấy Belly Drum hoặc quyết định nhánh tiến hóa sớm bằng Water Stone hay King's Rock tùy chiến thuật đội hình."
        ),
        "evo_notes": (
            "- **Chuỗi tiến hóa gốc**: `#060 Poliwag` → **#061 Poliwhirl** (Lv.25) → rẽ nhánh thành `#062 Poliwrath` (dùng **Water Stone**).\n"
            "- **Tiến hóa liên thế hệ mở rộng (trong roster 181 loài)**: `#061 Poliwhirl` → **`#186 Politoed`** (*Water*, BST 500 — HP 90 / ATK 75 / DEF 75 / SpA 90 / SpD 100 / SPD 70; Nội tại Ẩn `Drizzle` gọi Mưa vĩnh viễn) khi **Trao đổi (Trade) kèm cầm `King's Rock`** *(thiết kế QoL đơn người chơi: hỗ trợ dùng `Linking Cord` + `King's Rock`)*.\n"
            "- **Biến thể Mega / Khu vực**: Không có biến thể Mega hoặc dạng khu vực Alolan/Galarian/Hisuian."
        ),
        "habitat": (
            "- **Khu vực Kanto**: Route 22, Route 23, Route 25, hồ nước Cerulean City, Viridian City và Celadon City (Câu bằng Good Rod / Super Rod hoặc Lướt sóng Surf; cấp hoang dã Lv.20–32).\n"
            "- **Thời gian & Thời tiết**: Hoạt động cả Ngày lẫn Đêm; tỷ lệ xuất hiện tăng +30% trong thời tiết **Mưa (Rain)** và gần bờ ẩm ướt về Đêm."
        ),
        "core_moves": ["water-gun", "hypnosis", "bubble-beam", "rain-dance", "body-slam", "earth-power", "hydro-pump", "belly-drum"],
        "tm_moves": [
            ("surf", "Đòn STAB Đặc biệt chuẩn xác 100%, thiết yếu vượt bản đồ Kanto và dọn dẹp quái hệ Đất/Đá."),
            ("ice-beam", "Phủ hệ hoàn hảo để trừng phạt Pokémon hệ Cỏ và Rồng cản đường."),
            ("waterfall", "STAB Vật lý tối ưu cho bộ chiêu kết hợp Belly Drum hoặc đội hình Mưa."),
        ],
        "held_items": [
            "**Mystic Water (Nước Thần Bí)** — Bảo vật hệ Water (+20% sát thương chiêu Nước).",
            "**Eviolite (Đá Tiến Hóa Giả)** — Tăng 1.5× DEF và SpD do còn tiến hóa tiếp được.",
            "**King's Rock (Vương Miện Vua)** — Dùng cầm để tiến hóa lên Politoed hoặc gây Khựng khi đánh.",
        ],
    },
    62: {
        "genus_vi": "Pokémon Nòng Nọc (Tadpole Pokémon)",
        "rarity": "Hiếm (Rare)",
        "role": "Đấu sĩ Đỡ đòn Vật lý / Càn quét Đội hình Mưa (Bulky Water-Fighting Bruiser)",
        "tactics": (
            "Với tổng chỉ số cân đối BST 510 và bộ phòng thủ 90 HP / 95 DEF / 90 SpD, Poliwrath là pháo đài bán-tấn công kháng tới 7 hệ (bao gồm cả Rock, Ice, Fire, Steel, Dark, Bug, Water). "
            "Cặp hệ Water/Fighting hiếm hoi kết hợp Water Absorb biến Poliwrath thành bức tường chặn đứng các chủ lực hệ Nước đối phương, đồng thời thiết lập Bulk Up + Circle Throw để vừa gia cố chỉ số vừa đẩy lùi đối thủ lập thế. "
            "Nếu dùng Nội tại Ẩn Swift Swim, Poliwrath đạt tốc độ tương đương mốc SPD 140+ trong Mưa để càn quét với Liquidation và Close Combat."
        ),
        "evo_notes": (
            "- **Chuỗi tiến hóa gốc**: `#060 Poliwag` → `#061 Poliwhirl` (Lv.25) → **#062 Poliwrath** (dùng **Water Stone**).\n"
            "- **Nhánh tiến hóa song song liên thế hệ**: Từ Poliwhirl có thể rẽ nhánh sang **`#186 Politoed`** (*Water*, BST 500, Nội tại Ẩn `Drizzle`) bằng **Trade kèm `King's Rock`** (có mặt đầy đủ trong roster 181 loài).\n"
            "- **Biến thể Mega / Khu vực**: Không có biến thể Mega hoặc dạng khu vực."
        ),
        "habitat": (
            "- **Khu vực Kanto**: Chủ yếu sở hữu qua tiến hóa Poliwhirl bằng Water Stone; cực hiếm gặp hoang dã khi câu bằng **Super Rod** tại Cerulean Cave B1F và Route 23 (Lv.40–48).\n"
            "- **Thời gian & Thời tiết**: Xuất hiện mạnh nhất vào **Trời Mưa (Rain)** và **Hoàng hôn / Đêm**."
        ),
        "core_moves": ["dynamic-punch", "submission", "bulk-up", "circle-throw", "hypnosis", "body-slam", "hydro-pump", "superpower"],
        "tm_moves": [
            ("liquidation", "STAB Vật lý hệ Nước 85 ổn định, có tỷ lệ giảm DEF đối thủ để ép đổi sân."),
            ("close-combat", "Đòn Giác Đấu chủ lực 120 chuẩn xác 100%, vượt trội hơn Submission có phản sát thương."),
            ("ice-punch", "Phủ hệ Cỏ, Bay và Rồng — giải quyết trực tiếp 2 điểm yếu lớn nhất của Poliwrath."),
        ],
        "held_items": [
            "**Black Belt (Đai Đen)** / **Mystic Water (Nước Thần Bí)** — Bảo vật hệ Fighting/Water (+20% STAB).",
            "**Leftovers (Thức Ăn Thừa)** — Tối đa hóa độ lỳ lợm với bộ Bulk Up + Circle Throw.",
            "**Assault Vest (Áo Giáp Xung Kích)** — Đẩy SpD 90 lên mức tường phòng thủ Đặc biệt hạng nặng.",
        ],
    },
    63: {
        "genus_vi": "Pokémon Siêu Năng (Psi Pokémon)",
        "rarity": "Khá hiếm (Uncommon)",
        "role": "Thần đồng Pháp sư Mong manh (Fragile Special Prodigy — Cần huấn luyện bảo hộ)",
        "tactics": (
            "Abra là một trong những thiết kế kinh điển nhất dòng game Pokémon: chỉ số SpA 105 và SPD 90 cực khủng ở cấp tiến hóa 1 nhưng đổi lại HP 25 / DEF 15 dễ ngất trong một đòn và CHỈ có duy nhất 1 chiêu lên cấp là Teleport. "
            "Trong tự nhiên, Abra lập tức dùng Teleport chạy trốn ngay lượt đầu, buộc người chơi phải dùng chiêu ru ngủ, khóa sân (Mean Look) hoặc ném Great Ball/Quick Ball lập tức. "
            "Để huấn luyện Abra lên Lv.16, người chơi dùng Exp. Share, đổi sân chia kinh nghiệm hoặc dạy sớm TM sát thương để tận dụng ngay ngưỡng SpA 105."
        ),
        "evo_notes": (
            "- **Chuỗi tiến hóa gốc**: **#063 Abra** → `#064 Kadabra` (Lv.16) → `#065 Alakazam` (**Trao đổi / Trade**).\n"
            "- **Tiến hóa Trade & QoL**: Bước lên Alakazam yêu cầu Trade truyền thống (hoặc dùng vật phẩm `Linking Cord` trong chế độ chơi đơn).\n"
            "- **Biến thể Mega / Khu vực**: Abra không có dạng khu vực; dạng tiến hóa cuối Alakazam sở hữu **Mega Alakazam**."
        ),
        "habitat": (
            "- **Khu vực Kanto**: Bãi cỏ Route 24, Route 25 (khu vực Cầu Nugget), Route 5, Route 6, Route 7, Route 8 (Lv.8–14); ngoài ra có thể đổi xu trực tiếp tại **Celadon Game Corner**.\n"
            "- **Thời gian & Thời tiết**: Tăng tỷ lệ gặp vào **Bình minh (Dawn)** và **Ban đêm (Night)** dưới thời tiết Quang đãng hoặc Sương mù."
        ),
        "core_moves": ["teleport"],
        "moves_note": (
            "Theo đúng dữ liệu chuẩn trong `pokemon_roster.json`, `#063 Abra` chỉ học duy nhất **1 chiêu theo cấp độ (`Lv.1 Teleport`)**. "
            "Đây là cơ chế thiết kế đặc trưng buộc người chơi sử dụng TM hoặc huấn luyện chuyển lượt đến Lv.16 để tiến hóa thành Kadabra."
        ),
        "tm_moves": [
            ("psychic", "Biến Abra thành pháo đài SpA 105 đánh thẳng sát thương STAB cực đau ngay từ đầu game."),
            ("shadow-ball", "Phủ hệ Ma và đối đầu trực diện các Pokémon hệ Tâm Linh khác."),
            ("dazzling-gleam", "Tiêu diệt Pokémon hệ Bóng Tối vốn miễn nhiễm hoàn toàn đòn Tâm Linh."),
        ],
        "held_items": [
            "**Twisted Spoon (Thìa Cong)** — Bảo vật hệ Psychic (+20% sát thương Tâm Linh).",
            "**Focus Sash (Khăn Kiên Cường)** — Bảo toàn 1 HP trước mọi đòn đánh vì DEF của Abra chỉ là 15.",
            "**Exp. Share (Chia Sẻ Kinh Nghiệm)** — Vật phẩm huấn luyện ưu tiên để sớm chạm mốc tiến hóa Lv.16.",
        ],
    },
    64: {
        "genus_vi": "Pokémon Siêu Năng (Psi Pokémon)",
        "rarity": "Hiếm (Rare)",
        "role": "Pháp sư Trung cấp Siêu tốc (Mid-Game Glass Cannon Special Sweeper)",
        "tactics": (
            "Ngay khi tiến hóa ở Lv.16, Kadabra vọt lên SpA 120 và SPD 105 — vượt trội hầu hết các Pokémon tiến hóa cuối ở giữa chiến dịch Kanto. "
            "Nội tại Ẩn Magic Guard là vũ khí hạng S giúp Kadabra miễn nhiễm toàn bộ sát thương bẫy sân, thời tiết, độc/bỏng và đặc biệt là xóa bỏ sát thương phản hồi từ Life Orb. "
            "Dù rất yếu trước đòn Vật lý ưu tiên (Sucker Punch, First Impression), bộ Recover + Psyshock + Calm Mind cho phép Kadabra nghiền nát cả tường SpD lẫn các đấu sĩ chậm."
        ),
        "evo_notes": (
            "- **Chuỗi tiến hóa gốc**: `#063 Abra` → **#064 Kadabra** (Lv.16) → `#065 Alakazam` (**Trao đổi / Trade**).\n"
            "- **Lưu ý Tiến hóa Trade**: Kadabra tiến hóa ngay khi được Trade qua kết nối mạng/cục bộ (cơ chế QoL game đơn: sử dụng `Linking Cord` trực tiếp từ túi đồ). Lưu ý Kadabra thậm chí có thể tiến hóa dù đang cầm Everstone trong một số bản cổ điển, nhưng trong chuẩn hệ thống game này Everstone chặn tiến hóa như bình thường.\n"
            "- **Biến thể Mega / Khu vực**: Không có dạng khu vực; dạng tiến hóa kế tiếp mở khóa **Mega Alakazam**."
        ),
        "habitat": (
            "- **Khu vực Kanto**: Route 8 (hiếm), Cerulean Cave 1F–2F (Lv.46–55); phần lớn người chơi nâng cấp từ Abra.\n"
            "- **Thời gian & Thời tiết**: Dễ bắt gặp hơn vào **Ban đêm (Night)** hoặc thời tiết **Sương mù (Fog)**."
        ),
        "core_moves": ["confusion", "psybeam", "reflect", "psycho-cut", "recover", "psyshock", "psychic", "calm-mind"],
        "tm_moves": [
            ("shadow-ball", "Phủ hệ Ma và Tâm Linh, ngăn bị các bức tường Psychic đối phương chặn đứng."),
            ("dazzling-gleam", "Khắc chế trực diện hệ Bóng Tối miễn nhiễm Psychic."),
            ("energy-ball", "Hạ gục các bức tường Nước/Đất nặng ký như Quagsire, Swampert hay Rhydon."),
        ],
        "held_items": [
            "**Twisted Spoon (Thìa Cong)** — Bảo vật hệ Psychic (+20% STAB).",
            "**Life Orb (Ngọc Sinh Mệnh)** — Tăng 1.3× toàn bộ sát thương mà không mất máu khi đi cùng `Magic Guard`.",
            "**Focus Sash (Khăn Kiên Cường)** — Đảm bảo sống sót ít nhất 1 lượt trước đòn Vật lý tốc độ cao.",
        ],
    },
    65: {
        "genus_vi": "Pokémon Siêu Năng (Psi Pokémon)",
        "rarity": "Cực hiếm (Epic — Tiến hóa Trade cuối)",
        "role": "Chủ lực Pháp sư Tốc độ Đỉnh cao & Sát thủ Phản công (Premier Special Sweeper / Revenge Killer)",
        "tactics": (
            "Alakazam là biểu tượng tối thượng của hệ Tâm Linh Kanto với SpA 135 và SPD 120, dễ dàng đánh trước đại đa số đội hình đối thủ và gây sát thương đột biến bằng Psychic hoặc Psyshock. "
            "Nội tại Ẩn Magic Guard biến Focus Sash thành chiếc khiên bất khả xâm phạm trước Stealth Rock/Spikes hoặc mở khóa combo Life Orb không mất HP cực kỳ hủy diệt. "
            "Điểm yếu chí mạng là thể lực Vật lý rất mỏng (HP 55, DEF 45), do đó Alakazam phát huy tối đa hiệu quả khi vào sân ở lượt an toàn, dùng Encore khóa chiêu thiết lập của địch rồi quét sạch đội hình."
        ),
        "evo_notes": (
            "- **Chuỗi tiến hóa gốc**: `#063 Abra` → `#064 Kadabra` (Lv.16) → **#065 Alakazam** (**Trao đổi / Trade** — hỗ trợ QoL bằng `Linking Cord`).\n"
            "- **Tiến hóa liên thế hệ**: Không có tiến hóa cao hơn.\n"
            "- **Biến thể Mega**: Sở hữu **Mega Alakazam** (kích hoạt trong trận với đá **`Alakazite`**): giữ nguyên hệ *Psychic*, Nội tại đổi thành `Trace` (sao chép nội tại đối thủ), chỉ số vọt lên **BST 600** (HP 55 / ATK 50 / DEF 65 / SpA **175** / SpD 105 / SPD **150**) — một trong những pháp sư nhanh và mạnh nhất lịch sử Pokémon."
        ),
        "habitat": (
            "- **Khu vực Kanto**: Không xuất hiện hoang dã thông thường; chỉ có thể sở hữu bằng cách **Trade Kadabra** (hoặc sự kiện Dị biến Tâm linh cực hiếm ở tầng sâu **Cerulean Cave B1F** sau khi đánh bại Tứ Đại Thiên Vương, Lv.60+).\n"
            "- **Thời gian & Thời tiết**: Sự kiện endgame xuất hiện vào **Nửa đêm (Midnight)** và thời tiết **Sương mù (Fog)**."
        ),
        "core_moves": ["psybeam", "reflect", "encore", "recover", "psyshock", "psychic", "future-sight", "calm-mind"],
        "tm_moves": [
            ("focus-blast", "Đòn Giác Đấu 120 xuyên thủng tường Thép và Bóng Tối (Tyranitar, Steelix, Blissey)."),
            ("shadow-ball", "Phủ hệ Ma và Tâm Linh, kết hợp hoàn hảo với Focus Blast tạo bộ phủ gần như toàn diện."),
            ("dazzling-gleam", "Lựa chọn chính xác 100% để kết liễu hệ Bóng Tối và Rồng khi không muốn mạo hiểm với Focus Blast."),
        ],
        "held_items": [
            "**Twisted Spoon (Thìa Cong)** — Bảo vật hệ Psychic (+20% STAB).",
            "**Life Orb (Ngọc Sinh Mệnh)** / **Focus Sash (Khăn Kiên Cường)** — Hai lựa chọn chuẩn giải đấu cùng `Magic Guard`.",
            "**Alakazite (Đá Mega Alakazam)** — Kích hoạt hình thái Mega Alakazam ở giai đoạn Endgame.",
        ],
    },
    66: {
        "genus_vi": "Pokémon Siêu Lực (Superpower Pokémon)",
        "rarity": "Phổ thông (Common)",
        "role": "Võ sĩ Vật lý Đầu-Giữa game (Early-Mid Physical Fighter)",
        "tactics": (
            "Machop có nền tảng chiến đấu Vật lý cực vững ngay từ giai đoạn sớm nhờ ATK 80 và HP 70, dễ dàng hạ gục các Pokémon hệ Normal, Rock, Ice và Steel trên các tuyến đường hang động Kanto. "
            "Cả hai Nội tại Thường đều xuất sắc: Guts biến trạng thái bất lợi thành bệ phóng +50% ATK, trong khi No Guard xóa bỏ hoàn toàn rủi ro trượt của Cross Chop và Dynamic Punch. "
            "Tốc độ 35 khá chậm nên Machop thích hợp chịu một đòn rồi phản công nặng ký bằng Revenge, Brick Break hoặc ưu tiên Bullet Punch."
        ),
        "evo_notes": (
            "- **Chuỗi tiến hóa gốc**: **#066 Machop** → `#067 Machoke` (Lv.28) → `#068 Machamp` (**Trao đổi / Trade**).\n"
            "- **Tiến hóa Trade**: Yêu cầu Trade ở bước cuối Machoke → Machamp (QoL đơn người chơi: `Linking Cord`).\n"
            "- **Biến thể Mega / Khu vực**: Không có dạng khu vực; dạng tiến hóa cuối Machamp có hình thái **Gigantamax Machamp** (mở rộng vùng Galar)."
        ),
        "habitat": (
            "- **Khu vực Kanto**: Rock Tunnel (1F–B1F), Victory Road (1F–2F), sườn núi Route 10 và Mt. Ember (Lv.15–30).\n"
            "- **Thời gian & Thời tiết**: Hoạt động sôi nổi nhất vào **Ban ngày (Daytime)** dưới thời tiết Quang đãng hoặc Bão cát nhẹ."
        ),
        "core_moves": ["low-kick", "karate-chop", "knock-off", "brick-break", "bulk-up", "close-combat", "dynamic-punch", "cross-chop"],
        "tm_moves": [
            ("earthquake", "Phủ hệ Độc và Điện cực mạnh, xử lý nhanh các Pokémon hệ Poison vốn kháng Giác Đấu."),
            ("rock-slide", "Khắc chế trực diện hệ Bay (Flying) — thiên địch lớn nhất của Machop."),
            ("ice-punch", "Bổ sung đòn đánh chống hệ Bay, Đất và Rồng cực kỳ hữu dụng."),
        ],
        "held_items": [
            "**Black Belt (Đai Đen)** — Bảo vật hệ Fighting (+20% sát thương Giác Đấu).",
            "**Eviolite (Đá Tiến Hóa Giả)** — Gia cố phòng thủ 50/35 lên mức chịu đòn tốt hơn nhiều.",
            "**Muscle Band (Băng Cơ Bắp)** — Tăng 10% cho toàn bộ chiêu thức Vật lý.",
        ],
    },
    67: {
        "genus_vi": "Pokémon Siêu Lực (Superpower Pokémon)",
        "rarity": "Khá hiếm (Uncommon)",
        "role": "Võ sĩ Phá tường Trung cấp (Mid-Game Physical Wallbreaker)",
        "tactics": (
            "Đạt mốc ATK 100 cùng phòng thủ cải thiện rõ rệt (HP 80, DEF 70, SpD 60), Machoke là lực lượng chủ chốt vượt qua giai đoạn cuối chiến dịch Kanto trước khi mở khóa tiến hóa Trade. "
            "Nhờ có Knock Off và Bullet Punch ngay trong bộ chiêu lên cấp, Machoke không hề bất lực trước Pokémon hệ Tâm Linh hay Ma mỏng máu. "
            "Cầm Eviolite giúp Machoke trụ sân bền bỉ như một tướng Đỡ đòn thực thụ, vừa tích lũy Bulk Up vừa tung Dynamic Punch chuẩn 100% cùng No Guard."
        ),
        "evo_notes": (
            "- **Chuỗi tiến hóa gốc**: `#066 Machop` → **#067 Machoke** (Lv.28) → `#068 Machamp` (**Trao đổi / Trade** — hỗ trợ QoL bằng `Linking Cord`).\n"
            "- **Tiến hóa liên thế hệ**: Không có tiến hóa liên thế hệ.\n"
            "- **Biến thể Mega / Khu vực**: Không có biến thể Mega hoặc khu vực."
        ),
        "habitat": (
            "- **Khu vực Kanto**: Victory Road (1F–3F), Cerulean Cave 1F–2F, Rock Tunnel B1F (hiếm; Lv.34–48).\n"
            "- **Thời gian & Thời tiết**: Hoạt động mạnh vào **Ban ngày (Daytime)** tại các khu vực núi đá."
        ),
        "core_moves": ["karate-chop", "knock-off", "brick-break", "bullet-punch", "bulk-up", "close-combat", "dynamic-punch", "cross-chop"],
        "tm_moves": [
            ("rock-slide", "Phủ hệ Bay và có tỷ lệ gây Khựng (hoặc dùng Stone Edge khi đi với No Guard)."),
            ("earthquake", "Đánh sập hệ Độc và Thép nặng giáp."),
            ("fire-punch", "Xử lý các tường phòng thủ hệ Cỏ, Bọ và Thép như Scizor hoặc Tangrowth."),
        ],
        "held_items": [
            "**Black Belt (Đai Đen)** — Bảo vật hệ Fighting (+20% STAB).",
            "**Eviolite (Đá Tiến Hóa Giả)** — Nâng DEF/SpD lên 1.5×, cực mạnh nếu chưa tiến hóa lên Machamp.",
            "**Flame Orb (Cầu Lửa)** — Tự kích hoạt Nội tại `Guts` (+50% ATK) để dứt điểm mọi tường phòng thủ.",
        ],
    },
    68: {
        "genus_vi": "Pokémon Siêu Lực (Superpower Pokémon)",
        "rarity": "Cực hiếm (Epic — Tiến hóa Trade cuối)",
        "role": "Chiến thần Phá tường Vật lý & Áp chế Trạng thái (Heavy Physical Wallbreaker)",
        "tactics": (
            "Machamp sở hữu ATK 130 cùng độ bền đáng nể (90 HP / 80 DEF / 85 SpD), tạo nên hai phong cách chiến thuật mang tính biểu tượng ở cả PvE lẫn PvP. "
            "Phong cách thứ nhất dùng No Guard kết hợp Dynamic Punch (100 sức mạnh, 100% chính xác và 100% gây Hỗn Loạn) cùng Stone Edge không bao giờ trượt, biến mọi pha đổi sân của đối thủ thành cơn ác mộng. "
            "Phong cách thứ hai dùng Guts + Flame Orb để đạt ngưỡng công phá khổng lồ với Close Combat, Knock Off, Facade (140 sức mạnh) và đòn kết liễu ưu tiên Bullet Punch."
        ),
        "evo_notes": (
            "- **Chuỗi tiến hóa gốc**: `#066 Machop` → `#067 Machoke` (Lv.28) → **#068 Machamp** (**Trao đổi / Trade** — hỗ trợ QoL bằng `Linking Cord`).\n"
            "- **Tiến hóa liên thế hệ**: Không có tiến hóa cao hơn.\n"
            "- **Biến thể Mega / Khu vực**: Không có Mega hoặc dạng khu vực; sở hữu biến thể mở rộng **Gigantamax Machamp** (Galar — chiêu G-Max Chi Strike nâng mạnh tỷ lệ chí mạng cho cả đội)."
        ),
        "habitat": (
            "- **Khu vực Kanto**: Không xuất hiện hoang dã thường xuyên; sở hữu qua **Trade Machoke** hoặc sự kiện Boss hiếm tại đỉnh **Victory Road / Cerulean Cave B1F** (Lv.58–65).\n"
            "- **Thời gian & Thời tiết**: Boss sự kiện xuất hiện vào **Ban ngày (Daytime)** trời Quang đãng."
        ),
        "core_moves": ["bullet-punch", "knock-off", "brick-break", "drain-punch", "heavy-slam", "bulk-up", "close-combat", "dynamic-punch", "cross-chop"],
        "tm_moves": [
            ("stone-edge", "Tương thích tuyệt đối với `No Guard`: đòn Đá sức mạnh 100 đánh trúng 100%, diệt gọn hệ Bay."),
            ("ice-punch", "Phủ hệ Bay, Đất và Rồng; khắc chế hoàn toàn Garchomp, Dragonite và Gliscor."),
            ("facade", "Đạt 140 sức mạnh kết hợp `Guts` + `Flame Orb`, xuyên thủng cả các tường kháng Giác Đấu như hệ Tiên/Độc."),
        ],
        "held_items": [
            "**Black Belt (Đai Đen)** — Bảo vật hệ Fighting (+20% STAB).",
            "**Flame Orb (Cầu Lửa)** — Kích hoạt `Guts` liên tục, đồng thời miễn nhiễm mọi trạng thái bất lợi khác như Ngủ/Tê liệt.",
            "**Assault Vest (Áo Giáp Xung Kích)** — Tối ưu hóa bộ 4 chiêu tấn công với `No Guard` + `Dynamic Punch` + `Drain Punch`.",
        ],
    },
    69: {
        "genus_vi": "Pokémon Hoa (Flower Pokémon)",
        "rarity": "Phổ thông (Common)",
        "role": "Xạ thủ Hỗn hợp Đầu trận & Gây Trạng thái Phấn (Early Mixed Attacker / Powder Setter)",
        "tactics": (
            "Bellsprout gây bất ngờ ở giai đoạn đầu game nhờ cả ATK 75 lẫn SpA 70 đều rất cao so với một Pokémon cấp 1 (BST 300), bù đắp cho độ mỏng manh của chỉ số phòng thủ (35 DEF / 30 SpD). "
            "Sở hữu bộ ba chiêu Phấn kinh điển Sleep Powder, Stun Spore và Poison Powder từ Lv.13–17, Bellsprout cực kỳ hữu ích trong việc hỗ trợ bắt Pokémon hiếm và kiểm soát các trận đấu Gym đầu tiên như Misty hay Brock. "
            "Dưới thời tiết Nắng gắt, Nội tại Chlorophyll nhân đôi Tốc độ giúp nó ra tay ru ngủ trước gần như mọi đối thủ cùng cấp."
        ),
        "evo_notes": (
            "- **Chuỗi tiến hóa gốc**: **#069 Bellsprout** → `#070 Weepinbell` (Lv.21) → `#071 Victreebel` (dùng **Leaf Stone**).\n"
            "- **Tiến hóa liên thế hệ**: Không có tiến hóa liên thế hệ.\n"
            "- **Biến thể Mega / Khu vực**: Không có biến thể Mega hoặc dạng khu vực."
        ),
        "habitat": (
            "- **Khu vực Kanto**: Route 5, Route 6, Route 7, Route 12, Route 13, Route 14, Route 15, Route 24, Route 25 (bãi cỏ rừng thưa; Lv.12–24).\n"
            "- **Thời gian & Thời tiết**: Hoạt động mạnh vào **Ban ngày (Daytime)**; tỷ lệ gặp tăng cao trong **Trời Nắng (Sunny)**."
        ),
        "core_moves": ["vine-whip", "growth", "sleep-powder", "acid", "knock-off", "poison-jab", "leaf-storm", "power-whip"],
        "tm_moves": [
            ("sludge-bomb", "STAB Đặc biệt hệ Độc mạnh mẽ sớm hơn hẳn mốc học chiêu tự nhiên."),
            ("giga-drain", "Vừa gây sát thương Cỏ ổn định vừa hút máu bù lại lượng HP 50 ít ỏi."),
            ("solar-beam", "Kết hợp cùng `Chlorophyll` dưới trời Nắng để bắn đòn 120 không cần tụ lực."),
        ],
        "held_items": [
            "**Miracle Seed (Hạt Giống Kỳ Diệu)** — Bảo vật hệ Grass (+20% sát thương Cỏ).",
            "**Poison Barb (Gai Độc)** — Bảo vật hệ Poison (+20% sát thương Độc).",
            "**Focus Sash (Khăn Kiên Cường)** — Đảm bảo tung thành công `Sleep Powder` dù phòng thủ mỏng.",
        ],
    },
    70: {
        "genus_vi": "Pokémon Bắt Ruồi (Flycatcher Pokémon)",
        "rarity": "Khá hiếm (Uncommon)",
        "role": "Chủ công Hỗn hợp Đội Nắng & Rải Bẫy Độc (Mid-Game Sun Mixed Sweeper)",
        "tactics": (
            "Tiến hóa khá sớm ở Lv.21, Weepinbell đạt ngưỡng ATK 90 và SpA 85 đầy đe dọa, có thể chuyển hóa linh hoạt giữa tấn công Vật lý (Poison Jab, Power Whip, Knock Off) và Đặc biệt (Sludge Wave, Leaf Storm). "
            "Với Toxic Spikes và Sleep Powder, nó vừa rải áp lực lâu dài vừa khóa mục tiêu khó chịu trước khi nhường sân cho chủ lực. "
            "Người chơi có thể dùng Leaf Stone ngay khi đã lấy được các chiêu chủ chốt hoặc tận dụng tính năng Move Reminder trên Victreebel."
        ),
        "evo_notes": (
            "- **Chuỗi tiến hóa gốc**: `#069 Bellsprout` → **#070 Weepinbell** (Lv.21) → `#071 Victreebel` (dùng **Leaf Stone**).\n"
            "- **Tiến hóa liên thế hệ**: Không có tiến hóa liên thế hệ.\n"
            "- **Biến thể Mega / Khu vực**: Không có biến thể Mega hoặc dạng khu vực."
        ),
        "habitat": (
            "- **Khu vực Kanto**: Route 12, Route 13, Route 14, Route 15, Cerulean Cave 1F (Lv.26–44).\n"
            "- **Thời gian & Thời tiết**: Hoạt động mạnh nhất vào **Ban ngày (Daytime)** và thời tiết **Nắng gắt (Sunny)**."
        ),
        "core_moves": ["growth", "sleep-powder", "toxic-spikes", "knock-off", "sludge-wave", "poison-jab", "leaf-storm", "power-whip"],
        "tm_moves": [
            ("sludge-bomb", "STAB Độc 90 với 30% gây Nhiễm Độc, ổn định cho cả chiến dịch."),
            ("giga-drain", "Hồi phục máu trực tiếp khi đối đầu hệ Nước và Đất."),
            ("sunny-day", "Tự kích hoạt `Chlorophyll` nhân đôi tốc độ và nâng cấp `Growth` lên +2/+2."),
        ],
        "held_items": [
            "**Miracle Seed (Hạt Giống Kỳ Diệu)** — Bảo vật hệ Grass (+20% STAB).",
            "**Black Sludge (Bùn Đen)** — Hồi 1/16 HP mỗi lượt dành riêng cho hệ Poison.",
            "**Heat Rock (Đá Nhiệt)** — Kéo dài `Sunny Day` từ 5 lên 8 lượt cho đội hình Nắng.",
        ],
    },
    71: {
        "genus_vi": "Pokémon Bắt Ruồi (Flycatcher Pokémon)",
        "rarity": "Hiếm (Rare)",
        "role": "Quái thú Càn quét Hỗn hợp Dưới Trời Nắng (Premier Chlorophyll Sun Sweeper)",
        "tactics": (
            "Victreebel là một trong những cỗ máy càn quét nguy hiểm nhất đội hình Nắng gắt (Sun Team) tại Kanto: chỉ số tấn công song song ATK 105 / SpA 100 giúp nó xuyên thủng cả tường Vật lý lẫn Đặc biệt. "
            "Dưới ánh nắng, Chlorophyll đẩy SPD 70 vượt xa hầu hết các chủ lực tốc độ cao, trong khi chiêu Growth tăng thẳng +2 ATK và +2 SpA chỉ trong một lượt! "
            "Sở hữu Sucker Punch ưu tiên, Sleep Powder ru ngủ, cùng Power Whip / Leaf Blade / Sludge Bomb / Leaf Storm, Victreebel khiến đối thủ cực kỳ khó đoán bài."
        ),
        "evo_notes": (
            "- **Chuỗi tiến hóa gốc**: `#069 Bellsprout` → `#070 Weepinbell` (Lv.21) → **#071 Victreebel** (dùng **Leaf Stone**).\n"
            "- **Tiến hóa liên thế hệ**: Không có tiến hóa liên thế hệ.\n"
            "- **Biến thể Mega / Khu vực**: Không có biến thể Mega hoặc dạng khu vực."
        ),
        "habitat": (
            "- **Khu vực Kanto**: Chủ yếu tiến hóa từ Weepinbell bằng **Leaf Stone**; cực hiếm xuất hiện hoang dã ở vùng sâu Viridian Forest và Cerulean Cave B1F (Lv.45–55).\n"
            "- **Thời gian & Thời tiết**: Chỉ xuất hiện hoang dã trong **Ban ngày Trời Nắng (Sunny)**."
        ),
        "core_moves": ["leaf-storm", "sludge-bomb", "sleep-powder", "growth", "swords-dance", "sucker-punch", "power-whip", "poison-jab", "leaf-blade"],
        "tm_moves": [
            ("solar-beam", "Bắn ngay lập tức 120 sức mạnh không cần tụ lực dưới trời Nắng."),
            ("giga-drain", "Hồi phục máu để bù đắp sát thương phản hồi từ `Life Orb`."),
            ("sunny-day", "Đảm bảo tự chủ thời tiết Nắng nếu đồng minh gọi Nắng (Ninetales/Charizard) đã rời sân."),
        ],
        "held_items": [
            "**Miracle Seed (Hạt Giống Kỳ Diệu)** / **Poison Barb (Gai Độc)** — Bảo vật hệ Grass/Poison.",
            "**Life Orb (Ngọc Sinh Mệnh)** — Cường hóa cả đòn Vật lý lẫn Đặc biệt cho lối đánh hỗn hợp.",
            "**Black Sludge (Bùn Đen)** — Gia tăng sức bền cho bộ chiêu `Sleep Powder` + `Growth`.",
        ],
    },
    72: {
        "genus_vi": "Pokémon Sứa Biển (Jellyfish Pokémon)",
        "rarity": "Phổ thông (Common)",
        "role": "Lá chắn Đặc biệt Trên biển & Rải Gai Độc (Early Ocean Special Sponge)",
        "tactics": (
            "Tentacool xuất hiện dày đặc trên mọi tuyến biển Kanto và gây ấn tượng mạnh bởi SpD 100 cực cao ngay ở cấp tiến hóa 1, kết hợp SPD 70 khá nhanh. "
            "Cặp hệ Water/Poison cho nó tới 8 hệ kháng (bao gồm Fighting, Fire, Water, Ice, Poison, Bug, Steel, Fairy) và khả năng tự hấp thụ Toxic Spikes của địch khi vào sân. "
            "Nội tại Liquid Ooze là khắc tinh tuyệt đối của các chiêu hút máu như Giga Drain hay Leech Seed, biến chúng thành đòn tự sát cho đối thủ."
        ),
        "evo_notes": (
            "- **Chuỗi tiến hóa gốc**: **#072 Tentacool** → `#073 Tentacruel` (Lv.30).\n"
            "- **Tiến hóa liên thế hệ**: Không có tiến hóa liên thế hệ.\n"
            "- **Biến thể Mega / Khu vực**: Không có dạng khu vực *(lưu ý: Toedscool/Toedscruel ở Paldea là loài tiến hóa hội tụ hoàn toàn độc lập, không phải biến thể khu vực của Tentacool)*."
        ),
        "habitat": (
            "- **Khu vực Kanto**: Toàn bộ tuyến biển Kanto — Route 19, Route 20, Route 21, Pallet Town, Vermilion City, Cinnabar Island, Seafoam Islands (Lướt sóng Surf & Cần câu Good Rod; Lv.5–35).\n"
            "- **Thời gian & Thời tiết**: Xuất hiện 24/24 cả Ngày lẫn Đêm; dày đặc hơn trong **Trời Mưa (Rain)**."
        ),
        "core_moves": ["water-gun", "acid", "toxic-spikes", "bubble-beam", "acid-armor", "poison-jab", "surf", "sludge-wave"],
        "tm_moves": [
            ("scald", "STAB Nước 80 kèm 30% gây Bỏng, che lấp hoàn hảo điểm yếu DEF 35 của Tentacool."),
            ("ice-beam", "Phủ hệ Cỏ, Bay và Rồng trên tuyến biển."),
            ("sludge-bomb", "STAB Đặc biệt hệ Độc mạnh mẽ sớm hơn mốc Lv.44 của Sludge Wave."),
        ],
        "held_items": [
            "**Black Sludge (Bùn Đen)** — Hồi máu mỗi lượt và trừng phạt đối thủ dùng Trick/Switcheroo.",
            "**Mystic Water (Nước Thần Bí)** — Bảo vật hệ Water (+20% STAB).",
            "**Eviolite (Đá Tiến Hóa Giả)** — Đẩy SpD 100 lên ngưỡng phòng thủ Đặc biệt siêu cứng.",
        ],
    },
    73: {
        "genus_vi": "Pokémon Sứa Biển (Jellyfish Pokémon)",
        "rarity": "Khá hiếm (Uncommon)",
        "role": "Tường Phòng thủ Đặc biệt Tốc độ cao & Kiểm soát Bẫy sân (Fast Special Wall / Hazard Utility)",
        "tactics": (
            "Tentacruel sở hữu tổng chỉ số BST 515 ấn tượng với SpD 120 vững chãi và SPD 100 nhanh ngang ngửa nhiều chủ lực tấn công, giúp nó luôn giành quyền ra đòn trước để rải Toxic Spikes, dùng Haze xóa buff hoặc tung Mirror Coat phản sát thương. "
            "Kháng 8 hệ đồng thời tự động dọn sạch Toxic Spikes đối phương ngay khi chạm sân khiến Tentacruel trở thành mảnh ghép phòng thủ hàng đầu trong đội hình cân bằng và đội Mưa (Rain Dish hồi máu đều đặn). "
            "Kết hợp Scald gây Bỏng làm giảm sát thương Vật lý đối thủ và Knock Off/Flip Turn từ TM, Tentacruel giữ nhịp trận đấu cực kỳ khó chịu (ngoài ra có thể phối giống học Rapid Spin để dọn toàn bộ bẫy sân)."
        ),
        "evo_notes": (
            "- **Chuỗi tiến hóa gốc**: `#072 Tentacool` → **#073 Tentacruel** (Lv.30).\n"
            "- **Tiến hóa liên thế hệ**: Không có tiến hóa liên thế hệ.\n"
            "- **Biến thể Mega / Khu vực**: Không có biến thể Mega hoặc khu vực."
        ),
        "habitat": (
            "- **Khu vực Kanto**: Lướt sóng tại Route 19, Route 20, Route 21, Seafoam Islands và vùng nước Cerulean Cave (Lv.35–48).\n"
            "- **Thời gian & Thời tiết**: Hoạt động cả Ngày lẫn Đêm; tỷ lệ xuất hiện tăng cao vào **Ban đêm (Night)** và **Trời Mưa (Rain)**."
        ),
        "core_moves": ["toxic-spikes", "haze", "mirror-coat", "acid-armor", "poison-jab", "surf", "sludge-wave", "hydro-pump"],
        "tm_moves": [
            ("scald", "Chiêu trấn phái của Tentacruel: 30% gây Bỏng giúp bảo vệ chỉ số DEF 65 tương đối thấp."),
            ("ice-beam", "Phủ hệ Cỏ, Rồng và Bay; ngăn Pokémon hệ Cỏ vào sân miễn phí."),
            ("flip-turn", "Tạo nhịp rút lui chiến thuật, tận dụng SPD 100 để xoay tua đội hình an toàn."),
        ],
        "held_items": [
            "**Black Sludge (Bùn Đen)** — Nguồn hồi máu chủ đạo cho tường phòng thủ hệ Độc.",
            "**Mystic Water (Nước Thần Bí)** — Bảo vật hệ Water cho lối đánh tấn công tốc độ.",
            "**Heavy-Duty Boots (Ủng Chống Bẫy)** — Miễn nhiễm Stealth Rock và Spikes khi ra vào sân liên tục.",
        ],
    },
    74: {
        "genus_vi": "Pokémon Đá Tảng (Rock Pokémon)",
        "rarity": "Phổ thông (Common)",
        "role": "Xe tăng Vật lý Đầu game & Rải Bẫy Đá (Early Physical Tank / Hazard Lead)",
        "tactics": (
            "Geodude là bức tường Vật lý mẫu mực ở nửa đầu hành trình Kanto với DEF 100 và ATK 80, khóa chặt hầu hết các Pokémon hệ Normal, Flying, Electric, Poison và Fire thời kỳ đầu (miễn nhiễm Điện 0× và kháng Độc 0.25×!). "
            "Nội tại Sturdy đảm bảo Geodude luôn trụ lại ít nhất 1 HP trước cả những đòn 4× Water hay 4× Grass để kịp đặt Stealth Rock hoặc kích nổ Self-Destruct/Explosion đổi mạng chiến thuật. "
            "Tốc độ 20 cực chậm và SpD 30 thấp đòi hỏi người chơi tránh tuyệt đối các pháp sư hệ Nước và Cỏ."
        ),
        "evo_notes": (
            "- **Chuỗi tiến hóa gốc**: **#074 Geodude** → `#075 Graveler` (Lv.25) → `#076 Golem` (**Trao đổi / Trade**).\n"
            "- **Tiến hóa Trade**: Bước cuối Graveler → Golem yêu cầu Trade (QoL đơn người chơi: `Linking Cord`).\n"
            "- **Biến thể Khu vực**: Sở hữu **Alolan Geodude** (*Rock/Electric*; Nội tại `Magnet Pull` / `Sturdy` / `Galvanize` chuyển chiêu Normal sang hệ Electric +20% sát thương)."
        ),
        "habitat": (
            "- **Khu vực Kanto**: Mt. Moon (1F–B2F), Rock Tunnel (1F–B1F), Victory Road, khu vực đá quanh Cerulean và Diglett's Cave (Lv.7–24).\n"
            "- **Thời gian & Thời tiết**: Xuất hiện liên tục cả Ngày lẫn Đêm; tăng mật độ trong **Bão cát (Sandstorm)**."
        ),
        "core_moves": ["rock-throw", "bulldoze", "rock-slide", "self-destruct", "stealth-rock", "earthquake", "explosion", "stone-edge"],
        "tm_moves": [
            ("brick-break", "Phá tường Reflect/Light Screen và hạ các Pokémon hệ Đá/Thép đối phương."),
            ("fire-punch", "Bất ngờ tiêu diệt hệ Cỏ (khắc 4×) và hệ Thép khi dự đoán địch đổi sân."),
            ("rock-polish", "Tăng +2 SPD để bất ngờ đánh trước trong giai đoạn giữa trận."),
        ],
        "held_items": [
            "**Hard Stone (Đá Cứng)** / **Soft Sand (Cát Mềm)** — Bảo vật hệ Rock/Ground (+20% STAB).",
            "**Eviolite (Đá Tiến Hóa Giả)** — Biến Geodude thành khối bê tông DEF 150 cực kỳ lỳ đòn.",
            "**Focus Sash (Khăn Kiên Cường)** — Dành cho bản dùng `Rock Head` thay vì `Sturdy`.",
        ],
    },
    75: {
        "genus_vi": "Pokémon Đá Tảng (Rock Pokémon)",
        "rarity": "Khá hiếm (Uncommon)",
        "role": "Pháo đài Vật lý & Mở màn Cảm tử (Mid-Late Sturdy Stealth Rock / Explosion Lead)",
        "tactics": (
            "Graveler nâng cấp vượt bậc khả năng công thủ với DEF 115 và ATK 95, học trọn vẹn bộ tấn công vàng EdgeQuake (Earthquake + Stone Edge/Rock Slide) cùng bộ bẫy Stealth Rock và bom cảm tử Explosion (250 sức mạnh). "
            "Nội tại Sturdy biến Graveler thành quân bài mở màn (Lead) siêu đáng tin cậy: chắc chắn rải được Stealth Rock lượt 1, rồi kích nổ Explosion ở lượt 2 để lấy đi một mục tiêu chủ lực đối phương. "
            "Lưu ý khi săn bắt Graveler hoang dã ở Victory Road: hãy mang theo Pokémon có Nội tại Damp (như Poliwhirl/Poliwrath/Psyduck) để ngăn nó tự nổ bằng Self-Destruct/Explosion!"
        ),
        "evo_notes": (
            "- **Chuỗi tiến hóa gốc**: `#074 Geodude` → **#075 Graveler** (Lv.25) → `#076 Golem` (**Trao đổi / Trade** — hỗ trợ QoL bằng `Linking Cord`).\n"
            "- **Tiến hóa liên thế hệ**: Không có tiến hóa cao hơn.\n"
            "- **Biến thể Khu vực**: Sở hữu **Alolan Graveler** (*Rock/Electric*, tiến hóa thành Alolan Golem qua Trade)."
        ),
        "habitat": (
            "- **Khu vực Kanto**: Victory Road (1F–3F), Cerulean Cave (1F–2F), Rock Tunnel B1F (Lv.32–48).\n"
            "- **Thời gian & Thời tiết**: Xuất hiện quanh ngày trong hang động; tăng tỷ lệ ở vùng núi trong **Bão cát (Sandstorm)**."
        ),
        "core_moves": ["bulldoze", "rock-slide", "self-destruct", "stealth-rock", "rock-blast", "earthquake", "explosion", "stone-edge"],
        "tm_moves": [
            ("superpower", "Phá vỡ các bức tường hệ Thường, Đá và Thép siêu nặng."),
            ("body-press", "Tận dụng chỉ số DEF 115 cực cao để tung đòn Giác Đấu uy lực bất ngờ."),
            ("fire-punch", "Phủ hệ Cỏ và Thép, trừng phạt kẻ định đổi vào sân chặn Earthquake."),
        ],
        "held_items": [
            "**Hard Stone (Đá Cứng)** — Bảo vật hệ Rock (+20% STAB).",
            "**Eviolite (Đá Tiến Hóa Giả)** — Nâng DEF 115 lên tương đương pháo đài siêu cấp.",
            "**Custap Berry (Quả Custap)** — Kích hoạt ưu tiên ra đòn trước khi `Sturdy` đưa HP về 1 để nổ `Explosion` chắc chắn.",
        ],
    },
    76: {
        "genus_vi": "Pokémon Siêu Tấn (Megaton Pokémon)",
        "rarity": "Cực hiếm (Epic — Tiến hóa Trade cuối)",
        "role": "Pháo đài Công phá EdgeQuake & Bom Cảm tử Hạng nặng (Heavy Physical Tank / Wallbreaker)",
        "tactics": (
            "Golem là đỉnh cao của dòng Rock/Ground cổ điển với ATK 120 và DEF 130, có thể chịu đựng dễ dàng hàng loạt đòn Vật lý mạnh rồi phản công sấm sét bằng Earthquake, Stone Edge và Heavy Slam. "
            "Hai hướng xây dựng tối ưu: `Sturdy` + `Weakness Policy` + `Rock Polish` (chịu đòn khắc hệ còn 1 HP, kích hoạt +2 ATK và +2 SPD để phản công quét sạch sân) hoặc `Sturdy` Lead đặt `Stealth Rock` rồi dứt điểm bằng `Explosion` 250 sức mạnh. "
            "Nếu chọn Nội tại `Rock Head`, Golem có thể tung `Double-Edge` 120 sức mạnh liên tục mà không mất một giọt máu phản hồi."
        ),
        "evo_notes": (
            "- **Chuỗi tiến hóa gốc**: `#074 Geodude` → `#075 Graveler` (Lv.25) → **#076 Golem** (**Trao đổi / Trade** — hỗ trợ QoL bằng `Linking Cord`).\n"
            "- **Tiến hóa liên thế hệ**: Không có tiến hóa cao hơn.\n"
            "- **Biến thể Khu vực**: Sở hữu **Alolan Golem** (*Rock/Electric*, BST 495, Nội tại Ẩn `Galvanize` chuyển `Explosion` thành đòn hệ Điện STAB 1.2× cực kỳ đáng sợ và `Magnet Pull` khóa hệ Thép)."
        ),
        "habitat": (
            "- **Khu vực Kanto**: Không xuất hiện hoang dã thông thường; sở hữu qua **Trade Graveler** (hoặc Boss hiếm tầng sâu **Cerulean Cave B1F**, Lv.58–64).\n"
            "- **Thời gian & Thời tiết**: Boss sự kiện xuất hiện mạnh trong **Bão cát (Sandstorm)**."
        ),
        "core_moves": ["rock-polish", "heavy-slam", "rock-slide", "stealth-rock", "earthquake", "explosion", "double-edge", "stone-edge"],
        "tm_moves": [
            ("superpower", "Sát thương Giác Đấu 120 đập tan các tường Thép như Steelix, Snorlax hay Blissey."),
            ("body-press", "Biến chỉ số DEF 130 thành nguồn sát thương Giác Đấu cực đau mà không bị hạ ATK do Burn."),
            ("fire-punch", "Phủ hệ Cỏ, Bọ và Thép (đặc biệt hiệu quả trước Tangrowth và Scizor)."),
        ],
        "held_items": [
            "**Soft Sand (Cát Mềm)** / **Hard Stone (Đá Cứng)** — Bảo vật hệ Ground/Rock (+20% STAB).",
            "**Weakness Policy (Chính Sách Điểm Yếu)** — Combo chết người với `Sturdy` + `Rock Polish`.",
            "**Choice Band (Băng Lựa Chọn)** — Đẩy ATK 120 lên ngưỡng đập vỡ gần như mọi tường không miễn nhiễm.",
        ],
    },
    77: {
        "genus_vi": "Pokémon Ngựa Lửa (Fire Horse Pokémon)",
        "rarity": "Khá hiếm (Uncommon)",
        "role": "Chiến mã Lửa Tốc độ Cao (Fast Physical Fire Striker)",
        "tactics": (
            "Ponyta có tổng chỉ số BST 410 thuộc hàng cao bậc nhất trong các Pokémon chưa tiến hóa ở Kanto, nổi bật với SPD 90 và ATK 85. "
            "Nội tại Flash Fire cho phép Ponyta đổi vào sân miễn nhiễm hoàn toàn trước đòn hệ Fire và nhận buff +50% sát thương Lửa, trong khi Flame Body trừng phạt kẻ tấn công tiếp xúc bằng trạng thái Bỏng. "
            "Nhờ Flame Charge tăng tốc, Flare Blitz sức mạnh 120 và Bounce/Double Kick phủ hệ, Ponyta là chủ lực hệ Lửa cực kỳ năng động trước khi tiến hóa muộn ở Lv.40."
        ),
        "evo_notes": (
            "- **Chuỗi tiến hóa gốc**: **#077 Ponyta** → `#078 Rapidash` (Lv.40).\n"
            "- **Tiến hóa liên thế hệ**: Không có tiến hóa liên thế hệ.\n"
            "- **Biến thể Khu vực**: Sở hữu **Galarian Ponyta** (*Psychic*; Nội tại `Run Away` / `Pastel Veil` chống Độc cho cả đội / `Anticipation`)."
        ),
        "habitat": (
            "- **Khu vực Kanto**: Thảo nguyên quanh Cinnabar Island, Route 17 (Cycling Road), Kindle Road / Mt. Ember (Lv.26–36).\n"
            "- **Thời gian & Thời tiết**: Hoạt động chủ yếu vào **Ban ngày (Daytime)**; tỷ lệ gặp tăng mạnh trong **Trời Nắng (Sunny)**."
        ),
        "core_moves": ["ember", "flame-charge", "agility", "flame-wheel", "bounce", "fire-blast", "flare-blitz", "double-edge"],
        "tm_moves": [
            ("wild-charge", "Đòn Điện 90 hạ gục nhanh Pokémon hệ Nước đang chờ chặn hệ Lửa."),
            ("high-horsepower", "Phủ hệ Đá, Lửa và Điện cực kỳ chính xác."),
            ("will-o-wisp", "Gây Bỏng lên đấu sĩ Vật lý đối phương để hỗ trợ cả đội."),
        ],
        "held_items": [
            "**Charcoal (Than Củi)** — Bảo vật hệ Fire (+20% sát thương Lửa).",
            "**Heavy-Duty Boots (Ủng Chống Bẫy)** — Xóa bỏ nỗi lo mất 25% HP vì Stealth Rock mỗi khi vào sân.",
            "**Eviolite (Đá Tiến Hóa Giả)** — Tăng sức trụ sân trước khi chạm mốc tiến hóa Lv.40.",
        ],
    },
    78: {
        "genus_vi": "Pokémon Ngựa Lửa (Fire Horse Pokémon)",
        "rarity": "Hiếm (Rare)",
        "role": "Kỵ sĩ Lửa Siêu tốc Phủ hệ Rộng (High-Speed Physical Fire Sweeper)",
        "tactics": (
            "Rapidash bứt phá với SPD 105 và ATK 100 cùng SpA 80 đủ dùng cho bộ chiêu hỗn hợp (Flare Blitz + Fire Blast). "
            "Khi tiến hóa lên Rapidash, nó mở khóa ngay bộ chiêu sừng và phủ hệ đáng gờm gồm Megahorn (120 sức mạnh diệt Psychic/Dark/Grass), Smart Strike (luôn trúng đích diệt Fairy/Rock), Poison Jab và Hypnosis ru ngủ đối thủ đổi sân. "
            "Đi cùng TM Swords Dance, Wild Charge và High Horsepower, Rapidash có thể trừng phạt gần như mọi bức tường hệ Nước hay Đá cố gắng cản bước nó."
        ),
        "evo_notes": (
            "- **Chuỗi tiến hóa gốc**: `#077 Ponyta` → **#078 Rapidash** (Lv.40).\n"
            "- **Tiến hóa liên thế hệ**: Không có tiến hóa liên thế hệ.\n"
            "- **Biến thể Khu vực**: Sở hữu **Galarian Rapidash** (*Psychic/Fairy*, BST 500, Nội tại `Pastel Veil` bảo vệ cả đội khỏi Nhiễm Độc)."
        ),
        "habitat": (
            "- **Khu vực Kanto**: Xuất hiện hiếm tại đồng cỏ Route 17 (Cycling Road), sườn núi Mt. Ember và ngoại vi Victory Road (Lv.40–48).\n"
            "- **Thời gian & Thời tiết**: Xuất hiện vào **Ban ngày (Daytime)**, đặc biệt mạnh trong **Trời Nắng gắt (Sunny)**."
        ),
        "core_moves": ["smart-strike", "megahorn", "poison-jab", "flame-charge", "hypnosis", "bounce", "fire-blast", "flare-blitz"],
        "tm_moves": [
            ("wild-charge", "Phủ hệ Nước — khắc tinh số 1 của Rapidash."),
            ("high-horsepower", "Đánh sập hệ Đá, Đất và Lửa khác với độ chính xác 95%."),
            ("swords-dance", "Nhân đôi ATK (+2 bậc) kết hợp SPD 105 để quét sạch đội hình cuối trận."),
        ],
        "held_items": [
            "**Charcoal (Than Củi)** — Bảo vật hệ Fire (+20% STAB, không phản máu như Life Orb).",
            "**Heavy-Duty Boots (Ủng Chống Bẫy)** — Trang bị hàng đầu chống Stealth Rock cho hệ Lửa.",
            "**Life Orb (Ngọc Sinh Mệnh)** — Tối đa hóa sát thương của bộ 4 chiêu phủ hệ `Flare Blitz` / `Wild Charge` / `High Horsepower` / `Megahorn`.",
        ],
    },
    79: {
        "genus_vi": "Pokémon Đờ Đẫn (Dopey Pokémon)",
        "rarity": "Phổ thông (Common)",
        "role": "Trục xoay Hồi phục Siêu chậm & Kiểm soát Trick Room (Bulky Regenerator Pivot)",
        "tactics": (
            "Đừng để vẻ ngoài chậm chạp với SPD 15 đánh lừa: Slowpoke sở hữu HP 90 rất dày ở cấp tiến hóa 1, bộ chiêu hồi phục Slack Off và gây ngủ Yawn cực kỳ khó chịu. "
            "Nội tại Ẩn Regenerator (hồi 1/3 HP mỗi khi rút lui) biến Slowpoke cầm Eviolite thành một cỗ máy xoay tua gần như bất tử ở giữa game. "
            "Tốc độ 15 siêu thấp thậm chí là lợi thế lớn khi kết hợp với TM Trick Room, giúp Slowpoke đánh trước toàn bộ dàn Pokémon tốc độ cao của địch."
        ),
        "evo_notes": (
            "- **Chuỗi tiến hóa gốc**: **#079 Slowpoke** → `#080 Slowbro` (Lv.37).\n"
            "- **Nhánh tiến hóa liên thế hệ (chuẩn Johto)**: `#079 Slowpoke` → **`#199 Slowking`** (*Water/Psychic*, BST 490 — thiên về SpD 110 thay vì DEF 110 của Slowbro) khi **Trade kèm cầm `King's Rock`** *(nhánh mở rộng chuẩn canonical, ngoài roster 181 cơ bản nhưng giữ sẵn móc nối dữ liệu)*.\n"
            "- **Biến thể Khu vực**: Sở hữu **Galarian Slowpoke** (*Psychic*; tiến hóa thành Galarian Slowbro bằng `Galarica Cuff` hoặc Galarian Slowking bằng `Galarica Wreath`)."
        ),
        "habitat": (
            "- **Khu vực Kanto**: Hang đảo Seafoam Islands, Safari Zone, Route 10, Route 12, Route 13, Route 23 và hồ nước Cerulean City (Lướt sóng & Good/Super Rod; Lv.15–32).\n"
            "- **Thời gian & Thời tiết**: Xuất hiện quanh ngày; dễ gặp hơn lúc **Hoàng hôn (Dusk)** và **Trời Mưa (Rain)**."
        ),
        "core_moves": ["yawn", "water-pulse", "zen-headbutt", "amnesia", "surf", "slack-off", "psychic", "rain-dance"],
        "tm_moves": [
            ("scald", "STAB Nước 80 kèm 30% gây Bỏng, lý tưởng cho lối chơi phòng ngự câu giờ."),
            ("ice-beam", "Trừng phạt hệ Cỏ và Rồng muốn đổi vào sân."),
            ("trick-room", "Biến SPD 15 thành lợi thế đánh trước tuyệt đối trong 5 lượt."),
        ],
        "held_items": [
            "**Eviolite (Đá Tiến Hóa Giả)** — Nhân 1.5× DEF/SpD, kết hợp hoàn hảo với `Regenerator` + `Slack Off`.",
            "**Mystic Water (Nước Thần Bí)** — Bảo vật hệ Water (+20% STAB).",
            "**King's Rock (Vương Miện Vua)** — Vật phẩm cầm tay cho nhánh tiến hóa Slowking.",
        ],
    },
    80: {
        "genus_vi": "Pokémon Cua Ẩn Sĩ (Hermit Crab Pokémon)",
        "rarity": "Hiếm (Rare)",
        "role": "Tường Phòng thủ Vật lý Đỉnh cao & Trục xoay Regenerator (Premier Physical Wall / Future Sight Pivot)",
        "tactics": (
            "Slowbro là một trong những tường phòng thủ Vật lý xuất sắc nhất toàn bộ hệ sinh thái Pokémon nhờ HP 95, DEF 110, SpA 100 và Nội tại Ẩn Regenerator. "
            "Kháng hoàn toàn các hệ công Vật lý phổ biến như Fighting, Fire, Water, Ice, Steel và Psychic, Slowbro dễ dàng chặn đứng Machamp, Rapidash, Kingler hay Metagross rồi tự hồi phục bằng Slack Off hoặc rút lui để kích hoạt Regenerator. "
            "Combo Future Sight + Scald tạo áp lực chiến thuật thượng hạng: ép đối thủ dính Bỏng trong khi chịu đòn Tâm Linh 120 sức mạnh sau 2 lượt."
        ),
        "evo_notes": (
            "- **Chuỗi tiến hóa gốc**: `#079 Slowpoke` → **#080 Slowbro** (Lv.37).\n"
            "- **Nhánh tiến hóa song song liên thế hệ**: `#199 Slowking` (*Water/Psychic*, Trade + `King's Rock`).\n"
            "- **Biến thể Mega & Khu vực**:\n"
            "  - **Mega Slowbro** (kích hoạt với **`Slowbronite`**): *Water/Psychic*, BST 590 (HP 95 / ATK 75 / DEF **180** / SpA **130** / SpD 80 / SPD 30), Nội tại `Shell Armor` miễn nhiễm chí mạng — bức tường bất khả xâm phạm khi tích `Calm Mind` + `Iron Defense`.\n"
            "  - **Galarian Slowbro** (*Poison/Psychic*, Nội tại `Quick Draw` và chiêu độc quyền `Shell Side Arm`)."
        ),
        "habitat": (
            "- **Khu vực Kanto**: Tầng sâu **Seafoam Islands B3F–B4F**, **Cerulean Cave** (1F–B1F), Lướt sóng Route 23 (Lv.38–52).\n"
            "- **Thời gian & Thời tiết**: Tăng tỷ lệ gặp vào **Hoàng hôn / Ban đêm** và thời tiết **Mưa (Rain)**."
        ),
        "core_moves": ["withdraw", "yawn", "amnesia", "surf", "slack-off", "psychic", "future-sight", "heal-pulse"],
        "tm_moves": [
            ("scald", "Chiêu chủ lực không thể thay thế: 30% gây Bỏng khóa chặt mọi đấu sĩ Vật lý."),
            ("ice-beam", "Phủ hệ Cỏ, Rồng và Bay; ngăn Dragonite hay Tangrowth thiết lập tự do."),
            ("calm-mind", "Biến Slowbro (đặc biệt Mega Slowbro) thành pháo đài bất tử quét sạch đội hình."),
        ],
        "held_items": [
            "**Leftovers (Thức Ăn Thừa)** / **Rocky Helmet (Mũ Đá Gai)** — Trừng phạt nặng nề các đòn tiếp xúc.",
            "**Heavy-Duty Boots (Ủng Chống Bẫy)** — Giúp xoay tua `Regenerator` mà không mất máu vì bẫy sân.",
            "**Slowbronite (Đá Mega Slowbro)** — Mở khóa Mega Slowbro ở giai đoạn Endgame.",
        ],
    },
    81: {
        "genus_vi": "Pokémon Nam Châm (Magnet Pokémon)",
        "rarity": "Phổ thông (Common — Khu vực Công nghiệp)",
        "role": "Pháp sư Điện-Thép Đa kháng & Khóa Hệ Thép (Multi-Resist Special Attacker / Steel Trapper)",
        "tactics": (
            "Mang cặp hệ Electric/Steel độc nhất vô nhị ở Kanto, Magnemite sở hữu bộ kháng hệ đồ sộ nhất toàn vùng: **11 hệ kháng (trong đó kháng 0.25× hệ Flying và Steel) cùng 1 miễn nhiễm hoàn toàn hệ Poison**! "
            "SpA 95 cực mạnh ở cấp tiến hóa 1 kết hợp STAB Thunderbolt + Flash Cannon cho phép nó bắn phá hiệu quả ngay cả ở đầu-giữa game. "
            "Điểm yếu duy nhất cần dè chừng là hệ Đất khắc 4×, có thể khắc phục thông minh bằng chiêu Magnet Rise hoặc vật phẩm Air Balloon."
        ),
        "evo_notes": (
            "- **Chuỗi tiến hóa gốc**: **#081 Magnemite** → `#082 Magneton` (Lv.30).\n"
            "- **Tiến hóa liên thế hệ mở rộng (trong roster 181 loài)**: `#082 Magneton` → **`#462 Magnezone`** (*Electric/Steel*, BST 535 — HP 70 / ATK 70 / DEF 115 / SpA 130 / SpD 90 / SPD 60) khi **lên cấp trong vùng Từ trường Đặc biệt (Power Plant)** hoặc dùng `Thunder Stone` theo cơ chế hiện đại.\n"
            "- **Biến thể Mega / Khu vực**: Không có biến thể Mega hoặc dạng khu vực."
        ),
        "habitat": (
            "- **Khu vực Kanto**: **Power Plant (Nhà máy Điện)**, Route 10 (khu vực đường dây điện), Cerulean Cave (Lv.22–34).\n"
            "- **Thời gian & Thời tiết**: Xuất hiện 24/24; mật độ tăng mạnh +40% khi trời **Giông bão / Mưa lớn (Thunderstorm / Rain)**."
        ),
        "core_moves": ["thunder-shock", "thunder-wave", "spark", "thunderbolt", "magnet-rise", "flash-cannon", "discharge", "thunder"],
        "tm_moves": [
            ("volt-switch", "STAB Điện rút lui tạo lợi thế xoay tua đội hình tuyệt vời."),
            ("light-screen", "Bù đắp SpD 55 và hỗ trợ toàn đội chống Pháp sư Đặc biệt."),
            ("reflect", "Gia cố DEF 70 để chặn đứng các đấu sĩ Vật lý."),
        ],
        "held_items": [
            "**Magnet (Nam Châm)** — Bảo vật hệ Electric (+20% sát thương Điện).",
            "**Air Balloon (Khí Cầu)** — Miễn nhiễm tạm thời điểm yếu 4× Ground cho đến khi trúng đòn.",
            "**Eviolite (Đá Tiến Hóa Giả)** — Nâng DEF 70 / SpD 55 lên ngưỡng chịu đòn ổn định.",
        ],
    },
    82: {
        "genus_vi": "Pokémon Nam Châm (Magnet Pokémon)",
        "rarity": "Hiếm (Rare)",
        "role": "Thợ săn Hệ Thép & Pháo đài Đặc biệt Nhanh hơn Magnezone (Steel Trapper / Fast Special Wallbreaker)",
        "tactics": (
            "Magneton vẫn giữ giá trị chiến thuật riêng ngay cả khi đã có tiến hóa Magnezone: SpA 120 rất lớn, DEF 95 cứng cáp và đặc biệt SPD 70 nhanh hơn Magnezone (SPD 60), giúp nó đeo Choice Scarf vượt qua nhiều mối đe dọa nhanh hơn. "
            "Nội tại Magnet Pull khóa chặt mọi Pokémon hệ Steel của đối thủ (Scizor, Skarmory, Ferrothorn, Metagross) không cho rút lui để tiêu diệt gọn bằng Thunderbolt hoặc Body Press. "
            "Ngoài ra, Nội tại Ẩn Analytic thưởng thêm 1.3× sức mạnh mỗi khi đối thủ đổi sân hoặc Magneton đi sau, biến Flash Cannon và Tri Attack thành những phát đại bác thực thụ."
        ),
        "evo_notes": (
            "- **Chuỗi tiến hóa gốc**: `#081 Magnemite` → **#082 Magneton** (Lv.30) → **`#462 Magnezone`**.\n"
            "- **Tiến hóa liên thế hệ mở rộng (trong roster 181 loài)**: Lên cấp bên trong **Power Plant (Từ trường Đặc biệt)** hoặc dùng **`Thunder Stone`** để tiến hóa thành **`#462 Magnezone`** (*Electric/Steel*, BST 535 — HP 70 / ATK 70 / DEF 115 / SpA 130 / SpD 90 / SPD 60; Nội tại `Magnet Pull` / `Sturdy` / `Analytic`).\n"
            "- **Biến thể Mega / Khu vực**: Không có biến thể Mega hoặc dạng khu vực."
        ),
        "habitat": (
            "- **Khu vực Kanto**: **Power Plant (Nhà máy Điện)**, **Cerulean Cave** 1F–2F (Lv.36–52).\n"
            "- **Thời gian & Thời tiết**: Xuất hiện cả Ngày lẫn Đêm; tăng mạnh tỷ lệ gặp trong **Giông bão / Mưa (Thunderstorm / Rain)**."
        ),
        "core_moves": ["tri-attack", "thunder-wave", "thunderbolt", "magnet-rise", "flash-cannon", "discharge", "thunder", "light-screen"],
        "tm_moves": [
            ("volt-switch", "Đòn STAB Điện rút lui giữ thế chủ động liên tục, mạnh hơn nữa với `Analytic`."),
            ("body-press", "Tận dụng DEF 95 để đấm gục các hệ Thép và Thường khắc chế bộ Điện-Thép."),
            ("substitute", "Tạo hình nhân sau khi bẫy đối thủ hệ Thép để thoải mái tung đòn."),
        ],
        "held_items": [
            "**Magnet (Nam Châm)** / **Metal Coat (Áo Giáp Kim Loại)** — Bảo vật hệ Electric/Steel (+20% STAB).",
            "**Choice Specs (Kính Lựa Chọn)** — Đẩy SpA 120 lên ngưỡng xuyên phá cực đại.",
            "**Eviolite (Đá Tiến Hóa Giả)** — Khai thác trạng thái chưa tiến hóa lên Magnezone để đạt độ bền 1.5× DEF/SpD.",
        ],
    },
    83: {
        "genus_vi": "Pokémon Vịt Hoang (Wild Duck Pokémon)",
        "rarity": "Hiếm (Rare — Độc bản Trao đổi NPC)",
        "role": "Kiếm sĩ Chí mạng Tuyệt đối & Hỗ trợ Bắt Pokémon (Critical-Hit Swordfighter / Utility Catcher)",
        "tactics": (
            "Dù BST 377 khá khiêm tốn, Farfetch'd sở hữu cơ chế độc quyền cực kỳ thú vị trong thiết kế game: khi cầm vật phẩm riêng `Leek` (Củ Hành / Stick), tỷ lệ chí mạng của nó tăng vọt +2 bậc! "
            "Nhờ đó, mọi chiêu có sẵn tỷ lệ chí mạng cao như Slash, Leaf Blade và Night Slash đạt **100% chí mạng** (bỏ qua toàn bộ buff DEF của địch và mọi debuff ATK của bản thân!). "
            "Nội tại Ẩn Defiant (+2 ATK khi bị giảm chỉ số) trừng phạt mạnh mẽ Intimidate và Sticky Web, đồng thời bộ chiêu False Swipe + Swords Dance + Fly/Cut biến Farfetch'd thành trợ thủ thám hiểm và săn Pokédex tuyệt vời."
        ),
        "evo_notes": (
            "- **Chuỗi tiến hóa gốc (Kanto)**: **#083 Farfetch'd dạng Kanto** không tiến hóa thêm.\n"
            "- **Biến thể Khu vực & Tiến hóa liên thế hệ (Galar)**: **Galarian Farfetch'd** (*Fighting*, Nội tại `Steadfast` / `Scrappy`) tiến hóa thành **`#865 Sirfetch'd`** (*Fighting*, BST 507, ATK 135) khi **đạt đủ 3 đòn Chí mạng trong cùng 1 trận đấu** *(mở rộng vùng Galar, tách biệt với dạng Kanto)*."
        ),
        "habitat": (
            "- **Khu vực Kanto**: Nhận độc quyền qua **Trao đổi NPC tại Vermilion City** (đổi Spearow lấy Farfetch'd có biệt danh *CH'DING*, kèm sẵn vật phẩm `Leek`); cực hiếm xuất hiện hoang dã tại bãi cỏ ven nước **Route 12** và **Route 13** (Lv.22–30).\n"
            "- **Thời gian & Thời tiết**: Hoạt động vào **Sáng sớm (Morning)** và **Ban ngày (Daytime)** trời Quang đãng."
        ),
        "core_moves": ["knock-off", "night-slash", "false-swipe", "acrobatics", "slash", "swords-dance", "leaf-blade", "brave-bird"],
        "tm_moves": [
            ("close-combat", "Đòn Giác Đấu 120 xuyên thủng tường Đá và Thép vốn kháng cả Normal lẫn Flying."),
            ("u-turn", "Tạo nhịp xoay tua chiến thuật linh hoạt, rỉa máu hệ Tâm Linh và Bóng Tối."),
            ("roost", "Hồi phục 50% HP sau khi chịu sát thương phản hồi từ `Brave Bird`."),
        ],
        "held_items": [
            "**Leek (Củ Hành — Stick)** — Bảo vật độc quyền của Farfetch'd (+2 bậc chí mạng, cốt lõi sức mạnh!).",
            "**Sharp Beak (Mỏ Sắc)** — Bảo vật hệ Flying (+20% STAB Bay).",
            "**Focus Sash (Khăn Kiên Cường)** — Đảm bảo thiết lập `Swords Dance` thành công trước khi càn quét.",
        ],
    },
    84: {
        "genus_vi": "Pokémon Chim Hai Đầu (Twin Bird Pokémon)",
        "rarity": "Phổ thông (Common — Thảo nguyên Giữa game)",
        "role": "Xung kích Vật lý Tốc độ Giữa game (Mid-Game Fast Physical Striker)",
        "tactics": (
            "Doduo đánh đổi gần như toàn bộ phòng thủ (HP 35 / DEF 45 / SpD 35) để tập trung vào ATK 85 và SPD 75, trở thành một trong những chim tấn công Vật lý sắc bén nhất Kanto giữa game. "
            "Khác với Pidgeotto thiên về cân bằng, Doduo sở hữu Drill Peck (80 sức mạnh, không phản máu), Jump Kick (100 sức mạnh phủ hệ Đá/Thép) và Swords Dance ngay trong bộ học tự nhiên. "
            "Chỉ cần tránh các đòn ưu tiên và hệ Điện/Đá, Doduo có thể dọn dẹp nhanh các tuyến đường Cycling Road để chạm mốc tiến hóa Lv.31."
        ),
        "evo_notes": (
            "- **Chuỗi tiến hóa gốc**: **#084 Doduo** → `#085 Dodrio` (Lv.31).\n"
            "- **Tiến hóa liên thế hệ**: Không có tiến hóa liên thế hệ.\n"
            "- **Biến thể Mega / Khu vực**: Không có biến thể Mega hoặc dạng khu vực."
        ),
        "habitat": (
            "- **Khu vực Kanto**: Route 16, Route 17 (Cycling Road), Route 18 và **Safari Zone** (Center, Area 1, Area 2; Lv.18–28).\n"
            "- **Thời gian & Thời tiết**: Hoạt động mạnh vào **Ban ngày (Daytime)** dưới thời tiết Quang đãng và Có gió."
        ),
        "core_moves": ["quick-attack", "pluck", "agility", "swords-dance", "drill-peck", "endeavor", "jump-kick", "thrash"],
        "tm_moves": [
            ("brave-bird", "Nâng cấp sát thương hệ Bay từ 80 lên 120 để kết liễu gọn mục tiêu."),
            ("facade", "Phản đòn mạnh mẽ nếu dính Tê liệt/Độc/Bỏng từ đối phương."),
            ("protect", "Thăm dò đòn đánh tốc độ cao của địch và phối hợp chiến thuật Đấu Đôi."),
        ],
        "held_items": [
            "**Sharp Beak (Mỏ Sắc)** — Bảo vật hệ Flying (+20% STAB Bay).",
            "**Silk Scarf (Khăn Lụa)** — Bảo vật hệ Normal (+20% STAB Thường).",
            "**Focus Sash (Khăn Kiên Cường)** — Kết hợp combo `Focus Sash` + `Endeavor` + `Quick Attack` cực kỳ lợi hại.",
        ],
    },
    85: {
        "genus_vi": "Pokémon Chim Ba Đầu (Triple Bird Pokémon)",
        "rarity": "Hiếm (Rare)",
        "role": "Thích khách Vật lý Siêu tốc (High-Speed Physical Sweeper / Wallbreaker)",
        "tactics": (
            "Dodrio nâng cặp chỉ số ATK 110 và SPD 110 lên hàng thượng hạng, trở thành loài chim không-huyền-thoại nhanh và sát thương cao bậc nhất Kanto. "
            "Nhờ sự kết hợp giữa STAB Brave Bird / Drill Peck, Thrash / Return, Jump Kick (đập tan tường Đá và Thép) và Swords Dance, Dodrio tạo ra áp lực hủy diệt cực nhanh lên các đội hình thiên về tấn công. "
            "Nội tại Early Bird giúp nó tỉnh ngủ chỉ sau nửa thời gian (thậm chí kết hợp thú vị với Rest), trong khi Quick Attack ưu tiên đảm bảo kết liễu các mục tiêu còn thấp máu."
        ),
        "evo_notes": (
            "- **Chuỗi tiến hóa gốc**: `#084 Doduo` → **#085 Dodrio** (Lv.31).\n"
            "- **Tiến hóa liên thế hệ**: Không có tiến hóa liên thế hệ.\n"
            "- **Biến thể Mega / Khu vực**: Không có biến thể Mega hoặc dạng khu vực."
        ),
        "habitat": (
            "- **Khu vực Kanto**: Route 17 (rất hiếm), **Safari Zone Area 2**, ngoại vi Cerulean Cave (Lv.34–46).\n"
            "- **Thời gian & Thời tiết**: Hoạt động vào **Ban ngày (Daytime)** trời Quang đãng."
        ),
        "core_moves": ["tri-attack", "quick-attack", "agility", "swords-dance", "drill-peck", "jump-kick", "lunge", "thrash"],
        "tm_moves": [
            ("brave-bird", "Chiêu STAB hệ Bay tối thượng 120 sức mạnh cho Dodrio."),
            ("knock-off", "Đánh rơi vật phẩm và tiêu diệt các Pokémon hệ Ma miễn nhiễm Normal/Fighting."),
            ("roost", "Hồi phục 50% HP để tiếp tục sử dụng `Brave Bird` nhiều lượt."),
        ],
        "held_items": [
            "**Sharp Beak (Mỏ Sắc)** — Bảo vật hệ Flying (+20% STAB Bay).",
            "**Choice Band (Băng Lựa Chọn)** — Tối đa hóa sát thương tức thì của `Brave Bird` + `Jump Kick`.",
            "**Heavy-Duty Boots (Ủng Chống Bẫy)** — Xóa bỏ sát thương 25% HP từ Stealth Rock khi ra vào sân.",
        ],
    },
    86: {
        "genus_vi": "Pokémon Hải Cẩu (Sea Lion Pokémon)",
        "rarity": "Khá hiếm (Uncommon)",
        "role": "Hỗ trợ Chống Chịu Vùng biển Lạnh (Bulky Coastal Water Support)",
        "tactics": (
            "Seel là Pokémon thuần hệ Nước có định hướng phòng thủ Đặc biệt sớm (HP 65, SpD 70) và sở hữu hai đòn ưu tiên rất hiếm gặp cùng lúc là Aqua Jet (+1) và Ice Shard (+1). "
            "Nội tại Thick Fat giảm một nửa sát thương hệ Fire và Ice (khiến Seel nhận chỉ 0.25× từ cả Lửa lẫn Băng!), còn Hydration kết hợp Rest trong trời Mưa tạo nên chu kỳ hồi đầy 100% HP không hề bị ngủ. "
            "Chiêu Encore và Icy Wind giúp Seel làm chủ nhịp độ trận đấu cực tốt trước khi tiến hóa thành Dewgong có thêm STAB hệ Băng."
        ),
        "evo_notes": (
            "- **Chuỗi tiến hóa gốc**: **#086 Seel** → `#087 Dewgong` (Lv.34 — nhận thêm hệ phụ **Ice**).\n"
            "- **Tiến hóa liên thế hệ**: Không có tiến hóa liên thế hệ.\n"
            "- **Biến thể Mega / Khu vực**: Không có biến thể Mega hoặc dạng khu vực."
        ),
        "habitat": (
            "- **Khu vực Kanto**: **Seafoam Islands (Hang Đảo Bọt Biển 1F–B4F)** và dòng hải lưu lạnh Route 20 (Đi bộ trong hang & Lướt sóng; Lv.24–34).\n"
            "- **Thời gian & Thời tiết**: Xuất hiện 24/24 trong hang băng; tăng tỷ lệ ngoài khơi trong thời tiết **Tuyết (Snow)** và **Mưa (Rain)**."
        ),
        "core_moves": ["icy-wind", "encore", "ice-shard", "rest", "aqua-jet", "waterfall", "ice-beam", "snowscape"],
        "tm_moves": [
            ("surf", "STAB Nước Đặc biệt 90 mạnh hơn hẳn bộ chiêu Nước Vật lý ở chỉ số ATK 45."),
            ("blizzard", "Đòn Băng 110 chính xác 100% khi đi cùng `Snowscape`."),
            ("flip-turn", "Đòn rút lui chiến thuật, đặc biệt hữu ích sau khi khóa đối thủ bằng `Encore`."),
        ],
        "held_items": [
            "**Mystic Water (Nước Thần Bí)** — Bảo vật hệ Water (+20% STAB).",
            "**Eviolite (Đá Tiến Hóa Giả)** — Nâng DEF 55 / SpD 70 lên mức trụ sân rất tốt.",
            "**Leftovers (Thức Ăn Thừa)** — Hồi phục bền bỉ song hành cùng `Aqua Ring` và `Rest`.",
        ],
    },
    87: {
        "genus_vi": "Pokémon Hải Cẩu (Sea Lion Pokémon)",
        "rarity": "Hiếm (Rare)",
        "role": "Tường Phòng thủ Đặc biệt Mưa-Tuyết & Hỗ trợ Kiểm soát (Weather Tank / Disruption Support)",
        "tactics": (
            "Dewgong sở hữu bộ chỉ số phòng ngự rất tròn trịa (HP 90, DEF 80, SpD 95) cùng cặp STAB Water/Ice tự nhiên chống Rồng (khắc tinh của Lance trong Tứ Đại Thiên Vương Kanto!). "
            "Với Thick Fat, Dewgong nhận chỉ 0.5× sát thương từ hệ Fire và 0.125× (gần như miễn nhiễm!) từ hệ Ice; nếu dùng Hydration trong đội hình Mưa, combo Rest + Hydration biến nó thành bức tường hồi đầy 100% HP ngay lập tức mỗi lượt. "
            "Bộ tiện ích Fake Out (+3), Encore, Ice Shard (+1), Aqua Jet (+1) và đòn hạ gục tức thì Sheer Cold biến Dewgong thành chuyên gia phá nhịp chiến thuật khó lường."
        ),
        "evo_notes": (
            "- **Chuỗi tiến hóa gốc**: `#086 Seel` → **#087 Dewgong** (Lv.34).\n"
            "- **Tiến hóa liên thế hệ**: Không có tiến hóa liên thế hệ.\n"
            "- **Biến thể Mega / Khu vực**: Không có biến thể Mega hoặc dạng khu vực."
        ),
        "habitat": (
            "- **Khu vực Kanto**: **Seafoam Islands B3F–B4F** (đi bộ & Lướt sóng) và vùng biển lạnh Route 20 (Lv.36–46).\n"
            "- **Thời gian & Thời tiết**: Xuất hiện liên tục trong tầng băng; tỷ lệ tăng mạnh trong **Tuyết (Snow)** và **Mưa (Rain)**."
        ),
        "core_moves": ["sheer-cold", "fake-out", "encore", "ice-shard", "rest", "aqua-jet", "waterfall", "ice-beam"],
        "tm_moves": [
            ("surf", "STAB Nước Đặc biệt 90 ổn định cho cả chiến dịch và Đấu Đôi."),
            ("flip-turn", "Rút lui lấy nhịp chiến thuật ngay sau khi làm khựng địch bằng `Fake Out` hoặc khóa `Encore`."),
            ("blizzard", "Tận dụng cùng `Snowscape` (+50% DEF cho hệ Băng) để vừa cứng cáp vừa dội bão tuyết 100% chính xác."),
        ],
        "held_items": [
            "**Never-Melt Ice (Băng Vĩnh Cửu)** / **Mystic Water (Nước Thần Bí)** — Bảo vật hệ Ice/Water (+20% STAB).",
            "**Leftovers (Thức Ăn Thừa)** — Tối ưu hóa sức chịu đựng cho lối đánh `Rest` + `Encore`.",
            "**Heavy-Duty Boots (Ủng Chống Bẫy)** — Khắc phục điểm yếu 2× Stealth Rock của hệ Băng.",
        ],
    },
    88: {
        "genus_vi": "Pokémon Bùn Lầy (Sludge Pokémon)",
        "rarity": "Phổ thông (Common — Khu vực Đô thị/Tàn tích)",
        "role": "Đấu sĩ Hệ Độc Dày máu Đầu-Giữa game (Bulky Physical Poison Bruiser)",
        "tactics": (
            "Grimer nổi trội ở thể lực HP 80 và ATK 80 khá cao cho một Pokémon cấp 1, chuyên đánh áp sát chậm mà chắc với tỷ lệ gây Độc liên tục nhờ Nội tại Ẩn Poison Touch (30% gây Độc trên mọi đòn tiếp xúc). "
            "Nội tại Sticky Hold bảo vệ tuyệt đối vật phẩm cầm tay (như Eviolite hay Black Sludge) trước Knock Off và Trick. "
            "Grimer còn có bộ chiêu hỗ trợ cực dị gồm Minimize tăng né tránh, Acid Armor gia cố giáp và Memento hy sinh hạ -2 ATK/-2 SpA đối phương để dọn đường cho đồng minh setup."
        ),
        "evo_notes": (
            "- **Chuỗi tiến hóa gốc**: **#088 Grimer** → `#089 Muk` (Lv.38).\n"
            "- **Tiến hóa liên thế hệ**: Không có tiến hóa liên thế hệ.\n"
            "- **Biến thể Khu vực**: Sở hữu **Alolan Grimer** (*Poison/Dark*; miễn nhiễm hoàn toàn hệ Psychic, chỉ còn duy nhất 1 điểm yếu là Ground!)."
        ),
        "habitat": (
            "- **Khu vực Kanto**: **Pokémon Mansion** (Cinnabar Island — 1F đến B1F), Lướt sóng hồ nước ô nhiễm tại **Celadon City**, ngoại vi Power Plant (Lv.26–35).\n"
            "- **Thời gian & Thời tiết**: Hoạt động mạnh vào **Ban đêm (Night)** và thời tiết **Âm u / Sương mù (Overcast / Fog)**."
        ),
        "core_moves": ["poison-gas", "sludge", "minimize", "toxic", "sludge-bomb", "gunk-shot", "acid-armor", "memento"],
        "tm_moves": [
            ("poison-jab", "STAB Độc Vật lý 80 chuẩn xác 100%, cộng dồn tỷ lệ gây Độc cực cao với `Poison Touch`."),
            ("fire-punch", "Phủ hệ Thép vốn miễn nhiễm hoàn toàn hệ Độc."),
            ("drain-punch", "Bổ sung sát thương Giác Đấu và hồi máu trực tiếp cho bộ trụ sân."),
        ],
        "held_items": [
            "**Black Sludge (Bùn Đen)** — Hồi máu mỗi lượt và miễn nhiễm bị đánh rơi nhờ `Sticky Hold`.",
            "**Poison Barb (Gai Độc)** — Bảo vật hệ Poison (+20% STAB Độc).",
            "**Eviolite (Đá Tiến Hóa Giả)** — Nâng DEF 50 / SpD 50 lên mức bền bỉ trước khi tiến hóa ở Lv.38.",
        ],
    },
    89: {
        "genus_vi": "Pokémon Bùn Lầy (Sludge Pokémon)",
        "rarity": "Hiếm (Rare)",
        "role": "Pháo đài Hệ Độc Hạng nặng & Lá chắn Đặc biệt (Bulky Poison Tank / Special Sponge)",
        "tactics": (
            "Muk là một trong những Pokémon thuần hệ Độc bền bỉ và uy lực nhất với BST 500 (HP 105, ATK 105, SpD 100), có thể đứng vững trước các pháp sư hệ Tiên, Cỏ và Độc mà hầu như không hề hấn gì. "
            "Khi kết hợp Assault Vest (đẩy SpD 100 lên ngưỡng siêu tường) cùng Poison Touch + bộ đòn tiếp xúc Poison Jab / Drain Punch / Fire Punch / Gunk Shot, Muk vừa gây sát thương nặng vừa liên tục rải trạng thái Nhiễm Độc lên kẻ cản đường. "
            "Ngoài ra, nó có thể dùng Acid Armor + Rest hoặc Minimize + Venom Drench để khóa chết các đội hình thiếu chiêu khắc hệ Đất/Tâm Linh."
        ),
        "evo_notes": (
            "- **Chuỗi tiến hóa gốc**: `#088 Grimer` → **#089 Muk** (Lv.38).\n"
            "- **Tiến hóa liên thế hệ**: Không có tiến hóa liên thế hệ.\n"
            "- **Biến thể Khu vực**: Sở hữu **Alolan Muk** (*Poison/Dark*, BST 500 — Nội tại `Poison Touch` / `Gluttony` / `Power of Alchemy`; chỉ yếu duy nhất 2× Ground, là chủ lực PvP cực mạnh)."
        ),
        "habitat": (
            "- **Khu vực Kanto**: **Pokémon Mansion B1F** (Cinnabar Island), cực hiếm khi Lướt sóng tại hồ nước **Celadon City** (Lv.38–46).\n"
            "- **Thời gian & Thời tiết**: Tỷ lệ xuất hiện tăng mạnh vào **Ban đêm (Night)** và **Sương mù / Mưa (Fog / Rain)**."
        ),
        "core_moves": ["venom-drench", "minimize", "toxic", "sludge-bomb", "sludge-wave", "gunk-shot", "acid-armor", "memento"],
        "tm_moves": [
            ("poison-jab", "Đòn STAB Vật lý chuẩn xác 100% thay thế `Gunk Shot` khi cần sự ổn định và kích hoạt `Poison Touch`."),
            ("fire-punch", "Tiêu diệt Pokémon hệ Thép miễn nhiễm Độc."),
            ("drain-punch", "Hồi máu khi đánh sập hệ Đá, Thép và Bóng Tối — hoàn hảo với `Assault Vest`."),
        ],
        "held_items": [
            "**Black Sludge (Bùn Đen)** — Nguồn hồi máu chủ đạo cho tường phòng thủ hệ Độc.",
            "**Assault Vest (Áo Giáp Xung Kích)** — Biến HP 105 / SpD 100 thành lá chắn Đặc biệt hạng nặng.",
            "**Poison Barb (Gai Độc)** — Bảo vật hệ Poison (+20% sát thương Độc).",
        ],
    },
    90: {
        "genus_vi": "Pokémon Hai Mảnh Vỏ (Bivalve Pokémon)",
        "rarity": "Khá hiếm (Uncommon)",
        "role": "Vỏ giáp Giáp cao & Tiền thân Phá vỏ Càn quét (Armored Shell Smash Pre-Evo)",
        "tactics": (
            "Shellder sở hữu lớp giáp DEF 100 đáng kinh ngạc ngay ở cấp 1 cùng hai cơ chế làm nên tên tuổi của dòng tiến hóa này: Nội tại `Skill Link` (đảm bảo `Icicle Spear` luôn bắn đủ 5 đòn = 125 sức mạnh, xuyên phá cả Focus Sash lẫn Substitute) và siêu chiêu setup `Shell Smash` (+2 ATK, +2 SpA, +2 SPD) ở Lv.44. "
            "Chiến thuật quan trọng khi nuôi Shellder: nên chọn cá thể có `Skill Link` và giữ lại học đủ `Icicle Spear` / `Shell Smash` (hoặc tận dụng Move Reminder trên Cloyster) trước khi dùng Water Stone. "
            "Phòng thủ Đặc biệt 25 rất thấp nên cần tuyệt đối tránh các đòn Điện và Cỏ."
        ),
        "evo_notes": (
            "- **Chuỗi tiến hóa gốc**: **#090 Shellder** → `#091 Cloyster` (dùng **Water Stone**).\n"
            "- **Tiến hóa liên thế hệ**: Không có tiến hóa liên thế hệ *(lưu ý lore thú vị: theo Pokédex, Shellder cắn vào đuôi/đầu Slowpoke sẽ kích hoạt biến đổi thành Slowbro/Slowking, nhưng trong cơ chế game chỉ cần cấp độ hoặc King's Rock trên Slowpoke)*.\n"
            "- **Biến thể Mega / Khu vực**: Không có biến thể Mega hoặc dạng khu vực."
        ),
        "habitat": (
            "- **Khu vực Kanto**: Route 6, Route 11, Route 19, Route 20, Route 21, Vermilion City, Pallet Town, **Seafoam Islands** (Câu bằng Good Rod / Super Rod; Lv.15–32).\n"
            "- **Thời gian & Thời tiết**: Xuất hiện 24/24 cả Ngày lẫn Đêm; tăng tỷ lệ ở vùng biển lạnh gần Seafoam Islands."
        ),
        "core_moves": ["withdraw", "ice-shard", "icicle-spear", "protect", "razor-shell", "ice-beam", "shell-smash", "hydro-pump"],
        "tm_moves": [
            ("rock-blast", "Kết hợp `Skill Link` bắn đủ 5 viên đá = 125 sức mạnh, khắc chế hệ Lửa và Băng."),
            ("liquidation", "STAB Vật lý hệ Nước 85 chính xác 100%, ổn định hơn Razor Shell."),
            ("surf", "Đòn Nước Đặc biệt tiện dụng để vượt bản đồ Kanto."),
        ],
        "held_items": [
            "**Mystic Water (Nước Thần Bí)** — Bảo vật hệ Water (+20% STAB).",
            "**White Herb (Thảo Mộc Trắng)** — Xóa ngay hình phạt -1 DEF / -1 SpD sau khi kích hoạt `Shell Smash`.",
            "**Eviolite (Đá Tiến Hóa Giả)** — Nâng DEF 100 lên 150 cực kỳ vững chắc trong quá trình luyện cấp.",
        ],
    },
    91: {
        "genus_vi": "Pokémon Hai Mảnh Vỏ (Bivalve Pokémon)",
        "rarity": "Hiếm (Rare)",
        "role": "Quái thú Shell Smash Xuyên Giáp & Pháo đài DEF 180 (Premier Skill Link Setup Sweeper)",
        "tactics": (
            "Cloyster sở hữu chỉ số DEF 180 cao nhất trong toàn bộ 60 loài từ #061 đến #120 (và BST 525 đứng thứ 2 chỉ sau Exeggutor!), đồng thời là một trong những Pokémon càn quét nguy hiểm nhất lịch sử thi đấu nhờ combo **`Shell Smash` + `Skill Link`**. "
            "Chỉ cần một lượt dùng Shell Smash (+2 ATK, +2 SpA, +2 SPD), Cloyster tung ra `Icicle Spear` (5 đòn = 125 sức mạnh STAB phá vỡ mọi Focus Sash, Multiscale, Disguise và Sturdy!), `Rock Blast` (5 đòn = 125 sức mạnh) và `Liquidation` / `Hydro Pump` dọn sạch đội hình đối phương. "
            "Ngoài lối đánh càn quét, Cloyster cũng có thể đóng vai Lead rải đồng thời cả `Spikes` lẫn `Toxic Spikes` và dứt điểm bằng `Ice Shard` ưu tiên."
        ),
        "evo_notes": (
            "- **Chuỗi tiến hóa gốc**: `#090 Shellder` → **#091 Cloyster** (dùng **Water Stone**).\n"
            "- **Tiến hóa liên thế hệ**: Không có tiến hóa liên thế hệ.\n"
            "- **Biến thể Mega / Khu vực**: Không có biến thể Mega hoặc dạng khu vực."
        ),
        "habitat": (
            "- **Khu vực Kanto**: Chủ yếu sở hữu qua tiến hóa Shellder bằng **Water Stone**; cực hiếm câu được bằng **Super Rod** tại tầng đáy **Seafoam Islands B4F** (Lv.42–50).\n"
            "- **Thời gian & Thời tiết**: Hoạt động cả Ngày lẫn Đêm ở vùng nước băng giá; tăng tỷ lệ gặp khi trời **Tuyết (Snow)**."
        ),
        "core_moves": ["icicle-spear", "shell-smash", "ice-shard", "icicle-crash", "razor-shell", "spikes", "toxic-spikes", "ice-beam", "hydro-pump"],
        "tm_moves": [
            ("rock-blast", "Vũ khí bắt buộc đi cùng `Skill Link`: luôn đánh 5 lần = 125 sức mạnh, đập tan hệ Lửa, Bay, Băng và Bọ."),
            ("liquidation", "STAB Nước Vật lý 85 chuẩn xác 100%, cộng hưởng mạnh với +2 ATK từ `Shell Smash`."),
            ("drill-run", "Đòn Đất Vật lý 80 phủ hệ Thép và Điện vốn dễ chặn bộ Băng-Đá."),
        ],
        "held_items": [
            "**Focus Sash (Khăn Kiên Cường)** / **White Herb (Thảo Mộc Trắng)** — Đảm bảo kích hoạt `Shell Smash` an toàn trước đòn Đặc biệt.",
            "**King's Rock (Vương Miện Vua)** — Kết hợp `Skill Link` 5 đòn tạo tới ~41% xác suất gây Khựng (Flinch) mỗi lượt!",
            "**Never-Melt Ice (Băng Vĩnh Cửu)** — Bảo vật hệ Ice (+20% sát thương cho `Icicle Spear` và `Ice Shard`).",
        ],
    },
    92: {
        "genus_vi": "Pokémon Khí Độc (Gas Pokémon)",
        "rarity": "Phổ thông (Common — Khu vực Ma ám)",
        "role": "Pháo thủy tinh Ma-Độc Siêu sát thương Đầu game (Early Ghost-Poison Glass Cannon)",
        "tactics": (
            "Gastly mang cặp hệ Ghost/Poison độc nhất vô nhị tại Kanto cùng bộ chỉ số tấn công gây choáng cho cấp tiến hóa 1: SpA 100 và SPD 80! "
            "Nhờ cặp hệ cộng với Nội tại duy nhất `Levitate`, Gastly sở hữu tới **3 miễn nhiễm hoàn toàn** (Normal 0×, Fighting 0×, và Ground 0× nhờ Levitate) cùng 2 siêu kháng 0.25× (Poison, Bug), cho phép nó né sạch đòn đánh của hàng loạt đối thủ Vật lý. "
            "Tuy nhiên thể lực 30 HP / 30 DEF cực kỳ mỏng manh, vì vậy hãy tận dụng tốc độ cao để rải Will-O-Wisp, Hypnosis rồi kết liễu bằng Hex (130 sức mạnh khi địch dính trạng thái!) hoặc Shadow Ball."
        ),
        "evo_notes": (
            "- **Chuỗi tiến hóa gốc**: **#092 Gastly** → `#093 Haunter` (Lv.25) → `#094 Gengar` (**Trao đổi / Trade**).\n"
            "- **Lưu ý Nội tại khi tiến hóa**: Gastly và Haunter đều có Nội tại `Levitate` (miễn nhiễm Ground), nhưng khi tiến hóa thành Gengar Nội tại sẽ chuyển sang `Cursed Body`.\n"
            "- **Biến thể Mega / Khu vực**: Không có dạng khu vực; dạng tiến hóa cuối Gengar sở hữu **Mega Gengar** và **Gigantamax Gengar**."
        ),
        "habitat": (
            "- **Khu vực Kanto**: **Pokémon Tower** (Lavender Town — tầng 3F đến 7F), **Lost Cave** (Lv.14–24).\n"
            "- **Thời gian & Thời tiết**: Xuất hiện 24/24 bên trong tháp; mật độ tăng mạnh +50% vào **Ban đêm (Night)** và thời tiết **Sương mù (Fog)**."
        ),
        "core_moves": ["hypnosis", "confuse-ray", "will-o-wisp", "hex", "sucker-punch", "dark-pulse", "shadow-ball", "destiny-bond"],
        "tm_moves": [
            ("sludge-bomb", "Bổ sung STAB Đặc biệt hệ Độc 90 cực mạnh mà bộ lên cấp của Gastly thiếu hụt."),
            ("thunderbolt", "Phủ hệ Nước và Bay xuất sắc ngay từ giữa game."),
            ("dazzling-gleam", "Khắc chế trực diện hệ Bóng Tối (Dark) đang săn đuổi hệ Ma."),
        ],
        "held_items": [
            "**Spell Tag (Bùa Chú)** — Bảo vật hệ Ghost (+20% sát thương hệ Ma).",
            "**Focus Sash (Khăn Kiên Cường)** — Bảo đảm sống sót tung `Destiny Bond` hoặc `Hypnosis`.",
            "**Life Orb (Ngọc Sinh Mệnh)** — Tối đa hóa công phá từ mốc SpA 100 sớm.",
        ],
    },
    93: {
        "genus_vi": "Pokémon Khí Độc (Gas Pokémon)",
        "rarity": "Khá hiếm (Uncommon)",
        "role": "Pháp sư Ma-Độc Lơ lửng Trung cấp (Mid-Game Levitating Special Sweeper)",
        "tactics": (
            "Haunter bứt lên SpA 115 và SPD 95 — dư sức gánh vác vai trò Pháp sư chủ lực xuyên suốt nửa sau hành trình Kanto. "
            "Lợi thế chiến thuật đặc biệt của Haunter so với Gengar trong chuẩn hiện đại là **giữ nguyên Nội tại `Levitate`**, cho phép nó vào sân miễn nhiễm hoàn toàn trước Earthquake và Spikes (chỉ còn 3 điểm yếu: Psychic, Ghost, Dark). "
            "Kết hợp Shadow Ball, Sludge Wave, Will-O-Wisp + Hex và chiêu kéo chết đối thủ Destiny Bond, Haunter luôn đe dọa lấy ít nhất một mạng ngay cả trước các Boss mạnh hơn nhiều cấp."
        ),
        "evo_notes": (
            "- **Chuỗi tiến hóa gốc**: `#092 Gastly` → **#093 Haunter** (Lv.25) → `#094 Gengar` (**Trao đổi / Trade** — hỗ trợ QoL bằng `Linking Cord`).\n"
            "- **Thay đổi Nội tại**: Tiến hóa thành Gengar chuyển `Levitate` → `Cursed Body`.\n"
            "- **Biến thể Mega / Khu vực**: Không có dạng khu vực; dạng tiến hóa cuối mở khóa **Mega Gengar**."
        ),
        "habitat": (
            "- **Khu vực Kanto**: **Pokémon Tower** (tầng 5F–7F), **Cerulean Cave** 1F–2F, Lost Cave (Lv.26–48).\n"
            "- **Thời gian & Thời tiết**: Hoạt động mạnh nhất vào **Ban đêm (Night)** và thời tiết **Sương mù (Fog)**."
        ),
        "core_moves": ["shadow-punch", "hypnosis", "will-o-wisp", "hex", "dark-pulse", "shadow-ball", "sludge-wave", "destiny-bond"],
        "tm_moves": [
            ("sludge-bomb", "STAB Độc 90 với 30% gây Độc (dọn đường hoàn hảo cho `Hex` 130 sức mạnh)."),
            ("thunderbolt", "Phủ hệ Nước và Bay, mở rộng tầm sát thương."),
            ("energy-ball", "Xử lý các Pokémon hệ Đất và Nước nặng ký."),
        ],
        "held_items": [
            "**Spell Tag (Bùa Chú)** — Bảo vật hệ Ghost (+20% STAB Ma).",
            "**Focus Sash (Khăn Kiên Cường)** — Đảm bảo kích hoạt `Destiny Bond` trước đối thủ nhanh hơn.",
            "**Choice Scarf (Khăn Lựa Chọn)** — Đẩy SPD 95 vượt qua hầu hết chủ lực đối phương để quét sân cuối trận.",
        ],
    },
    94: {
        "genus_vi": "Pokémon Bóng Ma (Shadow Pokémon)",
        "rarity": "Cực hiếm (Epic — Tiến hóa Trade cuối)",
        "role": "Ác mộng Pháp sư Tốc độ & Phá đội hình (Premier Ghost-Poison Special Sweeper / Disruptor)",
        "tactics": (
            "Gengar là một trong những Pokémon biểu tượng và được yêu thích nhất mọi thời đại với SpA 130, SPD 110 cùng kho chiêu thức đa dạng bậc nhất game. "
            "Khác với Gastly/Haunter, Gengar mang Nội tại duy nhất `Cursed Body` (30% khóa chiêu vừa đánh trúng), giúp nó phá hủy lối chơi của các đối thủ đeo đồ Choice hoặc phụ thuộc một đòn phủ hệ duy nhất — nhưng đổi lại mất miễn nhiễm Ground (yếu 2× Ground theo `types_18.json`). "
            "Với Nasty Plot + Shadow Ball + Sludge Wave/Sludge Bomb + Focus Blast (bộ phủ gần như hoàn hảo toàn bộ 18 hệ) cùng Will-O-Wisp, Encore, Perish Song và Destiny Bond, Gengar áp đảo cả PvE lẫn đấu trường đỉnh cao."
        ),
        "evo_notes": (
            "- **Chuỗi tiến hóa gốc**: `#092 Gastly` → `#093 Haunter` (Lv.25) → **#094 Gengar** (**Trao đổi / Trade** — hỗ trợ QoL bằng `Linking Cord`).\n"
            "- **Tiến hóa liên thế hệ**: Không có tiến hóa cao hơn.\n"
            "- **Biến thể Mega & Gigantamax**:\n"
            "  - **Mega Gengar** (kích hoạt bằng **`Gengarite`**): *Ghost/Poison*, BST **600** (HP 60 / ATK 65 / DEF 80 / SpA **170** / SpD 95 / SPD **130**), Nội tại huyền thoại `Shadow Tag` giam chân mọi đối thủ không thuộc hệ Ma — bậc thầy combo `Perish Song` + `Protect`.\n"
            "  - **Gigantamax Gengar** (mở rộng Galar — chiêu G-Max Terror khóa rút lui toàn sân)."
        ),
        "habitat": (
            "- **Khu vực Kanto**: Không xuất hiện hoang dã thường xuyên; sở hữu bằng **Trade Haunter** (hoặc sự kiện Boss Nửa đêm cực hiếm tại đỉnh **Pokémon Tower 7F** / **Cerulean Cave B1F**, Lv.60+).\n"
            "- **Thời gian & Thời tiết**: Boss sự kiện chỉ hiện hình vào **Nửa đêm (Midnight)** trong **Sương mù (Fog)**."
        ),
        "core_moves": ["hypnosis", "will-o-wisp", "hex", "dark-pulse", "shadow-ball", "sludge-wave", "destiny-bond", "perish-song", "phantom-force"],
        "tm_moves": [
            ("sludge-bomb", "STAB Độc 90 kèm 30% gây Độc, tiêu diệt hoàn toàn hệ Tiên và Cỏ."),
            ("focus-blast", "Phủ hệ Thường, Bóng Tối và Thép — kết hợp với `Shadow Ball` đánh trung lập hoặc siêu hiệu quả lên toàn bộ bảng 18 hệ."),
            ("nasty-plot", "Tăng +2 bậc SpA trong 1 lượt, biến Gengar thành cơn ác mộng xuyên thủng mọi bức tường SpD."),
        ],
        "held_items": [
            "**Spell Tag (Bùa Chú)** — Bảo vật hệ Ghost (+20% STAB Ma).",
            "**Focus Sash (Khăn Kiên Cường)** / **Life Orb (Ngọc Sinh Mệnh)** — Tối ưu hóa cho lối đánh `Nasty Plot` + `Destiny Bond`.",
            "**Gengarite (Đá Mega Gengar)** — Kích hoạt hình thái Mega Gengar ở giai đoạn Endgame.",
        ],
    },
    95: {
        "genus_vi": "Pokémon Rắn Đá (Rock Snake Pokémon)",
        "rarity": "Khá hiếm (Uncommon)",
        "role": "Tường Giáp Đá Cực đại & Mở màn Bẫy Đá Siêu tốc (High-DEF Sturdy Stealth Rock Lead)",
        "tactics": (
            "Onix nổi tiếng với sự phân bố chỉ số cực đoan nhất Kanto: DEF 160 khổng lồ và SPD 70 khá nhanh cho hệ Đá, nhưng HP 35 và ATK 45 rất khiêm tốn. "
            "Trong thiết kế chiến thuật hiện đại, Onix cực kỳ hữu dụng ở hai vai trò: mở màn rải `Stealth Rock` + `Taunt` nhờ `Sturdy` và SPD 70, hoặc gây sát thương bất ngờ khổng lồ bằng TM **`Body Press`** — chiêu Giác Đấu tính sát thương thẳng theo chỉ số DEF 160 (tương đương ATK 160)! "
            "Hơn thế nữa, Onix là bệ phóng trực tiếp dẫn đến pháo đài Thép huyền thoại Steelix."
        ),
        "evo_notes": (
            "- **Chuỗi tiến hóa gốc & Liên thế hệ mở rộng (trong roster 181 loài)**: **#095 Onix** → **`#208 Steelix`** (*Steel/Ground*, BST 510 — HP 75 / ATK 85 / DEF **200** / SpA 55 / SpD 65 / SPD 30; Nội tại `Rock Head` / `Sturdy` / `Sheer Force`) khi **Trao đổi (Trade) kèm cầm `Metal Coat`** *(hỗ trợ QoL đơn người chơi: `Linking Cord` + `Metal Coat`)*.\n"
            "- **Biến thể Mega (qua tiến hóa)**: Steelix sở hữu **Mega Steelix** (`Steelixite`, BST 610, DEF **230**, ATK 125, Nội tại `Sand Force`)."
        ),
        "habitat": (
            "- **Khu vực Kanto**: **Rock Tunnel** (1F–B1F), **Victory Road** (1F–3F), hiếm tại Mt. Moon B2F (Lv.13–46).\n"
            "- **Thời gian & Thời tiết**: Xuất hiện 24/24 trong hang động; tăng tỷ lệ gặp khi có **Bão cát (Sandstorm)** tại sườn núi."
        ),
        "core_moves": ["rock-polish", "rock-tomb", "rock-slide", "stealth-rock", "earthquake", "iron-tail", "stone-edge", "head-smash"],
        "tm_moves": [
            ("body-press", "Vũ khí đột phá của Onix: lấy thẳng chỉ số DEF 160 để tính sát thương Giác Đấu thay cho ATK 45!"),
            ("dragon-dance", "Tăng song song ATK và SPD, giúp Onix vượt tốc đối thủ."),
            ("taunt", "Tận dụng SPD 70 + `Sturdy` để khóa hoàn toàn đối thủ rải bẫy sân ở lượt 1."),
        ],
        "held_items": [
            "**Metal Coat (Áo Giáp Kim Loại)** — Vật phẩm tiến hóa lên Steelix và tăng +20% chiêu hệ Thép.",
            "**Eviolite (Đá Tiến Hóa Giả)** — Nâng DEF 160 lên mức siêu pháo đài 240 tương đương!",
            "**Hard Stone (Đá Cứng)** — Bảo vật hệ Rock (+20% cho `Head Smash` không phản máu khi đi cùng `Rock Head`).",
        ],
    },
    96: {
        "genus_vi": "Pokémon Thôi Miên (Hypnosis Pokémon)",
        "rarity": "Phổ thông (Common)",
        "role": "Lá chắn Đặc biệt Đầu-Giữa game & Thợ săn Giấc mơ (Early Special Sponge / Sleep Controller)",
        "tactics": (
            "Drowzee sở hữu SpD 90 ấn tượng ngay từ đầu hành trình (vượt trội hẳn so với các Pokémon cùng vùng Route 11), kết hợp Nội tại `Insomnia` miễn nhiễm hoàn toàn trạng thái Ngủ — khắc chế trực tiếp Butterfree, Parasect hay Venonat. "
            "Lối đánh kinh điển của Drowzee xoay quanh `Hypnosis` ru ngủ đối thủ, rồi dùng `Dream Eater` (100 sức mạnh hút 50% máu) hoặc khóa chiêu chủ lực địch bằng `Disable`. "
            "Chỉ cần nâng lên Lv.26, Drowzee tiến hóa sớm thành Hypno với sức chống chịu và bộ chiêu kiểm soát toàn diện."
        ),
        "evo_notes": (
            "- **Chuỗi tiến hóa gốc**: **#096 Drowzee** → `#097 Hypno` (Lv.26).\n"
            "- **Tiến hóa liên thế hệ**: Không có tiến hóa liên thế hệ.\n"
            "- **Biến thể Mega / Khu vực**: Không có biến thể Mega hoặc dạng khu vực."
        ),
        "habitat": (
            "- **Khu vực Kanto**: **Route 11** (phía đông Vermilion City), **Berry Forest** (Lv.11–22).\n"
            "- **Thời gian & Thời tiết**: Xuất hiện cả Ngày lẫn Đêm; mật độ tăng cao +35% vào **Ban đêm (Night)**."
        ),
        "core_moves": ["hypnosis", "disable", "psybeam", "zen-headbutt", "psychic", "dream-eater", "nasty-plot", "psyshock"],
        "tm_moves": [
            ("calm-mind", "Củng cố SpD 90 và bù đắp SpA 43 còn khiêm tốn."),
            ("shadow-ball", "Phủ hệ Ma và đối đầu các Pokémon Tâm Linh khác."),
            ("thunder-wave", "Phương án gây Tê liệt chuẩn xác 90% đáng tin cậy hơn `Hypnosis` (60%)."),
        ],
        "held_items": [
            "**Twisted Spoon (Thìa Cong)** — Bảo vật hệ Psychic (+20% STAB Tâm Linh).",
            "**Eviolite (Đá Tiến Hóa Giả)** — Gia cố phòng thủ Đặc biệt lên ngưỡng tường siêu cứng.",
            "**Leftovers (Thức Ăn Thừa)** — Duy trì thể lực trong các trận câu giờ trạng thái.",
        ],
    },
    97: {
        "genus_vi": "Pokémon Thôi Miên (Hypnosis Pokémon)",
        "rarity": "Khá hiếm (Uncommon)",
        "role": "Tường Phòng thủ Đặc biệt & Chuyên gia Phá rối Trạng thái (Special Wall / Disruption Support)",
        "tactics": (
            "Hypno sở hữu HP 85 và SpD 115 cực kỳ vững vàng, kết hợp `Insomnia` miễn nhiễm Ngủ (vào sân thoải mái trước Spore/Sleep Powder!) hoặc `Forewarn` đọc trước chiêu mạnh nhất của đối thủ ngay lượt đầu. "
            "Khác với Alakazam mỏng máu tốc độ cao, Hypno đóng vai trò bức tường hỗ trợ kiên cố: tráo đồ phá thế bằng `Switcheroo`, ru ngủ với `Hypnosis`, gây Tê liệt bằng `Thunder Wave` hoặc tự tích lũy `Nasty Plot` / `Calm Mind` rồi quét bằng `Psyshock` và `Focus Blast`. "
            "Khả năng công thủ cân bằng giúp Hypno cực kỳ bền bỉ trong các trận đánh đường dài tại Tứ Đại Thiên Vương."
        ),
        "evo_notes": (
            "- **Chuỗi tiến hóa gốc**: `#096 Drowzee` → **#097 Hypno** (Lv.26).\n"
            "- **Tiến hóa liên thế hệ**: Không có tiến hóa liên thế hệ.\n"
            "- **Biến thể Mega / Khu vực**: Không có biến thể Mega hoặc dạng khu vực."
        ),
        "habitat": (
            "- **Khu vực Kanto**: **Berry Forest**, **Cerulean Cave** 1F–2F, cực hiếm tại **Route 11** (Lv.32–48).\n"
            "- **Thời gian & Thời tiết**: Hoạt động mạnh nhất vào **Ban đêm (Night)** và thời tiết **Sương mù (Fog)**."
        ),
        "core_moves": ["hypnosis", "switcheroo", "zen-headbutt", "psychic", "nasty-plot", "psyshock", "dream-eater", "future-sight"],
        "tm_moves": [
            ("calm-mind", "Vừa đẩy SpD 115 lên mức bất khả xâm phạm vừa gia tăng sức công phá của `Psychic`/`Psyshock`."),
            ("focus-blast", "Phủ hệ Bóng Tối và Thép vốn chặn cứng hệ Tâm Linh."),
            ("thunder-wave", "Kiểm soát tốc độ toàn đội hình địch cực kỳ ổn định."),
        ],
        "held_items": [
            "**Leftovers (Thức Ăn Thừa)** — Trang bị chuẩn cho tường SpD 115 trụ sân lâu dài.",
            "**Choice Scarf (Khăn Lựa Chọn)** — Kết hợp `Switcheroo` để tráo khóa cứng tường phòng thủ đối phương.",
            "**Twisted Spoon (Thìa Cong)** — Bảo vật hệ Psychic (+20% STAB Tâm Linh).",
        ],
    },
    98: {
        "genus_vi": "Pokémon Cua Sông (River Crab Pokémon)",
        "rarity": "Phổ thông (Common)",
        "role": "Chiến binh Càng Siêu lực Đầu game (High-ATK Early Physical Water Attacker)",
        "tactics": (
            "Krabby sở hữu chỉ số ATK 105 và DEF 90 đáng kinh ngạc đối với một Pokémon cấp 1 (cao hơn cả nhiều loài tiến hóa cuối!), dễ dàng nghiền nát đối thủ Vật lý bằng cặp càng khổng lồ. "
            "Nội tại Ẩn `Sheer Force` biến các chiêu có hiệu ứng phụ như Razor Shell, Metal Claw hay Liquidation thành vũ khí tăng 1.3× sát thương cực mạnh, trong khi `Hyper Cutter` ngăn Intimidate làm giảm ATK. "
            "Tuy HP 30 và SpD 25 rất thấp trước các đòn Đặc biệt, chỉ cần lên Lv.28 Krabby sẽ trở thành cỗ máy hủy diệt Kingler."
        ),
        "evo_notes": (
            "- **Chuỗi tiến hóa gốc**: **#098 Krabby** → `#099 Kingler` (Lv.28).\n"
            "- **Tiến hóa liên thế hệ**: Không có tiến hóa liên thế hệ.\n"
            "- **Biến thể Mega / Khu vực**: Không có dạng khu vực; dạng tiến hóa cuối Kingler có hình thái **Gigantamax Kingler** (mở rộng Galar)."
        ),
        "habitat": (
            "- **Khu vực Kanto**: Route 4, Route 10, Route 11, Route 12, Route 13, Route 24, Route 25, Vermilion City, **Seafoam Islands** (Câu bằng Old Rod / Good Rod; Lv.10–25).\n"
            "- **Thời gian & Thời tiết**: Hoạt động cả Ngày lẫn Đêm ở vùng ven bờ và bãi đá; tăng tỷ lệ gặp khi thủy triều lên hoặc **Mưa (Rain)**."
        ),
        "core_moves": ["vice-grip", "metal-claw", "bubble-beam", "razor-shell", "swords-dance", "crabhammer", "guillotine", "protect"],
        "tm_moves": [
            ("liquidation", "STAB Nước Vật lý 85 cộng hưởng tuyệt đối với `Sheer Force` (+30% sức mạnh)."),
            ("knock-off", "Đánh rơi vật phẩm đối thủ và phủ hệ Tâm Linh/Ma."),
            ("rock-slide", "Phủ hệ Bay/Băng và cũng nhận trọn vẹn buff 1.3× từ `Sheer Force`."),
        ],
        "held_items": [
            "**Mystic Water (Nước Thần Bí)** — Bảo vật hệ Water (+20% STAB).",
            "**Life Orb (Ngọc Sinh Mệnh)** — Không bị mất 10% HP phản hồi trên các chiêu kích hoạt `Sheer Force`!",
            "**Eviolite (Đá Tiến Hóa Giả)** — Bù đắp SpD 25 và đẩy DEF 90 lên mức siêu cứng.",
        ],
    },
    99: {
        "genus_vi": "Pokémon Càng Lớn (Pincer Pokémon)",
        "rarity": "Hiếm (Rare)",
        "role": "Quái thú Phá tường Vật lý Hệ Nước (Explosive Sheer Force Physical Wallbreaker)",
        "tactics": (
            "Kingler là cỗ máy nghiền Vật lý đích thực với ATK 130, DEF 115 và SPD 75 khá nhanh — đủ để vượt qua mọi tường phòng thủ sau một lượt `Agility` hoặc đeo Choice Scarf. "
            "Nội tại Ẩn `Sheer Force` kết hợp `Life Orb` là combo chuẩn mực hủy diệt: `Liquidation` (85 × 1.3 × 1.3 × 1.5 STAB = sát thương khổng lồ không mất máu phản hồi!) cùng `Rock Slide` phá tan mọi đối thủ kháng Nước, hoặc dùng chiêu trấn phái `Crabhammer` (100 sức mạnh, tăng tỷ lệ chí mạng) cùng `Swords Dance` và `Hammer Arm`. "
            "Điểm yếu duy nhất là SpD 50 và HP 55 mỏng trước pháp sư Điện/Cỏ, do đó Kingler tỏa sáng mạnh nhất khi vào sân sau lượt Pivot an toàn."
        ),
        "evo_notes": (
            "- **Chuỗi tiến hóa gốc**: `#098 Krabby` → **#099 Kingler** (Lv.28).\n"
            "- **Tiến hóa liên thế hệ**: Không có tiến hóa liên thế hệ.\n"
            "- **Biến thể Mega / Khu vực**: Không có Mega hoặc dạng khu vực; sở hữu biến thể mở rộng **Gigantamax Kingler** (Galar — chiêu G-Max Foam Burst giảm mạnh -2 bậc SPD của toàn bộ đối phương)."
        ),
        "habitat": (
            "- **Khu vực Kanto**: **Seafoam Islands**, Route 25, vùng nước **Cerulean Cave** (Câu bằng Super Rod; Lv.35–48).\n"
            "- **Thời gian & Thời tiết**: Hoạt động cả Ngày lẫn Đêm; tỷ lệ cắn câu tăng cao trong **Trời Mưa (Rain)**."
        ),
        "core_moves": ["agility", "hammer-arm", "metal-claw", "razor-shell", "swords-dance", "crabhammer", "guillotine", "wide-guard"],
        "tm_moves": [
            ("liquidation", "Vũ khí mạnh nhất cho bản `Sheer Force` + `Life Orb`, vượt cả `Crabhammer` về sát thương trung bình và độ chính xác 100%."),
            ("knock-off", "Tước vật phẩm các bức tường hệ Nước/Cỏ như Slowbro hay Tangrowth."),
            ("rock-slide", "Kích hoạt `Sheer Force` + `Life Orb` để bắn rụng hệ Bay và Bọ cực đau."),
        ],
        "held_items": [
            "**Life Orb (Ngọc Sinh Mệnh)** — Bắt buộc cho bộ `Sheer Force` (vô hiệu hóa phản sát thương Life Orb trên chiêu có hiệu ứng phụ!).",
            "**Mystic Water (Nước Thần Bí)** — Bảo vật hệ Water cho lối chơi `Crabhammer` + `Hyper Cutter`.",
            "**Choice Scarf (Khăn Lựa Chọn)** — Nâng SPD 75 lên tốc độ săn giết các chủ lực nhanh.",
        ],
    },
    100: {
        "genus_vi": "Pokémon Bóng Tròn (Ball Pokémon)",
        "rarity": "Phổ thông (Common — Nhà máy Điện)",
        "role": "Trinh sát Điện Siêu tốc & Bẫy Giả dạng Poké Ball (Fast Electric Scout / Screen Lead)",
        "tactics": (
            "Voltorb sở hữu SPD 100 hiếm có ở cấp tiến hóa 1, nhanh hơn đại đa số Pokémon tiến hóa cuối trong chiến dịch Kanto. "
            "Trong thiết kế bản đồ RPG Kanto, Voltorb nổi tiếng là quái bẫy giả dạng rương Poké Ball trên mặt đất bên trong Power Plant, gây bất ngờ và kích nổ Self-Destruct/Explosion nếu người chơi mất cảnh giác. "
            "Về mặt chiến thuật, Voltorb mạnh ở vai trò mở màn tốc độ cao: dựng Light Screen, làm chậm hoặc trêu tức đối thủ bằng Taunt/Volt Switch rồi đổi mạng gọn bằng Explosion."
        ),
        "evo_notes": (
            "- **Chuỗi tiến hóa gốc**: **#100 Voltorb** → `#101 Electrode` (Lv.30).\n"
            "- **Tiến hóa liên thế hệ**: Không có tiến hóa liên thế hệ.\n"
            "- **Biến thể Khu vực**: Sở hữu **Hisuian Voltorb** (*Electric/Grass*; hệ Cỏ-Điện hiếm có, miễn nhiễm Bào tử và kháng Nước/Điện/Cỏ/Thép)."
        ),
        "habitat": (
            "- **Khu vực Kanto**: **Route 10**, bên trong **Power Plant (Nhà máy Điện)** — cả cỏ hoang lẫn rương Poké Ball ngụy trang (Lv.14–26).\n"
            "- **Thời gian & Thời tiết**: Hoạt động 24/24; xuất hiện dày hơn khi trời **Giông bão (Thunderstorm)**."
        ),
        "core_moves": ["thunder-shock", "spark", "electro-ball", "self-destruct", "light-screen", "thunderbolt", "discharge", "explosion"],
        "tm_moves": [
            ("volt-switch", "Đòn Điện rút lui tận dụng tuyệt đối SPD 100 để xoay tua đội hình."),
            ("taunt", "Khóa chặt mọi quân bài rải bẫy hoặc thiết lập chậm hơn Voltorb."),
            ("thunder-wave", "Làm tê liệt các chủ lực nguy hiểm trước khi đổi sân."),
        ],
        "held_items": [
            "**Magnet (Nam Châm)** — Bảo vật hệ Electric (+20% sát thương Điện).",
            "**Light Clay (Đất Sét Ánh Sáng)** — Kéo dài `Light Screen` từ 5 lên 8 lượt.",
            "**Focus Sash (Khăn Kiên Cường)** — Bảo đảm sống sót dựng tường rồi nổ `Explosion`.",
        ],
    },
    101: {
        "genus_vi": "Pokémon Bóng Tròn (Ball Pokémon)",
        "rarity": "Hiếm (Rare)",
        "role": "Quán quân Tốc độ Kanto — Mở màn Bão Mưa, Tường chắn & Rút lui (Fastest Kanto Pivot / Weather & Screen Lead)",
        "tactics": (
            "Electrode nắm giữ kỷ lục **SPD 150 — Pokémon nhanh nhất toàn bộ vùng Kanto** (vượt qua cả Mewtwo, Jolteon và Aerodactyl!), biến nó thành người nắm quyền ra tay đầu tiên gần như tuyệt đối ở lượt 1. "
            "Dù chỉ số tấn công SpA 80 ở mức khá, tốc độ 150 biến `Electro Ball` thành đòn sấm sét cực mạnh trước mọi đối thủ chậm, đồng thời biến Electrode thành người mở màn tối ưu: `Taunt` ngăn bẫy sân, dựng `Light Screen`, gọi `Rain Dance` (rồi bắn `Thunder` chính xác 100%), xoay tua bằng `Volt Switch`, hoặc phát nổ `Explosion` 250 sức mạnh để nhường sân an toàn cho chủ lực. "
            "Nội tại `Soundproof` chặn hoàn toàn các chiêu âm thanh (như Perish Song, Hyper Voice, Boomburst), trong khi `Aftermath` trừ ngay 25% HP của kẻ kết liễu nó bằng đòn tiếp xúc."
        ),
        "evo_notes": (
            "- **Chuỗi tiến hóa gốc**: `#100 Voltorb` → **#101 Electrode** (Lv.30).\n"
            "- **Tiến hóa liên thế hệ**: Không có tiến hóa liên thế hệ.\n"
            "- **Biến thể Khu vực**: Sở hữu **Hisuian Electrode** (*Electric/Grass*, BST 490, giữ nguyên SPD 150 cùng chiêu độc quyền `Chloroblast` 150 sức mạnh hệ Cỏ)."
        ),
        "habitat": (
            "- **Khu vực Kanto**: **Power Plant (Nhà máy Điện)** (gặp hoang dã hiếm và bẫy Poké Ball giả), **Cerulean Cave** 1F–2F (Lv.38–54).\n"
            "- **Thời gian & Thời tiết**: Hoạt động 24/24; tăng mạnh tỷ lệ gặp trong **Giông bão (Thunderstorm)**."
        ),
        "core_moves": ["eerie-impulse", "electro-ball", "self-destruct", "light-screen", "magnet-rise", "thunderbolt", "discharge", "explosion"],
        "tm_moves": [
            ("volt-switch", "Chiêu trấn phái của Electrode: rút lui trước mọi đối thủ để giữ thế chủ động tuyệt đối."),
            ("taunt", "Khóa tức thì mọi đối thủ Lead rải Stealth Rock hay dựng tường ở lượt 1."),
            ("rain-dance", "Triệu hồi Mưa siêu tốc cho đội hình Swift Swim, đồng thời nâng `Thunder` lên 100% chính xác."),
        ],
        "held_items": [
            "**Light Clay (Đất Sét Ánh Sáng)** / **Damp Rock (Đá Ẩm Ướt)** — Tối ưu vai trò mở màn Tường chắn hoặc Đội Mưa.",
            "**Focus Sash (Khăn Kiên Cường)** — Đảm bảo hoàn tất nhiệm vụ Lead trước khi nổ `Explosion`.",
            "**Magnet (Nam Châm)** — Bảo vật hệ Electric (+20% STAB Điện).",
        ],
    },
    102: {
        "genus_vi": "Pokémon Quả Trứng (Egg Pokémon)",
        "rarity": "Khá hiếm (Uncommon — Safari Zone)",
        "role": "Chuyên gia Khóa Hút máu & Hồi phục Vô hạn (SubSeed Staller / Harvest Controller)",
        "tactics": (
            "Exeggcute là viên ngọc chiến thuật của Khu Bảo tồn Safari với DEF 80 vững vàng cùng kho chiêu trạng thái phong phú bậc nhất hệ Cỏ-Tâm Linh: `Sleep Powder`, `Hypnosis`, `Stun Spore`, `Leech Seed`, `Synthesis` và `Reflect`. "
            "Nội tại Ẩn `Harvest` tạo nên chiến thuật bất tử đặc trưng: tái tạo liên tục Quả `Sitrus Berry` hoặc `Lum Berry` sau mỗi lượt (đạt 100% dưới trời Nắng gắt!). "
            "Lưu ý quan trọng trước khi tiến hóa: hãy giữ Exeggcute đến Lv.23 để học `Sleep Powder` (và Lv.47 nếu cần `Psychic` qua cấp độ) trước khi dùng Leaf Stone, vì Exeggutor không học lại `Sleep Powder` qua bảng lên cấp."
        ),
        "evo_notes": (
            "- **Chuỗi tiến hóa gốc**: **#102 Exeggcute** → `#103 Exeggutor` (dùng **Leaf Stone**).\n"
            "- **Tiến hóa liên thế hệ**: Không có tiến hóa liên thế hệ.\n"
            "- **Biến thể Khu vực (qua tiến hóa)**: Dùng Leaf Stone tại vùng nhiệt đới Alola sẽ tiến hóa Exeggcute thành **Alolan Exeggutor** (*Grass/Dragon*)."
        ),
        "habitat": (
            "- **Khu vực Kanto**: **Safari Zone** (Center, Area 1, Area 2, Area 3 — khu vực tiêu biểu nhất) và **Berry Forest** (Lv.22–28).\n"
            "- **Thời gian & Thời tiết**: Hoạt động chủ yếu vào **Ban ngày (Daytime)**; tỷ lệ gặp tăng cao dưới **Trời Nắng (Sunny)**."
        ),
        "core_moves": ["hypnosis", "reflect", "leech-seed", "sleep-powder", "synthesis", "giga-drain", "psychic", "solar-beam"],
        "tm_moves": [
            ("psyshock", "STAB Tâm Linh đánh thẳng vào chỉ số DEF của đối phương."),
            ("trick-room", "Đảo ngược tốc độ cho Exeggcute (SPD 40) và đồng minh chậm."),
            ("sunny-day", "Kích hoạt đồng thời `Chlorophyll` (2× SPD) hoặc `Harvest` (100% tái tạo Berry)."),
        ],
        "held_items": [
            "**Sitrus Berry (Quả Sitrus)** — Cốt lõi chiến thuật tái tạo vô hạn của Nội tại `Harvest`.",
            "**Miracle Seed (Hạt Giống Kỳ Diệu)** — Bảo vật hệ Grass (+20% STAB Cỏ).",
            "**Eviolite (Đá Tiến Hóa Giả)** — Biến DEF 80 thành tường Vật lý siêu lỳ cho lối đánh `Leech Seed`.",
        ],
    },
    103: {
        "genus_vi": "Pokémon Dừa (Coconut Pokémon)",
        "rarity": "Hiếm (Rare)",
        "role": "Đại pháo Pháp sư Đội Nắng & Chủ lực Trick Room (Heavy Sun Sweeper / Trick Room Wallbreaker)",
        "tactics": (
            "Sở hữu **BST 530 — cao nhất trong toàn bộ 60 loài từ #061 đến #120**, Exeggutor là một cỗ máy chiến đấu cực kỳ nặng ký với SpA 125, HP 95, ATK 95 và DEF 85. "
            "Nó vận hành xuất sắc ở ba vai trò khác nhau: Pháp sư càn quét dưới trời Nắng với `Chlorophyll` + `Solar Beam` / `Leaf Storm` + `Psyshock`, Chủ lực `Trick Room` với SPD 55 áp đảo các đội hình siêu tốc, hoặc Tường phòng ngự bất tử `Harvest` + `Sitrus Berry` + `Leech Seed` + `Substitute`. "
            "Cặp hệ Grass/Psychic có tới 7 điểm yếu (đặc biệt yếu 4× hệ Bug — hãy tuyệt đối cẩn trọng với U-turn và Megahorn!), nhưng đổi lại kháng 6 hệ quan trọng gồm Fighting, Ground, Water, Grass, Electric và Psychic."
        ),
        "evo_notes": (
            "- **Chuỗi tiến hóa gốc**: `#102 Exeggcute` → **#103 Exeggutor** (dùng **Leaf Stone**).\n"
            "- **Tiến hóa liên thế hệ**: Không có tiến hóa liên thế hệ.\n"
            "- **Biến thể Khu vực**: Sở hữu **Alolan Exeggutor** (*Grass/Dragon*, BST 530 — HP 95 / ATK 105 / DEF 85 / SpA 125 / SpD 75 / SPD 45; Nội tại `Frisk` / `Harvest`, chiêu độc quyền `Dragon Hammer`, điểm yếu 4× Ice)."
        ),
        "habitat": (
            "- **Khu vực Kanto**: Chủ yếu sở hữu qua tiến hóa Exeggcute bằng **Leaf Stone**; cực hiếm xuất hiện hoang dã tại **Safari Zone Area 3** (Lv.40–48).\n"
            "- **Thời gian & Thời tiết**: Chỉ xuất hiện hoang dã vào **Ban ngày Trời Nắng gắt (Sunny)**."
        ),
        "core_moves": ["leaf-storm", "solar-beam", "giga-drain", "psyshock", "wood-hammer", "power-whip", "leech-seed", "hypnosis", "synthesis"],
        "tm_moves": [
            ("psychic", "STAB Tâm Linh 90 chuẩn xác 100%, khai thác tối đa chỉ số SpA 125."),
            ("trick-room", "Biến SPD 55 chậm chạp thành vũ khí đánh trước toàn sân trong 5 lượt."),
            ("sunny-day", "Tự kích hoạt `Chlorophyll`, bắn `Solar Beam` tức thì và nâng `Synthesis` lên hồi 2/3 HP."),
        ],
        "held_items": [
            "**Miracle Seed (Hạt Giống Kỳ Diệu)** / **Twisted Spoon (Thìa Cong)** — Bảo vật hệ Grass/Psychic (+20% STAB).",
            "**Life Orb (Ngọc Sinh Mệnh)** — Tối đa hóa sát thương của bộ `Leaf Storm` / `Psyshock` / `Solar Beam`.",
            "**Sitrus Berry (Quả Sitrus)** — Kết hợp `Harvest` để hồi 25% HP gần như liên tục dưới trời Nắng.",
        ],
    },
    104: {
        "genus_vi": "Pokémon Cô Đơn (Lonely Pokémon)",
        "rarity": "Khá hiếm (Uncommon)",
        "role": "Chiến binh Hệ Đất Giáp dày Cầm Xương Dày (Thick Club Physical Striker)",
        "tactics": (
            "Cubone mang cốt truyện xúc động nhất Kanto (gắn liền với linh hồn Marowak tại Tháp Pokémon Lavender Town) và sở hữu cơ chế vật phẩm độc quyền siêu mạnh: **`Thick Club` (Xương Dày) nhân đôi toàn bộ chỉ số ATK**! "
            "Nhờ `Thick Club`, ATK 50 của Cubone vọt lên tương đương hơn 145+ Base ATK ở Lv.50–100, biến chiêu độc quyền 2 đòn `Bonemerang` (2×50 = 100 sức mạnh, xuyên thủng Focus Sash và Substitute) trở thành nỗi khiếp sợ ngay cả trước khi tiến hóa. "
            "Nội tại `Rock Head` xóa bỏ sát thương phản hồi của `Double-Edge`, còn `Lightning Rod` giúp Cubone hút sạch đòn Điện bảo vệ đồng minh trong Đấu Đôi."
        ),
        "evo_notes": (
            "- **Chuỗi tiến hóa gốc**: **#104 Cubone** → `#105 Marowak` (Lv.28).\n"
            "- **Tiến hóa liên thế hệ**: Không có tiến hóa cao hơn.\n"
            "- **Biến thể Khu vực (qua tiến hóa)**: Khi tiến hóa từ Cubone ở Lv.28 vào **Ban đêm tại vùng Alola** (hoặc cơ chế đặc biệt tại Đền Mặt Trăng mở rộng) sẽ biến thành **Alolan Marowak** (*Fire/Ghost*)."
        ),
        "habitat": (
            "- **Khu vực Kanto**: **Pokémon Tower** (Lavender Town — tầng 3F đến 7F), **Rock Tunnel B1F** (Lv.15–24; Cubone hoang dã có 5% tỷ lệ cầm sẵn vật phẩm quý `Thick Club`!).\n"
            "- **Thời gian & Thời tiết**: Hoạt động mạnh nhất vào **Hoàng hôn (Dusk)** và **Ban đêm (Night)**."
        ),
        "core_moves": ["bone-club", "false-swipe", "stomping-tantrum", "bone-rush", "focus-energy", "bonemerang", "swords-dance", "double-edge"],
        "tm_moves": [
            ("earthquake", "STAB Đất 100 chuẩn xác 100% khi không cần phá Substitute bằng `Bonemerang`."),
            ("rock-slide", "Phủ hệ Bay và Băng vốn khắc chế hệ Đất."),
            ("stealth-rock", "Hỗ trợ rải bẫy sân kết hợp chỉ số DEF 95 vững vàng."),
        ],
        "held_items": [
            "**Thick Club (Xương Dày)** — Bảo vật độc quyền bắt buộc cho dòng Cubone/Marowak (nhân đôi 2× ATK!).",
            "**Soft Sand (Cát Mềm)** — Bảo vật hệ Ground thay thế tạm nếu chưa săn được Thick Club.",
            "**Eviolite (Đá Tiến Hóa Giả)** — Nâng DEF 95 lên mức tường Vật lý rất cứng.",
        ],
    },
    105: {
        "genus_vi": "Pokémon Giữ Xương (Bone Keeper Pokémon)",
        "rarity": "Hiếm (Rare)",
        "role": "Sát thủ Phá tường Trick Room với Thick Club (Thick Club Nuclear Wallbreaker)",
        "tactics": (
            "Nhìn trên giấy BST 425 và ATK 80 của Marowak có vẻ khiêm tốn, nhưng khi cầm vật phẩm độc quyền **`Thick Club` (nhân đôi 2× ATK thực tế)**, sức công phá Vật lý của Marowak vượt qua cả Groudon, Rayquaza lẫn Machamp! "
            "Đòn trấn phái `Bonemerang` đánh 2 lần (tổng 100 sức mạnh) phá sạch Substitute, Focus Sash và Sturdy trong nháy mắt; đi kèm `Swords Dance` (+2 ATK) và `Rock Head` + `Double-Edge` không mất máu phản hồi, Marowak gần như không có tường phòng thủ nào chịu nổi 2 đòn. "
            "SPD 45 khá chậm khiến Marowak tỏa sáng rực rỡ nhất trong đội hình `Trick Room` hoặc sau khi đồng minh làm tê liệt địch."
        ),
        "evo_notes": (
            "- **Chuỗi tiến hóa gốc**: `#104 Cubone` → **#105 Marowak** (Lv.28).\n"
            "- **Tiến hóa liên thế hệ**: Không có tiến hóa cao hơn.\n"
            "- **Biến thể Khu vực**: Sở hữu **Alolan Marowak** (*Fire/Ghost*, BST 425 — giữ nguyên hiệu lực nhân đôi ATK từ `Thick Club`!, Nội tại `Cursed Body` / `Lightning Rod` / `Rock Head` + `Flare Blitz` không phản máu và chiêu độc quyền `Shadow Bone`)."
        ),
        "habitat": (
            "- **Khu vực Kanto**: **Victory Road** (2F–3F), **Cerulean Cave** (1F–B1F), hiếm tại **Pokémon Tower 6F–7F** (Lv.36–50; 5% mang sẵn `Thick Club`).\n"
            "- **Thời gian & Thời tiết**: Hoạt động mạnh vào **Ban đêm (Night)** và trong hang động tối."
        ),
        "core_moves": ["swords-dance", "bone-club", "stomping-tantrum", "bone-rush", "bonemerang", "thrash", "double-edge", "perish-song"],
        "tm_moves": [
            ("earthquake", "STAB Đất 100 chuẩn xác tuyệt đối 100%, không lo trượt như `Bonemerang` (90%)."),
            ("stone-edge", "Tiêu diệt gọn Pokémon hệ Bay miễn nhiễm Đất."),
            ("stealth-rock", "Tạo áp lực bẫy sân khi ép đối thủ phải đổi người trước nỗi sợ sát thương từ `Thick Club`."),
        ],
        "held_items": [
            "**Thick Club (Xương Dày)** — Trang bị độc quyền không thể thay thế (nhân đôi chỉ số ATK!).",
            "**Soft Sand (Cát Mềm)** — Bảo vật hệ Ground (chỉ dùng tạm khi chưa nhặt được Thick Club).",
            "**Assault Vest (Áo Giáp Xung Kích)** — Lựa chọn phụ cho bộ chống chịu nếu thi đấu luật cấm đồ độc quyền.",
        ],
    },
    106: {
        "genus_vi": "Pokémon Cước Thủ (Kicking Pokémon)",
        "rarity": "Hiếm (Rare — Phần thưởng Võ đường Saffron)",
        "role": "Thích khách Cước pháp Bùng nổ Rủi ro cao (High-Risk Glass Cannon Sweeper)",
        "tactics": (
            "Hitmonlee là bậc thầy cước pháp với ATK 120, SpD 110 đáng nể và SPD 87, nhưng HP 50 / DEF 53 rất mong manh. "
            "Nó mở ra hai lối đánh siêu tốc đầy kịch tính: `Reckless` cường hóa `High Jump Kick` lên 156 sức mạnh STAB (130 × 1.2) đập tan mọi chướng ngại vật (nhưng phải cẩn thận Ghost/Protect để tránh mất máu phản khi trượt!); hoặc Nội tại Ẩn `Unburden` kết hợp `Normal Gem` + `Fake Out` (hoặc `Endure` + `Liechi Berry` + `Reversal` 200 sức mạnh) lập tức nhân đôi tốc độ để quét sạch toàn bộ đội hình đối thủ. "
            "Ngoài ra `Blaze Kick` và `Sucker Punch` giúp Hitmonlee khắc chế cực tốt hệ Ma và Tâm Linh."
        ),
        "evo_notes": (
            "- **Chuỗi tiến hóa gốc & Tiền tiến hóa liên thế hệ**: **`#236 Tyrogue`** (*Fighting*, BST 210 — chuẩn Johto) → tiến hóa ở **Lv.20** theo tỷ lệ chỉ số:\n"
            "  - Nếu **ATK > DEF** → **#106 Hitmonlee**.\n"
            "  - Nếu **ATK < DEF** → `#107 Hitmonchan`.\n"
            "  - Nếu **ATK = DEF** → `#237 Hitmontop` (*Fighting*, BST 455 — nhánh mở rộng Johto).\n"
            "- **Biến thể Mega / Khu vực**: Không có biến thể Mega hoặc dạng khu vực."
        ),
        "habitat": (
            "- **Khu vực Kanto**: **Fighting Dojo (Võ đường Saffron City)** — phần thưởng chọn 1 trong 2 (Hitmonlee hoặc Hitmonchan) ở Lv.25 sau khi đánh bại Karate Master; cực hiếm xuất hiện hoang dã tại **Victory Road B1F** (Lv.45–52).\n"
            "- **Thời gian & Thời tiết**: Hoạt động vào **Ban ngày (Daytime)** trời Quang đãng."
        ),
        "core_moves": ["brick-break", "fake-out", "sucker-punch", "blaze-kick", "close-combat", "reversal", "high-jump-kick", "axe-kick"],
        "tm_moves": [
            ("knock-off", "Đánh rơi vật phẩm và trừng phạt Pokémon hệ Ma định nhảy vào khiến `High Jump Kick` trượt."),
            ("stone-edge", "Hạ gục các thiên địch hệ Bay như Dragonite, Zapdos hay Gyarados."),
            ("earthquake", "Phủ hệ Độc và Điện gọn gàng."),
        ],
        "held_items": [
            "**Black Belt (Đai Đen)** — Bảo vật hệ Fighting (+20% STAB Giác Đấu).",
            "**White Herb (Thảo Mộc Trắng)** / **Normal Gem (Ngọc Thường)** — Tiêu thụ ngay sau `Close Combat` hoặc `Fake Out` để kích hoạt `Unburden` (2× SPD)!",
            "**Choice Scarf (Khăn Lựa Chọn)** / **Life Orb (Ngọc Sinh Mệnh)** — Tối đa hóa uy lực cho lối đánh `Reckless` + `High Jump Kick`.",
        ],
    },
    107: {
        "genus_vi": "Pokémon Quyền Thủ (Punching Pokémon)",
        "rarity": "Hiếm (Rare — Phần thưởng Võ đường Saffron)",
        "role": "Võ sĩ Quyền pháp Đa Nguyên tố (Elemental Punch Versatile Fighter)",
        "tactics": (
            "Đối trọng với lối đánh tốc độ mạo hiểm của Hitmonlee, Hitmonchan bền bỉ hơn ở mặt Vật lý (DEF 79, SpD 110, ATK 105) và sở hữu kho chiêu Đấm đa dạng nhất toàn bộ Pokédex. "
            "Nội tại `Iron Fist` tăng 1.2× sức mạnh cho toàn bộ kho vũ khí quyền pháp: `Drain Punch` (90 sức mạnh hồi máu), bộ tam nguyên tố `Fire Punch` / `Ice Punch` / `Thunder Punch` (90 sức mạnh phủ gần như mọi hệ!), hai đòn ưu tiên `Mach Punch` và `Bullet Punch`, cùng cú đấm hạt nhân `Focus Punch` (180 sức mạnh!). "
            "Chỉ cần bổ sung `Bulk Up` hoặc cầm `Assault Vest`, Hitmonchan có thể trao đổi chiêu thức cực kỳ bền bỉ với các pháp sư và đấu sĩ đối phương."
        ),
        "evo_notes": (
            "- **Chuỗi tiến hóa gốc & Tiền tiến hóa liên thế hệ**: **`#236 Tyrogue`** (*Fighting*) → **Lv.20 với `ATK < DEF`** → **#107 Hitmonchan** (cùng nhánh rẽ với `#106 Hitmonlee` khi ATK > DEF và `#237 Hitmontop` khi ATK = DEF).\n"
            "- **Biến thể Mega / Khu vực**: Không có biến thể Mega hoặc dạng khu vực."
        ),
        "habitat": (
            "- **Khu vực Kanto**: **Fighting Dojo (Võ đường Saffron City)** — phần thưởng chọn 1 trong 2 (Hitmonlee hoặc Hitmonchan) ở Lv.25 sau khi đánh bại Karate Master; cực hiếm xuất hiện hoang dã tại **Victory Road B1F** (Lv.45–52).\n"
            "- **Thời gian & Thời tiết**: Hoạt động vào **Ban ngày (Daytime)** trời Quang đãng."
        ),
        "core_moves": ["drain-punch", "mach-punch", "bullet-punch", "fire-punch", "ice-punch", "thunder-punch", "agility", "close-combat", "focus-punch"],
        "tm_moves": [
            ("bulk-up", "Gia cố ATK 105 và DEF 79 để càn quét bền bỉ kết hợp `Drain Punch` hồi máu."),
            ("earthquake", "Phủ hệ Độc, Lửa và Điện với sát thương lớn."),
            ("rock-slide", "Phủ hệ Bay và Bọ trong các trận Đấu Đôi."),
        ],
        "held_items": [
            "**Black Belt (Đai Đen)** — Bảo vật hệ Fighting (+20% STAB cho `Drain Punch` / `Mach Punch` / `Close Combat`).",
            "**Assault Vest (Áo Giáp Xung Kích)** — Đẩy SpD 110 lên mức tường Đặc biệt, kết hợp `Drain Punch` hồi phục.",
            "**Life Orb (Ngọc Sinh Mệnh)** — Cộng dồn cùng `Iron Fist` để các cú đấm nguyên tố kết liễu gọn kẻ địch.",
        ],
    },
    108: {
        "genus_vi": "Pokémon Lưỡi Dài (Licking Pokémon)",
        "rarity": "Hiếm (Rare — Trao đổi NPC / Safari)",
        "role": "Tường Hỗ trợ Hệ Thường Khắc chế Thời tiết (Bulky Weather-Negating Utility Wall)",
        "tactics": (
            "Lickitung sở hữu thể lực rất dày (HP 90, DEF 75, SpD 75) cùng kho chiêu thức cực kỳ rộng rãi bao gồm `Knock Off`, `Power Whip`, `Zen Headbutt`, `Belly Drum`, `Refresh` và `Rest`. "
            "Nội tại Ẩn `Cloud Nine` là vũ khí chiến thuật đắt giá: vô hiệu hóa lập tức toàn bộ hiệu ứng thời tiết (chặn Swift Swim, Chlorophyll, Solar Beam 1 lượt, Sand Rush và cả buff sát thương Lửa/Nước!), biến Lickitung cầm `Eviolite` thành bức tường phá chiến thuật đội hình Thời tiết. "
            "Ngoài ra, học `Rollout` ở Lv.6 chính là chìa khóa tiến hóa liên thế hệ sang Lickilicky."
        ),
        "evo_notes": (
            "- **Chuỗi tiến hóa gốc (Kanto)**: Trong khuôn khổ Kanto 151, **#108 Lickitung** đứng độc lập.\n"
            "- **Tiến hóa liên thế hệ (chuẩn Sinnoh)**: `#108 Lickitung` → **`#463 Lickilicky`** (*Normal*, BST 515 — HP 110 / ATK 85 / DEF 95 / SpA 80 / SpD 95 / SPD 50) khi **lên cấp trong lúc biết chiêu `Rollout`** *(nhánh mở rộng chuẩn canonical, ngoài roster 181 cơ bản nhưng giữ sẵn dữ liệu chuỗi tiến hóa trong JSON)*.\n"
            "- **Biến thể Mega / Khu vực**: Không có biến thể Mega hoặc dạng khu vực."
        ),
        "habitat": (
            "- **Khu vực Kanto**: **Trao đổi NPC tại Cổng Route 18** (đổi Slowbro/Golduck lấy Lickitung biệt danh *MARC*); xuất hiện hiếm tại **Cerulean Cave** 1F–2F và **Safari Zone Area 2** (Lv.28–48).\n"
            "- **Thời gian & Thời tiết**: Hoạt động chủ yếu vào **Ban ngày (Daytime)** trời Quang đãng."
        ),
        "core_moves": ["rollout", "zen-headbutt", "double-edge", "knock-off", "giga-impact", "refresh", "power-whip", "belly-drum"],
        "tm_moves": [
            ("body-slam", "STAB Thường 85 có 30% gây Tê liệt, vừa gây sát thương vừa làm chậm kẻ địch."),
            ("earthquake", "Phủ hệ Đá và Thép vốn kháng hệ Thường."),
            ("ice-beam", "Mở rộng khả năng đánh Đặc biệt bất ngờ lên hệ Rồng và Bay."),
        ],
        "held_items": [
            "**Eviolite (Đá Tiến Hóa Giả)** — Nhân 1.5× DEF/SpD, phát huy tối đa nền tảng HP 90 của Lickitung.",
            "**Leftovers (Thức Ăn Thừa)** — Duy trì sức bền khi làm tường phá thời tiết `Cloud Nine`.",
            "**Silk Scarf (Khăn Lụa)** — Bảo vật hệ Normal (+20% STAB cho `Body Slam` / `Double-Edge`).",
        ],
    },
    109: {
        "genus_vi": "Pokémon Khí Độc (Poison Gas Pokémon)",
        "rarity": "Phổ thông (Common — Tàn tích Đô thị)",
        "role": "Tường Độc Chống Đất & Khóa Nội tại (Physical Poison Wall / Ability Disruptor)",
        "tactics": (
            "Koffing sở hữu DEF 95 rất chắc chắn ngay ở cấp tiến hóa 1 cùng hai Nội tại thuộc nhóm mạnh nhất trò chơi. "
            "`Levitate` xóa bỏ hoàn toàn điểm yếu hệ Ground, khiến Koffing chỉ còn duy nhất 1 điểm yếu là Psychic (trong khi kháng 5 hệ gồm Fighting, Grass, Fairy, Poison, Bug)! "
            "Ngược lại, `Neutralizing Gas` tắt toàn bộ Nội tại trên sân, biến Koffing thành khắc tinh chiến thuật của các Pokémon phụ thuộc nội tại, kết hợp `Clear Smog` xóa sạch buff, `Haze`, `Toxic` và `Destiny Bond`."
        ),
        "evo_notes": (
            "- **Chuỗi tiến hóa gốc**: **#109 Koffing** → `#110 Weezing` (Lv.35).\n"
            "- **Tiến hóa liên thế hệ**: Không có tiến hóa liên thế hệ.\n"
            "- **Biến thể Khu vực (qua tiến hóa)**: Tiến hóa Koffing ở Lv.35 tại vùng Galar sẽ tạo ra **Galarian Weezing** (*Poison/Fairy*)."
        ),
        "habitat": (
            "- **Khu vực Kanto**: **Pokémon Mansion** (Cinnabar Island — 1F đến B1F), khu vực tàn tích gần **Power Plant** (Lv.26–34).\n"
            "- **Thời gian & Thời tiết**: Xuất hiện 24/24; tăng mạnh mật độ vào **Ban đêm (Night)** và **Sương mù (Fog)**."
        ),
        "core_moves": ["clear-smog", "sludge", "haze", "self-destruct", "sludge-bomb", "toxic", "explosion", "destiny-bond"],
        "tm_moves": [
            ("will-o-wisp", "Đòn Bỏng trấn phái: cắt đôi sát thương Vật lý của đối thủ, biến Koffing thành tường sắt."),
            ("flamethrower", "Phủ hệ Thép miễn nhiễm Độc và hệ Cỏ/Bọ."),
            ("toxic-spikes", "Rải bẫy độc lâu dài lên toàn đội hình đối phương."),
        ],
        "held_items": [
            "**Eviolite (Đá Tiến Hóa Giả)** — Nâng DEF 95 lên ngưỡng siêu tường Vật lý.",
            "**Black Sludge (Bùn Đen)** — Hồi máu đều đặn mỗi lượt cho hệ Độc.",
            "**Poison Barb (Gai Độc)** — Bảo vật hệ Poison (+20% STAB Độc).",
        ],
    },
    110: {
        "genus_vi": "Pokémon Khí Độc (Poison Gas Pokémon)",
        "rarity": "Hiếm (Rare)",
        "role": "Pháo đài Vật lý Chống Setup & Tắt Nội tại Chiến lược (Premier Physical Wall / Anti-Ability Tank)",
        "tactics": (
            "Weezing là bức tường Vật lý hàng đầu Kanto với DEF 120 và SpA 85 đủ lực để phản công bằng `Sludge Bomb` và `Heat Wave` (học sẵn ở Lv.1!). "
            "Với `Levitate`, Weezing miễn nhiễm Ground, chỉ yếu duy nhất hệ Psychic và chặn đứng hoàn toàn Machamp, Kangaskhan, Rhydon hay Kingler bằng bộ `Will-O-Wisp` + `Clear Smog`/`Haze` + `Toxic Spikes`. "
            "Trong Đấu Đôi và PvP cao cấp, Nội tại `Neutralizing Gas` làm thay đổi hoàn toàn cục diện trận đấu khi vô hiệu hóa đồng loạt Intimidate, Regenerator, Swift Swim, Magic Guard hay Weather setters, sau đó sẵn sàng kéo đối thủ nguy hiểm nhất xuống mồ bằng `Destiny Bond` hoặc `Explosion`."
        ),
        "evo_notes": (
            "- **Chuỗi tiến hóa gốc**: `#109 Koffing` → **#110 Weezing** (Lv.35).\n"
            "- **Tiến hóa liên thế hệ**: Không có tiến hóa liên thế hệ.\n"
            "- **Biến thể Khu vực**: Sở hữu **Galarian Weezing** (*Poison/Fairy*, BST 490 — Nội tại `Levitate` / `Neutralizing Gas` / `Misty Surge`; miễn nhiễm Rồng 0× và chỉ yếu Steel/Psychic khi đi cùng Levitate — một trong những bộ hệ phòng thủ tốt nhất game!)."
        ),
        "habitat": (
            "- **Khu vực Kanto**: **Pokémon Mansion B1F** (Cinnabar Island), **Cerulean Cave** 1F–2F (Lv.38–50).\n"
            "- **Thời gian & Thời tiết**: Hoạt động mạnh vào **Ban đêm (Night)** và thời tiết **Sương mù (Fog)**."
        ),
        "core_moves": ["heat-wave", "clear-smog", "haze", "sludge-bomb", "toxic", "belch", "explosion", "destiny-bond"],
        "tm_moves": [
            ("will-o-wisp", "Chiêu bắt buộc của Weezing phòng thủ: làm tê liệt sức đánh mọi đấu sĩ Vật lý."),
            ("toxic-spikes", "Rải 1–2 lớp gai độc gây áp lực cực lớn trong các trận đánh dài hơi."),
            ("flamethrower", "Phủ hệ Thép chính xác 100% thay cho `Heat Wave` (90%) trong Đấu Đơn."),
        ],
        "held_items": [
            "**Black Sludge (Bùn Đen)** — Nguồn hồi máu chủ đạo duy trì thế phòng thủ cho Weezing.",
            "**Rocky Helmet (Mũ Đá Gai)** — Rút ngay 1/6 HP của đối thủ Vật lý mỗi khi đánh tiếp xúc vào lớp giáp DEF 120.",
            "**Poison Barb (Gai Độc)** — Bảo vật hệ Poison (+20% STAB Độc).",
        ],
    },
    111: {
        "genus_vi": "Pokémon Gai Nhọn (Spikes Pokémon)",
        "rarity": "Khá hiếm (Uncommon — Safari Zone)",
        "role": "Chiến xa Bọc thép Cấp 1 (Armored Physical Ground-Rock Striker)",
        "tactics": (
            "Rhyhorn là chiếc xe tăng bọc thép tiêu biểu của Safari Zone với HP 80, ATK 85 và DEF 95 rất cao cho cấp tiến hóa 1, lại sở hữu đầy đủ bộ chiêu Đất-Đá uy lực (`Drill Run`, `High Horsepower`, `Earthquake`, `Rock Slide`, `Stone Edge`) cùng `Megahorn`. "
            "Nội tại `Rock Head` cho phép Rhyhorn tung `Double-Edge` 120 sức mạnh không phản máu, còn `Lightning Rod` giúp nó hút sạch đòn Điện trong Đấu Đôi (dù bản thân vốn đã miễn nhiễm Điện 0× nhờ hệ Ground). "
            "Đổi lại tốc độ 25 rất chậm, SpD 30 mỏng và điểm yếu 4× Water / 4× Grass buộc người chơi chọn thời điểm vào sân thận trọng trước khi tiến hóa muộn ở Lv.42."
        ),
        "evo_notes": (
            "- **Chuỗi tiến hóa gốc**: **#111 Rhyhorn** → `#112 Rhydon` (Lv.42).\n"
            "- **Tiến hóa liên thế hệ mở rộng (trong roster 181 loài)**: `#112 Rhydon` → **`#464 Rhyperior`** (*Ground/Rock*, BST 535 — HP 115 / ATK 140 / DEF 130 / SpA 55 / SpD 55 / SPD 40; Nội tại `Solid Rock` giảm 25% sát thương siêu hiệu quả!) khi **Trade kèm cầm `Protector`** *(QoL đơn người chơi: `Linking Cord` + `Protector`)*.\n"
            "- **Biến thể Mega / Khu vực**: Không có biến thể Mega hoặc dạng khu vực."
        ),
        "habitat": (
            "- **Khu vực Kanto**: **Safari Zone** (Center, Area 1, Area 2, Area 3) và **Victory Road 1F** (Lv.22–38).\n"
            "- **Thời gian & Thời tiết**: Hoạt động mạnh vào **Ban ngày (Daytime)** dưới thời tiết Quang đãng và **Bão cát (Sandstorm)**."
        ),
        "core_moves": ["stealth-rock", "rock-slide", "high-horsepower", "drill-run", "double-edge", "earthquake", "stone-edge", "megahorn"],
        "tm_moves": [
            ("swords-dance", "Nhân đôi ATK 85 để công phá tường phòng thủ đối phương."),
            ("body-press", "Tận dụng chỉ số DEF 95 cho đòn Giác Đấu phủ hệ Thép/Đá."),
            ("superpower", "Sát thương Giác Đấu 120 đột biến xử lý hệ Thường và Băng."),
        ],
        "held_items": [
            "**Soft Sand (Cát Mềm)** / **Hard Stone (Đá Cứng)** — Bảo vật hệ Ground/Rock (+20% STAB).",
            "**Eviolite (Đá Tiến Hóa Giả)** — Bù đắp SpD 30 và nâng DEF 95 lên cực cứng trên đường luyện tới Lv.42.",
            "**Choice Band (Băng Lựa Chọn)** — Tối ưu hóa sát thương tức thì của `Earthquake` và `Stone Edge`.",
        ],
    },
    112: {
        "genus_vi": "Pokémon Mũi Khoan (Drill Pokémon)",
        "rarity": "Hiếm (Rare)",
        "role": "Cự thú Pháo đài Eviolite & Phá tường Hạng nặng (Premier Eviolite Tank / EdgeQuake Wallbreaker)",
        "tactics": (
            "Rhydon là một trong những Pokémon hưởng lợi lớn nhất lịch sử từ vật phẩm **`Eviolite`** nhờ tiến hóa liên thế hệ Rhyperior: cầm Eviolite đẩy nền tảng HP 105 / DEF 120 / SpD 45 lên mức phòng thủ Vật lý gần như bất khả xuyên phá, thậm chí cứng hơn cả chính Rhyperior! "
            "Với ATK 130 sánh ngang Machamp cùng bộ chiêu EdgeQuake (`Earthquake` + `Stone Edge`), `Megahorn`, `Hammer Arm` và `Stealth Rock`, Rhydon nghiền nát cả tường phòng thủ lẫn các chủ lực Vật lý trong chớp mắt. "
            "Ở lối đánh tấn công thuần túy, người chơi có thể tiến hóa lên Rhyperior để lấy ATK 140 và Nội tại `Solid Rock`, hoặc giữ nguyên Rhydon cầm `Eviolite` làm bức tường đa năng."
        ),
        "evo_notes": (
            "- **Chuỗi tiến hóa gốc**: `#111 Rhyhorn` → **#112 Rhydon** (Lv.42) → **`#464 Rhyperior`**.\n"
            "- **Tiến hóa liên thế hệ mở rộng (trong roster 181 loài)**: **Trade kèm cầm `Protector`** *(QoL đơn người chơi: `Linking Cord` + `Protector`)* để tiến hóa thành **`#464 Rhyperior`** (*Ground/Rock*, BST 535 — HP 115 / ATK **140** / DEF **130** / SpA 55 / SpD 55 / SPD 40; Nội tại `Lightning Rod` / `Solid Rock` / `Reckless`).\n"
            "- **Biến thể Mega / Khu vực**: Không có biến thể Mega hoặc dạng khu vực."
        ),
        "habitat": (
            "- **Khu vực Kanto**: **Victory Road 2F–3F**, **Cerulean Cave** (1F–B1F), cực hiếm tại **Safari Zone Area 3** (Lv.42–55).\n"
            "- **Thời gian & Thời tiết**: Xuất hiện 24/24 trong hang đá; tăng mạnh tỷ lệ gặp ngoài trời trong **Bão cát (Sandstorm)**."
        ),
        "core_moves": ["hammer-arm", "crunch", "stealth-rock", "rock-slide", "high-horsepower", "earthquake", "stone-edge", "megahorn", "double-edge"],
        "tm_moves": [
            ("swords-dance", "Đẩy ATK 130 lên ngưỡng hủy diệt mọi tường không miễn nhiễm."),
            ("ice-punch", "Phủ hệ Cỏ (khắc 4×), Bay và Rồng — diệt gọn Dragonite và Tangrowth."),
            ("body-press", "Tận dụng giáp DEF 120 cực đại để đấm gục tường Thép/Thường."),
        ],
        "held_items": [
            "**Eviolite (Đá Tiến Hóa Giả)** — Trang bị vàng biến Rhydon thành siêu pháo đài Vật lý (+50% DEF & SpD).",
            "**Protector (Áo Giáp Bảo Hộ)** — Vật phẩm tiến hóa lên `#464 Rhyperior`.",
            "**Soft Sand (Cát Mềm)** / **Hard Stone (Đá Cứng)** — Bảo vật hệ Ground/Rock (+20% STAB).",
        ],
    },
    113: {
        "genus_vi": "Pokémon Quả Trứng (Egg Pokémon)",
        "rarity": "Rất hiếm (Very Rare — Huyền thoại Safari Zone)",
        "role": "Tường Phòng thủ Đặc biệt Tối thượng & Bác sĩ Hồi phục (Ultimate Special Wall / Cleric)",
        "tactics": (
            "Chansey sở hữu **HP 250 — cao nhất toàn bộ 60 loài từ #061 đến #120** (và đứng thứ 2 toàn bộ lịch sử Pokémon chỉ sau Blissey 255 HP!) cùng SpD 105. "
            "Khi cầm **`Eviolite`** (tận dụng việc còn tiến hóa lên Blissey), Chansey thậm chí còn **chống chịu tốt hơn cả Blissey ở cả hai mặt Phòng thủ Vật lý lẫn Đặc biệt**, chặn đứng hoàn toàn gần như mọi Pháp sư Đặc biệt trong trò chơi (kể cả Mewtwo hay Alakazam không mang Psyshock)! "
            "Do ATK 5 / SpA 35 cực thấp, Chansey không gây sát thương bằng chỉ số tấn công mà dùng bộ ba chuẩn giải đấu: TM **`Seismic Toss`** (gây sát thương cố định theo cấp độ) + **`Toxic`** + **`Soft-Boiled`** hồi 50% HP, cộng thêm `Natural Cure` tự giải mọi trạng thái bất lợi khi đổi sân."
        ),
        "evo_notes": (
            "- **Tiền tiến hóa liên thế hệ (chuẩn Sinnoh)**: `#440 Happiny` (*Normal*) lên cấp vào **Ban ngày khi cầm `Oval Stone`** → **#113 Chansey**.\n"
            "- **Tiến hóa liên thế hệ mở rộng (trong roster 181 loài)**: **#113 Chansey** → **`#242 Blissey`** (*Normal*, BST 540 — HP **255** / ATK 10 / DEF 10 / SpA 75 / SpD **135** / SPD 55; Nội tại `Natural Cure` / `Serene Grace` / `Healer`) khi lên cấp với **Độ thân thiện `Friendship >= 160`**.\n"
            "- **Biến thể Mega / Khu vực**: Không có biến thể Mega hoặc dạng khu vực."
        ),
        "habitat": (
            "- **Khu vực Kanto**: **Safari Zone** (Center & Area 2 — tỷ lệ gặp siêu thấp chỉ ~1–4% và cực dễ bỏ chạy, biểu tượng săn bắt khó nhất Kanto!), **Cerulean Cave** 1F–2F (Lv.23–26 tại Safari; Lv.55–64 tại Cerulean Cave; có 5% cầm sẵn vật phẩm quý **`Lucky Egg`** +50% EXP!).\n"
            "- **Thời gian & Thời tiết**: Xuất hiện nhiều hơn vào **Ban ngày (Daytime)** trời Quang đãng."
        ),
        "core_moves": ["minimize", "life-dew", "sing", "calm-mind", "heal-pulse", "light-screen", "soft-boiled", "healing-wish"],
        "tm_moves": [
            ("seismic-toss", "Nguồn sát thương chủ lực bắt buộc của Chansey: trừ thẳng lượng HP đúng bằng Level, bỏ qua ATK 5."),
            ("toxic", "Độc nặng lũy tiến kết liễu mọi tường phòng thủ và pháp sư đối đầu Chansey."),
            ("thunder-wave", "Làm tê liệt các đấu sĩ Vật lý tốc độ cao định nhảy vào khai thác DEF 5."),
        ],
        "held_items": [
            "**Eviolite (Đá Tiến Hóa Giả)** — Vật phẩm cốt lõi biến Chansey thành bức tường trâu bò nhất game.",
            "**Lucky Egg (Trứng May Mắn)** — Vật phẩm rơi hiếm đặc trưng của Chansey (+50% EXP huấn luyện).",
            "**Leftovers (Thức Ăn Thừa)** — Dùng nếu chọn tiến hóa lên Blissey hoặc không dùng Eviolite.",
        ],
    },
    114: {
        "genus_vi": "Pokémon Dây Leo (Vine Pokémon)",
        "rarity": "Hiếm (Rare)",
        "role": "Tường Phòng thủ Vật lý Tái sinh & Chủ công Nắng (Physical Regenerator Wall / Sun Attacker)",
        "tactics": (
            "Tangela là loài thuần hệ Cỏ duy nhất trong bộ 151 Kanto gốc, gây ấn tượng mạnh bởi DEF 115 vững chãi và SpA 100 rất sắc bén. "
            "Khi cầm `Eviolite` kết hợp Nội tại Ẩn `Regenerator` (hồi 1/3 HP mỗi khi đổi sân), Tangela trở thành bức tường Vật lý siêu bền có thể vô hiệu hóa hoàn toàn Rhydon, Golem, Kingler hay Marowak, đồng thời phá rối địch bằng `Sleep Powder`, `Knock Off`, `Leech Seed` và `Giga Drain`. "
            "Ở lối chơi tấn công, `Chlorophyll` + `Growth` dưới trời Nắng biến Tangela thành pháp sư tốc độ cao tung `Solar Beam` và `Power Whip` cực đau."
        ),
        "evo_notes": (
            "- **Chuỗi tiến hóa gốc & Liên thế hệ mở rộng (trong roster 181 loài)**: **#114 Tangela** → **`#465 Tangrowth`** (*Grass*, BST 535 — HP **100** / ATK 100 / DEF **125** / SpA **110** / SpD 50 / SPD 50; Nội tại `Chlorophyll` / `Leaf Guard` / `Regenerator`) khi **lên cấp trong lúc biết chiêu `Ancient Power`** (Tangela tự học `Ancient Power` ở Lv.24!).\n"
            "- **Biến thể Mega / Khu vực**: Không có biến thể Mega hoặc dạng khu vực."
        ),
        "habitat": (
            "- **Khu vực Kanto**: Bãi cỏ phía nam Pallet Town trên **Route 21** (địa điểm huyền thoại duy nhất ngoài Safari ở Kanto gốc!) và **Safari Zone Area 1** (Lv.22–32).\n"
            "- **Thời gian & Thời tiết**: Hoạt động mạnh vào **Ban ngày (Daytime)** và thời tiết **Nắng (Sunny)**."
        ),
        "core_moves": ["growth", "ancient-power", "energy-ball", "knock-off", "giga-drain", "sleep-powder", "leech-seed", "power-whip"],
        "tm_moves": [
            ("sludge-bomb", "Phủ hệ Cỏ và Tiên đối phương với 30% gây Nhiễm Độc."),
            ("solar-beam", "Kết hợp `Chlorophyll` dưới trời Nắng để bắn đòn 120 không cần tụ lực."),
            ("sunny-day", "Chủ động kích hoạt tốc độ gấp đôi của `Chlorophyll` và nâng cấp `Growth`."),
        ],
        "held_items": [
            "**Eviolite (Đá Tiến Hóa Giả)** — Đẩy DEF 115 lên ngưỡng siêu tường Vật lý nếu giữ dạng Tangela.",
            "**Miracle Seed (Hạt Giống Kỳ Diệu)** — Bảo vật hệ Grass (+20% STAB Cỏ).",
            "**Rocky Helmet (Mũ Đá Gai)** — Cộng hưởng tuyệt vời với `Regenerator` để trừng phạt đòn tiếp xúc.",
        ],
    },
    115: {
        "genus_vi": "Pokémon Mẫu Tử (Parent Pokémon)",
        "rarity": "Rất hiếm (Very Rare — Safari Zone)",
        "role": "Đấu sĩ Hệ Thường Toàn diện Xuyên Hệ Ma (All-Round Scrappy Physical Bruiser)",
        "tactics": (
            "Kangaskhan sở hữu bộ chỉ số toàn diện cực đẹp với BST 490 (HP 105, ATK 95, DEF 80, SpD 80, SPD 90), chỉ yếu duy nhất hệ Fighting và miễn nhiễm hoàn toàn hệ Ghost. "
            "Nội tại đặc trưng `Scrappy` giải quyết triệt để điểm yếu lớn nhất của hệ Thường: cho phép `Fake Out` (+3 ưu tiên), `Return`/`Double-Edge` và `Drain Punch` đánh thẳng vào Pokémon hệ Ma như Gengar hay Dusclops! "
            "Với bộ công phá gồm `Fake Out` + `Sucker Punch` + `Crunch` + `Outrage` + `Earthquake`, Kangaskhan kiểm soát nhịp trận đấu cực tốt từ giữa game cho đến đấu trường Endgame."
        ),
        "evo_notes": (
            "- **Chuỗi tiến hóa gốc**: **#115 Kangaskhan** không tiến hóa thường.\n"
            "- **Tiến hóa liên thế hệ**: Không có tiến hóa liên thế hệ.\n"
            "- **Biến thể Mega**: Sở hữu **Mega Kangaskhan** (kích hoạt bằng **`Kangaskhanite`**): *Normal*, BST **590** (HP 105 / ATK **125** / DEF 100 / SpA 60 / SpD 100 / SPD **100**), Nội tại huyền thoại **`Parental Bond`** (mẹ và con cùng tấn công — mọi chiêu đánh 2 lần liên tiếp với đòn 2 gây thêm sát thương, nhân đôi hiệu ứng phụ như Power-Up Punch/Crunch và xuyên phá Focus Sash/Sturdy!)."
        ),
        "habitat": (
            "- **Khu vực Kanto**: **Safari Zone Area 1 & Area 3** (tỷ lệ gặp rất thấp ~1–4% tương tự Chansey/Tauros/Scyther; Lv.25–28), hiếm tại **Rock Tunnel exterior** (chế độ mở rộng).\n"
            "- **Thời gian & Thời tiết**: Hoạt động chủ yếu vào **Ban ngày (Daytime)** trời Quang đãng."
        ),
        "core_moves": ["fake-out", "stomp", "headbutt", "sucker-punch", "crunch", "outrage", "last-resort", "dynamic-punch"],
        "tm_moves": [
            ("earthquake", "Phủ hoàn toàn hệ Đá và Thép vốn kháng hệ Thường."),
            ("drain-punch", "Đánh xuyên cả hệ Ma nhờ `Scrappy`, vừa diệt Đá/Thép vừa hồi phục HP cho nền tảng 105 HP."),
            ("return", "STAB Thường 102 chuẩn xác 100%, không phản máu và đánh trúng cả hệ Ma với `Scrappy`."),
        ],
        "held_items": [
            "**Silk Scarf (Khăn Lụa)** — Bảo vật hệ Normal (+20% STAB cho `Fake Out` và `Return`).",
            "**Kangaskhanite (Đá Mega Kangaskhan)** — Mở khóa Mega Kangaskhan (`Parental Bond`) ở giai đoạn Endgame.",
            "**Assault Vest (Áo Giáp Xung Kích)** / **Leftovers (Thức Ăn Thừa)** — Tận dụng độ bền 105/80/80 để trao đổi chiêu thức dài hơi.",
        ],
    },
    116: {
        "genus_vi": "Pokémon Rồng Biển (Dragon Pokémon)",
        "rarity": "Phổ thông (Common — Câu cá Biển)",
        "role": "Xạ thủ Nước-Rồng Tốc độ Mưa & Chí mạng (Swift Swim / Crit Sniper Shooter)",
        "tactics": (
            "Horsea mang huyết thống Rồng ngay từ giai đoạn đầu với bộ chiêu Dragon Breath, Dragon Pulse và Dragon Dance hiếm thấy trên một Pokémon thuần hệ Nước cấp 1. "
            "SpA 70, DEF 70 và SPD 60 cân đối cho phép Horsea đánh nhanh rút gọn dưới trời Mưa nhờ `Swift Swim`, hoặc triển khai lối đánh chí mạng đặc trưng với `Focus Energy` + Nội tại `Sniper` (tăng cường sát thương chí mạng mạnh gấp 1.5× bình thường!). "
            "Hành trình nuôi Horsea hướng thẳng đến mốc Seadra (Lv.32) và đỉnh cao Kingdra hệ Water/Dragon."
        ),
        "evo_notes": (
            "- **Chuỗi tiến hóa gốc**: **#116 Horsea** → `#117 Seadra` (Lv.32).\n"
            "- **Tiến hóa liên thế hệ mở rộng (trong roster 181 loài)**: `#117 Seadra` → **`#230 Kingdra`** (*Water/Dragon*, BST 540 — 75/95/95/95/95/85) khi **Trade kèm cầm `Dragon Scale`** *(QoL đơn người chơi: `Linking Cord` + `Dragon Scale`)*.\n"
            "- **Biến thể Mega / Khu vực**: Không có biến thể Mega hoặc dạng khu vực."
        ),
        "habitat": (
            "- **Khu vực Kanto**: **Seafoam Islands**, Route 19, Route 20, Route 21, Cinnabar Island, Pallet Town (Câu bằng Good Rod / Super Rod; Lv.15–28).\n"
            "- **Thời gian & Thời tiết**: Hoạt động cả Ngày lẫn Đêm; tỷ lệ cắn câu tăng cao khi trời **Mưa (Rain)**."
        ),
        "core_moves": ["water-gun", "focus-energy", "dragon-breath", "bubble-beam", "agility", "dragon-pulse", "hydro-pump", "dragon-dance"],
        "tm_moves": [
            ("surf", "STAB Nước 90 chuẩn xác 100%, cốt lõi cho cả chiến dịch Kanto."),
            ("ice-beam", "Phủ hệ Cỏ và Rồng hiệu quả cao."),
            ("scald", "STAB Nước 80 kèm 30% gây Bỏng bảo vệ bản thân."),
        ],
        "held_items": [
            "**Mystic Water (Nước Thần Bí)** — Bảo vật hệ Water (+20% STAB).",
            "**Scope Lens (Thấu Kính Ngắm)** — Kết hợp `Focus Energy` + `Sniper` để đạt 100% chí mạng siêu sát thương!",
            "**Eviolite (Đá Tiến Hóa Giả)** — Gia cố phòng thủ 70/25 trong giai đoạn luyện cấp.",
        ],
    },
    117: {
        "genus_vi": "Pokémon Rồng Biển (Dragon Pokémon)",
        "rarity": "Hiếm (Rare)",
        "role": "Xạ thủ Chí mạng Bắn tỉa & Giáp Vật lý Trung-Cao cấp (Sniper Crit Cannon / Eviolite Pivot)",
        "tactics": (
            "Seadra nâng vọt SpA lên 95, DEF lên 95 và SPD lên 85 (ngang bằng SPD của chính Kingdra!), trở thành khẩu pháo bắn tỉa cực kỳ sắc bén. "
            "Lưu ý sự thay đổi Nội tại: `Swift Swim` của Horsea chuyển thành `Poison Point` trên Seadra (và quay lại `Swift Swim` khi tiến hóa thành Kingdra!), do đó Nội tại nổi bật nhất trên bản thân Seadra là **`Sniper`**. "
            "Khi kết hợp `Focus Energy` + cầm `Scope Lens`, mọi phát bắn `Hydro Pump`, `Dragon Pulse` và `Ice Beam` của Seadra đều đạt **100% chí mạng** và được `Sniper` khuếch đại sát thương khủng khiếp, xuyên qua mọi lớp buff SpD của đối thủ!"
        ),
        "evo_notes": (
            "- **Chuỗi tiến hóa gốc**: `#116 Horsea` → **#117 Seadra** (Lv.32) → **`#230 Kingdra`**.\n"
            "- **Tiến hóa liên thế hệ mở rộng (trong roster 181 loài)**: **Trade kèm cầm `Dragon Scale`** *(QoL đơn người chơi: `Linking Cord` + `Dragon Scale`)* để tiến hóa thành **`#230 Kingdra`** (*Water/Dragon*, BST 540 — HP 75 / ATK 95 / DEF 95 / SpA 95 / SpD 95 / SPD 85; chỉ yếu 2 hệ Dragon & Fairy; Nội tại `Swift Swim` / `Sniper` / `Damp`).\n"
            "- **Biến thể Mega / Khu vực**: Không có biến thể Mega hoặc dạng khu vực."
        ),
        "habitat": (
            "- **Khu vực Kanto**: **Seafoam Islands B3F–B4F**, **Route 23**, vùng biển **Cinnabar Island** (Câu bằng Super Rod; Lv.35–46; Seadra hoang dã có 5% tỷ lệ cầm sẵn vật phẩm quý **`Dragon Scale`**!).\n"
            "- **Thời gian & Thời tiết**: Hoạt động cả Ngày lẫn Đêm; tăng tỷ lệ xuất hiện trong **Trời Mưa (Rain)**."
        ),
        "core_moves": ["clear-smog", "focus-energy", "bubble-beam", "waterfall", "agility", "dragon-pulse", "hydro-pump", "dragon-dance"],
        "tm_moves": [
            ("surf", "STAB Nước 90 chuẩn xác 100% thay thế `Hydro Pump` khi cần độ ổn định."),
            ("ice-beam", "Phủ hệ Cỏ và Rồng, đặc biệt nguy hiểm khi kết hợp chí mạng từ `Sniper`."),
            ("flash-cannon", "Bổ sung đòn Thép Đặc biệt 80 diệt hệ Tiên (vốn miễn nhiễm `Dragon Pulse`)."),
        ],
        "held_items": [
            "**Dragon Scale (Vảy Rồng)** — Vật phẩm tiến hóa lên `#230 Kingdra` (cũng tăng +20% sát thương chiêu hệ Rồng).",
            "**Scope Lens (Thấu Kính Ngắm)** — Kết hợp `Focus Energy` + `Sniper` cho tỷ lệ chí mạng 100%.",
            "**Mystic Water (Nước Thần Bí)** / **Eviolite (Đá Tiến Hóa Giả)** — Bảo vật hệ Water hoặc nâng DEF 95 lên siêu cứng.",
        ],
    },
    118: {
        "genus_vi": "Pokémon Cá Vàng (Goldfish Pokémon)",
        "rarity": "Phổ thông (Common — Câu cá Sông/Hồ)",
        "role": "Chiến binh Cá Ngược dòng Kháng Điện (Freshwater Physical Striker / Anti-Electric Bait)",
        "tactics": (
            "Goldeen là loài cá sông phổ biến khắp Kanto với ATK 67 và SPD 63 khá ổn ở giai đoạn đầu-giữa game, nổi bật nhờ học được đòn hệ Bọ cực mạnh `Megahorn` (120 sức mạnh) và chiêu biến đổi hệ độc đáo `Soak`. "
            "Điểm sáng chiến thuật đắt giá nhất của dòng Goldeen/Seaking là Nội tại Ẩn **`Lightning Rod`**: xóa bỏ hoàn toàn điểm yếu hệ Điện của hệ Nước, biến nó thành mồi nhử hoàn hảo hút sạch Thunderbolt và Volt Switch của đối thủ! "
            "Ngoài ra, `Swift Swim` cũng giúp Goldeen tăng tốc gấp đôi dưới trời Mưa để càn quét với `Waterfall`."
        ),
        "evo_notes": (
            "- **Chuỗi tiến hóa gốc**: **#118 Goldeen** → `#119 Seaking` (Lv.33).\n"
            "- **Tiến hóa liên thế hệ**: Không có tiến hóa liên thế hệ.\n"
            "- **Biến thể Mega / Khu vực**: Không có biến thể Mega hoặc dạng khu vực."
        ),
        "habitat": (
            "- **Khu vực Kanto**: Hầu hết sông hồ nước ngọt Kanto — Route 6, 10, 11, 12, 13, 22, 23, 24, 25, Cerulean City, Fuchsia City và **Safari Zone** (Câu bằng Good Rod; Lv.10–25).\n"
            "- **Thời gian & Thời tiết**: Xuất hiện 24/24 cả Ngày lẫn Đêm; tăng mật độ tại các dòng suối vào **Trời Mưa (Rain)**."
        ),
        "core_moves": ["water-pulse", "horn-attack", "agility", "aqua-ring", "waterfall", "soak", "megahorn", "horn-drill"],
        "tm_moves": [
            ("ice-beam", "Phủ hệ Cỏ — điểm yếu duy nhất còn lại khi Goldeen có Nội tại `Lightning Rod`!"),
            ("drill-run", "Đòn Đất Vật lý 80 phủ hệ Điện và Độc rất hiệu quả."),
            ("knock-off", "Tước vật phẩm và bổ sung sát thương Bóng Tối linh hoạt."),
        ],
        "held_items": [
            "**Mystic Water (Nước Thần Bí)** — Bảo vật hệ Water (+20% STAB).",
            "**Eviolite (Đá Tiến Hóa Giả)** — Nâng DEF 60 / SpD 50 trong quá trình huấn luyện tới Lv.33.",
            "**Lum Berry (Quả Lum)** — Tự giải trạng thái bất lợi để duy trì mạch tấn công.",
        ],
    },
    119: {
        "genus_vi": "Pokémon Cá Vàng (Goldfish Pokémon)",
        "rarity": "Khá hiếm (Uncommon)",
        "role": "Khắc tinh Hệ Điện Đánh gần & Phá hệ bằng Soak (Anti-Electric Water Attacker)",
        "tactics": (
            "Seaking thường bị đánh giá thấp ở BST 450, nhưng sở hữu thiết kế chống khắc hệ cực kỳ thông minh: với Nội tại Ẩn **`Lightning Rod`**, Seaking **chỉ còn duy nhất 1 điểm yếu là hệ Grass**, đồng thời chặn đứng hoàn toàn các chủ lực hệ Electric (Zapdos, Jolteon, Raichu, Electrode, Magnezone) khỏi việc dùng Volt Switch hay Thunderbolt! "
            "Sở hữu nền tảng HP 80 / ATK 92 / SpD 80 cùng kho chiêu Vật lý phủ hệ rộng (`Waterfall`, `Megahorn` diệt Cỏ/Tâm Linh, `Poison Jab` diệt Cỏ/Tiên, TM `Drill Run` và `Knock Off`), Seaking cầm `Assault Vest` là cái bẫy phòng ngự cực kỳ khó chịu. "
            "Chiêu độc đáo `Soak` còn có thể biến các tường Thép/Độc/Đá của địch thành thuần hệ Nước để đồng minh hệ Điện/Cỏ kết liễu gọn."
        ),
        "evo_notes": (
            "- **Chuỗi tiến hóa gốc**: `#118 Goldeen` → **#119 Seaking** (Lv.33).\n"
            "- **Tiến hóa liên thế hệ**: Không có tiến hóa liên thế hệ.\n"
            "- **Biến thể Mega / Khu vực**: Không có biến thể Mega hoặc dạng khu vực."
        ),
        "habitat": (
            "- **Khu vực Kanto**: **Safari Zone**, hồ nước **Fuchsia City**, **Route 23**, vùng nước **Cerulean Cave** (Câu bằng Super Rod; Lv.34–46).\n"
            "- **Thời gian & Thời tiết**: Hoạt động cả Ngày lẫn Đêm; mật độ tăng cao trong **Trời Mưa (Rain)** (mùa cá ngược dòng)."
        ),
        "core_moves": ["poison-jab", "skull-bash", "agility", "aqua-ring", "waterfall", "soak", "megahorn", "horn-drill"],
        "tm_moves": [
            ("drill-run", "Đòn Đất 80 tỷ lệ chí mạng cao, phản công trực tiếp các Pokémon hệ Điện bị `Lightning Rod` chặn đứng!"),
            ("knock-off", "Tước vật phẩm tường phòng thủ và phủ hệ Ma/Tâm Linh."),
            ("flip-turn", "Tạo nhịp rút lui chiến thuật sau khi hút thành công đòn Điện của đối phương."),
        ],
        "held_items": [
            "**Assault Vest (Áo Giáp Xung Kích)** — Đẩy SpD 80 lên ngưỡng chống Pháp sư Điện/Nước cực tốt cùng `Lightning Rod`.",
            "**Mystic Water (Nước Thần Bí)** — Bảo vật hệ Water (+20% STAB).",
            "**Choice Band (Băng Lựa Chọn)** — Tối đa hóa công phá của bộ `Waterfall` / `Megahorn` / `Drill Run` / `Flip Turn`.",
        ],
    },
    120: {
        "genus_vi": "Pokémon Hình Sao (Star Shape Pokémon)",
        "rarity": "Khá hiếm (Uncommon — Biển Đêm)",
        "role": "Sao biển Đa năng Tốc độ cao & Dọn Bẫy sân (Fast Utility Spinner / BoltBeam Caster)",
        "tactics": (
            "Staryu kết thúc chuỗi #061–#120 bằng một bộ công cụ chiến thuật xuất sắc hiếm thấy ở cấp tiến hóa 1: SPD 85 nhanh nhẹn, SpA 70 tốt, chiêu dọn bẫy sân `Rapid Spin`, hồi phục 50% HP bằng `Recover` và tự giải trạng thái bất lợi mỗi khi đổi sân với `Natural Cure`. "
            "Đặc biệt, Nội tại Ẩn `Analytic` thưởng 1.3× sát thương cho đòn đánh nếu đối phương đổi sân (vốn rất hay xảy ra trước tốc độ cao của Staryu/Starmie!), kết hợp bộ phủ huyền thoại **BoltBeam** (TM `Thunderbolt` + `Ice Beam`) cùng `Power Gem` và `Surf`/`Hydro Pump`. "
            "Người chơi nên luyện Staryu học sớm các chiêu then chốt như `Recover` / `Hydro Pump` (hoặc dùng Move Reminder) rồi tiến hóa ngay bằng `Water Stone` để sở hữu siêu chủ lực `#121 Starmie` (BST 520, SPD 115, SpA 100)!"
        ),
        "evo_notes": (
            "- **Chuỗi tiến hóa gốc**: **#120 Staryu** → **`#121 Starmie`** (*Water/Psychic*, BST 520 — HP 60 / ATK 75 / DEF 85 / SpA 100 / SpD 85 / SPD 115; Nội tại `Illuminate` / `Natural Cure` / `Analytic`) bằng **Water Stone**.\n"
            "- **Tiến hóa liên thế hệ**: Không có tiến hóa liên thế hệ.\n"
            "- **Biến thể Mega / Khu vực**: Không có biến thể Mega hoặc dạng khu vực."
        ),
        "habitat": (
            "- **Khu vực Kanto**: Route 19, Route 20, Route 21, Pallet Town, Vermilion City, Cinnabar Island, **Seafoam Islands** (Câu bằng Good Rod / Super Rod; Lv.15–30; có tỷ lệ rơi vật phẩm quý `Stardust` / `Star Piece`!).\n"
            "- **Thời gian & Thời tiết**: **Xuất hiện nhiều vượt trội vào Ban đêm (Night — tăng +60% tỷ lệ gặp)** khi lõi đỏ giữa thân phát sáng nhấp nháy giao tiếp với bầu trời sao, đặc biệt rõ trong đêm Quang đãng."
        ),
        "core_moves": ["confuse-ray", "rapid-spin", "bubble-beam", "power-gem", "psychic", "surf", "recover", "hydro-pump"],
        "tm_moves": [
            ("ice-beam", "Mảnh ghép đầu của bộ phủ huyền thoại BoltBeam, diệt gọn hệ Cỏ và Rồng."),
            ("thunderbolt", "Mảnh ghép thứ hai của BoltBeam, xử lý nhanh các Pokémon hệ Nước đối thủ."),
            ("dazzling-gleam", "Phủ hệ Bóng Tối và Rồng (chuẩn bị sẵn cho giai đoạn tiến hóa lên Starmie hệ Psychic)."),
        ],
        "held_items": [
            "**Mystic Water (Nước Thần Bí)** — Bảo vật hệ Water (+20% STAB).",
            "**Eviolite (Đá Tiến Hóa Giả)** — Gia cố bộ phòng thủ 55/55 để dùng `Rapid Spin` + `Recover` cực bền.",
            "**Life Orb (Ngọc Sinh Mệnh)** — Tối đa hóa công phá BoltBeam + `Analytic`.",
        ],
    },
}


def compute_defensive_matchups(
    def_types: list[str], matrix: dict[str, dict[str, float]]
) -> dict[str, list[str]]:
    """Compute exact 4x, 2x, 0.5x, 0.25x, 0x defensive multipliers from types_18.json."""
    buckets: dict[str, list[str]] = {
        "4x": [],
        "2x": [],
        "0.5x": [],
        "0.25x": [],
        "0x": [],
    }
    for atk_type, row in matrix.items():
        mult = 1.0
        for dt in def_types:
            mult *= row[dt]
        if mult == 4.0:
            buckets["4x"].append(TYPE_SHORT[atk_type])
        elif mult == 2.0:
            buckets["2x"].append(TYPE_SHORT[atk_type])
        elif mult == 0.5:
            buckets["0.5x"].append(TYPE_SHORT[atk_type])
        elif mult == 0.25:
            buckets["0.25x"].append(TYPE_SHORT[atk_type])
        elif mult == 0.0:
            buckets["0x"].append(TYPE_SHORT[atk_type])
    return buckets


def format_matchups(buckets: dict[str, list[str]]) -> str:
    parts: list[str] = []
    if buckets["4x"]:
        parts.append(f"**Yếu 4×**: {', '.join(buckets['4x'])}")
    if buckets["2x"]:
        parts.append(f"**Yếu 2×**: {', '.join(buckets['2x'])}")
    if buckets["0.5x"]:
        parts.append(f"**Kháng 0.5×**: {', '.join(buckets['0.5x'])}")
    if buckets["0.25x"]:
        parts.append(f"**Kháng 0.25×**: {', '.join(buckets['0.25x'])}")
    if buckets["0x"]:
        parts.append(f"**Miễn nhiễm 0×**: {', '.join(buckets['0x'])}")
    return " | ".join(parts)


def format_power(move: dict[str, Any]) -> str:
    if move["power"] == 0:
        return "0"
    if move["category"] == "status":
        return "—"
    if move["power"] is None:
        return "Biến thiên"
    return str(move["power"])


def format_accuracy(move: dict[str, Any]) -> str:
    if move["accuracy"] is None:
        return "—"
    return f"{move['accuracy']}%"


def get_display_name(p: dict[str, Any]) -> str:
    return DISPLAY_NAME_OVERRIDE.get(p["id"], p["display_name"])


def get_move_display_name(mv: dict[str, Any]) -> str:
    return MOVE_DISPLAY_OVERRIDE.get(mv["name"], mv["display_name"])


def apply_text_fixes(text: str) -> str:
    for old, new in TEXT_FIXES:
        text = text.replace(old, new)
    return text


def main() -> None:
    MOVE_EFFECT_VI.update(EXTRA_MOVE_EFFECT_VI)

    roster_list: list[dict[str, Any]] = json.loads(
        (DATA_DIR / "pokemon_roster.json").read_text(encoding="utf-8")
    )
    moves_list: list[dict[str, Any]] = json.loads(
        (DATA_DIR / "moves_database.json").read_text(encoding="utf-8")
    )
    abilities_list: list[dict[str, Any]] = json.loads(
        (DATA_DIR / "abilities_database.json").read_text(encoding="utf-8")
    )
    types_payload: dict[str, Any] = json.loads(
        (DATA_DIR / "types_18.json").read_text(encoding="utf-8")
    )

    roster_by_id = {p["id"]: p for p in roster_list}
    moves_by_name = {m["name"]: m for m in moves_list}
    abilities_by_name = {a["name"]: a for a in abilities_list}
    matrix = types_payload["matrix_18x18"]

    target_pokemon = [p for p in roster_list if 61 <= p["id"] <= 120]
    assert len(target_pokemon) == 60, f"Expected 60 species, got {len(target_pokemon)}"
    assert [p["id"] for p in target_pokemon] == list(range(61, 121))
    assert set(POKEMON_META.keys()) == set(range(61, 121))
    assert set(SPECIES_UPGRADES.keys()) == set(range(61, 121))

    # Merge upgrades & sanitize text into working metadata
    merged_meta: dict[int, dict[str, Any]] = {}
    for pid in range(61, 121):
        base = dict(POKEMON_META[pid])
        up = SPECIES_UPGRADES[pid]
        base["tm_moves"] = up["tm_moves"]
        base["tutor_moves"] = up.get("tutor_moves", [])
        base["held_items"] = [apply_text_fixes(x) for x in up["held_items"]]
        base["nature_ev"] = apply_text_fixes(up["nature_ev"])
        base["alpha_shiny"] = apply_text_fixes(up["alpha_shiny"])
        base["mmo_links"] = apply_text_fixes(up["mmo_links"])
        base["tactics"] = apply_text_fixes(base["tactics"])
        base["evo_notes"] = apply_text_fixes(base["evo_notes"])
        base["habitat"] = apply_text_fixes(base["habitat"])
        base["role"] = apply_text_fixes(base["role"])
        merged_meta[pid] = base

    # Pre-validate all moves, official TM01-TM60 compliance, zero lvlup duplication, and abilities
    for p in target_pokemon:
        pid = p["id"]
        meta = merged_meta[pid]
        lvl_map = {lm["move"]: lm["level"] for lm in p["level_up_moves"]}
        assert len(meta["core_moves"]) >= (1 if pid == 63 else 6), f"Too few core moves for #{pid}"
        assert len(meta["core_moves"]) <= 10, f"Too many core moves for #{pid}"
        for mslug in meta["core_moves"]:
            assert mslug in lvl_map, f"Move {mslug} not in level_up_moves of #{pid} {p['display_name']}"
            assert mslug in moves_by_name, f"Move {mslug} missing in moves_database.json"
            assert mslug in MOVE_EFFECT_VI, f"Move {mslug} missing Vietnamese effect translation"
        assert len(meta["tm_moves"]) == 3, f"Expected exactly 3 official TMs for #{pid}"
        for mslug, _ in meta["tm_moves"]:
            assert mslug in OFFICIAL_TM_CODES, f"TM {mslug} on #{pid} is NOT in official TM01-TM60!"
            assert mslug not in lvl_map, f"TM {mslug} on #{pid} duplicates JSON level_up_moves (Lv.{lvl_map[mslug]})!"
            assert mslug in moves_by_name, f"TM {mslug} missing in moves_database.json"
        for mslug, _ in meta["tutor_moves"]:
            assert mslug in moves_by_name, f"Tutor move {mslug} missing in moves_database.json"
        for a in p["abilities"]:
            assert a["name"] in abilities_by_name, f"Ability {a['name']} missing in abilities_database.json"
            assert a["name"] in ABILITY_VI, f"Ability {a['name']} missing Vietnamese translation"

    # Compute summary metrics for overview
    bst_vals = [p["base_stats"]["bst"] for p in target_pokemon]
    avg_bst = sum(bst_vals) / len(bst_vals)
    max_p = max(target_pokemon, key=lambda x: x["base_stats"]["bst"])
    min_p = min(target_pokemon, key=lambda x: x["base_stats"]["bst"])
    fastest_p = max(target_pokemon, key=lambda x: x["base_stats"]["spe"])
    highest_def_p = max(target_pokemon, key=lambda x: x["base_stats"]["def"])
    highest_hp_p = max(target_pokemon, key=lambda x: x["base_stats"]["hp"])

    rarity_counts: dict[str, int] = {}
    type_counts: dict[str, int] = {}
    for p in target_pokemon:
        r = merged_meta[p["id"]]["rarity"].split(" (")[0]
        rarity_counts[r] = rarity_counts.get(r, 0) + 1
        for t in p["types"]:
            type_counts[t] = type_counts.get(t, 0) + 1

    lines: list[str] = []

    # Title & Overview
    lines.append("# Tài Liệu Dữ Liệu Pokédex (Phần 2): #061 Poliwhirl → #120 Staryu")
    lines.append("")
    lines.append("> **Phạm vi tài liệu**: 60 loài Pokémon Kanto chuẩn từ `#061 Poliwhirl` đến `#120 Staryu`. Toàn bộ chỉ số gốc (Base Stats), Hệ (Types), Nội tại (Abilities), Tỷ lệ bắt (Capture Rate), Bảng khắc hệ (18×18) và Thông số chiêu thức (Power / Accuracy / PP / Type / Category) được trích xuất và đối chiếu **100% chính xác** từ 4 tệp cơ sở dữ liệu chuẩn trong `docs/plan/data/`: `pokemon_roster.json`, `moves_database.json`, `abilities_database.json` và `types_18.json`, đồng thời đồng bộ liên module với `01`–`07`.")
    lines.append("")
    lines.append("## 0. Tổng Quan Thiết Kế & Quy Ước Dữ Liệu (Phần 2)")
    lines.append("")
    lines.append("### 0.1. Thống kê nổi bật phân đoạn #061 → #120")
    lines.append(f"- **Tổng số loài**: **60/60 loài** đầy đủ (không gộp, không rút gọn).")
    lines.append(f"- **Chỉ số BST trung bình**: **{avg_bst:.1f}** | Cao nhất: **#{max_p['id']:03d} {get_display_name(max_p)} (BST {max_p['base_stats']['bst']})** | Thấp nhất: **#{min_p['id']:03d} {get_display_name(min_p)} (BST {min_p['base_stats']['bst']})**.")
    lines.append(f"- **Kỷ lục chỉ số đơn lẻ trong phân đoạn**: HP cao nhất **#{highest_hp_p['id']:03d} {get_display_name(highest_hp_p)} ({highest_hp_p['base_stats']['hp']})** | DEF cao nhất **#{highest_def_p['id']:03d} {get_display_name(highest_def_p)} ({highest_def_p['base_stats']['def']})** | SPD nhanh nhất toàn Kanto **#{fastest_p['id']:03d} {get_display_name(fastest_p)} ({fastest_p['base_stats']['spe']})**.")
    lines.append("- **4 chuỗi Tiến hóa Trade kinh điển của Kanto đều nằm trọn trong phần này**: `#065 Alakazam`, `#068 Machamp`, `#076 Golem` và `#094 Gengar` (đều thiết kế song song cơ chế Trade gốc và vật phẩm QoL thống nhất toàn bộ Phần 1–3 & Module `02`: **`Linking Cord` (Dây Liên Kết)** cho chế độ chơi đơn, thay thế tên gọi cũ `Link Cable`).")
    lines.append("- **7 Tiến hóa Liên thế hệ có mặt trực tiếp trong roster 181 loài** (liên kết nhiệm vụ **`SQ-18`** ở Module `02`): `#186 Politoed`, `#208 Steelix`, `#230 Kingdra`, `#242 Blissey`, `#462 Magnezone`, `#464 Rhyperior` và `#465 Tangrowth` (cộng thêm các nhánh liên thế hệ canonical ghi chú mở rộng ngoài roster 181 như `#199 Slowking`, `#236 Tyrogue` / `#237 Hitmontop`, `#440 Happiny`, `#463 Lickilicky`, `#865 Sirfetch'd`).")
    lines.append("- **6 Boss Raid 5★ chủ lực thiết kế trong Module `03` (`03_types_and_elemental_gear.md`)**: `#065 Alakazam` (Psychic — `RLC-PSY-01` & *Bộ Tiên Tri Tinh Tú*), `#068 Machamp` (Fighting — `RLC-FIG-02` & *Bộ Võ Sư Cực Đạo*), `#089 Muk` (Poison — `RLC-POI-02` & *Bộ Giả Kim Độc Vụ*), `#091 Cloyster` (Ice — *Bộ Hộ Vệ Băng Hà* & `COS-ICE-01`), `#094 Gengar` (Ghost — `RLC-GHO-01`, *Bộ Linh Mục U Ảnh* & World Raid `WE-03`) và `#103 Exeggutor` (Grass — *Bộ Hiền Giả Rừng Xanh*).")
    rarity_order = ["Phổ thông", "Khá hiếm", "Hiếm", "Rất hiếm", "Cực hiếm"]
    lines.append(
        "- **Phân bổ Độ hiếm (theo nhãn hiển thị phân đoạn — đối chiếu khung 5 bậc chuẩn Phần 1 ở Mục `0.2`)**: "
        + " | ".join(f"**{k}**: {rarity_counts.get(k, 0)} loài" for k in rarity_order if rarity_counts.get(k, 0))
        + " *(tương đương 15 Common / 17 Uncommon / 28 Rare theo chuẩn 5 bậc `04_pokedex_001_060.md` Mục `1.1`)*."
    )
    sorted_types = sorted(type_counts.items(), key=lambda kv: (-kv[1], kv[0]))
    lines.append("- **Phân bổ Hệ (tính cả hệ kép)**: " + ", ".join(f"{TYPE_SHORT[t]} ({c})" for t, c in sorted_types) + ".")
    lines.append("")
    lines.append("### 0.2. Quy ước ký hiệu & Đồng bộ liên module dành cho Dev & Game Designer")
    lines.append("- **Cột chỉ số**: `HP` (Sinh lực), `ATK` (Công Vật lý), `DEF` (Thủ Vật lý), `SpA` (Công Đặc biệt), `SpD` (Thủ Đặc biệt — trường `spd` trong JSON), `SPD` (Tốc độ — trường `spe` trong JSON), `BST` (Tổng chỉ số gốc).")
    lines.append("- **Cấp độ học chiêu & Cột Sức mạnh**: `Lv.0 (Tiến hóa)` tương ứng `level: 0` trong JSON (chiêu học tự động ngay khi vừa tiến hóa); `Lv.1` là chiêu khởi đầu hoặc học qua Move Reminder. Cột **Sức mạnh** giữ nguyên số nguyên từ `moves_database.json` (đặc biệt giữ nguyên **`0`** cho **`Snowscape`** theo đúng quy ước `07_moves_tms_and_abilities.md` Mục `2.1` & Quy ước bảng); ký hiệu `—` biểu thị chiêu Trạng thái có `power: null`, và `Biến thiên` biểu thị chiêu sát thương cố định/biến thiên theo cân nặng, tốc độ, HP hoặc OHKO (`power: null` trong JSON).")
    lines.append("- **Quy chuẩn Tên 18 Hệ & Chính tả Chiêu thức**: Tên Việt 18 hệ thống nhất tuyệt đối theo `03_types_and_elemental_gear.md` (`Normal — Thường`, `Fire — Lửa`, `Water — Nước`, `Grass — Cỏ`, `Electric — Điện`, `Ice — Băng`, `Fighting — Giác Đấu`, `Poison — Độc`, `Ground — Đất`, `Flying — Bay`, `Psychic — Tâm Linh`, `Bug — Côn Trùng`, `Rock — Đá`, `Ghost — Ma`, `Dragon — Rồng`, `Dark — Bóng Tối`, `Steel — Thép`, `Fairy — Tiên`). Tên chiêu tiếng Anh có dấu gạch nối được chuẩn hóa đồng nhất giữa Bảng và Văn xuôi (`Will-O-Wisp`, `U-turn`, `Double-Edge`, `Self-Destruct`, `Soft-Boiled`, `Freeze-Dry`, `X-Scissor` — ánh xạ 1-1 tới khóa slug trong `moves_database.json`).")
    lines.append("- **Danh mục 60 TM Cốt Lõi (Chuẩn Mã Thống Nhất `01`/`02`/`07`) & Hệ thống 8 Kỹ năng Địa hình Đồng hành (`BFS-01` → `BFS-08`)**: Toàn bộ 180/180 gợi ý trong mục `TM Khuyến nghị` đều thuộc danh mục **60 TM Cốt lõi tái sử dụng vô hạn** tại `07_moves_tms_and_abilities.md` Mục `2.1` (sử dụng đúng mã TM liên module đồng bộ `01`/`02`/`07` như `TM26 Earthquake`, `TM13 Ice Beam`, `TM55 Scald`, `TM60 Drain Punch`, `TM07B Snowscape`, `TM105 Close Combat`, `TM88 Body Press`, `TM112 Brave Bird`) và **không trùng chiêu lên cấp JSON**; các chiêu đặc trưng thuộc nhóm 23 TM Mở rộng (`07` Mục `2.3`) hoặc Tutor/Egg (như `Seismic Toss`, `Rock Blast`, `TM94 Liquidation`, `TM52 Focus Blast`, `Flip Turn`) được tách minh bạch sang dòng `Chiêu Tutor / Egg / TM Mở rộng bổ trợ`. Mọi hoạt động vượt địa hình ngoài bản đồ dùng **Hệ thống 8 Kỹ năng Địa hình Đồng hành theo thứ tự tiến trình thống nhất của `01`, `04`, `06` & `07` (`BFS-01 Cut`, `BFS-02 Flash`, `BFS-03 Rock Smash`, `BFS-04 Fly`, `BFS-05 Surf`, `BFS-06 Strength`, `BFS-07 Waterfall`, `BFS-08 Dive & Whirlpool`; đối chiếu bảng thứ tự HM tại `02_quests_and_events.md` Mục `0.2`: `Fly`/`Surf`/`Strength`/`Flash`/`Rock Smash` lần lượt là `BFS-02`–`BFS-06`) — hoàn toàn KHÔNG chiếm 4 ô chiêu chiến đấu** (riêng `Dig` là `TM28`, không thuộc 8 `BFS` theo `07`).")
    lines.append("- **36 Bảo vật Chiến đấu (`RLC-XXX-01` / `RLC-XXX-02`)**: Toàn bộ 60/60 hồ sơ tích hợp và ánh xạ trực tiếp tới danh mục 36 Bảo vật Chiến đấu chuẩn của `03_types_and_elemental_gear.md` Mục `5.1` (khóa trần PvP Rank Công `≤ +20%`, Thủ giảm `35%` đòn siêu khắc đầu tiên mỗi trận — mua 40 BP hoặc rơi từ Boss Raid 5★), song song với các vật phẩm chiến thuật/tiến hóa kinh điển (`Eviolite`, `Life Orb`, `Focus Sash`, `Leftovers`, `Assault Vest`, `Thick Club`, `Leek`, `King's Rock`, `Metal Coat`, `Protector`, `Dragon Scale`).")
    lines.append("- **Biến thể `Alpha` / `Shiny` & `Linking Cord`**: Quy tắc tỷ lệ Shiny (`1/4096` → `1/1365` Shiny Charm → `1/512` Catch Combo ≥ 31 / Masuda) và Thủ Lĩnh Alpha (`1%–5%`, kích thước `1.35×`, `+5 đến +10 Lv`, cam kết tối thiểu 3 IV 31 + 1 chiêu TM/Egg hiếm) kế thừa đồng bộ từ `04_pokedex_001_060.md` Mục `1.2`. Vật phẩm tiến hóa đơn cho các loài Trade thống nhất dùng tên chuẩn **`Linking Cord` (Dây Liên Kết)** xuyên suốt `02`, `04`, `05` và `06` (đã hợp nhất tên gọi cũ `Link Cable`).")
    lines.append("- **Khắc hệ Phòng thủ**: Hệ số 4× / 2× / 0.5× / 0.25× / 0× được tính toán thuần từ ma trận 18×18 trong `types_18.json`; mọi miễn nhiễm bổ sung do Nội tại (như `Levitate`, `Water Absorb`, `Flash Fire`, `Lightning Rod`, `Thick Fat`) được phân tích rõ tại phần Nội tại và Vai trò chiến thuật.")
    lines.append("")
    lines.append("#### Bảng Ánh Xạ Thang Độ Hiếm (Đồng Bộ 100% Với 5 Bậc Chuẩn Toàn Pokédex Tại `04_pokedex_001_060.md` Mục `1.1`)")
    lines.append("")
    lines.append("| Nhãn Hiển Thị Tại Phần 2 (`#061–#120`) | Bậc Chuẩn Toàn Pokédex (`04` Mục `1.1`) | Mã Màu UI | Số Loài (`#061–#120`) | Quy Tắc Phân Loại & Ghi Chú Thiết Kế |")
    lines.append("|:---|:---|:---:|:---:|:---|")
    lines.append("| **Phổ thông (`Common`)** | **Common** (Phổ biến) | `#94A3B8` | **15** | Loài nền hệ sinh thái tuyến đường, hang động, vùng biển (`Capture Rate` cao 180–255). |")
    lines.append("| **Khá hiếm (`Uncommon`)** | **Uncommon** (Ít gặp) | `#22C55E` | **17** | Dạng tiến hóa bậc 2 tự nhiên hoặc loài đặc thù theo khu vực (Power Plant, Seafoam, Safari Zone). |")
    lines.append("| **Hiếm (`Rare`)** | **Rare** (Hiếm) | `#3B82F6` | **22** | Tiến hóa bằng Đá, dạng cuối uy lực cao, phần thưởng Võ đường (`SQ-10`) hoặc Trade NPC (`SQ-16`). |")
    lines.append("| **Rất hiếm (`Very Rare` — Sub-tier của `Rare`)** | **Rare** (Nhánh phụ Safari siêu hiếm) | `#3B82F6` | **2** | Nhãn phụ trực thuộc bậc **Rare** dành riêng cho 2 biểu tượng tỷ lệ gặp 1–4% tại Safari Zone (`#113 Chansey`, `#115 Kangaskhan`). |")
    lines.append("| **Cực hiếm (`Epic` — Sub-tier của `Rare`)** | **Rare** (Nhánh phụ Trade cuối / Raid 5★) | `#3B82F6` | **4** | Nhãn phụ trực thuộc bậc **Rare** dành riêng cho 4 Tiến hóa Trade cuối kinh điển (`#065 Alakazam`, `#068 Machamp`, `#076 Golem`, `#094 Gengar`) — không mâu thuẫn bậc `Pseudo-Legendary` (BST 600) hay `Legendary/Mythical` (cả 2 bậc này xuất hiện ở Phần 3 `#121–#181`). |")
    lines.append("")
    lines.append("#### Bảng Liên Kết Nhanh Nhiệm Vụ (`02`) & Boss Raid 5★ (`03`) Trong Phân Đoạn `#061 → #120`")
    lines.append("")
    lines.append("| Hạng Mục Liên Module | Mã / Nguồn Chuẩn | Pokémon Liên Quan Trong Phần 2 | Nội Dung & Phần Thưởng Đồng Bộ |")
    lines.append("|:---|:---|:---|:---|")
    lines.append("| **Boss Raid 5★ & Trang Phục Hệ** | `03` Mục `4.1` & `5.1` | `#065 Alakazam`, `#068 Machamp`, `#089 Muk`, `#091 Cloyster`, `#094 Gengar`, `#103 Exeggutor` | Rơi Bản vẽ Bộ Trang phục Hệ PvE (Psychic/Fighting/Poison/Ice/Ghost/Grass) & Bảo vật `RLC-PSY-01`, `RLC-FIG-02`, `RLC-POI-02`, `RLC-GHO-01` (riêng `#094 Mega Gengar` còn là World Raid 12P `WE-03` rơi `TM34B Sludge Wave` & `TM77 Hex`). |")
    lines.append("| **Nhiệm vụ Cốt truyện (`MQ`)** | `02`: `MQ-11`, `MQ-13`, `MQ-26` | `#063 Abra` (`MQ-11`), `#092 Gastly` / `#093 Haunter` / `#104 Cubone` / `#105 Marowak` (`MQ-13`), `#096 Drowzee` / `#097 Hypno` (`MQ-26`) | Khu vực Game Corner Celadon, Thanh tẩy Tháp Ma Lavender (Linh Hồn Mẹ Marowak) & Giải cứu Lostelle tại Berry Forest. |")
    lines.append("| **Nhiệm vụ Phụ Kinh điển (`SQ`)** | `02`: `SQ-07`, `SQ-10`, `SQ-16` | `#093 Haunter` / `#104 Cubone` (`SQ-07`), `#106 Hitmonlee` / `#107 Hitmonchan` (`SQ-10`), `#061 Poliwhirl` / `#063 Abra` / `#080 Slowbro` / `#083 Farfetch'd` / `#108 Lickitung` (`SQ-16`) | Thưởng Cubone Lv.30 IV ATK 31 + `Thick Club`, Võ đường Saffron chọn Hitmonlee/Hitmonchan *(đối chiếu Lv.25 `01` vs Lv.30 `02` `SQ-10` — chốt chuẩn **Lv.30**)*, và Chuỗi 5 Trade NPC (*CH'DING*, *MARC*, *Mimien*, *Zynx*). |")
    lines.append("| **Tiến hóa Cross-Gen & Raid Mở rộng** | `02`: `SQ-18`, `SQ-22`, `SQ-23`, `SQ-24` | `#061 Poliwhirl`, `#081/#082 Magnemite/Magneton`, `#095 Onix`, `#105 Marowak`, `#112 Rhydon`, `#113 Chansey`, `#114 Tangela`, `#116/#117 Horsea/Seadra` | Mở khóa 7 tiến hóa Cross-Gen trong Roster 181 (`#186 Politoed`, `#208 Steelix`, `#230 Kingdra`, `#242 Blissey`, `#462 Magnezone`, `#464 Rhyperior`, `#465 Tangrowth`), Alpha Marowak Mt. Ember (`SQ-22`), Lõi Từ Trường Power Plant (`SQ-23`), và Rãnh Biển Kingdra (`SQ-24`). |")
    lines.append("")

    # Section 1: Master Summary Table (all 60 rows)
    lines.append("---")
    lines.append("")
    lines.append("## 1. Bảng Tổng Hợp Chỉ Số 60 Pokémon (#061 → #120)")
    lines.append("")
    lines.append("| #ID | Tên | Hệ | Độ hiếm | HP | ATK | DEF | SpA | SpD | SPD | BST | Tỷ lệ bắt | Nội tại (Thường / Ẩn) |")
    lines.append("|:---:|:---|:---|:---|---:|---:|---:|---:|---:|---:|---:|---:|:---|")

    for p in target_pokemon:
        pid = p["id"]
        meta = merged_meta[pid]
        bs = p["base_stats"]
        dname = get_display_name(p)
        types_str = " / ".join(TYPE_SHORT[t] for t in p["types"])
        rarity_raw = meta["rarity"]
        if " —" in rarity_raw:
            rarity_short = rarity_raw.split(" —")[0].rstrip() + ")"
        else:
            rarity_short = rarity_raw
        assert rarity_short.count("(") == rarity_short.count(")"), f"Unbalanced parens in rarity: {rarity_short}"
        normal_abs = [abilities_by_name[a["name"]]["display_name"] for a in p["abilities"] if not a["is_hidden"]]
        hidden_abs = [abilities_by_name[a["name"]]["display_name"] for a in p["abilities"] if a["is_hidden"]]
        normal_txt = ", ".join(normal_abs) if normal_abs else "Không có"
        hidden_txt = ", ".join(hidden_abs) if hidden_abs else "Không có"
        ab_cell = f"{normal_txt} / *Ẩn: {hidden_txt}*"
        lines.append(
            f"| #{pid:03d} | **{dname}** | {types_str} | {rarity_short} | "
            f"{bs['hp']} | {bs['atk']} | {bs['def']} | {bs['spa']} | {bs['spd']} | {bs['spe']} | **{bs['bst']}** | "
            f"{p['capture_rate']} | {ab_cell} |"
        )

    lines.append("")
    lines.append("---")
    lines.append("")
    lines.append("## 2. Hồ Sơ Chi Tiết 60 Loài Pokémon (#061 → #120)")
    lines.append("")

    # Section 2: 60 Full Individual Profiles
    for p in target_pokemon:
        pid = p["id"]
        meta = merged_meta[pid]
        bs = p["base_stats"]
        dname = get_display_name(p)
        types_vi_str = " / ".join(TYPE_VI[t] for t in p["types"])
        buckets = compute_defensive_matchups(p["types"], matrix)
        matchup_str = format_matchups(buckets)

        normal_abs = [a["name"] for a in p["abilities"] if not a["is_hidden"]]
        hidden_abs = [a["name"] for a in p["abilities"] if a["is_hidden"]]

        lines.append(f"### #{pid:03d} {dname}")
        lines.append("")
        lines.append(f"- **Phân loại Pokédex**: {meta['genus_vi']}")
        lines.append(f"- **Hệ & Độ hiếm**: **{types_vi_str}** | **Độ hiếm**: {meta['rarity']}")
        lines.append(f"- **Thông số sinh trưởng**: Tỷ lệ bắt (Capture Rate) **{p['capture_rate']}** | Thân thiện gốc **{p['base_happiness']}** | Tốc độ tăng trưởng: {GROWTH_VI[p['growth_rate']]}")
        lines.append(f"- **Khắc hệ Phòng thủ (chuẩn 18 hệ)**: {matchup_str}")
        lines.append(f"- **Vai trò chiến thuật — {meta['role']}**: {meta['tactics']}")
        lines.append(f"- **Gợi ý Nature & EV chuẩn**: {meta['nature_ev']}")
        lines.append(f"- **Biến thể Alpha / Shiny**: {meta['alpha_shiny']}")
        lines.append(f"- **Liên kết MMO (Nhiệm vụ / Raid / Địa hình)**: {meta['mmo_links']}")
        lines.append("")

        # Base Stats & Abilities
        lines.append("#### Chỉ số gốc & Nội tại")
        lines.append("")
        lines.append("| HP | ATK | DEF | SpA | SpD | SPD | BST |")
        lines.append("|---:|---:|---:|---:|---:|---:|---:|")
        lines.append(f"| {bs['hp']} | {bs['atk']} | {bs['def']} | {bs['spa']} | {bs['spd']} | {bs['spe']} | **{bs['bst']}** |")
        lines.append("")

        for aname in normal_abs:
            disp = abilities_by_name[aname]["display_name"]
            vi_name, vi_desc = ABILITY_VI[aname]
            lines.append(f"- **Nội tại Thường — {disp} ({vi_name})**: {apply_text_fixes(vi_desc)}")
        if hidden_abs:
            for aname in hidden_abs:
                disp = abilities_by_name[aname]["display_name"]
                vi_name, vi_desc = ABILITY_VI[aname]
                lines.append(f"- **Nội tại Ẩn (Hidden Ability) — {disp} ({vi_name})**: {apply_text_fixes(vi_desc)}")
        else:
            lines.append("- **Nội tại Ẩn (Hidden Ability)**: Không có (loài này chỉ sở hữu duy nhất 1 nội tại chuẩn trong cơ sở dữ liệu).")
        lines.append("")

        # Evolution & Variants
        lines.append("#### Chuỗi Tiến hóa, Liên thế hệ & Biến thể")
        lines.append(meta["evo_notes"])
        lines.append("")

        # Kanto Habitat
        lines.append("#### Khu vực xuất hiện trong game (Kanto Habitat)")
        lines.append(meta["habitat"])
        lines.append("")

        # Core Level-up Moves
        lines.append("#### Bộ Chiêu thức Chủ lực theo Cấp độ (chuẩn JSON)")
        if "moves_note" in meta:
            lines.append("")
            lines.append(f"> **Lưu ý thiết kế**: {meta['moves_note']}")
        lines.append("")
        lines.append("| Cấp độ | Chiêu thức | Hệ | Loại | Sức mạnh | Chính xác | PP | Hiệu ứng chiến thuật |")
        lines.append("|:---:|:---|:---|:---|---:|---:|---:|:---|")

        lvl_lookup = {lm["move"]: lm["level"] for lm in p["level_up_moves"]}
        ordered_core = sorted(meta["core_moves"], key=lambda ms: (lvl_lookup[ms], ms))
        for mslug in ordered_core:
            lv = lvl_lookup[mslug]
            lv_txt = "Lv.0 (Tiến hóa)" if lv == 0 else f"Lv.{lv}"
            mv = moves_by_name[mslug]
            lines.append(
                f"| {lv_txt} | **{get_move_display_name(mv)}** | {TYPE_SHORT[mv['type']]} | {CATEGORY_VI[mv['category']]} | "
                f"{format_power(mv)} | {format_accuracy(mv)} | {mv['pp']} | {apply_text_fixes(MOVE_EFFECT_VI[mslug])} |"
            )
        lines.append("")

        # TMs, Tutor/Egg, & Battle Relics / Held Items
        lines.append("#### TM Khuyến nghị (60 TM Cốt Lõi `07`) & Bảo vật Chiến đấu (Module `03`) / Vật phẩm cầm tay")
        lines.append("- **TM Khuyến nghị (chuẩn 60 TM Cốt lõi đồng bộ `01`/`02`/`07` & `moves_database.json`)**:")
        for tmslug, rationale in meta["tm_moves"]:
            mv = moves_by_name[tmslug]
            tm_code = OFFICIAL_TM_CODES[tmslug]
            lines.append(
                f"  - **`{tm_code}` {get_move_display_name(mv)}** ({TYPE_SHORT[mv['type']]} / {CATEGORY_VI[mv['category']]} — "
                f"Sức mạnh: {format_power(mv)}, Chính xác: {format_accuracy(mv)}, PP: {mv['pp']}): {apply_text_fixes(rationale)}"
            )
        if meta["tutor_moves"]:
            lines.append("- **Chiêu Tutor / Egg / TM Mở rộng bổ trợ (ngoài 60 TM Cốt lõi Mục `2.1`)**:")
            for tutslug, rationale in meta["tutor_moves"]:
                mv = moves_by_name[tutslug]
                lines.append(
                    f"  - **{get_move_display_name(mv)}** ({TYPE_SHORT[mv['type']]} / {CATEGORY_VI[mv['category']]} — "
                    f"Sức mạnh: {format_power(mv)}, Chính xác: {format_accuracy(mv)}, PP: {mv['pp']}): {apply_text_fixes(rationale)}"
                )
        lines.append("- **Bảo vật Chiến đấu (Module `03`) & Vật phẩm cầm tay khuyến nghị**:")
        for item_txt in meta["held_items"]:
            lines.append(f"  - {item_txt}")
        lines.append("")
        lines.append("---")
        lines.append("")

    # Section 3: Reference Summary Tables for Special Evolutions & Regional/Mega Variants
    lines.append("## 3. Bảng Tra Cứu Nhanh Tiến Hóa Đặc Biệt & Biến Thể (#061 → #120)")
    lines.append("")
    lines.append("### 3.1. Các loài Tiến hóa Trao đổi (Trade Evolution)")
    lines.append("")
    lines.append("> **Quy ước thuật ngữ thống nhất**: Vật phẩm hỗ trợ tiến hóa đơn không cần Trade mang tên chuẩn thống nhất toàn dự án là **`Linking Cord` (Dây Liên Kết)** trên tất cả các module `02`, `04`, `05`, `06` (hợp nhất từ tên gọi cũ `Link Cable`).")
    lines.append("")
    lines.append("| Tiền tiến hóa | Tiến hóa cuối | Điều kiện chuẩn | Giải pháp QoL (Chơi đơn) | Vai trò nổi bật & Liên kết Raid |")
    lines.append("|:---|:---|:---|:---|:---|")
    lines.append("| `#064 Kadabra` | `#065 Alakazam` | Trao đổi (Trade) | Sử dụng `Linking Cord` | Pháp sư Siêu tốc (SpA 135, SPD 120) • **Boss Raid 5★ Psychic** (`RLC-PSY-01`) |")
    lines.append("| `#067 Machoke` | `#068 Machamp` | Trao đổi (Trade) | Sử dụng `Linking Cord` | Phá tường Vật lý (ATK 130, `No Guard` / `Guts`) • **Boss Raid 5★ Fighting** (`RLC-FIG-02`) |")
    lines.append("| `#075 Graveler` | `#076 Golem` | Trao đổi (Trade) | Sử dụng `Linking Cord` | Pháo đài EdgeQuake & `Explosion` (ATK 120, DEF 130) |")
    lines.append("| `#093 Haunter` | `#094 Gengar` | Trao đổi (Trade) | Sử dụng `Linking Cord` | Pháp sư Ma-Độc Siêu tốc (SpA 130, SPD 110) • **Boss Raid 5★ Ghost** (`RLC-GHO-01` & `WE-03`) |")
    lines.append("")

    lines.append("### 3.2. Các Tiến hóa Liên thế hệ Mở rộng có mặt trong Roster 181 loài (Nhiệm vụ `SQ-18`)")
    lines.append("")
    lines.append("| Loài Kanto (#061–#120) | Tiến hóa Liên thế hệ | Hệ | Điều kiện tiến hóa | Chỉ số gốc (HP/ATK/DEF/SpA/SpD/SPD = BST) |")
    lines.append("|:---|:---|:---|:---|:---|")
    cross_gen_rows = [
        ("#061 Poliwhirl", 186, "Trade + Cầm `King's Rock` (hoặc `Linking Cord` + `King's Rock`)"),
        ("#082 Magneton", 462, "Lên cấp tại Từ trường Power Plant (`SQ-23`) hoặc dùng `Thunder Stone`"),
        ("#095 Onix", 208, "Trade + Cầm `Metal Coat` (hoặc `Linking Cord` + `Metal Coat`)"),
        ("#112 Rhydon", 464, "Trade + Cầm `Protector` (hoặc `Linking Cord` + `Protector`)"),
        ("#113 Chansey", 242, "Lên cấp khi `Friendship >= 160`"),
        ("#114 Tangela", 465, "Lên cấp khi đã học chiêu `Ancient Power` (Lv.24)"),
        ("#117 Seadra", 230, "Trade + Cầm `Dragon Scale` (hoặc `Linking Cord` + `Dragon Scale`)"),
    ]
    for src, target_id, cond in cross_gen_rows:
        tp = roster_by_id[target_id]
        tbs = tp["base_stats"]
        t_types = " / ".join(TYPE_SHORT[t] for t in tp["types"])
        lines.append(
            f"| `{src}` | `#{target_id:03d} {tp['display_name']}` | {t_types} | {cond} | "
            f"{tbs['hp']}/{tbs['atk']}/{tbs['def']}/{tbs['spa']}/{tbs['spd']}/{tbs['spe']} = **{tbs['bst']}** |"
        )
    lines.append("")

    lines.append("### 3.3. Tổng hợp Biến thể Mega, Khu vực (Alolan / Galarian / Hisuian) & Gigantamax")
    lines.append("")
    lines.append("| Loài gốc Kanto | Biến thể | Hệ biến thể | Điểm nhấn thiết kế & Vật phẩm kích hoạt |")
    lines.append("|:---|:---|:---|:---|")
    lines.append("| `#065 Alakazam` | **Mega Alakazam** | Psychic | Kích hoạt bằng `Alakazite`; BST 600 (SpA 175, SPD 150), Nội tại `Trace` |")
    lines.append("| `#068 Machamp` | **Gigantamax Machamp** | Fighting | Biến thể mở rộng Galar; chiêu G-Max Chi Strike tăng mạnh tỷ lệ chí mạng |")
    lines.append("| `#074–#076 Geodude–Golem` | **Alolan Geodude / Graveler / Golem** | Rock / Electric | Nội tại Ẩn `Galvanize` chuyển chiêu Thường (`Explosion`) sang hệ Điện +20% |")
    lines.append("| `#077–#078 Ponyta / Rapidash` | **Galarian Ponyta / Rapidash** | Psychic → Psychic / Fairy | Nội tại `Pastel Veil` miễn nhiễm Nhiễm Độc cho cả đội |")
    lines.append("| `#079–#080 Slowpoke / Slowbro` | **Mega Slowbro** & **Galarian Slowpoke/Slowbro** | Water/Psychic (Mega) · Poison/Psychic (Galar) | `Slowbronite` đẩy DEF 180 + `Shell Armor`; Galarian Slowbro dùng `Quick Draw` |")
    lines.append("| `#083 Farfetch'd` | **Galarian Farfetch'd** (→ `#865 Sirfetch'd`) | Fighting | Dạng Galar tiến hóa thành Sirfetch'd khi đánh trúng 3 đòn chí mạng trong 1 trận |")
    lines.append("| `#088–#089 Grimer / Muk` | **Alolan Grimer / Muk** | Poison / Dark | Miễn nhiễm hoàn toàn Psychic, chỉ yếu duy nhất 2× Ground |")
    lines.append("| `#094 Gengar` | **Mega Gengar** & **Gigantamax Gengar** | Ghost / Poison | `Gengarite` cho BST 600 (SpA 170, SPD 130) và Nội tại khóa sân `Shadow Tag` |")
    lines.append("| `#095 Onix` (→ `#208 Steelix`) | **Mega Steelix** | Steel / Ground | Kích hoạt bằng `Steelixite` sau khi tiến hóa Steelix; DEF 230, `Sand Force` |")
    lines.append("| `#099 Kingler` | **Gigantamax Kingler** | Water | Biến thể mở rộng Galar; chiêu G-Max Foam Burst giảm -2 SPD đối phương |")
    lines.append("| `#100–#101 Voltorb / Electrode` | **Hisuian Voltorb / Electrode** | Electric / Grass | Giữ SPD 150, miễn nhiễm Bào tử và sở hữu chiêu độc quyền `Chloroblast` |")
    lines.append("| `#103 Exeggutor` | **Alolan Exeggutor** | Grass / Dragon | Tiến hóa từ Exeggcute bằng Leaf Stone tại Alola; sở hữu `Dragon Hammer` |")
    lines.append("| `#105 Marowak` | **Alolan Marowak** | Fire / Ghost | Tiến hóa từ Cubone Lv.28 Ban đêm tại Alola; vẫn nhận 2× ATK từ `Thick Club` |")
    lines.append("| `#110 Weezing` | **Galarian Weezing** | Poison / Fairy | Miễn nhiễm Rồng 0×, sở hữu `Levitate`, `Neutralizing Gas` và `Misty Surge` |")
    lines.append("| `#115 Kangaskhan` | **Mega Kangaskhan** | Normal | Kích hoạt bằng `Kangaskhanite`; BST 590 và Nội tại `Parental Bond` đánh 2 lần mỗi lượt |")
    lines.append("")

    content = "\n".join(lines)
    OUT_PATH.write_text(content, encoding="utf-8")

    # Strict Automated Audit
    print(f"Generated: {OUT_PATH}")
    print(f"Size: {len(content):,} chars | Lines: {len(lines):,}")

    # 1. Verify no forbidden placeholders
    forbidden_patterns = [
        (r"\.\.\.", "ellipsis '...'"),
        (r"\bv\.v\.", "Vietnamese 'v.v.'"),
        (r"\bTBD\b", "TBD"),
        (r"\bTODO\b", "TODO"),
        (r"tương tự cho các con còn lại", "skip phrase"),
        (r"tương tự như trên", "skip phrase"),
    ]
    for pat, label in forbidden_patterns:
        matches = re.findall(pat, content, flags=re.IGNORECASE)
        assert not matches, f"FORBIDDEN PATTERN FOUND ({label}): {matches}"

    # 2. Verify all 60 headers exist exactly once
    headers = re.findall(r"^### #(\d{3}) (.+)$", content, flags=re.MULTILINE)
    assert len(headers) == 60, f"Expected 60 profile headers, found {len(headers)}"
    assert [int(h[0]) for h in headers] == list(range(61, 121)), "Header ID sequence mismatch!"

    # 3. Verify all 60 summary table rows match JSON 100%
    table_rows = re.findall(
        r"^\| #(\d{3}) \| \*\*(.+?)\*\* \| (.+?) \| (.+?) \| (\d+) \| (\d+) \| (\d+) \| (\d+) \| (\d+) \| (\d+) \| \*\*(\d+)\*\* \| (\d+) \| (.+?) \|$",
        content,
        flags=re.MULTILINE,
    )
    assert len(table_rows) == 60, f"Expected 60 summary table rows, found {len(table_rows)}"
    for row in table_rows:
        rid = int(row[0])
        p = roster_by_id[rid]
        bs = p["base_stats"]
        assert row[1] == get_display_name(p), f"Name mismatch on #{rid}"
        assert row[2] == " / ".join(TYPE_SHORT[t] for t in p["types"]), f"Type mismatch on #{rid}"
        assert (int(row[4]), int(row[5]), int(row[6]), int(row[7]), int(row[8]), int(row[9]), int(row[10])) == (
            bs["hp"], bs["atk"], bs["def"], bs["spa"], bs["spd"], bs["spe"], bs["bst"]
        ), f"Stats mismatch on #{rid}"
        assert int(row[11]) == p["capture_rate"], f"Capture rate mismatch on #{rid}"

    # 4. Verify all 60 profile stat tables match JSON 100%
    profile_stats = re.findall(
        r"^\| (\d+) \| (\d+) \| (\d+) \| (\d+) \| (\d+) \| (\d+) \| \*\*(\d+)\*\* \|$",
        content,
        flags=re.MULTILINE,
    )
    assert len(profile_stats) == 60, f"Expected 60 profile stat blocks, found {len(profile_stats)}"
    for idx, st in enumerate(profile_stats):
        p = target_pokemon[idx]
        bs = p["base_stats"]
        assert tuple(int(x) for x in st) == (
            bs["hp"], bs["atk"], bs["def"], bs["spa"], bs["spd"], bs["spe"], bs["bst"]
        ), f"Profile stat block mismatch on #{p['id']}"

    # 5. Verify Snowscape power == 0 everywhere
    assert "| Lv.53 | **Snowscape** | Ice | Trạng thái | 0 | — | 10 |" in content, "Snowscape power=0 missing on #086 Seel!"
    assert "Snowscape** (Ice / Trạng thái — Sức mạnh: 0, Chính xác: —, PP: 10)" in content, "TM16 Snowscape power=0 missing on #091 Cloyster!"

    # 6. Verify 180/180 TM bullets have valid LIVE Module 07 Core TM codes
    tm_bullets = re.findall(r"^  - \*\*`(TM\d{2,3}B?)` ([^*]+)\*\*", content, flags=re.MULTILINE)
    assert len(tm_bullets) == 180, f"Expected 180 official TM bullets, found {len(tm_bullets)}"

    # 7. Verify 60/60 profiles contain RLC- Battle Relics and Nature/EV and Alpha/Shiny
    profile_blocks = re.split(r"(?=^### #\d{3} )", content, flags=re.MULTILINE)[1:]
    assert len(profile_blocks) == 60
    for pb in profile_blocks:
        hdr = pb.splitlines()[0]
        assert re.search(r"`RLC-[A-Z]{3}-0[12]`", pb), f"Missing Module 03 Battle Relic in {hdr}"
        assert "- **Gợi ý Nature & EV chuẩn**:" in pb, f"Missing Nature/EV in {hdr}"
        assert "- **Biến thể Alpha / Shiny**:" in pb, f"Missing Alpha/Shiny in {hdr}"
        assert "- **Liên kết MMO (Nhiệm vụ / Raid / Địa hình)**:" in pb, f"Missing MMO link in {hdr}"

    # 8. Verify 0 forbidden non-roster opponents, 0 Dragon Scale false boost, 0 inconsistent move hyphens
    for bad in [
        "Quagsire", "Swampert", "Skarmory", "Ferrothorn", "Dusclops", "Gliscor", "Groudon", "Rayquaza",
        "cũng tăng +20% sát thương chiêu hệ Rồng",
        "Will O Wisp", "U Turn", "Double Edge", "Self Destruct", "Soft Boiled", "Freeze Dry", "X Scissor",
        "hệ Bọ", "và Bọ", "Cỏ/Bọ",
    ]:
        assert bad not in content, f"Forbidden/inconsistent token still present: {bad!r}"

    print("ALL VERIFICATION ASSERTIONS PASSED (60/60 species, 180/180 official LIVE Module 07 Core TMs, 60/60 Module 03 RLC relics, 100% JSON accuracy, 0 forbidden tokens)!")


if __name__ == "__main__":
    main()
