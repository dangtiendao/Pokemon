# 01. CỐT TRUYỆN NGUYÊN TÁC KANTO & LỘ TRÌNH MỞ RỘNG ĐA VÙNG (CANON STORYLINE & MMO NARRATIVE ARCHITECTURE)

> **Tài liệu Thiết kế Chính thức (Game Design Document — Narrative & Progression Pillar)**
> - **Phạm vi:** Vùng **Kanto** (bám sát nguyên tác *Pokémon FireRed / LeafGreen*, tích hợp chiều sâu cảm xúc từ *Pokémon Anime / Origins / Generations* và kiến trúc **MMO Online**) cùng đề cương mở rộng **Season 2 (Johto)** và **Season 3 (Hoenn)**.
> - **Nguồn dữ liệu chuẩn xác 100% (Single Source of Truth):** Toàn bộ chỉ số gốc (`HP / ATK / DEF / SpA / SpD / SPD / BST`), Hệ (18 hệ hiện đại), Nội tại (Abilities), Chiêu thức (`Power / Accuracy / PP / Category`) và Ma trận Khắc hệ `18×18` đều được đồng bộ tuyệt đối từ bộ dữ liệu chuẩn trong `docs/plan/data/` (`pokemon_roster.json` — 181 Pokémon, `moves_database.json` — 551 Chiêu thức, `abilities_database.json` — 127 Nội tại, `types_18.json` — 18 Hệ).
> - **Quy ước ngôn ngữ:** Trình bày bằng tiếng Việt giàu chi tiết thiết kế game; giữ nguyên tên chuẩn tiếng Anh cho Pokémon, Hệ, Chiêu thức, Nội tại kèm Việt hóa trực quan để cả đội ngũ lập trình lẫn người chơi đều dễ dàng tra cứu.

---

## MỤC LỤC TỔNG THỂ

1. **Phần 1: Tổng quan Thế giới & Bối cảnh MMO Online** (Bản đồ Kanto, Phân cấp Level, Chia Kênh & Phasing, Thời tiết Động, Chu kỳ Ngày/Đêm, 18 Bộ Trang phục Hệ + 6 Bộ Đặc biệt & Tường lửa Zero Pay-to-Win, Hệ thống 60 TM Chuẩn `TM01`→`TM60` Tái sử dụng Vô hạn + 35 Sách Truyền Chiêu & 8 Kỹ năng Địa hình Đồng hành `BFS-01`→`BFS-08`, Ma trận 18 Hệ chuẩn)
2. **Phần 2: Hồ sơ Nhân vật Cốt lõi** (Prof. Oak, Player, Blue, Giovanni, Tứ Trụ Team Rocket Archer/Ariana/Proton/Petrel, Bill, Mr. Fuji, Chủ tịch Silph Co.)
3. **Phần 3: Chi tiết Cốt truyện từng Chương (Chương 0 → Chương 10)**
   - Chương 0: Mở màn — Thị trấn Pallet & Bưu kiện của Giáo sư Oak
   - Chương 1: Huy hiệu Đá (Boulder Badge) — Viridian Forest & Pewter City (Gym 1: Brock)
   - Chương 2: Huy hiệu Thác Nước (Cascade Badge) — Mt. Moon, Hóa thạch, Bill & Cerulean City (Gym 2: Misty)
   - Chương 3: Huy hiệu Sấm Sét (Thunder Badge) — Tàu S.S. Anne & Vermilion City (Gym 3: Lt. Surge)
   - Chương 4: Huy hiệu Cầu Vồng (Rainbow Badge) — Rock Tunnel, Sào huyệt Game Corner & Celadon City (Gym 4: Erika)
   - Chương 5: Bí ẩn Tháp Ma & Huy hiệu Linh Hồn (Soul Badge) — Pokémon Tower, Snorlax, Safari Zone & Fuchsia City (Gym 5: Koga)
   - Chương 6: Cuộc giải cứu Silph Co. & Huy hiệu Đầm Lầy (Marsh Badge) — Fighting Dojo, Silph Co. 11 Tầng & Saffron City (Gym 6: Sabrina)
   - Chương 7: Bí mật Mewtwo & Huy hiệu Núi Lửa (Volcano Badge) — Seafoam Islands, Pokémon Mansion & Cinnabar Island (Gym 7: Blaine)
   - Chương 8: Trận chiến cuối với Team Rocket — Huy hiệu Đất (Earth Badge) & Viridian Gym (Gym 8: Giovanni)
   - Chương 9: Con đường Chiến thắng & Liên minh Indigo Plateau (Victory Road, Tứ Đại Thiên Vương & Nhà Vô Địch Blue — đủ 3 biến thể Starter)
   - Chương 10: Hậu truyện — Quần đảo Sevii (7 Đảo, 21 Tiến hóa Liên thế hệ & 9 Siêu sao Mở rộng Roster 181), Nghi lễ `Mega Ring` (15 Tiến hóa Mega) & 17 Biến thể Vùng miền Sevii, 3 Chim Huyền Thoại, Hang Cerulean Mewtwo, World Co-op Raid (`WE-01`–`WE-04`) và Bí ẩn Mew
4. **Phần 4: Lộ trình Mở rộng Đa vùng (Season 2: Johto & Season 3: Hoenn)**

---

## PHẦN 1: TỔNG QUAN THẾ GIỚI & BỐI CẢNH MMO ONLINE

### 1.1. Bản đồ Địa lý & Mạng lưới Kết nối Vùng Kanto (Kanto Overworld Topology)

Vùng **Kanto** là một đại lục trù phú nằm ở phía Đông đại lục Johto, kết hợp hài hòa giữa thiên nhiên hoang dã (rừng rậm Viridian, dãy núi Mt. Moon, vịnh biển Seafoam, hòn đảo núi lửa Cinnabar) với các đô thị công nghệ hiện đại bậc nhất thế giới Pokémon (trung tâm tài chính Saffron City, đại siêu thị Celadon City, cảng quốc tế Vermilion City). Ở phía Nam đại lục là **Quần đảo Sevii (Sevii Islands)** gồm 7 hòn đảo lớn mang hệ sinh thái giao thoa liên thế hệ.

```mermaid
flowchart TD
    Pallet["Pallet Town (Lv.2-5)"] -->|Route 1| Viridian["Viridian City (Gym 8: Giovanni)"]
    Viridian -->|Route 22| IndigoGate["Route 22-23 -> Victory Road -> Indigo Plateau (E4 & Champion)"]
    Viridian -->|Route 2 & Viridian Forest| Pewter["Pewter City (Gym 1: Brock)"]
    Pewter -->|Route 3 & Mt. Moon & Route 4| Cerulean["Cerulean City (Gym 2: Misty)"]
    Cerulean -->|Bắc: Route 24-25| Bill["Nugget Bridge & Bill's Cottage"]
    Cerulean -->|Tây Bắc: BFS-05 Surf + Permit| CeruleanCave["Cerulean Cave (Solo Mewtwo Lv.70 / Raid WE-01 Lv.80)"]
    Cerulean -->|Route 5 & Underground Path & Route 6| Vermilion["Vermilion City (Gym 3: Lt. Surge & S.S. Anne)"]
    Vermilion -->|Diglett's Cave| Pewter
    Cerulean -->|Route 9-10 & Rock Tunnel| Lavender["Lavender Town (Pokémon Tower)"]
    Cerulean -->|Route 10 Surf| PowerPlant["Power Plant (Boss Zapdos Lv.50)"]
    Lavender -->|Route 8 & Underground| Saffron["Saffron City (Silph Co. & Gym 6: Sabrina)"]
    Saffron -->|Route 7| Celadon["Celadon City (Game Corner Hideout & Gym 4: Erika)"]
    Celadon -->|Route 16-17-18 Cycling Road| Fuchsia["Fuchsia City (Safari Zone & Gym 5: Koga)"]
    Lavender -->|Route 12-13-14-15| Fuchsia
    Fuchsia -->|Route 19-20 Surf| Seafoam["Seafoam Islands (Boss Articuno Lv.50)"]
    Seafoam -->|Route 20 Surf| Cinnabar["Cinnabar Island (Pokémon Mansion & Gym 7: Blaine)"]
    Pallet -->|Route 21 Surf| Cinnabar
    Vermilion -->|Phà Seagallop| Sevii["Quần Đảo Sevii: One -> Seven Island (Mt. Ember Moltres & Rocket Warehouse)"]
```

#### Bảng Phân Cấp Level & Tiến Trình Toàn Bản Đồ Kanto (Zone Level Tiers)

| Tier | Chương | Khu vực & Tuyến đường | Khoảng Level Hoang dã | Yêu cầu Mở khóa | Phân loại Vùng MMO | Pokémon Hoang dã & Điểm nhấn Tiêu biểu |
| :---: | :---: | :--- | :---: | :--- | :--- | :--- |
| **Tier 0** | Chương 0 | Pallet Town, Route 1, Viridian City | Lv. 2–5 | Mặc định | Safe Hub / PvE Khởi đầu | Pidgey, Rattata |
| **Tier 1** | Chương 1 | Route 22 (Tây), Route 2, Viridian Forest, Pewter City | Lv. 3–9 | Hoàn tất giao Oak's Parcel | PvE Open World | Caterpie, Metapod, Weedle, Kakuna, Pikachu (hiếm), Mankey, Spearow, Nidoran♂, Nidoran♀ |
| **Tier 2** | Chương 2 | Route 3, Mt. Moon (1F–B2F), Route 4, Cerulean City, Route 24–25 | Lv. 6–14 | Boulder Badge (Gym 1) | PvE Open + Mini-Dungeon | Zubat, Geodude, Paras, Clefairy (hiếm), Jigglypuff, Abra, Oddish, Bellsprout, Magikarp |
| **Tier 3** | Chương 3 | Route 5, Underground Path (Bắc–Nam), Route 6, Vermilion City, Route 11, S.S. Anne | Lv. 10–18 | Cascade Badge (Gym 2) & S.S. Ticket | PvE Open + Cruise Instance | Meowth, Psyduck, Mankey, Drowzee, Ekans, Sandshrew, Voltorb (bãi cỏ phụ) |
| **Tier 4** | Chương 4 | Diglett's Cave, Route 9, Route 10, Rock Tunnel, Lavender Town, Route 8, Route 7, Celadon City, Rocket Hideout | Lv. 15–26 | `BFS-01 Cut` & `BFS-02 Flash` (khuyến nghị) | PvE Open + Hideout Instance | Diglett, Dugtrio (Lv.29 hiếm), Voltorb, Machop, Onix, Geodude, Growlithe, Vulpix, Eevee (quà tặng) |
| **Tier 5** | Chương 5 | Pokémon Tower (1F–7F), Route 12–15, Route 16–18 (Cycling Road), Fuchsia City, Safari Zone | Lv. 20–33 | Silph Scope & Poké Flute | Story Dungeon + Safari Instance | Gastly, Haunter, Cubone, Snorlax (Lv.30 Boss tĩnh), Doduo, Venonat, Chansey, Tauros, Kangaskhan, Scyther, Pinsir, Dratini |
| **Tier 6** | Chương 6 | Saffron City, Fighting Dojo, Silph Co. (11 Tầng) | Lv. 25–41 | Tea / Đồ uống mở cổng Saffron | World Event Hub + 11F Raid/Solo Instance | Hitmonlee / Hitmonchan (chọn 1), Lapras (Lv.25 quà tặng), Porygon (đổi xu Celadon) |
| **Tier 7** | Chương 7 | Route 19–21, Seafoam Islands (B1F–B4F), Cinnabar Island, Pokémon Mansion (1F–B1F) | Lv. 28–45 | Soul Badge + `BFS-05 Surf` + `BFS-06 Strength` | Open Sea PvE + Mansion Puzzle | Tentacool, Tentacruel, Seel, Dewgong, Shellder, Slowpoke, Ponyta, Growlithe, Vulpix, Koffing, Grimer, Magmar, Tangela, Articuno (Lv.50) |
| **Tier 8** | Chương 8 | Viridian Gym, Power Plant (Route 10 Surf) | Lv. 30–50 | 7 Huy hiệu Kanto + `BFS-05 Surf` | Boss Instance + Optional Legendary Dungeon | Pikachu, Magnemite, Magneton, Voltorb, Electrode, Electabuzz, Zapdos (Lv.50) |
| **Tier 9** | Chương 9 | Route 22 (Cuối), Route 23, Victory Road (1F–3F), Indigo Plateau | Lv. 40–63 | 8 Huy hiệu Kanto + `BFS-06 Strength` | Gauntlet Instance (Liên minh) | Machoke, Graveler, Onix, Marowak, Primeape, Golbat, Arbok, Venomoth |
| **Tier 10** | Chương 10 | Quần đảo Sevii (One–Seven Island), Mt. Ember, Icefall Cave, Rocket Warehouse, Cerulean Cave, Faraway Island | Lv. 50–80 | Hall of Fame (`MQ-24`) + Expansion Pokédex (181 loài) + `Tri-Pass`→`Rainbow Pass` + `Cerulean Cave Permit` (`MQ-29`) | Endgame Open + Solo & Co-op Raids 4P (`HP ×12`) / 12P (`3×4P`, `HP ×36`) | Moltres (Lv.50), Ditto, Chansey, Alakazam, Rhydon, Gengar, 21 Tiến hóa Liên thế hệ, 9 Siêu sao Mở rộng Roster 181, `Mega Ring` & dấu tích 17 Biến thể Vùng miền, Mewtwo (Lv.70 Solo / Lv.80 Raid `WE-01`), Mew (Lv.30 Canon `RQ-08` / Lv.70 Tái đấu `RQ-10`) |

---

### 1.2. Cơ chế Chia Kênh (Channel Sharding) & Phân Tầng Không Gian (Phasing)

Để hàng nghìn Huấn luyện viên có thể phiêu lưu cùng lúc mà không làm tắc nghẽn bản đồ hẹp như Viridian Forest hay Pokémon Center, hệ thống MMO áp dụng kiến trúc **3 Lớp Không Gian (3-Layer Spatial Architecture)**:

1. **Hệ thống Chia Kênh Động (Dynamic Channel Sharding):**
   - Mỗi cụm máy chủ (Region Cluster) duy trì từ **Ch.1 đến Ch.20** (tự động mở thêm khi vượt 85% tải). Mỗi Kênh giới hạn **150–200 người chơi/khu vực** nhằm đảm bảo khung hình mượt mà và tỷ lệ spawn Pokémon hoang dã ổn định.
   - **Đổi Kênh (Channel Hopping):** Thực hiện tự do qua bảng HUD hoặc máy tính tại Pokémon Center (cooldown 60 giây ngoài giao tranh). Khi lập tổ đội (Party 2–4 người), toàn đội tự động đồng bộ sang Kênh của Đội trưởng.
   - **Phân bổ Kênh chuyên dụng:** `Ch.1` là Kênh Giao dịch & Cộng đồng trung tâm (Trade/Social Hub ưu tiên tại Celadon & Saffron); `Ch.2` là Kênh Thi đấu PvP giao hữu; `Ch.3–Ch.20` là Kênh Phiêu lưu & Săn Shiny tiêu chuẩn.
2. **Lớp Không Gian Mở (Shared Open World Layer):**
   - Áp dụng cho toàn bộ 11 đô thị, 25 tuyến đường (Routes) và bãi cỏ/mặt biển. Người chơi nhìn thấy nhau trực tiếp, dẫn tối đa 1 Pokémon đi theo (Partner Following), thách đấu PvP trực tiếp, trao đổi vật phẩm và tham gia sự kiện cộng đồng (Team Rocket Invasion, Swarm Outbreak).
3. **Lớp Phân Tầng Cốt Truyện Cá Nhân (Story Phased Layer):**
   - Các yếu tố thay đổi trạng thái thế giới được đồng bộ riêng theo tiến độ nhiệm vụ của từng tài khoản mà không tách người chơi khỏi cộng đồng:
     - **Snorlax ngủ chắn đường** tại Route 12 và Route 16 chỉ hiển thị với người chơi chưa hoàn tất sự kiện Poké Flute.
     - **Saffron City** hiển thị lính Team Rocket tuần tra và bị khóa cửa Gym/Silph Co. với người chơi đang ở trước Chương 6; ngay sau khi cứu Chủ tịch Silph Co., thành phố chuyển sang trạng thái hòa bình rực rỡ.
     - **Viridian Gym** khóa chặt cửa cho đến khi nhân vật sở hữu đủ 7 Huy hiệu Kanto đầu tiên.
     - **Người canh hang Cerulean Cave** chỉ rời đi khi người chơi hoàn tất Hall of Fame (`MQ-24`), khôi phục Cỗ máy Mạng lưới Ruby–Sapphire (`MQ-28`) và chinh phục **Trainer Tower Seven Island (`MQ-29`)** nhận **`Cerulean Cave Permit`**.
4. **Lớp Phụ Bản Riêng & Tổ Đội (Solo / Co-op Instance Layer):**
   - **Solo Canon Instance:** Toàn bộ 8 trận tranh Huy hiệu Gym, các trận đấu với Blue, 3 trận Boss Giovanni, Liên minh Indigo Plateau 5 trận liên tiếp, trận giải thoát Marowak và trận bắt Huyền thoại chuẩn nguyên tác (Articuno, Zapdos, Moltres, Mewtwo, Mew) chạy trong phụ bản cá nhân để bảo toàn 100% cảm xúc cốt truyện.
   - **Co-op Party & World Raid Instance (Chuẩn 4P `HP ×12` • Mở rộng Liên Minh 12P = `3×4P` `HP ×36`):** Tòa tháp Silph Co. (chế độ Giải cứu Đồng đội 4P), Rocket Warehouse Sevii (4P), Tháp Bí Cảnh Roguelike (`WE-12`, 1P–4P), và **4 Co-op Raid Boss Hàng tuần (Chuẩn 4P Raid `HP ×12` • Mở rộng Liên Minh 12P `3×4P` `HP ×36`, đồng bộ 100% `02_quests_and_events.md`)**: `WE-01` Mewtwo Giáp & Cuồng Nộ (Lv.80), `WE-02` Tam Đại Huyền Điểu Hợp Kích (Lv.70), `WE-03` Mega Gengar Tháp Ma (Lv.75), `WE-04` Dragonite Bão Tố (Lv.78) phối hợp theo lượt đồng bộ (Simultaneous Turn Raid).

---

### 1.3. Hệ thống Thời Tiết Động (Dynamic Weather) & Chu Kỳ Ngày/Đêm (Day/Night Cycle)

#### A. Chu kỳ Ngày/Đêm chuẩn MMO (1 Ngày Game = 2 Giờ Thực)

Để người chơi ở mọi khung giờ sinh hoạt đều có thể bắt Pokémon đặc thù ban đêm hoặc kích hoạt tiến hóa theo thời gian, đồng hồ thế giới Kanto chạy theo tỷ lệ **12× thời gian thực** (12 chu kỳ Ngày/Đêm hoàn chỉnh trong 24 giờ thực):

| Khung giờ trong Game | Thời lượng thực | Tác động Thị giác & Âm thanh | Tác động Gameplay & Sinh thái Kanto |
| :--- | :---: | :--- | :--- |
| **Bình minh (`MORNING_06_10`: 06:00–09:59)** | 20 phút | Ánh nắng vàng nhạt, sương mai nhẹ, nhạc nền trong trẻo | Đồng bộ 100% khung giờ Bình minh chuẩn toàn dự án (`MORNING_06_10`: `06:00–09:59`): tăng tỷ lệ xuất hiện Pokémon hệ Bug, Flying, Grass (Caterpie, Pidgey, Oddish, Bellsprout); kích hoạt NPC tập thể dục, thương nhân sớm và mở cửa sổ tiến hóa **Sáng + Ngày (`06:00–17:59`)** cho **Espeon** (`Eevee`, `Friendship ≥ 160` — mở từ Chương 10) *(ghi chú Roster 181: `Riolu` không thuộc Roster 181 Season 1, dự kiến lộ trình tiến hóa ở Season 2–3; tại Season 1 săn trực tiếp `#448 Lucario` ở dạng trưởng thành)* |
| **Ban ngày (`DAY_10_18`: 10:00–17:59)** | 40 phút | Ánh sáng rõ nét, bóng đổ chuẩn, tầm nhìn tối đa | Xuất hiện nhóm ưa nắng (Growlithe, Ponyta, Doduo, Mankey, Abra); tiếp tục duy trì cửa sổ tiến hóa **Sáng + Ngày (`06:00–17:59`)** cho **Espeon** (`Friendship ≥ 160` — mở từ Chương 10) và Chansey |
| **Hoàng hôn (`DUSK_18_20`: 18:00–19:59)** | 10 phút | Bầu trời cam tím đặc trưng, đèn đường bắt đầu sáng | Cửa sổ vàng săn Pokémon hiếm chuyển giao (Vulpix, Eevee hoang dã sự kiện, Scyther/Pinsir trong Safari Zone) |
| **Ban đêm (`NIGHT_20_06`: 20:00–05:59)** | 50 phút | Đèn đô thị, đèn Pokémon Center và ánh trăng chiếu sáng bản đồ | Đồng bộ 100% khung giờ Ban đêm chuẩn toàn dự án (`NIGHT_20_06`: `20:00–05:59` khớp `02` & `03`): tăng mạnh tỷ lệ xuất hiện hệ Ghost, Poison, Dark, Fairy (Gastly, Haunter, Zubat, Meowth, Poliwag, Clefairy, Mimikyu, Absol); mở sự kiện **Vũ điệu Clefairy dưới trăng tại Mt. Moon Square**; mở cửa sổ tiến hóa **Umbreon** (`Friendship ≥ 160`, Ban đêm `20:00–05:59` — mở từ Chương 10); kích hoạt hệ số bắt **×3.0 của Dusk Ball** và tốc độ chạy **+20% của Bộ Dạ Hành Ám Ảnh (Dark)** |

#### B. Hệ thống Trạng Thái Nền & 6 Thời Tiết Động trên Toàn Kanto (Tổng 7 Trạng Thái)

Thời tiết thay đổi theo từng vùng khí hậu mỗi **30 phút thực** (có bản tin dự báo thời tiết tại TV trong Pokémon Center và bảng HUD), đồng thời kế thừa trực tiếp vào trận chiến PvE ngoài trời:

| Trạng thái Thời tiết | Vùng Kanto thường gặp | Tác động Chiến đấu Trực tiếp | Nội tại Tương tác (Chuẩn `abilities_database.json`) | Biến động Sinh thái |
| :--- | :--- | :--- | :--- | :--- |
| **Quang đãng (Clear)** | Toàn Kanto (trạng thái nền) | Không biến đổi sát thương hệ | Hoạt động bình thường | Tỷ lệ xuất hiện chuẩn theo bảng khu vực |
| **Nắng gắt (Harsh Sunlight)** | Cinnabar Island, Mt. Ember, Route 7–8, Celadon | Chiêu **Fire** ×1.5 sát thương; chiêu **Water** ×0.5 sát thương; `Solar Beam` không cần nạp lượt; `Synthesis` và `Moonlight` hồi 2/3 HP | **Chlorophyll** (×2 SPD), **Solar Power** (×1.5 SpA, mất 1/8 HP/lượt), **Leaf Guard** (miễn trạng thái), **Dry Skin** (mất 1/8 HP/lượt), **Drought** (triệu hồi), **Cloud Nine** (vô hiệu hóa) | Tăng mạnh Pokémon hệ Fire và Grass (Growlithe, Vulpix, Ponyta, Tangela, Bulbasaur-Swarm) |
| **Mưa rào (Rain)** | Cerulean City, Route 12–15, Route 19–21, Four Island | Chiêu **Water** ×1.5 sát thương; chiêu **Fire** ×0.5 sát thương; `Thunder` và `Hurricane` đạt độ chính xác 100%; `Solar Beam` giảm còn 50% sức mạnh | **Swift Swim** (×2 SPD), **Rain Dish** (hồi 1/16 HP/lượt), **Dry Skin** (hồi 1/8 HP/lượt), **Hydration** (tự giải trạng thái), **Drizzle** (triệu hồi) | Tăng tỷ lệ hệ Water và Electric (Poliwag, Psyduck, Staryu, Lapras hiếm, Dratini) |
| **Giông sét (Thunderstorm)** | Power Plant, Route 10, Vermilion Harbor | Trạng thái Overworld áp dụng đầy đủ quy tắc chiến đấu chuẩn của **Rain** trong `03_types_and_elemental_gear.md` (Water ×1.5, Fire ×0.5, `Thunder`/`Hurricane` tất trúng), đồng thời tăng 20% tỷ lệ rơi mảnh **Thunder Stone** khi đánh bại Pokémon hoang dã hệ Electric | **Swift Swim**, **Rain Dish**, **Dry Skin**, **Hydration**, **Drizzle**, **Static**, **Lightning Rod** *(chuẩn `abilities_database.json`; tăng tỷ lệ spawn Electric hiếm)* | Tăng mạnh Pikachu, Magnemite, Magneton, Voltorb, Electabuzz |
| **Bão cát (Sandstorm)** | Rock Tunnel ngoại vi, Victory Road, Mt. Ember chân núi, Sevault Canyon | Tăng 1.5× SpD cho Pokémon hệ **Rock**; gây sát thương 1/16 HP tối đa mỗi lượt cho mọi hệ trừ **Rock, Ground, Steel** | **Sand Veil** (×1.25 Né tránh), **Sand Rush** (×2 SPD), **Sand Force** (×1.3 Rock/Ground/Steel), **Overcoat** (miễn sát thương), **Sand Stream** (triệu hồi) | Tăng tỷ lệ Sandshrew, Diglett, Geodude, Onix, Rhyhorn, Cubone |
| **Tuyết rơi / Mưa đá (`Snowscape` / `Hail`)** | Seafoam Islands, Icefall Cave (Four Island), Đỉnh Mt. Silver (Season 2) | **Chuẩn `Snowscape` (mặc định Battle Engine Gen IX khớp `03` & `07`):** Tăng **`1.5×` (+50%) DEF** cho mọi Pokémon hệ **Ice** và **không gây sát thương mỗi lượt**; `Blizzard` đạt độ chính xác 100%; mở điều kiện `Aurora Veil`; `Solar Beam` ×0.5 & `Synthesis`/`Moonlight` hồi 1/4 HP. **Biến thể `Hail` Classic (Dungeon/Raid khắc nghiệt PvE):** Gây `1/16` Max HP cuối mỗi lượt lên mọi hệ trừ **Ice** / **Overcoat** / **Magic Guard** | **Snow Cloak** (×1.25 né tránh — giảm 20% chính xác đối thủ trong Tuyết), **Ice Body** (hồi 1/16 HP/lượt), **Overcoat** (miễn sát thương Hail), **Magic Guard** (miễn sát thương gián tiếp) | Tăng tỷ lệ Seel, Dewgong, Shellder, Jynx, Glaceon, Sneasel *(dự kiến Season 2)* |
| **Sương mù dày (Heavy Fog)** | Lavender Town, Route 12 đêm, Berry Forest, Ruin Valley (Six Island) | **Hiệu ứng chuẩn `03_types_and_elemental_gear.md` Mục 3.4:** **KHÔNG áp phạt `0.6×` Độ chính xác** (tránh RNG ức chế trong chiến đấu) và **KHÔNG tăng sát thương `Ghost`/`Fairy`**; chỉ giảm nhẹ tầm nhìn bản đồ (xua tan tức thì bằng **`Defog`**), tăng **`+15%` tỷ lệ gặp Hidden Ability** hoang dã PvE, khiến `Synthesis`/`Moonlight` hồi **`1/4` Max HP** và **tắt 100% trong PvP Rank (`WE-09`) & GvG (`WE-10`)**. *(Lưu ý phân biệt: hiệu ứng `+15%` sát thương `Ghost` & `Dark` PvE chỉ áp dụng riêng cho sự kiện **`WE-06` Nhật Thực Ma Quái**.)* | **Keen Eye** (chống giảm độ chính xác), **No Guard** (trúng 100%), **Compound Eyes** (tăng 1.3× độ chính xác) | Tăng tỷ lệ Gastly, Haunter, Drowzee, Hypno, Venonat, Abra, Gardevoir, Dragapult *(săn trực tiếp dạng trưởng thành trong Roster 181 Season 1)* |

---

### 1.4. Tích hợp Người Chơi Online vào Cốt Truyện Nguyên Tác (MMO Canon Integration)

Thách thức lớn nhất khi chuyển thể cốt truyện kinh điển của *FireRed / LeafGreen* thành MMO Online là cân bằng giữa **Trải nghiệm Anh hùng Độc tôn** (chính bạn là người hạ Giovanni và trở thành Nhà Vô Địch) với **Cộng đồng Hàng nghìn Người chơi**. Trò chơi giải quyết triệt để qua 5 trụ cột thiết kế:

1. **Khung Bối cảnh "Khóa Nghiên Cứu Pokédex Kanto" (Oak's Kanto Fellowship):**
   - Trong thế giới MMO, Giáo sư Oak không chỉ gửi gắm kỳ vọng vào một người mà mở chương trình tuyển chọn các Huấn luyện viên trẻ xuất sắc nhất vùng Kanto. Trong **Solo Story Phasing**, *chính nhân vật của bạn* là người hàng xóm khởi hành cùng Blue tại Pallet Town, trực tiếp phá án Team Rocket, giải thoát linh hồn Marowak và chạm tay vào cúp Indigo Plateau.
   - Ở **Open World**, các người chơi khác được định danh là những **Huấn luyện viên Đồng khóa (Fellow Trainers)** cùng tham gia hành trình thu thập 8 Huy hiệu và nghiên cứu Pokédex, giúp thế giới Kanto sống động như trong Anime mà không phá vỡ tính chân thực của mạch truyện cá nhân.
2. **Chiều sâu Cảm xúc Anime / Origins kết hợp Chuẩn mực FRLG:**
   - Giữ 100% khung sự kiện, bản đồ, giải đố, đội hình và thứ tự 8 Gym của *FireRed / LeafGreen*.
   - Bổ sung các đoạn cắt cảnh giàu chiều sâu tâm lý: sự ăn năn thầm lặng của **Mr. Fuji** khi nhìn thấy hậu quả từ dự án nhân bản Mewtwo; nỗi cô đơn của **Cubone** mất mẹ tại Lavender Town; lòng tự tôn và sự trưởng thành dần của **Blue** từ kẻ kiêu ngạo thành đối thủ biết tôn trọng Pokémon; và màn thức tỉnh danh dự hiếm hoi của **Giovanni** khi thua tâm phục khẩu phục tại Viridian Gym.
3. **Sự kiện Thế giới Cộng đồng (Dynamic World Events gắn liền Cốt truyện):**
   - **Team Rocket Raid Invasions (`WE-11`):** Kích hoạt định kỳ (2 lần/ngày lúc `12:30` & `20:00` UTC+7) tại Cerulean, Celadon hoặc Saffron, các đội quân Rocket Grunt do Tứ Trụ (Proton, Petrel, Ariana, Archer) dẫn đầu đổ bộ; người chơi toàn Server hợp lực đánh đuổi để nhận Xu Rocket, nguyên liệu Trang phục Hệ `Dark`/`Poison` và vật phẩm tiến hóa.
   - **Silph Co. Defense Co-op & Tháp Bí Cảnh (`WE-12`):** Sau khi hoàn thành Chương 6, người chơi lập tổ đội 4 người tham gia chế độ mô phỏng bảo vệ Tòa tháp Silph Co.; sau Hall of Fame mở khóa Tháp Bí Cảnh Roguelike Co-op Indigo (`WE-12`, 1P–4P).
   - **Endgame Co-op Raids (`WE-01`–`WE-04`, Chương 10 — Chuẩn 4P `HP ×12` • Mở rộng Liên Minh 12P `3×4P` `HP ×36`):** 3 Chim Huyền Thoại và Mewtwo đều có 2 phiên bản tách biệt: **Solo Canon Capture** (1 lần duy nhất mỗi tài khoản để bắt sở hữu theo cốt truyện) và **Co-op Raid Hàng tuần (Chuẩn 4P Raid `HP ×12` • Mở rộng Liên Minh Cuối tuần 12P `3×4P` `HP ×36`, đồng bộ 100% `02_quests_and_events.md`)** gồm `WE-01` **Mewtwo Giáp & Cuồng Nộ (Lv.80, 4P HP ×12 / 12P HP ×36)**, `WE-02` **Tam Đại Huyền Điểu Hợp Kích (Lv.70, 4P HP ×12 / 12P HP ×36)**, `WE-03` **Mega Gengar Tháp Ma (Lv.75, 4P HP ×12 / 12P HP ×36)** và `WE-04` **Dragonite Bão Tố (Lv.78, 4P HP ×12 / 12P HP ×36)** để săn nguyên liệu IV/EV, `Ability Patch` và Bản vẽ 18 Bộ Trang phục Hệ.
4. **Hệ Thống 18 Bộ Trang Phục Huấn Luyện Viên Theo 18 Hệ & 6 Bộ Đặc Biệt (Trainer Elemental Outfits — Đồng Bộ 100% `03` Phần 4 & `02` Mục 0.3):**
   - Toàn bộ hành trình 8 Gym, Chuỗi Nhiệm vụ (`MQ`/`SQ`/`RQ`) và Co-op Raid (`WE-01`–`WE-04`) đều gắn chặt với hệ thống **18 Bộ Trang phục Hệ chính thức** tương ứng 1–1 với 18 Hệ (`Normal` → `Fairy`) cùng **6 Bộ Đặc biệt** (Transmog + Đặc quyền PvE) đồng bộ tuyệt đối giữa `01`, `02` Mục 0.3 và `03` Phần 4.
   - **4 Vị Trí Trang Bị Thống Nhất (`03` Mục 4.1 & `02` Mục 0.3):** (1) **Mũ / Đầu (`HEAD`)**, (2) **Áo / Giáp (`BODY`)**, (3) **Quần / Giày (`LEGS_BOOTS`)**, và (4) **Phụ kiện / Áo choàng (`ACCESSORY_CLOAK`)** với 4 bậc nâng cấp (**Tier I Khởi Nguyên → Tier IV Tuyệt Tác**).
   - **Hệ số `Bonus_gear` & Set Bonus thuần PvE (`03` Mục 3.5A & Phần 4; `02` Mục 0.3):**
     - **Set Bonus 2 Món (Tier I):** Kích hoạt **`Bonus_gear = 1.15x`** (`+15%` tỷ lệ bắt — Hệ `Normal`), **`Bonus_gear = 1.18x`** (`+18%` — 16 Hệ nguyên tố còn lại), và **`Bonus_gear = 1.20x`** (`+20%` — Hệ `Bug`) kèm tiện ích khám phá đặc thù (EXP PvE, hái Berry, khai khoáng, câu cá, ấp trứng, tốc độ di chuyển).
     - **Set Bonus 4 Món (Tier II–IV):** Mở khóa **miễn nhiễm môi trường đặc thù**, mở cửa **Bí cảnh Nguyên tố**, tăng **`+25%` xác suất gặp Hidden Ability** và cộng **`+1` lượt roll Biến thể Hiếm (Alpha/Shiny)** (giữ nguyên trần `Bonus_gear = 1.15x–1.20x`).
     - **6 Bộ Đặc Biệt (Transmog + Đặc quyền Tài khoản PvE — `03` Mục 4.1B & `02` Mục 0.3B):** Gồm **(1) Trang Phục Huyền Thoại Red/Leaf** (`MQ-24`), **(2) Bộ Lễ Phục Đại Sư 18 Hệ** (`SQ-28`), **(3) Bộ Áo Blouse Giáo Sư Kanto** (`RQ-08`), **(4) Lễ Phục Giáo Sư Huyền Thoại** (`RQ-10`), **(5) Bộ Lễ Phục Khởi Nguyên Mew** (`MQ-32`), và **(6) Bộ Trang Phục Quán Quân Tháp Bí Cảnh** (`WE-12`). Cả 6 bộ hoạt động ở **Tầng Ngoại Hình Ảo Hóa (`Transmog`)** & **Đặc quyền Tài khoản PvE** (`+15%`/`+20%` Điểm Nghiên cứu, `-30%` phí Lab VIP, `+15%` BP), không cộng đè lên `Bonus_gear` của 18 bộ đơn hệ.
   - **Nguyên tắc Cân bằng Tuyệt đối (Zero Pay-to-Win Firewall):** Toàn bộ chỉ số và Set Bonus của 18 Bộ Trang phục Hệ lẫn 6 Bộ Đặc biệt **CHỈ HOẠT ĐỘNG trong PvE / Thế giới mở / Hang động / Co-op Raid** và **TỰ ĐỘNG TẮT 100% CHỈ SỐ trong Đấu Trường PvP Xếp Hạng (`WE-09`) & Chiến Tranh Bang Hội (`WE-10` — GvG)** (chỉ giữ nguyên ngoại hình thẩm mỹ).
   - **Ảo hóa Ngoại hình Miễn phí (Transmog) & Tường lửa Vật phẩm Cầm tay PvP/GvG Season 1 (`03` Phần 5):** Tách biệt hoàn toàn **Tầng Chức Năng** (phối `2+2` hoặc `4/4`) và **Tầng Ngoại Hình** (tự do mặc 6 Bộ Đặc biệt hoặc bất kỳ bộ hệ nào đã mở khóa, nhuộm 3 kênh màu miễn phí tại Pokémon Center). Đối với Pokémon: trong **PvP Xếp Hạng (`WE-09`) & GvG (`WE-10`) Season 1** CHỈ bật **Nhóm A — 36 Bảo vật Hệ (`RLC-*`)** (giá chuẩn **`40 BP/món`** hoặc vật phẩm nguyên tác + `15 BP`, thuê miễn phí 100% trong *Competitive Rental Box*, áp dụng `Relic Clause` ở VGC Doubles 4v4 & Ranked Singles 3v3; trần Công `≤+20%`, Thủ `≤-35%` 1 lần/trận, ví dụ `RLC-NOR-02` = *Chople Barrier Talisman* kháng Fighting); còn **Nhóm B — 19 Nhóm Competitive Held Items truyền thống** (`Choice`, `Life Orb`, `Leftovers`, `Focus Sash`...) bật `100%` trong **PvE, Co-op Raid (`WE-01`–`WE-04`), Battle Tower (`WE-12`) và Custom Sandbox OU 6v6**. Ngoài ra Pokémon mang tối đa 1 trong **18 Trang sức Ngoại hình (`COS-*-01`)** thuần `0%` chỉ số.

| # | Hệ | Tên Bộ Trang Phục Chính Thức (`02` Mục 0.3 & `03` Mục 4.1) | Hệ Số `Bonus_gear` (Set 2 Món PvE) | Mốc Cốt Truyện & Nhiệm Vụ Mở Khóa Chính (`01` ↔ `02`) |
| :---: | :--- | :--- | :---: | :--- |
| 1 | **Normal** | **Bộ Lữ Khách Nguyên Bản** (*Wanderer's Classic Attire*) | `1.15x` (`+15%`) | Chương 0 Pallet Town (`MQ-01`, `SQ-01`), Snorlax (`SQ-08`), Eevee (`SQ-09`), Hall of Fame (`MQ-24`) |
| 2 | **Fire** | **Bộ Tiên Phong Dung Nham** (*Pyroclast Vanguard Suit*) | `1.18x` (`+18%`) | Gym 7 Blaine Cinnabar (`MQ-18`, `MQ-19`), Mt. Ember & Moltres (`MQ-25`, `SQ-22`, `WE-02`) |
| 3 | **Water** | **Bộ Kình Ngư Triều Dâng** (*Tidecaller Diver Regalia*) | `1.18x` (`+18%`) | Gym 2 Misty Cerulean (`MQ-07`), Câu cá (`SQ-03`, `SQ-06`), Đáy biển Kingdra (`SQ-24`, `WE-05`) |
| 4 | **Grass** | **Bộ Hiền Giả Rừng Xanh** (*Verdant Botanist Vestments*) | `1.18x` (`+18%`) | Gym 4 Erika Celadon (`MQ-12`), S.S. Anne (`MQ-08`), Berry Forest (`MQ-26`), Rừng sâu Viridian (`SQ-19`, `RQ-03`) |
| 5 | **Electric** | **Bộ Kỹ Sư Xung Điện** (*Voltstrike Engineer Rig*) | `1.18x` (`+18%`) | Gym 3 Lt. Surge Vermilion (`MQ-09`), Viridian (`MQ-03`), Power Plant (`SQ-14`, `SQ-23`, `WE-02`) |
| 6 | **Ice** | **Bộ Hộ Vệ Băng Hà** (*Glacier Warden Parka*) | `1.18x` (`+18%`) | Lapras Silph Co. (`SQ-11`), Seafoam & Articuno (`SQ-21`), Lorelei Indigo/Icefall (`MQ-22`, `MQ-27`, `WE-02`/`WE-08`) |
| 7 | **Fighting** | **Bộ Võ Sư Cực Đạo** (*Grandmaster Dojo Gi*) | `1.18x` (`+18%`) | Fighting Dojo Saffron (`SQ-10`), Victory Road & Bruno (`MQ-21`, `MQ-22`), Annihilape (`SQ-20`) |
| 8 | **Poison** | **Bộ Giả Kim Độc Vụ** (*Venom Alchemist Shroud*) | `1.18x` (`+18%`) | Gym 5 Koga Fuchsia (`MQ-14`), Raid Mega Gengar (`WE-03`), Rocket Siege (`WE-11`) |
| 9 | **Ground** | **Bộ Du Mục Sa Mạc** (*Duneshatter Nomad Armor*) | `1.18x` (`+18%`) | Gym 8 Giovanni Viridian (`MQ-20`), Cerulean/Safari (`MQ-06`, `SQ-12`, `SQ-15`), Hang Rồng Cát (`SQ-27`, `WE-07`) |
| 10 | **Flying** | **Bộ Không Kỵ Trường Phong** (*Skyward Aviator Harness*) | `1.18x` (`+18%`) | Oak's Parcel (`MQ-02`), Xe đạp/Cổng Saffron (`SQ-05`, `MQ-15`), Raid Dragonite (`WE-04`) |
| 11 | **Psychic** | **Bộ Tiên Tri Tinh Tú** (*Astral Seer Robes*) | `1.18x` (`+18%`) | Gym 6 Sabrina Saffron (`MQ-17`), Giải cứu Bill (`SQ-04`), Cerulean Cave & Raid Mewtwo (`MQ-30`, `MQ-31`, `WE-01`) |
| 12 | **Bug** | **Bộ Thợ Săn Giáp Trùng** (*Chitin Tracker Carapace*) | `1.20x` (`+20%`) | Viridian Forest (`MQ-03`), Giải Săn Côn Trùng & Rừng Nguyên Sinh Kleavor (`RQ-03`, `SQ-19`) |
| 13 | **Rock** | **Bộ Thợ Mỏ Cự Thạch** (*Monolith Excavator Suit*) | `1.18x` (`+18%`) | Gym 1 Brock Pewter (`MQ-04`), Mt. Moon & Hóa thạch (`MQ-05`, `SQ-02`, `SQ-13`), Tanoby (`MQ-29`) |
| 14 | **Ghost** | **Bộ Linh Mục U Ảnh** (*Phantom Medium Haori*) | `1.18x` (`+18%`) | Pokémon Tower Lavender (`MQ-10`, `MQ-13`, `SQ-07`), Agatha & Raid Mega Gengar (`WE-03`, `WE-06`) |
| 15 | **Dragon** | **Bộ Long Kỵ Hoàng Gia** (*Draconic Sovereign Mantle*) | `1.18x` (`+18%`) | Thiên Vương 4 Lance (`MQ-23`), Đáy biển Kingdra (`SQ-24`), Hang Rồng Garchomp (`SQ-27`), Raid Dragonite (`WE-04`) |
| 16 | **Dark** | **Bộ Dạ Hành Ám Ảnh** (*Nightstalker Umbra Gear*) | `1.18x` (`+18%`) | Sào huyệt Game Corner (`MQ-11`), Lost Cave Absol/Mimikyu (`SQ-25`), Nhật Thực (`WE-06`), Rocket Siege (`WE-11`) |
| 17 | **Steel** | **Bộ Thiết Giáp Đúc Lò** (*Aegis Forgemaster Plate*) | `1.18x` (`+18%`) | Giải cứu Silph Co. (`MQ-16`), Rocket Warehouse (`MQ-28`), Power Plant (`SQ-23`), Hố Thiên Thạch Metagross (`SQ-26`) |
| 18 | **Fairy** | **Bộ Nguyệt Hoa Yêu Tinh** (*Moonblossom Enchanter Attire*) | `1.18x` (`+18%`) | Đá Mặt Trăng Mt. Moon (`MQ-05`), Berry Forest (`MQ-26`), Daycare Đảo 4 (`SQ-16`, `SQ-17`), Lost Cave (`SQ-25`) |

5. **Bảng Tra Cứu Ma Trận 18 Hệ Chuẩn (`types_18.json` — Hệ Thống Chiến Đấu Cốt Lõi):**

Toàn bộ các phân tích khắc hệ trong Chương 0 đến Chương 10 tuân thủ nghiêm ngặt ma trận 18 hệ dưới đây (trích xuất trực tiếp 100% từ `docs/plan/data/types_18.json`):

| STT | Hệ (EN / VI) | Gây ×2 lên (Super Effective) | Gây ×0.5 lên (Not Very Effective) | Gây ×0 lên (Miễn nhiễm) | Chịu ×2 từ (Điểm yếu) | Kháng ×0.5 từ | Miễn nhiễm ×0 từ |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | **Normal (Thường)** | Không có | Rock, Steel | Ghost | Fighting | Không có | Ghost |
| 2 | **Fire (Lửa)** | Bug, Steel, Grass, Ice | Rock, Fire, Water, Dragon | Không có | Ground, Rock, Water | Bug, Steel, Fire, Grass, Ice, Fairy | Không có |
| 3 | **Water (Nước)** | Ground, Rock, Fire | Water, Grass, Dragon | Không có | Grass, Electric | Steel, Fire, Water, Ice | Không có |
| 4 | **Grass (Cỏ)** | Ground, Rock, Water | Flying, Poison, Bug, Steel, Fire, Grass, Dragon | Không có | Flying, Poison, Bug, Fire, Ice | Ground, Water, Grass, Electric | Không có |
| 5 | **Electric (Điện)** | Flying, Water | Grass, Electric, Dragon | Ground | Ground | Flying, Steel, Electric | Không có |
| 6 | **Ice (Băng)** | Flying, Ground, Grass, Dragon | Steel, Fire, Water, Ice | Không có | Fighting, Rock, Steel, Fire | Ice | Không có |
| 7 | **Fighting (Giác Đấu)** | Normal, Rock, Steel, Ice, Dark | Flying, Poison, Bug, Psychic, Fairy | Ghost | Flying, Psychic, Fairy | Rock, Bug, Dark | Không có |
| 8 | **Poison (Độc)** | Grass, Fairy | Poison, Ground, Rock, Ghost | Steel | Ground, Psychic | Fighting, Poison, Bug, Grass, Fairy | Không có |
| 9 | **Ground (Đất)** | Poison, Rock, Steel, Fire, Electric | Bug, Grass | Flying | Water, Grass, Ice | Poison, Rock | Electric |
| 10 | **Flying (Bay)** | Fighting, Bug, Grass | Rock, Steel, Electric | Không có | Rock, Electric, Ice | Fighting, Bug, Grass | Ground |
| 11 | **Psychic (Tâm Linh)** | Fighting, Poison | Steel, Psychic | Dark | Bug, Ghost, Dark | Fighting, Psychic | Không có |
| 12 | **Bug (Bọ)** | Grass, Psychic, Dark | Fighting, Flying, Poison, Ghost, Steel, Fire, Fairy | Không có | Flying, Rock, Fire | Fighting, Ground, Grass | Không có |
| 13 | **Rock (Đá)** | Flying, Bug, Fire, Ice | Fighting, Ground, Steel | Không có | Fighting, Ground, Steel, Water, Grass | Normal, Flying, Poison, Fire | Không có |
| 14 | **Ghost (Ma)** | Ghost, Psychic | Dark | Normal | Ghost, Dark | Poison, Bug | Normal, Fighting |
| 15 | **Dragon (Rồng)** | Dragon | Steel | Fairy | Ice, Dragon, Fairy | Fire, Water, Grass, Electric | Không có |
| 16 | **Dark (Bóng Tối)** | Ghost, Psychic | Fighting, Dark, Fairy | Không có | Fighting, Bug, Fairy | Ghost, Dark | Psychic |
| 17 | **Steel (Thép)** | Rock, Ice, Fairy | Steel, Fire, Water, Electric | Không có | Fighting, Ground, Fire | Normal, Flying, Rock, Bug, Steel, Grass, Psychic, Ice, Dragon, Fairy | Poison |
| 18 | **Fairy (Tiên)** | Fighting, Dragon, Dark | Poison, Steel, Fire | Không có | Poison, Steel | Fighting, Bug, Dark | Dragon |

---

### 1.5. Hệ Thống 60 Đĩa Kỹ Thuật Chuẩn (`TM01` → `TM60`) Tái Sử Dụng Vô Hạn, 35 Sách Truyền Chiêu & 8 Kỹ Năng Địa Hình Đồng Hành (`BFS-01` → `BFS-08`)

Để đồng bộ tuyệt đối giữa cốt truyện Kanto–Sevii với thiết kế chiến đấu tại `07_moves_tms_and_abilities.md` (Mục 2.1–2.3 & Phần 3) và chuỗi nhiệm vụ tại `02_quests_and_events.md` (Mục 0.2 & Mục 0.4), phiên bản MMO thay thế hoàn toàn hai cơ chế giới hạn cũ của hệ máy cầm tay (TM dùng 1 lần và HM chiếm ô chiêu bắt buộc):

#### A. Quy Tắc Kho 60 Đĩa Kỹ Thuật Chuẩn (`TM01` → `TM60`) & 35 Sách Truyền Chiêu (*Move Tutor Scrolls*)
- **Tái sử dụng vĩnh viễn (Infinite-Use TMs):** Toàn dự án chỉ sử dụng duy nhất **60 Đĩa Kỹ Thuật chuẩn (`TM01` → `TM60`)** (không tồn tại bất kỳ mã ngoài dải hay hậu tố chữ cái nào). Ngay khi mở khóa, đĩa được lưu vĩnh viễn trong Túi Kỹ Thuật và dạy lại vô hạn lần cho mọi Pokémon tương thích. Các tuyệt kỹ đặc thù ngoài 60 TM chuẩn được phát hành thống nhất thành **35 Sách Truyền Chiêu (*Move Tutor Scrolls*)** khớp 100% `07` Mục 2.3 & `02` Mục 0.4.
- **Phân bổ 60 TM Chuẩn (`TM01` → `TM60`) theo 5 Nhóm Nguồn (`07` Mục 2.1–2.2 & `02` Mục 0.4):**
  1. **8 Hội Quán Kanto (`TM01` → `TM08` — 8 TM):** `TM01 Rock Tomb` (Brock `MQ-04`), `TM02 Water Pulse` (Misty `MQ-07`), **`TM03 Volt Switch`** (Lt. Surge `MQ-09`), `TM04 Giga Drain` (Erika `MQ-12`), **`TM05 Sludge Bomb`** (Koga `MQ-14` — Gym #5 Fuchsia), `TM06 Calm Mind` (Sabrina `MQ-17` — Gym #6 Saffron), **`TM07 Flamethrower`** (Blaine `MQ-19` — trao kèm Sách Truyền Chiêu #1 `Fire Blast`, cũng rơi tại `WE-02` Moltres), `TM08 Earthquake` (Giovanni `MQ-20`).
  2. **Cửa Hàng Bách Hóa & Khu Trò Chơi Celadon (`TM09` → `TM26` — 18 TM thương mại, kèm thưởng sớm qua nhiệm vụ):**
     - *Celadon Dept. Store Tầng 2–3 (12 TM):* `TM09 Protect` (`RQ-04`/`MQ-11`), `TM10 Substitute` (`MQ-11`), `TM11 Light Screen` (`SQ-16`), `TM12 Reflect` (`SQ-16`), `TM13 Sunny Day` (`SQ-22`), `TM14 Rain Dance` (`WE-05`), `TM15 Sandstorm` (`WE-07`), `TM16 Snowscape` (`MQ-27`/`WE-08`), `TM17 Brick Break` (`MQ-08`), `TM18 Aerial Ace` (`MQ-15`), `TM19 Thunder Wave` (`RQ-02`), `TM20 Will O Wisp` (`MQ-23`).
     - *Quầy Đổi Xu Celadon Game Corner (6 TM):* `TM21 Thunderbolt` (`MQ-28`/`WE-02`), `TM22 Ice Beam` (`MQ-22`/`WE-02`), `TM23 Shadow Ball` (`MQ-13`/`WE-03`), `TM24 Dark Pulse` (`SQ-18`), `TM25 Energy Ball` (`MQ-25`), `TM26 Dazzling Gleam` (`MQ-31`).
  3. **Phần Thưởng Nhiệm Vụ Chính & Phụ (`TM27` → `TM38` — 12 TM):** `TM27 False Swipe` (`SQ-01`/`RQ-01`), **`TM28 Taunt`** (`MQ-05` Mt. Moon — khớp Câu đố 6 Gym Blaine), **`TM29 Roost`** (`MQ-14`/`SQ-06`), **`TM30 Toxic`** (`SQ-12` trả Răng Vàng Safari kèm `BFS-06 Strength`), `TM31 Psychic` (`MQ-16` Silph Co. cùng `Master Ball #1`), `TM32 Drain Punch` (`SQ-10` Fighting Dojo), `TM33 Hex` (`MQ-13` Pokémon Tower), `TM34 Flash Cannon` (`SQ-14`/`SQ-23` Power Plant), `TM35 Freeze Dry` (`SQ-21` Seafoam Islands), `TM36 Dragon Pulse` (`SQ-24`/`SQ-27`), `TM37 Play Rough` (`SQ-04`/`SQ-25`), `TM38 X Scissor` (`SQ-19`).
  4. **Rương Bí Mật Địa Hình qua `BFS-01` → `BFS-08` (`TM39` → `TM50` — 12 TM):** `TM39 Bullet Seed` (`MQ-03`), `TM40 Rock Slide` (`MQ-10`/`MQ-29`), **`TM41 Facade`** (`SQ-08` Trạm gác ẩn Route 16), `TM42 Iron Head` (`MQ-21`/`SQ-26`), `TM43 Scald` (`SQ-06`/`SQ-24`), `TM44 Earth Power` (`SQ-15`/`SQ-27`), **`TM45 Air Slash`** (`MQ-21`/`SQ-28` Vách Gió Hú Route 23), **`TM46 Poison Jab`** (`MQ-14`/`SQ-12` Đầm Lầy Tây Safari), **`TM47 Leech Life`** (`MQ-30` Cerulean Cave B1F sau thác), `TM48 Dragon Claw` (`MQ-23` Mật thất Victory Road & Lance), **`TM49 Icy Wind`** (`SQ-21`/`RQ-05` Rãnh Biển Seafoam), `TM50 Heat Wave` (`MQ-18`/`SQ-22`).
  5. **Co-op Raid 4★–5★, Sự kiện & Battle Tower Endgame (`TM51` → `TM60` — 10 TM):** `TM51 Swords Dance` (`SQ-19` & Raid 4★ Viridian / `WE-12`), `TM52 Nasty Plot` (`SQ-25` & Weekly Raid `WE-01`/`WE-03`), `TM53 Stealth Rock` (`SQ-13` & `WE-07`), `TM54 U Turn` (`SQ-18` & `WE-05`/`WE-06`), `TM55 Close Combat` (`SQ-20`), `TM56 Body Press` (`SQ-23`/`SQ-26`/`WE-08`/`WE-10`/`WE-12`), **`TM57 Trick Room`** (thưởng độc quyền Battle Tower `WE-12` đạt chuỗi 20 trận thắng Đấu Đôi), **`TM58 Knock Off`** (`MQ-30` Raid 5★ & `WE-11`), `TM59 Draco Meteor` (`SQ-27` & `WE-04`), `TM60 Moonblast` (`SQ-28`/`MQ-32`/`WE-06`/`WE-12`).
- **35 Sách Truyền Chiêu (*Move Tutor Scrolls* — `07` Mục 2.3 & `02` Mục 0.4):** Bao gồm `#1 Fire Blast` (`MQ-19`/`WE-02`), `#2 Blizzard` (`MQ-27`/`WE-02`), `#3 Thunder` (`SQ-14`/`WE-02`), `#4 Stone Edge` (`MQ-29`), `#5 Outrage` (`SQ-27`), `#6 Brave Bird` (`SQ-28`), `#7 Hurricane` (`WE-04`), `#8 Aura Sphere` (`MQ-32`/`WE-01`), `#9 Meteor Mash` (`SQ-26`), `#10 Hyper Beam` (`MQ-24`), `#11 Overheat` (`MQ-21`), `#12 Focus Blast` (`MQ-22`), `#13 Aurora Veil` (`SQ-21`), `#14 Liquidation` (`SQ-06`), **`#15 Dig`** (`MQ-06` Cerulean City), `#16 Shock Wave` (Sư phụ Vermilion/`WE-12`), `#17 Mega Punch` (Cổng Mt. Moon/`MQ-05`/`WE-12`), `#18 Bulk Up` (`MQ-16`/Saffron/`WE-12`), `#19 Body Slam` (`SQ-08`), `#20 Sludge Wave` (`WE-03`), `#21 Stomping Tantrum` (Fuchsia/Cinnabar/`WE-12`), `#22 Bulldoze` (`SQ-07`), `#23 Frost Breath` (`RQ-05`), `#24 Dragon Tail` (`SQ-03`), `#25 Soft Boiled` (`SQ-17`), `#26 Metronome` (`MQ-32`), `#27 Waterfall` (`SQ-03`), **`#28 Expanding Force`** (`MQ-26` & `RQ-07`), `#29 Tri Attack` (`MQ-28`), `#30–#32 Frenzy Plant / Blast Burn / Hydro Cannon` (Cape Brink `MQ-24`), `#33 Psystrike` (`WE-01`), `#34 Solar Beam` (Pokémon Mansion B1F/`WE-12`), và `#35 Hail` (Victory Road/`WE-12`).

#### B. Triết Lý Xóa Bỏ "HM Slave": 8 Kỹ Năng Địa Hình Đồng Hành (`BFS-01` → `BFS-08`) & Ngăn Đồng Hành (`Buddy Pod`)
- **Không chiếm 4 ô chiêu chiến đấu:** Toàn bộ 8 kỹ năng khám phá bản đồ (`Cut`, `Flash`, `Rock Smash`, `Fly`, `Surf`, `Strength`, `Waterfall`, `Dive & Whirlpool` — thay thế hệ thống HM truyền thống của *FireRed/LeafGreen*) được chuẩn hóa thống nhất 100% mã `BFS-01` → `BFS-08` trên toàn bộ 7 tài liệu thiết kế (`01` → `07`). Các chiêu chiến đấu tương ứng vẫn có mặt đầy đủ trong `moves_database.json` nếu người chơi muốn dạy để chiến đấu, nhưng **không bắt buộc** dạy để vượt địa hình.
- **Tách hoàn toàn `Dig` khỏi `BFS-08`:** Khác với 8 Kỹ năng Địa hình Đồng hành `BFS-01` → `BFS-08`, **`Dig`** là **Sách Truyền Chiêu #15 (*Move Tutor Scroll*)** thu hồi từ tên trộm Team Rocket tại Cerulean City (`MQ-06`) và **KHÔNG nằm trong `BFS-08`**; khi đội hình có Pokémon biết chiêu `Dig`, người chơi vẫn sử dụng được tiện ích thoát hang tức thì (không tốn Escape Rope) và đào tường đất nứt Khoang Ngầm Hang Diglett (`SQ-15` lấy `TM44 Earth Power`).
- **Kích hoạt ngữ cảnh 1 nút bấm & Ngăn Đồng Hành (`Buddy Pod`):** Chỉ cần mở khóa mốc Huy hiệu/Nhiệm vụ và có ít nhất 1 Pokémon đúng Hệ/hình thái trong đội hình 6 con **HOẶC** trong **Ngăn Đồng Hành (`Buddy Pod` — 2 ô chứa Pokémon hỗ trợ địa hình không tham chiến)**, nhấn phím Tương tác trước chướng ngại vật sẽ lập tức gọi Pokémon ra thi triển hoạt cảnh vượt địa hình. Sau 8 Huy hiệu có thể nâng cấp **Tier 2 Mastery** tại Viện Nghiên cứu Silph Co. để tăng tốc độ lướt/bay, mở tầm quét đồ ẩn và tăng tỷ lệ rơi hóa thạch.

| Mã Chuẩn Toàn Dự Án (`01` → `07`) | Kỹ Năng Địa Hình (EN / VI) | Chiêu Liên Kết Chuẩn (`moves_database.json`) | Mốc Mở Khóa & Nâng Cấp (`01` / `02` / `07`) | Công Dụng & Ghi Chú Nguyên Tác |
| :---: | :--- | :--- | :--- | :--- |
| **`BFS-01`** | **Cut** (Cắt Gai / Chặt Cây) | **Cut** (Normal / Physical, Pow 50, Acc 95%, PP 30) | Tàu **S.S. Anne** (`MQ-08`, cần Cascade Badge Gym 2 Misty `MQ-07`) | Chặt cây gai mở lối Vermilion Gym, Route 9, Celadon Gym, Viridian ẩn (`TM39 Bullet Seed`), Route 16 ẩn (`TM41 Facade`) & cửa thép Dotted Hole (`MQ-28`). |
| **`BFS-02`** | **Flash** (Chiếu Sáng Hang Động) | **Flash** (Normal / Status, Pow —, Acc 100%, PP 20) | Trợ lý GS. Oak **Route 2** (`SQ-15`, sau `MQ-08`/`MQ-09`, ≥10 loài Pokédex + Boulder Badge Gym 1) | Thắp sáng toàn bộ Rock Tunnel (`TM40 Rock Slide`), Seafoam B2, Power Plant Sub-Core, Lost Cave & Cerulean Cave. |
| **`BFS-03`** | **Rock Smash** (Đập Đá Ẩn) | **Rock Smash** (Fighting / Physical, Pow 40, Acc 100%, PP 15) | Mở khóa sớm tại **Mt. Moon sau Gym 1 Brock** (`MQ-05`, cần Boulder Badge); nâng cấp **Tier 2** phá đá magma tại **Ember Spa One Island** (`MQ-25`/`SQ-22`) | Đập đá nứt mở đường tắt, khai quật Hóa thạch/Đá tiến hóa/`Black Augurite`, lấy `TM40 Rock Slide`, `TM44 Earth Power`, `TM50 Heat Wave`. |
| **`BFS-04`** | **Fly** (Bay Dịch Chuyển) | **Fly** (Flying / Physical, Pow 90, Acc 95%, PP 15) | Nhà ẩn **Route 16** Tây Celadon (`MQ-13`, cần `BFS-01 Cut` & Thunder Badge Gym 3) | Dịch chuyển nhanh (Fast Travel) giữa mọi Thành phố, Quần đảo Sevii & Điểm Raid; Tier 2 mở Đỉnh Gió Hú Route 23 (`TM45 Air Slash`) & Đảo Giao Thoa (`SQ-28`). |
| **`BFS-05`** | **Surf** (Lướt Sóng) | **Surf** (Water / Special, Pow 90, Acc 100%, PP 15) | **Secret House** Safari Zone (`MQ-14`, cần Soul Badge Gym 5 Koga) | Vượt toàn bộ biển sông Kanto–Sevii (Route 19–21, Seafoam, Cinnabar, Power Plant, Cerulean Cave) & Đầm lầy Tây Safari (`TM46 Poison Jab`). |
| **`BFS-06`** | **Strength** (Đẩy Đá Khổng Lồ) | **Strength** (Normal / Physical, Pow 80, Acc 100%, PP 15) | Trả `Gold Teeth` cho **Safari Warden** Fuchsia (`SQ-12`, cần Rainbow Badge Gym 4; thưởng kèm **`TM30 Toxic`**) | Đẩy tảng đá giải đố tại Seafoam Islands (`SQ-21`), Victory Road (`MQ-21` — `TM42 Iron Head`), Pokémon Mansion (`MQ-18` — `TM50 Heat Wave`) & Tanoby Key (`MQ-29`). |
| **`BFS-07`** | **Waterfall** (Vượt Thác) | **Waterfall** (Water / Physical, Pow 80, Acc 100%, PP 15) | **Tier 1:** Thác Bạc Route 22–23 (`MQ-21`, cần Earth Badge Gym 8). **Tier 2 Mastery:** Icefall Cave Four Island (`MQ-27`) | Leo ngược thác nước tại Mật thất Victory Road (`MQ-23` — `TM48 Dragon Claw` & `SQ-27`), Hang Cerulean B1F (`MQ-30` — `TM47 Leech Life`), Icefall Cave (`MQ-27`) & Đền Sóng Ba Động (`SQ-28`). |
| **`BFS-08`** | **Dive & Whirlpool** (Lặn Sâu & Phá Xoáy Nước) | **Dive** (Water / Physical, Pow 80, Acc 100%, PP 10) • **Whirlpool** (Water / Special, Pow 35, Acc 85%, PP 15) | **Nhánh Dive:** Mở sớm tại Viện Hải Dương Cinnabar (`MQ-19`, Volcano Badge). **Hoàn thiện Dive & Whirlpool:** **Berry Forest (`MQ-26`)** & thực chiến **Tanoby Trench (`SQ-24`)** | Phá vòng xoáy nước (`Whirlpool`), lặn rãnh biển Route 19–20 (`TM43 Scald`), Seafoam (`TM49 Icy Wind`), Tanoby Trench (`SQ-24` — `TM36 Dragon Pulse`) & Đền Sóng Ba Động (`SQ-28`). *(Tách hoàn toàn `Dig` — Sách Truyền Chiêu #15 tại `MQ-06`.)* |

---

## PHẦN 2: HỒ SƠ NHÂN VẬT CỐT LÕI (CORE CHARACTER DOSSIERS)

### 2.1. Giáo sư Samuel Oak (Professor Oak — Nhà Nghiên Cứu Huyền Thoại)
- **Vai trò Cốt truyện:** Người trao Starter đầu tiên cho Player và Blue, người phát minh thiết bị **Pokédex** và là cố vấn tối cao theo dõi hành trình của người chơi từ Pallet Town đến Đại sảnh Danh vọng Indigo Plateau.
- **Tiểu sử & Chiều sâu Tâm lý:** Thời trẻ, Giáo sư Oak từng là một Huấn luyện viên thiên tài và là đối thủ truyền kiếp của Thiên Vương Agatha. Khi tuổi cao, ông chuyển hướng sang nghiên cứu mối liên kết sinh học và cảm xúc giữa con người với Pokémon. Ước mơ lớn nhất đời ông là hoàn thiện cuốn bách khoa toàn thư sống về mọi loài Pokémon trên lục địa Kanto và thế giới. Ông vừa yêu thương cháu trai Blue, vừa nghiêm khắc khi thấy Blue quá chú trọng sức mạnh mà quên đi tình cảm với Pokémon.
- **Vai trò Hệ thống MMO:**
  - Giao nhiệm vụ Chương 0 (`MQ-01`, `MQ-02`: chọn Starter, giao Oak's Parcel, nhận `10× Poké Ball`) và kích hoạt nâng cấp **Expansion Pokédex (181 loài)** (tiền thân National Pokédex Kanto mở rộng) cùng **`Tri-Pass`** ngay sau Hall of Fame (`MQ-24`).
  - Chuỗi Trợ lý (Oak's Aides) và đầy đủ **10 Cấp Nhà Nghiên Cứu (`RQ-01` → `RQ-10`)** đặt rải rác khắp Kanto trao thưởng khớp 100% `02_quests_and_events.md` (Phần 4: Hệ thống Nghiên cứu Pokédex): **10 loài** (**`BFS-02 Flash`** tại Route 2 — `SQ-15`), **15 loài** (**`TM27 False Swipe`** tại Route 2 — `RQ-01`/`SQ-01`), **20 loài** (**`Itemfinder`** tại Route 11 — `RQ-02`), **30 loài** (**`Exp. Share`** tại Route 15 — `RQ-02`), **40 loài** (**`Amulet Coin`** tại Route 16 — `RQ-03`), **50 loài** (**`Everstone`** tại Pokémon Center Route 10 — `RQ-03`), và **60 loài + Hall of Fame (`MQ-24`)** (**`RQ-04`** — mở khóa **Expansion Pokédex 181 loài** + Hộp Đá Tiến Hóa & `1× Linking Cord`); tiếp nối các mốc Endgame: **`RQ-05`** (90 loài — `Oval Charm`, `TM49 Icy Wind` & Sách Truyền Chiêu #23 `Frost Breath`), **`RQ-06`** (115 loài — `Alpha Radar`), **`RQ-07`** (135 loài — `Catching Charm` & Sách Truyền Chiêu #28 `Expanding Force`), **`RQ-08`** (150/150 Kanto Dex — `Shiny Charm`, `Old Sea Map` & *Bộ Áo Blouse Giáo Sư Kanto*), **`RQ-09`** (175/181 loài — **`Master Ball #2`**), và **`RQ-10`** (180/181 loài + thắng Giáo sư Oak — **`Ấn Ký Tâm Giao Đảo Xa`** & *Lễ Phục Giáo Sư Huyền Thoại*).
  - Kích hoạt chuỗi sự kiện Huyền thoại **#151 Mew (`MQ-32`)** khớp `02_quests_and_events.md` (`MQ-32`, `RQ-08`, `RQ-10`): cấp Bằng Chứng Nhận Viện Sĩ Kanto, **`Shiny Charm`** VÀ trao trực tiếp **`Old Sea Map`** ngay tại mốc **150/150 Kanto Pokédex (`RQ-08`)** để mở khóa `MQ-32` thu phục **Mew Lv.30 chuẩn Canon**; còn tại mốc **180/181 Expansion Pokédex + Thắng trận giao hữu Giáo sư Oak (`RQ-10`)** trao **`Ấn Ký Tâm Giao Đảo Xa`** mở chế độ **Tái Đấu Thử Thách Mew Scaled Lv.70** (cam kết 4 IV 31). *(Cùng Mr. Fuji trao **`Mega Ring / Key Stone`** cố định sau Hall of Fame `MQ-24` tại Đài Tưởng niệm Đá Cổ để mở khóa 15 Tiến hóa Mega.)*
- **Câu thoại đặc trưng:** *"Thế giới này là ngôi nhà của những sinh vật kỳ diệu gọi là Pokémon. Để hoàn thành giấc mơ Pokédex của ta, hãy bước ra ngoài kia, chiến đấu bằng niềm tin và lắng nghe trái tim của những người bạn đồng hành!"*

### 2.2. Nhân Vật Chính — Player (Hình mẫu Red / Leaf)
- **Vai trò Cốt truyện:** Huấn luyện viên trẻ khởi hành từ Pallet Town, người mang lại hy vọng cho vùng Kanto khi lần lượt phá tan âm mưu của Team Rocket, xoa dịu bi kịch tại Lavender Town, vượt qua kình địch Blue để lên ngôi Nhà Vô Địch Liên minh Indigo và khám phá bí mật nguồn gốc Mewtwo.
- **Tiểu sử & Thiết kế MMO:**
  - Kế thừa tinh thần ít nói nhưng hành động quyết đoán của **Red** và sự nhạy bén, ấm áp của **Leaf** trong *FireRed / LeafGreen*.
  - Trong MMO, người chơi tùy chỉnh diện mạo, thu thập & chế tạo đủ **18 Bộ Trang phục Hệ** & **6 Bộ Đặc biệt** (`03_types_and_elemental_gear.md` Phần 4 — Set Bonus chỉ kích hoạt PvE, **tắt 100% chỉ số trong PvP Rank `WE-09` & GvG `WE-10`**, hỗ trợ Transmog miễn phí bao gồm *Trang Phục Huyền Thoại Red/Leaf* mở khóa tại Hall of Fame `MQ-24`), chọn Pokémon đồng hành đi cạnh ngoài bản đồ (kèm 2 ô `Buddy Pod` hỗ trợ 8 Kỹ năng Địa hình `BFS-01`→`BFS-08`), và tích lũy **Điểm Danh Tiếng Kanto (Kanto Reputation)** thông qua nhiệm vụ chính tuyến, giải cứu NPC và bảng xếp hạng PvP/PvE.
- **Triết lý gắn kết cốt truyện:** Sức mạnh thật sự không đến từ việc ép buộc hay biến đổi gen nhân tạo như Giovanni, mà từ **Tình bạn (Friendship)** và **Chiến thuật thấu hiểu Pokémon** — yếu tố trực tiếp kích hoạt các tiến hóa đặc biệt như `Crobat`, `Espeon`, `Umbreon`, `Blissey` ở Chương 10.

### 2.3. Kình Địch Blue Oak (Gary Oak — Thiên Tài Kiêu Hãnh)
- **Vai trò Cốt truyện:** Cháu trai Giáo sư Oak, bạn thuở nhỏ đồng thời là đối thủ lớn nhất của Player xuyên suốt 8 lần chạm trán (Pallet Lab, Route 22 tùy chọn, Cerulean City, S.S. Anne, Pokémon Tower, Silph Co. Tầng 7, Route 22 trước Liên minh, và đỉnh cao **Nhà Vô Địch Indigo Plateau**).
- **Tiểu sử & Hành trình Phát triển Nhân vật:**
  - **Giai đoạn đầu (Chương 0–4):** Tự phụ, luôn đi trước Player đúng một bước, thường xuyên chọn Starter khắc hệ trực tiếp Starter của Player và khoe khoang thành tích bắt Pokémon (từng tuyên bố bắt được hơn 40 loài khi lên tàu S.S. Anne).
  - **Bước ngoặt cảm xúc (Chương 5 — Pokémon Tower):** Sự xuất hiện lặng lẽ của Blue tại tầng 2 Tháp Ma Lavender Town (với giả thuyết nguyên tác đau lòng xoay quanh việc chú `Raticate` từng sát cánh trên S.S. Anne không còn trong đội hình của cậu) đánh dấu khoảnh khắc Blue trưởng thành hơn, bắt đầu tập trung xây dựng đội hình 6 Pokémon cân bằng toàn diện.
  - **Cao trào & Thức tỉnh (Chương 9):** Blue đánh bại cả Tứ Đại Thiên Vương trước Player và lên ngôi Nhà Vô Địch trong chớp mắt, nhưng lại thất bại ngay trước Player. Lời nhắc nhở thẳng thắn của ông nội Oak về việc thiếu niềm tin và tình yêu thương dành cho Pokémon khiến Blue bừng tỉnh. Từ đây, cậu trút bỏ kiêu ngạo, trở thành đối thủ chân chính và trong **Season 2 (Johto)** kế nhiệm chức vụ **Thủ lĩnh Viridian Gym** đầy uy tín.
- **Câu thoại đặc trưng:** *"Ta luôn đi trước cậu một bước! Dù là thu thập Huy hiệu, hoàn thiện Pokédex hay đỉnh cao Liên minh Indigo, ta sẽ chứng minh ai mới là Huấn luyện viên mạnh nhất Kanto!"*

### 2.4. Thủ Lĩnh Giovanni (Boss of Team Rocket & Viridian Gym Leader)
- **Vai trò Cốt truyện:** Nhân vật phản diện trung tâm của toàn bộ tuyến truyện Kanto — vừa là **Ông trùm tổ chức tội phạm Team Rocket**, vừa ẩn mình dưới thân phận **Thủ lĩnh Gym thứ 8 tại Viridian City** suốt nhiều năm liền.
- **Tiểu sử & Chiều sâu Tâm lý:**
  - Giovanni xuất thân là một bậc thầy hệ **Ground (Đất)** có tham vọng thống trị kinh tế và quân sự toàn vùng Kanto bằng cách độc chiếm các Pokémon quý hiếm, hóa thạch cổ đại và công nghệ **Master Ball** của Silph Co.
  - Ông cũng chính là **nhà tài trợ bí mật** cho dự án nhân bản gen Mew trên Cinnabar Island tạo ra **Mewtwo**, với tham vọng chế tạo thứ vũ khí sinh học bất khả chiến bại — trước khi Mewtwo nổi loạn phá hủy phòng thí nghiệm.
  - Khác với các phản diện thuần ác một chiều, Giovanni sở hữu khí chất lạnh lùng, kỷ luật và lòng tự tôn của một võ sĩ thực thụ. Sau 3 lần bại trận liên tiếp trước một đứa trẻ từ Pallet Town (Sào huyệt Celadon, Tầng 11 Silph Co. và Viridian Gym), Giovanni thừa nhận triết lý coi Pokémon như công cụ của mình đã thua trước niềm tin của Player. Ông trao **Earth Badge**, tuyên bố **giải tán Team Rocket tại Kanto** và rút lui ẩn cư để rèn luyện lại từ đầu.
- **Vai trò Hệ thống MMO:** Boss cốt truyện 3 hồi (Chương 4, Chương 6, Chương 8), đồng thời xuất hiện trong chế độ **Echoes of Viridian (Tái đấu Boss Hàng tuần)** ở Endgame.

### 2.5. Tứ Trụ Chỉ Huy Team Rocket (Team Rocket Executives)
Để tạo cầu nối mượt mà từ chiến dịch tại Kanto (Chương 1–8) sang cuộc truy quét tàn dư ở **Quần đảo Sevii (Chương 10)** và biến cố **Team Rocket tái lập tại Johto (Season 2)**, bộ tứ Chỉ huy cấp cao dưới trướng Giovanni được tích hợp xuyên suốt mạch truyện:

1. **Archer (Apollo — Phó Thủ Lĩnh Tối Cao):**
   - *Tính cách & Vai trò:* Cánh tay phải điềm tĩnh, thông minh và trung thành tuyệt đối với Giovanni. Trong chiến dịch Kanto, Archer chỉ huy tầng chiến lược tại **Silph Co. (Chương 6)** nhằm câu giờ cho Giovanni đàm phán với Chủ tịch. Sau khi Giovanni giải tán tổ chức ở Chương 8, Archer từ chối chấp nhận thất bại, gom toàn bộ tàn quân rút về **Rocket Warehouse trên Five Island (Chương 10)** và là người trực tiếp dẫn đầu kế hoạch tái lập Team Rocket tại Johto 3 năm sau.
   - *Phong cách chiến đấu:* Tốc độ cao và áp lực toàn diện (`Crobat`, `Magmar`, `Weezing`, `Tyranitar` ở bản Endgame).
2. **Ariana (Athena — Nữ Chỉ Huy Tác Chiến & Tình Báo):**
   - *Tính cách & Vai trò:* Kiêu ngạo, sắc sảo và tàn nhẫn, từng là một trong những nhà quản lý chủ chốt mạng lưới tài chính đen từ Celadon Game Corner. Ariana xuất hiện chỉ huy toán đột kích giữ con tin Mr. Fuji tại **Pokémon Tower (Chương 5)**, hỗ trợ Archer ở **Silph Co. (Chương 6)** và bảo vệ kho báu cuối cùng tại **Rocket Warehouse (Chương 10)**.
   - *Phong cách chiến đấu:* Bào mòn trạng thái kết hợp dứt điểm hệ Độc/Cỏ (`Arbok`, `Vileplume`, `Muk`, `Gloom`).
3. **Proton (Lance-JP — Đội Trưởng Tiền Phương Tàn Bạo):**
   - *Tính cách & Vai trò:* Kẻ hung hăng và tàn nhẫn nhất trong Tứ Trụ, chuyên thực hiện các chiến dịch cướp bóc bạo lực. Proton trực tiếp cầm đầu đội khai thác hóa thạch và đá Mặt Trăng tại **Mt. Moon (Chương 2)**, đứng sau các hành vi tàn ác với Pokémon tại Lavender Town và sau này dẫn đầu vụ chặt đuôi Slowpoke tại Azalea Town (Season 2).
   - *Phong cách chiến đấu:* Áp đảo sớm bằng hệ Độc và Bay (`Zubat`/`Golbat`, `Koffing`/`Weezing`, `Raticate`).
4. **Petrel (Lambda — Bậc Thầy Cải Trang & Gián Điệp):**
   - *Tính cách & Vai trò:* Quỷ quyệt, hài hước một cách rợn người, chuyên gia ngụy trang và gài bẫy. Petrel chịu trách nhiệm bảo vệ hệ thống an ninh và chìa khóa thang máy `Lift Key` tại **Sào huyệt Game Corner (Chương 4)**, cài gián điệp vào Silph Co., và đặt mật khẩu kép tại **Rocket Warehouse (Chương 10)**.
   - *Phong cách chiến đấu:* Đội hình tự nổ, khói mù và rối loạn (`Koffing`, `Weezing`, `Electrode`, `Muk`).

#### Bảng Pokémon Biểu Tượng của Thủ Lĩnh Giovanni & Tứ Trụ Team Rocket (Chuẩn `pokemon_roster.json`)

| #ID | Pokémon | Hệ | HP | ATK | DEF | SpA | SpD | SPD | BST | Nội tại (Thường / Ẩn) | Mối liên hệ Team Rocket |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- | :--- |
| #053 | **Persian** | Normal | 65 | 70 | 60 | 65 | 65 | 115 | **440** | Limber, Technician, Unnerve (HA) | Thú cưng biểu tượng bên cạnh Thủ lĩnh Giovanni (Anime & Canon Lore) |
| #112 | **Rhydon** | Ground / Rock | 105 | 130 | 120 | 45 | 45 | 40 | **485** | Lightning Rod, Rock Head, Reckless (HA) | Át chủ bài Viridian Gym của Giovanni — bức tường phòng thủ hệ Ground/Rock |
| #034 | **Nidoking** | Poison / Ground | 81 | 102 | 77 | 85 | 75 | 85 | **505** | Poison Point, Rivalry, Sheer Force (HA) | Chủ lực tấn công đa hệ của Giovanni tại Viridian Gym |
| #169 | **Crobat** | Poison / Flying | 85 | 90 | 80 | 70 | 80 | 130 | **535** | Inner Focus, Infiltrator (HA) | Át chủ bài tốc độ SPD 130 của Phó thủ lĩnh Archer (mở khóa tại Sevii) |
| #045 | **Vileplume** | Grass / Poison | 75 | 80 | 85 | 110 | 90 | 50 | **490** | Chlorophyll, Effect Spore (HA) | Chủ lực kiểm soát trạng thái của Nữ chỉ huy Ariana |
| #042 | **Golbat** | Poison / Flying | 75 | 80 | 70 | 65 | 75 | 90 | **455** | Inner Focus, Infiltrator (HA) | Pokémon tiên phong tàn bạo của Chỉ huy Proton tại Mt. Moon & Lavender |
| #110 | **Weezing** | Poison | 65 | 90 | 120 | 85 | 70 | 60 | **490** | Levitate, Neutralizing Gas, Stench (HA) | Chủ lực bẫy nổ & độc khí của Bậc thầy cải trang Petrel |

### 2.6. Bill (William — Pokémaniac & Kiến Trúc Sư Hệ Thống PC)
- **Vai trò Cốt truyện:** Thiên tài lập trình trẻ sống tại **Sea Cottage (Route 25)** phía Bắc Cerulean City, tác giả của **Hệ thống Lưu trữ Pokémon PC (Pokémon Storage System)** được toàn bộ Huấn luyện viên sử dụng.
- **Tiểu sử & Sự kiện Canon:** Vì quá say mê nghiên cứu tế bào Pokémon, Bill thử nghiệm cỗ máy tách dịch chuyển tế bào tại nhà riêng và vô tình hợp nhất ADN với một chú **`#035 Clefairy`**. Player tìm đến Route 25 giúp ông khởi động lại máy tính tách cơ thể trở lại hình dạng con người. Để cảm ơn, Bill tặng vé tàu hạng sang **`S.S. Ticket`** (mở khóa Chương 3). Sau khi Player hạ Gym 7 Blaine tại Cinnabar Island, Bill chủ động đón Player ra **Quần đảo Sevii** hỗ trợ người bạn thân **Celio** xây dựng **Cỗ máy Mạng lưới (Network Machine)** kết nối giao dịch liên vùng Kanto–Johto–Hoenn.
- **Vai trò Hệ thống MMO:** Quản trị toàn bộ Hộp lưu trữ PC (tới 32 Box), hệ thống Giao dịch Liên vùng (GTS/Trade Hub sau Chương 10) và chuỗi nhiệm vụ mở khóa 21 Tiến hóa Liên thế hệ.

### 2.7. Mr. Fuji (Già Làng Lavender Town — Quá Khứ Tiến Sĩ Fuji)
- **Vai trò Cốt truyện:** Ông lão hiền từ lập nên **Pokémon House** tại Lavender Town để chăm sóc Pokémon mồ côi và bảo vệ sự yên bình cho **Pokémon Tower**.
- **Bí mật Quá khứ (Kết hợp Canon FRLG + Chiều sâu Anime/Origins):** Thông qua các bức ảnh cũ trên Cinnabar Island (Blaine chụp chung với Mr. Fuji) và nhật ký tại Pokémon Mansion, người chơi khám phá ra Mr. Fuji chính là **Tiến sĩ Fuji** — nhà di truyền học thiên tài từng cầm đầu dự án nhân bản từ hóa thạch lông mi của **Mew** dưới sự tài trợ của Giovanni, với động cơ ẩn sâu là khao khát tìm ra công nghệ hồi sinh cô con gái quá cố. Khi thí nghiệm tạo ra **Mewtwo** rơi vào bi kịch hủy diệt, Tiến sĩ Fuji bàng hoàng tỉnh ngộ, từ bỏ danh vọng khoa học và lui về Lavender Town cống hiến phần đời còn lại để chuộc lỗi bằng cách cứu giúp những Pokémon bị tổn thương.
- **Vai trò Hệ thống MMO:** Khi được Player giải cứu khỏi tay Team Rocket ở tầng 7 Pokémon Tower (Chương 5), ông trao bảo vật **`Poké Flute`** (đánh thức Snorlax) và mở khóa dịch vụ **Tăng Tình Bạn (Friendship Care)** cho Pokémon của người chơi.

### 2.8. Chủ Tịch Tập Đoàn Silph Co. (Silph Co. President)
- **Vai trò Cốt truyện:** Nhà lãnh đạo nhân hậu và có tầm nhìn của **Tập đoàn Công nghệ Silph Co.** tại Saffron City — doanh nghiệp chế tạo Poké Ball, Potion, **`Silph Scope`** (kính quang phổ nhìn thấu hệ Ma), **`Up-Grade`** (vật phẩm nâng cấp `#137 Porygon` thành `#233 Porygon2`) và dự án nguyên mẫu tuyệt mật **`Master Ball`**.
- **Sự kiện Cao trào (Chương 6):** Khi Team Rocket phong tỏa toàn bộ Saffron City và chiếm đóng tòa nhà 11 tầng Silph Co., Chủ tịch bị Giovanni giam lỏng tại văn phòng Tầng 11 để ép giao nộp bản thiết kế sản xuất hàng loạt `Master Ball`. Ông kiên quyết từ chối khuất phục cho đến khi Player đột kích tới Tầng 11 đánh bại Giovanni.
- **Phần thưởng & Vai trò Hệ thống MMO:** Để đền đáp công ơn cứu cả vùng Kanto khỏi thảm họa độc quyền `Master Ball`, Chủ tịch trao tận tay Player nguyên mẫu **`Master Ball #1`** — quả đầu tiên trong **2 quả Master Ball cố định của toàn tiến trình** *(quả **`Master Ball #2`** là phần thưởng mốc Nghiên cứu **`RQ-09` Đại Học Giả Đa Vùng** khi đạt 175/181 loài Expansion Pokédex, đồng bộ `02` `RQ-09` & `03` Mục 3.5B)* — cùng **`TM31 Psychic`**, **Sách Truyền Chiêu #18 `Bulk Up`** và **`Up-Grade`** (tuyệt đối không trao `Mega Ring`), đồng thời mở khóa **Cửa hàng Công nghệ Silph Co.** (cung cấp các bóng chuyên dụng cao cấp và vật phẩm tiến hóa công nghệ ở Chương 10).

---

## PHẦN 3: CHI TIẾT CỐT TRUYỆN TỪNG CHƯƠNG (CHƯƠNG 0 → CHƯƠNG 10)

> [!IMPORTANT]
> **Quy Ước Đồng Bộ Liên Module (`01_storyline_canon.md` ↔ `02_quests_and_events.md` ↔ `03` ↔ `06` ↔ `07`):**
> 1. **Hai Chế Độ Đội Hình Boss (Canon Story Mode vs. MMO Challenge / Rematch Mode):** Toàn bộ bảng đội hình Thủ lĩnh Gym, Chỉ huy Team Rocket, Giovanni, Tứ Đại Thiên Vương, Nhà Vô Địch Blue và `#097 Hypno` (Berry Forest) trong tài liệu `01` này là **Chế độ Cốt truyện Nguyên tác (`Canon Story Mode` — bám chuẩn 100% cấp độ & bộ chiêu *FireRed/LeafGreen* trên nền dữ liệu JSON)**. Các đội hình nâng cấp chiêu thức Gen IX, tăng cấp độ hoặc biến thể **Alpha** mô tả trong `02_quests_and_events.md` là **Chế độ Thử thách MMO / Tái Đấu (`MMO Challenge & Alpha Scaling Mode`)** (ví dụ: `#097 Hypno` Berry Forest là **Lv.30** khi người chơi nhận lời mời Bill thăm Đảo 1–3 ngay sau Gym 7 ở Canon Story Mode, và là **Alpha Hypno Lv.65** trong tuyến Hậu truyện `MQ-26` sau Hall of Fame ở `02`).
> 2. **Tuyến Phi Tuyến Tính Gym 5 ↔ Gym 6 (Koga & Sabrina):** Sau khi giành Huy hiệu #4 từ Erika (Celadon) và thanh tẩy Tháp Ma (`MQ-13`), Kanto mở rộng tự do hai nhánh có cùng mức cấp Át chủ bài Lv.43:
>    - **Thứ tự Chuẩn Canon & Đồng bộ 1-1 giữa `01` và `02` (`02` Phần 2):** Chương 5 là tuyến **Đường Xe Đạp, Safari Zone & Gym #5 Fuchsia (`MQ-14` — Koga, Soul Badge #5, `BFS-05 Surf`, Bộ Giả Kim Độc Vụ — Poison)**; Chương 6 là tuyến **Xâm nhập Saffron (`MQ-15`, Bộ Không Kỵ Trường Phong — Flying) → Giải cứu Silph Co. (`MQ-16` — Archer 10F, Giovanni 11F, Master Ball #1, `TM31 Psychic`, Sách `Bulk Up`, Bộ Thiết Giáp Đúc Lò — Steel) → Gym #6 Saffron (`MQ-17` — Sabrina, Marsh Badge #6, Bộ Tiên Tri Tinh Tú — Psychic)**.
>    - **Quyền lựa chọn tự do trong Thế giới Mở MMO:** Sau khi hoàn tất `MQ-13` (có `Poké Flute` và `Tea`), người chơi kỳ cựu vẫn có thể rẽ vào Saffron (`MQ-15`→`MQ-17`) trước khi xuôi Cycling Road tới Fuchsia (`MQ-14`), nhưng vị trí ô Huy hiệu trên Trainer Card luôn giữ chuẩn **#5 Soul Badge (Koga)** và **#6 Marsh Badge (Sabrina)**.

#### Bảng Ánh Xạ Khung Chương Đồng Bộ 1-1 (`01` ↔ `02`: Đủ 11 Chương `Chương 0 → Chương 10`) & Toàn Bộ Mã Nhiệm Vụ (`MQ-01..32`, `SQ-01..28`, `RQ-01..10`, `WE-01..12`)

| Chương (`01`) | Chương tương ứng (`02` — 1-1) | Nhiệm vụ Chính (`MQ`) | Nhiệm vụ Phụ (`SQ`) | Nghiên cứu (`RQ`) | Sự kiện Thế giới (`WE`) |
| :---: | :---: | :--- | :--- | :---: | :--- |
| **Chương 0** | Chương 0 | `MQ-01`, `MQ-02` | `SQ-01` | `RQ-01` | — |
| **Chương 1** | Chương 1 | `MQ-03`, `MQ-04` | `SQ-16` (Chặng 1) | `RQ-01` | — |
| **Chương 2** | Chương 2 | `MQ-05`, `MQ-06`, `MQ-07` | `SQ-02`, `SQ-03`, `SQ-04`, `SQ-16` (Chặng 2) | `RQ-02` | — |
| **Chương 3** | Chương 3 | `MQ-08`, `MQ-09` | `SQ-05`, `SQ-06` (Chặng 1), `SQ-15` (mở tuyến Hang Diglett), `SQ-16` (Chặng 3), `SQ-17` (Chặng 1) | `RQ-02` | — |
| **Chương 4** | Chương 4 | `MQ-10`, `MQ-11`, `MQ-12` | `SQ-09`, `SQ-15` (hoàn tất `BFS-02 Flash` & `Old Amber`) | `RQ-03` | `WE-11` (Rocket Siege) |
| **Chương 5** | Chương 5 | `MQ-13`, `MQ-14` *(Koga)* | `SQ-06` (Chặng 2–3), `SQ-07`, `SQ-08`, `SQ-12`, `SQ-16` (Chặng 4–5) | `RQ-04` | `WE-03` (Tháp Ma Endgame) |
| **Chương 6** | Chương 6 | `MQ-15`, `MQ-16` *(Silph Co.)*, `MQ-17` *(Sabrina)* | `SQ-10`, `SQ-11` | `RQ-04`, `RQ-05` | `WE-11` (Silph Co. Defense) |
| **Chương 7** | Chương 7 | `MQ-18`, `MQ-19` | `SQ-13`, `SQ-21` (Seafoam / Articuno) | `RQ-05` | `WE-08` (Cực Quang) |
| **Chương 8** | Chương 8 | `MQ-20` | `SQ-14` (Power Plant / Zapdos) | `RQ-06` | `WE-05`, `WE-06`, `WE-07` |
| **Chương 9** | Chương 9 | `MQ-21`, `MQ-22`, `MQ-23`, `MQ-24` | — | `RQ-06` | `WE-09` (PvP), `WE-10` (GvG), `WE-12` (Battle Tower) |
| **Chương 10** | Chương 10 | `MQ-25` → `MQ-32` | `SQ-17` (Chặng 2), `SQ-18` → `SQ-28` | `RQ-07`, `RQ-08`, **`RQ-09`** *(Master Ball #2)*, `RQ-10` | `WE-01`, `WE-02`, `WE-03`, `WE-04`, `WE-05`–`WE-12` |

### CHƯƠNG 0: MỞ MÀN — THỊ TRẤN PALLET & BƯU KIỆN CỦA GIÁO SƯ OAK

- **Khu vực:** Pallet Town, Route 1, Viridian City, Route 22 (Tây — Tùy chọn)
- **Mã nhiệm vụ đối chiếu (`02_quests_and_events.md`):** `MQ-01`, `MQ-02` | Phụ: `SQ-01` | Nghiên cứu: `RQ-01`
- **Cấp độ khuyến nghị:** Lv. 5 → Lv. 9
- **Mục tiêu cốt truyện:** Nhận **`Running Shoes`** và mảnh mở đầu **Bộ Normal — *Bộ Lữ Khách Nguyên Bản (Wanderer's Classic Attire)*** từ Mẹ tại Pallet Town, chọn Pokémon Khởi đầu (Starter), hoàn thành trận ra mắt với kình địch Blue, giao bưu kiện **Oak's Parcel** từ Viridian Poké Mart về cho Giáo sư Oak, nhận **Pokédex**, **`10× Poké Ball`**, **Town Map** và mở khóa các tính năng MMO cơ bản.

#### Diễn biến Cốt truyện & Chuỗi Nhiệm vụ (Quest Chain)
1. **Khởi hành từ Nhà tại Pallet Town (`MQ-01`):** Người chơi rời phòng ngủ (có thể lấy sẵn 1 `Potion` trong PC cá nhân), xuống tầng 1 chào Mẹ — bà trao tặng ngay đôi **`Running Shoes`** (tăng **`+35%`** tốc độ di chuyển cơ bản ngay từ phút đầu tiên, khớp 100% `02 MQ-01`) cùng món trang phục khởi đầu **Mũ Lưỡi Trai Khởi Hành (`HEAD`)** thuộc **Bộ Normal — *Bộ Lữ Khách Nguyên Bản (Wanderer's Classic Attire)*** (Set Bonus PvE; tắt 100% chỉ số trong PvP Rank & GvG) — trước khi bước ra bãi cỏ phía Bắc hướng lên Route 1.
2. **Cuộc gặp định mệnh với Giáo sư Oak:** Ngay khi chân vừa chạm bãi cỏ cao không có Pokémon bảo vệ, Giáo sư Oak xuất hiện ngăn lại và đưa nhân vật về phòng thí nghiệm, nơi Blue đang sốt ruột chờ đợi.
3. **Nghi thức Chọn Starter (1 trong 3 Pokémon Khởi Đầu):** Ba quả Poké Ball đặt trên bàn nghiên cứu chứa **`#001 Bulbasaur`**, **`#004 Charmander`** và **`#007 Squirtle`**. Ngay khi Player chọn xong, Blue lập tức chọn Pokémon có hệ khắc trực tiếp Starter của Player và thách đấu ngay tại phòng thí nghiệm.
4. **Hành trình Route 1 & Viridian City:** Sau trận đấu đầu tiên, người chơi men theo Route 1 (nhận 1 `Potion` miễn phí từ nhân viên quảng cáo của Poké Mart) lên tới **Viridian City**. Tại đây, người chơi nhìn thấy **Viridian Gym đang đóng cửa khóa chặt** (gieo mầm bí ẩn kéo dài đến Chương 8) và nghe ông già nằm chắn đường phía Bắc chưa uống cà phê buổi sáng. Khi bước vào Viridian Poké Mart, chủ cửa hàng nhờ chuyển bưu kiện đặc biệt **Oak's Parcel** về tận tay Giáo sư Oak.
5. **Nhận Pokédex & Khai mở Thế giới MMO (`MQ-02`):** Trở về Pallet Town trao **Oak's Parcel** (thực chất là mẫu Poké Ball thế hệ mới của Giáo sư). Đúng lúc đó Blue quay về; Giáo sư Oak trao cho cả hai **Pokédex** (mở chuỗi Nghiên cứu `RQ-01`), **`10× Poké Ball`** (khớp `02 MQ-02`) và gói nguyên liệu sơ khởi cho **Bộ Flying — *Bộ Không Kỵ Trường Phong (Skyward Aviator Harness)***. Ghé nhà Blue gặp chị gái **Daisy Oak** nhận **Town Map**. Từ khoảnh khắc này, thanh HUD MMO mở khóa đầy đủ: **Chat Kênh, Danh sách Bạn bè, Đấu giao hữu PvP 1v1, Chuyển Kênh và Theo dõi Pokédex Online**.
6. **Hướng dẫn Bắt Pokémon tại Viridian City:** Quay lại Viridian City, ông già đã uống cà phê và dạy trực tiếp kỹ thuật làm yếu Pokémon trước khi ném Poké Ball (kèm tặng **TeachTV**). Con đường phía Bắc dẫn lên Route 2 và Viridian Forest chính thức mở rộng; đồng thời rẽ trái sang **Route 22** sẽ kích hoạt trận đấu tùy chọn kinh điển lần 2 với Blue.

#### Bảng So Sánh 3 Dòng Starter Kanto (Chuẩn 100% `pokemon_roster.json`)

| #ID | Pokémon | Hệ | HP | ATK | DEF | SpA | SpD | SPD | BST | Nội tại (Thường / Ẩn) | Tiến trình & Đánh giá Độ khó |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- | :--- |
| #001 | **Bulbasaur** | Grass / Poison | 45 | 49 | 49 | 65 | 65 | 45 | **318** | Overgrow, Chlorophyll (HA) | Starter Dễ (Khắc Gym 1 Brock ×4, Gym 2 Misty ×2, kháng Gym 3 Lt. Surge) |
| #002 | **Ivysaur** | Grass / Poison | 60 | 62 | 63 | 80 | 80 | 60 | **405** | Overgrow, Chlorophyll (HA) | Tiến hóa từ Bulbasaur tại Lv.16 — cân bằng tấn công đặc biệt và trạng thái |
| #003 | **Venusaur** | Grass / Poison | 80 | 82 | 83 | 100 | 100 | 80 | **525** | Overgrow, Chlorophyll (HA) | Tiến hóa từ Ivysaur tại Lv.32 — chủ lực Grass/Poison toàn diện |
| #004 | **Charmander** | Fire | 39 | 52 | 43 | 60 | 50 | 65 | **309** | Blaze, Solar Power (HA) | Starter Khó đầu game (bất lợi trước Brock và Misty), bùng nổ giữa–cuối game |
| #005 | **Charmeleon** | Fire | 58 | 64 | 58 | 80 | 65 | 80 | **405** | Blaze, Solar Power (HA) | Tiến hóa từ Charmander tại Lv.16 — tốc độ và SpA vượt trội |
| #006 | **Charizard** | Fire / Flying | 78 | 84 | 78 | 109 | 85 | 100 | **534** | Blaze, Solar Power (HA) | Tiến hóa từ Charmeleon tại Lv.36 — chủ lực Fire/Flying cực cơ động |
| #007 | **Squirtle** | Water | 44 | 48 | 65 | 50 | 64 | 43 | **314** | Torrent, Rain Dish (HA) | Starter Cân bằng (Khắc Gym 1 Brock ×4, phòng thủ tốt trước Misty & Blaine) |
| #008 | **Wartortle** | Water | 59 | 63 | 80 | 65 | 80 | 58 | **405** | Torrent, Rain Dish (HA) | Tiến hóa từ Squirtle tại Lv.16 — chống chịu tốt, hỗ trợ Ice Beam về sau |
| #009 | **Blastoise** | Water | 79 | 83 | 100 | 85 | 105 | 78 | **530** | Torrent, Rain Dish (HA) | Tiến hóa từ Wartortle tại Lv.36 — pháo đài phòng thủ Water kiên cố |

#### Hệ Sinh Thái Pokémon Hoang Dã Chương 0
| Khu vực | Pokémon Hoang dã (Hệ) | Cấp độ | Ghi chú Chu kỳ Ngày/Đêm & Bắt sớm |
| :--- | :--- | :---: | :--- |
| **Route 1** | `#016 Pidgey` (Normal/Flying), `#019 Rattata` (Normal) | Lv. 2–5 | Pidgey xuất hiện nhiều Ban ngày; Rattata tăng mạnh Ban đêm |
| **Route 22 (Tây)** | `#019 Rattata` (Normal), `#021 Spearow` (Normal/Flying), `#056 Mankey` (Fighting), `#029 Nidoran♀` (Poison), `#032 Nidoran♂` (Poison) | Lv. 2–5 | **Mankey** học `Low Kick` ở cấp thấp là khắc tinh cực mạnh của Gym 1 Brock dành cho người chọn Charmander |

#### Trận 0.1A — Kình địch Blue tại Phòng thí nghiệm Giáo sư Oak (Nếu Player chọn #001 Bulbasaur)

| STT | #ID | Pokémon | Lv | Hệ | Nội tại | Vật phẩm | HP | ATK | DEF | SpA | SpD | SPD | BST | Điểm yếu Hệ |
| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | #004 | **Charmander** | Lv.5 | Fire | Blaze | Không có | 39 | 52 | 43 | 60 | 50 | 65 | **309** | ×2: Water, Ground, Rock |

**Chi tiết Bộ Chiêu Thức & Vai Trò Chiến Thuật (Chuẩn `moves_database.json`):**

| Pokémon (Lv) | Chiêu 1 | Chiêu 2 | Chiêu 3 | Chiêu 4 | Vai trò & Cách hóa giải |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Charmander** (Lv.5) | **Scratch** (Normal / Physical, Pow 40, Acc 100%, PP 35) | **Growl** (Normal / Status, Pow —, Acc 100%, PP 40) | *(Chưa học)* | *(Chưa học)* | Gây sát thương Normal ổn định và hạ ATK của Bulbasaur bằng Growl. |

- **Hiệu ứng Nội tại trong trận:** **Blaze**: Tăng 1.5× sát thương chiêu Fire khi HP ≤ 1/3.
- **Phân tích Chiến thuật & Khắc hệ:** Ở Lv.5 cả hai bên đều chưa có chiêu hệ khắc chế STAB (Charmander chưa học Ember, Bulbasaur chưa học Vine Whip). Chiến thắng quyết định ở việc spam **Tackle** liên tục và tận dụng phòng thủ tốt hơn của Bulbasaur; lưu ý tránh để Blue dùng **Growl** quá 2 lần kéo dài trận đấu.
- **Phần thưởng chiến thắng:** 175 Pokédollar + EXP đầu tiên cho Starter (đạt Lv.6 nếu hạ Blue).

#### Trận 0.1B — Kình địch Blue tại Phòng thí nghiệm Giáo sư Oak (Nếu Player chọn #004 Charmander)

| STT | #ID | Pokémon | Lv | Hệ | Nội tại | Vật phẩm | HP | ATK | DEF | SpA | SpD | SPD | BST | Điểm yếu Hệ |
| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | #007 | **Squirtle** | Lv.5 | Water | Torrent | Không có | 44 | 48 | 65 | 50 | 64 | 43 | **314** | ×2: Grass, Electric |

**Chi tiết Bộ Chiêu Thức & Vai Trò Chiến Thuật (Chuẩn `moves_database.json`):**

| Pokémon (Lv) | Chiêu 1 | Chiêu 2 | Chiêu 3 | Chiêu 4 | Vai trò & Cách hóa giải |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Squirtle** (Lv.5) | **Tackle** (Normal / Physical, Pow 40, Acc 100%, PP 35) | **Tail Whip** (Normal / Status, Pow —, Acc 100%, PP 30) | *(Chưa học)* | *(Chưa học)* | Phòng thủ cao (DEF 65) và giảm DEF của Charmander bằng Tail Whip. |

- **Hiệu ứng Nội tại trong trận:** **Torrent**: Tăng 1.5× sát thương chiêu Water khi HP ≤ 1/3.
- **Phân tích Chiến thuật & Khắc hệ:** Squirtle có DEF gốc 65 cao hơn Charmander (DEF 43), bù lại Charmander có SPD 65 đi trước (so với SPD 43 của Squirtle). Dùng **Scratch** liên tục kết hợp **Potion** miễn phí trong PC tại nhà người chơi (nhớ lấy trước khi ra khỏi phòng ngủ!) sẽ đảm bảo chiến thắng an toàn.
- **Phần thưởng chiến thắng:** 175 Pokédollar + EXP đầu tiên cho Starter.

#### Trận 0.1C — Kình địch Blue tại Phòng thí nghiệm Giáo sư Oak (Nếu Player chọn #007 Squirtle)

| STT | #ID | Pokémon | Lv | Hệ | Nội tại | Vật phẩm | HP | ATK | DEF | SpA | SpD | SPD | BST | Điểm yếu Hệ |
| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | #001 | **Bulbasaur** | Lv.5 | Grass / Poison | Overgrow | Không có | 45 | 49 | 49 | 65 | 65 | 45 | **318** | ×2: Fire, Ice, Flying, Psychic |

**Chi tiết Bộ Chiêu Thức & Vai Trò Chiến Thuật (Chuẩn `moves_database.json`):**

| Pokémon (Lv) | Chiêu 1 | Chiêu 2 | Chiêu 3 | Chiêu 4 | Vai trò & Cách hóa giải |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Bulbasaur** (Lv.5) | **Tackle** (Normal / Physical, Pow 40, Acc 100%, PP 35) | **Growl** (Normal / Status, Pow —, Acc 100%, PP 40) | *(Chưa học)* | *(Chưa học)* | Giảm ATK của Squirtle bằng Growl rồi trao đổi chiêu Tackle. |

- **Hiệu ứng Nội tại trong trận:** **Overgrow**: Tăng 1.5× sát thương chiêu Grass khi HP ≤ 1/3.
- **Phân tích Chiến thuật & Khắc hệ:** Squirtle có lợi thế DEF 65 vượt trội so với ATK 49 của Bulbasaur. Hãy mở đầu bằng 1 lần **Tail Whip** hạ DEF của Bulbasaur rồi dứt điểm bằng **Tackle** để thắng nhanh trước khi Growl kịp cộng dồn.
- **Phần thưởng chiến thắng:** 175 Pokédollar + EXP đầu tiên cho Starter.

#### Trận 0.2A (Tùy chọn Canon) — Blue tại Route 22 (Nếu Player chọn Bulbasaur)

| STT | #ID | Pokémon | Lv | Hệ | Nội tại | Vật phẩm | HP | ATK | DEF | SpA | SpD | SPD | BST | Điểm yếu Hệ |
| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | #016 | **Pidgey** | Lv.9 | Normal / Flying | Keen Eye | Không có | 40 | 45 | 40 | 35 | 35 | 56 | **251** | ×2: Electric, Ice, Rock |
| 2 | #004 | **Charmander** | Lv.9 | Fire | Blaze | Không có | 39 | 52 | 43 | 60 | 50 | 65 | **309** | ×2: Water, Ground, Rock |

**Chi tiết Bộ Chiêu Thức & Vai Trò Chiến Thuật (Chuẩn `moves_database.json`):**

| Pokémon (Lv) | Chiêu 1 | Chiêu 2 | Chiêu 3 | Chiêu 4 | Vai trò & Cách hóa giải |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Pidgey** (Lv.9) | **Tackle** (Normal / Physical, Pow 40, Acc 100%, PP 35) | **Sand Attack** (Ground / Status, Pow —, Acc 100%, PP 15) | **Gust** (Flying / Special, Pow 40, Acc 100%, PP 35) | *(Chưa học)* | Mở màn giảm độ chính xác bằng Sand Attack và rỉa máu hệ Flying bằng Gust. |
| **Charmander** (Lv.9) | **Scratch** (Normal / Physical, Pow 40, Acc 100%, PP 35) | **Growl** (Normal / Status, Pow —, Acc 100%, PP 40) | **Ember** (Fire / Special, Pow 40, Acc 100%, PP 25) | *(Chưa học)* | Chủ lực có Ember (Fire ×2 lên Bulbasaur). |

- **Hiệu ứng Nội tại trong trận:** **Keen Eye**: Ngăn bị giảm Độ chính xác (Accuracy); **Blaze**: Tăng 1.5× sát thương chiêu Fire khi HP ≤ 1/3.
- **Phân tích Chiến thuật & Khắc hệ:** Bulbasaur chịu ×2 từ cả **Gust** (Flying) lẫn **Ember** (Fire). Hãy bắt thêm `Pidgey` hoặc `Rattata` ở Route 1 hoặc `Mankey` ngay tại bãi cỏ Route 22 để xử lý Pidgey và làm giảm máu Charmander trước khi dùng Bulbasaur kết liễu.
- **Phần thưởng chiến thắng:** 360 Pokédollar + Mở lời nhắc về Cổng Liên minh Pokémon Indigo Plateau.

#### Trận 0.2B (Tùy chọn Canon) — Blue tại Route 22 (Nếu Player chọn Charmander)

| STT | #ID | Pokémon | Lv | Hệ | Nội tại | Vật phẩm | HP | ATK | DEF | SpA | SpD | SPD | BST | Điểm yếu Hệ |
| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | #016 | **Pidgey** | Lv.9 | Normal / Flying | Keen Eye | Không có | 40 | 45 | 40 | 35 | 35 | 56 | **251** | ×2: Electric, Ice, Rock |
| 2 | #007 | **Squirtle** | Lv.9 | Water | Torrent | Không có | 44 | 48 | 65 | 50 | 64 | 43 | **314** | ×2: Grass, Electric |

**Chi tiết Bộ Chiêu Thức & Vai Trò Chiến Thuật (Chuẩn `moves_database.json`):**

| Pokémon (Lv) | Chiêu 1 | Chiêu 2 | Chiêu 3 | Chiêu 4 | Vai trò & Cách hóa giải |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Pidgey** (Lv.9) | **Tackle** (Normal / Physical, Pow 40, Acc 100%, PP 35) | **Sand Attack** (Ground / Status, Pow —, Acc 100%, PP 15) | **Gust** (Flying / Special, Pow 40, Acc 100%, PP 35) | *(Chưa học)* | Làm giảm độ chính xác bằng Sand Attack rồi cấu rỉa bằng Gust. |
| **Squirtle** (Lv.9) | **Tackle** (Normal / Physical, Pow 40, Acc 100%, PP 35) | **Tail Whip** (Normal / Status, Pow —, Acc 100%, PP 30) | **Water Gun** (Water / Special, Pow 40, Acc 100%, PP 25) | *(Chưa học)* | Chủ lực sở hữu Water Gun (Water ×2 lên Charmander). |

- **Hiệu ứng Nội tại trong trận:** **Keen Eye**: Ngăn bị giảm Độ chính xác (Accuracy); **Torrent**: Tăng 1.5× sát thương chiêu Water khi HP ≤ 1/3.
- **Phân tích Chiến thuật & Khắc hệ:** Tránh để Charmander đối đầu trực diện với **Water Gun** của Squirtle. Bắt một `Mankey` (Fighting) tại Route 22 hoặc luyện `Pidgey`/`Nidoran` lên Lv.9 để đánh ngang sức với Squirtle, giữ Charmander hạ nhanh Pidgey của Blue bằng **Ember**.
- **Phần thưởng chiến thắng:** 360 Pokédollar + Kinh nghiệm chuẩn bị trước Viridian Forest.

#### Trận 0.2C (Tùy chọn Canon) — Blue tại Route 22 (Nếu Player chọn Squirtle)

| STT | #ID | Pokémon | Lv | Hệ | Nội tại | Vật phẩm | HP | ATK | DEF | SpA | SpD | SPD | BST | Điểm yếu Hệ |
| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | #016 | **Pidgey** | Lv.9 | Normal / Flying | Keen Eye | Không có | 40 | 45 | 40 | 35 | 35 | 56 | **251** | ×2: Electric, Ice, Rock |
| 2 | #001 | **Bulbasaur** | Lv.9 | Grass / Poison | Overgrow | Không có | 45 | 49 | 49 | 65 | 65 | 45 | **318** | ×2: Fire, Ice, Flying, Psychic |

**Chi tiết Bộ Chiêu Thức & Vai Trò Chiến Thuật (Chuẩn `moves_database.json`):**

| Pokémon (Lv) | Chiêu 1 | Chiêu 2 | Chiêu 3 | Chiêu 4 | Vai trò & Cách hóa giải |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Pidgey** (Lv.9) | **Tackle** (Normal / Physical, Pow 40, Acc 100%, PP 35) | **Sand Attack** (Ground / Status, Pow —, Acc 100%, PP 15) | **Gust** (Flying / Special, Pow 40, Acc 100%, PP 35) | *(Chưa học)* | Gây nhiễu độ chính xác bằng Sand Attack. |
| **Bulbasaur** (Lv.9) | **Tackle** (Normal / Physical, Pow 40, Acc 100%, PP 35) | **Growl** (Normal / Status, Pow —, Acc 100%, PP 40) | **Vine Whip** (Grass / Physical, Pow 45, Acc 100%, PP 25) | **Leech Seed** (Grass / Status, Pow —, Acc 90%, PP 10) | Chủ lực sở hữu Vine Whip (Grass ×2 lên Squirtle) và hút máu Leech Seed. |

- **Hiệu ứng Nội tại trong trận:** **Keen Eye**: Ngăn bị giảm Độ chính xác (Accuracy); **Overgrow**: Tăng 1.5× sát thương chiêu Grass khi HP ≤ 1/3.
- **Phân tích Chiến thuật & Khắc hệ:** Dùng Squirtle hạ Pidgey của Blue bằng **Water Gun** (hoặc **Bubble**/**Tackle**), sau đó chuyển sang `Pidgey` (hệ Flying gây ×2 lên Bulbasaur bằng **Gust**) hoặc `Spearow` (bắt ngay tại Route 22) để áp đảo Bulbasaur nhanh chóng.
- **Phần thưởng chiến thắng:** 360 Pokédollar + Mở lời nhắc về 8 Huy hiệu Kanto.

---

### CHƯƠNG 1: HUY HIỆU ĐÁ (BOULDER BADGE) — VIRIDIAN FOREST & PEWTER CITY

- **Khu vực:** Route 2 (Nam), Viridian Forest, Route 2 (Bắc), Pewter City
- **Mã nhiệm vụ đối chiếu (`02_quests_and_events.md`):** `MQ-03`, `MQ-04` | Phụ: `SQ-16` (Chặng 1) | Nghiên cứu: `RQ-01`
- **Cấp độ khuyến nghị:** Lv. 9 → Lv. 14
- **Mục tiêu cốt truyện:** Vượt mê cung rừng rậm Viridian Forest (nhặt nguyên liệu **Bộ Thợ Săn Giáp Trùng** [Bug] & **Bộ Kỹ Sư Xung Điện** [Electric]), khám phá Bảo tàng Khoa học Pewter, đánh bại **Gym 1: Brock** để giành **Boulder Badge**, **`TM01 Rock Tomb`**, Bản vẽ **Bộ Rock — *Bộ Thợ Mỏ Cự Thạch (Monolith Excavator Suit)*** và nhận hướng dẫn tuyến Mt. Moon mở **`BFS-03 Rock Smash`**.

#### Diễn biến Cốt truyện & Chuỗi Nhiệm vụ (Quest Chain)
1. **Tiến vào Viridian Forest (Khu Rừng Rậm Xanh):** Khu rừng rậm tán dày khiến ánh nắng xuyên qua thành từng vệt mờ ảo; đây là bãi tập huấn lý tưởng với hàng loạt Bug Catcher và các vật phẩm hữu ích (`Antidote`, `Potion`, `Poké Ball`). Trong MMO, rừng Viridian là địa điểm săn **`#025 Pikachu`** (tỷ lệ xuất hiện 5%, tăng nhẹ lên 8% khi có Thời tiết Giông sét/Mưa rào) — loài Pokémon biểu tượng gắn liền với hành trình Anime.
2. **Đặt chân tới Pewter City (Thành Phố Đá Xám):** Thành phố yên bình nằm dưới chân dãy núi đá phía Tây Bắc Kanto. Người chơi có thể tham quan **Bảo tàng Khoa học Pewter (Pewter Museum of Science)** (vé vào cửa 50 Pokédollar) để chiêm ngưỡng bộ xương hóa thạch khổng lồ của `#142 Aerodactyl` và `#141 Kabutops` cùng mẫu đá Mặt Trăng (nhá hàng mảnh **`Old Amber`** ở cánh phụ phía sau bảo tàng sẽ quay lại lấy bằng `Cut` ở Chương 4).
3. **Thử thách Pewter City Gym:** Đánh bại Camper Liam (sở hữu `Diglett` Lv.10 và `Sandshrew` Lv.11) trước khi đứng trước **Brock** — chàng thủ lĩnh nghiêm nghị, giàu trách nhiệm, người coi trọng ý chí bền bỉ như đá tảng và luôn chăm sóc sức khỏe Pokémon chu đáo.
4. **Rời Pewter City & Định Hướng Tuyến Núi Mặt Trăng (`MQ-04` → `MQ-05`):** Sau khi giành **Boulder Badge** (với **`Running Shoes`** đã nhận sớm từ Mẹ ở Pallet Town tại Chương 0), vừa bước ra lối Đông tiến sang Route 3, Trợ lý Giáo sư Oak chúc mừng chiến thắng, tặng `5× Super Potion` và cấp phép kích hoạt **`BFS-02 Flash`** lẫn **`BFS-03 Rock Smash`** (sắp mở khóa tại Mt. Moon) *(ghi chú nguyên tác: phiên bản FRLG gốc vốn trao Running Shoes tại mốc này)*.

#### Hệ Sinh Thái Pokémon Hoang Dã Chương 1
| Khu vực | Pokémon Hoang dã (Hệ) | Cấp độ | Ghi chú Sinh thái & Chiến thuật |
| :--- | :--- | :---: | :--- |
| **Route 2** | `#016 Pidgey` (Normal/Flying), `#019 Rattata` (Normal), `#010 Caterpie` (Bug), `#013 Weedle` (Bug/Poison) | Lv. 2–5 | Khu vực chuyển tiếp chuẩn bị Antidote trước khi vào rừng |
| **Viridian Forest** | `#010 Caterpie` (Bug), `#011 Metapod` (Bug), `#013 Weedle` (Bug/Poison), `#014 Kakuna` (Bug/Poison), `#025 Pikachu` (Electric — Hiếm 5%) | Lv. 3–6 | Caterpie tiến hóa rất nhanh (`Metapod` Lv.7 → `Butterfree` Lv.10) hỗ trợ cực mạnh cho người chọn Charmander |

#### GYM 1: THỦ LĨNH BROCK — CHUYÊN GIA HỆ ĐÁ (ROCK) — PEWTER CITY GYM

| STT | #ID | Pokémon | Lv | Hệ | Nội tại | Vật phẩm | HP | ATK | DEF | SpA | SpD | SPD | BST | Điểm yếu Hệ |
| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | #074 | **Geodude** | Lv.12 | Rock / Ground | Rock Head | Không có | 40 | 80 | 100 | 30 | 30 | 20 | **300** | ×4: Water, Grass; ×2: Ice, Fighting, Ground, Steel |
| 2 | #095 | **Onix** | Lv.14 | Rock / Ground | Sturdy | Oran Berry (Hồi 10 HP khi HP ≤ 50%) | 35 | 45 | 160 | 30 | 45 | 70 | **385** | ×4: Water, Grass; ×2: Ice, Fighting, Ground, Steel |

**Chi tiết Bộ Chiêu Thức & Vai Trò Chiến Thuật (Chuẩn `moves_database.json`):**

| Pokémon (Lv) | Chiêu 1 | Chiêu 2 | Chiêu 3 | Chiêu 4 | Vai trò & Cách hóa giải |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Geodude** (Lv.12) | **Tackle** (Normal / Physical, Pow 40, Acc 100%, PP 35) | **Defense Curl** (Normal / Status, Pow —, Acc —, PP 40) | **Rock Tomb** (Rock / Physical, Pow 60, Acc 95%, PP 15) | **Mud Sport** (Ground / Status, Pow —, Acc —, PP 15) | Mở màn nâng DEF bằng Defense Curl và giảm SPD của đối thủ bằng Rock Tomb. |
| **Onix** (Lv.14) | **Tackle** (Normal / Physical, Pow 40, Acc 100%, PP 35) | **Bind** (Normal / Physical, Pow 15, Acc 85%, PP 20) | **Rock Tomb** (Rock / Physical, Pow 60, Acc 95%, PP 15) | **Harden** (Normal / Status, Pow —, Acc —, PP 30) | Át chủ bài có DEF gốc 160 cực khủng; trói mục tiêu bằng Bind và đập Rock Tomb STAB. |

- **Hiệu ứng Nội tại trong trận:** **Rock Head**: Miễn nhiễm sát thương phản đòn (Recoil); **Sturdy**: Sống sót với 1 HP nếu bị đánh gục từ lúc đầy HP; miễn nhiễm đòn OHKO.
- **Phân tích Chiến thuật & Khắc hệ:** Cả `Geodude` lẫn `Onix` đều mang hệ kép **Rock / Ground**, vì vậy chịu sát thương **×4 từ Water và Grass**, đồng thời chịu **×2 từ Fighting, Ground, Steel, Ice**, nhưng **miễn nhiễm hoàn toàn Electric (×0)** và kháng **Normal (×0.5), Fire (×0.5), Flying (×0.5), Rock (×0.5), Poison (×0.25)**. Ngoài ra cả hai có chỉ số DEF vật lý cực cao (100 và 160) nhưng **SpD cực yếu (30 và 45)**: (1) Nếu chọn **Bulbasaur** (`Vine Whip`) hoặc **Squirtle** (`Water Gun`), đòn khắc hệ ×4 (`Vine Whip` vật lý / `Water Gun` đặc biệt đánh thẳng vào SpD 30/45) sẽ hạ gục nhanh cả hai Pokémon. (2) Nếu chọn **Charmander**, tuyệt đối không dùng `Ember` đánh trực tiếp mà hãy dùng **Metal Claw** (học sớm ở cấp 13, hệ Steel gây ×2), hoặc bắt **`#056 Mankey`** (Route 22, dùng `Low Kick` đánh cực đau lên Onix nặng ký) hoặc luyện **`#012 Butterfree`** (từ Caterpie ở Viridian Forest) dùng `Confusion` (Special đánh thẳng vào SpD 30/45!) kết hợp `Sleep Powder`. (3) Lưu ý nội tại **Sturdy** của Onix ngăn bị hạ trong 1 đòn từ lúc đầy HP — luôn chuẩn bị sẵn đòn kết liễu thứ 2.
- **Phần thưởng chiến thắng:** **Boulder Badge (Huy hiệu Đá)** — mở điều kiện dùng **`BFS-02 Flash`** & **`BFS-03 Rock Smash`** ngoài bản đồ, tăng 10% ATK cho đội hình trong PvE, nâng ngưỡng phục tùng Pokémon trao đổi lên Lv.20 + **`TM01 Rock Tomb`** *(tái sử dụng vô hạn)* + Mảnh khởi đầu & Bản vẽ Tier I **Bộ Rock — *Bộ Thợ Mỏ Cự Thạch (Monolith Excavator Suit)*** *(PvE/Khai khoáng, tắt 100% chỉ số trong PvP Rank & GvG)* + 1.400 Pokédollar.


#### Bảng TM & Kỹ Năng Địa Hình Thưởng Chương 1 (Chuẩn 60 TM `07` Mục 2.1 & `moves_database.json`)
| Mã Chuẩn | Chiêu thức | Hệ | Phân loại | Power | Accuracy | PP | Mô tả & Cách nhận |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: | :--- |
| **`TM01`** | **Rock Tomb** | Rock (Đá) | Physical (Vật lý) | 60 | 95% | 15 | Phần thưởng đánh bại Gym 1 Brock (`MQ-04`) — gây sát thương Rock vật lý và chắc chắn giảm 1 bậc SPD của mục tiêu (tái sử dụng vô hạn). |
| **`TM27`** | **False Swipe** | Normal (Thường) | Physical (Vật lý) | 40 | 100% | 40 | Phần thưởng Khóa học bắt Pokémon (`SQ-01` Viridian) / Trợ lý GS. Oak Trạm Route 2 khi đăng ký ≥15 loài Pokédex (`RQ-01`) — chiêu săn bắt luôn để lại tối thiểu 1 HP. |
| **`TM39`** | **Bullet Seed** | Grass (Cỏ) | Physical (Vật lý) | 25 | 100% | 30 | Rương bí mật khu rừng ẩn phía Đông Viridian Forest (`MQ-03`, quay lại mở khi có `BFS-01 Cut`) — đòn liên hoàn 2–5 phát phá Substitute/Focus Sash. |

---

### CHƯƠNG 2: HUY HIỆU THÁC NƯỚC (CASCADE BADGE) — MT. MOON, HÓA THẠCH, BILL & CERULEAN CITY

- **Khu vực:** Route 3, Mt. Moon (1F–B2F), Route 4, Cerulean City, Route 24 (Nugget Bridge), Route 25 (Bill's Cottage)
- **Mã nhiệm vụ đối chiếu (`02_quests_and_events.md`):** `MQ-05`, `MQ-06`, `MQ-07` | Phụ: `SQ-02`, `SQ-03`, `SQ-04`, `SQ-16` (Chặng 2) | Nghiên cứu: `RQ-02`
- **Cấp độ khuyến nghị:** Lv. 14 → Lv. 21
- **Mục tiêu cốt truyện:** Chạm trán Team Rocket lần đầu tại Mt. Moon mở khóa sớm **`BFS-03 Rock Smash`**, **`TM28 Taunt`** *(kèm Sách Truyền Chiêu #17 `Mega Punch`)*, chọn 1 trong 2 Hóa thạch cổ đại (`Helix Fossil` / `Dome Fossil`), vượt thử thách Cầu Nugget, thu hồi **Sách Truyền Chiêu #15 `Dig`** (`MQ-06`), giải cứu Bill nhận **S.S. Ticket** và đánh bại **Gym 2: Misty** giành **Cascade Badge**, **`TM02 Water Pulse`** cùng Bản vẽ **Bộ Water — *Bộ Kình Ngư Triều Dâng***.

#### Diễn biến Cốt truyện & Chuỗi Nhiệm vụ (Quest Chain)
1. **Route 3 & Thương vụ `#129 Magikarp`:** Vượt tuyến đường núi đầy Huấn luyện viên. Tại Pokémon Center trước cửa hang Mt. Moon, một tay buôn rao bán **`#129 Magikarp`** (Lv.5) với giá 500 Pokédollar — khoản đầu tư kinh điển cho người chơi kiên nhẫn luyện lên Lv.20 tiến hóa thành **`#130 Gyarados`** (BST 540!).
2. **Đụng độ Team Rocket lần đầu tại Mt. Moon & Mở khóa `BFS-03 Rock Smash` (`MQ-05`):** Bên trong hang động 3 tầng giàu Đá Mặt Trăng (`Moon Stone`), băng tội phạm **Team Rocket** dưới sự chỉ huy của đội trưởng hung hăng **Proton** đang khai thác trái phép hóa thạch cổ và đuổi bắt loài **`#035 Clefairy`** (hệ `Fairy`). Sau khi giúp Nhóm Thợ Mỏ khai thông sạt lở cửa Đông và đánh bại Mini-Boss **Proton** ở tầng B2F, người chơi mở khóa sớm kỹ năng địa hình **`BFS-03 Rock Smash` (Đập Đá Ẩn)** *(yêu cầu Boulder Badge)*, nhận **`TM28 Taunt`** *(khớp Câu đố 6 Gym Blaine; đồng thời Sư phụ Truyền Chiêu tại Cổng Mt. Moon Route 4 trao **Sách Truyền Chiêu #17 `Mega Punch`** theo `07` Mục 2.3)* cùng nguyên liệu chế tạo **Bộ Nguyệt Hoa Yêu Tinh** (Fairy) & **Bộ Thợ Mỏ Cự Thạch** (Rock).
3. **Sự kiện Hóa thạch (Fossil Choice):** Ngay sau lối ra B2F, nhà nghiên cứu lập dị Super Nerd Miguel đòi giữ cả hai mẫu hóa thạch. Sau khi thắng trận, ông đồng ý chia đôi: người chơi được **chọn 1 trong 2 mẫu hóa thạch** — **`Helix Fossil`** (`#138 Omanyte`) hoặc **`Dome Fossil`** (`#140 Kabuto`) — mẫu còn lại sẽ có thể trao đổi hoặc tìm lại ở sự kiện Endgame MMO. *(Sự kiện Ban đêm MMO: Mỗi **20:00–05:59** giờ game [`NIGHT_20_06`] tại Mt. Moon Square diễn ra Vũ điệu ánh trăng của đàn Clefairy để lại mảnh `Moon Stone` và nguyên liệu **Bộ Nguyệt Hoa Yêu Tinh**!)*
4. **Cerulean City, Cầu Nugget (Route 24) & Nhà Bill (Route 25):**
   - Tới Cerulean City (nơi có tiệm xe đạp **Miracle Cycle** treo giá 1.000.000 Pokédollar không thể mua bằng tiền mặt), tiến lên phía Bắc chạm trán **Blue** lần thứ 3 ngay đầu cầu.
   - Chinh phục **Nugget Bridge (Route 24)**: Đánh bại liên tiếp 5 Huấn luyện viên để nhận thưởng thỏi vàng **`Nugget`** (bán 5.000 Pokédollar), sau đó từ chối lời mời gia nhập của gián điệp Team Rocket cải trang và hạ gục hắn.
   - Tới cuối **Route 25 (Sea Cottage)**, người chơi thấy một chú **`#035 Clefairy`** biết nói tiếng người — chính là thiên tài lập trình **Bill** gặp sự cố máy dịch chuyển tế bào. Kích hoạt máy chủ giúp Bill trở lại hình người để nhận vé tàu hạng sang **`S.S. Ticket`** và mở khóa tính năng **Bill's PC** (tăng dung lượng kho lưu trữ MMO).
5. **Thử thách Cerulean City Gym:** Đối đầu **Misty** — "Nàng tiên cá Tinh nghịch" đầy nhiệt huyết của vùng Kanto, nổi tiếng với lối đánh tốc độ và áp lực nước liên hoàn.

#### Bảng So Sánh 2 Hóa Thạch Mt. Moon (Chuẩn `pokemon_roster.json`)

| #ID | Pokémon | Hệ | HP | ATK | DEF | SpA | SpD | SPD | BST | Nội tại (Thường / Ẩn) | Nguồn gốc Hóa thạch & Tiềm năng |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- | :--- |
| #138 | **Omanyte** | Rock / Water | 35 | 40 | 100 | 90 | 55 | 35 | **355** | Swift Swim, Shell Armor, Weak Armor (HA) | Hồi sinh từ Helix Fossil tại Cinnabar Lab (Chương 7) — SpA 90, DEF 100 |
| #139 | **Omastar** | Rock / Water | 70 | 60 | 125 | 115 | 70 | 55 | **495** | Swift Swim, Shell Armor, Weak Armor (HA) | Tiến hóa từ Omanyte tại Lv.40 — pháo đài Special Water/Rock cực mạnh (SpA 115) |
| #140 | **Kabuto** | Rock / Water | 30 | 80 | 90 | 55 | 45 | 55 | **355** | Swift Swim, Battle Armor, Weak Armor (HA) | Hồi sinh từ Dome Fossil tại Cinnabar Lab (Chương 7) — ATK 80, DEF 90 |
| #141 | **Kabutops** | Rock / Water | 60 | 115 | 105 | 65 | 70 | 80 | **495** | Swift Swim, Battle Armor, Weak Armor (HA) | Tiến hóa từ Kabuto tại Lv.40 — sát thủ Vật lý tốc độ cao (ATK 115, SPD 80) |

#### Hệ Sinh Thái Pokémon Hoang Dã Chương 2
| Khu vực | Pokémon Hoang dã (Hệ) | Cấp độ | Ghi chú Sinh thái |
| :--- | :--- | :---: | :--- |
| **Route 3** | `#016 Pidgey` (Normal/Flying), `#021 Spearow` (Normal/Flying), `#039 Jigglypuff` (Normal/Fairy), `#056 Mankey` (Fighting) | Lv. 6–8 | Jigglypuff mang hệ kép `Normal/Fairy` miễn nhiễm Dragon và kháng Bug/Dark |
| **Mt. Moon (1F–B2F)** | `#041 Zubat` (Poison/Flying), `#074 Geodude` (Rock/Ground), `#046 Paras` (Bug/Grass), `#035 Clefairy` (Fairy — Hiếm 6%) | Lv. 7–11 | Bắt `Clefairy` dùng `Moon Stone` nhặt trong hang tiến hóa ngay thành `Clefable` (BST 483!) |
| **Route 24 & Route 25** | `#043 Oddish` (Grass/Poison), `#069 Bellsprout` (Grass/Poison), `#063 Abra` (Psychic — dùng Teleport), `#010 Caterpie` / `#013 Weedle` | Lv. 8–14 | Địa điểm tối ưu để bắt `Oddish`/`Bellsprout` khắc Misty và bắt `Abra` (dùng `Sleep Powder` hoặc `Great Ball` lượt đầu) |

#### Trận 2.1 (Mini-Boss Team Rocket) — Chỉ huy Proton tại Lõi Hang Mt. Moon (B2F)

| STT | #ID | Pokémon | Lv | Hệ | Nội tại | Vật phẩm | HP | ATK | DEF | SpA | SpD | SPD | BST | Điểm yếu Hệ |
| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | #041 | **Zubat** | Lv.13 | Poison / Flying | Inner Focus | Không có | 40 | 45 | 35 | 30 | 40 | 55 | **245** | ×2: Electric, Ice, Psychic, Rock |
| 2 | #109 | **Koffing** | Lv.15 | Poison | Levitate | Không có | 40 | 65 | 95 | 60 | 45 | 35 | **340** | ×2: Ground, Psychic; (Lưu ý: Levitate miễn nhiễm Ground ×0) |

**Chi tiết Bộ Chiêu Thức & Vai Trò Chiến Thuật (Chuẩn `moves_database.json`):**

| Pokémon (Lv) | Chiêu 1 | Chiêu 2 | Chiêu 3 | Chiêu 4 | Vai trò & Cách hóa giải |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Zubat** (Lv.13) | **Leech Life** (Bug / Physical, Pow 80, Acc 100%, PP 10) | **Supersonic** (Normal / Status, Pow —, Acc 55%, PP 20) | **Astonish** (Ghost / Physical, Pow 30, Acc 100%, PP 15) | **Wing Attack** (Flying / Physical, Pow 60, Acc 100%, PP 35) | Gây Hỗn loạn bằng Supersonic và tấn công tốc độ cao. |
| **Koffing** (Lv.15) | **Tackle** (Normal / Physical, Pow 40, Acc 100%, PP 35) | **Smog** (Poison / Special, Pow 30, Acc 70%, PP 20) | **Smokescreen** (Normal / Status, Pow —, Acc 100%, PP 20) | **Sludge** (Poison / Special, Pow 65, Acc 100%, PP 20) | Chủ lực hệ Poison có Levitate miễn nhiễm Ground; gây Trúng độc bằng Smog/Sludge. |

- **Hiệu ứng Nội tại trong trận:** **Inner Focus**: Miễn nhiễm choáng (Flinch) và miễn nhiễm `Intimidate` (chuẩn Gen IX); **Levitate**: Lơ lửng, miễn nhiễm hoàn toàn các chiêu hệ Ground.
- **Phân tích Chiến thuật & Khắc hệ:** `Zubat` yếu **Electric, Ice, Psychic, Rock** (×2). Riêng `Koffing` có nội tại **Levitate** miễn nhiễm chiêu hệ Ground, nên điểm yếu duy nhất hiệu quả ở giai đoạn này là **Psychic** (×2, ví dụ `Confusion` của `Butterfree`) hoặc dùng đòn Special sức mạnh ổn định như `Water Gun`/`Ember` đánh vào SpD gốc chỉ 45 của Koffing.
- **Phần thưởng chiến thắng:** 900 Pokédollar + Mở khóa **`BFS-03 Rock Smash`** + **`TM28 Taunt`** *(kèm **Sách Truyền Chiêu #17 `Mega Punch`** từ Sư phụ Cổng Mt. Moon)* + Nguyên liệu **Bộ Nguyệt Hoa Yêu Tinh (Fairy)** & Giải cứu khu vực khai quật Hóa thạch khỏi tay Team Rocket.

#### Trận 2.2A — Kình địch Blue tại Cầu Nugget Cerulean (Nếu Player chọn Bulbasaur)

| STT | #ID | Pokémon | Lv | Hệ | Nội tại | Vật phẩm | HP | ATK | DEF | SpA | SpD | SPD | BST | Điểm yếu Hệ |
| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | #017 | **Pidgeotto** | Lv.17 | Normal / Flying | Keen Eye | Không có | 63 | 60 | 55 | 50 | 50 | 71 | **349** | ×2: Electric, Ice, Rock |
| 2 | #063 | **Abra** | Lv.16 | Psychic | Synchronize | Không có | 25 | 20 | 15 | 105 | 55 | 90 | **310** | ×2: Bug, Ghost, Dark |
| 3 | #019 | **Rattata** | Lv.15 | Normal | Guts | Không có | 30 | 56 | 35 | 25 | 35 | 72 | **253** | ×2: Fighting |
| 4 | #004 | **Charmander** | Lv.18 | Fire | Blaze | Không có | 39 | 52 | 43 | 60 | 50 | 65 | **309** | ×2: Water, Ground, Rock |

**Chi tiết Bộ Chiêu Thức & Vai Trò Chiến Thuật (Chuẩn `moves_database.json`):**

| Pokémon (Lv) | Chiêu 1 | Chiêu 2 | Chiêu 3 | Chiêu 4 | Vai trò & Cách hóa giải |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Pidgeotto** (Lv.17) | **Tackle** (Normal / Physical, Pow 40, Acc 100%, PP 35) | **Sand Attack** (Ground / Status, Pow —, Acc 100%, PP 15) | **Gust** (Flying / Special, Pow 40, Acc 100%, PP 35) | **Quick Attack** (Normal / Physical, Pow 40, Acc 100%, PP 30) | Áp lực hệ Flying bằng Gust và đánh ưu tiên Quick Attack. |
| **Abra** (Lv.16) | **Teleport** (Psychic / Status, Pow —, Acc —, PP 20) | *(Chưa học)* | *(Chưa học)* | *(Chưa học)* | Không có chiêu tấn công ở Lv.16 — cơ hội vàng để hồi máu hoặc cộng chỉ số! |
| **Rattata** (Lv.15) | **Tackle** (Normal / Physical, Pow 40, Acc 100%, PP 35) | **Tail Whip** (Normal / Status, Pow —, Acc 100%, PP 30) | **Quick Attack** (Normal / Physical, Pow 40, Acc 100%, PP 30) | **Hyper Fang** (Normal / Physical, Pow 80, Acc 90%, PP 15) | Hyper Fang (Power 80) rất đau ở đầu game nếu bị giảm DEF. |
| **Charmander** (Lv.18) | **Scratch** (Normal / Physical, Pow 40, Acc 100%, PP 35) | **Ember** (Fire / Special, Pow 40, Acc 100%, PP 25) | **Metal Claw** (Steel / Physical, Pow 50, Acc 95%, PP 35) | **Smokescreen** (Normal / Status, Pow —, Acc 100%, PP 20) | Át chủ bài có Ember gây ×2 lên Ivysaur/Bulbasaur và Smokescreen giảm chính xác. |

- **Hiệu ứng Nội tại trong trận:** **Keen Eye**: Ngăn bị giảm Độ chính xác (Accuracy); **Synchronize**: Truyền ngược Bỏng, Tê liệt hoặc Trúng độc sang kẻ gây ra; **Guts**: Tăng 1.5× ATK khi dính trạng thái bất lợi chính; **Blaze**: Tăng 1.5× sát thương chiêu Fire khi HP ≤ 1/3.
- **Phân tích Chiến thuật & Khắc hệ:** Bắt `Pikachu` (Viridian Forest) hoặc `Geodude` (Mt. Moon) để khắc chế cả `Pidgeotto` (yếu Electric/Rock ×2) lẫn `Charmander` (yếu Rock/Ground ×2). Khi `Abra` ra sân, tận dụng lượt trống để hồi HP hoặc dùng `Growth`/`Leech Seed`.
- **Phần thưởng chiến thắng:** 648 Pokédollar + Nhận **Fame Checker** (Nhật ký nhân vật nổi tiếng Kanto).

#### Trận 2.2B — Kình địch Blue tại Cầu Nugget Cerulean (Nếu Player chọn Charmander)

| STT | #ID | Pokémon | Lv | Hệ | Nội tại | Vật phẩm | HP | ATK | DEF | SpA | SpD | SPD | BST | Điểm yếu Hệ |
| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | #017 | **Pidgeotto** | Lv.17 | Normal / Flying | Keen Eye | Không có | 63 | 60 | 55 | 50 | 50 | 71 | **349** | ×2: Electric, Ice, Rock |
| 2 | #063 | **Abra** | Lv.16 | Psychic | Synchronize | Không có | 25 | 20 | 15 | 105 | 55 | 90 | **310** | ×2: Bug, Ghost, Dark |
| 3 | #019 | **Rattata** | Lv.15 | Normal | Guts | Không có | 30 | 56 | 35 | 25 | 35 | 72 | **253** | ×2: Fighting |
| 4 | #007 | **Squirtle** | Lv.18 | Water | Torrent | Không có | 44 | 48 | 65 | 50 | 64 | 43 | **314** | ×2: Grass, Electric |

**Chi tiết Bộ Chiêu Thức & Vai Trò Chiến Thuật (Chuẩn `moves_database.json`):**

| Pokémon (Lv) | Chiêu 1 | Chiêu 2 | Chiêu 3 | Chiêu 4 | Vai trò & Cách hóa giải |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Pidgeotto** (Lv.17) | **Tackle** (Normal / Physical, Pow 40, Acc 100%, PP 35) | **Sand Attack** (Ground / Status, Pow —, Acc 100%, PP 15) | **Gust** (Flying / Special, Pow 40, Acc 100%, PP 35) | **Quick Attack** (Normal / Physical, Pow 40, Acc 100%, PP 30) | Mở màn giảm độ chính xác bằng Sand Attack. |
| **Abra** (Lv.16) | **Teleport** (Psychic / Status, Pow —, Acc —, PP 20) | *(Chưa học)* | *(Chưa học)* | *(Chưa học)* | Mục tiêu miễn phí để hồi máu và lấy đà cho Charmeleon. |
| **Rattata** (Lv.15) | **Tackle** (Normal / Physical, Pow 40, Acc 100%, PP 35) | **Tail Whip** (Normal / Status, Pow —, Acc 100%, PP 30) | **Quick Attack** (Normal / Physical, Pow 40, Acc 100%, PP 30) | **Hyper Fang** (Normal / Physical, Pow 80, Acc 90%, PP 15) | Gây sát thương lớn bằng Hyper Fang nếu không hạ nhanh. |
| **Squirtle** (Lv.18) | **Tackle** (Normal / Physical, Pow 40, Acc 100%, PP 35) | **Withdraw** (Water / Status, Pow —, Acc —, PP 40) | **Water Gun** (Water / Special, Pow 40, Acc 100%, PP 25) | **Bite** (Dark / Physical, Pow 60, Acc 100%, PP 25) | Át chủ bài có Water Gun (×2 lên Charmeleon) và Bite gây choáng. |

- **Hiệu ứng Nội tại trong trận:** **Keen Eye**: Ngăn bị giảm Độ chính xác (Accuracy); **Synchronize**: Truyền ngược Bỏng, Tê liệt hoặc Trúng độc sang kẻ gây ra; **Guts**: Tăng 1.5× ATK khi dính trạng thái bất lợi chính; **Torrent**: Tăng 1.5× sát thương chiêu Water khi HP ≤ 1/3.
- **Phân tích Chiến thuật & Khắc hệ:** Sử dụng `Pikachu` (hoặc `Oddish`/`Bellsprout` chuẩn bị sẵn cho Misty) để khắc chế `Squirtle` (yếu Electric/Grass ×2) và `Pidgeotto` (yếu Electric ×2). Giữ `Charmeleon` xử lý `Rattata` và `Abra`.
- **Phần thưởng chiến thắng:** 648 Pokédollar + Nhận **Fame Checker**.

#### Trận 2.2C — Kình địch Blue tại Cầu Nugget Cerulean (Nếu Player chọn Squirtle)

| STT | #ID | Pokémon | Lv | Hệ | Nội tại | Vật phẩm | HP | ATK | DEF | SpA | SpD | SPD | BST | Điểm yếu Hệ |
| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | #017 | **Pidgeotto** | Lv.17 | Normal / Flying | Keen Eye | Không có | 63 | 60 | 55 | 50 | 50 | 71 | **349** | ×2: Electric, Ice, Rock |
| 2 | #063 | **Abra** | Lv.16 | Psychic | Synchronize | Không có | 25 | 20 | 15 | 105 | 55 | 90 | **310** | ×2: Bug, Ghost, Dark |
| 3 | #019 | **Rattata** | Lv.15 | Normal | Guts | Không có | 30 | 56 | 35 | 25 | 35 | 72 | **253** | ×2: Fighting |
| 4 | #001 | **Bulbasaur** | Lv.18 | Grass / Poison | Overgrow | Không có | 45 | 49 | 49 | 65 | 65 | 45 | **318** | ×2: Fire, Ice, Flying, Psychic |

**Chi tiết Bộ Chiêu Thức & Vai Trò Chiến Thuật (Chuẩn `moves_database.json`):**

| Pokémon (Lv) | Chiêu 1 | Chiêu 2 | Chiêu 3 | Chiêu 4 | Vai trò & Cách hóa giải |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Pidgeotto** (Lv.17) | **Tackle** (Normal / Physical, Pow 40, Acc 100%, PP 35) | **Sand Attack** (Ground / Status, Pow —, Acc 100%, PP 15) | **Gust** (Flying / Special, Pow 40, Acc 100%, PP 35) | **Quick Attack** (Normal / Physical, Pow 40, Acc 100%, PP 30) | Rỉa máu ổn định và đánh trước bằng Quick Attack. |
| **Abra** (Lv.16) | **Teleport** (Psychic / Status, Pow —, Acc —, PP 20) | *(Chưa học)* | *(Chưa học)* | *(Chưa học)* | Lượt trống để hồi phục và sắp xếp lại đội hình. |
| **Rattata** (Lv.15) | **Tackle** (Normal / Physical, Pow 40, Acc 100%, PP 35) | **Tail Whip** (Normal / Status, Pow —, Acc 100%, PP 30) | **Quick Attack** (Normal / Physical, Pow 40, Acc 100%, PP 30) | **Hyper Fang** (Normal / Physical, Pow 80, Acc 90%, PP 15) | Tấn công nhanh bằng Hyper Fang và Quick Attack. |
| **Bulbasaur** (Lv.18) | **Tackle** (Normal / Physical, Pow 40, Acc 100%, PP 35) | **Vine Whip** (Grass / Physical, Pow 45, Acc 100%, PP 25) | **Leech Seed** (Grass / Status, Pow —, Acc 90%, PP 10) | **Sleep Powder** (Grass / Status, Pow —, Acc 75%, PP 15) | Át chủ bài sở hữu Vine Whip (×2 lên Wartortle) cùng combo Sleep Powder + Leech Seed. |

- **Hiệu ứng Nội tại trong trận:** **Keen Eye**: Ngăn bị giảm Độ chính xác (Accuracy); **Synchronize**: Truyền ngược Bỏng, Tê liệt hoặc Trúng độc sang kẻ gây ra; **Guts**: Tăng 1.5× ATK khi dính trạng thái bất lợi chính; **Overgrow**: Tăng 1.5× sát thương chiêu Grass khi HP ≤ 1/3.
- **Phân tích Chiến thuật & Khắc hệ:** Dùng `Pidgeotto` của chính bạn hoặc `Butterfree` (`Confusion` ×2 lên Poison, kháng Grass ×0.25!) để đè bẹp `Bulbasaur` của Blue; dùng `Wartortle` hạ `Pidgeotto` và `Rattata`.
- **Phần thưởng chiến thắng:** 648 Pokédollar + Nhận **Fame Checker**.

#### GYM 2: THỦ LĨNH MISTY — CHUYÊN GIA HỆ NƯỚC (WATER) — CERULEAN CITY GYM

| STT | #ID | Pokémon | Lv | Hệ | Nội tại | Vật phẩm | HP | ATK | DEF | SpA | SpD | SPD | BST | Điểm yếu Hệ |
| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | #120 | **Staryu** | Lv.18 | Water | Natural Cure | Không có | 30 | 45 | 55 | 70 | 55 | 85 | **340** | ×2: Grass, Electric |
| 2 | #121 | **Starmie** | Lv.21 | Water / Psychic | Natural Cure | Sitrus Berry (Hồi 25% HP khi HP ≤ 50%) | 60 | 75 | 85 | 100 | 85 | 115 | **520** | ×2: Grass, Electric, Bug, Ghost, Dark |

**Chi tiết Bộ Chiêu Thức & Vai Trò Chiến Thuật (Chuẩn `moves_database.json`):**

| Pokémon (Lv) | Chiêu 1 | Chiêu 2 | Chiêu 3 | Chiêu 4 | Vai trò & Cách hóa giải |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Staryu** (Lv.18) | **Tackle** (Normal / Physical, Pow 40, Acc 100%, PP 35) | **Harden** (Normal / Status, Pow —, Acc —, PP 30) | **Water Pulse** (Water / Special, Pow 60, Acc 100%, PP 20) | **Recover** (Normal / Status, Pow —, Acc —, PP 5) | Mở màn rỉa máu bằng Water Pulse (20% Hỗn loạn) và câu giờ hồi 50% HP bằng Recover. |
| **Starmie** (Lv.21) | **Rapid Spin** (Normal / Physical, Pow 50, Acc 100%, PP 40) | **Swift** (Normal / Special, Pow 60, Acc —, PP 20) | **Recover** (Normal / Status, Pow —, Acc —, PP 5) | **Water Pulse** (Water / Special, Pow 60, Acc 100%, PP 20) | Át chủ bài cực nguy hiểm đầu game: BST 520, SPD 115, SpA 100! Water Pulse STAB cực đau và tự hồi máu bằng Recover. |

- **Hiệu ứng Nội tại trong trận:** **Natural Cure**: Tự động giải mọi trạng thái bất lợi khi đổi về Poké Ball.
- **Phân tích Chiến thuật & Khắc hệ:** **Starmie** ở Lv.21 là bức tường độ khó lớn đầu tiên của Kanto với BST 520, tốc độ SPD 115 gần như luôn đi trước toàn bộ đội hình cấp 20. - `Staryu` (Water) yếu **Grass (×2), Electric (×2)**. - `Starmie` (Water / Psychic) yếu **Grass (×2), Electric (×2), Bug (×2), Ghost (×2), Dark (×2)**; kháng **Fire, Water, Ice, Fighting, Psychic, Steel (×0.5)**.
  - **Chiến thuật khắc chế:** (1) Người chọn **Bulbasaur** (`Ivysaur` Lv.20+) có lợi thế tuyệt đối với `Vine Whip` / `Razor Leaf` + `Sleep Powder` (nhưng nhớ nội tại `Natural Cure` giải trạng thái nếu đổi ra; trong đấu Gym Misty không tự đổi trừ khi cần, nên `Sleep Powder` khóa cứng `Recover` rất tốt!). (2) Người chọn **Charmander** hoặc **Squirtle** nên bắt **`#043 Oddish`** / **`#069 Bellsprout`** tại Route 24–25 trước khi vào Gym (hoàn thành Nugget Bridge và Bill's Cottage trước!), hoặc luyện **`#025 Pikachu`** (dùng `Thunder Wave` giảm 50% tốc độ SPD 115 của Starmie rồi kết liễu bằng `Shock Wave`/`Spark`), hoặc **`#015 Beedrill`** (`Twineedle` / Bug ×2) kèm `Persim Berry` chống Hỗn loạn từ `Water Pulse`.
- **Phần thưởng chiến thắng:** **Cascade Badge (Huy hiệu Thác Nước)** — mở điều kiện dùng **`BFS-01 Cut`** ngoài bản đồ, nâng ngưỡng phục tùng Pokémon trao đổi lên Lv.30 + **`TM02 Water Pulse`** *(tái sử dụng vô hạn)* + Mảnh khởi đầu & Bản vẽ Tier I **Bộ Water — *Bộ Kình Ngư Triều Dâng (Tidecaller Diver Regalia)*** *(PvE/Lướt sóng & Câu cá, tắt 100% chỉ số trong PvP Rank & GvG)* + 2.100 Pokédollar.


#### Bảng TM, Sách Truyền Chiêu & Kỹ Năng Địa Hình Thưởng Chương 2 (Chuẩn 60 TM + 35 Sách Truyền Chiêu `07` Mục 2 & `moves_database.json`)
| Mã Chuẩn | Chiêu thức | Hệ | Phân loại | Power | Accuracy | PP | Mô tả & Cách nhận |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: | :--- |
| **`BFS-03`** | **Rock Smash** | Fighting (Giác Đấu) | Physical (Vật lý) | 40 | 100% | 15 | Kỹ năng Địa hình Đồng hành mở khóa sớm tại **Mt. Moon** sau Gym 1 (`MQ-05`, cần Boulder Badge) — đập đá nứt, khai quật Hóa thạch/Đá tiến hóa không chiếm ô chiêu; nâng cấp Tier 2 phá đá magma tại Ember Spa Đảo 1 (`MQ-25`). |
| **`TM02`** | **Water Pulse** | Water (Nước) | Special (Đặc biệt) | 60 | 100% | 20 | Phần thưởng đánh bại Gym 2 Misty (`MQ-07`) — sát thương Water Special ổn định, 20% gây Hỗn loạn (Confusion). |
| **`TM28`** | **Taunt** | Dark (Bóng Tối) | Status (Trạng thái) | — | 100% | 20 | Phần thưởng phá âm mưu Team Rocket tại **Mt. Moon** (`MQ-05`, chuẩn `07` Mục 2.1 — khớp 100% Câu đố 6 Gym Blaine!) — phong ấn hoàn toàn chiêu Trạng thái của mục tiêu trong 3 lượt. |
| **Sách Truyền Chiêu #15** | **Dig** | Ground (Đất) | Physical (Vật lý) | 80 | 100% | 10 | Thu hồi trực tiếp từ tên trộm Team Rocket sau ngôi nhà bị đột nhập ở **Cerulean City** (`MQ-06`, chuẩn `07` Mục 2.3 — tách hoàn toàn khỏi `BFS-08`, vẫn mở tiện ích thoát hang tức thì & đào tường đất Hang Diglett `SQ-15` khi đội có Pokémon biết `Dig`). |
| **Sách Truyền Chiêu #17** | **Mega Punch** | Normal (Thường) | Physical (Vật lý) | 80 | 85% | 20 | Thưởng kèm tại Sư phụ Truyền Chiêu Cổng **Mt. Moon** (Route 4 — `MQ-05`, chuẩn `07` Mục 2.3) & Battle Tower BP Shop (`WE-12`). |

---

### CHƯƠNG 3: HUY HIỆU SẤM SÉT (THUNDER BADGE) — TÀU S.S. ANNE & VERMILION CITY

- **Khu vực:** Route 5, Underground Path (Bắc–Nam), Route 6, Vermilion City, Tàu du lịch S.S. Anne, Route 11 (ngoại vi)
- **Mã nhiệm vụ đối chiếu (`02_quests_and_events.md`):** `MQ-08`, `MQ-09` | Phụ: `SQ-05`, `SQ-06` (Chặng 1), `SQ-15` (mở tuyến Hang Diglett — hoàn tất `BFS-02 Flash` đầu Chương 4), `SQ-16` (Chặng 3), `SQ-17` (Chặng 1) | Nghiên cứu: `RQ-02`
- **Cấp độ khuyến nghị:** Lv. 20 → Lv. 25
- **Mục tiêu cốt truyện:** Truy đuổi tên trộm Team Rocket thu hồi **Sách Truyền Chiêu #15 `Dig`** (`MQ-06`), đi đường hầm ngầm xuống thành phố cảng Vermilion City, nhận **Bike Voucher** & **Old Rod**, lên du thuyền **S.S. Anne** đánh bại Blue mở khóa **`BFS-01 Cut`** & **`TM17 Brick Break`** (`MQ-08`), giải đố công tắc và chinh phục **Gym 3: Lt. Surge (`MQ-09`)** nhận **`TM03 Volt Switch`** & Bản vẽ **Bộ Electric — *Bộ Kỹ Sư Xung Điện***.

#### Diễn biến Cốt truyện & Chuỗi Nhiệm vụ (Quest Chain)
1. **Rời Cerulean City & Đường Hầm Ngầm (Route 5–6 — `MQ-06`):** Sau khi hạ tên Rocket Grunt đứng sau ngôi nhà bị đập phá ở Cerulean City (thu hồi **Sách Truyền Chiêu #15 `Dig`** chuẩn `07` Mục 2.3 — khắc tinh Gym 3 Lt. Surge & mở tiện ích thoát hang tức thì — cùng nguyên liệu **Bộ Du Mục Sa Mạc** [Ground]), người chơi đi xuống Route 5 (ghé **Pokémon Day Care** gửi luyện cấp Pokémon tự động). Vì lính gác cổng Saffron City đang khát nước không cho qua, người chơi đi qua **Underground Path (Đường hầm ngầm Bắc–Nam)** xuyên thẳng dưới lòng đất Saffron để sang Route 6 tới **Vermilion City**.
2. **Khám phá Thành Phố Cảng Vermilion:**
   - Ghé **Pokémon Fan Club** nghe Chủ tịch say sưa kể về `Rapidash` và `Fearow` yêu quý để nhận **`Bike Voucher`** (quay về Cerulean City đổi miễn phí chiếc **Bicycle** trị giá 1.000.000 Pokédollar — tăng gấp 3 tốc độ di chuyển trong MMO!).
   - Gặp **Fishing Guru** nhận cần câu đầu tiên **`Old Rod`** (câu `Magikarp`).
   - Quan sát ông già cùng chú `Machop` đang san phẳng nền đất dự án xây dựng (một chi tiết biểu tượng nối dài sang Season 2!).
3. **Du thuyền Quốc tế S.S. Anne (Cruise Story Instance):**
   - Xuất trình **`S.S. Ticket`** của Bill để lên con tàu sang trọng bậc nhất Kanto. Khám phá 3 tầng khoang tàu (B1F, 1F, 2F), bếp trưởng, nhà ăn và phòng nghỉ; thu thập nhiều vật phẩm quý (**`TM17 Brick Break`** — *cũng bán tại Celadon Dept. Store Tầng 2*, `Rare Candy`, `Super Potion`, `Ether`) và so tài cùng các Huấn luyện viên quốc tế.
   - Tại hành lang trước phòng Thuyền trưởng (2F), **Blue** chặn đường khoe khoang mình đã bắt được hơn 40 loài Pokémon và kích hoạt trận đấu lớn thứ 4.
   - Bước vào khoang Thuyền trưởng, xoa lưng giúp Thuyền trưởng hết cơn say sóng dữ dội để được trao thiết bị mở khóa kỹ năng địa hình **`BFS-01 Cut` (Cắt Gai)** *(không chiếm ô chiêu, kèm đĩa chiến đấu `Cut`)*. Ngay khi người chơi rời cầu cảng, tàu S.S. Anne hú còi nhổ neo ra khơi *(trong thiết kế MMO, S.S. Anne cập cảng trở lại vào mỗi tối Thứ Bảy–Chủ Nhật dưới dạng sự kiện **Weekend Luxury Cruise** với các Trainer cao cấp để người chơi không bỏ lỡ nội dung!)*.
4. **Giải đố Công tắc Ẩn & Thử thách Vermilion Gym:**
   - Dùng `Cut` chặt bụi cây gai phía Nam thành phố mở lối vào Vermilion Gym.
   - **Cơ chế Giải đố 15 Thùng Rác (Trash Can Switch Puzzle):** Hai khóa điện tử chặn cửa phòng Lt. Surge được giấu ngẫu nhiên trong 15 thùng rác xếp lưới 5×3. *Quy tắc chuẩn nguyên tác:* Sau khi bấm trúng **Công tắc 1**, **Công tắc 2 chắc chắn nằm ở một trong các thùng kề trực tiếp (trên, dưới, trái, phải)** của Công tắc 1! Nếu mở sai thùng ở bước 2, cả hai công tắc lập tức thiết lập lại vị trí mới.
   - Chinh phục **Lt. Surge** — "Tia Sét Nước Mỹ", cựu quân nhân đầy kiêu hãnh tin rằng Pokémon hệ Điện đã cứu mạng mình trên chiến trường.

#### Hệ Sinh Thái Pokémon Hoang Dã Chương 3
| Khu vực | Pokémon Hoang dã (Hệ) | Cấp độ | Ghi chú Sinh thái |
| :--- | :--- | :---: | :--- |
| **Route 5 & Route 6** | `#052 Meowth` (Normal), `#054 Psyduck` (Water), `#056 Mankey` (Fighting), `#043 Oddish` / `#069 Bellsprout` | Lv. 10–16 | Meowth có nội tại `Pickup` hỗ trợ nhặt vật phẩm sau trận trong MMO |
| **Route 11** | `#023 Ekans` (Poison), `#027 Sandshrew` (Ground), `#096 Drowzee` (Psychic), `#021 Spearow` (Normal/Flying) | Lv. 11–15 | `Drowzee` cực hữu ích để đối phó hệ Độc/Giác Đấu về sau; `Sandshrew` khắc tốt Lt. Surge |

#### Trận 3.1A — Kình địch Blue trên Tàu S.S. Anne (Nếu Player chọn Bulbasaur)

| STT | #ID | Pokémon | Lv | Hệ | Nội tại | Vật phẩm | HP | ATK | DEF | SpA | SpD | SPD | BST | Điểm yếu Hệ |
| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | #017 | **Pidgeotto** | Lv.19 | Normal / Flying | Keen Eye | Không có | 63 | 60 | 55 | 50 | 50 | 71 | **349** | ×2: Electric, Ice, Rock |
| 2 | #020 | **Raticate** | Lv.16 | Normal | Guts | Không có | 55 | 81 | 60 | 50 | 70 | 97 | **413** | ×2: Fighting |
| 3 | #064 | **Kadabra** | Lv.18 | Psychic | Synchronize | Không có | 40 | 35 | 30 | 120 | 70 | 105 | **400** | ×2: Bug, Ghost, Dark |
| 4 | #005 | **Charmeleon** | Lv.20 | Fire | Blaze | Không có | 58 | 64 | 58 | 80 | 65 | 80 | **405** | ×2: Water, Ground, Rock |

**Chi tiết Bộ Chiêu Thức & Vai Trò Chiến Thuật (Chuẩn `moves_database.json`):**

| Pokémon (Lv) | Chiêu 1 | Chiêu 2 | Chiêu 3 | Chiêu 4 | Vai trò & Cách hóa giải |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Pidgeotto** (Lv.19) | **Sand Attack** (Ground / Status, Pow —, Acc 100%, PP 15) | **Gust** (Flying / Special, Pow 40, Acc 100%, PP 35) | **Quick Attack** (Normal / Physical, Pow 40, Acc 100%, PP 30) | **Whirlwind** (Normal / Status, Pow —, Acc —, PP 20) | Mở màn ép đổi Pokémon bằng Whirlwind và gây sát thương Flying. |
| **Raticate** (Lv.16) | **Tail Whip** (Normal / Status, Pow —, Acc 100%, PP 30) | **Quick Attack** (Normal / Physical, Pow 40, Acc 100%, PP 30) | **Hyper Fang** (Normal / Physical, Pow 80, Acc 90%, PP 15) | **Pursuit** (Dark / Physical, Pow 40, Acc 100%, PP 20) | Gây sát thương bùng nổ bằng Hyper Fang và truy sát đổi người bằng Pursuit. |
| **Kadabra** (Lv.18) | **Teleport** (Psychic / Status, Pow —, Acc —, PP 20) | **Confusion** (Psychic / Special, Pow 50, Acc 100%, PP 25) | **Disable** (Normal / Status, Pow —, Acc 100%, PP 20) | **Kinesis** (Psychic / Status, Pow —, Acc 80%, PP 15) | SpA 120 cực cao! Confusion gây ×2 lên Ivysaur (Poison). |
| **Charmeleon** (Lv.20) | **Ember** (Fire / Special, Pow 40, Acc 100%, PP 25) | **Metal Claw** (Steel / Physical, Pow 50, Acc 95%, PP 35) | **Smokescreen** (Normal / Status, Pow —, Acc 100%, PP 20) | **Rage** (Normal / Physical, Pow 20, Acc 100%, PP 20) | Át chủ bài hệ Fire mạnh mẽ với Ember và Metal Claw. |

- **Hiệu ứng Nội tại trong trận:** **Keen Eye**: Ngăn bị giảm Độ chính xác (Accuracy); **Guts**: Tăng 1.5× ATK khi dính trạng thái bất lợi chính; **Synchronize**: Truyền ngược Bỏng, Tê liệt hoặc Trúng độc sang kẻ gây ra; **Blaze**: Tăng 1.5× sát thương chiêu Fire khi HP ≤ 1/3.
- **Phân tích Chiến thuật & Khắc hệ:** Đừng để `Ivysaur` đứng sân trước `Kadabra` (Psychic ×2 vào Poison) hay `Charmeleon` (Fire ×2). Tận dụng DEF gốc cực giấy của `Kadabra` (DEF 30!) bằng đòn vật lý mạnh như `Bite`/`Quick Attack`/`Dig` (từ **Sách Truyền Chiêu #15 `Dig`** vừa thu hồi ở Cerulean!), và dùng `Geodude`/`Gyarados`/`Diglett` xử lý `Charmeleon` và `Pidgeotto`.
- **Phần thưởng chiến thắng:** 720 Pokédollar + Mở cửa vào Khoang Thuyền trưởng mở khóa **`BFS-01 Cut`**.

#### Trận 3.1B — Kình địch Blue trên Tàu S.S. Anne (Nếu Player chọn Charmander)

| STT | #ID | Pokémon | Lv | Hệ | Nội tại | Vật phẩm | HP | ATK | DEF | SpA | SpD | SPD | BST | Điểm yếu Hệ |
| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | #017 | **Pidgeotto** | Lv.19 | Normal / Flying | Keen Eye | Không có | 63 | 60 | 55 | 50 | 50 | 71 | **349** | ×2: Electric, Ice, Rock |
| 2 | #020 | **Raticate** | Lv.16 | Normal | Guts | Không có | 55 | 81 | 60 | 50 | 70 | 97 | **413** | ×2: Fighting |
| 3 | #064 | **Kadabra** | Lv.18 | Psychic | Synchronize | Không có | 40 | 35 | 30 | 120 | 70 | 105 | **400** | ×2: Bug, Ghost, Dark |
| 4 | #008 | **Wartortle** | Lv.20 | Water | Torrent | Không có | 59 | 63 | 80 | 65 | 80 | 58 | **405** | ×2: Grass, Electric |

**Chi tiết Bộ Chiêu Thức & Vai Trò Chiến Thuật (Chuẩn `moves_database.json`):**

| Pokémon (Lv) | Chiêu 1 | Chiêu 2 | Chiêu 3 | Chiêu 4 | Vai trò & Cách hóa giải |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Pidgeotto** (Lv.19) | **Sand Attack** (Ground / Status, Pow —, Acc 100%, PP 15) | **Gust** (Flying / Special, Pow 40, Acc 100%, PP 35) | **Quick Attack** (Normal / Physical, Pow 40, Acc 100%, PP 30) | **Whirlwind** (Normal / Status, Pow —, Acc —, PP 20) | Làm rối loạn độ chính xác và rỉa máu. |
| **Raticate** (Lv.16) | **Tail Whip** (Normal / Status, Pow —, Acc 100%, PP 30) | **Quick Attack** (Normal / Physical, Pow 40, Acc 100%, PP 30) | **Hyper Fang** (Normal / Physical, Pow 80, Acc 90%, PP 15) | **Pursuit** (Dark / Physical, Pow 40, Acc 100%, PP 20) | Đánh mạnh bằng Hyper Fang; yếu Fighting (×2). |
| **Kadabra** (Lv.18) | **Teleport** (Psychic / Status, Pow —, Acc —, PP 20) | **Confusion** (Psychic / Special, Pow 50, Acc 100%, PP 25) | **Disable** (Normal / Status, Pow —, Acc 100%, PP 20) | **Kinesis** (Psychic / Status, Pow —, Acc 80%, PP 15) | Sát thương Special cực cao (SpA 120) nhưng DEF vật lý chỉ 30. |
| **Wartortle** (Lv.20) | **Tackle** (Normal / Physical, Pow 40, Acc 100%, PP 35) | **Withdraw** (Water / Status, Pow —, Acc —, PP 40) | **Water Gun** (Water / Special, Pow 40, Acc 100%, PP 25) | **Bite** (Dark / Physical, Pow 60, Acc 100%, PP 25) | Át chủ bài phòng thủ cao với Water Gun khắc hệ Charmeleon. |

- **Hiệu ứng Nội tại trong trận:** **Keen Eye**: Ngăn bị giảm Độ chính xác (Accuracy); **Guts**: Tăng 1.5× ATK khi dính trạng thái bất lợi chính; **Synchronize**: Truyền ngược Bỏng, Tê liệt hoặc Trúng độc sang kẻ gây ra; **Torrent**: Tăng 1.5× sát thương chiêu Water khi HP ≤ 1/3.
- **Phân tích Chiến thuật & Khắc hệ:** Dùng `Pikachu`/`Oddish`/`Bellsprout` khắc `Wartortle` (×2), `Charmeleon` hoặc `Dig` đánh thẳng vào DEF 30 của `Kadabra` để kết liễu trong 1–2 đòn.
- **Phần thưởng chiến thắng:** 720 Pokédollar + Mở cửa vào Khoang Thuyền trưởng mở khóa **`BFS-01 Cut`**.

#### Trận 3.1C — Kình địch Blue trên Tàu S.S. Anne (Nếu Player chọn Squirtle)

| STT | #ID | Pokémon | Lv | Hệ | Nội tại | Vật phẩm | HP | ATK | DEF | SpA | SpD | SPD | BST | Điểm yếu Hệ |
| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | #017 | **Pidgeotto** | Lv.19 | Normal / Flying | Keen Eye | Không có | 63 | 60 | 55 | 50 | 50 | 71 | **349** | ×2: Electric, Ice, Rock |
| 2 | #020 | **Raticate** | Lv.16 | Normal | Guts | Không có | 55 | 81 | 60 | 50 | 70 | 97 | **413** | ×2: Fighting |
| 3 | #064 | **Kadabra** | Lv.18 | Psychic | Synchronize | Không có | 40 | 35 | 30 | 120 | 70 | 105 | **400** | ×2: Bug, Ghost, Dark |
| 4 | #002 | **Ivysaur** | Lv.20 | Grass / Poison | Overgrow | Không có | 60 | 62 | 63 | 80 | 80 | 60 | **405** | ×2: Fire, Ice, Flying, Psychic |

**Chi tiết Bộ Chiêu Thức & Vai Trò Chiến Thuật (Chuẩn `moves_database.json`):**

| Pokémon (Lv) | Chiêu 1 | Chiêu 2 | Chiêu 3 | Chiêu 4 | Vai trò & Cách hóa giải |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Pidgeotto** (Lv.19) | **Sand Attack** (Ground / Status, Pow —, Acc 100%, PP 15) | **Gust** (Flying / Special, Pow 40, Acc 100%, PP 35) | **Quick Attack** (Normal / Physical, Pow 40, Acc 100%, PP 30) | **Whirlwind** (Normal / Status, Pow —, Acc —, PP 20) | Gây áp lực tốc độ và Sand Attack. |
| **Raticate** (Lv.16) | **Tail Whip** (Normal / Status, Pow —, Acc 100%, PP 30) | **Quick Attack** (Normal / Physical, Pow 40, Acc 100%, PP 30) | **Hyper Fang** (Normal / Physical, Pow 80, Acc 90%, PP 15) | **Pursuit** (Dark / Physical, Pow 40, Acc 100%, PP 20) | Hyper Fang đe dọa lượng HP lớn. |
| **Kadabra** (Lv.18) | **Teleport** (Psychic / Status, Pow —, Acc —, PP 20) | **Confusion** (Psychic / Special, Pow 50, Acc 100%, PP 25) | **Disable** (Normal / Status, Pow —, Acc 100%, PP 20) | **Kinesis** (Psychic / Status, Pow —, Acc 80%, PP 15) | Gây sát thương Psychic mạnh nhưng chịu đòn vật lý rất kém. |
| **Ivysaur** (Lv.20) | **Vine Whip** (Grass / Physical, Pow 45, Acc 100%, PP 25) | **Razor Leaf** (Grass / Physical, Pow 55, Acc 95%, PP 25) | **Leech Seed** (Grass / Status, Pow —, Acc 90%, PP 10) | **Sleep Powder** (Grass / Status, Pow —, Acc 75%, PP 15) | Át chủ bài có Razor Leaf và Sleep Powder rất khó chịu với Wartortle. |

- **Hiệu ứng Nội tại trong trận:** **Keen Eye**: Ngăn bị giảm Độ chính xác (Accuracy); **Guts**: Tăng 1.5× ATK khi dính trạng thái bất lợi chính; **Synchronize**: Truyền ngược Bỏng, Tê liệt hoặc Trúng độc sang kẻ gây ra; **Overgrow**: Tăng 1.5× sát thương chiêu Grass khi HP ≤ 1/3.
- **Phân tích Chiến thuật & Khắc hệ:** Dùng `Wartortle` (`Bite` — Dark ×2 lên Psychic!) hạ chớp nhoáng `Kadabra`, sau đó tung `Pidgeotto`/`Fearow` (Flying ×2) hoặc `Butterfree` (Psychic ×2) đánh bại `Ivysaur`.
- **Phần thưởng chiến thắng:** 720 Pokédollar + Mở cửa vào Khoang Thuyền trưởng mở khóa **`BFS-01 Cut`**.

#### GYM 3: THỦ LĨNH LT. SURGE — CHUYÊN GIA HỆ ĐIỆN (ELECTRIC) — VERMILION CITY GYM

| STT | #ID | Pokémon | Lv | Hệ | Nội tại | Vật phẩm | HP | ATK | DEF | SpA | SpD | SPD | BST | Điểm yếu Hệ |
| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | #100 | **Voltorb** | Lv.21 | Electric | Soundproof | Không có | 40 | 30 | 50 | 55 | 55 | 100 | **330** | ×2: Ground |
| 2 | #025 | **Pikachu** | Lv.18 | Electric | Static | Không có | 35 | 55 | 40 | 50 | 50 | 90 | **320** | ×2: Ground |
| 3 | #026 | **Raichu** | Lv.24 | Electric | Static | Sitrus Berry (Hồi 25% HP khi HP ≤ 50%) | 60 | 90 | 55 | 90 | 80 | 110 | **485** | ×2: Ground |

**Chi tiết Bộ Chiêu Thức & Vai Trò Chiến Thuật (Chuẩn `moves_database.json`):**

| Pokémon (Lv) | Chiêu 1 | Chiêu 2 | Chiêu 3 | Chiêu 4 | Vai trò & Cách hóa giải |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Voltorb** (Lv.21) | **Shock Wave** (Electric / Special, Pow 60, Acc —, PP 20) | **Sonic Boom** (Normal / Special, Pow —, Acc 90%, PP 20) | **Screech** (Normal / Status, Pow —, Acc 85%, PP 40) | **Charge** (Electric / Status, Pow —, Acc —, PP 20) | Tốc độ SPD 100 cực nhanh; Sonic Boom luôn gây chuẩn 20 sát thương bất kể hệ! |
| **Pikachu** (Lv.18) | **Shock Wave** (Electric / Special, Pow 60, Acc —, PP 20) | **Thunder Wave** (Electric / Status, Pow —, Acc 90%, PP 20) | **Quick Attack** (Normal / Physical, Pow 40, Acc 100%, PP 30) | **Double Team** (Normal / Status, Pow —, Acc —, PP 15) | Gây Tê liệt bằng Thunder Wave và tăng Né tránh bằng Double Team. |
| **Raichu** (Lv.24) | **Shock Wave** (Electric / Special, Pow 60, Acc —, PP 20) | **Thunder Wave** (Electric / Status, Pow —, Acc 90%, PP 20) | **Quick Attack** (Normal / Physical, Pow 40, Acc 100%, PP 30) | **Double Team** (Normal / Status, Pow —, Acc —, PP 15) | Át chủ bài BST 485, SPD 110; Shock Wave không bao giờ trượt và Double Team khiến đối thủ dễ đánh hụt. |

- **Hiệu ứng Nội tại trong trận:** **Soundproof**: Miễn nhiễm các chiêu thức dạng âm thanh; **Static**: 30% cơ hội gây Tê liệt (Paralysis) khi đối thủ tấn công tiếp xúc.
- **Phân tích Chiến thuật & Khắc hệ:** Cả 3 Pokémon của Lt. Surge đều thuần hệ **Electric**, chỉ có **1 điểm yếu duy nhất là Ground (×2)**, kháng **Electric, Flying, Steel (×0.5)**. Điểm lợi thế tuyệt đối là Pokémon hệ **Ground miễn nhiễm hoàn toàn Electric (×0)** (vô hiệu hóa cả `Shock Wave` lẫn `Thunder Wave`!).
  - **Chiến thuật vàng:** Ngay cạnh Vermilion City là **Diglett's Cave** (Route 11) nơi người chơi bắt được ngay **`#050 Diglett`** (Lv.15–22) hoặc thậm chí **`#051 Dugtrio`** hoang dã (Lv.29 hiếm 5%!) đã có sẵn `Magnitude`/`Dig`! Ngoài ra có thể dạy chiêu `Dig` từ **Sách Truyền Chiêu #15 `Dig`** (thu hồi từ tên trộm Cerulean tại `MQ-06` — chuẩn `07` Mục 2.3) cho `Geodude`, `Sandshrew` hoặc `Charmander`/`Bulbasaur`.
  - **Cảnh giác:** Nếu dùng `Diglett` HP thấp (HP gốc chỉ 10), cẩn thận chiêu **`Sonic Boom`** của `Voltorb` (luôn trừ cố định 20 HP) và **`Quick Attack`** của `Raichu`. Nên dùng Pokémon khác hạ `Voltorb` rồi mới tung hệ Ground quét sạch `Pikachu` và `Raichu`, hoặc dùng `Ivysaur`/`Gloom` kháng Electric (×0.5) gây Ngủ trước khi `Raichu` cộng dồn `Double Team`.
- **Phần thưởng chiến thắng:** **Thunder Badge (Huy hiệu Sấm Sét)** — mở điều kiện dùng **`BFS-04 Fly`** ngoài bản đồ, tăng 10% SPD cho đội hình trong PvE + **`TM03 Volt Switch`** *(tái sử dụng vô hạn — chuẩn `07` Mục 2.1 & `02` `MQ-09`; riêng `Shock Wave` là **Sách Truyền Chiêu #16** dạy tại Sư phụ Vermilion / Power Plant & `WE-12` BP Shop)* + Mảnh khởi đầu & Bản vẽ Tier I **Bộ Electric — *Bộ Kỹ Sư Xung Điện (Voltstrike Engineer Rig)*** *(PvE/Tốc độ chạy & Radar, tắt 100% chỉ số trong PvP Rank & GvG)* + 2.400 Pokédollar.


#### Bảng TM, Sách Truyền Chiêu & Kỹ Năng Địa Hình Thưởng Chương 3 (Chuẩn 60 TM + 35 Sách Truyền Chiêu `07` Mục 2 & `moves_database.json`)
| Mã Chuẩn | Chiêu thức | Hệ | Phân loại | Power | Accuracy | PP | Mô tả & Cách nhận |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: | :--- |
| **`BFS-01`** | **Cut** | Normal (Thường) | Physical (Vật lý) | 50 | 95% | 30 | Kỹ năng Địa hình Đồng hành mở khóa từ Thuyền trưởng tàu S.S. Anne (`MQ-08`, cần Cascade Badge `MQ-07`) — chặt cây gai cản đường mở Vermilion Gym, Route 9 và cánh phụ Pewter Museum không chiếm ô chiêu. |
| **`TM03`** | **Volt Switch** | Electric (Điện) | Special (Đặc biệt) | 70 | 100% | 20 | Phần thưởng đánh bại Gym 3 Lt. Surge (`MQ-09`, chuẩn `07` Mục 2.1 & `02` Mục 0.4) — chiêu Pivot Electric Special 70 sức mạnh giúp vừa gây sát thương vừa xoay vòng đội hình linh hoạt. |
| **`TM17`** | **Brick Break** | Fighting (Giác Đấu) | Physical (Vật lý) | 75 | 100% | 15 | Nhặt sớm trong khoang tàu S.S. Anne (`MQ-08`; cũng bán tại Celadon Dept. Store Tầng 2) — đòn Fighting vật lý đập vỡ mọi lá chắn Reflect / Light Screen / Aurora Veil. |
| **Sách Truyền Chiêu #16** | **Shock Wave** | Electric (Điện) | Special (Đặc biệt) | 60 | — | 20 | Sư phụ Truyền Chiêu Vermilion / Power Plant & Battle Tower BP Shop (`WE-12`, chuẩn `07` Mục 2.3) — đòn Electric Special không bao giờ trượt, xuyên qua `Double Team`. |

---

### CHƯƠNG 4: HUY HIỆU CẦU VỒNG (RAINBOW BADGE) — ROCK TUNNEL, SÀO HUYỆT GAME CORNER & CELADON CITY

- **Khu vực:** Diglett's Cave, Route 2 (Đông), Route 9, Route 10, Rock Tunnel, Lavender Town (Nhá hàng), Route 8, Đường hầm Đông–Tây, Celadon City, Rocket Game Corner Hideout (B1F–B4F), Route 16 (nhà `BFS-04 Fly`)
- **Mã nhiệm vụ đối chiếu (`02_quests_and_events.md`):** `MQ-10`, `MQ-11`, `MQ-12` | Phụ: `SQ-09`, `SQ-15` (hoàn tất `BFS-02 Flash` & `Old Amber`) | Nghiên cứu: `RQ-03` | Sự kiện: `WE-11`
- **Cấp độ khuyến nghị:** Lv. 24 → Lv. 30
- **Mục tiêu cốt truyện:** Mở khóa **`BFS-02 Flash`** (`SQ-15`) và lấy hóa thạch **`Old Amber`**, băng qua hang tối **Rock Tunnel** (nhận **`TM40 Rock Slide`** ở `MQ-10`), tiếp nhận bí ẩn Tháp Ma tại **Lavender Town**, khám phá đại đô thị **Celadon City** (kho **18 TM thương mại `TM09`–`TM26`** chuẩn `07` Mục 2.1), phá hủy **Sào huyệt Team Rocket dưới Game Corner (`MQ-11`)** đánh bại **Giovanni lần 1** đoạt **`Silph Scope`** & **`TM10 Substitute`**, mở **`BFS-04 Fly`** (Route 16) và chinh phục **Gym 4: Erika (`MQ-12`)** giành **`TM04 Giga Drain`** & **Bộ Grass — *Bộ Hiền Giả Rừng Xanh***.

#### Diễn biến Cốt truyện & Chuỗi Nhiệm vụ (Quest Chain)
1. **Đường tắt Diglett's Cave & Mở khóa `BFS-02 Flash` + `Old Amber` (`SQ-15`):** Từ Route 11, đi xuyên qua **Diglett's Cave** *(dùng Pokémon biết chiêu `Dig` từ Sách Truyền Chiêu #15 để thoát hang tức thì và kết hợp `BFS-03 Rock Smash` đào tường đất nứt Khoang Ngầm lấy Rương Bí mật **`TM44 Earth Power`**)* trở về phía Đông Route 2. Ghé trạm nghiên cứu gặp Trợ lý Giáo sư Oak (≥10 loài Pokédex) mở khóa **`BFS-02 Flash` (Chiếu Sáng Hang Động)**, đồng thời đi lên cánh sau Bảo tàng Pewter dùng `BFS-01 Cut` lấy mảnh **`Old Amber`** (hóa thạch `#142 Aerodactyl`).
2. **Route 9–10 & Hang Tối Rock Tunnel:** Quay về Cerulean City, chặt cây gai tiến về phía Đông qua Route 9 và Route 10 (nhìn thấy **Power Plant** bỏ hoang bên kia bờ sông cần `Surf` mới vào được — gợi mở nơi trú ngụ của Zapdos). Bước vào **Rock Tunnel** (2 tầng tối đen như mực), kích hoạt **`BFS-02 Flash`** để soi đường vượt qua hàng loạt Hiker và PokéManiac, thu thập rương ẩn **`TM40 Rock Slide`** (`MQ-10`, cần `BFS-02 Flash` + `BFS-03 Rock Smash`).
3. **Lavender Town — Lời Nguyền Tháp Ma (Nhá hàng Chương 5):** Bước ra khỏi Rock Tunnel là thị trấn u tịch **Lavender Town**, nơi đặt **Pokémon Tower** — nghĩa trang 7 tầng linh thiêng của vùng Kanto. Dân làng bàng hoàng kể về việc băng Team Rocket xông vào tháp sát hại một chú mẹ Marowak để trộm hộp sọ của Cubone và bắt giữ **Mr. Fuji**. Khi người chơi thử leo lên tầng 6, một bóng ma đáng sợ hiện ra với dòng chữ *"BIẾN ĐI!"* khiến Pokémon sợ hãi không thể tấn công — người chơi cần **`Silph Scope`** mới nhìn thấu được bản thể thật của linh hồn.
4. **Đô thị Sầm uất Celadon City:** Đi qua Route 8 và Đường hầm ngầm Đông–Tây tới **Celadon City** — trung tâm thương mại lớn nhất Kanto:
   - **Celadon Department Store (5 Tầng) & Quầy Đổi Xu Game Corner (18 TM Thương Mại Chuẩn `TM09`–`TM26` — `07` Mục 2.1):**
     - *Tầng 2–3 Dept. Store (12 TM chiến thuật, thời tiết & vật lý):* Bán **`TM09 Protect`**, **`TM10 Substitute`**, **`TM11 Light Screen`**, **`TM12 Reflect`**, **`TM13 Sunny Day`**, **`TM14 Rain Dance`**, **`TM15 Sandstorm`**, **`TM16 Snowscape`**, **`TM17 Brick Break`**, **`TM18 Aerial Ace`**, **`TM19 Thunder Wave`** và **`TM20 Will O Wisp`**.
     - *Tầng 4–5 Dept. Store:* Bán Đá tiến hóa (`Fire/Water/Thunder/Leaf Stone`), Búp bê `Poké Doll`, Vitamin và đồ uống giải khát *(lưu ý: vật phẩm tiến hóa đơn **`Linking Cord` (Dây Liên Kết)** KHÔNG bán bằng Pokédollar tại Celadon Tầng 4 mà nhận thưởng qua `SQ-18`/`RQ-04`, mua bằng Điểm Nghiên Cứu tại Phòng Lab / Cửa hàng Nghiên Cứu hoặc đổi BP tại Battle Tower — đồng bộ `02`, `05` Mục Quy ước & `06` Mục Tổng quan)*.
     - *Quầy Đổi Xu Celadon Game Corner (6 TM Special chủ lực):* Đổi **`TM21 Thunderbolt`**, **`TM22 Ice Beam`**, **`TM23 Shadow Ball`**, **`TM24 Dark Pulse`**, **`TM25 Energy Ball`** và **`TM26 Dazzling Gleam`**!
   - **Celadon Mansion (`SQ-09`):** Nói chuyện với bà lão tầng 1 nhận ấm trà **`Tea`** (chìa khóa mở toàn bộ 4 cổng Saffron City ở Chương 6); đi cửa sau leo lên tầng thượng nhận miễn phí **`#133 Eevee` (Lv.25)**!
   - **Route 16 (Phía Tây Celadon — `MQ-13` & `SQ-08`):** Dùng `BFS-01 Cut` chặt bụi cây gai phía Bắc Snorlax để vào căn nhà ẩn mở khóa kỹ năng địa hình **`BFS-04 Fly` (Bay Dịch Chuyển)** và mở rương ẩn nhận **`TM41 Facade`** (`SQ-08`).
5. **Đột kích Sào huyệt Team Rocket dưới Game Corner (B1F–B4F):**
   - Nhận `Coin Case` tại nhà hàng, vào **Rocket Game Corner**, đánh bại tên lính gác đứng trước tấm áp phích rồi nhấn nút công tắc bí mật mở cầu thang xuống lòng đất.
   - Vượt mê cung **Băng chuyền Xoay Mũi Tên (Spin Tile Maze)** 4 tầng hầm, hạ gục Bậc thầy Cải trang **Petrel** để đoạt **`Lift Key`**, đi thang máy xuống phòng chỉ huy B4F.
   - **Đối đầu Thủ lĩnh Giovanni lần thứ nhất:** Lần đầu tiên bộ mặt lạnh lùng của ông trùm Team Rocket lộ diện. Đánh bại Giovanni, ông ta thản nhiên bỏ đi nhưng để rơi thiết bị **`Silph Scope`** vừa cướp được từ Silph Co.
6. **Thử thách Celadon City Gym:** Cắt bụi cây phía Nam thành phố bước vào khu vườn kính ngập tràn hoa cỏ của **Erika** — tiểu thư quý tộc thanh lịch yêu thích nghệ thuật cắm hoa và Pokémon hệ Cỏ.

#### Quà Tặng Đặc Biệt Celadon Mansion — `#133 Eevee` & 3 Nhánh Tiến Hóa Kanto (Chuẩn `pokemon_roster.json`)

| #ID | Pokémon | Hệ | HP | ATK | DEF | SpA | SpD | SPD | BST | Nội tại (Thường / Ẩn) | Nhánh Tiến Hóa Kanto (Espeon/Umbreon/Leafeon/Glaceon/Sylveon mở ở Chương 10) |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- | :--- |
| #133 | **Eevee** | Normal | 55 | 55 | 50 | 45 | 65 | 55 | **325** | Run Away, Adaptability, Anticipation (HA) | Nhận miễn phí tại Tầng thượng Celadon Mansion (Lv.25) — linh hoạt chọn nhánh tiến hóa |
| #134 | **Vaporeon** | Water | 130 | 65 | 60 | 110 | 95 | 65 | **525** | Water Absorb, Hydration (HA) | Dùng Water Stone (mua tại Celadon Dept. Store) — Tanker Water siêu trâu (HP 130, SpA 110) |
| #135 | **Jolteon** | Electric | 65 | 65 | 60 | 110 | 95 | 130 | **525** | Volt Absorb, Quick Feet (HA) | Dùng Thunder Stone — Sát thủ tốc độ Electric hàng đầu Kanto (SPD 130, SpA 110) |
| #136 | **Flareon** | Fire | 65 | 130 | 60 | 95 | 110 | 65 | **525** | Flash Fire, Guts (HA) | Dùng Fire Stone — Sát thương Vật lý Fire bùng nổ (ATK 130, SpD 110) |

#### Hệ Sinh Thái Pokémon Hoang Dã Chương 4
| Khu vực | Pokémon Hoang dã (Hệ) | Cấp độ | Ghi chú Sinh thái |
| :--- | :--- | :---: | :--- |
| **Diglett's Cave** | `#050 Diglett` (Ground), `#051 Dugtrio` (Ground — Hiếm 5%) | Lv. 15–31 | Bãi luyện tốc độ SPD (EV Speed) kinh điển của Kanto |
| **Route 9 & Route 10** | `#100 Voltorb` (Electric), `#021 Spearow` / `#022 Fearow`, `#023 Ekans` / `#027 Sandshrew` | Lv. 13–17 | Nhá hàng Power Plant ngay sát bờ sông phía Bắc Route 10 |
| **Rock Tunnel (1F–B1F)** | `#041 Zubat`, `#074 Geodude`, `#066 Machop` (Fighting), `#095 Onix` (Rock/Ground) | Lv. 13–17 | Nguồn bắt `Machop` (tiến hóa thành `Machamp`) để khắc Kangaskhan của Giovanni và Norman về sau |
| **Route 7 & Route 8** | `#058 Growlithe` (Fire), `#037 Vulpix` (Fire), `#052 Meowth`, `#023 Ekans`, `#063 Abra` | Lv. 15–20 | Nguồn bắt Pokémon hệ Fire xuất sắc trước khi thách đấu Gym 4 Erika |

#### Trận 4.1 (Mini-Boss Team Rocket) — Bậc thầy Cải trang Petrel tại Sào huyệt Game Corner (B4F — Giữ Lift Key)

| STT | #ID | Pokémon | Lv | Hệ | Nội tại | Vật phẩm | HP | ATK | DEF | SpA | SpD | SPD | BST | Điểm yếu Hệ |
| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | #109 | **Koffing** | Lv.22 | Poison | Levitate | Không có | 40 | 65 | 95 | 60 | 45 | 35 | **340** | ×2: Ground, Psychic; (Lưu ý: Levitate miễn nhiễm Ground ×0) |
| 2 | #088 | **Grimer** | Lv.22 | Poison | Sticky Hold | Không có | 80 | 80 | 50 | 40 | 50 | 25 | **325** | ×2: Ground, Psychic |
| 3 | #110 | **Weezing** | Lv.25 | Poison | Levitate | Không có | 65 | 90 | 120 | 85 | 70 | 60 | **490** | ×2: Ground, Psychic; (Lưu ý: Levitate miễn nhiễm Ground ×0) |

**Chi tiết Bộ Chiêu Thức & Vai Trò Chiến Thuật (Chuẩn `moves_database.json`):**

| Pokémon (Lv) | Chiêu 1 | Chiêu 2 | Chiêu 3 | Chiêu 4 | Vai trò & Cách hóa giải |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Koffing** (Lv.22) | **Sludge** (Poison / Special, Pow 65, Acc 100%, PP 20) | **Smokescreen** (Normal / Status, Pow —, Acc 100%, PP 20) | **Self Destruct** (Normal / Physical, Pow 200, Acc 100%, PP 5) | **Smog** (Poison / Special, Pow 30, Acc 70%, PP 20) | Gây mù bằng Smokescreen và sẵn sàng dùng Self-Destruct (Power 200) kéo đối thủ đi cùng. |
| **Grimer** (Lv.22) | **Sludge** (Poison / Special, Pow 65, Acc 100%, PP 20) | **Minimize** (Normal / Status, Pow —, Acc —, PP 10) | **Disable** (Normal / Status, Pow —, Acc 100%, PP 20) | **Poison Gas** (Poison / Status, Pow —, Acc 90%, PP 40) | Tăng Né tránh bằng Minimize và khóa chiêu mạnh bằng Disable. |
| **Weezing** (Lv.25) | **Sludge** (Poison / Special, Pow 65, Acc 100%, PP 20) | **Toxic** (Poison / Status, Pow —, Acc 90%, PP 10) | **Smokescreen** (Normal / Status, Pow —, Acc 100%, PP 20) | **Self Destruct** (Normal / Physical, Pow 200, Acc 100%, PP 5) | Phòng thủ vật lý cao (DEF 120), miễn nhiễm Ground nhờ Levitate. |

- **Hiệu ứng Nội tại trong trận:** **Levitate**: Lơ lửng, miễn nhiễm hoàn toàn các chiêu hệ Ground; **Sticky Hold**: Ngăn vật phẩm cầm tay bị cướp hoặc đánh rơi.
- **Phân tích Chiến thuật & Khắc hệ:** Cả `Koffing` và `Weezing` đều có **Levitate** miễn nhiễm Ground; hãy dùng **`Psychic` (×2)** (ví dụ `Kadabra`, `Drowzee`/`Hypno`, `Butterfree`) hoặc chiêu Special mạnh đánh vào SpD thấp (45–70) để hạ trước khi chúng kịp bấm **Self-Destruct** (nếu mang Pokémon hệ Rock/Steel hoặc Ghost như `Haunter` sẽ kháng/miễn nhiễm Self-Destruct hoàn toàn!).
- **Phần thưởng chiến thắng:** 1.500 Pokédollar + Rơi chìa khóa thang máy **`Lift Key`** mở cửa xuống tầng hầm B4F gặp Giovanni.

#### TRẬN BOSS GIOVANNI (LẦN 1) — SÀO HUYỆT TEAM ROCKET DƯỚI CELADON GAME CORNER (B4F)

| STT | #ID | Pokémon | Lv | Hệ | Nội tại | Vật phẩm | HP | ATK | DEF | SpA | SpD | SPD | BST | Điểm yếu Hệ |
| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | #095 | **Onix** | Lv.25 | Rock / Ground | Rock Head | Không có | 35 | 45 | 160 | 30 | 45 | 70 | **385** | ×4: Water, Grass; ×2: Ice, Fighting, Ground, Steel |
| 2 | #111 | **Rhyhorn** | Lv.24 | Ground / Rock | Rock Head | Không có | 80 | 85 | 95 | 30 | 30 | 25 | **345** | ×4: Water, Grass; ×2: Ice, Fighting, Ground, Steel |
| 3 | #115 | **Kangaskhan** | Lv.29 | Normal | Early Bird | Sitrus Berry (Hồi 25% HP khi HP ≤ 50%) | 105 | 95 | 80 | 40 | 80 | 90 | **490** | ×2: Fighting |

**Chi tiết Bộ Chiêu Thức & Vai Trò Chiến Thuật (Chuẩn `moves_database.json`):**

| Pokémon (Lv) | Chiêu 1 | Chiêu 2 | Chiêu 3 | Chiêu 4 | Vai trò & Cách hóa giải |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Onix** (Lv.25) | **Rock Throw** (Rock / Physical, Pow 50, Acc 90%, PP 15) | **Rage** (Normal / Physical, Pow 20, Acc 100%, PP 20) | **Screech** (Normal / Status, Pow —, Acc 85%, PP 40) | **Bind** (Normal / Physical, Pow 15, Acc 85%, PP 20) | Mở màn giảm DEF bằng Screech và gây sát thương Rock vật lý. |
| **Rhyhorn** (Lv.24) | **Stomp** (Normal / Physical, Pow 65, Acc 100%, PP 20) | **Tail Whip** (Normal / Status, Pow —, Acc 100%, PP 30) | **Fury Attack** (Normal / Physical, Pow 15, Acc 85%, PP 20) | **Scary Face** (Normal / Status, Pow —, Acc 100%, PP 10) | Chống chịu vật lý tốt (DEF 95), giảm tốc đối thủ bằng Scary Face. |
| **Kangaskhan** (Lv.29) | **Mega Punch** (Normal / Physical, Pow 80, Acc 85%, PP 20) | **Bite** (Dark / Physical, Pow 60, Acc 100%, PP 25) | **Rage** (Normal / Physical, Pow 20, Acc 100%, PP 20) | **Tail Whip** (Normal / Status, Pow —, Acc 100%, PP 30) | Át chủ bài BST 490 cực trâu (HP 105, ATK 95, SPD 90); Mega Punch STAB rất nặng tay! |

- **Hiệu ứng Nội tại trong trận:** **Rock Head**: Miễn nhiễm sát thương phản đòn (Recoil); **Early Bird**: Giảm một nửa thời gian bị Ngủ (Sleep).
- **Phân tích Chiến thuật & Khắc hệ:** - `Onix` (Rock/Ground) và `Rhyhorn` (Ground/Rock) cùng chịu **×4 từ Water và Grass**, **×2 từ Fighting, Ground, Steel, Ice** — một chiêu `Water Pulse`/`Bubble Beam` hay `Razor Leaf`/`Giga Drain` dễ dàng dứt điểm ngay.
  - Riêng **`Kangaskhan`** thuần hệ **Normal**, chỉ có **1 điểm yếu duy nhất là Fighting (×2)** (và miễn nhiễm **Ghost ×0**). Dùng `Primeape` (`Brick Break`/`Karate Chop`/`Low Kick`) hoặc `Machoke`, hoặc dùng chiến thuật gây Bỏng/Tê liệt + `Leech Seed` để làm suy yếu sức đánh vật lý của Kangaskhan.
- **Phần thưởng chiến thắng:** 2.900 Pokédollar + Thu hồi bảo vật **`Silph Scope`** (Kính quang phổ nhìn thấu hồn ma tại Pokémon Tower) + Mảnh khởi đầu & Bản vẽ **Bộ Dark — *Bộ Dạ Hành Ám Ảnh (Nightstalker Umbra Gear)*** *(PvE Ban đêm, tắt 100% chỉ số PvP Rank)* + Giovanni rút quân về trụ sở bí mật.

#### GYM 4: THỦ LĨNH ERIKA — CHUYÊN GIA HỆ CỎ (GRASS) — CELADON CITY GYM

| STT | #ID | Pokémon | Lv | Hệ | Nội tại | Vật phẩm | HP | ATK | DEF | SpA | SpD | SPD | BST | Điểm yếu Hệ |
| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | #071 | **Victreebel** | Lv.29 | Grass / Poison | Chlorophyll | Không có | 80 | 105 | 65 | 100 | 70 | 70 | **490** | ×2: Fire, Ice, Flying, Psychic |
| 2 | #114 | **Tangela** | Lv.24 | Grass | Chlorophyll | Không có | 65 | 55 | 115 | 100 | 40 | 60 | **435** | ×2: Fire, Ice, Poison, Flying, Bug |
| 3 | #045 | **Vileplume** | Lv.29 | Grass / Poison | Chlorophyll | Sitrus Berry (Hồi 25% HP khi HP ≤ 50%) | 75 | 80 | 85 | 110 | 90 | 50 | **490** | ×2: Fire, Ice, Flying, Psychic |

**Chi tiết Bộ Chiêu Thức & Vai Trò Chiến Thuật (Chuẩn `moves_database.json`):**

| Pokémon (Lv) | Chiêu 1 | Chiêu 2 | Chiêu 3 | Chiêu 4 | Vai trò & Cách hóa giải |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Victreebel** (Lv.29) | **Giga Drain** (Grass / Special, Pow 75, Acc 100%, PP 10) | **Stun Spore** (Grass / Status, Pow —, Acc 75%, PP 30) | **Acid** (Poison / Special, Pow 40, Acc 100%, PP 30) | **Poison Powder** (Poison / Status, Pow —, Acc 75%, PP 35) | Tấn công mạnh (ATK 105, SpA 100), vừa hút máu bằng Giga Drain vừa gây Tê liệt/Độc. |
| **Tangela** (Lv.24) | **Giga Drain** (Grass / Special, Pow 75, Acc 100%, PP 10) | **Ingrain** (Grass / Status, Pow —, Acc —, PP 20) | **Constrict** (Normal / Physical, Pow 10, Acc 100%, PP 35) | **Poison Powder** (Poison / Status, Pow —, Acc 75%, PP 35) | DEF vật lý rất cao (115), tự hồi máu mỗi lượt nhờ Ingrain nhưng SpD cực yếu (40). |
| **Vileplume** (Lv.29) | **Giga Drain** (Grass / Special, Pow 75, Acc 100%, PP 10) | **Stun Spore** (Grass / Status, Pow —, Acc 75%, PP 30) | **Acid** (Poison / Special, Pow 40, Acc 100%, PP 30) | **Sleep Powder** (Grass / Status, Pow —, Acc 75%, PP 15) | Át chủ bài BST 490, SpA 110; gây Ngủ bằng Sleep Powder rồi hồi đầy máu bằng Giga Drain. |

- **Hiệu ứng Nội tại trong trận:** **Chlorophyll**: Nhân đôi SPD dưới trời Nắng gắt (Harsh Sunlight).
- **Phân tích Chiến thuật & Khắc hệ:** - `Victreebel` và `Vileplume` mang hệ kép **Grass / Poison**, chịu **×2 từ Fire, Ice, Flying, Psychic**; kháng **Grass (×0.25)** và **Water, Electric, Fighting, Fairy (×0.5)**.
  - `Tangela` thuần hệ **Grass**, chịu **×2 từ Fire, Ice, Flying, Poison, Bug** (và có SpD chỉ 40 nên bị thiêu rụi cực nhanh bởi chiêu Special Fire/Ice!).
  - **Chiến thuật khắc chế:** Dùng `Charmeleon`/`Growlithe`/`Vulpix`/`Flareon` (`Flamethrower`/`Ember`), `Pidgeotto`/`Fearow`/`Doduo` (`Wing Attack`/`Aerial Ace`), hoặc `Kadabra`/`Hypno` (`Psybeam`/`Psychic` xuyên thủng cả Victreebel và Vileplume). Mang theo vài bình `Awakening`/`Paralyze Heal` hoặc `Chesto Berry` để hóa giải chuỗi `Sleep Powder`/`Stun Spore`.
- **Phần thưởng chiến thắng:** **Rainbow Badge (Huy hiệu Cầu Vồng)** — mở điều kiện dùng **`BFS-06 Strength`** ngoài bản đồ, nâng ngưỡng phục tùng Pokémon trao đổi lên Lv.50 + **`TM04 Giga Drain`** *(tái sử dụng vô hạn)* + Mảnh khởi đầu & Bản vẽ Tier I **Bộ Grass — *Bộ Hiền Giả Rừng Xanh (Verdant Botanist Vestments)*** *(PvE/Hái Berry & Ẩn mình bụi cỏ, tắt 100% chỉ số trong PvP Rank & GvG)* + 2.900 Pokédollar.


#### Bảng TM & Kỹ Năng Địa Hình Thưởng Chương 4 (Chuẩn 60 TM `07` Mục 2.1 & `moves_database.json`)
| Mã Chuẩn | Chiêu thức | Hệ | Phân loại | Power | Accuracy | PP | Mô tả & Cách nhận |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: | :--- |
| **`BFS-02`** | **Flash** | Normal (Thường) | Status (Trạng thái) | — | 100% | 20 | Kỹ năng Địa hình Đồng hành nhận từ Trợ lý GS. Oak tại Route 2 (`SQ-15`, ≥10 loài Pokédex + Boulder Badge) — thắp sáng toàn bộ hang tối Rock Tunnel không chiếm ô chiêu. |
| **`BFS-04`** | **Fly** | Flying (Bay) | Physical (Vật lý) | 90 | 95% | 15 | Kỹ năng Địa hình Đồng hành mở khóa tại căn nhà bí mật phía Tây Bắc Route 16 (`MQ-13`, cần `BFS-01 Cut` & Thunder Badge) — dịch chuyển tức thời giữa các đô thị. |
| **`TM04`** | **Giga Drain** | Grass (Cỏ) | Special (Đặc biệt) | 75 | 100% | 10 | Phần thưởng đánh bại Gym 4 Erika (`MQ-12`, chuẩn `07` Mục 2.1) — gây sát thương Grass Special và hồi 50% lượng sát thương gây ra thành HP. |
| **`TM10`** | **Substitute** | Normal (Thường) | Status (Trạng thái) | — | — | 10 | Phần thưởng phá Sào huyệt Game Corner (`MQ-11`, kèm thưởng sớm `TM09 Protect` & bán tại Celadon Dept. Store Tầng 2) — hy sinh 25% HP tạo hình nhân đỡ đòn và chặn trạng thái xấu. |
| **`TM40`** | **Rock Slide** | Rock (Đá) | Physical (Vật lý) | 75 | 90% | 10 | Rương bí mật tầng B1 **Rock Tunnel** (`MQ-10`, cần `BFS-02 Flash` + `BFS-03 Rock Smash`; bản bảo hiểm tại `MQ-29` Tanoby) — đòn đánh lan hệ Rock 30% gây Choáng. |
| **`TM41`** | **Facade** | Normal (Thường) | Physical (Vật lý) | 70 | 100% | 20 | Rương bí mật Trạm gác ẩn **Route 16** (`SQ-08`, cần `BFS-01 Cut`) — nhân đôi sức mạnh lên 140 khi dính Burn/Poison/Paralysis. |
| **`TM44`** | **Earth Power** | Ground (Đất) | Special (Đặc biệt) | 90 | 100% | 10 | Rương bí mật Khoang Ngầm **Hang Diglett** (`SQ-15`, cần Pokémon biết `Dig` + `BFS-03 Rock Smash`; cũng thưởng tại `SQ-27`) — đòn Ground Special chủ lực 90 sức mạnh. |
| **18 TM Celadon** (`TM09`–`TM26`) | **Thunderbolt** *(đại diện)* | Electric (Điện) | Special (Đặc biệt) | 90 | 100% | 15 | Kho 18 TM thương mại Celadon chuẩn `07` Mục 2.1: Dept. Store Tầng 2–3 bán `TM09 Protect`, `TM10 Substitute`, `TM11 Light Screen`, `TM12 Reflect`, `TM13 Sunny Day`, `TM14 Rain Dance`, `TM15 Sandstorm`, `TM16 Snowscape`, `TM17 Brick Break`, `TM18 Aerial Ace`, `TM19 Thunder Wave`, `TM20 Will O Wisp`; Game Corner đổi `TM21 Thunderbolt`, `TM22 Ice Beam`, `TM23 Shadow Ball`, `TM24 Dark Pulse`, `TM25 Energy Ball`, `TM26 Dazzling Gleam` *(chỉ số ví dụ hiển thị của `TM21 Thunderbolt`)*. |

---

### CHƯƠNG 5: BÍ ẨN THÁP MA & HUY HIỆU LINH HỒN (SOUL BADGE) — LAVENDER & FUCHSIA CITY

- **Khu vực:** Pokémon Tower (1F–7F), Route 12–15, Route 16–18 (Cycling Road), Fuchsia City, Safari Zone (4 Phân khu)
- **Mã nhiệm vụ đối chiếu (`02_quests_and_events.md`):** `MQ-13` (Pokémon Tower), `MQ-14` (Đường Xe Đạp, Safari & Fuchsia Gym) | Phụ: `SQ-06` (Chặng 2–3), `SQ-07`, `SQ-08`, `SQ-12`, `SQ-16` (Chặng 4–5) | Nghiên cứu: `RQ-04` | Raid Endgame: `WE-03`
- **Lưu ý Thứ tự Phi Tuyến Tính (Gym 5 ↔ Gym 6):** Đồng bộ 1-1 giữa `01` và `02` (`02` Phần 2): Chương 5 là tuyến **Fuchsia (`MQ-14` — Soul Badge #5, Koga)** và Chương 6 là tuyến **Saffron & Silph Co. (`MQ-15`→`MQ-17` — Marsh Badge #6, Sabrina)**. Trong thế giới mở MMO, sau khi có `Poké Flute` và `Tea`, người chơi kỳ cựu vẫn có quyền tự do rẽ sang Saffron trước khi xuôi Fuchsia nhưng thứ tự ô Huy hiệu luôn giữ chuẩn #5 Koga → #6 Sabrina.
- **Cấp độ khuyến nghị:** Lv. 28 → Lv. 43
- **Mục tiêu cốt truyện:** Dùng **`Silph Scope`** phá giải bí ẩn **Pokémon Tower (`MQ-13`)**, siêu thoát linh hồn mẹ **Marowak** nhận **`TM23 Shadow Ball`**, **`TM33 Hex`** & **Bộ Linh Mục U Ảnh (Ghost)**, cứu **Mr. Fuji** nhận **`Poké Flute`**, đánh thức **`#143 Snorlax`** (**Sách Truyền Chiêu #19 `Body Slam`** — `SQ-08`), vượt Safari Zone mở **`BFS-05 Surf`** (`MQ-14`), **`BFS-06 Strength`** + **`TM30 Toxic`** (`SQ-12`), thu thập **`TM29 Roost`** & **`TM46 Poison Jab`**, và chinh phục **Gym 5: Koga (`MQ-14`)** giành **`TM05 Sludge Bomb`** & **Bộ Giả Kim Độc Vụ (Poison)**.

#### Diễn biến Cốt truyện & Chuỗi Nhiệm vụ (Quest Chain)
1. **Hành trình Siêu thoát tại Pokémon Tower (7 Tầng):**
   - Mang theo **`Silph Scope`**, quay lại Lavender Town tiến vào ngọn tháp 7 tầng phủ sương tím. Tại tầng 2, chạm trán **Blue** trong một khung cảnh tĩnh lặng khác thường (Blue thoáng hỏi lý do Player đến đây, ẩn giấu nỗi mất mát riêng).
   - Vượt các Channeler bị oán linh khống chế từ tầng 3 đến tầng 5 (tầng 5 có **Vòng tròn Thanh tẩy** hồi 100% HP/PP miễn phí ngay trong phụ bản).
   - **Cao trào Tầng 6:** Bóng ma chặn cầu thang nay bị `Silph Scope` giải trừ ảo ảnh, hiện nguyên hình là **Linh hồn Mẹ `#105 Marowak` (Lv.30)** đã hy sinh khi bảo vệ con mình là Cubone trước sự tàn bạo của Team Rocket. Sau trận chiến đầy xúc động, linh hồn người mẹ yên lòng tan vào ánh sáng ấm áp.
   - **Tầng 7:** Đánh bại Nữ chỉ huy **Ariana** cùng 3 Rocket Grunt, giải cứu **Mr. Fuji** trở về Pokémon House. Để tri ân, ông trao tặng **`Poké Flute`** (cây sáo cổ đánh thức mọi Pokémon ngủ say trong và ngoài trận đấu).
2. **Đánh thức Snorlax & Hai Con Đường tới Fuchsia City:**
   - Người chơi có thể chọn tuyến Đông qua **Route 12–15** (cầu gỗ ven biển câu cá, lấy **`Super Rod`** và gặp Trợ lý Oak tại Route 15 nhận **`Exp. Share`** khi có ≥30 loài Pokédex — `RQ-02`) hoặc tuyến Tây qua **Route 16–17–18 (Cycling Road)** bằng xe đạp trượt dốc. Cả hai tuyến đều có một chú **`#143 Snorlax` (Lv.30)** nằm chắn ngang; thổi **`Poké Flute`** để đánh thức và bắt giữ!
3. **Fuchsia City & Thám hiểm Safari Zone:**
   - Tới thành phố sinh thái phía Nam Kanto. Ghé nhà Fishing Guru nhận **`Good Rod`**.
   - Bước vào **Safari Zone** (phí 500 Pokédollar cho 30 Safari Ball và giới hạn 600 bước — trong MMO có bảng xếp hạng **Safari Hunter** hàng tuần). Băng qua 4 phân khu (Center → East → North → West) săn các loài cực hiếm (`Chansey`, `Tauros`, `Kangaskhan`, `Scyther`, `Pinsir`, `Dratini`), nhặt bộ răng vàng **`Gold Teeth`**, khám phá rương đầm lầy phía Tây lấy **`TM46 Poison Jab`** (khi có Surf) và bước vào **Secret House** mở khóa kỹ năng địa hình **`BFS-05 Surf` (Lướt Sóng)**.
   - Mang **`Gold Teeth`** trả cho ông quản khu Warden tại Fuchsia City (`SQ-12`) để mở khóa **`BFS-06 Strength` (Đẩy Đá Khổng Lồ)** và nhận **`TM30 Toxic`** *(chuẩn `07` Mục 2.1 & `02` `SQ-12`; còn `Stomping Tantrum` là **Sách Truyền Chiêu #21** tại Sư phụ Fuchsia/Cinnabar & `WE-12` BP Shop)*.
4. **Mê cung Tường Vô Hình & Thử thách Fuchsia Gym:**
   - Toàn bộ sàn đấu Fuchsia Gym được chia cắt bởi những **Bức tường kính vô hình** (khi di chuyển sát tường sẽ hiện chấm phản quang mờ nhạt; người chơi cần đi vòng theo mép tường bên phải và phía trên để vòng vào tâm võ đài).
   - Đối đầu **Koga** — Bậc thầy Nhẫn giả hệ Độc, người luôn kết hợp chiến thuật bào mòn trạng thái (`Toxic`), gây mù (`Smokescreen`/`Minimize`) và bom tự nổ (`Self-Destruct`).

#### Hệ Sinh Thái Pokémon Hoang Dã Chương 5
| Khu vực | Pokémon Hoang dã (Hệ) | Cấp độ | Ghi chú Sinh thái |
| :--- | :--- | :---: | :--- |
| **Pokémon Tower (3F–7F)** | `#092 Gastly` (Ghost/Poison), `#093 Haunter` (Ghost/Poison), `#104 Cubone` (Ground) | Lv. 13–20 | Nơi duy nhất bắt `Gastly`/`Haunter` và `Cubone` trong cốt truyện chính |
| **Route 12–18** | `#084 Doduo` (Normal/Flying), `#048 Venonat` (Bug/Poison), `#043 Oddish`/`#044 Gloom`, `#069 Bellsprout`/`#070 Weepinbell`, `#132 Ditto` (Normal) | Lv. 22–30 | `Dodrio` là Pokémon hệ Flying vật lý nhanh mạnh nhất Kanto; `Ditto` bắt ở Route 13–15 phục vụ lai giống ở Sevii |
| **Safari Zone (4 Phân khu)** | `#111 Rhyhorn`, `#102 Exeggcute`, `#113 Chansey` (Hiếm 4%), `#128 Tauros` (Hiếm 4%), `#115 Kangaskhan` (Hiếm 4%), `#123 Scyther` (Hiếm 4%), `#127 Pinsir` (Hiếm 4%), `#147 Dratini` (Câu bằng Super Rod) | Lv. 22–33 | Kho báu Pokémon mạnh bậc nhất toàn vùng Kanto trước Liên minh |

#### Trận 5.1A — Kình địch Blue tại Tầng 2 Pokémon Tower (Nếu Player chọn Bulbasaur)

| STT | #ID | Pokémon | Lv | Hệ | Nội tại | Vật phẩm | HP | ATK | DEF | SpA | SpD | SPD | BST | Điểm yếu Hệ |
| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | #017 | **Pidgeotto** | Lv.25 | Normal / Flying | Keen Eye | Không có | 63 | 60 | 55 | 50 | 50 | 71 | **349** | ×2: Electric, Ice, Rock |
| 2 | #130 | **Gyarados** | Lv.23 | Water / Flying | Intimidate | Không có | 95 | 125 | 79 | 60 | 100 | 81 | **540** | ×4: Electric; ×2: Rock |
| 3 | #102 | **Exeggcute** | Lv.22 | Grass / Psychic | Chlorophyll | Không có | 60 | 40 | 80 | 60 | 45 | 40 | **325** | ×4: Bug; ×2: Fire, Ice, Poison, Flying, Ghost, Dark |
| 4 | #064 | **Kadabra** | Lv.20 | Psychic | Synchronize | Không có | 40 | 35 | 30 | 120 | 70 | 105 | **400** | ×2: Bug, Ghost, Dark |
| 5 | #005 | **Charmeleon** | Lv.25 | Fire | Blaze | Không có | 58 | 64 | 58 | 80 | 65 | 80 | **405** | ×2: Water, Ground, Rock |

**Chi tiết Bộ Chiêu Thức & Vai Trò Chiến Thuật (Chuẩn `moves_database.json`):**

| Pokémon (Lv) | Chiêu 1 | Chiêu 2 | Chiêu 3 | Chiêu 4 | Vai trò & Cách hóa giải |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Pidgeotto** (Lv.25) | **Sand Attack** (Ground / Status, Pow —, Acc 100%, PP 15) | **Gust** (Flying / Special, Pow 40, Acc 100%, PP 35) | **Quick Attack** (Normal / Physical, Pow 40, Acc 100%, PP 30) | **Whirlwind** (Normal / Status, Pow —, Acc —, PP 20) | Tiên phong hệ Flying. |
| **Gyarados** (Lv.23) | **Thrash** (Normal / Physical, Pow 120, Acc 100%, PP 10) | **Bite** (Dark / Physical, Pow 60, Acc 100%, PP 25) | **Leer** (Normal / Status, Pow —, Acc 100%, PP 30) | **Dragon Rage** (Dragon / Special, Pow —, Acc 100%, PP 10) | Intimidate hạ ATK, Dragon Rage luôn gây cố định 40 sát thương cực đau ở Lv.23! |
| **Exeggcute** (Lv.22) | **Barrage** (Normal / Physical, Pow 15, Acc 85%, PP 20) | **Hypnosis** (Psychic / Status, Pow —, Acc 60%, PP 20) | **Reflect** (Psychic / Status, Pow —, Acc —, PP 20) | **Leech Seed** (Grass / Status, Pow —, Acc 90%, PP 10) | Gây Ngủ bằng Hypnosis và dựng tường Reflect. |
| **Kadabra** (Lv.20) | **Confusion** (Psychic / Special, Pow 50, Acc 100%, PP 25) | **Disable** (Normal / Status, Pow —, Acc 100%, PP 20) | **Psybeam** (Psychic / Special, Pow 65, Acc 100%, PP 20) | **Recover** (Normal / Status, Pow —, Acc —, PP 5) | SpA 120 với Psybeam khắc hệ Poison của Ivysaur. |
| **Charmeleon** (Lv.25) | **Ember** (Fire / Special, Pow 40, Acc 100%, PP 25) | **Metal Claw** (Steel / Physical, Pow 50, Acc 95%, PP 35) | **Smokescreen** (Normal / Status, Pow —, Acc 100%, PP 20) | **Rage** (Normal / Physical, Pow 20, Acc 100%, PP 20) | Át chủ bài hệ Fire. |

- **Hiệu ứng Nội tại trong trận:** **Keen Eye**: Ngăn bị giảm Độ chính xác (Accuracy); **Intimidate**: Giảm 1 bậc ATK của đối thủ khi ra sân; **Chlorophyll**: Nhân đôi SPD dưới trời Nắng gắt (Harsh Sunlight); **Synchronize**: Truyền ngược Bỏng, Tê liệt hoặc Trúng độc sang kẻ gây ra; **Blaze**: Tăng 1.5× sát thương chiêu Fire khi HP ≤ 1/3.
- **Phân tích Chiến thuật & Khắc hệ:** Blue lần đầu đưa **`Gyarados`** (BST 540, yếu **Electric ×4**, **Rock ×2**) và `Exeggcute` (yếu **Bug ×4**, **Fire/Ice/Flying/Poison/Ghost/Dark ×2**) vào đội hình. Hãy chuẩn bị 1 Pokémon hệ Electric (`Pikachu`/`Jolteon`/`Voltorb`) hạ chớp nhoáng cả `Pidgeotto` lẫn `Gyarados`, và cẩn trọng chiêu **Dragon Rage** (cố định 40 HP sát thương!).
- **Phần thưởng chiến thắng:** 900 Pokédollar + Khoảnh khắc trầm lắng hé lộ sự trưởng thành của Blue.

#### Trận 5.1B — Kình địch Blue tại Tầng 2 Pokémon Tower (Nếu Player chọn Charmander)

| STT | #ID | Pokémon | Lv | Hệ | Nội tại | Vật phẩm | HP | ATK | DEF | SpA | SpD | SPD | BST | Điểm yếu Hệ |
| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | #017 | **Pidgeotto** | Lv.25 | Normal / Flying | Keen Eye | Không có | 63 | 60 | 55 | 50 | 50 | 71 | **349** | ×2: Electric, Ice, Rock |
| 2 | #058 | **Growlithe** | Lv.23 | Fire | Intimidate | Không có | 55 | 70 | 45 | 70 | 50 | 60 | **350** | ×2: Water, Ground, Rock |
| 3 | #102 | **Exeggcute** | Lv.22 | Grass / Psychic | Chlorophyll | Không có | 60 | 40 | 80 | 60 | 45 | 40 | **325** | ×4: Bug; ×2: Fire, Ice, Poison, Flying, Ghost, Dark |
| 4 | #064 | **Kadabra** | Lv.20 | Psychic | Synchronize | Không có | 40 | 35 | 30 | 120 | 70 | 105 | **400** | ×2: Bug, Ghost, Dark |
| 5 | #008 | **Wartortle** | Lv.25 | Water | Torrent | Không có | 59 | 63 | 80 | 65 | 80 | 58 | **405** | ×2: Grass, Electric |

**Chi tiết Bộ Chiêu Thức & Vai Trò Chiến Thuật (Chuẩn `moves_database.json`):**

| Pokémon (Lv) | Chiêu 1 | Chiêu 2 | Chiêu 3 | Chiêu 4 | Vai trò & Cách hóa giải |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Pidgeotto** (Lv.25) | **Sand Attack** (Ground / Status, Pow —, Acc 100%, PP 15) | **Gust** (Flying / Special, Pow 40, Acc 100%, PP 35) | **Quick Attack** (Normal / Physical, Pow 40, Acc 100%, PP 30) | **Whirlwind** (Normal / Status, Pow —, Acc —, PP 20) | Tiên phong hệ Flying. |
| **Growlithe** (Lv.23) | **Bite** (Dark / Physical, Pow 60, Acc 100%, PP 25) | **Roar** (Normal / Status, Pow —, Acc —, PP 20) | **Ember** (Fire / Special, Pow 40, Acc 100%, PP 25) | **Leer** (Normal / Status, Pow —, Acc 100%, PP 30) | Giảm ATK bằng Intimidate và gây sát thương Fire. |
| **Exeggcute** (Lv.22) | **Confusion** (Psychic / Special, Pow 50, Acc 100%, PP 25) | **Hypnosis** (Psychic / Status, Pow —, Acc 60%, PP 20) | **Reflect** (Psychic / Status, Pow —, Acc —, PP 20) | **Leech Seed** (Grass / Status, Pow —, Acc 90%, PP 10) | Dựng Reflect và gây Ngủ. |
| **Kadabra** (Lv.20) | **Confusion** (Psychic / Special, Pow 50, Acc 100%, PP 25) | **Disable** (Normal / Status, Pow —, Acc 100%, PP 20) | **Psybeam** (Psychic / Special, Pow 65, Acc 100%, PP 20) | **Recover** (Normal / Status, Pow —, Acc —, PP 5) | Tấn công Special mạnh, DEF vật lý rất mỏng. |
| **Wartortle** (Lv.25) | **Water Gun** (Water / Special, Pow 40, Acc 100%, PP 25) | **Bite** (Dark / Physical, Pow 60, Acc 100%, PP 25) | **Withdraw** (Water / Status, Pow —, Acc —, PP 40) | **Rapid Spin** (Normal / Physical, Pow 50, Acc 100%, PP 40) | Át chủ bài hệ Water chống chịu tốt. |

- **Hiệu ứng Nội tại trong trận:** **Keen Eye**: Ngăn bị giảm Độ chính xác (Accuracy); **Intimidate**: Giảm 1 bậc ATK của đối thủ khi ra sân; **Chlorophyll**: Nhân đôi SPD dưới trời Nắng gắt (Harsh Sunlight); **Synchronize**: Truyền ngược Bỏng, Tê liệt hoặc Trúng độc sang kẻ gây ra; **Torrent**: Tăng 1.5× sát thương chiêu Water khi HP ≤ 1/3.
- **Phân tích Chiến thuật & Khắc hệ:** Dùng `Charmeleon` đốt nhanh `Exeggcute`, dùng `Vaporeon`/`Gyarados`/`Diglett` xử lý `Growlithe`, và dùng `Jolteon`/`Pikachu`/`Gloom` kết liễu `Pidgeotto` và `Wartortle`.
- **Phần thưởng chiến thắng:** 900 Pokédollar + Khoảnh khắc trầm lắng của Blue.

#### Trận 5.1C — Kình địch Blue tại Tầng 2 Pokémon Tower (Nếu Player chọn Squirtle)

| STT | #ID | Pokémon | Lv | Hệ | Nội tại | Vật phẩm | HP | ATK | DEF | SpA | SpD | SPD | BST | Điểm yếu Hệ |
| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | #017 | **Pidgeotto** | Lv.25 | Normal / Flying | Keen Eye | Không có | 63 | 60 | 55 | 50 | 50 | 71 | **349** | ×2: Electric, Ice, Rock |
| 2 | #130 | **Gyarados** | Lv.23 | Water / Flying | Intimidate | Không có | 95 | 125 | 79 | 60 | 100 | 81 | **540** | ×4: Electric; ×2: Rock |
| 3 | #058 | **Growlithe** | Lv.22 | Fire | Intimidate | Không có | 55 | 70 | 45 | 70 | 50 | 60 | **350** | ×2: Water, Ground, Rock |
| 4 | #064 | **Kadabra** | Lv.20 | Psychic | Synchronize | Không có | 40 | 35 | 30 | 120 | 70 | 105 | **400** | ×2: Bug, Ghost, Dark |
| 5 | #002 | **Ivysaur** | Lv.25 | Grass / Poison | Overgrow | Không có | 60 | 62 | 63 | 80 | 80 | 60 | **405** | ×2: Fire, Ice, Flying, Psychic |

**Chi tiết Bộ Chiêu Thức & Vai Trò Chiến Thuật (Chuẩn `moves_database.json`):**

| Pokémon (Lv) | Chiêu 1 | Chiêu 2 | Chiêu 3 | Chiêu 4 | Vai trò & Cách hóa giải |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Pidgeotto** (Lv.25) | **Sand Attack** (Ground / Status, Pow —, Acc 100%, PP 15) | **Gust** (Flying / Special, Pow 40, Acc 100%, PP 35) | **Quick Attack** (Normal / Physical, Pow 40, Acc 100%, PP 30) | **Whirlwind** (Normal / Status, Pow —, Acc —, PP 20) | Tiên phong hệ Flying. |
| **Gyarados** (Lv.23) | **Thrash** (Normal / Physical, Pow 120, Acc 100%, PP 10) | **Bite** (Dark / Physical, Pow 60, Acc 100%, PP 25) | **Leer** (Normal / Status, Pow —, Acc 100%, PP 30) | **Dragon Rage** (Dragon / Special, Pow —, Acc 100%, PP 10) | Áp lực Intimidate và Dragon Rage 40 sát thương chuẩn. |
| **Growlithe** (Lv.22) | **Bite** (Dark / Physical, Pow 60, Acc 100%, PP 25) | **Roar** (Normal / Status, Pow —, Acc —, PP 20) | **Ember** (Fire / Special, Pow 40, Acc 100%, PP 25) | **Leer** (Normal / Status, Pow —, Acc 100%, PP 30) | Hạ ATK tiếp lần 2 bằng Intimidate. |
| **Kadabra** (Lv.20) | **Confusion** (Psychic / Special, Pow 50, Acc 100%, PP 25) | **Disable** (Normal / Status, Pow —, Acc 100%, PP 20) | **Psybeam** (Psychic / Special, Pow 65, Acc 100%, PP 20) | **Recover** (Normal / Status, Pow —, Acc —, PP 5) | Sát thương Psychic cao bằng Psybeam. |
| **Ivysaur** (Lv.25) | **Vine Whip** (Grass / Physical, Pow 45, Acc 100%, PP 25) | **Razor Leaf** (Grass / Physical, Pow 55, Acc 95%, PP 25) | **Leech Seed** (Grass / Status, Pow —, Acc 90%, PP 10) | **Sleep Powder** (Grass / Status, Pow —, Acc 75%, PP 15) | Át chủ bài Grass/Poison gây Ngủ và hút máu. |

- **Hiệu ứng Nội tại trong trận:** **Keen Eye**: Ngăn bị giảm Độ chính xác (Accuracy); **Intimidate**: Giảm 1 bậc ATK của đối thủ khi ra sân; **Synchronize**: Truyền ngược Bỏng, Tê liệt hoặc Trúng độc sang kẻ gây ra; **Overgrow**: Tăng 1.5× sát thương chiêu Grass khi HP ≤ 1/3.
- **Phân tích Chiến thuật & Khắc hệ:** Khắc chế `Gyarados` bằng chiêu **Electric (×4)**, dùng `Wartortle` hạ `Growlithe` và `Kadabra` (bằng `Bite` Dark ×2!), sau đó dùng Pokémon hệ Fire/Flying/Psychic hạ nhanh `Ivysaur`.
- **Phần thưởng chiến thắng:** 900 Pokédollar + Khoảnh khắc trầm lắng của Blue.

#### TRẬN CAO TRÀO 5.2 — LINH HỒN MẸ MAROWAK (Tầng 6 Pokémon Tower — Sau khi dùng Silph Scope)

| STT | #ID | Pokémon | Lv | Hệ | Nội tại | Vật phẩm | HP | ATK | DEF | SpA | SpD | SPD | BST | Điểm yếu Hệ |
| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | #105 | **Marowak** | Lv.30 | Ground | Rock Head | Thick Club (Tăng sức mạnh ký ức — Không rơi, Không thể bắt bằng Poké Ball) | 60 | 80 | 110 | 50 | 80 | 45 | **425** | ×2: Water, Grass, Ice |

**Chi tiết Bộ Chiêu Thức & Vai Trò Chiến Thuật (Chuẩn `moves_database.json`):**

| Pokémon (Lv) | Chiêu 1 | Chiêu 2 | Chiêu 3 | Chiêu 4 | Vai trò & Cách hóa giải |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Marowak** (Lv.30) | **Bonemerang** (Ground / Physical, Pow 50, Acc 90%, PP 10) | **Bone Club** (Ground / Physical, Pow 65, Acc 85%, PP 20) | **Headbutt** (Normal / Physical, Pow 70, Acc 100%, PP 15) | **Thrash** (Normal / Physical, Pow 120, Acc 100%, PP 10) | Boss Cốt truyện bất khả xâm phạm (Uncatchable Spirit); Bonemerang đánh 2 lần liên tiếp (50×2 = 100 Power) cực uy lực! |

- **Hiệu ứng Nội tại trong trận:** **Rock Head**: Miễn nhiễm sát thương phản đòn (Recoil).
- **Phân tích Chiến thuật & Khắc hệ:** `Marowak` thuần hệ **Ground**, yếu **Water (×2), Grass (×2), Ice (×2)** và **miễn nhiễm Electric (×0)**, kháng **Poison, Rock (×0.5)**. Vì **Bonemerang** đánh 2 lượt xuyên qua cả Substitute/Sturdy, hãy tung Pokémon hệ **Flying** hoặc có **Levitate** (`Pidgeotto`, `Gyarados`, `Haunter`) để miễn nhiễm hoàn toàn Ground (×0), hoặc dùng Pokémon hệ **Water/Grass** đánh Special vào SpD 80 (thấp hơn DEF 110) để nhanh chóng giải thoát linh hồn người mẹ tội nghiệp.
- **Phần thưởng chiến thắng:** Linh hồn Marowak mỉm cười tan biến trong ánh sáng siêu thoát, mở cầu thang lên Tầng 7 giải cứu Mr. Fuji + **`TM23 Shadow Ball`** & **`TM33 Hex`** (`MQ-13`) + Mảnh khởi đầu & Bản vẽ **Bộ Ghost — *Bộ Linh Mục U Ảnh (Phantom Medium Haori)*** *(PvE Ban đêm/Sương mù, tắt 100% chỉ số PvP Rank & GvG)* + Thành tựu cốt truyện **'Khúc Ru Lavender'**.

#### Trận 5.3 (Mini-Boss Team Rocket) — Nữ Chỉ Huy Ariana tại Đỉnh Pokémon Tower (Tầng 7)

| STT | #ID | Pokémon | Lv | Hệ | Nội tại | Vật phẩm | HP | ATK | DEF | SpA | SpD | SPD | BST | Điểm yếu Hệ |
| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | #024 | **Arbok** | Lv.28 | Poison | Intimidate | Không có | 60 | 95 | 69 | 65 | 79 | 80 | **448** | ×2: Ground, Psychic |
| 2 | #045 | **Vileplume** | Lv.30 | Grass / Poison | Chlorophyll | Không có | 75 | 80 | 85 | 110 | 90 | 50 | **490** | ×2: Fire, Ice, Flying, Psychic |

**Chi tiết Bộ Chiêu Thức & Vai Trò Chiến Thuật (Chuẩn `moves_database.json`):**

| Pokémon (Lv) | Chiêu 1 | Chiêu 2 | Chiêu 3 | Chiêu 4 | Vai trò & Cách hóa giải |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Arbok** (Lv.28) | **Glare** (Normal / Status, Pow —, Acc 100%, PP 30) | **Bite** (Dark / Physical, Pow 60, Acc 100%, PP 25) | **Acid** (Poison / Special, Pow 40, Acc 100%, PP 30) | **Screech** (Normal / Status, Pow —, Acc 85%, PP 40) | Gây Tê liệt xuyên hệ bằng Glare và giảm ATK khi ra sân. |
| **Vileplume** (Lv.30) | **Giga Drain** (Grass / Special, Pow 75, Acc 100%, PP 10) | **Sleep Powder** (Grass / Status, Pow —, Acc 75%, PP 15) | **Acid** (Poison / Special, Pow 40, Acc 100%, PP 30) | **Petal Dance** (Grass / Special, Pow 120, Acc 100%, PP 10) | Kiểm soát trận đấu bằng Sleep Powder và Giga Drain. |

- **Hiệu ứng Nội tại trong trận:** **Intimidate**: Giảm 1 bậc ATK của đối thủ khi ra sân; **Chlorophyll**: Nhân đôi SPD dưới trời Nắng gắt (Harsh Sunlight).
- **Phân tích Chiến thuật & Khắc hệ:** Cả `Arbok` lẫn `Vileplume` đều mang hệ **Poison**, chịu **×2 từ Psychic**! Một chú `Kadabra`/`Hypno`/`Mr. Mime` (hoặc Pokémon hệ Fire/Flying cho Vileplume và Ground cho Arbok) sẽ nhanh chóng đánh tan đội hình giữ con tin của Ariana.
- **Phần thưởng chiến thắng:** 1.800 Pokédollar + Giải cứu thành công **Mr. Fuji** → Nhận bảo vật **`Poké Flute`** tại Pokémon House!

#### SỰ KIỆN TĨNH 5.4 — ĐÁNH THỨC NGƯỜI KHỔNG LỒ NGỦ SAY #143 SNORLAX (Route 12 & Route 16)

| STT | #ID | Pokémon | Lv | Hệ | Nội tại | Vật phẩm | HP | ATK | DEF | SpA | SpD | SPD | BST | Điểm yếu Hệ |
| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | #143 | **Snorlax** | Lv.30 | Normal | Thick Fat | Chesto Berry (Tự tỉnh dậy ngay lần đầu dùng Rest!) | 160 | 110 | 65 | 65 | 110 | 30 | **540** | ×2: Fighting; (Lưu ý: Thick Fat giảm 50% sát thương Fire & Ice) |

**Chi tiết Bộ Chiêu Thức & Vai Trò Chiến Thuật (Chuẩn `moves_database.json`):**

| Pokémon (Lv) | Chiêu 1 | Chiêu 2 | Chiêu 3 | Chiêu 4 | Vai trò & Cách hóa giải |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Snorlax** (Lv.30) | **Headbutt** (Normal / Physical, Pow 70, Acc 100%, PP 15) | **Yawn** (Normal / Status, Pow —, Acc —, PP 10) | **Rest** (Psychic / Status, Pow —, Acc —, PP 5) | **Snore** (Normal / Special, Pow 50, Acc 100%, PP 15) | Bức tường HP 160 / SpD 110 khổng lồ! Kháng một nửa Fire & Ice nhờ Thick Fat, liên tục hồi đầy HP bằng Rest. |

- **Hiệu ứng Nội tại trong trận:** **Thick Fat**: Giảm một nửa sát thương nhận từ chiêu Fire và Ice.
- **Phân tích Chiến thuật & Khắc hệ:** `Snorlax` thuần hệ **Normal**, chỉ yếu duy nhất **Fighting (×2)** và **miễn nhiễm Ghost (×0)**. Tuy nhiên DEF vật lý gốc chỉ 65 (so với SpD 110), nên dùng đòn vật lý vừa phải (tránh OHKO nếu muốn bắt!) để đưa về vạch đỏ. **Mẹo bắt chuẩn xác (Capture Rate = 25):** Dùng `Haunter`/`Gengar` miễn nhiễm hoàn toàn `Headbutt` và `Snore` (Normal ×0!), gây Ngủ hoặc Tê liệt ngay sau khi Snorlax tiêu thụ `Chesto Berry`, rồi ném `Great Ball` hoặc `Ultra Ball`. Có tổng cộng **2 cơ hội bắt Snorlax** (Route 12 và Route 16).
- **Phần thưởng chiến thắng:** Sở hữu một trong những Pokémon mạnh nhất cốt truyện Kanto (**BST 540**) + Mở thông hoàn toàn **Route 12** và **Route 17 Cycling Road** hướng về Fuchsia City!

#### GYM 5: THỦ LĨNH KOGA — BẬC THẦY NHẪN THUẬT HỆ ĐỘC (POISON) — FUCHSIA CITY GYM

| STT | #ID | Pokémon | Lv | Hệ | Nội tại | Vật phẩm | HP | ATK | DEF | SpA | SpD | SPD | BST | Điểm yếu Hệ |
| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | #109 | **Koffing** | Lv.37 | Poison | Levitate | Không có | 40 | 65 | 95 | 60 | 45 | 35 | **340** | ×2: Ground, Psychic; (Lưu ý: Levitate miễn nhiễm Ground ×0) |
| 2 | #089 | **Muk** | Lv.39 | Poison | Sticky Hold | Không có | 105 | 105 | 75 | 65 | 100 | 50 | **500** | ×2: Ground, Psychic |
| 3 | #109 | **Koffing** | Lv.37 | Poison | Levitate | Không có | 40 | 65 | 95 | 60 | 45 | 35 | **340** | ×2: Ground, Psychic; (Lưu ý: Levitate miễn nhiễm Ground ×0) |
| 4 | #110 | **Weezing** | Lv.43 | Poison | Levitate | Sitrus Berry (Hồi 25% HP khi HP ≤ 50%) | 65 | 90 | 120 | 85 | 70 | 60 | **490** | ×2: Ground, Psychic; (Lưu ý: Levitate miễn nhiễm Ground ×0) |

**Chi tiết Bộ Chiêu Thức & Vai Trò Chiến Thuật (Chuẩn `moves_database.json`):**

| Pokémon (Lv) | Chiêu 1 | Chiêu 2 | Chiêu 3 | Chiêu 4 | Vai trò & Cách hóa giải |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Koffing** (Lv.37) | **Sludge** (Poison / Special, Pow 65, Acc 100%, PP 20) | **Smokescreen** (Normal / Status, Pow —, Acc 100%, PP 20) | **Self Destruct** (Normal / Physical, Pow 200, Acc 100%, PP 5) | **Toxic** (Poison / Status, Pow —, Acc 90%, PP 10) | Rải Toxic, giảm độ chính xác bằng Smokescreen và sẵn sàng Self-Destruct (Power 200). |
| **Muk** (Lv.39) | **Sludge** (Poison / Special, Pow 65, Acc 100%, PP 20) | **Minimize** (Normal / Status, Pow —, Acc —, PP 10) | **Acid Armor** (Poison / Status, Pow —, Acc —, PP 20) | **Toxic** (Poison / Status, Pow —, Acc 90%, PP 10) | Cực kỳ khó chịu nếu để cộng dồn Minimize (Né tránh) và Acid Armor (+2 DEF)! Yếu Ground & Psychic (×2). |
| **Koffing** (Lv.37) | **Sludge** (Poison / Special, Pow 65, Acc 100%, PP 20) | **Smokescreen** (Normal / Status, Pow —, Acc 100%, PP 20) | **Self Destruct** (Normal / Physical, Pow 200, Acc 100%, PP 5) | **Toxic** (Poison / Status, Pow —, Acc 90%, PP 10) | Bẫy tự nổ thứ hai làm hao hụt đội hình trước khi Weezing ra sân. |
| **Weezing** (Lv.43) | **Sludge** (Poison / Special, Pow 65, Acc 100%, PP 20) | **Smokescreen** (Normal / Status, Pow —, Acc 100%, PP 20) | **Toxic** (Poison / Status, Pow —, Acc 90%, PP 10) | **Self Destruct** (Normal / Physical, Pow 200, Acc 100%, PP 5) | Át chủ bài Lv.43 có DEF 120 cực cứng và Levitate miễn nhiễm Ground; có thể tung Self-Destruct khi thấp máu. |

- **Hiệu ứng Nội tại trong trận:** **Levitate**: Lơ lửng, miễn nhiễm hoàn toàn các chiêu hệ Ground; **Sticky Hold**: Ngăn vật phẩm cầm tay bị cướp hoặc đánh rơi.
- **Phân tích Chiến thuật & Khắc hệ:** **Bẫy chiến thuật lớn nhất của Gym 5 Koga:** Dù toàn đội hình đều thuần hệ **Poison** (trên lý thuyết yếu **Ground ×2** và **Psychic ×2**), nhưng cả **2 `Koffing` và át chủ bài `Weezing` đều sở hữu nội tại `Levitate` miễn nhiễm hoàn toàn hệ Ground (×0)!** Chỉ duy nhất `Muk` dính sát thương từ `Dig`/`Earthquake`.
  - **Khắc chế tối ưu:** (1) Dùng Pokémon hệ **Psychic** (`Kadabra`/`Alakazam`, `Hypno`, `Mr. Mime`, `Starmie`, `Exeggutor`) tung `Psychic`/`Psybeam` — đánh thẳng vào **điểm yếu ×2 xuyên qua `Levitate`** lẫn chỉ số SpD thấp hơn DEF (Weezing DEF 120 nhưng SpD chỉ 70!). (2) Chiêu **`Shock Wave`** hoặc **`Aerial Ace`** (độ chính xác tuyệt đối) khắc chế triệt để trò `Minimize` của `Muk` và `Smokescreen` của `Weezing`. (3) Pokémon hệ **Steel** (`Magneton`) miễn nhiễm hoàn toàn chiêu Poison (`Toxic`/`Sludge` ×0!) và kháng `Self-Destruct` (×0.5)!
- **Phần thưởng chiến thắng:** **Soul Badge (Huy hiệu Linh Hồn)** — mở điều kiện dùng **`BFS-05 Surf`** ngoài bản đồ, tăng 10% DEF cho đội hình trong PvE + **`TM05 Sludge Bomb`** *(tái sử dụng vô hạn — chuẩn `07` Mục 2.1 & `02` `MQ-14`; riêng **`TM30 Toxic`** nhận tại `SQ-12` trả Răng Vàng Safari)* + Mảnh khởi đầu & Bản vẽ Tier I **Bộ Poison — *Bộ Giả Kim Độc Vụ (Venom Alchemist Shroud)*** *(PvE/Kháng đầm lầy độc, tắt 100% chỉ số trong PvP Rank & GvG)* + 4.300 Pokédollar.


#### Bảng TM, Sách Truyền Chiêu & Kỹ Năng Địa Hình Thưởng Chương 5 (Chuẩn 60 TM + 35 Sách Truyền Chiêu `07` Mục 2 & `moves_database.json`)
| Mã Chuẩn | Chiêu thức | Hệ | Phân loại | Power | Accuracy | PP | Mô tả & Cách nhận |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: | :--- |
| **`BFS-05`** | **Surf** | Water (Nước) | Special (Đặc biệt) | 90 | 100% | 15 | Kỹ năng Địa hình Đồng hành mở khóa tại **Secret House** phía Tây Safari Zone (`MQ-14`, cần Soul Badge) — lướt sóng trên toàn bộ biển sông Kanto–Sevii không chiếm ô chiêu. |
| **`BFS-06`** | **Strength** | Normal (Thường) | Physical (Vật lý) | 80 | 100% | 15 | Kỹ năng Địa hình Đồng hành nhận từ Quản khu Safari Warden sau khi trả `Gold Teeth` (`SQ-12`, cần Rainbow Badge) — đẩy tảng đá giải đố tại Seafoam Islands, Victory Road và Tanoby Key. |
| **`TM05`** | **Sludge Bomb** | Poison (Độc) | Special (Đặc biệt) | 90 | 100% | 10 | Phần thưởng đánh bại Gym 5 Koga (`MQ-14`, chuẩn `07` Mục 2.1 & `02` Mục 0.4) — chiêu Poison Special mạnh nhất phổ thông (Power 90, 30% gây Độc). |
| **`TM30`** | **Toxic** | Poison (Độc) | Status (Trạng thái) | — | 90% | 10 | Phần thưởng trả `Gold Teeth` cho Quản khu Safari Warden Fuchsia (`SQ-12`, trao kèm `BFS-06 Strength`) — gây Kịch độc (Badly Poisoned) tăng sát thương theo từng lượt. |
| **`TM23`** | **Shadow Ball** | Ghost (Ma) | Special (Đặc biệt) | 80 | 100% | 15 | Phần thưởng thanh tẩy **Pokémon Tower Lavender** (`MQ-13`; cũng đổi tại Celadon Game Corner & rơi tại Raid `WE-03`) — chiêu Ghost Special chuẩn mực (20% giảm SpD). |
| **`TM33`** | **Hex** | Ghost (Ma) | Special (Đặc biệt) | 65 | 100% | 10 | Phần thưởng thanh tẩy **Pokémon Tower 7F** (`MQ-13`) & đổi Spectral Raid Emblems (`WE-03`) — nhân đôi sức mạnh lên 130 khi mục tiêu dính Trạng thái chính. |
| **`TM29`** | **Roost** | Flying (Bay) | Status (Trạng thái) | — | — | 5 | Phần thưởng `MQ-14` / `SQ-06` (Thử thách Nhà Điểu Học Route 12) — hồi 50% Max HP và tạm bỏ hệ Flying đến hết lượt. |
| **`TM46`** | **Poison Jab** | Poison (Độc) | Physical (Vật lý) | 80 | 100% | 20 | Rương Đầm Lầy Phía Tây Safari Fuchsia (`MQ-14` / `SQ-12`, cần `BFS-05 Surf`) — đòn Poison Physical 80 sức mạnh (30% gây Độc). |
| **Sách Truyền Chiêu #19** | **Body Slam** | Normal (Thường) | Physical (Vật lý) | 85 | 100% | 15 | Phần thưởng đánh thức `#143 Snorlax` (`SQ-08`, chuẩn `07` Mục 2.3) — đòn Normal Physical 85 sức mạnh kèm 30% gây Tê liệt. *(Kèm Sách Truyền Chiêu #22 `Bulldoze` tại `SQ-07` Lavender và #21 `Stomping Tantrum` tại Sư phụ Fuchsia/Cinnabar.)* |

---

### CHƯƠNG 6: CUỘC GIẢI CỨU SILPH CO. & HUY HIỆU ĐẦM LẦY (MARSH BADGE) — SAFFRON CITY

- **Khu vực:** Saffron City, Fighting Dojo, Tòa nhà Tập đoàn Silph Co. (11 Tầng), Saffron City Gym
- **Mã nhiệm vụ đối chiếu (`02_quests_and_events.md`):** `MQ-15` (Xâm nhập Saffron), `MQ-16` (Giải cứu Silph Co.), `MQ-17` (Gym 6 Sabrina) *(khớp 100% `02` Phần 2; trong thế giới mở MMO người chơi kỳ cựu có thể rẽ vào Saffron trước khi xuôi `MQ-14` Fuchsia)* | Phụ: `SQ-10`, `SQ-11` | Nghiên cứu: `RQ-04`, `RQ-05` | Sự kiện: `WE-11`
- **Cấp độ khuyến nghị:** Lv. 35 → Lv. 44
- **Mục tiêu cốt truyện:** Mở 4 cổng vào Saffron City (`MQ-15`, nhận **`TM18 Aerial Ace`** & **Bộ Không Kỵ Trường Phong** [Flying]), chinh phục **Fighting Dojo (`SQ-10`)** chọn **`#106 Hitmonlee`** hoặc **`#107 Hitmonchan`** (+ **`TM32 Drain Punch`** & **Bộ Võ Sư Cực Đạo** [Fighting]), phá giải mê cung **Silph Co. 11 Tầng (`MQ-16`)** đánh bại **Archer (Tầng 10F)**, Blue (Tầng 7F — nhận **`#131 Lapras`**) và **Giovanni lần 2** (Tầng 11F — nhận **`Master Ball #1`**, **`TM31 Psychic`**, **Sách Truyền Chiêu #18 `Bulk Up`**, `Up-Grade` & **Bộ Thiết Giáp Đúc Lò** [Steel]), sau đó vượt mê cung dịch chuyển hạ **Gym 6: Sabrina (`MQ-17`)** giành **`TM06 Calm Mind`** & **Bộ Tiên Tri Tinh Tú** [Psychic].

#### Diễn biến Cốt truyện & Chuỗi Nhiệm vụ (Quest Chain)
1. **Mở cổng Saffron City (Trái tim Đô thị Kanto):** Mang ấm trà **`Tea`** (nhận từ bà lão tại Celadon Mansion) đưa cho một trong 4 lính gác tại Trạm kiểm soát Route 5, 6, 7 hoặc 8; ông ta sẽ chia sẻ với cả 3 đồng đội còn lại, mở thông toàn bộ 4 cửa ngõ vào **Saffron City**. Thành phố hiện đang bị băng Team Rocket kiểm soát toàn diện, trừ Võ đường Fighting Dojo và nhà Cô gái Bắt chước (Copycat — nơi nhận hướng dẫn đổi búp bê Poké Doll).
2. **Fighting Dojo — Võ Đường Giác Đấu Truyền Thống:** Trước đây Fighting Dojo từng là Gym chính thức của Saffron trước khi bị năng lực ngoại cảm của Sabrina đánh bại. Đánh bại 4 Võ sinh và Võ sư **Koichi** (`Hitmonlee` Lv.37 & `Hitmonchan` Lv.37) để được quyền **chọn 1 trong 2 Pokémon chiến binh (Lv.25)**: **`#106 Hitmonlee`** hoặc **`#107 Hitmonchan`**.
3. **Cao trào Tập đoàn Silph Co. (11 Tầng — Solo Story Instance & Chế độ Co-op 4 Người MMO):**
   - Tòa nhà 11 tầng là chiến dịch phản công quy mô lớn nhất chống lại Team Rocket tại Kanto, với hơn 30 Rocket Grunt, nhà khoa học biến chất và mê cung **Tấm Dịch Chuyển (Warp Panels)** nối thông giữa các tầng.
   - **Lộ trình Giải đố Tối ưu:** Đi thang máy lên **Tầng 5**, hạ tên Rocket Grunt ở hành lang phía Nam, bước qua tấm dịch chuyển ngay góc Nam rồi quay ngược lại ngay để mở lối nhặt **`Card Key`** (thẻ từ mở toàn bộ cửa khóa điện tử trong tòa nhà).
   - **Tầng 9** có phòng nghỉ đặc biệt cho phép hồi phục 100% HP/PP miễn phí. Sau khi dùng `Card Key` mở khóa các cửa an ninh tầng 3F/7F/9F, tiến lên **Tầng 10F** chặn đứng và hạ Phó thủ lĩnh **Archer** đang canh giữ nút chiến lược (đồng bộ 100% `02 MQ-16`), rồi bước vào tấm dịch chuyển sang **Tầng 7F**.
   - **Tầng 7F — Chạm trán Blue & Quà tặng `#131 Lapras`:** Blue xuất hiện giữa lòng địch, khiêu chiến Player để kiểm chứng ai đủ sức xử lý Giovanni. Chiến thắng Blue, nhân viên Silph Co. bị kẹt trong phòng tặng ngay chú **`#131 Lapras` (Lv.25)** cực kỳ quý hiếm để bảo vệ nó khỏi tay Team Rocket.
   - **Tầng 11F — Quyết đấu Giovanni lần 2 & Bảo vật `Master Ball #1`:** Bước qua tấm dịch chuyển tại phòng Tầng 7F lên thẳng hành lang Tầng 11F, mở cửa văn phòng Chủ tịch và đánh bại **Giovanni** trước khi hắn kịp cưỡng đoạt dây chuyền chế tạo `Master Ball`. Team Rocket lập tức rút quân toàn diện khỏi Saffron City; Chủ tịch Silph Co. trao tận tay người chơi quả **`Master Ball #1`** (quả đầu tiên trong **2 quả Master Ball cố định của toàn tiến trình**; quả **#2** là phần thưởng mốc Nghiên cứu **`RQ-09` — 175/181 loài**)!
4. **Mê cung Dịch Chuyển 9 Phòng & Thử thách Saffron Gym:**
   - Saffron Gym gồm 9 căn phòng vuông xếp lưới 3×3 kết nối bởi các tấm dịch chuyển ánh sáng. **Đường đi ngắn nhất chuẩn Canon:** Từ sảnh vào dịch chuyển lên phòng đầu tiên → đi tấm **trên–trái** → đi tấm **dưới–trái** → đi tấm **dưới–trái** một lần nữa là tới thẳng võ đài trung tâm của **Sabrina**!
   - Đối đầu **Sabrina** — cô gái có năng lực ngoại cảm từ thuở nhỏ với vẻ ngoài lạnh lùng xa cách, nhưng trong sâu thẳm tâm hồn (như chiều sâu Anime thể hiện) luôn khao khát tìm lại hơi ấm tình bạn qua những trận đấu công bằng.

#### Phần Thưởng Pokémon Độc Quyền Chương 6 (Chuẩn `pokemon_roster.json`)

| #ID | Pokémon | Hệ | HP | ATK | DEF | SpA | SpD | SPD | BST | Nội tại (Thường / Ẩn) | Phần thưởng chọn 1 trong 2 tại Fighting Dojo (Lv.25) |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- | :--- |
| #106 | **Hitmonlee** | Fighting | 50 | 120 | 53 | 35 | 110 | 87 | **455** | Limber, Reckless, Unburden (HA) | Chuyên gia đá cước (ATK 120, SPD 87) — sở hữu High Jump Kick, Mega Kick, Reckless |
| #107 | **Hitmonchan** | Fighting | 50 | 105 | 79 | 35 | 110 | 76 | **455** | Keen Eye, Iron Fist, Inner Focus (HA) | Chuyên gia quyền anh (ATK 105, SpD 110) — bộ 3 đấm nguyên tố Fire/Ice/Thunder Punch + Iron Fist |

| #ID | Pokémon | Hệ | HP | ATK | DEF | SpA | SpD | SPD | BST | Nội tại (Thường / Ẩn) | Vai trò Cốt truyện & Endgame |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- | :--- |
| #131 | **Lapras** | Water / Ice | 130 | 85 | 80 | 85 | 95 | 60 | **535** | Water Absorb, Shell Armor, Hydration (HA) | Quà tặng miễn phí tại Tầng 7 Silph Co. (Lv.25) — HP 130 cực trâu, gánh đội hoàn hảo cho Gym 7, Gym 8 và Lance! |

#### Trận 6.0 — Võ Sư Koichi (Karate Master) — Võ Đường Fighting Dojo (Saffron City)

| STT | #ID | Pokémon | Lv | Hệ | Nội tại | Vật phẩm | HP | ATK | DEF | SpA | SpD | SPD | BST | Điểm yếu Hệ |
| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | #106 | **Hitmonlee** | Lv.37 | Fighting | Limber | Không có | 50 | 120 | 53 | 35 | 110 | 87 | **455** | ×2: Flying, Psychic, Fairy |
| 2 | #107 | **Hitmonchan** | Lv.37 | Fighting | Iron Fist | Không có | 50 | 105 | 79 | 35 | 110 | 76 | **455** | ×2: Flying, Psychic, Fairy |

**Chi tiết Bộ Chiêu Thức & Vai Trò Chiến Thuật (Chuẩn `moves_database.json`):**

| Pokémon (Lv) | Chiêu 1 | Chiêu 2 | Chiêu 3 | Chiêu 4 | Vai trò & Cách hóa giải |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Hitmonlee** (Lv.37) | **High Jump Kick** (Fighting / Physical, Pow 130, Acc 90%, PP 10) | **Rolling Kick** (Fighting / Physical, Pow 60, Acc 85%, PP 15) | **Brick Break** (Fighting / Physical, Pow 75, Acc 100%, PP 15) | **Focus Energy** (Normal / Status, Pow —, Acc —, PP 30) | Sát thương Vật lý rất mạnh (ATK 120), cẩn thận High Jump Kick Power 130! |
| **Hitmonchan** (Lv.37) | **Fire Punch** (Fire / Physical, Pow 75, Acc 100%, PP 15) | **Ice Punch** (Ice / Physical, Pow 75, Acc 100%, PP 15) | **Thunder Punch** (Electric / Physical, Pow 75, Acc 100%, PP 15) | **Mach Punch** (Fighting / Physical, Pow 40, Acc 100%, PP 30) | Bộ 3 cú đấm nguyên tố được tăng 1.2× từ Iron Fist + Mach Punch đánh ưu tiên! |

- **Hiệu ứng Nội tại trong trận:** **Limber**: Miễn nhiễm trạng thái Tê liệt (Paralysis); **Iron Fist**: Tăng 1.2× sức mạnh các chiêu dạng đấm (Punch).
- **Phân tích Chiến thuật & Khắc hệ:** Cả `Hitmonlee` và `Hitmonchan` đều thuần hệ **Fighting**, yếu **Flying (×2), Psychic (×2), Fairy (×2)**. Dùng **`Kadabra`/`Alakazam`/`Hypno`/`Mr. Mime`** (`Psychic`) hoặc **`Pidgeot`/`Dodrio`/`Fearow`** (`Wing Attack`/`Drill Peck` — cẩn thận `Ice Punch`/`Thunder Punch` từ Hitmonchan!) để hạ nhanh cả hai võ sĩ.
- **Phần thưởng chiến thắng:** Chọn miễn phí 1 trong 2 Pokémon chiến binh (Lv.25): **`#106 Hitmonlee`** hoặc **`#107 Hitmonchan`** + **`TM32 Drain Punch`** + Mảnh khởi đầu & Bản vẽ **Bộ Fighting — *Bộ Võ Sư Cực Đạo (Grandmaster Dojo Gi)*** *(PvE/Tăng EV tập luyện, tắt 100% chỉ số PvP Rank & GvG)*!

#### Trận 6.1 (Mini-Boss Team Rocket) — Phó Thủ Lĩnh Archer chặn Cửa Chiến Lược Tầng 10F Silph Co.

| STT | #ID | Pokémon | Lv | Hệ | Nội tại | Vật phẩm | HP | ATK | DEF | SpA | SpD | SPD | BST | Điểm yếu Hệ |
| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | #042 | **Golbat** | Lv.36 | Poison / Flying | Inner Focus | Không có | 75 | 80 | 70 | 65 | 75 | 90 | **455** | ×2: Electric, Ice, Psychic, Rock |
| 2 | #082 | **Magneton** | Lv.36 | Electric / Steel | Sturdy | Không có | 50 | 60 | 95 | 120 | 70 | 70 | **465** | ×4: Ground; ×2: Fire, Fighting |
| 3 | #126 | **Magmar** | Lv.38 | Fire | Flame Body | Không có | 65 | 95 | 57 | 100 | 85 | 93 | **495** | ×2: Water, Ground, Rock |

**Chi tiết Bộ Chiêu Thức & Vai Trò Chiến Thuật (Chuẩn `moves_database.json`):**

| Pokémon (Lv) | Chiêu 1 | Chiêu 2 | Chiêu 3 | Chiêu 4 | Vai trò & Cách hóa giải |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Golbat** (Lv.36) | **Wing Attack** (Flying / Physical, Pow 60, Acc 100%, PP 35) | **Bite** (Dark / Physical, Pow 60, Acc 100%, PP 25) | **Confuse Ray** (Ghost / Status, Pow —, Acc 100%, PP 10) | **Poison Fang** (Poison / Physical, Pow 50, Acc 100%, PP 15) | Tốc độ cao (SPD 90), gây Hỗn loạn và Trúng độc nặng. |
| **Magneton** (Lv.36) | **Thunderbolt** (Electric / Special, Pow 90, Acc 100%, PP 15) | **Thunder Wave** (Electric / Status, Pow —, Acc 90%, PP 20) | **Tri Attack** (Normal / Special, Pow 80, Acc 100%, PP 10) | **Supersonic** (Normal / Status, Pow —, Acc 55%, PP 20) | Hệ kép Electric/Steel kháng tới 11 hệ! Điểm yếu chí mạng là Ground (×4). |
| **Magmar** (Lv.38) | **Flamethrower** (Fire / Special, Pow 90, Acc 100%, PP 15) | **Fire Punch** (Fire / Physical, Pow 75, Acc 100%, PP 15) | **Confuse Ray** (Ghost / Status, Pow —, Acc 100%, PP 10) | **Smokescreen** (Normal / Status, Pow —, Acc 100%, PP 20) | Át chủ bài SpA 100 thiêu đốt đội hình đối phương nếu không hạ nhanh bằng Water/Ground/Rock. |

- **Hiệu ứng Nội tại trong trận:** **Inner Focus**: Miễn nhiễm choáng (Flinch) và miễn nhiễm `Intimidate` (chuẩn Gen IX); **Sturdy**: Sống sót với 1 HP nếu bị đánh gục từ lúc đầy HP; miễn nhiễm đòn OHKO; **Flame Body**: 30% cơ hội gây Bỏng (Burn) khi đối thủ tấn công tiếp xúc.
- **Phân tích Chiến thuật & Khắc hệ:** Dùng Pokémon hệ **Ground** (`Dig`/`Earthquake`) quét sạch `Magneton` (×4, cẩn thận `Sturdy` còn 1 HP!) và `Magmar` (×2); dùng **Electric/Ice/Rock/Psychic** hạ `Golbat`.
- **Phần thưởng chiến thắng:** 2.280 Pokédollar + Mở thông đường lên cầu thang và tấm dịch chuyển tới Tầng 7 & Tầng 11.

#### Trận 6.2A — Kình địch Blue tại Tầng 7 Silph Co. (Nếu Player chọn Bulbasaur)

| STT | #ID | Pokémon | Lv | Hệ | Nội tại | Vật phẩm | HP | ATK | DEF | SpA | SpD | SPD | BST | Điểm yếu Hệ |
| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | #018 | **Pidgeot** | Lv.37 | Normal / Flying | Keen Eye | Không có | 83 | 80 | 75 | 70 | 70 | 101 | **479** | ×2: Electric, Ice, Rock |
| 2 | #130 | **Gyarados** | Lv.38 | Water / Flying | Intimidate | Không có | 95 | 125 | 79 | 60 | 100 | 81 | **540** | ×4: Electric; ×2: Rock |
| 3 | #102 | **Exeggcute** | Lv.35 | Grass / Psychic | Chlorophyll | Không có | 60 | 40 | 80 | 60 | 45 | 40 | **325** | ×4: Bug; ×2: Fire, Ice, Poison, Flying, Ghost, Dark |
| 4 | #065 | **Alakazam** | Lv.35 | Psychic | Synchronize | Không có | 55 | 50 | 45 | 135 | 95 | 120 | **500** | ×2: Bug, Ghost, Dark |
| 5 | #006 | **Charizard** | Lv.40 | Fire / Flying | Blaze | Không có | 78 | 84 | 78 | 109 | 85 | 100 | **534** | ×4: Rock; ×2: Water, Electric |

**Chi tiết Bộ Chiêu Thức & Vai Trò Chiến Thuật (Chuẩn `moves_database.json`):**

| Pokémon (Lv) | Chiêu 1 | Chiêu 2 | Chiêu 3 | Chiêu 4 | Vai trò & Cách hóa giải |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Pidgeot** (Lv.37) | **Wing Attack** (Flying / Physical, Pow 60, Acc 100%, PP 35) | **Quick Attack** (Normal / Physical, Pow 40, Acc 100%, PP 30) | **Feather Dance** (Flying / Status, Pow —, Acc 100%, PP 15) | **Sand Attack** (Ground / Status, Pow —, Acc 100%, PP 15) | Tiến hóa hoàn chỉnh, tốc độ cao SPD 101 và giảm ATK bằng Feather Dance. |
| **Gyarados** (Lv.38) | **Thrash** (Normal / Physical, Pow 120, Acc 100%, PP 10) | **Bite** (Dark / Physical, Pow 60, Acc 100%, PP 25) | **Hydro Pump** (Water / Special, Pow 110, Acc 80%, PP 5) | **Dragon Rage** (Dragon / Special, Pow —, Acc 100%, PP 10) | Uy hiếp cực lớn với Hydro Pump và Intimidate. |
| **Exeggcute** (Lv.35) | **Confusion** (Psychic / Special, Pow 50, Acc 100%, PP 25) | **Hypnosis** (Psychic / Status, Pow —, Acc 60%, PP 20) | **Leech Seed** (Grass / Status, Pow —, Acc 90%, PP 10) | **Solar Beam** (Grass / Special, Pow 120, Acc 100%, PP 10) | Hỗ trợ gây Ngủ và hút máu. |
| **Alakazam** (Lv.35) | **Psybeam** (Psychic / Special, Pow 65, Acc 100%, PP 20) | **Future Sight** (Psychic / Special, Pow 120, Acc 100%, PP 10) | **Recover** (Normal / Status, Pow —, Acc —, PP 5) | **Disable** (Normal / Status, Pow —, Acc 100%, PP 20) | SpA 135, SPD 120 cực nguy hiểm — khắc tinh của Venusaur! |
| **Charizard** (Lv.40) | **Flamethrower** (Fire / Special, Pow 90, Acc 100%, PP 15) | **Wing Attack** (Flying / Physical, Pow 60, Acc 100%, PP 35) | **Slash** (Normal / Physical, Pow 70, Acc 100%, PP 20) | **Smokescreen** (Normal / Status, Pow —, Acc 100%, PP 20) | Át chủ bài cấp 3 Lv.40 mang sức mạnh Fire/Flying vượt trội. |

- **Hiệu ứng Nội tại trong trận:** **Keen Eye**: Ngăn bị giảm Độ chính xác (Accuracy); **Intimidate**: Giảm 1 bậc ATK của đối thủ khi ra sân; **Chlorophyll**: Nhân đôi SPD dưới trời Nắng gắt (Harsh Sunlight); **Synchronize**: Truyền ngược Bỏng, Tê liệt hoặc Trúng độc sang kẻ gây ra; **Blaze**: Tăng 1.5× sát thương chiêu Fire khi HP ≤ 1/3.
- **Phân tích Chiến thuật & Khắc hệ:** Đội hình Blue đã lột xác hoàn toàn với `Pidgeot`, `Alakazam` và `Charizard` Lv.40! Mang theo **`Jolteon`/`Magneton`/`Raichu`** để đánh ×4 lên `Gyarados` và ×2 lên `Pidgeot`/`Charizard`; dùng **`Snorlax`** (`Body Slam`/`Headbutt` đánh vào DEF 45 siêu mỏng của `Alakazam`!) và **`Lapras`/`Vaporeon`/`Rhydon`** hạ gục `Charizard` (yếu Rock ×4!).
- **Phần thưởng chiến thắng:** 1.440 Pokédollar + Nhận miễn phí **`#131 Lapras` (Lv.25)** ngay bên cạnh phòng họp!

#### Trận 6.2B — Kình địch Blue tại Tầng 7 Silph Co. (Nếu Player chọn Charmander)

| STT | #ID | Pokémon | Lv | Hệ | Nội tại | Vật phẩm | HP | ATK | DEF | SpA | SpD | SPD | BST | Điểm yếu Hệ |
| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | #018 | **Pidgeot** | Lv.37 | Normal / Flying | Keen Eye | Không có | 83 | 80 | 75 | 70 | 70 | 101 | **479** | ×2: Electric, Ice, Rock |
| 2 | #058 | **Growlithe** | Lv.38 | Fire | Intimidate | Không có | 55 | 70 | 45 | 70 | 50 | 60 | **350** | ×2: Water, Ground, Rock |
| 3 | #102 | **Exeggcute** | Lv.35 | Grass / Psychic | Chlorophyll | Không có | 60 | 40 | 80 | 60 | 45 | 40 | **325** | ×4: Bug; ×2: Fire, Ice, Poison, Flying, Ghost, Dark |
| 4 | #065 | **Alakazam** | Lv.35 | Psychic | Synchronize | Không có | 55 | 50 | 45 | 135 | 95 | 120 | **500** | ×2: Bug, Ghost, Dark |
| 5 | #009 | **Blastoise** | Lv.40 | Water | Torrent | Không có | 79 | 83 | 100 | 85 | 105 | 78 | **530** | ×2: Grass, Electric |

**Chi tiết Bộ Chiêu Thức & Vai Trò Chiến Thuật (Chuẩn `moves_database.json`):**

| Pokémon (Lv) | Chiêu 1 | Chiêu 2 | Chiêu 3 | Chiêu 4 | Vai trò & Cách hóa giải |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Pidgeot** (Lv.37) | **Wing Attack** (Flying / Physical, Pow 60, Acc 100%, PP 35) | **Quick Attack** (Normal / Physical, Pow 40, Acc 100%, PP 30) | **Feather Dance** (Flying / Status, Pow —, Acc 100%, PP 15) | **Sand Attack** (Ground / Status, Pow —, Acc 100%, PP 15) | Tốc độ cao và phá ATK bằng Feather Dance. |
| **Growlithe** (Lv.38) | **Flamethrower** (Fire / Special, Pow 90, Acc 100%, PP 15) | **Take Down** (Normal / Physical, Pow 90, Acc 85%, PP 20) | **Bite** (Dark / Physical, Pow 60, Acc 100%, PP 25) | **Agility** (Psychic / Status, Pow —, Acc —, PP 30) | Tăng tốc bằng Agility và phun Flamethrower. |
| **Exeggcute** (Lv.35) | **Confusion** (Psychic / Special, Pow 50, Acc 100%, PP 25) | **Hypnosis** (Psychic / Status, Pow —, Acc 60%, PP 20) | **Leech Seed** (Grass / Status, Pow —, Acc 90%, PP 10) | **Solar Beam** (Grass / Special, Pow 120, Acc 100%, PP 10) | Gây Ngủ và rỉa máu. |
| **Alakazam** (Lv.35) | **Psybeam** (Psychic / Special, Pow 65, Acc 100%, PP 20) | **Future Sight** (Psychic / Special, Pow 120, Acc 100%, PP 10) | **Recover** (Normal / Status, Pow —, Acc —, PP 5) | **Disable** (Normal / Status, Pow —, Acc 100%, PP 20) | Sát thương Psychic cực lớn, DEF vật lý chỉ 45. |
| **Blastoise** (Lv.40) | **Water Pulse** (Water / Special, Pow 60, Acc 100%, PP 20) | **Bite** (Dark / Physical, Pow 60, Acc 100%, PP 25) | **Withdraw** (Water / Status, Pow —, Acc —, PP 40) | **Protect** (Normal / Status, Pow —, Acc —, PP 10) | Át chủ bài Lv.40 có phòng thủ cực dày (DEF 100, SpD 105). |

- **Hiệu ứng Nội tại trong trận:** **Keen Eye**: Ngăn bị giảm Độ chính xác (Accuracy); **Intimidate**: Giảm 1 bậc ATK của đối thủ khi ra sân; **Chlorophyll**: Nhân đôi SPD dưới trời Nắng gắt (Harsh Sunlight); **Synchronize**: Truyền ngược Bỏng, Tê liệt hoặc Trúng độc sang kẻ gây ra; **Torrent**: Tăng 1.5× sát thương chiêu Water khi HP ≤ 1/3.
- **Phân tích Chiến thuật & Khắc hệ:** Dùng `Charizard` đốt nhanh `Exeggcute`, dùng `Snorlax` nghiền nát `Alakazam` bằng đòn vật lý, và dùng Pokémon hệ Electric/Grass (như `Jolteon`/`Raichu`/`Vileplume`) xử lý `Pidgeot` và `Blastoise`.
- **Phần thưởng chiến thắng:** 1.440 Pokédollar + Nhận miễn phí **`#131 Lapras` (Lv.25)**!

#### Trận 6.2C — Kình địch Blue tại Tầng 7 Silph Co. (Nếu Player chọn Squirtle)

| STT | #ID | Pokémon | Lv | Hệ | Nội tại | Vật phẩm | HP | ATK | DEF | SpA | SpD | SPD | BST | Điểm yếu Hệ |
| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | #018 | **Pidgeot** | Lv.37 | Normal / Flying | Keen Eye | Không có | 83 | 80 | 75 | 70 | 70 | 101 | **479** | ×2: Electric, Ice, Rock |
| 2 | #130 | **Gyarados** | Lv.38 | Water / Flying | Intimidate | Không có | 95 | 125 | 79 | 60 | 100 | 81 | **540** | ×4: Electric; ×2: Rock |
| 3 | #058 | **Growlithe** | Lv.35 | Fire | Intimidate | Không có | 55 | 70 | 45 | 70 | 50 | 60 | **350** | ×2: Water, Ground, Rock |
| 4 | #065 | **Alakazam** | Lv.35 | Psychic | Synchronize | Không có | 55 | 50 | 45 | 135 | 95 | 120 | **500** | ×2: Bug, Ghost, Dark |
| 5 | #003 | **Venusaur** | Lv.40 | Grass / Poison | Overgrow | Không có | 80 | 82 | 83 | 100 | 100 | 80 | **525** | ×2: Fire, Ice, Flying, Psychic |

**Chi tiết Bộ Chiêu Thức & Vai Trò Chiến Thuật (Chuẩn `moves_database.json`):**

| Pokémon (Lv) | Chiêu 1 | Chiêu 2 | Chiêu 3 | Chiêu 4 | Vai trò & Cách hóa giải |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Pidgeot** (Lv.37) | **Wing Attack** (Flying / Physical, Pow 60, Acc 100%, PP 35) | **Quick Attack** (Normal / Physical, Pow 40, Acc 100%, PP 30) | **Feather Dance** (Flying / Status, Pow —, Acc 100%, PP 15) | **Sand Attack** (Ground / Status, Pow —, Acc 100%, PP 15) | Gây áp lực tốc độ và hạ ATK. |
| **Gyarados** (Lv.38) | **Thrash** (Normal / Physical, Pow 120, Acc 100%, PP 10) | **Bite** (Dark / Physical, Pow 60, Acc 100%, PP 25) | **Hydro Pump** (Water / Special, Pow 110, Acc 80%, PP 5) | **Dragon Rage** (Dragon / Special, Pow —, Acc 100%, PP 10) | Sức mạnh tấn công kép đe dọa toàn đội. |
| **Growlithe** (Lv.35) | **Flamethrower** (Fire / Special, Pow 90, Acc 100%, PP 15) | **Take Down** (Normal / Physical, Pow 90, Acc 85%, PP 20) | **Bite** (Dark / Physical, Pow 60, Acc 100%, PP 25) | **Agility** (Psychic / Status, Pow —, Acc —, PP 30) | Gây sát thương Fire ổn định. |
| **Alakazam** (Lv.35) | **Psybeam** (Psychic / Special, Pow 65, Acc 100%, PP 20) | **Future Sight** (Psychic / Special, Pow 120, Acc 100%, PP 10) | **Recover** (Normal / Status, Pow —, Acc —, PP 5) | **Disable** (Normal / Status, Pow —, Acc 100%, PP 20) | Tốc độ SPD 120 và SpA 135 cực mạnh. |
| **Venusaur** (Lv.40) | **Razor Leaf** (Grass / Physical, Pow 55, Acc 95%, PP 25) | **Sleep Powder** (Grass / Status, Pow —, Acc 75%, PP 15) | **Growth** (Normal / Status, Pow —, Acc —, PP 20) | **Leech Seed** (Grass / Status, Pow —, Acc 90%, PP 10) | Át chủ bài Lv.40 cực kỳ bền bỉ với Sleep Powder + Leech Seed. |

- **Hiệu ứng Nội tại trong trận:** **Keen Eye**: Ngăn bị giảm Độ chính xác (Accuracy); **Intimidate**: Giảm 1 bậc ATK của đối thủ khi ra sân; **Synchronize**: Truyền ngược Bỏng, Tê liệt hoặc Trúng độc sang kẻ gây ra; **Overgrow**: Tăng 1.5× sát thương chiêu Grass khi HP ≤ 1/3.
- **Phân tích Chiến thuật & Khắc hệ:** Dùng Pokémon hệ Electric hạ nhanh `Gyarados` (×4) và `Pidgeot` (×2), dùng `Blastoise` (`Surf` + `Ice Beam` mua tại Celadon!) khắc chế cả `Growlithe` lẫn `Venusaur` (Ice ×2!), và dùng đòn vật lý tốc độ/Snorlax hạ `Alakazam`.
- **Phần thưởng chiến thắng:** 1.440 Pokédollar + Nhận miễn phí **`#131 Lapras` (Lv.25)**!

#### TRẬN BOSS GIOVANNI (LẦN 2) — PHÒNG CHỦ TỊCH TẦNG 11 SILPH CO.

| STT | #ID | Pokémon | Lv | Hệ | Nội tại | Vật phẩm | HP | ATK | DEF | SpA | SpD | SPD | BST | Điểm yếu Hệ |
| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | #033 | **Nidorino** | Lv.37 | Poison | Poison Point | Không có | 61 | 72 | 57 | 55 | 55 | 65 | **365** | ×2: Ground, Psychic |
| 2 | #115 | **Kangaskhan** | Lv.35 | Normal | Early Bird | Không có | 105 | 95 | 80 | 40 | 80 | 90 | **490** | ×2: Fighting |
| 3 | #111 | **Rhyhorn** | Lv.37 | Ground / Rock | Rock Head | Không có | 80 | 85 | 95 | 30 | 30 | 25 | **345** | ×4: Water, Grass; ×2: Ice, Fighting, Ground, Steel |
| 4 | #031 | **Nidoqueen** | Lv.41 | Poison / Ground | Poison Point | Sitrus Berry (Hồi 25% HP khi HP ≤ 50%) | 90 | 92 | 87 | 75 | 85 | 76 | **505** | ×2: Water, Ice, Ground, Psychic |

**Chi tiết Bộ Chiêu Thức & Vai Trò Chiến Thuật (Chuẩn `moves_database.json`):**

| Pokémon (Lv) | Chiêu 1 | Chiêu 2 | Chiêu 3 | Chiêu 4 | Vai trò & Cách hóa giải |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Nidorino** (Lv.37) | **Horn Attack** (Normal / Physical, Pow 65, Acc 100%, PP 25) | **Double Kick** (Fighting / Physical, Pow 30, Acc 100%, PP 30) | **Poison Sting** (Poison / Physical, Pow 15, Acc 100%, PP 35) | **Fury Attack** (Normal / Physical, Pow 15, Acc 85%, PP 20) | Tấn công vật lý đa hệ, có 30% gây Độc khi chạm vào. |
| **Kangaskhan** (Lv.35) | **Mega Punch** (Normal / Physical, Pow 80, Acc 85%, PP 20) | **Bite** (Dark / Physical, Pow 60, Acc 100%, PP 25) | **Rage** (Normal / Physical, Pow 20, Acc 100%, PP 20) | **Tail Whip** (Normal / Status, Pow —, Acc 100%, PP 30) | HP 105 dày dặn, phản công mạnh với Mega Punch STAB. |
| **Rhyhorn** (Lv.37) | **Rock Blast** (Rock / Physical, Pow 25, Acc 90%, PP 10) | **Scary Face** (Normal / Status, Pow —, Acc 100%, PP 10) | **Stomp** (Normal / Physical, Pow 65, Acc 100%, PP 20) | **Take Down** (Normal / Physical, Pow 90, Acc 85%, PP 20) | Phòng thủ vật lý tốt nhưng cực yếu Water/Grass (×4). |
| **Nidoqueen** (Lv.41) | **Body Slam** (Normal / Physical, Pow 85, Acc 100%, PP 15) | **Double Kick** (Fighting / Physical, Pow 30, Acc 100%, PP 30) | **Poison Sting** (Poison / Physical, Pow 15, Acc 100%, PP 35) | **Bite** (Dark / Physical, Pow 60, Acc 100%, PP 25) | Át chủ bài BST 505 rất toàn diện (HP 90, DEF 87, SpD 85), có Body Slam gây Tê liệt 30%. |

- **Hiệu ứng Nội tại trong trận:** **Poison Point**: 30% cơ hội gây Trúng độc khi đối thủ đánh tiếp xúc; **Early Bird**: Giảm một nửa thời gian bị Ngủ (Sleep); **Rock Head**: Miễn nhiễm sát thương phản đòn (Recoil).
- **Phân tích Chiến thuật & Khắc hệ:** Toàn đội của Giovanni tại Silph Co. đều cực dễ bị khắc bởi bộ đôi **Water/Ice (`Surf`/`Ice Beam` từ Blastoise, Lapras, Vaporeon, Starmie)** và **Ground/Psychic**: `Surf` đánh **×4 lên `Rhyhorn`** và **×2 lên `Nidoqueen`**; `Psychic` đánh **×2 lên `Nidorino` và `Nidoqueen`**; `Fighting` (`Brick Break`/`High Jump Kick` từ Hitmonlee/Hitmonchan/Machamp) đánh **×2 lên `Kangaskhan` và `Rhyhorn`**!
- **Phần thưởng chiến thắng:** 4.100 Pokédollar + Giải cứu Chủ tịch Silph Co. (`MQ-16`) → Nhận nguyên mẫu **`Master Ball #1`** *(quả đầu tiên trong 2 quả Master Ball cố định của toàn tiến trình; quả #2 thưởng tại `RQ-09` mốc 175/181 loài — tỷ lệ bắt 100%)* + **`TM31 Psychic`** + **Sách Truyền Chiêu #18 `Bulk Up`** + **`Up-Grade`** *(lưu ý: `MQ-16` Silph Co. KHÔNG trao `Mega Ring` — Mega Ring mở khóa cố định sau Hall of Fame `MQ-24`)* + Mảnh khởi đầu & Bản vẽ **Bộ Steel — *Bộ Thiết Giáp Đúc Lò (Aegis Forgemaster Plate)*** *(PvE/Giảm chi phí chế bóng, tắt 100% chỉ số PvP Rank & GvG)* + Team Rocket rút sạch khỏi Saffron City!

#### GYM 6: THỦ LĨNH SABRINA — CHUYÊN GIA HỆ TÂM LINH (PSYCHIC) — SAFFRON CITY GYM

| STT | #ID | Pokémon | Lv | Hệ | Nội tại | Vật phẩm | HP | ATK | DEF | SpA | SpD | SPD | BST | Điểm yếu Hệ |
| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | #064 | **Kadabra** | Lv.38 | Psychic | Synchronize | Không có | 40 | 35 | 30 | 120 | 70 | 105 | **400** | ×2: Bug, Ghost, Dark |
| 2 | #122 | **Mr. Mime** | Lv.37 | Psychic / Fairy | Filter | Không có | 40 | 45 | 65 | 100 | 120 | 90 | **460** | ×2: Poison, Ghost, Steel; (Lưu ý: Filter giảm 25% sát thương khắc hệ) |
| 3 | #049 | **Venomoth** | Lv.38 | Bug / Poison | Shield Dust | Không có | 70 | 65 | 60 | 90 | 75 | 90 | **450** | ×2: Fire, Flying, Psychic, Rock |
| 4 | #065 | **Alakazam** | Lv.43 | Psychic | Synchronize | Sitrus Berry (Hồi 25% HP khi HP ≤ 50%) | 55 | 50 | 45 | 135 | 95 | 120 | **500** | ×2: Bug, Ghost, Dark |

**Chi tiết Bộ Chiêu Thức & Vai Trò Chiến Thuật (Chuẩn `moves_database.json`):**

| Pokémon (Lv) | Chiêu 1 | Chiêu 2 | Chiêu 3 | Chiêu 4 | Vai trò & Cách hóa giải |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Kadabra** (Lv.38) | **Psybeam** (Psychic / Special, Pow 65, Acc 100%, PP 20) | **Calm Mind** (Psychic / Status, Pow —, Acc —, PP 20) | **Future Sight** (Psychic / Special, Pow 120, Acc 100%, PP 10) | **Recover** (Normal / Status, Pow —, Acc —, PP 5) | SpA 120, SPD 105; tăng sức mạnh bằng Calm Mind rồi hồi phục bằng Recover. |
| **Mr. Mime** (Lv.37) | **Barrier** (Psychic / Status, Pow —, Acc —, PP 20) | **Magical Leaf** (Grass / Special, Pow 60, Acc —, PP 20) | **Baton Pass** (Normal / Status, Pow —, Acc —, PP 40) | **Psybeam** (Psychic / Special, Pow 65, Acc 100%, PP 20) | Hệ kép Psychic/Fairy! Dựng Barrier (+2 DEF) rồi truyền sang Alakazam bằng Baton Pass! |
| **Venomoth** (Lv.38) | **Psybeam** (Psychic / Special, Pow 65, Acc 100%, PP 20) | **Leech Life** (Bug / Physical, Pow 80, Acc 100%, PP 10) | **Supersonic** (Normal / Status, Pow —, Acc 55%, PP 20) | **Gust** (Flying / Special, Pow 40, Acc 100%, PP 35) | Hệ Bug/Poison gây Hỗn loạn bằng Supersonic và hút máu bằng Leech Life (Power 80!). |
| **Alakazam** (Lv.43) | **Psychic** (Psychic / Special, Pow 90, Acc 100%, PP 10) | **Calm Mind** (Psychic / Status, Pow —, Acc —, PP 20) | **Future Sight** (Psychic / Special, Pow 120, Acc 100%, PP 10) | **Recover** (Normal / Status, Pow —, Acc —, PP 5) | Át chủ bài BST 500, SpA 135, SPD 120! Chỉ cần 1 lần Calm Mind là có thể quét sạch đội hình thiếu chống chịu Special. |

- **Hiệu ứng Nội tại trong trận:** **Synchronize**: Truyền ngược Bỏng, Tê liệt hoặc Trúng độc sang kẻ gây ra; **Filter**: Giảm 1/4 sát thương nhận vào từ các chiêu khắc hệ (Super-Effective); **Shield Dust**: Ngăn hoàn toàn hiệu ứng phụ từ chiêu đánh của đối thủ.
- **Phân tích Chiến thuật & Khắc hệ:** **Phân tích Khắc hệ chuẩn 18 Hệ (`types_18.json`):**
  - `Kadabra` & `Alakazam` (thuần **Psychic**) yếu **Bug (×2), Ghost (×2), Dark (×2)** — và điểm chí mạng lớn nhất của chúng là **DEF vật lý cực giấy (30 và 45!)**. Các đòn **Vật lý (Physical)** đánh thẳng vào DEF như `Crunch`/`Bite`/`Return`/`Body Slam` từ **`Snorlax`**, **`Gyarados`** (`Bite`/`Crunch`), **`Jolteon`** (`Pin Missile`), **`Scyther`** (`X-Scissor`) hoặc `Shadow Claw` — hay tách riêng nhánh **Đặc biệt (Special)** với `Shadow Ball` (*Ghost / Special* đánh vào SpD) từ **`Gengar`** (cẩn thận tốc độ và `Psychic` ×2 ngược lại!) — sẽ hạ gục nhanh trong 1–2 lượt!
  - **Đặc biệt lưu ý `#122 Mr. Mime`:** Trong hệ thống 18 hệ hiện đại, Mr. Mime mang hệ kép **Psychic / Fairy**, do đó **trung hòa hoàn toàn Dark (×1) và Bug (×1)**, chỉ yếu **Poison (×2), Ghost (×2), Steel (×2)** và còn có nội tại **Filter** giảm 25% sát thương khắc hệ! Phải hạ Mr. Mime ngay lập tức trước khi nó truyền +2 DEF qua **`Baton Pass`** cho Alakazam.
  - `Venomoth` (Bug / Poison) yếu **Fire, Flying, Psychic, Rock (×2)**.
- **Phần thưởng chiến thắng:** **Marsh Badge (Huy hiệu Đầm Lầy)** — nâng ngưỡng phục tùng Pokémon trao đổi lên Lv.70 + **`TM06 Calm Mind`** *(tái sử dụng vô hạn)* + Mảnh khởi đầu & Bản vẽ Tier I **Bộ Psychic — *Bộ Tiên Tri Tinh Tú (Astral Seer Robes)*** *(PvE/Thấu thị Nature & IV cao, tắt 100% chỉ số trong PvP Rank & GvG)* + 4.300 Pokédollar.


#### Bảng TM & Sách Truyền Chiêu Thưởng Chương 6 (Chuẩn 60 TM + 35 Sách Truyền Chiêu `07` Mục 2 & `moves_database.json`)
| Mã Chuẩn | Chiêu thức | Hệ | Phân loại | Power | Accuracy | PP | Mô tả & Cách nhận |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: | :--- |
| **`TM18`** | **Aerial Ace** | Flying (Bay) | Physical (Vật lý) | 60 | — | 20 | Phần thưởng xâm nhập mở thông 4 cổng Saffron City (`MQ-15`; cũng bán tại Celadon Dept. Store Tầng 2) — đòn Flying Physical không bao giờ trượt. |
| **`TM31`** | **Psychic** | Psychic (Tâm Linh) | Special (Đặc biệt) | 90 | 100% | 10 | Phần thưởng giải phóng Tập đoàn Silph Co. (`MQ-16`, Chủ tịch Silph trao cùng `Master Ball #1`) — đòn Psychic Special chủ lực (Power 90, Acc 100%). |
| **Sách Truyền Chiêu #18** | **Bulk Up** | Fighting (Giác Đấu) | Status (Trạng thái) | — | — | 20 | Phần thưởng chiến dịch giải cứu Tập đoàn Silph Co. (`MQ-16` / Sư phụ Võ Đường Saffron & `WE-12` BP Shop, chuẩn `07` Mục 2.3) — tăng +1 ATK và +1 DEF đồng thời. |
| **`TM06`** | **Calm Mind** | Psychic (Tâm Linh) | Status (Trạng thái) | — | — | 20 | Phần thưởng đánh bại Gym 6 Sabrina (`MQ-17`, chuẩn `07` Mục 2.1) — tăng đồng thời +1 SpA và +1 SpD. |
| **`TM32`** | **Drain Punch** | Fighting (Giác Đấu) | Physical (Vật lý) | 75 | 100% | 10 | Phần thưởng chinh phục Võ đường Fighting Dojo (`SQ-10`, chuẩn `07` Mục 2.1) — đòn Fighting Physical hồi 50% lượng sát thương gây ra. |

---

### CHƯƠNG 7: BÍ MẬT MEWTWO & HUY HIỆU NÚI LỬA (VOLCANO BADGE) — CINNABAR ISLAND

- **Khu vực:** Route 19–20, Seafoam Islands (B1F–B4F), Route 21, Cinnabar Island, Cinnabar Lab, Pokémon Mansion (1F–B1F), Cinnabar Gym
- **Mã nhiệm vụ đối chiếu (`02_quests_and_events.md`):** `MQ-18`, `MQ-19` | Phụ: `SQ-13`, `SQ-21` | Nghiên cứu: `RQ-05` | Sự kiện: `WE-08`
- **Cấp độ khuyến nghị:** Lv. 40 → Lv. 48
- **Mục tiêu cốt truyện:** Vượt biển bằng **`BFS-05 Surf`** qua **Seafoam Islands** (khám phá hang băng Articuno, **`TM35 Freeze Dry`**, **`TM49 Icy Wind`**, Sách #13 `Aurora Veil` & **Bộ Hộ Vệ Băng Hà** [Ice]), hồi sinh hóa thạch tại **Cinnabar Lab (`SQ-13`)** nhận **`TM53 Stealth Rock`**, giải mã **Nhật ký nghiên cứu Mewtwo** trong **Pokémon Mansion (`MQ-18`)** lấy **`Secret Key`** & **`TM50 Heat Wave`**, trả lời 6 câu đố và đánh bại **Gym 7: Blaine (`MQ-19`)** giành **`TM07 Flamethrower`**, **Sách Truyền Chiêu #1 `Fire Blast`**, **Bộ Tiên Phong Dung Nham** [Fire] & điều kiện mở nhánh lặn sâu **`BFS-08 Dive & Whirlpool`**.

#### Diễn biến Cốt truyện & Chuỗi Nhiệm vụ (Quest Chain)
1. **Hải trình tới Cinnabar Island & Quần đảo Băng Seafoam Islands:**
   - Người chơi có 2 hải trình bằng **`BFS-05 Surf`**: đi từ Pallet Town xuống Nam qua **Route 21** (bãi cỏ duy nhất ở Kanto có `Tangela`), hoặc đi từ Fuchsia City qua **Route 19–20** ghé vào **Seafoam Islands** (khảo sát nhận **`TM35 Freeze Dry`**, **Sách Truyền Chiêu #13 `Aurora Veil`** và mảnh mở đầu **Bộ Hộ Vệ Băng Hà** [Ice]).
   - **Cơ chế Giải đố Seafoam Islands (B1F–B4F — `SQ-21`):** Dòng nước ngầm chảy xiết tại tầng B4F sẽ cuốn trôi người chơi nếu không chặn dòng. Sử dụng **`BFS-06 Strength`** đẩy 2 cặp tảng đá từ tầng 1F–B3F rơi xuống các hố sâu để chặn dòng chảy tầng B4F, tạo thành mặt hồ phẳng lặng dẫn thẳng đến nơi trú ngụ của Chim Huyền Thoại **`#144 Articuno` (Lv.50)** (người chơi có thể chạm trán ngay hoặc quay lại chinh phục cùng bộ 3 Huyền thoại ở Chương 10). Sau khi mở khóa **`BFS-08 Dive & Whirlpool`** tại Cinnabar/Sevii, người chơi có thể lặn sâu xuống Eo biển Route 19–20, Rãnh Đáy Biển Seafoam (`SQ-21` — **`TM49 Icy Wind`**) & Tanoby Trench (`SQ-24`) để thu thập **`TM43 Scald`** cùng kho báu san hô!
2. **Phòng Thí Nghiệm Hồi Sinh Hóa Thạch (Cinnabar Lab):**
   - Giao nộp **`Helix Fossil`**, **`Dome Fossil`** (từ Mt. Moon) và **`Old Amber`** (từ Pewter Museum) cho nhà khoa học phòng thứ 3 để hồi sinh các loài Pokémon tiền sử nguyên bản!
3. **Pokémon Mansion — Khám phá Bí mật Khởi nguyên của `#150 Mewtwo`:**
   - Dinh thự 4 tầng cháy rụi bỏ hoang trên đảo Cinnabar là phòng thí nghiệm bí mật năm xưa do Giovanni tài trợ và Tiến sĩ Fuji (Mr. Fuji) cùng Tiến sĩ Blaine điều hành. Người chơi gạt công tắc ẩn bên trong **các bức tượng Mewtwo** để đóng mở cửa thép dẫn xuống hầm B1F lấy **`Secret Key`** (chìa khóa mở cửa Cinnabar Gym).
   - **Toàn văn 4 Trang Nhật Ký Cốt Lõi (Canonical Mewtwo Journals — Bắt buộc đọc để mở mảnh ghép Chương 10):**
     1. *Nhật ký 5 Tháng 7 (Guyana, Nam Mỹ):* *"Một loài Pokémon hoàn toàn mới đã được phát hiện sâu trong rừng rậm nguyên sinh."*
     2. *Nhật ký 10 Tháng 7:* *"Chúng tôi đặt tên cho loài Pokémon mới phát hiện là **MEW**."*
     3. *Nhật ký 6 Tháng 2:* *"MEW đã sinh ra một cá thể mới. Chúng tôi đặt tên cho đứa con này là **MEWTWO**."*
     4. *Nhật ký 1 Tháng 9:* *"MEWTWO quá sức mạnh mẽ. Chúng tôi đã thất bại hoàn toàn trong việc kiềm chế những khuynh hướng tàn bạo của nó."*
   - Trong góc phòng B1F, người chơi tìm thấy mảnh ảnh cũ chụp **Tiến sĩ Blaine đứng cạnh Mr. Fuji** — xâu chuỗi hoàn chỉnh mối liên hệ bi kịch giữa Lavender Town, Pokémon Mansion và Cerulean Cave!
4. **Cinnabar Gym & 6 Máy Đố Trắc Nghiệm của Giáo sư Đố vui Blaine:**
   - Dùng `Secret Key` mở cửa Gym. Trước khi chạm mặt Blaine, người chơi đi qua 6 phòng với **6 Máy Đố Trắc Nghiệm (Quiz Machines)** — trả lời đúng sẽ mở cửa ngay lập tức, trả lời sai phải đấu với Trainer phụ:
     - *Câu 1:* Caterpie tiến hóa thành Butterfree? → **Đáp án: ĐÚNG (YES)** (thông qua Metapod).
     - *Câu 2:* Có 9 Huy hiệu được Liên minh Pokémon chứng nhận? → **Đáp án: SAI (NO)** (chỉ có 8 Huy hiệu Kanto).
     - *Câu 3:* Poliwag tiến hóa 3 lần? → **Đáp án: SAI (NO)** (Poliwag → Poliwhirl → Poliwrath/Politoed, tức 2 lần tiến hóa).
     - *Câu 4:* Các chiêu hệ Electric có khắc chế Pokémon hệ Ground không? → **Đáp án: SAI (NO)** (Ground miễn nhiễm Electric ×0).
     - *Câu 5:* Hai Pokémon cùng loài và cùng cấp độ thì luôn có chỉ số giống hệt nhau? → **Đáp án: SAI (NO)** (khác biệt bởi IV, EV và Tính cách Nature).
     - *Câu 6:* TM28 chứa chiêu Tombstony? → **Đáp án: SAI (NO)** (**`TM28`** chứa **`Taunt`** nhận tại `MQ-05` Mt. Moon; còn **`Dig`** là **Sách Truyền Chiêu #15 (*Move Tutor Scroll*)** thu hồi từ tên trộm Team Rocket tại Cerulean City `MQ-06` — khớp 100% hệ thống 60 TM `TM01`–`TM60` & 35 Sách Truyền Chiêu tại `07` Mục 2.1–2.3 & `02` Mục 0.4; *trong bản FRLG cầm tay gốc chiêu `Dig` từng xếp dạng đĩa TM nhưng phiên bản MMO đã chuẩn hóa thành Sách Truyền Chiêu #15*).
   - Chiến thắng **Blaine** — nhà khoa học nóng tính nhưng hào sảng đầy trí tuệ.
5. **Chuyển tiếp Quần Đảo Sevii (FRLG Story Hook):** Vừa rời cửa Cinnabar Gym, **Bill** xuất hiện mời người chơi lên phà Seagallop ghé thăm **One, Two, Three Island** gặp bạn ông là Celio (người chơi có thể thực hiện ngay chuỗi giải cứu Lostelle ở Berry Forest trước khi quay lại Viridian Gym, hoặc hoàn tất trọn vẹn toàn bộ 7 hòn đảo tại Chương 10!).

#### Phòng Hồi Sinh Hóa Thạch Cinnabar Lab (Chuẩn `pokemon_roster.json`)

| #ID | Pokémon | Hệ | HP | ATK | DEF | SpA | SpD | SPD | BST | Nội tại (Thường / Ẩn) | Phòng Hồi Sinh Hóa Thạch Cinnabar Lab |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- | :--- |
| #142 | **Aerodactyl** | Rock / Flying | 80 | 105 | 65 | 60 | 75 | 130 | **515** | Rock Head, Pressure, Unnerve (HA) | Hồi sinh từ Old Amber (nhặt ở cánh phụ Pewter Museum) tại Cinnabar Lab — SPD 130 siêu nhanh, BST 515! |
| #138 | **Omanyte** | Rock / Water | 35 | 40 | 100 | 90 | 55 | 35 | **355** | Swift Swim, Shell Armor, Weak Armor (HA) | Hồi sinh từ Helix Fossil (Mt. Moon) — Lv.5 tại Cinnabar Lab |
| #140 | **Kabuto** | Rock / Water | 30 | 80 | 90 | 55 | 45 | 55 | **355** | Swift Swim, Battle Armor, Weak Armor (HA) | Hồi sinh từ Dome Fossil (Mt. Moon) — Lv.5 tại Cinnabar Lab |

#### Hệ Sinh Thái Pokémon Hoang Dã Chương 7
| Khu vực | Pokémon Hoang dã (Hệ) | Cấp độ | Ghi chú Sinh thái |
| :--- | :--- | :---: | :--- |
| **Route 19, 20, 21 (Surf)** | `#072 Tentacool`, `#073 Tentacruel` (Water/Poison), `#114 Tangela` (Grass — bãi cỏ Route 21) | Lv. 5–40 | `Tangela` học `Ancient Power` sẽ tiến hóa thành `Tangrowth` ở Chương 10 |
| **Seafoam Islands (B1F–B4F)** | `#086 Seel`, `#087 Dewgong` (Water/Ice), `#079 Slowpoke`, `#080 Slowbro`, `#054 Psyduck`, `#055 Golduck`, `#090 Shellder`, `#098 Krabby` | Lv. 26–36 | Nguồn săn Pokémon hệ Băng/Nước chuẩn bị cho Gym 7, Gym 8 và Lance |
| **Pokémon Mansion (1F–B1F)** | `#058 Growlithe`, `#037 Vulpix`, `#077 Ponyta`, `#088 Grimer`, `#089 Muk`, `#109 Koffing`, `#110 Weezing`, `#132 Ditto`, `#126 Magmar` (Hiếm) | Lv. 28–38 | Nguồn săn `Magmar` (tiến hóa `Magmortar` ở Chương 10) và `Ditto` |

#### GYM 7: THỦ LĨNH BLAINE — CHUYÊN GIA HỆ LỬA (FIRE) — CINNABAR ISLAND GYM

| STT | #ID | Pokémon | Lv | Hệ | Nội tại | Vật phẩm | HP | ATK | DEF | SpA | SpD | SPD | BST | Điểm yếu Hệ |
| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | #058 | **Growlithe** | Lv.42 | Fire | Intimidate | Không có | 55 | 70 | 45 | 70 | 50 | 60 | **350** | ×2: Water, Ground, Rock |
| 2 | #077 | **Ponyta** | Lv.40 | Fire | Flash Fire | Không có | 50 | 85 | 55 | 65 | 65 | 90 | **410** | ×2: Water, Ground, Rock |
| 3 | #078 | **Rapidash** | Lv.42 | Fire | Flash Fire | Không có | 65 | 100 | 70 | 80 | 80 | 105 | **500** | ×2: Water, Ground, Rock |
| 4 | #059 | **Arcanine** | Lv.47 | Fire | Intimidate | Hyper Potion (NPC AI dùng tối đa 2 lần) / Sitrus Berry | 90 | 110 | 80 | 100 | 80 | 95 | **555** | ×2: Water, Ground, Rock |

**Chi tiết Bộ Chiêu Thức & Vai Trò Chiến Thuật (Chuẩn `moves_database.json`):**

| Pokémon (Lv) | Chiêu 1 | Chiêu 2 | Chiêu 3 | Chiêu 4 | Vai trò & Cách hóa giải |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Growlithe** (Lv.42) | **Fire Blast** (Fire / Special, Pow 110, Acc 85%, PP 5) | **Take Down** (Normal / Physical, Pow 90, Acc 85%, PP 20) | **Bite** (Dark / Physical, Pow 60, Acc 100%, PP 25) | **Roar** (Normal / Status, Pow —, Acc —, PP 20) | Giảm ATK khi ra sân bằng Intimidate và bắn Fire Blast (Power 110). |
| **Ponyta** (Lv.40) | **Fire Blast** (Fire / Special, Pow 110, Acc 85%, PP 5) | **Stomp** (Normal / Physical, Pow 65, Acc 100%, PP 20) | **Fire Spin** (Fire / Special, Pow 35, Acc 85%, PP 15) | **Bounce** (Flying / Physical, Pow 85, Acc 85%, PP 5) | Tốc độ SPD 90, tránh chiêu trong 1 lượt với Bounce và trói bằng Fire Spin. |
| **Rapidash** (Lv.42) | **Fire Blast** (Fire / Special, Pow 110, Acc 85%, PP 5) | **Stomp** (Normal / Physical, Pow 65, Acc 100%, PP 20) | **Fire Spin** (Fire / Special, Pow 35, Acc 85%, PP 15) | **Bounce** (Flying / Physical, Pow 85, Acc 85%, PP 5) | Tốc độ SPD 105 cực nhanh, ATK 100 mạnh với Stomp/Bounce. |
| **Arcanine** (Lv.47) | **Fire Blast** (Fire / Special, Pow 110, Acc 85%, PP 5) | **Take Down** (Normal / Physical, Pow 90, Acc 85%, PP 20) | **Bite** (Dark / Physical, Pow 60, Acc 100%, PP 25) | **Roar** (Normal / Status, Pow —, Acc —, PP 20) | Át chủ bài BST 555 cực kỳ toàn diện (HP 90, ATK 110, SpA 100, SPD 95) — tung Fire Blast STAB siêu uy lực! |

- **Hiệu ứng Nội tại trong trận:** **Intimidate**: Giảm 1 bậc ATK của đối thủ khi ra sân; **Flash Fire**: Miễn nhiễm chiêu Fire; sau khi chặn được, chiêu Fire của bản thân gây 1.5× sát thương.
- **Phân tích Chiến thuật & Khắc hệ:** Cả 4 Pokémon của Blaine đều thuần hệ **Fire**, chịu **×2 từ Water, Ground, Rock**; kháng **Fire, Grass, Ice, Bug, Steel, Fairy (×0.5)**.
  - **Chiến thuật khắc chế:** Dùng **`Surf`** (Power 90, Acc 100%, đánh Special bỏ qua `Intimidate`!) từ **`Blastoise`**, **`Lapras`**, **`Vaporeon`**, **`Starmie`** hay **`Gyarados`**, hoặc dùng **`Earthquake`/`Dig`/`Rock Slide`** từ **`Dugtrio`**, **`Rhydon`**, **`Omastar`/`Kabutops`** sẽ quét sạch toàn đội hình!
  - **Cảnh giác:** Không dùng chiêu Fire vì `Ponyta`/`Rapidash` có **`Flash Fire`** miễn nhiễm và khuếch đại sức mạnh Fire lên 1.5×; đồng thời cẩn thận đòn `Fire Blast` (Power 110, 10% gây Bỏng) nếu dùng Pokémon hệ Rock có SpD thấp như `Rhyhorn`/`Onix`.
- **Phần thưởng chiến thắng:** **Volcano Badge (Huy hiệu Núi Lửa)** — mở điều kiện dùng nhánh lặn sâu **`BFS-08 Dive & Whirlpool`** tại Kanto/Sevii, tăng 10% SpA và SpD cho đội hình trong PvE + **`TM07 Flamethrower`** *(tái sử dụng vô hạn — cũng rơi tại Raid `WE-02` Moltres)* + **Sách Truyền Chiêu #1 `Fire Blast`** *(chuẩn `07` Mục 2.1 & 2.3; khớp `02` `MQ-19`)* + Mảnh khởi đầu & Bản vẽ Tier I **Bộ Fire — *Bộ Tiên Phong Dung Nham (Pyroclast Vanguard Suit)*** *(PvE/Miễn nhiễm nhiệt núi lửa & ấp trứng nhanh, tắt 100% chỉ số trong PvP Rank & GvG)* + 4.700 Pokédollar + Kích hoạt sự kiện gặp **Bill** mời thăm Quần đảo Sevii!


#### Bảng TM, Sách Truyền Chiêu & Kỹ Năng Địa Hình Thưởng Chương 7 (Chuẩn 60 TM + 35 Sách Truyền Chiêu `07` Mục 2 & `moves_database.json`)
| Mã Chuẩn | Chiêu thức | Hệ | Phân loại | Power | Accuracy | PP | Mô tả & Cách nhận |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: | :--- |
| **`TM07`** | **Flamethrower** | Fire (Lửa) | Special (Đặc biệt) | 90 | 100% | 15 | Phần thưởng đánh bại Gym 7 Blaine (`MQ-19`, cũng rơi tại World Raid `WE-02` Moltres) — tiêu chuẩn vàng hệ Fire Special (10% gây Bỏng). |
| **Sách Truyền Chiêu #1** | **Fire Blast** | Fire (Lửa) | Special (Đặc biệt) | 110 | 85% | 5 | Thưởng kèm Gym 7 Blaine (`MQ-19`) & World Raid `WE-02` Moltres (chuẩn `07` Mục 2.3) — đại chiêu Fire Special Power 110. |
| **`TM50`** | **Heat Wave** | Fire (Lửa) | Special (Đặc biệt) | 95 | 90% | 10 | Rương bí mật tầng hầm B1F **Pokémon Mansion** (`MQ-18`, cần `BFS-06 Strength` + `BFS-03 Rock Smash`) & Đỉnh lửa Mt. Ember (`SQ-22`) — đòn Fire Special đánh lan 2 mục tiêu trong 2v2/Raid. |
| **`TM35`** | **Freeze Dry** | Ice (Băng) | Special (Đặc biệt) | 70 | 100% | 20 | Phần thưởng Nhiệm vụ Phụ khảo sát Băng động **Seafoam Islands** (`SQ-21`; kèm **Sách Truyền Chiêu #13 `Aurora Veil`**) — chiêu Ice độc nhất đánh ×2 lên chính hệ Water. |
| **`TM49`** | **Icy Wind** | Ice (Băng) | Special (Đặc biệt) | 55 | 95% | 15 | Rãnh Đáy Biển **Seafoam Islands** (`SQ-21` / `RQ-05`, cần `BFS-08 Dive & Whirlpool`) — đòn đánh lan hệ Ice chắc chắn hạ `-1 SPD` cả hai đối thủ. |
| **`TM53`** | **Stealth Rock** | Rock (Đá) | Status (Trạng thái) | — | — | 20 | Phần thưởng hồi sinh Hóa thạch cổ đại tại **Cinnabar Lab** (`SQ-13` & `WE-07`) — bẫy sân chiến lược số 1 game. |
| **`TM43`** | **Scald** | Water (Nước) | Special (Đặc biệt) | 80 | 100% | 15 | Đền Đá Ngầm Eo biển **Route 19–20** & Rãnh Biển **Tanoby Trench** (`SQ-06` / `SQ-24`, cần `BFS-05 Surf` + `BFS-08 Dive & Whirlpool`) — chiêu Water Special 30% gây Bỏng. *(Kèm **Sách Truyền Chiêu #34 `Solar Beam`** tại Sư phụ Pokémon Mansion B1F.)* |

---

### CHƯƠNG 8: TRẬN CHIẾN CUỐI VỚI TEAM ROCKET — HUY HIỆU ĐẤT (EARTH BADGE) & VIRIDIAN GYM

- **Khu vực:** Viridian City, Viridian City Gym, Power Plant (Route 10 — Tùy chọn)
- **Mã nhiệm vụ đối chiếu (`02_quests_and_events.md`):** `MQ-20` | Phụ: `SQ-14` (Power Plant & Zapdos) | Nghiên cứu: `RQ-06` | Sự kiện: `WE-05`–`WE-07`
- **Cấp độ khuyến nghị:** Lv. 45 → Lv. 52
- **Mục tiêu cốt truyện:** Trở về thành phố đầu tiên từng bị khóa cửa Gym ở Chương 0, vạch trần thân phận thật của Thủ lĩnh Gym thứ 8 là **Giovanni**, đánh bại ông trong trận quyết chiến cuối cùng tại Kanto, giành **Earth Badge**, nhận **`TM08 Earthquake`** & Bản vẽ **Bộ Ground — *Bộ Du Mục Sa Mạc*** và chứng kiến sự giải tán của Team Rocket tại Kanto.

#### Diễn biến Cốt truyện & Chuỗi Nhiệm vụ (Quest Chain)
1. **Cánh cửa Bí ẩn Cuối cùng Mở rộng:** Sau khi sở hữu đủ 7 Huy hiệu từ Pewter đến Cinnabar, người chơi bay về **Viridian City** — nay ông lão gác cửa thông báo vị Thủ lĩnh mất tích bấy lâu đã trở lại Viridian Gym.
2. **Sàn Đấu Băng Chuyền Xoay Mũi Tên:** Bước vào bên trong Viridian Gym, người chơi lập tức nhận ra hệ thống sàn băng chuyền xoay mũi tên y hệt Sào huyệt Team Rocket dưới Celadon Game Corner! Đánh bại 8 võ sĩ Cooltrainer, Black Belt và Tamer trung thành của Gym trên các đường trượt để tiến vào điện thờ trung tâm.
3. **Màn Lật Tẩy Kinh Điển & Trận Quyết Chiến Danh Dự:** Đứng chờ cuối võ đài không ai khác chính là **Giovanni** — hóa ra ông trùm băng tội phạm khét tiếng nhất Kanto đồng thời chính là Thủ lĩnh Viridian Gym ẩn danh suốt bao năm qua! Khác với hai lần trước, lần này Giovanni chiến đấu không còn vì mưu đồ cướp bóc mà với trọn vẹn lòng tự tôn của một Thủ lĩnh Gym hệ **Ground** tối thượng.
4. **Cái Kết Bi Tráng — Giải tán Team Rocket tại Kanto:** Sau khi át chủ bài `#112 Rhydon` (Lv.50) gục ngã, Giovanni đứng lặng một hồi lâu trước khi thừa nhận: *"Kẻ như ta không còn xứng đáng đứng trước thuộc hạ nữa. Team Rocket tại vùng Kanto chính thức giải tán kể từ hôm nay! Ta sẽ ẩn cư một mình để nghiên cứu lại cách chiến đấu và thấu hiểu Pokémon từ con số không."* Ông trao **Earth Badge** và **`TM08 Earthquake`**, rồi biến mất khỏi Viridian Gym — để lại một ngã rẽ lớn dẫn sang cuộc nổi loạn của tàn dư Archer tại Quần đảo Sevii (Chương 10) và biến cố Johto 3 năm sau (Season 2).

#### GYM 8: THỦ LĨNH GIOVANNI (LẦN 3 — TRẬN CHIẾN CUỐI TẠI KANTO) — VIRIDIAN CITY GYM (HỆ GROUND)

| STT | #ID | Pokémon | Lv | Hệ | Nội tại | Vật phẩm | HP | ATK | DEF | SpA | SpD | SPD | BST | Điểm yếu Hệ |
| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | #111 | **Rhyhorn** | Lv.45 | Ground / Rock | Rock Head | Không có | 80 | 85 | 95 | 30 | 30 | 25 | **345** | ×4: Water, Grass; ×2: Ice, Fighting, Ground, Steel |
| 2 | #051 | **Dugtrio** | Lv.42 | Ground | Arena Trap | Không có | 35 | 100 | 50 | 50 | 70 | 120 | **425** | ×2: Water, Grass, Ice |
| 3 | #031 | **Nidoqueen** | Lv.44 | Poison / Ground | Poison Point | Không có | 90 | 92 | 87 | 75 | 85 | 76 | **505** | ×2: Water, Ice, Ground, Psychic |
| 4 | #034 | **Nidoking** | Lv.45 | Poison / Ground | Poison Point | Không có | 81 | 102 | 77 | 85 | 75 | 85 | **505** | ×2: Water, Ice, Ground, Psychic |
| 5 | #112 | **Rhydon** | Lv.50 | Ground / Rock | Rock Head | Sitrus Berry / Hyper Potion (NPC AI dùng tối đa 2 lần) | 105 | 130 | 120 | 45 | 45 | 40 | **485** | ×4: Water, Grass; ×2: Ice, Fighting, Ground, Steel |

**Chi tiết Bộ Chiêu Thức & Vai Trò Chiến Thuật (Chuẩn `moves_database.json`):**

| Pokémon (Lv) | Chiêu 1 | Chiêu 2 | Chiêu 3 | Chiêu 4 | Vai trò & Cách hóa giải |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Rhyhorn** (Lv.45) | **Earthquake** (Ground / Physical, Pow 100, Acc 100%, PP 10) | **Take Down** (Normal / Physical, Pow 90, Acc 85%, PP 20) | **Rock Blast** (Rock / Physical, Pow 25, Acc 90%, PP 10) | **Scary Face** (Normal / Status, Pow —, Acc 100%, PP 10) | Mở màn bằng Earthquake STAB (Power 100) và Rock Blast xuyên Substitute. |
| **Dugtrio** (Lv.42) | **Earthquake** (Ground / Physical, Pow 100, Acc 100%, PP 10) | **Slash** (Normal / Physical, Pow 70, Acc 100%, PP 20) | **Sand Tomb** (Ground / Physical, Pow 35, Acc 85%, PP 15) | **Mud Slap** (Ground / Special, Pow 20, Acc 100%, PP 10) | SPD 120 cực nhanh + Arena Trap khóa cứng Pokémon chạm đất không cho đổi ra! |
| **Nidoqueen** (Lv.44) | **Earthquake** (Ground / Physical, Pow 100, Acc 100%, PP 10) | **Body Slam** (Normal / Physical, Pow 85, Acc 100%, PP 15) | **Double Kick** (Fighting / Physical, Pow 30, Acc 100%, PP 30) | **Poison Sting** (Poison / Physical, Pow 15, Acc 100%, PP 35) | Bền bỉ, gây sát thương kép Ground/Normal và có thể gây Tê liệt/Độc. |
| **Nidoking** (Lv.45) | **Earthquake** (Ground / Physical, Pow 100, Acc 100%, PP 10) | **Thrash** (Normal / Physical, Pow 120, Acc 100%, PP 10) | **Double Kick** (Fighting / Physical, Pow 30, Acc 100%, PP 30) | **Megahorn** (Bug / Physical, Pow 120, Acc 85%, PP 10) | Sát thủ đa hệ cực nguy hiểm với Earthquake + Megahorn (Power 120 khắc Psychic/Grass!). |
| **Rhydon** (Lv.50) | **Earthquake** (Ground / Physical, Pow 100, Acc 100%, PP 10) | **Rock Blast** (Rock / Physical, Pow 25, Acc 90%, PP 10) | **Scary Face** (Normal / Status, Pow —, Acc 100%, PP 10) | **Take Down** (Normal / Physical, Pow 90, Acc 85%, PP 20) | Át chủ bài Lv.50 (HP 105, ATK 130, DEF 120) — một cú Earthquake STAB đủ thổi bay mọi Pokémon thiếu chống chịu vật lý! |

- **Hiệu ứng Nội tại trong trận:** **Rock Head**: Miễn nhiễm sát thương phản đòn (Recoil); **Arena Trap**: Khóa đối thủ trên mặt đất không thể chạy hoặc đổi về (trừ hệ Flying / Levitate); **Poison Point**: 30% cơ hội gây Trúng độc khi đối thủ đánh tiếp xúc.
- **Phân tích Chiến thuật & Khắc hệ:** Cả 5 Pokémon của Giovanni đều mang hệ **Ground**, nên **TOÀN BỘ ĐỘI HÌNH ĐỀU CHỊU SÁT THƯƠNG KHẮC HỆ TỪ WATER VÀ ICE**:
  - **Water (`Surf`):** Gây **×4 lên `Rhyhorn` và `Rhydon`** (có SpD cực thấp chỉ 30 và 45!) và **×2 lên `Dugtrio`, `Nidoqueen`, `Nidoking`**!
  - **Grass (`Giga Drain`/`Razor Leaf`):** Gây **×4 lên `Rhyhorn` và `Rhydon`**, **×2 lên `Dugtrio`**, trung hòa ×1 lên `Nidoqueen`/`Nidoking` (nhưng cảnh giác **`Megahorn`** hệ Bug ×2 từ Nidoking!).
  - **Ice (`Ice Beam`/`Blizzard`):** Gây **×2 lên toàn bộ 5 Pokémon**!
  - **Mẹo hóa giải `Arena Trap` của `Dugtrio`:** Dùng Pokémon hệ **Water/Flying (`Gyarados`)** hoặc **`Lapras` / `Blastoise` / `Starmie`** (đứng sân sẵn `Surf` 1 đòn quét gọn `Dugtrio` chỉ có HP 35 / SpD 70!). Pokémon hệ Flying/Levitate hoàn toàn miễn nhiễm cả `Earthquake` lẫn `Arena Trap`.
- **Phần thưởng chiến thắng:** **Earth Badge (Huy hiệu Đất)** — 100% Pokémon ở mọi cấp độ đều phục tùng tuyệt đối, mở điều kiện nhận **`BFS-07 Waterfall`** (Tier 1 tại Thác Bạc Route 22–23 `MQ-21`, nâng cấp Tier 2 tại Icefall Cave `MQ-27`) & nâng cấp **Tier 2 Buddy Field Skills** tại Silph Co. + Mở khóa Cổng Kiểm định 8 Huy hiệu vào Liên minh Indigo Plateau + **`TM08 Earthquake`** *(tái sử dụng vô hạn)* + Mảnh khởi đầu & Bản vẽ Tier I **Bộ Ground — *Bộ Du Mục Sa Mạc (Duneshatter Nomad Armor)*** *(PvE/Itemfinder thụ động & Miễn nhiễm bão cát, tắt 100% chỉ số trong PvP Rank & GvG)* + 5.000 Pokédollar + **Team Rocket chính thức tuyên bố giải tán tại Kanto**!


#### Bảng TM & Sách Truyền Chiêu Thưởng Chương 8 (Chuẩn 60 TM + 35 Sách Truyền Chiêu `07` Mục 2 & `moves_database.json`)
| Mã Chuẩn | Chiêu thức | Hệ | Phân loại | Power | Accuracy | PP | Mô tả & Cách nhận |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: | :--- |
| **`TM08`** | **Earthquake** | Ground (Đất) | Physical (Vật lý) | 100 | 100% | 10 | Phần thưởng đánh bại Gym 8 Giovanni (`MQ-20`, chuẩn `07` Mục 2.1) — tuyệt kỹ Ground Physical mạnh nhất game (Power 100, Acc 100%, PP 10). |
| **`TM34`** | **Flash Cannon** | Steel (Thép) | Special (Đặc biệt) | 80 | 100% | 10 | Phần thưởng khôi phục **Nhà máy Điện Power Plant** (`SQ-14` & `SQ-23`, chuẩn `07` Mục 2.1 & `02` Mục 0.4) — đòn Steel Special chủ lực (Power 80, Acc 100%). |
| **`TM56`** | **Body Press** | Fighting (Giác Đấu) | Physical (Vật lý) | 80 | 100% | 10 | Phần thưởng tuyến **Power Plant Sub-Core** (`SQ-23`, dùng `BFS-02 Flash` + `BFS-05 Surf`, cũng mở tại `SQ-26`/`WE-08`/`WE-10`/`WE-12`) — đòn Fighting tính sát thương theo DEF. |
| **Sách Truyền Chiêu #3** | **Thunder** | Electric (Điện) | Special (Đặc biệt) | 110 | 70% | 10 | Phần thưởng sự kiện **Zapdos Power Plant** (`SQ-14`) & World Raid `WE-02` Zapdos (chuẩn `07` Mục 2.3) — tất trúng 100% dưới Mưa/Giông sét. *(Lưu ý: `TM03 Volt Switch` đã thưởng tại Gym 3 Lt. Surge `MQ-09`.)* |

---

### CHƯƠNG 9: CON ĐƯỜNG CHIẾN THẮNG & LIÊN MINH INDIGO PLATEAU

- **Khu vực:** Route 22 (Cuối), Route 23 (Cổng Kiểm định 8 Huy hiệu), Victory Road (1F–3F), Indigo Plateau (Pokémon League)
- **Mã nhiệm vụ đối chiếu (`02_quests_and_events.md`):** `MQ-21`, `MQ-22`, `MQ-23`, `MQ-24` | Nghiên cứu: `RQ-06` | Sự kiện mở sau Hall of Fame: `WE-09`, `WE-10`, `WE-12`
- **Cấp độ khuyến nghị:** Lv. 50 → Lv. 63
- **Mục tiêu cốt truyện:** Vượt bài kiểm tra cuối của Blue tại Route 22, hành lễ qua 8 Cổng Huy hiệu, mở khóa **`BFS-07 Waterfall` (Tier 1)** tại Thác Bạc Route 22–23 (`MQ-21`), giải đố đẩy đá xuyên **Victory Road**, và chinh phục liên hoàn **Tứ Đại Thiên Vương (Lorelei, Bruno, Agatha, Lance)** cùng **Nhà Vô Địch Blue** để ghi danh lên **Đại sảnh Danh vọng (Hall of Fame)**, mở **Expansion Pokédex (181 loài)** & nhận **`Tri-Pass`**.

#### Diễn biến Cốt truyện & Chuỗi Nhiệm vụ (Quest Chain)
1. **Route 22 — Trận Tiền Chiến Cuối Cùng với Blue:** Ngay trước cổng vào League Reception Gate phía Tây Viridian City, Blue chặn đường với đội hình 6 Pokémon gần như hoàn thiện để đo thực lực trước khi tiến vào Liên minh.
2. **Route 23 — Đại Lộ 8 Huy Hiệu (Badge Check Gates) & Thác Bạc (`BFS-07 Waterfall` Tier 1):** Một hành trình đầy tự hào xuyên qua 8 trạm kiểm định vinh danh lần lượt từ **Boulder Badge** tới **Earth Badge**, băng qua hồ nước bằng `BFS-05 Surf` và vượt thử thách canh gác tại **Thác Bạc Route 22–23 (`MQ-21`)** để mở khóa **`BFS-07 Waterfall` (Tier 1)** *(nâng cấp Tier 2 Mastery tại Icefall Cave Four Island `MQ-27`, đồng bộ `02` Mục 0.2)* trước khi tiến tới chân núi **Victory Road**.
3. **Victory Road (3 Tầng — 1F, 2F, 3F):**
   - **Cơ chế Giải đố Đẩy Đá (Boulder Switch Puzzle):** Tại mỗi tầng, người chơi phải dùng **`BFS-06 Strength`** đẩy những tảng đá trắng lớn đè chính xác lên các nút công tắc tròn trên mặt đất để hạ hàng rào chắn đường; tầng 3F thậm chí yêu cầu đẩy đá rơi xuống hố xuyên tầng về tầng 2F để hoàn thiện cầu đường.
   - **Di tích Lửa Cổ Đại & Liên kết `#146 Moltres`:** Trong bản gốc Red/Blue, Moltres cư ngụ ngay tầng 2F Victory Road; trong bản *FireRed/LeafGreen* và thiết kế MMO này, tầng 2F lưu giữ **Tàn tích Lông Vũ Lửa (Ember Shrine)** ghi dấu rằng Chim Lửa Huyền Thoại đã bay về **Đỉnh Mt. Ember (One Island — Quần đảo Sevii)** tích tụ năng lượng núi lửa (mở khóa cuộc đi săn trực tiếp ở Chương 10!).
   - Thu thập các TM & Sách Truyền Chiêu tối thượng trên đường đi (chuẩn `07` Mục 2 & `02` `MQ-21`–`MQ-24`): **`TM42 Iron Head`** (rương Victory Road 2F `MQ-21` dùng `BFS-06 Strength` & `SQ-26`), **`TM45 Air Slash`** (Đỉnh Vách Gió Hú Route 23 `MQ-21` cần `BFS-04 Fly` Tier 2), **Sách Truyền Chiêu #11 `Overheat`** (`MQ-21`), **`TM22 Ice Beam`** & **Sách Truyền Chiêu #12 `Focus Blast`** (`MQ-22` Lorelei & Bruno), **`TM48 Dragon Claw`** & **`TM20 Will O Wisp`** (`MQ-23` Mật thất Đỉnh Thác Victory Road / Agatha & Lance), **Sách Truyền Chiêu #10 `Hyper Beam`** (`MQ-24` Hall of Fame), và **Sách Truyền Chiêu #35 `Hail`** (Sư phụ Victory Road). *(Riêng `TM51 Swords Dance` mở tại `SQ-19` & Raid 4★ Viridian / `WE-12`; `TM36 Dragon Pulse` thuộc tuyến Hậu truyện `SQ-24`/`SQ-27` Chương 10.)*
4. **Indigo Plateau — Thử Thách 5 Trận Liên Hoàn Không Nghỉ:**
   - Chuẩn bị kỹ vật phẩm tại sảnh chính (`Full Restore`, `Revive`, `Hyper Potion`, `Max Ether`/`Elixir` để phục hồi PP). Một khi bước qua cánh cửa đầu tiên, người chơi phải chiến thắng **5 trận liên tiếp** mà không được quay lại Pokémon Center (chỉ dùng vật phẩm trong túi giữa các trận).
   - Lần lượt đánh bại **Lorelei (Băng)**, **Bruno (Giác Đấu)**, **Agatha (Ma)** và **Lance (Rồng)** — rồi sững sờ khi Lance thông báo kình địch **Blue** đã cán đích trước bạn vài phút và đang đợi trên ngai vàng Nhà Vô Địch!
5. **Khoảnh Khắc Đăng Quang & Hall of Fame:**
   - Đánh bại **Champion Blue** trong trận chiến đỉnh cao nhất Kanto. Ngay sau đó, **Giáo sư Oak** bước vào chứng kiến. Ông chỉ ra lý do Blue thua: *"Blue, cháu đã quên cách đối xử với Pokémon bằng tình yêu thương và niềm tin. Nếu không có điều đó, cháu sẽ không bao giờ trở thành Nhà Vô Địch thực thụ!"*
   - Giáo sư Oak dẫn Player vào **Đại sảnh Danh vọng (Hall of Fame — `MQ-24`)** ghi danh vĩnh viễn 6 Pokémon đồng hành lên bảng vàng MMO: mở khóa Danh hiệu **`Kanto Champion`**, **Trang Phục Huyền Thoại Red / Leaf** *(1 trong 6 Bộ Đặc biệt Transmog)* & hoàn thiện **Bộ Normal — *Bộ Lữ Khách Nguyên Bản (Wanderer's Classic Attire)***, nhận **Sách Truyền Chiêu #10 `Hyper Beam`**, mở nâng cấp **Expansion Pokédex (181 loài)** (bao gồm 21 Tiến hóa Liên thế hệ & 9 Siêu sao Mở rộng), nhận vé **`Tri-Pass`** tới Quần đảo Sevii, kích hoạt Nghi lễ **`Mega Ring`** tại Đài Tưởng niệm Đá Cổ, và mở Đấu trường **Battle Tower (`WE-12`)** & Giải PvP Xếp Hạng (`WE-09`)!

#### Hệ Sinh Thái Pokémon Hoang Dã Chương 9
| Khu vực | Pokémon Hoang dã (Hệ) | Cấp độ | Ghi chú Sinh thái |
| :--- | :--- | :---: | :--- |
| **Victory Road (1F–3F)** | `#067 Machoke` (Fighting), `#075 Graveler` (Rock/Ground), `#095 Onix`, `#105 Marowak` (Ground), `#057 Primeape` (Fighting), `#042 Golbat`, `#024 Arbok`, `#049 Venomoth` | Lv. 32–46 | Bãi luyện cấp cuối cùng trước Indigo Plateau (cấp độ cao, giàu EXP) |

#### Trận 9.1A — Kình địch Blue tại Route 22 trước Cổng Liên minh (Nếu Player chọn Bulbasaur)

| STT | #ID | Pokémon | Lv | Hệ | Nội tại | Vật phẩm | HP | ATK | DEF | SpA | SpD | SPD | BST | Điểm yếu Hệ |
| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | #018 | **Pidgeot** | Lv.47 | Normal / Flying | Keen Eye | Không có | 83 | 80 | 75 | 70 | 70 | 101 | **479** | ×2: Electric, Ice, Rock |
| 2 | #111 | **Rhyhorn** | Lv.45 | Ground / Rock | Rock Head | Không có | 80 | 85 | 95 | 30 | 30 | 25 | **345** | ×4: Water, Grass; ×2: Ice, Fighting, Ground, Steel |
| 3 | #102 | **Exeggcute** | Lv.45 | Grass / Psychic | Chlorophyll | Không có | 60 | 40 | 80 | 60 | 45 | 40 | **325** | ×4: Bug; ×2: Fire, Ice, Poison, Flying, Ghost, Dark |
| 4 | #130 | **Gyarados** | Lv.45 | Water / Flying | Intimidate | Không có | 95 | 125 | 79 | 60 | 100 | 81 | **540** | ×4: Electric; ×2: Rock |
| 5 | #065 | **Alakazam** | Lv.47 | Psychic | Synchronize | Không có | 55 | 50 | 45 | 135 | 95 | 120 | **500** | ×2: Bug, Ghost, Dark |
| 6 | #006 | **Charizard** | Lv.53 | Fire / Flying | Blaze | Không có | 78 | 84 | 78 | 109 | 85 | 100 | **534** | ×4: Rock; ×2: Water, Electric |

**Chi tiết Bộ Chiêu Thức & Vai Trò Chiến Thuật (Chuẩn `moves_database.json`):**

| Pokémon (Lv) | Chiêu 1 | Chiêu 2 | Chiêu 3 | Chiêu 4 | Vai trò & Cách hóa giải |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Pidgeot** (Lv.47) | **Wing Attack** (Flying / Physical, Pow 60, Acc 100%, PP 35) | **Quick Attack** (Normal / Physical, Pow 40, Acc 100%, PP 30) | **Feather Dance** (Flying / Status, Pow —, Acc 100%, PP 15) | **Whirlwind** (Normal / Status, Pow —, Acc —, PP 20) | Tốc độ cao và giảm ATK bằng Feather Dance. |
| **Rhyhorn** (Lv.45) | **Take Down** (Normal / Physical, Pow 90, Acc 85%, PP 20) | **Rock Blast** (Rock / Physical, Pow 25, Acc 90%, PP 10) | **Scary Face** (Normal / Status, Pow —, Acc 100%, PP 10) | **Earthquake** (Ground / Physical, Pow 100, Acc 100%, PP 10) | Sát thương vật lý mạnh, cực yếu Water/Grass (×4). |
| **Exeggcute** (Lv.45) | **Confusion** (Psychic / Special, Pow 50, Acc 100%, PP 25) | **Sleep Powder** (Grass / Status, Pow —, Acc 75%, PP 15) | **Solar Beam** (Grass / Special, Pow 120, Acc 100%, PP 10) | **Poison Powder** (Poison / Status, Pow —, Acc 75%, PP 35) | Rải trạng thái Sleep/Poison. |
| **Gyarados** (Lv.45) | **Hydro Pump** (Water / Special, Pow 110, Acc 80%, PP 5) | **Thrash** (Normal / Physical, Pow 120, Acc 100%, PP 10) | **Bite** (Dark / Physical, Pow 60, Acc 100%, PP 25) | **Leer** (Normal / Status, Pow —, Acc 100%, PP 30) | Áp lực tấn công lớn, yếu Electric (×4). |
| **Alakazam** (Lv.47) | **Psychic** (Psychic / Special, Pow 90, Acc 100%, PP 10) | **Calm Mind** (Psychic / Status, Pow —, Acc —, PP 20) | **Future Sight** (Psychic / Special, Pow 120, Acc 100%, PP 10) | **Recover** (Normal / Status, Pow —, Acc —, PP 5) | Sát thủ Special tốc độ cao SPD 120. |
| **Charizard** (Lv.53) | **Flamethrower** (Fire / Special, Pow 90, Acc 100%, PP 15) | **Slash** (Normal / Physical, Pow 70, Acc 100%, PP 20) | **Wing Attack** (Flying / Physical, Pow 60, Acc 100%, PP 35) | **Fire Spin** (Fire / Special, Pow 35, Acc 85%, PP 15) | Át chủ bài Lv.53 (yếu Rock ×4, Water/Electric ×2). |

- **Hiệu ứng Nội tại trong trận:** **Keen Eye**: Ngăn bị giảm Độ chính xác (Accuracy); **Rock Head**: Miễn nhiễm sát thương phản đòn (Recoil); **Chlorophyll**: Nhân đôi SPD dưới trời Nắng gắt (Harsh Sunlight); **Intimidate**: Giảm 1 bậc ATK của đối thủ khi ra sân; **Synchronize**: Truyền ngược Bỏng, Tê liệt hoặc Trúng độc sang kẻ gây ra; **Blaze**: Tăng 1.5× sát thương chiêu Fire khi HP ≤ 1/3.
- **Phân tích Chiến thuật & Khắc hệ:** Bài kiểm tra tổng hợp đội hình 6 Pokémon trước khi vào Victory Road! Khai thác tối đa điểm yếu **×4** của `Rhyhorn` (Water/Grass), `Gyarados` (Electric), `Charizard` (Rock) và `Exeggcute` (Bug); dùng đòn vật lý mạnh xử lý `Alakazam` (DEF 45).
- **Phần thưởng chiến thắng:** 1.908 Pokédollar + Mở đường vào Route 23 (Cổng Kiểm định 8 Huy hiệu).

#### Trận 9.1B — Kình địch Blue tại Route 22 trước Cổng Liên minh (Nếu Player chọn Charmander)

| STT | #ID | Pokémon | Lv | Hệ | Nội tại | Vật phẩm | HP | ATK | DEF | SpA | SpD | SPD | BST | Điểm yếu Hệ |
| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | #018 | **Pidgeot** | Lv.47 | Normal / Flying | Keen Eye | Không có | 83 | 80 | 75 | 70 | 70 | 101 | **479** | ×2: Electric, Ice, Rock |
| 2 | #111 | **Rhyhorn** | Lv.45 | Ground / Rock | Rock Head | Không có | 80 | 85 | 95 | 30 | 30 | 25 | **345** | ×4: Water, Grass; ×2: Ice, Fighting, Ground, Steel |
| 3 | #058 | **Growlithe** | Lv.45 | Fire | Intimidate | Không có | 55 | 70 | 45 | 70 | 50 | 60 | **350** | ×2: Water, Ground, Rock |
| 4 | #102 | **Exeggcute** | Lv.45 | Grass / Psychic | Chlorophyll | Không có | 60 | 40 | 80 | 60 | 45 | 40 | **325** | ×4: Bug; ×2: Fire, Ice, Poison, Flying, Ghost, Dark |
| 5 | #065 | **Alakazam** | Lv.47 | Psychic | Synchronize | Không có | 55 | 50 | 45 | 135 | 95 | 120 | **500** | ×2: Bug, Ghost, Dark |
| 6 | #009 | **Blastoise** | Lv.53 | Water | Torrent | Không có | 79 | 83 | 100 | 85 | 105 | 78 | **530** | ×2: Grass, Electric |

**Chi tiết Bộ Chiêu Thức & Vai Trò Chiến Thuật (Chuẩn `moves_database.json`):**

| Pokémon (Lv) | Chiêu 1 | Chiêu 2 | Chiêu 3 | Chiêu 4 | Vai trò & Cách hóa giải |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Pidgeot** (Lv.47) | **Wing Attack** (Flying / Physical, Pow 60, Acc 100%, PP 35) | **Quick Attack** (Normal / Physical, Pow 40, Acc 100%, PP 30) | **Feather Dance** (Flying / Status, Pow —, Acc 100%, PP 15) | **Whirlwind** (Normal / Status, Pow —, Acc —, PP 20) | Tiên phong kiểm soát tốc độ. |
| **Rhyhorn** (Lv.45) | **Take Down** (Normal / Physical, Pow 90, Acc 85%, PP 20) | **Rock Blast** (Rock / Physical, Pow 25, Acc 90%, PP 10) | **Scary Face** (Normal / Status, Pow —, Acc 100%, PP 10) | **Earthquake** (Ground / Physical, Pow 100, Acc 100%, PP 10) | Phòng thủ vật lý dày, yếu Water/Grass ×4. |
| **Growlithe** (Lv.45) | **Flamethrower** (Fire / Special, Pow 90, Acc 100%, PP 15) | **Take Down** (Normal / Physical, Pow 90, Acc 85%, PP 20) | **Bite** (Dark / Physical, Pow 60, Acc 100%, PP 25) | **Agility** (Psychic / Status, Pow —, Acc —, PP 30) | Hạ ATK bằng Intimidate và phun Flamethrower. |
| **Exeggcute** (Lv.45) | **Confusion** (Psychic / Special, Pow 50, Acc 100%, PP 25) | **Sleep Powder** (Grass / Status, Pow —, Acc 75%, PP 15) | **Solar Beam** (Grass / Special, Pow 120, Acc 100%, PP 10) | **Poison Powder** (Poison / Status, Pow —, Acc 75%, PP 35) | Gây Ngủ làm gián đoạn nhịp đấu. |
| **Alakazam** (Lv.47) | **Psychic** (Psychic / Special, Pow 90, Acc 100%, PP 10) | **Calm Mind** (Psychic / Status, Pow —, Acc —, PP 20) | **Future Sight** (Psychic / Special, Pow 120, Acc 100%, PP 10) | **Recover** (Normal / Status, Pow —, Acc —, PP 5) | SpA 135 đe dọa toàn đội nếu để Calm Mind. |
| **Blastoise** (Lv.53) | **Hydro Pump** (Water / Special, Pow 110, Acc 80%, PP 5) | **Bite** (Dark / Physical, Pow 60, Acc 100%, PP 25) | **Skull Bash** (Normal / Physical, Pow 130, Acc 100%, PP 10) | **Rain Dance** (Water / Status, Pow —, Acc —, PP 5) | Át chủ bài Lv.53 có Rain Dance khuếch đại Hydro Pump lên 1.5×! |

- **Hiệu ứng Nội tại trong trận:** **Keen Eye**: Ngăn bị giảm Độ chính xác (Accuracy); **Rock Head**: Miễn nhiễm sát thương phản đòn (Recoil); **Intimidate**: Giảm 1 bậc ATK của đối thủ khi ra sân; **Chlorophyll**: Nhân đôi SPD dưới trời Nắng gắt (Harsh Sunlight); **Synchronize**: Truyền ngược Bỏng, Tê liệt hoặc Trúng độc sang kẻ gây ra; **Torrent**: Tăng 1.5× sát thương chiêu Water khi HP ≤ 1/3.
- **Phân tích Chiến thuật & Khắc hệ:** Dùng `Lapras`/`Vaporeon` hạ nhanh `Rhyhorn` và `Growlithe`, dùng `Charizard` đốt `Exeggcute`, và dùng `Jolteon`/`Zapdos`/`Raichu` hạ gục `Pidgeot` và `Blastoise` (trước khi Rain Dance kịp kích hoạt!).
- **Phần thưởng chiến thắng:** 1.908 Pokédollar + Mở đường vào Route 23.

#### Trận 9.1C — Kình địch Blue tại Route 22 trước Cổng Liên minh (Nếu Player chọn Squirtle)

| STT | #ID | Pokémon | Lv | Hệ | Nội tại | Vật phẩm | HP | ATK | DEF | SpA | SpD | SPD | BST | Điểm yếu Hệ |
| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | #018 | **Pidgeot** | Lv.47 | Normal / Flying | Keen Eye | Không có | 83 | 80 | 75 | 70 | 70 | 101 | **479** | ×2: Electric, Ice, Rock |
| 2 | #111 | **Rhyhorn** | Lv.45 | Ground / Rock | Rock Head | Không có | 80 | 85 | 95 | 30 | 30 | 25 | **345** | ×4: Water, Grass; ×2: Ice, Fighting, Ground, Steel |
| 3 | #130 | **Gyarados** | Lv.45 | Water / Flying | Intimidate | Không có | 95 | 125 | 79 | 60 | 100 | 81 | **540** | ×4: Electric; ×2: Rock |
| 4 | #058 | **Growlithe** | Lv.45 | Fire | Intimidate | Không có | 55 | 70 | 45 | 70 | 50 | 60 | **350** | ×2: Water, Ground, Rock |
| 5 | #065 | **Alakazam** | Lv.47 | Psychic | Synchronize | Không có | 55 | 50 | 45 | 135 | 95 | 120 | **500** | ×2: Bug, Ghost, Dark |
| 6 | #003 | **Venusaur** | Lv.53 | Grass / Poison | Overgrow | Không có | 80 | 82 | 83 | 100 | 100 | 80 | **525** | ×2: Fire, Ice, Flying, Psychic |

**Chi tiết Bộ Chiêu Thức & Vai Trò Chiến Thuật (Chuẩn `moves_database.json`):**

| Pokémon (Lv) | Chiêu 1 | Chiêu 2 | Chiêu 3 | Chiêu 4 | Vai trò & Cách hóa giải |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Pidgeot** (Lv.47) | **Wing Attack** (Flying / Physical, Pow 60, Acc 100%, PP 35) | **Quick Attack** (Normal / Physical, Pow 40, Acc 100%, PP 30) | **Feather Dance** (Flying / Status, Pow —, Acc 100%, PP 15) | **Whirlwind** (Normal / Status, Pow —, Acc —, PP 20) | Tiên phong tốc độ cao. |
| **Rhyhorn** (Lv.45) | **Take Down** (Normal / Physical, Pow 90, Acc 85%, PP 20) | **Rock Blast** (Rock / Physical, Pow 25, Acc 90%, PP 10) | **Scary Face** (Normal / Status, Pow —, Acc 100%, PP 10) | **Earthquake** (Ground / Physical, Pow 100, Acc 100%, PP 10) | Tấn công Ground mạnh. |
| **Gyarados** (Lv.45) | **Hydro Pump** (Water / Special, Pow 110, Acc 80%, PP 5) | **Thrash** (Normal / Physical, Pow 120, Acc 100%, PP 10) | **Bite** (Dark / Physical, Pow 60, Acc 100%, PP 25) | **Leer** (Normal / Status, Pow —, Acc 100%, PP 30) | Yếu Electric ×4. |
| **Growlithe** (Lv.45) | **Flamethrower** (Fire / Special, Pow 90, Acc 100%, PP 15) | **Take Down** (Normal / Physical, Pow 90, Acc 85%, PP 20) | **Bite** (Dark / Physical, Pow 60, Acc 100%, PP 25) | **Agility** (Psychic / Status, Pow —, Acc —, PP 30) | Gây áp lực hệ Fire. |
| **Alakazam** (Lv.47) | **Psychic** (Psychic / Special, Pow 90, Acc 100%, PP 10) | **Calm Mind** (Psychic / Status, Pow —, Acc —, PP 20) | **Future Sight** (Psychic / Special, Pow 120, Acc 100%, PP 10) | **Recover** (Normal / Status, Pow —, Acc —, PP 5) | Chủ lực Special tốc độ cao. |
| **Venusaur** (Lv.53) | **Solar Beam** (Grass / Special, Pow 120, Acc 100%, PP 10) | **Sunny Day** (Fire / Status, Pow —, Acc —, PP 5) | **Synthesis** (Grass / Status, Pow —, Acc —, PP 5) | **Growth** (Normal / Status, Pow —, Acc —, PP 20) | Át chủ bài Lv.53 (Nội tại Overgrow) combo Sunny Day + Solar Beam bắn tức thì không cần nạp lượt và hồi 2/3 HP bằng Synthesis! |

- **Hiệu ứng Nội tại trong trận:** **Keen Eye**: Ngăn bị giảm Độ chính xác (Accuracy); **Rock Head**: Miễn nhiễm sát thương phản đòn (Recoil); **Intimidate**: Giảm 1 bậc ATK của đối thủ khi ra sân; **Synchronize**: Truyền ngược Bỏng, Tê liệt hoặc Trúng độc sang kẻ gây ra; **Overgrow**: Tăng 1.5× sát thương chiêu Grass khi HP ≤ 1/3.
- **Phân tích Chiến thuật & Khắc hệ:** Không cho `Venusaur` giữ thời tiết `Sunny Day` — dùng Pokémon hệ Fire/Flying/Psychic/Ice (`Ice Beam` từ Blastoise/Lapras hoặc `Psychic` từ Alakazam) dứt điểm ngay lượt đầu!
- **Phần thưởng chiến thắng:** 1.908 Pokédollar + Mở đường vào Route 23.

#### TỨ ĐẠI THIÊN VƯƠNG 1 — LORELEI (CHUYÊN GIA HỆ BĂNG — ICE)

| STT | #ID | Pokémon | Lv | Hệ | Nội tại | Vật phẩm | HP | ATK | DEF | SpA | SpD | SPD | BST | Điểm yếu Hệ |
| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | #087 | **Dewgong** | Lv.52 | Water / Ice | Thick Fat | Không có | 90 | 70 | 80 | 70 | 95 | 70 | **475** | ×2: Grass, Electric, Fighting, Rock; (Lưu ý: Thick Fat giảm 50% sát thương Fire & Ice) |
| 2 | #091 | **Cloyster** | Lv.51 | Water / Ice | Shell Armor | Không có | 50 | 95 | 180 | 85 | 45 | 70 | **525** | ×2: Grass, Electric, Fighting, Rock |
| 3 | #080 | **Slowbro** | Lv.52 | Water / Psychic | Oblivious | Không có | 95 | 75 | 110 | 100 | 80 | 30 | **490** | ×2: Grass, Electric, Bug, Ghost, Dark |
| 4 | #124 | **Jynx** | Lv.54 | Ice / Psychic | Oblivious | Không có | 65 | 50 | 35 | 115 | 95 | 95 | **455** | ×2: Fire, Bug, Rock, Ghost, Dark, Steel |
| 5 | #131 | **Lapras** | Lv.54 | Water / Ice | Water Absorb | Sitrus Berry / Full Restore (AI dùng tối đa 2 lần) | 130 | 85 | 80 | 85 | 95 | 60 | **535** | ×2: Grass, Electric, Fighting, Rock |

**Chi tiết Bộ Chiêu Thức & Vai Trò Chiến Thuật (Chuẩn `moves_database.json`):**

| Pokémon (Lv) | Chiêu 1 | Chiêu 2 | Chiêu 3 | Chiêu 4 | Vai trò & Cách hóa giải |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Dewgong** (Lv.52) | **Ice Beam** (Ice / Special, Pow 90, Acc 100%, PP 10) | **Surf** (Water / Special, Pow 90, Acc 100%, PP 15) | **Hail** (Ice / Status, Pow —, Acc —, PP 10) | **Safeguard** (Normal / Status, Pow —, Acc —, PP 25) | Mở màn dựng Safeguard (chống trạng thái 5 lượt) và gọi Mưa đá Hail. |
| **Cloyster** (Lv.51) | **Ice Beam** (Ice / Special, Pow 90, Acc 100%, PP 10) | **Surf** (Water / Special, Pow 90, Acc 100%, PP 15) | **Spikes** (Ground / Status, Pow —, Acc —, PP 20) | **Hail** (Ice / Status, Pow —, Acc —, PP 10) | DEF gốc 180 cứng nhất Kanto nhưng SpD cực yếu (45)! Rải bẫy Spikes. |
| **Slowbro** (Lv.52) | **Surf** (Water / Special, Pow 90, Acc 100%, PP 15) | **Ice Beam** (Ice / Special, Pow 90, Acc 100%, PP 10) | **Yawn** (Normal / Status, Pow —, Acc —, PP 10) | **Amnesia** (Psychic / Status, Pow —, Acc —, PP 20) | Dùng Amnesia (+2 SpD) và Yawn gây Ngủ kéo dài trận chiến. |
| **Jynx** (Lv.54) | **Ice Punch** (Ice / Physical, Pow 75, Acc 100%, PP 15) | **Double Slap** (Normal / Physical, Pow 15, Acc 85%, PP 10) | **Lovely Kiss** (Normal / Status, Pow —, Acc 75%, PP 10) | **Psychic** (Psychic / Special, Pow 90, Acc 100%, PP 10) | SpA 115, SPD 95; gây Ngủ bằng Lovely Kiss rồi đánh Psychic cực đau nhưng DEF vật lý chỉ 35! |
| **Lapras** (Lv.54) | **Ice Beam** (Ice / Special, Pow 90, Acc 100%, PP 10) | **Surf** (Water / Special, Pow 90, Acc 100%, PP 15) | **Body Slam** (Normal / Physical, Pow 85, Acc 100%, PP 15) | **Confuse Ray** (Ghost / Status, Pow —, Acc 100%, PP 10) | Át chủ bài BST 535, HP 130 siêu trâu; miễn nhiễm chiêu Water nhờ Water Absorb! |

- **Hiệu ứng Nội tại trong trận:** **Thick Fat**: Giảm một nửa sát thương nhận từ chiêu Fire và Ice; **Shell Armor**: Miễn nhiễm đòn Chí mạng (Critical Hit); **Oblivious**: Miễn nhiễm trạng thái Si mê (Infatuation), `Captivate`, `Taunt` và `Intimidate` (chuẩn Gen IX); **Water Absorb**: Hấp thụ chiêu Water và hồi 1/4 HP tối đa.
- **Phân tích Chiến thuật & Khắc hệ:** **Chiến thuật khắc chế Lorelei:** 4/5 Pokémon của Lorelei mang hệ **Water** (`Dewgong`, `Cloyster`, `Slowbro`, `Lapras`) nên **Electric (`Thunderbolt`)** là vũ khí tối thượng xuyên thủng gần như toàn đội (đặc biệt `Cloyster` SpD chỉ 45 bị 1 hit KO ngay!).
  - **Fighting (`Brick Break`/`Close Combat`/`Low Kick`)** khắc **×2 lên `Dewgong`, `Cloyster`, `Lapras`** (tránh dùng trước `Slowbro` và `Jynx` có hệ Psychic!).
  - **`Jynx`** (Ice/Psychic) yếu **Fire, Bug, Rock, Ghost, Dark, Steel (×2)** và có DEF chỉ 35 — dùng đòn **Vật lý (Physical)** đánh thẳng vào DEF như `Rock Slide`/`Crunch`/`X-Scissor`/`Shadow Claw` (hoặc đòn **Đặc biệt (Special)** như `Flamethrower`/`Shadow Ball` đánh vào SpD 95) để kết liễu trong 1 lượt trước khi dính `Lovely Kiss`. - Không dùng chiêu Water lên `Lapras` vì **Water Absorb** sẽ hồi lại 25% HP cho nó!
- **Phần thưởng chiến thắng:** 5.400 Pokédollar + Bản vẽ nâng cấp **Bộ Ice — *Bộ Hộ Vệ Băng Hà (Glacier Warden Parka)*** *(PvE, tắt 100% PvP Rank)* + Mở cánh cửa phòng Thiên Vương 2.

#### TỨ ĐẠI THIÊN VƯƠNG 2 — BRUNO (CHUYÊN GIA HỆ GIÁC ĐẤU — FIGHTING)

| STT | #ID | Pokémon | Lv | Hệ | Nội tại | Vật phẩm | HP | ATK | DEF | SpA | SpD | SPD | BST | Điểm yếu Hệ |
| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | #095 | **Onix** | Lv.51 | Rock / Ground | Rock Head | Không có | 35 | 45 | 160 | 30 | 45 | 70 | **385** | ×4: Water, Grass; ×2: Ice, Fighting, Ground, Steel |
| 2 | #107 | **Hitmonchan** | Lv.53 | Fighting | Iron Fist | Không có | 50 | 105 | 79 | 35 | 110 | 76 | **455** | ×2: Flying, Psychic, Fairy |
| 3 | #106 | **Hitmonlee** | Lv.53 | Fighting | Limber | Không có | 50 | 120 | 53 | 35 | 110 | 87 | **455** | ×2: Flying, Psychic, Fairy |
| 4 | #095 | **Onix** | Lv.54 | Rock / Ground | Sturdy | Không có | 35 | 45 | 160 | 30 | 45 | 70 | **385** | ×4: Water, Grass; ×2: Ice, Fighting, Ground, Steel |
| 5 | #068 | **Machamp** | Lv.56 | Fighting | Guts | Sitrus Berry / Full Restore (AI dùng tối đa 2 lần) | 90 | 130 | 80 | 65 | 85 | 55 | **505** | ×2: Flying, Psychic, Fairy |

**Chi tiết Bộ Chiêu Thức & Vai Trò Chiến Thuật (Chuẩn `moves_database.json`):**

| Pokémon (Lv) | Chiêu 1 | Chiêu 2 | Chiêu 3 | Chiêu 4 | Vai trò & Cách hóa giải |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Onix** (Lv.51) | **Earthquake** (Ground / Physical, Pow 100, Acc 100%, PP 10) | **Iron Tail** (Steel / Physical, Pow 100, Acc 75%, PP 15) | **Rock Tomb** (Rock / Physical, Pow 60, Acc 95%, PP 15) | **Roar** (Normal / Status, Pow —, Acc —, PP 20) | Mở màn ép đổi Pokémon bằng Roar và gây sát thương Ground/Rock. |
| **Hitmonchan** (Lv.53) | **Sky Uppercut** (Fighting / Physical, Pow 85, Acc 90%, PP 15) | **Mach Punch** (Fighting / Physical, Pow 40, Acc 100%, PP 30) | **Rock Tomb** (Rock / Physical, Pow 60, Acc 95%, PP 15) | **Counter** (Fighting / Physical, Pow —, Acc 100%, PP 20) | Iron Fist tăng 1.2× sức mạnh các đòn đấm; Counter phản đòn vật lý cực nguy hiểm! |
| **Hitmonlee** (Lv.53) | **Mega Kick** (Normal / Physical, Pow 120, Acc 75%, PP 5) | **Foresight** (Normal / Status, Pow —, Acc —, PP 40) | **Brick Break** (Fighting / Physical, Pow 75, Acc 100%, PP 15) | **Facade** (Normal / Physical, Pow 70, Acc 100%, PP 20) | ATK 120 cực mạnh; dùng Foresight để đánh trúng cả hệ Ghost. |
| **Onix** (Lv.54) | **Earthquake** (Ground / Physical, Pow 100, Acc 100%, PP 10) | **Iron Tail** (Steel / Physical, Pow 100, Acc 75%, PP 15) | **Sand Tomb** (Ground / Physical, Pow 35, Acc 85%, PP 15) | **Double Edge** (Normal / Physical, Pow 120, Acc 100%, PP 15) | Bẫy giữ chân bằng Sand Tomb và sống sót 1 HP nhờ Sturdy. |
| **Machamp** (Lv.56) | **Cross Chop** (Fighting / Physical, Pow 100, Acc 80%, PP 5) | **Bulk Up** (Fighting / Status, Pow —, Acc —, PP 20) | **Scary Face** (Normal / Status, Pow —, Acc 100%, PP 10) | **Rock Tomb** (Rock / Physical, Pow 60, Acc 95%, PP 15) | Át chủ bài BST 505, ATK 130! Bulk Up tăng cả ATK lẫn DEF; tuyệt đối không gây trạng thái Bỏng/Độc/Tê liệt kẻo kích hoạt Guts (×1.5 ATK)! |

- **Hiệu ứng Nội tại trong trận:** **Rock Head**: Miễn nhiễm sát thương phản đòn (Recoil); **Iron Fist**: Tăng 1.2× sức mạnh các chiêu dạng đấm (Punch); **Limber**: Miễn nhiễm trạng thái Tê liệt (Paralysis); **Sturdy**: Sống sót với 1 HP nếu bị đánh gục từ lúc đầy HP; miễn nhiễm đòn OHKO; **Guts**: Tăng 1.5× ATK khi dính trạng thái bất lợi chính.
- **Phân tích Chiến thuật & Khắc hệ:** **Chiến thuật khắc chế Bruno:**
  - Hai con **`Onix`** (Rock/Ground) yếu **Water (×4), Grass (×4)** và SpD chỉ 45 — một đòn `Surf`/`Giga Drain` giải quyết ngay (lưu ý `Sturdy` ở con thứ 2).
  - Ba chiến binh **`Hitmonchan`, `Hitmonlee`, `Machamp`** (thuần **Fighting**) cùng yếu **Psychic (×2), Flying (×2), Fairy (×2)**. **`Alakazam`**, **`Starmie`**, **`Exeggutor`**, **`Mr. Mime`** hoặc **`Clefable`** (`Moonblast`/`Psychic`) đánh thẳng vào hệ Special sẽ tránh được chiêu **`Counter`** của Hitmonchan lẫn tăng DEF từ **`Bulk Up`** của Machamp!
- **Phần thưởng chiến thắng:** 5.600 Pokédollar + Bản vẽ nâng cấp **Bộ Fighting — *Bộ Võ Sư Cực Đạo (Grandmaster Dojo Gi)*** *(PvE, tắt 100% PvP Rank)* + Mở cánh cửa phòng Thiên Vương 3.

#### TỨ ĐẠI THIÊN VƯƠNG 3 — AGATHA (CHUYÊN GIA HỆ MA — GHOST)

| STT | #ID | Pokémon | Lv | Hệ | Nội tại | Vật phẩm | HP | ATK | DEF | SpA | SpD | SPD | BST | Điểm yếu Hệ |
| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | #094 | **Gengar** | Lv.54 | Ghost / Poison | Cursed Body | Không có | 60 | 65 | 60 | 130 | 75 | 110 | **500** | ×2: Ground, Psychic, Ghost, Dark |
| 2 | #042 | **Golbat** | Lv.54 | Poison / Flying | Inner Focus | Không có | 75 | 80 | 70 | 65 | 75 | 90 | **455** | ×2: Electric, Ice, Psychic, Rock |
| 3 | #093 | **Haunter** | Lv.53 | Ghost / Poison | Levitate | Không có | 45 | 50 | 45 | 115 | 55 | 95 | **405** | ×2: Ground, Psychic, Ghost, Dark; (Lưu ý: Levitate miễn nhiễm Ground ×0) |
| 4 | #024 | **Arbok** | Lv.56 | Poison | Intimidate | Không có | 60 | 95 | 69 | 65 | 79 | 80 | **448** | ×2: Ground, Psychic |
| 5 | #094 | **Gengar** | Lv.58 | Ghost / Poison | Cursed Body | Sitrus Berry / Full Restore (AI dùng tối đa 2 lần) | 60 | 65 | 60 | 130 | 75 | 110 | **500** | ×2: Ground, Psychic, Ghost, Dark |

**Chi tiết Bộ Chiêu Thức & Vai Trò Chiến Thuật (Chuẩn `moves_database.json`):**

| Pokémon (Lv) | Chiêu 1 | Chiêu 2 | Chiêu 3 | Chiêu 4 | Vai trò & Cách hóa giải |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Gengar** (Lv.54) | **Shadow Punch** (Ghost / Physical, Pow 60, Acc —, PP 20) | **Confuse Ray** (Ghost / Status, Pow —, Acc 100%, PP 10) | **Toxic** (Poison / Status, Pow —, Acc 90%, PP 10) | **Double Team** (Normal / Status, Pow —, Acc —, PP 15) | Rối loạn bằng Confuse Ray + Double Team và rải Toxic. |
| **Golbat** (Lv.54) | **Confuse Ray** (Ghost / Status, Pow —, Acc 100%, PP 10) | **Poison Fang** (Poison / Physical, Pow 50, Acc 100%, PP 15) | **Air Cutter** (Flying / Special, Pow 60, Acc 95%, PP 25) | **Bite** (Dark / Physical, Pow 60, Acc 100%, PP 25) | Tốc độ cao, gây Độc nặng bằng Poison Fang và Hỗn loạn. |
| **Haunter** (Lv.53) | **Shadow Punch** (Ghost / Physical, Pow 60, Acc —, PP 20) | **Hypnosis** (Psychic / Status, Pow —, Acc 60%, PP 20) | **Dream Eater** (Psychic / Special, Pow 100, Acc 100%, PP 15) | **Mean Look** (Normal / Status, Pow —, Acc —, PP 5) | Khóa chạy bằng Mean Look, gây Ngủ bằng Hypnosis rồi hút máu bằng Dream Eater; Levitate miễn nhiễm Ground! |
| **Arbok** (Lv.56) | **Sludge Bomb** (Poison / Special, Pow 90, Acc 100%, PP 10) | **Screech** (Normal / Status, Pow —, Acc 85%, PP 40) | **Iron Tail** (Steel / Physical, Pow 100, Acc 75%, PP 15) | **Bite** (Dark / Physical, Pow 60, Acc 100%, PP 25) | Giảm ATK khi ra sân và tấn công mạnh bằng Sludge Bomb STAB (Power 90). |
| **Gengar** (Lv.58) | **Shadow Ball** (Ghost / Special, Pow 80, Acc 100%, PP 15) | **Sludge Bomb** (Poison / Special, Pow 90, Acc 100%, PP 10) | **Hypnosis** (Psychic / Status, Pow —, Acc 60%, PP 20) | **Nightmare** (Ghost / Status, Pow —, Acc 100%, PP 15) | Át chủ bài Lv.58 (SpA 130, SPD 110)! Combo Hypnosis + Nightmare rút 1/4 HP mỗi lượt, Shadow Ball STAB siêu mạnh! |

- **Hiệu ứng Nội tại trong trận:** **Cursed Body**: 30% cơ hội vô hiệu hóa (Disable) chiêu thức vừa đánh trúng mình; **Inner Focus**: Miễn nhiễm choáng (Flinch) và miễn nhiễm `Intimidate` (chuẩn Gen IX); **Levitate**: Lơ lửng, miễn nhiễm hoàn toàn các chiêu hệ Ground; **Intimidate**: Giảm 1 bậc ATK của đối thủ khi ra sân.
- **Phân tích Chiến thuật & Khắc hệ:** **Chiến thuật khắc chế Agatha (chuẩn 100% `pokemon_roster.json`):**
  - **Toàn bộ 5 Pokémon của Agatha đều mang hệ `Poison`**, do đó **Psychic (`Psychic`) gây ×2 lên CẢ 5 CON!** (Tuy nhiên cần tốc độ cao hơn SPD 110 của Gengar như `Alakazam`/`Starmie`/`Jolteon` để không bị `Shadow Ball` ×2 đánh ngược trước!).
  - **Chi tiết cực quan trọng chuẩn JSON hiện đại:** Hai con **`Gengar`** sở hữu nội tại **`Cursed Body`** (KHÔNG có `Levitate`), nên **`Earthquake` (Ground ×2)** đánh trúng thẳng vào DEF 60 mỏng manh của cả hai Gengar và `Arbok`! Chỉ riêng **`Haunter`** vẫn giữ **`Levitate`** miễn nhiễm Ground — hãy hạ Haunter bằng `Psychic`, `Shadow Ball` hoặc `Crunch`/`Dark Pulse`.
  - Mang **`Snorlax`** (Normal miễn nhiễm hoàn toàn `Shadow Ball`/`Shadow Punch` ×0!) cầm `Chesto Berry` và tận dụng chỉ số ATK 110 với các đòn Vật lý **`Earthquake`** (×2 lên Gengar & Arbok), **`Crunch`** (Dark / Physical đánh ×2 vào cả Gengar lẫn Haunter `Levitate`) hoặc **`Body Slam`** sẽ gần như bất tử trước Agatha!
- **Phần thưởng chiến thắng:** 5.800 Pokédollar + Bản vẽ nâng cấp **Bộ Ghost — *Bộ Linh Mục U Ảnh (Phantom Medium Haori)*** *(PvE, tắt 100% PvP Rank)* + Mở cánh cửa phòng Thiên Vương 4.

#### TỨ ĐẠI THIÊN VƯƠNG 4 — LANCE (THỦ LĨNH HỆ RỒNG — DRAGON)

| STT | #ID | Pokémon | Lv | Hệ | Nội tại | Vật phẩm | HP | ATK | DEF | SpA | SpD | SPD | BST | Điểm yếu Hệ |
| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | #130 | **Gyarados** | Lv.56 | Water / Flying | Intimidate | Không có | 95 | 125 | 79 | 60 | 100 | 81 | **540** | ×4: Electric; ×2: Rock |
| 2 | #148 | **Dragonair** | Lv.54 | Dragon | Shed Skin | Không có | 61 | 84 | 65 | 70 | 70 | 70 | **420** | ×2: Ice, Dragon, Fairy |
| 3 | #148 | **Dragonair** | Lv.54 | Dragon | Shed Skin | Không có | 61 | 84 | 65 | 70 | 70 | 70 | **420** | ×2: Ice, Dragon, Fairy |
| 4 | #142 | **Aerodactyl** | Lv.58 | Rock / Flying | Pressure | Không có | 80 | 105 | 65 | 60 | 75 | 130 | **515** | ×2: Water, Electric, Ice, Rock, Steel |
| 5 | #149 | **Dragonite** | Lv.60 | Dragon / Flying | Inner Focus | Sitrus Berry / Full Restore (AI dùng tối đa 2 lần) | 91 | 134 | 95 | 100 | 100 | 80 | **600** | ×4: Ice; ×2: Rock, Dragon, Fairy |

**Chi tiết Bộ Chiêu Thức & Vai Trò Chiến Thuật (Chuẩn `moves_database.json`):**

| Pokémon (Lv) | Chiêu 1 | Chiêu 2 | Chiêu 3 | Chiêu 4 | Vai trò & Cách hóa giải |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Gyarados** (Lv.56) | **Hyper Beam** (Normal / Special, Pow 150, Acc 90%, PP 5) | **Dragon Rage** (Dragon / Special, Pow —, Acc 100%, PP 10) | **Twister** (Dragon / Special, Pow 40, Acc 100%, PP 20) | **Bite** (Dark / Physical, Pow 60, Acc 100%, PP 25) | Hạ ATK bằng Intimidate và uy hiếp bằng Hyper Beam (Power 150). |
| **Dragonair** (Lv.54) | **Hyper Beam** (Normal / Special, Pow 150, Acc 90%, PP 5) | **Safeguard** (Normal / Status, Pow —, Acc —, PP 25) | **Dragon Rage** (Dragon / Special, Pow —, Acc 100%, PP 10) | **Outrage** (Dragon / Physical, Pow 120, Acc 100%, PP 10) | Dựng Safeguard và tấn công hệ Dragon bằng Outrage (Power 120). |
| **Dragonair** (Lv.54) | **Hyper Beam** (Normal / Special, Pow 150, Acc 90%, PP 5) | **Safeguard** (Normal / Status, Pow —, Acc —, PP 25) | **Thunder Wave** (Electric / Status, Pow —, Acc 90%, PP 20) | **Outrage** (Dragon / Physical, Pow 120, Acc 100%, PP 10) | Gây Tê liệt bằng Thunder Wave rồi bùng nổ Outrage. |
| **Aerodactyl** (Lv.58) | **Wing Attack** (Flying / Physical, Pow 60, Acc 100%, PP 35) | **Ancient Power** (Rock / Special, Pow 60, Acc 100%, PP 5) | **Scary Face** (Normal / Status, Pow —, Acc 100%, PP 10) | **Hyper Beam** (Normal / Special, Pow 150, Acc 90%, PP 5) | SPD 130 nhanh nhất toàn Liên minh! Ancient Power có 10% tăng toàn bộ 5 chỉ số! |
| **Dragonite** (Lv.60) | **Hyper Beam** (Normal / Special, Pow 150, Acc 90%, PP 5) | **Safeguard** (Normal / Status, Pow —, Acc —, PP 25) | **Outrage** (Dragon / Physical, Pow 120, Acc 100%, PP 10) | **Wing Attack** (Flying / Physical, Pow 60, Acc 100%, PP 35) | Át chủ bài Bán Huyền Thoại BST 600 (ATK 134, SpD 100)! Outrage STAB và Hyper Beam cực khủng! |

- **Hiệu ứng Nội tại trong trận:** **Intimidate**: Giảm 1 bậc ATK của đối thủ khi ra sân; **Shed Skin**: 33% cơ hội tự giải trạng thái bất lợi sau mỗi lượt; **Pressure**: Làm đối thủ tốn thêm 1 PP mỗi khi tung chiêu nhắm vào bản thân; **Inner Focus**: Miễn nhiễm choáng (Flinch) và miễn nhiễm `Intimidate` (chuẩn Gen IX).
- **Phân tích Chiến thuật & Khắc hệ:** **Chiến thuật khắc chế Lance:**
  - **`Ice Beam` / `Blizzard` (Hệ Ice)** là chìa khóa vàng của toàn trận đấu: gây **×4 lên át chủ bài `Dragonite`** (Dragon/Flying) và **×2 lên cả hai `Dragonair` và `Aerodactyl`**! **`Lapras`**, **`Starmie`**, **`Blastoise`**, **`Vaporeon`** hay **`Articuno`** dễ dàng quét sạch 4/5 đội hình.
  - **`Electric` (`Thunderbolt`)** xử lý chớp nhoáng **`Gyarados` (×4)** và **`Aerodactyl` (×2)**.
  - **Lợi thế 18 Hệ hiện đại — Hệ `Fairy`:** **`Clefable`** hoặc **`Mr. Mime`** (`Moonblast`/`Dazzling Gleam`) **miễn nhiễm hoàn toàn `Outrage` (Dragon ×0)** và đánh **×2** ngược lại toàn bộ dòng rồng Dragonair/Dragonite!
- **Phần thưởng chiến thắng:** 6.000 Pokédollar + Mảnh khởi đầu & Bản vẽ **Bộ Dragon — *Bộ Long Kỵ Hoàng Gia (Draconic Sovereign Mantle)*** *(PvE/Tăng EXP nhóm Slow & Miễn Long Uy, tắt 100% chỉ số PvP Rank)* + Lance tiết lộ còn MỘT đối thủ vừa đánh bại ông ngay trước bạn: **NHÀ VÔ ĐỊCH BLUE**!

#### NHÀ VÔ ĐỊCH CHAMPION BLUE — BIẾN THỂ A (Nếu Player chọn #001 Bulbasaur — Ace: Charizard Lv.63)

| STT | #ID | Pokémon | Lv | Hệ | Nội tại | Vật phẩm | HP | ATK | DEF | SpA | SpD | SPD | BST | Điểm yếu Hệ |
| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | #018 | **Pidgeot** | Lv.59 | Normal / Flying | Keen Eye | Không có | 83 | 80 | 75 | 70 | 70 | 101 | **479** | ×2: Electric, Ice, Rock |
| 2 | #065 | **Alakazam** | Lv.57 | Psychic | Synchronize | Không có | 55 | 50 | 45 | 135 | 95 | 120 | **500** | ×2: Bug, Ghost, Dark |
| 3 | #112 | **Rhydon** | Lv.59 | Ground / Rock | Lightning Rod | Không có | 105 | 130 | 120 | 45 | 45 | 40 | **485** | ×4: Water, Grass; ×2: Ice, Fighting, Ground, Steel |
| 4 | #103 | **Exeggutor** | Lv.59 | Grass / Psychic | Chlorophyll | Không có | 95 | 95 | 85 | 125 | 75 | 55 | **530** | ×4: Bug; ×2: Fire, Ice, Poison, Flying, Ghost, Dark |
| 5 | #130 | **Gyarados** | Lv.61 | Water / Flying | Intimidate | Không có | 95 | 125 | 79 | 60 | 100 | 81 | **540** | ×4: Electric; ×2: Rock |
| 6 | #006 | **Charizard** | Lv.63 | Fire / Flying | Blaze | Sitrus Berry / Full Restore (AI dùng tối đa 2 lần) | 78 | 84 | 78 | 109 | 85 | 100 | **534** | ×4: Rock; ×2: Water, Electric |

**Chi tiết Bộ Chiêu Thức & Vai Trò Chiến Thuật (Chuẩn `moves_database.json`):**

| Pokémon (Lv) | Chiêu 1 | Chiêu 2 | Chiêu 3 | Chiêu 4 | Vai trò & Cách hóa giải |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Pidgeot** (Lv.59) | **Aerial Ace** (Flying / Physical, Pow 60, Acc —, PP 20) | **Feather Dance** (Flying / Status, Pow —, Acc 100%, PP 15) | **Sand Attack** (Ground / Status, Pow —, Acc 100%, PP 15) | **Whirlwind** (Normal / Status, Pow —, Acc —, PP 20) | Mở màn bằng Aerial Ace không trượt và giảm 2 bậc ATK bằng Feather Dance. |
| **Alakazam** (Lv.57) | **Psychic** (Psychic / Special, Pow 90, Acc 100%, PP 10) | **Future Sight** (Psychic / Special, Pow 120, Acc 100%, PP 10) | **Reflect** (Psychic / Status, Pow —, Acc —, PP 20) | **Recover** (Normal / Status, Pow —, Acc —, PP 5) | SpA 135, SPD 120; dựng Reflect tăng gấp đôi DEF cho cả đội rồi càn quét bằng Psychic! |
| **Rhydon** (Lv.59) | **Earthquake** (Ground / Physical, Pow 100, Acc 100%, PP 10) | **Take Down** (Normal / Physical, Pow 90, Acc 85%, PP 20) | **Scary Face** (Normal / Status, Pow —, Acc 100%, PP 10) | **Rock Tomb** (Rock / Physical, Pow 60, Acc 95%, PP 15) | Bức tường vật lý ATK 130 / DEF 120; Lightning Rod hút chiêu Electric! |
| **Exeggutor** (Lv.59) | **Giga Drain** (Grass / Special, Pow 75, Acc 100%, PP 10) | **Egg Bomb** (Normal / Physical, Pow 100, Acc 75%, PP 10) | **Sleep Powder** (Grass / Status, Pow —, Acc 75%, PP 15) | **Light Screen** (Psychic / Status, Pow —, Acc —, PP 30) | SpA 125! Dựng Light Screen giảm 50% sát thương Special và gây Ngủ bằng Sleep Powder. |
| **Gyarados** (Lv.61) | **Hydro Pump** (Water / Special, Pow 110, Acc 80%, PP 5) | **Dragon Dance** (Dragon / Status, Pow —, Acc —, PP 20) | **Thrash** (Normal / Physical, Pow 120, Acc 100%, PP 10) | **Bite** (Dark / Physical, Pow 60, Acc 100%, PP 25) | Cực kỳ đáng sợ nếu để múa Dragon Dance (+1 ATK, +1 SPD)! Yếu Electric ×4. |
| **Charizard** (Lv.63) | **Fire Blast** (Fire / Special, Pow 110, Acc 85%, PP 5) | **Aerial Ace** (Flying / Physical, Pow 60, Acc —, PP 20) | **Slash** (Normal / Physical, Pow 70, Acc 100%, PP 20) | **Fire Spin** (Fire / Special, Pow 35, Acc 85%, PP 15) | Át chủ bài Lv.63 (BST 534, SpA 109, SPD 100); Fire Blast STAB kết hợp Blaze đủ thiêu rụi đội hình mệt mỏi! |

- **Hiệu ứng Nội tại trong trận:** **Keen Eye**: Ngăn bị giảm Độ chính xác (Accuracy); **Synchronize**: Truyền ngược Bỏng, Tê liệt hoặc Trúng độc sang kẻ gây ra; **Lightning Rod**: Hút và miễn nhiễm chiêu Electric đơn mục tiêu, đồng thời tăng 1 bậc SpA; **Chlorophyll**: Nhân đôi SPD dưới trời Nắng gắt (Harsh Sunlight); **Intimidate**: Giảm 1 bậc ATK của đối thủ khi ra sân; **Blaze**: Tăng 1.5× sát thương chiêu Fire khi HP ≤ 1/3.
- **Phân tích Chiến thuật & Khắc hệ:** Chiến thuật cho người chọn **Bulbasaur (`Venusaur`)**: `Venusaur` áp đảo hoàn toàn `Rhydon` (**×4** bằng `Giga Drain`/`Razor Leaf`), nhưng phải né `Pidgeot`, `Alakazam`, `Charizard`. Mang theo **`Jolteon`/`Zapdos`/`Raichu`** quét gọn `Pidgeot` (×2), `Gyarados` (×4 trước khi kịp `Dragon Dance`!) và hỗ trợ đánh `Charizard` (×2); dùng **`Lapras`/`Starmie`** (`Surf`/`Ice Beam`) hạ `Rhydon` (×4), `Exeggutor` (×2) và `Charizard` (×2); dùng **`Snorlax`** (`Crunch`/`Body Slam`/`Earthquake` — tận dụng ATK 110 đánh thẳng vào DEF 45 siêu mỏng của Alakazam) hoặc **`Aerodactyl`** (`Rock Slide` ×4 lên Charizard!) giải quyết gọn `Alakazam` và `Charizard`.
- **Phần thưởng chiến thắng:** 6.300 Pokédollar + Đăng quang **Nhà Vô Địch Liên Minh Kanto** + Ghi danh **Hall of Fame**!

#### NHÀ VÔ ĐỊCH CHAMPION BLUE — BIẾN THỂ B (Nếu Player chọn #004 Charmander — Ace: Blastoise Lv.63)

| STT | #ID | Pokémon | Lv | Hệ | Nội tại | Vật phẩm | HP | ATK | DEF | SpA | SpD | SPD | BST | Điểm yếu Hệ |
| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | #018 | **Pidgeot** | Lv.59 | Normal / Flying | Keen Eye | Không có | 83 | 80 | 75 | 70 | 70 | 101 | **479** | ×2: Electric, Ice, Rock |
| 2 | #065 | **Alakazam** | Lv.57 | Psychic | Synchronize | Không có | 55 | 50 | 45 | 135 | 95 | 120 | **500** | ×2: Bug, Ghost, Dark |
| 3 | #112 | **Rhydon** | Lv.59 | Ground / Rock | Lightning Rod | Không có | 105 | 130 | 120 | 45 | 45 | 40 | **485** | ×4: Water, Grass; ×2: Ice, Fighting, Ground, Steel |
| 4 | #059 | **Arcanine** | Lv.59 | Fire | Intimidate | Không có | 90 | 110 | 80 | 100 | 80 | 95 | **555** | ×2: Water, Ground, Rock |
| 5 | #103 | **Exeggutor** | Lv.61 | Grass / Psychic | Chlorophyll | Không có | 95 | 95 | 85 | 125 | 75 | 55 | **530** | ×4: Bug; ×2: Fire, Ice, Poison, Flying, Ghost, Dark |
| 6 | #009 | **Blastoise** | Lv.63 | Water | Torrent | Sitrus Berry / Full Restore (AI dùng tối đa 2 lần) | 79 | 83 | 100 | 85 | 105 | 78 | **530** | ×2: Grass, Electric |

**Chi tiết Bộ Chiêu Thức & Vai Trò Chiến Thuật (Chuẩn `moves_database.json`):**

| Pokémon (Lv) | Chiêu 1 | Chiêu 2 | Chiêu 3 | Chiêu 4 | Vai trò & Cách hóa giải |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Pidgeot** (Lv.59) | **Aerial Ace** (Flying / Physical, Pow 60, Acc —, PP 20) | **Feather Dance** (Flying / Status, Pow —, Acc 100%, PP 15) | **Sand Attack** (Ground / Status, Pow —, Acc 100%, PP 15) | **Whirlwind** (Normal / Status, Pow —, Acc —, PP 20) | Tiên phong tốc độ cao, phá ATK bằng Feather Dance. |
| **Alakazam** (Lv.57) | **Psychic** (Psychic / Special, Pow 90, Acc 100%, PP 10) | **Future Sight** (Psychic / Special, Pow 120, Acc 100%, PP 10) | **Reflect** (Psychic / Status, Pow —, Acc —, PP 20) | **Recover** (Normal / Status, Pow —, Acc —, PP 5) | Chủ lực Psychic tốc độ cao, dựng tường Reflect hỗ trợ đội hình. |
| **Rhydon** (Lv.59) | **Earthquake** (Ground / Physical, Pow 100, Acc 100%, PP 10) | **Take Down** (Normal / Physical, Pow 90, Acc 85%, PP 20) | **Scary Face** (Normal / Status, Pow —, Acc 100%, PP 10) | **Rock Tomb** (Rock / Physical, Pow 60, Acc 95%, PP 15) | Khắc tinh trực tiếp của Charizard (Rock ×4!) với Earthquake và Rock Tomb. |
| **Arcanine** (Lv.59) | **Extreme Speed** (Normal / Physical, Pow 80, Acc 100%, PP 5) | **Flamethrower** (Fire / Special, Pow 90, Acc 100%, PP 15) | **Bite** (Dark / Physical, Pow 60, Acc 100%, PP 25) | **Roar** (Normal / Status, Pow —, Acc —, PP 20) | BST 555! Extreme Speed (Priority +2, Power 80) luôn đánh trước để kết liễu mục tiêu thấp máu! |
| **Exeggutor** (Lv.61) | **Giga Drain** (Grass / Special, Pow 75, Acc 100%, PP 10) | **Egg Bomb** (Normal / Physical, Pow 100, Acc 75%, PP 10) | **Sleep Powder** (Grass / Status, Pow —, Acc 75%, PP 15) | **Light Screen** (Psychic / Status, Pow —, Acc —, PP 30) | SpA 125 cực đau, dựng Light Screen hỗ trợ Blastoise. |
| **Blastoise** (Lv.63) | **Hydro Pump** (Water / Special, Pow 110, Acc 80%, PP 5) | **Rain Dance** (Water / Status, Pow —, Acc —, PP 5) | **Skull Bash** (Normal / Physical, Pow 130, Acc 100%, PP 10) | **Bite** (Dark / Physical, Pow 60, Acc 100%, PP 25) | Át chủ bài Lv.63 cực lỳ đòn (DEF 100, SpD 105); Rain Dance + Torrent biến Hydro Pump thành đại hồng thủy! |

- **Hiệu ứng Nội tại trong trận:** **Keen Eye**: Ngăn bị giảm Độ chính xác (Accuracy); **Synchronize**: Truyền ngược Bỏng, Tê liệt hoặc Trúng độc sang kẻ gây ra; **Lightning Rod**: Hút và miễn nhiễm chiêu Electric đơn mục tiêu, đồng thời tăng 1 bậc SpA; **Intimidate**: Giảm 1 bậc ATK của đối thủ khi ra sân; **Chlorophyll**: Nhân đôi SPD dưới trời Nắng gắt (Harsh Sunlight); **Torrent**: Tăng 1.5× sát thương chiêu Water khi HP ≤ 1/3.
- **Phân tích Chiến thuật & Khắc hệ:** Chiến thuật cho người chọn **Charmander (`Charizard`)**: `Charizard` đốt cháy `Exeggutor` dễ dàng và tránh được `Earthquake` của `Rhydon` (nhưng tuyệt đối tránh `Rock Tomb` ×4!). Mang theo **`Lapras`/`Vaporeon`/`Starmie`** (`Surf` ×4 `Rhydon`, ×2 `Arcanine`), **`Jolteon`/`Raichu`/`Zapdos`** (`Thunderbolt` ×2 `Pidgeot` và `Blastoise` — tận dụng chính trời mưa `Rain Dance` của Blastoise nếu có `Thunder` chính xác 100%!), và **`Snorlax`** hạ `Alakazam`.
- **Phần thưởng chiến thắng:** 6.300 Pokédollar + Đăng quang **Nhà Vô Địch Liên Minh Kanto** + Ghi danh **Hall of Fame**!

#### NHÀ VÔ ĐỊCH CHAMPION BLUE — BIẾN THỂ C (Nếu Player chọn #007 Squirtle — Ace: Venusaur Lv.63)

| STT | #ID | Pokémon | Lv | Hệ | Nội tại | Vật phẩm | HP | ATK | DEF | SpA | SpD | SPD | BST | Điểm yếu Hệ |
| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | #018 | **Pidgeot** | Lv.59 | Normal / Flying | Keen Eye | Không có | 83 | 80 | 75 | 70 | 70 | 101 | **479** | ×2: Electric, Ice, Rock |
| 2 | #065 | **Alakazam** | Lv.57 | Psychic | Synchronize | Không có | 55 | 50 | 45 | 135 | 95 | 120 | **500** | ×2: Bug, Ghost, Dark |
| 3 | #112 | **Rhydon** | Lv.59 | Ground / Rock | Lightning Rod | Không có | 105 | 130 | 120 | 45 | 45 | 40 | **485** | ×4: Water, Grass; ×2: Ice, Fighting, Ground, Steel |
| 4 | #130 | **Gyarados** | Lv.59 | Water / Flying | Intimidate | Không có | 95 | 125 | 79 | 60 | 100 | 81 | **540** | ×4: Electric; ×2: Rock |
| 5 | #059 | **Arcanine** | Lv.61 | Fire | Intimidate | Không có | 90 | 110 | 80 | 100 | 80 | 95 | **555** | ×2: Water, Ground, Rock |
| 6 | #003 | **Venusaur** | Lv.63 | Grass / Poison | Overgrow | Sitrus Berry / Full Restore (AI dùng tối đa 2 lần) | 80 | 82 | 83 | 100 | 100 | 80 | **525** | ×2: Fire, Ice, Flying, Psychic |

**Chi tiết Bộ Chiêu Thức & Vai Trò Chiến Thuật (Chuẩn `moves_database.json`):**

| Pokémon (Lv) | Chiêu 1 | Chiêu 2 | Chiêu 3 | Chiêu 4 | Vai trò & Cách hóa giải |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Pidgeot** (Lv.59) | **Aerial Ace** (Flying / Physical, Pow 60, Acc —, PP 20) | **Feather Dance** (Flying / Status, Pow —, Acc 100%, PP 15) | **Sand Attack** (Ground / Status, Pow —, Acc 100%, PP 15) | **Whirlwind** (Normal / Status, Pow —, Acc —, PP 20) | Tiên phong tốc độ cao phá nhịp đội hình. |
| **Alakazam** (Lv.57) | **Psychic** (Psychic / Special, Pow 90, Acc 100%, PP 10) | **Future Sight** (Psychic / Special, Pow 120, Acc 100%, PP 10) | **Reflect** (Psychic / Status, Pow —, Acc —, PP 20) | **Recover** (Normal / Status, Pow —, Acc —, PP 5) | Tấn công Psychic áp đảo và dựng Reflect. |
| **Rhydon** (Lv.59) | **Earthquake** (Ground / Physical, Pow 100, Acc 100%, PP 10) | **Take Down** (Normal / Physical, Pow 90, Acc 85%, PP 20) | **Scary Face** (Normal / Status, Pow —, Acc 100%, PP 10) | **Rock Tomb** (Rock / Physical, Pow 60, Acc 95%, PP 15) | Phòng thủ vật lý dày, gây sát thương lớn bằng Earthquake. |
| **Gyarados** (Lv.59) | **Hydro Pump** (Water / Special, Pow 110, Acc 80%, PP 5) | **Dragon Dance** (Dragon / Status, Pow —, Acc —, PP 20) | **Thrash** (Normal / Physical, Pow 120, Acc 100%, PP 10) | **Bite** (Dark / Physical, Pow 60, Acc 100%, PP 25) | Mối đe dọa cực lớn nếu được phép dùng Dragon Dance. |
| **Arcanine** (Lv.61) | **Extreme Speed** (Normal / Physical, Pow 80, Acc 100%, PP 5) | **Flamethrower** (Fire / Special, Pow 90, Acc 100%, PP 15) | **Bite** (Dark / Physical, Pow 60, Acc 100%, PP 25) | **Roar** (Normal / Status, Pow —, Acc —, PP 20) | Phản công ưu tiên tốc độ cao bằng Extreme Speed và Flamethrower. |
| **Venusaur** (Lv.63) | **Solar Beam** (Grass / Special, Pow 120, Acc 100%, PP 10) | **Sunny Day** (Fire / Status, Pow —, Acc —, PP 5) | **Synthesis** (Grass / Status, Pow —, Acc —, PP 5) | **Growth** (Normal / Status, Pow —, Acc —, PP 20) | Át chủ bài Lv.63 (SpA 100, SpD 100); gọi Sunny Day để xả Solar Beam không cần nạp lượt và hồi 2/3 HP bằng Synthesis! |

- **Hiệu ứng Nội tại trong trận:** **Keen Eye**: Ngăn bị giảm Độ chính xác (Accuracy); **Synchronize**: Truyền ngược Bỏng, Tê liệt hoặc Trúng độc sang kẻ gây ra; **Lightning Rod**: Hút và miễn nhiễm chiêu Electric đơn mục tiêu, đồng thời tăng 1 bậc SpA; **Intimidate**: Giảm 1 bậc ATK của đối thủ khi ra sân; **Overgrow**: Tăng 1.5× sát thương chiêu Grass khi HP ≤ 1/3.
- **Phân tích Chiến thuật & Khắc hệ:** Chiến thuật cho người chọn **Squirtle (`Blastoise`)**: `Blastoise` áp đảo toàn diện `Rhydon` (`Surf` ×4) và `Arcanine` (`Surf` ×2), thậm chí đánh tốt `Venusaur` bằng `Ice Beam` (×2 — lưu ý tránh để `Venusaur` gọi `Sunny Day` bắn `Solar Beam` tức thì!). Phối hợp thêm **`Jolteon`/`Zapdos`/`Raichu`** hạ `Pidgeot` (×2) và `Gyarados` (×4), **`Arcanine`/`Ninetales`/`Alakazam`/`Fearow`** dứt điểm nhanh `Venusaur` (yếu Fire, Ice, Flying, Psychic ×2!), và **`Snorlax`** nghiền nát `Alakazam`.
- **Phần thưởng chiến thắng:** 6.300 Pokédollar + Đăng quang **Nhà Vô Địch Liên Minh Kanto (`MQ-24`)** + Ghi danh **Hall of Fame** + Mở **Expansion Pokédex (181 loài)** & **`Tri-Pass`**!

#### Bảng Kỹ Năng Địa Hình, TM & Sách Truyền Chiêu Thưởng Chương 9 — Route 23, Victory Road & Liên Minh Indigo (Chuẩn `07` Mục 2 & `moves_database.json`)
| Mã Chuẩn | Chiêu thức | Hệ | Phân loại | Power | Accuracy | PP | Mô tả & Cách nhận |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: | :--- |
| **`BFS-07` (Tier 1)** | **Waterfall** | Water (Nước) | Physical (Vật lý) | 80 | 100% | 15 | Mở khóa **Tier 1** tại **Thác Bạc Route 22–23** (`MQ-21`, cần Earth Badge Gym 8 — khớp `02` Mục 0.2); nâng cấp **Tier 2 Mastery** tại Icefall Cave Four Island (`MQ-27`). |
| **`TM42`** | **Iron Head** | Steel (Thép) | Physical (Vật lý) | 80 | 100% | 15 | Rương bí mật **Victory Road Tầng 2F** (`MQ-21`, cần `BFS-06 Strength`; cũng thưởng tại `SQ-26` Mt. Moon Crater Core) — đòn Steel Physical 30% gây Choáng. |
| **`TM45`** | **Air Slash** | Flying (Bay) | Special (Đặc biệt) | 75 | 95% | 15 | Đỉnh **Vách Gió Hú Route 23** (`MQ-21` / `SQ-28`, cần `BFS-04 Fly` Tier 2) — đòn Flying Special 30% gây Choáng. |
| **`TM22`** | **Ice Beam** | Ice (Băng) | Special (Đặc biệt) | 90 | 100% | 10 | Phần thưởng vượt Thiên Vương 1 Lorelei (`MQ-22`; cũng đổi tại Celadon Game Corner & rơi tại Raid `WE-02` Articuno) — tiêu chuẩn vàng hệ Ice Special. |
| **`TM48`** | **Dragon Claw** | Dragon (Rồng) | Physical (Vật lý) | 80 | 100% | 15 | Mật thất Đỉnh Thác Victory Road (`BFS-07 Waterfall`) & phần thưởng đánh bại Thiên Vương 4 Lance (`MQ-23`) — đòn Dragon Physical ổn định không khóa lượt. |
| **`TM20`** | **Will O Wisp** | Fire (Lửa) | Status (Trạng thái) | — | 85% | 15 | Phần thưởng vượt Thiên Vương 3 Agatha (`MQ-23`; cũng bán tại Celadon Dept. Store Tầng 3) — gây Bỏng trực tiếp cắt 50% ATK vật lý mục tiêu. |
| **Sách #11 / #12 / #10** | **Overheat** / **Focus Blast** / **Hyper Beam** | Fire / Fighting / Normal | Special (Đặc biệt) | 130 / 120 / 150 | 90% / 70% / 90% | 5 / 5 / 5 | Bộ 3 Sách Truyền Chiêu chủ lực Chương 9 (`07` Mục 2.3): `#11 Overheat` (`MQ-21` Victory Road), `#12 Focus Blast` (`MQ-22` Bruno), và `#10 Hyper Beam` (`MQ-24` Hall of Fame). *(Kèm Sách #35 `Hail` tại Sư phụ Victory Road.)* |

---

### CHƯƠNG 10: HẬU TRUYỆN — QUẦN ĐẢO SEVII (7 ĐẢO), MEGA RING & BIẾN THỂ VÙNG MIỀN, HANG CERULEAN & ĐỈNH CAO HUYỀN THOẠI

- **Khu vực:** Quần đảo Sevii (One Island → Seven Island), Đài Tưởng niệm Đá Cổ (Pewter / Cinnabar), Seafoam Islands, Power Plant, Mt. Ember, Cerulean Cave, Faraway Island
- **Mã nhiệm vụ đối chiếu (`02_quests_and_events.md`):** `MQ-25` → `MQ-32` | Phụ: `SQ-17` (Chặng 2), `SQ-18` → `SQ-28` | Nghiên cứu: `RQ-07`, `RQ-08` *(Old Sea Map & Shiny Charm)*, **`RQ-09`** *(Master Ball #2 — 175/181 loài)*, `RQ-10` *(Ấn Ký Tâm Giao Đảo Xa — 180/181 loài + thắng GS. Oak)* | Sự kiện Co-op Raid & Endgame: `WE-01`, `WE-02`, `WE-03`, `WE-04`, `WE-05` → `WE-12`
- **Cấp độ khuyến nghị:** Lv. 55 → Lv. 80
- **Điều kiện mở khóa:** Ghi danh **Hall of Fame (Chương 9 — `MQ-24`)** → Nhận nâng cấp **Expansion Pokédex (181 loài)**, **`Tri-Pass`** và nghi lễ trao **`Mega Ring / Key Stone`** từ Giáo sư Oak & Mr. Fuji; hoàn tất tìm **Ruby** ở Mt. Ember (`MQ-25`) để nâng lên **`Rainbow Pass`** (mở đủ 7 đảo); hoàn tất **Ruby–Sapphire Network Machine (`MQ-28`)** và chinh phục **Trainer Tower Seven Island (`MQ-29`)** để nhận **`Cerulean Cave Permit`** mở cửa Hang Cerulean (`MQ-30`).

---

#### 10.1. Chuỗi Sự Kiện Quần Đảo Sevii (Đầy Đủ Cả 7 Hòn Đảo)

Sau khi lên ngôi Nhà Vô Địch, Bill và Celio nhờ người chơi hỗ trợ hoàn thiện **Cỗ máy Mạng lưới (Network Machine)** trên One Island nhằm kết nối kho lưu trữ và hệ thống giao dịch giữa Kanto với các vùng đất xa xôi (Johto, Hoenn). Để cỗ máy vận hành, cần tìm đủ hai viên bảo thạch nguyên tố: **Hồng Ngọc (`Ruby`)** và **Lam Ngọc (`Sapphire`)** đang bị tàn dư Team Rocket ráo riết săn lùng!

| Đảo | Tên Khu Vực & Địa Danh Trọng Điểm | Diễn biến Cốt truyện, Giải đố & Tính năng MMO Mở Khóa |
| :---: | :--- | :--- |
| **Đảo 1** | **One Island** — Pokémon Network Center, Kindle Road, Ember Spa, **Mt. Ember** (`MQ-25`, `SQ-22`) | Gặp Celio nhận nhiệm vụ tìm Ruby. Ngâm suối nước nóng **Ember Spa** nhận nâng cấp Tier 2 phá đá bazan/magma cho kỹ năng địa hình **`BFS-03 Rock Smash`** *(vốn mở khóa sớm từ Mt. Moon sau Gym 1)*. Tại chân núi **Mt. Ember**, nghe lỏm 2 Rocket Grunt nói về mật khẩu kho báu, đánh bại chúng mở cửa hang núi lửa sâu tìm thấy **Hồng Ngọc (`Ruby`)** & **`TM25 Energy Ball`** (và leo lên đỉnh núi săn Chim Huyền Thoại **`#146 Moltres`** ở `SQ-22` nhận **`TM50 Heat Wave`**!). Trả `Ruby` cho Celio để nâng `Tri-Pass` thành **`Rainbow Pass`** đi trọn bộ 7 đảo. |
| **Đảo 2** | **Two Island** — Market Stall, Joyful Game Corner, **Cape Brink** | Cửa hàng nông sản mở rộng dần theo số huy hiệu & thành tích Hall of Fame (bán Lava Cookie, Moomoo Milk). Tại **Cape Brink** phía Bắc đảo, lão sư phụ ẩn cư truyền dạy 3 tuyệt kỹ tối thượng **Sách Truyền Chiêu #30–#32 (`Frenzy Plant`, `Blast Burn`, `Hydro Cannon`)** cho Starter tiến hóa cấp 3 đạt Friendship cao. Nhận nhiệm vụ từ cha Lostelle đi cứu con gái tại Đảo 3. |
| **Đảo 3** | **Three Island** — Bond Bridge, **Berry Forest** (`MQ-26`) | Băng mô tô Kanto Biker Gang quấy phá thị trấn; đánh bại thủ lĩnh băng nhóm bảo vệ dân đảo. Đi qua Bond Bridge tiến vào **Berry Forest** (khu rừng giàu quả Berry hiếm và Tảng Đá Rêu tiến hóa `Leafeon`, song song Đá Rêu tại Viridian Forest), giải cứu bé **Lostelle** khỏi **`#097 Hypno`** (Lv.30 ở Canon Story / Lv.65 Alpha ở `MQ-26` Post-Game) để mở hoàn thiện **`BFS-08 Dive & Whirlpool`** và nhận **Sách Truyền Chiêu #28 `Expanding Force`**! *(Lưu ý: `TM57 Trick Room` là thưởng độc quyền Battle Tower `WE-12` chuỗi 20 trận thắng Đấu Đôi.)* |
| **Đảo 4** | **Four Island** — Quê nhà Thiên Vương Lorelei, **Icefall Cave**, Trại Nhân Giống 2 Ô (`MQ-27`, `SQ-17`) | Khám phá **Icefall Cave** (giải đố sàn băng trượt và Đá Băng tiến hóa `Glaceon`, song song Seafoam Islands), nhận nâng cấp **Tier 2 Mastery cho `BFS-07 Waterfall`** *(vốn mở Tier 1 tại Thác Bạc Route 22–23 `MQ-21`)*, leo ngược thác nước sát cánh chiến đấu cùng **Thiên Vương Lorelei** đánh đuổi toán Team Rocket đang săn bắt Pokémon hệ Băng trái phép (thu được Mật khẩu 1 mở Rocket Warehouse, **`TM16 Snowscape`**, **Sách Truyền Chiêu #2 `Blizzard`** & mảnh **Bộ Hộ Vệ Băng Hà** [Ice]!). Mở khóa **Trại Nhân Giống 2 Ô (Pokémon Breeding Day Care)** ấp Trứng truyền Egg Moves & IV *(lưu ý Roster 181: nhân giống 6 dòng Kanto trong Season 1 nở trực tiếp dạng cơ sở Kanto trong Roster 181; `#376 Metagross` săn trực tiếp dạng trưởng thành tại `SQ-26` & `WE-08`)*. |
| **Đảo 5** | **Five Island** — Water Labyrinth, Resort Gorgeous, Lost Cave, **Rocket Warehouse** (`MQ-28`) | Chạy đua qua Water Labyrinth nhận Trứng Pokémon hiếm, khám phá Lost Cave (`SQ-25`). Sau khi thu đủ 2 mật khẩu (từ Icefall Cave Đảo 4 và Dotted Hole Đảo 6), đột kích **Rocket Warehouse (Tổng kho cuối cùng của Team Rocket)**: giải mê cung sàn trượt băng chuyền, đánh bại **Proton, Petrel, Ariana** và trận quyết chiến cuối với **Phó thủ lĩnh Archer** để đoạt lại **Lam Ngọc (`Sapphire`)** từ tay Nhà khoa học phản bội Gideon cùng **`TM21 Thunderbolt`**, **Sách Truyền Chiêu #29 `Tri Attack`**, **`Up-Grade`**, **`Dubious Disc`** và **`Metal Coat`**! |
| **Đảo 6** | **Six Island** — Water Path, Green Path, Pattern Bush, Outcast Island, **Ruin Valley (Dotted Hole)** | Băng qua Pattern Bush săn Pokémon hệ Bug hiếm; tiến vào **Ruin Valley** giải mã thông điệp chữ nổi Braille khắc trên cánh cửa thép của **Dotted Hole** (*"CUT"* — dùng `BFS-01 Cut` trước cửa thép để mở khóa!). Vượt mê cung rơi hố 4 hướng theo chữ nổi (Bắc → Tây → Đông → Nam) chạm tới **Lam Ngọc (`Sapphire`)**, đúng lúc Gideon lẻn theo cướp mất mang về Rocket Warehouse (nhưng để lộ Mật khẩu 2!). |
| **Đảo 7** | **Seven Island** — **Trainer Tower**, Sevault Canyon, **Tanoby Ruins** (`MQ-29`, `SQ-24`) | Xuống Sevault Canyon giải đố đẩy 7 tảng đá tại **Tanoby Key** (`BFS-06 Strength`) đánh thức **7 Phòng Tanoby Chambers** (chữ cổ Unown nối sang Season 2 Johto) và lặn rãnh biển **Tanoby Trench** (`BFS-08 Dive & Whirlpool` — `SQ-24`, nhận **`TM43 Scald`** & **`TM36 Dragon Pulse`**). Lên phía Bắc chinh phục **Trainer Tower** (tháp PvE Time-Attack 4 thể thức & đánh bại **Đại Sư Bảo Hộ Sevii** ở `MQ-29`) để nhận **`Giấy Thông Hành Hang Cerulean (Cerulean Cave Permit)`**, **`TM40 Rock Slide`** & **Sách Truyền Chiêu #4 `Stone Edge`**! |

##### Mở Khóa Cỗ Máy Mạng Lưới (Ruby + Sapphire) & Toàn Bộ 21 Tiến Hóa Liên Thế Hệ Kanto

Khi giao cả **Ruby** và **Sapphire** cho Celio trên One Island, **Network Machine** sáng rực, mang lại 4 mở khóa trọng đại cho toàn bộ tài khoản MMO:
1. **Giao dịch Liên vùng & Sàn Trao đổi Toàn cầu (Global Trade Station — GTS):** Kết nối giao dịch giữa Kanto với hệ sinh thái các vùng mở rộng.
2. **Tái đấu Liên minh Indigo Plateau Nâng cấp (Elite Four & Champion Rematch — Lv.65 đến Lv.75):** Lorelei, Bruno, Agatha, Lance và Champion Blue nâng cấp đội hình bổ sung các Tiến hóa Liên thế hệ (như `Steelix`, `Crobat`, `Kingdra`, `Tyranitar`, `Heracross`-dự kiến Season 2).
3. **Mở cửa Cerulean Cave (kết hợp `MQ-29`):** Sau khi hoàn thiện Cỗ máy Mạng lưới Ruby–Sapphire (`MQ-28`) và chinh phục **Trainer Tower Seven Island (`MQ-29`)** nhận **`Cerulean Cave Permit`**, người canh gác phía Bắc Cerulean City nhường đường mở cửa vào **`Cerulean Cave` (`MQ-30`)** chạm trán **#150 Mewtwo (`MQ-31`)**.
4. **MỞ KHÓA ĐẦY ĐỦ TOÀN BỘ 21 TIẾN HÓA LIÊN THẾ HỆ (CROSS-GEN EVOLUTIONS) TỪ DÒNG KANTO & CƠ CHẾ `LINKING CORD` (`SQ-18` — Chuẩn 100% `pokemon_roster.json`):**

> **Cơ chế Tiến hóa Đơn chơi (`Linking Cord` — Đồng bộ 100% `02`, `05` Mục Quy ước & `06` Mục Tổng quan):** Để người chơi solo/offline vẫn hoàn thành trọn vẹn 181/181 Expansion Pokédex, toàn bộ **9 loài Tiến hóa Trao đổi** dưới đây (cùng 4 loài Trade Kanto gốc `Alakazam`, `Machamp`, `Golem`, `Gengar`) đều hỗ trợ song song **Trao đổi trực tuyến (Trade)** HOẶC sử dụng trực tiếp vật phẩm thống nhất tên duy nhất là **`Linking Cord` (Dây Liên Kết)** khi Pokémon đang giữ đúng đạo cụ tương ứng — nhận thưởng từ **`SQ-18`** & **`RQ-04`**, mua bằng **Điểm Nghiên cứu** tại Cửa hàng Nghiên cứu / Phòng Lab Celadon, hoặc đổi **BP** tại Battle Tower *(KHÔNG bán bằng tiền mặt tại Celadon Dept. Store Tầng 4)*.

| #ID | Pokémon | Hệ | HP | ATK | DEF | SpA | SpD | SPD | BST | Nội tại (Thường / Ẩn) | Điều kiện Tiến Hóa Liên Thế Hệ (Mở sau Hall of Fame / `SQ-18`) |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- | :--- |
| #169 | **Crobat** | Poison / Flying | 85 | 90 | 80 | 70 | 80 | 130 | **535** | Inner Focus, Infiltrator (HA) | Từ Golbat khi `Friendship ≥ 160` — SPD 130 cực cơ động |
| #182 | **Bellossom** | Grass | 75 | 80 | 95 | 90 | 100 | 50 | **490** | Chlorophyll, Healer (HA) | Từ Gloom dùng `Sun Stone` — thuần Grass mượt mà |
| #186 | **Politoed** | Water | 90 | 75 | 75 | 90 | 100 | 70 | **500** | Water Absorb, Damp, Drizzle (HA) | Từ Poliwhirl cầm `King's Rock` + **Trao đổi hoặc dùng `Linking Cord`** — Nội tại Drizzle (HA) gọi Mưa! |
| #196 | **Espeon** | Psychic | 65 | 65 | 60 | 130 | 95 | 110 | **525** | Synchronize, Magic Bounce (HA) | Từ Eevee khi `Friendship ≥ 160` vào Sáng + Ngày (`06:00–17:59`) — SpA 130, SPD 110 |
| #197 | **Umbreon** | Dark | 95 | 65 | 110 | 60 | 130 | 65 | **525** | Synchronize, Inner Focus (HA) | Từ Eevee khi `Friendship ≥ 160` vào Ban đêm (`20:00–05:59`, `NIGHT_20_06`) — Tanker Dark DEF 110 / SpD 130 |
| #208 | **Steelix** | Steel / Ground | 75 | 85 | 200 | 55 | 65 | 30 | **510** | Rock Head, Sturdy, Sheer Force (HA) | Từ Onix cầm `Metal Coat` + **Trao đổi hoặc dùng `Linking Cord`** — DEF 200 cứng nhất toàn game! |
| #212 | **Scizor** | Bug / Steel | 70 | 130 | 100 | 55 | 80 | 65 | **500** | Swarm, Technician, Light Metal (HA) | Từ Scyther cầm `Metal Coat` + **Trao đổi hoặc dùng `Linking Cord`** — ATK 130 + Technician Bullet Punch! |
| #230 | **Kingdra** | Water / Dragon | 75 | 95 | 95 | 95 | 95 | 85 | **540** | Swift Swim, Sniper, Damp (HA) | Từ Seadra cầm `Dragon Scale` + **Trao đổi hoặc dùng `Linking Cord`** — Water/Dragon chỉ yếu Dragon & Fairy |
| #233 | **Porygon2** | Normal | 85 | 80 | 90 | 105 | 95 | 60 | **515** | Trace, Download, Analytic (HA) | Từ Porygon cầm `Up-Grade` (Silph Co./Rocket Warehouse) + **Trao đổi hoặc dùng `Linking Cord`** |
| #242 | **Blissey** | Normal | 255 | 10 | 10 | 75 | 135 | 55 | **540** | Natural Cure, Serene Grace, Healer (HA) | Từ Chansey khi `Friendship ≥ 160` — HP 255 cao nhất lịch sử Pokémon! |
| #462 | **Magnezone** | Electric / Steel | 70 | 70 | 115 | 130 | 90 | 60 | **535** | Magnet Pull, Sturdy, Analytic (HA) | Từ Magneton lên cấp tại **Power Plant** (từ trường đặc biệt — `SQ-23`) hoặc dùng `Thunder Stone` — SpA 130 |
| #464 | **Rhyperior** | Ground / Rock | 115 | 140 | 130 | 55 | 55 | 40 | **535** | Lightning Rod, Solid Rock, Reckless (HA) | Từ Rhydon cầm `Protector` + **Trao đổi hoặc dùng `Linking Cord`** — ATK 140, DEF 130 + Solid Rock |
| #465 | **Tangrowth** | Grass | 100 | 100 | 125 | 110 | 50 | 50 | **535** | Chlorophyll, Leaf Guard, Regenerator (HA) | Từ Tangela lên cấp khi biết chiêu `Ancient Power` — BST 535 |
| #466 | **Electivire** | Electric | 75 | 123 | 67 | 95 | 85 | 95 | **540** | Motor Drive, Vital Spirit (HA) | Từ Electabuzz cầm `Electirizer` + **Trao đổi hoặc dùng `Linking Cord`** — ATK 123 + Motor Drive |
| #467 | **Magmortar** | Fire | 75 | 95 | 67 | 125 | 95 | 83 | **540** | Flame Body, Vital Spirit (HA) | Từ Magmar cầm `Magmarizer` + **Trao đổi hoặc dùng `Linking Cord`** — SpA 125 + Flame Body |
| #470 | **Leafeon** | Grass | 65 | 110 | 130 | 60 | 65 | 95 | **525** | Leaf Guard, Chlorophyll (HA) | Từ Eevee dùng `Leaf Stone` hoặc lên cấp gần **Tảng Đá Rêu (Moss Rock)** tại **Viridian Forest** hoặc **Berry Forest** — ATK 110, DEF 130 |
| #471 | **Glaceon** | Ice | 65 | 60 | 110 | 130 | 95 | 65 | **525** | Snow Cloak, Ice Body (HA) | Từ Eevee dùng `Ice Stone` hoặc lên cấp gần **Tảng Đá Băng (Ice Rock)** tại **Seafoam Islands** hoặc **Icefall Cave** — SpA 130 |
| #474 | **Porygon-Z** | Normal | 85 | 80 | 70 | 135 | 75 | 90 | **535** | Adaptability, Download, Analytic (HA) | Từ Porygon2 cầm `Dubious Disc` + **Trao đổi hoặc dùng `Linking Cord`** — Pháo đài SpA 135 + Adaptability! |
| #700 | **Sylveon** | Fairy | 95 | 65 | 65 | 110 | 130 | 60 | **525** | Cute Charm, Pixilate (HA) | Từ Eevee biết chiêu hệ Fairy với `Affection ≥ 2` / `Friendship ≥ 160` — Fairy SpA 110, SpD 130 |
| #900 | **Kleavor** | Bug / Rock | 70 | 135 | 95 | 45 | 70 | 85 | **500** | Swarm, Sheer Force, Sharpness (HA) | Từ Scyther dùng `Black Augurite` (nhặt tại Rừng nguyên sinh Viridian `SQ-19`, Mt. Ember hoặc Sevault Canyon) — Bug/Rock ATK 135 |
| #979 | **Annihilape** | Fighting / Ghost | 110 | 115 | 80 | 50 | 90 | 90 | **535** | Vital Spirit, Inner Focus, Defiant (HA) | Từ Primeape sau khi sử dụng `Rage Fist` 20 lần (`SQ-20`) — Fighting/Ghost BST 535 siêu mạnh! |

##### 9 Siêu Sao Mở Rộng Đa Thế Hệ (Expansion Superstars trong Roster 181 — Chuẩn 100% `pokemon_roster.json`)

> **Quy Ước Roster 181 (Season 1 — Đồng bộ 100% `06_pokedex_121_181.md` Mục Tổng quan):** 13 loài tiền tiến hóa của 7 Siêu sao (`Larvitar`, `Pupitar`, `Ralts`, `Kirlia`, `Beldum`, `Metang`, `Gible`, `Gabite`, `Riolu`, `Froakie`, `Frogadier`, `Dreepy`, `Drakloak` — cùng 6 loài sơ sinh Kanto) **KHÔNG nằm trong Roster 181 Season 1** (dự kiến mở rộng trong lộ trình Season 2–3). Tại Season 1, người chơi săn bắt và thu phục **trực tiếp dạng trưởng thành** của toàn bộ 9 Siêu sao thông qua chuỗi Nhiệm vụ Phụ **`SQ-25` → `SQ-28`**, Sự kiện Thời tiết Toàn server **`WE-05` → `WE-08`** và **Co-op Raid 5★–6★** (khớp 100% `02_quests_and_events.md` & `06_pokedex_121_181.md` Mục Tổng quan).

| #ID | Pokémon | Hệ | HP | ATK | DEF | SpA | SpD | SPD | BST | Nội tại (Thường / Ẩn) | Khắc Hệ Phòng Thủ | Địa Điểm & Sự Kiện Săn Trực Tiếp Dạng Trưởng Thành Season 1 (`02` & `06`) |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- | :--- | :--- |
| #248 | **Tyranitar** | Rock / Dark | 100 | 134 | 110 | 95 | 100 | 61 | **600** | Sand Stream, Unnerve (HA) | ×4: Fighting; ×2: Water, Grass, Ground, Bug, Steel, Fairy; ×0: Psychic | Săn trực tiếp dạng trưởng thành qua **`SQ-27`** (*Động Rồng Bão Cát — Victory Road Secret Grotto*, dùng `BFS-07 Waterfall` & `BFS-06 Strength`, song đấu cùng Alpha Garchomp Lv.73–74 rồi thu phục đơn), Sự kiện **`WE-07`** (*Bão Cát Sa Mạc Kanto* tại Route 3, Mt. Moon, Route 9, Victory Road, Sevault Canyon) & **Co-op Raid 5★–6★**. |
| #282 | **Gardevoir** | Psychic / Fairy | 68 | 65 | 65 | 125 | 115 | 80 | **518** | Synchronize, Trace, Telepathy (HA) | ×2: Poison, Ghost, Steel; ×0: Dragon | Săn trực tiếp dạng trưởng thành qua **`SQ-28`** (*Đền Thờ Sóng Ba Động — Navel & Birth Sanctuary*, Đông Nam Seven Island, dùng đủ 8 `BFS-01`–`BFS-08`, thắng Alpha Gardevoir mở Khu Bảo Tồn thu phục hàng tuần) & **Co-op Raid 5★ Đền Tiên**. |
| #359 | **Absol** | Dark | 65 | 130 | 60 | 75 | 60 | 75 | **465** | Pressure, Super Luck, Justified (HA) | ×2: Fighting, Bug, Fairy; ×0: Psychic | Săn trực tiếp vào **Ban đêm (`20:00–05:59`, `NIGHT_20_06`)** qua **`SQ-25`** (*Thung Lũng Hoàng Hôn*, đỉnh đá **Sevault Canyon — Seven Island**, đối đầu & thu phục Alpha Absol Lv.69), Sự kiện **`WE-06`** (*Nhật Thực Ma Quái* tại Lavender Town, Lost Cave Five Island, Pokémon Mansion) & **Co-op Raid 5★**. |
| #376 | **Metagross** | Steel / Psychic | 80 | 135 | 130 | 95 | 90 | 70 | **600** | Clear Body, Light Metal (HA) | ×2: Fire, Ground, Ghost, Dark; ×0: Poison | Săn trực tiếp dạng trưởng thành qua **`SQ-26`** (*Hầm Mỏ Thiên Thạch — Mt. Moon Crater Core*, dùng `BFS-03 Rock Smash` & `BFS-06 Strength`, vượt Alpha Steelix Lv.69 để thu phục Alpha Metagross Lv.72, `Capture Rate = 3`), Sự kiện **`WE-08`** (*Cực Quang Băng Giá* — xuất hiện siêu hiếm `3%`, Lv.66 tại Seafoam, Icefall Cave, Cerulean Cape, Indigo Peak) & **Co-op Raid 5★–6★ Pháo Đài Thép**. |
| #445 | **Garchomp** | Dragon / Ground | 108 | 130 | 95 | 80 | 85 | 102 | **600** | Sand Veil, Rough Skin (HA) | ×4: Ice; ×2: Dragon, Fairy; ×0: Electric | Săn trực tiếp dạng trưởng thành qua **`SQ-27`** (*Động Rồng Bão Cát — Victory Road Secret Grotto*, song đấu cùng Alpha Tyranitar Lv.73–74 rồi thu phục đơn), Sự kiện **`WE-07`** (*Bão Cát Sa Mạc Kanto* tại Route 3, Mt. Moon, Victory Road, Sevault Canyon) & **Co-op Raid 5★–6★ Hang Rồng Cát**. |
| #448 | **Lucario** | Fighting / Steel | 70 | 110 | 70 | 115 | 70 | 90 | **525** | Steadfast, Inner Focus, Justified (HA) | ×2: Fire, Fighting, Ground; ×0: Poison | Săn trực tiếp dạng trưởng thành qua **`SQ-28`** (*Đền Thờ Sóng Ba Động — Navel & Birth Sanctuary*, Đông Nam Seven Island, đối đầu Alpha Lucario mở Khu Bảo Tồn thu phục hàng tuần) & **Co-op Raid 5★ Võ Đạo**. |
| #658 | **Greninja** | Water / Dark | 72 | 95 | 67 | 103 | 71 | 122 | **530** | Torrent, Protean (HA) | ×2: Grass, Electric, Fighting, Bug, Fairy; ×0: Psychic | Săn trực tiếp dạng trưởng thành qua **`SQ-28`** (*Đền Thờ Sóng Ba Động — Navel & Birth Sanctuary*, Đông Nam Seven Island, đối đầu Alpha Greninja mở Khu Bảo Tồn thu phục hàng tuần), Sự kiện **`WE-05`** (*Mưa Bão Kanto* — xuất hiện siêu hiếm `5%` dọc tuyến ven biển Kanto & One–Five Island) & **Co-op Raid 5★–6★ Đền Nhẫn Giả**. |
| #778 | **Mimikyu** *(Dạng chuẩn `Mimikyu Disguised`)* | Ghost / Fairy | 55 | 90 | 80 | 50 | 105 | 96 | **476** | Disguise | ×2: Ghost, Steel; ×0: Normal, Fighting, Dragon | Săn trực tiếp vào **Ban đêm (`20:00–05:59`, `NIGHT_20_06`)** qua **`SQ-25`** (*Lost Cave — Five Island*, đối đầu & thu phục Alpha Mimikyu Lv.66), Sự kiện **`WE-06`** (*Nhật Thực Ma Quái* — tăng ×3 tỷ lệ gặp tại Pokémon Tower Lavender, Lost Cave, Pokémon Mansion), hộ vệ trong Co-op Raid **`WE-03`** (Lv.70) & **Co-op Raid 5★ Bóng Ma**. |
| #887 | **Dragapult** | Dragon / Ghost | 88 | 120 | 75 | 100 | 75 | 142 | **600** | Clear Body, Infiltrator, Cursed Body (HA) | ×2: Ice, Ghost, Dragon, Dark, Fairy; ×0: Normal, Fighting | Săn trực tiếp dạng trưởng thành qua **`SQ-28`** (*Đền Thờ Sóng Ba Động — Navel & Birth Sanctuary*, Đông Nam Seven Island, đối đầu Alpha Dragapult SPD 142 mở Khu Bảo Tồn thu phục hàng tuần), Sự kiện **`WE-06`** (*Nhật Thực Ma Quái* — xuất hiện siêu hiếm & Alpha Dragapult tại Quảng trường Lavender / Lost Cave) & **Co-op Raid 5★–6★ Đảo Bóng Đêm**. |

##### Hậu Truyện Biến Thể Đặc Biệt: Nghi Lễ Vòng Tay Mega (`Mega Ring` — 15 Tiến Hóa Mega) & 17 Biến Thể Vùng Miền Quần Đảo Sevii

Song song hành trình khôi phục Network Machine trên Quần đảo Sevii, hai mạch cốt truyện Hậu truyện trọng đại liên kết trực tiếp với `04_pokedex_001_060.md` (Mục 1.2) và `06_pokedex_121_181.md` (Mục 3.1 & Mục 3.2) chính thức mở ra ngay sau khi người chơi ghi danh **Hall of Fame (`MQ-24`)**:

1. **Nghi Lễ Trao `Mega Ring / Key Stone` & 15 Tiến Hóa Mega Tiêu Biểu (`04` Mục 1.2 & `06` Mục 3.2):**
   - **Diễn biến Cốt truyện & Mốc Mở Khóa Khóa Cứng:** **`Mega Ring / Key Stone`** khóa cứng mở khóa **SAU Hall of Fame (`MQ-24`)** — do **Giáo sư Oak** và **Mr. Fuji** trao tặng tại **Đài Tưởng niệm Đá Cổ (Pewter / Cinnabar)** để chứng thực mối liên kết tâm giao giữa Huấn luyện viên và Pokémon, giải phóng nguồn năng lượng cổ đại tương phản hoàn toàn với tham vọng biến đổi gen cưỡng ép của Team Rocket *(đồng bộ tuyệt đối toàn dự án `01` → `07`: sự kiện giải cứu Silph Co. `MQ-16` **KHÔNG** trao `Mega Ring` — chỉ trao `Master Ball #1`, `Up-Grade`, `TM31 Psychic` và Sách Truyền Chiêu #18 `Bulk Up`)*.
   - **Quy tắc & Danh mục 15 Mega Evolutions Tiêu Biểu của Roster 181:** Tối đa **1 Pokémon Mega/trận** (cầm đúng Đá Mega — không thể bị gỡ bởi `Knock Off`/`Trick`, tăng `+100 BST`, tốc độ dạng Mega áp dụng ngay lượt kích hoạt), áp dụng cho Hậu truyện, Rematch Gym, Co-op Raid và Battle Tower:
     - *Bộ 3 Starter Kanto (4 dạng):* **Mega Venusaur** (`Venusaurite` — `Thick Fat`), **Mega Charizard X** (`Charizardite X` — `Fire/Dragon`, `Tough Claws`), **Mega Charizard Y** (`Charizardite Y` — `Drought`), **Mega Blastoise** (`Blastoisinite` — `Mega Launcher`).
     - *Biểu tượng Kanto (5 dạng):* **Mega Gengar** (`Gengarite` — `Shadow Tag`), **Mega Gyarados** (`Gyaradosite` — `Water/Dark`, `Mold Breaker`), **Mega Aerodactyl** (`Aerodactylite` — `Tough Claws`, SPD 150), **Mega Mewtwo X** (`Mewtwonite X` — `Psychic/Fighting`, ATK 190, BST 780), **Mega Mewtwo Y** (`Mewtwonite Y` — `Insomnia`, SpA 194, BST 780).
     - *Liên thế hệ & Siêu sao Mở rộng (6 dạng):* **Mega Scizor** (`Scizorite`), **Mega Tyranitar** (`Tyranitarite`), **Mega Gardevoir** (`Gardevoirite`), **Mega Metagross** (`Metagrossite`), **Mega Garchomp** (`Garchompite`), **Mega Lucario** (`Lucarionite`). *(Nhóm Đá Mega mở rộng ngoài Top 15 như `Beedrillite`, `Pidgeotite`, `Alakazite`, `Slowbronite`, `Kangaskhanite`, `Pinsirite`, `Steelixite`, `Absolite` mở khóa tại Cửa hàng Battle Tower Seven Island sau khi sưu tầm đủ 15 Đá Mega tiêu biểu.)*
2. **Nghiên Cứu Thích Nghi Sinh Thái Quần Đảo Sevii & 17 Biến Thể Vùng Miền (`04` Mục 1.2 & `06` Mục 3.1):**
   - **Bối cảnh Cốt truyện Hậu truyện:** Các vi khí hậu biệt lập của 7 hòn đảo Sevii (bãi biển nhiệt đới One–Five Island, băng động Icefall Cave Đảo 4, rừng sương mù Berry Forest Đảo 3 và Khe nứt Thời không Cổ đại tại Mt. Ember / Pattern Bush) thu hút các nhà khoa học từ Alola, Galar và Hisui tới nghiên cứu hiện tượng thích nghi sinh học của dàn Pokémon Kanto.
   - **Phạm vi Dữ liệu & Danh mục 17 Biến thể (9 Alola, 6 Galar, 2 Hisui — khớp `06` Mục 3.1):** Trong **Season 1** (`pokemon_roster.json` 181 loài gốc), manh mối nghiên cứu biến thể vùng miền được lồng ghép làm nền móng qua chuỗi nhiệm vụ phụ **`SQ-21`–`SQ-23`** (`02` — *còn `SQ-24` là tuyến Alpha Gyarados & Kingdra, `SQ-25` là tuyến Alpha Mimikyu & Absol*) cùng các du khách nghiên cứu tại Quần đảo Sevii / Cinnabar Lab / Vermilion Harbor; trọn bộ **17 Biến thể Vùng miền** (*9 Alola:* `Alolan Raichu`, `Alolan Sandslash`, `Alolan Ninetales`, `Alolan Dugtrio`, `Alolan Persian`, `Alolan Golem`, `Alolan Muk`, `Alolan Exeggutor`, `Alolan Marowak`; *6 Galar:* `Galarian Rapidash`, `Galarian Slowbro`, `Galarian Weezing`, `Galarian Articuno`, `Galarian Zapdos`, `Galarian Moltres`; *2 Hisui:* `Hisuian Arcanine`, `Hisuian Electrode`) cùng Sự kiện Bộ ba Chim Du mục Galar là **Phụ lục Mở rộng Hậu truyện / Roadmap Season 2+** (hỗ trợ giữ nguyên dạng vùng miền 100% khi nhân giống kèm `Everstone` tại Four Island Nursery).

#### Bảng Kỹ Năng Địa Hình (`BFS`), TM Hậu Truyện & Sách Truyền Chiêu Quần Đảo Sevii (Chuẩn `07` Mục 2 & `moves_database.json`)
| Mã Chuẩn | Chiêu thức | Hệ | Phân loại | Power | Accuracy | PP | Mô tả & Cách nhận |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: | :--- |
| **`BFS-03` (Tier 2)** | **Rock Smash** | Fighting (Giác Đấu) | Physical (Vật lý) | 40 | 100% | 15 | Mở khóa cơ bản tại **Mt. Moon** sau Gym 1 (`MQ-05`); nâng cấp Tier 2 phá đá bazan/magma tại **Ember Spa (One Island — `MQ-25`)** mở lối tìm Ruby và chạm trán Moltres. |
| **`BFS-07` (Tier 2)** | **Waterfall** | Water (Nước) | Physical (Vật lý) | 80 | 100% | 15 | Mở khóa **Tier 1** tại Thác Bạc Route 22–23 (`MQ-21`, cần Earth Badge); nhận nâng cấp **Tier 2 Mastery** trong **Icefall Cave (Four Island — `MQ-27`)** sát cánh Lorelei & chinh phục Hang Cerulean / Động Rồng (`SQ-27`). |
| **`BFS-08`** | **Dive / Whirlpool** | Water (Nước) | Physical / Special | 80 / 35 | 100% / 85% | 10 / 15 | Mở sớm nhánh Dive tại Viện Hải Dương Cinnabar (`MQ-19`, Volcano Badge) và hoàn thiện trọn bộ **Dive & Whirlpool** tại **Berry Forest (`MQ-26`) & Tanoby Trench (`SQ-24`)** *(tách hoàn toàn `Dig` — Sách Truyền Chiêu #15 tại `MQ-06`)*. |
| **`TM25`** | **Energy Ball** | Grass (Cỏ) | Special (Đặc biệt) | 90 | 100% | 10 | Phần thưởng tuyến **One Island — Mt. Ember (`MQ-25`)** (cũng đổi tại Celadon Game Corner) — đòn Grass Special 90 sức mạnh. |
| **Sách Truyền Chiêu #28** | **Expanding Force** | Psychic (Tâm Linh) | Special (Đặc biệt) | 80 | 100% | 10 | Phần thưởng **Giải cứu Lostelle tại Berry Forest (`MQ-26`)** & mốc Nghiên cứu **`RQ-07`** (chuẩn `07` Mục 2.3 & `02` Mục 0.4) — tăng `1.5×` và đánh lan trên Psychic Terrain. |
| **`TM16` & Sách #2** | **Snowscape** / **Blizzard** | Ice (Băng) | Status / Special | — / 110 | — / 70% | 10 / 5 | Phần thưởng **Icefall Cave Four Island (`MQ-27`)** & Co-op Raid `WE-02` Articuno — bộ đôi thời tiết Tuyết (`+50%` DEF Ice) & đại chiêu Ice tất trúng dưới Tuyết. |
| **`TM21` & Sách #29** | **Thunderbolt** / **Tri Attack** | Electric / Normal | Special (Đặc biệt) | 90 / 80 | 100% / 100% | 15 / 10 | Phần thưởng **Rocket Warehouse Five Island (`MQ-28`)** kèm `Up-Grade`, `Dubious Disc`, `Metal Coat` *(lưu ý: `TM34 Flash Cannon` thuộc `SQ-14`/`SQ-23` Power Plant)*. |
| **`TM40` & Sách #4** | **Rock Slide** / **Stone Edge** | Rock (Đá) | Physical (Vật lý) | 75 / 100 | 90% / 80% | 10 / 5 | Phần thưởng **Di Tích Tanoby & Trainer Tower Seven Island (`MQ-29`)** — bộ đôi Rock Physical chủ lực. |
| **`TM47` & `TM58`** | **Leech Life** / **Knock Off** | Bug / Dark | Physical (Vật lý) | 80 / 65 | 100% / 100% | 10 / 20 | Rương sau thác **Cerulean Cave B1F** (`MQ-30`, cần `BFS-07 Waterfall`) & Raid 5★ Cerulean / Sự kiện `WE-11` (`TM58`). |
| **`TM26`** | **Dazzling Gleam** | Fairy (Tiên) | Special (Đặc biệt) | 80 | 100% | 10 | Phần thưởng **Cerulean Cave — Mewtwo (`MQ-31`)** (cũng đổi tại Celadon Game Corner) — đòn đánh lan Fairy 2v2. |
| **`TM54` & `TM24`** | **U Turn** / **Dark Pulse** | Bug / Dark | Physical / Special | 70 / 80 | 100% / 100% | 20 / 15 | Phần thưởng chuỗi **Hồi Sinh Tiến Hóa Liên Thế Hệ (`SQ-18`)** — bộ đôi Pivot & Special Dark chủ lực Endgame. |
| **`TM38` & `TM51`** | **X Scissor** / **Swords Dance** | Bug / Normal | Physical / Status | 80 / — | 100% / — | 15 / 20 | Phần thưởng **Giải Bắt Bọ & Kho Báu Rừng Sâu Viridian (`SQ-19`)** & Co-op Raid 4★ `Scizor`/`Kleavor` (`TM51` cũng mở tại `WE-12`). |
| **`TM55`** | **Close Combat** | Fighting (Giác Đấu) | Physical (Vật lý) | 120 | 100% | 5 | Phần thưởng **Khe Nứt Ngầm Mt. Moon & Annihilape (`SQ-20`)** & Co-op Raid 5★ — tiêu chuẩn vàng Fighting Physical 120 sức mạnh. |
| **`TM36` & `TM43`** | **Dragon Pulse** / **Scald** | Dragon / Water | Special (Đặc biệt) | 85 / 80 | 100% / 100% | 10 / 15 | Phần thưởng **Đáy Biển Sevii Tanoby Trench & Kingdra (`SQ-24`)** (`TM36` cũng thưởng tại `SQ-27` Thử thách Lance). |
| **`TM37` & `TM52`** | **Play Rough** / **Nasty Plot** | Fairy / Dark | Physical / Status | 90 / — | 90% / — | 10 / 20 | Phần thưởng **Thung Lũng Hoàng Hôn (`SQ-25` — Lost Cave Five Island & Sevault Canyon Seven Island)** (`TM52` cũng rơi tại `WE-01`/`WE-03`). |
| **`TM42`, `TM56` & Sách #9** | **Iron Head** / **Body Press** / **Meteor Mash** | Steel / Fighting / Steel | Physical (Vật lý) | 80 / 80 / 90 | 100% / 100% / 90% | 15 / 10 / 10 | Phần thưởng **Hầm Mỏ Thiên Thạch Mt. Moon Crater Core (`SQ-26`)** (`TM56` cũng mở tại `SQ-23`/`WE-08`/`WE-10`/`WE-12`). |
| **`TM44` & Sách #5** | **Earth Power** / **Outrage** | Ground / Dragon | Special / Physical | 90 / 120 | 100% / 100% | 10 / 10 | Phần thưởng **Động Rồng Bão Cát Victory Road 3F (`SQ-27`)** — đại chiêu Ground Special & Dragon Physical. |
| **`TM60` & Sách #6** | **Moonblast** / **Brave Bird** | Fairy / Flying | Special / Physical | 95 / 120 | 100% / 100% | 15 / 15 | Phần thưởng **Đền Thờ Sóng Ba Động (`SQ-28` — Navel & Birth Sanctuary)** — 2 tuyệt kỹ Fairy Special & Flying Physical tối thượng. |
| **`TM57`** | **Trick Room** | Psychic (Tâm Linh) | Status (Trạng thái) | — | — | 5 | **Thưởng độc quyền Battle Tower Co-op (`WE-12`)** khi đạt **chuỗi 20 trận thắng Đấu Đôi** (chuẩn `07` Mục 2.1 & `02` Mục 0.4) — đảo ngược thứ tự Tốc độ trong 5 lượt. |
| **`TM59`, Sách #7 & Sách #20** | **Draco Meteor** / **Hurricane** / **Sludge Wave** | Dragon / Flying / Poison | Special (Đặc biệt) | 130 / 110 / 95 | 90% / 70% / 100% | 5 / 10 / 10 | Phần thưởng Co-op Raid Endgame **`WE-04`** (`TM59` & Sách #7 `Hurricane`) và **`WE-03`** (Sách #20 `Sludge Wave`, cùng `TM23 Shadow Ball` & `TM52 Nasty Plot`). |
| **Sách #30 / #31 / #32** | **Frenzy Plant** / **Blast Burn** / **Hydro Cannon** | Grass / Fire / Water | Special (Đặc biệt) | 150 | 90% | 5 | Học tại Cape Brink (Two Island — mở sau `MQ-24`) dành riêng cho `#003 Venusaur`, `#006 Charizard`, `#009 Blastoise` (và `#658 Greninja` với `Hydro Cannon`) khi đạt Friendship tối đa. |

#### Trận Phụ 10.1A — Giải Cứu Bé Lostelle khỏi #097 Hypno (Berry Forest — Three Island — Canon Story Lv.30 / `MQ-26` Post-Game Alpha Lv.65)

| STT | #ID | Pokémon | Lv | Hệ | Nội tại | Vật phẩm | HP | ATK | DEF | SpA | SpD | SPD | BST | Điểm yếu Hệ |
| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | #097 | **Hypno** | Lv.30 | Psychic | Insomnia | Không có (Có thể bắt giữ hoặc đánh bại) | 85 | 73 | 70 | 73 | 115 | 67 | **483** | ×2: Bug, Ghost, Dark |

**Chi tiết Bộ Chiêu Thức & Vai Trò Chiến Thuật (Chuẩn `moves_database.json`):**

| Pokémon (Lv) | Chiêu 1 | Chiêu 2 | Chiêu 3 | Chiêu 4 | Vai trò & Cách hóa giải |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Hypno** (Lv.30) | **Hypnosis** (Psychic / Status, Pow —, Acc 60%, PP 20) | **Headbutt** (Normal / Physical, Pow 70, Acc 100%, PP 15) | **Confusion** (Psychic / Special, Pow 50, Acc 100%, PP 25) | **Poison Gas** (Poison / Status, Pow —, Acc 90%, PP 40) | Gây Ngủ và Độc; miễn nhiễm Ngủ nhờ Insomnia, SpD 115 khá dày nhưng DEF chỉ 70. |

- **Hiệu ứng Nội tại trong trận:** **Insomnia**: Miễn nhiễm trạng thái Ngủ (Sleep).
- **Phân tích Chiến thuật & Khắc hệ:** `Hypno` thuần hệ **Psychic**, yếu **Bug (×2), Ghost (×2), Dark (×2)**. Tấn công bằng đòn **Vật lý (Physical)** đánh thẳng vào DEF 70 (như `Crunch`, `Bite`, `X-Scissor`, `Shadow Claw`) — hoặc kết hợp đòn **Đặc biệt (Special)** `Shadow Ball` từ các Pokémon SpA cao như `Gengar` — để giải cứu Lostelle nhanh chóng.
- **Ghi chú Chế độ Post-Game (`02 MQ-26`):** Nếu người chơi thực hiện tuyến Sevii sau Hall of Fame ở Chế độ Thử thách MMO (`MQ-26`), `#097 Hypno` xuất hiện dưới dạng **Alpha Hypno Lv.65** cầm `Lum Berry` với bộ chiêu nâng cấp `Psychic / Hypnosis / Focus Blast / Nasty Plot` (giữ nguyên 100% chỉ số gốc BST 483 và điểm yếu `Bug / Ghost / Dark ×2`).
- **Phần thưởng chiến thắng:** Giải cứu bé **Lostelle** trở về Two Island nhận **`Moon Stone`**, **`Soothe Bell`**, **Sách Truyền Chiêu #28 `Expanding Force`**, mở hoàn thiện **`BFS-08 Dive & Whirlpool`** và nguyên liệu **Bộ Nguyệt Hoa Yêu Tinh (Fairy) / Bộ Hiền Giả Rừng Xanh (Grass)**!

#### TRẬN QUYẾT CHIẾN TÀN DƯ TEAM ROCKET — PHÓ THỦ LĨNH ARCHER TẠI ROCKET WAREHOUSE (FIVE ISLAND)

| STT | #ID | Pokémon | Lv | Hệ | Nội tại | Vật phẩm | HP | ATK | DEF | SpA | SpD | SPD | BST | Điểm yếu Hệ |
| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | #110 | **Weezing** | Lv.55 | Poison | Levitate | Black Sludge | 65 | 90 | 120 | 85 | 70 | 60 | **490** | ×2: Ground, Psychic; (Lưu ý: Levitate miễn nhiễm Ground ×0) |
| 2 | #212 | **Scizor** | Lv.56 | Bug / Steel | Technician | Metal Coat | 70 | 130 | 100 | 55 | 80 | 65 | **500** | ×4: Fire |
| 3 | #126 | **Magmar** | Lv.56 | Fire | Flame Body | Charcoal | 65 | 95 | 57 | 100 | 85 | 93 | **495** | ×2: Water, Ground, Rock |
| 4 | #169 | **Crobat** | Lv.58 | Poison / Flying | Inner Focus | Sitrus Berry | 85 | 90 | 80 | 70 | 80 | 130 | **535** | ×2: Electric, Ice, Psychic, Rock |
| 5 | #248 | **Tyranitar** | Lv.60 | Rock / Dark | Sand Stream | Leftovers | 100 | 134 | 110 | 95 | 100 | 61 | **600** | ×4: Fighting; ×2: Water, Grass, Ground, Bug, Steel, Fairy |

**Chi tiết Bộ Chiêu Thức & Vai Trò Chiến Thuật (Chuẩn `moves_database.json`):**

| Pokémon (Lv) | Chiêu 1 | Chiêu 2 | Chiêu 3 | Chiêu 4 | Vai trò & Cách hóa giải |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Weezing** (Lv.55) | **Sludge Bomb** (Poison / Special, Pow 90, Acc 100%, PP 10) | **Flamethrower** (Fire / Special, Pow 90, Acc 100%, PP 15) | **Toxic** (Poison / Status, Pow —, Acc 90%, PP 10) | **Explosion** (Normal / Physical, Pow 250, Acc 100%, PP 5) | Bức tường mở màn sẵn sàng Explosion (Power 250) nếu thấp máu. |
| **Scizor** (Lv.56) | **Bullet Punch** (Steel / Physical, Pow 40, Acc 100%, PP 30) | **X Scissor** (Bug / Physical, Pow 80, Acc 100%, PP 15) | **Swords Dance** (Normal / Status, Pow —, Acc —, PP 20) | **Iron Head** (Steel / Physical, Pow 80, Acc 100%, PP 15) | Tiến hóa Liên thế hệ cực nguy hiểm! Bullet Punch ưu tiên được Technician ×1.5! |
| **Magmar** (Lv.56) | **Flamethrower** (Fire / Special, Pow 90, Acc 100%, PP 15) | **Thunder Punch** (Electric / Physical, Pow 75, Acc 100%, PP 15) | **Psychic** (Psychic / Special, Pow 90, Acc 100%, PP 10) | **Confuse Ray** (Ghost / Status, Pow —, Acc 100%, PP 10) | Phủ hệ đa dạng bằng Thunder Punch (khắc Water) và Psychic. |
| **Crobat** (Lv.58) | **Air Slash** (Flying / Special, Pow 75, Acc 95%, PP 15) | **Sludge Bomb** (Poison / Special, Pow 90, Acc 100%, PP 10) | **Confuse Ray** (Ghost / Status, Pow —, Acc 100%, PP 10) | **Roost** (Flying / Status, Pow —, Acc —, PP 5) | Át chủ bài tiến hóa từ Golbat bằng tình bạn méo mó (SPD 130)! Hồi phục bằng Roost. |
| **Tyranitar** (Lv.60) | **Crunch** (Dark / Physical, Pow 80, Acc 100%, PP 15) | **Stone Edge** (Rock / Physical, Pow 100, Acc 80%, PP 5) | **Earthquake** (Ground / Physical, Pow 100, Acc 100%, PP 10) | **Dragon Dance** (Dragon / Status, Pow —, Acc —, PP 20) | Bán Huyền Thoại BST 600 nhập lậu từ Johto — gọi Bão cát Sand Stream tăng 1.5× SpD! |

- **Hiệu ứng Nội tại trong trận:** **Levitate**: Lơ lửng, miễn nhiễm hoàn toàn các chiêu hệ Ground; **Technician**: Tăng 1.5× sức mạnh các chiêu có Power cơ bản ≤ 60; **Flame Body**: 30% cơ hội gây Bỏng (Burn) khi đối thủ tấn công tiếp xúc; **Inner Focus**: Miễn nhiễm choáng (Flinch) và miễn nhiễm `Intimidate` (chuẩn Gen IX); **Sand Stream**: Triệu hồi Bão cát ngay khi bước vào sân đấu.
- **Phân tích Chiến thuật & Khắc hệ:** Trận chiến đánh dấu bước chuyển sang **Endgame Liên thế hệ**:
  - **`Scizor`** (Bug/Steel) yếu **Fire ×4** duy nhất — một đòn `Flamethrower`/`Fire Blast` dứt điểm tức thì!
  - **`Tyranitar`** (Rock/Dark) yếu **Fighting ×4** (một đòn `Close Combat`/`Brick Break` là giải quyết gọn!) và yếu **Water, Grass, Ground, Bug, Steel, Fairy (×2)**.
  - **`Crobat`** (Poison/Flying) yếu **Electric, Ice, Psychic, Rock (×2)**; hãy đánh bật trước khi nó làm rối loạn bằng `Confuse Ray`.
Chiến thắng đánh tan hoàn toàn tàn dư Team Rocket tại Kanto–Sevii; Archer cùng Ariana, Proton và Petrel rút sang vùng **Johto** âm mưu tái lập tổ chức 3 năm sau (dẫn thẳng sang **Season 2**!).
- **Phần thưởng chiến thắng:** 8.400 Pokédollar + Thu hồi **Sapphire (Lam Ngọc)** từ Nhà khoa học Gideon + **`TM21 Thunderbolt`** + **Sách Truyền Chiêu #29 `Tri Attack`** + **`Up-Grade`**, **`Dubious Disc`**, **`Metal Coat`** + Hoàn tất Cỗ máy Mạng lưới tại One Island!


---

#### 10.2. Săn Bộ Ba Chim Huyền Thoại Kanto (Legendary Birds — Solo Capture & Co-op Raid `WE-02`)

Ba vị thần thời tiết cổ đại bảo hộ sự cân bằng khí hậu của lục địa Kanto và Quần đảo Sevii đều có thể thu phục **1 lần duy nhất ở Chế độ Solo Canon Capture (Lv.50 — `SQ-21`, `SQ-14`, `SQ-22`)** và khiêu chiến hàng tuần ở **Chế độ Co-op Raid `WE-02` (Chuẩn 4P Raid `HP ×12` • Mở rộng Liên Minh 12P `3×4P` `HP ×36`, Boss Lv.70 — đồng bộ 100% `02` `WE-02`)** luân phiên Tuần 1 Articuno → Tuần 2 Zapdos → Tuần 3 Moltres → Tuần 4 Tam Điểu Liên Hoàn:

#### HUYỀN THOẠI 10.2A — #144 ARTICUNO (BIỂU TƯỢNG BĂNG GIÁ — SEAFOAM ISLANDS B4F)

| STT | #ID | Pokémon | Lv | Hệ | Nội tại | Vật phẩm | HP | ATK | DEF | SpA | SpD | SPD | BST | Điểm yếu Hệ |
| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | #144 | **Articuno** | Lv.50 | Ice / Flying | Pressure | Không có (Solo Capture: Capture Rate = 3) | 90 | 85 | 100 | 95 | 125 | 85 | **580** | ×4: Rock; ×2: Fire, Electric, Steel |

**Chi tiết Bộ Chiêu Thức & Vai Trò Chiến Thuật (Chuẩn `moves_database.json`):**

| Pokémon (Lv) | Chiêu 1 | Chiêu 2 | Chiêu 3 | Chiêu 4 | Vai trò & Cách hóa giải |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Articuno** (Lv.50) | **Ice Beam** (Ice / Special, Pow 90, Acc 100%, PP 10) | **Mind Reader** (Normal / Status, Pow —, Acc —, PP 5) | **Agility** (Psychic / Status, Pow —, Acc —, PP 30) | **Mist** (Ice / Status, Pow —, Acc —, PP 30) | Thủ SpD 125 cực dày, Pressure đốt gấp đôi PP đối thủ, Agility tăng 2 bậc SPD; trong Co-op Raid `WE-02` (**Lv.70, 4P HP ×12 / 12P HP ×36**) dùng Nội tại Ẩn `Snow Cloak` cùng bộ chiêu `Blizzard / Hurricane / Freeze Dry / Aurora Veil` dưới thời tiết `Snowscape`. |

- **Hiệu ứng Nội tại trong trận:** **Pressure**: Làm đối thủ tốn thêm 1 PP mỗi khi tung chiêu nhắm vào bản thân.
- **Phân tích Chiến thuật & Khắc hệ:** `Articuno` mang hệ **Ice / Flying**, chịu sát thương chí mạng **×4 từ Rock** và **×2 từ Fire, Electric, Steel**; kháng **Grass, Bug (×0.5)** và **miễn nhiễm Ground (×0)**.
  - **Mẹo bắt Solo (Capture Rate = 3):** Dùng Pokémon hệ Fire/Electric/Water đánh rỉa có kiểm soát (TRÁNH đòn Rock ×4 nếu muốn bắt kẻo đánh chết luôn!), dùng `False Swipe` đưa về 1 HP kết hợp `Thunder Wave`/`Sleep Powder` rồi ném `Ultra Ball` / `Net Ball` / `Timer Ball` (nhớ lưu ý **Pressure** làm hao 2 PP mỗi lượt!).
  - **Chế độ Co-op Raid `WE-02` (Chuẩn 4P `HP ×12` / Liên Minh 12P `3×4P` `HP ×36` — Boss Lv.70):** Articuno (`Snow Cloak`) kích hoạt **`Snowscape`** (+50% DEF hệ Ice, `Blizzard` trúng 100%) + **`Aurora Veil`**; các tổ đội cần `Brick Break` phá màn chắn, chiêu đổi thời tiết và DPS Rock (`Stone Edge`/`Rock Slide` ×4) áp đảo.
- **Phần thưởng chiến thắng:** Sở hữu **#144 Articuno** (Solo 1 lần duy nhất) + Phần thưởng Raid Hàng tuần (`Ability Capsule`, `Bottle Cap`, **`TM22 Ice Beam`** / **Sách Truyền Chiêu #2 `Blizzard`**).

#### HUYỀN THOẠI 10.2B — #145 ZAPDOS (CHÚA TỂ SẤM SÉT — POWER PLANT, ROUTE 10)

| STT | #ID | Pokémon | Lv | Hệ | Nội tại | Vật phẩm | HP | ATK | DEF | SpA | SpD | SPD | BST | Điểm yếu Hệ |
| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | #145 | **Zapdos** | Lv.50 | Electric / Flying | Pressure | Không có (Solo Capture: Capture Rate = 3) | 90 | 90 | 85 | 125 | 90 | 100 | **580** | ×2: Ice, Rock |

**Chi tiết Bộ Chiêu Thức & Vai Trò Chiến Thuật (Chuẩn `moves_database.json`):**

| Pokémon (Lv) | Chiêu 1 | Chiêu 2 | Chiêu 3 | Chiêu 4 | Vai trò & Cách hóa giải |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Zapdos** (Lv.50) | **Thunderbolt** (Electric / Special, Pow 90, Acc 100%, PP 15) | **Drill Peck** (Flying / Physical, Pow 80, Acc 100%, PP 20) | **Agility** (Psychic / Status, Pow —, Acc —, PP 30) | **Detect** (Fighting / Status, Pow —, Acc —, PP 5) | SpA 125, SPD 100 cực kỳ uy lực với Thunderbolt và Drill Peck STAB; Detect chặn đòn và Pressure đốt PP. |

- **Hiệu ứng Nội tại trong trận:** **Pressure**: Làm đối thủ tốn thêm 1 PP mỗi khi tung chiêu nhắm vào bản thân.
- **Phân tích Chiến thuật & Khắc hệ:** `Zapdos` mang hệ **Electric / Flying**, sở hữu bộ phòng thủ tuyệt đẹp: **chỉ có 2 điểm yếu là Ice (×2) và Rock (×2)**, kháng **Fighting, Flying, Bug, Grass, Steel (×0.5)** và **miễn nhiễm Ground (×0)**!
  - **Mẹo bắt Solo (Capture Rate = 3):** Dùng **`Rhydon` / `Golem` / `Steelix`** (Ground miễn nhiễm hoàn toàn `Thunderbolt` ×0; Rock/Steel kháng `Drill Peck` ×0.5!) đứng sân tank toàn bộ sát thương của Zapdos, bào máu từ từ kết hợp gây Ngủ rồi ném `Ultra Ball` / `Dusk Ball`.
  - **Chế độ Co-op Raid `WE-02` (Chuẩn 4P `HP ×12` / Liên Minh 12P `3×4P` `HP ×36` — Boss Lv.70):** Zapdos (`Static`, bộ chiêu `Thunder / Hurricane / Heat Wave / Roost`) gọi `Rain Dance` giúp `Thunder` & `Hurricane` trúng 100%; chú ý `Heat Wave` khắc ngược hệ Ice — ưu tiên hệ Rock SpD cao (như `Tyranitar` trong Bão Cát) phối hợp đổi thời tiết.
- **Phần thưởng chiến thắng:** Sở hữu **#145 Zapdos** (Solo 1 lần duy nhất) + Phần thưởng Raid Hàng tuần + Mở khóa từ trường tiến hóa `Magneton` → `#462 Magnezone`.

#### HUYỀN THOẠI 10.2C — #146 MOLTRES (PHƯỢNG HOÀNG LỬA — ĐỈNH MT. EMBER, ONE ISLAND)

| STT | #ID | Pokémon | Lv | Hệ | Nội tại | Vật phẩm | HP | ATK | DEF | SpA | SpD | SPD | BST | Điểm yếu Hệ |
| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | #146 | **Moltres** | Lv.50 | Fire / Flying | Pressure | Không có (Solo Capture: Capture Rate = 3) | 90 | 100 | 90 | 125 | 85 | 90 | **580** | ×4: Rock; ×2: Water, Electric |

**Chi tiết Bộ Chiêu Thức & Vai Trò Chiến Thuật (Chuẩn `moves_database.json`):**

| Pokémon (Lv) | Chiêu 1 | Chiêu 2 | Chiêu 3 | Chiêu 4 | Vai trò & Cách hóa giải |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Moltres** (Lv.50) | **Flamethrower** (Fire / Special, Pow 90, Acc 100%, PP 15) | **Fire Spin** (Fire / Special, Pow 35, Acc 85%, PP 15) | **Agility** (Psychic / Status, Pow —, Acc —, PP 30) | **Endure** (Normal / Status, Pow —, Acc —, PP 10) | SpA 125 thiêu đốt mạnh với Flamethrower; Endure giữ lại 1 HP chống bị hạ sốc; trong Co-op Raid `WE-02` (**Lv.70, 4P HP ×12 / 12P HP ×36**) dùng Nội tại Ẩn `Flame Body` cùng bộ chiêu `Fire Blast / Hurricane / Solar Beam / Roost` dưới thời tiết `Sunny Day`. |

- **Hiệu ứng Nội tại trong trận:** **Pressure**: Làm đối thủ tốn thêm 1 PP mỗi khi tung chiêu nhắm vào bản thân.
- **Phân tích Chiến thuật & Khắc hệ:** `Moltres` mang hệ **Fire / Flying**, chịu **×4 từ Rock** và **×2 từ Water, Electric**; kháng **Grass, Bug (×0.25)** và **Fire, Fighting, Steel, Fairy (×0.5)**, **miễn nhiễm Ground (×0)**.
  - **Mẹo bắt Solo (Capture Rate = 3):** Dùng **`Flash Fire` Arcanine / Ninetales / Flareon** (miễn nhiễm 100% `Flamethrower` và `Fire Spin`!) hoặc **`Blastoise` / `Lapras` / `Snorlax`** kháng Lửa để đứng sân giữ máu an toàn, đưa Moltres về 1 HP (đặc biệt dễ lợi dụng lúc nó tự bật `Endure`!) rồi gây Ngủ/Tê liệt và ném `Ultra Ball`.
  - **Chế độ Co-op Raid `WE-02` (Chuẩn 4P `HP ×12` / Liên Minh 12P `3×4P` `HP ×36` — Boss Lv.70):** Moltres (`Flame Body`) triệu hồi `Sunny Day` nhân 1.5× `Fire Blast` và bắn tức thì `Solar Beam` khắc Water/Rock — các tổ đội cần phối hợp đổi thời tiết (`Sandstorm`/`Rain Dance`) và dồn hỏa lực **Rock (`Stone Edge`/`Rock Slide` ×4)**!
- **Phần thưởng chiến thắng:** Sở hữu **#146 Moltres** (Solo 1 lần duy nhất) + Phần thưởng Raid Hàng tuần + Mảnh `Black Augurite` (tiến hóa `#900 Kleavor`).


---

#### 10.3. Cerulean Cave, Đỉnh Cao `#150 Mewtwo` (`MQ-30`, `MQ-31`, `WE-01`) & Các Co-op Raid Kanto (`WE-03`, `WE-04`)

- **Bối cảnh & Điều kiện Mở cửa (`MQ-30`):** Hang động bị phong ấn phía Tây Bắc Cerulean City (bơi bằng **`BFS-05 Surf`** từ cầu Nugget vòng sang trái và xuất trình **`Cerulean Cave Permit`** nhận từ **Trainer Tower Seven Island `MQ-29`** sau khi hoàn tất Cỗ máy Mạng lưới Ruby–Sapphire `MQ-28`), nơi tập trung những Pokémon hoang dã mạnh nhất lục địa Kanto (Lv.55–72: `#042 Golbat`, `#064 Kadabra`, `#065 Alakazam`, `#082 Magneton`, `#101 Electrode`, `#112 Rhydon`, `#113 Chansey`, `#132 Ditto`, `#067 Machoke`, `#047 Parasect`).
- **Sâu thẳm Tầng B1F (`MQ-31` & `WE-01`):** Vượt qua 3 tầng mê cung đòi hỏi phối hợp **`BFS-02 Flash`**, **`BFS-03 Rock Smash`**, **`BFS-05 Surf`**, **`BFS-06 Strength`** và **`BFS-07 Waterfall`** (thu thập **`TM47 Leech Life`** sau dòng thác tầng B1F, **`TM58 Knock Off`** từ Raid 5★ `MQ-30` và **`TM26 Dazzling Gleam`** ở `MQ-31`), nhân vật chính đặt chân tới Tế Đàn Ngoại Cảm giữa dòng sông ngầm — nơi **`#150 Mewtwo`** đang lơ lửng trong im lặng sau bi kịch Pokémon Mansion. Tại đây mở ra **Solo Canon Capture (Lv.70 — `MQ-31`)** và sau khi hoàn tất mở khóa **Co-op Raid `WE-01`: Mewtwo Giáp & Cuồng Nộ (Lv.80 — Chuẩn 4P `HP ×12` • Liên Minh 12P `3×4P` `HP ×36`)**.

#### ĐỈNH CAO CERULEAN CAVE (10.3A — SOLO CANON CAPTURE) — #150 MEWTWO (LV.70)

| STT | #ID | Pokémon | Lv | Hệ | Nội tại | Vật phẩm | HP | ATK | DEF | SpA | SpD | SPD | BST | Điểm yếu Hệ |
| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | #150 | **Mewtwo** | Lv.70 | Psychic | Pressure | Không có (Capture Rate = 3 — Khuyến nghị giữ Master Ball hoặc chuẩn bị 40+ Ultra/Dusk Ball) | 106 | 110 | 90 | 154 | 90 | 130 | **680** | ×2: Bug, Ghost, Dark |

**Chi tiết Bộ Chiêu Thức & Vai Trò Chiến Thuật (Chuẩn `moves_database.json`):**

| Pokémon (Lv) | Chiêu 1 | Chiêu 2 | Chiêu 3 | Chiêu 4 | Vai trò & Cách hóa giải |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Mewtwo** (Lv.70) | **Psystrike** (Psychic / Special, Pow 100, Acc 100%, PP 10) | **Aura Sphere** (Fighting / Special, Pow 80, Acc —, PP 20) | **Calm Mind** (Psychic / Status, Pow —, Acc —, PP 20) | **Recover** (Normal / Status, Pow —, Acc —, PP 5) | Vị thần Nhân tạo BST 680 (SpA 154, SPD 130)! Psystrike đánh bằng SpA 154 nhưng tính sát thương vào DEF vật lý đối thủ; Aura Sphere không trượt khắc thẳng hệ Dark! |

- **Hiệu ứng Nội tại trong trận:** **Pressure**: Làm đối thủ tốn thêm 1 PP mỗi khi tung chiêu nhắm vào bản thân.
- **Phân tích Chiến thuật & Khắc hệ:** `Mewtwo` thuần hệ **Psychic**, yếu **Bug (×2), Ghost (×2), Dark (×2)**, kháng **Fighting, Psychic (×0.5)**. Trong trận Solo Canon Lv.70 (bản chuẩn gốc FRLG dùng `Psychic / Recover / Safeguard / Swift`; bản MMO nâng cấp hoàn thiện giữ bộ chiêu biểu tượng `Psystrike / Aura Sphere / Calm Mind / Recover` với mức sát thương cân bằng theo cấp 70):
  - **Lựa chọn 1 (Chuẩn Canon Tối ưu):** Sử dụng quả **`Master Ball #1`** (nhận từ Chủ tịch Silph Co. ở Chương 6 `MQ-16`, hoặc giữ quả **`Master Ball #2`** từ `RQ-09`) ngay lượt đầu để thu phục 100% không tốn công sức.
  - **Lựa chọn 2 (Thử thách Bắt tay không dùng Master Ball):** Mang **`#197 Umbreon`** hoặc **`#248 Tyranitar`** (hệ Dark miễn nhiễm hoàn toàn `Psystrike` ×0! — cẩn thận `Aura Sphere` Fighting ×2/×4), hoặc **`#212 Scizor`** (kháng Psychic ×0.5, dùng `False Swipe` + `X-Scissor` ×2), kết hợp **`#143 Snorlax`** / **`#242 Blissey`** chịu đòn và gây Ngủ (`Sleep Powder`/`Spore`/`Hypnosis`) khóa cứng `Recover` trước khi ném `Dusk Ball` (tỷ lệ bắt ×3 trong hang tối Cerulean Cave!).
- **Phần thưởng chiến thắng (`MQ-31`):** Sở hữu **#150 Mewtwo** Lv.70 (1 lần duy nhất/tài khoản, cam kết ≥3 IV 31) + **`TM26 Dazzling Gleam`** + Danh hiệu **'Kẻ Khai Phá Tâm Linh'** + Mảnh nâng cấp Tier III cho **Bộ Psychic — *Bộ Tiên Tri Tinh Tú (Astral Seer Robes)*** + Mở khóa **Co-op Raid `WE-01`: Mewtwo Giáp & Cuồng Nộ (Lv.80)**!

#### ĐỈNH CAO CO-OP RAID (10.3B — `WE-01` WEEKLY WORLD BOSS) — MEWTWO GIÁP & CUỒNG NỘ (LV.80)

- **Quy mô & Lịch trình (Đồng bộ 100% `02` Mục `WE-01`):** **Chuẩn 4P Raid (`HP ×12`) • Mở rộng Liên Minh Cuối Tuần 12P (`3×4P`, `HP ×36`)**; Thứ 7 & Chủ Nhật `20:00–21:30` (tối đa nhận thưởng lớn 2 lần/tuần; giới hạn 15 phút).

| STT | #ID | Pokémon | Lv | Hệ | Nội tại | Vật phẩm / Quy mô Raid | HP | ATK | DEF | SpA | SpD | SPD | BST | Điểm yếu Hệ |
| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | #150 | **Mewtwo** | Lv.80 | Psychic | Unnerve | Armored & Berserk Raid Core (**4P HP ×12 / 12P HP ×36**; Unnerve ngăn toàn đội ăn Berry) | 106 | 110 | 90 | 154 | 90 | 130 | **680** | ×2: Bug, Ghost, Dark |
| 2 | #065 | **Alakazam** | Lv.75 | Psychic | Magic Guard | Phân Thân Hỗ Trợ Pha 2 (Triệu hồi 2 con ở mốc **70% HP**) | 55 | 50 | 45 | 135 | 95 | 120 | **500** | ×2: Bug, Ghost, Dark |

**Chi tiết Bộ Chiêu Thức & Vai Trò Chiến Thuật (Chuẩn `moves_database.json` & `02` Mục `WE-01`):**

| Pokémon (Lv) | Chiêu 1 | Chiêu 2 | Chiêu 3 | Chiêu 4 | Vai trò & Cách hóa giải |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Mewtwo** (Lv.80) | **Psystrike** (Psychic / Special, Pow 100, Acc 100%, PP 10) | **Aura Sphere** (Fighting / Special, Pow 80, Acc —, PP 20) | **Shadow Ball** (Ghost / Special, Pow 80, Acc 100%, PP 15) | **Calm Mind** (Psychic / Status, Pow —, Acc —, PP 20) | **Boss Raid 3 Pha chuẩn `02 WE-01`:** Pha 1 (**100%→70% HP** — Giáp Ức Chế giảm 40% sát thương Vật lý, dựng `Barrier` + `Calm Mind`; chặn setup bằng `Taunt`/`Snarl` và dồn Special Ghost/Dark); Pha 2 (**70%→35% HP** — Vỡ Giáp, dựng **8 Thanh Khiên Ngoại Cảm**, xóa buff toàn đội + triệu hồi 2 Phân thân `Alakazam` Lv.75, buộc phá trong 4 lượt tránh `Psystrike` toàn sân); Pha 3 (**35%→0% HP** — Cuồng Nộ bạo phát liên hoàn `Psystrike` + `Aura Sphere` + `Shadow Ball`). |
| **Alakazam** (Lv.75) | **Psychic** (Psychic / Special, Pow 90, Acc 100%, PP 10) | **Reflect** (Psychic / Status, Pow —, Acc —, PP 20) | **Light Screen** (Psychic / Status, Pow —, Acc —, PP 30) | **Recover** (Normal / Status, Pow —, Acc —, PP 5) | Dựng tường `Reflect`/`Light Screen` bảo vệ Mewtwo trong Pha 2 — cần dồn sát thương hạ gấp bằng đòn Physical Bug/Dark/Ghost! |

- **Hiệu ứng Nội tại trong trận:** **Unnerve**: Ngăn toàn đội Raid ăn Berry hồi máu; **Magic Guard**: Miễn nhiễm sát thương gián tiếp (Độc/Bỏng/Bẫy sân).
- **Phân tích Chiến thuật Tổ Đội 4P / Liên Minh 12P (`3×4P` — Tank / Support / DPS):**
  - **Tổ Đội Hỗ Trợ & Khống Chế:** Dùng **`#242 Blissey`** (`Light Screen` + hồi phục) hoặc **`#197 Umbreon`** (`Snarl` giảm SpA Boss + **`TM28 Taunt`** chặn đứng `Calm Mind` / `Barrier` ở Pha 1 và chặn màn chắn của Alakazam ở Pha 2!).
  - **Tổ Đội Phá Giáp Pha 1 & Phá Khiên Pha 2:** Pha 1 ưu tiên Special `Ghost`/`Dark` (`#094 Gengar`, `#658 Greninja`, `#887 Dragapult` dùng `Shadow Ball`/`Dark Pulse`); Pha 2–3 phối hợp thêm **`#212 Scizor`** (`X Scissor`/`U Turn`), **`#248 Tyranitar`** (`Crunch` miễn nhiễm `Psystrike`, cần bảo kê tránh `Aura Sphere`) và **`#979 Annihilape`** (`Rage Fist` miễn nhiễm `Aura Sphere` Fighting ×0!).
- **Phần thưởng chiến thắng (`WE-01` — Đồng bộ 100% `02` `WE-01` & `03` Phần 4):** `250× Mewtwo Raid Emblems`, `25.000 Pokédollar` (4P) / `35.000 Pokédollar` (12P), `15.000 Trainer EXP`, **`Ability Patch`**, **`Gold Bottle Cap`**, **`TM52 Nasty Plot`**, **`Genetic Core`** (đổi **Sách Truyền Chiêu #33 `Psystrike` / #8 `Aura Sphere`**), **Bản vẽ nâng cấp Tier III/IV Masterwork cho Bộ Psychic — *Bộ Tiên Tri Tinh Tú (Astral Seer Robes)*** (`Bonus_gear = 1.18x` PvE, tắt 100% chỉ số trong PvP Rank `WE-09` & GvG `WE-10`), và 1% cơ hội nhận Vé Tái Đấu Shiny Mewtwo sưu tầm.

#### 10.3C. Liên Kết Hai Co-op Raid Boss Kanto Khác (Chuẩn 4P `HP ×12` • Mở Rộng 12P `3×4P` `HP ×36` — Đồng bộ 100% `02`)

Hoàn thiện trục Endgame 4 Co-op Raid Boss toàn vùng Kanto bên cạnh `WE-01` (Mewtwo) và `WE-02` (Tam Đại Huyền Điểu), người chơi sau Hall of Fame mở khóa thêm 2 Boss Raid theo đúng chuẩn **4P Raid (`HP ×12`) • Mở rộng Liên Minh 12P (`3×4P`, `HP ×36`)** gắn trực tiếp với các địa danh biểu tượng của Cốt truyện:

| Mã Raid | Boss Chính & Hộ Vệ (Chuẩn `pokemon_roster.json` & `02` Mục `WE-03`/`WE-04`) | Địa Điểm & Lịch Trình (`02`) | Cơ Chế Chiến Đấu & Khắc Chế Trọng Tâm | Phần Thưởng Trang Phục Hệ & Vật Phẩm |
| :---: | :--- | :--- | :--- | :--- |
| **`WE-03`** | **`#094 Gengar`** **Lv.75** (`Ghost/Poison`, 60/65/60/130/75/110 — **BST 500**, `Cursed Body`, **4P HP ×12 / 12P HP ×36** + Mega Shadow Aura) & Hộ vệ **`#778 Mimikyu`** **Lv.70** (`Ghost/Fairy`, 55/90/80/50/105/96 — **BST 476**, `Disguise`) | **Pokémon Tower Đỉnh 7F (Lavender Town)** — Thứ 4 & Thứ 6 (`21:00–22:00`), yêu cầu `MQ-13` & đội ≥Lv.65 | Gengar không có `Levitate` → **`Earthquake`/`Earth Power` (`Ground` ×2)** và **`Psychic`/`Psystrike` (`Psychic` ×2)** xuyên thẳng vào DEF 60! Ở mốc 50% HP triệu hồi `Mimikyu` Lv.70 (phá lớp `Disguise`, cản `Trick Room`); ở mốc 25% HP niệm `Hypnosis` + `Destiny Bond` (toàn đội ngừng đánh 1 lượt hoặc chặn bằng **`TM28 Taunt`**). | `200× Spectral Raid Emblems`, `5× Gengarite Resonance Shard`, **`TM23 Shadow Ball`**, **`TM52 Nasty Plot`** & **Sách Truyền Chiêu #20 `Sludge Wave`**, Bản vẽ **Bộ Linh Mục U Ảnh (Ghost) & Bộ Giả Kim Độc Vụ (Poison)** *(tắt 100% PvP Rank & GvG)*. |
| **`WE-04`** | **`#149 Dragonite`** **Lv.78** (`Dragon/Flying`, 91/134/95/100/100/80 — **BST 600**, `Multiscale` [HA], **4P HP ×12 / 12P HP ×36**) & Hộ vệ **`#230 Kingdra`** **Lv.72** (`Water/Dragon`, 75/95/95/95/95/85 — **BST 540**, `Swift Swim`) | **Ngọn Hải Đăng Mũi Biển Cerulean (Bill's Lighthouse)** — Thứ 3 & Thứ 5 (`20:30–21:30`), yêu cầu `MQ-24` | Đầu mỗi Pha (100% / 60% / 25% HP) bật lá chắn `Multiscale` giảm 50% sát thương (phá bằng chiêu đa hit), sau đó dồn hỏa lực **`Ice` (×4 lên Dragonite!)** kèm Tank hệ **`Fairy`** (`Clefable`, `Sylveon`, `Gardevoir` — miễn nhiễm `Outrage` ×0!). Hạ sớm `Kingdra` Lv.72 nếu muốn phá Mưa giông vĩnh viễn (`Hurricane` Acc 100%). | `220× Tempest Dragon Emblems`, `2× Dragon Scale`, `Weakness Policy`, **`TM59 Draco Meteor`** & **Sách Truyền Chiêu #7 `Hurricane`**, Bản vẽ **Bộ Long Kỵ Hoàng Gia (Dragon) & Bộ Không Kỵ Trường Phong (Flying)** *(tắt 100% PvP Rank & GvG)*. |


---

#### 10.4. Sự Kiện Bí Ẩn Huyền Thoại `#151 Mew` (`RQ-08` → `MQ-32` & `RQ-10` — "Khởi Nguyên Của Mọi Loài")

- **Điều kiện Kích hoạt Chuẩn MMO (Đồng bộ 100% `02_quests_and_events.md` `MQ-32`/`RQ-08`/`RQ-10` & `06_pokedex_121_181.md` Mục Tổng quan):** Để tôn vinh giá trị khám phá của cả Kanto Pokédex lẫn Expansion Pokédex mà không khóa sau sự kiện ngoại tuyến, lộ trình tiếp cận **Thủy Tổ `#151 Mew`** nối tiếp 4 cột mốc rõ ràng:
  1. Đã thu phục hoặc hoàn thành trận chiến với `#150 Mewtwo` tại Cerulean Cave (`MQ-31`) và đọc đủ 4 trang Nhật ký nghiên cứu tại Pokémon Mansion (Cinnabar Island).
  2. **Mốc Mở Khóa `Old Sea Map` & Thu Phục Mew Canon (`RQ-08 Viện Sĩ Kanto` — 150/150 Kanto Pokédex `#001–#150`):** Nhận Bằng Chứng Nhận Viện Sĩ Kanto tại Celadon Condominiums 3F, **`Shiny Charm`**, **Bộ Áo Blouse Giáo Sư Kanto** *(1 trong 6 Bộ Đặc biệt Transmog + `+15%` Điểm Nghiên cứu)* VÀ nhận trực tiếp **`Old Sea Map` (Bản Đồ Biển Cổ)** từ Giáo sư Oak để kích hoạt ngay nhiệm vụ **`MQ-32`** tới Faraway Island thu phục **Thủy Tổ `#151 Mew Lv.30` chuẩn Canon**!
  3. **Mốc Trung Gian (`RQ-09 Đại Học Giả Đa Vùng` — 175/181 Expansion Pokédex):** Trao **`Master Ball #2`** (quả Master Ball cố định thứ 2 trong game), `2× Gold Bottle Cap`, `3× Ability Patch` và danh hiệu *Bách Khoa Sống Kanto*.
  4. **Mốc Tái Đấu Thử Thách Đỉnh Cao (`RQ-10 Giáo Sư Huyền Thoại` — 180/181 Expansion Pokédex [hoặc 181/181] + Thắng Trận Giao Hữu Danh Dự với Giáo sư Oak Lv.76–80):** Nhận **`Ấn Ký Tâm Giao Đảo Xa`** cùng **Lễ Phục Giáo Sư Huyền Thoại** *(1 trong 6 Bộ Đặc biệt — Ngoại hình Transmog + Đặc quyền Tài khoản PvE `+20%` Điểm Nghiên cứu, `-30%` phí Lab VIP, tắt 100% chỉ số PvP Rank `WE-09` & GvG `WE-10`)* để mở khóa **Chế độ Tái Đấu Thử Thách `Mew Scaled Lv.70`** (cam kết 4 IV 31) tại Faraway Island & Lễ Vinh Danh 181/181 Toàn Server! *(Đồng bộ 100% giữa `01`, `02` và `06` Mục Tổng quan.)*
- **Diễn biến Nhiệm vụ "Hải Trình Tới Faraway Island" (`MQ-32`):**
  - Ngay khi đạt mốc `RQ-08` (150/150 Kanto Pokédex), Giáo sư Oak gửi thư triệu tập tại Pallet Town, kết hợp dữ liệu từ Mr. Fuji và Blaine để phục chế và trao tấm hải đồ cổ **`Old Sea Map`**.
  - Mang `Old Sea Map` tới bến cảng Vermilion City lên con tàu đặc biệt tiến tới hòn đảo nhiệt đới biệt lập **Faraway Island** (mô phỏng hệ sinh thái rừng rậm nguyên sinh Guyana nơi các nhà khoa học từng phát hiện hóa thạch Mew).
  - **Cơ chế Giải đố Trò Chơi Trốn Tìm (Mew Hide-and-Seek):** Trong khu rừng hoa rực rỡ giữa đảo, chú `#151 Mew` tinh nghịch liên tục ẩn hiện trong các bụi cỏ phát ánh sáng hồng nhạt. Người chơi phải tắt `Running Shoes`, quan sát hướng cỏ lay và di chuyển nhẹ nhàng khép vòng vây để chạm mặt trực tiếp và bắt đầu trận đấu kỳ diệu!

#### SỰ KIỆN BÍ ẨN HUYỀN THOẠI (10.4 — `MQ-32`) — #151 MEW (FARAWAY ISLAND — CANON LV.30 `RQ-08` / TÁI ĐẤU THỬ THÁCH LV.70 `RQ-10`)

| STT | #ID | Pokémon | Lv | Hệ | Nội tại | Vật phẩm | HP | ATK | DEF | SpA | SpD | SPD | BST | Điểm yếu Hệ |
| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | #151 | **Mew** | Lv.30 (`RQ-08`) / Lv.70 (`RQ-10`) | Psychic | Synchronize | Không có (Capture Rate = 45 — Cam kết 4 chỉ số IV 31 ở Chế độ Tái Đấu Lv.70 `RQ-10`) | 100 | 100 | 100 | 100 | 100 | 100 | **600** | ×2: Bug, Ghost, Dark |

**Chi tiết Bộ Chiêu Thức & Vai Trò Chiến Thuật (Chuẩn `moves_database.json`):**

| Phiên bản | Chiêu 1 | Chiêu 2 | Chiêu 3 | Chiêu 4 | Vai trò & Cách hóa giải |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Canon Thu Phục Chính Thức** (`Lv.30` — mở bằng `Old Sea Map` từ **`RQ-08`** 150/150 Kanto Dex theo `02`) | **Psychic** (Psychic / Special, Pow 90, Acc 100%, PP 10) | **Transform** (Normal / Status, Pow —, Acc —, PP 10) | **Metronome** (Normal / Status, Pow —, Acc —, PP 10) | **Ancient Power** (Rock / Special, Pow 60, Acc 100%, PP 5) | Bản chuẩn nguyên tác Faraway Island: `Transform` sao chép hình dạng/bộ chiêu đối thủ, `Metronome` tung chiêu ngẫu nhiên đầy bất ngờ! |
| **Tái Đấu Thử Thách Endgame** (`Lv.70` — mở bằng `Ấn Ký Tâm Giao Đảo Xa` từ **`RQ-10`** 180/181 Dex + thắng GS. Oak — đồng bộ `02` & `06` Mục Tổng quan) | **Psychic** (Psychic / Special, Pow 90, Acc 100%, PP 10) | **Aura Sphere** (Fighting / Special, Pow 80, Acc —, PP 20) | **Ancient Power** (Rock / Special, Pow 60, Acc 100%, PP 5) | **Transform** (Normal / Status, Pow —, Acc —, PP 10) | Tổ tiên của mọi loài Pokémon (BST 600 cân đối hoàn hảo 100 ở cả 6 chỉ số!); bổ sung `Aura Sphere` (Fighting tất trúng) phủ ngược hệ Dark! |

- **Hiệu ứng Nội tại trong trận:** **Synchronize**: Truyền ngược Bỏng, Tê liệt hoặc Trúng độc sang kẻ gây ra (KHÔNG truyền ngược Ngủ!).
- **Phân tích Chiến thuật & Khắc hệ:** `Mew` thuần hệ **Psychic**, yếu **Bug, Ghost, Dark (×2)** và sở hữu Capture Rate khá thân thiện (`45`). Điểm đặc biệt thú vị nhất là nếu Mew dùng **`Transform`** biến thành Pokémon của bạn, hãy chủ động đưa ra một Pokémon có **Capture Rate cao** hoặc không có chiêu tự sát (`Explosion`/`Double-Edge`/`Take Down`) để Mew không tự làm mình ngất xỉu! Ưu tiên gây **Ngủ (`Sleep Powder`/`Spore`/`Hypnosis`)** kết hợp **`TM27 False Swipe`** và ném `Ultra Ball` / `Luxury Ball` / `Premier Ball`.
- **Phần thưởng chiến thắng (`MQ-32`):** Sở hữu **#151 Mew** (Pokémon duy nhất trong game có thể học **100% toàn bộ 60 Đĩa Kỹ Thuật chuẩn [`TM01` → `TM60`], 35 Sách Truyền Chiêu [*Move Tutor Scrolls*] và mọi chiêu thức liên kết của 8 Kỹ năng Địa hình Đồng hành `BFS-01` → `BFS-08`**!) + **`Gold Bottle Cap`** + **`3× Ability Patch`** + **`TM60 Moonblast`** + **Sách Truyền Chiêu #8 `Aura Sphere` & #26 `Metronome`** + **Bộ Lễ Phục Khởi Nguyên Mew** *(1 trong 6 Bộ Đặc biệt Transmog + 3× Huy Chương Raid 6★ Đa Hệ, tắt 100% chỉ số PvP Rank `WE-09` & GvG `WE-10`)* + Danh hiệu tối thượng **'Huyền Thoại Kanto (181/181 Expansion Pokédex)'**.


---

## PHẦN 4: LỘ TRÌNH MỞ RỘNG ĐA VÙNG (SEASON 2: JOHTO & SEASON 3: HOENN)

Hệ thống cốt truyện MMO được kiến trúc liền mạch theo mô hình **Mở rộng Theo Mùa (Seasonal Regional Expansions)**, giữ nguyên tài khoản, Pokédex Quốc gia, kho PC của Bill và tiến trình cộng đồng, đồng thời áp dụng cơ chế **Regional Roster Scaling** (khi sang vùng mới, người chơi được chọn Starter bản địa mới và mở khóa dần giới hạn Level đội hình Kanto cũ theo số Huy hiệu mới nhằm bảo toàn 100% trải nghiệm phiêu lưu nguyên tác!).

---

### 4.1. SEASON 2: VÙNG JOHTO — "BÓNG MA QUÁ KHỨ & TRUYỀN THUYẾT HAI NGỌN THÁP"

- **Dòng thời gian:** Diễn ra đúng **3 năm sau** sự kiện Kanto (kế thừa trực tiếp kết cục của Giovanni ở Chương 8 và sự rút lui của Archer từ Rocket Warehouse ở Chương 10).
- **Cửa ngõ kết nối Kanto ↔ Johto:**
  - Đường sắt cao tốc **Magnet Train** nối trực tiếp **Saffron City ↔ Goldenrod City** (mở khóa sau sự kiện Nhà máy Điện Kanto).
  - Tuyến phà biển hạng sang **S.S. Aqua** nối **Vermilion City ↔ Olivine City**.
  - Đường bộ phía Tây qua **Tohjo Falls** nối Route 27–26 với Indigo Plateau.
- **Khởi đầu New Bark Town:** Nhận 1 trong 3 Starter Johto từ Giáo sư Elm (`Chikorita` Grass, `Cyndaquil` Fire, `Totodile` Water); chạm trán kình địch bí ẩn **Silver** (mang bí mật thân phận là con trai ruột của Giovanni, kẻ ban đầu tin vào sức mạnh tàn nhẫn rồi dần thay đổi sau khi chứng kiến tình bạn của người chơi!).

#### Lộ trình Đầy đủ 8 Gym Vùng Johto
| STT | Thành phố | Thủ lĩnh (Gym Leader) | Hệ Chuyên Môn | Huy hiệu (Badge) | Cấp độ | Điểm nhấn Thiết kế & Chiến thuật |
| :---: | :--- | :--- | :--- | :--- | :---: | :--- |
| **1** | Violet City | **Falkner** | Flying (Bay) | Zephyr Badge | Lv. 9–13 | Mở đầu bằng thử thách Sprout Tower gần đó; Pidgeotto sớm dùng `Roost` |
| **2** | Azalea Town | **Bugsy** | Bug (Bọ) | Hive Badge | Lv. 15–17 | Át chủ bài `#123 Scyther` có `Technician` + `U-turn` cực sắc bén |
| **3** | Goldenrod City | **Whitney** | Normal (Thường) | Plain Badge | Lv. 17–19 | "Cơn ác mộng kinh điển" với `Miltank` *(dự kiến Season 2)* combo `Rollout` + `Milk Drink` *(dự kiến bổ sung ở Season 2)* + `Stomp` |
| **4** | Ecruteak City | **Morty** | Ghost (Ma) | Fog Badge | Lv. 21–25 | Sàn tối sập bẫy; `#094 Gengar` tốc độ cao dùng `Shadow Ball` + `Hypnosis` |
| **5** | Cianwood City | **Chuck** | Fighting (Giác Đấu) | Storm Badge | Lv. 29–31 | Giải đố đẩy đá chặn thác nước; `Primeape` và `#062 Poliwrath` dùng `Focus Punch` |
| **6** | Olivine City | **Jasmine** | Steel (Thép) | Mineral Badge | Lv. 30–35 | Nhiệm vụ chữa bệnh cho `Ampharos` trên Hải đăng trước khi đấu; át chủ bài **`#208 Steelix`** (DEF 200!) |
| **7** | Mahogany Town | **Pryce** | Ice (Băng) | Glacier Badge | Lv. 30–34 | Sàn trượt băng mê cung; phối hợp `Seel`, `Dewgong`, `Piloswine` |
| **8** | Blackthorn City | **Clair** | Dragon (Rồng) | Rising Badge | Lv. 38–41 | Em họ của Lance; át chủ bài **`#230 Kingdra`** (Water/Dragon chỉ yếu Dragon & Fairy!) + thử thách **Dragon's Den** |

#### Tuyến Cốt Truyện Phản Diện — Team Rocket Tái Lập (3 Năm Sau)
Dưới sự dẫn dắt của **Tứ Trụ Archer, Ariana, Proton và Petrel** (trở lại sau thất bại tại Quần đảo Sevii):
1. **Biến cố Slowpoke Well (Azalea Town):** Proton cầm đầu nhóm cắt đuôi Slowpoke đem bán trục lợi — người chơi hợp sức cùng nghệ nhân chế tạo bóng **Kurt** đập tan âm mưu.
2. **Sóng Radio Cưỡng Ép Tiến Hóa tại Lake of Rage (Mahogany Town):** Team Rocket xây căn cứ ngầm dưới cửa hàng lưu niệm, phát sóng tần số thấp cưỡng ép Magikarp tiến hóa thành **`#130 Gyarados Đỏ (Shiny Red Gyarados)`** hung hãn. Người chơi cùng **Nhà Vô Địch Lance** (lúc này Lance đã lên ngôi Champion chung Kanto–Johto!) phá hủy máy phát sóng dưới hầm.
3. **Cao trào Goldenrod Radio Tower (5 Tầng):** Toàn bộ bộ tứ **Petrel** (giả dạng Giám đốc Đài phát thanh), **Proton**, **Ariana** và **Archer** chiếm đóng Tháp Phát Thanh nhằm phát tín hiệu toàn lục địa kêu gọi **Giovanni** trở về lãnh đạo. Đánh bại Archer ở tầng đỉnh khiến giấc mơ phục hưng Team Rocket tan vỡ vĩnh viễn!

#### Truyền Thuyết Song Thần Ecruteak & Bộ Ba Thú Huyền Thoại
- **Thảm họa Tháp Cháy (Burned Tower):** Giải phóng bộ ba Thú Huyền Thoại du mục **Raikou** (`Electric`), **Entei** (`Fire`) và **Suicune** (`Water` — có chuỗi chạm trán riêng cùng nhà nghiên cứu Eusine).
- **Tháp Chuông (Bell Tower / Tin Tower) — Ho-Oh (`Fire / Flying`):** Thu thập **`Rainbow Wing`** và vượt 10 tầng mê cung nhảy cầu thang gỗ để diện kiến Phượng Hoàng Cầu Vồng **Ho-Oh** (Lv.45/70 Solo & Co-op Raid) — vị thần từng hồi sinh 3 Thú Huyền Thoại từ đống tro tàn 150 năm trước.
- **Quần Đảo Xoáy Nước (Whirl Islands) — Lugia (`Psychic / Flying`):** Thu thập **`Silver Wing`**, dùng `Surf`, `Whirlpool` và `Waterfall` vượt 4 hòn đảo bão tố xuống đáy hang thác nước ngầm diện kiến Hộ Vệ Đại Dương **Lugia** (Lv.45/70 Solo & Co-op Raid).

#### Đỉnh Cao Hậu Truyện Season 2 — 16 Huy Hiệu & Quyết Chiến Huyền Thoại RED trên Đỉnh Mt. Silver
- Sau khi đánh bại Liên minh Johto (Will, Koga vừa thăng chức từ Fuchsia Gym, Bruno, Karen hệ Dark, và Champion Lance), người chơi quay lại **Kanto phiên bản 3 năm sau** để chinh phục thêm 8 Huy hiệu nâng cấp — trong đó **Janine** (con gái Koga) tiếp quản Fuchsia Gym, Cinnabar Island vừa trải qua phun trào núi lửa khiến Blaine dời Gym sang Seafoam Islands, và đặc biệt **BLUE** nay đã trở thành **Thủ lĩnh Viridian Gym** chính thức đầy bản lĩnh!
- Khi thu đủ **16 Huy hiệu (8 Johto + 8 Kanto)**, Giáo sư Oak cấp phép tiến vào ngọn núi tuyết cấm địa **Mt. Silver**. Giữa cơn bão tuyết mù mịt trên đỉnh núi, **Huyền thoại RED** đứng lặng yên không một lời thoại, mở ra trận đấu Boss PvE đỉnh cao nhất lịch sử Season 2 (Lv.80–88):

| #ID | Pokémon | Hệ | HP | ATK | DEF | SpA | SpD | SPD | BST | Nội tại (Thường / Ẩn) | Đội Hình Huyền Thoại RED — Đỉnh Mt. Silver (Season 2 Endgame) |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- | :--- |
| #025 | **Pikachu** | Electric | 35 | 55 | 40 | 50 | 50 | 90 | **320** | Static, Lightning Rod (HA) | Át chủ bài biểu tượng Lv.88 của RED — cầm Light Ball nhân đôi ATK & SpA! |
| #131 | **Lapras** | Water / Ice | 130 | 85 | 80 | 85 | 95 | 60 | **535** | Water Absorb, Shell Armor, Hydration (HA) | Pháo đài Water/Ice chống bão tuyết trên Đỉnh Mt. Silver (bản HGSS) |
| #196 | **Espeon** | Psychic | 65 | 65 | 60 | 130 | 95 | 110 | **525** | Synchronize, Magic Bounce (HA) | Tốc chiến Psychic tốc độ cao SPD 110 / SpA 130 (bản GSC kinh điển) |
| #143 | **Snorlax** | Normal | 160 | 110 | 65 | 65 | 110 | 30 | **540** | Immunity, Thick Fat, Gluttony (HA) | Bức tường HP 160 / SpD 110 siêu bền bỉ |
| #003 | **Venusaur** | Grass / Poison | 80 | 82 | 83 | 100 | 100 | 80 | **525** | Overgrow, Chlorophyll (HA) | Starter Kanto tiến hóa cấp 3 — chủ lực Grass/Poison |
| #006 | **Charizard** | Fire / Flying | 78 | 84 | 78 | 109 | 85 | 100 | **534** | Blaze, Solar Power (HA) | Starter Kanto tiến hóa cấp 3 — chủ lực Fire/Flying |
| #009 | **Blastoise** | Water | 79 | 83 | 100 | 85 | 105 | 78 | **530** | Torrent, Rain Dish (HA) | Starter Kanto tiến hóa cấp 3 — chủ lực Water |

- **Tính năng MMO Season 2:** Mở khóa đầy đủ Pokédex Johto (#152–#251), chế tác **Apricorn Balls** (Heavy, Lure, Friend, Love, Moon, Fast, Level Ball), cơ chế húc cây **Headbutt**, đấu trường **Pokéathlon** 4 người và **Liên Minh Công Hội Kanto–Johto**.

---

### 4.2. SEASON 3: VÙNG HOENN — "XUNG ĐỘT LỤC ĐỊA & ĐẠI DƯƠNG"

- **Bối cảnh & Điểm nhấn Địa lý:** Vùng đảo nhiệt đới rộng lớn với hệ sinh thái đa dạng nhất từ trước tới nay: rừng mưa nhiệt đới Fortree City (nhà trên cây), sa mạc bão cát Route 111 (cần `Go-Goggles`), ngọn núi lửa hoạt động Mt. Chimney (cáp treo), đại dương sâu thẳm **mở rộng quy mô ứng dụng kỹ năng lặn biển `BFS-08 Dive`** (đã mở khóa từ Kanto/Sevii) để khám phá mạng lưới rãnh san hô & hang đáy biển nhiệt đới quy mô lớn, và thành phố kỳ quan Sootopolis nằm gọn trong miệng núi lửa ngập nước.
- **Khởi đầu Littleroot Town:** Giải cứu Giáo sư Birch khỏi Pokémon hoang dã để chọn 1 trong 3 Starter Hoenn (`Treecko` Grass, `Torchic` Fire, `Mudkip` Water); đồng hành và cạnh tranh cùng kình địch **Brendan / May** và cậu bé ốm yếu dần trở nên mạnh mẽ **Wally** (sở hữu **`#282 Gardevoir`** đã có sẵn trong `pokemon_roster.json`!).

#### Lộ trình Đầy đủ 8 Gym Vùng Hoenn
| STT | Thành phố | Thủ lĩnh (Gym Leader) | Hệ Chuyên Môn | Huy hiệu (Badge) | Điểm nhấn Thiết kế & Chiến thuật |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **1** | Rustboro City | **Roxanne** | Rock (Đá) | Stone Badge | Giới thiệu bài học khắc hệ sớm với `Geodude` & `Nosepass` (`Rock Tomb`) |
| **2** | Dewford Town | **Brawly** | Fighting (Giác Đấu) | Knuckle Badge | Gym tối dần sáng lên sau mỗi trận thắng; `Makuhita` dùng `Bulk Up` |
| **3** | Mauville City | **Wattson** | Electric (Điện) | Dynamo Badge | Mê cung hàng rào điện công tắc sàn; `Magneton` & `Manectric` (`Shock Wave`) |
| **4** | Lavaridge Town | **Flannery** | Fire (Lửa) | Heat Badge | Mê cung suối nước nóng và hố cát sụt; `Torkoal` combo `Sunny Day` + `Overheat` |
| **5** | Petalburg City | **Norman** | Normal (Thường) | Balance Badge | **Cha ruột nhân vật chính Hoenn!** 4 phòng chiến thuật; `Slaking` *(dự kiến Season 3, BST 670, nội tại `Truant` — dự kiến bổ sung ở Season 3)* |
| **6** | Fortree City | **Winona** | Flying (Bay) | Feather Badge | Cửa xoay thanh gỗ; `Altaria` dùng `Dragon Dance` + `Earthquake` |
| **7** | Mossdeep City | **Tate & Liza** | Psychic (Tâm Linh) | Mind Badge | **Trận Đấu Đôi (Double Battle 2v2) biểu tượng!** Bộ đôi `Solrock` & `Lunatone` phối hợp `Calm Mind` + `Sunny Day` |
| **8** | Sootopolis City | **Wallace / Juan** | Water (Nước) | Rain Badge | Mê cung mặt băng nứt buộc đi đúng từng ô duy nhất; át chủ bài `Milotic` / `#230 Kingdra` |

#### Cuộc Chiến Hai Phe Ý Thức Hệ: Team Magma vs. Team Aqua
Khác với Team Rocket thuần túy trục lợi tội phạm ở Kanto–Johto, xung đột tại Hoenn xoay quanh **hai tổ chức cực đoan về sinh thái** (trong bản MMO kết hợp chuẩn *Emerald*, người chơi đồng thời ngăn chặn cả hai phe):
- **Team Magma (Thủ lĩnh Maxie, Phó chỉ huy Tabitha & Courtney):** Tin rằng mở rộng đất liền sẽ giúp nhân loại và Pokémon phát triển hưng thịnh. Chúng đánh cắp thiên thạch trên Mt. Chimney, cướp tàu ngầm và dùng **Red Orb** đánh thức Cổ Thần Lục Địa **Groudon** (`Ground` — Nội tại **`Drought`** thiêu đốt nắng gắt).
- **Team Aqua (Thủ lĩnh Archie, Phó chỉ huy Matt & Shelly):** Tin rằng đại dương là cội nguồn sự sống và muốn nhấn chìm bớt đất liền. Chúng tấn công Viện Thời tiết (Weather Institute), đột kích Seafloor Cavern dưới đáy biển và dùng **Blue Orb** đánh thức Cổ Thần Đại Dương **Kyogre** (`Water` — Nội tại **`Drizzle`** triệu hồi đại hồng thủy).
- **Sự kiện Khủng hoảng Thế giới MMO ("Thảm Họa Khí Hậu Hoenn"):** Khi cả Kyogre và Groudon thức tỉnh chạm trán ngay giữa lòng thành phố Sootopolis, toàn bộ các Kênh vùng Hoenn chuyển sang trạng thái **Khí hậu Hỗn loạn luân phiên Nắng cháy cực đoan và Bão mưa sấm chớp** theo từng phút! Người chơi phải giải mã phong ấn cổ đại, leo lên ngọn tháp đổ nát **Sky Pillar** (giải đố đi xe đạp **Mach Bike** tốc độ cao qua sàn đá nứt!) để triệu hồi Vị Thần Bầu Trời **Rayquaza** (`Dragon / Flying` — Nội tại `Air Lock` *(dự kiến bổ sung ở Season 3)*). Cắt cảnh Rayquaza xé toạc tầng mây giáng xuống Sootopolis gầm vang chấm dứt cuộc chiến Đất–Biển là một trong những trường đoạn sử thi hùng tráng nhất toàn game!

#### Liên Minh Hoenn & Nội Dung Endgame Season 3
- **Liên minh Ever Grande City:** Chinh phục Tứ Đại Thiên Vương **Sidney** (Dark — có `#359 Absol`), **Phoebe** (Ghost), **Glacia** (Ice), **Drake** (Dragon) và **Nhà Vô Địch Steven Stone** (chuyên gia hệ Steel với át chủ bài **`#376 Metagross`** — BST 600 đã được đồng bộ sẵn trong `pokemon_roster.json`!) hoặc **Wallace**.
- **Battle Frontier (Đảo Thử Thách 7 Đấu Trường):** Hệ thống Endgame PvE/PvP chiến thuật sâu sắc bậc nhất MMO gồm 7 cơ sở độc lập: *Battle Tower, Battle Dome (Giải đấu Loại trực tiếp), Battle Palace (AI tự đánh theo Nature), Battle Arena (3 lượt phân định), Battle Factory (Thuê Pokémon ngẫu nhiên), Battle Pike (Mê cung phòng may rủi)* và *Battle Pyramid (Sinh tồn trong bóng tối)*!
- **Huyền thoại Endgame Hoenn:**
  - **Chuỗi giải mã Chữ nổi Braille Tam Thần Cổ Đại (Regirock, Regice, Registeel)** tại Sealed Chamber (yêu cầu mang `Relicanth` và `Wailord` trong đội).
  - **Bộ đôi Lati@s (Latias & Latios)** du mục toàn bản đồ Hoenn + hòn đảo bí mật Southern Island.
  - **Delta Episode (Hậu truyện Khủng hoảng Thiên thạch — Co-op Raid):** Phối hợp cùng Steven Stone và cô gái bí ẩn Zinnia cưỡi **Rayquaza** bay ra tầng khí quyển phá hủy thiên thạch khổng lồ và chạm trán Pokémon ngoài hành tinh **Deoxys** (4 Hình thái Normal / Attack / Defense / Speed)!

#### Pokémon Biểu Tượng Season 3 Hoenn Đã Đồng Bộ Trong Hệ Thống (`pokemon_roster.json`)

| #ID | Pokémon | Hệ | HP | ATK | DEF | SpA | SpD | SPD | BST | Nội tại (Thường / Ẩn) | Biểu Tượng Season 3 Hoenn (Đã đồng bộ sẵn trong pokemon_roster.json) |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- | :--- |
| #282 | **Gardevoir** | Psychic / Fairy | 68 | 65 | 65 | 125 | 115 | 80 | **518** | Synchronize, Trace, Telepathy (HA) | Át chủ bài hệ Psychic/Fairy của Kình địch Wally (Season 3 Hoenn) |
| #359 | **Absol** | Dark | 65 | 130 | 60 | 75 | 60 | 75 | **465** | Pressure, Super Luck, Justified (HA) | Chủ lực hệ Dark ATK 130 của Thiên Vương 1 Sidney (Liên minh Hoenn) |
| #376 | **Metagross** | Steel / Psychic | 80 | 135 | 130 | 95 | 90 | 70 | **600** | Clear Body, Light Metal (HA) | Át chủ bài Bán Huyền Thoại BST 600 của Nhà Vô Địch Steven Stone! |
