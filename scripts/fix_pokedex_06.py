#!/usr/bin/env python3
r"""
Fixer script for e:\Project\Pokemon\docs\plan\06_pokedex_121_181.md (Vòng sửa 1).
Applies all 10 QA Auditor fixes with strict assertions and cross-module synchronization
against docs/plan/data/*.json and modules 01, 02, 03, 04, 05, 07.
"""
import json
import pathlib
import re

BASE = pathlib.Path(r"e:\Project\Pokemon\docs\plan")
TARGET_FILE = BASE / "06_pokedex_121_181.md"

# Load canonical JSON data
ROSTER = {p["id"]: p for p in json.loads((BASE / "data/pokemon_roster.json").read_text(encoding="utf-8"))}
MOVES_LIST = json.loads((BASE / "data/moves_database.json").read_text(encoding="utf-8"))
MOVES_DB = {}
for m in MOVES_LIST:
    MOVES_DB[re.sub(r"[^a-z0-9]", "", m["name"].lower())] = m
    MOVES_DB[re.sub(r"[^a-z0-9]", "", m["display_name"].lower())] = m

# Load canonical 60 TMs from 07_moves_tms_and_abilities.md
T07_TEXT = (BASE / "07_moves_tms_and_abilities.md").read_text(encoding="utf-8")
TMS_60 = {}
for match in re.finditer(r"^\|\s*\*\*(TM\d{2})\*\*\s*\|\s*\*\*([^*]+)\*\*", T07_TEXT, re.M):
    code, name = match.group(1), match.group(2).strip()
    TMS_60[re.sub(r"[^a-z0-9]", "", name.lower())] = (code, name)
assert len(TMS_60) == 60, f"Expected 60 TMs from 07, got {len(TMS_60)}"

# Canonical 36 Battle Relics from 03_types_and_elemental_gear.md
RELIC_OFF = {
    "normal": "`RLC-NOR-01` **Silk Resonance Crest** (*Huy Hiệu Lụa Cộng Hưởng* — `+18%` Normal, `+20%` chiêu lực ≤60; chuẩn hóa từ *Silk Scarf*)",
    "fire": "`RLC-FIR-01` **Emberheart Cinder Core** (*Lõi Hỏa Tâm Rực Cháy* — `+15%` Fire & `+5%` tỷ lệ gây Burn; chuẩn hóa từ *Charcoal*)",
    "water": "`RLC-WAT-01` **Abyssal Pearl Catalyst** (*Trân Châu Hấp Thủy* — `+18%` Water, hồi `5%` Max HP khi đánh trúng dưới Mưa; chuẩn hóa từ *Mystic Water*)",
    "grass": "`RLC-GRA-01` **Verdant Seed Amplifier** (*Hạt Giống Khuếch Đại Sinh Khí* — `+15%` Grass & `+15%` lượng HP hút máu; chuẩn hóa từ *Miracle Seed*)",
    "electric": "`RLC-ELE-01` **Magnetron Arc Coil** (*Cuộn Từ Trường Cao Thế* — `+16%` Electric & `+5%` chính xác cho chiêu Acc <100%; chuẩn hóa từ *Magnet*)",
    "ice": "`RLC-ICE-01` **Permafrost Prism Shard** (*Lăng Kính Băng Vĩnh Cửu* — `+18%` Ice, lên `+20%` dưới Snow/Hail; chuẩn hóa từ *Never-Melt Ice*)",
    "fighting": "`RLC-FIG-01` **Iron-Will Knuckle Band** (*Băng Tay Thiết Quyền* — `+16%` Fighting & giảm `25%` phản lực; chuẩn hóa từ *Black Belt*)",
    "poison": "`RLC-POI-01` **Viper Fang Distiller** (*Nanh Độc Tinh Luyện* — `+14%` Poison & `+10%` tỷ lệ gây Poison; chuẩn hóa từ *Poison Barb*)",
    "ground": "`RLC-GRO-01` **Tectonic Silt Core** (*Lõi Địa Chấn Hoàng Thổ* — `+18%` Ground, xuyên hiệu ứng giảm từ Grassy Terrain trong Sandstorm; chuẩn hóa từ *Soft Sand*)",
    "flying": "`RLC-FLY-01` **Gale-Feather Crest** (*Lông Vũ Cuồng Phong* — `+16%` Flying & `+5%` chính xác cho chiêu Acc <100%; chuẩn hóa từ *Sharp Beak*)",
    "psychic": "`RLC-PSY-01` **Twisted Astral Spoon** (*Thìa Niệm Lực Xoắn* — `+18%` Psychic, xuyên nửa Light Screen trên Psychic Terrain; chuẩn hóa từ *Twisted Spoon*)",
    "bug": "`RLC-BUG-01` **Silver Pollen Lens** (*Thấu Kính Phấn Bạc* — `+20%` Bug chạm trần; chuẩn hóa từ *Silver Powder*)",
    "rock": "`RLC-ROC-01` **Meteorite Edge Stone** (*Thiên Thạch Mài Sắc* — `+14%` Rock & `+8%` chính xác cho chiêu Acc <100%; chuẩn hóa từ *Hard Stone*)",
    "ghost": "`RLC-GHO-01` **Spellbound Spirit Tag** (*Bùa Chú U Linh* — `+16%` Ghost, lên `+20%` đánh mục tiêu dính Trạng thái chính; chuẩn hóa từ *Spell Tag*)",
    "dragon": "`RLC-DRA-01` **Elder Wyrm Fang** (*Nanh Cổ Long* — `+18%` Dragon & chống Confusion 1 lần sau Outrage; chuẩn hóa từ *Dragon Fang*)",
    "dark": "`RLC-DAR-01` **Eclipse Dread Shades** (*Kính Đen Nhật Thực* — `+16%` Dark, lên `+20%` đánh mục tiêu đang có buff; chuẩn hóa từ *Black Glasses*)",
    "steel": "`RLC-STE-01` **Tempered Alloy Coat** (*Lớp Phủ Hợp Kim Tôi Luyện* — `+16%` Steel & `+5%` tỷ lệ hiệu ứng phụ; chuẩn hóa từ *Metal Coat*)",
    "fairy": "`RLC-FAI-01` **Pixie Starlight Ribbon** (*Dải Lụa Tinh Quang* — `+15%` Fairy & `+10%` HP hồi phục cho Moonlight/Draining Kiss; chuẩn hóa từ *Pixie Plate*)",
}

RELIC_DEF = {
    "normal": "`RLC-NOR-02` **Chilan Barrier Talisman** (*Bùa Hộ Mệnh Kháng Đấu* — giảm `35%` đòn Fighting siêu khắc đầu tiên +1 DEF)",
    "fire": "`RLC-FIR-02` **Obsidian Steam Ward** (*Hộ Phù Hắc Diện Kháng Thủy* — giảm `35%` đòn Water/Rock siêu khắc đầu tiên, hồi 10% HP dưới Nắng)",
    "water": "`RLC-WAT-02` **Tidebreaker Surge Shell** (*Vỏ Sò Chống Xung Điện* — giảm `35%` đòn Electric/Grass siêu khắc đầu tiên & xóa giảm SPD)",
    "grass": "`RLC-GRA-02` **Dewbark Fire-Shield** (*Vỏ Mộc Ngậm Sương Chống Hỏa* — giảm `35%` đòn Fire/Ice siêu khắc đầu tiên)",
    "electric": "`RLC-ELE-02` **Aero-Static Grounding Orb** (*Cầu Tĩnh Điện Kháng Địa* — giảm `35%` đòn Ground siêu khắc đầu tiên +1 SPD)",
    "ice": "`RLC-ICE-02` **Glacial Bastion Mirror** (*Gương Băng Phản Lực* — giảm `35%` đòn siêu khắc đầu tiên & `-1` SPD kẻ đánh cận chiến)",
    "fighting": "`RLC-FIG-02` **Zen Counter Sash** (*Đai Thiền Hóa Giải* — giảm `35%` đòn Fairy/Psychic/Flying siêu khắc đầu tiên & chống Flinch)",
    "poison": "`RLC-POI-02` **Miasma Regrowth Vial** (*Lọ Huyết Thanh Tái Tạo* — hồi `1/16` Max HP/lượt cho hệ Poison & giảm `25%` đòn Ground/Psychic đầu tiên khi HP >75%)",
    "ground": "`RLC-GRO-02` **Permafrost-Proof Slab** (*Phiến Đá Kháng Hàn* — giảm `35%` đòn Ice/Water/Grass siêu khắc đầu tiên)",
    "flying": "`RLC-FLY-02` **Cloudstep Hazard Boots** (*Ủng Vân Bộ Xuyên Bẫy* — miễn nhiễm 100% 4 Bẫy Sân tương đương Heavy-Duty Boots)",
    "psychic": "`RLC-PSY-02` **Mind-Mirror Aegis** (*Lá Chắn Gương Tâm* — giảm `35%` đòn Dark/Ghost/Bug siêu khắc đầu tiên)",
    "bug": "`RLC-BUG-02` **Molting Escape Husk** (*Vỏ Lột Thoát Xác* — giảm `35%` đòn Fire/Rock/Flying siêu khắc đầu tiên & cho phép Switch-out cuối lượt)",
    "rock": "`RLC-ROC-02` **Monolith Bracing Plate** (*Tấm Cố Định Cự Thạch* — giảm `35%` đòn siêu khắc đầu tiên, +1 DEF trong Bão Cát)",
    "ghost": "`RLC-GHO-02` **Phase-Shift Veil** (*Màn Che Hoán Ảnh* — giảm `35%` đòn Ghost/Dark siêu khắc đầu tiên & `-1` ATK/SpA kẻ tiếp xúc)",
    "dragon": "`RLC-DRA-02` **Frost-Bane Dragon Scale** (*Vảy Rồng Kháng Băng Tiên* — giảm `35%` đòn Ice/Fairy/Dragon siêu khắc đầu tiên)",
    "dark": "`RLC-DAR-02` **Umbral Counter Cloak** (*Áo Choàng Ám Phản* — giảm `35%` đòn Fighting/Fairy/Bug siêu khắc đầu tiên & chống tụt chỉ số)",
    "steel": "`RLC-STE-02` **Thermite-Proof Alloy Core** (*Lõi Cách Nhiệt Chống Hỏa* — giảm `35%` đòn Fire/Ground/Fighting siêu khắc đầu tiên & miễn Burn)",
    "fairy": "`RLC-FAI-02` **Silver-Mist Purification Charm** (*Bùa Thanh Tẩy Sương Bạc* — giảm `35%` đòn Steel/Poison siêu khắc đầu tiên & giải Độc)",
}

# Custom defensive Battle Relic pick per Pokémon (chosen by tactical synergy from Module 03)
CUSTOM_DEF_TYPE = {
    121: "water",     # Starmie
    122: "psychic",   # Mr. Mime
    123: "flying",    # Scyther (4x Rock -> Cloudstep Hazard Boots)
    124: "ice",       # Jynx
    125: "electric",  # Electabuzz
    126: "fire",      # Magmar
    127: "bug",       # Pinsir
    128: "normal",    # Tauros
    129: "water",     # Magikarp
    130: "flying",    # Gyarados (Cloudstep Hazard Boots or Tidebreaker Surge Shell)
    131: "ice",       # Lapras
    132: "normal",    # Ditto
    133: "normal",    # Eevee
    134: "water",     # Vaporeon
    135: "electric",  # Jolteon
    136: "fire",      # Flareon
    137: "normal",    # Porygon
    138: "rock",      # Omanyte
    139: "rock",      # Omastar
    140: "rock",      # Kabuto
    141: "rock",      # Kabutops
    142: "flying",    # Aerodactyl
    143: "normal",    # Snorlax
    144: "flying",    # Articuno (4x Rock -> Cloudstep Hazard Boots)
    145: "flying",    # Zapdos
    146: "flying",    # Moltres (4x Rock -> Cloudstep Hazard Boots)
    147: "dragon",    # Dratini
    148: "dragon",    # Dragonair
    149: "flying",    # Dragonite (Multiscale -> Cloudstep Hazard Boots)
    150: "psychic",   # Mewtwo
    151: "psychic",   # Mew
    169: "flying",    # Crobat (Cloudstep / Miasma)
    182: "grass",     # Bellossom
    186: "water",     # Politoed
    196: "psychic",   # Espeon
    197: "dark",      # Umbreon
    208: "steel",     # Steelix
    212: "steel",     # Scizor (4x Fire -> Thermite-Proof Alloy Core)
    230: "dragon",    # Kingdra
    233: "normal",    # Porygon2
    242: "normal",    # Blissey
    248: "rock",      # Tyranitar
    282: "psychic",   # Gardevoir
    359: "dark",      # Absol
    376: "steel",     # Metagross
    445: "ground",    # Garchomp (4x Ice -> Permafrost-Proof Slab)
    448: "fighting",  # Lucario
    462: "steel",     # Magnezone (4x Ground -> Thermite-Proof Alloy Core)
    464: "ground",    # Rhyperior
    465: "grass",     # Tangrowth
    466: "electric",  # Electivire
    467: "fire",      # Magmortar
    470: "grass",     # Leafeon
    471: "ice",       # Glaceon
    474: "normal",    # Porygon-Z
    658: "water",     # Greninja
    700: "fairy",     # Sylveon
    778: "ghost",     # Mimikyu
    887: "dragon",    # Dragapult
    900: "bug",       # Kleavor
    979: "ghost",     # Annihilape
}

def replace_exact(text: str, old: str, new: str, label: str) -> str:
    count = text.count(old)
    assert count == 1, f"[{label}] Expected exactly 1 occurrence, found {count} for:\n{old[:140]!r}"
    return text.replace(old, new, 1)


def main():
    text = TARGET_FILE.read_text(encoding="utf-8")

    # =========================================================================
    # 1. HEADER, OVERVIEW & TABLES A / B / C
    # =========================================================================
    text = replace_exact(
        text,
        "Toàn bộ nhánh tiến hóa trao đổi đều hỗ trợ song song **Trao đổi trực tuyến** lẫn vật phẩm đơn chơi **Link Cable (Dây Liên Kết)** để người chơi offline vẫn hoàn thành 181/181 Pokédex.",
        "Toàn bộ nhánh tiến hóa trao đổi đều hỗ trợ song song **Trao đổi trực tuyến** lẫn vật phẩm đơn chơi **Linking Cord (Dây Liên Kết)** (nhận từ `SQ-18` hoặc mua bằng Điểm Nghiên cứu) để người chơi offline vẫn hoàn thành 181/181 Pokédex.",
        "Overview L10 Linking Cord",
    )

    text = replace_exact(
        text,
        "3. **9 Siêu sao Mở rộng Đa thế hệ (Iconic Expansion Superstars)**: Dàn biểu tượng chiến thuật bậc nhất các thế hệ sau (`#248 Tyranitar`, `#282 Gardevoir`, `#359 Absol`, `#376 Metagross`, `#445 Garchomp`, `#448 Lucario`, `#658 Greninja`, `#778 Mimikyu`, `#887 Dragapult`), đóng vai trò mục tiêu săn tìm Hậu truyện thông qua **Quần đảo Sevii (Đảo 1 đến Đảo 7)**, **Hang Raid 5–6 Sao (Raid Den)**, **Sự kiện Thời tiết Đặc biệt** và **Thử thách Rematch Võ đường / Gym**.",
        "3. **9 Siêu sao Mở rộng Đa thế hệ (Iconic Expansion Superstars)**: Dàn biểu tượng chiến thuật bậc nhất các thế hệ sau (`#248 Tyranitar`, `#282 Gardevoir`, `#359 Absol`, `#376 Metagross`, `#445 Garchomp`, `#448 Lucario`, `#658 Greninja`, `#778 Mimikyu`, `#887 Dragapult`), đóng vai trò mục tiêu săn bắt **trực tiếp dạng trưởng thành** ở Hậu truyện (Season 1) thông qua chuỗi Nhiệm vụ Phụ **`SQ-25`–`SQ-28`**, Sự kiện Thời tiết Toàn server **`WE-05`–`WE-08`** (`02_quests_and_events.md`) và **Co-op Raid 5–6 Sao**.",
        "Overview L11 9 Superstars",
    )

    # Insert Conventions block right after the 18-Type table
    old_type_end = """| **Rock** | Đá | **Ghost** | Ma | **Dragon** | Rồng |
| **Dark** | Bóng tối | **Steel** | Thép | **Fairy** | Tiên |

### Lộ trình Mở khóa 5 Huyền thoại Kanto, 21 Tiến hóa Liên thế hệ & 9 Siêu sao Mở rộng"""

    new_type_end = """| **Rock** | Đá | **Ghost** | Ma | **Dragon** | Rồng |
| **Dark** | Bóng tối | **Steel** | Thép | **Fairy** | Tiên |

### Quy ước Đồng bộ Hệ thống, Thang Độ hiếm & Cân bằng Nội tại (Chuẩn Liên Module `01`–`07`)

- **Thang 5 Bậc Độ hiếm Thống nhất (đồng bộ `04_pokedex_001_060.md`)**: Toàn bộ 181 loài dùng đúng 5 bậc: **Phổ biến** (*Common*), **Ít gặp** (*Uncommon*), **Hiếm** (*Rare* — bao gồm nhóm Hiếm Cao cấp / Endgame như Hóa thạch, Lapras, Snorlax, các Tiến hóa Liên thế hệ và các Siêu sao ngoài BST 600), **Bán Huyền thoại** (*Pseudo-Legendary* — 5 loài BST 600: `#149 Dragonite`, `#248 Tyranitar`, `#376 Metagross`, `#445 Garchomp`, `#887 Dragapult`), và **Huyền thoại / Thần thoại** (*Legendary / Mythical* — `#144–#146`, `#150`, `#151`). Tài liệu không tạo thêm bậc ngoài thang chuẩn.
- **Chuẩn 60 Đĩa Kỹ thuật (`TM01`–`TM60`, đồng bộ `07_moves_tms_and_abilities.md`)**: Mục **TM khuyến nghị** trong từng hồ sơ chỉ liệt kê các đĩa tồn tại trong danh mục 60 TM chuẩn (gắn đúng mã `TM01`–`TM60`); các chiêu chiến thuật giá trị nằm ngoài 60 TM (đều khớp 100% `moves_database.json`) được tách minh bạch sang tiểu mục **Chiêu Mở rộng (Move Tutor / Egg Move — ngoài 60 TM)**.
- **Chuẩn 36 Bảo vật Chiến đấu (`RLC-NOR-01`–`RLC-FAI-02`, đồng bộ `03_types_and_elemental_gear.md`)**: Mỗi hồ sơ ánh xạ trực tiếp sang mã Bảo vật Tấn công (`-01`, thưởng sát thương `+14%` đến `+20%` kèm hiệu ứng phụ chuẩn PvP Rank, tham chiếu vật phẩm gốc) và Bảo vật Phòng thủ/Chiến thuật (`-02`, giảm `35%` đòn siêu khắc đầu tiên hoặc miễn bẫy sân).
- **Chuẩn 8 Kỹ năng Địa hình Đồng hành (`BFS-01`–`BFS-08`, đồng bộ `02` & `07`)**: Xóa bỏ hoàn toàn cơ chế *HM Slave* chiếm ô chiêu chiến đấu; mọi yêu cầu vượt địa hình ngoài bản đồ dẫn chiếu đúng mã `BFS-01 Cut`, `BFS-02 Flash`, `BFS-03 Rock Smash`, `BFS-04 Fly`, `BFS-05 Surf`, `BFS-06 Strength`, `BFS-07 Waterfall`, `BFS-08 Dive & Whirlpool`.
- **Quy ước Roster 181 (Season 1) vs 19 Loài ngoài Roster**: Trường `Chuỗi tiến hóa gốc (JSON)` bảo toàn chuỗi nguyên tác để đối chiếu dữ liệu; tuy nhiên **19 loài tiền tiến hóa / sơ sinh** (`Larvitar`, `Pupitar`, `Ralts`, `Kirlia`, `Beldum`, `Metang`, `Gible`, `Gabite`, `Riolu`, `Froakie`, `Frogadier`, `Dreepy`, `Drakloak`, `Mime Jr.`, `Smoochum`, `Elekid`, `Magby`, `Munchlax`, `Happiny`) **KHÔNG nằm trong roster 181 loài Season 1** (dự kiến mở rộng ở Season 2–3). Trong Season 1, 9 Siêu sao được thu phục trực tiếp ở dạng trưởng thành và nhân giống 6 dòng Kanto nở trực tiếp dạng cơ sở Kanto trong roster 181.
- **Quy tắc Cân bằng Hiện đại (Gen VIII–IX) cho Nội tại so với `abilities_database.json`**: Dòng mô tả nền của mỗi Nội tại bám sát `abilities_database.json`, đồng thời Battle Engine áp dụng 4 cập nhật cân bằng hiện đại (Gen VIII–IX): (1) **`Weak Armor`** giảm `-1` DEF và tăng **`+2` SPD** (chuỗi nền JSON ghi `+1` SPD); (2) **`Inner Focus`** miễn nhiễm cả Chùn bước (Flinch) lẫn **`Intimidate`**; (3) **`Oblivious`** miễn nhiễm Mê hoặc/`Captivate` lẫn **`Taunt` và `Intimidate`**; (4) **`Disguise`** chặn sát thương đòn đầu tiên và **mất `1/8` Max HP** khi lớp ngụy trang vỡ sang dạng Busted.

### Lộ trình Mở khóa 5 Huyền thoại Kanto, 21 Tiến hóa Liên thế hệ & 9 Siêu sao Mở rộng"""

    text = replace_exact(text, old_type_end, new_type_end, "Insert Conventions Block")

    # Table A (5 Legendaries & Mythical)
    old_table_a = """#### A. 5 Huyền thoại & Thần thoại Kanto

| #ID | Pokémon | Phân loại | Địa điểm Sào huyệt | Điều kiện Mở khóa & Cấp độ |
| :---: | :--- | :--- | :--- | :--- |
| #144 | **Articuno** | Huyền thoại (BST 580) | Seafoam Islands (B4F) | Dùng Surf + Strength giải đố đẩy đá chặn dòng nước ngầm; Lv.50 (Tỷ lệ bắt 3). |
| #145 | **Zapdos** | Huyền thoại (BST 580) | Power Plant (Route 10) | Dùng Surf dọc sông Bắc Route 10, tiến tới cuối nhà máy bỏ hoang; Lv.50 (Tỷ lệ bắt 3). |
| #146 | **Moltres** | Huyền thoại (BST 580) | Mt. Ember Summit (One Island) | Đạt 7 Huy hiệu Gym, theo Bill lên One Island, dùng Strength + Rock Smash lên đỉnh núi lửa; Lv.50 (Tỷ lệ bắt 3). |
| #150 | **Mewtwo** | Siêu Huyền thoại (BST 680) | Cerulean Cave (B1F) | Thắng Elite Four + hoàn thành nhiệm vụ Ruby & Sapphire tại Quần đảo Sevii mở rào Cerulean Cave; Lv.70 (Tỷ lệ bắt 3). |
| #151 | **Mew** | Thần thoại (BST 600) | Faraway Island (Đảo Bí ẩn) | Đăng ký đủ 150 loài Kanto gốc (#001–#150), nhận Old Sea Map từ Giáo sư Oak và đi tàu từ Vermilion Harbor; Lv.30 (Tỷ lệ bắt 45). |"""

    new_table_a = """#### A. 5 Huyền thoại & Thần thoại Kanto

| #ID | Pokémon | Phân loại | Địa điểm Sào huyệt | Điều kiện Mở khóa & Cấp độ (Đồng bộ `01` & `02`) |
| :---: | :--- | :--- | :--- | :--- |
| #144 | **Articuno** | Huyền thoại (BST 580) | Seafoam Islands (B4F) | Nhiệm vụ **`SQ-21`** (sau `MQ-17`): Dùng **`BFS-05 Surf`** + **`BFS-06 Strength`** giải đố đẩy đá chặn dòng nước ngầm; **Lv.50** (Tỷ lệ bắt `3`). |
| #145 | **Zapdos** | Huyền thoại (BST 580) | Power Plant (Route 10) | Nhiệm vụ **`SQ-14`**: Dùng **`BFS-05 Surf`** dọc sông Bắc Route 10, tiến tới cuối nhà máy bỏ hoang; **Lv.50** (Tỷ lệ bắt `3`). |
| #146 | **Moltres** | Huyền thoại (BST 580) | Mt. Ember Summit (One Island) | **Post-Hall of Fame** (`MQ-24` → `MQ-25` lên One Island tìm Ruby → **`SQ-22`**): Dùng **`BFS-06 Strength`** + **`BFS-03 Rock Smash`** lên đỉnh núi lửa; **Lv.50** (Tỷ lệ bắt `3`). |
| #150 | **Mewtwo** | Siêu Huyền thoại (BST 680) | Cerulean Cave (B1F) | **Post-Hall of Fame** (`MQ-24`) + hoàn thành chuỗi Sevii Ruby–Sapphire (`MQ-25`–`MQ-29`) lấy Giấy Thông Hành → **`MQ-30` & `MQ-31`** (dùng `BFS-05 Surf`, `BFS-02 Flash`, `BFS-03 Rock Smash`, `BFS-06 Strength`); **Lv.70** (Tỷ lệ bắt `3`). |
| #151 | **Mew** | Thần thoại (BST 600) | Faraway Island (Đảo Xa) | Hoàn thành **`MQ-31`** (Mewtwo) + đạt Cấp 10 Nhà Nghiên cứu **`RQ-10`** (**180/181 loài Expansion Pokédex**, `8.500` Điểm Nghiên cứu & thắng Giáo sư Oak) nhận **`Old Sea Map`**, đi tàu từ Vermilion Harbor thực hiện **`MQ-32`**; **Lv.70** (Endgame MMO chuẩn `02`, cam kết 4 IV 31; *tham chiếu Canon `01`: Lv.30*, Tỷ lệ bắt `45`). |"""

    text = replace_exact(text, old_table_a, new_table_a, "Table A")

    # Table B (21 Cross-Gen)
    old_table_b = """#### B. Cơ chế Mở khóa 21 Tiến hóa Liên thế hệ

| Nhóm Cơ chế | Danh sách Pokémon (#ID) | Cách thức Mở khóa chuẩn hóa trong game |
| :--- | :--- | :--- |
| **Đá & Khoáng thạch (4 loài)** | `#182 Bellossom`, `#470 Leafeon`, `#471 Glaceon`, `#900 Kleavor` | Bellossom dùng **Sun Stone** (Ruin Valley); Leafeon dùng **Leaf Stone** hoặc Moss Rock (Viridian Forest); Glaceon dùng **Ice Stone** hoặc Ice Rock (Seafoam/Icefall Cave); Kleavor dùng **Black Augurite** (Mt. Ember / Tanoby Ruins). |
| **Độ thân thiết & Thời gian / Chiêu (4 loài)** | `#169 Crobat`, `#196 Espeon`, `#197 Umbreon`, `#242 Blissey` | Crobat (Golbat Friendship ≥ 160); Blissey (Chansey Friendship ≥ 160); Espeon (Eevee Friendship ≥ 160 lên cấp Ban ngày); Umbreon (Eevee Friendship ≥ 160 lên cấp Ban đêm). |
| **Chiêu thức / Gắn kết / Vùng Từ trường (4 loài)** | `#462 Magnezone`, `#465 Tangrowth`, `#700 Sylveon`, `#979 Annihilape` | Magnezone (Magneton lên cấp tại Power Plant hoặc dùng Thunder Stone); Tangrowth (Tangela lên cấp khi biết Ancient Power); Sylveon (Eevee biết chiêu hệ Fairy + Affection ≥ 2 / Friendship ≥ 160); Annihilape (Primeape dùng **Rage Fist 20 lần** rồi lên cấp). |
| **Vật phẩm Cầm nắm + Trao đổi / Link Cable (9 loài)** | `#186 Politoed`, `#208 Steelix`, `#212 Scizor`, `#230 Kingdra`, `#233 Porygon2`, `#464 Rhyperior`, `#466 Electivire`, `#467 Magmortar`, `#474 Porygon-Z` | Cầm đúng vật phẩm đặc trưng (`King's Rock`, `Metal Coat`, `Dragon Scale`, `Up-Grade`, `Protector`, `Electirizer`, `Magmarizer`, `Dubious Disc`) rồi thực hiện **Trao đổi** HOẶC sử dụng trực tiếp **Link Cable** (bán tại Celadon Department Store tầng 4 và Battle Tower). |"""

    new_table_b = """#### B. Cơ chế Mở khóa 21 Tiến hóa Liên thế hệ

> **Mốc Mở khóa Thống nhất (`01` Chương 10 & `02` `MQ-24` / `SQ-18`)**: Toàn bộ 21 Tiến hóa Liên thế hệ mở khóa ở giai đoạn **Post-Hall of Fame** sau khi hoàn thành **`MQ-24`** (nhận **Expansion Pokédex 181 loài**), kích hoạt chuỗi nhiệm vụ **`SQ-18` (*Hồi Sinh Tiến Hóa Liên Thế Hệ*)** của Giáo sư Elm tại Phòng Lab Celadon / One Island và khôi phục **Network Machine Ruby–Sapphire (`MQ-25`–`MQ-28`)**.

| Nhóm Cơ chế | Danh sách Pokémon (#ID) | Cách thức Mở khóa chuẩn hóa trong game |
| :--- | :--- | :--- |
| **Đá & Khoáng thạch (4 loài)** | `#182 Bellossom`, `#470 Leafeon`, `#471 Glaceon`, `#900 Kleavor` | Bellossom dùng **Sun Stone** (Ruin Valley / `SQ-18`); Leafeon dùng **Leaf Stone** hoặc Moss Rock (Viridian Forest); Glaceon dùng **Ice Stone** hoặc Ice Rock (Seafoam / Icefall Cave, `SQ-21`); Kleavor dùng **Black Augurite** (Viridian Forest ẩn `SQ-19`, Mt. Ember, Tanoby Ruins). |
| **Độ thân thiết & Thời gian (4 loài)** | `#169 Crobat`, `#196 Espeon`, `#197 Umbreon`, `#242 Blissey` | Crobat (Golbat Friendship ≥ 160); Blissey (Chansey Friendship ≥ 160); Espeon (Eevee Friendship ≥ 160 lên cấp Ban ngày); Umbreon (Eevee Friendship ≥ 160 lên cấp Ban đêm hoặc trong `WE-06`). |
| **Chiêu thức / Gắn kết / Vùng Từ trường (4 loài)** | `#462 Magnezone`, `#465 Tangrowth`, `#700 Sylveon`, `#979 Annihilape` | Magnezone (Magneton lên cấp tại Power Plant Sub-Core `SQ-23` hoặc dùng Thunder Stone); Tangrowth (Tangela lên cấp khi biết `Ancient Power`); Sylveon (Eevee biết chiêu hệ Fairy + Affection ≥ 2 / Friendship ≥ 160); Annihilape (Primeape dùng **`Rage Fist` 20 lần** rồi lên cấp — kết nối `SQ-20`). |
| **Vật phẩm Cầm nắm + Trao đổi / Linking Cord (9 loài)** | `#186 Politoed`, `#208 Steelix`, `#212 Scizor`, `#230 Kingdra`, `#233 Porygon2`, `#464 Rhyperior`, `#466 Electivire`, `#467 Magmortar`, `#474 Porygon-Z` | Cầm đúng vật phẩm đặc trưng (`King's Rock`, `Metal Coat`, `Dragon Scale`, `Up-Grade`, `Protector`, `Electirizer`, `Magmarizer`, `Dubious Disc`) rồi thực hiện **Trao đổi** HOẶC sử dụng trực tiếp **`Linking Cord` (Dây Liên Kết)** — nhận thưởng từ **`SQ-18`**, mua bằng **Điểm Nghiên cứu** tại Cửa hàng Điểm Nghiên cứu / Phòng Lab Celadon (nguồn phụ: đổi BP tại Battle Tower). |"""

    text = replace_exact(text, old_table_b, new_table_b, "Table B")

    # Table C (9 Expansion Superstars)
    old_table_c = """#### C. Cơ chế Săn 9 Siêu sao Mở rộng Hậu truyện

| #ID | Siêu sao | Nhánh Tiền tiến hóa | Khu vực Quần đảo Sevii / Sự kiện Thời tiết / Raid Mở khóa |
| :---: | :--- | :--- | :--- |
| #248 | **Tyranitar** | Larvitar → Pupitar → Tyranitar | Bắt Larvitar tại **Sevault Canyon (Seven Island)**; săn Tyranitar trực tiếp trong **Bão Cát** hoặc **Raid 6 Sao Hẻm Núi**. |
| #282 | **Gardevoir** | Ralts → Kirlia → Gardevoir | Bắt Ralts trong **Sương Mù** tại **Berry Forest & Bond Bridge (Three Island)**; săn Gardevoir tại **Raid 5 Sao Rừng Tiên Cảnh**. |
| #359 | **Absol** | Đơn cấp | Săn trong **Sự kiện Cảnh báo Thiên tai / Bão Tố** tại **Mt. Ember Foothills (One Island)** và **Raid 5 Sao Đêm Bão**. |
| #376 | **Metagross** | Beldum → Metang → Metagross | Quà tặng Beldum tại **Trạm Thiên thạch Four Island** (Post-Hall of Fame); săn trực tiếp tại **Raid 6 Sao Pháo Đài Thép**. |
| #445 | **Garchomp** | Gible → Gabite → Garchomp | Bắt Gible trong hang **Sevault Canyon Cave (Seven Island)**; săn trực tiếp trong **Bão Cát** hoặc **Raid 6 Sao Hang Rồng Cát**. |
| #448 | **Lucario** | Riolu → Lucario (Ngày, Friendship ≥ 160) | Nhận Trứng Riolu từ **Fighting Dojo Rematch (Saffron)**; săn hoang dã Ban ngày tại **Cape Brink Highland (Two Island)** và **Raid 5 Sao Đền Khí Công**. |
| #658 | **Greninja** | Froakie → Frogadier → Greninja | Nhận Froakie từ **Fuchsia Gym Rematch (Koga/Janine)**; săn trực tiếp trong **Mưa Đêm Outcast Island** và **Raid 6 Sao Đền Nhẫn Giả**. |
| #778 | **Mimikyu** | Đơn cấp (Dạng Disguised) | Nhiệm vụ **Bí ẩn Tháp Ma Lavender** Ban đêm, hang **Lost Cave (Five Island)** Ban đêm và **Raid 5 Sao Bóng Ma**. |
| #887 | **Dragapult** | Dreepy → Drakloak → Dragapult | Bắt Dreepy Ban đêm Sương Mù tại **Ruin Valley / Altering Cave (Six Island)**; săn trực tiếp tại **Raid 6 Sao Đảo Bóng Đêm**. |"""

    new_table_c = """#### C. Cơ chế Săn 9 Siêu sao Mở rộng Hậu truyện (Đồng bộ `02_quests_and_events.md`)

> **Lưu ý Roster 181 (Season 1)**: 13 loài tiền tiến hóa trong cột tham chiếu JSON (`Larvitar`, `Pupitar`, `Ralts`, `Kirlia`, `Beldum`, `Metang`, `Gible`, `Gabite`, `Riolu`, `Froakie`, `Frogadier`, `Dreepy`, `Drakloak`) **KHÔNG thuộc roster 181 loài Season 1** (dự kiến bổ sung ở Season 2–3). Trong Season 1, người chơi săn bắt & thu phục **trực tiếp dạng trưởng thành** của cả 9 Siêu sao qua chuỗi nhiệm vụ phụ **`SQ-25`–`SQ-28`**, Sự kiện Thời tiết **`WE-05`–`WE-08`** và **Co-op Raid 5★–6★**!

| #ID | Siêu sao | Chuỗi gốc JSON *(Tham chiếu — Tiền tiến hóa ngoài Roster 181 S1)* | Nhiệm vụ Phụ, Sự kiện Thời tiết & Raid Mở khóa Chuẩn (`02_quests_and_events.md`) |
| :---: | :--- | :--- | :--- |
| #248 | **Tyranitar** | *Larvitar → Pupitar →* Tyranitar | **`SQ-27`** (*Victory Road Secret Grotto — Động Rồng Bão Cát*, dùng `BFS-07 Waterfall` & `BFS-06 Strength`, Song đấu cùng Alpha Garchomp Lv.73–74 rồi thu phục đơn) + **`WE-07`** (*Bão Cát Sa Mạc Kanto* tại Route 3, Mt. Moon, Route 9, Victory Road, Sevault Canyon) + **Co-op Raid 5★–6★**. |
| #282 | **Gardevoir** | *Ralts → Kirlia →* Gardevoir | **`SQ-28`** (*Đền Thờ Sóng Ba Động — Navel & Birth Sanctuary*, Đông Nam Seven Island, dùng đủ `BFS-01`–`BFS-08`, thắng Alpha Gardevoir mở Khu Bảo Tồn thu phục hàng tuần) + **Co-op Raid 5★ Đền Tiên**. |
| #359 | **Absol** | Đơn cấp *(Không có tiền tiến hóa)* | **`SQ-25`** (*Thung Lũng Hoàng Hôn*, đỉnh đá **Sevault Canyon — Seven Island** ban đêm `19:00–05:00`, đối đầu & thu phục Alpha Absol Lv.69) + **`WE-06`** (*Nhật Thực Ma Quái* tại Lavender Town, Lost Cave Five Island, Pokémon Mansion) + **Co-op Raid 5★**. |
| #376 | **Metagross** | *Beldum → Metang →* Metagross | **`SQ-26`** (*Hầm Mỏ Thiên Thạch*, **Mt. Moon Crater Core**, dùng `BFS-03 Rock Smash` & `BFS-06 Strength`, vượt Alpha Steelix Lv.69 để đối đầu & thu phục Alpha Metagross Lv.72, Tỷ lệ bắt `3`) + **`WE-08`** (*Cực Quang Băng Giá* — xuất hiện siêu hiếm `3%`, Lv.66 tại Seafoam, Icefall Cave, Cerulean Cape, Indigo Peak) + **Co-op Raid 5★–6★**. |
| #445 | **Garchomp** | *Gible → Gabite →* Garchomp | **`SQ-27`** (*Victory Road Secret Grotto — Động Rồng Bão Cát*, Song đấu cùng Alpha Tyranitar Lv.73–74 rồi thu phục đơn) + **`WE-07`** (*Bão Cát Sa Mạc Kanto* tại Route 3, Mt. Moon, Victory Road, Sevault Canyon) + **Co-op Raid 5★–6★**. |
| #448 | **Lucario** | *Riolu →* Lucario *(Ngày, Friendship ≥ 160)* | **`SQ-28`** (*Đền Thờ Sóng Ba Động — Navel & Birth Sanctuary*, Đông Nam Seven Island, đối đầu Alpha Lucario mở Khu Bảo Tồn thu phục hàng tuần) + **Co-op Raid 5★ Võ Đạo**. |
| #658 | **Greninja** | *Froakie → Frogadier →* Greninja | **`SQ-28`** (*Đền Thờ Sóng Ba Động — Navel & Birth Sanctuary*, Đông Nam Seven Island, đối đầu Alpha Greninja mở Khu Bảo Tồn thu phục hàng tuần) + **`WE-05`** (*Mưa Bão Kanto* — xuất hiện hiếm dọc tuyến ven biển Kanto & One–Five Island) + **Co-op Raid 5★–6★**. |
| #778 | **Mimikyu** | Đơn cấp *(Dạng Disguised)* | **`SQ-25`** (*Lost Cave — Five Island* ban đêm `19:00–05:00`, dùng `BFS-04 Fly` & `BFS-02 Flash`, đối đầu & thu phục Alpha Mimikyu Lv.66) + **`WE-06`** (*Nhật Thực Ma Quái* — tăng ×3 tỷ lệ gặp tại Lavender Town, Lost Cave, Pokémon Mansion) + **Co-op Raid 5★**. |
| #887 | **Dragapult** | *Dreepy → Drakloak →* Dragapult | **`SQ-28`** (*Đền Thờ Sóng Ba Động — Navel & Birth Sanctuary*, Đông Nam Seven Island, đối đầu Alpha Dragapult mở Khu Bảo Tồn thu phục hàng tuần) + **`WE-06`** (*Nhật Thực Ma Quái* — xuất hiện siêu hiếm & Alpha Dragapult tại Quảng trường Lavender / Lost Cave) + **Co-op Raid 5★–6★**. |"""

    text = replace_exact(text, old_table_c, new_table_c, "Table C")

    # Add Rarity Scale note right above Table 1
    text = replace_exact(
        text,
        "Toàn bộ 61 hàng dữ liệu dưới đây khớp **100%** với `pokemon_roster.json` (lưu ý cột `SPD` ánh xạ chính xác từ trường `spe` — Tốc độ trong JSON).",
        "Toàn bộ 61 hàng dữ liệu dưới đây khớp **100%** với `pokemon_roster.json` (lưu ý cột `SPD` ánh xạ chính xác từ trường `spe` — Tốc độ trong JSON; cột **Độ hiếm** áp dụng đúng **Thang 5 Bậc** chuẩn hóa từ `04_pokedex_001_060.md`: *Phổ biến / Ít gặp / Hiếm / Bán Huyền thoại / Huyền thoại – Thần thoại*).",
        "Table 1 Rarity Note",
    )

    # =========================================================================
    # 2. TARGETED FACTUAL & CROSS-MODULE FIXES IN PROFILES
    # =========================================================================

    # 2.1 Baby Pokémon 6 profiles (#122, #124, #125, #126, #143, #242) + #466, #467
    text = replace_exact(
        text,
        "- **Chi tiết tiến hóa & Mở khóa**: Mime Jr. → **Mr. Mime (#122)** khi lên cấp lúc đã biết chiêu **Mimic** (trứng Mime Jr. mở khóa tại Sevii Nursery khi cho Mr. Mime giữ Odd Incense). Lưu ý hệ thống: Chuỗi tiến hóa toàn cục có nhánh Mr. Rime (Lv.42) dành riêng cho biến thể Galarian Mr. Mime; bản Kanto dừng ở Mr. Mime bản gốc trong Pokédex 181.",
        "- **Chi tiết tiến hóa & Mở khóa**: Trong Season 1 (Roster 181 loài), **Mr. Mime (#122)** là loài độc lập không tiến hóa tiếp. *Lưu ý Roster 181*: Tiền tiến hóa sơ sinh `Mime Jr.` (tiến hóa khi biết Mimic) và nhánh `Mr. Rime` (dành cho Galarian Mr. Mime) chỉ là tham chiếu từ chuỗi gốc JSON, **KHÔNG thuộc roster 181 loài Season 1** (dự kiến mở rộng ở Season 2–3); khi lai tạo Mr. Mime tại Four Island Nursery ở Season 1, trứng nở trực tiếp ra **Mr. Mime**.",
        "#122 Mime Jr. non-roster",
    )

    text = replace_exact(
        text,
        "- **Chi tiết tiến hóa & Mở khóa**: Smoochum → **Jynx (#124)** khi đạt **Lv.30** (trứng Smoochum nở được tại Sevii Nursery khi lai tạo Jynx). Jynx không có tiến hóa tiếp theo.",
        "- **Chi tiết tiến hóa & Mở khóa**: Trong Season 1 (Roster 181 loài), **Jynx (#124)** không có tiến hóa tiếp theo. *Lưu ý Roster 181*: Tiền tiến hóa sơ sinh `Smoochum` (Lv.30) chỉ là tham chiếu chuỗi gốc JSON và **KHÔNG thuộc roster 181 loài Season 1** (dự kiến mở rộng ở Season 2–3); khi lai tạo Jynx tại Four Island Nursery ở Season 1, trứng nở trực tiếp ra **Jynx**.",
        "#124 Smoochum non-roster",
    )

    text = replace_exact(
        text,
        "- **Chi tiết tiến hóa & Mở khóa**: Elekid → **Electabuzz (#125)** ở **Lv.30** → **Electivire (#466)** khi Trao đổi (hoặc dùng **Link Cable**) lúc giữ vật phẩm **Electirizer** (nhặt tại Power Plant khu vực bí mật hoặc đổi ở Battle Tower).",
        "- **Chi tiết tiến hóa & Mở khóa**: **Electabuzz (#125)** → **Electivire (#466)** khi Trao đổi (hoặc dùng **Linking Cord** nhận từ `SQ-18` / Cửa hàng Điểm Nghiên cứu) lúc giữ vật phẩm **Electirizer** (nhận từ `SQ-23` Power Plant Sub-Core hoặc đổi tại Battle Tower). *Lưu ý Roster 181*: Tiền tiến hóa sơ sinh `Elekid` (Lv.30) chỉ là tham chiếu chuỗi gốc JSON, **KHÔNG thuộc roster 181 loài Season 1** (dự kiến Season 2–3); lai tạo Electabuzz ở Season 1 nở trực tiếp **Electabuzz**.",
        "#125 Elekid non-roster + Linking Cord",
    )

    text = replace_exact(
        text,
        "- **Chi tiết tiến hóa & Mở khóa**: Magby → **Magmar (#126)** ở **Lv.30** → **Magmortar (#467)** khi Trao đổi (hoặc dùng **Link Cable**) lúc giữ vật phẩm **Magmarizer** (nhặt trong lòng núi lửa Mt. Ember hoặc đổi tại Battle Tower).",
        "- **Chi tiết tiến hóa & Mở khóa**: **Magmar (#126)** → **Magmortar (#467)** khi Trao đổi (hoặc dùng **Linking Cord** nhận từ `SQ-18` / Cửa hàng Điểm Nghiên cứu) lúc giữ vật phẩm **Magmarizer** (nhặt trong lòng núi lửa Mt. Ember hoặc đổi tại Battle Tower). *Lưu ý Roster 181*: Tiền tiến hóa sơ sinh `Magby` (Lv.30) chỉ là tham chiếu chuỗi gốc JSON, **KHÔNG thuộc roster 181 loài Season 1** (dự kiến Season 2–3); lai tạo Magmar ở Season 1 nở trực tiếp **Magmar**.",
        "#126 Magby non-roster + Linking Cord",
    )

    text = replace_exact(
        text,
        "- **Chi tiết tiến hóa & Mở khóa**: Munchlax → **Snorlax (#143)** khi lên cấp với **Độ thân thiết ≥ 160** (trứng Munchlax mở khóa tại Sevii Nursery khi cho Snorlax giữ Full Incense). Snorlax không có tiến hóa tiếp theo.",
        "- **Chi tiết tiến hóa & Mở khóa**: Trong Season 1 (Roster 181 loài), **Snorlax (#143)** không có tiến hóa tiếp theo. *Lưu ý Roster 181*: Tiền tiến hóa sơ sinh `Munchlax` (Friendship ≥ 160) chỉ là tham chiếu chuỗi gốc JSON và **KHÔNG thuộc roster 181 loài Season 1** (dự kiến Season 2–3); khi lai tạo Snorlax tại Four Island Nursery ở Season 1, trứng nở trực tiếp ra **Snorlax**.",
        "#143 Munchlax non-roster",
    )

    text = replace_exact(
        text,
        "- **Chi tiết tiến hóa & Mở khóa**: **[Tiến hóa Liên thế hệ 10/21]** Happiny → Chansey (#113, lên cấp Ban ngày lúc giữ Oval Stone) → **Blissey (#242)** khi cho Chansey lên cấp lúc đạt **Độ thân thiết ≥ 160**. (Chansey săn tại Safari Zone hoặc Cerulean Cave).",
        "- **Chi tiết tiến hóa & Mở khóa**: **[Tiến hóa Liên thế hệ 10/21 — mở khóa Post-Hall of Fame qua `MQ-24` & `SQ-18`]** Chansey (#113) → **Blissey (#242)** khi cho Chansey lên cấp lúc đạt **Độ thân thiết ≥ 160** (Chansey săn tại Safari Zone hoặc Cerulean Cave). *Lưu ý Roster 181*: Tiền tiến hóa sơ sinh `Happiny` (Oval Stone ban ngày) chỉ là tham chiếu chuỗi gốc JSON và **KHÔNG thuộc roster 181 loài Season 1** (dự kiến Season 2–3); lai tạo Chansey/Blissey ở Season 1 nở trực tiếp **Chansey**.",
        "#242 Happiny non-roster",
    )

    text = replace_exact(
        text,
        "- **Chi tiết tiến hóa & Mở khóa**: **[Tiến hóa Liên thế hệ 14/21]** Elekid → **Electabuzz (#125, Lv.30)** → **Electivire (#466)** khi Trao đổi (hoặc dùng **Link Cable**) lúc đang giữ **Electirizer** (Bộ Nạp Điện — nhặt tại phòng điều khiển ẩn Power Plant hoặc đổi thưởng tại Battle Tower).",
        "- **Chi tiết tiến hóa & Mở khóa**: **[Tiến hóa Liên thế hệ 14/21 — mở khóa Post-Hall of Fame qua `MQ-24` & `SQ-18`]** **Electabuzz (#125)** → **Electivire (#466)** khi Trao đổi (hoặc dùng **Linking Cord** nhận từ `SQ-18` / Cửa hàng Điểm Nghiên cứu) lúc đang giữ **Electirizer** (Bộ Nạp Điện — phần thưởng **`SQ-23`** Power Plant Sub-Core hoặc đổi thưởng tại Battle Tower). *Lưu ý*: Tiền tiến hóa sơ sinh `Elekid` trong chuỗi JSON không thuộc roster 181 Season 1.",
        "#466 Elekid + Linking Cord",
    )

    text = replace_exact(
        text,
        "- **Chi tiết tiến hóa & Mở khóa**: **[Tiến hóa Liên thế hệ 15/21]** Magby → **Magmar (#126, Lv.30)** → **Magmortar (#467)** khi Trao đổi (hoặc dùng **Link Cable**) lúc đang giữ **Magmarizer** (Bộ Dung Nham — nhặt trong hang bí mật Mt. Ember hoặc đổi thưởng tại Battle Tower).",
        "- **Chi tiết tiến hóa & Mở khóa**: **[Tiến hóa Liên thế hệ 15/21 — mở khóa Post-Hall of Fame qua `MQ-24` & `SQ-18`]** **Magmar (#126)** → **Magmortar (#467)** khi Trao đổi (hoặc dùng **Linking Cord** nhận từ `SQ-18` / Cửa hàng Điểm Nghiên cứu) lúc đang giữ **Magmarizer** (Bộ Dung Nham — nhặt trong hang bí mật Mt. Ember hoặc đổi thưởng tại Battle Tower). *Lưu ý*: Tiền tiến hóa sơ sinh `Magby` trong chuỗi JSON không thuộc roster 181 Season 1.",
        "#467 Magby + Linking Cord",
    )

    # 2.2 #129 Magikarp factual fixes (L551 & L584-587)
    text = replace_exact(
        text,
        "Mang danh hiệu Pokémon yếu nhất Kanto với BST 200 (ATK 10, SpA 15), Magikarp là bài học kinh điển về sự kiên nhẫn trong thiết kế nhập vai Pokémon.",
        "Là một trong những Pokémon yếu nhất Kanto (BST 200, ATK 10, SpA 15 — chỉ nhỉnh hơn `#010 Caterpie` và `#013 Weedle` cùng BST 195), Magikarp là bài học kinh điển về sự kiên nhẫn trong thiết kế nhập vai Pokémon.",
        "#129 Magikarp BST 200 fix",
    )

    old_karp_tm = """- **TM khuyến nghị**:
  - **Hydro Pump** (Water, Đặc biệt, Lực 110, CX 80%, PP 5): Chiêu sự kiện đặc biệt hiếm có (Move Tutor) dành cho bản sưu tầm, không cần thiết cho lối chơi chính.
  - **Bounce** (Flying, Vật lý, Lực 85, CX 85%, PP 5): Chiêu Move Tutor hiếm cho phép Magikarp tạo áp lực bất ngờ trước khi tiến hóa.
  - **Tackle** (Normal, Vật lý, Lực 40, CX 100%, PP 35): Khuyến nghị dùng Exp. Share để đưa Magikarp thẳng lên Lv.20 thay vì đầu tư TM vào dạng chưa tiến hóa."""

    new_karp_tm = """- **TM khuyến nghị (`TM01`–`TM60` chuẩn Module 07)**:
  - **Không học TM tiêu chuẩn**: Tương tự `#132 Ditto`, Magikarp **KHÔNG thể học bất kỳ đĩa TM nào trong danh mục 60 TM chuẩn (`TM01`–`TM60`)** (chiêu `Tackle` đã có sẵn ở mốc Lv.15 trong bảng cấp độ ở trên). Khuyến nghị dùng Exp. Share đưa Magikarp thẳng lên Lv.20 để tiến hóa thành Gyarados.
- **Chiêu Mở rộng (Move Tutor Sự kiện — ngoài 60 TM)**:
  - **Hydro Pump** (Water, Đặc biệt, Lực 110, CX 80%, PP 5): Chiêu Move Tutor Sự kiện đặc biệt hiếm có dành cho bản sưu tầm, không cần thiết cho lối chơi chính.
  - **Bounce** (Flying, Vật lý, Lực 85, CX 85%, PP 5): Chiêu Move Tutor Sự kiện hiếm cho phép Magikarp tạo áp lực bất ngờ trước khi tiến hóa."""

    text = replace_exact(text, old_karp_tm, new_karp_tm, "#129 Magikarp TM fix")

    # 2.3 #130 Gyarados Red Gyarados conflict fix (L618)
    text = replace_exact(
        text,
        "- **Khu vực xuất hiện & Cách săn**: Tiến hóa từ Magikarp ở Lv.20 (phổ biến nhất); có thể câu trực tiếp bằng **Super Rod (15%)** tại **Fuchsia City, Route 23, Cerulean Cave** cấp 35–48. Sự kiện Đặc biệt: **Red Gyarados (Shiny Đỏ)** xuất hiện tại Hồ Sương Mù **Cape Brink (Two Island)** trong nhiệm vụ Hậu truyện.",
        "- **Khu vực xuất hiện & Cách săn**: Tiến hóa từ Magikarp ở Lv.20 (phổ biến nhất); có thể câu trực tiếp bằng **Super Rod (15%)** tại **Fuchsia City, Route 23, Cerulean Cave** cấp 35–48, và chạm trán **Alpha Gyarados (Lv.66)** tại Rãnh Biển Tanoby Trench trong **`SQ-24`** (*Đáy Biển Sevii & Kho Báu San Hô Của Kingdra*) hoặc **Thử thách Thủy Quái Cape Brink (Two Island)**. *Lưu ý cốt truyện*: Sự kiện kinh điển **Red Gyarados (Shiny Đỏ)** do sóng Radio Team Rocket được bảo lưu độc quyền cho **Season 2 Johto — Lake of Rage** theo `01_storyline_canon.md`.",
        "#130 Gyarados Red Gyarados fix",
    )

    # 2.4 #131 Lapras Surf Mount +15% & SQ-11 (L669-670)
    text = replace_exact(
        text,
        "- **Chi tiết tiến hóa & Mở khóa**: **Lapras (#131)** là loài đơn cấp không có tiến hóa. Trong thiết kế thế giới mở Kanto, Lapras còn mở khóa kỹ năng di chuyển trên mặt nước tốc độ cao (**Surf Mount** độc quyền nhanh hơn 25% trên biển).\n- **Khu vực xuất hiện & Cách săn**: Quà tặng cốt truyện từ nhân viên **Silph Co. tầng 7 (Saffron City)** sau khi đánh bại Rival (Lv.25); bắt hoang dã cực hiếm (5%) mỗi **Thứ Sáu** tại hồ băng sâu nhất **Icefall Cave (Four Island)** cấp 45–50.",
        "- **Chi tiết tiến hóa & Mở khóa**: **Lapras (#131)** là loài đơn cấp không có tiến hóa. Hoàn thành nhiệm vụ phụ **`SQ-11` (*Giải Cứu Lapras Tại Tập Đoàn Silph Co.*)** mở khóa **Yên Cưỡi Lapras Cổ Điển (`Lapras Surf Mount Skin`)** giúp tăng **`+15%` tốc độ bơi** khi kích hoạt Kỹ năng Địa hình Đồng hành **`BFS-05 Surf`** (đồng bộ 100% `02_quests_and_events.md`).\n- **Khu vực xuất hiện & Cách săn**: Quà tặng cốt truyện từ **`SQ-11`** (nhân viên Phòng Sinh Vật Biển **Silph Co. tầng 7F, Saffron City** sau khi đánh bại Rival & chặn nhóm Rocket buôn lậu — **Lv.25**, IV HP & SpA ≥ 26); bắt hoang dã cực hiếm (5%) tại hồ băng sâu nhất **Icefall Cave (Four Island)** hoặc trong Sự kiện Thời tiết **`WE-05`** (*Mưa Bão Kanto*) & **`WE-08`** (*Cực Quang Băng Giá*) cấp 45–50.",
        "#131 Lapras +15% & SQ-11",
    )

    # 2.5 #132 Ditto TM note
    text = replace_exact(
        text,
        "- **TM khuyến nghị**:\n  - **Lưu ý TM cho Ditto**: Lưu ý thiết kế: Ditto KHÔNG thể học bất kỳ TM nào trong quy chuẩn chính thống — sức mạnh của Ditto đến 100% từ việc sao chép bộ chiêu đối phương bằng Transform/Imposter.",
        "- **TM khuyến nghị (`TM01`–`TM60` chuẩn Module 07)**:\n  - **Không học TM tiêu chuẩn**: Ditto **KHÔNG thể học bất kỳ đĩa TM nào trong danh mục 60 TM chuẩn (`TM01`–`TM60`)** — sức mạnh của Ditto đến 100% từ việc sao chép bộ chiêu đối phương bằng Transform/Imposter.",
        "#132 Ditto TM wording",
    )

    # 2.6 #135 Jolteon SPD 130 ranking fix (L842)
    text = replace_exact(
        text,
        "Sở hữu SPD 130 nhanh nhất dàn không-Huyền-thoại Kanto (ngang Aerodactyl và Mewtwo) cùng SpA 110 sắc bén",
        "Sở hữu SPD 130 **nhanh thứ 2 dàn không-Huyền-thoại Kanto** (chỉ sau `#101 Electrode` SPD 150, ngang bằng Aerodactyl, Crobat và Mewtwo) cùng SpA 110 sắc bén",
        "#135 Jolteon SPD fix",
    )

    # 2.7 Fossils (#138 Omanyte, #140 Kabuto, #142 Aerodactyl) revival Lv.30 & SQ-13 & BFS
    text = replace_exact(
        text,
        "- **Chi tiết tiến hóa & Mở khóa**: Hồi sinh từ **Helix Fossil** (chọn tại Mt. Moon, hoặc đào thêm bản thứ hai tại Hang Hóa thạch Cerulean/Sevii ở hậu truyện) tại **Phòng Thí nghiệm Cinnabar Island** (Lv.20) → Tiến hóa thành **Omastar (#139)** ở **Lv.40**.\n- **Khu vực xuất hiện & Cách săn**: Hồi sinh từ **Helix Fossil** tại Cinnabar Lab (nhận ở Mt. Moon, Lv.20); hậu truyện có thể đào thêm Helix Fossil tại **Hầm mỏ Đá Cổ (Rock Tunnel B2F / Tanoby Ruins)**.",
        "- **Chi tiết tiến hóa & Mở khóa**: Phục sinh từ **Helix Fossil** trong nhiệm vụ **`SQ-13` (*Phục Sinh Hóa Thạch Cổ Đại*)** tại **Phòng Thí nghiệm Cinnabar Island (Phòng 3)** ở **Lv.30** (nhận từ `SQ-02` tại Mt. Moon, hoặc dùng Cuốc Địa Chất Cinnabar kết hợp **`BFS-03 Rock Smash`** khai quật nốt hóa thạch còn lại tại tầng sâu Mt. Moon) → Tiến hóa thành **Omastar (#139)** ở **Lv.40**.\n- **Khu vực xuất hiện & Cách săn**: Phục sinh từ **Helix Fossil** tại Cinnabar Lab (**Lv.30**, theo `SQ-13`); có thể khai quật thêm Helix Fossil bằng **`BFS-03 Rock Smash`** tại tầng sâu **Mt. Moon** hoặc nhặt lộ thiên trong Sự kiện **`WE-07`** (*Bão Cát Sa Mạc Kanto*).",
        "#138 Omanyte Lv.30 SQ-13",
    )

    text = replace_exact(
        text,
        "- **Chi tiết tiến hóa & Mở khóa**: Hồi sinh từ **Dome Fossil** (chọn tại Mt. Moon, hoặc đào thêm tại Hang Hóa thạch hậu truyện) tại **Phòng Thí nghiệm Cinnabar Island** (Lv.20) → Tiến hóa thành **Kabutops (#141)** ở **Lv.40**.\n- **Khu vực xuất hiện & Cách săn**: Hồi sinh từ **Dome Fossil** tại Cinnabar Lab (nhận ở Mt. Moon, Lv.20); hậu truyện có thể đào thêm Dome Fossil tại **Hầm mỏ Đá Cổ (Rock Tunnel B2F / Tanoby Ruins)**.",
        "- **Chi tiết tiến hóa & Mở khóa**: Phục sinh từ **Dome Fossil** trong nhiệm vụ **`SQ-13` (*Phục Sinh Hóa Thạch Cổ Đại*)** tại **Phòng Thí nghiệm Cinnabar Island (Phòng 3)** ở **Lv.30** (nhận từ `SQ-02` tại Mt. Moon, hoặc dùng Cuốc Địa Chất Cinnabar kết hợp **`BFS-03 Rock Smash`** khai quật nốt hóa thạch còn lại tại tầng sâu Mt. Moon) → Tiến hóa thành **Kabutops (#141)** ở **Lv.40**.\n- **Khu vực xuất hiện & Cách săn**: Phục sinh từ **Dome Fossil** tại Cinnabar Lab (**Lv.30**, theo `SQ-13`); có thể khai quật thêm Dome Fossil bằng **`BFS-03 Rock Smash`** tại tầng sâu **Mt. Moon** hoặc nhặt lộ thiên trong Sự kiện **`WE-07`** (*Bão Cát Sa Mạc Kanto*).",
        "#140 Kabuto Lv.30 SQ-13",
    )

    text = replace_exact(
        text,
        "- **Chi tiết tiến hóa & Mở khóa**: Hồi sinh từ **Old Amber** (Hổ Phách Cổ — lấy tại cửa sau **Pewter Museum of Science** bằng kỹ năng Cut) tại **Phòng Thí nghiệm Cinnabar Island** (Lv.25). Hậu truyện mở khóa **Mega Aerodactyl** (SPD 150, ATK 135, Nội tại Tough Claws, BST 615) khi giữ **Aerodactylite**.\n- **Khu vực xuất hiện & Cách săn**: Hồi sinh từ **Old Amber** tại Cinnabar Lab (Lv.25); hậu truyện có thể săn thêm Old Amber tại **Tanoby Ruins (Seven Island)** hoặc chạm trán trong **Raid 5 Sao Đỉnh Đá Cổ** cấp 55–62.",
        "- **Chi tiết tiến hóa & Mở khóa**: Phục sinh từ **Old Amber** (Hổ Phách Cổ — dùng **`BFS-01 Cut`** chặt cây bên phải **Pewter Museum of Science** lấy ở cửa hậu) trong nhiệm vụ **`SQ-13` (*Phục Sinh Hóa Thạch Cổ Đại*)** tại **Phòng Thí nghiệm Cinnabar Island (Phòng 3)** ở **Lv.30** (IV SPD ≥ 28). Hậu truyện mở khóa **Mega Aerodactyl** (SPD 150, ATK 135, Nội tại Tough Claws, BST 615) khi giữ **Aerodactylite**.\n- **Khu vực xuất hiện & Cách săn**: Phục sinh từ **Old Amber** tại Cinnabar Lab (**Lv.30**, theo `SQ-13`); có thể khai quật thêm Old Amber trong **`WE-07`** (*Bão Cát Sa Mạc Kanto*), tại **Mt. Moon / Tanoby Ruins**, hoặc **Raid 5 Sao Đỉnh Đá Cổ** cấp 55–62.",
        "#142 Aerodactyl Lv.30 SQ-13 BFS-01",
    )

    text = replace_exact(
        text,
        "| Lv.49 | **Fly** | Flying (Bay) | Vật lý | 90 | 95% | 15 | Đòn STAB hệ Flying lực 90 vừa né đòn 1 lượt vừa mở khóa di chuyển nhanh ngoài bản đồ. |",
        "| Lv.49 | **Fly** | Flying (Bay) | Vật lý | 90 | 95% | 15 | Đòn STAB hệ Flying lực 90 bay lên cao né đòn 1 lượt trong chiến đấu *(Lưu ý: di chuyển nhanh ngoài bản đồ dùng Kỹ năng Địa hình Đồng hành `BFS-04 Fly`, không bắt buộc chiếm ô chiêu theo chuẩn `02` & `07`)*. |",
        "#142 Aerodactyl Fly BFS-04 fix",
    )

    # 2.8 #143 Snorlax Gluttony + Pinch Berries fix (L1274 & L1303)
    text = replace_exact(
        text,
        "Gluttony (Phàm Ăn — Ẩn) kết hợp Quả Berry hồi máu (Sitrus/Figy Berry) mở khóa lối đánh Belly Drum hồi đầy máu ngay sau khi hiến 50% HP! Immunity chống Độc hoàn toàn.",
        "Gluttony (Phàm Ăn — Ẩn) kết hợp nhóm **Pinch Berries** (`Figy / Iapapa / Aguav Berry` — bình thường chỉ kích hoạt ở ≤25% HP, nhờ Gluttony ăn sớm ngay ở ngưỡng **50% HP** sau `Belly Drum` để hồi lượng HP lớn rồi tái tạo bằng `Recycle`)! *(Lưu ý: Sitrus Berry vốn tự kích hoạt ở ≤50% HP không cần Gluttony và chỉ hồi 25% HP nên không ghép với Gluttony).* Immunity chống Độc hoàn toàn.",
        "#143 Snorlax Gluttony L1274",
    )

    text = replace_exact(
        text,
        "- **Vật phẩm chiến thuật khuyến nghị**: Leftovers (hồi máu bền bỉ cho lối đánh Thick Fat / RestTalk) hoặc Figy / Sitrus Berry (cho lối đánh Gluttony + Belly Drum).",
        "- **Vật phẩm chiến thuật khuyến nghị**: Leftovers (hồi máu bền bỉ cho lối đánh Thick Fat / RestTalk) hoặc nhóm **Pinch Berries** (`Figy / Iapapa / Aguav Berry` — kích hoạt sớm ở 50% HP cho lối đánh **Gluttony + Belly Drum + Recycle**).",
        "#143 Snorlax Gluttony L1303",
    )

    # 2.9 #144 Articuno, #145 Zapdos, #146 Moltres, #150 Mewtwo, #151 Mew quest & BFS sync
    text = replace_exact(
        text,
        "- **Chi tiết tiến hóa & Mở khóa**: **Articuno (#144)** là Pokémon Huyền thoại độc bản không tiến hóa. **Điều kiện mở khóa Huyền thoại Kanto (1/5)**: Cần sở hữu kỹ năng **Surf** và **Strength**, giải đố đẩy đá chặn dòng nước ngầm qua 4 tầng hầm **Seafoam Islands (B4F)** để tiếp cận sào huyệt băng giá và khiêu chiến Articuno (Lv.50). Nếu lỡ đánh ngất, Articuno sẽ tái xuất sau khi đánh bại lại Elite Four.",
        "- **Chi tiết tiến hóa & Mở khóa**: **Articuno (#144)** là Pokémon Huyền thoại độc bản không tiến hóa. **Điều kiện mở khóa Huyền thoại Kanto (1/5 — `SQ-21`)**: Sau `MQ-17`, sử dụng Kỹ năng Địa hình Đồng hành **`BFS-05 Surf`** và **`BFS-06 Strength`** để đẩy 4 tảng đá qua các tầng hầm **Seafoam Islands (1F → B4F)** chặn dòng nước ngầm, tiến tới bệ băng B4F thu phục **Articuno (Lv.50, cam kết 3 IV 31)** và mở khóa Raid `WE-02`. Nếu lỡ đánh ngất, Articuno sẽ tái xuất sau khi đánh bại lại Elite Four.",
        "#144 Articuno SQ-21 BFS",
    )

    text = replace_exact(
        text,
        "- **Chi tiết tiến hóa & Mở khóa**: **Zapdos (#145)** là Pokémon Huyền thoại độc bản không tiến hóa. **Điều kiện mở khóa Huyền thoại Kanto (2/5)**: Cần sở hữu kỹ năng **Surf** để bơi dọc sông phía Bắc Route 10, tiến sâu vào cuối **Power Plant (Nhà máy Điện Bỏ hoang)** và khiêu chiến Zapdos (Lv.50). Tái xuất sau khi đánh bại lại Elite Four nếu lỡ hạ gục.",
        "- **Chi tiết tiến hóa & Mở khóa**: **Zapdos (#145)** là Pokémon Huyền thoại độc bản không tiến hóa. **Điều kiện mở khóa Huyền thoại Kanto (2/5 — `SQ-14`)**: Sử dụng Kỹ năng Địa hình Đồng hành **`BFS-05 Surf`** bơi dọc sông phía Bắc Route 10, tiến sâu vào cuối **Power Plant (Nhà máy Điện Bỏ hoang)** và khiêu chiến **Zapdos (Lv.50)** (mở tiền đề cho hầm lõi từ trường `SQ-23` ở Post-game). Tái xuất sau khi đánh bại lại Elite Four nếu lỡ hạ gục.",
        "#145 Zapdos SQ-14 BFS",
    )

    text = replace_exact(
        text,
        "- **Chi tiết tiến hóa & Mở khóa**: **Moltres (#146)** là Pokémon Huyền thoại độc bản không tiến hóa. **Điều kiện mở khóa Huyền thoại Kanto (3/5)**: Sau khi lấy Huy hiệu thứ 7 tại Cinnabar Gym và nhận lời mời của Bill lên **One Island (Quần đảo Sevii)**, người chơi cần kỹ năng **Strength** và **Rock Smash** để chinh phục đỉnh núi lửa **Mt. Ember Summit** và đối đầu Moltres (Lv.50). Tái xuất sau khi đánh bại lại Elite Four nếu lỡ đánh ngất.",
        "- **Chi tiết tiến hóa & Mở khóa**: **Moltres (#146)** là Pokémon Huyền thoại độc bản không tiến hóa. **Điều kiện mở khóa Huyền thoại Kanto (3/5 — Post-Hall of Fame `MQ-24` → `MQ-25` → `SQ-22`)**: Sau khi đăng quang Nhà Vô địch Kanto (`MQ-24`), theo lời mời của Bill lên **One Island (Quần đảo Sevii)** hoàn thành hành trình tìm Hồng Ngọc Ruby (`MQ-25`) rồi kích hoạt nhiệm vụ **`SQ-22` (*Đỉnh Lửa Mt. Ember, Huyền Thoại Moltres & Di Tích Hỏa Ngục*)**; dùng **`BFS-06 Strength`** và **`BFS-03 Rock Smash`** vượt đỉnh núi lửa **Mt. Ember Summit** để thu phục **Moltres (Lv.50, cam kết 3 IV 31)** (đồng bộ 100% `01` Chương 10 & `02`). Tái xuất sau khi đánh bại lại Elite Four nếu lỡ đánh ngất.",
        "#146 Moltres Post-HoF MQ-25 SQ-22",
    )

    text = replace_exact(
        text,
        "- **Chi tiết tiến hóa & Mở khóa**: **Mewtwo (#150)** là Siêu Huyền thoại độc bản không tiến hóa thường. **Điều kiện mở khóa Huyền thoại Kanto (4/5)**: Đánh bại Nhà Vô địch Elite Four, hoàn thành nhiệm vụ thu thập **Ruby & Sapphire** tại Quần đảo Sevii để mở khóa hàng rào **Cerulean Cave**, khám phá mê cung sâu nhất hang (B1F) để đối đầu Boss **Mewtwo (Lv.70)**. Hậu truyện mở khóa cả **Mega Mewtwo X** (Mewtwonite X — Psychic / Fighting, ATK 190, BST 780) lẫn **Mega Mewtwo Y** (Mewtwonite Y — Psychic, SpA 194, SPD 140, BST 780) khi vượt ải Tháp Thử thách Siêu cấp.",
        "- **Chi tiết tiến hóa & Mở khóa**: **Mewtwo (#150)** là Siêu Huyền thoại độc bản không tiến hóa thường. **Điều kiện mở khóa Huyền thoại Kanto (4/5 — `MQ-30` & `MQ-31`)**: Hoàn thành **`MQ-24`** (Hall of Fame) và chuỗi nhiệm vụ **Ruby & Sapphire** Quần đảo Sevii (`MQ-25`–`MQ-29`) để nhận **Giấy Thông Hành Hang Cerulean**, sau đó dùng **`BFS-05 Surf`, `BFS-02 Flash`, `BFS-03 Rock Smash`, `BFS-06 Strength`** xuyên mê cung **Cerulean Cave (1F → B1F)** đối đầu Boss **Mewtwo (Lv.70, cam kết 3 IV 31)** và mở khóa Co-op Raid `WE-01`. Hậu truyện mở khóa cả **Mega Mewtwo X** (`Mewtwonite X` — Psychic/Fighting, ATK 190, BST 780) lẫn **Mega Mewtwo Y** (`Mewtwonite Y` — Psychic, SpA 194, SPD 140, BST 780).",
        "#150 Mewtwo MQ-30/31 BFS",
    )

    text = replace_exact(
        text,
        "- **Chi tiết tiến hóa & Mở khóa**: **Mew (#151)** là Pokémon Thần thoại độc bản không tiến hóa. **Điều kiện mở khóa Huyền thoại / Thần thoại Kanto (5/5)**: Sau khi đăng ký đủ **150 loài Kanto gốc** trong Pokédex (từ #001 Bulbasaur đến #150 Mewtwo), Giáo sư Oak trao tặng **Old Sea Map (Bản đồ Biển Cổ)** mở khóa chuyến tàu từ Vermilion Harbor đến hòn đảo bí mật **Faraway Island** — nơi người chơi tham gia thử thách trốn tìm trong khu rừng cổ thụ và khiêu chiến/thu phục **Mew (Lv.30)**.\n- **Khu vực xuất hiện & Cách săn**: Sự kiện Đặc biệt Hậu truyện tại đảo bí ẩn **Faraway Island** (mở khóa qua Old Sea Map từ Giáo sư Oak khi hoàn thành 150 Kanto Dex, Lv.30, Tỷ lệ bắt = 45).",
        "- **Chi tiết tiến hóa & Mở khóa**: **Mew (#151)** là Pokémon Thần thoại độc bản không tiến hóa. **Điều kiện mở khóa Huyền thoại / Thần thoại Kanto (5/5 — `RQ-10` → `MQ-32`)**: Hoàn thành **`MQ-31`** (Mewtwo) VÀ đạt Cấp 10 Nhà Nghiên cứu **`RQ-10` (*Giáo Sư Huyền Thoại*)** — đăng ký đủ **180/181 loài Expansion Pokédex**, đạt `8.500` Điểm Nghiên cứu và chiến thắng Trận Giao Hữu Danh Dự 6v6 với Giáo sư Oak — để nhận **Old Sea Map (Bản đồ Biển Cổ)**; từ Vermilion Harbor đi tàu tới **Faraway Island** thực hiện **`MQ-32`** (Minigame Trốn Tìm Tâm Giao trong khu rừng cổ thụ) và thu phục **Mew (Lv.70 — chuẩn MMO Endgame `02`, cam kết 4 IV 31; *lưu ý tham chiếu nguyên tác Canon tại `01` Chương 10.4 là Lv.30*)**.\n- **Khu vực xuất hiện & Cách săn**: Sự kiện Thần thoại Hậu truyện **`MQ-32`** tại **Faraway Island** (mở khóa qua `Old Sea Map` từ `RQ-10` 180/181 Expansion Dex + thắng Giáo sư Oak, **Lv.70**, Tỷ lệ bắt = `45`).",
        "#151 Mew RQ-10 MQ-32 Lv.70",
    )

    # 2.10 #169 Crobat Post-Hall of Fame unlock fix (L1751)
    text = replace_exact(
        text,
        "- **Chi tiết tiến hóa & Mở khóa**: **[Tiến hóa Liên thế hệ 1/21]** Zubat (#041) → Golbat (#042, Lv.22) → **Crobat (#169)** khi cho Golbat lên cấp lúc đạt **Độ thân thiết ≥ 160**. Hệ thống mở khóa ngay trong cốt truyện chính sau khi nhận National Dex Update hoặc đạt 4 Huy hiệu Gym (không khóa cứng sau Elite Four để người chơi thưởng thức sớm).",
        "- **Chi tiết tiến hóa & Mở khóa**: **[Tiến hóa Liên thế hệ 1/21]** Zubat (#041) → Golbat (#042, Lv.22) → **Crobat (#169)** khi cho Golbat lên cấp lúc đạt **Độ thân thiết ≥ 160**. **Mốc mở khóa (đồng bộ `01` Chương 10 & `02`)**: Mở khóa ở giai đoạn **Post-Hall of Fame** sau khi hoàn thành **`MQ-24`** (nhận Expansion Pokédex 181 loài), kích hoạt nhiệm vụ **`SQ-18` (*Hồi Sinh Tiến Hóa Liên Thế Hệ*)** và chuỗi **Network Machine Ruby–Sapphire (`MQ-25`–`MQ-28`)**.",
        "#169 Crobat Post-HoF fix",
    )

    # 2.11 #230 Kingdra Blissey type error fix (L2135)
    text = replace_exact(
        text,
        "Xoay vòng giữ thế chủ động khi gặp tường hệ Fairy như Blissey hoặc Sylveon.",
        "Xoay vòng giữ thế chủ động khi gặp tường đặc biệt hoặc tường hệ Fairy như Blissey (Normal), Clefable hoặc Sylveon.",
        "#230 Kingdra Blissey type fix",
    )

    # 2.12 9 Expansion Superstars unlock & locations synced to SQ-25..SQ-28 & WE-05..WE-08 + Non-roster note
    # #248 Tyranitar
    text = replace_exact(
        text,
        "- **Chi tiết tiến hóa & Mở khóa**: **[Siêu sao Mở rộng 1/9]** Larvitar → Pupitar (Lv.30) → **Tyranitar (#248)** ở **Lv.55**. **Cách mở khóa trong game**: Bắt **Larvitar (Lv.20–25)** tại **Sevault Canyon (Seven Island — Quần đảo Sevii)** — nơi duy nhất ở cụm đảo có thổ nhưỡng hẻm núi cổ — hoặc săn trực tiếp **Tyranitar** trong **Sự kiện Bão Cát Đỉnh Hẻm Núi** và **Raid 6 Sao (Sevii Canyon Den)**! Hậu truyện mở khóa **Mega Tyranitar** (ATK 164, DEF 150, BST 700) với **Tyranitarite**.\n- **Khu vực xuất hiện & Cách săn**: Nuôi từ Larvitar bắt tại **Sevault Canyon (Seven Island — 15%)**; bắt trực tiếp Tyranitar trong **Sự kiện Thời tiết Bão Cát (Sevault Canyon — 5%)** hoặc **Raid 6 Sao Đỉnh Hẻm Núi** cấp 65–75.",
        "- **Chi tiết tiến hóa & Mở khóa**: **[Siêu sao Mở rộng 1/9]** *Lưu ý Roster 181 (Season 1)*: Hai dạng tiền tiến hóa `Larvitar` & `Pupitar` trong chuỗi JSON gốc **KHÔNG thuộc roster 181 loài Season 1** (dự kiến mở rộng Season 2–3); trong Season 1 người chơi thu phục **trực tiếp Tyranitar (#248)**. **Cách mở khóa chuẩn (`02_quests_and_events.md`)**: Hoàn thành **`MQ-29`**, nhận nhiệm vụ phụ **`SQ-27` (*Cơn Lốc Cát Hang Rồng & Thử Thách Garchomp – Tyranitar*)** từ Thiên Vương Lance, dùng **`BFS-07 Waterfall`** & **`BFS-06 Strength`** tiến vào **Victory Road Secret Grotto (Động Rồng Bão Cát tầng 3F)** tham gia Song đấu cùng **Alpha Tyranitar (Lv.73)** & Alpha Garchomp (Lv.74) rồi thu phục đơn; ngoài ra xuất hiện trực tiếp trong Sự kiện Thời tiết **`WE-07` (*Bão Cát Sa Mạc Kanto*)** và **Co-op Raid 5★–6★**! Hậu truyện mở khóa **Mega Tyranitar** (ATK 164, DEF 150, BST 700) với `Tyranitarite`.\n- **Khu vực xuất hiện & Cách săn**: Thu phục trực tiếp **Alpha Tyranitar (Lv.73)** qua **`SQ-27`** tại **Victory Road Secret Grotto**, săn đàn hoang dã trong **`WE-07` (*Bão Cát Sa Mạc Kanto*)** tại Route 3 / Mt. Moon / Route 9 / Victory Road / Sevault Canyon (Seven Island), hoặc **Co-op Raid 5★–6★** cấp 65–75.",
        "#248 Tyranitar SQ-27 WE-07",
    )

    # #282 Gardevoir
    text = replace_exact(
        text,
        "- **Chi tiết tiến hóa & Mở khóa**: **[Siêu sao Mở rộng 2/9]** Ralts → Kirlia (Lv.20) → **Gardevoir (#282)** ở **Lv.30** (nhánh Gallade bằng Dawn Stone không thuộc Pokédex 181 này). **Cách mở khóa trong game**: Săn **Ralts (Lv.18–24)** trong **Sự kiện Thời tiết Sương Mù (Misty Weather)** tại **Bond Bridge & Berry Forest (Three Island — Quần đảo Sevii)**, hoặc chinh phục **Raid 5 Sao Rừng Tiên Cảnh (Three Island Raid Den)** để thu phục trực tiếp Gardevoir!\n- **Khu vực xuất hiện & Cách săn**: Tiến hóa từ Ralts/Kirlia bắt tại **Berry Forest & Bond Bridge (Three Island — 12% lúc Sương Mù)**; bắt trực tiếp Gardevoir tại **Raid 5 Sao Rừng Tiên Cảnh (Three Island)** cấp 50–58.",
        "- **Chi tiết tiến hóa & Mở khóa**: **[Siêu sao Mở rộng 2/9]** *Lưu ý Roster 181 (Season 1)*: Hai dạng tiền tiến hóa `Ralts` & `Kirlia` cùng nhánh rẽ `Gallade` trong chuỗi JSON gốc **KHÔNG thuộc roster 181 loài Season 1** (dự kiến mở rộng Season 2–3); trong Season 1 người chơi thu phục **trực tiếp Gardevoir (#282)**. **Cách mở khóa chuẩn (`02_quests_and_events.md`)**: Hoàn thành **`MQ-31`**, tối thiểu 5 nhiệm vụ trong `SQ-19`–`SQ-27` và sở hữu đủ `BFS-01`–`BFS-08` để mở nhiệm vụ phụ **`SQ-28` (*Đền Thờ Sóng Ba Động & Thử Thách Lucario – Gardevoir – Greninja – Dragapult*)** tại **Navel & Birth Sanctuary (Đông Nam Seven Island)** — vượt Thử thách Cộng hưởng với **Alpha Gardevoir** để mở **Khu Bảo Tồn Đền Thờ** thu phục hàng tuần, hoặc săn trực tiếp qua **Co-op Raid 5★ Đền Tiên**! Hậu truyện mở khóa **Mega Gardevoir** (`Gardevoirite`).\n- **Khu vực xuất hiện & Cách săn**: Thu phục trực tiếp tại **Khu Bảo Tồn Navel & Birth Sanctuary (Đông Nam Seven Island — 1 lần/tuần)** sau **`SQ-28`**, hoặc **Co-op Raid 5★ Đền Tiên** cấp 55–68.",
        "#282 Gardevoir SQ-28",
    )

    # #359 Absol
    text = replace_exact(
        text,
        "- **Chi tiết tiến hóa & Mở khóa**: **[Siêu sao Mở rộng 3/9]** **Absol (#359)** là loài đơn cấp không tiến hóa thường. **Cách mở khóa trong game**: Xuất hiện độc quyền trong **Sự kiện Thời tiết Bão Tố / Cảnh báo Thiên tai (Disaster Alert Event)** tại đỉnh **Mt. Moon Summit**, **Mt. Ember Foothills (One Island)** hoặc **Raid 5 Sao Vách Đá Ám Ảnh (Five Island)** cấp 50–58. Hậu truyện mở khóa **Mega Absol** (ATK 150, SpA 115, SPD 115, Magic Bounce, BST 565) với **Absolite**.\n- **Khu vực xuất hiện & Cách săn**: Săn trong **Sự kiện Thời tiết Bão Tố / Cảnh báo Thiên tai** tại **Mt. Ember Foothills (One Island — 10%)** và **Victory Road Plateau**; hoặc **Raid 5 Sao Đêm Bão** cấp 50–58.",
        "- **Chi tiết tiến hóa & Mở khóa**: **[Siêu sao Mở rộng 3/9]** **Absol (#359)** là loài đơn cấp không tiến hóa thường. **Cách mở khóa chuẩn (`02_quests_and_events.md`)**: Hoàn thành **`MQ-28`**, nhận nhiệm vụ phụ **`SQ-25` (*Thung Lũng Hoàng Hôn & Dấu Chân Sói Bóng Đêm*)** từ Selphy vào **Ban đêm (`19:00–05:00`)**, dùng **`BFS-04 Fly`** & **`BFS-02 Flash`** vượt Lost Cave (Five Island) rồi lên đỉnh đá Hoàng Hôn tại **Sevault Canyon (Seven Island)** để đối đầu và thu phục **Alpha Absol (Lv.69)**; ngoài ra tăng gấp 3 lần tỷ lệ gặp trong Sự kiện Thời tiết **`WE-06` (*Nhật Thực Ma Quái*)** và **Co-op Raid 5★**. Hậu truyện mở khóa **Mega Absol** (`Absolite`, BST 565).\n- **Khu vực xuất hiện & Cách săn**: Thu phục trực tiếp **Alpha Absol (Lv.69)** vào ban đêm (`19:00–05:00`) tại **Sevault Canyon (Seven Island)** qua **`SQ-25`**, săn hoang dã/Alpha trong **`WE-06` (*Nhật Thực Ma Quái*)** tại Lavender Town / Lost Cave / Pokémon Mansion, hoặc **Co-op Raid 5★** cấp 55–68.",
        "#359 Absol SQ-25 WE-06",
    )

    # #376 Metagross
    text = replace_exact(
        text,
        "- **Chi tiết tiến hóa & Mở khóa**: **[Siêu sao Mở rộng 4/9]** Beldum → Metang (Lv.20) → **Metagross (#376)** ở **Lv.45**. **Cách mở khóa trong game**: Nhận quà tặng **Beldum (Lv.15)** từ nhà nghiên cứu khách mời tại **Trạm Nghiên cứu Thiên thạch Four Island** sau khi vào Hall of Fame, hoặc săn trực tiếp trong **Sự kiện Bão Từ Trường (Magnetic Storm)** tại **Power Plant Hậu truyện / Tanoby Key** và **Raid 6 Sao Pháo Đài Thép** (lưu ý Tỷ lệ bắt gốc siêu khó = 3 như Huyền thoại!). Hậu truyện mở khóa **Mega Metagross** (ATK 145, DEF 150, SPD 110, Tough Claws, BST 700) với **Metagrossite**.\n- **Khu vực xuất hiện & Cách săn**: Nuôi từ Beldum (quà hậu truyện Four Island) hoặc bắt trực tiếp Metagross tại **Raid 6 Sao Pháo Đài Thép (Six Island / Power Plant)** cấp 65–75 (Tỷ lệ bắt = 3).",
        "- **Chi tiết tiến hóa & Mở khóa**: **[Siêu sao Mở rộng 4/9]** *Lưu ý Roster 181 (Season 1)*: Hai dạng tiền tiến hóa `Beldum` & `Metang` trong chuỗi JSON gốc **KHÔNG thuộc roster 181 loài Season 1** (dự kiến mở rộng Season 2–3); trong Season 1 người chơi thu phục **trực tiếp Metagross (#376)**. **Cách mở khóa chuẩn (`02_quests_and_events.md`)**: Hoàn thành **`MQ-28`**, nhận nhiệm vụ phụ **`SQ-26` (*Hầm Mỏ Thiên Thạch & Bản Thiết Kế Giáp Thép Metagross*)** tại Bảo tàng Pewter, dùng **`BFS-06 Strength`** & **`BFS-03 Rock Smash`** tiến vào **Mt. Moon Crater Core** — vượt qua **Alpha Steelix (Lv.69)** để đối đầu và thu phục **Alpha Metagross (Lv.72, Tỷ lệ bắt = `3`!)**; ngoài ra xuất hiện siêu hiếm (`3%`, Lv.66) trong Sự kiện Thời tiết **`WE-08` (*Cực Quang Băng Giá*)** và **Co-op Raid 5★–6★**. Hậu truyện mở khóa **Mega Metagross** (ATK 145, DEF 150, SPD 110, Tough Claws, BST 700) với `Metagrossite`.\n- **Khu vực xuất hiện & Cách săn**: Thu phục trực tiếp **Alpha Metagross (Lv.72)** qua **`SQ-26`** tại **Mt. Moon Crater Core**, săn siêu hiếm (`3%`, Lv.66) trong **`WE-08` (*Cực Quang Băng Giá*)** tại Seafoam Islands / Icefall Cave (Four Island) / Cerulean Cape / Indigo Plateau Peak, hoặc **Co-op Raid 5★–6★ Pháo Đài Thép** (Tỷ lệ bắt = `3`).",
        "#376 Metagross SQ-26 WE-08",
    )

    # #445 Garchomp
    text = replace_exact(
        text,
        "- **Chi tiết tiến hóa & Mở khóa**: **[Siêu sao Mở rộng 5/9]** Gible → Gabite (Lv.24) → **Garchomp (#445)** ở **Lv.48**. **Cách mở khóa trong game**: Săn **Gible (Lv.22–28)** trong tầng hang bí mật **Alter Cave / Sevault Canyon Cave (Seven Island — Quần đảo Sevii)** khi có **Bão Cát**, hoặc hạ Boss **Raid 6 Sao Hang Rồng Cát (Seven Island Raid Den)** để thu phục Garchomp kèm cơ hội có sẵn Nội tại Ẩn Rough Skin! Hậu truyện mở khóa **Mega Garchomp** (ATK 170, SpA 120, DEF 115, BST 700) với **Garchompite**.\n- **Khu vực xuất hiện & Cách săn**: Nuôi từ Gible bắt tại **Sevault Canyon Cave (Seven Island — 10%)**; bắt trực tiếp Garchomp trong **Sự kiện Bão Cát Hẻm Núi (5%)** hoặc **Raid 6 Sao Hang Rồng Cát** cấp 65–75.",
        "- **Chi tiết tiến hóa & Mở khóa**: **[Siêu sao Mở rộng 5/9]** *Lưu ý Roster 181 (Season 1)*: Hai dạng tiền tiến hóa `Gible` & `Gabite` trong chuỗi JSON gốc **KHÔNG thuộc roster 181 loài Season 1** (dự kiến mở rộng Season 2–3); trong Season 1 người chơi thu phục **trực tiếp Garchomp (#445)**. **Cách mở khóa chuẩn (`02_quests_and_events.md`)**: Hoàn thành **`MQ-29`**, nhận nhiệm vụ phụ **`SQ-27` (*Cơn Lốc Cát Hang Rồng & Thử Thách Garchomp – Tyranitar*)** từ Thiên Vương Lance, dùng **`BFS-07 Waterfall`** & **`BFS-06 Strength`** tiến vào **Victory Road Secret Grotto (Động Rồng Bão Cát tầng 3F)** đánh Song đấu đối đầu Alpha Tyranitar (Lv.73) & **Alpha Garchomp (Lv.74)** rồi thu phục đơn; ngoài ra xuất hiện trực tiếp trong Sự kiện Thời tiết **`WE-07` (*Bão Cát Sa Mạc Kanto*)** và **Co-op Raid 5★–6★** (cơ hội sở hữu sẵn Nội tại Ẩn Rough Skin)! Hậu truyện mở khóa **Mega Garchomp** (ATK 170, SpA 120, DEF 115, BST 700) với `Garchompite`.\n- **Khu vực xuất hiện & Cách săn**: Thu phục trực tiếp **Alpha Garchomp (Lv.74)** qua **`SQ-27`** tại **Victory Road Secret Grotto**, săn đàn hoang dã trong **`WE-07` (*Bão Cát Sa Mạc Kanto*)** tại Route 3 / Mt. Moon / Victory Road / Sevault Canyon (Seven Island), hoặc **Co-op Raid 5★–6★ Hang Rồng Cát** cấp 65–75.",
        "#445 Garchomp SQ-27 WE-07",
    )

    # #448 Lucario — fix Dark x0.5 (L2511 & L2529) + SQ-28 & non-roster Riolu
    text = replace_exact(
        text,
        "sở hữu song hệ độc đáo **Fighting / Steel** (kháng ×0.25 trước Rock, Bug và Dark, miễn nhiễm Poison)",
        "sở hữu song hệ độc đáo **Fighting / Steel** (kháng ×0.25 trước Bug và Rock, kháng ×0.5 trước Dark theo chuẩn 18 hệ Gen VI+, miễn nhiễm Poison)",
        "#448 Lucario L2511 Dark x0.5",
    )

    text = replace_exact(
        text,
        "Justified (Chính Nghĩa — Ẩn) tăng +1 ATK mỗi khi hứng đòn hệ Dark (vốn Lucario kháng ×0.25!), cực kỳ bùng nổ khi vào sân chắn Knock Off hoặc kết hợp Beat Up trong Đấu đôi.",
        "Justified (Chính Nghĩa — Ẩn) tăng +1 ATK mỗi khi hứng đòn hệ Dark (vốn Lucario kháng ×0.5 theo chuẩn 18 hệ Gen VI+), cực kỳ bùng nổ khi vào sân chắn Knock Off hoặc kết hợp Beat Up trong Đấu đôi.",
        "#448 Lucario L2529 Dark x0.5",
    )

    text = replace_exact(
        text,
        "- **Chi tiết tiến hóa & Mở khóa**: **[Siêu sao Mở rộng 6/9]** Riolu → **Lucario (#448)** khi lên cấp vào **Ban ngày (06:00–17:59)** lúc đạt **Độ thân thiết ≥ 160**. **Cách mở khóa trong game**: Hoàn thành thử thách Võ đường **Fighting Dojo Master (Saffron City Hậu truyện)** để nhận **Trứng Riolu** độc quyền, hoặc săn **Riolu / Lucario** tại **Đền Khí Công (Two Island — Cape Brink Highland)** và **Raid 5 Sao Võ Đạo**! Hậu truyện mở khóa **Mega Lucario** (ATK 145, SpA 140, SPD 112, Adaptability 2.0× STAB, BST 625) với **Lucarionite**.\n- **Khu vực xuất hiện & Cách săn**: Nhận Trứng Riolu tại **Fighting Dojo Saffron (Hậu truyện)** hoặc bắt hoang dã ban ngày tại **Cape Brink Highland (Two Island — 8%)**; săn trực tiếp Lucario tại **Raid 5 Sao Đền Khí Công** cấp 52–60.",
        "- **Chi tiết tiến hóa & Mở khóa**: **[Siêu sao Mở rộng 6/9]** *Lưu ý Roster 181 (Season 1)*: Tiền tiến hóa sơ sinh `Riolu` (Friendship ≥ 160 ban ngày) trong chuỗi JSON gốc **KHÔNG thuộc roster 181 loài Season 1** (dự kiến mở rộng Season 2–3); trong Season 1 người chơi thu phục **trực tiếp Lucario (#448)**. **Cách mở khóa chuẩn (`02_quests_and_events.md`)**: Hoàn thành **`MQ-31`**, tối thiểu 5 nhiệm vụ trong `SQ-19`–`SQ-27` và đủ `BFS-01`–`BFS-08` để mở nhiệm vụ phụ **`SQ-28` (*Đền Thờ Sóng Ba Động*)** tại **Navel & Birth Sanctuary (Đông Nam Seven Island)** — đánh bại **Alpha Lucario** để mở **Khu Bảo Tồn Đền Thờ** thu phục hàng tuần, hoặc săn trực tiếp qua **Co-op Raid 5★ Võ Đạo**! Hậu truyện mở khóa **Mega Lucario** (ATK 145, SpA 140, SPD 112, Adaptability 2.0× STAB, BST 625) với `Lucarionite`.\n- **Khu vực xuất hiện & Cách săn**: Thu phục trực tiếp tại **Khu Bảo Tồn Navel & Birth Sanctuary (Đông Nam Seven Island — 1 lần/tuần)** sau **`SQ-28`**, hoặc **Co-op Raid 5★ Võ Đạo** (Indigo Plateau) cấp 58–70.",
        "#448 Lucario SQ-28",
    )

    # #658 Greninja
    text = replace_exact(
        text,
        "- **Chi tiết tiến hóa & Mở khóa**: **[Siêu sao Mở rộng 7/9]** Froakie → Frogadier (Lv.16) → **Greninja (#658)** ở **Lv.36**. **Cách mở khóa trong game**: Hoàn thành thử thách **Nhẫn Giả Bóng Đêm (Koga / Janine Rematch tại Fuchsia Gym Hậu truyện)** để nhận **Froakie** (Lv.15), hoặc săn trực tiếp **Greninja** trong **Sự kiện Mưa Đêm (Night Rain)** tại **Outcast Island (Six Island)** và **Raid 6 Sao Đền Nhẫn Giả** (tỷ lệ cao mang Nội tại Ẩn Protean)!\n- **Khu vực xuất hiện & Cách săn**: Nhận Froakie từ sự kiện Rematch Fuchsia Gym Hậu truyện; săn trực tiếp Greninja tại **Raid 6 Sao Đền Nhẫn Giả (Outcast Island — Six Island)** cấp 62–70.",
        "- **Chi tiết tiến hóa & Mở khóa**: **[Siêu sao Mở rộng 7/9]** *Lưu ý Roster 181 (Season 1)*: Hai dạng tiền tiến hóa `Froakie` & `Frogadier` trong chuỗi JSON gốc **KHÔNG thuộc roster 181 loài Season 1** (dự kiến mở rộng Season 2–3); trong Season 1 người chơi thu phục **trực tiếp Greninja (#658)**. **Cách mở khóa chuẩn (`02_quests_and_events.md`)**: Chinh phục nhiệm vụ phụ **`SQ-28` (*Đền Thờ Sóng Ba Động*)** tại **Navel & Birth Sanctuary (Đông Nam Seven Island)** — đối đầu **Alpha Greninja** (`Protean`) để mở **Khu Bảo Tồn Đền Thờ** thu phục hàng tuần; đồng thời săn trực tiếp Greninja hoang dã hiếm trong Sự kiện Thời tiết **`WE-05` (*Mưa Bão Kanto*)** dọc tuyến ven biển Kanto & One–Five Island, hoặc **Co-op Raid 5★–6★** (tỷ lệ cao mang Nội tại Ẩn `Protean`)!\n- **Khu vực xuất hiện & Cách săn**: Thu phục trực tiếp tại **Khu Bảo Tồn Navel & Birth Sanctuary (Đông Nam Seven Island — 1 lần/tuần)** sau **`SQ-28`**, xuất hiện hiếm trong **`WE-05` (*Mưa Bão Kanto*)** tại các tuyến biển Kanto / One–Five Island, hoặc **Co-op Raid 5★–6★** cấp 62–72.",
        "#658 Greninja SQ-28 WE-05",
    )

    # #778 Mimikyu
    text = replace_exact(
        text,
        "- **Chi tiết tiến hóa & Mở khóa**: **[Siêu sao Mở rộng 8/9]** **Mimikyu (#778)** là loài đơn cấp không tiến hóa. **Cách mở khóa trong game**: Khám phá chuỗi nhiệm vụ phụ **Bí ẩn Tòa Tháp Ma Lavender** vào **Ban đêm (20:00–04:59)** tại tầng cao nhất **Pokémon Tower (Lavender Town)** hoặc hang tối **Lost Cave (Five Island — 8% Ban đêm)** và **Raid 5 Sao Ngôi Nhà Bỏ Hoang (Five Island Raid Den)** cấp 50–58!\n- **Khu vực xuất hiện & Cách săn**: Bắt hoang dã vào **Ban đêm** tại **Lost Cave (Five Island — 8%)** và tầng bí mật **Pokémon Tower Hậu truyện (Lavender Town — 5%)**; hoặc **Raid 5 Sao Bóng Ma (Five Island)** cấp 50–58.",
        "- **Chi tiết tiến hóa & Mở khóa**: **[Siêu sao Mở rộng 8/9]** **Mimikyu (#778)** là loài đơn cấp không tiến hóa. **Cách mở khóa chuẩn (`02_quests_and_events.md`)**: Hoàn thành **`MQ-28`**, nhận nhiệm vụ phụ **`SQ-25` (*Thung Lũng Hoàng Hôn & Dấu Chân Sói Bóng Đêm*)** vào **Ban đêm (`19:00–05:00`)**, dùng **`BFS-04 Fly`** & **`BFS-02 Flash`** giải mê cung **Lost Cave (Five Island)** để đối đầu và thu phục **Alpha Mimikyu (Lv.66)**; đồng thời tăng gấp 3 lần tỷ lệ gặp hoang dã & Alpha trong Sự kiện Thời tiết **`WE-06` (*Nhật Thực Ma Quái*)** tại Lavender Town, Lost Cave (Five Island), Pokémon Mansion và **Co-op Raid 5★**!\n- **Khu vực xuất hiện & Cách săn**: Thu phục trực tiếp **Alpha Mimikyu (Lv.66)** vào ban đêm (`19:00–05:00`) tại **Lost Cave (Five Island)** qua **`SQ-25`**, săn hoang dã/Alpha trong **`WE-06` (*Nhật Thực Ma Quái*)** tại Lavender Town / Lost Cave / Pokémon Mansion, hoặc **Co-op Raid 5★** cấp 55–66.",
        "#778 Mimikyu SQ-25 WE-06",
    )

    # #887 Dragapult — SPD 142 fix (L3138 & L3171) + SQ-28 & WE-06 + non-roster Dreepy/Drakloak
    text = replace_exact(
        text,
        "sở hữu **BST 600** cùng chỉ số **SPD 142 nhanh nhất toàn bộ 181 Pokémon trong game** (bỏ xa cả Mewtwo SPD 130, Aerodactyl SPD 130 và Greninja SPD 122!).",
        "sở hữu **BST 600** cùng chỉ số **SPD 142 nhanh nhất nhóm Bán Huyền thoại và đứng thứ 2 toàn bộ 181 Pokémon trong game** (chỉ sau `#101 Electrode` SPD 150, bỏ xa cả Mewtwo SPD 130, Aerodactyl SPD 130, Jolteon SPD 130, Crobat SPD 130 và Greninja SPD 122!).",
        "#887 Dragapult L3138 SPD fix",
    )

    text = replace_exact(
        text,
        "| Lv.36 | **U Turn** | Bug (Côn trùng) | Vật lý | 70 | 100% | 20 | Đòn xoay vòng tốc độ nhanh nhất toàn game (SPD 142), liên tục ép đối thủ vào thế bị động! |",
        "| Lv.36 | **U Turn** | Bug (Côn trùng) | Vật lý | 70 | 100% | 20 | Đòn U-turn tốc độ nhanh nhất toàn game (SPD 142; `#101 Electrode` SPD 150 không học U-turn), liên tục ép đối thủ vào thế bị động! |",
        "#887 Dragapult L3171 U-turn SPD fix",
    )

    text = replace_exact(
        text,
        "- **Chi tiết tiến hóa & Mở khóa**: **[Siêu sao Mở rộng 9/9]** Dreepy → Drakloak (Lv.50) → **Dragapult (#887)** ở **Lv.60**. **Cách mở khóa trong game**: Săn **Dreepy (Lv.32–38)** vào **Ban đêm có Sương Mù** tại hồ cổ **Ruin Valley & Altering Cave (Six Island — Quần đảo Sevii)**, hoặc khiêu chiến Boss tối thượng **Raid 6 Sao Đảo Bóng Đêm (Six Island Raid Den)** để thu phục trực tiếp Dragapult cấp 68–75!\n- **Khu vực xuất hiện & Cách săn**: Nuôi từ Dreepy bắt vào Ban đêm Sương Mù tại **Ruin Valley / Altering Cave (Six Island — 8%)**; bắt trực tiếp Dragapult tại **Raid 6 Sao Đảo Bóng Đêm (Six Island)** cấp 68–75.",
        "- **Chi tiết tiến hóa & Mở khóa**: **[Siêu sao Mở rộng 9/9]** *Lưu ý Roster 181 (Season 1)*: Hai dạng tiền tiến hóa `Dreepy` & `Drakloak` trong chuỗi JSON gốc **KHÔNG thuộc roster 181 loài Season 1** (dự kiến mở rộng Season 2–3); trong Season 1 người chơi thu phục **trực tiếp Dragapult (#887)**. **Cách mở khóa chuẩn (`02_quests_and_events.md`)**: Chinh phục nhiệm vụ phụ **`SQ-28` (*Đền Thờ Sóng Ba Động*)** tại **Navel & Birth Sanctuary (Đông Nam Seven Island)** — đối đầu **Alpha Dragapult** để mở **Khu Bảo Tồn Đền Thờ** thu phục hàng tuần; đồng thời xuất hiện siêu hiếm và làm Boss **Alpha Dragapult** trong Sự kiện Thời tiết **`WE-06` (*Nhật Thực Ma Quái*)** tại Quảng trường Lavender / Lost Cave (Five Island), cùng **Co-op Raid 5★–6★**!\n- **Khu vực xuất hiện & Cách săn**: Thu phục trực tiếp tại **Khu Bảo Tồn Navel & Birth Sanctuary (Đông Nam Seven Island — 1 lần/tuần)** sau **`SQ-28`**, săn siêu hiếm/Alpha trong **`WE-06` (*Nhật Thực Ma Quái*)** tại Quảng trường Lavender & Lost Cave, hoặc **Co-op Raid 5★–6★** cấp 68–75.",
        "#887 Dragapult SQ-28 WE-06",
    )

    # Link SQ-23 on #462 Magnezone, SQ-19 on #900 Kleavor, SQ-20 on #979 Annihilape
    text = replace_exact(
        text,
        "- **Chi tiết tiến hóa & Mở khóa**: **[Tiến hóa Liên thế hệ 11/21]** Magnemite (#081) → Magneton (#082, Lv.30) → **Magnezone (#462)** bằng cách **lên cấp bên trong Power Plant (Khu vực Từ trường Đặc biệt)** hoặc sử dụng trực tiếp **Thunder Stone** (hỗ trợ chuẩn hóa thế hệ mới giúp người chơi tiến hóa linh hoạt mọi nơi).",
        "- **Chi tiết tiến hóa & Mở khóa**: **[Tiến hóa Liên thế hệ 11/21 — Post-Hall of Fame `MQ-24` & `SQ-18` / `SQ-23`]** Magnemite (#081) → Magneton (#082, Lv.30) → **Magnezone (#462)** bằng cách **lên cấp bên trong Power Plant Sub-Core (`SQ-23` — dùng `BFS-05 Surf` & `BFS-02 Flash`)** hoặc sử dụng trực tiếp **Thunder Stone** (hỗ trợ chuẩn hóa thế hệ mới giúp người chơi tiến hóa linh hoạt mọi nơi).",
        "#462 Magnezone SQ-23",
    )

    text = replace_exact(
        text,
        "- **Chi tiết tiến hóa & Mở khóa**: **[Tiến hóa Liên thế hệ 20/21]** **Scyther (#123)** → **Kleavor (#900)** bằng cách sử dụng trực tiếp khoáng thạch cổ đại **Black Augurite (Khoáng Thạch Đen)** — thu thập tại mỏ đá **Mt. Ember Deep Cavern (One Island)**, đào tại **Tanoby Ruins (Seven Island)**, hoặc rơi từ Raid Hang Đá Sevii!",
        "- **Chi tiết tiến hóa & Mở khóa**: **[Tiến hóa Liên thế hệ 20/21 — Post-Hall of Fame `MQ-24` & `SQ-18` / `SQ-19`]** **Scyther (#123)** → **Kleavor (#900)** bằng cách sử dụng trực tiếp khoáng thạch cổ đại **Black Augurite (Khoáng Thạch Đen)** — khai thác tại Khu Rừng Nguyên Sinh ẩn phía Tây Bắc Viridian Forest trong **`SQ-19`** (dùng `BFS-01 Cut` & `BFS-03 Rock Smash`, có thể thu phục trực tiếp **Alpha Kleavor Lv.63**), phần thưởng `SQ-18` / Moltres, hoặc đào tại Mt. Ember & Tanoby Ruins!",
        "#900 Kleavor SQ-19",
    )

    text = replace_exact(
        text,
        "- **Chi tiết tiến hóa & Mở khóa**: **[Tiến hóa Liên thế hệ 21/21]** Mankey (#056) → Primeape (#057, Lv.28) → **Annihilape (#979)** khi cho Primeape **sử dụng chiêu Rage Fist đủ 20 lần trong chiến đấu rồi lên 1 cấp độ** (Primeape học **Rage Fist** tự nhiên ở **Lv.35** — thanh tiến độ đếm số lần thi triển `Rage Fist: X/20` hiển thị trực tiếp trong trang Thông tin Pokémon để người chơi dễ theo dõi!).",
        "- **Chi tiết tiến hóa & Mở khóa**: **[Tiến hóa Liên thế hệ 21/21 — Post-Hall of Fame `MQ-24` & `SQ-18` / `SQ-20`]** Mankey (#056) → Primeape (#057, Lv.28) → **Annihilape (#979)** khi cho Primeape **sử dụng chiêu Rage Fist đủ 20 lần trong chiến đấu rồi lên 1 cấp độ** (Primeape học **Rage Fist** tự nhiên ở **Lv.35** — thanh tiến độ `Rage Fist: X/20` hiển thị trực tiếp trong trang Thông tin Pokémon). Đồng thời có thể chạm trán **Alpha Annihilape (Lv.65)** tại Khe Nứt Ngầm Mt. Moon trong **`SQ-20`** (dùng `BFS-06 Strength` & `BFS-03 Rock Smash`).",
        "#979 Annihilape SQ-20",
    )

    # 2.13 #182 Bellossom Solar Beam Lv.55 fix -> replace with TM26 Dazzling Gleam & note Solar Beam Lv.55
    text = replace_exact(
        text,
        "  - **Solar Beam** (Grass, Đặc biệt, Lực 120, CX 100%, PP 10): Đòn STAB lực 120 không cần chờ nạp dưới trời Nắng gắt.",
        "  - **Dazzling Gleam** (Fairy, Đặc biệt, Lực 80, CX 100%, PP 10): Đòn phủ hệ Fairy đánh lan toàn bộ kẻ địch trong Đấu đôi 2v2 *(Lưu ý: `Solar Beam` lực 120 không thuộc 60 TM mà đã được Bellossom học tự nhiên ở mốc Lv.55 trong dữ liệu gốc)*.",
        "#182 Bellossom replace Solar Beam Lv.55 with TM26 Dazzling Gleam",
    )

    # 2.14 #467 Magmortar: add canonical TM50 Heat Wave & TM31 Psychic alongside TM21 Thunderbolt (keeping all 3 Move Tutors)
    text = replace_exact(
        text,
        "  - **Thunderbolt** (Electric, Đặc biệt, Lực 90, CX 100%, PP 15): Chiêu phủ hệ vàng giúp Magmortar bắn hạ hệ Water vốn là thiên địch số một của hệ Fire!",
        "  - **Thunderbolt** (Electric, Đặc biệt, Lực 90, CX 100%, PP 15): Chiêu phủ hệ vàng giúp Magmortar bắn hạ hệ Water vốn là thiên địch số một của hệ Fire!\n  - **Heat Wave** (Fire, Đặc biệt, Lực 95, CX 90%, PP 10): Đòn STAB diện rộng lực 95 chủ lực cho Đấu đôi 2v2 và Co-op Raid.\n  - **Psychic** (Psychic, Đặc biệt, Lực 90, CX 100%, PP 10): Đòn phủ đặc biệt hệ Tâm Linh xử lý hệ Fighting và Poison.",
        "#467 Magmortar add TM50 & TM31",
    )

    # =========================================================================
    # 3. APPENDIX 3 FIXES (Regional Variants Season 2+, Red Gyarados, Mega Ring)
    # =========================================================================
    text = replace_exact(
        text,
        "### 3.1. Danh mục Biến thể Vùng miền của Dàn Kanto (17 Biến thể Tiêu biểu: 9 Alola, 6 Galar & 2 Hisui)\n\nDanh mục dưới đây bao quát đầy đủ **15 Biến thể Alola & Galar** cùng **2 Biến thể Hisui Mở rộng** của dàn Kanto (tổng 17 biến thể), cung cấp Hệ mới, Chỉ số gốc chuẩn hóa, Nội tại và lộ trình săn tìm cụ thể trong game:",
        "### 3.1. Danh mục Biến thể Vùng miền của Dàn Kanto (17 Biến thể Tiêu biểu: 9 Alola, 6 Galar & 2 Hisui)\n\n> [!NOTE]\n> **Phạm vi dữ liệu & Roadmap Season 2+**: 17 Biến thể Vùng miền dưới đây cùng Sự kiện Bộ ba Chim Du mục Galar là **Phụ lục Mở rộng Hậu truyện / Roadmap Season 2+**, **KHÔNG nằm trong bộ dữ liệu gốc 181 loài Season 1 (`pokemon_roster.json`)**. Trong Season 1, manh mối nghiên cứu thích nghi sinh học của các dòng Kanto được đặt nền móng qua chuỗi nhiệm vụ phụ **`SQ-21`–`SQ-25`** trong `02_quests_and_events.md` (*Vulpix/Ninetales & Sandslash Tuyết Trắng* ở `SQ-21`, *Marowak Hỏa Linh* ở `SQ-22`, *Raichu Lướt Sóng* ở `SQ-23`, *Exeggutor & Slowbro Đáy Biển* ở `SQ-24`, *Persian & Muk Bóng Đêm* ở `SQ-25`).\n\nDanh mục dưới đây bao quát đầy đủ **15 Biến thể Alola & Galar** cùng **2 Biến thể Hisui Mở rộng** của dàn Kanto (tổng 17 biến thể), cung cấp Hệ mới, Chỉ số gốc chuẩn hóa, Nội tại và lộ trình mở khóa tương ứng:",
        "Appendix 3.1 Season 2+ Note",
    )

    text = replace_exact(
        text,
        "Nhặt tại hồ sâu **Cape Brink (Two Island)** sau sự kiện Red Gyarados hoặc thắng Rematch **Misty**.",
        "Phần thưởng đánh bại **Rematch Thủ lĩnh Misty (Cerulean Gym)** hoặc chinh phục **Thử thách Thủy Quái Cape Brink (Two Island)** *(lưu ý: sự kiện Red Gyarados thuộc Season 2 Johto — Lake of Rage theo `01_storyline_canon.md`)*.",
        "Appendix 3.2 Mega Gyarados Red Gyarados fix",
    )

    text = replace_exact(
        text,
        "Siêu sát thủ tốc độ **SPD 150** (nhanh hơn cả Dragapult!), chuyên áp đảo bằng Dual Wingbeat, Crunch và Elemental Fangs.",
        "Siêu sát thủ tốc độ **SPD 150** (ngang bằng `#101 Electrode` và nhanh hơn cả Dragapult SPD 142!), chuyên áp đảo bằng Dual Wingbeat, Crunch và Elemental Fangs.",
        "Appendix 3.2 Mega Aerodactyl SPD note",
    )

    text = replace_exact(
        text,
        "1. **Mở khóa Vòng Tay Mega (Mega Ring)**: Sau khi đánh bại Nhà Vô địch Elite Four lần đầu, Giáo sư Oak và Mr. Fuji trao tặng **Key Stone / Mega Ring** tại Đài Tưởng niệm Đá Cổ (Pewter / Cinnabar), cho phép kích hoạt Tiến hóa Mega trong mọi trận chiến Hậu truyện, Rematch Gym, Raid và Battle Tower.",
        "1. **Mở khóa Vòng Tay Mega (Mega Ring — Đồng bộ `04_pokedex_001_060.md`)**: Người chơi nhận **Phôi Key Stone / Mega Ring** từ Giáo sư Oak và Mr. Fuji ngay **sau sự kiện giải phóng Silph Co. (Saffron City — trước Tứ Đại Thiên Vương)** để kích hoạt Tiến hóa Mega cho nhóm Mega Kanto sớm (`#003`, `#006`, `#009`, `#015`, `#018` trong `04_pokedex_001_060.md`). Sau khi đăng quang **Hall of Fame (`MQ-24`)**, Mega Ring được cộng hưởng nâng cấp tại Đài Đá Cổ Quần đảo Sevii, mở khóa toàn bộ nguồn săn **Đá Mega Hậu truyện** (`Mewtwonite X/Y`, `Tyranitarite`, `Metagrossite`, `Garchompite`, `Lucarionite`, `Scizorite`, `Gardevoirite`, `Gyaradosite`...) qua Rematch Gym, Co-op Raid và Battle Tower.",
        "Appendix 3.2 Mega Ring sync with 04",
    )

    # =========================================================================
    # 4. GLOBAL TERMINOLOGY & ABILITY GEN VIII-IX STANDARDIZATION
    # =========================================================================

    # 4.1 Replace ALL Link Cable -> Linking Cord (and standardize shop mentions)
    lc_count = len(re.findall(r"Link Cable", text))
    assert lc_count > 0, "Expected Link Cable occurrences"
    text = text.replace("Link Cable", "Linking Cord")

    # 4.2 Replace ALL Psychic = Siêu linh -> Tâm Linh
    sl_cap = len(re.findall(r"Siêu linh", text))
    sl_low = len(re.findall(r"siêu linh", text))
    assert sl_cap + sl_low >= 85, f"Expected ~88 Siêu linh occurrences, got {sl_cap + sl_low}"
    text = text.replace("Siêu linh", "Tâm Linh")
    text = text.replace("siêu linh", "tâm linh")

    # 4.3 Standardize 4 modern Gen VIII-IX ability descriptions cleanly
    text = text.replace(
        "- **Weak Armor — Giáp Yếu** (*Nội tại Ẩn*): Khi trúng đòn Vật lý, giảm -1 bậc DEF nhưng tăng mạnh tốc độ (SPD).",
        "- **Weak Armor — Giáp Yếu** (*Nội tại Ẩn*): Khi trúng đòn Vật lý, giảm `-1` bậc DEF và tăng **`+2` bậc SPD** *(theo quy tắc cân bằng Gen VIII–IX; chuỗi nền JSON ghi `+1` SPD)*.",
    )
    text = text.replace(
        "- **Inner Focus — Tập Trung Nội Tâm** (*Nội tại Thường*): Miễn nhiễm hoàn toàn trạng thái Chùn bước (Flinch).",
        "- **Inner Focus — Tập Trung Nội Tâm** (*Nội tại Thường*): Miễn nhiễm hoàn toàn trạng thái Chùn bước (Flinch) và **miễn nhiễm `Intimidate`** *(theo quy tắc cân bằng Gen VIII–IX)*.",
    )
    text = text.replace(
        "- **Inner Focus — Tập Trung Nội Tâm** (*Nội tại Ẩn*): Miễn nhiễm hoàn toàn trạng thái Chùn bước (Flinch).",
        "- **Inner Focus — Tập Trung Nội Tâm** (*Nội tại Ẩn*): Miễn nhiễm hoàn toàn trạng thái Chùn bước (Flinch) và **miễn nhiễm `Intimidate`** *(theo quy tắc cân bằng Gen VIII–IX)*.",
    )
    text = text.replace(
        "- **Oblivious — Vô Tư** (*Nội tại Thường*): Miễn nhiễm trạng thái Mê hoặc và bảo vệ khỏi chiêu Captivate.",
        "- **Oblivious — Vô Tư** (*Nội tại Thường*): Miễn nhiễm trạng thái Mê hoặc, `Captivate`, đồng thời **miễn nhiễm `Taunt` và `Intimidate`** *(theo quy tắc cân bằng Gen VIII–IX)*.",
    )
    text = text.replace(
        "- **Disguise — Ngụy Trang** (*Nội tại Thường*): Hóa giải hoàn toàn sát thương của đòn tấn công đầu tiên đánh trúng Pokémon này.",
        "- **Disguise — Ngụy Trang** (*Nội tại Thường*): Hóa giải hoàn toàn sát thương của đòn tấn công đầu tiên đánh trúng Pokémon này; khi lớp ngụy trang vỡ sang dạng Busted sẽ **mất `1/8` Max HP** *(theo quy tắc cân bằng Gen VIII–IX)*.",
    )

    # 4.4 Standardize Rarity Tiers in Table 1 and all 61 Profile Headers to 5-tier scale of 04
    # Replace Rất hiếm -> Hiếm, Sử thi -> Hiếm, Bán huyền thoại -> Bán Huyền thoại (exact casing)
    lines = text.splitlines()
    for i, line in enumerate(lines):
        # Table 1 rows (between lines 65 and 160)
        if re.match(r"^\|\s*#\d+\s*\|", line):
            line = line.replace("| Rất hiếm |", "| Hiếm |")
            line = line.replace("| Sử thi |", "| Hiếm |")
            line = line.replace("| Bán huyền thoại |", "| Bán Huyền thoại |")
            lines[i] = line
        # Profile identity header lines
        elif line.startswith("- **Định danh & Phân loại**:"):
            line = line.replace("| **Độ hiếm**: **Rất hiếm**", "| **Độ hiếm**: **Hiếm**")
            line = line.replace("| **Độ hiếm**: **Sử thi**", "| **Độ hiếm**: **Hiếm**")
            line = line.replace("| **Độ hiếm**: **Bán huyền thoại**", "| **Độ hiếm**: **Bán Huyền thoại**")
            lines[i] = line

    # =========================================================================
    # 5. PER-POKÉMON STRUCTURAL SYNC:
    #    (a) 60 Canonical TMs (TM01-TM60) + Split Move Tutor/Egg Move
    #    (b) Early-TM / Relearn notes for level-up overlaps
    #    (c) 36 Battle Relics (RLC-XXX-01 & RLC-XXX-02) mapping
    # =========================================================================
    LVL_OVERLAP_NOTES = {
        (133, "calmmind"): " *(Học sớm qua `TM06` trước mốc tự nhiên Lv.34)*",
        (135, "calmmind"): " *(Học sớm qua `TM06` trước mốc tự nhiên Lv.34)*",
        (462, "lightscreen"): " *(Học sớm qua `TM11` trước mốc tự nhiên Lv.52)*",
        (900, "aerialace"): " *(Có sẵn ở mốc tự nhiên Lv.11 của Kleavor; dùng `TM18` để tái học nhanh ngay sau khi tiến hóa từ Scyther)*",
    }

    def build_relic_line(pid: int) -> str:
        types = ROSTER[pid]["types"]
        off_parts = [RELIC_OFF[t] for t in types]
        def_type = CUSTOM_DEF_TYPE[pid]
        def_part = RELIC_DEF[def_type]
        if pid == 129:
            return (
                f"- **Bảo vật Hệ (Battle Relic — chuẩn Module 03)**: {RELIC_OFF['water']} "
                f"(dành sẵn cho Gyarados sau khi tiến hóa ở Lv.20); phòng thủ dùng {RELIC_DEF['water']}."
            )
        if pid == 132:
            return (
                f"- **Bảo vật Hệ (Battle Relic — chuẩn Module 03)**: Ditto ưu tiên tuyệt đối `Choice Scarf` (với Imposter) "
                f"hoặc vật phẩm đặc thù `Metal Powder / Quick Powder`; nếu dùng Bảo vật hệ Normal chuẩn Module 03 có thể tham khảo {RELIC_DEF['normal']}."
            )
        if pid == 233:
            return (
                f"- **Bảo vật Hệ (Battle Relic — chuẩn Module 03)**: {RELIC_OFF['normal']} hoặc {RELIC_DEF['normal']} "
                f"*(tuy nhiên `Eviolite` vẫn là lựa chọn tối ưu tuyệt đối cho Porygon2)*."
            )
        if pid == 242:
            return (
                f"- **Bảo vật Hệ (Battle Relic — chuẩn Module 03)**: Ưu tiên Bảo vật Phòng thủ {RELIC_DEF['normal']} "
                f"(Blissey ít dùng Bảo vật công {RELIC_OFF['normal']})."
            )
        if pid == 130:
            return (
                f"- **Bảo vật Hệ (Battle Relic — chuẩn Module 03)**: Công: {RELIC_OFF['water']} hoặc {RELIC_OFF['flying']}; "
                f"Thủ/Chiến thuật: {RELIC_DEF['flying']} hoặc {RELIC_DEF['water']} (chống điểm yếu ×4 Electric)."
            )
        if pid == 169:
            return (
                f"- **Bảo vật Hệ (Battle Relic — chuẩn Module 03)**: Công: {RELIC_OFF['poison']} hoặc {RELIC_OFF['flying']}; "
                f"Thủ/Chiến thuật: {RELIC_DEF['flying']} hoặc {RELIC_DEF['poison']}."
            )
        if len(off_parts) == 1:
            return f"- **Bảo vật Hệ (Battle Relic — chuẩn Module 03)**: Công: {off_parts[0]}; Thủ/Chiến thuật: {def_part}."
        return f"- **Bảo vật Hệ (Battle Relic — chuẩn Module 03)**: Công: {off_parts[0]} hoặc {off_parts[1]}; Thủ/Chiến thuật: {def_part}."

    out_lines = []
    cur_pid = None
    i = 0
    relic_updated = 0
    tm_blocks_processed = 0

    while i < len(lines):
        line = lines[i]
        m_head = re.match(r"^### #(\d+)\s+(.+)$", line)
        if m_head:
            cur_pid = int(m_head.group(1))
            out_lines.append(line)
            i += 1
            continue

        if line.startswith("## 3."):
            cur_pid = None

        # Process TM block (skip already-custom Magikarp & Ditto which have "`TM01`–`TM60`")
        if cur_pid is not None and line == "- **TM khuyến nghị**:":
            tm_blocks_processed += 1
            j = i + 1
            tm_entries = []
            tutor_entries = []
            while j < len(lines) and lines[j].startswith("  - "):
                item_line = lines[j]
                mm = re.match(r"^  - \*\*([^*]+)\*\*(.*)$", item_line)
                assert mm, f"Cannot parse TM bullet at line {j+1}: {item_line}"
                mname, rest = mm.group(1).strip(), mm.group(2)
                norm = re.sub(r"[^a-z0-9]", "", mname.lower())
                if norm in TMS_60:
                    code, canon_name = TMS_60[norm]
                    extra_note = LVL_OVERLAP_NOTES.get((cur_pid, norm), "")
                    if extra_note and not rest.rstrip().endswith(")"):
                        # insert before trailing period if present
                        if rest.endswith("."):
                            rest = rest[:-1] + extra_note + "."
                        else:
                            rest = rest + extra_note
                    else:
                        rest = rest + extra_note
                    tm_entries.append(f"  - **{code} — {canon_name}**{rest}")
                else:
                    assert norm in MOVES_DB, f"Unknown non-TM move {mname} for #{cur_pid}"
                    tutor_entries.append(f"  - **{mname}**{rest}")
                j += 1

            assert len(tm_entries) > 0, f"Pokemon #{cur_pid} ended up with 0 canonical TMs!"
            out_lines.append("- **TM khuyến nghị (`TM01`–`TM60` chuẩn Module 07)**:")
            out_lines.extend(tm_entries)
            if tutor_entries:
                out_lines.append("- **Chiêu Mở rộng (Move Tutor / Egg Move — ngoài 60 TM)**:")
                out_lines.extend(tutor_entries)
            i = j
            continue

        # Process Bảo vật Hệ line
        if cur_pid is not None and line.startswith("- **Bảo vật Hệ (Type-Boosting Item)**:"):
            out_lines.append(build_relic_line(cur_pid))
            relic_updated += 1
            i += 1
            continue

        out_lines.append(line)
        i += 1

    assert relic_updated == 61, f"Expected 61 Battle Relic updates, got {relic_updated}"
    assert tm_blocks_processed == 59, f"Expected 59 processed TM blocks (+2 custom Magikarp/Ditto = 61), got {tm_blocks_processed}"

    final_text = "\n".join(out_lines) + "\n"
    TARGET_FILE.write_text(final_text, encoding="utf-8")
    print(f"SUCCESS: Updated {TARGET_FILE}")
    print(f"  - Replaced {lc_count} 'Link Cable' -> 'Linking Cord'")
    print(f"  - Replaced {sl_cap + sl_low} 'Siêu linh' -> 'Tâm Linh'")
    print(f"  - Processed {tm_blocks_processed} + 2 = 61 TM sections against 60 canonical TMs")
    print(f"  - Mapped {relic_updated}/61 Battle Relic entries to 36 Battle Relics (Module 03)")
    print(f"  - Output total lines: {len(out_lines)}")


if __name__ == "__main__":
    main()
