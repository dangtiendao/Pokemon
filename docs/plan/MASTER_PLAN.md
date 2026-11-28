# BẢN KẾ HOẠCH TỔNG THỂ (MASTER GAME DESIGN & TECHNICAL PLAN)

> **Dự án:** Pokémon Online Adventure MMORPG — Kanto & Quần Đảo Sevii Mở Rộng (Lộ trình Johto & Hoenn)  
> **Vai trò biên soạn:** Lead Game Director | **Workspace:** `e:\Project\Pokemon`  
> **Phiên bản tài liệu:** Master Plan v1.2 — **SSOT Synchronized + HD-Pixel Art & Parallel PC/Mobile Execution Plan** (8 Module GDD/Tech Spec + 4 Tệp JSON Chuẩn + Kiểm định Final Pass **99,86/100**)  
> **Chỉ mục điều hướng nhanh:** [README.md](file:///e:/Project/Pokemon/docs/plan/README.md)

---

## 1. Tổng Quan Dự Án & Tầm Nhìn

### 1.1. Định Hướng Sản Phẩm
Xây dựng một tựa **Game Phiêu lưu Thu phục Pokémon Online (MMORPG) đồ họa Modern HD-Pixel Art, thi công song song đa nền tảng PC & Mobile (PC-Lead → Mobile Parallel Track)** trung thành sâu sắc với nguyên tác kinh điển vùng **Kanto (*FireRed / LeafGreen*)** kết hợp chiều sâu cảm xúc từ *Pokémon Anime / Origins / Generations*, đồng thời hiện đại hóa toàn diện bằng hệ thống chiến đấu chuẩn **Gen IX (18 Hệ, Physical/Special Split, 551 Chiêu thức, 127 Nội tại)** và hệ sinh thái **MMO Live-Ops** lâu dài.

### 1.2. Sáu Trụ Cột Thiết Kế & Sản Xuất Cốt Lõi (Core Pillars)
1. **Kiến Trúc Data-Driven 100% (Zero Hardcoding):** Mọi chỉ số gốc Pokémon, hệ, ma trận khắc hệ `18×18`, chiêu thức, nội tại, chuỗi tiến hóa và bảng nhiệm vụ đều được điều khiển từ kho dữ liệu JSON/SQL chuẩn hóa tại `docs/plan/data/` — dùng chung cho cả Server Authoritative Engine và Client PC/Mobile, sẵn sàng mở rộng liền mạch sang **Season 2 (Johto)** và **Season 3 (Hoenn)**.
2. **Kiến Trúc Không Gian MMO 3 Lớp (3-Layer Spatial Architecture):**
   - *Dynamic Channel Sharding (`Ch.1`–`Ch.20`, 150–200 người/khu vực)* giữ ổn định khung hình và tỷ lệ spawn.
   - *Shared Open World* (11 đô thị, 25 Routes, Pokémon đi theo Partner Following, giao dịch, PvP trực tiếp, sự kiện cộng đồng — **Cross-Play & Cross-Save 100% giữa PC và Mobile**).
   - *Story Phased Layer & Solo/Co-op Instances* bảo toàn 100% cảm xúc cốt truyện cá nhân (8 Gym, Rival Blue, Giovanni, Indigo Plateau, Huyền thoại) song hành cùng Co-op Party 4P & World Raid 4P/12P.
3. **Tường Lửa Công Bằng Tuyệt Đối (Zero Pay-to-Win PvP Firewall):** Toàn bộ 18 Bộ Trang phục Hệ & 6 Bộ Đặc biệt chỉ cộng chỉ số/tiện ích trong **PvE & Khám phá**, **TẮT 100% chỉ số** trong PvP Xếp Hạng (`WE-09`) & Chiến tranh Bang hội GvG (`WE-10`). Hệ thống *Competitive Rental Box* cho thuê miễn phí Bảo vật Chiến đấu (`RLC-*`) giúp chiến thắng PvP đến hoàn toàn từ tư duy chiến thuật.
4. **Xóa Bỏ "HM Slave" & Hiện Đại Hóa Trải Nghiệm:** Thay thế hoàn toàn HM bắt buộc bằng **8 Kỹ năng Địa hình Đồng hành (`BFS-01` → `BFS-08`)** kích hoạt 1 nút bấm (kèm Buddy Pod 2 ô hỗ trợ), **60 TM tái sử dụng vô hạn (`TM01` → `TM60`)** + **35 Sách Truyền Chiêu (*Move Tutor Scrolls*)**, và **Linking Cord** hỗ trợ tiến hóa linh hoạt cả Solo lẫn Trade.
5. **Đồ Họa Modern HD-Pixel Art Tối Ưu Đa Nền Tảng (`Module 08`):** Nét vẽ Pixel sắc nét 100% chuẩn Gen IV–V (`16×16 px` tile, `480×270 px` virtual canvas Integer Scaling, `Nearest-Neighbor`), kết hợp hệ **Paper-Doll 5 Lớp** cho 18 Bộ Trang phục + Transmog, **Anchor Points** cho 18 Trang sức Pokémon `COS-*`, và **Palette-Swap Shader** cho Shiny giúp giảm 50% dung lượng tải trên điện thoại.
6. **Thi Công Song Song Lệch Pha PC → Mobile (`Module 08`):** 85–90% mã nguồn dùng chung (`@pokemon/game-data`, `@pokemon/shared`, `@pokemon/pixel-engine`, `apps/server`), tách 10–15% lớp vỏ `apps/client-pc` (đi trước khóa cơ chế & UX bàn phím/chuột/gamepad) và `apps/client-mobile` (bám sát song song ngay trong từng Phase với Virtual D-Pad / Tap-to-Move, nút `BFS` ngữ cảnh, Battle UI 2×2, PWA + Capacitor Android/iOS).

### 1.3. Vòng Lặp Cốt Lõi (Core Gameplay Loop)

```mermaid
flowchart LR
    A["1. Khám Phá Thế Giới Pixel (Kanto & Sevii - Ngày/Đêm - Thời Tiết)"] --> B["2. Thu Phục & Sưu Tầm (181 Loài - 16 Poké Ball - Alpha/Shiny)"]
    B --> C["3. Huấn Luyện & Xây Đội (551 Chiêu - 60 TM - 35 Tutor - 127 Nội Tại)"]
    C --> D["4. Cốt Truyện & Nhiệm Vụ (32 MQ - 28 SQ - 10 RQ - 8 BFS)"]
    D --> E["5. Chế Tạo & Phối Đồ Paper-Doll PvE (18 Bộ Trang Phục Hệ Tier I-IV)"]
    E --> F["6. Endgame Cross-Play PC & Mobile (WE-01..12 - Raids - PvP/GvG - 15 Mega)"]
    F --> G["7. Hoàn Thiện Pokédex 181/181 & Mở Rộng Đa Vùng (Johto/Hoenn)"]
    G --> A
```

---

## 2. Bản Đồ Tài Liệu Kế Hoạch Chi Tiết (8 Module + 4 File JSON Chuẩn)

### 2.1. Tám Tài Liệu Thiết Kế & Kỹ Thuật Chi Tiết (`docs/plan/`)

| STT | Tệp Tài Liệu (Clickable Link) | Số Dòng | Dung Lượng | Nội Dung Chính & Thực Thể Đã Đặc Tả |
| :---: | :--- | :---: | :---: | :--- |
| **01** | [01_storyline_canon.md](file:///e:/Project/Pokemon/docs/plan/01_storyline_canon.md) | `2.150` | `382,4 KB` | Bản đồ Kanto & Phân cấp 11 Tier Level, Sharding/Phasing 3 Lớp, Ngày/Đêm & Thời tiết, Hồ sơ 10+ Nhân vật cốt lõi, **11 Chương cốt truyện (`Chương 0`→`10`)** với đủ 3 biến thể Starter của Rival Blue, và Đề cương **Season 2 Johto & Season 3 Hoenn**. |
| **02** | [02_quests_and_events.md](file:///e:/Project/Pokemon/docs/plan/02_quests_and_events.md) | `2.997` | `533,6 KB` | Kiến trúc SQL DDL + Enum + JSON Schema + Payload mẫu (`MQ-16`), quy tắc Phasing/Party Credit/Anti-Dupe, **32 Main Quests (`MQ-01`→`MQ-32`)**, **28 Side Quests (`SQ-01`→`SQ-28`)**, **10 Research Quests (`RQ-01`→`RQ-10`)** và **12 World Events (`WE-01`→`WE-12`)**. |
| **03** | [03_types_and_elemental_gear.md](file:///e:/Project/Pokemon/docs/plan/03_types_and_elemental_gear.md) | `846` | `205,4 KB` | Chuẩn hóa 18 Hệ & Ma trận `18×18` (324 cặp), **Battle Engine Pipeline** + Unit Test mẫu, **Catch Engine** (16 Poké Balls), **18 Bộ Trang phục Hệ** (4 Slot, Tier I–IV) + **6 Bộ Đặc biệt (`Transmog`)**, **36 Bảo vật `RLC-*`**, 19 Nhóm Vật phẩm Chiến thuật (`Nhóm B`), **18 Trang sức `COS-*`** và Luật PvP/GvG. |
| **04** | [04_pokedex_001_060.md](file:///e:/Project/Pokemon/docs/plan/04_pokedex_001_060.md) | `2.967` | `346,8 KB` | Quy ước chuẩn Pokédex, Bảng tổng hợp & Hồ sơ chi tiết **60 Pokémon Phần 1 (`#001 Bulbasaur` → `#060 Poliwag`)** gồm Base Stats, Khắc hệ, Abilities, Learnset lên cấp, TM/Build đề xuất, Sinh cảnh & Liên kết Nhiệm vụ. |
| **05** | [05_pokedex_061_120.md](file:///e:/Project/Pokemon/docs/plan/05_pokedex_061_120.md) | `3.610` | `452,4 KB` | Hồ sơ chi tiết **60 Pokémon Phần 2 (`#061 Poliwhirl` → `#120 Staryu`)**, thống kê phân đoạn, chuỗi tiến hóa giao dịch/đá/hạnh phúc, ánh xạ Boss Raid và Bảo vật chiến đấu. |
| **06** | [06_pokedex_121_181.md](file:///e:/Project/Pokemon/docs/plan/06_pokedex_121_181.md) | `3.425` | `438,3 KB` | Hồ sơ **61 Pokémon Phần 3** (`#121 Starmie` → `#151 Mew` [31 loài Kanto cuối + 5 Huyền thoại] và **30 loài Mở rộng Liên thế hệ** `#169` → `#979`), Phụ lục **17 Biến thể Vùng miền** (`9` Alola, `6` Galar, `2` Hisui) và **15 Tiến hóa Mega**. |
| **07** | [07_moves_tms_and_abilities.md](file:///e:/Project/Pokemon/docs/plan/07_moves_tms_and_abilities.md) | `1.296` | `328,7 KB` | Từ điển **551 Chiêu thức** theo đủ 18 Hệ, **60 TM Chuẩn (`TM01`→`TM60`)** chia 5 nhóm nguồn + **35 Sách Truyền Chiêu**, **8 Kỹ năng Địa hình (`BFS-01`→`BFS-08`)**, Từ điển **127 Nội tại**, 6 Đội hình Mẫu & 10 Combo 2v2/Co-op Raid. |
| **08** | [08_pixel_art_and_pc_mobile_parallel_plan.md](file:///e:/Project/Pokemon/docs/plan/08_pixel_art_and_pc_mobile_parallel_plan.md) | `202` | `23,2 KB` | **Kế hoạch Thi công Song song PC – Mobile** (Staggered Parallel: PC đi trước khóa Contract → Mobile bám sát song song), Ma trận UX/Input PC vs Mobile, **Đặc tả Đồ họa HD-Pixel Art** (`16×16` tile, `480×270` canvas, Paper-Doll 5 Lớp, Anchor Points `COS-*`, Shiny Palette-Swap Shader, Pipeline Aseprite/Tiled & Đóng gói Cuốn chiếu 3 Đợt). |
| **Tổng** | **8 Tài Liệu Kế Hoạch & Kỹ Thuật** | **`17.493`** | **`2.710,8 KB`** | **Hoàn chỉnh 100% GDD SSOT v1.1 (`99,86/100`) + Đặc tả Pixel Art & PC/Mobile Song Song (v1.2)** |

### 2.2. Bốn Tệp Dữ Liệu JSON Chuẩn (`docs/plan/data/` — Single Source of Truth)

| STT | Tệp Dữ Liệu (Clickable Link) | Dung Lượng | Số Bản Ghi | Cấu Trúc & Phân Tách Đã Kiểm Chứng |
| :---: | :--- | :---: | :---: | :--- |
| **1** | [pokemon_roster.json](file:///e:/Project/Pokemon/docs/plan/data/pokemon_roster.json) | `456,0 KB` | **181 loài** | `151` Kanto (`#001`–`#151`) + `30` Mở rộng (`21` Cross-Gen Evos + `9` Multi-Gen Fan-Favorites); đầy đủ `base_stats`, `types`, `abilities`, `level_up_moves`, `evolution_chain`, `capture_rate`, `habitat`. |
| **2** | [moves_database.json](file:///e:/Project/Pokemon/docs/plan/data/moves_database.json) | `215,9 KB` | **551 chiêu** | `228` Vật lý (`physical`), `131` Đặc biệt (`special`), `192` Trạng thái (`status`); đầy đủ `type`, `power`, `accuracy`, `pp`, `priority`, `ailment`, `stat_changes`. |
| **3** | [abilities_database.json](file:///e:/Project/Pokemon/docs/plan/data/abilities_database.json) | `20,8 KB` | **127 nội tại** | Toàn bộ 127 Nội tại (Thường & Ẩn) xuất hiện trên dàn 181 Pokémon chuẩn Gen IX. |
| **4** | [types_18.json](file:///e:/Project/Pokemon/docs/plan/data/types_18.json) | `16,1 KB` | **18 hệ** | Danh sách 18 Hệ (`types`) và Ma trận khắc hệ `18×18` (`matrix_18x18` = **324 cặp**). |
| **Tổng** | **4 Tệp JSON Chuẩn** | **`708,8 KB`** | **877 đối tượng** | **0 lỗi Programmatic & 0 vi phạm SSOT-1..6 trên toàn bộ tài liệu GDD** |

---

## 3. Tóm Tắt Kiến Trúc Nội Dung Đã Hoàn Thiện

### 3.1. Cốt Truyện 11 Chương Kanto + Sevii & Lộ Trình Mở Rộng Đa Vùng

```mermaid
flowchart LR
    C0["Ch.0: Pallet & Oak (Lv.1-5)"] --> C1["Ch.1: Viridian & Gym 1 Brock (Lv.7-14)"]
    C1 --> C2["Ch.2: Mt. Moon, Bill & Gym 2 Misty (Lv.14-22)"]
    C2 --> C3["Ch.3: S.S. Anne & Gym 3 Lt. Surge (Lv.21-25)"]
    C3 --> C4["Ch.4: Rock Tunnel, Hideout & Gym 4 Erika (Lv.24-31)"]
    C4 --> C5["Ch.5: Lavender Tower, Safari & Gym 5 Koga (Lv.30-43)"]
    C5 --> C6["Ch.6: Silph Co. 11F & Gym 6 Sabrina (Lv.35-43)"]
    C6 --> C7["Ch.7: Seafoam, Mansion & Gym 7 Blaine (Lv.42-48)"]
    C7 --> C8["Ch.8: Power Plant & Gym 8 Giovanni (Lv.47-51)"]
    C8 --> C9["Ch.9: Victory Road & Indigo League (Lv.50-65)"]
    C9 --> C10["Ch.10: 7 Đảo Sevii, Mega Ring, Mewtwo & Mew (Lv.60-80)"]
    C10 --> S2["Season 2: Johto (8+8 Badges & Red Mt. Silver)"]
    S2 --> S3["Season 3: Hoenn (Magma vs Aqua, Rayquaza & Battle Frontier)"]
```

- **11 Chương Season 1 (Kanto & Quần Đảo Sevii):**
  - **Chương 0 (`MQ-01`–`MQ-02`):** Chọn 1 trong 3 Starter Kanto tại Pallet Town, nhận Pokédex từ Giáo sư Oak, chạm trán Rival Blue lần 1 & 2 (tùy chọn Route 22).
  - **Chương 1–4 (`MQ-03`–`MQ-12`):** Chinh phục 4 Huy hiệu đầu (*Brock, Misty, Lt. Surge, Erika*), khám phá Viridian Forest, Mt. Moon (Hóa thạch & Phó Thủ lĩnh Proton), Du thuyền S.S. Anne (`BFS-01 Cut`), Rock Tunnel (`BFS-02 Flash`) và triệt phá Sào huyệt Game Corner Celadon (Petrel & Giovanni lần 1, thu hồi `Silph Scope`).
  - **Chương 5–8 (`MQ-13`–`MQ-20`):** Thanh tẩy Tháp Ma Lavender (Linh hồn Marowak, Ông Fuji, `Poké Flute`, `BFS-04 Fly`), vượt Cycling Road & Safari Zone (`BFS-05 Surf`, `BFS-06 Strength`, Gym 5 Koga), giải phóng Tập đoàn **Silph Co. 11 Tầng** (Archer 10F, Blue 7F, Giovanni 11F, nhận `Master Ball #1`), đánh bại Gym 6 Sabrina, khám phá Nhật ký Mewtwo tại Pokémon Mansion & Gym 7 Blaine (`BFS-08 Dive` sớm), và khép lại đế chế Team Rocket tại Gym 8 Viridian của Giovanni.
  - **Chương 9 (`MQ-21`–`MQ-24`):** Vượt Victory Road (`BFS-07 Waterfall`), đánh bại Tứ Đại Thiên Vương (*Lorelei, Bruno, Agatha, Lance*) và đăng quang trước Nhà Vô địch **Blue** (đầy đủ 3 biến thể đội hình theo Starter), ghi danh Hall of Fame, mở khóa **Expansion Pokédex 181 loài** và **Nghi lễ `Mega Ring`**.
  - **Chương 10 — Hậu truyện Sevii & Huyền thoại (`MQ-25`–`MQ-32`):** Chinh phục 7 hòn đảo Sevii (*Mt. Ember — Moltres, Berry Forest — Lostelle, Icefall Cave — Lorelei, Rocket Warehouse — trận cuối Archer & Đá Sapphire, Tanoby Ruins & Trainer Tower*), thu phục Bộ ba Chim Huyền thoại, xâm nhập **Hang Cerulean** đối đầu **Mewtwo Lv.70**, tham gia World Raid `WE-01`–`WE-04`, và dương buồm tới **Faraway Island** diện kiến Thủy Tổ **Mew**.
- **Lộ trình Mở rộng Đa vùng (Seasonal Regional Expansions):** Season 2 **Johto** (8+8 Huy hiệu, Team Rocket tái lập, Ho-Oh/Lugia & Đỉnh Mt. Silver đấu RED) và Season 3 **Hoenn** (Team Magma vs Aqua, Kyogre/Groudon/Rayquaza, Battle Frontier & Delta Episode).

### 3.2. Hệ Thống Nhiệm Vụ & Live-Ops Online (82 Tuyến Nội Dung)

| Nhóm Hệ Thống | Số Lượng | Dải Mã | Điểm Nhấn Kiến Trúc & Phần Thưởng Chủ Lực |
| :--- | :---: | :---: | :--- |
| **Nhiệm Vụ Chính (Main Quests)** | **32** | `MQ-01` → `MQ-32` | Phủ trọn 11 Chương; tích hợp 2 chế độ cân bằng (*Canon Story Mode* Solo & *MMO Challenge Mode* Co-op); mở khóa 8 Huy hiệu, 8 `BFS`, 3 Chim, Mewtwo & Mew. |
| **Nhiệm Vụ Phụ (Side Quests)** | **28** | `SQ-01` → `SQ-28` | Chuỗi 5 Giao dịch NPC (`SQ-16`), Daycare Nhân giống (`SQ-17`), Thức tỉnh Tiến hóa Liên thế hệ (`SQ-18`), Giải Bắt Bọ (`SQ-19`), các hầm ngục ẩn săn Alpha/Ngoại lai (`SQ-20`→`SQ-27`) và Đền Thờ Sóng Ba Động (`SQ-28`). |
| **Nghiên Cứu Pokédex (Research)** | **10** | `RQ-01` → `RQ-10` | Lộ trình 10 cấp từ `15` → `181/181` loài: mở `Amulet Coin` (`RQ-03`), `Pokédex Scanner` (`RQ-05`), `Alpha Radar` (`RQ-06`), `Old Sea Map` (`RQ-08`, 150 Kanto), **`Master Ball #2`** (`RQ-09`, 175 loài) và Trận giao hữu 6v6 vs **Giáo sư Oak** (`RQ-10`, Lv.76–80). |
| **Sự Kiện Online & Raids (Events)** | **12** | `WE-01` → `WE-12` | **4 Co-op Raid Boss** (`WE-01`→`WE-04`, 4P `HP ×12` / 12P `HP ×36`), **4 Thời tiết Động Toàn Server** (`WE-05`→`WE-08`), **PvP Giải cuối tuần (`WE-09`)**, **GvG Chiếm Hội Quán (`WE-10`)**, **Phòng thủ Rocket Siege (`WE-11`)** và **Battle Tower Roguelike Co-op (`WE-12`)**. |

### 3.3. Hệ Thống 18 Hệ, Battle/Catch Engine, 18 Bộ Trang Phục & 36 Bảo Vật
- **Ma trận `18×18` (324 cặp)**, Song hệ (`0x`→`4x`), Battle Pipeline Gen IX, 5 Trạng thái chính, 6 Trạng thái phụ, 5 Thời tiết, 4 Địa hình, 4 Bẫy sân và 16 loại Poké Ball (`03`).
- **18 Bộ Trang phục Hệ + 6 Bộ Đặc biệt (`Transmog`)**: 4 Slot (`HEAD`, `BODY`, `LEGS_BOOTS`, `ACCESSORY_CLOAK`), 4 bậc `Tier I–IV`, Set 2 món `Bonus_gear = 1.15x–1.20x`, Set 4 món miễn nhiễm môi trường + mở Bí cảnh + `+25%` HA + `+1` roll Alpha/Shiny; **0% trong PvP/GvG** (`03` Phần 4 & `08` Mục 3.3 Paper-Doll).
- **36 Bảo vật Chiến đấu `RLC-*`** (Nhóm A — bật trong PvP Rank & GvG, giá `40 BP` + *Rental Box* miễn phí) + **19 Nhóm Held Items** (Nhóm B — PvE/Raid/Battle Tower/OU 6v6) + **18 Trang sức Ngoại hình `COS-*`** (hiển thị qua Anchor Points JSON, `0%` chỉ số).

### 3.4. Bộ 181 Pokémon, Biến Thể Đặc Biệt & Kho Chiêu Thức / TM / BFS / Nội Tại
- **181 Loài Season 1:** `151` Kanto (`#001`–`#151`) + `21` Tiến hóa Liên thế hệ + `9` Biểu tượng Đa thế hệ (`pokemon_roster.json`, Modules `04`–`06`), kèm phụ lục **17 Biến thể Vùng miền** (Roadmap Season 2+) & **15 Tiến hóa Mega** (mở khóa sau Hall of Fame `MQ-24`).
- **Kho chiến đấu (`07`):** **551 Chiêu thức** (`228` Vật lý / `131` Đặc biệt / `192` Trạng thái), **60 TM tái sử dụng vô hạn (`TM01`→`TM60`)**, **35 Sách Truyền Chiêu**, **8 `BFS-01`→`BFS-08`**, **127 Nội tại**, 6 Đội hình mẫu & 10 Combo 2v2/Raid.

### 3.5. Tóm Tắt Chuẩn Đồ Họa Pixel Art (`Module 08`)
- **Độ phân giải & Lưới chuẩn:** Ô bản đồ `16×16 px`, khung ảo gốc `480×270 px` (tỷ lệ `16:9`, scale nguyên `2×/3×/4×` sắc nét 100% `Nearest-Neighbor`; Mobile `20:9` mở rộng vùng nhìn tile không kéo giãn).
- **Quy chuẩn Sprite:** Trainer Overworld `16×24 px` (Paper-Doll 5 lớp động), Pokémon Follower `32×32 px` / `48×48 px` (Alpha/Boss), Battle Sprite `64×64 px` / `96×96 px` / `128×128 px` (Raid Boss), Icon `16×16 px` & `24×24 px`, Font Pixel hỗ trợ đầy đủ dấu Tiếng Việt.
- **Kỹ thuật Tối ưu Nhân lực & Dung lượng Mobile:** Paper-Doll ghép động 18 Bộ Trang phục + Transmog; Anchor Points JSON ghép động 18 `COS-*` lên 181 loài; **Shiny Palette-Swap Shader** cắt giảm 50% dung lượng tải ảnh; sản xuất theo **3 Đợt cuốn chiếu** (Đợt 1 chỉ cần 28 loài + 6 bản đồ cho Phase 1).

---

## 4. Báo Cáo Kết Quả Quét Kiểm Định Liên Tục (Multi-Agent QA Audit Scorecard)

### 4.1. Bảng Điểm Kiểm Định Tổng Hợp (Tiến Hóa Từ Round 3 → SSOT v1.1 Final Pass)

| Module | Tệp Tài Liệu | Điểm Round 3 | Verify Round | Lỗi Programmatic (JSON) | Điểm Cuối | Trạng Thái |
| :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| **`01_storyline`** | [01_storyline_canon.md](file:///e:/Project/Pokemon/docs/plan/01_storyline_canon.md) | `74 / 100` | `Round 2` | **`0`** | **`100 / 100`** | **PASSED (COMPLETE)** |
| **`02_quests`** | [02_quests_and_events.md](file:///e:/Project/Pokemon/docs/plan/02_quests_and_events.md) | `87 / 100` | `Round 2` | **`0`** | **`100 / 100`** | **PASSED (COMPLETE)** |
| **`03_types_gear`** | [03_types_and_elemental_gear.md](file:///e:/Project/Pokemon/docs/plan/03_types_and_elemental_gear.md) | `76 / 100` | `Round 2` | **`0`** | **`100 / 100`** | **PASSED (COMPLETE)** |
| **`04_pokedex_p1`** | [04_pokedex_001_060.md](file:///e:/Project/Pokemon/docs/plan/04_pokedex_001_060.md) | `78 / 100` | `Round 2` | **`0`** | **`99 / 100`** | **PASSED (COMPLETE)** |
| **`05_pokedex_p2`** | [05_pokedex_061_120.md](file:///e:/Project/Pokemon/docs/plan/05_pokedex_061_120.md) | `68 / 100` | `Round 2` | **`0`** | **`100 / 100`** | **PASSED (COMPLETE)** |
| **`06_pokedex_p3`** | [06_pokedex_121_181.md](file:///e:/Project/Pokemon/docs/plan/06_pokedex_121_181.md) | `82 / 100` | `Round 2` | **`0`** | **`100 / 100`** | **PASSED (COMPLETE)** |
| **`07_moves_abilities`** | [07_moves_tms_and_abilities.md](file:///e:/Project/Pokemon/docs/plan/07_moves_tms_and_abilities.md) | `78 / 100` | `Round 2` | **`0`** | **`100 / 100`** | **PASSED (COMPLETE)** |
| **`08_pixel_pc_mobile`** | [08_pixel_art_and_pc_mobile_parallel_plan.md](file:///e:/Project/Pokemon/docs/plan/08_pixel_art_and_pc_mobile_parallel_plan.md) | *Bổ sung v1.2* | `SSOT v1.2` | **`0`** | **SSOT Aligned** | **LOCKED & INTEGRATED** |
| **TỔNG HỢP** | **7 GDD Core + 1 Tech/Art Spec** | **TB `77,6 / 100`** | **`Verify R2`** | **`0` lỗi JSON** | **TB `99,86 / 100`** | **ĐỦ CHUẨN BƯỚC THẲNG VÀO PHASE 1!** |

### 4.2. Trạng Thái 6 Quyết Định Khóa Chuẩn SSOT v1.1 (Lead Game Director Sign-Off)

> [!TIP]
> **GATE PRE-PHASE 1 ĐÃ THÔNG QUA (SIGNED OFF & LOCKED):** Toàn bộ 6 quy chuẩn `SSOT-1` → `SSOT-6` (60 TM + 35 Tutor Scrolls, 18 Bộ Trang phục 4 Slot & `Bonus_gear`, Chu kỳ Ngày/Đêm `NIGHT_20_06`, 8 `BFS` tách `Dig`, Tường lửa PvP Nhóm A `40 BP` / `Heavy Fog` không phạt `0.6×` / `Mega Ring` sau `MQ-24`, và sạch 13/13 Illegal Learnset) đã đồng bộ 100% trên cả 7 module GDD và tương thích tuyệt đối với **Module 08 (HD-Pixel Art & Thi công Song song PC – Mobile)**.

---

## 5. Kế Hoạch Triển Khai Kỹ Thuật Song Song PC – Mobile & Pixel Art (4 Phase)

### 5.1. Kiến Trúc Kỹ Thuật 1 Lõi Chung — 2 Luồng Thi Công Song Song (PC-Lead → Mobile Parallel)

Dự án dùng kiến trúc **Full-Stack TypeScript Monorepo** với **1 Authoritative MMO Server + 1 Shared HD-Pixel Engine** và **2 Client Shells độc lập** (`client-pc` đi trước khóa cơ chế & UX Desktop, `client-mobile` bám sát song song tối ưu cảm ứng/PWA/Capacitor Android & iOS):

```mermaid
flowchart TD
    subgraph ClientPC["Luồng A: Bản PC — Lead Track (Web Desktop & Tauri Win/Mac)"]
        PC_IN["PC Input (WASD, Mouse Hover/Drag, Hotkeys 1-4 & F1-F8, Gamepad)"]
        PC_UI["PC Pixel HUD (16:9 / Ultrawide, Multi-Panel Box/Wardrobe)"]
    end

    subgraph ClientMob["Luồng B: Bản Mobile — Parallel Track (PWA & Capacitor Android/iOS)"]
        MOB_IN["Mobile Input (Floating D-Pad, Tap-to-Move, Context BFS, Haptics)"]
        MOB_UI["Mobile Pixel HUD (Safe-Area, Bottom Sheets, 2x2 Big Battle Pads)"]
    end

    subgraph SharedCore["Lõi Client Dùng Chung 85-90% (packages/)"]
        GFX["packages/pixel-engine (PixiJS v8 Nearest-Neighbor, 16x16 Tilemap, Paper-Doll 5L, Shiny Shader)"]
        ClientShared["packages/shared (Battle/Catch Engine, Grid Physics, Protocol, Zod)"]
        DataPkg["packages/game-data (Compiled JSON từ docs/plan/data/)"]
    end

    subgraph Backend["Authoritative MMO Server (Node.js + Fastify + Colyseus)"]
        World["Overworld Channel Shards (Ch.1-Ch.20, Cross-Play PC & Mobile)"]
        Battle["Battle & Catch Engine Server (1v1, 2v2, PvP Ranked, GvG, Tower)"]
        Raid["Simultaneous-Turn Co-op Raid Server (4P HP x12 / 12P HP x36)"]
        Quest["Quest, Economy & Anti-Dupe Service (PostgreSQL + Redis)"]
    end

    PC_IN --> PC_UI --> GFX
    MOB_IN --> MOB_UI --> GFX
    GFX <--> ClientShared
    DataPkg -.-> ClientShared
    DataPkg -.-> Backend
    PC_UI <--> World
    MOB_UI <--> World
    PC_UI <--> Battle
    MOB_UI <--> Battle
    PC_UI <--> Raid
    MOB_UI <--> Raid
    World <--> Quest
    Battle <--> Quest
```

### 5.2. Cấu Trúc Thư Mục Monorepo Đề Xuất Trong `e:\Project\Pokemon`

```text
e:\Project\Pokemon\
├── docs/
│   └── plan/                          # 8 Module GDD/Tech Spec + README.md + MASTER_PLAN.md + data/*.json (SSOT)
├── scripts/                           # Data compiler, pixel atlas builder & GDD verifiers
│   ├── compile-game-data.ts           # Sinh & kiểm chứng JSON/Zod từ docs/plan/data/
│   └── build-pixel-assets.ts          # Đóng gói Aseprite/PNG -> Texture Atlas (<=2048px) + Palette/Anchor Validator
├── packages/
│   ├── game-data/                     # Dữ liệu SSOT đã kiểm chứng (pokemon, moves, abilities, types, quests, tms, gear)
│   ├── shared/                        # Pure TypeScript Battle Engine, Catch Engine, Network Protocol, RNG Seed
│   ├── pixel-engine/                  # PixiJS v8 HD-Pixel Renderer (16x16 Tilemap, Paper-Doll 5L, Anchor COS-*, Shiny LUT, Weather)
│   └── ui-pixel-kit/                  # Design System Pixel Art (9-slice, Font Pixel VN, 18 màu hệ, Shared HUD Primitives)
├── apps/
│   ├── client-pc/                     # Luồng A (Lead): Vite + React + Tauri v2 Desktop (Keyboard/Mouse/Gamepad, 16:9 Integer Scale)
│   ├── client-mobile/                 # Luồng B (Parallel): Vite + React + PWA + Capacitor 6 Android/iOS (D-Pad, Tap-to-Move, Context BFS, Haptics)
│   └── server/                        # Fastify + Colyseus Authoritative MMO Server (Cross-Play & Cross-Save PostgreSQL + Redis)
│       ├── src/rooms/                 # ZoneRoom (Sharding), BattleRoom, RaidRoom (4P/12P), TowerRoom
│       ├── src/services/              # QuestService, EconomyService, TradeService, MatchmakerService, WorldClock
│       └── prisma/                    # PostgreSQL Schema (khớp 100% SQL DDL tại 02 Mục 1.1)
├── assets-src/                        # File nguồn Aseprite (.aseprite) & Tiled (.tmj) chia theo gói IP Pack (Hot-Swap)
├── package.json                       # pnpm workspaces & Turborepo scripts
└── turbo.json
```

### 5.3. Lộ Trình Thi Công Song Song PC → Mobile & Đồ Họa Pixel Art (4 Phase — 19–23 Tuần)

> **Quy tắc nhịp chạy (Staggered Parallel — Chi tiết tại [08_pixel_art_and_pc_mobile_parallel_plan.md](file:///e:/Project/Pokemon/docs/plan/08_pixel_art_and_pc_mobile_parallel_plan.md)):** Trong mỗi Phase, **Luồng PC** luôn đi trước `3–5 ngày` (hoặc xong trước 1 Milestone nếu làm solo) để chốt gameplay & UI Contract, rồi **Luồng Mobile** bám sát thi công ngay trên cùng `packages/pixel-engine` + `packages/shared` + `apps/server` mà không nhân đôi code.

| Giai Đoạn | Trạng Thái / Thời Gian | Luồng Shared Core + Đồ Họa Pixel Art | Luồng A (PC Lead) & Luồng B (Mobile Parallel) | Tiêu Chí Nghiệm Thu (Definition of Done) |
| :--- | :---: | :--- | :--- | :--- |
| **Pre-Phase 1: GDD v1.2 Sync** | **ĐÃ HOÀN TẤT ✅** *(Signed Off)* | Khóa xong 7 Module GDD (`99,86/100`) + bổ sung **Module 08** (Đặc tả HD-Pixel Art & Chiến lược thi công song song PC/Mobile). | Khóa kiến trúc 1 Lõi Chung + 2 Client Shells (`client-pc` / `client-mobile`) & quy chuẩn Paper-Doll / Anchor Points. | `0` lỗi JSON, `0` vi phạm SSOT, sẵn sàng khởi tạo Monorepo. |
| **Phase 1: Monorepo, Pixel Engine & Vertical Slice** | **SẴN SÀNG TRIỂN KHAI ▶** *(Tuần 1–5)* | - Khởi tạo Monorepo + `compile-game-data.ts` + `build-pixel-assets.ts`.<br>- Xây **Pure Battle & Catch Engine** (`18×18`, 551 chiêu, 127 nội tại, 36 `RLC-*`).<br>- Xây **`packages/pixel-engine`** (`16×16` Tiled, Nearest-Neighbor `480×270`, Paper-Doll 5 lớp, Shiny Shader).<br>- **Pixel Art Đợt 1:** 6 bản đồ Pallet→Pewter, 28 loài đầu game, 2 Bộ Trang phục, 15 VFX chiêu mẫu & Font Pixel Tiếng Việt. | - **PC Lead (Tuần 2–4):** Chơi trọn `MQ-01`→`MQ-04` (Pallet → Gym 1 Brock), điều khiển `WASD`/Chuột/Hotkeys, Tooltip khắc hệ, Tauri Dev Build.<br>- **Mobile Parallel (Tuần 3–5):** Floating D-Pad + Tap-to-Move, Battle UI 2×2 cảm ứng, Safe-Area, đóng gói PWA + Android APK thử nghiệm v0.1. | - 100% Zod validation & Battle/Catch Unit Tests pass.<br>- Cross-Play & Cross-Save mượt: chạy từ PC sang Mobile giữ đúng tọa độ, Party & trạng thái nhiệm vụ.<br>- 30+ client (PC + Mobile) cùng 1 Kênh ở 60 FPS không blur/desync. |
| **Phase 2: Full Kanto, 151 Pixel Sprites & MMO Core** | **Kế tiếp** *(Tuần 6–12)* | - Hoàn thiện **Pixel Art Đợt 2:** `151/151` Sprite Kanto, đủ **18 Bộ Trang phục Paper-Doll**, Tileset toàn lục địa Kanto (11 đô thị, 25 Routes), Weather/Day-Night LUT & 8 hoạt ảnh `BFS`.<br>- Hệ thống `MQ-05`→`MQ-24`, `SQ-01`→`SQ-18`, `RQ-01`→`RQ-08`, PC Box, Daycare, Trade/Market & Party 4P. | - **PC Lead (Tuần 6–11):** Full 8 Gym → Hall of Fame, Drag-and-Drop PC Box, Wardrobe 4 Slot + Transmog, Market UI Desktop.<br>- **Mobile Parallel (Tuần 7–12):** Nút `BFS` ngữ cảnh 1 chạm, Bottom-Sheet Swipe cho Box/Wardrobe/Market, Chunk Asset Streaming (`RAM < 350 MB`). | - Thông suốt `MQ-01`→`MQ-24` trên cả PC lẫn Mobile.<br>- 1 PC + 1 Mobile giao dịch Trade tiến hóa & đi cùng Kênh không lỗi Phasing/Anti-Dupe. |
| **Phase 3: Sevii Endgame, Raids 4P/12P & PvP/GvG** | **Kế tiếp** *(Tuần 13–18)* | - Hoàn thiện **Pixel Art Đợt 3:** `30` loài Mở rộng, `15` Mega Evolutions, `4` Boss Raid `128×128 px`, `6` Bộ Đặc biệt, `18` `COS-*` Anchor Points & Tileset 7 Đảo Sevii.<br>- Xây **Co-op Raid Engine** (`WE-01`→`WE-04`), 4 Thời tiết Động (`WE-05`→`WE-08`), PvP Ranked + Rental Box (`WE-09`), GvG (`WE-10`), Battle Tower (`WE-12`). | - **PC Lead (Tuần 13–17):** 7 Đảo Sevii (`MQ-25`→`MQ-32`), Raid HUD 4P/12P, PvP/GvG UI, Mega VFX.<br>- **Mobile Parallel (Tuần 14–18):** Quick Emotes/Callouts trong Raid, Haptics phản hồi phá khiên/Mega/Shiny, Capacitor Push Notification báo lịch Raid. | - Đủ **181/181 Pokédex**.<br>- Tổ đội 2 PC + 2 Mobile đánh Raid Mewtwo `< 150 ms` không kẹt lượt; PvP Firewall chặn 100% chỉ số trang phục PvE. |
| **Phase 4: Hardening, Store Packaging & Beta Launch** | **Kế tiếp** *(Tuần 19–23)* | - Tối ưu CDN Texture Atlas, Load Test `3.000+` CCU (`Ch.1`–`Ch.20`), Anti-Cheat, Telemetry & Live-Ops Dashboard.<br>- Khóa Data Pack & Pixel Art Spec cho **Season 2 Johto**. | - **PC Release (Tuần 19–22):** Web Desktop + Tauri Windows/macOS Installer + Auto-Updater + Full Gamepad.<br>- **Mobile Release (Tuần 20–23):** Capacitor Android (`.aab`) & iOS (`.ipa`), chế độ 30/60 FPS Battery Saver, kiểm thử thiết bị tầm trung & màn hình tai thỏ. | - Uptime `≥ 99,9%`, Crash-free `≥ 99,5%`, gói tải Mobile lần đầu `< 50 MB`, sẵn sàng Open Beta đồng thời PC & Mobile. |

### 5.4. Bước Tiếp Theo Ngay Hôm Nay (Khởi Động Thẳng Phase 1)

- [x] **Pre-Phase 1 — Hoàn Tất GDD SSOT v1.1 + Đặc Tả Pixel Art & Song Song PC/Mobile v1.2 (ĐÃ HOÀN TẤT ✅):** 8 tài liệu kế hoạch (`17.493` dòng / `2.710,8 KB`) + 4 JSON gốc (`708,8 KB`), kiểm định `99,86/100`, `0` lỗi dữ liệu.
- [ ] **1. Khởi Tạo Monorepo & Data/Asset Compilers (Tuần 1 — Ngày 1–3):** Thiết lập `pnpm` + `Turborepo` với `packages/game-data`, `packages/shared`, `packages/pixel-engine`, `apps/client-pc`, `apps/client-mobile`, `apps/server`; viết `compile-game-data.ts` và `build-pixel-assets.ts`.
- [ ] **2. Xây Pure Battle/Catch Engine & Pixel Renderer Lõi (Tuần 1–2):** Hoàn thiện Battle Engine Gen IX + 100% Unit Tests (Vitest) và PixiJS v8 Pixel Engine (`16×16` Tilemap, Nearest-Neighbor `480×270`, Paper-Doll 5 lớp, Shiny Palette-Swap Shader).
- [ ] **3. Dựng Vertical Slice Pallet → Pewter Gym — PC Trước, Mobile Song Song (Tuần 2–5):**
  - **Luồng A (PC Lead — Tuần 2–4):** Chơi hoàn chỉnh `MQ-01`→`MQ-04` trên Web Desktop / Tauri với gói Pixel Art Đợt 1 (6 bản đồ, 28 loài, 2 Bộ Trang phục).
  - **Luồng B (Mobile Parallel — Tuần 3–5):** Bám sát hoàn thiện Virtual D-Pad, Tap-to-Move, Battle UI 2×2 cảm ứng, Safe-Area và đóng gói PWA + Android APK v0.1 để nghiệm thu Cross-Play PC ↔ Mobile.
- [ ] **4. Playtest Cross-Play Cuối Phase 1 (Cuối Tuần 5):** Kiểm thử thực tế đồng thời trên PC và Điện thoại (độ nét pixel, FPS, pin, độ trễ Multiplayer) trước khi mở rộng toàn lục địa Kanto ở Phase 2.
