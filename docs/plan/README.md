# Chỉ Mục Master Game Design & Technical Plan — Pokémon Adventure (Online & Offline)

> **Thư mục Kế hoạch:** `docs/plan/`  
> **Trạng thái Hiện tại:** Đã hoàn thiện nền tảng **SSOT v2.0** (`1,025` Pokémon Gen 1–9, `326` Forms, `816` Moves, `313` Abilities, `216` Zones), **Full-Stack Monorepo (`npm workspaces`)**, **Chế độ Offline + Hybrid Save `.pkmsave`** và đóng gói **Tauri v2 (PC) / Capacitor 6 (Android)** + **GitHub Actions CI**. *(Các tài liệu GDD gốc `01`–`07` vẫn lưu trữ bản thiết kế Kanto–Sevii v1.2 `99,86/100`).*

---

## Tài Liệu Đọc Đầu Tiên (Executive Entry Point)

- **[MASTER_PLAN.md](MASTER_PLAN.md)** — **Bản Kế Hoạch Tổng Thể & Trạng Thái Tiến Độ Dự Án**: Tầm nhìn, 6 Trụ cột Thiết kế, Tổng hợp 8 Module, Kiến trúc Monorepo thực tế (Online + Offline), và Bảng theo dõi Tiến độ Hoàn thành.

---

## Thống Kê Quy Mô Dự Án Thực Tế (SSOT v2.0 — Đã Kiểm Chứng Trong Code)

| Hạng Mục | Số Lượng Thực Tế (`packages/game-data`) | Nguồn Dữ Liệu Chuẩn |
| :--- | :---: | :--- |
| **Tài liệu Kế hoạch & Kỹ thuật** | **8 module** (`17.493` dòng • `2.710,8 KB`) | `docs/plan/01_*.md` → `08_*.md` |
| **Kho dữ liệu JSON gốc (SSOT v2.0)** | **5 tệp JSON** (`3.570,2 KB`) | `docs/plan/data/*.json` |
| **Tổng số loài Pokémon (Gen 1–9)** | **1,025 loài** (`151` Kanto + `874` Gen 2–9) | [pokemon_roster.json](data/pokemon_roster.json) |
| **Biến thể & Gimmicks Chiến đấu** | **326 Alternate Forms** • **91 Mega Evolutions** • **18 Z-Crystals** • Dynamax/Tera | [pokemon_forms.json](data/pokemon_forms.json) & `outfits_relics.json` |
| **Kho Chiêu thức (Moves)** | **816 chiêu** (`331` Vật lý • `221` Đặc biệt • `264` Trạng thái) | [moves_database.json](data/moves_database.json) |
| **Kho Nội tại (Abilities)** | **313 nội tại** (Thường & Ẩn `[HA]`) | [abilities_database.json](data/abilities_database.json) |
| **Hệ & Ma trận Khắc hệ** | **18 Hệ** (`18×18 = 324` cặp Công × Thủ) | [types_18.json](data/types_18.json) |
| **Đĩa Kỹ thuật & Truyền chiêu** | **100 TM** (`TM01`→`TM100`, tái sử dụng vô hạn) + **50 Sách Truyền Chiêu** | `packages/game-data/src/generated/tms_tutors_bfs.json` |
| **Kỹ năng Địa hình Đồng hành** | **8 `BFS`** (`BFS-01`→`BFS-08`, xóa bỏ HM Slave) | [02_quests_and_events.md](02_quests_and_events.md) & `tms_tutors_bfs.json` |
| **Tuyến Nhiệm vụ & Sự kiện** | **172 tuyến** (`83` MAIN • `41` SIDE • `20` RESEARCH • `28` WORLD_EVENT) + **20 Raid Bosses** | `packages/game-data/src/generated/quests.json` |
| **Bản đồ & NPC Thế giới** | **216 Zones** (trải rộng các vùng Gen 1–9) • **214 NPC/Trainers** | `packages/game-data/src/generated/world_maps.json` |
| **Trang phục, Bảo vật & Shop** | **18 Bộ Trang phục Hệ** + **6 Bộ Đặc biệt** • **36 `RLC-*`** • **19 Held** • **18 `COS-*`** • **233 món Shop** | `packages/game-data/src/generated/outfits_relics.json` |
| **Đồ họa Pixel & Đóng gói PC–Mobile** | **Canvas 2D Nearest-Neighbor** + **Sprite HD Local (~103 MB)** • **Tauri v2 (PC) & Capacitor 6 (Android)** | [08_pixel_art_and_pc_mobile_parallel_plan.md](08_pixel_art_and_pc_mobile_parallel_plan.md) |

---

## Bản Đồ 8 Module Tài Liệu (`docs/plan/`)

| Mã | Tài Liệu | Dòng | Dung Lượng | Phạm Vi Nội Dung | Ghi Chú Phiên Bản |
| :---: | :--- | :---: | :---: | :--- | :---: |
| **01** | [01_storyline_canon.md](01_storyline_canon.md) | `2.150` | `382,4 KB` | Cốt truyện 11 Chương Kanto + Sevii (`Chương 0`→`10`), kiến trúc 3 Lớp, Nhân vật, Đề cương Johto/Hoenn | GDD Gốc v1.2 (`100/100`) |
| **02** | [02_quests_and_events.md](02_quests_and_events.md) | `2.997` | `533,6 KB` | Schema Quest Engine, tuyến MQ/SQ/RQ/WE nền tảng Kanto–Sevii (code đã mở rộng lên `172` tuyến) | GDD Gốc v1.2 (`100/100`) |
| **03** | [03_types_and_elemental_gear.md](03_types_and_elemental_gear.md) | `846` | `205,4 KB` | 18 Hệ & Ma trận `18×18`, Battle & Catch Engine Spec, 18 Bộ Trang phục + 6 Bộ Đặc biệt, 36 `RLC-*`, 18 `COS-*`, Luật PvP/GvG | GDD Gốc v1.2 (`100/100`) |
| **04** | [04_pokedex_001_060.md](04_pokedex_001_060.md) | `2.967` | `346,8 KB` | Quy ước thiết kế Pokédex & Hồ sơ chi tiết `#001 Bulbasaur` → `#060 Poliwag` | GDD Gốc v1.2 (`99/100`) |
| **05** | [05_pokedex_061_120.md](05_pokedex_061_120.md) | `3.610` | `452,4 KB` | Hồ sơ chi tiết `#061 Poliwhirl` → `#120 Staryu` | GDD Gốc v1.2 (`100/100`) |
| **06** | [06_pokedex_121_181.md](06_pokedex_121_181.md) | `3.425` | `438,3 KB` | Hồ sơ `#121 Starmie` → `#151 Mew` + 30 loài mở rộng (code đã mở rộng đủ `1,025` loài) | GDD Gốc v1.2 (`100/100`) |
| **07** | [07_moves_tms_and_abilities.md](07_moves_tms_and_abilities.md) | `1.296` | `328,7 KB` | Từ điển chiêu thức, TM, Sách Truyền Chiêu, `8 BFS`, Nội tại & Combo (code đã mở rộng lên `816` moves / `313` abilities) | GDD Gốc v1.2 (`100/100`) |
| **08** | [08_pixel_art_and_pc_mobile_parallel_plan.md](08_pixel_art_and_pc_mobile_parallel_plan.md) | `248` | ~`27 KB` | **Kiến trúc Song song PC – Mobile (Online & Offline)**, UX/Input, Đặc tả HD-Pixel Art & Đóng gói Tauri/Capacitor | **Đã cập nhật thực tế ✅** |

---

## Kho Dữ Liệu JSON Chuẩn (`docs/plan/data/` — SSOT v2.0)

| Tệp JSON | Dung Lượng | Số Bản Ghi | Vai Trò Trong Kiến Trúc Data-Driven |
| :--- | :---: | :---: | :--- |
| [pokemon_roster.json](data/pokemon_roster.json) | `2.382,5 KB` | `1,025` loài | Toàn bộ Gen 1–9: Base Stats, Types, Abilities, Capture Rate, Habitat, Level-up Learnsets, Evolution Chains |
| [pokemon_forms.json](data/pokemon_forms.json) | `633,8 KB` | `326` forms | Mega, G-Max, Alola/Galar/Hisui/Paldea & biến thể đặc biệt kèm URL sprite |
| [moves_database.json](data/moves_database.json) | `484,4 KB` | `816` chiêu | Type, Damage Class (`331` Physical / `221` Special / `264` Status), Power, Accuracy, PP, Priority, Ailments |
| [abilities_database.json](data/abilities_database.json) | `53,4 KB` | `313` nội tại | Danh mục chuẩn toàn bộ Nội tại kích hoạt trong Battle Engine & Overworld |
| [types_18.json](data/types_18.json) | `16,1 KB` | `18` hệ (`18×18`) | Danh sách 18 hệ & Ma trận hệ số khắc hệ `324` cặp (`0x`, `0.5x`, `1x`, `2x`) |

---

## Hướng Dẫn Tra Cứu Nhanh Theo Vai Trò

| Vai Trò Đội Ngũ | Tài Liệu Đọc Ưu Tiên | Trọng Tâm Thực Thi |
| :--- | :--- | :--- |
| **Game Director / Producer** | [MASTER_PLAN.md](MASTER_PLAN.md) • [08_pixel_art_and_pc_mobile_parallel_plan.md](08_pixel_art_and_pc_mobile_parallel_plan.md) | Theo dõi tiến độ thực tế, điều phối Online MMO vs Offline PC/Mobile |
| **Client Dev (PC & Mobile)** | [08_pixel_art_and_pc_mobile_parallel_plan.md](08_pixel_art_and_pc_mobile_parallel_plan.md) • [../../README.md](../../README.md) | `packages/pixel-engine`, `packages/ui-pixel-kit` (`OfflineGameClient` / `GameNetClient`), `apps/client-pc` (Tauri v2), `apps/client-mobile` (Capacitor 6) |
| **Battle & Catch Engine Dev** | [03_types_and_elemental_gear.md](03_types_and_elemental_gear.md) • `packages/shared/src/` | Battle Engine Gen IX, Catch Engine, Mega/Z-Move/Dynamax/Tera, `BattleService` |
| **Backend / Quest / MMO Dev** | [02_quests_and_events.md](02_quests_and_events.md) • `apps/server/src/` | Fastify + `ws` + `node:sqlite`, `QuestService`, `EconomyService`, `WorldServer` |
| **Pixel Artist / Asset Pipeline** | [08_pixel_art_and_pc_mobile_parallel_plan.md](08_pixel_art_and_pc_mobile_parallel_plan.md) • `scripts/` | Spritesheet fallback (`generate-pixel-assets.py`), HD sprites (`scrape-pokemondb.py`, `scrape-back-sprites.py`, `sync-form-sprites-and-anchors.py`) |
