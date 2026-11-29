# Pokémon Online & Offline Adventure — PC & Mobile (HD-Pixel Art)

Dự án **Game Phiêu lưu Thu phục Pokémon (Online MMORPG + Offline Solo/AI)** đa nền tảng (**PC + Mobile**), đồ họa **Modern HD-Pixel Art**, bám sát cốt truyện vùng **Kanto & Quần Đảo Sevii** kết hợp dữ liệu đầy đủ **Gen I–IX** (`1,025` loài), hệ thống chiến đấu chuẩn **Gen IX** và kiến trúc **Data-Driven SSOT v2.0**.

---

## Tính Năng Đã Hoàn Thiện

- **Dữ Liệu Chuẩn SSOT v2.0 (`@pokemon/game-data`):** `1,025` Pokémon (`151` Kanto + `874` Gen 2–9) + `326` Alternate Forms, `816` Chiêu thức (`331` Vật lý / `221` Đặc biệt / `264` Trạng thái), `313` Nội tại, Ma trận Khắc hệ `18×18` (`324` cặp), `100` TM tái sử dụng vô hạn (`TM01`–`TM100`), `50` Sách Truyền Chiêu, `8` Kỹ năng Địa hình Đồng hành (`BFS-01`–`BFS-08`), `18` Bộ Trang phục Hệ (`4` Slot, `Tier I–IV`) + `6` Bộ Đặc biệt (`Transmog`), `36` Bảo vật Chiến đấu (`RLC-*`) + `19` Held Items + `18` Trang sức Pokémon (`COS-*`), `16` loại Poké Ball, `91` Tiến hóa Mega, `18` Z-Crystals, Dynamax/G-Max & Terastallize, `172` tuyến Nhiệm vụ/Sự kiện (`83` MAIN, `41` SIDE, `20` RESEARCH, `28` WORLD_EVENT) + `20` Raid Bosses, `216` Zones và `214` NPC/Trainers.
- **Engine Chiến Đấu & Thu Phục Thuần TypeScript (`@pokemon/shared`):** Công thức Gen IX đầy đủ (Song hệ `4×/2×/1×/0.5×/0.25×/0×`, STAB `1.5×`, Physical/Special Split, 5 Trạng thái chính + Trạng thái phụ, 5 Thời tiết [Heavy Fog không phạt `0.6×` Acc], 4 Địa hình, 4 Bẫy sân, Ability hooks, Mega / Z-Move / Dynamax / Terastallize, Raid Boss Shield Break, **Tường lửa PvP Zero-P2W Lv.50 + Competitive Rental Box**), đồng thời chứa các service dùng chung (`BattleService`, `QuestService`, `EconomyService`) cho cả Server Online và Client Offline.
- **Đồ Họa Modern HD-Pixel Art (`@pokemon/pixel-engine` & `scripts/`):** Canvas 2D `Nearest-Neighbor` (`480×270 px`, ô `16×16 px`), **Paper-Doll 5 Lớp** ghép động 18 Bộ Trang phục + Transmog, **Anchor Points** cho `18 COS-*` trên `1,025` loài & `326` forms, sprite HD local (`normal/`, `shiny/`, `back-normal/` & `back-shiny/` Gen 1–5, `forms/`), spritesheet pixel dự phòng + **Shiny Palette-Swap LUT**, Ánh sáng 4 khung giờ Ngày/Đêm, Hạt Thời tiết Pixel và Chiptune WebAudio SFX 16-bit.
- **Authoritative MMO Server (`apps/server`, Port `3001`):** Chạy ngay không cần Docker nhờ **Node 24 built-in `node:sqlite`** (kèm Production PostgreSQL DDL tại `apps/server/migrations/001_postgres_schema.sql` & `docker-compose.yml`), WebSocket Multi-Channel (`Ch.1`–`Ch.20`), Cross-Play PC ↔ Mobile thời gian thực, Cross-Save, Anti-Dupe Quest Claims, Chợ Đấu Giá GTS, Bang Hội & Daycare Lai tạo.
- **Bản PC (`apps/client-pc`, Port `5173`):** Integer Scaling 16:9, điều khiển `WASD`/Arrows/Gamepad/Click-to-Walk A*, phím tắt `1`–`4` & `F1`–`F8`, Hover Tooltip khắc hệ trực tiếp, Party Hotbar, Multi-Channel Chat, đóng gói Desktop **Tauri v2** (`apps/client-pc/src-tauri/`) kèm icon Pokéball nền trong suốt.
- **Bản Mobile (`apps/client-mobile`, Port `5174`):** Responsive Landscape & Portrait Safe-Area, Virtual D-Pad + Tap-to-Move A*, nút `BFS` Ngữ cảnh thông minh, lưới Battle cảm ứng `2×2` gắn huy hiệu khắc hệ góc nút, Raid Quick-Callouts, chế độ Tiết kiệm Pin `30/60 FPS`, Haptics, PWA Manifest & project **Capacitor 6 Android** (`apps/client-mobile/android/`).
- **Chế Độ Offline & Lưu Trữ Bền Vững (`VITE_OFFLINE=true`):**
  - Chạy toàn bộ logic game (`BattleService`, `QuestService`, `EconomyService` trong `@pokemon/shared`) trực tiếp trên máy qua `OfflineGameClient` (không cần bật `apps/server`), hỗ trợ Solo + AI Bot cho PvP, Battle Tower, Raid, Chợ GTS và Bang Hội.
  - Tự động lưu vào **IndexedDB**, đồng thời đồng bộ bản sao mã hóa **`.pkmsave` (`AES-GCM` + `HMAC-SHA256`)** ra `Documents/PokemonAdventure/save.pkmsave` (qua Tauri FS trên PC và `@capacitor/filesystem` + `android:allowBackup="true"` trên Android) để **giữ dữ liệu khi gỡ game cài lại**, kèm nút **Xuất / Nhập `.pkmsave`** (tách biệt hoàn toàn với Server Online).

---

## Khởi Chạy Nhanh (Quick Start)

Yêu cầu: **Node.js ≥ 22/24** và **Python 3.10+** (chỉ cần khi tái sinh bộ Pixel Art).

```bash
# 1. Cài đặt phụ thuộc Monorepo
npm install

# 2. (Tùy chọn) Tái biên dịch dữ liệu SSOT & bộ Pixel Art Procedural
npm run compile:data
npm run generate:assets

# 3. Chạy đồng thời Server (:3001) + Bản PC (:5173) + Bản Mobile (:5174)
npm run dev
```

Mở trình duyệt:
- **Bản PC:** `http://localhost:5173`
- **Bản Mobile (thử trên điện thoại cùng Wi-Fi hoặc DevTools Mobile View):** `http://localhost:5174`
- **API Health Check:** `http://localhost:3001/health`

---

## Kiểm Thử & Build Production

```bash
# Kiểm tra toàn bộ TypeScript
npm run typecheck

# Chạy toàn bộ Unit Tests + Server Integration + Full-Stack Cross-Play E2E
npm run test

# Build production (mặc định dùng bản Offline cho PC & Mobile + Server)
npm run build

# Build riêng bản Offline Static cho PC & Mobile (không cần server)
npm run build:pc:offline
npm run build:mobile:offline

# Sync bản Mobile Offline vào project Android Capacitor
npm run cap:sync:android
```

---

## Đóng Gói App Cài Đặt Offline (PC `.exe`/`.msi` & Android `.apk`/`.aab`)

### 1. Build tự động trên GitHub Actions (Khuyên dùng — không cần cài Rust / Android Studio trên máy)
Workflow [`.github/workflows/build-offline.yml`](.github/workflows/build-offline.yml) tự động chạy khi push lên `main`/`master` hoặc bấm **Actions → Build Offline PC & Android → Run workflow**, xuất ra:
- **PC Windows:** `Pokemon Adventure Offline` (`.exe` / `.msi` trong artifact `pokemon-adventure-pc-windows-offline`).
- **Android Debug:** `Pokemon-Adventure-Offline-debug.apk` (cài trực tiếp lên điện thoại Android, trong artifact `pokemon-adventure-android-offline-apk`).
- **Android Release đã ký số (tùy chọn):** Tự động build `Pokemon-Adventure-Offline-release.apk` & `.aab` khi bạn thêm 4 Repository Secrets trên GitHub:
  - `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`.

### 2. Build thủ công trên máy cá nhân
- **PC (Tauri v2):** Cài Rust (`rustup`), sau đó chạy `cd apps/client-pc && npx @tauri-apps/cli@2 build`.
- **Android (Capacitor 6):** Cài Android SDK (Android Studio hoặc Command Line Tools) + chạy `npm run cap:sync:android`, sau đó mở `apps/client-mobile/android` hoặc chạy `./gradlew assembleDebug` (file xuất ra tại `apps/client-mobile/android/app/build/outputs/apk/debug/Pokemon-Adventure-Offline-debug.apk`).

---

## Thay Thế Bộ Asset Pixel Art Sau Này (Hot-Swap Skin Pack)

Bộ tài sản hiện tại trong `apps/client-pc/public/assets/packs/default/` và `apps/client-mobile/public/assets/packs/default/` được sinh tự động hoàn toàn không tốn quota AI. Khi bạn muốn thay bằng spritesheet Aseprite/vẽ tay riêng, chỉ cần chép bộ ảnh theo đúng tên file trong `manifest.json` vào `public/assets/packs/<ten-pack>/` và đặt `VITE_ASSET_PACK=<ten-pack>` mà không cần sửa code Engine.

---

## Tài Liệu Kế Hoạch & Kiến Trúc Chi Tiết

- **[Master Plan (SSOT + Tiến Độ Thực Tế)](docs/plan/MASTER_PLAN.md)** & **[Chỉ Mục 8 Module](docs/plan/README.md)**
- **[Module 08: Đặc Tả HD-Pixel Art & Thi Công Song Song PC – Mobile](docs/plan/08_pixel_art_and_pc_mobile_parallel_plan.md)**
