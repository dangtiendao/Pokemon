# -*- coding: utf-8 -*-
"""Vietnamese names and rich tactical descriptions for Moves (Part A: Normal, Fire, Water, Grass, Electric, Ice)."""

MOVES_VI_A = {
    # ==================== 1. NORMAL (146) ====================
    "explosion": (
        "Tự Bạo Đại Nổ",
        "Đánh lan toàn bộ Pokémon khác trên sân (kể cả đồng minh trong 2v2); người dùng ngất ngay lập tức. Sát thương bùng nổ cao nhất game, dùng làm đòn cảm tử dứt điểm Boss hoặc phá tường phòng thủ."
    ),
    "self-destruct": (
        "Tự Hủy",
        "Đánh lan toàn bộ Pokémon khác trên sân và khiến người dùng tự ngất. Phiên bản yếu hơn của Explosion nhưng xuất hiện sớm hơn ở các hệ Đá/Điện như Geodude, Voltorb."
    ),
    "giga-impact": (
        "Siêu Va Chạm",
        "Đòn vật lý hạng nặng cực mạnh nhưng buộc người dùng phải nghỉ lượt kế tiếp để hồi sức. Chỉ nên tung ra khi chắc chắn hạ gục mục tiêu cuối cùng."
    ),
    "hyper-beam": (
        "Tia Hủy Diệt",
        "Tia năng lượng đặc biệt uy lực tối thượng nhưng mất lượt tiếp theo để nạp lại. Rất mạnh trên Porygon-Z (Adaptability) hoặc Sylveon (Pixilate đổi sang hệ Tiên)."
    ),
    "last-resort": (
        "Nước Cờ Cuối",
        "Chỉ có thể thi triển sau khi người dùng đã sử dụng hết toàn bộ các chiêu thức khác trong bộ chiêu của mình trong trận. Mạnh nhất trong bộ 2 chiêu kèm Fake Out hoặc Protect."
    ),
    "skull-bash": (
        "Thiết Đầu Công",
        "Lượt 1 thu đầu nạp lực và tự tăng 1 bậc Phòng thủ (DEF); lượt 2 lao tới húc cực mạnh. Phối hợp tốt với vật phẩm Power Herb để xuất đòn ngay trong 1 lượt."
    ),
    "double-edge": (
        "Liều Mình Xung Phong",
        "Gây sát thương lớn nhưng người dùng chịu phản lực bằng 1/3 sát thương gây ra. Cực kỳ lợi hại khi kết hợp nội tại Rock Head (miễn phản lực) hoặc Reckless (+20% sức mạnh)."
    ),
    "mega-kick": (
        "Cú Đá Siêu Hạng",
        "Tung cú đá đầy uy lực nhưng độ chính xác chỉ 75% và ít PP. Rủi ro trượt cao, thường chỉ dùng ở giai đoạn giữa game khi chưa có Double-Edge hay Body Slam."
    ),
    "thrash": (
        "Điên Cuồng Nổi Loạn",
        "Tấn công liên tục 2 đến 3 lượt vào kẻ địch ngẫu nhiên, sau đó người dùng bị Hỗn loạn (Confused). Không thể đổi Pokémon hay đổi chiêu trong lúc đang thi triển."
    ),
    "egg-bomb": (
        "Bom Trứng",
        "Ném quả trứng phát nổ gây sát thương vật lý thuần túy với độ chính xác 75%. Chiêu đặc trưng cổ điển của dòng Chansey và Exeggutor."
    ),
    "hyper-voice": (
        "Tiếng Hét Siêu Thanh",
        "Chiêu âm thanh đánh toàn bộ kẻ địch trên sân (không trúng đồng minh) và xuyên qua Substitute. Trở thành vũ khí hạng nặng hệ Tiên khi đi cùng nội tại Pixilate của Sylveon."
    ),
    "raging-bull": (
        "Bò Điên Húc Phá",
        "Húc mạnh về phía mục tiêu, đồng thời phá hủy hoàn toàn các lá chắn Reflect, Light Screen và Aurora Veil. Hệ của chiêu tự đổi theo hình thái người dùng (dòng Tauros)."
    ),
    "take-down": (
        "Húc Liều Lĩnh",
        "Lao vào húc mục tiêu và tự nhận phản lực bằng 1/4 sát thương gây ra. Lựa chọn tấn công vật lý mạnh giai đoạn đầu trận trước khi mở khóa Double-Edge."
    ),
    "uproar": (
        "Náo Động Chói Tai",
        "Tấn công bằng sóng âm liên tiếp 3 lượt, đồng thời đánh thức và ngăn toàn bộ Pokémon trên sân rơi vào trạng thái Ngủ. Khắc chế trực tiếp các đội hình ru ngủ."
    ),
    "body-slam": (
        "Đè Bẹp Toàn Thân",
        "Gây sát thương vật lý ổn định với 30% tỷ lệ khiến mục tiêu bị Tê liệt (Paralysis). Một trong những chiêu hệ Normal toàn diện nhất nhờ vừa gây sát thương cao vừa kiểm soát tốc độ."
    ),
    "extreme-speed": (
        "Thần Tốc Tuyệt Đối",
        "Đòn ưu tiên cực cao (+2), đánh trước hầu hết các chiêu ưu tiên +1 khác như Quick Attack hay Bullet Punch. Vũ khí dứt điểm trứ danh của Dragonite và Arcanine."
    ),
    "hyper-fang": (
        "Nanh Sắc Xé Gió",
        "Cắn mạnh bằng răng cửa sắc nhọn, kèm 10% cơ hội khiến đối thủ Choáng (Flinch). Chiêu chủ lực giai đoạn đầu và giữa game của dòng Rattata/Raticate."
    ),
    "mega-punch": (
        "Cú Đấm Siêu Hạng",
        "Tung cú đấm nặng ký gây sát thương vật lý thuần túy với độ chính xác 85%. Được tăng 20% sức mạnh khi dùng bởi Pokémon có nội tại Iron Fist."
    ),
    "razor-wind": (
        "Lốc Kiếm Gió",
        "Lượt 1 tụ gió, lượt 2 chém bão lưỡi gió đánh toàn bộ kẻ địch với tỷ lệ chí mạng tăng cao. Ít dùng trong đấu hạng vì tốn 2 lượt nhưng hữu ích khi có Power Herb."
    ),
    "slam": (
        "Quật Đuôi Mạnh",
        "Quật mạnh bằng đuôi hoặc dây leo vào kẻ địch, sức mạnh khá nhưng độ chính xác chỉ 75%. Dễ bỏ lỡ nhịp đánh so với Body Slam hay Strength."
    ),
    "strength": (
        "Sức Mạnh Đại Lực",
        "Đòn vật lý ổn định, độ chính xác tuyệt đối 100%, không phản lực và 15 PP dư dả. Rất đáng tin cậy trong hành trình phiêu lưu cốt truyện."
    ),
    "tri-attack": (
        "Tam Nguyên Quang",
        "Bắn chùm tia 3 nguyên tố với 20% tỷ lệ gây 1 trong 3 trạng thái: Bỏng, Đóng băng hoặc Tê liệt (mỗi loại 6.67%). Chiêu đặc biệt chủ lực của dòng Porygon và Magneton."
    ),
    "crush-claw": (
        "Vuốt Nghiền Nát",
        "Cào xé mục tiêu với 50% cơ hội giảm 1 bậc Phòng thủ (DEF) đối phương. Giúp phá vỡ các tường vật lý trong những trận đấu giằng co kéo dài."
    ),
    "chip-away": (
        "Đục Khoét Liên Hồi",
        "Tấn công bỏ qua hoàn toàn các mức tăng Phòng thủ và Né tránh của mục tiêu. Hữu hiệu để xuyên qua những Pokémon đang tích lũy Iron Defense hay Acid Armor."
    ),
    "dizzy-punch": (
        "Quyền Hoa Mắt",
        "Cú đấm nhịp điệu có 20% tỷ lệ gây Hỗn loạn (Confusion) cho mục tiêu. Hưởng lợi 20% sức mạnh từ nội tại Iron Fist."
    ),
    "facade": (
        "Vùng Dậy Phản Công",
        "Nhân đôi sức mạnh lên 140 khi người dùng đang bị Bỏng, Trúng độc hoặc Tê liệt, đồng thời bỏ qua hiệu ứng giảm Công do Bỏng. Combo hủy diệt với nội tại Guts (Flareon, Machamp, Raticate)."
    ),
    "headbutt": (
        "Húc Đầu Choáng Váng",
        "Lao đầu húc thẳng với 30% cơ hội khiến đối thủ Choáng (Flinch). Khi đi cùng nội tại Serene Grace tỷ lệ gây choáng tăng vọt lên 60%."
    ),
    "retaliate": (
        "Báo Thù Khốc Liệt",
        "Nhân đôi sức mạnh lên 140 nếu có đồng minh vừa bị hạ gục ở lượt trước. Cực kỳ mạnh khi tung Pokémon tốc độ cao vào sân để phản công ngay sau khi mất đồng đội."
    ),
    "slash": (
        "Chém Xé Đôi",
        "Đòn chém sắc bén có tỷ lệ chí mạng tăng 1 bậc. Phối hợp rất tốt với nội tại Super Luck (Absol) hoặc Sharpness (Kleavor) cùng vật phẩm Scope Lens."
    ),
    "horn-attack": (
        "Sừng Đâm Thẳng",
        "Đâm mục tiêu bằng chiếc sừng cứng, sức mạnh khá và 25 PP dồi dào. Phù hợp để cày cấp ổn định ở giai đoạn đầu hành trình."
    ),
    "stomp": (
        "Giậm Chân Chấn Động",
        "Giậm mạnh lên đối thủ với 30% cơ hội gây Choáng (Flinch); gây gấp đôi sát thương và không bao giờ trượt mục tiêu đang dùng Minimize."
    ),
    "covet": (
        "Thèm Muốn Đánh Cắp",
        "Tấn công và cướp lấy vật phẩm cầm tay (Held Item) của mục tiêu nếu người dùng đang không cầm đồ. Hưởng lợi từ Technician (+50% sức mạnh thành 90)."
    ),
    "round": (
        "Hợp Xướng Vang Vọng",
        "Chiêu âm thanh có sức mạnh nhân đôi lên 120 nếu có Pokémon khác đã dùng Round trong cùng lượt, đồng thời kéo đồng minh dùng Round đi ngay sau đó trong 2v2."
    ),
    "swift": (
        "Sao Băng Chuẩn Xác",
        "Phóng chùm tia hình ngôi sao đánh toàn bộ kẻ địch và không bao giờ trượt (bỏ qua né tránh). Hưởng lợi từ Technician, khắc chế tốt các đối thủ dùng Double Team."
    ),
    "vice-grip": (
        "Kìm Càng Kẹp Chặt",
        "Kẹp mạnh đối phương bằng cặp càng cứng, 30 PP dư dả. Chiêu vật lý cơ bản giai đoạn đầu của Krabby, Kingler và Pinsir."
    ),
    "cut": (
        "Chém Đứt Gai",
        "Đòn chém cơ bản có 30 PP và độ chính xác 95%. Ngoài bản đồ được tích hợp thành Kỹ năng Địa hình Đồng hành để chặt bụi gai chắn đường."
    ),
    "rapid-spin": (
        "Xoay Tròn Quét Bẫy",
        "Tấn công đồng thời giải thoát khỏi chiêu trói, xóa Leech Seed, quét sạch toàn bộ bẫy sân bên phe mình (Stealth Rock, Spikes, Toxic Spikes, Sticky Web) và tăng 1 bậc Tốc độ (SPD)."
    ),
    "snore": (
        "Tiếng Ngáy Sấm Rền",
        "Chỉ dùng được khi người dùng đang Ngủ; gây sát thương âm thanh kèm 30% cơ hội làm đối thủ Choáng. Thường đi cùng Rest trên Snorlax giai đoạn sớm."
    ),
    "echoed-voice": (
        "Âm Vang Cộng Hưởng",
        "Khởi đầu 40 sức mạnh nhưng tăng thêm +40 sau mỗi lượt liên tiếp bất kỳ Pokémon nào dùng chiêu này (tối đa 200). Có thể khuếch đại nhanh trong Đấu Đôi 2v2."
    ),
    "fake-out": (
        "Vỗ Tay Đánh Lạc Hướng",
        "Ưu tiên rất cao (+3), chỉ dùng được ở lượt đầu tiên khi ra sân và chắc chắn 100% gây Choáng (Flinch). Vua kiểm soát nhịp độ trong Đấu Đôi 2v2 để mở đường cho đồng đội bật Trick Room hoặc Setup."
    ),
    "false-swipe": (
        "Đòn Nhẹ Giữ Mạng",
        "Luôn để lại ít nhất 1 HP cho mục tiêu, không bao giờ làm đối phương ngất. Chiêu bắt buộc phải có khi đi săn bắt Pokémon hiếm, Shiny hoặc Huyền thoại."
    ),
    "pay-day": (
        "Mưa Tiền Xu",
        "Phóng đồng xu gây sát thương và rải tiền thưởng sau trận bằng 5 lần cấp độ người dùng cho mỗi lần tung chiêu. Chiêu cày tiền độc quyền của dòng Meowth và Persian."
    ),
    "pound": (
        "Vỗ Mạnh",
        "Đòn đánh vật lý khởi đầu với 35 PP và độ chính xác 100%, thường thấy ở các Pokémon sơ cấp như Clefairy, Jigglypuff."
    ),
    "quick-attack": (
        "Tấn Công Chớp Nhoáng",
        "Đòn ưu tiên (+1) cơ bản, độ chính xác 100% và 30 PP. Rất hiệu quả để kết liễu kẻ địch còn ít máu hoặc hưởng lợi từ Technician/Pixilate."
    ),
    "scratch": (
        "Cào Sắc",
        "Đòn cào khởi đầu tiêu chuẩn có 35 PP và độ chính xác 100%. Phổ biến trên Charmander, Meowth, Sandshrew và Paras."
    ),
    "tackle": (
        "Húc Cơ Bản",
        "Chiêu thức tấn công cơ bản phổ biến nhất cho Pokémon cấp thấp, ổn định với 35 PP và 100% chính xác."
    ),
    "double-hit": (
        "Song Kích Liên Hoàn",
        "Đánh 2 lần trong 1 lượt (tổng 70 sức mạnh), phá vỡ Focus Sash, Disguise (Mimikyu) và Substitute. Cực mạnh khi kết hợp Technician (+50% mỗi đòn thành tổng 105)."
    ),
    "feint": (
        "Đòn Nhử Phá Khiên",
        "Ưu tiên cao (+2), xuyên thủng và hủy bỏ trạng thái bảo vệ của Protect, Detect, Quick Guard, Wide Guard trong lượt đó. Chiêu chiến thuật sắc bén trong 2v2."
    ),
    "rage": (
        "Cơn Thịnh Nộ",
        "Sau khi dùng chiêu, mỗi lần người dùng bị tấn công sẽ tự động tăng 1 bậc Tấn công (ATK). Hữu ích giai đoạn đầu trên Primeape hoặc Gyarados."
    ),
    "spike-cannon": (
        "Pháo Gai Liên Thanh",
        "Bắn 2 đến 5 phát gai liên tiếp trong 1 lượt. Khi dùng bởi Cloyster có nội tại Skill Link sẽ luôn bắn đủ 5 phát (tổng 100 sức mạnh) và phá Focus Sash."
    ),
    "comet-punch": (
        "Liên Hoàn Quyền Sao Chổi",
        "Đấm liên tiếp 2 đến 5 cú trong 1 lượt, hưởng lợi từ nội tại Iron Fist (+20%). Độ chính xác 85% khiến sát thương kém ổn định hơn đòn đơn."
    ),
    "fury-swipes": (
        "Loạn Vuốt Liên Kích",
        "Cào liên tiếp 2 đến 5 lần trong 1 lượt với độ chính xác 80%. Hưởng lợi từ nội tại Technician hoặc vật phẩm Loaded Dice."
    ),
    "barrage": (
        "Mưa Hạt Nổ",
        "Ném 2 đến 5 hạt năng lượng liên tiếp vào mục tiêu. Chiêu đặc trưng cổ điển của dòng Exeggcute và Exeggutor."
    ),
    "bind": (
        "Siết Chặt Giam Cầm",
        "Trói chặt mục tiêu khiến không thể đổi ra và mất thêm 1/8 HP tối đa mỗi lượt trong 4–5 lượt (theo cơ chế mới, hoặc 2–5 lượt cơ bản). Hữu ích để bào máu tường phòng thủ."
    ),
    "double-slap": (
        "Liên Hoàn Tát",
        "Tát liên tiếp 2 đến 5 lần trong 1 lượt với độ chính xác 85%. Thường xuất hiện sớm ở Clefairy, Jigglypuff và Poliwhirl."
    ),
    "fury-attack": (
        "Mổ Loạn Xạ",
        "Dùng mỏ hoặc sừng đâm liên tiếp 2 đến 5 lần trong 1 lượt. Phổ biến trên các Pokémon chim hoặc có sừng giai đoạn đầu."
    ),
    "wrap": (
        "Quấn Chặt Bào Mòn",
        "Quấn lấy đối phương gây sát thương liên tục nhiều lượt và khóa khả năng rút lui. Chiêu đặc trưng của dòng Ekans, Bellsprout và Dratini."
    ),
    "constrict": (
        "Siết Dây Làm Chậm",
        "Đòn vật lý yếu nhưng có 10% cơ hội giảm 1 bậc Tốc độ (SPD) mục tiêu. Chiêu khởi đầu của Tentacool và Tangela."
    ),
    "acupressure": (
        "Điểm Huyệt Kích Phát",
        "Tăng ngẫu nhiên +2 bậc cho một chỉ số bất kỳ (ATK/DEF/SpA/SpD/SPD/Chính xác/Né tránh) của bản thân hoặc đồng minh. Có thể tạo hiệu ứng lăn cầu tuyết trong 2v2."
    ),
    "after-you": (
        "Nhường Lượt Tức Thì",
        "Khiến mục tiêu (thường là đồng minh chậm nhưng siêu mạnh trong 2v2) được hành động ngay lập tức sau người dùng. Cực mạnh khi đi cùng Chlorophyll hoặc Swift Swim."
    ),
    "baton-pass": (
        "Chuyền Gậy Tiếp Sức",
        "Đổi người dùng ra và chuyển toàn bộ mức tăng chỉ số cùng Substitute sang Pokémon kế nhiệm. Xương sống của chiến thuật chuỗi Setup chuyển giao sức mạnh."
    ),
    "belly-drum": (
        "Trống Bụng Liều Mạng",
        "Hy sinh 50% HP tối đa để tăng Tấn công (ATK) thẳng lên tối đa +6 bậc (4× sát thương). Combo kinh điển với Sitrus Berry + Gluttony của Snorlax hoặc Aqua Jet."
    ),
    "bestow": (
        "Trao Tặng Vật Phẩm",
        "Chuyển vật phẩm đang cầm của người dùng sang mục tiêu nếu mục tiêu chưa cầm đồ. Dùng để chuyền đồ hồi máu cho đồng đội hoặc nhét vật phẩm gây bất lợi cho địch."
    ),
    "bide": (
        "Nhẫn Nhịn Phản Kích",
        "Ưu tiên (+1), đứng chịu đòn trong 2 lượt rồi tung ngược lại sát thương cố định bằng đúng 2 lần tổng sát thương đã hứng chịu (bỏ qua phòng thủ và khắc hệ)."
    ),
    "block": (
        "Chặn Đường Thoát",
        "Khóa cứng mục tiêu trên sân, không cho phép rút lui hay đổi Pokémon (trừ khi dùng chiêu Pivot như U-turn/Volt Switch hoặc là hệ Ghost)."
    ),
    "camouflage": (
        "Ngụy Trang Địa Hình",
        "Đổi hệ của người dùng theo địa hình trận đấu (Grass trên Grassy Terrain, Electric trên Electric Terrain, Psychic trên Psychic Terrain, Fairy trên Misty Terrain)."
    ),
    "captivate": (
        "Quyến Rũ Hạ Công",
        "Giảm 2 bậc Công Đặc Biệt (SpA) của toàn bộ đối thủ khác giới trên sân. Hữu ích trong 2v2 để vô hiệu hóa các Special Sweeper khác giới."
    ),
    "conversion": (
        "Biến Đổi Hệ Chiêu",
        "Đổi hệ của người dùng sang trùng với hệ của chiêu thức đầu tiên trong bộ chiêu. Chiêu độc quyền của dòng Porygon để lấy STAB hệ bất kỳ."
    ),
    "conversion-2": (
        "Biến Đổi Kháng Hệ",
        "Chuyển hệ người dùng sang một hệ ngẫu nhiên có khả năng kháng (0.5×) hoặc miễn nhiễm (0×) chiêu thức đối thủ vừa đánh trúng."
    ),
    "copycat": (
        "Bắt Chước Tức Thì",
        "Thi triển lại đúng chiêu thức gần nhất vừa được sử dụng trên sân bởi bất kỳ Pokémon nào. Có thể lạm dụng để đảo Trick Room hoặc sao chép đòn mạnh."
    ),
    "defense-curl": (
        "Cuộn Tròn Phòng Thủ",
        "Tăng 1 bậc Phòng thủ (DEF) bản thân, đồng thời nhân đôi sát thương cho Rollout và Ice Ball trong suốt thời gian ở trên sân."
    ),
    "disable": (
        "Phong Ấn Chiêu Thức",
        "Khóa chiêu thức gần nhất mục tiêu vừa dùng trong vài lượt. Cực mạnh để vô hiệu hóa kẻ địch đang đeo Choice Item (Choice Band/Specs/Scarf) buộc chúng phải dùng Struggle."
    ),
    "double-team": (
        "Phân Thân Ảo Ảnh",
        "Tăng 1 bậc Né tránh (Evasion) của bản thân. Khiến đối thủ rất khó đánh trúng ngoại trừ các chiêu chính xác tuyệt đối như Swift, Aura Sphere hay nội tại No Guard."
    ),
    "encore": (
        "Yêu Cầu Diễn Lại",
        "Ép mục tiêu lặp lại đúng chiêu cuối cùng vừa dùng trong 3 lượt (2–6 lượt ở hệ cũ). Vũ khí khắc chế tuyệt đỉnh trước các Pokémon dùng Protect, Setup hoặc hồi máu."
    ),
    "endeavor": (
        "Nỗ Lực Cân Bằng Máu",
        "Kéo HP hiện tại của mục tiêu tụt xuống bằng đúng HP hiện tại của người dùng (không tác dụng lên hệ Ghost). Cực nguy hiểm khi kết hợp Focus Sash và Quick Attack."
    ),
    "endure": (
        "Cắn Răng Chịu Đựng",
        "Ưu tiên rất cao (+4), đảm bảo người dùng sống sót với ít nhất 1 HP trong lượt đó. Dùng để kích hoạt quả Berry tăng chỉ số, Custap Berry hoặc đẩy tối đa sức mạnh Reversal/Flail."
    ),
    "flail": (
        "Vùng Vẫy Tuyệt Vọng",
        "Sức mạnh biến thiên từ 20 lên tối đa 200 khi HP người dùng càng gần 1 HP. Phối hợp hoàn hảo với Endure hoặc Focus Sash."
    ),
    "flash": (
        "Ánh Chớp Chói Mắt",
        "Giảm 1 bậc Độ chính xác của mục tiêu trong trận. Ngoài bản đồ được chuyển thành Kỹ năng Địa hình Đồng hành giúp soi sáng các hang động tối đen."
    ),
    "focus-energy": (
        "Tụ Khí Chí Mạng",
        "Tăng 2 bậc tỷ lệ chí mạng của người dùng. Khi đi cùng vật phẩm Scope Lens và nội tại Sniper (Kingdra), mọi đòn đánh đều 100% chí mạng và gây sát thương khủng khiếp."
    ),
    "follow-me": (
        "Thu Hút Hỏa Lực",
        "Ưu tiên (+2), ép toàn bộ chiêu đánh đơn của phe địch trong lượt đó chuyển hướng sang người dùng. Chiêu bảo kê quan trọng bậc nhất Đấu Đôi 2v2 của Clefairy/Clefable."
    ),
    "foresight": (
        "Nhãn Quang Xuyên Thấu",
        "Xóa bỏ mức tăng Né tránh của mục tiêu và cho phép đòn hệ Normal và Fighting đánh trúng Pokémon hệ Ghost."
    ),
    "glare": (
        "Ánh Nhìn Hóa Đá",
        "Gây Tê liệt (Paralysis) với độ chính xác 100% và đặc biệt tác dụng được lên cả Pokémon hệ Ground (khác với Thunder Wave). Chiêu kiểm soát cực quý của Arbok."
    ),
    "growl": (
        "Tiếng Gầm Đe Dọa",
        "Giảm 1 bậc Tấn công (ATK) của toàn bộ đối thủ trên sân. Hữu ích giai đoạn đầu trận để giảm áp lực từ kẻ địch vật lý."
    ),
    "growth": (
        "Sinh Trưởng Bùng Nổ",
        "Tăng +1 ATK và +1 SpA; đặc biệt tăng gấp đôi thành +2 ATK và +2 SpA dưới thời tiết Nắng Gắt (Harsh Sunlight). Chiêu tích lũy cốt lõi của Venusaur Sun Team."
    ),
    "guillotine": (
        "Máy Chém Tuyệt Mệnh",
        "Chiêu hạ gục 1 đòn (OHKO) với 30% chính xác (vô hiệu lên hệ Ghost, nội tại Sturdy hoặc mục tiêu cấp cao hơn). Chỉ hiệu quả khi kết hợp Lock-On/Mind Reader."
    ),
    "harden": (
        "Hóa Cứng Vỏ Giáp",
        "Tăng 1 bậc Phòng thủ (DEF) cho bản thân. Chiêu phòng ngự sơ cấp của Metapod, Kakuna, Onix và Staryu."
    ),
    "helping-hand": (
        "Bàn Tay Trợ Lực",
        "Ưu tiên tối đa (+5), khuếch đại sức mạnh chiêu thức kế tiếp của đồng minh trong lượt lên 1.5×. Cực kỳ mạnh trong 2v2 và Co-op Raid để dồn sát thương 1-shot Boss."
    ),
    "horn-drill": (
        "Mũi Khoan Tử Thần",
        "Chiêu hạ gục tức thì 1 đòn (OHKO) độ chính xác 30% (không trúng Ghost hoặc Sturdy). Đặc trưng của dòng Nidoking, Rhydon và Seaking."
    ),
    "howl": (
        "Tiếng Hú Cổ Vũ",
        "Tăng 1 bậc Tấn công (ATK) cho cả người dùng lẫn đồng minh đứng cạnh trong Đấu Đôi 2v2. Rất hiệu quả trong đội hình hai sát thủ vật lý."
    ),
    "laser-focus": (
        "Tập Trung Tuyệt Đối",
        "Đảm bảo đòn tấn công kế tiếp của người dùng ở lượt sau chắc chắn 100% là đòn Chí mạng (xuyên qua mức tăng Phòng thủ của đối thủ)."
    ),
    "leer": (
        "Lườm Phá Giáp",
        "Giảm 1 bậc Phòng thủ (DEF) của toàn bộ đối thủ trên sân. Đơn giản nhưng giúp tăng đáng kể sát thương vật lý toàn đội trong các trận 2v2 đầu game."
    ),
    "lock-on": (
        "Khóa Mục Tiêu",
        "Đảm bảo chiêu thức kế tiếp của người dùng ở lượt sau chắc chắn 100% trúng mục tiêu. Thường dùng làm bàn đạp cho Zap Cannon hoặc chiêu OHKO."
    ),
    "lovely-kiss": (
        "Nụ Hôn Mộng Mị",
        "Ru ngủ mục tiêu với độ chính xác 75% (cao hơn Hypnosis, không bị hệ Grass chặn như Sleep Powder). Chiêu độc quyền đầy khó chịu của Jynx."
    ),
    "lucky-chant": (
        "Khúc Cầu May",
        "Bảo vệ toàn đội phe mình miễn nhiễm với đòn Chí mạng (Critical Hit) trong 5 lượt. Hữu ích khi đối đầu các Boss có Super Luck hoặc Focus Energy."
    ),
    "me-first": (
        "Đoạt Thế Ra Tay Trước",
        "Nếu người dùng nhanh hơn và đối phương sắp tung chiêu gây sát thương, lập tức cướp và tung chính chiêu đó trước với sức mạnh tăng 1.5×."
    ),
    "mean-look": (
        "Ánh Mắt Giam Cầm",
        "Giữ chân mục tiêu trên sân không cho chạy trốn hoặc đổi ra. Rất hữu ích khi kết hợp Baton Pass, Perish Song hoặc săn bắt Pokémon huyền thoại hay bỏ chạy."
    ),
    "metronome": (
        "Vẫy Tay Biến Hóa",
        "Gọi ngẫu nhiên bất kỳ chiêu thức nào trong toàn bộ cơ sở dữ liệu trò chơi. Chiêu giải trí kinh điển của dòng Clefairy, Mew và Snorlax."
    ),
    "mimic": (
        "Bắt Chước Chiêu Thức",
        "Sao chép tạm thời chiêu thức cuối cùng mục tiêu vừa sử dụng cho đến khi người dùng rời sân."
    ),
    "mind-reader": (
        "Đọc Tâm Khóa Đòn",
        "Nhìn thấu chuyển động mục tiêu, đảm bảo đòn đánh kế tiếp ở lượt sau chắc chắn trúng 100% bất kể độ chính xác hay né tránh."
    ),
    "minimize": (
        "Thu Nhỏ Tàng Hình",
        "Tăng mạnh +2 bậc Né tránh cho bản thân, nhưng khiến bản thân nhận gấp đôi sát thương và không thể né từ các chiêu đè như Stomp, Body Slam, Heavy Slam."
    ),
    "morning-sun": (
        "Ánh Dương Hồi Sinh",
        "Hồi 50% HP tối đa trong thời tiết bình thường, tăng lên 66.7% dưới Nắng Gắt, nhưng giảm còn 25% dưới Mưa/Bão Cát/Bão Tuyết. Chủ lực hồi phục của Arcanine và Espeon."
    ),
    "natural-gift": (
        "Quà Tặng Tự Nhiên",
        "Tiêu thụ quả Berry đang cầm để tung đòn vật lý có Hệ và Sức mạnh (80–100) phụ thuộc vào loại Berry đó. Cho phép tạo đòn phủ hệ bất ngờ."
    ),
    "odor-sleuth": (
        "Đánh Hơi Phá Tàng Hình",
        "Xóa bỏ chỉ số Né tránh của mục tiêu và cho phép đòn Normal/Fighting đánh trúng hệ Ghost."
    ),
    "pain-split": (
        "Chia Đôi Đau Đớn",
        "Cộng HP hiện tại của cả hai bên rồi chia đều. Cực kỳ lợi hại cho Pokémon máu thấp (như Gengar, Weezing, Mimikyu) khi đối đầu tường máu khủng như Blissey hay Boss Raid."
    ),
    "perish-song": (
        "Khúc Ca Diệt Vong",
        "Mọi Pokémon nghe thấy trên sân sẽ tự động ngất sau 3 lượt nếu không đổi ra (miễn nhiễm với Soundproof). Vũ khí buộc Boss hoặc Pokémon Setup cuối trận phải rời sân."
    ),
    "play-nice": (
        "Làm Thân Hạ Giáp",
        "Giảm 1 bậc Tấn công (ATK) của mục tiêu và bỏ qua chỉ số chính xác/né tránh (xuyên cả Substitute)."
    ),
    "protect": (
        "Lá Chắn Bảo Hộ",
        "Ưu tiên rất cao (+4), chặn hoàn toàn mọi chiêu thức nhắm vào người dùng trong lượt (tỷ lệ thành công giảm nếu dùng liên tiếp). Chiêu số 1 trong Đấu Đôi 2v2 để né Fake Out, câu lượt thời tiết và bảo toàn máu."
    ),
    "psych-up": (
        "Sao Chép Khí Thế",
        "Xóa bỏ mức biến đổi chỉ số hiện tại của bản thân và sao chép toàn bộ mức tăng/giảm chỉ số từ mục tiêu (có thể chép từ chính đồng minh vừa Setup trong 2v2)."
    ),
    "recover": (
        "Tái Tạo Sinh Lực",
        "Hồi phục ngay lập tức 50% HP tối đa của bản thân. Chiêu hồi phục chuẩn mực cho Alakazam, Starmie và Porygon2."
    ),
    "recycle": (
        "Tái Chế Vật Phẩm",
        "Khôi phục lại vật phẩm tiêu hao cuối cùng (như Sitrus Berry hay Aguav Berry) mà người dùng đã sử dụng. Cực mạnh trên Snorlax Gluttony."
    ),
    "reflect-type": (
        "Phản Chiếu Nguyên Hệ",
        "Đổi hệ của người dùng thành giống hệt hệ của mục tiêu. Giúp Pokémon yếu phòng thủ (như Starmie, Mew) sao chép hệ kháng đòn của đối thủ."
    ),
    "refresh": (
        "Thanh Tẩy Trạng Thái",
        "Tự chữa khỏi ngay lập tức trạng thái Bỏng, Tê liệt hoặc Trúng độc cho bản thân. Hữu ích trên các Pokémon phòng thủ trụ sân lâu dài."
    ),
    "return": (
        "Báo Đáp Tình Thân",
        "Sức mạnh tăng theo độ thân thiết (Friendship) với Huấn luyện viên, đạt tối đa 102 ở mức thân thiết cao nhất. Đòn hệ Normal ổn định, mạnh mẽ và không có phản lực."
    ),
    "roar": (
        "Tiếng Gầm Xua Đuổi",
        "Ưu tiên rất thấp (-6), ép đối thủ phải đổi sang Pokémon ngẫu nhiên khác (kết thúc trận hoang dã). Phá nát mọi chiến thuật tích lũy chỉ số và kéo địch giẫm lên bẫy sân."
    ),
    "safeguard": (
        "Vòng Hộ Mệnh Tinh Khiết",
        "Bảo vệ toàn đội phe mình khỏi mọi trạng thái bất lợi (Bỏng, Độc, Tê liệt, Ngủ, Đóng băng) và Hỗn loạn trong 5 lượt."
    ),
    "scary-face": (
        "Gương Mặt Kinh Hãi",
        "Giảm mạnh 2 bậc Tốc độ (SPD) của mục tiêu với 100% chính xác. Công cụ kiểm soát tốc độ hiệu quả trong Đấu Đôi (thậm chí có thể dùng lên đồng minh để đánh trước trong Trick Room)."
    ),
    "screech": (
        "Tiếng Thét Chói Tai",
        "Giảm mạnh 2 bậc Phòng thủ (DEF) mục tiêu (85% chính xác). Vũ khí phá giáp cực mạnh trong Co-op Raid để cả nhóm 4 người dồn sát thương vật lý."
    ),
    "sharpen": (
        "Mài Sắc Góc Cạnh",
        "Tăng 1 bậc Tấn công (ATK) cho bản thân. Chiêu tăng lực sơ cấp đặc trưng của Porygon."
    ),
    "shell-smash": (
        "Đập Vỡ Vỏ Giáp",
        "Đánh đổi -1 DEF và -1 SpD để tăng bùng nổ +2 ATK, +2 SpA và +2 SPD chỉ trong 1 lượt. Chiêu Setup mạnh nhất game của Cloyster, Omastar và Blastoise."
    ),
    "sing": (
        "Khúc Hát Ru Ngủ",
        "Đưa mục tiêu vào giấc ngủ bằng sóng âm nhưng độ chính xác chỉ 55%. Chiêu đặc trưng cổ điển của Jigglypuff và Lapras."
    ),
    "slack-off": (
        "Lười Biếng Hồi Sức",
        "Hồi ngay 50% HP tối đa cho bản thân. Chiêu hồi phục trụ sân xuất sắc của Slowbro."
    ),
    "sleep-talk": (
        "Nói Mớ Phản Đòn",
        "Chỉ hoạt động khi đang Ngủ; chọn ngẫu nhiên 1 trong 3 chiêu còn lại để thi triển. Kết hợp hoàn hảo với Rest tạo thành bộ khung RestTalk bền bỉ."
    ),
    "smokescreen": (
        "Màn Khói Mù",
        "Giảm 1 bậc Độ chính xác của mục tiêu. Làm gián đoạn khả năng tấn công của đối thủ ở giai đoạn đầu trận."
    ),
    "soft-boiled": (
        "Trứng Lòng Đào Hồi Máu",
        "Hồi 50% HP tối đa trong trận và có thể chia sẻ HP cho đồng đội ngoài bản đồ. Chiêu hồi phục biểu tượng của Chansey và Blissey."
    ),
    "sonic-boom": (
        "Sóng Âm Siêu Thanh",
        "Luôn gây đúng 20 sát thương cố định (trừ hệ Ghost). Rất mạnh ở giai đoạn cấp 1–15 đầu game nhưng lỗi thời nhanh ở giai đoạn sau."
    ),
    "spit-up": (
        "Phun Xả Năng Lượng",
        "Xả toàn bộ điểm tích tụ Stockpile gây sức mạnh 100 / 200 / 300 tương ứng với 1 / 2 / 3 lần Stockpile, đồng thời xóa các bậc tăng giáp từ Stockpile."
    ),
    "splash": (
        "Vùng Vẫy Vô Hại",
        "Hoàn toàn không gây ra tác dụng hay sát thương nào. Chiêu thức biểu tượng hài hước của Magikarp trước khi tiến hóa thành Gyarados."
    ),
    "spotlight": (
        "Ánh Đèn Sân Khấu",
        "Ưu tiên (+3), chiếu đèn lên mục tiêu được chọn buộc mọi đối thủ của mục tiêu đó phải dồn chiêu đánh đơn vào nó trong lượt. Dùng trong 2v2 để ép địch đánh vào tường cứng hoặc kích hoạt nội tại hấp thụ."
    ),
    "stockpile": (
        "Tích Tụ Nội Lực",
        "Tích lũy năng lượng tối đa 3 lần, mỗi lần tăng +1 DEF và +1 SpD. Làm nền tảng để xả sát thương với Spit Up hoặc hồi đầy máu với Swallow."
    ),
    "substitute": (
        "Thế Thân Búp Bê",
        "Hy sinh 25% HP tối đa để tạo hình nhân đỡ đòn và chặn hoàn toàn trạng thái bất lợi (trừ chiêu âm thanh và nội tại Infiltrator). Cực kỳ chiến thuật để câu lượt và Setup an toàn."
    ),
    "super-fang": (
        "Siêu Nanh Cắt Đôi",
        "Cắt thẳng đúng 50% lượng HP hiện tại của mục tiêu (không bị ảnh hưởng bởi DEF/SpD, chỉ vô hiệu lên hệ Ghost). Rất hữu ích để bào máu nhanh tường phòng thủ hoặc Pokémon hoang dã khó bắt."
    ),
    "supersonic": (
        "Sóng Siêu Âm Gây Nhiễu",
        "Gây Hỗn loạn (Confusion) cho mục tiêu nhưng độ chính xác chỉ 55% và bị chặn bởi Soundproof."
    ),
    "swagger": (
        "Khiêu Khích Loạn Trí",
        "Tăng +2 ATK cho mục tiêu nhưng đồng thời gây Hỗn loạn. Có thể phối hợp với Foul Play để dùng chính lượng ATK bị tăng của địch đập ngược lại chúng."
    ),
    "swallow": (
        "Nuốt Trọn Hồi Sinh",
        "Tiêu thụ điểm Stockpile để hồi 25% / 50% / 100% HP tối đa tương ứng 1 / 2 / 3 tầng tích tụ."
    ),
    "sweet-scent": (
        "Hương Ngọt Giảm Né",
        "Giảm 1 bậc Né tránh của toàn bộ đối thủ trong trận (giảm 2 bậc ở thế hệ mới). Ngoài bản đồ giúp gọi Pokémon hoang dã xuất hiện ngay lập tức."
    ),
    "swords-dance": (
        "Kiếm Vũ Khai Lực",
        "Tăng mạnh +2 bậc Tấn công (ATK) cho bản thân. Chiêu Setup vật lý kinh điển bậc nhất game trên Scizor, Garchomp, Lucario, Sandslash và Pinsir."
    ),
    "tail-whip": (
        "Vẫy Đuôi Hạ Giáp",
        "Giảm 1 bậc Phòng thủ (DEF) của toàn bộ đối thủ trên sân. Chiêu hỗ trợ cơ bản ở cấp độ khởi đầu."
    ),
    "teeter-dance": (
        "Vũ Điệu Loạng Choạng",
        "Gây Hỗn loạn (Confusion) cho toàn bộ các Pokémon khác trên sân (kể cả đồng minh trong 2v2 nếu không có Own Tempo hoặc Safeguard)."
    ),
    "tickle": (
        "Cù Lét Phá Thế",
        "Giảm đồng thời 1 bậc Tấn công (ATK) và 1 bậc Phòng thủ (DEF) của mục tiêu với độ chính xác 100%."
    ),
    "transform": (
        "Biến Hình Nguyên Bản",
        "Biến thân thành bản sao giống hệt mục tiêu (sao chép chỉ số trừ HP, hệ, nội tại, mức tăng chỉ số và bộ chiêu với 5 PP mỗi chiêu). Độc quyền của Ditto và Mew."
    ),
    "trump-card": (
        "Quân Bài Tẩy",
        "Sức mạnh tăng dần khi PP còn lại giảm: 40 (5+ PP), 50 (4 PP), 60 (3 PP), 80 (2 PP), và bùng nổ 200 ở phát cuối cùng (1 PP), độ chính xác tuyệt đối."
    ),
    "whirlwind": (
        "Lốc Xoáy Thổi Bay",
        "Ưu tiên (-6), ép đối thủ rời sân và thay bằng Pokémon ngẫu nhiên (bỏ qua Soundproof khác với Roar). Khắc chế mạnh Setup và tối ưu sát thương bẫy sân."
    ),
    "wish": (
        "Điều Ước Hồi Phục",
        "Cuối lượt kế tiếp hồi lượng HP bằng 50% HP tối đa của người thi triển cho Pokémon đang đứng trên sân ở vị trí đó. Combo Wish + Protect trên Umbreon/Vaporeon/Blissey giúp hồi máu cho cả đồng đội."
    ),
    "work-up": (
        "Khởi Động Song Công",
        "Tăng đồng thời +1 ATK và +1 SpA cho bản thân. Thích hợp cho các Pokémon đánh hỗn hợp (Mixed Attacker) ở giai đoạn giữa game."
    ),
    "wring-out": (
        "Vắt Kiệt Sinh Lực",
        "Sức mạnh tăng theo tỷ lệ phần trăm HP còn lại của mục tiêu, tối đa 120–121 khi mục tiêu còn đầy máu. Dùng mở màn để đánh thủng mục tiêu đầy HP."
    ),
    "yawn": (
        "Ngáp Ngủ Lan Truyền",
        "Khiến mục tiêu rơi vào trạng thái Ngủ ở cuối lượt tiếp theo nếu không rút lui. Công cụ gây áp lực ép đổi Pokémon cực kỳ khó chịu của Snorlax, Slowbro và Vaporeon."
    ),

    # ==================== 2. FIRE (22) ====================
    "blast-burn": (
        "Hỏa Diễm Hủy Diệt",
        "Tuyệt kỹ tối thượng hệ Lửa dành riêng cho Starter tiến hóa cuối (Charizard); sức mạnh 150 khủng khiếp nhưng phải nghỉ lượt kế tiếp để hồi sức."
    ),
    "burn-up": (
        "Thiêu Rụi Nguyên Thân",
        "Gây sát thương cực lớn 130 với 100% chính xác nhưng xóa bỏ hệ Fire của người dùng cho đến khi rời sân (mất cả điểm yếu Nước/Đất/Đá). Rất thú vị trên Arcanine và Moltres."
    ),
    "overheat": (
        "Quá Nhiệt Bùng Nổ",
        "Xả hỏa lực cực đại 130 nhưng tự giảm 2 bậc SpA sau khi đánh. Cực mạnh theo lối đánh Hit-and-Run (đánh 1 phát rồi rút) hoặc kết hợp White Herb."
    ),
    "flare-blitz": (
        "Hỏa Xung Cảm Tử",
        "Đòn vật lý hệ Lửa mạnh nhất phổ thông (120), 10% gây Bỏng, tự giải Đóng băng cho người dùng và chịu phản lực 1/3 sát thương. Vũ khí chủ lực của Arcanine, Charizard vật lý và Flareon."
    ),
    "fire-blast": (
        "Đại Tự Bạo Hỏa",
        "Tung chữ Đại bốc cháy với sức mạnh 110 và 10% gây Bỏng, đổi lại độ chính xác 85% và 5 PP. Lựa chọn ưu tiên khi cần tối đa hóa sát thương dứt điểm thay vì Flamethrower."
    ),
    "inferno": (
        "Luyện Ngục Thiêu Đốt",
        "Sức mạnh 100 và chắc chắn 100% gây Bỏng nếu trúng, nhưng độ chính xác chỉ 50%. Cần phối hợp Gravity, Lock-On hoặc Blunder Policy để phát huy."
    ),
    "sacred-fire": (
        "Thánh Hỏa Bất Diệt",
        "Chiêu vật lý huyền thoại có 50% tỷ lệ gây Bỏng cực cao và tự rã băng cho người dùng. Vừa gây sát thương lớn vừa phế bỏ kẻ địch tấn công vật lý."
    ),
    "heat-wave": (
        "Sóng Nhiệt Bao Phủ",
        "Đánh lan toàn bộ kẻ địch trong Đấu Đôi 2v2 (không trúng đồng minh) với 10% tỷ lệ gây Bỏng. Chiêu chủ lực không thể thiếu của Charizard, Moltres và Ninetales trong đội hình Sun 2v2."
    ),
    "flamethrower": (
        "Phun Lửa Kinh Điển",
        "Tiêu chuẩn vàng hệ Lửa đặc biệt: sức mạnh 90, độ chính xác 100%, 15 PP và 10% gây Bỏng. Độ ổn định cao nhất cho cả cốt truyện lẫn đấu hạng."
    ),
    "blaze-kick": (
        "Liên Hoàn Hỏa Cước",
        "Cú đá rực lửa có tỷ lệ chí mạng cao hơn 1 bậc và 10% tỷ lệ gây Bỏng. Lựa chọn vật lý không phản lực tốt cho các võ sĩ như Hitmonlee."
    ),
    "lava-plume": (
        "Phun Trào Dung Nham",
        "Đánh lan toàn bộ các Pokémon khác trên sân (cả đồng minh) với tỷ lệ gây Bỏng lên tới 30%. Kết hợp hoàn hảo với đồng minh có Flash Fire (Arcanine, Flareon) trong 2v2."
    ),
    "fire-punch": (
        "Hỏa Quyền",
        "Cú đấm bọc lửa ổn định với 100% chính xác và 10% gây Bỏng. Phủ hệ cực tốt trên các đấu sĩ vật lý (Machamp, Electivire, Dragonite) và hưởng lợi từ Iron Fist."
    ),
    "mystical-fire": (
        "Ma Hỏa Trấn Áp",
        "Gây sát thương đặc biệt đồng thời chắc chắn 100% giảm 1 bậc Công Đặc Biệt (SpA) mục tiêu. Cực kỳ giá trị để khắc chế Special Sweeper và giảm sát thương Boss Raid phép."
    ),
    "flame-burst": (
        "Cầu Lửa Nổ Lan",
        "Phát nổ gây thêm 1/16 HP tối đa sát thương lan cho các đối thủ đứng cạnh mục tiêu trong 2v2 (phá Focus Sash và Multiscale hiệu quả)."
    ),
    "fire-fang": (
        "Nanh Lửa Xé Xác",
        "Cắn rực lửa với 10% gây Bỏng và 10% gây Choáng (Flinch). Đòn phủ hệ Lửa giá rẻ cho Garchomp, Tyranitar và Aerodactyl giai đoạn giữa game."
    ),
    "flame-wheel": (
        "Bánh Xe Lửa",
        "Lao tới trong vòng lửa với 10% gây Bỏng, đồng thời tự giải Đóng băng cho người dùng. Rất ổn định ở giai đoạn đầu hành trình cho Growlithe và Ponyta."
    ),
    "incinerate": (
        "Thiêu Hủy Quả Mọng",
        "Đánh toàn bộ kẻ địch trên sân và thiêu rụi quả Berry hoặc Gem mục tiêu đang cầm. Khắc chế trực tiếp các đội hình dựa vào Sitrus Berry hay Gluttony."
    ),
    "flame-charge": (
        "Xung Kích Tăng Tốc",
        "Gây sát thương vật lý đồng thời chắc chắn 100% tăng +1 bậc Tốc độ (SPD) cho bản thân. Giúp các Pokémon hỏa lực mạnh nhưng tốc độ trung bình lăn cầu tuyết."
    ),
    "ember": (
        "Tàn Lửa Sơ Cấp",
        "Đòn hệ Lửa khởi đầu với 25 PP, 100% chính xác và 10% gây Bỏng. Đồng hành cùng Charmander, Vulpix và Growlithe từ những cấp độ đầu tiên."
    ),
    "fire-spin": (
        "Vòng Xoáy Lửa Giam Cầm",
        "Giam mục tiêu trong lốc lửa 4–5 lượt (2–5 lượt ở cơ chế gốc), cấm rút lui và đốt thêm 1/8 HP tối đa mỗi lượt. Hữu ích để bắt chết tường phòng thủ."
    ),
    "sunny-day": (
        "Gọi Nắng Gắt",
        "Kích hoạt thời tiết Nắng Gắt trong 5 lượt (8 lượt với Heat Rock): tăng 1.5× sát thương Lửa, giảm 0.5× sát thương Nước, kích hoạt Chlorophyll/Solar Power và giúp Solar Beam không cần nạp."
    ),
    "will-o-wisp": (
        "Ma Trơi Thiêu Đốt",
        "Gây trạng thái Bỏng (Burn) trực tiếp, cắt giảm một nửa sát thương vật lý của đối phương và rút 1/16 HP mỗi lượt. Khắc tinh số 1 của mọi Physical Sweeper."
    ),

    # ==================== 3. WATER (28) ====================
    "hydro-cannon": (
        "Đại Pháo Thủy Lực",
        "Tuyệt kỹ tối thượng hệ Nước dành cho Starter tiến hóa cuối (Blastoise, Greninja); sức mạnh 150 cực lớn nhưng buộc nghỉ lượt kế tiếp để nạp lại."
    ),
    "wave-crash": (
        "Sóng Thần Xung Kích",
        "Đòn vật lý hệ Nước uy lực tối đa (120), 100% chính xác nhưng chịu phản lực 1/3 sát thương gây ra. Vũ khí vật lý bùng nổ nhất dưới thời tiết Mưa."
    ),
    "hydro-pump": (
        "Thủy Pháo Áp Suất",
        "Bắn cột nước áp suất cực cao (110 sức mạnh) nhưng chỉ đạt 80% chính xác và 5 PP. Thường dùng trên các Special Sweeper cần ngưỡng sát thương OHKO như Greninja, Starmie, Kingdra."
    ),
    "crabhammer": (
        "Càng Cua Nghiền Nát",
        "Đòn vật lý đặc trưng của dòng Krabby/Kingler với sức mạnh 100 và tăng 1 bậc tỷ lệ chí mạng. Khi đi cùng Sheer Force hoặc dưới Mưa đạt sát thương hủy diệt."
    ),
    "aqua-tail": (
        "Đuôi Sóng Quật Mạnh",
        "Quật đuôi bọc nước gây 90 sát thương vật lý với 90% độ chính xác. Phổ biến trên Gyarados và Golduck trước khi có Liquidation hoặc Waterfall."
    ),
    "muddy-water": (
        "Nước Đục Dâng Trào",
        "Đánh toàn bộ kẻ địch trong Đấu Đôi 2v2 (an toàn cho đồng minh, khác với Surf) kèm 30% cơ hội giảm 1 bậc Độ chính xác đối phương."
    ),
    "surf": (
        "Lướt Sóng Thần",
        "Đòn đặc biệt chủ lực hệ Nước (90 sức mạnh, 100% chính xác, đánh lan toàn bộ Pokémon khác và gây x2 sát thương mục tiêu đang Dive). Ngoài bản đồ là Kỹ năng Địa hình vượt biển."
    ),
    "liquidation": (
        "Thủy Kiếm Phá Giáp",
        "Đòn vật lý hệ Nước hàng đầu: sức mạnh 85, 100% chính xác và 20% tỷ lệ giảm 1 bậc Phòng thủ (DEF). Cực mạnh trên Kabutops, Poliwrath, Kingler và Cloyster."
    ),
    "dive": (
        "Lặn Sâu Tập Kích",
        "Lượt 1 lặn xuống nước né hầu hết chiêu thức (trừ Surf, Whirlpool), lượt 2 trồi lên tấn công. Ngoài bản đồ mở khóa Kỹ năng Địa hình khám phá đáy biển."
    ),
    "scald": (
        "Nước Sôi Phỏng Rát",
        "Đòn hệ Nước đáng sợ nhất đấu hạng: 80 sức mạnh, 100% chính xác, tự giải Đóng băng và 30% tỷ lệ gây Bỏng! Hoàn hảo cho tường phòng thủ như Slowbro, Vaporeon, Tentacruel và Politoed."
    ),
    "waterfall": (
        "Vượt Thác Nghiền Ép",
        "Đòn vật lý tin cậy (80 sức mạnh, 100% chính xác) kèm 20% tỷ lệ gây Choáng (Flinch). Rất lợi hại trên Gyarados hoặc Swift Swim Sweeper, ngoài map dùng để leo thác nước."
    ),
    "razor-shell": (
        "Vỏ Sò Sắc Lẹm",
        "Đòn chém hệ Nước có tới 50% tỷ lệ giảm 1 bậc Phòng thủ (DEF). Hưởng lợi thêm 50% sức mạnh từ nội tại Sharpness và tạo đột phá trước tường vật lý."
    ),
    "brine": (
        "Nước Muối Xát Vết Thương",
        "Nhân đôi sức mạnh từ 65 lên 130 khi mục tiêu còn từ 50% HP tối đa trở xuống. Tuyệt vời để kết liễu các Boss Raid khi thanh máu xuống nửa dưới."
    ),
    "bubble-beam": (
        "Tia Bong Bóng",
        "Bắn chuỗi bong bóng áp lực có 10% cơ hội giảm 1 bậc Tốc độ (SPD). Chiêu đặc biệt tin cậy giai đoạn đầu-giữa game và là đòn biểu tượng của Gym Misty."
    ),
    "flip-turn": (
        "Lộn Sóng Xoay Vòng",
        "Gây sát thương vật lý hệ Nước rồi tự động đổi người dùng ra sân ngay lập tức. Chiêu Pivot cốt lõi giúp Rain Team và các tường phòng thủ giữ thế chủ động tuyệt đối."
    ),
    "water-pulse": (
        "Sóng Xung Kích Nước",
        "Gây sát thương đặc biệt kèm 20% cơ hội gây Hỗn loạn (Confusion). Thích hợp cho giai đoạn đầu hành trình và hưởng lợi từ nội tại Technician (nâng sức mạnh lên 90)."
    ),
    "aqua-jet": (
        "Thủy Tiễn Ưu Tiên",
        "Đòn ưu tiên (+1) hệ Nước giúp kết liễu mục tiêu thấp máu và khắc chế các Pokémon tốc độ cao. Mạnh lên đáng kể dưới thời tiết Mưa (1.5×) và khi có STAB."
    ),
    "bubble": (
        "Bong Bóng Phủ Sân",
        "Đánh toàn bộ kẻ địch ở cấp thấp kèm 10% cơ hội giảm 1 bậc Tốc độ (SPD). Chiêu khởi đầu tiện lợi của Squirtle, Poliwag và Horsea."
    ),
    "water-gun": (
        "Súng Nước Sơ Cấp",
        "Chiêu hệ Nước khởi đầu kinh điển, 100% chính xác và 25 PP dồi dào để vượt qua Gym 1 hệ Đá dễ dàng."
    ),
    "clamp": (
        "Kẹp Vỏ Khóa Chân",
        "Giam chặt đối phương 4–5 lượt (2–5 lượt cơ bản) không cho rút lui và gây sát thương bào mòn cuối mỗi lượt. Đòn đặc trưng của dòng Shellder/Cloyster."
    ),
    "whirlpool": (
        "Xoáy Nước Ngầm",
        "Trói mục tiêu trong xoáy nước không cho chạy thoát, bào mòn HP cuối lượt và gây sát thương gấp đôi mục tiêu đang dùng Dive."
    ),
    "water-shuriken": (
        "Phi Tiêu Thủy Ảnh",
        "Chiêu đặc biệt ưu tiên (+1) phóng 2 đến 5 phi tiêu nước liên tiếp trong 1 lượt (phá Focus Sash và Disguise). Tuyệt kỹ đặc trưng thương hiệu của Greninja."
    ),
    "aqua-ring": (
        "Vòng Nước Dưỡng Sinh",
        "Bao bọc người dùng bằng màng nước giúp tự hồi 1/16 HP tối đa sau mỗi lượt (có thể chuyển giao qua Baton Pass). Phối hợp tốt với Leftovers trên Vaporeon."
    ),
    "life-dew": (
        "Giọt Sương Sinh Mệnh",
        "Hồi ngay 25% HP tối đa cho cả bản thân và đồng minh trên sân trong Đấu Đôi 2v2 hoặc Co-op Raid. Chiêu hỗ trợ hồi phục tập thể cực quý của Blissey, Clefable và Lapras."
    ),
    "rain-dance": (
        "Vũ Điệu Cầu Mưa",
        "Gọi thời tiết Mưa Rào trong 5 lượt (8 lượt với Damp Rock): tăng 1.5× sát thương Nước, giảm 0.5× sát thương Lửa, giúp Thunder & Hurricane 100% trúng và kích hoạt Swift Swim/Rain Dish/Hydration."
    ),
    "soak": (
        "Tẩm Ướt Đổi Hệ",
        "Đổi hệ mục tiêu thành thuần hệ Water (xóa STAB gốc và xóa miễn nhiễm Điện/Cỏ/Độc của hệ Steel/Ground/Ghost). Cho phép đồng minh dùng Electric/Grass đánh x2 hoặc Toxic lên hệ Steel!"
    ),
    "water-sport": (
        "Vui Đùa Tưới Nước",
        "Giảm một nửa sức mạnh của mọi chiêu hệ Fire trên toàn sân trong 5 lượt. Hỗ trợ phòng thủ giai đoạn sớm cho đội hình dễ bị khắc bởi Lửa."
    ),
    "withdraw": (
        "Rút Vào Mai Cứng",
        "Tăng 1 bậc Phòng thủ (DEF) cho bản thân với 40 PP dư dả. Chiêu phòng thủ đặc trưng của dòng Squirtle, Shellder và Omanyte."
    ),

    # ==================== 4. GRASS (29) ====================
    "frenzy-plant": (
        "Rừng Gai Cuồng Nộ",
        "Tuyệt kỹ tối thượng hệ Cỏ dành riêng cho Starter tiến hóa cuối (Venusaur); sức mạnh 150 cực lớn nhưng buộc nghỉ lượt sau để hồi sức."
    ),
    "leaf-storm": (
        "Bão Lá Chém Xé",
        "Xả hỏa lực đặc biệt 130 cực mạnh nhưng tự giảm 2 bậc SpA sau khi tung đòn. Tuyệt vời cho lối đánh áp lực đổi người nhanh hoặc kết hợp White Herb."
    ),
    "petal-dance": (
        "Vũ Điệu Cánh Hoa",
        "Tấn công đặc biệt 120 liên tục trong 2–3 lượt rồi khiến người dùng bị Hỗn loạn. Chiêu đặc trưng mạnh mẽ của Venusaur, Vileplume và Bellossom."
    ),
    "power-whip": (
        "Roi Dây Uy Lực",
        "Quất roi dây leo gây 120 sát thương vật lý không phản lực (đổi lại 85% chính xác). Đòn vật lý hệ Cỏ mạnh nhất của Tangrowth, Victreebel và Venusaur vật lý."
    ),
    "solar-beam": (
        "Tia Năng Lượng Mặt Trời",
        "Sức mạnh 120, bình thường cần 1 lượt nạp nắng trước khi bắn, nhưng dưới Nắng Gắt (Drought/Sunny Day) bắn ngay lập tức trong 1 lượt! Sức mạnh giảm một nửa dưới Mưa/Bão Cát/Tuyết."
    ),
    "wood-hammer": (
        "Búa Cổ Thụ",
        "Đập mạnh gây 120 sát thương vật lý (100% chính xác) và nhận phản lực 1/3 sát thương. Cực mạnh trên Exeggutor hoặc kết hợp hồi phục synthesis/regenerator."
    ),
    "energy-ball": (
        "Cầu Năng Lượng Cỏ",
        "Tiêu chuẩn vàng hệ Cỏ đặc biệt: 90 sức mạnh, 100% chính xác và 10% cơ hội giảm 1 bậc Phòng thủ Đặc biệt (SpD). Phổ biến rộng rãi cho cả Pokémon hệ Cỏ lẫn phủ hệ."
    ),
    "leaf-blade": (
        "Lưỡi Kiếm Lá Sắc",
        "Đòn chém vật lý tinh nhuệ: 90 sức mạnh, 100% chính xác và tăng 1 bậc tỷ lệ chí mạng. Chủ lực tuyệt đỉnh của Leafeon, Victreebel và hưởng lợi từ nội tại Sharpness."
    ),
    "petal-blizzard": (
        "Bão Cánh Hoa Lan",
        "Đánh lan vật lý (90 sức mạnh) toàn bộ các Pokémon khác trên sân. Trong 2v2 cần cẩn trọng đồng minh (hoặc ghép đồng minh hệ Cỏ/Lửa/Bay/Telepathy)."
    ),
    "seed-bomb": (
        "Bom Hạt Giống",
        "Đòn vật lý hệ Cỏ an toàn (80 sức mạnh, 100% chính xác, không tiếp xúc nên né được Rough Skin/Flame Body/Static). Rất tin cậy trên Tangrowth và Exeggutor."
    ),
    "giga-drain": (
        "Hút Cạn Sinh Lực",
        "Gây 75 sát thương đặc biệt và hút lại 50% sát thương gây ra để hồi HP. Vũ khí vừa công vừa thủ không thể thiếu của Venusaur, Vileplume, Tangrowth và Butterfree."
    ),
    "leaf-tornado": (
        "Lốc Xoáy Lá",
        "Tấn công đặc biệt kèm tỷ lệ rất cao (50%) giảm 1 bậc Độ chính xác mục tiêu. Tạo lợi thế gây ức chế trong các trận đấu kéo dài."
    ),
    "magical-leaf": (
        "Lá Phép Truy Đuổi",
        "Phóng lá phát sáng luôn trúng 100% (bỏ qua né tránh). Hưởng lợi từ Technician (+50% lên 90) và khắc chế kẻ địch dùng Double Team/Minimize."
    ),
    "razor-leaf": (
        "Lá Dao Cắt Gió",
        "Đánh toàn bộ kẻ địch trên sân với tỷ lệ chí mạng tăng 1 bậc. Chiêu thương hiệu giai đoạn đầu-giữa game của dòng Bulbasaur và Bellsprout."
    ),
    "vine-whip": (
        "Roi Dây Sơ Cấp",
        "Đòn vật lý khởi đầu 25 PP, 100% chính xác của dòng Bulbasaur và Bellsprout để càn quét Gym 1 và Gym 2."
    ),
    "leafage": (
        "Mưa Lá Non",
        "Đòn vật lý hệ Cỏ khởi đầu với 40 PP cực lớn và 100% chính xác, rất phù hợp để cày cấp liên tục."
    ),
    "mega-drain": (
        "Đại Hút Sinh Lực",
        "Hồi HP bằng 50% sát thương đặc biệt gây ra. Phiên bản nâng cấp của Absorb và là bước đệm trước khi học Giga Drain."
    ),
    "bullet-seed": (
        "Liên Thanh Hạt Đạn",
        "Bắn 2 đến 5 hạt liên tiếp trong 1 lượt, xuyên Focus Sash và Substitute. Hưởng lợi cực mạnh từ Technician hoặc vật phẩm Loaded Dice."
    ),
    "absorb": (
        "Hút Sức Sơ Cấp",
        "Chiêu hút máu đầu tiên của hệ Cỏ (hồi 50% sát thương gây ra) với 25 PP dư dả."
    ),
    "aromatherapy": (
        "Hương Thơm Thanh Tẩy",
        "Chữa khỏi toàn bộ trạng thái bất lợi (Bỏng, Độc, Tê liệt, Ngủ, Đóng băng) cho cả đội hình 6 Pokémon (cả trong sân lẫn dự bị). Chiêu Cleric quý giá của Vileplume, Blissey và Clefable."
    ),
    "grass-whistle": (
        "Sáo Cỏ Ru Ngủ",
        "Ru ngủ mục tiêu bằng âm thanh (xuyên Substitute, không bị hệ Cỏ chặn nhưng bị Soundproof chặn), đổi lại độ chính xác chỉ 55%."
    ),
    "grassy-terrain": (
        "Địa Hình Thảo Nguyên",
        "Phủ cỏ toàn sân 5 lượt: hồi 1/16 HP cuối mỗi lượt cho Pokémon chạm đất, tăng sức mạnh chiêu hệ Cỏ (1.5× theo JSON gốc / 1.3× hiện đại) và giảm một nửa sát thương Earthquake/Bulldoze/Magnitude."
    ),
    "ingrain": (
        "Bám Rễ Dưỡng Thân",
        "Bám rễ hồi 1/16 HP tối đa mỗi lượt và chống bị thổi bay (Roar/Whirlwind), nhưng đánh đổi bằng việc người dùng không thể đổi ra sân."
    ),
    "leech-seed": (
        "Hạt Ký Sinh",
        "Gieo hạt hút 1/8 HP tối đa mục tiêu cuối mỗi lượt để hồi cho phe mình (vô hiệu lên hệ Grass). Vũ khí bào mòn siêu khó chịu của Venusaur, Tangrowth và Exeggutor."
    ),
    "sleep-powder": (
        "Phấn Ngủ Mê",
        "Ru ngủ đối thủ với 75% chính xác (vô hiệu lên hệ Grass và Overcoat). Cực kỳ lợi hại khi tăng lên 97.5% chính xác nhờ nội tại Compound Eyes của Butterfree."
    ),
    "spore": (
        "Bào Tử Ru Ngủ Tuyệt Đối",
        "Chiêu ru ngủ mạnh nhất game với độ chính xác 100% (chỉ bị hệ Grass, Safety Goggles hoặc Overcoat chặn). Độc quyền trong Roster 181 của dòng Paras/Parasect."
    ),
    "stun-spore": (
        "Phấn Tê Liệt",
        "Gây Tê liệt cho mục tiêu (75% chính xác), đặc biệt đánh trúng được cả hệ Ground (khác với Thunder Wave) nhưng bị hệ Grass/Electric miễn nhiễm."
    ),
    "synthesis": (
        "Quang Hợp Hồi Phục",
        "Hồi 50% HP tối đa ở thời tiết thường, tăng lên 66.7% dưới Nắng Gắt và giảm còn 25% dưới Mưa/Bão Cát/Tuyết. Rất ăn khớp với Sun Team."
    ),
    "worry-seed": (
        "Hạt Lo Âu Đổi Nội Tại",
        "Biến nội tại mục tiêu thành Insomnia (xóa bỏ các nội tại nguy hiểm như Multiscale, Regenerator, Magic Guard, Unaware và phá giấc ngủ Rest)."
    ),

    # ==================== 5. ELECTRIC (23) ====================
    "volt-tackle": (
        "Xung Điện Liều Mình",
        "Chiêu vật lý độc quyền dòng Pikachu/Raichu với sức mạnh 120, 10% gây Tê liệt và chịu 1/3 sát thương phản lực. Cực mạnh khi Pikachu cầm Light Ball."
    ),
    "zap-cannon": (
        "Pháo Điện Từ Hủy Diệt",
        "Sức mạnh 120 và chắc chắn 100% gây Tê liệt nếu trúng, nhưng độ chính xác chỉ 50%. Phối hợp hoàn hảo với Lock-On (Magnezone, Porygon-Z) hoặc Gravity."
    ),
    "thunder": (
        "Thiên Lôi Giáng Thế",
        "Sấm sét uy lực 110 kèm 30% gây Tê liệt (độ chính xác gốc 70%, tăng lên 100% không thể trượt dưới thời tiết Mưa và đánh trúng mục tiêu đang Fly/Bounce). Hạt nhân của Zapdos trong Rain Team."
    ),
    "thunderbolt": (
        "Mười Vạn Vôn",
        "Tiêu chuẩn vàng hệ Điện: 90 sức mạnh, 100% chính xác, 15 PP và 10% gây Tê liệt. Đòn đặc biệt chủ lực của Raichu, Jolteon, Zapdos, Magnezone và Starmie."
    ),
    "wild-charge": (
        "Điện Tích Cuồng Bạo",
        "Đòn vật lý hệ Điện mạnh và ổn định (90 sức mạnh, 100% chính xác), tự chịu 1/4 sát thương phản lực. Lựa chọn chính của Electivire và Arcanine phủ hệ."
    ),
    "discharge": (
        "Phóng Điện Toàn Sân",
        "Đánh lan toàn bộ các Pokémon khác trên sân với tỷ lệ gây Tê liệt tới 30%. Trong 2v2 phối hợp hoàn hảo với đồng minh hệ Ground (Garchomp) hoặc nội tại Lightning Rod / Motor Drive / Volt Absorb."
    ),
    "thunder-punch": (
        "Lôi Quyền",
        "Cú đấm điện ổn định (75 sức mạnh, 100% chính xác, 10% gây Tê liệt, không phản lực). Hưởng lợi từ Iron Fist và là đòn phủ hệ ưa thích của Machamp, Dragonite, Metagross."
    ),
    "rising-voltage": (
        "Điện Áp Dâng Trào",
        "Sức mạnh gốc 70 nhưng nhân đôi lên 140 khi mục tiêu chạm đất trong Electric Terrain (cộng thêm hệ số sân điện thành sát thương khủng khiếp!)."
    ),
    "volt-switch": (
        "Chuyển Mạch Cao Thế",
        "Gây 70 sát thương đặc biệt rồi lập tức đổi người dùng ra sân (chú ý bị hệ Ground chặn không cho đổi). Chiêu Pivot cốt lõi của Jolteon, Zapdos, Electrode và Magnezone."
    ),
    "spark": (
        "Tia Lửa Điện",
        "Đòn vật lý tiếp xúc 65 sức mạnh kèm 30% tỷ lệ gây Tê liệt. Lựa chọn tốt giai đoạn giữa game cho Pikachu và Magnemite."
    ),
    "thunder-fang": (
        "Nanh Sét Xé Gió",
        "Cắn phóng điện kèm 10% gây Tê liệt và 10% gây Choáng (Flinch). Đòn phủ hệ Điện hữu dụng cho các Pokémon hệ Rồng/Bóng tối/Lửa."
    ),
    "shock-wave": (
        "Sóng Điện Chuẩn Xác",
        "Phóng sóng điện luôn đánh trúng 100% (bỏ qua né tránh). Hưởng lợi từ Technician và hữu ích ở giai đoạn đầu-giữa game."
    ),
    "charge-beam": (
        "Tia Tích Điện",
        "Gây 50 sát thương đặc biệt với 70% tỷ lệ tự tăng +1 bậc Công Đặc Biệt (SpA). Vừa kết liễu địch ít máu vừa tích lũy sức mạnh phép."
    ),
    "thunder-shock": (
        "Giật Điện Sơ Cấp",
        "Đòn hệ Điện khởi đầu kinh điển với 30 PP và 10% gây Tê liệt trên Pikachu, Magnemite và Voltorb."
    ),
    "nuzzle": (
        "Cọ Má Tê Liệt",
        "Gây 20 sát thương vật lý kèm chắc chắn 100% gây Tê liệt mục tiêu (xuyên Taunt và phá Focus Sash!). Vũ khí hỗ trợ tuyệt đỉnh của Pikachu/Raichu."
    ),
    "charge": (
        "Nạp Điện Cường Hóa",
        "Tăng +1 bậc Phòng thủ Đặc biệt (SpD) và nhân đôi sức mạnh chiêu hệ Electric kế tiếp của người dùng."
    ),
    "eerie-impulse": (
        "Xung Điện Quái Dị",
        "Giảm mạnh 2 bậc Công Đặc Biệt (SpA) của mục tiêu với độ chính xác 100%. Khắc chế tuyệt đối các Boss phép và Special Sweeper trong 2v2/Raid."
    ),
    "electric-terrain": (
        "Địa Hình Điện Trường",
        "Phủ điện trường 5 lượt: ngăn toàn bộ Pokémon chạm đất bị Ngủ (khắc chế Spore/Sleep Powder), tăng sức mạnh chiêu hệ Electric (1.5× theo JSON gốc / 1.3× hiện đại) và kích hoạt Rising Voltage."
    ),
    "electro-ball": (
        "Quả Cầu Tốc Điện",
        "Sức mạnh dao động từ 40 đến tối đa 150 dựa trên tỷ lệ Tốc độ giữa người dùng và mục tiêu (đạt 150 nếu người dùng nhanh gấp 4 lần đối thủ). Rất hợp với Electrode (SPD 150) và Jolteon (SPD 130)."
    ),
    "ion-deluge": (
        "Mưa Ion Chuyển Hệ",
        "Ưu tiên (+1), biến toàn bộ chiêu hệ Normal tung ra trong lượt thành hệ Electric. Phối hợp để kích hoạt Lightning Rod, Motor Drive hoặc Volt Absorb."
    ),
    "magnet-rise": (
        "Từ Trường Bay Lơ Lửng",
        "Giúp người dùng miễn nhiễm hoàn toàn với chiêu thức và bẫy hệ Ground trong 5 lượt. Cực kỳ quý giá trên Magnezone (vốn yếu x4 hệ Ground)."
    ),
    "magnetic-flux": (
        "Cộng Hưởng Từ Thông",
        "Tăng +1 DEF và +1 SpD cho mọi đồng minh trên sân sở hữu nội tại Plus hoặc Minus."
    ),
    "thunder-wave": (
        "Sóng Điện Tê Liệt",
        "Gây Tê liệt trực tiếp (90% chính xác, không tác dụng lên hệ Ground và Electric), giảm một nửa Tốc độ mục tiêu và 25% khiến chúng mất lượt. Chiêu kiểm soát tốc độ quốc dân."
    ),

    # ==================== 6. ICE (20) ====================
    "blizzard": (
        "Bão Tuyết Cuồng Phong",
        "Đánh toàn bộ kẻ địch trong 2v2 với sức mạnh 110 và 10% gây Đóng băng. Độ chính xác gốc 70% nhưng tăng thành 100% không bao giờ trượt dưới thời tiết Hail/Snowscape!"
    ),
    "ice-beam": (
        "Tia Băng Kinh Điển",
        "Đòn hệ Băng đặc biệt phổ biến và toàn diện bậc nhất: 90 sức mạnh, 100% chính xác, 10% gây Đóng băng. Sát thủ chuyên săn Rồng (Garchomp, Dragonite) và hệ Đất/Bay."
    ),
    "icicle-crash": (
        "Băng Trụ Nghiền Nát",
        "Đòn vật lý hệ Băng hàng đầu (85 sức mạnh, 90% chính xác) kèm 30% cơ hội gây Choáng (Flinch). Vừa sát thương cao vừa tạo áp lực khống chế."
    ),
    "ice-punch": (
        "Băng Quyền",
        "Cú đấm băng tin cậy (75 sức mạnh, 100% chính xác, 10% gây Đóng băng). Hưởng lợi từ Iron Fist và là chiêu phủ hệ tiêu chuẩn cho Metagross, Lucario, Electivire và Poliwrath."
    ),
    "freeze-dry": (
        "Đông Khô Xuyên Hệ",
        "Chiêu đặc biệt độc đáo: gây sát thương siêu hiệu quả (x2) lên chính hệ Water (thành x4 lên Gyarados hệ Water/Flying và Kingdra hệ Water/Dragon!) kèm 10% gây Đóng băng. Vũ khí trứ danh của Lapras và Glaceon."
    ),
    "aurora-beam": (
        "Tia Cực Quang",
        "Bắn tia sáng cầu vồng có 10% tỷ lệ giảm 1 bậc Tấn công (ATK) mục tiêu. Chiêu hệ Băng giai đoạn giữa game trên Dewgong, Cloyster và Vaporeon."
    ),
    "ice-fang": (
        "Nanh Băng Giá",
        "Cắn buốt giá kèm 10% gây Đóng băng và 10% gây Choáng. Đòn phủ hệ vật lý phổ biến trên Gyarados, Aerodactyl và Tyranitar."
    ),
    "avalanche": (
        "Tuyết Lở Phản Công",
        "Ưu tiên thấp (-4), sức mạnh cơ bản 60 nhưng nhân đôi lên 120 nếu người dùng vừa nhận sát thương trong cùng lượt. Phù hợp cho các tường trâu chậm như Lapras hoặc Rhyperior."
    ),
    "frost-breath": (
        "Hơi Thở Băng Giá",
        "Luôn 100% gây đòn Chí mạng (xuyên qua các bậc tăng SpD của đối thủ và màn chắn Light Screen). Sát thương thực tế tương đương 90 sức mạnh, dùng để kích hoạt Anger Point trên đồng minh trong 2v2!"
    ),
    "icy-wind": (
        "Gió Băng Trì Hoãn",
        "Đánh toàn bộ kẻ địch trong 2v2 và chắc chắn 100% giảm 1 bậc Tốc độ (SPD) của chúng. Chiêu kiểm soát tốc độ hạng S trong Đấu Đôi (vừa phá Focus Sash vừa làm chậm cả 2 địch)."
    ),
    "ice-shard": (
        "Mảnh Băng Ưu Tiên",
        "Đòn ưu tiên (+1) hệ Băng, độ chính xác 100% và 30 PP. Khắc tinh chí mạng để kết liễu các Rồng tốc độ cao như Dragonite, Garchomp và Dragapult trước khi chúng kịp ra tay."
    ),
    "powder-snow": (
        "Bụi Tuyết Sơ Cấp",
        "Đánh toàn bộ đối thủ ở giai đoạn đầu kèm 10% cơ hội Đóng băng."
    ),
    "icicle-spear": (
        "Loạt Giáo Băng",
        "Bắn 2 đến 5 mũi giáo băng liên tiếp (phá Focus Sash, Multiscale và Disguise). Kết hợp nội tại Skill Link của Cloyster luôn bắn đủ 5 phát đạt 125 sức mạnh STAB cực khủng!"
    ),
    "triple-axel": (
        "Tam Liên Đạp Băng",
        "Đá liên hoàn 3 nhịp tăng dần sức mạnh: 20 → 40 → 60 (tổng 120 nếu trúng cả 3 đòn, mỗi nhịp kiểm tra 90% chính xác độc lập). Vũ khí vật lý đỉnh cao phá vỡ Sash và tường hệ Rồng."
    ),
    "aurora-veil": (
        "Màn Cực Quang Hộ Mệnh",
        "Chỉ bật được khi đang có thời tiết Mưa Đá/Bão Tuyết (Hail/Snowscape); dựng đồng thời cả Reflect và Light Screen trong 5 lượt (8 lượt với Light Clay), giảm sát thương toàn đội cực mạnh!"
    ),
    "hail": (
        "Mưa Đá Cổ Điển",
        "Gọi bão mưa đá 5 lượt gây 1/16 HP sát thương cuối mỗi lượt cho Pokémon không phải hệ Ice, cho phép Blizzard trúng 100%, kích hoạt Ice Body/Snow Cloak và mở khóa Aurora Veil."
    ),
    "haze": (
        "Sương Mù Xóa Bỏ",
        "Đưa toàn bộ mức tăng/giảm chỉ số của MỌI Pokémon trên sân về 0 (xuyên qua Substitute). Chiêu khắc chế tuyệt đối các đội hình Setup như Shell Smash, Dragon Dance hay Belly Drum."
    ),
    "mist": (
        "Sương Bảo Hộ Chỉ Số",
        "Bảo vệ toàn đội phe mình khỏi bị đối phương hạ chỉ số trong 5 lượt (chặn Intimidate, Icy Wind, Snarl, Parting Shot)."
    ),
    "sheer-cold": (
        "Hàn Khí Tuyệt Mệnh",
        "Chiêu hạ gục 1 đòn (OHKO) độ chính xác 30% (vô hiệu lên hệ Ice, Sturdy hoặc mục tiêu cấp cao hơn). Đòn tối thượng mạo hiểm của Articuno và Lapras."
    ),
    "snowscape": (
        "Bão Tuyết Hiện Đại",
        "Gọi thời tiết Tuyết Rơi 5 lượt: tăng 1.5× chỉ số Phòng thủ (DEF) cho toàn bộ Pokémon hệ Ice (không gây sát thương lên đồng minh khác hệ), cho phép Blizzard trúng 100% và bật Aurora Veil."
    ),
}
