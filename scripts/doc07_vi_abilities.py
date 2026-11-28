# -*- coding: utf-8 -*-
"""Vietnamese names, battle effects, and overworld effects for ALL 127 Abilities in abilities_database.json."""

# Format: slug -> (vi_name, battle_effect_vi, overworld_effect_vi)
ABILITIES_VI = {
    "adaptability": (
        "Thích Nghi Tối Thượng",
        "Tăng hệ số thưởng sát thương cùng hệ (STAB) từ 1.5× lên 2.0×, biến mọi chiêu trùng hệ thành đòn công phá cực lớn.",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "aftermath": (
        "Hậu Chấn Tự Bạo",
        "Khi bị hạ gục bởi một chiêu tiếp xúc (Contact), gây sát thương phản lại bằng 1/4 HP tối đa của kẻ tấn công (bị Damp vô hiệu hóa).",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "analytic": (
        "Phân Tích Phản Kích",
        "Tăng sức mạnh chiêu thức lên 1.3× nếu người sở hữu hành động cuối cùng trong lượt (kể cả khi đối phương đổi Pokémon vào sân).",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "anger-point": (
        "Điểm Bùng Nộ",
        "Khi hứng phải một đòn Chí mạng (Critical Hit), lập tức tăng Tấn công (ATK) lên tối đa +6 bậc (4× sát thương). Cực mạnh khi tự kích hoạt bằng Frost Breath đồng minh trong 2v2!",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "anticipation": (
        "Linh Cảm Nguy Hiểm",
        "Khi ra sân, tự động cảnh báo cho Huấn luyện viên nếu đối thủ sở hữu chiêu khắc hệ (Super-Effective), chiêu OHKO hoặc Self-Destruct/Explosion.",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "arena-trap": (
        "Bẫy Đấu Trường",
        "Khóa chặt mọi đối thủ chạm đất không cho bỏ chạy hay đổi Pokémon (trừ hệ Flying, Levitate, hệ Ghost hoặc chiêu Pivot/Shed Shell).",
        "Tăng gấp đôi tỷ lệ chạm trán Pokémon hoang dã khi đứng đầu đội hình."
    ),
    "battle-armor": (
        "Giáp Chiến Bất Bại",
        "Miễn nhiễm hoàn toàn với đòn Chí mạng (Critical Hit), giúp phòng thủ cực ổn định trước đối thủ có Sniper/Super Luck.",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "big-pecks": (
        "Ngực Ưỡn Bất Khuất",
        "Ngăn không cho đối phương làm giảm chỉ số Phòng thủ (DEF) của người sở hữu (không chặn việc tự giảm DEF bởi Close Combat).",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "blaze": (
        "Bùng Cháy Tuyệt Đỉnh",
        "Khi HP còn từ 1/3 tối đa trở xuống, tăng sức mạnh toàn bộ chiêu thức hệ Fire lên 1.5×.",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "chlorophyll": (
        "Diệp Lục Tốc Hành",
        "Nhân đôi chỉ số Tốc độ (SPD ×2) khi trên sân đang có thời tiết Nắng Gắt (Drought / Sunny Day). Xương sống của mọi Sun Sweeper.",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "clear-body": (
        "Thân Thể Tinh Khiết",
        "Ngăn toàn bộ chiêu thức và nội tại của đối phương (như Intimidate, Icy Wind, Snarl, Parting Shot) làm giảm chỉ số của người sở hữu.",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "cloud-nine": (
        "Vô Hiệu Thời Tiết",
        "Tạm thời vô hiệu hóa toàn bộ hiệu ứng thời tiết (Mưa, Nắng, Bão Cát, Mưa Đá/Tuyết) khi đang đứng trên sân, dù thời tiết đó vẫn tồn tại.",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "competitive": (
        "Hiếu Thắng Phản Phép",
        "Mỗi khi bị đối phương làm giảm bất kỳ chỉ số nào (như Intimidate, Icy Wind, Snarl), lập tức tăng mạnh +2 bậc Công Đặc Biệt (SpA)!",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "compound-eyes": (
        "Mắt Kép Chuẩn Xác",
        "Tăng độ chính xác của toàn bộ chiêu thức lên 1.3× (biến Sleep Powder từ 75% thành 97.5% và Hurricane từ 70% thành 91%!).",
        "Khi đứng đầu đội hình, tăng tỷ lệ Pokémon hoang dã xuất hiện có mang theo vật phẩm cầm tay (Held Item)."
    ),
    "cursed-body": (
        "Thân Xác Nguyền Rủa",
        "Có 30% tỷ lệ kích hoạt Disable (phong ấn trong 4 lượt) lên chiêu thức đối thủ vừa đánh trúng người sở hữu.",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "cute-charm": (
        "Duyên Dáng Mê Hoặc",
        "Có 30% tỷ lệ gây trạng thái Say mê (Infatuation) lên đối thủ khác giới khi chúng đánh bằng chiêu tiếp xúc.",
        "Khi đứng đầu đội hình, tăng 66.7% tỷ lệ gặp Pokémon hoang dã khác giới tính."
    ),
    "damp": (
        "Ẩm Ướt Khắc Nổ",
        "Vô hiệu hóa hoàn toàn Explosion, Self-Destruct và nội tại Aftermath trên toàn sân khi người sở hữu đang chiến đấu.",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "defiant": (
        "Bất Khuất Phản Công",
        "Mỗi khi bị đối phương làm giảm bất kỳ chỉ số nào (đặc biệt là Intimidate hoặc Icy Wind trong 2v2), lập tức tăng mạnh +2 bậc Tấn công (ATK)!",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "disguise": (
        "Lớp Vỏ Hóa Trang",
        "Hấp thụ hoàn toàn sát thương của đòn đánh trực tiếp đầu tiên nhắm vào người sở hữu (lớp vỏ vỡ ra, mất 1/8 HP tối đa ở cơ chế hiện đại). Nội tại độc quyền giúp Mimikyu bật Swords Dance hoặc Trick Room gần như chắc chắn!",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "download": (
        "Tải Dữ Liệu Thích Ứng",
        "Khi vào sân, quét chỉ số phòng thủ đối phương: tăng +1 ATK nếu DEF địch thấp hơn SpD, hoặc tăng +1 SpA nếu SpD địch thấp hơn hoặc bằng DEF.",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "drizzle": (
        "Gọi Mưa Rào",
        "Tự động triệu hồi thời tiết Mưa Rào ngay khi vào sân (5 lượt tiêu chuẩn, 8 lượt với Damp Rock; vô hạn ở cơ chế cổ điển trong JSON). Hạt nhân số 1 của Rain Team.",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "drought": (
        "Gọi Nắng Hạn",
        "Tự động triệu hồi thời tiết Nắng Gắt ngay khi vào sân (5 lượt tiêu chuẩn, 8 lượt với Heat Rock; vô hạn ở cơ chế cổ điển trong JSON). Hạt nhân số 1 của Sun Team.",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "dry-skin": (
        "Da Khô Khát Nước",
        "Miễn nhiễm và hấp thụ chiêu hệ Water để hồi 1/4 HP tối đa; hồi 1/8 HP mỗi lượt dưới Mưa; nhưng chịu 1.25× sát thương từ hệ Fire và mất 1/8 HP mỗi lượt dưới Nắng Gắt.",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "early-bird": (
        "Dậy Sớm Tỉnh Táo",
        "Rút ngắn một nửa thời gian bị Ngủ (tỉnh dậy nhanh gấp đôi, giúp combo với Rest cực kỳ hiệu quả).",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "effect-spore": (
        "Bào Tử Phản Đòn",
        "Có tổng 30% tỷ lệ gây ngẫu nhiên Tê liệt, Trúng độc hoặc Ngủ lên đối thủ dùng chiêu tiếp xúc đánh vào người sở hữu (vô hiệu lên hệ Grass/Overcoat).",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "filter": (
        "Bộ Lọc Kháng Khắc",
        "Giảm 1/4 (25%) sát thương nhận vào từ mọi chiêu thức khắc hệ (Super-Effective), biến đòn x2 thành x1.5.",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "flame-body": (
        "Thân Nhiệt Rực Lửa",
        "Có 30% tỷ lệ gây trạng thái Bỏng (Burn) lên đối thủ khi chúng tấn công bằng chiêu tiếp xúc.",
        "Giảm một nửa số bước chân cần thiết để ấp nở Trứng Pokémon khi mang trong đội hình!"
    ),
    "flash-fire": (
        "Hấp Hỏa Cường Công",
        "Miễn nhiễm hoàn toàn chiêu thức hệ Fire; sau khi hấp thụ 1 đòn Lửa, sức mạnh các chiêu hệ Fire của bản thân tăng lên 1.5× cho đến khi rời sân.",
        "Tăng tỷ lệ chạm trán Pokémon hoang dã hệ Fire khi đứng đầu đội hình."
    ),
    "forewarn": (
        "Tiên Tri Đòn Mạnh",
        "Ngay khi bước vào sân, tự động tiết lộ chiêu thức có sức mạnh cơ bản cao nhất của đối thủ cho người chơi biết trước.",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "friend-guard": (
        "Hộ Vệ Đồng Minh",
        "Giảm toàn bộ sát thương trực tiếp mà đồng minh trên sân phải hứng chịu xuống còn 0.75× (giảm 25%). Nội tại hỗ trợ 2v2 & Raid hạng S của Clefairy (Eviolite)!",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "frisk": (
        "Soi Xét Vật Phẩm",
        "Ngay khi ra sân, tự động tiết lộ chính xác vật phẩm cầm tay (Held Item) của đối phương, giúp đọc vị Choice Item hay Focus Sash ngay lập tức.",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "gluttony": (
        "Háu Ăn Tức Thì",
        "Kích hoạt sớm các loại quả Berry hồi máu/tăng chỉ số (vốn cần ≤25% HP) ngay khi HP tụt xuống dưới 50% tối đa! Xương sống của Snorlax Belly Drum + Figy/Aguav Berry.",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "guts": (
        "Ý Chí Bất Khuất",
        "Khi đang dính trạng thái bất lợi (Bỏng, Độc, Tê liệt, Ngủ), tăng chỉ số Tấn công lên 1.5× và bỏ qua hiệu ứng giảm Công do Bỏng! Phối hợp hủy diệt với Flame Orb + Facade.",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "harvest": (
        "Thu Hoạch Vô Tận",
        "Cuối mỗi lượt có 50% tỷ lệ (và 100% dưới thời tiết Nắng Gắt!) tái tạo lại quả Berry vừa ăn. Tạo vòng lặp hồi máu vô hạn trên Exeggutor trong Sun Team.",
        "Tăng tỷ lệ chạm trán Pokémon hoang dã hệ Grass khi đứng đầu đội hình."
    ),
    "healer": (
        "Y Sĩ Trị Liệu",
        "Cuối mỗi lượt có 30% tỷ lệ tự động chữa khỏi mọi trạng thái bất lợi cho đồng minh đứng cạnh trong Đấu Đôi 2v2 và Co-op Raid.",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "hustle": (
        "Hăng Hái Liều Lĩnh",
        "Tăng sát thương toàn bộ chiêu Vật lý lên 1.5× nhưng giảm độ chính xác của chúng xuống còn 0.8× (không ảnh hưởng chiêu Đặc biệt hay chiêu luôn trúng như Aerial Ace).",
        "Khi đứng đầu đội hình, tăng 50% tỷ lệ Pokémon hoang dã xuất hiện ở mức cấp độ cao nhất của khu vực."
    ),
    "hydration": (
        "Thủy Liệu Thanh Tẩy",
        "Cuối mỗi lượt tự động chữa sạch mọi trạng thái bất lợi khi đang có thời tiết Mưa Rào. Cho phép dùng Rest hồi 100% HP rồi tỉnh dậy ngay cuối lượt trên Vaporeon/Lapras!",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "hyper-cutter": (
        "Siêu Càng Bất Khả Phá",
        "Ngăn đối phương làm giảm chỉ số Tấn công (ATK) bằng bất kỳ cách nào (kháng cứng Intimidate, Growl, Parting Shot, Breaking Swipe).",
        "Mở rộng phạm vi cắt bụi cỏ hoang dã ngoài bản đồ (và tăng hiệu quả Kỹ năng Địa hình Cut)."
    ),
    "ice-body": (
        "Thân Băng Tái Tạo",
        "Miễn nhiễm sát thương Mưa Đá và tự hồi 1/16 HP tối đa cuối mỗi lượt dưới thời tiết Mưa Đá/Bão Tuyết (Hail/Snowscape).",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "illuminate": (
        "Phát Sáng Dẫn Dụ",
        "Không có hiệu ứng trong trận ở cơ chế cổ điển (bảo vệ độ chính xác ở cơ chế mới).",
        "Tăng gấp đôi tỷ lệ chạm trán Pokémon hoang dã (rất hữu ích khi săn Pokémon hiếm hoặc cày EXP)."
    ),
    "immunity": (
        "Miễn Nhiễm Kịch Độc",
        "Miễn nhiễm hoàn toàn với trạng thái Trúng độc và Kịch độc (Toxic/Toxic Spikes). Bảo vệ Snorlax khỏi cách bào máu phổ biến nhất.",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "imposter": (
        "Kẻ Mạo Danh Tức Thì",
        "Tự động thi triển Transform ngay khoảnh khắc bước vào sân (sao chép chỉ số, hệ, nội tại, bậc tăng chỉ số và bộ chiêu của địch). Nội tại giúp Ditto cầm Choice Scarf đảo ngược mọi Sweeper!",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "infiltrator": (
        "Thâm Nhập Xuyên Khiên",
        "Mọi đòn tấn công và chiêu trạng thái xuyên qua hoàn toàn Reflect, Light Screen, Aurora Veil, Safeguard và Substitute của đối thủ! Vũ khí cực lợi hại của Dragapult và Crobat.",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "inner-focus": (
        "Tập Trung Nội Tâm",
        "Miễn nhiễm hoàn toàn với trạng thái Choáng (Flinch — khắc tinh của Fake Out và Rock Slide trong 2v2) đồng thời kháng Intimidate ở cơ chế hiện đại.",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "insomnia": (
        "Mất Ngủ Bất Diệt",
        "Miễn nhiễm hoàn toàn với trạng thái Ngủ (kháng Spore, Sleep Powder, Hypnosis, Yawn và khiến tự dùng Rest bị thất bại).",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "intimidate": (
        "Uy Hiếp Trấn Áp",
        "Ngay khi bước vào sân, giảm 1 bậc Tấn công (ATK) của toàn bộ đối thủ trên sân. Nội tại mạnh và phổ biến bậc nhất trong Đấu Đôi 2v2 (Arcanine, Gyarados, Tauros).",
        "Khi đứng đầu đội hình, giảm 50% tỷ lệ gặp Pokémon hoang dã cấp thấp hơn 5 cấp trở lên."
    ),
    "iron-fist": (
        "Thiết Quyền Đả Kích",
        "Tăng sức mạnh toàn bộ các chiêu thức dạng đấm (Fire/Ice/Thunder Punch, Drain Punch, Mach Punch, Bullet Punch, Meteor Mash, Focus Punch, Dynamic Punch) lên 1.2×.",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "justified": (
        "Chính Nghĩa Quật Khởi",
        "Mỗi khi trúng đòn sát thương hệ Dark, lập tức tăng +1 bậc Tấn công (ATK). Nền tảng của combo 2v2: dùng đồng minh đánh chiêu hệ Dark yếu (Brutal Swing/Snarl) vào Lucario hoặc Arcanine để kích công!",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "keen-eye": (
        "Mắt Đại Bàng Tinh Tường",
        "Ngăn độ chính xác bản thân bị giảm và bỏ qua các bậc tăng Né tránh của đối phương.",
        "Khi đứng đầu đội hình, giảm 50% tỷ lệ chạm trán Pokémon hoang dã cấp thấp hơn 5 cấp trở lên."
    ),
    "leaf-guard": (
        "Lá Chắn Thanh Sạch",
        "Miễn nhiễm toàn bộ trạng thái bất lợi (Bỏng, Độc, Tê liệt, Ngủ, Đóng băng) khi đang có thời tiết Nắng Gắt.",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "levitate": (
        "Lơ Lửng Không Trọng Lực",
        "Miễn nhiễm hoàn toàn với mọi chiêu sát thương hệ Ground (Earthquake, Earth Power) cùng bẫy Spikes/Toxic Spikes/Sticky Web và Arena Trap (trừ khi gặp Gravity hoặc Mold Breaker).",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "light-metal": (
        "Kim Loại Nhẹ Nhàng",
        "Giảm một nửa trọng lượng cơ thể của người sở hữu, qua đó giảm sát thương hứng chịu từ Low Kick và Grass Knot (nhưng làm yếu Heavy Slam của chính mình).",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "lightning-rod": (
        "Cột Thu Lôi Hấp Điện",
        "Hút toàn bộ chiêu hệ Electric đánh đơn trên sân về phía mình (bảo kê hoàn hảo cho đồng minh hệ Nước/Bay trong 2v2!), miễn nhiễm sát thương và tăng +1 bậc SpA!",
        "Tăng tỷ lệ chạm trán Pokémon hoang dã hệ Electric khi đứng đầu đội hình."
    ),
    "limber": (
        "Dẻo Dai Kháng Tê",
        "Miễn nhiễm hoàn toàn với trạng thái Tê liệt (Paralysis — kháng Thunder Wave, Glare, Nuzzle và Static).",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "liquid-ooze": (
        "Dịch Độc Phản Hấp",
        "Khiến mọi đối thủ dùng chiêu hút máu (Giga Drain, Drain Punch, Leech Life, Leech Seed) lên người sở hữu bị MẤT MÁU thay vì hồi máu đúng bằng lượng đáng lẽ được hồi!",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "magic-bounce": (
        "Gương Phép Phản Đòn",
        "Tự động phản ngược toàn bộ chiêu Trạng thái nhắm vào mình hoặc sân mình (Stealth Rock, Spikes, Toxic, Thunder Wave, Spore, Taunt, Roar!) trả về phía kẻ tung. Nội tại phòng thủ-phản công tuyệt đỉnh của Espeon!",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "magic-guard": (
        "Hộ Thuẫn Ma Pháp",
        "Miễn nhiễm hoàn toàn mọi sát thương gián tiếp không đến từ đòn đánh trực tiếp: bẫy sân Stealth Rock/Spikes, sát thương Bỏng/Độc, thời tiết Bão Cát/Mưa Đá, Leech Seed và cả sát thương tự rút của Life Orb! Biến Clefable và Alakazam thành quái vật bất trị.",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "magnet-pull": (
        "Nam Châm Khóa Thép",
        "Giữ chân mọi đối thủ hệ Steel không cho đổi ra hay chạy thoát. Biến Magnezone thành thợ săn chuyên tiêu diệt tường thép (Scizor, Steelix, Metagross).",
        "Tăng tỷ lệ chạm trán Pokémon hoang dã hệ Steel khi đứng đầu đội hình."
    ),
    "marvel-scale": (
        "Lân Giáp Kỳ Diệu",
        "Tăng chỉ số Phòng thủ (DEF) lên 1.5× khi người sở hữu đang dính trạng thái bất lợi (Bỏng, Độc, Tê liệt, Ngủ, Đóng băng).",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "mold-breaker": (
        "Phá Vỡ Khuôn Mẫu",
        "Mọi chiêu thức tung ra bỏ qua hoàn toàn nội tại phòng thủ của mục tiêu (đánh Earthquake xuyên Levitate, hạ gục xuyên Sturdy/Disguise/Multiscale, đặt bẫy xuyên Magic Bounce!).",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "motor-drive": (
        "Động Cơ Gia Tốc Điện",
        "Miễn nhiễm hoàn toàn chiêu thức hệ Electric và lập tức tăng +1 bậc Tốc độ (SPD). Nội tại độc quyền giúp Electivire chuyển phòng thủ thành phản công siêu tốc.",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "moxie": (
        "Ngạo Khí Lăn Cầu Tuyết",
        "Mỗi khi tự tay hạ gục một Pokémon đối phương (hoặc đồng minh trong 2v2!), lập tức tăng +1 bậc Tấn công (ATK). Biến Gyarados và Pinsir thành cỗ máy quét sạch đội hình.",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "multiscale": (
        "Đa Lân Giáp Huyền Thoại",
        "Giảm một nửa (50%) sát thương nhận vào khi HP người sở hữu đang ở mức đầy 100%! Nội tại giúp Dragonite sống sót trước cả Ice Beam x4 để bật Dragon Dance rồi hồi lại đầy máu bằng Roost.",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "natural-cure": (
        "Tự Nhiên Phục Hồi",
        "Tự động chữa sạch mọi trạng thái bất lợi (Bỏng, Độc, Tê liệt, Ngủ, Đóng băng) ngay khi đổi ra khỏi sân. Làm cho Blissey, Chansey và Starmie cực kỳ khó bị bào mòn.",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "neutralizing-gas": (
        "Khí Trung Hòa Nội Tại",
        "Vô hiệu hóa nội tại của TẤT CẢ các Pokémon khác trên sân chừng nào người sở hữu còn chiến đấu! Vũ khí khắc chế chiến thuật toàn diện của Weezing trong 2v2 (tắt Drizzle, Swift Swim, Intimidate, Multiscale, Disguise!).",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "no-guard": (
        "Vô Thủ Chuẩn Tuyệt Đối",
        "Đảm bảo mọi chiêu thức do người sở hữu tung ra VÀ mọi chiêu nhắm vào nó đều đạt 100% độ chính xác (kể cả trong lúc Fly/Dig/Dive). Biến Dynamic Punch (50%) và Stone Edge (80%) của Machamp thành đòn bách phát bách trúng!",
        "Tăng gấp đôi tỷ lệ chạm trán Pokémon hoang dã khi đứng đầu đội hình."
    ),
    "oblivious": (
        "Vô Tư Miễn Nhiễu",
        "Miễn nhiễm với Say mê (Infatuation), Captivate và ở cơ chế hiện đại miễn nhiễm cả Taunt lẫn Intimidate — giúp Slowbro bật Trick Room an toàn tuyệt đối!",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "overcoat": (
        "Áo Choàng Kháng Bụi",
        "Miễn nhiễm sát thương thời tiết (Bão Cát, Mưa Đá) và các chiêu dạng bột/bào tử (Spore, Sleep Powder, Stun Spore, Rage Powder).",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "overgrow": (
        "Mầm Xanh Bộc Phát",
        "Khi HP còn từ 1/3 tối đa trở xuống, tăng sức mạnh toàn bộ chiêu thức hệ Grass lên 1.5×.",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "own-tempo": (
        "Nhịp Độ Riêng Biệt",
        "Miễn nhiễm hoàn toàn với trạng thái Hỗn loạn (Confusion — bao gồm cả tự loạn trí sau Outrage/Petal Dance) và kháng Intimidate ở cơ chế hiện đại.",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "pickup": (
        "Nhặt Nhạnh Kho Báu",
        "Nhặt lại vật phẩm tiêu hao mà Pokémon khác trên sân vừa sử dụng ở cuối lượt nếu bản thân chưa cầm đồ.",
        "Sau mỗi trận thắng có 10% cơ hội tự động nhặt thêm vật phẩm quý (Rare Candy, Nugget, Ultra Ball, PP Up, Leftovers) tùy theo cấp độ Pokémon!"
    ),
    "pixilate": (
        "Tiên Hóa Âm Thanh",
        "Biến toàn bộ chiêu hệ Normal của người sở hữu thành hệ Fairy và tăng sức mạnh lên 1.3× (theo JSON gốc; 1.2× hiện đại). Biến Hyper Voice và Quick Attack của Sylveon thành đòn hệ Tiên STAB hủy diệt!",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "poison-point": (
        "Gai Độc Phản Đòn",
        "Có 30% tỷ lệ gây Trúng độc lên đối phương khi chúng đánh trúng bằng chiêu tiếp xúc.",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "poison-touch": (
        "Độc Thủ Tiếp Xúc",
        "Mọi chiêu tấn công tiếp xúc do người sở hữu tung ra đều có thêm 30% cơ hội gây Trúng độc mục tiêu (cộng dồn cơ hội với đòn có sẵn hiệu ứng độc).",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "pressure": (
        "Áp Lực Đốt PP",
        "Mọi chiêu thức của đối thủ nhắm vào người sở hữu đều bị tiêu hao gấp đôi PP (tốn 2 PP thay vì 1 PP), nhanh chóng đốt cạn các chiêu 5 PP mạnh như Fire Blast, Stone Edge, Close Combat.",
        "Khi đứng đầu đội hình, tăng 50% tỷ lệ Pokémon hoang dã xuất hiện ở cấp độ tối đa của khu vực."
    ),
    "protean": (
        "Biến Sắc Nguyên Hệ",
        "Lập tức chuyển hệ của người sở hữu trùng với hệ của chiêu thức chuẩn bị tung ra, đảm bảo MỌI chiêu đánh đều nhận 1.5× STAB và thay đổi bảng kháng hệ linh hoạt! Nội tại siêu cấp của Greninja.",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "quick-feet": (
        "Tốc Bộ Bất Chấp",
        "Tăng chỉ số Tốc độ lên 1.5× khi đang dính trạng thái bất lợi (và bỏ qua hiệu ứng giảm 50% Tốc độ do Tê liệt).",
        "Khi đứng đầu đội hình, giảm 50% tỷ lệ chạm trán Pokémon hoang dã."
    ),
    "rain-dish": (
        "Đón Mưa Hồi Sinh",
        "Tự động hồi 1/16 HP tối đa vào cuối mỗi lượt khi đang có thời tiết Mưa Rào. Phối hợp hoàn hảo với Leftovers trên Blastoise và Tentacruel trong Rain Team.",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "rattled": (
        "Hoảng Sợ Bứt Tốc",
        "Tăng +1 bậc Tốc độ (SPD) mỗi khi bị trúng đòn hệ Dark, Ghost hoặc Bug (và cả khi bị Intimidate ở cơ chế hiện đại).",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "reckless": (
        "Liều Mình Tăng Lực",
        "Tăng sức mạnh lên 1.2× cho tất cả chiêu thức có sát thương phản lực (Double-Edge, Flare Blitz, Brave Bird, Head Smash, High Jump Kick, Jump Kick, Wild Charge).",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "regenerator": (
        "Tái Sinh Khi Rút Lui",
        "Tự động hồi ngay 1/3 (33.3%) HP tối đa mỗi khi đổi ra khỏi sân! Một trong những nội tại phòng thủ mạnh nhất game trên Slowbro và Tangrowth (tạo cốt lõi xoay tua bất tử).",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "rivalry": (
        "Cạnh Tranh Đồng Giới",
        "Tăng sát thương gây ra lên 1.25× khi đánh đối thủ cùng giới tính, nhưng giảm xuống 0.75× trước đối thủ khác giới (không đổi trước Pokémon vô giới tính).",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "rock-head": (
        "Thiết Đầu Miễn Phản",
        "Miễn nhiễm hoàn toàn sát thương phản lực từ các chiêu như Double-Edge, Head Smash, Brave Bird, Flare Blitz (không chặn phản lực Life Orb hay Struggle).",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "rough-skin": (
        "Da Nhám Phản Sát",
        "Mỗi khi đối phương đánh bằng chiêu tiếp xúc, chúng tự mất 1/8 HP tối đa. Khi Garchomp đeo thêm Rocky Helmet, mỗi cú chạm khiến kẻ địch mất gần 30% HP tối đa!",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "run-away": (
        "Đào Tẩu Chắc Chắn",
        "Đảm bảo 100% tỷ lệ chạy trốn thành công khỏi trận đấu với Pokémon hoang dã (kể cả khi bị Arena Trap, Mean Look hay Block giữ chân).",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "sand-force": (
        "Nội Lực Bão Cát",
        "Miễn nhiễm sát thương Bão Cát và tăng sức mạnh các chiêu hệ Rock, Ground và Steel lên 1.3× trong suốt thời tiết Bão Cát.",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "sand-rush": (
        "Tốc Hành Bão Cát",
        "Miễn nhiễm sát thương Bão Cát và nhân đôi chỉ số Tốc độ (SPD ×2) trong suốt thời tiết Bão Cát! Biến Sandslash thành sát thủ tốc độ thượng hạng của Sand Team.",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "sand-stream": (
        "Khởi Tạo Bão Cát",
        "Tự động triệu hồi Bão Cát ngay khi bước vào sân (5 lượt tiêu chuẩn, 8 lượt với Smooth Rock; vô hạn trong dữ liệu gốc JSON). Hạt nhân số 1 của Sandstorm Team trên Tyranitar.",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "sand-veil": (
        "Màn Cát Ẩn Mình",
        "Miễn nhiễm sát thương Bão Cát và tăng độ Né tránh lên 1.25× (giảm 20% chính xác đòn đánh của địch) khi đang có Bão Cát.",
        "Giảm 50% tỷ lệ gặp Pokémon hoang dã tại các vùng sa mạc hoặc khu vực đang có bão cát."
    ),
    "scrappy": (
        "Gan Lì Xuyên Ma",
        "Cho phép toàn bộ chiêu hệ Normal và Fighting của người sở hữu đánh trúng Pokémon hệ Ghost với sát thương bình thường (cũng kháng Intimidate ở cơ chế hiện đại).",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "serene-grace": (
        "Ân Điển Nhân Đôi Hiệu Ứng",
        "Nhân đôi tỷ lệ kích hoạt mọi hiệu ứng phụ của chiêu thức (biến 30% gây Choáng của Air Slash/Iron Head/Headbutt thành 60%, 20% của Shadow Ball/Tri Attack thành 40%!).",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "sharpness": (
        "Sắc Bén Trảm Kích",
        "Tăng mạnh sức mạnh toàn bộ các chiêu thức dạng chém (Stone Axe, X-Scissor, Night Slash, Aerial Ace, Psycho Cut, Leaf Blade, Razor Shell, Slash, Fury Cutter, Air Slash) lên 1.5×! Vũ khí làm nên tên tuổi Kleavor.",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "shed-skin": (
        "Lột Xác Thanh Tẩy",
        "Cuối mỗi lượt có 33% tỷ lệ tự chữa sạch mọi trạng thái bất lợi (Bỏng, Độc, Tê liệt, Ngủ, Đóng băng).",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "sheer-force": (
        "Bạo Lực Thuần Túy",
        "Tăng sức mạnh lên 1.3× cho mọi chiêu thức có hiệu ứng phụ (như Earth Power, Sludge Wave, Ice Beam, Thunderbolt, Rock Slide, Liquidation), đánh đổi bằng việc xóa hiệu ứng phụ đó — và đặc biệt XÓA LUÔN sát thương tự rút của Life Orb khi đánh chiêu được cường hóa! Biến Nidoking, Nidoqueen và Steelix thành pháo đài sát thương khủng khiếp.",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "shell-armor": (
        "Mai Giáp Kiên Cố",
        "Miễn nhiễm hoàn toàn với đòn Chí mạng (Critical Hit), đảm bảo phòng ngự không gặp biến số xui xẻo trên Lapras và Cloyster.",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "shield-dust": (
        "Bụi Phấn Kháng Hiệu Ứng",
        "Miễn nhiễm hoàn toàn hiệu ứng phụ từ đòn tấn công của đối thủ (không bao giờ bị Choáng bởi Fake Out/Rock Slide, không bị Bỏng bởi Scald, không bị giảm tốc bởi Icy Wind!).",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "skill-link": (
        "Liên Hoàn Chuẩn Kỹ",
        "Đảm bảo mọi chiêu đánh 2–5 lần (Icicle Spear, Rock Blast, Bullet Seed, Pin Missile, Spike Cannon) LUÔN ĐÁNH ĐỦ TỐI ĐA 5 LẦN mỗi lượt! Biến Cloyster Shell Smash thành quái vật phá mọi tường và Focus Sash.",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "sniper": (
        "Xạ Thủ Chí Mạng",
        "Tăng mạnh hệ số sát thương đòn Chí mạng lên 1.5× so với chí mạng thường (từ 2× lên 3× trong cơ chế JSON gốc; từ 1.5× lên 2.25× hiện đại). Combo Focus Energy + Scope Lens của Kingdra!",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "snow-cloak": (
        "Áo Choàng Tuyết Ẩn",
        "Miễn nhiễm sát thương Mưa Đá và tăng độ Né tránh lên 1.25× khi đang có thời tiết Mưa Đá/Bão Tuyết.",
        "Giảm 50% tỷ lệ gặp Pokémon hoang dã tại các khu vực băng tuyết."
    ),
    "solar-power": (
        "Nhật Quang Siêu Công",
        "Dưới thời tiết Nắng Gắt, tăng Công Đặc Biệt (SpA) lên 1.5× nhưng mất 1/8 HP tối đa cuối mỗi lượt. Đưa Heat Wave/Fire Blast của Charizard dưới Nắng lên mức sát thương kinh hoàng!",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "solid-rock": (
        "Nham Thạch Kiên Cường",
        "Giảm 1/4 (25%) sát thương nhận vào từ mọi đòn khắc hệ (Super-Effective), giúp Rhyperior sống sót ngay cả trước chiêu Nước/Cỏ x4 để bật Weakness Policy phản sát!",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "soundproof": (
        "Cách Âm Tuyệt Đối",
        "Miễn nhiễm hoàn toàn với mọi chiêu thức dạng âm thanh (Hyper Voice, Bug Buzz, Perish Song, Snarl, Parting Shot, Sing, Roar, Screech).",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "static": (
        "Tĩnh Điện Phản Kích",
        "Có 30% tỷ lệ gây Tê liệt (Paralysis) lên đối phương khi chúng đánh trúng bằng chiêu tiếp xúc. Khắc chế cứng các Physical Sweeper trên Zapdos và Pikachu.",
        "Khi đứng đầu đội hình, tăng 50% tỷ lệ chạm trán Pokémon hoang dã hệ Electric."
    ),
    "steadfast": (
        "Kiên Định Tăng Tốc",
        "Mỗi khi bị Choáng (Flinch — như dính Fake Out hay Rock Slide), lập tức tăng +1 bậc Tốc độ (SPD) cho bản thân.",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "stench": (
        "Mùi Hôi Gây Choáng",
        "Mọi chiêu tấn công gây sát thương không có sẵn hiệu ứng choáng đều được cộng thêm 10% tỷ lệ gây Choáng (Flinch).",
        "Khi đứng đầu đội hình, giảm 50% tỷ lệ chạm trán Pokémon hoang dã."
    ),
    "sticky-hold": (
        "Bám Dính Giữ Đồ",
        "Ngăn tuyệt đối đối thủ cướp, tráo đổi hoặc đánh rơi vật phẩm đang cầm (miễn nhiễm với Knock Off mất đồ, Trick, Switcheroo, Covet).",
        "Tăng tỷ lệ câu cá cắn câu thành công khi đứng đầu đội hình."
    ),
    "sturdy": (
        "Bền Bỉ Bất Tử 1 Máu",
        "Khi đang ở 100% HP tối đa, chắc chắn sống sót với 1 HP trước bất kỳ đòn đánh mạnh cỡ nào (như Focus Sash tích hợp sẵn), đồng thời miễn nhiễm toàn bộ chiêu OHKO ở mọi mức HP!",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "super-luck": (
        "Siêu Vận Chí Mạng",
        "Tăng 1 bậc tỷ lệ chí mạng cho toàn bộ chiêu thức. Khi Absol cầm Scope Lens và dùng Night Slash/Psycho Cut/Slash sẽ đạt 100% tỷ lệ chí mạng!",
        "Khi đứng đầu đội hình, tăng tỷ lệ Pokémon hoang dã mang theo vật phẩm cầm tay."
    ),
    "swarm": (
        "Đàn Côn Trùng Cuồng Nộ",
        "Khi HP còn từ 1/3 tối đa trở xuống, tăng sức mạnh toàn bộ chiêu thức hệ Bug lên 1.5×.",
        "Tăng tần suất tiếng kêu Pokémon hoang dã và tỷ lệ gặp Pokémon hệ Bug ngoài bản đồ."
    ),
    "swift-swim": (
        "Bơi Siêu Tốc",
        "Nhân đôi chỉ số Tốc độ (SPD ×2) khi đang có thời tiết Mưa Rào (Drizzle / Rain Dance). Động cơ càn quét của Kingdra, Kabutops, Omastar và Poliwrath!",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "synchronize": (
        "Đồng Bộ Trạng Thái",
        "Nếu đối phương gây Bỏng, Tê liệt hoặc Trúng độc lên người sở hữu, lập tức truyền ngược chính trạng thái đó sang kẻ ra đòn.",
        "Khi đứng đầu đội hình, khiến 100% (50% ở cơ chế cũ) Pokémon hoang dã chạm trán có cùng Tính cách (Nature) với người sở hữu — cực kỳ hữu ích khi săn Pokémon thi đấu!"
    ),
    "tangled-feet": (
        "Bước Chân Loạng Choạng",
        "Nhân đôi độ Né tránh (Evasion ×2) trong lúc người sở hữu đang bị Hỗn loạn (Confused).",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "technician": (
        "Kỹ Thuật Gia Tinh Nhuệ",
        "Tăng mạnh 1.5× sức mạnh cho mọi chiêu thức có sức mạnh cơ bản từ 60 trở xuống! Biến Bullet Punch (40→60), Dual Wingbeat (40×2→60×2), Bug Bite (60→90) và Quick Attack (40→60) thành vũ khí tối thượng trên Scizor và Scyther.",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "telepathy": (
        "Thần Giao Cách Cảm",
        "Miễn nhiễm hoàn toàn với các chiêu thức gây sát thương đánh lan từ ĐỒNG MINH (Earthquake, Surf, Discharge, Lava Plume, Explosion)! Cực kỳ giá trị cho Gardevoir trong Đấu Đôi 2v2.",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "thick-fat": (
        "Mỡ Dày Kháng Nhiệt",
        "Giảm một nửa (50%) sát thương nhận vào từ các chiêu thức hệ Fire và hệ Ice. Biến Snorlax và Dewgong thành pháo đài chống nguyên tố cực vững chắc.",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "tinted-lens": (
        "Kính Lọc Xuyên Kháng",
        "Nhân đôi (2×) sát thương cho mọi chiêu đánh bị đối thủ kháng hệ (Not Very Effective — biến 0.5× thành 1.0× và 0.25× thành 0.5×)! Giúp Venomoth và Butterfree sau Quiver Dance không còn bị tường kháng hệ chặn.",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "torrent": (
        "Thủy Triều Bộc Phát",
        "Khi HP còn từ 1/3 tối đa trở xuống, tăng sức mạnh toàn bộ chiêu thức hệ Water lên 1.5×.",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "trace": (
        "Sao Chép Nội Tại",
        "Ngay khi bước vào sân, tự động sao chép Nội tại của một đối thủ ngẫu nhiên (cướp Swift Swim, Intimidate, Regenerator, Flash Fire hoặc Levitate để lật ngược tình thế!).",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "unaware": (
        "Vô Tri Phá Setup",
        "Hoàn toàn bỏ qua các bậc tăng/giảm chỉ số của đối thủ khi tính sát thương và độ chính xác (cả lúc phòng thủ lẫn tấn công)! Khắc tinh tuyệt đối của mọi Setup Sweeper trên Clefable.",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "unburden": (
        "Trút Gánh Siêu Tốc",
        "Lập tức nhân đôi Tốc độ (SPD ×2) sau khi sử dụng hoặc làm mất vật phẩm cầm tay (như Terrain Seed, Liechi Berry, Focus Sash hoặc Normal Gem) cho đến khi rời sân! Rất mạnh trên Hitmonlee.",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "unnerve": (
        "Áp Đảo Cấm Quả Mọng",
        "Gây căng thẳng khiến toàn bộ đối thủ trên sân không thể ăn bất kỳ quả Berry nào đang cầm (khóa cứng Sitrus Berry, Lum Berry và Gluttony).",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "vital-spirit": (
        "Tinh Thần Bất Diệt",
        "Miễn nhiễm hoàn toàn với trạng thái Ngủ (kháng Spore, Sleep Powder, Hypnosis, Yawn và chặn cả Rest của bản thân).",
        "Khi đứng đầu đội hình, tăng 50% tỷ lệ Pokémon hoang dã xuất hiện ở cấp độ tối đa của khu vực."
    ),
    "volt-absorb": (
        "Hấp Thụ Điện Năng",
        "Miễn nhiễm hoàn toàn với chiêu hệ Electric và hồi phục 1/4 (25%) HP tối đa mỗi khi trúng đòn Điện! Phối hợp hoàn hảo với Discharge đồng minh trong 2v2 trên Jolteon.",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "water-absorb": (
        "Hấp Thụ Thủy Năng",
        "Miễn nhiễm hoàn toàn với chiêu hệ Water và hồi phục 1/4 (25%) HP tối đa mỗi khi trúng đòn Nước! Phối hợp cực tốt với Surf đồng minh trong 2v2 trên Vaporeon, Lapras, Politoed và Poliwrath.",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "water-veil": (
        "Màn Nước Kháng Bỏng",
        "Miễn nhiễm hoàn toàn với trạng thái Bỏng (Burn — bảo vệ hoàn hảo sát thương vật lý trước Will-O-Wisp và Scald).",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "weak-armor": (
        "Giáp Mỏng Đổi Tốc",
        "Mỗi khi trúng đòn sát thương Vật lý, giảm -1 DEF nhưng tăng mạnh Tốc độ (+1 SPD trong JSON gốc; +2 SPD cơ chế hiện đại) giúp phản công cực nhanh!",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
    "wonder-skin": (
        "Làn Da Kỳ Diệu",
        "Hạ độ chính xác cơ bản của mọi chiêu Trạng thái (Status) đối phương tung vào người sở hữu xuống đúng 50% (chống Thunder Wave, Toxic, Spore, Taunt cực khó chịu!).",
        "Không có hiệu ứng ngoài bản đồ (chỉ kích hoạt trong trận)."
    ),
}
