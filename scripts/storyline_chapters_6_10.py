"""Chapters 6 to 10 (Saffron -> Sevii/Cerulean/Mew) and Part 4 (Season 2 Johto & Season 3 Hoenn)."""

from __future__ import annotations

from storyline_lib import CanonicalDB


def build_chapters_6_to_10_and_part4(db: CanonicalDB) -> str:
    parts: list[str] = []

    # =========================================================================
    # CHƯƠNG 6
    # =========================================================================
    dojo_table = db.render_pokemon_table(
        [
            ("hitmonlee", "Chuyên gia đá cước (ATK 120, SPD 87) — sở hữu High Jump Kick, Mega Kick, Reckless"),
            ("hitmonchan", "Chuyên gia quyền anh (ATK 105, SpD 110) — bộ 3 đấm nguyên tố Fire/Ice/Thunder Punch + Iron Fist"),
        ],
        extra_col_header="Phần thưởng chọn 1 trong 2 tại Fighting Dojo (Lv.25)",
    )

    lapras_table = db.render_pokemon_table(
        [
            ("lapras", "Quà tặng miễn phí tại Tầng 7 Silph Co. (Lv.25) — HP 130 cực trâu, gánh đội hoàn hảo cho Gym 7, Gym 8 và Lance!"),
        ],
        extra_col_header="Vai trò Cốt truyện & Endgame",
    )

    koichi_dojo = db.render_battle_block(
        "Trận 6.0 — Võ Sư Koichi (Karate Master) — Võ Đường Fighting Dojo (Saffron City)",
        [
            {"key": "hitmonlee", "lv": 37, "ability": "limber", "item": "Không có", "moves": ["high-jump-kick", "rolling-kick", "brick-break", "focus-energy"], "role": "Sát thương Vật lý rất mạnh (ATK 120), cẩn thận High Jump Kick Power 130!"},
            {"key": "hitmonchan", "lv": 37, "ability": "iron-fist", "item": "Không có", "moves": ["fire-punch", "ice-punch", "thunder-punch", "mach-punch"], "role": "Bộ 3 cú đấm nguyên tố được tăng 1.2× từ Iron Fist + Mach Punch đánh ưu tiên!"},
        ],
        "Cả `Hitmonlee` và `Hitmonchan` đều thuần hệ **Fighting**, yếu **Flying (×2), Psychic (×2), Fairy (×2)**. Dùng **`Kadabra`/`Alakazam`/`Hypno`/`Mr. Mime`** (`Psychic`) hoặc **`Pidgeot`/`Dodrio`/`Fearow`** (`Wing Attack`/`Drill Peck` — cẩn thận `Ice Punch`/`Thunder Punch` từ Hitmonchan!) để hạ nhanh cả hai võ sĩ.",
        "Chọn miễn phí 1 trong 2 Pokémon chiến binh (Lv.25): **`#106 Hitmonlee`** hoặc **`#107 Hitmonchan`**!",
    )

    archer_silph = db.render_battle_block(
        "Trận 6.1 (Mini-Boss Team Rocket) — Phó Thủ Lĩnh Archer chặn Cửa Tầng 10 Silph Co.",
        [
            {"key": "golbat", "lv": 36, "ability": "inner-focus", "item": "Không có", "moves": ["wing-attack", "bite", "confuse-ray", "poison-fang"], "role": "Tốc độ cao (SPD 90), gây Hỗn loạn và Trúng độc nặng."},
            {"key": "magneton", "lv": 36, "ability": "sturdy", "item": "Không có", "moves": ["thunderbolt", "thunder-wave", "tri-attack", "supersonic"], "role": "Hệ kép Electric/Steel kháng tới 11 hệ! Điểm yếu chí mạng là Ground (×4)."},
            {"key": "magmar", "lv": 38, "ability": "flame-body", "item": "Không có", "moves": ["flamethrower", "fire-punch", "confuse-ray", "smokescreen"], "role": "Át chủ bài SpA 100 thiêu đốt đội hình đối phương nếu không hạ nhanh bằng Water/Ground/Rock."},
        ],
        "Dùng Pokémon hệ **Ground** (`Dig`/`Earthquake`) quét sạch `Magneton` (×4, cẩn thận `Sturdy` còn 1 HP!) và `Magmar` (×2); dùng **Electric/Ice/Rock/Psychic** hạ `Golbat`.",
        "2.280 Pokédollar + Mở thông đường lên cầu thang và tấm dịch chuyển tới Tầng 7 & Tầng 11.",
    )

    blue_ch6_a = db.render_battle_block(
        "Trận 6.2A — Kình địch Blue tại Tầng 7 Silph Co. (Nếu Player chọn Bulbasaur)",
        [
            {"key": "pidgeot", "lv": 37, "ability": "keen-eye", "item": "Không có", "moves": ["wing-attack", "quick-attack", "feather-dance", "sand-attack"], "role": "Tiến hóa hoàn chỉnh, tốc độ cao SPD 101 và giảm ATK bằng Feather Dance."},
            {"key": "gyarados", "lv": 38, "ability": "intimidate", "item": "Không có", "moves": ["thrash", "bite", "hydro-pump", "dragon-rage"], "role": "Uy hiếp cực lớn với Hydro Pump và Intimidate."},
            {"key": "exeggcute", "lv": 35, "ability": "chlorophyll", "item": "Không có", "moves": ["confusion", "hypnosis", "leech-seed", "solar-beam"], "role": "Hỗ trợ gây Ngủ và hút máu."},
            {"key": "alakazam", "lv": 35, "ability": "synchronize", "item": "Không có", "moves": ["psybeam", "future-sight", "recover", "disable"], "role": "SpA 135, SPD 120 cực nguy hiểm — khắc tinh của Venusaur!"},
            {"key": "charizard", "lv": 40, "ability": "blaze", "item": "Không có", "moves": ["flamethrower", "wing-attack", "slash", "smokescreen"], "role": "Át chủ bài cấp 3 Lv.40 mang sức mạnh Fire/Flying vượt trội."},
        ],
        "Đội hình Blue đã lột xác hoàn toàn với `Pidgeot`, `Alakazam` và `Charizard` Lv.40! Mang theo **`Jolteon`/`Magneton`/`Raichu`** để đánh ×4 lên `Gyarados` và ×2 lên `Pidgeot`/`Charizard`; dùng **`Snorlax`** (`Body Slam`/`Headbutt` đánh vào DEF 45 siêu mỏng của `Alakazam`!) và **`Lapras`/`Vaporeon`/`Rhydon`** hạ gục `Charizard` (yếu Rock ×4!).",
        "1.440 Pokédollar + Nhận miễn phí **`#131 Lapras` (Lv.25)** ngay bên cạnh phòng họp!",
    )
    blue_ch6_b = db.render_battle_block(
        "Trận 6.2B — Kình địch Blue tại Tầng 7 Silph Co. (Nếu Player chọn Charmander)",
        [
            {"key": "pidgeot", "lv": 37, "ability": "keen-eye", "item": "Không có", "moves": ["wing-attack", "quick-attack", "feather-dance", "sand-attack"], "role": "Tốc độ cao và phá ATK bằng Feather Dance."},
            {"key": "growlithe", "lv": 38, "ability": "intimidate", "item": "Không có", "moves": ["flamethrower", "take-down", "bite", "agility"], "role": "Tăng tốc bằng Agility và phun Flamethrower."},
            {"key": "exeggcute", "lv": 35, "ability": "chlorophyll", "item": "Không có", "moves": ["confusion", "hypnosis", "leech-seed", "solar-beam"], "role": "Gây Ngủ và rỉa máu."},
            {"key": "alakazam", "lv": 35, "ability": "synchronize", "item": "Không có", "moves": ["psybeam", "future-sight", "recover", "disable"], "role": "Sát thương Psychic cực lớn, DEF vật lý chỉ 45."},
            {"key": "blastoise", "lv": 40, "ability": "torrent", "item": "Không có", "moves": ["water-pulse", "bite", "withdraw", "protect"], "role": "Át chủ bài Lv.40 có phòng thủ cực dày (DEF 100, SpD 105)."},
        ],
        "Dùng `Charizard` đốt nhanh `Exeggcute`, dùng `Snorlax` nghiền nát `Alakazam` bằng đòn vật lý, và dùng Pokémon hệ Electric/Grass (như `Jolteon`/`Raichu`/`Vileplume`) xử lý `Pidgeot` và `Blastoise`.",
        "1.440 Pokédollar + Nhận miễn phí **`#131 Lapras` (Lv.25)**!",
    )
    blue_ch6_c = db.render_battle_block(
        "Trận 6.2C — Kình địch Blue tại Tầng 7 Silph Co. (Nếu Player chọn Squirtle)",
        [
            {"key": "pidgeot", "lv": 37, "ability": "keen-eye", "item": "Không có", "moves": ["wing-attack", "quick-attack", "feather-dance", "sand-attack"], "role": "Gây áp lực tốc độ và hạ ATK."},
            {"key": "gyarados", "lv": 38, "ability": "intimidate", "item": "Không có", "moves": ["thrash", "bite", "hydro-pump", "dragon-rage"], "role": "Sức mạnh tấn công kép đe dọa toàn đội."},
            {"key": "growlithe", "lv": 35, "ability": "intimidate", "item": "Không có", "moves": ["flamethrower", "take-down", "bite", "agility"], "role": "Gây sát thương Fire ổn định."},
            {"key": "alakazam", "lv": 35, "ability": "synchronize", "item": "Không có", "moves": ["psybeam", "future-sight", "recover", "disable"], "role": "Tốc độ SPD 120 và SpA 135 cực mạnh."},
            {"key": "venusaur", "lv": 40, "ability": "overgrow", "item": "Không có", "moves": ["razor-leaf", "sleep-powder", "growth", "leech-seed"], "role": "Át chủ bài Lv.40 cực kỳ bền bỉ với Sleep Powder + Leech Seed."},
        ],
        "Dùng Pokémon hệ Electric hạ nhanh `Gyarados` (×4) và `Pidgeot` (×2), dùng `Blastoise` (`Surf` + `Ice Beam` mua tại Celadon!) khắc chế cả `Growlithe` lẫn `Venusaur` (Ice ×2!), và dùng đòn vật lý tốc độ/Snorlax hạ `Alakazam`.",
        "1.440 Pokédollar + Nhận miễn phí **`#131 Lapras` (Lv.25)**!",
    )

    gio_2 = db.render_battle_block(
        "TRẬN BOSS GIOVANNI (LẦN 2) — PHÒNG CHỦ TỊCH TẦNG 11 SILPH CO.",
        [
            {"key": "nidorino", "lv": 37, "ability": "poison-point", "item": "Không có", "moves": ["horn-attack", "double-kick", "poison-sting", "fury-attack"], "role": "Tấn công vật lý đa hệ, có 30% gây Độc khi chạm vào."},
            {"key": "kangaskhan", "lv": 35, "ability": "early-bird", "item": "Không có", "moves": ["mega-punch", "bite", "rage", "tail-whip"], "role": "HP 105 dày dặn, phản công mạnh với Mega Punch STAB."},
            {"key": "rhyhorn", "lv": 37, "ability": "rock-head", "item": "Không có", "moves": ["rock-blast", "scary-face", "stomp", "take-down"], "role": "Phòng thủ vật lý tốt nhưng cực yếu Water/Grass (×4)."},
            {"key": "nidoqueen", "lv": 41, "ability": "poison-point", "item": "Sitrus Berry (Hồi 25% HP khi HP ≤ 50%)", "moves": ["body-slam", "double-kick", "poison-sting", "bite"], "role": "Át chủ bài BST 505 rất toàn diện (HP 90, DEF 87, SpD 85), có Body Slam gây Tê liệt 30%."},
        ],
        "Toàn đội của Giovanni tại Silph Co. đều cực dễ bị khắc bởi bộ đôi **Water/Ice (`Surf`/`Ice Beam` từ Blastoise, Lapras, Vaporeon, Starmie)** và **Ground/Psychic**: `Surf` đánh **×4 lên `Rhyhorn`** và **×2 lên `Nidoqueen`**; `Psychic` đánh **×2 lên `Nidorino` và `Nidoqueen`**; `Fighting` (`Brick Break`/`High Jump Kick` từ Hitmonlee/Hitmonchan/Machamp) đánh **×2 lên `Kangaskhan` và `Rhyhorn`**!",
        "4.100 Pokédollar + Giải cứu Chủ tịch Silph Co. → Nhận nguyên mẫu độc nhất **`Master Ball`** (tỷ lệ bắt 100%) + Team Rocket rút sạch khỏi Saffron City!",
    )

    sabrina_battle = db.render_battle_block(
        "GYM 6: THỦ LĨNH SABRINA — CHUYÊN GIA HỆ TÂM LINH (PSYCHIC) — SAFFRON CITY GYM",
        [
            {"key": "kadabra", "lv": 38, "ability": "synchronize", "item": "Không có", "moves": ["psybeam", "calm-mind", "future-sight", "recover"], "role": "SpA 120, SPD 105; tăng sức mạnh bằng Calm Mind rồi hồi phục bằng Recover."},
            {"key": "mr-mime", "lv": 37, "ability": "filter", "item": "Không có", "moves": ["barrier", "magical-leaf", "baton-pass", "psybeam"], "role": "Hệ kép Psychic/Fairy! Dựng Barrier (+2 DEF) rồi truyền sang Alakazam bằng Baton Pass!"},
            {"key": "venomoth", "lv": 38, "ability": "shield-dust", "item": "Không có", "moves": ["psybeam", "leech-life", "supersonic", "gust"], "role": "Hệ Bug/Poison gây Hỗn loạn bằng Supersonic và hút máu bằng Leech Life (Power 80!)."},
            {"key": "alakazam", "lv": 43, "ability": "synchronize", "item": "Sitrus Berry (Hồi 25% HP khi HP ≤ 50%)", "moves": ["psychic", "calm-mind", "future-sight", "recover"], "role": "Át chủ bài BST 500, SpA 135, SPD 120! Chỉ cần 1 lần Calm Mind là có thể quét sạch đội hình thiếu chống chịu Special."},
        ],
        "**Phân tích Khắc hệ chuẩn 18 Hệ (`types_18.json`):**\n"
        "- `Kadabra` & `Alakazam` (thuần **Psychic**) yếu **Bug (×2), Ghost (×2), Dark (×2)** — và điểm chí mạng lớn nhất của chúng là **DEF vật lý cực giấy (30 và 45!)**. Một đòn vật lý mạnh như `Shadow Ball`/`Crunch`/`Bite`/`Return`/`Body Slam` từ **`Snorlax`**, **`Gyarados`** (`Bite`/`Crunch`), **`Jolteon`** (`Pin Missile`), **`Scyther`** (`X-Scissor`) hay **`Gengar`** (`Shadow Ball` — cẩn thận tốc độ và Psychic ×2 ngược lại!) sẽ hạ gục trong 1–2 lượt!\n"
        "- **Đặc biệt lưu ý `#122 Mr. Mime`:** Trong hệ thống 18 hệ hiện đại, Mr. Mime mang hệ kép **Psychic / Fairy**, do đó **trung hòa hoàn toàn Dark (×1) và Bug (×1)**, chỉ yếu **Poison (×2), Ghost (×2), Steel (×2)** và còn có nội tại **Filter** giảm 25% sát thương khắc hệ! Phải hạ Mr. Mime ngay lập tức trước khi nó truyền +2 DEF qua **`Baton Pass`** cho Alakazam.\n"
        "- `Venomoth` (Bug / Poison) yếu **Fire, Flying, Psychic, Rock (×2)**.",
        "**Marsh Badge (Huy hiệu Đầm Lầy)** — nâng ngưỡng phục tùng Pokémon trao đổi lên Lv.70 + **TM04 `Calm Mind`** + 4.300 Pokédollar.",
    )

    ch6_tm = db.render_tm_hm_table(
        [
            ("TM04", "calm-mind", "Phần thưởng đánh bại Gym 6 Sabrina — tăng đồng thời 1 bậc SpA và 1 bậc SpD, nền tảng của mọi Pokémon tấn công Special mạnh nhất game."),
        ]
    )

    parts.append(f"""### CHƯƠNG 6: CUỘC GIẢI CỨU SILPH CO. & HUY HIỆU ĐẦM LẦY (MARSH BADGE) — SAFFRON CITY

- **Khu vực:** Saffron City, Fighting Dojo, Tòa nhà Tập đoàn Silph Co. (11 Tầng), Saffron City Gym
- **Cấp độ khuyến nghị:** Lv. 35 → Lv. 44
- **Mục tiêu cốt truyện:** Mở 4 cổng vào Saffron City, chinh phục **Fighting Dojo** chọn **`#106 Hitmonlee`** hoặc **`#107 Hitmonchan`**, phá giải mê cung **Silph Co. 11 Tầng** đánh bại Archer, Blue (nhận **`#131 Lapras`**) và **Giovanni lần 2** nhận **`Master Ball`**, sau đó vượt mê cung dịch chuyển hạ **Gym 6: Sabrina**.

#### Diễn biến Cốt truyện & Chuỗi Nhiệm vụ (Quest Chain)
1. **Mở cổng Saffron City (Trái tim Đô thị Kanto):** Mang ấm trà **`Tea`** (nhận từ bà lão tại Celadon Mansion) đưa cho một trong 4 lính gác tại Trạm kiểm soát Route 5, 6, 7 hoặc 8; ông ta sẽ chia sẻ với cả 3 đồng đội còn lại, mở thông toàn bộ 4 cửa ngõ vào **Saffron City**. Thành phố hiện đang bị băng Team Rocket kiểm soát toàn diện, trừ Võ đường Fighting Dojo và nhà Cô gái Bắt chước (Copycat — nơi nhận hướng dẫn đổi búp bê Poké Doll).
2. **Fighting Dojo — Võ Đường Giác Đấu Truyền Thống:** Trước đây Fighting Dojo từng là Gym chính thức của Saffron trước khi bị năng lực ngoại cảm của Sabrina đánh bại. Đánh bại 4 Võ sinh và Võ sư **Koichi** (`Hitmonlee` Lv.37 & `Hitmonchan` Lv.37) để được quyền **chọn 1 trong 2 Pokémon chiến binh (Lv.25)**: **`#106 Hitmonlee`** hoặc **`#107 Hitmonchan`**.
3. **Cao trào Tập đoàn Silph Co. (11 Tầng — Solo Story Instance & Chế độ Co-op 4 Người MMO):**
   - Tòa nhà 11 tầng là chiến dịch phản công quy mô lớn nhất chống lại Team Rocket tại Kanto, với hơn 30 Rocket Grunt, nhà khoa học biến chất và mê cung **Tấm Dịch Chuyển (Warp Panels)** nối thông giữa các tầng.
   - **Lộ trình Giải đố Tối ưu:** Đi thang máy lên **Tầng 5**, hạ tên Rocket Grunt ở hành lang phía Nam, bước qua tấm dịch chuyển ngay góc Nam rồi quay ngược lại ngay để mở lối nhặt **`Card Key`** (thẻ từ mở toàn bộ cửa khóa điện tử trong tòa nhà).
   - **Tầng 9** có phòng nghỉ đặc biệt cho phép hồi phục 100% HP/PP miễn phí. Sau khi dùng `Card Key` mở khóa khu trung tâm Tầng 3 và hạ Phó thủ lĩnh **Archer** chặn đường, bước vào tấm dịch chuyển sang **Tầng 7**.
   - **Tầng 7 — Chạm trán Blue & Quà tặng `#131 Lapras`:** Blue xuất hiện giữa lòng địch, khiêu chiến Player để kiểm chứng ai đủ sức xử lý Giovanni. Chiến thắng Blue, nhân viên Silph Co. bị kẹt trong phòng tặng ngay chú **`#131 Lapras` (Lv.25)** cực kỳ quý hiếm để bảo vệ nó khỏi tay Team Rocket.
   - **Tầng 11 — Quyết đấu Giovanni lần 2 & Bảo vật `Master Ball`:** Bước qua tấm dịch chuyển tại phòng Tầng 7 lên thẳng hành lang Tầng 11, mở cửa văn phòng Chủ tịch và đánh bại **Giovanni** trước khi hắn kịp cưỡng đoạt dây chuyền chế tạo `Master Ball`. Team Rocket lập tức rút quân toàn diện khỏi Saffron City; Chủ tịch Silph Co. trao tận tay người chơi quả **`Master Ball`** duy nhất!
4. **Mê cung Dịch Chuyển 9 Phòng & Thử thách Saffron Gym:**
   - Saffron Gym gồm 9 căn phòng vuông xếp lưới 3×3 kết nối bởi các tấm dịch chuyển ánh sáng. **Đường đi ngắn nhất chuẩn Canon:** Từ sảnh vào dịch chuyển lên phòng đầu tiên → đi tấm **trên–trái** → đi tấm **dưới–trái** → đi tấm **dưới–trái** một lần nữa là tới thẳng võ đài trung tâm của **Sabrina**!
   - Đối đầu **Sabrina** — cô gái có năng lực ngoại cảm từ thuở nhỏ với vẻ ngoài lạnh lùng xa cách, nhưng trong sâu thẳm tâm hồn (như chiều sâu Anime thể hiện) luôn khao khát tìm lại hơi ấm tình bạn qua những trận đấu công bằng.

#### Phần Thưởng Pokémon Độc Quyền Chương 6 (Chuẩn `pokemon_roster.json`)

{dojo_table}

{lapras_table}

{koichi_dojo}
{archer_silph}
{blue_ch6_a}
{blue_ch6_b}
{blue_ch6_c}
{gio_2}
{sabrina_battle}

#### Bảng TM/HM Thưởng Chương 6 (Chuẩn `moves_database.json`)
{ch6_tm}

---
""")

    # =========================================================================
    # CHƯƠNG 7
    # =========================================================================
    aerodactyl_table = db.render_pokemon_table(
        [
            ("aerodactyl", "Hồi sinh từ Old Amber (nhặt ở cánh phụ Pewter Museum) tại Cinnabar Lab — SPD 130 siêu nhanh, BST 515!"),
            ("omanyte", "Hồi sinh từ Helix Fossil (Mt. Moon) — Lv.5 tại Cinnabar Lab"),
            ("kabuto", "Hồi sinh từ Dome Fossil (Mt. Moon) — Lv.5 tại Cinnabar Lab"),
        ],
        extra_col_header="Phòng Hồi Sinh Hóa Thạch Cinnabar Lab",
    )

    blaine_battle = db.render_battle_block(
        "GYM 7: THỦ LĨNH BLAINE — CHUYÊN GIA HỆ LỬA (FIRE) — CINNABAR ISLAND GYM",
        [
            {"key": "growlithe", "lv": 42, "ability": "intimidate", "item": "Không có", "moves": ["fire-blast", "take-down", "bite", "roar"], "role": "Giảm ATK khi ra sân bằng Intimidate và bắn Fire Blast (Power 110)."},
            {"key": "ponyta", "lv": 40, "ability": "flash-fire", "item": "Không có", "moves": ["fire-blast", "stomp", "fire-spin", "bounce"], "role": "Tốc độ SPD 90, tránh chiêu trong 1 lượt với Bounce và trói bằng Fire Spin."},
            {"key": "rapidash", "lv": 42, "ability": "flash-fire", "item": "Không có", "moves": ["fire-blast", "stomp", "fire-spin", "bounce"], "role": "Tốc độ SPD 105 cực nhanh, ATK 100 mạnh với Stomp/Bounce."},
            {"key": "arcanine", "lv": 47, "ability": "intimidate", "item": "Hyper Potion (NPC AI dùng tối đa 2 lần) / Sitrus Berry", "moves": ["fire-blast", "take-down", "bite", "roar"], "role": "Át chủ bài BST 555 cực kỳ toàn diện (HP 90, ATK 110, SpA 100, SPD 95) — tung Fire Blast STAB siêu uy lực!"},
        ],
        "Cả 4 Pokémon của Blaine đều thuần hệ **Fire**, chịu **×2 từ Water, Ground, Rock**; kháng **Fire, Grass, Ice, Bug, Steel, Fairy (×0.5)**. "
        "- **Chiến thuật khắc chế:** Dùng **`Surf`** (Power 90, Acc 100%, đánh Special bỏ qua `Intimidate`!) từ **`Blastoise`**, **`Lapras`**, **`Vaporeon`**, **`Starmie`** hay **`Gyarados`**, hoặc dùng **`Earthquake`/`Dig`/`Rock Slide`** từ **`Dugtrio`**, **`Rhydon`**, **`Omastar`/`Kabutops`** sẽ quét sạch toàn đội hình! "
        "- **Cảnh giác:** Không dùng chiêu Fire vì `Ponyta`/`Rapidash` có **`Flash Fire`** miễn nhiễm và khuếch đại sức mạnh Fire lên 1.5×; đồng thời cẩn thận đòn `Fire Blast` (Power 110, 10% gây Bỏng) nếu dùng Pokémon hệ Rock có SpD thấp như `Rhyhorn`/`Onix`.",
        "**Volcano Badge (Huy hiệu Núi Lửa)** — tăng 10% SpA và SpD cho đội hình trong PvE + **TM38 `Fire Blast`** + 4.700 Pokédollar + Kích hoạt sự kiện gặp **Bill** mời thăm Quần đảo Sevii!",
    )

    ch7_tm = db.render_tm_hm_table(
        [
            ("TM38", "fire-blast", "Phần thưởng đánh bại Gym 7 Blaine — đại chiêu Fire Special Power 110, 10% gây Bỏng."),
            ("TM14", "blizzard", "Nhặt tại tầng hầm B1F Pokémon Mansion — đại chiêu Ice Special Power 110 (chính xác 100% trong Mưa đá Hail)."),
            ("TM22", "solar-beam", "Nhặt tại tầng hầm B1F Pokémon Mansion — đại chiêu Grass Special Power 120 (bắn tức thì dưới Nắng gắt)."),
        ]
    )

    parts.append(f"""### CHƯƠNG 7: BÍ MẬT MEWTWO & HUY HIỆU NÚI LỬA (VOLCANO BADGE) — CINNABAR ISLAND

- **Khu vực:** Route 19–20, Seafoam Islands (B1F–B4F), Route 21, Cinnabar Island, Cinnabar Lab, Pokémon Mansion (1F–B1F), Cinnabar Gym
- **Cấp độ khuyến nghị:** Lv. 40 → Lv. 48
- **Mục tiêu cốt truyện:** Vượt biển bằng `Surf` qua **Seafoam Islands** (khám phá hang băng của Articuno), hồi sinh hóa thạch tại **Cinnabar Lab**, giải mã **Nhật ký nghiên cứu Mewtwo** trong **Pokémon Mansion** lấy **`Secret Key`**, trả lời 6 câu đố và đánh bại **Gym 7: Blaine**.

#### Diễn biến Cốt truyện & Chuỗi Nhiệm vụ (Quest Chain)
1. **Hải trình tới Cinnabar Island & Quần đảo Băng Seafoam Islands:**
   - Người chơi có 2 hải trình bằng **HM03 `Surf`**: đi từ Pallet Town xuống Nam qua **Route 21** (bãi cỏ duy nhất ở Kanto có `Tangela`), hoặc đi từ Fuchsia City qua **Route 19–20** ghé vào **Seafoam Islands**.
   - **Cơ chế Giải đố Seafoam Islands (B1F–B4F):** Dòng nước ngầm chảy xiết tại tầng B4F sẽ cuốn trôi người chơi nếu không chặn dòng. Sử dụng **HM04 `Strength`** đẩy 2 cặp tảng đá từ tầng 1F–B3F rơi xuống các hố sâu để chặn dòng chảy tầng B4F, tạo thành mặt hồ phẳng lặng dẫn thẳng đến nơi trú ngụ của Chim Huyền Thoại **`#144 Articuno` (Lv.50)** (người chơi có thể chạm trán ngay hoặc quay lại chinh phục cùng bộ 3 Huyền thoại ở Chương 10).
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
     - *Câu 6:* TM28 chứa chiêu Tombstony? → **Đáp án: SAI (NO)** (TM28 là `Dig`).
   - Chiến thắng **Blaine** — nhà khoa học nóng tính nhưng hào sảng đầy trí tuệ.
5. **Chuyển tiếp Quần Đảo Sevii (FRLG Story Hook):** Vừa rời cửa Cinnabar Gym, **Bill** xuất hiện mời người chơi lên phà Seagallop ghé thăm **One, Two, Three Island** gặp bạn ông là Celio (người chơi có thể thực hiện ngay chuỗi giải cứu Lostelle ở Berry Forest trước khi quay lại Viridian Gym, hoặc hoàn tất trọn vẹn toàn bộ 7 hòn đảo tại Chương 10!).

#### Phòng Hồi Sinh Hóa Thạch Cinnabar Lab (Chuẩn `pokemon_roster.json`)

{aerodactyl_table}

#### Hệ Sinh Thái Pokémon Hoang Dã Chương 7
| Khu vực | Pokémon Hoang dã (Hệ) | Cấp độ | Ghi chú Sinh thái |
| :--- | :--- | :---: | :--- |
| **Route 19, 20, 21 (Surf)** | `#072 Tentacool`, `#073 Tentacruel` (Water/Poison), `#114 Tangela` (Grass — bãi cỏ Route 21) | Lv. 5–40 | `Tangela` học `Ancient Power` sẽ tiến hóa thành `Tangrowth` ở Chương 10 |
| **Seafoam Islands (B1F–B4F)** | `#086 Seel`, `#087 Dewgong` (Water/Ice), `#079 Slowpoke`, `#080 Slowbro`, `#054 Psyduck`, `#055 Golduck`, `#090 Shellder`, `#098 Krabby` | Lv. 26–36 | Nguồn săn Pokémon hệ Băng/Nước chuẩn bị cho Gym 7, Gym 8 và Lance |
| **Pokémon Mansion (1F–B1F)** | `#058 Growlithe`, `#037 Vulpix`, `#077 Ponyta`, `#088 Grimer`, `#089 Muk`, `#109 Koffing`, `#110 Weezing`, `#132 Ditto`, `#126 Magmar` (Hiếm) | Lv. 28–38 | Nguồn săn `Magmar` (tiến hóa `Magmortar` ở Chương 10) và `Ditto` |

{blaine_battle}

#### Bảng TM/HM Thưởng Chương 7 (Chuẩn `moves_database.json`)
{ch7_tm}

---
""")

    # =========================================================================
    # CHƯƠNG 8
    # =========================================================================
    gio_3 = db.render_battle_block(
        "GYM 8: THỦ LĨNH GIOVANNI (LẦN 3 — TRẬN CHIẾN CUỐI TẠI KANTO) — VIRIDIAN CITY GYM (HỆ GROUND)",
        [
            {"key": "rhyhorn", "lv": 45, "ability": "rock-head", "item": "Không có", "moves": ["earthquake", "take-down", "rock-blast", "scary-face"], "role": "Mở màn bằng Earthquake STAB (Power 100) và Rock Blast xuyên Substitute."},
            {"key": "dugtrio", "lv": 42, "ability": "arena-trap", "item": "Không có", "moves": ["earthquake", "slash", "sand-tomb", "mud-slap"], "role": "SPD 120 cực nhanh + Arena Trap khóa cứng Pokémon chạm đất không cho đổi ra!"},
            {"key": "nidoqueen", "lv": 44, "ability": "poison-point", "item": "Không có", "moves": ["earthquake", "body-slam", "double-kick", "poison-sting"], "role": "Bền bỉ, gây sát thương kép Ground/Normal và có thể gây Tê liệt/Độc."},
            {"key": "nidoking", "lv": 45, "ability": "poison-point", "item": "Không có", "moves": ["earthquake", "thrash", "double-kick", "megahorn"], "role": "Sát thủ đa hệ cực nguy hiểm với Earthquake + Megahorn (Power 120 khắc Psychic/Grass!)."},
            {"key": "rhydon", "lv": 50, "ability": "rock-head", "item": "Sitrus Berry / Hyper Potion (NPC AI dùng tối đa 2 lần)", "moves": ["earthquake", "rock-blast", "scary-face", "take-down"], "role": "Át chủ bài Lv.50 (HP 105, ATK 130, DEF 120) — một cú Earthquake STAB đủ thổi bay mọi Pokémon thiếu chống chịu vật lý!"},
        ],
        "Cả 5 Pokémon của Giovanni đều mang hệ **Ground**, nên **TOÀN BỘ ĐỘI HÌNH ĐỀU CHỊU SÁT THƯƠNG KHẮC HỆ TỪ WATER VÀ ICE**:\n"
        "- **Water (`Surf`):** Gây **×4 lên `Rhyhorn` và `Rhydon`** (có SpD cực thấp chỉ 30 và 45!) và **×2 lên `Dugtrio`, `Nidoqueen`, `Nidoking`**!\n"
        "- **Grass (`Giga Drain`/`Razor Leaf`):** Gây **×4 lên `Rhyhorn` và `Rhydon`**, **×2 lên `Dugtrio`**, trung hòa ×1 lên `Nidoqueen`/`Nidoking` (nhưng cảnh giác **`Megahorn`** hệ Bug ×2 từ Nidoking!).\n"
        "- **Ice (`Ice Beam`/`Blizzard`):** Gây **×2 lên toàn bộ 5 Pokémon**!\n"
        "- **Mẹo hóa giải `Arena Trap` của `Dugtrio`:** Dùng Pokémon hệ **Water/Flying (`Gyarados`)** hoặc **`Lapras` / `Blastoise` / `Starmie`** (đứng sân sẵn `Surf` 1 đòn quét gọn `Dugtrio` chỉ có HP 35 / SpD 70!). Pokémon hệ Flying/Levitate hoàn toàn miễn nhiễm cả `Earthquake` lẫn `Arena Trap`.",
        "**Earth Badge (Huy hiệu Đất)** — 100% Pokémon ở mọi cấp độ đều phục tùng tuyệt đối + Mở khóa Cổng Kiểm định 8 Huy hiệu vào Liên minh Indigo Plateau + **TM26 `Earthquake`** + 5.000 Pokédollar + **Team Rocket chính thức tuyên bố giải tán tại Kanto**!",
    )

    ch8_tm = db.render_tm_hm_table(
        [
            ("TM26", "earthquake", "Phần thưởng đánh bại Gym 8 Giovanni — tuyệt kỹ Ground Physical mạnh nhất game (Power 100, Acc 100%, PP 10)."),
        ]
    )

    parts.append(f"""### CHƯƠNG 8: TRẬN CHIẾN CUỐI VỚI TEAM ROCKET — HUY HIỆU ĐẤT (EARTH BADGE) & VIRIDIAN GYM

- **Khu vực:** Viridian City, Viridian City Gym
- **Cấp độ khuyến nghị:** Lv. 45 → Lv. 52
- **Mục tiêu cốt truyện:** Trở về thành phố đầu tiên từng bị khóa cửa Gym ở Chương 0, vạch trần thân phận thật của Thủ lĩnh Gym thứ 8 là **Giovanni**, đánh bại ông trong trận quyết chiến cuối cùng tại Kanto, giành **Earth Badge**, nhận **TM26 `Earthquake`** và chứng kiến sự giải tán của Team Rocket tại Kanto.

#### Diễn biến Cốt truyện & Chuỗi Nhiệm vụ (Quest Chain)
1. **Cánh cửa Bí ẩn Cuối cùng Mở rộng:** Sau khi sở hữu đủ 7 Huy hiệu từ Pewter đến Cinnabar, người chơi bay về **Viridian City** — nay ông lão gác cửa thông báo vị Thủ lĩnh mất tích bấy lâu đã trở lại Viridian Gym.
2. **Sàn Đấu Băng Chuyền Xoay Mũi Tên:** Bước vào bên trong Viridian Gym, người chơi lập tức nhận ra hệ thống sàn băng chuyền xoay mũi tên y hệt Sào huyệt Team Rocket dưới Celadon Game Corner! Đánh bại 8 võ sĩ Cooltrainer, Black Belt và Tamer trung thành của Gym trên các đường trượt để tiến vào điện thờ trung tâm.
3. **Màn Lật Tẩy Kinh Điển & Trận Quyết Chiến Danh Dự:** Đứng chờ cuối võ đài không ai khác chính là **Giovanni** — hóa ra ông trùm băng tội phạm khét tiếng nhất Kanto đồng thời chính là Thủ lĩnh Viridian Gym ẩn danh suốt bao năm qua! Khác với hai lần trước, lần này Giovanni chiến đấu không còn vì mưu đồ cướp bóc mà với trọn vẹn lòng tự tôn của một Thủ lĩnh Gym hệ **Ground** tối thượng.
4. **Cái Kết Bi Tráng — Giải tán Team Rocket tại Kanto:** Sau khi át chủ bài `#112 Rhydon` (Lv.50) gục ngã, Giovanni đứng lặng một hồi lâu trước khi thừa nhận: *"Kẻ như ta không còn xứng đáng đứng trước thuộc hạ nữa. Team Rocket tại vùng Kanto chính thức giải tán kể từ hôm nay! Ta sẽ ẩn cư một mình để nghiên cứu lại cách chiến đấu và thấu hiểu Pokémon từ con số không."* Ông trao **Earth Badge** và **TM26 `Earthquake`**, rồi biến mất khỏi Viridian Gym — để lại một ngã rẽ lớn dẫn sang cuộc nổi loạn của tàn dư Archer tại Quần đảo Sevii (Chương 10) và biến cố Johto 3 năm sau (Season 2).

{gio_3}

#### Bảng TM/HM Thưởng Chương 8 (Chuẩn `moves_database.json`)
{ch8_tm}

---
""")

    # =========================================================================
    # CHƯƠNG 9
    # =========================================================================
    blue_r22_final_a = db.render_battle_block(
        "Trận 9.1A — Kình địch Blue tại Route 22 trước Cổng Liên minh (Nếu Player chọn Bulbasaur)",
        [
            {"key": "pidgeot", "lv": 47, "ability": "keen-eye", "item": "Không có", "moves": ["wing-attack", "quick-attack", "feather-dance", "whirlwind"], "role": "Tốc độ cao và giảm ATK bằng Feather Dance."},
            {"key": "rhyhorn", "lv": 45, "ability": "rock-head", "item": "Không có", "moves": ["take-down", "rock-blast", "scary-face", "earthquake"], "role": "Sát thương vật lý mạnh, cực yếu Water/Grass (×4)."},
            {"key": "exeggcute", "lv": 45, "ability": "chlorophyll", "item": "Không có", "moves": ["confusion", "sleep-powder", "solar-beam", "poison-powder"], "role": "Rải trạng thái Sleep/Poison."},
            {"key": "gyarados", "lv": 45, "ability": "intimidate", "item": "Không có", "moves": ["hydro-pump", "thrash", "bite", "leer"], "role": "Áp lực tấn công lớn, yếu Electric (×4)."},
            {"key": "alakazam", "lv": 47, "ability": "synchronize", "item": "Không có", "moves": ["psychic", "calm-mind", "future-sight", "recover"], "role": "Sát thủ Special tốc độ cao SPD 120."},
            {"key": "charizard", "lv": 53, "ability": "blaze", "item": "Không có", "moves": ["flamethrower", "slash", "wing-attack", "fire-spin"], "role": "Át chủ bài Lv.53 (yếu Rock ×4, Water/Electric ×2)."},
        ],
        "Bài kiểm tra tổng hợp đội hình 6 Pokémon trước khi vào Victory Road! Khai thác tối đa điểm yếu **×4** của `Rhyhorn` (Water/Grass), `Gyarados` (Electric), `Charizard` (Rock) và `Exeggcute` (Bug); dùng đòn vật lý mạnh xử lý `Alakazam` (DEF 45).",
        "1.908 Pokédollar + Mở đường vào Route 23 (Cổng Kiểm định 8 Huy hiệu).",
    )
    blue_r22_final_b = db.render_battle_block(
        "Trận 9.1B — Kình địch Blue tại Route 22 trước Cổng Liên minh (Nếu Player chọn Charmander)",
        [
            {"key": "pidgeot", "lv": 47, "ability": "keen-eye", "item": "Không có", "moves": ["wing-attack", "quick-attack", "feather-dance", "whirlwind"], "role": "Tiên phong kiểm soát tốc độ."},
            {"key": "rhyhorn", "lv": 45, "ability": "rock-head", "item": "Không có", "moves": ["take-down", "rock-blast", "scary-face", "earthquake"], "role": "Phòng thủ vật lý dày, yếu Water/Grass ×4."},
            {"key": "growlithe", "lv": 45, "ability": "intimidate", "item": "Không có", "moves": ["flamethrower", "take-down", "bite", "agility"], "role": "Hạ ATK bằng Intimidate và phun Flamethrower."},
            {"key": "exeggcute", "lv": 45, "ability": "chlorophyll", "item": "Không có", "moves": ["confusion", "sleep-powder", "solar-beam", "poison-powder"], "role": "Gây Ngủ làm gián đoạn nhịp đấu."},
            {"key": "alakazam", "lv": 47, "ability": "synchronize", "item": "Không có", "moves": ["psychic", "calm-mind", "future-sight", "recover"], "role": "SpA 135 đe dọa toàn đội nếu để Calm Mind."},
            {"key": "blastoise", "lv": 53, "ability": "torrent", "item": "Không có", "moves": ["hydro-pump", "bite", "skull-bash", "rain-dance"], "role": "Át chủ bài Lv.53 có Rain Dance khuếch đại Hydro Pump lên 1.5×!"},
        ],
        "Dùng `Lapras`/`Vaporeon` hạ nhanh `Rhyhorn` và `Growlithe`, dùng `Charizard` đốt `Exeggcute`, và dùng `Jolteon`/`Zapdos`/`Raichu` hạ gục `Pidgeot` và `Blastoise` (trước khi Rain Dance kịp kích hoạt!).",
        "1.908 Pokédollar + Mở đường vào Route 23.",
    )
    blue_r22_final_c = db.render_battle_block(
        "Trận 9.1C — Kình địch Blue tại Route 22 trước Cổng Liên minh (Nếu Player chọn Squirtle)",
        [
            {"key": "pidgeot", "lv": 47, "ability": "keen-eye", "item": "Không có", "moves": ["wing-attack", "quick-attack", "feather-dance", "whirlwind"], "role": "Tiên phong tốc độ cao."},
            {"key": "rhyhorn", "lv": 45, "ability": "rock-head", "item": "Không có", "moves": ["take-down", "rock-blast", "scary-face", "earthquake"], "role": "Tấn công Ground mạnh."},
            {"key": "gyarados", "lv": 45, "ability": "intimidate", "item": "Không có", "moves": ["hydro-pump", "thrash", "bite", "leer"], "role": "Yếu Electric ×4."},
            {"key": "growlithe", "lv": 45, "ability": "intimidate", "item": "Không có", "moves": ["flamethrower", "take-down", "bite", "agility"], "role": "Gây áp lực hệ Fire."},
            {"key": "alakazam", "lv": 47, "ability": "synchronize", "item": "Không có", "moves": ["psychic", "calm-mind", "future-sight", "recover"], "role": "Chủ lực Special tốc độ cao."},
            {"key": "venusaur", "lv": 53, "ability": "overgrow", "item": "Không có", "moves": ["solar-beam", "sunny-day", "synthesis", "growth"], "role": "Át chủ bài Lv.53 combo Sunny Day + Chlorophyll/Solar Beam bắn tức thì và hồi 2/3 HP bằng Synthesis!"},
        ],
        "Không cho `Venusaur` giữ thời tiết `Sunny Day` — dùng Pokémon hệ Fire/Flying/Psychic/Ice (`Ice Beam` từ Blastoise/Lapras hoặc `Psychic` từ Alakazam) dứt điểm ngay lượt đầu!",
        "1.908 Pokédollar + Mở đường vào Route 23.",
    )

    e4_lorelei = db.render_battle_block(
        "TỨ ĐẠI THIÊN VƯƠNG 1 — LORELEI (CHUYÊN GIA HỆ BĂNG — ICE)",
        [
            {"key": "dewgong", "lv": 52, "ability": "thick-fat", "item": "Không có", "moves": ["ice-beam", "surf", "hail", "safeguard"], "role": "Mở màn dựng Safeguard (chống trạng thái 5 lượt) và gọi Mưa đá Hail."},
            {"key": "cloyster", "lv": 51, "ability": "shell-armor", "item": "Không có", "moves": ["ice-beam", "surf", "spikes", "hail"], "role": "DEF gốc 180 cứng nhất Kanto nhưng SpD cực yếu (45)! Rải bẫy Spikes."},
            {"key": "slowbro", "lv": 52, "ability": "oblivious", "item": "Không có", "moves": ["surf", "ice-beam", "yawn", "amnesia"], "role": "Dùng Amnesia (+2 SpD) và Yawn gây Ngủ kéo dài trận chiến."},
            {"key": "jynx", "lv": 54, "ability": "oblivious", "item": "Không có", "moves": ["ice-punch", "double-slap", "lovely-kiss", "psychic"], "role": "SpA 115, SPD 95; gây Ngủ bằng Lovely Kiss rồi đánh Psychic cực đau nhưng DEF vật lý chỉ 35!"},
            {"key": "lapras", "lv": 54, "ability": "water-absorb", "item": "Sitrus Berry / Full Restore (AI dùng tối đa 2 lần)", "moves": ["ice-beam", "surf", "body-slam", "confuse-ray"], "role": "Át chủ bài BST 535, HP 130 siêu trâu; miễn nhiễm chiêu Water nhờ Water Absorb!"},
        ],
        "**Chiến thuật khắc chế Lorelei:** 4/5 Pokémon của Lorelei mang hệ **Water** (`Dewgong`, `Cloyster`, `Slowbro`, `Lapras`) nên **Electric (`Thunderbolt`)** là vũ khí tối thượng xuyên thủng gần như toàn đội (đặc biệt `Cloyster` SpD chỉ 45 bị 1 hit KO ngay!). "
        "- **Fighting (`Brick Break`/`Close Combat`/`Low Kick`)** khắc **×2 lên `Dewgong`, `Cloyster`, `Lapras`** (tránh dùng trước `Slowbro` và `Jynx` có hệ Psychic!). "
        "- **`Jynx`** (Ice/Psychic) yếu **Fire, Bug, Rock, Ghost, Dark, Steel (×2)** và có DEF chỉ 35 — dùng đòn vật lý `Rock Slide`/`Shadow Ball`/`Crunch` hoặc `Flamethrower` kết liễu trong 1 lượt trước khi dính `Lovely Kiss`. "
        "- Không dùng chiêu Water lên `Lapras` vì **Water Absorb** sẽ hồi lại 25% HP cho nó!",
        "5.400 Pokédollar + Mở cánh cửa phòng Thiên Vương 2.",
    )

    e4_bruno = db.render_battle_block(
        "TỨ ĐẠI THIÊN VƯƠNG 2 — BRUNO (CHUYÊN GIA HỆ GIÁC ĐẤU — FIGHTING)",
        [
            {"key": "onix", "lv": 51, "ability": "rock-head", "item": "Không có", "moves": ["earthquake", "iron-tail", "rock-tomb", "roar"], "role": "Mở màn ép đổi Pokémon bằng Roar và gây sát thương Ground/Rock."},
            {"key": "hitmonchan", "lv": 53, "ability": "iron-fist", "item": "Không có", "moves": ["sky-uppercut", "mach-punch", "rock-tomb", "counter"], "role": "Iron Fist tăng 1.2× sức mạnh các đòn đấm; Counter phản đòn vật lý cực nguy hiểm!"},
            {"key": "hitmonlee", "lv": 53, "ability": "limber", "item": "Không có", "moves": ["mega-kick", "foresight", "brick-break", "facade"], "role": "ATK 120 cực mạnh; dùng Foresight để đánh trúng cả hệ Ghost."},
            {"key": "onix", "lv": 54, "ability": "sturdy", "item": "Không có", "moves": ["earthquake", "iron-tail", "sand-tomb", "double-edge"], "role": "Bẫy giữ chân bằng Sand Tomb và sống sót 1 HP nhờ Sturdy."},
            {"key": "machamp", "lv": 56, "ability": "guts", "item": "Sitrus Berry / Full Restore (AI dùng tối đa 2 lần)", "moves": ["cross-chop", "bulk-up", "scary-face", "rock-tomb"], "role": "Át chủ bài BST 505, ATK 130! Bulk Up tăng cả ATK lẫn DEF; tuyệt đối không gây trạng thái Bỏng/Độc/Tê liệt kẻo kích hoạt Guts (×1.5 ATK)!"},
        ],
        "**Chiến thuật khắc chế Bruno:**\n"
        "- Hai con **`Onix`** (Rock/Ground) yếu **Water (×4), Grass (×4)** và SpD chỉ 45 — một đòn `Surf`/`Giga Drain` giải quyết ngay (lưu ý `Sturdy` ở con thứ 2).\n"
        "- Ba chiến binh **`Hitmonchan`, `Hitmonlee`, `Machamp`** (thuần **Fighting**) cùng yếu **Psychic (×2), Flying (×2), Fairy (×2)**. **`Alakazam`**, **`Starmie`**, **`Exeggutor`**, **`Mr. Mime`** hoặc **`Clefable`** (`Moonblast`/`Psychic`) đánh thẳng vào hệ Special sẽ tránh được chiêu **`Counter`** của Hitmonchan lẫn tăng DEF từ **`Bulk Up`** của Machamp!",
        "5.600 Pokédollar + Mở cánh cửa phòng Thiên Vương 3.",
    )

    e4_agatha = db.render_battle_block(
        "TỨ ĐẠI THIÊN VƯƠNG 3 — AGATHA (CHUYÊN GIA HỆ MA — GHOST)",
        [
            {"key": "gengar", "lv": 54, "ability": "cursed-body", "item": "Không có", "moves": ["shadow-punch", "confuse-ray", "toxic", "double-team"], "role": "Rối loạn bằng Confuse Ray + Double Team và rải Toxic."},
            {"key": "golbat", "lv": 54, "ability": "inner-focus", "item": "Không có", "moves": ["confuse-ray", "poison-fang", "air-cutter", "bite"], "role": "Tốc độ cao, gây Độc nặng bằng Poison Fang và Hỗn loạn."},
            {"key": "haunter", "lv": 53, "ability": "levitate", "item": "Không có", "moves": ["shadow-punch", "hypnosis", "dream-eater", "mean-look"], "role": "Khóa chạy bằng Mean Look, gây Ngủ bằng Hypnosis rồi hút máu bằng Dream Eater; Levitate miễn nhiễm Ground!"},
            {"key": "arbok", "lv": 56, "ability": "intimidate", "item": "Không có", "moves": ["sludge-bomb", "screech", "iron-tail", "bite"], "role": "Giảm ATK khi ra sân và tấn công mạnh bằng Sludge Bomb STAB (Power 90)."},
            {"key": "gengar", "lv": 58, "ability": "cursed-body", "item": "Sitrus Berry / Full Restore (AI dùng tối đa 2 lần)", "moves": ["shadow-ball", "sludge-bomb", "hypnosis", "nightmare"], "role": "Át chủ bài Lv.58 (SpA 130, SPD 110)! Combo Hypnosis + Nightmare rút 1/4 HP mỗi lượt, Shadow Ball STAB siêu mạnh!"},
        ],
        "**Chiến thuật khắc chế Agatha (chuẩn 100% `pokemon_roster.json`):**\n"
        "- **Toàn bộ 5 Pokémon của Agatha đều mang hệ `Poison`**, do đó **Psychic (`Psychic`) gây ×2 lên CẢ 5 CON!** (Tuy nhiên cần tốc độ cao hơn SPD 110 của Gengar như `Alakazam`/`Starmie`/`Jolteon` để không bị `Shadow Ball` ×2 đánh ngược trước!).\n"
        "- **Chi tiết cực quan trọng chuẩn JSON hiện đại:** Hai con **`Gengar`** sở hữu nội tại **`Cursed Body`** (KHÔNG có `Levitate`), nên **`Earthquake` (Ground ×2)** đánh trúng thẳng vào DEF 60 mỏng manh của cả hai Gengar và `Arbok`! Chỉ riêng **`Haunter`** vẫn giữ **`Levitate`** miễn nhiễm Ground — hãy hạ Haunter bằng `Psychic`, `Shadow Ball` hoặc `Crunch`/`Dark Pulse`.\n"
        "- Mang **`Snorlax`** (Normal miễn nhiễm hoàn toàn `Shadow Ball`/`Shadow Punch` ×0!) cầm `Chesto Berry` và chiêu `Earthquake`/`Shadow Ball` sẽ gần như bất tử trước Agatha!",
        "5.800 Pokédollar + Mở cánh cửa phòng Thiên Vương 4.",
    )

    e4_lance = db.render_battle_block(
        "TỨ ĐẠI THIÊN VƯƠNG 4 — LANCE (THỦ LĨNH HỆ RỒNG — DRAGON)",
        [
            {"key": "gyarados", "lv": 56, "ability": "intimidate", "item": "Không có", "moves": ["hyper-beam", "dragon-rage", "twister", "bite"], "role": "Hạ ATK bằng Intimidate và uy hiếp bằng Hyper Beam (Power 150)."},
            {"key": "dragonair", "lv": 54, "ability": "shed-skin", "item": "Không có", "moves": ["hyper-beam", "safeguard", "dragon-rage", "outrage"], "role": "Dựng Safeguard và tấn công hệ Dragon bằng Outrage (Power 120)."},
            {"key": "dragonair", "lv": 54, "ability": "shed-skin", "item": "Không có", "moves": ["hyper-beam", "safeguard", "thunder-wave", "outrage"], "role": "Gây Tê liệt bằng Thunder Wave rồi bùng nổ Outrage."},
            {"key": "aerodactyl", "lv": 58, "ability": "pressure", "item": "Không có", "moves": ["wing-attack", "ancient-power", "scary-face", "hyper-beam"], "role": "SPD 130 nhanh nhất toàn Liên minh! Ancient Power có 10% tăng toàn bộ 5 chỉ số!"},
            {"key": "dragonite", "lv": 60, "ability": "inner-focus", "item": "Sitrus Berry / Full Restore (AI dùng tối đa 2 lần)", "moves": ["hyper-beam", "safeguard", "outrage", "wing-attack"], "role": "Át chủ bài Bán Huyền Thoại BST 600 (ATK 134, SpD 100)! Outrage STAB và Hyper Beam cực khủng!"},
        ],
        "**Chiến thuật khắc chế Lance:**\n"
        "- **`Ice Beam` / `Blizzard` (Hệ Ice)** là chìa khóa vàng của toàn trận đấu: gây **×4 lên át chủ bài `Dragonite`** (Dragon/Flying) và **×2 lên cả hai `Dragonair` và `Aerodactyl`**! **`Lapras`**, **`Starmie`**, **`Blastoise`**, **`Vaporeon`** hay **`Articuno`** dễ dàng quét sạch 4/5 đội hình.\n"
        "- **`Electric` (`Thunderbolt`)** xử lý chớp nhoáng **`Gyarados` (×4)** và **`Aerodactyl` (×2)**.\n"
        "- **Lợi thế 18 Hệ hiện đại — Hệ `Fairy`:** **`Clefable`** hoặc **`Mr. Mime`** (`Moonblast`/`Dazzling Gleam`) **miễn nhiễm hoàn toàn `Outrage` (Dragon ×0)** và đánh **×2** ngược lại toàn bộ dòng rồng Dragonair/Dragonite!",
        "6.000 Pokédollar + Lance tiết lộ còn MỘT đối thủ vừa đánh bại ông ngay trước bạn: **NHÀ VÔ ĐỊCH BLUE**!",
    )

    champ_a = db.render_battle_block(
        "NHÀ VÔ ĐỊCH CHAMPION BLUE — BIẾN THỂ A (Nếu Player chọn #001 Bulbasaur — Ace: Charizard Lv.63)",
        [
            {"key": "pidgeot", "lv": 59, "ability": "keen-eye", "item": "Không có", "moves": ["aerial-ace", "feather-dance", "sand-attack", "whirlwind"], "role": "Mở màn bằng Aerial Ace không trượt và giảm 2 bậc ATK bằng Feather Dance."},
            {"key": "alakazam", "lv": 57, "ability": "synchronize", "item": "Không có", "moves": ["psychic", "future-sight", "reflect", "recover"], "role": "SpA 135, SPD 120; dựng Reflect tăng gấp đôi DEF cho cả đội rồi càn quét bằng Psychic!"},
            {"key": "rhydon", "lv": 59, "ability": "lightning-rod", "item": "Không có", "moves": ["earthquake", "take-down", "scary-face", "rock-tomb"], "role": "Bức tường vật lý ATK 130 / DEF 120; Lightning Rod hút chiêu Electric!"},
            {"key": "exeggutor", "lv": 59, "ability": "chlorophyll", "item": "Không có", "moves": ["giga-drain", "egg-bomb", "sleep-powder", "light-screen"], "role": "SpA 125! Dựng Light Screen giảm 50% sát thương Special và gây Ngủ bằng Sleep Powder."},
            {"key": "gyarados", "lv": 61, "ability": "intimidate", "item": "Không có", "moves": ["hydro-pump", "dragon-dance", "thrash", "bite"], "role": "Cực kỳ đáng sợ nếu để múa Dragon Dance (+1 ATK, +1 SPD)! Yếu Electric ×4."},
            {"key": "charizard", "lv": 63, "ability": "blaze", "item": "Sitrus Berry / Full Restore (AI dùng tối đa 2 lần)", "moves": ["fire-blast", "aerial-ace", "slash", "fire-spin"], "role": "Át chủ bài Lv.63 (BST 534, SpA 109, SPD 100); Fire Blast STAB kết hợp Blaze đủ thiêu rụi đội hình mệt mỏi!"},
        ],
        "Chiến thuật cho người chọn **Bulbasaur (`Venusaur`)**: `Venusaur` áp đảo hoàn toàn `Rhydon` (**×4** bằng `Giga Drain`/`Razor Leaf`), nhưng phải né `Pidgeot`, `Alakazam`, `Charizard`. Mang theo **`Jolteon`/`Zapdos`/`Raichu`** quét gọn `Pidgeot` (×2), `Gyarados` (×4 trước khi kịp `Dragon Dance`!) và hỗ trợ đánh `Charizard` (×2); dùng **`Lapras`/`Starmie`** (`Surf`/`Ice Beam`) hạ `Rhydon` (×4), `Exeggutor` (×2) và `Charizard` (×2); dùng **`Snorlax`** (`Shadow Ball`/`Body Slam`) hoặc **`Aerodactyl`** (`Rock Slide` ×4 lên Charizard!) giải quyết gọn `Alakazam` và `Charizard`.",
        "6.300 Pokédollar + Đăng quang **Nhà Vô Địch Liên Minh Kanto** + Ghi danh **Hall of Fame**!",
    )

    champ_b = db.render_battle_block(
        "NHÀ VÔ ĐỊCH CHAMPION BLUE — BIẾN THỂ B (Nếu Player chọn #004 Charmander — Ace: Blastoise Lv.63)",
        [
            {"key": "pidgeot", "lv": 59, "ability": "keen-eye", "item": "Không có", "moves": ["aerial-ace", "feather-dance", "sand-attack", "whirlwind"], "role": "Tiên phong tốc độ cao, phá ATK bằng Feather Dance."},
            {"key": "alakazam", "lv": 57, "ability": "synchronize", "item": "Không có", "moves": ["psychic", "future-sight", "reflect", "recover"], "role": "Chủ lực Psychic tốc độ cao, dựng tường Reflect hỗ trợ đội hình."},
            {"key": "rhydon", "lv": 59, "ability": "lightning-rod", "item": "Không có", "moves": ["earthquake", "take-down", "scary-face", "rock-tomb"], "role": "Khắc tinh trực tiếp của Charizard (Rock ×4!) với Earthquake và Rock Tomb."},
            {"key": "arcanine", "lv": 59, "ability": "intimidate", "item": "Không có", "moves": ["extreme-speed", "flamethrower", "bite", "roar"], "role": "BST 555! Extreme Speed (Priority +2, Power 80) luôn đánh trước để kết liễu mục tiêu thấp máu!"},
            {"key": "exeggutor", "lv": 61, "ability": "chlorophyll", "item": "Không có", "moves": ["giga-drain", "egg-bomb", "sleep-powder", "light-screen"], "role": "SpA 125 cực đau, dựng Light Screen hỗ trợ Blastoise."},
            {"key": "blastoise", "lv": 63, "ability": "torrent", "item": "Sitrus Berry / Full Restore (AI dùng tối đa 2 lần)", "moves": ["hydro-pump", "rain-dance", "skull-bash", "bite"], "role": "Át chủ bài Lv.63 cực lỳ đòn (DEF 100, SpD 105); Rain Dance + Torrent biến Hydro Pump thành đại hồng thủy!"},
        ],
        "Chiến thuật cho người chọn **Charmander (`Charizard`)**: `Charizard` đốt cháy `Exeggutor` dễ dàng và tránh được `Earthquake` của `Rhydon` (nhưng tuyệt đối tránh `Rock Tomb` ×4!). Mang theo **`Lapras`/`Vaporeon`/`Starmie`** (`Surf` ×4 `Rhydon`, ×2 `Arcanine`), **`Jolteon`/`Raichu`/`Zapdos`** (`Thunderbolt` ×2 `Pidgeot` và `Blastoise` — tận dụng chính trời mưa `Rain Dance` của Blastoise nếu có `Thunder` chính xác 100%!), và **`Snorlax`** hạ `Alakazam`.",
        "6.300 Pokédollar + Đăng quang **Nhà Vô Địch Liên Minh Kanto** + Ghi danh **Hall of Fame**!",
    )

    champ_c = db.render_battle_block(
        "NHÀ VÔ ĐỊCH CHAMPION BLUE — BIẾN THỂ C (Nếu Player chọn #007 Squirtle — Ace: Venusaur Lv.63)",
        [
            {"key": "pidgeot", "lv": 59, "ability": "keen-eye", "item": "Không có", "moves": ["aerial-ace", "feather-dance", "sand-attack", "whirlwind"], "role": "Tiên phong tốc độ cao phá nhịp đội hình."},
            {"key": "alakazam", "lv": 57, "ability": "synchronize", "item": "Không có", "moves": ["psychic", "future-sight", "reflect", "recover"], "role": "Tấn công Psychic áp đảo và dựng Reflect."},
            {"key": "rhydon", "lv": 59, "ability": "lightning-rod", "item": "Không có", "moves": ["earthquake", "take-down", "scary-face", "rock-tomb"], "role": "Phòng thủ vật lý dày, gây sát thương lớn bằng Earthquake."},
            {"key": "gyarados", "lv": 59, "ability": "intimidate", "item": "Không có", "moves": ["hydro-pump", "dragon-dance", "thrash", "bite"], "role": "Mối đe dọa cực lớn nếu được phép dùng Dragon Dance."},
            {"key": "arcanine", "lv": 61, "ability": "intimidate", "item": "Không có", "moves": ["extreme-speed", "flamethrower", "bite", "roar"], "role": "Phản công ưu tiên tốc độ cao bằng Extreme Speed và Flamethrower."},
            {"key": "venusaur", "lv": 63, "ability": "overgrow", "item": "Sitrus Berry / Full Restore (AI dùng tối đa 2 lần)", "moves": ["solar-beam", "sunny-day", "synthesis", "growth"], "role": "Át chủ bài Lv.63 (SpA 100, SpD 100); gọi Sunny Day để xả Solar Beam không cần nạp lượt và hồi 2/3 HP bằng Synthesis!"},
        ],
        "Chiến thuật cho người chọn **Squirtle (`Blastoise`)**: `Blastoise` áp đảo toàn diện `Rhydon` (`Surf` ×4) và `Arcanine` (`Surf` ×2), thậm chí đánh tốt `Venusaur` bằng `Ice Beam` (×2 — lưu ý tránh để `Venusaur` gọi `Sunny Day` bắn `Solar Beam` tức thì!). Phối hợp thêm **`Jolteon`/`Zapdos`/`Raichu`** hạ `Pidgeot` (×2) và `Gyarados` (×4), **`Arcanine`/`Ninetales`/`Alakazam`/`Fearow`** dứt điểm nhanh `Venusaur` (yếu Fire, Ice, Flying, Psychic ×2!), và **`Snorlax`** nghiền nát `Alakazam`.",
        "6.300 Pokédollar + Đăng quang **Nhà Vô Địch Liên Minh Kanto** + Ghi danh **Hall of Fame**!",
    )

    parts.append(f"""### CHƯƠNG 9: CON ĐƯỜNG CHIẾN THẮNG & LIÊN MINH INDIGO PLATEAU

- **Khu vực:** Route 22 (Cuối), Route 23 (Cổng Kiểm định 8 Huy hiệu), Victory Road (1F–3F), Indigo Plateau (Pokémon League)
- **Cấp độ khuyến nghị:** Lv. 50 → Lv. 63
- **Mục tiêu cốt truyện:** Vượt bài kiểm tra cuối của Blue tại Route 22, hành lễ qua 8 Cổng Huy hiệu, giải đố đẩy đá xuyên **Victory Road**, và chinh phục liên hoàn **Tứ Đại Thiên Vương (Lorelei, Bruno, Agatha, Lance)** cùng **Nhà Vô Địch Blue** để ghi danh lên **Đại sảnh Danh vọng (Hall of Fame)**.

#### Diễn biến Cốt truyện & Chuỗi Nhiệm vụ (Quest Chain)
1. **Route 22 — Trận Tiền Chiến Cuối Cùng với Blue:** Ngay trước cổng vào League Reception Gate phía Tây Viridian City, Blue chặn đường với đội hình 6 Pokémon gần như hoàn thiện để đo thực lực trước khi tiến vào Liên minh.
2. **Route 23 — Đại Lộ 8 Huy Hiệu (Badge Check Gates):** Một hành trình đầy tự hào xuyên qua 8 trạm kiểm định vinh danh lần lượt từ **Boulder Badge** tới **Earth Badge**, băng qua hồ nước bằng `Surf` để tiến tới chân núi **Victory Road**.
3. **Victory Road (3 Tầng — 1F, 2F, 3F):**
   - **Cơ chế Giải đố Đẩy Đá (Boulder Switch Puzzle):** Tại mỗi tầng, người chơi phải dùng **HM04 `Strength`** đẩy những tảng đá trắng lớn đè chính xác lên các nút công tắc tròn trên mặt đất để hạ hàng rào chắn đường; tầng 3F thậm chí yêu cầu đẩy đá rơi xuống hố xuyên tầng về tầng 2F để hoàn thiện cầu đường.
   - **Di tích Lửa Cổ Đại & Liên kết `#146 Moltres`:** Trong bản gốc Red/Blue, Moltres cư ngụ ngay tầng 2F Victory Road; trong bản *FireRed/LeafGreen* và thiết kế MMO này, tầng 2F lưu giữ **Tàn tích Lông Vũ Lửa (Ember Shrine)** ghi dấu rằng Chim Lửa Huyền Thoại đã bay về **Đỉnh Mt. Ember (One Island — Quần đảo Sevii)** tích tụ năng lượng núi lửa (mở khóa cuộc đi săn trực tiếp ở Chương 10!).
   - Thu thập các TM tối thượng trên đường đi: `TM02 Dragon Claw` (tầng 1F), `TM50 Overheat` (tầng 1F), `TM07 Hail`, `TM37 Sandstorm`.
4. **Indigo Plateau — Thử Thách 5 Trận Liên Hoàn Không Nghỉ:**
   - Chuẩn bị kỹ vật phẩm tại sảnh chính (`Full Restore`, `Revive`, `Hyper Potion`, `Max Ether`/`Elixir` để phục hồi PP). Một khi bước qua cánh cửa đầu tiên, người chơi phải chiến thắng **5 trận liên tiếp** mà không được quay lại Pokémon Center (chỉ dùng vật phẩm trong túi giữa các trận).
   - Lần lượt đánh bại **Lorelei (Băng)**, **Bruno (Giác Đấu)**, **Agatha (Ma)** và **Lance (Rồng)** — rồi sững sờ khi Lance thông báo kình địch **Blue** đã cán đích trước bạn vài phút và đang đợi trên ngai vàng Nhà Vô Địch!
5. **Khoảnh Khắc Đăng Quang & Hall of Fame:**
   - Đánh bại **Champion Blue** trong trận chiến đỉnh cao nhất Kanto. Ngay sau đó, **Giáo sư Oak** bước vào chứng kiến. Ông chỉ ra lý do Blue thua: *"Blue, cháu đã quên cách đối xử với Pokémon bằng tình yêu thương và niềm tin. Nếu không có điều đó, cháu sẽ không bao giờ trở thành Nhà Vô Địch thực thụ!"*
   - Giáo sư Oak dẫn Player vào **Đại sảnh Danh vọng (Hall of Fame)** ghi danh vĩnh viễn 6 Pokémon đồng hành lên bảng vàng MMO (mở khóa Danh hiệu **`Kanto Champion`**, Trang phục huyền thoại Red/Leaf, quyền nâng cấp **National Pokédex** khi đạt ≥60 loài và khai mở **Chương 10 Hậu truyện**!).

#### Hệ Sinh Thái Pokémon Hoang Dã Chương 9
| Khu vực | Pokémon Hoang dã (Hệ) | Cấp độ | Ghi chú Sinh thái |
| :--- | :--- | :---: | :--- |
| **Victory Road (1F–3F)** | `#067 Machoke` (Fighting), `#075 Graveler` (Rock/Ground), `#095 Onix`, `#105 Marowak` (Ground), `#057 Primeape` (Fighting), `#042 Golbat`, `#024 Arbok`, `#049 Venomoth` | Lv. 32–46 | Bãi luyện cấp cuối cùng trước Indigo Plateau (cấp độ cao, giàu EXP) |

{blue_r22_final_a}
{blue_r22_final_b}
{blue_r22_final_c}
{e4_lorelei}
{e4_bruno}
{e4_agatha}
{e4_lance}
{champ_a}
{champ_b}
{champ_c}
---
""")

    # =========================================================================
    # CHƯƠNG 10
    # =========================================================================
    # All 21 Kanto Cross-Gen Evolutions directly from pokemon_roster.json!
    cross_gen_ids = [
        169, 182, 186, 196, 197, 208, 212, 230, 233, 242,
        462, 464, 465, 466, 467, 470, 471, 474, 700, 900, 979,
    ]
    cross_gen_notes = {
        "crobat": "Từ Golbat khi Friendship ≥ 160 — SPD 130 cực cơ động",
        "bellossom": "Từ Gloom dùng Sun Stone — thuần Grass mượt mà",
        "politoed": "Từ Poliwhirl trao đổi cầm King's Rock — Nội tại Drizzle (HA) gọi Mưa!",
        "espeon": "Từ Eevee khi Friendship ≥ 160 vào Ban ngày — SpA 130, SPD 110",
        "umbreon": "Từ Eevee khi Friendship ≥ 160 vào Ban đêm — Tanker Dark DEF 110 / SpD 130",
        "steelix": "Từ Onix trao đổi cầm Metal Coat — DEF 200 cứng nhất toàn game!",
        "scizor": "Từ Scyther trao đổi cầm Metal Coat — ATK 130 + Technician Bullet Punch!",
        "kingdra": "Từ Seadra trao đổi cầm Dragon Scale — Water/Dragon chỉ yếu Dragon & Fairy",
        "porygon2": "Từ Porygon trao đổi cầm Up-Grade (thưởng Silph Co./Rocket Warehouse)",
        "blissey": "Từ Chansey khi Friendship ≥ 160 — HP 255 cao nhất lịch sử Pokémon!",
        "magnezone": "Từ Magneton lên cấp tại Power Plant (từ trường đặc biệt) — SpA 130",
        "rhyperior": "Từ Rhydon trao đổi cầm Protector — ATK 140, DEF 130 + Solid Rock",
        "tangrowth": "Từ Tangela lên cấp khi biết chiêu Ancient Power — BST 535",
        "electivire": "Từ Electabuzz trao đổi cầm Electirizer — ATK 123 + Motor Drive",
        "magmortar": "Từ Magmar trao đổi cầm Magmarizer — SpA 125 + Flame Body",
        "leafeon": "Từ Eevee dùng Leaf Stone / lên cấp gần Đá Rêu (Berry Forest) — ATK 110, DEF 130",
        "glaceon": "Từ Eevee dùng Ice Stone / lên cấp gần Đá Băng (Icefall Cave) — SpA 130",
        "porygon-z": "Từ Porygon2 trao đổi cầm Dubious Disc — Pháo đài SpA 135 + Adaptability!",
        "sylveon": "Từ Eevee biết chiêu hệ Fairy với Affection/Friendship cao — Fairy SpA 110, SpD 130",
        "kleavor": "Từ Scyther dùng Black Augurite (nhặt tại Mt. Ember/Sevault Canyon) — Bug/Rock ATK 135",
        "annihilape": "Từ Primeape sau khi sử dụng Rage Fist 20 lần — Fighting/Ghost BST 535 siêu mạnh!",
    }
    cross_gen_entries = [
        (db.pokemon_by_id[pid]["name"], cross_gen_notes[db.pokemon_by_id[pid]["name"]])
        for pid in cross_gen_ids
    ]
    cross_gen_table = db.render_pokemon_table(
        cross_gen_entries,
        extra_col_header="Điều kiện Tiến Hóa Liên Thế Hệ (Mở sau Cỗ máy Ruby–Sapphire)",
    )

    archer_sevii = db.render_battle_block(
        "TRẬN QUYẾT CHIẾN TÀN DƯ TEAM ROCKET — PHÓ THỦ LĨNH ARCHER TẠI ROCKET WAREHOUSE (FIVE ISLAND)",
        [
            {"key": "weezing", "lv": 55, "ability": "levitate", "item": "Black Sludge", "moves": ["sludge-bomb", "flamethrower", "toxic", "explosion"], "role": "Bức tường mở màn sẵn sàng Explosion (Power 250) nếu thấp máu."},
            {"key": "scizor", "lv": 56, "ability": "technician", "item": "Metal Coat", "moves": ["bullet-punch", "x-scissor", "swords-dance", "iron-head"], "role": "Tiến hóa Liên thế hệ cực nguy hiểm! Bullet Punch ưu tiên được Technician ×1.5!"},
            {"key": "magmar", "lv": 56, "ability": "flame-body", "item": "Charcoal", "moves": ["flamethrower", "thunder-punch", "psychic", "confuse-ray"], "role": "Phủ hệ đa dạng bằng Thunder Punch (khắc Water) và Psychic."},
            {"key": "crobat", "lv": 58, "ability": "inner-focus", "item": "Sitrus Berry", "moves": ["air-slash", "sludge-bomb", "confuse-ray", "roost"], "role": "Át chủ bài tiến hóa từ Golbat bằng tình bạn méo mó (SPD 130)! Hồi phục bằng Roost."},
            {"key": "tyranitar", "lv": 60, "ability": "sand-stream", "item": "Leftovers", "moves": ["crunch", "stone-edge", "earthquake", "dragon-dance"], "role": "Bán Huyền Thoại BST 600 nhập lậu từ Johto — gọi Bão cát Sand Stream tăng 1.5× SpD!"},
        ],
        "Trận chiến đánh dấu bước chuyển sang **Endgame Liên thế hệ**:\n"
        "- **`Scizor`** (Bug/Steel) yếu **Fire ×4** duy nhất — một đòn `Flamethrower`/`Fire Blast` dứt điểm tức thì!\n"
        "- **`Tyranitar`** (Rock/Dark) yếu **Fighting ×4** (một đòn `Close Combat`/`Brick Break` là giải quyết gọn!) và yếu **Water, Grass, Ground, Bug, Steel, Fairy (×2)**.\n"
        "- **`Crobat`** (Poison/Flying) yếu **Electric, Ice, Psychic, Rock (×2)**; hãy đánh bật trước khi nó làm rối loạn bằng `Confuse Ray`.\n"
        "Chiến thắng đánh tan hoàn toàn tàn dư Team Rocket tại Kanto–Sevii; Archer cùng Ariana, Proton và Petrel rút sang vùng **Johto** âm mưu tái lập tổ chức 3 năm sau (dẫn thẳng sang **Season 2**!).",
        "8.400 Pokédollar + Thu hồi **Sapphire (Lam Ngọc)** từ Nhà khoa học Gideon + Nhặt **`Up-Grade`** + Hoàn tất Cỗ máy Mạng lưới tại One Island!",
    )

    articuno_battle = db.render_battle_block(
        "HUYỀN THOẠI 10.2A — #144 ARTICUNO (BIỂU TƯỢNG BĂNG GIÁ — SEAFOAM ISLANDS B4F)",
        [
            {
                "key": "articuno",
                "lv": 50,
                "ability": "pressure",
                "item": "Không có (Solo Capture: Capture Rate = 3)",
                "moves": ["ice-beam", "mind-reader", "agility", "mist"],
                "role": "Thủ SpD 125 cực dày, Pressure đốt gấp đôi PP đối thủ, Agility tăng 2 bậc SPD; trong Co-op Raid Lv.70 bổ sung Blizzard & Roost dưới mưa đá Hail.",
            }
        ],
        "`Articuno` mang hệ **Ice / Flying**, chịu sát thương chí mạng **×4 từ Rock** và **×2 từ Fire, Electric, Steel**; kháng **Grass, Bug (×0.5)** và **miễn nhiễm Ground (×0)**. "
        "- **Mẹo bắt Solo (Capture Rate = 3):** Dùng Pokémon hệ Fire/Electric/Water đánh rỉa có kiểm soát (TRÁNH đòn Rock ×4 nếu muốn bắt kẻo đánh chết luôn!), dùng `False Swipe` đưa về 1 HP kết hợp `Thunder Wave`/`Sleep Powder` rồi ném `Ultra Ball` / `Net Ball` / `Timer Ball` (nhớ lưu ý **Pressure** làm hao 2 PP mỗi lượt!). "
        "- **Chế độ Weekly Co-op Raid (4 Người — Lv.70):** Articuno triệu hồi Bão tuyết vĩnh viễn khiến `Blizzard` trúng 100% cả đội; đội hình 4 người cần 1 Tanker Fire/Steel chống băng và 3 DPS dùng `Stone Edge`/`Rock Slide` (×4) phá Khiên Băng.",
        "Sở hữu **#144 Articuno** (Solo 1 lần duy nhất) + Phần thưởng Raid Hàng tuần (Ice Gem, Ability Capsule, Bottle Cap).",
    )

    zapdos_battle = db.render_battle_block(
        "HUYỀN THOẠI 10.2B — #145 ZAPDOS (CHÚA TỂ SẤM SÉT — POWER PLANT, ROUTE 10)",
        [
            {
                "key": "zapdos",
                "lv": 50,
                "ability": "pressure",
                "item": "Không có (Solo Capture: Capture Rate = 3)",
                "moves": ["thunderbolt", "drill-peck", "agility", "detect"],
                "role": "SpA 125, SPD 100 cực kỳ uy lực với Thunderbolt và Drill Peck STAB; Detect chặn đòn và Pressure đốt PP.",
            }
        ],
        "`Zapdos` mang hệ **Electric / Flying**, sở hữu bộ phòng thủ tuyệt đẹp: **chỉ có 2 điểm yếu là Ice (×2) và Rock (×2)**, kháng **Fighting, Flying, Bug, Grass, Steel (×0.5)** và **miễn nhiễm Ground (×0)**! "
        "- **Mẹo bắt Solo (Capture Rate = 3):** Dùng **`Rhydon` / `Golem` / `Steelix`** (Ground miễn nhiễm hoàn toàn `Thunderbolt` ×0 và Rock kháng `Drill Peck` ×0.5!) đứng sân tank toàn bộ sát thương của Zapdos, bào máu từ từ kết hợp gây Ngủ rồi ném `Ultra Ball` / `Dusk Ball`. "
        "- **Chế độ Weekly Co-op Raid (4 Người — Lv.70):** Trường điện cao áp tại Power Plant gây Giông sét khiến `Thunder` chính xác 100%; tổ đội phối hợp `Ice Beam` và `Rock Slide` phá giáp.",
        "Sở hữu **#145 Zapdos** (Solo 1 lần duy nhất) + Phần thưởng Raid Hàng tuần + Mở khóa từ trường tiến hóa `Magneton` → `#462 Magnezone`.",
    )

    moltres_battle = db.render_battle_block(
        "HUYỀN THOẠI 10.2C — #146 MOLTRES (PHƯỢNG HOÀNG LỬA — ĐỈNH MT. EMBER, ONE ISLAND)",
        [
            {
                "key": "moltres",
                "lv": 50,
                "ability": "pressure",
                "item": "Không có (Solo Capture: Capture Rate = 3)",
                "moves": ["flamethrower", "fire-spin", "agility", "endure"],
                "role": "SpA 125 thiêu đốt mạnh với Flamethrower; Endure giữ lại 1 HP chống bị hạ sốc; trong Co-op Raid Lv.70 kích hoạt Sunny Day + Air Slash + Roost.",
            }
        ],
        "`Moltres` mang hệ **Fire / Flying**, chịu **×4 từ Rock** và **×2 từ Water, Electric**; kháng **Grass, Bug (×0.25)** và **Fire, Fighting, Steel, Fairy (×0.5)**, **miễn nhiễm Ground (×0)**. "
        "- **Mẹo bắt Solo (Capture Rate = 3):** Dùng **`Flash Fire` Arcanine / Ninetales / Flareon** (miễn nhiễm 100% `Flamethrower` và `Fire Spin`!) hoặc **`Blastoise` / `Lapras` / `Snorlax`** kháng Lửa để đứng sân giữ máu an toàn, đưa Moltres về 1 HP (đặc biệt dễ lợi dụng lúc nó tự bật `Endure`!) rồi gây Ngủ/Tê liệt và ném `Ultra Ball`. "
        "- **Chế độ Weekly Co-op Raid (4 Người — Lv.70):** Nắng gắt trên miệng núi lửa Mt. Ember nhân 1.5× sát thương Fire và giảm Water còn 0.5× — bắt buộc tổ đội dùng chiêu **Rock (`Stone Edge`/`Rock Slide` ×4)** hoặc đổi thời tiết sang Rain (`Rain Dance`/`Drizzle Politoed`)!",
        "Sở hữu **#146 Moltres** (Solo 1 lần duy nhất) + Phần thưởng Raid Hàng tuần + Mảnh `Black Augurite` (tiến hóa `#900 Kleavor`).",
    )

    mewtwo_solo = db.render_battle_block(
        "ĐỈNH CAO CERULEAN CAVE (10.3A — SOLO CANON CAPTURE) — #150 MEWTWO (LV.70)",
        [
            {
                "key": "mewtwo",
                "lv": 70,
                "ability": "pressure",
                "item": "Không có (Capture Rate = 3 — Khuyến nghị giữ Master Ball hoặc chuẩn bị 40+ Ultra/Dusk Ball)",
                "moves": ["psystrike", "aura-sphere", "calm-mind", "recover"],
                "role": "Vị thần Nhân tạo BST 680 (SpA 154, SPD 130)! Psystrike đánh bằng SpA 154 nhưng tính sát thương vào DEF vật lý đối thủ; Aura Sphere không trượt khắc thẳng hệ Dark!",
            }
        ],
        "`Mewtwo` thuần hệ **Psychic**, yếu **Bug (×2), Ghost (×2), Dark (×2)**, kháng **Fighting, Psychic (×0.5)**. Trong trận Solo Canon Lv.70 (bản chuẩn gốc FRLG dùng `Psychic / Recover / Safeguard / Swift`; bản MMO nâng cấp hoàn thiện giữ bộ chiêu biểu tượng `Psystrike / Aura Sphere / Calm Mind / Recover` với mức sát thương cân bằng theo cấp 70): "
        "- **Lựa chọn 1 (Chuẩn Canon Tối ưu):** Sử dụng quả **`Master Ball`** (nhận từ Chủ tịch Silph Co. ở Chương 6) ngay lượt đầu để thu phục 100% không tốn công sức.\n"
        "- **Lựa chọn 2 (Thử thách Bắt tay không dùng Master Ball):** Mang **`#197 Umbreon`** hoặc **`#248 Tyranitar`** (hệ Dark miễn nhiễm hoàn toàn `Psystrike` ×0! — cẩn thận `Aura Sphere` Fighting ×2/×4), hoặc **`#212 Scizor`** (kháng Psychic ×0.5, dùng `False Swipe` + `X-Scissor` ×2), kết hợp **`#143 Snorlax`** / **`#242 Blissey`** chịu đòn và gây Ngủ (`Sleep Powder`/`Spore`/`Hypnosis`) khóa cứng `Recover` trước khi ném `Dusk Ball` (tỷ lệ bắt ×3 trong hang tối Cerulean Cave!).",
        "Sở hữu **#150 Mewtwo** (1 lần duy nhất/tài khoản) + Danh hiệu **'Người Chế Ngự Huyền Thoại'** + Mở khóa chế độ **Weekly Co-op Raid: Mewtwo Awakened (Lv.80)**!",
    )

    mewtwo_raid = db.render_battle_block(
        "ĐỈNH CAO MMO CO-OP RAID 4 NGƯỜI (10.3B — WEEKLY WORLD BOSS) — MEWTWO AWAKENED (LV.80)",
        [
            {
                "key": "mewtwo",
                "lv": 80,
                "ability": "unnerve",
                "item": "Raid Aura Core (HP Boss ×12, Ngăn cả 4 người chơi ăn Berry nhờ Unnerve)",
                "moves": ["psystrike", "aura-sphere", "shadow-ball", "calm-mind"],
                "role": "Boss Raid 3 Pha: Pha 1 (100%–70% HP) dựng Khiên Barrier + Calm Mind; Pha 2 (70%–35% HP) phóng Sóng Tâm Linh Psystrike diện rộng và xóa buff toàn đội; Pha 3 (<35% HP) Bạo phát Aura Sphere + Shadow Ball liên hoàn!",
            }
        ],
        "**Thiết kế Chiến thuật Tổ đội 4 Người (Tank / Support / 2 DPS):**\n"
        "- **Vai trò Support (1 Người):** Dùng **`#242 Blissey`** (`Light Screen` + `Heal Pulse`/`Helping Hand`) hoặc **`#197 Umbreon`** (`Snarl` giảm SpA Boss mỗi lượt + `Taunt` chặn `Calm Mind`!).\n"
        "- **Vai trò Phá Khiên & DPS (3 Người):** Phối hợp **`#212 Scizor`** (`X-Scissor`/`U-turn` Bug ×2), **`#248 Tyranitar`** (`Crunch` Dark ×2, né Aura Sphere bằng bảo kê), **`#094 Gengar`** / **`#979 Annihilape`** (`Shadow Ball`/`Rage Fist` Ghost ×2 — miễn nhiễm Aura Sphere Fighting ×0!) để đánh vỡ lớp Khiên Tâm Linh trước khi Boss tích đủ 3 bậc `Calm Mind`.",
        "Rương Raid Hàng tuần: **Ability Patch** (mở khóa Hidden Ability), **Gold Bottle Cap** (tối ưu IV 31), **Mewtwo Energy Shards** (đổi trang phục & khung avatar Huyền thoại), 25.000 Pokédollar.",
    )

    mew_battle = db.render_battle_block(
        "SỰ KIỆN BÍ ẨN HUYỀN THOẠI (10.4) — #151 MEW (FARAWAY ISLAND / SỰ KIỆN NGHIÊN CỨU POKÉDEX)",
        [
            {
                "key": "mew",
                "lv": 30,
                "ability": "synchronize",
                "item": "Không có (Capture Rate = 45 — Dễ bắt hơn nhiều so với Mewtwo)",
                "moves": ["psychic", "transform", "metronome", "ancient-power"],
                "role": "Tổ tiên của mọi loài Pokémon (BST 600 cân đối hoàn hảo 100 ở cả 6 chỉ số!); Transform sao chép hình dạng và bộ chiêu của Pokémon người chơi, Metronome tung chiêu ngẫu nhiên đầy bất ngờ!",
            }
        ],
        "`Mew` thuần hệ **Psychic**, yếu **Bug, Ghost, Dark (×2)** và sở hữu Capture Rate khá thân thiện (`45`). Điểm đặc biệt thú vị nhất là nếu Mew dùng **`Transform`** biến thành Pokémon của bạn, hãy chủ động đưa ra một Pokémon có **Capture Rate cao** hoặc không có chiêu tự sát (`Explosion`/`Double-Edge`/`Take Down`) để Mew không tự làm mình ngất xỉu! Tránh gây Độc/Bỏng vì nội tại **`Synchronize`** sẽ truyền ngược sang Pokémon của bạn — ưu tiên gây **Ngủ (`Sleep Powder`/`Spore`)** kết hợp `False Swipe` và ném `Ultra Ball` / `Premier Ball`.",
        "Sở hữu **#151 Mew** (Pokémon duy nhất trong game có thể học **100% mọi TM và HM**!) + Danh hiệu tối thượng **'Bậc Thầy Kanto Pokédex 151/151'**.",
    )

    sevii_tm = db.render_tm_hm_table(
        [
            ("HM06", "rock-smash", "Nhận tại Suối nước nóng Ember Spa (One Island) — đập vỡ tảng đá nứt trên Mt. Ember mở lối tìm Ruby và chạm trán Moltres."),
            ("HM07", "waterfall", "Nhặt trong Hang băng Icefall Cave (Four Island) — leo ngược thác nước hỗ trợ Lorelei và mở lối khám phá vùng mở rộng Season 2 Johto."),
            ("TUTOR-G", "frenzy-plant", "Học tại Cape Brink (Two Island) dành riêng cho `#003 Venusaur` (Friendship tối đa) — đại chiêu Grass Special Power 150."),
            ("TUTOR-F", "blast-burn", "Học tại Cape Brink (Two Island) dành riêng cho `#006 Charizard` (Friendship tối đa) — đại chiêu Fire Special Power 150."),
            ("TUTOR-W", "hydro-cannon", "Học tại Cape Brink (Two Island) dành riêng cho `#009 Blastoise` (Friendship tối đa) — đại chiêu Water Special Power 150."),
        ]
    )

    hypno_berry = db.render_battle_block(
        "Trận Phụ 10.1A — Giải Cứu Bé Lostelle khỏi #097 Hypno (Berry Forest — Three Island)",
        [
            {"key": "hypno", "lv": 30, "ability": "insomnia", "item": "Không có (Có thể bắt giữ hoặc đánh bại)", "moves": ["hypnosis", "headbutt", "confusion", "poison-gas"], "role": "Gây Ngủ và Độc; miễn nhiễm Ngủ nhờ Insomnia, SpD 115 khá dày nhưng DEF chỉ 70."},
        ],
        "`Hypno` thuần hệ **Psychic**, yếu **Bug (×2), Ghost (×2), Dark (×2)**. Tấn công bằng đòn vật lý đánh vào DEF 70 (như `Crunch`, `Shadow Ball`, `X-Scissor`) để giải cứu Lostelle nhanh chóng.",
        "Giải cứu bé **Lostelle** trở về Two Island nhận **`Moon Stone`** và mở mạch sự kiện Quần đảo Sevii!",
    )

    red_mt_silver_table = db.render_pokemon_table(
        [
            ("pikachu", "Át chủ bài biểu tượng Lv.88 của RED — cầm Light Ball nhân đôi ATK & SpA!"),
            ("lapras", "Pháo đài Water/Ice chống bão tuyết trên Đỉnh Mt. Silver (bản HGSS)"),
            ("espeon", "Tốc chiến Psychic tốc độ cao SPD 110 / SpA 130 (bản GSC kinh điển)"),
            ("snorlax", "Bức tường HP 160 / SpD 110 siêu bền bỉ"),
            ("venusaur", "Starter Kanto tiến hóa cấp 3 — chủ lực Grass/Poison"),
            ("charizard", "Starter Kanto tiến hóa cấp 3 — chủ lực Fire/Flying"),
            ("blastoise", "Starter Kanto tiến hóa cấp 3 — chủ lực Water"),
        ],
        extra_col_header="Đội Hình Huyền Thoại RED — Đỉnh Mt. Silver (Season 2 Endgame)",
    )

    hoenn_preview_table = db.render_pokemon_table(
        [
            ("gardevoir", "Át chủ bài hệ Psychic/Fairy của Kình địch Wally (Season 3 Hoenn)"),
            ("absol", "Chủ lực hệ Dark ATK 130 của Thiên Vương 1 Sidney (Liên minh Hoenn)"),
            ("metagross", "Át chủ bài Bán Huyền Thoại BST 600 của Nhà Vô Địch Steven Stone!"),
        ],
        extra_col_header="Biểu Tượng Season 3 Hoenn (Đã đồng bộ sẵn trong pokemon_roster.json)",
    )

    parts.append(f"""### CHƯƠNG 10: HẬU TRUYỆN — QUẦN ĐẢO SEVII (7 ĐẢO), HANG CERULEAN & ĐỈNH CAO HUYỀN THOẠI

- **Khu vực:** Quần đảo Sevii (One Island → Seven Island), Seafoam Islands, Power Plant, Mt. Ember, Cerulean Cave, Faraway Island
- **Cấp độ khuyến nghị:** Lv. 55 → Lv. 80
- **Điều kiện mở khóa:** Ghi danh **Hall of Fame (Chương 9)** và đăng ký tối thiểu **60 loài trong Kanto Pokédex** → Nhận nâng cấp **National Pokédex** từ Giáo sư Oak và nhận **Rainbow Pass** tại One Island.

---

#### 10.1. Chuỗi Sự Kiện Quần Đảo Sevii (Đầy Đủ Cả 7 Hòn Đảo)

Sau khi lên ngôi Nhà Vô Địch, Bill và Celio nhờ người chơi hỗ trợ hoàn thiện **Cỗ máy Mạng lưới (Network Machine)** trên One Island nhằm kết nối kho lưu trữ và hệ thống giao dịch giữa Kanto với các vùng đất xa xôi (Johto, Hoenn). Để cỗ máy vận hành, cần tìm đủ hai viên bảo thạch nguyên tố: **Hồng Ngọc (`Ruby`)** và **Lam Ngọc (`Sapphire`)** đang bị tàn dư Team Rocket ráo riết săn lùng!

| Đảo | Tên Khu Vực & Địa Danh Trọng Điểm | Diễn biến Cốt truyện, Giải đố & Tính năng MMO Mở Khóa |
| :---: | :--- | :--- |
| **Đảo 1** | **One Island** — Pokémon Network Center, Kindle Road, Ember Spa, **Mt. Ember** | Gặp Celio nhận nhiệm vụ tìm Ruby. Ngâm suối nước nóng **Ember Spa** nhận **HM06 `Rock Smash`** (đập đá nứt). Tại chân núi **Mt. Ember**, nghe lỏm 2 Rocket Grunt nói về mật khẩu kho báu, đánh bại chúng mở cửa hang núi lửa sâu tìm thấy **Hồng Ngọc (`Ruby`)** (và leo lên đỉnh núi săn Chim Huyền Thoại **`#146 Moltres`**!). Trả `Ruby` cho Celio để nhận **`Rainbow Pass`** đi trọn bộ 7 đảo. |
| **Đảo 2** | **Two Island** — Market Stall, Joyful Game Corner, **Cape Brink** | Cửa hàng nông sản mở rộng dần theo số huy hiệu & thành tích Hall of Fame (bán Lava Cookie, Moomoo Milk). Tại **Cape Brink** phía Bắc đảo, lão sư phụ ẩn cư truyền dạy 3 tuyệt kỹ tối thượng **`Frenzy Plant`**, **`Blast Burn`**, **`Hydro Cannon`** cho Starter tiến hóa cấp 3 đạt Friendship cao. Nhận nhiệm vụ từ cha Lostelle đi cứu con gái tại Đảo 3. |
| **Đảo 3** | **Three Island** — Bond Bridge, **Berry Forest** | Băng mô tô Kanto Biker Gang quấy phá thị trấn; đánh bại thủ lĩnh băng nhóm bảo vệ dân đảo. Đi qua Bond Bridge tiến vào **Berry Forest** (khu rừng giàu quả Berry hiếm và Đá Rêu tiến hóa `Leafeon`), giải cứu bé **Lostelle** khỏi một con **`#097 Hypno` (Lv.30)** hung dữ. |
| **Đảo 4** | **Four Island** — Quê nhà Thiên Vương Lorelei, **Icefall Cave**, Trại Nhân Giống 2 Ô | Khám phá **Icefall Cave** (giải đố sàn băng trượt và Đá Băng tiến hóa `Glaceon`), nhặt **HM07 `Waterfall`**, leo ngược thác nước sát cánh chiến đấu cùng **Thiên Vương Lorelei** đánh đuổi toán Team Rocket đang săn bắt Pokémon hệ Băng trái phép (thu được Mật khẩu 1 mở Rocket Warehouse!). Mở khóa **Trại Nhân Giống 2 Ô (Pokémon Breeding Day Care)** cho phép ấp Trứng truyền chiêu Egg Moves & chỉ số IV trong MMO! |
| **Đảo 5** | **Five Island** — Water Labyrinth, Resort Gorgeous, Lost Cave, **Rocket Warehouse** | Chạy đua qua Water Labyrinth nhận Trứng Pokémon hiếm, khám phá Lost Cave. Sau khi thu đủ 2 mật khẩu (từ Icefall Cave Đảo 4 và Dotted Hole Đảo 6), đột kích **Rocket Warehouse (Tổng kho cuối cùng của Team Rocket)**: giải mê cung sàn trượt băng chuyền, đánh bại **Proton, Petrel, Ariana** và trận quyết chiến cuối với **Phó thủ lĩnh Archer** để đoạt lại **Lam Ngọc (`Sapphire`)** từ tay Nhà khoa học phản bội Gideon cùng vật phẩm **`Up-Grade`**! |
| **Đảo 6** | **Six Island** — Water Path, Green Path, Pattern Bush, Outcast Island, **Ruin Valley (Dotted Hole)** | Băng qua Pattern Bush săn Pokémon hệ Bug hiếm; tiến vào **Ruin Valley** giải mã thông điệp chữ nổi Braille khắc trên cánh cửa thép của **Dotted Hole** (*"CUT"* — dùng chiêu `Cut` trước cửa thép để mở khóa!). Vượt mê cung rơi hố 4 hướng theo chữ nổi (Bắc → Tây → Đông → Nam) chạm tới **Lam Ngọc (`Sapphire`)**, đúng lúc Gideon lẻn theo cướp mất mang về Rocket Warehouse (nhưng để lộ Mật khẩu 2!). |
| **Đảo 7** | **Seven Island** — **Trainer Tower**, Sevault Canyon, **Tanoby Ruins (7 Phòng Chữ Cổ)** | Chinh phục **Trainer Tower** (tháp PvE Time-Attack 8 tầng với 4 thể thức: Single, Double, Knockout, Mixed — bảng xếp hạng MMO trao thưởng vật phẩm tiến hóa & danh hiệu!). Xuống Sevault Canyon giải đố đẩy đá tại **Tanoby Key** để đánh thức bí ẩn **7 Phòng Tanoby Chambers** (nơi xuất hiện chữ cổ Unown — dấu hiệu trực tiếp kết nối với tàn tích Alph của **Season 2 Johto**!). |

##### Mở Khóa Cỗ Máy Mạng Lưới (Ruby + Sapphire) & Toàn Bộ 21 Tiến Hóa Liên Thế Hệ Kanto

Khi giao cả **Ruby** và **Sapphire** cho Celio trên One Island, **Network Machine** sáng rực, mang lại 4 mở khóa trọng đại cho toàn bộ tài khoản MMO:
1. **Giao dịch Liên vùng & Sàn Trao đổi Toàn cầu (Global Trade Station — GTS):** Kết nối giao dịch giữa Kanto với hệ sinh thái các vùng mở rộng.
2. **Tái đấu Liên minh Indigo Plateau Nâng cấp (Elite Four & Champion Rematch — Lv.65 đến Lv.75):** Lorelei, Bruno, Agatha, Lance và Champion Blue nâng cấp đội hình bổ sung các Tiến hóa Liên thế hệ (như `Steelix`, `Crobat`, `Kingdra`, `Tyranitar`, `Heracross`-dự kiến Season 2).
3. **Mở cửa Cerulean Cave:** Người canh gác phía Bắc Cerulean City rời đi, mở đường chạm trán **#150 Mewtwo**.
4. **MỞ KHÓA ĐẦY ĐỦ TOÀN BỘ 21 TIẾN HÓA LIÊN THẾ HỆ (CROSS-GEN EVOLUTIONS) TỪ DÒNG KANTO (Chuẩn 100% `pokemon_roster.json`):**

{cross_gen_table}

#### Bảng HM & Move Tutor Quần Đảo Sevii (Chuẩn `moves_database.json`)
{sevii_tm}

{hypno_berry}
{archer_sevii}

---

#### 10.2. Săn Bộ Ba Chim Huyền Thoại Kanto (Legendary Birds — Solo Capture & Weekly Raid)

Ba vị thần thời tiết cổ đại bảo hộ sự cân bằng khí hậu của lục địa Kanto và Quần đảo Sevii đều có thể thu phục **1 lần duy nhất ở Chế độ Solo Canon Capture (Lv.50)** và khiêu chiến hàng tuần ở **Chế độ Co-op Raid 4 Người (Lv.70)**:

{articuno_battle}
{zapdos_battle}
{moltres_battle}

---

#### 10.3. Cerulean Cave & Đỉnh Cao `#150 Mewtwo` (Solo Boss & Co-op 4-Player Raid)

- **Bối cảnh & Lối vào:** Hang động bị phong ấn phía Tây Bắc Cerulean City (bơi bằng `Surf` từ cầu Nugget vòng sang trái), nơi tập trung những Pokémon hoang dã mạnh nhất lục địa Kanto (Lv.55–70: `#042 Golbat`, `#064 Kadabra`, `#065 Alakazam`, `#082 Magneton`, `#101 Electrode`, `#112 Rhydon`, `#113 Chansey`, `#132 Ditto`, `#067 Machoke`, `#047 Parasect`).
- **Sâu thẳm Tầng B1F:** Vượt qua 3 tầng mê cung chằng chịt đòi hỏi cả `Surf` và `Rock Smash`, nhân vật chính đặt chân tới hòn đảo đá cô độc giữa dòng sông ngầm — nơi **`#150 Mewtwo`** đang lơ lửng trong im lặng sau khi phá hủy Pokémon Mansion trên đảo Cinnabar. Trong MMO, khi tương tác với Mewtwo, người chơi chọn giữa **Solo Canon Capture (Lv.70)** để hoàn tất cốt truyện và bắt giữ, hoặc **Co-op 4-Player World Raid: Mewtwo Awakened (Lv.80)** sau khi đã hoàn thành trận Solo.

{mewtwo_solo}
{mewtwo_raid}

---

#### 10.4. Sự Kiện Bí Ẩn Huyền Thoại `#151 Mew` (Mythical Quest — "Khởi Nguyên Của Mọi Loài")

- **Điều kiện Kích hoạt Chuẩn MMO:** Để tôn vinh giá trị khám phá của Pokédex mà không khóa sau sự kiện ngoại tuyến, chuỗi nhiệm vụ Huyền thoại **Mew** mở khóa tự động khi người chơi đạt đủ 3 cột mốc:
  1. Đã thu phục hoặc hoàn thành trận chiến với `#150 Mewtwo` tại Cerulean Cave.
  2. Đã đọc đủ 4 trang Nhật ký nghiên cứu tại Pokémon Mansion (Cinnabar Island).
  3. Đã đăng ký đủ **150/150 loài Kanto Pokédex** (từ `#001 Bulbasaur` tới `#150 Mewtwo`, có thể hoàn thành qua tự bắt, tiến hóa và giao dịch trên GTS!).
- **Diễn biến Nhiệm vụ "Hải Trình Tới Faraway Island":**
  - Giáo sư Oak gửi thư triệu tập tại Pallet Town, kết hợp dữ liệu từ Mr. Fuji và Blaine để phục chế tấm hải đồ cổ **`Old Sea Map`**.
  - Mang `Old Sea Map` tới bến cảng Vermilion City lên con tàu đặc biệt tiến tới hòn đảo nhiệt đới biệt lập **Faraway Island** (mô phỏng hệ sinh thái rừng rậm nguyên sinh Guyana nơi các nhà khoa học từng phát hiện hóa thạch Mew).
  - **Cơ chế Giải đố Trò Chơi Trốn Tìm (Mew Hide-and-Seek):** Trong khu rừng hoa rực rỡ giữa đảo, chú `#151 Mew` tinh nghịch liên tục ẩn hiện trong các bụi cỏ phát ánh sáng hồng nhạt. Người chơi phải quan sát hướng cỏ lay và di chuyển khéo léo khép vòng vây (không chạy quá nhanh làm Mew giật mình dịch chuyển mất) để chạm mặt trực tiếp và bắt đầu trận đấu kỳ diệu!

{mew_battle}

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
| **3** | Goldenrod City | **Whitney** | Normal (Thường) | Plain Badge | Lv. 17–19 | "Cơn ác mộng kinh điển" với `Miltank` combo `Rollout` + `Milk Drink` + `Stomp` |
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

{red_mt_silver_table}

- **Tính năng MMO Season 2:** Mở khóa đầy đủ Pokédex Johto (#152–#251), chế tác **Apricorn Balls** (Heavy, Lure, Friend, Love, Moon, Fast, Level Ball), cơ chế húc cây **Headbutt**, đấu trường **Pokéathlon** 4 người và **Liên Minh Công Hội Kanto–Johto**.

---

### 4.2. SEASON 3: VÙNG HOENN — "XUNG ĐỘT LỤC ĐỊA & ĐẠI DƯƠNG"

- **Bối cảnh & Điểm nhấn Địa lý:** Vùng đảo nhiệt đới rộng lớn với hệ sinh thái đa dạng nhất từ trước tới nay: rừng mưa nhiệt đới Fortree City (nhà trên cây), sa mạc bão cát Route 111 (cần `Go-Goggles`), ngọn núi lửa hoạt động Mt. Chimney (cáp treo), đại dương sâu thẳm mở cơ chế **Lặn biển (`HM08 Dive`)** khám phá hang đáy biển, và thành phố kỳ quan Sootopolis nằm gọn trong miệng núi lửa ngập nước.
- **Khởi đầu Littleroot Town:** Giải cứu Giáo sư Birch khỏi Pokémon hoang dã để chọn 1 trong 3 Starter Hoenn (`Treecko` Grass, `Torchic` Fire, `Mudkip` Water); đồng hành và cạnh tranh cùng kình địch **Brendan / May** và cậu bé ốm yếu dần trở nên mạnh mẽ **Wally** (sở hữu **`#282 Gardevoir`** đã có sẵn trong `pokemon_roster.json`!).

#### Lộ trình Đầy đủ 8 Gym Vùng Hoenn
| STT | Thành phố | Thủ lĩnh (Gym Leader) | Hệ Chuyên Môn | Huy hiệu (Badge) | Điểm nhấn Thiết kế & Chiến thuật |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **1** | Rustboro City | **Roxanne** | Rock (Đá) | Stone Badge | Giới thiệu bài học khắc hệ sớm với `Geodude` & `Nosepass` (`Rock Tomb`) |
| **2** | Dewford Town | **Brawly** | Fighting (Giác Đấu) | Knuckle Badge | Gym tối dần sáng lên sau mỗi trận thắng; `Makuhita` dùng `Bulk Up` |
| **3** | Mauville City | **Wattson** | Electric (Điện) | Dynamo Badge | Mê cung hàng rào điện công tắc sàn; `Magneton` & `Manectric` (`Shock Wave`) |
| **4** | Lavaridge Town | **Flannery** | Fire (Lửa) | Heat Badge | Mê cung suối nước nóng và hố cát sụt; `Torkoal` combo `Sunny Day` + `Overheat` |
| **5** | Petalburg City | **Norman** | Normal (Thường) | Balance Badge | **Cha ruột nhân vật chính Hoenn!** 4 phòng chiến thuật; `Slaking` (BST 670, nội tại `Truant`) |
| **6** | Fortree City | **Winona** | Flying (Bay) | Feather Badge | Cửa xoay thanh gỗ; `Altaria` dùng `Dragon Dance` + `Earthquake` |
| **7** | Mossdeep City | **Tate & Liza** | Psychic (Tâm Linh) | Mind Badge | **Trận Đấu Đôi (Double Battle 2v2) biểu tượng!** Bộ đôi `Solrock` & `Lunatone` phối hợp `Calm Mind` + `Sunny Day` |
| **8** | Sootopolis City | **Wallace / Juan** | Water (Nước) | Rain Badge | Mê cung mặt băng nứt buộc đi đúng từng ô duy nhất; át chủ bài `Milotic` / `#230 Kingdra` |

#### Cuộc Chiến Hai Phe Ý Thức Hệ: Team Magma vs. Team Aqua
Khác với Team Rocket thuần túy trục lợi tội phạm ở Kanto–Johto, xung đột tại Hoenn xoay quanh **hai tổ chức cực đoan về sinh thái** (trong bản MMO kết hợp chuẩn *Emerald*, người chơi đồng thời ngăn chặn cả hai phe):
- **Team Magma (Thủ lĩnh Maxie, Phó chỉ huy Tabitha & Courtney):** Tin rằng mở rộng đất liền sẽ giúp nhân loại và Pokémon phát triển hưng thịnh. Chúng đánh cắp thiên thạch trên Mt. Chimney, cướp tàu ngầm và dùng **Red Orb** đánh thức Cổ Thần Lục Địa **Groudon** (`Ground` — Nội tại **`Drought`** thiêu đốt nắng gắt).
- **Team Aqua (Thủ lĩnh Archie, Phó chỉ huy Matt & Shelly):** Tin rằng đại dương là cội nguồn sự sống và muốn nhấn chìm bớt đất liền. Chúng tấn công Viện Thời tiết (Weather Institute), đột kích Seafloor Cavern dưới đáy biển và dùng **Blue Orb** đánh thức Cổ Thần Đại Dương **Kyogre** (`Water` — Nội tại **`Drizzle`** triệu hồi đại hồng thủy).
- **Sự kiện Khủng hoảng Thế giới MMO ("Thảm Họa Khí Hậu Hoenn"):** Khi cả Kyogre và Groudon thức tỉnh chạm trán ngay giữa lòng thành phố Sootopolis, toàn bộ các Kênh vùng Hoenn chuyển sang trạng thái **Khí hậu Hỗn loạn luân phiên Nắng cháy cực đoan và Bão mưa sấm chớp** theo từng phút! Người chơi phải giải mã phong ấn cổ đại, leo lên ngọn tháp đổ nát **Sky Pillar** (giải đố đi xe đạp **Mach Bike** tốc độ cao qua sàn đá nứt!) để triệu hồi Vị Thần Bầu Trời **Rayquaza** (`Dragon / Flying` — Nội tại `Air Lock`). Cắt cảnh Rayquaza xé toạc tầng mây giáng xuống Sootopolis gầm vang chấm dứt cuộc chiến Đất–Biển là một trong những trường đoạn sử thi hùng tráng nhất toàn game!

#### Liên Minh Hoenn & Nội Dung Endgame Season 3
- **Liên minh Ever Grande City:** Chinh phục Tứ Đại Thiên Vương **Sidney** (Dark — có `#359 Absol`), **Phoebe** (Ghost), **Glacia** (Ice), **Drake** (Dragon) và **Nhà Vô Địch Steven Stone** (chuyên gia hệ Steel với át chủ bài **`#376 Metagross`** — BST 600 đã được đồng bộ sẵn trong `pokemon_roster.json`!) hoặc **Wallace**.
- **Battle Frontier (Đảo Thử Thách 7 Đấu Trường):** Hệ thống Endgame PvE/PvP chiến thuật sâu sắc bậc nhất MMO gồm 7 cơ sở độc lập: *Battle Tower, Battle Dome (Giải đấu Loại trực tiếp), Battle Palace (AI tự đánh theo Nature), Battle Arena (3 lượt phân định), Battle Factory (Thuê Pokémon ngẫu nhiên), Battle Pike (Mê cung phòng may rủi)* và *Battle Pyramid (Sinh tồn trong bóng tối)*!
- **Huyền thoại Endgame Hoenn:**
  - **Chuỗi giải mã Chữ nổi Braille Tam Thần Cổ Đại (Regirock, Regice, Registeel)** tại Sealed Chamber (yêu cầu mang `Relicanth` và `Wailord` trong đội).
  - **Bộ đôi Lati@s (Latias & Latios)** du mục toàn bản đồ Hoenn + hòn đảo bí mật Southern Island.
  - **Delta Episode (Hậu truyện Khủng hoảng Thiên thạch — Co-op Raid):** Phối hợp cùng Steven Stone và cô gái bí ẩn Zinnia cưỡi **Rayquaza** bay ra tầng khí quyển phá hủy thiên thạch khổng lồ và chạm trán Pokémon ngoài hành tinh **Deoxys** (4 Hình thái Normal / Attack / Defense / Speed)!

#### Pokémon Biểu Tượng Season 3 Hoenn Đã Đồng Bộ Trong Hệ Thống (`pokemon_roster.json`)

{hoenn_preview_table}
""")

    return "\n".join(parts)
