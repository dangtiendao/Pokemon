# -*- coding: utf-8 -*-
r"""
Fixer script for e:\Project\Pokemon\docs\plan\04_pokedex_001_060.md (Round 2).
Applies all 8 synchronized cross-module fixes cleanly and deterministically while
preserving 100% of JSON base stats, types, abilities, capture rates, weaknesses,
and level-up learnsets.
"""
import pathlib
import re

TARGET = pathlib.Path(r"e:\Project\Pokemon\docs\plan\04_pokedex_001_060.md")


def replace_exact(text: str, old: str, new: str, label: str, expected_count: int = 1) -> str:
    count = text.count(old)
    assert count == expected_count, (
        f"[{label}] Expected {expected_count} occurrence(s), found {count}.\n"
        f"Snippet: {old[:140]!r}"
    )
    return text.replace(old, new)


def main() -> None:
    text = TARGET.read_text(encoding="utf-8")
    had_crlf = "\r\n" in text
    if had_crlf:
        text = text.replace("\r\n", "\n")

    # =========================================================================
    # 1. SECTION 1.2 & 1.3.E (Lines 29–88) — Refs, Regional Forms, Mega Ring,
    #    83 TMs / 8 BFS, Battle Relics 150 BP & Item Clause, Exp. Share ref
    # =========================================================================

    # Line 29: Shiny ref
    text = replace_exact(
        text,
        "   - **Tỷ lệ xuất hiện & Cơ chế cộng dồn (đồng bộ `02_quests_and_events.md` dòng 2176 & 2306)**:",
        "   - **Tỷ lệ xuất hiện & Cơ chế cộng dồn (đồng bộ `02_quests_and_events.md` Mục 4.1 & Mục 4.3 `RQ-08`)**:",
        "Line 29 Shiny ref",
    )

    # Lines 38-42: Regional Forms (Season 2+ Roadmap scope + accurate SQ-21 Season 1)
    text = replace_exact(
        text,
        """3. **Regional Form (Dạng Vùng Miền — Alolan / Hisuian chính thức Kanto–Sevii)**:
   - **Cơ chế**: Biến thể tiến hóa thích nghi khí hậu từ các khu vực khác, thay đổi **Hệ, Chỉ số gốc, Nội tại và Bộ chiêu thức** (hỗ trợ bảo tồn đúng dạng vùng miền khi lai tạo bằng `Everstone` tại Daycare `SQ-17` / Four Island Nursery).
   - **6 dòng Biến thể Chính thức thuộc nhóm `#001–#060` (nằm trong danh mục 17 Regional Forms Kanto–Sevii tại `06_pokedex_121_181.md` Mục 3.1)**: **Alolan Raichu** (`Electric/Psychic`), **Alolan Sandshrew → Alolan Sandslash** (`Ice/Steel`), **Alolan Vulpix → Alolan Ninetales** (`Ice` → `Ice/Fairy`), **Alolan Diglett → Alolan Dugtrio** (`Ground/Steel`), **Alolan Meowth → Alolan Persian** (`Dark`), và **Hisuian Growlithe → Hisuian Arcanine** (`Fire/Rock`).
   - **Ghi chú biến thể tham khảo ngoài danh mục 17 Regional Forms**: **Alolan Rattata / Alolan Raticate** (`Dark/Normal`) và **Galarian Meowth → Perrserker** (`Steel`) chỉ được liệt kê dạng *tham khảo mở rộng cho các mùa sau* — cả hai không nằm trong 17 Regional Forms chính thức của `06_pokedex_121_181.md` Mục 3.1 và `Perrserker` không có trong roster 181 loài hiện tại.
   - **Cách mở khóa (đồng bộ `06` Mục 3.1 & `02`)**: Gắn cố định với địa danh **Quần đảo Sevii** (`Resort Gorgeous Five Island`, `Icefall Cave B2F Four Island`, `Treasure Beach One Island`, `Mt. Ember Summit One Island`), trao đổi NPC chuẩn (`Vermilion Harbor`, `Cinnabar Lab`, lối ra `Diglett's Cave Route 11`), **Raid 5 Sao Động Băng Seafoam (`SQ-21`)** và **Khe nứt Thời không Cổ đại (Space-Time Distortion)**.""",
        """3. **Regional Form (Dạng Vùng Miền — Phụ lục Mở rộng Hậu truyện / Roadmap Season 2+)**:
   - **Phạm vi dữ liệu & Roadmap Season 2+ (đồng bộ `06_pokedex_121_181.md` Mục 3.1)**: Toàn bộ **17 Biến thể Vùng miền (Regional Forms)** Kanto–Sevii là **Phụ lục Mở rộng Hậu truyện / Roadmap Season 2+**, **KHÔNG nằm trong bộ dữ liệu gốc `pokemon_roster.json` 181 loài Season 1**. Trong Season 1, manh mối nghiên cứu thích nghi sinh học của các dòng Kanto được đặt nền móng qua chuỗi nhiệm vụ phụ `SQ-21`–`SQ-25` trong `02_quests_and_events.md` *(riêng `SQ-21` tại Hang Băng Seafoam Islands trao `2× Ice Stone`, **`Snow Adaptation Charm`** — skin Tuyết Trắng thẩm mỹ cho Vulpix/Ninetales — và mở **Raid Articuno `WE-02`**, chưa có Raid 5★ săn Alolan Vulpix trong Season 1)*.
   - **Cơ chế (Season 2+)**: Biến thể tiến hóa thích nghi khí hậu từ các khu vực khác, thay đổi **Hệ, Chỉ số gốc, Nội tại và Bộ chiêu thức** (hỗ trợ bảo tồn đúng dạng vùng miền khi lai tạo bằng `Everstone` tại Daycare `SQ-17` / Four Island Nursery).
   - **6 dòng Biến thể Chính thức thuộc nhóm `#001–#060` trong danh mục 17 Regional Forms Roadmap Season 2+ (`06_pokedex_121_181.md` Mục 3.1)**: **Alolan Raichu** (`Electric/Psychic`), **Alolan Sandshrew → Alolan Sandslash** (`Ice/Steel`), **Alolan Vulpix → Alolan Ninetales** (`Ice` → `Ice/Fairy`), **Alolan Diglett → Alolan Dugtrio** (`Ground/Steel`), **Alolan Meowth → Alolan Persian** (`Dark`), và **Hisuian Growlithe → Hisuian Arcanine** (`Fire/Rock`).
   - **Ghi chú biến thể tham khảo ngoài danh mục 17 Regional Forms**: **Alolan Rattata / Alolan Raticate** (`Dark/Normal`) và **Galarian Meowth → Perrserker** (`Steel`) chỉ được liệt kê dạng *tham khảo mở rộng cho các mùa sau nữa* — cả hai không nằm trong 17 Regional Forms của `06_pokedex_121_181.md` Mục 3.1 và `Perrserker` không có trong roster 181 loài Season 1.
   - **Lộ trình mở khóa Season 2+ (đồng bộ `06` Mục 3.1 & nền móng `02` `SQ-21`–`SQ-25`)**: Gắn cố định với địa danh **Quần đảo Sevii** (`Resort Gorgeous Five Island`, `Icefall Cave B2F Four Island`, `Treasure Beach One Island`, `Mt. Ember Summit One Island`), trao đổi NPC chuẩn (`Vermilion Harbor`, `Cinnabar Lab`, lối ra `Diglett's Cave Route 11`), Động Băng Seafoam mở rộng và **Khe nứt Thời không Cổ đại (Space-Time Distortion)**.""",
        "Lines 38-42 Regional Forms",
    )

    # Lines 44-45: Mega Ring unlock timing + MQ-16 Silph Co. + section ref
    text = replace_exact(
        text,
        """   - **Cơ chế & Mốc mở khóa (đồng bộ `06_pokedex_121_181.md` dòng 3352)**: Kích hoạt tạm thời trong trận đấu (**tối đa 1 lần / trận / đội**) khi Huấn luyện viên sở hữu **Mega Ring** và Pokémon cầm đúng **Mega Stone** (chiếm ô Held Item, không thể bị gỡ bởi `Knock Off`/`Trick`; tốc độ mới của dạng Mega có hiệu lực ngay lượt kích hoạt). **Mega Ring / Key Stone** được mở khóa **SAU KHI đánh bại Nhà Vô địch Elite Four lần đầu**, do **Giáo sư Oak và Mr. Fuji** trao tặng tại **Đài Tưởng niệm Đá Cổ (Pewter / Cinnabar)**, áp dụng cho toàn bộ Hậu truyện, Rematch Gym, Co-op Raid và Battle Tower *(lưu ý: sự kiện `MQ-15` Silph Co. trao Master Ball & Up-Grade, không trao Mega Ring)*. Tăng **`+100 BST`** (có thể thay đổi Hệ và Nội tại), giữ nguyên tới hết trận hoặc khi Pokémon ngất.
   - **Các loài có Mega trong nhóm `#001–#060` (5 loài / 6 dạng Mega & nguồn Đá Mega theo `06` dòng 3334–3337, 3355)**:""",
        """   - **Cơ chế & Mốc mở khóa (đồng bộ 100% `06_pokedex_121_181.md` Mục 3.2)**: Kích hoạt tạm thời trong trận đấu (**tối đa 1 lần / trận / đội**) khi Huấn luyện viên sở hữu **Mega Ring** và Pokémon cầm đúng **Mega Stone** (chiếm ô Held Item, không thể bị gỡ bởi `Knock Off`/`Trick`; tốc độ mới của dạng Mega có hiệu lực ngay lượt kích hoạt). Người chơi nhận **Phôi Key Stone / Mega Ring** từ **Giáo sư Oak và Mr. Fuji** ngay **sau sự kiện giải phóng Silph Co. (Saffron City — `MQ-16` theo `02_quests_and_events.md` / `MQ-15` theo `01_storyline_canon.md` Chương 6, trước Tứ Đại Thiên Vương)** để sử dụng sớm nhóm Mega Kanto (`#003`, `#006`, `#009`, `#015`, `#018`) *(bên cạnh Master Ball & Up-Grade nhận từ Chủ tịch Silph Co. tại `MQ-16`)*. Sau khi đăng quang **Hall of Fame (`MQ-24`)**, Mega Ring được cộng hưởng nâng cấp tại Đài Đá Cổ Quần đảo Sevii để mở khóa toàn bộ nguồn săn **Đá Mega Hậu truyện** qua Rematch Gym, Co-op Raid và Battle Tower. Tăng **`+100 BST`** (có thể thay đổi Hệ và Nội tại), giữ nguyên tới hết trận hoặc khi Pokémon ngất.
   - **Các loài có Mega trong nhóm `#001–#060` (5 loài / 6 dạng Mega & nguồn Đá Mega theo `06_pokedex_121_181.md` Mục 3.2)**:""",
        "Lines 44-45 Mega Ring",
    )

    # Lines 83-86: Section 1.3.E (83 TMs, 8 BFS, 36 Battle Relics 150 BP + Item Clause, Exp. Share)
    text = replace_exact(
        text,
        """#### E. Quy chiếu Liên Module: 60 TM, Buddy Field Skills, 36 Bảo vật Chiến đấu & Quy tắc Hệ thống
- **60 TM Tái sử dụng Vô hạn (`TM01`–`TM60`, theo `07_moves_tms_and_abilities.md`) & Kỹ năng Địa hình Đồng hành (`BFS-01`–`BFS-08`, theo `02` & `07`)**: Toàn bộ HM cổ điển đã bị xóa bỏ và thay bằng 8 thiết bị `BFS` (không chiếm ô chiêu bắt buộc). Trong từng hồ sơ bên dưới, mọi chiêu thuộc danh sách 60 TM chuẩn đều gắn mã **`[TMxx]`**; các chiêu ngoài 60 TM được phân loại rõ bằng nhãn **`[BFS-xx]`**, **`[Bí Kíp Sự kiện SQ-23]`**, **`[Move Tutor]`** hoặc **`[Egg Move]`** để dev dễ ánh xạ bảng học chiêu.
- **36 Bảo vật Chiến đấu (`RLC-xxx-01/02`, theo `03_types_and_elemental_gear.md` Mục 5.1) & Luật PvP Rank**: Mỗi Pokémon có **1 ô Held Item / Battle Relic** duy nhất. Các vật phẩm tăng sát thương theo hệ hoặc chống bẫy/hồi máu hệ Độc trong hồ sơ được ánh xạ trực tiếp sang mã **`RLC-xxx-01`** (Công/Kỹ năng, trần PvP Rank `≤ +20%`) và **`RLC-xxx-02`** (Thủ/Chiến thuật, giảm `≤ 35%` đòn siêu khắc đầu tiên 1 lần/trận hoặc miễn bẫy sân). Trong **PvP Rank**, 100% Battle Relics được mua bằng `40 BP` hoặc dùng miễn phí qua **Competitive Rental Box**, bắt buộc áp dụng **`Item Clause`** (không trùng mã `RLC` trong cùng đội 6 Pokémon); trang phục HLV (`03` Mục 4) bị tắt hoàn toàn chỉ số trong PvP Rank.
- **Tách bạch Key Item & Đá Tiến hóa**: **`Exp. Share Module`** là **Key Item toàn đội** (chia 50% EXP cho 5 Pokémon dự bị theo `02` dòng 2228) và các loại **Đá Tiến hóa** (`Moon Stone`, `Fire Stone`, `Leaf Stone`, `Sun Stone`, `Thunder Stone`, `Water Stone`, `Ice Stone`) là vật phẩm kích hoạt tiến hóa — tuyệt đối không xếp vào ô Held Item chiến đấu.""",
        """#### E. Quy chiếu Liên Module: 83 TM (`07`), 8 Buddy Field Skills, 36 Bảo vật Chiến đấu & Quy tắc Hệ thống
- **83 TM Tái sử dụng Vô hạn (`TM01`–`TM114`: 60 TM Cốt lõi + 23 TM Mở rộng, theo `07_moves_tms_and_abilities.md` Mục 2.1 & 2.3 và đồng bộ `05_pokedex_061_120.md`) & 8 Kỹ năng Địa hình Đồng hành (`BFS-01`–`BFS-08`, theo `07` Mục 3 & đối chiếu `02` Mục 0.2)**:
  - Toàn bộ HM cổ điển đã bị xóa bỏ và thay bằng **8 thiết bị `BFS`** không chiếm 4 ô chiêu chiến đấu theo thứ tự tiến trình thống nhất của `01`/`05`/`07`: **`BFS-01 Cut`**, **`BFS-02 Flash`** *(đối chiếu `BFS-05` ở `02`)*, **`BFS-03 Rock Smash`** *(đối chiếu `BFS-06` ở `02`)*, **`BFS-04 Fly`** *(đối chiếu `BFS-02` ở `02`)*, **`BFS-05 Surf`** *(`MQ-17` ở `01`/`07` ↔ `MQ-14` / `BFS-03 Surf` ở `02`, do `MQ-17` tại `02` là Gym Sabrina)*, **`BFS-06 Strength`** *(đối chiếu `BFS-04` ở `02`)*, **`BFS-07 Waterfall`** và **`BFS-08 Dive & Whirlpool`**. Riêng **`Dig`** là **`TM28`** nhận từ `MQ-06` (**KHÔNG** thuộc 8 `BFS` theo `07` Mục 3; `02` Mục 0.2 / `SQ-15` có nhánh phụ thoát hang/đào tường đất).
  - Trong từng hồ sơ bên dưới, mọi chiêu thuộc kho **83 TM chuẩn của `07` Mục 2.1 & 2.3** đều gắn chính xác mã **`[TMxx]`** theo chuẩn `07` (kèm đối chiếu ngắn với bảng mã tuần tự `TM01`–`TM60` tại `02_quests_and_events.md` Mục 0.4 khi cần); các chiêu ngoài kho 83 TM của `07` được phân loại rõ bằng nhãn **`[BFS-xx]`**, **`[Bí Kíp Sự kiện SQ-23]`**, **`[Move Tutor]`** *(bao gồm 3 chiêu `Roost`, `Facade`, `Icy Wind` thuộc bảng tuần tự `TM29`/`TM41`/`TM49` của `02` Mục 0.4 nhưng không thuộc 83 TM của `07`)* hoặc **`[Egg Move]`** để dev ánh xạ chuẩn 100%.
- **36 Bảo vật Chiến đấu (`RLC-xxx-01/02`, theo `03_types_and_elemental_gear.md` Mục 5.1) & Luật PvP Rank**: Mỗi Pokémon có **1 ô Held Item / Battle Relic** duy nhất (chọn 1 món Nhóm A `RLC-*` HOẶC 1 món Nhóm B Vật phẩm Chiến thuật Chuẩn). Các vật phẩm tăng sát thương theo hệ hoặc chống bẫy/hồi máu hệ Độc trong hồ sơ được ánh xạ 1-1 sang mã **`RLC-xxx-01`** (Công/Kỹ năng, trần PvP Rank `≤ +20%`) và **`RLC-xxx-02`** (Thủ/Chiến thuật, giảm `≤ 35%` đòn siêu khắc đầu tiên 1 lần/trận hoặc miễn bẫy sân). Giá chuẩn tại BP Shop là **`150 BP`** *(hoặc nâng cấp từ Vật phẩm nguyên tác tương ứng + **`50 BP`**, theo `03` Mục 5.1)*, hoặc dùng miễn phí qua **Competitive Rental Box**; trong **VGC Doubles 4v4 / Ranked Singles 3v3**, bắt buộc áp dụng **`Item Clause`** — không trùng vật phẩm trong đội và **dùng chung nhóm kiểm tra trùng giữa Bảo vật Nhóm A (`RLC-*`) với Vật phẩm nguyên tác ánh xạ 1-1 của nó** (như `RLC-FLY-02 ↔ Heavy-Duty Boots`, `RLC-POI-02 ↔ Black Sludge`, `RLC-FIR-01 ↔ Charcoal`, khớp `03` Mục 5.1 & `02` `WE-09`); trang phục HLV (`03` Mục 4) bị tắt hoàn toàn chỉ số trong PvP Rank.
- **Tách bạch Key Item & Đá Tiến hóa**: **`Exp. Share Module`** là **Key Item toàn đội** (chia 50% EXP cho 5 Pokémon dự bị theo `02_quests_and_events.md` Mục 4.3 `RQ-02`) và các loại **Đá Tiến hóa** (`Moon Stone`, `Fire Stone`, `Leaf Stone`, `Sun Stone`, `Thunder Stone`, `Water Stone`, `Ice Stone`) là vật phẩm kích hoạt tiến hóa — tuyệt đối không xếp vào ô Held Item chiến đấu.""",
        "Lines 83-86 Section 1.3.E",
    )

    # =========================================================================
    # 2. SINGLE-PASS SYNCHRONIZATION OF ALL TM / TUTOR / EGG / BFS MOVE BULLETS
    #    100% aligned with 07_moves_tms_and_abilities.md Mục 2.1 & 2.3
    # =========================================================================

    # Map (old_tag, move_name) -> (new_tag, optional_suffix_to_append_to_line)
    TM_SYNC_MAP = {
        # 34 old [TMxx] -> official 07 [TMxx]
        ("TM03", "Volt Switch"): ("TM72", None),
        ("TM04", "Giga Drain"): ("TM19", None),
        ("TM05", "Sludge Bomb"): ("TM36", None),
        ("TM06", "Calm Mind"): ("TM04", None),
        ("TM07", "Flamethrower"): ("TM35", None),
        ("TM08", "Earthquake"): ("TM26", None),
        ("TM09", "Protect"): ("TM17", None),
        ("TM10", "Substitute"): ("TM90", None),
        ("TM13", "Sunny Day"): ("TM11", None),
        ("TM14", "Rain Dance"): ("TM18", None),
        ("TM17", "Brick Break"): ("TM31", None),
        ("TM18", "Aerial Ace"): ("TM40", None),
        ("TM19", "Thunder Wave"): ("TM73", None),
        ("TM20", "Will O Wisp"): ("TM61", None),
        ("TM21", "Thunderbolt"): ("TM24", None),
        ("TM22", "Ice Beam"): ("TM13", None),
        ("TM24", "Dark Pulse"): ("TM97", None),
        ("TM25", "Energy Ball"): ("TM53", None),
        ("TM26", "Dazzling Gleam"): ("TM99", None),
        ("TM28", "Taunt"): ("TM12", None),
        ("TM30", "Toxic"): ("TM06", None),
        ("TM31", "Psychic"): ("TM29", None),
        ("TM32", "Drain Punch"): ("TM60", None),
        ("TM36", "Dragon Pulse"): ("TM59", None),
        ("TM37", "Play Rough"): ("TM95", None),
        ("TM38", "X Scissor"): ("TM81", None),
        ("TM40", "Rock Slide"): ("TM80", None),
        ("TM43", "Scald"): ("TM55", None),
        ("TM44", "Earth Power"): ("TM110", None),
        ("TM51", "Swords Dance"): ("TM75", None),
        ("TM53", "Stealth Rock"): ("TM76", None),
        ("TM54", "U Turn"): ("TM89", None),
        ("TM55", "Close Combat"): ("TM105", None),
        ("TM58", "Knock Off"): ("TM46", None),
        # 3 moves NOT in 07's 83 TMs -> [Move Tutor] + concise 02 Mục 0.4 note
        ("TM29", "Roost"): ("Move Tutor", " *(Move Tutor theo `07`; đối chiếu bảng tuần tự `TM29` tại `02` Mục 0.4)*"),
        ("TM41", "Facade"): ("Move Tutor", " *(Move Tutor theo `07`; đối chiếu bảng tuần tự `TM41` tại `02` Mục 0.4)*"),
        ("TM49", "Icy Wind"): ("Move Tutor", " *(Move Tutor theo `07`; đối chiếu bảng tuần tự `TM49` tại `02` Mục 0.4)*"),
        # 9 official TMs in 07 Mục 2.1 / 2.3 currently tagged as Move Tutor / Egg Move / BFS-08
        ("BFS-08 / Move Tutor", "Dig"): ("TM28", " *(TM cốt lõi chuẩn `07` Mục 2.1 nhận tại `MQ-06` — không thuộc 8 `BFS` nơi `BFS-08` là `Dive & Whirlpool`; có thể kích hoạt nhánh phụ thoát hang đối chiếu tại `02` Mục 0.2 / `SQ-15`)*"),
        ("Move Tutor", "Bulk Up"): ("TM08", None),
        ("Move Tutor", "Solar Beam"): ("TM22", None),
        ("Move Tutor", "Fire Blast"): ("TM38", None),
        ("Move Tutor", "Overheat"): ("TM50", None),
        ("Move Tutor", "Focus Blast"): ("TM52", None),
        ("Move Tutor", "Stone Edge"): ("TM71", None),
        ("Egg Move / Move Tutor", "Aura Sphere"): ("TM96", None),
        ("Move Tutor", "Hurricane"): ("TM114", None),
    }

    bullet_re = re.compile(r"^(    - \*\*\[)([^\]]+)(\] )([^*]+)(\*\*.*)$")
    updated_lines = []
    replaced_counts = {}
    for line in text.split("\n"):
        m = bullet_re.match(line)
        if m:
            prefix, old_tag, mid, move_name, rest = m.groups()
            key = (old_tag.strip(), move_name.strip())
            if key in TM_SYNC_MAP:
                new_tag, suffix = TM_SYNC_MAP[key]
                new_line = f"{prefix}{new_tag}{mid}{move_name}{rest}"
                if suffix:
                    if new_line.endswith("."):
                        new_line = new_line[:-1] + suffix + "."
                    else:
                        new_line = new_line + suffix
                updated_lines.append(new_line)
                replaced_counts[key] = replaced_counts.get(key, 0) + 1
                continue
        updated_lines.append(line)

    text = "\n".join(updated_lines)
    # Verify every single key in TM_SYNC_MAP was matched at least once
    missing_keys = [k for k in TM_SYNC_MAP if k not in replaced_counts]
    assert not missing_keys, f"Some TM_SYNC_MAP keys did not match: {missing_keys}"
    print(f"Synced {sum(replaced_counts.values())} move bullets across {len(replaced_counts)} unique mappings.")

    # =========================================================================
    # 3. INDIVIDUAL POKÉMON PROFILES (Groups 2, 3, 5, 6, 7, 8)
    # =========================================================================

    # #003 Venusaur: Mega Ring timing + 06 Mục 3.2 ref + Boss Raid 5★ (RLC-GRA-01)
    text = replace_exact(
        text,
        "  - **Biến thể Mega Evolution — Mega Venusaur**: Cầm `Venusaurite` (mở khóa sau khi nhận **Mega Ring** hậu Elite Four lần đầu — quà của GS. Oak nếu chọn Bulbasaur hoặc mua tại Cửa hàng Đá Quý **Cinnabar / Battle Tower**, theo `06` dòng 3334 & 3352; `BST 625`: HP 80 / ATK 100 / DEF 123 / SpA 122 / SpD 120 / SPD 80; giữ hệ `Grass / Poison`; Nội tại **Thick Fat** giảm 50% sát thương hệ Fire và Ice, triệt tiêu 2 điểm yếu chí mạng!).",
        "  - **Biến thể Mega Evolution — Mega Venusaur**: Cầm `Venusaurite` (mở khóa ngay sau khi nhận **Phôi Key Stone / Mega Ring** hậu giải phóng Silph Co. — `MQ-16` theo `02` / `MQ-15` theo `01`, trước Tứ Đại Thiên Vương — quà của GS. Oak nếu chọn Bulbasaur hoặc mua tại Cửa hàng Đá Quý **Cinnabar / Battle Tower**, theo `06_pokedex_121_181.md` Mục 3.2; `BST 625`: HP 80 / ATK 100 / DEF 123 / SpA 122 / SpD 120 / SPD 80; giữ hệ `Grass / Poison`; Nội tại **Thick Fat** giảm 50% sát thương hệ Fire và Ice, triệt tiêu 2 điểm yếu chí mạng!).",
        "#003 Mega Venusaur",
    )
    text = replace_exact(
        text,
        "  - **Cerulean Cave (Vườn Ngầm Post-game)**: Tỷ lệ `1%` dạng **Alpha Lv.65** (chỉ xuất hiện khi Trời Nắng gắt / Chu kỳ Nắng).",
        "  - **Cerulean Cave (Vườn Ngầm Post-game)**: Tỷ lệ `1%` dạng **Alpha Lv.65** (chỉ xuất hiện khi Trời Nắng gắt / Chu kỳ Nắng).\n  - **Co-op Boss Raid 5★ (`03` Mục 5.1)**: Venusaur là Boss Raid 5★ chính thức hệ Grass, rơi trực tiếp Bảo vật **`[RLC-GRA-01] Verdant Seed Amplifier`** và nguyên liệu nâng cấp Bộ Trang phục Hệ Grass PvE.",
        "#003 Boss Raid 5★",
    )

    # #006 Charizard: Mega X/Y timing + 06 Mục 3.2 ref + Boss Raid 5★ (RLC-FIR-01)
    text = replace_exact(
        text,
        """  - **Biến thể Mega Charizard X**: Cầm `Charizardite X` (nhận tại **Phòng thí nghiệm Oak** hậu Elite Four hoặc thưởng Rematch **Red / Lance** tại Đỉnh Indigo theo `06` dòng 3335; `BST 634`: HP 78 / ATK 130 / DEF 111 / SpA 130 / SpD 85 / SPD 100; đổi hệ thành `Fire / Dragon`, mất điểm yếu ×4 Rock; Nội tại **Tough Claws** tăng ×1.3 chiêu tiếp xúc).
  - **Biến thể Mega Charizard Y**: Cầm `Charizardite Y` (nhận tại **Đỉnh Mt. Ember — One Island** sau khi thu phục Moltres hoặc đổi tại **Battle Tower** theo `06` dòng 3336; `BST 634`: HP 78 / ATK 104 / DEF 78 / SpA 159 / SpD 115 / SPD 100; giữ hệ `Fire / Flying`; Nội tại **Drought** tự gọi Nắng gắt 5 lượt để bắn Solar Beam 1 lượt).""",
        """  - **Biến thể Mega Charizard X**: Cầm `Charizardite X` (nhận tại **Phòng thí nghiệm Oak** ngay sau khi mở **Phôi Key Stone / Mega Ring** hậu giải phóng Silph Co. — `MQ-16` theo `02` / `MQ-15` theo `01`, trước Tứ Đại Thiên Vương — hoặc thưởng Rematch **Red / Lance** tại Đỉnh Indigo hậu `MQ-24`, theo `06_pokedex_121_181.md` Mục 3.2; `BST 634`: HP 78 / ATK 130 / DEF 111 / SpA 130 / SpD 85 / SPD 100; đổi hệ thành `Fire / Dragon`, mất điểm yếu ×4 Rock; Nội tại **Tough Claws** tăng ×1.3 chiêu tiếp xúc).
  - **Biến thể Mega Charizard Y**: Cầm `Charizardite Y` (nhận tại **Đỉnh Mt. Ember — One Island** sau khi thu phục Moltres hoặc đổi tại **Battle Tower** hậu `MQ-24`, theo `06_pokedex_121_181.md` Mục 3.2; `BST 634`: HP 78 / ATK 104 / DEF 78 / SpA 159 / SpD 115 / SPD 100; giữ hệ `Fire / Flying`; Nội tại **Drought** tự gọi Nắng gắt 5 lượt để bắn Solar Beam 1 lượt).""",
        "#006 Mega Charizard X/Y",
    )
    text = replace_exact(
        text,
        "  - **Cerulean Cave (Post-game) & Mt. Ember (Đỉnh Gió One Island — Quần đảo Sevii)**: Tỷ lệ `1%` dạng **Alpha Lv.68** (Ban ngày, Trời quang đãng hoặc Nắng gắt; *lưu ý: `Mt. Silver` thuộc Season 2: Johto sau 16 Huy hiệu theo `01_storyline_canon.md`, không thuộc bản đồ Season 1 Kanto–Sevii*).",
        "  - **Cerulean Cave (Post-game) & Mt. Ember (Đỉnh Gió One Island — Quần đảo Sevii)**: Tỷ lệ `1%` dạng **Alpha Lv.68** (Ban ngày, Trời quang đãng hoặc Nắng gắt; *lưu ý: `Mt. Silver` thuộc Season 2: Johto sau 16 Huy hiệu theo `01_storyline_canon.md`, không thuộc bản đồ Season 1 Kanto–Sevii*).\n  - **Co-op Boss Raid 5★ (`03` Mục 5.1)**: Charizard là Boss Raid 5★ chính thức hệ Fire, rơi trực tiếp Bảo vật **`[RLC-FIR-01] Emberheart Cinder Core`** và nguyên liệu nâng cấp Bộ Trang phục Hệ Fire PvE.",
        "#006 Boss Raid 5★",
    )

    # #007 Squirtle: BFS-05 Surf cross-ref (MQ-17 01/07 <-> MQ-14 / BFS-03 Surf in 02)
    text = replace_exact(
        text,
        "  - **Route 24–25 (Bờ nước ẩn — dùng `BFS-05 Surf`) / Safari Zone / Cerulean Cave**: Săn hiếm 2 Starter chưa chọn với tỷ lệ `2%` (Trời Mưa tăng lên `4%`).",
        "  - **Route 24–25 (Bờ nước ẩn — dùng `BFS-05 Surf` [đối chiếu `BFS-03 Surf` tại `02` Mục 0.2]) / Safari Zone / Cerulean Cave**: Săn hiếm 2 Starter chưa chọn với tỷ lệ `2%` (Trời Mưa tăng lên `4%`).",
        "#007 Squirtle Habitat BFS-05",
    )
    text = replace_exact(
        text,
        "    - **[BFS-05] Surf** (`Water` | Đặc biệt | Sức mạnh: `90` | Chính xác: `100%` | PP: `15`): Chiêu hệ Nước Đặc biệt chuẩn mực (90/100), đánh diện rộng; đồng bộ Kỹ năng Địa hình Đồng hành `BFS-05 Surf` (`MQ-17`).",
        "    - **[BFS-05] Surf** (`Water` | Đặc biệt | Sức mạnh: `90` | Chính xác: `100%` | PP: `15`): Chiêu hệ Nước Đặc biệt chuẩn mực (90/100), đánh diện rộng; đồng bộ Kỹ năng Địa hình Đồng hành `BFS-05 Surf` (mở tại Safari Secret House — mã `MQ-17` theo `01`/`07`, tương ứng `MQ-14` / `BFS-03 Surf` trong `02_quests_and_events.md` do `MQ-17` tại `02` là Gym Sabrina).",
        "#007 & #060 Surf BFS-05",
        expected_count=2,
    )

    # #009 Blastoise: Mega Ring timing + 06 Mục 3.2 ref + Boss Raid 5★ (RLC-WAT-01)
    text = replace_exact(
        text,
        "  - **Biến thể Mega Blastoise**: Cầm `Blastoisinite` (nhận tại **S.S. Anne Pier / Seafoam Shrine** hậu Elite Four hoặc đổi thưởng tại **Battle Tower** theo `06` dòng 3337; `BST 630`: HP 79 / ATK 103 / DEF 120 / SpA 135 / SpD 115 / SPD 78; giữ hệ `Water`; Nội tại **Mega Launcher** tăng ×1.5 sức mạnh mọi chiêu Sóng/Đạn năng lượng như `Water Pulse`, `Aura Sphere`, `Dark Pulse`, `Dragon Pulse`).",
        "  - **Biến thể Mega Blastoise**: Cầm `Blastoisinite` (nhận tại **S.S. Anne Pier / Seafoam Shrine** sau khi mở **Phôi Key Stone / Mega Ring** hậu giải phóng Silph Co. — `MQ-16` theo `02` / `MQ-15` theo `01`, trước Tứ Đại Thiên Vương — hoặc đổi thưởng tại **Battle Tower** hậu `MQ-24`, theo `06_pokedex_121_181.md` Mục 3.2; `BST 630`: HP 79 / ATK 103 / DEF 120 / SpA 135 / SpD 115 / SPD 78; giữ hệ `Water`; Nội tại **Mega Launcher** tăng ×1.5 sức mạnh mọi chiêu Sóng/Đạn năng lượng như `Water Pulse`, `Aura Sphere`, `Dark Pulse`, `Dragon Pulse`).",
        "#009 Mega Blastoise",
    )
    text = replace_exact(
        text,
        "  - **Seafoam Islands (Hồ Ngầm Sâu — Post-game)**: Tỷ lệ `1%` dạng **Alpha Lv.66** (Trời Mưa / Trong hang băng).",
        "  - **Seafoam Islands (Hồ Ngầm Sâu — Post-game)**: Tỷ lệ `1%` dạng **Alpha Lv.66** (Trời Mưa / Trong hang băng).\n  - **Co-op Boss Raid 5★ (`03` Mục 5.1)**: Blastoise là Boss Raid 5★ chính thức hệ Water, rơi trực tiếp Bảo vật **`[RLC-WAT-01] Abyssal Pearl Catalyst`** và nguyên liệu nâng cấp Bộ Trang phục Hệ Water PvE.",
        "#009 Boss Raid 5★",
    )

    # #010 Caterpie: Exp. Share line ref
    text = replace_exact(
        text,
        "*(lưu ý: `Exp. Share Module` là Key Item toàn đội theo `02` dòng 2228, không cần cầm tay)*",
        "*(lưu ý: `Exp. Share Module` là Key Item toàn đội theo `02_quests_and_events.md` Mục 4.3 `RQ-02`, không cần cầm tay)*",
        "#010 Caterpie Exp. Share ref",
    )

    # #013 Weedle: Standardize TM bullet format & update Beedrill TM codes to 07
    text = replace_exact(
        text,
        "    - **Không tương thích TM chuẩn (`TM01`–`TM60`)**: Weedle đã học đầy đủ bộ chiêu nền ngay trong bảng cấp độ (`Poison Sting` Lv.1, `String Shot` Lv.1, `Bug Bite` Lv.9); chỉ có thể học bổ sung chiêu hỗ trợ ngoài bộ TM chuẩn thông qua Move Tutor mở rộng (như `Electroweb` nếu kích hoạt) — ưu tiên tiến hóa nhanh lên `Lv.10` (`#015 Beedrill`) để mở khóa `[TM54] U Turn`, `[TM51] Swords Dance` và `[TM58] Knock Off`.",
        "    - **[Move Tutor / Kế thừa học sớm] Bug Bite** (`Bug` | Vật lý | Sức mạnh: `60` | Chính xác: `100%` | PP: `20`): Cướp và ăn luôn Quả Berry đối thủ đang cầm *(tự học ở `Lv.9` hoặc mở sớm qua Move Tutor; Weedle không tương thích kho 83 TM `TM01`–`TM114` của `07` Mục 2.1 & 2.3 — chỉ hỗ trợ thêm chiêu Move Tutor mở rộng ngoài bộ cơ bản như `Electroweb` nếu bật — nên ưu tiên tiến hóa nhanh lên `Lv.10` `#015 Beedrill` để mở khóa `[TM89] U Turn`, `[TM75] Swords Dance` và `[TM46] Knock Off`)*.",
        "#013 Weedle TM bullet",
    )

    # #015 Beedrill: 06 Mục 3.2 ref
    text = replace_exact(
        text,
        "  - **Biến thể Mega Beedrill**: Cầm `Beedrillite` (mở khóa tại cửa hàng **Battle Tower Seven Island** sau khi thu thập đủ 15 Đá Mega tiêu biểu theo `06` dòng 3355; `BST 495`: HP 65 / ATK 150 / DEF 40 / SpA 15 / SpD 80 / SPD 145; giữ hệ `Bug / Poison`; Nội tại **Adaptability** nâng thưởng STAB từ ×1.5 lên ×2.0, biến `U-turn` và `Poison Jab` thành vũ khí hủy diệt!).",
        "  - **Biến thể Mega Beedrill**: Cầm `Beedrillite` (thuộc nhóm Mega Kanto dùng được ngay khi có Mega Ring hậu Silph Co. `MQ-16` / `MQ-15`, với `Beedrillite` mở khóa ngoài Top 15 tại cửa hàng **Battle Tower Seven Island** sau khi sưu tập đủ 15 Đá Mega tiêu biểu theo `06_pokedex_121_181.md` Mục 3.2; `BST 495`: HP 65 / ATK 150 / DEF 40 / SpA 15 / SpD 80 / SPD 145; giữ hệ `Bug / Poison`; Nội tại **Adaptability** nâng thưởng STAB từ ×1.5 lên ×2.0, biến `U-turn` và `Poison Jab` thành vũ khí hủy diệt!).",
        "#015 Mega Beedrill",
    )

    # #017 Pidgeotto: BFS-04 Fly <-> BFS-02 Fly (02 Mục 0.2) cross-ref
    text = replace_exact(
        text,
        "**Kỹ năng Địa hình Đồng hành `BFS-04 Fly`** (thay thế hoàn toàn HM theo `02` & `07`, mở khóa tại `MQ-13` Route 16)",
        "**Kỹ năng Địa hình Đồng hành `BFS-04 Fly`** *(đối chiếu `BFS-02 Fly` tại `02` Mục 0.2 — thay thế hoàn toàn HM theo `02` & `07`, mở khóa tại `MQ-13` Route 16)*",
        "#017 Pidgeotto Role BFS-04",
    )
    text = replace_exact(
        text,
        "    - **[BFS-04] Fly** (`Flying` | Vật lý | Sức mạnh: `90` | Chính xác: `95%` | PP: `15`): Bay lên trời tránh đòn 1 lượt rồi lao xuống tấn công; sử dụng như Kỹ năng Địa hình Đồng hành `BFS-04 Fly` (mở khóa tại `MQ-13` Route 16) để bay nhanh toàn Kanto.",
        "    - **[BFS-04] Fly** (`Flying` | Vật lý | Sức mạnh: `90` | Chính xác: `95%` | PP: `15`): Bay lên trời tránh đòn 1 lượt rồi lao xuống tấn công; sử dụng như Kỹ năng Địa hình Đồng hành `BFS-04 Fly` *(đối chiếu `BFS-02 Fly` tại `02` Mục 0.2, mở khóa tại `MQ-13` Route 16)* để bay nhanh toàn Kanto.",
        "#017 Pidgeotto Bullet BFS-04",
    )

    # #018 Pidgeot: 06 Mục 3.2 ref
    text = replace_exact(
        text,
        "  - **Biến thể Mega Pidgeot**: Cầm `Pidgeotite` (mở khóa tại cửa hàng **Battle Tower Seven Island** sau khi thu thập đủ 15 Đá Mega tiêu biểu theo `06` dòng 3355; `BST 579`: HP 83 / ATK 80 / DEF 80 / SpA 135 / SpD 80 / SPD 121; giữ hệ `Normal / Flying`; Nội tại **No Guard** khiến mọi chiêu thức đều TẤT TRÚNG 100%, biến `Hurricane` 110 BP + 30% Hỗn loạn và `Heat Wave` thành cơn ác mộng!).",
        "  - **Biến thể Mega Pidgeot**: Cầm `Pidgeotite` (thuộc nhóm Mega Kanto dùng được ngay khi có Mega Ring hậu Silph Co. `MQ-16` / `MQ-15`, với `Pidgeotite` mở khóa ngoài Top 15 tại cửa hàng **Battle Tower Seven Island** sau khi sưu tập đủ 15 Đá Mega tiêu biểu theo `06_pokedex_121_181.md` Mục 3.2; `BST 579`: HP 83 / ATK 80 / DEF 80 / SpA 135 / SpD 80 / SPD 121; giữ hệ `Normal / Flying`; Nội tại **No Guard** khiến mọi chiêu thức đều TẤT TRÚNG 100%, biến `Hurricane` 110 BP + 30% Hỗn loạn và `Heat Wave` thành cơn ác mộng!).",
        "#018 Mega Pidgeot",
    )

    # #021 Spearow: Add SQ-16 NPC Trade #3
    text = replace_exact(
        text,
        "  - **Route 16, Route 17, Route 18**: Tỷ lệ `20%` (Ban ngày).",
        "  - **Route 16, Route 17, Route 18**: Tỷ lệ `20%` (Ban ngày).\n  - **Liên kết Nhiệm vụ Giao dịch NPC (`SQ-16` — Trade #3 Vermilion City)**: Đổi `1× Spearow` tại căn nhà gần Pokémon Fan Club lấy **`#083 Farfetch'd`** (*Ch'ding*, Lv.20, cầm vật phẩm độc quyền `Leek` +2 bậc Crit và hưởng `×1.5 EXP` giao dịch vĩnh viễn).",
        "#021 Spearow SQ-16",
    )

    # #025 Pikachu: Regional Form Season 2+, fix MQ-03 (remove Light Ball shard), add WE-05, BFS-03 Surf note
    text = replace_exact(
        text,
        "  - **Biến thể tiến hóa vùng miền (thuộc 17 Regional Forms `06` Mục 3.1)**: Dùng `Thunder Stone` lên Pikachu khi đang đứng tại **Bãi biển Nhiệt đới Resort Gorgeous (Five Island)** hoặc trao đổi với **Du khách Alola tại Vermilion Harbor** để nhận **Alolan Raichu** (`Electric / Psychic`, Nội tại `Surge Surfer`).",
        "  - **Biến thể tiến hóa vùng miền — Alolan Raichu (Roadmap Season 2+ thuộc 17 Regional Forms `06` Mục 3.1, ngoài roster 181 loài Season 1)**: Dùng `Thunder Stone` lên Pikachu khi đang đứng tại **Bãi biển Nhiệt đới Resort Gorgeous (Five Island)** hoặc trao đổi với **Du khách Alola tại Vermilion Harbor** để nhận **Alolan Raichu** (`Electric / Psychic`, Nội tại `Surge Surfer`).",
        "#025 Alolan Raichu Season 2+",
    )
    text = replace_exact(
        text,
        """  - **Viridian Forest (liên kết `MQ-03` — Vượt Rừng Viridian & Bóng Ma Của Đội Hỏa Tiễn)**: Tỷ lệ `5%` (Ban ngày; Trời Mưa/Giông tăng lên `10%`; giải cứu Pikachu khỏi bẫy Team Rocket trong `MQ-03` nhận mảnh `Light Ball` rạn nứt và tăng tỷ lệ gặp Pikachu hoang dã).
  - **Power Plant (Nhà máy Điện Kanto — liên kết `SQ-23`)**: Tỷ lệ `25%` (Mọi lúc; có `5%` cầm sẵn **Light Ball**; hoàn thành nhiệm vụ `SQ-23 Mạng Lưới Từ Trường Nhà Máy Điện` nhận **Bí Kíp Raichu Lướt Sóng** dạy chiêu `Surf` cho Pikachu/Raichu).""",
        """  - **Viridian Forest (liên kết `MQ-03` — Vượt Rừng Viridian & Bóng Ma Của Đội Hỏa Tiễn)**: Tỷ lệ `5%` (Ban ngày; Trời Mưa/Giông tăng lên `10%`; giải cứu Pikachu khỏi bẫy Team Rocket trong `MQ-03` giúp tăng nhẹ tỷ lệ gặp Pikachu hoang dã trong rừng và nhận thưởng `[TM09] Bullet Seed` [mã tuần tự `TM39` tại `02`], `5× Poké Ball`, `3× Antidote`, `2× Paralyze Heal`, `1× Oran Berry Pack` cùng `6× Mảnh Tinh Thể Côn Trùng` + `4× Mảnh Tinh Thể Điện`).
  - **Power Plant (Nhà máy Điện Kanto — liên kết `SQ-23`) & Thời tiết Mưa Bão Kanto (`WE-05`)**: Tỷ lệ `25%` tại Power Plant và xuất hiện theo đàn đặc biệt trong Sự kiện Thời tiết Động **`WE-05` (Mưa Bão Kanto)** với tỷ lệ Shiny cộng dồn (`+4 rolls`); có `5%` Pikachu hoang dã cầm sẵn **`Light Ball`** *(hoặc mua tại BP Shop `200 BP`, theo `03` Mục 5.1B)*; hoàn thành nhiệm vụ `SQ-23 Mạng Lưới Từ Trường Nhà Máy Điện` nhận **Bí Kíp Raichu Lướt Sóng** dạy chiêu `Surf` cho Pikachu/Raichu.""",
        "#025 Pikachu MQ-03 & WE-05",
    )
    text = replace_exact(
        text,
        "    - **[Bí Kíp Sự kiện SQ-23 / BFS-05] Surf** (`Water` | Đặc biệt | Sức mạnh: `90` | Chính xác: `100%` | PP: `15`): Chiêu hệ Nước Đặc biệt chuẩn mực (90/100) đánh diện rộng phủ cứng hệ Ground; mở khóa qua **Bí Kíp Raichu Lướt Sóng** từ nhiệm vụ **`SQ-23`**.",
        "    - **[Bí Kíp Sự kiện SQ-23 / BFS-05] Surf** (`Water` | Đặc biệt | Sức mạnh: `90` | Chính xác: `100%` | PP: `15`): Chiêu hệ Nước Đặc biệt chuẩn mực (90/100) đánh diện rộng phủ cứng hệ Ground; mở khóa qua **Bí Kíp Raichu Lướt Sóng** từ nhiệm vụ **`SQ-23`** *(đối chiếu `BFS-03 Surf` tại `02` Mục 0.2)*.",
        "#025 & #026 Surf SQ-23",
        expected_count=2,
    )

    # #026 Raichu: Regional Form Season 2+
    text = replace_exact(
        text,
        "  - **Biến thể Regional Form — Alolan Raichu (thuộc 17 Regional Forms `06` Mục 3.1)**:",
        "  - **Biến thể Regional Form — Alolan Raichu (Roadmap Season 2+ thuộc 17 Regional Forms `06` Mục 3.1, ngoài roster 181 loài Season 1)**:",
        "#026 Alolan Raichu Season 2+",
    )

    # #027 Sandshrew & #028 Sandslash: Regional Form Season 2+ & WE-07
    text = replace_exact(
        text,
        "  - **Biến thể Regional Form — Alolan Sandshrew (thuộc 17 Regional Forms `06` Mục 3.1)**:",
        "  - **Biến thể Regional Form — Alolan Sandshrew (Roadmap Season 2+ thuộc 17 Regional Forms `06` Mục 3.1, ngoài roster 181 loài Season 1)**:",
        "#027 Alolan Sandshrew Season 2+",
    )
    text = replace_exact(
        text,
        "  - **Biến thể Regional Form — Alolan Sandslash (thuộc 17 Regional Forms `06` Mục 3.1)**:",
        "  - **Biến thể Regional Form — Alolan Sandslash (Roadmap Season 2+ thuộc 17 Regional Forms `06` Mục 3.1, ngoài roster 181 loài Season 1)**:",
        "#028 Alolan Sandslash Season 2+",
    )
    text = replace_exact(
        text,
        "  - **Tiến hóa**: Từ `#027 Sandshrew` tại `Lv.22`.",
        "  - **Tiến hóa**: Từ `#027 Sandshrew` tại `Lv.22`.\n  - **Sự kiện Thời tiết Động — Bão Cát Sa Mạc Kanto (`WE-07`)**: Xuất hiện theo đàn đặc biệt tại Route 3, Mt. Moon Exterior, Route 9, Rock Tunnel Exterior, Victory Road & Sevault Canyon; tự động kích hoạt Nội tại ẩn **`Sand Rush` (`SPD ×2`)** ngay từ lượt 1 và tăng mạnh cơ hội săn Shiny (`+4 rolls`).",
        "#028 Sandslash WE-07",
    )

    # #029 Nidoran♀ & #032 Nidoran♂: Add SQ-16 Trade #5A/5B
    text = replace_exact(
        text,
        """- **Chuỗi Tiến hóa & Điều kiện**: **Nidoran♀** → **Nidorina** (`Lv.16`) → **Nidoqueen** (dùng `Moon Stone`).
- **Khu vực xuất hiện trong game (Kanto Habitat)**:
  - **Route 22 & Route 3**: Tỷ lệ `30%` (Cả ngày lẫn đêm).
  - **Safari Zone (Khu Đồng Cỏ)**: Tỷ lệ `20%` (Ban ngày).""",
        """- **Chuỗi Tiến hóa & Điều kiện**: **Nidoran♀** → **Nidorina** (`Lv.16`) → **Nidoqueen** (dùng `Moon Stone`).
- **Khu vực xuất hiện trong game (Kanto Habitat)**:
  - **Route 22 & Route 3**: Tỷ lệ `30%` (Cả ngày lẫn đêm).
  - **Safari Zone (Khu Đồng Cỏ)**: Tỷ lệ `20%` (Ban ngày).
  - **Liên kết Nhiệm vụ Giao dịch NPC (`SQ-16` — Trade #5A/5B, Tầng 2 Trạm Kiểm soát Route 11 / Route 5)**: Đổi `1× #032 Nidoran♂` lấy **`#029 Nidoran♀`** (*Ms. Nido*, Lv.18, IV HP/DEF 28, hưởng `×1.5 EXP` giao dịch) — hoặc đổi ngược `#029 Nidoran♀ → #032 Nidoran♂` (*Mr. Nido*).""",
        "#029 Nidoran♀ SQ-16",
    )
    text = replace_exact(
        text,
        """- **Chuỗi Tiến hóa & Điều kiện**: **Nidoran♂** → **Nidorino** (`Lv.16`) → **Nidoking** (dùng `Moon Stone`).
- **Khu vực xuất hiện trong game (Kanto Habitat)**:
  - **Route 22 & Route 3**: Tỷ lệ `30%` (Cả ngày lẫn đêm).
  - **Safari Zone (Khu Đồng Cỏ)**: Tỷ lệ `20%` (Ban ngày).""",
        """- **Chuỗi Tiến hóa & Điều kiện**: **Nidoran♂** → **Nidorino** (`Lv.16`) → **Nidoking** (dùng `Moon Stone`).
- **Khu vực xuất hiện trong game (Kanto Habitat)**:
  - **Route 22 & Route 3**: Tỷ lệ `30%` (Cả ngày lẫn đêm).
  - **Safari Zone (Khu Đồng Cỏ)**: Tỷ lệ `20%` (Ban ngày).
  - **Liên kết Nhiệm vụ Giao dịch NPC (`SQ-16` — Trade #5B/5A, Tầng 2 Trạm Kiểm soát Route 5 / Route 11)**: Đổi `1× #029 Nidoran♀` lấy **`#032 Nidoran♂`** (*Mr. Nido*, Lv.18, hưởng `×1.5 EXP` giao dịch) — hoặc đổi ngược `#032 Nidoran♂ → #029 Nidoran♀` (*Ms. Nido*).""",
        "#032 Nidoran♂ SQ-16",
    )

    # #034 Nidoking: Add Boss Raid 5★ (RLC-POI-01)
    text = replace_exact(
        text,
        "  - **Safari Zone (Khu Vực Hoàng Gia Ẩn — Post-badge 6)**: Tỷ lệ `2%` (Ban đêm; điểm **Alpha Lv.54**).",
        "  - **Safari Zone (Khu Vực Hoàng Gia Ẩn — Post-badge 6)**: Tỷ lệ `2%` (Ban đêm; điểm **Alpha Lv.54**).\n  - **Co-op Boss Raid 5★ (`03` Mục 5.1)**: Nidoking là Boss Raid 5★ chính thức hệ Poison, rơi trực tiếp Bảo vật **`[RLC-POI-01] Viper Fang Distiller`** và nguyên liệu nâng cấp Bộ Trang phục Hệ Poison PvE.",
        "#034 Nidoking Boss Raid 5★",
    )

    # #036 Clefable: Add Boss Raid 5★ (RLC-FAI-02)
    text = replace_exact(
        text,
        "  - **Mt. Moon (Đỉnh Đá Mặt Trăng — Sự kiện Đêm Trăng Tròn)**: Tỷ lệ `2%` dạng **Alpha Lv.50** (chỉ xuất hiện Ban đêm).",
        "  - **Mt. Moon (Đỉnh Đá Mặt Trăng — Sự kiện Đêm Trăng Tròn)**: Tỷ lệ `2%` dạng **Alpha Lv.50** (chỉ xuất hiện Ban đêm).\n  - **Co-op Boss Raid 5★ (`03` Mục 5.1)**: Clefable là Boss Raid 5★ chính thức hệ Fairy, rơi trực tiếp Bảo vật **`[RLC-FAI-02] Silver-Mist Purification Charm`** (gắn nhóm thưởng `[TM111] Moonblast` / mã tuần tự `TM60` tại `02`) và nguyên liệu nâng cấp Bộ Trang phục Hệ Fairy PvE.",
        "#036 Clefable Boss Raid 5★",
    )

    # #037 Vulpix & #038 Ninetales: Fix SQ-21 Season 1 vs Season 2+ Alolan Vulpix/Ninetales
    text = replace_exact(
        text,
        "  - **Biến thể Regional Form — Alolan Vulpix (thuộc 17 Regional Forms `06` Mục 3.1)**: Hệ `Ice` (Nội tại `Snow Cloak / Snow Warning`), mở khóa bằng cách đổi Vulpix Kanto với Nhà nghiên cứu Alola tại **Cinnabar Lab** hoặc săn trong **Raid 5 Sao Động Băng Seafoam** (liên kết nhiệm vụ **`SQ-21`**), sau đó dùng `Ice Stone` tiến hóa thành **Alolan Ninetales** (`Ice / Fairy`, chuyên dựng `Aurora Veil`).",
        "  - **Biến thể Regional Form — Alolan Vulpix (Roadmap Season 2+ thuộc 17 Regional Forms `06` Mục 3.1, ngoài roster 181 loài Season 1)**: Hệ `Ice` (Nội tại `Snow Cloak / Snow Warning`), dự kiến mở khóa ở Season 2+ bằng cách đổi Vulpix Kanto với Nhà nghiên cứu Alola tại **Cinnabar Lab** hoặc săn tại khu vực Động Băng Seafoam mở rộng rồi dùng `Ice Stone` tiến hóa thành **Alolan Ninetales** (`Ice / Fairy`, chuyên dựng `Aurora Veil`). *Lưu ý Season 1 (`02` `SQ-21`)*: Nhiệm vụ **`SQ-21`** tại Hang Băng Seafoam Islands chỉ đặt nền móng nghiên cứu thích nghi tuyết, trao `2× Ice Stone`, **`Snow Adaptation Charm`** *(skin Tuyết Trắng thẩm mỹ cho Vulpix/Ninetales)* và mở **Raid Articuno (`WE-02`)** — chưa có Raid 5★ săn Alolan Vulpix trong Season 1.",
        "#037 Vulpix SQ-21 & Season 2+",
    )
    text = replace_exact(
        text,
        "  - **Biến thể Regional Form — Alolan Ninetales (thuộc 17 Regional Forms `06` Mục 3.1)**: Tiến hóa từ Alolan Vulpix (đổi tại **Cinnabar Lab** hoặc săn **Raid 5 Sao Động Băng Seafoam** liên kết **`SQ-21`**) bằng `Ice Stone` (`Ice / Fairy`, `BST 505`: HP 73 / ATK 67 / DEF 75 / SpA 81 / SpD 100 / SPD 109; Nội tại `Snow Cloak / Snow Warning` gọi Tuyết bật `Aurora Veil` giảm 50% sát thương toàn đội).",
        "  - **Biến thể Regional Form — Alolan Ninetales (Roadmap Season 2+ thuộc 17 Regional Forms `06` Mục 3.1, ngoài roster 181 loài Season 1)**: Tiến hóa từ Alolan Vulpix (dự kiến mở khóa Season 2+ qua trao đổi tại **Cinnabar Lab** hoặc Động Băng Seafoam mở rộng) bằng `Ice Stone` (`Ice / Fairy`, `BST 505`: HP 73 / ATK 67 / DEF 75 / SpA 81 / SpD 100 / SPD 109; Nội tại `Snow Cloak / Snow Warning` gọi Tuyết bật `Aurora Veil` giảm 50% sát thương toàn đội). *Lưu ý Season 1 (`02` `SQ-21`)*: `SQ-21` trao `2× Ice Stone`, **`Snow Adaptation Charm`** *(skin Tuyết Trắng thẩm mỹ cho Vulpix/Ninetales)* và mở **Raid Articuno (`WE-02`)**.",
        "#038 Ninetales SQ-21 & Season 2+",
    )

    # #041 Zubat & #042 Golbat: Inner Focus Gen IX Intimidate immunity
    text = replace_exact(
        text,
        "  - **Inner Focus (Tập Trung Nội Tâm)** *[Nội tại Thường]*: Miễn nhiễm hoàn toàn trạng thái Choáng váng (Flinch).",
        "  - **Inner Focus (Tập Trung Nội Tâm)** *[Nội tại Thường]*: Miễn nhiễm hoàn toàn trạng thái Choáng váng (Flinch) **và miễn nhiễm hiệu ứng giảm ATK từ Nội tại `Intimidate`** (chuẩn Battle Engine Gen IX đồng bộ `07_moves_tms_and_abilities.md`).",
        "#041 & #042 Inner Focus Gen IX",
        expected_count=2,
    )

    # #050 Diglett & #051 Dugtrio: Regional Form Season 2+, SQ-15, WE-07
    text = replace_exact(
        text,
        "  - **Biến thể Regional Form — Alolan Diglett (thuộc 17 Regional Forms `06` Mục 3.1)**:",
        "  - **Biến thể Regional Form — Alolan Diglett (Roadmap Season 2+ thuộc 17 Regional Forms `06` Mục 3.1, ngoài roster 181 loài Season 1)**:",
        "#050 Alolan Diglett Season 2+",
    )
    text = replace_exact(
        text,
        "  - **Diglett's Cave (Hang Diglett nối Vermilion – Route 2)**: Tỷ lệ `95%` (Mọi lúc — hệ sinh thái độc tôn, cấp độ Lv.15–22 lý tưởng để chuẩn bị đánh Gym 3).",
        "  - **Diglett's Cave (Hang Diglett nối Vermilion – Route 2 — liên kết `SQ-15`)**: Tỷ lệ `95%` (Mọi lúc — hệ sinh thái độc tôn, cấp độ Lv.15–22 lý tưởng để chuẩn bị đánh Gym 3 Lt. Surge; là mục tiêu thu phục trực tiếp của nhiệm vụ phụ **`SQ-15` Đường Hầm Diglett** giúp mở khóa `BFS-02 Flash` [mã `BFS-05` tại `02`] ở Trợ lý Oak Route 2 với ≥10 loài Pokédex và nhánh đào tường đất lấy Rương `[TM110] Earth Power` [mã tuần tự `TM44` tại `02`]).",
        "#050 Diglett SQ-15",
    )
    text = replace_exact(
        text,
        "  - **Biến thể Regional Form — Alolan Dugtrio (thuộc 17 Regional Forms `06` Mục 3.1)**:",
        "  - **Biến thể Regional Form — Alolan Dugtrio (Roadmap Season 2+ thuộc 17 Regional Forms `06` Mục 3.1, ngoài roster 181 loài Season 1)**:",
        "#051 Alolan Dugtrio Season 2+",
    )
    text = replace_exact(
        text,
        """  - **Diglett's Cave (Hang Diglett)**: Tỷ lệ `5%` (Mọi lúc; xuất hiện đột biến ở **Lv.29–31** ngay từ giai đoạn Gym 3; `1%` **Alpha Lv.42**).
  - **Tiến hóa**: Từ `#050 Diglett` tại `Lv.26`.""",
        """  - **Diglett's Cave (Hang Diglett — liên kết `SQ-15`)**: Tỷ lệ `5%` (Mọi lúc; xuất hiện đột biến ở **Lv.29–31** ngay từ giai đoạn Gym 3; `1%` **Alpha Lv.42** — loài trọng tâm của nhiệm vụ phụ **`SQ-15` Đường Hầm Diglett**, hỗ trợ phá đảo Gym Lt. Surge và mở đường tới Trạm Đông Route 2 nhận `BFS-02 Flash` [mã `BFS-05` tại `02`]).
  - **Tiến hóa**: Từ `#050 Diglett` tại `Lv.26`.
  - **Sự kiện Thời tiết Động — Bão Cát Sa Mạc Kanto (`WE-07`)**: Hưởng lợi trực tiếp Bão Cát toàn bản đồ kích hoạt Nội tại ẩn **`Sand Force` (`×1.3` đòn Ground/Rock/Steel)** và **`Sand Veil` (`×1.25` né tránh)** ngay từ lượt 1 (khớp `02` `WE-07`).""",
        "#051 Dugtrio SQ-15 & WE-07",
    )

    # #052 Meowth, #053 Persian, #058 Growlithe, #059 Arcanine: Regional Form Season 2+ labels
    text = replace_exact(
        text,
        "  - **Biến thể Regional Form — Alolan Meowth (thuộc 17 Regional Forms `06` Mục 3.1)**:",
        "  - **Biến thể Regional Form — Alolan Meowth (Roadmap Season 2+ thuộc 17 Regional Forms `06` Mục 3.1, ngoài roster 181 loài Season 1)**:",
        "#052 Alolan Meowth Season 2+",
    )
    text = replace_exact(
        text,
        "  - **Biến thể Regional Form — Alolan Persian (thuộc 17 Regional Forms `06` Mục 3.1)**:",
        "  - **Biến thể Regional Form — Alolan Persian (Roadmap Season 2+ thuộc 17 Regional Forms `06` Mục 3.1, ngoài roster 181 loài Season 1)**:",
        "#053 Alolan Persian Season 2+",
    )
    text = replace_exact(
        text,
        "  - **Biến thể Regional Form — Hisuian Growlithe (thuộc 17 Regional Forms `06` Mục 3.1)**:",
        "  - **Biến thể Regional Form — Hisuian Growlithe (Roadmap Season 2+ thuộc 17 Regional Forms `06` Mục 3.1, ngoài roster 181 loài Season 1)**:",
        "#058 Hisuian Growlithe Season 2+",
    )
    text = replace_exact(
        text,
        "  - **Biến thể Regional Form — Hisuian Arcanine (thuộc 17 Regional Forms `06` Mục 3.1)**:",
        "  - **Biến thể Regional Form — Hisuian Arcanine (Roadmap Season 2+ thuộc 17 Regional Forms `06` Mục 3.1, ngoài roster 181 loài Season 1)**:",
        "#059 Hisuian Arcanine Season 2+",
    )

    # =========================================================================
    # 4. SECTION 4 SUMMARY TABLES (Lines 2903–2947)
    # =========================================================================

    # 4.1 Mega Evolution blockquote
    text = replace_exact(
        text,
        "> **Quy tắc mở khóa chuẩn (`06_pokedex_121_181.md` dòng 3352–3355)**: **Mega Ring / Key Stone** chỉ mở khóa **sau khi đánh bại Nhà Vô địch Elite Four lần đầu** (do Giáo sư Oak & Mr. Fuji trao tặng tại Đài Tưởng niệm Đá Cổ Pewter / Cinnabar). Giới hạn **tối đa 1 Mega / trận / đội**; Đá Mega chiếm ô Held Item và không thể bị gỡ bởi `Knock Off`/`Trick`; tốc độ mới của dạng Mega áp dụng ngay lượt kích hoạt.",
        "> **Quy tắc mở khóa chuẩn (đồng bộ 100% `06_pokedex_121_181.md` Mục 3.2)**: Người chơi nhận **Phôi Key Stone / Mega Ring** từ **Giáo sư Oak & Mr. Fuji** ngay **sau sự kiện giải phóng Silph Co. (Saffron City — `MQ-16` theo `02` / `MQ-15` theo `01`, trước Tứ Đại Thiên Vương)** để kích hoạt sớm nhóm Mega Kanto (`#003`, `#006`, `#009`, `#015`, `#018`), sau đó nâng cấp cộng hưởng hậu **Hall of Fame (`MQ-24`)** tại Đài Đá Cổ Quần đảo Sevii để mở khóa toàn bộ nguồn săn Đá Mega Hậu truyện qua Rematch Gym, Co-op Raid và Battle Tower. Giới hạn **tối đa 1 Mega / trận / đội**; Đá Mega chiếm ô Held Item và không thể bị gỡ bởi `Knock Off`/`Trick`; tốc độ mới của dạng Mega áp dụng ngay lượt kích hoạt.",
        "Section 4.1 Mega Ring blockquote",
    )

    # 4.2 Regional Forms header + Season 2+ NOTE + Alolan Vulpix/Ninetales row
    text = replace_exact(
        text,
        """### 4.2. Danh mục 6 Dòng Biến thể Vùng miền Chính thức thuộc 17 Regional Forms Kanto–Sevii (`#001–#060`)

| #ID Gốc | Biến thể Vùng miền | Vùng | Hệ Gốc → Hệ Mới | Chỉ số Cuối (`HP/ATK/DEF/SpA/SpD/SPD` — **BST**) | Nội tại (Thường / *Ẩn*) | Cách săn & Mở khóa Chuẩn (`06` Mục 3.1 & `02`) |
| :---: | :--- | :---: | :--- | :---: | :--- | :--- |
| #025 → #026 | **Alolan Raichu** | Alola | Electric → **Electric / Psychic** | `60/85/50/95/85/110` (**485**) | Surge Surfer / *Không có* | Dùng `Thunder Stone` lên Pikachu tại **Resort Gorgeous (Five Island)** hoặc trao đổi với Du khách Alola tại **Vermilion Harbor** *(liên kết `SQ-23` lấy Bí Kíp `Surf`)*. |
| #027 → #028 | **Alolan Sandshrew → Alolan Sandslash** | Alola | Ground → **Ice / Steel** | `75/100/120/25/65/65` (**450**) | Snow Cloak / *Slush Rush* | Bắt Alolan Sandshrew tại **Icefall Cave B2F (Four Island)** trong **Sự kiện Bão Tuyết** rồi dùng `Ice Stone` tiến hóa. |
| #037 → #038 | **Alolan Vulpix → Alolan Ninetales** | Alola | Fire → **Ice → Ice / Fairy** | `73/67/75/81/100/109` (**505**) | Snow Cloak / *Snow Warning* | Đổi Vulpix Kanto tại **Cinnabar Lab** hoặc săn trong **Raid 5 Sao Động Băng Seafoam** *(liên kết `SQ-21`)* rồi dùng `Ice Stone` tiến hóa. |""",
        """### 4.2. Danh mục 6 Dòng Biến thể Vùng miền thuộc 17 Regional Forms Kanto–Sevii (`#001–#060` — Roadmap Season 2+)

> [!NOTE]
> **Phạm vi dữ liệu & Roadmap Season 2+ (đồng bộ `06_pokedex_121_181.md` Mục 3.1)**: Toàn bộ **17 Biến thể Vùng miền** là **Phụ lục Mở rộng Hậu truyện / Roadmap Season 2+**, **KHÔNG nằm trong `pokemon_roster.json` 181 loài Season 1**. Trong Season 1, chuỗi `SQ-21`–`SQ-25` trong `02_quests_and_events.md` chỉ đặt nền móng nghiên cứu thích nghi sinh học *(cụ thể `SQ-21` tại Hang Băng Seafoam trao `2× Ice Stone`, **`Snow Adaptation Charm`** — skin Tuyết Trắng thẩm mỹ cho Vulpix/Ninetales — và mở **Raid Articuno `WE-02`**, chưa có Raid 5★ Alolan Vulpix)*.

| #ID Gốc | Biến thể Vùng miền | Vùng | Hệ Gốc → Hệ Mới | Chỉ số Cuối (`HP/ATK/DEF/SpA/SpD/SPD` — **BST**) | Nội tại (Thường / *Ẩn*) | Lộ trình Săn & Mở khóa Season 2+ (`06` Mục 3.1 & nền móng `02`) |
| :---: | :--- | :---: | :--- | :---: | :--- | :--- |
| #025 → #026 | **Alolan Raichu** | Alola | Electric → **Electric / Psychic** | `60/85/50/95/85/110` (**485**) | Surge Surfer / *Không có* | *(Season 2+)* Dùng `Thunder Stone` lên Pikachu tại **Resort Gorgeous (Five Island)** hoặc trao đổi với Du khách Alola tại **Vermilion Harbor** *(Season 1 liên kết `SQ-23` lấy Bí Kíp `Surf`)*. |
| #027 → #028 | **Alolan Sandshrew → Alolan Sandslash** | Alola | Ground → **Ice / Steel** | `75/100/120/25/65/65` (**450**) | Snow Cloak / *Slush Rush* | *(Season 2+)* Bắt Alolan Sandshrew tại **Icefall Cave B2F (Four Island)** trong **Sự kiện Bão Tuyết** rồi dùng `Ice Stone` tiến hóa *(Season 1 có manh mối nghiên cứu tại `SQ-21`)*. |
| #037 → #038 | **Alolan Vulpix → Alolan Ninetales** | Alola | Fire → **Ice → Ice / Fairy** | `73/67/75/81/100/109` (**505**) | Snow Cloak / *Snow Warning* | *(Season 2+)* Đổi Vulpix Kanto tại **Cinnabar Lab** hoặc săn tại Động Băng Seafoam mở rộng rồi dùng `Ice Stone` tiến hóa *(Season 1: `SQ-21` trao `2× Ice Stone`, **`Snow Adaptation Charm`** skin Tuyết Trắng thẩm mỹ cho Vulpix/Ninetales và mở Raid Articuno `WE-02`)*. |""",
        "Section 4.2 Regional Forms table",
    )

    # 4.3 #186 Politoed: Remove old "/ Link Cable"
    text = replace_exact(
        text,
        "| `#060 Poliwag` → `#061 Poliwhirl` | **`#186 Politoed`** | Water | Trao đổi cầm `King's Rock` **hoặc** `Linking Cord / Link Cable + King's Rock` (chơi đơn) | `90/75/75/90/100/70` (**500**) | Water Absorb, Damp / *Drizzle* |",
        "| `#060 Poliwag` → `#061 Poliwhirl` | **`#186 Politoed`** | Water | Trao đổi cầm `King's Rock` **hoặc** `Linking Cord + King's Rock` (chơi đơn) | `90/75/75/90/100/70` (**500**) | Water Absorb, Damp / *Drizzle* |",
        "Section 4.3 Politoed Linking Cord",
    )

    # 4.4 Quick Cross-Module Table (Quests, Raid 5★ & Weather, BFS, Battle Relics)
    text = replace_exact(
        text,
        """| **Nhiệm vụ Cốt truyện & Phụ** | `MQ-03`, `SQ-20`, `SQ-21`, `SQ-23`, `RQ-08` | `#025 Pikachu`, `#026 Raichu`, `#037–#038 Vulpix/Ninetales`, `#057 Primeape`, Toàn bộ 60 loài | `MQ-03` giải cứu Pikachu Viridian; `SQ-23` mở Bí Kíp `Surf` Pikachu/Raichu; `SQ-21` mở Raid 5★ Alolan Vulpix Seafoam; `SQ-20` Khe nứt Mt. Moon Alpha Annihilape; `RQ-08` trao **Shiny Charm** (`+2 rolls`, cộng dồn `Species Mastered Lv.10` `+1 roll`). |
| **Kỹ năng Địa hình Đồng hành** | `BFS-04 Fly`, `BFS-05 Surf`, `BFS-08 Dig` | `#004 Charmander`, `#007 Squirtle`, `#017 Pidgeotto`, `#025–#026 Pikachu/Raichu`, `#060 Poliwag` | Xóa bỏ hoàn toàn HM truyền thống (`02` & `07`); `BFS-04 Fly` mở tại `MQ-13` (Route 16); `BFS-05 Surf` mở tại `MQ-17` (Safari Secret House). |
| **Bảo vật Chiến đấu (`03` Mục 5.1)** | `RLC-NOR/FIR/WAT/GRA/ELE/FIG/POI/GRO/FLY/BUG/FAI-01 & 02` *(cùng 7 cặp hệ mở rộng `ICE/STE/PSY/DAR/ROC/DRA/GHO` cho Biến thể Vùng miền, Mega Charizard X & `#979 Annihilape`)* | Toàn bộ 60 loài (`#001–#060`) & Biến thể | 1 ô/Pokémon; trần PvP Rank Công `≤ +20%`, Thủ `≤ -35%` (1 lần/trận); áp dụng `Item Clause` không trùng mã `RLC` trong đội 6 Pokémon; mua bằng 40 BP hoặc thuê miễn phí qua Competitive Rental Box. |""",
        """| **Nhiệm vụ Cốt truyện, Phụ & Nghiên cứu** | `MQ-03`, `MQ-16` *(Silph Co. — `MQ-15` ở `01`)*, `SQ-15`, `SQ-16`, `SQ-20`, `SQ-21`, `SQ-23`, `RQ-02`, `RQ-08` | `#003`, `#006`, `#009`, `#015`, `#018`, `#021 Spearow`, `#025–#026 Pikachu/Raichu`, `#029/#032 Nidoran♀/♂`, `#037–#038 Vulpix/Ninetales`, `#050–#051 Diglett/Dugtrio`, `#057 Primeape`, Toàn bộ 60 loài | `MQ-03` giải cứu Pikachu Viridian (mở tăng nhẹ tỷ lệ gặp, thưởng `[TM09] Bullet Seed`, Poké Ball, thuốc giải & Mảnh Tinh Thể Côn Trùng/Điện); `MQ-16` giải phóng Silph Co. mở **Phôi Key Stone / Mega Ring** cho nhóm Mega Kanto sớm (`06` Mục 3.2); `SQ-15` Hang Diglett (`#050–#051`, mở `BFS-02 Flash` & Rương `[TM110] Earth Power`); `SQ-16` Chuỗi 5 Giao dịch NPC (`#021 Spearow` → Farfetch'd *Ch'ding*, `#029 Nidoran♀` ↔ `#032 Nidoran♂`); `SQ-20` Khe nứt Mt. Moon Alpha Annihilape; `SQ-21` Seafoam trao `2× Ice Stone`, **`Snow Adaptation Charm`** (skin Tuyết Trắng thẩm mỹ Vulpix/Ninetales) & mở Raid Articuno (`WE-02`); `SQ-23` mở Bí Kíp `Surf` Pikachu/Raichu; `RQ-02` trao `Exp. Share Module`; `RQ-08` trao **Shiny Charm** (`+2 rolls`, cộng dồn `Species Mastered Lv.10` `+1 roll`). |
| **Boss Raid 5★ (`03` Mục 5.1) & Thời tiết Động (`WE-05`, `WE-07`)** | `Raid 5★` (`03` Mục 5.1), `WE-05`, `WE-07` | `#003 Venusaur`, `#006 Charizard`, `#009 Blastoise`, `#025 Pikachu`, `#028 Sandslash`, `#034 Nidoking`, `#036 Clefable`, `#051 Dugtrio` | **5 Boss Raid 5★ chuẩn `03` Mục 5.1**: `#003 Venusaur` (`RLC-GRA-01`), `#006 Charizard` (`RLC-FIR-01`), `#009 Blastoise` (`RLC-WAT-01`), `#034 Nidoking` (`RLC-POI-01`), `#036 Clefable` (`RLC-FAI-02`); **Đàn Thời tiết Động (`02`)**: **`WE-05` Mưa Bão Kanto** (tăng đàn `#025 Pikachu`, nguồn săn `Light Ball` & `+4 rolls` Shiny) và **`WE-07` Bão Cát Sa Mạc Kanto** (tăng đàn `#028 Sandslash` `Sand Rush` & hỗ trợ `#051 Dugtrio` `Sand Force`/`Sand Veil`). |
| **8 Kỹ năng Địa hình Đồng hành (`07` Mục 3 ↔ `02` Mục 0.2)** | `BFS-01 Cut`, `BFS-02 Flash`, `BFS-03 Rock Smash`, `BFS-04 Fly`, `BFS-05 Surf`, `BFS-06 Strength`, `BFS-07 Waterfall`, `BFS-08 Dive & Whirlpool` | `#001 Bulbasaur`, `#004/#006 Charmander/Charizard`, `#007–#009 Squirtle–Blastoise`, `#017–#018 Pidgeotto/Pidgeot`, `#022 Fearow`, `#025–#026 Pikachu/Raichu`, `#027–#028 Sandshrew/Sandslash`, `#031/#034 Nidoqueen/Nidoking`, `#035–#036 Clefairy/Clefable`, `#046–#047 Paras/Parasect`, `#054–#055 Psyduck/Golduck`, `#056–#057 Mankey/Primeape`, `#060 Poliwag` | Xóa bỏ hoàn toàn HM truyền thống (`02` & `07`): `BFS-01 Cut` (`MQ-08`, `#001`, `#004`, `#028`, `#046–#047`); `BFS-02 Flash` *(↔ `BFS-05` ở `02`, `SQ-15`, `#025–#026`, `#035–#036`)*; `BFS-03 Rock Smash` *(↔ `BFS-06` ở `02`, `MQ-05`, `#027–#028`, `#056–#057`)*; `BFS-04 Fly` *(↔ `BFS-02` ở `02`, `MQ-13`, `#006`, `#017–#018`, `#022`)*; `BFS-05 Surf` *(Safari Secret House: `MQ-17` theo `01`/`07` ↔ `MQ-14` / `BFS-03 Surf` trong `02` do `MQ-17` ở `02` là Gym Sabrina)*; `BFS-06 Strength` (`SQ-12`), `BFS-07 Waterfall` (`MQ-27`) & `BFS-08 Dive & Whirlpool` (`MQ-26`/`SQ-24`). **Lưu ý**: `Dig` là **`[TM28]`** (`MQ-06`), **KHÔNG** thuộc 8 `BFS` theo `07` Mục 3 *(đối chiếu nhánh phụ thoát hang `Dig` tại `02` Mục 0.2 / `SQ-15`)*. |
| **Bảo vật Chiến đấu (`03` Mục 5.1)** | `RLC-NOR/FIR/WAT/GRA/ELE/FIG/POI/GRO/FLY/BUG/FAI-01 & 02` *(cùng 7 cặp hệ mở rộng `ICE/STE/PSY/DAR/ROC/DRA/GHO` cho Biến thể Vùng miền, Mega Charizard X & `#979 Annihilape`)* | Toàn bộ 60 loài (`#001–#060`) & Biến thể | 1 ô/Pokémon; trần PvP Rank Công `≤ +20%`, Thủ `≤ -35%` (1 lần/trận); giá chuẩn BP Shop **`150 BP`** *(hoặc nâng cấp từ Vật phẩm nguyên tác tương ứng + **`50 BP`**, theo `03` Mục 5.1)* hoặc thuê miễn phí qua Competitive Rental Box; trong **VGC Doubles 4v4 / Ranked Singles 3v3**, áp dụng **`Item Clause`** dùng chung nhóm kiểm tra trùng giữa Bảo vật Nhóm A (`RLC-*`) và Vật phẩm nguyên tác ánh xạ 1-1 của nó (`RLC-FLY-02 ↔ Heavy-Duty Boots`, `RLC-POI-02 ↔ Black Sludge`, `RLC-FIR-01 ↔ Charcoal`). |""",
        "Section 4.4 Quick Cross-Module Table",
    )

    if had_crlf:
        text = text.replace("\n", "\r\n")
    TARGET.write_text(text, encoding="utf-8")
    print("Successfully updated", TARGET)


if __name__ == "__main__":
    main()
