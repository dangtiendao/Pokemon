#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Deterministic Round-1 Fix & Full QA Verification script for:
  e:\Project\Pokemon\docs\plan\07_moves_tms_and_abilities.md

Fixes all 7 QA Auditor groups while preserving 100% of the 551 moves and 127 abilities
verified directly against docs/plan/data/*.json and cross-modules 01, 02, 03.
"""

import json
import pathlib
import re
import sys

BASE = pathlib.Path(r"e:\Project\Pokemon\docs\plan")
DATA = BASE / "data"
TARGET_FILE = BASE / "07_moves_tms_and_abilities.md"

TYPE_VI = {
    "normal": "Normal (Thường)",
    "fire": "Fire (Lửa)",
    "water": "Water (Nước)",
    "grass": "Grass (Cỏ)",
    "electric": "Electric (Điện)",
    "ice": "Ice (Băng)",
    "fighting": "Fighting (Giác Đấu)",
    "poison": "Poison (Độc)",
    "ground": "Ground (Đất)",
    "flying": "Flying (Bay)",
    "psychic": "Psychic (Tâm Linh)",
    "bug": "Bug (Côn Trùng)",
    "rock": "Rock (Đá)",
    "ghost": "Ghost (Ma)",
    "dragon": "Dragon (Rồng)",
    "dark": "Dark (Bóng Tối)",
    "steel": "Steel (Thép)",
    "fairy": "Fairy (Tiên)",
}

TYPE_ORDER = [
    "normal", "fire", "water", "grass", "electric", "ice",
    "fighting", "poison", "ground", "flying", "psychic", "bug",
    "rock", "ghost", "dragon", "dark", "steel", "fairy",
]

CAT_VI = {
    "physical": "Vật lý (Physical)",
    "special": "Đặc biệt (Special)",
    "status": "Trạng thái (Status)",
}


def load_json(name):
    return json.loads((DATA / name).read_text(encoding="utf-8"))


def fmt_power(val):
    if val is None:
        return "—"
    return str(val)


def fmt_acc(val):
    if val is None:
        return "—"
    return f"{val}%"


def replace_exact(text: str, old: str, new: str, label: str) -> str:
    cnt = text.count(old)
    if cnt != 1:
        raise AssertionError(f"[{label}] Expected exactly 1 match, found {cnt}!\nTARGET:\n{old[:240]}")
    return text.replace(old, new, 1)


def build_section_2(moves_by_disp: dict) -> str:
    """Generate Section 2 (60 Core TMs + 23 Supplemental Canonical TMs) 100% from JSON + 01/02 canon."""

    # (Code, DisplayName, ViName, Source, Note, Group)
    core_60 = [
        # Nhóm 1: Phần Thưởng 8 Hội Quán Kanto (9 TM: 8 Gym chuẩn + cặp TM Độc Koga TM36 & TM06)
        ("TM39", "Rock Tomb", "Mộ Đá Trì Hoãn",
         "Thưởng Gym 1 Pewter (Brock — `MQ-04`, Boulder Badge)",
         "Đòn hệ Đá sớm chắc chắn hạ -1 SPD mục tiêu, khắc chế hệ Bay/Lửa/Côn Trùng đầu game.", "gym"),
        ("TM03", "Water Pulse", "Sóng Xung Kích Nước",
         "Thưởng Gym 2 Cerulean (Misty — `MQ-07`, Cascade Badge)",
         "Chiêu đặc biệt hệ Nước ổn định giai đoạn đầu kèm 20% gây Hỗn loạn (Confusion).", "gym"),
        ("TM34", "Shock Wave", "Sóng Điện Chuẩn Xác",
         "Thưởng Gym 3 Vermilion (Lt. Surge — `MQ-09`, Thunder Badge)",
         "Chiêu đặc biệt hệ Điện không bao giờ trượt (bỏ qua Né tránh), đồng bộ chuẩn `01` & `02` (còn `TM72 Volt Switch` nhận tại `SQ-23`).", "gym"),
        ("TM19", "Giga Drain", "Hút Cạn Sinh Lực",
         "Thưởng Gym 4 Celadon (Erika — `MQ-12`, Rainbow Badge)",
         "Đòn hệ Cỏ vừa tấn công vừa hút 50% sát thương hồi HP, tối ưu hành trình đi đường dài.", "gym"),
        ("TM36", "Sludge Bomb", "Bom Bùn Độc",
         "Thưởng Gym Fuchsia (Koga — `MQ-17`, Soul Badge — chuẩn `02`)",
         "Đòn đặc biệt hệ Độc mạnh nhất phổ thông (30% Trúng độc) chuyên săn hệ Tiên và Cỏ; trao đồng bộ cùng `TM06 Toxic` khi thắng Koga.", "gym"),
        ("TM06", "Toxic", "Kịch Độc Tích Lũy",
         "Thưởng Gym Fuchsia (Koga — Soul Badge — đồng bộ Canon `01` cùng `TM36`)",
         "Gây Kịch độc bào máu tăng dần theo lượt; hợp nhất trao cùng `TM36` tại Gym Koga (tuyệt đối không gán sang `SQ-12` Răng Vàng Safari).", "gym"),
        ("TM04", "Calm Mind", "Tĩnh Tâm Tích Khí",
         "Thưởng Gym Saffron (Sabrina — `MQ-16`, Marsh Badge; bản dự phòng mã phụ `TM104` tại `RQ-07`)",
         "Chiêu Setup đặc biệt cốt lõi (+1 SpA, +1 SpD) mở khóa lối chơi tích lũy cho Alakazam, Gardevoir, Clefable, Slowbro.", "gym"),
        ("TM38", "Fire Blast", "Đại Tự Hỏa",
         "Thưởng Gym 7 Cinnabar (Blaine — `MQ-19`, Volcano Badge; cũng rơi tại World Raid `WE-02` Moltres)",
         "Đại chiêu đặc biệt hệ Lửa 110 sức mạnh đồng bộ chuẩn `01` & `02` (còn `TM35 Flamethrower` nhận tại `MQ-18` & Celadon).", "gym"),
        ("TM26", "Earthquake", "Động Đất Kinh Thiên",
         "Thưởng Gym 8 Viridian (Giovanni — `MQ-20`, Earth Badge)",
         "Tuyệt kỹ vật lý hệ Đất mạnh nhất trò chơi (100 sức mạnh, 100% chính xác), phần thưởng xứng tầm Huy hiệu thứ 8.", "gym"),

        # Nhóm 2: Cửa Hàng Bách Hóa Celadon & Quầy Đổi Xu Celadon Game Corner (15 TM)
        ("TM17", "Protect", "Lá Chắn Bảo Hộ",
         "Cửa hàng Bách hóa Celadon (Tầng 2 — 3.000₽) & thưởng Nghiên cứu `RQ-04`",
         "Chiêu ưu tiên +4 nền tảng sống còn trong Đấu Đôi 2v2 và Co-op Raid để đọc bài và câu lượt thời tiết.", "celadon"),
        ("TM90", "Substitute", "Thế Thân Búp Bê",
         "Cửa hàng Bách hóa Celadon (Tầng 2 — 5.000₽) & Battle Tower BP Shop (`WE-12`)",
         "Hy sinh 25% HP tạo hình nhân đỡ đòn, chặn trạng thái bất lợi và mở đường cho Setup hoặc `Focus Punch`.", "celadon"),
        ("TM16", "Light Screen", "Màn Ánh Sáng",
         "Cửa hàng Bách hóa Celadon (Tầng 2 — 3.000₽) & thưởng `SQ-16` (Giao dịch NPC)",
         "Dựng màn chắn giảm sát thương Đặc biệt toàn đội trong 5 lượt (8 lượt với Light Clay).", "celadon"),
        ("TM33", "Reflect", "Bức Tường Phản Xạ",
         "Cửa hàng Bách hóa Celadon (Tầng 2 — 3.000₽) & thưởng `SQ-16` (Giao dịch NPC)",
         "Dựng màn chắn giảm sát thương Vật lý toàn đội, ghép cặp Dual Screens cùng `TM16 Light Screen`.", "celadon"),
        ("TM11", "Sunny Day", "Gọi Nắng Gắt",
         "Cửa hàng Bách hóa Celadon (Tầng 3 — 4.000₽) & thưởng `SQ-22` (Đỉnh Lửa Mt. Ember)",
         "Kích hoạt thời tiết Nắng Gắt 5 lượt thủ công (+50% Fire, -50% Water, Solar Beam 1 lượt).", "celadon"),
        ("TM18", "Rain Dance", "Vũ Điệu Cầu Mưa",
         "Cửa hàng Bách hóa Celadon (Tầng 3 — 4.000₽) & Sự kiện Thời tiết `WE-05`",
         "Kích hoạt thời tiết Mưa Rào 5 lượt thủ công (+50% Water, -50% Fire, Thunder/Hurricane tất trúng).", "celadon"),
        ("TM37", "Sandstorm", "Gọi Bão Cát",
         "Cửa hàng Bách hóa Celadon (Tầng 3 — 4.000₽) & nhặt tại Victory Road (`01`)",
         "Kích hoạt thời tiết Bão Cát 5 lượt (+50% SpD cho hệ Đá, kích hoạt Sand Rush/Sand Force).", "celadon"),
        ("TM07B", "Snowscape", "Bão Tuyết Hiện Đại",
         "Cửa hàng Bách hóa Celadon (Tầng 3 — 4.000₽) — bản Gen IX đồng cặp `TM07 Hail` (`01`)",
         "Kích hoạt Tuyết Rơi 5 lượt tăng +50% DEF cho hệ Băng (Engine xử lý như Status không sát thương) và mở khóa `Aurora Veil`.", "celadon"),
        ("TM73", "Thunder Wave", "Sóng Điện Tê Liệt",
         "Cửa hàng Bách hóa Celadon (Tầng 3 — 3.500₽) & thưởng Nghiên cứu `RQ-02`",
         "Công cụ gây Tê liệt quốc dân (-50% SPD, 25% tê cứng) để kiểm soát tốc độ và hỗ trợ bắt Pokémon.", "celadon"),
        ("TM61", "Will O Wisp", "Ma Trơi Thiêu Đốt",
         "Cửa hàng Bách hóa Celadon (Tầng 3 — 4.500₽) & thưởng `MQ-23` (Thiên Vương Agatha)",
         "Gây Bỏng trực tiếp nhằm cắt 50% sát thương Vật lý của Boss và Physical Sweeper.", "celadon"),
        ("TM24", "Thunderbolt", "Mười Vạn Vôn",
         "Khu Trò chơi Celadon (4.000 Xu — `01`) & thưởng `MQ-28` (Nhà Kho Rocket Five Island)",
         "Tiêu chuẩn vàng hệ Điện (90 sức mạnh, 100% chính xác), phủ hệ thiết yếu cho vô số Special Attacker.", "celadon"),
        ("TM13", "Ice Beam", "Tia Băng Kinh Điển",
         "Khu Trò chơi Celadon (4.000 Xu — `01`) & thưởng `MQ-22` (Thiên Vương Lorelei)",
         "Tiêu chuẩn vàng hệ Băng chuyên trị hệ Rồng, Bay, Đất và Cỏ (90 sức mạnh, 10% Đóng băng).", "celadon"),
        ("TM35", "Flamethrower", "Phun Lửa Kinh Điển",
         "Khu Trò chơi Celadon (4.000 Xu — `01`) & thưởng `MQ-18` (Dinh Thự Pokémon Mansion)",
         "Tiêu chuẩn vàng hệ Lửa (90 sức mạnh, 100% chính xác, 15 PP) — nhận sớm tại Celadon hoặc `MQ-18`.", "celadon"),
        ("TM53", "Energy Ball", "Cầu Năng Lượng Cỏ",
         "Khu Trò chơi Celadon (4.000 Xu) & thưởng `MQ-25` (One Island — Mt. Ember)",
         "Đòn đặc biệt hệ Cỏ 90 sức mạnh kèm 10% hạ SpD, phủ hệ sạch đẹp chống Nước/Đất/Đá.", "celadon"),
        ("TM99", "Dazzling Gleam", "Ánh Sáng Chói Lòa",
         "Khu Trò chơi Celadon (4.500 Xu) & thưởng `MQ-31` (Cerulean Cave — Mewtwo)",
         "Đòn đánh lan hệ Tiên không trúng đồng minh, chủ lực 2v2 của Gardevoir, Alakazam, Sylveon.", "celadon"),

        # Nhóm 3: Nhiệm Vụ Chính Tuyến Kanto–Sevii (MQ) & Nhiệm Vụ Phụ Kinh Điển (SQ-01..SQ-18) (18 TM)
        ("TM54", "False Swipe", "Đòn Nhẹ Giữ Mạng",
         "Thưởng `SQ-01`: Khóa Học Bắt Pokémon của Ông Già Viridian (Cổng Bắc Viridian City)",
         "Luôn để lại tối thiểu 1 HP cho mục tiêu, bắt buộc có khi săn bắt Pokémon hiếm, Shiny hoặc Huyền thoại.", "quest"),
        ("TM09", "Bullet Seed", "Liên Thanh Hạt Đạn",
         "Thưởng `MQ-03`: Vượt Rừng Viridian & Bóng Ma Của Đội Hỏa Tiễn (nhánh ẩn dùng `BFS-01 Cut`)",
         "Chiêu đa đòn 2–5 phát hệ Cỏ phá Focus Sash và Substitute hiệu quả ngay đầu game.", "quest"),
        ("TM28", "Dig", "Độn Thổ Đào Hang",
         "Thưởng `MQ-06`: Thu hồi từ Tên Trộm Team Rocket tại Cerulean Back Garden (`01` & `02`)",
         "Chiêu hệ Đất 80 sức mạnh khắc cứng Gym 3 Lt. Surge & thoát hang tức thì; đồng nhất 100% câu đố Gym Blaine (`01`: TM28 = Dig).", "quest"),
        ("TM31", "Brick Break", "Phá Ngói Xuyên Khiên",
         "Thưởng `MQ-08`: Du Thuyền S.S. Anne (khoang phụ; bán bổ sung tại Celadon Dept. Store)",
         "Đòn hệ Giác Đấu ổn định 75 sức mạnh giúp đập tan hoàn toàn Reflect, Light Screen và Aurora Veil.", "quest"),
        ("TM12", "Taunt", "Khiêu Khích Phong Ấn",
         "Thưởng `MQ-10`: Vượt Hầm Đá Tối Rock Tunnel & Tiếng Khóc Thành Phố Lavender",
         "Phong ấn hoàn toàn chiêu Trạng thái của mục tiêu trong 3 lượt, khắc chế cứng Stall & Trick Room.", "quest"),
        ("TM46", "Knock Off", "Đánh Rơi Vật Phẩm",
         "Thưởng `MQ-11`: Sào Huyệt Ngầm Rocket Game Corner & Rocket Bounty Box (`WE-11`)",
         "Đánh rơi vĩnh viễn vật phẩm mục tiêu (kể cả Battle Relics) đồng thời tăng 1.5× sát thương thành 97.5.", "quest"),
        ("TM30", "Shadow Ball", "Cầu Bóng Tối",
         "Thưởng `MQ-13`: Thanh Tẩy Tháp Ma Lavender & Giải Cứu Ông Fuji (cũng rơi tại World Raid `WE-03`)",
         "Chiêu đặc biệt hệ Ma chuẩn mực 80 sức mạnh (20% giảm SpD), chủ lực của Gengar, Dragapult, Alakazam.", "quest"),
        ("TM40", "Aerial Ace", "Én Lượn Tuyệt Kỹ",
         "Thưởng `MQ-14`: Xâm Nhập Saffron City & Vòng Vây Đội Hỏa Tiễn (bán bổ sung tại Celadon)",
         "Chiêu hệ Bay 60 sức mạnh không bao giờ trượt, hưởng lợi cực lớn từ nội tại Technician hoặc Sharpness.", "quest"),
        ("TM60", "Drain Punch", "Hấp Hồn Quyền",
         "Thưởng `SQ-10`: Thử Thách Võ Đường Fighting Dojo Saffron (chọn Hitmonlee / Hitmonchan)",
         "Đòn vật lý hệ Giác Đấu 75 sức mạnh hút lại 50% sát thương hồi HP, cốt lõi của Annihilape & Machamp.", "quest"),
        ("TM76", "Stealth Rock", "Bẫy Đá Ẩn Mình",
         "Thưởng `SQ-13`: Phục Sinh Hóa Thạch Cổ Đại (Bảo Tàng Pewter & Phòng Lab Cinnabar)",
         "Bẫy sân chiến lược số 1 game, gây 3.125%–50% Max HP mỗi khi đối thủ đổi Pokémon vào sân.", "quest"),
        ("TM50", "Overheat", "Quá Nhiệt Thiêu Rụi",
         "Thưởng `MQ-21`: Cổng Kiểm Tra 8 Huy Hiệu & Mê Cung Victory Road 1F (`01` & `02`)",
         "Hỏa lực bùng nổ hệ Lửa 130 sức mạnh (tự giảm -2 SpA), thích hợp đánh-rồi-rút cho đội hình công nhanh.", "quest"),
        ("TM02", "Dragon Claw", "Long Trảo Xé Gió",
         "Thưởng `MQ-23`: Đột Phá Tứ Thiên Vương (Lance) & kho báu Victory Road 1F (`01`)",
         "Đòn vật lý hệ Rồng tin cậy 80 sức mạnh, 100% chính xác và không bị khóa lượt như Outrage.", "quest"),
        ("TM92", "Trick Room", "Không Gian Đảo Ngược",
         "Thưởng `MQ-26`: Cuộc Giải Cứu Lostelle Tại Berry Forest (Two–Three Island, Sevii)",
         "Chiêu ưu tiên -7 đảo ngược thứ tự Tốc độ trong 5 lượt, khai mở toàn bộ hệ phái đội hình Trick Room.", "quest"),
        ("TM91", "Flash Cannon", "Pháo Ánh Sáng Thép",
         "Thưởng `MQ-28`: Nhà Kho Đội Hỏa Tiễn & Viên Đá Sapphire (Five Island, Sevii)",
         "Đòn đặc biệt hệ Thép chủ lực 80 sức mạnh chuyên xử lý hệ Tiên, Đá và Băng.", "quest"),
        ("TM80", "Rock Slide", "Đá Lở Phủ Sân",
         "Thưởng `MQ-29`: Di Tích Tanoby & Tháp Huấn Luyện Seven Island (rương ẩn Rock Tunnel cần `BFS-02/03`)",
         "Đòn đánh lan hệ Đá kèm 30% gây Choáng (Flinch), vũ khí thống trị Đấu Đôi 2v2.", "quest"),
        ("TM29", "Psychic", "Siêu Năng Lực",
         "Thưởng `MQ-30`: Xâm Nhập Hang Tối Cerulean Cave (Tầng 2F / B1F)",
         "Đòn đặc biệt chủ lực hệ Tâm Linh với 90 sức mạnh, 100% chính xác và 10% hạ SpD.", "quest"),
        ("TM89", "U Turn", "Quay Đầu Chiến Thuật",
         "Thưởng `SQ-18`: Hồi Sinh Tiến Hóa Liên Thế Hệ (Cross-Gen Awakening — Celadon / Seven Island)",
         "Chiêu Pivot vật lý hệ Côn Trùng tốt nhất game (70 sức mạnh, không bị bất kỳ hệ nào miễn nhiễm).", "quest"),
        ("TM97", "Dark Pulse", "Ác Ba Xung Kích",
         "Thưởng `SQ-18`: Hồi Sinh Tiến Hóa Liên Thế Hệ (Cross-Gen Awakening — Celadon / Seven Island)",
         "Đòn đặc biệt hệ Bóng Tối 80 sức mạnh, 100% chính xác kèm 20% gây Choáng (Flinch).", "quest"),

        # Nhóm 4: Thử Thách Địa Hình Kanto–Sevii (SQ-19..SQ-28 — Cần BFS-01..BFS-08) (13 TM)
        ("TM81", "X Scissor", "Thập Tự Cắt Xé",
         "Thưởng `SQ-19`: Kho Báu Rừng Sâu Viridian Ẩn & Bọ Ngựa Cổ Đại (`BFS-01 Cut` + `BFS-03 Rock Smash`)",
         "Đòn chém vật lý hệ Côn Trùng 80 sức mạnh ổn định, hưởng lợi 1.5× từ nội tại Sharpness của Kleavor.", "bfs_sq"),
        ("TM105", "Close Combat", "Cận Chiến Dốc Sức",
         "Thưởng `SQ-20`: Bí Mật Mỏ Đá Cổ Mt. Moon Hidden Chasm & Huyết Khí Annihilape",
         "Tiêu chuẩn vàng hệ Giác Đấu Endgame (120 sức mạnh, 100% chính xác, tự giảm -1 DEF/-1 SpD).", "bfs_sq"),
        ("TM106", "Freeze Dry", "Đông Khô Xuyên Hệ",
         "Thưởng `SQ-21`: Hang Băng Seafoam Islands & Huyền Thoại Articuno (`BFS-05/06/07`)",
         "Đòn hệ Băng độc nhất gây ×2 sát thương lên chính hệ Nước (×4 lên Gyarados & Kingdra!).", "bfs_sq"),
        ("TM107", "Heat Wave", "Sóng Nhiệt Bao Phủ",
         "Thưởng `SQ-22`: Đỉnh Lửa Mt. Ember & Huyền Thoại Moltres (`BFS-03/05/06`)",
         "Đòn đặc biệt hệ Lửa 95 sức mạnh đánh lan cả 2 đối thủ trong 2v2, cốt lõi của Sun Team.", "bfs_sq"),
        ("TM72", "Volt Switch", "Chuyển Mạch Cao Thế",
         "Thưởng `SQ-23`: Mạng Lưới Từ Trường Power Plant Sub-Core & Ánh Sáng Magnezone (`BFS-02/05`)",
         "Chiêu Pivot đặc biệt hệ Điện 70 sức mạnh giúp vừa gây sát thương vừa xoay vòng đội hình linh hoạt.", "bfs_sq"),
        ("TM55", "Scald", "Nước Sôi Phỏng Rát",
         "Thưởng `SQ-24`: Đáy Biển Sevii & Rãnh Biển Tanoby Trench (`BFS-08 Dive & Whirlpool`)",
         "Chiêu đặc biệt hệ Nước 80 sức mạnh kèm 30% gây Bỏng, vũ khí trụ sân hàng đầu của Slowbro/Tentacruel.", "bfs_sq"),
        ("TM59", "Dragon Pulse", "Long Ba Xung Kích",
         "Thưởng `SQ-24`: Đáy Biển Sevii & Kho Báu San Hô Kingdra (`BFS-08 Dive & Whirlpool`)",
         "Đòn đặc biệt hệ Rồng ổn định 85 sức mạnh, 100% chính xác và không tự hạ chỉ số SpA.", "bfs_sq"),
        ("TM95", "Play Rough", "Đùa Nghịch Hung Bạo",
         "Thưởng `SQ-25`: Thung Lũng Hoàng Hôn (Lost Cave Five Island & Sevault Canyon Seven Island)",
         "Đòn vật lý mạnh nhất hệ Tiên (90 sức mạnh), vũ khí thiết yếu của Mimikyu và các Pokémon săn Rồng.", "bfs_sq"),
        ("TM63", "Nasty Plot", "Âm Mưu Thâm Độc",
         "Thưởng `SQ-25`: Thung Lũng Hoàng Hôn (Lost Cave Five Island & Sevault Canyon Seven Island)",
         "Chiêu Setup đặc biệt số 1 (+2 SpA chỉ trong 1 lượt) cho Alakazam, Gengar, Mewtwo, Porygon-Z.", "bfs_sq"),
        ("TM74", "Iron Head", "Thiết Đầu Trấn Áp",
         "Thưởng `SQ-26`: Hầm Mỏ Thiên Thạch Mt. Moon Crater Core & Metagross (`BFS-03/06`)",
         "Đòn vật lý hệ Thép toàn diện nhất (80 sức mạnh, 100% chính xác, 30% gây Choáng Flinch).", "bfs_sq"),
        ("TM110", "Earth Power", "Đại Địa Chấn Lực",
         "Thưởng `SQ-27`: Cơn Lốc Cát Hang Rồng Victory Road 3F & Garchomp–Tyranitar (`BFS-06/07`)",
         "Đòn đặc biệt hệ Đất chuẩn mực 90 sức mạnh, tăng 1.3× trên Nidoking/Nidoqueen Sheer Force.", "bfs_sq"),
        ("TM111", "Moonblast", "Nguyệt Quang Bạo Phá",
         "Thưởng `SQ-28`: Đền Thờ Sóng Ba Động Navel & Birth Sanctuary (đủ 8 `BFS-01` → `BFS-08`)",
         "Tuyệt kỹ đặc biệt hệ Tiên mạnh nhất (95 sức mạnh, 100% chính xác, 30% giảm -1 SpA mục tiêu).", "bfs_sq"),
        ("TM112", "Brave Bird", "Thần Điểu Xung Kích",
         "Thưởng `SQ-28`: Đền Thờ Sóng Ba Động Navel & Birth Sanctuary (đủ 8 `BFS-01` → `BFS-08`)",
         "Đại chiêu vật lý hệ Bay 120 sức mạnh (1/3 phản lực), chủ lực của Crobat, Pidgeot, Aerodactyl.", "bfs_sq"),

        # Nhóm 5: World Raid Boss 12P (WE-01..WE-04) & Battle Tower BP Shop Endgame (WE-12) (5 TM)
        ("TM34B", "Sludge Wave", "Sóng Bùn Độc Lan",
         "World Raid Boss 12P `WE-03`: Mega Gengar Tháp Ma (rơi trực tiếp / đổi 200 Spectral Emblems)",
         "Đòn đặc biệt hệ Độc 95 sức mạnh đánh lan, vũ khí tối thượng của Gengar và Nidoking Sheer Force.", "endgame"),
        ("TM113", "Draco Meteor", "Thiên Thạch Long Nộ",
         "World Raid Boss 12P `WE-04`: Dragonite Bão Tố (rơi trực tiếp / đổi 220 Tempest Emblems)",
         "Hỏa lực đặc biệt hệ Rồng tối thượng 130 sức mạnh (tự giảm -2 SpA) cho Kingdra, Dragapult, Dragonite.", "endgame"),
        ("TM75", "Swords Dance", "Kiếm Vũ Khai Lực",
         "Battle Tower Co-op BP Shop (`WE-12` — 48 BP) & Rương Đỉnh Victory Road (`BFS-06 Strength`)",
         "Chiêu Setup vật lý số 1 (+2 ATK chỉ trong 1 lượt), kích hoạt sức mạnh càn quét tức thì.", "endgame"),
        ("TM88", "Body Press", "Thiết Giáp Ép Sát",
         "Battle Tower Co-op BP Shop (`WE-12` — 48 BP) & Rương Mt. Moon Crater Core (`BFS-03/06`)",
         "Đòn hệ Giác Đấu 80 sức mạnh tính sát thương bằng Phòng thủ (DEF), biến Steelix/Cloyster thành sát thủ.", "endgame"),
        ("TM77", "Hex", "Lời Nguyền Bóng Đêm",
         "Đổi Spectral Raid Emblems (`WE-03` — 80 Emblems) & Rương Ẩn Tháp Lavender 7F (sau `MQ-13`)",
         "Nhân đôi sức mạnh từ 65 lên 130 khi mục tiêu dính Trạng thái chính, cực mạnh cùng Will-O-Wisp/Toxic.", "endgame"),
    ]

    assert len(core_60) == 60, f"Expected 60 Core TMs, got {len(core_60)}"
    assert len({x[0] for x in core_60}) == 60, "Duplicate TM codes in core_60!"
    assert len({x[1] for x in core_60}) == 60, "Duplicate move names in core_60!"

    # 23 Supplemental Canonical TMs referenced in 01 & 02 (100% project-wide coverage)
    supp_23 = [
        ("TM01", "Mega Punch", "Siêu Quyền", "`MQ-05` (Âm Mưu Hóa Thạch Mt. Moon)"),
        ("TM07", "Hail", "Mưa Đá Cổ Điển", "Victory Road (`01` — biến thể Classic PvE cặp `TM07B Snowscape`)"),
        ("TM08", "Bulk Up", "Cường Hóa Cơ Bắp", "`MQ-15` (Giải Cứu Tập Đoàn Silph Co.)"),
        ("TM08B", "Body Slam", "Đè Bẹp Toàn Thân", "`SQ-08` (Nhạc Sáo Đánh Thức Snorlax)"),
        ("TM14", "Blizzard", "Bão Tuyết Cuồng Phong", "Pokémon Mansion B1F (`01`), `MQ-27` (Icefall Cave) & World Raid `WE-02` (Articuno)"),
        ("TM15", "Hyper Beam", "Tia Hủy Diệt", "`MQ-24` (Đỉnh Cao Nhà Vô Địch Kanto)"),
        ("TM22", "Solar Beam", "Tia Sáng Mặt Trời", "Pokémon Mansion B1F (`01` — Đảo Cinnabar)"),
        ("TM23", "Dragon Tail", "Long Vĩ Đuổi Sân", "`SQ-03` (Thương Vụ Magikarp 500 Pokédollar)"),
        ("TM25", "Thunder", "Thiên Lôi Giáng Thế", "`SQ-14` (Nhà Máy Điện Zapdos) & World Raid `WE-02` (Zapdos)"),
        ("TM26B", "Stomping Tantrum", "Giậm Đất Cuồng Nộ", "`SQ-12` (Tìm Răng Vàng Safari Fuchsia — trao cùng `BFS-06 Strength`)"),
        ("TM52", "Focus Blast", "Khí Công Bạo Phá", "`MQ-22` (Đột Phá Tứ Thiên Vương — Thiên Vương Bruno)"),
        ("TM70", "Aurora Veil", "Màn Cực Quang Hộ Mệnh", "`SQ-21` (Hang Băng Seafoam Islands — Articuno)"),
        ("TM71", "Stone Edge", "Lưỡi Đá Sắc Bén", "`MQ-29` (Di Tích Tanoby & Tháp Huấn Luyện Seven Island)"),
        ("TM78", "Bulldoze", "Ủi Đất Làm Chậm", "`SQ-07` (Bóng Ma Cubone & Chuyện Cũ Tháp Lavender)"),
        ("TM79", "Frost Breath", "Hơi Thở Băng Giá", "`RQ-05` (Nghiên Cứu Pokédex Cấp 5 — Học Giả Khắc Hệ)"),
        ("TM94", "Liquidation", "Thủy Kích Phá Giáp", "`SQ-06` (Chuỗi Nghề Câu Cá 3 Chặng Old / Good / Super Rod)"),
        ("TM96", "Aura Sphere", "Quả Cầu Ba Đạo", "`MQ-32` (Hành Trình Tới Đảo Xa & Thủy Tổ Mew)"),
        ("TM98", "Waterfall", "Vượt Thác Phá Sóng", "`SQ-03` (Thương Vụ Magikarp — bản đĩa chiến đấu tách biệt `BFS-07`)"),
        ("TM100", "Metronome", "Vẫy Tay Biến Hóa", "`MQ-32` (Hành Trình Tới Đảo Xa & Thủy Tổ Mew)"),
        ("TM102", "Soft Boiled", "Trứng Lòng Đào Hồi Máu", "`SQ-17` (Trang Trại Lai Tạo & Nghệ Thuật Ấp Trứng Daycare)"),
        ("TM108", "Meteor Mash", "Lưu Tinh Quyền", "`SQ-26` (Hầm Mỏ Thiên Thạch Mt. Moon Crater Core & Metagross)"),
        ("TM109", "Outrage", "Nghịch Lân Cuồng Nộ", "`SQ-27` (Cơn Lốc Cát Hang Rồng Victory Road 3F & Garchomp–Tyranitar)"),
        ("TM114", "Hurricane", "Bão Cuồng Phong", "World Raid Boss 12P `WE-04` (Dragonite Bão Tố)"),
    ]

    all_codes = [x[0] for x in core_60] + [x[0] for x in supp_23]
    assert len(all_codes) == len(set(all_codes)), "Collision between core_60 and supp_23!"

    lines = []
    lines.append("## 2. Danh Sách 60 TM Cốt Lõi & Bảng Mã Thống Nhất Liên Module (`01` / `02` / `07`)")
    lines.append("")
    lines.append(
        "Trong phiên bản MMORPG này, **TM có thể tái sử dụng vô hạn** sau khi mở khóa (loại bỏ cơ chế tiêu hao 1 lần cũ nhằm khuyến khích người chơi sáng tạo bộ chiêu cho 1v1, Đấu Đôi 2v2, Party Co-op 4P và World Raid 12P). "
        "Toàn bộ bảng mã TM dưới đây được **đồng nhất 100% theo chuẩn mã TM liên module của `01_storyline_canon.md` và `02_quests_and_events.md`** (tuyệt đối không đánh số lại xung đột, bảo toàn trọn vẹn các mốc cốt truyện như câu đố Gym Blaine `TM28 = Dig` tại `01` và toàn bộ phần thưởng `MQ`/`SQ`/`RQ`/`WE` tại `02`)."
    )
    lines.append("")
    lines.append("> **Lưu ý đồng bộ phần thưởng 8 Gym giữa `01` & `02`:**")
    lines.append("> - **Gym 3 Vermilion (Lt. Surge — `MQ-09`)** trao chuẩn **`TM34 Shock Wave`** (còn **`TM72 Volt Switch`** là phần thưởng nhiệm vụ phụ hậu cốt truyện **`SQ-23`** tại Power Plant Sub-Core).")
    lines.append("> - **Gym 7 Cinnabar (Blaine — `MQ-19`)** trao chuẩn **`TM38 Fire Blast`** (còn **`TM35 Flamethrower`** nhận tại **`MQ-18` Pokémon Mansion** hoặc đổi sớm bằng 4.000 Xu tại Khu Trò chơi Celadon).")
    lines.append("> - **Gym Fuchsia (Koga — Soul Badge) & Gym Saffron (Sabrina — Marsh Badge):** Trong Kanto mở rộng, người chơi có thể khiêu chiến Fuchsia và Saffron linh hoạt sau khi mở Poké Flute / giải phóng Silph Co. (`01` xếp Koga là Gym 5 → Sabrina Gym 6; lộ trình gợi ý `02` xếp `MQ-16` Sabrina → `MQ-17` Koga). Khi đánh bại **Koga**, người chơi nhận **cặp TM Độc Fuchsia hợp nhất (`TM36 Sludge Bomb` + `TM06 Toxic`)** để đồng bộ hoàn toàn cả `01` lẫn `02` (nhiệm vụ phụ `SQ-12` tìm Răng Vàng Safari trao **`BFS-06 Strength` + `TM26B Stomping Tantrum`**, không trao `Toxic`). Khi đánh bại **Sabrina**, người chơi nhận **`TM04 Calm Mind`** (bản mở khóa nghiên cứu dự phòng mã phụ `TM104` tại `RQ-07` dùng chung 1 chiêu `Calm Mind`).")
    lines.append("")
    lines.append("### 2.1. Bảng Chi Tiết 60 TM Cốt Lõi (Phủ Đủ 18 Hệ — Chuẩn Mã Liên Module `01` / `02`)")
    lines.append("")
    lines.append("| STT | Mã TM Chuẩn (`01`/`02`) | Tên Chiêu (Anh / Việt) | Hệ | Loại | Sức mạnh | Chính xác | PP | Nguồn Nhận Chính Thức (`01` / `02`) | Ghi Chú Thiết Kế & Chiến Thuật |")
    lines.append("| :---: | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :--- | :--- |")

    by_type = {t: [] for t in TYPE_ORDER}
    by_group = {"gym": [], "celadon": [], "quest": [], "bfs_sq": [], "endgame": []}

    for idx, (code, disp, vi, src, note, grp) in enumerate(core_60, 1):
        m = moves_by_disp[disp.lower()]
        t_str = TYPE_VI[m["type"]]
        c_str = CAT_VI[m["category"]]
        p_str = fmt_power(m["power"])
        a_str = fmt_acc(m["accuracy"])
        pp_str = str(m["pp"])
        lines.append(
            f"| {idx} | **`{code}`** | **{m['display_name']}** ({vi}) | {t_str} | {c_str} | {p_str} | {a_str} | {pp_str} | {src} | {note} |"
        )
        by_type[m["type"]].append(f"`{code}` {m['display_name']}")
        by_group[grp].append(f"`{code}`")

    lines.append("")
    lines.append("### 2.2. Thống Kê Phân Bổ 60 TM Cốt Lõi Theo Nguồn Nhận & Đủ 18 Hệ")
    lines.append("")
    lines.append("| Phân Bổ Theo Nguồn Nhận Chuẩn (`01` / `02`) | Số lượng TM | Phạm Vi STT & Mã Tiêu Biểu |")
    lines.append("| :--- | :---: | :--- |")
    lines.append(f"| **1. Thưởng 8 Hội Quán Kanto (`MQ-04`, `07`, `09`, `12`, `16`, `17`, `19`, `20`)** | **{len(by_group['gym'])}** | STT 1–9 (`TM39`, `TM03`, `TM34`, `TM19`, `TM36` + `TM06`, `TM04`, `TM38`, `TM26`) |")
    lines.append(f"| **2. Cửa hàng Bách hóa & Khu Trò chơi Celadon (kèm nguồn `RQ`/`MQ`/`SQ`)** | **{len(by_group['celadon'])}** | STT 10–24 (`TM17`, `TM90`, `TM16`, `TM33`, `TM11`, `TM18`, `TM37`, `TM07B`, `TM73`, `TM61`, `TM24`, `TM13`, `TM35`, `TM53`, `TM99`) |")
    lines.append(f"| **3. Nhiệm vụ Chính tuyến Kanto–Sevii (`MQ`) & Nhiệm vụ Phụ Cốt lõi (`SQ-01`–`SQ-18`)** | **{len(by_group['quest'])}** | STT 25–42 (`TM54`, `TM09`, `TM28`, `TM31`, `TM12`, `TM46`, `TM30`, `TM40`, `TM60`, `TM76`, `TM50`, `TM02`, `TM92`, `TM91`, `TM80`, `TM29`, `TM89`, `TM97`) |")
    lines.append(f"| **4. Thử thách Địa hình Kanto–Sevii (`SQ-19`–`SQ-28` dùng `BFS-01`→`BFS-08`)** | **{len(by_group['bfs_sq'])}** | STT 43–55 (`TM81`, `TM105`, `TM106`, `TM107`, `TM72`, `TM55`, `TM59`, `TM95`, `TM63`, `TM74`, `TM110`, `TM111`, `TM112`) |")
    lines.append(f"| **5. World Raid Boss 12P (`WE-03`/`WE-04`) & Battle Tower BP Shop (`WE-12`)** | **{len(by_group['endgame'])}** | STT 56–60 (`TM34B`, `TM113`, `TM75`, `TM88`, `TM77`) |")
    lines.append("")
    lines.append("| Hệ | Số TM | Danh sách Mã TM Cốt Lõi | Hệ | Số TM | Danh sách Mã TM Cốt Lõi |")
    lines.append("| :--- | :---: | :--- | :--- | :---: | :--- |")

    pairs = [
        ("normal", "fire"),
        ("water", "grass"),
        ("electric", "ice"),
        ("fighting", "poison"),
        ("ground", "flying"),
        ("psychic", "bug"),
        ("rock", "ghost"),
        ("dragon", "dark"),
        ("steel", "fairy"),
    ]
    for left, right in pairs:
        lv = TYPE_VI[left].split(" ", 1)
        rv = TYPE_VI[right].split(" ", 1)
        lines.append(
            f"| **{lv[0]}** {lv[1]} | {len(by_type[left])} | {', '.join(by_type[left])} "
            f"| **{rv[0]}** {rv[1]} | {len(by_type[right])} | {', '.join(by_type[right])} |"
        )

    lines.append("")
    lines.append("### 2.3. Bảng Đối Chiếu 23 TM Mở Rộng Liên Module (`01` & `02` — Hoàn Thiện 100% Kho Đĩa Dự Án)")
    lines.append("")
    lines.append(
        "Ngoài 60 TM Cốt lõi ở Mục 2.1, các tài liệu `01_storyline_canon.md` và `02_quests_and_events.md` còn trao thêm **23 TM mở rộng** theo nhiệm vụ/sự kiện (tổng kho toàn dự án là **83 mã TM duy nhất không trùng lặp**; riêng `TM104 Calm Mind` ở `RQ-07` là bản mở khóa nghiên cứu dự phòng của `TM04 Calm Mind`):"
    )
    lines.append("")
    lines.append("| Mã TM Chuẩn | Tên Chiêu (Anh / Việt) | Hệ | Loại | Sức mạnh | Chính xác | PP | Nguồn Nhận Chính Thức (`01` / `02`) |")
    lines.append("| :---: | :--- | :--- | :--- | :---: | :---: | :---: | :--- |")

    for code, disp, vi, src in supp_23:
        m = moves_by_disp[disp.lower()]
        lines.append(
            f"| **`{code}`** | **{m['display_name']}** ({vi}) | {TYPE_VI[m['type']]} | {CAT_VI[m['category']]} | "
            f"{fmt_power(m['power'])} | {fmt_acc(m['accuracy'])} | {m['pp']} | {src} |"
        )

    return "\n".join(lines)


def build_section_3() -> str:
    return """## 3. 8 Kỹ Năng Địa Hình Đồng Hành (`BFS-01` → `BFS-08` — Thay Thế HM Truyền Thống)

### Triết Lý Thiết Kế: Xóa Bỏ Hoàn Toàn "HM Slave" (Đồng Bộ 100% `02_quests_and_events.md` Mục 0.2)

Thay vì bắt người chơi dạy các chiêu HM yếu và khó xóa vào 4 ô chiêu chiến đấu, toàn bộ kỹ năng khám phá bản đồ Kanto & Quần đảo Sevii được chuẩn hóa thành **8 Kỹ Năng Địa Hình Đồng Hành (`BFS-01` → `BFS-08`)**:

1. **Không chiếm ô chiêu chiến đấu**: Các chiêu thức tương ứng (`Cut`, `Flash`, `Rock Smash`, `Fly`, `Surf`, `Strength`, `Waterfall`, `Dive`, `Whirlpool`) vẫn tồn tại trong Từ điển Chiêu thức nếu người chơi muốn dùng trong trận (nhất là `Surf`, `Waterfall`, `Fly`), nhưng hoàn toàn **không bắt buộc** phải học vào 4 ô chiêu để vượt địa hình ngoài bản đồ.
2. **Kích hoạt ngữ cảnh 1 nút bấm (Context Interaction)**: Chỉ cần người chơi hoàn thành nhiệm vụ mở khóa thiết bị tương ứng (`MQ`/`SQ`) + sở hữu Huy hiệu yêu cầu VÀ có ít nhất 1 Pokémon tương thích trong đội hình 6 con (hoặc trong **Ngăn Đồng Hành — Buddy Pod** chứa tối đa 2 Pokémon hỗ trợ không tham chiến), khi tiến tới vật cản nhấn phím Tương tác là Pokémon lập tức thực hiện hoạt ảnh vượt địa hình.
3. **Nâng cấp Kỹ thuật & Mở rộng Hậu Cốt Truyện**: Tại Suối Nước Nóng **Ember Spa (One Island — `MQ-25`)**, người chơi nhận kỹ thuật **Rock Smash nâng cao** phá đá magma Mt. Ember; sau khi hoàn thiện chuỗi Sevii (`MQ-26`–`MQ-28`) và thu thập đủ 8 Huy hiệu, người chơi có thể nâng cấp tốc độ di chuyển (`BFS-04 Fly`, `BFS-05 Surf`), tầm quét sáng (`BFS-02 Flash`) và hiệu quả khai quật (`BFS-03 Rock Smash`, `BFS-08 Dive & Whirlpool`) tại Trung tâm Công nghệ Silph Co.

### Bảng Tổng Hợp Chuẩn 8 Kỹ Năng Địa Hình Đồng Hành (`BFS-01` → `BFS-08`)

| Mã Chuẩn | Kỹ Năng (Anh / Việt) | Chiêu Liên Kết Chuẩn (JSON) | Nhiệm Vụ Mở Khóa & Mốc Huy Hiệu (`01` / `02`) | Loài Đồng Hành Tương Thích Tiêu Biểu (Roster 181) | Công Dụng Khám Phá, Đường Tắt & Kho Báu Mở Khóa |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **`BFS-01`** | **Cut** (Chặt Cây) | **Cut** [Normal • Vật lý • Pow 50 • Acc 95% • PP 30] | **`MQ-08`**: Chữa say sóng cho Thuyền trưởng tàu **S.S. Anne** tại Vermilion Harbor + yêu cầu **Cascade Badge** (Gym 2 Misty — `MQ-07`). | Pokémon có móng vuốt/lưỡi sắc hoặc hệ **Grass**, **Bug**, **Steel** (*Bulbasaur, Charmander, Scyther, Scizor, Kleavor, Sandslash, Farfetch'd, Krabby, Kabutops, Pinsir*). | Chặt bụi cây gai chắn đường mở lối vào **Vermilion Gym**, **Celadon Gym**, lối tắt Route 2 vào trạm gác Flash (`SQ-15`), nhánh ẩn Rừng Viridian (`MQ-03` `TM09 Bullet Seed`), **Khu Rừng Nguyên Sinh Viridian** (`SQ-19`) và cánh cửa thép chữ nổi **Dotted Hole** (`MQ-28`). |
| **`BFS-02`** | **Flash** (Chiếu Sáng) | **Flash** [Normal • Trạng thái • Pow — • Acc 100% • PP 20] | **`SQ-15`**: Gặp **Trợ Lý Giáo Sư Oak** tại Trạm Nghiên Cứu Đông Route 2 (đi xuyên Diglett's Cave + `BFS-01 Cut`, yêu cầu đăng ký **≥10 loài Pokédex**) + yêu cầu **Boulder Badge** (Gym 1 Brock — `MQ-04`). | Pokémon hệ **Electric**, **Psychic**, **Fairy**, **Fire** hoặc phát sáng sinh học (*Pikachu, Raichu, Jolteon, Magnemite, Abra, Alakazam, Clefairy, Clefable, Voltorb, Staryu, Starmie*). | Thắp sáng 100% tầm nhìn trong **Đường Hầm Đá Rock Tunnel** (`MQ-10`), **Power Plant Sub-Core** (`SQ-23`), **Hang Lạc Lối Lost Cave** (`SQ-25`) và **Hang Tối Cerulean Cave** (`MQ-30`), đồng thời làm lộ các rương báu ẩn. |
| **`BFS-03`** | **Rock Smash** (Đập Đá) | **Rock Smash** [Fighting (Giác Đấu) • Vật lý • Pow 40 • Acc 100% • PP 15] | **`MQ-05`**: Nhận **Búa Phá Đá Đồng Hành** từ **Nhà Khảo Cổ Học** tại Cổng Tây **Mt. Moon** (Route 3) + yêu cầu **Boulder Badge** (Gym 1 Brock — `MQ-04`). Nâng cấp phá đá magma tại **Ember Spa (One Island)** trong **`MQ-25`**. | Pokémon hệ **Fighting (Giác Đấu)**, **Rock**, **Ground**, **Steel** (*Geodude, Onix, Steelix, Machop, Machamp, Mankey, Primeape, Sandshrew, Rhydon, Rhyperior, Scizor, Kleavor, Lucario*). | Đập vỡ tảng đá nứt mở đường tắt xuyên hang, phá đá magma Mt. Ember (`MQ-25`), khai quật **Hóa Thạch Cổ** (`SQ-13`), **Khoáng Thạch `Black Augurite`** (`SQ-19`), **Quặng Thiên Thạch** (`SQ-26`) và thu thập Đá Tiến Hóa / Mảnh Sao. |
| **`BFS-04`** | **Fly** (Bay Nhanh / Taxi Bầu Trời) | **Fly** [Flying • Vật lý • Pow 90 • Acc 95% • PP 15] | **`MQ-13`**: Dùng `BFS-01 Cut` mở lối bí mật phía Bắc chốt gác **Route 16** (Tây Celadon) gặp **Nữ Phi Công Ẩn Danh** + yêu cầu **Thunder Badge** (Gym 3 Lt. Surge — `MQ-09`). | Pokémon hệ **Flying** hoặc hệ **Dragon** có cánh đủ kích thước (*Pidgeot, Fearow, Charizard, Crobat, Aerodactyl, Dragonite, Articuno, Zapdos, Moltres, Dragapult*). | Mở khóa **Dịch chuyển nhanh (Fast Travel)** tức thì giữa mọi Thành phố, Quần đảo Sevii & Điểm Bay đã kích hoạt; tiếp cận Five Island (`SQ-25`) và **Đảo Giao Thoa Navel & Birth Sanctuary** (`SQ-28`). |
| **`BFS-05`** | **Surf** (Lướt Sóng) | **Surf** [Water • Đặc biệt • Pow 90 • Acc 100% • PP 15] | **`MQ-17`**: Chinh phục **Ngôi Nhà Bí Mật (Secret House)** ở tận cùng Area 3 Khu Bảo Tồn Safari Fuchsia + yêu cầu **Soul Badge** (Gym Fuchsia Koga — `MQ-17`). | Pokémon hệ **Water** kích thước đủ chở người hoặc loài bơi lội đặc biệt (*Blastoise, Lapras, Gyarados, Vaporeon, Poliwrath, Slowbro, Kingdra, Snorlax, Dragonite, Greninja*). | Vượt toàn bộ vùng biển Kanto (Route 19–21 tới **Seafoam Islands** & **Cinnabar Island**), tuyến sông tới **Power Plant** (`SQ-14`, `SQ-23`), **Route 23**, **Quần đảo Sevii** (`MQ-25`–`MQ-29`) và lối vào **Hang Cerulean** (`MQ-30`). |
| **`BFS-06`** | **Strength** (Đẩy Đá Khổng Lồ) | **Strength** [Normal • Vật lý • Pow 80 • Acc 100% • PP 15] | **`SQ-12`**: Tìm bộ **Răng Vàng (Gold Teeth)** trong Safari Zone Area 3 trả lại cho **Quản Lý Safari Zone Fuchsia** + yêu cầu **Rainbow Badge** (Gym 4 Erika — `MQ-12`). *(Thưởng kèm `TM26B Stomping Tantrum`.)* | Pokémon thể chất mạnh hệ **Fighting (Giác Đấu)**, **Ground**, **Rock**, **Steel**, **Normal** (*Machamp, Snorlax, Rhydon, Rhyperior, Golem, Kangaskhan, Nidoking, Tyranitar, Steelix, Metagross*). | Đẩy các tảng đá khổng lồ xuống công tắc sàn tại **Seafoam Islands** (`SQ-21`), **Victory Road** (`MQ-21`, `SQ-27`), hầm dung nham **Mt. Ember** (`MQ-25`), **Mt. Moon Crater Core** (`SQ-26`), **Tanoby Key** (`MQ-29`) và **Cerulean Cave** (`MQ-30`). |
| **`BFS-07`** | **Waterfall** (Vượt Thác) | **Waterfall** [Water • Vật lý • Pow 80 • Acc 100% • PP 15] | **`MQ-27`**: Tái hợp cùng **Thiên Vương Lorelei** tại **Hang Băng Icefall Cave (Four Island — Quần đảo Sevii)**, vượt sàn băng nứt nhận Thiết bị Vượt Thác Đồng Hành. | Pokémon hệ **Water** bơi ngược dòng mạnh mẽ (*Gyarados, Lapras, Kingdra, Golduck, Poliwrath, Blastoise, Kabutops, Seaking, Greninja*). | Leo ngược các dòng thác nước ngầm dựng đứng tại **Icefall Cave** (`MQ-27`), nhánh kho báu **Seafoam Islands** (`SQ-21`), **Động Rồng Bão Cát Victory Road 3F** (`SQ-27` — `TM110 Earth Power`) và **Đền Thờ Sóng Ba Động** (`SQ-28`). |
| **`BFS-08`** | **Dive & Whirlpool** (Lặn Sâu & Phá Xoáy Nước) | **Dive** [Water • Vật lý • Pow 80 • Acc 100% • PP 10] & **Whirlpool** [Water • Đặc biệt • Pow 35 • Acc 85% • PP 15] | **`MQ-26`**: Giải cứu bé **Lostelle** tại **Berry Forest** (Two–Three Island) nhận Thiết bị Lặn thử nghiệm & mở khóa `BFS-08`; hoàn thiện thực chiến lặn rãnh biển sâu tại **`SQ-24` (Tanoby Trench — Seven Island)**. | Pokémon hệ **Water** / **Dragon** lặn sâu (*Kingdra, Lapras, Blastoise, Dewgong, Cloyster, Vaporeon, Tentacruel, Omastar, Starmie*). | Phá các vòng xoáy nước lớn (`Whirlpool`) và lặn sâu xuống **Rãnh Biển Tanoby Trench** (`SQ-24` — thu thập Ngọc Trai San Hô, mở khóa **`TM55 Scald`** & **`TM59 Dragon Pulse`**) cùng cổng ngầm dẫn vào **Đền Thờ Sóng Ba Động** (`SQ-28`). |

> **Phân định vai trò của `Dig` (`TM28`):** Khác với 8 Kỹ năng Địa hình Đồng hành `BFS-01` → `BFS-08`, **`Dig`** là **Chiêu thức / TM chuẩn (`TM28`)** được thu hồi từ tên trộm Team Rocket sau ngôi nhà bị đột nhập tại Cerulean City trong **`MQ-06`** (khớp câu đố Gym Blaine ở `01_storyline_canon.md`). Nếu có Pokémon trong đội học chiêu `Dig`, người chơi vẫn có thể kích hoạt tiện ích **thoát khẩn cấp ra cửa hang** tương đương Escape Rope, nhưng `Dig` **không nằm trong danh sách 8 `BFS`**."""


def build_section_5(roster_by_name: dict) -> str:
    def stat_str(slug: str) -> str:
        p = roster_by_name[slug]
        s = p["base_stats"]
        return f"{s['hp']} / {s['atk']} / {s['def']} / {s['spa']} / {s['spd']} / {s['spe']} — **{s['bst']}**"

    def pid_str(slug: str) -> str:
        p = roster_by_name[slug]
        return f"`#{p['id']:03d}`"

    return f"""## 5. Cẩm Nang Chiến Thuật, Vật Phẩm Chiến Đấu & Combo Đấu Đôi (2v2 / Co-op Raid Synergy)

### 5.1. Nguyên Tắc Cốt Lõi Của Đấu Đôi (2v2), Party Co-op 4P & World Raid Boss 12P

| Quy tắc Chiến đấu | Tác động Thiết kế & Ứng dụng Thực chiến (Đồng Bộ 100% `02` & `03`) |
| :--- | :--- |
| **Hệ số Chiêu Đánh Lan (Spread Modifier 0.75×)** | Trong Đấu Đôi 2v2, mọi chiêu đánh đa mục tiêu (`Earthquake`, `Rock Slide`, `Heat Wave`, `Surf`, `Blizzard`, `Dazzling Gleam`, `Hyper Voice`, `Make It Rain`) nhân hệ số **0.75×** khi đánh trúng ≥2 mục tiêu (trở lại **1.0×** nếu chỉ còn 1 mục tiêu duy nhất). Luôn ghép kèm `Wide Guard` để chặn hoặc `Helping Hand` (1.5×) để bù sát thương. |
| **Chuyển Hướng Hỏa Lực (Redirection)** | `Follow Me` (Clefairy/Clefable), `Rage Powder` (Parasect/Butterfree/Venomoth — bị hệ Grass chặn) và `Lightning Rod` (`Raichu` SpA 90 ưu tiên hưởng `+1 SpA`, hoặc `Rhyperior`/`Marowak` thuần hút đòn bảo kê) hút toàn bộ đòn đánh đơn về 1 chỗ, tạo lá chắn tuyệt đối cho đồng minh bật `Trick Room`, `Belly Drum` hoặc `Shell Smash`. |
| **Kiểm Soát Tốc Độ (Speed Control)** | Chiến thắng trong 2v2 được quyết định bởi quyền đánh trước: **Nhanh chủ động** (`Tailwind` ×2 SPD trong **4 lượt**, `Icy Wind` -1 SPD cả 2 địch, `Thunder Wave` / `Nuzzle`, thời tiết `Swift Swim` / `Chlorophyll` / `Sand Rush`) đối đầu **Chậm đảo ngược** (`Trick Room` 5 lượt). |
| **Phân Tầng 1 — Phụ Bản Tổ Đội 4 Người (`Party Co-op 4P`)** | Áp dụng cho săn Alpha / phụ bản địa hình **`SQ-19` → `SQ-28`**, nhiệm vụ Co-op **`MQ-25`–`MQ-28`**, phòng thủ **`WE-11`** (Mecha-Boss Rhyperior **HP ×35**) và Tháp Bí Cảnh **`WE-12` Battle Tower Co-op (1P–4P)**. Phụ bản thường dùng Dynamic Scaling `×1.00 (1P) / ×1.65 (2P) / ×2.25 (3P) / ×2.80 (4P)`; Boss Alpha Đột Biến / Raid 4P rút gọn (như bản 4P của `WE-01` **HP ×22**) sở hữu thanh **HP ×15–30** và dựng **Khiên Năng Lượng (Raid Shield)** ở các ngưỡng 70% và 35% HP. Khi bật Khiên, chiêu Trạng thái trực tiếp lên Boss (`Screech`, `Fake Tears`, `Toxic`) bị chặn, NHƯNG chiêu **gây sát thương có hiệu ứng phụ** (`Acid Spray` -2 SpD, `Snarl` -1 SpA, `Mystical Fire` -1 SpA, `Lunge` -1 ATK, `Breaking Swipe` -1 ATK) và chiêu **buff đồng minh** (`Helping Hand`, `Life Dew`, `Heal Pulse`, `Reflect`, `Light Screen`) vẫn xuyên qua 100%! |
| **Phân Tầng 2 — Đại Chiến Boss Thế Giới 12 Người (`World Raid Boss 12P`: `WE-01` → `WE-04`)** | Đồng bộ chính xác `02_quests_and_events.md` Mục 5.2 Nhóm A: gồm **12 Người Chơi (3 Tổ Đội 4P Liên Kết)** cùng công phá chung thanh HP trong giới hạn 15 phút, chia **3 Pha Chiến Đấu** rõ ràng:<br>• **`WE-01` Mewtwo Giáp & Cuồng Nộ** (`#150`, BST 680): **Raid HP ×60** (12P; hoặc ×22 cho 4P), Pha 2 dựng 8 Thanh Khiên Ngoại Cảm phá bằng Bug/Ghost/Dark ×2.0.<br>• **`WE-02` Tam Đại Huyền Điểu** (`#144/#145/#146`, BST 580): **Raid HP ×45**, kích hoạt Thời tiết nguyên tố (`Snowscape`/`Rain Dance`/`Sunny Day`).<br>• **`WE-03` Mega Gengar Tháp Ma** (`#094`, BST 500 + Mega Aura): **Raid HP ×48**, +25% SpA Aura, cơ chế cảnh báo `Destiny Bond` tại 25% HP.<br>• **`WE-04` Dragonite Bão Tố** (`#149`, BST 600): **Raid HP ×50**, Lá Chắn Đa Vảy `Multiscale` đầu mỗi Pha (100% / 60% / 25% HP) cần 4 đòn liên hoàn phá vỏ.<br>Mỗi Tổ Đội 4P bên trong phòng 12P vẫn phối hợp theo đội hình 1–2 Support + 2–3 DPS chuẩn mực như Party Co-op 4P! |

### 5.2. Quy Chuẩn Vật Phẩm Chiến Đấu: Held Items PvE/Standard vs. 36 Bảo Vật Chiến Đấu PvP Rank (`03`)

Để bảo đảm nhất quán 100% với **Mục 5.1 & 5.3 của `03_types_and_elemental_gear.md`** (Tường Lửa PvE/PvP & Anti-Pay-to-Win), hệ thống vật phẩm cầm tay (Held Items) trong các đội hình mẫu dưới đây phân tách rạch ròi theo **2 Môi Trường Thi Đấu**:

| Tiêu Chí | PvE / Cốt Truyện / Boss Raid / Battle Tower (`WE-12`) & Standard Sandbox | PvP Xếp Hạng Chính Thức (`WE-09` Ranked Singles & VGC Doubles — Module 03) |
| :--- | :--- | :--- |
| **Danh mục Vật phẩm Cho phép** | **Held Items truyền thống** (mua tại BP Shop `WE-12` hoặc nhặt cốt truyện): `Choice Band/Specs/Scarf` (+50%), `Life Orb` (+30%), `Focus Sash`, `Leftovers`, `Assault Vest`, `Weakness Policy`, `Eviolite`, `Damp/Heat/Smooth Rock`, `Heavy-Duty Boots`, `Black Sludge`, `Rocky Helmet`, `Mental Herb`, `Safety Goggles`, `Loaded Dice`, `White Herb`, `Sitrus/Figy Berry`. | **36 Bảo Vật Chiến Đấu (`RLC-NOR-01` → `RLC-FAI-02`, 2 món × 18 Hệ)** — mua 100% miễn phí bằng 40 BP/món hoặc thuê miễn phí từ *Competitive Rental Box*. Các Held Items vượt trần sát thương (`Choice Band/Specs +50%`, `Life Orb +30%`) **KHÔNG áp dụng** trên thang điểm PvP Rank chuẩn `03`. |
| **Trần Cân Bằng Cứng (Hard Cap)** | Theo chuẩn nguyên tác từng vật phẩm; cho phép combo bùng nổ sát thương lớn để săn Boss Raid HP ×30–60. | **Khóa cứng ở tầng Battle Engine**: Bảo vật Công (`RLC-*-01`) tăng sát thương **≤ `+20%` (`1.20×`)**; Bảo vật Thủ (`RLC-*-02`) giảm tối đa **`-35%` (`0.65×`)** sát thương đòn siêu khắc đầu tiên (**1 lần/trận**) hoặc cung cấp tiện ích chiến thuật cân bằng. |
| **Luật Không Trùng (`Item Clause`) & Trang Phục HLV** | PvE tự do; Battle Tower `WE-12` áp dụng Item Clause; Trang phục HLV bật 100% tiện ích PvE. | **Bắt buộc Relic / Item Clause** (không trùng mã `RLC-*` trong 6 Pokémon) + **TẮT 100% chỉ số & Set Bonus Trang phục HLV** (chỉ giữ Transmog thẩm mỹ). |

**Bảng Ánh Xạ Nhanh Held Items PvE ↔ Bảo Vật Chiến Đấu PvP Rank (`03` Mục 5.1):**

| Nhu Cầu Chiến Thuật | Held Item PvE / Standard | Bảo Vật Chiến Đấu PvP Rank Tương Ứng (`03_types_and_elemental_gear.md`) |
| :--- | :--- | :--- |
| **Miễn 4 Bẫy Sân (`Stealth Rock`/`Spikes`)** | `Heavy-Duty Boots` | **`RLC-FLY-02` Cloudstep Hazard Boots** (*Ủng Vân Bộ Xuyên Bẫy* — miễn hoàn toàn 4 bẫy sân) |
| **Chống điểm yếu ×4 Hỏa / ×4 Đất** | `Occa / Shuca Berry` / `Focus Sash` | **`RLC-STE-02` Thermite-Proof Alloy Core** (giảm `35%` đòn Fire/Ground/Fighting đầu tiên + miễn Burn — cực hợp `Scizor`, `Magnezone`) |
| **Chống điểm yếu ×4 Băng / Nước / Cỏ** | `Yache Berry` / `Focus Sash` | **`RLC-GRO-02` Permafrost-Proof Slab** (giảm `35%` đòn Ice/Water/Grass đầu tiên — bảo kê `Garchomp`, `Rhyperior`) |
| **Hồi `1/16` HP/lượt cho hệ Độc** | `Black Sludge` | **`RLC-POI-02` Miasma Regrowth Vial** (hồi `1/16` HP/lượt cho hệ Poison + giảm `25%` đòn siêu khắc Ground/Psychic đầu tiên khi HP > 75%) |
| **Tăng Hỏa lực Hệ (Thay Choice/Life Orb)** | `Life Orb` (+30%) / `Choice Band/Specs` (+50%) | **`RLC-*-01`** đúng hệ (trần `+14%` → `+20%` kèm hiệu ứng phụ: `RLC-WAT-01`, `RLC-FIR-01`, `RLC-GRA-01`, `RLC-GRO-01`, `RLC-PSY-01`, `RLC-GHO-01`, `RLC-DRA-01`, `RLC-FAI-01`, `RLC-ICE-01`, `RLC-FIG-01`, `RLC-BUG-01`, `RLC-ROC-01`, `RLC-STE-01`, `RLC-NOR-01`) |
| **Sống sót đòn khắc hệ để Setup / Trick Room** | `Focus Sash` / `Weakness Policy` / `Eviolite` | **`RLC-*-02`** đúng hệ (giảm `35%` đòn siêu khắc đầu tiên 1 lần/trận: `RLC-GHO-02`, `RLC-PSY-02`, `RLC-ROC-02`, `RLC-FIG-02`, `RLC-DAR-02`, `RLC-NOR-02`, `RLC-WAT-02`, `RLC-FIR-02`, `RLC-GRA-02`, `RLC-BUG-02`, `RLC-FAI-02`) |

*(Trong tất cả 6 Đội hình Mẫu dưới đây, mỗi Pokémon đều ghi rõ cả **Vật Phẩm PvE / Standard** lẫn **Bảo Vật PvP Rank (`RLC-*`)** — và cả 6 Bảo vật trong mỗi đội đều tuân thủ nghiêm ngặt `Relic / Item Clause` không trùng mã!)*

### 5.3. Đội Hình Mẫu 1: Rain Team — Đội hình Mưa Rào (Drizzle & Swift Swim)

**Triết lý vận hành**: Tận dụng thời tiết Mưa Rào (**5 lượt** chuẩn Engine; **8 lượt** với Damp Rock trong PvE/Standard — 1.5× sát thương Water, 0.5× sát thương Fire, 100% chính xác cho `Thunder` & `Hurricane`) để nhân đôi Tốc độ các Sweeper có nội tại `Swift Swim` và áp đảo đối phương ngay từ lượt đầu.

| Pokémon | Hệ | Chỉ Số Gốc (HP / ATK / DEF / SpA / SpD / SPD — BST) | Nội Tại Chuẩn | Bộ 4 Chiêu Thức | Vật Phẩm (PvE/Std • PvP Rank `03`) | Vai Trò Trong Đội |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- |
| **Politoed** ({pid_str('politoed')}) | Water | {stat_str('politoed')} | **Drizzle** (HA) | `Scald`, `Icy Wind`, `Helping Hand`, `Protect` | PvE: `Damp Rock`<br>PvP: `RLC-WAT-02` | Kích Mưa (Drizzle) + hỗ trợ kiểm soát tốc độ bằng `Icy Wind` và khuếch đại sát thương đồng minh bằng `Helping Hand`. |
| **Kingdra** ({pid_str('kingdra')}) | Water / Dragon | {stat_str('kingdra')} | **Swift Swim** | `Hydro Pump`, `Draco Meteor`, `Ice Beam`, `Protect` | PvE: `Life Orb`<br>PvP: `RLC-WAT-01` | Sweeper Đặc biệt hàng đầu dưới Mưa (SPD 85 ×2 vượt mọi đối thủ), chỉ yếu Dragon và Fairy; `RLC-WAT-01` cộng +18% Water & hồi 5% HP dưới Mưa. |
| **Kabutops** ({pid_str('kabutops')}) | Rock / Water | {stat_str('kabutops')} | **Swift Swim** | `Liquidation`, `Rock Slide`, `Aqua Jet`, `Swords Dance` | PvE: `Focus Sash`<br>PvP: `RLC-ROC-01` | Sweeper Vật lý tốc độ kép dưới Mưa, nghiền nát tường phép như Blissey và bắn `Rock Slide` (98% Acc với `RLC-ROC-01`) gây choáng trong 2v2. |
| **Zapdos** ({pid_str('zapdos')}) | Electric / Flying | {stat_str('zapdos')} | **Static** (HA) | `Thunder`, `Hurricane`, `Tailwind`, `Roost` | PvE: `Heavy-Duty Boots`<br>PvP: `RLC-FLY-02` | Hưởng trọn combo `Thunder` + `Hurricane` tất trúng dưới Mưa, khắc chế hoàn toàn hệ Water/Grass đối địch và bật `Tailwind` 4 lượt; miễn bẫy sân nhờ `RLC-FLY-02`. |
| **Scizor** ({pid_str('scizor')}) | Bug / Steel | {stat_str('scizor')} | **Technician** | `Bullet Punch`, `U Turn`, `Knock Off`, `Close Combat` | PvE: `Choice Band`<br>PvP: `RLC-STE-02` | Sát thủ dọn dẹp kháng Grass/Fairy/Ice; dùng **`Close Combat`** (thay `Swords Dance` để tránh khóa chiêu Choice Band; nếu muốn mang `Swords Dance` hãy đổi sang `Leftovers`/`Life Orb` hoặc PvP **`RLC-STE-02 Thermite-Proof Alloy Core`** cắt thêm 35% điểm yếu ×4 Fire). |
| **Tentacruel** ({pid_str('tentacruel')}) | Water / Poison | {stat_str('tentacruel')} | **Rain Dish** (HA) | `Scald`, `Sludge Bomb`, `Rapid Spin`, `Toxic Spikes` | PvE: `Black Sludge`<br>PvP: `RLC-POI-02` | Dọn sạch bẫy sân bằng `Rapid Spin`, hồi `1/16` HP mỗi lượt nhờ `Rain Dish` + `Black Sludge`/`RLC-POI-02` và xử lý hệ Fairy/Grass. |

**Combo Tiêu Biểu (2v2 & Co-op Raid)**:
- **Politoed (`Helping Hand`) + Kingdra (`Hydro Pump`)**: Bùng nổ sát thương hệ Nước hưởng 1.5× STAB × 1.5× Mưa × 1.5× Helping Hand × (1.3× Life Orb ở PvE hoặc 1.18× `RLC-WAT-01` ở PvP Rank), hạ gục ngay cả mục tiêu kháng nước!
- **Politoed (`Drizzle`) + Zapdos (`Thunder` + `Hurricane`)**: Cặp đôi tấn công điện-gió không bao giờ trượt, tiêu diệt gọn mọi tường hệ Grass/Water cố gắng chặn Rain Team.
- **Co-op Raid Synergy (Party 4P & World Raid 12P)**: Politoed giữ Mưa + dùng `Helping Hand` / `Scald` gây Bỏng giảm công vật lý Boss; Kingdra và Kabutops xả STAB Nước liên hoàn phá khiên Boss cực nhanh (đặc biệt hiệu quả trước Boss Moltres `WE-02` & Rhyperior `WE-11`).

**Điểm Yếu & Cách Khắc Chế**: Dễ bị gián đoạn bởi đối thủ cướp thời tiết (`Drought` Ninetales, `Sand Stream` Tyranitar), nội tại `Neutralizing Gas` (Weezing) hoặc `Cloud Nine` (Golduck) và các tường kháng Nước-Băng có `Freeze-Dry` (Lapras, Glaceon). Luôn giữ Politoed khỏe mạnh để gọi lại Mưa.

### 5.4. Đội Hình Mẫu 2: Sun Team — Đội hình Nắng Gắt (Drought & Chlorophyll / Solar Power)

**Triết lý vận hành**: Triệu hồi Nắng Gắt (**5 lượt** chuẩn Engine; **8 lượt** với Heat Rock ở PvE/Standard — 1.5× sát thương Fire, 0.5× sát thương Water, `Solar Beam` bắn ngay trong 1 lượt, hồi 66.7% HP với `Morning Sun` / `Synthesis`) kết hợp mũi nhọn siêu tốc `Chlorophyll` và hỏa lực hạt nhân `Solar Power`.

| Pokémon | Hệ | Chỉ Số Gốc (HP / ATK / DEF / SpA / SpD / SPD — BST) | Nội Tại Chuẩn | Bộ 4 Chiêu Thức | Vật Phẩm (PvE/Std • PvP Rank `03`) | Vai Trò Trong Đội |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- |
| **Ninetales** ({pid_str('ninetales')}) | Fire | {stat_str('ninetales')} | **Drought** (HA) | `Heat Wave`, `Solar Beam`, `Will O Wisp`, `Protect` | PvE: `Heat Rock`<br>PvP: `RLC-FIR-02` | Kích Nắng (Drought), SPD 100 nhanh hơn hầu hết Weather Setter khác, thiêu đốt Physical Sweeper địch bằng `Will-O-Wisp`; `RLC-FIR-02` giảm 35% đòn Water/Rock đầu tiên & hồi 10% HP dưới Nắng. |
| **Venusaur** ({pid_str('venusaur')}) | Grass / Poison | {stat_str('venusaur')} | **Chlorophyll** (HA) | `Solar Beam`, `Sludge Bomb`, `Earth Power`, `Sleep Powder` | PvE: `Life Orb`<br>PvP: `RLC-GRA-01` | Sweeper nhanh nhất đội dưới Nắng (SPD 80 ×2), ru ngủ sớm mối đe dọa bằng `Sleep Powder` rồi quét sạch bằng bộ 3 chiêu phủ toàn diện Cỏ-Độc-Đất. |
| **Charizard** ({pid_str('charizard')}) | Fire / Flying | {stat_str('charizard')} | **Solar Power** (HA) | `Heat Wave`, `Fire Blast`, `Air Slash`, `Solar Beam` | PvE: `Choice Specs`<br>PvP: `RLC-FIR-01` | Pháo đài hỏa lực đặc biệt mạnh nhất dưới Nắng: SpA 109 × 1.5× Solar Power × 1.5× Nắng × 1.5× STAB quét tan cả 2 địch bằng `Heat Wave` (ưu tiên `RLC-FLY-02` nếu chơi Singles 6v6 sợ Stealth Rock). |
| **Exeggutor** ({pid_str('exeggutor')}) | Grass / Psychic | {stat_str('exeggutor')} | **Chlorophyll** | `Expanding Force`, `Leaf Storm`, `Sleep Powder`, `Trick Room` | PvE: `Focus Sash`<br>PvP: `RLC-PSY-01` | Sở hữu SpA 125 cực khủng, vừa đánh siêu tốc dưới Nắng vừa là công tắc dự phòng bật `Trick Room` phản đòn đội hình tốc độ cao. |
| **Arcanine** ({pid_str('arcanine')}) | Fire | {stat_str('arcanine')} | **Intimidate** | `Flare Blitz`, `Extreme Speed`, `Snarl`, `Morning Sun` | PvE: `Safety Goggles`<br>PvP: `RLC-NOR-01` | Trụ cột bảo kê 2v2 với `Intimidate` + `Snarl` làm tê liệt công hai chiều của địch, hồi 66.7% HP mỗi lần dùng `Morning Sun` dưới Nắng và dứt điểm với `Extreme Speed` (+18% từ `RLC-NOR-01`). |
| **Garchomp** ({pid_str('garchomp')}) | Dragon / Ground | {stat_str('garchomp')} | **Rough Skin** (HA) | `Earthquake`, `Dragon Claw`, `Rock Slide`, `Stealth Rock` | PvE: `Rocky Helmet`<br>PvP: `RLC-GRO-02` | Che chắn hoàn hảo mọi điểm yếu của Sun Team (hệ Fire đối địch, hệ Rock, Tyranitar và Pokémon có `Flash Fire`); **`RLC-GRO-02 Permafrost-Proof Slab`** giúp sống sót trước đòn ×4 Ice đầu tiên! |

**Combo Tiêu Biểu (2v2 & Co-op Raid)**:
- **Ninetales (`Drought`) + Charizard (`Solar Power` + `Heat Wave`)**: Mở màn tung `Heat Wave` đôi hủy diệt cả hai đối thủ chỉ trong lượt 1 (kết hợp `Solar Beam` 1 lượt xử lý hệ Nước/Đá ngay lập tức).
- **Ninetales (`Drought`) + Venusaur (`Chlorophyll` + `Sleep Powder` / `Growth`)**: Venusaur đi trước gần như mọi Pokémon không có ưu tiên, ru ngủ mối đe dọa lớn nhất hoặc bật `Growth` (+2 ATK, +2 SpA dưới Nắng!) để càn quét toàn sân.
- **Co-op Raid Synergy (Party 4P & World Raid 12P)**: Arcanine giảm công Boss bằng `Intimidate` & `Snarl` trong khi hồi đầy bằng `Morning Sun`; Charizard và Venusaur dồn hỏa lực Lửa/Cỏ gấp 2.25× dưới Nắng (rất mạnh khi đối đầu Articuno `WE-02` để cắt `Snowscape`!).

**Điểm Yếu & Cách Khắc Chế**: Rất sợ bẫy `Stealth Rock` (Charizard mất 50% HP nếu không đeo `Heavy-Duty Boots` / `RLC-FLY-02`), đối thủ có `Flash Fire` (Arcanine, Flareon) và đội Rain/Sand cướp thời tiết. Nên chuẩn bị `Earth Power` (Venusaur) và `Earthquake` (Garchomp) để dứt điểm hệ Lửa/Đá địch.

### 5.5. Đội Hình Mẫu 3: Sandstorm Team — Đội hình Bão Cát (Sand Stream & Sand Rush / Solid Rock)

**Triết lý vận hành**: Xây dựng thế trận công-thủ toàn diện dưới Bão Cát (**5 lượt** chuẩn Engine; **8 lượt** với Smooth Rock ở PvE/Standard): bào mòn `1/16` HP đối thủ mỗi lượt (phá Focus Sash & Multiscale), tăng `+50%` Phòng thủ Đặc biệt (SpD) cho toàn bộ Pokémon hệ Rock, và kích hoạt `Sand Rush` / `Sand Veil` kết hợp miễn nhiễm bão cát của hệ Ground, Steel và `Magic Guard`.

| Pokémon | Hệ | Chỉ Số Gốc (HP / ATK / DEF / SpA / SpD / SPD — BST) | Nội Tại Chuẩn | Bộ 4 Chiêu Thức | Vật Phẩm (PvE/Std • PvP Rank `03`) | Vai Trò Trong Đội |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- |
| **Tyranitar** ({pid_str('tyranitar')}) | Rock / Dark | {stat_str('tyranitar')} | **Sand Stream** | `Rock Slide`, `Crunch`, `Knock Off`, `Stealth Rock` | PvE: `Smooth Rock`<br>PvP: `RLC-DAR-02` | Kích Bão Cát (BST 600), hưởng +50% SpD biến thành tường chống phép siêu cứng, rải `Stealth Rock` & phá đồ địch; `RLC-DAR-02` giảm 35% đòn ×4 Fighting đầu tiên! |
| **Sandslash** ({pid_str('sandslash')}) | Ground | {stat_str('sandslash')} | **Sand Rush** (HA) | `Earthquake`, `Rock Slide`, `Swords Dance`, `Rapid Spin` | PvE: `Life Orb`<br>PvP: `RLC-GRO-01` | Sweeper tốc độ ×2 dưới Bão Cát, kết hợp bộ phủ hệ Đất-Đá không góc chết (EdgeQuake) và tự dọn bẫy sân bằng `Rapid Spin`; `RLC-GRO-01` còn giúp `Earthquake` xuyên giảm sát thương của `Grassy Terrain` dưới Bão Cát! |
| **Garchomp** ({pid_str('garchomp')}) | Dragon / Ground | {stat_str('garchomp')} | **Sand Veil** | `Earthquake`, `Scale Shot`, `Fire Fang`, `Swords Dance` | PvE: `Loaded Dice`<br>PvP: `RLC-GRO-02` | Mũi nhọn rồng BST 600 miễn sát thương Bão Cát, tăng né tránh dưới cát và càn quét bằng `Scale Shot` (+1 SPD) + `Earthquake`; bảo kê ×4 Ice bằng `RLC-GRO-02`. |
| **Rhyperior** ({pid_str('rhyperior')}) | Ground / Rock | {stat_str('rhyperior')} | **Solid Rock** | `High Horsepower`, `Rock Slide`, `Megahorn`, `Protect` | PvE: `Weakness Policy`<br>PvP: `RLC-ROC-02` | ATK 140, DEF 130, nhận +50% SpD từ Bão Cát và giảm 25% sát thương khắc hệ nhờ `Solid Rock` — sống sót trước đòn ×4 Nước/Cỏ để kích hoạt `Weakness Policy` (PvE) hoặc `+1 DEF` dưới Bão Cát với `RLC-ROC-02` (PvP)! |
| **Steelix** ({pid_str('steelix')}) | Steel / Ground | {stat_str('steelix')} | **Sheer Force** (HA) | `Iron Head`, `Body Press`, `Iron Defense`, `Curse` | PvE: `Leftovers`<br>PvP: `RLC-STE-01` | Tường thép DEF 200 miễn sát thương Bão Cát, khóa chặt mọi Physical Attacker và nghiền nát địch bằng `Iron Defense` + `Body Press` hoặc `Iron Head` Sheer Force. |
| **Clefable** ({pid_str('clefable')}) | Fairy | {stat_str('clefable')} | **Magic Guard** | `Moonblast`, `Flamethrower`, `Calm Mind`, `Soft Boiled` | PvE: `Life Orb`<br>PvP: `RLC-FAI-01` | Lá chắn phòng thủ che điểm yếu Giác Đấu/Rồng/Cỏ cho cả đội; miễn sát thương Bão Cát & phản lực Life Orb nhờ `Magic Guard`, và dùng **`Soft Boiled`** (hồi ổn định **50% HP** bất chấp Bão Cát — tuyệt đối không dùng `Moonlight` vốn bị tụt xuống 25% HP trong Bão Cát; có thể chọn `Wish` + `Protect` làm phương án thay thế). |

**Combo Tiêu Biểu (2v2 & Co-op Raid)**:
- **Tyranitar (`Sand Stream`) + Sandslash (`Sand Rush` + `Rock Slide` / `Earthquake`)**: Áp lực choáng kép từ `Rock Slide` liên tục trong khi Bão Cát tự động phá sạch Focus Sash của kẻ địch.
- **Rhyperior (`Solid Rock` + `Weakness Policy` / `RLC-ROC-02`) + Clefable (`Follow Me` / `Moonblast`)**: Clefable bảo kê hoặc kiểm soát hệ Giác Đấu/Rồng trong khi Rhyperior hứng đòn khắc hệ nhẹ để phản công quét sân bằng `Rock Slide`.
- **Co-op Raid Synergy (Party 4P & World Raid 12P)**: Tyranitar + Rhyperior là ngôi sao khắc chế cứng **Tam Đại Huyền Điểu `WE-02`** (đánh ×4.0 Rock vào Articuno & Moltres và ×2.0 vào Zapdos trong khi Bão Cát cộng +50% SpD chống chịu cực bền!); Steelix tích `Iron Defense` xả `Body Press` siêu mạnh không ngại debuff ATK của Boss.

**Điểm Yếu & Cách Khắc Chế**: Yếu trước các đội Rain Team áp đảo (cùng lúc cướp thời tiết và đánh khắc hệ Nước ×2/×4 lên Tyranitar, Sandslash, Rhyperior) và các Fighting Sweeper mạnh (Lucario, Machamp). Clefable và Garchomp là chìa khóa xử lý hệ Giác Đấu và Nước.

### 5.6. Đội Hình Mẫu 4: Trick Room Team — Đội hình Không Gian Đảo Ngược (Slow Sweeper Control)

**Triết lý vận hành**: Đảo ngược hoàn toàn quy luật Tốc độ trong 5 lượt bằng `Trick Room` (ưu tiên -7): biến những quái vật siêu chậm (SPD 30–55) nhưng sở hữu HP, ATK và Phòng thủ khổng lồ như Snorlax, Rhyperior, Slowbro và Machamp thành những sát thủ đánh trước tuyệt đối!

| Pokémon | Hệ | Chỉ Số Gốc (HP / ATK / DEF / SpA / SpD / SPD — BST) | Nội Tại Chuẩn | Bộ 4 Chiêu Thức | Vật Phẩm (PvE/Std • PvP Rank `03`) | Vai Trò Trong Đội |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- |
| **Mimikyu Disguised** ({pid_str('mimikyu-disguised')}) | Ghost / Fairy | {stat_str('mimikyu-disguised')} | **Disguise** | `Trick Room`, `Play Rough`, `Shadow Sneak`, `Will O Wisp` | PvE: `Mental Herb`<br>PvP: `RLC-GHO-02` | Người bật `Trick Room` đáng tin cậy nhất lượt 1: hấp thụ đòn đầu nhờ `Disguise` và giải `Taunt` tức thì bằng `Mental Herb` (PvE) hoặc chống đòn Ghost/Dark bằng `RLC-GHO-02` (PvP). |
| **Porygon2** ({pid_str('porygon2')}) | Normal | {stat_str('porygon2')} | **Download** | `Trick Room`, `Tri Attack`, `Ice Beam`, `Recover` | PvE: `Eviolite`<br>PvP: `RLC-NOR-02` | Tường trung tâm siêu trâu với `Eviolite` (+50% DEF & SpD ở PvE) hoặc `RLC-NOR-02` (giảm 35% đòn Fighting +1 DEF ở PvP), giữ nhịp bật lại `Trick Room` lần 2–3 và hồi máu bằng `Recover`. |
| **Slowbro** ({pid_str('slowbro')}) | Water / Psychic | {stat_str('slowbro')} | **Oblivious** | `Trick Room`, `Scald`, `Psychic`, `Slack Off` | PvE: `Leftovers`<br>PvP: `RLC-PSY-02` | SPD 30 cực thấp, miễn nhiễm hoàn toàn `Taunt` và `Intimidate` nhờ `Oblivious` — gần như không thể bị ngăn cản khi dựng `Trick Room`! |
| **Snorlax** ({pid_str('snorlax')}) | Normal | {stat_str('snorlax')} | **Gluttony** (HA) | `Belly Drum`, `Body Slam`, `High Horsepower`, `Protect` | PvE: `Figy Berry`<br>PvP: `RLC-NOR-01` | Quái vật quét sân số 1 trong Trick Room (HP 160, ATK 110, SPD 30): bật `Belly Drum` (+6 ATK), ăn ngay `Figy Berry` nhờ `Gluttony` (PvE) hoặc xả `Body Slam` +18% từ `RLC-NOR-01` (PvP) rồi 1-shot mọi đối thủ! |
| **Rhyperior** ({pid_str('rhyperior')}) | Ground / Rock | {stat_str('rhyperior')} | **Solid Rock** | `Earthquake`, `Rock Slide`, `Hammer Arm`, `Protect` | PvE: `Weakness Policy`<br>PvP: `RLC-ROC-02` | SPD 40, ATK 140: tung `Hammer Arm` tự giảm SPD càng giúp đánh sớm hơn trong Trick Room, kết hợp `Earthquake` và `Rock Slide` hủy diệt 2v2. |
| **Machamp** ({pid_str('machamp')}) | Fighting (Giác Đấu) | {stat_str('machamp')} | **No Guard** | `Dynamic Punch`, `Stone Edge`, `Bullet Punch`, `Wide Guard` | PvE: `Sitrus Berry`<br>PvP: `RLC-FIG-02` | SPD 55, ATK 130: xả `Dynamic Punch` 100% trúng vừa gây 100 STAB vừa 100% Hỗn loạn, đồng thời bảo vệ đồng đội bằng **`Wide Guard`** nhờ dùng **`Sitrus Berry`** / `Focus Sash` / `RLC-FIG-02` *(lưu ý kỹ thuật: KHÔNG mang `Assault Vest` chung với `Wide Guard` vì `Assault Vest` cấm toàn bộ chiêu Status; nếu muốn dùng `Assault Vest` ở 1v1 thì đổi `Wide Guard` → **`Knock Off`** hoặc **`Ice Punch`**)*. |

**Combo Tiêu Biểu (2v2 & Co-op Raid)**:
- **Mimikyu (`Disguise` + `Trick Room`) + Snorlax (`Belly Drum` + `Gluttony`)**: Lượt 1 Snorlax bật `Belly Drum` ăn ngay Berry về gần đầy máu trong khi Mimikyu chắc chắn bật xong `Trick Room`; từ lượt 2 Snorlax (+6 ATK, SPD 30) đi đầu tiên quét sạch cả sân!
- **Slowbro (`Oblivious` + `Trick Room`) + Rhyperior (`Rock Slide` / `Earthquake`) + Machamp (`Wide Guard`)**: Slowbro miễn nhiễm Taunt mở Trick Room, Machamp chặn chiêu đánh lan của địch bằng `Wide Guard`, còn Rhyperior xả sát thương diện rộng và tự hạ SPD bằng `Hammer Arm`.
- **Co-op Raid Synergy (Party 4P & World Raid 12P)**: Khi đối đầu Boss siêu tốc (`WE-01` Mewtwo SPD 130, `WE-03` Mega Gengar SPD 110, Dragapult SPD 142), bật `Trick Room` giúp toàn bộ đồng đội máu trâu ra đòn trước Boss liên tục trong 5 lượt để kịp hồi máu và phá khiên!

**Điểm Yếu & Cách Khắc Chế**: Khắc tinh lớn nhất là chiêu `Imprison` + `Trick Room` (Gardevoir/Alakazam), chiêu ép đổi ưu tiên âm (`Roar`, `Whirlwind`, `Dragon Tail`), `Taunt` nhắm vào Porygon2 và lối chơi câu 5 lượt Trick Room bằng `Protect` liên tiếp. Cần dự phòng `Shadow Sneak` / `Bullet Punch` khi hết lượt Trick Room.

### 5.7. Đội Hình Mẫu 5: Hyper Offense Setup — Đội hình Tấn Công Siêu Tốc & Tích Lũy (Hazard Lead & Sweep)

**Triết lý vận hành**: Áp đặt nhịp độ nghẹt thở ngay từ lượt 1: dùng Hazard Lead rải `Stealth Rock` kết hợp dồn sát thương, sau đó tung liên tiếp 5 Setup Sweeper cực mạnh buộc đối thủ không kịp hồi máu hay phòng thủ — chỉ cần đối thủ sơ hở 1 lượt là mất trắng trận đấu!

| Pokémon | Hệ | Chỉ Số Gốc (HP / ATK / DEF / SpA / SpD / SPD — BST) | Nội Tại Chuẩn | Bộ 4 Chiêu Thức | Vật Phẩm (PvE/Std • PvP Rank `03`) | Vai Trò Trong Đội |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- |
| **Kleavor** ({pid_str('kleavor')}) | Bug / Rock | {stat_str('kleavor')} | **Sharpness** (HA) | `Stone Axe`, `X Scissor`, `Night Slash`, `U Turn` | PvE: `Focus Sash`<br>PvP: `RLC-BUG-02` | Lead mở màn xuất sắc nhất Roster: dùng `Stone Axe` (97.5 sức mạnh nhờ `Sharpness`) vừa đấm cực đau vừa tự động rải `Stealth Rock` xuyên `Taunt`! |
| **Cloyster** ({pid_str('cloyster')}) | Water / Ice | {stat_str('cloyster')} | **Skill Link** | `Shell Smash`, `Icicle Spear`, `Rock Blast`, `Ice Shard` | PvE: `White Herb`<br>PvP: `RLC-ICE-01` | Cỗ máy càn quét 1 lượt: bật `Shell Smash` (+2 ATK/+2 SpA/+2 SPD; `White Herb` xóa debuff giáp ở PvE), sau đó xả 5 phát `Icicle Spear` (125 STAB) / `Rock Blast` phá tan mọi Focus Sash & Multiscale! |
| **Dragonite** ({pid_str('dragonite')}) | Dragon / Flying | {stat_str('dragonite')} | **Multiscale** (HA) | `Dragon Dance`, `Extreme Speed`, `Outrage`, `Earthquake` | PvE: `Heavy-Duty Boots`<br>PvP: `RLC-FLY-02` | BST 600, giảm 50% sát thương khi đầy máu nhờ `Multiscale` (bảo toàn 100% khỏi `Stealth Rock` nhờ `Heavy-Duty Boots` / **`RLC-FLY-02 Cloudstep Hazard Boots`**) để bật 1–2 lần `Dragon Dance` rồi dứt điểm toàn sân bằng `Extreme Speed` (+2)! |
| **Dragapult** ({pid_str('dragapult')}) | Dragon / Ghost | {stat_str('dragapult')} | **Infiltrator** | `Draco Meteor`, `Shadow Ball`, `Flamethrower`, `U Turn` | PvE: `Choice Specs`<br>PvP: `RLC-GHO-01` | Tốc độ 142 nhanh nhất nhóm Sweeper, xuyên qua hoàn toàn Screens & Substitute nhờ `Infiltrator`; vận hành **Special Specs** tối ưu toàn diện với `Draco Meteor`, `Shadow Ball`, `Flamethrower` + `U Turn` giữ nhịp *(lưu ý: nếu chọn bộ Vật lý `Dragon Darts` / `Phantom Force` / `Sucker Punch` / `U Turn` thì phải đổi sang **`Choice Band`** hoặc `RLC-DRA-01`, tuyệt đối không ghép `Choice Specs` với 3 chiêu Vật lý!)*. |
| **Annihilape** ({pid_str('annihilape')}) | Fighting / Ghost | {stat_str('annihilape')} | **Defiant** (HA) | `Bulk Up`, `Rage Fist`, `Drain Punch`, `Taunt` | PvE: `Leftovers`<br>PvP: `RLC-FIG-01` | Quái vật phá Stall và trừng phạt `Intimidate` (+2 ATK nhờ `Defiant`); chịu vài đòn tích `Rage Fist` lên 150–350 sức mạnh rồi tự hồi đầy bằng `Drain Punch`! |
| **Alakazam** ({pid_str('alakazam')}) | Psychic | {stat_str('alakazam')} | **Magic Guard** (HA) | `Nasty Plot`, `Psychic`, `Focus Blast`, `Shadow Ball` | PvE: `Life Orb`<br>PvP: `RLC-PSY-01` | Sát thủ phép SpA 135, SPD 120: cầm `Life Orb` (PvE) tăng +30% sát thương không mất 10% HP nhờ `Magic Guard`, hoặc cầm `RLC-PSY-01` (PvP) xuyên giảm nửa sát thương `Light Screen` trên Psychic Terrain! |

**Combo Tiêu Biểu (2v2 & Co-op Raid)**:
- **Kleavor (`Stone Axe` + `U-turn`) → Dragonite (`Dragon Dance`) / Cloyster (`Shell Smash`)**: Rải bẫy đá ngay lượt 1 để phá toàn bộ Focus Sash và Multiscale của đối thủ, mở đường cho bộ ba Sweeper quét sạch.
- **Dragapult (`U-turn` / `Shadow Ball`) + Annihilape (`Defiant` + `Rage Fist`)**: Áp lực công Song hệ Ma-Rồng-Giác Đấu không góc chết; trong 2v2 thậm chí có thể dùng chiêu yếu đa đòn đánh nhẹ sang đồng minh Annihilape để đẩy nhanh sức mạnh `Rage Fist` lên 250–350!
- **Co-op Raid Synergy (Party 4P & World Raid 12P)**: Annihilape (`Bulk Up` + `Rage Fist`) và Cloyster (`Icicle Spear` 5 phát phá ngay Lá Chắn Đa Vảy 4-hit của Dragonite `WE-04` kèm ×4.0 Ice!) là hai mũi nhọn PvE Raid mạnh bậc nhất game.

**Điểm Yếu & Cách Khắc Chế**: Gặp khó khăn trước tường có nội tại `Unaware` (Clefable), `Ditto` (`Imposter` + Choice Scarf cướp toàn bộ chỉ số Setup), `Haze` / `Clear Smog` và đội Trick Room bật thành công. Sử dụng `Taunt` trên Annihilape và `Infiltrator` trên Dragapult để bẻ gãy phòng tuyến địch.

### 5.8. Đội Hình Mẫu 6: Stall / Hazard Control — Đội hình Phòng Thủ Bào Mòn & Kiểm Soát Bẫy Sân

**Triết lý vận hành**: Xây dựng bức tường phòng thủ đa tầng không thể xuyên phá kết hợp hồi phục vô tận (`Regenerator`, `Soft-Boiled`, `Slack Off`, `Wish`), loại bỏ vật phẩm địch (`Knock Off`), rải tầng tầng lớp lớp bẫy sân (`Stealth Rock`, `Toxic Spikes`) và bào mòn toàn bộ đội hình đối phương đến kiệt quệ PP và HP.

| Pokémon | Hệ | Chỉ Số Gốc (HP / ATK / DEF / SpA / SpD / SPD — BST) | Nội Tại Chuẩn | Bộ 4 Chiêu Thức | Vật Phẩm (PvE/Std • PvP Rank `03`) | Vai Trò Trong Đội |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- |
| **Blissey** ({pid_str('blissey')}) | Normal | {stat_str('blissey')} | **Natural Cure** | `Soft Boiled`, `Seismic Toss`, `Toxic`, `Aromatherapy` | PvE: `Heavy-Duty Boots`<br>PvP: `RLC-NOR-02` | Bức tường chống phép bất bại (HP 255, SpD 135), chữa trạng thái cả đội bằng `Aromatherapy`, tự rửa trạng thái nhờ `Natural Cure` và rải `Toxic` ổn định. |
| **Clefable** ({pid_str('clefable')}) | Fairy | {stat_str('clefable')} | **Unaware** (HA) | `Moonblast`, `Soft Boiled`, `Stealth Rock`, `Calm Mind` | PvE: `Leftovers`<br>PvP: `RLC-FAI-02` | Chốt chặn chống Setup tối thượng: nội tại `Unaware` xóa bỏ hoàn toàn giá trị của `Swords Dance`, `Dragon Dance`, `Shell Smash` và `Nasty Plot`! Dùng `Soft Boiled` (ổn định 50% HP trước cả đối thủ đổi thời tiết, thay thế `Moonlight`) kiêm rải `Stealth Rock`. |
| **Slowbro** ({pid_str('slowbro')}) | Water / Psychic | {stat_str('slowbro')} | **Regenerator** (HA) | `Scald`, `Slack Off`, `Future Sight`, `Teleport` | PvE: `Heavy-Duty Boots`<br>PvP: `RLC-PSY-02` | Tường vật lý DEF 110: tạo áp lực kép bằng `Future Sight`, gây Bỏng bằng `Scald`, tự hồi 33.3% HP mỗi lần rút nhờ `Regenerator` và xoay người an toàn cuối lượt bằng `Teleport`. |
| **Tangrowth** ({pid_str('tangrowth')}) | Grass | {stat_str('tangrowth')} | **Regenerator** (HA) | `Giga Drain`, `Knock Off`, `Leech Seed`, `Sleep Powder` | PvE: `Rocky Helmet`<br>PvP: `RLC-GRA-02` | Cặp bài trùng `Regenerator` bất tử cùng Slowbro: bào `1/6` HP kẻ địch vật lý bằng `Rocky Helmet` (PvE), đánh rơi `Heavy-Duty Boots` / `RLC-FLY-02` của địch bằng `Knock Off` để bẫy sân phát huy tối đa! |
| **Umbreon** ({pid_str('umbreon')}) | Dark | {stat_str('umbreon')} | **Synchronize** | `Foul Play`, `Wish`, `Protect`, `Toxic` | PvE: `Leftovers`<br>PvP: `RLC-DAR-02` | Tường phòng thủ hai chiều (DEF 110, SpD 130): trừng phạt kẻ địch tấn công vật lý bằng `Foul Play` và chuyền lượng máu lớn từ `Wish` cho đồng đội. |
| **Tentacruel** ({pid_str('tentacruel')}) | Water / Poison | {stat_str('tentacruel')} | **Liquid Ooze** | `Rapid Spin`, `Toxic Spikes`, `Scald`, `Haze` | PvE: `Black Sludge`<br>PvP: `RLC-POI-02` | Chuyên gia kiểm soát bẫy sân toàn diện: quét sạch bẫy phe mình bằng `Rapid Spin`, hấp thụ luôn `Toxic Spikes` của địch khi vào sân, rải 2 lớp `Toxic Spikes` và xóa buff địch bằng `Haze`! |

**Combo Tiêu Biểu (2v2 & Co-op Raid)**:
- **Slowbro (`Regenerator`) + Tangrowth (`Regenerator`) — Core Xoay Tua Bất Tử**: Hai tường vật lý-đặc biệt liên tục luân phiên đổi qua lại để tự hồi 33.3% HP miễn phí mỗi lượt đổi, tiêu hao sạch PP chiêu mạnh của đối thủ.
- **Tangrowth (`Knock Off`) + Clefable (`Stealth Rock`) + Tentacruel (`Toxic Spikes`)**: Đánh rơi `Heavy-Duty Boots` / `RLC-FLY-02` của đối thủ trước, sau đó ép chúng liên tục dính 12.5%–50% Stealth Rock và Kịch độc mỗi lần đổi người.
- **Co-op Raid Synergy (Party 4P & World Raid 12P)**: Blissey (`Soft Boiled` / `Life Dew` / `Aromatherapy` / `Light Screen`) và Umbreon (`Snarl` / `Foul Play` / `Wish`) đóng vai trò Support bất tử giữ từng Tổ Đội 4P (trong cả Phụ bản 4P lẫn Đại Chiến 12P `WE-01`–`WE-04`) sống sót qua các đòn diện rộng chí mạng!

**Điểm Yếu & Cách Khắc Chế**: Sợ nhất các Pokémon có `Magic Guard` (Clefable, Alakazam miễn nhiễm Toxic/Leech Seed/bẫy sân), chiêu `Taunt`, `Trick` / `Switcheroo` (nhét Choice Scarf khóa cứng tường thủ) và tường phá Stall như `Annihilape` (`Taunt` + `Bulk Up` + `Rage Fist`) hoặc `Gengar` (miễn nhiễm Seismic Toss & Toxic). Cần đọc vị sớm để `Knock Off` hoặc `Foul Play` xử lý trước.

### 5.9. Bảng 10 Combo Đấu Đôi (2v2) & Co-op Raid Kinh Điển (100% Hợp Lệ Learnset & Cơ Chế)

| Tên Combo | Cặp Pokémon & Chiêu Thức / Nội Tại Cốt Lõi | Chế Độ Áp Dụng | Cơ Chế Vận Hành & Hiệu Quả Thực Chiến |
| :--- | :--- | :---: | :--- |
| **1. Justified Dark-Trigger** | Lucario / Arcanine (`Justified`) + Đồng minh tốc độ cao dùng `Brutal Swing` hoặc `Snarl` | Đấu Đôi 2v2 | Đồng minh đánh chiêu hệ Dark yếu (không đầu tư ATK) trúng cả đối thủ lẫn Lucario/Arcanine → kích hoạt ngay +1 ATK (+2 ATK nếu có thêm Weakness Policy ở PvE hoặc nhiều nhịp), giúp Sweeper càn quét ngay lượt 1! |
| **2. Anger Point Guaranteed Crit** | Tauros / Primeape (`Anger Point`) + Đồng minh dùng `Frost Breath` (100% Chí mạng) | Đấu Đôi 2v2 | `Frost Breath` luôn chí mạng 100%, đánh vào đồng minh Tauros (đeo Choice Scarf ở PvE hoặc dưới `Tailwind` 4 lượt) lập tức đẩy ATK lên tối đa **+6 bậc (4× sát thương)** chỉ trong 1 lượt để xả `Rock Slide` / `Earthquake`! |
| **3. Discharge + Ground Immunity / Motor Drive / Volt Absorb (+ Nhánh Lightning Rod)** | **Nhánh đánh lan:** Zapdos / Jolteon (`Discharge`) + Garchomp / Rhyperior (*hệ Ground miễn nhiễm 0×*) hoặc Electivire (`Motor Drive` +1 SPD) / Jolteon (`Volt Absorb` +25% HP)<br>**Nhánh hút Điện +1 SpA:** **Raichu** (`Lightning Rod` HA — SpA 90, SPD 110) + đồng minh hệ Nước/Bay | Đấu Đôi 2v2 & Co-op Raid | `Discharge` đánh lan toàn sân kèm 30% Tê liệt nhưng hoàn toàn vô hại với đồng minh hệ Ground (`Garchomp`, `Rhyperior`) và còn tặng **+1 SPD** cho `Electivire` hoặc **+25% HP** cho `Jolteon`. Riêng khi muốn tận dụng `Lightning Rod` lấy **+1 SpA**, dùng **`Raichu`** (SpA 90, KHÔNG dùng Rhyperior vì Rhyperior chỉ có SpA 55!) để hút đòn Điện đơn của địch bảo kê đồng minh *(lưu ý cơ học: không đặt `Lightning Rod` cạnh `Discharge` nếu muốn `Discharge` gây sát thương lên địch vì `Lightning Rod` sẽ hút luôn đòn Điện lan của đồng minh)*. |
| **4. Surf + Water Absorb / Dry Skin** | Kingdra / Starmie (`Surf`) + Vaporeon / Lapras (`Water Absorb`) hoặc Parasect (`Dry Skin`) | Đấu Đôi 2v2 | Xả `Surf` (90 STAB + 1.5× Mưa) quét cả hai đối thủ đồng thời liên tục **hồi 25% HP tối đa** cho đồng minh đứng cạnh mỗi lượt mà không cần tốn lượt hồi máu! |
| **5. Lava Plume + Flash Fire** | **Magmortar / Flareon** (`Lava Plume`) + **Arcanine / Ninetales** (`Flash Fire`) | Đấu Đôi 2v2 | `Magmortar` hoặc `Flareon` (đều học hợp lệ `Lava Plume`, thay cho Ninetales vốn không học được chiêu này) xả `Lava Plume` đánh lan cả sân kèm 30% gây Bỏng hai kẻ địch, đồng thời kích hoạt `Flash Fire` (+50% sát thương chiêu Lửa) cho đồng minh `Arcanine` / `Ninetales` để tung `Flare Blitz` / `Heat Wave` hủy diệt! |
| **6. Expanding Force + Psychic Terrain** | Alakazam / Espeon / Gardevoir (`Expanding Force`) + Người bật `Psychic Terrain` | Đấu Đôi 2v2 | Biến `Expanding Force` từ 80 đơn mục tiêu thành chiêu đánh lan toàn bộ kẻ địch với sức mạnh **120 × 1.3× Psychic Terrain**, đồng thời chặn sạch mọi đòn ưu tiên dương (`Fake Out`, `Sucker Punch`, `Bullet Punch`, `Extreme Speed`) của địch! |
| **7. Friend Guard / Follow Me + Belly Drum** | Clefairy (`Friend Guard` + `Follow Me`) + Snorlax (`Gluttony` + `Belly Drum` + Figy Berry) | Đấu Đôi 2v2 & Co-op Raid | Clefairy hút toàn bộ đòn đánh đơn bằng `Follow Me` và giảm 25% sát thương đòn lan bằng `Friend Guard`, giúp Snorlax an toàn đạt +6 ATK và hồi máu tức thì từ Berry để 1-shot Boss! |
| **8. Acid Spray / Screech + Helping Hand Raid Nuke** | Tentacruel / Muk (`Acid Spray` -2 SpD) + Blissey (`Helping Hand`) + Charizard / Mewtwo (`Nasty Plot`) | Party Co-op 4P & World Raid 12P (`WE-01`–`WE-04`) | Trong mỗi Tổ Đội 4P (dù đi Phụ bản Co-op 4P hay hợp lực 3 Tổ Đội trong World Raid 12P HP ×45–60), 2 Support liên tục hạ -6 SpD Boss bằng `Acid Spray` (xuyên cả Khiên Năng Lượng vì là chiêu gây sát thương!) và buff `Helping Hand`, giúp DPS dồn sát thương vượt qua các pha bật Khiên! |
| **9. Soak + Electric / Grass / Toxic Bypass** | **Golduck / Seaking** (`Soak`) + Zapdos (`Thunderbolt`) / Venusaur (`Solar Beam`) / Blissey (`Toxic`) | Đấu Đôi 2v2 & Co-op Raid | `Golduck` hoặc `Seaking` (đều học hợp lệ `Soak`, thay cho Vaporeon vốn không học được chiêu này) dùng `Soak` biến mọi tường phòng thủ cứng đầu (`Steelix`, `Tyranitar`, `Metagross`, `Gengar`) thành thuần hệ Water — xóa sạch STAB gốc, xóa miễn nhiễm Độc của hệ Steel và biến chúng thành bia tập bắn ×2 cho Điện & Cỏ! |
| **10. Neutralizing Gas Lock-Out** | Weezing (`Neutralizing Gas` + `Will O Wisp` + `Clear Smog`) + Pokémon chỉ số gốc cực cao (Metagross, Snorlax, Mewtwo) | Đấu Đôi 2v2 | `Neutralizing Gas` tắt đồng loạt toàn bộ nội tại đối phương (`Drizzle`, `Swift Swim`, `Intimidate`, `Multiscale`, `Disguise`, `Magic Guard`, `Unaware`), biến trận đấu về thuần chỉ số gốc nơi phe mình chiếm ưu thế áp đảo! |
"""


def main():
    moves = load_json("moves_database.json")
    abilities = load_json("abilities_database.json")
    roster = load_json("pokemon_roster.json")
    moves_by_disp = {m["display_name"].lower(): m for m in moves}
    roster_by_name = {p["name"]: p for p in roster}

    text = TARGET_FILE.read_text(encoding="utf-8")

    # =========================================================================
    # 1. TOP OVERVIEW: Unify Battle Engine Constants (Gen IX, synced with 03)
    #    & update summary table + Fighting/Bug names in Section 1 overview
    # =========================================================================
    old_top = """| **Quy ước Ký hiệu Bảng** | Cột **Sức mạnh**: ghi số nguyên chuẩn từ JSON; ký hiệu `—` biểu thị giá trị `null` (chiêu Trạng thái hoặc chiêu sát thương cố định/biến thiên theo trọng lượng, tốc độ, cấp độ, HP — được giải thích rõ trong cột Hiệu ứng); giá trị `0` giữ nguyên chuẩn JSON (`Snowscape`). Cột **Chính xác**: ghi `<số>%`; ký hiệu `—` biểu thị `null` (chính xác tuyệt đối bỏ qua Né tránh hoặc chiêu tác động bản thân/sân bãi). |

### Thống Kê Tổng Hợp Cơ Sở Dữ Liệu

| Hạng mục | Số lượng chuẩn hóa | Phạm vi bao phủ trong tài liệu |
| :--- | :---: | :--- |
| **Tổng số Chiêu thức (Moves)** | **551** | Bao phủ **100%** toàn bộ 551 chiêu trong `moves_database.json`, phân bổ đủ 18 hệ (từ 14 chiêu ở Dragon đến 146 chiêu ở Normal). |
| **Đĩa Kỹ thuật (TM01 → TM60)** | **60** | Bao phủ **100%** cả 18 hệ (2–5 TM/hệ), phân bổ đủ 5 nguồn nhận (8 Gym, Celadon, Nhiệm vụ, Rương Địa hình, Co-op Raid/Post-game). |
| **Kỹ năng Địa hình Đồng hành (Buddy Field Skills)** | **8** | Thay thế hoàn toàn HM truyền thống (Cut, Fly, Surf, Strength, Flash, Rock Smash, Waterfall, Dive/Dig) không chiếm 4 ô chiêu chiến đấu. |
| **Tổng số Nội tại (Abilities)** | **127** | Bao phủ **100%** toàn bộ 127 nội tại trong `abilities_database.json`, đối chiếu chủ sở hữu trực tiếp từ Roster 181 Pokémon. |
| **Đội hình Chiến thuật & Combo 2v2 / Raid** | **6 Đội hình + 10 Combo** | Đủ 6 hệ phái kinh điển (Rain, Sun, Sandstorm, Trick Room, Hyper Offense, Stall/Hazard Control) kèm toàn bộ chỉ số chuẩn từ `pokemon_roster.json`. |"""

    new_top = """| **Quy ước Ký hiệu Bảng** | Cột **Sức mạnh**: ghi số nguyên chuẩn từ JSON; ký hiệu `—` biểu thị giá trị `null` (chiêu Trạng thái hoặc chiêu sát thương cố định/biến thiên theo trọng lượng, tốc độ, cấp độ, HP — giải thích rõ trong cột Hiệu ứng); riêng `Snowscape` giữ `0` theo JSON thô nhưng Battle Engine và UI của `03` xử lý là chiêu Trạng thái không gây sát thương (hiển thị `—` trong UI). Cột **Chính xác**: ghi `<số>%`; ký hiệu `—` biểu thị `null` (tất trúng bỏ qua Né tránh hoặc chiêu tác động bản thân/sân bãi). |

### Quy Chuẩn Hằng Số Battle Engine Thống Nhất (Chuẩn Hiện Đại Gen IX — Đồng Bộ 100% Module `03`)

Toàn bộ trò chơi chạy duy nhất **1 bộ hằng số Battle Engine hiện đại (Gen IX)** khớp tuyệt đối với `03_types_and_elemental_gear.md` (Mục 3.2–3.4). Dữ liệu JSON thô (`moves_database.json` & `abilities_database.json`) còn lưu một vài chuỗi mô tả tiếng Anh lịch sử từ Gen V–VI/Legends: Arceus chỉ mang tính tham chiếu lưu trữ — **lập trình viên Battle Engine bắt buộc áp dụng bảng hằng số duy nhất dưới đây**:

| Cơ Chế / Hằng Số | Giá Trị Chuẩn Battle Engine (Duy Nhất — Khớp Module `03`) | Ghi Chú Lưu Trữ Từ JSON Lịch Sử (KHÔNG Dùng Trong Runtime) |
| :--- | :--- | :--- |
| **Đòn Chí mạng (Crit) & `Sniper`** | Crit chuẩn = **`1.5×`** (Stage 0 = `1/24`, Stage 1 = `1/8`, Stage 2 = `1/2`, Stage ≥3 = `100%`); với **`Sniper` = `2.25×`** (`1.5× × 1.5×`). | JSON lịch sử ghi `2×` / `3×` (Gen V trở về trước). |
| **Nội tại `Pixilate`** | Chuyển chiêu Normal → Fairy và nhân **`1.2×`** Power (trước STAB). | JSON lịch sử Gen VI ghi `1.3×`. |
| **Địa hình (`Electric`/`Grassy`/`Psychic` Terrain)** | Kéo dài **5 lượt**; tăng **`1.3×`** Power chiêu cùng hệ cho Pokémon chạm đất (`Misty Terrain` giảm `0.5×` chiêu Dragon & chặn 5 Trạng thái Chính + Confusion). | JSON lịch sử Gen VI–VII ghi `1.5×`. |
| **Thời tiết từ Nội tại (`Drizzle`/`Drought`/`Sand Stream`)** | Kéo dài **5 lượt** mặc định (**8 lượt** khi cầm Đá Thời Tiết `Damp`/`Heat`/`Smooth Rock` trong PvE/Standard). | JSON lịch sử Gen V ghi thời tiết vô hạn. |
| **Chiêu `Tailwind`** | Nhân đôi (`2.0×`) tốc độ `SPD` toàn phe mình trong **4 lượt** (tính cả lượt thi triển). | JSON lịch sử Gen IV ghi 3 lượt. |
| **Nội tại `Weak Armor`** | Khi chịu đòn Physical, giảm **`-1 DEF`** và tăng **`+2 SPD`**. | JSON lịch sử Gen V–VI ghi `+1 SPD`. |
| **Chiêu `Snowscape` & `Hail`** | `Snowscape` là chiêu **Trạng thái không sát thương** (UI `03` hiển thị `—`, bảng giữ `0` theo JSON thô), gọi Bão Tuyết **5 lượt** tăng **`1.5× DEF`** cho hệ Ice (không DoT); `Hail` là biến thể Classic PvE gây `1/16` HP/lượt. | JSON thô lưu trường `power: 0` thay vì `null`. |
| **Hệ 5 Trạng thái Chính & `Bitter Malice`** | Engine chỉ có **5 Trạng thái Chính** (`Burn`, `Paralysis`, `Poison`/`Badly Poisoned`, `Sleep`, `Freeze`) — **KHÔNG có `Frostbite`**. Chiêu **`Bitter Malice`** chạy chuẩn Gen IX: **75 Power, 100% giảm `-1 ATK`** mục tiêu. | JSON lịch sử Legends: Arceus từng mô tả gây `Frostbite` & `×2` Power khi dính trạng thái. |
| **Các chuẩn Gen IX khác** | `Disguise` vỡ vỏ mất `1/8` HP; `Inner Focus`/`Oblivious`/`Own Tempo`/`Scrappy` kháng `Intimidate`; `Oblivious` kháng `Taunt`; `Rattled` kích hoạt từ `Intimidate`; `Encore` kéo dài đúng **3 lượt**; `Bind`/`Wrap` gây `1/8` HP trong **4–5 lượt**; `Fell Stinger` tăng **`+3 ATK`** khi hạ mục tiêu; `Teleport` đổi người an toàn cuối lượt (`-6` Priority); `Synchronize` khóa **100%** Nature ngoài bản đồ; `Illuminate` chống giảm Độ chính xác trong trận. | Loại bỏ hoàn toàn mọi mô tả nước đôi theo hệ cũ. |
| **Tường Lửa Vật Phẩm (PvE vs. PvP Rank)** | **PvE / Raid / Battle Tower (`WE-12`)**: dùng Held Items truyền thống (`Choice Band/Specs`, `Life Orb`, `Leftovers`, `Focus Sash`). **PvP Rank (`WE-09` & Module `03`)**: chỉ dùng **36 Bảo Vật Chiến Đấu (`RLC-NOR-01` → `RLC-FAI-02`)** với trần Công **≤ `+20%`**, Thủ **≤ `-35%`** (1 lần/trận), áp dụng `Item Clause` và tắt 100% chỉ số Trang phục HLV. | Quy chiếu chi tiết tại Mục 5.2 và `03_types_and_elemental_gear.md` Mục 5.1–5.3. |

### Thống Kê Tổng Hợp Cơ Sở Dữ Liệu

| Hạng mục | Số lượng chuẩn hóa | Phạm vi bao phủ trong tài liệu |
| :--- | :---: | :--- |
| **Tổng số Chiêu thức (Moves)** | **551** | Bao phủ **100%** toàn bộ 551 chiêu trong `moves_database.json`, phân bổ đủ 18 hệ (từ 14 chiêu ở Dragon đến 146 chiêu ở Normal). |
| **Đĩa Kỹ thuật (TM Cốt lõi & Liên Module)** | **60 Cốt lõi (+23 Mở rộng)** | Bao phủ **100%** cả 18 hệ và đồng bộ tuyệt đối bảng mã TM (`TM01`–`TM114`) với `01_storyline_canon.md` & `02_quests_and_events.md` (8 Gym, Celadon, `MQ`/`SQ`/`RQ`, World Raid `WE` & BP Shop). |
| **Kỹ năng Địa hình Đồng hành (`BFS-01` → `BFS-08`)** | **8** | Thay thế hoàn toàn HM truyền thống (`Cut`, `Flash`, `Rock Smash`, `Fly`, `Surf`, `Strength`, `Waterfall`, `Dive & Whirlpool`) đồng bộ 100% `02_quests_and_events.md` Mục 0.2; `Dig` trở về đúng vai trò `TM28` (`MQ-06`). |
| **Tổng số Nội tại (Abilities)** | **127** | Bao phủ **100%** toàn bộ 127 nội tại trong `abilities_database.json`, đối chiếu chủ sở hữu trực tiếp từ Roster 181 Pokémon theo 1 chuẩn Battle Engine Gen IX duy nhất. |
| **Đội hình Chiến thuật, Bảo Vật & Combo 2v2 / Raid** | **6 Đội hình + 10 Combo** | Đủ 6 hệ phái kinh điển, ánh xạ đủ cả Held Items PvE lẫn **36 Bảo vật Chiến đấu PvP Rank (`RLC-*`)** và phân tầng chuẩn **Party Co-op 4P** vs **World Raid Boss 12P (`WE-01`–`WE-04`)**. |"""

    text = replace_exact(text, old_top, new_top, "Top Overview & Engine Constants")

    # =========================================================================
    # 2. MOVE DICTIONARY CLEANUPS (Dual-standard -> Single Gen IX Engine Spec + Bitter Malice)
    # =========================================================================
    move_fixes = [
        (
            "Bind",
            "| **Bind** (Siết Chặt Giam Cầm) | Vật lý (Physical) | 15 | 85% | 20 | 0 | Trói chặt mục tiêu khiến không thể đổi ra và mất thêm 1/8 HP tối đa mỗi lượt trong 4–5 lượt (theo cơ chế mới, hoặc 2–5 lượt cơ bản). Hữu ích để bào máu tường phòng thủ. |",
            "| **Bind** (Siết Chặt Giam Cầm) | Vật lý (Physical) | 15 | 85% | 20 | 0 | Trói chặt mục tiêu khiến không thể đổi ra và mất thêm `1/8` HP tối đa mỗi lượt trong **4–5 lượt** (chuẩn Battle Engine). Hữu ích để bào máu tường phòng thủ. |",
        ),
        (
            "Encore",
            "| **Encore** (Yêu Cầu Diễn Lại) | Trạng thái (Status) | — | 100% | 5 | 0 | Ép mục tiêu lặp lại đúng chiêu cuối cùng vừa dùng trong 3 lượt (2–6 lượt ở hệ cũ). Vũ khí khắc chế tuyệt đỉnh trước các Pokémon dùng Protect, Setup hoặc hồi máu. |",
            "| **Encore** (Yêu Cầu Diễn Lại) | Trạng thái (Status) | — | 100% | 5 | 0 | Ép mục tiêu lặp lại đúng chiêu cuối cùng vừa dùng trong **3 lượt** (chuẩn Battle Engine). Vũ khí khắc chế tuyệt đỉnh trước các Pokémon dùng Protect, Setup hoặc hồi máu. |",
        ),
        (
            "Grassy Terrain",
            "| **Grassy Terrain** (Địa Hình Thảo Nguyên) | Trạng thái (Status) | — | — | 10 | 0 | Phủ cỏ toàn sân 5 lượt: hồi 1/16 HP cuối mỗi lượt cho Pokémon chạm đất, tăng sức mạnh chiêu hệ Cỏ (1.5× theo JSON gốc / 1.3× hiện đại) và giảm một nửa sát thương Earthquake/Bulldoze/Magnitude. |",
            "| **Grassy Terrain** (Địa Hình Thảo Nguyên) | Trạng thái (Status) | — | — | 10 | 0 | Phủ cỏ toàn sân **5 lượt**: hồi `1/16` HP cuối mỗi lượt cho Pokémon chạm đất, tăng **`1.3×`** sức mạnh chiêu hệ Cỏ (chuẩn Battle Engine đồng bộ Module 03; bản lưu trữ JSON cũ từng ghi 1.5×) và giảm một nửa (`0.5×`) sát thương `Earthquake`/`Bulldoze`/`Magnitude`. |",
        ),
        (
            "Electric Terrain",
            "| **Electric Terrain** (Địa Hình Điện Trường) | Trạng thái (Status) | — | — | 10 | 0 | Phủ điện trường 5 lượt: ngăn toàn bộ Pokémon chạm đất bị Ngủ (khắc chế Spore/Sleep Powder), tăng sức mạnh chiêu hệ Electric (1.5× theo JSON gốc / 1.3× hiện đại) và kích hoạt Rising Voltage. |",
            "| **Electric Terrain** (Địa Hình Điện Trường) | Trạng thái (Status) | — | — | 10 | 0 | Phủ điện trường **5 lượt**: ngăn toàn bộ Pokémon chạm đất bị Ngủ (khắc chế Spore/Sleep Powder), tăng **`1.3×`** sức mạnh chiêu hệ Electric (chuẩn Battle Engine đồng bộ Module 03; bản lưu trữ JSON cũ từng ghi 1.5×) và nhân đôi `Rising Voltage` lên 140. |",
        ),
        (
            "Snowscape",
            "| **Snowscape** (Bão Tuyết Hiện Đại) | Trạng thái (Status) | 0 | — | 10 | 0 | Gọi thời tiết Tuyết Rơi 5 lượt: tăng 1.5× chỉ số Phòng thủ (DEF) cho toàn bộ Pokémon hệ Ice (không gây sát thương lên đồng minh khác hệ), cho phép Blizzard trúng 100% và bật Aurora Veil. |",
            "| **Snowscape** (Bão Tuyết Hiện Đại) | Trạng thái (Status) | 0 | — | 10 | 0 | Gọi thời tiết Tuyết Rơi **5 lượt**: tăng **`1.5× DEF`** cho toàn bộ Pokémon hệ Ice (không gây sát thương DoT lên đồng minh khác hệ), cho phép `Blizzard` tất trúng và bật `Aurora Veil`. *(Cột Sức mạnh giữ `0` theo JSON thô; Battle Engine & UI Module 03 xử lý như chiêu Trạng thái không sát thương `—`.)* |",
        ),
        (
            "Tailwind",
            "| **Tailwind** (Thuận Gió Tăng Tốc) | Trạng thái (Status) | — | — | 15 | 0 | Nhân đôi Tốc độ (SPD) toàn đội phe mình trong 4 lượt (3 lượt theo JSON gốc). Chiêu kiểm soát tốc độ tối thượng trong Đấu Đôi 2v2 của Zapdos, Crobat, Aerodactyl và Articuno. |",
            "| **Tailwind** (Thuận Gió Tăng Tốc) | Trạng thái (Status) | — | — | 15 | 0 | Nhân đôi Tốc độ (`2.0× SPD`) toàn đội phe mình trong **4 lượt** chuẩn Battle Engine (bản lưu trữ JSON cũ từng ghi 3 lượt). Chiêu kiểm soát tốc độ tối thượng trong Đấu Đôi 2v2 của Zapdos, Crobat, Aerodactyl và Articuno. |",
        ),
        (
            "Psychic Terrain",
            "| **Psychic Terrain** (Địa Hình Tâm Linh) | Trạng thái (Status) | — | — | 10 | 0 | Phủ sân tâm linh 5 lượt: chặn toàn bộ chiêu ưu tiên dương (Fake Out, Bullet Punch, Sucker Punch, Extreme Speed!) nhắm vào Pokémon chạm đất, tăng sức mạnh chiêu Psychic (1.5× JSON gốc / 1.3× hiện đại) và kích hoạt Expanding Force. |",
            "| **Psychic Terrain** (Địa Hình Tâm Linh) | Trạng thái (Status) | — | — | 10 | 0 | Phủ sân tâm linh **5 lượt**: chặn toàn bộ chiêu ưu tiên dương (`Fake Out`, `Bullet Punch`, `Sucker Punch`, `Extreme Speed`) nhắm vào Pokémon chạm đất, tăng **`1.3×`** sức mạnh chiêu Psychic (chuẩn Battle Engine đồng bộ Module 03; bản lưu trữ JSON cũ từng ghi 1.5×) và kích hoạt `Expanding Force` 120 đánh lan. |",
        ),
        (
            "Teleport",
            "| **Teleport** (Dịch Chuyển Tức Thời) | Trạng thái (Status) | — | — | 20 | -6 | Ưu tiên thấp (-6): ngoài trận dùng thoát về Trung tâm Pokémon gần nhất; trong đấu huấn luyện viên (cơ chế hiện đại) cho phép đổi người an toàn cuối lượt để đưa Sweeper vào sân không mất máu! |",
            "| **Teleport** (Dịch Chuyển Tức Thời) | Trạng thái (Status) | — | — | 20 | -6 | Ưu tiên thấp (`-6`): ngoài trận dùng thoát về Trung tâm Pokémon gần nhất; trong chiến đấu (chuẩn Battle Engine Gen IX) cho phép đổi người an toàn cuối lượt để đưa Sweeper vào sân không mất máu! |",
        ),
        (
            "Fell Stinger",
            "| **Fell Stinger** (Ngòi Độc Truy Sát) | Vật lý (Physical) | 50 | 100% | 25 | 0 | Gây 50 sát thương; nếu đòn này hạ gục mục tiêu, người dùng lập tức tăng mạnh +3 bậc ATK (+2 theo mô tả gốc) để quét sạch phần còn lại của đội hình địch! Rất hợp với Beedrill. |",
            "| **Fell Stinger** (Ngòi Độc Truy Sát) | Vật lý (Physical) | 50 | 100% | 25 | 0 | Gây 50 sát thương; nếu đòn này hạ gục mục tiêu, người dùng lập tức tăng mạnh **`+3` bậc ATK** theo chuẩn Battle Engine Gen IX (bản lưu trữ JSON cũ từng ghi +2) để quét sạch đội hình địch! Rất hợp với Beedrill. |",
        ),
        (
            "Bitter Malice",
            "| **Bitter Malice** (Oán Hận Thấu Xương) | Đặc biệt (Special) | 75 | 100% | 10 | 0 | Chiêu đặc biệt 75 sức mạnh có hiệu ứng giảm Công/gây bất lợi và nhân đôi sát thương khi mục tiêu đang dính trạng thái bất lợi. |",
            "| **Bitter Malice** (Oán Hận Thấu Xương) | Đặc biệt (Special) | 75 | 100% | 10 | 0 | **Chuẩn Battle Engine (Gen IX — đồng bộ Module 03):** Gây 75 sát thương đặc biệt hệ Ma và **chắc chắn 100% giảm `-1` bậc Tấn công (ATK)** của mục tiêu (không có hiệu ứng nhân đôi sát thương theo trạng thái). *(Ghi chú dữ liệu gốc JSON lịch sử Legends: Arceus từng mô tả gây `Frostbite` / ×2 sát thương khi có trạng thái, nhưng Battle Engine dự án sử dụng hệ 5 Trạng thái Chính ở Module 03 và KHÔNG có `Frostbite`.)* |",
        ),
    ]
    for label, old, new in move_fixes:
        text = replace_exact(text, old, new, f"Move:{label}")

    # =========================================================================
    # 3. ABILITIES DICTIONARY CLEANUPS (Single Gen IX Battle Engine Standard)
    # =========================================================================
    ability_fixes = [
        (
            "Disguise",
            "Hấp thụ hoàn toàn sát thương của đòn đánh trực tiếp đầu tiên nhắm vào người sở hữu (lớp vỏ vỡ ra, mất 1/8 HP tối đa ở cơ chế hiện đại).",
            "Hấp thụ hoàn toàn sát thương của đòn đánh trực tiếp đầu tiên nhắm vào người sở hữu; khi lớp vỏ vỡ ra, người sở hữu mất **`1/8` HP tối đa** (chuẩn Battle Engine Gen IX).",
        ),
        (
            "Drizzle",
            "Tự động triệu hồi thời tiết Mưa Rào ngay khi vào sân (5 lượt tiêu chuẩn, 8 lượt với Damp Rock; vô hạn ở cơ chế cổ điển trong JSON).",
            "Tự động triệu hồi thời tiết Mưa Rào ngay khi vào sân kéo dài **5 lượt** chuẩn Battle Engine (**8 lượt** với Damp Rock trong PvE/Standard; bỏ quy tắc vô hạn lịch sử trong JSON cũ).",
        ),
        (
            "Drought",
            "Tự động triệu hồi thời tiết Nắng Gắt ngay khi vào sân (5 lượt tiêu chuẩn, 8 lượt với Heat Rock; vô hạn ở cơ chế cổ điển trong JSON).",
            "Tự động triệu hồi thời tiết Nắng Gắt ngay khi vào sân kéo dài **5 lượt** chuẩn Battle Engine (**8 lượt** với Heat Rock trong PvE/Standard; bỏ quy tắc vô hạn lịch sử trong JSON cũ).",
        ),
        (
            "Illuminate",
            "Không có hiệu ứng trong trận ở cơ chế cổ điển (bảo vệ độ chính xác ở cơ chế mới).",
            "Ngăn không cho đối phương làm giảm Độ chính xác của người sở hữu và bỏ qua bậc tăng Né tránh của đối thủ (chuẩn Battle Engine Gen IX).",
        ),
        (
            "Inner Focus",
            "Miễn nhiễm hoàn toàn với trạng thái Choáng (Flinch — khắc tinh của Fake Out và Rock Slide trong 2v2) đồng thời kháng Intimidate ở cơ chế hiện đại.",
            "Miễn nhiễm hoàn toàn với trạng thái Choáng (Flinch — khắc tinh của Fake Out và Rock Slide trong 2v2) đồng thời miễn nhiễm hiệu ứng giảm ATK từ `Intimidate` (chuẩn Battle Engine Gen IX).",
        ),
        (
            "Oblivious",
            "Miễn nhiễm với Say mê (Infatuation), Captivate và ở cơ chế hiện đại miễn nhiễm cả Taunt lẫn Intimidate — giúp Slowbro bật Trick Room an toàn tuyệt đối!",
            "Miễn nhiễm với Say mê (Infatuation), `Captivate`, `Taunt` và `Intimidate` (chuẩn Battle Engine Gen IX) — giúp Slowbro bật Trick Room an toàn tuyệt đối!",
        ),
        (
            "Own Tempo",
            "Miễn nhiễm hoàn toàn với trạng thái Hỗn loạn (Confusion — bao gồm cả tự loạn trí sau Outrage/Petal Dance) và kháng Intimidate ở cơ chế hiện đại.",
            "Miễn nhiễm hoàn toàn với trạng thái Hỗn loạn (Confusion — bao gồm cả tự loạn trí sau Outrage/Petal Dance) và miễn nhiễm `Intimidate` (chuẩn Battle Engine Gen IX).",
        ),
        (
            "Pixilate",
            "Biến toàn bộ chiêu hệ Normal của người sở hữu thành hệ Fairy và tăng sức mạnh lên 1.3× (theo JSON gốc; 1.2× hiện đại).",
            "Biến toàn bộ chiêu hệ Normal của người sở hữu thành hệ Fairy và tăng sức mạnh lên **`1.2×`** chuẩn Battle Engine đồng bộ Module 03 (bản lưu trữ JSON Gen VI từng ghi 1.3×).",
        ),
        (
            "Rattled",
            "Tăng +1 bậc Tốc độ (SPD) mỗi khi bị trúng đòn hệ Dark, Ghost hoặc Bug (và cả khi bị Intimidate ở cơ chế hiện đại).",
            "Tăng +1 bậc Tốc độ (SPD) mỗi khi bị trúng đòn hệ Dark, Ghost hoặc Bug, đồng thời kích hoạt khi bị `Intimidate` (chuẩn Battle Engine Gen IX).",
        ),
        (
            "Sand Stream",
            "Tự động triệu hồi Bão Cát ngay khi bước vào sân (5 lượt tiêu chuẩn, 8 lượt với Smooth Rock; vô hạn trong dữ liệu gốc JSON).",
            "Tự động triệu hồi Bão Cát ngay khi bước vào sân kéo dài **5 lượt** chuẩn Battle Engine (**8 lượt** với Smooth Rock trong PvE/Standard; bỏ quy tắc vô hạn lịch sử trong JSON cũ).",
        ),
        (
            "Scrappy",
            "Cho phép toàn bộ chiêu hệ Normal và Fighting của người sở hữu đánh trúng Pokémon hệ Ghost với sát thương bình thường (cũng kháng Intimidate ở cơ chế hiện đại).",
            "Cho phép toàn bộ chiêu hệ Normal và Fighting của người sở hữu đánh trúng Pokémon hệ Ghost với sát thương bình thường, đồng thời miễn nhiễm `Intimidate` (chuẩn Battle Engine Gen IX).",
        ),
        (
            "Sniper",
            "Tăng mạnh hệ số sát thương đòn Chí mạng lên 1.5× so với chí mạng thường (từ 2× lên 3× trong cơ chế JSON gốc; từ 1.5× lên 2.25× hiện đại).",
            "Tăng mạnh hệ số sát thương đòn Chí mạng lên **1.5×** so với chí mạng chuẩn (từ `1.5×` lên **`2.25×`** theo chuẩn Battle Engine đồng bộ Module 03; bản lưu trữ JSON cũ từng ghi 2×→3×).",
        ),
        (
            "Synchronize",
            "Khi đứng đầu đội hình, khiến 100% (50% ở cơ chế cũ) Pokémon hoang dã chạm trán có cùng Tính cách (Nature) với người sở hữu — cực kỳ hữu ích khi săn Pokémon thi đấu!",
            "Khi đứng đầu đội hình, khiến **100%** Pokémon hoang dã chạm trán có cùng Tính cách (Nature) với người sở hữu (chuẩn Battle Engine Gen IX) — cực kỳ hữu ích khi săn Pokémon thi đấu!",
        ),
        (
            "Weak Armor",
            "Mỗi khi trúng đòn sát thương Vật lý, giảm -1 DEF nhưng tăng mạnh Tốc độ (+1 SPD trong JSON gốc; +2 SPD cơ chế hiện đại) giúp phản công cực nhanh!",
            "Mỗi khi trúng đòn sát thương Vật lý, giảm **`-1 DEF`** nhưng tăng mạnh **`+2 SPD`** theo chuẩn Battle Engine Gen IX (bản lưu trữ JSON cũ từng ghi +1 SPD), giúp phản công cực nhanh!",
        ),
    ]
    for label, old, new in ability_fixes:
        text = replace_exact(text, old, new, f"Ability:{label}")

    # =========================================================================
    # 4. REPLACE SECTION 2 (TM System) & SECTION 3 (8 Buddy Field Skills) & SECTION 5 (Teams/Combos/Raid/Relics)
    # =========================================================================
    sec2_start = text.index("## 2. Danh Sách 60 TM")
    sec3_start = text.index("## 3. 8 Kỹ Năng Địa Hình Đồng Hành")
    sec4_start = text.index("## 4. Từ Điển Nội Tại")
    sec5_start = text.index("## 5. Cẩm Nang Chiến Thuật")

    new_sec2 = build_section_2(moves_by_disp)
    new_sec3 = build_section_3()
    new_sec5 = build_section_5(roster_by_name)

    text = (
        text[:sec2_start]
        + new_sec2
        + "\n\n---\n\n"
        + new_sec3
        + "\n\n---\n\n"
        + text[sec4_start:sec5_start]
        + new_sec5
    )

    # =========================================================================
    # 5. GLOBAL TERMINOLOGY STANDARDIZATION:
    #    Fighting (Đấu Sĩ) -> Fighting (Giác Đấu), Bug (Bọ) -> Bug (Côn Trùng)
    # =========================================================================
    term_replacements = [
        ("**Fighting** (Đấu Sĩ)", "**Fighting** (Giác Đấu)"),
        ("Fighting (Đấu Sĩ)", "Fighting (Giác Đấu)"),
        ("hệ Đấu Sĩ", "hệ Giác Đấu"),
        ("**Bug** (Bọ)", "**Bug** (Côn Trùng)"),
        ("Bug (Bọ)", "Bug (Côn Trùng)"),
        ("hệ Bọ", "hệ Côn Trùng"),
        ("Bọ/", "Côn Trùng/"),
        ("/Bọ", "/Côn Trùng"),
    ]
    for old, new in term_replacements:
        text = text.replace(old, new)

    # Write final updated file
    TARGET_FILE.write_text(text, encoding="utf-8")
    print(f"Successfully updated {TARGET_FILE} ({len(text.splitlines())} lines, {len(text.encode('utf-8'))} bytes)")

    # =========================================================================
    # 6. FULL AUTOMATED QA VERIFICATION SUITE
    # =========================================================================
    verify(text, moves, abilities, roster)


def verify(text: str, moves: list, abilities: list, roster: list):
    print("\n================ RUNNING AUTOMATED QA VERIFICATION ================")
    errors = []

    # 1. Verify all 551 moves in Section 1 match JSON 100%
    sec1 = text[text.index("## 1. Từ Điển Chiêu Thức"):text.index("## 2. Danh Sách 60 TM")]
    moves_by_disp = {m["display_name"]: m for m in moves}
    found_moves = {}
    move_row_re = re.compile(
        r"^\|\s*\*\*([^*]+)\*\*\s*\([^)]+\)\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|\s*(\d+)\s*\|\s*([+-]?\d+)\s*\|",
        re.MULTILINE,
    )
    for m in move_row_re.finditer(sec1):
        disp, cat, pow_s, acc_s, pp_s, prio_s = [g.strip() for g in m.groups()]
        found_moves[disp] = (cat, pow_s, acc_s, int(pp_s), int(prio_s))

    if len(found_moves) != 551:
        errors.append(f"Move count mismatch in Section 1: expected 551, found {len(found_moves)}")
    for disp, jm in moves_by_disp.items():
        if disp not in found_moves:
            errors.append(f"Missing move in Section 1: {disp}")
            continue
        cat, pow_s, acc_s, pp_i, prio_i = found_moves[disp]
        if cat != CAT_VI[jm["category"]]:
            errors.append(f"Move {disp} category mismatch: {cat} vs {CAT_VI[jm['category']]}")
        if pow_s != fmt_power(jm["power"]):
            errors.append(f"Move {disp} power mismatch: {pow_s} vs {fmt_power(jm['power'])}")
        if acc_s != fmt_acc(jm["accuracy"]):
            errors.append(f"Move {disp} acc mismatch: {acc_s} vs {fmt_acc(jm['accuracy'])}")
        if pp_i != jm["pp"]:
            errors.append(f"Move {disp} pp mismatch: {pp_i} vs {jm['pp']}")
        if prio_i != jm["priority"]:
            errors.append(f"Move {disp} prio mismatch: {prio_i} vs {jm['priority']}")
    print(f"[CHECK 1] Moves in Section 1: {len(found_moves)} / 551")

    # 2. Verify all 127 abilities in Section 4 match JSON 100%
    sec4 = text[text.index("## 4. Từ Điển Nội Tại"):text.index("## 5. Cẩm Nang Chiến Thuật")]
    ab_row_re = re.compile(r"^\|\s*(\d+)\s*\|\s*\*\*([^*]+)\*\*\s*\(", re.MULTILINE)
    found_abs = {m.group(2).strip(): int(m.group(1)) for m in ab_row_re.finditer(sec4)}
    expected_abs = {a["display_name"] for a in abilities}
    if len(found_abs) != 127 or set(found_abs.keys()) != expected_abs:
        errors.append(f"Abilities mismatch: found {len(found_abs)}, diff={expected_abs ^ set(found_abs.keys())}")
    print(f"[CHECK 2] Abilities in Section 4: {len(found_abs)} / 127")

    # 3. Verify 60 Core TMs + 23 Supplemental TMs against moves JSON & 01/02 canon
    sec2 = text[text.index("## 2. Danh Sách 60 TM"):text.index("## 3. 8 Kỹ Năng Địa Hình")]
    tm_core_re = re.compile(
        r"^\|\s*(\d+)\s*\|\s*\*\*`(TM\d+[A-Z]?)`\*\*\s*\|\s*\*\*([^*]+)\*\*\s*\([^)]+\)\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|\s*(\d+)\s*\|",
        re.MULTILINE,
    )
    core_tms = list(tm_core_re.finditer(sec2))
    if len(core_tms) != 60:
        errors.append(f"Core TM count mismatch: expected 60, found {len(core_tms)}")
    tm_code_map = {}
    tm_types = set()
    for m in core_tms:
        stt, code, disp, typ, cat, pow_s, acc_s, pp_s = [g.strip() for g in m.groups()]
        tm_code_map[code] = disp
        jm = moves_by_disp.get(disp)
        if not jm:
            errors.append(f"TM {code} move not in JSON: {disp}")
            continue
        tm_types.add(jm["type"])
        if typ != TYPE_VI[jm["type"]] or cat != CAT_VI[jm["category"]] or pow_s != fmt_power(jm["power"]) or acc_s != fmt_acc(jm["accuracy"]) or int(pp_s) != jm["pp"]:
            errors.append(f"TM {code} ({disp}) stat mismatch vs JSON!")
    if len(tm_types) != 18:
        errors.append(f"Core TMs only cover {len(tm_types)}/18 types!")

    # Verify critical canonical TM codes
    must_match_tms = {
        "TM39": "Rock Tomb", "TM03": "Water Pulse", "TM34": "Shock Wave", "TM19": "Giga Drain",
        "TM36": "Sludge Bomb", "TM06": "Toxic", "TM04": "Calm Mind", "TM38": "Fire Blast",
        "TM26": "Earthquake", "TM28": "Dig", "TM31": "Brick Break", "TM13": "Ice Beam",
        "TM24": "Thunderbolt", "TM35": "Flamethrower", "TM30": "Shadow Ball", "TM02": "Dragon Claw",
        "TM50": "Overheat", "TM92": "Trick Room", "TM54": "False Swipe", "TM12": "Taunt",
        "TM29": "Psychic", "TM91": "Flash Cannon", "TM60": "Drain Punch", "TM106": "Freeze Dry",
        "TM59": "Dragon Pulse", "TM55": "Scald", "TM95": "Play Rough", "TM63": "Nasty Plot",
        "TM81": "X Scissor", "TM105": "Close Combat", "TM74": "Iron Head", "TM110": "Earth Power",
        "TM111": "Moonblast", "TM113": "Draco Meteor", "TM46": "Knock Off", "TM76": "Stealth Rock",
        "TM89": "U Turn", "TM97": "Dark Pulse", "TM72": "Volt Switch",
    }
    for code, expected_disp in must_match_tms.items():
        if tm_code_map.get(code) != expected_disp:
            errors.append(f"Canonical TM mismatch: {code} expected '{expected_disp}', got '{tm_code_map.get(code)}'")
    print(f"[CHECK 3] Core TMs: {len(core_tms)} / 60 covering {len(tm_types)}/18 types; all 39 canonical TM codes matched!")

    # 4. Verify BFS-01..BFS-08 present & forbidden fabricated content absent
    for i in range(1, 9):
        if f"`BFS-0{i}`" not in text:
            errors.append(f"Missing BFS-0{i} in Section 3!")
    forbidden = [
        "Đền Rồng Thác Bạc",
        "Thợ Lặn Viện Hải Dương Học",
        "Dive / Dig",
        "Dive/Dig",
        "Nhà Điểu học Route 12",
        "Lễ hội Hoa Tiên",
        "Giải Bắt Bọ",
        "Sư phụ Rồng Lance",
        "chuỗi 20 trận thắng",
        "Sào Huyệt Scizor",
        "Sào Huyệt Gengar",
        "Sào Huyệt Tyranitar",
        "Sào Huyệt Dragapult",
        "Sào Huyệt Lucario",
        "Sào Huyệt Steelix",
        "Sào Huyệt Absol",
        "Sào Huyệt Dragonite",
        "Sào Huyệt Gardevoir",
        "Trợ lý GS. Oak (Route 2 — đăng ký 15 loài",
        "Fighting (Đấu Sĩ)",
        "**Fighting** (Đấu Sĩ)",
        "hệ Đấu Sĩ",
        "Bug (Bọ)",
        "**Bug** (Bọ)",
        "hệ Bọ",
        "Ninetales (`Lava Plume`)",
        "Vaporeon (`Soak`)",
        "Magmortar / Ninetales (`Lava Plume`)",
        "Golduck / Vaporeon (`Soak`)",
        "TBD",
        "TODO",
    ]
    for fb in forbidden:
        if fb in text:
            errors.append(f"Forbidden / legacy string still present: '{fb}'")
    # Check ellipsis / v.v.
    if re.search(r"\.\.\.|…|\bv\.v\.", text):
        errors.append("Found ellipsis or 'v.v.' placeholder in file!")
    print("[CHECK 4] BFS-01..BFS-08 verified & 0 forbidden/legacy strings!")

    # 5. Verify 6 Sample Teams: 36 Pokemon stats match JSON, 0 anti-synergy, 6 unique RLC-* per team, all RLC-* valid in 03
    text03 = (BASE / "03_types_and_elemental_gear.md").read_text(encoding="utf-8")
    valid_relics = set(re.findall(r"RLC-[A-Z]{3}-0[12]", text03))
    assert len(valid_relics) == 36, f"Expected 36 relics in 03, found {len(valid_relics)}"

    sec5 = text[text.index("## 5. Cẩm Nang Chiến Thuật"):]
    team_blocks = re.split(r"### 5\.[3-8]\. Đội Hình Mẫu \d+:", sec5)[1:]
    if len(team_blocks) != 6:
        errors.append(f"Expected 6 team blocks, found {len(team_blocks)}")
    roster_by_id = {p["id"]: p for p in roster}
    team_poke_count = 0
    for ti, blk in enumerate(team_blocks, 1):
        # Stop at next heading if team 6
        blk = blk.split("### 5.9.")[0]
        rows = re.findall(
            r"^\|\s*\*\*([^*]+)\*\*\s*\(`#(\d+)`\)\s*\|\s*([^|]+?)\s*\|\s*(\d+)\s*/\s*(\d+)\s*/\s*(\d+)\s*/\s*(\d+)\s*/\s*(\d+)\s*/\s*(\d+)\s*—\s*\*\*(\d+)\*\*\s*\|[^|]+\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|",
            blk,
            re.MULTILINE,
        )
        if len(rows) != 6:
            errors.append(f"Team {ti} expected 6 rows, found {len(rows)}")
        relics_in_team = []
        for r in rows:
            team_poke_count += 1
            pname, pid_s, _, hp, atk, df, spa, spd, spe, bst, moves_col, item_col = r
            p = roster_by_id.get(int(pid_s))
            if not p:
                errors.append(f"Team {ti} {pname} ID #{pid_s} not in roster!")
                continue
            bs = p["base_stats"]
            got = [int(x) for x in (hp, atk, df, spa, spd, spe, bst)]
            exp = [bs["hp"], bs["atk"], bs["def"], bs["spa"], bs["spd"], bs["spe"], bs["bst"]]
            if got != exp:
                errors.append(f"Team {ti} {pname} stats mismatch: {got} vs {exp}")
            # Check moves exist in JSON
            for mv in re.findall(r"`([^`]+)`", moves_col):
                if mv not in moves_by_disp:
                    errors.append(f"Team {ti} {pname} move not in JSON: {mv}")
            # Check anti-synergy explicitly
            if "Choice Band" in item_col and "Swords Dance" in moves_col:
                errors.append(f"Team {ti} {pname} Choice Band + Swords Dance anti-synergy!")
            if "Assault Vest" in item_col and "Wide Guard" in moves_col:
                errors.append(f"Team {ti} {pname} Assault Vest + Wide Guard illegal!")
            if "Choice Specs" in item_col and "Dragon Darts" in moves_col:
                errors.append(f"Team {ti} {pname} Choice Specs + Dragon Darts anti-synergy!")
            if ti == 3 and pname == "Clefable" and "Moonlight" in moves_col:
                errors.append("Team 3 Sandstorm Clefable still has Moonlight!")
            # Check PvP Relic IDs
            r_ids = re.findall(r"RLC-[A-Z]{3}-0[12]", item_col)
            if len(r_ids) != 1:
                errors.append(f"Team {ti} {pname} expected 1 PvP Relic ID, found {r_ids}")
            else:
                if r_ids[0] not in valid_relics:
                    errors.append(f"Team {ti} {pname} invalid Relic ID: {r_ids[0]}")
                relics_in_team.append(r_ids[0])
        if len(relics_in_team) != len(set(relics_in_team)):
            errors.append(f"Team {ti} violates Relic Item Clause: {relics_in_team}")

    # Check all RLC-* mentioned anywhere in text are valid in 03
    for rid in set(re.findall(r"RLC-[A-Z]{3}-0[12]", text)):
        if rid not in valid_relics:
            errors.append(f"Invalid Relic ID anywhere in doc: {rid}")

    print(f"[CHECK 5] 6 Sample Teams ({team_poke_count} Pokemon): 100% JSON stats, 0 anti-synergy, 100% valid & unique Battle Relics per team!")

    # 6. Verify Raid 12P + HP x60 / x45 / x48 / x50 & Party Co-op 4P present
    for token in ["12 Người Chơi", "3 Tổ Đội 4P Liên Kết", "HP ×60", "HP ×45", "HP ×48", "HP ×50", "WE-01", "WE-02", "WE-03", "WE-04", "Party Co-op 4P", "WE-12"]:
        if token not in sec5:
            errors.append(f"Missing Raid sync token in Section 5: '{token}'")
    print("[CHECK 6] Raid 4P vs 12P (WE-01..WE-04 & WE-12) synchronization verified!")

    if errors:
        print("\n!!! QA VERIFICATION FAILED WITH ERRORS:")
        for e in errors:
            print("  - " + e)
        sys.exit(1)
    else:
        print("\n>>> ALL 6 AUTOMATED QA CHECKS PASSED 100%! ZERO ERRORS! <<<")


if __name__ == "__main__":
    main()
