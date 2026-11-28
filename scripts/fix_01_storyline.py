# -*- coding: utf-8 -*-
"""
Fixer script for e:/Project/Pokemon/docs/plan/01_storyline_canon.md (Round 1).
Reads Single Source of Truth JSON files in docs/plan/data/ to generate verified tables
and applies exact, assertion-checked updates for all 8 QA fix groups.
"""

import json
import os
import re

BASE_DIR = r"e:\Project\Pokemon\docs\plan"
DATA_DIR = os.path.join(BASE_DIR, "data")
TARGET_FILE = os.path.join(BASE_DIR, "01_storyline_canon.md")

# Load Single Source of Truth JSONs
with open(os.path.join(DATA_DIR, "pokemon_roster.json"), encoding="utf-8") as f:
    ROSTER_LIST = json.load(f)
with open(os.path.join(DATA_DIR, "moves_database.json"), encoding="utf-8") as f:
    MOVES_LIST = json.load(f)
with open(os.path.join(DATA_DIR, "abilities_database.json"), encoding="utf-8") as f:
    ABILITIES_LIST = json.load(f)
with open(os.path.join(DATA_DIR, "types_18.json"), encoding="utf-8") as f:
    TYPES_DATA = json.load(f)

assert len(ROSTER_LIST) == 181, f"Expected 181 pokemon, got {len(ROSTER_LIST)}"
assert len(MOVES_LIST) == 551, f"Expected 551 moves, got {len(MOVES_LIST)}"
assert len(ABILITIES_LIST) == 127, f"Expected 127 abilities, got {len(ABILITIES_LIST)}"

ROSTER_BY_ID = {p["id"]: p for p in ROSTER_LIST}
MOVES_BY_NAME = {m["display_name"].lower(): m for m in MOVES_LIST}
AB_BY_KEY = {a["name"]: a["display_name"] for a in ABILITIES_LIST}
AB_SET = {a["display_name"] for a in ABILITIES_LIST}
MATRIX = TYPES_DATA["matrix_18x18"]
ALL_TYPES = TYPES_DATA["types"]

TYPE_VI = {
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
    "bug": "Bug (Bọ)",
    "rock": "Rock (Đá)",
    "ghost": "Ghost (Ma)",
    "dragon": "Dragon (Rồng)",
    "dark": "Dark (Bóng Tối)",
    "steel": "Steel (Thép)",
    "fairy": "Fairy (Tiên)",
}

CAT_VI = {
    "physical": "Physical (Vật lý)",
    "special": "Special (Đặc biệt)",
    "status": "Status (Trạng thái)",
}


def fmt_move_row(code, move_name, desc):
    m = MOVES_BY_NAME[move_name.lower()]
    t_str = TYPE_VI[m["type"].lower()]
    c_str = CAT_VI[m["category"].lower()]
    pw = "—" if m["power"] is None or (m["category"].lower() == "status" and m["power"] == 0) else str(m["power"])
    acc = "Luôn trúng" if m["accuracy"] is None else f"{m['accuracy']}%"
    pp = str(m["pp"])
    return f"| **{code}** | **{m['display_name']}** | {t_str} | {c_str} | {pw} | {acc} | {pp} | {desc} |"


def fmt_move_inline(move_name):
    m = MOVES_BY_NAME[move_name.lower()]
    t_cap = m["type"].capitalize()
    c_cap = m["category"].capitalize()
    pw = "—" if m["power"] is None or (m["category"].lower() == "status" and m["power"] == 0) else str(m["power"])
    acc = "—" if m["accuracy"] is None else f"{m['accuracy']}%"
    return f"**{m['display_name']}** ({t_cap} / {c_cap}, Pow {pw}, Acc {acc}, PP {m['pp']})"


def fmt_pokemon_weaknesses(pid):
    p = ROSTER_BY_ID[pid]
    w4, w2, imm = [], [], []
    for atk in ALL_TYPES:
        mult = 1.0
        for df in p["types"]:
            mult *= MATRIX[atk][df]
        if mult == 4.0:
            w4.append(atk.capitalize())
        elif mult == 2.0:
            w2.append(atk.capitalize())
        elif mult == 0.0:
            imm.append(atk.capitalize())
    parts = []
    if w4:
        parts.append(f"×4: {', '.join(w4)}")
    if w2:
        parts.append(f"×2: {', '.join(w2)}")
    if imm:
        parts.append(f"×0: {', '.join(imm)}")
    return "; ".join(parts)


def fmt_pokemon_abilities(pid):
    p = ROSTER_BY_ID[pid]
    out = []
    for a in p["abilities"]:
        nm = AB_BY_KEY[a["name"]]
        if a.get("is_hidden"):
            nm += " (HA)"
        out.append(nm)
    return ", ".join(out)


def fmt_superstar_row(pid, label_override, source_desc):
    p = ROSTER_BY_ID[pid]
    bs = p["base_stats"]
    types_str = " / ".join(t.capitalize() for t in p["types"])
    abs_str = fmt_pokemon_abilities(pid)
    weak_str = fmt_pokemon_weaknesses(pid)
    name_col = label_override if label_override else f"**{p['display_name']}**"
    return (
        f"| #{pid:03d} | {name_col} | {types_str} | "
        f"{bs['hp']} | {bs['atk']} | {bs['def']} | {bs['spa']} | {bs['spd']} | {bs['spe']} | **{bs['bst']}** | "
        f"{abs_str} | {weak_str} | {source_desc} |"
    )


def fmt_boss_stat_row(stt, pid, lv, ability_name, item_str, extra_note=""):
    p = ROSTER_BY_ID[pid]
    assert ability_name in AB_SET, f"Ability {ability_name} not in JSON"
    bs = p["base_stats"]
    types_str = " / ".join(t.capitalize() for t in p["types"])
    weak_str = fmt_pokemon_weaknesses(pid)
    if extra_note:
        weak_str = f"{weak_str}; ({extra_note})"
    disp = "Mimikyu" if pid == 778 else p["display_name"]
    return (
        f"| {stt} | #{pid:03d} | **{disp}** | Lv.{lv} | {types_str} | {ability_name} | {item_str} | "
        f"{bs['hp']} | {bs['atk']} | {bs['def']} | {bs['spa']} | {bs['spd']} | {bs['spe']} | **{bs['bst']}** | {weak_str} |"
    )


def replace_exact(text, old, new, label):
    cnt = text.count(old)
    if cnt != 1:
        raise RuntimeError(f"[{label}] Expected exactly 1 match, found {cnt}!\nSnippet: {old[:200]!r}")
    return text.replace(old, new, 1)


def main():
    with open(TARGET_FILE, "r", encoding="utf-8", newline="") as f:
        text = f.read()

    # Work in LF internally, convert back to CRLF on write
    had_crlf = "\r\n" in text
    text = text.replace("\r\n", "\n")

    # =========================================================================
    # 1. HEADER METADATA (L5) & MUC LUC (L12-26)
    # =========================================================================
    text = replace_exact(
        text,
        "`abilities_database.json` — 109 Nội tại",
        "`abilities_database.json` — 127 Nội tại",
        "Fix abilities count 109 -> 127",
    )

    text = replace_exact(
        text,
        "1. **Phần 1: Tổng quan Thế giới & Bối cảnh MMO Online** (Bản đồ Kanto, Phân cấp Level, Chia Kênh & Phasing, Thời tiết Động, Chu kỳ Ngày/Đêm, Tích hợp Người chơi Online, Ma trận 18 Hệ chuẩn)",
        "1. **Phần 1: Tổng quan Thế giới & Bối cảnh MMO Online** (Bản đồ Kanto, Phân cấp Level, Chia Kênh & Phasing, Thời tiết Động, Chu kỳ Ngày/Đêm, 18 Bộ Trang phục Hệ & Zero Pay-to-Win, Hệ thống 60 TM Tái sử dụng Vô hạn & 8 Kỹ năng Địa hình Đồng hành `BFS-01`→`BFS-08`, Ma trận 18 Hệ chuẩn)",
        "Update TOC Part 1",
    )

    text = replace_exact(
        text,
        "   - Chương 10: Hậu truyện — Quần đảo Sevii (7 Đảo & 21 Tiến hóa Liên thế hệ), 3 Chim Huyền Thoại, Hang Cerulean Mewtwo (Solo & Co-op Raid) và Bí ẩn Mew",
        "   - Chương 10: Hậu truyện — Quần đảo Sevii (7 Đảo, 21 Tiến hóa Liên thế hệ & 9 Siêu sao Mở rộng Roster 181), 3 Chim Huyền Thoại, Hang Cerulean Mewtwo, World Co-op Raid 12P (`WE-01`–`WE-04`) và Bí ẩn Mew",
        "Update TOC Chapter 10",
    )

    # =========================================================================
    # 2. MERMAID DIAGRAM & ZONE LEVEL TIERS (L43, L66-72)
    # =========================================================================
    text = replace_exact(
        text,
        '    Cerulean -->|Tây Bắc: Surf Endgame| CeruleanCave["Cerulean Cave (Boss Mewtwo Lv.70-80)"]',
        '    Cerulean -->|Tây Bắc: BFS-05 Surf + Permit| CeruleanCave["Cerulean Cave (Solo Mewtwo Lv.70 / Raid WE-01 Lv.85)"]',
        "Update Mermaid Cerulean Cave label",
    )

    text = replace_exact(
        text,
        "| **Tier 4** | Chương 4 | Diglett's Cave, Route 9, Route 10, Rock Tunnel, Lavender Town, Route 8, Route 7, Celadon City, Rocket Hideout | Lv. 15–26 | HM01 Cut & HM05 Flash (khuyến nghị) | PvE Open + Hideout Instance | Diglett, Dugtrio (Lv.29 hiếm), Voltorb, Machop, Onix, Geodude, Growlithe, Vulpix, Eevee (quà tặng) |",
        "| **Tier 4** | Chương 4 | Diglett's Cave, Route 9, Route 10, Rock Tunnel, Lavender Town, Route 8, Route 7, Celadon City, Rocket Hideout | Lv. 15–26 | `BFS-01 Cut` & `BFS-02 Flash` (khuyến nghị) | PvE Open + Hideout Instance | Diglett, Dugtrio (Lv.29 hiếm), Voltorb, Machop, Onix, Geodude, Growlithe, Vulpix, Eevee (quà tặng) |",
        "Update Tier 4 BFS",
    )

    text = replace_exact(
        text,
        "| **Tier 7** | Chương 7 | Route 19–21, Seafoam Islands (B1F–B4F), Cinnabar Island, Pokémon Mansion (1F–B1F) | Lv. 28–45 | Soul Badge + HM03 Surf + HM04 Strength | Open Sea PvE + Mansion Puzzle | Tentacool, Tentacruel, Seel, Dewgong, Shellder, Slowpoke, Ponyta, Growlithe, Vulpix, Koffing, Grimer, Magmar, Tangela, Articuno (Lv.50) |",
        "| **Tier 7** | Chương 7 | Route 19–21, Seafoam Islands (B1F–B4F), Cinnabar Island, Pokémon Mansion (1F–B1F) | Lv. 28–45 | Soul Badge + `BFS-05 Surf` + `BFS-06 Strength` | Open Sea PvE + Mansion Puzzle | Tentacool, Tentacruel, Seel, Dewgong, Shellder, Slowpoke, Ponyta, Growlithe, Vulpix, Koffing, Grimer, Magmar, Tangela, Articuno (Lv.50) |",
        "Update Tier 7 BFS",
    )

    text = replace_exact(
        text,
        "| **Tier 8** | Chương 8 | Viridian Gym, Power Plant (Route 10 Surf) | Lv. 30–50 | 7 Huy hiệu Kanto + HM03 Surf | Boss Instance + Optional Legendary Dungeon | Pikachu, Magnemite, Magneton, Voltorb, Electrode, Electabuzz, Zapdos (Lv.50) |",
        "| **Tier 8** | Chương 8 | Viridian Gym, Power Plant (Route 10 Surf) | Lv. 30–50 | 7 Huy hiệu Kanto + `BFS-05 Surf` | Boss Instance + Optional Legendary Dungeon | Pikachu, Magnemite, Magneton, Voltorb, Electrode, Electabuzz, Zapdos (Lv.50) |",
        "Update Tier 8 BFS",
    )

    text = replace_exact(
        text,
        "| **Tier 9** | Chương 9 | Route 22 (Cuối), Route 23, Victory Road (1F–3F), Indigo Plateau | Lv. 40–63 | 8 Huy hiệu Kanto + HM04 Strength | Gauntlet Instance (Liên minh) | Machoke, Graveler, Onix, Marowak, Primeape, Golbat, Arbok, Venomoth |",
        "| **Tier 9** | Chương 9 | Route 22 (Cuối), Route 23, Victory Road (1F–3F), Indigo Plateau | Lv. 40–63 | 8 Huy hiệu Kanto + `BFS-06 Strength` | Gauntlet Instance (Liên minh) | Machoke, Graveler, Onix, Marowak, Primeape, Golbat, Arbok, Venomoth |",
        "Update Tier 9 BFS",
    )

    text = replace_exact(
        text,
        "| **Tier 10** | Chương 10 | Quần đảo Sevii (One–Seven Island), Mt. Ember, Icefall Cave, Rocket Warehouse, Cerulean Cave, Faraway Island | Lv. 45–80 | Hall of Fame + National Pokédex (≥60 loài) | Endgame Open + Solo & 4-Player Co-op Raids | Moltres (Lv.50), Ditto, Chansey, Alakazam, Rhydon, Gengar, 21 Tiến hóa Liên thế hệ, Mewtwo (Lv.70 Solo / Lv.80 Raid), Mew (Lv.30/50 Event) |",
        "| **Tier 10** | Chương 10 | Quần đảo Sevii (One–Seven Island), Mt. Ember, Icefall Cave, Rocket Warehouse, Cerulean Cave, Faraway Island | Lv. 50–85 | Hall of Fame (`MQ-24`) + Expansion Pokédex (181 loài) + `Tri-Pass`→`Rainbow Pass` + `Cerulean Cave Permit` (`MQ-29`) | Endgame Open + Solo & World Co-op Raids 12P (`3×4P`, hỗ trợ scale `4P`) | Moltres (Lv.50), Ditto, Chansey, Alakazam, Rhydon, Gengar, 21 Tiến hóa Liên thế hệ, 9 Siêu sao Mở rộng Roster 181, Mewtwo (Lv.70 Solo / Lv.85 Raid `WE-01`), Mew (Lv.30 Classic / Lv.70 Endgame `MQ-32`) |",
        "Update Tier 10 endgame",
    )

    # =========================================================================
    # 3. PHASING & CO-OP RAID SCALE (L91, L94)
    # =========================================================================
    text = replace_exact(
        text,
        "     - **Người canh hang Cerulean Cave** chỉ rời đi khi người chơi hoàn tất Hall of Fame và khôi phục Cỗ máy Mạng lưới Ruby–Sapphire ở Quần đảo Sevii.",
        "     - **Người canh hang Cerulean Cave** chỉ rời đi khi người chơi hoàn tất Hall of Fame (`MQ-24`), khôi phục Cỗ máy Mạng lưới Ruby–Sapphire (`MQ-28`) và chinh phục **Trainer Tower Seven Island (`MQ-29`)** nhận **`Cerulean Cave Permit`**.",
        "Update Cerulean Cave phasing condition",
    )

    text = replace_exact(
        text,
        "   - **Co-op Raid Instance (2–4 Người chơi):** Tòa tháp Silph Co. (chế độ Giải cứu Đồng đội), Rocket Warehouse (Sevii), và Đấu trường Raid Hàng tuần (3 Chim Huyền Thoại & Mewtwo Awakened Lv.80) cho phép tổ đội phối hợp theo lượt đồng bộ (Simultaneous Turn Raid).",
        "   - **Co-op Party & World Raid Instance (4P / 12P = 3×4P Liên Kết):** Tòa tháp Silph Co. (chế độ Giải cứu Đồng đội 4P), Rocket Warehouse Sevii (4P), Tháp Bí Cảnh Roguelike (`WE-12`, 1P–4P), và **4 World Co-op Raid Boss Hàng tuần quy mô 12 Người (3 Tổ Đội 4P Liên Kết, có hỗ trợ scale xuống 4P)**: `WE-01` Mewtwo Giáp & Cuồng Nộ (Lv.85), `WE-02` Tam Đại Huyền Điểu Hợp Kích (Lv.80), `WE-03` Mega Gengar Tháp Ma (Lv.82), `WE-04` Dragonite Bão Tố (Lv.84) phối hợp theo lượt đồng bộ (Simultaneous Turn Raid).",
        "Update Co-op Raid Instance scale",
    )

    # =========================================================================
    # 4. DAY/NIGHT CYCLE & DYNAMIC WEATHER (L106-123)
    # =========================================================================
    text = replace_exact(
        text,
        """| **Bình minh (Morning: 05:00–09:59)** | 25 phút | Ánh nắng vàng nhạt, sương mai nhẹ, nhạc nền trong trẻo | Tăng tỷ lệ xuất hiện Pokémon hệ Bug, Flying, Grass (Caterpie, Pidgey, Oddish, Bellsprout); kích hoạt NPC tập thể dục & thương nhân sớm |
| **Ban ngày (Day: 10:00–17:59)** | 40 phút | Ánh sáng rõ nét, bóng đổ chuẩn, tầm nhìn tối đa | Xuất hiện nhóm ưa nắng (Growlithe, Ponyta, Doduo, Mankey, Abra); đủ điều kiện tiến hóa **Espeon** (`Friendship ≥ 160`, Ban ngày — mở từ Chương 10) và Chansey |
| **Hoàng hôn (Dusk: 18:00–19:59)** | 10 phút | Bầu trời cam tím đặc trưng, đèn đường bắt đầu sáng | Cửa sổ vàng săn Pokémon hiếm chuyển giao (Vulpix, Eevee hoang dã sự kiện, Scyther/Pinsir trong Safari Zone) |
| **Ban đêm (Night: 20:00–04:59)** | 45 phút | Đèn đô thị, đèn Pokémon Center và ánh trăng chiếu sáng bản đồ | Tăng mạnh tỷ lệ xuất hiện hệ Ghost, Poison, Dark, Fairy (Gastly, Haunter, Zubat, Meowth, Poliwag, Clefairy); mở sự kiện **Vũ điệu Clefairy dưới trăng tại Mt. Moon Square**; đủ điều kiện tiến hóa **Umbreon** (`Friendship ≥ 160`, Ban đêm — mở từ Chương 10); tăng tỷ lệ bắt của **Dusk Ball** |""",
        """| **Bình minh (Morning: 06:00–09:59)** | 20 phút | Ánh nắng vàng nhạt, sương mai nhẹ, nhạc nền trong trẻo | Tăng tỷ lệ xuất hiện Pokémon hệ Bug, Flying, Grass (Caterpie, Pidgey, Oddish, Bellsprout); kích hoạt NPC tập thể dục, thương nhân sớm và điều kiện tiến hóa Ban ngày (06:00–17:59) cho **Lucario** (`Riolu`, `Friendship ≥ 160`) |
| **Ban ngày (Day: 10:00–17:59)** | 40 phút | Ánh sáng rõ nét, bóng đổ chuẩn, tầm nhìn tối đa | Xuất hiện nhóm ưa nắng (Growlithe, Ponyta, Doduo, Mankey, Abra); đủ điều kiện tiến hóa **Espeon** (`Friendship ≥ 160`, Ban ngày — mở từ Chương 10) và Chansey |
| **Hoàng hôn (Dusk: 18:00–19:59)** | 10 phút | Bầu trời cam tím đặc trưng, đèn đường bắt đầu sáng | Cửa sổ vàng săn Pokémon hiếm chuyển giao (Vulpix, Eevee hoang dã sự kiện, Scyther/Pinsir trong Safari Zone) |
| **Ban đêm (Night: 20:00–05:59)** | 50 phút | Đèn đô thị, đèn Pokémon Center và ánh trăng chiếu sáng bản đồ | Đồng bộ 100% khung giờ đêm chuẩn `03_types_and_elemental_gear.md` (`20:00–05:59`): tăng mạnh tỷ lệ xuất hiện hệ Ghost, Poison, Dark, Fairy (Gastly, Haunter, Zubat, Meowth, Poliwag, Clefairy, Mimikyu, Absol); mở sự kiện **Vũ điệu Clefairy dưới trăng tại Mt. Moon Square**; đủ điều kiện tiến hóa **Umbreon** (`Friendship ≥ 160`, Ban đêm — mở từ Chương 10); kích hoạt hệ số bắt **×3.0 của Dusk Ball** và tốc độ chạy **+20% của Bộ Dark** |""",
        "Sync Day/Night Cycle with doc 03",
    )

    text = replace_exact(
        text,
        "| **Giông sét (Thunderstorm)** | Power Plant, Route 10, Vermilion Harbor | Áp dụng đầy đủ hiệu ứng **Rain**, đồng thời tăng 20% tỷ lệ rơi mảnh **Thunder Stone** khi đánh bại Pokémon hoang dã hệ Electric | Tương tác như **Rain**; tăng tỷ lệ kích hoạt spawn Electric hiếm | Tăng mạnh Pikachu, Magnemite, Magneton, Voltorb, Electabuzz |",
        "| **Giông sét (Thunderstorm)** | Power Plant, Route 10, Vermilion Harbor | Trạng thái Overworld áp dụng đầy đủ quy tắc chiến đấu chuẩn của **Rain** trong `03_types_and_elemental_gear.md` (Water ×1.5, Fire ×0.5, `Thunder`/`Hurricane` tất trúng), đồng thời tăng 20% tỷ lệ rơi mảnh **Thunder Stone** khi đánh bại Pokémon hoang dã hệ Electric | **Swift Swim**, **Rain Dish**, **Dry Skin**, **Hydration**, **Drizzle**, **Static**, **Lightning Rod** *(chuẩn `abilities_database.json`; tăng tỷ lệ spawn Electric hiếm)* | Tăng mạnh Pikachu, Magnemite, Magneton, Voltorb, Electabuzz |",
        "Fix Thunderstorm Abilities row",
    )

    text = replace_exact(
        text,
        "| **Mưa đá / Tuyết (Hail / Snow)** | Seafoam Islands, Icefall Cave (Four Island), Đỉnh Mt. Silver (Season 2) | Gây sát thương 1/16 HP tối đa mỗi lượt cho mọi hệ trừ **Ice**; chiêu `Blizzard` đạt độ chính xác 100%; cho phép kích hoạt `Aurora Veil` | **Snow Cloak** (×1.25 Né tránh), **Ice Body** (hồi 1/16 HP/lượt), **Overcoat** (miễn sát thương) | Tăng tỷ lệ Seel, Dewgong, Shellder, Jynx, Sneasel (Season 2) |",
        "| **Tuyết rơi / Mưa đá (`Snowscape` / `Hail`)** | Seafoam Islands, Icefall Cave (Four Island), Đỉnh Mt. Silver (Season 2) | **Chuẩn `Snowscape` (mặc định Battle Engine Gen IX khớp `03` & `07`):** Tăng **`1.5×` (+50%) DEF** cho mọi Pokémon hệ **Ice** và **không gây sát thương mỗi lượt**; `Blizzard` đạt độ chính xác 100%; mở điều kiện `Aurora Veil`; `Solar Beam` ×0.5 & `Synthesis`/`Moonlight` hồi 1/4 HP. **Biến thể `Hail` Classic (Dungeon/Raid khắc nghiệt PvE):** Gây `1/16` Max HP cuối mỗi lượt lên mọi hệ trừ **Ice** / **Overcoat** / **Magic Guard** | **Snow Cloak** (+20% né tránh PvE), **Ice Body** (hồi 1/16 HP/lượt), **Overcoat** (miễn sát thương Hail), **Magic Guard** (miễn sát thương gián tiếp) | Tăng tỷ lệ Seel, Dewgong, Shellder, Jynx, Glaceon, Sneasel *(dự kiến Season 2)* |",
        "Sync Snowscape/Hail with doc 03 & 07",
    )

    text = replace_exact(
        text,
        "| **Sương mù dày (Heavy Fog)** | Lavender Town, Route 12 đêm, Berry Forest | Tăng bầu không khí huyền bí ngoài bản đồ; trong trận chiến hoang dã giảm nhẹ tầm nhìn hiệu ứng môi trường và tăng 15% tỷ lệ gặp Pokémon ẩn (Hidden Ability) | **Keen Eye** (chống giảm độ chính xác), **No Guard** (trúng 100%) | Tăng tỷ lệ Gastly, Haunter, Drowzee, Hypno, Venonat, Abra |",
        "| **Sương mù dày (Heavy Fog)** | Lavender Town, Route 12 đêm, Berry Forest, Ruin Valley (Six Island) | **Hiệu ứng chiến đấu chuẩn `03_types_and_elemental_gear.md`:** Nhân **`0.6×` Độ chính xác** cho mọi chiêu thức không có cờ tất trúng (`accuracy != null`) và tăng **`1.15×` (+15%) sát thương chiêu `Ghost` & `Fairy` trong PvE** (**tắt hoàn toàn trong PvP Rank** để chống RNG; xua tan tức thì bằng chiêu **`Defog`**); `Synthesis`/`Moonlight` hồi 1/4 HP; đồng thời tăng 15% tỷ lệ gặp Pokémon mang Hidden Ability ngoài bản đồ | **Keen Eye** (chống giảm độ chính xác), **No Guard** (trúng 100%), **Compound Eyes** (tăng 1.3× độ chính xác) | Tăng tỷ lệ Gastly, Haunter, Drowzee, Hypno, Venonat, Abra, Ralts/Gardevoir, Dreepy/Dragapult |",
        "Sync Heavy Fog with doc 03",
    )

    # =========================================================================
    # 5. SECTION 1.4: WORLD RAIDS, 18 ELEMENTAL OUTFITS, AND NEW SECTION 1.5 (60 TM + 8 BFS)
    # =========================================================================
    text = replace_exact(
        text,
        """   - **Team Rocket Raid Invasions:** Định kỳ mỗi 4 giờ tại Cerulean, Celadon hoặc Saffron, các đội quân Rocket Grunt do 1 trong 4 Chỉ huy (Proton, Petrel, Ariana, Archer) dẫn đầu đổ bộ; người chơi cùng Kênh hợp lực đánh đuổi để nhận Xu Rocket, TM và vật phẩm tiến hóa.
   - **Silph Co. Defense Co-op:** Sau khi hoàn thành Chương 6, người chơi có thể lập đội 4 người tham gia chế độ mô phỏng bảo vệ Tòa tháp Silph Co. trước đợt phản công của Team Rocket.
   - **Endgame Legendary Raids (Chương 10):** 3 Chim Huyền Thoại và Mewtwo đều có 2 phiên bản: **Solo Canon Capture** (1 lần duy nhất mỗi tài khoản để bắt sở hữu theo cốt truyện) và **Weekly Co-op Raid 4 Người** (lặp lại hàng tuần để săn tài nguyên nuôi chỉ số IV/EV, Ability Patch và trang phục độc quyền).""",
        """   - **Team Rocket Raid Invasions (`WE-11`):** Kích hoạt định kỳ (2 lần/ngày lúc `12:30` & `20:00` UTC+7) tại Cerulean, Celadon hoặc Saffron, các đội quân Rocket Grunt do Tứ Trụ (Proton, Petrel, Ariana, Archer) dẫn đầu đổ bộ; người chơi toàn Server hợp lực đánh đuổi để nhận Xu Rocket, nguyên liệu Trang phục Hệ `Dark`/`Poison` và vật phẩm tiến hóa.
   - **Silph Co. Defense Co-op & Tháp Bí Cảnh (`WE-12`):** Sau khi hoàn thành Chương 6, người chơi lập tổ đội 4 người tham gia chế độ mô phỏng bảo vệ Tòa tháp Silph Co.; sau Hall of Fame mở khóa Tháp Bí Cảnh Roguelike Co-op Indigo (`WE-12`, 1P–4P).
   - **Endgame World Co-op Raids 12 Người (`WE-01`–`WE-04`, Chương 10):** 3 Chim Huyền Thoại và Mewtwo đều có 2 phiên bản tách biệt: **Solo Canon Capture** (1 lần duy nhất mỗi tài khoản để bắt sở hữu theo cốt truyện) và **World Co-op Raid 12 Người (3 Tổ Đội 4P Liên Kết, tự động scale 4P)** gồm `WE-01` **Mewtwo Giáp & Cuồng Nộ (Lv.85, HP ×60 / ×22)**, `WE-02` **Tam Đại Huyền Điểu Hợp Kích (Lv.80, HP ×45)**, `WE-03` **Mega Gengar Tháp Ma (Lv.82, HP ×48)** và `WE-04` **Dragonite Bão Tố (Lv.84, HP ×50)** để săn nguyên liệu IV/EV, `Ability Patch` và Bản vẽ 18 Bộ Trang phục Hệ.""",
        "Update 1.4 World Events & 12P Raids",
    )

    # Insert 18 Elemental Outfits + Zero Pay-to-Win right before the 18-type matrix AND add Section 1.5 (60 TM + 8 BFS) right after the 18-type matrix
    outfits_block = """4. **Hệ Thống 18 Bộ Trang Phục Huấn Luyện Viên Theo 18 Hệ (Trainer Elemental Outfits — Đồng bộ 100% `03_types_and_elemental_gear.md` & `02_quests_and_events.md`):**
   - Toàn bộ hành trình 8 Gym, Chuỗi Nhiệm vụ (`MQ`/`SQ`/`RQ`) và World Co-op Raid (`WE-01`–`WE-04`) đều gắn chặt với hệ thống **18 Bộ Trang phục Huấn luyện viên tương ứng 1–1 với 18 Hệ** (`Normal` → `Fairy`). Mỗi bộ gồm **4 vị trí trang bị** (*Mũ/Đầu*, *Áo/Giáp*, *Quần/Giày*, *Phụ kiện/Áo choàng*) với 4 bậc nâng cấp (**Tier I Khởi Nguyên → Tier IV Tuyệt Tác**).
   - **Hiệu ứng Set Bonus thuần PvE:** Mặc **2 món** kích hoạt tăng **`+15%`–`+20%` tỷ lệ bắt (`Bonus_gear = 1.15×–1.20×`)** Pokémon đúng hệ và tiện ích khám phá (EXP PvE, hái Berry, khai khoáng, câu cá, ấp trứng); mặc **4 món** mở khóa **miễn nhiễm môi trường đặc thù**, mở cửa **Bí cảnh Nguyên tố**, tăng **`+25%` xác suất gặp Hidden Ability** và cộng **`+1` lần roll Biến thể Hiếm (Alpha/Shiny)**.
   - **Nguyên tắc Cân bằng Tuyệt đối (Zero Pay-to-Win Firewall):** Toàn bộ chỉ số và Set Bonus của 18 Bộ Trang phục **CHỈ HOẠT ĐỘNG trong PvE / Thế giới mở / Hang động / Co-op Raid** và **TỰ ĐỘNG TẮT 100% CHỈ SỐ trong Đấu Trường PvP Xếp Hạng (`WE-09`) & Chiến Tranh Bang Hội (`WE-10`)** (chỉ giữ nguyên ngoại hình thẩm mỹ).
   - **Ảo hóa Ngoại hình Miễn phí (Transmog / Wardrobe System) & Phụ kiện Pokémon:** Tách biệt hoàn toàn **Tầng Chức Năng** (cho phép phối `2+2` hoặc `4/4`) và **Tầng Ngoại Hình** (tự do mặc ngoại hình Red/Leaf, lễ phục Gym hoặc bất kỳ bộ hệ nào đã mở khóa, nhuộm 3 kênh màu miễn phí tại Pokémon Center). Song song đó, Pokémon được trang bị tối đa 1 trong **36 Bảo vật Chiến đấu (Battle Relics)** chuẩn cân bằng PvP Rank (mua bằng BP miễn phí, trần Công `≤+20%`, Thủ `≤-35%` 1 lần/trận) và 1 trong **18 Trang sức Ngoại hình Pokémon (`COS-*-01`)** thuần `0%` chỉ số.

| # | Hệ | Tên Bộ Trang Phục Chuẩn (`03_types_and_elemental_gear.md`) | Mốc Cốt Truyện & Nhiệm Vụ Mở Khóa Chính (`01` ↔ `02`) |
| :---: | :--- | :--- | :--- |
| 1 | **Normal** | **Bộ Lữ Khách Nguyên Bản** (*Wanderer's Classic Attire*) | Chương 0 Pallet Town (`MQ-01`, `SQ-01`), Snorlax (`SQ-08`), Hall of Fame (`MQ-24`) |
| 2 | **Fire** | **Bộ Tiên Phong Dung Nham** (*Pyroclast Vanguard Suit*) | Gym 7 Blaine Cinnabar (`MQ-18`, `MQ-19`), Mt. Ember & Moltres (`MQ-25`, `SQ-22`) |
| 3 | **Water** | **Bộ Kình Ngư Triều Dâng** (*Tidecaller Diver Regalia*) | Gym 2 Misty Cerulean (`MQ-07`), Câu cá (`SQ-03`, `SQ-06`), Đáy biển Kingdra (`SQ-24`) |
| 4 | **Grass** | **Bộ Hiền Giả Rừng Xanh** (*Verdant Botanist Vestments*) | Gym 4 Erika Celadon (`MQ-12`), S.S. Anne (`MQ-08`), Rừng sâu Viridian (`SQ-19`, `RQ-03`) |
| 5 | **Electric** | **Bộ Kỹ Sư Xung Điện** (*Voltstrike Engineer Rig*) | Gym 3 Lt. Surge Vermilion (`MQ-09`), Viridian (`MQ-03`), Power Plant (`SQ-14`, `SQ-23`) |
| 6 | **Ice** | **Bộ Hộ Vệ Băng Hà** (*Glacier Warden Parka*) | Lapras Silph Co. (`SQ-11`), Seafoam & Articuno (`SQ-21`), Lorelei Indigo/Icefall (`MQ-22`, `MQ-27`) |
| 7 | **Fighting** | **Bộ Võ Sư Cực Đạo** (*Grandmaster Dojo Gi*) | Fighting Dojo Saffron (`SQ-10`), Victory Road & Bruno (`MQ-21`, `MQ-22`), Annihilape (`SQ-20`) |
| 8 | **Poison** | **Bộ Giả Kim Độc Vụ** (*Venom Alchemist Shroud*) | Gym 5 Koga Fuchsia (`MQ-17`), Raid Mega Gengar (`WE-03`), Rocket Siege (`WE-11`) |
| 9 | **Ground** | **Bộ Du Mục Sa Mạc** (*Duneshatter Nomad Armor*) | Gym 8 Giovanni Viridian (`MQ-20`), Cerulean/Safari (`MQ-06`, `SQ-12`), Hang Rồng Cát (`SQ-27`) |
| 10 | **Flying** | **Bộ Không Kỵ Trường Phong** (*Skyward Aviator Harness*) | Oak's Parcel (`MQ-02`), Xe đạp/Cổng Saffron (`SQ-05`, `MQ-14`), Raid Dragonite (`WE-04`) |
| 11 | **Psychic** | **Bộ Tiên Tri Tinh Tú** (*Astral Seer Robes*) | Gym 6 Sabrina Saffron (`MQ-16`), Giải cứu Bill (`SQ-04`), Cerulean Cave & Raid Mewtwo (`MQ-30`, `MQ-31`, `WE-01`) |
| 12 | **Bug** | **Bộ Thợ Săn Giáp Trùng** (*Chitin Tracker Carapace*) | Viridian Forest (`MQ-03`), Giải Săn Côn Trùng & Rừng Nguyên Sinh Kleavor (`RQ-03`, `SQ-19`) |
| 13 | **Rock** | **Bộ Thợ Mỏ Cự Thạch** (*Monolith Excavator Suit*) | Gym 1 Brock Pewter (`MQ-04`), Mt. Moon & Hóa thạch (`MQ-05`, `SQ-02`, `SQ-13`), Tanoby (`MQ-29`) |
| 14 | **Ghost** | **Bộ Linh Mục U Ảnh** (*Phantom Medium Haori*) | Pokémon Tower Lavender (`MQ-10`, `MQ-13`, `SQ-07`), Agatha & Raid Mega Gengar (`WE-03`) |
| 15 | **Dragon** | **Bộ Long Kỵ Hoàng Gia** (*Draconic Sovereign Mantle*) | Thiên Vương 4 Lance (`MQ-23`), Đáy biển Kingdra (`SQ-24`), Hang Rồng Garchomp (`SQ-27`), Raid Dragonite (`WE-04`) |
| 16 | **Dark** | **Bộ Dạ Hành Ám Ảnh** (*Nightstalker Umbra Gear*) | Sào huyệt Game Corner (`MQ-11`), Lost Cave Absol/Mimikyu (`SQ-25`), Nhật Thực (`WE-06`), Rocket Siege (`WE-11`) |
| 17 | **Steel** | **Bộ Thiết Giáp Đúc Lò** (*Aegis Forgemaster Plate*) | Giải cứu Silph Co. (`MQ-15`), Rocket Warehouse (`MQ-28`), Power Plant (`SQ-23`), Hố Thiên Thạch Metagross (`SQ-26`) |
| 18 | **Fairy** | **Bộ Nguyệt Hoa Yêu Tinh** (*Moonblossom Enchanter Attire*) | Đá Mặt Trăng Mt. Moon (`MQ-05`), Berry Forest (`MQ-26`), Daycare Đảo 4 (`SQ-16`, `SQ-17`), Lost Cave (`SQ-25`) |

5. **Bảng Tra Cứu Ma Trận 18 Hệ Chuẩn (`types_18.json` — Hệ Thống Chiến Đấu Cốt Lõi):**"""

    text = replace_exact(
        text,
        "4. **Bảng Tra Cứu Ma Trận 18 Hệ Chuẩn (`types_18.json` — Hệ Thống Chiến Đấu Cốt Lõi):**",
        outfits_block,
        "Insert 18 Elemental Outfits into Section 1.4",
    )

    # Add Section 1.5 right after the 18-type matrix table (before ## PHẦN 2)
    section_1_5 = f"""---

### 1.5. Hệ Thống 60 TM Tái Sử Dụng Vô Hạn (`TM01`–`TM60`) & 8 Kỹ Năng Địa Hình Đồng Hành (`BFS-01` → `BFS-08`)

Để đồng bộ tuyệt đối giữa cốt truyện Kanto–Sevii với thiết kế chiến đấu hiện đại tại `02_quests_and_events.md` và `07_moves_tms_and_abilities.md`, phiên bản MMO thay thế hoàn toàn hai cơ chế giới hạn cũ của hệ máy cầm tay (TM dùng 1 lần và HM chiếm ô chiêu bắt buộc):

#### A. Quy Tắc 60 Đĩa Kỹ Thuật (`TM01` → `TM60` — Tái Sử Dụng Vô Hạn)
- **Tái sử dụng vĩnh viễn (Infinite-Use TMs):** Ngay khi thu thập được bất kỳ đĩa nào từ `TM01` đến `TM60`, đĩa đó được mở khóa vĩnh viễn trong Túi Kỹ Thuật và có thể dạy lại vô hạn lần cho mọi Pokémon tương thích mà không bị vỡ.
- **Cấu trúc phân bổ chuẩn 5 nguồn (khớp 100% `07_moves_tms_and_abilities.md`):**
  1. **8 Gym Kanto (`TM01`–`TM08`):** `TM01 Rock Tomb` (Brock), `TM02 Water Pulse` (Misty), `TM03 Volt Switch` (Lt. Surge), `TM04 Giga Drain` (Erika), `TM05 Sludge Bomb` (Koga), `TM06 Calm Mind` (Sabrina), `TM07 Flamethrower` (Blaine), `TM08 Earthquake` (Giovanni).
  2. **Celadon Dept. Store Tầng 2–3 & Game Corner (`TM09`–`TM26`):** `TM09 Protect` → `TM20 Will O Wisp` bán bằng Pokédollar; `TM21 Thunderbolt`, `TM22 Ice Beam`, `TM23 Shadow Ball`, `TM24 Dark Pulse`, `TM25 Energy Ball`, `TM26 Dazzling Gleam` đổi bằng Xu Game Corner.
  3. **Phần thưởng Nhiệm vụ Chính & Phụ (`TM27`–`TM38`):** Bao gồm `TM27 False Swipe` (Trợ lý Oak Route 2), `TM28 Taunt` (Mt. Moon `MQ-05`), `TM29 Roost` (Route 12), `TM30 Toxic` (Trả Gold Teeth Safari Warden), `TM31 Psychic` (Giải phóng Silph Co.), `TM32 Drain Punch` (Fighting Dojo), `TM33 Hex` (Tháp Ma Lavender), `TM34 Flash Cannon` (Power Plant), `TM35 Freeze Dry` (Seafoam Islands), `TM36 Dragon Pulse` (Thử thách Lance Route 23), `TM37 Play Rough` (Lễ hội Cerulean Cape), `TM38 X Scissor` (Giải Bắt Bọ Viridian).
  4. **Rương Bí mật Địa hình qua Buddy Field Skills (`TM39`–`TM50`):** `TM39 Bullet Seed` (Viridian ẩn), `TM40 Rock Slide` (Rock Tunnel B1), `TM41 Facade` (Route 16 ẩn), `TM42 Iron Head` (Victory Road 2F), `TM43 Scald` (Đền Đá Ngầm Route 19–20), `TM44 Earth Power` (Hang Diglett ngầm), `TM45 Air Slash` (Vách Gió Hú Route 23), `TM46 Poison Jab` (Đầm lầy Tây Safari), `TM47 Leech Life` (Hang Cerulean B1 sau thác), `TM48 Dragon Claw` (Mật thất Đỉnh Thác Victory Road), `TM49 Icy Wind` (Rãnh Đáy Biển Seafoam), `TM50 Heat Wave` (Tầng hầm B1F Pokémon Mansion).
  5. **Co-op Raid 4★–5★ & Battle Tower Endgame (`TM51`–`TM60`):** `TM51 Swords Dance`, `TM52 Nasty Plot`, `TM53 Stealth Rock`, `TM54 U Turn`, `TM55 Close Combat`, `TM56 Body Press`, `TM57 Trick Room`, `TM58 Knock Off`, `TM59 Draco Meteor`, `TM60 Moonblast`.

#### B. Triết Lý Xóa Bỏ "HM Slave": 8 Kỹ Năng Địa Hình Đồng Hành (`BFS-01` → `BFS-08`) & Ngăn Đồng Hành (`Buddy Pod`)
- **Không chiếm 4 ô chiêu chiến đấu:** Toàn bộ 8 kỹ năng khám phá bản đồ (`Cut`, `Flash`, `Rock Smash`, `Fly`, `Surf`, `Strength`, `Waterfall`, `Dive / Dig & Whirlpool` — vốn là hệ thống HM truyền thống trong bản *FireRed/LeafGreen* gốc) được tách thành **Thiết bị & Kỹ năng Địa hình Đồng hành (`BFS-01` → `BFS-08`)**. Các chiêu chiến đấu tương ứng vẫn có mặt đầy đủ trong `moves_database.json` nếu người chơi muốn dạy để chiến đấu, nhưng **không bắt buộc** dạy để vượt địa hình.
- **Kích hoạt ngữ cảnh 1 nút bấm & Ngăn Đồng Hành (`Buddy Pod`):** Chỉ cần mở khóa mốc Huy hiệu/Nhiệm vụ và có ít nhất 1 Pokémon đúng Hệ/hình thái trong đội hình 6 con **HOẶC** trong **Ngăn Đồng Hành (`Buddy Pod` — 2 ô chứa Pokémon hỗ trợ địa hình không tham chiến)**, nhấn phím Tương tác trước chướng ngại vật sẽ lập tức gọi Pokémon ra thi triển hoạt cảnh vượt địa hình. Sau 8 Huy hiệu có thể nâng cấp **Tier 2 Mastery** tại Viện Nghiên cứu Silph Co. để tăng tốc độ lướt/bay, mở tầm quét đồ ẩn và tăng tỷ lệ rơi hóa thạch.

| Mã BFS | Kỹ Năng Địa Hình (EN / VI) | Chiêu Liên Kết Chuẩn (`moves_database.json`) | Mốc Mở Khóa Chuẩn (`02` & `07`) | Công Dụng & Ghi Chú Nguyên Tác |
| :---: | :--- | :--- | :--- | :--- |
| **`BFS-01`** | **Cut** (Cắt Gai / Chặt Cây) | {fmt_move_inline("Cut")} | Tàu **S.S. Anne** (`MQ-08`, cần Cascade Badge Gym 2) | Chặt cây gai mở lối Vermilion Gym, Route 9, Celadon Gym, Viridian ẩn (`TM39`) & cửa thép Dotted Hole (`MQ-28`) *(thay thế hoàn toàn HM Cut truyền thống)*. |
| **`BFS-02`** | **Flash** (Chiếu Sáng Hang Động) | {fmt_move_inline("Flash")} | Trợ lý GS. Oak **Route 2** (`SQ-15`, ≥10 loài Pokédex + Boulder Badge Gym 1) | Thắp sáng toàn bộ Rock Tunnel, Seafoam B2, Power Plant Sub-Core, Lost Cave & Cerulean Cave *(thay thế hoàn toàn HM Flash truyền thống)*. |
| **`BFS-03`** | **Rock Smash** (Đập Đá Ẩn) | {fmt_move_inline("Rock Smash")} | Mở khóa sớm tại **Mt. Moon sau Gym 1 Brock** (`MQ-05`, cần Boulder Badge); nâng cấp phá đá magma tại **Ember Spa One Island** (`MQ-25`/`SQ-22`) | Đập đá nứt mở đường tắt, khai quật Hóa thạch/Đá tiến hóa/Black Augurite, lấy `TM40`/`TM44`/`TM50` *(bản FRLG gốc vốn mở muộn tại Ember Spa)*. |
| **`BFS-04`** | **Fly** (Bay Dịch Chuyển) | {fmt_move_inline("Fly")} | Nhà ẩn **Route 16** Tây Celadon (`MQ-13`, cần Thunder Badge Gym 3) | Dịch chuyển nhanh (Fast Travel) giữa mọi Thành phố, Quần đảo Sevii & Điểm Raid; Tier 2 mở Đỉnh Gió Hú Route 23 (`TM45`) *(thay thế hoàn toàn HM Fly truyền thống)*. |
| **`BFS-05`** | **Surf** (Lướt Sóng) | {fmt_move_inline("Surf")} | **Secret House** Safari Zone (`MQ-17`, cần Soul Badge Gym 5) | Vượt toàn bộ biển sông Kanto–Sevii (Route 19–21, Seafoam, Cinnabar, Power Plant, Cerulean Cave) & Đầm lầy Safari (`TM46`) *(thay thế hoàn toàn HM Surf truyền thống)*. |
| **`BFS-06`** | **Strength** (Đẩy Đá Khổng Lồ) | {fmt_move_inline("Strength")} | Trả `Gold Teeth` cho **Safari Warden** Fuchsia (`SQ-12`, cần Rainbow Badge Gym 4) | Đẩy tảng đá giải đố tại Seafoam Islands (`SQ-21`), Victory Road (`MQ-21`, `TM42`), Pokémon Mansion (`TM50`) & Tanoby Key (`MQ-29`) *(thay thế hoàn toàn HM Strength truyền thống)*. |
| **`BFS-07`** | **Waterfall** (Vượt Thác) | {fmt_move_inline("Waterfall")} | **Icefall Cave Four Island** (`MQ-27`) & mở nhánh Kanto tại Thác Bạc Route 22–23 (sau Earth Badge Gym 8) | Leo ngược thác nước tại Icefall Cave, Mật thất Victory Road (`TM48`), Hang Cerulean B1 (`TM47`), Động Rồng (`SQ-27`) & Đền Sóng Ba Động (`SQ-28`) *(thay thế hoàn toàn HM Waterfall truyền thống)*. |
| **`BFS-08`** | **Dive / Dig (kèm Whirlpool)** (Lặn Sâu / Độn Thổ / Phá Xoáy) | {fmt_move_inline("Dive")} • {fmt_move_inline("Dig")} • {fmt_move_inline("Whirlpool")} | **Nhánh Dig:** Mở sớm sau Gym 3 (tuyến Cerulean / Hang Diglett Route 11). **Nhánh Dive & Whirlpool:** Mở ngay trong **Kanto/Sevii** sau Volcano Badge Gym 7 (Viện Hải Dương Cinnabar) & hoàn thiện tại `MQ-26` (Berry Forest) / `SQ-24` (Tanoby Trench) | **Dig:** Thoát hang tức thì & đào tường đất lấy `TM44`. **Dive & Whirlpool:** Phá xoáy nước, lặn rãnh biển Route 19–20 (`TM43`), Seafoam (`TM49`), Tanoby Trench (`SQ-24`) & Đền Aura (`SQ-28`) ngay tại Season 1 Kanto–Sevii! |

---

## PHẦN 2: HỒ SƠ NHÂN VẬT CỐT LÕI (CORE CHARACTER DOSSIERS)"""

    text = replace_exact(
        text,
        "---\n\n## PHẦN 2: HỒ SƠ NHÂN VẬT CỐT LÕI (CORE CHARACTER DOSSIERS)",
        section_1_5,
        "Insert Section 1.5 (60 TM + 8 BFS)",
    )

    # =========================================================================
    # 6. PART 2: OAK'S AIDES & EXPANSION DEX / MEW (L174-176)
    # =========================================================================
    text = replace_exact(
        text,
        """  - Giao nhiệm vụ Chương 0 (chọn Starter, giao Oak's Parcel) và kích hoạt **National Pokédex** ở Chương 10 khi người chơi thu thập đủ 60 loài.
  - Chuỗi Trợ lý (Oak's Aides) đặt rải rác khắp Kanto trao thưởng theo mốc số loài đã bắt: 10 loài (**HM05 `Flash`** tại Route 2), 20 loài (**Itemfinder** tại Route 11), 30 loài (**Exp. Share** tại Route 15), 40 loài (**Amulet Coin** tại Route 16), 50 loài (**Everstone** tại Route 10).
  - Kích hoạt chuỗi sự kiện Huyền thoại **#151 Mew** khi người chơi hoàn thành mốc Nghiên cứu Pokédex 150 loài Kanto.""",
        """  - Giao nhiệm vụ Chương 0 (`MQ-01`, `MQ-02`: chọn Starter, giao Oak's Parcel, nhận `10× Poké Ball`) và kích hoạt nâng cấp **Expansion Pokédex (181 loài)** (tiền thân National Pokédex Kanto mở rộng) cùng **`Tri-Pass`** ngay sau Hall of Fame (`MQ-24`).
  - Chuỗi Trợ lý (Oak's Aides) và hệ thống **10 Cấp Nhà Nghiên Cứu (`RQ-01` → `RQ-10`)** đặt rải rác khắp Kanto trao thưởng theo mốc loài đã bắt: 10 loài (**`BFS-02 Flash`** tại Route 2 — `SQ-15`), 15 loài (**`TM27 False Swipe`** tại Route 2 & `RQ-01`), 20 loài (**Itemfinder** tại Route 11), 30–35 loài (**Exp. Share** tại Route 15 / `RQ-02`), 40–75 loài (**Amulet Coin** & **Everstone** tại Route 16 / Route 10 / `RQ-04`).
  - Kích hoạt chuỗi sự kiện Huyền thoại **#151 Mew (`MQ-32`)**: cấp Bằng Chứng Nhận Kanto + `Shiny Charm` tại mốc **150/150 Kanto Pokédex (`RQ-08`)** và trao **`Old Sea Map`** khi đạt **180/181 Expansion Pokédex + Thắng trận giao hữu Giáo sư Oak (`RQ-10`)**.""",
        "Update Prof. Oak MMO role (Part 2.1)",
    )

    # =========================================================================
    # 7. PART 3 INTRO: MASTER CROSS-REFERENCE TABLE & STORY VS CHALLENGE MODE
    # =========================================================================
    part3_intro = """## PHẦN 3: CHI TIẾT CỐT TRUYỆN TỪNG CHƯƠNG (CHƯƠNG 0 → CHƯƠNG 10)

> [!IMPORTANT]
> **Quy Ước Đồng Bộ Liên Module (`01_storyline_canon.md` ↔ `02_quests_and_events.md` ↔ `03` ↔ `06` ↔ `07`):**
> 1. **Hai Chế Độ Đội Hình Boss (Canon Story Mode vs. MMO Challenge / Rematch Mode):** Toàn bộ bảng đội hình Thủ lĩnh Gym, Chỉ huy Team Rocket, Giovanni, Tứ Đại Thiên Vương, Nhà Vô Địch Blue và `#097 Hypno` (Berry Forest) trong tài liệu `01` này là **Chế độ Cốt truyện Nguyên tác (`Canon Story Mode` — bám chuẩn 100% cấp độ & bộ chiêu *FireRed/LeafGreen* trên nền dữ liệu JSON)**. Các đội hình nâng cấp chiêu thức Gen IX, tăng cấp độ hoặc biến thể **Alpha** mô tả trong `02_quests_and_events.md` là **Chế độ Thử thách MMO / Tái Đấu (`MMO Challenge & Alpha Scaling Mode`)** (ví dụ: `#097 Hypno` Berry Forest là **Lv.30** khi người chơi nhận lời mời Bill thăm Đảo 1–3 ngay sau Gym 7 ở Canon Story Mode, và là **Alpha Hypno Lv.65** trong tuyến Hậu truyện `MQ-26` sau Hall of Fame ở `02`).
> 2. **Tuyến Phi Tuyến Tính Gym 5 ↔ Gym 6 (Koga & Sabrina):** Sau khi giành Huy hiệu #4 từ Erika (Celadon), Kanto mở rộng tự do hai nhánh có cùng mức cấp Át chủ bài Lv.43:
>    - **Thứ tự đánh số Huy hiệu FRLG trong `01`:** Chương 5 trình bày Fuchsia (`Soul Badge` — Koga, ô Huy hiệu #5 trên Trainer Card FRLG) và Chương 6 trình bày Silph Co. + Saffron (`Marsh Badge` — Sabrina, ô Huy hiệu #6).
>    - **Lộ trình Nhiệm vụ Chính tuyến chuẩn MMO trong `02`:** Đi ngay **Saffron / Silph Co. (`MQ-14` → `MQ-15` → `MQ-16` Sabrina — Marsh Badge)** sau khi cứu Mr. Fuji (`MQ-13`), rồi mới xuôi Đường Xe Đạp tới **Safari Zone & Fuchsia (`MQ-17` Koga — Soul Badge)** để lấy `BFS-05 Surf` đi thẳng Cinnabar. Cả hai lộ trình đều hợp lệ và chia sẻ chung hệ thống nhiệm vụ.

#### Bảng Ánh Xạ Khung Chương (`01` 11 Chương ↔ `02` 9 Chương) & Toàn Bộ Mã Nhiệm Vụ (`MQ-01..32`, `SQ-01..28`, `RQ-01..10`, `WE-01..12`)

| Chương (`01`) | Chương tương ứng (`02`) | Nhiệm vụ Chính (`MQ`) | Nhiệm vụ Phụ (`SQ`) | Nghiên cứu (`RQ`) | Sự kiện Thế giới (`WE`) |
| :---: | :---: | :--- | :--- | :---: | :--- |
| **Chương 0** | Chương 0 | `MQ-01`, `MQ-02` | `SQ-01` | `RQ-01` | — |
| **Chương 1** | Chương 0–1 | `MQ-03`, `MQ-04` | `SQ-16` (Chặng 1) | `RQ-01` | — |
| **Chương 2** | Chương 1–2 | `MQ-05`, `MQ-06`, `MQ-07` | `SQ-02`, `SQ-03`, `SQ-04`, `SQ-16` (Chặng 2) | `RQ-02` | — |
| **Chương 3** | Chương 2 | `MQ-08`, `MQ-09` | `SQ-05`, `SQ-06` (Chặng 1), `SQ-15`, `SQ-16` (Chặng 3), `SQ-17` (Chặng 1) | `RQ-02` | — |
| **Chương 4** | Chương 3 | `MQ-10`, `MQ-11`, `MQ-12` | `SQ-09` | `RQ-03` | `WE-11` (Rocket Siege) |
| **Chương 5** | Chương 3–4 | `MQ-13`, `MQ-17` *(Koga)* | `SQ-06` (Chặng 2–3), `SQ-07`, `SQ-08`, `SQ-12`, `SQ-16` (Chặng 4–5) | `RQ-04` | `WE-03` (Tháp Ma Endgame) |
| **Chương 6** | Chương 4 | `MQ-14`, `MQ-15`, `MQ-16` *(Sabrina)* | `SQ-10`, `SQ-11` | `RQ-04`, `RQ-05` | `WE-11` (Silph Co. Defense) |
| **Chương 7** | Chương 5 | `MQ-18`, `MQ-19` | `SQ-13`, `SQ-21` (Seafoam / Articuno) | `RQ-05` | `WE-08` (Cực Quang) |
| **Chương 8** | Chương 5 | `MQ-20` | `SQ-14` (Power Plant / Zapdos) | `RQ-06` | `WE-05`, `WE-06`, `WE-07` |
| **Chương 9** | Chương 6 | `MQ-21`, `MQ-22`, `MQ-23`, `MQ-24` | — | `RQ-06` | `WE-09` (PvP), `WE-10` (GvG), `WE-12` (Battle Tower) |
| **Chương 10** | Chương 7–8 | `MQ-25` → `MQ-32` | `SQ-17` (Chặng 2), `SQ-18` → `SQ-28` | `RQ-07` → `RQ-10` | `WE-01`, `WE-02`, `WE-03`, `WE-04`, `WE-05`–`WE-12` |

### CHƯƠNG 0: MỞ MÀN — THỊ TRẤN PALLET & BƯU KIỆN CỦA GIÁO SƯ OAK"""

    text = replace_exact(
        text,
        "## PHẦN 3: CHI TIẾT CỐT TRUYỆN TỪNG CHƯƠNG (CHƯƠNG 0 → CHƯƠNG 10)\n\n### CHƯƠNG 0: MỞ MÀN — THỊ TRẤN PALLET & BƯU KIỆN CỦA GIÁO SƯ OAK",
        part3_intro,
        "Add Part 3 Cross-Reference & Mode Convention",
    )

    # =========================================================================
    # 8. CHAPTER 0: Running Shoes from Mom, 10x Poké Ball, MQ/SQ/RQ tags, Normal/Flying outfit
    # =========================================================================
    text = replace_exact(
        text,
        """- **Khu vực:** Pallet Town, Route 1, Viridian City, Route 22 (Tây — Tùy chọn)
- **Cấp độ khuyến nghị:** Lv. 5 → Lv. 9
- **Mục tiêu cốt truyện:** Chọn Pokémon Khởi đầu (Starter), hoàn thành trận ra mắt với kình địch Blue, giao bưu kiện **Oak's Parcel** từ Viridian Poké Mart về cho Giáo sư Oak, nhận **Pokédex**, **5 Poké Ball**, **Town Map** và mở khóa các tính năng MMO cơ bản.

#### Diễn biến Cốt truyện & Chuỗi Nhiệm vụ (Quest Chain)
1. **Khởi hành từ Nhà tại Pallet Town:** Người chơi rời phòng ngủ (có thể lấy sẵn 1 `Potion` trong PC cá nhân), chào mẹ (người nhắc mọi chàng trai/cô gái đều phải lên đường viết nên hành trình của riêng mình) và bước vào bãi cỏ phía Bắc hướng ra Route 1.""",
        """- **Khu vực:** Pallet Town, Route 1, Viridian City, Route 22 (Tây — Tùy chọn)
- **Mã nhiệm vụ đối chiếu (`02_quests_and_events.md`):** `MQ-01`, `MQ-02` | Phụ: `SQ-01` | Nghiên cứu: `RQ-01`
- **Cấp độ khuyến nghị:** Lv. 5 → Lv. 9
- **Mục tiêu cốt truyện:** Nhận **`Running Shoes`** và mảnh mở đầu Bộ **Normal** (*Bộ Lữ Khách Nguyên Bản — Wanderer's Classic Attire*) từ Mẹ tại Pallet Town, chọn Pokémon Khởi đầu (Starter), hoàn thành trận ra mắt với kình địch Blue, giao bưu kiện **Oak's Parcel** từ Viridian Poké Mart về cho Giáo sư Oak, nhận **Pokédex**, **`10× Poké Ball`**, **Town Map** và mở khóa các tính năng MMO cơ bản.

#### Diễn biến Cốt truyện & Chuỗi Nhiệm vụ (Quest Chain)
1. **Khởi hành từ Nhà tại Pallet Town (`MQ-01`):** Người chơi rời phòng ngủ (có thể lấy sẵn 1 `Potion` trong PC cá nhân), xuống tầng 1 chào Mẹ — bà trao tặng ngay đôi **`Running Shoes`** (cho phép chạy nhanh gấp đôi tốc độ đi bộ ngay từ phút đầu tiên, khớp `02 MQ-01`) cùng món trang phục khởi đầu **Mũ Lưỡi Trai Khởi Hành** thuộc **Bộ Normal — *Bộ Lữ Khách Nguyên Bản (Wanderer's Classic Attire)*** (Set Bonus PvE; tắt 100% chỉ số trong PvP Rank) — trước khi bước ra bãi cỏ phía Bắc hướng lên Route 1.""",
        "Update Chapter 0 Running Shoes & Normal Outfit",
    )

    text = replace_exact(
        text,
        "5. **Nhận Pokédex & Khai mở Thế giới MMO:** Trở về Pallet Town trao **Oak's Parcel** (thực chất là mẫu Poké Ball thế hệ mới của Giáo sư). Đúng lúc đó Blue quay về; Giáo sư Oak trao cho cả hai **Pokédex** và **5 Poké Ball** để bắt đầu sứ mệnh ghi chép toàn bộ Pokémon vùng Kanto. Ghé nhà Blue gặp chị gái **Daisy Oak** nhận **Town Map**. Từ khoảnh khắc này, thanh HUD MMO mở khóa đầy đủ: **Chat Kênh, Danh sách Bạn bè, Đấu giao hữu PvP 1v1, Chuyển Kênh và Theo dõi Pokédex Online**.",
        "5. **Nhận Pokédex & Khai mở Thế giới MMO (`MQ-02`):** Trở về Pallet Town trao **Oak's Parcel** (thực chất là mẫu Poké Ball thế hệ mới của Giáo sư). Đúng lúc đó Blue quay về; Giáo sư Oak trao cho cả hai **Pokédex** (mở chuỗi Nghiên cứu `RQ-01`), **`10× Poké Ball`** (khớp `02 MQ-02`) và gói nguyên liệu sơ khởi cho **Bộ Flying — *Bộ Không Kỵ Trường Phong (Skyward Aviator Harness)***. Ghé nhà Blue gặp chị gái **Daisy Oak** nhận **Town Map**. Từ khoảnh khắc này, thanh HUD MMO mở khóa đầy đủ: **Chat Kênh, Danh sách Bạn bè, Đấu giao hữu PvP 1v1, Chuyển Kênh và Theo dõi Pokédex Online**.",
        "Update Chapter 0 10x Poké Ball & Flying Outfit",
    )

    # =========================================================================
    # 9. CHAPTER 1: Brock Rock x0.5, TM01 Rock Tomb, BFS-02 Flash & BFS-03 Rock Smash, Rock Outfit
    # =========================================================================
    text = replace_exact(
        text,
        """- **Khu vực:** Route 2 (Nam), Viridian Forest, Route 2 (Bắc), Pewter City
- **Cấp độ khuyến nghị:** Lv. 9 → Lv. 14
- **Mục tiêu cốt truyện:** Vượt mê cung rừng rậm Viridian Forest, khám phá Bảo tàng Khoa học Pewter, đánh bại **Gym 1: Brock** để giành **Boulder Badge** và nhận **Running Shoes**.""",
        """- **Khu vực:** Route 2 (Nam), Viridian Forest, Route 2 (Bắc), Pewter City
- **Mã nhiệm vụ đối chiếu (`02_quests_and_events.md`):** `MQ-03`, `MQ-04` | Phụ: `SQ-16` (Chặng 1) | Nghiên cứu: `RQ-01`
- **Cấp độ khuyến nghị:** Lv. 9 → Lv. 14
- **Mục tiêu cốt truyện:** Vượt mê cung rừng rậm Viridian Forest (nhặt nguyên liệu Bộ **Bug** — *Chitin Tracker Carapace* & Bộ **Electric**), khám phá Bảo tàng Khoa học Pewter, đánh bại **Gym 1: Brock** để giành **Boulder Badge**, **`TM01 Rock Tomb`**, Bản vẽ Bộ **Rock** (*Monolith Excavator Suit*) và nhận hướng dẫn tuyến Mt. Moon mở **`BFS-03 Rock Smash`**.""",
        "Update Chapter 1 header",
    )

    text = replace_exact(
        text,
        "4. **Rời Pewter City & Nhận Running Shoes:** Sau khi giành **Boulder Badge**, vừa bước ra lối Đông tiến sang Route 3, Trợ lý của Giáo sư Oak đuổi theo trao **Running Shoes** (cho phép chạy nhanh gấp đôi tốc độ đi bộ ngoài bản đồ MMO!).",
        "4. **Rời Pewter City & Định Hướng Tuyến Núi Mặt Trăng (`MQ-04` → `MQ-05`):** Sau khi giành **Boulder Badge** (với **`Running Shoes`** đã nhận sớm từ Mẹ ở Pallet Town tại Chương 0), vừa bước ra lối Đông tiến sang Route 3, Trợ lý Giáo sư Oak chúc mừng chiến thắng, tặng `5× Super Potion` và cấp phép kích hoạt **`BFS-02 Flash`** lẫn **`BFS-03 Rock Smash`** (sắp mở khóa tại Mt. Moon) *(ghi chú nguyên tác: phiên bản FRLG gốc vốn trao Running Shoes tại mốc này)*.",
        "Update Chapter 1 step 4 Running Shoes note",
    )

    text = replace_exact(
        text,
        "nhưng **miễn nhiễm hoàn toàn Electric (×0)** và kháng **Fire (×0.5), Normal (×0.5), Flying (×0.5), Poison (×0.25)**.",
        "nhưng **miễn nhiễm hoàn toàn Electric (×0)** và kháng **Normal (×0.5), Fire (×0.5), Flying (×0.5), Rock (×0.5), Poison (×0.25)**.",
        "Fix Brock Rock/Ground missing Rock x0.5 resistance",
    )

    text = replace_exact(
        text,
        """- **Phần thưởng chiến thắng:** **Boulder Badge (Huy hiệu Đá)** — cho phép dùng **HM05 `Flash`** ngoài bản đồ, tăng 10% ATK cho đội hình trong PvE, nâng ngưỡng phục tùng Pokémon trao đổi lên Lv.20 + **TM39 `Rock Tomb`** + 1.400 Pokédollar.


#### Bảng TM/HM Thưởng Chương 1 (Chuẩn `moves_database.json`)
| Mã | Chiêu thức | Hệ | Phân loại | Power | Accuracy | PP | Mô tả & Cách nhận |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: | :--- |
| **TM39** | **Rock Tomb** | Rock (Đá) | Physical (Vật lý) | 60 | 95% | 15 | Phần thưởng đánh bại Gym 1 Brock — gây sát thương Rock vật lý và chắc chắn giảm 1 bậc SPD của mục tiêu. |""",
        f"""- **Phần thưởng chiến thắng:** **Boulder Badge (Huy hiệu Đá)** — mở điều kiện dùng **`BFS-02 Flash`** & **`BFS-03 Rock Smash`** ngoài bản đồ, tăng 10% ATK cho đội hình trong PvE, nâng ngưỡng phục tùng Pokémon trao đổi lên Lv.20 + **`TM01 Rock Tomb`** *(tái sử dụng vô hạn)* + Mảnh khởi đầu & Bản vẽ Tier I **Bộ Rock — *Bộ Thợ Mỏ Cự Thạch (Monolith Excavator Suit)*** *(PvE/Khai khoáng, tắt 100% chỉ số trong PvP Rank)* + 1.400 Pokédollar.


#### Bảng TM & Kỹ Năng Địa Hình Thưởng Chương 1 (Chuẩn `07` & `moves_database.json`)
| Mã | Chiêu thức | Hệ | Phân loại | Power | Accuracy | PP | Mô tả & Cách nhận |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: | :--- |
{fmt_move_row("TM01", "Rock Tomb", "Phần thưởng đánh bại Gym 1 Brock (`MQ-04`) — gây sát thương Rock vật lý và chắc chắn giảm 1 bậc SPD của mục tiêu (tái sử dụng vô hạn).")}
{fmt_move_row("TM27", "False Swipe", "Phần thưởng Trợ lý GS. Oak tại Trạm Route 2 khi đăng ký ≥15 loài Pokédex (`RQ-01`) — chiêu săn bắt luôn để lại tối thiểu 1 HP.")}
{fmt_move_row("TM39", "Bullet Seed", "Rương bí mật khu rừng ẩn phía Đông Viridian Forest (quay lại mở khi có `BFS-01 Cut`) — đòn liên hoàn 2–5 phát phá Substitute/Focus Sash.")}""",
        "Update Chapter 1 Brock rewards and TM01 table",
    )

    # =========================================================================
    # 10. CHAPTER 2: Mt. Moon BFS-03 Rock Smash & TM28 Taunt, Night 20:00-05:59, Misty TM02 Water Pulse & Water Outfit
    # =========================================================================
    text = replace_exact(
        text,
        """- **Khu vực:** Route 3, Mt. Moon (1F–B2F), Route 4, Cerulean City, Route 24 (Nugget Bridge), Route 25 (Bill's Cottage)
- **Cấp độ khuyến nghị:** Lv. 14 → Lv. 21
- **Mục tiêu cốt truyện:** Chạm trán Team Rocket lần đầu tại Mt. Moon, chọn 1 trong 2 Hóa thạch cổ đại (`Helix Fossil` / `Dome Fossil`), vượt thử thách Cầu Nugget, giải cứu Bill nhận **S.S. Ticket** và đánh bại **Gym 2: Misty** giành **Cascade Badge**.""",
        """- **Khu vực:** Route 3, Mt. Moon (1F–B2F), Route 4, Cerulean City, Route 24 (Nugget Bridge), Route 25 (Bill's Cottage)
- **Mã nhiệm vụ đối chiếu (`02_quests_and_events.md`):** `MQ-05`, `MQ-06`, `MQ-07` | Phụ: `SQ-02`, `SQ-03`, `SQ-04`, `SQ-16` (Chặng 2) | Nghiên cứu: `RQ-02`
- **Cấp độ khuyến nghị:** Lv. 14 → Lv. 21
- **Mục tiêu cốt truyện:** Chạm trán Team Rocket lần đầu tại Mt. Moon mở khóa sớm **`BFS-03 Rock Smash`** & **`TM28 Taunt`**, chọn 1 trong 2 Hóa thạch cổ đại (`Helix Fossil` / `Dome Fossil`), vượt thử thách Cầu Nugget, giải cứu Bill nhận **S.S. Ticket** và đánh bại **Gym 2: Misty** giành **Cascade Badge**, **`TM02 Water Pulse`** cùng Bản vẽ Bộ **Water** (*Tidecaller Diver Regalia*).""",
        "Update Chapter 2 header",
    )

    text = replace_exact(
        text,
        "2. **Đụng độ Team Rocket lần đầu tại Mt. Moon:** Bên trong hang động 3 tầng giàu Đá Mặt Trăng (`Moon Stone`), băng tội phạm **Team Rocket** dưới sự chỉ huy của đội trưởng hung hăng **Proton** đang khai thác trái phép hóa thạch cổ và đuổi bắt loài **`#035 Clefairy`** (hệ `Fairy`). Người chơi phá vỡ đội hình Rocket Grunt, đánh bại Mini-Boss **Proton** ở tầng B2F.",
        "2. **Đụng độ Team Rocket lần đầu tại Mt. Moon & Mở khóa `BFS-03 Rock Smash` (`MQ-05`):** Bên trong hang động 3 tầng giàu Đá Mặt Trăng (`Moon Stone`), băng tội phạm **Team Rocket** dưới sự chỉ huy của đội trưởng hung hăng **Proton** đang khai thác trái phép hóa thạch cổ và đuổi bắt loài **`#035 Clefairy`** (hệ `Fairy`). Sau khi giúp Nhóm Thợ Mỏ khai thông sạt lở cửa Đông và đánh bại Mini-Boss **Proton** ở tầng B2F, người chơi mở khóa sớm kỹ năng địa hình **`BFS-03 Rock Smash` (Đập Đá Ẩn)** (yêu cầu Boulder Badge — đồng bộ 100% `02` & `07`), nhận đĩa **`TM28 Taunt`** cùng nguyên liệu chế tạo **Bộ Fairy — *Bộ Nguyệt Hoa Yêu Tinh (Moonblossom Enchanter Attire)*** & **Bộ Rock**.",
        "Update Chapter 2 Mt. Moon BFS-03 & TM28 Taunt & Fairy outfit",
    )

    text = replace_exact(
        text,
        "*(Sự kiện Ban đêm MMO: Mỗi 20:00–04:59 giờ game tại Mt. Moon Square diễn ra Vũ điệu ánh trăng của đàn Clefairy để lại mảnh `Moon Stone`!)*",
        "*(Sự kiện Ban đêm MMO: Mỗi **20:00–05:59** giờ game tại Mt. Moon Square diễn ra Vũ điệu ánh trăng của đàn Clefairy để lại mảnh `Moon Stone` và nguyên liệu Bộ **Fairy** — *Moonblossom Enchanter Attire*!)*",
        "Update Mt. Moon Square Night hours to 20:00-05:59",
    )

    text = replace_exact(
        text,
        "- **Phần thưởng chiến thắng:** 900 Pokédollar + Giải cứu khu vực khai quật Hóa thạch khỏi tay Team Rocket.",
        "- **Phần thưởng chiến thắng:** 900 Pokédollar + Mở khóa **`BFS-03 Rock Smash`** + **`TM28 Taunt`** + Nguyên liệu Bộ **Fairy** (*Moonblossom Enchanter Attire*) & Giải cứu khu vực khai quật Hóa thạch khỏi tay Team Rocket.",
        "Update Proton Mt. Moon rewards",
    )

    text = replace_exact(
        text,
        """- **Phần thưởng chiến thắng:** **Cascade Badge (Huy hiệu Thác Nước)** — cho phép dùng **HM01 `Cut`** ngoài bản đồ, nâng ngưỡng phục tùng Pokémon trao đổi lên Lv.30 + **TM03 `Water Pulse`** + 2.100 Pokédollar.


#### Bảng TM/HM Thưởng Chương 2 (Chuẩn `moves_database.json`)
| Mã | Chiêu thức | Hệ | Phân loại | Power | Accuracy | PP | Mô tả & Cách nhận |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: | :--- |
| **TM03** | **Water Pulse** | Water (Nước) | Special (Đặc biệt) | 60 | 100% | 20 | Phần thưởng đánh bại Gym 2 Misty — sát thương Water Special, 20% gây Hỗn loạn (Confusion). |
| **TM28** | **Dig** | Ground (Đất) | Physical (Vật lý) | 80 | 100% | 10 | Thu hồi từ tên trộm Team Rocket sau ngôi nhà bị đột nhập ở Cerulean City — đánh 2 lượt độn thổ (rất mạnh ở Gym 3 Lt. Surge!) và cho phép thoát nhanh khỏi hang động. |""",
        f"""- **Phần thưởng chiến thắng:** **Cascade Badge (Huy hiệu Thác Nước)** — mở điều kiện dùng **`BFS-01 Cut`** ngoài bản đồ, nâng ngưỡng phục tùng Pokémon trao đổi lên Lv.30 + **`TM02 Water Pulse`** *(tái sử dụng vô hạn)* + Mảnh khởi đầu & Bản vẽ Tier I **Bộ Water — *Bộ Kình Ngư Triều Dâng (Tidecaller Diver Regalia)*** *(PvE/Lướt sóng & Câu cá, tắt 100% chỉ số trong PvP Rank)* + 2.100 Pokédollar.


#### Bảng TM & Kỹ Năng Địa Hình Thưởng Chương 2 (Chuẩn `07` & `moves_database.json`)
| Mã | Chiêu thức | Hệ | Phân loại | Power | Accuracy | PP | Mô tả & Cách nhận |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: | :--- |
{fmt_move_row("BFS-03", "Rock Smash", "Kỹ năng Địa hình Đồng hành mở khóa sớm tại **Mt. Moon** sau Gym 1 (`MQ-05`, cần Boulder Badge) — đập đá nứt, khai quật Hóa thạch/Đá tiến hóa không chiếm ô chiêu; nâng cấp phá đá magma tại Ember Spa Đảo 1.")}
{fmt_move_row("TM28", "Taunt", "Phần thưởng phá âm mưu Team Rocket tại **Mt. Moon** (`MQ-05`, đồng bộ `07`) — phong ấn hoàn toàn chiêu trạng thái của kẻ địch trong 3 lượt.")}
{fmt_move_row("TM02", "Water Pulse", "Phần thưởng đánh bại Gym 2 Misty (`MQ-07`) — sát thương Water Special ổn định, 20% gây Hỗn loạn (Confusion).")}
{fmt_move_row("TM37", "Play Rough", "Phần thưởng Nhiệm vụ Phụ Lễ hội Hoa Tiên tại **Cerulean Cape (Route 25)** — đòn Fairy Physical mạnh nhất game (mở khi quay lại giai đoạn giữa–cuối game).")}
{fmt_move_row("BFS-08 (Dig)", "Dig", "Thu hồi Đĩa chiến đấu `Dig` từ tên trộm Team Rocket sau ngôi nhà bị đột nhập ở Cerulean City (`MQ-06`, mở tiền đề nhánh thoát hang **Dig** của **`BFS-08 Dive / Dig`** — không dùng mã `TM28` để tránh xung đột với `TM28 Taunt`).")}""",
        "Update Chapter 2 Misty rewards & TM02/TM28/BFS-03 table",
    )

    # =========================================================================
    # 11. CHAPTER 3: S.S. Anne BFS-01 Cut & TM17 Brick Break, Lt. Surge TM03 Volt Switch & Electric Outfit
    # =========================================================================
    text = replace_exact(
        text,
        """- **Khu vực:** Route 5, Underground Path (Bắc–Nam), Route 6, Vermilion City, Tàu du lịch S.S. Anne, Route 11 (ngoại vi)
- **Cấp độ khuyến nghị:** Lv. 20 → Lv. 25
- **Mục tiêu cốt truyện:** Truy đuổi tên trộm Team Rocket lấy **TM28 `Dig`**, đi đường hầm ngầm xuống thành phố cảng Vermilion City, nhận **Bike Voucher** & **Old Rod**, lên du thuyền **S.S. Anne** đánh bại Blue lấy **HM01 `Cut`**, giải đố công tắc và chinh phục **Gym 3: Lt. Surge**.""",
        """- **Khu vực:** Route 5, Underground Path (Bắc–Nam), Route 6, Vermilion City, Tàu du lịch S.S. Anne, Route 11 (ngoại vi)
- **Mã nhiệm vụ đối chiếu (`02_quests_and_events.md`):** `MQ-08`, `MQ-09` | Phụ: `SQ-05`, `SQ-06` (Chặng 1), `SQ-15`, `SQ-16` (Chặng 3), `SQ-17` (Chặng 1) | Nghiên cứu: `RQ-02`
- **Cấp độ khuyến nghị:** Lv. 20 → Lv. 25
- **Mục tiêu cốt truyện:** Truy đuổi tên trộm Team Rocket thu hồi Đĩa chiến đấu **`Dig`** (mở tiền đề nhánh thoát hang của **`BFS-08 Dive / Dig`**), đi đường hầm ngầm xuống thành phố cảng Vermilion City, nhận **Bike Voucher** & **Old Rod**, lên du thuyền **S.S. Anne** đánh bại Blue mở khóa **`BFS-01 Cut`**, giải đố công tắc và chinh phục **Gym 3: Lt. Surge** nhận **`TM03 Volt Switch`** & Bản vẽ Bộ **Electric** (*Voltstrike Engineer Rig*).""",
        "Update Chapter 3 header",
    )

    text = replace_exact(
        text,
        "1. **Rời Cerulean City & Đường Hầm Ngầm (Route 5–6):** Sau khi hạ tên Rocket Grunt đứng sau ngôi nhà bị đập phá ở Cerulean City (thu hồi **TM28 `Dig`**),",
        "1. **Rời Cerulean City & Đường Hầm Ngầm (Route 5–6 — `MQ-06`):** Sau khi hạ tên Rocket Grunt đứng sau ngôi nhà bị đập phá ở Cerulean City (thu hồi Đĩa chiến đấu **`Dig`** — tiền đề nhánh đào hang của **`BFS-08 Dive / Dig`** và nguyên liệu Bộ **Ground**),",
        "Update Chapter 3 step 1 Dig reference",
    )

    text = replace_exact(
        text,
        "thu thập nhiều vật phẩm quý (`TM31 Brick Break`, `Rare Candy`, `Super Potion`, `Ether`)",
        "thu thập nhiều vật phẩm quý (**`TM17 Brick Break`** — *cũng bán tại Celadon Dept. Store Tầng 2*, `Rare Candy`, `Super Potion`, `Ether`)",
        "Update Chapter 3 S.S. Anne TM31 -> TM17 Brick Break",
    )

    text = replace_exact(
        text,
        "xoa lưng giúp Thuyền trưởng hết cơn say sóng dữ dội để được trao bí kíp **`HM01 Cut`**.",
        "xoa lưng giúp Thuyền trưởng hết cơn say sóng dữ dội để được trao thiết bị mở khóa kỹ năng địa hình **`BFS-01 Cut` (Cắt Gai)** *(không chiếm ô chiêu, kèm đĩa chiến đấu `Cut`)*.",
        "Update Chapter 3 S.S. Anne HM01 -> BFS-01 Cut",
    )

    text = replace_exact(
        text,
        "bằng đòn vật lý mạnh như `Bite`/`Quick Attack`/`Dig` (từ TM28 vừa nhặt ở Cerulean!),",
        "bằng đòn vật lý mạnh như `Bite`/`Quick Attack`/`Dig` (từ Đĩa chiến đấu `Dig` vừa thu hồi ở Cerulean!),",
        "Update Trận 3.1A Dig note",
    )

    # Replace 3 occurrences of HM01 Cut in Blue S.S. Anne rewards (3.1A, 3.1B, 3.1C)
    old_ss_reward = "- **Phần thưởng chiến thắng:** 720 Pokédollar + Mở cửa vào Khoang Thuyền trưởng nhận **HM01 `Cut`**."
    new_ss_reward = "- **Phần thưởng chiến thắng:** 720 Pokédollar + Mở cửa vào Khoang Thuyền trưởng mở khóa **`BFS-01 Cut`**."
    assert text.count(old_ss_reward) == 3, f"Expected 3 S.S. Anne reward lines, found {text.count(old_ss_reward)}"
    text = text.replace(old_ss_reward, new_ss_reward)

    text = replace_exact(
        text,
        "Ngoài ra có thể dạy **TM28 `Dig`** cho `Geodude`, `Sandshrew` hoặc `Charmander`/`Bulbasaur`.",
        "Ngoài ra có thể dạy Đĩa chiến đấu **`Dig`** (thu hồi từ tên trộm Cerulean và mở nhánh thoát hang **`BFS-08 Dive / Dig`** tại Hang Diglett Route 11) cho `Geodude`, `Sandshrew` hoặc `Charmander`/`Bulbasaur`.",
        "Update Lt. Surge strategy Dig reference",
    )

    text = replace_exact(
        text,
        """- **Phần thưởng chiến thắng:** **Thunder Badge (Huy hiệu Sấm Sét)** — cho phép dùng **HM02 `Fly`** ngoài bản đồ, tăng 10% SPD cho đội hình trong PvE + **TM34 `Shock Wave`** + 2.400 Pokédollar.


#### Bảng TM/HM Thưởng Chương 3 (Chuẩn `moves_database.json`)
| Mã | Chiêu thức | Hệ | Phân loại | Power | Accuracy | PP | Mô tả & Cách nhận |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: | :--- |
| **HM01** | **Cut** | Normal (Thường) | Physical (Vật lý) | 50 | 95% | 30 | Nhận từ Thuyền trưởng tàu S.S. Anne — chặt cây gai cản đường ngoài bản đồ (mở cửa vào Vermilion Gym, Route 9 và cánh phụ Pewter Museum). |
| **TM34** | **Shock Wave** | Electric (Điện) | Special (Đặc biệt) | 60 | Luôn trúng | 20 | Phần thưởng đánh bại Gym 3 Lt. Surge — chiêu Electric Special không bao giờ đánh trượt (bỏ qua né tránh). |""",
        f"""- **Phần thưởng chiến thắng:** **Thunder Badge (Huy hiệu Sấm Sét)** — mở điều kiện dùng **`BFS-04 Fly`** ngoài bản đồ, tăng 10% SPD cho đội hình trong PvE + **`TM03 Volt Switch`** *(tái sử dụng vô hạn — chuẩn hóa `07`, thay cho phần thưởng `Shock Wave` của bản FRLG gốc)* + Mảnh khởi đầu & Bản vẽ Tier I **Bộ Electric — *Bộ Kỹ Sư Xung Điện (Voltstrike Engineer Rig)*** *(PvE/Tốc độ chạy & Radar, tắt 100% chỉ số trong PvP Rank)* + 2.400 Pokédollar.


#### Bảng TM & Kỹ Năng Địa Hình Thưởng Chương 3 (Chuẩn `07` & `moves_database.json`)
| Mã | Chiêu thức | Hệ | Phân loại | Power | Accuracy | PP | Mô tả & Cách nhận |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: | :--- |
{fmt_move_row("BFS-01", "Cut", "Kỹ năng Địa hình Đồng hành mở khóa từ Thuyền trưởng tàu S.S. Anne (`MQ-08`, cần Cascade Badge) — chặt cây gai cản đường mở Vermilion Gym, Route 9 và cánh phụ Pewter Museum không chiếm ô chiêu.")}
{fmt_move_row("TM03", "Volt Switch", "Phần thưởng đánh bại Gym 3 Lt. Surge (`MQ-09`, đồng bộ 100% `07`) — chiêu Pivot hệ Electric vừa gây sát thương Special vừa xoay vòng đổi đồng đội chiến thuật.")}
{fmt_move_row("TM17", "Brick Break", "Nhặt sớm trong khoang tàu S.S. Anne (hoặc mua tại Celadon Dept. Store Tầng 2) — đòn Fighting vật lý đập vỡ mọi lá chắn Reflect / Light Screen / Aurora Veil.")}""",
        "Update Chapter 3 Lt. Surge rewards & TM03/BFS-01 table",
    )

    # =========================================================================
    # 12. CHAPTER 4: BFS-02 Flash, BFS-04 Fly, Celadon TM09-TM26, Game Corner Dark Outfit, Erika TM04 Giga Drain & Grass Outfit
    # =========================================================================
    text = replace_exact(
        text,
        """- **Khu vực:** Diglett's Cave, Route 2 (Đông), Route 9, Route 10, Rock Tunnel, Lavender Town (Nhá hàng), Route 8, Đường hầm Đông–Tây, Celadon City, Rocket Game Corner Hideout (B1F–B4F), Route 16 (nhà HM02 Fly)
- **Cấp độ khuyến nghị:** Lv. 24 → Lv. 30
- **Mục tiêu cốt truyện:** Lấy **HM05 `Flash`** và hóa thạch **`Old Amber`**, băng qua hang tối **Rock Tunnel**, tiếp nhận bí ẩn Tháp Ma tại **Lavender Town**, khám phá đại đô thị **Celadon City**, phá hủy **Sào huyệt Team Rocket dưới Game Corner** đánh bại **Giovanni lần 1** đoạt **`Silph Scope`**, và chinh phục **Gym 4: Erika**.""",
        """- **Khu vực:** Diglett's Cave, Route 2 (Đông), Route 9, Route 10, Rock Tunnel, Lavender Town (Nhá hàng), Route 8, Đường hầm Đông–Tây, Celadon City, Rocket Game Corner Hideout (B1F–B4F), Route 16 (nhà `BFS-04 Fly`)
- **Mã nhiệm vụ đối chiếu (`02_quests_and_events.md`):** `MQ-10`, `MQ-11`, `MQ-12` | Phụ: `SQ-09`, `SQ-15` | Nghiên cứu: `RQ-03` | Sự kiện: `WE-11`
- **Cấp độ khuyến nghị:** Lv. 24 → Lv. 30
- **Mục tiêu cốt truyện:** Mở khóa **`BFS-02 Flash`** và lấy hóa thạch **`Old Amber`**, băng qua hang tối **Rock Tunnel**, tiếp nhận bí ẩn Tháp Ma tại **Lavender Town**, khám phá đại đô thị **Celadon City** (kho **`TM09`–`TM26`**), phá hủy **Sào huyệt Team Rocket dưới Game Corner** đánh bại **Giovanni lần 1** đoạt **`Silph Scope`**, mở **`BFS-04 Fly`** và chinh phục **Gym 4: Erika** giành **`TM04 Giga Drain`** & Bộ **Grass** (*Verdant Botanist Vestments*).""",
        "Update Chapter 4 header",
    )

    text = replace_exact(
        text,
        "1. **Đường tắt Diglett's Cave & Chuẩn bị `Flash` + `Old Amber`:** Từ Route 11, đi xuyên qua **Diglett's Cave** trở về phần phía Đông của Route 2. Ghé trạm nghiên cứu gặp Trợ lý Giáo sư Oak (điều kiện ≥10 loài Pokédex) nhận **HM05 `Flash`**, đồng thời đi ngược lên cánh sau Bảo tàng Pewter dùng `Cut` lấy mảnh **`Old Amber`** (hóa thạch của `#142 Aerodactyl`).",
        "1. **Đường tắt Diglett's Cave & Mở khóa `BFS-02 Flash` + `Old Amber` (`SQ-15`):** Từ Route 11, đi xuyên qua **Diglett's Cave** (kích hoạt hoàn thiện nhánh thoát hang **Dig** của **`BFS-08 Dive / Dig`** — dùng `BFS-03 Rock Smash` + `Dig` đào tường ngầm lấy **`TM44 Earth Power`**) trở về phía Đông Route 2. Ghé trạm nghiên cứu gặp Trợ lý Giáo sư Oak (≥10 loài Pokédex) mở khóa **`BFS-02 Flash` (Chiếu Sáng Hang Động)**, đồng thời đi lên cánh sau Bảo tàng Pewter dùng `BFS-01 Cut` lấy mảnh **`Old Amber`** (hóa thạch `#142 Aerodactyl`).",
        "Update Chapter 4 step 1 BFS-02 Flash & Diglett Cave",
    )

    text = replace_exact(
        text,
        """   - **Celadon Department Store (5 Tầng):** Mua Đá tiến hóa (`Fire/Water/Thunder/Leaf Stone`), TM quan trọng (`TM13 Ice Beam`, `TM24 Thunderbolt`, `TM35 Flamethrower` tại quầy đổi xu Game Corner), và đồ uống giải khát.
   - **Celadon Mansion:** Nói chuyện với bà lão tầng 1 nhận ấm trà **`Tea`** (chìa khóa mở toàn bộ 4 cổng Saffron City ở Chương 6); đi cửa sau leo lên tầng thượng nhận miễn phí **`#133 Eevee` (Lv.25)**!
   - **Route 16 (Phía Tây Celadon):** Chặt cây gai phía Bắc Snorlax để vào căn nhà ẩn nhận **HM02 `Fly`** (kỹ năng bay tức thời giữa mọi thành phố).""",
        """   - **Celadon Department Store (5 Tầng) & Quầy Đổi Xu Game Corner (Kho `TM09`–`TM26` Tái Sử Dụng Vô Hạn — Chuẩn `07`):**
     - *Tầng 2–3 Dept. Store:* Bán trọn 12 đĩa chiến thuật & thời tiết gồm **`TM09 Protect`**, **`TM10 Substitute`**, **`TM11 Light Screen`**, **`TM12 Reflect`**, **`TM13 Sunny Day`**, **`TM14 Rain Dance`**, **`TM15 Sandstorm`**, **`TM16 Snowscape`**, **`TM17 Brick Break`**, **`TM18 Aerial Ace`**, **`TM19 Thunder Wave`**, **`TM20 Will O Wisp`**.
     - *Tầng 4–5 Dept. Store:* Bán Đá tiến hóa (`Fire/Water/Thunder/Leaf Stone`), vật phẩm tiến hóa đơn **`Link Cable / Linking Cord`** (mở ở Hậu truyện) và đồ uống giải khát.
     - *Quầy Đổi Xu Celadon Game Corner:* Đổi trọn 6 đĩa tấn công đặc biệt chủ lực gồm **`TM21 Thunderbolt`**, **`TM22 Ice Beam`**, **`TM23 Shadow Ball`**, **`TM24 Dark Pulse`**, **`TM25 Energy Ball`**, **`TM26 Dazzling Gleam`**!
   - **Celadon Mansion (`SQ-09`):** Nói chuyện với bà lão tầng 1 nhận ấm trà **`Tea`** (chìa khóa mở toàn bộ 4 cổng Saffron City ở Chương 6); đi cửa sau leo lên tầng thượng nhận miễn phí **`#133 Eevee` (Lv.25)**!
   - **Route 16 (Phía Tây Celadon — `MQ-13`):** Dùng `BFS-01 Cut` chặt bụi cây gai phía Bắc Snorlax để vào căn nhà ẩn mở khóa kỹ năng địa hình **`BFS-04 Fly` (Bay Dịch Chuyển)** và mở rương ẩn lấy **`TM41 Facade`**.""",
        "Update Chapter 4 Celadon TM09-TM26 & BFS-04 Fly",
    )

    text = replace_exact(
        text,
        "- **Phần thưởng chiến thắng:** 2.900 Pokédollar + Thu hồi bảo vật **`Silph Scope`** (Kính quang phổ nhìn thấu hồn ma tại Pokémon Tower) + Giovanni rút quân về trụ sở bí mật.",
        "- **Phần thưởng chiến thắng:** 2.900 Pokédollar + Thu hồi bảo vật **`Silph Scope`** (Kính quang phổ nhìn thấu hồn ma tại Pokémon Tower) + Mảnh khởi đầu & Bản vẽ **Bộ Dark — *Bộ Dạ Hành Ám Ảnh (Nightstalker Umbra Gear)*** *(PvE Ban đêm, tắt 100% chỉ số PvP Rank)* + Giovanni rút quân về trụ sở bí mật.",
        "Add Dark Outfit to Giovanni Hideout reward",
    )

    text = replace_exact(
        text,
        """- **Phần thưởng chiến thắng:** **Rainbow Badge (Huy hiệu Cầu Vồng)** — cho phép dùng **HM04 `Strength`** ngoài bản đồ, nâng ngưỡng phục tùng Pokémon trao đổi lên Lv.50 + **TM19 `Giga Drain`** + 2.900 Pokédollar.


#### Bảng TM/HM Thưởng Chương 4 (Chuẩn `moves_database.json`)
| Mã | Chiêu thức | Hệ | Phân loại | Power | Accuracy | PP | Mô tả & Cách nhận |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: | :--- |
| **HM05** | **Flash** | Normal (Thường) | Status (Trạng thái) | — | 100% | 20 | Nhận từ Trợ lý Giáo sư Oak tại Route 2 (sau khi đi qua Diglett's Cave, yêu cầu bắt ≥10 loài Pokédex) — thắp sáng toàn bộ hang tối Rock Tunnel. |
| **HM02** | **Fly** | Flying (Bay) | Physical (Vật lý) | 90 | 95% | 15 | Nhận từ cô gái ẩn cư tại căn nhà bí mật phía Tây Bắc Route 16 (dùng Cut mở lối) — dịch chuyển tức thời giữa các đô thị đã khám phá. |
| **TM19** | **Giga Drain** | Grass (Cỏ) | Special (Đặc biệt) | 75 | 100% | 10 | Phần thưởng đánh bại Gym 4 Erika — gây sát thương Grass Special (Power 75) và hồi 50% lượng sát thương gây ra thành HP. |""",
        f"""- **Phần thưởng chiến thắng:** **Rainbow Badge (Huy hiệu Cầu Vồng)** — mở điều kiện dùng **`BFS-06 Strength`** ngoài bản đồ, nâng ngưỡng phục tùng Pokémon trao đổi lên Lv.50 + **`TM04 Giga Drain`** *(tái sử dụng vô hạn)* + Mảnh khởi đầu & Bản vẽ Tier I **Bộ Grass — *Bộ Hiền Giả Rừng Xanh (Verdant Botanist Vestments)*** *(PvE/Hái Berry & Ẩn mình bụi cỏ, tắt 100% chỉ số trong PvP Rank)* + 2.900 Pokédollar.


#### Bảng TM & Kỹ Năng Địa Hình Thưởng Chương 4 (Chuẩn `07` & `moves_database.json`)
| Mã | Chiêu thức | Hệ | Phân loại | Power | Accuracy | PP | Mô tả & Cách nhận |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: | :--- |
{fmt_move_row("BFS-02", "Flash", "Kỹ năng Địa hình Đồng hành nhận từ Trợ lý GS. Oak tại Route 2 (`SQ-15`, ≥10 loài Pokédex + Boulder Badge) — thắp sáng toàn bộ hang tối Rock Tunnel không chiếm ô chiêu.")}
{fmt_move_row("BFS-04", "Fly", "Kỹ năng Địa hình Đồng hành mở khóa tại căn nhà bí mật phía Tây Bắc Route 16 (`MQ-13`, cần `BFS-01 Cut` & Thunder Badge) — dịch chuyển tức thời giữa các đô thị.")}
{fmt_move_row("TM04", "Giga Drain", "Phần thưởng đánh bại Gym 4 Erika (`MQ-12`, đồng bộ `07`) — gây sát thương Grass Special và hồi 50% lượng sát thương gây ra thành HP.")}
{fmt_move_row("TM40", "Rock Slide", "Rương bí mật tầng B1 **Rock Tunnel** (cần `BFS-02 Flash` + `BFS-03 Rock Smash`) — đòn đánh lan hệ Rock 30% gây Choáng.")}
{fmt_move_row("TM41", "Facade", "Rương bí mật trạm gác ẩn **Route 16** (cần `BFS-01 Cut`) — nhân đôi sức mạnh lên 140 khi dính trạng thái bất lợi.")}
{fmt_move_row("TM09–TM26", "Thunderbolt", "Nhóm 18 TM thương mại Celadon (`TM09–TM20` tại Dept. Store Tầng 2–3; `TM21 Thunderbolt`, `TM22 Ice Beam`, `TM23 Shadow Ball`, `TM24 Dark Pulse`, `TM25 Energy Ball`, `TM26 Dazzling Gleam` tại Game Corner — chỉ số ví dụ hiển thị của `TM21 Thunderbolt`).")}""",
        "Update Chapter 4 Erika rewards & TM04/BFS table",
    )

    # =========================================================================
    # 13. CHAPTER 5: Gym 5-6 note, Ghost Outfit, BFS-05 Surf, BFS-06 Strength, TM30 Toxic (Warden), Koga TM05 Sludge Bomb & Poison Outfit
    # =========================================================================
    text = replace_exact(
        text,
        """- **Khu vực:** Pokémon Tower (1F–7F), Route 12–15, Route 16–18 (Cycling Road), Fuchsia City, Safari Zone (4 Phân khu)
- **Cấp độ khuyến nghị:** Lv. 28 → Lv. 43
- **Mục tiêu cốt truyện:** Dùng **`Silph Scope`** phá giải bí ẩn **Pokémon Tower**, siêu thoát linh hồn mẹ **Marowak**, cứu **Mr. Fuji** nhận **`Poké Flute`**, đánh thức **`#143 Snorlax`**, vượt Safari Zone thu **HM03 `Surf`** & **HM04 `Strength`**, và chinh phục **Gym 5: Koga**.""",
        """- **Khu vực:** Pokémon Tower (1F–7F), Route 12–15, Route 16–18 (Cycling Road), Fuchsia City, Safari Zone (4 Phân khu)
- **Mã nhiệm vụ đối chiếu (`02_quests_and_events.md`):** `MQ-13` (Pokémon Tower), `MQ-17` (Safari & Fuchsia Gym) | Phụ: `SQ-06` (Chặng 2–3), `SQ-07`, `SQ-08`, `SQ-12`, `SQ-16` (Chặng 4–5) | Nghiên cứu: `RQ-04` | Raid Endgame: `WE-03`
- **Lưu ý Thứ tự Phi Tuyến Tính (Gym 5 ↔ Gym 6):** Theo nguyên tác FRLG, Chương 5 trình bày Fuchsia (`Soul Badge` — Koga) trước Saffron (`Marsh Badge` — Sabrina); trong lộ trình MMO `02`, người chơi có thể hoàn tất **Saffron & Silph Co. (`MQ-14`→`MQ-16` Sabrina)** ngay sau khi cứu Mr. Fuji (`MQ-13`) rồi mới xuôi Cycling Road tới **Fuchsia (`MQ-17` Koga)** để lấy `BFS-05 Surf`.
- **Cấp độ khuyến nghị:** Lv. 28 → Lv. 43
- **Mục tiêu cốt truyện:** Dùng **`Silph Scope`** phá giải bí ẩn **Pokémon Tower**, siêu thoát linh hồn mẹ **Marowak** nhận **`TM33 Hex`** & Bộ **Ghost** (*Phantom Medium Haori*), cứu **Mr. Fuji** nhận **`Poké Flute`**, đánh thức **`#143 Snorlax`**, vượt Safari Zone mở **`BFS-05 Surf`**, **`BFS-06 Strength`** & **`TM30 Toxic`**, và chinh phục **Gym 5: Koga** giành **`TM05 Sludge Bomb`** & Bộ **Poison** (*Venom Alchemist Shroud*).""",
        "Update Chapter 5 header",
    )

    text = replace_exact(
        text,
        """   - Bước vào **Safari Zone** (phí 500 Pokédollar cho 30 Safari Ball và giới hạn 600 bước — trong MMO có bảng xếp hạng **Safari Hunter** hàng tuần). Băng qua 4 phân khu (Center → East → North → West) săn các loài cực hiếm (`Chansey`, `Tauros`, `Kangaskhan`, `Scyther`, `Pinsir`, `Dratini`), nhặt bộ răng vàng **`Gold Teeth`** và bước vào **Secret House** nhận **HM03 `Surf`**.
   - Mang **`Gold Teeth`** trả cho ông quản khu Warden tại Fuchsia City để nhận **HM04 `Strength`**.""",
        """   - Bước vào **Safari Zone** (phí 500 Pokédollar cho 30 Safari Ball và giới hạn 600 bước — trong MMO có bảng xếp hạng **Safari Hunter** hàng tuần). Băng qua 4 phân khu (Center → East → North → West) săn các loài cực hiếm (`Chansey`, `Tauros`, `Kangaskhan`, `Scyther`, `Pinsir`, `Dratini`), nhặt bộ răng vàng **`Gold Teeth`**, mở rương đầm lầy phía Tây lấy **`TM46 Poison Jab`** (khi có Surf) và bước vào **Secret House** mở khóa kỹ năng địa hình **`BFS-05 Surf` (Lướt Sóng)**.
   - Mang **`Gold Teeth`** trả cho ông quản khu Warden tại Fuchsia City (`SQ-12`) để mở khóa **`BFS-06 Strength` (Đẩy Đá Khổng Lồ)** và nhận đĩa **`TM30 Toxic`** (đồng bộ 100% `07`!).""",
        "Update Chapter 5 Safari Zone BFS-05 Surf, BFS-06 Strength, TM30 Toxic",
    )

    text = replace_exact(
        text,
        "- **Phần thưởng chiến thắng:** Linh hồn Marowak mỉm cười tan biến trong ánh sáng siêu thoát, mở cầu thang lên Tầng 7 giải cứu Mr. Fuji + Thành tựu cốt truyện **'Khúc Ru Lavender'**.",
        "- **Phần thưởng chiến thắng:** Linh hồn Marowak mỉm cười tan biến trong ánh sáng siêu thoát, mở cầu thang lên Tầng 7 giải cứu Mr. Fuji + **`TM33 Hex`** + Mảnh khởi đầu & Bản vẽ **Bộ Ghost — *Bộ Linh Mục U Ảnh (Phantom Medium Haori)*** *(PvE Ban đêm/Sương mù, tắt 100% chỉ số PvP Rank)* + Thành tựu cốt truyện **'Khúc Ru Lavender'**.",
        "Update Marowak Ghost Outfit & TM33 Hex reward",
    )

    text = replace_exact(
        text,
        """- **Phần thưởng chiến thắng:** **Soul Badge (Huy hiệu Linh Hồn)** — cho phép dùng **HM03 `Surf`** ngoài bản đồ, tăng 10% DEF cho đội hình trong PvE + **TM06 `Toxic`** + 4.300 Pokédollar.


#### Bảng TM/HM Thưởng Chương 5 (Chuẩn `moves_database.json`)
| Mã | Chiêu thức | Hệ | Phân loại | Power | Accuracy | PP | Mô tả & Cách nhận |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: | :--- |
| **HM03** | **Surf** | Water (Nước) | Special (Đặc biệt) | 90 | 100% | 15 | Nhận tại Secret House khu vực phía Tây Safari Zone — lướt sóng trên toàn bộ biển và sông Kanto, đồng thời là chiêu Water Special cực mạnh (Power 90, Acc 100%). |
| **HM04** | **Strength** | Normal (Thường) | Physical (Vật lý) | 80 | 100% | 15 | Nhận từ Warden Fuchsia City sau khi trả lại bộ răng vàng Gold Teeth (nhặt gần Secret House Safari Zone) — đẩy tảng đá mở đường trong Seafoam Islands và Victory Road. |
| **TM06** | **Toxic** | Poison (Độc) | Status (Trạng thái) | — | 90% | 10 | Phần thưởng đánh bại Gym 5 Koga — gây Trúng độc Nặng (Badly Poisoned), sát thương tăng dần theo từng lượt. |""",
        f"""- **Phần thưởng chiến thắng:** **Soul Badge (Huy hiệu Linh Hồn)** — mở điều kiện dùng **`BFS-05 Surf`** ngoài bản đồ, tăng 10% DEF cho đội hình trong PvE + **`TM05 Sludge Bomb`** *(tái sử dụng vô hạn — đồng bộ 100% `02` & `07`, trong khi `TM30 Toxic` chuyển sang phần thưởng trả Gold Teeth cho Safari Warden)* + Mảnh khởi đầu & Bản vẽ Tier I **Bộ Poison — *Bộ Giả Kim Độc Vụ (Venom Alchemist Shroud)*** *(PvE/Kháng đầm lầy độc, tắt 100% chỉ số trong PvP Rank)* + 4.300 Pokédollar.


#### Bảng TM & Kỹ Năng Địa Hình Thưởng Chương 5 (Chuẩn `07` & `moves_database.json`)
| Mã | Chiêu thức | Hệ | Phân loại | Power | Accuracy | PP | Mô tả & Cách nhận |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: | :--- |
{fmt_move_row("BFS-05", "Surf", "Kỹ năng Địa hình Đồng hành mở khóa tại **Secret House** phía Tây Safari Zone (`MQ-17`, cần Soul Badge) — lướt sóng trên toàn bộ biển sông Kanto–Sevii không chiếm ô chiêu.")}
{fmt_move_row("BFS-06", "Strength", "Kỹ năng Địa hình Đồng hành nhận từ Quản khu Safari Warden sau khi trả `Gold Teeth` (`SQ-12`, cần Rainbow Badge) — đẩy tảng đá giải đố tại Seafoam Islands, Victory Road và Tanoby Key.")}
{fmt_move_row("TM05", "Sludge Bomb", "Phần thưởng đánh bại Gym 5 Koga (`MQ-17`, đồng bộ `02` & `07`) — chiêu Poison Special mạnh nhất phổ thông (Power 90, 30% gây Độc), khắc tinh hệ Fairy & Grass.")}
{fmt_move_row("TM30", "Toxic", "Phần thưởng trả `Gold Teeth` cho Safari Warden Fuchsia (`SQ-12`, đồng bộ `07`) — gây Kịch độc (Badly Poisoned) tăng sát thương theo từng lượt.")}
{fmt_move_row("TM33", "Hex", "Phần thưởng siêu độ linh hồn tại **Pokémon Tower Lavender** (`MQ-13`) — nhân đôi sức mạnh lên 130 khi mục tiêu đang dính trạng thái bất lợi.")}
{fmt_move_row("TM29", "Roost", "Phần thưởng Nhiệm vụ Phụ Nhà Điểu học tại **Route 12** (bắt 5 loài hệ Flying) — hồi 50% HP tức thì cho Pokémon hệ Bay.")}
{fmt_move_row("TM46", "Poison Jab", "Rương bí mật Đầm lầy phía Tây **Safari Zone** (cần `BFS-05 Surf`) — đòn Poison Physical 80 sức mạnh (30% gây Độc).")}""",
        "Update Chapter 5 Koga rewards & TM05/TM30/BFS table",
    )

    # =========================================================================
    # 14. CHAPTER 6: Fix Archer Floor 10 -> Floor 3, Fighting/Steel/Psychic Outfits, TM32 Drain Punch, TM31 Psychic, TM06 Calm Mind
    # =========================================================================
    text = replace_exact(
        text,
        """- **Khu vực:** Saffron City, Fighting Dojo, Tòa nhà Tập đoàn Silph Co. (11 Tầng), Saffron City Gym
- **Cấp độ khuyến nghị:** Lv. 35 → Lv. 44
- **Mục tiêu cốt truyện:** Mở 4 cổng vào Saffron City, chinh phục **Fighting Dojo** chọn **`#106 Hitmonlee`** hoặc **`#107 Hitmonchan`**, phá giải mê cung **Silph Co. 11 Tầng** đánh bại Archer, Blue (nhận **`#131 Lapras`**) và **Giovanni lần 2** nhận **`Master Ball`**, sau đó vượt mê cung dịch chuyển hạ **Gym 6: Sabrina**.""",
        """- **Khu vực:** Saffron City, Fighting Dojo, Tòa nhà Tập đoàn Silph Co. (11 Tầng), Saffron City Gym
- **Mã nhiệm vụ đối chiếu (`02_quests_and_events.md`):** `MQ-14`, `MQ-15`, `MQ-16` *(trong lộ trình chuẩn MMO `02` có thể thực hiện ngay trước `MQ-17` Fuchsia)* | Phụ: `SQ-10`, `SQ-11` | Nghiên cứu: `RQ-04`, `RQ-05` | Sự kiện: `WE-11`
- **Cấp độ khuyến nghị:** Lv. 35 → Lv. 44
- **Mục tiêu cốt truyện:** Mở 4 cổng vào Saffron City, chinh phục **Fighting Dojo** chọn **`#106 Hitmonlee`** hoặc **`#107 Hitmonchan`** (+ **`TM32 Drain Punch`** & Bộ **Fighting**), phá giải mê cung **Silph Co. 11 Tầng** đánh bại Archer (Tầng 3), Blue (Tầng 7 — nhận **`#131 Lapras`**) và **Giovanni lần 2** (Tầng 11 — nhận **`Master Ball`**, **`TM31 Psychic`** & Bộ **Steel**), sau đó vượt mê cung dịch chuyển hạ **Gym 6: Sabrina** giành **`TM06 Calm Mind`** & Bộ **Psychic** (*Astral Seer Robes*).""",
        "Update Chapter 6 header",
    )

    text = replace_exact(
        text,
        "- **Phần thưởng chiến thắng:** Chọn miễn phí 1 trong 2 Pokémon chiến binh (Lv.25): **`#106 Hitmonlee`** hoặc **`#107 Hitmonchan`**!",
        "- **Phần thưởng chiến thắng:** Chọn miễn phí 1 trong 2 Pokémon chiến binh (Lv.25): **`#106 Hitmonlee`** hoặc **`#107 Hitmonchan`** + **`TM32 Drain Punch`** + Mảnh khởi đầu & Bản vẽ **Bộ Fighting — *Bộ Võ Sư Cực Đạo (Grandmaster Dojo Gi)*** *(PvE/Tăng EV tập luyện, tắt 100% chỉ số PvP Rank)*!",
        "Update Fighting Dojo rewards",
    )

    # CRITICAL INTERNAL FIX: Archer Floor 10 -> Floor 3 (matches L1005!)
    text = replace_exact(
        text,
        "#### Trận 6.1 (Mini-Boss Team Rocket) — Phó Thủ Lĩnh Archer chặn Cửa Tầng 10 Silph Co.",
        "#### Trận 6.1 (Mini-Boss Team Rocket) — Phó Thủ Lĩnh Archer chặn Cửa Tầng 3 Silph Co.",
        "Fix Silph Co. Archer contradiction: Floor 10 -> Floor 3",
    )

    text = replace_exact(
        text,
        "- **Phần thưởng chiến thắng:** 4.100 Pokédollar + Giải cứu Chủ tịch Silph Co. → Nhận nguyên mẫu độc nhất **`Master Ball`** (tỷ lệ bắt 100%) + Team Rocket rút sạch khỏi Saffron City!",
        "- **Phần thưởng chiến thắng:** 4.100 Pokédollar + Giải cứu Chủ tịch Silph Co. → Nhận nguyên mẫu độc nhất **`Master Ball`** (tỷ lệ bắt 100%) + **`TM31 Psychic`** + Mảnh khởi đầu & Bản vẽ **Bộ Steel — *Bộ Thiết Giáp Đúc Lò (Aegis Forgemaster Plate)*** *(PvE/Giảm chi phí chế bóng, tắt 100% chỉ số PvP Rank)* + Team Rocket rút sạch khỏi Saffron City!",
        "Update Silph Co. Giovanni rewards with TM31 Psychic & Steel Outfit",
    )

    text = replace_exact(
        text,
        """- **Phần thưởng chiến thắng:** **Marsh Badge (Huy hiệu Đầm Lầy)** — nâng ngưỡng phục tùng Pokémon trao đổi lên Lv.70 + **TM04 `Calm Mind`** + 4.300 Pokédollar.


#### Bảng TM/HM Thưởng Chương 6 (Chuẩn `moves_database.json`)
| Mã | Chiêu thức | Hệ | Phân loại | Power | Accuracy | PP | Mô tả & Cách nhận |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: | :--- |
| **TM04** | **Calm Mind** | Psychic (Tâm Linh) | Status (Trạng thái) | — | Luôn trúng | 20 | Phần thưởng đánh bại Gym 6 Sabrina — tăng đồng thời 1 bậc SpA và 1 bậc SpD, nền tảng của mọi Pokémon tấn công Special mạnh nhất game. |""",
        f"""- **Phần thưởng chiến thắng:** **Marsh Badge (Huy hiệu Đầm Lầy)** — nâng ngưỡng phục tùng Pokémon trao đổi lên Lv.70 + **`TM06 Calm Mind`** *(tái sử dụng vô hạn — đồng bộ `07`)* + Mảnh khởi đầu & Bản vẽ Tier I **Bộ Psychic — *Bộ Tiên Tri Tinh Tú (Astral Seer Robes)*** *(PvE/Thấu thị Nature & IV cao, tắt 100% chỉ số trong PvP Rank)* + 4.300 Pokédollar.


#### Bảng TM Thưởng Chương 6 (Chuẩn `07` & `moves_database.json`)
| Mã | Chiêu thức | Hệ | Phân loại | Power | Accuracy | PP | Mô tả & Cách nhận |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: | :--- |
{fmt_move_row("TM06", "Calm Mind", "Phần thưởng đánh bại Gym 6 Sabrina (`MQ-16`, đồng bộ `07`) — tăng đồng thời +1 SpA và +1 SpD, nền tảng của mọi Pokémon Special cuối game.")}
{fmt_move_row("TM31", "Psychic", "Phần thưởng giải phóng Tòa nhà Tập đoàn Silph Co. (`MQ-15`, đồng bộ `07`) — đòn Psychic Special chủ lực (Power 90, Acc 100%).")}
{fmt_move_row("TM32", "Drain Punch", "Phần thưởng chinh phục Võ đường Fighting Dojo (`SQ-10`, đồng bộ `07`) — đòn Fighting Physical hồi 50% lượng sát thương gây ra.")}""",
        "Update Chapter 6 Sabrina rewards & TM06/TM31/TM32 table",
    )

    # =========================================================================
    # 15. CHAPTER 7: Seafoam BFS-05/06/08, Quiz #6 TM28 Taunt, Blaine TM07 Flamethrower & Fire Outfit, Mansion TM50 Heat Wave
    # =========================================================================
    text = replace_exact(
        text,
        """- **Khu vực:** Route 19–20, Seafoam Islands (B1F–B4F), Route 21, Cinnabar Island, Cinnabar Lab, Pokémon Mansion (1F–B1F), Cinnabar Gym
- **Cấp độ khuyến nghị:** Lv. 40 → Lv. 48
- **Mục tiêu cốt truyện:** Vượt biển bằng `Surf` qua **Seafoam Islands** (khám phá hang băng của Articuno), hồi sinh hóa thạch tại **Cinnabar Lab**, giải mã **Nhật ký nghiên cứu Mewtwo** trong **Pokémon Mansion** lấy **`Secret Key`**, trả lời 6 câu đố và đánh bại **Gym 7: Blaine**.""",
        """- **Khu vực:** Route 19–20, Seafoam Islands (B1F–B4F), Route 21, Cinnabar Island, Cinnabar Lab, Pokémon Mansion (1F–B1F), Cinnabar Gym
- **Mã nhiệm vụ đối chiếu (`02_quests_and_events.md`):** `MQ-18`, `MQ-19` | Phụ: `SQ-13`, `SQ-21` | Nghiên cứu: `RQ-05` | Sự kiện: `WE-08`
- **Cấp độ khuyến nghị:** Lv. 40 → Lv. 48
- **Mục tiêu cốt truyện:** Vượt biển bằng **`BFS-05 Surf`** qua **Seafoam Islands** (khám phá hang băng Articuno & Bộ **Ice** — *Glacier Warden Parka*), hồi sinh hóa thạch tại **Cinnabar Lab**, giải mã **Nhật ký nghiên cứu Mewtwo** trong **Pokémon Mansion** lấy **`Secret Key`** & **`TM50 Heat Wave`**, trả lời 6 câu đố và đánh bại **Gym 7: Blaine** giành **`TM07 Flamethrower`**, Bộ **Fire** (*Pyroclast Vanguard Suit*) & điều kiện mở nhánh lặn sâu **`BFS-08 Dive`**.""",
        "Update Chapter 7 header",
    )

    text = replace_exact(
        text,
        """   - Người chơi có 2 hải trình bằng **HM03 `Surf`**: đi từ Pallet Town xuống Nam qua **Route 21** (bãi cỏ duy nhất ở Kanto có `Tangela`), hoặc đi từ Fuchsia City qua **Route 19–20** ghé vào **Seafoam Islands**.
   - **Cơ chế Giải đố Seafoam Islands (B1F–B4F):** Dòng nước ngầm chảy xiết tại tầng B4F sẽ cuốn trôi người chơi nếu không chặn dòng. Sử dụng **HM04 `Strength`** đẩy 2 cặp tảng đá từ tầng 1F–B3F rơi xuống các hố sâu để chặn dòng chảy tầng B4F, tạo thành mặt hồ phẳng lặng dẫn thẳng đến nơi trú ngụ của Chim Huyền Thoại **`#144 Articuno` (Lv.50)** (người chơi có thể chạm trán ngay hoặc quay lại chinh phục cùng bộ 3 Huyền thoại ở Chương 10).""",
        """   - Người chơi có 2 hải trình bằng **`BFS-05 Surf`**: đi từ Pallet Town xuống Nam qua **Route 21** (bãi cỏ duy nhất ở Kanto có `Tangela`), hoặc đi từ Fuchsia City qua **Route 19–20** ghé vào **Seafoam Islands** (khảo sát nhận **`TM35 Freeze Dry`** và mảnh mở đầu **Bộ Ice — *Bộ Hộ Vệ Băng Hà (Glacier Warden Parka)***).
   - **Cơ chế Giải đố Seafoam Islands (B1F–B4F — `SQ-21`):** Dòng nước ngầm chảy xiết tại tầng B4F sẽ cuốn trôi người chơi nếu không chặn dòng. Sử dụng **`BFS-06 Strength`** đẩy 2 cặp tảng đá từ tầng 1F–B3F rơi xuống các hố sâu để chặn dòng chảy tầng B4F, tạo thành mặt hồ phẳng lặng dẫn thẳng đến nơi trú ngụ của Chim Huyền Thoại **`#144 Articuno` (Lv.50)** (người chơi có thể chạm trán ngay hoặc quay lại chinh phục cùng bộ 3 Huyền thoại ở Chương 10). Sau khi có nhánh lặn **`BFS-08 Dive`** tại Cinnabar/Sevii, có thể lặn xuống Eo biển Route 19–20 lấy **`TM43 Scald`** và Rãnh Đáy Biển Seafoam lấy **`TM49 Icy Wind`**.""",
        "Update Chapter 7 Seafoam BFS-05/06/08 & Ice Outfit",
    )

    text = replace_exact(
        text,
        "- *Câu 6:* TM28 chứa chiêu Tombstony? → **Đáp án: SAI (NO)** (TM28 là `Dig`).",
        "- *Câu 6:* TM28 chứa chiêu Tombstony? → **Đáp án: SAI (NO)** (trong hệ thống 60 TM chuẩn `07`, **`TM28` là `Taunt`** nhận tại Mt. Moon; *ghi chú nguyên tác: bản FRLG gốc cũ từng gán `Dig` vào mã này*).",
        "Fix Blaine Quiz #6 TM28 -> Taunt",
    )

    text = replace_exact(
        text,
        """- **Phần thưởng chiến thắng:** **Volcano Badge (Huy hiệu Núi Lửa)** — tăng 10% SpA và SpD cho đội hình trong PvE + **TM38 `Fire Blast`** + 4.700 Pokédollar + Kích hoạt sự kiện gặp **Bill** mời thăm Quần đảo Sevii!


#### Bảng TM/HM Thưởng Chương 7 (Chuẩn `moves_database.json`)
| Mã | Chiêu thức | Hệ | Phân loại | Power | Accuracy | PP | Mô tả & Cách nhận |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: | :--- |
| **TM38** | **Fire Blast** | Fire (Lửa) | Special (Đặc biệt) | 110 | 85% | 5 | Phần thưởng đánh bại Gym 7 Blaine — đại chiêu Fire Special Power 110, 10% gây Bỏng. |
| **TM14** | **Blizzard** | Ice (Băng) | Special (Đặc biệt) | 110 | 70% | 5 | Nhặt tại tầng hầm B1F Pokémon Mansion — đại chiêu Ice Special Power 110 (chính xác 100% trong Mưa đá Hail). |
| **TM22** | **Solar Beam** | Grass (Cỏ) | Special (Đặc biệt) | 120 | 100% | 10 | Nhặt tại tầng hầm B1F Pokémon Mansion — đại chiêu Grass Special Power 120 (bắn tức thì dưới Nắng gắt). |""",
        f"""- **Phần thưởng chiến thắng:** **Volcano Badge (Huy hiệu Núi Lửa)** — mở điều kiện dùng nhánh lặn sâu **`BFS-08 Dive`** tại Kanto/Sevii, tăng 10% SpA và SpD cho đội hình trong PvE + **`TM07 Flamethrower`** *(tái sử dụng vô hạn — chuẩn hóa `07`, thay cho phần thưởng `Fire Blast` của bản FRLG gốc)* + Mảnh khởi đầu & Bản vẽ Tier I **Bộ Fire — *Bộ Tiên Phong Dung Nham (Pyroclast Vanguard Suit)*** *(PvE/Miễn nhiễm nhiệt núi lửa & ấp trứng nhanh, tắt 100% chỉ số trong PvP Rank)* + 4.700 Pokédollar + Kích hoạt sự kiện gặp **Bill** mời thăm Quần đảo Sevii!


#### Bảng TM & Kỹ Năng Địa Hình Thưởng Chương 7 (Chuẩn `07` & `moves_database.json`)
| Mã | Chiêu thức | Hệ | Phân loại | Power | Accuracy | PP | Mô tả & Cách nhận |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: | :--- |
{fmt_move_row("TM07", "Flamethrower", "Phần thưởng đánh bại Gym 7 Blaine (`MQ-19`, đồng bộ 100% `07`) — tiêu chuẩn vàng hệ Fire Special (Power 90, Acc 100%, 10% gây Bỏng).")}
{fmt_move_row("TM50", "Heat Wave", "Rương bí mật tầng hầm B1F **Pokémon Mansion** (cần `BFS-06 Strength` + `BFS-03 Rock Smash`, đồng bộ `07`) — đòn Fire Special đánh lan toàn bộ kẻ địch trong 2v2/Raid.")}
{fmt_move_row("TM35", "Freeze Dry", "Phần thưởng Nhiệm vụ Phụ khảo sát Băng động **Seafoam Islands** (`SQ-21`, đồng bộ `07`) — chiêu Ice độc nhất đánh ×2 lên chính hệ Water.")}
{fmt_move_row("TM43", "Scald", "Rương bí mật Đền Đá Ngầm **Eo biển Route 19–20** (cần `BFS-05 Surf` + `BFS-08 Dive`) — chiêu Water Special 30% gây Bỏng.")}
{fmt_move_row("TM49", "Icy Wind", "Rương bí mật Rãnh Đáy Biển **Seafoam Islands** (cần `BFS-08 Dive`) — đòn đánh lan giảm 1 bậc SPD toàn bộ đối thủ.")}""",
        "Update Chapter 7 Blaine rewards & TM07/TM50 table",
    )

    # =========================================================================
    # 16. CHAPTER 8: Giovanni TM08 Earthquake & Ground Outfit, Power Plant TM34 Flash Cannon
    # =========================================================================
    text = replace_exact(
        text,
        """- **Khu vực:** Viridian City, Viridian City Gym
- **Cấp độ khuyến nghị:** Lv. 45 → Lv. 52
- **Mục tiêu cốt truyện:** Trở về thành phố đầu tiên từng bị khóa cửa Gym ở Chương 0, vạch trần thân phận thật của Thủ lĩnh Gym thứ 8 là **Giovanni**, đánh bại ông trong trận quyết chiến cuối cùng tại Kanto, giành **Earth Badge**, nhận **TM26 `Earthquake`** và chứng kiến sự giải tán của Team Rocket tại Kanto.""",
        """- **Khu vực:** Viridian City, Viridian City Gym, Power Plant (Route 10 — Tùy chọn)
- **Mã nhiệm vụ đối chiếu (`02_quests_and_events.md`):** `MQ-20` | Phụ: `SQ-14` (Power Plant & Zapdos) | Nghiên cứu: `RQ-06` | Sự kiện: `WE-05`–`WE-07`
- **Cấp độ khuyến nghị:** Lv. 45 → Lv. 52
- **Mục tiêu cốt truyện:** Trở về thành phố đầu tiên từng bị khóa cửa Gym ở Chương 0, vạch trần thân phận thật của Thủ lĩnh Gym thứ 8 là **Giovanni**, đánh bại ông trong trận quyết chiến cuối cùng tại Kanto, giành **Earth Badge**, nhận **`TM08 Earthquake`** & Bản vẽ Bộ **Ground** (*Duneshatter Nomad Armor*) và chứng kiến sự giải tán của Team Rocket tại Kanto.""",
        "Update Chapter 8 header",
    )

    text = replace_exact(
        text,
        "Ông trao **Earth Badge** và **TM26 `Earthquake`**, rồi biến mất khỏi Viridian Gym",
        "Ông trao **Earth Badge** và **`TM08 Earthquake`**, rồi biến mất khỏi Viridian Gym",
        "Update Chapter 8 step 4 TM26 -> TM08",
    )

    text = replace_exact(
        text,
        """- **Phần thưởng chiến thắng:** **Earth Badge (Huy hiệu Đất)** — 100% Pokémon ở mọi cấp độ đều phục tùng tuyệt đối + Mở khóa Cổng Kiểm định 8 Huy hiệu vào Liên minh Indigo Plateau + **TM26 `Earthquake`** + 5.000 Pokédollar + **Team Rocket chính thức tuyên bố giải tán tại Kanto**!


#### Bảng TM/HM Thưởng Chương 8 (Chuẩn `moves_database.json`)
| Mã | Chiêu thức | Hệ | Phân loại | Power | Accuracy | PP | Mô tả & Cách nhận |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: | :--- |
| **TM26** | **Earthquake** | Ground (Đất) | Physical (Vật lý) | 100 | 100% | 10 | Phần thưởng đánh bại Gym 8 Giovanni — tuyệt kỹ Ground Physical mạnh nhất game (Power 100, Acc 100%, PP 10). |""",
        f"""- **Phần thưởng chiến thắng:** **Earth Badge (Huy hiệu Đất)** — 100% Pokémon ở mọi cấp độ đều phục tùng tuyệt đối, mở điều kiện dùng **`BFS-07 Waterfall`** tuyến Kanto & nâng cấp **Tier 2 Buddy Field Skills** tại Silph Co. + Mở khóa Cổng Kiểm định 8 Huy hiệu vào Liên minh Indigo Plateau + **`TM08 Earthquake`** *(tái sử dụng vô hạn — đồng bộ `07`)* + Mảnh khởi đầu & Bản vẽ Tier I **Bộ Ground — *Bộ Du Mục Sa Mạc (Duneshatter Nomad Armor)*** *(PvE/Itemfinder thụ động & Miễn nhiễm bão cát, tắt 100% chỉ số trong PvP Rank)* + 5.000 Pokédollar + **Team Rocket chính thức tuyên bố giải tán tại Kanto**!


#### Bảng TM Thưởng Chương 8 (Chuẩn `07` & `moves_database.json`)
| Mã | Chiêu thức | Hệ | Phân loại | Power | Accuracy | PP | Mô tả & Cách nhận |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: | :--- |
{fmt_move_row("TM08", "Earthquake", "Phần thưởng đánh bại Gym 8 Giovanni (`MQ-20`, đồng bộ 100% `07`) — tuyệt kỹ Ground Physical mạnh nhất game (Power 100, Acc 100%, PP 10).")}
{fmt_move_row("TM34", "Flash Cannon", "Phần thưởng Nhiệm vụ Phụ khôi phục **Nhà máy Điện Power Plant** tại Route 10 (`SQ-14`, dùng `BFS-05 Surf`, đồng bộ `07`) — đòn Steel Special chủ lực (Power 80, Acc 100%).")}""",
        "Update Chapter 8 Giovanni rewards & TM08/TM34 table",
    )

    # =========================================================================
    # 17. CHAPTER 9: Victory Road BFS-06/07 & TM42/TM48/TM45/TM36, E4/Champion Outfits, Expansion Dex + Tri-Pass
    # =========================================================================
    text = replace_exact(
        text,
        """- **Khu vực:** Route 22 (Cuối), Route 23 (Cổng Kiểm định 8 Huy hiệu), Victory Road (1F–3F), Indigo Plateau (Pokémon League)
- **Cấp độ khuyến nghị:** Lv. 50 → Lv. 63
- **Mục tiêu cốt truyện:** Vượt bài kiểm tra cuối của Blue tại Route 22, hành lễ qua 8 Cổng Huy hiệu, giải đố đẩy đá xuyên **Victory Road**, và chinh phục liên hoàn **Tứ Đại Thiên Vương (Lorelei, Bruno, Agatha, Lance)** cùng **Nhà Vô Địch Blue** để ghi danh lên **Đại sảnh Danh vọng (Hall of Fame)**.""",
        """- **Khu vực:** Route 22 (Cuối), Route 23 (Cổng Kiểm định 8 Huy hiệu), Victory Road (1F–3F), Indigo Plateau (Pokémon League)
- **Mã nhiệm vụ đối chiếu (`02_quests_and_events.md`):** `MQ-21`, `MQ-22`, `MQ-23`, `MQ-24` | Nghiên cứu: `RQ-06` | Sự kiện mở sau Hall of Fame: `WE-09`, `WE-10`, `WE-12`
- **Cấp độ khuyến nghị:** Lv. 50 → Lv. 63
- **Mục tiêu cốt truyện:** Vượt bài kiểm tra cuối của Blue tại Route 22, hành lễ qua 8 Cổng Huy hiệu, giải đố đẩy đá xuyên **Victory Road**, và chinh phục liên hoàn **Tứ Đại Thiên Vương (Lorelei, Bruno, Agatha, Lance)** cùng **Nhà Vô Địch Blue** để ghi danh lên **Đại sảnh Danh vọng (Hall of Fame)**, mở **Expansion Pokédex (181 loài)** & nhận **`Tri-Pass`**.""",
        "Update Chapter 9 header",
    )

    text = replace_exact(
        text,
        """   - **Cơ chế Giải đố Đẩy Đá (Boulder Switch Puzzle):** Tại mỗi tầng, người chơi phải dùng **HM04 `Strength`** đẩy những tảng đá trắng lớn đè chính xác lên các nút công tắc tròn trên mặt đất để hạ hàng rào chắn đường; tầng 3F thậm chí yêu cầu đẩy đá rơi xuống hố xuyên tầng về tầng 2F để hoàn thiện cầu đường.
   - **Di tích Lửa Cổ Đại & Liên kết `#146 Moltres`:** Trong bản gốc Red/Blue, Moltres cư ngụ ngay tầng 2F Victory Road; trong bản *FireRed/LeafGreen* và thiết kế MMO này, tầng 2F lưu giữ **Tàn tích Lông Vũ Lửa (Ember Shrine)** ghi dấu rằng Chim Lửa Huyền Thoại đã bay về **Đỉnh Mt. Ember (One Island — Quần đảo Sevii)** tích tụ năng lượng núi lửa (mở khóa cuộc đi săn trực tiếp ở Chương 10!).
   - Thu thập các TM tối thượng trên đường đi: `TM02 Dragon Claw` (tầng 1F), `TM50 Overheat` (tầng 1F), `TM07 Hail`, `TM37 Sandstorm`.""",
        """   - **Cơ chế Giải đố Đẩy Đá (Boulder Switch Puzzle):** Tại mỗi tầng, người chơi phải dùng **`BFS-06 Strength`** đẩy những tảng đá trắng lớn đè chính xác lên các nút công tắc tròn trên mặt đất để hạ hàng rào chắn đường; tầng 3F thậm chí yêu cầu đẩy đá rơi xuống hố xuyên tầng về tầng 2F để hoàn thiện cầu đường.
   - **Di tích Lửa Cổ Đại & Liên kết `#146 Moltres`:** Trong bản gốc Red/Blue, Moltres cư ngụ ngay tầng 2F Victory Road; trong bản *FireRed/LeafGreen* và thiết kế MMO này, tầng 2F lưu giữ **Tàn tích Lông Vũ Lửa (Ember Shrine)** ghi dấu rằng Chim Lửa Huyền Thoại đã bay về **Đỉnh Mt. Ember (One Island — Quần đảo Sevii)** tích tụ năng lượng núi lửa (mở khóa cuộc đi săn trực tiếp ở Chương 10!).
   - Thu thập các TM tối thượng trên đường đi (chuẩn 100% `07`): **`TM42 Iron Head`** (Victory Road Tầng 2F — cần `BFS-06 Strength`), **`TM48 Dragon Claw`** (Mật thất Đỉnh Thác Victory Road — cần `BFS-07 Waterfall` + `BFS-06 Strength`), **`TM45 Air Slash`** (Đỉnh Vách Núi Gió Hú Route 23 — đáp bằng `BFS-04 Fly`), và **`TM36 Dragon Pulse`** (Thử thách Sư phụ Rồng Lance tại Route 23).""",
        "Update Chapter 9 Victory Road BFS-06/07 & TMs",
    )

    text = replace_exact(
        text,
        "   - Giáo sư Oak dẫn Player vào **Đại sảnh Danh vọng (Hall of Fame)** ghi danh vĩnh viễn 6 Pokémon đồng hành lên bảng vàng MMO (mở khóa Danh hiệu **`Kanto Champion`**, Trang phục huyền thoại Red/Leaf, quyền nâng cấp **National Pokédex** khi đạt ≥60 loài và khai mở **Chương 10 Hậu truyện**!).",
        "   - Giáo sư Oak dẫn Player vào **Đại sảnh Danh vọng (Hall of Fame — `MQ-24`)** ghi danh vĩnh viễn 6 Pokémon đồng hành lên bảng vàng MMO: mở khóa Danh hiệu **`Kanto Champion`**, ngoại hình Transmog huyền thoại Red/Leaf & hoàn thiện **Bộ Normal — *Bộ Lữ Khách Nguyên Bản (Wanderer's Classic Attire)***, mở nâng cấp **Expansion Pokédex (181 loài)** (bao gồm 21 Tiến hóa Liên thế hệ & 9 Siêu sao Mở rộng), nhận vé **`Tri-Pass`** tới Quần đảo Sevii, mở Đấu trường **Battle Tower (`WE-12`)** & Giải PvP Xếp Hạng (`WE-09`)!",
        "Update Chapter 9 Hall of Fame unlocks",
    )

    # Add Dragon/Ice/Fighting/Ghost Outfits to Elite Four & Player profile (Part 2.2)
    text = replace_exact(
        text,
        "  - Trong MMO, người chơi tùy chỉnh diện mạo, trang phục (bao gồm bộ trang phục huyền thoại Red/Leaf mở khóa khi hoàn thành Hall of Fame), chọn Pokémon đồng hành đi cạnh ngoài bản đồ, và tích lũy **Điểm Danh Tiếng Kanto (Kanto Reputation)** thông qua nhiệm vụ chính tuyến, giải cứu NPC và bảng xếp hạng PvP/PvE.",
        "  - Trong MMO, người chơi tùy chỉnh diện mạo, thu thập & chế tạo đủ **18 Bộ Trang phục Huấn luyện viên theo 18 Hệ** (`03_types_and_elemental_gear.md` — Set Bonus chỉ kích hoạt PvE, **tắt 100% chỉ số trong PvP Rank**, hỗ trợ Transmog miễn phí bao gồm ngoại hình huyền thoại Red/Leaf mở khóa tại Hall of Fame), chọn Pokémon đồng hành đi cạnh ngoài bản đồ (kèm 2 ô `Buddy Pod` hỗ trợ 8 Kỹ năng Địa hình `BFS-01`→`BFS-08`), và tích lũy **Điểm Danh Tiếng Kanto (Kanto Reputation)** thông qua nhiệm vụ chính tuyến, giải cứu NPC và bảng xếp hạng PvP/PvE.",
        "Update Player profile with 18 Outfits & Buddy Pod",
    )

    text = replace_exact(
        text,
        "- **Phần thưởng chiến thắng:** 5.400 Pokédollar + Mở cánh cửa phòng Thiên Vương 2.",
        "- **Phần thưởng chiến thắng:** 5.400 Pokédollar + Bản vẽ nâng cấp **Bộ Ice — *Bộ Hộ Vệ Băng Hà (Glacier Warden Parka)*** *(PvE, tắt 100% PvP Rank)* + Mở cánh cửa phòng Thiên Vương 2.",
        "Add Ice Outfit reward to Lorelei",
    )

    text = replace_exact(
        text,
        "- **Phần thưởng chiến thắng:** 5.600 Pokédollar + Mở cánh cửa phòng Thiên Vương 3.",
        "- **Phần thưởng chiến thắng:** 5.600 Pokédollar + Bản vẽ nâng cấp **Bộ Fighting — *Bộ Võ Sư Cực Đạo (Grandmaster Dojo Gi)*** *(PvE, tắt 100% PvP Rank)* + Mở cánh cửa phòng Thiên Vương 3.",
        "Add Fighting Outfit reward to Bruno",
    )

    text = replace_exact(
        text,
        "- **Phần thưởng chiến thắng:** 5.800 Pokédollar + Mở cánh cửa phòng Thiên Vương 4.",
        "- **Phần thưởng chiến thắng:** 5.800 Pokédollar + Bản vẽ nâng cấp **Bộ Ghost — *Bộ Linh Mục U Ảnh (Phantom Medium Haori)*** *(PvE, tắt 100% PvP Rank)* + Mở cánh cửa phòng Thiên Vương 4.",
        "Add Ghost Outfit reward to Agatha",
    )

    text = replace_exact(
        text,
        "- **Phần thưởng chiến thắng:** 6.000 Pokédollar + Lance tiết lộ còn MỘT đối thủ vừa đánh bại ông ngay trước bạn: **NHÀ VÔ ĐỊCH BLUE**!",
        "- **Phần thưởng chiến thắng:** 6.000 Pokédollar + Mảnh khởi đầu & Bản vẽ **Bộ Dragon — *Bộ Long Kỵ Hoàng Gia (Draconic Sovereign Mantle)*** *(PvE/Tăng EXP nhóm Slow & Miễn Long Uy, tắt 100% chỉ số PvP Rank)* + Lance tiết lộ còn MỘT đối thủ vừa đánh bại ông ngay trước bạn: **NHÀ VÔ ĐỊCH BLUE**!",
        "Add Dragon Outfit reward to Lance",
    )

    text = replace_exact(
        text,
        "- **Phần thưởng chiến thắng:** 6.300 Pokédollar + Đăng quang **Nhà Vô Địch Liên Minh Kanto** + Ghi danh **Hall of Fame**!\n\n---",
        f"""- **Phần thưởng chiến thắng:** 6.300 Pokédollar + Đăng quang **Nhà Vô Địch Liên Minh Kanto (`MQ-24`)** + Ghi danh **Hall of Fame** + Mở **Expansion Pokédex (181 loài)** & **`Tri-Pass`**!

#### Bảng TM Thưởng Chương 9 — Route 23 & Victory Road (Chuẩn `07` & `moves_database.json`)
| Mã | Chiêu thức | Hệ | Phân loại | Power | Accuracy | PP | Mô tả & Cách nhận |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: | :--- |
{fmt_move_row("TM36", "Dragon Pulse", "Phần thưởng Nhiệm vụ Phụ Thử thách Sư phụ Rồng Lance tại **Route 23** — đòn Dragon Special ổn định (Power 85, Acc 100%).")}
{fmt_move_row("TM42", "Iron Head", "Rương bí mật **Victory Road Tầng 2F** (cần `BFS-06 Strength`) — đòn Steel Physical 80 sức mạnh kèm 30% gây Choáng.")}
{fmt_move_row("TM45", "Air Slash", "Rương bí mật Đỉnh Vách Núi Gió Hú **Route 23** (đáp xuống bằng `BFS-04 Fly` Tier 2) — đòn Flying Special 30% gây Choáng.")}
{fmt_move_row("TM48", "Dragon Claw", "Rương bí mật Mật thất Đỉnh Thác **Victory Road** (cần `BFS-07 Waterfall` + `BFS-06 Strength`) — đòn Dragon Physical ổn định không khóa lượt.")}

---""",
        "Add Chapter 9 TM table after Champion Blue C",
    )

    # =========================================================================
    # 18. CHAPTER 10: Sevii, Cerulean Cave Permit, Link Cable, Leafeon, 9 Superstars, 12P World Raids WE-01..04, Mew Lv.30/70
    # =========================================================================
    text = replace_exact(
        text,
        """- **Khu vực:** Quần đảo Sevii (One Island → Seven Island), Seafoam Islands, Power Plant, Mt. Ember, Cerulean Cave, Faraway Island
- **Cấp độ khuyến nghị:** Lv. 55 → Lv. 80
- **Điều kiện mở khóa:** Ghi danh **Hall of Fame (Chương 9)** và đăng ký tối thiểu **60 loài trong Kanto Pokédex** → Nhận nâng cấp **National Pokédex** từ Giáo sư Oak và nhận **Rainbow Pass** tại One Island.""",
        """- **Khu vực:** Quần đảo Sevii (One Island → Seven Island), Seafoam Islands, Power Plant, Mt. Ember, Cerulean Cave, Faraway Island
- **Mã nhiệm vụ đối chiếu (`02_quests_and_events.md`):** `MQ-25` → `MQ-32` | Phụ: `SQ-17` (Chặng 2), `SQ-18` → `SQ-28` | Nghiên cứu: `RQ-07` → `RQ-10` | Sự kiện World Raid & Endgame: `WE-01`, `WE-02`, `WE-03`, `WE-04`, `WE-05` → `WE-12`
- **Cấp độ khuyến nghị:** Lv. 55 → Lv. 85
- **Điều kiện mở khóa:** Ghi danh **Hall of Fame (Chương 9 — `MQ-24`)** → Nhận nâng cấp **Expansion Pokédex (181 loài)** và **`Tri-Pass`** từ Giáo sư Oak & Bill; hoàn tất tìm **Ruby** ở Mt. Ember (`MQ-25`) để nâng lên **`Rainbow Pass`** (mở đủ 7 đảo); hoàn tất **Ruby–Sapphire Network Machine (`MQ-28`)** và chinh phục **Trainer Tower Seven Island (`MQ-29`)** để nhận **`Cerulean Cave Permit`** mở cửa Hang Cerulean (`MQ-30`).""",
        "Update Chapter 10 header & unlock progression",
    )

    text = replace_exact(
        text,
        "| **Đảo 1** | **One Island** — Pokémon Network Center, Kindle Road, Ember Spa, **Mt. Ember** | Gặp Celio nhận nhiệm vụ tìm Ruby. Ngâm suối nước nóng **Ember Spa** nhận **HM06 `Rock Smash`** (đập đá nứt). Tại chân núi **Mt. Ember**, nghe lỏm 2 Rocket Grunt nói về mật khẩu kho báu, đánh bại chúng mở cửa hang núi lửa sâu tìm thấy **Hồng Ngọc (`Ruby`)** (và leo lên đỉnh núi săn Chim Huyền Thoại **`#146 Moltres`**!). Trả `Ruby` cho Celio để nhận **`Rainbow Pass`** đi trọn bộ 7 đảo. |",
        "| **Đảo 1** | **One Island** — Pokémon Network Center, Kindle Road, Ember Spa, **Mt. Ember** (`MQ-25`, `SQ-22`) | Gặp Celio nhận nhiệm vụ tìm Ruby. Ngâm suối nước nóng **Ember Spa** nhận nâng cấp phá đá bazan/magma cho kỹ năng địa hình **`BFS-03 Rock Smash`** (vốn mở khóa sớm từ Mt. Moon sau Gym 1). Tại chân núi **Mt. Ember**, nghe lỏm 2 Rocket Grunt nói về mật khẩu kho báu, đánh bại chúng mở cửa hang núi lửa sâu tìm thấy **Hồng Ngọc (`Ruby`)** (và leo lên đỉnh núi săn Chim Huyền Thoại **`#146 Moltres`**!). Trả `Ruby` cho Celio để nâng `Tri-Pass` thành **`Rainbow Pass`** đi trọn bộ 7 đảo. |",
        "Update Sevii Island 1 BFS-03 upgrade",
    )

    text = replace_exact(
        text,
        "| **Đảo 3** | **Three Island** — Bond Bridge, **Berry Forest** | Băng mô tô Kanto Biker Gang quấy phá thị trấn; đánh bại thủ lĩnh băng nhóm bảo vệ dân đảo. Đi qua Bond Bridge tiến vào **Berry Forest** (khu rừng giàu quả Berry hiếm và Đá Rêu tiến hóa `Leafeon`), giải cứu bé **Lostelle** khỏi một con **`#097 Hypno` (Lv.30)** hung dữ. |",
        "| **Đảo 3** | **Three Island** — Bond Bridge, **Berry Forest** (`MQ-26`) | Băng mô tô Kanto Biker Gang quấy phá thị trấn; đánh bại thủ lĩnh băng nhóm bảo vệ dân đảo. Đi qua Bond Bridge tiến vào **Berry Forest** (khu rừng giàu quả Berry hiếm và Tảng Đá Rêu tiến hóa `Leafeon`, song song Đá Rêu tại Viridian Forest), giải cứu bé **Lostelle** khỏi **`#097 Hypno`** (Lv.30 ở Canon Story / Lv.65 Alpha ở `MQ-26` Post-Game) để nhận thiết bị hoàn thiện nhánh **`BFS-08 Dive / Dig (kèm Whirlpool)`**! |",
        "Update Sevii Island 3 Hypno & BFS-08 Dive",
    )

    text = replace_exact(
        text,
        "| **Đảo 4** | **Four Island** — Quê nhà Thiên Vương Lorelei, **Icefall Cave**, Trại Nhân Giống 2 Ô | Khám phá **Icefall Cave** (giải đố sàn băng trượt và Đá Băng tiến hóa `Glaceon`), nhặt **HM07 `Waterfall`**, leo ngược thác nước sát cánh chiến đấu cùng **Thiên Vương Lorelei** đánh đuổi toán Team Rocket đang săn bắt Pokémon hệ Băng trái phép (thu được Mật khẩu 1 mở Rocket Warehouse!). Mở khóa **Trại Nhân Giống 2 Ô (Pokémon Breeding Day Care)** cho phép ấp Trứng truyền chiêu Egg Moves & chỉ số IV trong MMO! |",
        "| **Đảo 4** | **Four Island** — Quê nhà Thiên Vương Lorelei, **Icefall Cave**, Trại Nhân Giống 2 Ô (`MQ-27`, `SQ-17`) | Khám phá **Icefall Cave** (giải đố sàn băng trượt và Đá Băng tiến hóa `Glaceon`, song song Seafoam Islands), mở khóa kỹ năng địa hình **`BFS-07 Waterfall` (Vượt Thác)**, leo ngược thác nước sát cánh chiến đấu cùng **Thiên Vương Lorelei** đánh đuổi toán Team Rocket đang săn bắt Pokémon hệ Băng trái phép (thu được Mật khẩu 1 mở Rocket Warehouse & mảnh Bộ **Ice**!). Mở khóa **Trại Nhân Giống 2 Ô (Pokémon Breeding Day Care)** ấp Trứng truyền Egg Moves & IV, cùng Trạm Thiên thạch tặng `Beldum` (`#376 Metagross`)! |",
        "Update Sevii Island 4 BFS-07 Waterfall",
    )

    text = replace_exact(
        text,
        "| **Đảo 7** | **Seven Island** — **Trainer Tower**, Sevault Canyon, **Tanoby Ruins (7 Phòng Chữ Cổ)** | Chinh phục **Trainer Tower** (tháp PvE Time-Attack 8 tầng với 4 thể thức: Single, Double, Knockout, Mixed — bảng xếp hạng MMO trao thưởng vật phẩm tiến hóa & danh hiệu!). Xuống Sevault Canyon giải đố đẩy đá tại **Tanoby Key** để đánh thức bí ẩn **7 Phòng Tanoby Chambers** (nơi xuất hiện chữ cổ Unown — dấu hiệu trực tiếp kết nối với tàn tích Alph của **Season 2 Johto**!). |",
        "| **Đảo 7** | **Seven Island** — **Trainer Tower**, Sevault Canyon, **Tanoby Ruins** (`MQ-29`, `SQ-24`) | Xuống Sevault Canyon giải đố đẩy 7 tảng đá tại **Tanoby Key** (`BFS-06 Strength`) đánh thức **7 Phòng Tanoby Chambers** (chữ cổ Unown nối sang Season 2 Johto) và lặn rãnh biển **Tanoby Trench** (`BFS-08 Dive & Whirlpool` — `SQ-24`). Lên phía Bắc chinh phục **Trainer Tower** (tháp PvE Time-Attack 4 thể thức & đánh bại **Đại Sư Bảo Hộ Sevii** ở `MQ-29`) để nhận **`Giấy Thông Hành Hang Cerulean (Cerulean Cave Permit)`**! |",
        "Update Sevii Island 7 Cerulean Cave Permit",
    )

    text = replace_exact(
        text,
        "3. **Mở cửa Cerulean Cave:** Người canh gác phía Bắc Cerulean City rời đi, mở đường chạm trán **#150 Mewtwo**.",
        "3. **Mở cửa Cerulean Cave (kết hợp `MQ-29`):** Sau khi hoàn thiện Cỗ máy Mạng lưới Ruby–Sapphire (`MQ-28`) và chinh phục **Trainer Tower Seven Island (`MQ-29`)** nhận **`Cerulean Cave Permit`**, người canh gác phía Bắc Cerulean City nhường đường mở cửa vào **`Cerulean Cave` (`MQ-30`)** chạm trán **#150 Mewtwo (`MQ-31`)**.",
        "Update Network Machine unlock #3 Cerulean Cave Permit",
    )

    # Update 21 Cross-Gen Evolutions table: Add Link Cable / Linking Cord for all 9 Trade Evos + Leafeon/Glaceon locations
    old_21_block = """4. **MỞ KHÓA ĐẦY ĐỦ TOÀN BỘ 21 TIẾN HÓA LIÊN THẾ HỆ (CROSS-GEN EVOLUTIONS) TỪ DÒNG KANTO (Chuẩn 100% `pokemon_roster.json`):**

| #ID | Pokémon | Hệ | HP | ATK | DEF | SpA | SpD | SPD | BST | Nội tại (Thường / Ẩn) | Điều kiện Tiến Hóa Liên Thế Hệ (Mở sau Cỗ máy Ruby–Sapphire) |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- | :--- |
| #169 | **Crobat** | Poison / Flying | 85 | 90 | 80 | 70 | 80 | 130 | **535** | Inner Focus, Infiltrator (HA) | Từ Golbat khi Friendship ≥ 160 — SPD 130 cực cơ động |
| #182 | **Bellossom** | Grass | 75 | 80 | 95 | 90 | 100 | 50 | **490** | Chlorophyll, Healer (HA) | Từ Gloom dùng Sun Stone — thuần Grass mượt mà |
| #186 | **Politoed** | Water | 90 | 75 | 75 | 90 | 100 | 70 | **500** | Water Absorb, Damp, Drizzle (HA) | Từ Poliwhirl trao đổi cầm King's Rock — Nội tại Drizzle (HA) gọi Mưa! |
| #196 | **Espeon** | Psychic | 65 | 65 | 60 | 130 | 95 | 110 | **525** | Synchronize, Magic Bounce (HA) | Từ Eevee khi Friendship ≥ 160 vào Ban ngày — SpA 130, SPD 110 |
| #197 | **Umbreon** | Dark | 95 | 65 | 110 | 60 | 130 | 65 | **525** | Synchronize, Inner Focus (HA) | Từ Eevee khi Friendship ≥ 160 vào Ban đêm — Tanker Dark DEF 110 / SpD 130 |
| #208 | **Steelix** | Steel / Ground | 75 | 85 | 200 | 55 | 65 | 30 | **510** | Rock Head, Sturdy, Sheer Force (HA) | Từ Onix trao đổi cầm Metal Coat — DEF 200 cứng nhất toàn game! |
| #212 | **Scizor** | Bug / Steel | 70 | 130 | 100 | 55 | 80 | 65 | **500** | Swarm, Technician, Light Metal (HA) | Từ Scyther trao đổi cầm Metal Coat — ATK 130 + Technician Bullet Punch! |
| #230 | **Kingdra** | Water / Dragon | 75 | 95 | 95 | 95 | 95 | 85 | **540** | Swift Swim, Sniper, Damp (HA) | Từ Seadra trao đổi cầm Dragon Scale — Water/Dragon chỉ yếu Dragon & Fairy |
| #233 | **Porygon2** | Normal | 85 | 80 | 90 | 105 | 95 | 60 | **515** | Trace, Download, Analytic (HA) | Từ Porygon trao đổi cầm Up-Grade (thưởng Silph Co./Rocket Warehouse) |
| #242 | **Blissey** | Normal | 255 | 10 | 10 | 75 | 135 | 55 | **540** | Natural Cure, Serene Grace, Healer (HA) | Từ Chansey khi Friendship ≥ 160 — HP 255 cao nhất lịch sử Pokémon! |
| #462 | **Magnezone** | Electric / Steel | 70 | 70 | 115 | 130 | 90 | 60 | **535** | Magnet Pull, Sturdy, Analytic (HA) | Từ Magneton lên cấp tại Power Plant (từ trường đặc biệt) — SpA 130 |
| #464 | **Rhyperior** | Ground / Rock | 115 | 140 | 130 | 55 | 55 | 40 | **535** | Lightning Rod, Solid Rock, Reckless (HA) | Từ Rhydon trao đổi cầm Protector — ATK 140, DEF 130 + Solid Rock |
| #465 | **Tangrowth** | Grass | 100 | 100 | 125 | 110 | 50 | 50 | **535** | Chlorophyll, Leaf Guard, Regenerator (HA) | Từ Tangela lên cấp khi biết chiêu Ancient Power — BST 535 |
| #466 | **Electivire** | Electric | 75 | 123 | 67 | 95 | 85 | 95 | **540** | Motor Drive, Vital Spirit (HA) | Từ Electabuzz trao đổi cầm Electirizer — ATK 123 + Motor Drive |
| #467 | **Magmortar** | Fire | 75 | 95 | 67 | 125 | 95 | 83 | **540** | Flame Body, Vital Spirit (HA) | Từ Magmar trao đổi cầm Magmarizer — SpA 125 + Flame Body |
| #470 | **Leafeon** | Grass | 65 | 110 | 130 | 60 | 65 | 95 | **525** | Leaf Guard, Chlorophyll (HA) | Từ Eevee dùng Leaf Stone / lên cấp gần Đá Rêu (Berry Forest) — ATK 110, DEF 130 |
| #471 | **Glaceon** | Ice | 65 | 60 | 110 | 130 | 95 | 65 | **525** | Snow Cloak, Ice Body (HA) | Từ Eevee dùng Ice Stone / lên cấp gần Đá Băng (Icefall Cave) — SpA 130 |
| #474 | **Porygon-Z** | Normal | 85 | 80 | 70 | 135 | 75 | 90 | **535** | Adaptability, Download, Analytic (HA) | Từ Porygon2 trao đổi cầm Dubious Disc — Pháo đài SpA 135 + Adaptability! |
| #700 | **Sylveon** | Fairy | 95 | 65 | 65 | 110 | 130 | 60 | **525** | Cute Charm, Pixilate (HA) | Từ Eevee biết chiêu hệ Fairy với Affection/Friendship cao — Fairy SpA 110, SpD 130 |
| #900 | **Kleavor** | Bug / Rock | 70 | 135 | 95 | 45 | 70 | 85 | **500** | Swarm, Sheer Force, Sharpness (HA) | Từ Scyther dùng Black Augurite (nhặt tại Mt. Ember/Sevault Canyon) — Bug/Rock ATK 135 |
| #979 | **Annihilape** | Fighting / Ghost | 110 | 115 | 80 | 50 | 90 | 90 | **535** | Vital Spirit, Inner Focus, Defiant (HA) | Từ Primeape sau khi sử dụng Rage Fist 20 lần — Fighting/Ghost BST 535 siêu mạnh! |"""

    superstars_rows = "\n".join([
        fmt_superstar_row(248, None, "Bắt `Larvitar` tại **Sevault Canyon (Seven Island)**; săn **Alpha Tyranitar** trong Bão Cát tại Động Rồng Victory Road (`SQ-27`) & Raid 6★ Hẻm Núi."),
        fmt_superstar_row(282, None, "Bắt `Ralts` trong thời tiết **Sương Mù** tại **Bond Bridge & Berry Forest (Three Island)**; săn **Alpha Gardevoir** tại Đền Thờ Sóng Ba Động (`SQ-28`) & Raid 5★."),
        fmt_superstar_row(359, None, "Săn trong sự kiện Cảnh báo Thiên tai tại **Mt. Ember Foothills (One Island)** & Ban đêm (`20:00–05:59`) tại **Sevault Canyon / Lost Cave (`SQ-25`)** & Raid 5★."),
        fmt_superstar_row(376, None, "Nhận quà tặng `Beldum` tại **Trạm Thiên thạch Four Island** (sau Hall of Fame); săn **Alpha Metagross** tại **Mt. Moon Crater Core (`SQ-26`)** & Raid 6★ Pháo Đài Thép (`Capture Rate = 3`)."),
        fmt_superstar_row(445, None, "Bắt `Gible` trong hang **Sevault Canyon Cave (Seven Island)** dưới **Bão Cát**; săn **Alpha Garchomp** cùng Tyranitar tại **Động Rồng Victory Road (`SQ-27`)** & Raid 6★ Hang Rồng Cát."),
        fmt_superstar_row(448, None, "Nhận Trứng `Riolu` từ **Fighting Dojo Rematch (Saffron)** (tiến hóa Ban ngày `06:00–17:59`, `Friendship ≥ 160`); săn tại **Cape Brink Highland (Two Island)**, **Đền Sóng Ba Động (`SQ-28`)** & Raid 5★."),
        fmt_superstar_row(658, None, "Nhận `Froakie` từ **Fuchsia Gym Rematch (Koga / Janine)**; săn trực tiếp trong **Mưa Đêm** tại **Outcast Island (Six Island)**, **Đền Sóng Ba Động (`SQ-28`)** & Raid 6★ Đền Nhẫn Giả."),
        fmt_superstar_row(778, "**Mimikyu** *(Dạng chuẩn `Mimikyu Disguised`)*", "Săn vào **Ban đêm (`20:00–05:59`)** tại **Pokémon Tower Lavender** & **Lost Cave Five Island (`SQ-25`)**, xuất hiện hộ vệ trong World Raid **`WE-03`** & Raid 5★ Bóng Ma."),
        fmt_superstar_row(887, None, "Bắt `Dreepy` vào **Ban đêm có Sương Mù** tại **Ruin Valley / Altering Cave (Six Island)**; săn **Alpha Dragapult** (SPD 142!) tại **Đền Sóng Ba Động (`SQ-28`)** & Raid 6★ Đảo Bóng Đêm."),
    ])

    new_21_and_9_block = f"""4. **MỞ KHÓA ĐẦY ĐỦ TOÀN BỘ 21 TIẾN HÓA LIÊN THẾ HỆ (CROSS-GEN EVOLUTIONS) TỪ DÒNG KANTO & CƠ CHẾ `LINK CABLE / LINKING CORD` (`SQ-18` — Chuẩn 100% `pokemon_roster.json`):**

> **Cơ chế Tiến hóa Đơn chơi (`Link Cable / Linking Cord` — Đồng bộ `02` & `06`):** Để người chơi solo/offline vẫn hoàn thành trọn vẹn 181/181 Expansion Pokédex, toàn bộ **9 loài Tiến hóa Trao đổi** dưới đây đều hỗ trợ song song **Trao đổi trực tuyến (Trade)** HOẶC sử dụng trực tiếp vật phẩm **`Link Cable / Linking Cord` (Dây Liên Kết)** khi Pokémon đang giữ đúng đạo cụ tương ứng (mua tại Celadon Department Store Tầng 4, Battle Tower hoặc nhận thưởng từ `SQ-18`).

| #ID | Pokémon | Hệ | HP | ATK | DEF | SpA | SpD | SPD | BST | Nội tại (Thường / Ẩn) | Điều kiện Tiến Hóa Liên Thế Hệ (Mở sau Hall of Fame / `SQ-18`) |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- | :--- |
| #169 | **Crobat** | Poison / Flying | 85 | 90 | 80 | 70 | 80 | 130 | **535** | Inner Focus, Infiltrator (HA) | Từ Golbat khi `Friendship ≥ 160` — SPD 130 cực cơ động |
| #182 | **Bellossom** | Grass | 75 | 80 | 95 | 90 | 100 | 50 | **490** | Chlorophyll, Healer (HA) | Từ Gloom dùng `Sun Stone` — thuần Grass mượt mà |
| #186 | **Politoed** | Water | 90 | 75 | 75 | 90 | 100 | 70 | **500** | Water Absorb, Damp, Drizzle (HA) | Từ Poliwhirl cầm `King's Rock` + **Trao đổi hoặc dùng `Link Cable / Linking Cord`** — Nội tại Drizzle (HA) gọi Mưa! |
| #196 | **Espeon** | Psychic | 65 | 65 | 60 | 130 | 95 | 110 | **525** | Synchronize, Magic Bounce (HA) | Từ Eevee khi `Friendship ≥ 160` vào Ban ngày (`06:00–17:59`) — SpA 130, SPD 110 |
| #197 | **Umbreon** | Dark | 95 | 65 | 110 | 60 | 130 | 65 | **525** | Synchronize, Inner Focus (HA) | Từ Eevee khi `Friendship ≥ 160` vào Ban đêm (`20:00–05:59`) — Tanker Dark DEF 110 / SpD 130 |
| #208 | **Steelix** | Steel / Ground | 75 | 85 | 200 | 55 | 65 | 30 | **510** | Rock Head, Sturdy, Sheer Force (HA) | Từ Onix cầm `Metal Coat` + **Trao đổi hoặc dùng `Link Cable / Linking Cord`** — DEF 200 cứng nhất toàn game! |
| #212 | **Scizor** | Bug / Steel | 70 | 130 | 100 | 55 | 80 | 65 | **500** | Swarm, Technician, Light Metal (HA) | Từ Scyther cầm `Metal Coat` + **Trao đổi hoặc dùng `Link Cable / Linking Cord`** — ATK 130 + Technician Bullet Punch! |
| #230 | **Kingdra** | Water / Dragon | 75 | 95 | 95 | 95 | 95 | 85 | **540** | Swift Swim, Sniper, Damp (HA) | Từ Seadra cầm `Dragon Scale` + **Trao đổi hoặc dùng `Link Cable / Linking Cord`** — Water/Dragon chỉ yếu Dragon & Fairy |
| #233 | **Porygon2** | Normal | 85 | 80 | 90 | 105 | 95 | 60 | **515** | Trace, Download, Analytic (HA) | Từ Porygon cầm `Up-Grade` (Silph Co./Rocket Warehouse) + **Trao đổi hoặc dùng `Link Cable / Linking Cord`** |
| #242 | **Blissey** | Normal | 255 | 10 | 10 | 75 | 135 | 55 | **540** | Natural Cure, Serene Grace, Healer (HA) | Từ Chansey khi `Friendship ≥ 160` — HP 255 cao nhất lịch sử Pokémon! |
| #462 | **Magnezone** | Electric / Steel | 70 | 70 | 115 | 130 | 90 | 60 | **535** | Magnet Pull, Sturdy, Analytic (HA) | Từ Magneton lên cấp tại **Power Plant** (từ trường đặc biệt — `SQ-23`) hoặc dùng `Thunder Stone` — SpA 130 |
| #464 | **Rhyperior** | Ground / Rock | 115 | 140 | 130 | 55 | 55 | 40 | **535** | Lightning Rod, Solid Rock, Reckless (HA) | Từ Rhydon cầm `Protector` + **Trao đổi hoặc dùng `Link Cable / Linking Cord`** — ATK 140, DEF 130 + Solid Rock |
| #465 | **Tangrowth** | Grass | 100 | 100 | 125 | 110 | 50 | 50 | **535** | Chlorophyll, Leaf Guard, Regenerator (HA) | Từ Tangela lên cấp khi biết chiêu `Ancient Power` — BST 535 |
| #466 | **Electivire** | Electric | 75 | 123 | 67 | 95 | 85 | 95 | **540** | Motor Drive, Vital Spirit (HA) | Từ Electabuzz cầm `Electirizer` + **Trao đổi hoặc dùng `Link Cable / Linking Cord`** — ATK 123 + Motor Drive |
| #467 | **Magmortar** | Fire | 75 | 95 | 67 | 125 | 95 | 83 | **540** | Flame Body, Vital Spirit (HA) | Từ Magmar cầm `Magmarizer` + **Trao đổi hoặc dùng `Link Cable / Linking Cord`** — SpA 125 + Flame Body |
| #470 | **Leafeon** | Grass | 65 | 110 | 130 | 60 | 65 | 95 | **525** | Leaf Guard, Chlorophyll (HA) | Từ Eevee dùng `Leaf Stone` hoặc lên cấp gần **Tảng Đá Rêu (Moss Rock)** tại **Viridian Forest** hoặc **Berry Forest** — ATK 110, DEF 130 |
| #471 | **Glaceon** | Ice | 65 | 60 | 110 | 130 | 95 | 65 | **525** | Snow Cloak, Ice Body (HA) | Từ Eevee dùng `Ice Stone` hoặc lên cấp gần **Tảng Đá Băng (Ice Rock)** tại **Seafoam Islands** hoặc **Icefall Cave** — SpA 130 |
| #474 | **Porygon-Z** | Normal | 85 | 80 | 70 | 135 | 75 | 90 | **535** | Adaptability, Download, Analytic (HA) | Từ Porygon2 cầm `Dubious Disc` + **Trao đổi hoặc dùng `Link Cable / Linking Cord`** — Pháo đài SpA 135 + Adaptability! |
| #700 | **Sylveon** | Fairy | 95 | 65 | 65 | 110 | 130 | 60 | **525** | Cute Charm, Pixilate (HA) | Từ Eevee biết chiêu hệ Fairy với `Affection ≥ 2` / `Friendship ≥ 160` — Fairy SpA 110, SpD 130 |
| #900 | **Kleavor** | Bug / Rock | 70 | 135 | 95 | 45 | 70 | 85 | **500** | Swarm, Sheer Force, Sharpness (HA) | Từ Scyther dùng `Black Augurite` (nhặt tại Rừng nguyên sinh Viridian `SQ-19`, Mt. Ember hoặc Sevault Canyon) — Bug/Rock ATK 135 |
| #979 | **Annihilape** | Fighting / Ghost | 110 | 115 | 80 | 50 | 90 | 90 | **535** | Vital Spirit, Inner Focus, Defiant (HA) | Từ Primeape sau khi sử dụng `Rage Fist` 20 lần (`SQ-20`) — Fighting/Ghost BST 535 siêu mạnh! |

##### 9 Siêu Sao Mở Rộng Đa Thế Hệ (Expansion Superstars trong Roster 181 — Chuẩn 100% `pokemon_roster.json`)

Bên cạnh 151 loài Kanto gốc và 21 Tiến hóa Liên thế hệ, gói mở rộng **Expansion Pokédex (181 loài)** tích hợp tròn **9 Siêu sao Đa thế hệ** được săn tìm qua chuỗi nhiệm vụ Hậu truyện Quần đảo Sevii (`SQ-25` → `SQ-28`), Thời tiết đặc biệt và Raid Den 5★–6★ (đồng bộ 100% với `02_quests_and_events.md` và `06_pokedex_121_181.md`):

| #ID | Pokémon | Hệ | HP | ATK | DEF | SpA | SpD | SPD | BST | Nội tại (Thường / Ẩn) | Khắc Hệ Phòng Thủ | Địa Điểm & Sự Kiện Săn Hậu Truyện Kanto–Sevii (`02` & `06`) |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- | :--- | :--- |
{superstars_rows}"""

    text = replace_exact(
        text,
        old_21_block,
        new_21_and_9_block,
        "Update 21 Cross-Gen (Link Cable + Leafeon) and add 9 Expansion Superstars",
    )

    # Update Sevii BFS & Move Tutor table (L1659-1666)
    text = replace_exact(
        text,
        """#### Bảng HM & Move Tutor Quần Đảo Sevii (Chuẩn `moves_database.json`)
| Mã | Chiêu thức | Hệ | Phân loại | Power | Accuracy | PP | Mô tả & Cách nhận |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: | :--- |
| **HM06** | **Rock Smash** | Fighting (Giác Đấu) | Physical (Vật lý) | 40 | 100% | 15 | Nhận tại Suối nước nóng Ember Spa (One Island) — đập vỡ tảng đá nứt trên Mt. Ember mở lối tìm Ruby và chạm trán Moltres. |
| **HM07** | **Waterfall** | Water (Nước) | Physical (Vật lý) | 80 | 100% | 15 | Nhặt trong Hang băng Icefall Cave (Four Island) — leo ngược thác nước hỗ trợ Lorelei và mở lối khám phá vùng mở rộng Season 2 Johto. |
| **TUTOR-G** | **Frenzy Plant** | Grass (Cỏ) | Special (Đặc biệt) | 150 | 90% | 5 | Học tại Cape Brink (Two Island) dành riêng cho `#003 Venusaur` (Friendship tối đa) — đại chiêu Grass Special Power 150. |
| **TUTOR-F** | **Blast Burn** | Fire (Lửa) | Special (Đặc biệt) | 150 | 90% | 5 | Học tại Cape Brink (Two Island) dành riêng cho `#006 Charizard` (Friendship tối đa) — đại chiêu Fire Special Power 150. |
| **TUTOR-W** | **Hydro Cannon** | Water (Nước) | Special (Đặc biệt) | 150 | 90% | 5 | Học tại Cape Brink (Two Island) dành riêng cho `#009 Blastoise` (Friendship tối đa) — đại chiêu Water Special Power 150. |""",
        f"""#### Bảng Kỹ Năng Địa Hình (`BFS`), TM Hậu Truyện & Move Tutor Quần Đảo Sevii (Chuẩn `07` & `moves_database.json`)
| Mã | Chiêu thức | Hệ | Phân loại | Power | Accuracy | PP | Mô tả & Cách nhận |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: | :--- |
{fmt_move_row("BFS-03 (Nâng cấp)", "Rock Smash", "Mở khóa cơ bản tại **Mt. Moon** sau Gym 1 (`MQ-05`); nâng cấp phá đá bazan/magma tại **Suối nước nóng Ember Spa (One Island — `MQ-25`)** mở lối tìm Ruby và chạm trán Moltres.")}
{fmt_move_row("BFS-07", "Waterfall", "Kỹ năng Địa hình Đồng hành mở khóa trong **Icefall Cave (Four Island — `MQ-27`)** & tuyến Thác Bạc Route 22–23 — leo ngược thác nước hỗ trợ Lorelei, lấy `TM47`/`TM48` và mở lối Season 2 Johto.")}
{fmt_move_row("BFS-08", "Dive", "Kỹ năng Địa hình Đồng hành hoàn thiện tại **Berry Forest (`MQ-26`) & Tanoby Trench (`SQ-24`)** (kèm **`Whirlpool`** và nhánh **`Dig`**) — lặn sâu xuống rãnh biển Kanto–Sevii lấy `TM43`/`TM49` & kho báu san hô Kingdra.")}
{fmt_move_row("TM47", "Leech Life", "Rương bí mật **Hang Cerulean Tầng B1** sau thác nước (cần `BFS-05 Surf` + `BFS-07 Waterfall`) — đòn Bug Physical hút 50% sát thương thành HP.")}
{fmt_move_row("TM51–TM60", "Moonblast", "Nhóm 10 TM Endgame mở khóa từ **Co-op Raid 4★–5★ & Battle Tower** (`TM51 Swords Dance`, `TM52 Nasty Plot`, `TM53 Stealth Rock`, `TM54 U Turn`, `TM55 Close Combat`, `TM56 Body Press`, `TM57 Trick Room`, `TM58 Knock Off`, `TM59 Draco Meteor`, `TM60 Moonblast` — chỉ số hiển thị của `TM60 Moonblast`).")}
{fmt_move_row("TUTOR-G", "Frenzy Plant", "Học tại Cape Brink (Two Island) dành riêng cho `#003 Venusaur` (Friendship tối đa) — đại chiêu Grass Special Power 150.")}
{fmt_move_row("TUTOR-F", "Blast Burn", "Học tại Cape Brink (Two Island) dành riêng cho `#006 Charizard` (Friendship tối đa) — đại chiêu Fire Special Power 150.")}
{fmt_move_row("TUTOR-W", "Hydro Cannon", "Học tại Cape Brink (Two Island) dành riêng cho `#009 Blastoise` (Friendship tối đa) — đại chiêu Water Special Power 150.")}""",
        "Update Sevii BFS/TM/Tutor table",
    )

    # Update Hypno Berry Forest to explain Canon Lv.30 vs MQ-26 Alpha Lv.65
    text = replace_exact(
        text,
        """#### Trận Phụ 10.1A — Giải Cứu Bé Lostelle khỏi #097 Hypno (Berry Forest — Three Island)""",
        """#### Trận Phụ 10.1A — Giải Cứu Bé Lostelle khỏi #097 Hypno (Berry Forest — Three Island — Canon Story Lv.30 / `MQ-26` Post-Game Alpha Lv.65)""",
        "Clarify Hypno Canon Lv.30 vs MQ-26 Alpha Lv.65 heading",
    )

    text = replace_exact(
        text,
        "- **Phần thưởng chiến thắng:** Giải cứu bé **Lostelle** trở về Two Island nhận **`Moon Stone`** và mở mạch sự kiện Quần đảo Sevii!",
        "- **Ghi chú Chế độ Post-Game (`02 MQ-26`):** Nếu người chơi thực hiện tuyến Sevii sau Hall of Fame ở Chế độ Thử thách MMO (`MQ-26`), `#097 Hypno` xuất hiện dưới dạng **Alpha Hypno Lv.65** cầm `Lum Berry` với bộ chiêu nâng cấp `Psychic / Hypnosis / Focus Blast / Nasty Plot` (giữ nguyên 100% chỉ số gốc BST 483 và điểm yếu `Bug / Ghost / Dark ×2`).\n- **Phần thưởng chiến thắng:** Giải cứu bé **Lostelle** trở về Two Island nhận **`Moon Stone`**, **`Soothe Bell`**, mở hoàn thiện nhánh **`BFS-08 Dive / Dig (kèm Whirlpool)`** và nguyên liệu **Bộ Fairy / Grass**!",
        "Add Hypno Alpha Lv.65 scaling note & BFS-08 reward",
    )

    # =========================================================================
    # 19. SECTION 10.2: LEGENDARY BIRDS — 12P WORLD RAID WE-02 (Lv.80, HP x45)
    # =========================================================================
    text = replace_exact(
        text,
        """#### 10.2. Săn Bộ Ba Chim Huyền Thoại Kanto (Legendary Birds — Solo Capture & Weekly Raid)

Ba vị thần thời tiết cổ đại bảo hộ sự cân bằng khí hậu của lục địa Kanto và Quần đảo Sevii đều có thể thu phục **1 lần duy nhất ở Chế độ Solo Canon Capture (Lv.50)** và khiêu chiến hàng tuần ở **Chế độ Co-op Raid 4 Người (Lv.70)**:""",
        """#### 10.2. Săn Bộ Ba Chim Huyền Thoại Kanto (Legendary Birds — Solo Capture & World Co-op Raid 12P `WE-02`)

Ba vị thần thời tiết cổ đại bảo hộ sự cân bằng khí hậu của lục địa Kanto và Quần đảo Sevii đều có thể thu phục **1 lần duy nhất ở Chế độ Solo Canon Capture (Lv.50 — `SQ-21`, `SQ-14`, `SQ-22`)** và khiêu chiến hàng tuần ở **Chế độ World Co-op Raid 12 Người (`WE-02` — 3 Tổ Đội 4P Liên Kết, hỗ trợ scale 4P, Boss Lv.80, HP ×45)** luân phiên Tuần 1 Articuno → Tuần 2 Zapdos → Tuần 3 Moltres → Tuần 4 Tam Điểu Liên Hoàn:""",
        "Update 10.2 Legendary Birds 12P WE-02 intro",
    )

    text = replace_exact(
        text,
        "trong Co-op Raid Lv.70 bổ sung Blizzard & Roost dưới mưa đá Hail.",
        "trong World Raid 12P `WE-02` (Lv.80, HP ×45) dùng Nội tại Ẩn `Snow Cloak` cùng bộ chiêu `Blizzard / Hurricane / Freeze Dry / Aurora Veil` dưới thời tiết `Snowscape`.",
        "Update Articuno Raid desc",
    )
    text = replace_exact(
        text,
        "  - **Chế độ Weekly Co-op Raid (4 Người — Lv.70):** Articuno triệu hồi Bão tuyết vĩnh viễn khiến `Blizzard` trúng 100% cả đội; đội hình 4 người cần 1 Tanker Fire/Steel chống băng và 3 DPS dùng `Stone Edge`/`Rock Slide` (×4) phá Khiên Băng.",
        "  - **Chế độ World Co-op Raid `WE-02` (12 Người `3×4P`, scale `4P` — Lv.80, HP ×45):** Articuno (`Snow Cloak`) kích hoạt **`Snowscape`** (+50% DEF hệ Ice, `Blizzard` trúng 100%) + **`Aurora Veil`**; các tổ đội cần `Brick Break` phá màn chắn, chiêu đổi thời tiết và DPS Rock (`Stone Edge`/`Rock Slide` ×4) áp đảo.",
        "Update Articuno 12P WE-02 strategy",
    )

    text = replace_exact(
        text,
        "  - **Chế độ Weekly Co-op Raid (4 Người — Lv.70):** Trường điện cao áp tại Power Plant gây Giông sét khiến `Thunder` chính xác 100%; tổ đội phối hợp `Ice Beam` và `Rock Slide` phá giáp.",
        "  - **Chế độ World Co-op Raid `WE-02` (12 Người `3×4P`, scale `4P` — Lv.80, HP ×45):** Zapdos (`Static`, bộ chiêu `Thunder / Hurricane / Heat Wave / Roost`) gọi `Rain Dance` giúp `Thunder` & `Hurricane` trúng 100%; chú ý `Heat Wave` khắc ngược hệ Ice — ưu tiên hệ Rock SpD cao (như `Tyranitar` trong Bão Cát) phối hợp đổi thời tiết.",
        "Update Zapdos 12P WE-02 strategy",
    )

    text = replace_exact(
        text,
        "trong Co-op Raid Lv.70 kích hoạt Sunny Day + Air Slash + Roost.",
        "trong World Raid 12P `WE-02` (Lv.80, HP ×45) dùng Nội tại Ẩn `Flame Body` cùng bộ chiêu `Fire Blast / Hurricane / Solar Beam / Roost` dưới thời tiết `Sunny Day`.",
        "Update Moltres Raid desc",
    )
    text = replace_exact(
        text,
        "  - **Chế độ Weekly Co-op Raid (4 Người — Lv.70):** Nắng gắt trên miệng núi lửa Mt. Ember nhân 1.5× sát thương Fire và giảm Water còn 0.5× — bắt buộc tổ đội dùng chiêu **Rock (`Stone Edge`/`Rock Slide` ×4)** hoặc đổi thời tiết sang Rain (`Rain Dance`/`Drizzle Politoed`)!",
        "  - **Chế độ World Co-op Raid `WE-02` (12 Người `3×4P`, scale `4P` — Lv.80, HP ×45):** Moltres (`Flame Body`) triệu hồi `Sunny Day` nhân 1.5× `Fire Blast` và bắn tức thì `Solar Beam` khắc Water/Rock — các tổ đội cần phối hợp đổi thời tiết (`Sandstorm`/`Rain Dance`) và dồn hỏa lực **Rock (`Stone Edge`/`Rock Slide` ×4)**!",
        "Update Moltres 12P WE-02 strategy",
    )

    # =========================================================================
    # 20. SECTION 10.3: MEWTWO SOLO + 12P WORLD RAID WE-01 (Lv.85, HP x60/x22) + NEW 10.3C (WE-03 & WE-04)
    # =========================================================================
    old_10_3 = """#### 10.3. Cerulean Cave & Đỉnh Cao `#150 Mewtwo` (Solo Boss & Co-op 4-Player Raid)

- **Bối cảnh & Lối vào:** Hang động bị phong ấn phía Tây Bắc Cerulean City (bơi bằng `Surf` từ cầu Nugget vòng sang trái), nơi tập trung những Pokémon hoang dã mạnh nhất lục địa Kanto (Lv.55–70: `#042 Golbat`, `#064 Kadabra`, `#065 Alakazam`, `#082 Magneton`, `#101 Electrode`, `#112 Rhydon`, `#113 Chansey`, `#132 Ditto`, `#067 Machoke`, `#047 Parasect`).
- **Sâu thẳm Tầng B1F:** Vượt qua 3 tầng mê cung chằng chịt đòi hỏi cả `Surf` và `Rock Smash`, nhân vật chính đặt chân tới hòn đảo đá cô độc giữa dòng sông ngầm — nơi **`#150 Mewtwo`** đang lơ lửng trong im lặng sau khi phá hủy Pokémon Mansion trên đảo Cinnabar. Trong MMO, khi tương tác với Mewtwo, người chơi chọn giữa **Solo Canon Capture (Lv.70)** để hoàn tất cốt truyện và bắt giữ, hoặc **Co-op 4-Player World Raid: Mewtwo Awakened (Lv.80)** sau khi đã hoàn thành trận Solo."""

    new_10_3 = """#### 10.3. Cerulean Cave, Đỉnh Cao `#150 Mewtwo` (`MQ-30`, `MQ-31`, `WE-01`) & Các World Co-op Raid Kanto (`WE-03`, `WE-04`)

- **Bối cảnh & Điều kiện Mở cửa (`MQ-30`):** Hang động bị phong ấn phía Tây Bắc Cerulean City (bơi bằng **`BFS-05 Surf`** từ cầu Nugget vòng sang trái và xuất trình **`Cerulean Cave Permit`** nhận từ **Trainer Tower Seven Island `MQ-29`** sau khi hoàn tất Cỗ máy Mạng lưới Ruby–Sapphire `MQ-28`), nơi tập trung những Pokémon hoang dã mạnh nhất lục địa Kanto (Lv.55–72: `#042 Golbat`, `#064 Kadabra`, `#065 Alakazam`, `#082 Magneton`, `#101 Electrode`, `#112 Rhydon`, `#113 Chansey`, `#132 Ditto`, `#067 Machoke`, `#047 Parasect`).
- **Sâu thẳm Tầng B1F (`MQ-31` & `WE-01`):** Vượt qua 3 tầng mê cung đòi hỏi phối hợp **`BFS-02 Flash`**, **`BFS-03 Rock Smash`**, **`BFS-05 Surf`**, **`BFS-06 Strength`** và **`BFS-07 Waterfall`** (nhặt **`TM47 Leech Life`** sau thác tầng B1), nhân vật chính đặt chân tới Tế Đàn Ngoại Cảm giữa dòng sông ngầm — nơi **`#150 Mewtwo`** đang lơ lửng trong im lặng sau bi kịch Pokémon Mansion. Tại đây mở ra **Solo Canon Capture (Lv.70 — `MQ-31`)** và sau khi hoàn tất mở khóa **World Co-op Raid 12 Người `WE-01`: Mewtwo Giáp & Cuồng Nộ (Lv.85 — 3 Tổ Đội 4P Liên Kết, hỗ trợ scale 4P)**."""

    text = replace_exact(text, old_10_3, new_10_3, "Update 10.3 Cerulean Cave intro")

    text = replace_exact(
        text,
        "- **Phần thưởng chiến thắng:** Sở hữu **#150 Mewtwo** (1 lần duy nhất/tài khoản) + Danh hiệu **'Người Chế Ngự Huyền Thoại'** + Mở khóa chế độ **Weekly Co-op Raid: Mewtwo Awakened (Lv.80)**!",
        "- **Phần thưởng chiến thắng (`MQ-31`):** Sở hữu **#150 Mewtwo** Lv.70 (1 lần duy nhất/tài khoản, cam kết ≥3 IV 31) + Danh hiệu **'Kẻ Khai Phá Tâm Linh'** + Mảnh Áo Choàng Ngoại Cảm cho **Bộ Psychic — *Bộ Tiên Tri Tinh Tú (Astral Seer Robes)*** + Mở khóa **World Co-op Raid 12P `WE-01`: Mewtwo Giáp & Cuồng Nộ (Lv.85)**!",
        "Update Mewtwo Solo reward",
    )

    old_mewtwo_raid = """#### ĐỈNH CAO MMO CO-OP RAID 4 NGƯỜI (10.3B — WEEKLY WORLD BOSS) — MEWTWO AWAKENED (LV.80)

| STT | #ID | Pokémon | Lv | Hệ | Nội tại | Vật phẩm | HP | ATK | DEF | SpA | SpD | SPD | BST | Điểm yếu Hệ |
| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | #150 | **Mewtwo** | Lv.80 | Psychic | Unnerve | Raid Aura Core (HP Boss ×12, Ngăn cả 4 người chơi ăn Berry nhờ Unnerve) | 106 | 110 | 90 | 154 | 90 | 130 | **680** | ×2: Bug, Ghost, Dark |

**Chi tiết Bộ Chiêu Thức & Vai Trò Chiến Thuật (Chuẩn `moves_database.json`):**

| Pokémon (Lv) | Chiêu 1 | Chiêu 2 | Chiêu 3 | Chiêu 4 | Vai trò & Cách hóa giải |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Mewtwo** (Lv.80) | **Psystrike** (Psychic / Special, Pow 100, Acc 100%, PP 10) | **Aura Sphere** (Fighting / Special, Pow 80, Acc —, PP 20) | **Shadow Ball** (Ghost / Special, Pow 80, Acc 100%, PP 15) | **Calm Mind** (Psychic / Status, Pow —, Acc —, PP 20) | Boss Raid 3 Pha: Pha 1 (100%–70% HP) dựng Khiên Barrier + Calm Mind; Pha 2 (70%–35% HP) phóng Sóng Tâm Linh Psystrike diện rộng và xóa buff toàn đội; Pha 3 (<35% HP) Bạo phát Aura Sphere + Shadow Ball liên hoàn! |

- **Hiệu ứng Nội tại trong trận:** **Unnerve**: Ngăn Pokémon đối thủ ăn Berry đang cầm.
- **Phân tích Chiến thuật & Khắc hệ:** **Thiết kế Chiến thuật Tổ đội 4 Người (Tank / Support / 2 DPS):**
  - **Vai trò Support (1 Người):** Dùng **`#242 Blissey`** (`Light Screen` + `Heal Pulse`/`Helping Hand`) hoặc **`#197 Umbreon`** (`Snarl` giảm SpA Boss mỗi lượt + `Taunt` chặn `Calm Mind`!).
  - **Vai trò Phá Khiên & DPS (3 Người):** Phối hợp **`#212 Scizor`** (`X-Scissor`/`U-turn` Bug ×2), **`#248 Tyranitar`** (`Crunch` Dark ×2, né Aura Sphere bằng bảo kê), **`#094 Gengar`** / **`#979 Annihilape`** (`Shadow Ball`/`Rage Fist` Ghost ×2 — miễn nhiễm Aura Sphere Fighting ×0!) để đánh vỡ lớp Khiên Tâm Linh trước khi Boss tích đủ 3 bậc `Calm Mind`.
- **Phần thưởng chiến thắng:** Rương Raid Hàng tuần: **Ability Patch** (mở khóa Hidden Ability), **Gold Bottle Cap** (tối ưu IV 31), **Mewtwo Energy Shards** (đổi trang phục & khung avatar Huyền thoại), 25.000 Pokédollar."""

    new_mewtwo_and_we03_we04 = f"""#### ĐỈNH CAO WORLD CO-OP RAID 12 NGƯỜI (10.3B — `WE-01` WEEKLY WORLD BOSS) — MEWTWO GIÁP & CUỒNG NỘ (LV.85)

- **Quy mô & Lịch trình (`02 WE-01`):** **12 Người chơi (3 Tổ Đội 4P Liên Kết, hỗ trợ scale xuống 4P)**; Thứ 7 & Chủ Nhật `20:00–21:30` (tối đa nhận thưởng lớn 2 lần/tuần; giới hạn 15 phút).

| STT | #ID | Pokémon | Lv | Hệ | Nội tại | Vật phẩm / Quy mô Raid | HP | ATK | DEF | SpA | SpD | SPD | BST | Điểm yếu Hệ |
| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
{fmt_boss_stat_row(1, 150, 85, "Unnerve", "Armored & Berserk Raid Core (HP Boss ×60 cho 12P / ×22 cho 4P; Unnerve ngăn toàn đội ăn Berry)")}
{fmt_boss_stat_row(2, 65, 75, "Magic Guard", "Phân Thân Hỗ Trợ Pha 2 (Triệu hồi 2 con ở mốc 65% HP)")}

**Chi tiết Bộ Chiêu Thức & Vai Trò Chiến Thuật (Chuẩn `moves_database.json`):**

| Pokémon (Lv) | Chiêu 1 | Chiêu 2 | Chiêu 3 | Chiêu 4 | Vai trò & Cách hóa giải |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Mewtwo** (Lv.85) | {fmt_move_inline("Psystrike")} | {fmt_move_inline("Aura Sphere")} | {fmt_move_inline("Shadow Ball")} | {fmt_move_inline("Recover")} | **Boss Raid 3 Pha chuẩn `WE-01`:** Pha 1 (100%→65% HP — Giáp Ức Chế giảm 40% sát thương Vật lý, tăng 25% sát thương nhận từ Special Ghost/Dark); Pha 2 (65%→30% HP — Vỡ Giáp, dựng 8 Thanh Khiên Ngoại Cảm + triệu hồi 2 Phân thân `Alakazam` Lv.75, buộc phá trong 4 lượt tránh `Psystrike` toàn sân); Pha 3 (30%→0% HP — Cuồng Nộ tự tăng +1 SpA/+1 SPD, `Recover` bị giới hạn 5% Raid HP & chặn bằng `TM28 Taunt`). |
| **Alakazam** (Lv.75) | {fmt_move_inline("Psychic")} | {fmt_move_inline("Reflect")} | {fmt_move_inline("Light Screen")} | {fmt_move_inline("Recover")} | Dựng tường `Reflect`/`Light Screen` bảo vệ Mewtwo trong Pha 2 — cần dồn sát thương hạ gấp bằng đòn Physical Bug/Dark/Ghost! |

- **Hiệu ứng Nội tại trong trận:** **Unnerve**: Ngăn toàn đội Raid ăn Berry hồi máu; **Magic Guard**: Miễn nhiễm sát thương gián tiếp (Độc/Bỏng/Bẫy sân).
- **Phân tích Chiến thuật 3 Tổ Đội 4P Liên Kết (Tank / Support / DPS):**
  - **Tổ Đội Hỗ Trợ & Khống Chế:** Dùng **`#242 Blissey`** (`Light Screen` + hồi phục) hoặc **`#197 Umbreon`** (`Snarl` giảm SpA Boss + `TM28 Taunt` chặn đứng `Recover` ở Pha 3 và chặn màn chắn của Alakazam!).
  - **Tổ Đội Phá Giáp Pha 1 & Phá Khiên Pha 2:** Pha 1 ưu tiên Special `Ghost`/`Dark` (`#094 Gengar`, `#658 Greninja`, `#887 Dragapult` dùng `Shadow Ball`/`Dark Pulse`); Pha 2–3 phối hợp thêm **`#212 Scizor`** (`X Scissor`/`U Turn`), **`#248 Tyranitar`** (`Crunch` miễn nhiễm `Psystrike`, cần bảo kê tránh `Aura Sphere`) và **`#979 Annihilape`** (`Rage Fist` miễn nhiễm `Aura Sphere` Fighting ×0!).
- **Phần thưởng chiến thắng (`WE-01` — Đồng bộ `02` & `03`):** `250× Mewtwo Raid Emblems`, `35.000 Pokédollar`, `15.000 Trainer EXP`, **`Ability Patch`**, **`Bottle Cap`**, **`Genetic Core`** (đổi kỹ năng `Psystrike`/`Aura Sphere`), **Bản vẽ Tier III/IV & Mảnh Giáp Ngoại Cảm cho Bộ Psychic Endgame — *Bộ Tiên Tri Tinh Tú (Astral Seer Robes — Armored Psionic Transmog)*** *(tắt 100% chỉ số trong PvP Rank)*, và 1% cơ hội nhận Vé Tái Đấu Shiny Mewtwo sưu tầm.

#### 10.3C. Liên Kết Hai World Co-op Raid Boss Kanto Khác (12 Người `3×4P` — Đồng bộ `02_quests_and_events.md`)

Hoàn thiện trục Endgame 4 World Raid Boss toàn vùng Kanto bên cạnh `WE-01` (Mewtwo) và `WE-02` (Tam Đại Huyền Điểu), người chơi sau Hall of Fame mở khóa thêm 2 Boss Raid quy mô **12 Người (`3×4P`, hỗ trợ scale `4P`)** gắn trực tiếp với các địa danh biểu tượng của Cốt truyện:

| Mã Raid | Boss Chính & Hộ Vệ (Chuẩn `pokemon_roster.json`) | Địa Điểm & Lịch Trình (`02`) | Cơ Chế Chiến Đấu & Khắc Chế Trọng Tâm | Phần Thưởng Trang Phục Hệ & Vật Phẩm |
| :---: | :--- | :--- | :--- | :--- |
| **`WE-03`** | **`#094 Gengar`** Lv.82 (`Ghost/Poison`, 60/65/60/130/75/110 — **BST 500**, `Cursed Body`, **HP ×48** + Mega Shadow Aura) & Hộ vệ **`#778 Mimikyu`** Lv.74 (`Ghost/Fairy`, 55/90/80/50/105/96 — **BST 476**, `Disguise`) | **Pokémon Tower Đỉnh 7F (Lavender Town)** — Thứ 4 & Thứ 6 (`21:00–22:00`), yêu cầu `MQ-13` & đội ≥Lv.65 | Gengar không có `Levitate` → **`Earthquake`/`Earth Power` (`Ground` ×2)** và **`Psychic`/`Psystrike` (`Psychic` ×2)** xuyên thẳng vào DEF 60! Ở mốc 50% HP triệu hồi `Mimikyu` (phá lớp `Disguise`, cản `Trick Room`); ở mốc 25% HP niệm `Hypnosis` + `Destiny Bond` (toàn đội ngừng đánh 1 lượt hoặc chặn bằng `TM28 Taunt`). | `200× Spectral Raid Emblems`, `Gengarite Resonance Shard` (ngoại hình Mega PvE), Bản vẽ **Bộ Ghost (*Phantom Medium Haori*) & Bộ Poison (*Venom Alchemist Shroud*)** *(tắt 100% PvP Rank)*. |
| **`WE-04`** | **`#149 Dragonite`** Lv.84 (`Dragon/Flying`, 91/134/95/100/100/80 — **BST 600**, `Multiscale` [HA], **HP ×50**) & Hộ vệ **`#230 Kingdra`** Lv.75 (`Water/Dragon`, 75/95/95/95/95/85 — **BST 540**, `Swift Swim`) | **Ngọn Hải Đăng Mũi Biển Cerulean (Bill's Lighthouse)** — Thứ 3 & Thứ 5 (`20:30–21:30`), yêu cầu `MQ-24` | Đầu mỗi Pha (100% / 60% / 25% HP) bật lá chắn `Multiscale` giảm 50% sát thương (phá bằng chiêu đa hit), sau đó dồn hỏa lực **`Ice` (×4 lên Dragonite!)** kèm Tank hệ **`Fairy`** (`Clefable`, `Sylveon`, `Gardevoir` — miễn nhiễm `Outrage` ×0!). Hạ sớm `Kingdra` nếu muốn phá Mưa giông vĩnh viễn (`Hurricane` Acc 100%). | `220× Tempest Dragon Emblems`, `Dragon Scale`, `Weakness Policy`, Bản vẽ **Bộ Dragon (*Draconic Sovereign Mantle*) & Bộ Flying (*Skyward Aviator Harness*)** *(tắt 100% PvP Rank)*. |"""

    text = replace_exact(
        text,
        old_mewtwo_raid,
        new_mewtwo_and_we03_we04,
        "Update Mewtwo Raid WE-01 (12P Lv.85 HPx60) & add WE-03/WE-04",
    )

    # =========================================================================
    # 21. SECTION 10.4: MEW EVENT — UNIFY 150 KANTO (RQ-08/Classic Lv.30) & 180 EXPANSION (RQ-10/MQ-32 Lv.70) + BFS
    # =========================================================================
    old_mew_block = """#### 10.4. Sự Kiện Bí Ẩn Huyền Thoại `#151 Mew` (Mythical Quest — "Khởi Nguyên Của Mọi Loài")

- **Điều kiện Kích hoạt Chuẩn MMO:** Để tôn vinh giá trị khám phá của Pokédex mà không khóa sau sự kiện ngoại tuyến, chuỗi nhiệm vụ Huyền thoại **Mew** mở khóa tự động khi người chơi đạt đủ 3 cột mốc:
  1. Đã thu phục hoặc hoàn thành trận chiến với `#150 Mewtwo` tại Cerulean Cave.
  2. Đã đọc đủ 4 trang Nhật ký nghiên cứu tại Pokémon Mansion (Cinnabar Island).
  3. Đã đăng ký đủ **150/150 loài Kanto Pokédex** (từ `#001 Bulbasaur` tới `#150 Mewtwo`, có thể hoàn thành qua tự bắt, tiến hóa và giao dịch trên GTS!).
- **Diễn biến Nhiệm vụ "Hải Trình Tới Faraway Island":**
  - Giáo sư Oak gửi thư triệu tập tại Pallet Town, kết hợp dữ liệu từ Mr. Fuji và Blaine để phục chế tấm hải đồ cổ **`Old Sea Map`**.
  - Mang `Old Sea Map` tới bến cảng Vermilion City lên con tàu đặc biệt tiến tới hòn đảo nhiệt đới biệt lập **Faraway Island** (mô phỏng hệ sinh thái rừng rậm nguyên sinh Guyana nơi các nhà khoa học từng phát hiện hóa thạch Mew).
  - **Cơ chế Giải đố Trò Chơi Trốn Tìm (Mew Hide-and-Seek):** Trong khu rừng hoa rực rỡ giữa đảo, chú `#151 Mew` tinh nghịch liên tục ẩn hiện trong các bụi cỏ phát ánh sáng hồng nhạt. Người chơi phải quan sát hướng cỏ lay và di chuyển khéo léo khép vòng vây (không chạy quá nhanh làm Mew giật mình dịch chuyển mất) để chạm mặt trực tiếp và bắt đầu trận đấu kỳ diệu!

#### SỰ KIỆN BÍ ẨN HUYỀN THOẠI (10.4) — #151 MEW (FARAWAY ISLAND / SỰ KIỆN NGHIÊN CỨU POKÉDEX)

| STT | #ID | Pokémon | Lv | Hệ | Nội tại | Vật phẩm | HP | ATK | DEF | SpA | SpD | SPD | BST | Điểm yếu Hệ |
| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | #151 | **Mew** | Lv.30 | Psychic | Synchronize | Không có (Capture Rate = 45 — Dễ bắt hơn nhiều so với Mewtwo) | 100 | 100 | 100 | 100 | 100 | 100 | **600** | ×2: Bug, Ghost, Dark |

**Chi tiết Bộ Chiêu Thức & Vai Trò Chiến Thuật (Chuẩn `moves_database.json`):**

| Pokémon (Lv) | Chiêu 1 | Chiêu 2 | Chiêu 3 | Chiêu 4 | Vai trò & Cách hóa giải |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Mew** (Lv.30) | **Psychic** (Psychic / Special, Pow 90, Acc 100%, PP 10) | **Transform** (Normal / Status, Pow —, Acc —, PP 10) | **Metronome** (Normal / Status, Pow —, Acc —, PP 10) | **Ancient Power** (Rock / Special, Pow 60, Acc 100%, PP 5) | Tổ tiên của mọi loài Pokémon (BST 600 cân đối hoàn hảo 100 ở cả 6 chỉ số!); Transform sao chép hình dạng và bộ chiêu của Pokémon người chơi, Metronome tung chiêu ngẫu nhiên đầy bất ngờ! |

- **Hiệu ứng Nội tại trong trận:** **Synchronize**: Truyền ngược Bỏng, Tê liệt hoặc Trúng độc sang kẻ gây ra.
- **Phân tích Chiến thuật & Khắc hệ:** `Mew` thuần hệ **Psychic**, yếu **Bug, Ghost, Dark (×2)** và sở hữu Capture Rate khá thân thiện (`45`). Điểm đặc biệt thú vị nhất là nếu Mew dùng **`Transform`** biến thành Pokémon của bạn, hãy chủ động đưa ra một Pokémon có **Capture Rate cao** hoặc không có chiêu tự sát (`Explosion`/`Double-Edge`/`Take Down`) để Mew không tự làm mình ngất xỉu! Tránh gây Độc/Bỏng vì nội tại **`Synchronize`** sẽ truyền ngược sang Pokémon của bạn — ưu tiên gây **Ngủ (`Sleep Powder`/`Spore`)** kết hợp `False Swipe` và ném `Ultra Ball` / `Premier Ball`.
- **Phần thưởng chiến thắng:** Sở hữu **#151 Mew** (Pokémon duy nhất trong game có thể học **100% mọi TM và HM**!) + Danh hiệu tối thượng **'Bậc Thầy Kanto Pokédex 151/151'**."""

    new_mew_block = f"""#### 10.4. Sự Kiện Bí Ẩn Huyền Thoại `#151 Mew` (`MQ-32` & `RQ-10` — "Khởi Nguyên Của Mọi Loài")

- **Điều kiện Kích hoạt Chuẩn MMO (Đồng bộ `02` & `06`):** Để tôn vinh giá trị khám phá của cả Kanto Pokédex lẫn Expansion Pokédex mà không khóa sau sự kiện ngoại tuyến, lộ trình tiếp cận **Thủy Tổ `#151 Mew`** nối tiếp 3 cột mốc:
  1. Đã thu phục hoặc hoàn thành trận chiến với `#150 Mewtwo` tại Cerulean Cave (`MQ-31`) và đọc đủ 4 trang Nhật ký nghiên cứu tại Pokémon Mansion (Cinnabar Island).
  2. **Mốc Kanto Classic (`RQ-08 Viện Sĩ Kanto` — 150/150 Kanto Pokédex `#001–#150`):** Nhận Bằng Chứng Nhận Viện Sĩ Kanto, **`Shiny Charm`** và manh mối phục chế hải đồ từ Giáo sư Oak (ở chế độ **Classic Story `06`**, mốc 150 Kanto Dex đã cho phép mở phiên bản chạm trán **Mew Classic Lv.30**).
  3. **Mốc MMO Endgame Chính Thức (`RQ-10 Giáo Sư Huyền Thoại` — 180/181 Expansion Pokédex + Thắng Trận Giao Hữu Danh Dự với Giáo sư Oak):** Nhận **`Old Sea Map` (Bản Đồ Biển Cổ)** chính thức kích hoạt nhiệm vụ tối thượng **`MQ-32`** tới Faraway Island chạm trán **Mew Endgame Mythical Lv.70**!
- **Diễn biến Nhiệm vụ "Hải Trình Tới Faraway Island" (`MQ-32`):**
  - Giáo sư Oak gửi thư triệu tập tại Pallet Town, kết hợp dữ liệu từ Mr. Fuji và Blaine để phục chế tấm hải đồ cổ **`Old Sea Map`**.
  - Mang `Old Sea Map` tới bến cảng Vermilion City lên con tàu đặc biệt tiến tới hòn đảo nhiệt đới biệt lập **Faraway Island** (mô phỏng hệ sinh thái rừng rậm nguyên sinh Guyana nơi các nhà khoa học từng phát hiện hóa thạch Mew).
  - **Cơ chế Giải đố Trò Chơi Trốn Tìm (Mew Hide-and-Seek):** Trong khu rừng hoa rực rỡ giữa đảo, chú `#151 Mew` tinh nghịch liên tục ẩn hiện trong các bụi cỏ phát ánh sáng hồng nhạt. Người chơi phải tắt `Running Shoes`, quan sát hướng cỏ lay và di chuyển nhẹ nhàng khép vòng vây để chạm mặt trực tiếp và bắt đầu trận đấu kỳ diệu!

#### SỰ KIỆN BÍ ẨN HUYỀN THOẠI (10.4 — `MQ-32`) — #151 MEW (FARAWAY ISLAND — CLASSIC LV.30 / MMO ENDGAME LV.70)

| STT | #ID | Pokémon | Lv | Hệ | Nội tại | Vật phẩm | HP | ATK | DEF | SpA | SpD | SPD | BST | Điểm yếu Hệ |
| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
{fmt_boss_stat_row(1, 151, "30 (Classic) / 70 (MQ-32)", "Synchronize", "Không có (Capture Rate = 45 — Cam kết 4 chỉ số IV 31 ở bản MQ-32 Lv.70)")}

**Chi tiết Bộ Chiêu Thức & Vai Trò Chiến Thuật (Chuẩn `moves_database.json`):**

| Phiên bản | Chiêu 1 | Chiêu 2 | Chiêu 3 | Chiêu 4 | Vai trò & Cách hóa giải |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Classic Story** (`Lv.30` — mốc 150 Kanto Dex `06`) | {fmt_move_inline("Psychic")} | {fmt_move_inline("Transform")} | {fmt_move_inline("Metronome")} | {fmt_move_inline("Ancient Power")} | Bản chuẩn nguyên tác Faraway Island: `Transform` sao chép hình dạng/bộ chiêu đối thủ, `Metronome` tung chiêu ngẫu nhiên đầy bất ngờ! |
| **MMO Endgame** (`Lv.70` — `MQ-32` / `RQ-10` 180 Dex `02`) | {fmt_move_inline("Psychic")} | {fmt_move_inline("Aura Sphere")} | {fmt_move_inline("Ancient Power")} | {fmt_move_inline("Transform")} | Tổ tiên của mọi loài Pokémon (BST 600 cân đối hoàn hảo 100 ở cả 6 chỉ số!); bổ sung `Aura Sphere` (Fighting tất trúng) phủ ngược hệ Dark! |

- **Hiệu ứng Nội tại trong trận:** **Synchronize**: Truyền ngược Bỏng, Tê liệt hoặc Trúng độc sang kẻ gây ra (KHÔNG truyền ngược Ngủ!).
- **Phân tích Chiến thuật & Khắc hệ:** `Mew` thuần hệ **Psychic**, yếu **Bug, Ghost, Dark (×2)** và sở hữu Capture Rate khá thân thiện (`45`). Điểm đặc biệt thú vị nhất là nếu Mew dùng **`Transform`** biến thành Pokémon của bạn, hãy chủ động đưa ra một Pokémon có **Capture Rate cao** hoặc không có chiêu tự sát (`Explosion`/`Double-Edge`/`Take Down`) để Mew không tự làm mình ngất xỉu! Ưu tiên gây **Ngủ (`Sleep Powder`/`Spore`/`Hypnosis`)** kết hợp `TM27 False Swipe` và ném `Ultra Ball` / `Luxury Ball` / `Premier Ball`.
- **Phần thưởng chiến thắng (`MQ-32`):** Sở hữu **#151 Mew** (Pokémon duy nhất trong game có thể học **100% toàn bộ 60 TM (`TM01`–`TM60`) và mọi chiêu thức liên kết của 8 Kỹ năng Địa hình Đồng hành (`BFS-01` → `BFS-08`)**!) + **`Gold Bottle Cap`** + **`3× Ability Patch`** + **Bộ Lễ Phục Khởi Nguyên Mew** *(PvE/Transmog, tắt 100% chỉ số PvP Rank)* + Danh hiệu tối thượng **'Huyền Thoại Kanto (181/181 Expansion Pokédex)'**."""

    text = replace_exact(text, old_mew_block, new_mew_block, "Update Section 10.4 Mew event & BFS")

    # =========================================================================
    # 22. PART 4: SEASON 2 & SEASON 3 (BFS-08 Dive extension + out-of-JSON labels)
    # =========================================================================
    text = replace_exact(
        text,
        '| **3** | Goldenrod City | **Whitney** | Normal (Thường) | Plain Badge | Lv. 17–19 | "Cơn ác mộng kinh điển" với `Miltank` combo `Rollout` + `Milk Drink` + `Stomp` |',
        '| **3** | Goldenrod City | **Whitney** | Normal (Thường) | Plain Badge | Lv. 17–19 | "Cơn ác mộng kinh điển" với `Miltank` *(dự kiến Season 2)* combo `Rollout` + `Milk Drink` *(dự kiến bổ sung ở Season 2)* + `Stomp` |',
        "Tag Milk Drink Season 2",
    )

    text = replace_exact(
        text,
        "đại dương sâu thẳm mở cơ chế **Lặn biển (`HM08 Dive`)** khám phá hang đáy biển",
        "đại dương sâu thẳm **mở rộng quy mô ứng dụng kỹ năng lặn biển `BFS-08 Dive`** (đã mở khóa từ Kanto/Sevii) để khám phá mạng lưới rãnh san hô & hang đáy biển nhiệt đới quy mô lớn",
        "Update Season 3 Hoenn HM08 Dive -> BFS-08 Dive extension",
    )

    text = replace_exact(
        text,
        "| **5** | Petalburg City | **Norman** | Normal (Thường) | Balance Badge | **Cha ruột nhân vật chính Hoenn!** 4 phòng chiến thuật; `Slaking` (BST 670, nội tại `Truant`) |",
        "| **5** | Petalburg City | **Norman** | Normal (Thường) | Balance Badge | **Cha ruột nhân vật chính Hoenn!** 4 phòng chiến thuật; `Slaking` *(dự kiến Season 3, BST 670, nội tại `Truant` — dự kiến bổ sung ở Season 3)* |",
        "Tag Truant Season 3",
    )

    text = replace_exact(
        text,
        "để triệu hồi Vị Thần Bầu Trời **Rayquaza** (`Dragon / Flying` — Nội tại `Air Lock`).",
        "để triệu hồi Vị Thần Bầu Trời **Rayquaza** (`Dragon / Flying` — Nội tại `Air Lock` *(dự kiến bổ sung ở Season 3)*).",
        "Tag Air Lock Season 3",
    )

    # Restore CRLF if original used CRLF
    if had_crlf:
        text = text.replace("\n", "\r\n")

    with open(TARGET_FILE, "w", encoding="utf-8", newline="") as f:
        f.write(text)

    print("SUCCESS: All 8 fix groups applied cleanly to", TARGET_FILE)
    print("Total lines:", len(text.splitlines()), "Total bytes:", len(text.encode("utf-8")))


if __name__ == "__main__":
    main()
