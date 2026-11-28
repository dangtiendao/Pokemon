# Chỉ Mục Master Game Design & Technical Plan — Pokémon Online Adventure MMORPG

> **Workspace Root:** `e:\Project\Pokemon` | **Thư mục Kế hoạch:** `e:\Project\Pokemon\docs\plan`  
> **Trạng thái GDD & Tech Spec (v1.2):** Hoàn tất **8 Module Kế Hoạch Chi Tiết (`17.493` dòng / `2.710,8 KB`)** + **4 Tệp Dữ liệu JSON Chuẩn (`708,8 KB`)** — Kiểm định SSOT v1.1 đạt **99,86/100** (`0` lỗi JSON, `0` vi phạm SSOT), đã bổ sung **Module 08: Đồ họa Modern HD-Pixel Art & Chiến lược Thi công Song song PC – Mobile (PC-Lead → Mobile Parallel)**; sẵn sàng bước thẳng vào **Phase 1 (Monorepo, Pixel Engine & Vertical Slice)**.

---

## Tài Liệu Đọc Đầu Tiên (Executive Entry Point)

- **[MASTER_PLAN.md](file:///e:/Project/Pokemon/docs/plan/MASTER_PLAN.md)** — **Bản Kế Hoạch Tổng Thể (Master Plan v1.2)** do Lead Game Director tổng hợp: Tầm nhìn & 6 Trụ cột Thiết kế (gồm HD-Pixel Art & Thi công Song song PC – Mobile), Vòng lặp Cốt lõi, Tổng hợp 8 Module, **Multi-Agent QA Audit Scorecard (`99,86/100`)**, **6 Quyết định Khóa Chuẩn SSOT v1.1** và **Lộ trình Thi công Song Song 4 Phase**.

---

## Thống Kê Quy Mô Dự Án Đã Kiểm Chứng

| Hạng Mục | Số Lượng Thực Tế | Nguồn Dữ Liệu Chuẩn |
| :--- | :---: | :--- |
| **Tài liệu Kế hoạch & Kỹ thuật** | **8 module** (`17.493` dòng • `2.710,8 KB`) | `docs/plan/01_*.md` → `08_*.md` |
| **Kho dữ liệu JSON gốc (SSOT)** | **4 tệp JSON** (`708,8 KB`) | `docs/plan/data/*.json` |
| **Tổng số loài Pokémon (Season 1)** | **181 loài** (`151` Kanto + `21` Cross-Gen Evos + `9` Fan-Favorites) | [pokemon_roster.json](file:///e:/Project/Pokemon/docs/plan/data/pokemon_roster.json) |
| **Biến thể Đặc biệt (Endgame / Roadmap)** | **15 Mega Evolutions** + **17 Biến thể Vùng miền** (`9` Alola, `6` Galar, `2` Hisui) | [06_pokedex_121_181.md](file:///e:/Project/Pokemon/docs/plan/06_pokedex_121_181.md) |
| **Kho Chiêu thức (Moves)** | **551 chiêu** (`228` Vật lý • `131` Đặc biệt • `192` Trạng thái) | [moves_database.json](file:///e:/Project/Pokemon/docs/plan/data/moves_database.json) |
| **Kho Nội tại (Abilities)** | **127 nội tại** (Thường & Ẩn `[HA]`) | [abilities_database.json](file:///e:/Project/Pokemon/docs/plan/data/abilities_database.json) |
| **Hệ & Ma trận Khắc hệ** | **18 Hệ** (`18×18 = 324` cặp Công × Thủ) | [types_18.json](file:///e:/Project/Pokemon/docs/plan/data/types_18.json) |
| **Đĩa Kỹ thuật & Truyền chiêu** | **60 TM Chuẩn** (`TM01`→`TM60`, tái sử dụng vô hạn) + **35 Sách Truyền Chiêu** | [07_moves_tms_and_abilities.md](file:///e:/Project/Pokemon/docs/plan/07_moves_tms_and_abilities.md) |
| **Kỹ năng Địa hình Đồng hành** | **8 `BFS`** (`BFS-01`→`BFS-08`, xóa bỏ hoàn toàn HM Slave) | [02_quests_and_events.md](file:///e:/Project/Pokemon/docs/plan/02_quests_and_events.md) & [07_moves_tms_and_abilities.md](file:///e:/Project/Pokemon/docs/plan/07_moves_tms_and_abilities.md) |
| **Tuyến Nhiệm vụ & Live-Ops Online** | **82 tuyến** (`32` MQ • `28` SQ • `10` RQ • `12` WE/Raids/PvP/GvG) | [02_quests_and_events.md](file:///e:/Project/Pokemon/docs/plan/02_quests_and_events.md) |
| **Trang phục, Bảo vật & Thẩm mỹ** | **18 Bộ Trang phục Hệ** + **6 Bộ Đặc biệt** • **36 Bảo vật `RLC-*`** • **18 Trang sức `COS-*`** | [03_types_and_elemental_gear.md](file:///e:/Project/Pokemon/docs/plan/03_types_and_elemental_gear.md) |
| **Đồ họa Pixel & Song song PC–Mobile** | **HD-Pixel (`16×16` Tile, `480×270` Canvas, Paper-Doll 5L, Shiny Shader)** • **2 Luồng PC Lead + Mobile Parallel** | [08_pixel_art_and_pc_mobile_parallel_plan.md](file:///e:/Project/Pokemon/docs/plan/08_pixel_art_and_pc_mobile_parallel_plan.md) |

---

## Bản Đồ 8 Module Kế Hoạch Chi Tiết

| Mã | Tài Liệu (Click để mở) | Dòng | Dung Lượng | Phạm Vi Nội Dung Cốt Lõi | Trạng Thái Kiểm Định (v1.2) |
| :---: | :--- | :---: | :---: | :--- | :---: |
| **01** | [01_storyline_canon.md](file:///e:/Project/Pokemon/docs/plan/01_storyline_canon.md) | `2.150` | `382,4 KB` | Cốt truyện 11 Chương Kanto + Sevii (`Chương 0`→`10`), kiến trúc 3 Lớp MMO, Nhân vật, Lộ trình Season 2 Johto & Season 3 Hoenn | `0 lỗi JSON` • **100/100 ✅** |
| **02** | [02_quests_and_events.md](file:///e:/Project/Pokemon/docs/plan/02_quests_and_events.md) | `2.997` | `533,6 KB` | SQL/JSON Schema Quest Engine, `32` Main Quests, `28` Side Quests, `10` Research Quests (`RQ-01`→`RQ-10`), `12` World Events (`WE-01`→`WE-12`) | `0 lỗi JSON` • **100/100 ✅** |
| **03** | [03_types_and_elemental_gear.md](file:///e:/Project/Pokemon/docs/plan/03_types_and_elemental_gear.md) | `846` | `205,4 KB` | 18 Hệ & Ma trận `18×18`, Battle & Catch Engine Spec (16 Poké Balls), 18 Bộ Trang phục Hệ + 6 Bộ Đặc biệt, 36 `RLC-*`, 19 Nhóm Held Items, 18 `COS-*`, Luật PvP/GvG | `0 lỗi JSON` • **100/100 ✅** |
| **04** | [04_pokedex_001_060.md](file:///e:/Project/Pokemon/docs/plan/04_pokedex_001_060.md) | `2.967` | `346,8 KB` | Quy ước thiết kế Pokédex & Hồ sơ chi tiết **60 loài Phần 1** (`#001 Bulbasaur` → `#060 Poliwag`) + Bảng tra cứu tiến hóa/Mega/Biến thể | `0 lỗi JSON` • **99/100 ✅** |
| **05** | [05_pokedex_061_120.md](file:///e:/Project/Pokemon/docs/plan/05_pokedex_061_120.md) | `3.610` | `452,4 KB` | Hồ sơ chi tiết **60 loài Phần 2** (`#061 Poliwhirl` → `#120 Staryu`) + Bảng ánh xạ Sinh cảnh, Boss Raid & Vật phẩm tiến hóa | `0 lỗi JSON` • **100/100 ✅** |
| **06** | [06_pokedex_121_181.md](file:///e:/Project/Pokemon/docs/plan/06_pokedex_121_181.md) | `3.425` | `438,3 KB` | Hồ sơ **61 loài Phần 3** (`#121 Starmie` → `#151 Mew` + `30` loài Mở rộng `#169`→`#979`), Phụ lục **17 Biến thể Vùng miền** & **15 Tiến hóa Mega** | `0 lỗi JSON` • **100/100 ✅** |
| **07** | [07_moves_tms_and_abilities.md](file:///e:/Project/Pokemon/docs/plan/07_moves_tms_and_abilities.md) | `1.296` | `328,7 KB` | Từ điển **551 Chiêu thức**, **60 TM** (`TM01`→`TM60`), **35 Sách Truyền Chiêu**, **8 `BFS`**, **127 Nội tại**, 6 Đội hình Mẫu & 10 Combo 2v2/Raid | `0 lỗi JSON` • **100/100 ✅** |
| **08** | [08_pixel_art_and_pc_mobile_parallel_plan.md](file:///e:/Project/Pokemon/docs/plan/08_pixel_art_and_pc_mobile_parallel_plan.md) | `202` | `23,2 KB` | Chiến lược **Thi công Song song PC – Mobile** (PC Lead → Mobile Parallel), UX/Input PC vs Mobile, **Đặc tả Đồ họa HD-Pixel Art** (Paper-Doll 5L, Anchor `COS-*`, Shiny Shader, Aseprite/Tiled Pipeline) | **SSOT v1.2 Locked ✅** |
| — | **Tổng cộng 8 Module** | **`17.493`** | **`2.710,8 KB`** | **Hoàn chỉnh Narrative, Quests, Combat, Economy, Pokédex, Pixel Art & PC/Mobile Parallel** | **TB `99,86/100` ✅** |

---

## Kho Dữ Liệu JSON Chuẩn (Single Source of Truth — `docs/plan/data/`)

| Tệp JSON (Click để mở) | Dung Lượng | Số Bản Ghi | Vai Trò Trong Kiến Trúc Data-Driven |
| :--- | :---: | :---: | :--- |
| [pokemon_roster.json](file:///e:/Project/Pokemon/docs/plan/data/pokemon_roster.json) | `456,0 KB` | `181` loài | Base Stats, Types, Abilities (Normal/HA), Capture Rate, Habitat, Level-up Learnsets, Evolution Chains |
| [moves_database.json](file:///e:/Project/Pokemon/docs/plan/data/moves_database.json) | `215,9 KB` | `551` chiêu | Type, Damage Class (`228` Physical / `131` Special / `192` Status), Power, Accuracy, PP, Priority, Ailments |
| [abilities_database.json](file:///e:/Project/Pokemon/docs/plan/data/abilities_database.json) | `20,8 KB` | `127` nội tại | Danh mục chuẩn toàn bộ Nội tại kích hoạt trong Battle Engine & Overworld |
| [types_18.json](file:///e:/Project/Pokemon/docs/plan/data/types_18.json) | `16,1 KB` | `18` hệ (`18×18`) | Danh sách 18 hệ chuẩn hiện đại & Ma trận hệ số khắc hệ `324` cặp (`0x`, `0.5x`, `1x`, `2x`) |

---

## Hướng Dẫn Tra Cứu Nhanh Theo Vai Trò

| Vai Trò Đội Ngũ | Tài Liệu Đọc Ưu Tiên | Trọng Tâm Thực Thi |
| :--- | :--- | :--- |
| **Game Director / Producer** | [MASTER_PLAN.md](file:///e:/Project/Pokemon/docs/plan/MASTER_PLAN.md) • [08_pixel_art_and_pc_mobile_parallel_plan.md](file:///e:/Project/Pokemon/docs/plan/08_pixel_art_and_pc_mobile_parallel_plan.md) | Điều phối Lộ trình 4 Phase song song PC Lead → Mobile Parallel & lịch sản xuất Pixel Art 3 Đợt |
| **Client Dev (PC & Mobile)** | [08_pixel_art_and_pc_mobile_parallel_plan.md](file:///e:/Project/Pokemon/docs/plan/08_pixel_art_and_pc_mobile_parallel_plan.md) • [03_types_and_elemental_gear.md](file:///e:/Project/Pokemon/docs/plan/03_types_and_elemental_gear.md) | Xây `packages/pixel-engine`, `apps/client-pc` (Web/Tauri) & `apps/client-mobile` (PWA/Capacitor Android & iOS) |
| **Battle & Catch Engine Dev** | [03_types_and_elemental_gear.md](file:///e:/Project/Pokemon/docs/plan/03_types_and_elemental_gear.md) • [07_moves_tms_and_abilities.md](file:///e:/Project/Pokemon/docs/plan/07_moves_tms_and_abilities.md) • `data/*.json` | Hiện thực Pipeline sát thương Gen IX, Catch Rate 16 Poké Balls, 551 Moves, 127 Abilities, 36 `RLC-*` |
| **Backend / Quest / MMO Dev** | [02_quests_and_events.md](file:///e:/Project/Pokemon/docs/plan/02_quests_and_events.md) • [01_storyline_canon.md](file:///e:/Project/Pokemon/docs/plan/01_storyline_canon.md) | SQL/JSON Quest Engine, Phasing 3 Lớp, Channel Sharding `Ch.1`–`Ch.20`, Co-op Raid 4P/12P, Cross-Save & Anti-Dupe |
| **Pixel Artist / UI / Map Designer** | [08_pixel_art_and_pc_mobile_parallel_plan.md](file:///e:/Project/Pokemon/docs/plan/08_pixel_art_and_pc_mobile_parallel_plan.md) • [01](file:///e:/Project/Pokemon/docs/plan/01_storyline_canon.md) • [04](file:///e:/Project/Pokemon/docs/plan/04_pokedex_001_060.md)–[06](file:///e:/Project/Pokemon/docs/plan/06_pokedex_121_181.md) | Tileset `16×16`, Trainer Paper-Doll 5 Lớp (18 Outfits), 181 Sprites + `palettes_shiny.json` + `anchors.json`, Font Pixel VN |
