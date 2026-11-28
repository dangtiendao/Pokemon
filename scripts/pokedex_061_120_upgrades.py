"""Upgraded cross-module data for Pokédex Part 2 (#061 Poliwhirl -> #120 Staryu).

Synchronizes 100% with LIVE files:
  - docs/plan/data/*.json (pokemon_roster, moves_database, abilities_database, types_18)
  - 01_storyline_canon.md & 02_quests_and_events.md (MQ/SQ, BFS-01..BFS-08, Fighting Dojo note)
  - 03_types_and_elemental_gear.md (36 Battle Relics RLC-XXX-01/02, 6 Boss Raid 5★, 18 Outfits, 18 Type Vi names)
  - 04_pokedex_001_060.md (5-tier Rarity mapping, Nature/EV, Alpha/Shiny conventions)
  - 06_pokedex_121_181.md (Linking Cord unified across Parts 1-3)
  - 07_moves_tms_and_abilities.md (60 Core TMs unified 01/02/07 codes, Snowscape power=0, BFS-01..BFS-08, TM28 Dig)
"""

from __future__ import annotations

from typing import Any

# Official 60 Core TMs from LIVE 07_moves_tms_and_abilities.md Section 2.1 (unified 01/02/07 codes)
OFFICIAL_TM_CODES: dict[str, str] = {
    "rock-tomb": "TM39",
    "water-pulse": "TM03",
    "shock-wave": "TM34",
    "giga-drain": "TM19",
    "sludge-bomb": "TM36",
    "toxic": "TM06",
    "calm-mind": "TM04",
    "fire-blast": "TM38",
    "earthquake": "TM26",
    "protect": "TM17",
    "substitute": "TM90",
    "light-screen": "TM16",
    "reflect": "TM33",
    "sunny-day": "TM11",
    "rain-dance": "TM18",
    "sandstorm": "TM37",
    "snowscape": "TM07B",
    "thunder-wave": "TM73",
    "will-o-wisp": "TM61",
    "thunderbolt": "TM24",
    "ice-beam": "TM13",
    "flamethrower": "TM35",
    "energy-ball": "TM53",
    "dazzling-gleam": "TM99",
    "false-swipe": "TM54",
    "bullet-seed": "TM09",
    "dig": "TM28",
    "brick-break": "TM31",
    "taunt": "TM12",
    "knock-off": "TM46",
    "shadow-ball": "TM30",
    "aerial-ace": "TM40",
    "drain-punch": "TM60",
    "stealth-rock": "TM76",
    "overheat": "TM50",
    "dragon-claw": "TM02",
    "trick-room": "TM92",
    "flash-cannon": "TM91",
    "rock-slide": "TM80",
    "psychic": "TM29",
    "u-turn": "TM89",
    "dark-pulse": "TM97",
    "x-scissor": "TM81",
    "close-combat": "TM105",
    "freeze-dry": "TM106",
    "heat-wave": "TM107",
    "volt-switch": "TM72",
    "scald": "TM55",
    "dragon-pulse": "TM59",
    "play-rough": "TM95",
    "nasty-plot": "TM63",
    "iron-head": "TM74",
    "earth-power": "TM110",
    "moonblast": "TM111",
    "brave-bird": "TM112",
    "sludge-wave": "TM34B",
    "draco-meteor": "TM113",
    "swords-dance": "TM75",
    "body-press": "TM88",
    "hex": "TM77",
}

# Canonical hyphenated English move display names (unified across tables and prose)
MOVE_DISPLAY_OVERRIDE: dict[str, str] = {
    "will-o-wisp": "Will-O-Wisp",
    "u-turn": "U-turn",
    "double-edge": "Double-Edge",
    "self-destruct": "Self-Destruct",
    "soft-boiled": "Soft-Boiled",
    "freeze-dry": "Freeze-Dry",
    "x-scissor": "X-Scissor",
    "lock-on": "Lock-On",
    "mud-slap": "Mud-Slap",
    "power-up-punch": "Power-Up Punch",
    "wake-up-slap": "Wake-Up Slap",
    "baby-doll-eyes": "Baby-Doll Eyes",
}

# Extra move effects for newly added official TMs
EXTRA_MOVE_EFFECT_VI: dict[str, str] = {
    "aerial-ace": "Sát thương hệ Bay 60 không bao giờ trượt (bỏ qua chỉ số Né tránh).",
    "freeze-dry": "Sát thương Băng 70 đặc biệt gây siêu khắc 2× lên chính hệ Nước (4× lên Gyarados/Kingdra).",
    "iron-head": "Sát thương Vật lý hệ Thép 80; có 30% tỷ lệ khiến mục tiêu Khựng (Flinch).",
    "play-rough": "Sát thương Vật lý hệ Tiên 90; có 10% tỷ lệ hạ -1 bậc ATK mục tiêu.",
    "x-scissor": "Sát thương Vật lý hệ Côn Trùng 80 chuẩn xác 100%, phủ hệ Cỏ, Tâm Linh và Bóng Tối.",
}

# Upgraded per-species overrides for ALL 60 Pokémon (#061 -> #120)
SPECIES_UPGRADES: dict[int, dict[str, Any]] = {
    61: {
        "nature_ev": "`Jolly` (+SPD/-SpA) cho bộ `Belly Drum` hoặc `Timid` (+SPD/-ATK) cho bộ Đặc biệt; EV: `252 ATK / 252 SPD / 4 HP` (hoặc `252 SpA / 252 SPD / 4 HP`).",
        "alpha_shiny": "**Alpha**: 2% gặp Alpha Lv.32–36 tại hồ nước Route 25 / Cerulean City khi Trời Mưa (tối thiểu 3 IV 31, sẵn `TM55 Scald`); **Shiny**: tông xanh lam sáng đặc trưng (1/4096 → 1/512 khi Catch Combo ≥ 31).",
        "mmo_links": "Nhiệm vụ `SQ-16` (Trade #2 Cerulean City: đổi Poliwhirl lấy Jynx *Zynx* Lv.25) & `SQ-18` (tiến hóa `#186 Politoed` qua `Linking Cord` + `King's Rock`); hỗ trợ kích hoạt Kỹ năng Địa hình Đồng hành `BFS-05 Surf` & `BFS-07 Waterfall` (Module `02` & `07`, không chiếm ô chiêu).",
        "tm_moves": [
            ("scald", "STAB Đặc biệt hệ Nước 80 chuẩn xác 100% kèm 30% gây Bỏng — thay thế hoàn toàn nhu cầu dùng `Surf` làm chiêu chiến đấu (lướt sóng ngoài bản đồ đã tách sang `BFS-05 Surf`)."),
            ("ice-beam", "Phủ hệ hoàn hảo để trừng phạt Pokémon hệ Cỏ và Rồng cản đường."),
            ("earthquake", "Sát thương Đất 100 cực mạnh phủ hệ Điện và Độc, kết hợp bùng nổ với `Belly Drum`."),
        ],
        "tutor_moves": [
            ("waterfall", "TM Mở rộng (`TM98` tại `SQ-03`) / Tutor: STAB Vật lý hệ Nước 80 tối ưu cho bộ `Belly Drum` hoặc đội hình Mưa (vượt thác bản đồ dùng `BFS-07 Waterfall` không chiếm ô chiêu)."),
        ],
        "held_items": [
            "**`RLC-WAT-01` Abyssal Pearl Catalyst (*Trân Châu Hấp Thủy*)** — Bảo vật hệ Water (Module `03`): tăng **`+18%`** sát thương chiêu Nước, đồng thời hồi `5%` Max HP/lượt khi đánh trúng dưới thời tiết `Rain`.",
            "**Eviolite (Đá Tiến Hóa Giả)** — Tăng 1.5× DEF và SpD do còn tiến hóa tiếp được lên Poliwrath hoặc Politoed.",
            "**King's Rock (Vương Miện Vua)** — Vật phẩm cầm tay tiến hóa lên `#186 Politoed` (Trade hoặc `Linking Cord`) và bổ sung tỷ lệ gây Khựng khi đánh.",
        ],
    },
    62: {
        "nature_ev": "`Adamant` (+ATK/-SpA) cho bộ `Bulk Up` / `Swift Swim` hoặc `Impish` (+DEF/-SpA) cho tường Vật lý; EV: `252 HP / 252 ATK / 4 DEF` (hoặc `252 ATK / 252 SPD / 4 HP` dưới Mưa).",
        "alpha_shiny": "**Alpha**: 1% gặp Alpha Lv.52–56 tại hồ ngầm Cerulean Cave B1F khi Trời Mưa (tối thiểu 3 IV 31, sẵn `TM105 Close Combat`); **Shiny**: chuyển toàn thân sang sắc xanh lục rêu nổi bật.",
        "mmo_links": "Tương thích cao cho bộ Kỹ năng Địa hình Đồng hành `BFS-05 Surf`, `BFS-06 Strength`, `BFS-03 Rock Smash` và `BFS-07 Waterfall` (Module `02` & `07`, không chiếm ô chiêu); dùng nguyên liệu hệ Water/Fighting chế tạo Bộ Kình Ngư Triều Dâng / Bộ Võ Sư Cực Đạo (Module `03`).",
        "tm_moves": [
            ("scald", "STAB Nước 80 kèm 30% gây Bỏng khóa chặt đấu sĩ Vật lý cho bộ trụ sân `Bulk Up` + `Circle Throw`."),
            ("close-combat", "Đòn Giác Đấu chủ lực 120 chuẩn xác 100%, vượt trội hơn `Submission` có phản sát thương."),
            ("ice-beam", "Phủ hệ Cỏ, Bay và Rồng — giải quyết trực tiếp 2 điểm yếu lớn nhất của Poliwrath."),
        ],
        "tutor_moves": [
            ("liquidation", "TM Mở rộng (`TM94` tại `SQ-06`) / Tutor: STAB Vật lý hệ Nước 85 ổn định, có tỷ lệ giảm DEF mục tiêu cho bộ `Swift Swim` / `Bulk Up`."),
            ("ice-punch", "Chiêu Tutor/Egg: phủ hệ Cỏ, Bay và Rồng theo hướng Vật lý."),
        ],
        "held_items": [
            "**`RLC-FIG-01` Iron-Will Knuckle Band (*Băng Tay Thiết Quyền*)** — Bảo vật hệ Fighting (Module `03`): tăng **`+16%`** sát thương chiêu Giác Đấu và giảm `25%` sát thương phản ngược (`Submission`).",
            "**`RLC-WAT-02` Tidebreaker Surge Shell (*Vỏ Sò Chống Xung Điện*)** — Bảo vật phòng thủ hệ Water (Module `03`): giảm **`35%`** sát thương đòn siêu khắc `Electric`/`Grass` đầu tiên mỗi trận và xóa debuff `SPD`.",
            "**Leftovers (Thức Ăn Thừa)** / **Assault Vest (Áo Giáp Xung Kích)** — Tối ưu hóa sức bền cho bộ `Bulk Up` + `Circle Throw` hoặc tường phòng thủ Đặc biệt.",
        ],
    },
    63: {
        "nature_ev": "`Timid` (+SPD/-ATK) hoặc `Modest` (+SpA/-ATK); EV: `252 SpA / 252 SPD / 4 SpD`.",
        "alpha_shiny": "**Alpha**: 2% gặp Alpha Lv.16–20 tại Route 24–25 vào Ban đêm (ít bỏ chạy hơn nếu bị khóa bằng `Mean Look`, sẵn `TM29 Psychic`); **Shiny**: lớp giáp vai và thân chuyển vàng nhạt ánh bạch kim.",
        "mmo_links": "Gắn liền khu vực `MQ-11` (đổi xu trực tiếp tại Celadon Game Corner trước khi thâm nhập Sào Huyệt Rocket) và `SQ-16` (Trade #1 Route 2: đổi Abra lấy Mr. Mime *Mimien* Lv.20 cầm `Light Clay`); kích hoạt `BFS-02 Flash` (Module `02` & `07`).",
        "tm_moves": [
            ("psychic", "Biến Abra thành pháo đài SpA 105 đánh thẳng sát thương STAB cực đau ngay từ đầu game."),
            ("shadow-ball", "Phủ hệ Ma và đối đầu trực diện các Pokémon hệ Tâm Linh khác."),
            ("dazzling-gleam", "Tiêu diệt Pokémon hệ Bóng Tối vốn miễn nhiễm hoàn toàn đòn Tâm Linh."),
        ],
        "held_items": [
            "**`RLC-PSY-01` Twisted Astral Spoon (*Thìa Niệm Lực Xoắn*)** — Bảo vật hệ Psychic (Module `03`): tăng **`+18%`** sát thương chiêu Tâm Linh (bỏ qua một nửa `Light Screen` khi đứng trên `Psychic Terrain`).",
            "**Focus Sash (Khăn Kiên Cường)** — Bảo toàn 1 HP trước mọi đòn đánh vì DEF của Abra chỉ là 15.",
            "**Exp. Share (Chia Sẻ Kinh Nghiệm)** — Vật phẩm huấn luyện ưu tiên để sớm chạm mốc tiến hóa Lv.16.",
        ],
    },
    64: {
        "nature_ev": "`Timid` (+SPD/-ATK) ưu tiên vượt tốc hoặc `Modest` (+SpA/-ATK); EV: `252 SpA / 252 SPD / 4 HP`.",
        "alpha_shiny": "**Alpha**: 2% gặp Alpha Lv.52–58 tại Cerulean Cave 1F–2F trong Sương mù (tối thiểu 3 IV 31, sẵn `TM30 Shadow Ball`); **Shiny**: thân vàng nhạt kèm vệt bụng ánh hồng nhạt.",
        "mmo_links": "Bước đệm trực tiếp tới tiến hóa cuối `#065 Alakazam` (Trade hoặc `Linking Cord`) và tham gia thử thách Đạo quán Saffron (Sabrina — `MQ-16`).",
        "tm_moves": [
            ("shadow-ball", "Phủ hệ Ma và Tâm Linh, ngăn bị các bức tường Psychic đối phương chặn đứng."),
            ("dazzling-gleam", "Khắc chế trực diện hệ Bóng Tối miễn nhiễm Psychic."),
            ("energy-ball", "Hạ gục các bức tường Nước/Đất nặng ký trong Roster 181 như Slowbro, Poliwrath, Rhydon hay Garchomp."),
        ],
        "held_items": [
            "**`RLC-PSY-01` Twisted Astral Spoon (*Thìa Niệm Lực Xoắn*)** — Bảo vật hệ Psychic (Module `03`): tăng **`+18%`** sát thương chiêu Tâm Linh.",
            "**Life Orb (Ngọc Sinh Mệnh)** — Tăng 1.3× toàn bộ sát thương mà không mất máu khi đi cùng `Magic Guard`.",
            "**Focus Sash (Khăn Kiên Cường)** / **`RLC-PSY-02` Mind-Mirror Aegis (*Lá Chắn Gương Tâm*)** — Giảm **`35%`** đòn siêu khắc `Dark`/`Ghost`/`Bug` lần đầu hoặc bảo toàn 1 HP trước đòn ưu tiên.",
        ],
    },
    65: {
        "nature_ev": "`Timid` (+SPD/-ATK) chuẩn giải đấu hoặc `Modest` (+SpA/-ATK); EV: `252 SpA / 252 SPD / 4 SpD`.",
        "alpha_shiny": "**Alpha**: 1% gặp Alpha Lv.65 tại Phòng Thí Nghiệm Hư Không Cerulean Cave B1F (mở khi mặc đủ 4 món *Bộ Tiên Tri Tinh Tú* ở Module `03`); **Shiny**: giáp ngực và đệm vai chuyển sắc tím hoa cà rực rỡ.",
        "mmo_links": "**Boss Raid 5★ hệ Psychic** (Module `03` Mục `4.1` & `5.1`): rơi Bản vẽ **Bộ Tiên Tri Tinh Tú (*Astral Seer Robes*)** và Bảo vật **`RLC-PSY-01 Twisted Astral Spoon`**; chủ lực của Sabrina (`MQ-16`), nhận `TM63 Nasty Plot` tại `SQ-25` (Module `02` & `07`) và hỗ trợ `BFS-02 Flash`.",
        "tm_moves": [
            ("nasty-plot", "Tăng thẳng +2 bậc SpA trong 1 lượt (mở khóa qua `SQ-25` theo Module `02` & `07`), biến Alakazam thành cỗ máy hủy diệt tức thì."),
            ("shadow-ball", "Phủ hệ Ma và Tâm Linh, đánh xuyên mọi đối thủ cùng hệ và hệ Ma."),
            ("dazzling-gleam", "Lựa chọn chính xác 100% để kết liễu hệ Bóng Tối và Rồng (Tyranitar, Absol, Umbreon, Garchomp)."),
        ],
        "tutor_moves": [
            ("focus-blast", "TM Mở rộng (`TM52` tại `MQ-22` Bruno) / Tutor: đòn Giác Đấu Đặc biệt 120 xuyên thủng tường Thép và Bóng Tối (`Tyranitar`, `Steelix`, `Blissey`)."),
        ],
        "held_items": [
            "**`RLC-PSY-01` Twisted Astral Spoon (*Thìa Niệm Lực Xoắn*)** — Bảo vật hệ Psychic (Module `03`, rơi từ chính Raid 5★ Alakazam): tăng **`+18%`** sát thương chiêu Tâm Linh và xuyên một nửa `Light Screen` trên `Psychic Terrain`.",
            "**Life Orb (Ngọc Sinh Mệnh)** / **Focus Sash (Khăn Kiên Cường)** — Hai lựa chọn chuẩn giải đấu cộng hưởng hoàn hảo cùng `Magic Guard`.",
            "**Alakazite (Đá Mega Alakazam)** — Kích hoạt hình thái Mega Alakazam ở giai đoạn Endgame.",
        ],
    },
    66: {
        "nature_ev": "`Adamant` (+ATK/-SpA) cho sức công phá tối đa hoặc `Brave` (+ATK/-SPD) trong `Trick Room`; EV: `252 HP / 252 ATK / 4 DEF`.",
        "alpha_shiny": "**Alpha**: 3% gặp Alpha Lv.22–28 tại Rock Tunnel 1F–B1F (tối thiểu 3 IV 31, sẵn `TM80 Rock Slide`); **Shiny**: màu da chuyển từ xanh lam xám sang xanh rêu nâu đậm.",
        "mmo_links": "Loài đồng hành tiêu biểu kích hoạt Kỹ năng Địa hình Đồng hành `BFS-03 Rock Smash` (Module `02` & `07`, không chiếm ô chiêu); xuất hiện trong thử thách Võ đường `SQ-10`.",
        "tm_moves": [
            ("earthquake", "Phủ hệ Độc và Điện cực mạnh, xử lý nhanh các Pokémon hệ Poison vốn kháng Giác Đấu."),
            ("rock-slide", "Khắc chế trực diện hệ Bay (Flying) — thiên địch lớn nhất của Machop."),
            ("drain-punch", "STAB Giác Đấu 75 hút 50% sát thương hồi máu (nhận tại `SQ-10`), tăng mạnh sức trụ sân trước khi tiến hóa (không trùng bảng chiêu lên cấp JSON)."),
        ],
        "tutor_moves": [
            ("ice-punch", "Chiêu Tutor/Egg: đòn đấm Băng 75 phủ hệ Bay, Đất và Rồng."),
            ("facade", "Chiêu Tutor: đạt 140 sức mạnh khi kích hoạt `Guts`, xuyên thủng tường kháng Giác Đấu."),
        ],
        "held_items": [
            "**`RLC-FIG-01` Iron-Will Knuckle Band (*Băng Tay Thiết Quyền*)** — Bảo vật hệ Fighting (Module `03`): tăng **`+16%`** sát thương chiêu Giác Đấu và giảm `25%` sát thương phản ngược.",
            "**Eviolite (Đá Tiến Hóa Giả)** — Gia cố phòng thủ 50/35 lên mức chịu đòn tốt hơn nhiều.",
            "**Muscle Band (Băng Cơ Bắp)** — Tăng 10% cho toàn bộ chiêu thức Vật lý phủ hệ.",
        ],
    },
    67: {
        "nature_ev": "`Adamant` (+ATK/-SpA) cho lối đánh `Guts`/`No Guard` hoặc `Impish` (+DEF/-SpA) khi cầm `Eviolite`; EV: `252 HP / 252 ATK / 4 SpD`.",
        "alpha_shiny": "**Alpha**: 2% gặp Alpha Lv.46–52 tại Victory Road 1F–3F (tối thiểu 3 IV 31, sẵn `TM26 Earthquake`); **Shiny**: thân chuyển sang tông xanh lục sáng rực kiểu chiến binh.",
        "mmo_links": "Kích hoạt `BFS-03 Rock Smash` & `BFS-06 Strength` (Module `02` & `07`); góp mặt trong đội hình Đệ Tử Đai Đen của nhiệm vụ `SQ-10` Võ đường Saffron.",
        "tm_moves": [
            ("rock-slide", "Phủ hệ Bay và có 30% tỷ lệ gây Khựng (100% chính xác cùng `No Guard`)."),
            ("earthquake", "Đánh sập hệ Độc và Thép nặng giáp."),
            ("drain-punch", "Vừa tung STAB Giác Đấu 75 vừa hồi 50% sát thương gây ra, cực bền khi đi kèm `Eviolite` (không trùng bảng chiêu lên cấp JSON của Machoke)."),
        ],
        "tutor_moves": [
            ("fire-punch", "Chiêu Tutor/Egg: xử lý nhanh tường hệ Côn Trùng/Thép (`Scizor`) và hệ Cỏ (`Tangrowth`)."),
            ("ice-punch", "Chiêu Tutor/Egg: phủ hệ Bay, Đất và Rồng."),
        ],
        "held_items": [
            "**`RLC-FIG-01` Iron-Will Knuckle Band (*Băng Tay Thiết Quyền*)** — Bảo vật hệ Fighting (Module `03`): tăng **`+16%`** sát thương Giác Đấu và giảm `25%` sát thương phản ngược.",
            "**Eviolite (Đá Tiến Hóa Giả)** — Nâng DEF/SpD lên 1.5×, cực mạnh nếu chưa tiến hóa lên Machamp.",
            "**Flame Orb (Cầu Lửa)** — Tự kích hoạt Nội tại `Guts` (+50% ATK) để dứt điểm mọi tường phòng thủ.",
        ],
    },
    68: {
        "nature_ev": "`Adamant` (+ATK/-SpA) chuẩn phá tường hoặc `Brave` (+ATK/-SPD) trong `Trick Room`; EV: `252 HP / 252 ATK / 4 SpD` (hoặc `164 HP / 252 ATK / 92 SPD` vượt tường chậm).",
        "alpha_shiny": "**Alpha**: 1% gặp Alpha Lv.64 tại Đỉnh Thử Thách Chiến Thần (mở khi mặc đủ 4 món *Bộ Võ Sư Cực Đạo* ở Module `03`) hoặc Cerulean Cave B1F; **Shiny**: toàn thân chuyển màu xanh lá đậm biểu tượng.",
        "mmo_links": "**Boss Raid 5★ hệ Fighting** (Module `03` Mục `4.1` & `5.1`): rơi Bản vẽ **Bộ Võ Sư Cực Đạo (*Grandmaster Dojo Gi*)** và Bảo vật **`RLC-FIG-02 Zen Counter Sash`**; chủ lực của Tứ Đại Thiên Vương Bruno (`01_storyline_canon.md` / `MQ-22`) và kích hoạt `BFS-06 Strength` / `BFS-03 Rock Smash` (Module `02` & `07`).",
        "tm_moves": [
            ("rock-slide", "Đạt độ chính xác 100% với `No Guard`, đánh lan Đấu Đôi 2v2 kèm 30% Khựng, diệt gọn hệ Bay."),
            ("earthquake", "Sát thương Đất 100 phá sập tường Độc, Điện và Thép không miễn nhiễm."),
            ("protect", "Chiêu ưu tiên +4 giúp kích hoạt an toàn `Flame Orb` cho Nội tại `Guts` ngay lượt 1 và kiểm soát nhịp trong Đấu Đôi 2v2."),
        ],
        "tutor_moves": [
            ("stone-edge", "TM Mở rộng (`TM71` tại `MQ-29`) / Tutor: đòn Đá 100 sức mạnh đánh trúng 100% tuyệt đối khi đi cùng `No Guard`."),
            ("ice-punch", "Chiêu Tutor/Egg: phủ hệ Bay, Đất và Rồng; khắc chế hoàn toàn Garchomp, Dragonite và Aerodactyl."),
            ("facade", "Chiêu Tutor: đạt 140 sức mạnh kết hợp `Guts` + `Flame Orb`, xuyên thủng cả các tường kháng Giác Đấu."),
        ],
        "held_items": [
            "**`RLC-FIG-01` Iron-Will Knuckle Band (*Băng Tay Thiết Quyền*)** / **`RLC-FIG-02` Zen Counter Sash (*Đai Thiền Hóa Giải*)** — Bảo vật hệ Fighting (Module `03`, `RLC-FIG-02` rơi từ chính Raid 5★ Machamp): tăng **`+16%`** chiêu Fighting hoặc giảm **`35%`** đòn siêu khắc `Fairy`/`Psychic`/`Flying` đầu tiên và chống `Flinch`.",
            "**Flame Orb (Cầu Lửa)** — Kích hoạt `Guts` liên tục, đồng thời miễn nhiễm mọi trạng thái bất lợi khác như Ngủ/Tê liệt.",
            "**Assault Vest (Áo Giáp Xung Kích)** — Tối ưu hóa bộ 4 chiêu tấn công với `No Guard` + `Dynamic Punch` + `Drain Punch`.",
        ],
    },
    69: {
        "nature_ev": "`Modest` (+SpA/-ATK) cho lối Đặc biệt hoặc `Naive` (+SPD/-SpD) cho lối Hỗn hợp dưới Nắng; EV: `252 SpA / 252 SPD / 4 ATK`.",
        "alpha_shiny": "**Alpha**: 3% gặp Alpha Lv.20–26 tại Route 24–25 dưới Trời Nắng (tối thiểu 3 IV 31, sẵn `TM19 Giga Drain`); **Shiny**: lá xanh đổi sang sắc xanh chanh ánh vàng nổi bật.",
        "mmo_links": "Tương thích `BFS-01 Cut` (Module `02` & `07`); nguyên liệu thảo mộc dùng chế tạo **Bộ Hiền Giả Rừng Xanh** (Module `03`).",
        "tm_moves": [
            ("sludge-bomb", "STAB Đặc biệt hệ Độc 90 mạnh mẽ sớm hơn hẳn mốc học chiêu tự nhiên."),
            ("giga-drain", "Vừa gây sát thương Cỏ ổn định vừa hút máu bù lại lượng HP 50 ít ỏi."),
            ("sunny-day", "Chủ động gọi Nắng gắt 5 lượt, nhân đôi tốc độ `Chlorophyll` và đẩy `Growth` lên +2/+2."),
        ],
        "tutor_moves": [
            ("solar-beam", "TM Mở rộng (`TM22` tại Pokémon Mansion) / Tutor: đòn Cỏ 120 bắn tức thì không cần tụ lực dưới trời Nắng."),
        ],
        "held_items": [
            "**`RLC-GRA-01` Verdant Seed Amplifier (*Hạt Giống Khuếch Đại Sinh Khí*)** — Bảo vật hệ Grass (Module `03`): tăng **`+15%`** sát thương chiêu Cỏ và cộng thêm `+15%` lượng HP hồi từ `Giga Drain`.",
            "**`RLC-POI-01` Viper Fang Distiller (*Nanh Độc Tinh Luyện*)** — Bảo vật hệ Poison (Module `03`): tăng **`+14%`** sát thương Độc và `+10%` tỷ lệ gây Độc (`Sludge Bomb` `30%` → `40%`).",
            "**Focus Sash (Khăn Kiên Cường)** — Đảm bảo tung thành công `Sleep Powder` dù phòng thủ mỏng.",
        ],
    },
    70: {
        "nature_ev": "`Naive` (+SPD/-SpD) hoặc `Rash` (+SpA/-SpD) cho lối công hỗn hợp ATK 90 / SpA 85; EV: `252 SpA / 252 SPD / 4 ATK`.",
        "alpha_shiny": "**Alpha**: 2% gặp Alpha Lv.38–44 tại Route 14–15 khi Trời Nắng gắt (tối thiểu 3 IV 31, sẵn `TM36 Sludge Bomb`); **Shiny**: thân chuyển sang sắc xanh mạ non kèm môi cam sáng.",
        "mmo_links": "Hỗ trợ `BFS-01 Cut` (Module `02` & `07`); dùng mảnh tinh thể Cỏ/Độc nâng cấp Bộ Hiền Giả Rừng Xanh (Module `03`).",
        "tm_moves": [
            ("sludge-bomb", "STAB Độc 90 với 30% gây Nhiễm Độc, ổn định cho cả chiến dịch."),
            ("giga-drain", "Hồi phục máu trực tiếp khi đối đầu hệ Nước và Đất."),
            ("sunny-day", "Tự kích hoạt `Chlorophyll` nhân đôi tốc độ và nâng cấp `Growth` lên +2/+2."),
        ],
        "held_items": [
            "**`RLC-GRA-01` Verdant Seed Amplifier (*Hạt Giống Khuếch Đại Sinh Khí*)** — Bảo vật hệ Grass (Module `03`): tăng **`+15%`** sát thương chiêu Cỏ và `+15%` hút máu `Giga Drain`.",
            "**`RLC-POI-02` Miasma Regrowth Vial (*Lọ Huyết Thanh Tái Tạo*)** — Bảo vật phòng thủ hệ Poison (Module `03`): hồi `1/16` Max HP cuối mỗi lượt và giảm **`25%`** đòn siêu khắc `Ground`/`Psychic` đầu tiên khi HP > 75%.",
            "**Heat Rock (Đá Nhiệt)** — Kéo dài `Sunny Day` từ 5 lên 8 lượt cho đội hình Nắng.",
        ],
    },
    71: {
        "nature_ev": "`Naive` (+SPD/-SpD) / `Rash` (+SpA/-SpD) cho bộ Hỗn hợp `Growth` hoặc `Modest` (+SpA/-ATK) cho bộ Đặc biệt; EV: `4 ATK / 252 SpA / 252 SPD` (hoặc `252 ATK / 4 SpA / 252 SPD` cho `Swords Dance`).",
        "alpha_shiny": "**Alpha**: 1% gặp Alpha Lv.58 tại Thánh Địa Cổ Mộc (mở khi mặc 4 món *Bộ Hiền Giả Rừng Xanh* ở Module `03`) hoặc Cerulean Cave B1F; **Shiny**: thân xanh đậm hơn với viền miệng xanh lam sáng cực bắt mắt.",
        "mmo_links": "Mảnh ghép chủ lực đội hình Sun Team cùng Ninetales/Venusaur (Module `07`); hỗ trợ `BFS-01 Cut` (Module `02` & `07`).",
        "tm_moves": [
            ("energy-ball", "STAB Cỏ Đặc biệt 90 chuẩn xác 100%, không cần tụ lực và có tỷ lệ hạ -1 bậc SpD đối thủ."),
            ("giga-drain", "Hồi phục máu trực tiếp để bù đắp sát thương phản hồi từ `Life Orb`."),
            ("sunny-day", "Đảm bảo tự chủ thời tiết Nắng nếu đồng minh gọi Nắng (Ninetales/Charizard) đã rời sân."),
        ],
        "tutor_moves": [
            ("solar-beam", "TM Mở rộng (`TM22` tại Pokémon Mansion) / Tutor: đòn Cỏ 120 bắn ngay lập tức không cần tụ lực dưới trời Nắng."),
        ],
        "held_items": [
            "**`RLC-GRA-01` Verdant Seed Amplifier (*Hạt Giống Khuếch Đại Sinh Khí*)** / **`RLC-POI-01` Viper Fang Distiller (*Nanh Độc Tinh Luyện*)** — Bảo vật hệ Grass/Poison (Module `03`): tăng **`+15%`** chiêu Cỏ (`+15%` hồi `Giga Drain`) hoặc **`+14%`** chiêu Độc (`+10%` tỷ lệ gây Độc).",
            "**Life Orb (Ngọc Sinh Mệnh)** — Cường hóa đồng thời cả đòn Vật lý lẫn Đặc biệt cho lối đánh hỗn hợp.",
            "**`RLC-POI-02` Miasma Regrowth Vial (*Lọ Huyết Thanh Tái Tạo*)** — Hồi `1/16` HP/lượt và giảm `25%` đòn siêu khắc `Ground`/`Psychic` đầu tiên cho bộ `Sleep Powder` + `Growth`.",
        ],
    },
    72: {
        "nature_ev": "`Calm` (+SpD/-ATK) cho lá chắn Đặc biệt hoặc `Timid` (+SPD/-ATK) rải bẫy nhanh; EV: `252 HP / 4 DEF / 252 SpD`.",
        "alpha_shiny": "**Alpha**: 3% gặp Alpha Lv.28–36 trên tuyến biển Route 19–20 khi Trời Mưa (tối thiểu 3 IV 31, sẵn `TM55 Scald`); **Shiny**: hai viên ngọc đỏ trên đầu biến thành ngọc xanh lục bảo và thân tím nhạt.",
        "mmo_links": "Loài phổ biến dọc tuyến biển mở khóa sau `MQ-17` (`BFS-05 Surf`); tương thích `BFS-08 Dive & Whirlpool` (Module `02` & `07`).",
        "tm_moves": [
            ("scald", "STAB Nước 80 kèm 30% gây Bỏng, che lấp hoàn hảo điểm yếu DEF 35 của Tentacool."),
            ("ice-beam", "Phủ hệ Cỏ, Bay và Rồng trên tuyến biển."),
            ("sludge-bomb", "STAB Đặc biệt hệ Độc mạnh mẽ sớm hơn mốc Lv.44 của `Sludge Wave`."),
        ],
        "held_items": [
            "**`RLC-POI-02` Miasma Regrowth Vial (*Lọ Huyết Thanh Tái Tạo*)** — Bảo vật phòng thủ hệ Poison (Module `03`): hồi `1/16` Max HP cuối mỗi lượt và giảm **`25%`** sát thương đòn siêu khắc `Ground`/`Psychic` đầu tiên khi HP > 75%.",
            "**`RLC-WAT-01` Abyssal Pearl Catalyst (*Trân Châu Hấp Thủy*)** — Bảo vật hệ Water (Module `03`): tăng **`+18%`** sát thương chiêu Nước và hồi `5%` HP/lượt dưới `Rain`.",
            "**Eviolite (Đá Tiến Hóa Giả)** — Đẩy SpD 100 lên ngưỡng phòng thủ Đặc biệt siêu cứng.",
        ],
    },
    73: {
        "nature_ev": "`Timid` (+SPD/-ATK) tận dụng SPD 100 kiểm soát bẫy hoặc `Calm` (+SpD/-ATK) tối đa tường Đặc biệt; EV: `252 HP / 112 DEF / 144 SPD` (hoặc `252 HP / 4 SpA / 252 SpD`).",
        "alpha_shiny": "**Alpha**: 2% gặp Alpha Lv.48–55 tại Rãnh Biển Quần Đảo Seafoam (mở khi mặc 4 món *Bộ Kình Ngư Triều Dâng* ở Module `03`); **Shiny**: ngọc đầu xanh lục bảo và xúc tu ánh tím đậm.",
        "mmo_links": "Tương thích `BFS-05 Surf` & `BFS-08 Dive & Whirlpool` (Module `02` & `07`, không chiếm ô chiêu); dùng săn nguyên liệu hệ Water/Poison cho Bộ Kình Ngư Triều Dâng & Bộ Giả Kim Độc Vụ (Module `03`).",
        "tm_moves": [
            ("scald", "Chiêu trấn phái của Tentacruel: 30% gây Bỏng giúp bảo vệ chỉ số DEF 65 tương đối thấp."),
            ("ice-beam", "Phủ hệ Cỏ, Rồng và Bay; ngăn Pokémon hệ Cỏ vào sân miễn phí."),
            ("knock-off", "Tước bỏ vĩnh viễn vật phẩm của tường phòng thủ địch và trừng phạt hệ Tâm Linh/Ma đổi vào sân."),
        ],
        "tutor_moves": [
            ("flip-turn", "Chiêu Tutor/Egg: đòn Nước Vật lý 60 tạo nhịp rút lui chiến thuật, tận dụng SPD 100 để xoay tua đội hình an toàn."),
            ("rapid-spin", "Chiêu Egg Move: dọn sạch toàn bộ bẫy sân (`Stealth Rock`/`Spikes`) và tăng +1 bậc SPD."),
        ],
        "held_items": [
            "**`RLC-POI-02` Miasma Regrowth Vial (*Lọ Huyết Thanh Tái Tạo*)** — Bảo vật phòng thủ hệ Poison (Module `03`): hồi `1/16` Max HP/lượt và giảm **`25%`** đòn `Ground`/`Psychic` đầu tiên khi HP > 75%.",
            "**`RLC-WAT-01` Abyssal Pearl Catalyst (*Trân Châu Hấp Thủy*)** — Bảo vật hệ Water (Module `03`): tăng **`+18%`** sát thương Nước (hồi `5%` HP/lượt dưới `Rain`) cho lối đánh tốc độ.",
            "**`RLC-FLY-02` Cloudstep Hazard Boots (*Ủng Vân Bộ Xuyên Bẫy*)** — Bảo vật chiến thuật (Module `03`): miễn nhiễm hoàn toàn 4 loại Bẫy Sân khi ra vào sân liên tục.",
        ],
    },
    74: {
        "nature_ev": "`Adamant` (+ATK/-SpA) cho bộ tấn công `Sturdy`/`Rock Head` hoặc `Impish` (+DEF/-SpA) cho tường Vật lý; EV: `252 HP / 252 ATK / 4 DEF`.",
        "alpha_shiny": "**Alpha**: 3% gặp Alpha Lv.16–22 tại Mt. Moon B2F / Rock Tunnel (tối thiểu 3 IV 31, sẵn `TM88 Body Press`); **Shiny**: chuyển toàn thân sang sắc vàng đồng kim loại lấp lánh.",
        "mmo_links": "Tương thích `BFS-03 Rock Smash` (mở khóa tại `MQ-05` Mt. Moon — Module `02` & `07`); đại diện tiêu biểu của Gym 1 Pewter (Brock — `MQ-04`).",
        "tm_moves": [
            ("brick-break", "Phá tường `Reflect`/`Light Screen`/`Aurora Veil` và hạ các Pokémon hệ Đá/Thép đối phương."),
            ("body-press", "Tận dụng chỉ số DEF 100 cực cao ngay từ cấp 1 để tung đòn Giác Đấu 80 sức mạnh (không trùng bảng chiêu lên cấp JSON)."),
            ("rock-tomb", "Thưởng Gym 1 Pewter (`MQ-04`): học sớm để làm chậm đối thủ và phủ hệ Bay/Lửa trước khi đạt mốc `Rock Slide` Lv.21."),
        ],
        "tutor_moves": [
            ("fire-punch", "Chiêu Tutor/Egg: bất ngờ tiêu diệt hệ Cỏ (điểm yếu 4×) và hệ Thép khi dự đoán địch đổi sân."),
        ],
        "held_items": [
            "**`RLC-ROC-01` Meteorite Edge Stone (*Thiên Thạch Mài Sắc*)** / **`RLC-GRO-01` Tectonic Silt Core (*Lõi Địa Chấn Hoàng Thổ*)** — Bảo vật hệ Rock/Ground (Module `03`): tăng **`+14%`** chiêu Đá kèm `+8%` độ chính xác (`Rock Slide` 90% → 98%, `Stone Edge` 80% → 88%) hoặc **`+18%`** chiêu Đất.",
            "**Eviolite (Đá Tiến Hóa Giả)** — Biến Geodude thành khối bê tông DEF 150 cực kỳ lỳ đòn.",
            "**Focus Sash (Khăn Kiên Cường)** — Dành cho bản dùng `Rock Head` thay vì `Sturdy`.",
        ],
    },
    75: {
        "nature_ev": "`Adamant` (+ATK/-SpA) hoặc `Impish` (+DEF/-SpA) cho bộ `Body Press` + `Eviolite`; EV: `252 HP / 252 ATK / 4 DEF`.",
        "alpha_shiny": "**Alpha**: 2% gặp Alpha Lv.42–48 tại Victory Road 1F–3F (tối thiểu 3 IV 31, sẵn `TM88 Body Press`); **Shiny**: lớp đá chuyển sang sắc cam đất nung đậm.",
        "mmo_links": "Tương thích `BFS-03 Rock Smash` & `BFS-06 Strength` (Module `02` & `07`); cảnh báo sử dụng Pokémon có `Damp` khi săn Shiny/Alpha tránh tự nổ `Explosion`.",
        "tm_moves": [
            ("body-press", "Tận dụng chỉ số DEF 115 cực cao để tung đòn Giác Đấu 80 uy lực bất ngờ."),
            ("brick-break", "Phá sạch màn chắn `Reflect`/`Light Screen` và đánh gục hệ Thép/Thường/Băng."),
            ("protect", "Thăm dò đòn 4× Nước/Cỏ của đối phương trong Đấu Đôi 2v2 trước khi tung `Earthquake` hoặc `Explosion`."),
        ],
        "tutor_moves": [
            ("superpower", "Chiêu Tutor: đòn Giác Đấu 120 phá vỡ tường hệ Thường/Thép hạng nặng."),
            ("fire-punch", "Chiêu Tutor/Egg: phủ hệ Cỏ và Thép, trừng phạt kẻ định đổi vào sân chặn `Earthquake`."),
        ],
        "held_items": [
            "**`RLC-ROC-01` Meteorite Edge Stone (*Thiên Thạch Mài Sắc*)** — Bảo vật hệ Rock (Module `03`): tăng **`+14%`** sát thương Đá và `+8%` độ chính xác (`Stone Edge` 80% → 88%).",
            "**Eviolite (Đá Tiến Hóa Giả)** — Nâng DEF 115 lên tương đương pháo đài siêu cấp.",
            "**Custap Berry (Quả Custap)** / **`RLC-ROC-02` Monolith Bracing Plate (*Tấm Cố Định Cự Thạch*)** — Ưu tiên nổ `Explosion` khi `Sturdy` đưa HP về 1 hoặc giảm **`35%`** đòn siêu khắc đầu tiên.",
        ],
    },
    76: {
        "nature_ev": "`Adamant` (+ATK/-SpA) cho bộ `Weakness Policy` / `Choice Band` hoặc `Jolly` (+SPD/-SpA) cho bộ `Rock Polish`; EV: `4 HP / 252 ATK / 252 SPD` (hoặc `252 HP / 252 ATK / 4 DEF`).",
        "alpha_shiny": "**Alpha**: 1% gặp Alpha Lv.62–65 tại Mỏ Pha Lê Ngầm Mt. Moon (mở khi mặc 4 món *Bộ Thợ Mỏ Cự Thạch* ở Module `03`) hoặc Cerulean Cave B1F; **Shiny**: vỏ đá chuyển màu vàng nâu ánh đồng sáng.",
        "mmo_links": "1 trong 4 chuỗi Tiến hóa Trade kinh điển (dùng `Linking Cord`); kích hoạt `BFS-03 Rock Smash` & `BFS-06 Strength` (Module `02` & `07`); tương thích trang sức `COS-ROC-01 Meteorite Crown Crest` (Module `03`).",
        "tm_moves": [
            ("body-press", "Biến chỉ số DEF 130 thành nguồn sát thương Giác Đấu 80 cực đau mà không bị giảm lực do `Burn`."),
            ("brick-break", "Đập tan mọi lá chắn `Reflect`/`Light Screen`/`Aurora Veil` và đánh sập tường Thép/Băng."),
            ("iron-head", "Đòn Thép Vật lý 80 phủ hệ Tiên và Băng kèm 30% tỷ lệ gây Khựng (hữu hiệu sau `Rock Polish`)."),
        ],
        "tutor_moves": [
            ("superpower", "Chiêu Tutor: sát thương Giác Đấu 120 đập tan các tường nặng như `Steelix`, `Snorlax` hay `Blissey`."),
            ("fire-punch", "Chiêu Tutor/Egg: phủ hệ Cỏ, Côn Trùng và Thép (đặc biệt hiệu quả trước `Tangrowth` và `Scizor`)."),
        ],
        "held_items": [
            "**`RLC-GRO-01` Tectonic Silt Core (*Lõi Địa Chấn Hoàng Thổ*)** / **`RLC-ROC-01` Meteorite Edge Stone (*Thiên Thạch Mài Sắc*)** — Bảo vật hệ Ground/Rock (Module `03`): tăng **`+18%`** chiêu Đất (xuyên giảm lực `Grassy Terrain` trong `Sandstorm`) hoặc **`+14%`** chiêu Đá kèm `+8%` chính xác.",
            "**Weakness Policy (Chính Sách Điểm Yếu)** / **`RLC-ROC-02` Monolith Bracing Plate (*Tấm Cố Định Cự Thạch*)** — Combo bùng nổ với `Sturdy` + `Rock Polish` hoặc giảm **`35%`** đòn siêu khắc đầu tiên (+1 DEF trong `Sandstorm`).",
            "**Choice Band (Băng Lựa Chọn)** — Đẩy ATK 120 lên ngưỡng đập vỡ gần như mọi tường không miễn nhiễm.",
        ],
    },
    77: {
        "nature_ev": "`Jolly` (+SPD/-SpA) ưu tiên SPD 90 hoặc `Adamant` (+ATK/-SpA); EV: `252 ATK / 252 SPD / 4 SpD`.",
        "alpha_shiny": "**Alpha**: 2% gặp Alpha Lv.36–40 tại Kindle Road / sườn Mt. Ember khi Trời Nắng (tối thiểu 3 IV 31, sẵn `TM61 Will-O-Wisp`); **Shiny**: bờm lửa chuyển sang sắc xanh lam rực cháy cực kỳ săn đón!",
        "mmo_links": "Gắn liền hành trình Quần đảo Sevii (Mt. Ember — `MQ-25` & `SQ-22`) và ấp trứng nhanh ×2 nhờ Nội tại Ẩn `Flame Body` (cộng dồn với `SQ-17` Daycare).",
        "tm_moves": [
            ("will-o-wisp", "Gây Bỏng (Burn) cắt 50% sát thương của đấu sĩ Vật lý đối phương để hỗ trợ cả đội."),
            ("flamethrower", "STAB Lửa Đặc biệt 90 chuẩn xác 100%, không mất máu phản hồi trong giai đoạn luyện cấp trước `Flare Blitz` Lv.55."),
            ("sunny-day", "Tự gọi Nắng gắt tăng 1.5× sát thương Lửa và giảm một nửa đòn hệ Nước khắc chế."),
        ],
        "tutor_moves": [
            ("wild-charge", "Chiêu Tutor/Move Reminder: đòn Điện Vật lý 90 hạ gục nhanh Pokémon hệ Nước đang chờ chặn hệ Lửa."),
            ("high-horsepower", "Chiêu Tutor/Egg: đòn Đất Vật lý 95 phủ hệ Đá, Lửa và Điện cực kỳ chính xác."),
        ],
        "held_items": [
            "**`RLC-FIR-01` Emberheart Cinder Core (*Lõi Hỏa Tâm Rực Cháy*)** — Bảo vật hệ Fire (Module `03`): tăng **`+15%`** sát thương chiêu Lửa và cộng thêm **`+5%`** xác suất gây `Burn`.",
            "**`RLC-FLY-02` Cloudstep Hazard Boots (*Ủng Vân Bộ Xuyên Bẫy*)** — Bảo vật chiến thuật (Module `03`): miễn nhiễm hoàn toàn 4 Bẫy Sân, xóa nỗi lo mất 25% HP vì `Stealth Rock`.",
            "**Eviolite (Đá Tiến Hóa Giả)** — Tăng sức trụ sân trước khi chạm mốc tiến hóa Lv.40.",
        ],
    },
    78: {
        "nature_ev": "`Jolly` (+SPD/-SpA) tối ưu mốc SPD 105 hoặc `Adamant` (+ATK/-SpA); EV: `252 ATK / 252 SPD / 4 SpD`.",
        "alpha_shiny": "**Alpha**: 1% gặp Alpha Lv.52–56 tại Lõi Hỏa Diệm Mt. Ember (mở khi mặc 4 món *Bộ Tiên Phong Dung Nham* ở Module `03`); **Shiny**: bờm lửa chuyển sắc xám bạc khói huyền ảo.",
        "mmo_links": "Nhân tố chủ lực khu vực Đảo Cinnabar (Gym 7 Blaine `MQ-19`) & `SQ-22` Mt. Ember; hỗ trợ ấp trứng ×2 cùng `Flame Body` tại `SQ-17` Daycare.",
        "tm_moves": [
            ("swords-dance", "Nhân đôi ATK (+2 bậc) kết hợp SPD 105 để quét sạch đội hình cuối trận."),
            ("play-rough", "Đòn Vật lý hệ Tiên 90 phủ hệ Rồng, Bóng Tối và Giác Đấu, cộng hưởng mạnh với `Swords Dance`."),
            ("will-o-wisp", "Khóa sức công phá của các tường/đấu sĩ Vật lý hệ Đá hoặc Đất nhảy vào chặn đường."),
        ],
        "tutor_moves": [
            ("wild-charge", "Chiêu Tutor/Move Reminder: phủ hệ Nước — khắc tinh số 1 của Rapidash."),
            ("high-horsepower", "Chiêu Tutor/Egg: đánh sập hệ Đá, Đất và Lửa khác với độ chính xác 95%."),
        ],
        "held_items": [
            "**`RLC-FIR-01` Emberheart Cinder Core (*Lõi Hỏa Tâm Rực Cháy*)** — Bảo vật hệ Fire (Module `03`): tăng **`+15%`** sát thương Lửa và `+5%` tỷ lệ gây `Burn` (không mất máu phản như Life Orb).",
            "**`RLC-FLY-02` Cloudstep Hazard Boots (*Ủng Vân Bộ Xuyên Bẫy*)** / **`RLC-FIR-02` Obsidian Steam Ward (*Hộ Phù Hắc Diện Kháng Thủy*)** — Miễn 4 Bẫy Sân hoặc giảm **`35%`** đòn `Water`/`Rock` đầu tiên.",
            "**Life Orb (Ngọc Sinh Mệnh)** — Tối đa hóa sát thương của bộ công phá `Flare Blitz` / `Play Rough` / `Megahorn`.",
        ],
    },
    79: {
        "nature_ev": "`Bold` (+DEF/-ATK) hoặc `Relaxed` (+DEF/-SPD) cho đội `Trick Room`; EV: `252 HP / 252 DEF / 4 SpD`.",
        "alpha_shiny": "**Alpha**: 2% gặp Alpha Lv.28–34 tại Seafoam Islands 1F–B2F (tối thiểu 3 IV 31, sẵn `TM55 Scald` và cơ hội mang `Regenerator`); **Shiny**: tông hồng chuyển sang tím oải hương nhạt tinh tế.",
        "mmo_links": "Tương thích `BFS-05 Surf` (Module `02` & `07`); gắn kết nghiên cứu sinh học hải đảo trong `SQ-24` (Module `02`).",
        "tm_moves": [
            ("scald", "STAB Nước 80 kèm 30% gây Bỏng, lý tưởng cho lối chơi phòng ngự câu giờ."),
            ("ice-beam", "Trừng phạt hệ Cỏ và Rồng muốn đổi vào sân."),
            ("trick-room", "Biến SPD 15 thành lợi thế đánh trước tuyệt đối trong 5 lượt."),
        ],
        "held_items": [
            "**Eviolite (Đá Tiến Hóa Giả)** — Nhân 1.5× DEF/SpD, kết hợp hoàn hảo với `Regenerator` + `Slack Off`.",
            "**`RLC-WAT-01` Abyssal Pearl Catalyst (*Trân Châu Hấp Thủy*)** / **`RLC-WAT-02` Tidebreaker Surge Shell (*Vỏ Sò Chống Xung Điện*)** — Bảo vật hệ Water (Module `03`): tăng **`+18%`** chiêu Nước (hồi 5% HP dưới Mưa) hoặc giảm **`35%`** đòn `Electric`/`Grass` đầu tiên.",
            "**King's Rock (Vương Miện Vua)** — Vật phẩm cầm tay cho nhánh tiến hóa canonical Slowking.",
        ],
    },
    80: {
        "nature_ev": "`Bold` (+DEF/-ATK) chuẩn tường Vật lý hoặc `Relaxed` (+DEF/-SPD) cho `Trick Room`; EV: `252 HP / 252 DEF / 4 SpD`.",
        "alpha_shiny": "**Alpha**: 1% gặp Alpha Lv.52–58 tại Seafoam Islands B4F / Cerulean Cave B1F (tối thiểu 3 IV 31, sẵn `TM55 Scald`); **Shiny**: thân hồng đổi sang sắc tím đậm quý phái và vỏ ốc ánh nâu vàng.",
        "mmo_links": "Liên kết `SQ-16` (tùy chọn Trade #4 Route 18 đổi Slowbro/Golduck lấy Lickitung *MARC*) và `SQ-24` (nghiên cứu Slowbro hải đảo tại Tanoby Trench); đồng hành xuất sắc cho `BFS-05 Surf` (Module `02` & `07`).",
        "tm_moves": [
            ("scald", "Chiêu chủ lực không thể thay thế: 30% gây Bỏng khóa chặt mọi đấu sĩ Vật lý."),
            ("ice-beam", "Phủ hệ Cỏ, Rồng và Bay; ngăn Dragonite hay Tangrowth thiết lập tự do."),
            ("calm-mind", "Biến Slowbro (đặc biệt Mega Slowbro) thành pháo đài bất tử quét sạch đội hình."),
        ],
        "held_items": [
            "**`RLC-WAT-02` Tidebreaker Surge Shell (*Vỏ Sò Chống Xung Điện*)** / **`RLC-PSY-02` Mind-Mirror Aegis (*Lá Chắn Gương Tâm*)** — Bảo vật phòng thủ hệ Water/Psychic (Module `03`): giảm **`35%`** sát thương đòn siêu khắc `Electric`/`Grass` hoặc `Dark`/`Ghost`/`Bug` đầu tiên mỗi trận.",
            "**Leftovers (Thức Ăn Thừa)** / **Rocky Helmet (Mũ Đá Gai)** — Hồi máu đều đặn hoặc trừng phạt nặng nề các đòn tiếp xúc.",
            "**`RLC-FLY-02` Cloudstep Hazard Boots (*Ủng Vân Bộ Xuyên Bẫy*)** / **Slowbronite (Đá Mega Slowbro)** — Miễn 4 Bẫy Sân khi xoay tua `Regenerator` hoặc kích hoạt Mega Slowbro ở Endgame.",
        ],
    },
    81: {
        "nature_ev": "`Modest` (+SpA/-ATK) tối đa hóa SpA 95 hoặc `Timid` (+SPD/-ATK); EV: `252 SpA / 252 SPD / 4 HP`.",
        "alpha_shiny": "**Alpha**: 3% gặp Alpha Lv.30–36 tại Power Plant (tối thiểu 3 IV 31, sẵn `TM72 Volt Switch`); **Shiny**: thân bạc ánh vàng đồng và đầu nam châm chuyển sang sắc đen kim loại.",
        "mmo_links": "Tiền thân trực tiếp của chuỗi nhiệm vụ `SQ-23` (*Mạng Lưới Từ Trường Nhà Máy Điện & Ánh Sáng Magnezone* — thưởng `TM72 Volt Switch` theo Module `02` & `07`); hỗ trợ `BFS-02 Flash` (Module `02` & `07`).",
        "tm_moves": [
            ("volt-switch", "STAB Điện rút lui tạo lợi thế xoay tua đội hình tuyệt vời (mở khóa tại `SQ-23`)."),
            ("reflect", "Gia cố DEF 70 để chặn đứng các đấu sĩ Vật lý (không trùng bảng chiêu lên cấp như `Light Screen` Lv.44)."),
            ("substitute", "Tạo hình nhân sau khi khóa mục tiêu hệ Thép bằng `Magnet Pull` để ra đòn an toàn."),
        ],
        "held_items": [
            "**`RLC-ELE-01` Magnetron Arc Coil (*Cuộn Từ Trường Cao Thế*)** — Bảo vật hệ Electric (Module `03`): tăng **`+16%`** sát thương chiêu Điện và cộng thêm **`+5%`** độ chính xác cho `Thunder` (`70%` → `75%` ngoài mưa).",
            "**`RLC-STE-02` Thermite-Proof Alloy Core (*Lõi Cách Nhiệt Chống Hỏa*)** / **Air Balloon (Khí Cầu)** — Giảm **`35%`** đòn siêu khắc `Ground`/`Fire`/`Fighting` lần đầu (chống `4× Ground`) hoặc miễn nhiễm Ground tạm thời.",
            "**Eviolite (Đá Tiến Hóa Giả)** — Nâng DEF 70 / SpD 55 lên ngưỡng chịu đòn ổn định.",
        ],
    },
    82: {
        "nature_ev": "`Timid` (+SPD/-ATK) cho bộ `Choice Scarf` (vượt tốc Magnezone!) hoặc `Modest` (+SpA/-ATK) cho bộ `Choice Specs` / `Analytic`; EV: `252 SpA / 252 SPD / 4 DEF`.",
        "alpha_shiny": "**Alpha**: 2% gặp Alpha Lv.50–56 tại Power Plant Sub-Core / Cerulean Cave 1F–2F (tối thiểu 3 IV 31, sẵn `TM72 Volt Switch`); **Shiny**: cụm 3 thân ánh vàng đồng với cực nam châm đen tuyền.",
        "mmo_links": "Nhân vật trung tâm của `SQ-23` (*Mạng Lưới Từ Trường Nhà Máy Điện & Ánh Sáng Magnezone* — lên cấp tại Phòng Lõi Từ Trường Power Plant để tiến hóa `#462 Magnezone` & nhận `TM72 Volt Switch`) và `SQ-18` (Module `02`); `#462 Magnezone` cũng là Boss Raid 5★ rơi Bản vẽ Bộ Kỹ Sư Xung Điện & Bộ Thiết Giáp Đúc Lò (Module `03`).",
        "tm_moves": [
            ("volt-switch", "Đòn STAB Điện rút lui giữ thế chủ động liên tục, mạnh hơn nữa với `Analytic`."),
            ("body-press", "Tận dụng DEF 95 để đấm gục các hệ Thép và Thường khắc chế bộ Điện-Thép."),
            ("substitute", "Tạo hình nhân sau khi bẫy đối thủ hệ Thép để thoải mái tung đòn."),
        ],
        "held_items": [
            "**`RLC-ELE-01` Magnetron Arc Coil (*Cuộn Từ Trường Cao Thế*)** / **`RLC-STE-01` Tempered Alloy Coat (*Lớp Phủ Hợp Kim Tôi Luyện*)** — Bảo vật hệ Electric/Steel (Module `03`): tăng **`+16%`** chiêu Điện (`+5%` Acc `Thunder`) hoặc **`+16%`** chiêu Thép (`Flash Cannon` hạ SpD `10%` → `15%`).",
            "**`RLC-STE-02` Thermite-Proof Alloy Core (*Lõi Cách Nhiệt Chống Hỏa*)** — Bảo vật phòng thủ hệ Steel (Module `03`): giảm **`35%`** sát thương đòn `4× Ground` hoặc `Fire`/`Fighting` đầu tiên và miễn `Burn`.",
            "**Choice Specs (Kính Lựa Chọn)** / **Eviolite (Đá Tiến Hóa Giả)** — Đẩy SpA 120 lên cực đại hoặc tận dụng trạng thái chưa tiến hóa lên Magnezone để tăng 1.5× DEF/SpD.",
        ],
    },
    83: {
        "nature_ev": "`Adamant` (+ATK/-SpA) tối đa sát thương Chí mạng 100% hoặc `Jolly` (+SPD/-SpA); EV: `252 ATK / 252 SPD / 4 HP`.",
        "alpha_shiny": "**Alpha**: 1% gặp Alpha Lv.32–36 cực hiếm tại đồng cỏ ven nước Route 12–13 vào Sáng sớm (tối thiểu 3 IV 31, cầm sẵn `Leek`); **Shiny**: bộ lông nâu chuyển sang tông hồng cam nhạt tinh tế.",
        "mmo_links": "Nhiệm vụ `SQ-16` (Trade #3 Vermilion City: đổi Spearow lấy Farfetch'd biệt danh *CH'DING* Lv.20 cầm sẵn `Leek`, hưởng ×1.5 EXP giao dịch vĩnh viễn); đồng hành tiện lợi bậc nhất kích hoạt đồng thời `BFS-01 Cut` & `BFS-04 Fly` (Module `02` & `07`, không chiếm ô chiêu).",
        "tm_moves": [
            ("close-combat", "Đòn Giác Đấu 120 xuyên thủng tường Đá và Thép vốn kháng cả Normal lẫn Flying."),
            ("u-turn", "Tạo nhịp xoay tua chiến thuật linh hoạt, rỉa máu hệ Tâm Linh và Bóng Tối."),
            ("substitute", "Tạo hình nhân chắn trạng thái bất lợi để thoải mái bật `Swords Dance` và xả đòn 100% chí mạng từ `Leek`."),
        ],
        "tutor_moves": [
            ("roost", "Chiêu Tutor/Egg: hồi phục 50% HP tức thì sau khi chịu sát thương phản hồi từ `Brave Bird`."),
        ],
        "held_items": [
            "**Leek (Củ Hành — Stick)** — Vật phẩm độc quyền của Farfetch'd (+2 bậc chí mạng, cốt lõi biến `Slash`/`Leaf Blade`/`Night Slash` thành 100% chí mạng!).",
            "**`RLC-FLY-01` Gale-Feather Crest (*Lông Vũ Cuồng Phong*)** — Bảo vật hệ Flying (Module `03`): tăng **`+16%`** sát thương chiêu Bay và `+5%` độ chính xác chiêu Bay có Acc < 100%.",
            "**`RLC-FLY-02` Cloudstep Hazard Boots (*Ủng Vân Bộ Xuyên Bẫy*)** / **Focus Sash (Khăn Kiên Cường)** — Miễn 4 Bẫy Sân hoặc đảm bảo thiết lập `Swords Dance` thành công.",
        ],
    },
    84: {
        "nature_ev": "`Jolly` (+SPD/-SpA) tận dụng SPD 75 sớm hoặc `Adamant` (+ATK/-SpA); EV: `252 ATK / 252 SPD / 4 HP`.",
        "alpha_shiny": "**Alpha**: 2% gặp Alpha Lv.28–34 tại Route 17 Cycling Road / Safari Zone Ban ngày (tối thiểu 3 IV 31, sẵn `TM40 Aerial Ace`); **Shiny**: bộ lông nâu chuyển thành xanh lá chanh tươi sáng.",
        "mmo_links": "Gắn liền khu vực Cycling Road & Safari Zone; săn nguyên liệu hệ Flying nâng cấp Bộ Không Kỵ Trường Phong (Module `03`).",
        "tm_moves": [
            ("brave-bird", "Nâng cấp sát thương STAB hệ Bay từ 80 lên 120 để kết liễu gọn mục tiêu (60 TM Cốt lõi `SQ-28` trong Module `07`)."),
            ("aerial-ace", "Chiêu STAB hệ Bay 60 không bao giờ trượt, ổn định đầu-giữa game trước khi học `Drill Peck` Lv.36."),
            ("protect", "Thăm dò đòn đánh tốc độ cao của địch và phối hợp chiến thuật Đấu Đôi."),
        ],
        "tutor_moves": [
            ("roost", "Chiêu Tutor/Egg: hồi phục 50% HP tức thì bù sát thương phản lực từ `Brave Bird`."),
            ("facade", "Chiêu Tutor: STAB Thường 140 sức mạnh phản đòn cực đau khi dính Tê liệt/Độc/Bỏng."),
        ],
        "held_items": [
            "**`RLC-FLY-01` Gale-Feather Crest (*Lông Vũ Cuồng Phong*)** — Bảo vật hệ Flying (Module `03`): tăng **`+16%`** sát thương chiêu Bay.",
            "**`RLC-NOR-01` Silk Resonance Crest (*Huy Hiệu Lụa Cộng Hưởng*)** — Bảo vật hệ Normal (Module `03`): tăng **`+18%`** sát thương chiêu Thường (`+20%` cho `Quick Attack` nhờ sức mạnh ≤ 60!).",
            "**Focus Sash (Khăn Kiên Cường)** — Kết hợp combo `Focus Sash` + `Endeavor` + `Quick Attack` cực kỳ lợi hại.",
        ],
    },
    85: {
        "nature_ev": "`Jolly` (+SPD/-SpA) vượt mốc tốc độ 110 hoặc `Adamant` (+ATK/-SpA); EV: `252 ATK / 252 SPD / 4 DEF`.",
        "alpha_shiny": "**Alpha**: 1% gặp Alpha Lv.48–54 tại Safari Zone Area 2 / Đảo Nổi Tầng Không (mở khi mặc 4 món *Bộ Không Kỵ Trường Phong* ở Module `03`); **Shiny**: chuyển toàn thân sang sắc xanh lục vàng rực.",
        "mmo_links": "Tương thích `BFS-04 Fly` (Module `02` & `07`, không chiếm ô chiêu); dùng săn nguyên liệu hệ Flying nâng cấp Bộ Không Kỵ Trường Phong (Module `03`).",
        "tm_moves": [
            ("brave-bird", "Chiêu STAB hệ Bay tối thượng 120 sức mạnh cho Dodrio (nằm trong 60 TM Cốt lõi Module `07`)."),
            ("knock-off", "Đánh rơi vật phẩm và tiêu diệt các Pokémon hệ Ma vốn miễn nhiễm Normal/Fighting."),
            ("taunt", "Tận dụng tốc độ SPD 110 khóa chặt tường phòng thủ và đối thủ đặt bẫy sân ngay từ lượt 1."),
        ],
        "tutor_moves": [
            ("roost", "Chiêu Tutor/Egg: hồi phục 50% HP để tiếp tục sử dụng `Brave Bird` nhiều lượt."),
            ("facade", "Chiêu Tutor: STAB Thường 140 sức mạnh khi dính trạng thái bất lợi."),
        ],
        "held_items": [
            "**`RLC-FLY-01` Gale-Feather Crest (*Lông Vũ Cuồng Phong*)** — Bảo vật hệ Flying (Module `03`): tăng **`+16%`** sát thương chiêu Bay và `+5%` Acc chiêu Bay < 100%.",
            "**Choice Band (Băng Lựa Chọn)** — Tối đa hóa sát thương tức thì của `Brave Bird` + `Jump Kick` + `Knock Off`.",
            "**`RLC-FLY-02` Cloudstep Hazard Boots (*Ủng Vân Bộ Xuyên Bẫy*)** — Bảo vật chiến thuật (Module `03`): miễn nhiễm hoàn toàn 4 Bẫy Sân (xóa bỏ 25% sát thương `Stealth Rock`).",
        ],
    },
    86: {
        "nature_ev": "`Calm` (+SpD/-ATK) cho bộ phòng thủ `Rest` + `Hydration` hoặc `Modest` (+SpA/-ATK); EV: `252 HP / 4 DEF / 252 SpD`.",
        "alpha_shiny": "**Alpha**: 2% gặp Alpha Lv.34–38 tại Seafoam Islands B2F–B3F (tối thiểu 3 IV 31, sẵn `TM18 Rain Dance`); **Shiny**: bộ lông trắng muốt ngả sang sắc kem vàng ánh ngà.",
        "mmo_links": "Gắn liền khu vực khảo sát `SQ-21` Băng động Seafoam (thưởng `TM106 Freeze-Dry` & `TM70 Aurora Veil` — Module `02` & `07`); hỗ trợ `BFS-05 Surf` & `BFS-08 Dive` (Module `02` & `07`, không chiếm ô chiêu).",
        "tm_moves": [
            ("water-pulse", "STAB Nước Đặc biệt 60 ổn định 100% chính xác kèm 20% gây Hỗn Loạn, học sớm từ Gym 2 Misty (`MQ-07`, không trùng bảng chiêu lên cấp JSON)."),
            ("rain-dance", "Tự kích hoạt thời tiết Mưa 5 lượt, mở khóa combo `Hydration` + `Rest` hồi đầy 100% HP không bị ngủ."),
            ("toxic", "Rải Kịch độc bào mòn tường phòng thủ kết hợp hoàn hảo cùng `Encore` và `Aqua Ring`."),
        ],
        "tutor_moves": [
            ("surf", "Chiêu Tutor/Move Reminder: STAB Nước Đặc biệt 90 (lướt sóng ngoài bản đồ đã tách sang `BFS-05 Surf` không chiếm ô chiêu)."),
            ("blizzard", "TM Mở rộng (`TM14` tại Pokémon Mansion / `MQ-27`) / Tutor: đòn Băng 110 chính xác 100% khi đi cùng `Snowscape`."),
            ("flip-turn", "Chiêu Tutor/Egg: đòn rút lui chiến thuật sau khi khóa đối thủ bằng `Encore`."),
        ],
        "held_items": [
            "**`RLC-WAT-01` Abyssal Pearl Catalyst (*Trân Châu Hấp Thủy*)** — Bảo vật hệ Water (Module `03`): tăng **`+18%`** sát thương chiêu Nước và hồi `5%` Max HP/lượt dưới thời tiết `Rain`.",
            "**Eviolite (Đá Tiến Hóa Giả)** — Nâng DEF 55 / SpD 70 lên mức trụ sân rất tốt.",
            "**Leftovers (Thức Ăn Thừa)** — Hồi phục bền bỉ song hành cùng `Aqua Ring` và `Rest`.",
        ],
    },
    87: {
        "nature_ev": "`Calm` (+SpD/-ATK) cho tường Mưa `Hydration` + `Rest` hoặc `Modest` (+SpA/-ATK) cho bộ tấn công Băng-Nước; EV: `252 HP / 4 SpA / 252 SpD`.",
        "alpha_shiny": "**Alpha**: 1% gặp Alpha Lv.50–56 tại Đỉnh Băng Phong Ấn Seafoam Islands (mở khi mặc 4 món *Bộ Hộ Vệ Băng Hà* ở Module `03`); **Shiny**: toàn thân chuyển màu trắng kem ánh vàng nhạt.",
        "mmo_links": "Chủ lực của Thiên Vương Băng Lorelei (`01_storyline_canon.md` / `MQ-22`), gắn liền `SQ-21` Đảo Seafoam (nhận `TM106 Freeze-Dry` — Module `02` & `07`); tương thích `BFS-05 Surf` & `BFS-08 Dive` (không chiếm ô chiêu).",
        "tm_moves": [
            ("scald", "STAB Nước Đặc biệt 80 chuẩn xác 100% kèm 30% gây Bỏng — che chắn tuyệt vời cho DEF 80 và thay thế nhu cầu gắn `Surf` làm TM."),
            ("freeze-dry", "Đòn STAB Băng 70 đặc biệt (nhận tại chính Băng động Seafoam `SQ-21` trong Module `02` & `07`): gây siêu khắc 2× lên chính hệ Nước (4× lên `Gyarados`/`Kingdra`)!"),
            ("rain-dance", "Kích hoạt tức thì `Hydration` + `Rest` hồi đầy 100% HP không ngủ và cường hóa 1.5× sát thương chiêu Nước."),
        ],
        "tutor_moves": [
            ("surf", "Chiêu Tutor/Move Reminder: STAB Nước 90 diện rộng (lướt sóng bản đồ dùng `BFS-05 Surf`)."),
            ("flip-turn", "Chiêu Tutor/Egg: rút lui lấy nhịp chiến thuật ngay sau khi làm khựng địch bằng `Fake Out` hoặc khóa `Encore`."),
            ("blizzard", "TM Mở rộng (`TM14` tại `MQ-27`) / Tutor: tận dụng cùng `Snowscape` (+50% DEF cho hệ Băng) để bắn bão tuyết 100% chính xác."),
        ],
        "held_items": [
            "**`RLC-ICE-01` Permafrost Prism Shard (*Lăng Kính Băng Vĩnh Cửu*)** / **`RLC-WAT-01` Abyssal Pearl Catalyst (*Trân Châu Hấp Thủy*)** — Bảo vật hệ Ice/Water (Module `03`): tăng **`+18%`** chiêu Băng (`+20%` trong `Snow`) hoặc **`+18%`** chiêu Nước (hồi `5%` HP/lượt trong `Rain`).",
            "**`RLC-ICE-02` Glacial Bastion Mirror (*Gương Băng Phản Lực*)** / **Leftovers (Thức Ăn Thừa)** — Giảm **`35%`** đòn siêu khắc `Fire`/`Fighting`/`Rock`/`Steel` đầu tiên (hạ -1 SPD kẻ đánh tiếp xúc) hoặc hồi máu bền bỉ cùng `Rest` + `Encore`.",
            "**`RLC-FLY-02` Cloudstep Hazard Boots (*Ủng Vân Bộ Xuyên Bẫy*)** — Bảo vật chiến thuật (Module `03`): miễn nhiễm hoàn toàn 4 Bẫy Sân, khắc phục điểm yếu 2× `Stealth Rock` của hệ Băng.",
        ],
    },
    88: {
        "nature_ev": "`Adamant` (+ATK/-SpA) cho bộ đánh áp sát `Poison Touch` hoặc `Careful` (+SpD/-SpA) cầm `Eviolite`; EV: `252 HP / 252 ATK / 4 SpD`.",
        "alpha_shiny": "**Alpha**: 2% gặp Alpha Lv.36–40 tại Pokémon Mansion B1F vào Ban đêm (tối thiểu 3 IV 31, sẵn `TM60 Drain Punch`); **Shiny**: chuyển toàn thân từ tím sang xanh lá độc sáng rực.",
        "mmo_links": "Nguyên liệu độc tố chế tạo **Bộ Giả Kim Độc Vụ** (Module `03`); xuất hiện tại Pokémon Mansion (`MQ-18`).",
        "tm_moves": [
            ("drain-punch", "Bổ sung sát thương Giác Đấu và hồi máu trực tiếp cho bộ trụ sân, đồng thời kích hoạt `Poison Touch`."),
            ("rock-slide", "Đòn Đá Vật lý 75 khớp chỉ số ATK 80, phủ hệ Bay/Lửa/Băng kèm 30% Khựng."),
            ("flamethrower", "Phủ hệ Thép vốn miễn nhiễm hoàn toàn hệ Độc (đánh trực diện vào SpD thấp của `Steelix` và 4× lên `Scizor`)."),
        ],
        "tutor_moves": [
            ("poison-jab", "Chiêu Tutor/Egg: STAB Độc Vật lý 80 chuẩn xác 100%, cộng dồn tỷ lệ gây Độc cực cao với `Poison Touch`."),
            ("fire-punch", "Chiêu Tutor/Egg: đòn đấm Lửa Vật lý 75 phủ hệ Thép và Cỏ."),
        ],
        "held_items": [
            "**`RLC-POI-02` Miasma Regrowth Vial (*Lọ Huyết Thanh Tái Tạo*)** — Bảo vật phòng thủ hệ Poison (Module `03`): hồi `1/16` Max HP/lượt (miễn bị cướp nhờ `Sticky Hold`) và giảm **`25%`** đòn `Ground`/`Psychic` đầu tiên khi HP > 75%.",
            "**`RLC-POI-01` Viper Fang Distiller (*Nanh Độc Tinh Luyện*)** — Bảo vật hệ Poison (Module `03`): tăng **`+14%`** sát thương Độc và `+10%` xác suất gây Nhiễm Độc.",
            "**Eviolite (Đá Tiến Hóa Giả)** — Nâng DEF 50 / SpD 50 lên mức bền bỉ trước khi tiến hóa ở Lv.38.",
        ],
    },
    89: {
        "nature_ev": "`Adamant` (+ATK/-SpA) cho bộ `Assault Vest` hoặc `Careful` (+SpD/-SpA) tối đa lá chắn Đặc biệt; EV: `252 HP / 252 ATK / 4 SpD` (hoặc `252 HP / 4 ATK / 252 SpD`).",
        "alpha_shiny": "**Alpha**: 1% gặp Alpha Lv.58 tại Hầm Cống Cổ Fuchsia (mở khi mặc 4 món *Bộ Giả Kim Độc Vụ* ở Module `03`) hoặc Pokémon Mansion B1F; **Shiny**: thân tím đổi thành xanh lục huỳnh quang đậm.",
        "mmo_links": "**Boss Raid 5★ hệ Poison** (Module `03` Mục `4.1` & `5.1`): rơi Bản vẽ **Bộ Giả Kim Độc Vụ (*Venom Alchemist Shroud*)** và Bảo vật **`RLC-POI-02 Miasma Regrowth Vial`**; chủ lực Gym Fuchsia (Koga — `MQ-17`).",
        "tm_moves": [
            ("drain-punch", "Hồi máu khi đánh sập hệ Đá, Thép và Bóng Tối — hoàn hảo với `Assault Vest` và `Poison Touch`."),
            ("knock-off", "Tước vật phẩm đối phương và khắc chế trực diện hệ Tâm Linh (điểm yếu 2× của Muk), đồng thời kích hoạt `Poison Touch`!"),
            ("rock-slide", "Đòn Đá Vật lý 75 đánh lan 2v2 kèm 30% Khựng, phủ hệ Bay và Lửa."),
        ],
        "tutor_moves": [
            ("poison-jab", "Chiêu Tutor/Egg: STAB Độc Vật lý 80 chuẩn xác 100% thay thế `Gunk Shot` khi cần sự ổn định."),
            ("fire-punch", "Chiêu Tutor/Egg: tiêu diệt nhanh Pokémon hệ Thép miễn nhiễm Độc."),
            ("ice-punch", "Chiêu Tutor/Egg: phủ hệ Đất (điểm yếu 2×) và Rồng."),
        ],
        "held_items": [
            "**`RLC-POI-02` Miasma Regrowth Vial (*Lọ Huyết Thanh Tái Tạo*)** — Bảo vật hệ Poison (Module `03`, rơi từ chính Raid 5★ Muk): hồi `1/16` Max HP cuối mỗi lượt và giảm **`25%`** sát thương đòn `Ground`/`Psychic` đầu tiên khi HP > 75%.",
            "**Assault Vest (Áo Giáp Xung Kích)** — Biến HP 105 / SpD 100 thành lá chắn Đặc biệt hạng nặng.",
            "**`RLC-POI-01` Viper Fang Distiller (*Nanh Độc Tinh Luyện*)** — Bảo vật hệ Poison (Module `03`): tăng **`+14%`** sát thương Độc và `+10%` tỷ lệ gây Độc.",
        ],
    },
    90: {
        "nature_ev": "`Adamant` (+ATK/-SpA) hoặc `Jolly` (+SPD/-SpA) chuẩn bị cho lối đánh `Shell Smash` + `Skill Link`; EV: `252 ATK / 252 SPD / 4 DEF`.",
        "alpha_shiny": "**Alpha**: 2% gặp Alpha Lv.32–36 tại rãnh đáy biển Seafoam Islands (cần `BFS-08 Dive`, tối thiểu 3 IV 31, sẵn `TM03 Water Pulse`); **Shiny**: vỏ tím biến thành màu cam rực cực kỳ nổi bật!",
        "mmo_links": "Quái đáy biển đặc trưng khi dùng `BFS-08 Dive & Whirlpool` (Module `02` & `07`); hỗ trợ `BFS-05 Surf` (không chiếm ô chiêu).",
        "tm_moves": [
            ("water-pulse", "STAB Nước Đặc biệt 60 chính xác 100% kèm 20% gây Hỗn Loạn, hữu dụng đầu-giữa game."),
            ("snowscape", "Gọi Tuyết 5 lượt (Sức mạnh: `0` chuẩn JSON), tăng mạnh khả năng chống chịu cho các đồng minh hệ Băng và chuẩn bị khi tiến hóa Cloyster."),
            ("substitute", "Tạo hình nhân chặn trạng thái bất lợi để thoải mái thiết lập `Shell Smash`."),
        ],
        "tutor_moves": [
            ("rock-blast", "Chiêu Egg/Tutor: kết hợp `Skill Link` bắn đủ 5 viên đá = 125 sức mạnh, khắc chế hệ Lửa và Băng."),
            ("liquidation", "TM Mở rộng (`TM94` tại `SQ-06`) / Tutor: STAB Vật lý hệ Nước 85 chính xác 100%, ổn định hơn `Razor Shell`."),
            ("surf", "Chiêu Tutor/Move Reminder: đòn Nước Đặc biệt 90 (lướt sóng ngoài bản đồ dùng `BFS-05 Surf`)."),
        ],
        "held_items": [
            "**`RLC-WAT-01` Abyssal Pearl Catalyst (*Trân Châu Hấp Thủy*)** — Bảo vật hệ Water (Module `03`): tăng **`+18%`** sát thương chiêu Nước (hồi `5%` HP/lượt dưới `Rain`).",
            "**White Herb (Thảo Mộc Trắng)** — Xóa ngay hình phạt -1 DEF / -1 SpD sau khi kích hoạt `Shell Smash`.",
            "**Eviolite (Đá Tiến Hóa Giả)** — Nâng DEF 100 lên 150 cực kỳ vững chắc trong quá trình luyện cấp.",
        ],
    },
    91: {
        "nature_ev": "`Jolly` (+SPD/-SpA) vượt tốc sau `Shell Smash`, `Adamant` (+ATK/-SpA) tối đa hóa `Icicle Spear`, hoặc `Naive` (+SPD/-SpD) cho bộ Hỗn hợp có `Hydro Pump`; EV: `252 ATK / 252 SPD / 4 SpA`.",
        "alpha_shiny": "**Alpha**: 1% gặp Alpha Lv.56–62 tại Đỉnh Băng Phong Ấn Seafoam Islands (mở khi mặc 4 món *Bộ Hộ Vệ Băng Hà* ở Module `03`); **Shiny**: lớp vỏ giáp tím chuyển sang xanh lam đậm ánh băng tuyết.",
        "mmo_links": "**Boss Raid 5★ hệ Ice** (Module `03` Mục `4.1` & `5.2`): rơi Bản vẽ **Bộ Hộ Vệ Băng Hà (*Glacier Warden Parka*)** và nổi bật cùng Trang sức **`COS-ICE-01 Snowflake Crystal Halo`**; chủ lực của Thiên Vương Lorelei (`01_storyline_canon.md` / `MQ-22`) và hỗ trợ `BFS-08 Dive & Whirlpool` (Module `02` & `07`).",
        "tm_moves": [
            ("snowscape", "Gọi Bão Tuyết 5 lượt (Sức mạnh: `0` chuẩn JSON): tăng **`+50% DEF`** cho hệ Băng — đẩy giáp DEF 180 của Cloyster thành pháo đài bất khả xuyên phá!"),
            ("substitute", "Chặn trạng thái Tê liệt/Bỏng và tạo lớp khiên bật `Shell Smash` an toàn trước các tường phòng thủ."),
            ("rain-dance", "Cường hóa 1.5× sát thương `Hydro Pump`/`Razor Shell` và hỗ trợ đội hình Mưa."),
        ],
        "tutor_moves": [
            ("rock-blast", "Chiêu Egg/Tutor bắt buộc đi cùng `Skill Link`: luôn đánh 5 lần = 125 sức mạnh, đập tan hệ Lửa, Bay, Băng và Côn Trùng."),
            ("liquidation", "TM Mở rộng (`TM94` tại `SQ-06`) / Tutor: STAB Nước Vật lý 85 chuẩn xác 100%, cộng hưởng mạnh với +2 ATK từ `Shell Smash`."),
            ("drill-run", "Chiêu Tutor: đòn Đất Vật lý 80 phủ hệ Thép và Điện vốn dễ chặn bộ Băng-Đá."),
        ],
        "held_items": [
            "**`RLC-ICE-01` Permafrost Prism Shard (*Lăng Kính Băng Vĩnh Cửu*)** — Bảo vật hệ Ice (Module `03`): tăng **`+18%`** sát thương `Icicle Spear` & `Ice Shard` (chạm trần **`+20%`** trong `Snowscape`!).",
            "**Focus Sash (Khăn Kiên Cường)** / **White Herb (Thảo Mộc Trắng)** — Đảm bảo kích hoạt `Shell Smash` an toàn trước đòn Đặc biệt hoặc xóa bỏ debuff phòng thủ.",
            "**King's Rock (Vương Miện Vua)** / **`RLC-ICE-02` Glacial Bastion Mirror (*Gương Băng Phản Lực*)** — Kết hợp `Skill Link` 5 đòn tạo ~41% Khựng mỗi lượt hoặc giảm **`35%`** đòn siêu khắc đầu tiên.",
        ],
    },
    92: {
        "nature_ev": "`Timid` (+SPD/-ATK) ưu tiên tốc độ 80 hoặc `Modest` (+SpA/-ATK); EV: `252 SpA / 252 SPD / 4 SpD`.",
        "alpha_shiny": "**Alpha**: 3% gặp Alpha Lv.24–28 tại Pokémon Tower tầng 5F–6F vào Ban đêm (tối thiểu 3 IV 31, sẵn `TM36 Sludge Bomb`); **Shiny**: lõi đen đổi sang xanh đậm với làn khói lam sáng rực.",
        "mmo_links": "Gắn liền cốt truyện `MQ-13` (*Thanh Tẩy Tháp Ma Lavender & Giải Cứu Ông Fuji* — thưởng `TM30 Shadow Ball`) và rương ẩn tầng 7F mở khóa `TM77 Hex` (Module `02` & `07`).",
        "tm_moves": [
            ("sludge-bomb", "Bổ sung STAB Đặc biệt hệ Độc 90 cực mạnh mà bộ lên cấp của Gastly thiếu hụt."),
            ("thunderbolt", "Phủ hệ Nước và Bay xuất sắc ngay từ giữa game."),
            ("dazzling-gleam", "Khắc chế trực diện hệ Bóng Tối (Dark) đang săn đuổi hệ Ma."),
        ],
        "held_items": [
            "**`RLC-GHO-01` Spellbound Spirit Tag (*Bùa Chú U Linh*)** — Bảo vật hệ Ghost (Module `03`): tăng **`+16%`** sát thương chiêu Ma, chạm trần **`+20%`** khi mục tiêu dính Trạng thái chính (cộng hưởng hoàn hảo cùng `Will-O-Wisp` + `Hex`!).",
            "**Focus Sash (Khăn Kiên Cường)** — Bảo đảm sống sót tung `Destiny Bond` hoặc `Hypnosis`.",
            "**Life Orb (Ngọc Sinh Mệnh)** — Tối đa hóa công phá từ mốc SpA 100 sớm.",
        ],
    },
    93: {
        "nature_ev": "`Timid` (+SPD/-ATK) khai thác mốc SPD 95 hoặc `Modest` (+SpA/-ATK); EV: `252 SpA / 252 SPD / 4 SpD`.",
        "alpha_shiny": "**Alpha**: 2% gặp Alpha Lv.42–48 tại Tầng Ẩn Cõi U Minh Tháp Lavender (mở khi mặc 4 món *Bộ Linh Mục U Ảnh* ở Module `03`) hoặc Cerulean Cave; **Shiny**: viền khí và chiếc lưỡi chuyển sang sắc xanh lam rực rỡ.",
        "mmo_links": "Boss phụ nắm giữ Vòng Cổ Kỷ Vật tầng 5F trong nhiệm vụ **`SQ-07`** (*Bóng Ma Cubone & Chuyện Cũ Tháp Lavender* — Module `02`) và góp mặt trong **`MQ-13`**; tiền thân trực tiếp của `#094 Gengar` (Trade hoặc `Linking Cord`).",
        "tm_moves": [
            ("sludge-bomb", "STAB Độc 90 với 30% gây Độc (dọn đường hoàn hảo cho `Hex` 130 sức mạnh)."),
            ("thunderbolt", "Phủ hệ Nước và Bay, mở rộng tầm sát thương."),
            ("energy-ball", "Xử lý các Pokémon hệ Đất và Nước nặng ký."),
        ],
        "held_items": [
            "**`RLC-GHO-01` Spellbound Spirit Tag (*Bùa Chú U Linh*)** — Bảo vật hệ Ghost (Module `03`): tăng **`+16%`** sát thương Ma (**`+20%`** khi địch dính Trạng thái chính).",
            "**Focus Sash (Khăn Kiên Cường)** / **`RLC-GHO-02` Phase-Shift Veil (*Màn Che Hoán Ảnh*)** — Đảm bảo kích hoạt `Destiny Bond` hoặc giảm **`35%`** đòn `Ghost`/`Dark` đầu tiên.",
            "**Choice Scarf (Khăn Lựa Chọn)** — Đẩy SPD 95 vượt qua hầu hết chủ lực đối phương để quét sân cuối trận.",
        ],
    },
    94: {
        "nature_ev": "`Timid` (+SPD/-ATK) bắt buộc cạnh tranh mốc SPD 110 hoặc `Modest` (+SpA/-ATK); EV: `252 SpA / 252 SPD / 4 DEF`.",
        "alpha_shiny": "**Alpha**: 1% gặp Alpha Lv.64 tại Tầng Ẩn Cõi U Minh Tháp Lavender vào Nửa đêm trong Sương mù (mở khi mặc 4 món *Bộ Linh Mục U Ảnh* ở Module `03`); **Shiny**: tông tím sẫm ánh xám (đặc biệt **Shiny Mega Gengar** biến thành **trắng tuyết tuyệt mỹ**!).",
        "mmo_links": "**Boss Raid 5★ hệ Ghost** (Module `03` Mục `4.1` & `5.1`): rơi Bản vẽ **Bộ Linh Mục U Ảnh (*Phantom Medium Haori*)** và Bảo vật **`RLC-GHO-01 Spellbound Spirit Tag`**; đồng thời là **World Raid Boss 12P `WE-03` Mega Gengar Tháp Ma** rơi `TM34B Sludge Wave` & `TM77 Hex` (Module `02` & `07`) và chủ lực của Thiên Vương Agatha (`01_storyline_canon.md` / `MQ-23`).",
        "tm_moves": [
            ("sludge-bomb", "STAB Độc 90 kèm 30% gây Độc, tiêu diệt hoàn toàn hệ Tiên và Cỏ."),
            ("dazzling-gleam", "Chính xác 100%, phủ trực tiếp hệ Bóng Tối (Tyranitar, Absol, Umbreon) và Rồng (Dragapult, Garchomp)."),
            ("nasty-plot", "Tăng +2 bậc SpA trong 1 lượt (mở khóa qua `SQ-25` theo Module `02` & `07`), biến Gengar thành cơn ác mộng xuyên thủng mọi tường SpD."),
        ],
        "tutor_moves": [
            ("focus-blast", "TM Mở rộng (`TM52` tại `MQ-22` Bruno) / Tutor: phủ hệ Thường, Bóng Tối và Thép — kết hợp với `Shadow Ball` đánh trung lập hoặc siêu hiệu quả lên toàn bộ bảng 18 hệ."),
        ],
        "held_items": [
            "**`RLC-GHO-01` Spellbound Spirit Tag (*Bùa Chú U Linh*)** — Bảo vật hệ Ghost (Module `03`, rơi từ chính Raid 5★ Gengar): tăng **`+16%`** sát thương Ma (**`+20%`** khi mục tiêu dính Trạng thái chính).",
            "**Focus Sash (Khăn Kiên Cường)** / **Life Orb (Ngọc Sinh Mệnh)** — Tối ưu hóa cho lối đánh `Nasty Plot` + `Destiny Bond`.",
            "**Gengarite (Đá Mega Gengar)** — Kích hoạt hình thái Mega Gengar (`Shadow Tag`) ở giai đoạn Endgame.",
        ],
    },
    95: {
        "nature_ev": "`Impish` (+DEF/-SpA) tối đa sức mạnh `Body Press` hoặc `Jolly` (+SPD/-SpA) cho Lead `Stealth Rock` + `Taunt`; EV: `252 HP / 252 DEF / 4 SPD` (hoặc `252 HP / 4 DEF / 252 SPD`).",
        "alpha_shiny": "**Alpha**: 2% gặp Alpha Lv.38–46 tại Rock Tunnel B1F / Victory Road (tối thiểu 3 IV 31, sẵn `TM88 Body Press`); **Shiny**: chuỗi đá xám đổi sang sắc xanh lục vàng rực (tiến hóa lên Shiny Steelix vàng ròng!).",
        "mmo_links": "Biểu tượng Gym 1 Pewter (Brock — `MQ-04`); gắn liền `SQ-18` (tiến hóa `#208 Steelix` qua `Linking Cord` + `Metal Coat` — `#208 Steelix` là Boss Raid 5★ rơi `RLC-STE-02` ở Module `03`) và `BFS-03 Rock Smash` (Module `02` & `07`).",
        "tm_moves": [
            ("body-press", "Vũ khí đột phá của Onix: lấy thẳng chỉ số DEF 160 để tính sát thương Giác Đấu thay cho ATK 45!"),
            ("iron-head", "Đòn Thép Vật lý 80 kèm 30% Khựng, chuẩn bị sẵn STAB chủ lực khi tiến hóa lên `#208 Steelix`."),
            ("taunt", "Tận dụng SPD 70 + `Sturdy` để khóa hoàn toàn đối thủ rải bẫy sân ở lượt 1."),
        ],
        "tutor_moves": [
            ("dragon-dance", "Chiêu Egg/Tutor: tăng song song +1 ATK và +1 SPD giúp Onix vượt tốc đối thủ."),
        ],
        "held_items": [
            "**`RLC-ROC-01` Meteorite Edge Stone (*Thiên Thạch Mài Sắc*)** — Bảo vật hệ Rock (Module `03`): tăng **`+14%`** sát thương Đá và `+8%` độ chính xác (`Head Smash` 80% → 88%, `Stone Edge` 80% → 88% không phản máu với `Rock Head`!).",
            "**Eviolite (Đá Tiến Hóa Giả)** — Nâng hiệu lực phòng thủ DEF 160 / SpD 45 lên 1.5× khi chưa tiến hóa `#208 Steelix` (*lưu ý: sát thương `Body Press` tính theo DEF gốc + bậc buff, không nhân thêm từ Eviolite*).",
            "**Metal Coat (Áo Giáp Kim Loại)** — Vật phẩm tiến hóa lên `#208 Steelix` (Trade hoặc `Linking Cord`) và tăng sát thương chiêu Thép *(tương đương nhánh công `RLC-STE-01 Tempered Alloy Coat` +16% ở Module `03`)*.",
        ],
    },
    96: {
        "nature_ev": "`Calm` (+SpD/-ATK) tối đa tường Đặc biệt SpD 90 hoặc `Bold` (+DEF/-ATK); EV: `252 HP / 4 DEF / 252 SpD`.",
        "alpha_shiny": "**Alpha**: 3% gặp Alpha Lv.20–24 tại Route 11 vào Ban đêm (tối thiểu 3 IV 31, sẵn `TM73 Thunder Wave`); **Shiny**: phần thân vàng nâu chuyển sang sắc hồng tím rực rỡ.",
        "mmo_links": "Quái đặc trưng của Route 11 & Berry Forest (liên kết cốt truyện `MQ-26` giải cứu Lostelle tại Berry Forest — Module `02`).",
        "tm_moves": [
            ("calm-mind", "Củng cố SpD 90 và bù đắp SpA 43 còn khiêm tốn."),
            ("shadow-ball", "Phủ hệ Ma và đối đầu các Pokémon Tâm Linh khác."),
            ("thunder-wave", "Phương án gây Tê liệt chuẩn xác 90% đáng tin cậy hơn `Hypnosis` (60%)."),
        ],
        "held_items": [
            "**`RLC-PSY-01` Twisted Astral Spoon (*Thìa Niệm Lực Xoắn*)** — Bảo vật hệ Psychic (Module `03`): tăng **`+18%`** sát thương chiêu Tâm Linh.",
            "**Eviolite (Đá Tiến Hóa Giả)** — Gia cố phòng thủ Đặc biệt lên ngưỡng tường siêu cứng.",
            "**Leftovers (Thức Ăn Thừa)** — Duy trì thể lực trong các trận câu giờ trạng thái.",
        ],
    },
    97: {
        "nature_ev": "`Calm` (+SpD/-ATK) cho tường Đặc biệt `Calm Mind` hoặc `Timid` (+SPD/-ATK) cho bộ `Choice Scarf` + `Switcheroo`; EV: `252 HP / 4 SpA / 252 SpD`.",
        "alpha_shiny": "**Alpha**: 2% gặp Alpha Lv.46–52 tại Berry Forest / Cerulean Cave Ban đêm (tối thiểu 3 IV 31, sẵn `TM04 Calm Mind`); **Shiny**: toàn thân chuyển màu hồng đậm nổi bật cùng bờm lông trắng.",
        "mmo_links": "Boss hoang dã kịch tính trong sự kiện **`MQ-26`** (*Cuộc Giải Cứu Lostelle Tại Berry Forest* — Module `02`, mở khóa tiền đề `BFS-08 Dive & Whirlpool` & `TM92 Trick Room`).",
        "tm_moves": [
            ("calm-mind", "Vừa đẩy SpD 115 lên mức bất khả xâm phạm vừa gia tăng sức công phá của `Psychic`/`Psyshock`."),
            ("dazzling-gleam", "Phủ trực tiếp hệ Bóng Tối vốn miễn nhiễm hoàn toàn hệ Tâm Linh với độ chính xác 100%."),
            ("thunder-wave", "Kiểm soát tốc độ toàn đội hình địch cực kỳ ổn định."),
        ],
        "tutor_moves": [
            ("focus-blast", "TM Mở rộng (`TM52` tại `MQ-22`) / Tutor: đòn Giác Đấu Đặc biệt 120 xuyên thủng hệ Bóng Tối và Thép."),
        ],
        "held_items": [
            "**`RLC-PSY-02` Mind-Mirror Aegis (*Lá Chắn Gương Tâm*)** / **`RLC-PSY-01` Twisted Astral Spoon (*Thìa Niệm Lực Xoắn*)** — Bảo vật hệ Psychic (Module `03`): giảm **`35%`** đòn siêu khắc `Dark`/`Ghost`/`Bug` đầu tiên hoặc tăng **`+18%`** sát thương Tâm Linh.",
            "**Leftovers (Thức Ăn Thừa)** — Trang bị chuẩn cho tường SpD 115 trụ sân lâu dài.",
            "**Choice Scarf (Khăn Lựa Chọn)** — Kết hợp `Switcheroo` để tráo khóa cứng tường phòng thủ đối phương.",
        ],
    },
    98: {
        "nature_ev": "`Adamant` (+ATK/-SpA) tối đa ATK 105 hoặc `Jolly` (+SPD/-SpA); EV: `252 ATK / 252 SPD / 4 DEF`.",
        "alpha_shiny": "**Alpha**: 3% gặp Alpha Lv.24–28 ven biển Route 11–12 khi câu Good Rod (tối thiểu 3 IV 31, cơ hội có `Sheer Force`); **Shiny**: vỏ đỏ cam chuyển sang sắc vàng đồng sáng.",
        "mmo_links": "Tương thích `BFS-01 Cut` (Module `02` & `07`, không chiếm ô chiêu) nhờ cặp càng sắc bén.",
        "tm_moves": [
            ("x-scissor", "Đòn Côn Trùng Vật lý 80 phủ trực diện hệ Cỏ (1 trong 2 điểm yếu duy nhất của Krabby) và hệ Tâm Linh."),
            ("knock-off", "Đánh rơi vật phẩm đối thủ và phủ hệ Tâm Linh/Ma."),
            ("rock-slide", "Phủ hệ Bay/Băng và nhận trọn vẹn buff 1.3× từ `Sheer Force`."),
        ],
        "tutor_moves": [
            ("liquidation", "TM Mở rộng (`TM94` tại `SQ-06`) / Tutor: STAB Nước Vật lý 85 cộng hưởng tuyệt đối với `Sheer Force` (+30% sức mạnh)."),
        ],
        "held_items": [
            "**`RLC-WAT-01` Abyssal Pearl Catalyst (*Trân Châu Hấp Thủy*)** — Bảo vật hệ Water (Module `03`): tăng **`+18%`** sát thương chiêu Nước (hồi `5%` HP/lượt dưới `Rain`).",
            "**Life Orb (Ngọc Sinh Mệnh)** — Không bị mất 10% HP phản hồi trên các chiêu kích hoạt `Sheer Force`!",
            "**Eviolite (Đá Tiến Hóa Giả)** — Bù đắp SpD 25 và đẩy DEF 90 lên mức siêu cứng.",
        ],
    },
    99: {
        "nature_ev": "`Adamant` (+ATK/-SpA) cho bộ `Agility` / `Sheer Force` hoặc `Jolly` (+SPD/-SpA) cho bộ `Swords Dance` / `Choice Scarf`; EV: `252 ATK / 252 SPD / 4 DEF`.",
        "alpha_shiny": "**Alpha**: 2% gặp Alpha Lv.48–54 tại Seafoam Islands / Cerulean Cave (câu Super Rod khi Trời Mưa, tối thiểu 3 IV 31, sẵn `TM46 Knock Off`); **Shiny**: thân chuyển sang sắc xanh rêu vàng cổ điển.",
        "mmo_links": "Tương thích `BFS-01 Cut` & `BFS-03 Rock Smash` (Module `02` & `07`); săn mảnh tinh thể Nước chế tạo Bộ Kình Ngư Triều Dâng (Module `03`).",
        "tm_moves": [
            ("x-scissor", "Phủ hệ Cỏ (khắc tinh lớn nhất của Kingler) và hệ Tâm Linh/Bóng Tối với 80 sức mạnh chuẩn xác 100%."),
            ("knock-off", "Tước vật phẩm các bức tường hệ Nước/Cỏ như `Slowbro` hay `Tangrowth`."),
            ("rock-slide", "Kích hoạt `Sheer Force` + `Life Orb` để bắn rụng hệ Bay và Côn Trùng cực đau."),
        ],
        "tutor_moves": [
            ("liquidation", "TM Mở rộng (`TM94` tại `SQ-06`) / Tutor: vũ khí mạnh nhất cho bản `Sheer Force` + `Life Orb`, vượt cả `Crabhammer` về sát thương trung bình và độ chính xác 100%."),
        ],
        "held_items": [
            "**Life Orb (Ngọc Sinh Mệnh)** — Bắt buộc cho bộ `Sheer Force` (vô hiệu hóa phản sát thương Life Orb trên chiêu có hiệu ứng phụ!).",
            "**`RLC-WAT-01` Abyssal Pearl Catalyst (*Trân Châu Hấp Thủy*)** / **`RLC-WAT-02` Tidebreaker Surge Shell (*Vỏ Sò Chống Xung Điện*)** — Bảo vật hệ Water (Module `03`): tăng **`+18%`** cho lối `Crabhammer` + `Hyper Cutter` hoặc giảm **`35%`** đòn `Electric`/`Grass` đầu tiên.",
            "**Choice Scarf (Khăn Lựa Chọn)** — Nâng SPD 75 lên tốc độ săn giết các chủ lực nhanh.",
        ],
    },
    100: {
        "nature_ev": "`Timid` (+SPD/-ATK) cho Lead Đặc biệt hoặc `Hasty` (+SPD/-DEF) khi kẹp `Explosion`; EV: `252 SpA / 252 SPD / 4 HP`.",
        "alpha_shiny": "**Alpha**: 3% gặp Alpha Lv.26–30 ngụy trang thành rương Poké Ball bên trong Power Plant (tối thiểu 3 IV 31, sẵn `TM72 Volt Switch`); **Shiny**: nửa vỏ đỏ biến thành xanh lam rực như quả Great Ball!",
        "mmo_links": "Quái bẫy kinh điển bên trong Power Plant (`SQ-14` & `SQ-23` — Module `02`); hỗ trợ `BFS-02 Flash` (Module `02` & `07`, không chiếm ô chiêu).",
        "tm_moves": [
            ("volt-switch", "Đòn Điện rút lui tận dụng tuyệt đối SPD 100 để xoay tua đội hình."),
            ("taunt", "Khóa chặt mọi quân bài rải bẫy hoặc thiết lập chậm hơn Voltorb."),
            ("thunder-wave", "Làm tê liệt các chủ lực nguy hiểm trước khi đổi sân."),
        ],
        "held_items": [
            "**`RLC-ELE-01` Magnetron Arc Coil (*Cuộn Từ Trường Cao Thế*)** — Bảo vật hệ Electric (Module `03`): tăng **`+16%`** sát thương chiêu Điện và `+5%` Acc chiêu Điện < 100%.",
            "**Light Clay (Đất Sét Ánh Sáng)** — Kéo dài `Light Screen` từ 5 lên 8 lượt.",
            "**Focus Sash (Khăn Kiên Cường)** — Bảo đảm sống sót dựng tường rồi nổ `Explosion`.",
        ],
    },
    101: {
        "nature_ev": "`Timid` (+SPD/-ATK) cho Lead `Rain Dance` / `Light Screen` hoặc `Naive` (+SPD/-SpD) khi dùng `Explosion`; EV: `4 ATK / 252 SpA / 252 SPD` (hoặc `252 HP / 4 SpA / 252 SPD` cho Screen Lead).",
        "alpha_shiny": "**Alpha**: 2% gặp Alpha Lv.52–58 tại Lò Phản Ứng Cao Thế Power Plant (mở khi mặc 4 món *Bộ Kỹ Sư Xung Điện* ở Module `03`); **Shiny**: vỏ đỏ chuyển sang xanh lam đậm cực chất.",
        "mmo_links": "Quái bẫy cấp cao tại Power Plant (`SQ-14` & `SQ-23` — Module `02`) và hỗ trợ `BFS-02 Flash` (Module `02` & `07`); tốc độ 150 số 1 toàn Kanto rất hợp làm đội trưởng Raid mở `Light Screen` / `Rain Dance`.",
        "tm_moves": [
            ("volt-switch", "Chiêu trấn phái của Electrode: rút lui trước mọi đối thủ để giữ thế chủ động tuyệt đối."),
            ("taunt", "Khóa tức thì mọi đối thủ Lead rải `Stealth Rock` hay dựng tường ở lượt 1."),
            ("rain-dance", "Triệu hồi Mưa siêu tốc cho đội hình `Swift Swim`, đồng thời nâng `Thunder` lên 100% chính xác."),
        ],
        "held_items": [
            "**Light Clay (Đất Sét Ánh Sáng)** / **Damp Rock (Đá Ẩm Ướt)** — Tối ưu vai trò mở màn Tường chắn hoặc Đội Mưa.",
            "**`RLC-ELE-01` Magnetron Arc Coil (*Cuộn Từ Trường Cao Thế*)** / **`RLC-ELE-02` Aero-Static Grounding Orb (*Cầu Tĩnh Điện Kháng Địa*)** — Bảo vật hệ Electric (Module `03`): tăng **`+16%`** sát thương Điện (`+5%` Acc `Thunder`) hoặc giảm **`35%`** đòn `Ground` đầu tiên kèm `+1 SPD`.",
            "**Focus Sash (Khăn Kiên Cường)** — Đảm bảo hoàn tất nhiệm vụ Lead trước khi nổ `Explosion`.",
        ],
    },
    102: {
        "nature_ev": "`Bold` (+DEF/-ATK) cho bộ `Harvest` + `Leech Seed` hoặc `Modest` (+SpA/-ATK) / `Quiet` (+SpA/-SPD) cho `Trick Room`; EV: `252 HP / 252 DEF / 4 SpD`.",
        "alpha_shiny": "**Alpha**: 2% gặp Alpha Lv.30–34 tại Safari Zone Center / Berry Forest khi Trời Nắng (tối thiểu 3 IV 31, cơ hội có `Harvest`); **Shiny**: 6 quả trứng hồng chuyển thành vàng kim óng ánh như trứng vàng!",
        "mmo_links": "Cư dân tiêu biểu của Safari Zone & Berry Forest (`MQ-26` — Module `02`); dùng mảnh tinh thể Cỏ/Tâm Linh chế tạo Bộ Hiền Giả Rừng Xanh (Module `03`).",
        "tm_moves": [
            ("energy-ball", "STAB Đặc biệt hệ Cỏ 90 chuẩn xác 100%, không cần tụ lực và có tỷ lệ hạ -1 bậc SpD."),
            ("trick-room", "Đảo ngược tốc độ cho Exeggcute (SPD 40) và đồng minh chậm."),
            ("sunny-day", "Kích hoạt đồng thời `Chlorophyll` (2× SPD) hoặc `Harvest` (100% tái tạo Berry)."),
        ],
        "tutor_moves": [
            ("psyshock", "Chiêu Tutor/Move Reminder: STAB Tâm Linh 80 đánh thẳng vào chỉ số DEF của đối phương."),
        ],
        "held_items": [
            "**Sitrus Berry (Quả Sitrus)** — Cốt lõi chiến thuật tái tạo vô hạn của Nội tại `Harvest`.",
            "**`RLC-GRA-01` Verdant Seed Amplifier (*Hạt Giống Khuếch Đại Sinh Khí*)** — Bảo vật hệ Grass (Module `03`): tăng **`+15%`** sát thương Cỏ và `+15%` lượng HP hồi từ `Giga Drain`.",
            "**Eviolite (Đá Tiến Hóa Giả)** — Biến DEF 80 thành tường Vật lý siêu lỳ cho lối đánh `Leech Seed`.",
        ],
    },
    103: {
        "nature_ev": "`Modest` (+SpA/-ATK) cho đội Nắng `Chlorophyll` hoặc `Quiet` (+SpA/-SPD, 0 IV SPD) cho chủ lực `Trick Room`; EV: `252 SpA / 252 SPD / 4 HP` (hoặc `252 HP / 252 SpA / 4 DEF` cho `Trick Room`).",
        "alpha_shiny": "**Alpha**: 1% gặp Alpha Lv.58 tại Thánh Địa Cổ Mộc (mở khi mặc 4 món *Bộ Hiền Giả Rừng Xanh* ở Module `03`) hoặc Safari Zone Area 3 dưới Nắng gắt; **Shiny**: tán lá xanh đổi sang sắc đỏ cam mùa thu tuyệt đẹp!",
        "mmo_links": "**Boss Raid 5★ hệ Grass** (Module `03` Mục `4.1`): rơi Bản vẽ **Bộ Hiền Giả Rừng Xanh (*Verdant Botanist Vestments*)**; gắn liền nhật ký thích nghi chiều cao vùng nhiệt đới tại `SQ-24` (Module `02`) và chủ lực của Rival Blue (`01_storyline_canon.md`).",
        "tm_moves": [
            ("psychic", "STAB Tâm Linh 90 chuẩn xác 100%, khai thác tối đa chỉ số SpA 125."),
            ("trick-room", "Biến SPD 55 chậm chạp thành vũ khí đánh trước toàn sân trong 5 lượt."),
            ("sunny-day", "Tự kích hoạt `Chlorophyll`, bắn `Solar Beam` tức thì và nâng `Synthesis` lên hồi 2/3 HP."),
        ],
        "held_items": [
            "**`RLC-GRA-01` Verdant Seed Amplifier (*Hạt Giống Khuếch Đại Sinh Khí*)** / **`RLC-PSY-01` Twisted Astral Spoon (*Thìa Niệm Lực Xoắn*)** — Bảo vật hệ Grass/Psychic (Module `03`): tăng **`+15%`** chiêu Cỏ (`+15%` hồi `Giga Drain`) hoặc **`+18%`** chiêu Tâm Linh.",
            "**Life Orb (Ngọc Sinh Mệnh)** / **`RLC-GRA-02` Dewbark Fire-Shield (*Vỏ Mộc Ngậm Sương Chống Hỏa*)** — Tối đa hóa `Leaf Storm`/`Psyshock` hoặc giảm **`35%`** đòn `Fire`/`Ice` đầu tiên.",
            "**Sitrus Berry (Quả Sitrus)** — Kết hợp `Harvest` để hồi 25% HP gần như liên tục dưới trời Nắng.",
        ],
    },
    104: {
        "nature_ev": "`Adamant` (+ATK/-SpA) tối đa sức công phá nhân đôi từ `Thick Club` hoặc `Brave` (+ATK/-SPD) trong `Trick Room`; EV: `252 HP / 252 ATK / 4 DEF`.",
        "alpha_shiny": "**Alpha**: 2% gặp Alpha Lv.28–32 tại Pokémon Tower 5F–6F vào Ban đêm (tối thiểu 3 IV 31, tăng tỷ lệ cầm sẵn `Thick Club`); **Shiny**: lớp da nâu chuyển sang xanh lá đậm độc đáo.",
        "mmo_links": "Nhân vật trung tâm của chuỗi cốt truyện cảm xúc **`MQ-13`** (*Thanh Tẩy Tháp Ma Lavender*) & **`SQ-07`** (*Bóng Ma Cubone & Chuyện Cũ Tháp Lavender* — thưởng **Cubone Lv.30 có IV ATK 31 cầm sẵn `Thick Club`** + `TM78 Bulldoze` + Phụ kiện *Bùa Bình An Hộp Sọ Đá* Bộ Ground/Ghost — Module `02`).",
        "tm_moves": [
            ("earthquake", "STAB Đất 100 chuẩn xác 100% khi không cần phá `Substitute` bằng `Bonemerang`."),
            ("rock-slide", "Phủ hệ Bay và Băng vốn khắc chế hệ Đất."),
            ("stealth-rock", "Hỗ trợ rải bẫy sân kết hợp chỉ số DEF 95 vững vàng."),
        ],
        "held_items": [
            "**Thick Club (Xương Dày)** — Vật phẩm độc quyền bắt buộc cho dòng Cubone/Marowak (nhân đôi 2× chỉ số ATK — nhận chắc chắn qua `SQ-07`!).",
            "**`RLC-GRO-01` Tectonic Silt Core (*Lõi Địa Chấn Hoàng Thổ*)** — Bảo vật hệ Ground (Module `03`): tăng **`+18%`** sát thương chiêu Đất (thay thế tạm khi chưa săn được `Thick Club`).",
            "**Eviolite (Đá Tiến Hóa Giả)** — Nâng DEF 95 lên mức tường Vật lý rất cứng.",
        ],
    },
    105: {
        "nature_ev": "`Adamant` (+ATK/-SpA) cho bộ phá tường tiêu chuẩn hoặc `Brave` (+ATK/-SPD, 0 IV SPD) làm chủ lực `Trick Room`; EV: `252 HP / 252 ATK / 4 SpD`.",
        "alpha_shiny": "**Alpha**: 1% gặp **Alpha Marowak Hỏa Linh Lv.58** tại đỉnh Mt. Ember trong nhiệm vụ **`SQ-22`** (sẵn `Flare Blitz`, `Will-O-Wisp` & cầm `Thick Club` — Module `02`); **Shiny**: da nâu biến thành màu xanh rêu tươi sáng.",
        "mmo_links": "Nhân vật biểu tượng của **`MQ-13`** (Linh Hồn Mẹ Marowak tầng 6F Tháp Lavender), **`SQ-07`** (cung cấp `Thick Club`), và **`SQ-22`** (*Đỉnh Lửa Mt. Ember* — Alpha Marowak Lv.58 & *Hỏa Linh Ấn Ký* — Module `02`); tương thích `TM28 Dig` (thoát hang khẩn cấp theo Module `07`) & Trang sức `COS-GRO-01 Golden Sands Bandana` (Module `03`).",
        "tm_moves": [
            ("earthquake", "STAB Đất 100 chuẩn xác tuyệt đối 100%, không lo trượt như `Bonemerang` (90%)."),
            ("rock-slide", "Tiêu diệt gọn Pokémon hệ Bay miễn nhiễm Đất và phủ hệ Băng/Côn Trùng với 30% Khựng."),
            ("stealth-rock", "Tạo áp lực bẫy sân khi ép đối thủ phải đổi người trước nỗi sợ sát thương từ `Thick Club`."),
        ],
        "tutor_moves": [
            ("stone-edge", "TM Mở rộng (`TM71` tại `MQ-29`) / Tutor: đòn Đá 100 sức mạnh chí mạng cao đánh sập tường hệ Bay."),
        ],
        "held_items": [
            "**Thick Club (Xương Dày)** — Trang bị độc quyền không thể thay thế của Marowak (nhân đôi chỉ số ATK!).",
            "**`RLC-GRO-01` Tectonic Silt Core (*Lõi Địa Chấn Hoàng Thổ*)** / **`RLC-GRO-02` Permafrost-Proof Slab (*Phiến Đá Kháng Hàn*)** — Bảo vật hệ Ground (Module `03`): tăng **`+18%`** chiêu Đất hoặc giảm **`35%`** đòn siêu khắc `Ice`/`Water`/`Grass` đầu tiên khi thi đấu luật cấm đồ độc quyền.",
            "**Assault Vest (Áo Giáp Xung Kích)** — Lựa chọn phụ gia cố SpD 80 cho bộ 4 đòn công.",
        ],
    },
    106: {
        "nature_ev": "`Adamant` (+ATK/-SpA) tối đa sát thương `Reckless` hoặc `Jolly` (+SPD/-SpA) vượt tốc độ; EV: `252 ATK / 252 SPD / 4 SpD`.",
        "alpha_shiny": "**Alpha**: 1% gặp Alpha Lv.56 tại Đỉnh Thử Thách Chiến Thần (mở khi mặc 4 món *Bộ Võ Sư Cực Đạo* ở Module `03`) hoặc Victory Road B1F; **Shiny**: chuyển toàn thân từ nâu sang xanh lá đậm cực ngầu.",
        "mmo_links": "Phần thưởng chọn nhánh danh giá của nhiệm vụ **`SQ-10`** (*Thử Thách Võ Đường Saffron — Hitmonlee Hay Hitmonchan* — Module `02`, đồng thời mở khóa `TM60 Drain Punch` theo chuẩn `02` & `07`; **lưu ý đồng bộ thiết kế**: `01_storyline_canon.md` ghi cấp thưởng Lv.25 theo nguyên tác còn `02_quests_and_events.md` `SQ-10` ghi Lv.30 theo nhịp Chương 6 — khuyến nghị chốt mốc **Lv.30** đồng nhất toàn game); kích hoạt `BFS-03 Rock Smash` (Module `02` & `07`).",
        "tm_moves": [
            ("knock-off", "Đánh rơi vật phẩm và trừng phạt Pokémon hệ Ma định nhảy vào khiến `High Jump Kick` trượt."),
            ("rock-slide", "Hạ gục các thiên địch hệ Bay như Dragonite, Zapdos hay Gyarados kèm 30% Khựng."),
            ("earthquake", "Phủ hệ Độc và Điện gọn gàng."),
        ],
        "tutor_moves": [
            ("stone-edge", "TM Mở rộng (`TM71` tại `MQ-29`) / Tutor: đòn Đá 100 sức mạnh tỷ lệ chí mạng cao diệt gọn hệ Bay."),
        ],
        "held_items": [
            "**`RLC-FIG-01` Iron-Will Knuckle Band (*Băng Tay Thiết Quyền*)** — Bảo vật hệ Fighting (Module `03`): tăng **`+16%`** sát thương Giác Đấu và **giảm `25%` sát thương phản ngược (recoil/crash)** — cực kỳ giá trị cho `High Jump Kick` / `Axe Kick`!",
            "**White Herb (Thảo Mộc Trắng)** / **Normal Gem (Ngọc Thường)** — Tiêu thụ ngay sau `Close Combat` hoặc `Fake Out` để kích hoạt `Unburden` (2× SPD)!",
            "**Choice Scarf (Khăn Lựa Chọn)** / **Life Orb (Ngọc Sinh Mệnh)** — Tối đa hóa uy lực cho lối đánh `Reckless` + `High Jump Kick`.",
        ],
    },
    107: {
        "nature_ev": "`Adamant` (+ATK/-SpA) khuếch đại bộ Đấm `Iron Fist` hoặc `Jolly` (+SPD/-SpA); EV: `252 ATK / 252 SPD / 4 HP` (hoặc `160 HP / 252 ATK / 96 SPD` cho `Assault Vest`).",
        "alpha_shiny": "**Alpha**: 1% gặp Alpha Lv.56 tại Đỉnh Thử Thách Chiến Thần (mở khi mặc 4 món *Bộ Võ Sư Cực Đạo* ở Module `03`) hoặc Victory Road B1F; **Shiny**: đôi găng quyền anh đỏ rực đổi sang sắc xanh lam tươi nổi bật!",
        "mmo_links": "Phần thưởng chọn nhánh đối trọng với Hitmonlee tại **`SQ-10`** (*Thử Thách Võ Đường Saffron* — Module `02`, mở khóa `TM60 Drain Punch` theo chuẩn `02` & `07`; **lưu ý đồng bộ thiết kế**: đối chiếu Lv.25 của `01_storyline_canon.md` vs Lv.30 của `02_quests_and_events.md` `SQ-10` để chốt 1 mốc thống nhất là **Lv.30**); kích hoạt `BFS-03 Rock Smash` (Module `02` & `07`).",
        "tm_moves": [
            ("swords-dance", "Nhân đôi ATK (+2 bậc) khuếch đại toàn bộ kho Đấm `Iron Fist` (`Drain Punch`, `Mach Punch`, `Bullet Punch`, bộ tam Đấm nguyên tố)."),
            ("earthquake", "Phủ hệ Độc, Lửa và Điện với sát thương lớn."),
            ("rock-slide", "Phủ hệ Bay và Côn Trùng trong các trận Đấu Đôi."),
        ],
        "tutor_moves": [
            ("bulk-up", "TM Mở rộng (`TM08` tại `MQ-15` Silph Co.) / Tutor: gia cố song song +1 ATK và +1 DEF cho lối trụ sân bền bỉ cùng `Drain Punch`."),
        ],
        "held_items": [
            "**`RLC-FIG-01` Iron-Will Knuckle Band (*Băng Tay Thiết Quyền*)** / **`RLC-FIG-02` Zen Counter Sash (*Đai Thiền Hóa Giải*)** — Bảo vật hệ Fighting (Module `03`): tăng **`+16%`** STAB Giác Đấu (`Drain Punch`/`Mach Punch`/`Close Combat`) hoặc giảm **`35%`** đòn `Fairy`/`Psychic`/`Flying` đầu tiên.",
            "**Assault Vest (Áo Giáp Xung Kích)** — Đẩy SpD 110 lên mức tường Đặc biệt, kết hợp `Drain Punch` hồi phục.",
            "**Life Orb (Ngọc Sinh Mệnh)** — Cộng dồn cùng `Iron Fist` để các cú đấm nguyên tố kết liễu gọn kẻ địch.",
        ],
    },
    108: {
        "nature_ev": "`Careful` (+SpD/-SpA) hoặc `Impish` (+DEF/-SpA) cho tường phá thời tiết `Cloud Nine` + `Eviolite`; EV: `252 HP / 252 SpD / 4 DEF` (hoặc `252 HP / 252 DEF / 4 SpD`).",
        "alpha_shiny": "**Alpha**: 1% gặp Alpha Lv.46–52 tại Safari Zone Area 2 / Cerulean Cave 1F–2F (tối thiểu 3 IV 31, sẵn `TM26 Earthquake`); **Shiny**: chuyển toàn thân hồng sang sắc vàng chanh rực rỡ!",
        "mmo_links": "Nhiệm vụ **`SQ-16`** (Trade #4 Cổng Route 18 gần Fuchsia: đổi Golduck hoặc Slowbro lấy Lickitung biệt danh *MARC* Lv.35, hưởng ×1.5 EXP giao dịch vĩnh viễn — Module `02`).",
        "tm_moves": [
            ("flamethrower", "Phủ hệ Thép (`Scizor`, `Steelix`, `Metagross`) và hệ Cỏ vốn dễ chặn tường Normal."),
            ("earthquake", "Phủ hệ Đá và Thép vốn kháng hệ Thường."),
            ("ice-beam", "Mở rộng khả năng đánh Đặc biệt bất ngờ lên hệ Rồng và Bay."),
        ],
        "tutor_moves": [
            ("body-slam", "TM Mở rộng (`TM08B` tại `SQ-08` Snorlax) / Tutor: STAB Thường 85 có 30% gây Tê liệt, vừa gây sát thương vừa làm chậm kẻ địch."),
        ],
        "held_items": [
            "**Eviolite (Đá Tiến Hóa Giả)** — Nhân 1.5× DEF/SpD, phát huy tối đa nền tảng HP 90 của Lickitung.",
            "**`RLC-NOR-02` Chilan Barrier Talisman (*Bùa Hộ Mệnh Kháng Đấu*)** / **`RLC-NOR-01` Silk Resonance Crest (*Huy Hiệu Lụa Cộng Hưởng*)** — Bảo vật hệ Normal (Module `03`): giảm **`35%`** đòn siêu khắc `Fighting` đầu tiên kèm `+1 DEF`, hoặc tăng **`+18%`** sát thương chiêu Thường.",
            "**Leftovers (Thức Ăn Thừa)** — Duy trì sức bền khi làm tường phá thời tiết `Cloud Nine`.",
        ],
    },
    109: {
        "nature_ev": "`Bold` (+DEF/-ATK) tối ưu bức tường DEF 95 + `Will-O-Wisp`; EV: `252 HP / 252 DEF / 4 SpD`.",
        "alpha_shiny": "**Alpha**: 2% gặp Alpha Lv.34–38 tại Pokémon Mansion 1F–B1F vào Ban đêm (tối thiểu 3 IV 31, sẵn `TM61 Will-O-Wisp`); **Shiny**: thân tím đổi thành xanh ngọc lam kèm làn khói tím sáng nổi bật.",
        "mmo_links": "Cư dân tiêu biểu tại Pokémon Mansion Cinnabar (`MQ-18`); cung cấp nguyên liệu hệ Poison chế tạo Bộ Giả Kim Độc Vụ (Module `03`).",
        "tm_moves": [
            ("will-o-wisp", "Đòn Bỏng trấn phái: cắt đôi sát thương Vật lý của đối thủ, biến Koffing thành tường sắt."),
            ("flamethrower", "Phủ hệ Thép miễn nhiễm Độc và hệ Cỏ/Côn Trùng."),
            ("thunderbolt", "Phủ hệ Nước và Bay, ngăn các tường Nước nhảy vào sân tự do."),
        ],
        "tutor_moves": [
            ("toxic-spikes", "Chiêu Egg/Tutor: rải 1–2 lớp gai độc bào mòn toàn đội hình đối phương."),
        ],
        "held_items": [
            "**Eviolite (Đá Tiến Hóa Giả)** — Nâng DEF 95 lên ngưỡng siêu tường Vật lý.",
            "**`RLC-POI-02` Miasma Regrowth Vial (*Lọ Huyết Thanh Tái Tạo*)** — Bảo vật phòng thủ hệ Poison (Module `03`): hồi `1/16` Max HP/lượt và giảm **`25%`** đòn `Ground`/`Psychic` đầu tiên khi HP > 75%.",
            "**`RLC-POI-01` Viper Fang Distiller (*Nanh Độc Tinh Luyện*)** — Bảo vật hệ Poison (Module `03`): tăng **`+14%`** sát thương Độc và `+10%` tỷ lệ gây Độc (`Sludge Bomb` 30% → 40%).",
        ],
    },
    110: {
        "nature_ev": "`Bold` (+DEF/-ATK) chuẩn tường Vật lý chống Setup hoặc `Calm` (+SpD/-ATK) cho bộ 2v2 `Neutralizing Gas`; EV: `252 HP / 252 DEF / 4 SpA`.",
        "alpha_shiny": "**Alpha**: 1% gặp Alpha Lv.54–58 tại Hầm Cống Cổ Fuchsia (mở khi mặc 4 món *Bộ Giả Kim Độc Vụ* ở Module `03`) hoặc Pokémon Mansion B1F; **Shiny**: thân xanh ngọc lam tỏa khói hồng tím cực ấn tượng.",
        "mmo_links": "Chủ lực Gym Fuchsia (Koga — `MQ-17`); mảnh ghép hàng đầu cho đội hình Stall / Co-op Raid tắt Nội tại Boss bằng `Neutralizing Gas` (Module `07`).",
        "tm_moves": [
            ("will-o-wisp", "Chiêu bắt buộc của Weezing phòng thủ: làm tê liệt sức đánh mọi đấu sĩ Vật lý."),
            ("taunt", "Khóa chặt các tường hồi phục, rải bẫy hoặc Pokémon Setup đối phương, cộng hưởng cực mạnh cùng `Neutralizing Gas`."),
            ("flamethrower", "Phủ hệ Thép chính xác 100% thay cho `Heat Wave` (90%) trong Đấu Đơn."),
        ],
        "tutor_moves": [
            ("toxic-spikes", "Chiêu Egg/Tutor: rải 1–2 lớp gai độc gây áp lực cực lớn trong các trận đánh dài hơi."),
        ],
        "held_items": [
            "**`RLC-POI-02` Miasma Regrowth Vial (*Lọ Huyết Thanh Tái Tạo*)** — Bảo vật phòng thủ hệ Poison (Module `03`): hồi `1/16` Max HP mỗi lượt và giảm **`25%`** đòn `Ground`/`Psychic` đầu tiên khi HP > 75%.",
            "**Rocky Helmet (Mũ Đá Gai)** — Rút ngay 1/6 HP của đối thủ Vật lý mỗi khi đánh tiếp xúc vào lớp giáp DEF 120.",
            "**`RLC-POI-01` Viper Fang Distiller (*Nanh Độc Tinh Luyện*)** — Bảo vật hệ Poison (Module `03`): tăng **`+14%`** sát thương Độc và `+10%` tỷ lệ gây Độc.",
        ],
    },
    111: {
        "nature_ev": "`Adamant` (+ATK/-SpA) hoặc `Impish` (+DEF/-SpA) cho bộ `Eviolite` + `Body Press`; EV: `252 HP / 252 ATK / 4 DEF`.",
        "alpha_shiny": "**Alpha**: 2% gặp Alpha Lv.36–42 tại Safari Zone Area 2–3 / Victory Road 1F (tối thiểu 3 IV 31, sẵn `TM75 Swords Dance`); **Shiny**: lớp giáp đá xám chuyển sang màu nâu đồng đỏ rực.",
        "mmo_links": "Biểu tượng phòng tuyến Safari Zone & Gym 8 Viridian (Giovanni — `MQ-20`); tiền thân của `#464 Rhyperior` (`SQ-18` — Module `02`).",
        "tm_moves": [
            ("swords-dance", "Nhân đôi ATK 85 để công phá tường phòng thủ đối phương."),
            ("body-press", "Tận dụng chỉ số DEF 95 cho đòn Giác Đấu phủ hệ Thép/Đá."),
            ("iron-head", "Đòn Thép Vật lý 80 phủ hệ Băng, Tiên và Đá kèm 30% Khựng (không trùng bảng chiêu lên cấp JSON)."),
        ],
        "tutor_moves": [
            ("superpower", "Chiêu Tutor: sát thương Giác Đấu 120 đột biến xử lý hệ Thường và Băng."),
        ],
        "held_items": [
            "**`RLC-GRO-01` Tectonic Silt Core (*Lõi Địa Chấn Hoàng Thổ*)** / **`RLC-ROC-01` Meteorite Edge Stone (*Thiên Thạch Mài Sắc*)** — Bảo vật hệ Ground/Rock (Module `03`): tăng **`+18%`** chiêu Đất hoặc **`+14%`** chiêu Đá kèm `+8%` độ chính xác.",
            "**Eviolite (Đá Tiến Hóa Giả)** — Bù đắp SpD 30 và nâng DEF 95 lên cực cứng trên đường luyện tới Lv.42.",
            "**Choice Band (Băng Lựa Chọn)** / **`RLC-GRO-02` Permafrost-Proof Slab (*Phiến Đá Kháng Hàn*)** — Tối ưu sát thương `Earthquake`/`Stone Edge` hoặc giảm **`35%`** đòn `Ice`/`Water`/`Grass` đầu tiên.",
        ],
    },
    112: {
        "nature_ev": "`Adamant` (+ATK/-SpA) cho bộ phá tường hoặc `Impish` (+DEF/-SpA) cho pháo đài `Eviolite`; EV: `252 HP / 252 ATK / 4 SpD` (hoặc `252 HP / 16 ATK / 240 SpD` cân bằng với `Eviolite`).",
        "alpha_shiny": "**Alpha**: 1% gặp Alpha Lv.56–60 tại Địa Cung Hầm Mỏ Diglett Sâu (mở khi mặc 4 món *Bộ Du Mục Sa Mạc* ở Module `03`) hoặc Cerulean Cave B1F; **Shiny**: thân chuyển sang xám bạc nhạt cùng sừng mũi vàng kim.",
        "mmo_links": "Chủ lực biểu tượng của Giovanni tại Gym 8 Viridian (`MQ-20`); gắn liền **`SQ-18`** tiến hóa **`#464 Rhyperior`** (`Linking Cord` + `Protector` — `#464 Rhyperior` là **Boss Raid 5★** rơi `RLC-GRO-02` & `RLC-ROC-02` ở Module `03`) và tương thích `BFS-03 Rock Smash` / `BFS-06 Strength` (Module `02` & `07`).",
        "tm_moves": [
            ("swords-dance", "Đẩy ATK 130 lên ngưỡng hủy diệt mọi tường không miễn nhiễm."),
            ("body-press", "Tận dụng giáp DEF 120 cực đại để đấm gục tường Thép/Thường."),
            ("iron-head", "Đòn Thép Vật lý 80 phủ hệ Băng (điểm yếu 2×), hệ Tiên và Đá kèm 30% Khựng."),
        ],
        "tutor_moves": [
            ("ice-punch", "Chiêu Tutor/Egg: phủ hệ Cỏ (khắc 4×), Bay và Rồng — diệt gọn Dragonite và Tangrowth."),
            ("superpower", "Chiêu Tutor: đòn Giác Đấu 120 xuyên thủng tường hạng nặng."),
        ],
        "held_items": [
            "**Eviolite (Đá Tiến Hóa Giả)** — Trang bị vàng biến Rhydon thành siêu pháo đài Vật lý (+50% DEF & SpD).",
            "**Protector (Áo Giáp Bảo Hộ)** — Vật phẩm tiến hóa lên `#464 Rhyperior` (Trade hoặc `Linking Cord`).",
            "**`RLC-GRO-01` Tectonic Silt Core (*Lõi Địa Chấn Hoàng Thổ*)** / **`RLC-ROC-02` Monolith Bracing Plate (*Tấm Cố Định Cự Thạch*)** — Bảo vật hệ Ground/Rock (Module `03`): tăng **`+18%`** chiêu Đất hoặc giảm **`35%`** đòn siêu khắc đầu tiên (+1 DEF trong `Sandstorm`).",
        ],
    },
    113: {
        "nature_ev": "`Bold` (+DEF/-ATK) bắt buộc bù đắp DEF 5 cực thấp; EV: `248 HP / 252 DEF / 8 SpD` (hoặc `4 HP / 252 DEF / 252 SpD` tối đa khả năng chịu đòn cùng `Eviolite`).",
        "alpha_shiny": "**Alpha**: 0.5%–1% gặp Alpha Lv.60 cực hiếm tại Thảo Nguyên Tinh Khiết (mở khi mặc 4 món *Bộ Lữ Khách Nguyên Bản* ở Module `03`) hoặc Cerulean Cave 2F (đảm bảo ≥3 IV 31 & 20% cầm sẵn `Lucky Egg`!); **Shiny**: thân hồng chuyển sang màu xanh cốm pha tai xanh lục nổi bật.",
        "mmo_links": "Gắn liền **`SQ-18`** (tiến hóa **`#242 Blissey`** ở `Friendship ≥ 160` — `#242 Blissey` là Boss Raid 4★ Bộ Lữ Khách Nguyên Bản ở Module `03`) và hỗ trợ ấp trứng **`SQ-17`** (thưởng `TM102 Soft-Boiled` — Module `02` & `07`).",
        "tm_moves": [
            ("stealth-rock", "Rải bẫy đá chiến lược cực kỳ dễ dàng nhờ độ bền vô song khi ép Pháp sư đối phương phải đổi sân."),
            ("toxic", "Độc nặng lũy tiến kết liễu mọi tường phòng thủ và pháp sư đối đầu Chansey."),
            ("thunder-wave", "Làm tê liệt các đấu sĩ Vật lý tốc độ cao định nhảy vào khai thác DEF 5."),
        ],
        "tutor_moves": [
            ("seismic-toss", "Chiêu Tutor/Egg cốt lõi (ngoài 60 TM Cốt lõi): gây sát thương cố định bằng đúng cấp độ Level, bỏ qua hoàn toàn chỉ số ATK 5 của Chansey."),
        ],
        "held_items": [
            "**Eviolite (Đá Tiến Hóa Giả)** — Vật phẩm cốt lõi biến Chansey thành bức tường trâu bò nhất game.",
            "**`RLC-NOR-02` Chilan Barrier Talisman (*Bùa Hộ Mệnh Kháng Đấu*)** — Bảo vật phòng thủ hệ Normal (Module `03`): giảm **`35%`** sát thương đòn siêu khắc `Fighting` đầu tiên và tăng `+1` bậc `DEF` (cứu tinh sống còn khi không dùng Eviolite).",
            "**Lucky Egg (Trứng May Mắn)** / **Leftovers (Thức Ăn Thừa)** — Vật phẩm rơi hiếm +50% EXP đặc trưng của Chansey hoặc hồi máu đều đặn khi lên Blissey.",
        ],
    },
    114: {
        "nature_ev": "`Bold` (+DEF/-ATK) / `Relaxed` (+DEF/-SPD) cho tường `Eviolite` + `Regenerator`, hoặc `Modest` (+SpA/-ATK) cho bộ Nắng `Chlorophyll`; EV: `252 HP / 252 DEF / 4 SpD`.",
        "alpha_shiny": "**Alpha**: 2% gặp Alpha Lv.36–40 tại Route 21 / Safari Zone Area 1 khi Trời Nắng (tối thiểu 3 IV 31, sẵn `TM36 Sludge Bomb` và cơ hội có `Regenerator`); **Shiny**: toàn bộ búi dây leo xanh lam chuyển sang sắc xanh lá tươi rực rỡ!",
        "mmo_links": "Gắn liền **`SQ-18`** (*Hồi Sinh Tiến Hóa Liên Thế Hệ* — lên cấp khi biết `Ancient Power` Lv.24 để tiến hóa **`#465 Tangrowth`** — `#465 Tangrowth` là **Boss Raid 5★** rơi Bản vẽ Bộ Hiền Giả Rừng Xanh & Bảo vật `RLC-GRA-02 Dewbark Fire-Shield` ở Module `03`).",
        "tm_moves": [
            ("sludge-bomb", "Phủ hệ Cỏ và Tiên đối phương với 30% gây Nhiễm Độc."),
            ("substitute", "Tạo hình nhân cho lối đánh `SubSeed` kinh điển (`Substitute` + `Leech Seed` + `Sleep Powder`)."),
            ("sunny-day", "Chủ động kích hoạt tốc độ gấp đôi của `Chlorophyll` và nâng cấp `Growth`."),
        ],
        "tutor_moves": [
            ("solar-beam", "TM Mở rộng (`TM22` tại Pokémon Mansion) / Tutor: kết hợp `Chlorophyll` dưới trời Nắng để bắn đòn Cỏ 120 không cần tụ lực."),
        ],
        "held_items": [
            "**Eviolite (Đá Tiến Hóa Giả)** — Đẩy DEF 115 lên ngưỡng siêu tường Vật lý nếu giữ dạng Tangela.",
            "**`RLC-GRA-01` Verdant Seed Amplifier (*Hạt Giống Khuếch Đại Sinh Khí*)** / **`RLC-GRA-02` Dewbark Fire-Shield (*Vỏ Mộc Ngậm Sương Chống Hỏa*)** — Bảo vật hệ Grass (Module `03`): tăng **`+15%`** chiêu Cỏ (`+15%` hút máu `Giga Drain`) hoặc giảm **`35%`** đòn siêu khắc `Fire`/`Ice` đầu tiên.",
            "**Rocky Helmet (Mũ Đá Gai)** — Cộng hưởng tuyệt vời với `Regenerator` để trừng phạt đòn tiếp xúc.",
        ],
    },
    115: {
        "nature_ev": "`Jolly` (+SPD/-SpA) cho bộ công phá tốc độ (cả bản thường lẫn Mega) hoặc `Adamant` (+ATK/-SpA); EV: `252 ATK / 252 SPD / 4 HP` (hoặc `252 HP / 252 ATK / 4 DEF` cho `Assault Vest`).",
        "alpha_shiny": "**Alpha**: 0.5%–1% gặp Alpha Lv.42–48 tại Safari Zone Area 1 & 3 (tối thiểu 3 IV 31, sẵn `TM26 Earthquake`); **Shiny**: lớp da nâu chuyển sang tông xám ô-liu nhạt và bé con trong túi ngả sắc xám tím.",
        "mmo_links": "Tương thích `BFS-05 Surf` & `BFS-06 Strength` (Module `02` & `07`, không chiếm ô chiêu); nổi bật cùng Trang sức **`COS-NOR-01 Champion's Silk Bowtie`** (Module `03`).",
        "tm_moves": [
            ("earthquake", "Phủ hoàn toàn hệ Đá và Thép vốn kháng hệ Thường."),
            ("drain-punch", "Đánh xuyên cả hệ Ma nhờ `Scrappy`, vừa diệt Đá/Thép vừa hồi phục HP cho nền tảng 105 HP."),
            ("rock-slide", "Đòn Đá 75 đánh lan 2v2 phủ hệ Bay/Băng/Lửa/Côn Trùng kèm 30% Khựng (tăng lên ~51% xác suất Khựng cùng `Parental Bond` trên Mega Kangaskhan!)."),
        ],
        "tutor_moves": [
            ("return", "Chiêu Tutor/Move Reminder: STAB Thường đạt 102 sức mạnh ở độ thân thiện tối đa, đánh xuyên hệ Ma với `Scrappy`."),
            ("body-slam", "TM Mở rộng (`TM08B` tại `SQ-08`) / Tutor: STAB Thường 85 kèm 30% gây Tê liệt (đánh xuyên hệ Ma nhờ `Scrappy`)."),
        ],
        "held_items": [
            "**`RLC-NOR-01` Silk Resonance Crest (*Huy Hiệu Lụa Cộng Hưởng*)** / **`RLC-NOR-02` Chilan Barrier Talisman (*Bùa Hộ Mệnh Kháng Đấu*)** — Bảo vật hệ Normal (Module `03`): tăng **`+18%`** chiêu Thường (`+20%` cho `Fake Out` nhờ sức mạnh ≤ 60!) hoặc giảm **`35%`** đòn `Fighting` đầu tiên kèm `+1 DEF`.",
            "**Kangaskhanite (Đá Mega Kangaskhan)** — Mở khóa Mega Kangaskhan (`Parental Bond`) ở giai đoạn Endgame.",
            "**Assault Vest (Áo Giáp Xung Kích)** / **Leftovers (Thức Ăn Thừa)** — Tận dụng độ bền 105/80/80 để trao đổi chiêu thức dài hơi.",
        ],
    },
    116: {
        "nature_ev": "`Modest` (+SpA/-ATK) cho đội hình Mưa `Swift Swim` hoặc `Timid` (+SPD/-ATK); EV: `252 SpA / 252 SPD / 4 DEF`.",
        "alpha_shiny": "**Alpha**: 3% gặp Alpha Lv.24–30 tại Seafoam Islands / Route 19–20 (câu Good Rod hoặc dùng `BFS-08 Dive`, tối thiểu 3 IV 31, sẵn `TM55 Scald`); **Shiny**: sắc xanh da trời chuyển sang xanh ngọc lục bảo tươi sáng.",
        "mmo_links": "Tiền thân của chuỗi **`SQ-18`** & **`SQ-24`** (*Đáy Biển Sevii & Kho Báu San Hô Của Kingdra* — thưởng `TM55 Scald` & `TM59 Dragon Pulse` theo Module `02` & `07`); gặp dễ hơn khi lặn bằng `BFS-08 Dive & Whirlpool`.",
        "tm_moves": [
            ("scald", "STAB Nước Đặc biệt 80 chuẩn xác 100% kèm 30% gây Bỏng — thay thế `Surf` trong ô chiêu (lướt sóng bản đồ dùng `BFS-05 Surf`)."),
            ("ice-beam", "Phủ hệ Cỏ và Rồng hiệu quả cao."),
            ("protect", "Bảo toàn sinh lực trong Đấu Đôi 2v2, câu lượt Mưa hoặc chọn nhịp bật `Focus Energy`."),
        ],
        "tutor_moves": [
            ("surf", "Chiêu Tutor/Move Reminder: STAB Nước diện rộng 90 chuẩn xác 100% cho bộ đội Mưa."),
        ],
        "held_items": [
            "**`RLC-WAT-01` Abyssal Pearl Catalyst (*Trân Châu Hấp Thủy*)** — Bảo vật hệ Water (Module `03`): tăng **`+18%`** sát thương chiêu Nước và hồi `5%` Max HP/lượt dưới thời tiết `Rain`.",
            "**Scope Lens (Thấu Kính Ngắm)** — Kết hợp `Focus Energy` + `Sniper` để đạt 100% chí mạng siêu sát thương!",
            "**Eviolite (Đá Tiến Hóa Giả)** — Gia cố phòng thủ 70/25 trong giai đoạn luyện cấp.",
        ],
    },
    117: {
        "nature_ev": "`Modest` (+SpA/-ATK) hoặc `Timid` (+SPD/-ATK) cho bộ Pháo Chí Mạng `Focus Energy` + `Sniper`; EV: `252 SpA / 252 SPD / 4 DEF`.",
        "alpha_shiny": "**Alpha**: 2% gặp Alpha Lv.44–50 tại Rãnh Biển Seafoam / Tanoby Trench (tối thiểu 3 IV 31, tăng tỷ lệ cầm sẵn `Dragon Scale`); **Shiny**: chuyển sang sắc tím thẫm kèm vây hồng đỏ cực nổi bật.",
        "mmo_links": "Tiền thân trực tiếp của **`#230 Kingdra`** trong **`SQ-18`** (tiến hóa qua `Linking Cord` + `Dragon Scale`) và **`SQ-24`** (*Đáy Biển Sevii & Kho Báu San Hô Của Kingdra* — Module `02`, thưởng `TM55 Scald` & `TM59 Dragon Pulse`; `#230 Kingdra` là Boss Raid 5★ rơi Bản vẽ Bộ Long Kỵ Hoàng Gia & `RLC-DRA-02 Frost-Bane Dragon Scale` ở Module `03`).",
        "tm_moves": [
            ("scald", "STAB Nước Đặc biệt 80 chuẩn xác 100% kèm 30% gây Bỏng, ổn định hơn `Hydro Pump` (lướt sóng bản đồ dùng `BFS-05 Surf` không chiếm ô chiêu)."),
            ("ice-beam", "Phủ hệ Cỏ và Rồng, đặc biệt nguy hiểm khi kết hợp chí mạng từ `Sniper`."),
            ("flash-cannon", "Bổ sung đòn Thép Đặc biệt 80 diệt hệ Tiên (vốn miễn nhiễm `Dragon Pulse`)."),
        ],
        "tutor_moves": [
            ("surf", "Chiêu Tutor/Move Reminder: STAB Nước diện rộng 90 chuẩn xác 100%."),
        ],
        "held_items": [
            "**Dragon Scale (Vảy Rồng)** — Vật phẩm tiến hóa chuyên biệt chỉ dùng để tiến hóa Seadra thành `#230 Kingdra` khi Trade hoặc dùng `Linking Cord` (*không tăng sát thương chiêu hệ Rồng*; nếu cần tăng sát thương `Dragon Pulse` hãy dùng Bảo vật hệ Rồng Module `03` là **`RLC-DRA-01` Elder Wyrm Fang** tăng **`+18%`** chiêu Rồng, hoặc **`RLC-DRA-02` Frost-Bane Dragon Scale** giảm **`35%`** đòn siêu khắc `Ice`/`Fairy`/`Dragon` đầu tiên).",
            "**Scope Lens (Thấu Kính Ngắm)** — Kết hợp `Focus Energy` + `Sniper` cho tỷ lệ chí mạng 100%.",
            "**`RLC-WAT-01` Abyssal Pearl Catalyst (*Trân Châu Hấp Thủy*)** / **Eviolite (Đá Tiến Hóa Giả)** — Bảo vật hệ Water (Module `03`: **`+18%`** chiêu Nước, hồi `5%` HP/lượt dưới `Rain`) hoặc nâng DEF 95 lên siêu cứng.",
        ],
    },
    118: {
        "nature_ev": "`Adamant` (+ATK/-SpA) cho bộ `Swift Swim` / `Lightning Rod` hoặc `Jolly` (+SPD/-SpA); EV: `252 ATK / 252 SPD / 4 HP`.",
        "alpha_shiny": "**Alpha**: 3% gặp Alpha Lv.22–28 tại sông hồ Route 24–25 / Fuchsia City khi Trời Mưa (tối thiểu 3 IV 31, cơ hội có `Lightning Rod`); **Shiny**: mảng vảy đỏ cam biến thành sắc vàng cam sáng nhẹ.",
        "mmo_links": "Loài cá sông tiêu biểu cho hoạt động câu cá (`SQ-06` Ngư Phủ Kanto — Module `02`); hỗ trợ `BFS-07 Waterfall` khi tiến hóa thành Seaking.",
        "tm_moves": [
            ("ice-beam", "Phủ hệ Cỏ — điểm yếu duy nhất còn lại khi Goldeen có Nội tại `Lightning Rod` (cộng hưởng trực tiếp mức tăng +1 SpA)!"),
            ("scald", "STAB Nước 80 kèm 30% gây Bỏng, khai thác trực tiếp mức `+1 SpA` mỗi khi hút đòn Điện từ `Lightning Rod`."),
            ("knock-off", "Tước vật phẩm và bổ sung sát thương Bóng Tối linh hoạt."),
        ],
        "tutor_moves": [
            ("drill-run", "Chiêu Tutor: đòn Đất Vật lý 80 tỷ lệ chí mạng cao phủ hệ Điện và Độc."),
        ],
        "held_items": [
            "**`RLC-WAT-01` Abyssal Pearl Catalyst (*Trân Châu Hấp Thủy*)** — Bảo vật hệ Water (Module `03`): tăng **`+18%`** sát thương chiêu Nước (hồi `5%` HP/lượt dưới `Rain`).",
            "**Eviolite (Đá Tiến Hóa Giả)** — Nâng DEF 60 / SpD 50 trong quá trình huấn luyện tới Lv.33.",
            "**Lum Berry (Quả Lum)** — Tự giải trạng thái bất lợi để duy trì mạch tấn công.",
        ],
    },
    119: {
        "nature_ev": "`Adamant` (+ATK/-SpA) cho bộ `Assault Vest` / `Choice Band` hoặc `Brave`/`Lonely` (+ATK/-DEF) nếu phối `Ice Beam`/`Scald` cùng `+1 SpA` từ `Lightning Rod`; EV: `252 HP / 252 ATK / 4 SpD` (hoặc `252 ATK / 252 SPD / 4 HP` dưới Mưa).",
        "alpha_shiny": "**Alpha**: 2% gặp Alpha Lv.44–50 tại hồ nước Safari Zone / Route 23 (câu Super Rod khi Trời Mưa, tối thiểu 3 IV 31, cơ hội có `Lightning Rod`); **Shiny**: sắc đỏ cam đậm chuyển sang màu cam vàng tươi sáng.",
        "mmo_links": "Tương thích biểu tượng cho Kỹ năng Địa hình Đồng hành `BFS-07 Waterfall` (Module `02` & `07`, không chiếm ô chiêu) — loài cá vượt thác đặc trưng Kanto.",
        "tm_moves": [
            ("knock-off", "Tước vật phẩm tường phòng thủ và phủ hệ Ma/Tâm Linh."),
            ("ice-beam", "Phủ trực diện hệ Cỏ (điểm yếu duy nhất khi có `Lightning Rod`) và hệ Rồng/Bay, tận dụng ngay mốc `+1 SpA` sau khi hút đòn Điện!"),
            ("scald", "STAB Nước 80 kèm 30% gây Bỏng, khai thác trực tiếp buff `+1 SpA` từ `Lightning Rod` trong bộ `Assault Vest`."),
        ],
        "tutor_moves": [
            ("drill-run", "Chiêu Tutor: đòn Đất 80 tỷ lệ chí mạng cao, phản công trực tiếp các Pokémon hệ Điện bị `Lightning Rod` chặn đứng!"),
            ("flip-turn", "Chiêu Tutor/Egg: tạo nhịp rút lui chiến thuật sau khi hút thành công đòn Điện của đối phương."),
        ],
        "held_items": [
            "**Assault Vest (Áo Giáp Xung Kích)** — Đẩy SpD 80 lên ngưỡng chống Pháp sư Điện/Nước cực tốt cùng `Lightning Rod`.",
            "**`RLC-WAT-01` Abyssal Pearl Catalyst (*Trân Châu Hấp Thủy*)** / **`RLC-WAT-02` Tidebreaker Surge Shell (*Vỏ Sò Chống Xung Điện*)** — Bảo vật hệ Water (Module `03`): tăng **`+18%`** chiêu Nước (hồi `5%` HP/lượt dưới `Rain`) hoặc giảm **`35%`** đòn `Grass` đầu tiên.",
            "**Choice Band (Băng Lựa Chọn)** — Tối đa hóa công phá của bộ `Waterfall` / `Megahorn` / `Poison Jab` / `Knock Off`.",
        ],
    },
    120: {
        "nature_ev": "`Timid` (+SPD/-ATK) tối đa hóa tốc độ 85 chuẩn bị cho Starmie hoặc `Modest` (+SpA/-ATK); EV: `252 SpA / 252 SPD / 4 SpD`.",
        "alpha_shiny": "**Alpha**: 2% gặp Alpha Lv.30–36 vào Ban đêm tại Seafoam Islands / Route 20 (tối thiểu 3 IV 31, tỷ lệ cao rơi `Star Piece`!); **Shiny**: thân nâu đổi thành sắc trắng bạc ánh xanh ngọc tuyệt đẹp cùng lõi đỏ thẫm.",
        "mmo_links": "Tương thích `BFS-02 Flash` (phát sáng sinh học từ lõi ngọc — Module `02` & `07`) & `BFS-05 Surf`; tiền thân của chủ lực biểu tượng Gym 2 Cerulean (Misty — `#121 Starmie` mở màn Phần 3 `06_pokedex_121_181.md`).",
        "tm_moves": [
            ("ice-beam", "Mảnh ghép đầu của bộ phủ huyền thoại BoltBeam, diệt gọn hệ Cỏ và Rồng."),
            ("thunderbolt", "Mảnh ghép thứ hai của BoltBeam, xử lý nhanh các Pokémon hệ Nước đối thủ."),
            ("dazzling-gleam", "Phủ hệ Bóng Tối và Rồng (chuẩn bị sẵn cho giai đoạn tiến hóa lên `#121 Starmie` hệ Psychic)."),
        ],
        "held_items": [
            "**`RLC-WAT-01` Abyssal Pearl Catalyst (*Trân Châu Hấp Thủy*)** — Bảo vật hệ Water (Module `03`): tăng **`+18%`** sát thương chiêu Nước (hồi `5%` HP/lượt dưới `Rain`).",
            "**Eviolite (Đá Tiến Hóa Giả)** — Gia cố bộ phòng thủ 55/55 để dùng `Rapid Spin` + `Recover` cực bền.",
            "**Life Orb (Ngọc Sinh Mệnh)** — Tối đa hóa công phá BoltBeam + `Analytic`.",
        ],
    },
}

# Exact targeted text replacements to sanitize prose across POKEMON_META
TEXT_FIXES: list[tuple[str, str]] = [
    # 1. Remove non-roster opponent examples
    (
        "Scizor, Skarmory, Ferrothorn, Metagross",
        "Scizor, Steelix, Metagross",
    ),
    (
        "Groudon, Rayquaza lẫn Machamp",
        "Rhyperior, Tyranitar lẫn Machamp",
    ),
    (
        "Gengar hay Dusclops",
        "Gengar, Mimikyu, Dragapult hay Annihilape",
    ),
    # 2. Fix Buddy Field Skills contradiction on #083 Farfetch'd & habitat Surf mentions
    (
        "đồng thời bộ chiêu False Swipe + Swords Dance + Fly/Cut biến Farfetch'd thành trợ thủ thám hiểm và săn Pokédex tuyệt vời.",
        "đồng thời bộ chiêu False Swipe + Swords Dance kết hợp khả năng kích hoạt Hệ thống 8 Kỹ năng Địa hình Đồng hành không chiếm ô chiêu (`BFS-01 Cut` & `BFS-04 Fly` theo Module `02` & `07`) biến Farfetch'd thành trợ thủ thám hiểm và săn Pokédex tuyệt vời.",
    ),
    (
        "Lướt sóng Surf",
        "Lướt sóng (`BFS-05 Surf`)",
    ),
    # 3. Fix prose references to TMs using unified LIVE 07 codes (01/02/07)
    (
        "Đi cùng TM Swords Dance, Wild Charge và High Horsepower, Rapidash",
        "Đi cùng `TM75 Swords Dance` cùng các chiêu Tutor/Egg `Wild Charge` và `High Horsepower`, Rapidash",
    ),
    (
        "Kết hợp Scald gây Bỏng làm giảm sát thương Vật lý đối thủ và Knock Off/Flip Turn từ TM, Tentacruel",
        "Kết hợp `TM55 Scald` gây Bỏng làm giảm sát thương Vật lý đối thủ cùng `TM46 Knock Off` (và chiêu Tutor `Flip Turn`), Tentacruel",
    ),
    (
        "dùng bộ ba chuẩn giải đấu: TM **`Seismic Toss`** (gây sát thương cố định theo cấp độ) + **`Toxic`** + **`Soft-Boiled`**",
        "dùng bộ ba chuẩn giải đấu: chiêu Tutor/Egg **`Seismic Toss`** (gây sát thương cố định theo cấp độ) + **`TM06 Toxic`** + **`Soft-Boiled`**",
    ),
    (
        "TM `Drill Run` và `Knock Off`",
        "`TM46 Knock Off` và chiêu Tutor `Drill Run`",
    ),
    (
        "bộ phủ huyền thoại **BoltBeam** (TM `Thunderbolt` + `Ice Beam`)",
        "bộ phủ huyền thoại **BoltBeam** (`TM24 Thunderbolt` + `TM13 Ice Beam`)",
    ),
    (
        "kết hợp với TM Trick Room",
        "kết hợp với `TM92 Trick Room`",
    ),
    (
        "bằng TM **`Body Press`**",
        "bằng **`TM88 Body Press`**",
    ),
    # 4. Fighting Dojo Lv.25 vs Lv.30 alignment note on #106 Hitmonlee & #107 Hitmonchan
    (
        "**Fighting Dojo (Võ đường Saffron City)** — phần thưởng chọn 1 trong 2 (Hitmonlee hoặc Hitmonchan) ở Lv.25 sau khi đánh bại Karate Master;",
        "**Fighting Dojo (Võ đường Saffron City — Nhiệm vụ `SQ-10`)** — phần thưởng chọn 1 trong 2 (Hitmonlee hoặc Hitmonchan) sau khi đánh bại Võ Sư Karate Koichi *(ghi chú đối chiếu: `01_storyline_canon.md` ghi Lv.25 theo bản gốc Kanto, `02_quests_and_events.md` `SQ-10` ghi Lv.30 theo nhịp Chương 6 — khuyến nghị chốt thống nhất mốc **Lv.30**)*;",
    ),
    # 5. Clarify MQ-11 Game Corner & SQ-16 NPC trades in habitat
    (
        "**Celadon Game Corner**.",
        "**Celadon Game Corner** (liên kết khu vực nhiệm vụ `MQ-11` — Module `02`).",
    ),
    (
        "**Trao đổi NPC tại Vermilion City** (đổi Spearow lấy Farfetch'd có biệt danh *CH'DING*, kèm sẵn vật phẩm `Leek`);",
        "**Trao đổi NPC tại Vermilion City (`SQ-16` Trade #3)** (đổi Spearow lấy Farfetch'd biệt danh *CH'DING* Lv.20 kèm sẵn vật phẩm `Leek`);",
    ),
    (
        "**Trao đổi NPC tại Cổng Route 18** (đổi Slowbro/Golduck lấy Lickitung biệt danh *MARC*);",
        "**Trao đổi NPC tại Cổng Route 18 (`SQ-16` Trade #4)** (đổi Golduck/Slowbro lấy Lickitung biệt danh *MARC* Lv.35);",
    ),
    # 6. Unify Vietnamese type names strictly to 03_types_and_elemental_gear.md (Côn Trùng, Tâm Linh, Giác Đấu)
    ("đòn hệ Bọ", "đòn hệ Côn Trùng"),
    ("hệ Cỏ, Bọ và Thép", "hệ Cỏ, Côn Trùng và Thép"),
    ("hệ Bay và Bọ", "hệ Bay và Côn Trùng"),
    ("hệ Cỏ/Bọ", "hệ Cỏ/Côn Trùng"),
    ("hệ Lửa, Bay, Băng và Bọ", "hệ Lửa, Bay, Băng và Côn Trùng"),
    ("sự kiện Dị biến Tâm linh", "sự kiện Dị biến Tâm Linh"),
    # 7. Unify hyphenated move names in prose/effects if any space-separated remain
    ("Will O Wisp", "Will-O-Wisp"),
    ("U Turn", "U-turn"),
    ("Double Edge", "Double-Edge"),
    ("Self Destruct", "Self-Destruct"),
    ("Soft Boiled", "Soft-Boiled"),
    ("Freeze Dry", "Freeze-Dry"),
    ("X Scissor", "X-Scissor"),
]
