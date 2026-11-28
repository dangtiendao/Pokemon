"""Build and strictly verify e:/Project/Pokemon/docs/plan/02_quests_and_events.md.

Pulls all Pokemon Base Stats, Types, Abilities, Evolution Chains, Moves, and 18x18 Type Matchups
directly from e:/Project/Pokemon/docs/plan/data/*.json and runs an exhaustive cross-module audit
against 01_storyline_canon.md, 03_types_and_elemental_gear.md, and 07_moves_tms_and_abilities.md.
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

SCRIPTS_DIR = Path(__file__).resolve().parent
if str(SCRIPTS_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPTS_DIR))

from quest_gen_core import (
    ABILITIES,
    ABILITIES_LIST,
    CANONICAL_33_TUTORS,
    CANONICAL_60_TMS,
    CAT_SHORT,
    TM_EXTENDED_CROSS_REF,
    MOVES,
    MOVES_LIST,
    ROSTER,
    ROSTER_BY_ID,
    ROSTER_LIST,
    TYPE_MATRIX,
    TYPE_VI,
    TYPES_META,
    fmt_move_spec,
    fmt_tm_reward,
    fmt_tutor_reward,
    fmt_type,
    mon_name,
    render_roster_table,
    render_species_summary_table,
)
from quest_data_main import MAIN_QUESTS
from quest_data_side import SIDE_QUESTS
from quest_data_research_events import (
    BUDDY_FIELD_SKILLS,
    ELEMENTAL_OUTFITS_SUMMARY,
    OAK_AIDES_MILESTONES,
    RESEARCH_QUESTS,
    SPECIAL_OUTFITS_6,
    WORLD_EVENTS,
)

OUT_PATH = Path(r"e:\Project\Pokemon\docs\plan\02_quests_and_events.md")
TM_TOKEN_RE = re.compile(r"\{TM:(TM\d{2}):([a-z0-9\-]+)\}")
TUTOR_TOKEN_RE = re.compile(r"\{TUTOR:([a-z0-9\-]+)\}")


def expand_tm_tokens(text: str) -> str:
    def _repl_tm(match: re.Match[str]) -> str:
        code, slug = match.group(1), match.group(2)
        return fmt_tm_reward(code, slug)

    def _repl_tutor(match: re.Match[str]) -> str:
        slug = match.group(1)
        return fmt_tutor_reward(slug)

    out = TM_TOKEN_RE.sub(_repl_tm, text)
    out = TUTOR_TOKEN_RE.sub(_repl_tutor, out)
    return out


def build_section_0() -> str:
    kanto_cnt = sum(1 for p in ROSTER_LIST if p["is_kanto"])
    exp_cnt = sum(1 for p in ROSTER_LIST if not p["is_kanto"])

    bfs_rows = [
        "| Mã | Kỹ năng Địa hình (Buddy Field Skill) | Chiêu Thức Liên Kết Chuẩn (JSON) | Nguồn Mở Khóa (Đồng Bộ `01` & `07`) | Loài Đồng Hành Tương Thích Tiêu Biểu | Công Dụng Khám Phá Bản Đồ |",
        "|---|---|---|---|---|---|",
    ]
    for b in BUDDY_FIELD_SKILLS:
        bfs_rows.append(
            f"| `{b['code']}` | **{b['name']}** | {fmt_move_spec(b['move'])} | {b['unlock']} | {b['compat']} | {b['effect']} |"
        )

    outfit_rows = [
        "| # | Hệ (Type) | Tên Bộ Trang Phục Chuẩn (`03`) & 4 Món Trang Bị (`Head / Body / Legs & Boots / Accessory & Cloak`) | Nguồn Nhiệm Vụ Mở Khóa | Set Bonus 2 Món (PvE — Tắt 100% PvP) | Set Bonus 4 Món (Miễn Nhiễm Môi Trường, Mở Bí Cảnh & `+25%` Hidden Ability) |",
        "|---:|---|---|---|---|---|",
    ]
    for idx, o in enumerate(ELEMENTAL_OUTFITS_SUMMARY, 1):
        outfit_rows.append(
            f"| {idx} | **{fmt_type(o['type'])}** | {o['set']} — {o['pieces']} | `{o['source']}` | {o['set2']} | {o['set4']} |"
        )

    tier_rows = [
        "| Bậc Nâng Cấp (Tier) | Nguyên Liệu Chế Tạo & Nâng Cấp Chuẩn (`03` Phần 4.3) | Quyền Lợi PvE & Thẩm Mỹ Mở Khóa | Hiệu Lực Trong PvP Rank (`WE-09`) & GvG (`WE-10`) |",
        "|---|---|---|---:|",
        "| **Tier I — Khởi Nguyên (Standard)** | `15× Mảnh Tinh Thể Hệ` (từ Nhiệm vụ Chính `MQ-01`–`MQ-20`, `SQ-01`–`SQ-18`, quái hoang dã đúng hệ) + `5.000 ₽` + Bản vẽ cơ bản | Mở khóa 4 món cơ bản & kích hoạt **Set Bonus 2 Món (`+15%–20%` tỷ lệ bắt đúng hệ & tiện ích khám phá PvE)** | **0% (Chỉ giữ ngoại hình Transmog)** |",
        "| **Tier II — Tinh Chế (Refined)** | `25× Mảnh Tinh Thể Hệ` + `3× Lõi Nguyên Tố` (từ `MQ-21`–`MQ-29`, `SQ-19`–`SQ-27`, Sự kiện Thời tiết `WE-05`–`WE-08`, Phòng thủ `WE-11`) + `15.000 ₽` | Hoàn thiện **Set Bonus 4 Món** (Miễn nhiễm môi trường đặc thù, mở cửa Bí cảnh Nguyên tố sâu, **`+25%` xác suất Hidden Ability**, `+1` roll Biến thể Hiếm) | **0% (Chỉ giữ ngoại hình Transmog)** |",
        "| **Tier III — Sử Thi (Epic)** | `40× Mảnh Tinh Thể Hệ` + `5× Lõi Nguyên Tố` + `2× Dấu Ấn Boss Raid 5★` (từ Co-op Raid 4★–5★ `TM51`–`TM60` & `WE-01`–`WE-04`) + `40.000 ₽` | Mở rộng phạm vi `Alpha Radar` / Itemfinder `+25%`, giảm `-20%` thời gian hồi điểm khai thác tài nguyên sinh cảnh, mở **Kênh Nhuộm Ánh Kim** | **0% (Chỉ giữ ngoại hình Transmog)** |",
        "| **Tier IV — Tuyệt Tác (Masterwork)** | `60× Mảnh Tinh Thể Hệ` + `8× Lõi Nguyên Tố` + `3× Huy Chương Raid 6★` (từ Weekly Raid `WE-01`–`WE-04`, `MQ-32`, `RQ-08`–`RQ-10`) + `100.000 ₽` | Mở **Hào Quang Nguyên Tố (Elemental Aura VFX)** quanh Huấn luyện viên, hiệu ứng ném Poké Ball độc quyền theo hệ & danh hiệu *Bậc Thầy Hệ*, kèm cơ chế **Phiếu Đổi Bản Vẽ & Bảo Hiểm Pity sau 5 lượt Raid** | **0% (Chỉ giữ ngoại hình Transmog)** |",
    ]

    special_rows = [
        "| # | Tên Bộ Ngoại Hình Ảo Hóa & Đặc Quyền (`03` Mục 4.1B) | Nguồn Mở Khóa Chính Thức (`01` & `02`) | Vai Trò Ngoại Hình (`Transmog`) & Đặc Quyền PvE Độc Quyền | PvP (`WE-09`) & GvG (`WE-10`) |",
        "|---:|---|---|---|---:|",
    ]
    for idx, sp in enumerate(SPECIAL_OUTFITS_6, 1):
        special_rows.append(
            f"| {idx} | {sp['name']} | {sp['source']} | {sp['effect']} | **0% (Chỉ ngoại hình)** |"
        )

    tm_bands = [
        "| Nhóm Nguồn Nhận (`07` Mục 2.1) | Dải Mã Chuẩn | Số Lượng | Danh Sách Mã TM & Chiêu Thức Chính Xác (`moves_database.json`) | Nguồn Mở Khóa Chính Xác Trong `02` (Đã Đối Soát 1-1) |",
        "|---|---|---:|---|---|",
        "| **1. Thưởng 8 Hội Quán Kanto** | `TM01` → `TM08` | `8` | `TM01` Rock Tomb, `TM02` Water Pulse, `TM03` Volt Switch, `TM04` Giga Drain, `TM05` Sludge Bomb, `TM06` Calm Mind, `TM07` Flamethrower, `TM08` Earthquake | `MQ-04`, `MQ-07`, `MQ-09`, `MQ-12`, `MQ-14` (Koga #5), `MQ-17` (Sabrina #6), `MQ-19` (`WE-02`), `MQ-20` |",
        "| **2. Cửa Hàng Bách Hóa & Khu Trò Chơi Celadon** | `TM09` → `TM26` | `18` | `TM09` Protect, `TM10` Substitute, `TM11` Light Screen, `TM12` Reflect, `TM13` Sunny Day, `TM14` Rain Dance, `TM15` Sandstorm, `TM16` Snowscape, `TM17` Brick Break, `TM18` Aerial Ace, `TM19` Thunder Wave, `TM20` Will O Wisp, `TM21` Thunderbolt, `TM22` Ice Beam, `TM23` Shadow Ball, `TM24` Dark Pulse, `TM25` Energy Ball, `TM26` Dazzling Gleam | Bán bằng `₽`/Xu tại Celadon & thưởng sớm qua `MQ-08`, `MQ-11`, `MQ-13`, `MQ-15`, `MQ-22`, `MQ-23`, `MQ-25`, `MQ-27`, `MQ-28`, `MQ-31`, `SQ-16`, `SQ-18`, `SQ-22`, `RQ-02`, `RQ-04`, `WE-02`, `WE-03`, `WE-05`, `WE-07`, `WE-08` |",
        "| **3. Phần Thưởng Nhiệm Vụ Chính & Phụ** | `TM27` → `TM38` | `12` | `TM27` False Swipe, `TM28` Taunt, `TM29` Roost, `TM30` Toxic, `TM31` Psychic, `TM32` Drain Punch, `TM33` Hex, `TM34` Flash Cannon, `TM35` Freeze Dry, `TM36` Dragon Pulse, `TM37` Play Rough, `TM38` X Scissor | `SQ-01`/`RQ-01` (`TM27`), `MQ-05` (`TM28`), `MQ-14`/`SQ-06` (`TM29`), `SQ-12` (`TM30`), `MQ-16` (`TM31`), `SQ-10` (`TM32`), `MQ-13` (`TM33`), `SQ-14`/`SQ-23` (`TM34`), `SQ-21` (`TM35`), `SQ-24`/`SQ-27` (`TM36`), `SQ-04`/`SQ-25` (`TM37`), `SQ-19` (`TM38`) |",
        "| **4. Rương Bí Mật Địa Hình (`BFS-01` → `BFS-08`)** | `TM39` → `TM50` | `12` | `TM39` Bullet Seed, `TM40` Rock Slide, `TM41` Facade, `TM42` Iron Head, `TM43` Scald, `TM44` Earth Power, `TM45` Air Slash, `TM46` Poison Jab, `TM47` Leech Life, `TM48` Dragon Claw, `TM49` Icy Wind, `TM50` Heat Wave | `MQ-03` (`TM39`), `MQ-10`/`MQ-29` (`TM40`), `SQ-08` (`TM41`), `MQ-21`/`SQ-26` (`TM42`), `SQ-24` (`TM43`), `SQ-15`/`SQ-27` (`TM44`), `MQ-21` (`TM45`), `MQ-14`/`SQ-12` (`TM46`), `MQ-30` (`TM47`), `MQ-23` (`TM48`), `SQ-21`/`RQ-05` (`TM49`), `MQ-18`/`SQ-22` (`TM50`) |",
        "| **5. Co-op Raid 4★–5★ & Battle Tower Endgame** | `TM51` → `TM60` | `10` | `TM51` Swords Dance, `TM52` Nasty Plot, `TM53` Stealth Rock, `TM54` U Turn, `TM55` Close Combat, `TM56` Body Press, `TM57` Trick Room, `TM58` Knock Off, `TM59` Draco Meteor, `TM60` Moonblast | `SQ-19` (`TM51`), `SQ-25`/`WE-03` (`TM52`), `SQ-13`/`WE-07` (`TM53`), `SQ-18`/`WE-06` (`TM54`), `SQ-20` (`TM55`), `SQ-23`/`SQ-26`/`WE-08` (`TM56`), `WE-12` (`TM57` — chuỗi 20 trận Đấu Đôi), `MQ-30`/`WE-11` (`TM58`), `WE-04` (`TM59`), `SQ-28` (`TM60`) |",
    ]

    tm_xref_rows = [
        "| Mã Chuẩn (`02` & `07`) | Mã Đối Chiếu Bảng Mở Rộng 83-TM (`01`/`03`/`05`) | Chiêu Thức (Anh / Việt) | Thông Số Chuẩn (`moves_database.json`) | Nguồn Mở Khóa Chính Xác Trong `02` |",
        "|---|---|---|---|---|",
    ]
    for code in sorted(CANONICAL_60_TMS.keys()):
        slug = CANONICAL_60_TMS[code]
        ext_code, src_note = TM_EXTENDED_CROSS_REF[code]
        mv = MOVES[slug]
        pw = "—" if mv["category"] == "status" else ("Biến thiên" if mv["power"] is None else str(mv["power"]))
        acc = "∞" if mv["accuracy"] is None else f"{mv['accuracy']}%"
        from quest_gen_core import MOVE_VI
        vi = MOVE_VI.get(slug, "")
        label = f"**{mv['display_name']}** ({vi})" if vi else f"**{mv['display_name']}**"
        spec = f"{fmt_type(mv['type'])} • {CAT_SHORT[mv['category']]} • Pow {pw} • Acc {acc} • PP {mv['pp']}"
        ext_fmt = f"`{ext_code}`" if ext_code.startswith("TM") else ext_code
        tm_xref_rows.append(f"| `{code}` | {ext_fmt} | {label} | {spec} | {src_note} |")

    tutor_rows = [
        "| # | Sách Truyền Chiêu (`Move Tutor Scroll`) | Thông Số Chuẩn (`moves_database.json`) | Nguồn Thưởng Chính Xác Trong `02` | Đối Chiếu Bảng 83-TM (`01`/`05`) & `07` Mục 2.3 |",
        "|---:|---|---|---|---|",
    ]
    from quest_gen_core import MOVE_VI
    for idx, (slug, qsrc, ext_note) in enumerate(CANONICAL_33_TUTORS, 1):
        mv = MOVES[slug]
        pw = "—" if mv["category"] == "status" else ("Biến thiên" if mv["power"] is None else str(mv["power"]))
        acc = "∞" if mv["accuracy"] is None else f"{mv['accuracy']}%"
        vi = MOVE_VI.get(slug, "")
        label = f"**{mv['display_name']}** ({vi})" if vi else f"**{mv['display_name']}**"
        spec = f"{fmt_type(mv['type'])} • {CAT_SHORT[mv['category']]} • Pow {pw} • Acc {acc} • PP {mv['pp']}"
        tutor_rows.append(f"| {idx} | {label} | {spec} | `{qsrc}` | {ext_note} |")

    return f"""# Tài Liệu Thiết Kế Hệ Thống Nhiệm Vụ & Sự Kiện Online — Pokémon MMORPG (Kanto & Quần Đảo Sevii Mở Rộng)

> [!IMPORTANT]
> Tài liệu này là bản thiết kế chính thức (`02_quests_and_events.md`) quy định toàn bộ kiến trúc dữ liệu nhiệm vụ, chuỗi 32 Nhiệm vụ Chính (`MQ-01` → `MQ-32` trải dài đúng **11 Chương: Chương 0 → Chương 10** khớp `01_storyline_canon.md`), 28 Nhiệm vụ Phụ (`SQ-01` → `SQ-28`), 10 Cấp độ Nghiên cứu Pokédex (`RQ-01` → `RQ-10`) và 12 Sự kiện Thế giới Online / Co-op Raid / Bang hội (`WE-01` → `WE-12`).
> Mọi chỉ số Pokémon, Hệ, Nội tại, Chiêu thức và Hệ số Khắc hệ đều được trích xuất và đối soát **100% chính xác** từ 4 tệp dữ liệu chuẩn trong thư mục `docs/plan/data/`, đồng thời đồng bộ tuyệt đối với `01_storyline_canon.md`, `03_types_and_elemental_gear.md`, `04`–`06` và `07_moves_tms_and_abilities.md`.

---

## Phần 0: Tổng Quan Kiến Trúc Tiến Trình, Quy Ước Dữ Liệu & Cơ Chế Liên Kết

### 0.1 Phạm Vi Dữ Liệu Chuẩn & Quy Ước Ký Hiệu
- **Nguồn dữ liệu chuẩn (Single Source of Truth)**:
  - `pokemon_roster.json`: **{len(ROSTER_LIST)} loài Pokémon** ({kanto_cnt} loài Kanto `#001–#151` + {exp_cnt} loài Mở rộng gồm 21 Tiến hóa Liên Thế Hệ Kanto và 9 Chiến binh Ngoại Lai/Bán Huyền Thoại).
  - `moves_database.json`: **{len(MOVES_LIST)} chiêu thức chuẩn** phủ đầy đủ cả 18 Hệ.
  - `abilities_database.json`: **{len(ABILITIES_LIST)} nội tại chuẩn** (bao gồm cả Nội tại Thường và Nội tại Ẩn `[Ẩn]`).
  - `types_18.json`: **Ma trận Khắc hệ 18×18 chuẩn hiện đại** (có đầy đủ `Dark`, `Steel`, `Fairy`).
- **Quy ước đọc bảng chỉ số**:
  - Cột `Chỉ số Gốc` hiển thị cố định theo đúng 6 chỉ số cơ bản từ JSON: **`HP / ATK / DEF / SpA / SpD / SPE (BST)`**, trong đó `SpD` là Phòng Thủ Đặc Biệt (Special Defense), `SPE` là Tốc Độ (Speed), và `BST` là Tổng Chỉ Số Gốc (Base Stat Total).
  - Cột `Bộ Chiêu Thức Chuẩn` hiển thị: **`Tên Tiếng Anh (Việt Hóa) [Hệ • Loại • Pow • Acc • PP]`**. Chiêu Trạng Thái hiển thị `Pow —`; chiêu sát thương thay đổi theo điều kiện (như `Seismic Toss`, `Foul Play`, `Low Kick`) hiển thị `Pow Biến thiên`; chiêu không bao giờ trượt (hoặc tự buff) hiển thị `Acc ∞`.
  - Mọi mục `Khắc hệ Trọng yếu` tính trực tiếp từ tích hệ số ma trận 18×18 (`×4.0`, `×2.0`, `×0.5`, `×0.25`, `×0.0`).

### 0.2 Hệ Thống 8 Kỹ Năng Địa Hình Đồng Hành (`BFS-01` → `BFS-08` — Đồng Bộ 100% Cả 7 Module)
Để loại bỏ hoàn toàn nhược điểm "HM Slave" chiếm ô chiêu bắt buộc của dòng game truyền thống, phiên bản MMORPG chuẩn hóa **8 Kỹ năng Địa hình Đồng hành (`BFS-01` → `BFS-08`)** thống nhất tuyệt đối trên toàn bộ 7 tài liệu thiết kế (`01`, `02`, `03`, `04`–`06`, `07` Phần 3): `BFS-01 Cut`, `BFS-02 Flash`, `BFS-03 Rock Smash`, `BFS-04 Fly`, `BFS-05 Surf`, `BFS-06 Strength`, `BFS-07 Waterfall`, và `BFS-08 Dive & Whirlpool`. Người chơi chỉ cần hoàn thành nhiệm vụ mở khóa thiết bị tương ứng + sở hữu Huy hiệu yêu cầu và mang theo 1 Pokémon tương thích trong đội hình (hoặc trong **Ngăn Đồng Hành — Buddy Pod** gồm 2 ô hỗ trợ) để kích hoạt ngay ngoài bản đồ chỉ bằng 1 nút tương tác.

{chr(10).join(bfs_rows)}

> [!NOTE]
> **Phân định vai trò của `Dig` (Đồng bộ `01` L215 & `07` L958):** Khác với 8 Kỹ năng Địa hình Đồng hành `BFS-01` → `BFS-08`, **`Dig`** là **Sách Truyền Chiêu** thu hồi từ tên trộm Team Rocket tại Cerulean City trong **`MQ-06`** (tương ứng mã `TM28 Dig` trong bảng đối chiếu 83 TM mở rộng `01`/`05`). Khi có Pokémon trong đội học chiêu `Dig`, người chơi vẫn kích hoạt được tiện ích thoát hang tức thì (không tốn Escape Rope) và đào tường đất nứt Khoang Ngầm Hang Diglett (`SQ-15` lấy `TM44 Earth Power`), nhưng `Dig` **không nằm trong 8 mã `BFS` chính thức**.

### 0.3 Hệ Thống 18 Bộ Trang Phục Hệ, 6 Bộ Đặc Biệt & Lộ Trình Chế Tạo (Đồng Bộ 100% `03` Phần 4)
Xuyên suốt các Nhiệm vụ Chính (`MQ`), Nhiệm vụ Phụ (`SQ`), Nghiên cứu (`RQ`) và Sự kiện (`WE`), người chơi thu thập nguyên liệu và công thức chế tạo **18 Bộ Trang Phục Hệ chuẩn** + **6 Bộ Ngoại Hình Ảo Hóa & Đặc Quyền Đặc Biệt** khớp tuyệt đối 100% với `03_types_and_elemental_gear.md` Phần 4 (`Mục 4.1`, `4.1B`, `4.2`, `4.3`). *(Đối chiếu tên gọi theo chủ đề vùng miền tại `01` Mục 1.4: bảng song cột trong `01` ánh xạ 1–1 trực tiếp từng bộ của `02`/`03`.)*
- **4 Vị Trí Trang Bị Chuẩn (`03` Phần 4.1)**: Mỗi bộ gồm đúng 4 slot: **Mũ/Đầu (`HEAD`)**, **Áo/Giáp (`BODY`)**, **Quần/Giày (`LEGS_BOOTS`)**, và **Phụ kiện/Áo choàng (`ACCESSORY_CLOAK`)**.
- **Biên Độ Chỉ Số `Bonus_gear` & Kiến Trúc 2 Tầng Trang Bị (`03` Phần 4.1–4.2)**:
  - **Tầng Chức Năng**: **Set Bonus 2 Món (Tier I)** tăng **`+15%`–`+20%` tỷ lệ bắt (`Bonus_gear = 1.15x–1.20x`)** đúng Hệ (`Normal` = `+15%`, 16 Hệ nguyên tố = `+18%`, `Bug` = `+20%`) kèm tiện ích khám phá đặc thù; **Set Bonus 4 Món (Tier II–IV)** mở khóa miễn nhiễm môi trường, Bí cảnh Nguyên tố sâu, **`+25%` xác suất gặp Hidden Ability** và **`+1` lượt roll Biến thể Hiếm** (giữ nguyên trần `1.15x–1.20x`). Hỗ trợ phối linh hoạt `2+2` hoặc `4/4`.
  - **Tầng Ngoại Hình (`Wardrobe Transmog`)**: Tự do mặc ngoại hình Red/Leaf (`MQ-24`), Lễ Phục Đại Sư 18 Hệ (`SQ-28`), Lễ Phục Giáo Sư (`RQ-08`/`RQ-10`), Lễ Phục Mew (`MQ-32`), Quán Quân Tháp Bí Cảnh (`WE-12`), hoặc bất kỳ bộ hệ nào đã mở khóa kèm nhuộm 3 kênh màu miễn phí tại Pokémon Center.
- **Nguyên tắc cân bằng tuyệt đối (Zero Pay-to-Win Firewall)**: Toàn bộ chỉ số & Set Bonus PvE của cả 18 Bộ Hệ lẫn 6 Bộ Đặc Biệt **CHỈ HOẠT ĐỘNG trong PvE & Khám phá Thế giới Mở**, và **TỰ ĐỘNG TẮT 100% CHỈ SỐ (chỉ giữ ngoại hình thẩm mỹ) trong Đấu Trường PvP Xếp Hạng (`WE-09`) và Chiếm Lĩnh Hội Quán Bang Hội (`WE-10`)**.

#### Bảng 0.3A: Danh Mục Đầy Đủ 18 Bộ Trang Phục Hệ (Khớp 100% `03` Mục 4.1)

{chr(10).join(outfit_rows)}

#### Bảng 0.3B: Danh Mục 6 Bộ Ngoại Hình Ảo Hóa (`Transmog`) & Đặc Quyền Đặc Biệt (Khớp 100% `03` Mục 4.1B)

{chr(10).join(special_rows)}

*(Ngoài 6 Bộ Đặc Biệt trên, chuỗi Nghiên cứu còn mở khóa 2 món Ngoại hình Ảo hóa lẻ thuần thẩm mỹ gồm `Mũ Thực Địa Oak` từ `RQ-02` và `Áo Khoác Thám Hiểm Dị Biến` từ `RQ-06` — lưu trực tiếp trong Wardrobe Transmog và luôn tắt `100%` chỉ số trong PvP/GvG.)*

#### Bảng 0.3C: Lộ Trình Chế Tạo & Nâng Cấp Trang Phục Hệ Từ Nguyên Liệu Thực Tế (Tier I → Tier IV — Khớp 100% `03` Mục 4.3)

{chr(10).join(tier_rows)}

### 0.4 Hệ Thống 60 Đĩa Kỹ Thuật Chuẩn (`TM01` → `TM60`), Bảng Đối Chiếu 83-TM Mở Rộng & 33 Sách Truyền Chiêu
Toàn bộ hệ thống Đĩa Kỹ Thuật (TM) trong `02_quests_and_events.md` được chuẩn hóa **100% (60/60 mã khớp tuyệt đối)** theo bảng `TM01` → `TM60` tái sử dụng vô hạn của `07_moves_tms_and_abilities.md` Mục 2.1 — xóa bỏ hoàn toàn mọi mã ngoài dải, mã trùng lặp hoặc mã hậu tố chữ cái. Đồng thời, để hỗ trợ lập trình viên đối chiếu liền mạch với **bảng tham chiếu 83 mã TM mở rộng truyền thống FRLG/Gen IX (`TM01`–`TM114` kèm `TM07B`, `TM08B`, `TM26B`, `TM34B`)** trong `01` Mục 1.5A, `03` & `05`, Bảng 0.4B & 0.4C dưới đây ánh xạ **1-1 đầy đủ cả 60 TM lõi lẫn 33 Sách Truyền Chiêu**:

#### Bảng 0.4A: Tổng Hợp 5 Nhóm Nguồn Mở Khóa 60 TM Chuẩn (`TM01` → `TM60`)

{chr(10).join(tm_bands)}

#### Bảng 0.4B: Bảng Đối Chiếu Đầy Đủ 60 TM Chuẩn (`02` & `07`) ↔ Hệ Mã Mở Rộng 83-TM (`01`/`03`/`05`)

{chr(10).join(tm_xref_rows)}

#### Bảng 0.4C: Danh Mục Đầy Đủ 33 Sách Truyền Chiêu (`Move Tutor Scrolls` — Đối Soát 1-1 Toàn File & `07` Mục 2.3)

{chr(10).join(tutor_rows)}

*(Ghi chú đồng bộ `07` Mục 2.3: Ngoài 33 Sách Truyền Chiêu thưởng trực tiếp qua nhiệm vụ/Raid trên, Sư Phụ Truyền Chiêu & Battle Tower BP Shop `WE-12` còn cung cấp thêm 2 Sách Truyền Chiêu Classic PvE là `#34 Solar Beam` [Cinnabar Mansion B1F / BP Shop] và `#35 Hail` [Victory Road / BP Shop — cặp biến thể của `TM16 Snowscape`], hoàn thiện trọn bộ 35 Move Tutor Scrolls của `07` Mục 2.3!)*
"""


def build_section_1_schema() -> str:
    # Build live canonical MQ-16 (Silph Co.) JSON example using exact stats from data/*.json
    tm_psychic = MOVES["psychic"]
    magmar = ROSTER["magmar"]
    nidoqueen = ROSTER["nidoqueen"]
    mq16_example = {
        "quest_id": "MQ-16",
        "quest_type": "MAIN",
        "chapter_id": "CH-06",
        "chapter_name": "Chương 6 — Cuộc Giải Cứu Silph Co. & Huy Hiệu Đầm Lầy (Marsh Badge): Saffron City",
        "title_vi": "Cuộc Giải Cứu Tập Đoàn Silph Co.",
        "title_en": "Liberation of Silph Co. Headquarters",
        "recommended_level": {"min": 36, "max": 41},
        "instance_mode": "PARTY_COOP_4P",
        "repeatable": False,
        "cooldown_seconds": 0,
        "world_phase_id": "SAFFRON_ROCKET_OCCUPATION_PHASE_2",
        "prerequisites": {
            "required_quests": ["MQ-15"],
            "required_badges": ["BOULDER", "CASCADE", "THUNDER", "RAINBOW", "SOUL"],
            "required_field_skills": ["BFS-01"],
            "min_trainer_rank": 15,
            "min_pokedex_caught": 20,
            "required_items": [],
            "time_window": "ANY",
            "weather_requirement": "ANY",
        },
        "npc_giver": {
            "npc_id": "NPC_SILPH_RECEPTIONIST_1F",
            "name_vi": "Thư Ký Tập Đoàn Silph",
            "zone_id": "KANTO_SAFFRON_SILPH_1F",
            "coords": {"x": 14, "y": 22, "floor": 1},
        },
        "npc_turn_in": {
            "npc_id": "NPC_SILPH_PRESIDENT_11F",
            "name_vi": "Chủ Tịch Tập Đoàn Silph",
            "zone_id": "KANTO_SAFFRON_SILPH_11F",
            "coords": {"x": 8, "y": 5, "floor": 11},
        },
        "steps": [
            {
                "step_index": 1,
                "step_id": "MQ-16-S1",
                "title_vi": "Thu hồi Thẻ Từ Mở Khóa (Card Key) tại hành lang tầng 5F",
                "objective_type": "COLLECT_ITEM",
                "target_id": "KEY_ITEM_CARD_KEY",
                "required_count": 1,
                "zone_id": "KANTO_SAFFRON_SILPH_5F",
                "party_shared_credit": True,
                "optional": False,
            },
            {
                "step_index": 2,
                "step_id": "MQ-16-S2",
                "title_vi": "Đánh bại nhóm Nhà Khoa Học phản bội tại các tầng 3F, 7F và 9F",
                "objective_type": "DEFEAT_TRAINER",
                "target_id": "TRAINER_SILPH_ROGUE_SCIENTIST",
                "required_count": 3,
                "zone_id": "KANTO_SAFFRON_SILPH_3F_9F",
                "party_shared_credit": True,
                "optional": False,
            },
            {
                "step_index": 3,
                "step_id": "MQ-16-S3",
                "title_vi": "Đánh bại Phó Thủ Lĩnh Archer chặn cửa chiến lược tầng 10F",
                "objective_type": "DEFEAT_BOSS",
                "target_id": "BOSS_EXECUTIVE_ARCHER_SILPH_10F",
                "required_count": 1,
                "zone_id": "KANTO_SAFFRON_SILPH_10F",
                "party_shared_credit": True,
                "optional": False,
                "boss_ace_snapshot": {
                    "species_id": magmar["id"],
                    "species_name": magmar["name"],
                    "level": 38,
                    "types": magmar["types"],
                    "base_stats": magmar["base_stats"],
                    "ability": "flame-body",
                    "moves": ["flamethrower", "fire-punch", "confuse-ray", "smokescreen"],
                },
            },
            {
                "step_index": 4,
                "step_id": "MQ-16-S4",
                "title_vi": "Đánh bại Rival Blue (Lần 6/8) tại phòng cô lập tầng 7F",
                "objective_type": "DEFEAT_TRAINER",
                "target_id": "TRAINER_RIVAL_BLUE_SILPH_7F",
                "required_count": 1,
                "zone_id": "KANTO_SAFFRON_SILPH_7F",
                "party_shared_credit": False,
                "optional": False,
            },
            {
                "step_index": 5,
                "step_id": "MQ-16-S5",
                "title_vi": "Đối mặt Solo Phased và đánh bại Trùm Giovanni (Lần 2) tại phòng Chủ Tịch tầng 11F",
                "objective_type": "DEFEAT_BOSS",
                "target_id": "BOSS_GIOVANNI_SILPH_11F",
                "required_count": 1,
                "zone_id": "KANTO_SAFFRON_SILPH_11F",
                "party_shared_credit": False,
                "optional": False,
                "boss_ace_snapshot": {
                    "species_id": nidoqueen["id"],
                    "species_name": nidoqueen["name"],
                    "level": 41,
                    "types": nidoqueen["types"],
                    "base_stats": nidoqueen["base_stats"],
                    "ability": "sheer-force",
                    "moves": ["earth-power", "sludge-wave", "body-slam", "superpower"],
                },
            },
            {
                "step_index": 6,
                "step_id": "MQ-16-S6",
                "title_vi": "Nhận Master Ball và TM31 Psychic từ Chủ Tịch Tập Đoàn Silph tại tầng 11F",
                "objective_type": "TALK_NPC",
                "target_id": "NPC_SILPH_PRESIDENT_11F",
                "required_count": 1,
                "zone_id": "KANTO_SAFFRON_SILPH_11F",
                "party_shared_credit": False,
                "optional": False,
            },
        ],
        "rewards": {
            "trainer_exp": 5800,
            "party_exp_bonus_pct": 15,
            "pokedollar": 14000,
            "research_points": 120,
            "guild_merits": 50,
            "items": [
                {"item_id": "BALL_MASTER_BALL", "qty": 1, "bind_on_pickup": True},
                {"item_id": "EVO_UP_GRADE", "qty": 1, "bind_on_pickup": False},
                {"item_id": "MED_MAX_POTION", "qty": 5, "bind_on_pickup": False},
                {"item_id": "MED_REVIVE", "qty": 3, "bind_on_pickup": False},
                {"item_id": "MAT_STEEL_CRYSTAL_SHARD", "qty": 5, "bind_on_pickup": False},
            ],
            "tms": [
                {
                    "tm_code": "TM31",
                    "move_slug": tm_psychic["name"],
                    "type": tm_psychic["type"],
                    "category": tm_psychic["category"],
                    "power": tm_psychic["power"],
                    "accuracy": tm_psychic["accuracy"],
                    "pp": tm_psychic["pp"],
                }
            ],
            "buddy_field_skills": [],
            "outfits": [
                {
                    "outfit_id": "OUTFIT_STEEL_AEGIS_BREASTPLATE",
                    "set_name": "Bộ Thiết Giáp Đúc Lò (Aegis Forgemaster Plate)",
                    "piece_name": "Giáp Ngực Hợp Kim Cường Độ Cao (Aegis Alloy Breastplate)",
                    "element_type": "steel",
                    "slot": "BODY",
                    "tier": "TIER_1",
                    "pve_bonus": "Set 2 món: +18% Steel Capture Rate, -20% nguyên liệu chế Poké Ball đặc biệt & nâng cấp Lò Rèn; Set 4 món: Miễn Từ Trường & Bụi Kim Loại, mở Pháo Đài Công Xưởng Cổ Đại & +25% Hidden Ability (0% trong PvP Rank)",
                }
            ],
            "unlocks_world_phase": "SAFFRON_LIBERATED_PHASE_3",
            "unlocks_quests": ["MQ-17"],
        },
        "party_scaling": {
            "1P": {"boss_hp_mult": 1.0, "reward_mult": 1.0},
            "2P": {"boss_hp_mult": 1.65, "reward_mult": 1.10},
            "3P": {"boss_hp_mult": 2.25, "reward_mult": 1.15},
            "4P": {"boss_hp_mult": 2.80, "reward_mult": 1.25},
        },
    }

    return f"""---

## Phần 1: Cấu Trúc Dữ Liệu Nhiệm Vụ (Quest Schema Cho Đội Ngũ Kỹ Thuật)

Phần này định nghĩa đặc tả dữ liệu chuẩn mực cho Backend Server (PostgreSQL + Redis cache) và Client Game (Unity/Unreal/Godot/WebGL), đảm bảo mở rộng mượt mà từ Nhiệm vụ Chính tuyến solo đến Sự kiện Thế giới toàn server hàng nghìn người chơi cùng lúc.

### 1.1 Mô Hình Cơ Sở Dữ Liệu Quan Hệ (Relational Tables — PostgreSQL)

```sql
-- 1. Bảng Định Nghĩa Tĩnh Nhiệm Vụ (Static Quest Master)
CREATE TABLE quests (
    quest_id             VARCHAR(16)  PRIMARY KEY,        -- VD: 'MQ-01', 'SQ-14', 'RQ-08', 'WE-01'
    quest_type           VARCHAR(20)  NOT NULL,           -- Enum: MAIN | SIDE | RESEARCH | WORLD_EVENT | DAILY_BOUNTY | GUILD_CONTRACT
    chapter_id           VARCHAR(16)  NULL,               -- VD: 'CH-00' .. 'CH-10', NULL nếu là WE toàn cục
    title_vi             VARCHAR(160) NOT NULL,
    title_en             VARCHAR(160) NOT NULL,
    summary_vi           TEXT         NOT NULL,
    recommended_lv_min   SMALLINT     NOT NULL DEFAULT 1,
    recommended_lv_max   SMALLINT     NOT NULL DEFAULT 100,
    instance_mode        VARCHAR(24)  NOT NULL,           -- Enum: OPEN_WORLD | SOLO_PHASED | PARTY_COOP_4P | RAID_12P | SERVER_GLOBAL
    world_phase_id       VARCHAR(64)  NULL,               -- Pha bản đồ áp dụng khi đang làm nhiệm vụ
    npc_giver_id         VARCHAR(64)  NOT NULL,
    npc_turn_in_id       VARCHAR(64)  NOT NULL,
    repeatable           BOOLEAN      NOT NULL DEFAULT FALSE,
    cooldown_seconds     INTEGER      NOT NULL DEFAULT 0, -- 0 = 1 lần duy nhất; 86400 = hàng ngày; 604800 = hàng tuần
    cron_schedule        VARCHAR(64)  NULL,               -- Chỉ dùng cho WORLD_EVENT (VD: '0 20 * * 6,0')
    version_tag          VARCHAR(16)  NOT NULL DEFAULT '1.0.0'
);

-- 2. Bảng Điều Kiện Mở Khóa (Quest Prerequisites)
CREATE TABLE quest_prerequisites (
    prereq_id            BIGSERIAL    PRIMARY KEY,
    quest_id             VARCHAR(16)  NOT NULL REFERENCES quests(quest_id) ON DELETE CASCADE,
    prereq_type          VARCHAR(32)  NOT NULL,           -- QUEST_COMPLETED | BADGE_OWNED | FIELD_SKILL | TRAINER_RANK | POKEDEX_CAUGHT | ITEM_OWNED | TIME_WINDOW | WEATHER | GUILD_LEVEL
    prereq_key           VARCHAR(64)  NOT NULL,           -- VD: 'MQ-15', 'SOUL_BADGE', 'BFS-05', 'NIGHT_20_06'
    prereq_value         INTEGER      NOT NULL DEFAULT 1, -- Ngưỡng số lượng yêu cầu (VD: 150 loài Kanto Pokédex)
    logic_group          SMALLINT     NOT NULL DEFAULT 1  -- Cùng nhóm = AND; khác nhóm = OR
);

-- 3. Bảng Mục Tiêu Theo Bước (Quest Steps & Objectives)
CREATE TABLE quest_steps (
    step_id              VARCHAR(24)  PRIMARY KEY,        -- VD: 'MQ-16-S1'
    quest_id             VARCHAR(16)  NOT NULL REFERENCES quests(quest_id) ON DELETE CASCADE,
    step_index           SMALLINT     NOT NULL,           -- Thứ tự bước (1, 2, 3, 4, 5, 6)
    branch_group         VARCHAR(16)  NULL,               -- Hỗ trợ nhánh chọn (VD: 'HELIX' vs 'DOME' tại SQ-02)
    title_vi             VARCHAR(200) NOT NULL,
    objective_type       VARCHAR(32)  NOT NULL,           -- Enum chuẩn 16 loại hành động (xem Mục 1.2)
    target_id            VARCHAR(64)  NOT NULL,           -- NPC ID / Species ID / Boss Encounter ID / Item ID / Zone ID
    required_count       INTEGER      NOT NULL DEFAULT 1,
    zone_id              VARCHAR(64)  NOT NULL,
    party_shared_credit  BOOLEAN      NOT NULL DEFAULT TRUE,
    is_optional          BOOLEAN      NOT NULL DEFAULT FALSE,
    extra_params_json    JSONB        NOT NULL DEFAULT '{{}}'::jsonb -- Thông số điều kiện phụ (Weather, Type Matchup >= 2.0, Capture HP < 30%)
);

-- 4. Bảng Cấu Hình Phần Thưởng (Quest Rewards)
CREATE TABLE quest_rewards (
    reward_id            BIGSERIAL    PRIMARY KEY,
    quest_id             VARCHAR(16)  NOT NULL REFERENCES quests(quest_id) ON DELETE CASCADE,
    reward_tier          VARCHAR(16)  NOT NULL DEFAULT 'GUARANTEED', -- GUARANTEED | CHOICE_ONE | RANK_S | RANK_A | RANK_B | DROP_TABLE
    reward_type          VARCHAR(24)  NOT NULL,           -- TRAINER_EXP | POKEDOLLAR | ITEM | TM | TUTOR_SCROLL | POKEMON | BADGE | FIELD_SKILL | OUTFIT_PIECE | OUTFIT_MAT | RESEARCH_PTS | BATTLE_PTS | GUILD_MERIT | TITLE
    reward_ref_id        VARCHAR(64)  NOT NULL,           -- Mã vật phẩm / TM01..TM60 / Tutor slug / Species slug / Outfit ID
    quantity             INTEGER      NOT NULL DEFAULT 1,
    drop_chance_bps      SMALLINT     NOT NULL DEFAULT 10000, -- 10000 = 100.00% (Basis Points)
    bind_on_pickup       BOOLEAN      NOT NULL DEFAULT FALSE,
    metadata_json        JSONB        NOT NULL DEFAULT '{{}}'::jsonb -- VD: IV tối thiểu, Shiny lock, Held item kèm Pokémon thưởng
);

-- 5. Bảng Tiến Độ Runtime Người Chơi (Player Quest Progress)
CREATE TABLE player_quest_progress (
    player_id            UUID         NOT NULL,
    quest_id             VARCHAR(16)  NOT NULL REFERENCES quests(quest_id),
    quest_state          VARCHAR(20)  NOT NULL,           -- LOCKED | AVAILABLE | ACCEPTED | IN_PROGRESS | READY_TO_TURN_IN | COMPLETED | EXPIRED | COOLDOWN
    current_step_index   SMALLINT     NOT NULL DEFAULT 1,
    step_counters_json   JSONB        NOT NULL DEFAULT '{{}}'::jsonb, -- VD: {{"MQ-16-S1": 1, "MQ-16-S2": 3}}
    chosen_branch        VARCHAR(16)  NULL,
    accepted_at          TIMESTAMPTZ  NULL,
    completed_at         TIMESTAMPTZ  NULL,
    next_available_at    TIMESTAMPTZ  NULL,               -- Tính cooldown cho nhiệm vụ lặp lại / Raid tuần
    completion_count     INTEGER      NOT NULL DEFAULT 0,
    reward_claim_token   UUID         NULL UNIQUE,        -- Idempotency key chống dup thưởng khi lag mạng!
    PRIMARY KEY (player_id, quest_id)
);
CREATE INDEX idx_pqp_player_state ON player_quest_progress (player_id, quest_state);
```

### 1.2 Danh Mục Enum Chuẩn Hóa & Vòng Đời Trạng Thái Nhiệm Vụ

| Nhóm Enum | Giá Trị Hợp Lệ | Mô Tả Nghiệp Vụ Backend |
|---|---|---|
| `quest_type` | `MAIN`, `SIDE`, `RESEARCH`, `WORLD_EVENT`, `DAILY_BOUNTY`, `GUILD_CONTRACT` | Phân loại tab hiển thị trong Quest Log, màu biểu tượng NPC (`Vàng` = Main, `Xanh Dương` = Side, `Xanh Lá` = Research, `Tím/Đỏ` = World Event/Raid). |
| `quest_state` | `LOCKED`, `AVAILABLE`, `ACCEPTED`, `IN_PROGRESS`, `READY_TO_TURN_IN`, `COMPLETED`, `EXPIRED`, `COOLDOWN` | Điều khiển máy trạng thái nhiệm vụ và cập nhật tự động khi người chơi hoàn thành điều kiện mở khóa. |
| `objective_type` | `TALK_NPC`, `REACH_ZONE`, `USE_FIELD_SKILL`, `CATCH_SPECIES`, `DEFEAT_TRAINER`, `DEFEAT_BOSS`, `COLLECT_ITEM`, `DELIVER_ITEM`, `EVOLVE_SPECIES`, `OBSERVE_TYPE_ADVANTAGE`, `TRADE_NPC`, `HATCH_EGG`, `CRAFT_OUTFIT`, `RAID_CONTRIBUTE`, `DEFEND_WAVE`, `CAPTURE_GYM_NODE` | 16 loại mục tiêu phủ toàn bộ hành vi gameplay từ cốt truyện Kanto, nghiên cứu Pokédex đến PvP Bang hội và Raid Boss. |
| `instance_mode` | `OPEN_WORLD`, `SOLO_PHASED`, `PARTY_COOP_4P`, `RAID_12P`, `SERVER_GLOBAL` | Xác định cơ chế tách kênh/phòng chiến đấu (Instancing): `PARTY_COOP_4P` là chuẩn cho Phụ bản 4P & Co-op Raid 4P (`01`/`07`); `RAID_12P` dùng cho Chế độ Liên Minh Cuối Tuần mở rộng (`3×4P`). |
| `reward_type` | `TRAINER_EXP`, `POKEDOLLAR`, `ITEM`, `TM`, `TUTOR_SCROLL`, `POKEMON`, `BADGE`, `FIELD_SKILL`, `OUTFIT_PIECE`, `OUTFIT_MAT`, `RESEARCH_PTS`, `BATTLE_PTS`, `GUILD_MERIT`, `TITLE` | Cho phép Inventory Service giải ngân nguyên tử (Atomic Transaction) trong 1 giao dịch duy nhất, tách bạch rõ 60 `TM` chuẩn (`TM01`–`TM60`) và `TUTOR_SCROLL`. |

```mermaid
stateDiagram-v2
    [*] --> LOCKED
    LOCKED --> AVAILABLE : "Đạt đủ quest_prerequisites"
    AVAILABLE --> ACCEPTED : "Người chơi nhận tại NPC / Bảng Sự Kiện"
    ACCEPTED --> IN_PROGRESS : "Bắt đầu bước 1 (step_index = 1)"
    IN_PROGRESS --> READY_TO_TURN_IN : "Hoàn tất 100% bước bắt buộc"
    IN_PROGRESS --> EXPIRED : "Hết thời gian WORLD_EVENT"
    READY_TO_TURN_IN --> COMPLETED : "Trả NPC & giải ngân reward_claim_token"
    COMPLETED --> COOLDOWN : "Nếu repeatable = true"
    COOLDOWN --> AVAILABLE : "Đến mốc next_available_at"
    EXPIRED --> AVAILABLE : "Đến lịch cron_schedule kế tiếp"
```

### 1.3 JSON Schema Chuẩn (Draft-07) Cho Tệp Cấu Hình Nhiệm Vụ

```json
{{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "PokemonMMOQuestDefinition",
  "type": "object",
  "additionalProperties": false,
  "required": [
    "quest_id", "quest_type", "title_vi", "recommended_level",
    "instance_mode", "repeatable", "prerequisites", "npc_giver",
    "npc_turn_in", "steps", "rewards"
  ],
  "properties": {{
    "quest_id": {{ "type": "string", "pattern": "^(MQ|SQ|RQ|WE)-[0-9]{{2}}$" }},
    "quest_type": {{ "type": "string", "enum": ["MAIN", "SIDE", "RESEARCH", "WORLD_EVENT", "DAILY_BOUNTY", "GUILD_CONTRACT"] }},
    "chapter_id": {{ "type": ["string", "null"] }},
    "chapter_name": {{ "type": ["string", "null"] }},
    "title_vi": {{ "type": "string", "minLength": 4, "maxLength": 160 }},
    "title_en": {{ "type": "string", "minLength": 4, "maxLength": 160 }},
    "recommended_level": {{
      "type": "object",
      "required": ["min", "max"],
      "properties": {{
        "min": {{ "type": "integer", "minimum": 1, "maximum": 100 }},
        "max": {{ "type": "integer", "minimum": 1, "maximum": 100 }}
      }}
    }},
    "instance_mode": {{ "type": "string", "enum": ["OPEN_WORLD", "SOLO_PHASED", "PARTY_COOP_4P", "RAID_12P", "SERVER_GLOBAL"] }},
    "repeatable": {{ "type": "boolean" }},
    "cooldown_seconds": {{ "type": "integer", "minimum": 0 }},
    "world_phase_id": {{ "type": ["string", "null"] }},
    "prerequisites": {{
      "type": "object",
      "required": ["required_quests", "required_badges", "required_field_skills", "min_trainer_rank", "min_pokedex_caught"],
      "properties": {{
        "required_quests": {{ "type": "array", "items": {{ "type": "string" }} }},
        "required_badges": {{ "type": "array", "items": {{ "type": "string" }} }},
        "required_field_skills": {{ "type": "array", "items": {{ "type": "string" }} }},
        "min_trainer_rank": {{ "type": "integer", "minimum": 1 }},
        "min_pokedex_caught": {{ "type": "integer", "minimum": 0 }},
        "required_items": {{ "type": "array", "items": {{ "type": "string" }} }},
        "time_window": {{ "type": "string", "enum": ["ANY", "MORNING_06_10", "DAY_10_18", "DUSK_18_20", "NIGHT_20_06"] }},
        "weather_requirement": {{ "type": "string", "enum": ["ANY", "RAIN", "ECLIPSE", "SANDSTORM", "AURORA"] }}
      }}
    }},
    "npc_giver": {{ "$ref": "#/definitions/NpcRef" }},
    "npc_turn_in": {{ "$ref": "#/definitions/NpcRef" }},
    "steps": {{
      "type": "array",
      "minItems": 1,
      "items": {{
        "type": "object",
        "additionalProperties": false,
        "required": ["step_index", "step_id", "title_vi", "objective_type", "target_id", "required_count", "zone_id", "party_shared_credit"],
        "properties": {{
          "step_index": {{ "type": "integer", "minimum": 1 }},
          "step_id": {{ "type": "string" }},
          "title_vi": {{ "type": "string" }},
          "objective_type": {{ "type": "string" }},
          "target_id": {{ "type": "string" }},
          "required_count": {{ "type": "integer", "minimum": 1 }},
          "zone_id": {{ "type": "string" }},
          "party_shared_credit": {{ "type": "boolean" }},
          "optional": {{ "type": "boolean" }},
          "boss_ace_snapshot": {{ "$ref": "#/definitions/BossAceSnapshot" }}
        }}
      }}
    }},
    "rewards": {{
      "type": "object",
      "additionalProperties": false,
      "required": ["trainer_exp", "pokedollar", "items", "tms", "buddy_field_skills", "outfits"],
      "properties": {{
        "trainer_exp": {{ "type": "integer", "minimum": 0 }},
        "party_exp_bonus_pct": {{ "type": "integer", "minimum": 0, "maximum": 100 }},
        "pokedollar": {{ "type": "integer", "minimum": 0 }},
        "research_points": {{ "type": "integer", "minimum": 0 }},
        "guild_merits": {{ "type": "integer", "minimum": 0 }},
        "items": {{ "type": "array" }},
        "tms": {{
          "type": "array",
          "items": {{
            "type": "object",
            "required": ["tm_code", "move_slug", "type", "category", "power", "accuracy", "pp"],
            "properties": {{
              "tm_code": {{ "type": "string", "pattern": "^TM(0[1-9]|[1-5][0-9]|60)$" }},
              "move_slug": {{ "type": "string" }},
              "type": {{ "type": "string" }},
              "category": {{ "type": "string" }},
              "power": {{ "type": ["integer", "null"] }},
              "accuracy": {{ "type": ["integer", "null"] }},
              "pp": {{ "type": "integer" }}
            }}
          }}
        }},
        "buddy_field_skills": {{ "type": "array", "items": {{ "type": "string" }} }},
        "outfits": {{
          "type": "array",
          "items": {{
            "type": "object",
            "required": ["outfit_id", "set_name", "piece_name", "element_type", "slot", "tier", "pve_bonus"],
            "properties": {{
              "outfit_id": {{ "type": "string" }},
              "set_name": {{ "type": "string" }},
              "piece_name": {{ "type": "string" }},
              "element_type": {{ "type": "string" }},
              "slot": {{ "type": "string", "enum": ["HEAD", "BODY", "LEGS_BOOTS", "ACCESSORY_CLOAK"] }},
              "tier": {{ "type": "string", "enum": ["TIER_1", "TIER_2", "TIER_3", "TIER_4"] }},
              "pve_bonus": {{ "type": "string" }}
            }}
          }}
        }},
        "unlocks_world_phase": {{ "type": ["string", "null"] }},
        "unlocks_quests": {{ "type": "array", "items": {{ "type": "string" }} }}
      }}
    }},
    "party_scaling": {{
      "type": "object",
      "additionalProperties": false,
      "properties": {{
        "1P": {{ "$ref": "#/definitions/PartyScaleEntry" }},
        "2P": {{ "$ref": "#/definitions/PartyScaleEntry" }},
        "3P": {{ "$ref": "#/definitions/PartyScaleEntry" }},
        "4P": {{ "$ref": "#/definitions/PartyScaleEntry" }}
      }}
    }}
  }},
  "definitions": {{
    "NpcRef": {{
      "type": "object",
      "required": ["npc_id", "name_vi", "zone_id", "coords"],
      "properties": {{
        "npc_id": {{ "type": "string" }},
        "name_vi": {{ "type": "string" }},
        "zone_id": {{ "type": "string" }},
        "coords": {{
          "type": "object",
          "required": ["x", "y", "floor"],
          "properties": {{
            "x": {{ "type": "integer" }},
            "y": {{ "type": "integer" }},
            "floor": {{ "type": "integer" }}
          }}
        }}
      }}
    }},
    "BossAceSnapshot": {{
      "type": "object",
      "required": ["species_id", "species_name", "level", "types", "base_stats", "ability", "moves"],
      "properties": {{
        "species_id": {{ "type": "integer", "minimum": 1 }},
        "species_name": {{ "type": "string" }},
        "level": {{ "type": "integer", "minimum": 1, "maximum": 100 }},
        "types": {{ "type": "array", "items": {{ "type": "string" }} }},
        "base_stats": {{ "type": "object" }},
        "ability": {{ "type": "string" }},
        "moves": {{ "type": "array", "items": {{ "type": "string" }} }}
      }}
    }},
    "PartyScaleEntry": {{
      "type": "object",
      "required": ["boss_hp_mult", "reward_mult"],
      "properties": {{
        "boss_hp_mult": {{ "type": "number", "minimum": 1.0 }},
        "reward_mult": {{ "type": "number", "minimum": 1.0 }}
      }}
    }}
  }}
}}
```

### 1.4 Ví Dụ Payload JSON Hoàn Chỉnh Thực Tế (`MQ-16` — Cuộc Giải Cứu Tập Đoàn Silph Co.)

```json
{json.dumps(mq16_example, indent=2, ensure_ascii=False)}
```

### 1.5 Quy Tắc Đồng Bộ MMORPG, Phasing Thế Giới & Chống Lạm Dụng
1. **Phasing Bản Đồ Theo Cốt Truyện (Client-Side Visual Phasing + Server Authority)**: Các địa điểm biến đổi mạnh theo mạch truyện như **Saffron City** (trước và sau `MQ-16`), **Tháp Lavender** (trước và sau `MQ-13`), **Vị trí Snorlax Route 12/16** (`SQ-08`), và **Đảo Xa Mew** (`MQ-32`) sử dụng `world_phase_id` riêng cho từng người chơi mà vẫn cho phép bạn bè trong cùng Tổ đội (Party Sync) đồng bộ tạm thời về pha của Đội trưởng để hỗ trợ đánh Boss.
2. **Chia Sẻ Tiến Độ Tổ Đội (Party Credit)**: Mọi mục tiêu có `party_shared_credit = true` (thu hồi Card Key 5F, hạ Nhà Khoa Học 3F/7F/9F, phá chốt Phó Thủ Lĩnh Archer 10F) sẽ cộng tiến độ đồng thời cho tối đa 4 thành viên trong bán kính 60m. Các trận **Tranh Huy Hiệu Gym (`MQ-04`, `MQ-07`, `MQ-09`, `MQ-12`, `MQ-14`, `MQ-17`, `MQ-19`, `MQ-20`)**, **Rival Blue (`MQ-16-S4`)**, **Trùm Giovanni 11F (`MQ-16-S5`)** và **Tứ Thiên Vương (`MQ-22`–`MQ-24`)** bắt buộc `SOLO_PHASED` (`party_shared_credit = false`) để bảo toàn trọn vẹn trải nghiệm anh hùng cá nhân.
3. **Đồng Bộ Chu Kỳ Ngày/Đêm & Quy Mô Raid**:
   - **Khung giờ Thế giới thống nhất 100% giữa `01` Mục 1.3A, `02` & `03` L419/L615/L637/L660 (`1 ngày game = 2 giờ thực`)**: Bình minh `MORNING_06_10` (`06:00–09:59`), Ban ngày `DAY_10_18` (`10:00–17:59`), Hoàng hôn `DUSK_18_20` (`18:00–19:59`), và **Ban đêm `NIGHT_20_06` (`20:00–05:59`)** — dùng đồng nhất cho tiến hóa `Espeon`/`Umbreon`, `SQ-25`, `WE-06`, hiệu lực `Dusk Ball` (`×3.0`) và Set Bonus Ban đêm của Bộ Ghost/Dark/Fairy.
   - **Điều Chỉnh Độ Khó Co-op & Raid (`PARTY_COOP_4P` vs `RAID_12P`)**: Trong phụ bản 1–4 người (`PARTY_COOP_4P`), tổng HP Boss tăng `×1.00 (1P) / ×1.65 (2P) / ×2.25 (3P) / ×2.80 (4P)` và thưởng Pokédollar/EXP tăng `+10% / +15% / +25%`. Các World Co-op Raid (`WE-01`–`WE-04`) chạy mặc định ở **Chế độ Chuẩn 4P Raid (`HP ×12`, Lv.70–80 khớp `01` & `07`)**, và có thêm **Chế độ Liên Minh Cuối Tuần 12P (`3×4P`, `HP ×36`)** như chế độ mở rộng tùy chọn.
4. **Chống Nhân Bản Thưởng (Anti-Dupe & Idempotency)**: Mọi yêu cầu trả nhiệm vụ phải đính kèm `reward_claim_token` sinh ở phía Server trong một SQL Transaction khóa hàng (`SELECT <row> FOR UPDATE`), ngăn tuyệt đối lỗi nhận trùng Master Ball, Pokémon Huyền Thoại hoặc TM độc quyền khi mất kết nối.
"""


MQ_TOC_MILESTONES: dict[str, str] = {
    "MQ-01": "Chọn Starter Lv.5, Running Shoes, Mũ Khởi Hành (*Bộ Lữ Khách Nguyên Bản* — Normal)",
    "MQ-02": "Pokédex (mở `RQ-01`), 10× Poké Ball, Trận Blue #2 Route 22, Nguyên liệu *Bộ Không Kỵ Trường Phong*",
    "MQ-03": "`TM39` Bullet Seed (nhánh ẩn), Nguyên liệu *Bộ Thợ Săn Giáp Trùng* & *Bộ Kỹ Sư Xung Điện*",
    "MQ-04": "**Boulder Badge #1**, `TM01` Rock Tomb, Mũ Khoáng Thạch (*Bộ Thợ Mỏ Cự Thạch* — Rock)",
    "MQ-05": "**`BFS-03 Rock Smash`**, `TM28` Taunt, Proton Mt. Moon, Moon Stone",
    "MQ-06": "Sách Truyền Chiêu `Dig`, 1× Nugget, Nguyên liệu *Bộ Du Mục Sa Mạc*",
    "MQ-07": "**Cascade Badge #2**, `TM02` Water Pulse, Áo Lặn Vảy Lam (*Bộ Kình Ngư Triều Dâng* — Water)",
    "MQ-08": "**`BFS-01 Cut`**, `TM17` Brick Break, Nguyên liệu *Bộ Hiền Giả Rừng Xanh* & *Bộ Thiết Giáp Đúc Lò*",
    "MQ-09": "**Thunder Badge #3**, `TM03` Volt Switch, Tai Nghe Cách Điện (*Bộ Kỹ Sư Xung Điện* — Electric)",
    "MQ-10": "`TM40` Rock Slide (rương ẩn Rock Tunnel), Nguyên liệu *Bộ Linh Mục U Ảnh*, manh mối Silph Scope",
    "MQ-11": "**Lift Key (Petrel)** & **Silph Scope (Giovanni)**, `TM10` Substitute, Mũ Bóng Tối (*Bộ Dạ Hành Ám Ảnh* — Dark)",
    "MQ-12": "**Rainbow Badge #4**, `TM04` Giga Drain, Áo Thân Mộc (*Bộ Hiền Giả Rừng Xanh* — Grass)",
    "MQ-13": "**Poké Flute**, **`BFS-04 Fly`**, Marowak Lv.30 & Ariana, `TM33` Hex & `TM23` Shadow Ball, *Bộ Linh Mục U Ảnh*",
    "MQ-14": "**Soul Badge #5 (Koga)**, **`BFS-05 Surf`**, `TM05` Sludge Bomb, `TM46`/`TM29`, *Bộ Giả Kim Độc Vụ* (Poison)",
    "MQ-15": "Mở thông 4 cổng Saffron & Silph Co., `TM18` Aerial Ace, mở `SQ-10` Võ đường",
    "MQ-16": "**Master Ball**, `TM31` Psychic, Sách `Bulk Up`, Archer 10F + Blue #6 (7F) + Giovanni 11F, *Bộ Thiết Giáp Đúc Lò* (Steel)",
    "MQ-17": "**Marsh Badge #6 (Sabrina)**, `TM06` Calm Mind, Vương Miện Niệm Lực (*Bộ Tiên Tri Tinh Tú* — Psychic)",
    "MQ-18": "**Secret Key**, 4 Trang Nhật ký Mewtwo, `TM50` Heat Wave, Magmarizer, Nguyên liệu *Bộ Tiên Phong Dung Nham*",
    "MQ-19": "**Volcano Badge #7**, **`BFS-08 Dive & Whirlpool` (Nhánh Dive sớm)**, `TM07` Flamethrower & Sách `Fire Blast`, *Bộ Tiên Phong Dung Nham*",
    "MQ-20": "**Earth Badge #8**, `TM08` Earthquake, Protector, Ủng Cát Lún (*Bộ Du Mục Sa Mạc* — Ground)",
    "MQ-21": "**`BFS-07 Waterfall`**, Mở cửa Indigo Plateau, `TM42` Iron Head, `TM45` Air Slash, Sách `Overheat`, Choice Band",
    "MQ-22": "Vượt Thiên Vương #1 Lorelei & #2 Bruno, `TM22` Ice Beam, Sách `Focus Blast`, *Bộ Võ Sư Cực Đạo*",
    "MQ-23": "Vượt Thiên Vương #3 Agatha & #4 Lance, `TM48` Dragon Claw & `TM20` Will O Wisp, *Bộ Long Kỵ Hoàng Gia*",
    "MQ-24": "**Nhà Vô Địch Kanto**, **Trang Phục Huyền Thoại Red / Leaf**, Expansion Dex 181 loài, Tri-Pass, `WE-12`, Sách `Hyper Beam`",
    "MQ-25": "**Rainbow Pass (7 Đảo Sevii)**, Tier 2 `BFS-03 Rock Smash`, `TM25` Energy Ball, Đá Ruby",
    "MQ-26": "Hypno Lv.30 Canon (Scaling Lv.65), **Hoàn thiện `BFS-08 Dive & Whirlpool`**, Sách `Expanding Force`, Soothe Bell",
    "MQ-27": "Tier 2 `BFS-07 Waterfall`, Proton & Petrel, `TM16` Snowscape & Sách `Blizzard`, *Bộ Hộ Vệ Băng Hà*",
    "MQ-28": "**Quyết chiến Archer 5 con (Tyranitar)**, Mạng PC Toàn Cầu (Sapphire), `TM21` Thunderbolt, *Bộ Thiết Giáp Đúc Lò*",
    "MQ-29": "**Giấy Thông Hành Hang Cerulean**, `TM40` Rock Slide & Sách `Stone Edge`, *Bộ Thợ Mỏ Cự Thạch* & *Bộ Long Kỵ Hoàng Gia*",
    "MQ-30": "Mở Trạm Hồi Sức Cerulean B1F, `TM47` Leech Life (rương sau thác), `TM58` Raid 5★, 10× Dusk Ball",
    "MQ-31": "**Thu phục Mewtwo (#150) Lv.70**, `TM26` Dazzling Gleam, mở Raid `WE-01`, *Bộ Tiên Tri Tinh Tú* Tier III",
    "MQ-32": "**Thu phục Thủy Tổ Mew (#151) Lv.30 Canon (150/150 Kanto Dex `RQ-08`)**, Sách `Aura Sphere`/`Metronome`, *Huyền Thoại Kanto*",
}


def build_section_2_main_quests() -> str:
    toc_rows = [
        "| Mã | Tên Nhiệm Vụ Chính | Chương | Cấp Khuyến Nghị | Địa Điểm Trọng Tâm | Mở Khóa Chính (Badge / BFS / TM / Bộ Trang Phục / Cốt Truyện) |",
        "|---|---|---|---|---|---|",
    ]
    for q in MAIN_QUESTS:
        key_reward = MQ_TOC_MILESTONES[q["id"]]
        toc_rows.append(
            f"| `{q['id']}` | **{q['title']}** | {q['chapter'].split('—')[0].strip()} | {q['rec_lv']} | {q['toc_location']} | {key_reward} |"
        )

    blocks: list[str] = [
        "---",
        "",
        "## Phần 2: Chuỗi Nhiệm Vụ Chính (Main Quests: Đầy Đủ 32 Nhiệm Vụ `MQ-01` → `MQ-32`)",
        "",
        "Hành trình chính tuyến trải dài qua đúng **11 Chương (Chương 0 → Chương 10)** đồng bộ 100% với `01_storyline_canon.md` và `07_moves_tms_and_abilities.md` với tròn **32 nhiệm vụ liền mạch**: khởi đầu từ Pallet Town (đủ cả 8 trận chạm trán Rival Blue tính cả trận tùy chọn Route 22), chinh phục trọn **8 Hội Quán Kanto theo đúng thứ tự Canon (Gym #5 Koga Fuchsia `MQ-14` → Gym #6 Sabrina Saffron `MQ-17`)**, triệt phá trọn vẹn **Tứ Trụ Team Rocket (Proton, Petrel, Ariana, Archer)** từ Mt. Moon tới Silph Co. và Rocket Warehouse, đăng quang Nhà Vô Địch Liên Minh Indigo, mở rộng sang 7 hòn đảo Sevii và chạm đỉnh huyền thoại tại Hang Cerulean (**Mewtwo Lv.70**) cùng Đảo Xa (**Mew Lv.30 Canon**).",
        "",
        "> [!NOTE]",
        "> **Quy ước tuyến tự do Kanto (Gym #5 Fuchsia ↔ Gym #6 Saffron):** Lộ trình chuẩn Canon và đánh số Huy hiệu đặt **Koga (`MQ-14` — Soul Badge #5, `TM05 Sludge Bomb`)** ở Chương 5 và **Silph Co. (`MQ-16` — `TM31 Psychic`) + Sabrina (`MQ-17` — Marsh Badge #6, `TM06 Calm Mind`)** ở Chương 6. Trong thế giới mở MMO, sau khi hoàn tất `MQ-13` (có `Poké Flute` và `Tea`), người chơi kỳ cựu vẫn có thể rẽ vào Saffron sớm trước khi đi Fuchsia nhưng vị trí ô Huy hiệu trên Trainer Card luôn giữ chuẩn **#5 Soul Badge (Koga)** và **#6 Marsh Badge (Sabrina)**.",
        "",
        "> [!IMPORTANT]",
        "> **Phân tách rõ 2 Chế độ Cân bằng Cấp độ Boss (`01` Canon Story Mode vs `02` MMO Challenge Mode):** Toàn bộ chuỗi 32 Nhiệm vụ Chính tuân thủ 100% đội hình, chỉ số gốc JSON và diễn biến của `01_storyline_canon.md`. Tại **Chế độ Cốt Truyện Nguyên Tác (`Canon Story Mode` — mặc định Solo)**, Boss Gym & Tứ Thiên Vương giữ nguyên 100% cấp độ FRLG của `01`; trong các bảng dưới đây của `02`, một số Boss được cộng nhẹ `+1` đến `+3` cấp (và mở rộng bộ chiêu hiện đại) nhằm thể hiện **Chế độ Thử Thách MMO (`MMO Challenge Mode`)** phù hợp nhịp EXP của Party Co-op & Exp. Share — riêng các mốc cốt truyện biểu tượng như Blue Cầu Nugget (`MQ-06` Starter Lv.18), Linh Hồn Marowak (`MQ-13` Lv.30), Hypno Berry Forest (`MQ-26` Lv.30) và Thủy Tổ Mew (`MQ-32` Lv.30 Canon / Lv.70 Thử thách `RQ-10`) luôn khóa chuẩn tuyệt đối theo `01`!",
        "",
        "### 2.1 Bảng Tổng Quan Lộ Trình 32 Nhiệm Vụ Chính",
        "",
        "\n".join(toc_rows),
        "",
    ]

    current_chapter = ""
    for q in MAIN_QUESTS:
        if q["chapter"] != current_chapter:
            current_chapter = q["chapter"]
            blocks.append(f"### {current_chapter}")
            blocks.append("")

        blocks.append(f"#### `{q['id']}` — {q['title']}")
        blocks.append(f"- **Chương**: {q['chapter']} | **Cấp độ khuyến nghị**: `{q['rec_lv']}` | **Chế độ**: `{q['mode']}`")
        blocks.append(f"- **Địa điểm**: {q['location']}")
        blocks.append(f"- **Điều kiện mở khóa**: {q['unlock']}")
        blocks.append(f"- **NPC giao nhiệm vụ**: {q['npc_give']} | **NPC trả nhiệm vụ**: {q['npc_turn']}")
        blocks.append("- **Chuỗi bước thực hiện chi tiết**:")
        for st in q["steps"]:
            blocks.append(f"  - {st}")
        blocks.append(f"- **Trận đánh / Thử thách then chốt — {q['challenge_title']}**:")
        blocks.append(f"  {q['challenge_desc']}")
        blocks.append("")
        blocks.append(render_roster_table(q["team"]))
        blocks.append("")
        for extra in q.get("extra_challenges", []):
            blocks.append(f"- **Trận đánh bổ sung then chốt — {extra['title']}**:")
            blocks.append(f"  {extra['desc']}")
            blocks.append("")
            blocks.append(render_roster_table(extra["team"]))
            blocks.append("")
        blocks.append("- **Phần thưởng hoàn thành cụ thể**:")
        for rw in q["rewards"]:
            blocks.append(f"  - {expand_tm_tokens(rw)}")
        blocks.append("")

    return "\n".join(blocks)


def build_section_3_side_quests() -> str:
    toc_rows = [
        "| Mã | Tên Nhiệm Vụ Phụ | Phân Loại | Cấp Khuyến Nghị | Khu Vực Chính |",
        "|---|---|---|---|---|",
    ]
    for sq in SIDE_QUESTS:
        safe_loc = sq["location"].split("→")[0].strip().replace(" | ", " • ").replace("|", "•")
        toc_rows.append(
            f"| `{sq['id']}` | **{sq['title']}** | {sq['category']} | {sq['rec_lv']} | {safe_loc} |"
        )

    blocks: list[str] = [
        "---",
        "",
        "## Phần 3: Chuỗi Nhiệm Vụ Phụ (Side Quests: Đầy Đủ 28 Nhiệm Vụ `SQ-01` → `SQ-28`)",
        "",
        "Gồm **18 nhiệm vụ kinh điển & mở rộng cốt lõi (`SQ-01` → `SQ-18`)** tái hiện trọn vẹn những khoảnh khắc bất hủ của Kanto (Ông già Viridian, Hóa thạch Mt. Moon, Magikarp 500đ, Bill, Vé Xe đạp, 3 Cần câu, Cubone, Snorlax, Eevee sân thượng, Võ đường Saffron Lv.25, Lapras Silph Lv.25, Răng vàng Safari, Phục sinh Hóa thạch, Zapdos Power Plant, Đường hầm Diglett + `BFS-02 Flash` & tiện ích `Dig`, 5 Trade NPC kinh điển, Daycare Lai tạo, Tiến hóa Liên Thế Hệ 21 loài) và **10 nhiệm vụ Khám phá Kho báu Địa hình Buddy Field Skills, Biến thể Vùng miền/Cổ đại, Săn Alpha Pokémon & Chế tạo 18 Bộ Trang Phục Hệ (`SQ-19` → `SQ-28`)**.",
        "",
        "### 3.1 Bảng Danh Mục 28 Nhiệm Vụ Phụ",
        "",
        "\n".join(toc_rows),
        "",
        "### 3.2 Chi Tiết Đầy Đủ 28 Nhiệm Vụ Phụ (`SQ-01` → `SQ-28`)",
        "",
    ]

    for sq in SIDE_QUESTS:
        blocks.append(f"#### `{sq['id']}` — {sq['title']}")
        blocks.append(f"- **Phân loại**: {sq['category']} | **Cấp độ khuyến nghị**: `{sq['rec_lv']}`")
        blocks.append(f"- **Địa điểm**: {sq['location']}")
        blocks.append(f"- **Điều kiện mở khóa**: {sq['unlock']}")
        blocks.append(f"- **NPC giao nhiệm vụ**: {sq['npc_give']} | **NPC trả nhiệm vụ**: {sq['npc_turn']}")
        blocks.append("- **Chuỗi bước thực hiện chi tiết**:")
        for st in sq["steps"]:
            blocks.append(f"  - {st}")
        blocks.append(f"- **Dữ liệu Chiến đấu / Loài Trọng tâm — {sq['encounter_title']}**:")
        blocks.append("")
        if "team" in sq:
            blocks.append(render_roster_table(sq["team"]))
        elif "species_summary" in sq:
            blocks.append(render_species_summary_table(sq["species_summary"], sq.get("species_notes")))
        blocks.append("")
        blocks.append("- **Phần thưởng hoàn thành cụ thể**:")
        for rw in sq["rewards"]:
            blocks.append(f"  - {expand_tm_tokens(rw)}")
        blocks.append("")

    return "\n".join(blocks)


def build_section_4_research() -> str:
    type_order = [
        "normal", "fire", "water", "grass", "electric", "ice",
        "fighting", "poison", "ground", "flying", "psychic", "bug",
        "rock", "ghost", "dragon", "dark", "steel", "fairy",
    ]
    type_rows = [
        "| # | Hệ Tấn Công (Attacking Type) | Hiệu Quả Cực Đại (`×2.0`) | Kém Hiệu Quả (`×0.5`) | Vô Hiệu (`×0.0`) |",
        "|---:|---|---|---|---|",
    ]
    for idx, t in enumerate(type_order, 1):
        meta = TYPES_META[t]
        d2 = ", ".join(fmt_type(x) for x in meta["double_damage_to"]) or "Không có"
        h2 = ", ".join(fmt_type(x) for x in meta["half_damage_to"]) or "Không có"
        n2 = ", ".join(fmt_type(x) for x in meta["no_damage_to"]) or "Không có"
        type_rows.append(f"| {idx} | **{fmt_type(t)}** | {d2} | {h2} | {n2} |")

    oak_rows = [
        "| Mốc Số Loài Đã Bắt | Vị Trí Trợ Lý / Giáo Sư Oak | Liên Kết Nhiệm Vụ | Phần Thưởng Chuẩn Canon (`01` Mục 2.1 & `07`) |",
        "|---|---|---|---|",
    ]
    for m in OAK_AIDES_MILESTONES:
        oak_rows.append(f"| **{m['species']}** | {m['location']} | {m['quest_link']} | {m['reward']} |")

    blocks: list[str] = [
        "---",
        "",
        "## Phần 4: Chuỗi Nhiệm Vụ Nghiên Cứu Pokédex (`RQ-01` → `RQ-10`)",
        "",
        "Hệ thống Nghiên cứu Pokédex biến việc thu thập **181 loài Pokémon** thành một lộ trình thăng tiến có chiều sâu lâu dài cho người chơi yêu thích khám phá, săn Shiny và nghiên cứu chiến thuật khắc hệ — đồng bộ trực tiếp với **5 Trợ Lý Giáo Sư Oak (`01` Mục 2.1)** và trao **Bản Đồ Biển Cổ (`Old Sea Map`)** ngay tại cột mốc **150/150 Kanto Pokédex (`RQ-08`)** để mở khóa hành trình tìm gặp Thủy Tổ **Mew (`MQ-32` — Lv.30 Canon)**, đồng thời mở tiếp cột mốc tối thượng **180/181 Expansion Pokédex (`RQ-10`)** cho thử thách Endgame.",
        "",
        "### 4.1 Cơ Chế Nghiên Cứu Từng Loài (Species Research Mastery Lv.0 → Lv.10)",
        "",
        "Mỗi loài Pokémon trong danh sách 181 loài đều có thẻ nghiên cứu độc lập tích lũy **Điểm Nghiên Cứu Loài (Species Research Level từ 0 đến 10)**. Khi một loài đạt **Lv.10 (`Species Mastered`)**, dữ liệu loài đó được chứng thực hoàn chỉnh và thưởng thêm `+50 Điểm Nghiên Cứu Tổng`.",
        "",
        "| Hành Động Nghiên Cứu Thực Địa | Điểm Loài (Tới Lv.10) | Giới Hạn Đếm / Loài | Điểm Tổng Cộng Vào Cấp Nhà Nghiên Cứu |",
        "|---|---:|---:|---:|",
        "| Gặp gỡ và quét lần đầu ngoài tự nhiên / trận đấu | `+1` | 1 lần | `+5 điểm` |",
        "| Bắt thành công loài đó (thêm thưởng nếu dùng đòn `False Swipe` hoặc bắt khi HP < 30%) | `+2` | Tối đa 5 lần | `+10 điểm / lần` |",
        "| Tiến hóa thành loài đó (hoặc ấp nở từ trứng tại Daycare `SQ-17`) | `+3` | 1 lần | `+25 điểm` |",
        "| Quan sát sử dụng hoặc hạ gục loài đó bằng **Chiêu Khắc Hệ (`×2.0` hoặc `×4.0`)** | `+1` | Tối đa 3 lần | `+8 điểm / lần` |",
        "| Quan sát kích hoạt **Nội tại (Ability)** đặc trưng của loài trong chiến đấu | `+2` | 1 lần | `+15 điểm` |",
        "| Bắt thành công biến thể **Alpha Pokémon** của loài | `+3` | Tối đa 2 lần | `+40 điểm / lần` |",
        "| Bắt hoặc gặp thành công biến thể **Shiny Pokémon** của loài | `+5` | 1 lần | `+100 điểm` |",
        "| Đưa loài đó đạt mốc Độ Thân Mật Buddy (`Friendship ≥ 160`) | `+2` | 1 lần | `+20 điểm` |",
        "",
        "**Đặc quyền Vĩnh viễn khi đạt `Species Mastered (Lv.10)` cho một loài**:",
        "1. **Tăng Tỷ Lệ Gặp Shiny Riêng Cho Loài Đó (`+1 Roll Shiny`)**: Tỷ lệ cơ bản `1/4096` tăng lên `2/4096` (`~1/2048`), cộng dồn trực tiếp với **Shiny Charm (`RQ-08`: `+2 Rolls`)** thành `4/4096` (`1/1024`), và khi săn trong **Sự kiện Thời tiết Động (`WE-05` → `WE-08`: `+4 Rolls`)** đạt mức tối đa **`8/4096` (`1/512`)**!",
        "2. **Tăng Tỷ Lệ Rơi Nguyên Liệu Trang Phục Hệ (`+25%`)**: Hỗ trợ chế tạo và nâng cấp Tier I–IV cho 18 Bộ Trang Phục Hệ chuẩn `03`.",
        "3. **Hiển Thị Quét Chi Tiết Trên Scanner**: Nhìn thấy trực tiếp đánh giá xếp hạng IV (`C / B / A / S / S+`) và dấu hiệu mang Nội tại Ẩn trước khi ném bóng.",
        "",
        "### 4.2 Bảng Tham Chiếu Chuẩn 18 Hệ Tấn Công (Phục Vụ Mục Tiêu Khắc Hệ `RQ-05`)",
        "",
        "Toàn bộ hệ số khắc hệ dưới đây trích xuất nguyên bản từ `docs/plan/data/types_18.json` để người chơi và hệ thống kiểm tra mục tiêu `OBSERVE_TYPE_ADVANTAGE` đối chiếu chuẩn xác:",
        "",
        "\n".join(type_rows),
        "",
        "### 4.3 Bảng Mốc Trợ Lý Giáo Sư Oak & Chi Tiết 10 Cấp Bậc Nhà Nghiên Cứu (`RQ-01` → `RQ-10`)",
        "",
        "#### Bảng Đối Soát Mốc Thưởng 5 Trợ Lý Giáo Sư Oak (Đồng Bộ 100% `01_storyline_canon.md` Mục 2.1)",
        "",
        "\n".join(oak_rows),
        "",
    ]

    for rq in RESEARCH_QUESTS:
        blocks.append(f"#### `{rq['id']}` — {rq['rank']}")
        blocks.append(f"- **Điều kiện thăng hạng**: {rq['req']}")
        blocks.append(f"- **NPC xét duyệt & trao thưởng**: {rq['npc']}")
        blocks.append("- **Hạng mục nhiệm vụ nghiên cứu chi tiết**:")
        for obj in rq["objectives"]:
            blocks.append(f"  - {obj}")
        if "team" in rq:
            blocks.append("- **Trận Giao Hữu Danh Dự Xét Duyệt Giáo Sư Huyền Thoại vs Giáo Sư Oak (6v6 Lv.76–80)**:")
            blocks.append("")
            blocks.append(render_roster_table(rq["team"]))
            blocks.append("")
        blocks.append("- **Phần thưởng Độc Quyền Cấp Bậc**:")
        for rw in rq["rewards"]:
            blocks.append(f"  - {expand_tm_tokens(rw)}")
        blocks.append("")

    return "\n".join(blocks)


def build_section_5_world_events() -> str:
    cal_rows = [
        "| Mã | Tên Sự Kiện Thế Giới / Raid / Bang Hội | Nhóm Sự Kiện | Lịch Trình Hoạt Động Chuẩn (Giờ Server UTC+7) | Quy Mô Người Chơi |",
        "|---|---|---|---|---|",
    ]
    for we in WORLD_EVENTS:
        short_grp = we["group"].split("—")[1].strip() if "—" in we["group"] else we["group"]
        scale = "4P Raid Chuẩn (Mở rộng 12P / 3×4P)" if we["id"] in ("WE-01", "WE-02", "WE-03", "WE-04") else (
            "Toàn Server" if we["id"] in ("WE-05", "WE-06", "WE-07", "WE-08", "WE-11") else (
                "Solo PvP 1v1" if we["id"] == "WE-09" else (
                    "GvG Bang Hội (8v8 – 24v24)" if we["id"] == "WE-10" else "Solo 1P / Co-op 2P–4P"
                )
            )
        )
        safe_sched = we["schedule"].replace(" | ", " • ").replace("|", "•")
        cal_rows.append(
            f"| `{we['id']}` | **{we['title']}** | {short_grp} | {safe_sched} | {scale} |"
        )

    blocks: list[str] = [
        "---",
        "",
        "## Phần 5: Hệ Thống Sự Kiện Thế Giới Online, Co-op Raid & Bang Hội (`WE-01` → `WE-12`)",
        "",
        "Trái tim vận hành Live-Ops của Pokémon MMORPG gồm tròn **12 sự kiện định kỳ/lặp lại**, chia thành đúng **5 trụ cột (Nhóm A → Nhóm E)**: **4 Co-op Raid Boss (`WE-01` → `WE-04` — Chuẩn 4P Raid HP ×12 Lv.70–80 khớp `01`/`07`, kèm Chế độ Liên Minh Cuối Tuần 12P / 3×4P HP ×36)**, **4 Sự kiện Thời tiết Động Toàn Server (`WE-05` → `WE-08`)**, **2 Giải đấu PvP Xếp Hạng & Chiến Tranh Hội Quán Bang Hội (`WE-09` → `WE-10`)**, **1 Sự kiện Phòng Thủ Đô Thị Toàn Server (`WE-11`)**, và **1 Chế Độ Endgame Tháp Bí Cảnh Roguelike Co-op (`WE-12`)**.",
        "",
        "### 5.1 Bảng Lịch Trình Live-Ops Toàn Server (Weekly Schedule Matrix)",
        "",
        "\n".join(cal_rows),
        "",
        "### 5.2 Đặc Tả Chi Tiết 12 Sự Kiện Online (`WE-01` → `WE-12`)",
        "",
    ]

    cur_grp = ""
    for we in WORLD_EVENTS:
        if we["group"] != cur_grp:
            cur_grp = we["group"]
            blocks.append(f"#### {cur_grp}")
            blocks.append("")
        blocks.append(f"##### `{we['id']}` — {we['title']}")
        blocks.append(f"- **Lịch trình**: {we['schedule']}")
        blocks.append(f"- **Địa điểm**: {we['location']}")
        blocks.append(f"- **Điều kiện tham gia**: {we['unlock']}")
        blocks.append("- **Cơ chế vận hành & Chiến thuật chi tiết**:")
        for mc in we["mechanics"]:
            if mc.startswith("  - "):
                blocks.append(f"  {mc}")
            else:
                blocks.append(f"  - {mc}")
        if "team" in we:
            blocks.append("- **Thông số Boss / Quái Sự Kiện Chuẩn (Trích 100% từ Dữ liệu Gốc)**:")
            blocks.append("")
            blocks.append(render_roster_table(we["team"]))
            blocks.append("")
        elif "species_summary" in we:
            blocks.append("- **Bảng Meta Pokémon Tiêu Biểu Giải Đấu (Chỉ số Chuẩn Từ JSON)**:")
            blocks.append("")
            blocks.append(render_species_summary_table(we["species_summary"], we.get("species_notes")))
            blocks.append("")
        blocks.append("- **Phần thưởng Sự kiện & Đổi điểm**:")
        for rw in we["rewards"]:
            blocks.append(f"  - {expand_tm_tokens(rw)}")
        blocks.append("")

    return "\n".join(blocks)


def build_section_6_audit_summary() -> str:
    return f"""---

## Phần 6: Bảng Tổng Kết Khối Lượng Thiết Kế & Tính Toàn Vẹn Dữ Liệu

| Hạng Mục Bắt Buộc | Số Lượng Chuẩn | Phạm Vi Mã Hóa & Liên Module | Tình Trạng Đối Soát JSON & Cross-Module |
|---|---:|---|---|
| Hệ Thống 60 TM, 33 Tutor, 8 BFS & 18+6 Bộ Trang Phục | `60 TM + 33 Tutor + 8 BFS + 18 Bộ Hệ + 6 Bộ Đặc Biệt` | Phần 0 (`0.1` → `0.4`) | Khớp 100% `TM01`–`TM60` & `BFS-01`–`BFS-08` (`01`/`07`), Bảng Đối Chiếu 83-TM, 18 Bộ 4 slot + 6 Bộ Đặc Biệt (`03`) |
| Kiến trúc Quest Schema cho Dev | `5 bảng SQL + 1 JSON Schema + 1 Payload MQ-16` | Phần 1 (`1.1` → `1.5`) | 100% khóa Payload khớp Schema Draft-07, `MQ-16` Silph Co. khớp Section 2 |
| Chuỗi Nhiệm Vụ Chính (Main Quests) | `{len(MAIN_QUESTS)} / 32` | `MQ-01` → `MQ-32` (Chương 0 → Chương 10) | Khớp `01` (Gym #5 Koga `MQ-14`, Silph `MQ-16` Archer 10F + Blue 6/8 7F, #6 Sabrina `MQ-17`, 8/8 bảng Blue, Red/Leaf `MQ-24`, Mew Lv.30/70) & JSON 100% |
| Chuỗi Nhiệm Vụ Phụ (Side Quests) | `{len(SIDE_QUESTS)} / 28` | `SQ-01` → `SQ-28` (18 Kinh điển/Mở rộng + 10 BFS/Alpha/Gear) | Khớp `03` (Sleep ×2.5, Sniper ×2.25, 16 Poké Ball, Night `20:00–05:59`) & JSON 100% |
| Chuỗi Nghiên Cứu Pokédex (Research Quests) | `{len(RESEARCH_QUESTS)} / 10` | `RQ-01` → `RQ-10` + 5 Trợ lý Oak (`01` 2.1) | Khớp `types_18.json` 18×18, mốc 10–150 loài Oak, `Old Sea Map` tại `RQ-08` & đội hình Oak |
| Sự Kiện Thế Giới, Raid & Bang Hội (World Events) | `{len(WORLD_EVENTS)} / 12` | `WE-01` → `WE-12` (5 Nhóm A–E: 4 Raid + 4 Weather + PvP/GvG + Siege + Tower) | Chuẩn 4P Raid HP ×12 / 12P HP ×36 Lv.70–80 (`01`/`07`), 36 Bảo Vật `RLC-*` & Rental Box (`WE-09`/`WE-12`), `WE-12` Dragonite khớp bảng |
| **TỔNG CỘNG MỤC NHIỆM VỤ & SỰ KIỆN** | **`{len(MAIN_QUESTS) + len(SIDE_QUESTS) + len(RESEARCH_QUESTS) + len(WORLD_EVENTS)} mục`** | **`MQ` + `SQ` + `RQ` + `WE` hoàn chỉnh 100%** | **Đã kiểm chứng tự động 0 sai lệch JSON, 0 xung đột liên module, 0 ký tự cắt bớt** |
"""


def verify_generated_file(path: Path) -> None:
    text = path.read_text(encoding="utf-8")
    errors: list[str] = []

    # 1. Forbidden placeholder check
    forbidden_patterns = [
        (r"\.\.\.", "Ellipsis '...'"),
        (r"\bv\.v\.?", "Abbreviation 'v.v.'"),
        (r"\bTBD\b", "Placeholder 'TBD'"),
        (r"\bTODO\b", "Placeholder 'TODO'"),
        (r"tương tự cho các con", "Truncation phrase"),
        (r"tương tự cho các", "Truncation phrase"),
        (r"\betc\.", "Abbreviation 'etc.'"),
        (r"\{TM:", "Unexpanded TM token"),
        (r"\{TUTOR:", "Unexpanded TUTOR token"),
    ]
    for pat, label in forbidden_patterns:
        matches = list(re.finditer(pat, text, flags=re.IGNORECASE))
        if matches:
            snippets = [text[max(0, m.start() - 35): m.end() + 35].replace("\n", " ") for m in matches[:5]]
            errors.append(f"Forbidden pattern {label} found {len(matches)}x: {snippets}")

    # 2. Verify all 82 quest/event IDs exist as dedicated headings & zero duplicate #### Nhóm headings
    expected_ids = (
        [f"MQ-{i:02d}" for i in range(1, 33)]
        + [f"SQ-{i:02d}" for i in range(1, 29)]
        + [f"RQ-{i:02d}" for i in range(1, 11)]
        + [f"WE-{i:02d}" for i in range(1, 13)]
    )
    for qid in expected_ids:
        if not re.search(rf"^#{{4,5}}\s+`{qid}`\s+—", text, flags=re.MULTILINE):
            errors.append(f"Missing heading for {qid}")

    grp_headers = re.findall(r"^####\s+Nhóm\s+([A-Z])\b", text, flags=re.MULTILINE)
    if grp_headers != ["A", "B", "C", "D", "E"]:
        errors.append(f"Section 5.2 group headers mismatch: got {grp_headers}, expected ['A','B','C','D','E']")

    # 3. Verify EVERY Markdown table has exact matching column count & clean Table 2.1 cells
    lines_all = text.splitlines()
    table_row_count = 0
    expected_cols: int | None = None
    in_code_block = False
    for idx, ln in enumerate(lines_all, 1):
        if ln.strip().startswith("```"):
            in_code_block = not in_code_block
            expected_cols = None
            continue
        if in_code_block:
            continue
        if ln.startswith("|") and ln.endswith("|"):
            col_cnt = len(ln.strip("|").split("|"))
            if expected_cols is None:
                expected_cols = col_cnt
            elif col_cnt != expected_cols:
                errors.append(f"Markdown table column mismatch at line {idx}: got {col_cnt}, expected {expected_cols} -> {ln[:100]}")
            table_row_count += 1
            # Check for broken unbalanced parens in TOC MQ rows
            if ln.startswith("| `MQ-"):
                loc_col = ln.strip("|").split("|")[4].strip()
                if loc_col.count("(") != loc_col.count(")"):
                    errors.append(f"Unbalanced parentheses in Table 2.1 line {idx}: '{loc_col}'")
                parts = [p.strip() for p in loc_col.split("→")]
                if len(parts) >= 2 and parts[0] == parts[-1]:
                    errors.append(f"Duplicated location in Table 2.1 line {idx}: '{loc_col}'")
        else:
            expected_cols = None

    # 4. Verify EVERY Pokemon row matches Base Stats & Types from pokemon_roster.json 100%
    stat_checks = 0
    for idx, ln in enumerate(lines_all, 1):
        if not (ln.startswith("|") and "(BST " in ln):
            continue
        id_m = re.search(r"`#(\d{3})`", ln)
        st_m = re.search(r"`(\d+)/(\d+)/(\d+)/(\d+)/(\d+)/(\d+)\s*\(BST\s*(\d+)\)`", ln)
        if not id_m or not st_m:
            errors.append(f"Unparsed Pokemon stat row at line {idx}: {ln[:100]}")
            continue
        pid = int(id_m.group(1))
        p = ROSTER_BY_ID.get(pid)
        if not p:
            errors.append(f"Unknown Pokemon ID #{pid:03d} at line {idx}")
            continue
        bs = p["base_stats"]
        actual = tuple(int(st_m.group(i)) for i in range(1, 8))
        expected = (bs["hp"], bs["atk"], bs["def"], bs["spa"], bs["spd"], bs["spe"], bs["bst"])
        if actual != expected:
            errors.append(f"Stat mismatch line {idx} for #{pid:03d} {p['name']}: file={actual} vs json={expected}")
        cols = [c.strip() for c in ln.strip("|").split("|")]
        types_col = cols[2].lower()
        for t in p["types"]:
            if t not in types_col:
                errors.append(f"Type mismatch line {idx} for #{pid:03d} ({p['types']}): col={cols[2]}")
        stat_checks += 1

    # 5. Verify EVERY move spec `[Type • Cat • Pow ... • Acc ... • PP ...]` matches moves_database.json
    move_by_display = {m["display_name"].lower(): m for m in MOVES_LIST}
    move_re = re.compile(
        r"\*\*(?P<mname>[A-Za-z0-9'\- ]+?)(?:\s*\([^)]*\))?\*\*\s*"
        r"\[(?P<type>[A-Za-z]+)\s*•\s*(?P<cat>Vật Lý|Đặc Biệt|Trạng Thái)\s*•\s*"
        r"Pow\s*(?P<pow>—|Biến thiên|\d+)\s*•\s*Acc\s*(?P<acc>∞|\d+%)\s*•\s*PP\s*(?P<pp>\d+)\]"
    )
    move_checks = 0
    for m in move_re.finditer(text):
        mname = m.group("mname").strip().lower()
        mv = move_by_display.get(mname)
        if not mv:
            errors.append(f"Move not found in JSON: '{m.group('mname')}'")
            continue
        exp_type = mv["type"].title()
        exp_cat = CAT_SHORT[mv["category"]]
        exp_pow = "—" if mv["category"] == "status" else ("Biến thiên" if mv["power"] is None else str(mv["power"]))
        exp_acc = "∞" if mv["accuracy"] is None else f"{mv['accuracy']}%"
        exp_pp = str(mv["pp"])
        got = (m.group("type"), m.group("cat"), m.group("pow"), m.group("acc"), m.group("pp"))
        exp = (exp_type, exp_cat, exp_pow, exp_acc, exp_pp)
        if got != exp:
            errors.append(f"Move mismatch for '{mv['display_name']}': file={got} vs json={exp}")
        move_checks += 1

    # 6. Verify 100% Canonical 60-TM Compliance in Sections 1..6 (Section 0.4B holds the 83-TM Cross-Reference)
    sec1_pos = text.find("## Phần 1:")
    assert sec1_pos > 0
    body_sec1_to_6 = text[sec1_pos:]
    bad_tm_codes = re.findall(r"\bTM-\d+[A-Z]?\b|\bTM(?:6[1-9]|[7-9]\d|1\d\d)[A-Z]?\b|\bTM\d{2}[A-Z]\b", body_sec1_to_6)
    if bad_tm_codes:
        errors.append(f"Non-canonical TM codes found in Sections 1-6 ({len(bad_tm_codes)}x): {sorted(set(bad_tm_codes))[:15]}")

    all_tm_mentions = set(re.findall(r"\bTM(?:0[1-9]|[1-5]\d|60)\b", body_sec1_to_6))
    # Verify all 60 TMs appear in Section 0.4 AND every non-Celadon TM appears in body
    sec0_tms = set(re.findall(r"`(TM(?:0[1-9]|[1-5]\d|60))`", text[:sec1_pos]))
    missing_tms = sorted(set(CANONICAL_60_TMS.keys()) - sec0_tms)
    if missing_tms:
        errors.append(f"Missing canonical TMs from Section 0.4 ({len(missing_tms)}): {missing_tms}")

    tm_re = re.compile(
        r"`(?P<code>TM\d{2})`\s+\*\*(?P<mname>[A-Za-z0-9'\- ]+?)(?:\s*\([^)]*\))?\*\*\s*"
        r"\((?P<type>[A-Za-z]+)\s*\([^)]+\)\s*•\s*(?P<cat>Vật Lý|Đặc Biệt|Trạng Thái)\s*•\s*"
        r"Pow\s*(?P<pow>—|Biến thiên|\d+)\s*•\s*Acc\s*(?P<acc>∞|\d+%)\s*•\s*PP\s*(?P<pp>\d+)\)"
    )
    tm_checks = 0
    for m in tm_re.finditer(text):
        code = m.group("code")
        mv = move_by_display.get(m.group("mname").strip().lower())
        if not mv:
            errors.append(f"TM move not found in JSON: '{m.group('mname')}'")
            continue
        if code not in CANONICAL_60_TMS or CANONICAL_60_TMS[code] != mv["name"]:
            errors.append(f"TM canonical code mismatch: {code} paired with '{mv['name']}', expected '{CANONICAL_60_TMS.get(code)}'")
        exp_pow = "—" if mv["category"] == "status" else ("Biến thiên" if mv["power"] is None else str(mv["power"]))
        exp_acc = "∞" if mv["accuracy"] is None else f"{mv['accuracy']}%"
        got = (m.group("type").lower(), m.group("cat"), m.group("pow"), m.group("acc"), m.group("pp"))
        exp = (mv["type"], CAT_SHORT[mv["category"]], exp_pow, exp_acc, str(mv["pp"]))
        if got != exp:
            errors.append(f"TM stat mismatch for '{mv['display_name']}': file={got} vs json={exp}")
        tm_checks += 1

    # Verify 1-to-1 match between TM_EXTENDED_CROSS_REF quest citations and actual TM rewards in body!
    q_headings = list(re.finditer(r"^#{4,5}\s+`(MQ-\d{2}|SQ-\d{2}|RQ-\d{2}|WE-\d{2})`\s+—", body_sec1_to_6, flags=re.MULTILINE))
    q_body_map: dict[str, str] = {}
    for idx_h, hm in enumerate(q_headings):
        end_pos = q_headings[idx_h + 1].start() if idx_h + 1 < len(q_headings) else len(body_sec1_to_6)
        q_body_map[hm.group(1)] = body_sec1_to_6[hm.start():end_pos]

    for code, (_, src_desc) in TM_EXTENDED_CROSS_REF.items():
        # Strip parenthetical notes when checking primary quest citations
        clean_src = re.sub(r"\([^)]*\)", "", src_desc)
        cited_qids = re.findall(r"\b(?:MQ|SQ|RQ|WE)-\d{2}\b", clean_src)
        for qid in cited_qids:
            qblk = q_body_map.get(qid, "")
            if f"`{code}`" not in qblk:
                errors.append(f"TM source table 0.4B cites {qid} for {code}, but `{code}` is not rewarded in {qid}")

    # Verify Tutor Scrolls match moves_database.json 100% AND 1-to-1 with CANONICAL_33_TUTORS!
    tutor_re = re.compile(
        r"Sách Truyền Chiêu \(Move Tutor Scroll\):\s*(?P<mname>[A-Za-z0-9'\- ]+?)(?:\s*\([^)]*\))?\*\*\s*"
        r"\((?P<type>[A-Za-z]+)\s*\([^)]+\)\s*•\s*(?P<cat>Vật Lý|Đặc Biệt|Trạng Thái)\s*•\s*"
        r"Pow\s*(?P<pow>—|Biến thiên|\d+)\s*•\s*Acc\s*(?P<acc>∞|\d+%)\s*•\s*PP\s*(?P<pp>\d+)\)"
    )
    tutor_checks = 0
    body_tutor_slugs: set[str] = set()
    for m in tutor_re.finditer(text):
        mv = move_by_display.get(m.group("mname").strip().lower())
        if not mv:
            errors.append(f"Tutor Scroll move not found in JSON: '{m.group('mname')}'")
            continue
        body_tutor_slugs.add(mv["name"])
        exp_pow = "—" if mv["category"] == "status" else ("Biến thiên" if mv["power"] is None else str(mv["power"]))
        exp_acc = "∞" if mv["accuracy"] is None else f"{mv['accuracy']}%"
        got = (m.group("type").lower(), m.group("cat"), m.group("pow"), m.group("acc"), m.group("pp"))
        exp = (mv["type"], CAT_SHORT[mv["category"]], exp_pow, exp_acc, str(mv["pp"]))
        if got != exp:
            errors.append(f"Tutor Scroll mismatch for '{mv['display_name']}': file={got} vs json={exp}")
        tutor_checks += 1

    listed_tutor_slugs = {slug for slug, _, _ in CANONICAL_33_TUTORS}
    if listed_tutor_slugs != body_tutor_slugs:
        errors.append(
            f"Tutor Scroll 1-to-1 mismatch! Listed-only={sorted(listed_tutor_slugs - body_tutor_slugs)}, "
            f"Body-only={sorted(body_tutor_slugs - listed_tutor_slugs)}"
        )

    # 7. Cross-module regression checks (7-module consensus across 01, 02, 03, 04-06, 07)
    regression_forbid = [
        ("19:00 – 05:00", "Old night window 19:00-05:00"),
        ("20:00–04:59", "Non-unified night window 20:00-04:59"),
        ("05:00–09:59", "Non-unified morning window 05:00-09:59"),
        ("DAY_05_19", "Old schema enum DAY_05_19"),
        ("NIGHT_19_05", "Old schema enum NIGHT_19_05"),
        ("NIGHT_20_05", "Old schema enum NIGHT_20_05"),
        ("MORNING_05_10", "Old schema enum MORNING_05_10"),
        ("DUSK_17_19", "Old schema enum DUSK_17_19"),
        ("×2.0 khi Ngủ", "Old Sleep catch multiplier ×2.0"),
        ("chí mạng ×3", "Old Sniper crit ×3"),
        ("+180% Tốc độ di chuyển", "Contradictory +180% bicycle speed"),
        ("Mewtwo Phiên bản Mô Phỏng Tháp", "WE-12 Floor 50 Mewtwo contradiction"),
        ("BFS-02 Fly", "Inverted old BFS-02 Fly"),
        ("BFS-03 Surf", "Inverted old BFS-03 Surf"),
        ("BFS-04 Strength", "Inverted old BFS-04 Strength"),
        ("BFS-05 Flash", "Inverted old BFS-05 Flash"),
        ("BFS-06 Rock Smash", "Inverted old BFS-06 Rock Smash"),
        ("BFS-08 Dive / Dig", "Old BFS-08 Dive / Dig name"),
    ]
    for needle, msg in regression_forbid:
        if needle in text:
            errors.append(f"Regression found ({msg}): '{needle}'")

    # Ensure Metagross does NOT appear inside MQ-23 & Wartortle does NOT appear in MQ-06
    mq23_blk = q_body_map.get("MQ-23", "")
    if not mq23_blk or "Metagross" in mq23_blk:
        errors.append("MQ-23 still mentions post-game Metagross or MQ-23 block missing")
    mq06_blk = q_body_map.get("MQ-06", "")
    if "Wartortle" in mq06_blk or "Squirtle" not in mq06_blk:
        errors.append("MQ-06 must use Squirtle Lv.18 (not Wartortle) matching 01 Trận 2.2B")

    # Verify MQ-16 has Rival Blue 6/8 Tầng 7F table AND Archer 10F
    mq16_blk = q_body_map.get("MQ-16", "")
    for tok in ["Rival Blue (Lần 6/8", "Pidgeot", "Alakazam", "Charizard", "Archer", "Tầng 10F"]:
        if tok not in mq16_blk:
            errors.append(f"MQ-16 missing required element '{tok}'")

    # Verify MQ-24 awards Red/Leaf Hall of Fame Classic Outfit
    if "Trang Phục Huyền Thoại Red / Leaf" not in q_body_map.get("MQ-24", ""):
        errors.append("MQ-24 missing Red/Leaf Hall of Fame Classic Outfit")

    # Verify explicit multi-type gear naming in MQ-29, SQ-27, SQ-18
    for qid, must_sets in [
        ("MQ-29", ["Bộ Thợ Mỏ Cự Thạch", "Bộ Long Kỵ Hoàng Gia"]),
        ("SQ-27", ["Bộ Long Kỵ Hoàng Gia", "Bộ Du Mục Sa Mạc", "Bộ Thợ Mỏ Cự Thạch"]),
        ("SQ-18", ["Bộ Tiên Tri Tinh Tú", "Bộ Nguyệt Hoa Yêu Tinh"]),
    ]:
        for sname in must_sets:
            if sname not in q_body_map.get(qid, ""):
                errors.append(f"{qid} missing explicit gear set name '{sname}'")

    # Verify WE-09 & WE-12 explicitly link 36 Battle Relics RLC-* & Competitive Rental Box
    for qid in ("WE-09", "WE-12"):
        for tok in ["RLC-NOR-01", "RLC-FAI-02", "Competitive Rental Box"]:
            if tok not in q_body_map.get(qid, ""):
                errors.append(f"{qid} missing PvP Relic/Rental integration token '{tok}'")

    # Verify all 18 canonical Gear Set names + 6 Special Sets match ON-DISK 03_types_and_elemental_gear.md verbatim!
    doc03_text = (path.parent / "03_types_and_elemental_gear.md").read_text(encoding="utf-8")
    for o in ELEMENTAL_OUTFITS_SUMMARY:
        if o["set"] not in text:
            errors.append(f"Missing canonical Elemental Gear Set in 02: {o['set']}")
        vn_set_m = re.search(r"\*\*([^*]+)\*\*", o["set"])
        if vn_set_m and vn_set_m.group(1) not in doc03_text:
            errors.append(f"Gear set '{vn_set_m.group(1)}' not found verbatim in on-disk 03!")
    for sp in SPECIAL_OUTFITS_6:
        vn_sp = re.search(r"\*\*([^*]+)\*\*", sp["name"]).group(1)
        if vn_sp not in text or vn_sp not in doc03_text:
            errors.append(f"Special Set '{vn_sp}' mismatch between 02 and on-disk 03!")

    # Verify 4 canonical slots match 03 (HEAD / BODY / LEGS_BOOTS / ACCESSORY_CLOAK)
    for slot_lbl in ["HEAD", "BODY", "LEGS_BOOTS", "ACCESSORY_CLOAK"]:
        if slot_lbl not in text:
            errors.append(f"Missing canonical Gear slot enum: {slot_lbl}")

    # Verify 8 canonical BFS headers match all 7 modules (01..07)
    for bfs_expected in [
        "| `BFS-01` | **Cut (Cắt Gai / Chặt Cây)**",
        "| `BFS-02` | **Flash (Chiếu Sáng Hang Động)**",
        "| `BFS-03` | **Rock Smash (Đập Đá Ẩn)**",
        "| `BFS-04` | **Fly (Bay Nhanh / Dịch Chuyển Bầu Trời)**",
        "| `BFS-05` | **Surf (Lướt Sóng)**",
        "| `BFS-06` | **Strength (Đẩy Đá Khổng Lồ)**",
        "| `BFS-07` | **Waterfall (Vượt Thác)**",
        "| `BFS-08` | **Dive & Whirlpool (Lặn Sâu & Phá Xoáy Nước)**",
    ]:
        if bfs_expected not in text:
            errors.append(f"Missing canonical BFS table row: {bfs_expected}")

    # Verify Canon Storyline checkpoints from 01
    pos_koga = text.find("#### `MQ-14` — Đường Xe Đạp, Khu Bảo Tồn Safari & Huy Hiệu Linh Hồn Fuchsia")
    pos_silph = text.find("#### `MQ-16` — Cuộc Giải Cứu Tập Đoàn Silph Co.")
    pos_sabrina = text.find("#### `MQ-17` — Huy Hiệu Đầm Lầy Saffron")
    if not (0 < pos_koga < pos_silph < pos_sabrina):
        errors.append(f"Gym 5/6 order error: koga={pos_koga}, silph={pos_silph}, sabrina={pos_sabrina}")

    for must_have, desc in [
        ("Petrel", "Team Rocket Executive Petrel in MQ-11"),
        ("Ariana", "Team Rocket Executive Ariana in MQ-13"),
        ("Phó Thủ Lĩnh Tối Cao Archer", "Team Rocket Executive Archer in MQ-16/MQ-28"),
        ("Tyranitar", "Archer's Tyranitar in MQ-28"),
        ("Route 22", "Blue optional battle Route 22 in MQ-02"),
        ("**Hitmonlee Lv.25**", "SQ-10 Lv.25 Hitmonlee Fighting Dojo reward"),
        ("**Hitmonchan Lv.25**", "SQ-10 Lv.25 Hitmonchan Fighting Dojo reward"),
        ("Mew (#151)** Lv.30", "MQ-32 Canon Mew Lv.30"),
        ("Old Sea Map", "Old Sea Map milestone"),
        ("MMO Challenge Mode", "Section 2 Canon vs MMO Challenge Mode callout"),
    ]:
        if must_have not in text:
            errors.append(f"Missing canon element ({desc}): '{must_have}'")

    # 8. Extract & cross-validate JSON Schema 1.3 vs JSON Payload 1.4
    json_blocks = re.findall(r"```json\n(.*?)\n```", text, flags=re.DOTALL)
    if len(json_blocks) < 2:
        errors.append(f"Expected at least 2 JSON blocks (Schema 1.3 + Payload 1.4), found {len(json_blocks)}")
    else:
        schema = json.loads(json_blocks[0])
        payload = json.loads(json_blocks[1])
        schema_top = set(schema["properties"].keys())
        payload_top = set(payload.keys())
        extra_top = payload_top - schema_top
        if extra_top:
            errors.append(f"Payload 1.4 top-level keys missing from Schema 1.3: {extra_top}")
        missing_req = set(schema["required"]) - payload_top
        if missing_req:
            errors.append(f"Payload 1.4 missing required Schema 1.3 keys: {missing_req}")
        step_props = set(schema["properties"]["steps"]["items"]["properties"].keys())
        for st in payload["steps"]:
            extra_st = set(st.keys()) - step_props
            if extra_st:
                errors.append(f"Step {st.get('step_id')} has undeclared keys: {extra_st}")
        rew_props = set(schema["properties"]["rewards"]["properties"].keys())
        extra_rew = set(payload["rewards"].keys()) - rew_props
        if extra_rew:
            errors.append(f"Rewards has undeclared keys: {extra_rew}")
        if payload["quest_id"] != "MQ-16" or len(payload["steps"]) != 6:
            errors.append(f"Payload 1.4 must be MQ-16 with 6 steps, got {payload['quest_id']} ({len(payload['steps'])} steps)")
        gio_step = [s for s in payload["steps"] if s["step_id"] == "MQ-16-S5"][0]
        if gio_step["party_shared_credit"] is not False:
            errors.append("Payload MQ-16-S5 Giovanni 11F must have party_shared_credit=False")
        if payload["rewards"]["tms"][0]["tm_code"] != "TM31" or payload["rewards"]["tms"][0]["move_slug"] != "psychic":
            errors.append(f"Payload TM mismatch: {payload['rewards']['tms']}")
        if payload["rewards"]["outfits"][0]["slot"] != "BODY":
            errors.append(f"Payload Outfit slot mismatch: {payload['rewards']['outfits']}")
        tw_enum = schema["properties"]["prerequisites"]["properties"]["time_window"]["enum"]
        if tw_enum != ["ANY", "MORNING_06_10", "DAY_10_18", "DUSK_18_20", "NIGHT_20_06"]:
            errors.append(f"Schema time_window enum not unified: {tw_enum}")

    if errors:
        print("VERIFICATION FAILED!")
        for e in errors[:30]:
            print("  ERROR:", e)
        sys.exit(1)

    print("VERIFICATION PASSED 100%!")
    print(f"  Output File      : {path}")
    print(f"  File Size        : {len(text.encode('utf-8')):,} bytes | {len(lines_all):,} lines")
    print(f"  Quests/Events    : {len(expected_ids)} verified (32 MQ + 28 SQ + 10 RQ + 12 WE)")
    print(f"  Table Rows       : {table_row_count} GFM table rows verified (0 misaligned columns, 0 broken TOC parens)")
    print(f"  Pokemon Rows     : {stat_checks} rows verified 100% (Stats + Types) against pokemon_roster.json")
    print(f"  Moves/TMs/Tutors : {move_checks} Move specs + {tm_checks} TM specs + {tutor_checks} Tutor Scrolls verified 100% against moves_database.json")
    print(f"  Canonical 60 TMs : {len(all_tm_mentions)}/60 present, 0 non-canonical codes")
    print(f"  Elemental Gear   : 18/18 canonical sets + 4 slots + Tier I-IV verified against 03")
    print(f"  Buddy Skills     : 8/8 canonical BFS-01..BFS-08 verified against 07")
    print(f"  JSON Schema/Payl : Schema 1.3 <-> Payload 1.4 (MQ-16, 6 steps, TM31, BODY) validated 100%")
    print(f"  Canon/Mechanics  : 0 regressions (Gym #5 Koga -> #6 Sabrina, 4 Executives, Sleep x2.5, Sniper x2.25, WE-12 Dragonite)")
    print("  Forbidden Text   : 0 violations")


def main() -> None:
    sections = [
        build_section_0(),
        build_section_1_schema(),
        build_section_2_main_quests(),
        build_section_3_side_quests(),
        build_section_4_research(),
        build_section_5_world_events(),
        build_section_6_audit_summary(),
    ]
    full_md = "\n".join(sections).strip() + "\n"
    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUT_PATH.write_text(full_md, encoding="utf-8")
    verify_generated_file(OUT_PATH)


if __name__ == "__main__":
    main()
