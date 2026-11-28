# Tài Liệu Thiết Kế Hệ Thống Nhiệm Vụ & Sự Kiện Online — Pokémon MMORPG (Kanto & Quần Đảo Sevii Mở Rộng)

> [!IMPORTANT]
> Tài liệu này là bản thiết kế chính thức (`02_quests_and_events.md`) quy định toàn bộ kiến trúc dữ liệu nhiệm vụ, chuỗi 32 Nhiệm vụ Chính (`MQ-01` → `MQ-32` trải dài đúng **11 Chương: Chương 0 → Chương 10** khớp `01_storyline_canon.md`), 28 Nhiệm vụ Phụ (`SQ-01` → `SQ-28`), 10 Cấp độ Nghiên cứu Pokédex (`RQ-01` → `RQ-10`) và 12 Sự kiện Thế giới Online / Co-op Raid / Bang hội (`WE-01` → `WE-12`).
> Mọi chỉ số Pokémon, Hệ, Nội tại, Chiêu thức và Hệ số Khắc hệ đều được trích xuất và đối soát **100% chính xác** từ 4 tệp dữ liệu chuẩn trong thư mục `docs/plan/data/`, đồng thời đồng bộ tuyệt đối với `01_storyline_canon.md`, `03_types_and_elemental_gear.md`, `04`–`06` và `07_moves_tms_and_abilities.md`.

---

## Phần 0: Tổng Quan Kiến Trúc Tiến Trình, Quy Ước Dữ Liệu & Cơ Chế Liên Kết

### 0.1 Phạm Vi Dữ Liệu Chuẩn & Quy Ước Ký Hiệu
- **Nguồn dữ liệu chuẩn (Single Source of Truth)**:
  - `pokemon_roster.json`: **181 loài Pokémon** (151 loài Kanto `#001–#151` + 30 loài Mở rộng gồm 21 Tiến hóa Liên Thế Hệ Kanto và 9 Chiến binh Ngoại Lai/Bán Huyền Thoại).
  - `moves_database.json`: **551 chiêu thức chuẩn** phủ đầy đủ cả 18 Hệ.
  - `abilities_database.json`: **127 nội tại chuẩn** (bao gồm cả Nội tại Thường và Nội tại Ẩn `[Ẩn]`).
  - `types_18.json`: **Ma trận Khắc hệ 18×18 chuẩn hiện đại** (có đầy đủ `Dark`, `Steel`, `Fairy`).
- **Quy ước đọc bảng chỉ số**:
  - Cột `Chỉ số Gốc` hiển thị cố định theo đúng 6 chỉ số cơ bản từ JSON: **`HP / ATK / DEF / SpA / SpD / SPE (BST)`**, trong đó `SpD` là Phòng Thủ Đặc Biệt (Special Defense), `SPE` là Tốc Độ (Speed), và `BST` là Tổng Chỉ Số Gốc (Base Stat Total).
  - Cột `Bộ Chiêu Thức Chuẩn` hiển thị: **`Tên Tiếng Anh (Việt Hóa) [Hệ • Loại • Pow • Acc • PP]`**. Chiêu Trạng Thái hiển thị `Pow —`; chiêu sát thương thay đổi theo điều kiện (như `Seismic Toss`, `Foul Play`, `Low Kick`) hiển thị `Pow Biến thiên`; chiêu không bao giờ trượt (hoặc tự buff) hiển thị `Acc ∞`.
  - Mọi mục `Khắc hệ Trọng yếu` tính trực tiếp từ tích hệ số ma trận 18×18 (`×4.0`, `×2.0`, `×0.5`, `×0.25`, `×0.0`).

### 0.2 Hệ Thống 8 Kỹ Năng Địa Hình Đồng Hành (`BFS-01` → `BFS-08` — Đồng Bộ 100% Cả 7 Module)
Để loại bỏ hoàn toàn nhược điểm "HM Slave" chiếm ô chiêu bắt buộc của dòng game truyền thống, phiên bản MMORPG chuẩn hóa **8 Kỹ năng Địa hình Đồng hành (`BFS-01` → `BFS-08`)** thống nhất tuyệt đối trên toàn bộ 7 tài liệu thiết kế (`01`, `02`, `03`, `04`–`06`, `07` Phần 3): `BFS-01 Cut`, `BFS-02 Flash`, `BFS-03 Rock Smash`, `BFS-04 Fly`, `BFS-05 Surf`, `BFS-06 Strength`, `BFS-07 Waterfall`, và `BFS-08 Dive & Whirlpool`. Người chơi chỉ cần hoàn thành nhiệm vụ mở khóa thiết bị tương ứng + sở hữu Huy hiệu yêu cầu và mang theo 1 Pokémon tương thích trong đội hình (hoặc trong **Ngăn Đồng Hành — Buddy Pod** gồm 2 ô hỗ trợ) để kích hoạt ngay ngoài bản đồ chỉ bằng 1 nút tương tác.

| Mã | Kỹ năng Địa hình (Buddy Field Skill) | Chiêu Thức Liên Kết Chuẩn (JSON) | Nguồn Mở Khóa (Đồng Bộ `01` & `07`) | Loài Đồng Hành Tương Thích Tiêu Biểu | Công Dụng Khám Phá Bản Đồ |
|---|---|---|---|---|---|
| `BFS-01` | **Cut (Cắt Gai / Chặt Cây)** | **Cut (Chặt Cây)** [Normal • Vật Lý • Pow 50 • Acc 95% • PP 30] | `MQ-08` (Chữa say sóng Thuyền trưởng tàu **S.S. Anne** tại Cảng Vermilion + yêu cầu **Cascade Badge** từ Gym 2 Cerulean `MQ-07`) | Pokémon Hệ `Grass` / `Bug` / `Steel` hoặc có vuốt/lưỡi sắc bén (*Bulbasaur, Charmander, Scyther, Scizor, Kleavor, Sandslash, Farfetch'd, Krabby, Kabutops, Pinsir*) | Chặt cây gai mở lối vào **Gym 3 Vermilion (`MQ-09`)**, đường tắt Route 2 vào Trạm gác Flash (`SQ-15`), Celadon Gym (`MQ-12`), cửa thép Dotted Hole (`MQ-28`), khu vực ẩn lấy `TM39 Bullet Seed` (Rừng Viridian), `TM41 Facade` (Route 16) và Khu Rừng Nguyên Sinh (`SQ-19`); cắt bụi cỏ thu hoạch Berry & mật ong. |
| `BFS-02` | **Flash (Chiếu Sáng Hang Động)** | **Flash (Ánh Sáng Chói)** [Normal • Trạng Thái • Pow — • Acc 100% • PP 20] | `SQ-15` (Gặp **Trợ Lý Giáo Sư Oak** tại Trạm Nghiên Cứu Đông Route 2 — đi xuyên Hang Diglett + `BFS-01 Cut`, yêu cầu đăng ký tối thiểu **10 loài Pokédex** + **Boulder Badge** từ Gym 1 Pewter `MQ-04`) | Pokémon Hệ `Electric` / `Fire` / `Psychic` / `Fairy` hoặc phát sáng sinh học (*Pikachu, Raichu, Jolteon, Magnemite, Starmie, Abra, Alakazam, Clefairy, Clefable, Gardevoir, Voltorb, Ninetales*) | Thắp sáng 100% tầm nhìn trong **Đường Hầm Đá Rock Tunnel (`MQ-10`)**, Seafoam B2F (`SQ-21`), Power Plant Sub-Core (`SQ-23`), Lost Cave (`SQ-25`) và Hang Cerulean (`MQ-30`). **Tier 2** tại Silph Co. phát xung ánh sáng hiện rõ Vật phẩm Ẩn và lối lấy `TM40 Rock Slide`. |
| `BFS-03` | **Rock Smash (Đập Đá Ẩn)** | **Rock Smash (Đập Đá)** [Fighting • Vật Lý • Pow 40 • Acc 100% • PP 15] | `MQ-05` (Nhận **Búa Phá Đá Đồng Hành** từ Nhóm Thợ Mỏ / Nhà Khảo Cổ tại Cổng Tây **Mt. Moon** + yêu cầu **Boulder Badge** từ Gym 1 Pewter `MQ-04`; nâng cấp **Tier 2 phá đá magma** tại Suối Nước Nóng **Ember Spa One Island** `MQ-25`) | Pokémon Hệ `Fighting` / `Rock` / `Ground` / `Steel` có móng/búa đập cứng (*Geodude, Onix, Steelix, Machop, Machamp, Primeape, Hitmonlee, Hitmonchan, Golem, Rhydon, Rhyperior, Sandslash, Scizor, Kleavor, Lucario*) | Đập vỡ tảng đá nứt mở đường tắt, lấy `TM40 Rock Slide` (Rock Tunnel), `TM44 Earth Power` (Hang Diglett), `TM50 Heat Wave` (Pokémon Mansion B1F); phá đá magma Mt. Ember (`MQ-25`), khai quật Hóa thạch Cổ (`SQ-13`), Đá Tiến Hóa, `Black Augurite` (`SQ-19`) và Hợp Kim Thiên Thạch (`SQ-26`). |
| `BFS-04` | **Fly (Bay Nhanh / Dịch Chuyển Bầu Trời)** | **Fly (Bay Lượn)** [Flying • Vật Lý • Pow 90 • Acc 95% • PP 15] | `MQ-13` (Dùng `BFS-01 Cut` mở lối bí mật phía Bắc chốt gác **Route 16** Tây Celadon gặp **Nữ Phi Công Ẩn Danh** + yêu cầu **Thunder Badge** từ Gym 3 Vermilion `MQ-09`) | Pokémon Hệ `Flying` hoặc Hệ `Dragon` có cánh đủ kích thước (*Pidgeot, Fearow, Charizard, Crobat, Aerodactyl, Dragonite, Zapdos, Articuno, Moltres, Dragapult*) | Mở khóa **Dịch chuyển nhanh (Fast Travel)** tức thì tới mọi Thành phố, Trung tâm Pokémon, Quần đảo Sevii & Cổng Raid đã kích hoạt. Nâng cấp **Tier 2** tại Silph Co. mở các Đỉnh Vách Núi Độc Quyền như **Đỉnh Gió Hú Route 23** (`TM45 Air Slash`) và **Đảo Giao Thoa Navel & Birth Sanctuary (`SQ-28`)**. |
| `BFS-05` | **Surf (Lướt Sóng)** | **Surf (Lướt Sóng)** [Water • Đặc Biệt • Pow 90 • Acc 100% • PP 15] | `MQ-14` (Chinh phục **Ngôi Nhà Bí Mật — Secret House** tận cùng Khu vực 3 Vườn Safari Fuchsia + yêu cầu **Soul Badge** từ Gym 5 Fuchsia Koga `MQ-14`) | Pokémon Hệ `Water` đủ lớn chở người hoặc loài bơi lội đặc biệt (*Lapras, Blastoise, Gyarados, Vaporeon, Poliwrath, Slowbro, Kingdra, Snorlax, Dragonite, Nidoking, Kangaskhan, Greninja*) | Vượt toàn bộ vùng biển sông Kanto (Route 19–21 tới Seafoam Islands `SQ-21` và Cinnabar `MQ-18`), Power Plant (`SQ-14`, `SQ-23`), Đầm lầy Safari lấy `TM46 Poison Jab`, Quần đảo Sevii (`MQ-25`–`MQ-29`) và Hang Cerulean (`MQ-30`). |
| `BFS-06` | **Strength (Đẩy Đá Khổng Lồ)** | **Strength (Sức Mạnh Đẩy Đá)** [Normal • Vật Lý • Pow 80 • Acc 100% • PP 15] | `SQ-12` (Tìm **Hàm Răng Giả Vàng — Gold Teeth** trong Vườn Safari Area 3 trả lại cho Quản giáo Fuchsia + yêu cầu **Rainbow Badge** từ Gym 4 Celadon `MQ-12`) | Pokémon Hệ `Fighting` / `Rock` / `Ground` / `Steel` hoặc chỉ số `ATK ≥ 90` (*Machamp, Golem, Snorlax, Rhydon, Rhyperior, Steelix, Tyranitar, Kangaskhan, Dragonite, Metagross, Annihilape*) | Đẩy các tảng đá lớn xuống công tắc giải đố tại **Đảo Seafoam (`SQ-21`)**, **Đường Chiến Thắng Victory Road (`MQ-21`, lấy `TM42 Iron Head`, `SQ-27`)**, **Dinh Thự Pokémon Cinnabar (`MQ-18`, lấy `TM50 Heat Wave`)**, Mt. Ember (`MQ-25`), Mt. Moon Crater Core (`SQ-26`), Tanoby Key (`MQ-29`) và Hang Cerulean (`MQ-30`). |
| `BFS-07` | **Waterfall (Vượt Thác)** | **Waterfall (Vượt Thác)** [Water • Vật Lý • Pow 80 • Acc 100% • PP 15] | **Mở nhánh Kanto Tier 1 tại `MQ-21`** (Đánh bại đội canh gác Đền Rồng tại **Thác Bạc Route 22–23** trước Victory Road + yêu cầu **Earth Badge** từ Gym 8 Viridian `MQ-20`) & **Nâng cấp Tier 2 Mastery tại `MQ-27`** (Tái hợp Thiên Vương Lorelei tại **Icefall Cave Four Island**, Sevii — khớp 100% `01` Mục 1.5 & `07` Phần 3!) | Pokémon Hệ `Water` bơi ngược dòng mạnh mẽ (*Gyarados, Blastoise, Lapras, Kingdra, Poliwrath, Seaking, Kabutops, Golduck, Greninja, Dragonite*) | Leo ngược thác dựng đứng tới **Mật thất Đỉnh Thác Victory Road** (`MQ-23` lấy `TM48 Dragon Claw` & Động Rồng `SQ-27`), **Hang Cerulean B1F** (`MQ-30` lấy `TM47 Leech Life` & lối vào Mewtwo), Icefall Cave (`MQ-27`), nhánh kho báu Seafoam (`SQ-21`) và Đền Thờ Sóng Ba Động (`SQ-28`). |
| `BFS-08` | **Dive & Whirlpool (Lặn Sâu & Phá Xoáy Nước)** | **Dive (Lặn Sâu)** [Water • Vật Lý • Pow 80 • Acc 100% • PP 10] | **Nhánh Dive mở sớm tại `MQ-19`** (Viện Hải Dương Học Cinnabar + yêu cầu **Volcano Badge** Gym 7 Cinnabar) & **Hoàn thiện Dive + Whirlpool tại `MQ-26` / `SQ-24`** (Giải cứu Lostelle Berry Forest & thực chiến Tanoby Trench, Sevii — khớp 100% `01` Mục 1.5 & `07` Phần 3!). *(Riêng `Dig` là Sách Truyền Chiêu #15 tại `MQ-06`, tách hoàn toàn khỏi 8 mã `BFS` chính thức nhưng vẫn mở tiện ích thoát hang & đào tường đất Hang Diglett `SQ-15`.)* | Pokémon Hệ `Water` / `Dragon` lặn sâu & chịu áp suất đại dương (*Kingdra, Lapras, Blastoise, Dewgong, Cloyster, Tentacruel, Vaporeon, Omastar, Starmie*) | Phá xoáy nước lớn (**`Whirlpool`** [Water • Đặc Biệt • Pow 35 • Acc 85% • PP 15]) và lặn sâu xuống **Đền Đá Ngầm Eo biển Route 19–20** (`TM43 Scald`), **Rãnh Đáy Biển Seafoam** (`TM49 Icy Wind`), **Rãnh Biển Tanoby Trench (`SQ-24`)** cùng cổng ngầm dẫn vào **Đền Thờ Sóng Ba Động (`SQ-28`)**. |

> [!NOTE]
> **Phân định vai trò của `Dig` (Đồng bộ `01` Mục 1.5 & `07` Phần 3):** Khác với 8 Kỹ năng Địa hình Đồng hành `BFS-01` → `BFS-08`, **`Dig`** là **Sách Truyền Chiêu #15 (`Move Tutor Scroll`)** thu hồi từ tên trộm Team Rocket tại Cerulean City trong **`MQ-06`** *(còn `TM28` là `Taunt` nhận tại `MQ-05`)*. Khi có Pokémon trong đội học chiêu `Dig`, người chơi vẫn kích hoạt được tiện ích thoát hang tức thì (không tốn Escape Rope) và đào tường đất nứt Khoang Ngầm Hang Diglett (`SQ-15` lấy `TM44 Earth Power`), nhưng `Dig` **tách hoàn toàn khỏi 8 mã `BFS` chính thức**.

### 0.3 Hệ Thống 18 Bộ Trang Phục Hệ, 6 Bộ Đặc Biệt & Lộ Trình Chế Tạo (Đồng Bộ 100% `03` Phần 4)
Xuyên suốt các Nhiệm vụ Chính (`MQ`), Nhiệm vụ Phụ (`SQ`), Nghiên cứu (`RQ`) và Sự kiện (`WE`), người chơi thu thập nguyên liệu và công thức chế tạo **18 Bộ Trang Phục Hệ chuẩn** + **6 Bộ Ngoại Hình Ảo Hóa & Đặc Quyền Đặc Biệt** khớp tuyệt đối 100% với `03_types_and_elemental_gear.md` Phần 4 (`Mục 4.1`, `4.1B`, `4.2`, `4.3`). *(Đồng bộ nguyên văn 100% cả 18 Bộ Trang phục Hệ, 4 slot chuẩn & 6 Bộ Đặc Biệt trên toàn bộ 7 module `01` → `07`.)*
- **4 Vị Trí Trang Bị Chuẩn (`03` Phần 4.1)**: Mỗi bộ gồm đúng 4 slot: **Mũ/Đầu (`HEAD`)**, **Áo/Giáp (`BODY`)**, **Quần/Giày (`LEGS_BOOTS`)**, và **Phụ kiện/Áo choàng (`ACCESSORY_CLOAK`)**.
- **Biên Độ Chỉ Số `Bonus_gear` & Kiến Trúc 2 Tầng Trang Bị (`03` Phần 4.1–4.2)**:
  - **Tầng Chức Năng**: **Set Bonus 2 Món (Tier I)** tăng **`+15%`–`+20%` tỷ lệ bắt (`Bonus_gear = 1.15x–1.20x`)** đúng Hệ (`Normal` = `+15%`, 16 Hệ nguyên tố = `+18%`, `Bug` = `+20%`) kèm tiện ích khám phá đặc thù; **Set Bonus 4 Món (Tier II–IV)** mở khóa miễn nhiễm môi trường, Bí cảnh Nguyên tố sâu, **`+25%` xác suất gặp Hidden Ability** và **`+1` lượt roll Biến thể Hiếm** (giữ nguyên trần `1.15x–1.20x`). Hỗ trợ phối linh hoạt `2+2` hoặc `4/4`.
  - **Tầng Ngoại Hình (`Wardrobe Transmog`)**: Tự do mặc ngoại hình Red/Leaf (`MQ-24`), Lễ Phục Đại Sư 18 Hệ (`SQ-28`), Lễ Phục Giáo Sư (`RQ-08`/`RQ-10`), Lễ Phục Mew (`MQ-32`), Quán Quân Tháp Bí Cảnh (`WE-12`), hoặc bất kỳ bộ hệ nào đã mở khóa kèm nhuộm 3 kênh màu miễn phí tại Pokémon Center.
- **Nguyên tắc cân bằng tuyệt đối (Zero Pay-to-Win Firewall)**: Toàn bộ chỉ số & Set Bonus PvE của cả 18 Bộ Hệ lẫn 6 Bộ Đặc Biệt **CHỈ HOẠT ĐỘNG trong PvE & Khám phá Thế giới Mở**, và **TỰ ĐỘNG TẮT 100% CHỈ SỐ (chỉ giữ ngoại hình thẩm mỹ) trong Đấu Trường PvP Xếp Hạng (`WE-09`) và Chiếm Lĩnh Hội Quán Bang Hội (`WE-10`)**.

#### Bảng 0.3A: Danh Mục Đầy Đủ 18 Bộ Trang Phục Hệ (Khớp 100% `03` Mục 4.1)

| # | Hệ (Type) | Tên Bộ Trang Phục Chuẩn (`03`) & 4 Món Trang Bị (`Head / Body / Legs & Boots / Accessory & Cloak`) | Nguồn Nhiệm Vụ Mở Khóa | Set Bonus 2 Món (PvE — Tắt 100% PvP) | Set Bonus 4 Món (Miễn Nhiễm Môi Trường, Mở Bí Cảnh & `+25%` Hidden Ability) |
|---:|---|---|---|---|---|
| 1 | **Normal (Thường)** | **Bộ Lữ Khách Nguyên Bản** (*Wanderer's Classic Attire*) — Mũ Lưỡi Trai Khởi Hành • Áo Khoác Vải Bố Kanto • Quần Túi Hộp & Giày Chạy Bộ Đệm Khí • Khăn Choàng Đa Năng & Ba Lô Dã Ngoại | `MQ-01, SQ-01, SQ-08, SQ-09, MQ-24, RQ-02, RQ-04, Raid 4★ Snorlax/Blissey` | `+15%` tỷ lệ bắt (`1.15x`) Hệ Normal; `+15%` EXP Normal; `-20%` thể lực chạy | Mở **Thảo Nguyên Tinh Khiết**; `+20%` rơi đồ Pickup; `+25%` Hidden Ability & `+1` roll Alpha/Shiny |
| 2 | **Fire (Lửa)** | **Bộ Tiên Phong Dung Nham** (*Pyroclast Vanguard Suit*) — Mũ Kính Bảo Hộ Chống Khói Tro • Áo Giáp Dệt Sợi Bazan Cách Nhiệt • Quần Bọc Hợp Kim & Ủng Đi Tro Nóng • Áo Choàng Tro Tàn Phát Quang | `MQ-18, MQ-19 (Blaine), MQ-25, SQ-22, WE-02 (Moltres)` | `+18%` tỷ lệ bắt (`1.18x`) Hệ Fire; `+20%` tốc độ ấp trứng với Flame Body; `+15%` quặng núi lửa | Miễn nhiễm **Sốc Nhiệt & Bỏng Môi Trường**; mở **Lõi Hỏa Diệm**; `+25%` HA & `+1` roll dưới Nắng Gắt |
| 3 | **Water (Nước)** | **Bộ Kình Ngư Triều Dâng** (*Tidecaller Diver Regalia*) — Mặt Nạ Dưỡng Khí Áp Suất Cao • Áo Lặn Vảy Lam Kháng Áp • Quần Lặn Khí Động & Chân Vịt Cơ Khí • Áo Choàng Sóng Bạc Tỏa Sương | `MQ-07 (Misty), SQ-03, SQ-06, SQ-11, SQ-24, WE-05` | `+18%` tỷ lệ bắt (`1.18x`) Hệ Water; `+25%` tốc độ Surf; `+20%` cá hiếm Super Rod | Miễn nhiễm **Áp Suất Đáy Biển & Hết Dưỡng Khí**; mở **Rãnh Biển Seafoam**; `+25%` HA & `+1` roll dưới Mưa/Nước sâu |
| 4 | **Grass (Cỏ)** | **Bộ Hiền Giả Rừng Xanh** (*Verdant Botanist Vestments*) — Mũ Lá Rừng Đan Dây Leo • Áo Choàng Thân Mộc Bện Thảo Dược • Quần Rừng Chống Gai & Ủng Rễ Cây • Đai Bình Thu Thập Bào Tử & Hoa Tươi | `MQ-08, MQ-12 (Erika), MQ-26, RQ-03, SQ-19` | `+18%` tỷ lệ bắt (`1.18x`) Hệ Grass; ×2 sản lượng Berry & thảo dược; `-50%` tầm phát hiện trong cỏ cao | Miễn nhiễm **Mê Cung Gai Độc & Bào Tử Gây Mê**; mở **Thánh Địa Cổ Mộc**; `+25%` HA & `+1` roll trên Thảo Trường |
| 5 | **Electric (Điện)** | **Bộ Kỹ Sư Xung Điện** (*Voltstrike Engineer Rig*) — Tai Nghe Cách Điện & Kính Đo Tần Số • Áo Giáp Cao Su Tổng Hợp Dẫn Tụ • Quần Nối Đất & Giày Chống Tĩnh Điện • Cuộn Cảm Tesla Sau Lưng | `MQ-03, MQ-09 (Lt. Surge), MQ-28, SQ-04, SQ-14, SQ-15, SQ-23, WE-02/05` | `+18%` tỷ lệ bắt (`1.18x`) Hệ Electric; `+20%` tốc độ chạy/xe đạp điện; `-20%` cooldown Radar | Miễn nhiễm **Từ Trường Nhiễu Loạn & Sét Môi Trường**; mở **Lò Phản Ứng Cao Thế**; `+25%` HA & `+1` roll trong giông sét |
| 6 | **Ice (Băng)** | **Bộ Hộ Vệ Băng Hà** (*Glacier Warden Parka*) — Mũ Trùm Lông Tuyết & Kính Chống Chói Băng • Áo Khoác Giữ Nhiệt Lõi Pha Lê • Quần Lót Nỉ & Giày Đinh Bám Băng • Khăn Choàng Tuyết Kết Tinh | `SQ-11, MQ-22 (Lorelei), MQ-27, SQ-21, WE-02/08` | `+18%` tỷ lệ bắt (`1.18x`) Hệ Ice; chống trượt 100% sàn băng; `+20%` tầm nhìn Bão Tuyết | Miễn nhiễm **Cóng Lạnh (Hypothermia)**; mở **Đỉnh Băng Phong Ấn**; `+25%` HA & `+1` roll khi tuyết rơi |
| 7 | **Fighting (Giác Đấu)** | **Bộ Võ Sư Cực Đạo** (*Grandmaster Dojo Gi*) — Băng Đô Ý Chí Bất Khuất • Võ Phục Khâu Sợi Cương Thiết • Quần Võ Rộng & Giày Vải Đế Bám • Đai Lưng Bậc Thầy & Băng Quấn Tay Hào Khí | `SQ-10 (Fighting Dojo), MQ-21, MQ-22 (Bruno), SQ-20` | `+18%` tỷ lệ bắt (`1.18x`) Hệ Fighting; `+20%` điểm EV tập luyện PvE; `+50%` tốc độ Rock Smash | Miễn nhiễm **Kiệt Sức Địa Hình Dốc Đứng**; mở **Đỉnh Thử Thách Chiến Thần**; `+25%` HA & `+1` roll Alpha/Shiny |
| 8 | **Poison (Độc)** | **Bộ Giả Kim Độc Vụ** (*Venom Alchemist Shroud*) — Mặt Nạ Lọc Khí Độc Mỏ Hạc • Áo Choàng Da Kháng Ăn Mòn • Quần Bọc Màng Chống Thấm & Ủng Đầm Lầy • Giá Ống Nghiệm Huyết Thanh & Khăn Phủ Vai | `MQ-14 (Koga), WE-03 (Mega Gengar), WE-11 (Rocket Siege)` | `+18%` tỷ lệ bắt (`1.18x`) Hệ Poison; giảm `50%` độc tố bản đồ; `+25%` chế thuốc giải/hồi máu phụ | Miễn nhiễm **Đầm Lầy Axit & Khí Độc Hầm Mỏ**; mở **Hầm Cống Cổ Fuchsia**; `+25%` HA & `+1` roll tại đầm lầy |
| 9 | **Ground (Đất)** | **Bộ Du Mục Sa Mạc** (*Duneshatter Nomad Armor*) — Khăn Trùm Chống Cát & Kính Bão Sa Mạc • Áo Giáp Da Thằn Lằn Đất Khô • Quần Đệm Đầu Gối & Ủng Đi Cát Lún • Áo Choàng Cát Vàng & Xẻng Dò Hóa Thạch | `MQ-06, SQ-07, SQ-12, SQ-15, MQ-20 (Giovanni), SQ-27, WE-07` | `+18%` tỷ lệ bắt (`1.18x`) Hệ Ground; Itemfinder thụ động bán kính 15m; `+20%` đào Hóa thạch & Mảnh Sao | Miễn nhiễm **Cát Lún & Giảm Tầm Nhìn Bão Cát**; mở **Địa Cung Hầm Mỏ Diglett Sâu**; `+25%` HA & `+1` roll trong bão cát |
| 10 | **Flying (Bay)** | **Bộ Không Kỵ Trường Phong** (*Skyward Aviator Harness*) — Mũ Phi Công Cánh Gió & Kính Lọc Mây • Áo Khoác Phi Công Siêu Nhẹ Khí Động • Quần Dây Đai Dù & Giày Đệm Đáp Đất • Cánh Lượn Cơ Học Lông Vũ | `MQ-02, SQ-05, MQ-15, WE-02, WE-04 (Dragonite)` | `+18%` tỷ lệ bắt (`1.18x`) Hệ Flying; `+25%` tầm lượn trên cao; giảm `50%` thời gian chờ dịch chuyển Fly | Miễn nhiễm **Gió Giật Đỉnh Núi & Áp Suất Tầng Mây**; mở **Đảo Nổi Tầng Không**; `+25%` HA & `+1` roll trên đỉnh núi |
| 11 | **Psychic (Tâm Linh)** | **Bộ Tiên Tri Tinh Tú** (*Astral Seer Robes*) — Vương Miện Cảm Ứng Niệm Lực • Trường Bào Dệt Chữ Cổ Siêu Linh • Quần Lụa Không Trọng Lực & Giày Niệm Khí • Vòng Hào Quang Phù Chú Xoay Sau Lưng | `SQ-04, MQ-17 (Sabrina), SQ-18, SQ-26, MQ-30, MQ-31, WE-01/08` | `+18%` tỷ lệ bắt (`1.18x`) Hệ Psychic; **Thấu Thị PvE** hiển thị trước Nature & dấu hiệu IV cao hệ Psychic | Miễn nhiễm **Mê Cung Dịch Chuyển Ảo Giác**; mở **Phòng Thí Nghiệm Hư Không Cerulean Cave**; `+25%` HA & `+1` roll |
| 12 | **Bug (Côn Trùng)** | **Bộ Thợ Săn Giáp Trùng** (*Chitin Tracker Carapace*) — Mũ Kính Đa Giác Phóng Đại • Áo Giáp Nhẹ Phủ Vỏ Kitin • Quần Trèo Cây & Giày Móc Bám Thân Gỗ • Vợt Lưới Năng Lượng & Hộp Đựng Mật Hoa | `MQ-03, RQ-03, SQ-19 (Giải Bắt Bọ & Rừng Sâu Viridian)` | `+20%` tỷ lệ bắt (`1.20x`) Hệ Bug; ×2 thời lượng Mật Hoa (Honey); `+20%` tốc độ Bug-Catching Contest | Miễn nhiễm **Tơ Nhện Trói Chân & Phấn Gây Ngứa**; mở **Tổ Kén Cổ Đại Rừng Viridian**; `+25%` HA & `+1` roll trong rừng |
| 13 | **Rock (Đá)** | **Bộ Thợ Mỏ Cự Thạch** (*Monolith Excavator Suit*) — Mũ Bảo Hộ Đèn Pha Khoáng Thạch • Áo Giáp Phiến Đá Hoa Cương Siêu Bền • Quần Bảo Hộ Hầm Mỏ & Ủng Mũi Đá • Ba Lô Khoan Khai Thác & Đai Búa Địa Chất | `MQ-04 (Brock), MQ-05, SQ-02, SQ-13, MQ-21, MQ-29, SQ-27, RQ-03, WE-07` | `+18%` tỷ lệ bắt (`1.18x`) Hệ Rock; `+30%` sản lượng khoáng thạch, Đá Tiến Hóa & Hóa thạch khi đập đá | Miễn nhiễm **Sập Đá Hầm Mỏ & Mảnh Vỡ Bão Đá**; mở **Mỏ Pha Lê Ngầm Mt. Moon**; `+25%` HA & `+1` roll trong hang đá |
| 14 | **Ghost (Ma)** | **Bộ Linh Mục U Ảnh** (*Phantom Medium Haori*) — Mặt Nạ Hồ Ly Linh Giới & Mũ Trùm Tím • Áo Haori Bóng Đêm Thêu Lửa Ma Trơi • Quần Lụa Âm Ảnh & Giày Không Tiếng Động • Đèn Lồng Linh Hồn Dẫn Lối | `MQ-10, MQ-13, SQ-07, SQ-20, WE-03, WE-06` | `+18%` tỷ lệ bắt (`1.18x`) Hệ Ghost; xua sương mù bán kính 25m ban đêm; `+20%` tỷ lệ gặp Ghost sau `20:00` | Miễn nhiễm **Lời Nguyền Hoảng Sợ & Sương Mù Hút Hồn**; mở **Tầng Ẩn Cõi U Minh**; `+25%` HA & `+1` roll ban đêm/Sương Mù |
| 15 | **Dragon (Rồng)** | **Bộ Long Kỵ Hoàng Gia** (*Draconic Sovereign Mantle*) — Mũ Chiến Giáp Sừng Rồng • Chiến Giáp Vảy Rồng Cổ Đại • Quần Giáp Kỵ Sĩ & Ủng Vuốt Rồng • Áo Choàng Đỏ Thẫm Biểu Tượng Nhà Vô Địch | `MQ-23 (Lance), MQ-29, SQ-24, SQ-27, WE-04` | `+18%` tỷ lệ bắt (`1.18x`) Hệ Dragon; `+20%` EXP thực chiến PvE cho nhóm tăng trưởng chậm (*Dratini, Garchomp, Dragapult*) | Miễn nhiễm **Áp Lực Long Uy (Draconic Pressure)**; mở **Thánh Điện Hang Rồng**; `+25%` HA & `+1` roll Alpha/Shiny |
| 16 | **Dark (Bóng Tối)** | **Bộ Dạ Hành Ám Ảnh** (*Nightstalker Umbra Gear*) — Mũ Trùm Bóng Tối & Kính Nhìn Đêm • Áo Khoác Da Đen Hấp Thụ Ánh Sáng • Quần Tác Chiến Linh Hoạt & Ủng Đệm Đế Mềm • Khăn Quấn Mặt & Áo Choàng Trăng Khuyết | `MQ-11 (Rocket Hideout), SQ-25, WE-06, WE-11` | `+18%` tỷ lệ bắt (`1.18x`) Hệ Dark; `+20%` tốc độ chạy ban đêm (`20:00–05:59`); giảm `60%` cảnh giác Back Strike | Miễn nhiễm **Bóng Tối Tuyệt Đối & Bẫy Đột Kích Ban Đêm**; mở **Chợ Đêm & Hẻm Núi Nguyệt Thực**; `+25%` HA & `+1` roll ban đêm |
| 17 | **Steel (Thép)** | **Bộ Thiết Giáp Đúc Lò** (*Aegis Forgemaster Plate*) — Mũ Giáp Thép Titan Kính Thẳng • Giáp Ngực Hợp Kim Cường Độ Cao • Quần Đai Cơ Khí & Ủng Khóa Từ Tính • Khiên Năng Lượng Gắn Vai & Áo Choàng Lưới Thép | `MQ-08, MQ-16 (Silph Co.), MQ-28, SQ-23, SQ-26, WE-07/11` | `+18%` tỷ lệ bắt (`1.18x`) Hệ Steel; giảm `20%` nguyên liệu chế Poké Ball đặc biệt (Heavy/Timer Ball) & nâng cấp Lò Rèn | Miễn nhiễm **Từ Trường Kéo Nặng & Bụi Kim Loại Sắc Nhọn**; mở **Pháo Đài Công Xưởng Cổ Đại**; `+25%` HA & `+1` roll |
| 18 | **Fairy (Tiên)** | **Bộ Nguyệt Hoa Yêu Tinh** (*Moonblossom Enchanter Attire*) — Vòng Hoa Ánh Trăng Rung Chuông • Áo Choàng Lụa Ánh Xà Cừ • Quần/Váy Dệt Bụi Tiên & Giày Dải Ruy-Băng • Cánh Bướm Ánh Sáng & Dải Lụa Mơ Màng | `MQ-05 (Mt. Moon), MQ-26, SQ-16, SQ-17, SQ-18, SQ-25, WE-06/08` | `+18%` tỷ lệ bắt (`1.18x`) Hệ Fairy; `+30%` tốc độ tăng Độ Thân Thiết (Friendship/Affection) toàn đội | Miễn nhiễm **Bụi Mê Hoặc & Ảo Ảnh Rừng Tiên**; mở **Khu Vườn Ánh Trăng Mt. Moon**; `+25%` HA & `+1` roll |

#### Bảng 0.3B: Danh Mục 6 Bộ Ngoại Hình Ảo Hóa (`Transmog`) & Đặc Quyền Đặc Biệt (Khớp 100% `03` Mục 4.1B)

| # | Tên Bộ Ngoại Hình Ảo Hóa & Đặc Quyền (`03` Mục 4.1B) | Nguồn Mở Khóa Chính Thức (`01` & `02`) | Vai Trò Ngoại Hình (`Transmog`) & Đặc Quyền PvE Độc Quyền | PvP (`WE-09`) & GvG (`WE-10`) |
|---:|---|---|---|---:|
| 1 | **Trang Phục Huyền Thoại Red / Leaf** (*Hall of Fame Classic Outfit*) | `MQ-24` (Ghi danh Hall of Fame Indigo Plateau — khớp `01` Mục 2.2 & `03` Mục 4.1B) | Ngoại hình Ảo hóa (`Transmog`) biểu tượng vinh danh Nhà Vô Địch Kanto kèm Danh hiệu `Kanto Champion`. | **0% (Chỉ ngoại hình)** |
| 2 | **Bộ Lễ Phục Đại Sư 18 Hệ** (*Prismatic 18-Type Master Attire*) | `SQ-28` (*Đền Thờ Sóng Ba Động Navel & Birth Sanctuary* — Đại Sư Riley) | Ngoại hình Ảo hóa Tối Thượng (`Transmog`): tự động đổi hiệu ứng **Hào quang 18 màu** theo đúng Bộ Trang phục Hệ đang mặc ở Tầng Chức Năng; tặng kèm `2× Huy Chương Raid 6★` nâng cấp Tier IV Masterwork & `3× Phiếu Đổi Bản Vẽ`. | **0% (Chỉ ngoại hình)** |
| 3 | **Bộ Áo Blouse Giáo Sư Kanto** (*Professor's Lab Coat Set*) | `RQ-08` (*Viện Sĩ Kanto* — `150/150` loài Kanto Pokédex) | Ngoại hình Ảo hóa Độc Quyền (`Transmog` đủ 4 vị trí: *Mũ/Kính, Áo Blouse, Quần/Giày Lab, Phụ kiện Sổ Tay*) + Đặc quyền Tài khoản **`+15%` Điểm Nghiên Cứu** trên mọi hoạt động Pokédex. | **0% (Chỉ ngoại hình)** |
| 4 | **Lễ Phục Giáo Sư Huyền Thoại** (*Mythic Professor Regalia*) | `RQ-10` (*Giáo Sư Huyền Thoại* — `180/181` loài + thắng Giao hữu Giáo sư Oak) | Ngoại hình Ảo hóa Đỉnh Cao (`Transmog`) + Đặc quyền Tài khoản **`+20%` Điểm Nghiên Cứu**, hào quang vàng Giáo Sư tại Kênh Thế Giới, giảm `30%` phí Phòng Lab Oak VIP (Nature Mint & Bottle Cap) + `3× Huy Chương Raid 6★`. | **0% (Chỉ ngoại hình)** |
| 5 | **Bộ Lễ Phục Khởi Nguyên Mew** (*Genesis Mythic Attire*) | `MQ-32` (*Hành Trình Tới Đảo Xa Faraway Island & Thủy Tổ Mew*) | Ngoại hình Ảo hóa Độc Quyền (`Transmog`) vinh danh Thủy Tổ Mew + tặng kèm `3× Huy Chương Raid 6★ Đa Hệ` nâng cấp bất kỳ bộ nào trong 18 Bộ Trang phục Hệ lên Tier IV Masterwork. | **0% (Chỉ ngoại hình)** |
| 6 | **Bộ Trang Phục Quán Quân Tháp Bí Cảnh** (*Tower Sovereign Regalia*) | `WE-12` (Xếp **Top 100 Tầng Vô Tận** mùa giải *Indigo Battle Tower Co-op*) | Ngoại hình Ảo hóa (`Transmog`) + Đặc quyền **`+15%` điểm Battle Points (BP)** nhận được trong mọi trận Tháp Bí Cảnh `WE-12` + Khung Avatar Kim Cương. | **0% (Chỉ ngoại hình)** |

*(Ngoài 6 Bộ Đặc Biệt trên, chuỗi Nghiên cứu còn mở khóa 2 món Ngoại hình Ảo hóa lẻ thuần thẩm mỹ gồm `Mũ Thực Địa Oak` từ `RQ-02` và `Áo Khoác Thám Hiểm Dị Biến` từ `RQ-06` — lưu trực tiếp trong Wardrobe Transmog và luôn tắt `100%` chỉ số trong PvP/GvG.)*

#### Bảng 0.3C: Lộ Trình Chế Tạo & Nâng Cấp Trang Phục Hệ Từ Nguyên Liệu Thực Tế (Tier I → Tier IV — Khớp 100% `03` Mục 4.3)

| Bậc Nâng Cấp (Tier) | Nguyên Liệu Chế Tạo & Nâng Cấp Chuẩn (`03` Phần 4.3) | Quyền Lợi PvE & Thẩm Mỹ Mở Khóa | Hiệu Lực Trong PvP Rank (`WE-09`) & GvG (`WE-10`) |
|---|---|---|---:|
| **Tier I — Khởi Nguyên (Standard)** | `15× Mảnh Tinh Thể Hệ` (từ Nhiệm vụ Chính `MQ-01`–`MQ-20`, `SQ-01`–`SQ-18`, quái hoang dã đúng hệ) + `5.000 ₽` + Bản vẽ cơ bản | Mở khóa 4 món cơ bản & kích hoạt **Set Bonus 2 Món (`+15%–20%` tỷ lệ bắt đúng hệ & tiện ích khám phá PvE)** | **0% (Chỉ giữ ngoại hình Transmog)** |
| **Tier II — Tinh Chế (Refined)** | `25× Mảnh Tinh Thể Hệ` + `3× Lõi Nguyên Tố` (từ `MQ-21`–`MQ-29`, `SQ-19`–`SQ-27`, `RQ-04`, `RQ-06`, Sự kiện Thời tiết `WE-05`–`WE-08`, GvG `WE-10`, Phòng thủ `WE-11`) + `15.000 ₽` | Hoàn thiện **Set Bonus 4 Món** (Miễn nhiễm môi trường đặc thù, mở cửa Bí cảnh Nguyên tố sâu, **`+25%` xác suất Hidden Ability**, `+1` roll Biến thể Hiếm) | **0% (Chỉ giữ ngoại hình Transmog)** |
| **Tier III — Sử Thi (Epic)** | `40× Mảnh Tinh Thể Hệ` + `5× Lõi Nguyên Tố` + `2× Dấu Ấn Boss Raid 5★` (từ Co-op Raid 4★–5★ `TM51`–`TM60` & `WE-01`–`WE-04`) + `40.000 ₽` | Mở rộng phạm vi `Alpha Radar` / Itemfinder `+25%`, giảm `-20%` thời gian hồi điểm khai thác tài nguyên sinh cảnh, mở **Kênh Nhuộm Ánh Kim** | **0% (Chỉ giữ ngoại hình Transmog)** |
| **Tier IV — Tuyệt Tác (Masterwork)** | `60× Mảnh Tinh Thể Hệ` + `8× Lõi Nguyên Tố` + `3× Huy Chương Raid 6★` (từ Weekly Raid `WE-01`–`WE-04`, `MQ-32`, `SQ-28`, `RQ-09`–`RQ-10`) + `100.000 ₽` | Mở **Hào Quang Nguyên Tố (Elemental Aura VFX)** quanh Huấn luyện viên, hiệu ứng ném Poké Ball độc quyền theo hệ & danh hiệu *Bậc Thầy Hệ*, kèm cơ chế **Phiếu Đổi Bản Vẽ & Bảo Hiểm Pity sau 5 lượt Raid** | **0% (Chỉ giữ ngoại hình Transmog)** |

### 0.4 Hệ Thống 60 Đĩa Kỹ Thuật Chuẩn (`TM01` → `TM60`) & 35 Sách Truyền Chiêu (`Move Tutor Scrolls`)
Toàn bộ hệ thống Đĩa Kỹ Thuật (TM) xuyên suốt cả 7 module (`01` → `07`) được chuẩn hóa tuyệt đối thành duy nhất **60 TM Chuẩn tái sử dụng vô hạn (`TM01` → `TM60`)** và **35 Sách Truyền Chiêu (`Move Tutor Scrolls` #01 → #35)** theo đúng bảng chuẩn tại `07_moves_tms_and_abilities.md` Mục 2.1–2.3 — loại bỏ hoàn toàn mọi mã TM ngoài dải hay hậu tố chữ cái. Bảng 0.4A, 0.4B và 0.4C dưới đây tổng hợp đầy đủ 1-1 cả 60 TM Chuẩn lẫn trọn bộ 35 Sách Truyền Chiêu kèm nguồn mở khóa chính xác trong `02` và nguồn học dự phòng tại Sư Phụ Truyền Chiêu địa phương / Battle Tower BP Shop (`WE-12`):

#### Bảng 0.4A: Tổng Hợp 5 Nhóm Nguồn Mở Khóa 60 TM Chuẩn (`TM01` → `TM60`)

| Nhóm Nguồn Nhận (`07` Mục 2.1) | Dải Mã Chuẩn | Số Lượng | Danh Sách Mã TM & Chiêu Thức Chính Xác (`moves_database.json`) | Nguồn Mở Khóa Chính Xác Trong `02` (Đã Đối Soát 1-1) |
|---|---|---:|---|---|
| **1. Thưởng 8 Hội Quán Kanto** | `TM01` → `TM08` | `8` | `TM01` Rock Tomb, `TM02` Water Pulse, `TM03` Volt Switch, `TM04` Giga Drain, `TM05` Sludge Bomb, `TM06` Calm Mind, `TM07` Flamethrower, `TM08` Earthquake | `MQ-04`, `MQ-07`, `MQ-09`, `MQ-12`, `MQ-14` (Koga #5), `MQ-17` (Sabrina #6), `MQ-19` (`WE-02`), `MQ-20` |
| **2. Cửa Hàng Bách Hóa & Khu Trò Chơi Celadon** | `TM09` → `TM26` | `18` | `TM09` Protect, `TM10` Substitute, `TM11` Light Screen, `TM12` Reflect, `TM13` Sunny Day, `TM14` Rain Dance, `TM15` Sandstorm, `TM16` Snowscape, `TM17` Brick Break, `TM18` Aerial Ace, `TM19` Thunder Wave, `TM20` Will O Wisp, `TM21` Thunderbolt, `TM22` Ice Beam, `TM23` Shadow Ball, `TM24` Dark Pulse, `TM25` Energy Ball, `TM26` Dazzling Gleam | Bán bằng `₽`/Xu tại Celadon & thưởng sớm qua `MQ-08`, `MQ-11`, `MQ-13`, `MQ-15`, `MQ-22`, `MQ-23`, `MQ-25`, `MQ-27`, `MQ-28`, `MQ-31`, `SQ-16`, `SQ-18`, `SQ-22`, `RQ-02`, `RQ-04`, `WE-02`, `WE-03`, `WE-05`, `WE-07`, `WE-08` |
| **3. Phần Thưởng Nhiệm Vụ Chính & Phụ** | `TM27` → `TM38` | `12` | `TM27` False Swipe, `TM28` Taunt, `TM29` Roost, `TM30` Toxic, `TM31` Psychic, `TM32` Drain Punch, `TM33` Hex, `TM34` Flash Cannon, `TM35` Freeze Dry, `TM36` Dragon Pulse, `TM37` Play Rough, `TM38` X Scissor | `SQ-01`/`RQ-01` (`TM27`), `MQ-05` (`TM28`), `MQ-14`/`SQ-06` (`TM29`), `SQ-12` (`TM30`), `MQ-16` (`TM31`), `SQ-10` (`TM32`), `MQ-13` (`TM33`), `SQ-14`/`SQ-23` (`TM34`), `SQ-21` (`TM35`), `SQ-24`/`SQ-27` (`TM36`), `SQ-04`/`SQ-25` (`TM37`), `SQ-19` (`TM38`) |
| **4. Rương Bí Mật Địa Hình (`BFS-01` → `BFS-08`)** | `TM39` → `TM50` | `12` | `TM39` Bullet Seed, `TM40` Rock Slide, `TM41` Facade, `TM42` Iron Head, `TM43` Scald, `TM44` Earth Power, `TM45` Air Slash, `TM46` Poison Jab, `TM47` Leech Life, `TM48` Dragon Claw, `TM49` Icy Wind, `TM50` Heat Wave | `MQ-03` (`TM39`), `MQ-10`/`MQ-29` (`TM40`), `SQ-08` (`TM41`), `MQ-21`/`SQ-26` (`TM42`), `SQ-24` (`TM43`), `SQ-15`/`SQ-27` (`TM44`), `MQ-21` (`TM45`), `MQ-14`/`SQ-12` (`TM46`), `MQ-30` (`TM47`), `MQ-23` (`TM48`), `SQ-21`/`RQ-05` (`TM49`), `MQ-18`/`SQ-22` (`TM50`) |
| **5. Co-op Raid 4★–5★ & Battle Tower Endgame** | `TM51` → `TM60` | `10` | `TM51` Swords Dance, `TM52` Nasty Plot, `TM53` Stealth Rock, `TM54` U Turn, `TM55` Close Combat, `TM56` Body Press, `TM57` Trick Room, `TM58` Knock Off, `TM59` Draco Meteor, `TM60` Moonblast | `SQ-19` (`TM51`), `SQ-25`/`WE-03` (`TM52`), `SQ-13`/`WE-07` (`TM53`), `SQ-18`/`WE-06` (`TM54`), `SQ-20` (`TM55`), `SQ-23`/`SQ-26`/`WE-08` (`TM56`), `WE-12` (`TM57` — chuỗi 20 trận Đấu Đôi), `MQ-30`/`WE-11` (`TM58`), `WE-04` (`TM59`), `SQ-28` (`TM60`) |

#### Bảng 0.4B: Danh Mục Chi Tiết 60 TM Chuẩn (`TM01` → `TM60` — Đồng Bộ 100% `07` Mục 2.1)

| Mã TM Chuẩn | Nhóm Nguồn | Chiêu Thức (Anh / Việt) | Thông Số Chuẩn (`moves_database.json`) | Nguồn Mở Khóa Chính Xác Trong `02` |
|---|---|---|---|---|
| `TM01` | Gym #1 | **Rock Tomb** (Lăng Mộ Đá) | Rock (Đá) • Vật Lý • Pow 60 • Acc 95% • PP 15 | MQ-04 (Gym 1 Brock — Boulder Badge) |
| `TM02` | Gym #2 | **Water Pulse** (Sóng Xung Nước) | Water (Nước) • Đặc Biệt • Pow 60 • Acc 100% • PP 20 | MQ-07 (Gym 2 Misty — Cascade Badge) |
| `TM03` | Gym #3 | **Volt Switch** (Chuyển Mạch Điện) | Electric (Điện) • Đặc Biệt • Pow 70 • Acc 100% • PP 20 | MQ-09 (Gym 3 Lt. Surge — Thunder Badge; trao kèm Sách Truyền Chiêu #16 `Shock Wave`) |
| `TM04` | Gym #4 | **Giga Drain** (Hút Sinh Lực Cực Đại) | Grass (Cỏ) • Đặc Biệt • Pow 75 • Acc 100% • PP 10 | MQ-12 (Gym 4 Erika — Rainbow Badge) |
| `TM05` | Gym #5 | **Sludge Bomb** (Bom Bùn Độc) | Poison (Độc) • Đặc Biệt • Pow 90 • Acc 100% • PP 10 | MQ-14 (Gym 5 Koga Fuchsia — Soul Badge) |
| `TM06` | Gym #6 | **Calm Mind** (Tĩnh Tâm) | Psychic (Tâm Linh) • Trạng Thái • Pow — • Acc ∞ • PP 20 | MQ-17 (Gym 6 Sabrina Saffron — Marsh Badge) |
| `TM07` | Gym #7 | **Flamethrower** (Phun Lửa) | Fire (Lửa) • Đặc Biệt • Pow 90 • Acc 100% • PP 15 | MQ-19 (Gym 7 Blaine & WE-02 Moltres — trao kèm Sách Truyền Chiêu #01 `Fire Blast`) |
| `TM08` | Gym #8 | **Earthquake** (Động Đất) | Ground (Đất) • Vật Lý • Pow 100 • Acc 100% • PP 10 | MQ-20 (Gym 8 Giovanni — Earth Badge) |
| `TM09` | Celadon | **Protect** (Bảo Vệ) | Normal (Thường) • Trạng Thái • Pow — • Acc ∞ • PP 10 | Celadon Dept. Store 2F & RQ-04 |
| `TM10` | Celadon | **Substitute** (Thế Thân) | Normal (Thường) • Trạng Thái • Pow — • Acc ∞ • PP 10 | Celadon Dept. Store 2F & MQ-11 |
| `TM11` | Celadon | **Light Screen** (Màn Chắn Ánh Sáng) | Psychic (Tâm Linh) • Trạng Thái • Pow — • Acc ∞ • PP 30 | Celadon Dept. Store 2F & SQ-16 |
| `TM12` | Celadon | **Reflect** (Tường Phản Vật Lý) | Psychic (Tâm Linh) • Trạng Thái • Pow — • Acc ∞ • PP 20 | Celadon Dept. Store 2F & SQ-16 |
| `TM13` | Celadon | **Sunny Day** (Trời Nắng Gắt) | Fire (Lửa) • Trạng Thái • Pow — • Acc ∞ • PP 5 | Celadon Dept. Store 3F & SQ-22 |
| `TM14` | Celadon | **Rain Dance** (Vũ Điệu Gọi Mưa) | Water (Nước) • Trạng Thái • Pow — • Acc ∞ • PP 5 | Celadon Dept. Store 3F & WE-05 |
| `TM15` | Celadon | **Sandstorm** (Bão Cát) | Rock (Đá) • Trạng Thái • Pow — • Acc ∞ • PP 10 | Celadon Dept. Store 3F & WE-07 |
| `TM16` | Celadon | **Snowscape** (Cảnh Tuyết Rơi) | Ice (Băng) • Trạng Thái • Pow — • Acc ∞ • PP 10 | Celadon Dept. Store 3F, MQ-27 & WE-08 *(cặp biến thể hiện đại của Sách Truyền Chiêu #35 `Hail`)* |
| `TM17` | Celadon | **Brick Break** (Phá Gạch Xuyên Giáp) | Fighting (Giác Đấu) • Vật Lý • Pow 75 • Acc 100% • PP 15 | Celadon Dept. Store 2F & MQ-08 |
| `TM18` | Celadon | **Aerial Ace** (Én Lượn Tuyệt Kỹ) | Flying (Bay) • Vật Lý • Pow 60 • Acc ∞ • PP 20 | Celadon Dept. Store 2F & MQ-15 (Cổng Saffron) |
| `TM19` | Celadon | **Thunder Wave** (Sóng Điện Tê Liệt) | Electric (Điện) • Trạng Thái • Pow — • Acc 90% • PP 20 | Celadon Dept. Store 3F & RQ-02 |
| `TM20` | Celadon | **Will O Wisp** (Lửa Ma Trơi) | Fire (Lửa) • Trạng Thái • Pow — • Acc 85% • PP 15 | Celadon Dept. Store 3F & MQ-23 |
| `TM21` | Celadon | **Thunderbolt** (Mười Vạn Vôn) | Electric (Điện) • Đặc Biệt • Pow 90 • Acc 100% • PP 15 | Celadon Game Corner, MQ-28 & WE-02 (Zapdos) |
| `TM22` | Celadon | **Ice Beam** (Tia Băng Giá) | Ice (Băng) • Đặc Biệt • Pow 90 • Acc 100% • PP 10 | Celadon Game Corner, MQ-22 & WE-02 (Articuno) |
| `TM23` | Celadon | **Shadow Ball** (Cầu Bóng Ma) | Ghost (Ma) • Đặc Biệt • Pow 80 • Acc 100% • PP 15 | Celadon Game Corner, MQ-13 & WE-03 |
| `TM24` | Celadon | **Dark Pulse** (Sóng Hắc Ám) | Dark (Bóng Tối) • Đặc Biệt • Pow 80 • Acc 100% • PP 15 | Celadon Game Corner & SQ-18 |
| `TM25` | Celadon | **Energy Ball** (Cầu Năng Lượng) | Grass (Cỏ) • Đặc Biệt • Pow 90 • Acc 100% • PP 10 | Celadon Game Corner & MQ-25 |
| `TM26` | Celadon | **Dazzling Gleam** (Ánh Sáng Chói Lòa) | Fairy (Tiên) • Đặc Biệt • Pow 80 • Acc 100% • PP 10 | Celadon Game Corner & MQ-31 |
| `TM27` | Nhiệm vụ | **False Swipe** (Nhát Chém Giữ 1 HP) | Normal (Thường) • Vật Lý • Pow 40 • Acc 100% • PP 40 | SQ-01 & RQ-01 (Trợ lý Oak Route 2 — mốc 15 loài) |
| `TM28` | Nhiệm vụ | **Taunt** (Khiêu Khích) | Dark (Bóng Tối) • Trạng Thái • Pow — • Acc 100% • PP 20 | MQ-05 (Mt. Moon — khớp Câu đố số 6 Gym Leader Blaine theo `07` Mục 2; riêng `Dig` là Sách Truyền Chiêu #15 tại `MQ-06`) |
| `TM29` | Nhiệm vụ | **Roost** (Đậu Nghỉ Hồi Máu) | Flying (Bay) • Trạng Thái • Pow — • Acc ∞ • PP 5 | MQ-14 & SQ-06 (Nhà Điểu Học Route 12) |
| `TM30` | Nhiệm vụ | **Toxic** (Kịch Độc) | Poison (Độc) • Trạng Thái • Pow — • Acc 90% • PP 10 | SQ-12 (Quản Lý Safari Fuchsia — trao kèm `BFS-06 Strength`, khớp `07` Mục 2.1) |
| `TM31` | Nhiệm vụ | **Psychic** (Niệm Lực) | Psychic (Tâm Linh) • Đặc Biệt • Pow 90 • Acc 100% • PP 10 | MQ-16 (Chủ Tịch Silph Co. cùng Master Ball #1 & Sách Truyền Chiêu #18 `Bulk Up`) |
| `TM32` | Nhiệm vụ | **Drain Punch** (Đấm Hút Sinh Lực) | Fighting (Giác Đấu) • Vật Lý • Pow 75 • Acc 100% • PP 10 | SQ-10 (Võ Đường Fighting Dojo Saffron) |
| `TM33` | Nhiệm vụ | **Hex** (Nguyền Rủa Đau Đớn) | Ghost (Ma) • Đặc Biệt • Pow 65 • Acc 100% • PP 10 | MQ-13 (Tháp Ma Lavender) |
| `TM34` | Nhiệm vụ | **Flash Cannon** (Pháo Quang Kim) | Steel (Thép) • Đặc Biệt • Pow 80 • Acc 100% • PP 10 | SQ-14 & SQ-23 (Power Plant) |
| `TM35` | Nhiệm vụ | **Freeze Dry** (Đóng Băng Khô) | Ice (Băng) • Đặc Biệt • Pow 70 • Acc 100% • PP 20 | SQ-21 (Hang Băng Seafoam Islands) |
| `TM36` | Nhiệm vụ | **Dragon Pulse** (Sóng Rồng) | Dragon (Rồng) • Đặc Biệt • Pow 85 • Acc 100% • PP 10 | SQ-24 & SQ-27 (Tanoby Trench & Động Rồng Lance) |
| `TM37` | Nhiệm vụ | **Play Rough** (Đùa Thô Bạo) | Fairy (Tiên) • Vật Lý • Pow 90 • Acc 90% • PP 10 | SQ-04 (Lễ Hội Cerulean Cape) & SQ-25 (Thung Lũng Hoàng Hôn) |
| `TM38` | Nhiệm vụ | **X Scissor** (Kéo Chữ Thập) | Bug (Côn Trùng) • Vật Lý • Pow 80 • Acc 100% • PP 15 | SQ-19 (Giải Bắt Bọ & Rừng Sâu Viridian) |
| `TM39` | Địa hình BFS | **Bullet Seed** (Đạn Hạt Liên Hoàn) | Grass (Cỏ) • Vật Lý • Pow 25 • Acc 100% • PP 30 | MQ-03 (Rương ẩn Rừng Viridian cần `BFS-01 Cut`) |
| `TM40` | Địa hình BFS | **Rock Slide** (Lở Đá) | Rock (Đá) • Vật Lý • Pow 75 • Acc 90% • PP 10 | MQ-10 (Rock Tunnel B1F) & MQ-29 (Tanoby) |
| `TM41` | Địa hình BFS | **Facade** (Hùng Dũng Vượt Nghịch Cảnh) | Normal (Thường) • Vật Lý • Pow 70 • Acc 100% • PP 20 | SQ-08 (Trạm gác ẩn Route 16 cần `BFS-01 Cut`) |
| `TM42` | Địa hình BFS | **Iron Head** (Thiết Đầu Công) | Steel (Thép) • Vật Lý • Pow 80 • Acc 100% • PP 15 | MQ-21 (Victory Road 2F) & SQ-26 (Mt. Moon Crater Core) |
| `TM43` | Địa hình BFS | **Scald** (Nước Sôi) | Water (Nước) • Đặc Biệt • Pow 80 • Acc 100% • PP 15 | SQ-24 (Đền Đá Ngầm Eo biển Route 19–20 & Tanoby Trench cần `BFS-05`/`BFS-08`) |
| `TM44` | Địa hình BFS | **Earth Power** (Địa Lực Phun Trào) | Ground (Đất) • Đặc Biệt • Pow 90 • Acc 100% • PP 10 | SQ-15 (Tường đất Hang Diglett) & SQ-27 (Động Rồng Victory Road 3F) |
| `TM45` | Địa hình BFS | **Air Slash** (Trảm Không Khí) | Flying (Bay) • Đặc Biệt • Pow 75 • Acc 95% • PP 15 | MQ-21 (Đỉnh Vách Gió Hú Route 23 cần `BFS-04 Fly` Tier 2) |
| `TM46` | Địa hình BFS | **Poison Jab** (Đâm Độc) | Poison (Độc) • Vật Lý • Pow 80 • Acc 100% • PP 20 | MQ-14 & SQ-12 (Đầm Lầy Tây Safari cần `BFS-05 Surf`) |
| `TM47` | Địa hình BFS | **Leech Life** (Hút Sinh Mệnh) | Bug (Côn Trùng) • Vật Lý • Pow 80 • Acc 100% • PP 10 | MQ-30 (Cerulean Cave B1F sau thác cần `BFS-07 Waterfall`) |
| `TM48` | Địa hình BFS | **Dragon Claw** (Vuốt Rồng) | Dragon (Rồng) • Vật Lý • Pow 80 • Acc 100% • PP 15 | MQ-23 (Mật thất Đỉnh Thác Victory Road & Thiên Vương Lance) |
| `TM49` | Địa hình BFS | **Icy Wind** (Gió Lạnh) | Ice (Băng) • Đặc Biệt • Pow 55 • Acc 95% • PP 15 | SQ-21 & RQ-05 (Rãnh Đáy Biển Seafoam cần `BFS-08 Dive`) |
| `TM50` | Địa hình BFS | **Heat Wave** (Sóng Nhiệt) | Fire (Lửa) • Đặc Biệt • Pow 95 • Acc 90% • PP 10 | MQ-18 (Tầng hầm B1F Pokémon Mansion) & SQ-22 (Mt. Ember) |
| `TM51` | Raid / Endgame | **Swords Dance** (Kiếm Vũ) | Normal (Thường) • Trạng Thái • Pow — • Acc ∞ • PP 20 | SQ-19 (Co-op Raid 4★ Scizor/Kleavor Rừng Viridian) |
| `TM52` | Raid / Endgame | **Nasty Plot** (Âm Mưu Xảo Quyệt) | Dark (Bóng Tối) • Trạng Thái • Pow — • Acc ∞ • PP 20 | SQ-25 & WE-03 (Co-op Raid 4P/12P Tháp Ma Lavender) |
| `TM53` | Raid / Endgame | **Stealth Rock** (Đá Ngầm) | Rock (Đá) • Trạng Thái • Pow — • Acc ∞ • PP 20 | SQ-13 & WE-07 (Co-op Raid 4★ Tyranitar/Rhyperior Mt. Moon) |
| `TM54` | Raid / Endgame | **U Turn** (Quay Đầu Đổi Người) | Bug (Côn Trùng) • Vật Lý • Pow 70 • Acc 100% • PP 20 | SQ-18 & WE-06 (Co-op Raid 4★ Dragapult/Crobat Victory Road) |
| `TM55` | Raid / Endgame | **Close Combat** (Cận Chiến Toàn Lực) | Fighting (Giác Đấu) • Vật Lý • Pow 120 • Acc 100% • PP 5 | SQ-20 (Co-op Raid 5★ Lucario/Annihilape Indigo Plateau) |
| `TM56` | Raid / Endgame | **Body Press** (Ép Thân Giáp Sắt) | Fighting (Giác Đấu) • Vật Lý • Pow 80 • Acc 100% • PP 10 | SQ-23, SQ-26 & WE-08 (Co-op Raid 5★ Steelix/Metagross Power Plant B2) |
| `TM57` | Raid / Endgame | **Trick Room** (Không Gian Đảo Ngược) | Psychic (Tâm Linh) • Trạng Thái • Pow — • Acc ∞ • PP 5 | WE-12 (Battle Tower Co-op — đạt chuỗi 20 trận thắng Đấu Đôi) |
| `TM58` | Raid / Endgame | **Knock Off** (Đánh Rơi Vật Phẩm) | Dark (Bóng Tối) • Vật Lý • Pow 65 • Acc 100% • PP 20 | MQ-30 & WE-11 (Co-op Raid 5★ Absol/Tyranitar & Rocket Bounty Box) |
| `TM59` | Raid / Endgame | **Draco Meteor** (Thiên Thạch Quần Long) | Dragon (Rồng) • Đặc Biệt • Pow 130 • Acc 90% • PP 5 | WE-04 (Co-op Raid 4P/12P Dragonite Bão Tố & Raid 5★ Garchomp) |
| `TM60` | Raid / Endgame | **Moonblast** (Nguyệt Pháo) | Fairy (Tiên) • Đặc Biệt • Pow 95 • Acc 100% • PP 15 | SQ-28 (Đền Thờ Sóng Ba Động & Co-op Raid 5★ Gardevoir/Sylveon/Clefable) |

#### Bảng 0.4C: Danh Mục Đầy Đủ 35 Sách Truyền Chiêu (`Move Tutor Scrolls` #01 → #35 — Khớp 1-1 `07` Mục 2.3)

| # | Sách Truyền Chiêu (`Move Tutor Scroll`) | Thông Số Chuẩn (`moves_database.json`) | Nguồn Thưởng Chính Xác Trong `02` | Sư Phụ Truyền Chiêu Địa Phương & Nguồn Dự Phòng (`07` Mục 2.3) |
|---:|---|---|---|---|
| 1 | **Fire Blast** (Đại Tự Hỏa) | Fire (Lửa) • Đặc Biệt • Pow 110 • Acc 85% • PP 5 | `MQ-19, WE-02` | Thưởng kèm Gym 7 Cinnabar (Blaine) & Co-op Raid `WE-02` (Moltres) |
| 2 | **Blizzard** (Bão Tuyết) | Ice (Băng) • Đặc Biệt • Pow 110 • Acc 70% • PP 5 | `MQ-27, WE-02` | Hang Băng Icefall Cave (Four Island) & Co-op Raid `WE-02` (Articuno) |
| 3 | **Thunder** (Sấm Sét Trời Giáng) | Electric (Điện) • Đặc Biệt • Pow 110 • Acc 70% • PP 10 | `SQ-14, WE-02` | Nhà Máy Điện Power Plant & Co-op Raid `WE-02` (Zapdos) |
| 4 | **Stone Edge** (Lưỡi Đá Sắc) | Rock (Đá) • Vật Lý • Pow 100 • Acc 80% • PP 5 | `MQ-29` | Di Tích Tanoby & Tháp Huấn Luyện Seven Island |
| 5 | **Outrage** (Long Nộ Cuồng Loạn) | Dragon (Rồng) • Vật Lý • Pow 120 • Acc 100% • PP 10 | `SQ-27` | Động Rồng Bão Cát Victory Road 3F (Thử thách Lance) |
| 6 | **Brave Bird** (Thần Điểu Xung Kích) | Flying (Bay) • Vật Lý • Pow 120 • Acc 100% • PP 15 | `SQ-28` | Đền Thờ Sóng Ba Động Navel & Birth Sanctuary |
| 7 | **Hurricane** (Cuồng Phong) | Flying (Bay) • Đặc Biệt • Pow 110 • Acc 70% • PP 10 | `WE-04` | Co-op Raid 4P/12P Dragonite Bão Tố |
| 8 | **Aura Sphere** (Cầu Sóng Ba Động) | Fighting (Giác Đấu) • Đặc Biệt • Pow 80 • Acc ∞ • PP 20 | `MQ-32, WE-01` | Thủy Tổ Mew (Faraway Island) & đổi `Genetic Core` Rương Raid 6★ `WE-01` |
| 9 | **Meteor Mash** (Quyền Thiên Thạch) | Steel (Thép) • Vật Lý • Pow 90 • Acc 90% • PP 10 | `SQ-26` | Hầm Mỏ Thiên Thạch Mt. Moon Crater Core (Metagross) |
| 10 | **Hyper Beam** (Tia Hủy Diệt) | Normal (Thường) • Đặc Biệt • Pow 150 • Acc 90% • PP 5 | `MQ-24` | Đỉnh Cao Nhà Vô Địch Kanto — Hall of Fame |
| 11 | **Overheat** (Quá Nhiệt) | Fire (Lửa) • Đặc Biệt • Pow 130 • Acc 90% • PP 5 | `MQ-21` | Cổng Kiểm Tra 8 Huy Hiệu & Mê Cung Victory Road |
| 12 | **Focus Blast** (Khí Công Pháo) | Fighting (Giác Đấu) • Đặc Biệt • Pow 120 • Acc 70% • PP 5 | `MQ-22` | Đột Phá Tứ Thiên Vương — Thiên Vương Bruno |
| 13 | **Aurora Veil** (Màn Cực Quang) | Ice (Băng) • Trạng Thái • Pow — • Acc ∞ • PP 20 | `SQ-21` | Hang Băng Seafoam Islands (Articuno) |
| 14 | **Liquidation** (Thủy Kích) | Water (Nước) • Vật Lý • Pow 85 • Acc 100% • PP 10 | `SQ-06` | Chuỗi Nghề Câu Cá 3 Chặng (Route 12) |
| 15 | **Dig** (Đào Hang) | Ground (Đất) • Vật Lý • Pow 80 • Acc 100% • PP 10 | `MQ-06` | Thu hồi từ tên trộm Rocket sau nhà Cerulean (chiêu chiến đấu + tiện ích đào hang ngoài bản đồ, tách khỏi `BFS-08 Dive & Whirlpool`) |
| 16 | **Shock Wave** (Sóng Giật Điện) | Electric (Điện) • Đặc Biệt • Pow 60 • Acc ∞ • PP 20 | `MQ-09` | Thưởng kèm Gym 3 Vermilion; mua dự phòng tại Sư Phụ Truyền Chiêu Vermilion / Power Plant & Battle Tower BP Shop (`WE-12`) |
| 17 | **Mega Punch** (Siêu Quyền) | Normal (Thường) • Vật Lý • Pow 80 • Acc 85% • PP 20 | `MQ-05` | Thưởng Cổng Mt. Moon; mua dự phòng tại Sư Phụ Truyền Chiêu Cổng Mt. Moon (Route 4) & Battle Tower BP Shop (`WE-12`) |
| 18 | **Bulk Up** (Cường Hóa Cơ Bắp) | Fighting (Giác Đấu) • Trạng Thái • Pow — • Acc ∞ • PP 20 | `MQ-16` | Thưởng Silph Co. 11F; mua dự phòng tại Sư Phụ Truyền Chiêu Võ Đường Saffron & Battle Tower BP Shop (`WE-12`) |
| 19 | **Body Slam** (Đè Thân Tê Liệt) | Normal (Thường) • Vật Lý • Pow 85 • Acc 100% • PP 15 | `SQ-08` | Nhạc Sáo Đánh Thức Snorlax (Route 12 / Route 16) |
| 20 | **Sludge Wave** (Sóng Bùn Độc) | Poison (Độc) • Đặc Biệt • Pow 95 • Acc 100% • PP 10 | `WE-03` | Co-op Raid 4P/12P Mega Gengar Tháp Ma Lavender |
| 21 | **Stomping Tantrum** (Giậm Đất Cuồng Nộ) | Ground (Đất) • Vật Lý • Pow 75 • Acc 100% • PP 10 | `SQ-12` | Thưởng Răng Vàng Safari Fuchsia; mua dự phòng tại Sư Phụ Truyền Chiêu Fuchsia / Cinnabar & Battle Tower BP Shop (`WE-12`) |
| 22 | **Bulldoze** (Ủi Đất) | Ground (Đất) • Vật Lý • Pow 60 • Acc 100% • PP 20 | `SQ-07` | Kỷ vật Cubone & Chuyện Cũ Tháp Lavender |
| 23 | **Frost Breath** (Hơi Thở Băng Giá) | Ice (Băng) • Đặc Biệt • Pow 60 • Acc 90% • PP 10 | `RQ-05` | Nghiên Cứu Pokédex Cấp 5 — Học Giả Khắc Hệ |
| 24 | **Dragon Tail** (Quất Đuôi Rồng) | Dragon (Rồng) • Vật Lý • Pow 60 • Acc 90% • PP 10 | `SQ-03` | Thương vụ Magikarp 500 ₽ (chọn 1/2 cùng `Waterfall`); mua thêm dự phòng tại Battle Tower BP Shop (`WE-12`) |
| 25 | **Soft Boiled** (Đẻ Trứng Hồi Phục) | Normal (Thường) • Trạng Thái • Pow — • Acc ∞ • PP 5 | `SQ-17` | Trang trại Daycare; học dự phòng tại Sư Phụ Truyền Chiêu Celadon & Battle Tower BP Shop (`WE-12`) |
| 26 | **Metronome** (Vẫy Ngón Ngẫu Nhiên) | Normal (Thường) • Trạng Thái • Pow — • Acc ∞ • PP 10 | `MQ-32` | Sách Truyền Chiêu kỷ niệm độc bản tại Đảo Xa Mew |
| 27 | **Waterfall** (Vượt Thác) | Water (Nước) • Vật Lý • Pow 80 • Acc 100% • PP 15 | `SQ-03` | Chiêu chiến đấu (chọn 1/2 cùng `Dragon Tail`, mua thêm tại BP Shop `WE-12`; tách biệt kỹ năng địa hình `BFS-07 Waterfall` tại `MQ-21`) |
| 28 | **Expanding Force** (Siêu Lực Bành Trướng) | Psychic (Tâm Linh) • Đặc Biệt • Pow 80 • Acc 100% • PP 10 | `MQ-26, RQ-07` | Tutor Độc Bản tại Berry Forest (`MQ-26`) & Chuyên Gia Liên Thế Hệ (`RQ-07`) |
| 29 | **Tri Attack** (Tam Hệ Quang Pháo) | Normal (Thường) • Đặc Biệt • Pow 80 • Acc 100% • PP 10 | `MQ-28` | Nhà Kho Đội Hỏa Tiễn Rocket Warehouse (Five Island) |
| 30 | **Frenzy Plant** (Địa Thảo Hủy Diệt) | Grass (Cỏ) • Đặc Biệt • Pow 150 • Acc 90% • PP 5 | `MQ-24` | Sư Phụ Cape Brink Two Island sau Hall of Fame (Độc quyền Starter Grass) |
| 31 | **Blast Burn** (Bộc Phá Hỏa Ngục) | Fire (Lửa) • Đặc Biệt • Pow 150 • Acc 90% • PP 5 | `MQ-24` | Sư Phụ Cape Brink Two Island sau Hall of Fame (Độc quyền Starter Fire) |
| 32 | **Hydro Cannon** (Đại Pháo Thủy Thần) | Water (Nước) • Đặc Biệt • Pow 150 • Acc 90% • PP 5 | `MQ-24` | Sư Phụ Cape Brink Two Island sau Hall of Fame (Độc quyền Starter Water) |
| 33 | **Psystrike** (Tâm Linh Phá Kích) | Psychic (Tâm Linh) • Đặc Biệt • Pow 100 • Acc 100% • PP 10 | `WE-01` | Đổi `Genetic Core` từ Rương Raid 6★ Mewtwo (Độc quyền `Mewtwo`) |
| 34 | **Solar Beam** (Tia Mặt Trời) | Grass (Cỏ) • Đặc Biệt • Pow 120 • Acc 100% • PP 10 | `WE-12` (BP Shop) | Sư Phụ Truyền Chiêu Pokémon Mansion B1F (Cinnabar) & Battle Tower BP Shop (`WE-12`) |
| 35 | **Hail** (Mưa Đá) | Ice (Băng) • Trạng Thái • Pow — • Acc ∞ • PP 10 | `WE-12` (BP Shop) | Sư Phụ Truyền Chiêu Victory Road & Battle Tower BP Shop (`WE-12` — biến thể Classic PvE cặp `TM16 Snowscape`) |
---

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
    extra_params_json    JSONB        NOT NULL DEFAULT '{}'::jsonb -- Thông số điều kiện phụ (Weather, Type Matchup >= 2.0, Capture HP < 30%)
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
    metadata_json        JSONB        NOT NULL DEFAULT '{}'::jsonb -- VD: IV tối thiểu, Shiny lock, Held item kèm Pokémon thưởng
);

-- 5. Bảng Tiến Độ Runtime Người Chơi (Player Quest Progress)
CREATE TABLE player_quest_progress (
    player_id            UUID         NOT NULL,
    quest_id             VARCHAR(16)  NOT NULL REFERENCES quests(quest_id),
    quest_state          VARCHAR(20)  NOT NULL,           -- LOCKED | AVAILABLE | ACCEPTED | IN_PROGRESS | READY_TO_TURN_IN | COMPLETED | EXPIRED | COOLDOWN
    current_step_index   SMALLINT     NOT NULL DEFAULT 1,
    step_counters_json   JSONB        NOT NULL DEFAULT '{}'::jsonb, -- VD: {"MQ-16-S1": 1, "MQ-16-S2": 3}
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
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "PokemonMMOQuestDefinition",
  "type": "object",
  "additionalProperties": false,
  "required": [
    "quest_id", "quest_type", "title_vi", "recommended_level",
    "instance_mode", "repeatable", "prerequisites", "npc_giver",
    "npc_turn_in", "steps", "rewards"
  ],
  "properties": {
    "quest_id": { "type": "string", "pattern": "^(MQ|SQ|RQ|WE)-[0-9]{2}$" },
    "quest_type": { "type": "string", "enum": ["MAIN", "SIDE", "RESEARCH", "WORLD_EVENT", "DAILY_BOUNTY", "GUILD_CONTRACT"] },
    "chapter_id": { "type": ["string", "null"] },
    "chapter_name": { "type": ["string", "null"] },
    "title_vi": { "type": "string", "minLength": 4, "maxLength": 160 },
    "title_en": { "type": "string", "minLength": 4, "maxLength": 160 },
    "recommended_level": {
      "type": "object",
      "required": ["min", "max"],
      "properties": {
        "min": { "type": "integer", "minimum": 1, "maximum": 100 },
        "max": { "type": "integer", "minimum": 1, "maximum": 100 }
      }
    },
    "instance_mode": { "type": "string", "enum": ["OPEN_WORLD", "SOLO_PHASED", "PARTY_COOP_4P", "RAID_12P", "SERVER_GLOBAL"] },
    "repeatable": { "type": "boolean" },
    "cooldown_seconds": { "type": "integer", "minimum": 0 },
    "world_phase_id": { "type": ["string", "null"] },
    "prerequisites": {
      "type": "object",
      "required": ["required_quests", "required_badges", "required_field_skills", "min_trainer_rank", "min_pokedex_caught"],
      "properties": {
        "required_quests": { "type": "array", "items": { "type": "string" } },
        "required_badges": { "type": "array", "items": { "type": "string" } },
        "required_field_skills": { "type": "array", "items": { "type": "string" } },
        "min_trainer_rank": { "type": "integer", "minimum": 1 },
        "min_pokedex_caught": { "type": "integer", "minimum": 0 },
        "required_items": { "type": "array", "items": { "type": "string" } },
        "time_window": { "type": "string", "enum": ["ANY", "MORNING_06_10", "DAY_10_18", "DUSK_18_20", "NIGHT_20_06"] },
        "weather_requirement": { "type": "string", "enum": ["ANY", "RAIN", "ECLIPSE", "SANDSTORM", "AURORA"] }
      }
    },
    "npc_giver": { "$ref": "#/definitions/NpcRef" },
    "npc_turn_in": { "$ref": "#/definitions/NpcRef" },
    "steps": {
      "type": "array",
      "minItems": 1,
      "items": {
        "type": "object",
        "additionalProperties": false,
        "required": ["step_index", "step_id", "title_vi", "objective_type", "target_id", "required_count", "zone_id", "party_shared_credit"],
        "properties": {
          "step_index": { "type": "integer", "minimum": 1 },
          "step_id": { "type": "string" },
          "title_vi": { "type": "string" },
          "objective_type": { "type": "string" },
          "target_id": { "type": "string" },
          "required_count": { "type": "integer", "minimum": 1 },
          "zone_id": { "type": "string" },
          "party_shared_credit": { "type": "boolean" },
          "optional": { "type": "boolean" },
          "boss_ace_snapshot": { "$ref": "#/definitions/BossAceSnapshot" }
        }
      }
    },
    "rewards": {
      "type": "object",
      "additionalProperties": false,
      "required": ["trainer_exp", "pokedollar", "items", "tms", "tutor_scrolls", "buddy_field_skills", "outfits"],
      "properties": {
        "trainer_exp": { "type": "integer", "minimum": 0 },
        "party_exp_bonus_pct": { "type": "integer", "minimum": 0, "maximum": 100 },
        "pokedollar": { "type": "integer", "minimum": 0 },
        "research_points": { "type": "integer", "minimum": 0 },
        "guild_merits": { "type": "integer", "minimum": 0 },
        "items": { "type": "array" },
        "tms": {
          "type": "array",
          "items": {
            "type": "object",
            "required": ["tm_code", "move_slug", "type", "category", "power", "accuracy", "pp"],
            "properties": {
              "tm_code": { "type": "string", "pattern": "^TM(0[1-9]|[1-5][0-9]|60)$" },
              "move_slug": { "type": "string" },
              "type": { "type": "string" },
              "category": { "type": "string" },
              "power": { "type": ["integer", "null"] },
              "accuracy": { "type": ["integer", "null"] },
              "pp": { "type": "integer" }
            }
          }
        },
        "tutor_scrolls": {
          "type": "array",
          "items": {
            "type": "object",
            "additionalProperties": false,
            "required": ["move_slug", "type", "category", "power", "accuracy", "pp"],
            "properties": {
              "move_slug": { "type": "string" },
              "type": { "type": "string" },
              "category": { "type": "string" },
              "power": { "type": ["integer", "null"] },
              "accuracy": { "type": ["integer", "null"] },
              "pp": { "type": "integer" }
            }
          }
        },
        "buddy_field_skills": { "type": "array", "items": { "type": "string" } },
        "outfits": {
          "type": "array",
          "items": {
            "type": "object",
            "required": ["outfit_id", "set_name", "piece_name", "element_type", "slot", "tier", "pve_bonus"],
            "properties": {
              "outfit_id": { "type": "string" },
              "set_name": { "type": "string" },
              "piece_name": { "type": "string" },
              "element_type": { "type": "string" },
              "slot": { "type": "string", "enum": ["HEAD", "BODY", "LEGS_BOOTS", "ACCESSORY_CLOAK"] },
              "tier": { "type": "string", "enum": ["TIER_1", "TIER_2", "TIER_3", "TIER_4"] },
              "pve_bonus": { "type": "string" }
            }
          }
        },
        "unlocks_world_phase": { "type": ["string", "null"] },
        "unlocks_quests": { "type": "array", "items": { "type": "string" } }
      }
    },
    "party_scaling": {
      "type": "object",
      "additionalProperties": false,
      "properties": {
        "1P": { "$ref": "#/definitions/PartyScaleEntry" },
        "2P": { "$ref": "#/definitions/PartyScaleEntry" },
        "3P": { "$ref": "#/definitions/PartyScaleEntry" },
        "4P": { "$ref": "#/definitions/PartyScaleEntry" }
      }
    }
  },
  "definitions": {
    "NpcRef": {
      "type": "object",
      "required": ["npc_id", "name_vi", "zone_id", "coords"],
      "properties": {
        "npc_id": { "type": "string" },
        "name_vi": { "type": "string" },
        "zone_id": { "type": "string" },
        "coords": {
          "type": "object",
          "required": ["x", "y", "floor"],
          "properties": {
            "x": { "type": "integer" },
            "y": { "type": "integer" },
            "floor": { "type": "integer" }
          }
        }
      }
    },
    "BossAceSnapshot": {
      "type": "object",
      "required": ["species_id", "species_name", "level", "types", "base_stats", "ability", "moves"],
      "properties": {
        "species_id": { "type": "integer", "minimum": 1 },
        "species_name": { "type": "string" },
        "level": { "type": "integer", "minimum": 1, "maximum": 100 },
        "types": { "type": "array", "items": { "type": "string" } },
        "base_stats": { "type": "object" },
        "ability": { "type": "string" },
        "moves": { "type": "array", "items": { "type": "string" } }
      }
    },
    "PartyScaleEntry": {
      "type": "object",
      "required": ["boss_hp_mult", "reward_mult"],
      "properties": {
        "boss_hp_mult": { "type": "number", "minimum": 1.0 },
        "reward_mult": { "type": "number", "minimum": 1.0 }
      }
    }
  }
}
```

### 1.4 Ví Dụ Payload JSON Hoàn Chỉnh Thực Tế (`MQ-16` — Cuộc Giải Cứu Tập Đoàn Silph Co.)

```json
{
  "quest_id": "MQ-16",
  "quest_type": "MAIN",
  "chapter_id": "CH-06",
  "chapter_name": "Chương 6 — Cuộc Giải Cứu Silph Co. & Huy Hiệu Đầm Lầy (Marsh Badge): Saffron City",
  "title_vi": "Cuộc Giải Cứu Tập Đoàn Silph Co.",
  "title_en": "Liberation of Silph Co. Headquarters",
  "recommended_level": {
    "min": 36,
    "max": 41
  },
  "instance_mode": "PARTY_COOP_4P",
  "repeatable": false,
  "cooldown_seconds": 0,
  "world_phase_id": "SAFFRON_ROCKET_OCCUPATION_PHASE_2",
  "prerequisites": {
    "required_quests": [
      "MQ-15"
    ],
    "required_badges": [
      "BOULDER",
      "CASCADE",
      "THUNDER",
      "RAINBOW",
      "SOUL"
    ],
    "required_field_skills": [
      "BFS-01"
    ],
    "min_trainer_rank": 15,
    "min_pokedex_caught": 20,
    "required_items": [],
    "time_window": "ANY",
    "weather_requirement": "ANY"
  },
  "npc_giver": {
    "npc_id": "NPC_SILPH_RECEPTIONIST_1F",
    "name_vi": "Thư Ký Tập Đoàn Silph",
    "zone_id": "KANTO_SAFFRON_SILPH_1F",
    "coords": {
      "x": 14,
      "y": 22,
      "floor": 1
    }
  },
  "npc_turn_in": {
    "npc_id": "NPC_SILPH_PRESIDENT_11F",
    "name_vi": "Chủ Tịch Tập Đoàn Silph",
    "zone_id": "KANTO_SAFFRON_SILPH_11F",
    "coords": {
      "x": 8,
      "y": 5,
      "floor": 11
    }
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
      "party_shared_credit": true,
      "optional": false
    },
    {
      "step_index": 2,
      "step_id": "MQ-16-S2",
      "title_vi": "Đánh bại nhóm Nhà Khoa Học phản bội tại các tầng 3F, 7F và 9F",
      "objective_type": "DEFEAT_TRAINER",
      "target_id": "TRAINER_SILPH_ROGUE_SCIENTIST",
      "required_count": 3,
      "zone_id": "KANTO_SAFFRON_SILPH_3F_9F",
      "party_shared_credit": true,
      "optional": false
    },
    {
      "step_index": 3,
      "step_id": "MQ-16-S3",
      "title_vi": "Đánh bại Phó Thủ Lĩnh Archer chặn cửa chiến lược tầng 10F",
      "objective_type": "DEFEAT_BOSS",
      "target_id": "BOSS_EXECUTIVE_ARCHER_SILPH_10F",
      "required_count": 1,
      "zone_id": "KANTO_SAFFRON_SILPH_10F",
      "party_shared_credit": true,
      "optional": false,
      "boss_ace_snapshot": {
        "species_id": 126,
        "species_name": "magmar",
        "level": 38,
        "types": [
          "fire"
        ],
        "base_stats": {
          "hp": 65,
          "atk": 95,
          "def": 57,
          "spa": 100,
          "spd": 85,
          "spe": 93,
          "bst": 495
        },
        "ability": "flame-body",
        "moves": [
          "flamethrower",
          "fire-punch",
          "confuse-ray",
          "smokescreen"
        ]
      }
    },
    {
      "step_index": 4,
      "step_id": "MQ-16-S4",
      "title_vi": "Đánh bại Rival Blue (Lần 6/8) tại phòng cô lập tầng 7F",
      "objective_type": "DEFEAT_TRAINER",
      "target_id": "TRAINER_RIVAL_BLUE_SILPH_7F",
      "required_count": 1,
      "zone_id": "KANTO_SAFFRON_SILPH_7F",
      "party_shared_credit": false,
      "optional": false
    },
    {
      "step_index": 5,
      "step_id": "MQ-16-S5",
      "title_vi": "Đối mặt Solo Phased và đánh bại Trùm Giovanni (Lần 2) tại phòng Chủ Tịch tầng 11F",
      "objective_type": "DEFEAT_BOSS",
      "target_id": "BOSS_GIOVANNI_SILPH_11F",
      "required_count": 1,
      "zone_id": "KANTO_SAFFRON_SILPH_11F",
      "party_shared_credit": false,
      "optional": false,
      "boss_ace_snapshot": {
        "species_id": 31,
        "species_name": "nidoqueen",
        "level": 41,
        "types": [
          "poison",
          "ground"
        ],
        "base_stats": {
          "hp": 90,
          "atk": 92,
          "def": 87,
          "spa": 75,
          "spd": 85,
          "spe": 76,
          "bst": 505
        },
        "ability": "sheer-force",
        "moves": [
          "earth-power",
          "sludge-wave",
          "body-slam",
          "superpower"
        ]
      }
    },
    {
      "step_index": 6,
      "step_id": "MQ-16-S6",
      "title_vi": "Nhận Master Ball, TM31 Psychic và Sách Truyền Chiêu Bulk Up từ Chủ Tịch Tập Đoàn Silph tại tầng 11F",
      "objective_type": "TALK_NPC",
      "target_id": "NPC_SILPH_PRESIDENT_11F",
      "required_count": 1,
      "zone_id": "KANTO_SAFFRON_SILPH_11F",
      "party_shared_credit": false,
      "optional": false
    }
  ],
  "rewards": {
    "trainer_exp": 5800,
    "party_exp_bonus_pct": 15,
    "pokedollar": 14000,
    "research_points": 120,
    "guild_merits": 50,
    "items": [
      {
        "item_id": "BALL_MASTER_BALL",
        "qty": 1,
        "bind_on_pickup": true
      },
      {
        "item_id": "EVO_UP_GRADE",
        "qty": 1,
        "bind_on_pickup": false
      },
      {
        "item_id": "MED_MAX_POTION",
        "qty": 5,
        "bind_on_pickup": false
      },
      {
        "item_id": "MED_REVIVE",
        "qty": 3,
        "bind_on_pickup": false
      },
      {
        "item_id": "MAT_STEEL_CRYSTAL_SHARD",
        "qty": 5,
        "bind_on_pickup": false
      }
    ],
    "tms": [
      {
        "tm_code": "TM31",
        "move_slug": "psychic",
        "type": "psychic",
        "category": "special",
        "power": 90,
        "accuracy": 100,
        "pp": 10
      }
    ],
    "tutor_scrolls": [
      {
        "move_slug": "bulk-up",
        "type": "fighting",
        "category": "status",
        "power": null,
        "accuracy": null,
        "pp": 20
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
        "pve_bonus": "Set 2 món: +18% Steel Capture Rate, -20% nguyên liệu chế Poké Ball đặc biệt & nâng cấp Lò Rèn; Set 4 món: Miễn Từ Trường & Bụi Kim Loại, mở Pháo Đài Công Xưởng Cổ Đại & +25% Hidden Ability (0% trong PvP Rank)"
      }
    ],
    "unlocks_world_phase": "SAFFRON_LIBERATED_PHASE_3",
    "unlocks_quests": [
      "MQ-17"
    ]
  },
  "party_scaling": {
    "1P": {
      "boss_hp_mult": 1.0,
      "reward_mult": 1.0
    },
    "2P": {
      "boss_hp_mult": 1.65,
      "reward_mult": 1.1
    },
    "3P": {
      "boss_hp_mult": 2.25,
      "reward_mult": 1.15
    },
    "4P": {
      "boss_hp_mult": 2.8,
      "reward_mult": 1.25
    }
  }
}
```

### 1.5 Quy Tắc Đồng Bộ MMORPG, Phasing Thế Giới & Chống Lạm Dụng
1. **Phasing Bản Đồ Theo Cốt Truyện (Client-Side Visual Phasing + Server Authority)**: Các địa điểm biến đổi mạnh theo mạch truyện như **Saffron City** (trước và sau `MQ-16`), **Tháp Lavender** (trước và sau `MQ-13`), **Vị trí Snorlax Route 12/16** (`SQ-08`), và **Đảo Xa Mew** (`MQ-32`) sử dụng `world_phase_id` riêng cho từng người chơi mà vẫn cho phép bạn bè trong cùng Tổ đội (Party Sync) đồng bộ tạm thời về pha của Đội trưởng để hỗ trợ đánh Boss.
2. **Chia Sẻ Tiến Độ Tổ Đội (Party Credit)**: Mọi mục tiêu có `party_shared_credit = true` (thu hồi Card Key 5F, hạ Nhà Khoa Học 3F/7F/9F, phá chốt Phó Thủ Lĩnh Archer 10F) sẽ cộng tiến độ đồng thời cho tối đa 4 thành viên trong bán kính 60m. Các trận **Tranh Huy Hiệu Gym (`MQ-04`, `MQ-07`, `MQ-09`, `MQ-12`, `MQ-14`, `MQ-17`, `MQ-19`, `MQ-20`)**, **Rival Blue (`MQ-16-S4`)**, **Trùm Giovanni 11F (`MQ-16-S5`)** và **Tứ Thiên Vương (`MQ-22`–`MQ-24`)** bắt buộc `SOLO_PHASED` (`party_shared_credit = false`) để bảo toàn trọn vẹn trải nghiệm anh hùng cá nhân.
3. **Đồng Bộ Chu Kỳ Ngày/Đêm & Quy Mô Raid**:
   - **Khung giờ Thế giới thống nhất 100% toàn dự án (`01` Mục 1.3A, `02` & `03` Mục 4.1 — `1 ngày game = 2 giờ thực`)**: Bình minh `MORNING_06_10` (`06:00–09:59`, 20 phút), Ban ngày `DAY_10_18` (`10:00–17:59`, 40 phút), Hoàng hôn `DUSK_18_20` (`18:00–19:59`, 10 phút), và **Ban đêm `NIGHT_20_06` (`20:00–05:59`, 50 phút)** — dùng đồng nhất cho tiến hóa **Espeon** (`06:00–17:59`, Sáng + Ngày) / **Umbreon** (`20:00–05:59`, Ban đêm), `SQ-25`, `WE-06`, hiệu lực `Dusk Ball` (`×3.0`) và Set Bonus Ban đêm của Bộ Ghost/Dark/Fairy.
   - **Điều Chỉnh Độ Khó Co-op & Raid (`PARTY_COOP_4P` vs `RAID_12P`)**: Trong phụ bản 1–4 người (`PARTY_COOP_4P`), tổng HP Boss tăng `×1.00 (1P) / ×1.65 (2P) / ×2.25 (3P) / ×2.80 (4P)` và thưởng Pokédollar/EXP tăng `+10% / +15% / +25%`. Các World Co-op Raid (`WE-01`–`WE-04`) chạy mặc định ở **Chế độ Chuẩn 4P Raid (`HP ×12`, Lv.70–80 khớp `01` & `07`)**, và có thêm **Chế độ Liên Minh Cuối Tuần 12P (`3×4P`, `HP ×36`)** như chế độ mở rộng tùy chọn.
4. **Chống Nhân Bản Thưởng (Anti-Dupe & Idempotency)**: Mọi yêu cầu trả nhiệm vụ phải đính kèm `reward_claim_token` sinh ở phía Server trong một SQL Transaction khóa hàng (`SELECT <row> FOR UPDATE`), ngăn tuyệt đối lỗi nhận trùng Master Ball, Pokémon Huyền Thoại hoặc TM độc quyền khi mất kết nối.

---

## Phần 2: Chuỗi Nhiệm Vụ Chính (Main Quests: Đầy Đủ 32 Nhiệm Vụ `MQ-01` → `MQ-32`)

Hành trình chính tuyến trải dài qua đúng **11 Chương (Chương 0 → Chương 10)** đồng bộ 100% với `01_storyline_canon.md` và `07_moves_tms_and_abilities.md` với tròn **32 nhiệm vụ liền mạch**: khởi đầu từ Pallet Town (đủ cả 8 trận chạm trán Rival Blue tính cả trận tùy chọn Route 22), chinh phục trọn **8 Hội Quán Kanto theo đúng thứ tự Canon (Gym #5 Koga Fuchsia `MQ-14` → Gym #6 Sabrina Saffron `MQ-17`)**, triệt phá trọn vẹn **Tứ Trụ Team Rocket (Proton, Petrel, Ariana, Archer)** từ Mt. Moon tới Silph Co. và Rocket Warehouse, đăng quang Nhà Vô Địch Liên Minh Indigo, mở rộng sang 7 hòn đảo Sevii và chạm đỉnh huyền thoại tại Hang Cerulean (**Mewtwo Lv.70**) cùng Đảo Xa (**Mew Lv.30 Canon**).

> [!NOTE]
> **Quy ước tuyến tự do Kanto (Gym #5 Fuchsia ↔ Gym #6 Saffron):** Lộ trình chuẩn Canon và đánh số Huy hiệu đặt **Koga (`MQ-14` — Soul Badge #5, `TM05 Sludge Bomb`)** ở Chương 5 và **Silph Co. (`MQ-16` — `TM31 Psychic`) + Sabrina (`MQ-17` — Marsh Badge #6, `TM06 Calm Mind`)** ở Chương 6. Trong thế giới mở MMO, sau khi hoàn tất `MQ-13` (có `Poké Flute` và `Tea`), người chơi kỳ cựu vẫn có thể rẽ vào Saffron sớm trước khi đi Fuchsia nhưng vị trí ô Huy hiệu trên Trainer Card luôn giữ chuẩn **#5 Soul Badge (Koga)** và **#6 Marsh Badge (Sabrina)**.

> [!IMPORTANT]
> **Phân tách rõ 2 Chế độ Cân bằng Cấp độ Boss (`01` Canon Story Mode vs `02` MMO Challenge Mode):** Toàn bộ chuỗi 32 Nhiệm vụ Chính tuân thủ 100% đội hình, chỉ số gốc JSON và diễn biến của `01_storyline_canon.md`. Tại **Chế độ Cốt Truyện Nguyên Tác (`Canon Story Mode` — mặc định Solo)**, Boss Gym & Tứ Thiên Vương giữ nguyên 100% cấp độ FRLG của `01`; trong các bảng dưới đây của `02`, một số Boss được cộng nhẹ `+1` đến `+3` cấp (và mở rộng bộ chiêu hiện đại) nhằm thể hiện **Chế độ Thử Thách MMO (`MMO Challenge Mode`)** phù hợp nhịp EXP của Party Co-op & Exp. Share — riêng các mốc cốt truyện biểu tượng như Blue Cầu Nugget (`MQ-06` Starter Lv.18), Linh Hồn Marowak (`MQ-13` Lv.30), Hypno Berry Forest (`MQ-26` Lv.30) và Thủy Tổ Mew (`MQ-32` Lv.30 Canon / Lv.70 Thử thách `RQ-10`) luôn khóa chuẩn tuyệt đối theo `01`!

### 2.1 Bảng Tổng Quan Lộ Trình 32 Nhiệm Vụ Chính

| Mã | Tên Nhiệm Vụ Chính | Chương | Cấp Khuyến Nghị | Địa Điểm Trọng Tâm | Mở Khóa Chính (Badge / BFS / TM / Bộ Trang Phục / Cốt Truyện) |
|---|---|---|---|---|---|
| `MQ-01` | **Bình Minh Pallet Town & Lựa Chọn Khởi Đầu** | Chương 0 | Lv. 1–5 | Pallet Town → Oak's Lab & Route 1 | Chọn Starter Lv.5, Running Shoes, Mũ Khởi Hành (*Bộ Lữ Khách Nguyên Bản* — Normal) |
| `MQ-02` | **Bưu Kiện Giáo Sư Oak, Pokédex & Thử Thách Route 22** | Chương 0 | Lv. 5–9 | Route 1 → Oak's Lab & Route 22 | Pokédex (mở `RQ-01`), 10× Poké Ball, Trận Blue #2 Route 22, Nguyên liệu *Bộ Không Kỵ Trường Phong* |
| `MQ-03` | **Vượt Rừng Viridian & Bóng Ma Của Đội Hỏa Tiễn** | Chương 1 | Lv. 7–11 | Viridian City → Viridian Forest → Pewter City | `TM39` Bullet Seed (nhánh ẩn), Nguyên liệu *Bộ Thợ Săn Giáp Trùng* & *Bộ Kỹ Sư Xung Điện* |
| `MQ-04` | **Huy Hiệu Đá Tảng Pewter** | Chương 1 | Lv. 11–14 | Pewter City → Pewter City Gym | **Boulder Badge #1**, `TM01` Rock Tomb, Mũ Khoáng Thạch (*Bộ Thợ Mỏ Cự Thạch* — Rock) |
| `MQ-05` | **Âm Mưu Hóa Thạch Tại Núi Trăng** | Chương 2 | Lv. 14–18 | Route 3 → Mt. Moon → Cerulean City | **`BFS-03 Rock Smash`**, `TM28` Taunt, Proton Mt. Moon, Moon Stone |
| `MQ-06` | **Thử Thách Cầu Nugget & Tên Trộm Kỹ Năng Cerulean** | Chương 2 | Lv. 17–20 | Cerulean City → Cầu Nugget & Route 25 | Sách Truyền Chiêu `Dig`, 1× Nugget, Nguyên liệu *Bộ Du Mục Sa Mạc* |
| `MQ-07` | **Huy Hiệu Thác Nước Cerulean** | Chương 2 | Lv. 19–22 | Cerulean City → Cerulean City Gym | **Cascade Badge #2**, `TM02` Water Pulse, Áo Lặn Vảy Lam (*Bộ Kình Ngư Triều Dâng* — Water) |
| `MQ-08` | **Du Thuyền S.S. Anne & Kỹ Năng Chặt Cây** | Chương 3 | Lv. 21–24 | Route 5 → Vermilion Harbor & S.S. Anne | **`BFS-01 Cut`**, `TM17` Brick Break, Nguyên liệu *Bộ Hiền Giả Rừng Xanh* & *Bộ Thiết Giáp Đúc Lò* |
| `MQ-09` | **Huy Hiệu Sấm Sét Vermilion** | Chương 3 | Lv. 22–25 | Vermilion City → Vermilion City Gym | **Thunder Badge #3**, `TM03` Volt Switch, Tai Nghe Cách Điện (*Bộ Kỹ Sư Xung Điện* — Electric) |
| `MQ-10` | **Vượt Hầm Đá Tối & Tiếng Khóc Thành Phố Lavender** | Chương 4 | Lv. 24–27 | Cerulean City (Đông) → Rock Tunnel & Lavender | `TM40` Rock Slide (rương ẩn Rock Tunnel), Nguyên liệu *Bộ Linh Mục U Ảnh*, manh mối Silph Scope |
| `MQ-11` | **Sào Huyệt Ngầm Rocket Game Corner** | Chương 4 | Lv. 26–30 | Celadon City → Rocket Hideout (B1F–B4F) | **Lift Key (Petrel)** & **Silph Scope (Giovanni)**, `TM10` Substitute, Mũ Bóng Tối (*Bộ Dạ Hành Ám Ảnh* — Dark) |
| `MQ-12` | **Huy Hiệu Cầu Vồng Celadon** | Chương 4 | Lv. 28–31 | Celadon City → Celadon City Gym | **Rainbow Badge #4**, `TM04` Giga Drain, Áo Thân Mộc (*Bộ Hiền Giả Rừng Xanh* — Grass) |
| `MQ-13` | **Thanh Tẩy Tháp Ma Lavender & Giải Cứu Ông Fuji** | Chương 5 | Lv. 30–33 | Lavender Town → Pokémon Tower & Route 16 | **Poké Flute**, **`BFS-04 Fly`**, Marowak Lv.30 & Ariana, `TM33` Hex & `TM23` Shadow Ball, *Bộ Linh Mục U Ảnh* |
| `MQ-14` | **Đường Xe Đạp, Khu Bảo Tồn Safari & Huy Hiệu Linh Hồn Fuchsia** | Chương 5 | Lv. 34–43 | Cycling Road / Route 12 → Fuchsia City Gym | **Soul Badge #5 (Koga)**, **`BFS-05 Surf`**, `TM05` Sludge Bomb, `TM46`/`TM29`, *Bộ Giả Kim Độc Vụ* (Poison) |
| `MQ-15` | **Xâm Nhập Saffron City & Vòng Vây Đội Hỏa Tiễn** | Chương 6 | Lv. 35–38 | Celadon City → Route 7 Gate → Saffron City | Mở thông 4 cổng Saffron & Silph Co., `TM18` Aerial Ace, mở `SQ-10` Võ đường |
| `MQ-16` | **Cuộc Giải Cứu Tập Đoàn Silph Co.** | Chương 6 | Lv. 36–41 | Saffron City → Tòa nhà Silph Co. (1F–11F) | **Master Ball**, `TM31` Psychic, Sách `Bulk Up`, Archer 10F + Blue #6 (7F) + Giovanni 11F, *Bộ Thiết Giáp Đúc Lò* (Steel) |
| `MQ-17` | **Huy Hiệu Đầm Lầy Saffron** | Chương 6 | Lv. 38–43 | Saffron City → Saffron City Gym | **Marsh Badge #6 (Sabrina)**, `TM06` Calm Mind, Vương Miện Niệm Lực (*Bộ Tiên Tri Tinh Tú* — Psychic) |
| `MQ-18` | **Bí Mật Dinh Thự Pokémon & Nhật Ký Mew** | Chương 7 | Lv. 42–46 | Fuchsia City / Pallet Town → Pokémon Mansion | **Secret Key**, 4 Trang Nhật ký Mewtwo, `TM50` Heat Wave, Magmarizer, Nguyên liệu *Bộ Tiên Phong Dung Nham* |
| `MQ-19` | **Huy Hiệu Núi Lửa Cinnabar & Thợ Lặn Đáy Biển** | Chương 7 | Lv. 44–48 | Cinnabar Island → Cinnabar City Gym | **Volcano Badge #7**, **`BFS-08 Dive & Whirlpool` (Nhánh Dive sớm)**, `TM07` Flamethrower & Sách `Fire Blast`, *Bộ Tiên Phong Dung Nham* |
| `MQ-20` | **Huy Hiệu Trái Đất & Sự Sụp Đổ Của Giovanni** | Chương 8 | Lv. 47–51 | Viridian City → Viridian City Gym | **Earth Badge #8**, `TM08` Earthquake, Protector, Ủng Cát Lún (*Bộ Du Mục Sa Mạc* — Ground) |
| `MQ-21` | **Cổng Kiểm Tra 8 Huy Hiệu, Thác Bạc & Mê Cung Victory Road** | Chương 9 | Lv. 50–54 | Route 22–23 → Victory Road → Indigo Plateau | **`BFS-07 Waterfall`**, Mở cửa Indigo Plateau, `TM42` Iron Head, `TM45` Air Slash, Sách `Overheat`, Choice Band |
| `MQ-22` | **Đột Phá Tứ Thiên Vương — Băng Giá & Quyền Thuật** | Chương 9 | Lv. 54–58 | Indigo Plateau → Lorelei & Bruno | Vượt Thiên Vương #1 Lorelei & #2 Bruno, `TM22` Ice Beam, Sách `Focus Blast`, *Bộ Võ Sư Cực Đạo* |
| `MQ-23` | **Đột Phá Tứ Thiên Vương — U Hồn & Long Tộc** | Chương 9 | Lv. 56–62 | Indigo Plateau → Agatha & Lance | Vượt Thiên Vương #3 Agatha & #4 Lance, `TM48` Dragon Claw & `TM20` Will O Wisp, *Bộ Long Kỵ Hoàng Gia* |
| `MQ-24` | **Đỉnh Cao Nhà Vô Địch Kanto** | Chương 9 | Lv. 60–65 | Indigo Plateau → Điện Nhà Vô Địch & Hall of Fame | **Nhà Vô Địch Kanto**, **Trang Phục Huyền Thoại Red / Leaf**, Expansion Dex 181 loài, Tri-Pass, `WE-12`, Sách `Hyper Beam` |
| `MQ-25` | **Lời Mời Của Bill & Hòn Đảo Núi Lửa One Island** | Chương 10 | Lv. 60–64 | One Island → Ember Spa & Mt. Ember | **Rainbow Pass (7 Đảo Sevii)**, Tier 2 `BFS-03 Rock Smash`, `TM25` Energy Ball, Đá Ruby |
| `MQ-26` | **Cuộc Giải Cứu Lostelle Tại Berry Forest** | Chương 10 | Lv. 30 (Canon) / Lv. 62–65 (MMO Post-game Scaling) | Two Island → Three Island & Berry Forest | Hypno Lv.30 Canon (Scaling Lv.65), **Hoàn thiện `BFS-08 Dive & Whirlpool`**, Sách `Expanding Force`, Soothe Bell |
| `MQ-27` | **Tái Hợp Lorelei & Hang Băng Icefall Cave** | Chương 10 | Lv. 62–66 | Four Island → Icefall Cave | Tier 2 `BFS-07 Waterfall`, Proton & Petrel, `TM16` Snowscape & Sách `Blizzard`, *Bộ Hộ Vệ Băng Hà* |
| `MQ-28` | **Nhà Kho Đội Hỏa Tiễn & Viên Đá Sapphire** | Chương 10 | Lv. 56–65 | Six Island (Dotted Hole) → Five Island (Rocket Warehouse) | **Quyết chiến Archer 5 con (Tyranitar)**, Mạng PC Toàn Cầu (Sapphire), `TM21` Thunderbolt, *Bộ Thiết Giáp Đúc Lò* |
| `MQ-29` | **Di Tích Tanoby & Thử Thách Tháp Huấn Luyện Seven Island** | Chương 10 | Lv. 68–72 | Seven Island → Tanoby Ruins & Trainer Tower | **Giấy Thông Hành Hang Cerulean**, `TM40` Rock Slide & Sách `Stone Edge`, *Bộ Thợ Mỏ Cự Thạch* & *Bộ Long Kỵ Hoàng Gia* |
| `MQ-30` | **Xâm Nhập Hang Tối Cerulean** | Chương 10 | Lv. 70–75 | Cerulean City (Bắc) → Cerulean Cave (1F–B1F) | Mở Trạm Hồi Sức Cerulean B1F, `TM47` Leech Life (rương sau thác), `TM58` Raid 5★, 10× Dusk Ball |
| `MQ-31` | **Cuộc Đối Đầu Định Mệnh — Mewtwo** | Chương 10 | Lv. 70–78 | Cerulean Cave B1F — Tế Đàn Ngoại Cảm (Psychic Sanctum) | **Thu phục Mewtwo (#150) Lv.70**, `TM26` Dazzling Gleam, mở Raid `WE-01`, *Bộ Tiên Tri Tinh Tú* Tier III |
| `MQ-32` | **Hành Trình Tới Đảo Xa & Gặp Gỡ Thủy Tổ Mew** | Chương 10 | Lv. 30 (Canon) / Lv. 70 (Chế Độ Thử Thách RQ-10) | Vermilion Harbor → Faraway Island (Khu Vườn Cổ) | **Thu phục Thủy Tổ Mew (#151) Lv.30 Canon (150/150 Kanto Dex `RQ-08`)**, Sách `Aura Sphere`/`Metronome`, *Huyền Thoại Kanto* |

### Chương 0 — Mở Màn: Thị Trấn Pallet & Bưu Kiện Của Giáo Sư Oak

#### `MQ-01` — Bình Minh Pallet Town & Lựa Chọn Khởi Đầu
- **Chương**: Chương 0 — Mở Màn: Thị Trấn Pallet & Bưu Kiện Của Giáo Sư Oak | **Cấp độ khuyến nghị**: `Lv. 1–5` | **Chế độ**: `Solo Phased (Chuyển pha cốt truyện)`
- **Địa điểm**: Pallet Town → Phòng Nghiên Cứu Giáo Sư Oak → Route 1 (Cổng Bắc)
- **Điều kiện mở khóa**: Tạo nhân vật Huấn Luyện Viên mới (Mở khóa mặc định ngay khi vào game)
- **NPC giao nhiệm vụ**: Mẹ Nhân Vật (Pallet Town Home) → Giáo Sư Oak (Oak's Lab) | **NPC trả nhiệm vụ**: Giáo Sư Oak (Oak's Lab)
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1: Thức dậy tại nhà riêng ở Pallet Town, kiểm tra PC cá nhân để nhận 1 Potion khởi đầu và nói chuyện với Mẹ để nhận Running Shoes (Giày Chạy Bộ tăng +35% tốc độ di chuyển cơ bản).
  - Bước 2: Đi về phía Bắc tiến vào bãi cỏ cao đầu Route 1; kích hoạt hoạt cảnh Giáo Sư Oak ngăn lại vì nguy hiểm khi chưa có Pokémon đồng hành và đưa bạn về Phòng Nghiên Cứu.
  - Bước 3: Gặp đối thủ truyền kiếp Rival Blue; chọn 1 trong 3 Pokémon Khởi Đầu trên bàn thí nghiệm: **Bulbasaur** (#001), **Charmander** (#004), hoặc **Squirtle** (#007) ở Lv.5. Rival Blue tự động chọn loài có hệ khắc chế ×2.0 đối với lựa chọn của bạn.
  - Bước 4: Tham gia **Trận Đấu Rival Blue (Lần 1/8)** ngay trong Phòng Lab để làm quen giao diện chiến đấu theo lượt, thanh STAB (×1.5 sát thương đồng hệ) và giảm chỉ số cơ bản.
  - Bước 5: Hồi phục đội hình tại Máy Hồi Sức trong Phòng Lab, nhận chỉ dẫn lên đường sang Viridian City qua Route 1.
- **Trận đánh / Thử thách then chốt — Trận Đấu Khởi Đầu vs Rival Blue (Lần 1/8 — Đội hình 1 Pokémon tương ứng hệ khắc Starter của bạn)**:
  Tùy chọn bạn lấy Bulbasaur (Blue lấy Charmander), Charmander (Blue lấy Squirtle), hay Squirtle (Blue lấy Bulbasaur). Dưới đây là thông số chuẩn của cả 3 Starter ứng cử viên của Rival Blue:

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Charmander** (`#004`)<br>_Nếu bạn chọn Bulbasaur_ | 5 | Fire (Lửa) | `39/52/43/60/50/65 (BST 309)` | Blaze (Rực Cháy) | **Scratch (Cào Móng)** [Normal • Vật Lý • Pow 40 • Acc 100% • PP 35]<br>**Growl (Gầm Gừ)** [Normal • Trạng Thái • Pow — • Acc 100% • PP 40]<br>**Ember (Tia Lửa)** [Fire • Đặc Biệt • Pow 40 • Acc 100% • PP 25] | Yếu ×2.0: Water (Nước), Ground (Đất), Rock (Đá)<br>*Chiến thuật:* Ember gây ×2.0 lên Bulbasaur (Cỏ/Độc); nên dùng Growl trước hoặc tấn công liên tục. |
| **Squirtle** (`#007`)<br>_Nếu bạn chọn Charmander_ | 5 | Water (Nước) | `44/48/65/50/64/43 (BST 314)` | Torrent (Thác Lũ) | **Tackle (Húc Thân)** [Normal • Vật Lý • Pow 40 • Acc 100% • PP 35]<br>**Tail Whip (Quẫy Đuôi)** [Normal • Trạng Thái • Pow — • Acc 100% • PP 30]<br>**Water Gun (Súng Nước)** [Water • Đặc Biệt • Pow 40 • Acc 100% • PP 25] | Yếu ×2.0: Grass (Cỏ), Electric (Điện)<br>*Chiến thuật:* Water Gun gây ×2.0 lên Charmander (Lửa); tránh kéo dài khiến Tail Whip giảm DEF. |
| **Bulbasaur** (`#001`)<br>_Nếu bạn chọn Squirtle_ | 5 | Grass (Cỏ) / Poison (Độc) | `45/49/49/65/65/45 (BST 318)` | Overgrow (Tăng Trưởng Cỏ) | **Tackle (Húc Thân)** [Normal • Vật Lý • Pow 40 • Acc 100% • PP 35]<br>**Growl (Gầm Gừ)** [Normal • Trạng Thái • Pow — • Acc 100% • PP 40]<br>**Vine Whip (Roi Dây Leo)** [Grass • Vật Lý • Pow 45 • Acc 100% • PP 25] | Yếu ×2.0: Fire (Lửa), Ice (Băng), Flying (Bay), Psychic (Tâm Linh)<br>*Chiến thuật:* Vine Whip gây ×2.0 lên Squirtle (Nước); ưu tiên dùng Tackle tích lũy sát thương sớm. |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `250` | Pokédollar: `1.000 ₽`
  - Pokémon Khởi Đầu Lv.5 (Bulbasaur / Charmander / Squirtle — IV tối thiểu 15 mỗi chỉ số)
  - Vật phẩm: `5× Potion`, `1× Running Shoes`, `1× Town Map (Bản Đồ Kanto)`
  - Trang phục Hệ (Slot `Mũ/Đầu` — Tier I chuẩn `03`): **Mũ Lưỡi Trai Khởi Hành (`Origin Field Cap`)** thuộc **Bộ Lữ Khách Nguyên Bản (*Wanderer's Classic Attire* — Hệ Normal)** *(Mặc đủ 2 món kích hoạt Set Bonus PvE: `+15%` tỷ lệ bắt Normal, `+15%` EXP Normal, `-20%` thể lực chạy; tắt 100% trong PvP Rank)*

#### `MQ-02` — Bưu Kiện Giáo Sư Oak, Pokédex & Thử Thách Route 22
- **Chương**: Chương 0 — Mở Màn: Thị Trấn Pallet & Bưu Kiện Của Giáo Sư Oak | **Cấp độ khuyến nghị**: `Lv. 5–9` | **Chế độ**: `Open World + Solo Phased (Trận Tùy chọn Canon Blue Route 22)`
- **Địa điểm**: Route 1 → Viridian City Poké Mart → Pallet Town (Oak's Lab) → Route 22 (Tây Viridian)
- **Điều kiện mở khóa**: Hoàn thành `MQ-01`
- **NPC giao nhiệm vụ**: Nhân viên Poké Mart Viridian (Viridian City) | **NPC trả nhiệm vụ**: Giáo Sư Oak (Oak's Lab)
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1: Băng qua bãi cỏ Route 1, trải nghiệm trận chiến với Pokémon hoang dã đầu tiên (**Pidgey** và **Rattata** Lv.2–4) và nhận mẫu Potion miễn phí từ Nhân viên Quảng bá Poké Mart dọc đường.
  - Bước 2: Tiến vào Viridian City, ghé thăm Trung Tâm Pokémon (Pokémon Center) để kích hoạt điểm dịch chuyển Teleport Beacon đầu tiên và thử quầy hồi phục của Y tá Joy.
  - Bước 3: Bước vào Viridian Poké Mart; chủ cửa hàng nhờ bạn chuyển gấp **Bưu Kiện Oak (Oak's Parcel)** về Pallet Town (khóa chức năng mua sắm cao cấp cho đến khi giao xong).
  - Bước 4: Quay về Pallet Town theo các gờ nhảy một chiều trên Route 1 để rút ngắn đường đi, giao Bưu Kiện cho Giáo Sư Oak và nhận **Pokédex Thế Hệ Mới** (mở khóa `SQ-01` và chuỗi `RQ-01` → `RQ-10`).
  - Bước 5 (**Sự kiện Tùy chọn Canon — Trận Đấu Rival Blue Lần 2/8 tại Route 22**): Trước khi tiến lên Rừng Viridian, rẽ sang phía Tây Viridian City tiến vào **Route 22** (khu vực có **Mankey** & **Nidoran** cực hữu ích trước Gym Brock) để chạm trán **Rival Blue (Lần 2/8)** với bộ đôi `Pidgey` Lv.9 + Starter Lv.9 (khớp 100% `01_storyline_canon.md` Trận 0.2A/B/C)!
- **Trận đánh / Thử thách then chốt — Khám Phá Route 1 & Trận Chạm Trán Tùy Chọn Canon vs Rival Blue (Lần 2/8 — Route 22)**:
  Hoàn thành bắt/hạ quái Route 1 (Pidgey/Rattata) và (tùy chọn Canon rất khuyến nghị) đánh bại Rival Blue lần 2/8 tại Route 22 với đội hình 2 Pokémon Lv.9 (Pidgey + Starter khắc hệ của bạn; hiển thị mẫu biến thể Charmander — tương ứng đổi sang Squirtle hoặc Bulbasaur Lv.9):

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Pidgey** (`#016`)<br>_Blue Route 22 #1 (Tùy chọn Canon)_ | 9 | Normal (Thường) / Flying (Bay) | `40/45/40/35/35/56 (BST 251)` | Keen Eye (Mắt Tinh) | **Tackle (Húc Thân)** [Normal • Vật Lý • Pow 40 • Acc 100% • PP 35]<br>**Sand Attack (Tung Cát)** [Ground • Trạng Thái • Pow — • Acc 100% • PP 15]<br>**Gust (Gió Lốc)** [Flying • Đặc Biệt • Pow 40 • Acc 100% • PP 35] | Yếu ×2.0: Electric (Điện), Ice (Băng), Rock (Đá) ; Miễn nhiễm ×0.0: Ground (Đất), Ghost (Ma)<br>*Chiến thuật:* Tốc độ SPE 56 nhanh; mở màn giảm độ chính xác bằng Sand Attack và rỉa máu bằng Gust. |
| **Charmander** (`#004`)<br>_Blue Route 22 #2 (Hoặc Squirtle / Bulbasaur Lv.9)_ | 9 | Fire (Lửa) | `39/52/43/60/50/65 (BST 309)` | Blaze (Rực Cháy) | **Scratch (Cào Móng)** [Normal • Vật Lý • Pow 40 • Acc 100% • PP 35]<br>**Growl (Gầm Gừ)** [Normal • Trạng Thái • Pow — • Acc 100% • PP 40]<br>**Ember (Tia Lửa)** [Fire • Đặc Biệt • Pow 40 • Acc 100% • PP 25] | Yếu ×2.0: Water (Nước), Ground (Đất), Rock (Đá)<br>*Chiến thuật:* Nếu chọn Charmander → Blue dùng Squirtle (Water Gun); nếu chọn Squirtle → Blue dùng Bulbasaur (Vine Whip + Leech Seed). |
| **Rattata** (`#019`)<br>_Hoang dã Route 1 tiêu chuẩn_ | 4 | Normal (Thường) | `30/56/35/25/35/72 (BST 253)` | Guts (Ý Chí Thép) | **Tackle (Húc Thân)** [Normal • Vật Lý • Pow 40 • Acc 100% • PP 35]<br>**Tail Whip (Quẫy Đuôi)** [Normal • Trạng Thái • Pow — • Acc 100% • PP 30]<br>**Quick Attack (Tấn Công Nhanh)** [Normal • Vật Lý • Pow 40 • Acc 100% • PP 30] | Yếu ×2.0: Fighting (Giác Đấu) ; Miễn nhiễm ×0.0: Ghost (Ma)<br>*Chiến thuật:* Quick Attack có độ ưu tiên +1, luôn ra đòn trước các chiêu thường. |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `400` (+`250` nếu thắng Trận Tùy chọn Blue Route 22) | Pokédollar: `1.500 ₽` (+`360 ₽` từ Blue)
  - Vật phẩm: `1× Pokédex (Mở khóa Hệ thống Nghiên Cứu Loài)`, `10× Poké Ball`, `3× Antidote`
  - Mở khóa chức năng: `Cửa hàng Poké Mart Viridian`, `Nhiệm vụ phụ SQ-01` và `Chuỗi RQ-01`
  - Nguyên liệu Trang phục Hệ (Tier I chuẩn `03`): `5× Mảnh Tinh Thể Gió` (chế tạo **Bộ Không Kỵ Trường Phong — Skyward Aviator Harness**)

### Chương 1 — Huy Hiệu Đá (Boulder Badge): Rừng Viridian & Pewter City

#### `MQ-03` — Vượt Rừng Viridian & Bóng Ma Của Đội Hỏa Tiễn
- **Chương**: Chương 1 — Huy Hiệu Đá (Boulder Badge): Rừng Viridian & Pewter City | **Cấp độ khuyến nghị**: `Lv. 7–11` | **Chế độ**: `Open World + Solo Phased (Điểm chạm trán Rocket)`
- **Địa điểm**: Viridian City → Route 2 (Nam) → Viridian Forest → Route 2 (Bắc) → Pewter City
- **Điều kiện mở khóa**: Hoàn thành `MQ-02` (Khuyến nghị làm xong `SQ-01` để có kỹ năng bắt chuẩn)
- **NPC giao nhiệm vụ**: Cảnh Sát Jenny (Cổng Bắc Viridian City) | **NPC trả nhiệm vụ**: Cảnh Sát Jenny (Cổng Nam Pewter City)
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1: Báo danh với Cảnh Sát Jenny tại Cổng Bắc Viridian City; nhận tin báo có kẻ lạ mặt mặc đồng phục đen chữ R đang đặt bẫy điện bắt trộm **Pikachu** trong Rừng Viridian.
  - Bước 2: Thăm dò Rừng Viridian nhiều lối rẽ, giao đấu với ít nhất 3 Bug Catcher (người bắt côn trùng dùng **Caterpie**, **Weedle**, **Kakuna** — lưu ý mang Antidote trị độc từ `Poison Sting`).
  - Bước 3: Lần theo vết sém điện ở khu vực góc Tây Bắc của rừng, phát hiện Trinh Sát Team Rocket đang dồn ép một chú **Pikachu** hoang dã bị thương.
  - Bước 4: Đánh bại Trinh Sát Team Rocket để phá lồng bẫy, cứu chú Pikachu (mở tỷ lệ gặp Pikachu hoang dã tăng nhẹ trong rừng và ghi dấu vị trí Khu rừng ẩn phía Đông chứa Rương Bí mật `TM39 Bullet Seed` mở bằng `BFS-01 Cut` sau này!).
  - Bước 5: Thoát khỏi cửa Bắc Rừng Viridian tiến vào Pewter City, báo cáo lại cho Cảnh Sát Jenny để nhận thưởng.
- **Trận đánh / Thử thách then chốt — Trận Chiến Phá Bẫy vs Trinh Sát Team Rocket (Rocket Scout)**:
  Lần chạm trán đầu tiên với tổ chức tội phạm Team Rocket. Đội hình của hắn chuyên dùng chiêu gây Độc và giảm phòng thủ.

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Ekans** (`#023`)<br>_Mở màn giảm ATK_ | 9 | Poison (Độc) | `35/60/44/40/54/55 (BST 288)` | Intimidate (Uy Hiếp) | **Poison Sting (Kim Độc)** [Poison • Vật Lý • Pow 15 • Acc 100% • PP 35]<br>**Leer (Lườm Sắc)** [Normal • Trạng Thái • Pow — • Acc 100% • PP 30]<br>**Bite (Cắn Xé)** [Dark • Vật Lý • Pow 60 • Acc 100% • PP 25] | Yếu ×2.0: Ground (Đất), Psychic (Tâm Linh)<br>*Chiến thuật:* Intimidate giảm ATK của bạn 1 bậc khi ra sân; nên chuyển sang đòn Special hoặc đổi Pokémon. |
| **Zubat** (`#041`)<br>_Gây rối loạn_ | 9 | Poison (Độc) / Flying (Bay) | `40/45/35/30/40/55 (BST 245)` | Inner Focus (Tập Trung Nội Tâm) | **Bite (Cắn Xé)** [Dark • Vật Lý • Pow 60 • Acc 100% • PP 25]<br>**Wing Attack (Cánh Chém)** [Flying • Vật Lý • Pow 60 • Acc 100% • PP 35]<br>**Confuse Ray (Tia Mê Hoặc)** [Ghost • Trạng Thái • Pow — • Acc 100% • PP 10] | Yếu ×2.0: Electric (Điện), Ice (Băng), Psychic (Tâm Linh), Rock (Đá) ; Miễn nhiễm ×0.0: Ground (Đất)<br>*Chiến thuật:* Inner Focus miễn nhiễm choáng (Flinch); ưu tiên đánh bằng Electric/Rock/Ice/Psychic. |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `650` | Pokédollar: `2.200 ₽`
  - TM (Bản đồ chỉ điểm Rương Bí mật Khu rừng ẩn phía Đông Rừng Viridian cần `BFS-01 Cut` — hoặc nhận bản thử nghiệm sớm): `TM39` **Bullet Seed (Đạn Hạt Liên Hoàn)** (Grass (Cỏ) • Vật Lý • Pow 25 • Acc 100% • PP 30)
  - Vật phẩm: `5× Poké Ball`, `3× Antidote`, `2× Paralyze Heal`, `1× Oran Berry Pack (5 quả)`
  - Nguyên liệu Trang phục Hệ (Tier I chuẩn `03`): `6× Mảnh Tinh Thể Côn Trùng` (chế tạo **Bộ Thợ Săn Giáp Trùng — Chitin Tracker Carapace**) + `4× Mảnh Tinh Thể Điện` (chế tạo **Bộ Kỹ Sư Xung Điện — Voltstrike Engineer Rig**)

#### `MQ-04` — Huy Hiệu Đá Tảng Pewter
- **Chương**: Chương 1 — Huy Hiệu Đá (Boulder Badge): Rừng Viridian & Pewter City | **Cấp độ khuyến nghị**: `Lv. 11–14` | **Chế độ**: `Solo Phased (Đấu trường Hội Quán chính thức)`
- **Địa điểm**: Pewter City → Pewter City Gym
- **Điều kiện mở khóa**: Hoàn thành `MQ-03`
- **NPC giao nhiệm vụ**: Hướng Dẫn Viên Hội Quán (Clyde tại sảnh Pewter Gym) | **NPC trả nhiệm vụ**: Gym Leader Brock (Pewter City Gym)
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1: Tham quan Pewter City, hồi phục đội hình và ghé Bảo Tàng Khoa Học Pewter để nghe giới thiệu về đá cổ đại và hóa thạch Kanto.
  - Bước 2: Đăng ký khiêu chiến tại Pewter City Gym; gặp Clyde để nhận lời khuyên khắc hệ (`Water` và `Grass` gây ×4.0 sát thương lên song hệ `Rock / Ground` của Brock!).
  - Bước 3: Vượt qua đệ tử gác cửa Camper Liam (dùng **Geodude** Lv.11) để mở đường lên sàn đấu trung tâm.
  - Bước 4: Khiêu chiến **Gym Leader Brock — Bậc Thầy Đá Tảng** trong trận đấu chuẩn 2v2 đơn đấu (Singles), hóa giải combo `Defense Curl` + `Rock Tomb` làm chậm tốc độ.
  - Bước 5: Nhận **Boulder Badge (Huy Hiệu Đá Tảng #1)** giúp Pokémon đến Lv.20 tuân lệnh tuyệt đối và mở quyền sử dụng **`BFS-02 Flash`** & **`BFS-03 Rock Smash`** ngoài bản đồ.
- **Trận đánh / Thử thách then chốt — Trận Tranh Huy Hiệu #1 vs Gym Leader Brock**:
  Đội hình song hệ Rock/Ground có chỉ số DEF cực cao (Onix DEF 160!), nhưng yếu chí mạng ×4.0 trước hệ Water và Grass, đồng thời SpD rất thấp (Geodude SpD 30, Onix SpD 45).

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Geodude** (`#074`) | 12 | Rock (Đá) / Ground (Đất) | `40/80/100/30/30/20 (BST 300)` | Rock Head (Đầu Đá) | **Tackle (Húc Thân)** [Normal • Vật Lý • Pow 40 • Acc 100% • PP 35]<br>**Defense Curl (Cuộn Phòng Thủ)** [Normal • Trạng Thái • Pow — • Acc ∞ • PP 40]<br>**Mud Slap (Vả Bùn)** [Ground • Đặc Biệt • Pow 20 • Acc 100% • PP 10]<br>**Rock Throw (Ném Đá)** [Rock • Vật Lý • Pow 50 • Acc 90% • PP 15] | Yếu ×4.0: Water (Nước), Grass (Cỏ) ; Yếu ×2.0: Ice (Băng), Fighting (Giác Đấu), Ground (Đất), Steel (Thép) ; Miễn nhiễm ×0.0: Electric (Điện)<br>*Chiến thuật:* Dễ bị hạ trong 1 đòn bởi Water Gun hoặc Vine Whip (×4.0). |
| **Onix** (`#095`)<br>_Chủ lực Gym #1_ | 14 | Rock (Đá) / Ground (Đất) | `35/45/160/30/45/70 (BST 385)` | Sturdy (Vững Chắc)<br>*Cầm:* Oran Berry | **Tackle (Húc Thân)** [Normal • Vật Lý • Pow 40 • Acc 100% • PP 35]<br>**Bind (Trói Chặt)** [Normal • Vật Lý • Pow 15 • Acc 85% • PP 20]<br>**Rock Tomb (Lăng Mộ Đá)** [Rock • Vật Lý • Pow 60 • Acc 95% • PP 15]<br>**Stealth Rock (Đá Ngầm)** [Rock • Trạng Thái • Pow — • Acc ∞ • PP 20] | Yếu ×4.0: Water (Nước), Grass (Cỏ) ; Yếu ×2.0: Ice (Băng), Fighting (Giác Đấu), Ground (Đất), Steel (Thép) ; Miễn nhiễm ×0.0: Electric (Điện)<br>*Chiến thuật:* Sturdy ngăn bị hạ trong 1 hit khi đầy máu (giữ lại 1 HP); cẩn thận Rock Tomb hạ SPE mỗi lượt. |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `1.200` | Pokédollar: `3.500 ₽`
  - Huy hiệu: **Boulder Badge (Huy Hiệu Đá Tảng #1)** — Mở quyền dùng **`BFS-02 Flash`** (`SQ-15`) và **`BFS-03 Rock Smash`** (`MQ-05`)
  - TM (Thưởng Gym 1 chuẩn `07`): `TM01` **Rock Tomb (Lăng Mộ Đá)** (Rock (Đá) • Vật Lý • Pow 60 • Acc 95% • PP 15)
  - Trang phục Hệ (Slot `Mũ/Đầu` — Tier I chuẩn `03`): **Mũ Bảo Hộ Đèn Pha Khoáng Thạch (`Caver's Headlamp Helmet`)** + `5× Mảnh Tinh Thể Đá` thuộc **Bộ Thợ Mỏ Cự Thạch (*Monolith Excavator Suit* — Hệ Rock)** *(Set 2 món: `+18%` bắt Rock, `+30%` khoáng thạch & Hóa thạch; Set 4 món: Miễn Sập Đá, mở Mỏ Pha Lê Ngầm Mt. Moon & `+25%` HA)*

### Chương 2 — Huy Hiệu Thác Nước (Cascade Badge): Mt. Moon, Cầu Nugget & Cerulean City

#### `MQ-05` — Âm Mưu Hóa Thạch Tại Núi Trăng
- **Chương**: Chương 2 — Huy Hiệu Thác Nước (Cascade Badge): Mt. Moon, Cầu Nugget & Cerulean City | **Cấp độ khuyến nghị**: `Lv. 14–18` | **Chế độ**: `Open World + Party Co-op (1–4 người trong hang)`
- **Địa điểm**: Route 3 → Mt. Moon (1F, B1F, B2F) → Route 4 → Cerulean City
- **Điều kiện mở khóa**: Hoàn thành `MQ-04` (Có Boulder Badge)
- **NPC giao nhiệm vụ**: Nhà Khảo Cổ Học & Nhóm Thợ Mỏ (Cổng Tây Mt. Moon, Route 3) | **NPC trả nhiệm vụ**: Nhà Khảo Cổ Học (Pokémon Center Route 4 / Cerulean City)
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1: Di chuyển qua Route 3, vượt qua các HLV trẻ tuổi và ghé Pokémon Center chân núi Mt. Moon (nơi mở khóa `SQ-03 Thương vụ Magikarp 500đ`).
  - Bước 2: Giúp Nhóm Thợ Mỏ khai thông sạt lở cửa hang để nhận **Búa Phá Đá Đồng Hành**, mở khóa chính thức **`BFS-03 Rock Smash`** (yêu cầu Boulder Badge, khớp `07` Phần 3).
  - Bước 3: Khám phá 3 tầng hang Mt. Moon (1F → B1F → B2F), thu thập 1 **Moon Stone** rơi cạnh bãi nhảy **Clefairy** và đánh đuổi 3 nhóm lính Team Rocket đang cướp quặng thiên thạch.
  - Bước 4: Tại tầng sâu B2F, chạm trán **Chỉ Huy Tiền Phương Proton** (1 trong Tứ Trụ Team Rocket) đang chỉ huy vận chuyển các khối hóa thạch cổ; đánh bại hắn để bảo vệ hang hóa thạch (đồng thời mở khóa sự kiện chọn hóa thạch `SQ-02`).
  - Bước 5: Đi ra cửa Đông tiến xuống dốc một chiều Route 4 để đặt chân đến thành phố nước Cerulean City.
- **Trận đánh / Thử thách then chốt — Trận Bảo Vệ Hang Đá vs Chỉ Huy Tiền Phương Team Rocket — Proton**:
  Đội hình quấy rối đặc trưng của Chỉ huy Proton (Tứ Trụ Team Rocket) tận dụng Độc và né tránh trong không gian hang tối.

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Zubat** (`#041`) | 15 | Poison (Độc) / Flying (Bay) | `40/45/35/30/40/55 (BST 245)` | Inner Focus (Tập Trung Nội Tâm) | **Wing Attack (Cánh Chém)** [Flying • Vật Lý • Pow 60 • Acc 100% • PP 35]<br>**Bite (Cắn Xé)** [Dark • Vật Lý • Pow 60 • Acc 100% • PP 25]<br>**Confuse Ray (Tia Mê Hoặc)** [Ghost • Trạng Thái • Pow — • Acc 100% • PP 10]<br>**Poison Fang (Nanh Kịch Độc)** [Poison • Vật Lý • Pow 50 • Acc 100% • PP 15] | Yếu ×2.0: Electric (Điện), Ice (Băng), Psychic (Tâm Linh), Rock (Đá) ; Miễn nhiễm ×0.0: Ground (Đất)<br>*Chiến thuật:* Ưu tiên chiêu TM01 Rock Tomb vừa nhận từ Brock (×2.0). |
| **Koffing** (`#109`)<br>_Miễn nhiễm Đất nhờ Levitate_ | 16 | Poison (Độc) | `40/65/95/60/45/35 (BST 340)` | Levitate (Lơ Lửng)<br>*Cầm:* Pecha Berry | **Smog (Khói Độc)** [Poison • Đặc Biệt • Pow 30 • Acc 70% • PP 20]<br>**Sludge (Bùn Độc)** [Poison • Đặc Biệt • Pow 65 • Acc 100% • PP 20]<br>**Tackle (Húc Thân)** [Normal • Vật Lý • Pow 40 • Acc 100% • PP 35]<br>**Toxic (Kịch Độc)** [Poison • Trạng Thái • Pow — • Acc 90% • PP 10] | Yếu ×2.0: Ground (Đất), Psychic (Tâm Linh)<br>*Chiến thuật:* Levitate miễn nhiễm hoàn toàn Ground; dùng Psychic (×2.0) hoặc đòn Special mạnh để áp đảo SpD 45. |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `1.500` | Pokédollar: `4.200 ₽`
  - Kỹ năng Địa hình (khớp `07` Phần 3): Mở khóa **`BFS-03 Rock Smash (Đập Đá Ẩn)`** — Chiêu liên kết: `Rock Smash` [Fighting • Vật Lý • Pow 40 • Acc 100% • PP 15]
  - TM (Thưởng Cốt truyện Mt. Moon chuẩn `07`) & Sách Truyền Chiêu Cổng Mt. Moon: `TM28` **Taunt (Khiêu Khích)** (Dark (Bóng Tối) • Trạng Thái • Pow — • Acc 100% • PP 20) và **Sách Truyền Chiêu (Move Tutor Scroll): Mega Punch (Siêu Quyền)** (Normal (Thường) • Vật Lý • Pow 80 • Acc 85% • PP 20)
  - Vật phẩm: `1× Moon Stone`, `5× Great Ball`, `3× Super Potion`
  - Nguyên liệu Trang phục Hệ (Tier I chuẩn `03`): `6× Mảnh Tinh Thể Tiên` (chế tạo **Bộ Nguyệt Hoa Yêu Tinh — Moonblossom Enchanter Attire**) + `5× Mảnh Tinh Thể Đá` (chế tạo **Bộ Thợ Mỏ Cự Thạch — Monolith Excavator Suit**)

#### `MQ-06` — Thử Thách Cầu Nugget & Tên Trộm Kỹ Năng Cerulean
- **Chương**: Chương 2 — Huy Hiệu Thác Nước (Cascade Badge): Mt. Moon, Cầu Nugget & Cerulean City | **Cấp độ khuyến nghị**: `Lv. 17–20` | **Chế độ**: `Open World + Solo Phased (Đấu Rival & Cầu Nugget)`
- **Địa điểm**: Cerulean City → Route 24 (Cầu Nugget) → Route 25 → Cerulean Back Garden
- **Điều kiện mở khóa**: Hoàn thành `MQ-05`
- **NPC giao nhiệm vụ**: Cảnh Sát Jenny (Ngôi nhà bị trộm tại Cerulean City) | **NPC trả nhiệm vụ**: Chủ nhà bị trộm (Cerulean City)
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1: Tiến về phía Bắc Cerulean City hướng ra Cầu Nugget; chạm trán **Rival Blue (Lần 3/8)** với đội hình 4 Pokémon đã được mở rộng.
  - Bước 2: Chấp nhận thử thách liên hoàn **5 Huấn Luyện Viên Cầu Nugget** trên Route 24 (được hồi máu tự động sau khi kết thúc nếu chiến thắng chuỗi 5 trận).
  - Bước 3: Đánh bại thành viên ẩn danh Team Rocket đứng cuối cầu mạo danh chiêu mộ hội viên mới, đoạt phần thưởng **1× Nugget** (bán được 5.000 ₽) và tiếp tục sang Route 25 (kết nối `SQ-04 Giải cứu Bill` và gợi ý Lễ hội Hoa Tiên Cerulean Cape mở `TM37 Play Rough`).
  - Bước 4: Quay lại ngôi nhà bị đục tường tại phía Đông Bắc Cerulean City, lần theo dấu chân ra khu vườn sau nhà và truy bắt Tên Trộm Rocket đang cầm Cuộn Sách Truyền Chiêu.
  - Bước 5: Hạ gục Tên Trộm Rocket, thu hồi **Sách Truyền Chiêu `Dig`** và mở lối thông xuống Route 5 hướng về phía Nam.
- **Trận đánh / Thử thách then chốt — Trận Chiến Cầu Nugget vs Rival Blue (Lần 3/8)**:
  Blue đã bắt thêm Abra tốc độ cao và Rattata/Pidgeotto. Dưới đây là khung đội hình 4 Pokémon chuẩn Canon `01` Trận 2.2B của Blue (ô thứ 4 là Starter Lv.18 — hiển thị mẫu **Squirtle** khi người chơi chọn Charmander; đổi tương ứng **Bulbasaur** / **Charmander** Lv.18 theo lựa chọn khởi đầu của bạn):

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Pidgeotto** (`#017`) | 17 | Normal (Thường) / Flying (Bay) | `63/60/55/50/50/71 (BST 349)` | Keen Eye (Mắt Tinh) | **Gust (Gió Lốc)** [Flying • Đặc Biệt • Pow 40 • Acc 100% • PP 35]<br>**Quick Attack (Tấn Công Nhanh)** [Normal • Vật Lý • Pow 40 • Acc 100% • PP 30]<br>**Sand Attack (Tung Cát)** [Ground • Trạng Thái • Pow — • Acc 100% • PP 15]<br>**Wing Attack (Cánh Chém)** [Flying • Vật Lý • Pow 60 • Acc 100% • PP 35] | Yếu ×2.0: Electric (Điện), Ice (Băng), Rock (Đá) ; Miễn nhiễm ×0.0: Ground (Đất), Ghost (Ma)<br>*Chiến thuật:* SPE 71 nhanh; đánh khắc bằng TM01 Rock Tomb hoặc đòn Electric. |
| **Abra** (`#063`) | 16 | Psychic (Tâm Linh) | `25/20/15/105/55/90 (BST 310)` | Synchronize (Đồng Bộ Trạng Thái) | **Teleport (Dịch Chuyển Tức Thời)** [Psychic • Trạng Thái • Pow — • Acc ∞ • PP 20]<br>**Psyshock (Sốc Tâm Linh)** [Psychic • Đặc Biệt • Pow 80 • Acc 100% • PP 10]<br>**Flash (Ánh Sáng Chói)** [Normal • Trạng Thái • Pow — • Acc 100% • PP 20] | Yếu ×2.0: Bug (Côn Trùng), Ghost (Ma), Dark (Bóng Tối)<br>*Chiến thuật:* DEF chỉ 15 cực mỏng nên dễ bị hạ nhanh bằng đòn Physical, nhưng SpA 105 rất nguy hiểm nếu để tung chiêu TM hợp lệ Psyshock *(trong Canon Story `01`, Abra Lv.16 chỉ dùng Teleport)*. |
| **Rattata** (`#019`) | 15 | Normal (Thường) | `30/56/35/25/35/72 (BST 253)` | Run Away (Chạy Trốn) | **Quick Attack (Tấn Công Nhanh)** [Normal • Vật Lý • Pow 40 • Acc 100% • PP 30]<br>**Hyper Fang (Nanh Cực Độc)** [Normal • Vật Lý • Pow 80 • Acc 90% • PP 15]<br>**Tail Whip (Quẫy Đuôi)** [Normal • Trạng Thái • Pow — • Acc 100% • PP 30]<br>**Bite (Cắn Xé)** [Dark • Vật Lý • Pow 60 • Acc 100% • PP 25] | Yếu ×2.0: Fighting (Giác Đấu) ; Miễn nhiễm ×0.0: Ghost (Ma)<br>*Chiến thuật:* Hyper Fang có Pow 80 rất đau ở giai đoạn đầu game. |
| **Squirtle** (`#007`)<br>_Đại diện Starter Canon Lv.18 (Hoặc Bulbasaur / Charmander Lv.18 — khớp 01 Trận 2.2B)_ | 18 | Water (Nước) | `44/48/65/50/64/43 (BST 314)` | Torrent (Thác Lũ) | **Tackle (Húc Thân)** [Normal • Vật Lý • Pow 40 • Acc 100% • PP 35]<br>**Withdraw (Rút Vào Mai)** [Water • Trạng Thái • Pow — • Acc ∞ • PP 40]<br>**Water Gun (Súng Nước)** [Water • Đặc Biệt • Pow 40 • Acc 100% • PP 25]<br>**Bite (Cắn Xé)** [Dark • Vật Lý • Pow 60 • Acc 100% • PP 25] | Yếu ×2.0: Grass (Cỏ), Electric (Điện)<br>*Chiến thuật:* Khi HP dưới 1/3 sẽ kích hoạt Torrent/Overgrow/Blaze tăng ×1.5 sát thương đồng hệ; dùng Electric hoặc Grass (×2.0) khắc chế Squirtle. |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `1.850` | Pokédollar: `5.000 ₽`
  - Kỹ năng Truyền Chiêu: **Sách Truyền Chiêu #15 (Move Tutor Scroll): Dig (Đào Hang)** (Ground (Đất) • Vật Lý • Pow 80 • Acc 100% • PP 10) *(tách hoàn toàn khỏi 8 mã `BFS-01`→`BFS-08` khớp `01` Mục 1.5 & `07` Phần 3; Pokémon trong đội học `Dig` vẫn thoát hang nhanh không tốn Escape Rope & đào tường đất Khoang Ngầm Hang Diglett `SQ-15`!)*
  - Vật phẩm: `1× Nugget`, `5× Great Ball`, `3× Super Potion`
  - Nguyên liệu Trang phục Hệ (Tier I chuẩn `03`): `6× Mảnh Tinh Thể Đất` (chế tạo **Bộ Du Mục Sa Mạc — Duneshatter Nomad Armor**)

#### `MQ-07` — Huy Hiệu Thác Nước Cerulean
- **Chương**: Chương 2 — Huy Hiệu Thác Nước (Cascade Badge): Mt. Moon, Cầu Nugget & Cerulean City | **Cấp độ khuyến nghị**: `Lv. 19–22` | **Chế độ**: `Solo Phased (Đấu trường Hội Quán chính thức)`
- **Địa điểm**: Cerulean City → Cerulean City Gym
- **Điều kiện mở khóa**: Hoàn thành `MQ-06`
- **NPC giao nhiệm vụ**: Hướng Dẫn Viên Hội Quán (Sảnh Cerulean Gym) | **NPC trả nhiệm vụ**: Gym Leader Misty (Cerulean City Gym)
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1: Chuẩn bị đội hình khắc chế Hệ `Water` (`Grass` và `Electric` gây ×2.0; lưu ý **Starmie** mang song hệ `Water / Psychic` nên còn yếu thêm ×2.0 trước `Bug`, `Ghost`, `Dark`!).
  - Bước 2: Bước lên hệ thống cầu nổi bể bơi trong Cerulean Gym, đánh bại 2 HLV Swimmer và Picnicker chắn đường.
  - Bước 3: Đối thoại và khiêu chiến **Gym Leader Misty — Mỹ Nhân Ngư Nghịch Ngợm** trên đài phun nước trung tâm.
  - Bước 4: Vượt qua áp lực tốc độ cực lớn của **Starmie** (SPE 115, SpA 100) với đòn `Water Pulse` có tỷ lệ gây hỗn loạn và `Recover` hồi 50% máu.
  - Bước 5: Giành **Cascade Badge (Huy Hiệu Thác Nước #2)** nâng mức tuân lệnh lên Lv.30 và mở quyền sử dụng **`BFS-01 Cut`** ngoài bản đồ.
- **Trận đánh / Thử thách then chốt — Trận Tranh Huy Hiệu #2 vs Gym Leader Misty**:
  Bức tường tốc độ đầu tiên của hành trình Kanto. Starmie có BST 520 vượt trội giai đoạn đầu game — người chơi cần tận dụng trạng thái Tê Liệt (Paralysis) hoặc đòn Grass/Electric/Dark chính xác.

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Staryu** (`#120`) | 18 | Water (Nước) | `30/45/55/70/55/85 (BST 340)` | Natural Cure (Hồi Phục Tự Nhiên) | **Tackle (Húc Thân)** [Normal • Vật Lý • Pow 40 • Acc 100% • PP 35]<br>**Water Pulse (Sóng Xung Nước)** [Water • Đặc Biệt • Pow 60 • Acc 100% • PP 20]<br>**Rapid Spin (Xoay Tròn Phá Bẫy)** [Normal • Vật Lý • Pow 50 • Acc 100% • PP 40]<br>**Recover (Tự Phục Hồi)** [Normal • Trạng Thái • Pow — • Acc ∞ • PP 5] | Yếu ×2.0: Grass (Cỏ), Electric (Điện)<br>*Chiến thuật:* Natural Cure giải trạng thái khi đổi người; tranh thủ hạ nhanh trước khi dùng Recover. |
| **Starmie** (`#121`)<br>_Chủ lực Gym #2 (BST 520)_ | 21 | Water (Nước) / Psychic (Tâm Linh) | `60/75/85/100/85/115 (BST 520)` | Natural Cure (Hồi Phục Tự Nhiên)<br>*Cầm:* Sitrus Berry | **Water Pulse (Sóng Xung Nước)** [Water • Đặc Biệt • Pow 60 • Acc 100% • PP 20]<br>**Psybeam (Tia Tâm Linh)** [Psychic • Đặc Biệt • Pow 65 • Acc 100% • PP 20]<br>**Rapid Spin (Xoay Tròn Phá Bẫy)** [Normal • Vật Lý • Pow 50 • Acc 100% • PP 40]<br>**Recover (Tự Phục Hồi)** [Normal • Trạng Thái • Pow — • Acc ∞ • PP 5] | Yếu ×2.0: Grass (Cỏ), Electric (Điện), Bug (Côn Trùng), Ghost (Ma), Dark (Bóng Tối)<br>*Chiến thuật:* SPE 115 và SpA 100 rất cao; song hệ Water/Psychic yếu ×2.0 trước Grass, Electric, Bug, Ghost, Dark. |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `2.200` | Pokédollar: `5.500 ₽`
  - Huy hiệu: **Cascade Badge (Huy Hiệu Thác Nước #2)** — Mở quyền sử dụng **`BFS-01 Cut`** ngoài bản đồ
  - TM (Thưởng Gym 2 chuẩn `07`): `TM02` **Water Pulse (Sóng Xung Nước)** (Water (Nước) • Đặc Biệt • Pow 60 • Acc 100% • PP 20)
  - Trang phục Hệ (Slot `Áo/Giáp` — Tier I chuẩn `03`): **Áo Lặn Vảy Lam Kháng Áp (`Cerulean Scale Wetsuit`)** + `5× Mảnh Tinh Thể Nước` thuộc **Bộ Kình Ngư Triều Dâng (*Tidecaller Diver Regalia* — Hệ Water)** *(Set 2 món: `+18%` bắt Water, `+25%` tốc độ Surf, `+20%` cá hiếm Super Rod)*

### Chương 3 — Huy Hiệu Sấm Sét (Thunder Badge): Du Thuyền S.S. Anne & Vermilion City

#### `MQ-08` — Du Thuyền S.S. Anne & Kỹ Năng Chặt Cây
- **Chương**: Chương 3 — Huy Hiệu Sấm Sét (Thunder Badge): Du Thuyền S.S. Anne & Vermilion City | **Cấp độ khuyến nghị**: `Lv. 21–24` | **Chế độ**: `Open World + Solo Phased (Khoang Thuyền Trưởng)`
- **Địa điểm**: Route 5 → Underground Path → Route 6 → Vermilion Harbor → Du Thuyền S.S. Anne
- **Điều kiện mở khóa**: Hoàn thành `MQ-07` và sở hữu `S.S. Ticket` (từ `SQ-04 Giải cứu Bill`)
- **NPC giao nhiệm vụ**: Thủy Thủ Gác Cảng (Vermilion Harbor) | **NPC trả nhiệm vụ**: Thuyền Trưởng S.S. Anne (Phòng Thuyền Trưởng tầng 2F)
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1: Xuống Route 5 (ghé ngang Nhà Giữ Trẻ mở đầu `SQ-17`), đi xuyên Hầm Ngầm Underground Path qua Route 6 tiến vào thành phố cảng Vermilion City.
  - Bước 2: Xuất trình **S.S. Ticket** tại cầu cảng Vermilion Harbor để lên du thuyền 5 sao S.S. Anne trước giờ nhổ neo.
  - Bước 3: Khám phá 3 tầng khoang tàu (1F, B1F, 2F), chiến đấu với các Quý Ông (Gentleman) và Thủy Thủ, thu thập vật phẩm quý trong bếp tàu (`Ether`, `Great Ball`, `Super Potion`) và bản thưởng sớm **`TM17 Brick Break`** ở khoang phụ.
  - Bước 4: Tại hành lang dẫn lên Phòng Thuyền Trưởng tầng 2F, đụng độ **Rival Blue (Lần 4/8)** trong trận chiến kiểm tra đội hình 4 Pokémon cân bằng.
  - Bước 5: Vào Phòng Thuyền Trưởng, dùng Kỹ thuật Bấm Huyệt trị chứng say sóng cho Thuyền Trưởng; nhận **Thiết Bị Chặt Cây Đồng Hành (`BFS-01 Cut`)** và rời tàu chứng kiến S.S. Anne rời cảng (trong bản MMORPG, tàu quay lại bến mỗi tuần để người chơi tham gia tiệc giao lưu).
- **Trận đánh / Thử thách then chốt — Trận Chiến Boong Tàu vs Rival Blue (Lần 4/8)**:
  Đội hình của Blue đã có Kadabra (SpA 120!) và Raticate với tốc độ cao. Cần mang theo Pokémon có đòn Dark/Bug/Ghost để dứt điểm Kadabra ngay lượt đầu.

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Pidgeotto** (`#017`) | 19 | Normal (Thường) / Flying (Bay) | `63/60/55/50/50/71 (BST 349)` | Keen Eye (Mắt Tinh) | **Wing Attack (Cánh Chém)** [Flying • Vật Lý • Pow 60 • Acc 100% • PP 35]<br>**Quick Attack (Tấn Công Nhanh)** [Normal • Vật Lý • Pow 40 • Acc 100% • PP 30]<br>**Gust (Gió Lốc)** [Flying • Đặc Biệt • Pow 40 • Acc 100% • PP 35]<br>**Sand Attack (Tung Cát)** [Ground • Trạng Thái • Pow — • Acc 100% • PP 15] | Yếu ×2.0: Electric (Điện), Ice (Băng), Rock (Đá) ; Miễn nhiễm ×0.0: Ground (Đất), Ghost (Ma)<br>*Chiến thuật:* Yếu ×2.0 trước Electric, Ice, Rock. |
| **Raticate** (`#020`) | 18 | Normal (Thường) | `55/81/60/50/70/97 (BST 413)` | Guts (Ý Chí Thép) | **Hyper Fang (Nanh Cực Độc)** [Normal • Vật Lý • Pow 80 • Acc 90% • PP 15]<br>**Quick Attack (Tấn Công Nhanh)** [Normal • Vật Lý • Pow 40 • Acc 100% • PP 30]<br>**Bite (Cắn Xé)** [Dark • Vật Lý • Pow 60 • Acc 100% • PP 25]<br>**Crunch (Nghiến Răng)** [Dark • Vật Lý • Pow 80 • Acc 100% • PP 15] | Yếu ×2.0: Fighting (Giác Đấu) ; Miễn nhiễm ×0.0: Ghost (Ma)<br>*Chiến thuật:* Cẩn thận kích hoạt Guts (+50% ATK) nếu bạn gây Độc/Bỏng/Tê Liệt lên Raticate! |
| **Kadabra** (`#064`)<br>_Nguy hiểm SpA 120_ | 20 | Psychic (Tâm Linh) | `40/35/30/120/70/105 (BST 400)` | Synchronize (Đồng Bộ Trạng Thái) | **Psybeam (Tia Tâm Linh)** [Psychic • Đặc Biệt • Pow 65 • Acc 100% • PP 20]<br>**Confusion (Sóng Hỗn Loạn)** [Psychic • Đặc Biệt • Pow 50 • Acc 100% • PP 25]<br>**Reflect (Tường Phản Vật Lý)** [Psychic • Trạng Thái • Pow — • Acc ∞ • PP 20]<br>**Recover (Tự Phục Hồi)** [Normal • Trạng Thái • Pow — • Acc ∞ • PP 5] | Yếu ×2.0: Bug (Côn Trùng), Ghost (Ma), Dark (Bóng Tối)<br>*Chiến thuật:* DEF chỉ 30; dùng đòn Physical như Bite, Crunch hoặc Bug Bite để hạ trong 1 lượt. |
| **Charmeleon** (`#005`)<br>_Đại diện Starter cấp 2 (Hoặc Ivysaur / Wartortle Lv.21)_ | 21 | Fire (Lửa) | `58/64/58/80/65/80 (BST 405)` | Blaze (Rực Cháy) | **Ember (Tia Lửa)** [Fire • Đặc Biệt • Pow 40 • Acc 100% • PP 25]<br>**Flame Charge (Xung Kích Tích Lửa)** [Fire • Vật Lý • Pow 50 • Acc 100% • PP 20]<br>**Dragon Breath (Hơi Thở Rồng)** [Dragon • Đặc Biệt • Pow 60 • Acc 100% • PP 20]<br>**Slash (Chém Mạnh)** [Normal • Vật Lý • Pow 70 • Acc 100% • PP 20] | Yếu ×2.0: Water (Nước), Ground (Đất), Rock (Đá)<br>*Chiến thuật:* Flame Charge tăng +1 SPE mỗi lần trúng; cần hạ nhanh bằng Water/Ground/Rock. |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `2.400` | Pokédollar: `6.000 ₽`
  - Kỹ năng Địa hình (khớp `07` Phần 3): Mở khóa **`BFS-01 Cut (Cắt Gai)`** — Chiêu liên kết: `Cut` [Normal • Vật Lý • Pow 50 • Acc 95% • PP 30]
  - TM (Bản thưởng sớm từ danh mục Bách hóa Celadon): `TM17` **Brick Break (Phá Gạch Xuyên Giáp)** (Fighting (Giác Đấu) • Vật Lý • Pow 75 • Acc 100% • PP 15)
  - Vật phẩm: `5× Super Potion`, `2× Ether`, `1× Rare Candy`
  - Nguyên liệu Trang phục Hệ (Tier I chuẩn `03`): `5× Mảnh Tinh Thể Cỏ` (**Bộ Hiền Giả Rừng Xanh**) + `5× Mảnh Tinh Thể Thép` (**Bộ Thiết Giáp Đúc Lò**)

#### `MQ-09` — Huy Hiệu Sấm Sét Vermilion
- **Chương**: Chương 3 — Huy Hiệu Sấm Sét (Thunder Badge): Du Thuyền S.S. Anne & Vermilion City | **Cấp độ khuyến nghị**: `Lv. 22–25` | **Chế độ**: `Solo Phased (Giải đố khóa điện + Đấu Gym)`
- **Địa điểm**: Vermilion City → Vermilion City Gym
- **Điều kiện mở khóa**: Hoàn thành `MQ-08` (Đã mở khóa `BFS-01 Cut`)
- **NPC giao nhiệm vụ**: Hướng Dẫn Viên Hội Quán (Sảnh Vermilion Gym) | **NPC trả nhiệm vụ**: Gym Leader Lt. Surge (Vermilion City Gym)
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1: Dùng kỹ năng địa hình **`BFS-01 Cut`** chặt bụi cây gai chắn lối xuống cổng Vermilion City Gym ở phía Nam thành phố.
  - Bước 2: Chuẩn bị đội hình khắc chế Hệ `Electric` — Pokémon Hệ `Ground` (như **Diglett** hoặc **Dugtrio** từ Hang Diglett `SQ-15` gần đó) **miễn nhiễm ×0.0** mọi chiêu Electric và đánh trả ×2.0!
  - Bước 3: Giải câu đố **Hai Công Tắc Thùng Rác Điện** (tìm 2 công tắc kề nhau theo hàng ngang/dọc để ngắt hàng rào laser cao thế; nếu bấm sai sẽ tự động đặt lại vị trí).
  - Bước 4: Khiêu chiến **Gym Leader Lt. Surge — Tia Chớp Hoa Kỳ** với đội hình 3 Pokémon tốc độ cao chuyên dùng `Volt Switch` (xoay vòng đội hình), `Shock Wave` và `Double Team`.
  - Bước 5: Nhận **Thunder Badge (Huy Hiệu Sấm Sét #3)** và quyền sử dụng **`BFS-04 Fly`** ngoài bản đồ sau này.
- **Trận đánh / Thử thách then chốt — Trận Tranh Huy Hiệu #3 vs Gym Leader Lt. Surge**:
  Đội hình thuần Hệ Electric nổi bật với SPE cực cao (Voltorb 100, Raichu 110) và khả năng gây Tê Liệt từ nội tại Static khi bạn dùng chiêu tiếp xúc vật lý.

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Voltorb** (`#100`) | 21 | Electric (Điện) | `40/30/50/55/55/100 (BST 330)` | Static (Tĩnh Điện) | **Volt Switch (Chuyển Mạch Điện)** [Electric • Đặc Biệt • Pow 70 • Acc 100% • PP 20]<br>**Spark (Tia Chớp)** [Electric • Vật Lý • Pow 65 • Acc 100% • PP 20]<br>**Sonic Boom (Sóng Siêu Thanh)** [Normal • Đặc Biệt • Pow Biến thiên • Acc 90% • PP 20]<br>**Self Destruct (Tự Hủy)** [Normal • Vật Lý • Pow 200 • Acc 100% • PP 5] | Yếu ×2.0: Ground (Đất)<br>*Chiến thuật:* Cẩn thận Self-Destruct (Pow 200 Normal); Pokémon Hệ Rock/Steel kháng ×0.5, Hệ Ghost miễn nhiễm ×0.0. |
| **Pikachu** (`#025`) | 21 | Electric (Điện) | `35/55/40/50/50/90 (BST 320)` | Static (Tĩnh Điện) | **Shock Wave (Sóng Giật Điện)** [Electric • Đặc Biệt • Pow 60 • Acc ∞ • PP 20]<br>**Quick Attack (Tấn Công Nhanh)** [Normal • Vật Lý • Pow 40 • Acc 100% • PP 30]<br>**Thunder Wave (Sóng Điện Tê Liệt)** [Electric • Trạng Thái • Pow — • Acc 90% • PP 20]<br>**Double Team (Phân Thân Ảo)** [Normal • Trạng Thái • Pow — • Acc ∞ • PP 15] | Yếu ×2.0: Ground (Đất)<br>*Chiến thuật:* DEF 40 rất mỏng; đòn Ground như Dig hoặc Bulldoze hạ ngay lập tức. |
| **Raichu** (`#026`)<br>_Chủ lực Gym #3_ | 24 | Electric (Điện) | `60/90/55/90/80/110 (BST 485)` | Static (Tĩnh Điện)<br>*Cầm:* Cheri Berry | **Volt Switch (Chuyển Mạch Điện)** [Electric • Đặc Biệt • Pow 70 • Acc 100% • PP 20]<br>**Thunder Wave (Sóng Điện Tê Liệt)** [Electric • Trạng Thái • Pow — • Acc 90% • PP 20]<br>**Quick Attack (Tấn Công Nhanh)** [Normal • Vật Lý • Pow 40 • Acc 100% • PP 30]<br>**Double Team (Phân Thân Ảo)** [Normal • Trạng Thái • Pow — • Acc ∞ • PP 15] | Yếu ×2.0: Ground (Đất)<br>*Chiến thuật:* Volt Switch gây sát thương lớn và xoay vòng; ưu tiên dùng Ground (miễn nhiễm Electric ×0.0, đánh trả ×2.0) tránh kích hoạt Static. |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `2.800` | Pokédollar: `6.800 ₽`
  - Huy hiệu: **Thunder Badge (Huy Hiệu Sấm Sét #3)** — Tăng nhẹ +5% tốc độ hồi Stamina khi chạy & mở quyền dùng **`BFS-04 Fly`**
  - TM (Thưởng Gym 3 chuẩn `07`) & Sách Truyền Chiêu Kỷ Niệm Canon: `TM03` **Volt Switch (Chuyển Mạch Điện)** (Electric (Điện) • Đặc Biệt • Pow 70 • Acc 100% • PP 20) và **Sách Truyền Chiêu (Move Tutor Scroll): Shock Wave (Sóng Giật Điện)** (Electric (Điện) • Đặc Biệt • Pow 60 • Acc ∞ • PP 20)
  - Trang phục Hệ (Slot `Mũ/Đầu` — Tier I chuẩn `03`): **Tai Nghe Cách Điện & Kính Đo Tần Số (`Arc-Insulated Headset & Volt Goggles`)** + `5× Mảnh Tinh Thể Điện` thuộc **Bộ Kỹ Sư Xung Điện (*Voltstrike Engineer Rig* — Hệ Electric)** *(Set 2 món: `+18%` bắt Electric, `+20%` tốc độ chạy/xe đạp điện, `-20%` hồi Radar)*

### Chương 4 — Huy Hiệu Cầu Vồng (Rainbow Badge): Rock Tunnel, Sào Huyệt Game Corner & Celadon City

#### `MQ-10` — Vượt Hầm Đá Tối & Tiếng Khóc Thành Phố Lavender
- **Chương**: Chương 4 — Huy Hiệu Cầu Vồng (Rainbow Badge): Rock Tunnel, Sào Huyệt Game Corner & Celadon City | **Cấp độ khuyến nghị**: `Lv. 24–27` | **Chế độ**: `Open World + Party Co-op (1–4 người)`
- **Địa điểm**: Cerulean City (Đông) → Route 9 → Route 10 → Rock Tunnel → Lavender Town → Pokémon Tower 1F–2F
- **Điều kiện mở khóa**: Hoàn thành `MQ-09` (Khuyến nghị mở khóa `BFS-02 Flash` qua `SQ-15`)
- **NPC giao nhiệm vụ**: Hướng Dẫn Viên Thám Hiểm (Cổng Route 9, Cerulean City) | **NPC trả nhiệm vụ**: Tình Nguyện Viên Nhà Tưởng Niệm (Lavender Town)
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1: Quay về phía Đông Cerulean City, dùng `BFS-01 Cut` mở đường sang Route 9 gập ghềnh, đối đầu nhóm Hiker (Leo Núi) dùng Geodude, Machop, Onix.
  - Bước 2: Đến Pokémon Center Route 10 chân Hầm Đá Tối; kích hoạt **`BFS-02 Flash`** để thắp sáng toàn bộ tầm nhìn 2 tầng mê cung Rock Tunnel (kết hợp `BFS-03 Rock Smash` tại tầng B1 để mở Rương Bí mật chứa **`TM40 Rock Slide`** khớp `07`!).
  - Bước 3: Xuyên qua Rock Tunnel (1F → B1F → 1F), đánh bại PokéManiac và thu thập các quặng đá quý trên đường, bước ra phía Nam Route 10 tiến vào thị trấn u tịch Lavender Town.
  - Bước 4: Tiến vào Tháp Pokémon (Pokémon Tower); tại tầng 2F chạm trán **Rival Blue (Lần 5/8)** (tâm trạng trầm lắng vì tưởng nhớ Pokémon đồng hành) và thi đấu phân cao thấp.
  - Bước 5: Lên tầng 3F–6F phát hiện các **Bóng Ma Vô Hình** không thể nhắm mục tiêu nếu thiếu kính nhận diện **Silph Scope**; quay lại Lavender Town nghe tin Ông Fuji đã bị Team Rocket bắt giữ lên đỉnh tháp và cần sang Celadon City điều tra manh mối.
- **Trận đánh / Thử thách then chốt — Trận Chiến Tầng 2 Tháp Ma vs Rival Blue (Lần 5/8)**:
  Đội hình 5 Pokémon hoàn chỉnh hơn của Blue với sự bổ sung của Growlithe/Gyarados/Exeggcute giúp phủ kín tam giác hệ Lửa – Nước – Cỏ.

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Pidgeotto** (`#017`) | 25 | Normal (Thường) / Flying (Bay) | `63/60/55/50/50/71 (BST 349)` | Keen Eye (Mắt Tinh) | **Wing Attack (Cánh Chém)** [Flying • Vật Lý • Pow 60 • Acc 100% • PP 35]<br>**Quick Attack (Tấn Công Nhanh)** [Normal • Vật Lý • Pow 40 • Acc 100% • PP 30]<br>**Aerial Ace (Én Lượn Tuyệt Kỹ)** [Flying • Vật Lý • Pow 60 • Acc ∞ • PP 20]<br>**Sand Attack (Tung Cát)** [Ground • Trạng Thái • Pow — • Acc 100% • PP 15] | Yếu ×2.0: Electric (Điện), Ice (Băng), Rock (Đá) ; Miễn nhiễm ×0.0: Ground (Đất), Ghost (Ma)<br>*Chiến thuật:* Aerial Ace luôn trúng; ưu tiên hạ bằng Electric/Rock/Ice. |
| **Gyarados** (`#130`)<br>_Yếu ×4.0 Electric_ | 23 | Water (Nước) / Flying (Bay) | `95/125/79/60/100/81 (BST 540)` | Intimidate (Uy Hiếp) | **Bite (Cắn Xé)** [Dark • Vật Lý • Pow 60 • Acc 100% • PP 25]<br>**Dragon Rage (Nộ Khí Rồng)** [Dragon • Đặc Biệt • Pow Biến thiên • Acc 100% • PP 10]<br>**Water Pulse (Sóng Xung Nước)** [Water • Đặc Biệt • Pow 60 • Acc 100% • PP 20]<br>**Leer (Lườm Sắc)** [Normal • Trạng Thái • Pow — • Acc 100% • PP 30] | Yếu ×4.0: Electric (Điện) ; Yếu ×2.0: Rock (Đá) ; Miễn nhiễm ×0.0: Ground (Đất)<br>*Chiến thuật:* Intimidate giảm ATK; dùng TM03 Volt Switch (Electric ×4.0) hạ trong 1 đòn! |
| **Growlithe** (`#058`) | 22 | Fire (Lửa) | `55/70/45/70/50/60 (BST 350)` | Intimidate (Uy Hiếp) | **Ember (Tia Lửa)** [Fire • Đặc Biệt • Pow 40 • Acc 100% • PP 25]<br>**Bite (Cắn Xé)** [Dark • Vật Lý • Pow 60 • Acc 100% • PP 25]<br>**Flame Charge (Xung Kích Tích Lửa)** [Fire • Vật Lý • Pow 50 • Acc 100% • PP 20]<br>**Take Down (Lao Húc)** [Normal • Vật Lý • Pow 90 • Acc 85% • PP 20] | Yếu ×2.0: Water (Nước), Ground (Đất), Rock (Đá)<br>*Chiến thuật:* Thuần Fire; dễ bị khắc bởi Water, Ground, Rock. |
| **Kadabra** (`#064`) | 23 | Psychic (Tâm Linh) | `40/35/30/120/70/105 (BST 400)` | Synchronize (Đồng Bộ Trạng Thái) | **Psybeam (Tia Tâm Linh)** [Psychic • Đặc Biệt • Pow 65 • Acc 100% • PP 20]<br>**Reflect (Tường Phản Vật Lý)** [Psychic • Trạng Thái • Pow — • Acc ∞ • PP 20]<br>**Recover (Tự Phục Hồi)** [Normal • Trạng Thái • Pow — • Acc ∞ • PP 5]<br>**Calm Mind (Tĩnh Tâm)** [Psychic • Trạng Thái • Pow — • Acc ∞ • PP 20] | Yếu ×2.0: Bug (Côn Trùng), Ghost (Ma), Dark (Bóng Tối)<br>*Chiến thuật:* Cẩn thận không để Kadabra cộng dồn Calm Mind; dùng đòn Physical Dark/Bug. |
| **Ivysaur** (`#002`)<br>_Đại diện Starter cấp 2 (Hoặc Charmeleon / Wartortle Lv.25)_ | 25 | Grass (Cỏ) / Poison (Độc) | `60/62/63/80/80/60 (BST 405)` | Overgrow (Tăng Trưởng Cỏ) | **Razor Leaf (Lá Dao Sắc)** [Grass • Vật Lý • Pow 55 • Acc 95% • PP 25]<br>**Sleep Powder (Phấn Gây Ngủ)** [Grass • Trạng Thái • Pow — • Acc 75% • PP 15]<br>**Leech Seed (Hạt Giống Hút Máu)** [Grass • Trạng Thái • Pow — • Acc 90% • PP 10]<br>**Vine Whip (Roi Dây Leo)** [Grass • Vật Lý • Pow 45 • Acc 100% • PP 25] | Yếu ×2.0: Fire (Lửa), Ice (Băng), Flying (Bay), Psychic (Tâm Linh)<br>*Chiến thuật:* Grass/Poison yếu ×2.0 trước Fire, Ice, Flying, Psychic. |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `3.100` | Pokédollar: `7.200 ₽`
  - TM (Rương Bí mật Rock Tunnel B1 cần `BFS-02 Flash` + `BFS-03 Rock Smash` chuẩn `07`): `TM40` **Rock Slide (Lở Đá)** (Rock (Đá) • Vật Lý • Pow 75 • Acc 90% • PP 10)
  - Vật phẩm: `5× Super Potion`, `3× Awakening`, `2× Escape Rope`
  - Nguyên liệu Trang phục Hệ (Tier I chuẩn `03`): `6× Mảnh Tinh Thể Ma` (chế tạo **Bộ Linh Mục U Ảnh — Phantom Medium Haori**)

#### `MQ-11` — Sào Huyệt Ngầm Rocket Game Corner
- **Chương**: Chương 4 — Huy Hiệu Cầu Vồng (Rainbow Badge): Rock Tunnel, Sào Huyệt Game Corner & Celadon City | **Cấp độ khuyến nghị**: `Lv. 26–30` | **Chế độ**: `Solo Phased hoặc Party Co-op (1–4 người)`
- **Địa điểm**: Lavender Town → Route 8 → Underground Path → Celadon City → Rocket Game Corner → Rocket Hideout (B1F–B4F)
- **Điều kiện mở khóa**: Hoàn thành `MQ-10`
- **NPC giao nhiệm vụ**: Trinh Sát Interpol Looker (Trước cửa Rocket Game Corner, Celadon City) | **NPC trả nhiệm vụ**: Trinh Sát Interpol Looker (Celadon City)
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1: Đi sang phía Tây từ Lavender Town qua Route 8 và Đường Hầm Ngầm tới đại đô thị Celadon City (nơi có Siêu Thị 5 tầng Celadon Dept. Store bán `TM09`–`TM20`, Khu Trò Chơi đổi `TM21`–`TM26` và Nhiệm vụ phụ `SQ-09 Eevee`).
  - Bước 2: Gặp mật vụ Looker trước cửa Trung Tâm Giải Trí Rocket Game Corner; xâm nhập bên trong và đánh bại tên Rocket gác bức áp phích để nhấn công tắc ẩn mở cầu thang xuống **Sào Huyệt Ngầm B1F**.
  - Bước 3: Vượt qua mê cung băng chuyền định hướng (Spin Tile Maze) tại tầng B2F–B3F, thu thập các vật phẩm quý (`Moon Stone`, `Rare Candy`, bản sao sớm `TM10 Substitute`) và đánh bại **Bậc Thầy Cải Trang Petrel** (1 trong Tứ Trụ Team Rocket — khớp `01` Trận 4.1) để đoạt **Chìa Khóa Thang Máy (`Lift Key`)** tại tầng B4F.
  - Bước 4: Dùng thang máy xuống thẳng phòng chỉ huy B4F, hạ 2 lính cận vệ bảo vệ cánh cửa thép và đối mặt lần đầu với **Trùm Tối Cao Đội Hỏa Tiễn — Giovanni (Lần 1)**.
  - Bước 5: Đánh bại Giovanni; hắn rút lui trong êm thấm và để lại chiếc kính **Silph Scope (Kính Nhận Diện Bóng Ma)**, giúp bạn đủ điều kiện giải cứu Tháp Lavender.
- **Trận đánh / Thử thách then chốt — Hai Ải Tầng B4F: Bậc Thầy Cải Trang Petrel (Giữ Lift Key) & Trùm Giovanni (Lần 1)**:
  Chuỗi 2 trận liên tiếp khớp 100% `01_storyline_canon.md` Chương 4: đầu tiên vượt qua đội hình tự nổ/khói độc của **Petrel** (Trận 4.1) để lấy `Lift Key`, sau đó hạ đội hình Đất/Đá & Kangaskhan của **Giovanni (Lần 1)**.

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Koffing** (`#109`)<br>_Petrel #1 (Giữ Lift Key)_ | 22 | Poison (Độc) | `40/65/95/60/45/35 (BST 340)` | Levitate (Lơ Lửng) | **Sludge (Bùn Độc)** [Poison • Đặc Biệt • Pow 65 • Acc 100% • PP 20]<br>**Smokescreen (Màn Khói Đen)** [Normal • Trạng Thái • Pow — • Acc 100% • PP 20]<br>**Self Destruct (Tự Hủy)** [Normal • Vật Lý • Pow 200 • Acc 100% • PP 5]<br>**Smog (Khói Độc)** [Poison • Đặc Biệt • Pow 30 • Acc 70% • PP 20] | Yếu ×2.0: Ground (Đất), Psychic (Tâm Linh)<br>*Chiến thuật:* Levitate miễn nhiễm Ground; đánh bằng Psychic (×2.0) trước khi tự nổ Self-Destruct! |
| **Grimer** (`#088`)<br>_Petrel #2_ | 22 | Poison (Độc) | `80/80/50/40/50/25 (BST 325)` | Sticky Hold (Bám Dính) | **Sludge (Bùn Độc)** [Poison • Đặc Biệt • Pow 65 • Acc 100% • PP 20]<br>**Minimize (Thu Nhỏ Thân Hình)** [Normal • Trạng Thái • Pow — • Acc ∞ • PP 10]<br>**Disable (Phong Ấn Chiêu)** [Normal • Trạng Thái • Pow — • Acc 100% • PP 20]<br>**Poison Gas (Khí Độc Lan Tỏa)** [Poison • Trạng Thái • Pow — • Acc 90% • PP 40] | Yếu ×2.0: Ground (Đất), Psychic (Tâm Linh)<br>*Chiến thuật:* Cẩn thận Minimize tăng né tránh; dùng Ground/Psychic (×2.0) dứt điểm sớm. |
| **Weezing** (`#110`)<br>_Chủ lực Petrel #3 (Rơi Lift Key)_ | 25 | Poison (Độc) | `65/90/120/85/70/60 (BST 490)` | Levitate (Lơ Lửng) | **Sludge (Bùn Độc)** [Poison • Đặc Biệt • Pow 65 • Acc 100% • PP 20]<br>**Toxic (Kịch Độc)** [Poison • Trạng Thái • Pow — • Acc 90% • PP 10]<br>**Smokescreen (Màn Khói Đen)** [Normal • Trạng Thái • Pow — • Acc 100% • PP 20]<br>**Self Destruct (Tự Hủy)** [Normal • Vật Lý • Pow 200 • Acc 100% • PP 5] | Yếu ×2.0: Ground (Đất), Psychic (Tâm Linh)<br>*Chiến thuật:* DEF 120 dày nhưng SpD 70 mỏng; đánh Special Psychic (×2.0) và mang hệ Rock/Steel/Ghost đề phòng Self-Destruct. |
| **Onix** (`#095`)<br>_Giovanni Lần 1 #1_ | 25 | Rock (Đá) / Ground (Đất) | `35/45/160/30/45/70 (BST 385)` | Rock Head (Đầu Đá) | **Rock Throw (Ném Đá)** [Rock • Vật Lý • Pow 50 • Acc 90% • PP 15]<br>**Rock Tomb (Lăng Mộ Đá)** [Rock • Vật Lý • Pow 60 • Acc 95% • PP 15]<br>**Dig (Đào Hang)** [Ground • Vật Lý • Pow 80 • Acc 100% • PP 10]<br>**Iron Tail (Đuôi Sắt)** [Steel • Vật Lý • Pow 100 • Acc 75% • PP 15] | Yếu ×4.0: Water (Nước), Grass (Cỏ) ; Yếu ×2.0: Ice (Băng), Fighting (Giác Đấu), Ground (Đất), Steel (Thép) ; Miễn nhiễm ×0.0: Electric (Điện)<br>*Chiến thuật:* Song hệ Rock/Ground yếu ×4.0 Water và Grass. |
| **Rhyhorn** (`#111`)<br>_Giovanni Lần 1 #2_ | 25 | Ground (Đất) / Rock (Đá) | `80/85/95/30/30/25 (BST 345)` | Lightning Rod (Cột Thu Lôi) | **Rock Blast (Liên Hoàn Đá)** [Rock • Vật Lý • Pow 25 • Acc 90% • PP 10]<br>**Bulldoze (Ủi Đất)** [Ground • Vật Lý • Pow 60 • Acc 100% • PP 20]<br>**Take Down (Lao Húc)** [Normal • Vật Lý • Pow 90 • Acc 85% • PP 20]<br>**Stomping Tantrum (Giậm Đất Cuồng Nộ)** [Ground • Vật Lý • Pow 75 • Acc 100% • PP 10] | Yếu ×4.0: Water (Nước), Grass (Cỏ) ; Yếu ×2.0: Ice (Băng), Fighting (Giác Đấu), Ground (Đất), Steel (Thép) ; Miễn nhiễm ×0.0: Electric (Điện)<br>*Chiến thuật:* Lightning Rod hút sạch chiêu Electric (miễn nhiễm ×0.0 do hệ Ground); dùng Water/Grass ×4.0. |
| **Kangaskhan** (`#115`)<br>_Chủ lực Giovanni Lần 1 #3_ | 29 | Normal (Thường) | `105/95/80/40/80/90 (BST 490)` | Scrappy (Gan Góc)<br>*Cầm:* Sitrus Berry | **Fake Out (Vỗ Tay Gây Choáng)** [Normal • Vật Lý • Pow 40 • Acc 100% • PP 10]<br>**Mega Punch (Siêu Quyền)** [Normal • Vật Lý • Pow 80 • Acc 85% • PP 20]<br>**Bite (Cắn Xé)** [Dark • Vật Lý • Pow 60 • Acc 100% • PP 25]<br>**Crunch (Nghiến Răng)** [Dark • Vật Lý • Pow 80 • Acc 100% • PP 15] | Yếu ×2.0: Fighting (Giác Đấu) ; Miễn nhiễm ×0.0: Ghost (Ma)<br>*Chiến thuật:* Nội tại Scrappy cho phép đòn Normal/Fighting đánh trúng cả Hệ Ghost! Dùng Fighting (×2.0) như TM17 Brick Break để khắc chế. |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `3.600` | Pokédollar: `8.500 ₽` (+`1.500 ₽` từ Petrel)
  - Vật phẩm Cốt truyện: **Lift Key** (từ Petrel) & **Silph Scope (Kính Nhận Diện Bóng Ma)** (từ Giovanni)
  - TM (Bản thưởng sớm từ danh mục Bách hóa Celadon): `TM10` **Substitute (Thế Thân)** (Normal (Thường) • Trạng Thái • Pow — • Acc ∞ • PP 10)
  - Vật phẩm: `5× Ultra Ball`, `3× Hyper Potion`, `1× Nugget`
  - Trang phục Hệ (Slot `Mũ/Đầu` — Tier I chuẩn `03`): **Mũ Trùm Bóng Tối & Kính Nhìn Đêm (`Umbra Cowl & Night-Vision Monocle`)** + `5× Mảnh Tinh Thể Bóng Tối` thuộc **Bộ Dạ Hành Ám Ảnh (*Nightstalker Umbra Gear* — Hệ Dark)** *(Set 2 món: `+18%` bắt Dark, `+20%` tốc độ chạy ban đêm `20:00–05:59`, `-60%` cảnh giác Back Strike)*

#### `MQ-12` — Huy Hiệu Cầu Vồng Celadon
- **Chương**: Chương 4 — Huy Hiệu Cầu Vồng (Rainbow Badge): Rock Tunnel, Sào Huyệt Game Corner & Celadon City | **Cấp độ khuyến nghị**: `Lv. 28–31` | **Chế độ**: `Solo Phased (Đấu trường Hội Quán chính thức)`
- **Địa điểm**: Celadon City → Celadon City Gym
- **Điều kiện mở khóa**: Hoàn thành `MQ-11` (Có `BFS-01 Cut`)
- **NPC giao nhiệm vụ**: Hướng Dẫn Viên Hội Quán (Sảnh Celadon Gym) | **NPC trả nhiệm vụ**: Gym Leader Erika (Celadon City Gym)
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1: Dùng `BFS-01 Cut` chặt hàng rào cây phía Nam Celadon City để tiến vào Vườn Hoa Hội Quán Celadon.
  - Bước 2: Chuẩn bị kỹ các vật phẩm giải trạng thái (Full Heal, Awakening, Antidote) và đội hình khắc Hệ `Grass` (`Fire`, `Ice`, `Flying` gây ×2.0 lên cả 3 Pokémon của Erika; `Bug` và `Poison` cẩn thận khi gặp song hệ `Grass/Poison`!).
  - Bước 3: Vượt qua 3 nữ HLV vườn hoa trong khu nhà kính, tránh bẫy phấn ngủ và phấn tê liệt.
  - Bước 4: Khiêu chiến **Gym Leader Erika — Công Chúa Yêu Thiên Nhiên** với chiến thuật `Sunny Day` + `Chlorophyll` nhân đôi tốc độ kết hợp `Giga Drain` hút máu.
- **Trận đánh / Thử thách then chốt — Trận Tranh Huy Hiệu #4 vs Gym Leader Erika**:
  Erika sử dụng đội hình Grass có năng lực kiểm soát trạng thái (Sleep Powder, Stun Spore) và tăng tốc cực mạnh dưới nắng nhờ nội tại Chlorophyll.

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Victreebel** (`#071`) | 29 | Grass (Cỏ) / Poison (Độc) | `80/105/65/100/70/70 (BST 490)` | Chlorophyll (Diệp Lục) | **Razor Leaf (Lá Dao Sắc)** [Grass • Vật Lý • Pow 55 • Acc 95% • PP 25]<br>**Sleep Powder (Phấn Gây Ngủ)** [Grass • Trạng Thái • Pow — • Acc 75% • PP 15]<br>**Poison Jab (Đâm Độc)** [Poison • Vật Lý • Pow 80 • Acc 100% • PP 20]<br>**Giga Drain (Hút Sinh Lực Cực Đại)** [Grass • Đặc Biệt • Pow 75 • Acc 100% • PP 10] | Yếu ×2.0: Fire (Lửa), Ice (Băng), Flying (Bay), Psychic (Tâm Linh)<br>*Chiến thuật:* Grass/Poison yếu ×2.0 trước Fire, Ice, Flying, Psychic; DEF 65 dễ bị đòn Physical mạnh hạ nhanh. |
| **Tangela** (`#114`) | 27 | Grass (Cỏ) | `65/55/115/100/40/60 (BST 435)` | Chlorophyll (Diệp Lục) | **Giga Drain (Hút Sinh Lực Cực Đại)** [Grass • Đặc Biệt • Pow 75 • Acc 100% • PP 10]<br>**Ancient Power (Sức Mạnh Cổ Đại)** [Rock • Đặc Biệt • Pow 60 • Acc 100% • PP 5]<br>**Sleep Powder (Phấn Gây Ngủ)** [Grass • Trạng Thái • Pow — • Acc 75% • PP 15]<br>**Sunny Day (Trời Nắng Gắt)** [Fire • Trạng Thái • Pow — • Acc ∞ • PP 5] | Yếu ×2.0: Fire (Lửa), Ice (Băng), Poison (Độc), Flying (Bay), Bug (Côn Trùng)<br>*Chiến thuật:* DEF 115 cực trâu nhưng SpD chỉ 40! Đánh bằng chiêu Special hệ Fire/Ice (Flamethrower, Ice Beam). |
| **Vileplume** (`#045`)<br>_Chủ lực Gym #4_ | 30 | Grass (Cỏ) / Poison (Độc) | `75/80/85/110/90/50 (BST 490)` | Chlorophyll (Diệp Lục)<br>*Cầm:* Sitrus Berry | **Giga Drain (Hút Sinh Lực Cực Đại)** [Grass • Đặc Biệt • Pow 75 • Acc 100% • PP 10]<br>**Sludge Bomb (Bom Bùn Độc)** [Poison • Đặc Biệt • Pow 90 • Acc 100% • PP 10]<br>**Stun Spore (Bào Tử Tê Liệt)** [Grass • Trạng Thái • Pow — • Acc 75% • PP 30]<br>**Petal Dance (Vũ Điệu Cánh Hoa)** [Grass • Đặc Biệt • Pow 120 • Acc 100% • PP 10] | Yếu ×2.0: Fire (Lửa), Ice (Băng), Flying (Bay), Psychic (Tâm Linh)<br>*Chiến thuật:* Dưới Sunny Day tốc độ Vileplume tăng gấp đôi; dùng Psychic/Fire/Ice dứt điểm trước khi kịp hút máu bằng Giga Drain. |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `3.900` | Pokédollar: `9.000 ₽`
  - Huy hiệu: **Rainbow Badge (Huy Hiệu Cầu Vồng #4)** — Mở quyền sử dụng **`BFS-06 Strength`** ngoài bản đồ
  - TM (Thưởng Gym 4 chuẩn `07`): `TM04` **Giga Drain (Hút Sinh Lực Cực Đại)** (Grass (Cỏ) • Đặc Biệt • Pow 75 • Acc 100% • PP 10)
  - Trang phục Hệ (Slot `Áo/Giáp` — Tier I chuẩn `03`): **Áo Choàng Thân Mộc Bện Thảo Dược (`Sylvan Bark Tunic`)** + `5× Mảnh Tinh Thể Cỏ` thuộc **Bộ Hiền Giả Rừng Xanh (*Verdant Botanist Vestments* — Hệ Grass)** *(Set 2 món: `+18%` bắt Grass, ×2 sản lượng Berry & thảo dược, `-50%` tầm phát hiện trong cỏ cao)*

### Chương 5 — Bí Ẩn Tháp Ma & Huy Hiệu Linh Hồn (Soul Badge): Lavender & Fuchsia City

#### `MQ-13` — Thanh Tẩy Tháp Ma Lavender & Giải Cứu Ông Fuji
- **Chương**: Chương 5 — Bí Ẩn Tháp Ma & Huy Hiệu Linh Hồn (Soul Badge): Lavender & Fuchsia City | **Cấp độ khuyến nghị**: `Lv. 30–33` | **Chế độ**: `Solo Phased + Co-op tùy chọn (1–4 người)`
- **Địa điểm**: Lavender Town → Pokémon Tower (3F–7F) → Route 16 (Nhà Ẩn Sĩ)
- **Điều kiện mở khóa**: Hoàn thành `MQ-12` (Đã có Silph Scope)
- **NPC giao nhiệm vụ**: Bé Gái Nhà Tưởng Niệm (Lavender Town) | **NPC trả nhiệm vụ**: Ông Fuji (Lavender Town) & Nữ Phi Công Ẩn Danh (Route 16)
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1: Trở lại Tháp Pokémon tại Lavender Town với **Silph Scope** trong hành trang; leo qua tầng 3F–5F (đánh bại Channeler bị ám dùng **Gastly** và **Haunter**, tận dụng Vòng Tròn Thanh Tẩy tầng 5F để hồi đầy máu và PP).
  - Bước 2: Tại cầu thang lên tầng 6F, kích hoạt Silph Scope giải mã bóng ma khổng lồ: hiện nguyên hình là **Linh Hồn Mẹ Marowak (Lv.30 — chuẩn Canon `01` Trận 5.2, không thể bắt)** — trận chiến xoa dịu oán niệm đầy cảm xúc, liên kết trực tiếp với `SQ-07`.
  - Bước 3: Sau khi Linh Hồn Marowak mỉm cười siêu thoát, tiến lên tầng 7F đánh bại toán đột kích và **Nữ Chỉ Huy Ariana** (1 trong Tứ Trụ Team Rocket — khớp 100% `01` Trận 5.3) đang giam giữ Ông Fuji.
  - Bước 4: Đưa Ông Fuji trở về Nhà Tưởng Niệm Lavender; nhận bảo vật **Poké Flute (Sáo Đánh Thức Pokémon)** dùng để hóa giải ngủ trong chiến đấu và đánh thức Snorlax chặn đường (`SQ-08`).
  - Bước 5: Đi sang phía Tây Celadon City đến Route 16, dùng `BFS-01 Cut` mở lối bí mật phía Bắc chốt gác để gặp Nữ Phi Công Ẩn Danh và mở khóa **`BFS-04 Fly (Bay Dịch Chuyển)`** (yêu cầu Thunder Badge khớp `07`!).
- **Trận đánh / Thử thách then chốt — Trận Cao Trào Linh Hồn Mẹ Marowak (Lv.30) & Nữ Chỉ Huy Ariana (Tầng 7 Pokémon Tower)**:
  Hai trận nối tiếp chuẩn `01_storyline_canon.md` (Trận 5.2 & 5.3): đầu tiên siêu độ **Linh Hồn Mẹ Marowak** Lv.30 với `Bonemerang` 2 hit, sau đó hạ gục **Nữ Chỉ Huy Ariana** (`Arbok` Lv.28 & `Vileplume` Lv.30) để giải cứu Mr. Fuji.

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Marowak** (`#105`)<br>_Boss Tâm Linh (Không thể bắt — Canon Lv.30)_ | 30 | Ground (Đất) | `60/80/110/50/80/45 (BST 425)` | Rock Head (Đầu Đá)<br>*Cầm:* Thick Club (Ký ức — không rơi) | **Bonemerang (Xương Boomerang)** [Ground • Vật Lý • Pow 50 • Acc 90% • PP 10]<br>**Bone Club (Chùy Xương)** [Ground • Vật Lý • Pow 65 • Acc 85% • PP 20]<br>**Headbutt (Húc Đầu)** [Normal • Vật Lý • Pow 70 • Acc 100% • PP 15]<br>**Thrash (Cuồng Nộ Càn Quét)** [Normal • Vật Lý • Pow 120 • Acc 100% • PP 10] | Yếu ×2.0: Water (Nước), Grass (Cỏ), Ice (Băng) ; Miễn nhiễm ×0.0: Electric (Điện)<br>*Chiến thuật:* Thuần Ground, DEF 110 cao nhưng SpD 80 và SPE 45 thấp; dùng Flying/Levitate miễn Ground hoặc đánh Special Water/Grass/Ice (×2.0). |
| **Arbok** (`#024`)<br>_Nữ Chỉ Huy Ariana #1 (Tầng 7)_ | 28 | Poison (Độc) | `60/95/69/65/79/80 (BST 448)` | Intimidate (Uy Hiếp) | **Glare (Ánh Nhìn Tê Liệt)** [Normal • Trạng Thái • Pow — • Acc 100% • PP 30]<br>**Bite (Cắn Xé)** [Dark • Vật Lý • Pow 60 • Acc 100% • PP 25]<br>**Acid (Phun Axit)** [Poison • Đặc Biệt • Pow 40 • Acc 100% • PP 30]<br>**Screech (Tiếng Thét Xé Tai)** [Normal • Trạng Thái • Pow — • Acc 85% • PP 40] | Yếu ×2.0: Ground (Đất), Psychic (Tâm Linh)<br>*Chiến thuật:* Gây Tê liệt xuyên hệ bằng Glare; thuần Poison yếu ×2.0 Ground & Psychic. |
| **Vileplume** (`#045`)<br>_Chủ lực Ariana #2 (Tầng 7)_ | 30 | Grass (Cỏ) / Poison (Độc) | `75/80/85/110/90/50 (BST 490)` | Chlorophyll (Diệp Lục) | **Giga Drain (Hút Sinh Lực Cực Đại)** [Grass • Đặc Biệt • Pow 75 • Acc 100% • PP 10]<br>**Sleep Powder (Phấn Gây Ngủ)** [Grass • Trạng Thái • Pow — • Acc 75% • PP 15]<br>**Acid (Phun Axit)** [Poison • Đặc Biệt • Pow 40 • Acc 100% • PP 30]<br>**Petal Dance (Vũ Điệu Cánh Hoa)** [Grass • Đặc Biệt • Pow 120 • Acc 100% • PP 10] | Yếu ×2.0: Fire (Lửa), Ice (Băng), Flying (Bay), Psychic (Tâm Linh)<br>*Chiến thuật:* Kiểm soát trận đấu bằng Sleep Powder & Giga Drain; yếu ×2.0 Fire, Ice, Flying, Psychic. |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `4.300` | Pokédollar: `9.500 ₽` (+`1.800 ₽` từ Ariana)
  - Vật phẩm Cốt truyện: **Poké Flute (Sáo Đánh Thức)**
  - Kỹ năng Địa hình (khớp `07` Phần 3): Mở khóa **`BFS-04 Fly (Bay Dịch Chuyển)`** — Chiêu liên kết: `Fly` [Flying • Vật Lý • Pow 90 • Acc 95% • PP 15]
  - TM (Thưởng Cốt truyện Tháp Lavender chuẩn `07`): `TM33` **Hex (Nguyền Rủa Đau Đớn)** (Ghost (Ma) • Đặc Biệt • Pow 65 • Acc 100% • PP 10) *(kèm bản thưởng thêm `TM23` **Shadow Ball (Cầu Bóng Ma)** (Ghost (Ma) • Đặc Biệt • Pow 80 • Acc 100% • PP 15) từ danh mục Khu Trò Chơi Celadon)*
  - Trang phục Hệ (Slot `Phụ kiện/Áo choàng` — Tier I chuẩn `03`): **Đèn Lồng Linh Hồn Dẫn Lối (`Soul-Lantern Waist Charm & Ethereal Shawl`)** + `5× Mảnh Tinh Thể Ma` thuộc **Bộ Linh Mục U Ảnh (*Phantom Medium Haori* — Hệ Ghost)** *(Set 2 món: `+18%` bắt Ghost, xua sương mù 25m ban đêm, `+20%` spawn Ghost sau `20:00`)*

#### `MQ-14` — Đường Xe Đạp, Khu Bảo Tồn Safari & Huy Hiệu Linh Hồn Fuchsia
- **Chương**: Chương 5 — Bí Ẩn Tháp Ma & Huy Hiệu Linh Hồn (Soul Badge): Lavender & Fuchsia City | **Cấp độ khuyến nghị**: `Lv. 34–43` | **Chế độ**: `Open World + Solo Phased (Safari & Đấu Gym #5)`
- **Địa điểm**: Route 16–18 (Cycling Road) / Route 12–15 → Fuchsia City → Safari Zone → Fuchsia City Gym
- **Điều kiện mở khóa**: Hoàn thành `MQ-13` (Và đã đánh thức Snorlax ở Route 16 hoặc Route 12 qua `SQ-08`)
- **NPC giao nhiệm vụ**: Quản Lý Safari Zone & Hướng Dẫn Viên Fuchsia Gym (Fuchsia City) | **NPC trả nhiệm vụ**: Gym Leader Koga (Fuchsia City Gym)
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1: Đạp xe đổ dốc dọc Đường Xe Đạp Route 16–18 (hoặc đi cầu biển Route 12–15 — nơi có **Nhà Điểu Học Route 12** giao thử thách bắt 5 loài Hệ `Flying` thưởng **`TM29 Roost`** khớp `07`!), vượt qua băng Quái Xế Biker & Bird Keeper để tiến vào Fuchsia City.
  - Bước 2: Mua vé tham quan **Khu Bảo Tồn Safari Zone** (500 ₽ / 30 Safari Ball), băng qua các khu vực Center → Area 1 East → Area 2 North → Area 3 West trong giới hạn bước chân để tìm đến **Ngôi Nhà Bí Mật (Secret House)**.
  - Bước 3: Nhận **Thiết Bị Lướt Sóng Đồng Hành (`BFS-05 Surf`)** tại Secret House (đồng thời nhặt **Răng Vàng — Gold Teeth** ngay gần đó để hoàn tất `SQ-12` nhận **`BFS-06 Strength`** & **`TM30 Toxic`**!).
  - Bước 4: Tiến vào **Fuchsia City Gym (Hội Quán #5 chuẩn Canon `01` & `07`)**, dò tìm các bức tường tàng hình (Invisible Ninja Walls) qua tia bụi sáng tinh tế và hạ 3 Nhẫn Giả Juggler/Tamer.
  - Bước 5: Khiêu chiến **Gym Leader Koga — Bậc Thầy Nhẫn Giả Độc Dược** với đội hình chuyên dùng `Toxic`, `Minimize` và `Sludge Bomb`; giành **Soul Badge (Huy Hiệu Linh Hồn #5)** mở quyền kích hoạt **`BFS-05 Surf`** ngoài bản đồ (và quay lại Đầm Lầy Tây Safari mở rương **`TM46 Poison Jab`** khớp `07`!).
- **Trận đánh / Thử thách then chốt — Trận Tranh Huy Hiệu #5 vs Gym Leader Koga**:
  Đội hình thuần Hệ Poison nổi tiếng với chiêu gây Kịch Độc (Toxic), tăng né tránh (Minimize) và tự nổ (Self-Destruct). Hệ Steel **miễn nhiễm ×0.0** đòn Poison; Hệ Psychic đánh ×2.0 xuyên qua Levitate của 2 Koffing và Weezing!

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Koffing** (`#109`) | 37 | Poison (Độc) | `40/65/95/60/45/35 (BST 340)` | Levitate (Lơ Lửng) | **Sludge Bomb (Bom Bùn Độc)** [Poison • Đặc Biệt • Pow 90 • Acc 100% • PP 10]<br>**Toxic (Kịch Độc)** [Poison • Trạng Thái • Pow — • Acc 90% • PP 10]<br>**Smog (Khói Độc)** [Poison • Đặc Biệt • Pow 30 • Acc 70% • PP 20]<br>**Self Destruct (Tự Hủy)** [Normal • Vật Lý • Pow 200 • Acc 100% • PP 5] | Yếu ×2.0: Ground (Đất), Psychic (Tâm Linh)<br>*Chiến thuật:* Levitate miễn nhiễm Ground; dùng đòn Special Psychic (×2.0) để hạ trước khi dùng Self-Destruct. |
| **Muk** (`#089`) | 39 | Poison (Độc) | `105/105/75/65/100/50 (BST 500)` | Sticky Hold (Bám Dính) | **Sludge Bomb (Bom Bùn Độc)** [Poison • Đặc Biệt • Pow 90 • Acc 100% • PP 10]<br>**Minimize (Thu Nhỏ Thân Hình)** [Normal • Trạng Thái • Pow — • Acc ∞ • PP 10]<br>**Acid Armor (Giáp Axit)** [Poison • Trạng Thái • Pow — • Acc ∞ • PP 20]<br>**Poison Jab (Đâm Độc)** [Poison • Vật Lý • Pow 80 • Acc 100% • PP 20] | Yếu ×2.0: Ground (Đất), Psychic (Tâm Linh)<br>*Chiến thuật:* HP 105 & SpD 100 dày; dùng chiêu Ground (×2.0) hoặc chiêu luôn trúng như Aerial Ace nếu Muk dùng Minimize. |
| **Koffing** (`#109`)<br>_Koffing #2 — Levitate + Tự Nổ_ | 37 | Poison (Độc) | `40/65/95/60/45/35 (BST 340)` | Levitate (Lơ Lửng) | **Sludge Bomb (Bom Bùn Độc)** [Poison • Đặc Biệt • Pow 90 • Acc 100% • PP 10]<br>**Toxic Spikes (Gai Độc Rải Sàn)** [Poison • Trạng Thái • Pow — • Acc ∞ • PP 20]<br>**Smokescreen (Màn Khói Đen)** [Normal • Trạng Thái • Pow — • Acc 100% • PP 20]<br>**Self Destruct (Tự Hủy)** [Normal • Vật Lý • Pow 200 • Acc 100% • PP 5] | Yếu ×2.0: Ground (Đất), Psychic (Tâm Linh)<br>*Chiến thuật:* Bẫy tự nổ thứ hai làm hao hụt đội hình; mang hệ Psychic tốc độ cao hoặc Steel (kháng ×0.5 Self-Destruct). |
| **Weezing** (`#110`)<br>_Chủ lực Gym #5_ | 43 | Poison (Độc) | `65/90/120/85/70/60 (BST 490)` | Levitate (Lơ Lửng)<br>*Cầm:* Sitrus Berry | **Sludge Bomb (Bom Bùn Độc)** [Poison • Đặc Biệt • Pow 90 • Acc 100% • PP 10]<br>**Toxic (Kịch Độc)** [Poison • Trạng Thái • Pow — • Acc 90% • PP 10]<br>**Flamethrower (Phun Lửa)** [Fire • Đặc Biệt • Pow 90 • Acc 100% • PP 15]<br>**Explosion (Đại Nổ)** [Normal • Vật Lý • Pow 250 • Acc 100% • PP 5] | Yếu ×2.0: Ground (Đất), Psychic (Tâm Linh)<br>*Chiến thuật:* DEF 120 cực cứng nhưng SpD chỉ 70; đánh bằng Psychic (×2.0) và đề phòng Explosion (Pow 250 Normal)! |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `5.500` | Pokédollar: `12.500 ₽`
  - Huy hiệu: **Soul Badge (Huy Hiệu Linh Hồn #5)** — Mở quyền kích hoạt **`BFS-05 Surf`** trên toàn bộ sông biển Kanto
  - Kỹ năng Địa hình (khớp `07` Phần 3): Hoàn tất **`BFS-05 Surf (Lướt Sóng)`** — Chiêu liên kết: `Surf` [Water • Đặc Biệt • Pow 90 • Acc 100% • PP 15]
  - TM (Thưởng Gym 5 chuẩn `07`): `TM05` **Sludge Bomb (Bom Bùn Độc)** (Poison (Độc) • Đặc Biệt • Pow 90 • Acc 100% • PP 10) *(kèm chỉ điểm Rương Đầm Lầy Tây Safari cần `BFS-05 Surf` nhận `TM46` **Poison Jab (Đâm Độc)** (Poison (Độc) • Vật Lý • Pow 80 • Acc 100% • PP 20) và Nhà Điểu Học Route 12 nhận `TM29` **Roost (Đậu Nghỉ Hồi Máu)** (Flying (Bay) • Trạng Thái • Pow — • Acc ∞ • PP 5))*
  - Trang phục Hệ (Slot `Mũ/Đầu` — Tier I chuẩn `03`): **Mặt Nạ Lọc Khí Độc Mỏ Hạc (`Plague-Filter Respirator Mask`)** + `5× Mảnh Tinh Thể Độc` thuộc **Bộ Giả Kim Độc Vụ (*Venom Alchemist Shroud* — Hệ Poison)** *(Set 2 món: `+18%` bắt Poison, giảm 50% độc bản đồ, `+25%` chế thuốc giải/hồi máu)*

### Chương 6 — Cuộc Giải Cứu Silph Co. & Huy Hiệu Đầm Lầy (Marsh Badge): Saffron City

#### `MQ-15` — Xâm Nhập Saffron City & Vòng Vây Đội Hỏa Tiễn
- **Chương**: Chương 6 — Cuộc Giải Cứu Silph Co. & Huy Hiệu Đầm Lầy (Marsh Badge): Saffron City | **Cấp độ khuyến nghị**: `Lv. 35–38` | **Chế độ**: `Open World + Solo Phased (Phá chốt phong tỏa)`
- **Địa điểm**: Celadon Mansion / Dept. Store → Route 7 Gate → Saffron City
- **Điều kiện mở khóa**: Hoàn thành `MQ-14` (Đã có Soul Badge #5 & Trà Xanh / Tea tại Celadon Mansion)
- **NPC giao nhiệm vụ**: Lính Gác Khát Nước (Cổng Route 7 vào Saffron City) | **NPC trả nhiệm vụ**: Nhân Viên Kỹ Thuật Silph Co. (Trước sảnh Silph Co., Saffron City)
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1: Ghé Celadon Mansion nhận **Trà Thảo Mộc (`Tea`)** miễn phí từ bà cụ (hoặc mua đồ uống tại sân thượng Celadon Dept. Store).
  - Bước 2: Mang trà tặng Lính Gác tại Trạm Kiểm Soát Route 7; ông vui mừng chia sẻ với cả 3 đồng đội còn lại, mở thông toàn bộ 4 cửa ngõ vào trung tâm đại đô thị **Saffron City**.
  - Bước 3: Khảo sát Saffron City đang bị Team Rocket phong tỏa toàn diện (Saffron Gym bị khóa cửa, Võ Đường Saffron mở cửa đón thách đấu cho `SQ-10` chọn Hitmonlee/Hitmonchan Lv.25, nhà Bé Bắt Chước Copycat bị lục soát).
  - Bước 4: Đánh bại 3 chốt tuần tra của Team Rocket quanh Quảng Trường Trung Tâm để giải phóng tuyến đường tiếp cận đại sảnh Tập Đoàn Silph Co.
  - Bước 5: Đánh thức và đẩy lui gã Rocket canh gác cửa chính trụ sở Silph Co., nhận bản đồ sơ bộ hệ thống cổng dịch chuyển nội bộ 11 tầng.
- **Trận đánh / Thử thách then chốt — Trận Phá Vòng Vây vs Đội Trưởng Tuần Tra Saffron (Rocket Commander)**:
  Chốt chặn cuối trước cổng Silph Co. kết hợp khả năng khóa đòn và quấy rối tốc độ cao.

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Golbat** (`#042`) | 34 | Poison (Độc) / Flying (Bay) | `75/80/70/65/75/90 (BST 455)` | Inner Focus (Tập Trung Nội Tâm) | **Air Slash (Trảm Không Khí)** [Flying • Đặc Biệt • Pow 75 • Acc 95% • PP 15]<br>**Cross Poison (Chém Chữ Thập Độc)** [Poison • Vật Lý • Pow 70 • Acc 100% • PP 20]<br>**Confuse Ray (Tia Mê Hoặc)** [Ghost • Trạng Thái • Pow — • Acc 100% • PP 10]<br>**Bite (Cắn Xé)** [Dark • Vật Lý • Pow 60 • Acc 100% • PP 25] | Yếu ×2.0: Electric (Điện), Ice (Băng), Psychic (Tâm Linh), Rock (Đá) ; Miễn nhiễm ×0.0: Ground (Đất)<br>*Chiến thuật:* Poison/Flying yếu ×2.0 trước Electric, Ice, Psychic, Rock. |
| **Hypno** (`#097`) | 35 | Psychic (Tâm Linh) | `85/73/70/73/115/67 (BST 483)` | Insomnia (Mất Ngủ) | **Psychic (Niệm Lực)** [Psychic • Đặc Biệt • Pow 90 • Acc 100% • PP 10]<br>**Hypnosis (Thôi Miên)** [Psychic • Trạng Thái • Pow — • Acc 60% • PP 20]<br>**Headbutt (Húc Đầu)** [Normal • Vật Lý • Pow 70 • Acc 100% • PP 15]<br>**Calm Mind (Tĩnh Tâm)** [Psychic • Trạng Thái • Pow — • Acc ∞ • PP 20] | Yếu ×2.0: Bug (Côn Trùng), Ghost (Ma), Dark (Bóng Tối)<br>*Chiến thuật:* SpD 115 cực dày; tấn công bằng đòn Physical hệ Bug/Dark/Ghost để đánh vào DEF 70. |
| **Machoke** (`#067`)<br>_No Guard khiến Dynamic Punch 100% trúng!_ | 35 | Fighting (Giác Đấu) | `80/100/70/50/60/45 (BST 405)` | No Guard (Không Phòng Thủ) | **Brick Break (Phá Gạch Xuyên Giáp)** [Fighting • Vật Lý • Pow 75 • Acc 100% • PP 15]<br>**Dynamic Punch (Đấm Cuồng Bạo)** [Fighting • Vật Lý • Pow 100 • Acc 50% • PP 5]<br>**Rock Slide (Lở Đá)** [Rock • Vật Lý • Pow 75 • Acc 90% • PP 10]<br>**Bulk Up (Cường Hóa Cơ Bắp)** [Fighting • Trạng Thái • Pow — • Acc ∞ • PP 20] | Yếu ×2.0: Flying (Bay), Psychic (Tâm Linh), Fairy (Tiên)<br>*Chiến thuật:* Nội tại No Guard khiến mọi chiêu 2 bên đều trúng tuyệt đối; tận dụng chiêu có sát thương cao như Psychic/Air Slash. |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `4.500` | Pokédollar: `10.000 ₽`
  - TM (Bản thưởng sớm từ danh mục Bách hóa Celadon): `TM18` **Aerial Ace (Én Lượn Tuyệt Kỹ)** (Flying (Bay) • Vật Lý • Pow 60 • Acc ∞ • PP 20)
  - Vật phẩm: `5× Hyper Potion`, `5× Ultra Ball`, `3× Full Heal`
  - Mở khóa truy cập: `Toàn bộ 11 tầng Silph Co. (MQ-16)` và `SQ-10 Võ đường Saffron`
  - Nguyên liệu Trang phục Hệ (Tier I–II chuẩn `03`): `6× Mảnh Tinh Thể Gió` (chế tạo **Bộ Không Kỵ Trường Phong — Skyward Aviator Harness**)

#### `MQ-16` — Cuộc Giải Cứu Tập Đoàn Silph Co.
- **Chương**: Chương 6 — Cuộc Giải Cứu Silph Co. & Huy Hiệu Đầm Lầy (Marsh Badge): Saffron City | **Cấp độ khuyến nghị**: `Lv. 36–41` | **Chế độ**: `Party Co-op (1–4 người tầng 1F–10F) + Solo Phased (Tầng 7F Blue & Tầng 11F Boss Giovanni)`
- **Địa điểm**: Saffron City → Tòa nhà Silph Co. (Tầng 1F → 11F)
- **Điều kiện mở khóa**: Hoàn thành `MQ-15` (Sở hữu 5 Huy hiệu Kanto đầu tiên)
- **NPC giao nhiệm vụ**: Thư Ký Tập Đoàn Silph (Sảnh 1F Silph Co.) | **NPC trả nhiệm vụ**: Chủ Tịch Tập Đoàn Silph (Phòng Chủ Tịch tầng 11F Silph Co.)
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1: Tiến vào cao ốc 11 tầng Silph Co., sử dụng thang máy và mạng lưới Bệ Dịch Chuyển (Warp Panels) truy tìm **Thẻ Từ Mở Khóa (`Card Key`)** được giấu ở hành lang hẹp tầng 5F.
  - Bước 2: Dùng `Card Key` mở khóa các cánh cửa an ninh ở tầng 3F, 7F, 9F (có giường nghỉ hồi phục 100% HP/PP tại tầng 9F); đánh bại nhóm **Nhà Khoa Học phản bội** dùng **Magneton**, **Electrode**, **Muk**, **Weezing**.
  - Bước 3: Chặn đứng và đánh bại **Phó Thủ Lĩnh Tối Cao Archer** (1 trong Tứ Trụ Team Rocket — khớp 100% `01` Trận 6.1) đang canh giữ cửa chiến lược Tầng 10F để mở đường lên cầu thang & tấm dịch chuyển sang Tầng 7F.
  - Bước 4: Dịch chuyển vào phòng cô lập tầng 7F, đấu trận kịch tính với **Rival Blue (Lần 6/8)** (đội hình 5 Pokémon cấp 35–40) — sau trận thắng nhớ nói chuyện với nhân viên trong phòng để thực hiện `SQ-11 Giải cứu Lapras Lv.25`.
  - Bước 5: Dịch chuyển từ tầng 7F thẳng lên tầng 11F, đối mặt Solo Phased với **Trùm Giovanni (Lần 2)** khi hắn đang ép Chủ Tịch bàn giao nguyên mẫu **Master Ball**.
  - Bước 6: Hạ gục Giovanni để giải phóng hoàn toàn Saffron City khỏi sự chiếm đóng của Team Rocket; nhận **Master Ball #1** (tỷ lệ bắt 100%), **`TM31 Psychic`** và **Sách Truyền Chiêu #18 `Bulk Up`** trực tiếp từ Chủ Tịch Silph Co. *(Lưu ý đồng bộ `01` Chương 10: Silph Co. `MQ-16` KHÔNG trao `Mega Ring` — `Mega Ring / Key Stone` được khóa cứng mở khóa sau Hall of Fame `MQ-24` do Giáo sư Oak & Mr. Fuji trao tặng tại Đài Tưởng niệm Đá Cổ.)*
- **Trận đánh / Thử thách then chốt — Hai Trận Quyết Chiến Silph Co.: Phó Thủ Lĩnh Archer (10F) & Trùm Giovanni Lần 2 (11F)**:
  Khớp 100% `01_storyline_canon.md` Chương 6: đầu tiên đánh bại cánh tay phải của Giovanni — **Phó Thủ Lĩnh Archer** tại tầng 10F (`Golbat`, `Magneton`, `Magmar`), sau đó hạ đội hình 4 Pokémon chủ lực của **Giovanni (Lần 2)** tại tầng 11F!

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Golbat** (`#042`)<br>_Phó Thủ Lĩnh Archer #1 (Tầng 10F)_ | 36 | Poison (Độc) / Flying (Bay) | `75/80/70/65/75/90 (BST 455)` | Inner Focus (Tập Trung Nội Tâm) | **Wing Attack (Cánh Chém)** [Flying • Vật Lý • Pow 60 • Acc 100% • PP 35]<br>**Bite (Cắn Xé)** [Dark • Vật Lý • Pow 60 • Acc 100% • PP 25]<br>**Confuse Ray (Tia Mê Hoặc)** [Ghost • Trạng Thái • Pow — • Acc 100% • PP 10]<br>**Poison Fang (Nanh Kịch Độc)** [Poison • Vật Lý • Pow 50 • Acc 100% • PP 15] | Yếu ×2.0: Electric (Điện), Ice (Băng), Psychic (Tâm Linh), Rock (Đá) ; Miễn nhiễm ×0.0: Ground (Đất)<br>*Chiến thuật:* Tốc độ SPE 90 nhanh; yếu ×2.0 Electric, Ice, Psychic, Rock. |
| **Magneton** (`#082`)<br>_Phó Thủ Lĩnh Archer #2 (Tầng 10F)_ | 36 | Electric (Điện) / Steel (Thép) | `50/60/95/120/70/70 (BST 465)` | Sturdy (Vững Chắc) | **Thunderbolt (Mười Vạn Vôn)** [Electric • Đặc Biệt • Pow 90 • Acc 100% • PP 15]<br>**Thunder Wave (Sóng Điện Tê Liệt)** [Electric • Trạng Thái • Pow — • Acc 90% • PP 20]<br>**Tri Attack (Tam Hệ Quang Pháo)** [Normal • Đặc Biệt • Pow 80 • Acc 100% • PP 10]<br>**Supersonic (Sóng Siêu Âm Gây Rối)** [Normal • Trạng Thái • Pow — • Acc 55% • PP 20] | Yếu ×4.0: Ground (Đất) ; Yếu ×2.0: Fire (Lửa), Fighting (Giác Đấu) ; Miễn nhiễm ×0.0: Poison (Độc)<br>*Chiến thuật:* Kháng 11 hệ nhưng yếu chí mạng ×4.0 Ground (chú ý Sturdy giữ 1 HP). |
| **Magmar** (`#126`)<br>_Chủ lực Archer #3 (Tầng 10F)_ | 38 | Fire (Lửa) | `65/95/57/100/85/93 (BST 495)` | Flame Body (Cơ Thể Lửa) | **Flamethrower (Phun Lửa)** [Fire • Đặc Biệt • Pow 90 • Acc 100% • PP 15]<br>**Fire Punch (Đấm Lửa)** [Fire • Vật Lý • Pow 75 • Acc 100% • PP 15]<br>**Confuse Ray (Tia Mê Hoặc)** [Ghost • Trạng Thái • Pow — • Acc 100% • PP 10]<br>**Smokescreen (Màn Khói Đen)** [Normal • Trạng Thái • Pow — • Acc 100% • PP 20] | Yếu ×2.0: Water (Nước), Ground (Đất), Rock (Đá)<br>*Chiến thuật:* SpA 100 thiêu đốt mạnh; hạ nhanh bằng Water/Ground/Rock (×2.0). |
| **Nidorino** (`#033`)<br>_Giovanni Lần 2 #1 (Tầng 11F)_ | 37 | Poison (Độc) | `61/72/57/55/55/65 (BST 365)` | Poison Point (Gai Độc) | **Poison Jab (Đâm Độc)** [Poison • Vật Lý • Pow 80 • Acc 100% • PP 20]<br>**Horn Drill (Sừng Khoan Xuyên Thấu)** [Normal • Vật Lý • Pow Biến thiên • Acc 30% • PP 5]<br>**Dig (Đào Hang)** [Ground • Vật Lý • Pow 80 • Acc 100% • PP 10]<br>**Toxic Spikes (Gai Độc Rải Sàn)** [Poison • Trạng Thái • Pow — • Acc ∞ • PP 20] | Yếu ×2.0: Ground (Đất), Psychic (Tâm Linh)<br>*Chiến thuật:* Cẩn thận Toxic Spikes rải độc trên sân cho các Pokémon đổi vào sau. |
| **Kangaskhan** (`#115`)<br>_Giovanni Lần 2 #2 (Tầng 11F)_ | 37 | Normal (Thường) | `105/95/80/40/80/90 (BST 490)` | Scrappy (Gan Góc) | **Fake Out (Vỗ Tay Gây Choáng)** [Normal • Vật Lý • Pow 40 • Acc 100% • PP 10]<br>**Body Slam (Đè Thân Tê Liệt)** [Normal • Vật Lý • Pow 85 • Acc 100% • PP 15]<br>**Crunch (Nghiến Răng)** [Dark • Vật Lý • Pow 80 • Acc 100% • PP 15]<br>**Mega Punch (Siêu Quyền)** [Normal • Vật Lý • Pow 80 • Acc 85% • PP 20] | Yếu ×2.0: Fighting (Giác Đấu) ; Miễn nhiễm ×0.0: Ghost (Ma)<br>*Chiến thuật:* HP 105 bền bỉ; khắc chế nhanh bằng chiêu Fighting (×2.0). |
| **Rhyhorn** (`#111`)<br>_Giovanni Lần 2 #3 (Tầng 11F)_ | 38 | Ground (Đất) / Rock (Đá) | `80/85/95/30/30/25 (BST 345)` | Rock Head (Đầu Đá) | **Rock Blast (Liên Hoàn Đá)** [Rock • Vật Lý • Pow 25 • Acc 90% • PP 10]<br>**Drill Run (Mũi Khoan Xuyên Đất)** [Ground • Vật Lý • Pow 80 • Acc 95% • PP 10]<br>**Take Down (Lao Húc)** [Normal • Vật Lý • Pow 90 • Acc 85% • PP 20]<br>**Stealth Rock (Đá Ngầm)** [Rock • Trạng Thái • Pow — • Acc ∞ • PP 20] | Yếu ×4.0: Water (Nước), Grass (Cỏ) ; Yếu ×2.0: Ice (Băng), Fighting (Giác Đấu), Ground (Đất), Steel (Thép) ; Miễn nhiễm ×0.0: Electric (Điện)<br>*Chiến thuật:* Yếu ×4.0 trước Water và Grass; hạ trước khi kịp rải Stealth Rock. |
| **Nidoqueen** (`#031`)<br>_Chủ lực Giovanni Lần 2 #4 (Tầng 11F)_ | 41 | Poison (Độc) / Ground (Đất) | `90/92/87/75/85/76 (BST 505)` | Sheer Force (Thuần Lực) [Ẩn]<br>*Cầm:* Sitrus Berry | **Earth Power (Địa Lực Phun Trào)** [Ground • Đặc Biệt • Pow 90 • Acc 100% • PP 10]<br>**Sludge Wave (Sóng Bùn Độc)** [Poison • Đặc Biệt • Pow 95 • Acc 100% • PP 10]<br>**Body Slam (Đè Thân Tê Liệt)** [Normal • Vật Lý • Pow 85 • Acc 100% • PP 15]<br>**Superpower (Siêu Sức Mạnh)** [Fighting • Vật Lý • Pow 120 • Acc 100% • PP 5] | Yếu ×2.0: Water (Nước), Ice (Băng), Ground (Đất), Psychic (Tâm Linh) ; Miễn nhiễm ×0.0: Electric (Điện)<br>*Chiến thuật:* Poison/Ground yếu ×2.0 trước Water, Ice, Ground, Psychic; Sheer Force khuếch đại cực lớn Earth Power và Sludge Wave. |

- **Trận đánh bổ sung then chốt — Trận Đụng Độ Kình Địch Rival Blue (Lần 6/8 — Phòng Cô Lập Tầng 7F Silph Co.)**:
  Khớp 100% `01_storyline_canon.md` Trận 6.2A/B/C: Đội hình 5 Pokémon hoàn chỉnh của Blue tại Tầng 7F (hiển thị mẫu Nhánh A khi Player chọn Bulbasaur → Blue mang `Gyarados` Lv.38, `Exeggcute` Lv.35 & `Charizard` Lv.40; ở Nhánh B/C thay cặp trung gian thành `Growlithe` Lv.35–38 và Starter cuối tương ứng `Blastoise`/`Venusaur` Lv.40). Chiến thắng mở đường nhận `#131 Lapras` Lv.25 (`SQ-11`)!

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Pidgeot** (`#018`)<br>_Blue 6/8 #1 (SPE 101)_ | 37 | Normal (Thường) / Flying (Bay) | `83/80/75/70/70/101 (BST 479)` | Keen Eye (Mắt Tinh) | **Wing Attack (Cánh Chém)** [Flying • Vật Lý • Pow 60 • Acc 100% • PP 35]<br>**Quick Attack (Tấn Công Nhanh)** [Normal • Vật Lý • Pow 40 • Acc 100% • PP 30]<br>**Feather Dance (Vũ Điệu Lông Vũ)** [Flying • Trạng Thái • Pow — • Acc 100% • PP 15]<br>**Sand Attack (Tung Cát)** [Ground • Trạng Thái • Pow — • Acc 100% • PP 15] | Yếu ×2.0: Electric (Điện), Ice (Băng), Rock (Đá) ; Miễn nhiễm ×0.0: Ground (Đất), Ghost (Ma)<br>*Chiến thuật:* Giảm ATK bằng Feather Dance; khắc bằng Electric, Ice, Rock (×2.0). |
| **Gyarados** (`#130`)<br>_Blue 6/8 #2 (Hoặc Growlithe Lv.38 ở Nhánh B)_ | 38 | Water (Nước) / Flying (Bay) | `95/125/79/60/100/81 (BST 540)` | Intimidate (Uy Hiếp) | **Thrash (Cuồng Nộ Càn Quét)** [Normal • Vật Lý • Pow 120 • Acc 100% • PP 10]<br>**Bite (Cắn Xé)** [Dark • Vật Lý • Pow 60 • Acc 100% • PP 25]<br>**Hydro Pump (Thủy Pháo)** [Water • Đặc Biệt • Pow 110 • Acc 80% • PP 5]<br>**Dragon Rage (Nộ Khí Rồng)** [Dragon • Đặc Biệt • Pow Biến thiên • Acc 100% • PP 10] | Yếu ×4.0: Electric (Điện) ; Yếu ×2.0: Rock (Đá) ; Miễn nhiễm ×0.0: Ground (Đất)<br>*Chiến thuật:* Yếu chí mạng ×4.0 trước Electric (TM03 Volt Switch / TM21 Thunderbolt hạ ngay 1 đòn!). |
| **Exeggcute** (`#102`)<br>_Blue 6/8 #3 (Hoặc Growlithe Lv.35 ở Nhánh C)_ | 35 | Grass (Cỏ) / Psychic (Tâm Linh) | `60/40/80/60/45/40 (BST 325)` | Chlorophyll (Diệp Lục) | **Confusion (Sóng Hỗn Loạn)** [Psychic • Đặc Biệt • Pow 50 • Acc 100% • PP 25]<br>**Hypnosis (Thôi Miên)** [Psychic • Trạng Thái • Pow — • Acc 60% • PP 20]<br>**Leech Seed (Hạt Giống Hút Máu)** [Grass • Trạng Thái • Pow — • Acc 90% • PP 10]<br>**Solar Beam (Tia Mặt Trời)** [Grass • Đặc Biệt • Pow 120 • Acc 100% • PP 10] | Yếu ×4.0: Bug (Côn Trùng) ; Yếu ×2.0: Fire (Lửa), Ice (Băng), Poison (Độc), Flying (Bay), Ghost (Ma), Dark (Bóng Tối)<br>*Chiến thuật:* Grass/Psychic yếu ×4.0 trước Bug; cẩn thận Hypnosis & Leech Seed. |
| **Alakazam** (`#065`)<br>_Blue 6/8 #4 (SpA 135 • SPE 120!)_ | 35 | Psychic (Tâm Linh) | `55/50/45/135/95/120 (BST 500)` | Synchronize (Đồng Bộ Trạng Thái) | **Psybeam (Tia Tâm Linh)** [Psychic • Đặc Biệt • Pow 65 • Acc 100% • PP 20]<br>**Future Sight (Tiên Tri Giáng Đòn)** [Psychic • Đặc Biệt • Pow 120 • Acc 100% • PP 10]<br>**Recover (Tự Phục Hồi)** [Normal • Trạng Thái • Pow — • Acc ∞ • PP 5]<br>**Disable (Phong Ấn Chiêu)** [Normal • Trạng Thái • Pow — • Acc 100% • PP 20] | Yếu ×2.0: Bug (Côn Trùng), Ghost (Ma), Dark (Bóng Tối)<br>*Chiến thuật:* DEF chỉ 45 siêu mỏng; dùng đòn Physical mạnh (Snorlax Body Slam / Bite / Bug / Ghost) kết liễu nhanh. |
| **Charizard** (`#006`)<br>_Chủ lực Blue 6/8 #5 (Hoặc Blastoise / Venusaur Lv.40)_ | 40 | Fire (Lửa) / Flying (Bay) | `78/84/78/109/85/100 (BST 534)` | Blaze (Rực Cháy) | **Flamethrower (Phun Lửa)** [Fire • Đặc Biệt • Pow 90 • Acc 100% • PP 15]<br>**Wing Attack (Cánh Chém)** [Flying • Vật Lý • Pow 60 • Acc 100% • PP 35]<br>**Slash (Chém Mạnh)** [Normal • Vật Lý • Pow 70 • Acc 100% • PP 20]<br>**Smokescreen (Màn Khói Đen)** [Normal • Trạng Thái • Pow — • Acc 100% • PP 20] | Yếu ×4.0: Rock (Đá) ; Yếu ×2.0: Water (Nước), Electric (Điện) ; Miễn nhiễm ×0.0: Ground (Đất)<br>*Chiến thuật:* Fire/Flying yếu ×4.0 trước Rock (TM40 Rock Slide / TM01 Rock Tomb) và ×2.0 trước Water/Electric. |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `5.800` | Pokédollar: `14.000 ₽` (+`2.280 ₽` từ Archer)
  - Vật phẩm Huyền Thoại: **1× Master Ball (Bắt thành công 100% mọi Pokémon)**
  - TM (Thưởng Cốt truyện Silph Co. chuẩn 100% `07`) & Sách Truyền Chiêu Tác Chiến: `TM31` **Psychic (Niệm Lực)** (Psychic (Tâm Linh) • Đặc Biệt • Pow 90 • Acc 100% • PP 10) và **Sách Truyền Chiêu (Move Tutor Scroll): Bulk Up (Cường Hóa Cơ Bắp)** (Fighting (Giác Đấu) • Trạng Thái • Pow — • Acc ∞ • PP 20)
  - Vật phẩm: `1× Up-Grade (Tiến hóa Porygon → Porygon2)`, `5× Max Potion`, `3× Revive`
  - Trang phục Hệ (Slot `Áo/Giáp` — Tier I chuẩn `03`): **Giáp Ngực Hợp Kim Cường Độ Cao (`Aegis Alloy Breastplate`)** + `5× Mảnh Tinh Thể Thép` thuộc **Bộ Thiết Giáp Đúc Lò (*Aegis Forgemaster Plate* — Hệ Steel)** *(Set 2 món: `+18%` bắt Steel, `-20%` nguyên liệu chế Poké Ball đặc biệt & nâng cấp Lò Rèn; Set 4 món: Miễn Từ Trường & Bụi Kim Loại, mở Pháo Đài Công Xưởng Cổ Đại)*

#### `MQ-17` — Huy Hiệu Đầm Lầy Saffron
- **Chương**: Chương 6 — Cuộc Giải Cứu Silph Co. & Huy Hiệu Đầm Lầy (Marsh Badge): Saffron City | **Cấp độ khuyến nghị**: `Lv. 38–43` | **Chế độ**: `Solo Phased (Mê cung dịch chuyển + Đấu Gym #6)`
- **Địa điểm**: Saffron City → Saffron City Gym
- **Điều kiện mở khóa**: Hoàn thành `MQ-16` (Giải phóng Saffron City)
- **NPC giao nhiệm vụ**: Hướng Dẫn Viên Hội Quán (Sảnh Saffron Gym) | **NPC trả nhiệm vụ**: Gym Leader Sabrina (Saffron City Gym)
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1: Sau khi Silph Co. được giải cứu, cổng **Saffron City Gym (Hội Quán #6 chuẩn Canon `01` & `07`)** mở cửa trở lại; đăng ký khiêu chiến với Hướng Dẫn Viên.
  - Bước 2: Giải mê cung **9 Phòng Bệ Dịch Chuyển Tâm Linh** (lộ trình Canon ngắn nhất: từ sảnh vào lên phòng đầu → tấm trên–trái → tấm dưới–trái → tấm dưới–trái) và vượt qua các nhà ngoại cảm Psychic/Channeler.
  - Bước 3: Chuẩn bị đội hình khắc chế Hệ `Psychic`: **Hệ `Dark` miễn nhiễm ×0.0 mọi đòn Psychic** và đánh trả ×2.0; ngoài ra `Bug` và `Ghost` cũng gây ×2.0 lên Kadabra/Alakazam (lưu ý **Mr. Mime** là `Psychic/Fairy` không yếu `Dark` mà yếu `Poison/Ghost/Steel`!).
  - Bước 4: Khiêu chiến **Gym Leader Sabrina — Bậc Thầy Ngoại Cảm**, hóa giải áp lực SpA 135 và SPE 120 khủng khiếp của **Alakazam**.
  - Bước 5: Giành **Marsh Badge (Huy Hiệu Đầm Lầy #6)** nâng mức tuân lệnh lên Lv.70.
- **Trận đánh / Thử thách then chốt — Trận Tranh Huy Hiệu #6 vs Gym Leader Sabrina**:
  Một trong những trận Gym khó nhất Kanto do Alakazam có SPE 120 & SpA 135 kết hợp Calm Mind + Recover. Tận dụng DEF cực mỏng của Alakazam (DEF 45) bằng đòn Physical ưu tiên (Sucker Punch, Shadow Sneak) hoặc hệ Dark/Bug/Steel.

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Kadabra** (`#064`) | 38 | Psychic (Tâm Linh) | `40/35/30/120/70/105 (BST 400)` | Magic Guard (Hộ Vệ Ma Pháp) [Ẩn] | **Psychic (Niệm Lực)** [Psychic • Đặc Biệt • Pow 90 • Acc 100% • PP 10]<br>**Calm Mind (Tĩnh Tâm)** [Psychic • Trạng Thái • Pow — • Acc ∞ • PP 20]<br>**Reflect (Tường Phản Vật Lý)** [Psychic • Trạng Thái • Pow — • Acc ∞ • PP 20]<br>**Recover (Tự Phục Hồi)** [Normal • Trạng Thái • Pow — • Acc ∞ • PP 5] | Yếu ×2.0: Bug (Côn Trùng), Ghost (Ma), Dark (Bóng Tối)<br>*Chiến thuật:* Magic Guard miễn nhiễm sát thương gián tiếp (Độc/Bỏng/Bão cát); hạ nhanh bằng đòn Physical Bug/Dark/Ghost. |
| **Mr. Mime** (`#122`)<br>_Psychic/Fairy (Giảm 25% đòn khắc hệ nhờ Filter)_ | 37 | Psychic (Tâm Linh) / Fairy (Tiên) | `40/45/65/100/120/90 (BST 460)` | Filter (Bộ Lọc Giảm Thương) | **Psychic (Niệm Lực)** [Psychic • Đặc Biệt • Pow 90 • Acc 100% • PP 10]<br>**Dazzling Gleam (Ánh Sáng Chói Lòa)** [Fairy • Đặc Biệt • Pow 80 • Acc 100% • PP 10]<br>**Light Screen (Màn Chắn Ánh Sáng)** [Psychic • Trạng Thái • Pow — • Acc ∞ • PP 30]<br>**Reflect (Tường Phản Vật Lý)** [Psychic • Trạng Thái • Pow — • Acc ∞ • PP 20] | Yếu ×2.0: Poison (Độc), Ghost (Ma), Steel (Thép) ; Miễn nhiễm ×0.0: Dragon (Rồng)<br>*Chiến thuật:* Hệ Fairy trung hòa điểm yếu Dark và Bug! Dùng Steel (Iron Head, Flash Cannon) hoặc Poison/Ghost (×2.0). |
| **Venomoth** (`#049`) | 38 | Bug (Côn Trùng) / Poison (Độc) | `70/65/60/90/75/90 (BST 450)` | Tinted Lens (Thấu Kính Xuyên Kháng) | **Bug Buzz (Tiếng Vo Ve Chấn Động)** [Bug • Đặc Biệt • Pow 90 • Acc 100% • PP 10]<br>**Sludge Bomb (Bom Bùn Độc)** [Poison • Đặc Biệt • Pow 90 • Acc 100% • PP 10]<br>**Sleep Powder (Phấn Gây Ngủ)** [Grass • Trạng Thái • Pow — • Acc 75% • PP 15]<br>**Quiver Dance (Vũ Điệu Cánh Bướm)** [Bug • Trạng Thái • Pow — • Acc ∞ • PP 20] | Yếu ×2.0: Fire (Lửa), Flying (Bay), Psychic (Tâm Linh), Rock (Đá)<br>*Chiến thuật:* Tinted Lens nhân đôi sát thương các đòn bị kháng; dùng Fire/Flying/Rock/Psychic hạ trước khi kịp múa Quiver Dance! |
| **Alakazam** (`#065`)<br>_Chủ lực Gym #6 (SpA 135 / SPE 120)_ | 43 | Psychic (Tâm Linh) | `55/50/45/135/95/120 (BST 500)` | Synchronize (Đồng Bộ Trạng Thái)<br>*Cầm:* Twisted Spoon | **Psychic (Niệm Lực)** [Psychic • Đặc Biệt • Pow 90 • Acc 100% • PP 10]<br>**Calm Mind (Tĩnh Tâm)** [Psychic • Trạng Thái • Pow — • Acc ∞ • PP 20]<br>**Recover (Tự Phục Hồi)** [Normal • Trạng Thái • Pow — • Acc ∞ • PP 5]<br>**Shadow Ball (Cầu Bóng Ma)** [Ghost • Đặc Biệt • Pow 80 • Acc 100% • PP 15] | Yếu ×2.0: Bug (Côn Trùng), Ghost (Ma), Dark (Bóng Tối)<br>*Chiến thuật:* DEF chỉ 45! Đòn Physical hệ Dark (Crunch, Knock Off, Sucker Punch) hoặc Bug (X-Scissor, U-turn) có thể kết liễu cực nhanh. |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `6.000` | Pokédollar: `13.500 ₽`
  - Huy hiệu: **Marsh Badge (Huy Hiệu Đầm Lầy #6)** — Mức tuân lệnh tăng lên Lv.70
  - TM (Thưởng Gym 6 chuẩn `07`): `TM06` **Calm Mind (Tĩnh Tâm)** (Psychic (Tâm Linh) • Trạng Thái • Pow — • Acc ∞ • PP 20)
  - Trang phục Hệ (Slot `Mũ/Đầu` — Tier I chuẩn `03`): **Vương Miện Cảm Ứng Niệm Lực (`Telepathic Circlet`)** + `5× Mảnh Tinh Thể Tâm Linh` thuộc **Bộ Tiên Tri Tinh Tú (*Astral Seer Robes* — Hệ Psychic)** *(Set 2 món: `+18%` bắt Psychic & Thấu Thị hiển thị trước Nature/IV cao của hệ Psychic)*

### Chương 7 — Bí Mật Mewtwo & Huy Hiệu Núi Lửa (Volcano Badge): Cinnabar Island

#### `MQ-18` — Bí Mật Dinh Thự Pokémon & Nhật Ký Mew
- **Chương**: Chương 7 — Bí Mật Mewtwo & Huy Hiệu Núi Lửa (Volcano Badge): Cinnabar Island | **Cấp độ khuyến nghị**: `Lv. 42–46` | **Chế độ**: `Open World + Party Co-op (1–4 người trong Dinh Thự)`
- **Địa điểm**: Fuchsia City → Route 19 → Route 20 (Hoặc Pallet Town → Route 21) → Cinnabar Island → Pokémon Mansion (1F–3F, B1F)
- **Điều kiện mở khóa**: Hoàn thành `MQ-17` (Đã có 6 Huy hiệu & `BFS-05 Surf`)
- **NPC giao nhiệm vụ**: Nhà Sử Học Cinnabar (Cửa Cinnabar Gym đang bị khóa) | **NPC trả nhiệm vụ**: Nhà Sử Học Cinnabar (Cinnabar Island)
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1: Kích hoạt **`BFS-05 Surf`** vượt tuyến biển Route 19–20 (ngang qua Quần Đảo Seafoam — nơi diễn ra `SQ-21 Articuno`) hoặc bơi thẳng từ Pallet Town xuống Route 21 để tới **Cinnabar Island**.
  - Bước 2: Phát hiện Cinnabar Gym bị khóa kín bằng ổ khóa cổ; ghé Phòng Lab Cinnabar (kết nối `SQ-13 Phục sinh Hóa thạch`) và nghe truyền thuyết về vụ cháy bí ẩn tại **Pokémon Mansion**.
  - Bước 3: Tiến vào phế tích Dinh Thự Pokémon 4 tầng (1F, 2F, 3F, B1F); kích hoạt chuỗi **Công Tắc Bí Mật trên Tượng Mewtwo** để đóng mở các cổng sắt an ninh, nhảy qua khoảng sàn sụp từ tầng 3F xuống tầng hầm B1F và dùng `BFS-06 Strength` + `BFS-03 Rock Smash` mở Rương Bí mật chứa **`TM50 Heat Wave`** (khớp `07`!).
  - Bước 4: Đọc trọn vẹn **4 Cuốn Nhật Ký Nghiên Cứu** ghi lại ngày 5/7 tìm thấy **Mew** tại rừng rậm Guyana, ngày 6/2 Mew sinh ra **Mewtwo**, và ngày 1/9 Mewtwo phá hủy phòng thí nghiệm vì sức mạnh vượt tầm kiểm soát (điều kiện cốt truyện bắt buộc mở `MQ-32`!).
  - Bước 5: Đánh bại Kẻ Trộm Cổ Vật (Burglar) & Alpha **Magmar** canh giữ căn phòng cuối tầng B1F để đoạt **Secret Key (Chìa Khóa Bí Mật)** mở cửa Cinnabar Gym.
- **Trận đánh / Thử thách then chốt — Trận Bảo Vệ Nhật Ký B1F vs Alpha Magmar & Kẻ Trộm Dinh Thự**:
  Phế tích bốc cháy âm ỉ sản sinh Alpha Magmar mang nội tại Flame Body cùng nhóm Pokémon Hỏa/Độc của Burglar.

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Ninetales** (`#038`)<br>_Gọi Nắng Drought!_ | 42 | Fire (Lửa) | `73/76/75/81/100/100 (BST 505)` | Drought (Hạn Hán) [Ẩn] | **Flamethrower (Phun Lửa)** [Fire • Đặc Biệt • Pow 90 • Acc 100% • PP 15]<br>**Will O Wisp (Lửa Ma Trơi)** [Fire • Trạng Thái • Pow — • Acc 85% • PP 15]<br>**Confuse Ray (Tia Mê Hoặc)** [Ghost • Trạng Thái • Pow — • Acc 100% • PP 10]<br>**Energy Ball (Cầu Năng Lượng)** [Grass • Đặc Biệt • Pow 90 • Acc 100% • PP 10] | Yếu ×2.0: Water (Nước), Ground (Đất), Rock (Đá)<br>*Chiến thuật:* Drought kích hoạt Trời Nắng (Fire ×1.5, Water ×0.5) và Energy Ball khắc chế ngược Water/Ground/Rock! |
| **Magmar** (`#126`)<br>_Alpha Hoang Dã Tầng B1F_ | 44 | Fire (Lửa) | `65/95/57/100/85/93 (BST 495)` | Flame Body (Cơ Thể Lửa)<br>*Cầm:* Charcoal | **Lava Plume (Cột Dung Nham)** [Fire • Đặc Biệt • Pow 80 • Acc 100% • PP 15]<br>**Fire Punch (Đấm Lửa)** [Fire • Vật Lý • Pow 75 • Acc 100% • PP 15]<br>**Focus Blast (Khí Công Pháo)** [Fighting • Đặc Biệt • Pow 120 • Acc 70% • PP 5]<br>**Clear Smog (Khói Tẩy Trạng Thái)** [Poison • Đặc Biệt • Pow 50 • Acc ∞ • PP 15] | Yếu ×2.0: Water (Nước), Ground (Đất), Rock (Đá)<br>*Chiến thuật:* Cẩn thận Flame Body gây Bỏng (30%) khi đánh tiếp xúc; dùng Earthquake hoặc đòn Water/Rock. |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `6.200` | Pokédollar: `14.500 ₽`
  - Vật phẩm Cốt truyện: **Secret Key (Chìa Khóa Cinnabar Gym)** + **Hồ Sơ 4 Trang Nhật Ký Mewtwo** (điều kiện mở `MQ-32` Chương 10)
  - TM (Rương Bí mật Tầng Hầm Dinh Thự Cinnabar chuẩn `07`): `TM50` **Heat Wave (Sóng Nhiệt)** (Fire (Lửa) • Đặc Biệt • Pow 95 • Acc 90% • PP 10)
  - Vật phẩm: `1× Magmarizer (Tiến hóa Magmar → Magmortar)`, `5× Ultra Ball`, `3× Burn Heal`
  - Nguyên liệu Trang phục Hệ (Tier I–II chuẩn `03`): `8× Mảnh Tinh Thể Lửa` (chế tạo **Bộ Tiên Phong Dung Nham — Pyroclast Vanguard Suit**)

#### `MQ-19` — Huy Hiệu Núi Lửa Cinnabar & Thợ Lặn Đáy Biển
- **Chương**: Chương 7 — Bí Mật Mewtwo & Huy Hiệu Núi Lửa (Volcano Badge): Cinnabar Island | **Cấp độ khuyến nghị**: `Lv. 44–48` | **Chế độ**: `Solo Phased (Trả lời câu đố Quiz + Đấu Gym #7)`
- **Địa điểm**: Cinnabar Island → Cinnabar Island Gym → Viện Hải Dương Học Cinnabar
- **Điều kiện mở khóa**: Hoàn thành `MQ-18` (Có Secret Key)
- **NPC giao nhiệm vụ**: Hướng Dẫn Viên Hội Quán (Sảnh Cinnabar Gym) | **NPC trả nhiệm vụ**: Gym Leader Blaine (Cinnabar Island Gym) & Thợ Lặn Viện Hải Dương Học
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1: Dùng **Secret Key** mở khóa cửa thép Cinnabar Gym trên hòn đảo núi lửa.
  - Bước 2: Vượt qua **6 Căn Phòng Máy Đố Vui Kiến Thức Pokémon (Blaine's Quiz Machines)** — trả lời đúng câu hỏi về khắc hệ, tiến hóa và chiêu thức sẽ mở thẳng cửa miễn đấu; trả lời sai (hoặc chủ động chọn thách đấu lấy EXP) sẽ đấu với Burglar/Super Nerd *(Câu đố số 6 chốt chuẩn toàn dự án: `TM28` là `Taunt` nhận tại `MQ-05`, còn `Dig` là Sách Truyền Chiêu #15 nhận tại `MQ-06`)*.
  - Bước 3: Chuẩn bị đội hình khắc Hệ `Fire` (`Water`, `Ground`, `Rock` gây ×2.0; nên mang `TM14 Rain Dance` hoặc Pokémon tốc độ cao để đè chiến thuật Nắng Gắt).
  - Bước 4: Khiêu chiến **Gym Leader Blaine — Bậc Thầy Câu Đố Rực Lửa** cùng chú **Arcanine** cực mạnh (BST 555) với chiêu `Fire Blast` và `Extreme Speed`.
  - Bước 5: Giành **Volcano Badge (Huy Hiệu Núi Lửa #7)** — ghé Viện Hải Dương Học Cinnabar ngay cạnh cảng để mở khóa sớm **Nhánh `Dive` của `BFS-08 Dive & Whirlpool`** (khớp 100% `01` Mục 1.5 & `07` Phần 3, cho phép lặn Eo biển Route 19–20 & Seafoam lấy `TM43 Scald` và `TM49 Icy Wind`!), đồng thời gặp Bill kích hoạt tiền đề Quần Đảo Sevii (`MQ-25`).
- **Trận đánh / Thử thách then chốt — Trận Tranh Huy Hiệu #7 vs Gym Leader Blaine**:
  Blaine đánh phủ đầu bằng sát thương Hỏa cực lớn kết hợp tốc độ cao của Rapidash (SPE 105) và độ toàn diện của Arcanine (BST 555, Intimidate).

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Growlithe** (`#058`) | 42 | Fire (Lửa) | `55/70/45/70/50/60 (BST 350)` | Flash Fire (Hấp Thụ Hỏa) | **Flamethrower (Phun Lửa)** [Fire • Đặc Biệt • Pow 90 • Acc 100% • PP 15]<br>**Crunch (Nghiến Răng)** [Dark • Vật Lý • Pow 80 • Acc 100% • PP 15]<br>**Flame Charge (Xung Kích Tích Lửa)** [Fire • Vật Lý • Pow 50 • Acc 100% • PP 20]<br>**Sunny Day (Trời Nắng Gắt)** [Fire • Trạng Thái • Pow — • Acc ∞ • PP 5] | Yếu ×2.0: Water (Nước), Ground (Đất), Rock (Đá)<br>*Chiến thuật:* Flash Fire miễn nhiễm và hấp thụ đòn Fire; không dùng Fire đánh vào Growlithe. |
| **Ponyta** (`#077`) | 41 | Fire (Lửa) | `50/85/55/65/65/90 (BST 410)` | Flash Fire (Hấp Thụ Hỏa) | **Flare Blitz (Lao Mình Rực Lửa)** [Fire • Vật Lý • Pow 120 • Acc 100% • PP 15]<br>**Bounce (Nhảy Vọt Đè Xuống)** [Flying • Vật Lý • Pow 85 • Acc 85% • PP 5]<br>**Flame Charge (Xung Kích Tích Lửa)** [Fire • Vật Lý • Pow 50 • Acc 100% • PP 20]<br>**Will O Wisp (Lửa Ma Trơi)** [Fire • Trạng Thái • Pow — • Acc 85% • PP 15] | Yếu ×2.0: Water (Nước), Ground (Đất), Rock (Đá)<br>*Chiến thuật:* DEF 55 yếu; hạ nhanh bằng Surf hoặc Earthquake. |
| **Rapidash** (`#078`) | 44 | Fire (Lửa) | `65/100/70/80/80/105 (BST 500)` | Flash Fire (Hấp Thụ Hỏa) | **Flare Blitz (Lao Mình Rực Lửa)** [Fire • Vật Lý • Pow 120 • Acc 100% • PP 15]<br>**High Horsepower (Cú Đá Thiên Mã)** [Ground • Vật Lý • Pow 95 • Acc 95% • PP 10]<br>**Solar Beam (Tia Mặt Trời)** [Grass • Đặc Biệt • Pow 120 • Acc 100% • PP 10]<br>**Agility (Linh Hoạt Cao Tốc)** [Psychic • Trạng Thái • Pow — • Acc ∞ • PP 30] | Yếu ×2.0: Water (Nước), Ground (Đất), Rock (Đá)<br>*Chiến thuật:* SPE 105 và biết Solar Beam (không cần nạp lượt nếu đang có Sunny Day!) — cẩn thận khi tung hệ Water/Ground. |
| **Arcanine** (`#059`)<br>_Chủ lực Gym #7 (BST 555)_ | 47 | Fire (Lửa) | `90/110/80/100/80/95 (BST 555)` | Intimidate (Uy Hiếp)<br>*Cầm:* Sitrus Berry | **Fire Blast (Đại Tự Hỏa)** [Fire • Đặc Biệt • Pow 110 • Acc 85% • PP 5]<br>**Extreme Speed (Thần Tốc)** [Normal • Vật Lý • Pow 80 • Acc 100% • PP 5]<br>**Crunch (Nghiến Răng)** [Dark • Vật Lý • Pow 80 • Acc 100% • PP 15]<br>**Wild Charge (Xung Điện Hoang Dã)** [Electric • Vật Lý • Pow 90 • Acc 100% • PP 15] | Yếu ×2.0: Water (Nước), Ground (Đất), Rock (Đá)<br>*Chiến thuật:* Extreme Speed ưu tiên +2, Wild Charge phản công hệ Water! Hệ Ground (Earthquake) là khắc tinh an toàn nhất vì miễn nhiễm Wild Charge và đánh ×2.0. |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `6.800` | Pokédollar: `15.500 ₽`
  - Huy hiệu: **Volcano Badge (Huy Hiệu Núi Lửa #7)** — Giảm 25% sát thương nhiệt khi thám hiểm Núi Lửa Mt. Ember & mở quyền kích hoạt sớm **Nhánh `Dive` của `BFS-08 Dive & Whirlpool`**
  - Kỹ năng Địa hình (Nhánh Dive sớm — khớp `01` Mục 1.5 & `07` Phần 3): Mở khóa **Nhánh `Dive` của `BFS-08 Dive & Whirlpool`** tại Viện Hải Dương Học Cinnabar — Chiêu liên kết: `Dive` [Water • Vật Lý • Pow 80 • Acc 100% • PP 10] *(hoàn thiện trọn vẹn nhánh `Whirlpool` tại `MQ-26` Berry Forest & `SQ-24` Tanoby Trench)*
  - TM (Thưởng Gym 7 chuẩn `07`) & Sách Truyền Chiêu: `TM07` **Flamethrower (Phun Lửa)** (Fire (Lửa) • Đặc Biệt • Pow 90 • Acc 100% • PP 15) & **Sách Truyền Chiêu (Move Tutor Scroll): Fire Blast (Đại Tự Hỏa)** (Fire (Lửa) • Đặc Biệt • Pow 110 • Acc 85% • PP 5)
  - Trang phục Hệ (Slot `Áo/Giáp` — Tier I chuẩn `03`): **Áo Giáp Dệt Sợi Bazan Cách Nhiệt (`Basalt-Weave Thermal Coat`)** + `5× Mảnh Tinh Thể Lửa` thuộc **Bộ Tiên Phong Dung Nham (*Pyroclast Vanguard Suit* — Hệ Fire)** *(Set 2 món: `+18%` bắt Fire, `+20%` ấp trứng Flame Body, `+15%` quặng núi lửa)*

### Chương 8 — Trận Chiến Cuối Với Team Rocket: Huy Hiệu Trái Đất (Earth Badge) & Viridian Gym

#### `MQ-20` — Huy Hiệu Trái Đất & Sự Sụp Đổ Của Giovanni
- **Chương**: Chương 8 — Trận Chiến Cuối Với Team Rocket: Huy Hiệu Trái Đất (Earth Badge) & Viridian Gym | **Cấp độ khuyến nghị**: `Lv. 47–51` | **Chế độ**: `Solo Phased (Đấu trường Hội Quán thứ 8)`
- **Địa điểm**: Viridian City → Viridian City Gym
- **Điều kiện mở khóa**: Hoàn thành `MQ-19` (Sở hữu đủ 7 Huy Hiệu Kanto đầu tiên)
- **NPC giao nhiệm vụ**: Hướng Dẫn Viên Hội Quán (Sảnh Viridian Gym) | **NPC trả nhiệm vụ**: Gym Leader Giovanni (Viridian City Gym)
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1: Dùng **`BFS-04 Fly`** quay trở về Viridian City — nơi Hội Quán thứ 8 từng đóng cửa suốt từ đầu hành trình nay đã mở toang cánh cổng.
  - Bước 2: Bước vào sàn đấu mê cung băng chuyền định hướng (Directional Spin Floor) của Viridian Gym, vượt qua các Ace Trainer và Black Belt tinh nhuệ.
  - Bước 3: Phát hiện chấn động: Thủ Lĩnh Hội Quán thứ 8 bí ẩn của Kanto chính là **Giovanni** — Trùm Tối Cao của Đội Hỏa Tiễn!
  - Bước 4: Tham gia **Trận Quyết Chiến Lần 3 vs Gym Leader Giovanni** với đội hình 5 Pokémon cấp 45–50 mạnh mẽ phủ kín hệ `Ground`, `Rock`, `Poison` và đòn `Earthquake` hủy diệt.
  - Bước 5: Đánh bại Giovanni; thừa nhận thất bại tâm phục khẩu phục trước tình cảm gắn kết giữa bạn và Pokémon, Giovanni tuyên bố **giải tán tổ chức Team Rocket chính quy**, trao **Earth Badge (Huy Hiệu Trái Đất #8)** (mở quyền dùng `BFS-07 Waterfall` & tiến vào Liên Minh Indigo Plateau) rồi lặng lẽ biến mất.
- **Trận đánh / Thử thách then chốt — Trận Tranh Huy Hiệu #8 (Cuối Cùng) vs Gym Leader Giovanni (Lần 3)**:
  Đội hình Ground đầy uy lực của Giovanni: Dugtrio có SPE 120 + Arena Trap khóa đổi người, bộ đôi Nidoqueen & Nidoking đánh phủ đa hệ, và Rhydon (HP 105, ATK 130, DEF 120) là bức tường vật lý khổng lồ (nhưng yếu ×4.0 Water & Grass).

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Rhyhorn** (`#111`) | 45 | Ground (Đất) / Rock (Đá) | `80/85/95/30/30/25 (BST 345)` | Rock Head (Đầu Đá) | **Earthquake (Động Đất)** [Ground • Vật Lý • Pow 100 • Acc 100% • PP 10]<br>**Rock Blast (Liên Hoàn Đá)** [Rock • Vật Lý • Pow 25 • Acc 90% • PP 10]<br>**Megahorn (Đại Giác Xuyên Phá)** [Bug • Vật Lý • Pow 120 • Acc 85% • PP 10]<br>**Stealth Rock (Đá Ngầm)** [Rock • Trạng Thái • Pow — • Acc ∞ • PP 20] | Yếu ×4.0: Water (Nước), Grass (Cỏ) ; Yếu ×2.0: Ice (Băng), Fighting (Giác Đấu), Ground (Đất), Steel (Thép) ; Miễn nhiễm ×0.0: Electric (Điện)<br>*Chiến thuật:* Yếu ×4.0 Water & Grass; hạ ngay lượt đầu tránh Stealth Rock. |
| **Dugtrio** (`#051`)<br>_Arena Trap khóa đổi Pokémon!_ | 45 | Ground (Đất) | `35/100/50/50/70/120 (BST 425)` | Arena Trap (Bẫy Đấu Trường) | **Earthquake (Động Đất)** [Ground • Vật Lý • Pow 100 • Acc 100% • PP 10]<br>**Stone Edge (Lưỡi Đá Sắc)** [Rock • Vật Lý • Pow 100 • Acc 80% • PP 5]<br>**Sucker Punch (Đánh Úp Tức Thì)** [Dark • Vật Lý • Pow 70 • Acc 100% • PP 5]<br>**Sand Attack (Tung Cát)** [Ground • Trạng Thái • Pow — • Acc 100% • PP 15] | Yếu ×2.0: Water (Nước), Grass (Cỏ), Ice (Băng) ; Miễn nhiễm ×0.0: Electric (Điện)<br>*Chiến thuật:* Hệ Flying hoặc Levitate thoát được Arena Trap và miễn nhiễm Earthquake (×0.0); HP 35 cực mỏng. |
| **Nidoqueen** (`#031`) | 46 | Poison (Độc) / Ground (Đất) | `90/92/87/75/85/76 (BST 505)` | Sheer Force (Thuần Lực) [Ẩn] | **Earth Power (Địa Lực Phun Trào)** [Ground • Đặc Biệt • Pow 90 • Acc 100% • PP 10]<br>**Sludge Wave (Sóng Bùn Độc)** [Poison • Đặc Biệt • Pow 95 • Acc 100% • PP 10]<br>**Ice Beam (Tia Băng Giá)** [Ice • Đặc Biệt • Pow 90 • Acc 100% • PP 10]<br>**Superpower (Siêu Sức Mạnh)** [Fighting • Vật Lý • Pow 120 • Acc 100% • PP 5] | Yếu ×2.0: Water (Nước), Ice (Băng), Ground (Đất), Psychic (Tâm Linh) ; Miễn nhiễm ×0.0: Electric (Điện)<br>*Chiến thuật:* Cẩn thận Ice Beam phản công hệ Grass/Ground; dùng Water hoặc Psychic (×2.0). |
| **Nidoking** (`#034`) | 47 | Poison (Độc) / Ground (Đất) | `81/102/77/85/75/85 (BST 505)` | Sheer Force (Thuần Lực) [Ẩn] | **Earthquake (Động Đất)** [Ground • Vật Lý • Pow 100 • Acc 100% • PP 10]<br>**Poison Jab (Đâm Độc)** [Poison • Vật Lý • Pow 80 • Acc 100% • PP 20]<br>**Thunderbolt (Mười Vạn Vôn)** [Electric • Đặc Biệt • Pow 90 • Acc 100% • PP 15]<br>**Megahorn (Đại Giác Xuyên Phá)** [Bug • Vật Lý • Pow 120 • Acc 85% • PP 10] | Yếu ×2.0: Water (Nước), Ice (Băng), Ground (Đất), Psychic (Tâm Linh) ; Miễn nhiễm ×0.0: Electric (Điện)<br>*Chiến thuật:* Thunderbolt khắc chế Water, Megahorn khắc chế Psychic; dùng Ground tốc độ cao hoặc Ice/Water đặc công áp đảo. |
| **Rhydon** (`#112`)<br>_Chủ lực Gym #8_ | 50 | Ground (Đất) / Rock (Đá) | `105/130/120/45/45/40 (BST 485)` | Lightning Rod (Cột Thu Lôi)<br>*Cầm:* Sitrus Berry | **Earthquake (Động Đất)** [Ground • Vật Lý • Pow 100 • Acc 100% • PP 10]<br>**Stone Edge (Lưỡi Đá Sắc)** [Rock • Vật Lý • Pow 100 • Acc 80% • PP 5]<br>**Megahorn (Đại Giác Xuyên Phá)** [Bug • Vật Lý • Pow 120 • Acc 85% • PP 10]<br>**Brick Break (Phá Gạch Xuyên Giáp)** [Fighting • Vật Lý • Pow 75 • Acc 100% • PP 15] | Yếu ×4.0: Water (Nước), Grass (Cỏ) ; Yếu ×2.0: Ice (Băng), Fighting (Giác Đấu), Ground (Đất), Steel (Thép) ; Miễn nhiễm ×0.0: Electric (Điện)<br>*Chiến thuật:* SpD chỉ 45 và yếu ×4.0 trước Water & Grass! Một đòn Surf/Giga Drain chuẩn xác dễ dàng kết liễu. |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `8.000` | Pokédollar: `18.000 ₽`
  - Huy hiệu: **Earth Badge (Huy Hiệu Trái Đất #8)** — Mọi Pokémon đến Lv.100 tuân lệnh 100%, mở quyền sử dụng **`BFS-07 Waterfall`** và vào **Liên Minh Pokémon Indigo Plateau**
  - TM (Thưởng Gym 8 chuẩn `07`): `TM08` **Earthquake (Động Đất)** (Ground (Đất) • Vật Lý • Pow 100 • Acc 100% • PP 10)
  - Vật phẩm: `1× Protector (Vật phẩm tiến hóa Rhydon → Rhyperior)`, `3× Max Revive`
  - Trang phục Hệ (Slot `Quần/Giày` — Tier I chuẩn `03`): **Quần Đệm Đầu Gối & Ủng Đi Cát Lún (`Seismic Knee-Guard Pants & Quicksand Boots`)** + `5× Mảnh Tinh Thể Đất` thuộc **Bộ Du Mục Sa Mạc (*Duneshatter Nomad Armor* — Hệ Ground)** *(Set 2 món: `+18%` bắt Ground, Itemfinder thụ động 15m, `+20%` đào Hóa thạch & Mảnh Sao)*

### Chương 9 — Con Đường Chiến Thắng & Liên Minh Indigo Plateau

#### `MQ-21` — Cổng Kiểm Tra 8 Huy Hiệu, Thác Bạc & Mê Cung Victory Road
- **Chương**: Chương 9 — Con Đường Chiến Thắng & Liên Minh Indigo Plateau | **Cấp độ khuyến nghị**: `Lv. 50–54` | **Chế độ**: `Open World + Party Co-op (1–4 người trong hang)`
- **Địa điểm**: Viridian City (Tây) → Route 22 → Route 23 (8 Cổng Huy Hiệu & Thác Bạc) → Victory Road (1F–3F) → Indigo Plateau
- **Điều kiện mở khóa**: Hoàn thành `MQ-20` (Sở hữu đủ 8 Huy Hiệu Kanto + `BFS-05 Surf`, `BFS-06 Strength`, `BFS-03 Rock Smash`)
- **NPC giao nhiệm vụ**: Sĩ Quan Kiểm Duyệt Liên Minh (Cổng Route 22) | **NPC trả nhiệm vụ**: Nhân Viên Đăng Ký Liên Minh (Đại Sảnh Indigo Plateau)
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1: Rời Viridian City về phía Tây tiến vào Route 22; đụng độ **Rival Blue (Lần 7/8)** ngay trước cổng kiểm tra Liên Minh với đội hình 6 Pokémon gần đạt đỉnh phong độ.
  - Bước 2: Đi qua **8 Trạm Kiểm Duyệt Huy Hiệu** dọc Route 23 (dùng `BFS-05 Surf` vượt eo nước), đồng thời đánh bại đội canh gác Đền Rồng tại **Thác Bạc Route 22–23** để mở khóa **`BFS-07 Waterfall (Vượt Thác)`** (khớp 100% `07` Phần 3; có thể đáp bằng `BFS-04 Fly` Tier 2 lên Đỉnh Vách Núi Gió Hú Route 23 lấy **`TM45 Air Slash`**!).
  - Bước 3: Tiến vào **Hang Đường Chiến Thắng (Victory Road 1F → 2F → 3F)**; kết hợp **`BFS-06 Strength`** đẩy các khối đá tảng tròn lên công tắc sàn mở hàng rào, thu thập Rương Bí mật Tầng 2 chứa **`TM42 Iron Head`** (khớp `07`!), cùng `Full Restore` và `Rare Candy`.
  - Bước 4: Đánh bại các Huấn Luyện Viên Ưu Tú (Ace Trainers) sử dụng đội hình tiến hóa cuối Lv.46–51 trong hang để rèn luyện cấp độ đội hình lên ít nhất Lv.54+.
  - Bước 5: Bước ra cửa Bắc hang động, chiêm ngưỡng tòa thành tráng lệ **Cao Nguyên Indigo (Indigo Plateau)**, hồi sức và mua sắm vật phẩm chuẩn bị khiêu chiến Tứ Thiên Vương.
- **Trận đánh / Thử thách then chốt — Trận Kiểm Tra Trước Cổng Liên Minh vs Rival Blue (Lần 7/8)**:
  Lần đầu tiên Blue tung ra đủ 6 Pokémon — hiển thị chuẩn **Nhánh C** khi người chơi chọn Squirtle (`Pidgeot`, `Rhyhorn`, `Gyarados`, `Growlithe`, `Alakazam`, và Starter cuối `Venusaur` — khớp `01_storyline_canon.md` Trận 9.1C; ở Nhánh A/B thay tương ứng bằng `Exeggcute` Lv.45 và Starter cuối `Charizard` / `Blastoise` Lv.53). Đây là bài kiểm tra chiến thuật toàn diện trước khi vào Indigo Plateau.

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Pidgeot** (`#018`) | 47 | Normal (Thường) / Flying (Bay) | `83/80/75/70/70/101 (BST 479)` | Keen Eye (Mắt Tinh) | **Air Slash (Trảm Không Khí)** [Flying • Đặc Biệt • Pow 75 • Acc 95% • PP 15]<br>**Quick Attack (Tấn Công Nhanh)** [Normal • Vật Lý • Pow 40 • Acc 100% • PP 30]<br>**Roost (Đậu Nghỉ Hồi Máu)** [Flying • Trạng Thái • Pow — • Acc ∞ • PP 5]<br>**Tailwind (Thuận Gió Tăng Tốc)** [Flying • Trạng Thái • Pow — • Acc ∞ • PP 15] | Yếu ×2.0: Electric (Điện), Ice (Băng), Rock (Đá) ; Miễn nhiễm ×0.0: Ground (Đất), Ghost (Ma)<br>*Chiến thuật:* Cẩn thận Tailwind nhân đôi tốc độ cả đội Blue trong 4 lượt! |
| **Rhyhorn** (`#111`) | 45 | Ground (Đất) / Rock (Đá) | `80/85/95/30/30/25 (BST 345)` | Rock Head (Đầu Đá) | **Earthquake (Động Đất)** [Ground • Vật Lý • Pow 100 • Acc 100% • PP 10]<br>**Rock Slide (Lở Đá)** [Rock • Vật Lý • Pow 75 • Acc 90% • PP 10]<br>**Megahorn (Đại Giác Xuyên Phá)** [Bug • Vật Lý • Pow 120 • Acc 85% • PP 10]<br>**Stealth Rock (Đá Ngầm)** [Rock • Trạng Thái • Pow — • Acc ∞ • PP 20] | Yếu ×4.0: Water (Nước), Grass (Cỏ) ; Yếu ×2.0: Ice (Băng), Fighting (Giác Đấu), Ground (Đất), Steel (Thép) ; Miễn nhiễm ×0.0: Electric (Điện)<br>*Chiến thuật:* Yếu ×4.0 Water/Grass. |
| **Gyarados** (`#130`) | 46 | Water (Nước) / Flying (Bay) | `95/125/79/60/100/81 (BST 540)` | Intimidate (Uy Hiếp) | **Waterfall (Vượt Thác)** [Water • Vật Lý • Pow 80 • Acc 100% • PP 15]<br>**Crunch (Nghiến Răng)** [Dark • Vật Lý • Pow 80 • Acc 100% • PP 15]<br>**Dragon Dance (Vũ Điệu Long Thần)** [Dragon • Trạng Thái • Pow — • Acc ∞ • PP 20]<br>**Ice Beam (Tia Băng Giá)** [Ice • Đặc Biệt • Pow 90 • Acc 100% • PP 10] | Yếu ×4.0: Electric (Điện) ; Yếu ×2.0: Rock (Đá) ; Miễn nhiễm ×0.0: Ground (Đất)<br>*Chiến thuật:* Yếu ×4.0 Electric; đừng để Gyarados múa Dragon Dance. |
| **Growlithe** (`#058`) | 45 | Fire (Lửa) | `55/70/45/70/50/60 (BST 350)` | Intimidate (Uy Hiếp) | **Flamethrower (Phun Lửa)** [Fire • Đặc Biệt • Pow 90 • Acc 100% • PP 15]<br>**Crunch (Nghiến Răng)** [Dark • Vật Lý • Pow 80 • Acc 100% • PP 15]<br>**Agility (Linh Hoạt Cao Tốc)** [Psychic • Trạng Thái • Pow — • Acc ∞ • PP 30]<br>**Flare Blitz (Lao Mình Rực Lửa)** [Fire • Vật Lý • Pow 120 • Acc 100% • PP 15] | Yếu ×2.0: Water (Nước), Ground (Đất), Rock (Đá)<br>*Chiến thuật:* Cẩn thận Agility tăng +2 SPE; yếu ×2.0 Water/Ground/Rock. |
| **Alakazam** (`#065`) | 48 | Psychic (Tâm Linh) | `55/50/45/135/95/120 (BST 500)` | Synchronize (Đồng Bộ Trạng Thái) | **Psychic (Niệm Lực)** [Psychic • Đặc Biệt • Pow 90 • Acc 100% • PP 10]<br>**Calm Mind (Tĩnh Tâm)** [Psychic • Trạng Thái • Pow — • Acc ∞ • PP 20]<br>**Shadow Ball (Cầu Bóng Ma)** [Ghost • Đặc Biệt • Pow 80 • Acc 100% • PP 15]<br>**Recover (Tự Phục Hồi)** [Normal • Trạng Thái • Pow — • Acc ∞ • PP 5] | Yếu ×2.0: Bug (Côn Trùng), Ghost (Ma), Dark (Bóng Tối)<br>*Chiến thuật:* Hạ nhanh bằng đòn Physical Dark/Bug/Ghost. |
| **Venusaur** (`#003`)<br>_Đại diện Starter cuối Nhánh C (Hoặc Charizard / Blastoise Lv.53 — ở Nhánh A/B thay cặp Gyarados/Growlithe bằng Exeggcute Lv.45)_ | 53 | Grass (Cỏ) / Poison (Độc) | `80/82/83/100/100/80 (BST 525)` | Overgrow (Tăng Trưởng Cỏ) | **Solar Beam (Tia Mặt Trời)** [Grass • Đặc Biệt • Pow 120 • Acc 100% • PP 10]<br>**Sludge Bomb (Bom Bùn Độc)** [Poison • Đặc Biệt • Pow 90 • Acc 100% • PP 10]<br>**Sleep Powder (Phấn Gây Ngủ)** [Grass • Trạng Thái • Pow — • Acc 75% • PP 15]<br>**Leech Seed (Hạt Giống Hút Máu)** [Grass • Trạng Thái • Pow — • Acc 90% • PP 10] | Yếu ×2.0: Fire (Lửa), Ice (Băng), Flying (Bay), Psychic (Tâm Linh)<br>*Chiến thuật:* Cẩn thận Sleep Powder + Leech Seed bào máu bền bỉ; khắc nhanh bằng Fire, Ice, Flying, Psychic (×2.0). |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `8.500` | Pokédollar: `19.000 ₽`
  - Kỹ năng Địa hình (khớp `07` Phần 3): Mở khóa **`BFS-07 Waterfall (Vượt Thác)`** tại Thác Bạc Route 22–23 — Chiêu liên kết: `Waterfall` [Water • Vật Lý • Pow 80 • Acc 100% • PP 15]
  - TM (Rương Bí mật Victory Road 2F & Đỉnh Gió Hú Route 23 chuẩn `07`) & Sách Truyền Chiêu: `TM42` **Iron Head (Thiết Đầu Công)** (Steel (Thép) • Vật Lý • Pow 80 • Acc 100% • PP 15), `TM45` **Air Slash (Trảm Không Khí)** (Flying (Bay) • Đặc Biệt • Pow 75 • Acc 95% • PP 15) & **Sách Truyền Chiêu (Move Tutor Scroll): Overheat (Quá Nhiệt)** (Fire (Lửa) • Đặc Biệt • Pow 130 • Acc 90% • PP 5)
  - Vật phẩm: `5× Full Restore`, `5× Max Revive`, `3× Max Elixir`, `1× Choice Band` | Mở khóa: `Đăng ký Khiêu chiến Tứ Thiên Vương Indigo Plateau`
  - Nguyên liệu Trang phục Hệ (Tier II chuẩn `03`): `8× Mảnh Tinh Thể Giác Đấu & Đá` + `1× Lõi Nguyên Tố` (nâng cấp **Bộ Võ Sư Cực Đạo — Grandmaster Dojo Gi** & **Bộ Thợ Mỏ Cự Thạch — Monolith Excavator Suit**)

#### `MQ-22` — Đột Phá Tứ Thiên Vương — Băng Giá & Quyền Thuật
- **Chương**: Chương 9 — Con Đường Chiến Thắng & Liên Minh Indigo Plateau | **Cấp độ khuyến nghị**: `Lv. 54–58` | **Chế độ**: `Solo Phased (Chuỗi khiêu chiến Liên Minh không đổi đội giữa chừng)`
- **Địa điểm**: Indigo Plateau → Phòng Thiên Vương #1 (Lorelei) → Phòng Thiên Vương #2 (Bruno)
- **Điều kiện mở khóa**: Hoàn thành `MQ-21`
- **NPC giao nhiệm vụ**: Trọng Tài Tối Cao Liên Minh (Indigo Plateau) | **NPC trả nhiệm vụ**: Trọng Tài Tối Cao Liên Minh (Hoàn thành tự động khi qua Phòng #2)
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1: Đăng ký đội hình 6 Pokémon chính thức tại Cổng Điện Liên Minh (lưu ý: không thể ra ngoài Pokémon Center giữa 5 trận — phải tự dùng vật phẩm hồi máu/PP giữa các phòng).
  - Bước 2: Bước vào **Sảnh Băng Giá — Thiên Vương #1 Lorelei**, đối đầu đội hình 5 Pokémon Băng/Nước dày máu và chuyên gây đóng băng (`Ice Beam`, `Blizzard`, `Surf`).
  - Bước 3: Hóa giải khả năng chống chịu cực khủng của **Cloyster** (DEF 180) và **Lapras** (HP 130, nội tại `Water Absorb`) bằng chiến thuật công đặc biệt Hệ `Electric`, `Fighting`, `Rock` hoặc `Grass`.
  - Bước 4: Hồi phục đội hình và tiến vào **Sảnh Nham Thạch — Thiên Vương #2 Bruno**, đối đầu bậc thầy Hệ `Fighting` kết hợp 2 tường đá **Onix**.
  - Bước 5: Vượt qua bộ ba võ sĩ **Hitmonchan**, **Hitmonlee** và chủ lực **Machamp** (ATK 130, `Dynamic Punch` / `Stone Edge`) để mở cánh cổng sang 2 Thiên Vương cuối.
- **Trận đánh / Thử thách then chốt — Trận Chiến Liên Minh — Thiên Vương #1 Lorelei & Thiên Vương #2 Bruno**:
  Toàn bộ 10 Pokémon của Lorelei (5 con) và Bruno (5 con) với chỉ số chuẩn từ dữ liệu gốc — yêu cầu người chơi xoay chuyển linh hoạt giữa sát thương Đặc biệt (trị Cloyster/Onix) và sát thương Tâm Linh/Bay/Tiên (trị nhóm Giác Đấu).

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Dewgong** (`#087`)<br>_Lorelei #1_ | 52 | Water (Nước) / Ice (Băng) | `90/70/80/70/95/70 (BST 475)` | Thick Fat (Mỡ Dày) | **Ice Beam (Tia Băng Giá)** [Ice • Đặc Biệt • Pow 90 • Acc 100% • PP 10]<br>**Surf (Lướt Sóng)** [Water • Đặc Biệt • Pow 90 • Acc 100% • PP 15]<br>**Signal Beam (Tia Tín Hiệu)** [Bug • Đặc Biệt • Pow 75 • Acc 100% • PP 15]<br>**Hail (Mưa Đá)** [Ice • Trạng Thái • Pow — • Acc ∞ • PP 10] | Yếu ×2.0: Grass (Cỏ), Electric (Điện), Fighting (Giác Đấu), Rock (Đá)<br>*Chiến thuật:* Thick Fat giảm 50% Fire & Ice; khắc bằng Electric, Fighting, Grass, Rock (×2.0). |
| **Cloyster** (`#091`)<br>_Lorelei #2 (DEF 180!)_ | 51 | Water (Nước) / Ice (Băng) | `50/95/180/85/45/70 (BST 525)` | Skill Link (Liên Hoàn Kỹ) | **Icicle Crash (Băng Trụ Giáng Xuống)** [Ice • Vật Lý • Pow 85 • Acc 90% • PP 10]<br>**Rock Blast (Liên Hoàn Đá)** [Rock • Vật Lý • Pow 25 • Acc 90% • PP 10]<br>**Surf (Lướt Sóng)** [Water • Đặc Biệt • Pow 90 • Acc 100% • PP 15]<br>**Shell Smash (Phá Vỏ Bộc Phát)** [Normal • Trạng Thái • Pow — • Acc ∞ • PP 15] | Yếu ×2.0: Grass (Cỏ), Electric (Điện), Fighting (Giác Đấu), Rock (Đá)<br>*Chiến thuật:* SpD chỉ 45! Đánh bằng chiêu Special Electric/Grass; không để kịp Shell Smash. |
| **Slowbro** (`#080`)<br>_Lorelei #3_ | 52 | Water (Nước) / Psychic (Tâm Linh) | `95/75/110/100/80/30 (BST 490)` | Oblivious (Vô Tư) | **Surf (Lướt Sóng)** [Water • Đặc Biệt • Pow 90 • Acc 100% • PP 15]<br>**Psychic (Niệm Lực)** [Psychic • Đặc Biệt • Pow 90 • Acc 100% • PP 10]<br>**Calm Mind (Tĩnh Tâm)** [Psychic • Trạng Thái • Pow — • Acc ∞ • PP 20]<br>**Ice Beam (Tia Băng Giá)** [Ice • Đặc Biệt • Pow 90 • Acc 100% • PP 10] | Yếu ×2.0: Grass (Cỏ), Electric (Điện), Bug (Côn Trùng), Ghost (Ma), Dark (Bóng Tối)<br>*Chiến thuật:* Water/Psychic yếu ×2.0 Electric, Grass, Bug, Ghost, Dark. |
| **Jynx** (`#124`)<br>_Lorelei #4 (SpA 115)_ | 54 | Ice (Băng) / Psychic (Tâm Linh) | `65/50/35/115/95/95 (BST 455)` | Oblivious (Vô Tư) | **Ice Beam (Tia Băng Giá)** [Ice • Đặc Biệt • Pow 90 • Acc 100% • PP 10]<br>**Psychic (Niệm Lực)** [Psychic • Đặc Biệt • Pow 90 • Acc 100% • PP 10]<br>**Focus Blast (Khí Công Pháo)** [Fighting • Đặc Biệt • Pow 120 • Acc 70% • PP 5]<br>**Nasty Plot (Âm Mưu Xảo Quyệt)** [Dark • Trạng Thái • Pow — • Acc ∞ • PP 20] | Yếu ×2.0: Fire (Lửa), Bug (Côn Trùng), Rock (Đá), Ghost (Ma), Dark (Bóng Tối), Steel (Thép)<br>*Chiến thuật:* DEF chỉ 35 cực mỏng; yếu ×2.0 trước Fire, Bug, Rock, Ghost, Dark, Steel. |
| **Lapras** (`#131`)<br>_Chủ lực Lorelei #5 (BST 535)_ | 56 | Water (Nước) / Ice (Băng) | `130/85/80/85/95/60 (BST 535)` | Water Absorb (Hấp Thụ Nước)<br>*Cầm:* Sitrus Berry | **Ice Beam (Tia Băng Giá)** [Ice • Đặc Biệt • Pow 90 • Acc 100% • PP 10]<br>**Surf (Lướt Sóng)** [Water • Đặc Biệt • Pow 90 • Acc 100% • PP 15]<br>**Thunderbolt (Mười Vạn Vôn)** [Electric • Đặc Biệt • Pow 90 • Acc 100% • PP 15]<br>**Body Slam (Đè Thân Tê Liệt)** [Normal • Vật Lý • Pow 85 • Acc 100% • PP 15] | Yếu ×2.0: Grass (Cỏ), Electric (Điện), Fighting (Giác Đấu), Rock (Đá)<br>*Chiến thuật:* Water Absorb hút đòn Water để hồi 1/4 HP; dùng Fighting, Electric, Grass, Rock (×2.0). |
| **Onix** (`#095`)<br>_Bruno #1_ | 51 | Rock (Đá) / Ground (Đất) | `35/45/160/30/45/70 (BST 385)` | Sturdy (Vững Chắc) | **Earthquake (Động Đất)** [Ground • Vật Lý • Pow 100 • Acc 100% • PP 10]<br>**Rock Slide (Lở Đá)** [Rock • Vật Lý • Pow 75 • Acc 90% • PP 10]<br>**Iron Tail (Đuôi Sắt)** [Steel • Vật Lý • Pow 100 • Acc 75% • PP 15]<br>**Stealth Rock (Đá Ngầm)** [Rock • Trạng Thái • Pow — • Acc ∞ • PP 20] | Yếu ×4.0: Water (Nước), Grass (Cỏ) ; Yếu ×2.0: Ice (Băng), Fighting (Giác Đấu), Ground (Đất), Steel (Thép) ; Miễn nhiễm ×0.0: Electric (Điện)<br>*Chiến thuật:* Yếu ×4.0 Water/Grass; chú ý Sturdy giữ 1 HP. |
| **Hitmonchan** (`#107`)<br>_Bruno #2 (Iron Fist +20% đòn đấm)_ | 53 | Fighting (Giác Đấu) | `50/105/79/35/110/76 (BST 455)` | Iron Fist (Thiết Quyền) | **Drain Punch (Đấm Hút Sinh Lực)** [Fighting • Vật Lý • Pow 75 • Acc 100% • PP 10]<br>**Fire Punch (Đấm Lửa)** [Fire • Vật Lý • Pow 75 • Acc 100% • PP 15]<br>**Ice Punch (Đấm Băng)** [Ice • Vật Lý • Pow 75 • Acc 100% • PP 15]<br>**Thunder Punch (Đấm Sấm Sét)** [Electric • Vật Lý • Pow 75 • Acc 100% • PP 15] | Yếu ×2.0: Flying (Bay), Psychic (Tâm Linh), Fairy (Tiên)<br>*Chiến thuật:* Bộ 4 đòn đấm phủ hệ rộng; khắc bằng Psychic, Flying, Fairy (×2.0). |
| **Hitmonlee** (`#106`)<br>_Bruno #3 (ATK 120)_ | 53 | Fighting (Giác Đấu) | `50/120/53/35/110/87 (BST 455)` | Reckless (Liều Lĩnh) | **High Jump Kick (Phi Cước Nhảy Cao)** [Fighting • Vật Lý • Pow 130 • Acc 90% • PP 10]<br>**Close Combat (Cận Chiến Toàn Lực)** [Fighting • Vật Lý • Pow 120 • Acc 100% • PP 5]<br>**Stone Edge (Lưỡi Đá Sắc)** [Rock • Vật Lý • Pow 100 • Acc 80% • PP 5]<br>**Bulk Up (Cường Hóa Cơ Bắp)** [Fighting • Trạng Thái • Pow — • Acc ∞ • PP 20] | Yếu ×2.0: Flying (Bay), Psychic (Tâm Linh), Fairy (Tiên)<br>*Chiến thuật:* Reckless tăng +20% đòn phản thương; DEF 53 mỏng, hạ nhanh bằng Flying/Psychic/Fairy. |
| **Onix** (`#095`)<br>_Bruno #4_ | 54 | Rock (Đá) / Ground (Đất) | `35/45/160/30/45/70 (BST 385)` | Rock Head (Đầu Đá) | **Earthquake (Động Đất)** [Ground • Vật Lý • Pow 100 • Acc 100% • PP 10]<br>**Stone Edge (Lưỡi Đá Sắc)** [Rock • Vật Lý • Pow 100 • Acc 80% • PP 5]<br>**Double Edge (Xung Kích Liều Thân)** [Normal • Vật Lý • Pow 120 • Acc 100% • PP 15]<br>**Sandstorm (Bão Cát)** [Rock • Trạng Thái • Pow — • Acc ∞ • PP 10] | Yếu ×4.0: Water (Nước), Grass (Cỏ) ; Yếu ×2.0: Ice (Băng), Fighting (Giác Đấu), Ground (Đất), Steel (Thép) ; Miễn nhiễm ×0.0: Electric (Điện)<br>*Chiến thuật:* SpD 45; dễ dàng kết liễu bằng đòn Special Water/Grass (×4.0). |
| **Machamp** (`#068`)<br>_Chủ lực Bruno #5 (ATK 130)_ | 56 | Fighting (Giác Đấu) | `90/130/80/65/85/55 (BST 505)` | No Guard (Không Phòng Thủ)<br>*Cầm:* Sitrus Berry | **Dynamic Punch (Đấm Cuồng Bạo)** [Fighting • Vật Lý • Pow 100 • Acc 50% • PP 5]<br>**Stone Edge (Lưỡi Đá Sắc)** [Rock • Vật Lý • Pow 100 • Acc 80% • PP 5]<br>**Bullet Punch (Đấm Viên Đạn)** [Steel • Vật Lý • Pow 40 • Acc 100% • PP 30]<br>**Bulk Up (Cường Hóa Cơ Bắp)** [Fighting • Trạng Thái • Pow — • Acc ∞ • PP 20] | Yếu ×2.0: Flying (Bay), Psychic (Tâm Linh), Fairy (Tiên)<br>*Chiến thuật:* No Guard khiến Dynamic Punch & Stone Edge trúng 100%; dùng Psychic/Fairy tốc độ cao áp đảo! |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `10.000` | Pokédollar: `24.000 ₽`
  - TM (Bản thưởng từ danh mục Khu Trò Chơi Celadon) & Sách Truyền Chiêu: `TM22` **Ice Beam (Tia Băng Giá)** (Ice (Băng) • Đặc Biệt • Pow 90 • Acc 100% • PP 10) và **Sách Truyền Chiêu (Move Tutor Scroll): Focus Blast (Khí Công Pháo)** (Fighting (Giác Đấu) • Đặc Biệt • Pow 120 • Acc 70% • PP 5)
  - Vật phẩm: `3× Full Restore`, `2× Max Revive` (gửi tự động vào hòm thưởng khi hoàn tất)
  - Trang phục Hệ (Slot `Quần/Giày` — Tier II chuẩn `03`): **Quần Võ Rộng & Giày Vải Đế Bám (`Agility Hakama & Dojo Tabi Boots` — Bộ Võ Sư Cực Đạo *Grandmaster Dojo Gi*)** + `8× Mảnh Tinh Thể Băng` (**Bộ Hộ Vệ Băng Hà — Glacier Warden Parka**)

#### `MQ-23` — Đột Phá Tứ Thiên Vương — U Hồn & Long Tộc
- **Chương**: Chương 9 — Con Đường Chiến Thắng & Liên Minh Indigo Plateau | **Cấp độ khuyến nghị**: `Lv. 56–62` | **Chế độ**: `Solo Phased (Tiếp nối chuỗi Liên Minh)`
- **Địa điểm**: Indigo Plateau → Phòng Thiên Vương #3 (Agatha) → Phòng Thiên Vương #4 (Lance)
- **Điều kiện mở khóa**: Hoàn thành `MQ-22` (trong cùng phiên khiêu chiến hoặc đã mở khóa)
- **NPC giao nhiệm vụ**: Thiên Vương Agatha & Thiên Vương Lance (Indigo Plateau) | **NPC trả nhiệm vụ**: Thiên Vương Lance (Mở cánh cửa Phòng Nhà Vô Địch)
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1: Tiến vào **Sảnh Ám Ảnh — Thiên Vương #3 Agatha**, đối đầu đội hình 5 Pokémon Ma/Độc chuyên thao túng trạng thái (`Hypnosis`, `Confuse Ray`, `Toxic`, `Shadow Ball`).
  - Bước 2: Tận dụng điểm yếu `Ground` (với Arbok và Gengar — lưu ý trong dữ liệu chuẩn `pokemon_roster.json`, **Gengar** mang nội tại `Cursed Body` nên KHÔNG miễn nhiễm Ground như Haunter!), `Psychic`, `Dark`, và `Ghost` để vượt qua Agatha.
  - Bước 3: Hồi phục PP và HP, bước vào **Long Điện — Thiên Vương #4 Lance**, vị thủ lĩnh huyền thoại của Hệ Rồng Kanto.
  - Bước 4: Phá vỡ chiến thuật kết hợp **Gyarados**, song **Dragonair**, quái thú tốc độ cổ đại **Aerodactyl** (SPE 130!) và Long Vương **Dragonite** (BST 600, nội tại `Multiscale`).
  - Bước 5: Chiến thắng Lance — nghe ông tiết lộ rằng đã có một người đến trước bạn và vừa giành lấy ngôi vương cách đây ít phút: **Rival Blue**!
- **Trận đánh / Thử thách then chốt — Trận Chiến Liên Minh — Thiên Vương #3 Agatha & Thiên Vương #4 Lance**:
  Thử thách khắc nghiệt nhất về tốc độ và hỏa lực. Chú ý Dragonite (Dragon/Flying) yếu ×4.0 trước Ice (Ice Beam/Blizzard), Gyarados yếu ×4.0 trước Electric, còn Aerodactyl (Rock/Flying) yếu ×2.0 trước Water/Electric/Ice/Rock/Steel.

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Gengar** (`#094`)<br>_Agatha #1 (SpA 130 / SPE 110)_ | 54 | Ghost (Ma) / Poison (Độc) | `60/65/60/130/75/110 (BST 500)` | Cursed Body (Cơ Thể Nguyền Rủa) | **Shadow Ball (Cầu Bóng Ma)** [Ghost • Đặc Biệt • Pow 80 • Acc 100% • PP 15]<br>**Sludge Bomb (Bom Bùn Độc)** [Poison • Đặc Biệt • Pow 90 • Acc 100% • PP 10]<br>**Hypnosis (Thôi Miên)** [Psychic • Trạng Thái • Pow — • Acc 60% • PP 20]<br>**Dream Eater (Ăn Giấc Mơ)** [Psychic • Đặc Biệt • Pow 100 • Acc 100% • PP 15] | Yếu ×2.0: Ground (Đất), Psychic (Tâm Linh), Ghost (Ma), Dark (Bóng Tối) ; Miễn nhiễm ×0.0: Normal (Thường), Fighting (Giác Đấu)<br>*Chiến thuật:* Cursed Body có 30% khóa chiêu bạn vừa dùng; yếu ×2.0 Ground, Psychic, Ghost, Dark! |
| **Golbat** (`#042`)<br>_Agatha #2_ | 54 | Poison (Độc) / Flying (Bay) | `75/80/70/65/75/90 (BST 455)` | Inner Focus (Tập Trung Nội Tâm) | **Air Slash (Trảm Không Khí)** [Flying • Đặc Biệt • Pow 75 • Acc 95% • PP 15]<br>**Cross Poison (Chém Chữ Thập Độc)** [Poison • Vật Lý • Pow 70 • Acc 100% • PP 20]<br>**Confuse Ray (Tia Mê Hoặc)** [Ghost • Trạng Thái • Pow — • Acc 100% • PP 10]<br>**Bite (Cắn Xé)** [Dark • Vật Lý • Pow 60 • Acc 100% • PP 25] | Yếu ×2.0: Electric (Điện), Ice (Băng), Psychic (Tâm Linh), Rock (Đá) ; Miễn nhiễm ×0.0: Ground (Đất)<br>*Chiến thuật:* Yếu ×2.0 Electric, Ice, Psychic, Rock. |
| **Haunter** (`#093`)<br>_Agatha #3 (Levitate)_ | 53 | Ghost (Ma) / Poison (Độc) | `45/50/45/115/55/95 (BST 405)` | Levitate (Lơ Lửng) | **Shadow Ball (Cầu Bóng Ma)** [Ghost • Đặc Biệt • Pow 80 • Acc 100% • PP 15]<br>**Hex (Nguyền Rủa Đau Đớn)** [Ghost • Đặc Biệt • Pow 65 • Acc 100% • PP 10]<br>**Will O Wisp (Lửa Ma Trơi)** [Fire • Trạng Thái • Pow — • Acc 85% • PP 15]<br>**Destiny Bond (Liên Kết Định Mệnh)** [Ghost • Trạng Thái • Pow — • Acc ∞ • PP 5] | Yếu ×2.0: Ground (Đất), Psychic (Tâm Linh), Ghost (Ma), Dark (Bóng Tối) ; Miễn nhiễm ×0.0: Normal (Thường), Fighting (Giác Đấu)<br>*Chiến thuật:* Levitate miễn nhiễm Ground; cẩn thận Destiny Bond kéo theo Pokémon bạn nếu bị hạ trong lượt đó. |
| **Arbok** (`#024`)<br>_Agatha #4_ | 56 | Poison (Độc) | `60/95/69/65/79/80 (BST 448)` | Intimidate (Uy Hiếp) | **Gunk Shot (Bắn Rác Độc)** [Poison • Vật Lý • Pow 120 • Acc 80% • PP 5]<br>**Earthquake (Động Đất)** [Ground • Vật Lý • Pow 100 • Acc 100% • PP 10]<br>**Crunch (Nghiến Răng)** [Dark • Vật Lý • Pow 80 • Acc 100% • PP 15]<br>**Coil (Cuộn Mình Cường Hóa)** [Poison • Trạng Thái • Pow — • Acc ∞ • PP 20] | Yếu ×2.0: Ground (Đất), Psychic (Tâm Linh)<br>*Chiến thuật:* Coil tăng ATK, DEF, Acc cùng lúc; hạ nhanh bằng Earthquake/Psychic (×2.0). |
| **Gengar** (`#094`)<br>_Chủ lực Agatha #5_ | 58 | Ghost (Ma) / Poison (Độc) | `60/65/60/130/75/110 (BST 500)` | Cursed Body (Cơ Thể Nguyền Rủa)<br>*Cầm:* Sitrus Berry | **Shadow Ball (Cầu Bóng Ma)** [Ghost • Đặc Biệt • Pow 80 • Acc 100% • PP 15]<br>**Sludge Wave (Sóng Bùn Độc)** [Poison • Đặc Biệt • Pow 95 • Acc 100% • PP 10]<br>**Focus Blast (Khí Công Pháo)** [Fighting • Đặc Biệt • Pow 120 • Acc 70% • PP 5]<br>**Nasty Plot (Âm Mưu Xảo Quyệt)** [Dark • Trạng Thái • Pow — • Acc ∞ • PP 20] | Yếu ×2.0: Ground (Đất), Psychic (Tâm Linh), Ghost (Ma), Dark (Bóng Tối) ; Miễn nhiễm ×0.0: Normal (Thường), Fighting (Giác Đấu)<br>*Chiến thuật:* Focus Blast phản công hệ Dark; dùng đòn Ground hoặc Psychic/Ghost tốc độ cao áp đảo DEF 60. |
| **Gyarados** (`#130`)<br>_Lance #1_ | 56 | Water (Nước) / Flying (Bay) | `95/125/79/60/100/81 (BST 540)` | Intimidate (Uy Hiếp) | **Waterfall (Vượt Thác)** [Water • Vật Lý • Pow 80 • Acc 100% • PP 15]<br>**Dragon Dance (Vũ Điệu Long Thần)** [Dragon • Trạng Thái • Pow — • Acc ∞ • PP 20]<br>**Earthquake (Động Đất)** [Ground • Vật Lý • Pow 100 • Acc 100% • PP 10]<br>**Hyper Beam (Tia Hủy Diệt)** [Normal • Đặc Biệt • Pow 150 • Acc 90% • PP 5] | Yếu ×4.0: Electric (Điện) ; Yếu ×2.0: Rock (Đá) ; Miễn nhiễm ×0.0: Ground (Đất)<br>*Chiến thuật:* Yếu ×4.0 Electric; hạ ngay trước khi kịp dùng Dragon Dance. |
| **Dragonair** (`#148`)<br>_Lance #2_ | 54 | Dragon (Rồng) | `61/84/65/70/70/70 (BST 420)` | Shed Skin (Lột Xác) | **Dragon Pulse (Sóng Rồng)** [Dragon • Đặc Biệt • Pow 85 • Acc 100% • PP 10]<br>**Thunder Wave (Sóng Điện Tê Liệt)** [Electric • Trạng Thái • Pow — • Acc 90% • PP 20]<br>**Ice Beam (Tia Băng Giá)** [Ice • Đặc Biệt • Pow 90 • Acc 100% • PP 10]<br>**Surf (Lướt Sóng)** [Water • Đặc Biệt • Pow 90 • Acc 100% • PP 15] | Yếu ×2.0: Ice (Băng), Dragon (Rồng), Fairy (Tiên)<br>*Chiến thuật:* Shed Skin có 33% tự giải trạng thái mỗi lượt; yếu ×2.0 Ice, Dragon, Fairy. |
| **Dragonair** (`#148`)<br>_Lance #3_ | 54 | Dragon (Rồng) | `61/84/65/70/70/70 (BST 420)` | Marvel Scale (Vảy Kỳ Diệu) [Ẩn] | **Outrage (Long Nộ Cuồng Loạn)** [Dragon • Vật Lý • Pow 120 • Acc 100% • PP 10]<br>**Flamethrower (Phun Lửa)** [Fire • Đặc Biệt • Pow 90 • Acc 100% • PP 15]<br>**Thunderbolt (Mười Vạn Vôn)** [Electric • Đặc Biệt • Pow 90 • Acc 100% • PP 15]<br>**Dragon Dance (Vũ Điệu Long Thần)** [Dragon • Trạng Thái • Pow — • Acc ∞ • PP 20] | Yếu ×2.0: Ice (Băng), Dragon (Rồng), Fairy (Tiên)<br>*Chiến thuật:* Marvel Scale tăng ×1.5 DEF nếu dính trạng thái xấu; đánh bằng Special Ice/Fairy/Dragon. |
| **Aerodactyl** (`#142`)<br>_Lance #4 (SPE 130!)_ | 58 | Rock (Đá) / Flying (Bay) | `80/105/65/60/75/130 (BST 515)` | Pressure (Áp Lực) | **Stone Edge (Lưỡi Đá Sắc)** [Rock • Vật Lý • Pow 100 • Acc 80% • PP 5]<br>**Aerial Ace (Én Lượn Tuyệt Kỹ)** [Flying • Vật Lý • Pow 60 • Acc ∞ • PP 20]<br>**Crunch (Nghiến Răng)** [Dark • Vật Lý • Pow 80 • Acc 100% • PP 15]<br>**Earthquake (Động Đất)** [Ground • Vật Lý • Pow 100 • Acc 100% • PP 10] | Yếu ×2.0: Water (Nước), Electric (Điện), Ice (Băng), Rock (Đá), Steel (Thép) ; Miễn nhiễm ×0.0: Ground (Đất)<br>*Chiến thuật:* SPE 130 siêu nhanh; dùng Pokémon Kanto bền bỉ Hệ Water/Steel/Ice (như Lapras, Blastoise, Magneton, Slowbro) chịu đòn và phản kích ×2.0. |
| **Dragonite** (`#149`)<br>_Chủ lực Lance #5 (BST 600)_ | 60 | Dragon (Rồng) / Flying (Bay) | `91/134/95/100/100/80 (BST 600)` | Multiscale (Đa Vảy Giảm Thương) [Ẩn]<br>*Cầm:* Lum Berry | **Outrage (Long Nộ Cuồng Loạn)** [Dragon • Vật Lý • Pow 120 • Acc 100% • PP 10]<br>**Hurricane (Cuồng Phong)** [Flying • Đặc Biệt • Pow 110 • Acc 70% • PP 10]<br>**Fire Blast (Đại Tự Hỏa)** [Fire • Đặc Biệt • Pow 110 • Acc 85% • PP 5]<br>**Extreme Speed (Thần Tốc)** [Normal • Vật Lý • Pow 80 • Acc 100% • PP 5] | Yếu ×4.0: Ice (Băng) ; Yếu ×2.0: Rock (Đá), Dragon (Rồng), Fairy (Tiên) ; Miễn nhiễm ×0.0: Ground (Đất)<br>*Chiến thuật:* Multiscale giảm 50% sát thương hit đầu khi đầy máu; phá bằng Stealth Rock/Ice Shard rồi tung Ice Beam (×4.0)! |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `12.500` | Pokédollar: `30.000 ₽`
  - TM (Rương Mật thất Đỉnh Thác Victory Road & danh mục Bách hóa Celadon chuẩn `07`): `TM48` **Dragon Claw (Vuốt Rồng)** (Dragon (Rồng) • Vật Lý • Pow 80 • Acc 100% • PP 15) và `TM20` **Will O Wisp (Lửa Ma Trơi)** (Fire (Lửa) • Trạng Thái • Pow — • Acc 85% • PP 15)
  - Vật phẩm: `1× Dragon Scale (Tiến hóa Seadra → Kingdra)`, `3× Full Restore`
  - Trang phục Hệ (Slot `Phụ kiện/Áo choàng` — Tier II chuẩn `03`): **Áo Choàng Đỏ Thẫm Biểu Tượng Nhà Vô Địch (`Crimson Sovereign Cape`)** + `8× Mảnh Tinh Thể Rồng` thuộc **Bộ Long Kỵ Hoàng Gia (*Draconic Sovereign Mantle* — Hệ Dragon)** *(Set 2 món: `+18%` bắt Dragon, `+20%` EXP nhóm tăng trưởng chậm)*

#### `MQ-24` — Đỉnh Cao Nhà Vô Địch Kanto
- **Chương**: Chương 9 — Con Đường Chiến Thắng & Liên Minh Indigo Plateau | **Cấp độ khuyến nghị**: `Lv. 60–65` | **Chế độ**: `Solo Phased (Trận Chung Kết Đăng Quang)`
- **Địa điểm**: Indigo Plateau → Điện Nhà Vô Địch (Champion's Chamber) → Hall of Fame
- **Điều kiện mở khóa**: Hoàn thành `MQ-23`
- **NPC giao nhiệm vụ**: Nhà Vô Địch Blue (Điện Nhà Vô Địch) | **NPC trả nhiệm vụ**: Giáo Sư Oak (Phòng Danh Vọng Hall of Fame)
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1: Bước qua cánh cổng ánh vàng tiến vào Điện Nhà Vô Địch; đối thoại kịch tính với **Champion Blue (Trận Đấu Lần 8/8 — khép lại tròn 8 lần chạm trán chuẩn Canon `01`!)**.
  - Bước 2: Thi đấu trận **6v6 Toàn Lực** với đội hình cân bằng bậc nhất Kanto của Blue (6 hệ bổ trợ hoàn hảo, phủ kín Physical, Special, Setup và Speed control).
  - Bước 3: Sau chiến thắng nghẹt thở, Giáo Sư Oak bước vào chúc mừng; nhắc nhở Blue về bài học yêu thương và tin tưởng Pokémon đồng hành thay vì chỉ chạy theo sức mạnh thuần túy.
  - Bước 4: Cùng Giáo Sư Oak bước vào **Phòng Danh Vọng (Hall of Fame)**, lưu vĩnh viễn ảnh đội hình 6 Pokémon đăng quang trên Bảng Vàng Server cùng huy hiệu **Kanto Champion Ribbon** cho từng Pokémon.
  - Bước 5: Mở khóa **National / Expansion Pokédex (Đầy đủ 181 loài — khi đã đăng ký ≥60 loài Kanto theo `01` Mục 2.1)**, kích hoạt **Nghi lễ trao `Mega Ring / Key Stone`** do Giáo sư Oak & Mr. Fuji chủ trì tại Đài Tưởng niệm Đá Cổ (khóa cứng sau Hall of Fame theo `01` Chương 10), mở **Tháp Bí Cảnh Roguelike (`WE-12`)**, Chuỗi Quần Đảo Sevii (`MQ-25`), Sư phụ Truyền chiêu tối thượng Starter tại Cape Brink (`Frenzy Plant`, `Blast Burn`, `Hydro Cannon`) và quyền tái đấu Tứ Thiên Vương Rematch Lv.65–75.
- **Trận đánh / Thử thách then chốt — Trận Chung Kết Vô Địch Kanto vs Champion Blue (Lần 8/8 — Đội Hình 6 Pokémon Đỉnh Cao)**:
  Đội hình 6 Pokémon đại diện chuẩn (biến thể khi người chơi chọn Bulbasaur → Blue có Charizard, Gyarados, Exeggutor; tương tự hoán đổi bộ 3 Lửa/Nước/Cỏ theo Starter ban đầu của bạn).

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Pidgeot** (`#018`) | 59 | Normal (Thường) / Flying (Bay) | `83/80/75/70/70/101 (BST 479)` | Keen Eye (Mắt Tinh) | **Hurricane (Cuồng Phong)** [Flying • Đặc Biệt • Pow 110 • Acc 70% • PP 10]<br>**Heat Wave (Sóng Nhiệt)** [Fire • Đặc Biệt • Pow 95 • Acc 90% • PP 10]<br>**Quick Attack (Tấn Công Nhanh)** [Normal • Vật Lý • Pow 40 • Acc 100% • PP 30]<br>**Roost (Đậu Nghỉ Hồi Máu)** [Flying • Trạng Thái • Pow — • Acc ∞ • PP 5] | Yếu ×2.0: Electric (Điện), Ice (Băng), Rock (Đá) ; Miễn nhiễm ×0.0: Ground (Đất), Ghost (Ma)<br>*Chiến thuật:* Heat Wave phản công hệ Ice/Steel; dùng Electric/Rock (×2.0) áp đảo. |
| **Alakazam** (`#065`) | 59 | Psychic (Tâm Linh) | `55/50/45/135/95/120 (BST 500)` | Magic Guard (Hộ Vệ Ma Pháp) [Ẩn] | **Psychic (Niệm Lực)** [Psychic • Đặc Biệt • Pow 90 • Acc 100% • PP 10]<br>**Focus Blast (Khí Công Pháo)** [Fighting • Đặc Biệt • Pow 120 • Acc 70% • PP 5]<br>**Shadow Ball (Cầu Bóng Ma)** [Ghost • Đặc Biệt • Pow 80 • Acc 100% • PP 15]<br>**Calm Mind (Tĩnh Tâm)** [Psychic • Trạng Thái • Pow — • Acc ∞ • PP 20] | Yếu ×2.0: Bug (Côn Trùng), Ghost (Ma), Dark (Bóng Tối)<br>*Chiến thuật:* Cực nhanh (SPE 120) và mạnh (SpA 135); hạ bằng đòn Physical ưu tiên (Sucker Punch/Shadow Sneak) hoặc Dark/Bug dày SpD. |
| **Rhydon** (`#112`) | 60 | Ground (Đất) / Rock (Đá) | `105/130/120/45/45/40 (BST 485)` | Rock Head (Đầu Đá) | **Earthquake (Động Đất)** [Ground • Vật Lý • Pow 100 • Acc 100% • PP 10]<br>**Stone Edge (Lưỡi Đá Sắc)** [Rock • Vật Lý • Pow 100 • Acc 80% • PP 5]<br>**Megahorn (Đại Giác Xuyên Phá)** [Bug • Vật Lý • Pow 120 • Acc 85% • PP 10]<br>**Double Edge (Xung Kích Liều Thân)** [Normal • Vật Lý • Pow 120 • Acc 100% • PP 15] | Yếu ×4.0: Water (Nước), Grass (Cỏ) ; Yếu ×2.0: Ice (Băng), Fighting (Giác Đấu), Ground (Đất), Steel (Thép) ; Miễn nhiễm ×0.0: Electric (Điện)<br>*Chiến thuật:* Yếu ×4.0 Water & Grass; hạ bằng đòn Special. |
| **Exeggutor** (`#103`) | 60 | Grass (Cỏ) / Psychic (Tâm Linh) | `95/95/85/125/75/55 (BST 530)` | Chlorophyll (Diệp Lục) | **Giga Drain (Hút Sinh Lực Cực Đại)** [Grass • Đặc Biệt • Pow 75 • Acc 100% • PP 10]<br>**Psychic (Niệm Lực)** [Psychic • Đặc Biệt • Pow 90 • Acc 100% • PP 10]<br>**Sleep Powder (Phấn Gây Ngủ)** [Grass • Trạng Thái • Pow — • Acc 75% • PP 15]<br>**Leaf Storm (Bão Lá)** [Grass • Đặc Biệt • Pow 130 • Acc 90% • PP 5] | Yếu ×4.0: Bug (Côn Trùng) ; Yếu ×2.0: Fire (Lửa), Ice (Băng), Poison (Độc), Flying (Bay), Ghost (Ma), Dark (Bóng Tối)<br>*Chiến thuật:* Grass/Psychic yếu ×4.0 trước Bug (X-Scissor, U-turn, Bug Buzz)! |
| **Gyarados** (`#130`) | 61 | Water (Nước) / Flying (Bay) | `95/125/79/60/100/81 (BST 540)` | Intimidate (Uy Hiếp) | **Waterfall (Vượt Thác)** [Water • Vật Lý • Pow 80 • Acc 100% • PP 15]<br>**Earthquake (Động Đất)** [Ground • Vật Lý • Pow 100 • Acc 100% • PP 10]<br>**Dragon Dance (Vũ Điệu Long Thần)** [Dragon • Trạng Thái • Pow — • Acc ∞ • PP 20]<br>**Ice Beam (Tia Băng Giá)** [Ice • Đặc Biệt • Pow 90 • Acc 100% • PP 10] | Yếu ×4.0: Electric (Điện) ; Yếu ×2.0: Rock (Đá) ; Miễn nhiễm ×0.0: Ground (Đất)<br>*Chiến thuật:* Yếu ×4.0 Electric; cẩn thận Earthquake phản kích Electric chạm đất. |
| **Charizard** (`#006`)<br>_Chủ lực Vô Địch (Hoặc Blastoise / Venusaur Lv.63)_ | 63 | Fire (Lửa) / Flying (Bay) | `78/84/78/109/85/100 (BST 534)` | Blaze (Rực Cháy)<br>*Cầm:* Sitrus Berry | **Fire Blast (Đại Tự Hỏa)** [Fire • Đặc Biệt • Pow 110 • Acc 85% • PP 5]<br>**Air Slash (Trảm Không Khí)** [Flying • Đặc Biệt • Pow 75 • Acc 95% • PP 15]<br>**Dragon Pulse (Sóng Rồng)** [Dragon • Đặc Biệt • Pow 85 • Acc 100% • PP 10]<br>**Solar Beam (Tia Mặt Trời)** [Grass • Đặc Biệt • Pow 120 • Acc 100% • PP 10] | Yếu ×4.0: Rock (Đá) ; Yếu ×2.0: Water (Nước), Electric (Điện) ; Miễn nhiễm ×0.0: Ground (Đất)<br>*Chiến thuật:* Fire/Flying yếu ×4.0 trước Rock (Stone Edge, Rock Slide)! |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `20.000` | Pokédollar: `50.000 ₽`
  - Danh hiệu Độc Quyền: **Nhà Vô Địch Kanto (Kanto Champion)** + **Kanto Champion Ribbon** cho cả 6 Pokémon tham chiến
  - Mở khóa hệ thống: **Expansion Pokédex (181 loài)**, **Nghi lễ nhận `Mega Ring / Key Stone` (Đài Tưởng niệm Đá Cổ — Giáo sư Oak & Mr. Fuji)**, **Quần Đảo Sevii (`MQ-25`)**, **Battle Tower Co-op (`WE-12`)**, **Tri-Pass Vé Tàu Sevii**
  - Sách Truyền Chiêu: **Sách Truyền Chiêu (Move Tutor Scroll): Hyper Beam (Tia Hủy Diệt)** (Normal (Thường) • Đặc Biệt • Pow 150 • Acc 90% • PP 5) *(và mở khóa Sư phụ Cape Brink Two Island dạy **Sách Truyền Chiêu (Move Tutor Scroll): Frenzy Plant (Địa Thảo Hủy Diệt)** (Grass (Cỏ) • Đặc Biệt • Pow 150 • Acc 90% • PP 5), **Sách Truyền Chiêu (Move Tutor Scroll): Blast Burn (Bộc Phá Hỏa Ngục)** (Fire (Lửa) • Đặc Biệt • Pow 150 • Acc 90% • PP 5), **Sách Truyền Chiêu (Move Tutor Scroll): Hydro Cannon (Đại Pháo Thủy Thần)** (Water (Nước) • Đặc Biệt • Pow 150 • Acc 90% • PP 5))*
  - Trang phục Hệ & Bộ Đặc Biệt Hall of Fame (Tier II chuẩn `03` Mục 4.1 & 4.1B): **Áo Khoác Vải Bố Kanto (`Kanto Canvas Jacket` — Slot `BODY`)** + `2× Lõi Nguyên Tố Thường` nâng cấp **Bộ Lữ Khách Nguyên Bản (*Wanderer's Classic Attire* — Normal)** + Bộ Ngoại hình Ảo hóa Đặc Biệt #1: **Trang Phục Huyền Thoại Red / Leaf (*Hall of Fame Classic Outfit* — Transmog 0% PvP/GvG)** & *Vương Miện Vô Địch Indigo*

### Chương 10 — Hậu Truyện: Quần Đảo Sevii (7 Đảo), Hang Cerulean Mewtwo & Đảo Xa Mew

#### `MQ-25` — Lời Mời Của Bill & Hòn Đảo Núi Lửa One Island
- **Chương**: Chương 10 — Hậu Truyện: Quần Đảo Sevii (7 Đảo), Hang Cerulean Mewtwo & Đảo Xa Mew | **Cấp độ khuyến nghị**: `Lv. 60–64` | **Chế độ**: `Open World + Party Co-op (1–4 người)`
- **Địa điểm**: Cinnabar Harbor / Vermilion Harbor → One Island → Kindle Road → Suối Nước Nóng Ember Spa → Mt. Ember
- **Điều kiện mở khóa**: Hoàn thành `MQ-24` (Có Expansion Pokédex & Tri-Pass)
- **NPC giao nhiệm vụ**: Kỹ Sư Bill (Cảng Vermilion hoặc Phòng Lab Cinnabar) | **NPC trả nhiệm vụ**: Kỹ Sư Celio (Trung Tâm Mạng PC One Island)
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1: Đáp lời mời của Bill lên tàu cao tốc Seagallop vượt biển sang **One Island**, ra mắt Kỹ Sư Celio đang vận hành Cỗ Máy Kết Nối Mạng Đa Vùng (Network Machine).
  - Bước 2: Celio nhờ bạn tìm 2 viên đá quý năng lượng **Ruby** và **Sapphire** để hoàn thiện liên kết giao dịch và lai tạo đa vùng (mở khóa toàn bộ 21 Tiến hóa Liên Thế Hệ và Sàn GTS).
  - Bước 3: Bơi dọc Kindle Road bằng **`BFS-05 Surf`**, thư giãn hồi phục miễn phí tại Suối Nước Nóng Ember Spa (nhận **Nâng Cấp Tier 2 cho `BFS-03 Rock Smash`** giúp đập đá magma & tăng tỷ lệ rơi Hóa thạch/Đá Tiến Hóa!) và leo lên sườn **Núi Lửa Mt. Ember**.
  - Bước 4: Tại chân núi bên phải, nghe lỏm 2 tên tàn dư Team Rocket (nhóm nổi loạn không chấp nhận lệnh giải tán của Giovanni) tiết lộ mật mã nhà kho và đánh bại chúng để mở cửa hang Ruby.
  - Bước 5: Vượt hầm dung nham Mt. Ember bằng **`BFS-06 Strength`** và **`BFS-03 Rock Smash`**, đánh bại Alpha **Magmortar** bảo vệ bệ đá để đoạt **Viên Đá Ruby**, mang về lắp vào Cỗ Máy cho Celio (mở rộng Vé **Rainbow Pass** đi đủ 7 đảo!).
- **Trận đánh / Thử thách then chốt — Trận Tranh Đoạt Đá Ruby vs Tàn Dư Rocket & Alpha Magmortar**:
  Đội tàn dư Rocket sử dụng Pokémon tiến hóa Liên Thế Hệ kết hợp Alpha Magmortar sống sâu trong lòng núi lửa (SpA 125!).

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Crobat** (`#169`)<br>_Rocket Tàn Dư #1 (SPE 130)_ | 61 | Poison (Độc) / Flying (Bay) | `85/90/80/70/80/130 (BST 535)` | Infiltrator (Thâm Nhập) [Ẩn] | **Air Slash (Trảm Không Khí)** [Flying • Đặc Biệt • Pow 75 • Acc 95% • PP 15]<br>**Cross Poison (Chém Chữ Thập Độc)** [Poison • Vật Lý • Pow 70 • Acc 100% • PP 20]<br>**U Turn (Quay Đầu Đổi Người)** [Bug • Vật Lý • Pow 70 • Acc 100% • PP 20]<br>**Confuse Ray (Tia Mê Hoặc)** [Ghost • Trạng Thái • Pow — • Acc 100% • PP 10] | Yếu ×2.0: Electric (Điện), Ice (Băng), Psychic (Tâm Linh), Rock (Đá) ; Miễn nhiễm ×0.0: Ground (Đất)<br>*Chiến thuật:* Infiltrator xuyên qua Reflect/Light Screen/Substitute; yếu ×2.0 Electric, Ice, Psychic, Rock. |
| **Weezing** (`#110`)<br>_Rocket Tàn Dư #2_ | 61 | Poison (Độc) | `65/90/120/85/70/60 (BST 490)` | Levitate (Lơ Lửng) | **Sludge Bomb (Bom Bùn Độc)** [Poison • Đặc Biệt • Pow 90 • Acc 100% • PP 10]<br>**Flamethrower (Phun Lửa)** [Fire • Đặc Biệt • Pow 90 • Acc 100% • PP 15]<br>**Toxic (Kịch Độc)** [Poison • Trạng Thái • Pow — • Acc 90% • PP 10]<br>**Will O Wisp (Lửa Ma Trơi)** [Fire • Trạng Thái • Pow — • Acc 85% • PP 15] | Yếu ×2.0: Ground (Đất), Psychic (Tâm Linh)<br>*Chiến thuật:* Đánh bằng Special Psychic (×2.0). |
| **Magmortar** (`#467`)<br>_Alpha Bảo Hộ Ruby (BST 540)_ | 64 | Fire (Lửa) | `75/95/67/125/95/83 (BST 540)` | Flame Body (Cơ Thể Lửa)<br>*Cầm:* Charcoal | **Flamethrower (Phun Lửa)** [Fire • Đặc Biệt • Pow 90 • Acc 100% • PP 15]<br>**Thunderbolt (Mười Vạn Vôn)** [Electric • Đặc Biệt • Pow 90 • Acc 100% • PP 15]<br>**Focus Blast (Khí Công Pháo)** [Fighting • Đặc Biệt • Pow 120 • Acc 70% • PP 5]<br>**Lava Plume (Cột Dung Nham)** [Fire • Đặc Biệt • Pow 80 • Acc 100% • PP 15] | Yếu ×2.0: Water (Nước), Ground (Đất), Rock (Đá)<br>*Chiến thuật:* Thunderbolt phản công hệ Water! Dùng Ground (Earthquake/Earth Power ×2.0) để triệt tiêu nhanh gọn. |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `13.000` | Pokédollar: `25.000 ₽`
  - Vật phẩm Cốt truyện: **Rainbow Pass (Vé Phà Đủ 7 Đảo Sevii)** + **Nâng cấp Tier 2 Mastery cho `BFS-03 Rock Smash`**
  - TM (Bản thưởng từ danh mục Khu Trò Chơi Celadon): `TM25` **Energy Ball (Cầu Năng Lượng)** (Grass (Cỏ) • Đặc Biệt • Pow 90 • Acc 100% • PP 10)
  - Vật phẩm: `5× Ultra Ball`, `2× Fire Stone`, `1× Charcoal`
  - Nguyên liệu Trang phục Hệ (Tier II chuẩn `03`): `10× Mảnh Tinh Thể Lửa` + `1× Lõi Nguyên Tố Lửa` (nâng cấp **Bộ Tiên Phong Dung Nham — Pyroclast Vanguard Suit**)

#### `MQ-26` — Cuộc Giải Cứu Lostelle Tại Berry Forest
- **Chương**: Chương 10 — Hậu Truyện: Quần Đảo Sevii (7 Đảo), Hang Cerulean Mewtwo & Đảo Xa Mew | **Cấp độ khuyến nghị**: `Lv. 30 (Canon) / Lv. 62–65 (MMO Post-game Scaling)` | **Chế độ**: `Open World + Solo Phased (Rừng Quả Mọng)`
- **Địa điểm**: Two Island (Game Corner) → Three Island → Bond Bridge → Berry Forest
- **Điều kiện mở khóa**: Hoàn thành `MQ-25` (Hoặc mở sớm nhánh cốt truyện Đảo 1–3 sau Gym 7 theo `01`!)
- **NPC giao nhiệm vụ**: Ông Bố của Lostelle (Two Island Game Corner) | **NPC trả nhiệm vụ**: Ông Bố của Lostelle (Two Island) → Bill (One Island)
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1: Di chuyển bằng phà sang **Two Island** (đừng quên ghé **Cape Brink** phía Bắc đảo học 3 chiêu tối thượng Starter `Frenzy Plant`, `Blast Burn`, `Hydro Cannon`), gặp người cha đang hoảng loạn tìm con gái nhỏ Lostelle mất tích sau khi sang Three Island hái quả mọng; nhận **Thiên Thạch (Meteorite)** làm tín vật.
  - Bước 2: Sang **Three Island**, giải tán nhóm Biker Kanto đang quấy phá thị trấn bằng chuỗi 3 trận đấu đường phố nhanh.
  - Bước 3: Băng qua cây cầu thơ mộng **Bond Bridge**, vượt vùng nước nông và rừng cây bằng `BFS-01 Cut` và `BFS-05 Surf` để tiến sâu vào **Berry Forest** (khu rừng giàu quả Berry quý & Đá Rêu tiến hóa `Leafeon`).
  - Bước 4: Tìm thấy bé Lostelle đang bị dồn vào góc rừng bởi một con **Hypno** bị rối loạn sóng tâm linh (**Lv.30 chuẩn Canon `01` Mục 10.1A** — người chơi đã qua Hall of Fame có thể bật tùy chọn **Thử Thách Alpha Scaling Lv.65** nhận gấp đôi nguyên liệu!); hạ gục hoặc bắt giữ Hypno để giải cứu cô bé.
  - Bước 5: Đưa Lostelle trở về Two Island đoàn tụ cùng cha; nhận **Moon Stone** quý hiếm và **Hoàn thiện Thiết bị `BFS-08 Dive & Whirlpool`** (mở khóa kỹ năng phá xoáy nước `Whirlpool` kết hợp lặn sâu `Dive`) phục vụ thám hiểm Rãnh Biển Sevii (`SQ-24`, `SQ-28`)!
- **Trận đánh / Thử thách then chốt — Trận Chiến Rừng Quả Mọng vs Thủ Lĩnh Biker & Hypno Berry Forest (Lv.30 Canon / Lv.65 Scaling)**:
  Chuỗi 2 pha: giải tán băng Biker Three Island rồi trấn áp **Hypno Lv.30 (Chuẩn Canon `01` Mục 10.1A)** để giải cứu Lostelle *(khi kích hoạt Chế độ Thử Thách MMO Post-game, Hypno tăng cấp Scaling lên Lv.65 bổ sung `Psychic` & `Nasty Plot`)*.

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Muk** (`#089`)<br>_Thủ Lĩnh Biker Three Island (Post-game)_ | 55 | Poison (Độc) | `105/105/75/65/100/50 (BST 500)` | Poison Touch (Chạm Độc) [Ẩn] | **Gunk Shot (Bắn Rác Độc)** [Poison • Vật Lý • Pow 120 • Acc 80% • PP 5]<br>**Knock Off (Đánh Rơi Vật Phẩm)** [Dark • Vật Lý • Pow 65 • Acc 100% • PP 20]<br>**Shadow Sneak (Bóng Đêm Đánh Lén)** [Ghost • Vật Lý • Pow 40 • Acc 100% • PP 30]<br>**Acid Armor (Giáp Axit)** [Poison • Trạng Thái • Pow — • Acc ∞ • PP 20] | Yếu ×2.0: Ground (Đất), Psychic (Tâm Linh)<br>*Chiến thuật:* Poison Touch có 30% gây Độc khi chạm; khắc bằng Ground/Psychic (×2.0). |
| **Weezing** (`#110`)<br>_Thủ Lĩnh Biker Three Island_ | 56 | Poison (Độc) | `65/90/120/85/70/60 (BST 490)` | Neutralizing Gas (Khí Vô Hiệu Hóa) | **Sludge Bomb (Bom Bùn Độc)** [Poison • Đặc Biệt • Pow 90 • Acc 100% • PP 10]<br>**Fire Blast (Đại Tự Hỏa)** [Fire • Đặc Biệt • Pow 110 • Acc 85% • PP 5]<br>**Clear Smog (Khói Tẩy Trạng Thái)** [Poison • Đặc Biệt • Pow 50 • Acc ∞ • PP 15]<br>**Destiny Bond (Liên Kết Định Mệnh)** [Ghost • Trạng Thái • Pow — • Acc ∞ • PP 5] | Yếu ×2.0: Ground (Đất), Psychic (Tâm Linh)<br>*Chiến thuật:* Hạ nhanh trước khi kịp tung Destiny Bond. |
| **Hypno** (`#097`)<br>_Boss Berry Forest (Lv.30 Canon 01 • Tùy chọn Alpha Scale Lv.65)_ | 30 | Psychic (Tâm Linh) | `85/73/70/73/115/67 (BST 483)` | Insomnia (Mất Ngủ) | **Hypnosis (Thôi Miên)** [Psychic • Trạng Thái • Pow — • Acc 60% • PP 20]<br>**Headbutt (Húc Đầu)** [Normal • Vật Lý • Pow 70 • Acc 100% • PP 15]<br>**Confusion (Sóng Hỗn Loạn)** [Psychic • Đặc Biệt • Pow 50 • Acc 100% • PP 25]<br>**Poison Gas (Khí Độc Lan Tỏa)** [Poison • Trạng Thái • Pow — • Acc 90% • PP 40] | Yếu ×2.0: Bug (Côn Trùng), Ghost (Ma), Dark (Bóng Tối)<br>*Chiến thuật:* Insomnia miễn nhiễm Ngủ; SpD 115 khá dày nhưng DEF chỉ 70 — tấn công bằng đòn Physical hệ Dark/Bug/Ghost (Crunch, X-Scissor, Shadow Claw). |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `13.500` | Pokédollar: `26.000 ₽`
  - Kỹ năng Địa hình (Hoàn thiện trọn vẹn khớp `01` Mục 1.5 & `07` Phần 3): Mở khóa **Trọn Bộ `BFS-08 Dive & Whirlpool`** (`Dive` [Water • Vật Lý • Pow 80 • Acc 100% • PP 10] + `Whirlpool` [Water • Đặc Biệt • Pow 35 • Acc 85% • PP 15]) dùng tại Tanoby Trench (`SQ-24`) & Đền Thờ Aura (`SQ-28`)
  - Sách Truyền Chiêu: **Sách Truyền Chiêu (Move Tutor Scroll): Expanding Force (Siêu Lực Bành Trướng)** (Psychic (Tâm Linh) • Đặc Biệt • Pow 80 • Acc 100% • PP 10) *(Lưu ý: `TM57 Trick Room` mở khóa tại Battle Tower `WE-12` khi đạt chuỗi 20 trận thắng Đấu Đôi khớp `07`!)*
  - Vật phẩm: `1× Moon Stone`, `10× Lum Berry`, `1× Soothe Bell (Chuông Tăng Thân Mật ×1.5)`
  - Nguyên liệu Trang phục Hệ (Tier II chuẩn `03`): `10× Mảnh Tinh Thể Tiên & Cỏ` + `1× Lõi Nguyên Tố` (nâng cấp **Bộ Nguyệt Hoa Yêu Tinh — Moonblossom Enchanter Attire** & **Bộ Hiền Giả Rừng Xanh — Verdant Botanist Vestments**)

#### `MQ-27` — Tái Hợp Lorelei & Hang Băng Icefall Cave
- **Chương**: Chương 10 — Hậu Truyện: Quần Đảo Sevii (7 Đảo), Hang Cerulean Mewtwo & Đảo Xa Mew | **Cấp độ khuyến nghị**: `Lv. 62–66` | **Chế độ**: `Party Co-op (1–4 người + Đồng hành NPC Lorelei)`
- **Địa điểm**: Four Island → Icefall Cave (1F, B1F, Thác Nước Ngầm)
- **Điều kiện mở khóa**: Hoàn thành `MQ-26`
- **NPC giao nhiệm vụ**: Thiên Vương Lorelei (Quê nhà Four Island) | **NPC trả nhiệm vụ**: Thiên Vương Lorelei (Icefall Cave / Four Island)
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1: Lên phà tới **Four Island** (quê hương Thiên Vương Lorelei và là nơi đặt Trang Trại Lai Tạo Đảo Bốn cho `SQ-17`); gặp Rival Blue đang điều tra tàn dư Rocket rồi vào thăm nhà Lorelei.
  - Bước 2: Bước vào **Hang Băng Icefall Cave** (có Đá Băng tiến hóa `Glaceon`), trượt qua các sàn băng nứt 2 lần rơi để nhận **Mô-đun Nâng Cấp Tier 2 cho `BFS-07 Waterfall`** (tăng tốc leo thác & mở lối thác ẩn — đồng thời mở cơ bản `BFS-07 Waterfall` nếu chưa làm nhánh Route 22–23!).
  - Bước 3: Dùng **`BFS-07 Waterfall`** leo ngược thác nước ngầm lên tầng sâu của Hang Băng, phát hiện toán săn trộm của tàn dư Team Rocket do **Chỉ Huy Tiền Phương Proton** và **Bậc Thầy Cải Trang Petrel** điều phối đang bắt trộm Pokémon Hệ Băng hoang dã.
  - Bước 4: Tham gia **Trận Đấu Đôi (Multi-Battle Co-op)** sát cánh cùng **Thiên Vương Lorelei** (điều khiển **Lapras** Lv.66) đánh tan đội săn trộm của Proton & Petrel *(lưu ý: Phó Thủ Lĩnh Archer chỉ xuất hiện ở trận quyết chiến cuối tại Rocket Warehouse Five Island `MQ-28` khớp 100% `01`!)*. 
  - Bước 5: Ép toán Rocket khai ra địa điểm căn cứ bí mật cuối cùng là **Rocket Warehouse trên Five Island** và đoạt **Mật Khẩu #1** mở cửa nhà kho.
- **Trận đánh / Thử thách then chốt — Trận Hợp Lực Cùng Lorelei vs Toán Săn Trộm Rocket (Chỉ Huy Proton & Petrel)**:
  Trận đánh đôi chiến thuật giữa lòng Hang Băng: đồng minh Lorelei hỗ trợ đóng băng và che chắn bằng Lapras, trong khi Proton & Petrel tung đội hình tiến hóa độc khí và bẫy nổ.

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Crobat** (`#169`)<br>_Chỉ Huy Proton #1 (SPE 130)_ | 62 | Poison (Độc) / Flying (Bay) | `85/90/80/70/80/130 (BST 535)` | Infiltrator (Thâm Nhập) [Ẩn] | **Brave Bird (Thần Điểu Xung Kích)** [Flying • Vật Lý • Pow 120 • Acc 100% • PP 15]<br>**Cross Poison (Chém Chữ Thập Độc)** [Poison • Vật Lý • Pow 70 • Acc 100% • PP 20]<br>**Tailwind (Thuận Gió Tăng Tốc)** [Flying • Trạng Thái • Pow — • Acc ∞ • PP 15]<br>**U Turn (Quay Đầu Đổi Người)** [Bug • Vật Lý • Pow 70 • Acc 100% • PP 20] | Yếu ×2.0: Electric (Điện), Ice (Băng), Psychic (Tâm Linh), Rock (Đá) ; Miễn nhiễm ×0.0: Ground (Đất)<br>*Chiến thuật:* Khắc bằng Electric, Ice, Rock, Psychic (×2.0). |
| **Weezing** (`#110`)<br>_Bậc Thầy Cải Trang Petrel #1_ | 62 | Poison (Độc) | `65/90/120/85/70/60 (BST 490)` | Levitate (Lơ Lửng) | **Sludge Bomb (Bom Bùn Độc)** [Poison • Đặc Biệt • Pow 90 • Acc 100% • PP 10]<br>**Flamethrower (Phun Lửa)** [Fire • Đặc Biệt • Pow 90 • Acc 100% • PP 15]<br>**Toxic (Kịch Độc)** [Poison • Trạng Thái • Pow — • Acc 90% • PP 10]<br>**Explosion (Đại Nổ)** [Normal • Vật Lý • Pow 250 • Acc 100% • PP 5] | Yếu ×2.0: Ground (Đất), Psychic (Tâm Linh)<br>*Chiến thuật:* Cẩn thận Explosion (Pow 250 Normal); đánh Special Psychic (×2.0) dứt điểm trước. |
| **Electrode** (`#101`)<br>_Bẫy Điện của Petrel #2 (SPE 150!)_ | 63 | Electric (Điện) | `60/50/70/80/80/150 (BST 490)` | Aftermath (Hậu Quả Nổ) [Ẩn]<br>*Cầm:* Sitrus Berry | **Discharge (Phóng Điện Lan)** [Electric • Đặc Biệt • Pow 80 • Acc 100% • PP 15]<br>**Explosion (Đại Nổ)** [Normal • Vật Lý • Pow 250 • Acc 100% • PP 5]<br>**Foul Play (Chơi Xấu Phản Lực)** [Dark • Vật Lý • Pow 95 • Acc 100% • PP 15]<br>**Light Screen (Màn Chắn Ánh Sáng)** [Psychic • Trạng Thái • Pow — • Acc ∞ • PP 30] | Yếu ×2.0: Ground (Đất)<br>*Chiến thuật:* Cẩn thận Aftermath và Explosion; đòn Ground (Earthquake ×2.0) hạ gọn trong 1 lượt. |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `14.500` | Pokédollar: `28.000 ₽`
  - Nâng cấp Địa hình: **Tier 2 Mastery cho `BFS-07 Waterfall (Vượt Thác)`** + **Mật Khẩu #1 Rocket Warehouse**
  - TM (Bản thưởng từ danh mục Bách hóa Celadon) & Sách Truyền Chiêu: `TM16` **Snowscape (Cảnh Tuyết Rơi)** (Ice (Băng) • Trạng Thái • Pow — • Acc ∞ • PP 10) và **Sách Truyền Chiêu (Move Tutor Scroll): Blizzard (Bão Tuyết)** (Ice (Băng) • Đặc Biệt • Pow 110 • Acc 70% • PP 5)
  - Vật phẩm: `1× Never-Melt Ice`, `5× Dive Ball`, `2× Rare Candy`
  - Trang phục Hệ (Slot `Phụ kiện/Áo choàng` — Tier II chuẩn `03`): **Khăn Choàng Tuyết Kết Tinh (`Crystalline Blizzard Mantle`)** + `8× Mảnh Tinh Thể Băng` thuộc **Bộ Hộ Vệ Băng Hà (*Glacier Warden Parka* — Hệ Ice)** *(Set 2 món: `+18%` bắt Ice, chống trượt 100% sàn băng, `+20%` tầm nhìn Bão Tuyết)*

#### `MQ-28` — Nhà Kho Đội Hỏa Tiễn & Viên Đá Sapphire
- **Chương**: Chương 10 — Hậu Truyện: Quần Đảo Sevii (7 Đảo), Hang Cerulean Mewtwo & Đảo Xa Mew | **Cấp độ khuyến nghị**: `Lv. 56–65` | **Chế độ**: `Solo Phased hoặc Party Co-op (1–4 người)`
- **Địa điểm**: Six Island → Ruin Valley → Dotted Hole → Five Island → Rocket Warehouse → One Island
- **Điều kiện mở khóa**: Hoàn thành `MQ-27` (Đã có Mật Khẩu #1)
- **NPC giao nhiệm vụ**: Kỹ Sư Celio (Liên lạc qua Máy Bộ Đàm PokéNav) | **NPC trả nhiệm vụ**: Kỹ Sư Celio (One Island PC Network Center)
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1: Sang **Six Island**, vượt qua Thung Lũng Phế Tích (Ruin Valley) đến cửa thép cổ **Dotted Hole** khắc chữ nổi Braille (*'CUT'*); dùng **`BFS-01 Cut`** lên chính cánh cửa thép để kích hoạt cơ quan mở hầm.
  - Bước 2: Giải câu đố 4 hố nhảy chữ nổi theo thứ tự chuẩn (`Bắc → Tây → Đông → Nam`) xuống hầm báu vật tìm **Viên Đá Sapphire**; bất ngờ Nhà Khoa Học phản diện **Gideon** xuất hiện cướp lấy viên đá nhưng vô tình làm lộ **Mật Khẩu #2** của Nhà Kho Five Island.
  - Bước 3: Phóng phà về **Five Island**, nhập đủ 2 mật mã mở cửa **Rocket Warehouse** — tổng kho cuối cùng của tàn dư Đội Hỏa Tiễn.
  - Bước 4: Vượt mê cung sàn băng chuyền điện từ trong nhà kho, đánh bại liên hoàn **Proton**, **Petrel**, **Ariana**, **Nhà Khoa Học Gideon** (thu hồi `Sapphire` & `Up-Grade`) và bước vào **Trận Quyết Chiến Cuối Cùng với Phó Thủ Lĩnh Tối Cao Archer** (đội hình 5 Pokémon chuẩn Canon `01` Mục 10.1 gồm `Weezing`, `Scizor`, `Magmar`, `Crobat` và `Tyranitar` BST 600!).
  - Bước 5: Sau đại thắng (đẩy lùi toàn bộ Tứ Trụ rút sang Johto mở màn Season 2!), giao **Sapphire** cho Celio tại One Island; kích hoạt **Mạng Kết Nối Toàn Cầu (Global Network Link / GTS)**, mở khóa trọn vẹn **21 Tiến hóa Liên Thế Hệ** và tái đấu Liên minh Rematch!
- **Trận đánh / Thử thách then chốt — Trận Quyết Chiến Tàn Dư Team Rocket — Phó Thủ Lĩnh Archer Tại Rocket Warehouse (Five Island)**:
  Trận chiến đỉnh cao khép lại hoàn toàn tuyến truyện Team Rocket tại Kanto–Sevii, khớp 100% đội hình 5 Pokémon trong `01_storyline_canon.md` Mục 10.1 (sau khi đã đánh bại Proton, Petrel, Ariana và Gideon bên ngoài kho):

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Weezing** (`#110`)<br>_Phó Thủ Lĩnh Archer #1_ | 55 | Poison (Độc) | `65/90/120/85/70/60 (BST 490)` | Levitate (Lơ Lửng)<br>*Cầm:* Black Sludge | **Sludge Bomb (Bom Bùn Độc)** [Poison • Đặc Biệt • Pow 90 • Acc 100% • PP 10]<br>**Flamethrower (Phun Lửa)** [Fire • Đặc Biệt • Pow 90 • Acc 100% • PP 15]<br>**Toxic (Kịch Độc)** [Poison • Trạng Thái • Pow — • Acc 90% • PP 10]<br>**Explosion (Đại Nổ)** [Normal • Vật Lý • Pow 250 • Acc 100% • PP 5] | Yếu ×2.0: Ground (Đất), Psychic (Tâm Linh)<br>*Chiến thuật:* Bức tường mở màn miễn nhiễm Ground nhờ Levitate; sẵn sàng Explosion (Pow 250) khi thấp máu. |
| **Scizor** (`#212`)<br>_Phó Thủ Lĩnh Archer #2 (Yếu ×4.0 Fire)_ | 56 | Bug (Côn Trùng) / Steel (Thép) | `70/130/100/55/80/65 (BST 500)` | Technician (Kỹ Thuật Viên)<br>*Cầm:* Metal Coat | **Bullet Punch (Đấm Viên Đạn)** [Steel • Vật Lý • Pow 40 • Acc 100% • PP 30]<br>**X Scissor (Kéo Chữ Thập)** [Bug • Vật Lý • Pow 80 • Acc 100% • PP 15]<br>**Swords Dance (Kiếm Vũ)** [Normal • Trạng Thái • Pow — • Acc ∞ • PP 20]<br>**Iron Head (Thiết Đầu Công)** [Steel • Vật Lý • Pow 80 • Acc 100% • PP 15] | Yếu ×4.0: Fire (Lửa) ; Miễn nhiễm ×0.0: Poison (Độc)<br>*Chiến thuật:* Tiến hóa Liên Thế Hệ cực nguy hiểm! Bullet Punch ưu tiên hưởng Technician ×1.5; hạ ngay bằng đòn Fire ×4.0. |
| **Magmar** (`#126`)<br>_Phó Thủ Lĩnh Archer #3_ | 56 | Fire (Lửa) | `65/95/57/100/85/93 (BST 495)` | Flame Body (Cơ Thể Lửa)<br>*Cầm:* Charcoal | **Flamethrower (Phun Lửa)** [Fire • Đặc Biệt • Pow 90 • Acc 100% • PP 15]<br>**Thunder Punch (Đấm Sấm Sét)** [Electric • Vật Lý • Pow 75 • Acc 100% • PP 15]<br>**Psychic (Niệm Lực)** [Psychic • Đặc Biệt • Pow 90 • Acc 100% • PP 10]<br>**Confuse Ray (Tia Mê Hoặc)** [Ghost • Trạng Thái • Pow — • Acc 100% • PP 10] | Yếu ×2.0: Water (Nước), Ground (Đất), Rock (Đá)<br>*Chiến thuật:* Phủ hệ đa dạng bằng Thunder Punch (khắc Water) và Psychic; dùng Ground (Earthquake ×2.0) an toàn nhất. |
| **Crobat** (`#169`)<br>_Phó Thủ Lĩnh Archer #4 (SPE 130)_ | 58 | Poison (Độc) / Flying (Bay) | `85/90/80/70/80/130 (BST 535)` | Inner Focus (Tập Trung Nội Tâm)<br>*Cầm:* Sitrus Berry | **Air Slash (Trảm Không Khí)** [Flying • Đặc Biệt • Pow 75 • Acc 95% • PP 15]<br>**Sludge Bomb (Bom Bùn Độc)** [Poison • Đặc Biệt • Pow 90 • Acc 100% • PP 10]<br>**Confuse Ray (Tia Mê Hoặc)** [Ghost • Trạng Thái • Pow — • Acc 100% • PP 10]<br>**Roost (Đậu Nghỉ Hồi Máu)** [Flying • Trạng Thái • Pow — • Acc ∞ • PP 5] | Yếu ×2.0: Electric (Điện), Ice (Băng), Psychic (Tâm Linh), Rock (Đá) ; Miễn nhiễm ×0.0: Ground (Đất)<br>*Chiến thuật:* Át chủ bài tốc độ cao tiến hóa từ Golbat; yếu ×2.0 Electric, Ice, Psychic, Rock. |
| **Tyranitar** (`#248`)<br>_Chủ lực Archer #5 (BST 600 — Yếu ×4.0 Fighting!)_ | 60 | Rock (Đá) / Dark (Bóng Tối) | `100/134/110/95/100/61 (BST 600)` | Sand Stream (Triệu Hồi Bão Cát)<br>*Cầm:* Leftovers | **Crunch (Nghiến Răng)** [Dark • Vật Lý • Pow 80 • Acc 100% • PP 15]<br>**Stone Edge (Lưỡi Đá Sắc)** [Rock • Vật Lý • Pow 100 • Acc 80% • PP 5]<br>**Earthquake (Động Đất)** [Ground • Vật Lý • Pow 100 • Acc 100% • PP 10]<br>**Dragon Dance (Vũ Điệu Long Thần)** [Dragon • Trạng Thái • Pow — • Acc ∞ • PP 20] | Yếu ×4.0: Fighting (Giác Đấu) ; Yếu ×2.0: Water (Nước), Grass (Cỏ), Ground (Đất), Bug (Côn Trùng), Steel (Thép), Fairy (Tiên) ; Miễn nhiễm ×0.0: Psychic (Tâm Linh)<br>*Chiến thuật:* Bán Huyền Thoại nhập lậu từ Johto gọi Bão Cát (+50% SpD); hạ dứt điểm bằng đòn Physical Fighting ×4.0 (Close Combat, Brick Break, Drain Punch)! |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `16.000` | Pokédollar: `32.000 ₽` (+`8.400 ₽` từ Archer)
  - Mở khóa hệ thống: **Global PC Network (GTS) & Cross-Region Breeding + Trọn bộ 21 Tiến hóa Liên Thế Hệ (`SQ-18`)**
  - TM (Bản thưởng từ danh mục Khu Trò Chơi Celadon) & Sách Truyền Chiêu: `TM21` **Thunderbolt (Mười Vạn Vôn)** (Electric (Điện) • Đặc Biệt • Pow 90 • Acc 100% • PP 15) và **Sách Truyền Chiêu (Move Tutor Scroll): Tri Attack (Tam Hệ Quang Pháo)** (Normal (Thường) • Đặc Biệt • Pow 80 • Acc 100% • PP 10)
  - Vật phẩm: `1× Dubious Disc (Tiến hóa Porygon2 → Porygon-Z)`, `1× Up-Grade`, `1× Metal Coat`, `3× Max Revive`
  - Trang phục Hệ (Slot `Mũ/Đầu` — Tier II chuẩn `03`): **Mũ Giáp Thép Titan Kính Thẳng (`Titanium Forge Visor`)** + `10× Mảnh Tinh Thể Thép & Điện` thuộc **Bộ Thiết Giáp Đúc Lò (*Aegis Forgemaster Plate* — Hệ Steel)** & **Bộ Kỹ Sư Xung Điện (*Voltstrike Engineer Rig* — Hệ Electric)**

#### `MQ-29` — Di Tích Tanoby & Thử Thách Tháp Huấn Luyện Seven Island
- **Chương**: Chương 10 — Hậu Truyện: Quần Đảo Sevii (7 Đảo), Hang Cerulean Mewtwo & Đảo Xa Mew | **Cấp độ khuyến nghị**: `Lv. 68–72` | **Chế độ**: `Solo Phased + Party Co-op (1–4 người)`
- **Địa điểm**: Seven Island → Sevault Canyon → Tanoby Key → Tanoby Ruins → Trainer Tower
- **Điều kiện mở khóa**: Hoàn thành `MQ-28`
- **NPC giao nhiệm vụ**: Trưởng Lão Di Tích (Seven Island Harbor) | **NPC trả nhiệm vụ**: Đại Sư Bảo Hộ Hang Cerulean (Cổng Hang Cerulean City)
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1: Đáp phà tới hòn đảo cuối cùng **Seven Island**; đi xuống phía Nam qua Hẻm Núi Sevault Canyon đầy rẫy Ace Trainer cấp cao.
  - Bước 2: Tiến vào hang **Tanoby Key**, giải câu đố đẩy 7 tảng đá cổ vào 7 hốc ấn ký bằng **`BFS-06 Strength`** để đánh thức tiếng vang địa chất tại 7 Hầm Mộ Tanoby Ruins ngoài khơi.
  - Bước 3: Bơi qua vùng biển phía Nam bằng **`BFS-05 Surf`**, khảo sát ấn ký cổ đại ghi chép về sinh vật nhân tạo mang sức mạnh vượt giới hạn đang ẩn mình tại Bắc Cerulean.
  - Bước 4: Quay ngược lên phía Bắc Seven Island chinh phục thử thách **Tháp Huấn Luyện (Trainer Tower — Chế độ 4 tầng Tinh Anh)** để chứng minh năng lực kiểm soát Pokémon cấp 70+.
  - Bước 5: Đánh bại **Đại Sư Bảo Hộ Sevii** trên tầng thượng Tháp Huấn Luyện để nhận **Giấy Thông Hành Hang Cerulean (Cerulean Cave Permit)** — chính thức gỡ bỏ chốt chặn tại cửa Hang Cerulean!
- **Trận đánh / Thử thách then chốt — Trận Sát Hạch Tầng Thượng vs Đại Sư Bảo Hộ Sevii (Sevii Guardian)**:
  Bài kiểm tra tư cách cuối cùng trước khi đối diện Mewtwo: 4 Pokémon cực mạnh thuộc nhóm Bán Huyền Thoại / Tiến hóa Liên Thế Hệ (BST 535–600).

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Rhyperior** (`#464`)<br>_Solid Rock giảm 25% đòn khắc hệ!_ | 69 | Ground (Đất) / Rock (Đá) | `115/140/130/55/55/40 (BST 535)` | Solid Rock (Đá Nguyên Khối) | **Earthquake (Động Đất)** [Ground • Vật Lý • Pow 100 • Acc 100% • PP 10]<br>**Stone Edge (Lưỡi Đá Sắc)** [Rock • Vật Lý • Pow 100 • Acc 80% • PP 5]<br>**Megahorn (Đại Giác Xuyên Phá)** [Bug • Vật Lý • Pow 120 • Acc 85% • PP 10]<br>**Avalanche (Tuyết Lở Phản Đòn)** [Ice • Vật Lý • Pow 60 • Acc 100% • PP 10] | Yếu ×4.0: Water (Nước), Grass (Cỏ) ; Yếu ×2.0: Ice (Băng), Fighting (Giác Đấu), Ground (Đất), Steel (Thép) ; Miễn nhiễm ×0.0: Electric (Điện)<br>*Chiến thuật:* Ground/Rock vẫn chịu ×3.0 (thay vì ×4.0 do Solid Rock) từ Water/Grass; ưu tiên đánh vào SpD 55. |
| **Tangrowth** (`#465`) | 69 | Grass (Cỏ) | `100/100/125/110/50/50 (BST 535)` | Regenerator (Tái Sinh) [Ẩn] | **Power Whip (Roi Cỏ Hủy Diệt)** [Grass • Vật Lý • Pow 120 • Acc 85% • PP 10]<br>**Knock Off (Đánh Rơi Vật Phẩm)** [Dark • Vật Lý • Pow 65 • Acc 100% • PP 20]<br>**Earthquake (Động Đất)** [Ground • Vật Lý • Pow 100 • Acc 100% • PP 10]<br>**Sleep Powder (Phấn Gây Ngủ)** [Grass • Trạng Thái • Pow — • Acc 75% • PP 15] | Yếu ×2.0: Fire (Lửa), Ice (Băng), Poison (Độc), Flying (Bay), Bug (Côn Trùng)<br>*Chiến thuật:* DEF 125 rất trâu, SpD 50 cực mỏng; đánh bằng Special Fire/Ice/Flying/Poison (×2.0). |
| **Metagross** (`#376`)<br>_BST 600 — Clear Body miễn nhiễm giảm chỉ số_ | 71 | Steel (Thép) / Psychic (Tâm Linh) | `80/135/130/95/90/70 (BST 600)` | Clear Body (Cơ Thể Thuần Khiết) | **Meteor Mash (Quyền Thiên Thạch)** [Steel • Vật Lý • Pow 90 • Acc 90% • PP 10]<br>**Zen Headbutt (Thiết Đầu Công Tâm Linh)** [Psychic • Vật Lý • Pow 80 • Acc 90% • PP 15]<br>**Earthquake (Động Đất)** [Ground • Vật Lý • Pow 100 • Acc 100% • PP 10]<br>**Bullet Punch (Đấm Viên Đạn)** [Steel • Vật Lý • Pow 40 • Acc 100% • PP 30] | Yếu ×2.0: Fire (Lửa), Ground (Đất), Ghost (Ma), Dark (Bóng Tối) ; Miễn nhiễm ×0.0: Poison (Độc)<br>*Chiến thuật:* Steel/Psychic yếu ×2.0 trước Fire, Ground, Ghost, Dark. |
| **Garchomp** (`#445`)<br>_Chủ lực Sát Hạch (BST 600)_ | 72 | Dragon (Rồng) / Ground (Đất) | `108/130/95/80/85/102 (BST 600)` | Rough Skin (Da Nhám) [Ẩn]<br>*Cầm:* Sitrus Berry | **Earthquake (Động Đất)** [Ground • Vật Lý • Pow 100 • Acc 100% • PP 10]<br>**Dragon Claw (Vuốt Rồng)** [Dragon • Vật Lý • Pow 80 • Acc 100% • PP 15]<br>**Stone Edge (Lưỡi Đá Sắc)** [Rock • Vật Lý • Pow 100 • Acc 80% • PP 5]<br>**Swords Dance (Kiếm Vũ)** [Normal • Trạng Thái • Pow — • Acc ∞ • PP 20] | Yếu ×4.0: Ice (Băng) ; Yếu ×2.0: Dragon (Rồng), Fairy (Tiên) ; Miễn nhiễm ×0.0: Electric (Điện)<br>*Chiến thuật:* Dragon/Ground yếu ×4.0 trước Ice! Cẩn thận Rough Skin gây 1/8 HP khi đánh đòn tiếp xúc. |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `18.000` | Pokédollar: `38.000 ₽`
  - Vật phẩm Cốt truyện: **Giấy Thông Hành Hang Cerulean (Cerulean Cave Permit)**
  - TM & Sách Truyền Chiêu: `TM40` **Rock Slide (Lở Đá)** (Rock (Đá) • Vật Lý • Pow 75 • Acc 90% • PP 10) *(bản sao bảo hiểm nếu chưa mở tại Rock Tunnel)* và **Sách Truyền Chiêu (Move Tutor Scroll): Stone Edge (Lưỡi Đá Sắc)** (Rock (Đá) • Vật Lý • Pow 100 • Acc 80% • PP 5)
  - Vật phẩm: `1× Choice Scarf`, `1× Ability Capsule`, `5× Max Revive`
  - Trang phục Hệ Song Hệ (Slot `BODY` & Nguyên liệu `LEGS_BOOTS` — Tier II chuẩn `03` Mục 4.1): **Áo Giáp Phiến Đá Hoa Cương Siêu Bền (`Granite-Plate Delver Coat`)** thuộc **Bộ Thợ Mỏ Cự Thạch (*Monolith Excavator Suit* — Hệ Rock)** + `2× Lõi Nguyên Tố Đá/Rồng` (chế tạo **Quần Giáp Kỵ Sĩ & Ủng Vuốt Rồng** thuộc **Bộ Long Kỵ Hoàng Gia — *Draconic Sovereign Mantle* — Hệ Dragon**)

#### `MQ-30` — Xâm Nhập Hang Tối Cerulean
- **Chương**: Chương 10 — Hậu Truyện: Quần Đảo Sevii (7 Đảo), Hang Cerulean Mewtwo & Đảo Xa Mew | **Cấp độ khuyến nghị**: `Lv. 70–75` | **Chế độ**: `Party Co-op (1–4 người) hoặc Solo Endgame`
- **Địa điểm**: Cerulean City (Bắc) → Đường Sông Route 24 → Cerulean Cave (1F → 2F → B1F)
- **Điều kiện mở khóa**: Hoàn thành `MQ-29` (Sở hữu Giấy Thông Hành Hang Cerulean)
- **NPC giao nhiệm vụ**: Người Canh Cổng Hang Cerulean (Tây Bắc Cerulean City) | **NPC trả nhiệm vụ**: Tự động chuyển tiếp khi chạm Ấn Ký Tâm Linh tại Cerulean Cave B1F
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1: Dùng **`BFS-05 Surf`** bơi dọc dòng sông phía Tây Cầu Nugget (Route 24) xuống cửa hang bí ẩn phía Tây Bắc Cerulean City; trình **Cerulean Cave Permit** để Người Canh Cổng nhường đường.
  - Bước 2: Tiến vào tầng 1F đầy năng lượng tâm linh dày đặc; kích hoạt **`BFS-02 Flash`** để xua tan sương mù nhiễu loạn và sử dụng kết hợp **`BFS-05 Surf`** + **`BFS-03 Rock Smash`** vượt qua các dòng suối ngầm.
  - Bước 3: Chạm trán và vượt qua hệ sinh thái quái vật hoang dã cấp độ cao nhất Kanto (Lv.65–72): **Ditto** (nội tại ẩn `Imposter` biến hình tức thì thành Pokémon của bạn!), **Chansey** (cho lượng EXP cực lớn), **Alakazam**, **Magneton**, **Rhydon**.
  - Bước 4: Dùng **`BFS-06 Strength`** mở lối tầng 2F và **`BFS-07 Waterfall`** leo thác ngầm tầng B1F để mở Rương Bí mật Endgame chứa **`TM47 Leech Life`** (khớp 100% `07`!), `1× Max Elixir`, `10× Ultra Ball` và mở cổng Co-op Raid 5★ Hang Cerulean (`TM58 Knock Off`).
  - Bước 5: Đối đầu bộ đôi **Alpha Alakazam & Alpha Rhydon** bị ảnh hưởng bởi áp lực ngoại cảm cực mạnh của Mewtwo ngay trước cầu dẫn vào Tế Đàn B1F.
- **Trận đánh / Thử thách then chốt — Trận Vệ Binh Tầng Sâu B1F vs Alpha Alakazam & Alpha Rhydon**:
  Hai sinh vật bản địa mạnh nhất Hang Cerulean bị cộng hưởng năng lượng ngoại cảm; cần vượt qua để mở Trạm Hồi Sức Dã Chiến ngay trước cửa phòng Mewtwo.

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Alakazam** (`#065`)<br>_Alpha Tầng Sâu B1F_ | 71 | Psychic (Tâm Linh) | `55/50/45/135/95/120 (BST 500)` | Magic Guard (Hộ Vệ Ma Pháp) [Ẩn] | **Psyshock (Sốc Tâm Linh)** [Psychic • Đặc Biệt • Pow 80 • Acc 100% • PP 10]<br>**Focus Blast (Khí Công Pháo)** [Fighting • Đặc Biệt • Pow 120 • Acc 70% • PP 5]<br>**Shadow Ball (Cầu Bóng Ma)** [Ghost • Đặc Biệt • Pow 80 • Acc 100% • PP 15]<br>**Recover (Tự Phục Hồi)** [Normal • Trạng Thái • Pow — • Acc ∞ • PP 5] | Yếu ×2.0: Bug (Côn Trùng), Ghost (Ma), Dark (Bóng Tối)<br>*Chiến thuật:* Psyshock tính sát thương dựa trên DEF của mục tiêu thay vì SpD! Hạ nhanh bằng Dark/Bug/Ghost vật lý. |
| **Rhydon** (`#112`)<br>_Alpha Tầng Sâu B1F_ | 71 | Ground (Đất) / Rock (Đá) | `105/130/120/45/45/40 (BST 485)` | Rock Head (Đầu Đá) | **Earthquake (Động Đất)** [Ground • Vật Lý • Pow 100 • Acc 100% • PP 10]<br>**Stone Edge (Lưỡi Đá Sắc)** [Rock • Vật Lý • Pow 100 • Acc 80% • PP 5]<br>**Megahorn (Đại Giác Xuyên Phá)** [Bug • Vật Lý • Pow 120 • Acc 85% • PP 10]<br>**Drill Run (Mũi Khoan Xuyên Đất)** [Ground • Vật Lý • Pow 80 • Acc 95% • PP 10] | Yếu ×4.0: Water (Nước), Grass (Cỏ) ; Yếu ×2.0: Ice (Băng), Fighting (Giác Đấu), Ground (Đất), Steel (Thép) ; Miễn nhiễm ×0.0: Electric (Điện)<br>*Chiến thuật:* Yếu ×4.0 Water & Grass. |
| **Ditto** (`#132`)<br>_Biến dị Cerulean (Imposter!)_ | 70 | Normal (Thường) | `48/48/48/48/48/48 (BST 288)` | Imposter (Giả Mạo Tức Thì) [Ẩn] | **Transform (Biến Hình)** [Normal • Trạng Thái • Pow — • Acc ∞ • PP 10] | Yếu ×2.0: Fighting (Giác Đấu) ; Miễn nhiễm ×0.0: Ghost (Ma)<br>*Chiến thuật:* Imposter biến hình ngay khi ra sân thành Pokémon của bạn kèm mọi buff chỉ số (trừ HP gốc 48)! Đừng dùng Pokémon đang buff +6 ATK để mở đầu. |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `19.000` | Pokédollar: `40.000 ₽`
  - TM (Rương Bí mật Hang Cerulean B1F sau thác nước chuẩn 100% `07`): `TM47` **Leech Life (Hút Sinh Mệnh)** (Bug (Côn Trùng) • Vật Lý • Pow 80 • Acc 100% • PP 10) *(và mở quyền săn Co-op Raid 5★ Hang Cerulean nhận `TM58` **Knock Off (Đánh Rơi Vật Phẩm)** (Dark (Bóng Tối) • Vật Lý • Pow 65 • Acc 100% • PP 20))*
  - Vật phẩm: `10× Dusk Ball (×3.0 tỷ lệ bắt trong hang tối)`, `5× Timer Ball`, `3× Max Elixir`
  - Mở khóa: `Điểm dịch chuyển Trạm Hồi Sức Cerulean B1F` & trận chiến Huyền Thoại `MQ-31`
  - Nguyên liệu Trang phục Hệ (Tier III chuẩn `03`): `15× Mảnh Tinh Thể Tâm Linh` + `2× Lõi Nguyên Tố Tâm Linh` (nâng cấp **Bộ Tiên Tri Tinh Tú — Astral Seer Robes**)

#### `MQ-31` — Cuộc Đối Đầu Định Mệnh — Mewtwo
- **Chương**: Chương 10 — Hậu Truyện: Quần Đảo Sevii (7 Đảo), Hang Cerulean Mewtwo & Đảo Xa Mew | **Cấp độ khuyến nghị**: `Lv. 70–78` | **Chế độ**: `Solo Phased (Trận Thu Phục Huyền Thoại Cá Nhân — Tái sinh sau 24h nếu lỡ đánh gục)`
- **Địa điểm**: Cerulean Cave B1F — Tế Đàn Ngoại Cảm (Psychic Sanctum)
- **Điều kiện mở khóa**: Hoàn thành `MQ-30`
- **NPC giao nhiệm vụ**: Tự động kích hoạt khi tiếp cận Mewtwo tại Cerulean Cave B1F | **NPC trả nhiệm vụ**: Giáo Sư Oak (Phòng Lab Pallet Town — Báo cáo hoàn tất)
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1: Lưu vị trí tại Trạm Hồi Sức B1F, chuẩn bị đội hình khắc chế `Psychic` (ưu tiên hệ `Dark` miễn nhiễm `Psychic`/`Psystrike` như **Umbreon**, **Tyranitar**, **Greninja**, **Absol**, hoặc hệ `Bug`/`Ghost` dày máu) cùng nhiều **Dusk Ball** (`×3.0` trong hang tối), **Ultra Ball**, **Timer Ball**, hoặc **Master Ball**.
  - Bước 2: Bước lên hòn đảo đá trung tâm, đối mặt **Mewtwo (Lv.70)** trong hoạt cảnh ngoại cảm tái hiện ký ức phế tích Pokémon Mansion.
  - Bước 3: **Pha 1 — Phá Vỡ Giáp Tâm Linh (Boss Shield Phase)**: Mewtwo kích hoạt Lớp Chắn Ngoại Cảm (tương đương 200% HP bổ sung, miễn nhiễm bắt bóng trong Pha 1); người chơi cần dùng đòn khắc hệ (`Bug`, `Ghost`, `Dark` ×2.0) để phá giáp và làm lộ điểm yếu.
  - Bước 4: **Pha 2 — Thử Thách Thu Phục (Capture Phase)**: Khi Giáp Tâm Linh vỡ, Mewtwo trở về chỉ số chuẩn Lv.70 (tỷ lệ bắt gốc cực hiếm `Capture Rate: 3`); hạ máu xuống mức đỏ (dùng `TM27 False Swipe`), gây trạng thái Ngủ (`×2.5`) và thu phục Mewtwo! *(Nếu vô tình đánh gục, Mewtwo quay lại sau khi đánh lại Liên Minh hoặc sau 24 giờ).* 
  - Bước 5: Quay về Pallet Town báo cáo với Giáo Sư Oak về sự bình yên của Mewtwo; nhận Danh hiệu **Người Chế Ngự Huyền Thoại**, mở khóa **Co-op Raid 4P Mewtwo Awakened (`WE-01`)** và đủ 1 trong 3 điều kiện mở khóa **Đảo Xa (`MQ-32`)**.
- **Trận đánh / Thử thách then chốt — Trận Chiến Huyền Thoại — Mewtwo (#150, Lv.70, BST 680)**:
  Siêu Pokémon nhân tạo với SpA 154 và SPE 130 đỉnh cao Kanto. Chiêu độc quyền Psystrike (Pow 100 Special) lại tính sát thương theo DEF của mục tiêu! Aura Sphere (Fighting) đánh tan điểm yếu hệ Dark, nên người chơi phải kết hợp linh hoạt hệ Ghost/Psychic/Fairy hoặc gây Ngủ + giảm SpA.

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Mewtwo** (`#150`)<br>_Huyền Thoại Kanto (Capture Rate: 3 • BST 680)_ | 70 | Psychic (Tâm Linh) | `106/110/90/154/90/130 (BST 680)` | Pressure (Áp Lực) | **Psystrike (Tâm Linh Phá Kích)** [Psychic • Đặc Biệt • Pow 100 • Acc 100% • PP 10]<br>**Aura Sphere (Cầu Sóng Ba Động)** [Fighting • Đặc Biệt • Pow 80 • Acc ∞ • PP 20]<br>**Recover (Tự Phục Hồi)** [Normal • Trạng Thái • Pow — • Acc ∞ • PP 5]<br>**Calm Mind (Tĩnh Tâm)** [Psychic • Trạng Thái • Pow — • Acc ∞ • PP 20] | Yếu ×2.0: Bug (Côn Trùng), Ghost (Ma), Dark (Bóng Tối)<br>*Chiến thuật:* Pressure tiêu tốn 2 PP mỗi chiêu đánh vào Mewtwo! Psystrike gây sát thương theo DEF mục tiêu (nhưng Dark vẫn miễn nhiễm ×0.0!); cẩn thận Aura Sphere (Fighting, Acc ∞) khắc ngược hệ Dark và Recover hồi 50% HP. |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `30.000` | Pokédollar: `75.000 ₽`
  - Cơ hội Thu phục Độc Quyền: **Mewtwo (#150)** Lv.70 (Cam kết tối thiểu 3 chỉ số IV 31 hoàn hảo!)
  - Danh hiệu: **Người Chế Ngự Huyền Thoại (Psionic Sovereign)**
  - TM (Bản thưởng từ danh mục Khu Trò Chơi Celadon): `TM26` **Dazzling Gleam (Ánh Sáng Chói Lòa)** (Fairy (Tiên) • Đặc Biệt • Pow 80 • Acc 100% • PP 10)
  - Mở khóa: **Co-op Raid Mewtwo Awakened (`WE-01`)** & 1/3 Điều kiện cốt truyện cho `MQ-32`
  - Trang phục Hệ (Slot `Phụ kiện/Áo choàng` — Tier III chuẩn `03`): **Vòng Hào Quang Phù Chú Xoay Sau Lưng (`Floating Psychic Halo Mantle`)** + `2× Dấu Ấn Boss Raid 5★ Tâm Linh` thuộc **Bộ Tiên Tri Tinh Tú (*Astral Seer Robes* — Hệ Psychic)** *(Mở Set 4 món: Miễn Mê Cung Ảo Giác, mở Phòng Thí Nghiệm Hư Không Cerulean Cave & `+25%` Hidden Ability)*

#### `MQ-32` — Hành Trình Tới Đảo Xa & Gặp Gỡ Thủy Tổ Mew
- **Chương**: Chương 10 — Hậu Truyện: Quần Đảo Sevii (7 Đảo), Hang Cerulean Mewtwo & Đảo Xa Mew | **Cấp độ khuyến nghị**: `Lv. 30 (Canon) / Lv. 70 (Chế Độ Thử Thách RQ-10)` | **Chế độ**: `Solo Phased (Hành trình Đảo Xa Thần Thoại)`
- **Địa điểm**: Vermilion Harbor → Biển Nam → Faraway Island (Bãi Biển → Rừng Nguyên Sinh → Khu Vườn Cổ)
- **Điều kiện mở khóa**: Khớp 100% `01` Mục 10.4: (1) Hoàn thành `MQ-31` Mewtwo + (2) Đọc đủ 4 trang Nhật ký Pokémon Mansion (`MQ-18`) + (3) Đăng ký trọn **150/150 Kanto Pokédex** (`RQ-08 Viện Sĩ Kanto` nhận **Old Sea Map**). *(Hoàn tất thêm `RQ-10` 180/181 mở Chế độ Thử Thách Scaled Lv.70!)*
- **NPC giao nhiệm vụ**: Giáo Sư Oak (Pallet Town) → Thuyền Trưởng Cảng Vermilion | **NPC trả nhiệm vụ**: Giáo Sư Oak (Pallet Town — Lễ Vinh Danh Huyền Thoại Kanto)
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1: Xuất trình **Bản Đồ Biển Cổ (`Old Sea Map`)** nhận từ Giáo Sư Oak tại `RQ-08` (mốc 150/150 Kanto Pokédex) ở Cảng Vermilion; lên con tàu thám hiểm băng qua vùng biển sương mù phía cực Nam để cập bến **Đảo Xa (Faraway Island)** — hòn đảo nguyên sơ không dấu chân người với tấm bia đá ghi dòng chữ mờ: *'Tháng chín, ngày 6 — Xin người có trái tim nhân hậu hãy đối xử dịu dàng với nó'*.
  - Bước 2: Bước vào Khu Rừng Cổ Trung Tâm; chạm mặt **Thủy Tổ Mew (#151)** đang tò mò nhìn bạn rồi tinh nghịch ẩn mình vào những bụi cỏ cao.
  - Bước 3: Hoàn thành **Minigame Trốn Tìm Tâm Giao (Hide & Seek)**: không chạy nhanh gây ồn (tắt Running Shoes, đi bộ nhẹ nhàng theo dấu gợn lá và ánh hồng nhạt) để dồn nhẹ Mew vào giữa khu vườn cổ trong 3 lượt mà không làm nó hoảng sợ.
  - Bước 4: Tham gia **Trận Chiến Tâm Giao cùng Mew (`Lv.30` chuẩn Canon `01` Mục 10.4 — hỗ trợ tùy chọn Thử Thách Tâm Giao Scaled `Lv.70` nếu đã hoàn tất `RQ-10` 180/181!)** — Mew sở hữu mọi chỉ số đồng đều `100/100/100/100/100/100 (BST 600)`, khả năng học **100% mọi TM (`TM01`–`TM60`)** và dùng `Psychic`, `Transform`, `Metronome`, `Ancient Power`. Với `Capture Rate: 45` thân thiện, có thể bắt bằng Luxury Ball hoặc Premier Ball kỷ niệm!
  - Bước 5: Trở về Pallet Town hoàn tất **151/151 Kanto Pokédex** (và hướng tới **181/181 Expansion Pokédex** tại `RQ-10`), tham gia Lễ Vinh Danh tại Phòng Lab Giáo Sư Oak — nhận danh hiệu cao quý nhất toàn server **Bậc Thầy Kanto Pokédex 151/151 & Huyền Thoại Kanto**.
- **Trận đánh / Thử thách then chốt — Trận Chiến Thần Thoại Cuối Cùng — Thủy Tổ Mew (#151, Lv.30 Canon, BST 600)**:
  Khớp 100% `01_storyline_canon.md` Mục 10.4: Thủy Tổ mang mã di truyền của mọi Pokémon; Synchronize phản ngược trạng thái Độc/Bỏng/Tê Liệt lên Pokémon của bạn (không phản Ngủ!). Dùng chiêu gây Ngủ (`×2.5`) + `TM27 False Swipe` và tránh cho Mew `Transform` thành loài có chiêu tự hủy!

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Mew** (`#151`)<br>_Canon Thu Phục Chính Thức (Lv.30 — Old Sea Map `RQ-08` • Capture Rate: 45 • BST 600)_ | 30 | Psychic (Tâm Linh) | `100/100/100/100/100/100 (BST 600)` | Synchronize (Đồng Bộ Trạng Thái) | **Psychic (Niệm Lực)** [Psychic • Đặc Biệt • Pow 90 • Acc 100% • PP 10]<br>**Transform (Biến Hình)** [Normal • Trạng Thái • Pow — • Acc ∞ • PP 10]<br>**Metronome (Vẫy Ngón Ngẫu Nhiên)** [Normal • Trạng Thái • Pow — • Acc ∞ • PP 10]<br>**Ancient Power (Sức Mạnh Cổ Đại)** [Rock • Đặc Biệt • Pow 60 • Acc 100% • PP 5] | Yếu ×2.0: Bug (Côn Trùng), Ghost (Ma), Dark (Bóng Tối)<br>*Chiến thuật:* Synchronize sao chép Burn/Paralyze/Poison (không phản Ngủ!); Transform biến thành Pokémon của bạn với 5 PP mỗi chiêu. Điểm yếu chuẩn: Bug, Ghost, Dark (×2.0). |
| **Mew** (`#151`)<br>_Chế Độ Tái Đấu Thử Thách Endgame (Lv.70 — Ấn Ký Tâm Giao `RQ-10` • Cam kết 4 IV 31)_ | 70 | Psychic (Tâm Linh) | `100/100/100/100/100/100 (BST 600)` | Synchronize (Đồng Bộ Trạng Thái) | **Psychic (Niệm Lực)** [Psychic • Đặc Biệt • Pow 90 • Acc 100% • PP 10]<br>**Aura Sphere (Cầu Sóng Ba Động)** [Fighting • Đặc Biệt • Pow 80 • Acc ∞ • PP 20]<br>**Ancient Power (Sức Mạnh Cổ Đại)** [Rock • Đặc Biệt • Pow 60 • Acc 100% • PP 5]<br>**Transform (Biến Hình)** [Normal • Trạng Thái • Pow — • Acc ∞ • PP 10] | Yếu ×2.0: Bug (Côn Trùng), Ghost (Ma), Dark (Bóng Tối)<br>*Chiến thuật:* Bổ sung `Aura Sphere` (Fighting tất trúng) phủ ngược Hệ Dark — khớp 100% `01` Mục 10.4 & `06` Mục `#151 Mew`! |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `50.000` | Pokédollar: `150.000 ₽`
  - Cơ hội Thu phục Độc Quyền: **Mew (#151)** Lv.30 (Cam kết 4 chỉ số IV 31 hoàn hảo + học 100% `TM01`–`TM60` + Ký hiệu **Mythic Origin Mark**)
  - Danh hiệu Toàn Server: **Bậc Thầy Kanto Pokédex 151/151 & Huyền Thoại Kanto (Kanto Living Legend)**
  - Sách Truyền Chiêu Độc Bản: **Sách Truyền Chiêu (Move Tutor Scroll): Metronome (Vẫy Ngón Ngẫu Nhiên)** (Normal (Thường) • Trạng Thái • Pow — • Acc ∞ • PP 10) *(Kỷ niệm độc bản)* & **Sách Truyền Chiêu (Move Tutor Scroll): Aura Sphere (Cầu Sóng Ba Động)** (Fighting (Giác Đấu) • Đặc Biệt • Pow 80 • Acc ∞ • PP 20)
  - Vật phẩm: `1× Gold Bottle Cap (Tối đa hóa cả 6 chỉ số IV lên 31)`, `3× Ability Patch`, `10× Luxury Ball`
  - Ngoại hình Ảo hóa Độc Quyền (Wardrobe Transmog — 0% PvP Rank): **Bộ Lễ Phục Khởi Nguyên Mew (Genesis Mythic Attire Transmog)** + `3× Huy Chương Raid 6★ Đa Hệ` (dùng nâng cấp bất kỳ bộ nào trong 18 Bộ Trang phục Hệ lên Tier IV Masterwork!)

---

## Phần 3: Chuỗi Nhiệm Vụ Phụ (Side Quests: Đầy Đủ 28 Nhiệm Vụ `SQ-01` → `SQ-28`)

Gồm **18 nhiệm vụ kinh điển & mở rộng cốt lõi (`SQ-01` → `SQ-18`)** tái hiện trọn vẹn những khoảnh khắc bất hủ của Kanto (Ông già Viridian, Hóa thạch Mt. Moon, Magikarp 500đ, Bill, Vé Xe đạp, 3 Cần câu, Cubone, Snorlax, Eevee sân thượng, Võ đường Saffron Lv.25, Lapras Silph Lv.25, Răng vàng Safari, Phục sinh Hóa thạch, Zapdos Power Plant, Đường hầm Diglett + `BFS-02 Flash` & tiện ích `Dig`, 5 Trade NPC kinh điển, Daycare Lai tạo, Tiến hóa Liên Thế Hệ 21 loài) và **10 nhiệm vụ Khám phá Kho báu Địa hình Buddy Field Skills, Biến thể Vùng miền/Cổ đại, Săn Alpha Pokémon & Chế tạo 18 Bộ Trang Phục Hệ (`SQ-19` → `SQ-28`)**.

### 3.1 Bảng Danh Mục 28 Nhiệm Vụ Phụ

| Mã | Tên Nhiệm Vụ Phụ | Phân Loại | Cấp Khuyến Nghị | Khu Vực Chính |
|---|---|---|---|---|
| `SQ-01` | **Khóa Học Bắt Pokémon Của Ông Già Viridian** | Kinh Điển Kanto — Kỹ Năng Nền Tảng | Lv. 5–7 | Viridian City (Cổng Bắc) |
| `SQ-02` | **Hóa Thạch Cổ Đại Mt. Moon — Helix Hay Dome** | Kinh Điển Kanto — Lựa Chọn Nhánh | Lv. 14–16 | Mt. Moon tầng B2F (Phòng Hóa Thạch) |
| `SQ-03` | **Thương Vụ Magikarp 500 Pokédollar** | Kinh Điển Kanto — Đầu Tư & Nuôi Dưỡng | Lv. 5 → Lv. 20 | Route 4 Pokémon Center (Trước cổng Mt. Moon) |
| `SQ-04` | **Giải Cứu Bill Bị Biến Thành Pokémon** | Kinh Điển Kanto — Nhân Vật Cốt Lõi | Lv. 17–19 | Route 25 — Sea Cottage (Ngôi Nhà Mũi Biển & Cerulean Cape) |
| `SQ-05` | **Lấy Vé Xe Đạp & Chủ Tịch Pokémon Fan Club** | Kinh Điển Kanto — Phương Tiện Di Chuyển | Lv. 18–22 | Vermilion City (Hội Quán Fan Club) |
| `SQ-06` | **Nghệ Thuật Câu Cá Kanto — 3 Chặng Old / Good / Super Rod** | Kinh Điển Kanto — Chuỗi Nghề Câu 3 Chặng | Lv. 18 → Lv. 38 → Lv. 48 | Chặng 1: Vermilion City • Chặng 2: Fuchsia City • Chặng 3: Route 12 (Ngôi Nhà Câu Cá) |
| `SQ-07` | **Bóng Ma Cubone & Chuyện Cũ Tháp Lavender** | Kinh Điển Kanto — Cốt Truyện Cảm Xúc | Lv. 30–34 | Lavender Town (Nhà Tưởng Niệm Ông Fuji) |
| `SQ-08` | **Nhạc Sáo Đánh Thức Snorlax** | Kinh Điển Kanto — Chướng Ngại Vật Thế Giới | Lv. 30–34 | Route 12 (Cầu Biển Nam Lavender) VÀ Route 16 (Cửa Ngõ Tây Celadon) |
| `SQ-09` | **Quà Tặng Eevee Trên Sân Thượng Celadon** | Kinh Điển Kanto — Báu Vật Tiến Hóa 8 Nhánh | Lv. 25–30 | Celadon City |
| `SQ-10` | **Thử Thách Võ Đường Saffron — Hitmonlee Hay Hitmonchan** | Kinh Điển Kanto — Võ Đài Chọn Nhánh | Lv. 34–38 | Saffron City (Võ Đường Fighting Dojo — Cạnh Saffron Gym) |
| `SQ-11` | **Giải Cứu Lapras Tại Tập Đoàn Silph Co.** | Kinh Điển Kanto — Giải Cứu Đồng Hành Quý | Lv. 36–39 | Saffron City |
| `SQ-12` | **Tìm Răng Vàng Cho Quản Lý Safari Zone** | Kinh Điển Kanto — Mở Khóa Buddy Field Skill | Lv. 34–40 | Safari Zone (Area 3 West) |
| `SQ-13` | **Phục Sinh Hóa Thạch Cổ Đại — Omanyte, Kabuto & Aerodactyl** | Kinh Điển Kanto — Khảo Cổ Học & Khai Quật | Lv. 40–45 | Pewter Museum (Cửa Phụ Bên Phải) |
| `SQ-14` | **Nhà Máy Điện Bỏ Hoang & Bí Mật Zapdos** | Kinh Điển Kanto — Thu Phục Huyền Điểu #1 | Lv. 48–54 | Route 10 (Đường Sông Bằng `BFS-05 Surf`) |
| `SQ-15` | **Đường Hầm Diglett, Kỹ Năng Flash & Tiện Ích Thoát Hang Dig** | Kinh Điển Kanto — Mở Khóa Buddy Field Skill | Lv. 19–24 | Route 11 ↔ Diglett's Cave ↔ Route 2 (Đông Viridian Forest) |
| `SQ-16` | **Chuỗi 5 Nhiệm Vụ Giao Dịch NPC Kinh Điển Kanto** | Kinh Điển Kanto — Chuỗi 5 Giao Dịch NPC | Lv. 15 → Lv. 42 | Route 2 • Cerulean City • Vermilion City • Route 18 Gate • Route 5/11 Underground Gate |
| `SQ-17` | **Trang Trại Lai Tạo & Nghệ Thuật Ấp Trứng (Daycare)** | Kinh Điển Kanto — Hệ Thống Lai Tạo MMORPG | Lv. 25 → Lv. 60 (2 Giai đoạn) | Route 5 Daycare (Giai đoạn 1: Gửi 1 con) |
| `SQ-18` | **Hồi Sinh Tiến Hóa Liên Thế Hệ (Cross-Gen Awakening)** | Mở Rộng Kanto — Tiến Hóa 21 Loài Cross-Gen | Lv. 55–68 | Celadon Dept. Store (Phòng Nghiên Cứu Tiến Hóa) & Seven Island Evolution Lab |
| `SQ-19` | **Giải Bắt Bọ, Kho Báu Rừng Sâu Viridian & Bọ Ngựa Cổ Đại** | Khám Phá Địa Hình (BFS) • Biến Thể Cổ Hisui • Săn Alpha • Trang Phục Hệ Bug/Grass | Lv. 58–63 | Viridian Forest (Khu Rừng Nguyên Sinh Ẩn Phía Tây Bắc) |
| `SQ-20` | **Bí Mật Mỏ Đá Cổ & Huyết Khí Của Annihilape** | Khám Phá Địa Hình (BFS) • Biến Thể Paldea • Săn Alpha • Trang Phục Hệ Fighting/Ghost | Lv. 60–65 | Mt. Moon Hidden Chasm (Khe Nứt Ngầm Phía Đông Tầng B2F) |
| `SQ-21` | **Hang Băng Seafoam, Huyền Thoại Articuno & Bí Mật Thích Nghi Tuyết Trắng** | Khám Phá Địa Hình (BFS) • Thu Phục Huyền Điểu #2 • Biến Thể Vùng Tuyết • Trang Phục Hệ Ice | Lv. 50–56 | Route 20 |
| `SQ-22` | **Đỉnh Lửa Mt. Ember, Huyền Thoại Moltres & Di Tích Hỏa Ngục** | Khám Phá Địa Hình (BFS) • Thu Phục Huyền Điểu #3 • Biến Thể Hỏa Linh • Trang Phục Hệ Fire | Lv. 55–62 | One Island |
| `SQ-23` | **Mạng Lưới Từ Trường Nhà Máy Điện & Ánh Sáng Magnezone** | Khám Phá Địa Hình (BFS) • Biến Thể Lướt Sóng Điện • Săn Alpha • Trang Phục Hệ Electric/Steel | Lv. 62–66 | Power Plant Sub-Core (Tầng Hầm Lõi Từ Trường B2 — Dưới Nhà Máy Điện Route 10) |
| `SQ-24` | **Đáy Biển Sevii & Kho Báu San Hô Của Kingdra** | Khám Phá Địa Hình (BFS) • Lặn Biển Dive & Whirlpool • Săn Alpha • Trang Phục Hệ Water/Dragon | Lv. 64–68 | Seven Island |
| `SQ-25` | **Thung Lũng Hoàng Hôn & Dấu Chân Sói Bóng Đêm** | Khám Phá Địa Hình (BFS) • Ngoại Lai & Bóng Tối • Săn Alpha • Trang Phục Hệ Dark/Fairy | Lv. 65–69 | Five Island (Lost Cave — Hang Lạc Lối) & Seven Island (Sevault Canyon — Chỉ Ban Đêm `20:00–05:59` chuẩn `01`) |
| `SQ-26` | **Hầm Mỏ Thiên Thạch & Bản Thiết Kế Giáp Thép Metagross** | Khám Phá Địa Hình (BFS) • Săn Alpha Bán Huyền Thoại • Trang Phục Hệ Steel/Psychic | Lv. 68–72 | Mt. Moon Crater Core (Hố Thiên Thạch Lõi Thép — Mở khóa sau MQ-28) |
| `SQ-27` | **Cơn Lốc Cát Hang Rồng & Thử Thách Sư Phụ Rồng Lance** | Khám Phá Địa Hình (BFS) • Săn Song Alpha BST 600 • Trang Phục Hệ Ground/Rock/Dragon | Lv. 70–75 | Route 23 |
| `SQ-28` | **Đền Thờ Sóng Ba Động & Thử Thách Lucario – Gardevoir – Greninja – Dragapult** | Khám Phá Địa Hình (BFS) • Đỉnh Cao Ngoại Lai • Trang Phục Đại Sư 18 Hệ | Lv. 74–80 | Navel & Birth Sanctuary (Hòn Đảo Giao Thoa Sóng Ba Động — Phía Đông Nam Seven Island) |

### 3.2 Chi Tiết Đầy Đủ 28 Nhiệm Vụ Phụ (`SQ-01` → `SQ-28`)

#### `SQ-01` — Khóa Học Bắt Pokémon Của Ông Già Viridian
- **Phân loại**: Kinh Điển Kanto — Kỹ Năng Nền Tảng | **Cấp độ khuyến nghị**: `Lv. 5–7`
- **Địa điểm**: Viridian City (Cổng Bắc) → Route 2 (Bãi Cỏ Nam)
- **Điều kiện mở khóa**: Hoàn thành `MQ-02` (Đã nhận Pokédex)
- **NPC giao nhiệm vụ**: Ông Già Cà Phê Viridian (Cổng Bắc Viridian City) | **NPC trả nhiệm vụ**: Ông Già Cà Phê Viridian
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1: Nói chuyện với Ông Già tại Cổng Bắc Viridian City sau khi ông đã uống xong cốc cà phê buổi sáng; nhận thiết bị **Teach TV (Cẩm Nang Huấn Luyện)**.
  - Bước 2: Xem trực tiếp bài thị phạm của Ông Già khi ông dùng chiến thuật hạ máu và bắt một chú **Weedle** Lv.5 bằng Poké Ball.
  - Bước 3: Thực hành trực tiếp tại bãi cỏ Nam Route 2: bắt 1 Pokémon hoang dã sau khi hạ HP xuống dưới 30% (vùng vàng/đỏ) và 1 Pokémon đang chịu trạng thái Ngủ hoặc Tê Liệt (tăng hệ số bắt chuẩn `03`: **`×2.5` khi Ngủ hoặc Đóng Băng**, **`×1.5` khi Tê Liệt / Bỏng / Trúng Độc**).
  - Bước 4: Quay lại trình báo kết quả cho Ông Già (và xác nhận đồng bộ với Trợ lý GS. Oak Route 2 tại `RQ-01`) để nhận bộ bóng cao cấp cùng đĩa **`TM27 False Swipe`**.
- **Dữ liệu Chiến đấu / Loài Trọng tâm — Mục Tiêu Thực Hành Săn Bắt — Weedle & Caterpie Route 2**:

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Weedle** (`#013`)<br>_Mục tiêu thị phạm (Capture Rate: 255)_ | 5 | Bug (Côn Trùng) / Poison (Độc) | `40/35/30/20/20/50 (BST 195)` | Shield Dust (Bụi Chắn) | **Poison Sting (Kim Độc)** [Poison • Vật Lý • Pow 15 • Acc 100% • PP 35]<br>**String Shot (Phun Tơ)** [Bug • Trạng Thái • Pow — • Acc 95% • PP 40] | Yếu ×2.0: Fire (Lửa), Flying (Bay), Psychic (Tâm Linh), Rock (Đá)<br>*Chiến thuật:* Shield Dust chặn hiệu ứng phụ của đòn tấn công; dùng False Swipe giữ 1 HP không lo đánh chết nhầm. |
| **Caterpie** (`#010`)<br>_Mục tiêu thực hành (Capture Rate: 255)_ | 5 | Bug (Côn Trùng) | `45/30/35/20/20/45 (BST 195)` | Shield Dust (Bụi Chắn) | **Tackle (Húc Thân)** [Normal • Vật Lý • Pow 40 • Acc 100% • PP 35]<br>**String Shot (Phun Tơ)** [Bug • Trạng Thái • Pow — • Acc 95% • PP 40] | Yếu ×2.0: Fire (Lửa), Flying (Bay), Rock (Đá)<br>*Chiến thuật:* Thích hợp tập ném Poké Ball và nâng tiến hóa sớm thành Butterfree biết Sleep Powder (×2.5 bắt bóng). |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `500` | Pokédollar: `1.500 ₽`
  - TM (Thưởng săn bắt chuẩn `07` — đồng bộ cùng Trợ lý GS. Oak Route 2 mốc 15 loài tại `RQ-01`): `TM27` **False Swipe (Nhát Chém Giữ 1 HP)** (Normal (Thường) • Vật Lý • Pow 40 • Acc 100% • PP 40) *(Giữ lại tối thiểu 1 HP — công cụ bắt buộc của thợ săn Pokédex & Shiny!)*
  - Vật phẩm: `5× Premier Ball`, `5× Great Ball`, `1× Teach TV`
  - Nguyên liệu Trang phục Hệ (Tier I chuẩn `03`): `5× Mảnh Tinh Thể Thường` (chế tạo **Bộ Lữ Khách Nguyên Bản — Wanderer's Classic Attire**)

#### `SQ-02` — Hóa Thạch Cổ Đại Mt. Moon — Helix Hay Dome
- **Phân loại**: Kinh Điển Kanto — Lựa Chọn Nhánh | **Cấp độ khuyến nghị**: `Lv. 14–16`
- **Địa điểm**: Mt. Moon tầng B2F (Phòng Hóa Thạch)
- **Điều kiện mở khóa**: Đang thực hiện hoặc hoàn thành `MQ-05`
- **NPC giao nhiệm vụ**: Super Nerd Miguel (Mt. Moon B2F) | **NPC trả nhiệm vụ**: Super Nerd Miguel (Trực tiếp tại hiện trường)
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1: Tiến sâu vào hành lang cuối tầng B2F Mt. Moon sau khi đẩy lùi Chỉ huy Proton, bắt gặp nhà sưu tầm **Super Nerd Miguel** đang giữ chặt 2 khối đá hóa thạch cổ đại.
  - Bước 2: Khiêu chiến Miguel để giành quyền chia sẻ công bằng phát hiện khảo cổ (hắn sử dụng bộ ba **Grimer**, **Voltorb**, **Koffing**).
  - Bước 3: Sau chiến thắng, Miguel nhường bạn chọn **1 trong 2 Hóa Thạch Cổ Đại**: **Helix Fossil** (phục sinh thành **Omanyte** — Rock/Water thiên Đặc Công) HOẶC **Dome Fossil** (phục sinh thành **Kabuto** — Rock/Water thiên Vật Lý Tốc Độ).
  - Bước 4: Cất giữ hóa thạch an toàn cho đến khi đến Phòng Lab Cinnabar kích hoạt `SQ-13 Phục sinh Hóa thạch` *(Trong MMORPG, khối hóa thạch bạn không chọn vẫn có thể đào thấy qua điểm khai quật `BFS-03 Rock Smash` tại tầng ẩn Mt. Moon ở giai đoạn Endgame!).*
- **Dữ liệu Chiến đấu / Loài Trọng tâm — Trận Tranh Quyền Khảo Cổ vs Super Nerd Miguel**:

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Grimer** (`#088`) | 12 | Poison (Độc) | `80/80/50/40/50/25 (BST 325)` | Sticky Hold (Bám Dính) | **Pound (Đập Mạnh)** [Normal • Vật Lý • Pow 40 • Acc 100% • PP 35]<br>**Poison Gas (Khí Độc Lan Tỏa)** [Poison • Trạng Thái • Pow — • Acc 90% • PP 40]<br>**Mud Slap (Vả Bùn)** [Ground • Đặc Biệt • Pow 20 • Acc 100% • PP 10]<br>**Sludge (Bùn Độc)** [Poison • Đặc Biệt • Pow 65 • Acc 100% • PP 20] | Yếu ×2.0: Ground (Đất), Psychic (Tâm Linh)<br>*Chiến thuật:* Thuần Poison; yếu ×2.0 trước Ground và Psychic. |
| **Voltorb** (`#100`) | 12 | Electric (Điện) | `40/30/50/55/55/100 (BST 330)` | Soundproof (Cách Âm) | **Tackle (Húc Thân)** [Normal • Vật Lý • Pow 40 • Acc 100% • PP 35]<br>**Charge Beam (Tia Tích Điện)** [Electric • Đặc Biệt • Pow 50 • Acc 90% • PP 10]<br>**Spark (Tia Chớp)** [Electric • Vật Lý • Pow 65 • Acc 100% • PP 20]<br>**Sonic Boom (Sóng Siêu Thanh)** [Normal • Đặc Biệt • Pow Biến thiên • Acc 90% • PP 20] | Yếu ×2.0: Ground (Đất)<br>*Chiến thuật:* Sonic Boom luôn gây cố định 20 HP sát thương bất kể phòng thủ; ưu tiên hạ sớm. |
| **Koffing** (`#109`) | 13 | Poison (Độc) | `40/65/95/60/45/35 (BST 340)` | Levitate (Lơ Lửng) | **Tackle (Húc Thân)** [Normal • Vật Lý • Pow 40 • Acc 100% • PP 35]<br>**Smog (Khói Độc)** [Poison • Đặc Biệt • Pow 30 • Acc 70% • PP 20]<br>**Sludge (Bùn Độc)** [Poison • Đặc Biệt • Pow 65 • Acc 100% • PP 20]<br>**Poison Gas (Khí Độc Lan Tỏa)** [Poison • Trạng Thái • Pow — • Acc 90% • PP 40] | Yếu ×2.0: Ground (Đất), Psychic (Tâm Linh)<br>*Chiến thuật:* Levitate miễn nhiễm Ground; đánh bằng chiêu Special hoặc Psychic. |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `900` | Pokédollar: `2.400 ₽`
  - Vật phẩm Chọn Nhánh: **1× Helix Fossil** *(Omanyte #138)* HOẶC **1× Dome Fossil** *(Kabuto #140)*
  - Vật phẩm: `3× Escape Rope`, `2× Super Potion`
  - Nguyên liệu Trang phục Hệ (Tier I chuẩn `03`): `5× Mảnh Tinh Thể Đá` (chế tạo **Bộ Thợ Mỏ Cự Thạch — Monolith Excavator Suit**)

#### `SQ-03` — Thương Vụ Magikarp 500 Pokédollar
- **Phân loại**: Kinh Điển Kanto — Đầu Tư & Nuôi Dưỡng | **Cấp độ khuyến nghị**: `Lv. 5 → Lv. 20`
- **Địa điểm**: Route 4 Pokémon Center (Trước cổng Mt. Moon) → Vermilion Harbor (Giai đoạn 2)
- **Điều kiện mở khóa**: Đến Route 4 hoặc hoàn thành `MQ-04`
- **NPC giao nhiệm vụ**: Thương Nhân Cá Chép Lươn Lẹo (Trong Pokémon Center Route 4) | **NPC trả nhiệm vụ**: Thương Nhân Cá Chép (Tái ngộ tại Cảng Vermilion sau khi tiến hóa)
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1: Nói chuyện với gã thương nhân bí ẩn ngồi góc phải Pokémon Center Route 4; chấp nhận bỏ ra đúng **500 ₽** để mua một chú **Magikarp Lv.5** đặc biệt (khác bản thường ở chỗ cam kết có chỉ số IV ATK/SPE từ 25 trở lên và biết sẵn chiêu `Tackle`).
  - Bước 2: Nuôi chú Magikarp bằng phương pháp Switch-Train (ra sân lượt đầu rồi đổi sang Pokémon mạnh chia EXP) hoặc dùng Exp. Share lên **Lv.20**.
  - Bước 3: Kích hoạt khoảnh khắc tiến hóa kỳ diệu từ Magikarp (BST 200) thành Thủy Quái **Gyarados (BST 540, ATK 125)**!
  - Bước 4: Mang chính chú Gyarados tiến hóa từ thương vụ 500đ đó đến gặp lại gã thương nhân tại cầu cảng Vermilion để nhận phần thưởng bất ngờ vì sự kiên nhẫn của bạn.
- **Dữ liệu Chiến đấu / Loài Trọng tâm — So Sánh Bước Nhảy Chỉ Số Chuẩn: Magikarp (#129) → Gyarados (#130)**:

| #ID | Pokémon | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại Chuẩn & Ẩn | Tỷ lệ Bắt | Chuỗi Tiến Hóa / Ghi chú |
|---:|---|---|---|---|---:|---|
| `#129` | **Magikarp** | Water (Nước) | `20/10/55/15/20/80 (BST 200)` | Swift Swim (Bơi Thần Tốc), Rattled (Hoảng Loạn Tăng Tốc) [Ẩn] | `255` | Mua với giá 500 ₽ tại Lv.5; chiêu khởi đầu: Splash + Tackle. Có tỷ lệ 10% mang Nội tại Ẩn Rattled → tiến hóa thành Gyarados Moxie!<br>*Chuỗi gốc:* `magikarp -> gyarados (Lv.20)` |
| `#130` | **Gyarados** | Water (Nước) / Flying (Bay) | `95/125/79/60/100/81 (BST 540)` | Intimidate (Uy Hiếp), Moxie (Tự Tin Bùng Phát) [Ẩn] | `45` | Tiến hóa tại Lv.20: tăng vọt +340 BST! Water/Flying yếu ×4.0 Electric, ×2.0 Rock; miễn nhiễm ×0.0 Ground.<br>*Chuỗi gốc:* `magikarp -> gyarados (Lv.20)` |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `1.400` | Pokédollar: `5.000 ₽` *(Hoàn vốn gấp 10 lần!)*
  - Pokémon Đặc Biệt: **Magikarp Lv.5** (IV ATK/SPE ≥ 25) → **Gyarados**
  - Sách Truyền Chiêu (Chọn 1): **Sách Truyền Chiêu (Move Tutor Scroll): Waterfall (Vượt Thác)** (Water (Nước) • Vật Lý • Pow 80 • Acc 100% • PP 15) *(chiêu chiến đấu; kỹ năng địa hình `BFS-07 Waterfall` mở tại `MQ-21`)* HOẶC **Sách Truyền Chiêu (Move Tutor Scroll): Dragon Tail (Quất Đuôi Rồng)** (Dragon (Rồng) • Vật Lý • Pow 60 • Acc 90% • PP 10)
  - Trang phục Hệ (Slot `Quần/Giày` — Tier I chuẩn `03`): **Quần Lặn Khí Động & Chân Vịt Cơ Khí (`Hydro-Fin Trousers & Thruster Flippers`)** thuộc **Bộ Kình Ngư Triều Dâng (*Tidecaller Diver Regalia* — Hệ Water)** *(Ghép cùng Áo Lặn `MQ-07` kích hoạt ngay Set 2 món `+18%` bắt Water & `+25%` tốc độ Surf!)*

#### `SQ-04` — Giải Cứu Bill Bị Biến Thành Pokémon
- **Phân loại**: Kinh Điển Kanto — Nhân Vật Cốt Lõi | **Cấp độ khuyến nghị**: `Lv. 17–19`
- **Địa điểm**: Route 25 — Sea Cottage (Ngôi Nhà Mũi Biển & Cerulean Cape)
- **Điều kiện mở khóa**: Đặt chân tới Route 25 (Bắt buộc trước khi lên tàu ở `MQ-08`)
- **NPC giao nhiệm vụ**: Bill trong hình dạng Pokémon (Sea Cottage, Route 25) | **NPC trả nhiệm vụ**: Kỹ Sư Bill (Sau khi phục hồi hình người)
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1: Vượt qua Cầu Nugget (Route 24) và dãy HLV ven vách đá Route 25 để đến ngôi nhà nghiên cứu biệt lập **Sea Cottage** tại Cerulean Cape.
  - Bước 2: Bước vào trong và bắt chuyện với một chú Pokémon biết nói tiếng người (hình dáng **Clefairy**): đó chính là **Bill**, cha đẻ Hệ Thống Lưu Trữ PC Pokémon, gặp sự cố hợp nhất ADN khi thử nghiệm Máy Dịch Chuyển Tế Bào!
  - Bước 3: Đợi Bill bước vào buồng dịch chuyển bên trái, sau đó tương tác với Máy Tính Chủ (PC Terminal) vận hành quy trình **Cell Separation System** (giải minigame căn chỉnh 3 thanh sóng tần số ADN trong 30 giây).
  - Bước 4: Đón Bill bước ra từ buồng bên phải trong hình hài bình thường; trò chuyện nghe ông giới thiệu hệ thống PC Box mở rộng, các biến thể **Eevee** và ghi chú **Lễ Hội Hoa Tiên Cerulean Cape** diễn ra bên sườn đồi (kết nối mở khóa **`TM37 Play Rough`** khớp `07`!).
  - Bước 5: Nhận tấm vé quý giá **S.S. Ticket** (vé lên du thuyền S.S. Anne ở Vermilion City cho `MQ-08`).
- **Dữ liệu Chiến đấu / Loài Trọng tâm — Hồ Sơ Mẫu Thử ADN Của Bill — Clefairy (#035) & Nidorino (#033)**:

| #ID | Pokémon | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại Chuẩn & Ẩn | Tỷ lệ Bắt | Chuỗi Tiến Hóa / Ghi chú |
|---:|---|---|---|---|---:|---|
| `#035` | **Clefairy** | Fairy (Tiên) | `70/45/48/60/65/35 (BST 323)` | Cute Charm (Mê Hoặc), Magic Guard (Hộ Vệ Ma Pháp), Friend Guard (Bảo Vệ Đồng Minh) [Ẩn] | `150` | Hệ Fairy thuần; sau sự cố, Bill tặng kèm bản ghi dữ liệu Pokédex mẫu của 3 hệ tiến hóa Eevee đầu tiên.<br>*Chuỗi gốc:* `cleffa -> clefairy (Friendship>=160) -> clefable (Item:moon-stone)` |
| `#033` | **Nidorino** | Poison (Độc) | `61/72/57/55/55/65 (BST 365)` | Poison Point (Gai Độc), Rivalry (Cạnh Tranh), Hustle (Hấp Tấp) [Ẩn] | `120` | Mẫu vật kiểm chứng sóng sinh học trong phòng thí nghiệm của Bill.<br>*Chuỗi gốc:* `nidoran-m -> nidorino (Lv.16) -> nidoking (Item:moon-stone)` |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `1.600` | Pokédollar: `4.000 ₽`
  - Vật phẩm Cốt truyện: **S.S. Ticket (Vé Du Thuyền S.S. Anne)**
  - Nâng cấp Hệ thống: Mở rộng thêm **+6 Hộp Lưu Trữ PC (PC Storage Boxes)** & Đổi tên hệ thống thành *Bill's PC*
  - TM (Gắn Lễ Hội Hoa Tiên Cerulean Cape Route 25 chuẩn `07`): `TM37` **Play Rough (Đùa Thô Bạo)** (Fairy (Tiên) • Vật Lý • Pow 90 • Acc 90% • PP 10) *(Mở khi tham gia lễ hội hoa cùng Clefairy tại Cerulean Cape hoặc nhận ở `SQ-25`)*
  - Nguyên liệu Trang phục Hệ (Tier I chuẩn `03`): `5× Mảnh Tinh Thể Điện & Tâm Linh` (chế tạo **Bộ Kỹ Sư Xung Điện — Voltstrike Engineer Rig** & **Bộ Tiên Tri Tinh Tú — Astral Seer Robes**)

#### `SQ-05` — Lấy Vé Xe Đạp & Chủ Tịch Pokémon Fan Club
- **Phân loại**: Kinh Điển Kanto — Phương Tiện Di Chuyển | **Cấp độ khuyến nghị**: `Lv. 18–22`
- **Địa điểm**: Vermilion City (Hội Quán Fan Club) → Cerulean City (Cửa Hàng Xe Đạp Miracle Cycle)
- **Điều kiện mở khóa**: Đặt chân tới Vermilion City
- **NPC giao nhiệm vụ**: Chủ Tịch Pokémon Fan Club (Vermilion City) | **NPC trả nhiệm vụ**: Chủ Cửa Hàng Xe Đạp (Cerulean City)
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1: Ghé thăm trụ sở **Pokémon Fan Club** nằm cạnh bờ biển Vermilion City, nói chuyện với các hội viên yêu thương **Pikachu** và **Seel**.
  - Bước 2: Trò chuyện với **Chủ Tịch Fan Club** và kiên nhẫn lắng nghe trọn vẹn bài diễn văn say mê về 2 Pokémon cưng nhất của ông: chú ngựa lửa **Rapidash** và chim đại bàng **Fearow** (không bỏ qua đoạn thoại).
  - Bước 3: Xúc động trước sự chân thành của bạn, Chủ Tịch trao tặng **Phiếu Đổi Xe Đạp (Bike Voucher)** — miễn phí hoàn toàn chiếc xe đạp trị giá 1.000.000 ₽ tại Cerulean!
  - Bước 4: Quay về **Cửa Hàng Xe Đạp Miracle Cycle** ở Cerulean City, đổi Bike Voucher lấy **Xe Đạp Địa Hình Kanto (Kanto Mach/Acro Hybrid Bike)**, đạt **180% tốc độ đi bộ (+80% tốc độ di chuyển)** và mở quyền đi vào Đường Xe Đạp Cycling Road (`MQ-14`).
- **Dữ liệu Chiến đấu / Loài Trọng tâm — Hai Ngôi Sao Của Chủ Tịch Fan Club — Rapidash (#078) & Fearow (#022)**:

| #ID | Pokémon | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại Chuẩn & Ẩn | Tỷ lệ Bắt | Chuỗi Tiến Hóa / Ghi chú |
|---:|---|---|---|---|---:|---|
| `#078` | **Rapidash** | Fire (Lửa) | `65/100/70/80/80/105 (BST 500)` | Run Away (Chạy Trốn), Flash Fire (Hấp Thụ Hỏa), Flame Body (Cơ Thể Lửa) [Ẩn] | `60` | SPE 105 tốc độ phi nước đại — nguồn cảm hứng thiết kế khung xe đạp thể thao Miracle Cycle.<br>*Chuỗi gốc:* `ponyta -> rapidash (Lv.40)` |
| `#022` | **Fearow** | Normal (Thường) / Flying (Bay) | `65/90/65/61/61/100 (BST 442)` | Keen Eye (Mắt Tinh), Sniper (Xạ Thủ Chí Mạng) [Ẩn] | `90` | SPE 100 sải cánh mạnh mẽ — biểu tượng trên chuông xe đạp Kanto.<br>*Chuỗi gốc:* `spearow -> fearow (Lv.20)` |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `1.200` | Pokédollar: `3.000 ₽`
  - Phương tiện Vĩnh viễn: **Xe Đạp Kanto (Bicycle — 180% tốc độ đi bộ [+80% tốc độ di chuyển], bắt buộc cho Route 16–18 Cycling Road)**
  - Vật phẩm: `1× Soothe Bell Mini (Tăng +25% tốc độ thân mật Buddy khi đạp xe cùng nhau)`
  - Trang phục Hệ (Slot `Mũ/Đầu` — Tier I chuẩn `03`): **Mũ Phi Công Cánh Gió & Kính Lọc Mây (`Zephyr Aviator Helmet & Cloud Visor`)** thuộc **Bộ Không Kỵ Trường Phong (*Skyward Aviator Harness* — Hệ Flying)** *(Set 2 món: `+18%` bắt Flying, `+25%` tầm lượn, giảm `50%` thời gian chờ dịch chuyển Fly)*

#### `SQ-06` — Nghệ Thuật Câu Cá Kanto — 3 Chặng Old / Good / Super Rod
- **Phân loại**: Kinh Điển Kanto — Chuỗi Nghề Câu 3 Chặng | **Cấp độ khuyến nghị**: `Lv. 18 → Lv. 38 → Lv. 48`
- **Địa điểm**: Chặng 1: Vermilion City | Chặng 2: Fuchsia City | Chặng 3: Route 12 (Ngôi Nhà Câu Cá)
- **Điều kiện mở khóa**: Chặng 1: Đến Vermilion | Chặng 2: Đến Fuchsia | Chặng 3: Mở thông Route 12 (`SQ-08`)
- **NPC giao nhiệm vụ**: Ba Anh Em Bậc Thầy Câu Cá (Fishing Guru Vermilion, Fuchsia & Route 12) | **NPC trả nhiệm vụ**: Đại Sư Câu Cá Route 12 (Hoàn tất đủ 3 chặng)
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1 (Chặng 1 — Old Rod tại Vermilion City): Gặp Fishing Guru cạnh Pokémon Center Vermilion, nhận **Old Rod (Cần Câu Cũ)**; thực hành câu thành công 3 lần tại cầu cảng Vermilion (bắt **Magikarp** hoặc **Poliwag** Lv.5–10).
  - Bước 2 (Chặng 2 — Good Rod tại Fuchsia City): Gặp em trai Fishing Guru phía Đông Nam Fuchsia City, nhận **Good Rod (Cần Câu Tốt)**; câu thành công 1 **Horsea**, 1 **Krabby** và 1 **Shellder** tại hồ Fuchsia hoặc bờ biển Route 19.
  - Bước 3 (Chặng 3 — Super Rod tại Route 12): Gặp Đại Ca Fishing Guru tại ngôi nhà gỗ trên cầu Route 12 (phía Nam Snorlax), nhận **Super Rod (Siêu Cần Câu)**; chinh phục thử thách câu **1 Dratini** tại hồ Safari Zone VÀ đánh bại/bắt **1 Alpha Seadra** Lv.45 tại vùng nước xoáy Route 12 (tranh thủ gặp **Nhà Điểu Học Route 12** gần đó bắt 5 loài Hệ `Flying` để nhận **`TM29 Roost`** khớp `07`!).
  - Bước 4: Quay về trình chiến lợi phẩm tại Route 12 để nhận huy hiệu Ngư Phủ Kanto, Sách Truyền Chiêu `Liquidation`, bộ bóng câu chuẩn `03` (`Net Ball` + `Dive Ball`) và mảnh Bộ Kình Ngư Triều Dâng.
- **Dữ liệu Chiến đấu / Loài Trọng tâm — Thử Thách Chặng 3 Super Rod — Alpha Seadra & Quần Thể Câu Cá Quý**:

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Seadra** (`#117`)<br>_Alpha Câu Cá Route 12 (Sniper tăng chí mạng ×2.25 chuẩn 03!)_ | 45 | Water (Nước) | `55/65/95/95/45/85 (BST 440)` | Sniper (Xạ Thủ Chí Mạng)<br>*Cầm:* Dragon Scale | **Hydro Pump (Thủy Pháo)** [Water • Đặc Biệt • Pow 110 • Acc 80% • PP 5]<br>**Dragon Pulse (Sóng Rồng)** [Dragon • Đặc Biệt • Pow 85 • Acc 100% • PP 10]<br>**Ice Beam (Tia Băng Giá)** [Ice • Đặc Biệt • Pow 90 • Acc 100% • PP 10]<br>**Agility (Linh Hoạt Cao Tốc)** [Psychic • Trạng Thái • Pow — • Acc ∞ • PP 30] | Yếu ×2.0: Grass (Cỏ), Electric (Điện)<br>*Chiến thuật:* Sniper nhân 1.5× trên nền Crit 1.5× chuẩn hiện đại thành ×2.25! Cẩn thận Dragon Scale rơi ra hoặc cầm sẵn (tiến hóa Kingdra). Yếu ×2.0 Electric & Grass. |
| **Dratini** (`#147`)<br>_Mục tiêu câu hiếm Safari Zone (Capture Rate: 45)_ | 25 | Dragon (Rồng) | `41/64/45/50/50/50 (BST 300)` | Shed Skin (Lột Xác) | **Dragon Breath (Hơi Thở Rồng)** [Dragon • Đặc Biệt • Pow 60 • Acc 100% • PP 20]<br>**Aqua Jet (Xung Kích Nước)** [Water • Vật Lý • Pow 40 • Acc 100% • PP 20]<br>**Thunder Wave (Sóng Điện Tê Liệt)** [Electric • Trạng Thái • Pow — • Acc 90% • PP 20]<br>**Agility (Linh Hoạt Cao Tốc)** [Psychic • Trạng Thái • Pow — • Acc ∞ • PP 30] | Yếu ×2.0: Ice (Băng), Dragon (Rồng), Fairy (Tiên)<br>*Chiến thuật:* Tiền thân của Dragonite (BST 600); mang theo False Swipe + Dive/Ultra Ball. |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `4.500` (tổng 3 chặng) | Pokédollar: `12.000 ₽`
  - Bộ Dụng Cụ Vĩnh Viễn: **Old Rod → Good Rod → Super Rod (Mở khóa 100% bảng cá hiếm toàn Kanto & Sevii)**
  - Sách Truyền Chiêu & TM Route 12: **Sách Truyền Chiêu (Move Tutor Scroll): Liquidation (Thủy Kích)** (Water (Nước) • Vật Lý • Pow 85 • Acc 100% • PP 10) *(kèm nhánh phụ Nhà Điểu Học Route 12 bắt 5 loài Hệ Flying thưởng `TM29` **Roost (Đậu Nghỉ Hồi Máu)** (Flying (Bay) • Trạng Thái • Pow — • Acc ∞ • PP 5) chuẩn 100% `07`!)*
  - Vật phẩm (Chuẩn 16 Poké Ball Season 1 của `03` Mục 3.5B; 6 Apricorn Balls mở rộng như `Lure Ball` mở ở Season 2 Johto): `5× Net Ball (×3.5 tỷ lệ bắt Water/Bug)`, `5× Dive Ball (×3.5 tỷ lệ bắt khi câu cá, lướt sóng hoặc lặn đáy biển)`, `1× Mystic Water`
  - Trang phục Hệ (Slot `Mũ/Đầu` — Tier I chuẩn `03`): **Mặt Nạ Dưỡng Khí Áp Suất Cao (`Abyssal Breather Mask`)** thuộc **Bộ Kình Ngư Triều Dâng (*Tidecaller Diver Regalia* — Hệ Water)** *(Set 2 món: `+18%` bắt Water, `+25%` tốc độ Surf, `+20%` cá hiếm Super Rod)*

#### `SQ-07` — Bóng Ma Cubone & Chuyện Cũ Tháp Lavender
- **Phân loại**: Kinh Điển Kanto — Cốt Truyện Cảm Xúc | **Cấp độ khuyến nghị**: `Lv. 30–34`
- **Địa điểm**: Lavender Town (Nhà Tưởng Niệm Ông Fuji) → Pokémon Tower tầng 5F & 6F
- **Điều kiện mở khóa**: Hoàn thành `MQ-13` (Đã siêu thoát Linh Hồn Marowak và cứu Ông Fuji)
- **NPC giao nhiệm vụ**: Ông Fuji (Lavender Town House of Memories) | **NPC trả nhiệm vụ**: Ông Fuji & Bé Cubone Mồ Côi
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1: Nói chuyện với chú **Cubone** nhỏ đang buồn bã tại Nhà Tưởng Niệm sau sự kiện Tháp Lavender; Ông Fuji kể rằng chiếc **Vòng Cổ Xương Kỷ Vật** của mẹ Cubone vẫn còn thất lạc trên tầng 5F Tháp Ma.
  - Bước 2: Quay lại Pokémon Tower tầng 5F, dùng **Silph Scope** dò tìm 3 luồng ký ức ánh lam và đánh bại một con **Haunter** tinh nghịch đang giữ chiếc vòng cổ kỷ vật.
  - Bước 3: Mang chiếc Vòng Cổ về trao cho Cubone; chứng kiến hoạt cảnh ấm áp khi Cubone cảm nhận được hơi ấm cuối cùng từ mẹ và tìm lại dũng khí.
  - Bước 4: Cubone quyết định đồng hành cùng bạn (**Cubone Lv.30** đặc biệt có IV ATK 31 cầm sẵn **Thick Club** nhân đôi ATK cho dòng Cubone/Marowak!).
- **Dữ liệu Chiến đấu / Loài Trọng tâm — Thử Thách Thu Hồi Kỷ Vật — Haunter Tầng 5F & Hồ Sơ Cubone/Marowak**:

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Haunter** (`#093`)<br>_Kẻ Trộm Kỷ Vật Tầng 5F_ | 33 | Ghost (Ma) / Poison (Độc) | `45/50/45/115/55/95 (BST 405)` | Levitate (Lơ Lửng) | **Shadow Ball (Cầu Bóng Ma)** [Ghost • Đặc Biệt • Pow 80 • Acc 100% • PP 15]<br>**Confuse Ray (Tia Mê Hoặc)** [Ghost • Trạng Thái • Pow — • Acc 100% • PP 10]<br>**Curse (Lời Nguyền)** [Ghost • Trạng Thái • Pow — • Acc ∞ • PP 10]<br>**Night Shade (Ảo Ảnh Đêm Đen)** [Ghost • Đặc Biệt • Pow Biến thiên • Acc 100% • PP 15] | Yếu ×2.0: Ground (Đất), Psychic (Tâm Linh), Ghost (Ma), Dark (Bóng Tối) ; Miễn nhiễm ×0.0: Normal (Thường), Fighting (Giác Đấu)<br>*Chiến thuật:* Levitate miễn nhiễm Ground; đánh nhanh bằng Dark/Ghost/Psychic (×2.0). |
| **Cubone** (`#104`)<br>_Phần thưởng Đồng hành (IV ATK 31)_ | 30 | Ground (Đất) | `50/50/95/40/50/35 (BST 320)` | Rock Head (Đầu Đá)<br>*Cầm:* Thick Club | **Bonemerang (Xương Boomerang)** [Ground • Vật Lý • Pow 50 • Acc 90% • PP 10]<br>**Headbutt (Húc Đầu)** [Normal • Vật Lý • Pow 70 • Acc 100% • PP 15]<br>**Stomping Tantrum (Giậm Đất Cuồng Nộ)** [Ground • Vật Lý • Pow 75 • Acc 100% • PP 10]<br>**Swords Dance (Kiếm Vũ)** [Normal • Trạng Thái • Pow — • Acc ∞ • PP 20] | Yếu ×2.0: Water (Nước), Grass (Cỏ), Ice (Băng) ; Miễn nhiễm ×0.0: Electric (Điện)<br>*Chiến thuật:* Thick Club nhân đôi chỉ số ATK cho Cubone & Marowak; Rock Head chặn sát thương phản hồi từ Double-Edge! |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `3.400` | Pokédollar: `7.500 ₽`
  - Pokémon & Bảo Vật: **Cubone Lv.30 (Kỷ Niệm Lavender — IV ATK 31)** cầm sẵn **1× Thick Club**
  - Sách Truyền Chiêu: **Sách Truyền Chiêu (Move Tutor Scroll): Bulldoze (Ủi Đất)** (Ground (Đất) • Vật Lý • Pow 60 • Acc 100% • PP 20)
  - Trang phục Hệ (Slot `Áo/Giáp` — Tier I chuẩn `03`): **Áo Haori Bóng Đêm Thêu Lửa Ma Trơi (`Wisp-Embroidered Haori`)** thuộc **Bộ Linh Mục U Ảnh (*Phantom Medium Haori* — Hệ Ghost)** + `5× Mảnh Tinh Thể Đất` (**Bộ Du Mục Sa Mạc — Duneshatter Nomad Armor**)

#### `SQ-08` — Nhạc Sáo Đánh Thức Snorlax
- **Phân loại**: Kinh Điển Kanto — Chướng Ngại Vật Thế Giới | **Cấp độ khuyến nghị**: `Lv. 30–34`
- **Địa điểm**: Route 12 (Cầu Biển Nam Lavender) VÀ Route 16 (Cửa Ngõ Tây Celadon)
- **Điều kiện mở khóa**: Hoàn thành `MQ-13` (Sở hữu **Poké Flute**)
- **NPC giao nhiệm vụ**: Tự động kích hoạt khi tiếp cận Snorlax ngủ chặn đường tại Route 12 hoặc Route 16 | **NPC trả nhiệm vụ**: Nhân Viên Giao Thông Đường Bộ (Trạm Kiểm Soát Route 12 hoặc Route 16)
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1: Di chuyển đến 1 trong 2 chốt giao thông trọng yếu bị chú gấu khổng lồ **Snorlax** ngủ say chặn kín lối đi (Route 16 dẫn xuống Đường Xe Đạp Cycling Road; Route 12 dẫn xuống Đường Cầu Biển tới Fuchsia City — mở đường cho `MQ-14`!).
  - Bước 2: Mở Túi Đồ Key Items, thổi khúc nhạc êm dịu bằng **Poké Flute** để đánh thức Snorlax đang nổi cáu vì bị phá giấc ngủ trưa.
  - Bước 3: Chiến đấu và **Thu phục** (khuyến nghị rất mạnh vì Snorlax chỉ xuất hiện cố định 2 lần ngoài tự nhiên, HP 160 / ATK 110 / SpD 110 cực khủng!) hoặc đánh gục để khai thông tuyến đường.
  - Bước 4: Dùng Itemfinder / quét kỹ ngay ô đất chỗ Snorlax vừa nằm để nhặt **Leftovers (Hồi 1/16 Max HP mỗi lượt)** tại cả 2 địa điểm, đồng thời dùng **`BFS-01 Cut`** mở Trạm gác ẩn Route 16 lấy Rương Bí mật **`TM41 Facade`** (khớp 100% `07`!).
  - Bước 5: Báo cáo thông tuyến cho Nhân Viên Giao Thông để nhận thưởng hoàn tất nhiệm vụ (hoàn thành cả 2 vị trí nhận gấp đôi thưởng Nguyên liệu).
- **Dữ liệu Chiến đấu / Loài Trọng tâm — Trận Đánh Thức Gã Khổng Lồ — Snorlax (#143, BST 540)**:

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Snorlax** (`#143`)<br>_Chặn đường Route 12 & Route 16 (Capture Rate: 25)_ | 30 | Normal (Thường) | `160/110/65/65/110/30 (BST 540)` | Thick Fat (Mỡ Dày)<br>*Cầm:* Chesto Berry | **Body Slam (Đè Thân Tê Liệt)** [Normal • Vật Lý • Pow 85 • Acc 100% • PP 15]<br>**Yawn (Ngáp Ru Ngủ)** [Normal • Trạng Thái • Pow — • Acc ∞ • PP 10]<br>**Rest (Ngủ Say Hồi Đầy)** [Psychic • Trạng Thái • Pow — • Acc ∞ • PP 5]<br>**Snore (Ngáy Chấn Động)** [Normal • Đặc Biệt • Pow 50 • Acc 100% • PP 15] | Yếu ×2.0: Fighting (Giác Đấu) ; Miễn nhiễm ×0.0: Ghost (Ma)<br>*Chiến thuật:* Thick Fat giảm 50% sát thương Fire & Ice; hệ Ghost miễn nhiễm Body Slam (Normal) giúp bắt cực an toàn! Chỉ có 1 điểm yếu duy nhất: Fighting (×2.0). |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `3.600` | Pokédollar: `8.000 ₽`
  - Vật phẩm Cực Quý: **2× Leftovers** (1 tại Route 12, 1 tại Route 16) + Mở thông 2 đại lộ về Fuchsia City (`MQ-14`)
  - TM (Rương Bí mật Trạm gác ẩn Route 16 cần `BFS-01 Cut` chuẩn `07`) & Sách Truyền Chiêu: `TM41` **Facade (Hùng Dũng Vượt Nghịch Cảnh)** (Normal (Thường) • Vật Lý • Pow 70 • Acc 100% • PP 20) & **Sách Truyền Chiêu (Move Tutor Scroll): Body Slam (Đè Thân Tê Liệt)** (Normal (Thường) • Vật Lý • Pow 85 • Acc 100% • PP 15)
  - Nguyên liệu Trang phục Hệ (Tier I–II chuẩn `03`): `8× Mảnh Tinh Thể Thường` (chế tạo **Bộ Lữ Khách Nguyên Bản — Wanderer's Classic Attire**)

#### `SQ-09` — Quà Tặng Eevee Trên Sân Thượng Celadon
- **Phân loại**: Kinh Điển Kanto — Báu Vật Tiến Hóa 8 Nhánh | **Cấp độ khuyến nghị**: `Lv. 25–30`
- **Địa điểm**: Celadon City → Chung Cư Celadon Condominiums (Lối Cửa Sau → Sân Thượng 4F)
- **Điều kiện mở khóa**: Đặt chân tới Celadon City
- **NPC giao nhiệm vụ**: Nhà Nghiên Cứu Di Truyền Ẩn Danh (Căn Phòng Sân Thượng Celadon) | **NPC trả nhiệm vụ**: Nhà Nghiên Cứu Di Truyền Ẩn Danh
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1: Đi vòng ra con hẻm nhỏ phía Bắc Chung Cư Celadon Condominiums để tìm cánh cửa hậu dẫn lên cầu thang bí mật phía sau tòa nhà (không đi cửa chính).
  - Bước 2: Leo thẳng lên sân thượng tầng 4F, bước vào căn nhà kính nhỏ đặt bàn thí nghiệm chứa một chiếc Poké Ball phát sáng.
  - Bước 3: Trò chuyện với Nhà Nghiên Cứu Di Truyền về cấu trúc ADN siêu biến hóa của **Eevee** — loài duy nhất có tới **8 hình thái tiến hóa** hoàn chỉnh trong hệ sinh thái Kanto mở rộng (`Vaporeon`, `Jolteon`, `Flareon`, `Espeon`, `Umbreon`, `Leafeon`, `Glaceon`, `Sylveon`).
  - Bước 4: Trả lời đúng 3 câu hỏi ngắn về 3 viên đá tiến hóa cơ bản (Water Stone, Thunder Stone, Fire Stone) để được trao tặng **Eevee Lv.25** (cam kết 3 chỉ số IV ≥ 25) kèm 1 viên Đá Tiến Hóa tự chọn tại chỗ!
- **Dữ liệu Chiến đấu / Loài Trọng tâm — Hồ Sơ Di Truyền Eevee (#133) & 3 Nhánh Tiến Hóa Kanto Cơ Bản**:

| #ID | Pokémon | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại Chuẩn & Ẩn | Tỷ lệ Bắt | Chuỗi Tiến Hóa / Ghi chú |
|---:|---|---|---|---|---:|---|
| `#133` | **Eevee** | Normal (Thường) | `55/55/50/45/65/55 (BST 325)` | Run Away (Chạy Trốn), Adaptability (Thích Nghi), Anticipation (Dự Cảm Nguy Hiểm) [Ẩn] | `45` | Quà tặng Lv.25 miễn phí; 5 nhánh Liên Thế Hệ còn lại (Espeon, Umbreon, Leafeon, Glaceon, Sylveon) được hướng dẫn chi tiết tại `SQ-18`!<br>*Chuỗi gốc:* `eevee -> vaporeon (Item:water-stone) ; eevee -> jolteon (Item:thunder-stone) ; eevee -> flareon (Item:fire-stone) ; eevee -> espeon (Friendship>=160, Time:day) ; eevee -> umbreon (Friendship>=160, Time:night) ; eevee -> leafeon (level-up) ; eevee -> glaceon (level-up) ; eevee -> sylveon (Affection>=2, MoveType:fairy)` |
| `#134` | **Vaporeon** | Water (Nước) | `130/65/60/110/95/65 (BST 525)` | Water Absorb (Hấp Thụ Nước), Hydration (Thủy Hóa Giải Độc) [Ẩn] | `45` | Tiến hóa bằng Water Stone — HP 130 siêu trâu, SpA 110.<br>*Chuỗi gốc:* `eevee -> vaporeon (Item:water-stone) ; eevee -> jolteon (Item:thunder-stone) ; eevee -> flareon (Item:fire-stone) ; eevee -> espeon (Friendship>=160, Time:day) ; eevee -> umbreon (Friendship>=160, Time:night) ; eevee -> leafeon (level-up) ; eevee -> glaceon (level-up) ; eevee -> sylveon (Affection>=2, MoveType:fairy)` |
| `#135` | **Jolteon** | Electric (Điện) | `65/65/60/110/95/130 (BST 525)` | Volt Absorb (Hấp Thụ Điện), Quick Feet (Chân Nhanh) [Ẩn] | `45` | Tiến hóa bằng Thunder Stone — SPE 130 siêu tốc, SpA 110.<br>*Chuỗi gốc:* `eevee -> vaporeon (Item:water-stone) ; eevee -> jolteon (Item:thunder-stone) ; eevee -> flareon (Item:fire-stone) ; eevee -> espeon (Friendship>=160, Time:day) ; eevee -> umbreon (Friendship>=160, Time:night) ; eevee -> leafeon (level-up) ; eevee -> glaceon (level-up) ; eevee -> sylveon (Affection>=2, MoveType:fairy)` |
| `#136` | **Flareon** | Fire (Lửa) | `65/130/60/95/110/65 (BST 525)` | Flash Fire (Hấp Thụ Hỏa), Guts (Ý Chí Thép) [Ẩn] | `45` | Tiến hóa bằng Fire Stone — ATK 130 bùng nổ, SpD 110.<br>*Chuỗi gốc:* `eevee -> vaporeon (Item:water-stone) ; eevee -> jolteon (Item:thunder-stone) ; eevee -> flareon (Item:fire-stone) ; eevee -> espeon (Friendship>=160, Time:day) ; eevee -> umbreon (Friendship>=160, Time:night) ; eevee -> leafeon (level-up) ; eevee -> glaceon (level-up) ; eevee -> sylveon (Affection>=2, MoveType:fairy)` |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `2.500` | Pokédollar: `5.000 ₽`
  - Pokémon Đặc Quyền: **Eevee Lv.25** (IV 3 dòng ≥ 25, có cơ hội mang Nội tại Ẩn `Anticipation`)
  - Vật phẩm Chọn 1: `1× Water Stone` HOẶC `1× Thunder Stone` HOẶC `1× Fire Stone`
  - Trang phục Hệ (Slot `Phụ kiện/Áo choàng` — Tier I chuẩn `03`): **Khăn Choàng Đa Năng & Ba Lô Dã Ngoại (`Versatile Scarf & Explorer Pack`)** thuộc **Bộ Lữ Khách Nguyên Bản (*Wanderer's Classic Attire* — Hệ Normal)** *(Ghép cùng Mũ Khởi Hành `MQ-01` kích hoạt Set 2 món `+15%` bắt Normal & `+15%` EXP Normal!)*

#### `SQ-10` — Thử Thách Võ Đường Saffron — Hitmonlee Hay Hitmonchan
- **Phân loại**: Kinh Điển Kanto — Võ Đài Chọn Nhánh | **Cấp độ khuyến nghị**: `Lv. 34–38`
- **Địa điểm**: Saffron City (Võ Đường Fighting Dojo — Cạnh Saffron Gym)
- **Điều kiện mở khóa**: Hoàn thành `MQ-15` (Đã mở cổng vào Saffron City)
- **NPC giao nhiệm vụ**: Võ Sư Karate Koichi (Saffron Fighting Dojo) | **NPC trả nhiệm vụ**: Võ Sư Karate Koichi
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1: Bước vào **Võ Đường Saffron** nằm sát bên trái Saffron Gym — nơi từng là Hội Quán chính thức trước khi thua cuộc trước sức mạnh tâm linh của Sabrina.
  - Bước 2: Chấp nhận luật tỷ võ liên hoàn không rời khỏi sàn đấu: đánh bại **4 Đệ Tử Đai Đen (Black Belts)** sử dụng dòng **Mankey**, **Primeape**, **Machop**, **Machoke**.
  - Bước 3: Bước lên thảm đấu trung tâm so tài với **Võ Sư Karate Koichi** trong trận đấu kinh điển đối đầu song hùng **Hitmonlee** (Cước Vương Lv.37) và **Hitmonchan** (Quyền Vương Lv.37).
  - Bước 4: Giành chiến thắng vinh quang để được chọn nhận **1 trong 2** quả Poké Ball danh dự đặt trên bục gỗ: **Hitmonlee Lv.25** HOẶC **Hitmonchan Lv.25** *(khớp 100% `01_storyline_canon.md` Mục 6.0; loài còn lại sở hữu qua lai tạo `SQ-17` hoặc GTS!).*
- **Dữ liệu Chiến đấu / Loài Trọng tâm — Trận Tỷ Võ Đỉnh Cao vs Võ Sư Karate Koichi**:

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Hitmonlee** (`#106`)<br>_Cước Vương (ATK 120 / SPE 87)_ | 37 | Fighting (Giác Đấu) | `50/120/53/35/110/87 (BST 455)` | Reckless (Liều Lĩnh) | **High Jump Kick (Phi Cước Nhảy Cao)** [Fighting • Vật Lý • Pow 130 • Acc 90% • PP 10]<br>**Brick Break (Phá Gạch Xuyên Giáp)** [Fighting • Vật Lý • Pow 75 • Acc 100% • PP 15]<br>**Rock Slide (Lở Đá)** [Rock • Vật Lý • Pow 75 • Acc 90% • PP 10]<br>**Bulk Up (Cường Hóa Cơ Bắp)** [Fighting • Trạng Thái • Pow — • Acc ∞ • PP 20] | Yếu ×2.0: Flying (Bay), Psychic (Tâm Linh), Fairy (Tiên)<br>*Chiến thuật:* DEF 53 rất mỏng; hạ nhanh bằng Flying, Psychic, Fairy (×2.0). |
| **Hitmonchan** (`#107`)<br>_Quyền Vương (Iron Fist +20% đòn đấm)_ | 37 | Fighting (Giác Đấu) | `50/105/79/35/110/76 (BST 455)` | Iron Fist (Thiết Quyền)<br>*Cầm:* Black Belt | **Drain Punch (Đấm Hút Sinh Lực)** [Fighting • Vật Lý • Pow 75 • Acc 100% • PP 10]<br>**Fire Punch (Đấm Lửa)** [Fire • Vật Lý • Pow 75 • Acc 100% • PP 15]<br>**Ice Punch (Đấm Băng)** [Ice • Vật Lý • Pow 75 • Acc 100% • PP 15]<br>**Thunder Punch (Đấm Sấm Sét)** [Electric • Vật Lý • Pow 75 • Acc 100% • PP 15] | Yếu ×2.0: Flying (Bay), Psychic (Tâm Linh), Fairy (Tiên)<br>*Chiến thuật:* Cẩn thận 3 đòn đấm nguyên tố khắc chế ngược Flying; dùng Psychic/Fairy tốc độ cao. |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `4.600` | Pokédollar: `10.500 ₽`
  - Pokémon Chọn Nhánh (khớp `01` Mục 6.0): **Hitmonlee Lv.25** (`Reckless`/`Limber`) HOẶC **Hitmonchan Lv.25** (`Iron Fist`/`Keen Eye`)
  - TM (Thưởng Võ Đường Fighting Dojo chuẩn 100% `07`): `TM32` **Drain Punch (Đấm Hút Sinh Lực)** (Fighting (Giác Đấu) • Vật Lý • Pow 75 • Acc 100% • PP 10)
  - Vật phẩm: `1× Black Belt (Tăng +20% sát thương chiêu Fighting)`
  - Trang phục Hệ (Slot `Áo/Giáp` — Tier I chuẩn `03`): **Võ Phục Khâu Sợi Cương Thiết (`Reinforced Martial Gi`)** + `5× Mảnh Tinh Thể Giác Đấu` thuộc **Bộ Võ Sư Cực Đạo (*Grandmaster Dojo Gi* — Hệ Fighting)** *(Set 2 món: `+18%` bắt Fighting, `+20%` EV PvE, `+50%` tốc độ Rock Smash)*

#### `SQ-11` — Giải Cứu Lapras Tại Tập Đoàn Silph Co.
- **Phân loại**: Kinh Điển Kanto — Giải Cứu Đồng Hành Quý | **Cấp độ khuyến nghị**: `Lv. 36–39`
- **Địa điểm**: Saffron City → Silph Co. Tầng 7F (Phòng Cách Ly)
- **Điều kiện mở khóa**: Đang thực hiện hoặc hoàn thành `MQ-16` (Có Card Key)
- **NPC giao nhiệm vụ**: Nhân Viên Phòng Sinh Vật Biển Silph (Silph Co. 7F) | **NPC trả nhiệm vụ**: Nhân Viên Phòng Sinh Vật Biển Silph
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1: Sau khi mở khóa bằng Card Key và đánh bại Rival Blue (Lần 6/8) trong căn phòng biệt lập tại tầng 7F Silph Co., tiến lại nói chuyện với Nhân Viên đang bảo vệ một bình vận chuyển thủy sinh.
  - Bước 2: Nhanh tay chặn đứng 2 tên Đội Vận Chuyển Lậu của Team Rocket định đột nhập cướp chú **Lapras** quý hiếm (loài đang bên bờ tuyệt chủng được Silph nuôi bảo tồn) trước khi chúng dịch chuyển tẩu thoát.
  - Bước 3: Đánh bại nhóm Rocket Buôn Lậu để bảo vệ an toàn phòng thí nghiệm sinh vật biển.
  - Bước 4: Tin tưởng vào lòng dũng cảm và tình yêu thương Pokémon của bạn, nhân viên Silph chính thức trao gửi **Lapras Lv.25** (biết sẵn `Water Pulse`, `Ice Beam`, `Body Slam`, `Confuse Ray`) làm đồng hành trọn đời!
- **Dữ liệu Chiến đấu / Loài Trọng tâm — Trận Chặn Đường Buôn Lậu & Thông Số Quà Tặng Lapras (#131)**:

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Magneton** (`#082`)<br>_Rocket Buôn Lậu #1 (Yếu ×4.0 Ground)_ | 36 | Electric (Điện) / Steel (Thép) | `50/60/95/120/70/70 (BST 465)` | Sturdy (Vững Chắc) | **Thunderbolt (Mười Vạn Vôn)** [Electric • Đặc Biệt • Pow 90 • Acc 100% • PP 15]<br>**Flash Cannon (Pháo Quang Kim)** [Steel • Đặc Biệt • Pow 80 • Acc 100% • PP 10]<br>**Thunder Wave (Sóng Điện Tê Liệt)** [Electric • Trạng Thái • Pow — • Acc 90% • PP 20]<br>**Tri Attack (Tam Hệ Quang Pháo)** [Normal • Đặc Biệt • Pow 80 • Acc 100% • PP 10] | Yếu ×4.0: Ground (Đất) ; Yếu ×2.0: Fire (Lửa), Fighting (Giác Đấu) ; Miễn nhiễm ×0.0: Poison (Độc)<br>*Chiến thuật:* Hạ cực nhanh bằng Earthquake/Dig (×4.0), chú ý Sturdy giữ 1 HP. |
| **Golbat** (`#042`)<br>_Rocket Buôn Lậu #2_ | 36 | Poison (Độc) / Flying (Bay) | `75/80/70/65/75/90 (BST 455)` | Inner Focus (Tập Trung Nội Tâm) | **Wing Attack (Cánh Chém)** [Flying • Vật Lý • Pow 60 • Acc 100% • PP 35]<br>**Cross Poison (Chém Chữ Thập Độc)** [Poison • Vật Lý • Pow 70 • Acc 100% • PP 20]<br>**Bite (Cắn Xé)** [Dark • Vật Lý • Pow 60 • Acc 100% • PP 25]<br>**Confuse Ray (Tia Mê Hoặc)** [Ghost • Trạng Thái • Pow — • Acc 100% • PP 10] | Yếu ×2.0: Electric (Điện), Ice (Băng), Psychic (Tâm Linh), Rock (Đá) ; Miễn nhiễm ×0.0: Ground (Đất)<br>*Chiến thuật:* Yếu ×2.0 Electric, Ice, Psychic, Rock. |
| **Lapras** (`#131`)<br>_Phần thưởng Giải cứu (BST 535 — HP 130!)_ | 25 | Water (Nước) / Ice (Băng) | `130/85/80/85/95/60 (BST 535)` | Water Absorb (Hấp Thụ Nước) | **Water Pulse (Sóng Xung Nước)** [Water • Đặc Biệt • Pow 60 • Acc 100% • PP 20]<br>**Ice Beam (Tia Băng Giá)** [Ice • Đặc Biệt • Pow 90 • Acc 100% • PP 10]<br>**Body Slam (Đè Thân Tê Liệt)** [Normal • Vật Lý • Pow 85 • Acc 100% • PP 15]<br>**Confuse Ray (Tia Mê Hoặc)** [Ghost • Trạng Thái • Pow — • Acc 100% • PP 10] | Yếu ×2.0: Grass (Cỏ), Electric (Điện), Fighting (Giác Đấu), Rock (Đá)<br>*Chiến thuật:* Đồng hành hoàn hảo cho kỹ năng địa hình BFS-05 Surf với hình ảnh cưỡi Lapras độc quyền trên mặt biển! |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `4.200` | Pokédollar: `9.000 ₽`
  - Pokémon Độc Quyền: **Lapras Lv.25** (Water Absorb / Shell Armor, IV HP & SpA ≥ 26)
  - Ngoại hình Cưỡi Biển: **Yên Cưỡi Lapras Cổ Điển (Lapras Surf Mount Skin — tăng tốc bơi trên biển với `BFS-05 Surf`)**
  - Nguyên liệu Trang phục Hệ (Tier I–II chuẩn `03`): `6× Mảnh Tinh Thể Băng` (**Bộ Hộ Vệ Băng Hà — Glacier Warden Parka**) + `6× Mảnh Tinh Thể Nước` (**Bộ Kình Ngư Triều Dâng — Tidecaller Diver Regalia**)

#### `SQ-12` — Tìm Răng Vàng Cho Quản Lý Safari Zone
- **Phân loại**: Kinh Điển Kanto — Mở Khóa Buddy Field Skill | **Cấp độ khuyến nghị**: `Lv. 34–40`
- **Địa điểm**: Safari Zone (Area 3 West) → Nhà Quản Lý Safari (Fuchsia City)
- **Điều kiện mở khóa**: Đặt chân tới Fuchsia City (Song hành với `MQ-14` & có Rainbow Badge từ `MQ-12`)
- **NPC giao nhiệm vụ**: Quản Lý Safari Zone (Fuchsia City — Nói ngọng không rõ chữ vì mất răng giả) | **NPC trả nhiệm vụ**: Quản Lý Safari Zone
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1: Ghé thăm ngôi nhà phía Đông Pokémon Center Fuchsia City; gặp Quản Lý Safari Zone đang nói ngọng nghịu vì đánh rơi bộ **Răng Vàng (Gold Teeth)** trong lúc tuần tra Khu Bảo Tồn.
  - Bước 2: Mua vé vào Safari Zone, men theo lộ trình tiết kiệm bước chân nhất (`Center → Area 1 East → Area 2 North → Area 3 West`) và tranh thủ bắt các loài cực hiếm của Safari như **Kangaskhan**, **Tauros**, **Chansey**, **Scyther**.
  - Bước 3: Nhặt bộ **Gold Teeth** lấp lánh ngay trên bãi đất phía Đông trước cửa Ngôi Nhà Bí Mật (Secret House) tại Area 3.
  - Bước 4: Quay về Fuchsia City trao trả Gold Teeth cho Quản Lý; ông lắp răng vào, nói năng rành mạch trở lại và cảm tạ bạn bằng **Thiết Bị Đẩy Đá (`BFS-06 Strength`)** cùng **`TM30 Toxic`** (khớp 100% `07`!), đồng thời cho phép đẩy tảng đá trong nhà nhặt **Rare Candy**!
- **Dữ liệu Chiến đấu / Loài Trọng tâm — Quần Thể Hiếm Safari Zone Area 3 — Kangaskhan, Tauros, Chansey**:

| #ID | Pokémon | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại Chuẩn & Ẩn | Tỷ lệ Bắt | Chuỗi Tiến Hóa / Ghi chú |
|---:|---|---|---|---|---:|---|
| `#115` | **Kangaskhan** | Normal (Thường) | `105/95/80/40/80/90 (BST 490)` | Early Bird (Thức Sớm), Scrappy (Gan Góc), Inner Focus (Tập Trung Nội Tâm) [Ẩn] | `45` | HP 105, ATK 95, SPE 90 — rất hiếm tại Area 1 & Area 3.<br>*Chuỗi gốc:* `kangaskhan` |
| `#128` | **Tauros** | Normal (Thường) | `75/100/95/40/70/110 (BST 490)` | Intimidate (Uy Hiếp), Anger Point (Bùng Nổ Phẫn Nộ), Sheer Force (Thuần Lực) [Ẩn] | `45` | ATK 100, SPE 110 — chiến binh Hệ Normal cổ điển cực mạnh với Intimidate/Sheer Force.<br>*Chuỗi gốc:* `tauros` |
| `#113` | **Chansey** | Normal (Thường) | `250/5/5/35/105/50 (BST 450)` | Natural Cure (Hồi Phục Tự Nhiên), Serene Grace (Ân Huệ Thanh Thản), Healer (Trị Liệu) [Ẩn] | `30` | HP 250 khủng nhất Kanto — thường mang theo Lucky Egg (+50% EXP) với tỷ lệ hiếm!<br>*Chuỗi gốc:* `happiny -> chansey (Hold:oval-stone, Time:day) -> blissey (Friendship>=160)` |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `4.800` | Pokédollar: `11.000 ₽`
  - Kỹ năng Địa hình (khớp `07` Phần 3): Mở khóa **`BFS-06 Strength (Đẩy Đá)`** — Chiêu liên kết: `Strength` [Normal • Vật Lý • Pow 80 • Acc 100% • PP 15]
  - TM (Thưởng Quản giáo Safari Fuchsia chuẩn 100% `07`) & Sách Truyền Chiêu: `TM30` **Toxic (Kịch Độc)** (Poison (Độc) • Trạng Thái • Pow — • Acc 90% • PP 10), **Sách Truyền Chiêu (Move Tutor Scroll): Stomping Tantrum (Giậm Đất Cuồng Nộ)** (Ground (Đất) • Vật Lý • Pow 75 • Acc 100% • PP 10) *(và chỉ điểm Rương Đầm Lầy Phía Tây Safari cần `BFS-05 Surf` lấy `TM46` **Poison Jab (Đâm Độc)** (Poison (Độc) • Vật Lý • Pow 80 • Acc 100% • PP 20))*
  - Vật phẩm: `1× Rare Candy (Sau tảng đá nhà Quản Lý)`, `1× Lucky Punch`, `10× Safari Token`
  - Trang phục Hệ (Slot `Mũ/Đầu` — Tier I chuẩn `03`): **Khăn Trùm Chống Cát & Kính Bão Sa Mạc (`Sandstorm Turban & Dune Goggles`)** thuộc **Bộ Du Mục Sa Mạc (*Duneshatter Nomad Armor* — Hệ Ground)**

#### `SQ-13` — Phục Sinh Hóa Thạch Cổ Đại — Omanyte, Kabuto & Aerodactyl
- **Phân loại**: Kinh Điển Kanto — Khảo Cổ Học & Khai Quật | **Cấp độ khuyến nghị**: `Lv. 40–45`
- **Địa điểm**: Pewter Museum (Cửa Phụ Bên Phải) → Cinnabar Island Pokémon Lab (Phòng 3) → Mt. Moon Tầng Khai Quật
- **Điều kiện mở khóa**: Sở hữu Helix/Dome Fossil từ `SQ-02`, có `BFS-01 Cut` & đặt chân tới Cinnabar Island (`MQ-18`)
- **NPC giao nhiệm vụ**: Tiến Sĩ Phục Sinh Hóa Thạch (Phòng 3 — Cinnabar Pokémon Lab) | **NPC trả nhiệm vụ**: Tiến Sĩ Phục Sinh Hóa Thạch (Cinnabar Lab)
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1: Quay lại Pewter City, dùng **`BFS-01 Cut`** chặt cây bên phải Bảo Tàng Khoa Học Pewter để vào cửa hậu, trò chuyện với Nhà Khoa Học nhận bảo vật **Hổ Phách Cổ (Old Amber)** chứa ADN của **Aerodactyl**.
  - Bước 2: Di chuyển sang **Cinnabar Island Pokémon Lab** (Phòng số 3 trong cùng); giao **Helix Fossil / Dome Fossil** (từ `SQ-02`) và **Old Amber** cho Tiến Sĩ để đưa vào Máy Tái Tạo Gen Cổ Sinh.
  - Bước 3: Hoàn thành nhiệm vụ phụ trợ kiểm tra năng lượng máy (chờ 10 phút thực tế hoặc đánh thắng 3 trận ngoài bãi biển Cinnabar để nạp điện năng), sau đó quay lại nhận **Omanyte / Kabuto Lv.30** và **Aerodactyl Lv.30** sống động!
  - Bước 4 (Cơ chế Hoàn Thiện Pokédex MMORPG): Nhận **Cuốc Địa Chất Cinnabar** từ Tiến Sĩ, quay lại tầng sâu Mt. Moon dùng **`BFS-03 Rock Smash`** đập các khối đá phát sáng (tỷ lệ rơi 15% mỗi ngày) để tìm nốt khối Hóa Thạch chưa chọn ở `SQ-02` và mở khóa điểm Co-op Raid 4★ Sào Huyệt Tyranitar & Rhyperior (rơi **`TM53 Stealth Rock`** khớp `07`!).
- **Dữ liệu Chiến đấu / Loài Trọng tâm — Bộ Ba Hóa Thạch Tiền Sử Kanto — Omanyte/Omastar, Kabuto/Kabutops & Aerodactyl**:

| #ID | Pokémon | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại Chuẩn & Ẩn | Tỷ lệ Bắt | Chuỗi Tiến Hóa / Ghi chú |
|---:|---|---|---|---|---:|---|
| `#138` | **Omanyte** | Rock (Đá) / Water (Nước) | `35/40/100/90/55/35 (BST 355)` | Swift Swim (Bơi Thần Tốc), Shell Armor (Giáp Vỏ Cứng), Weak Armor (Giáp Nứt Tăng Tốc) [Ẩn] | `45` | Phục sinh từ Helix Fossil — tiến hóa thành Omastar ở Lv.40.<br>*Chuỗi gốc:* `omanyte -> omastar (Lv.40)` |
| `#139` | **Omastar** | Rock (Đá) / Water (Nước) | `70/60/125/115/70/55 (BST 495)` | Swift Swim (Bơi Thần Tốc), Shell Armor (Giáp Vỏ Cứng), Weak Armor (Giáp Nứt Tăng Tốc) [Ẩn] | `45` | SpA 115, DEF 125 — cực mạnh với Shell Smash + Surf/Ice Beam; yếu ×4.0 Grass.<br>*Chuỗi gốc:* `omanyte -> omastar (Lv.40)` |
| `#140` | **Kabuto** | Rock (Đá) / Water (Nước) | `30/80/90/55/45/55 (BST 355)` | Swift Swim (Bơi Thần Tốc), Battle Armor (Giáp Chiến Đấu), Weak Armor (Giáp Nứt Tăng Tốc) [Ẩn] | `45` | Phục sinh từ Dome Fossil — tiến hóa thành Kabutops ở Lv.40.<br>*Chuỗi gốc:* `kabuto -> kabutops (Lv.40)` |
| `#141` | **Kabutops** | Rock (Đá) / Water (Nước) | `60/115/105/65/70/80 (BST 495)` | Swift Swim (Bơi Thần Tốc), Battle Armor (Giáp Chiến Đấu), Weak Armor (Giáp Nứt Tăng Tốc) [Ẩn] | `45` | ATK 115, DEF 105, SPE 80 — sát thủ dưới mưa (Swift Swim); yếu ×4.0 Grass.<br>*Chuỗi gốc:* `kabuto -> kabutops (Lv.40)` |
| `#142` | **Aerodactyl** | Rock (Đá) / Flying (Bay) | `80/105/65/60/75/130 (BST 515)` | Rock Head (Đầu Đá), Pressure (Áp Lực), Unnerve (Gây Căng Thẳng) [Ẩn] | `45` | Phục sinh từ Old Amber — SPE 130 siêu thanh, ATK 105, BST 515!<br>*Chuỗi gốc:* `aerodactyl` |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `5.500` | Pokédollar: `13.000 ₽`
  - Pokémon Phục Sinh: **Omanyte Lv.30**, **Kabuto Lv.30** (sau khi khai quật đủ), và **Aerodactyl Lv.30** (IV tốc độ ≥ 28)
  - TM (Mở khóa Co-op Raid 4★ Sào Huyệt Tyranitar & Rhyperior Mt. Moon Post-game chuẩn `07`): `TM53` **Stealth Rock (Đá Ngầm)** (Rock (Đá) • Trạng Thái • Pow — • Acc ∞ • PP 20)
  - Vật phẩm: `1× Hard Stone`, `1× Cuốc Địa Chất Khai Quật Hóa Thạch`
  - Trang phục Hệ (Slot `Phụ kiện/Áo choàng` — Tier I–II chuẩn `03`): **Ba Lô Khoan Khai Thác & Đai Búa Địa Chất (`Geo-Hammer Belt & Ore Pack`)** thuộc **Bộ Thợ Mỏ Cự Thạch (*Monolith Excavator Suit* — Hệ Rock)** *(Ghép cùng Mũ Bảo Hộ `MQ-04` kích hoạt Set 2 món `+18%` bắt Rock & `+30%` sản lượng khoáng thạch/Hóa thạch!)*

#### `SQ-14` — Nhà Máy Điện Bỏ Hoang & Bí Mật Zapdos
- **Phân loại**: Kinh Điển Kanto — Thu Phục Huyền Điểu #1 | **Cấp độ khuyến nghị**: `Lv. 48–54`
- **Địa điểm**: Route 10 (Đường Sông Bằng `BFS-05 Surf`) → Nhà Máy Điện Bỏ Hoang (Power Plant)
- **Điều kiện mở khóa**: Hoàn thành `MQ-14` (Có `BFS-05 Surf`) và đạt cấp Đội hình khuyến nghị Lv.48+
- **NPC giao nhiệm vụ**: Kỹ Sư Điện Lực Kanto (Pokémon Center Route 10) | **NPC trả nhiệm vụ**: Kỹ Sư Điện Lực Kanto
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1: Từ bãi cỏ phía Bắc Rock Tunnel trên Route 10, kích hoạt **`BFS-05 Surf`** xuôi theo dòng sông uốn lượn về phía Nam để đặt chân tới **Nhà Máy Điện Bỏ Hoang (Power Plant)** đang phát ra từ trường bất thường.
  - Bước 2: Xâm nhập nhà máy, cảnh giác các quả Poké Ball giả trên sàn (chính là **Voltorb** và **Electrode** ngụy trang — đánh bại hoặc thu phục để thu thập **Thunder Stone**, **Sách Truyền Chiêu `Thunder`**, **Max Potion**).
  - Bước 3: Khởi động lại **3 Cầu Dao Cách Ly Quá Tải** bị bảo vệ bởi Alpha **Electrode** & **Magneton** để hạ lớp màng chắn tĩnh điện tại Phòng Tua-bin Chính.
  - Bước 4: Tiến vào sảnh tua-bin phía Tây Bắc, đối mặt **Chim Sấm Sét Huyền Thoại — Zapdos (#145, Lv.50)** với tỷ lệ bắt cực thấp (`Capture Rate: 3`); chuẩn bị sẵn Pokémon Hệ `Ground` (miễn nhiễm chiêu Electric của Zapdos, chú ý né `Drill Peck`!) và nhiều Ultra/Dusk/Timer Ball để thu phục.
  - Bước 5: Báo cáo ổn định lưới điện cho Kỹ Sư Route 10 để nhận **`TM34 Flash Cannon`** (khớp 100% `07`!), mở từ trường tiến hóa `Magneton → Magnezone` và mở quyền tham chiến Raid 4P Zapdos (`WE-02`).
- **Dữ liệu Chiến đấu / Loài Trọng tâm — Trận Thu Phục Chim Sấm Sét Huyền Thoại — Zapdos (#145) & Vệ Binh Tua-bin**:

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Electrode** (`#101`)<br>_Alpha Canh Cầu Dao (SPE 150!)_ | 47 | Electric (Điện) | `60/50/70/80/80/150 (BST 490)` | Aftermath (Hậu Quả Nổ) [Ẩn] | **Discharge (Phóng Điện Lan)** [Electric • Đặc Biệt • Pow 80 • Acc 100% • PP 15]<br>**Explosion (Đại Nổ)** [Normal • Vật Lý • Pow 250 • Acc 100% • PP 5]<br>**Light Screen (Màn Chắn Ánh Sáng)** [Psychic • Trạng Thái • Pow — • Acc ∞ • PP 30]<br>**Foul Play (Chơi Xấu Phản Lực)** [Dark • Vật Lý • Pow 95 • Acc 100% • PP 15] | Yếu ×2.0: Ground (Đất)<br>*Chiến thuật:* Cẩn thận Aftermath gây 1/4 Max HP nếu hạ bằng đòn tiếp xúc, và Explosion! Mang Damp (Poliwrath/Golduck) sẽ khóa hoàn toàn Explosion. |
| **Zapdos** (`#145`)<br>_Huyền Thoại Kanto (Capture Rate: 3 • BST 580)_ | 50 | Electric (Điện) / Flying (Bay) | `90/90/85/125/90/100 (BST 580)` | Pressure (Áp Lực) | **Thunderbolt (Mười Vạn Vôn)** [Electric • Đặc Biệt • Pow 90 • Acc 100% • PP 15]<br>**Drill Peck (Mỏ Khoan Xoáy)** [Flying • Vật Lý • Pow 80 • Acc 100% • PP 20]<br>**Agility (Linh Hoạt Cao Tốc)** [Psychic • Trạng Thái • Pow — • Acc ∞ • PP 30]<br>**Roost (Đậu Nghỉ Hồi Máu)** [Flying • Trạng Thái • Pow — • Acc ∞ • PP 5] | Yếu ×2.0: Ice (Băng), Rock (Đá) ; Miễn nhiễm ×0.0: Ground (Đất)<br>*Chiến thuật:* Electric/Flying chỉ có ĐÚNG 2 điểm yếu: Ice và Rock (×2.0), miễn nhiễm Ground (×0.0)! Lưu ý khi Zapdos dùng Roost sẽ tạm mất hệ Flying trong lượt đó. |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `8.500` | Pokédollar: `20.000 ₽`
  - Cơ hội Thu phục Huyền Thoại: **Zapdos (#145)** Lv.50 (Tối thiểu 3 chỉ số IV 31 hoàn hảo!)
  - TM (Thưởng Khôi phục Nhà máy Điện Power Plant chuẩn 100% `07`) & Sách Truyền Chiêu: `TM34` **Flash Cannon (Pháo Quang Kim)** (Steel (Thép) • Đặc Biệt • Pow 80 • Acc 100% • PP 10) & **Sách Truyền Chiêu (Move Tutor Scroll): Thunder (Sấm Sét Trời Giáng)** (Electric (Điện) • Đặc Biệt • Pow 110 • Acc 70% • PP 10)
  - Vật phẩm: `1× Electirizer (Tiến hóa Electabuzz → Electivire)`, `2× Thunder Stone`, `5× Ultra Ball`
  - Trang phục Hệ (Slot `Phụ kiện/Áo choàng` — Tier II chuẩn `03`): **Cuộn Cảm Tesla Sau Lưng (`Back-Mounted Mini Tesla Coil`)** thuộc **Bộ Kỹ Sư Xung Điện (*Voltstrike Engineer Rig* — Hệ Electric)** *(Ghép cùng Tai Nghe `MQ-09` kích hoạt Set 2 món `+18%` bắt Electric & `+20%` tốc độ chạy/xe đạp điện!)*

#### `SQ-15` — Đường Hầm Diglett, Kỹ Năng Flash & Tiện Ích Thoát Hang Dig
- **Phân loại**: Kinh Điển Kanto — Mở Khóa Buddy Field Skill | **Cấp độ khuyến nghị**: `Lv. 19–24`
- **Địa điểm**: Route 11 ↔ Diglett's Cave ↔ Route 2 (Đông Viridian Forest)
- **Điều kiện mở khóa**: Hoàn thành `MQ-08` (Có `BFS-01 Cut` & Boulder Badge từ `MQ-04`) & Đã đăng ký tối thiểu **10 loài Pokédex**
- **NPC giao nhiệm vụ**: Trợ Lý Giáo Sư Oak (Trạm Nghiên Cứu Đông Route 2) | **NPC trả nhiệm vụ**: Trợ Lý Giáo Sư Oak
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1: Đi sang phía Đông Vermilion City tiến vào cửa Nam **Đường Hầm Diglett (Diglett's Cave)** — con đường ngầm độc đáo nối thẳng sang khu vực bị cây chắn phía Đông Route 2.
  - Bước 2: Băng qua đường hầm dài đầy **Diglett** Lv.15–22 và **Dugtrio** hoang dã Lv.29–31; cảnh giác nội tại **`Arena Trap`** khóa không cho chạy trốn hoặc đổi Pokémon (đặt Pokémon Hệ `Flying` lên đầu đội hình để miễn nhiễm!).
  - Bước 3: Bắt tối thiểu 1 chú Diglett hoặc Dugtrio (trợ thủ khắc chế hoàn hảo Gym Lt. Surge tại `MQ-09`!), kích hoạt **Tiện ích Thoát Hang & Đào Tường Đất của chiêu `Dig`** (học từ Sách Truyền Chiêu #15 tại `MQ-06` — tách hoàn toàn khỏi 8 mã `BFS` chính thức theo `01` Mục 1.5 & `07` Phần 3; kết hợp `BFS-03 Rock Smash` đào tường nứt Khoang Ngầm Hang Diglett lấy Rương Bí mật **`TM44 Earth Power`**!).
  - Bước 4: Trồi lên cửa Bắc tại Route 2, dùng **`BFS-01 Cut`** chặt hàng rào cây đi xuống trạm gác Route 2, trình Pokédex đạt ≥ 10 loài cho Trợ Lý Giáo Sư Oak để nhận **Đèn Chiếu Sáng Hang Động (`BFS-02 Flash`)** phục vụ hành trình vượt Rock Tunnel (`MQ-10`).
- **Dữ liệu Chiến đấu / Loài Trọng tâm — Cư Dân Đường Hầm — Diglett (#050) & Dugtrio (#051)**:

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Diglett** (`#050`)<br>_Hoang dã phổ biến (SPE 95)_ | 20 | Ground (Đất) | `10/55/25/35/45/95 (BST 265)` | Arena Trap (Bẫy Đấu Trường) | **Dig (Đào Hang)** [Ground • Vật Lý • Pow 80 • Acc 100% • PP 10]<br>**Bulldoze (Ủi Đất)** [Ground • Vật Lý • Pow 60 • Acc 100% • PP 20]<br>**Sucker Punch (Đánh Úp Tức Thì)** [Dark • Vật Lý • Pow 70 • Acc 100% • PP 5]<br>**Sand Attack (Tung Cát)** [Ground • Trạng Thái • Pow — • Acc 100% • PP 15] | Yếu ×2.0: Water (Nước), Grass (Cỏ), Ice (Băng) ; Miễn nhiễm ×0.0: Electric (Điện)<br>*Chiến thuật:* HP 10 thấp nhất game; 1 đòn Water/Grass/Ice hạ ngay lập tức. |
| **Dugtrio** (`#051`)<br>_Hiếm xuất hiện Lv.29–31 (SPE 120!)_ | 30 | Ground (Đất) | `35/100/50/50/70/120 (BST 425)` | Arena Trap (Bẫy Đấu Trường) | **Earthquake (Động Đất)** [Ground • Vật Lý • Pow 100 • Acc 100% • PP 10]<br>**Slash (Chém Mạnh)** [Normal • Vật Lý • Pow 70 • Acc 100% • PP 20]<br>**Dig (Đào Hang)** [Ground • Vật Lý • Pow 80 • Acc 100% • PP 10]<br>**Sucker Punch (Đánh Úp Tức Thì)** [Dark • Vật Lý • Pow 70 • Acc 100% • PP 5] | Yếu ×2.0: Water (Nước), Grass (Cỏ), Ice (Băng) ; Miễn nhiễm ×0.0: Electric (Điện)<br>*Chiến thuật:* Tuyệt vời để thu phục sớm trước Gym #3 Vermilion! |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `2.100` | Pokédollar: `4.500 ₽`
  - Kỹ năng Địa hình #1 (Mốc 10 loài Trợ lý Oak Route 2 chuẩn `01` & `07`): Mở khóa **`BFS-02 Flash (Chiếu Sáng Hang Động)`** — Chiêu liên kết: `Flash` [Normal • Trạng Thái • Pow — • Acc 100% • PP 20]
  - Tiện Ích Hang Động & Rương Bí Mật: Kích hoạt **Tiện ích Đào Tường Đất của `Dig`** (Sách Truyền Chiêu #15 từ `MQ-06`, tách hoàn toàn khỏi `BFS-08 Dive & Whirlpool` khớp `01` Mục 1.5 & `07` Phần 3) mở Rương Khoang Ngầm Hang Diglett chứa `TM44` **Earth Power (Địa Lực Phun Trào)** (Ground (Đất) • Đặc Biệt • Pow 90 • Acc 100% • PP 10)
  - Vật phẩm: `5× Great Ball`, `3× Repel`, `1× Soft Sand (+20% sát thương Ground)`
  - Nguyên liệu Trang phục Hệ (Tier I chuẩn `03`): `6× Mảnh Tinh Thể Đất & Điện` (chế tạo **Bộ Du Mục Sa Mạc — Duneshatter Nomad Armor** & **Bộ Kỹ Sư Xung Điện — Voltstrike Engineer Rig**)

#### `SQ-16` — Chuỗi 5 Nhiệm Vụ Giao Dịch NPC Kinh Điển Kanto
- **Phân loại**: Kinh Điển Kanto — Chuỗi 5 Giao Dịch NPC | **Cấp độ khuyến nghị**: `Lv. 15 → Lv. 42`
- **Địa điểm**: Route 2 | Cerulean City | Vermilion City | Route 18 Gate | Route 5/11 Underground Gate
- **Điều kiện mở khóa**: Bắt được Pokémon yêu cầu tương ứng tại từng khu vực
- **NPC giao nhiệm vụ**: 5 Nhà Sưu Tầm NPC tại 5 địa điểm kinh điển Kanto | **NPC trả nhiệm vụ**: Chủ Tịch Hiệp Hội Trao Đổi (Saffron City Trade Hub — Nhận thưởng tổng kết sau khi hoàn tất đủ 5/5)
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1 (Trade #1 — Route 2 House, phía Nam cửa hang Diglett): Đổi **1 Abra** lấy **Mr. Mime** (Biệt danh: *Mimien*, Lv.20, Hệ `Psychic / Fairy`, cầm `Light Clay`, nhận thưởng **×1.5 EXP Giao Dịch** vĩnh viễn!).
  - Bước 2 (Trade #2 — Nhà phía Tây Pokémon Center Cerulean City): Đổi **1 Poliwhirl** lấy **Jynx** (Biệt danh: *Zynx*, Lv.25, Hệ `Ice / Psychic`, cầm `Never-Melt Ice`, SpA 115 cực mạnh giữa game!).
  - Bước 3 (Trade #3 — Nhà gần Pokémon Fan Club Vermilion City): Đổi **1 Spearow** lấy **Farfetch'd** (Biệt danh: *Ch'ding*, Lv.20, Hệ `Normal / Flying`, cầm vật phẩm độc quyền **Leek / Stick** tăng +2 bậc tỷ lệ chí mạng!).
  - Bước 4 (Trade #4 — Tầng 2 Trạm Kiểm Soát Route 18 gần Fuchsia): Đổi **1 Golduck** (hoặc **Slowbro**) lấy **Lickitung** (Biệt danh: *Marc*, Lv.35, Hệ `Normal`, cầm `Sitrus Berry`, biết sẵn `Body Slam` & `Knock Off`).
  - Bước 5 (Trade #5 — Tầng 2 Trạm Kiểm Soát Route 11 hoặc Route 5): Đổi **1 Nidoran♂** lấy **Nidoran♀** (Biệt danh: *Ms. Nido*, Lv.18, IV HP/DEF 28) — hoặc đổi ngược **Nidoran♀ → Nidoran♂** (*Mr. Nido*) tùy giới tính bạn nộp! Hoàn tất đủ 5/5 về Saffron Trade Hub nhận chứng nhận & mảnh Bộ Nguyệt Hoa Yêu Tinh.
- **Dữ liệu Chiến đấu / Loài Trọng tâm — Bảng Chỉ Số Chuẩn Cả 5 Pokémon Nhận Từ Trade NPC Kinh Điển**:

| #ID | Pokémon | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại Chuẩn & Ẩn | Tỷ lệ Bắt | Chuỗi Tiến Hóa / Ghi chú |
|---:|---|---|---|---|---:|---|
| `#122` | **Mr. Mime** | Psychic (Tâm Linh) / Fairy (Tiên) | `40/45/65/100/120/90 (BST 460)` | Soundproof (Cách Âm), Filter (Bộ Lọc Giảm Thương), Technician (Kỹ Thuật Viên) [Ẩn] | `45` | Trade #1 (Đổi Abra tại Route 2) — Biệt danh 'Mimien', SpD 120, SpA 100, Hệ Psychic/Fairy.<br>*Chuỗi gốc:* `mime-jr -> mr-mime (Move:mimic) -> mr-rime (Lv.42)` |
| `#124` | **Jynx** | Ice (Băng) / Psychic (Tâm Linh) | `65/50/35/115/95/95 (BST 455)` | Oblivious (Vô Tư), Forewarn (Tiên Tri Đòn), Dry Skin (Da Khô) [Ẩn] | `45` | Trade #2 (Đổi Poliwhirl tại Cerulean) — Biệt danh 'Zynx', SpA 115, SPE 95, rất mạnh khắc Lance sau này!<br>*Chuỗi gốc:* `smoochum -> jynx (Lv.30)` |
| `#083` | **Farfetch'd** | Normal (Thường) / Flying (Bay) | `52/90/55/58/62/60 (BST 377)` | Keen Eye (Mắt Tinh), Inner Focus (Tập Trung Nội Tâm), Defiant (Bất Khuất) [Ẩn] | `45` | Trade #3 (Đổi Spearow tại Vermilion) — Biệt danh 'Ch'ding', cầm Leek (+2 bậc Crit), cực hợp làm Buddy Cut/Fly.<br>*Chuỗi gốc:* `farfetchd -> sirfetchd (three-critical-hits)` |
| `#108` | **Lickitung** | Normal (Thường) | `90/55/75/60/75/30 (BST 385)` | Own Tempo (Nhịp Điệu Riêng), Oblivious (Vô Tư), Cloud Nine (Trời Quang) [Ẩn] | `45` | Trade #4 (Đổi Golduck tại Route 18) — Biệt danh 'Marc', HP 90 bền bỉ, bộ chiêu học đa dạng.<br>*Chuỗi gốc:* `lickitung -> lickilicky (Move:rollout)` |
| `#029` | **Nidoran♀** | Poison (Độc) | `55/47/52/40/40/41 (BST 275)` | Poison Point (Gai Độc), Rivalry (Cạnh Tranh), Hustle (Hấp Tấp) [Ẩn] | `235` | Trade #5A (Đổi Nidoran♂ tại Route 11) — Tiến hóa thành Nidoqueen (Poison/Ground).<br>*Chuỗi gốc:* `nidoran-f -> nidorina (Lv.16) -> nidoqueen (Item:moon-stone)` |
| `#032` | **Nidoran♂** | Poison (Độc) | `46/57/40/40/40/50 (BST 273)` | Poison Point (Gai Độc), Rivalry (Cạnh Tranh), Hustle (Hấp Tấp) [Ẩn] | `235` | Trade #5B (Đổi Nidoran♀ tại Route 5) — Tiến hóa thành Nidoking (Poison/Ground).<br>*Chuỗi gốc:* `nidoran-m -> nidorino (Lv.16) -> nidoking (Item:moon-stone)` |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `5.000` (1.000/trade) | Pokédollar: `15.000 ₽`
  - 5 Pokémon Giao Dịch Độc Quyền nhận **×1.5 EXP Chiến Đấu** vĩnh viễn + Vật phẩm cầm hiếm đi kèm
  - TM (Bản thưởng từ danh mục Bách hóa Celadon chuẩn `07`): `TM11` **Light Screen (Màn Chắn Ánh Sáng)** (Psychic (Tâm Linh) • Trạng Thái • Pow — • Acc ∞ • PP 30) và `TM12` **Reflect (Tường Phản Vật Lý)** (Psychic (Tâm Linh) • Trạng Thái • Pow — • Acc ∞ • PP 20)
  - Trang phục Hệ (Slot `Mũ/Đầu` — Tier I chuẩn `03`): **Vòng Hoa Ánh Trăng Rung Chuông (`Moonpetal Tiara`)** thuộc **Bộ Nguyệt Hoa Yêu Tinh (*Moonblossom Enchanter Attire* — Hệ Fairy)** + Đặc quyền Thương nhân giảm `20%` phí GTS

#### `SQ-17` — Trang Trại Lai Tạo & Nghệ Thuật Ấp Trứng (Daycare)
- **Phân loại**: Kinh Điển Kanto — Hệ Thống Lai Tạo MMORPG | **Cấp độ khuyến nghị**: `Lv. 25 → Lv. 60 (2 Giai đoạn)`
- **Địa điểm**: Route 5 Daycare (Giai đoạn 1: Gửi 1 con) → Four Island Daycare (Giai đoạn 2: Lai tạo Cặp đôi)
- **Điều kiện mở khóa**: Giai đoạn 1: Tới Route 5 | Giai đoạn 2: Hoàn thành `MQ-27` (Tới Four Island)
- **NPC giao nhiệm vụ**: Ông Bà Chủ Trang Trại Daycare (Route 5 & Four Island) | **NPC trả nhiệm vụ**: Bà Chủ Trang Trại Lai Tạo (Four Island)
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1 (Giai đoạn 1 — Route 5): Gửi 1 Pokémon bất kỳ vào Daycare Route 5 để huấn luyện tăng EXP tự động theo số bước đi của bạn; nhận lại sau khi tăng tối thiểu 3 cấp để mở hướng dẫn cơ chế Nhóm Trứng (Egg Groups).
  - Bước 2 (Giai đoạn 2 — Four Island): Khi mở khóa Four Island, gửi **1 Cặp Pokémon tương thích** (1 Đực + 1 Cái cùng Nhóm Trứng, HOẶC 1 Pokémon bất kỳ + **Ditto** bắt từ Hang Cerulean / Route 14–15) vào Daycare Đảo Bốn.
  - Bước 3: Nhận **Quả Trứng Pokémon (Pokémon Egg)** đầu tiên từ Ông Chủ đứng ngoài hàng rào; đặt một Pokémon có Nội tại **`Flame Body`** (như **Magmar**, **Magmortar**, hoặc **Moltres**) trong đội hình để **giảm 50% số bước chân cần thiết** khi ấp trứng!
  - Bước 4: Ấp nở thành công quả trứng đầu tiên (kèm trải nghiệm cơ chế **Everstone** giữ nguyên Tính Cách Nature 100%, và **Destiny Knot** di truyền 5/6 chỉ số IV từ bố mẹ!), trình báo lại Bà Chủ để nhận bộ công cụ Lai Tạo Chuyên Nghiệp.
- **Dữ liệu Chiến đấu / Loài Trọng tâm — Bộ Ba Trợ Thủ Lai Tạo & Ấp Trứng Chuẩn — Ditto, Magmar & Blissey**:

| #ID | Pokémon | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại Chuẩn & Ẩn | Tỷ lệ Bắt | Chuỗi Tiến Hóa / Ghi chú |
|---:|---|---|---|---|---:|---|
| `#132` | **Ditto** | Normal (Thường) | `48/48/48/48/48/48 (BST 288)` | Limber (Dẻo Dai), Imposter (Giả Mạo Tức Thì) [Ẩn] | `35` | Đối tác lai tạo vạn năng với mọi loài sinh sản được (trừ nhóm Undiscovered/Huyền Thoại).<br>*Chuỗi gốc:* `ditto` |
| `#126` | **Magmar** | Fire (Lửa) | `65/95/57/100/85/93 (BST 495)` | Flame Body (Cơ Thể Lửa), Vital Spirit (Tinh Thần Sôi Nổi) [Ẩn] | `45` | Nội tại Flame Body cắt đôi số bước chân ấp trứng khi có mặt trong đội hình 6 con!<br>*Chuỗi gốc:* `magby -> magmar (Lv.30) -> magmortar (Trade, Hold:magmarizer)` |
| `#242` | **Blissey** | Normal (Thường) | `255/10/10/75/135/55 (BST 540)` | Natural Cure (Hồi Phục Tự Nhiên), Serene Grace (Ân Huệ Thanh Thản), Healer (Trị Liệu) [Ẩn] | `30` | Thường dùng để ấp dòng Chansey/Blissey hỗ trợ hoặc mang Oval Charm tăng gấp đôi tốc độ sinh trứng.<br>*Chuỗi gốc:* `happiny -> chansey (Hold:oval-stone, Time:day) -> blissey (Friendship>=160)` |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `6.000` | Pokédollar: `15.000 ₽`
  - Bộ Bảo Vật Lai Tạo: **1× Destiny Knot (Di truyền 5 chỉ số IV)** + **1× Everstone (Giữ Nature 100%)** + **1× Lồng Ấp Di Động (Portable Incubator — Ấp thêm 1 trứng phụ không tốn ô đội hình!)**
  - Sách Truyền Chiêu: **Sách Truyền Chiêu (Move Tutor Scroll): Soft Boiled (Đẻ Trứng Hồi Phục)** (Normal (Thường) • Trạng Thái • Pow — • Acc ∞ • PP 5) *(Hoặc `2× Mirror Herb` truyền chiêu Egg Move trực tiếp khi cắm trại)*
  - Trang phục Hệ (Slot `Áo/Giáp` — Tier II chuẩn `03`): **Áo Choàng Lụa Ánh Xà Cừ (`Iridescent Fae-Silk Coat`)** thuộc **Bộ Nguyệt Hoa Yêu Tinh (*Moonblossom Enchanter Attire* — Hệ Fairy)** *(Ghép cùng Vòng Hoa `SQ-16` kích hoạt Set 2 món `+18%` bắt Fairy & `+30%` tốc độ tăng Độ Thân Thiết Friendship/Affection!)*

#### `SQ-18` — Hồi Sinh Tiến Hóa Liên Thế Hệ (Cross-Gen Awakening)
- **Phân loại**: Mở Rộng Kanto — Tiến Hóa 21 Loài Cross-Gen | **Cấp độ khuyến nghị**: `Lv. 55–68`
- **Địa điểm**: Celadon Dept. Store (Phòng Nghiên Cứu Tiến Hóa) & Seven Island Evolution Lab
- **Điều kiện mở khóa**: Hoàn thành `MQ-24` & `MQ-28` (Mở khóa Expansion Pokédex 181 loài & Cỗ máy Mạng lưới Ruby–Sapphire)
- **NPC giao nhiệm vụ**: Giáo Sư Elm (Khách Mời Từ Johto tại Phòng Lab Celadon / One Island) | **NPC trả nhiệm vụ**: Giáo Sư Elm
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1 (Nhánh 1 — Thân Mật & Thời Gian): Kích hoạt tiến hóa bằng Độ Thân Mật (`Friendship ≥ 160`) cho **Golbat → Crobat**, **Chansey → Blissey**, **Eevee → Espeon (Sáng + Ngày `06:00–17:59`: `MORNING_06_10` + `DAY_10_18`)** và **Eevee → Umbreon (Ban đêm `20:00–05:59`: `NIGHT_20_06`)**.
  - Bước 2 (Nhánh 2 — Vật Phẩm Chuyên Biệt & Dây Cáp Liên Kết): Trong bản MMORPG, ngoài Trade truyền thống còn có vật phẩm **Linking Cord (Dây Liên Kết)** mua bằng điểm Nghiên cứu giúp tiến hóa đơn lẻ khi cầm đúng đạo cụ: **Onix + Metal Coat → Steelix**, **Scyther + Metal Coat → Scizor**, **Poliwhirl + King's Rock → Politoed**, **Seadra + Dragon Scale → Kingdra**, **Porygon + Up-Grade → Porygon2 + Dubious Disc → Porygon-Z**, **Rhydon + Protector → Rhyperior**, **Electabuzz + Electirizer → Electivire**, **Magmar + Magmarizer → Magmortar**.
  - Bước 3 (Nhánh 3 — Địa Điểm, Đá & Chiêu Thức Đặc Thù): Tiến hóa **Gloom + Sun Stone → Bellossom**, **Tangela (biết `Ancient Power`) → Tangrowth**, **Magneton (tại Power Plant / Thunder Stone) → Magnezone**, **Eevee (Rừng Rêu Berry Forest / Leaf Stone) → Leafeon**, **Eevee (Hang Băng Icefall Cave / Ice Stone) → Glaceon**, **Eevee (Độ Thân Mật/Affection ≥ 2 + biết chiêu Hệ Fairy) → Sylveon**.
  - Bước 4 (Nhánh 4 — Thức Tỉnh Cổ Đại & Nộ Khí): Dùng **Black Augurite** lên Scyther để tiến hóa **Kleavor** (kết nối `SQ-19`) và giúp **Primeape** tung chiêu **`Rage Fist`** 20 lần trong chiến đấu rồi lên cấp để thức tỉnh **Annihilape** (kết nối `SQ-20`)! Hoàn thành tối thiểu 6 loài (hoặc trọn 21 loài nhận thưởng Danh dự) để nhận chứng nhận của Giáo Sư Elm.
- **Dữ liệu Chiến đấu / Loài Trọng tâm — Toàn Bộ 21 Loài Tiến Hóa Liên Thế Hệ Kanto Trong Cơ Sở Dữ Liệu Chuẩn**:

| #ID | Pokémon | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại Chuẩn & Ẩn | Tỷ lệ Bắt | Chuỗi Tiến Hóa / Ghi chú |
|---:|---|---|---|---|---:|---|
| `#169` | **Crobat** | Poison (Độc) / Flying (Bay) | `85/90/80/70/80/130 (BST 535)` | Inner Focus (Tập Trung Nội Tâm), Infiltrator (Thâm Nhập) [Ẩn] | `90` | `zubat -> golbat (Lv.22) -> crobat (Friendship>=160)` |
| `#182` | **Bellossom** | Grass (Cỏ) | `75/80/95/90/100/50 (BST 490)` | Chlorophyll (Diệp Lục), Healer (Trị Liệu) [Ẩn] | `45` | `oddish -> gloom (Lv.21) -> vileplume (Item:leaf-stone) ; oddish -> gloom (Lv.21) -> bellossom (Item:sun-stone)` |
| `#186` | **Politoed** | Water (Nước) | `90/75/75/90/100/70 (BST 500)` | Water Absorb (Hấp Thụ Nước), Damp (Ẩm Ướt), Drizzle (Gọi Mưa) [Ẩn] | `45` | `poliwag -> poliwhirl (Lv.25) -> poliwrath (Item:water-stone) ; poliwag -> poliwhirl (Lv.25) -> politoed (Trade, Hold:kings-rock)` |
| `#196` | **Espeon** | Psychic (Tâm Linh) | `65/65/60/130/95/110 (BST 525)` | Synchronize (Đồng Bộ Trạng Thái), Magic Bounce (Phản Xạ Phép) [Ẩn] | `45` | `eevee -> vaporeon (Item:water-stone) ; eevee -> jolteon (Item:thunder-stone) ; eevee -> flareon (Item:fire-stone) ; eevee -> espeon (Friendship>=160, Time:day) ; eevee -> umbreon (Friendship>=160, Time:night) ; eevee -> leafeon (level-up) ; eevee -> glaceon (level-up) ; eevee -> sylveon (Affection>=2, MoveType:fairy)` |
| `#197` | **Umbreon** | Dark (Bóng Tối) | `95/65/110/60/130/65 (BST 525)` | Synchronize (Đồng Bộ Trạng Thái), Inner Focus (Tập Trung Nội Tâm) [Ẩn] | `45` | `eevee -> vaporeon (Item:water-stone) ; eevee -> jolteon (Item:thunder-stone) ; eevee -> flareon (Item:fire-stone) ; eevee -> espeon (Friendship>=160, Time:day) ; eevee -> umbreon (Friendship>=160, Time:night) ; eevee -> leafeon (level-up) ; eevee -> glaceon (level-up) ; eevee -> sylveon (Affection>=2, MoveType:fairy)` |
| `#208` | **Steelix** | Steel (Thép) / Ground (Đất) | `75/85/200/55/65/30 (BST 510)` | Rock Head (Đầu Đá), Sturdy (Vững Chắc), Sheer Force (Thuần Lực) [Ẩn] | `25` | `onix -> steelix (Trade, Hold:metal-coat)` |
| `#212` | **Scizor** | Bug (Côn Trùng) / Steel (Thép) | `70/130/100/55/80/65 (BST 500)` | Swarm (Bầy Đàn), Technician (Kỹ Thuật Viên), Light Metal (Kim Loại Nhẹ) [Ẩn] | `25` | `scyther -> scizor (Trade, Hold:metal-coat) ; scyther -> kleavor (Item:black-augurite)` |
| `#230` | **Kingdra** | Water (Nước) / Dragon (Rồng) | `75/95/95/95/95/85 (BST 540)` | Swift Swim (Bơi Thần Tốc), Sniper (Xạ Thủ Chí Mạng), Damp (Ẩm Ướt) [Ẩn] | `45` | `horsea -> seadra (Lv.32) -> kingdra (Trade, Hold:dragon-scale)` |
| `#233` | **Porygon2** | Normal (Thường) | `85/80/90/105/95/60 (BST 515)` | Trace (Sao Chép Nội Tại), Download (Tải Dữ Liệu), Analytic (Phân Tích) [Ẩn] | `45` | `porygon -> porygon2 (Trade, Hold:up-grade) -> porygon-z (Trade, Hold:dubious-disc)` |
| `#474` | **Porygon-Z** | Normal (Thường) | `85/80/70/135/75/90 (BST 535)` | Adaptability (Thích Nghi), Download (Tải Dữ Liệu), Analytic (Phân Tích) [Ẩn] | `30` | `porygon -> porygon2 (Trade, Hold:up-grade) -> porygon-z (Trade, Hold:dubious-disc)` |
| `#242` | **Blissey** | Normal (Thường) | `255/10/10/75/135/55 (BST 540)` | Natural Cure (Hồi Phục Tự Nhiên), Serene Grace (Ân Huệ Thanh Thản), Healer (Trị Liệu) [Ẩn] | `30` | `happiny -> chansey (Hold:oval-stone, Time:day) -> blissey (Friendship>=160)` |
| `#462` | **Magnezone** | Electric (Điện) / Steel (Thép) | `70/70/115/130/90/60 (BST 535)` | Magnet Pull (Từ Trường Giữ Chân), Sturdy (Vững Chắc), Analytic (Phân Tích) [Ẩn] | `30` | `magnemite -> magneton (Lv.30) -> magnezone (level-up)` |
| `#464` | **Rhyperior** | Ground (Đất) / Rock (Đá) | `115/140/130/55/55/40 (BST 535)` | Lightning Rod (Cột Thu Lôi), Solid Rock (Đá Nguyên Khối), Reckless (Liều Lĩnh) [Ẩn] | `30` | `rhyhorn -> rhydon (Lv.42) -> rhyperior (Trade, Hold:protector)` |
| `#465` | **Tangrowth** | Grass (Cỏ) | `100/100/125/110/50/50 (BST 535)` | Chlorophyll (Diệp Lục), Leaf Guard (Lá Chắn Thảo Mộc), Regenerator (Tái Sinh) [Ẩn] | `30` | `tangela -> tangrowth (Move:ancient-power)` |
| `#466` | **Electivire** | Electric (Điện) | `75/123/67/95/85/95 (BST 540)` | Motor Drive (Động Cơ Sấm), Vital Spirit (Tinh Thần Sôi Nổi) [Ẩn] | `30` | `elekid -> electabuzz (Lv.30) -> electivire (Trade, Hold:electirizer)` |
| `#467` | **Magmortar** | Fire (Lửa) | `75/95/67/125/95/83 (BST 540)` | Flame Body (Cơ Thể Lửa), Vital Spirit (Tinh Thần Sôi Nổi) [Ẩn] | `30` | `magby -> magmar (Lv.30) -> magmortar (Trade, Hold:magmarizer)` |
| `#470` | **Leafeon** | Grass (Cỏ) | `65/110/130/60/65/95 (BST 525)` | Leaf Guard (Lá Chắn Thảo Mộc), Chlorophyll (Diệp Lục) [Ẩn] | `45` | `eevee -> vaporeon (Item:water-stone) ; eevee -> jolteon (Item:thunder-stone) ; eevee -> flareon (Item:fire-stone) ; eevee -> espeon (Friendship>=160, Time:day) ; eevee -> umbreon (Friendship>=160, Time:night) ; eevee -> leafeon (level-up) ; eevee -> glaceon (level-up) ; eevee -> sylveon (Affection>=2, MoveType:fairy)` |
| `#471` | **Glaceon** | Ice (Băng) | `65/60/110/130/95/65 (BST 525)` | Snow Cloak (Áo Choàng Tuyết), Ice Body (Cơ Thể Băng) [Ẩn] | `45` | `eevee -> vaporeon (Item:water-stone) ; eevee -> jolteon (Item:thunder-stone) ; eevee -> flareon (Item:fire-stone) ; eevee -> espeon (Friendship>=160, Time:day) ; eevee -> umbreon (Friendship>=160, Time:night) ; eevee -> leafeon (level-up) ; eevee -> glaceon (level-up) ; eevee -> sylveon (Affection>=2, MoveType:fairy)` |
| `#700` | **Sylveon** | Fairy (Tiên) | `95/65/65/110/130/60 (BST 525)` | Cute Charm (Mê Hoặc), Pixilate (Tiên Hóa) [Ẩn] | `45` | `eevee -> vaporeon (Item:water-stone) ; eevee -> jolteon (Item:thunder-stone) ; eevee -> flareon (Item:fire-stone) ; eevee -> espeon (Friendship>=160, Time:day) ; eevee -> umbreon (Friendship>=160, Time:night) ; eevee -> leafeon (level-up) ; eevee -> glaceon (level-up) ; eevee -> sylveon (Affection>=2, MoveType:fairy)` |
| `#900` | **Kleavor** | Bug (Côn Trùng) / Rock (Đá) | `70/135/95/45/70/85 (BST 500)` | Swarm (Bầy Đàn), Sheer Force (Thuần Lực), Sharpness (Sắc Bén) [Ẩn] | `115` | `scyther -> scizor (Trade, Hold:metal-coat) ; scyther -> kleavor (Item:black-augurite)` |
| `#979` | **Annihilape** | Fighting (Giác Đấu) / Ghost (Ma) | `110/115/80/50/90/90 (BST 535)` | Vital Spirit (Tinh Thần Sôi Nổi), Inner Focus (Tập Trung Nội Tâm), Defiant (Bất Khuất) [Ẩn] | `45` | `mankey -> primeape (Lv.28) -> annihilape (use-move)` |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `15.000` | Pokédollar: `35.000 ₽`
  - Gói Vật Phẩm Tiến Hóa: `3× Linking Cord (Dây Liên Kết Tiến Hóa Đơn)`, `1× Sun Stone`, `1× King's Rock`, `1× Metal Coat`, `1× Black Augurite`
  - TM (Danh mục Khu Trò Chơi Celadon & Mở khóa Co-op Raid 4★ Victory Road Dragapult/Crobat chuẩn `07`): `TM24` **Dark Pulse (Sóng Hắc Ám)** (Dark (Bóng Tối) • Đặc Biệt • Pow 80 • Acc 100% • PP 15) và `TM54` **U Turn (Quay Đầu Đổi Người)** (Bug (Côn Trùng) • Vật Lý • Pow 70 • Acc 100% • PP 20)
  - Trang phục Hệ Song Hệ (Slot `BODY` & Nguyên liệu `LEGS_BOOTS` — Tier II chuẩn `03` Mục 4.1): **Trường Bào Dệt Chữ Cổ Siêu Linh (`Astral-Rune Mystic Robe`)** thuộc **Bộ Tiên Tri Tinh Tú (*Astral Seer Robes* — Hệ Psychic)** + `2× Lõi Nguyên Tố Tiên/Tâm Linh` (chế tạo **Quần/Váy Dệt Bụi Tiên & Giày Dải Ruy-Băng** thuộc **Bộ Nguyệt Hoa Yêu Tinh — *Moonblossom Enchanter Attire* — Hệ Fairy**)

#### `SQ-19` — Giải Bắt Bọ, Kho Báu Rừng Sâu Viridian & Bọ Ngựa Cổ Đại
- **Phân loại**: Khám Phá Địa Hình (BFS) • Biến Thể Cổ Hisui • Săn Alpha • Trang Phục Hệ Bug/Grass | **Cấp độ khuyến nghị**: `Lv. 58–63`
- **Địa điểm**: Viridian Forest (Khu Rừng Nguyên Sinh Ẩn Phía Tây Bắc)
- **Điều kiện mở khóa**: Hoàn thành `MQ-24` + Sở hữu `BFS-01 Cut` & `BFS-03 Rock Smash`
- **NPC giao nhiệm vụ**: Thợ Chế Tác Trang Phục Rừng Xanh Sylvie (Cổng Bắc Viridian Forest) | **NPC trả nhiệm vụ**: Thợ Chế Tác Sylvie
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1: Trở lại Viridian Forest, tham gia **Giải Bắt Bọ Rừng Viridian** (giành hạng Nhất nhận **`TM38 X Scissor`** khớp 100% `07`!) rồi dùng **`BFS-01 Cut`** cắt xuyên 3 lớp dây leo cổ thụ phía Tây Bắc để khám phá **Khu Rừng Nguyên Sinh Ẩn**.
  - Bước 2: Dùng **`BFS-03 Rock Smash`** đập vỡ 4 khối đá Hắc Diện Thạch bám rêu để thu thập **Khoáng Thạch Cổ Black Augurite** và **10× Mảnh Tinh Thể Côn Trùng & Cỏ**.
  - Bước 3: Theo dõi vết chém hình chữ X trên các thân cổ thụ hàng trăm năm tuổi, khám phá ghi chép về tiến hóa cổ đại vùng Hisui của loài **Scyther**: khi hấp thụ khoáng chất Black Augurite, đôi lưỡi hái thép biến thành rìu đá siêu sắc tạo nên **Kleavor (#900)**!
  - Bước 4: Đánh bại hoặc thu phục **Alpha Scyther (Lv.61)** và **Alpha Kleavor (Lv.63)** đang canh giữ Rương Kho Báu Rừng Sâu (đồng thời mở cổng Co-op Raid 4★ Sào Huyệt Scizor & Kleavor rơi **`TM51 Swords Dance`** khớp `07`!), mang nguyên liệu về cho Sylvie rèn mảnh Bộ Thợ Săn Giáp Trùng & Bộ Hiền Giả Rừng Xanh.
- **Dữ liệu Chiến đấu / Loài Trọng tâm — Trận Săn Alpha Rừng Sâu — Alpha Scyther & Biến Thể Tiến Hóa Cổ Kleavor**:

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Scyther** (`#123`)<br>_Alpha Rừng Nguyên Sinh (Technician ×1.5 chiêu ≤60 Pow!)_ | 61 | Bug (Côn Trùng) / Flying (Bay) | `70/110/80/55/80/105 (BST 500)` | Technician (Kỹ Thuật Viên) | **Dual Wingbeat (Song Kích Cánh)** [Flying • Vật Lý • Pow 40 • Acc 90% • PP 10]<br>**Bug Bite (Cắn Trộm Quả)** [Bug • Vật Lý • Pow 60 • Acc 100% • PP 20]<br>**Aerial Ace (Én Lượn Tuyệt Kỹ)** [Flying • Vật Lý • Pow 60 • Acc ∞ • PP 20]<br>**Swords Dance (Kiếm Vũ)** [Normal • Trạng Thái • Pow — • Acc ∞ • PP 20] | Yếu ×4.0: Rock (Đá) ; Yếu ×2.0: Fire (Lửa), Electric (Điện), Ice (Băng), Flying (Bay) ; Miễn nhiễm ×0.0: Ground (Đất)<br>*Chiến thuật:* Bug/Flying yếu ×4.0 trước Rock! Technician khuếch đại cực lớn Dual Wingbeat, Bug Bite và Aerial Ace. |
| **Kleavor** (`#900`)<br>_Alpha Cổ Đại Hisui (ATK 135 + Sharpness!)_ | 63 | Bug (Côn Trùng) / Rock (Đá) | `70/135/95/45/70/85 (BST 500)` | Sharpness (Sắc Bén) [Ẩn]<br>*Cầm:* Black Augurite | **Stone Axe (Rìu Đá Cổ)** [Rock • Vật Lý • Pow 65 • Acc 90% • PP 15]<br>**X Scissor (Kéo Chữ Thập)** [Bug • Vật Lý • Pow 80 • Acc 100% • PP 15]<br>**Night Slash (Trảm Đêm)** [Dark • Vật Lý • Pow 70 • Acc 100% • PP 15]<br>**Close Combat (Cận Chiến Toàn Lực)** [Fighting • Vật Lý • Pow 120 • Acc 100% • PP 5] | Yếu ×2.0: Water (Nước), Rock (Đá), Steel (Thép)<br>*Chiến thuật:* Stone Axe vừa gây sát thương vừa tự động rải Stealth Rock! Bug/Rock yếu ×2.0 trước Water, Rock, Steel. |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `11.000` | Pokédollar: `22.000 ₽`
  - TM (Thưởng Giải Bắt Bọ Rừng Viridian & Co-op Raid 4★ Scizor/Kleavor chuẩn 100% `07`): `TM38` **X Scissor (Kéo Chữ Thập)** (Bug (Côn Trùng) • Vật Lý • Pow 80 • Acc 100% • PP 15) và mở khóa Raid `TM51` **Swords Dance (Kiếm Vũ)** (Normal (Thường) • Trạng Thái • Pow — • Acc ∞ • PP 20)
  - Vật phẩm: `2× Black Augurite (Tiến hóa Scyther → Kleavor)`, `1× Silver Powder`, `3× Rare Candy`
  - Trang phục Hệ Chế Tạo (Tier II chuẩn `03`): **Áo Giáp Nhẹ Phủ Vỏ Kitin (`Carapace-Plated Ranger Vest` — Slot `Áo/Giáp` Bộ Thợ Săn Giáp Trùng *Chitin Tracker Carapace*)** + **Mũ Lá Rừng Đan Dây Leo (`Canopy Ranger Hood` — Slot `Mũ/Đầu` Bộ Hiền Giả Rừng Xanh *Verdant Botanist Vestments*)** + `2× Lõi Nguyên Tố Bọ/Cỏ` *(Set 2 món Bug: `+20%` bắt Bug, ×2 thời lượng Mật Hoa; Set 4 món: Miễn Tơ Nhện & mở Tổ Kén Cổ Đại Rừng Viridian)*

#### `SQ-20` — Bí Mật Mỏ Đá Cổ & Huyết Khí Của Annihilape
- **Phân loại**: Khám Phá Địa Hình (BFS) • Biến Thể Paldea • Săn Alpha • Trang Phục Hệ Fighting/Ghost | **Cấp độ khuyến nghị**: `Lv. 60–65`
- **Địa điểm**: Mt. Moon Hidden Chasm (Khe Nứt Ngầm Phía Đông Tầng B2F)
- **Điều kiện mở khóa**: Hoàn thành `MQ-24` + Sở hữu `BFS-03 Rock Smash` & `BFS-06 Strength`
- **NPC giao nhiệm vụ**: Võ Sư Lang Thang Bruno Jr. (Cửa Hang Mt. Moon) | **NPC trả nhiệm vụ**: Võ Sư Lang Thang Bruno Jr.
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1: Quay lại Mt. Moon tầng B2F, dùng **`BFS-06 Strength`** đẩy tảng đá hình mặt trăng sang hốc ẩn và dùng **`BFS-03 Rock Smash`** phá tường đá nứt để mở **Khe Nứt Ngầm Cổ Đại**.
  - Bước 2: Thu thập **3 Tấm Bia Võ Học Paldea** kể về truyền thuyết một con **Primeape** giận dữ đến mức vượt qua ranh giới sinh tử, linh hồn bùng cháy hóa thành song hệ `Fighting / Ghost` độc nhất vô nhị: **Annihilape (#979)**!
  - Bước 3: Tham gia nghi lễ rèn ý chí: dùng một Pokémon Hệ `Fighting` hạ 3 con **Primeape** hoang dã hoặc quan sát **Primeape** sử dụng chiêu **`Rage Fist`** để khai mở ấn ký.
  - Bước 4: Đối đầu **Alpha Annihilape (Lv.65)** tại đài đá cuối khe nứt; cảnh giác chiêu `Rage Fist` tăng thêm +50 Power mỗi lần Annihilape bị đánh trúng (tối đa 350 Power!) — hạ nhanh bằng đòn chí mạng `Flying`, `Psychic`, `Ghost` hoặc `Fairy` (×2.0) để mở cổng Co-op Raid 5★ Sào Huyệt Lucario & Annihilape tại Indigo Plateau!
- **Dữ liệu Chiến đấu / Loài Trọng tâm — Trận Săn Alpha Khe Nứt Đá — Alpha Primeape & Alpha Annihilape**:

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Primeape** (`#057`)<br>_Alpha Cận Vệ (Defiant +2 ATK khi bị giảm chỉ số!)_ | 61 | Fighting (Giác Đấu) | `65/105/60/60/70/95 (BST 455)` | Defiant (Bất Khuất) [Ẩn] | **Close Combat (Cận Chiến Toàn Lực)** [Fighting • Vật Lý • Pow 120 • Acc 100% • PP 5]<br>**Rage Fist (Thiết Quyền Phẫn Nộ)** [Ghost • Vật Lý • Pow 50 • Acc 100% • PP 10]<br>**Stone Edge (Lưỡi Đá Sắc)** [Rock • Vật Lý • Pow 100 • Acc 80% • PP 5]<br>**U Turn (Quay Đầu Đổi Người)** [Bug • Vật Lý • Pow 70 • Acc 100% • PP 20] | Yếu ×2.0: Flying (Bay), Psychic (Tâm Linh), Fairy (Tiên)<br>*Chiến thuật:* Đừng mang Intimidate mở màn vì sẽ kích hoạt Defiant cho Primeape; khắc bằng Psychic/Flying/Fairy (×2.0). |
| **Annihilape** (`#979`)<br>_Alpha Tiến Hóa Paldea (BST 535 — Fighting/Ghost)_ | 65 | Fighting (Giác Đấu) / Ghost (Ma) | `110/115/80/50/90/90 (BST 535)` | Defiant (Bất Khuất) [Ẩn]<br>*Cầm:* Leftovers | **Rage Fist (Thiết Quyền Phẫn Nộ)** [Ghost • Vật Lý • Pow 50 • Acc 100% • PP 10]<br>**Drain Punch (Đấm Hút Sinh Lực)** [Fighting • Vật Lý • Pow 75 • Acc 100% • PP 10]<br>**Bulk Up (Cường Hóa Cơ Bắp)** [Fighting • Trạng Thái • Pow — • Acc ∞ • PP 20]<br>**Close Combat (Cận Chiến Toàn Lực)** [Fighting • Vật Lý • Pow 120 • Acc 100% • PP 5] | Yếu ×2.0: Flying (Bay), Psychic (Tâm Linh), Ghost (Ma), Fairy (Tiên) ; Miễn nhiễm ×0.0: Normal (Thường), Fighting (Giác Đấu)<br>*Chiến thuật:* Miễn nhiễm Normal và Fighting (×0.0)! Hạ dứt điểm bằng Special Fairy (Moonblast) hoặc Psychic (Psychic/Psystrike) ít hit để không cộng dồn Rage Fist. |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `12.000` | Pokédollar: `24.000 ₽`
  - TM (Mở khóa Co-op Raid 5★ Sào Huyệt Lucario & Annihilape Indigo Plateau chuẩn 100% `07`): `TM55` **Close Combat (Cận Chiến Toàn Lực)** (Fighting (Giác Đấu) • Vật Lý • Pow 120 • Acc 100% • PP 5)
  - Vật phẩm: `1× Punching Glove`, `3× Max Potion`
  - Trang phục Hệ Chế Tạo (Tier II chuẩn `03`): **Đai Lưng Bậc Thầy & Băng Quấn Tay Hào Khí (`Black-Belt Sash & Aura Handwraps` — Slot `Phụ kiện/Áo choàng` Bộ Võ Sư Cực Đạo *Grandmaster Dojo Gi*)** + **Mặt Nạ Hồ Ly Linh Giới & Mũ Trùm Tím (`Spirit-Fox Mask & Violet Hood` — Slot `Mũ/Đầu` Bộ Linh Mục U Ảnh *Phantom Medium Haori*)** + `2× Lõi Nguyên Tố Giác Đấu/Ma`

#### `SQ-21` — Hang Băng Seafoam, Huyền Thoại Articuno & Bí Mật Thích Nghi Tuyết Trắng
- **Phân loại**: Khám Phá Địa Hình (BFS) • Thu Phục Huyền Điểu #2 • Biến Thể Vùng Tuyết • Trang Phục Hệ Ice | **Cấp độ khuyến nghị**: `Lv. 50–56`
- **Địa điểm**: Route 20 → Quần Đảo Hang Băng Seafoam Islands (1F → B4F)
- **Điều kiện mở khóa**: Hoàn thành `MQ-14` + Sở hữu `BFS-05 Surf` & `BFS-06 Strength` (Khuyến nghị có thêm `BFS-07 Waterfall` & `BFS-08 Dive` để lấy Kho Báu Ẩn)
- **NPC giao nhiệm vụ**: Nhà Sinh Vật Băng Học Alola (Cửa Hang Seafoam Islands) | **NPC trả nhiệm vụ**: Nhà Sinh Vật Băng Học Alola
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1: Bơi từ Fuchsia (Route 19–20) hoặc Cinnabar Island tới **Quần Đảo Seafoam Islands**; trò chuyện với Nhà Sinh Vật đến từ vùng Alola đang nghiên cứu lý do nhiệt độ hang giảm sâu bất thường và dấu vết di truyền thích nghi băng giá của dòng **Vulpix / Ninetales** và **Sandslash**.
  - Bước 2: Dùng **`BFS-06 Strength`** đẩy 4 tảng đá khổng lồ rơi xuyên qua các lỗ sàn từ tầng 1F → B3F xuống dòng sông ngầm tầng B4F để chặn hoàn toàn thác nước chảy xiết.
  - Bước 3: Kích hoạt **`BFS-05 Surf`** bơi qua mặt hồ tĩnh lặng vừa tạo thành; thu thập **10× Mảnh Tinh Thể Băng**, dùng **`BFS-08 Dive`** lặn xuống Rãnh Đáy Biển Seafoam lấy Rương Bí mật **`TM49 Icy Wind`** (khớp `07`!) và dùng **`BFS-07 Waterfall`** ở nhánh Đông lấy **Ice Stone** & **Mẫu Phôi Thích Nghi Tuyết Trắng**.
  - Bước 4: Tiến lên bệ băng trung tâm tầng B4F, đối đầu và thu phục **Chim Băng Huyền Thoại — Articuno (#144, Lv.50)** với tỷ lệ bắt cực hiếm (`Capture Rate: 3`).
  - Bước 5: Giao mẫu tinh thể cho Nhà Sinh Vật để nhận **`TM35 Freeze Dry`** (khớp 100% `07`!), mảnh **Bộ Hộ Vệ Băng Hà** và mở khóa Raid 4P Articuno (`WE-02`).
- **Dữ liệu Chiến đấu / Loài Trọng tâm — Trận Thu Phục Huyền Điểu Băng Giá — Articuno (#144) & Vệ Binh Tuyết**:

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Dewgong** (`#087`)<br>_Alpha Canh Cửa Hồ Ngầm_ | 48 | Water (Nước) / Ice (Băng) | `90/70/80/70/95/70 (BST 475)` | Ice Body (Cơ Thể Băng) [Ẩn] | **Ice Beam (Tia Băng Giá)** [Ice • Đặc Biệt • Pow 90 • Acc 100% • PP 10]<br>**Surf (Lướt Sóng)** [Water • Đặc Biệt • Pow 90 • Acc 100% • PP 15]<br>**Snowscape (Cảnh Tuyết Rơi)** [Ice • Trạng Thái • Pow — • Acc ∞ • PP 10]<br>**Rest (Ngủ Say Hồi Đầy)** [Psychic • Trạng Thái • Pow — • Acc ∞ • PP 5] | Yếu ×2.0: Grass (Cỏ), Electric (Điện), Fighting (Giác Đấu), Rock (Đá)<br>*Chiến thuật:* Cẩn thận Snowscape tăng ×1.5 DEF cho hệ Ice kết hợp Ice Body hồi 1/16 HP/lượt và Rest hồi đầy máu; ưu tiên đòn Special hệ Electric/Grass (×2.0)! |
| **Articuno** (`#144`)<br>_Huyền Thoại Kanto (Capture Rate: 3 • BST 580)_ | 50 | Ice (Băng) / Flying (Bay) | `90/85/100/95/125/85 (BST 580)` | Pressure (Áp Lực) | **Ice Beam (Tia Băng Giá)** [Ice • Đặc Biệt • Pow 90 • Acc 100% • PP 10]<br>**Hurricane (Cuồng Phong)** [Flying • Đặc Biệt • Pow 110 • Acc 70% • PP 10]<br>**Roost (Đậu Nghỉ Hồi Máu)** [Flying • Trạng Thái • Pow — • Acc ∞ • PP 5]<br>**Freeze Dry (Đóng Băng Khô)** [Ice • Đặc Biệt • Pow 70 • Acc 100% • PP 20] | Yếu ×4.0: Rock (Đá) ; Yếu ×2.0: Fire (Lửa), Electric (Điện), Steel (Thép) ; Miễn nhiễm ×0.0: Ground (Đất)<br>*Chiến thuật:* Ice/Flying yếu ×4.0 trước Rock! SpD 125 cực dày, cẩn thận Freeze-Dry đánh ×2.0 lên hệ Water! Dùng Rock/Fire/Steel/Electric để rút máu. |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `9.500` | Pokédollar: `22.000 ₽`
  - Cơ hội Thu phục Huyền Thoại: **Articuno (#144)** Lv.50 (Cam kết 3 chỉ số IV 31 hoàn hảo!)
  - TM (Thưởng Băng động Đảo Seafoam & Rương Rãnh Đáy Biển chuẩn 100% `07`) & Sách Truyền Chiêu: `TM35` **Freeze Dry (Đóng Băng Khô)** (Ice (Băng) • Đặc Biệt • Pow 70 • Acc 100% • PP 20), `TM49` **Icy Wind (Gió Lạnh)** (Ice (Băng) • Đặc Biệt • Pow 55 • Acc 95% • PP 15) và **Sách Truyền Chiêu (Move Tutor Scroll): Aurora Veil (Màn Cực Quang)** (Ice (Băng) • Trạng Thái • Pow — • Acc ∞ • PP 20)
  - Vật phẩm: `2× Ice Stone`, `1× Snow Adaptation Charm (Mở skin Tuyết Trắng thẩm mỹ cho Vulpix/Ninetales)`
  - Trang phục Hệ Chế Tạo (Slot `Áo/Giáp` — Tier II chuẩn `03`): **Áo Khoác Giữ Nhiệt Lõi Pha Lê (`Permafrost Thermal Parka`)** + `2× Lõi Nguyên Tố Băng` thuộc **Bộ Hộ Vệ Băng Hà (*Glacier Warden Parka* — Hệ Ice)** *(Set 2 món: `+18%` bắt Ice, chống trượt 100% sàn băng; Set 4 món: Miễn Cóng Lạnh, mở Đỉnh Băng Phong Ấn & `+25%` HA)*

#### `SQ-22` — Đỉnh Lửa Mt. Ember, Huyền Thoại Moltres & Di Tích Hỏa Ngục
- **Phân loại**: Khám Phá Địa Hình (BFS) • Thu Phục Huyền Điểu #3 • Biến Thể Hỏa Linh • Trang Phục Hệ Fire | **Cấp độ khuyến nghị**: `Lv. 55–62`
- **Địa điểm**: One Island → Mt. Ember Summit (Đỉnh Núi Lửa Tầng Cao Nhất)
- **Điều kiện mở khóa**: Hoàn thành `MQ-25` + Sở hữu `BFS-06 Strength` & `BFS-03 Rock Smash`
- **NPC giao nhiệm vụ**: Nghệ Nhân Lò Rèn Hỏa Sơn (Suối Nước Nóng Ember Spa, One Island) | **NPC trả nhiệm vụ**: Nghệ Nhân Lò Rèn Hỏa Sơn
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1: Nhận **Bình Chứa Dung Nham Chịu Nhiệt** từ Nghệ Nhân tại Ember Spa để thu thập **5× Hạt Nhân Magma** trên đỉnh núi lửa Mt. Ember và điều tra nghi lễ nhảy lửa cổ xưa vùng đảo của dòng **Marowak**.
  - Bước 2: Leo lên con đường dốc đứng hướng Bắc đỉnh Mt. Ember, sử dụng **`BFS-03 Rock Smash`** phá các tảng đá bazan và **`BFS-06 Strength`** giải câu đố 6 tảng đá chặn miệng núi lửa.
  - Bước 3: Đánh bại **Alpha Marowak Hỏa Linh (Lv.58)** mang chiêu `Fire Punch` & `Double Edge` (dựa trên chỉ số chuẩn Marowak #105) đang nhảy múa quanh cột lửa cổ.
  - Bước 4: Lên tới đỉnh cao nhất Mt. Ember Summit, đối mặt và thu phục **Phượng Hoàng Lửa Huyền Thoại — Moltres (#146, Lv.50)** (bản chuẩn Kanto Sevii, `Capture Rate: 3`).
  - Bước 5: Quay về Ember Spa giao Hạt Nhân Magma cho Nghệ Nhân rèn mảnh **Bộ Tiên Phong Dung Nham** và mở khóa Raid 4P Moltres (`WE-02`).
- **Dữ liệu Chiến đấu / Loài Trọng tâm — Trận Thu Phục Phượng Hoàng Lửa — Moltres (#146) & Alpha Marowak Dung Nham**:

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Marowak** (`#105`)<br>_Alpha Thích Nghi Hỏa Sơn (Rock Head chặn phản thương Double Edge!)_ | 58 | Ground (Đất) | `60/80/110/50/80/45 (BST 425)` | Rock Head (Đầu Đá)<br>*Cầm:* Thick Club | **Bonemerang (Xương Boomerang)** [Ground • Vật Lý • Pow 50 • Acc 90% • PP 10]<br>**Fire Punch (Đấm Lửa)** [Fire • Vật Lý • Pow 75 • Acc 100% • PP 15]<br>**Double Edge (Xung Kích Liều Thân)** [Normal • Vật Lý • Pow 120 • Acc 100% • PP 15]<br>**Stone Edge (Lưỡi Đá Sắc)** [Rock • Vật Lý • Pow 100 • Acc 80% • PP 5] | Yếu ×2.0: Water (Nước), Grass (Cỏ), Ice (Băng) ; Miễn nhiễm ×0.0: Electric (Điện)<br>*Chiến thuật:* Chỉ số gốc chuẩn Marowak (Ground, DEF 110); hạ bằng Special Water/Grass/Ice (×2.0). |
| **Moltres** (`#146`)<br>_Huyền Thoại Kanto (Capture Rate: 3 • BST 580)_ | 50 | Fire (Lửa) / Flying (Bay) | `90/100/90/125/85/90 (BST 580)` | Pressure (Áp Lực) | **Flamethrower (Phun Lửa)** [Fire • Đặc Biệt • Pow 90 • Acc 100% • PP 15]<br>**Air Slash (Trảm Không Khí)** [Flying • Đặc Biệt • Pow 75 • Acc 95% • PP 15]<br>**Heat Wave (Sóng Nhiệt)** [Fire • Đặc Biệt • Pow 95 • Acc 90% • PP 10]<br>**Roost (Đậu Nghỉ Hồi Máu)** [Flying • Trạng Thái • Pow — • Acc ∞ • PP 5] | Yếu ×4.0: Rock (Đá) ; Yếu ×2.0: Water (Nước), Electric (Điện) ; Miễn nhiễm ×0.0: Ground (Đất)<br>*Chiến thuật:* Fire/Flying yếu ×4.0 trước Rock! Cẩn thận khi Moltres dùng Roost sẽ tạm mất điểm yếu ×4.0 Rock xuống còn ×2.0. Dùng Stealth Rock/Water/Electric rút máu an toàn. |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `10.500` | Pokédollar: `24.000 ₽`
  - Cơ hội Thu phục Huyền Thoại: **Moltres (#146)** Lv.50 (Cam kết 3 chỉ số IV 31 hoàn hảo!)
  - TM (Danh mục Bách hóa Celadon & Rương Cinnabar chuẩn `07`): `TM13` **Sunny Day (Trời Nắng Gắt)** (Fire (Lửa) • Trạng Thái • Pow — • Acc ∞ • PP 5) và `TM50` **Heat Wave (Sóng Nhiệt)** (Fire (Lửa) • Đặc Biệt • Pow 95 • Acc 90% • PP 10)
  - Vật phẩm: `1× Flame Orb`, `1× Hỏa Linh Ấn Ký (Mở hiệu ứng ngọn lửa xanh thẩm mỹ cho Marowak)`
  - Trang phục Hệ Chế Tạo (Slot `Phụ kiện/Áo choàng` — Tier II chuẩn `03`): **Áo Choàng Tro Tàn Phát Quang (`Smoldering Ash Mantle`)** + `2× Lõi Nguyên Tố Lửa` thuộc **Bộ Tiên Phong Dung Nham (*Pyroclast Vanguard Suit* — Hệ Fire)** *(Set 4 món: Miễn Sốc Nhiệt & Bỏng Môi Trường, mở Lõi Hỏa Diệm & `+25%` HA)*

#### `SQ-23` — Mạng Lưới Từ Trường Nhà Máy Điện & Ánh Sáng Magnezone
- **Phân loại**: Khám Phá Địa Hình (BFS) • Biến Thể Lướt Sóng Điện • Săn Alpha • Trang Phục Hệ Electric/Steel | **Cấp độ khuyến nghị**: `Lv. 62–66`
- **Địa điểm**: Power Plant Sub-Core (Tầng Hầm Lõi Từ Trường B2 — Dưới Nhà Máy Điện Route 10)
- **Điều kiện mở khóa**: Hoàn thành `SQ-14` & `MQ-24` + Sở hữu `BFS-05 Surf` & `BFS-02 Flash`
- **NPC giao nhiệm vụ**: Giám Đốc Lưới Điện Watson Jr. (Power Plant Entrance) | **NPC trả nhiệm vụ**: Giám Đốc Lưới Điện Watson Jr.
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1: Sau khi thu phục Zapdos, một cánh cửa hầm từ trường dưới sàn Nhà Máy Điện mở ra; dùng **`BFS-02 Flash`** chiếu sáng hành lang tối tầng B2 và kích hoạt 4 cuộn dây Tesla theo thứ tự điện áp tăng dần.
  - Bước 2: Mang theo 1 chú **Magneton** trong đội hình và cho lên cấp ngay tại Phòng Lõi Từ Trường để kích hoạt trực tiếp tiến hóa đặc biệt **Magneton → Magnezone (#462)** ngay trước mắt Giám Đốc.
  - Bước 3: Khảo sát hồ sơ **Raichu Lướt Sóng Tâm Linh** (nghiên cứu cách dòng **Raichu** luyện tập lướt trên đuôi bằng xung điện từ — mở khóa hướng dẫn học chiêu `Surf` cho Pikachu/Raichu!).
  - Bước 4: Chặn đứng và thu phục/hạ gục **Alpha Electivire (Lv.65)** và **Alpha Magnezone (Lv.66)** đang hút cạn điện lưới Cerulean, đồng thời mở cổng **Co-op Raid 5★ Sào Huyệt Steelix & Metagross (Nhà máy Điện Tầng B2)** rơi **`TM56 Body Press`** (khớp 100% `07`!).
- **Dữ liệu Chiến đấu / Loài Trọng tâm — Trận Ổn Định Lõi Từ Trường — Alpha Electivire & Alpha Magnezone**:

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Electivire** (`#466`)<br>_Alpha Lõi Điện (ATK 123)_ | 65 | Electric (Điện) | `75/123/67/95/85/95 (BST 540)` | Motor Drive (Động Cơ Sấm) | **Wild Charge (Xung Điện Hoang Dã)** [Electric • Vật Lý • Pow 90 • Acc 100% • PP 15]<br>**Ice Punch (Đấm Băng)** [Ice • Vật Lý • Pow 75 • Acc 100% • PP 15]<br>**Earthquake (Động Đất)** [Ground • Vật Lý • Pow 100 • Acc 100% • PP 10]<br>**Thunder Punch (Đấm Sấm Sét)** [Electric • Vật Lý • Pow 75 • Acc 100% • PP 15] | Yếu ×2.0: Ground (Đất)<br>*Chiến thuật:* Motor Drive hút Electric tăng tốc; dùng Ground (Earthquake ×2.0) khắc chế tuyệt đối. |
| **Magnezone** (`#462`)<br>_Alpha Từ Trường (SpA 130 — Magnet Pull khóa Steel!)_ | 66 | Electric (Điện) / Steel (Thép) | `70/70/115/130/90/60 (BST 535)` | Magnet Pull (Từ Trường Giữ Chân)<br>*Cầm:* Magnet | **Thunderbolt (Mười Vạn Vôn)** [Electric • Đặc Biệt • Pow 90 • Acc 100% • PP 15]<br>**Flash Cannon (Pháo Quang Kim)** [Steel • Đặc Biệt • Pow 80 • Acc 100% • PP 10]<br>**Volt Switch (Chuyển Mạch Điện)** [Electric • Đặc Biệt • Pow 70 • Acc 100% • PP 20]<br>**Discharge (Phóng Điện Lan)** [Electric • Đặc Biệt • Pow 80 • Acc 100% • PP 15] | Yếu ×4.0: Ground (Đất) ; Yếu ×2.0: Fire (Lửa), Fighting (Giác Đấu) ; Miễn nhiễm ×0.0: Poison (Độc)<br>*Chiến thuật:* Electric/Steel yếu ×4.0 Ground, ×2.0 Fire & Fighting! Đừng đưa Pokémon hệ Steel vào trước khi hạ Magnezone. |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `12.800` | Pokédollar: `26.500 ₽`
  - TM (Mở khóa Co-op Raid 5★ Power Plant B2 Steelix/Metagross chuẩn 100% `07`): `TM56` **Body Press (Ép Thân Giáp Sắt)** (Fighting (Giác Đấu) • Vật Lý • Pow 80 • Acc 100% • PP 10) *(kèm bản sao bảo hiểm `TM34` **Flash Cannon (Pháo Quang Kim)** (Steel (Thép) • Đặc Biệt • Pow 80 • Acc 100% • PP 10) nếu chưa nhận ở `SQ-14`)*
  - Vật phẩm: `1× Electirizer`, `1× Cell Battery`, `1× Bí Kíp Raichu Lướt Sóng (Dạy chiêu Surf cho Pikachu/Raichu)`
  - Trang phục Hệ Chế Tạo (Slot `Áo/Giáp` — Tier II chuẩn `03`): **Áo Giáp Cao Su Tổng Hợp Dẫn Tụ (`Dielectric Capacitor Jacket` — Bộ Kỹ Sư Xung Điện *Voltstrike Engineer Rig*)** + **Quần Đai Cơ Khí & Ủng Khóa Từ Tính (`Exosuit Leg-Braces & Mag-Lock Boots` — Slot `Quần/Giày` Bộ Thiết Giáp Đúc Lò *Aegis Forgemaster Plate*)** + `2× Lõi Nguyên Tố Điện/Thép`

#### `SQ-24` — Đáy Biển Sevii & Kho Báu San Hô Của Kingdra
- **Phân loại**: Khám Phá Địa Hình (BFS) • Lặn Biển Dive & Whirlpool • Săn Alpha • Trang Phục Hệ Water/Dragon | **Cấp độ khuyến nghị**: `Lv. 64–68`
- **Địa điểm**: Seven Island → Rãnh Biển Sâu Tanoby Sea Trench (Vùng Nước Tối Đáy Đại Dương)
- **Điều kiện mở khóa**: Hoàn thành `MQ-26` (Đã mở trọn vẹn `BFS-08 Dive & Whirlpool`) & `MQ-29`
- **NPC giao nhiệm vụ**: Nhà Hải Dương Học Drake (Cảng Seven Island) | **NPC trả nhiệm vụ**: Nhà Hải Dương Học Drake
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1: Bơi ra vùng biển phía Nam Tanoby Ruins bằng **`BFS-05 Surf`**, kích hoạt **`BFS-08 Dive & Whirlpool`** (nhánh phá xoáy nước `Whirlpool`) đánh tan 3 xoáy nước khổng lồ bao quanh rạn san hô ngầm cổ đại.
  - Bước 2: Kích hoạt **`BFS-08 Dive`** lặn sâu xuống **Rãnh Biển Tanoby Trench** (và khám phá Đền Đá Ngầm Eo Biển Route 19–20 lấy Rương Bí mật **`TM43 Scald`** khớp 100% `07`!), thu thập **5× Ngọc Trai San Hô Huyền Bí**.
  - Bước 3: Dò tìm khoang báu vật cuối xác tàu cổ, chạm trán bộ đôi thống trị đáy biển **Alpha Gyarados (Lv.66)** và **Alpha Kingdra (Lv.68)** đang bảo vệ Rương San Hô Long Vương.
  - Bước 4: Đánh bại hoặc thu phục bộ đôi thủy quái để thu hồi **Vảy Rồng Đáy Biển** và **Rương Báu San Hô**, trở về mặt nước giao cho Drake chế tạo mảnh **Bộ Kình Ngư Triều Dâng** & **Bộ Long Kỵ Hoàng Gia**.
- **Dữ liệu Chiến đấu / Loài Trọng tâm — Trận Chiến Đáy Đại Dương — Alpha Gyarados & Alpha Kingdra**:

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Gyarados** (`#130`)<br>_Alpha Hộ Vệ (Nội tại Ẩn Moxie +1 ATK mỗi khi hạ địch!)_ | 66 | Water (Nước) / Flying (Bay) | `95/125/79/60/100/81 (BST 540)` | Moxie (Tự Tin Bùng Phát) [Ẩn] | **Waterfall (Vượt Thác)** [Water • Vật Lý • Pow 80 • Acc 100% • PP 15]<br>**Crunch (Nghiến Răng)** [Dark • Vật Lý • Pow 80 • Acc 100% • PP 15]<br>**Earthquake (Động Đất)** [Ground • Vật Lý • Pow 100 • Acc 100% • PP 10]<br>**Dragon Dance (Vũ Điệu Long Thần)** [Dragon • Trạng Thái • Pow — • Acc ∞ • PP 20] | Yếu ×4.0: Electric (Điện) ; Yếu ×2.0: Rock (Đá) ; Miễn nhiễm ×0.0: Ground (Đất)<br>*Chiến thuật:* Yếu ×4.0 trước Electric; hạ trước khi kịp kích hoạt Moxie hoặc Dragon Dance. |
| **Kingdra** (`#230`)<br>_Alpha Long Vương Đáy Biển (BST 540)_ | 68 | Water (Nước) / Dragon (Rồng) | `75/95/95/95/95/85 (BST 540)` | Swift Swim (Bơi Thần Tốc)<br>*Cầm:* Dragon Scale | **Hydro Pump (Thủy Pháo)** [Water • Đặc Biệt • Pow 110 • Acc 80% • PP 5]<br>**Dragon Pulse (Sóng Rồng)** [Dragon • Đặc Biệt • Pow 85 • Acc 100% • PP 10]<br>**Ice Beam (Tia Băng Giá)** [Ice • Đặc Biệt • Pow 90 • Acc 100% • PP 10]<br>**Rain Dance (Vũ Điệu Gọi Mưa)** [Water • Trạng Thái • Pow — • Acc ∞ • PP 5] | Yếu ×2.0: Dragon (Rồng), Fairy (Tiên)<br>*Chiến thuật:* Water/Dragon CHỈ CÓ 2 điểm yếu: Dragon và Fairy (×2.0)! Dùng Moonblast/Dazzling Gleam (Fairy miễn nhiễm Dragon!) là khắc tinh hoàn hảo. |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `13.500` | Pokédollar: `28.500 ₽`
  - TM (Rương Đền Đá Ngầm Eo Biển cần `BFS-05 Surf` + `BFS-08 Dive` chuẩn 100% `07`): `TM43` **Scald (Nước Sôi)** (Water (Nước) • Đặc Biệt • Pow 80 • Acc 100% • PP 15) *(và mở manh mối `TM36` **Dragon Pulse (Sóng Rồng)** (Dragon (Rồng) • Đặc Biệt • Pow 85 • Acc 100% • PP 10) tại `SQ-27`)*
  - Vật phẩm: `2× Dragon Scale`, `3× Big Pearl (Bán 22.500 ₽)`, `1× Damp Rock (Kéo dài Mưa lên 8 lượt)`
  - Trang phục Hệ Chế Tạo (Tier II–III chuẩn `03`): **Áo Choàng Sóng Bạc Tỏa Sương (`Silver-Tide Hydro Cape` — Slot `Phụ kiện/Áo choàng` Bộ Kình Ngư Triều Dâng *Tidecaller Diver Regalia*)** + **Mũ Chiến Giáp Sừng Rồng (`Wyrmhorn Crest Helm` — Slot `Mũ/Đầu` Bộ Long Kỵ Hoàng Gia *Draconic Sovereign Mantle*)** + `2× Lõi Nguyên Tố Nước/Rồng`

#### `SQ-25` — Thung Lũng Hoàng Hôn & Dấu Chân Sói Bóng Đêm
- **Phân loại**: Khám Phá Địa Hình (BFS) • Ngoại Lai & Bóng Tối • Săn Alpha • Trang Phục Hệ Dark/Fairy | **Cấp độ khuyến nghị**: `Lv. 65–69`
- **Địa điểm**: Five Island (Lost Cave — Hang Lạc Lối) & Seven Island (Sevault Canyon — Chỉ Ban Đêm `20:00–05:59` chuẩn `01`)
- **Điều kiện mở khóa**: Hoàn thành `MQ-28` + Sở hữu `BFS-04 Fly` & `BFS-02 Flash`
- **NPC giao nhiệm vụ**: Nhà Tâm Linh Học Selphy (Resort Gorgeous, Five Island) | **NPC trả nhiệm vụ**: Nhà Tâm Linh Học Selphy
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1: Đợi đồng hồ thế giới chuyển sang **Ban Đêm (`NIGHT_20_06`: `20:00–05:59` — thống nhất 100% giữa `01` Mục 1.3A, `02` & `03` Mục 4.1)**, dùng **`BFS-04 Fly`** tới Five Island và tiến vào mê cung **Lost Cave** (giải quy tắc số tảng đá: 3 đá → Đông, 6 đá → Nam, 9 đá → Tây, 12 đá → Bắc).
  - Bước 2: Dùng **`BFS-02 Flash`** soi sáng phòng ẩn cuối Lost Cave, thu thập **10× Mảnh Tinh Thể Bóng Tối & Tiên** và điều tra hiện tượng dị thường khiến những sinh vật ngoại lai quý hiếm dạt vào Sevii: **Mimikyu (#778)** và **Absol (#359)**.
  - Bước 3: Đối đầu **Alpha Mimikyu (Lv.66)** — chú ý Nội tại độc nhất **`Disguise`** chặn hoàn toàn 100% sát thương của đòn đầu tiên (mất lớp ngụy trang rồi mới chịu sát thương từ hit thứ 2!).
  - Bước 4: Bay sang đỉnh đá Hoàng Hôn tại Sevault Canyon (Seven Island), diện kiến và thu phục/đánh bại **Alpha Absol (Lv.69)** mang nội tại `Super Luck` chí mạng cao, nhận **Lõi Nguyên Tố Bóng Tối/Tiên** để chế tạo mảnh **Bộ Dạ Hành Ám Ảnh** & **Bộ Nguyệt Hoa Yêu Tinh**.
- **Dữ liệu Chiến đấu / Loài Trọng tâm — Trận Chiến Màn Đêm — Alpha Mimikyu & Alpha Absol**:

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Mimikyu** (`#778`)<br>_Alpha Ngoại Lai Hang Lạc Lối (Disguise chặn hit đầu!)_ | 66 | Ghost (Ma) / Fairy (Tiên) | `55/90/80/50/105/96 (BST 476)` | Disguise (Ngụy Trang) | **Play Rough (Đùa Thô Bạo)** [Fairy • Vật Lý • Pow 90 • Acc 90% • PP 10]<br>**Shadow Claw (Móng Vuốt Bóng Đêm)** [Ghost • Vật Lý • Pow 70 • Acc 100% • PP 15]<br>**Shadow Sneak (Bóng Đêm Đánh Lén)** [Ghost • Vật Lý • Pow 40 • Acc 100% • PP 30]<br>**Swords Dance (Kiếm Vũ)** [Normal • Trạng Thái • Pow — • Acc ∞ • PP 20] | Yếu ×2.0: Ghost (Ma), Steel (Thép) ; Miễn nhiễm ×0.0: Normal (Thường), Fighting (Giác Đấu), Dragon (Rồng)<br>*Chiến thuật:* Ghost/Fairy miễn nhiễm Normal, Fighting, Dragon (×0.0)! Chỉ yếu Ghost & Steel (×2.0). Dùng chiêu đánh nhiều hit (Bullet Seed/Rock Blast) hoặc Mold Breaker để xuyên Disguise. |
| **Absol** (`#359`)<br>_Alpha Sói Tai Ương (ATK 130 + Super Luck + Night Slash cực dễ Crit!)_ | 69 | Dark (Bóng Tối) | `65/130/60/75/60/75 (BST 465)` | Super Luck (Siêu May Mắn)<br>*Cầm:* Scope Lens | **Night Slash (Trảm Đêm)** [Dark • Vật Lý • Pow 70 • Acc 100% • PP 15]<br>**Sucker Punch (Đánh Úp Tức Thì)** [Dark • Vật Lý • Pow 70 • Acc 100% • PP 5]<br>**Play Rough (Đùa Thô Bạo)** [Fairy • Vật Lý • Pow 90 • Acc 90% • PP 10]<br>**Swords Dance (Kiếm Vũ)** [Normal • Trạng Thái • Pow — • Acc ∞ • PP 20] | Yếu ×2.0: Fighting (Giác Đấu), Bug (Côn Trùng), Fairy (Tiên) ; Miễn nhiễm ×0.0: Psychic (Tâm Linh)<br>*Chiến thuật:* Thuần Dark, DEF/SpD 60 mỏng; hạ nhanh bằng Fighting, Bug, Fairy (×2.0) — cẩn thận Sucker Punch ưu tiên +1 khi bạn chọn đòn tấn công! |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `14.200` | Pokédollar: `30.000 ₽`
  - TM (Bản thưởng bổ sung Lễ Hội Hoa Tiên & Mở khóa Co-op Raid 4★ Tháp Lavender chuẩn `07`): `TM37` **Play Rough (Đùa Thô Bạo)** (Fairy (Tiên) • Vật Lý • Pow 90 • Acc 90% • PP 10) và `TM52` **Nasty Plot (Âm Mưu Xảo Quyệt)** (Dark (Bóng Tối) • Trạng Thái • Pow — • Acc ∞ • PP 20)
  - Vật phẩm (Chuẩn 16 Poké Ball Season 1 của `03` Mục 3.5B; `Moon Ball` mở ở Season 2 Johto): `1× Scope Lens`, `5× Dusk Ball` (`×3.0` ban đêm `20:00–05:59`), `5× Luxury Ball` (`×2.0` Friendship)
  - Trang phục Hệ Chế Tạo (Tier II–III chuẩn `03`): **Áo Khoác Da Đen Hấp Thụ Ánh Sáng (`Shadow-Weave Trench Coat` — Slot `Áo/Giáp` Bộ Dạ Hành Ám Ảnh *Nightstalker Umbra Gear*)** + **Cánh Bướm Ánh Sáng & Dải Lụa Mơ Màng (`Luminous Gossamer Wings & Ribbon Shawl` — Slot `Phụ kiện/Áo choàng` Bộ Nguyệt Hoa Yêu Tinh *Moonblossom Enchanter Attire*)** + `2× Lõi Nguyên Tố Bóng Tối/Tiên`

#### `SQ-26` — Hầm Mỏ Thiên Thạch & Bản Thiết Kế Giáp Thép Metagross
- **Phân loại**: Khám Phá Địa Hình (BFS) • Săn Alpha Bán Huyền Thoại • Trang Phục Hệ Steel/Psychic | **Cấp độ khuyến nghị**: `Lv. 68–72`
- **Địa điểm**: Mt. Moon Crater Core (Hố Thiên Thạch Lõi Thép — Mở khóa sau MQ-28)
- **Điều kiện mở khóa**: Hoàn thành `MQ-28` + Sở hữu `BFS-03 Rock Smash` & `BFS-06 Strength`
- **NPC giao nhiệm vụ**: Nhà Vật Lý Thiên Văn Steven-Fanatic (Bảo Tàng Pewter City) | **NPC trả nhiệm vụ**: Nhà Vật Lý Thiên Văn (Bảo Tàng Pewter City)
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1: Nhận **Máy Dò Hợp Kim Thiên Thạch** tại Bảo Tàng Pewter City sau khi sóng địa chấn từ Network Machine làm lộ hố thiên thạch cổ sâu dưới đáy Mt. Moon.
  - Bước 2: Tiến vào **Mt. Moon Crater Core**, dùng **`BFS-06 Strength`** sắp xếp 4 khối nam châm khổng lồ mở cầu năng lượng và **`BFS-03 Rock Smash`** khai thác **12× Mảnh Tinh Thể Thép & Hợp Kim Thiên Thạch**.
  - Bước 3: Đối đầu **Alpha Steelix (Lv.69)** (DEF 200 cao nhất toàn bộ roster 181 loài!) đang trú ẩn trong mạch quặng sắt tinh khiết.
  - Bước 4: Tại tâm hố thiên thạch, thách đấu và có cơ hội thu phục **Alpha Metagross (#376, Lv.72, BST 600)** — siêu máy tính 4 bộ não hệ `Steel / Psychic`! Mang Hợp Kim về hoàn thiện **Bộ Thiết Giáp Đúc Lò** & **Bộ Tiên Tri Tinh Tú**.
- **Dữ liệu Chiến đấu / Loài Trọng tâm — Trận Chiến Hố Thiên Thạch — Alpha Steelix (DEF 200) & Alpha Metagross (BST 600)**:

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Steelix** (`#208`)<br>_Alpha Quặng Thép (DEF 200 đỉnh cao!)_ | 69 | Steel (Thép) / Ground (Đất) | `75/85/200/55/65/30 (BST 510)` | Sheer Force (Thuần Lực) [Ẩn] | **Iron Head (Thiết Đầu Công)** [Steel • Vật Lý • Pow 80 • Acc 100% • PP 15]<br>**Earthquake (Động Đất)** [Ground • Vật Lý • Pow 100 • Acc 100% • PP 10]<br>**Rock Slide (Lở Đá)** [Rock • Vật Lý • Pow 75 • Acc 90% • PP 10]<br>**Stealth Rock (Đá Ngầm)** [Rock • Trạng Thái • Pow — • Acc ∞ • PP 20] | Yếu ×2.0: Fire (Lửa), Water (Nước), Fighting (Giác Đấu), Ground (Đất) ; Miễn nhiễm ×0.0: Electric (Điện), Poison (Độc)<br>*Chiến thuật:* SpD chỉ 65! Đừng đánh Physical vào DEF 200 — dùng đòn Special Fire/Water/Ground (Flamethrower, Surf, Earth Power ×2.0). |
| **Metagross** (`#376`)<br>_Alpha Bán Huyền Thoại (BST 600 • ATK 135 / DEF 130)_ | 72 | Steel (Thép) / Psychic (Tâm Linh) | `80/135/130/95/90/70 (BST 600)` | Clear Body (Cơ Thể Thuần Khiết)<br>*Cầm:* Metal Coat | **Meteor Mash (Quyền Thiên Thạch)** [Steel • Vật Lý • Pow 90 • Acc 90% • PP 10]<br>**Zen Headbutt (Thiết Đầu Công Tâm Linh)** [Psychic • Vật Lý • Pow 80 • Acc 90% • PP 15]<br>**Earthquake (Động Đất)** [Ground • Vật Lý • Pow 100 • Acc 100% • PP 10]<br>**Bullet Punch (Đấm Viên Đạn)** [Steel • Vật Lý • Pow 40 • Acc 100% • PP 30] | Yếu ×2.0: Fire (Lửa), Ground (Đất), Ghost (Ma), Dark (Bóng Tối) ; Miễn nhiễm ×0.0: Poison (Độc)<br>*Chiến thuật:* Clear Body chặn hoàn toàn Intimidate/giảm chỉ số; Steel/Psychic yếu ×2.0 trước Fire, Ground, Ghost, Dark. |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `15.500` | Pokédollar: `34.000 ₽`
  - TM (Rương Victory Road / Co-op Raid 5★ Steelix & Metagross chuẩn `07`) & Sách Truyền Chiêu: `TM42` **Iron Head (Thiết Đầu Công)** (Steel (Thép) • Vật Lý • Pow 80 • Acc 100% • PP 15), `TM56` **Body Press (Ép Thân Giáp Sắt)** (Fighting (Giác Đấu) • Vật Lý • Pow 80 • Acc 100% • PP 10) và **Sách Truyền Chiêu (Move Tutor Scroll): Meteor Mash (Quyền Thiên Thạch)** (Steel (Thép) • Vật Lý • Pow 90 • Acc 90% • PP 10)
  - Vật phẩm: `2× Metal Coat`, `1× Assault Vest (+50% SpD, chỉ dùng chiêu tấn công)`, `3× Heavy Ball`
  - Trang phục Hệ Chế Tạo (Tier III chuẩn `03`): **Khiên Năng Lượng Gắn Vai & Áo Choàng Lưới Thép (`Shoulder Aegis & Chainmail Cloak` — Slot `Phụ kiện/Áo choàng` Bộ Thiết Giáp Đúc Lò *Aegis Forgemaster Plate*)** + **Quần Lụa Không Trọng Lực & Giày Niệm Khí (`Levitation Silk Trousers & Astral Slippers` — Slot `Quần/Giày` Bộ Tiên Tri Tinh Tú *Astral Seer Robes*)** + `2× Dấu Ấn Boss Raid 5★ Thép`

#### `SQ-27` — Cơn Lốc Cát Hang Rồng & Thử Thách Sư Phụ Rồng Lance
- **Phân loại**: Khám Phá Địa Hình (BFS) • Săn Song Alpha BST 600 • Trang Phục Hệ Ground/Rock/Dragon | **Cấp độ khuyến nghị**: `Lv. 70–75`
- **Địa điểm**: Route 23 → Victory Road Secret Grotto (Động Rồng Bão Cát Ẩn Sau Thác Ngầm Tầng 3F)
- **Điều kiện mở khóa**: Hoàn thành `MQ-29` + Sở hữu `BFS-06 Strength` & `BFS-07 Waterfall`
- **NPC giao nhiệm vụ**: Thiên Vương Lance (Cổng Bắc Victory Road / Route 23) | **NPC trả nhiệm vụ**: Thiên Vương Lance
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1: Trò chuyện với Thiên Vương Lance tại Route 23 đang khảo sát luồng khí bão cát bất thường rò rỉ từ thác nước ngầm sâu trong hang Victory Road tầng 3F.
  - Bước 2: Dùng **`BFS-07 Waterfall`** vượt ngược dòng thác cát và **`BFS-06 Strength`** đẩy mở cánh cổng đá cổ để tiến vào **Động Rồng Bão Cát (Secret Dragon Grotto)** — khu vực luôn duy trì hiệu ứng thời tiết **Sandstorm** vĩnh viễn!
  - Bước 3: Thu thập **6× Vảy Cát Long Vương** nằm rải rác quanh hố cát lún (cảnh giác hiệu ứng mất 1/16 HP mỗi lượt nếu đội hình không phải Hệ `Rock`/`Ground`/`Steel` hoặc không có Nội tại `Overcoat`/`Magic Guard`).
  - Bước 4: Tham gia **Trận Đấu Đôi (Double Battle — Hỗ trợ Party Co-op 2 người!)** đối đầu 2 Quái Thú Bán Huyền Thoại BST 600 tối thượng: **Alpha Tyranitar (Lv.73)** gọi Bão Cát (`Sand Stream`) phối hợp cùng **Alpha Garchomp (Lv.74)** (`Rough Skin`)!
  - Bước 5: Chiến thắng để nhận **`TM36 Dragon Pulse`** trực tiếp từ Sư Phụ Rồng Lance (khớp 100% `07`!) cùng mảnh **Bộ Long Kỵ Hoàng Gia** & **Bộ Du Mục Sa Mạc**.
- **Dữ liệu Chiến đấu / Loài Trọng tâm — Song Đấu Bão Cát BST 600 — Alpha Tyranitar (#248) & Alpha Garchomp (#445)**:

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Tyranitar** (`#248`)<br>_Alpha Triệu Hồi Bão Cát (BST 600)_ | 73 | Rock (Đá) / Dark (Bóng Tối) | `100/134/110/95/100/61 (BST 600)` | Sand Stream (Triệu Hồi Bão Cát)<br>*Cầm:* Smooth Rock | **Stone Edge (Lưỡi Đá Sắc)** [Rock • Vật Lý • Pow 100 • Acc 80% • PP 5]<br>**Crunch (Nghiến Răng)** [Dark • Vật Lý • Pow 80 • Acc 100% • PP 15]<br>**Earthquake (Động Đất)** [Ground • Vật Lý • Pow 100 • Acc 100% • PP 10]<br>**Dragon Dance (Vũ Điệu Long Thần)** [Dragon • Trạng Thái • Pow — • Acc ∞ • PP 20] | Yếu ×4.0: Fighting (Giác Đấu) ; Yếu ×2.0: Water (Nước), Grass (Cỏ), Ground (Đất), Bug (Côn Trùng), Steel (Thép), Fairy (Tiên) ; Miễn nhiễm ×0.0: Psychic (Tâm Linh)<br>*Chiến thuật:* Rock/Dark yếu ×4.0 Fighting! Dưới Bão Cát SpD của Tyranitar tăng ×1.5 (lên tương đương 150) — ưu tiên đòn Physical Fighting (Close Combat, Brick Break). |
| **Garchomp** (`#445`)<br>_Alpha Cá Mập Đất (BST 600 • SPE 102!)_ | 74 | Dragon (Rồng) / Ground (Đất) | `108/130/95/80/85/102 (BST 600)` | Rough Skin (Da Nhám) [Ẩn]<br>*Cầm:* Rocky Helmet | **Earthquake (Động Đất)** [Ground • Vật Lý • Pow 100 • Acc 100% • PP 10]<br>**Dragon Claw (Vuốt Rồng)** [Dragon • Vật Lý • Pow 80 • Acc 100% • PP 15]<br>**Stone Edge (Lưỡi Đá Sắc)** [Rock • Vật Lý • Pow 100 • Acc 80% • PP 5]<br>**Swords Dance (Kiếm Vũ)** [Normal • Trạng Thái • Pow — • Acc ∞ • PP 20] | Yếu ×4.0: Ice (Băng) ; Yếu ×2.0: Dragon (Rồng), Fairy (Tiên) ; Miễn nhiễm ×0.0: Electric (Điện)<br>*Chiến thuật:* Dragon/Ground yếu ×4.0 Ice! Đánh bằng Special Ice (Ice Beam, Blizzard) để tránh phản sát thương từ Rough Skin + Rocky Helmet! |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `18.000` | Pokédollar: `42.000 ₽`
  - TM (Thưởng Thử thách Sư phụ Rồng Lance Route 23 & Rương Hang Diglett chuẩn 100% `07`) & Sách Truyền Chiêu: `TM36` **Dragon Pulse (Sóng Rồng)** (Dragon (Rồng) • Đặc Biệt • Pow 85 • Acc 100% • PP 10), `TM44` **Earth Power (Địa Lực Phun Trào)** (Ground (Đất) • Đặc Biệt • Pow 90 • Acc 100% • PP 10) và **Sách Truyền Chiêu (Move Tutor Scroll): Outrage (Long Nộ Cuồng Loạn)** (Dragon (Rồng) • Vật Lý • Pow 120 • Acc 100% • PP 10)
  - Vật phẩm: `1× Smooth Rock`, `1× Rocky Helmet`, `2× Rare Candy`
  - Trang phục Hệ Tam Hệ Chế Tạo (Tier III chuẩn `03` Mục 4.1): **Chiến Giáp Vảy Rồng Cổ Đại (`Ancient Dragonscale Cuirass` — Slot `BODY` thuộc Bộ Long Kỵ Hoàng Gia *Draconic Sovereign Mantle* — Hệ Dragon)** + **Áo Choàng Cát Vàng & Xẻng Dò Hóa Thạch (`Ochre Sand Cloak & Fossil Detector` — Slot `ACCESSORY_CLOAK` thuộc Bộ Du Mục Sa Mạc *Duneshatter Nomad Armor* — Hệ Ground)** + `2× Dấu Ấn Boss Raid 5★ Đất/Đá/Rồng` (nâng cấp Tier III **Bộ Thợ Mỏ Cự Thạch — *Monolith Excavator Suit* — Hệ Rock**, **Bộ Du Mục Sa Mạc** & **Bộ Long Kỵ Hoàng Gia**)

#### `SQ-28` — Đền Thờ Sóng Ba Động & Thử Thách Lucario – Gardevoir – Greninja – Dragapult
- **Phân loại**: Khám Phá Địa Hình (BFS) • Đỉnh Cao Ngoại Lai • Trang Phục Đại Sư 18 Hệ | **Cấp độ khuyến nghị**: `Lv. 74–80`
- **Địa điểm**: Navel & Birth Sanctuary (Hòn Đảo Giao Thoa Sóng Ba Động — Phía Đông Nam Seven Island)
- **Điều kiện mở khóa**: Hoàn thành `MQ-31` & tối thiểu 5 nhiệm vụ trong nhóm `SQ-19` → `SQ-27` + Sở hữu đủ cả 8 Buddy Field Skills (`BFS-01` → `BFS-08`)
- **NPC giao nhiệm vụ**: Đại Sư Trang Phục & Sóng Ba Động Riley (Cảng Seven Island) | **NPC trả nhiệm vụ**: Đại Sư Riley (Navel Sanctuary Altar)
- **Chuỗi bước thực hiện chi tiết**:
  - Bước 1: Sử dụng **`BFS-04 Fly`** tới Đảo Giao Thoa ở rìa Đông Nam Quần Đảo Sevii, sau đó phối hợp **`BFS-05 Surf` + `BFS-08 Dive & Whirlpool` + `BFS-07 Waterfall`** vượt qua 4 cổng nguyên tố dẫn vào **Đền Thờ Sóng Ba Động (Aura Sanctuary)**.
  - Bước 2: Giải câu đố **Bốn Đài Khắc Hệ 18 Nguyên Tố** bằng cách đặt các Pokémon tương ứng vào 4 vị trí cộng hưởng để đánh thức 4 Chiến Binh Ngoại Lai Tinh Anh nhất của roster 181 loài.
  - Bước 3: Chinh phục liên hoàn **4 Thử Thách Cộng Hưởng** (hoặc tổ đội Co-op 2–4 người): đối đầu **Alpha Lucario**, **Alpha Gardevoir**, **Alpha Greninja** (`Protean` đổi hệ theo mọi chiêu!) và **Alpha Dragapult** (SPE 142 nhanh nhất nhóm Bán Huyền Thoại!).
  - Bước 4: Thu thập đủ **4 Ấn Ký Tứ Tượng** (mở khóa quyền thu phục hoang dã 4 loài trong Sanctuary & mở cổng Co-op Raid 5★ Gardevoir/Sylveon/Clefable rơi **`TM60 Moonblast`** khớp `07`!), hoàn tất nghi lễ với Đại Sư Riley nhận Ngoại hình Ảo hóa Đại Sư 18 Hệ + Phiếu nâng cấp Tier IV.
- **Dữ liệu Chiến đấu / Loài Trọng tâm — Tứ Đại Chiến Binh Ngoại Lai Đỉnh Cao — Lucario, Gardevoir, Greninja & Dragapult**:

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Lucario** (`#448`)<br>_Vệ Binh Sóng Ba Động (BST 525)_ | 75 | Fighting (Giác Đấu) / Steel (Thép) | `70/110/70/115/70/90 (BST 525)` | Inner Focus (Tập Trung Nội Tâm) | **Aura Sphere (Cầu Sóng Ba Động)** [Fighting • Đặc Biệt • Pow 80 • Acc ∞ • PP 20]<br>**Flash Cannon (Pháo Quang Kim)** [Steel • Đặc Biệt • Pow 80 • Acc 100% • PP 10]<br>**Close Combat (Cận Chiến Toàn Lực)** [Fighting • Vật Lý • Pow 120 • Acc 100% • PP 5]<br>**Extreme Speed (Thần Tốc)** [Normal • Vật Lý • Pow 80 • Acc 100% • PP 5] | Yếu ×2.0: Fire (Lửa), Fighting (Giác Đấu), Ground (Đất) ; Miễn nhiễm ×0.0: Poison (Độc)<br>*Chiến thuật:* Fighting/Steel yếu ×2.0 trước Fire, Fighting, Ground; đánh phủ cực mạnh cả Physical lẫn Special. |
| **Gardevoir** (`#282`)<br>_Vệ Binh Tâm Linh Tiên (SpA 125 / SpD 115)_ | 75 | Psychic (Tâm Linh) / Fairy (Tiên) | `68/65/65/125/115/80 (BST 518)` | Trace (Sao Chép Nội Tại) | **Moonblast (Nguyệt Pháo)** [Fairy • Đặc Biệt • Pow 95 • Acc 100% • PP 15]<br>**Psychic (Niệm Lực)** [Psychic • Đặc Biệt • Pow 90 • Acc 100% • PP 10]<br>**Mystical Fire (Hỏa Pháp Huyền Bí)** [Fire • Đặc Biệt • Pow 75 • Acc 100% • PP 10]<br>**Calm Mind (Tĩnh Tâm)** [Psychic • Trạng Thái • Pow — • Acc ∞ • PP 20] | Yếu ×2.0: Poison (Độc), Ghost (Ma), Steel (Thép) ; Miễn nhiễm ×0.0: Dragon (Rồng)<br>*Chiến thuật:* Psychic/Fairy yếu ×2.0 trước Poison, Ghost, Steel; DEF 65 mỏng, ưu tiên đòn Physical Steel/Poison. |
| **Greninja** (`#658`)<br>_Vệ Binh Nhẫn Giả (SPE 122 + Protean đổi hệ theo chiêu!)_ | 76 | Water (Nước) / Dark (Bóng Tối) | `72/95/67/103/71/122 (BST 530)` | Protean (Biến Hóa Hệ) [Ẩn] | **Water Shuriken (Phi Tiêu Nước)** [Water • Đặc Biệt • Pow 15 • Acc 100% • PP 20]<br>**Dark Pulse (Sóng Hắc Ám)** [Dark • Đặc Biệt • Pow 80 • Acc 100% • PP 15]<br>**Ice Beam (Tia Băng Giá)** [Ice • Đặc Biệt • Pow 90 • Acc 100% • PP 10]<br>**U Turn (Quay Đầu Đổi Người)** [Bug • Vật Lý • Pow 70 • Acc 100% • PP 20] | Yếu ×2.0: Grass (Cỏ), Electric (Điện), Fighting (Giác Đấu), Bug (Côn Trùng), Fairy (Tiên) ; Miễn nhiễm ×0.0: Psychic (Tâm Linh)<br>*Chiến thuật:* Protean biến hệ Greninja thành đúng hệ chiêu nó sắp dùng (nhận STAB ×1.5 mọi chiêu); đoán chiêu để phản công! |
| **Dragapult** (`#887`)<br>_Thủ Lĩnh Đền Thờ (BST 600 • SPE 142!)_ | 78 | Dragon (Rồng) / Ghost (Ma) | `88/120/75/100/75/142 (BST 600)` | Infiltrator (Thâm Nhập)<br>*Cầm:* Sitrus Berry | **Dragon Darts (Song Tiễn Long Hồn)** [Dragon • Vật Lý • Pow 50 • Acc 100% • PP 10]<br>**Shadow Ball (Cầu Bóng Ma)** [Ghost • Đặc Biệt • Pow 80 • Acc 100% • PP 15]<br>**Flamethrower (Phun Lửa)** [Fire • Đặc Biệt • Pow 90 • Acc 100% • PP 15]<br>**U Turn (Quay Đầu Đổi Người)** [Bug • Vật Lý • Pow 70 • Acc 100% • PP 20] | Yếu ×2.0: Ice (Băng), Ghost (Ma), Dragon (Rồng), Dark (Bóng Tối), Fairy (Tiên) ; Miễn nhiễm ×0.0: Normal (Thường), Fighting (Giác Đấu)<br>*Chiến thuật:* Dragon/Ghost yếu ×2.0 trước Ice, Ghost, Dragon, Dark, Fairy; Dragon Darts bắn 2 mũi tên Pow 50 mỗi mũi, Infiltrator xuyên Substitute/Screens! |

- **Phần thưởng hoàn thành cụ thể**:
  - Trainer EXP: `25.000` | Pokédollar: `60.000 ₽`
  - Mở khóa Khu Bảo Tồn Đền Thờ: Cho phép thu phục hoang dã **Lucario**, **Gardevoir**, **Greninja**, **Dragapult** (1 lần/tuần)
  - TM (Mở khóa Co-op Raid 5★ Đền Tiên Gardevoir/Sylveon/Clefable chuẩn 100% `07`) & Sách Truyền Chiêu: `TM60` **Moonblast (Nguyệt Pháo)** (Fairy (Tiên) • Đặc Biệt • Pow 95 • Acc 100% • PP 15) và **Sách Truyền Chiêu (Move Tutor Scroll): Brave Bird (Thần Điểu Xung Kích)** (Flying (Bay) • Vật Lý • Pow 120 • Acc 100% • PP 15)
  - Vật phẩm: `1× Ability Patch (Đổi sang Nội tại Ẩn)`, `2× Bottle Cap`, `3× Phiếu Đổi Bản Vẽ Trang Phục Hệ`
  - Ngoại hình Ảo hóa Tối Thượng (Wardrobe Transmog — 0% PvP Rank): **Bộ Lễ Phục Đại Sư 18 Hệ (Prismatic 18-Type Master Attire Transmog — tự đổi hiệu ứng hào quang 18 màu theo Bộ Trang phục Hệ đang mặc ở Tầng Chức Năng; kèm `2× Huy Chương Raid 6★` nâng cấp Tier IV Masterwork)**

---

## Phần 4: Chuỗi Nhiệm Vụ Nghiên Cứu Pokédex (`RQ-01` → `RQ-10`)

Hệ thống Nghiên cứu Pokédex biến việc thu thập **181 loài Pokémon** thành một lộ trình thăng tiến có chiều sâu lâu dài cho người chơi yêu thích khám phá, săn Shiny và nghiên cứu chiến thuật khắc hệ — đồng bộ trực tiếp với **5 Trợ Lý Giáo Sư Oak (`01` Mục 2.1)** và trao **Bản Đồ Biển Cổ (`Old Sea Map`)** ngay tại cột mốc **150/150 Kanto Pokédex (`RQ-08`)** để mở khóa hành trình tìm gặp Thủy Tổ **Mew (`MQ-32` — Lv.30 Canon)**, đồng thời mở tiếp cột mốc tối thượng **180/181 Expansion Pokédex (`RQ-10`)** cho thử thách Endgame.

### 4.1 Cơ Chế Nghiên Cứu Từng Loài (Species Research Mastery Lv.0 → Lv.10)

Mỗi loài Pokémon trong danh sách 181 loài đều có thẻ nghiên cứu độc lập tích lũy **Điểm Nghiên Cứu Loài (Species Research Level từ 0 đến 10)**. Khi một loài đạt **Lv.10 (`Species Mastered`)**, dữ liệu loài đó được chứng thực hoàn chỉnh và thưởng thêm `+50 Điểm Nghiên Cứu Tổng`.

| Hành Động Nghiên Cứu Thực Địa | Điểm Loài (Tới Lv.10) | Giới Hạn Đếm / Loài | Điểm Tổng Cộng Vào Cấp Nhà Nghiên Cứu |
|---|---:|---:|---:|
| Gặp gỡ và quét lần đầu ngoài tự nhiên / trận đấu | `+1` | 1 lần | `+5 điểm` |
| Bắt thành công loài đó (thêm thưởng nếu dùng đòn `False Swipe` hoặc bắt khi HP < 30%) | `+2` | Tối đa 5 lần | `+10 điểm / lần` |
| Tiến hóa thành loài đó (hoặc ấp nở từ trứng tại Daycare `SQ-17`) | `+3` | 1 lần | `+25 điểm` |
| Quan sát sử dụng hoặc hạ gục loài đó bằng **Chiêu Khắc Hệ (`×2.0` hoặc `×4.0`)** | `+1` | Tối đa 3 lần | `+8 điểm / lần` |
| Quan sát kích hoạt **Nội tại (Ability)** đặc trưng của loài trong chiến đấu | `+2` | 1 lần | `+15 điểm` |
| Bắt thành công biến thể **Alpha Pokémon** của loài | `+3` | Tối đa 2 lần | `+40 điểm / lần` |
| Bắt hoặc gặp thành công biến thể **Shiny Pokémon** của loài | `+5` | 1 lần | `+100 điểm` |
| Đưa loài đó đạt mốc Độ Thân Mật Buddy (`Friendship ≥ 160`) | `+2` | 1 lần | `+20 điểm` |

**Đặc quyền Vĩnh viễn khi đạt `Species Mastered (Lv.10)` cho một loài**:
1. **Tăng Tỷ Lệ Gặp Shiny Riêng Cho Loài Đó (`+1 Roll Shiny`)**: Tỷ lệ cơ bản `1/4096` tăng lên `2/4096` (`~1/2048`), cộng dồn trực tiếp với **Shiny Charm (`RQ-08`: `+2 Rolls`)** thành `4/4096` (`1/1024`), và khi săn trong **Sự kiện Thời tiết Động (`WE-05` → `WE-08`: `+4 Rolls`)** đạt mức tối đa **`8/4096` (`1/512`)**!
2. **Tăng Tỷ Lệ Rơi Nguyên Liệu Trang Phục Hệ (`+25%`)**: Hỗ trợ chế tạo và nâng cấp Tier I–IV cho 18 Bộ Trang Phục Hệ chuẩn `03`.
3. **Hiển Thị Quét Chi Tiết Trên Scanner**: Nhìn thấy trực tiếp đánh giá xếp hạng IV (`C / B / A / S / S+`) và dấu hiệu mang Nội tại Ẩn trước khi ném bóng.

### 4.2 Bảng Tham Chiếu Chuẩn 18 Hệ Tấn Công (Phục Vụ Mục Tiêu Khắc Hệ `RQ-05`)

Toàn bộ hệ số khắc hệ dưới đây trích xuất nguyên bản từ `docs/plan/data/types_18.json` để người chơi và hệ thống kiểm tra mục tiêu `OBSERVE_TYPE_ADVANTAGE` đối chiếu chuẩn xác:

| # | Hệ Tấn Công (Attacking Type) | Hiệu Quả Cực Đại (`×2.0`) | Kém Hiệu Quả (`×0.5`) | Vô Hiệu (`×0.0`) |
|---:|---|---|---|---|
| 1 | **Normal (Thường)** | Không có | Rock (Đá), Steel (Thép) | Ghost (Ma) |
| 2 | **Fire (Lửa)** | Bug (Côn Trùng), Steel (Thép), Grass (Cỏ), Ice (Băng) | Rock (Đá), Fire (Lửa), Water (Nước), Dragon (Rồng) | Không có |
| 3 | **Water (Nước)** | Ground (Đất), Rock (Đá), Fire (Lửa) | Water (Nước), Grass (Cỏ), Dragon (Rồng) | Không có |
| 4 | **Grass (Cỏ)** | Ground (Đất), Rock (Đá), Water (Nước) | Flying (Bay), Poison (Độc), Bug (Côn Trùng), Steel (Thép), Fire (Lửa), Grass (Cỏ), Dragon (Rồng) | Không có |
| 5 | **Electric (Điện)** | Flying (Bay), Water (Nước) | Grass (Cỏ), Electric (Điện), Dragon (Rồng) | Ground (Đất) |
| 6 | **Ice (Băng)** | Flying (Bay), Ground (Đất), Grass (Cỏ), Dragon (Rồng) | Steel (Thép), Fire (Lửa), Water (Nước), Ice (Băng) | Không có |
| 7 | **Fighting (Giác Đấu)** | Normal (Thường), Rock (Đá), Steel (Thép), Ice (Băng), Dark (Bóng Tối) | Flying (Bay), Poison (Độc), Bug (Côn Trùng), Psychic (Tâm Linh), Fairy (Tiên) | Ghost (Ma) |
| 8 | **Poison (Độc)** | Grass (Cỏ), Fairy (Tiên) | Poison (Độc), Ground (Đất), Rock (Đá), Ghost (Ma) | Steel (Thép) |
| 9 | **Ground (Đất)** | Poison (Độc), Rock (Đá), Steel (Thép), Fire (Lửa), Electric (Điện) | Bug (Côn Trùng), Grass (Cỏ) | Flying (Bay) |
| 10 | **Flying (Bay)** | Fighting (Giác Đấu), Bug (Côn Trùng), Grass (Cỏ) | Rock (Đá), Steel (Thép), Electric (Điện) | Không có |
| 11 | **Psychic (Tâm Linh)** | Fighting (Giác Đấu), Poison (Độc) | Steel (Thép), Psychic (Tâm Linh) | Dark (Bóng Tối) |
| 12 | **Bug (Côn Trùng)** | Grass (Cỏ), Psychic (Tâm Linh), Dark (Bóng Tối) | Fighting (Giác Đấu), Flying (Bay), Poison (Độc), Ghost (Ma), Steel (Thép), Fire (Lửa), Fairy (Tiên) | Không có |
| 13 | **Rock (Đá)** | Flying (Bay), Bug (Côn Trùng), Fire (Lửa), Ice (Băng) | Fighting (Giác Đấu), Ground (Đất), Steel (Thép) | Không có |
| 14 | **Ghost (Ma)** | Ghost (Ma), Psychic (Tâm Linh) | Dark (Bóng Tối) | Normal (Thường) |
| 15 | **Dragon (Rồng)** | Dragon (Rồng) | Steel (Thép) | Fairy (Tiên) |
| 16 | **Dark (Bóng Tối)** | Ghost (Ma), Psychic (Tâm Linh) | Fighting (Giác Đấu), Dark (Bóng Tối), Fairy (Tiên) | Không có |
| 17 | **Steel (Thép)** | Rock (Đá), Ice (Băng), Fairy (Tiên) | Steel (Thép), Fire (Lửa), Water (Nước), Electric (Điện) | Không có |
| 18 | **Fairy (Tiên)** | Fighting (Giác Đấu), Dragon (Rồng), Dark (Bóng Tối) | Poison (Độc), Steel (Thép), Fire (Lửa) | Không có |

### 4.3 Bảng Mốc Trợ Lý Giáo Sư Oak & Chi Tiết 10 Cấp Bậc Nhà Nghiên Cứu (`RQ-01` → `RQ-10`)

#### Bảng Đối Soát Mốc Thưởng 5 Trợ Lý Giáo Sư Oak (Đồng Bộ 100% `01_storyline_canon.md` Mục 2.1)

| Mốc Số Loài Đã Bắt | Vị Trí Trợ Lý / Giáo Sư Oak | Liên Kết Nhiệm Vụ | Phần Thưởng Chuẩn Canon (`01` Mục 2.1 & `07`) |
|---|---|---|---|
| **10 loài** | Trạm gác Đông Route 2 (sau Hang Diglett) | `SQ-15` | **`BFS-02 Flash`** (Chiếu Sáng Hang Động — yêu cầu Boulder Badge) |
| **15 loài** | Trạm gác Đông Route 2 / Phòng Lab Oak | `RQ-01` & `SQ-01` | **`TM27 False Swipe`** (Đòn Nhẹ Giữ 1 HP) + Pokédex Scanner Lv.1 |
| **20 loài** | Tầng 2 Trạm kiểm soát Route 11 (Đông Vermilion) | `RQ-02` (Mốc 1) | **Itemfinder (Máy Dò Vật Phẩm Ẩn)** |
| **30 loài** | Tầng 2 Trạm kiểm soát Route 15 (Đông Fuchsia) | `RQ-02` (Mốc 2) | **Exp. Share (Bộ Chia EXP Tổ Đội)** |
| **40 loài** | Tầng 2 Trạm kiểm soát Route 16 (Tây Celadon) | `RQ-03` (Mốc 1) | **Amulet Coin (Nhân đôi Pokédollar thắng Trainer)** |
| **50 loài** | Pokémon Center Route 10 (Chân Rock Tunnel) | `RQ-03` (Mốc 2) | **Everstone (Đá Vĩnh Cửu giữ nguyên tiến hóa & di truyền 100% Nature)** |
| **60 loài (+ Vô Địch)** | Phòng Lab Giáo Sư Oak (Pallet Town) | `RQ-04` & `MQ-24` | **Mở Khóa National / Expansion Pokédex (181 loài)** theo đúng `01_storyline_canon.md` Mục 2.1 |
| **150/150 Kanto Dex** | Phòng Lab Oak & Celadon Condominiums 3F | `RQ-08` → `MQ-32` | **Shiny Charm** + **Old Sea Map (Bản Đồ Biển Cổ mở khóa `MQ-32` Mew Lv.30)** |

#### `RQ-01` — Cấp 1 — Tập Sự Nghiên Cứu (Novice Fieldhand)
- **Điều kiện thăng hạng**: Bắt ≥ `15 loài` Pokédex + Đạt `150 Điểm Nghiên Cứu` *(Lưu ý: Mốc 10 loài trước đó đã mở **`BFS-02 Flash`** tại Trợ lý Oak Route 2 ở `SQ-15`)*
- **NPC xét duyệt & trao thưởng**: Giáo Sư Oak (Pallet Town) / Trợ Lý Oak tại Trạm gác Route 2
- **Hạng mục nhiệm vụ nghiên cứu chi tiết**:
  - Đăng ký tối thiểu **15 loài Pokémon** khác nhau vào Pokédex (bao gồm các loài cơ bản Route 1, Route 2, Viridian Forest và Mt. Moon).
  - Thực hiện ít nhất 5 lần quan sát chiêu thức đánh Khắc Hệ (×2.0 hoặc ×4.0) trong trận đấu.
  - Đạt cấp Nghiên Cứu Loài Lv.5 cho tối thiểu 2 loài bất kỳ (ví dụ Pidgey và Pikachu).
- **Phần thưởng Độc Quyền Cấp Bậc**:
  - Nâng cấp Công cụ: **Pokédex Scanner Lv.1** (Hiển thị trực tiếp Hệ & Hệ số khắc hệ ×2.0/×4.0/×0.5/×0.0 ngay trên thanh máu địch!)
  - TM (Trợ lý Oak Route 2 — mốc 15 loài khớp `07`): `TM27` **False Swipe (Nhát Chém Giữ 1 HP)** (Normal (Thường) • Vật Lý • Pow 40 • Acc 100% • PP 40) *(Tự động cấp nếu chưa nhận từ `SQ-01`; nếu đã có đổi thành `5× Great Ball` + `2.000 ₽`)*
  - Trainer EXP: `1.000` | Pokédollar: `5.000 ₽`
  - Vật phẩm: `10× Great Ball`, `5× Razz Berry` | Danh hiệu: *Tập Sự Phòng Lab*

#### `RQ-02` — Cấp 2 — Quan Sát Viên Thực Địa (Field Observer)
- **Điều kiện thăng hạng**: Bắt ≥ `30 loài` Pokédex (Mốc phụ Trợ lý Oak: `20 loài` Route 11 & `30 loài` Route 15) + Đạt `400 Điểm Nghiên Cứu` + `10 pha Super Effective`
- **NPC xét duyệt & trao thưởng**: Trợ Lý Giáo Sư Oak tại Trạm Route 11 (20 loài) & Trạm Route 15 (30 loài)
- **Hạng mục nhiệm vụ nghiên cứu chi tiết**:
  - Đạt mốc **20 loài** gặp Trợ Lý Oak tại tầng 2 Trạm Route 11 nhận ngay **Itemfinder (Máy Dò Vật Phẩm Ẩn)** (khớp `01` Mục 2.1).
  - Đạt mốc **30 loài** gặp Trợ Lý Oak tại tầng 2 Trạm Route 15 nhận **Exp. Share Module (Bộ Chia EXP)** (khớp `01` Mục 2.1).
  - Ghi nhận 10 pha ra đòn Khắc Hệ (×2.0/×4.0) thuộc ít nhất 6 hệ tấn công khác nhau và hoàn thiện **Mastered Lv.10** cho 3 loài đầu tiên.
- **Phần thưởng Độc Quyền Cấp Bậc**:
  - Bảo Vật Trợ Lý Oak (Mốc 20 & 30 loài): **Itemfinder** (Route 11) + **Exp. Share Module** (Route 15 — Chia 50% EXP cho 5 Pokémon dự bị)
  - Trainer EXP: `2.200` | Pokédollar: `8.000 ₽`
  - TM (Bản thưởng sớm từ danh mục Bách hóa Celadon): `TM19` **Thunder Wave (Sóng Điện Tê Liệt)** (Electric (Điện) • Trạng Thái • Pow — • Acc 90% • PP 20) *(Gây Tê Liệt tăng hệ số bắt ×1.5!)*
  - Nguyên liệu Trang phục Hệ (Tier I): `10× Mảnh Tinh Thể Thường` (chế tạo **Bộ Lữ Khách Nguyên Bản — Wanderer's Classic Attire** tại Xưởng Rèn) + Ngoại hình Ảo hóa *Mũ Thực Địa Oak*

#### `RQ-03` — Cấp 3 — Chuyên Viên Sinh Thái (Habitat Analyst)
- **Điều kiện thăng hạng**: Bắt ≥ `50 loài` Pokédex (Mốc phụ Trợ lý Oak: `40 loài` Route 16 & `50 loài` Route 10) + Đạt `750 Điểm Nghiên Cứu` + `10 loài Mastered Lv.10`
- **NPC xét duyệt & trao thưởng**: Trợ Lý Giáo Sư Oak tại Trạm Route 16 (40 loài) & Pokémon Center Route 10 (50 loài)
- **Hạng mục nhiệm vụ nghiên cứu chi tiết**:
  - Đạt mốc **40 loài** gặp Trợ Lý Oak tại tầng 2 Trạm Route 16 nhận ngay **Amulet Coin** (nhân đôi Pokédollar thắng Trainer, khớp `01` Mục 2.1).
  - Đạt mốc **50 loài** gặp Trợ Lý Oak tại Pokémon Center Route 10 nhận **Everstone** (giữ nguyên tiến hóa & di truyền 100% Nature khi lai tạo, khớp `01` Mục 2.1).
  - Hoàn thiện **10 loài Mastered Lv.10** (mỗi loài Mastered tăng +1 Roll Shiny riêng) và ghi nhận ít nhất 10 Nội tại (Abilities) khác nhau kích hoạt trong trận.
- **Phần thưởng Độc Quyền Cấp Bậc**:
  - Bảo Vật Trợ Lý Oak (Mốc 40 & 50 loài): **1× Amulet Coin** (Route 16) + **1× Everstone** (Route 10)
  - Nâng cấp Công cụ: **Bộ Mồi Nhử Sinh Thái (Advanced Habitat Bait Kit)** — Thu hút Pokémon hiếm đúng Hệ trong 15 phút
  - Trainer EXP: `3.500` | Pokédollar: `12.000 ₽` | Vật phẩm: `10× Ultra Ball`, `5× Net Ball`, `5× Dusk Ball`
  - Nguyên liệu Trang phục Hệ (Tier I–II): `10× Mảnh Tinh Thể Cỏ`, `10× Mảnh Tinh Thể Bọ`, `10× Mảnh Tinh Thể Đá` (nâng cấp **Bộ Hiền Giả Rừng Xanh / Thợ Săn Giáp Trùng / Thợ Mỏ Cự Thạch**)

#### `RQ-04` — Cấp 4 — Nhà Tiến Hóa Học (Evolution Specialist)
- **Điều kiện thăng hạng**: Bắt ≥ `60 loài` Pokédex (đủ ngưỡng mở khóa National/Expansion Dex của `01` Mục 2.1 sau khi hạ Champion `MQ-24`) + Đạt `1.200 Điểm Nghiên Cứu` + `15 lần Tiến hóa`
- **NPC xét duyệt & trao thưởng**: Giáo Sư Oak (Pallet Town) / Trợ Lý Oak (Fuchsia City)
- **Hạng mục nhiệm vụ nghiên cứu chi tiết**:
  - Đạt tối thiểu **60 loài Kanto** đã bắt trong Pokédex — đủ tiêu chuẩn mở khóa **National / Expansion Pokédex (181 loài)** ngay sau khi đăng quang Hall of Fame (`MQ-24`).
  - Thực hiện thành công tối thiểu **15 lần tiến hóa Pokémon** (bao gồm ít nhất 2 lần tiến hóa bằng Đá Tiến Hóa và 1 lần tiến hóa bằng Thân Mật hoặc Dây Liên Kết).
  - Hoàn thiện **15 loài Mastered Lv.10**.
- **Phần thưởng Độc Quyền Cấp Bậc**:
  - Vật phẩm Độc Quyền: **Hộp Đá Tiến Hóa Kanto Toàn Tập** (`1× Fire Stone`, `1× Water Stone`, `1× Thunder Stone`, `1× Leaf Stone`, `1× Moon Stone`) + `1× Linking Cord`
  - Trainer EXP: `5.000` | Pokédollar: `16.000 ₽`
  - TM (Bản thưởng sớm từ danh mục Bách hóa Celadon): `TM09` **Protect (Bảo Vệ)** (Normal (Thường) • Trạng Thái • Pow — • Acc ∞ • PP 10)
  - Nguyên liệu Trang phục Hệ (Tier II): `2× Lõi Nguyên Tố Đa Hệ` + `10× Mảnh Tinh Thể Thường` (mở khóa Set 4 món Tier II)

#### `RQ-05` — Cấp 5 — Học Giả Khắc Hệ (Type-Matchup Scholar)
- **Điều kiện thăng hạng**: Bắt ≥ `90 loài` Pokédex + Đạt `1.800 Điểm Nghiên Cứu` + Ghi nhận đủ `18/18 Hệ đòn Khắc Hệ`
- **NPC xét duyệt & trao thưởng**: Giáo Sư Oak (Phòng Lab Pallet Town)
- **Hạng mục nhiệm vụ nghiên cứu chi tiết**:
  - Đạt 90 loài Pokédex (bao gồm các loài vùng Safari Zone, Seafoam Islands & Cinnabar Island).
  - Ghi nhận trong Nhật Ký Chiến Đấu đủ **18/18 Hệ tấn công** tung đòn Khắc Hệ chuẩn theo Ma trận 18×18 *(Lưu ý: Hệ `Normal` không có hệ khắc ×2.0, riêng Hệ Normal tính bằng 5 lần tung đòn STAB Normal đạt sát thương chí mạng hoặc đòn ×1.0 lên 5 hệ khác nhau; 17 hệ còn lại bắt buộc ghi nhận đòn ×2.0 hoặc ×4.0!)*.
  - Hoàn thiện **20 loài Mastered Lv.10**.
- **Phần thưởng Độc Quyền Cấp Bậc**:
  - Bảo Vật Huyền Thoại #1: **Oval Charm (Bùa Trứng Bầu Dục — Tăng ×2.0 tốc độ sinh trứng tại Daycare `SQ-17`)**
  - Nâng cấp Công cụ: **Kính Phân Tích Khắc Hệ (Pokédex Scanner Lv.2 — Hiển thị ước lượng IV/Nature và tỷ lệ bắt % trực tiếp khi ném bóng!)**
  - Trainer EXP: `7.000` | Pokédollar: `22.000 ₽`
  - TM & Sách Truyền Chiêu: `TM49` **Icy Wind (Gió Lạnh)** (Ice (Băng) • Đặc Biệt • Pow 55 • Acc 95% • PP 15) *(Chỉ điểm Rương Đáy Biển Seafoam cần `BFS-08 Dive` hoặc cấp trực tiếp)* & **Sách Truyền Chiêu (Move Tutor Scroll): Frost Breath (Hơi Thở Băng Giá)** (Ice (Băng) • Đặc Biệt • Pow 60 • Acc 90% • PP 10)

#### `RQ-06` — Cấp 6 — Thợ Săn Dị Biến (Alpha & Anomaly Tracker)
- **Điều kiện thăng hạng**: Bắt ≥ `115 loài` Pokédex + Đạt `2.600 Điểm Nghiên Cứu` + Bắt ≥ `5 Alpha Pokémon`
- **NPC xét duyệt & trao thưởng**: Trưởng Nhóm Nghiên Cứu Thực Địa (Indigo Plateau Research Desk)
- **Hạng mục nhiệm vụ nghiên cứu chi tiết**:
  - Đạt 115 loài Pokédex và hoàn thiện **28 loài Mastered Lv.10**.
  - Thu phục tối thiểu **5 Alpha Pokémon** (kích thước lớn hơn 30%, mắt phát sáng đỏ, cam kết ≥3 chỉ số IV 31 và biết 1 Chiêu Đặc Biệt hiếm).
  - Ghi nhận ít nhất 1 biến thể **Shiny** (được hỗ trợ bằng chuỗi xuất hiện tăng tỷ lệ trong Sự kiện Thời tiết `WE-05`–`WE-08`) HOẶC bắt 10 loài có Nội tại Ẩn (Hidden Ability).
- **Phần thưởng Độc Quyền Cấp Bậc**:
  - Công cụ Độc Quyền: **Alpha Radar (Máy Quét Dị Biến — Đánh dấu vị trí Alpha Pokémon xuất hiện trên Minimap toàn vùng Kanto & Sevii)**
  - Trainer EXP: `9.500` | Pokédollar: `30.000 ₽`
  - Vật phẩm: `10× Heavy Ball`, `10× Dusk Ball`, `2× Ability Capsule`
  - Nguyên liệu Trang phục Hệ (Tier II–III): `3× Lõi Nguyên Tố` + `15× Mảnh Tinh Thể Hệ tự chọn` + Ngoại hình Ảo hóa *Áo Khoác Thám Hiểm Dị Biến (Transmog — 0% PvP Rank)*

#### `RQ-07` — Cấp 7 — Chuyên Gia Liên Thế Hệ (Cross-Gen Researcher)
- **Điều kiện thăng hạng**: Bắt ≥ `135 loài` Pokédex + Đạt `3.600 Điểm Nghiên Cứu` + Mở khóa ≥ `10 loài Tiến hóa Liên thế hệ`
- **NPC xét duyệt & trao thưởng**: Giáo Sư Oak & Giáo Sư Elm (One Island PC Network Center)
- **Hạng mục nhiệm vụ nghiên cứu chi tiết**:
  - Đạt 135 loài Pokédex và hoàn thiện **35 loài Mastered Lv.10**.
  - Đăng ký tối thiểu **10/21 loài Tiến hóa Liên Thế Hệ Kanto** (`Crobat`, `Bellossom`, `Politoed`, `Espeon`, `Umbreon`, `Steelix`, `Scizor`, `Kingdra`, `Porygon2`, `Porygon-Z`, `Blissey`, `Magnezone`, `Rhyperior`, `Tangrowth`, `Electivire`, `Magmortar`, `Leafeon`, `Glaceon`, `Sylveon`, `Kleavor`, `Annihilape`).
  - Hoàn tất ít nhất 2 nhiệm vụ trong chuỗi `SQ-19` → `SQ-28`.
- **Phần thưởng Độc Quyền Cấp Bậc**:
  - Bảo Vật Huyền Thoại #2: **Catching Charm (Bùa Thu Phục — Tăng +25% xác suất Bắt Chí Mạng Critical Capture với mọi loại Poké Ball)**
  - Gói Vật Phẩm Tiến Hóa Hiếm: `1× Metal Coat`, `1× Protector`, `1× Electirizer`, `1× Magmarizer`, `1× Up-Grade`, `1× Dubious Disc`, `1× Black Augurite`
  - Trainer EXP: `12.500` | Pokédollar: `40.000 ₽`
  - Sách Truyền Chiêu & Phiếu Raid: **Sách Truyền Chiêu (Move Tutor Scroll): Expanding Force (Siêu Lực Bành Trướng)** (Psychic (Tâm Linh) • Đặc Biệt • Pow 80 • Acc 100% • PP 10) + `1× Phiếu Đổi Bản Vẽ Trang Phục Hệ (Pity Voucher)`

#### `RQ-08` — Cấp 8 — Viện Sĩ Kanto (Kanto Laureate)
- **Điều kiện thăng hạng**: Bắt trọn `150/150 loài Kanto (#001–#150)` + Đạt `4.800 Điểm Nghiên Cứu` + Hoàn thành `MQ-31` & đọc đủ 4 Nhật ký Pokémon Mansion (`MQ-18`)
- **NPC xét duyệt & trao thưởng**: Giáo Sư Oak (Phòng Lab Pallet Town) & Giám Đốc Game Freak (Celadon Condominiums 3F)
- **Hạng mục nhiệm vụ nghiên cứu chi tiết**:
  - Hoàn tất trọn vẹn **Kanto Regional Pokédex #001 Bulbasaur → #150 Mewtwo** (150/150 loài Kanto bao gồm 3 Chim Huyền Thoại & Mewtwo — không tính #151 Mew, khớp 100% `01_storyline_canon.md` Mục 10.4).
  - Hoàn thiện **45 loài Mastered Lv.10**.
  - Nhận **Bằng Chứng Nhận Viện Sĩ Kanto (Kanto Diploma)** tại Celadon Condominiums 3F và mang về trình Giáo Sư Oak cùng dữ liệu Nhật ký từ Mr. Fuji và Blaine.
- **Phần thưởng Độc Quyền Cấp Bậc**:
  - Vật phẩm Mở Khóa Cốt Truyện Huyền Thoại (khớp `01` Mục 10.4): **Bản Đồ Biển Cổ (Old Sea Map — Mở khóa trực tiếp hành trình tới Faraway Island thu phục `#151 Mew Lv.30` tại `MQ-32`!)**
  - Bảo Vật Đỉnh Cao #3: **Shiny Charm (Bùa Lấp Lánh — Cộng cố định +2 lượt quay Shiny [tăng từ 1/4096 lên ~3/4096, cộng dồn với Species Mastered Lv.10 & Chuỗi Thời Tiết lên tới ~1/512!])**
  - Ngoại hình Ảo hóa Độc Quyền (Wardrobe Transmog — 0% PvP Rank): **Bộ Áo Blouse Giáo Sư Kanto (Professor's Lab Coat Transmog Set — đủ 4 vị trí: Mũ/Kính, Áo Blouse, Quần/Giày Lab, Phụ kiện Sổ Tay)** + Đặc quyền Tài khoản `+15% Điểm Nghiên Cứu`
  - Trainer EXP: `18.000` | Pokédollar: `60.000 ₽` | Vật phẩm: `1× Ability Patch`, `5× Rare Candy`

#### `RQ-09` — Cấp 9 — Đại Học Giả Đa Vùng (Grand Naturalist)
- **Điều kiện thăng hạng**: Bắt ≥ `175/181 loài` + Đạt `6.500 Điểm Nghiên Cứu` + `60 loài Mastered Lv.10`
- **NPC xét duyệt & trao thưởng**: Giáo Sư Oak (Pallet Town)
- **Hạng mục nhiệm vụ nghiên cứu chi tiết**:
  - Đạt 175/181 loài trên toàn bộ Expansion Pokédex (bao gồm 9 Chiến binh Ngoại Lai: `Tyranitar`, `Gardevoir`, `Absol`, `Metagross`, `Garchomp`, `Lucario`, `Greninja`, `Mimikyu`, `Dragapult`).
  - Hoàn thiện **60 loài Mastered Lv.10** (mỗi hệ trong 18 hệ có ít nhất 3 loài Mastered).
  - Tham gia và hoàn tất ít nhất 3 lượt Co-op Raid Boss (`WE-01` → `WE-04`) để thu thập Mẫu Dữ Liệu Năng Lượng Cao.
- **Phần thưởng Độc Quyền Cấp Bậc**:
  - Vật phẩm Huyền Thoại: **1× Master Ball #2**
  - Trainer EXP: `25.000` | Pokédollar: `85.000 ₽`
  - Vật phẩm: `2× Gold Bottle Cap`, `3× Ability Patch`, `2× Huy Chương Raid 6★ (Nâng cấp Trang phục Hệ lên Tier IV Masterwork)`, `Khung Thẻ Huấn Luyện Viên Bạch Kim`
  - Danh hiệu: *Bách Khoa Sống Kanto (Living Encyclopedia)*

#### `RQ-10` — Cấp 10 — Giáo Sư Huyền Thoại (Mythic Professor)
- **Điều kiện thăng hạng**: Bắt đủ `180/181 loài` (hoặc `181/181` đã có `#151 Mew` từ `MQ-32`) + Đạt `8.500 Điểm Nghiên Cứu` + Thắng Trận Giao Hữu Danh Dự vs Giáo Sư Oak
- **NPC xét duyệt & trao thưởng**: Giáo Sư Oak (Đấu Trường Nghiên Cứu — Pallet Town)
- **Hạng mục nhiệm vụ nghiên cứu chi tiết**:
  - Hoàn tất ít nhất **180/181 loài Expansion Pokédex** (toàn bộ 150 Kanto + 21 Tiến hóa Liên Thế Hệ + 9 Chiến binh Ngoại Lai; nếu đã thu phục `#151 Mew` từ mốc `RQ-08` sẽ ghi nhận trọn vẹn **181/181 Hoàn Mỹ**!).
  - Đạt tổng **8.500 Điểm Nghiên Cứu** và ít nhất **80 loài Mastered Lv.10**.
  - Chấp nhận lời thách đấu giao hữu kinh điển từ **Giáo Sư Oak** với đội hình 6 Pokémon huyền thoại bị ẩn từ lịch sử Kanto (`Tauros`, `Exeggutor`, `Arcanine`, `Gyarados`, `Dragonite`, `Starter còn lại` — cấp độ Lv.76–80)!
- **Trận Giao Hữu Danh Dự Xét Duyệt Giáo Sư Huyền Thoại vs Giáo Sư Oak (6v6 Lv.76–80)**:

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Tauros** (`#128`)<br>_Chủ lực Kinh điển Oak #1_ | 76 | Normal (Thường) | `75/100/95/40/70/110 (BST 490)` | Sheer Force (Thuần Lực) [Ẩn] | **Body Slam (Đè Thân Tê Liệt)** [Normal • Vật Lý • Pow 85 • Acc 100% • PP 15]<br>**Earthquake (Động Đất)** [Ground • Vật Lý • Pow 100 • Acc 100% • PP 10]<br>**Rock Slide (Lở Đá)** [Rock • Vật Lý • Pow 75 • Acc 90% • PP 10]<br>**Zen Headbutt (Thiết Đầu Công Tâm Linh)** [Psychic • Vật Lý • Pow 80 • Acc 90% • PP 15] | Yếu ×2.0: Fighting (Giác Đấu) ; Miễn nhiễm ×0.0: Ghost (Ma)<br>*Chiến thuật:* Sheer Force +30% sức mạnh đòn có hiệu ứng phụ; khắc bằng Fighting (×2.0). |
| **Exeggutor** (`#103`)<br>_Oak #2_ | 77 | Grass (Cỏ) / Psychic (Tâm Linh) | `95/95/85/125/75/55 (BST 530)` | Chlorophyll (Diệp Lục) | **Leaf Storm (Bão Lá)** [Grass • Đặc Biệt • Pow 130 • Acc 90% • PP 5]<br>**Psychic (Niệm Lực)** [Psychic • Đặc Biệt • Pow 90 • Acc 100% • PP 10]<br>**Sleep Powder (Phấn Gây Ngủ)** [Grass • Trạng Thái • Pow — • Acc 75% • PP 15]<br>**Sludge Bomb (Bom Bùn Độc)** [Poison • Đặc Biệt • Pow 90 • Acc 100% • PP 10] | Yếu ×4.0: Bug (Côn Trùng) ; Yếu ×2.0: Fire (Lửa), Ice (Băng), Poison (Độc), Flying (Bay), Ghost (Ma), Dark (Bóng Tối)<br>*Chiến thuật:* Yếu ×4.0 trước Bug! |
| **Arcanine** (`#059`)<br>_Oak #3 (BST 555)_ | 77 | Fire (Lửa) | `90/110/80/100/80/95 (BST 555)` | Intimidate (Uy Hiếp) | **Flare Blitz (Lao Mình Rực Lửa)** [Fire • Vật Lý • Pow 120 • Acc 100% • PP 15]<br>**Extreme Speed (Thần Tốc)** [Normal • Vật Lý • Pow 80 • Acc 100% • PP 5]<br>**Wild Charge (Xung Điện Hoang Dã)** [Electric • Vật Lý • Pow 90 • Acc 100% • PP 15]<br>**Close Combat (Cận Chiến Toàn Lực)** [Fighting • Vật Lý • Pow 120 • Acc 100% • PP 5] | Yếu ×2.0: Water (Nước), Ground (Đất), Rock (Đá)<br>*Chiến thuật:* Khắc an toàn nhất bằng Ground (Earthquake ×2.0). |
| **Gyarados** (`#130`)<br>_Oak #4_ | 78 | Water (Nước) / Flying (Bay) | `95/125/79/60/100/81 (BST 540)` | Intimidate (Uy Hiếp) | **Waterfall (Vượt Thác)** [Water • Vật Lý • Pow 80 • Acc 100% • PP 15]<br>**Earthquake (Động Đất)** [Ground • Vật Lý • Pow 100 • Acc 100% • PP 10]<br>**Dragon Dance (Vũ Điệu Long Thần)** [Dragon • Trạng Thái • Pow — • Acc ∞ • PP 20]<br>**Ice Beam (Tia Băng Giá)** [Ice • Đặc Biệt • Pow 90 • Acc 100% • PP 10] | Yếu ×4.0: Electric (Điện) ; Yếu ×2.0: Rock (Đá) ; Miễn nhiễm ×0.0: Ground (Đất)<br>*Chiến thuật:* Yếu ×4.0 Electric. |
| **Dragonite** (`#149`)<br>_Oak #5 (BST 600)_ | 79 | Dragon (Rồng) / Flying (Bay) | `91/134/95/100/100/80 (BST 600)` | Multiscale (Đa Vảy Giảm Thương) [Ẩn] | **Outrage (Long Nộ Cuồng Loạn)** [Dragon • Vật Lý • Pow 120 • Acc 100% • PP 10]<br>**Hurricane (Cuồng Phong)** [Flying • Đặc Biệt • Pow 110 • Acc 70% • PP 10]<br>**Fire Blast (Đại Tự Hỏa)** [Fire • Đặc Biệt • Pow 110 • Acc 85% • PP 5]<br>**Extreme Speed (Thần Tốc)** [Normal • Vật Lý • Pow 80 • Acc 100% • PP 5] | Yếu ×4.0: Ice (Băng) ; Yếu ×2.0: Rock (Đá), Dragon (Rồng), Fairy (Tiên) ; Miễn nhiễm ×0.0: Ground (Đất)<br>*Chiến thuật:* Phá Multiscale rồi tung Ice Beam (×4.0). |
| **Venusaur** (`#003`)<br>_Starter thứ 3 của Oak (Hoặc Charizard/Blastoise Lv.80)_ | 80 | Grass (Cỏ) / Poison (Độc) | `80/82/83/100/100/80 (BST 525)` | Chlorophyll (Diệp Lục) [Ẩn]<br>*Cầm:* Black Sludge | **Giga Drain (Hút Sinh Lực Cực Đại)** [Grass • Đặc Biệt • Pow 75 • Acc 100% • PP 10]<br>**Sludge Bomb (Bom Bùn Độc)** [Poison • Đặc Biệt • Pow 90 • Acc 100% • PP 10]<br>**Earth Power (Địa Lực Phun Trào)** [Ground • Đặc Biệt • Pow 90 • Acc 100% • PP 10]<br>**Synthesis (Quang Hợp)** [Grass • Trạng Thái • Pow — • Acc ∞ • PP 5] | Yếu ×2.0: Fire (Lửa), Ice (Băng), Flying (Bay), Psychic (Tâm Linh)<br>*Chiến thuật:* Earth Power khắc chế ngược Fire & Steel; đánh bằng Psychic hoặc Flying/Ice (×2.0). |

- **Phần thưởng Độc Quyền Cấp Bậc**:
  - Mở Khóa Thử Thách Đỉnh Cao: **Ấn Ký Tâm Giao Đảo Xa (Mở chế độ Tái Đấu Thử Thách `Mew Scaled Lv.70` tại `MQ-32` & Lễ Vinh Danh 181/181 Toàn Server)** *(Lưu ý: `Old Sea Map` mở khóa `MQ-32` Mew Lv.30 đã trao ngay tại `RQ-08` mốc 150/150 Kanto Dex khớp `01`!)*
  - Ngoại hình Ảo hóa Đỉnh Cao (Transmog — 0% PvP Rank): **Lễ Phục Giáo Sư Huyền Thoại (Mythic Professor Regalia)** + Đặc quyền Tài khoản `+20% Điểm Nghiên Cứu`, hào quang vàng Giáo Sư tại Kênh Thế Giới + `3× Huy Chương Raid 6★ (Nâng cấp Tier IV Masterwork)`
  - Trainer EXP: `40.000` | Pokédollar: `120.000 ₽`
  - Đặc quyền VIP: Quyền truy cập Phòng Lab Oak VIP (đổi Nature Mint & IV Bottle Cap giảm 30% phí) + Danh hiệu **Giáo Sư Huyền Thoại (Mythic Professor)**

---

## Phần 5: Hệ Thống Sự Kiện Thế Giới Online, Co-op Raid & Bang Hội (`WE-01` → `WE-12`)

Trái tim vận hành Live-Ops của Pokémon MMORPG gồm tròn **12 sự kiện định kỳ/lặp lại**, chia thành đúng **5 trụ cột (Nhóm A → Nhóm E)**: **4 Co-op Raid Boss (`WE-01` → `WE-04` — Chuẩn 4P Raid HP ×12 Lv.70–80 khớp `01`/`07`, kèm Chế độ Liên Minh Cuối Tuần 12P / 3×4P HP ×36)**, **4 Sự kiện Thời tiết Động Toàn Server (`WE-05` → `WE-08`)**, **2 Giải đấu PvP Xếp Hạng & Chiến Tranh Hội Quán Bang Hội (`WE-09` → `WE-10`)**, **1 Sự kiện Phòng Thủ Đô Thị Toàn Server (`WE-11`)**, và **1 Chế Độ Endgame Tháp Bí Cảnh Roguelike Co-op (`WE-12`)**.

### 5.1 Bảng Lịch Trình Live-Ops Toàn Server (Weekly Schedule Matrix)

| Mã | Tên Sự Kiện Thế Giới / Raid / Bang Hội | Nhóm Sự Kiện | Lịch Trình Hoạt Động Chuẩn (Giờ Server UTC+7) | Quy Mô Người Chơi |
|---|---|---|---|---|
| `WE-01` | **Co-op Raid — Mewtwo Thức Tỉnh: Giáp & Cuồng Nộ (Mewtwo Awakened Raid)** | Co-op Raid Boss (Chuẩn 4P Raid • Mở Rộng Liên Minh 12P / 3×4P) | Thứ 7 & Chủ Nhật hàng tuần: `20:00 – 21:30` (Mở cổng mỗi 30 phút, tối đa nhận thưởng lớn 2 lần/tuần) | 4P Raid Chuẩn (Mở rộng 12P / 3×4P) |
| `WE-02` | **Co-op Raid Hàng Tuần — Tam Đại Huyền Điểu Hợp Kích (Legendary Birds Rotation Raid)** | Co-op Raid Boss (Chuẩn 4P Raid • Mở Rộng Liên Minh 12P / 3×4P) | Luân phiên mỗi tuần (Thứ 2, Thứ 4, Thứ 6 lúc `19:30` & Chủ Nhật `14:00`): Tuần 1 Articuno → Tuần 2 Zapdos → Tuần 3 Moltres → Tuần 4 **Tam Điểu Liên Hoàn** | 4P Raid Chuẩn (Mở rộng 12P / 3×4P) |
| `WE-03` | **Co-op Raid — Mega Gengar Tháp Ma (Phantom Tower Mega Gengar Raid)** | Co-op Raid Boss (Chuẩn 4P Raid • Mở Rộng Liên Minh 12P / 3×4P) | Thứ 4 & Thứ 6 hàng tuần: `21:00 – 22:00` | 4P Raid Chuẩn (Mở rộng 12P / 3×4P) |
| `WE-04` | **Co-op Raid — Dragonite Bão Tố (Tempest Sovereign Dragonite Raid)** | Co-op Raid Boss (Chuẩn 4P Raid • Mở Rộng Liên Minh 12P / 3×4P) | Thứ 3 & Thứ 5 hàng tuần: `20:30 – 21:30` | 4P Raid Chuẩn (Mở rộng 12P / 3×4P) |
| `WE-05` | **Thời Tiết Toàn Server — Mưa Bão Kanto (Kanto Monsoon Storm)** | Sự Kiện Thời Tiết Động Toàn Server (Dynamic World Weather) | Chu kỳ động mỗi 6 giờ (kéo dài 60 phút) + Phiên Siêu Bão cuối tuần (Thứ 7 `15:00 – 16:30`) | Toàn Server |
| `WE-06` | **Thời Tiết Toàn Server — Nhật Thực Ma Quái (Blood Moon & Spectral Eclipse)** | Sự Kiện Thời Tiết Động Toàn Server (Dynamic World Weather) | Thứ 6 & Chủ Nhật hàng tuần: `21:00 – 22:00` (Trong khung giờ Đêm chuẩn `20:00–05:59`) | Toàn Server |
| `WE-07` | **Thời Tiết Toàn Server — Bão Cát Sa Mạc Kanto (Great Kanto Sandstorm)** | Sự Kiện Thời Tiết Động Toàn Server (Dynamic World Weather) | Chu kỳ động mỗi 8 giờ (kéo dài 60 phút) + Phiên Cao Điểm Thứ 3 & Thứ 5 `17:00 – 18:00` | Toàn Server |
| `WE-08` | **Thời Tiết Toàn Server — Cực Quang Băng Giá (Boreal Aurora Surge)** | Sự Kiện Thời Tiết Động Toàn Server (Dynamic World Weather) | Chu kỳ động mỗi 8 giờ (kéo dài 60 phút) + Phiên Cao Điểm Thứ 4 & Chủ Nhật `11:00 – 12:30` | Toàn Server |
| `WE-09` | **Giải Đấu Vô Địch Cuối Tuần (Indigo Weekend Grand Tournament)** | Giải Đấu PvP Xếp Hạng & Chiến Tranh Bang Hội (Competitive PvP & GvG) | Vòng Loại Thụy Sĩ (Swiss 5 vòng): Thứ 7 `14:00 – 18:00` • Vòng Chung Kết Top 32 (Loại trực tiếp BO3): Chủ Nhật `19:00 – 21:30` | Solo PvP 1v1 |
| `WE-10` | **Chiếm Lĩnh Hội Quán Bang Hội (Guild Gym War — GvG Territory Conquest)** | Giải Đấu PvP Xếp Hạng & Chiến Tranh Bang Hội (Competitive PvP & GvG) | 2 Khung Giờ Đại Chiến mỗi tuần: Thứ 4 & Chủ Nhật `19:30 – 20:30` (60 phút kịch tính) | GvG Bang Hội (8v8 – 24v24) |
| `WE-11` | **Phòng Thủ Thành Phố Chống Đội Hỏa Tiễn (Team Rocket Siege Defense)** | Sự Kiện Phòng Thủ Thành Phố Toàn Server (Server Public Defense) | Kích hoạt 2 lần/ngày (`12:30` & `20:00`, kéo dài tối đa 45 phút) — Báo động khẩn toàn server trước 10 phút | Toàn Server |
| `WE-12` | **Tháp Bí Cảnh Roguelike Co-op (Indigo Battle Tower Co-op)** | Chế Độ Endgame Tháp Bí Cảnh Roguelike Co-op | Mở cửa 24/7 — Xếp Hạng Mùa Giải (Season Reset vào ngày 01 hàng tháng, làm mới Di Vật & Quy tắc Tầng) | Solo 1P / Co-op 2P–4P |

### 5.2 Đặc Tả Chi Tiết 12 Sự Kiện Online (`WE-01` → `WE-12`)

#### Nhóm A — Co-op Raid Boss (Chuẩn 4P Raid • Mở Rộng Liên Minh 12P / 3×4P)

##### `WE-01` — Co-op Raid — Mewtwo Thức Tỉnh: Giáp & Cuồng Nộ (Mewtwo Awakened Raid)
- **Lịch trình**: Thứ 7 & Chủ Nhật hàng tuần: `20:00 – 21:30` (Mở cổng mỗi 30 phút, tối đa nhận thưởng lớn 2 lần/tuần)
- **Địa điểm**: Cerulean Cave Dimensional Rift (Khe Nứt Tâm Linh — Dịch chuyển trực tiếp từ Bảng Raid)
- **Điều kiện tham gia**: Hoàn thành `MQ-31` (Solo Capture Mewtwo Lv.70) hoặc đạt Trainer Rank ≥ Lv.70
- **Cơ chế vận hành & Chiến thuật chi tiết**:
  - **Cơ chế Raid Scaling Đồng Bộ Chuẩn `01` & `07`**: Sử dụng chính xác Base Stats gốc của **Mewtwo (#150)** (`106/110/90/154/90/130 — BST 680`, Hệ `Psychic`, Lv.80). Ở **Chế độ Tiêu Chuẩn 4 Người Chơi (`PARTY_COOP_4P` — khớp 100% `01` Mục 10.3B)**, Boss có thanh **Raid HP ×12** và Nội tại `Unnerve` ngăn cả 4 người ăn Berry. Vào khung giờ Cao điểm Cuối tuần, người chơi có thể đăng ký **Chế độ Liên Minh Siêu Cấp 12P (`RAID_12P` = 3 tổ đội 4P đồng bộ song song)** với thanh **Raid HP ×36 (3 × 12)** và thưởng Raid Token tăng +25%!
  - **Pha 1 (100% → 70% HP) — Trạng Thái Giáp Ức Chế & Khiên Barrier**: Lớp Giáp Ngoại Cảm giảm 40% sát thương Vật Lý, Boss liên tục dựng `Barrier` + `Calm Mind`; Support cần dùng `Light Screen`, `Snarl` hoặc `Taunt` chặn setup trong khi DPS dồn `Shadow Ball`/`Dark Pulse` (×2.0).
  - **Pha 2 (70% → 35% HP) — Vỡ Giáp & Sóng Tâm Linh Diện Rộng**: Mewtwo dựng **8 Thanh Khiên Ngoại Cảm**, xóa buff toàn đội và triệu hồi 2 Phân Thân **Alakazam** Lv.75; phá khiên trong 4 lượt bằng đòn khắc hệ `Bug`, `Ghost`, `Dark` (mỗi đòn ×2.0 phá 2 thanh khiên) để ngắt đòn diện rộng `Psystrike`!
  - **Pha 3 (35% → 0% HP) — Cuồng Nộ (Berserk Overdrive)**: Mewtwo bạo phát liên hoàn `Psystrike` + `Aura Sphere` + `Shadow Ball`; đội hình cần phối hợp `Ghost` (miễn `Aura Sphere`), `Dark` (miễn `Psystrike`) và `Bug` (`Scizor` kháng Psychic) để kết liễu trong giới hạn 15 phút.
- **Thông số Boss / Quái Sự Kiện Chuẩn (Trích 100% từ Dữ liệu Gốc)**:

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Mewtwo** (`#150`)<br>_World Raid Boss 6★ (Base BST 680 • 4P HP ×12 / 12P HP ×36)_ | 80 | Psychic (Tâm Linh) | `106/110/90/154/90/130 (BST 680)` | Unnerve (Gây Căng Thẳng) [Ẩn]<br>*Cầm:* Raid Aura Core | **Psystrike (Tâm Linh Phá Kích)** [Psychic • Đặc Biệt • Pow 100 • Acc 100% • PP 10]<br>**Aura Sphere (Cầu Sóng Ba Động)** [Fighting • Đặc Biệt • Pow 80 • Acc ∞ • PP 20]<br>**Shadow Ball (Cầu Bóng Ma)** [Ghost • Đặc Biệt • Pow 80 • Acc 100% • PP 15]<br>**Calm Mind (Tĩnh Tâm)** [Psychic • Trạng Thái • Pow — • Acc ∞ • PP 20] | Yếu ×2.0: Bug (Côn Trùng), Ghost (Ma), Dark (Bóng Tối)<br>*Chiến thuật:* Nội tại Ẩn Unnerve ngăn toàn đội Raid ăn Berry hồi máu! Yếu ×2.0: Bug, Ghost, Dark. Hệ Dark miễn nhiễm ×0.0 Psystrike nhưng cẩn thận Aura Sphere (Fighting ×2.0)! |
| **Alakazam** (`#065`)<br>_Phân Thân Hỗ Trợ Pha 2 (2 Con)_ | 75 | Psychic (Tâm Linh) | `55/50/45/135/95/120 (BST 500)` | Magic Guard (Hộ Vệ Ma Pháp) [Ẩn] | **Psychic (Niệm Lực)** [Psychic • Đặc Biệt • Pow 90 • Acc 100% • PP 10]<br>**Reflect (Tường Phản Vật Lý)** [Psychic • Trạng Thái • Pow — • Acc ∞ • PP 20]<br>**Light Screen (Màn Chắn Ánh Sáng)** [Psychic • Trạng Thái • Pow — • Acc ∞ • PP 30]<br>**Recover (Tự Phục Hồi)** [Normal • Trạng Thái • Pow — • Acc ∞ • PP 5] | Yếu ×2.0: Bug (Côn Trùng), Ghost (Ma), Dark (Bóng Tối)<br>*Chiến thuật:* Cần ưu tiên tiêu diệt ngay trong Pha 2 để cắt Reflect/Light Screen. |

- **Phần thưởng Sự kiện & Đổi điểm**:
  - Raid Token & Tiền tệ: `250× Mewtwo Raid Emblems` + `25.000 ₽` (35.000 ₽ ở 12P) + `15.000 Trainer EXP`
  - Rương Raid 6★ (Bảo hiểm sau 5 trận): `1× Ability Patch`, `1× Gold Bottle Cap`, `1× Genetic Core` (đổi **Sách Truyền Chiêu (Move Tutor Scroll): Psystrike (Tâm Linh Phá Kích)** (Psychic (Tâm Linh) • Đặc Biệt • Pow 100 • Acc 100% • PP 10) hoặc **Sách Truyền Chiêu (Move Tutor Scroll): Aura Sphere (Cầu Sóng Ba Động)** (Fighting (Giác Đấu) • Đặc Biệt • Pow 80 • Acc ∞ • PP 20))
  - Nguyên liệu Trang phục Hệ (Tier III–IV chuẩn `03`): `1× Huy Chương Raid 6★ Tâm Linh` + `Bản Vẽ & 15× Mảnh Tinh Thể Tâm Linh` nâng cấp **Bộ Tiên Tri Tinh Tú (*Astral Seer Robes*)** lên Tier IV Masterwork (Set 2: `+18%` bắt Psychic + Thấu Thị IV/Nature; Set 4: Miễn Mê Cung Ảo Giác, mở Phòng Thí Nghiệm Hư Không Cerulean & `+25%` HA)
  - Cơ hội đặc biệt: **1% Tỷ lệ nhận Vé Tái Đấu Ngoại Hình Shiny Mewtwo (Sưu tầm thẩm mỹ, chuẩn chỉ số!)**

##### `WE-02` — Co-op Raid Hàng Tuần — Tam Đại Huyền Điểu Hợp Kích (Legendary Birds Rotation Raid)
- **Lịch trình**: Luân phiên mỗi tuần (Thứ 2, Thứ 4, Thứ 6 lúc `19:30` & Chủ Nhật `14:00`): Tuần 1 Articuno → Tuần 2 Zapdos → Tuần 3 Moltres → Tuần 4 **Tam Điểu Liên Hoàn**
- **Địa điểm**: Seafoam Peak (Articuno) / Power Plant Spire (Zapdos) / Mt. Ember Caldera (Moltres)
- **Điều kiện tham gia**: Hoàn thành `MQ-24` (Nhà Vô Địch Kanto)
- **Cơ chế vận hành & Chiến thuật chi tiết**:
  - **Cơ chế 3 Trụ Nguyên Tố (Chuẩn 4P Lv.70 HP ×12 khớp `01` Mục 10.2 / Mở rộng 12P HP ×36)**: Cả 3 Huyền Điểu giữ chính xác chỉ số gốc BST 580 ở **Lv.70** và kích hoạt vĩnh viễn Thời Tiết Địa Hình tương ứng (Articuno gọi `Snowscape` + `Aurora Veil` giúp `Blizzard` 100% trúng; Zapdos gọi `Rain Dance` giúp `Thunder` 100% trúng; Moltres gọi `Sunny Day` nhân 1.5× `Fire Blast`!).
  - **Điểm Yếu Khắc Hệ Chí Mạng ×4.0**: Articuno (`Ice/Flying`) và Moltres (`Fire/Flying`) đều chịu sát thương **×4.0 từ Hệ `Rock`** (`Stone Edge`, `Rock Slide`, `Power Gem`, `Stealth Rock`); riêng Zapdos (`Electric/Flying`) yếu **×2.0 trước `Ice` và `Rock`** — tổ đội 4P chuyên Hệ `Rock` (`Tyranitar`, `Rhyperior`, `Aerodactyl`, `Kleavor`) kết hợp 1 Support đổi thời tiết sẽ phá giáp cực nhanh!
  - **Cơ chế Phá Thời Tiết & Trụ Năng Lượng**: Tại mốc 50% HP, Boss dựng Khiên Nguyên Tố; đồng đội cần dùng chiêu đổi thời tiết (`Sandstorm`/`Rain Dance`/`Sunny Day`) hoặc `TM17 Brick Break` phá `Aurora Veil` để cắt đòn diện rộng của Huyền Điểu.
- **Thông số Boss / Quái Sự Kiện Chuẩn (Trích 100% từ Dữ liệu Gốc)**:

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Articuno** (`#144`)<br>_Raid 5★ Tuần 1 (Lv.70 • 4P HP ×12 / 12P HP ×36 • Yếu ×4.0 Rock!)_ | 70 | Ice (Băng) / Flying (Bay) | `90/85/100/95/125/85 (BST 580)` | Snow Cloak (Áo Choàng Tuyết) [Ẩn] | **Blizzard (Bão Tuyết)** [Ice • Đặc Biệt • Pow 110 • Acc 70% • PP 5]<br>**Hurricane (Cuồng Phong)** [Flying • Đặc Biệt • Pow 110 • Acc 70% • PP 10]<br>**Freeze Dry (Đóng Băng Khô)** [Ice • Đặc Biệt • Pow 70 • Acc 100% • PP 20]<br>**Aurora Veil (Màn Cực Quang)** [Ice • Trạng Thái • Pow — • Acc ∞ • PP 20] | Yếu ×4.0: Rock (Đá) ; Yếu ×2.0: Fire (Lửa), Electric (Điện), Steel (Thép) ; Miễn nhiễm ×0.0: Ground (Đất)<br>*Chiến thuật:* Snow Cloak tăng né tránh dưới tuyết; mang chiêu luôn trúng hoặc đổi thời tiết sang Nắng/Cát. |
| **Zapdos** (`#145`)<br>_Raid 5★ Tuần 2 (Lv.70 • 4P HP ×12 / 12P HP ×36 • Yếu ×2.0 Ice & Rock!)_ | 70 | Electric (Điện) / Flying (Bay) | `90/90/85/125/90/100 (BST 580)` | Static (Tĩnh Điện) [Ẩn] | **Thunder (Sấm Sét Trời Giáng)** [Electric • Đặc Biệt • Pow 110 • Acc 70% • PP 10]<br>**Hurricane (Cuồng Phong)** [Flying • Đặc Biệt • Pow 110 • Acc 70% • PP 10]<br>**Heat Wave (Sóng Nhiệt)** [Fire • Đặc Biệt • Pow 95 • Acc 90% • PP 10]<br>**Roost (Đậu Nghỉ Hồi Máu)** [Flying • Trạng Thái • Pow — • Acc ∞ • PP 5] | Yếu ×2.0: Ice (Băng), Rock (Đá) ; Miễn nhiễm ×0.0: Ground (Đất)<br>*Chiến thuật:* Heat Wave khắc chế hệ Ice! Ưu tiên hệ Rock có SpD cao (Tyranitar trong Bão Cát!). |
| **Moltres** (`#146`)<br>_Raid 5★ Tuần 3 (Lv.70 • 4P HP ×12 / 12P HP ×36 • Yếu ×4.0 Rock!)_ | 70 | Fire (Lửa) / Flying (Bay) | `90/100/90/125/85/90 (BST 580)` | Flame Body (Cơ Thể Lửa) [Ẩn] | **Fire Blast (Đại Tự Hỏa)** [Fire • Đặc Biệt • Pow 110 • Acc 85% • PP 5]<br>**Hurricane (Cuồng Phong)** [Flying • Đặc Biệt • Pow 110 • Acc 70% • PP 10]<br>**Solar Beam (Tia Mặt Trời)** [Grass • Đặc Biệt • Pow 120 • Acc 100% • PP 10]<br>**Roost (Đậu Nghỉ Hồi Máu)** [Flying • Trạng Thái • Pow — • Acc ∞ • PP 5] | Yếu ×4.0: Rock (Đá) ; Yếu ×2.0: Water (Nước), Electric (Điện) ; Miễn nhiễm ×0.0: Ground (Đất)<br>*Chiến thuật:* Solar Beam đánh ngay 1 lượt dưới nắng để khắc Water/Rock; cần đổi thời tiết hoặc dồn sát thương Rock. |

- **Phần thưởng Sự kiện & Đổi điểm**:
  - Raid Token: `180× Tri-Feather Emblems` + `24.000 ₽` + `12.000 Trainer EXP`
  - Vật phẩm Quý (khớp `01`): `1× Ability Capsule`, `1× Bottle Cap`, `3× Exp. Candy XL`, `1× Mảnh Black Augurite` (tuần Moltres)
  - TM & Sách Truyền Chiêu theo tuần: `TM22` **Ice Beam (Tia Băng Giá)** (Ice (Băng) • Đặc Biệt • Pow 90 • Acc 100% • PP 10) & **Sách Truyền Chiêu (Move Tutor Scroll): Blizzard (Bão Tuyết)** (Ice (Băng) • Đặc Biệt • Pow 110 • Acc 70% • PP 5) (Articuno) / `TM21` **Thunderbolt (Mười Vạn Vôn)** (Electric (Điện) • Đặc Biệt • Pow 90 • Acc 100% • PP 15) & **Sách Truyền Chiêu (Move Tutor Scroll): Thunder (Sấm Sét Trời Giáng)** (Electric (Điện) • Đặc Biệt • Pow 110 • Acc 70% • PP 10) (Zapdos) / `TM07` **Flamethrower (Phun Lửa)** (Fire (Lửa) • Đặc Biệt • Pow 90 • Acc 100% • PP 15) & **Sách Truyền Chiêu (Move Tutor Scroll): Fire Blast (Đại Tự Hỏa)** (Fire (Lửa) • Đặc Biệt • Pow 110 • Acc 85% • PP 5) (Moltres)
  - Nguyên liệu Trang phục Hệ (Tier III chuẩn `03`): `2× Dấu Ấn Boss Raid 5★` & `Bản Vẽ` nâng cấp **Bộ Hộ Vệ Băng Hà (*Glacier Warden Parka*)** / **Bộ Kỹ Sư Xung Điện (*Voltstrike Engineer Rig*)** / **Bộ Tiên Phong Dung Nham (*Pyroclast Vanguard Suit*)** / **Bộ Không Kỵ Trường Phong (*Skyward Aviator Harness*)**

##### `WE-03` — Co-op Raid — Mega Gengar Tháp Ma (Phantom Tower Mega Gengar Raid)
- **Lịch trình**: Thứ 4 & Thứ 6 hàng tuần: `21:00 – 22:00`
- **Địa điểm**: Lavender Town — Pokémon Tower Đỉnh 7F (Cổng Ảo Ảnh Tháp Ma)
- **Điều kiện tham gia**: Hoàn thành `MQ-13` & Đạt cấp đội hình ≥ Lv.65
- **Cơ chế vận hành & Chiến thuật chi tiết**:
  - **Cơ chế Cộng Hưởng Mega Shadow Aura (Chuẩn 4P Lv.75 HP ×12 / Mở rộng 12P HP ×36)**: Raid Boss kế thừa chính xác Base Stats gốc của **Gengar (#094)** (`60/65/60/130/75/110 — BST 500`, Hệ `Ghost / Poison`) kết hợp **Hào Quang Mega Tháp Ma** (+25% SpA Raid Aura và Cơ chế **Bóng Đêm Giam Cầm** khóa đổi Pokémon trong 2 lượt liên tiếp!).
  - **Khắc Tinh Hệ `Ground`, `Psychic`, `Ghost`, `Dark` (×2.0)**: Vì Gengar mang song hệ `Ghost / Poison` và không có `Levitate` (dùng `Cursed Body`), đòn **`Earthquake` / `Earth Power` (`Ground` ×2.0)** và **`Psychic` / `Psystrike` (`Psychic` ×2.0)** là vũ khí xuyên giáp cực mạnh vào chỉ số DEF 60 mỏng manh của Gengar!
  - **Cảnh Báo Cơ Chế `Destiny Bond` & `Hypnosis`**: Ở mốc 25% HP, Mega Gengar kích hoạt màn sương `Hypnosis` diện rộng rồi niệm `Destiny Bond` trong 1 lượt — toàn bộ tổ đội Raid PHẢI ngừng tấn công trong lượt hào quang tím sáng rực (hoặc dùng `TM28 Taunt` / đánh trạng thái / hồi máu) để tránh bị hạ gục đồng loạt!
- **Thông số Boss / Quái Sự Kiện Chuẩn (Trích 100% từ Dữ liệu Gốc)**:

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Gengar** (`#094`)<br>_Mega Shadow Raid Boss 5★ (Base BST 500 • 4P HP ×12 / 12P HP ×36)_ | 75 | Ghost (Ma) / Poison (Độc) | `60/65/60/130/75/110 (BST 500)` | Cursed Body (Cơ Thể Nguyền Rủa) | **Shadow Ball (Cầu Bóng Ma)** [Ghost • Đặc Biệt • Pow 80 • Acc 100% • PP 15]<br>**Sludge Wave (Sóng Bùn Độc)** [Poison • Đặc Biệt • Pow 95 • Acc 100% • PP 10]<br>**Focus Blast (Khí Công Pháo)** [Fighting • Đặc Biệt • Pow 120 • Acc 70% • PP 5]<br>**Hypnosis (Thôi Miên)** [Psychic • Trạng Thái • Pow — • Acc 60% • PP 20] | Yếu ×2.0: Ground (Đất), Psychic (Tâm Linh), Ghost (Ma), Dark (Bóng Tối) ; Miễn nhiễm ×0.0: Normal (Thường), Fighting (Giác Đấu)<br>*Chiến thuật:* Miễn nhiễm Normal & Fighting (×0.0), yếu ×2.0 Ground, Psychic, Ghost, Dark! Mang Pokémon có Insomnia/Vital Spirit hoặc Lum Berry chống Hypnosis. |
| **Mimikyu** (`#778`)<br>_Hộ Vệ Tháp Ma (Triệu hồi ở 50% HP)_ | 70 | Ghost (Ma) / Fairy (Tiên) | `55/90/80/50/105/96 (BST 476)` | Disguise (Ngụy Trang) | **Shadow Claw (Móng Vuốt Bóng Đêm)** [Ghost • Vật Lý • Pow 70 • Acc 100% • PP 15]<br>**Play Rough (Đùa Thô Bạo)** [Fairy • Vật Lý • Pow 90 • Acc 90% • PP 10]<br>**Will O Wisp (Lửa Ma Trơi)** [Fire • Trạng Thái • Pow — • Acc 85% • PP 15]<br>**Trick Room (Không Gian Đảo Ngược)** [Psychic • Trạng Thái • Pow — • Acc ∞ • PP 5] | Yếu ×2.0: Ghost (Ma), Steel (Thép) ; Miễn nhiễm ×0.0: Normal (Thường), Fighting (Giác Đấu), Dragon (Rồng)<br>*Chiến thuật:* Cẩn thận Trick Room đảo ngược tốc độ; dùng Steel/Ghost hạ nhanh sau khi phá lớp Disguise. |

- **Phần thưởng Sự kiện & Đổi điểm**:
  - Raid Token: `200× Spectral Raid Emblems` + `28.000 ₽` + `13.000 Trainer EXP`
  - Vật phẩm Hiếm: `5× Gengarite Resonance Shard (Mảnh Cộng Hưởng Ngoại Hình Mega Gengar PvE)`, `1× Black Sludge`, `1× Spell Tag`
  - TM & Sách Truyền Chiêu (khớp `07` Sào huyệt Tháp Lavender): `TM52` **Nasty Plot (Âm Mưu Xảo Quyệt)** (Dark (Bóng Tối) • Trạng Thái • Pow — • Acc ∞ • PP 20), `TM23` **Shadow Ball (Cầu Bóng Ma)** (Ghost (Ma) • Đặc Biệt • Pow 80 • Acc 100% • PP 15) và **Sách Truyền Chiêu (Move Tutor Scroll): Sludge Wave (Sóng Bùn Độc)** (Poison (Độc) • Đặc Biệt • Pow 95 • Acc 100% • PP 10)
  - Nguyên liệu Trang phục Hệ (Tier III chuẩn `03`): `2× Dấu Ấn Boss Raid 5★ Ma/Độc` + `Bản Vẽ` nâng cấp **Bộ Linh Mục U Ảnh (*Phantom Medium Haori*)** & **Bộ Giả Kim Độc Vụ (*Venom Alchemist Shroud*)**

##### `WE-04` — Co-op Raid — Dragonite Bão Tố (Tempest Sovereign Dragonite Raid)
- **Lịch trình**: Thứ 3 & Thứ 5 hàng tuần: `20:30 – 21:30`
- **Địa điểm**: Ngọn Hải Đăng Mũi Biển Cerulean (Bill's Lighthouse Offshore Storm) & Đỉnh Hang Cerulean
- **Điều kiện tham gia**: Hoàn thành `MQ-24` (Nhà Vô Địch Kanto)
- **Cơ chế vận hành & Chiến thuật chi tiết**:
  - **Cơ chế Bão Tố Hải Đăng & Nội Tại `Multiscale` (Chuẩn 4P Lv.78 HP ×12 / Mở rộng 12P HP ×36)**: Sử dụng chỉ số chuẩn **Dragonite (#149)** (`91/134/95/100/100/80 — BST 600`, Hệ `Dragon / Flying`). Cứ mỗi đầu Pha (100%, 60%, 25% HP), Dragonite kích hoạt **Lá Chắn Đa Vảy (`Multiscale` Raid Shield)** giảm 50% mọi sát thương cho đến khi nhận đủ 4 đòn đánh liên hoàn (ưu tiên chiêu đa hit như `Rock Blast`/`Triple Axel` hoặc `Ice Shard` ưu tiên để phá vỏ nhanh!).
  - **Trận Mưa Giông Bất Tận**: Khu vực Hải Đăng luôn có Mưa Lớn khiến `Hurricane` của Dragonite đạt **độ chính xác 100%** (kèm 30% gây hỗn loạn!).
  - **Điểm Yếu ×4.0 Hệ `Ice` & Miễn Nhiễm `Fairy`**: Sau khi phá lớp Đa Vảy ở đầu mỗi Pha, toàn đội dồn hỏa lực Hệ `Ice` (`TM22 Ice Beam`, `Blizzard`, `Icicle Crash`, `Triple Axel` — **×4.0 sát thương!**) kết hợp 1 Tank Hệ `Fairy` (như **Sylveon**, **Clefable**, **Gardevoir** — **miễn nhiễm ×0.0 `Outrage`** của Dragonite!).
- **Thông số Boss / Quái Sự Kiện Chuẩn (Trích 100% từ Dữ liệu Gốc)**:

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Dragonite** (`#149`)<br>_Tempest Raid Boss 5★ (Base BST 600 • 4P HP ×12 / 12P HP ×36)_ | 78 | Dragon (Rồng) / Flying (Bay) | `91/134/95/100/100/80 (BST 600)` | Multiscale (Đa Vảy Giảm Thương) [Ẩn] | **Hurricane (Cuồng Phong)** [Flying • Đặc Biệt • Pow 110 • Acc 70% • PP 10]<br>**Outrage (Long Nộ Cuồng Loạn)** [Dragon • Vật Lý • Pow 120 • Acc 100% • PP 10]<br>**Extreme Speed (Thần Tốc)** [Normal • Vật Lý • Pow 80 • Acc 100% • PP 5]<br>**Dragon Dance (Vũ Điệu Long Thần)** [Dragon • Trạng Thái • Pow — • Acc ∞ • PP 20] | Yếu ×4.0: Ice (Băng) ; Yếu ×2.0: Rock (Đá), Dragon (Rồng), Fairy (Tiên) ; Miễn nhiễm ×0.0: Ground (Đất)<br>*Chiến thuật:* Dragon/Flying yếu ×4.0 Ice, ×2.0 Rock/Dragon/Fairy, miễn nhiễm ×0.0 Ground! Dùng Clear Smog hoặc Haze xóa stack Dragon Dance của Boss. |
| **Kingdra** (`#230`)<br>_Long Hộ Vệ (Hồi mưa nếu bị phá)_ | 72 | Water (Nước) / Dragon (Rồng) | `75/95/95/95/95/85 (BST 540)` | Swift Swim (Bơi Thần Tốc) | **Hydro Pump (Thủy Pháo)** [Water • Đặc Biệt • Pow 110 • Acc 80% • PP 5]<br>**Dragon Pulse (Sóng Rồng)** [Dragon • Đặc Biệt • Pow 85 • Acc 100% • PP 10]<br>**Rain Dance (Vũ Điệu Gọi Mưa)** [Water • Trạng Thái • Pow — • Acc ∞ • PP 5]<br>**Icy Wind (Gió Lạnh)** [Ice • Đặc Biệt • Pow 55 • Acc 95% • PP 15] | Yếu ×2.0: Dragon (Rồng), Fairy (Tiên)<br>*Chiến thuật:* Cần hạ Kingdra sớm nếu đội định đổi thời tiết sang Nắng/Tuyết. |

- **Phần thưởng Sự kiện & Đổi điểm**:
  - Raid Token: `220× Tempest Dragon Emblems` + `30.000 ₽` + `14.000 Trainer EXP`
  - TM & Sách Truyền Chiêu (khớp `07` Raid 5★ Dragonite & Garchomp): `TM59` **Draco Meteor (Thiên Thạch Quần Long)** (Dragon (Rồng) • Đặc Biệt • Pow 130 • Acc 90% • PP 5) và **Sách Truyền Chiêu (Move Tutor Scroll): Hurricane (Cuồng Phong)** (Flying (Bay) • Đặc Biệt • Pow 110 • Acc 70% • PP 10)
  - Vật phẩm Quý: `2× Dragon Scale`, `1× Weakness Policy`, `4× Exp. Candy XL`
  - Nguyên liệu Trang phục Hệ (Tier III chuẩn `03`): `2× Dấu Ấn Boss Raid 5★ Rồng/Bay` + `Bản Vẽ` nâng cấp **Bộ Long Kỵ Hoàng Gia (*Draconic Sovereign Mantle*)** & **Bộ Không Kỵ Trường Phong (*Skyward Aviator Harness*)**

#### Nhóm B — Sự Kiện Thời Tiết Động Toàn Server (Dynamic World Weather)

##### `WE-05` — Thời Tiết Toàn Server — Mưa Bão Kanto (Kanto Monsoon Storm)
- **Lịch trình**: Chu kỳ động mỗi 6 giờ (kéo dài 60 phút) + Phiên Siêu Bão cuối tuần (Thứ 7 `15:00 – 16:30`)
- **Địa điểm**: Toàn tuyến ven biển Kanto: Cerulean City, Route 12–15, Vermilion Harbor, Route 19–21, One–Five Island
- **Điều kiện tham gia**: Mọi người chơi (Tự động kích hoạt toàn server — có Bảng Nhiệm Vụ Thời Tiết 3 mốc)
- **Cơ chế vận hành & Chiến thuật chi tiết**:
  - **Hiệu Ứng Chiến Đấu Chuẩn Hóa Toàn Bản Đồ**: Mọi trận đánh ngoài trời tự động có trạng thái **Mưa (Rain)** ngay từ lượt 1: tăng **×1.5 sát thương chiêu `Water`**, giảm **×0.5 sát thương chiêu `Fire`**, chiêu `Thunder` và `Hurricane` đạt **độ chính xác 100%**, chiêu `Solar Beam` giảm còn 50% sát thương.
  - **Kích Hoạt Nội Tại Mưa**: Tăng mạnh tốc độ và khả năng sinh tồn của các loài mang `Swift Swim` (×2 SPE), `Rain Dish` (+1/16 HP/lượt), `Dry Skin` (+1/8 HP/lượt), `Hydration` (giải trạng thái cuối lượt), và `Drizzle`.
  - **Đàn Xuất Hiện Đặc Biệt (Weather Swarm) & Nhiệm Vụ 3 Mốc**: Tăng tỷ lệ gặp **Politoed**, **Kingdra**, **Greninja** (hiếm), **Pikachu**, **Electabuzz**, **Lapras** cùng tỷ lệ Shiny tăng +50% cho loài Hệ `Water`/`Electric`. Hoàn thành 3 mốc (Bắt 5 loài hệ Water/Electric → Hạ 1 Alpha Bão Tố → Thu thập 10 Giọt Mưa Năng Lượng) nhận Hộp Quà Mưa Bão!
- **Thông số Boss / Quái Sự Kiện Chuẩn (Trích 100% từ Dữ liệu Gốc)**:

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Politoed** (`#186`)<br>_Alpha Mưa Bão (Nội tại Ẩn Drizzle!)_ | 60 | Water (Nước) | `90/75/75/90/100/70 (BST 500)` | Drizzle (Gọi Mưa) [Ẩn] | **Scald (Nước Sôi)** [Water • Đặc Biệt • Pow 80 • Acc 100% • PP 15]<br>**Ice Beam (Tia Băng Giá)** [Ice • Đặc Biệt • Pow 90 • Acc 100% • PP 10]<br>**Hypnosis (Thôi Miên)** [Psychic • Trạng Thái • Pow — • Acc 60% • PP 20]<br>**Encore (Khuyến Khích Lặp Đòn)** [Normal • Trạng Thái • Pow — • Acc 100% • PP 5] | Yếu ×2.0: Grass (Cỏ), Electric (Điện)<br>*Chiến thuật:* Cơ hội vàng săn Politoed Drizzle làm hạt nhân đội hình Rain Team PvP! |
| **Greninja** (`#658`)<br>_Xuất hiện Siêu Hiếm trong Siêu Bão (5%)_ | 62 | Water (Nước) / Dark (Bóng Tối) | `72/95/67/103/71/122 (BST 530)` | Torrent (Thác Lũ) | **Water Shuriken (Phi Tiêu Nước)** [Water • Đặc Biệt • Pow 15 • Acc 100% • PP 20]<br>**Dark Pulse (Sóng Hắc Ám)** [Dark • Đặc Biệt • Pow 80 • Acc 100% • PP 15]<br>**Ice Beam (Tia Băng Giá)** [Ice • Đặc Biệt • Pow 90 • Acc 100% • PP 10]<br>**U Turn (Quay Đầu Đổi Người)** [Bug • Vật Lý • Pow 70 • Acc 100% • PP 20] | Yếu ×2.0: Grass (Cỏ), Electric (Điện), Fighting (Giác Đấu), Bug (Côn Trùng), Fairy (Tiên) ; Miễn nhiễm ×0.0: Psychic (Tâm Linh)<br>*Chiến thuật:* Water/Dark yếu ×2.0 Electric, Grass, Fighting, Bug, Fairy. |

- **Phần thưởng Sự kiện & Đổi điểm**:
  - Thưởng hoàn thành 3 mốc Thời tiết: `12.000 ₽`, `4.000 Trainer EXP`, `5× Dive Ball`, `5× Net Ball`
  - TM (Bản thưởng sự kiện từ danh mục Celadon): `TM14` **Rain Dance (Vũ Điệu Gọi Mưa)** (Water (Nước) • Trạng Thái • Pow — • Acc ∞ • PP 5)
  - Vật phẩm & Nguyên liệu Trang phục Hệ (Tier I–II): `1× Damp Rock`, `2× Water Stone / Thunder Stone`, `10× Mảnh Tinh Thể Nước & Điện` + `1× Lõi Nguyên Tố` (chế tạo **Bộ Kình Ngư Triều Dâng — Tidecaller Diver Regalia** & **Bộ Kỹ Sư Xung Điện — Voltstrike Engineer Rig**)

##### `WE-06` — Thời Tiết Toàn Server — Nhật Thực Ma Quái (Blood Moon & Spectral Eclipse)
- **Lịch trình**: Thứ 6 & Chủ Nhật hàng tuần: `21:00 – 22:00` (Trong khung giờ Đêm chuẩn `20:00–05:59`)
- **Địa điểm**: Lavender Town, Viridian Forest, Pokémon Mansion, Lost Cave (Five Island), Route 8 & Route 10
- **Điều kiện tham gia**: Mọi người chơi trên toàn server
- **Cơ chế vận hành & Chiến thuật chi tiết**:
  - **Hiệu Ứng Màn Đêm Nhật Thực**: Bầu trời Kanto nhuộm sắc đỏ tía huyền bí; mọi chiêu Hệ `Ghost` và `Dark` tăng **+15% sát thương PvE** *(hiệu ứng độc quyền của `WE-06 Nhật Thực Ma Quái`, tắt hoàn toàn trong PvP/GvG; tách biệt với thời tiết `Heavy Fog` thông thường vốn **không phạt `0.6×` Accuracy**, chỉ giảm tầm nhìn bản đồ, `+15%` Hidden Ability hoang dã và khiến `Synthesis`/`Moonlight` hồi `1/4` Max HP)*, tốc độ tích lũy Điểm Nghiên Cứu cho loài Hệ `Ghost`/`Dark`/`Fairy` tăng **×1.5**, và **Dusk Ball** luôn đạt hệ số bắt tối đa **×3.0** (khung đêm `20:00–05:59` chuẩn `03`) trên toàn bản đồ ngoài trời!
  - **Kích Hoạt Tiến Hóa & Xuất Hiện Bóng Đêm**: Tự động tính là **Ban Đêm (`NIGHT_20_06`)** hỗ trợ tiến hóa **Eevee → Umbreon**, đồng thời tăng gấp 3 lần tỷ lệ gặp Alpha & Hiếm của **Gengar**, **Mimikyu**, **Dragapult** (siêu hiếm), **Absol**, **Annihilape** và **Umbreon** hoang dã.
  - **Nhiệm Vụ 3 Mốc Nhật Thực**: Thanh tẩy 5 Bóng Ma Nổi Loạn → Bắt 3 Pokémon Hệ `Ghost`/`Dark` → Đánh bại/Thu phục **Alpha Dragapult** hoặc **Alpha Umbreon** xuất hiện tại Quảng Trường Lavender (đồng thời mở cổng Raid 4★ Sào Huyệt Dragapult & Crobat!).
- **Thông số Boss / Quái Sự Kiện Chuẩn (Trích 100% từ Dữ liệu Gốc)**:

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Umbreon** (`#197`)<br>_Alpha Nhật Thực (DEF 110 / SpD 130!)_ | 62 | Dark (Bóng Tối) | `95/65/110/60/130/65 (BST 525)` | Synchronize (Đồng Bộ Trạng Thái) | **Foul Play (Chơi Xấu Phản Lực)** [Dark • Vật Lý • Pow 95 • Acc 100% • PP 15]<br>**Toxic (Kịch Độc)** [Poison • Trạng Thái • Pow — • Acc 90% • PP 10]<br>**Moonlight (Ánh Trăng Trị Liệu)** [Fairy • Trạng Thái • Pow — • Acc ∞ • PP 5]<br>**Snarl (Gầm Hắc Ám)** [Dark • Đặc Biệt • Pow 55 • Acc 95% • PP 15] | Yếu ×2.0: Fighting (Giác Đấu), Bug (Côn Trùng), Fairy (Tiên) ; Miễn nhiễm ×0.0: Psychic (Tâm Linh)<br>*Chiến thuật:* Foul Play tính sát thương theo ATK của chính bạn! Dùng Pokémon Special hệ Fairy/Fighting/Bug (×2.0). |
| **Dragapult** (`#887`)<br>_Xuất hiện Siêu Hiếm Nhật Thực (3% — BST 600)_ | 66 | Dragon (Rồng) / Ghost (Ma) | `88/120/75/100/75/142 (BST 600)` | Infiltrator (Thâm Nhập) | **Dragon Darts (Song Tiễn Long Hồn)** [Dragon • Vật Lý • Pow 50 • Acc 100% • PP 10]<br>**Shadow Ball (Cầu Bóng Ma)** [Ghost • Đặc Biệt • Pow 80 • Acc 100% • PP 15]<br>**Phantom Force (Ám Ảnh Hư Không)** [Ghost • Vật Lý • Pow 90 • Acc 100% • PP 10]<br>**Will O Wisp (Lửa Ma Trơi)** [Fire • Trạng Thái • Pow — • Acc 85% • PP 15] | Yếu ×2.0: Ice (Băng), Ghost (Ma), Dragon (Rồng), Dark (Bóng Tối), Fairy (Tiên) ; Miễn nhiễm ×0.0: Normal (Thường), Fighting (Giác Đấu)<br>*Chiến thuật:* Cẩn thận Phantom Force biến mất 1 lượt rồi xuyên Protect! Yếu ×2.0 Ice, Ghost, Dragon, Dark, Fairy. |

- **Phần thưởng Sự kiện & Đổi điểm**:
  - Thưởng hoàn thành 3 mốc Nhật Thực (Chuẩn 16 Poké Ball Season 1 của `03` Mục 3.5B; 6 Apricorn Balls bổ sung như `Moon Ball`/`Lure Ball` mở ở Season 2 Johto): `14.000 ₽`, `4.500 Trainer EXP`, `8× Dusk Ball` (`×3.0` ban đêm `20:00–05:59`), `3× Luxury Ball` (`×2.0` Friendship tiến hóa Umbreon)
  - TM (Mở khóa Co-op Raid 4★ Dragapult & Crobat khớp `07`): `TM54` **U Turn (Quay Đầu Đổi Người)** (Bug (Côn Trùng) • Vật Lý • Pow 70 • Acc 100% • PP 20)
  - Vật phẩm & Nguyên liệu Trang phục Hệ (Tier II): `1× Moon Stone`, `1× Spell Tag`, `10× Mảnh Tinh Thể Ma / Bóng Tối / Tiên` + `1× Lõi Nguyên Tố` (chế tạo **Bộ Linh Mục U Ảnh — Phantom Medium Haori**, **Bộ Dạ Hành Ám Ảnh — Nightstalker Umbra Gear** & **Bộ Nguyệt Hoa Yêu Tinh — Moonblossom Enchanter Attire**)

##### `WE-07` — Thời Tiết Toàn Server — Bão Cát Sa Mạc Kanto (Great Kanto Sandstorm)
- **Lịch trình**: Chu kỳ động mỗi 8 giờ (kéo dài 60 phút) + Phiên Cao Điểm Thứ 3 & Thứ 5 `17:00 – 18:00`
- **Địa điểm**: Route 3, Mt. Moon Exterior, Route 9, Rock Tunnel Exterior, Victory Road, Sevault Canyon (Seven Island)
- **Điều kiện tham gia**: Mọi người chơi trên toàn server
- **Cơ chế vận hành & Chiến thuật chi tiết**:
  - **Hiệu Ứng Chiến Đấu Chuẩn Hóa**: Kích hoạt **Bão Cát (Sandstorm)** tự động từ lượt 1: tăng **×1.5 SpD** cho mọi Pokémon Hệ `Rock`, gây **1/16 Max HP** mỗi cuối lượt cho Pokémon không thuộc Hệ `Rock`/`Ground`/`Steel` (và không mang Nội tại `Sand Veil`/`Sand Rush`/`Sand Force`/`Overcoat`/`Magic Guard`).
  - **Kích Hoạt Đội Hình Bão Cát**: Nhân đôi tốc độ cho `Sand Rush` (**Sandslash**), tăng +30% sức mạnh Rock/Ground/Steel cho `Sand Force` (**Dugtrio**), tăng né tránh ×1.25 cho `Sand Veil` (**Garchomp**, **Dugtrio**, **Sandslash**).
  - **Kho Báu Lộ Thiên Sau Bão & Đàn Xuất Hiện**: Cát thổi bay làm lộ các **Mạch Hóa Thạch Cổ & Đá Quý** tạm thời trên mặt đất (nhặt tự do hoặc đập bằng `BFS-03 Rock Smash`); xuất hiện đàn **Tyranitar**, **Garchomp**, **Rhyperior**, **Steelix**, **Kleavor**, **Sandslash** và mở cổng Co-op Raid 4★ Sào Huyệt Tyranitar & Rhyperior tại Mt. Moon!
- **Thông số Boss / Quái Sự Kiện Chuẩn (Trích 100% từ Dữ liệu Gốc)**:

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Tyranitar** (`#248`)<br>_Alpha Bão Cát (Sevault Canyon — Yếu ×4.0 Fighting)_ | 65 | Rock (Đá) / Dark (Bóng Tối) | `100/134/110/95/100/61 (BST 600)` | Sand Stream (Triệu Hồi Bão Cát) | **Rock Slide (Lở Đá)** [Rock • Vật Lý • Pow 75 • Acc 90% • PP 10]<br>**Crunch (Nghiến Răng)** [Dark • Vật Lý • Pow 80 • Acc 100% • PP 15]<br>**Earthquake (Động Đất)** [Ground • Vật Lý • Pow 100 • Acc 100% • PP 10]<br>**Stealth Rock (Đá Ngầm)** [Rock • Trạng Thái • Pow — • Acc ∞ • PP 20] | Yếu ×4.0: Fighting (Giác Đấu) ; Yếu ×2.0: Water (Nước), Grass (Cỏ), Ground (Đất), Bug (Côn Trùng), Steel (Thép), Fairy (Tiên) ; Miễn nhiễm ×0.0: Psychic (Tâm Linh)<br>*Chiến thuật:* Cơ hội vàng bắt Tyranitar 600 BST ngoài tự nhiên! |
| **Rhyperior** (`#464`)<br>_Alpha Bão Cát (Route 3 / Victory Road)_ | 64 | Ground (Đất) / Rock (Đá) | `115/140/130/55/55/40 (BST 535)` | Solid Rock (Đá Nguyên Khối) | **Earthquake (Động Đất)** [Ground • Vật Lý • Pow 100 • Acc 100% • PP 10]<br>**Stone Edge (Lưỡi Đá Sắc)** [Rock • Vật Lý • Pow 100 • Acc 80% • PP 5]<br>**Rock Blast (Liên Hoàn Đá)** [Rock • Vật Lý • Pow 25 • Acc 90% • PP 10]<br>**Megahorn (Đại Giác Xuyên Phá)** [Bug • Vật Lý • Pow 120 • Acc 85% • PP 10] | Yếu ×4.0: Water (Nước), Grass (Cỏ) ; Yếu ×2.0: Ice (Băng), Fighting (Giác Đấu), Ground (Đất), Steel (Thép) ; Miễn nhiễm ×0.0: Electric (Điện)<br>*Chiến thuật:* Solid Rock giảm 25% đòn khắc hệ; đánh bằng Water/Grass đặc công vào SpD 55. |

- **Phần thưởng Sự kiện & Đổi điểm**:
  - Thưởng hoàn thành 3 mốc Bão Cát: `13.000 ₽`, `4.200 Trainer EXP`, `5× Heavy Ball`, `1× Smooth Rock`
  - TM (Danh mục Celadon & Co-op Raid 4★ Mt. Moon khớp `07`): `TM15` **Sandstorm (Bão Cát)** (Rock (Đá) • Trạng Thái • Pow — • Acc ∞ • PP 10) và `TM53` **Stealth Rock (Đá Ngầm)** (Rock (Đá) • Trạng Thái • Pow — • Acc ∞ • PP 20)
  - Vật phẩm & Nguyên liệu Trang phục Hệ (Tier II): `1× Hóa Thạch Ngẫu Nhiên (Helix/Dome/Old Amber)`, `10× Mảnh Tinh Thể Đá / Đất / Thép` + `1× Lõi Nguyên Tố` (chế tạo **Bộ Thợ Mỏ Cự Thạch — Monolith Excavator Suit**, **Bộ Du Mục Sa Mạc — Duneshatter Nomad Armor** & **Bộ Thiết Giáp Đúc Lò — Aegis Forgemaster Plate**)

##### `WE-08` — Thời Tiết Toàn Server — Cực Quang Băng Giá (Boreal Aurora Surge)
- **Lịch trình**: Chu kỳ động mỗi 8 giờ (kéo dài 60 phút) + Phiên Cao Điểm Thứ 4 & Chủ Nhật `11:00 – 12:30`
- **Địa điểm**: Seafoam Islands, Icefall Cave (Four Island), Cerulean Cape, Indigo Plateau Peak
- **Điều kiện tham gia**: Mọi người chơi trên toàn server
- **Cơ chế vận hành & Chiến thuật chi tiết**:
  - **Hiệu Ứng Chiến Đấu Chuẩn Hóa (Snowscape / Hail)**: Dưới ánh Cực Quang rực rỡ, mọi trận đấu kích hoạt Tuyết Rơi chuẩn hiện đại (`Snowscape`): tăng **×1.5 DEF** cho toàn bộ Pokémon Hệ `Ice`, chiêu `Blizzard` đạt **độ chính xác 100%**, cho phép tung ngay `Aurora Veil` (giảm 50% cả sát thương Physical lẫn Special trong 5 lượt!).
  - **Kích Hoạt Nội Tại Băng**: Kích hoạt `Ice Body` (+1/16 HP/lượt cho **Glaceon**, **Dewgong**), `Snow Cloak` (×1.25 né tránh cho **Articuno**, **Glaceon**).
  - **Quần Thể Xuất Hiện Cực Quang**: Tăng mạnh tỷ lệ gặp **Glaceon**, **Lapras**, **Cloyster**, **Dewgong**, **Jynx**, cùng vị khách thép tâm linh thu hút bởi từ trường cực quang **Metagross** (3% siêu hiếm!) — đồng thời mở cổng Co-op Raid 5★ Sào Huyệt Steelix & Metagross!
- **Thông số Boss / Quái Sự Kiện Chuẩn (Trích 100% từ Dữ liệu Gốc)**:

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Glaceon** (`#471`)<br>_Alpha Cực Quang (SpA 130 + DEF 110 ×1.5 dưới Tuyết!)_ | 62 | Ice (Băng) | `65/60/110/130/95/65 (BST 525)` | Ice Body (Cơ Thể Băng) [Ẩn] | **Blizzard (Bão Tuyết)** [Ice • Đặc Biệt • Pow 110 • Acc 70% • PP 5]<br>**Freeze Dry (Đóng Băng Khô)** [Ice • Đặc Biệt • Pow 70 • Acc 100% • PP 20]<br>**Shadow Ball (Cầu Bóng Ma)** [Ghost • Đặc Biệt • Pow 80 • Acc 100% • PP 15]<br>**Aurora Veil (Màn Cực Quang)** [Ice • Trạng Thái • Pow — • Acc ∞ • PP 20] | Yếu ×2.0: Fire (Lửa), Fighting (Giác Đấu), Rock (Đá), Steel (Thép)<br>*Chiến thuật:* Dưới tuyết DEF của Glaceon cực trâu; đánh bằng đòn Special Fire/Fighting/Rock/Steel (×2.0). |
| **Metagross** (`#376`)<br>_Xuất hiện Siêu Hiếm Cực Quang (3% — BST 600)_ | 66 | Steel (Thép) / Psychic (Tâm Linh) | `80/135/130/95/90/70 (BST 600)` | Clear Body (Cơ Thể Thuần Khiết) | **Meteor Mash (Quyền Thiên Thạch)** [Steel • Vật Lý • Pow 90 • Acc 90% • PP 10]<br>**Psychic (Niệm Lực)** [Psychic • Đặc Biệt • Pow 90 • Acc 100% • PP 10]<br>**Ice Punch (Đấm Băng)** [Ice • Vật Lý • Pow 75 • Acc 100% • PP 15]<br>**Agility (Linh Hoạt Cao Tốc)** [Psychic • Trạng Thái • Pow — • Acc ∞ • PP 30] | Yếu ×2.0: Fire (Lửa), Ground (Đất), Ghost (Ma), Dark (Bóng Tối) ; Miễn nhiễm ×0.0: Poison (Độc)<br>*Chiến thuật:* Steel/Psychic yếu ×2.0 trước Fire, Ground, Ghost, Dark. |

- **Phần thưởng Sự kiện & Đổi điểm**:
  - Thưởng hoàn thành 3 mốc Cực Quang: `13.500 ₽`, `4.300 Trainer EXP`, `5× Dive Ball`, `1× Icy Rock`
  - TM (Danh mục Celadon & Co-op Raid 5★ Steelix/Metagross khớp `07`): `TM16` **Snowscape (Cảnh Tuyết Rơi)** (Ice (Băng) • Trạng Thái • Pow — • Acc ∞ • PP 10) và `TM56` **Body Press (Ép Thân Giáp Sắt)** (Fighting (Giác Đấu) • Vật Lý • Pow 80 • Acc 100% • PP 10)
  - Vật phẩm & Nguyên liệu Trang phục Hệ (Tier II): `2× Ice Stone`, `1× Never-Melt Ice`, `10× Mảnh Tinh Thể Băng / Tiên / Tâm Linh` + `1× Lõi Nguyên Tố` (chế tạo **Bộ Hộ Vệ Băng Hà — Glacier Warden Parka**, **Bộ Nguyệt Hoa Yêu Tinh — Moonblossom Enchanter Attire** & **Bộ Tiên Tri Tinh Tú — Astral Seer Robes**)

#### Nhóm C — Giải Đấu PvP Xếp Hạng & Chiến Tranh Bang Hội (Competitive PvP & GvG)

##### `WE-09` — Giải Đấu Vô Địch Cuối Tuần (Indigo Weekend Grand Tournament)
- **Lịch trình**: Vòng Loại Thụy Sĩ (Swiss 5 vòng): Thứ 7 `14:00 – 18:00` | Vòng Chung Kết Top 32 (Loại trực tiếp BO3): Chủ Nhật `19:00 – 21:30`
- **Địa điểm**: Đấu Trường Liên Minh Indigo PvP Stadium (Đăng ký qua Giao Diện PvP Arena)
- **Điều kiện tham gia**: Đạt tối thiểu 4 Huy Hiệu Gym (Tự động đồng bộ Level Sync về Lv.50 công bằng)
- **Cơ chế vận hành & Chiến thuật chi tiết**:
  - **Các Hạng Mục Thi Đấu Chính Thức**: Thang xếp hạng chính thức gồm **(1) Đấu Đôi VGC 4v4 (Bring 6, Pick 4)** và **(2) Đấu Đơn Xếp Hạng 3v3 (Ranked Singles 3v3)** — luân phiên theo tuần giải đấu; ngoài ra mở phòng giao hữu tự do **(3) Custom Sandbox OU Singles 6v6 (Bring 6, Use 6)** dành cho cộng đồng thử nghiệm toàn bộ vật phẩm chiến thuật.
  - **Tường Lửa PvP/GvG Season 1, 36 Bảo Vật Hệ (`RLC-NOR-01` → `RLC-FAI-02`) & Competitive Rental Box (Khớp 100% `03` Mục 5 & `07` Mục 5.2)**: Toàn bộ Pokémon tự động đưa về **Lv.50 (Level Sync)**; **TẮT 100% chỉ số PvE của 18 Bộ Trang phục Hệ & 6 Bộ Đặc Biệt** (chỉ giữ Tầng Ngoại Hình Ảo Hóa Transmog!) và tắt thời tiết bản đồ `Heavy Fog`. Trong **PvP Xếp Hạng (`WE-09`) & GvG (`WE-10`)**, **CHỈ bật Nhóm A — 36 Bảo Vật Chiến Đấu Hệ (`RLC-NOR-01` → `RLC-FAI-02`, trần Công `≤ +20%`, Thủ `≤ -35%` 1 lần/trận; giá chuẩn `40 BP/món` hoặc vật phẩm nguyên tác + `15 BP`)**, đồng thời mọi thí sinh đủ 4 Huy hiệu đều được truy cập ***Competitive Rental Box* miễn phí 100%** để mượn trọn bộ 36 `RLC-*` không cần cày BP trước! **Nhóm B — 19 Nhóm Competitive Held Items truyền thống** (`Choice Band/Specs/Scarf`, `Life Orb`, `Leftovers`, `Focus Sash`...) **KHÔNG bật trong PvP Xếp Hạng (`WE-09`) & GvG (`WE-10`)**, chỉ bật 100% trong **PvE, Co-op Raid (`WE-01`–`WE-04`), Battle Tower (`WE-12`) và Custom Sandbox OU 6v6**. Áp dụng chuẩn thi đấu: **Species Clause** (không mang 2 loài trùng nhau), **`Relic Clause`** (không trùng mã `RLC-*` trong **VGC Doubles 4v4 & Ranked Singles 3v3**), **Sleep Clause** (tối đa 1 Pokémon địch bị Ngủ cùng lúc trong Singles), **OHKO Clause** (cấm `Fissure`, `Sheer Cold`, `Guillotine`, `Horn Drill`), giới hạn 1 Restricted Legendary (`Mewtwo` bị cấm ở hạng Tiêu chuẩn, chỉ mở ở hạng Uber/Master tuần cuối tháng).
  - **Hệ Thống Xem Trực Tiếp (Spectator Mode) & Dự Đoán**: Người chơi toàn server có thể xem trực tiếp trận Bán Kết & Chung Kết ngay trong game với UI hiển thị thanh HP/Buff/Weather rõ ràng và đặt dự đoán miễn phí nhận Battle Points.
- **Bảng Meta Pokémon Tiêu Biểu Giải Đấu (Chỉ số Chuẩn Từ JSON)**:

| #ID | Pokémon | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại Chuẩn & Ẩn | Tỷ lệ Bắt | Chuỗi Tiến Hóa / Ghi chú |
|---:|---|---|---|---|---:|---|
| `#445` | **Garchomp** | Dragon (Rồng) / Ground (Đất) | `108/130/95/80/85/102 (BST 600)` | Sand Veil (Màn Cát Ẩn Thân), Rough Skin (Da Nhám) [Ẩn] | `45` | Chủ lực Physical Sweeper hàng đầu Meta Singles/Doubles (SPE 102, ATK 130).<br>*Chuỗi gốc:* `gible -> gabite (Lv.24) -> garchomp (Lv.48)` |
| `#248` | **Tyranitar** | Rock (Đá) / Dark (Bóng Tối) | `100/134/110/95/100/61 (BST 600)` | Sand Stream (Triệu Hồi Bão Cát), Unnerve (Gây Căng Thẳng) [Ẩn] | `45` | Trụ cột Sand Team kiểm soát thời tiết & săn Ghost/Psychic (BST 600).<br>*Chuỗi gốc:* `larvitar -> pupitar (Lv.30) -> tyranitar (Lv.55)` |
| `#376` | **Metagross** | Steel (Thép) / Psychic (Tâm Linh) | `80/135/130/95/90/70 (BST 600)` | Clear Body (Cơ Thể Thuần Khiết), Light Metal (Kim Loại Nhẹ) [Ẩn] | `3` | Tường thép tấn công miễn nhiễm Intimidate nhờ Clear Body (BST 600).<br>*Chuỗi gốc:* `beldum -> metang (Lv.20) -> metagross (Lv.45)` |
| `#212` | **Scizor** | Bug (Côn Trùng) / Steel (Thép) | `70/130/100/55/80/65 (BST 500)` | Swarm (Bầy Đàn), Technician (Kỹ Thuật Viên), Light Metal (Kim Loại Nhẹ) [Ẩn] | `25` | Sát thủ ưu tiên Bullet Punch + Technician + U-turn xoay vòng.<br>*Chuỗi gốc:* `scyther -> scizor (Trade, Hold:metal-coat) ; scyther -> kleavor (Item:black-augurite)` |
| `#094` | **Gengar** | Ghost (Ma) / Poison (Độc) | `60/65/60/130/75/110 (BST 500)` | Cursed Body (Cơ Thể Nguyền Rủa) | `45` | Special Sweeper tốc độ cao (SpA 130, SPE 110) chặn Rapid Spin.<br>*Chuỗi gốc:* `gastly -> haunter (Lv.25) -> gengar (Trade)` |
| `#149` | **Dragonite** | Dragon (Rồng) / Flying (Bay) | `91/134/95/100/100/80 (BST 600)` | Inner Focus (Tập Trung Nội Tâm), Multiscale (Đa Vảy Giảm Thương) [Ẩn] | `45` | Multiscale + Dragon Dance + Extreme Speed kết liễu trận đấu.<br>*Chuỗi gốc:* `dratini -> dragonair (Lv.30) -> dragonite (Lv.55)` |
| `#145` | **Zapdos** | Electric (Điện) / Flying (Bay) | `90/90/85/125/90/100 (BST 580)` | Pressure (Áp Lực), Static (Tĩnh Điện) [Ẩn] | `3` | Pivot phòng thủ đa dụng khắc Water/Flying/Fighting cực mạnh.<br>*Chuỗi gốc:* `zapdos` |
| `#121` | **Starmie** | Water (Nước) / Psychic (Tâm Linh) | `60/75/85/100/85/115 (BST 520)` | Illuminate (Phát Sáng), Natural Cure (Hồi Phục Tự Nhiên), Analytic (Phân Tích) [Ẩn] | `60` | Rapid Spin phá bẫy Stealth Rock + bộ phủ Water/Ice/Electric/Psychic.<br>*Chuỗi gốc:* `staryu -> starmie (Item:water-stone)` |

- **Phần thưởng Sự kiện & Đổi điểm**:
  - Quán Quân (Top 1): `1.500 Battle Points (BP)`, `150.000 ₽`, `1× Gold Bottle Cap`, `1× Shiny Capsule (Hiệu ứng lấp lánh danh dự)`, Danh hiệu *Vô Địch Indigo Tuần* & Tượng Vinh Danh tại Sảnh Indigo trong 7 ngày
  - Á Quân & Top 4: `800 BP`, `80.000 ₽`, `3× Bottle Cap`, `1× Ability Patch`
  - Top 32 & Người tham gia đủ 5 trận Vòng loại: `200–400 BP`, `25.000 ₽`, `2× Nature Mint tự chọn`, `5× Rare Candy`, `1× Kênh Nhuộm Ánh Kim Trang Phục (Transmog Dye)`

##### `WE-10` — Chiếm Lĩnh Hội Quán Bang Hội (Guild Gym War — GvG Territory Conquest)
- **Lịch trình**: 2 Khung Giờ Đại Chiến mỗi tuần: Thứ 4 & Chủ Nhật `19:30 – 20:30` (60 phút kịch tính)
- **Địa điểm**: 8 Hội Quán Kanto (Pewter, Cerulean, Vermilion, Celadon, Fuchsia, Saffron, Cinnabar, Viridian)
- **Điều kiện tham gia**: Thuộc Bang Hội (Guild) từ Cấp 2 trở lên (tối thiểu 8 thành viên hoạt động) và đã mở khóa Hội Quán tương ứng
- **Cơ chế vận hành & Chiến thuật chi tiết**:
  - **Luật Nguyên Tố Đặc Trưng Từng Hội Quán (Mono-Core Theme)**: Mỗi Hội Quán trong 8 Gym yêu cầu mỗi đội hình 6 Pokémon tham chiến phải có **tối thiểu 2 Pokémon thuộc Hệ đại diện của Gym đó** (ví dụ: tranh đoạt **Cerulean Gym** bắt buộc ≥2 Hệ `Water`; **Fuchsia Gym** bắt buộc ≥2 Hệ `Poison`; **Saffron Gym** bắt buộc ≥2 Hệ `Psychic`; **Viridian Gym** bắt buộc ≥2 Hệ `Ground`) — khuyến khích Bang hội xây dựng nhiều chuyên gia khắc hệ khác nhau thay vì 1 đội hình duy nhất!
  - **Cấu Trúc Bản Đồ Chiếm Đóng 3 Tầng**: Mỗi Hội Quán có 3 Chốt Gác Ngoài (Outposts — PvP 3v3 tốc chiến) và 1 Sảnh Trung Tâm (Gym Sanctum — PvP Lv.50, tắt 100% chỉ số PvE của 18 Bộ Trang phục Hệ & 6 Bộ Đặc Biệt; áp dụng Tường Lửa PvP/GvG Season 1: **CHỈ bật Nhóm A — 36 Bảo Vật Hệ `RLC-*`** [miễn phí qua *Competitive Rental Box*], tắt Nhóm B và thời tiết `Heavy Fog`). Chiếm mỗi Chốt Gác cộng `+15 điểm/phút`, đánh bại **Thủ Lĩnh Bang Hội Đương Nhiệm (Guild Gym Leader)** tại Sảnh Trung Tâm cướp ngay `+200 điểm` và xoay cờ chiếm quyền kiểm soát!
  - **Thắng Lợi & Quyền Lợi Cả Tuần**: Bang hội đạt `1.000 Điểm Chiếm Đóng` trước (hoặc cao điểm nhất khi hết 60 phút) trở thành **Bang Hội Cai Quản Hội Quán** suốt chu kỳ tới (mỗi Bang tối đa giữ 2 Hội Quán để tránh độc quyền toàn server!). Cờ biểu tượng Bang hội được treo trang trọng trước cổng Hội Quán ngoài Thế Giới Mở.
- **Phần thưởng Sự kiện & Đổi điểm**:
  - Bang Hội Chiếm Được Hội Quán: **Buff Khu Vực Toàn Bang** (`+10% EXP PvE` & `+15% Pokédollar` trong toàn thành phố & tuyến đường lân cận suốt chu kỳ) + `500.000 ₽ Quỹ Bang Hội`
  - Thưởng Cá Nhân (Dựa trên Điểm Công Trạng GvG): `150–500 Guild Merits`, `30.000 ₽`, `2× Ability Capsule`, `15× Mảnh Tinh Thể Hệ & 2× Lõi Nguyên Tố` đúng Hệ của Gym chiếm được (nâng cấp 18 Bộ Trang phục Hệ chuẩn `03`!)
  - Danh hiệu Đặc Biệt cho Thủ Lĩnh Gác Đền: *Quán Chủ Bang Hội [Tên Thành Phố]*

#### Nhóm D — Sự Kiện Phòng Thủ Thành Phố Toàn Server (Server Public Defense)

##### `WE-11` — Phòng Thủ Thành Phố Chống Đội Hỏa Tiễn (Team Rocket Siege Defense)
- **Lịch trình**: Kích hoạt 2 lần/ngày (`12:30` & `20:00`, kéo dài tối đa 45 phút) — Báo động khẩn toàn server trước 10 phút
- **Địa điểm**: Luân phiên 3 Đô Thị Lớn: Saffron City (Quảng Trường Silph), Celadon City (Siêu Thị), Vermilion Harbor (Cầu Cảng)
- **Điều kiện tham gia**: Mọi người chơi từ Lv.20 trở lên (Hệ thống tự động điều chỉnh cấp độ Quái Đợt 1–2 theo từng người, Đợt 3 là World Boss chung!)
- **Cơ chế vận hành & Chiến thuật chi tiết**:
  - **Thanh Bền Vững Thành Phố (City Integrity Bar — 100%)**: Khi Khinh Khí Cầu Meowth Khổng Lồ của Team Rocket thả quân tại 4 cửa ngõ, toàn thể người chơi trong kênh phải hợp lực chặn địch trước khi Thanh Bền Vững giảm xuống 0%.
  - **Đợt 1 (0–12 phút) — Đẩy Lùi Lính Đổ Bộ**: Tiêu diệt 200 tốp Rocket Grunts (dùng **Golbat**, **Weezing**, **Raticate**, **Arbok**) và tháo gỡ 8 Lồng Bắt Trộm Pokémon rải quanh thành phố.
  - **Đợt 2 (12–25 phút) — Hạ Tứ Trụ Sĩ Quan (Rocket Executives)**: 4 Sĩ Quan **Proton**, **Petrel**, **Ariana** và **Archer** đáp xuống 4 góc thành phố với đội hình tiến hóa Liên Thế Hệ (**Crobat**, **Scizor**, **Tyranitar**, **Nidoking**); tổ đội 2–4 người hạ đủ cả 4 Sĩ Quan sẽ làm sụp khiên Khinh Khí Cầu!
  - **Đợt 3 (25–40 phút) — Boss Thiết Giáp Cuối: Mecha-Rhyperior & Chỉ Huy Persian**: Toàn server hợp lực đánh gục **Alpha Thiết Giáp Rhyperior** (cầm giáp chống đạn Rocket — yếu mạnh trước `Water` và `Grass`!) và **Alpha Persian** chỉ huy để giải phóng hoàn toàn thành phố!
- **Thông số Boss / Quái Sự Kiện Chuẩn (Trích 100% từ Dữ liệu Gốc)**:

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Crobat** (`#169`)<br>_Sĩ Quan Đợt 2 (SPE 130)_ | 64 | Poison (Độc) / Flying (Bay) | `85/90/80/70/80/130 (BST 535)` | Infiltrator (Thâm Nhập) [Ẩn] | **Brave Bird (Thần Điểu Xung Kích)** [Flying • Vật Lý • Pow 120 • Acc 100% • PP 15]<br>**Cross Poison (Chém Chữ Thập Độc)** [Poison • Vật Lý • Pow 70 • Acc 100% • PP 20]<br>**U Turn (Quay Đầu Đổi Người)** [Bug • Vật Lý • Pow 70 • Acc 100% • PP 20]<br>**Tailwind (Thuận Gió Tăng Tốc)** [Flying • Trạng Thái • Pow — • Acc ∞ • PP 15] | Yếu ×2.0: Electric (Điện), Ice (Băng), Psychic (Tâm Linh), Rock (Đá) ; Miễn nhiễm ×0.0: Ground (Đất)<br>*Chiến thuật:* Khắc bằng Electric, Ice, Psychic, Rock (×2.0). |
| **Nidoking** (`#034`)<br>_Sĩ Quan Đợt 2_ | 65 | Poison (Độc) / Ground (Đất) | `81/102/77/85/75/85 (BST 505)` | Sheer Force (Thuần Lực) [Ẩn] | **Earth Power (Địa Lực Phun Trào)** [Ground • Đặc Biệt • Pow 90 • Acc 100% • PP 10]<br>**Sludge Wave (Sóng Bùn Độc)** [Poison • Đặc Biệt • Pow 95 • Acc 100% • PP 10]<br>**Ice Beam (Tia Băng Giá)** [Ice • Đặc Biệt • Pow 90 • Acc 100% • PP 10]<br>**Thunderbolt (Mười Vạn Vôn)** [Electric • Đặc Biệt • Pow 90 • Acc 100% • PP 15] | Yếu ×2.0: Water (Nước), Ice (Băng), Ground (Đất), Psychic (Tâm Linh) ; Miễn nhiễm ×0.0: Electric (Điện)<br>*Chiến thuật:* Khắc bằng Water, Ice, Ground, Psychic (×2.0). |
| **Persian** (`#053`)<br>_Chỉ Huy Đợt 3 (Rơi Mưa Đồng Xu Pay Day!)_ | 68 | Normal (Thường) | `65/70/60/65/65/115 (BST 440)` | Technician (Kỹ Thuật Viên) | **Fake Out (Vỗ Tay Gây Choáng)** [Normal • Vật Lý • Pow 40 • Acc 100% • PP 10]<br>**Pay Day (Mưa Đồng Xu)** [Normal • Vật Lý • Pow 40 • Acc 100% • PP 20]<br>**Knock Off (Đánh Rơi Vật Phẩm)** [Dark • Vật Lý • Pow 65 • Acc 100% • PP 20]<br>**Play Rough (Đùa Thô Bạo)** [Fairy • Vật Lý • Pow 90 • Acc 90% • PP 10] | Yếu ×2.0: Fighting (Giác Đấu) ; Miễn nhiễm ×0.0: Ghost (Ma)<br>*Chiến thuật:* Technician tăng ×1.5 Fake Out & Pay Day; thuần Normal yếu ×2.0 Fighting. |
| **Rhyperior** (`#464`)<br>_Mecha-Boss Cuối Đợt 3 (Server World Boss HP ×35)_ | 75 | Ground (Đất) / Rock (Đá) | `115/140/130/55/55/40 (BST 535)` | Solid Rock (Đá Nguyên Khối) | **Earthquake (Động Đất)** [Ground • Vật Lý • Pow 100 • Acc 100% • PP 10]<br>**Stone Edge (Lưỡi Đá Sắc)** [Rock • Vật Lý • Pow 100 • Acc 80% • PP 5]<br>**Megahorn (Đại Giác Xuyên Phá)** [Bug • Vật Lý • Pow 120 • Acc 85% • PP 10]<br>**Rock Blast (Liên Hoàn Đá)** [Rock • Vật Lý • Pow 25 • Acc 90% • PP 10] | Yếu ×4.0: Water (Nước), Grass (Cỏ) ; Yếu ×2.0: Ice (Băng), Fighting (Giác Đấu), Ground (Đất), Steel (Thép) ; Miễn nhiễm ×0.0: Electric (Điện)<br>*Chiến thuật:* Solid Rock giảm 25% đòn khắc hệ, nhưng Water & Grass vẫn gây sát thương cực lớn (×3.0) vào SpD 55! |

- **Phần thưởng Sự kiện & Đổi điểm**:
  - Thưởng Chiến Thắng Toàn Thành Phố (Bậc S / A / B theo điểm đóng góp): `15.000 – 35.000 ₽`, `6.000 – 12.000 Trainer EXP`, `3× Rocket Bounty Box`
  - Vật phẩm & TM trong Rocket Bounty Box (Mở khóa kèm Co-op Raid 5★ Absol & Tyranitar khớp `07`): `Ultra Ball`, `Rare Candy`, `Ability Capsule`, `Protector / Metal Coat`, `TM58` **Knock Off (Đánh Rơi Vật Phẩm)** (Dark (Bóng Tối) • Vật Lý • Pow 65 • Acc 100% • PP 20)
  - Buff Đô Thị 2 Giờ: Giảm 20% giá vật phẩm tại Poké Mart thành phố vừa được giải cứu!
  - Nguyên liệu Trang phục Hệ (Tier II–III): `10× Mảnh Tinh Thể Bóng Tối / Độc / Thép` + `2× Lõi Nguyên Tố` (chế tạo **Bộ Dạ Hành Ám Ảnh — Nightstalker Umbra Gear**, **Bộ Giả Kim Độc Vụ — Venom Alchemist Shroud** & **Bộ Thiết Giáp Đúc Lò — Aegis Forgemaster Plate**)

#### Nhóm E — Chế Độ Endgame Tháp Bí Cảnh Roguelike Co-op

##### `WE-12` — Tháp Bí Cảnh Roguelike Co-op (Indigo Battle Tower Co-op)
- **Lịch trình**: Mở cửa 24/7 — Xếp Hạng Mùa Giải (Season Reset vào ngày 01 hàng tháng, làm mới Di Vật & Quy tắc Tầng)
- **Địa điểm**: Đỉnh Cao Nguyên Indigo — Cánh Bắc (Battle Tower Obelisk)
- **Điều kiện tham gia**: Hoàn thành `MQ-24` (Nhà Vô Địch Kanto) — Hỗ trợ **Solo (1P)** hoặc **Tổ Đội Co-op (2P / 4P)**
- **Cơ chế vận hành & Chiến thuật chi tiết**:
  - **Cấu Trúc Roguelike 50 Tầng + Vô Tận (Endless 51+)**: Mỗi người mang đúng **3 Pokémon** (hoặc thuê đội hình mẫu **Rental Team** đạt chuẩn IV/EV nếu mới lên Endgame!) đồng bộ về Lv.50. **CẤM dùng vật phẩm hồi máu từ túi cá nhân** — toàn bộ việc hồi HP, hồi PP, hồi sinh và nâng sức mạnh phải quản lý chiến thuật thông qua các phòng ngẫu nhiên sau mỗi trận!
  - **Hệ Thống Phòng Rẽ Nhánh & Di Vật Bí Cảnh (Relic Perks)**: Sau mỗi tầng, tổ đội bỏ phiếu chọn 1 trong 3 cửa tiếp theo: *(1) Phòng Chiến Đấu Tinh Anh* (rơi Di Vật Cấp Vàng), *(2) Phòng Trạm Y Tế* (hồi 60% HP & 50% PP hoặc hồi sinh 1 Pokémon), *(3) Cửa Hàng Bí Cảnh* (dùng Xu Bí Cảnh mua Held Item tạm thời như Choice Band, Life Orb, Leftovers, Focus Sash), *(4) Phòng Sự Kiện Ngẫu Nhiên* (rủi ro cao — phần thưởng cao). Ví dụ **Di Vật Bí Cảnh**: *Ấn Ký STAB Cuồng Nộ* (+20% sát thương đồng hệ), *Kính Lúp Hoàn Hảo* (+15% độ chính xác mọi chiêu), *Khiên Hấp Thụ Khắc Hệ* (giảm 25% sát thương đòn ×2.0/×4.0 đầu tiên mỗi trận), *Dòng Chảy Thời Gian* (hồi +2 PP mọi chiêu sau mỗi tầng).
  - **5 Phòng Boss Cố Định Mỗi 10 Tầng (Duo Boss Co-op)**:
    - **Tầng 10 — Song Hùng Khởi Đầu**: **Brock** (`Steelix`, `Aerodactyl`) & **Misty** (`Starmie`, `Gyarados`).
    - **Tầng 20 — Thảo Mộc & Độc Ảnh**: **Erika** (`Venusaur`, `Tangrowth`) & **Koga** (`Crobat`, `Weezing`).
    - **Tầng 30 — Tâm Linh & Biển Lửa**: **Sabrina** (`Alakazam`, `Espeon`) & **Blaine** (`Arcanine`, `Magmortar`).
    - **Tầng 40 — Hàn Băng & Long Đế**: **Lorelei** (`Lapras`, `Glaceon`) & **Lance** (`Dragonite`, `Garchomp`).
    - **Tầng 50 — Đỉnh Cao Huyền Thoại (Tower Tycoon)**: **Huyền Thoại Red & Champion Blue** cùng đội hình đỉnh cao 6 Pokémon (`Pikachu` Light Ball, `Snorlax`, `Charizard`, `Blastoise`, `Venusaur` và **`Dragonite` `#149` Multiscale** — tuân thủ luật Battle Tower không dùng Restricted Legendary!) — vượt Tầng 50 mở chế độ **Vô Tận (Endless Floor 51+)** đua Bảng Xếp Hạng Toàn Server!
- **Thông số Boss / Quái Sự Kiện Chuẩn (Trích 100% từ Dữ liệu Gốc)**:

| Pokémon (ID) | Lv | Hệ (Types) | Chỉ số Gốc (HP/ATK/DEF/SpA/SpD/SPE — BST) | Nội tại (Ability) | Bộ Chiêu Thức Chuẩn (Hệ / Loại / Pow / Acc / PP) | Khắc hệ Trọng yếu |
|---|---:|---|---|---|---|---|
| **Pikachu** (`#025`)<br>_Boss Tầng 50 — Red #1 (Light Ball nhân đôi ATK & SpA!)_ | 50 | Electric (Điện) | `35/55/40/50/50/90 (BST 320)` | Static (Tĩnh Điện)<br>*Cầm:* Light Ball | **Volt Tackle (Xung Kích Điện Thế)** [Electric • Vật Lý • Pow 120 • Acc 100% • PP 15]<br>**Iron Tail (Đuôi Sắt)** [Steel • Vật Lý • Pow 100 • Acc 75% • PP 15]<br>**Quick Attack (Tấn Công Nhanh)** [Normal • Vật Lý • Pow 40 • Acc 100% • PP 30]<br>**Thunderbolt (Mười Vạn Vôn)** [Electric • Đặc Biệt • Pow 90 • Acc 100% • PP 15] | Yếu ×2.0: Ground (Đất)<br>*Chiến thuật:* DEF 40 & SpD 50 cực mỏng; dùng đòn Ground ưu tiên hoặc tốc độ cao hơn SPE 90 để hạ trước khi tung Volt Tackle! |
| **Snorlax** (`#143`)<br>_Boss Tầng 50 — Red #2 (HP 160)_ | 50 | Normal (Thường) | `160/110/65/65/110/30 (BST 540)` | Thick Fat (Mỡ Dày)<br>*Cầm:* Leftovers | **Body Slam (Đè Thân Tê Liệt)** [Normal • Vật Lý • Pow 85 • Acc 100% • PP 15]<br>**Crunch (Nghiến Răng)** [Dark • Vật Lý • Pow 80 • Acc 100% • PP 15]<br>**Earthquake (Động Đất)** [Ground • Vật Lý • Pow 100 • Acc 100% • PP 10]<br>**Rest (Ngủ Say Hồi Đầy)** [Psychic • Trạng Thái • Pow — • Acc ∞ • PP 5] | Yếu ×2.0: Fighting (Giác Đấu) ; Miễn nhiễm ×0.0: Ghost (Ma)<br>*Chiến thuật:* Dùng Fighting mạnh (Close Combat, Focus Blast ×2.0) phá tường HP. |
| **Charizard** (`#006`)<br>_Boss Tầng 50 — Red #3 (Yếu ×4.0 Rock!)_ | 50 | Fire (Lửa) / Flying (Bay) | `78/84/78/109/85/100 (BST 534)` | Solar Power (Năng Lượng Mặt Trời) [Ẩn] | **Heat Wave (Sóng Nhiệt)** [Fire • Đặc Biệt • Pow 95 • Acc 90% • PP 10]<br>**Air Slash (Trảm Không Khí)** [Flying • Đặc Biệt • Pow 75 • Acc 95% • PP 15]<br>**Solar Beam (Tia Mặt Trời)** [Grass • Đặc Biệt • Pow 120 • Acc 100% • PP 10]<br>**Dragon Pulse (Sóng Rồng)** [Dragon • Đặc Biệt • Pow 85 • Acc 100% • PP 10] | Yếu ×4.0: Rock (Đá) ; Yếu ×2.0: Water (Nước), Electric (Điện) ; Miễn nhiễm ×0.0: Ground (Đất)<br>*Chiến thuật:* Dùng Rock Slide đánh lan cả 2 mục tiêu trong Co-op Double Battle! |
| **Blastoise** (`#009`)<br>_Boss Tầng 50 — Blue #1_ | 50 | Water (Nước) | `79/83/100/85/105/78 (BST 530)` | Torrent (Thác Lũ) | **Hydro Pump (Thủy Pháo)** [Water • Đặc Biệt • Pow 110 • Acc 80% • PP 5]<br>**Ice Beam (Tia Băng Giá)** [Ice • Đặc Biệt • Pow 90 • Acc 100% • PP 10]<br>**Flash Cannon (Pháo Quang Kim)** [Steel • Đặc Biệt • Pow 80 • Acc 100% • PP 10]<br>**Shell Smash (Phá Vỏ Bộc Phát)** [Normal • Trạng Thái • Pow — • Acc ∞ • PP 15] | Yếu ×2.0: Grass (Cỏ), Electric (Điện)<br>*Chiến thuật:* Cẩn thận Shell Smash; hạ bằng Electric/Grass (×2.0). |
| **Venusaur** (`#003`)<br>_Boss Tầng 50 — Blue #2_ | 50 | Grass (Cỏ) / Poison (Độc) | `80/82/83/100/100/80 (BST 525)` | Chlorophyll (Diệp Lục) [Ẩn] | **Giga Drain (Hút Sinh Lực Cực Đại)** [Grass • Đặc Biệt • Pow 75 • Acc 100% • PP 10]<br>**Sludge Bomb (Bom Bùn Độc)** [Poison • Đặc Biệt • Pow 90 • Acc 100% • PP 10]<br>**Sleep Powder (Phấn Gây Ngủ)** [Grass • Trạng Thái • Pow — • Acc 75% • PP 15]<br>**Earth Power (Địa Lực Phun Trào)** [Ground • Đặc Biệt • Pow 90 • Acc 100% • PP 10] | Yếu ×2.0: Fire (Lửa), Ice (Băng), Flying (Bay), Psychic (Tâm Linh)<br>*Chiến thuật:* Khắc bằng Fire, Ice, Flying, Psychic (×2.0). |
| **Dragonite** (`#149`)<br>_Boss Tầng 50 — Trợ chiến Đỉnh Cao của Red & Blue_ | 50 | Dragon (Rồng) / Flying (Bay) | `91/134/95/100/100/80 (BST 600)` | Multiscale (Đa Vảy Giảm Thương) [Ẩn] | **Draco Meteor (Thiên Thạch Quần Long)** [Dragon • Đặc Biệt • Pow 130 • Acc 90% • PP 5]<br>**Hurricane (Cuồng Phong)** [Flying • Đặc Biệt • Pow 110 • Acc 70% • PP 10]<br>**Extreme Speed (Thần Tốc)** [Normal • Vật Lý • Pow 80 • Acc 100% • PP 5]<br>**Fire Blast (Đại Tự Hỏa)** [Fire • Đặc Biệt • Pow 110 • Acc 85% • PP 5] | Yếu ×4.0: Ice (Băng) ; Yếu ×2.0: Rock (Đá), Dragon (Rồng), Fairy (Tiên) ; Miễn nhiễm ×0.0: Ground (Đất)<br>*Chiến thuật:* Phá Multiscale rồi đánh Ice (×4.0)! |

- **Phần thưởng Sự kiện & Đổi điểm**:
  - Phần Thưởng Theo Mốc Tầng (Mỗi tuần): Tầng 10 (`100 BP`), Tầng 20 (`200 BP + 1× Bottle Cap`), Tầng 30 (`350 BP + 1× Nature Mint`), Tầng 40 (`500 BP + 1× Ability Capsule`), Tầng 50 (`1.000 BP + 1× Ability Patch + 1× Gold Bottle Cap`)
  - TM Độc Quyền Battle Tower (Đạt chuỗi 20 trận thắng Đấu Đôi khớp 100% `07`): `TM57` **Trick Room (Không Gian Đảo Ngược)** (Psychic (Tâm Linh) • Trạng Thái • Pow — • Acc ∞ • PP 5)
  - Cửa Hàng Đổi Điểm Battle Points (BP Shop — đồng bộ `03` Mục 5 & `07` Mục 5.2): **Nhóm A — 36 Bảo Vật Hệ (`RLC-NOR-01` → `RLC-FAI-02`)** giá chuẩn **`40 BP/món`** (hoặc vật phẩm nguyên tác + `15 BP` — là nhóm duy nhất được bật & cho thuê miễn phí 100% trong ***Competitive Rental Box*** tại PvP Xếp Hạng `WE-09` & GvG `WE-10`), **Nhóm B — 19 Nhóm Competitive Held Items truyền thống** (`Choice Band/Specs/Scarf`, `Focus Sash`, `Life Orb`, `Assault Vest`, `Eviolite`, `Leftovers`, `Weakness Policy`, `Rocky Helmet`, `Light Clay`, `Scope Lens`, 4 Đá Thời Tiết... — bật 100% trong PvE, Co-op Raid `WE-01`–`WE-04`, Battle Tower `WE-12` & Custom Sandbox OU 6v6), `Nature Mints`, `Bottle Caps`, và **Sách Truyền Chiêu Move Tutor** (đủ 35 Sách gồm cả `#34 Solar Beam`, `#35 Hail` & nguồn dự phòng `Shock Wave`, `Mega Punch`, `Bulk Up`, `Stomping Tantrum`, `Dragon Tail` theo `07` Mục 2.3)
  - Bảng Xếp Hạng Mùa Giải (Top 100 Tầng Vô Tận): Danh hiệu *Chúa Tể Tháp Bí Cảnh*, Khung Avatar Kim Cương và Ngoại hình Ảo hóa **Bộ Trang Phục Quán Quân Tháp Bí Cảnh (Tower Sovereign Regalia Transmog — 0% PvP Rank; mở Đặc quyền `+15%` điểm Battle Points trong Tháp Bí Cảnh)**

---

## Phần 6: Bảng Tổng Kết Khối Lượng Thiết Kế & Tính Toàn Vẹn Dữ Liệu

| Hạng Mục Bắt Buộc | Số Lượng Chuẩn | Phạm Vi Mã Hóa & Liên Module | Tình Trạng Đối Soát JSON & Cross-Module |
|---|---:|---|---|
| Hệ Thống 60 TM, 35 Tutor, 8 BFS & 18+6 Bộ Trang Phục | `60 TM + 35 Tutor + 8 BFS + 18 Bộ Hệ + 6 Bộ Đặc Biệt` | Phần 0 (`0.1` → `0.4`) | Khớp 100% `TM01`–`TM60` + 35 Move Tutor Scrolls (`07` Mục 2.1–2.3), 8 `BFS-01`–`BFS-08` (tách `Dig` #15), 18 Bộ 4 slot + 6 Bộ Đặc Biệt (`03`) |
| Kiến trúc Quest Schema cho Dev | `5 bảng SQL + 1 JSON Schema + 1 Payload MQ-16` | Phần 1 (`1.1` → `1.5`) | 100% khóa Payload khớp Schema Draft-07 (có `tutor_scrolls`), `MQ-16` Silph Co. đồng bộ `Bulk Up` khớp Section 2 |
| Chuỗi Nhiệm Vụ Chính (Main Quests) | `32 / 32` | `MQ-01` → `MQ-32` (Chương 0 → Chương 10) | Khớp `01` (Gym #5 Koga `MQ-14`, Silph `MQ-16` Archer 10F + Blue 6/8 7F, #6 Sabrina `MQ-17`, 8/8 bảng Blue chuẩn nhánh, `Mega Ring` & Red/Leaf `MQ-24`, Mew Lv.30/70) & JSON 100% |
| Chuỗi Nhiệm Vụ Phụ (Side Quests) | `28 / 28` | `SQ-01` → `SQ-28` (18 Kinh điển/Mở rộng + 10 BFS/Alpha/Gear) | Khớp `03` (Sleep ×2.5, Sniper ×2.25, 16 Poké Ball, Night `20:00–05:59`) & JSON 100% |
| Chuỗi Nghiên Cứu Pokédex (Research Quests) | `10 / 10` | `RQ-01` → `RQ-10` + 5 Trợ lý Oak (`01` 2.1) | Khớp `types_18.json` 18×18, mốc 10–150 loài Oak, `Old Sea Map` tại `RQ-08` & đội hình Oak |
| Sự Kiện Thế Giới, Raid & Bang Hội (World Events) | `12 / 12` | `WE-01` → `WE-12` (5 Nhóm A–E: 4 Raid + 4 Weather + PvP/GvG + Siege + Tower) | Chuẩn 4P Raid HP ×12 / 12P HP ×36 Lv.70–80 (`01`/`07`), Tường Lửa PvP/GvG Season 1 (Nhóm A 36 `RLC-*` `40 BP` & Rental Box; Nhóm B PvE/Raid/Tower/Sandbox OU 6v6), `WE-12` Dragonite khớp bảng |
| **TỔNG CỘNG MỤC NHIỆM VỤ & SỰ KIỆN** | **`82 mục`** | **`MQ` + `SQ` + `RQ` + `WE` hoàn chỉnh 100%** | **Đã kiểm chứng tự động 0 sai lệch JSON, 0 xung đột liên module, 0 ký tự cắt bớt** |
