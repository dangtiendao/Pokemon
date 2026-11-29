# BẢN KẾ HOẠCH TỔNG THỂ (MASTER GAME DESIGN & TECHNICAL PLAN)

> **Dự án:** Pokémon Online & Offline Adventure — Kanto & Sevii + Full National Gen 1–9  
> **Vai trò biên soạn:** Lead Game Director | **Thư mục Kế hoạch:** `docs/plan/`  
> **Phiên bản tài liệu:** **SSOT v2.0 Synchronized (GDD gốc v1.2 `99,86/100` → Đã triển khai Monorepo + Online MMO + Offline PC/Mobile)**  
> **Chỉ mục điều hướng nhanh:** [README.md](README.md)

---

## 1. Tổng Quan Dự Án & Tầm Nhìn

### 1.1. Định Hướng Sản Phẩm
Xây dựng một tựa **Game Phiêu lưu Thu phục Pokémon đa nền tảng PC & Mobile (hỗ trợ cả Online MMORPG lẫn Offline Solo/AI)**, đồ họa **Modern HD-Pixel Art**, bám sát cốt truyện vùng **Kanto (*FireRed / LeafGreen*) & Quần Đảo Sevii** kết hợp dữ liệu đầy đủ **Gen I–IX (`1,025` loài, `326` Alternate Forms, `816` Chiêu thức, `313` Nội tại)**, hệ thống chiến đấu chuẩn **Gen IX** và các Gimmick (**Mega, Z-Move, Dynamax/G-Max, Terastallize**).

### 1.2. Sáu Trụ Cột Thiết Kế & Sản Xuất Cốt Lõi (Core Pillars)
1. **Kiến Trúc Data-Driven 100% (Zero Hardcoding):** Mọi chỉ số gốc Pokémon, hệ, ma trận khắc hệ `18×18`, chiêu thức, nội tại, chuỗi tiến hóa và bảng nhiệm vụ đều được biên dịch từ kho dữ liệu JSON chuẩn hóa tại `docs/plan/data/` vào `@pokemon/game-data` (`scripts/compile-game-data.ts`) — dùng chung cho cả Server Online và Client Offline/Online.
2. **Kiến Trúc Không Gian MMO 3 Lớp & Chế Độ Offline Song Song:**
   - *Online Mode:* *Dynamic Channel Sharding (`Ch.1`–`Ch.20`)*, *Shared Open World* (Cross-Play & Cross-Save PC ↔ Mobile), *Story Phased Layer & Co-op Raids 4P/12P*.
   - *Offline Mode (`VITE_OFFLINE=true`):* Chạy toàn bộ `BattleService`, `QuestService`, `EconomyService` ngay trên client qua `OfflineGameClient` (Solo + AI Bot cho PvP/Raid/Market/Guilds), lưu bền vững qua IndexedDB + bản sao `.pkmsave` mã hóa `AES-GCM` + `HMAC-SHA256` (tách biệt hoàn toàn với Server Online).
3. **Tường Lửa Công Bằng Tuyệt Đối (Zero Pay-to-Win PvP Firewall):** Toàn bộ 18 Bộ Trang phục Hệ & 6 Bộ Đặc biệt chỉ cộng chỉ số/tiện ích trong **PvE & Khám phá**, **TẮT 100% chỉ số** trong PvP Xếp Hạng (`WE-09`) & Chiến tranh Bang hội GvG (`WE-10`). Hệ thống *Competitive Rental Box* cho thuê miễn phí Bảo vật Chiến đấu (`RLC-*`).
4. **Xóa Bỏ "HM Slave" & Hiện Đại Hóa Trải Nghiệm:** Thay thế hoàn toàn HM bắt buộc bằng **8 Kỹ năng Địa hình Đồng hành (`BFS-01` → `BFS-08`)**, **100 TM tái sử dụng vô hạn (`TM01` → `TM100`)** + **50 Sách Truyền Chiêu**, và **Linking Cord** hỗ trợ tiến hóa linh hoạt.
5. **Đồ Họa Modern HD-Pixel Art Đa Nền Tảng (`Module 08`):** `16×16 px` tile, `480×270 px` virtual canvas (`Nearest-Neighbor`), **Paper-Doll 5 Lớp** cho 18 Bộ Trang phục + Transmog, **Anchor Points** cho 18 `COS-*` trên toàn bộ `1,025` loài & `326` forms, sprite HD local (`normal/`, `shiny/`, `back-*`, `forms/`) kèm spritesheet pixel dự phòng + **Shiny Palette-Swap LUT**.
6. **Thi Công Song Song PC – Mobile (`Module 08`):** 85–90% mã nguồn dùng chung (`@pokemon/game-data`, `@pokemon/shared`, `@pokemon/pixel-engine`, `@pokemon/ui-pixel-kit`), tách 10–15% lớp vỏ `apps/client-pc` (Web + Tauri v2 Desktop) và `apps/client-mobile` (Web/PWA + Capacitor 6 Android).

### 1.3. Vòng Lặp Cốt Lõi (Core Gameplay Loop)

```mermaid
flowchart LR
    A["1. Khám Phá Thế Giới Pixel (216 Zones - Ngày/Đêm - Thời Tiết)"] --> B["2. Thu Phục & Sưu Tầm (1,025 Loài & 326 Forms - 16 Poké Ball)"]
    B --> C["3. Huấn Luyện & Xây Đội (816 Chiêu - 100 TM - 50 Tutor - 313 Nội Tại)"]
    C --> D["4. Cốt Truyện & Nhiệm Vụ (172 Tuyến MQ/SQ/RQ/WE - 8 BFS)"]
    D --> E["5. Chế Tạo & Phối Đồ Paper-Doll PvE (18 Bộ Trang Phục Hệ Tier I-IV)"]
    E --> F["6. Endgame (20 Raid Bosses - PvP/GvG - 91 Mega / Z-Move / Max / Tera)"]
    F --> G["7. Hoàn Thiện National Pokédex 1,025/1,025 & Sưu Tầm Forms"]
    G --> A
```

---

## 2. Bản Đồ Tài Liệu Kế Hoạch Chi Tiết (8 Module + 5 File JSON Chuẩn)

### 2.1. Tám Tài Liệu Thiết Kế & Kỹ Thuật Chi Tiết (`docs/plan/`)

| STT | Tệp Tài Liệu | Số Dòng | Dung Lượng | Nội Dung Chính & Ghi Chú Đồng Bộ |
| :---: | :--- | :---: | :---: | :--- |
| **01** | [01_storyline_canon.md](01_storyline_canon.md) | `2.150` | `382,4 KB` | Bản đồ Kanto & Phân cấp 11 Tier Level, Sharding/Phasing 3 Lớp, Ngày/Đêm & Thời tiết, **11 Chương cốt truyện (`Chương 0`→`10`)** + Đề cương Johto & Hoenn *(GDD v1.2)*. |
| **02** | [02_quests_and_events.md](02_quests_and_events.md) | `2.997` | `533,6 KB` | SQL DDL + JSON Schema Quest Engine, Anti-Dupe, tuyến MQ/SQ/RQ/WE nền tảng *(code đã mở rộng lên `172` tuyến + `20` Raid Bosses)*. |
| **03** | [03_types_and_elemental_gear.md](03_types_and_elemental_gear.md) | `846` | `205,4 KB` | Chuẩn hóa 18 Hệ & Ma trận `18×18`, Battle & Catch Engine, 18 Bộ Trang phục Hệ + 6 Bộ Đặc biệt, 36 `RLC-*`, 19 Held Items, 18 `COS-*` & Luật PvP/GvG. |
| **04** | [04_pokedex_001_060.md](04_pokedex_001_060.md) | `2.967` | `346,8 KB` | Quy ước Pokédex & Hồ sơ chi tiết `#001 Bulbasaur` → `#060 Poliwag` *(GDD v1.2)*. |
| **05** | [05_pokedex_061_120.md](05_pokedex_061_120.md) | `3.610` | `452,4 KB` | Hồ sơ chi tiết `#061 Poliwhirl` → `#120 Staryu` *(GDD v1.2)*. |
| **06** | [06_pokedex_121_181.md](06_pokedex_121_181.md) | `3.425` | `438,3 KB` | Hồ sơ `#121 Starmie` → `#151 Mew` + 30 loài mở rộng *(code SSOT v2.0 đã mở rộng đủ `1,025` loài & `326` forms)*. |
| **07** | [07_moves_tms_and_abilities.md](07_moves_tms_and_abilities.md) | `1.296` | `328,7 KB` | Từ điển Chiêu thức, TM, Tutor Scrolls, `8 BFS` & Nội tại *(code đã mở rộng lên `816` chiêu / `313` nội tại / `100` TM / `50` Tutor)*. |
| **08** | [08_pixel_art_and_pc_mobile_parallel_plan.md](08_pixel_art_and_pc_mobile_parallel_plan.md) | `205` | ~`25 KB` | **Kiến trúc Song song PC – Mobile (Online & Offline)**, Ma trận UX/Input, Đặc tả HD-Pixel Art, Tauri v2, Capacitor 6 Android & CI. |
| **Tổng** | **8 Tài Liệu Kế Hoạch & Kỹ Thuật** | **`17.496`** | **`2.712,6 KB`** | **GDD gốc v1.2 (`99,86/100`) + Module 08 đồng bộ thực tế SSOT v2.0 & Offline** |

### 2.2. Năm Tệp Dữ Liệu JSON Chuẩn (`docs/plan/data/` — SSOT v2.0)

| STT | Tệp Dữ Liệu | Dung Lượng | Số Bản Ghi | Cấu Trúc & Phân Tách Đã Kiểm Chứng |
| :---: | :--- | :---: | :---: | :--- |
| **1** | [pokemon_roster.json](data/pokemon_roster.json) | `2.382,5 KB` | **1,025 loài** | `151` Kanto (`#001`–`#151`) + `874` Gen 2–9 (`#152`–`#1025`); đầy đủ `base_stats`, `types`, `abilities`, `level_up_moves`, `evolution_chain`, `capture_rate`, `habitat`. |
| **2** | [pokemon_forms.json](data/pokemon_forms.json) | `633,8 KB` | **326 forms** | Mega, G-Max, biến thể Alola/Galar/Hisui/Paldea & form đặc biệt kèm URL sprite. |
| **3** | [moves_database.json](data/moves_database.json) | `484,4 KB` | **816 chiêu** | `331` Vật lý (`physical`), `221` Đặc biệt (`special`), `264` Trạng thái (`status`); đầy đủ `type`, `power`, `accuracy`, `pp`, `priority`, `ailment`, `stat_changes`. |
| **4** | [abilities_database.json](data/abilities_database.json) | `53,4 KB` | **313 nội tại** | Toàn bộ 313 Nội tại (Thường & Ẩn) xuất hiện trên dàn 1,025 Pokémon Gen 1–9. |
| **5** | [types_18.json](data/types_18.json) | `16,1 KB` | **18 hệ** | Danh sách 18 Hệ (`types`) và Ma trận khắc hệ `18×18` (`matrix_18x18` = **324 cặp**). |
| **Tổng** | **5 Tệp JSON Chuẩn** | **`3.570,2 KB`** | **2.498 đối tượng** | **0 lỗi Zod Schema trên toàn bộ `@pokemon/game-data` (`npm test` PASS)** |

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
| **`01_storyline`** | [01_storyline_canon.md](01_storyline_canon.md) | `74 / 100` | `Round 2` | **`0`** | **`100 / 100`** | **PASSED (GDD v1.2)** |
| **`02_quests`** | [02_quests_and_events.md](02_quests_and_events.md) | `87 / 100` | `Round 2` | **`0`** | **`100 / 100`** | **PASSED (v2.0: 172 tuyến)** |
| **`03_types_gear`** | [03_types_and_elemental_gear.md](03_types_and_elemental_gear.md) | `76 / 100` | `Round 2` | **`0`** | **`100 / 100`** | **PASSED (GDD v1.2)** |
| **`04_pokedex_p1`** | [04_pokedex_001_060.md](04_pokedex_001_060.md) | `78 / 100` | `Round 2` | **`0`** | **`99 / 100`** | **PASSED (GDD v1.2)** |
| **`05_pokedex_p2`** | [05_pokedex_061_120.md](05_pokedex_061_120.md) | `68 / 100` | `Round 2` | **`0`** | **`100 / 100`** | **PASSED (GDD v1.2)** |
| **`06_pokedex_p3`** | [06_pokedex_121_181.md](06_pokedex_121_181.md) | `82 / 100` | `Round 2` | **`0`** | **`100 / 100`** | **PASSED (v2.0: 1,025 loài)** |
| **`07_moves_abilities`** | [07_moves_tms_and_abilities.md](07_moves_tms_and_abilities.md) | `78 / 100` | `Round 2` | **`0`** | **`100 / 100`** | **PASSED (v2.0: 816/313)** |
| **`08_pixel_pc_mobile`** | [08_pixel_art_and_pc_mobile_parallel_plan.md](08_pixel_art_and_pc_mobile_parallel_plan.md) | *Đồng bộ* | `SSOT v2.0` | **`0`** | **Synced** | **ONLINE + OFFLINE READY ✅** |
| **TỔNG HỢP** | **7 GDD Core + 1 Tech/Art Spec** | **TB `77,6 / 100`** | **`SSOT v2.0`** | **`0` lỗi Zod** | **TB `99,86 / 100`** | **ĐÃ TRIỂN KHAI MONOREPO + CI ✅** |

### 4.2. Trạng Thái 6 Quyết Định Khóa Chuẩn SSOT v1.1 (Lead Game Director Sign-Off)

> [!TIP]
> **GATE PRE-PHASE 1 ĐÃ THÔNG QUA (SIGNED OFF & LOCKED):** Toàn bộ 6 quy chuẩn `SSOT-1` → `SSOT-6` (60 TM + 35 Tutor Scrolls, 18 Bộ Trang phục 4 Slot & `Bonus_gear`, Chu kỳ Ngày/Đêm `NIGHT_20_06`, 8 `BFS` tách `Dig`, Tường lửa PvP Nhóm A `40 BP` / `Heavy Fog` không phạt `0.6×` / `Mega Ring` sau `MQ-24`, và sạch 13/13 Illegal Learnset) đã đồng bộ 100% trên cả 7 module GDD và tương thích tuyệt đối với **Module 08 (HD-Pixel Art & Thi công Song song PC – Mobile)**.

---

## 5. Kiến Trúc Thực Tế & Tiến Độ Triển Khai Hiện Tại

### 5.1. Kiến Trúc Kỹ Thuật 1 Lõi Chung — 2 Chế Độ Online/Offline — 2 Client PC/Mobile

Dự án hiện vận hành trên **npm workspaces TypeScript Monorepo** với **1 Shared Core (`packages/*`)**, hỗ trợ chạy đồng thời cả **Online Authoritative Server (`apps/server`)** lẫn **Offline In-Process Client (`OfflineGameClient`)**, phục vụ **2 Client Shells (`client-pc` và `client-mobile`)**:

```mermaid
flowchart TD
    subgraph ClientPC["Luồng A: Bản PC (apps/client-pc — Vite Web + Tauri v2 Desktop)"]
        PC_IN["PC Input (WASD/Arrows, Mouse Hover/Click, Hotkeys 1-4 & F1-F8, Gamepad)"]
        PC_UI["PC Pixel HUD + Tauri Documents .pkmsave Mirror"]
    end

    subgraph ClientMob["Luồng B: Bản Mobile (apps/client-mobile — PWA + Capacitor 6 Android)"]
        MOB_IN["Mobile Input (Virtual D-Pad, Tap-to-Move A*, Context BFS, Haptics)"]
        MOB_UI["Mobile Pixel HUD + Capacitor Documents .pkmsave + allowBackup"]
    end

    subgraph SharedCore["Lõi Dùng Chung (packages/)"]
        UIKIT["packages/ui-pixel-kit (Zustand Store, IGameClient, GameNetClient, OfflineGameClient, .pkmsave AES-GCM/HMAC)"]
        GFX["packages/pixel-engine (Canvas 2D Nearest-Neighbor, 16x16 Tilemap, Paper-Doll 5L, Anchor COS-*, HD Sprites + Fallback LUT)"]
        Shared["packages/shared (Battle/Catch Engine, BattleService, QuestService, EconomyService, Protocol)"]
        DataPkg["packages/game-data (SSOT v2.0: 1,025 Pokemon, 326 Forms, 816 Moves, 313 Abilities, 216 Zones)"]
    end

    subgraph Backend["Online MMO Server (apps/server — Fastify + ws + node:sqlite)"]
        World["WorldServer (Ch.1-Ch.20, Cross-Play PC & Mobile)"]
        Services["Shared Services + SqliteGameDatabase (cùng schema Postgres DDL)"]
    end

    PC_IN --> PC_UI --> UIKIT
    MOB_IN --> MOB_UI --> UIKIT
    UIKIT --> GFX
    UIKIT -->|"Online Mode"| World
    UIKIT -->|"Offline Mode (In-Process)"| Shared
    GFX <--> Shared
    DataPkg -.-> Shared
    World --> Services
```

### 5.2. Cấu Trúc Thư Mục Monorepo Thực Tế

```text
Pokemon/
├── .github/workflows/build-offline.yml # CI tự động build Android APK/AAB + PC Windows .exe/.msi
├── docs/plan/                          # 8 Module GDD/Tech Spec + README.md + MASTER_PLAN.md + data/*.json
├── scripts/
│   ├── compile-game-data.ts            # Biên dịch & kiểm chứng SSOT v2.0 vào packages/game-data/src/generated/
│   ├── generate-pixel-assets.py        # Sinh Texture Atlas dự phòng, tileset, paper-doll, UI icons, palettes_shiny.json
│   └── scrape-*.py / sync-*.py         # Tải & đồng bộ 1,025+ HD sprites, back-sprites Gen 1-5 & 318 form sprites + anchors
├── packages/
│   ├── game-data/                      # Dữ liệu SSOT v2.0 đã biên dịch & Zod schemas
│   ├── shared/                         # Pure TypeScript Engines + Shared Services (Battle/Quest/Economy) + IGameDatabase
│   ├── pixel-engine/                   # Canvas 2D HD-Pixel Renderer, PixelAssetManager, Paper-Doll 5L, Battle/Overworld Scenes
│   └── ui-pixel-kit/                   # Zustand Store, Net/Offline Gateway, .pkmsave Crypto, Modals & RPG HUD Kit
├── apps/
│   ├── client-pc/                      # Vite + React + Tauri v2 (src-tauri/ + icon Pokéball)
│   ├── client-mobile/                  # Vite + React + Capacitor 6 Android (android/ + icon Pokéball + allowBackup)
│   └── server/                         # Fastify + ws + node:sqlite Authoritative MMO Server (+ Postgres migration DDL)
├── tests/e2e-crossplay.test.ts         # Full-Stack Cross-Play E2E tests
└── package.json                        # npm workspaces scripts (dev, build, build:pc:offline, build:mobile:offline, test)
```

### 5.3. Báo Cáo Tiến Độ Thực Tế (Actual Project Progress)

- [x] **GDD & Tech Spec (SSOT v1.2 → SSOT v2.0):** Hoàn tất 8 tài liệu kế hoạch + mở rộng dữ liệu lên đầy đủ **1,025 Pokémon (Gen 1–9), 326 Forms, 816 Moves, 313 Abilities, 100 TMs, 50 Tutors, 91 Megas, 18 Z-Crystals, 172 Quests/Events, 20 Raid Bosses, 216 Zones, 214 NPCs**.
- [x] **Monorepo, Compilers & Asset Pipeline:** Hoàn thiện `npm workspaces`, `compile-game-data.ts`, `generate-pixel-assets.py` và đồng bộ đầy đủ sprite HD (`normal/`, `shiny/`, `back-*`, `forms/`) vào cả `client-pc` và `client-mobile`.
- [x] **Lõi Engine & Authoritative Server (`@pokemon/shared`, `apps/server`):** Hoàn thiện Battle Engine Gen IX (kèm Mega/Z-Move/Dynamax/Tera, PvP Zero-P2W Firewall + Rental Box), Catch Engine, Evolution, `BattleService`, `QuestService`, `EconomyService`, `WorldServer` (`ws`), và SQLite DB.
- [x] **Giao Diện & Đồ Họa PC + Mobile (`@pokemon/pixel-engine`, `@pokemon/ui-pixel-kit`, `apps/client-*`):** Hoàn thiện Canvas 2D renderer, Paper-Doll 5 lớp, Battle/Overworld PC & Mobile HUD, Pokédex, Party/Box, Quest Log, Wardrobe, Shop/Market/Guild/Daycare/Raid/PvP modals.
- [x] **Chế Độ Offline & Đóng Gói Đa Nền Tảng:** Hoàn thiện `OfflineGameClient` (Solo + AI Bot), IndexedDB + mã hóa `.pkmsave` (`AES-GCM` + `HMAC-SHA256`), Hybrid Save Mirror lưu ngoài bộ cài (`Documents/PokemonAdventure/save.pkmsave` cho Tauri v2 & Capacitor Android + `android:allowBackup="true"`), icon Pokéball nền trong suốt, và CI [build-offline.yml](../../.github/workflows/build-offline.yml).
- [x] **Kiểm Định Tự Động (`npm run typecheck` & `npm test`):** TypeScript pass 100% ở cả 7 workspaces; **6/6 test files (74/74 tests) PASS** gồm `game-data`, `shared`, `pixel-engine`, `ui-pixel-kit/offline`, `server` và `e2e-crossplay`.
- [ ] **Việc còn lại để phát hành Store (Release Polish):**
  - Chạy workflow GitHub Actions (hoặc cài Rust / Android SDK cục bộ) để xuất file binary `.exe`/`.msi` và `.apk`/`.aab` thực tế và test trên thiết bị thật.
  - Cấu hình 4 GitHub Secrets nếu ký Android Release Keystore; chạy build trên macOS + Xcode nếu cần thêm target iOS (`.ipa`).
  - Bổ sung back-sprite riêng cho Gen 6–9 (`#0650`–`#1025`) và 8/326 form còn thiếu ảnh (hiện đang fallback mượt sang sprite loài gốc / pixel fallback).
