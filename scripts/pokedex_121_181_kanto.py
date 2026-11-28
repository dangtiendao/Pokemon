"""Vietnamese game-design metadata for Late Kanto Pokemon (#121-#151)."""

KANTO_META = {
    121: {
        "title": "Starmie",
        "genus_vn": "Pokémon Bí Ẩn",
        "rarity": "Hiếm",
        "group": "Cuối Kanto",
        "role_tag": "Special Sweeper tốc độ cao & Xóa bẫy (Rapid Spinner)",
        "role_desc": (
            "Starmie là hình mẫu tấn công đặc biệt toàn diện bậc nhất cuối Kanto với SPD 115 và SpA 100, "
            "đồng thời đảm nhiệm vai trò dọn bẫy sân (Stealth Rock, Spikes) bằng Rapid Spin và hồi phục bền bỉ qua Recover. "
            "Sở hữu dải chiêu phủ hệ cực rộng (Water, Psychic, Ice, Electric), Starmie có thể xuyên phá cả đội hình phòng ngự lẫn đội hình tốc độ."
        ),
        "ability_advice": (
            "Natural Cure (Chữa Lành Tự Nhiên) là lựa chọn ổn định nhất để Starmie thoải mái hấp thụ trạng thái xấu (Tê liệt, Bỏng, Độc) "
            "rồi rút về xóa sạch; Analytic (Phân Tích) lại cực mạnh khi ép đối thủ đổi người vì đòn đánh lên mục tiêu vừa vào sân luôn được nhân 1.3× sát thương."
        ),
        "evo_unlock": (
            "Staryu (#120) → **Starmie (#121)** bằng cách sử dụng **Water Stone** (Đá Nước, mua tại Celadon Department Store tầng 4 hoặc nhặt tại Seafoam Islands). "
            "Khuyến nghị cho Staryu học đủ các chiêu nền tảng trước khi dùng đá, hoặc mở khóa lại chiêu qua NPC Move Reminder ở Two Island (Quần đảo Sevii)."
        ),
        "location": (
            "Không xuất hiện hoang dã ở lục địa Kanto; tiến hóa trực tiếp từ Staryu (câu bằng Super Rod tại Cerulean Cape, Vermilion Harbor, Seafoam Islands). "
            "Xuất hiện hoang dã cực hiếm (5%) khi Lướt sóng ban đêm tại **Cape Brink (Two Island)** và **Raid 4 Sao Hang Đá Biển (Seafoam Raid Den)** cấp 45–52."
        ),
        "moves": [
            ("rapid-spin", "Xóa bẫy sân (Stealth Rock, Spikes) và tăng +1 SPD giúp Starmie vượt tốc mọi đối thủ."),
            ("confuse-ray", "Gây Hỗn loạn chuẩn 100% để tạo khoảng trống dùng Recover hoặc dồn sát thương."),
            ("power-gem", "Phủ hệ Rock chuẩn xác, hạ gục các mối đe dọa Flying, Fire và Bug."),
            ("recover", "Hồi ngay 50% HP tối đa, giúp Starmie duy trì áp lực trong các trận đánh kéo dài."),
            ("surf", "Đòn STAB hệ Water chủ lực ổn định, sát thương cao và không bao giờ trượt."),
            ("psychic", "Đòn STAB hệ Psychic mạnh mẽ, có cơ hội hạ SpD mục tiêu để xuyên tường đặc biệt."),
            ("hydro-pump", "Đòn dứt điểm STAB hệ Water bùng nổ khi cần hạ gọn Boss hoặc đối thủ kháng yếu."),
            ("aqua-jet", "Đòn ưu tiên hệ Water giúp kết liễu mục tiêu còn ít máu bất chấp tốc độ đối phương."),
        ],
        "tms": [
            ("ice-beam", "Tạo bộ phủ hệ BoltBeam kết hợp Thunderbolt, xử lý triệt để hệ Dragon và Grass."),
            ("thunderbolt", "Hạ gục các đối thủ hệ Water khác và hệ Flying cực kỳ hiệu quả."),
            ("psyshock", "Tấn công vào DEF vật lý của mục tiêu để xuyên thủng tường đặc biệt như Blissey."),
            ("flip-turn", "Tạo nhịp xoay vòng (Pivot) an toàn, thoát khỏi bẫy Truy đuổi và giữ thế chủ động."),
        ],
        "type_item": "Mystic Water (Nước Thần Bí — tăng 20% sát thương chiêu hệ Water) hoặc Twisted Spoon (Thìa Xoắn — tăng 20% chiêu hệ Psychic)",
        "comp_items": "Life Orb (tối đa hóa sát thương dứt điểm mọi hệ) hoặc Heavy-Duty Boots (miễn sát thương bẫy sân khi vào xóa Hazard bằng Rapid Spin)",
    },
    122: {
        "title": "Mr. Mime",
        "genus_vn": "Pokémon Rào Chắn",
        "rarity": "Hiếm",
        "group": "Cuối Kanto",
        "role_tag": "Hỗ trợ Dựng tường (Dual Screener) & Khống chế Đặc biệt",
        "role_desc": (
            "Với SpD 120, SpA 100 và song hệ Psychic / Fairy miễn nhiễm hoàn toàn hệ Dragon, Mr. Mime là chuyên gia dựng lá chắn Reflect và Light Screen "
            "bảo vệ toàn đội hình trước khi đồng đội thiết lập sức mạnh. Ngoài vai trò hỗ trợ, Mr. Mime còn có khả năng kiểm soát sân đấu cực khó chịu bằng Encore, Trick và Misty Terrain."
        ),
        "ability_advice": (
            "Filter (Lọc Sát Thương) giảm 25% sát thương từ các đòn siêu hiệu quả (Ghost, Poison, Steel), giúp Mr. Mime đứng vững để dựng đủ hai lớp tường. "
            "Soundproof (Cách Âm) cực hữu ích khi khắc chế các đòn âm thanh xuyên Substitute như Hyper Voice hay Boomburst; Technician (Kỹ Thuật Viên) phù hợp lối chơi tấn công đặc thù với Magical Leaf và Icy Wind."
        ),
        "evo_unlock": (
            "Mime Jr. → **Mr. Mime (#122)** khi lên cấp lúc đã biết chiêu **Mimic** (trứng Mime Jr. mở khóa tại Sevii Nursery khi cho Mr. Mime giữ Odd Incense). "
            "Lưu ý hệ thống: Chuỗi tiến hóa toàn cục có nhánh Mr. Rime (Lv.42) dành riêng cho biến thể Galarian Mr. Mime; bản Kanto dừng ở Mr. Mime bản gốc trong Pokédex 181."
        ),
        "location": (
            "Trao đổi NPC tại ngôi nhà trên **Route 2** (đổi Abra lấy Mr. Mime mang tên biệt danh và tăng 1.5× EXP), "
            "hoặc bắt hoang dã hiếm (10%) tại **Route 21** và khu vực đô thị **Celadon Outskirts** cấp 28–36."
        ),
        "moves": [
            ("encore", "Khóa đối thủ vào chiêu vừa dùng trong 3 lượt, trừng phạt nặng các pha tăng chỉ số."),
            ("misty-terrain", "Tạo Địa hình Sương Mù 5 lượt, chống mọi trạng thái xấu và giảm nửa sát thương hệ Dragon."),
            ("protect", "Thăm dò đòn đánh đối thủ và câu lượt hồi máu hoặc sát thương độc."),
            ("light-screen", "Giảm 50% sát thương Đặc biệt toàn đội trong 5 lượt (8 lượt với Light Clay)."),
            ("reflect", "Giảm 50% sát thương Vật lý toàn đội trong 5 lượt, che lấp điểm yếu DEF 65 của Mr. Mime."),
            ("mystical-fire", "Đòn phủ hệ Fire đốt gục hệ Steel và chắc chắn giảm -1 SpA mục tiêu."),
            ("calm-mind", "Tăng +1 SpA và +1 SpD mỗi lượt để chuyển hóa từ hỗ trợ thành cỗ máy dứt điểm."),
            ("dazzling-gleam", "Đòn STAB hệ Fairy tấn công diện rộng trong đấu đôi, khắc chế hệ Dark và Dragon."),
            ("psychic", "Đòn STAB hệ Psychic chủ lực ổn định, xuyên phá hệ Poison vốn khắc chế Fairy."),
        ],
        "tms": [
            ("shadow-ball", "Phủ hệ Ghost đánh trả các đối thủ hệ Psychic và Ghost đối diện."),
            ("focus-blast", "Đòn hệ Fighting sức mạnh 120 xuyên thủng tường hệ Steel và Dark."),
            ("thunderbolt", "Tăng độ phủ hệ đặc biệt, uy hiếp các hệ Water và Flying phổ biến."),
            ("trick-room", "Đảo ngược thứ tự tốc độ trong đội hình chiến thuật chậm khi cần thiết."),
        ],
        "type_item": "Twisted Spoon (Thìa Xoắn — +20% Psychic) hoặc Pixie Plate (Phiến Đá Tiên — +20% Fairy)",
        "comp_items": "Light Clay (kéo dài Reflect và Light Screen từ 5 lên 8 lượt) hoặc Choice Scarf (dùng Trick khóa cứng tường phòng ngự đối phương)",
    },
    123: {
        "title": "Scyther",
        "genus_vn": "Pokémon Bọ Ngựa",
        "rarity": "Hiếm",
        "group": "Cuối Kanto",
        "role_tag": "Physical Sweeper tốc độ cao & Tiền tiến hóa Hai nhánh (Scizor / Kleavor)",
        "role_desc": (
            "Sở hữu BST lên tới 500 dù vẫn còn có thể tiến hóa, Scyther là dị biệt hiếm có trong thế giới Pokémon với ATK 110 và SPD 105. "
            "Nhờ Nội tại Technician nhân 1.5× sức mạnh các chiêu từ 60 lực trở xuống, các đòn Wing Attack hay Aerial Ace của Scyther đạt mức uy lực ngang ngửa chiêu cuối mà không hề mất độ chính xác."
        ),
        "ability_advice": (
            "Technician (Kỹ Thuật Viên) là lựa chọn vượt trội gần như tuyệt đối, biến Quick Attack (40 → 60), Wing Attack (60 → 90), "
            "Aerial Ace (60 → 90) và Dual Wingbeat thành vũ khí sát thương hủy diệt. Swarm chỉ phát huy khi máu dưới 1/3 còn Steadfast quá thụ động."
        ),
        "evo_unlock": (
            "**Scyther (#123)** là điểm rẽ nhánh tiến hóa liên thế hệ cực kỳ giá trị với 2 hướng độc lập: "
            "(1) Tiến hóa thành **Scizor (#212)** khi Trao đổi (hoặc dùng **Link Cable**) lúc đang giữ **Metal Coat**; "
            "(2) Tiến hóa thành **Kleavor (#900)** khi sử dụng trực tiếp đá cổ đại **Black Augurite** (săn tại Mt. Ember hoặc Raid Hang Đá Sevii)."
        ),
        "location": (
            "Bắt tại **Safari Zone (Khu vực Trung tâm & Khu Bắc — 10%)** cấp 25–30, "
            "đổi thưởng tại **Celadon Game Corner** (5.500 Xu), hoặc săn đàn hiếm vào buổi sáng tại **Route 15** (hậu truyện) cấp 42–48."
        ),
        "moves": [
            ("quick-attack", "Đòn ưu tiên được Technician cường hóa lên lực 60, chuyên dứt điểm mục tiêu thấp máu."),
            ("false-swipe", "Giữ lại đúng 1 HP cho Pokémon hoang dã — vũ khí bắt Huyền thoại hoàn hảo."),
            ("wing-attack", "Đòn STAB hệ Flying được Technician nâng lực từ 60 lên 90 với độ chính xác 100%."),
            ("agility", "Tăng +2 SPD ngay lập tức để vượt mặt cả những đối thủ cầm Choice Scarf."),
            ("x-scissor", "Đòn STAB hệ Bug vật lý ổn định, chuyên trừng phạt hệ Psychic và Dark."),
            ("close-combat", "Đòn phủ hệ Fighting lực 120 xuyên thủng hoàn toàn các bức tường hệ Steel và Rock."),
            ("swords-dance", "Tăng +2 ATK trong một lượt, mở khóa chuỗi quét sạch toàn đội đối thủ."),
            ("night-slash", "Đòn hệ Dark tỷ lệ chí mạng cao, đánh phủ hệ Ghost kháng Fighting."),
        ],
        "tms": [
            ("dual-wingbeat", "Đánh 2 lần hệ Flying (40×2), qua Technician đạt tổng lực 120 phá xuyên Focus Sash và Substitute."),
            ("u-turn", "Đòn STAB hệ Bug giúp gây sát thương rồi rút lui an toàn giữ nhịp trận đấu."),
            ("acrobatics", "Khi không giữ vật phẩm đạt sức mạnh 110 hệ Flying cực kỳ bùng nổ."),
            ("brick-break", "Phá vỡ Reflect và Light Screen của đối thủ trong khi vẫn phủ tốt hệ Steel và Rock."),
        ],
        "type_item": "Silver Powder (Bột Bạc — +20% Bug) hoặc Sharp Beak (Mỏ Sắc — +20% Flying)",
        "comp_items": "Heavy-Duty Boots (bắt buộc để né điểm yếu ×4 từ bẫy đá Stealth Rock) hoặc Eviolite (tăng 50% cả DEF lẫn SpD vì Scyther còn tiến hóa được)",
    },
    124: {
        "title": "Jynx",
        "genus_vn": "Pokémon Hình Người",
        "rarity": "Hiếm",
        "group": "Cuối Kanto",
        "role_tag": "Glass Cannon Đặc biệt & Khống chế Giấc ngủ (Sleep Inducer)",
        "role_desc": (
            "Jynx sở hữu SpA 115 và SPD 95 cùng bộ song hệ tấn công Ice / Psychic cực kỳ khó đỡ, lại nắm giữ chiêu độc quyền Lovely Kiss gây ngủ với độ chính xác 75%. "
            "Dù chỉ số DEF 35 rất mong manh trước đòn vật lý, Jynx là sát thủ phá tường xuất sắc nếu được đưa vào sân đúng nhịp trước các mục tiêu hệ Water hoặc Special Attacker."
        ),
        "ability_advice": (
            "Dry Skin (Da Khô) là Nội tại Ẩn thay đổi hoàn toàn đẳng cấp của Jynx: miễn nhiễm và hồi 25% HP khi trúng đòn hệ Water, "
            "cho phép Jynx lao thẳng vào mặt các tường hệ Water để gây ngủ bằng Lovely Kiss rồi thiết lập Nasty Plot. "
            "Trong trường hợp dùng Nội tại Thường, Oblivious (Vô Tư) giúp kháng Taunt và Intimidate rất tốt."
        ),
        "evo_unlock": (
            "Smoochum → **Jynx (#124)** khi đạt **Lv.30** (trứng Smoochum nở được tại Sevii Nursery khi lai tạo Jynx). "
            "Jynx không có tiến hóa tiếp theo."
        ),
        "location": (
            "Trao đổi NPC tại **Cerulean City** (đổi Poliwhirl lấy Jynx), "
            "hoặc bắt hoang dã tại tầng sâu băng giá **Seafoam Islands (B3F–B4F — 15%)** và **Icefall Cave (Four Island — 20%)** cấp 38–46."
        ),
        "moves": [
            ("draining-kiss", "Đòn hệ Fairy vừa phủ hệ Dark vừa hồi 75% sát thương gây ra."),
            ("powder-snow", "Đòn hệ Ice cơ bản diện rộng ở giai đoạn đầu, có 10% cơ hội Đóng băng."),
            ("fake-tears", "Giảm -2 SpD đối thủ, mở đường cho đòn Ice Beam hoặc Psychic hạ gục chỉ sau 1 hit."),
            ("psychic", "Đòn STAB hệ Psychic mạnh mẽ, áp đảo hệ Fighting và Poison."),
            ("lovely-kiss", "Chiêu thương hiệu của Jynx: ru ngủ mục tiêu với độ chính xác 75%, cao hơn hẳn Hypnosis."),
            ("mean-look", "Giam giữ mục tiêu không thể đổi ra, tạo combo kết liễu kinh điển với Perish Song."),
            ("perish-song", "Đếm ngược 3 lượt hạ gục toàn bộ Pokémon trên sân — vũ khí trị Boss tường trâu."),
            ("blizzard", "Đòn STAB hệ Ice lực 110 diện rộng, đạt độ chính xác 100% dưới thời tiết Tuyết/Mưa đá."),
        ],
        "tms": [
            ("ice-beam", "Đòn STAB hệ Ice chuẩn xác 100%, lựa chọn tin cậy hơn Blizzard khi không có tuyết."),
            ("nasty-plot", "Tăng +2 SpA ngay sau khi ru ngủ đối thủ bằng Lovely Kiss để quét sạch đội hình."),
            ("focus-blast", "Đòn phủ hệ Fighting lực 120 xử lý hệ Steel và Dark vốn khắc chế song hệ của Jynx."),
            ("psyshock", "Tấn công vào DEF vật lý, hạ nhanh các tường đặc biệt của đối phương."),
        ],
        "type_item": "Never-Melt Ice (Băng Vĩnh Cửu — +20% Ice) hoặc Twisted Spoon (Thìa Xoắn — +20% Psychic)",
        "comp_items": "Focus Sash (bảo hiểm sống sót qua 1 đòn vật lý để tung Lovely Kiss) hoặc Choice Scarf (vượt tốc ru ngủ hoặc quét sân)",
    },
    125: {
        "title": "Electabuzz",
        "genus_vn": "Pokémon Điện Lực",
        "rarity": "Hiếm",
        "group": "Cuối Kanto",
        "role_tag": "Fast Special/Mixed Attacker & Tiền tiến hóa của Electivire",
        "role_desc": (
            "Electabuzz nổi bật với SPD 105 nhanh hơn cả dạng tiến hóa Electivire (SPD 95), đi kèm SpA 95 và ATK 83 đủ linh hoạt để chơi tấn công đặc biệt lẫn hỗn hợp. "
            "Chỉ có duy nhất 1 điểm yếu là hệ Ground, Electabuzz rất đáng tin cậy trong nửa cuối hành trình Kanto trước các Gym hệ Water, Flying và dàn Pokémon của Lorelei."
        ),
        "ability_advice": (
            "Static (Tĩnh Điện) có 30% gây Tê liệt khi đối thủ tung đòn tiếp xúc, tạo giá trị kiểm soát tốc độ bất ngờ. "
            "Vital Spirit (Tinh Thần Sục Sôi — Ẩn) miễn nhiễm hoàn toàn trạng thái Ngủ, khắc chế trực diện các Pokémon chuyên dùng Spore hay Sleep Powder."
        ),
        "evo_unlock": (
            "Elekid → **Electabuzz (#125)** ở **Lv.30** → **Electivire (#466)** khi Trao đổi (hoặc dùng **Link Cable**) lúc giữ vật phẩm **Electirizer** "
            "(nhặt tại Power Plant khu vực bí mật hoặc đổi ở Battle Tower)."
        ),
        "location": (
            "Bắt hoang dã tại **Power Plant (Nhà máy Điện Route 10 — 15%)** cấp 34–40, "
            "và xuất hiện phổ biến hơn trong bão giông tại **Kindle Road (One Island — 20%)** cấp 42–48."
        ),
        "moves": [
            ("quick-attack", "Đòn ưu tiên xử lý nhanh đối thủ còn chút máu cuối cùng."),
            ("thunder-wave", "Làm tê liệt mục tiêu, cắt giảm 50% tốc độ kẻ thù để toàn đội dễ áp đảo."),
            ("thunder-punch", "Đòn STAB vật lý hệ Electric chuẩn xác 100%, có 10% gây Tê liệt."),
            ("discharge", "Đòn STAB diện rộng với tỷ lệ gây Tê liệt lên tới 30%, cực tốt trong đấu đôi."),
            ("low-kick", "Đòn phủ hệ Fighting gây sát thương theo cân nặng mục tiêu, cực mạnh trước Snorlax và Tyranitar."),
            ("thunderbolt", "Đòn STAB hệ Electric chủ lực cân bằng hoàn hảo giữa sức mạnh 90 và chính xác 100%."),
            ("light-screen", "Hỗ trợ giảm 50% sát thương đặc biệt cho cả đội hình trong 5 lượt."),
            ("thunder", "Đòn dứt điểm lực 110 hệ Electric, không bao giờ trượt dưới thời tiết Mưa."),
        ],
        "tms": [
            ("volt-switch", "Đòn STAB xoay vòng (Pivot) giúp cấu rỉa máu và đổi người giữ lợi thế."),
            ("psychic", "Phủ hệ Psychic đối phó các đối thủ hệ Fighting và Poison."),
            ("focus-blast", "Xuyên thủng các bức tường hệ Steel, Rock và Normal."),
            ("ice-punch", "Bổ sung đòn hệ Ice cực quan trọng để khắc chế trực tiếp hệ Ground và Dragon."),
        ],
        "type_item": "Magnet (Nam Châm — +20% sát thương chiêu hệ Electric)",
        "comp_items": "Eviolite (tận dụng việc Electabuzz còn tiến hóa được để nâng 50% DEF và SpD, trở thành hỗ trợ Follow Me/Light Screen siêu trâu) hoặc Life Orb",
    },
    126: {
        "title": "Magmar",
        "genus_vn": "Pokémon Phun Lửa",
        "rarity": "Hiếm",
        "group": "Cuối Kanto",
        "role_tag": "Mixed Fire Breaker & Tiền tiến hóa của Magmortar",
        "role_desc": (
            "Magmar là đối trọng hệ Fire của Electabuzz với ATK 95, SpA 100 và SPD 93, nhanh hơn hẳn dạng tiến hóa Magmortar (SPD 83). "
            "Bộ chiêu thức đa dạng từ Lava Plume gây bỏng đến Clear Smog xóa chỉ số buff giúp Magmar hoạt động xuất sắc cả ở vai trò phá tường lẫn khống chế nhịp độ."
        ),
        "ability_advice": (
            "Flame Body (Cơ Thể Bốc Cháy) có 30% gây Bỏng đối thủ đánh cận chiến (vừa cắt đôi ATK kẻ địch vừa rút ngắn một nửa số bước ấp Trứng ngoài bản đồ). "
            "Vital Spirit (Ẩn) bảo vệ Magmar khỏi mọi chiêu ru ngủ khi đối đầu hệ Grass."
        ),
        "evo_unlock": (
            "Magby → **Magmar (#126)** ở **Lv.30** → **Magmortar (#467)** khi Trao đổi (hoặc dùng **Link Cable**) lúc giữ vật phẩm **Magmarizer** "
            "(nhặt trong lòng núi lửa Mt. Ember hoặc đổi tại Battle Tower)."
        ),
        "location": (
            "Bắt hoang dã tại **Pokémon Mansion (Cinnabar Island — 15%)** cấp 36–42 "
            "và sườn núi lửa **Mt. Ember (One Island — 25%)** cấp 42–48."
        ),
        "moves": [
            ("clear-smog", "Đòn phủ hệ Poison chuẩn xác tuyệt đối, xóa sạch mọi chỉ số tăng cường của đối thủ."),
            ("confuse-ray", "Gây Hỗn loạn làm gián đoạn chuỗi thiết lập của kẻ thù."),
            ("fire-punch", "Đòn STAB vật lý hệ Fire ổn định, tận dụng chỉ số ATK 95 rất khá của Magmar."),
            ("lava-plume", "Đòn STAB đặc biệt diện rộng với 30% cơ hội gây Bỏng, ép lùi các đấu sĩ vật lý."),
            ("low-kick", "Đòn phủ hệ Fighting đánh cực đau vào các tường Rock và Normal hạng nặng."),
            ("flamethrower", "Đòn STAB hệ Fire chủ lực với lực 90 và độ chính xác 100%."),
            ("sunny-day", "Kích hoạt Nắng gắt tăng 50% uy lực chiêu hệ Fire và giảm 50% sát thương hệ Water nhận vào."),
            ("fire-blast", "Đòn kết liễu lực 110 hệ Fire, đủ sức thiêu rụi hầu hết mục tiêu không kháng Fire."),
        ],
        "tms": [
            ("will-o-wisp", "Chủ động gây Bỏng để cắt đôi sức tấn công vật lý của đối phương."),
            ("psychic", "Phủ hệ Psychic đối phó hệ Poison và Fighting."),
            ("focus-blast", "Đòn phủ đặc biệt lực 120 hạ gục hệ Rock vốn khắc chế Fire."),
            ("overheat", "Tung đòn bùng nổ lực 130 trước khi rút lui xoay vòng chiến thuật."),
        ],
        "type_item": "Charcoal (Than Củi — +20% sát thương chiêu hệ Fire)",
        "comp_items": "Eviolite (tăng mạnh khả năng chống chịu nhờ còn bậc tiến hóa Magmortar) hoặc Heavy-Duty Boots (tránh mất 25% HP khi đạp Stealth Rock)",
    },
    127: {
        "title": "Pinsir",
        "genus_vn": "Pokémon Bọ Kẹp",
        "rarity": "Hiếm",
        "group": "Cuối Kanto",
        "role_tag": "Physical Wallbreaker & Moxie Snowball Sweeper",
        "role_desc": (
            "Sở hữu ATK 125 uy mãnh cùng DEF 100 chắc chắn, Pinsir là mãnh thú vật lý thuần hệ Bug hiếm hoi có thể áp đảo đối thủ bằng chuỗi chiêu hệ Fighting cực mạnh. "
            "Điểm nổi bật nhất của Pinsir là khả năng lăn cầu tuyết (snowball) sau mỗi mạng hạ gục nhờ Moxie hoặc bỏ qua mọi Nội tại phòng thủ khó chịu bằng Mold Breaker."
        ),
        "ability_advice": (
            "Moxie (Hăng Máu — Ẩn) tăng +1 ATK mỗi khi hạ gục một Pokémon, biến Pinsir thành cỗ máy càn quét không thể ngăn cản về cuối trận. "
            "Mold Breaker (Phá Khuôn) là phương án dự phòng cực hay để đánh xuyên Sturdy, Levitate và Disguise."
        ),
        "evo_unlock": (
            "**Pinsir (#127)** là loài đơn cấp không có tiến hóa thường. "
            "Ở giai đoạn Hậu truyện, Pinsir có thể đạt trạng thái **Mega Pinsir** (Bug / Flying, Nội tại Aerilate, BST 600) khi cầm **Pinsirite** mở khóa qua thử thách Battle Tower."
        ),
        "location": (
            "Bắt tại **Safari Zone (Khu Bắc & Khu Tây — 10%)** cấp 25–30, "
            "đổi thưởng tại **Celadon Game Corner** (5.500 Xu), hoặc săn tại **Berry Forest (Three Island — 15%)** cấp 42–48."
        ),
        "moves": [
            ("seismic-toss", "Gây sát thương cố định bằng đúng cấp độ người dùng, xuyên qua mọi lớp tăng DEF."),
            ("bug-bite", "Đòn STAB hệ Bug cướp và ăn ngay Quả Berry đối thủ đang cầm."),
            ("storm-throw", "Đòn hệ Fighting luôn đánh Chí mạng (xuyên qua các lớp buff DEF của đối phương)."),
            ("brick-break", "Đập tan lá chắn Reflect và Light Screen của đội hình phòng ngự."),
            ("x-scissor", "Đòn STAB hệ Bug chủ lực ổn định, tận dụng tối đa chỉ số ATK 125."),
            ("swords-dance", "Nhân đôi chỉ số ATK ngay trong 1 lượt, mở đường kết liễu cả tường DEF cao."),
            ("close-combat", "Đòn hệ Fighting uy lực 120 đập nát hệ Steel và Rock vốn khắc chế Pinsir."),
            ("superpower", "Phương án thay thế Close Combat khi cần dứt điểm nhanh một mục tiêu đơn lẻ."),
        ],
        "tms": [
            ("earthquake", "Đòn phủ hệ Ground lực 100 kết hợp Mold Breaker đánh trúng cả mục tiêu có Levitate."),
            ("stone-edge", "Hạ gục các đối thủ hệ Flying và Fire là hai thiên địch lớn nhất của Pinsir."),
            ("knock-off", "Gỡ bỏ vật phẩm quan trọng của tường phòng ngự và phủ hiệu quả hệ Ghost."),
            ("facade", "Đòn hệ Normal lực 140 khi dính trạng thái xấu, đặc biệt hiệu quả nếu bị đối thủ gây Bỏng hoặc Độc."),
        ],
        "type_item": "Silver Powder (Bột Bạc — +20% sát thương chiêu hệ Bug)",
        "comp_items": "Choice Scarf (bù đắp SPD 85 để kích hoạt chuỗi hạ gục Moxie liên hoàn) hoặc Heavy-Duty Boots (tránh sát thương Stealth Rock)",
    },
    128: {
        "title": "Tauros",
        "genus_vn": "Pokémon Bò Hoang",
        "rarity": "Hiếm",
        "group": "Cuối Kanto",
        "role_tag": "Fast Physical Striker & Sheer Force Wallbreaker",
        "role_desc": (
            "Từng là vị vua không ngai của đấu trường Kanto cổ điển, Tauros kết hợp SPD 110 bùng nổ, ATK 100 vững vàng và DEF 95 cứng cáp. "
            "Với ba Nội tại đều thuộc hàng thượng thừa và bộ chiêu phủ hệ vật lý lẫn đặc biệt đáng kinh ngạc, Tauros cực kỳ khó đoán đối với mọi huấn luyện viên đối mặt."
        ),
        "ability_advice": (
            "Sheer Force (Sức Mạnh Tuyệt Đối — Ẩn) tăng 1.3× uy lực các chiêu có hiệu ứng phụ (như Body Slam, Zen Headbutt, Rock Slide, Iron Head) "
            "đồng thời triệt tiêu hoàn toàn sát thương phản hồi của Life Orb — tạo ra nguồn sát thương khủng khiếp. "
            "Intimidate (Hăm Dọa) lại cực giá trị khi vào sân giảm -1 ATK đối phương trong lối chơi cân bằng."
        ),
        "evo_unlock": (
            "**Tauros (#128)** là loài đơn cấp không tiến hóa. Người chơi có thể mở khóa thêm các biến thể vùng Paldea (Combat / Blaze / Aqua Breed) "
            "thông qua Sự kiện Đàn Bò Hoang đặc biệt ở đồng cỏ Sevii sau khi hoàn thành National Dex."
        ),
        "location": (
            "Bắt hoang dã tại **Safari Zone (Khu Tây & Khu Bắc — 8%)** cấp 26–30; "
            "xuất hiện theo đàn tại **Route 16 Thảo nguyên Hậu truyện** và **Raid 4 Sao Safari Den** cấp 45–52."
        ),
        "moves": [
            ("work-up", "Tăng đồng thời +1 ATK và +1 SpA cho lối chơi tấn công hỗn hợp."),
            ("horn-attack", "Đòn STAB hệ Normal gọn gàng và ổn định ở giai đoạn giữa hành trình."),
            ("zen-headbutt", "Đòn phủ hệ Psychic trừng phạt hệ Fighting — điểm yếu duy nhất của Tauros — và được Sheer Force tăng lực lên 104."),
            ("raging-bull", "Đòn STAB hệ Normal lực 90 độc quyền, phá sạch Reflect, Light Screen và Aurora Veil."),
            ("rest", "Hồi đầy 100% HP và xóa trạng thái xấu trong tình huống khẩn cấp."),
            ("outrage", "Đòn phủ hệ Dragon lực 120 càn quét mọi mục tiêu không phải Steel hay Fairy."),
            ("double-edge", "Đòn STAB hệ Normal lực 120 mang sát thương hủy diệt đổi lấy 1/3 phản đòn."),
            ("giga-impact", "Đòn kết liễu tối thượng lực 150 để hạ gục Boss cuối trận."),
        ],
        "tms": [
            ("body-slam", "Đòn STAB hệ Normal lực 85, lên tới 110.5 lực dưới Sheer Force mà không chịu phản đòn."),
            ("earthquake", "Phủ hệ Ground xử lý triệt để hệ Rock và Steel kháng đòn hệ Normal."),
            ("close-combat", "Đòn hệ Fighting lực 120 đục thủng tường Rock/Steel cực nhanh."),
            ("rock-slide", "Được Sheer Force tăng lực lên 97.5 và hạ gục nhanh hệ Flying lẫn Ice."),
        ],
        "type_item": "Silk Scarf (Khăn Lụa — +20% sát thương chiêu hệ Normal)",
        "comp_items": "Life Orb (kết hợp Sheer Force giúp tăng tổng cộng 1.69× sát thương mà không mất 10% HP phản đòn) hoặc Choice Band",
    },
    129: {
        "title": "Magikarp",
        "genus_vn": "Pokémon Cá Chép",
        "rarity": "Phổ biến",
        "group": "Cuối Kanto",
        "role_tag": "Pokémon Tiền tiến hóa Kinh điển (Đầu tư dài hạn → Gyarados)",
        "role_desc": (
            "Mang danh hiệu Pokémon yếu nhất Kanto với BST 200 (ATK 10, SpA 15), Magikarp là bài học kinh điển về sự kiên nhẫn trong thiết kế nhập vai Pokémon. "
            "Dù vô hại ở cấp độ thấp, việc bỏ công nuôi dưỡng Magikarp lên Lv.20 mang lại phần thưởng xứng đáng bậc nhất toàn game: quái thú Gyarados BST 540 từ rất sớm."
        ),
        "ability_advice": (
            "Swift Swim (Bơi Nhanh) giúp Magikarp đạt tốc độ cực cao dưới mưa (chủ yếu hữu dụng khi tiến hóa thành Gyarados có Intimidate). "
            "Rattled (Hoảng Loạn — Ẩn) cực kỳ đáng săn vì khi tiến hóa thành Gyarados nó sẽ chuyển hóa thành Nội tại Ẩn **Moxie** siêu mạnh!"
        ),
        "evo_unlock": (
            "**Magikarp (#129)** → **Gyarados (#130)** khi đạt **Lv.20**. "
            "Đây là một trong những mốc tiến hóa sớm mang lại bước nhảy vọt BST lớn nhất lịch sử Pokémon (+340 BST chỉ sau một cấp độ)."
        ),
        "location": (
            "Xuất hiện tại hầu hết mọi vùng nước Kanto khi câu bằng **Old Rod (100%)** cấp 5–10; "
            "cũng có thể mua ngay từ gã thương nhân tại **Pokémon Center Route 4** trước hang Mt. Moon với giá 500 Pokédollar."
        ),
        "moves": [
            ("splash", "Chiêu biểu tượng không gây bất kỳ tác dụng gì, phản ánh hoàn hảo bản chất yếu ớt ban đầu của Magikarp."),
            ("tackle", "Đòn tấn công đầu tiên học ở Lv.15 giúp Magikarp tự đánh kết liễu mục tiêu thấp máu để lấy EXP."),
            ("flail", "Đòn đánh đạt sức mạnh tối đa 200 khi HP tụt xuống dưới 4%, chỉ dùng trong chiến thuật vui với Focus Sash."),
        ],
        "tms": [
            ("hydro-pump", "Chiêu sự kiện đặc biệt hiếm có (Move Tutor) dành cho bản sưu tầm, không cần thiết cho lối chơi chính."),
            ("bounce", "Chiêu Move Tutor hiếm cho phép Magikarp tạo áp lực bất ngờ trước khi tiến hóa."),
            ("tackle", "Khuyến nghị dùng Exp. Share để đưa Magikarp thẳng lên Lv.20 thay vì đầu tư TM vào dạng chưa tiến hóa."),
        ],
        "type_item": "Mystic Water (Nước Thần Bí — dùng để sẵn sàng cho Gyarados sau khi tiến hóa ở Lv.20)",
        "comp_items": "Exp. Share / Lucky Egg (tăng tốc quá trình lên Lv.20 nhanh nhất) hoặc Focus Sash (kích hoạt combo Flail 200 lực vui nhộn)",
    },
    130: {
        "title": "Gyarados",
        "genus_vn": "Pokémon Hung Bạo",
        "rarity": "Hiếm",
        "group": "Cuối Kanto",
        "role_tag": "Dragon Dance Physical Sweeper & Bulky Intimidate Pivot",
        "role_desc": (
            "Sở hữu ATK 125, HP 95, SpD 100 cùng tổng chỉ số 540, Gyarados là trụ cột gần như không thể thiếu trong đội hình chinh phục Liên đoàn Kanto lẫn đấu hạng. "
            "Song hệ Water / Flying mang lại miễn nhiễm Ground và kháng hàng loạt hệ mạnh như Fighting, Fire, Water, Bug, giúp Gyarados dễ dàng đứng vững tung Dragon Dance rồi quét sạch đối thủ."
        ),
        "ability_advice": (
            "Intimidate (Hăm Dọa) giảm -1 ATK đối thủ ngay khi vào sân, tạo cơ hội an toàn tuyệt đối để thiết lập Dragon Dance và hỗ trợ đồng đội cực tốt. "
            "Moxie (Hăng Máu — Ẩn) biến Gyarados thành cơn ác mộng quét chuỗi khi mỗi mạng hạ gục lại cộng thêm +1 ATK liên tục."
        ),
        "evo_unlock": (
            "Tiến hóa từ **Magikarp (#129)** ở **Lv.20**. "
            "Trong giai đoạn Hậu truyện, Gyarados có thể tiến hóa **Mega Gyarados** (đổi sang song hệ Water / Dark, Nội tại Mold Breaker, BST 640) khi cầm **Gyaradosite**."
        ),
        "location": (
            "Tiến hóa từ Magikarp ở Lv.20 (phổ biến nhất); có thể câu trực tiếp bằng **Super Rod (15%)** tại **Fuchsia City, Route 23, Cerulean Cave** cấp 35–48. "
            "Sự kiện Đặc biệt: **Red Gyarados (Shiny Đỏ)** xuất hiện tại Hồ Sương Mù **Cape Brink (Two Island)** trong nhiệm vụ Hậu truyện."
        ),
        "moves": [
            ("ice-fang", "Đòn phủ hệ Ice xử lý sớm các đối thủ hệ Grass và Dragon."),
            ("waterfall", "Đòn STAB hệ Water vật lý chủ lực (lực 80, chính xác 100%) kèm 20% làm Chùn bước (Flinch)."),
            ("crunch", "Đòn phủ hệ Dark đánh xuyên hệ Psychic và Ghost, có 20% giảm DEF đối thủ."),
            ("dragon-dance", "Chiêu thiết lập cốt lõi: tăng đồng thời +1 ATK và +1 SPD mỗi lượt để càn quét toàn sân."),
            ("bounce", "Đòn STAB hệ Flying vật lý có 30% gây Tê liệt, khắc chế hệ Grass và Fighting."),
            ("iron-head", "Đòn phủ hệ Steel trừng phạt hệ Fairy và Ice, kết hợp tỷ lệ 30% gây Chùn bước."),
            ("outrage", "Đòn phủ hệ Dragon lực 120 bùng nổ khi cần dứt điểm rồng đối phương."),
            ("hurricane", "Đòn STAB đặc biệt lực 110 cho biến thể đánh hỗn hợp dưới đội hình Mưa."),
        ],
        "tms": [
            ("earthquake", "Phủ hệ Ground tuyệt hảo để đập nát các đối thủ hệ Electric (khắc tinh ×4) và Steel."),
            ("stone-edge", "Hạ gục các đối thủ hệ Ice, Flying và Water/Flying khác như Zapdos hay Articuno."),
            ("taunt", "Khóa chặt các Pokémon dựng bẫy, hồi máu hoặc gây trạng thái như Blissey và Steelix."),
            ("substitute", "Chặn đòn trạng thái (Will-O-Wisp, Thunder Wave) để thoải mái nâng Dragon Dance."),
        ],
        "type_item": "Mystic Water (Nước Thần Bí — +20% Water) hoặc Sharp Beak (Mỏ Sắc — +20% Flying)",
        "comp_items": "Heavy-Duty Boots (khắc phục điểm yếu Stealth Rock để ra vào liên tục kích Intimidate), Leftovers hoặc Gyaradosite (Tiến hóa Mega)",
    },
    131: {
        "title": "Lapras",
        "genus_vn": "Pokémon Chuyên Chở",
        "rarity": "Rất hiếm",
        "group": "Cuối Kanto",
        "role_tag": "Bulky Water/Ice Tank & Perish Trap / Rain Support",
        "role_desc": (
            "Lapras là pháo đài biển khơi thanh lịch với HP 130, SpD 95 và bộ chỉ số cân bằng 535 BST. "
            "Nhờ vừa chịu đòn tốt vừa sở hữu song hệ tấn công Water / Ice cùng kho chiêu phủ hệ cực đa dạng (Electric, Psychic, Dragon), "
            "Lapras cực kỳ mạnh trong các trận đấu trường kỳ, đặc biệt là khắc tinh tự nhiên của đội hình hệ Rồng của Lance."
        ),
        "ability_advice": (
            "Water Absorb (Hấp Thụ Nước) là lựa chọn số một giúp Lapras hoàn toàn miễn nhiễm đòn hệ Water và hồi lại 25% HP tối đa. "
            "Shell Armor (Giáp Vỏ Sò) chống 100% đòn Chí mạng cực hữu ích trong các thử thách Nuzlocke/Boss; "
            "Hydration (Dưỡng Ẩm — Ẩn) kết hợp Rest + Rain Dance cho phép hồi đầy máu và tỉnh dậy ngay cuối lượt."
        ),
        "evo_unlock": (
            "**Lapras (#131)** là loài đơn cấp không có tiến hóa. "
            "Trong thiết kế thế giới mở Kanto, Lapras còn mở khóa kỹ năng di chuyển trên mặt nước tốc độ cao (**Surf Mount** độc quyền nhanh hơn 25% trên biển)."
        ),
        "location": (
            "Quà tặng cốt truyện từ nhân viên **Silph Co. tầng 7 (Saffron City)** sau khi đánh bại Rival (Lv.25); "
            "bắt hoang dã cực hiếm (5%) mỗi **Thứ Sáu** tại hồ băng sâu nhất **Icefall Cave (Four Island)** cấp 45–50."
        ),
        "moves": [
            ("sing", "Ru ngủ mục tiêu để tạo khoảng trống hồi máu hoặc đổi đồng đội."),
            ("life-dew", "Hồi 25% HP cho bản thân và đồng đội trong Đấu đôi, gia tăng sức bền vượt trội."),
            ("ice-shard", "Đòn STAB ưu tiên hệ Ice kết liễu nhanh các hệ Dragon hay Flying còn thấp máu."),
            ("confuse-ray", "Gây Hỗn loạn chuẩn 100% làm rối loạn nhịp tấn công đối thủ."),
            ("body-slam", "Đòn vật lý có 30% gây Tê liệt, rất hữu dụng ở giữa game."),
            ("ice-beam", "Đòn STAB hệ Ice chủ lực (lực 90, chính xác 100%), nghiền nát hệ Dragon, Grass, Ground, Flying."),
            ("surf", "Đòn STAB hệ Water chủ lực ổn định, phối hợp xuất sắc với đồng đội hệ Water Absorb khác."),
            ("perish-song", "Vũ khí phá vỡ các đội hình phòng thủ tăng chỉ số kéo dài hoặc Boss bất khả chiến bại."),
            ("sheer-cold", "Đòn hạ gục tức thì (OHKO) hệ Ice dành cho tình huống đánh cược chiến thuật."),
        ],
        "tms": [
            ("freeze-dry", "Đòn hệ Ice cực hiếm đánh siêu hiệu quả ×2 lên chính hệ Water — khắc chế tuyệt đối Gyarados, Kingdra và Vaporeon."),
            ("thunderbolt", "Tạo bộ phủ hệ BoltBeam trứ danh cùng Ice Beam, hầu như không hệ nào kháng nổi."),
            ("psychic", "Đánh trả các đối thủ hệ Fighting vốn là điểm yếu lớn của Lapras."),
            ("substitute", "Tạo hình nhân chống trạng thái xấu và tận dụng lượng HP 130 khổng lồ."),
        ],
        "type_item": "Never-Melt Ice (Băng Vĩnh Cửu — +20% Ice) hoặc Mystic Water (Nước Thần Bí — +20% Water)",
        "comp_items": "Leftovers (hồi 1/16 HP mỗi lượt khuếch đại chỉ số HP 130) hoặc Assault Vest (nâng SpD lên mức tường sắt chịu mọi đòn đặc biệt)",
    },
    132: {
        "title": "Ditto",
        "genus_vn": "Pokémon Biến Hình",
        "rarity": "Hiếm",
        "group": "Cuối Kanto",
        "role_tag": "Revenge Killer Chống Setup (Imposter) & Trụ cột Nhân giống (Breeding)",
        "role_desc": (
            "Chỉ sở hữu toàn bộ chỉ số gốc ở mức 48 (BST 288) và đúng 1 chiêu duy nhất là Transform, Ditto lại là một trong những Pokémon ảnh hưởng sâu rộng nhất toàn bộ hệ thống game. "
            "Trong chiến đấu, Imposter Ditto sao chép toàn bộ chỉ số (trừ HP), chiêu thức lẫn mức buff của đối thủ ngay lập tức — biến mọi Sweeper vừa tăng +6 ATK của địch thành vũ khí tự hủy diệt chính đội hình địch!"
        ),
        "ability_advice": (
            "Imposter (Kẻ Mạo Danh — Ẩn) là lý do cốt lõi đưa Ditto lên tầm chiến thuật đỉnh cao: tự động kích hoạt Transform ngay khi vào sân mà không tốn lượt, "
            "kết hợp với Choice Scarf đảm bảo đánh trước chính bản gốc đối phương! Limber (Mềm Dẻo) chỉ chống Tê liệt ở dạng thường."
        ),
        "evo_unlock": (
            "**Ditto (#132)** là loài đơn cấp không tiến hóa. "
            "Ngoài chiến đấu, Ditto là mắt xích tối thượng của tính năng **Nhà Trẻ Nhân Giống (Day Care / Four Island Nursery)** vì có thể phối giống với mọi loài sinh sản được để đẻ trứng chuẩn IV/Nature."
        ),
        "location": (
            "Bắt hoang dã tại **Route 13, Route 14, Route 15 (5–10%)**, tầng hầm **Pokémon Mansion (Cinnabar Island — 10%)**, "
            "và đặc biệt là **Cerulean Cave (15% — tỷ lệ ra Imposter & 3–4 IV hoàn hảo)** cấp 50–60."
        ),
        "moves": [
            ("transform", "Chiêu duy nhất của Ditto: biến hình hoàn toàn thành đối thủ, sao chép Hệ, Nội tại, Chỉ số (trừ HP), Mức buff và toàn bộ 4 chiêu với 5 PP mỗi chiêu."),
        ],
        "tms": [
            ("protect", "Lưu ý thiết kế: Ditto KHÔNG thể học bất kỳ TM nào trong quy chuẩn chính thống — sức mạnh của Ditto đến 100% từ việc sao chép bộ chiêu đối phương bằng Transform/Imposter."),
        ],
        "type_item": "Metal Powder / Quick Powder (Bột Kim Loại / Bột Tốc Độ — vật phẩm chuyên biệt riêng cho Ditto tăng DEF hoặc SPD trước khi biến hình)",
        "comp_items": "Choice Scarf (vật phẩm bắt buộc cho Imposter Ditto để luôn vượt tốc Pokémon vừa sao chép và lật kèo đối thủ vừa thiết lập chỉ số)",
    },
    133: {
        "title": "Eevee",
        "genus_vn": "Pokémon Tiến Hóa",
        "rarity": "Rất hiếm",
        "group": "Cuối Kanto",
        "role_tag": "Hạt nhân Tiến hóa 8 Nhánh (Eeveelutions) & Hỗ trợ Baton Pass",
        "role_desc": (
            "Sở hữu cấu trúc di truyền bất ổn độc nhất vô nhị, Eevee là biểu tượng đa dạng chiến thuật của cả vũ trụ Pokémon với khả năng rẽ thành 8 nhánh tiến hóa thuộc 8 Hệ khác nhau. "
            "Ngay ở dạng cơ bản, Eevee có bộ chiêu hỗ trợ cực tốt như Wish, Baton Pass, Helping Hand và đòn STAB được cường hóa lên 2.0× bởi Nội tại Adaptability."
        ),
        "ability_advice": (
            "Adaptability (Thích Nghi) tăng hệ số STAB từ 1.5× lên 2.0×, giúp Quick Attack và Double-Edge của Eevee gây sát thương rất khá ở đầu game. "
            "Anticipation (Dự Cảm — Ẩn) là chìa khóa cực kỳ quý giá vì khi tiến hóa sẽ mở khóa toàn bộ **8 Nội tại Ẩn siêu mạnh** của dàn Eeveelutions (Magic Bounce Espeon, Pixilate Sylveon, Guts Flareon, Chlorophyll Leafeon)."
        ),
        "evo_unlock": (
            "**Eevee (#133)** sở hữu cây tiến hóa rộng nhất toàn bộ 181 loài với đủ **8 nhánh** đều có mặt trong tài liệu này: "
            "**Vaporeon (#134)** [Water Stone], **Jolteon (#135)** [Thunder Stone], **Flareon (#136)** [Fire Stone], "
            "**Espeon (#196)** [Độ thân thiết ≥ 160 + Lên cấp Ban ngày], **Umbreon (#197)** [Độ thân thiết ≥ 160 + Lên cấp Ban đêm], "
            "**Leafeon (#470)** [Leaf Stone hoặc Lên cấp gần Moss Rock tại Viridian Forest], **Glaceon (#471)** [Ice Stone hoặc Lên cấp gần Ice Rock tại Seafoam Islands], "
            "và **Sylveon (#700)** [Biết ít nhất 1 chiêu hệ Fairy + Độ thân thiết/Gắn kết cao khi lên cấp]."
        ),
        "location": (
            "Nhận miễn phí 1 cá thể tại sân thượng **Celadon Condominiums (Celadon City)** (Lv.25); "
            "mua thêm tại **Celadon Game Corner** hoặc săn hoang dã hiếm (5%) tại **Vườn Hoa Route 17 / Three Island Meadow** cấp 25–32; "
            "nhân giống không giới hạn tại Four Island Nursery để sưu tầm đủ bộ 8 Eeveelutions."
        ),
        "moves": [
            ("helping-hand", "Tăng 50% sát thương chiêu của đồng đội trong lượt (rất giá trị trong Đấu đôi)."),
            ("quick-attack", "Đòn STAB ưu tiên được Adaptability tăng lên 2.0× STAB."),
            ("baby-doll-eyes", "Đòn ưu tiên hệ Fairy giảm -1 ATK đối thủ — đồng thời đủ điều kiện để Eevee tiến hóa thành Sylveon!"),
            ("swift", "Đòn STAB đặc biệt không bao giờ trượt."),
            ("bite", "Đòn phủ hệ Dark đánh xuyên hệ Ghost vốn miễn nhiễm Normal."),
            ("wish", "Hồi 50% HP tối đa của Eevee vào cuối lượt tiếp theo, có thể truyền sang đồng đội khi đổi người."),
            ("baton-pass", "Chuyển toàn bộ mức buff chỉ số (như Calm Mind) sang đồng đội mới vào sân."),
            ("double-edge", "Đòn STAB mạnh nhất ở cấp độ trước khi đạt chiêu cuối."),
            ("last-resort", "Đòn STAB lực 140 kích hoạt sau khi đã sử dụng hết mọi chiêu còn lại trong bộ chiêu."),
        ],
        "tms": [
            ("shadow-ball", "Phủ hệ Ghost đánh trả hệ Ghost và chuẩn bị sẵn nếu định hướng tiến hóa Espeon/Sylveon."),
            ("protect", "Kết hợp với Wish để đảm bảo nhận đủ lượng hồi máu an toàn."),
            ("calm-mind", "Tăng SpA và SpD trước khi truyền tiếp qua Baton Pass cho đồng đội."),
            ("facade", "Đòn STAB lực 140 khi dính trạng thái xấu."),
        ],
        "type_item": "Silk Scarf (Khăn Lụa — +20% sát thương chiêu hệ Normal)",
        "comp_items": "Eviolite (tăng 50% DEF và SpD nếu giữ nguyên dạng Eevee) hoặc Soothe Bell (tăng gấp đôi tốc độ tích lũy Độ thân thiết để tiến hóa Espeon, Umbreon, Sylveon)",
    },
    134: {
        "title": "Vaporeon",
        "genus_vn": "Pokémon Phun Bọt",
        "rarity": "Hiếm",
        "group": "Cuối Kanto",
        "role_tag": "Bulky Water Wall & Wish Cleric Chuyên hồi máu",
        "role_desc": (
            "Với HP 130 đồ sộ, SpA 110 và SpD 95, Vaporeon là tường nước kiêm y tá (Wish Passer) hàng đầu Kanto. "
            "Lượng máu gốc 130 khiến mỗi lần Vaporeon tung Wish rồi đổi sang đồng đội sẽ hồi một lượng HP khổng lồ cho cả đội hình, trong khi đòn Surf/Scald STAB vẫn giữ áp lực sát thương rất cao."
        ),
        "ability_advice": (
            "Water Absorb (Hấp Thụ Nước) là lựa chọn chủ lực giúp Vaporeon miễn nhiễm đòn Water và hồi 25% HP khi chắn đòn cho đồng đội hệ Fire/Ground. "
            "Hydration (Dưỡng Ẩm — Ẩn) tỏa sáng tuyệt đối trong đội hình Mưa (kết hợp Politoed Drizzle) để xóa sạch trạng thái xấu và dùng combo Rest hồi đầy máu không cần ngủ."
        ),
        "evo_unlock": (
            "Tiến hóa từ **Eevee (#133)** bằng **Water Stone** (Đá Nước — mua tại Celadon Department Store tầng 4 hoặc nhặt tại Seafoam Islands)."
        ),
        "location": (
            "Tiến hóa từ Eevee bằng Water Stone. "
            "Hậu truyện có thể gặp hiếm trong **Raid 4 Sao Vịnh Nước (Water Raid Den — Cerulean Cape)** cấp 48–55."
        ),
        "moves": [
            ("yawn", "Gây buồn ngủ sau 1 lượt, ép đối thủ phải đổi người hoặc rơi vào giấc ngủ sâu."),
            ("haze", "Xóa sạch toàn bộ chỉ số tăng cường trên sân, khắc chế hoàn toàn các Sweeper thiết lập buff."),
            ("aurora-beam", "Đòn phủ hệ Ice giai đoạn giữa game chống lại hệ Grass và Dragon."),
            ("calm-mind", "Tăng +1 SpA và +1 SpD biến Vaporeon thành pháo đài công thủ toàn diện."),
            ("aqua-ring", "Hồi 1/16 HP tối đa mỗi lượt, cộng dồn với Leftovers giúp Vaporeon cực kỳ khó chết."),
            ("surf", "Đòn STAB hệ Water ổn định với sức mạnh 90 và chính xác 100%."),
            ("acid-armor", "Tăng ngay +2 DEF để vá lấp điểm yếu phòng thủ vật lý DEF 60."),
            ("hydro-pump", "Đòn kết liễu STAB lực 110 khi cần lượng sát thương bùng nổ tức thì."),
        ],
        "tms": [
            ("scald", "Đòn STAB hệ Water mơ ước của mọi tường nước nhờ 30% gây Bỏng làm phế toàn bộ đấu sĩ vật lý."),
            ("ice-beam", "Phủ hệ Ice lực 90 trừng phạt hệ Grass và Dragon lao vào cản đường."),
            ("protect", "Kết hợp hoàn hảo với Wish (từ Eevee) và Yawn để tối ưu lượt hồi máu."),
            ("flip-turn", "Đòn xoay vòng giúp Vaporeon truyền Wish an toàn cho đồng đội phía sau."),
        ],
        "type_item": "Mystic Water (Nước Thần Bí — +20% sát thương chiêu hệ Water)",
        "comp_items": "Leftovers (cộng hưởng hoàn hảo với HP 130 và Protect) hoặc Heavy-Duty Boots",
    },
    135: {
        "title": "Jolteon",
        "genus_vn": "Pokémon Tia Chớp",
        "rarity": "Hiếm",
        "group": "Cuối Kanto",
        "role_tag": "Hyper-Fast Special Sweeper & Volt Switch Pivot",
        "role_desc": (
            "Sở hữu SPD 130 nhanh nhất dàn không-Huyền-thoại Kanto (ngang Aerodactyl và Mewtwo) cùng SpA 110 sắc bén, "
            "Jolteon là tia chớp chuyên săn lùng mục tiêu tốc độ cao và áp đặt thế trận bằng Volt Switch. "
            "Chỉ có đúng 1 điểm yếu hệ Ground, Jolteon có thể tạo áp lực ngay từ lượt đầu tiên lên toàn đội đối phương."
        ),
        "ability_advice": (
            "Volt Absorb (Hấp Thụ Điện) miễn nhiễm đòn Electric và hồi 25% HP, giúp Jolteon chặn đứng hoàn toàn Volt Switch của địch (như Zapdos hay Magnezone). "
            "Quick Feet (Bước Chân Chớp — Ẩn) tăng 1.5× SPD khi dính trạng thái xấu nhưng ít thực dụng hơn vì Jolteon vốn đã siêu nhanh."
        ),
        "evo_unlock": (
            "Tiến hóa từ **Eevee (#133)** bằng **Thunder Stone** (Đá Sấm Sét — mua tại Celadon Department Store tầng 4 hoặc nhặt tại Power Plant)."
        ),
        "location": (
            "Tiến hóa từ Eevee bằng Thunder Stone. "
            "Hậu truyện xuất hiện trong **Raid 4 Sao Trạm Biến Áp (Power Plant Raid Den)** cấp 48–55."
        ),
        "moves": [
            ("quick-attack", "Đòn ưu tiên xử lý đối thủ cầm Focus Sash còn 1 HP."),
            ("thunder-wave", "Làm tê liệt các Sweeper tốc độ cao hoặc Pokémon vừa tăng tốc bằng Dragon Dance."),
            ("double-kick", "Đánh 2 lần hệ Fighting giúp phá vỡ Focus Sash hoặc Substitute ở đầu game."),
            ("thunderbolt", "Đòn STAB hệ Electric chủ lực với sức mạnh 90, chính xác 100%."),
            ("pin-missile", "Đòn đánh nhiều lần hệ Bug phủ nhẹ hệ Grass và Psychic."),
            ("discharge", "Đòn STAB diện rộng với 30% cơ hội Tê liệt, phối hợp cực ăn ý với đồng đội hệ Ground."),
            ("agility", "Đẩy tốc độ lên mức tuyệt đối, vượt mặt cả đối thủ tăng tốc hoặc đội hình thời tiết."),
            ("thunder", "Đòn STAB lực 110 chuẩn xác 100% khi đi cùng đồng đội triệu hồi Mưa như Politoed."),
        ],
        "tms": [
            ("volt-switch", "Đòn STAB xoay vòng cốt lõi của Jolteon, vừa gây sát thương cao vừa né được hệ Ground vào chặn."),
            ("shadow-ball", "Phủ hệ Ghost quan trọng giúp đánh xuyên hệ Psychic và Ghost."),
            ("calm-mind", "Tăng SpA và SpD để bứt phá khi đối thủ đã mất Pokémon hệ Ground."),
            ("substitute", "Tận dụng tốc độ 130 để dựng hình nhân chặn trạng thái xấu và đòn dự đoán."),
        ],
        "type_item": "Magnet (Nam Châm — +20% sát thương chiêu hệ Electric)",
        "comp_items": "Choice Specs (biến Thunderbolt và Volt Switch thành vũ khí xuyên tường khủng khiếp) hoặc Heavy-Duty Boots / Life Orb",
    },
    136: {
        "title": "Flareon",
        "genus_vn": "Pokémon Ngọn Lửa",
        "rarity": "Hiếm",
        "group": "Cuối Kanto",
        "role_tag": "Guts Physical Wallbreaker & Special Sponge Hệ Lửa",
        "role_desc": (
            "Sở hữu ATK 130 cao nhất trong toàn bộ 8 Eeveelutions kết hợp SpD 110 cực dày, Flareon là cỗ pháo công phá hạng nặng chuyên đốt cháy các bức tường phòng thủ. "
            "Dù SPD 65 và DEF 60 hạn chế khả năng quét sân liên tiếp, một cú Flare Blitz hoặc Facade kích hoạt Guts từ Flareon đủ sức thổi bay ngay cả các mục tiêu kháng hệ."
        ),
        "ability_advice": (
            "Guts (Ý Chí Thép — Ẩn) là Nội tại mạnh nhất cho Flareon: khi cầm Toxic Orb chịu Độc nặng (vì hệ Fire không tự bị Bỏng), "
            "ATK của Flareon nhân 1.5× lập tức và mở khóa chiêu Facade đạt lực 140 × 1.5 = 210 cực kỳ hủy diệt! "
            "Flash Fire (Hấp Thụ Lửa) là phương án phòng ngự tuyệt vời để chắn đòn hệ Fire cho đồng đội hệ Grass/Steel."
        ),
        "evo_unlock": (
            "Tiến hóa từ **Eevee (#133)** bằng **Fire Stone** (Đá Lửa — mua tại Celadon Department Store tầng 4 hoặc nhặt tại Pokémon Mansion / Mt. Ember)."
        ),
        "location": (
            "Tiến hóa từ Eevee bằng Fire Stone. "
            "Hậu truyện có mặt trong **Raid 4 Sao Miệng Núi Lửa (Mt. Ember Raid Den)** cấp 48–55."
        ),
        "moves": [
            ("quick-attack", "Đòn ưu tiên bù đắp SPD 65 thấp, rất uy lực khi đã kích hoạt Guts."),
            ("bite", "Đòn phủ hệ Dark giai đoạn đầu và giữa game."),
            ("flame-wheel", "Đòn STAB vật lý đầu game an toàn không mất máu phản đòn."),
            ("fire-fang", "Đòn STAB vật lý có cơ hội gây Bỏng và Chùn bước."),
            ("lava-plume", "Đòn STAB đặc biệt với 30% gây Bỏng, tận dụng chỉ số SpA 95 vẫn rất tốt."),
            ("fire-blast", "Đòn STAB đặc biệt lực 110 cho lối đánh hỗn hợp bất ngờ."),
            ("flare-blitz", "Đòn STAB vật lý tối thượng lực 120, đạt sức hủy diệt kinh hoàng dưới ATK 130 và Guts."),
            ("flamethrower", "Đòn STAB đặc biệt ổn định khi đối đầu tường có DEF vật lý quá cao."),
        ],
        "tms": [
            ("facade", "Đòn cộng hưởng hoàn hảo nhất với Guts + Toxic Orb, đạt sức mạnh nền 140 không phản đòn."),
            ("superpower", "Đòn phủ hệ Fighting lực 120 đập tan hệ Rock và tường Normal như Snorlax, Blissey."),
            ("will-o-wisp", "Cắt đôi sức đánh vật lý kẻ địch để bảo vệ điểm yếu DEF 60 của Flareon."),
            ("protect", "Dùng ngay lượt đầu để kích hoạt Toxic Orb an toàn mà không bị dính sát thương."),
        ],
        "type_item": "Charcoal (Than Củi — +20% sát thương chiêu hệ Fire)",
        "comp_items": "Toxic Orb (kích hoạt Guts + Facade an toàn vì hệ Fire miễn nhiễm Bỏng của Flame Orb) hoặc Heavy-Duty Boots (cho lối chơi Flash Fire + Wish)",
    },
    137: {
        "title": "Porygon",
        "genus_vn": "Pokémon Ảo Hóa",
        "rarity": "Rất hiếm",
        "group": "Cuối Kanto",
        "role_tag": "Tiền tiến hóa Kỹ thuật số & Chuyên gia Đổi Hệ (Conversion)",
        "role_desc": (
            "Được tạo ra hoàn toàn từ mã lập trình bởi phòng thí nghiệm Silph Co., Porygon là khởi đầu của một trong những chuỗi tiến hóa mạnh nhất toàn Pokédex (Porygon → Porygon2 → Porygon-Z). "
            "Ở dạng gốc, Porygon đã sở hữu SpA 85, bộ chiêu đặc biệt cực rộng (Normal, Electric, Ice, Psychic) và khả năng hồi phục bằng Recover."
        ),
        "ability_advice": (
            "Download (Tải Dữ Liệu) tự động cộng +1 SpA nếu DEF đối phương lớn hơn hoặc bằng SpD, mang lại mức sát thương tức thì đáng gờm. "
            "Trace (Sao Chép) cực hữu ích khi vào sân sao chép Nội tại hồi máu hay miễn nhiễm (Water Absorb, Intimidate, Flash Fire) của địch; Analytic (Ẩn) tăng 1.3× sức mạnh khi đánh sau."
        ),
        "evo_unlock": (
            "**Porygon (#137)** → **Porygon2 (#233)** khi Trao đổi (hoặc dùng **Link Cable**) lúc giữ **Up-Grade** (nhận từ nhà khoa học tại Silph Co. hoặc kho Rocket Five Island) "
            "→ **Porygon-Z (#474)** khi Trao đổi (hoặc **Link Cable**) lúc giữ **Dubious Disc** (nhặt tại Căn cứ Bí mật Rocket hoặc đổi tại Battle Tower)."
        ),
        "location": (
            "Đổi thưởng độc quyền tại **Celadon Game Corner** (9.999 Xu hoặc 6.500 Xu sau khi hoàn thành nhiệm vụ giải cứu Silph Co.); "
            "nhận thêm 1 cá thể tặng thưởng tại **Phòng thí nghiệm Silph Co.** ở hậu truyện (Lv.25)."
        ),
        "moves": [
            ("conversion", "Đổi Hệ của Porygon sang đúng Hệ của chiêu ở ô đầu tiên — cơ chế kỹ thuật số độc quyền."),
            ("thunder-wave", "Kiểm soát tốc độ đối phương, bù đắp SPD 40 khá chậm."),
            ("psybeam", "Đòn phủ hệ Psychic giai đoạn sớm chống lại hệ Fighting."),
            ("thunderbolt", "Đòn phủ hệ Electric mạnh mẽ học tự nhiên theo cấp độ."),
            ("agility", "Tăng +2 SPD giúp Porygon vượt tốc bất ngờ."),
            ("recover", "Hồi 50% HP tối đa để duy trì thế trận lâu dài."),
            ("discharge", "Đòn hệ Electric diện rộng kèm 30% gây Tê liệt."),
            ("tri-attack", "Đòn STAB thương hiệu lực 80 với 20% gây Bỏng, Tê liệt hoặc Đóng băng."),
            ("zap-cannon", "Đòn lực 120 chắc chắn gây Tê liệt khi kết hợp với Lock-On."),
        ],
        "tms": [
            ("ice-beam", "Kết hợp Thunderbolt tạo cặp BoltBeam hoàn hảo đánh phủ gần như mọi hệ."),
            ("shadow-ball", "Xử lý hệ Ghost vốn miễn nhiễm với Tri Attack hệ Normal."),
            ("trick-room", "Biến tốc độ SPD 40 chậm chạp thành lợi thế ra đòn trước toàn sân."),
            ("psychic", "Đánh gục hệ Fighting — điểm yếu duy nhất của đơn hệ Normal."),
        ],
        "type_item": "Silk Scarf (Khăn Lụa — +20% sát thương chiêu hệ Normal)",
        "comp_items": "Eviolite (nâng 50% DEF và SpD giúp Porygon rất khó bị hạ gục trước khi tiến hóa lên Porygon2) hoặc Wise Glasses",
    },
    138: {
        "title": "Omanyte",
        "genus_vn": "Pokémon Ốc Xoắn",
        "rarity": "Rất hiếm",
        "group": "Hóa thạch Cổ đại",
        "role_tag": "Tiền tiến hóa Hóa thạch & Thiết lập Shell Smash",
        "role_desc": (
            "Sinh vật biển tiền sử được hồi sinh từ Helix Fossil, Omanyte sở hữu DEF 100 và SpA 90 cực kỳ ấn tượng đối với một Pokémon cấp độ 1. "
            "Dù tốc độ gốc chậm (SPD 35) và chịu điểm yếu ×4 trước hệ Grass, Omanyte đặt nền móng cho lối chơi tấn công đặc biệt dưới Mưa hoặc bùng nổ chỉ số qua Shell Smash."
        ),
        "ability_advice": (
            "Swift Swim (Bơi Nhanh) nhân đôi tốc độ dưới Mưa giúp Omanyte quét sân cực nhanh. "
            "Shell Armor (Giáp Vỏ Sò) bảo vệ khỏi đòn Chí mạng khi thiết lập chỉ số; Weak Armor (Giáp Yếu — Ẩn) tăng +2 SPD mỗi khi trúng đòn vật lý."
        ),
        "evo_unlock": (
            "Hồi sinh từ **Helix Fossil** (chọn tại Mt. Moon, hoặc đào thêm bản thứ hai tại Hang Hóa thạch Cerulean/Sevii ở hậu truyện) tại **Phòng Thí nghiệm Cinnabar Island** (Lv.20) "
            "→ Tiến hóa thành **Omastar (#139)** ở **Lv.40**."
        ),
        "location": (
            "Hồi sinh từ **Helix Fossil** tại Cinnabar Lab (nhận ở Mt. Moon, Lv.20); "
            "hậu truyện có thể đào thêm Helix Fossil tại **Hầm mỏ Đá Cổ (Rock Tunnel B2F / Tanoby Ruins)**."
        ),
        "moves": [
            ("withdraw", "Tăng +1 DEF khuếch đại chỉ số giáp 100 cứng cáp ngay từ đầu trận."),
            ("mud-shot", "Phủ hệ Ground làm chậm đối thủ và đánh trả hệ Electric."),
            ("ancient-power", "Đòn STAB đặc biệt hệ Rock có 10% tăng tất cả 5 chỉ số chiến đấu cùng lúc."),
            ("rock-slide", "Đòn STAB hệ Rock diện rộng với 30% làm đối thủ Chùn bước."),
            ("brine", "Nhân đôi sức mạnh lên 130 khi đối thủ dưới 50% HP."),
            ("surf", "Đòn STAB đặc biệt hệ Water chủ lực ổn định, tận dụng SpA 90."),
            ("shell-smash", "Chiêu thiết lập mạnh bậc nhất game: -1 DEF/SpD để đổi lấy +2 ATK, +2 SpA và +2 SPD!"),
            ("hydro-pump", "Đòn STAB hệ Water lực 110 hạ gục tức thì sau khi tăng Shell Smash."),
        ],
        "tms": [
            ("ice-beam", "Phủ hệ Ice chống lại hệ Grass — khắc tinh ×4 nguy hiểm nhất của Omanyte."),
            ("earth-power", "Đòn đặc biệt hệ Ground phủ hệ Electric và Steel cực kỳ hiệu quả."),
            ("stealth-rock", "Rải bẫy đá gây sát thương mỗi khi kẻ thù đổi người vào sân."),
            ("spikes", "Bổ sung lớp bẫy thứ hai cho vai trò mở màn (Hazard Lead)."),
        ],
        "type_item": "Mystic Water (Nước Thần Bí — +20% Water) hoặc Hard Stone (Đá Cứng — +20% Rock)",
        "comp_items": "White Herb (xóa ngay mức giảm -1 DEF/SpD sau khi dùng Shell Smash) hoặc Eviolite",
    },
    139: {
        "title": "Omastar",
        "genus_vn": "Pokémon Ốc Xoắn",
        "rarity": "Rất hiếm",
        "group": "Hóa thạch Cổ đại",
        "role_tag": "Shell Smash Sweeper / Rain Sweeper & Hazard Setter",
        "role_desc": (
            "Omastar sở hữu chỉ số DEF 125 như pháo đài và SpA 115 cực kỳ đáng sợ. "
            "Trong môi trường chiến thuật, Omastar có hai cách vận hành xuất sắc: trở thành quái thú quét sân không thể cản phá sau một lượt Shell Smash (hoặc dưới Mưa nhờ Swift Swim), "
            "hoặc đóng vai trò rải cả Stealth Rock lẫn Spikes ngay đầu trận."
        ),
        "ability_advice": (
            "Swift Swim (Bơi Nhanh) là lựa chọn tối ưu trong đội hình Mưa (đi cùng Politoed Drizzle) giúp Omastar vượt tốc hầu hết đấu trường ngay lập tức mà không cần tốn lượt setup. "
            "Weak Armor (Ẩn) mở ra combo bất ngờ khi đón một đòn vật lý nhẹ để tăng tốc kết hợp Shell Smash."
        ),
        "evo_unlock": (
            "Tiến hóa từ **Omanyte (#138)** khi đạt **Lv.40** (hồi sinh từ Helix Fossil tại Cinnabar Lab)."
        ),
        "location": (
            "Tiến hóa từ Omanyte ở Lv.40. "
            "Hậu truyện xuất hiện làm Boss **Raid 4 Sao Đáy Biển Cổ Đại (Sevii Reef Den)** cấp 50–55."
        ),
        "moves": [
            ("crunch", "Đòn học khi tiến hóa giúp phủ thêm hệ Dark chống Psychic/Ghost."),
            ("mud-shot", "Giảm tốc đối thủ trước khi thiết lập Shell Smash."),
            ("ancient-power", "Đòn STAB hệ Rock đặc biệt ổn định kèm 10% cơ hội tăng toàn bộ chỉ số."),
            ("brine", "Đòn Water nhân đôi sát thương khi mục tiêu xuống dưới một nửa HP."),
            ("rock-slide", "Phủ diện rộng hệ Rock cho tình huống cần gây Chùn bước."),
            ("surf", "Đòn STAB hệ Water lực 90 chính xác tuyệt đối, xuyên phá đội hình kẻ địch."),
            ("shell-smash", "Tăng đồng thời +2 SpA, +2 ATK và +2 SPD — chìa khóa quét sạch cả đội hình sau 1 lượt."),
            ("hydro-pump", "Đòn STAB lực 110 bùng nổ tối đa dưới Mưa hoặc sau khi dùng Shell Smash."),
        ],
        "tms": [
            ("ice-beam", "Bắt buộc để trừng phạt hệ Grass (khắc tinh ×4) và hệ Dragon."),
            ("earth-power", "Đòn đặc biệt hệ Ground xử lý hệ Electric, Steel và Water/Poison."),
            ("power-gem", "Đòn STAB đặc biệt hệ Rock lực 80 chính xác 100% — nâng cấp vượt trội so với Ancient Power."),
            ("meteor-beam", "Đòn STAB hệ Rock lực 120 tăng +1 SpA khi nạp, dùng 1 lượt tức thì với Power Herb!"),
        ],
        "type_item": "Mystic Water (Nước Thần Bí — +20% Water) hoặc Hard Stone (Đá Cứng — +20% Rock)",
        "comp_items": "White Herb (xóa hiệu ứng giảm giáp của Shell Smash), Focus Sash (đảm bảo sống sót tung Shell Smash) hoặc Power Herb (cho Meteor Beam)",
    },
    140: {
        "title": "Kabuto",
        "genus_vn": "Pokémon Giáp Xác",
        "rarity": "Rất hiếm",
        "group": "Hóa thạch Cổ đại",
        "role_tag": "Tiền tiến hóa Hóa thạch Vật lý & Swift Swim Junior",
        "role_desc": (
            "Là đối trọng vật lý của Omanyte được hồi sinh từ Dome Fossil, Kabuto nổi bật với ATK 80, DEF 90 và SPD 55 nhanh nhẹn hơn hẳn. "
            "Bộ chiêu vật lý tự nhiên gồm Aqua Jet, Leech Life, Liquidation và Stone Edge giúp Kabuto duy trì sát thương tốt từ khi mới hồi sinh cho đến khi hóa thành chiến binh Kabutops."
        ),
        "ability_advice": (
            "Swift Swim (Bơi Nhanh) là lựa chọn hàng đầu giúp tăng gấp đôi tốc độ dưới Mưa. "
            "Battle Armor (Giáp Chiến Đấu) chặn hoàn toàn đòn Chí mạng; Weak Armor (Ẩn) hy sinh DEF đổi lấy +2 SPD khi hứng đòn vật lý."
        ),
        "evo_unlock": (
            "Hồi sinh từ **Dome Fossil** (chọn tại Mt. Moon, hoặc đào thêm tại Hang Hóa thạch hậu truyện) tại **Phòng Thí nghiệm Cinnabar Island** (Lv.20) "
            "→ Tiến hóa thành **Kabutops (#141)** ở **Lv.40**."
        ),
        "location": (
            "Hồi sinh từ **Dome Fossil** tại Cinnabar Lab (nhận ở Mt. Moon, Lv.20); "
            "hậu truyện có thể đào thêm Dome Fossil tại **Hầm mỏ Đá Cổ (Rock Tunnel B2F / Tanoby Ruins)**."
        ),
        "moves": [
            ("aqua-jet", "Đòn STAB ưu tiên hệ Water giúp kết liễu đối thủ nhanh bất chấp tốc độ."),
            ("mud-shot", "Giảm tốc độ đối thủ và phủ sớm hệ Electric."),
            ("ancient-power", "Đòn hệ Rock hỗ trợ giai đoạn giữa trước khi học Rock Slide."),
            ("slash", "Đòn chém tỷ lệ chí mạng cao mở đường cho phong cách lưỡi hái của Kabutops."),
            ("rock-slide", "Đòn STAB hệ Rock vật lý diện rộng với 30% gây Chùn bước."),
            ("leech-life", "Đòn hệ Bug lực 80 vừa khắc chế mạnh hệ Grass (khắc tinh ×4) vừa hồi 50% sát thương!"),
            ("liquidation", "Đòn STAB hệ Water vật lý lực 85 kèm 20% giảm DEF đối thủ."),
            ("stone-edge", "Đòn STAB hệ Rock vật lý uy lực 100 kèm tỷ lệ chí mạng cao."),
        ],
        "tms": [
            ("waterfall", "Đòn STAB hệ Water vật lý ổn định kèm 20% gây Chùn bước."),
            ("stealth-rock", "Hỗ trợ đặt bẫy đá sớm cho đội hình tấn công."),
            ("rapid-spin", "Xóa bẫy sân đồng thời tăng +1 SPD cho bản thân."),
            ("knock-off", "Phá vật phẩm đối thủ và phủ tốt hệ Ghost/Psychic."),
        ],
        "type_item": "Hard Stone (Đá Cứng — +20% Rock) hoặc Mystic Water (Nước Thần Bí — +20% Water)",
        "comp_items": "Eviolite (nâng giáp vật lý 90 lên mức cực dày khi chưa tiến hóa) hoặc Focus Sash",
    },
    141: {
        "title": "Kabutops",
        "genus_vn": "Pokémon Giáp Xác",
        "rarity": "Rất hiếm",
        "group": "Hóa thạch Cổ đại",
        "role_tag": "Rain Physical Sweeper & Swords Dance Blade Striker",
        "role_desc": (
            "Với ATK 115, DEF 105 và SPD 80, Kabutops là kiếm khách cổ đại cực kỳ nguy hiểm dưới trời Mưa nhờ Swift Swim đẩy tốc độ lên mức vượt mặt toàn bộ meta. "
            "Sự kết hợp giữa Swords Dance, đòn ưu tiên Aqua Jet, STAB Liquidation/Stone Edge và Leech Life đánh trả hệ Grass tạo nên một sát thủ vật lý vô cùng toàn diện."
        ),
        "ability_advice": (
            "Swift Swim (Bơi Nhanh) là Nội tại định hình sức mạnh của Kabutops, cho phép đầu tư tối đa vào ATK mà vẫn chạy nhanh gấp đôi đối thủ dưới Mưa. "
            "Weak Armor (Ẩn) là phương án thay thế cho đội hình không dùng Mưa."
        ),
        "evo_unlock": (
            "Tiến hóa từ **Kabuto (#140)** khi đạt **Lv.40** (hồi sinh từ Dome Fossil tại Cinnabar Lab)."
        ),
        "location": (
            "Tiến hóa từ Kabuto ở Lv.40. "
            "Hậu truyện xuất hiện làm Boss **Raid 4 Sao Vách Đá Cổ Đại (Sevii Canyon Den)** cấp 50–55."
        ),
        "moves": [
            ("night-slash", "Đòn phủ hệ Dark tỷ lệ chí mạng cao, xử lý hệ Psychic và Ghost."),
            ("aqua-jet", "Đòn STAB ưu tiên hệ Water cực mạnh sau khi nâng Swords Dance và dưới trời Mưa."),
            ("rock-slide", "Đòn STAB hệ Rock chính xác hơn Stone Edge, cực hay trong Đấu đôi nhờ 30% Chùn bước."),
            ("leech-life", "Đòn phủ hệ Bug lực 80 hồi 50% sát thương gây ra, phản đòn sắc lẹm vào hệ Grass."),
            ("liquidation", "Đòn STAB hệ Water vật lý hàng đầu lực 85 có 20% giảm DEF kẻ địch."),
            ("swords-dance", "Nhân đôi sức tấn công ATK 115 ngay trong một lượt để càn quét toàn đội hình địch."),
            ("stone-edge", "Đòn STAB hệ Rock lực 100 mang tỷ lệ chí mạng cao, đập tan hệ Flying và Ice."),
            ("hydro-pump", "Phương án đặc biệt bất ngờ khi gặp tường DEF vật lý thuần túy."),
        ],
        "tms": [
            ("superpower", "Đòn phủ hệ Fighting lực 120 xuyên thủng tường hệ Steel và Normal."),
            ("x-scissor", "Đòn hệ Bug ổn định khác nếu muốn tối đa PP trước hệ Grass và Dark."),
            ("rapid-spin", "Vừa dọn sạch Stealth Rock/Spikes vừa tự tăng +1 SPD không cần chờ Mưa."),
            ("knock-off", "Gỡ bỏ Leftovers/Eviolite của tường phòng thủ đối phương."),
        ],
        "type_item": "Mystic Water (Nước Thần Bí — +20% Water) hoặc Hard Stone (Đá Cứng — +20% Rock)",
        "comp_items": "Life Orb (tối đa sát thương quét sân dưới Mưa) hoặc Focus Sash (đảm bảo sống sót bật Swords Dance)",
    },
    142: {
        "title": "Aerodactyl",
        "genus_vn": "Pokémon Hóa Thạch",
        "rarity": "Rất hiếm",
        "group": "Hóa thạch Cổ đại",
        "role_tag": "Hyper-Fast Suicide Lead / Revenge Killer & Mega Striker",
        "role_desc": (
            "Đạt tốc độ gốc SPD 130 (nhanh ngang Jolteon và Mewtwo) cùng ATK 105 sắc bén, Aerodactyl là chúa tể bầu trời thời tiền sử. "
            "Trong thiết kế chiến thuật, Aerodactyl nổi danh với hai vai trò kinh điển: mở màn siêu tốc (Taunt + Stealth Rock) khóa cứng kế hoạch đối phương ngay lượt 1, "
            "hoặc lao vào kết liễu đối thủ bằng Stone Edge, Dual Wingbeat và Earthquake."
        ),
        "ability_advice": (
            "Rock Head (Đầu Đá) chống hoàn toàn sát thương phản đòn của Double-Edge và Take Down (rất giá trị ở giữa game). "
            "Pressure (Áp Lực) rút nhanh PP các chiêu hồi phục/tấn công hiếm của địch, còn Unnerve (Căng Thẳng — Ẩn) ngăn đối thủ ăn Quả Berry hồi máu hay giảm sát thương siêu hiệu quả."
        ),
        "evo_unlock": (
            "Hồi sinh từ **Old Amber** (Hổ Phách Cổ — lấy tại cửa sau **Pewter Museum of Science** bằng kỹ năng Cut) tại **Phòng Thí nghiệm Cinnabar Island** (Lv.25). "
            "Hậu truyện mở khóa **Mega Aerodactyl** (SPD 150, ATK 135, Nội tại Tough Claws, BST 615) khi giữ **Aerodactylite**."
        ),
        "location": (
            "Hồi sinh từ **Old Amber** tại Cinnabar Lab (Lv.25); "
            "hậu truyện có thể săn thêm Old Amber tại **Tanoby Ruins (Seven Island)** hoặc chạm trán trong **Raid 5 Sao Đỉnh Đá Cổ** cấp 55–62."
        ),
        "moves": [
            ("fire-fang", "Đòn phủ hệ Fire tiêu diệt sớm các đối thủ hệ Steel như Scizor và Magnezone."),
            ("ice-fang", "Đòn phủ hệ Ice trừng phạt hệ Dragon và Ground."),
            ("thunder-fang", "Đòn phủ hệ Electric gây áp lực lên hệ Water đối diện."),
            ("rock-slide", "Đòn STAB hệ Rock lực 75 tận dụng SPD 130 để kích hoạt hiệu ứng 30% Chùn bước liên tục!"),
            ("crunch", "Đòn phủ hệ Dark đánh xuyên hệ Psychic và Ghost."),
            ("iron-head", "Đòn phủ hệ Steel khắc chế hệ Fairy và Ice kèm 30% gây Chùn bước."),
            ("stone-edge", "Đòn STAB hệ Rock chủ lực uy lực 100 kèm tỷ lệ chí mạng cao."),
            ("fly", "Đòn STAB hệ Flying lực 90 vừa né đòn 1 lượt vừa mở khóa di chuyển nhanh ngoài bản đồ."),
        ],
        "tms": [
            ("stealth-rock", "Kết hợp SPD 130 và Taunt tạo nên bộ mở màn (Suicide Lead) hiệu quả bậc nhất game."),
            ("taunt", "Khóa sạch đối thủ dựng bẫy, dựng tường hoặc hồi máu ngay từ lượt đầu."),
            ("earthquake", "Đòn phủ hệ Ground lực 100 tạo cặp EdgeQuake hoàn hảo với Stone Edge."),
            ("dual-wingbeat", "Đòn STAB hệ Flying vật lý đánh 2 lần phá Focus Sash, mạnh hơn nữa khi lên Mega Tough Claws."),
        ],
        "type_item": "Hard Stone (Đá Cứng — +20% Rock) hoặc Sharp Beak (Mỏ Sắc — +20% Flying)",
        "comp_items": "Focus Sash (cho vai trò Lead đặt Stealth Rock + Taunt), Heavy-Duty Boots hoặc Aerodactylite (Tiến hóa Mega)",
    },
    143: {
        "title": "Snorlax",
        "genus_vn": "Pokémon Ngủ Say",
        "rarity": "Rất hiếm",
        "group": "Cuối Kanto",
        "role_tag": "Special Wall Khổng lồ & Curse/Belly Drum Late-Game Wincon",
        "role_desc": (
            "Biểu tượng bất hủ của Kanto với HP 160 khổng lồ, SpD 110 dày dạn và ATK 110 đầy uy lực (BST 540). "
            "Snorlax là bức tường chặn đứng gần như toàn bộ dàn tấn công đặc biệt trong game, đồng thời có thể biến thành quái vật kết thúc trận đấu bằng lối đánh Rest + Sleep Talk (Curselax) hoặc Belly Drum + Gluttony."
        ),
        "ability_advice": (
            "Thick Fat (Mỡ Dày) là Nội tại vàng giảm 50% sát thương từ hệ Fire và Ice, biến Snorlax thành bức tường bất khả xâm phạm trước các hệ đặc biệt phổ biến nhất. "
            "Gluttony (Phàm Ăn — Ẩn) kết hợp Quả Berry hồi máu (Sitrus/Figy Berry) mở khóa lối đánh Belly Drum hồi đầy máu ngay sau khi hiến 50% HP! Immunity chống Độc hoàn toàn."
        ),
        "evo_unlock": (
            "Munchlax → **Snorlax (#143)** khi lên cấp với **Độ thân thiết ≥ 160** (trứng Munchlax mở khóa tại Sevii Nursery khi cho Snorlax giữ Full Incense). "
            "Snorlax không có tiến hóa tiếp theo."
        ),
        "location": (
            "Hai cá thể Boss chặn đường cố định (Lv.30) tại **Route 12 (Cầu Silence)** và **Route 16 (Đầu đường xe đạp)** — cần thổi **Poké Flute** (nhận từ Mr. Fuji ở Lavender Town) để đánh thức và bắt; "
            "hậu truyện xuất hiện hiếm trong **Raid 5 Sao Rừng Ngủ Say** cấp 55–62."
        ),
        "moves": [
            ("yawn", "Ru ngủ ép đổi người, tạo lượt trống cực an toàn cho Snorlax tăng chỉ số."),
            ("rest", "Hồi 100% HP và xóa sạch mọi trạng thái xấu, tận dụng tối đa thanh máu HP 160."),
            ("sleep-talk", "Cho phép Snorlax tiếp tục tung đòn ngẫu nhiên ngay trong lúc ngủ sau khi dùng Rest."),
            ("crunch", "Đòn phủ hệ Dark tiêu diệt hệ Ghost vốn miễn nhiễm Body Slam."),
            ("body-slam", "Đòn STAB hệ Normal lực 85 kèm 30% gây Tê liệt, cực kỳ đáng tin cậy."),
            ("heavy-slam", "Tận dụng trọng lượng khổng lồ 460 kg của Snorlax để đạt lực tối đa 120 hệ Steel đập nát hệ Fairy/Rock!"),
            ("high-horsepower", "Đòn phủ hệ Ground lực 95 đánh xuyên hệ Steel và Rock."),
            ("belly-drum", "Hy sinh 50% HP để đẩy ATK lên thẳng tối đa +6 bậc (4× sát thương)!"),
        ],
        "tms": [
            ("earthquake", "Đòn phủ hệ Ground lực 100 chính xác 100% thay thế High Horsepower khi đấu đơn."),
            ("ice-punch", "Đánh gục các đối thủ hệ Dragon, Ground và Flying."),
            ("fire-punch", "Thiêu rụi các tường hệ Steel kháng đòn Normal như Scizor hay Steelix."),
            ("facade", "Phản công cực đau nếu Snorlax không dùng Immunity và bị đối thủ gây trạng thái xấu."),
        ],
        "type_item": "Silk Scarf (Khăn Lụa — +20% sát thương chiêu hệ Normal)",
        "comp_items": "Leftovers (hồi máu bền bỉ cho lối đánh Thick Fat / RestTalk) hoặc Figy / Sitrus Berry (cho lối đánh Gluttony + Belly Drum)",
    },
    144: {
        "title": "Articuno",
        "genus_vn": "Pokémon Đóng Băng",
        "rarity": "Huyền thoại",
        "group": "Huyền thoại Kanto",
        "role_tag": "Huyền thoại Băng Giá — Special Wall & Snow/Freeze-Dry Controller",
        "role_desc": (
            "Một trong Bộ ba Chim Huyền thoại Kanto (BST 580), Articuno nổi bật với hàng phòng thủ ấn tượng nhất bộ ba: SpD 125, DEF 100 và HP 90. "
            "Sở hữu Roost để hồi máu, Freeze-Dry khắc chế ngược hệ Water, cùng tổ hợp Mind Reader + Sheer Cold trứ danh, Articuno là lá chắn đặc biệt thanh cao có sức kiểm soát trận đấu mạnh mẽ."
        ),
        "ability_advice": (
            "Pressure (Áp Lực) rút gấp đôi PP chiêu của đối thủ, kết hợp cùng Roost và chỉ số phòng thủ 90/100/125 giúp Articuno bào mòn tài nguyên Boss rất hiệu quả. "
            "Snow Cloak (Áo Choàng Tuyết — Ẩn) tăng 25% né tránh dưới thời tiết Tuyết/Mưa đá (nhất là khi tự bật Snowscape)."
        ),
        "evo_unlock": (
            "**Articuno (#144)** là Pokémon Huyền thoại độc bản không tiến hóa. "
            "**Điều kiện mở khóa Huyền thoại Kanto (1/5)**: Cần sở hữu kỹ năng **Surf** và **Strength**, giải đố đẩy đá chặn dòng nước ngầm qua 4 tầng hầm **Seafoam Islands (B4F)** để tiếp cận sào huyệt băng giá và khiêu chiến Articuno (Lv.50). "
            "Nếu lỡ đánh ngất, Articuno sẽ tái xuất sau khi đánh bại lại Elite Four."
        ),
        "location": (
            "Sào huyệt cố định tại tầng đáy **Seafoam Islands (B4F)** (Lv.50, Tỷ lệ bắt = 3 — cần mang Ultra Ball, Timer Ball và Pokémon biết False Swipe + gây Ngủ/Tê liệt)."
        ),
        "moves": [
            ("reflect", "Tăng gấp đôi phòng thủ vật lý cho toàn đội, giúp Articuno trụ vững trước đòn hệ Rock."),
            ("ice-shard", "Đòn STAB ưu tiên hệ Ice dứt điểm nhanh hệ Dragon/Flying thấp máu."),
            ("tailwind", "Nhân đôi tốc độ toàn đội trong 4 lượt — công cụ hỗ trợ Đấu đôi tuyệt hảo."),
            ("freeze-dry", "Đòn STAB hệ Ice lực 70 đánh siêu hiệu quả ×2 lên chính hệ Water — cực kỳ quý giá!"),
            ("roost", "Hồi 50% HP và tạm bỏ hệ Flying trong lượt đó, giảm điểm yếu hệ Rock từ ×4 xuống ×2."),
            ("ice-beam", "Đòn STAB hệ Ice chuẩn xác 100%, ổn định cho mọi kèo đấu."),
            ("hurricane", "Đòn STAB hệ Flying lực 110 kèm 30% gây Hỗn loạn."),
            ("blizzard", "Đòn STAB diện rộng lực 110 chuẩn xác 100% dưới thời tiết Snowscape/Hail."),
            ("sheer-cold", "Đòn hạ gục tức thì (OHKO) kết hợp Mind Reader tạo combo tất trúng 100%."),
        ],
        "tms": [
            ("u-turn", "Tạo nhịp xoay vòng thoát khỏi các đối thủ hệ Fire/Rock/Steel bất lợi."),
            ("aurora-veil", "Dựng cùng lúc cả Reflect lẫn Light Screen trong 1 lượt dưới thời tiết Tuyết (Snowscape)!"),
            ("defog", "Dọn sạch bẫy sân đối thủ (đặc biệt là Stealth Rock vốn gây sát thương ×4 cho Articuno)."),
            ("substitute", "Chặn đòn trạng thái xấu để khai thác Pressure bào mòn PP đối phương."),
        ],
        "type_item": "Never-Melt Ice (Băng Vĩnh Cửu — +20% Ice) hoặc Sharp Beak (Mỏ Sắc — +20% Flying)",
        "comp_items": "Heavy-Duty Boots (vật phẩm quan trọng nhất giúp Articuno miễn nhiễm sát thương 50% HP từ Stealth Rock) hoặc Leftovers",
    },
    145: {
        "title": "Zapdos",
        "genus_vn": "Pokémon Điện Lực",
        "rarity": "Huyền thoại",
        "group": "Huyền thoại Kanto",
        "role_tag": "Huyền thoại Sấm Sét — Offensive Pivot & Defensive Punisher Đỉnh cao",
        "role_desc": (
            "Được giới chuyên môn đánh giá là cá thể toàn diện nhất trong Bộ ba Chim Huyền thoại (BST 580), Zapdos sở hữu song hệ phòng thủ Electric / Flying tuyệt hảo "
            "(chỉ yếu đúng 2 hệ Ice và Rock, miễn nhiễm Ground, kháng Fighting/Flying/Steel/Grass/Bug) kết hợp SpA 125 và SPD 100 mạnh mẽ."
        ),
        "ability_advice": (
            "Static (Tĩnh Điện — Ẩn) là một trong những Nội tại phòng ngự khó chịu nhất toàn game: 30% làm Tê liệt mọi đòn đánh cận chiến chạm vào Zapdos, "
            "khiến các Physical Sweeper như Scizor hay Lucario phải dè chừng. Pressure (Thường) hữu dụng khi cần bào mòn PP các chiêu hệ Rock/Ice hiếm."
        ),
        "evo_unlock": (
            "**Zapdos (#145)** là Pokémon Huyền thoại độc bản không tiến hóa. "
            "**Điều kiện mở khóa Huyền thoại Kanto (2/5)**: Cần sở hữu kỹ năng **Surf** để bơi dọc sông phía Bắc Route 10, tiến sâu vào cuối **Power Plant (Nhà máy Điện Bỏ hoang)** và khiêu chiến Zapdos (Lv.50). "
            "Tái xuất sau khi đánh bại lại Elite Four nếu lỡ hạ gục."
        ),
        "location": (
            "Sào huyệt cố định tại phòng máy phát cuối cùng của **Power Plant (Route 10)** (Lv.50, Tỷ lệ bắt = 3)."
        ),
        "moves": [
            ("thunder-wave", "Kiểm soát tốc độ các đối thủ nhanh hơn như Mewtwo, Dragapult hay Jolteon."),
            ("light-screen", "Gia cố phòng ngự đặc biệt cho cả đội hình."),
            ("agility", "Tăng +2 SPD giúp Zapdos biến thành Sweeper cuối trận."),
            ("thunderbolt", "Đòn STAB hệ Electric chủ lực (lực 90, chính xác 100%), cực kỳ uy lực trên nền SpA 125."),
            ("drill-peck", "Đòn STAB vật lý hệ Flying chuẩn xác ở giai đoạn giữa trận."),
            ("roost", "Hồi 50% HP tối đa giúp Zapdos trụ sân siêu bền bỉ."),
            ("discharge", "Đòn STAB diện rộng kèm 30% cơ hội Tê liệt, áp chế mạnh đối thủ."),
            ("rain-dance", "Tự kích hoạt Mưa để Thunder và Hurricane đạt độ chính xác 100%!"),
            ("thunder", "Đòn STAB lực 110 bùng nổ tối đa dưới thời tiết Mưa."),
        ],
        "tms": [
            ("hurricane", "Đòn STAB hệ Flying lực 110 (tất trúng dưới Mưa) giúp Zapdos xuyên thủng hệ Grass và Fighting."),
            ("heat-wave", "Đòn phủ hệ Fire cực kỳ quan trọng để thiêu cháy hệ Steel và Ice!"),
            ("volt-switch", "Đòn STAB xoay vòng cốt lõi giữ nhịp trận đấu và kéo đồng đội vào thuận lợi."),
            ("defog", "Xóa sạch Stealth Rock, Spikes và tường bảo vệ trên sân."),
        ],
        "type_item": "Magnet (Nam Châm — +20% Electric) hoặc Sharp Beak (Mỏ Sắc — +20% Flying)",
        "comp_items": "Heavy-Duty Boots (miễn sát thương Stealth Rock để ra vào liên tục kích Static + Volt Switch) hoặc Rocky Helmet (phạt nặng đòn tiếp xúc)",
    },
    146: {
        "title": "Moltres",
        "genus_vn": "Pokémon Ngọn Lửa",
        "rarity": "Huyền thoại",
        "group": "Huyền thoại Kanto",
        "role_tag": "Huyền thoại Lửa Thiêng — Special Wallbreaker & Flame Body Pivot",
        "role_desc": (
            "Phượng hoàng lửa của Kanto sở hữu SpA 125 rực cháy cùng bộ chỉ số công thủ cân đối 90/100/90/125/85/90 (BST 580). "
            "Song hệ Fire / Flying mang lại miễn nhiễm Ground cùng kháng ×0.25 trước Grass và Bug, giúp Moltres trở thành bức tường chặn đứng các đấu sĩ vật lý hệ Steel, Fairy, Fighting, Grass và trừng phạt ngược bằng lửa dữ."
        ),
        "ability_advice": (
            "Flame Body (Cơ Thể Bốc Cháy — Ẩn) biến Moltres thành ác mộng của mọi Physical Attacker với 30% gây Bỏng ngay khi bị chạm vào (cắt đôi sức đánh vật lý địch). "
            "Pressure (Thường) phối hợp cùng Roost giúp câu cạn PP chiêu Stone Edge vốn chỉ có 5 PP của đối phương."
        ),
        "evo_unlock": (
            "**Moltres (#146)** là Pokémon Huyền thoại độc bản không tiến hóa. "
            "**Điều kiện mở khóa Huyền thoại Kanto (3/5)**: Sau khi lấy Huy hiệu thứ 7 tại Cinnabar Gym và nhận lời mời của Bill lên **One Island (Quần đảo Sevii)**, "
            "người chơi cần kỹ năng **Strength** và **Rock Smash** để chinh phục đỉnh núi lửa **Mt. Ember Summit** và đối đầu Moltres (Lv.50). "
            "Tái xuất sau khi đánh bại lại Elite Four nếu lỡ đánh ngất."
        ),
        "location": (
            "Sào huyệt cố định tại đỉnh núi lửa **Mt. Ember Summit (One Island — Quần đảo Sevii)** (Lv.50, Tỷ lệ bắt = 3)."
        ),
        "moves": [
            ("safeguard", "Bảo vệ toàn đội khỏi trạng thái xấu trong 5 lượt."),
            ("agility", "Tăng +2 SPD để Moltres vượt tốc toàn sân."),
            ("air-slash", "Đòn STAB hệ Flying lực 75 kèm 30% làm đối thủ Chùn bước."),
            ("flamethrower", "Đòn STAB hệ Fire chủ lực chính xác 100%, tận dụng SpA 125."),
            ("roost", "Hồi 50% HP và tạm bỏ hệ Flying trong lượt giúp giảm điểm yếu Rock từ ×4 xuống ×2."),
            ("heat-wave", "Đòn STAB diện rộng lực 95 cực mạnh trong Đấu đôi."),
            ("sunny-day", "Triệu hồi Nắng gắt tăng 50% uy lực chiêu hệ Fire và cho phép bắn Solar Beam 1 lượt!"),
            ("hurricane", "Đòn STAB hệ Flying lực 110 đầy uy lực, thổi bay hệ Fighting và Grass."),
            ("overheat", "Đòn dứt điểm tối thượng lực 130 hệ Fire trước khi xoay vòng bằng U-turn."),
        ],
        "tms": [
            ("u-turn", "Xoay vòng an toàn thoát khỏi các mục tiêu hệ Rock hoặc Water."),
            ("will-o-wisp", "Chủ động gây Bỏng lên các Physical Sweeper không đánh đòn tiếp xúc."),
            ("scorching-sands", "Đòn phủ hệ Ground lực 70 (30% gây Bỏng) đánh thẳng vào hệ Rock và Electric!"),
            ("defog", "Dọn sạch bẫy sân đối thủ để hỗ trợ đồng đội."),
        ],
        "type_item": "Charcoal (Than Củi — +20% Fire) hoặc Sharp Beak (Mỏ Sắc — +20% Flying)",
        "comp_items": "Heavy-Duty Boots (bắt buộc để triệt tiêu điểm yếu 50% HP từ Stealth Rock) hoặc Choice Specs (nếu có đồng đội dọn bẫy tốt)",
    },
    147: {
        "title": "Dratini",
        "genus_vn": "Pokémon Rồng",
        "rarity": "Hiếm",
        "group": "Bán huyền thoại",
        "role_tag": "Tiền tiến hóa Bán huyền thoại (Khởi đầu dòng Dragonite)",
        "role_desc": (
            "Từng được xem là sinh vật trong truyền thuyết, Dratini là khởi đầu của dòng Bán huyền thoại duy nhất thuộc vùng Kanto. "
            "Dù chỉ số gốc BST 300 còn khiêm tốn và tốc độ tăng trưởng Slow đòi hỏi sự đầu tư nghiêm túc, Dratini đã sở hữu sẵn những chiêu thức vàng như Thunder Wave, Dragon Dance và Extreme Speed."
        ),
        "ability_advice": (
            "Shed Skin (Lột Da) có 33% tự giải trừ mọi trạng thái xấu cuối mỗi lượt, rất tiện khi đi cốt truyện. "
            "Marvel Scale (Vảy Kỳ Diệu — Ẩn) cực kỳ đáng săn tìm vì khi tiến hóa thành Dragonite sẽ chuyển hóa thành **Multiscale** — một trong những Nội tại mạnh nhất lịch sử game!"
        ),
        "evo_unlock": (
            "**Dratini (#147)** → **Dragonair (#148)** ở **Lv.30** → **Dragonite (#149)** ở **Lv.55**."
        ),
        "location": (
            "Câu bằng **Super Rod (25%)** tại hồ nước trong **Safari Zone** (Lv.15–25), "
            "hoặc đổi thưởng sớm tại **Celadon Game Corner** (2.800 Xu, Lv.18)."
        ),
        "moves": [
            ("thunder-wave", "Làm tê liệt mục tiêu, giúp Dratini yếu ớt dễ dàng kiểm soát kèo đấu đầu game."),
            ("dragon-tail", "Đòn STAB hệ Dragon đẩy đối thủ rời sân, phá vỡ kế hoạch thiết lập buff."),
            ("breaking-swipe", "Đòn STAB hệ Dragon diện rộng chắc chắn giảm -1 ATK đối thủ."),
            ("aqua-tail", "Đòn phủ hệ Water vật lý lực 90 đánh trả hệ Rock và Ground."),
            ("dragon-rush", "Đòn STAB hệ Dragon lực 100 kèm 20% làm Chùn bước."),
            ("dragon-dance", "Chiêu thiết lập tăng +1 ATK và +1 SPD cực quý giá."),
            ("extreme-speed", "Đòn ưu tiên +2 hệ Normal lực 80 cực hiếm — vũ khí kết liễu trứ danh của cả dòng họ Rồng Kanto!"),
            ("outrage", "Đòn STAB hệ Dragon lực 120 dồn toàn lực càn quét."),
        ],
        "tms": [
            ("dragon-claw", "Đòn STAB hệ Dragon lực 80 chuẩn xác 100%, không bị khóa chiêu như Outrage."),
            ("ice-beam", "Phủ hệ Ice đối phó rồng đối diện và hệ Grass."),
            ("flamethrower", "Đòn phủ hệ Fire xử lý hệ Steel kháng hệ Dragon."),
            ("surf", "Đòn hệ Water mạnh mẽ hữu ích trong suốt hành trình vượt Kanto."),
        ],
        "type_item": "Dragon Fang (Nanh Rồng — +20% sát thương chiêu hệ Dragon)",
        "comp_items": "Eviolite (bảo vệ Dratini trong giai đoạn luyện cấp) hoặc Lucky Egg (rút ngắn hành trình luyện lên Lv.55)",
    },
    148: {
        "title": "Dragonair",
        "genus_vn": "Pokémon Rồng",
        "rarity": "Rất hiếm",
        "group": "Bán huyền thoại",
        "role_tag": "Trung cấp Bán huyền thoại & Eviolite Utility Dragon",
        "role_desc": (
            "Sở hữu tạo hình thanh thoát cùng BST 420 cân đối, Dragonair chỉ mang đơn hệ Dragon nên tránh được điểm yếu ×4 trước hệ Ice như Dragonite. "
            "Trong hành trình luyện lên cấp 55, Dragonair hoạt động cực tốt với Thunder Wave, Shed Skin tự giải trạng thái, Dragon Tail và Eviolite giúp trụ vững trước cả dàn Gym cuối Kanto."
        ),
        "ability_advice": (
            "Shed Skin (Lột Da) hỗ trợ combo Rest tự tỉnh dậy sớm cực kỳ thú vị. "
            "Marvel Scale (Vảy Kỳ Diệu — Ẩn) tăng 1.5× DEF khi dính trạng thái xấu (và sẽ biến thành Multiscale khi tiến hóa thành Dragonite ở Lv.55)."
        ),
        "evo_unlock": (
            "Tiến hóa từ **Dratini (#147)** ở **Lv.30** → Tiếp tục tiến hóa thành **Dragonite (#149)** khi đạt **Lv.55**."
        ),
        "location": (
            "Tiến hóa từ Dratini ở Lv.30; "
            "có thể câu trực tiếp siêu hiếm bằng **Super Rod (4%)** tại hồ sâu **Safari Zone** (Lv.30–35) và xuất hiện trong **Raid 4 Sao Hồ Rồng** cấp 42–48."
        ),
        "moves": [
            ("thunder-wave", "Làm tê liệt mục tiêu để kiểm soát tốc độ cực hiệu quả."),
            ("dragon-tail", "Ép đối thủ rời sân và gây sát thương tích lũy qua Stealth Rock/Spikes."),
            ("agility", "Tăng +2 SPD khi muốn chơi lối tấn công đặc biệt."),
            ("breaking-swipe", "Vừa gây sát thương STAB vừa hạ -1 ATK của các đấu sĩ vật lý."),
            ("aqua-tail", "Đòn phủ hệ Water vật lý lực 90."),
            ("dragon-rush", "Đòn STAB hệ Dragon lực 100."),
            ("extreme-speed", "Đòn ưu tiên +2 lực 80 đánh trước cả Quick Attack và Ice Shard!"),
            ("dragon-dance", "Tăng +1 ATK và +1 SPD chuẩn bị cho sức mạnh tối thượng."),
            ("outrage", "Đòn STAB lực 120 càn quét đối thủ không kháng Dragon."),
        ],
        "tms": [
            ("dragon-claw", "Đòn STAB vật lý ổn định không bị tự gây Hỗn loạn sau 2–3 lượt."),
            ("ice-beam", "Phủ hệ Ice chống lại các loài hệ Dragon, Ground và Flying."),
            ("thunderbolt", "Phủ hệ Electric hạ nhanh các đối thủ hệ Water."),
            ("flamethrower", "Đốt cháy hệ Steel và Ice — hai mối đe dọa lớn của hệ Dragon."),
        ],
        "type_item": "Dragon Fang (Nanh Rồng — +20% sát thương chiêu hệ Dragon)",
        "comp_items": "Eviolite (nâng phòng thủ từ 65/70 lên tương đương 97/105, giúp Dragonair cực bền bỉ trong giai đoạn Lv.30–54) hoặc Leftovers",
    },
    149: {
        "title": "Dragonite",
        "genus_vn": "Pokémon Rồng",
        "rarity": "Bán huyền thoại",
        "group": "Bán huyền thoại",
        "role_tag": "Bán huyền thoại Kanto — Multiscale Dragon Dance Sweeper & Extreme Speed Cleaner",
        "role_desc": (
            "Trùm cuối trong đội hình của Nhà Vô địch Lance với BST 600 chuẩn Bán huyền thoại, ATK 134 sấm sét cùng chỉ số phòng thủ 91/95/100 vững như bàn thạch. "
            "Kết hợp Nội tại Ẩn Multiscale (giảm 50% sát thương khi đầy máu), Roost, Dragon Dance và đòn ưu tiên +2 Extreme Speed, Dragonite là một trong những cỗ máy gánh đội toàn diện và đáng sợ nhất toàn bộ Pokédex 181."
        ),
        "ability_advice": (
            "Multiscale (Vảy Đa Tầng — Ẩn) là báu vật chiến thuật giúp Dragonite sống sót qua cả đòn hệ Ice ×4 khi đầy HP để ung dung bật Dragon Dance, "
            "rồi dùng Roost quay lại đầy máu tái kích hoạt giảm 50% sát thương! Inner Focus (Thường) miễn nhiễm Chùn bước và Intimidate rất tốt trong Đấu đôi."
        ),
        "evo_unlock": (
            "Tiến hóa từ **Dragonair (#148)** khi đạt **Lv.55** (Dratini Lv.30 → Dragonair Lv.55 → **Dragonite**). "
            "Ghi chú thiết kế: Người chơi có thể mở khóa thử thách huấn luyện ẩn **Đảo Rồng Sevii** để đổi Ability Patch lấy Multiscale sau khi thắng Nhà Vô địch Lance."
        ),
        "location": (
            "Tiến hóa từ Dragonair ở Lv.55. "
            "Hậu truyện có thể gặp làm Boss **Raid 5–6 Sao Đỉnh Bão Tố (Six Island / Cerulean Cape)** cấp 65–75 với cơ hội sở hữu sẵn Nội tại Ẩn Multiscale."
        ),
        "moves": [
            ("hurricane", "Đòn STAB đặc biệt hệ Flying lực 110 học ngay khi tiến hóa, cực mạnh trong đội hình Mưa."),
            ("extreme-speed", "Đòn ưu tiên +2 lực 80 đánh trước gần như mọi đòn ưu tiên khác — kết liễu đối thủ sau khi bật Dragon Dance."),
            ("fire-punch", "Đòn phủ hệ Fire chuẩn xác tiêu diệt tường hệ Steel (Scizor, Metagross, Magnezone) và Ice."),
            ("thunder-punch", "Đòn phủ hệ Electric đánh mạnh hệ Water và Flying."),
            ("roost", "Hồi 50% HP để liên tục tái kích hoạt Nội tại Multiscale và tạm giảm điểm yếu Ice từ ×4 xuống ×2."),
            ("dragon-tail", "Phá vỡ đội hình thiết lập chỉ số đối phương trong lối đánh Bulky Dragonite."),
            ("outrage", "Đòn STAB hệ Dragon lực 120 nghiền nát mọi thứ sau 1–2 lần Dragon Dance."),
            ("dragon-dance", "Chiêu thiết lập cốt lõi tăng +1 ATK và +1 SPD biến Dragonite thành cơn ác mộng quét sân."),
        ],
        "tms": [
            ("earthquake", "Phủ hệ Ground lực 100 trừng phạt hệ Steel, Rock và Electric mà không chạm vào Iron Barbs/Rough Skin."),
            ("dragon-claw", "Đòn STAB hệ Dragon an toàn không khóa lượt như Outrage khi đối thủ còn hệ Fairy."),
            ("scale-shot", "Đánh 2–5 lần hệ Dragon vừa phá Focus Sash vừa tự tăng +1 SPD."),
            ("ice-punch", "Đòn phủ hệ Ice giúp Dragonite áp đảo các rồng đối diện như Garchomp và Dragapult."),
        ],
        "type_item": "Dragon Fang (Nanh Rồng — +20% Dragon) hoặc Sharp Beak (Mỏ Sắc — +20% Flying)",
        "comp_items": "Heavy-Duty Boots (bắt buộc để bảo toàn nguyên vẹn 100% HP kích hoạt Multiscale trước Stealth Rock) hoặc Lum Berry (tự giải Hỗn loạn sau Outrage)",
    },
    150: {
        "title": "Mewtwo",
        "genus_vn": "Pokémon Di Truyền",
        "rarity": "Huyền thoại",
        "group": "Huyền thoại Kanto",
        "role_tag": "Siêu Huyền thoại Tối thượng — Ultimate Special Sweeper & Uber Boss",
        "role_desc": (
            "Kết quả của dự án nhân bản gen cấm tại Phòng thí nghiệm Pokémon Mansion từ DNA của Mew, Mewtwo là sinh vật chiến đấu tối thượng của Kanto với tổng chỉ số kinh hoàng **BST 680** "
            "(SpA 154, SPD 130, ATK 110, HP 106). Chiêu độc quyền Psystrike tấn công vào DEF vật lý bằng SpA 154 khiến ngay cả bức tường đặc biệt kiên cố nhất như Blissey cũng bị xé toạc."
        ),
        "ability_advice": (
            "Pressure (Áp Lực) hút cạn PP các chiêu hồi phục và chiêu mạnh của đối thủ trong trận đấu dài. "
            "Unnerve (Căng Thẳng — Ẩn) ngăn đối phương kích hoạt Quả Berry phòng thủ (như Colbur Berry chống Dark hay Sitrus Berry). "
            "Khi tiến hóa Mega, Mewtwo còn sở hữu thêm 2 trạng thái tối thượng đạt **BST 780**."
        ),
        "evo_unlock": (
            "**Mewtwo (#150)** là Siêu Huyền thoại độc bản không tiến hóa thường. "
            "**Điều kiện mở khóa Huyền thoại Kanto (4/5)**: Đánh bại Nhà Vô địch Elite Four, hoàn thành nhiệm vụ thu thập **Ruby & Sapphire** tại Quần đảo Sevii để mở khóa hàng rào **Cerulean Cave**, "
            "khám phá mê cung sâu nhất hang (B1F) để đối đầu Boss **Mewtwo (Lv.70)**. "
            "Hậu truyện mở khóa cả **Mega Mewtwo X** (Mewtwonite X — Psychic / Fighting, ATK 190, BST 780) lẫn **Mega Mewtwo Y** (Mewtwonite Y — Psychic, SpA 194, SPD 140, BST 780) khi vượt ải Tháp Thử thách Siêu cấp."
        ),
        "location": (
            "Sào huyệt Boss cuối tối thượng tại tầng sâu nhất **Cerulean Cave (B1F)** (Lv.70, Tỷ lệ bắt = 3 — yêu cầu hoàn thành cốt truyện chính và chuỗi nhiệm vụ Sevii)."
        ),
        "moves": [
            ("life-dew", "Hồi 25% HP cho bản thân và đồng đội trong Đấu đôi Raid."),
            ("psycho-cut", "Đòn STAB vật lý tỷ lệ chí mạng cao cho lối đánh hỗn hợp hoặc Mega Mewtwo X."),
            ("amnesia", "Tăng ngay +2 SpD biến Mewtwo thành pháo đài siêu linh bất khả xâm phạm."),
            ("aura-sphere", "Đòn phủ hệ Fighting lực 80 không bao giờ trượt, tiêu diệt hệ Dark và Steel."),
            ("psychic", "Đòn STAB hệ Psychic cổ điển lực 90 trước khi mở khóa Psystrike."),
            ("psystrike", "Tuyệt kỹ độc quyền lực 100: dùng SpA 154 đánh thẳng vào DEF vật lý của đối thủ, xuyên thủng mọi tường đặc biệt!"),
            ("recover", "Hồi ngay 50% HP tối đa, kết hợp Calm Mind giúp Mewtwo một mình cân cả đội hình."),
            ("future-sight", "Đòn tâm linh lực 120 giáng xuống sau 2 lượt, tạo áp lực đổi người nghẹt thở."),
            ("calm-mind", "Tăng +1 SpA và +1 SpD mỗi lượt để đạt ngưỡng sát thương hủy diệt tuyệt đối."),
        ],
        "tms": [
            ("ice-beam", "Phủ hệ Ice tiêu diệt hệ Dragon (Dragonite, Garchomp), Flying và Ground."),
            ("shadow-ball", "Hạ gục các đối thủ hệ Psychic khác và hệ Ghost như Gengar, Dragapult."),
            ("fire-blast", "Thiêu cháy các tường hệ Steel như Metagross, Scizor và Magnezone."),
            ("nasty-plot", "Tăng +2 SpA tức thì biến Mewtwo thành cỗ máy diệt thần thực thụ."),
        ],
        "type_item": "Twisted Spoon (Thìa Xoắn — +20% sát thương chiêu hệ Psychic)",
        "comp_items": "Life Orb (đẩy Psystrike lên sức công phá cực đại), Leftovers (cho bộ Calm Mind + Recover) hoặc Mewtwonite X / Mewtwonite Y",
    },
    151: {
        "title": "Mew",
        "genus_vn": "Pokémon Loài Mới",
        "rarity": "Thần thoại",
        "group": "Thần thoại Kanto",
        "role_tag": "Thần thoại Toàn năng — Học mọi TM & Đa nhiệm Mọi Vai trò (Swiss Army Knife)",
        "role_desc": (
            "Mang trong mình mã di truyền nguyên thủy của toàn bộ các loài Pokémon, Mew sở hữu bộ chỉ số hoàn mỹ đồng đều **100 ở cả 6 chỉ số (BST 600)** "
            "và đặc quyền độc nhất vô nhị trong toàn game: **có thể học 100% mọi đĩa TM trong hệ thống**! "
            "Mew có thể đảm nhiệm bất kỳ vai trò nào đội hình còn thiếu: từ Nasty Plot/Dragon Dance Sweeper, Hazard Lead, Cleric hồi máu, cho đến Tanker đốt bỏng Will-O-Wisp."
        ),
        "ability_advice": (
            "Mew chỉ có duy nhất Nội tại **Synchronize (Đồng Bộ)** (không có Nội tại Ẩn): tự động phản ngược trạng thái Bỏng, Tê liệt hoặc Độc lên chính đối thủ vừa gây ra. "
            "Ngoài chiến đấu, đặt Mew có Synchronize ở đầu đội hình còn hỗ trợ săn Pokémon hoang dã đúng Tính cách (Nature)!"
        ),
        "evo_unlock": (
            "**Mew (#151)** là Pokémon Thần thoại độc bản không tiến hóa. "
            "**Điều kiện mở khóa Huyền thoại / Thần thoại Kanto (5/5)**: Sau khi đăng ký đủ **150 loài Kanto gốc** trong Pokédex (từ #001 Bulbasaur đến #150 Mewtwo), "
            "Giáo sư Oak trao tặng **Old Sea Map (Bản đồ Biển Cổ)** mở khóa chuyến tàu từ Vermilion Harbor đến hòn đảo bí mật **Faraway Island** — "
            "nơi người chơi tham gia thử thách trốn tìm trong khu rừng cổ thụ và khiêu chiến/thu phục **Mew (Lv.30)**."
        ),
        "location": (
            "Sự kiện Đặc biệt Hậu truyện tại đảo bí ẩn **Faraway Island** (mở khóa qua Old Sea Map từ Giáo sư Oak khi hoàn thành 150 Kanto Dex, Lv.30, Tỷ lệ bắt = 45)."
        ),
        "moves": [
            ("reflect-type", "Sao chép Hệ của đối thủ để lật ngược kèo khắc hệ đầy thông minh."),
            ("amnesia", "Tăng +2 SpD cho lối chơi phòng thủ bất tử."),
            ("baton-pass", "Chuyển toàn bộ lượng buff từ Nasty Plot/Amnesia/Swords Dance sang đồng đội."),
            ("ancient-power", "Đòn hệ Rock có 10% tăng toàn bộ 5 chỉ số chiến đấu."),
            ("life-dew", "Hồi 25% HP cho bản thân và đồng đội trong các trận Raid phối hợp."),
            ("nasty-plot", "Tăng +2 SpA tức thì biến Mew thành cỗ máy dứt điểm đặc biệt."),
            ("metronome", "Vẫy ngón tay tung ngẫu nhiên bất kỳ chiêu thức nào trong thế giới Pokémon."),
            ("transform", "Biến hình hoàn toàn thành đối thủ trên sân giống Ditto nhưng giữ thanh HP 100 dày dạn!"),
            ("aura-sphere", "Đòn phủ hệ Fighting không bao giờ trượt, khắc chế hệ Dark và Steel."),
            ("psychic", "Đòn STAB hệ Psychic chủ lực học ở cấp độ tối đa Lv.100 (hoặc học sớm ngay bằng TM)."),
        ],
        "tms": [
            ("stealth-rock", "Kết hợp Spikes, Taunt và Roost tạo ra Hazard Lead đa năng nhất game."),
            ("will-o-wisp", "Làm suy yếu hoàn toàn dàn Physical Attacker địch trong bộ Defensive Mew."),
            ("u-turn", "Tạo nhịp xoay vòng linh hoạt hoặc kết hợp Volt Switch/Flip Turn tùy ý đội hình."),
            ("dazzling-gleam", "Phủ hệ Fairy chống hệ Dark — điểm yếu chính của hệ Psychic — kết hợp Ice Beam/Flamethrower tùy biến."),
        ],
        "type_item": "Twisted Spoon (Thìa Xoắn — +20% sát thương chiêu hệ Psychic)",
        "comp_items": "Leftovers (cho bộ Defensive / Utility / Setup), Heavy-Duty Boots hoặc Life Orb (cho bộ Nasty Plot Sweeper 3 hệ phủ)",
    },
}
