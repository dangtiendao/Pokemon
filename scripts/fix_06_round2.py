import json
import re
from pathlib import Path

ROOT = Path(r"e:\Project\Pokemon\docs\plan")
FILE_06 = ROOT / "06_pokedex_121_181.md"
FILE_07 = ROOT / "07_moves_tms_and_abilities.md"

raw_06 = FILE_06.read_text(encoding="utf-8")
newline = "\r\n" if "\r\n" in raw_06 else "\n"

# 1. Verified 60 Core TMs (07 Sec 2.1 canonical cross-module codes matching 01/04/05)
#    and 23 Extended TMs (07 Sec 2.3)
CORE_TM_LIST = [
    ("TM39", "Rock Tomb"), ("TM03", "Water Pulse"), ("TM34", "Shock Wave"), ("TM19", "Giga Drain"),
    ("TM36", "Sludge Bomb"), ("TM06", "Toxic"), ("TM04", "Calm Mind"), ("TM38", "Fire Blast"),
    ("TM26", "Earthquake"), ("TM17", "Protect"), ("TM90", "Substitute"), ("TM16", "Light Screen"),
    ("TM33", "Reflect"), ("TM11", "Sunny Day"), ("TM18", "Rain Dance"), ("TM37", "Sandstorm"),
    ("TM07B", "Snowscape"), ("TM73", "Thunder Wave"), ("TM61", "Will O Wisp"), ("TM24", "Thunderbolt"),
    ("TM13", "Ice Beam"), ("TM35", "Flamethrower"), ("TM53", "Energy Ball"), ("TM99", "Dazzling Gleam"),
    ("TM54", "False Swipe"), ("TM09", "Bullet Seed"), ("TM28", "Dig"), ("TM31", "Brick Break"),
    ("TM12", "Taunt"), ("TM46", "Knock Off"), ("TM30", "Shadow Ball"), ("TM40", "Aerial Ace"),
    ("TM60", "Drain Punch"), ("TM76", "Stealth Rock"), ("TM50", "Overheat"), ("TM02", "Dragon Claw"),
    ("TM92", "Trick Room"), ("TM91", "Flash Cannon"), ("TM80", "Rock Slide"), ("TM29", "Psychic"),
    ("TM89", "U Turn"), ("TM97", "Dark Pulse"), ("TM81", "X Scissor"), ("TM105", "Close Combat"),
    ("TM106", "Freeze Dry"), ("TM107", "Heat Wave"), ("TM72", "Volt Switch"), ("TM55", "Scald"),
    ("TM59", "Dragon Pulse"), ("TM95", "Play Rough"), ("TM63", "Nasty Plot"), ("TM74", "Iron Head"),
    ("TM110", "Earth Power"), ("TM111", "Moonblast"), ("TM112", "Brave Bird"), ("TM34B", "Sludge Wave"),
    ("TM113", "Draco Meteor"), ("TM75", "Swords Dance"), ("TM88", "Body Press"), ("TM77", "Hex"),
]
EXT_TM_LIST = [
    ("TM01", "Mega Punch"), ("TM07", "Hail"), ("TM08", "Bulk Up"), ("TM08B", "Body Slam"),
    ("TM14", "Blizzard"), ("TM15", "Hyper Beam"), ("TM22", "Solar Beam"), ("TM23", "Dragon Tail"),
    ("TM25", "Thunder"), ("TM26B", "Stomping Tantrum"), ("TM52", "Focus Blast"), ("TM70", "Aurora Veil"),
    ("TM71", "Stone Edge"), ("TM78", "Bulldoze"), ("TM79", "Frost Breath"), ("TM94", "Liquidation"),
    ("TM96", "Aura Sphere"), ("TM98", "Waterfall"), ("TM100", "Metronome"), ("TM102", "Soft Boiled"),
    ("TM108", "Meteor Mash"), ("TM109", "Outrage"), ("TM114", "Hurricane"),
]

core_tm = {mv.lower().replace("-", " "): (code, mv) for code, mv in CORE_TM_LIST}
ext_tm = {mv.lower().replace("-", " "): (code, mv) for code, mv in EXT_TM_LIST}

assert len(core_tm) == 60, f"Expected 60 Core TMs, got {len(core_tm)}"
assert len(ext_tm) == 23, f"Expected 23 Extended TMs, got {len(ext_tm)}"

def norm(s: str) -> str:
    return s.lower().replace("-", " ").strip()

def replace_exact_once(text: str, old: str, new: str, label: str) -> str:
    count = text.count(old)
    assert count == 1, f"[{label}] Expected 1 occurrence, found {count}:\n{old[:180]}"
    return text.replace(old, new, 1)

# Normalize to \n while processing
text = raw_06.replace("\r\n", "\n")

# ==============================================================================
# PART A: Targeted exact text replacements (Header rules, Mega, Gen IX, Quests,
#         Time windows, BFS mapping, SQ-18, Regional variants, Illegal moves)
# ==============================================================================

EXACT_REPLACEMENTS = [
    (
        "L27 TM convention",
        "- **Chuẩn 60 Đĩa Kỹ thuật (`TM01`–`TM60`, đồng bộ `07_moves_tms_and_abilities.md`)**: Mục **TM khuyến nghị** trong từng hồ sơ chỉ liệt kê các đĩa tồn tại trong danh mục 60 TM chuẩn (gắn đúng mã `TM01`–`TM60`); các chiêu chiến thuật giá trị nằm ngoài 60 TM (đều khớp 100% `moves_database.json`) được tách minh bạch sang tiểu mục **Chiêu Mở rộng (Move Tutor / Egg Move — ngoài 60 TM)**.",
        "- **Chuẩn Hệ mã Đĩa Kỹ thuật Liên Module (60 TM Cốt lõi & 23 TM Mở rộng — đồng bộ 100% `07_moves_tms_and_abilities.md` Mục 2.1 & 2.3 và `05_pokedex_061_120.md`)**: Mục **TM Cốt lõi khuyến nghị** trong từng hồ sơ chỉ liệt kê các đĩa thuộc danh mục **60 TM Cốt lõi tái sử dụng vô hạn** theo đúng hệ mã liên module chuẩn của `07` (ví dụ `TM04 Calm Mind`, `TM13 Ice Beam`, `TM24 Thunderbolt`, `TM26 Earthquake`, `TM28 Dig`, `TM30 Shadow Ball`, `TM35 Flamethrower`, `TM38 Fire Blast`, `TM50 Overheat`, `TM55 Scald`, `TM72 Volt Switch`, `TM105 Close Combat`, `TM110 Earth Power`, `TM113 Draco Meteor`). Các chiêu thuộc **23 TM Mở rộng (`07` Mục 2.3)** (như `TM08 Bulk Up`, `TM08B Body Slam`, `TM22 Solar Beam`, `TM23 Dragon Tail`, `TM52 Focus Blast`, `TM70 Aurora Veil`, `TM71 Stone Edge`, `TM98 Waterfall`, `TM114 Hurricane`) được gắn đúng mã đĩa và tách minh bạch cùng Move Tutor / Egg Move (như `Roost`, `Facade`, `Psyshock`, `Flip Turn`) tại tiểu mục **Chiêu Mở rộng (TM Mở rộng 07 Mục 2.3 / Move Tutor / Egg Move)** *(lưu ý liên module: nếu `01`/`02` còn lưu ký hiệu đánh số tuần tự cục bộ cũ `TM01`–`TM60` ở vài bảng nhiệm vụ, hệ mã chuẩn của `07` Mục 2.1 & 2.3 là nguồn chân lý thống nhất áp dụng cho toàn bộ Pokédex `05`–`06`)*.",
    ),
    (
        "L29 BFS mapping convention",
        "- **Chuẩn 8 Kỹ năng Địa hình Đồng hành (`BFS-01`–`BFS-08`, đồng bộ `02` & `07`)**: Xóa bỏ hoàn toàn cơ chế *HM Slave* chiếm ô chiêu chiến đấu; mọi yêu cầu vượt địa hình ngoài bản đồ dẫn chiếu đúng mã `BFS-01 Cut`, `BFS-02 Flash`, `BFS-03 Rock Smash`, `BFS-04 Fly`, `BFS-05 Surf`, `BFS-06 Strength`, `BFS-07 Waterfall`, `BFS-08 Dive & Whirlpool`.",
        "- **Chuẩn 8 Kỹ năng Địa hình Đồng hành (`BFS-01`–`BFS-08`, theo thứ tự tiến trình thống nhất của `01`, `05` & `07`)**: Xóa bỏ hoàn toàn cơ chế *HM Slave* chiếm ô chiêu chiến đấu; mọi yêu cầu vượt địa hình ngoài bản đồ dẫn chiếu đúng mã `BFS-01 Cut`, `BFS-02 Flash`, `BFS-03 Rock Smash`, `BFS-04 Fly`, `BFS-05 Surf`, `BFS-06 Strength`, `BFS-07 Waterfall`, `BFS-08 Dive & Whirlpool` *(đối chiếu ánh xạ bảng thứ tự HM tại `02_quests_and_events.md` Mục `0.2`: `Fly` / `Surf` / `Strength` / `Flash` / `Rock Smash` ở `02` lần lượt mang mã `BFS-02`–`BFS-06`; riêng `Dig` là `TM28` không thuộc 8 `BFS` theo `07`)*.",
    ),
    (
        "L31 Gen IX Battle Engine rules",
        "- **Quy tắc Cân bằng Hiện đại (Gen VIII–IX) cho Nội tại so với `abilities_database.json`**: Dòng mô tả nền của mỗi Nội tại bám sát `abilities_database.json`, đồng thời Battle Engine áp dụng 4 cập nhật cân bằng hiện đại (Gen VIII–IX): (1) **`Weak Armor`** giảm `-1` DEF và tăng **`+2` SPD** (chuỗi nền JSON ghi `+1` SPD); (2) **`Inner Focus`** miễn nhiễm cả Chùn bước (Flinch) lẫn **`Intimidate`**; (3) **`Oblivious`** miễn nhiễm Mê hoặc/`Captivate` lẫn **`Taunt` và `Intimidate`**; (4) **`Disguise`** chặn sát thương đòn đầu tiên và **mất `1/8` Max HP** khi lớp ngụy trang vỡ sang dạng Busted.",
        "- **Quy tắc Cân bằng Hiện đại (Gen VIII–IX) cho Battle Engine so với JSON lưu trữ (đồng bộ 100% `03` & `07`)**: Dòng mô tả nền của mỗi Nội tại bám sát `abilities_database.json`, đồng thời Battle Engine áp dụng duy nhất 1 bộ hằng số chuẩn Gen IX cho toàn bộ trò chơi: (1) **`Weak Armor`** giảm `-1` DEF và tăng **`+2` SPD** (chuỗi JSON cũ ghi `+1` SPD); (2) **`Inner Focus`** miễn nhiễm cả Chùn bước (Flinch) lẫn **`Intimidate`**; (3) **`Oblivious`** miễn nhiễm Mê hoặc/`Captivate` lẫn **`Taunt` và `Intimidate`**; (4) **`Disguise`** chặn sát thương đòn đầu tiên và **mất `1/8` Max HP** khi lớp ngụy trang vỡ sang dạng Busted; (5) **`Pixilate`** chuyển chiêu Normal → Fairy và nhân **`1.2×`** Power trước STAB (chuỗi JSON Gen VI cũ ghi `1.3×`); (6) **`Sniper`** nâng hệ số đòn Chí mạng từ `1.5×` lên **`2.25×`** (`1.5× × 1.5×`, thay cho chuỗi JSON cũ `3×`); (7) **`Illuminate`** ngoài bản đồ nhân đôi tỷ lệ chạm trán và trong trận **chống giảm Accuracy & bỏ qua bậc tăng Evasion** đối thủ; (8) **`Rattled`** tăng `+1` SPD khi trúng đòn Dark/Ghost/Bug **và cả khi trúng `Intimidate`**; (9) **`Synchronize`** ngoài bản đồ khi đứng đầu đội hình **khóa 100% Tính cách (Nature)** của Pokémon hoang dã; (10) **`Drizzle` / `Sand Stream`** triệu hồi thời tiết kéo dài **5 lượt** mặc định (**8 lượt** khi cầm `Damp Rock` / `Smooth Rock` trong PvE/Standard, bỏ quy tắc vô hạn JSON cũ); (11) **`Snowscape`** giữ `power: 0` theo JSON thô nhưng Battle Engine & UI (`03`/`07`) xử lý là chiêu Trạng thái không sát thương (`—`) gọi Bão Tuyết 5 lượt tăng `1.5× DEF` cho hệ Ice.",
    ),
    (
        "L39 Articuno SQ-21 prereq",
        "| #144 | **Articuno** | Huyền thoại (BST 580) | Seafoam Islands (B4F) | Nhiệm vụ **`SQ-21`** (sau `MQ-17`): Dùng **`BFS-05 Surf`** + **`BFS-06 Strength`** giải đố đẩy đá chặn dòng nước ngầm; **Lv.50** (Tỷ lệ bắt `3`). |",
        "| #144 | **Articuno** | Huyền thoại (BST 580) | Seafoam Islands (B4F) | Nhiệm vụ **`SQ-21`** (sau **`MQ-14`** — Huy hiệu Linh Hồn Fuchsia mở khóa Surf): Dùng **`BFS-05 Surf`** + **`BFS-06 Strength`** giải đố đẩy đá chặn dòng nước ngầm; **Lv.50** (Tỷ lệ bắt `3`). |",
    ),
    (
        "L43 Mew MQ-32 & Old Sea Map",
        "| #151 | **Mew** | Thần thoại (BST 600) | Faraway Island (Đảo Xa) | Hoàn thành **`MQ-31`** (Mewtwo) + đạt Cấp 10 Nhà Nghiên cứu **`RQ-10`** (**180/181 loài Expansion Pokédex**, `8.500` Điểm Nghiên cứu & thắng Giáo sư Oak) nhận **`Old Sea Map`**, đi tàu từ Vermilion Harbor thực hiện **`MQ-32`**; **Lv.70** (Endgame MMO chuẩn `02`, cam kết 4 IV 31; *tham chiếu Canon `01`: Lv.30*, Tỷ lệ bắt `45`). |",
        "| #151 | **Mew** | Thần thoại (BST 600) | Faraway Island (Đảo Xa) | Hoàn thành **`MQ-31`** (Mewtwo) + đọc đủ **4 trang Nhật ký Pokémon Mansion (`MQ-18`)** + đạt Cấp 8 Nhà Nghiên cứu **`RQ-08`** (**150/150 Kanto Pokédex**, `4.800` Điểm Nghiên cứu) nhận **`Old Sea Map`**, đi tàu từ Vermilion Harbor thực hiện **`MQ-32`** thu phục **Mew Lv.30 (Canon chuẩn `02`, cam kết 4 IV 31)**; hoàn tất thêm **`RQ-10`** (**180/181 Expansion Dex**, `8.500` RP & thắng GS. Oak) nhận *Ấn Ký Tâm Giao Đảo Xa* mở chế độ **Thử thách Tâm Giao Scaled Lv.70** (Tỷ lệ bắt `45`). |",
    ),
    (
        "L47 SQ-18 location & unlock",
        "> **Mốc Mở khóa Thống nhất (`01` Chương 10 & `02` `MQ-24` / `SQ-18`)**: Toàn bộ 21 Tiến hóa Liên thế hệ mở khóa ở giai đoạn **Post-Hall of Fame** sau khi hoàn thành **`MQ-24`** (nhận **Expansion Pokédex 181 loài**), kích hoạt chuỗi nhiệm vụ **`SQ-18` (*Hồi Sinh Tiến Hóa Liên Thế Hệ*)** của Giáo sư Elm tại Phòng Lab Celadon / One Island và khôi phục **Network Machine Ruby–Sapphire (`MQ-25`–`MQ-28`)**.",
        "> **Mốc Mở khóa Thống nhất (`01` Chương 10 & `02` `MQ-24` / `MQ-28` / `SQ-18`)**: Toàn bộ 21 Tiến hóa Liên thế hệ mở khóa ở giai đoạn **Post-Hall of Fame** sau khi hoàn thành **`MQ-24` & `MQ-28`** (nhận **Expansion Pokédex 181 loài** và khôi phục **Network Machine Ruby–Sapphire `MQ-25`–`MQ-28`**), kích hoạt chuỗi nhiệm vụ **`SQ-18` (*Hồi Sinh Tiến Hóa Liên Thế Hệ*)** của **Giáo sư Elm** tại **Phòng Lab Celadon (Celadon Dept. Store) & Seven Island Evolution Lab** *(NPC Giáo sư Elm tiếp đón tại Phòng Lab Celadon / One Island)*.",
    ),
    (
        "L52 Espeon/Umbreon time windows in overview table",
        "| **Độ thân thiết & Thời gian (4 loài)** | `#169 Crobat`, `#196 Espeon`, `#197 Umbreon`, `#242 Blissey` | Crobat (Golbat Friendship ≥ 160); Blissey (Chansey Friendship ≥ 160); Espeon (Eevee Friendship ≥ 160 lên cấp Ban ngày); Umbreon (Eevee Friendship ≥ 160 lên cấp Ban đêm hoặc trong `WE-06`). |",
        "| **Độ thân thiết & Thời gian (4 loài)** | `#169 Crobat`, `#196 Espeon`, `#197 Umbreon`, `#242 Blissey` | Crobat (Golbat Friendship ≥ 160); Blissey (Chansey Friendship ≥ 160); Espeon (Eevee Friendship ≥ 160 lên cấp Ban ngày `06:00–17:59` chuẩn `01` / `DAY_10_18: 10:00–17:59` chuẩn `02` `SQ-18`); Umbreon (Eevee Friendship ≥ 160 lên cấp Ban đêm `20:00–04:59` chuẩn `NIGHT_20_05`, mở rộng `20:00–05:59` chuẩn `01`/`03`, hoặc trong `WE-06`). |",
    ),
    (
        "L64 Absol SQ-25 night window",
        "| #359 | **Absol** | Đơn cấp *(Không có tiền tiến hóa)* | **`SQ-25`** (*Thung Lũng Hoàng Hôn*, đỉnh đá **Sevault Canyon — Seven Island** ban đêm `19:00–05:00`, đối đầu & thu phục Alpha Absol Lv.69) + **`WE-06`** (*Nhật Thực Ma Quái* tại Lavender Town, Lost Cave Five Island, Pokémon Mansion) + **Co-op Raid 5★**. |",
        "| #359 | **Absol** | Đơn cấp *(Không có tiền tiến hóa)* | **`SQ-25`** (*Thung Lũng Hoàng Hôn*, đỉnh đá **Sevault Canyon — Seven Island** ban đêm **`20:00–04:59`** chuẩn `NIGHT_20_05` của `02`, mở rộng `20:00–05:59` chuẩn `01`/`03` cho Dusk Ball & Bộ Dark, đối đầu & thu phục Alpha Absol Lv.69) + **`WE-06`** (*Nhật Thực Ma Quái* tại Lavender Town, Lost Cave Five Island, Pokémon Mansion) + **Co-op Raid 5★**. |",
    ),
    (
        "L69 Mimikyu SQ-25 night window",
        "| #778 | **Mimikyu** | Đơn cấp *(Dạng Disguised)* | **`SQ-25`** (*Lost Cave — Five Island* ban đêm `19:00–05:00`, dùng `BFS-04 Fly` & `BFS-02 Flash`, đối đầu & thu phục Alpha Mimikyu Lv.66) + **`WE-06`** (*Nhật Thực Ma Quái* — tăng ×3 tỷ lệ gặp tại Lavender Town, Lost Cave, Pokémon Mansion) + **Co-op Raid 5★**. |",
        "| #778 | **Mimikyu** | Đơn cấp *(Dạng Disguised)* | **`SQ-25`** (*Lost Cave — Five Island* ban đêm **`20:00–04:59`** chuẩn `NIGHT_20_05` của `02`, mở rộng `20:00–05:59` chuẩn `01`/`03` cho Dusk Ball & Bộ Dark, dùng `BFS-04 Fly` & `BFS-02 Flash`, đối đầu & thu phục Alpha Mimikyu Lv.66) + **`WE-06`** (*Nhật Thực Ma Quái* — tăng ×3 tỷ lệ gặp tại Lavender Town, Lost Cave, Pokémon Mansion) + **Co-op Raid 5★**. |",
    ),
    (
        "L165 Starmie Illuminate Gen IX",
        "- **Illuminate — Phát Sáng** (*Nội tại Thường*): Tăng gấp đôi tỷ lệ chạm trán Pokémon hoang dã ngoài bản đồ.",
        "- **Illuminate — Phát Sáng** (*Nội tại Thường*): Tăng gấp đôi tỷ lệ chạm trán Pokémon hoang dã ngoài bản đồ; trong chiến đấu **chống giảm Độ chính xác (Accuracy) và bỏ qua bậc tăng Né tránh (Evasion)** của đối thủ *(chuẩn Battle Engine Gen IX đồng bộ `07`)*.",
    ),
    (
        "L586 Magikarp Rattled Gen IX",
        "- **Rattled — Hoảng Loạn** (*Nội tại Ẩn*): Tăng +1 bậc SPD mỗi khi trúng đòn hệ Dark, Ghost hoặc Bug.",
        "- **Rattled — Hoảng Loạn** (*Nội tại Ẩn*): Tăng +1 bậc SPD mỗi khi trúng đòn hệ Dark, Ghost, Bug **hoặc khi bị kích hoạt bởi `Intimidate`** *(chuẩn Battle Engine Gen IX đồng bộ `07`)*.",
    ),
    (
        "L606 Magikarp TM wording",
        "  - **Không học TM tiêu chuẩn**: Tương tự `#132 Ditto`, Magikarp **KHÔNG thể học bất kỳ đĩa TM nào trong danh mục 60 TM chuẩn (`TM01`–`TM60`)** (chiêu `Tackle` đã có sẵn ở mốc Lv.15 trong bảng cấp độ ở trên). Khuyến nghị dùng Exp. Share đưa Magikarp thẳng lên Lv.20 để tiến hóa thành Gyarados.",
        "  - **Không học TM tiêu chuẩn**: Tương tự `#132 Ditto`, Magikarp **KHÔNG thể học bất kỳ đĩa TM nào trong danh mục 60 TM Cốt lõi chuẩn Module 07 (Mục 2.1)** (chiêu `Tackle` đã có sẵn ở mốc Lv.15 trong bảng cấp độ ở trên). Khuyến nghị dùng Exp. Share đưa Magikarp thẳng lên Lv.20 để tiến hóa thành Gyarados.",
    ),
    (
        "L755 Ditto TM wording",
        "  - **Không học TM tiêu chuẩn**: Ditto **KHÔNG thể học bất kỳ đĩa TM nào trong danh mục 60 TM chuẩn (`TM01`–`TM60`)** — sức mạnh của Ditto đến 100% từ việc sao chép bộ chiêu đối phương bằng Transform/Imposter.",
        "  - **Không học TM tiêu chuẩn**: Ditto **KHÔNG thể học bất kỳ đĩa TM nào trong danh mục 60 TM Cốt lõi chuẩn Module 07 (Mục 2.1)** — sức mạnh của Ditto đến 100% từ việc sao chép bộ chiêu đối phương bằng Transform/Imposter.",
    ),
    (
        "L806-807 Eevee Calm Mind & Facade",
        "  - **TM06 — Calm Mind** (Psychic, Trạng thái, Lực —, CX —, PP 20): Tăng SpA và SpD trước khi truyền tiếp qua Baton Pass cho đồng đội *(Học sớm qua `TM06` trước mốc tự nhiên Lv.34)*.\n"
        "  - **TM41 — Facade** (Normal, Vật lý, Lực 70, CX 100%, PP 20): Đòn STAB lực 140 khi dính trạng thái xấu.",
        "  - **TM90 — Substitute** (Normal, Trạng thái, Lực —, CX —, PP 10): Dựng hình nhân bảo vệ bản thân và truyền trực tiếp sang đồng đội qua Baton Pass *(lưu ý: `Calm Mind` đã có sẵn ở mốc tự học Lv.34 trong `pokemon_roster.json`, chỉ cần dùng `TM04` nếu muốn học sớm trước khi tiến hóa)*.\n"
        "- **Chiêu Mở rộng (TM Mở rộng 07 Mục 2.3 / Move Tutor / Egg Move)**:\n"
        "  - **Facade** (Normal, Vật lý, Lực 70, CX 100%, PP 20): Đòn STAB lực 140 khi dính trạng thái xấu *(Move Tutor — ngoài kho 60 TM Cốt lõi & 23 TM Mở rộng của Module 07)*.",
    ),
    (
        "L907 Jolteon Calm Mind",
        "  - **TM06 — Calm Mind** (Psychic, Trạng thái, Lực —, CX —, PP 20): Tăng SpA và SpD để bứt phá khi đối thủ đã mất Pokémon hệ Ground *(Học sớm qua `TM06` trước mốc tự nhiên Lv.34)*.",
        "  - **TM17 — Protect** (Normal, Trạng thái, Lực —, CX —, PP 10): Thăm dò đối thủ cầm Choice, giữ an toàn trước đòn hệ Ground và tối ưu nhịp Đấu đôi *(lưu ý: `Calm Mind` đã có sẵn ở mốc tự học Lv.34 trong `pokemon_roster.json`, chỉ cần dùng `TM04` nếu muốn học sớm)*.",
    ),
    (
        "L1328-1332 Snorlax Facade -> Ext + Protect",
        "  - **TM08 — Earthquake** (Ground, Vật lý, Lực 100, CX 100%, PP 10): Đòn phủ hệ Ground lực 100 chính xác 100% thay thế High Horsepower khi đấu đơn.\n"
        "  - **TM41 — Facade** (Normal, Vật lý, Lực 70, CX 100%, PP 20): Phản công cực đau nếu Snorlax không dùng Immunity và bị đối thủ gây trạng thái xấu.\n"
        "- **Chiêu Mở rộng (Move Tutor / Egg Move — ngoài 60 TM)**:\n"
        "  - **Ice Punch** (Ice, Vật lý, Lực 75, CX 100%, PP 15): Đánh gục các đối thủ hệ Dragon, Ground và Flying.\n"
        "  - **Fire Punch** (Fire, Vật lý, Lực 75, CX 100%, PP 15): Thiêu rụi các tường hệ Steel kháng đòn Normal như Scizor hay Steelix.",
        "  - **TM26 — Earthquake** (Ground, Vật lý, Lực 100, CX 100%, PP 10): Đòn phủ hệ Ground lực 100 chính xác 100% thay thế High Horsepower khi đấu đơn.\n"
        "  - **TM17 — Protect** (Normal, Trạng thái, Lực —, CX —, PP 10): Câu thêm lượt hồi máu từ Leftovers và thăm dò đòn Fighting của đối thủ trong Đấu đơn lẫn Đấu đôi.\n"
        "- **Chiêu Mở rộng (TM Mở rộng 07 Mục 2.3 / Move Tutor / Egg Move)**:\n"
        "  - **Facade** (Normal, Vật lý, Lực 70, CX 100%, PP 20): Phản công cực đau lực 140 nếu Snorlax không dùng Immunity và bị đối thủ gây trạng thái xấu *(Move Tutor — ngoài kho TM của Module 07)*.\n"
        "  - **Ice Punch** (Ice, Vật lý, Lực 75, CX 100%, PP 15): Đánh gục các đối thủ hệ Dragon, Ground và Flying.\n"
        "  - **Fire Punch** (Fire, Vật lý, Lực 75, CX 100%, PP 15): Thiêu rụi các tường hệ Steel kháng đòn Normal như Scizor hay Steelix.",
    ),
    (
        "L1362 Articuno SQ-21 prereq",
        "- **Chi tiết tiến hóa & Mở khóa**: **Articuno (#144)** là Pokémon Huyền thoại độc bản không tiến hóa. **Điều kiện mở khóa Huyền thoại Kanto (1/5 — `SQ-21`)**: Sau `MQ-17`, sử dụng Kỹ năng Địa hình Đồng hành **`BFS-05 Surf`** và **`BFS-06 Strength`** để đẩy 4 tảng đá qua các tầng hầm **Seafoam Islands (1F → B4F)** chặn dòng nước ngầm, tiến tới bệ băng B4F thu phục **Articuno (Lv.50, cam kết 3 IV 31)** và mở khóa Raid `WE-02`. Nếu lỡ đánh ngất, Articuno sẽ tái xuất sau khi đánh bại lại Elite Four.",
        "- **Chi tiết tiến hóa & Mở khóa**: **Articuno (#144)** là Pokémon Huyền thoại độc bản không tiến hóa. **Điều kiện mở khóa Huyền thoại Kanto (1/5 — `SQ-21`)**: Sau **`MQ-14`** (Huy hiệu Linh Hồn Fuchsia mở khóa Surf; *lưu ý `MQ-17` là Gym Saffron*), sử dụng Kỹ năng Địa hình Đồng hành **`BFS-05 Surf`** và **`BFS-06 Strength`** để đẩy 4 tảng đá qua các tầng hầm **Seafoam Islands (1F → B4F)** chặn dòng nước ngầm, tiến tới bệ băng B4F thu phục **Articuno (Lv.50, cam kết 3 IV 31)** và mở khóa Raid `WE-02`. Nếu lỡ đánh ngất, Articuno sẽ tái xuất sau khi đánh bại lại Elite Four.",
    ),
    (
        "L1541 Dratini illegal Dragon Claw -> Dragon Pulse",
        "  - **TM48 — Dragon Claw** (Dragon, Vật lý, Lực 80, CX 100%, PP 15): Đòn STAB hệ Dragon lực 80 chuẩn xác 100%, không bị khóa chiêu như Outrage.",
        "  - **TM59 — Dragon Pulse** (Dragon, Đặc biệt, Lực 85, CX 100%, PP 10): Đòn STAB hệ Dragon đặc biệt lực 85 chuẩn xác 100%, không bị khóa chiêu như Outrage *(lưu ý: Dratini chưa học được Dragon Claw cho tới khi tiến hóa thành Dragonite)*.",
    ),
    (
        "L1593 Dragonair illegal Dragon Claw -> Dragon Pulse",
        "  - **TM48 — Dragon Claw** (Dragon, Vật lý, Lực 80, CX 100%, PP 15): Đòn STAB vật lý ổn định không bị tự gây Hỗn loạn sau 2–3 lượt.",
        "  - **TM59 — Dragon Pulse** (Dragon, Đặc biệt, Lực 85, CX 100%, PP 10): Đòn STAB hệ Dragon đặc biệt ổn định lực 85 chuẩn xác 100%, không bị tự gây Hỗn loạn và phối hợp ăn ý với bộ Ice Beam / Thunderbolt / Flamethrower *(lưu ý: Dragonair chưa học được Dragon Claw cho tới khi tiến hóa thành Dragonite)*.",
    ),
    (
        "L1723-1731 Mew Synchronize + MQ-32 Old Sea Map",
        "- **Synchronize — Đồng Bộ** (*Nội tại Thường*): Truyền ngược trạng thái Bỏng, Tê liệt hoặc Độc vừa nhận sang chính đối thủ gây ra.\n"
        "- **Nội tại Ẩn**: Không có (loài này sử dụng cố định Nội tại đặc thù ở trên).\n"
        "- **Khuyến nghị xây dựng**: Mew chỉ có duy nhất Nội tại **Synchronize (Đồng Bộ)** (không có Nội tại Ẩn): tự động phản ngược trạng thái Bỏng, Tê liệt hoặc Độc lên chính đối thủ vừa gây ra. Ngoài chiến đấu, đặt Mew có Synchronize ở đầu đội hình còn hỗ trợ săn Pokémon hoang dã đúng Tính cách (Nature)!\n"
        "\n"
        "#### Chuỗi tiến hóa, Điều kiện mở khóa & Khu vực xuất hiện\n"
        "\n"
        "- **Chuỗi tiến hóa gốc (JSON)**: `mew`\n"
        "- **Chi tiết tiến hóa & Mở khóa**: **Mew (#151)** là Pokémon Thần thoại độc bản không tiến hóa. **Điều kiện mở khóa Huyền thoại / Thần thoại Kanto (5/5 — `RQ-10` → `MQ-32`)**: Hoàn thành **`MQ-31`** (Mewtwo) VÀ đạt Cấp 10 Nhà Nghiên cứu **`RQ-10` (*Giáo Sư Huyền Thoại*)** — đăng ký đủ **180/181 loài Expansion Pokédex**, đạt `8.500` Điểm Nghiên cứu và chiến thắng Trận Giao Hữu Danh Dự 6v6 với Giáo sư Oak — để nhận **Old Sea Map (Bản đồ Biển Cổ)**; từ Vermilion Harbor đi tàu tới **Faraway Island** thực hiện **`MQ-32`** (Minigame Trốn Tìm Tâm Giao trong khu rừng cổ thụ) và thu phục **Mew (Lv.70 — chuẩn MMO Endgame `02`, cam kết 4 IV 31; *lưu ý tham chiếu nguyên tác Canon tại `01` Chương 10.4 là Lv.30*)**.\n"
        "- **Khu vực xuất hiện & Cách săn**: Sự kiện Thần thoại Hậu truyện **`MQ-32`** tại **Faraway Island** (mở khóa qua `Old Sea Map` từ `RQ-10` 180/181 Expansion Dex + thắng Giáo sư Oak, **Lv.70**, Tỷ lệ bắt = `45`).",
        "- **Synchronize — Đồng Bộ** (*Nội tại Thường*): Truyền ngược trạng thái Bỏng, Tê liệt hoặc Độc vừa nhận sang chính đối thủ gây ra; khi đứng đầu đội hình ngoài bản đồ **khóa 100% Tính cách (Nature)** của Pokémon hoang dã chạm trán theo Nature của bản thân *(chuẩn Battle Engine Gen IX đồng bộ `07`)*.\n"
        "- **Nội tại Ẩn**: Không có (loài này sử dụng cố định Nội tại đặc thù ở trên).\n"
        "- **Khuyến nghị xây dựng**: Mew chỉ có duy nhất Nội tại **Synchronize (Đồng Bộ)** (không có Nội tại Ẩn): tự động phản ngược trạng thái Bỏng, Tê liệt hoặc Độc lên chính đối thủ vừa gây ra. Ngoài chiến đấu, đặt Mew có Synchronize ở đầu đội hình sẽ **khóa 100% Tính cách (Nature)** khi săn Pokémon hoang dã!\n"
        "\n"
        "#### Chuỗi tiến hóa, Điều kiện mở khóa & Khu vực xuất hiện\n"
        "\n"
        "- **Chuỗi tiến hóa gốc (JSON)**: `mew`\n"
        "- **Chi tiết tiến hóa & Mở khóa**: **Mew (#151)** là Pokémon Thần thoại độc bản không tiến hóa. **Điều kiện mở khóa Huyền thoại / Thần thoại Kanto (5/5 — `RQ-08` → `MQ-32`, đồng bộ `02_quests_and_events.md`)**: (1) Hoàn thành **`MQ-31`** (Mewtwo), (2) đọc đủ **4 trang Nhật ký Pokémon Mansion (`MQ-18`)**, và (3) đạt Cấp 8 Nhà Nghiên cứu **`RQ-08` (*Viện Sĩ Kanto* — 150/150 Kanto Pokédex & `4.800` Điểm Nghiên cứu)** để nhận **`Old Sea Map` (Bản đồ Biển Cổ)**; từ Vermilion Harbor đi tàu tới **Faraway Island** thực hiện **`MQ-32`** (Minigame Trốn Tìm Tâm Giao trong khu rừng cổ thụ) và thu phục **Mew Lv.30 (Canon chuẩn `02`, cam kết 4 IV 31)**. Ngoài ra, khi hoàn tất Cấp 10 **`RQ-10` (*Giáo Sư Huyền Thoại* — 180/181 Expansion Pokédex, `8.500` Điểm Nghiên cứu & thắng Trận Giao Hữu 6v6 với Giáo sư Oak)**, người chơi nhận **Ấn Ký Tâm Giao Đảo Xa** để mở chế độ **Thử thách Tâm Giao Scaled Lv.70** tại `MQ-32`!\n"
        "- **Khu vực xuất hiện & Cách săn**: Sự kiện Thần thoại Hậu truyện **`MQ-32`** tại **Faraway Island** (mở khóa qua `Old Sea Map` nhận ở `RQ-08` 150/150 Kanto Dex + `MQ-18` + `MQ-31`, **Lv.30 Canon** cam kết 4 IV 31; mở thêm chế độ **Thử thách Scaled Lv.70** sau `RQ-10` 180/181 Expansion Dex & thắng Giáo sư Oak; Tỷ lệ bắt = `45`).",
    ),
    (
        "L1885 Politoed Drizzle Gen IX",
        "- **Drizzle — Mưa Phùn** (*Nội tại Ẩn*): Tự động triệu hồi thời tiết Mưa ngay khi bước vào sân đấu.",
        "- **Drizzle — Mưa Phùn** (*Nội tại Ẩn*): Tự động triệu hồi thời tiết Mưa ngay khi bước vào sân đấu kéo dài **5 lượt** (**8 lượt** khi cầm `Damp Rock` trong PvE/Standard — chuẩn Battle Engine Gen IX đồng bộ `03` & `07`, thay cho quy tắc vô hạn trong JSON cũ).",
    ),
    (
        "L1935 Espeon Synchronize Gen IX",
        "- **Synchronize — Đồng Bộ** (*Nội tại Thường*): Truyền ngược trạng thái Bỏng, Tê liệt hoặc Độc vừa nhận sang chính đối thủ gây ra.\n"
        "- **Magic Bounce — Phản Xạ Phép Thuật** (*Nội tại Ẩn*): Phản ngược hầu hết chiêu Trạng thái (bẫy sân, gây trạng thái, Taunt) trả về chính kẻ thi triển.\n"
        "- **Khuyến nghị xây dựng**: Magic Bounce (Phản Xạ Phép Thuật — Ẩn) là một trong những Nội tại có giá trị chiến thuật cao nhất game, khóa đứng mọi Pokémon chuyên rải bẫy hoặc gây trạng thái. Synchronize (Thường) phản lại Bỏng, Tê liệt, Độc về phía kẻ tấn công và hỗ trợ săn Nature ngoài bản đồ.",
        "- **Synchronize — Đồng Bộ** (*Nội tại Thường*): Truyền ngược trạng thái Bỏng, Tê liệt hoặc Độc vừa nhận sang chính đối thủ gây ra; khi đứng đầu đội hình ngoài bản đồ **khóa 100% Tính cách (Nature)** của Pokémon hoang dã chạm trán *(chuẩn Battle Engine Gen IX đồng bộ `07`)*.\n"
        "- **Magic Bounce — Phản Xạ Phép Thuật** (*Nội tại Ẩn*): Phản ngược hầu hết chiêu Trạng thái (bẫy sân, gây trạng thái, Taunt) trả về chính kẻ thi triển.\n"
        "- **Khuyến nghị xây dựng**: Magic Bounce (Phản Xạ Phép Thuật — Ẩn) là một trong những Nội tại có giá trị chiến thuật cao nhất game, khóa đứng mọi Pokémon chuyên rải bẫy hoặc gây trạng thái. Synchronize (Thường) phản lại Bỏng, Tê liệt, Độc về phía kẻ tấn công và khóa 100% Nature khi đứng đầu đội hình săn bắt.",
    ),
    (
        "L1942 Espeon Day time window",
        "- **Chi tiết tiến hóa & Mở khóa**: **[Tiến hóa Liên thế hệ 4/21]** **Eevee (#133)** → **Espeon (#196)** khi lên cấp vào **Ban ngày (06:00–17:59 giờ trong game)** lúc đạt **Độ thân thiết ≥ 160** (lưu ý không để Eevee biết chiêu hệ Fairy nếu đã đủ điều kiện Sylveon, hoặc chọn nhánh trực tiếp qua bảng Xác nhận Tiến hóa tiện ích).",
        "- **Chi tiết tiến hóa & Mở khóa**: **[Tiến hóa Liên thế hệ 4/21]** **Eevee (#133)** → **Espeon (#196)** khi lên cấp vào **Ban ngày (`06:00–17:59` theo chuẩn `01` / `DAY_10_18`: `10:00–17:59` theo chuẩn `02` `SQ-18`)** lúc đạt **Độ thân thiết ≥ 160** (lưu ý không để Eevee biết chiêu hệ Fairy nếu đã đủ điều kiện Sylveon, hoặc chọn nhánh trực tiếp qua bảng Xác nhận Tiến hóa tiện ích).",
    ),
    (
        "L1987 Umbreon Synchronize Gen IX",
        "- **Synchronize — Đồng Bộ** (*Nội tại Thường*): Truyền ngược trạng thái Bỏng, Tê liệt hoặc Độc vừa nhận sang chính đối thủ gây ra.\n"
        "- **Inner Focus — Tập Trung Nội Tâm** (*Nội tại Ẩn*): Miễn nhiễm hoàn toàn trạng thái Chùn bước (Flinch) và **miễn nhiễm `Intimidate`** *(theo quy tắc cân bằng Gen VIII–IX)*.\n"
        "- **Khuyến nghị xây dựng**: Synchronize (Đồng Bộ) là lựa chọn tiêu chuẩn cho lối chơi phòng thủ trường kỳ, khiến đối phương tự dính lại Toxic hay Will-O-Wisp khi cố hạ Umbreon. Inner Focus (Tập Trung Nội Tâm — Ẩn) chống Chùn bước và Intimidate, rất mạnh trong Đấu đôi để tung Snarl và Helping Hand ổn định.",
        "- **Synchronize — Đồng Bộ** (*Nội tại Thường*): Truyền ngược trạng thái Bỏng, Tê liệt hoặc Độc vừa nhận sang chính đối thủ gây ra; khi đứng đầu đội hình ngoài bản đồ **khóa 100% Tính cách (Nature)** của Pokémon hoang dã chạm trán *(chuẩn Battle Engine Gen IX đồng bộ `07`)*.\n"
        "- **Inner Focus — Tập Trung Nội Tâm** (*Nội tại Ẩn*): Miễn nhiễm hoàn toàn trạng thái Chùn bước (Flinch) và **miễn nhiễm `Intimidate`** *(theo quy tắc cân bằng Gen VIII–IX)*.\n"
        "- **Khuyến nghị xây dựng**: Synchronize (Đồng Bộ) là lựa chọn tiêu chuẩn cho lối chơi phòng thủ trường kỳ, khiến đối phương tự dính lại Toxic hay Will-O-Wisp khi cố hạ Umbreon (đồng thời khóa 100% Nature khi săn bắt ngoài bản đồ). Inner Focus (Tập Trung Nội Tâm — Ẩn) chống Chùn bước và Intimidate, rất mạnh trong Đấu đôi để tung Snarl và Helping Hand ổn định.",
    ),
    (
        "L1994 Umbreon Night time window",
        "- **Chi tiết tiến hóa & Mở khóa**: **[Tiến hóa Liên thế hệ 5/21]** **Eevee (#133)** → **Umbreon (#197)** khi lên cấp vào **Ban đêm (18:00–05:59 giờ trong game)** lúc đạt **Độ thân thiết ≥ 160**.",
        "- **Chi tiết tiến hóa & Mở khóa**: **[Tiến hóa Liên thế hệ 5/21]** **Eevee (#133)** → **Umbreon (#197)** khi lên cấp vào **Ban đêm (`20:00–04:59` chuẩn `NIGHT_20_05` của `02` `SQ-18`; mở rộng `20:00–05:59` chuẩn `01`/`03` cho hiệu lực Dusk Ball/Bộ Dark — không tính khung Hoàng hôn `DUSK_18_20`)** lúc đạt **Độ thân thiết ≥ 160** (hoặc trong sự kiện `WE-06`).",
    ),
    (
        "L2016 Umbreon illegal Body Press -> Light Screen + Wish",
        "  - **TM56 — Body Press** (Fighting, Vật lý, Lực 80, CX 100%, PP 10): Tận dụng chỉ số DEF 110 để gây sát thương hệ Fighting bất ngờ lên các hệ Dark khác.",
        "  - **TM16 — Light Screen** (Psychic, Trạng thái, Lực —, CX —, PP 30): Gia cố hàng phòng thủ đặc biệt cho cả đội hình trong Đấu đôi và Co-op Raid *(thay thế hợp lệ hoàn toàn vì Umbreon không thể học Body Press)*.\n"
        "- **Chiêu Mở rộng (TM Mở rộng 07 Mục 2.3 / Move Tutor / Egg Move)**:\n"
        "  - **Wish** (Normal, Trạng thái, Lực —, CX —, PP 10): Chiêu hồi phục kế thừa từ Eevee (Lv.30) / Egg Move — kết hợp với Protect giúp Umbreon hồi 50% Max HP cho bản thân hoặc chuyền máu nuôi sống đồng đội.",
    ),
    (
        "L2147-2149 Kingdra Sniper Gen IX",
        "- **Sniper — Xạ Thủ** (*Nội tại Thường*): Cường hóa sát thương đòn Chí mạng vượt trội hơn hẳn bình thường.\n"
        "- **Damp — Ẩm Ướt** (*Nội tại Ẩn*): Ngăn chặn Self-Destruct, Explosion và Nội tại Aftermath kích hoạt trên toàn sân đấu.\n"
        "- **Khuyến nghị xây dựng**: Swift Swim (Bơi Nhanh) nhân đôi tốc độ SPD 85 dưới Mưa giúp Kingdra vượt tốc cả Dragapult và Choice Scarf Sweeper để càn quét bằng Hydro Pump + Draco Meteor. Sniper (Xạ Thủ) kết hợp Focus Energy + Scope Lens đẩy tỷ lệ Chí mạng lên 100% và nhân sát thương chí mạng vượt trội (bỏ qua cả giảm SpA sau Draco Meteor!).",
        "- **Sniper — Xạ Thủ** (*Nội tại Thường*): Cường hóa hệ số sát thương đòn Chí mạng từ `1.5×` lên **`2.25×`** (`1.5× × 1.5×` theo chuẩn Battle Engine Gen IX đồng bộ `03` & `07`, thay cho giá trị lịch sử `3×` trong JSON cũ).\n"
        "- **Damp — Ẩm Ướt** (*Nội tại Ẩn*): Ngăn chặn Self-Destruct, Explosion và Nội tại Aftermath kích hoạt trên toàn sân đấu.\n"
        "- **Khuyến nghị xây dựng**: Swift Swim (Bơi Nhanh) nhân đôi tốc độ SPD 85 dưới Mưa giúp Kingdra vượt tốc cả Dragapult và Choice Scarf Sweeper để càn quét bằng Hydro Pump + Draco Meteor. Sniper (Xạ Thủ) kết hợp Focus Energy + Scope Lens đẩy tỷ lệ Chí mạng lên 100% với hệ số **`2.25×`** (bỏ qua cả giảm SpA sau Draco Meteor!).",
    ),
    (
        "L2305 Tyranitar Sand Stream Gen IX",
        "- **Sand Stream — Dòng Bão Cát** (*Nội tại Thường*): Tự động triệu hồi thời tiết Bão Cát ngay khi bước vào sân đấu.",
        "- **Sand Stream — Dòng Bão Cát** (*Nội tại Thường*): Tự động triệu hồi thời tiết Bão Cát ngay khi bước vào sân đấu kéo dài **5 lượt** (**8 lượt** khi cầm `Smooth Rock` trong PvE/Standard — chuẩn Battle Engine Gen IX đồng bộ `03` & `07`, thay cho quy tắc vô hạn trong JSON cũ).",
    ),
    (
        "L2359-2362 Gardevoir Synchronize Gen IX",
        "- **Synchronize — Đồng Bộ** (*Nội tại Thường*): Truyền ngược trạng thái Bỏng, Tê liệt hoặc Độc vừa nhận sang chính đối thủ gây ra.\n"
        "- **Trace — Sao Chép** (*Nội tại Thường*): Sao chép Nội tại của một đối thủ trên sân ngay khi vừa ra trận.\n"
        "- **Telepathy — Thần Giao Cách Cảm** (*Nội tại Ẩn*): Miễn nhiễm sát thương từ các chiêu diện rộng của đồng minh trong Đấu đôi.\n"
        "- **Khuyến nghị xây dựng**: Trace (Sao Chép) cực kỳ lợi hại khi sao chép Swift Swim, Intimidate, Flash Fire, Multiscale hay Regenerator của đối phương để lật kèo ngay lập tức. Synchronize (Thường) phản lại trạng thái xấu; Telepathy (Thần Giao Cách Cảm — Ẩn) bảo vệ Gardevoir khỏi đòn Earthquake/Discharge của đồng đội trong Đấu đôi!",
        "- **Synchronize — Đồng Bộ** (*Nội tại Thường*): Truyền ngược trạng thái Bỏng, Tê liệt hoặc Độc vừa nhận sang chính đối thủ gây ra; khi đứng đầu đội hình ngoài bản đồ **khóa 100% Tính cách (Nature)** của Pokémon hoang dã chạm trán *(chuẩn Battle Engine Gen IX đồng bộ `07`)*.\n"
        "- **Trace — Sao Chép** (*Nội tại Thường*): Sao chép Nội tại của một đối thủ trên sân ngay khi vừa ra trận.\n"
        "- **Telepathy — Thần Giao Cách Cảm** (*Nội tại Ẩn*): Miễn nhiễm sát thương từ các chiêu diện rộng của đồng minh trong Đấu đôi.\n"
        "- **Khuyến nghị xây dựng**: Trace (Sao Chép) cực kỳ lợi hại khi sao chép Swift Swim, Intimidate, Flash Fire, Multiscale hay Regenerator của đối phương để lật kèo ngay lập tức. Synchronize (Thường) phản lại trạng thái xấu và khóa 100% Nature ngoài bản đồ; Telepathy (Thần Giao Cách Cảm — Ẩn) bảo vệ Gardevoir khỏi đòn Earthquake/Discharge của đồng đội trong Đấu đôi!",
    ),
    (
        "L2421-2422 Absol SQ-25 night window",
        "- **Chi tiết tiến hóa & Mở khóa**: **[Siêu sao Mở rộng 3/9]** **Absol (#359)** là loài đơn cấp không tiến hóa thường. **Cách mở khóa chuẩn (`02_quests_and_events.md`)**: Hoàn thành **`MQ-28`**, nhận nhiệm vụ phụ **`SQ-25` (*Thung Lũng Hoàng Hôn & Dấu Chân Sói Bóng Đêm*)** từ Selphy vào **Ban đêm (`19:00–05:00`)**, dùng **`BFS-04 Fly`** & **`BFS-02 Flash`** vượt Lost Cave (Five Island) rồi lên đỉnh đá Hoàng Hôn tại **Sevault Canyon (Seven Island)** để đối đầu và thu phục **Alpha Absol (Lv.69)**; ngoài ra tăng gấp 3 lần tỷ lệ gặp trong Sự kiện Thời tiết **`WE-06` (*Nhật Thực Ma Quái*)** và **Co-op Raid 5★**. Hậu truyện mở khóa **Mega Absol** (`Absolite`, BST 565).\n"
        "- **Khu vực xuất hiện & Cách săn**: Thu phục trực tiếp **Alpha Absol (Lv.69)** vào ban đêm (`19:00–05:00`) tại **Sevault Canyon (Seven Island)** qua **`SQ-25`**, săn hoang dã/Alpha trong **`WE-06` (*Nhật Thực Ma Quái*)** tại Lavender Town / Lost Cave / Pokémon Mansion, hoặc **Co-op Raid 5★** cấp 55–68.",
        "- **Chi tiết tiến hóa & Mở khóa**: **[Siêu sao Mở rộng 3/9]** **Absol (#359)** là loài đơn cấp không tiến hóa thường. **Cách mở khóa chuẩn (`02_quests_and_events.md`)**: Hoàn thành **`MQ-28`**, nhận nhiệm vụ phụ **`SQ-25` (*Thung Lũng Hoàng Hôn & Dấu Chân Sói Bóng Đêm*)** từ Selphy vào **Ban đêm (`20:00–04:59` chuẩn `NIGHT_20_05` của `02`; hiệu lực Dusk Ball & Bộ Dark kéo dài `20:00–05:59` chuẩn `01`/`03`)**, dùng **`BFS-04 Fly`** & **`BFS-02 Flash`** vượt Lost Cave (Five Island) rồi lên đỉnh đá Hoàng Hôn tại **Sevault Canyon (Seven Island)** để đối đầu và thu phục **Alpha Absol (Lv.69)**; ngoài ra tăng gấp 3 lần tỷ lệ gặp trong Sự kiện Thời tiết **`WE-06` (*Nhật Thực Ma Quái*)** và **Co-op Raid 5★**. Hậu truyện mở khóa **Mega Absol** (`Absolite`, BST 565).\n"
        "- **Khu vực xuất hiện & Cách săn**: Thu phục trực tiếp **Alpha Absol (Lv.69)** vào ban đêm (`20:00–04:59` chuẩn `NIGHT_20_05` của `02`, mở rộng `20:00–05:59` chuẩn `01`/`03`) tại **Sevault Canyon (Seven Island)** qua **`SQ-25`**, săn hoang dã/Alpha trong **`WE-06` (*Nhật Thực Ma Quái*)** tại Lavender Town / Lost Cave / Pokémon Mansion, hoặc **Co-op Raid 5★** cấp 55–68.",
    ),
    (
        "L2663 Magnezone Light Screen inline TM code",
        "*(Học sớm qua `TM11` trước mốc tự nhiên Lv.52)*.",
        "*(Học sớm qua `TM16` trước mốc tự học Lv.52 trong `pokemon_roster.json`)*.",
    ),
    (
        "L2971 Glaceon Snowscape power:0->— note",
        "| Lv.35 | **Snowscape** | Ice (Băng) | Trạng thái | — | — | 10 | Triệu hồi Bão Tuyết 5 lượt: tăng 50% DEF cho Glaceon, kích hoạt Ice Body và giúp Blizzard tất trúng 100%! |",
        "| Lv.35 | **Snowscape** | Ice (Băng) | Trạng thái | — | — | 10 | Triệu hồi Bão Tuyết 5 lượt: tăng 50% DEF cho Glaceon, kích hoạt Ice Body và giúp Blizzard tất trúng 100%! *(Ghi chú dữ liệu: JSON thô lưu `power: 0`, nhưng Battle Engine & UI chuẩn `03`/`07` xử lý là chiêu Trạng thái không sát thương `—`)* |",
    ),
    (
        "L3111-3112 Sylveon Pixilate Gen IX",
        "- **Pixilate — Tiên Hóa** (*Nội tại Ẩn*): Chuyển mọi chiêu hệ Normal thành hệ Fairy và tăng mạnh uy lực thêm 1.3× (theo chuẩn dữ liệu gốc).\n"
        "- **Khuyến nghị xây dựng**: Pixilate (Tiên Hóa — Ẩn) là Nội tại làm nên thương hiệu Sylveon: biến Hyper Voice thành vũ khí hệ Fairy xuyên Substitute mạnh hơn cả Moonblast và đánh trúng cả 2 mục tiêu trong Đấu đôi, đồng thời biến Quick Attack thành đòn STAB ưu tiên hệ Fairy! Cute Charm (Thường) chỉ có 30% gây Mê hoặc khi bị đánh cận chiến.",
        "- **Pixilate — Tiên Hóa** (*Nội tại Ẩn*): Chuyển mọi chiêu hệ Normal thành hệ Fairy và tăng uy lực thêm **`1.2×`** theo chuẩn Battle Engine Gen IX đồng bộ Module `03` & `07` *(chuỗi lưu trữ JSON Gen VI cũ ghi `1.3×`, không dùng trong runtime)*.\n"
        "- **Khuyến nghị xây dựng**: Pixilate (Tiên Hóa — Ẩn) là Nội tại làm nên thương hiệu Sylveon: biến Hyper Voice thành vũ khí hệ Fairy lực **108** (**162** sau STAB) xuyên Substitute mạnh hơn cả Moonblast (95) và đánh trúng cả 2 mục tiêu trong Đấu đôi, đồng thời biến Quick Attack thành đòn STAB ưu tiên hệ Fairy! Cute Charm (Thường) chỉ có 30% gây Mê hoặc khi bị đánh cận chiến.",
    ),
    (
        "L3131 Sylveon Hyper Voice Gen IX",
        "| Lv.40 | **Hyper Voice** | Normal (Thường) | Đặc biệt | 90 | 100% | 10 | Vũ khí tối thượng khi có Pixilate: chuyển thành hệ Fairy lực 117 (175.5 sau STAB), xuyên Substitute và đánh diện rộng! |",
        "| Lv.40 | **Hyper Voice** | Normal (Thường) | Đặc biệt | 90 | 100% | 10 | Vũ khí tối thượng khi có Pixilate: chuyển thành hệ Fairy lực **108** (**162** sau STAB theo hệ số Gen IX `1.2×` chuẩn `03`/`07`), xuyên Substitute và đánh diện rộng! |",
    ),
    (
        "L3170-3171 Mimikyu SQ-25 night window",
        "- **Chi tiết tiến hóa & Mở khóa**: **[Siêu sao Mở rộng 8/9]** **Mimikyu (#778)** là loài đơn cấp không tiến hóa. **Cách mở khóa chuẩn (`02_quests_and_events.md`)**: Hoàn thành **`MQ-28`**, nhận nhiệm vụ phụ **`SQ-25` (*Thung Lũng Hoàng Hôn & Dấu Chân Sói Bóng Đêm*)** vào **Ban đêm (`19:00–05:00`)**, dùng **`BFS-04 Fly`** & **`BFS-02 Flash`** giải mê cung **Lost Cave (Five Island)** để đối đầu và thu phục **Alpha Mimikyu (Lv.66)**; đồng thời tăng gấp 3 lần tỷ lệ gặp hoang dã & Alpha trong Sự kiện Thời tiết **`WE-06` (*Nhật Thực Ma Quái*)** tại Lavender Town, Lost Cave (Five Island), Pokémon Mansion và **Co-op Raid 5★**!\n"
        "- **Khu vực xuất hiện & Cách săn**: Thu phục trực tiếp **Alpha Mimikyu (Lv.66)** vào ban đêm (`19:00–05:00`) tại **Lost Cave (Five Island)** qua **`SQ-25`**, săn hoang dã/Alpha trong **`WE-06` (*Nhật Thực Ma Quái*)** tại Lavender Town / Lost Cave / Pokémon Mansion, hoặc **Co-op Raid 5★** cấp 55–66.",
        "- **Chi tiết tiến hóa & Mở khóa**: **[Siêu sao Mở rộng 8/9]** **Mimikyu (#778)** là loài đơn cấp không tiến hóa. **Cách mở khóa chuẩn (`02_quests_and_events.md`)**: Hoàn thành **`MQ-28`**, nhận nhiệm vụ phụ **`SQ-25` (*Thung Lũng Hoàng Hôn & Dấu Chân Sói Bóng Đêm*)** vào **Ban đêm (`20:00–04:59` chuẩn `NIGHT_20_05` của `02`; hiệu lực Dusk Ball & Bộ Dark kéo dài `20:00–05:59` chuẩn `01`/`03`)**, dùng **`BFS-04 Fly`** & **`BFS-02 Flash`** giải mê cung **Lost Cave (Five Island)** để đối đầu và thu phục **Alpha Mimikyu (Lv.66)**; đồng thời tăng gấp 3 lần tỷ lệ gặp hoang dã & Alpha trong Sự kiện Thời tiết **`WE-06` (*Nhật Thực Ma Quái*)** tại Lavender Town, Lost Cave (Five Island), Pokémon Mansion và **Co-op Raid 5★**!\n"
        "- **Khu vực xuất hiện & Cách săn**: Thu phục trực tiếp **Alpha Mimikyu (Lv.66)** vào ban đêm (`20:00–04:59` chuẩn `NIGHT_20_05` của `02`, mở rộng `20:00–05:59` chuẩn `01`/`03`) tại **Lost Cave (Five Island)** qua **`SQ-25`**, săn hoang dã/Alpha trong **`WE-06` (*Nhật Thực Ma Quái*)** tại Lavender Town / Lost Cave / Pokémon Mansion, hoặc **Co-op Raid 5★** cấp 55–66.",
    ),
    (
        "L3294 Kleavor Aerial Ace inline TM code",
        "*(Có sẵn ở mốc tự nhiên Lv.11 của Kleavor; dùng `TM18` để tái học nhanh ngay sau khi tiến hóa từ Scyther)*.",
        "*(Có sẵn ở mốc tự học Lv.11 của Kleavor trong `pokemon_roster.json`; dùng `TM40` để tái học nhanh ngay sau khi tiến hóa từ Scyther)*.",
    ),
    (
        "L3365 Regional Variants SQ-21..23 fix",
        "> **Phạm vi dữ liệu & Roadmap Season 2+**: 17 Biến thể Vùng miền dưới đây cùng Sự kiện Bộ ba Chim Du mục Galar là **Phụ lục Mở rộng Hậu truyện / Roadmap Season 2+**, **KHÔNG nằm trong bộ dữ liệu gốc 181 loài Season 1 (`pokemon_roster.json`)**. Trong Season 1, manh mối nghiên cứu thích nghi sinh học của các dòng Kanto được đặt nền móng qua chuỗi nhiệm vụ phụ **`SQ-21`–`SQ-25`** trong `02_quests_and_events.md` (*Vulpix/Ninetales & Sandslash Tuyết Trắng* ở `SQ-21`, *Marowak Hỏa Linh* ở `SQ-22`, *Raichu Lướt Sóng* ở `SQ-23`, *Exeggutor & Slowbro Đáy Biển* ở `SQ-24`, *Persian & Muk Bóng Đêm* ở `SQ-25`).",
        "> **Phạm vi dữ liệu & Roadmap Season 2+**: 17 Biến thể Vùng miền dưới đây cùng Sự kiện Bộ ba Chim Du mục Galar là **Phụ lục Mở rộng Hậu truyện / Roadmap Season 2+**, **KHÔNG nằm trong bộ dữ liệu gốc 181 loài Season 1 (`pokemon_roster.json`)**. Trong Season 1, manh mối nghiên cứu thích nghi sinh học của các dòng Kanto được đặt nền móng chính xác qua chuỗi nhiệm vụ phụ **`SQ-21`–`SQ-23`** trong `02_quests_and_events.md` (*Vulpix/Ninetales & Sandslash Tuyết Trắng* ở `SQ-21`, *Marowak Hỏa Linh* ở `SQ-22`, *Raichu Lướt Sóng* ở `SQ-23`); còn `SQ-24` là tuyến thử thách *Alpha Gyarados & Kingdra* và `SQ-25` là tuyến thử thách *Alpha Mimikyu & Absol*.",
    ),
    (
        "L3379 Alolan Marowak night window note",
        "Luyện **Cubone lên Lv.28 vào Ban đêm (20:00–04:59)** ngay tại sườn núi lửa **Mt. Ember (One Island)** hoặc tầng đỉnh **Pokémon Tower (Lavender Town)**.",
        "Luyện **Cubone lên Lv.28 vào Ban đêm (`20:00–04:59` chuẩn `NIGHT_20_05` của `02`)** ngay tại sườn núi lửa **Mt. Ember (One Island)** hoặc tầng đỉnh **Pokémon Tower (Lavender Town)**.",
    ),
    (
        "L3412 Mega Gardevoir Pixilate x1.2",
        "| #282 | **Mega Gardevoir** | `Gardevoirite` | Psychic / Fairy (Giữ nguyên) | Trace / Synchronize → **Pixilate** (Tiên Hóa — chuyển Hyper Voice thành hệ Fairy ×1.3!) |",
        "| #282 | **Mega Gardevoir** | `Gardevoirite` | Psychic / Fairy (Giữ nguyên) | Trace / Synchronize → **Pixilate** (Tiên Hóa — chuyển Hyper Voice thành hệ Fairy **×1.2** chuẩn Gen IX!) |",
    ),
    (
        "L3419 Mega Ring Post-Hall of Fame unlock",
        "1. **Mở khóa Vòng Tay Mega (Mega Ring — Đồng bộ `04_pokedex_001_060.md`)**: Người chơi nhận **Phôi Key Stone / Mega Ring** từ Giáo sư Oak và Mr. Fuji ngay **sau sự kiện giải phóng Silph Co. (Saffron City — trước Tứ Đại Thiên Vương)** để kích hoạt Tiến hóa Mega cho nhóm Mega Kanto sớm (`#003`, `#006`, `#009`, `#015`, `#018` trong `04_pokedex_001_060.md`). Sau khi đăng quang **Hall of Fame (`MQ-24`)**, Mega Ring được cộng hưởng nâng cấp tại Đài Đá Cổ Quần đảo Sevii, mở khóa toàn bộ nguồn săn **Đá Mega Hậu truyện** (`Mewtwonite X`, `Mewtwonite Y`, `Tyranitarite`, `Metagrossite`, `Garchompite`, `Lucarionite`, `Scizorite`, `Gardevoirite`, `Gyaradosite`, `Gengarite`, `Aerodactylite`) qua Rematch Gym, Co-op Raid và Battle Tower.",
        "1. **Mở khóa Vòng Tay Mega (Mega Ring — Đồng bộ 100% `04_pokedex_001_060.md` dòng 44, 269, 2905)**: **Mega Ring / Key Stone** chỉ được mở khóa **SAU KHI đánh bại Nhà Vô địch Elite Four lần đầu (`MQ-24` / Post-Hall of Fame)**, do **Giáo sư Oak và Mr. Fuji** trao tặng tại **Đài Tưởng niệm Đá Cổ (Pewter / Cinnabar)** để áp dụng cho toàn bộ Hậu truyện, Rematch Gym, Co-op Raid và Battle Tower *(lưu ý đồng bộ liên module: sự kiện giải phóng Silph Co. tại Saffron City chỉ trao `Master Ball` và `Up-Grade`, tuyệt đối KHÔNG trao Mega Ring)*. Từ mốc Hall of Fame này trở đi, người chơi lần lượt sưu tầm toàn bộ **15 Đá Mega tiêu biểu** (`Venusaurite`, `Charizardite X/Y`, `Blastoisinite`, `Gengarite`, `Gyaradosite`, `Aerodactylite`, `Mewtwonite X/Y`, `Scizorite`, `Tyranitarite`, `Gardevoirite`, `Metagrossite`, `Garchompite`, `Lucarionite`) theo đúng nguồn ở bảng trên.",
    ),
]

for label, old, new in EXACT_REPLACEMENTS:
    text = replace_exact_once(text, old, new, label)

# ==============================================================================
# PART B: Reorganize the remaining 5 Move Promotions (4 Core TMs up) &
#         4 Move Demotions (Pinsir Facade, Flareon Facade, Crobat Roost, Scizor Roost)
#         (Eevee Facade and Snorlax Facade already handled cleanly in PART A)
# ==============================================================================

MOVE_REORG = [
    (
        "#126 Magmar promote Overheat to Core TM",
        "- **TM khuyến nghị (`TM01`–`TM60` chuẩn Module 07)**:\n"
        "  - **TM20 — Will O Wisp** (Fire, Trạng thái, Lực —, CX 85%, PP 15): Chủ động gây Bỏng để cắt đôi sức tấn công vật lý của đối phương.\n"
        "  - **TM31 — Psychic** (Psychic, Đặc biệt, Lực 90, CX 100%, PP 10): Phủ hệ Psychic đối phó hệ Poison và Fighting.\n"
        "- **Chiêu Mở rộng (Move Tutor / Egg Move — ngoài 60 TM)**:\n"
        "  - **Focus Blast** (Fighting, Đặc biệt, Lực 120, CX 70%, PP 5): Đòn phủ đặc biệt lực 120 hạ gục hệ Rock vốn khắc chế Fire.\n"
        "  - **Overheat** (Fire, Đặc biệt, Lực 130, CX 90%, PP 5): Tung đòn bùng nổ lực 130 trước khi rút lui xoay vòng chiến thuật.",
        "- **TM khuyến nghị (`TM01`–`TM60` chuẩn Module 07)**:\n"
        "  - **TM61 — Will O Wisp** (Fire, Trạng thái, Lực —, CX 85%, PP 15): Chủ động gây Bỏng để cắt đôi sức tấn công vật lý của đối phương.\n"
        "  - **TM29 — Psychic** (Psychic, Đặc biệt, Lực 90, CX 100%, PP 10): Phủ hệ Psychic đối phó hệ Poison và Fighting.\n"
        "  - **TM50 — Overheat** (Fire, Đặc biệt, Lực 130, CX 90%, PP 5): Tung đòn bùng nổ lực 130 trước khi rút lui xoay vòng chiến thuật.\n"
        "- **Chiêu Mở rộng (Move Tutor / Egg Move — ngoài 60 TM)**:\n"
        "  - **Focus Blast** (Fighting, Đặc biệt, Lực 120, CX 70%, PP 5): Đòn phủ đặc biệt lực 120 hạ gục hệ Rock vốn khắc chế Fire.",
    ),
    (
        "#127 Pinsir demote Facade to Ext",
        "- **TM khuyến nghị (`TM01`–`TM60` chuẩn Module 07)**:\n"
        "  - **TM08 — Earthquake** (Ground, Vật lý, Lực 100, CX 100%, PP 10): Đòn phủ hệ Ground lực 100 kết hợp Mold Breaker đánh trúng cả mục tiêu có Levitate.\n"
        "  - **TM58 — Knock Off** (Dark, Vật lý, Lực 65, CX 100%, PP 20): Gỡ bỏ vật phẩm quan trọng của tường phòng ngự và phủ hiệu quả hệ Ghost.\n"
        "  - **TM41 — Facade** (Normal, Vật lý, Lực 70, CX 100%, PP 20): Đòn hệ Normal lực 140 khi dính trạng thái xấu, đặc biệt hiệu quả nếu bị đối thủ gây Bỏng hoặc Độc.\n"
        "- **Chiêu Mở rộng (Move Tutor / Egg Move — ngoài 60 TM)**:\n"
        "  - **Stone Edge** (Rock, Vật lý, Lực 100, CX 80%, PP 5): Hạ gục các đối thủ hệ Flying và Fire là hai thiên địch lớn nhất của Pinsir.",
        "- **TM khuyến nghị (`TM01`–`TM60` chuẩn Module 07)**:\n"
        "  - **TM26 — Earthquake** (Ground, Vật lý, Lực 100, CX 100%, PP 10): Đòn phủ hệ Ground lực 100 kết hợp Mold Breaker đánh trúng cả mục tiêu có Levitate.\n"
        "  - **TM46 — Knock Off** (Dark, Vật lý, Lực 65, CX 100%, PP 20): Gỡ bỏ vật phẩm quan trọng của tường phòng ngự và phủ hiệu quả hệ Ghost.\n"
        "- **Chiêu Mở rộng (Move Tutor / Egg Move — ngoài 60 TM)**:\n"
        "  - **Stone Edge** (Rock, Vật lý, Lực 100, CX 80%, PP 5): Hạ gục các đối thủ hệ Flying và Fire là hai thiên địch lớn nhất của Pinsir.\n"
        "  - **Facade** (Normal, Vật lý, Lực 70, CX 100%, PP 20): Đòn hệ Normal lực 140 khi dính trạng thái xấu, đặc biệt hiệu quả nếu bị đối thủ gây Bỏng hoặc Độc *(Move Tutor — ngoài kho TM của Module 07)*.",
    ),
    (
        "#136 Flareon demote Facade to Ext",
        "- **TM khuyến nghị (`TM01`–`TM60` chuẩn Module 07)**:\n"
        "  - **TM41 — Facade** (Normal, Vật lý, Lực 70, CX 100%, PP 20): Đòn cộng hưởng hoàn hảo nhất với Guts + Toxic Orb, đạt sức mạnh nền 140 không phản đòn.\n"
        "  - **TM20 — Will O Wisp** (Fire, Trạng thái, Lực —, CX 85%, PP 15): Cắt đôi sức đánh vật lý kẻ địch để bảo vệ điểm yếu DEF 60 của Flareon.\n"
        "  - **TM09 — Protect** (Normal, Trạng thái, Lực —, CX —, PP 10): Dùng ngay lượt đầu để kích hoạt Toxic Orb an toàn mà không bị dính sát thương.\n"
        "- **Chiêu Mở rộng (Move Tutor / Egg Move — ngoài 60 TM)**:\n"
        "  - **Superpower** (Fighting, Vật lý, Lực 120, CX 100%, PP 5): Đòn phủ hệ Fighting lực 120 đập tan hệ Rock và tường Normal như Snorlax, Blissey.",
        "- **TM khuyến nghị (`TM01`–`TM60` chuẩn Module 07)**:\n"
        "  - **TM61 — Will O Wisp** (Fire, Trạng thái, Lực —, CX 85%, PP 15): Cắt đôi sức đánh vật lý kẻ địch để bảo vệ điểm yếu DEF 60 của Flareon.\n"
        "  - **TM17 — Protect** (Normal, Trạng thái, Lực —, CX —, PP 10): Dùng ngay lượt đầu để kích hoạt Toxic Orb an toàn mà không bị dính sát thương.\n"
        "- **Chiêu Mở rộng (Move Tutor / Egg Move — ngoài 60 TM)**:\n"
        "  - **Facade** (Normal, Vật lý, Lực 70, CX 100%, PP 20): Đòn cộng hưởng hoàn hảo nhất với Guts + Toxic Orb, đạt sức mạnh nền 140 không phản đòn *(Move Tutor — ngoài kho TM của Module 07)*.\n"
        "  - **Superpower** (Fighting, Vật lý, Lực 120, CX 100%, PP 5): Đòn phủ hệ Fighting lực 120 đập tan hệ Rock và tường Normal như Snorlax, Blissey.",
    ),
    (
        "#150 Mewtwo promote Fire Blast to Core TM",
        "- **TM khuyến nghị (`TM01`–`TM60` chuẩn Module 07)**:\n"
        "  - **TM22 — Ice Beam** (Ice, Đặc biệt, Lực 90, CX 100%, PP 10): Phủ hệ Ice tiêu diệt hệ Dragon (Dragonite, Garchomp), Flying và Ground.\n"
        "  - **TM23 — Shadow Ball** (Ghost, Đặc biệt, Lực 80, CX 100%, PP 15): Hạ gục các đối thủ hệ Psychic khác và hệ Ghost như Gengar, Dragapult.\n"
        "  - **TM52 — Nasty Plot** (Dark, Trạng thái, Lực —, CX —, PP 20): Tăng +2 SpA tức thì biến Mewtwo thành cỗ máy diệt thần thực thụ.\n"
        "- **Chiêu Mở rộng (Move Tutor / Egg Move — ngoài 60 TM)**:\n"
        "  - **Fire Blast** (Fire, Đặc biệt, Lực 110, CX 85%, PP 5): Thiêu cháy các tường hệ Steel như Metagross, Scizor và Magnezone.",
        "- **TM khuyến nghị (`TM01`–`TM60` chuẩn Module 07)**:\n"
        "  - **TM13 — Ice Beam** (Ice, Đặc biệt, Lực 90, CX 100%, PP 10): Phủ hệ Ice tiêu diệt hệ Dragon (Dragonite, Garchomp), Flying và Ground.\n"
        "  - **TM30 — Shadow Ball** (Ghost, Đặc biệt, Lực 80, CX 100%, PP 15): Hạ gục các đối thủ hệ Psychic khác và hệ Ghost như Gengar, Dragapult.\n"
        "  - **TM63 — Nasty Plot** (Dark, Trạng thái, Lực —, CX —, PP 20): Tăng +2 SpA tức thì biến Mewtwo thành cỗ máy diệt thần thực thụ.\n"
        "  - **TM38 — Fire Blast** (Fire, Đặc biệt, Lực 110, CX 85%, PP 5): Thiêu cháy các tường hệ Steel như Metagross, Scizor và Magnezone.",
    ),
    (
        "#169 Crobat demote Roost to Ext",
        "- **TM khuyến nghị (`TM01`–`TM60` chuẩn Module 07)**:\n"
        "  - **TM54 — U Turn** (Bug, Vật lý, Lực 70, CX 100%, PP 20): Biến Crobat thành Fast Pivot mẫu mực: vừa cấu rỉa vừa thoát khỏi đòn Electric/Rock/Ice.\n"
        "  - **TM28 — Taunt** (Dark, Trạng thái, Lực —, CX 100%, PP 20): Tận dụng SPD 130 khóa cứng mọi Hazard Setter và Healer đối thủ ngay lượt đầu.\n"
        "  - **TM29 — Roost** (Flying, Trạng thái, Lực —, CX —, PP 5): Hồi 50% HP để bù sát thương phản đòn của Brave Bird và trụ sân cực lâu.\n"
        "- **Chiêu Mở rộng (Move Tutor / Egg Move — ngoài 60 TM)**:\n"
        "  - **Defog** (Flying, Trạng thái, Lực —, CX —, PP 15): Dọn sạch bẫy sân đối thủ bằng tốc độ siêu cao.",
        "- **TM khuyến nghị (`TM01`–`TM60` chuẩn Module 07)**:\n"
        "  - **TM89 — U Turn** (Bug, Vật lý, Lực 70, CX 100%, PP 20): Biến Crobat thành Fast Pivot mẫu mực: vừa cấu rỉa vừa thoát khỏi đòn Electric/Rock/Ice.\n"
        "  - **TM12 — Taunt** (Dark, Trạng thái, Lực —, CX 100%, PP 20): Tận dụng SPD 130 khóa cứng mọi Hazard Setter và Healer đối thủ ngay lượt đầu.\n"
        "- **Chiêu Mở rộng (Move Tutor / Egg Move — ngoài 60 TM)**:\n"
        "  - **Roost** (Flying, Trạng thái, Lực —, CX —, PP 5): Hồi 50% HP để bù sát thương phản đòn của Brave Bird và trụ sân cực lâu *(Move Tutor — ngoài kho TM của Module 07)*.\n"
        "  - **Defog** (Flying, Trạng thái, Lực —, CX —, PP 15): Dọn sạch bẫy sân đối thủ bằng tốc độ siêu cao.",
    ),
    (
        "#212 Scizor demote Roost to Ext",
        "- **TM khuyến nghị (`TM01`–`TM60` chuẩn Module 07)**:\n"
        "  - **TM54 — U Turn** (Bug, Vật lý, Lực 70, CX 100%, PP 20): Đòn STAB hệ Bug lực 70 giúp Scizor xoay vòng chậm an toàn, đưa đồng đội mỏng manh vào sân không mất máu.\n"
        "  - **TM29 — Roost** (Flying, Trạng thái, Lực —, CX —, PP 5): Hồi 50% HP giúp Scizor trụ vững và bật Swords Dance nhiều lần.\n"
        "  - **TM58 — Knock Off** (Dark, Vật lý, Lực 65, CX 100%, PP 20): Gỡ bỏ vật phẩm tường phòng ngự và xử lý tốt hệ Ghost/Psychic.\n"
        "- **Chiêu Mở rộng (Move Tutor / Egg Move — ngoài 60 TM)**:\n"
        "  - **Dual Wingbeat** (Flying, Vật lý, Lực 40, CX 90%, PP 10): Được Technician tăng tổng lực lên 120, tiêu diệt hệ Fighting và phá Focus Sash.",
        "- **TM khuyến nghị (`TM01`–`TM60` chuẩn Module 07)**:\n"
        "  - **TM89 — U Turn** (Bug, Vật lý, Lực 70, CX 100%, PP 20): Đòn STAB hệ Bug lực 70 giúp Scizor xoay vòng chậm an toàn, đưa đồng đội mỏng manh vào sân không mất máu.\n"
        "  - **TM46 — Knock Off** (Dark, Vật lý, Lực 65, CX 100%, PP 20): Gỡ bỏ vật phẩm tường phòng ngự và xử lý tốt hệ Ghost/Psychic.\n"
        "- **Chiêu Mở rộng (Move Tutor / Egg Move — ngoài 60 TM)**:\n"
        "  - **Roost** (Flying, Trạng thái, Lực —, CX —, PP 5): Hồi 50% HP giúp Scizor trụ vững và bật Swords Dance nhiều lần *(Move Tutor — ngoài kho TM của Module 07)*.\n"
        "  - **Dual Wingbeat** (Flying, Vật lý, Lực 40, CX 90%, PP 10): Được Technician tăng tổng lực lên 120, tiêu diệt hệ Fighting và phá Focus Sash.",
    ),
    (
        "#359 Absol promote Fire Blast to Core TM",
        "- **TM khuyến nghị (`TM01`–`TM60` chuẩn Module 07)**:\n"
        "  - **TM37 — Play Rough** (Fairy, Vật lý, Lực 90, CX 90%, PP 10): Đòn phủ hệ Fairy lực 90 trừng phạt hệ Fighting và Dark đối diện.\n"
        "  - **TM55 — Close Combat** (Fighting, Vật lý, Lực 120, CX 100%, PP 5): Đòn hệ Fighting lực 120 xé nát tường hệ Steel và Rock.\n"
        "- **Chiêu Mở rộng (Move Tutor / Egg Move — ngoài 60 TM)**:\n"
        "  - **Iron Tail** (Steel, Vật lý, Lực 100, CX 75%, PP 15): Đòn hệ Steel lực 100 đối phó khắc tinh hệ Fairy.\n"
        "  - **Fire Blast** (Fire, Đặc biệt, Lực 110, CX 85%, PP 5): Đòn đặc biệt bất ngờ xử lý các tường vật lý hệ Steel như Steelix và Scizor.",
        "- **TM khuyến nghị (`TM01`–`TM60` chuẩn Module 07)**:\n"
        "  - **TM95 — Play Rough** (Fairy, Vật lý, Lực 90, CX 90%, PP 10): Đòn phủ hệ Fairy lực 90 trừng phạt hệ Fighting và Dark đối diện.\n"
        "  - **TM105 — Close Combat** (Fighting, Vật lý, Lực 120, CX 100%, PP 5): Đòn hệ Fighting lực 120 xé nát tường hệ Steel và Rock.\n"
        "  - **TM38 — Fire Blast** (Fire, Đặc biệt, Lực 110, CX 85%, PP 5): Đòn đặc biệt bất ngờ xử lý các tường vật lý hệ Steel như Steelix và Scizor.\n"
        "- **Chiêu Mở rộng (Move Tutor / Egg Move — ngoài 60 TM)**:\n"
        "  - **Iron Tail** (Steel, Vật lý, Lực 100, CX 75%, PP 15): Đòn hệ Steel lực 100 đối phó khắc tinh hệ Fairy.",
    ),
    (
        "#470 Leafeon promote Dig to Core TM",
        "- **TM khuyến nghị (`TM01`–`TM60` chuẩn Module 07)**:\n"
        "  - **TM58 — Knock Off** (Dark, Vật lý, Lực 65, CX 100%, PP 20): Gỡ bỏ vật phẩm quan trọng và đánh phủ hệ Psychic/Ghost cực hiệu quả.\n"
        "  - **TM38 — X Scissor** (Bug, Vật lý, Lực 80, CX 100%, PP 15): Đòn phủ hệ Bug lực 80 xử lý các hệ Grass và Dark đối diện.\n"
        "  - **TM09 — Protect** (Normal, Trạng thái, Lực —, CX —, PP 10): Kết hợp Leech Seed và Wish (từ Eevee) để bào mòn mục tiêu siêu hiệu quả.\n"
        "- **Chiêu Mở rộng (Move Tutor / Egg Move — ngoài 60 TM)**:\n"
        "  - **Dig** (Ground, Vật lý, Lực 80, CX 100%, PP 10): Đòn phủ hệ Ground lực 80 giúp Leafeon đánh trả các đối thủ hệ Fire, Poison và Steel.",
        "- **TM khuyến nghị (`TM01`–`TM60` chuẩn Module 07)**:\n"
        "  - **TM46 — Knock Off** (Dark, Vật lý, Lực 65, CX 100%, PP 20): Gỡ bỏ vật phẩm quan trọng và đánh phủ hệ Psychic/Ghost cực hiệu quả.\n"
        "  - **TM81 — X Scissor** (Bug, Vật lý, Lực 80, CX 100%, PP 15): Đòn phủ hệ Bug lực 80 xử lý các hệ Grass và Dark đối diện.\n"
        "  - **TM17 — Protect** (Normal, Trạng thái, Lực —, CX —, PP 10): Kết hợp Leech Seed và Wish (từ Eevee) để bào mòn mục tiêu siêu hiệu quả.\n"
        "  - **TM28 — Dig** (Ground, Vật lý, Lực 80, CX 100%, PP 10): Đòn phủ hệ Ground lực 80 giúp Leafeon đánh trả các đối thủ hệ Fire, Poison và Steel.",
    ),
]

for label, old, new in MOVE_REORG:
    text = replace_exact_once(text, old, new, label)

# ==============================================================================
# PART C: Line-by-line systematic TM header normalization, Core TM code remapping,
#         and Extended 23 TM tagging in Chiêu Mở rộng
# ==============================================================================

lines = text.split("\n")
new_lines = []
section = None
tm_remapped = 0
tm_already_ok = 0
ext_tm_tagged = 0

for idx, line in enumerate(lines, 1):
    if line == "- **TM khuyến nghị (`TM01`–`TM60` chuẩn Module 07)**:":
        section = "tm"
        new_lines.append("- **TM Cốt lõi khuyến nghị (chuẩn 60 TM Cốt lõi Module 07 — Mục 2.1)**:")
        continue
    elif line == "- **Chiêu Mở rộng (Move Tutor / Egg Move — ngoài 60 TM)**:":
        section = "ext"
        new_lines.append("- **Chiêu Mở rộng (TM Mở rộng 07 Mục 2.3 / Move Tutor / Egg Move)**:")
        continue
    elif line == "- **Chiêu Mở rộng (TM Mở rộng 07 Mục 2.3 / Move Tutor / Egg Move)**:":
        section = "ext"
        new_lines.append(line)
        continue
    elif line == "- **Chiêu Mở rộng (Move Tutor Sự kiện — ngoài 60 TM)**:":
        section = "ext"
        new_lines.append("- **Chiêu Mở rộng (Move Tutor Sự kiện — ngoài 60 TM Cốt lõi)**:")
        continue
    elif line.startswith("- **Bảo vật") or line.startswith("- **Vật phẩm") or line.startswith("### ") or line.startswith("---"):
        section = None
        new_lines.append(line)
        continue

    if section == "tm" and line.startswith("  - **TM"):
        m = re.match(r"^(  - \*\*)(TM\w+)(\s*—\s*)([^*]+)(\*\*.*)$", line)
        assert m, f"Unparseable TM bullet at line {idx}: {line}"
        prefix, old_code, dash, mv_name, suffix = m.groups()
        n = norm(mv_name)
        assert n in core_tm, f"Move '{mv_name}' at line {idx} is NOT in 07 Core TM 2.1!"
        new_code, canonical_name = core_tm[n]
        if old_code != new_code:
            tm_remapped += 1
        else:
            tm_already_ok += 1
        new_lines.append(f"{prefix}{new_code}{dash}{canonical_name}{suffix}")
    elif section == "ext" and line.startswith("  - **"):
        m = re.match(r"^(  - \*\*)(?:TM\w+\s*—\s*)?([^*]+)(\*\*)(.*)$", line)
        assert m, f"Unparseable Ext bullet at line {idx}: {line}"
        prefix, mv_name, bold_end, rest = m.groups()
        n = norm(mv_name)
        assert n not in core_tm, f"Core TM move '{mv_name}' at line {idx} was left in Chiêu Mở rộng!"
        if n in ext_tm:
            ext_code, canonical_name = ext_tm[n]
            ext_tm_tagged += 1
            # Tag with exact TM code and note (TM Mở rộng 07 Mục 2.3) if not already annotated
            if "TM Mở rộng 07 Mục 2.3" not in rest:
                # Insert tag nicely right before trailing period/exclamation or at end
                if rest.endswith(".") or rest.endswith("!"):
                    rest = f"{rest[:-1]} *(TM Mở rộng `07` Mục 2.3)*{rest[-1]}"
                else:
                    rest = f"{rest} *(TM Mở rộng `07` Mục 2.3)*"
            new_lines.append(f"{prefix}{ext_code} — {canonical_name}{bold_end}{rest}")
        else:
            new_lines.append(line)
    else:
        new_lines.append(line)

final_text = newline.join(new_lines)
if raw_06.endswith(newline) and not final_text.endswith(newline):
    final_text += newline

FILE_06.write_text(final_text, encoding="utf-8")
print(f"SUCCESS! Updated {FILE_06}")
print(f"  Core TM bullets remapped: {tm_remapped}, already matching: {tm_already_ok}, total Core TM bullets: {tm_remapped + tm_already_ok}")
print(f"  Extended 23 TM bullets tagged in Chiêu Mở rộng: {ext_tm_tagged}")
print(f"  Total lines: {len(new_lines)}")
