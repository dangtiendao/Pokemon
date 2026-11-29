# MODULE 08: KẾ HOẠCH THI CÔNG SONG SONG PC – MOBILE & ĐẶC TẢ ĐỒ HỌA PIXEL ART

> **Dự án:** Pokémon Adventure (Online & Offline) — Kanto/Sevii + Full Gen 1–9  
> **Phiên bản:** Tech Spec & Execution Status (**Đồng bộ thực tế SSOT v2.0 + Offline PC/Mobile Packaging**)  
> **Liên kết Master Plan:** [MASTER_PLAN.md](MASTER_PLAN.md) | [README.md](README.md)  
> **Tương thích SSOT v2.0:** `1,025` Pokémon (`326` Forms), `816` Chiêu thức, `313` Nội tại, `18` Hệ, `18` Bộ Trang phục (4 Slot), `6` Bộ Đặc biệt (`Transmog`), `18` Trang sức `COS-*`, `8` `BFS`, `4` Khung giờ Ngày/Đêm và `7` Trạng thái Thời tiết.

---

## 1. Chiến Lược Thi Công Song Song PC & Mobile (PC-Lead, Parallel Mobile Track)

Để đảm bảo tốc độ ra sản phẩm nhanh, tránh lỗi nhân đôi code giữa hai nền tảng nhưng vẫn mang lại trải nghiệm điều khiển và giao diện tối ưu riêng cho **PC** và **Điện thoại**, dự án áp dụng mô hình **Thi công Song Song Lệch Pha 1 Nhịp (*Staggered Parallel Execution*)**:

- **Nguyên tắc cốt lõi — "1 Lõi Chung, 2 Vỏ Giao Diện Tối Ưu":**
  - **85–90% mã nguồn dùng chung tuyệt đối** (`@pokemon/game-data`, `@pokemon/shared`, `@pokemon/game-core`, `apps/server`): Battle Engine, Catch Engine, Network Sync, Tilemap/Pixel Renderer, AI, Quest State, Cross-Save & Cross-Play.
  - **10–15% lớp vỏ riêng theo thiết bị** (`apps/client-pc` và `apps/client-mobile`, hoặc 2 profile build tách biệt từ chung engine): Hệ điều khiển (Keyboard/Mouse/Gamepad vs Touch/Virtual D-Pad/Tap-to-Move), Bố cục HUD/UI Responsive, Native Bridge (Tauri/Electron cho PC vs Capacitor 6 cho Android/iOS).
- **Nhịp thi công "PC đi trước — Mobile bám sát song song":**
  - Ở **mỗi Sprint (1–2 tuần)**, **Luồng PC (Track A)** luôn đi trước **3–5 ngày** để khóa luồng tính năng, bản đồ, hiệu ứng pixel và hợp đồng dữ liệu (State/Event Contract).
  - Ngay khi Luồng PC mở khóa Contract của tính năng đó, **Luồng Mobile (Track B)** lập tức thi công **song song** giao diện cảm ứng, nút `BFS` ngữ cảnh, tối ưu hiệu năng/pin và kiểm thử trực tiếp trên Android/iOS — **tuyệt đối không để đến cuối dự án mới port sang Mobile**.
  - Nếu làm theo mô hình nhân sự gọn (1 người hoặc team nhỏ muốn xong PC trước rồi làm Mobile), cấu trúc tách rõ lớp `Input Adapter` + `UI Layout Profile` giúp bạn **dựng chạy hoàn chỉnh bản PC ở mỗi Phase trước, sau đó bật Track Mobile ngay liền kề mà không phải viết lại 1 dòng logic game nào**.

### 1.1. Kiến Trúc Chia Lớp Hỗ Trợ Thi Công Song Song PC & Mobile (Thực Tế Hiện Tại)

```mermaid
flowchart TD
    subgraph Core["Lõi Dùng Chung (Shared npm workspaces Core)"]
        DATA["packages/game-data (1,025 Pokemon, 326 Forms, 816 Moves, 313 Abilities, 216 Zones)"]
        LOGIC["packages/shared (Battle/Catch Engine + Shared Battle/Quest/Economy Services)"]
        RENDER["packages/pixel-engine (Canvas 2D Nearest-Neighbor, Tilemap, Paper-Doll 5L, HD Sprites + Fallback)"]
        UIKIT["packages/ui-pixel-kit (Store, GameNetClient, OfflineGameClient, .pkmsave AES-GCM/HMAC)"]
        SERVER["apps/server (Fastify + ws + node:sqlite MMO Server)"]
    end

    subgraph TrackPC["Luồng A: Bản PC (apps/client-pc — Web + Tauri v2 Desktop)"]
        PC_IN["PC Input (WASD/Arrows, Mouse Hover/Click, Hotkeys 1-4 & F1-F8, Gamepad)"]
        PC_UI["PC HUD & Tauri Documents/PokemonAdventure/save.pkmsave Mirror"]
        PC_SHELL["PC Shell (Vite Web + Tauri v2 Windows .exe/.msi & macOS .dmg)"]
    end

    subgraph TrackMob["Luồng B: Bản Mobile (apps/client-mobile — PWA + Capacitor 6 Android)"]
        MOB_IN["Mobile Input (Virtual D-Pad, Tap-to-Move A*, Thumb A/B, Context BFS, Haptics)"]
        MOB_UI["Mobile HUD & Capacitor Documents .pkmsave + allowBackup"]
        MOB_SHELL["Mobile Shell (PWA + Capacitor 6 Android .apk/.aab & GitHub Actions CI)"]
    end

    DATA --> LOGIC
    LOGIC --> RENDER
    LOGIC --> UIKIT
    LOGIC <--> SERVER
    RENDER --> UIKIT
    UIKIT --> PC_UI
    UIKIT --> MOB_UI
    PC_IN --> PC_UI --> PC_SHELL
    MOB_IN --> MOB_UI --> MOB_SHELL
    PC_SHELL -.->|"Online Mode"| SERVER
    MOB_SHELL -.->|"Online Mode"| SERVER
```

### 1.2. Ma Trận Khác Biệt Trải Nghiệm & UX Giữa PC và Mobile

| Hạng Mục | Bản PC (Track A — Lead) | Bản Mobile (Track B — Parallel) | Cơ Chế Đồng Bộ Chung |
| :--- | :--- | :--- | :--- |
| **Điều khiển di chuyển** | `WASD` / Phím mũi tên; giữ `Shift` chạy nhanh (`Running Shoes` / `Xe đạp`); hỗ trợ tay cầm Xbox/PlayStation. | **2 chế độ tùy chọn:** (1) Cần điều khiển ảo *Floating Thumbstick* / D-Pad góc trái + (2) Chạm bản đồ *Tap-to-Move* (tự tìm đường A* ngắn trên grid). | Cùng gửi gói tin `MOVE_GRID(dir)` / `PATH_STEP` lên Server. |
| **Tương tác & 8 `BFS`** | Phím `Z`/`Enter`/`Space` tương tác; phím tắt `F1`–`F8` gọi nhanh `BFS-01`→`BFS-08` hoặc click trực tiếp vật cản. | Nút `A` lớn vùng ngón cái phải; **Nút `BFS` ngữ cảnh thông minh** tự đổi biểu tượng khi đứng cạnh bụi gai (`Cut`), mặt nước (`Surf`), đá (`Strength`). | Cùng gọi `TRIGGER_BFS(bfs_id)` xác thực ở Server. |
| **Giao diện Chiến đấu (Battle UI)** | 4 nút chiêu hàng ngang + phím tắt `1`–`4`; di chuột (hover) hiện bảng tooltip chi tiết Power, Acc, STAB và hệ số khắc hệ (`4×`/`2×`/`0.5×`/`0×`). | Bố cục **2×2 nút cảm ứng lớn** (tối thiểu `48×48 dp`), hiện sẵn huy hiệu khắc hệ (`2×`, `4×`, `0×`) trực tiếp trên góc nút; nhấn giữ (`Long Press`) để xem chi tiết chiêu. | Cùng nhận `BattleStateDelta` từ `BattleRoom` & `RaidRoom`. |
| **Quản lý Đội hình, PC Box & Tủ đồ (`Wardrobe`)** | Cửa sổ đa cột: kéo-thả (*Drag & Drop*) Pokémon giữa Party và PC Box, xem trước 4 Slot Trang phục + Transmog cạnh nhau. | Ngăn kéo trượt (*Bottom Sheet / Swipe Tabs*): chạm chọn → chạm đích để hoán đổi Pokémon, nút *Trang bị nhanh theo Hệ* 1 chạm. | Cùng API REST/WS & lưu tức thì Cross-Save PostgreSQL. |
| **Chat & Tính năng Xã hội** | Cửa sổ Chat góc dưới trái, gõ phím nhanh, click chuột phải vào người chơi để Trade / Thách đấu / Mời Party. | Thanh Chat thu gọn 1 dòng (mở rộng khi chạm) + **Quick Emotes Pixel & Tin nhắn nhanh** cho Co-op Raid 4P/12P (*"Phá khiên!"*, *"Dùng khắc hệ!"*, *"Hồi máu!"*). | Cùng kênh Redis Pub/Sub & danh sách bạn bè chung. |
| **Độ phân giải & Hiển thị** | Cửa sổ tự do / Fullscreen `16:9`, `16:10`, `21:9`; Integer Scaling `3×` / `4×` sắc nét tuyệt đối. | Hỗ trợ ưu tiên **Màn hình ngang (Landscape)** tối ưu Pixel RPG + tự co giãn Safe-Area (tai thỏ/Dynamic Island) cho tỷ lệ `19.5:9` / `20:9`; tùy chọn chế độ **1 tay Dọc (Portrait)** cho tác vụ Menu/Pokédex/Battle đơn giản. | Cùng Camera Pixel chuẩn `480×270` gốc, mở rộng vùng nhìn tile không kéo giãn. |
| **Hiệu năng & Pin** | Khóa 60 FPS (hoặc 120 FPS UI mượt), bật đầy đủ hiệu ứng ánh sáng/bóng đổ pixel & thời tiết dày đặc. | 2 cấu hình: **Hiệu suất (60 FPS)** và **Tiết kiệm pin (30 FPS)**; giảm mật độ hạt thời tiết trên máy RAM yếu; cache Texture Atlas cục bộ + rung phản hồi (*Haptics*). | Cùng Texture Atlas đóng gói ≤ `2048×2048 px`. |
| **Đóng gói & Cập nhật** | Web Desktop (chơi ngay) + Native Wrapper **Tauri v2** (nhẹ ~15 MB) hoặc Electron (Windows `.exe`, macOS `.dmg`). | Web PWA (thêm vào màn hình chính) + **Capacitor 6** xuất **Android (`.apk`/`.aab`)** & **iOS (`.ipa`)**, nhận OTA Asset Patch không cần đợi duyệt Store cho bản vá cân bằng. | 1 tài khoản đăng nhập (Email/Google/Apple/Guest Link) chơi liền mạch PC ↔ Mobile. |

---

## 2. Lộ Trình Thi Công Song Song Theo Từng Giai Đoạn (Staggered Parallel Schedule)

Mô hình dưới đây cho phép bạn linh hoạt chọn **Chế độ Đội nhóm (2 luồng chạy song song lệch pha 3–5 ngày)** HOẶC **Chế độ Cá nhân (dựng xong Milestone PC của từng Phase trước, sau đó ráp ngay Milestone Mobile của Phase đó trước khi sang Phase tiếp theo)**.

```mermaid
flowchart LR
    subgraph P1["Phase 1: Core & Vertical Slice (Tuần 1-5)"]
        P1C["Core + Server + Pixel Engine (Tuần 1-2)"]
        P1PC["PC Track: Pallet -> Gym 1 Brock + Keyboard/Mouse (Tuần 2-4)"]
        P1MB["Mobile Track: Virtual D-Pad + Touch Battle + PWA/APK v0.1 (Tuần 3-5)"]
        P1C --> P1PC
        P1C --> P1MB
        P1PC -. "Khóa UI/State Contract" .-> P1MB
    end

    subgraph P2["Phase 2: Full Kanto & MMO Core (Tuần 6-12)"]
        P2PC["PC Track: 11 Đô Thị, 8 Gym, Paper-Doll 18 Outfits, Trade/Box (Tuần 6-11)"]
        P2MB["Mobile Track: Context BFS, Swipe Box/Wardrobe, Asset Streaming (Tuần 7-12)"]
        P2PC -. "Đồng bộ theo từng vùng" .-> P2MB
    end

    subgraph P3["Phase 3: Sevii, Raids 4P/12P & PvP (Tuần 13-18)"]
        P3PC["PC Track: 7 Đảo Sevii, Raid HUD, PvP Rental Box, Mega VFX (Tuần 13-17)"]
        P3MB["Mobile Track: Raid Quick-Callouts, Push Raid Alerts, Haptics (Tuần 14-18)"]
        P3PC -. "Khóa Raid/PvP Flow" .-> P3MB
    end

    subgraph P4["Phase 4: Hardening & Launch (Tuần 19-23)"]
        P4PC["PC Build: Web + Tauri Desktop Win/Mac + Load Test (Tuần 19-22)"]
        P4MB["Mobile Build: Capacitor Android/iOS + Battery/Thermal QA (Tuần 20-23)"]
    end

    P1 --> P2 --> P3 --> P4
```

### Bảng Phân Rã Bàn Giao Song Song PC & Mobile Chi Tiết

| Giai Đoạn | Luồng Lõi & Pixel Art (Shared) | Luồng A — Bản PC (Đi trước 1 nhịp) | Luồng B — Bản Mobile (Song song / Liền kề) | Nghiệm Thu Cross-Play |
| :--- | :--- | :--- | :--- | :--- |
| **Phase 1** *(Tuần 1–5)* | Monorepo + `packages/pixel-engine` + Battle/Catch Engine + Pixel Art gói v0.1 (6 bản đồ Pallet→Pewter, 3 Starter + 25 loài, 2 Bộ Trang phục). | Hoàn thiện bản PC Web + Tauri Dev: di chuyển grid, bắt thú, đấu Blue #1/#2, hạ Gym 1 Brock (`MQ-01`→`MQ-04`), tooltip khắc hệ & hotkeys. | Ráp Mobile Input Adapter (D-Pad/Tap-to-Move), Battle UI 2×2 cảm ứng, Safe-Area, đóng gói PWA + Android APK thử nghiệm v0.1. | 1 nhân vật đăng nhập trên PC, chạy sang Viridian Forest, mở điện thoại đăng nhập tiếp tục đúng tọa độ & Party. |
| **Phase 2** *(Tuần 6–12)* | Hoàn thiện 151/151 Sprite Kanto + Hệ Paper-Doll 18 Bộ Trang phục + Tileset toàn lục địa Kanto + Weather/Day-Night Pixel LUT. | Toàn bộ 8 Gym → Elite Four (`MQ-05`→`MQ-24`), Drag-and-Drop PC Box, Wardrobe 4 Slot + Transmog, Trade & Auction UI bản Desktop. | Nút `BFS` ngữ cảnh 1 chạm, Menu trượt Bottom-Sheet cho Box/Wardrobe/Market, Chunk Asset Streaming giảm RAM Mobile `< 350 MB`. | 2 người (1 PC + 1 Mobile) vào cùng Kênh, thấy Partner Pokémon đi theo nhau, Trade tiến hóa Gengar/Alakazam mượt mà. |
| **Phase 3** *(Tuần 13–18)* | 30 Sprite Mở rộng + 15 Mega Evolution VFX + 18 Trang sức `COS-*` Anchor Points + Raid Boss `96×96`/`128×128` Sprites. | 7 Đảo Sevii (`MQ-25`→`MQ-32`), Raid 4P/12P HUD đa người chơi, PvP Ranked & Competitive Rental Box (`WE-09`), GvG (`WE-10`), Battle Tower (`WE-12`). | Quick Emotes/Callouts cho Raid, Haptics phản hồi phá khiên/Mega/Shiny, Capacitor Push Notification báo lịch `WE-01`→`WE-11`. | Tổ đội 2 PC + 2 Mobile đánh Co-op Raid Mewtwo `WE-01` đồng bộ lượt `< 150 ms` không desync. |
| **Phase 4** *(Tuần 19–23)* | Tối ưu CDN Texture Atlas, WebP/PNG nén không mất nét (lossless), Anti-Cheat & Server Scaling `3.000+` CCU. | Đóng gói bản phát hành **Web Desktop + Windows/macOS (Tauri)**, Auto-Updater, hỗ trợ Gamepad đầy đủ. | Đóng gói **Android (`.aab`) + iOS (`.ipa`)** qua Capacitor 6, tối ưu 30/60 FPS Battery Saver, kiểm thử thiết bị tầm trung & màn hình tai thỏ. | Sẵn sàng Open Beta Cross-Platform PC & Mobile đồng thời. |

---

## 3. Đặc Tả Đồ Họa Dạng Pixel Art (HD-Pixel Art Production Spec)

### 3.1. Định Hướng Mỹ Thuật (*Modern HD-Pixel Art*)
- **Phong cách chuẩn:** Kế thừa nét vẽ ấm áp, sắc nét và hoài niệm của thời kỳ đỉnh cao **Pokémon Gen IV–V (*HeartGold/SoulSilver*, *Black/White*)**, nâng cấp bằng công nghệ render hiện đại kiểu *Coromon / Sea of Stars*:
  - **100% Pixel-Crisp:** Mọi Sprite, Tileset và UI dùng lọc ảnh **Nearest-Neighbor (`scaleMode: 'nearest'`, CSS `image-rendering: pixelated`)** — tuyệt đối cấm làm mờ (bilinear blur) hay xoay sprite lệch lưới pixel.
  - **Ánh sáng & Không khí Hiện đại (2D Pixel Shaders nhẹ):** Áp dụng bảng màu chuyển sắc (*Color Grading LUT*) cho 4 khung giờ (`MORNING_06_10`, `DAY_10_18`, `DUSK_18_20`, `NIGHT_20_06`), đèn đường / cửa sổ / PokéCenter tỏa quầng sáng ấm ban đêm, mặt nước phản chiếu và hiệu ứng thời tiết hạt pixel (*Mưa, Nắng gắt, Bão cát, Tuyết, Heavy Fog*).
  - **Bảng màu (Color Palette):** Giới hạn `16–32` màu hài hòa cho mỗi sinh vật/tileset, có viền tối có màu (*Colored Outlines* — đậm hơn màu khối thay vì đen tuyền `#000000`) để hình ảnh có chiều sâu và dễ nhìn trên cả màn hình PC 27 inch lẫn điện thoại 6 inch.

### 3.2. Quy Chuẩn Kích Thước, Tỷ Lệ & Hoạt Ảnh (Sprite & Tile Specs)

| Loại Tài Sản (Asset Type) | Kích Thước Gốc (Pixel) | Quy Chuẩn Hoạt Ảnh (Frames & FPS) | Ghi Chú Kỹ Thuật & Tối Ưu |
| :--- | :---: | :--- | :--- |
| **Độ phân giải gốc (Virtual Canvas)** | **`480 × 270 px`** *(16:9)* | `60 FPS` (UI/Camera) / `8–12 FPS` (Pixel Anim) | Nhân nguyên `2×` (`960×540`), `3×` (`1440×810`), `4×` (`1920×1080 Full HD`). Trên Mobile siêu rộng (`20:9`), mở rộng khung camera thêm ~2–3 tile ngang (`540–576 × 270 px`) thay vì kéo méo pixel. |
| **Ô Bản đồ (World Tile)** | **`16 × 16 px`** | Nước/Hoa/Cỏ cao/Lửa: `4 frames @ 4–6 FPS` | Dùng chuẩn **Auto-Tile (47-tile Blob)** trong Tiled (`.tmj`) cho bờ biển, đường đất, vách núi để dựng nhanh 11 đô thị + 25 Routes + 7 Đảo Sevii. |
| **Nhân vật HLV (Overworld Trainer)** | **`16 × 24 px`** *(hitbox `16×16` chân)* | 4 hướng × (`Idle 2f`, `Walk 4f`, `Run 4f`, `Bike 4f`, `Surf 2f`, `Fish 3f`) | Thiết kế **Paper-Doll 5 Lớp rời** (xem Mục 3.3) để ghép động toàn bộ **18 Bộ Trang phục Hệ + 6 Bộ Đặc biệt**! |
| **Pokémon Đi Theo (Overworld Follower)** | **`32 × 32 px`** *(S/M)* • **`48 × 48 px`** *(L/Alpha/Boss)* | 4 hướng × `2–4 frames @ 6 FPS` + Icon biểu cảm (`!`, `♥`, `?`) | Cỡ **Alpha** dùng cùng spritesheet + viền aura pixel đỏ + scale chuẩn hoặc bản `48×48` nổi bật; **Shiny** sinh tự động bằng **Palette-Swap Shader**. |
| **Pokémon Trong Trận (Battle Front & Back)** | **`64 × 64 px`** *(Giai đoạn 1–2)* • **`96 × 96 px`** *(Cuối/Mega/Huyền thoại)* • **`128 × 128 px`** *(Raid Boss)* | `Idle 4–6 frames` (nhịp thở/vẫy đuôi), `Attack 3–4f`, `Hit/Faint 2–3f` | Ưu tiên **Gen V Hybrid Pixel Rig** (tách 2–4 bộ phận đầu/cánh/đuôi hoặc 4-frame keyframe loop) để sinh động mà giảm 70% công vẽ tay cho 181 loài! |
| **Hiệu ứng Chiêu thức (Battle VFX)** | **`32×32` → `96×96 px`** | `6–12 frames @ 12–15 FPS` | Chia thành **18 Gói VFX Nguyên Tố** dùng lại thông minh (ví dụ: 1 bộ tia sét pixel có thể biến tấu thành *Thunder Shock, Thunderbolt, Thunder, Volt Switch*). |
| **Biểu tượng (Icons & Items)** | **`16 × 16 px`** *(Hệ, Ball, Status)* • **`24 × 24 px`** *(RLC, Gear, Key Items)* | Tĩnh hoặc `2–3 frames` lấp lánh (Shiny/Tier IV) | Gói trọn 18 Icon Hệ, 16 Poké Ball, 36 `RLC-*`, 72 món Trang phục Hệ và 18 `COS-*` trong 1 **UI Master Atlas** duy nhất (`512×512 px`). |
| **Khung Giao Diện & Font Chữ** | **9-Slice Pixel Box** + **Bitmap/Pixel Font Tiếng Việt** | Tương thích độ phân giải cao (Crisp UI Layer) | Dùng font Pixel hỗ trợ đầy đủ dấu Tiếng Việt sắc nét (*Fusion Pixel / Pixelify Sans VN / Custom 12px-16px Bitmap Font*), không vỡ dấu trên Mobile nhỏ. |

### 3.3. Kiến Trúc "Paper-Doll" Cho 18 Bộ Trang Phục Hệ & Điểm Neo Cho 18 Trang Sức `COS-*`

Đây là giải pháp kỹ thuật then chốt để triển khai trọn vẹn hệ thống **Trang phục & Phụ kiện thuộc tính** trong GDD mà không bị phình khối lượng vẽ:

1. **Hệ thống Paper-Doll 5 Lớp cho Huấn luyện viên (Khớp 100% 4 Slot của `SSOT-2`):**
   - Mỗi frame hoạt ảnh nhân vật được ghép động trên GPU (PixiJS Container / RenderTexture) theo thứ tự Z-index từ dưới lên:
     1. `Layer 0 — Base Body` (Thân hình, màu da, tóc cơ bản — Nam/Nữ).
     2. `Layer 1 — LEGS_BOOTS` (Quần & Giày — 18 mẫu Hệ + 6 mẫu Đặc biệt).
     3. `Layer 2 — BODY` (Áo & Giáp — 18 mẫu Hệ + 6 mẫu Đặc biệt).
     4. `Layer 3 — HEAD` (Mũ, Kính, Vương miện — 18 mẫu Hệ + 6 mẫu Đặc biệt).
     5. `Layer 4 — ACCESSORY_CLOAK` (Áo choàng, Khăn, Cánh năng lượng, Vòng hào quang **Tier IV Masterwork** — 18 mẫu + 6 mẫu).
   - **Hiệu quả:** Thay vì phải vẽ hàng trăm bộ full-body nhân vật cố định, họa sĩ chỉ cần vẽ đúng các lớp rời theo 1 khung xương chuẩn (`16×24 px` Overworld + `64×64 px` Battle Trainer Portrait) → Hỗ trợ ngay tính năng **Phối đồ tự do (Mix & Match)** và **Ảo hóa Ngoại hình (Transmog)**!

2. **Hệ thống Điểm Neo (*Anchor Points JSON*) cho 18 Trang sức Pokémon (`COS-*`):**
   - Mỗi loài trong 181 Pokémon định nghĩa 3 tọa độ pixel `(x, y)` đơn giản trong `pokemon_anchors.json`: `head` (đỉnh đầu cho Mũ/Vương miện), `neck` (cổ cho Khăn choàng/Vòng cổ), `aura` (tâm/lưng cho Vòng sáng/Cánh nhỏ).
   - Khi người chơi gắn bất kỳ món nào trong **18 Trang sức `COS-NOR-01` → `COS-FAI-01`**, Client tự động ghép sprite `16×16`/`24×24 px` của món đó vào đúng tọa độ neo trên cả Battle Sprite lẫn Overworld Follower — **18 trang sức × 181 loài = 3.258 tổ hợp hiển thị chỉ từ 18 file sprite!**

3. **Công nghệ Shiny Palette-Swap Shader (Giảm 50% dung lượng tải cho Mobile):**
   - Thay vì lưu gấp đôi bộ ảnh cho 181 Pokémon thường + 181 Pokémon Shiny, mỗi Pokémon chỉ lưu **1 Sprite chuẩn** + 1 bảng ánh xạ màu siêu nhẹ (`16 màu thường → 16 màu Shiny` trong 1 file JSON ~15 KB cho cả 181 loài).
   - Fragment Shader trên PixiJS v8 đổi màu real-time trên GPU ở 60 FPS → giảm 50% dung lượng tải mạng trên điện thoại và cho phép bổ sung thêm hiệu ứng **Hắc hóa (Shadow)** hoặc **Ánh sáng Alpha** ngay lập tức!

### 3.4. Quy Trình Sản Xuất & Tự Động Hóa Asset (Pixel Art Pipeline)

```mermaid
flowchart LR
    ART["1. Họa Sĩ / Generator (Aseprite .aseprite & Tiled .tmj)"] --> CLI["2. Build Script (scripts/build-pixel-assets.ts)"]
    CLI --> PACK["3. Texture Atlas Packer (PNG Lossless <= 2048x2048 + JSON Frame Map)"]
    PACK --> VALID["4. Validator (Check Anchor Points, 181 IDs, Palette LUT, Size Budget)"]
    VALID --> CDN["5. Dual-Target Output (Web/PC Full Pack + Mobile Chunked Streaming Pack)"]
```

- **Tổ chức thư mục Asset hỗ trợ Hot-Swap IP Pack (Data-Driven):**
  ```text
  apps/client/public/assets/
  ├── packs/
  │   └── default/                  # Có thể hoán đổi nóng sang Original IP Pack mà không sửa code
  │       ├── tilesets/             # 16x16 auto-tiles (kanto_overworld, indoor, caves, sevii)
  │       ├── maps/                 # Bản đồ Tiled (.tmj) chia chunk theo từng đô thị/route
  │       ├── trainers/             # Paper-doll layers: base/, head/, body/, legs_boots/, cloak/
  │       ├── pokemon/              # battle_front/, battle_back/, overworld/, palettes_shiny.json, anchors.json
  │       ├── vfx/                  # 18 bộ hiệu ứng chiêu thức pixel + weather particles
  │       └── ui/                   # 9-slice frames, pixel VN fonts, 18 type icons, 16 balls, 36 RLC, 18 COS
  └── audio/                        # Chiptune / Retro-Modern 16-bit BGM (.ogg/.mp3) & SFX
  ```

### 3.5. Chiến Lược Cuốn Chiếu Khối Lượng Đồ Họa (Tránh Tắc Nghẽn Khi Code)

Để không bao giờ phải đợi vẽ xong đủ 181 Pokémon mới bắt đầu lập trình game:

1. **Đợt 1 — Vertical Slice Art Pack (Phase 1, Tuần 1–5):**
   - 6 bản đồ pixel hoàn chỉnh: *Pallet Town, Route 1, Viridian City, Route 22, Viridian Forest, Pewter City & Gym Brock*.
   - **28 Pokémon hoàn chỉnh 100% Pixel Art** (3 dòng Starter #001–#009, nhóm hoang dã đầu game Pidgey/Rattata/Caterpie/Weedle/Pikachu/Nidoran/Mankey/Spearow, đội hình Brock Geodude/Onix).
   - 2 Bộ Trang phục Paper-Doll hoàn chỉnh (*Bộ Lữ Khách Nguyên Bản* & *Bộ Thợ Mỏ Cự Thạch*) + 15 VFX chiêu mẫu + bộ UI Pixel Tiếng Việt hoàn chỉnh.
   - Các loài ngoài vùng Phase 1 tự động dùng *Clean Pixel Placeholder Card* để Unit Test & Sandbox Battle vẫn chạy đủ 181/181 loài ngay từ Tuần 2!
2. **Đợt 2 — Kanto Full Art Pack (Phase 2, Tuần 6–12):** Hoàn thiện toàn bộ `151/151` loài Kanto, 18 Bộ Trang phục Paper-Doll, toàn bộ tileset & 8 hoạt ảnh `BFS`.
3. **Đợt 3 — Endgame & Expansion Art Pack (Phase 3, Tuần 13–18):** Hoàn thiện `30` loài Mở rộng, `15` Mega Evolutions, `4` Boss Raid `128×128 px`, `6` Bộ Đặc biệt, `18` Trang sức `COS-*` và Tileset 7 Đảo Sevii.

---

## 4. Trạng Thái Hiện Thực & Tiêu Chí Kiểm Định Chất Lượng (PC + Mobile + Pixel Art)

- [x] **Pixel Integrity & Canvas 2D Renderer (`@pokemon/pixel-engine`):** Triển khai Canvas 2D `Nearest-Neighbor`, khung ảo `480×270 px`, ô `16×16 px`, Paper-Doll 5 lớp, Anchor Points `COS-*` cho `1,025` loài + `326` forms (`pokemon_anchors.json`), đồng bộ sprite HD local (`normal/`, `shiny/`, `back-normal/` & `back-shiny/` Gen 1–5, `forms/` `318/326`) kèm spritesheet pixel fallback (`~103 MB` đóng gói sẵn cho cả PC & Mobile).
- [x] **Input Parity & Dual Shell (`apps/client-pc` & `apps/client-mobile`):** Hoàn thiện `WASD`/Mouse/Hotkeys/Gamepad trên PC và Virtual D-Pad/Tap-to-Move/Context `BFS`/Battle `2×2`/Haptics/Battery Saver trên Mobile.
- [x] **Cross-Play Online & Offline Hybrid Save:** Hoàn thiện cả Online (`Fastify + ws + node:sqlite`, test `e2e-crossplay.test.ts` PASS) lẫn Offline (`OfflineGameClient` + IndexedDB + `.pkmsave` `AES-GCM`/`HMAC-SHA256` + đồng bộ `Documents/PokemonAdventure/save.pkmsave` trên Tauri v2 & Capacitor Android).
- [x] **Packaging & CI Pipeline:** Dựng sẵn `apps/client-pc/src-tauri/` (Tauri v2), `apps/client-mobile/android/` (Capacitor 6 + `allowBackup="true"`), icon Pokéball nền trong suốt và GitHub Actions [build-offline.yml](../../.github/workflows/build-offline.yml).
- [ ] **Kiểm thử trên thiết bị thật & Store Release:** Xuất binary `.exe`/`.msi` & `.apk`/`.aab` từ CI/local SDK để QA hiệu năng/pin thực tế trên thiết bị Android/Windows và iOS (khi build trên macOS).
