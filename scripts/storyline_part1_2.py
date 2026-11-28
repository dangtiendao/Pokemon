"""Part 1 (World Overview & MMO Architecture) and Part 2 (Core Character Dossiers)."""

from __future__ import annotations

from storyline_lib import CanonicalDB


def build_header_and_part1(db: CanonicalDB) -> str:
    type_chart = db.render_type_chart_18()
    return f"""# 01. CỐT TRUYỆN NGUYÊN TÁC KANTO & LỘ TRÌNH MỞ RỘNG ĐA VÙNG (CANON STORYLINE & MMO NARRATIVE ARCHITECTURE)

> **Tài liệu Thiết kế Chính thức (Game Design Document — Narrative & Progression Pillar)**
> - **Phạm vi:** Vùng **Kanto** (bám sát nguyên tác *Pokémon FireRed / LeafGreen*, tích hợp chiều sâu cảm xúc từ *Pokémon Anime / Origins / Generations* và kiến trúc **MMO Online**) cùng đề cương mở rộng **Season 2 (Johto)** và **Season 3 (Hoenn)**.
> - **Nguồn dữ liệu chuẩn xác 100% (Single Source of Truth):** Toàn bộ chỉ số gốc (`HP / ATK / DEF / SpA / SpD / SPD / BST`), Hệ (18 hệ hiện đại), Nội tại (Abilities), Chiêu thức (`Power / Accuracy / PP / Category`) và Ma trận Khắc hệ `18×18` đều được đồng bộ tuyệt đối từ bộ dữ liệu chuẩn trong `docs/plan/data/` (`pokemon_roster.json` — 181 Pokémon, `moves_database.json` — 551 Chiêu thức, `abilities_database.json` — 109 Nội tại, `types_18.json` — 18 Hệ).
> - **Quy ước ngôn ngữ:** Trình bày bằng tiếng Việt giàu chi tiết thiết kế game; giữ nguyên tên chuẩn tiếng Anh cho Pokémon, Hệ, Chiêu thức, Nội tại kèm Việt hóa trực quan để cả đội ngũ lập trình lẫn người chơi đều dễ dàng tra cứu.

---

## MỤC LỤC TỔNG THỂ

1. **Phần 1: Tổng quan Thế giới & Bối cảnh MMO Online** (Bản đồ Kanto, Phân cấp Level, Chia Kênh & Phasing, Thời tiết Động, Chu kỳ Ngày/Đêm, Tích hợp Người chơi Online, Ma trận 18 Hệ chuẩn)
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
   - Chương 10: Hậu truyện — Quần đảo Sevii (7 Đảo & 21 Tiến hóa Liên thế hệ), 3 Chim Huyền Thoại, Hang Cerulean Mewtwo (Solo & Co-op Raid) và Bí ẩn Mew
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
    Cerulean -->|Tây Bắc: Surf Endgame| CeruleanCave["Cerulean Cave (Boss Mewtwo Lv.70-80)"]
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
| **Tier 4** | Chương 4 | Diglett's Cave, Route 9, Route 10, Rock Tunnel, Lavender Town, Route 8, Route 7, Celadon City, Rocket Hideout | Lv. 15–26 | HM01 Cut & HM05 Flash (khuyến nghị) | PvE Open + Hideout Instance | Diglett, Dugtrio (Lv.29 hiếm), Voltorb, Machop, Onix, Geodude, Growlithe, Vulpix, Eevee (quà tặng) |
| **Tier 5** | Chương 5 | Pokémon Tower (1F–7F), Route 12–15, Route 16–18 (Cycling Road), Fuchsia City, Safari Zone | Lv. 20–33 | Silph Scope & Poké Flute | Story Dungeon + Safari Instance | Gastly, Haunter, Cubone, Snorlax (Lv.30 Boss tĩnh), Doduo, Venonat, Chansey, Tauros, Kangaskhan, Scyther, Pinsir, Dratini |
| **Tier 6** | Chương 6 | Saffron City, Fighting Dojo, Silph Co. (11 Tầng) | Lv. 25–41 | Tea / Đồ uống mở cổng Saffron | World Event Hub + 11F Raid/Solo Instance | Hitmonlee / Hitmonchan (chọn 1), Lapras (Lv.25 quà tặng), Porygon (đổi xu Celadon) |
| **Tier 7** | Chương 7 | Route 19–21, Seafoam Islands (B1F–B4F), Cinnabar Island, Pokémon Mansion (1F–B1F) | Lv. 28–45 | Soul Badge + HM03 Surf + HM04 Strength | Open Sea PvE + Mansion Puzzle | Tentacool, Tentacruel, Seel, Dewgong, Shellder, Slowpoke, Ponyta, Growlithe, Vulpix, Koffing, Grimer, Magmar, Tangela, Articuno (Lv.50) |
| **Tier 8** | Chương 8 | Viridian Gym, Power Plant (Route 10 Surf) | Lv. 30–50 | 7 Huy hiệu Kanto + HM03 Surf | Boss Instance + Optional Legendary Dungeon | Pikachu, Magnemite, Magneton, Voltorb, Electrode, Electabuzz, Zapdos (Lv.50) |
| **Tier 9** | Chương 9 | Route 22 (Cuối), Route 23, Victory Road (1F–3F), Indigo Plateau | Lv. 40–63 | 8 Huy hiệu Kanto + HM04 Strength | Gauntlet Instance (Liên minh) | Machoke, Graveler, Onix, Marowak, Primeape, Golbat, Arbok, Venomoth |
| **Tier 10** | Chương 10 | Quần đảo Sevii (One–Seven Island), Mt. Ember, Icefall Cave, Rocket Warehouse, Cerulean Cave, Faraway Island | Lv. 45–80 | Hall of Fame + National Pokédex (≥60 loài) | Endgame Open + Solo & 4-Player Co-op Raids | Moltres (Lv.50), Ditto, Chansey, Alakazam, Rhydon, Gengar, 21 Tiến hóa Liên thế hệ, Mewtwo (Lv.70 Solo / Lv.80 Raid), Mew (Lv.30/50 Event) |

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
     - **Người canh hang Cerulean Cave** chỉ rời đi khi người chơi hoàn tất Hall of Fame và khôi phục Cỗ máy Mạng lưới Ruby–Sapphire ở Quần đảo Sevii.
4. **Lớp Phụ Bản Riêng & Tổ Đội (Solo / Co-op Instance Layer):**
   - **Solo Canon Instance:** Toàn bộ 8 trận tranh Huy hiệu Gym, các trận đấu với Blue, 3 trận Boss Giovanni, Liên minh Indigo Plateau 5 trận liên tiếp, trận giải thoát Marowak và trận bắt Huyền thoại chuẩn nguyên tác (Articuno, Zapdos, Moltres, Mewtwo, Mew) chạy trong phụ bản cá nhân để bảo toàn 100% cảm xúc cốt truyện.
   - **Co-op Raid Instance (2–4 Người chơi):** Tòa tháp Silph Co. (chế độ Giải cứu Đồng đội), Rocket Warehouse (Sevii), và Đấu trường Raid Hàng tuần (3 Chim Huyền Thoại & Mewtwo Awakened Lv.80) cho phép tổ đội phối hợp theo lượt đồng bộ (Simultaneous Turn Raid).

---

### 1.3. Hệ thống Thời Tiết Động (Dynamic Weather) & Chu Kỳ Ngày/Đêm (Day/Night Cycle)

#### A. Chu kỳ Ngày/Đêm chuẩn MMO (1 Ngày Game = 2 Giờ Thực)

Để người chơi ở mọi khung giờ sinh hoạt đều có thể bắt Pokémon đặc thù ban đêm hoặc kích hoạt tiến hóa theo thời gian, đồng hồ thế giới Kanto chạy theo tỷ lệ **12× thời gian thực** (12 chu kỳ Ngày/Đêm hoàn chỉnh trong 24 giờ thực):

| Khung giờ trong Game | Thời lượng thực | Tác động Thị giác & Âm thanh | Tác động Gameplay & Sinh thái Kanto |
| :--- | :---: | :--- | :--- |
| **Bình minh (Morning: 05:00–09:59)** | 25 phút | Ánh nắng vàng nhạt, sương mai nhẹ, nhạc nền trong trẻo | Tăng tỷ lệ xuất hiện Pokémon hệ Bug, Flying, Grass (Caterpie, Pidgey, Oddish, Bellsprout); kích hoạt NPC tập thể dục & thương nhân sớm |
| **Ban ngày (Day: 10:00–17:59)** | 40 phút | Ánh sáng rõ nét, bóng đổ chuẩn, tầm nhìn tối đa | Xuất hiện nhóm ưa nắng (Growlithe, Ponyta, Doduo, Mankey, Abra); đủ điều kiện tiến hóa **Espeon** (`Friendship ≥ 160`, Ban ngày — mở từ Chương 10) và Chansey |
| **Hoàng hôn (Dusk: 18:00–19:59)** | 10 phút | Bầu trời cam tím đặc trưng, đèn đường bắt đầu sáng | Cửa sổ vàng săn Pokémon hiếm chuyển giao (Vulpix, Eevee hoang dã sự kiện, Scyther/Pinsir trong Safari Zone) |
| **Ban đêm (Night: 20:00–04:59)** | 45 phút | Đèn đô thị, đèn Pokémon Center và ánh trăng chiếu sáng bản đồ | Tăng mạnh tỷ lệ xuất hiện hệ Ghost, Poison, Dark, Fairy (Gastly, Haunter, Zubat, Meowth, Poliwag, Clefairy); mở sự kiện **Vũ điệu Clefairy dưới trăng tại Mt. Moon Square**; đủ điều kiện tiến hóa **Umbreon** (`Friendship ≥ 160`, Ban đêm — mở từ Chương 10); tăng tỷ lệ bắt của **Dusk Ball** |

#### B. Hệ thống Trạng Thái Nền & 6 Thời Tiết Động trên Toàn Kanto (Tổng 7 Trạng Thái)

Thời tiết thay đổi theo từng vùng khí hậu mỗi **30 phút thực** (có bản tin dự báo thời tiết tại TV trong Pokémon Center và bảng HUD), đồng thời kế thừa trực tiếp vào trận chiến PvE ngoài trời:

| Trạng thái Thời tiết | Vùng Kanto thường gặp | Tác động Chiến đấu Trực tiếp | Nội tại Tương tác (Chuẩn `abilities_database.json`) | Biến động Sinh thái |
| :--- | :--- | :--- | :--- | :--- |
| **Quang đãng (Clear)** | Toàn Kanto (trạng thái nền) | Không biến đổi sát thương hệ | Hoạt động bình thường | Tỷ lệ xuất hiện chuẩn theo bảng khu vực |
| **Nắng gắt (Harsh Sunlight)** | Cinnabar Island, Mt. Ember, Route 7–8, Celadon | Chiêu **Fire** ×1.5 sát thương; chiêu **Water** ×0.5 sát thương; `Solar Beam` không cần nạp lượt; `Synthesis` và `Moonlight` hồi 2/3 HP | **Chlorophyll** (×2 SPD), **Solar Power** (×1.5 SpA, mất 1/8 HP/lượt), **Leaf Guard** (miễn trạng thái), **Dry Skin** (mất 1/8 HP/lượt), **Drought** (triệu hồi), **Cloud Nine** (vô hiệu hóa) | Tăng mạnh Pokémon hệ Fire và Grass (Growlithe, Vulpix, Ponyta, Tangela, Bulbasaur-Swarm) |
| **Mưa rào (Rain)** | Cerulean City, Route 12–15, Route 19–21, Four Island | Chiêu **Water** ×1.5 sát thương; chiêu **Fire** ×0.5 sát thương; `Thunder` và `Hurricane` đạt độ chính xác 100%; `Solar Beam` giảm còn 50% sức mạnh | **Swift Swim** (×2 SPD), **Rain Dish** (hồi 1/16 HP/lượt), **Dry Skin** (hồi 1/8 HP/lượt), **Hydration** (tự giải trạng thái), **Drizzle** (triệu hồi) | Tăng tỷ lệ hệ Water và Electric (Poliwag, Psyduck, Staryu, Lapras hiếm, Dratini) |
| **Giông sét (Thunderstorm)** | Power Plant, Route 10, Vermilion Harbor | Áp dụng đầy đủ hiệu ứng **Rain**, đồng thời tăng 20% tỷ lệ rơi mảnh **Thunder Stone** khi đánh bại Pokémon hoang dã hệ Electric | Tương tác như **Rain**; tăng tỷ lệ kích hoạt spawn Electric hiếm | Tăng mạnh Pikachu, Magnemite, Magneton, Voltorb, Electabuzz |
| **Bão cát (Sandstorm)** | Rock Tunnel ngoại vi, Victory Road, Mt. Ember chân núi, Sevault Canyon | Tăng 1.5× SpD cho Pokémon hệ **Rock**; gây sát thương 1/16 HP tối đa mỗi lượt cho mọi hệ trừ **Rock, Ground, Steel** | **Sand Veil** (×1.25 Né tránh), **Sand Rush** (×2 SPD), **Sand Force** (×1.3 Rock/Ground/Steel), **Overcoat** (miễn sát thương), **Sand Stream** (triệu hồi) | Tăng tỷ lệ Sandshrew, Diglett, Geodude, Onix, Rhyhorn, Cubone |
| **Mưa đá / Tuyết (Hail / Snow)** | Seafoam Islands, Icefall Cave (Four Island), Đỉnh Mt. Silver (Season 2) | Gây sát thương 1/16 HP tối đa mỗi lượt cho mọi hệ trừ **Ice**; chiêu `Blizzard` đạt độ chính xác 100%; cho phép kích hoạt `Aurora Veil` | **Snow Cloak** (×1.25 Né tránh), **Ice Body** (hồi 1/16 HP/lượt), **Overcoat** (miễn sát thương) | Tăng tỷ lệ Seel, Dewgong, Shellder, Jynx, Sneasel (Season 2) |
| **Sương mù dày (Heavy Fog)** | Lavender Town, Route 12 đêm, Berry Forest | Tăng bầu không khí huyền bí ngoài bản đồ; trong trận chiến hoang dã giảm nhẹ tầm nhìn hiệu ứng môi trường và tăng 15% tỷ lệ gặp Pokémon ẩn (Hidden Ability) | **Keen Eye** (chống giảm độ chính xác), **No Guard** (trúng 100%) | Tăng tỷ lệ Gastly, Haunter, Drowzee, Hypno, Venonat, Abra |

---

### 1.4. Tích hợp Người Chơi Online vào Cốt Truyện Nguyên Tác (MMO Canon Integration)

Thách thức lớn nhất khi chuyển thể cốt truyện kinh điển của *FireRed / LeafGreen* thành MMO Online là cân bằng giữa **Trải nghiệm Anh hùng Độc tôn** (chính bạn là người hạ Giovanni và trở thành Nhà Vô Địch) với **Cộng đồng Hàng nghìn Người chơi**. Trò chơi giải quyết triệt để qua 4 trụ cột thiết kế:

1. **Khung Bối cảnh "Khóa Nghiên Cứu Pokédex Kanto" (Oak's Kanto Fellowship):**
   - Trong thế giới MMO, Giáo sư Oak không chỉ gửi gắm kỳ vọng vào một người mà mở chương trình tuyển chọn các Huấn luyện viên trẻ xuất sắc nhất vùng Kanto. Trong **Solo Story Phasing**, *chính nhân vật của bạn* là người hàng xóm khởi hành cùng Blue tại Pallet Town, trực tiếp phá án Team Rocket, giải thoát linh hồn Marowak và chạm tay vào cúp Indigo Plateau.
   - Ở **Open World**, các người chơi khác được định danh là những **Huấn luyện viên Đồng khóa (Fellow Trainers)** cùng tham gia hành trình thu thập 8 Huy hiệu và nghiên cứu Pokédex, giúp thế giới Kanto sống động như trong Anime mà không phá vỡ tính chân thực của mạch truyện cá nhân.
2. **Chiều sâu Cảm xúc Anime / Origins kết hợp Chuẩn mực FRLG:**
   - Giữ 100% khung sự kiện, bản đồ, giải đố, đội hình và thứ tự 8 Gym của *FireRed / LeafGreen*.
   - Bổ sung các đoạn cắt cảnh giàu chiều sâu tâm lý: sự ăn năn thầm lặng của **Mr. Fuji** khi nhìn thấy hậu quả từ dự án nhân bản Mewtwo; nỗi cô đơn của **Cubone** mất mẹ tại Lavender Town; lòng tự tôn và sự trưởng thành dần của **Blue** từ kẻ kiêu ngạo thành đối thủ biết tôn trọng Pokémon; và màn thức tỉnh danh dự hiếm hoi của **Giovanni** khi thua tâm phục khẩu phục tại Viridian Gym.
3. **Sự kiện Thế giới Cộng đồng (Dynamic World Events gắn liền Cốt truyện):**
   - **Team Rocket Raid Invasions:** Định kỳ mỗi 4 giờ tại Cerulean, Celadon hoặc Saffron, các đội quân Rocket Grunt do 1 trong 4 Chỉ huy (Proton, Petrel, Ariana, Archer) dẫn đầu đổ bộ; người chơi cùng Kênh hợp lực đánh đuổi để nhận Xu Rocket, TM và vật phẩm tiến hóa.
   - **Silph Co. Defense Co-op:** Sau khi hoàn thành Chương 6, người chơi có thể lập đội 4 người tham gia chế độ mô phỏng bảo vệ Tòa tháp Silph Co. trước đợt phản công của Team Rocket.
   - **Endgame Legendary Raids (Chương 10):** 3 Chim Huyền Thoại và Mewtwo đều có 2 phiên bản: **Solo Canon Capture** (1 lần duy nhất mỗi tài khoản để bắt sở hữu theo cốt truyện) và **Weekly Co-op Raid 4 Người** (lặp lại hàng tuần để săn tài nguyên nuôi chỉ số IV/EV, Ability Patch và trang phục độc quyền).
4. **Bảng Tra Cứu Ma Trận 18 Hệ Chuẩn (`types_18.json` — Hệ Thống Chiến Đấu Cốt Lõi):**

Toàn bộ các phân tích khắc hệ trong Chương 0 đến Chương 10 tuân thủ nghiêm ngặt ma trận 18 hệ dưới đây (trích xuất trực tiếp 100% từ `docs/plan/data/types_18.json`):

{type_chart}

---
"""


def build_part2_characters(db: CanonicalDB) -> str:
    # Rocket Executives iconic Kanto/Sevii showcase teams (100% canonical JSON Pokemon)
    rocket_showcase = db.render_pokemon_table(
        [
            ("persian", "Thú cưng biểu tượng bên cạnh Thủ lĩnh Giovanni (Anime & Canon Lore)"),
            ("rhydon", "Át chủ bài Viridian Gym của Giovanni — bức tường phòng thủ hệ Ground/Rock"),
            ("nidoking", "Chủ lực tấn công đa hệ của Giovanni tại Viridian Gym"),
            ("crobat", "Át chủ bài tốc độ SPD 130 của Phó thủ lĩnh Archer (mở khóa tại Sevii)"),
            ("vileplume", "Chủ lực kiểm soát trạng thái của Nữ chỉ huy Ariana"),
            ("golbat", "Pokémon tiên phong tàn bạo của Chỉ huy Proton tại Mt. Moon & Lavender"),
            ("weezing", "Chủ lực bẫy nổ & độc khí của Bậc thầy cải trang Petrel"),
        ],
        extra_col_header="Mối liên hệ Team Rocket",
    )

    return f"""## PHẦN 2: HỒ SƠ NHÂN VẬT CỐT LÕI (CORE CHARACTER DOSSIERS)

### 2.1. Giáo sư Samuel Oak (Professor Oak — Nhà Nghiên Cứu Huyền Thoại)
- **Vai trò Cốt truyện:** Người trao Starter đầu tiên cho Player và Blue, người phát minh thiết bị **Pokédex** và là cố vấn tối cao theo dõi hành trình của người chơi từ Pallet Town đến Đại sảnh Danh vọng Indigo Plateau.
- **Tiểu sử & Chiều sâu Tâm lý:** Thời trẻ, Giáo sư Oak từng là một Huấn luyện viên thiên tài và là đối thủ truyền kiếp của Thiên Vương Agatha. Khi tuổi cao, ông chuyển hướng sang nghiên cứu mối liên kết sinh học và cảm xúc giữa con người với Pokémon. Ước mơ lớn nhất đời ông là hoàn thiện cuốn bách khoa toàn thư sống về mọi loài Pokémon trên lục địa Kanto và thế giới. Ông vừa yêu thương cháu trai Blue, vừa nghiêm khắc khi thấy Blue quá chú trọng sức mạnh mà quên đi tình cảm với Pokémon.
- **Vai trò Hệ thống MMO:**
  - Giao nhiệm vụ Chương 0 (chọn Starter, giao Oak's Parcel) và kích hoạt **National Pokédex** ở Chương 10 khi người chơi thu thập đủ 60 loài.
  - Chuỗi Trợ lý (Oak's Aides) đặt rải rác khắp Kanto trao thưởng theo mốc số loài đã bắt: 10 loài (**HM05 `Flash`** tại Route 2), 20 loài (**Itemfinder** tại Route 11), 30 loài (**Exp. Share** tại Route 15), 40 loài (**Amulet Coin** tại Route 16), 50 loài (**Everstone** tại Route 10).
  - Kích hoạt chuỗi sự kiện Huyền thoại **#151 Mew** khi người chơi hoàn thành mốc Nghiên cứu Pokédex 150 loài Kanto.
- **Câu thoại đặc trưng:** *"Thế giới này là ngôi nhà của những sinh vật kỳ diệu gọi là Pokémon. Để hoàn thành giấc mơ Pokédex của ta, hãy bước ra ngoài kia, chiến đấu bằng niềm tin và lắng nghe trái tim của những người bạn đồng hành!"*

### 2.2. Nhân Vật Chính — Player (Hình mẫu Red / Leaf)
- **Vai trò Cốt truyện:** Huấn luyện viên trẻ khởi hành từ Pallet Town, người mang lại hy vọng cho vùng Kanto khi lần lượt phá tan âm mưu của Team Rocket, xoa dịu bi kịch tại Lavender Town, vượt qua kình địch Blue để lên ngôi Nhà Vô Địch Liên minh Indigo và khám phá bí mật nguồn gốc Mewtwo.
- **Tiểu sử & Thiết kế MMO:**
  - Kế thừa tinh thần ít nói nhưng hành động quyết đoán của **Red** và sự nhạy bén, ấm áp của **Leaf** trong *FireRed / LeafGreen*.
  - Trong MMO, người chơi tùy chỉnh diện mạo, trang phục (bao gồm bộ trang phục huyền thoại Red/Leaf mở khóa khi hoàn thành Hall of Fame), chọn Pokémon đồng hành đi cạnh ngoài bản đồ, và tích lũy **Điểm Danh Tiếng Kanto (Kanto Reputation)** thông qua nhiệm vụ chính tuyến, giải cứu NPC và bảng xếp hạng PvP/PvE.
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

{rocket_showcase}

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
- **Phần thưởng & Vai trò Hệ thống MMO:** Để đền đáp công ơn cứu cả vùng Kanto khỏi thảm họa độc quyền `Master Ball`, Chủ tịch trao tận tay Player nguyên mẫu **`Master Ball`** duy nhất (tỷ lệ bắt thành công 100%) và mở khóa **Cửa hàng Công nghệ Silph Co.** (cung cấp các bóng chuyên dụng cao cấp và vật phẩm tiến hóa công nghệ ở Chương 10).

---
"""
