"""Chapters 0 to 5 of the Kanto Canon Storyline (Pallet Town -> Fuchsia City)."""

from __future__ import annotations

from storyline_lib import CanonicalDB


def build_chapters_0_to_5(db: CanonicalDB) -> str:
    parts: list[str] = ["## PHẦN 3: CHI TIẾT CỐT TRUYỆN TỪNG CHƯƠNG (CHƯƠNG 0 → CHƯƠNG 10)", ""]

    # =========================================================================
    # CHƯƠNG 0
    # =========================================================================
    starter_table = db.render_pokemon_table(
        [
            ("bulbasaur", "Starter Dễ (Khắc Gym 1 Brock ×4, Gym 2 Misty ×2, kháng Gym 3 Lt. Surge)"),
            ("ivysaur", "Tiến hóa từ Bulbasaur tại Lv.16 — cân bằng tấn công đặc biệt và trạng thái"),
            ("venusaur", "Tiến hóa từ Ivysaur tại Lv.32 — chủ lực Grass/Poison toàn diện"),
            ("charmander", "Starter Khó đầu game (bất lợi trước Brock và Misty), bùng nổ giữa–cuối game"),
            ("charmeleon", "Tiến hóa từ Charmander tại Lv.16 — tốc độ và SpA vượt trội"),
            ("charizard", "Tiến hóa từ Charmeleon tại Lv.36 — chủ lực Fire/Flying cực cơ động"),
            ("squirtle", "Starter Cân bằng (Khắc Gym 1 Brock ×4, phòng thủ tốt trước Misty & Blaine)"),
            ("wartortle", "Tiến hóa từ Squirtle tại Lv.16 — chống chịu tốt, hỗ trợ Ice Beam về sau"),
            ("blastoise", "Tiến hóa từ Wartortle tại Lv.36 — pháo đài phòng thủ Water kiên cố"),
        ],
        extra_col_header="Tiến trình & Đánh giá Độ khó",
    )

    blue_ch0_a = db.render_battle_block(
        "Trận 0.1A — Kình địch Blue tại Phòng thí nghiệm Giáo sư Oak (Nếu Player chọn #001 Bulbasaur)",
        [
            {
                "key": "charmander",
                "lv": 5,
                "ability": "blaze",
                "item": "Không có",
                "moves": ["scratch", "growl"],
                "role": "Gây sát thương Normal ổn định và hạ ATK của Bulbasaur bằng Growl.",
            }
        ],
        "Ở Lv.5 cả hai bên đều chưa có chiêu hệ khắc chế STAB (Charmander chưa học Ember, Bulbasaur chưa học Vine Whip). Chiến thắng quyết định ở việc spam **Tackle** liên tục và tận dụng phòng thủ tốt hơn của Bulbasaur; lưu ý tránh để Blue dùng **Growl** quá 2 lần kéo dài trận đấu.",
        "175 Pokédollar + EXP đầu tiên cho Starter (đạt Lv.6 nếu hạ Blue).",
    )
    blue_ch0_b = db.render_battle_block(
        "Trận 0.1B — Kình địch Blue tại Phòng thí nghiệm Giáo sư Oak (Nếu Player chọn #004 Charmander)",
        [
            {
                "key": "squirtle",
                "lv": 5,
                "ability": "torrent",
                "item": "Không có",
                "moves": ["tackle", "tail-whip"],
                "role": "Phòng thủ cao (DEF 65) và giảm DEF của Charmander bằng Tail Whip.",
            }
        ],
        "Squirtle có DEF gốc 65 cao hơn Charmander (DEF 43), bù lại Charmander có SPD 65 đi trước (so với SPD 43 của Squirtle). Dùng **Scratch** liên tục kết hợp **Potion** miễn phí trong PC tại nhà người chơi (nhớ lấy trước khi ra khỏi phòng ngủ!) sẽ đảm bảo chiến thắng an toàn.",
        "175 Pokédollar + EXP đầu tiên cho Starter.",
    )
    blue_ch0_c = db.render_battle_block(
        "Trận 0.1C — Kình địch Blue tại Phòng thí nghiệm Giáo sư Oak (Nếu Player chọn #007 Squirtle)",
        [
            {
                "key": "bulbasaur",
                "lv": 5,
                "ability": "overgrow",
                "item": "Không có",
                "moves": ["tackle", "growl"],
                "role": "Giảm ATK của Squirtle bằng Growl rồi trao đổi chiêu Tackle.",
            }
        ],
        "Squirtle có lợi thế DEF 65 vượt trội so với ATK 49 của Bulbasaur. Hãy mở đầu bằng 1 lần **Tail Whip** hạ DEF của Bulbasaur rồi dứt điểm bằng **Tackle** để thắng nhanh trước khi Growl kịp cộng dồn.",
        "175 Pokédollar + EXP đầu tiên cho Starter.",
    )

    blue_r22_a = db.render_battle_block(
        "Trận 0.2A (Tùy chọn Canon) — Blue tại Route 22 (Nếu Player chọn Bulbasaur)",
        [
            {
                "key": "pidgey",
                "lv": 9,
                "ability": "keen-eye",
                "item": "Không có",
                "moves": ["tackle", "sand-attack", "gust"],
                "role": "Mở màn giảm độ chính xác bằng Sand Attack và rỉa máu hệ Flying bằng Gust.",
            },
            {
                "key": "charmander",
                "lv": 9,
                "ability": "blaze",
                "item": "Không có",
                "moves": ["scratch", "growl", "ember"],
                "role": "Chủ lực có Ember (Fire ×2 lên Bulbasaur).",
            },
        ],
        "Bulbasaur chịu ×2 từ cả **Gust** (Flying) lẫn **Ember** (Fire). Hãy bắt thêm `Pidgey` hoặc `Rattata` ở Route 1 hoặc `Mankey` ngay tại bãi cỏ Route 22 để xử lý Pidgey và làm giảm máu Charmander trước khi dùng Bulbasaur kết liễu.",
        "360 Pokédollar + Mở lời nhắc về Cổng Liên minh Pokémon Indigo Plateau.",
    )
    blue_r22_b = db.render_battle_block(
        "Trận 0.2B (Tùy chọn Canon) — Blue tại Route 22 (Nếu Player chọn Charmander)",
        [
            {
                "key": "pidgey",
                "lv": 9,
                "ability": "keen-eye",
                "item": "Không có",
                "moves": ["tackle", "sand-attack", "gust"],
                "role": "Làm giảm độ chính xác bằng Sand Attack rồi cấu rỉa bằng Gust.",
            },
            {
                "key": "squirtle",
                "lv": 9,
                "ability": "torrent",
                "item": "Không có",
                "moves": ["tackle", "tail-whip", "water-gun"],
                "role": "Chủ lực sở hữu Water Gun (Water ×2 lên Charmander).",
            },
        ],
        "Tránh để Charmander đối đầu trực diện với **Water Gun** của Squirtle. Bắt một `Mankey` (Fighting) tại Route 22 hoặc luyện `Pidgey`/`Nidoran` lên Lv.9 để đánh ngang sức với Squirtle, giữ Charmander hạ nhanh Pidgey của Blue bằng **Ember**.",
        "360 Pokédollar + Kinh nghiệm chuẩn bị trước Viridian Forest.",
    )
    blue_r22_c = db.render_battle_block(
        "Trận 0.2C (Tùy chọn Canon) — Blue tại Route 22 (Nếu Player chọn Squirtle)",
        [
            {
                "key": "pidgey",
                "lv": 9,
                "ability": "keen-eye",
                "item": "Không có",
                "moves": ["tackle", "sand-attack", "gust"],
                "role": "Gây nhiễu độ chính xác bằng Sand Attack.",
            },
            {
                "key": "bulbasaur",
                "lv": 9,
                "ability": "overgrow",
                "item": "Không có",
                "moves": ["tackle", "growl", "vine-whip", "leech-seed"],
                "role": "Chủ lực sở hữu Vine Whip (Grass ×2 lên Squirtle) và hút máu Leech Seed.",
            },
        ],
        "Dùng Squirtle hạ Pidgey của Blue bằng **Water Gun** (hoặc **Bubble**/**Tackle**), sau đó chuyển sang `Pidgey` (hệ Flying gây ×2 lên Bulbasaur bằng **Gust**) hoặc `Spearow` (bắt ngay tại Route 22) để áp đảo Bulbasaur nhanh chóng.",
        "360 Pokédollar + Mở lời nhắc về 8 Huy hiệu Kanto.",
    )

    parts.append(f"""### CHƯƠNG 0: MỞ MÀN — THỊ TRẤN PALLET & BƯU KIỆN CỦA GIÁO SƯ OAK

- **Khu vực:** Pallet Town, Route 1, Viridian City, Route 22 (Tây — Tùy chọn)
- **Cấp độ khuyến nghị:** Lv. 5 → Lv. 9
- **Mục tiêu cốt truyện:** Chọn Pokémon Khởi đầu (Starter), hoàn thành trận ra mắt với kình địch Blue, giao bưu kiện **Oak's Parcel** từ Viridian Poké Mart về cho Giáo sư Oak, nhận **Pokédex**, **5 Poké Ball**, **Town Map** và mở khóa các tính năng MMO cơ bản.

#### Diễn biến Cốt truyện & Chuỗi Nhiệm vụ (Quest Chain)
1. **Khởi hành từ Nhà tại Pallet Town:** Người chơi rời phòng ngủ (có thể lấy sẵn 1 `Potion` trong PC cá nhân), chào mẹ (người nhắc mọi chàng trai/cô gái đều phải lên đường viết nên hành trình của riêng mình) và bước vào bãi cỏ phía Bắc hướng ra Route 1.
2. **Cuộc gặp định mệnh với Giáo sư Oak:** Ngay khi chân vừa chạm bãi cỏ cao không có Pokémon bảo vệ, Giáo sư Oak xuất hiện ngăn lại và đưa nhân vật về phòng thí nghiệm, nơi Blue đang sốt ruột chờ đợi.
3. **Nghi thức Chọn Starter (1 trong 3 Pokémon Khởi Đầu):** Ba quả Poké Ball đặt trên bàn nghiên cứu chứa **`#001 Bulbasaur`**, **`#004 Charmander`** và **`#007 Squirtle`**. Ngay khi Player chọn xong, Blue lập tức chọn Pokémon có hệ khắc trực tiếp Starter của Player và thách đấu ngay tại phòng thí nghiệm.
4. **Hành trình Route 1 & Viridian City:** Sau trận đấu đầu tiên, người chơi men theo Route 1 (nhận 1 `Potion` miễn phí từ nhân viên quảng cáo của Poké Mart) lên tới **Viridian City**. Tại đây, người chơi nhìn thấy **Viridian Gym đang đóng cửa khóa chặt** (gieo mầm bí ẩn kéo dài đến Chương 8) và nghe ông già nằm chắn đường phía Bắc chưa uống cà phê buổi sáng. Khi bước vào Viridian Poké Mart, chủ cửa hàng nhờ chuyển bưu kiện đặc biệt **Oak's Parcel** về tận tay Giáo sư Oak.
5. **Nhận Pokédex & Khai mở Thế giới MMO:** Trở về Pallet Town trao **Oak's Parcel** (thực chất là mẫu Poké Ball thế hệ mới của Giáo sư). Đúng lúc đó Blue quay về; Giáo sư Oak trao cho cả hai **Pokédex** và **5 Poké Ball** để bắt đầu sứ mệnh ghi chép toàn bộ Pokémon vùng Kanto. Ghé nhà Blue gặp chị gái **Daisy Oak** nhận **Town Map**. Từ khoảnh khắc này, thanh HUD MMO mở khóa đầy đủ: **Chat Kênh, Danh sách Bạn bè, Đấu giao hữu PvP 1v1, Chuyển Kênh và Theo dõi Pokédex Online**.
6. **Hướng dẫn Bắt Pokémon tại Viridian City:** Quay lại Viridian City, ông già đã uống cà phê và dạy trực tiếp kỹ thuật làm yếu Pokémon trước khi ném Poké Ball (kèm tặng **TeachTV**). Con đường phía Bắc dẫn lên Route 2 và Viridian Forest chính thức mở rộng; đồng thời rẽ trái sang **Route 22** sẽ kích hoạt trận đấu tùy chọn kinh điển lần 2 với Blue.

#### Bảng So Sánh 3 Dòng Starter Kanto (Chuẩn 100% `pokemon_roster.json`)

{starter_table}

#### Hệ Sinh Thái Pokémon Hoang Dã Chương 0
| Khu vực | Pokémon Hoang dã (Hệ) | Cấp độ | Ghi chú Chu kỳ Ngày/Đêm & Bắt sớm |
| :--- | :--- | :---: | :--- |
| **Route 1** | `#016 Pidgey` (Normal/Flying), `#019 Rattata` (Normal) | Lv. 2–5 | Pidgey xuất hiện nhiều Ban ngày; Rattata tăng mạnh Ban đêm |
| **Route 22 (Tây)** | `#019 Rattata` (Normal), `#021 Spearow` (Normal/Flying), `#056 Mankey` (Fighting), `#029 Nidoran♀` (Poison), `#032 Nidoran♂` (Poison) | Lv. 2–5 | **Mankey** học `Low Kick` ở cấp thấp là khắc tinh cực mạnh của Gym 1 Brock dành cho người chọn Charmander |

{blue_ch0_a}
{blue_ch0_b}
{blue_ch0_c}
{blue_r22_a}
{blue_r22_b}
{blue_r22_c}
---
""")

    # =========================================================================
    # CHƯƠNG 1
    # =========================================================================
    brock_battle = db.render_battle_block(
        "GYM 1: THỦ LĨNH BROCK — CHUYÊN GIA HỆ ĐÁ (ROCK) — PEWTER CITY GYM",
        [
            {
                "key": "geodude",
                "lv": 12,
                "ability": "rock-head",
                "item": "Không có",
                "moves": ["tackle", "defense-curl", "rock-tomb", "mud-sport"],
                "role": "Mở màn nâng DEF bằng Defense Curl và giảm SPD của đối thủ bằng Rock Tomb.",
            },
            {
                "key": "onix",
                "lv": 14,
                "ability": "sturdy",
                "item": "Oran Berry (Hồi 10 HP khi HP ≤ 50%)",
                "moves": ["tackle", "bind", "rock-tomb", "harden"],
                "role": "Át chủ bài có DEF gốc 160 cực khủng; trói mục tiêu bằng Bind và đập Rock Tomb STAB.",
            },
        ],
        "Cả `Geodude` lẫn `Onix` đều mang hệ kép **Rock / Ground**, vì vậy chịu sát thương **×4 từ Water và Grass**, đồng thời chịu **×2 từ Fighting, Ground, Steel, Ice**, nhưng **miễn nhiễm hoàn toàn Electric (×0)** và kháng **Fire (×0.5), Normal (×0.5), Flying (×0.5), Poison (×0.25)**. Ngoài ra cả hai có chỉ số DEF vật lý cực cao (100 và 160) nhưng **SpD cực yếu (30 và 45)**: "
        "(1) Nếu chọn **Bulbasaur** (`Vine Whip`) hoặc **Squirtle** (`Water Gun`), đòn Special/Grass-Water ×4 sẽ hạ gục nhanh cả hai Pokémon. "
        "(2) Nếu chọn **Charmander**, tuyệt đối không dùng `Ember` đánh trực tiếp mà hãy dùng **Metal Claw** (học sớm ở cấp 13, hệ Steel gây ×2), hoặc bắt **`#056 Mankey`** (Route 22, dùng `Low Kick` đánh cực đau lên Onix nặng ký) hoặc luyện **`#012 Butterfree`** (từ Caterpie ở Viridian Forest) dùng `Confusion` (Special đánh thẳng vào SpD 30/45!) kết hợp `Sleep Powder`. "
        "(3) Lưu ý nội tại **Sturdy** của Onix ngăn bị hạ trong 1 đòn từ lúc đầy HP — luôn chuẩn bị sẵn đòn kết liễu thứ 2.",
        "**Boulder Badge (Huy hiệu Đá)** — cho phép dùng **HM05 `Flash`** ngoài bản đồ, tăng 10% ATK cho đội hình trong PvE, nâng ngưỡng phục tùng Pokémon trao đổi lên Lv.20 + **TM39 `Rock Tomb`** + 1.400 Pokédollar.",
    )

    ch1_tm = db.render_tm_hm_table(
        [
            ("TM39", "rock-tomb", "Phần thưởng đánh bại Gym 1 Brock — gây sát thương Rock vật lý và chắc chắn giảm 1 bậc SPD của mục tiêu."),
        ]
    )

    parts.append(f"""### CHƯƠNG 1: HUY HIỆU ĐÁ (BOULDER BADGE) — VIRIDIAN FOREST & PEWTER CITY

- **Khu vực:** Route 2 (Nam), Viridian Forest, Route 2 (Bắc), Pewter City
- **Cấp độ khuyến nghị:** Lv. 9 → Lv. 14
- **Mục tiêu cốt truyện:** Vượt mê cung rừng rậm Viridian Forest, khám phá Bảo tàng Khoa học Pewter, đánh bại **Gym 1: Brock** để giành **Boulder Badge** và nhận **Running Shoes**.

#### Diễn biến Cốt truyện & Chuỗi Nhiệm vụ (Quest Chain)
1. **Tiến vào Viridian Forest (Khu Rừng Rậm Xanh):** Khu rừng rậm tán dày khiến ánh nắng xuyên qua thành từng vệt mờ ảo; đây là bãi tập huấn lý tưởng với hàng loạt Bug Catcher và các vật phẩm hữu ích (`Antidote`, `Potion`, `Poké Ball`). Trong MMO, rừng Viridian là địa điểm săn **`#025 Pikachu`** (tỷ lệ xuất hiện 5%, tăng nhẹ lên 8% khi có Thời tiết Giông sét/Mưa rào) — loài Pokémon biểu tượng gắn liền với hành trình Anime.
2. **Đặt chân tới Pewter City (Thành Phố Đá Xám):** Thành phố yên bình nằm dưới chân dãy núi đá phía Tây Bắc Kanto. Người chơi có thể tham quan **Bảo tàng Khoa học Pewter (Pewter Museum of Science)** (vé vào cửa 50 Pokédollar) để chiêm ngưỡng bộ xương hóa thạch khổng lồ của `#142 Aerodactyl` và `#141 Kabutops` cùng mẫu đá Mặt Trăng (nhá hàng mảnh **`Old Amber`** ở cánh phụ phía sau bảo tàng sẽ quay lại lấy bằng `Cut` ở Chương 4).
3. **Thử thách Pewter City Gym:** Đánh bại Camper Liam (sở hữu `Diglett` Lv.10 và `Sandshrew` Lv.11) trước khi đứng trước **Brock** — chàng thủ lĩnh nghiêm nghị, giàu trách nhiệm, người coi trọng ý chí bền bỉ như đá tảng và luôn chăm sóc sức khỏe Pokémon chu đáo.
4. **Rời Pewter City & Nhận Running Shoes:** Sau khi giành **Boulder Badge**, vừa bước ra lối Đông tiến sang Route 3, Trợ lý của Giáo sư Oak đuổi theo trao **Running Shoes** (cho phép chạy nhanh gấp đôi tốc độ đi bộ ngoài bản đồ MMO!).

#### Hệ Sinh Thái Pokémon Hoang Dã Chương 1
| Khu vực | Pokémon Hoang dã (Hệ) | Cấp độ | Ghi chú Sinh thái & Chiến thuật |
| :--- | :--- | :---: | :--- |
| **Route 2** | `#016 Pidgey` (Normal/Flying), `#019 Rattata` (Normal), `#010 Caterpie` (Bug), `#013 Weedle` (Bug/Poison) | Lv. 2–5 | Khu vực chuyển tiếp chuẩn bị Antidote trước khi vào rừng |
| **Viridian Forest** | `#010 Caterpie` (Bug), `#011 Metapod` (Bug), `#013 Weedle` (Bug/Poison), `#014 Kakuna` (Bug/Poison), `#025 Pikachu` (Electric — Hiếm 5%) | Lv. 3–6 | Caterpie tiến hóa rất nhanh (`Metapod` Lv.7 → `Butterfree` Lv.10) hỗ trợ cực mạnh cho người chọn Charmander |

{brock_battle}

#### Bảng TM/HM Thưởng Chương 1 (Chuẩn `moves_database.json`)
{ch1_tm}

---
""")

    # =========================================================================
    # CHƯƠNG 2
    # =========================================================================
    proton_mtmoon = db.render_battle_block(
        "Trận 2.1 (Mini-Boss Team Rocket) — Chỉ huy Proton tại Lõi Hang Mt. Moon (B2F)",
        [
            {
                "key": "zubat",
                "lv": 13,
                "ability": "inner-focus",
                "item": "Không có",
                "moves": ["leech-life", "supersonic", "astonish", "wing-attack"] if "astonish" in db.moves else ["leech-life", "supersonic", "bite", "wing-attack"],
                "role": "Gây Hỗn loạn bằng Supersonic và tấn công tốc độ cao.",
            },
            {
                "key": "koffing",
                "lv": 15,
                "ability": "levitate",
                "item": "Không có",
                "moves": ["tackle", "smog", "smokescreen", "sludge"],
                "role": "Chủ lực hệ Poison có Levitate miễn nhiễm Ground; gây Trúng độc bằng Smog/Sludge.",
            },
        ],
        "`Zubat` yếu **Electric, Ice, Psychic, Rock** (×2). Riêng `Koffing` có nội tại **Levitate** miễn nhiễm chiêu hệ Ground, nên điểm yếu duy nhất hiệu quả ở giai đoạn này là **Psychic** (×2, ví dụ `Confusion` của `Butterfree`) hoặc dùng đòn Special sức mạnh ổn định như `Water Gun`/`Ember` đánh vào SpD gốc chỉ 45 của Koffing.",
        "900 Pokédollar + Giải cứu khu vực khai quật Hóa thạch khỏi tay Team Rocket.",
    )

    fossil_table = db.render_pokemon_table(
        [
            ("omanyte", "Hồi sinh từ Helix Fossil tại Cinnabar Lab (Chương 7) — SpA 90, DEF 100"),
            ("omastar", "Tiến hóa từ Omanyte tại Lv.40 — pháo đài Special Water/Rock cực mạnh (SpA 115)"),
            ("kabuto", "Hồi sinh từ Dome Fossil tại Cinnabar Lab (Chương 7) — ATK 80, DEF 90"),
            ("kabutops", "Tiến hóa từ Kabuto tại Lv.40 — sát thủ Vật lý tốc độ cao (ATK 115, SPD 80)"),
        ],
        extra_col_header="Nguồn gốc Hóa thạch & Tiềm năng",
    )

    blue_ch2_a = db.render_battle_block(
        "Trận 2.2A — Kình địch Blue tại Cầu Nugget Cerulean (Nếu Player chọn Bulbasaur)",
        [
            {
                "key": "pidgeotto",
                "lv": 17,
                "ability": "keen-eye",
                "item": "Không có",
                "moves": ["tackle", "sand-attack", "gust", "quick-attack"],
                "role": "Áp lực hệ Flying bằng Gust và đánh ưu tiên Quick Attack.",
            },
            {
                "key": "abra",
                "lv": 16,
                "ability": "synchronize",
                "item": "Không có",
                "moves": ["teleport"],
                "role": "Không có chiêu tấn công ở Lv.16 — cơ hội vàng để hồi máu hoặc cộng chỉ số!",
            },
            {
                "key": "rattata",
                "lv": 15,
                "ability": "guts",
                "item": "Không có",
                "moves": ["tackle", "tail-whip", "quick-attack", "hyper-fang"],
                "role": "Hyper Fang (Power 80) rất đau ở đầu game nếu bị giảm DEF.",
            },
            {
                "key": "charmander",
                "lv": 18,
                "ability": "blaze",
                "item": "Không có",
                "moves": ["scratch", "ember", "metal-claw", "smokescreen"],
                "role": "Át chủ bài có Ember gây ×2 lên Ivysaur/Bulbasaur và Smokescreen giảm chính xác.",
            },
        ],
        "Bắt `Pikachu` (Viridian Forest) hoặc `Geodude` (Mt. Moon) để khắc chế cả `Pidgeotto` (yếu Electric/Rock ×2) lẫn `Charmander` (yếu Rock/Ground ×2). Khi `Abra` ra sân, tận dụng lượt trống để hồi HP hoặc dùng `Growth`/`Leech Seed`.",
        "648 Pokédollar + Nhận **Fame Checker** (Nhật ký nhân vật nổi tiếng Kanto).",
    )
    blue_ch2_b = db.render_battle_block(
        "Trận 2.2B — Kình địch Blue tại Cầu Nugget Cerulean (Nếu Player chọn Charmander)",
        [
            {
                "key": "pidgeotto",
                "lv": 17,
                "ability": "keen-eye",
                "item": "Không có",
                "moves": ["tackle", "sand-attack", "gust", "quick-attack"],
                "role": "Mở màn giảm độ chính xác bằng Sand Attack.",
            },
            {
                "key": "abra",
                "lv": 16,
                "ability": "synchronize",
                "item": "Không có",
                "moves": ["teleport"],
                "role": "Mục tiêu miễn phí để hồi máu và lấy đà cho Charmeleon.",
            },
            {
                "key": "rattata",
                "lv": 15,
                "ability": "guts",
                "item": "Không có",
                "moves": ["tackle", "tail-whip", "quick-attack", "hyper-fang"],
                "role": "Gây sát thương lớn bằng Hyper Fang nếu không hạ nhanh.",
            },
            {
                "key": "squirtle",
                "lv": 18,
                "ability": "torrent",
                "item": "Không có",
                "moves": ["tackle", "withdraw", "water-gun", "bite"],
                "role": "Át chủ bài có Water Gun (×2 lên Charmeleon) và Bite gây choáng.",
            },
        ],
        "Sử dụng `Pikachu` (hoặc `Oddish`/`Bellsprout` chuẩn bị sẵn cho Misty) để khắc chế `Squirtle` (yếu Electric/Grass ×2) và `Pidgeotto` (yếu Electric ×2). Giữ `Charmeleon` xử lý `Rattata` và `Abra`.",
        "648 Pokédollar + Nhận **Fame Checker**.",
    )
    blue_ch2_c = db.render_battle_block(
        "Trận 2.2C — Kình địch Blue tại Cầu Nugget Cerulean (Nếu Player chọn Squirtle)",
        [
            {
                "key": "pidgeotto",
                "lv": 17,
                "ability": "keen-eye",
                "item": "Không có",
                "moves": ["tackle", "sand-attack", "gust", "quick-attack"],
                "role": "Rỉa máu ổn định và đánh trước bằng Quick Attack.",
            },
            {
                "key": "abra",
                "lv": 16,
                "ability": "synchronize",
                "item": "Không có",
                "moves": ["teleport"],
                "role": "Lượt trống để hồi phục và sắp xếp lại đội hình.",
            },
            {
                "key": "rattata",
                "lv": 15,
                "ability": "guts",
                "item": "Không có",
                "moves": ["tackle", "tail-whip", "quick-attack", "hyper-fang"],
                "role": "Tấn công nhanh bằng Hyper Fang và Quick Attack.",
            },
            {
                "key": "bulbasaur",
                "lv": 18,
                "ability": "overgrow",
                "item": "Không có",
                "moves": ["tackle", "vine-whip", "leech-seed", "sleep-powder"],
                "role": "Át chủ bài sở hữu Vine Whip (×2 lên Wartortle) cùng combo Sleep Powder + Leech Seed.",
            },
        ],
        "Dùng `Pidgeotto` của chính bạn hoặc `Butterfree` (`Confusion` ×2 lên Poison, kháng Grass ×0.25!) để đè bẹp `Bulbasaur` của Blue; dùng `Wartortle` hạ `Pidgeotto` và `Rattata`.",
        "648 Pokédollar + Nhận **Fame Checker**.",
    )

    misty_battle = db.render_battle_block(
        "GYM 2: THỦ LĨNH MISTY — CHUYÊN GIA HỆ NƯỚC (WATER) — CERULEAN CITY GYM",
        [
            {
                "key": "staryu",
                "lv": 18,
                "ability": "natural-cure",
                "item": "Không có",
                "moves": ["tackle", "harden", "water-pulse", "recover"],
                "role": "Mở màn rỉa máu bằng Water Pulse (20% Hỗn loạn) và câu giờ hồi 50% HP bằng Recover.",
            },
            {
                "key": "starmie",
                "lv": 21,
                "ability": "natural-cure",
                "item": "Sitrus Berry (Hồi 25% HP khi HP ≤ 50%)",
                "moves": ["rapid-spin", "swift", "recover", "water-pulse"],
                "role": "Át chủ bài cực nguy hiểm đầu game: BST 520, SPD 115, SpA 100! Water Pulse STAB cực đau và tự hồi máu bằng Recover.",
            },
        ],
        "**Starmie** ở Lv.21 là bức tường độ khó lớn đầu tiên của Kanto với BST 520, tốc độ SPD 115 gần như luôn đi trước toàn bộ đội hình cấp 20. "
        "- `Staryu` (Water) yếu **Grass (×2), Electric (×2)**. "
        "- `Starmie` (Water / Psychic) yếu **Grass (×2), Electric (×2), Bug (×2), Ghost (×2), Dark (×2)**; kháng **Fire, Water, Ice, Fighting, Psychic, Steel (×0.5)**. "
        "- **Chiến thuật khắc chế:** (1) Người chọn **Bulbasaur** (`Ivysaur` Lv.20+) có lợi thế tuyệt đối với `Vine Whip` / `Razor Leaf` + `Sleep Powder` (nhưng nhớ nội tại `Natural Cure` giải trạng thái nếu đổi ra; trong đấu Gym Misty không tự đổi trừ khi cần, nên `Sleep Powder` khóa cứng `Recover` rất tốt!). (2) Người chọn **Charmander** hoặc **Squirtle** nên bắt **`#043 Oddish`** / **`#069 Bellsprout`** tại Route 24–25 trước khi vào Gym (hoàn thành Nugget Bridge và Bill's Cottage trước!), hoặc luyện **`#025 Pikachu`** (dùng `Thunder Wave` giảm 50% tốc độ SPD 115 của Starmie rồi kết liễu bằng `Shock Wave`/`Spark`), hoặc **`#015 Beedrill`** (`Twineedle` / Bug ×2) kèm `Persim Berry` chống Hỗn loạn từ `Water Pulse`.",
        "**Cascade Badge (Huy hiệu Thác Nước)** — cho phép dùng **HM01 `Cut`** ngoài bản đồ, nâng ngưỡng phục tùng Pokémon trao đổi lên Lv.30 + **TM03 `Water Pulse`** + 2.100 Pokédollar.",
    )

    ch2_tm = db.render_tm_hm_table(
        [
            ("TM03", "water-pulse", "Phần thưởng đánh bại Gym 2 Misty — sát thương Water Special, 20% gây Hỗn loạn (Confusion)."),
            ("TM28", "dig", "Thu hồi từ tên trộm Team Rocket sau ngôi nhà bị đột nhập ở Cerulean City — đánh 2 lượt độn thổ (rất mạnh ở Gym 3 Lt. Surge!) và cho phép thoát nhanh khỏi hang động."),
        ]
    )

    parts.append(f"""### CHƯƠNG 2: HUY HIỆU THÁC NƯỚC (CASCADE BADGE) — MT. MOON, HÓA THẠCH, BILL & CERULEAN CITY

- **Khu vực:** Route 3, Mt. Moon (1F–B2F), Route 4, Cerulean City, Route 24 (Nugget Bridge), Route 25 (Bill's Cottage)
- **Cấp độ khuyến nghị:** Lv. 14 → Lv. 21
- **Mục tiêu cốt truyện:** Chạm trán Team Rocket lần đầu tại Mt. Moon, chọn 1 trong 2 Hóa thạch cổ đại (`Helix Fossil` / `Dome Fossil`), vượt thử thách Cầu Nugget, giải cứu Bill nhận **S.S. Ticket** và đánh bại **Gym 2: Misty** giành **Cascade Badge**.

#### Diễn biến Cốt truyện & Chuỗi Nhiệm vụ (Quest Chain)
1. **Route 3 & Thương vụ `#129 Magikarp`:** Vượt tuyến đường núi đầy Huấn luyện viên. Tại Pokémon Center trước cửa hang Mt. Moon, một tay buôn rao bán **`#129 Magikarp`** (Lv.5) với giá 500 Pokédollar — khoản đầu tư kinh điển cho người chơi kiên nhẫn luyện lên Lv.20 tiến hóa thành **`#130 Gyarados`** (BST 540!).
2. **Đụng độ Team Rocket lần đầu tại Mt. Moon:** Bên trong hang động 3 tầng giàu Đá Mặt Trăng (`Moon Stone`), băng tội phạm **Team Rocket** dưới sự chỉ huy của đội trưởng hung hăng **Proton** đang khai thác trái phép hóa thạch cổ và đuổi bắt loài **`#035 Clefairy`** (hệ `Fairy`). Người chơi phá vỡ đội hình Rocket Grunt, đánh bại Mini-Boss **Proton** ở tầng B2F.
3. **Sự kiện Hóa thạch (Fossil Choice):** Ngay sau lối ra B2F, nhà nghiên cứu lập dị Super Nerd Miguel đòi giữ cả hai mẫu hóa thạch. Sau khi thắng trận, ông đồng ý chia đôi: người chơi được **chọn 1 trong 2 mẫu hóa thạch** — **`Helix Fossil`** (`#138 Omanyte`) hoặc **`Dome Fossil`** (`#140 Kabuto`) — mẫu còn lại sẽ có thể trao đổi hoặc tìm lại ở sự kiện Endgame MMO. *(Sự kiện Ban đêm MMO: Mỗi 20:00–04:59 giờ game tại Mt. Moon Square diễn ra Vũ điệu ánh trăng của đàn Clefairy để lại mảnh `Moon Stone`!)*
4. **Cerulean City, Cầu Nugget (Route 24) & Nhà Bill (Route 25):**
   - Tới Cerulean City (nơi có tiệm xe đạp **Miracle Cycle** treo giá 1.000.000 Pokédollar không thể mua bằng tiền mặt), tiến lên phía Bắc chạm trán **Blue** lần thứ 3 ngay đầu cầu.
   - Chinh phục **Nugget Bridge (Route 24)**: Đánh bại liên tiếp 5 Huấn luyện viên để nhận thưởng thỏi vàng **`Nugget`** (bán 5.000 Pokédollar), sau đó từ chối lời mời gia nhập của gián điệp Team Rocket cải trang và hạ gục hắn.
   - Tới cuối **Route 25 (Sea Cottage)**, người chơi thấy một chú **`#035 Clefairy`** biết nói tiếng người — chính là thiên tài lập trình **Bill** gặp sự cố máy dịch chuyển tế bào. Kích hoạt máy chủ giúp Bill trở lại hình người để nhận vé tàu hạng sang **`S.S. Ticket`** và mở khóa tính năng **Bill's PC** (tăng dung lượng kho lưu trữ MMO).
5. **Thử thách Cerulean City Gym:** Đối đầu **Misty** — "Nàng tiên cá Tinh nghịch" đầy nhiệt huyết của vùng Kanto, nổi tiếng với lối đánh tốc độ và áp lực nước liên hoàn.

#### Bảng So Sánh 2 Hóa Thạch Mt. Moon (Chuẩn `pokemon_roster.json`)

{fossil_table}

#### Hệ Sinh Thái Pokémon Hoang Dã Chương 2
| Khu vực | Pokémon Hoang dã (Hệ) | Cấp độ | Ghi chú Sinh thái |
| :--- | :--- | :---: | :--- |
| **Route 3** | `#016 Pidgey` (Normal/Flying), `#021 Spearow` (Normal/Flying), `#039 Jigglypuff` (Normal/Fairy), `#056 Mankey` (Fighting) | Lv. 6–8 | Jigglypuff mang hệ kép `Normal/Fairy` miễn nhiễm Dragon và kháng Bug/Dark |
| **Mt. Moon (1F–B2F)** | `#041 Zubat` (Poison/Flying), `#074 Geodude` (Rock/Ground), `#046 Paras` (Bug/Grass), `#035 Clefairy` (Fairy — Hiếm 6%) | Lv. 7–11 | Bắt `Clefairy` dùng `Moon Stone` nhặt trong hang tiến hóa ngay thành `Clefable` (BST 483!) |
| **Route 24 & Route 25** | `#043 Oddish` (Grass/Poison), `#069 Bellsprout` (Grass/Poison), `#063 Abra` (Psychic — dùng Teleport), `#010 Caterpie` / `#013 Weedle` | Lv. 8–14 | Địa điểm tối ưu để bắt `Oddish`/`Bellsprout` khắc Misty và bắt `Abra` (dùng `Sleep Powder` hoặc `Great Ball` lượt đầu) |

{proton_mtmoon}
{blue_ch2_a}
{blue_ch2_b}
{blue_ch2_c}
{misty_battle}

#### Bảng TM/HM Thưởng Chương 2 (Chuẩn `moves_database.json`)
{ch2_tm}

---
""")

    # =========================================================================
    # CHƯƠNG 3
    # =========================================================================
    blue_ch3_a = db.render_battle_block(
        "Trận 3.1A — Kình địch Blue trên Tàu S.S. Anne (Nếu Player chọn Bulbasaur)",
        [
            {
                "key": "pidgeotto",
                "lv": 19,
                "ability": "keen-eye",
                "item": "Không có",
                "moves": ["sand-attack", "gust", "quick-attack", "whirlwind"],
                "role": "Mở màn ép đổi Pokémon bằng Whirlwind và gây sát thương Flying.",
            },
            {
                "key": "raticate",
                "lv": 16,
                "ability": "guts",
                "item": "Không có",
                "moves": ["tail-whip", "quick-attack", "hyper-fang", "pursuit"],
                "role": "Gây sát thương bùng nổ bằng Hyper Fang và truy sát đổi người bằng Pursuit.",
            },
            {
                "key": "kadabra",
                "lv": 18,
                "ability": "synchronize",
                "item": "Không có",
                "moves": ["teleport", "confusion", "disable", "kinesis"],
                "role": "SpA 120 cực cao! Confusion gây ×2 lên Ivysaur (Poison).",
            },
            {
                "key": "charmeleon",
                "lv": 20,
                "ability": "blaze",
                "item": "Không có",
                "moves": ["ember", "metal-claw", "smokescreen", "rage"],
                "role": "Át chủ bài hệ Fire mạnh mẽ với Ember và Metal Claw.",
            },
        ],
        "Đừng để `Ivysaur` đứng sân trước `Kadabra` (Psychic ×2 vào Poison) hay `Charmeleon` (Fire ×2). Tận dụng DEF gốc cực giấy của `Kadabra` (DEF 30!) bằng đòn vật lý mạnh như `Bite`/`Quick Attack`/`Dig` (từ TM28 vừa nhặt ở Cerulean!), và dùng `Geodude`/`Gyarados`/`Diglett` xử lý `Charmeleon` và `Pidgeotto`.",
        "720 Pokédollar + Mở cửa vào Khoang Thuyền trưởng nhận **HM01 `Cut`**.",
    )
    blue_ch3_b = db.render_battle_block(
        "Trận 3.1B — Kình địch Blue trên Tàu S.S. Anne (Nếu Player chọn Charmander)",
        [
            {
                "key": "pidgeotto",
                "lv": 19,
                "ability": "keen-eye",
                "item": "Không có",
                "moves": ["sand-attack", "gust", "quick-attack", "whirlwind"],
                "role": "Làm rối loạn độ chính xác và rỉa máu.",
            },
            {
                "key": "raticate",
                "lv": 16,
                "ability": "guts",
                "item": "Không có",
                "moves": ["tail-whip", "quick-attack", "hyper-fang", "pursuit"],
                "role": "Đánh mạnh bằng Hyper Fang; yếu Fighting (×2).",
            },
            {
                "key": "kadabra",
                "lv": 18,
                "ability": "synchronize",
                "item": "Không có",
                "moves": ["teleport", "confusion", "disable", "kinesis"],
                "role": "Sát thương Special cực cao (SpA 120) nhưng DEF vật lý chỉ 30.",
            },
            {
                "key": "wartortle",
                "lv": 20,
                "ability": "torrent",
                "item": "Không có",
                "moves": ["tackle", "withdraw", "water-gun", "bite"],
                "role": "Át chủ bài phòng thủ cao với Water Gun khắc hệ Charmeleon.",
            },
        ],
        "Dùng `Pikachu`/`Oddish`/`Bellsprout` khắc `Wartortle` (×2), `Charmeleon` hoặc `Dig` đánh thẳng vào DEF 30 của `Kadabra` để kết liễu trong 1–2 đòn.",
        "720 Pokédollar + Mở cửa vào Khoang Thuyền trưởng nhận **HM01 `Cut`**.",
    )
    blue_ch3_c = db.render_battle_block(
        "Trận 3.1C — Kình địch Blue trên Tàu S.S. Anne (Nếu Player chọn Squirtle)",
        [
            {
                "key": "pidgeotto",
                "lv": 19,
                "ability": "keen-eye",
                "item": "Không có",
                "moves": ["sand-attack", "gust", "quick-attack", "whirlwind"],
                "role": "Gây áp lực tốc độ và Sand Attack.",
            },
            {
                "key": "raticate",
                "lv": 16,
                "ability": "guts",
                "item": "Không có",
                "moves": ["tail-whip", "quick-attack", "hyper-fang", "pursuit"],
                "role": "Hyper Fang đe dọa lượng HP lớn.",
            },
            {
                "key": "kadabra",
                "lv": 18,
                "ability": "synchronize",
                "item": "Không có",
                "moves": ["teleport", "confusion", "disable", "kinesis"],
                "role": "Gây sát thương Psychic mạnh nhưng chịu đòn vật lý rất kém.",
            },
            {
                "key": "ivysaur",
                "lv": 20,
                "ability": "overgrow",
                "item": "Không có",
                "moves": ["vine-whip", "razor-leaf", "leech-seed", "sleep-powder"],
                "role": "Át chủ bài có Razor Leaf và Sleep Powder rất khó chịu với Wartortle.",
            },
        ],
        "Dùng `Wartortle` (`Bite` — Dark ×2 lên Psychic!) hạ chớp nhoáng `Kadabra`, sau đó tung `Pidgeotto`/`Fearow` (Flying ×2) hoặc `Butterfree` (Psychic ×2) đánh bại `Ivysaur`.",
        "720 Pokédollar + Mở cửa vào Khoang Thuyền trưởng nhận **HM01 `Cut`**.",
    )

    surge_battle = db.render_battle_block(
        "GYM 3: THỦ LĨNH LT. SURGE — CHUYÊN GIA HỆ ĐIỆN (ELECTRIC) — VERMILION CITY GYM",
        [
            {
                "key": "voltorb",
                "lv": 21,
                "ability": "soundproof",
                "item": "Không có",
                "moves": ["shock-wave", "sonic-boom", "screech", "charge"],
                "role": "Tốc độ SPD 100 cực nhanh; Sonic Boom luôn gây chuẩn 20 sát thương bất kể hệ!",
            },
            {
                "key": "pikachu",
                "lv": 18,
                "ability": "static",
                "item": "Không có",
                "moves": ["shock-wave", "thunder-wave", "quick-attack", "double-team"],
                "role": "Gây Tê liệt bằng Thunder Wave và tăng Né tránh bằng Double Team.",
            },
            {
                "key": "raichu",
                "lv": 24,
                "ability": "static",
                "item": "Sitrus Berry (Hồi 25% HP khi HP ≤ 50%)",
                "moves": ["shock-wave", "thunder-wave", "quick-attack", "double-team"],
                "role": "Át chủ bài BST 485, SPD 110; Shock Wave không bao giờ trượt và Double Team khiến đối thủ dễ đánh hụt.",
            },
        ],
        "Cả 3 Pokémon của Lt. Surge đều thuần hệ **Electric**, chỉ có **1 điểm yếu duy nhất là Ground (×2)**, kháng **Electric, Flying, Steel (×0.5)**. Điểm lợi thế tuyệt đối là Pokémon hệ **Ground miễn nhiễm hoàn toàn Electric (×0)** (vô hiệu hóa cả `Shock Wave` lẫn `Thunder Wave`!). "
        "- **Chiến thuật vàng:** Ngay cạnh Vermilion City là **Diglett's Cave** (Route 11) nơi người chơi bắt được ngay **`#050 Diglett`** (Lv.15–22) hoặc thậm chí **`#051 Dugtrio`** hoang dã (Lv.29 hiếm 5%!) đã có sẵn `Magnitude`/`Dig`! Ngoài ra có thể dạy **TM28 `Dig`** cho `Geodude`, `Sandshrew` hoặc `Charmander`/`Bulbasaur`. "
        "- **Cảnh giác:** Nếu dùng `Diglett` HP thấp (HP gốc chỉ 10), cẩn thận chiêu **`Sonic Boom`** của `Voltorb` (luôn trừ cố định 20 HP) và **`Quick Attack`** của `Raichu`. Nên dùng Pokémon khác hạ `Voltorb` rồi mới tung hệ Ground quét sạch `Pikachu` và `Raichu`, hoặc dùng `Ivysaur`/`Gloom` kháng Electric (×0.5) gây Ngủ trước khi `Raichu` cộng dồn `Double Team`.",
        "**Thunder Badge (Huy hiệu Sấm Sét)** — cho phép dùng **HM02 `Fly`** ngoài bản đồ, tăng 10% SPD cho đội hình trong PvE + **TM34 `Shock Wave`** + 2.400 Pokédollar.",
    )

    ch3_tm = db.render_tm_hm_table(
        [
            ("HM01", "cut", "Nhận từ Thuyền trưởng tàu S.S. Anne — chặt cây gai cản đường ngoài bản đồ (mở cửa vào Vermilion Gym, Route 9 và cánh phụ Pewter Museum)."),
            ("TM34", "shock-wave", "Phần thưởng đánh bại Gym 3 Lt. Surge — chiêu Electric Special không bao giờ đánh trượt (bỏ qua né tránh)."),
        ]
    )

    parts.append(f"""### CHƯƠNG 3: HUY HIỆU SẤM SÉT (THUNDER BADGE) — TÀU S.S. ANNE & VERMILION CITY

- **Khu vực:** Route 5, Underground Path (Bắc–Nam), Route 6, Vermilion City, Tàu du lịch S.S. Anne, Route 11 (ngoại vi)
- **Cấp độ khuyến nghị:** Lv. 20 → Lv. 25
- **Mục tiêu cốt truyện:** Truy đuổi tên trộm Team Rocket lấy **TM28 `Dig`**, đi đường hầm ngầm xuống thành phố cảng Vermilion City, nhận **Bike Voucher** & **Old Rod**, lên du thuyền **S.S. Anne** đánh bại Blue lấy **HM01 `Cut`**, giải đố công tắc và chinh phục **Gym 3: Lt. Surge**.

#### Diễn biến Cốt truyện & Chuỗi Nhiệm vụ (Quest Chain)
1. **Rời Cerulean City & Đường Hầm Ngầm (Route 5–6):** Sau khi hạ tên Rocket Grunt đứng sau ngôi nhà bị đập phá ở Cerulean City (thu hồi **TM28 `Dig`**), người chơi đi xuống Route 5 (ghé **Pokémon Day Care** gửi luyện cấp Pokémon tự động). Vì lính gác cổng Saffron City đang khát nước không cho qua, người chơi đi qua **Underground Path (Đường hầm ngầm Bắc–Nam)** xuyên thẳng dưới lòng đất Saffron để sang Route 6 tới **Vermilion City**.
2. **Khám phá Thành Phố Cảng Vermilion:**
   - Ghé **Pokémon Fan Club** nghe Chủ tịch say sưa kể về `Rapidash` và `Fearow` yêu quý để nhận **`Bike Voucher`** (quay về Cerulean City đổi miễn phí chiếc **Bicycle** trị giá 1.000.000 Pokédollar — tăng gấp 3 tốc độ di chuyển trong MMO!).
   - Gặp **Fishing Guru** nhận cần câu đầu tiên **`Old Rod`** (câu `Magikarp`).
   - Quan sát ông già cùng chú `Machop` đang san phẳng nền đất dự án xây dựng (một chi tiết biểu tượng nối dài sang Season 2!).
3. **Du thuyền Quốc tế S.S. Anne (Cruise Story Instance):**
   - Xuất trình **`S.S. Ticket`** của Bill để lên con tàu sang trọng bậc nhất Kanto. Khám phá 3 tầng khoang tàu (B1F, 1F, 2F), bếp trưởng, nhà ăn và phòng nghỉ; thu thập nhiều vật phẩm quý (`TM31 Brick Break`, `Rare Candy`, `Super Potion`, `Ether`) và so tài cùng các Huấn luyện viên quốc tế.
   - Tại hành lang trước phòng Thuyền trưởng (2F), **Blue** chặn đường khoe khoang mình đã bắt được hơn 40 loài Pokémon và kích hoạt trận đấu lớn thứ 4.
   - Bước vào khoang Thuyền trưởng, xoa lưng giúp Thuyền trưởng hết cơn say sóng dữ dội để được trao bí kíp **`HM01 Cut`**. Ngay khi người chơi rời cầu cảng, tàu S.S. Anne hú còi nhổ neo ra khơi *(trong thiết kế MMO, S.S. Anne cập cảng trở lại vào mỗi tối Thứ Bảy–Chủ Nhật dưới dạng sự kiện **Weekend Luxury Cruise** với các Trainer cao cấp để người chơi không bỏ lỡ nội dung!)*.
4. **Giải đố Công tắc Ẩn & Thử thách Vermilion Gym:**
   - Dùng `Cut` chặt bụi cây gai phía Nam thành phố mở lối vào Vermilion Gym.
   - **Cơ chế Giải đố 15 Thùng Rác (Trash Can Switch Puzzle):** Hai khóa điện tử chặn cửa phòng Lt. Surge được giấu ngẫu nhiên trong 15 thùng rác xếp lưới 5×3. *Quy tắc chuẩn nguyên tác:* Sau khi bấm trúng **Công tắc 1**, **Công tắc 2 chắc chắn nằm ở một trong các thùng kề trực tiếp (trên, dưới, trái, phải)** của Công tắc 1! Nếu mở sai thùng ở bước 2, cả hai công tắc lập tức thiết lập lại vị trí mới.
   - Chinh phục **Lt. Surge** — "Tia Sét Nước Mỹ", cựu quân nhân đầy kiêu hãnh tin rằng Pokémon hệ Điện đã cứu mạng mình trên chiến trường.

#### Hệ Sinh Thái Pokémon Hoang Dã Chương 3
| Khu vực | Pokémon Hoang dã (Hệ) | Cấp độ | Ghi chú Sinh thái |
| :--- | :--- | :---: | :--- |
| **Route 5 & Route 6** | `#052 Meowth` (Normal), `#054 Psyduck` (Water), `#056 Mankey` (Fighting), `#043 Oddish` / `#069 Bellsprout` | Lv. 10–16 | Meowth có nội tại `Pickup` hỗ trợ nhặt vật phẩm sau trận trong MMO |
| **Route 11** | `#023 Ekans` (Poison), `#027 Sandshrew` (Ground), `#096 Drowzee` (Psychic), `#021 Spearow` (Normal/Flying) | Lv. 11–15 | `Drowzee` cực hữu ích để đối phó hệ Độc/Giác Đấu về sau; `Sandshrew` khắc tốt Lt. Surge |

{blue_ch3_a}
{blue_ch3_b}
{blue_ch3_c}
{surge_battle}

#### Bảng TM/HM Thưởng Chương 3 (Chuẩn `moves_database.json`)
{ch3_tm}

---
""")

    # =========================================================================
    # CHƯƠNG 4
    # =========================================================================
    petrel_hideout = db.render_battle_block(
        "Trận 4.1 (Mini-Boss Team Rocket) — Bậc thầy Cải trang Petrel tại Sào huyệt Game Corner (B4F — Giữ Lift Key)",
        [
            {
                "key": "koffing",
                "lv": 22,
                "ability": "levitate",
                "item": "Không có",
                "moves": ["sludge", "smokescreen", "self-destruct", "smog"],
                "role": "Gây mù bằng Smokescreen và sẵn sàng dùng Self-Destruct (Power 200) kéo đối thủ đi cùng.",
            },
            {
                "key": "grimer",
                "lv": 22,
                "ability": "sticky-hold",
                "item": "Không có",
                "moves": ["sludge", "minimize", "disable", "poison-gas"] if "poison-gas" in db.moves else ["sludge", "minimize", "disable", "smog"],
                "role": "Tăng Né tránh bằng Minimize và khóa chiêu mạnh bằng Disable.",
            },
            {
                "key": "weezing",
                "lv": 25,
                "ability": "levitate",
                "item": "Không có",
                "moves": ["sludge", "toxic", "smokescreen", "self-destruct"],
                "role": "Phòng thủ vật lý cao (DEF 120), miễn nhiễm Ground nhờ Levitate.",
            },
        ],
        "Cả `Koffing` và `Weezing` đều có **Levitate** miễn nhiễm Ground; hãy dùng **`Psychic` (×2)** (ví dụ `Kadabra`, `Drowzee`/`Hypno`, `Butterfree`) hoặc chiêu Special mạnh đánh vào SpD thấp (45–70) để hạ trước khi chúng kịp bấm **Self-Destruct** (nếu mang Pokémon hệ Rock/Steel hoặc Ghost như `Haunter` sẽ kháng/miễn nhiễm Self-Destruct hoàn toàn!).",
        "1.500 Pokédollar + Rơi chìa khóa thang máy **`Lift Key`** mở cửa xuống tầng hầm B4F gặp Giovanni.",
    )

    gio_1 = db.render_battle_block(
        "TRẬN BOSS GIOVANNI (LẦN 1) — SÀO HUYỆT TEAM ROCKET DƯỚI CELADON GAME CORNER (B4F)",
        [
            {
                "key": "onix",
                "lv": 25,
                "ability": "rock-head",
                "item": "Không có",
                "moves": ["rock-throw", "rage", "screech", "bind"],
                "role": "Mở màn giảm DEF bằng Screech và gây sát thương Rock vật lý.",
            },
            {
                "key": "rhyhorn",
                "lv": 24,
                "ability": "rock-head",
                "item": "Không có",
                "moves": ["stomp", "tail-whip", "fury-attack", "scary-face"],
                "role": "Chống chịu vật lý tốt (DEF 95), giảm tốc đối thủ bằng Scary Face.",
            },
            {
                "key": "kangaskhan",
                "lv": 29,
                "ability": "early-bird",
                "item": "Sitrus Berry (Hồi 25% HP khi HP ≤ 50%)",
                "moves": ["mega-punch", "bite", "rage", "tail-whip"],
                "role": "Át chủ bài BST 490 cực trâu (HP 105, ATK 95, SPD 90); Mega Punch STAB rất nặng tay!",
            },
        ],
        "- `Onix` (Rock/Ground) và `Rhyhorn` (Ground/Rock) cùng chịu **×4 từ Water và Grass**, **×2 từ Fighting, Ground, Steel, Ice** — một chiêu `Water Pulse`/`Bubble Beam` hay `Razor Leaf`/`Giga Drain` dễ dàng dứt điểm ngay.\n"
        "- Riêng **`Kangaskhan`** thuần hệ **Normal**, chỉ có **1 điểm yếu duy nhất là Fighting (×2)** (và miễn nhiễm **Ghost ×0**). Dùng `Primeape` (`Brick Break`/`Karate Chop`/`Low Kick`) hoặc `Machoke`, hoặc dùng chiến thuật gây Bỏng/Tê liệt + `Leech Seed` để làm suy yếu sức đánh vật lý của Kangaskhan.",
        "2.900 Pokédollar + Thu hồi bảo vật **`Silph Scope`** (Kính quang phổ nhìn thấu hồn ma tại Pokémon Tower) + Giovanni rút quân về trụ sở bí mật.",
    )

    erika_battle = db.render_battle_block(
        "GYM 4: THỦ LĨNH ERIKA — CHUYÊN GIA HỆ CỎ (GRASS) — CELADON CITY GYM",
        [
            {
                "key": "victreebel",
                "lv": 29,
                "ability": "chlorophyll",
                "item": "Không có",
                "moves": ["giga-drain", "stun-spore", "acid", "poison-powder"],
                "role": "Tấn công mạnh (ATK 105, SpA 100), vừa hút máu bằng Giga Drain vừa gây Tê liệt/Độc.",
            },
            {
                "key": "tangela",
                "lv": 24,
                "ability": "chlorophyll",
                "item": "Không có",
                "moves": ["giga-drain", "ingrain", "constrict", "poison-powder"],
                "role": "DEF vật lý rất cao (115), tự hồi máu mỗi lượt nhờ Ingrain nhưng SpD cực yếu (40).",
            },
            {
                "key": "vileplume",
                "lv": 29,
                "ability": "chlorophyll",
                "item": "Sitrus Berry (Hồi 25% HP khi HP ≤ 50%)",
                "moves": ["giga-drain", "stun-spore", "acid", "sleep-powder"],
                "role": "Át chủ bài BST 490, SpA 110; gây Ngủ bằng Sleep Powder rồi hồi đầy máu bằng Giga Drain.",
            },
        ],
        "- `Victreebel` và `Vileplume` mang hệ kép **Grass / Poison**, chịu **×2 từ Fire, Ice, Flying, Psychic**; kháng **Grass (×0.25)** và **Water, Electric, Fighting, Fairy (×0.5)**.\n"
        "- `Tangela` thuần hệ **Grass**, chịu **×2 từ Fire, Ice, Flying, Poison, Bug** (và có SpD chỉ 40 nên bị thiêu rụi cực nhanh bởi chiêu Special Fire/Ice!).\n"
        "- **Chiến thuật khắc chế:** Dùng `Charmeleon`/`Growlithe`/`Vulpix`/`Flareon` (`Flamethrower`/`Ember`), `Pidgeotto`/`Fearow`/`Doduo` (`Wing Attack`/`Aerial Ace`), hoặc `Kadabra`/`Hypno` (`Psybeam`/`Psychic` xuyên thủng cả Victreebel và Vileplume). Mang theo vài bình `Awakening`/`Paralyze Heal` hoặc `Chesto Berry` để hóa giải chuỗi `Sleep Powder`/`Stun Spore`.",
        "**Rainbow Badge (Huy hiệu Cầu Vồng)** — cho phép dùng **HM04 `Strength`** ngoài bản đồ, nâng ngưỡng phục tùng Pokémon trao đổi lên Lv.50 + **TM19 `Giga Drain`** + 2.900 Pokédollar.",
    )

    ch4_tm = db.render_tm_hm_table(
        [
            ("HM05", "flash", "Nhận từ Trợ lý Giáo sư Oak tại Route 2 (sau khi đi qua Diglett's Cave, yêu cầu bắt ≥10 loài Pokédex) — thắp sáng toàn bộ hang tối Rock Tunnel."),
            ("HM02", "fly", "Nhận từ cô gái ẩn cư tại căn nhà bí mật phía Tây Bắc Route 16 (dùng Cut mở lối) — dịch chuyển tức thời giữa các đô thị đã khám phá."),
            ("TM19", "giga-drain", "Phần thưởng đánh bại Gym 4 Erika — gây sát thương Grass Special (Power 75) và hồi 50% lượng sát thương gây ra thành HP."),
        ]
    )

    eevee_table = db.render_pokemon_table(
        [
            ("eevee", "Nhận miễn phí tại Tầng thượng Celadon Mansion (Lv.25) — linh hoạt chọn nhánh tiến hóa"),
            ("vaporeon", "Dùng Water Stone (mua tại Celadon Dept. Store) — Tanker Water siêu trâu (HP 130, SpA 110)"),
            ("jolteon", "Dùng Thunder Stone — Sát thủ tốc độ Electric hàng đầu Kanto (SPD 130, SpA 110)"),
            ("flareon", "Dùng Fire Stone — Sát thương Vật lý Fire bùng nổ (ATK 130, SpD 110)"),
        ],
        extra_col_header="Nhánh Tiến Hóa Kanto (Espeon/Umbreon/Leafeon/Glaceon/Sylveon mở ở Chương 10)",
    )

    parts.append(f"""### CHƯƠNG 4: HUY HIỆU CẦU VỒNG (RAINBOW BADGE) — ROCK TUNNEL, SÀO HUYỆT GAME CORNER & CELADON CITY

- **Khu vực:** Diglett's Cave, Route 2 (Đông), Route 9, Route 10, Rock Tunnel, Lavender Town (Nhá hàng), Route 8, Đường hầm Đông–Tây, Celadon City, Rocket Game Corner Hideout (B1F–B4F), Route 16 (nhà HM02 Fly)
- **Cấp độ khuyến nghị:** Lv. 24 → Lv. 30
- **Mục tiêu cốt truyện:** Lấy **HM05 `Flash`** và hóa thạch **`Old Amber`**, băng qua hang tối **Rock Tunnel**, tiếp nhận bí ẩn Tháp Ma tại **Lavender Town**, khám phá đại đô thị **Celadon City**, phá hủy **Sào huyệt Team Rocket dưới Game Corner** đánh bại **Giovanni lần 1** đoạt **`Silph Scope`**, và chinh phục **Gym 4: Erika**.

#### Diễn biến Cốt truyện & Chuỗi Nhiệm vụ (Quest Chain)
1. **Đường tắt Diglett's Cave & Chuẩn bị `Flash` + `Old Amber`:** Từ Route 11, đi xuyên qua **Diglett's Cave** trở về phần phía Đông của Route 2. Ghé trạm nghiên cứu gặp Trợ lý Giáo sư Oak (điều kiện ≥10 loài Pokédex) nhận **HM05 `Flash`**, đồng thời đi ngược lên cánh sau Bảo tàng Pewter dùng `Cut` lấy mảnh **`Old Amber`** (hóa thạch của `#142 Aerodactyl`).
2. **Route 9–10 & Hang Tối Rock Tunnel:** Quay về Cerulean City, chặt cây gai tiến về phía Đông qua Route 9 và Route 10 (nhìn thấy **Power Plant** bỏ hoang bên kia bờ sông cần `Surf` mới vào được — gợi mở nơi trú ngụ của Zapdos). Bước vào **Rock Tunnel** (2 tầng tối đen như mực), kích hoạt **`Flash`** để soi đường vượt qua hàng loạt Hiker và PokéManiac.
3. **Lavender Town — Lời Nguyền Tháp Ma (Nhá hàng Chương 5):** Bước ra khỏi Rock Tunnel là thị trấn u tịch **Lavender Town**, nơi đặt **Pokémon Tower** — nghĩa trang 7 tầng linh thiêng của vùng Kanto. Dân làng bàng hoàng kể về việc băng Team Rocket xông vào tháp sát hại một chú mẹ Marowak để trộm hộp sọ của Cubone và bắt giữ **Mr. Fuji**. Khi người chơi thử leo lên tầng 6, một bóng ma đáng sợ hiện ra với dòng chữ *"BIẾN ĐI!"* khiến Pokémon sợ hãi không thể tấn công — người chơi cần **`Silph Scope`** mới nhìn thấu được bản thể thật của linh hồn.
4. **Đô thị Sầm uất Celadon City:** Đi qua Route 8 và Đường hầm ngầm Đông–Tây tới **Celadon City** — trung tâm thương mại lớn nhất Kanto:
   - **Celadon Department Store (5 Tầng):** Mua Đá tiến hóa (`Fire/Water/Thunder/Leaf Stone`), TM quan trọng (`TM13 Ice Beam`, `TM24 Thunderbolt`, `TM35 Flamethrower` tại quầy đổi xu Game Corner), và đồ uống giải khát.
   - **Celadon Mansion:** Nói chuyện với bà lão tầng 1 nhận ấm trà **`Tea`** (chìa khóa mở toàn bộ 4 cổng Saffron City ở Chương 6); đi cửa sau leo lên tầng thượng nhận miễn phí **`#133 Eevee` (Lv.25)**!
   - **Route 16 (Phía Tây Celadon):** Chặt cây gai phía Bắc Snorlax để vào căn nhà ẩn nhận **HM02 `Fly`** (kỹ năng bay tức thời giữa mọi thành phố).
5. **Đột kích Sào huyệt Team Rocket dưới Game Corner (B1F–B4F):**
   - Nhận `Coin Case` tại nhà hàng, vào **Rocket Game Corner**, đánh bại tên lính gác đứng trước tấm áp phích rồi nhấn nút công tắc bí mật mở cầu thang xuống lòng đất.
   - Vượt mê cung **Băng chuyền Xoay Mũi Tên (Spin Tile Maze)** 4 tầng hầm, hạ gục Bậc thầy Cải trang **Petrel** để đoạt **`Lift Key`**, đi thang máy xuống phòng chỉ huy B4F.
   - **Đối đầu Thủ lĩnh Giovanni lần thứ nhất:** Lần đầu tiên bộ mặt lạnh lùng của ông trùm Team Rocket lộ diện. Đánh bại Giovanni, ông ta thản nhiên bỏ đi nhưng để rơi thiết bị **`Silph Scope`** vừa cướp được từ Silph Co.
6. **Thử thách Celadon City Gym:** Cắt bụi cây phía Nam thành phố bước vào khu vườn kính ngập tràn hoa cỏ của **Erika** — tiểu thư quý tộc thanh lịch yêu thích nghệ thuật cắm hoa và Pokémon hệ Cỏ.

#### Quà Tặng Đặc Biệt Celadon Mansion — `#133 Eevee` & 3 Nhánh Tiến Hóa Kanto (Chuẩn `pokemon_roster.json`)

{eevee_table}

#### Hệ Sinh Thái Pokémon Hoang Dã Chương 4
| Khu vực | Pokémon Hoang dã (Hệ) | Cấp độ | Ghi chú Sinh thái |
| :--- | :--- | :---: | :--- |
| **Diglett's Cave** | `#050 Diglett` (Ground), `#051 Dugtrio` (Ground — Hiếm 5%) | Lv. 15–31 | Bãi luyện tốc độ SPD (EV Speed) kinh điển của Kanto |
| **Route 9 & Route 10** | `#100 Voltorb` (Electric), `#021 Spearow` / `#022 Fearow`, `#023 Ekans` / `#027 Sandshrew` | Lv. 13–17 | Nhá hàng Power Plant ngay sát bờ sông phía Bắc Route 10 |
| **Rock Tunnel (1F–B1F)** | `#041 Zubat`, `#074 Geodude`, `#066 Machop` (Fighting), `#095 Onix` (Rock/Ground) | Lv. 13–17 | Nguồn bắt `Machop` (tiến hóa thành `Machamp`) để khắc Kangaskhan của Giovanni và Norman về sau |
| **Route 7 & Route 8** | `#058 Growlithe` (Fire), `#037 Vulpix` (Fire), `#052 Meowth`, `#023 Ekans`, `#063 Abra` | Lv. 15–20 | Nguồn bắt Pokémon hệ Fire xuất sắc trước khi thách đấu Gym 4 Erika |

{petrel_hideout}
{gio_1}
{erika_battle}

#### Bảng TM/HM Thưởng Chương 4 (Chuẩn `moves_database.json`)
{ch4_tm}

---
""")

    # =========================================================================
    # CHƯƠNG 5
    # =========================================================================
    blue_ch5_a = db.render_battle_block(
        "Trận 5.1A — Kình địch Blue tại Tầng 2 Pokémon Tower (Nếu Player chọn Bulbasaur)",
        [
            {"key": "pidgeotto", "lv": 25, "ability": "keen-eye", "item": "Không có", "moves": ["sand-attack", "gust", "quick-attack", "whirlwind"], "role": "Tiên phong hệ Flying."},
            {"key": "gyarados", "lv": 23, "ability": "intimidate", "item": "Không có", "moves": ["thrash", "bite", "leer", "dragon-rage"], "role": "Intimidate hạ ATK, Dragon Rage luôn gây cố định 40 sát thương cực đau ở Lv.23!"},
            {"key": "exeggcute", "lv": 22, "ability": "chlorophyll", "item": "Không có", "moves": ["barrage", "hypnosis", "reflect", "leech-seed"] if "barrage" in db.moves else ["confusion", "hypnosis", "reflect", "leech-seed"], "role": "Gây Ngủ bằng Hypnosis và dựng tường Reflect."},
            {"key": "kadabra", "lv": 20, "ability": "synchronize", "item": "Không có", "moves": ["confusion", "disable", "psybeam", "recover"], "role": "SpA 120 với Psybeam khắc hệ Poison của Ivysaur."},
            {"key": "charmeleon", "lv": 25, "ability": "blaze", "item": "Không có", "moves": ["ember", "metal-claw", "smokescreen", "rage"], "role": "Át chủ bài hệ Fire."},
        ],
        "Blue lần đầu đưa **`Gyarados`** (BST 540, yếu **Electric ×4**, **Rock ×2**) và `Exeggcute` (yếu **Bug ×4**, **Fire/Ice/Flying/Poison/Ghost/Dark ×2**) vào đội hình. Hãy chuẩn bị 1 Pokémon hệ Electric (`Pikachu`/`Jolteon`/`Voltorb`) hạ chớp nhoáng cả `Pidgeotto` lẫn `Gyarados`, và cẩn trọng chiêu **Dragon Rage** (cố định 40 HP sát thương!).",
        "900 Pokédollar + Khoảnh khắc trầm lắng hé lộ sự trưởng thành của Blue.",
    )
    blue_ch5_b = db.render_battle_block(
        "Trận 5.1B — Kình địch Blue tại Tầng 2 Pokémon Tower (Nếu Player chọn Charmander)",
        [
            {"key": "pidgeotto", "lv": 25, "ability": "keen-eye", "item": "Không có", "moves": ["sand-attack", "gust", "quick-attack", "whirlwind"], "role": "Tiên phong hệ Flying."},
            {"key": "growlithe", "lv": 23, "ability": "intimidate", "item": "Không có", "moves": ["bite", "roar", "ember", "leer"], "role": "Giảm ATK bằng Intimidate và gây sát thương Fire."},
            {"key": "exeggcute", "lv": 22, "ability": "chlorophyll", "item": "Không có", "moves": ["confusion", "hypnosis", "reflect", "leech-seed"], "role": "Dựng Reflect và gây Ngủ."},
            {"key": "kadabra", "lv": 20, "ability": "synchronize", "item": "Không có", "moves": ["confusion", "disable", "psybeam", "recover"], "role": "Tấn công Special mạnh, DEF vật lý rất mỏng."},
            {"key": "wartortle", "lv": 25, "ability": "torrent", "item": "Không có", "moves": ["water-gun", "bite", "withdraw", "rapid-spin"], "role": "Át chủ bài hệ Water chống chịu tốt."},
        ],
        "Dùng `Charmeleon` đốt nhanh `Exeggcute`, dùng `Vaporeon`/`Gyarados`/`Diglett` xử lý `Growlithe`, và dùng `Jolteon`/`Pikachu`/`Gloom` kết liễu `Pidgeotto` và `Wartortle`.",
        "900 Pokédollar + Khoảnh khắc trầm lắng của Blue.",
    )
    blue_ch5_c = db.render_battle_block(
        "Trận 5.1C — Kình địch Blue tại Tầng 2 Pokémon Tower (Nếu Player chọn Squirtle)",
        [
            {"key": "pidgeotto", "lv": 25, "ability": "keen-eye", "item": "Không có", "moves": ["sand-attack", "gust", "quick-attack", "whirlwind"], "role": "Tiên phong hệ Flying."},
            {"key": "gyarados", "lv": 23, "ability": "intimidate", "item": "Không có", "moves": ["thrash", "bite", "leer", "dragon-rage"], "role": "Áp lực Intimidate và Dragon Rage 40 sát thương chuẩn."},
            {"key": "growlithe", "lv": 22, "ability": "intimidate", "item": "Không có", "moves": ["bite", "roar", "ember", "leer"], "role": "Hạ ATK tiếp lần 2 bằng Intimidate."},
            {"key": "kadabra", "lv": 20, "ability": "synchronize", "item": "Không có", "moves": ["confusion", "disable", "psybeam", "recover"], "role": "Sát thương Psychic cao bằng Psybeam."},
            {"key": "ivysaur", "lv": 25, "ability": "overgrow", "item": "Không có", "moves": ["vine-whip", "razor-leaf", "leech-seed", "sleep-powder"], "role": "Át chủ bài Grass/Poison gây Ngủ và hút máu."},
        ],
        "Khắc chế `Gyarados` bằng chiêu **Electric (×4)**, dùng `Wartortle` hạ `Growlithe` và `Kadabra` (bằng `Bite` Dark ×2!), sau đó dùng Pokémon hệ Fire/Flying/Psychic hạ nhanh `Ivysaur`.",
        "900 Pokédollar + Khoảnh khắc trầm lắng của Blue.",
    )

    marowak_boss = db.render_battle_block(
        "TRẬN CAO TRÀO 5.2 — LINH HỒN MẸ MAROWAK (Tầng 6 Pokémon Tower — Sau khi dùng Silph Scope)",
        [
            {
                "key": "marowak",
                "lv": 30,
                "ability": "rock-head",
                "item": "Thick Club (Tăng sức mạnh ký ức — Không rơi, Không thể bắt bằng Poké Ball)",
                "moves": ["bonemerang", "bone-club", "headbutt", "thrash"],
                "role": "Boss Cốt truyện bất khả xâm phạm (Uncatchable Spirit); Bonemerang đánh 2 lần liên tiếp (50×2 = 100 Power) cực uy lực!",
            }
        ],
        "`Marowak` thuần hệ **Ground**, yếu **Water (×2), Grass (×2), Ice (×2)** và **miễn nhiễm Electric (×0)**, kháng **Poison, Rock (×0.5)**. Vì **Bonemerang** đánh 2 lượt xuyên qua cả Substitute/Sturdy, hãy tung Pokémon hệ **Flying** hoặc có **Levitate** (`Pidgeotto`, `Gyarados`, `Haunter`) để miễn nhiễm hoàn toàn Ground (×0), hoặc dùng Pokémon hệ **Water/Grass** đánh Special vào SpD 80 (thấp hơn DEF 110) để nhanh chóng giải thoát linh hồn người mẹ tội nghiệp.",
        "Linh hồn Marowak mỉm cười tan biến trong ánh sáng siêu thoát, mở cầu thang lên Tầng 7 giải cứu Mr. Fuji + Thành tựu cốt truyện **'Khúc Ru Lavender'**.",
    )

    ariana_tower = db.render_battle_block(
        "Trận 5.3 (Mini-Boss Team Rocket) — Nữ Chỉ Huy Ariana tại Đỉnh Pokémon Tower (Tầng 7)",
        [
            {"key": "arbok", "lv": 28, "ability": "intimidate", "item": "Không có", "moves": ["glare", "bite", "acid", "screech"], "role": "Gây Tê liệt xuyên hệ bằng Glare và giảm ATK khi ra sân."},
            {"key": "vileplume", "lv": 30, "ability": "chlorophyll", "item": "Không có", "moves": ["giga-drain", "sleep-powder", "acid", "petal-dance"], "role": "Kiểm soát trận đấu bằng Sleep Powder và Giga Drain."},
        ],
        "Cả `Arbok` lẫn `Vileplume` đều mang hệ **Poison**, chịu **×2 từ Psychic**! Một chú `Kadabra`/`Hypno`/`Mr. Mime` (hoặc Pokémon hệ Fire/Flying cho Vileplume và Ground cho Arbok) sẽ nhanh chóng đánh tan đội hình giữ con tin của Ariana.",
        "1.800 Pokédollar + Giải cứu thành công **Mr. Fuji** → Nhận bảo vật **`Poké Flute`** tại Pokémon House!",
    )

    snorlax_enc = db.render_battle_block(
        "SỰ KIỆN TĨNH 5.4 — ĐÁNH THỨC NGƯỜI KHỔNG LỒ NGỦ SAY #143 SNORLAX (Route 12 & Route 16)",
        [
            {
                "key": "snorlax",
                "lv": 30,
                "ability": "thick-fat",
                "item": "Chesto Berry (Tự tỉnh dậy ngay lần đầu dùng Rest!)",
                "moves": ["headbutt", "yawn", "rest", "snore"],
                "role": "Bức tường HP 160 / SpD 110 khổng lồ! Kháng một nửa Fire & Ice nhờ Thick Fat, liên tục hồi đầy HP bằng Rest.",
            }
        ],
        "`Snorlax` thuần hệ **Normal**, chỉ yếu duy nhất **Fighting (×2)** và **miễn nhiễm Ghost (×0)**. Tuy nhiên DEF vật lý gốc chỉ 65 (so với SpD 110), nên dùng đòn vật lý vừa phải (tránh OHKO nếu muốn bắt!) để đưa về vạch đỏ. **Mẹo bắt chuẩn xác (Capture Rate = 25):** Dùng `Haunter`/`Gengar` miễn nhiễm hoàn toàn `Headbutt` và `Snore` (Normal ×0!), gây Ngủ hoặc Tê liệt ngay sau khi Snorlax tiêu thụ `Chesto Berry`, rồi ném `Great Ball` hoặc `Ultra Ball`. Có tổng cộng **2 cơ hội bắt Snorlax** (Route 12 và Route 16).",
        "Sở hữu một trong những Pokémon mạnh nhất cốt truyện Kanto (**BST 540**) + Mở thông hoàn toàn **Route 12** và **Route 17 Cycling Road** hướng về Fuchsia City!",
    )

    koga_battle = db.render_battle_block(
        "GYM 5: THỦ LĨNH KOGA — BẬC THẦY NHẪN THUẬT HỆ ĐỘC (POISON) — FUCHSIA CITY GYM",
        [
            {
                "key": "koffing",
                "lv": 37,
                "ability": "levitate",
                "item": "Không có",
                "moves": ["sludge", "smokescreen", "self-destruct", "toxic"],
                "role": "Rải Toxic, giảm độ chính xác bằng Smokescreen và sẵn sàng Self-Destruct (Power 200).",
            },
            {
                "key": "muk",
                "lv": 39,
                "ability": "sticky-hold",
                "item": "Không có",
                "moves": ["sludge", "minimize", "acid-armor", "toxic"],
                "role": "Cực kỳ khó chịu nếu để cộng dồn Minimize (Né tránh) và Acid Armor (+2 DEF)! Yếu Ground & Psychic (×2).",
            },
            {
                "key": "koffing",
                "lv": 37,
                "ability": "levitate",
                "item": "Không có",
                "moves": ["sludge", "smokescreen", "self-destruct", "toxic"],
                "role": "Bẫy tự nổ thứ hai làm hao hụt đội hình trước khi Weezing ra sân.",
            },
            {
                "key": "weezing",
                "lv": 43,
                "ability": "levitate",
                "item": "Sitrus Berry (Hồi 25% HP khi HP ≤ 50%)",
                "moves": ["sludge", "smokescreen", "toxic", "self-destruct"],
                "role": "Át chủ bài Lv.43 có DEF 120 cực cứng và Levitate miễn nhiễm Ground; có thể tung Self-Destruct khi thấp máu.",
            },
        ],
        "**Bẫy chiến thuật lớn nhất của Gym 5 Koga:** Dù toàn đội hình đều thuần hệ **Poison** (trên lý thuyết yếu **Ground ×2** và **Psychic ×2**), nhưng cả **2 `Koffing` và át chủ bài `Weezing` đều sở hữu nội tại `Levitate` miễn nhiễm hoàn toàn hệ Ground (×0)!** Chỉ duy nhất `Muk` dính sát thương từ `Dig`/`Earthquake`. "
        "- **Khắc chế tối ưu:** (1) Dùng Pokémon hệ **Psychic** (`Kadabra`/`Alakazam`, `Hypno`, `Mr. Mime`, `Starmie`, `Exeggutor`) tung `Psychic`/`Psybeam` — đánh thẳng vào **điểm yếu ×2 xuyên qua `Levitate`** lẫn chỉ số SpD thấp hơn DEF (Weezing DEF 120 nhưng SpD chỉ 70!). (2) Chiêu **`Shock Wave`** hoặc **`Aerial Ace`** (độ chính xác tuyệt đối) khắc chế triệt để trò `Minimize` của `Muk` và `Smokescreen` của `Weezing`. (3) Pokémon hệ **Steel** (`Magneton`) miễn nhiễm hoàn toàn chiêu Poison (`Toxic`/`Sludge` ×0!) và kháng `Self-Destruct` (×0.5)!",
        "**Soul Badge (Huy hiệu Linh Hồn)** — cho phép dùng **HM03 `Surf`** ngoài bản đồ, tăng 10% DEF cho đội hình trong PvE + **TM06 `Toxic`** + 4.300 Pokédollar.",
    )

    ch5_tm = db.render_tm_hm_table(
        [
            ("HM03", "surf", "Nhận tại Secret House khu vực phía Tây Safari Zone — lướt sóng trên toàn bộ biển và sông Kanto, đồng thời là chiêu Water Special cực mạnh (Power 90, Acc 100%)."),
            ("HM04", "strength", "Nhận từ Warden Fuchsia City sau khi trả lại bộ răng vàng Gold Teeth (nhặt gần Secret House Safari Zone) — đẩy tảng đá mở đường trong Seafoam Islands và Victory Road."),
            ("TM06", "toxic", "Phần thưởng đánh bại Gym 5 Koga — gây Trúng độc Nặng (Badly Poisoned), sát thương tăng dần theo từng lượt."),
        ]
    )

    parts.append(f"""### CHƯƠNG 5: BÍ ẨN THÁP MA & HUY HIỆU LINH HỒN (SOUL BADGE) — LAVENDER & FUCHSIA CITY

- **Khu vực:** Pokémon Tower (1F–7F), Route 12–15, Route 16–18 (Cycling Road), Fuchsia City, Safari Zone (4 Phân khu)
- **Cấp độ khuyến nghị:** Lv. 28 → Lv. 43
- **Mục tiêu cốt truyện:** Dùng **`Silph Scope`** phá giải bí ẩn **Pokémon Tower**, siêu thoát linh hồn mẹ **Marowak**, cứu **Mr. Fuji** nhận **`Poké Flute`**, đánh thức **`#143 Snorlax`**, vượt Safari Zone thu **HM03 `Surf`** & **HM04 `Strength`**, và chinh phục **Gym 5: Koga**.

#### Diễn biến Cốt truyện & Chuỗi Nhiệm vụ (Quest Chain)
1. **Hành trình Siêu thoát tại Pokémon Tower (7 Tầng):**
   - Mang theo **`Silph Scope`**, quay lại Lavender Town tiến vào ngọn tháp 7 tầng phủ sương tím. Tại tầng 2, chạm trán **Blue** trong một khung cảnh tĩnh lặng khác thường (Blue thoáng hỏi lý do Player đến đây, ẩn giấu nỗi mất mát riêng).
   - Vượt các Channeler bị oán linh khống chế từ tầng 3 đến tầng 5 (tầng 5 có **Vòng tròn Thanh tẩy** hồi 100% HP/PP miễn phí ngay trong phụ bản).
   - **Cao trào Tầng 6:** Bóng ma chặn cầu thang nay bị `Silph Scope` giải trừ ảo ảnh, hiện nguyên hình là **Linh hồn Mẹ `#105 Marowak` (Lv.30)** đã hy sinh khi bảo vệ con mình là Cubone trước sự tàn bạo của Team Rocket. Sau trận chiến đầy xúc động, linh hồn người mẹ yên lòng tan vào ánh sáng ấm áp.
   - **Tầng 7:** Đánh bại Nữ chỉ huy **Ariana** cùng 3 Rocket Grunt, giải cứu **Mr. Fuji** trở về Pokémon House. Để tri ân, ông trao tặng **`Poké Flute`** (cây sáo cổ đánh thức mọi Pokémon ngủ say trong và ngoài trận đấu).
2. **Đánh thức Snorlax & Hai Con Đường tới Fuchsia City:**
   - Người chơi có thể chọn tuyến Đông qua **Route 12–15** (cầu gỗ ven biển câu cá, lấy **`Super Rod`** và gặp Trợ lý Oak tại Route 15 nhận **`Exp. Share`** khi có ≥30 loài Pokédex) hoặc tuyến Tây qua **Route 16–17–18 (Cycling Road)** bằng xe đạp trượt dốc. Cả hai tuyến đều có một chú **`#143 Snorlax` (Lv.30)** nằm chắn ngang; thổi **`Poké Flute`** để đánh thức và bắt giữ!
3. **Fuchsia City & Thám hiểm Safari Zone:**
   - Tới thành phố sinh thái phía Nam Kanto. Ghé nhà Fishing Guru nhận **`Good Rod`**.
   - Bước vào **Safari Zone** (phí 500 Pokédollar cho 30 Safari Ball và giới hạn 600 bước — trong MMO có bảng xếp hạng **Safari Hunter** hàng tuần). Băng qua 4 phân khu (Center → East → North → West) săn các loài cực hiếm (`Chansey`, `Tauros`, `Kangaskhan`, `Scyther`, `Pinsir`, `Dratini`), nhặt bộ răng vàng **`Gold Teeth`** và bước vào **Secret House** nhận **HM03 `Surf`**.
   - Mang **`Gold Teeth`** trả cho ông quản khu Warden tại Fuchsia City để nhận **HM04 `Strength`**.
4. **Mê cung Tường Vô Hình & Thử thách Fuchsia Gym:**
   - Toàn bộ sàn đấu Fuchsia Gym được chia cắt bởi những **Bức tường kính vô hình** (khi di chuyển sát tường sẽ hiện chấm phản quang mờ nhạt; người chơi cần đi vòng theo mép tường bên phải và phía trên để vòng vào tâm võ đài).
   - Đối đầu **Koga** — Bậc thầy Nhẫn giả hệ Độc, người luôn kết hợp chiến thuật bào mòn trạng thái (`Toxic`), gây mù (`Smokescreen`/`Minimize`) và bom tự nổ (`Self-Destruct`).

#### Hệ Sinh Thái Pokémon Hoang Dã Chương 5
| Khu vực | Pokémon Hoang dã (Hệ) | Cấp độ | Ghi chú Sinh thái |
| :--- | :--- | :---: | :--- |
| **Pokémon Tower (3F–7F)** | `#092 Gastly` (Ghost/Poison), `#093 Haunter` (Ghost/Poison), `#104 Cubone` (Ground) | Lv. 13–20 | Nơi duy nhất bắt `Gastly`/`Haunter` và `Cubone` trong cốt truyện chính |
| **Route 12–18** | `#084 Doduo` (Normal/Flying), `#048 Venonat` (Bug/Poison), `#043 Oddish`/`#044 Gloom`, `#069 Bellsprout`/`#070 Weepinbell`, `#132 Ditto` (Normal) | Lv. 22–30 | `Dodrio` là Pokémon hệ Flying vật lý nhanh mạnh nhất Kanto; `Ditto` bắt ở Route 13–15 phục vụ lai giống ở Sevii |
| **Safari Zone (4 Phân khu)** | `#111 Rhyhorn`, `#102 Exeggcute`, `#113 Chansey` (Hiếm 4%), `#128 Tauros` (Hiếm 4%), `#115 Kangaskhan` (Hiếm 4%), `#123 Scyther` (Hiếm 4%), `#127 Pinsir` (Hiếm 4%), `#147 Dratini` (Câu bằng Super Rod) | Lv. 22–33 | Kho báu Pokémon mạnh bậc nhất toàn vùng Kanto trước Liên minh |

{blue_ch5_a}
{blue_ch5_b}
{blue_ch5_c}
{marowak_boss}
{ariana_tower}
{snorlax_enc}
{koga_battle}

#### Bảng TM/HM Thưởng Chương 5 (Chuẩn `moves_database.json`)
{ch5_tm}

---
""")

    return "\n".join(parts)
