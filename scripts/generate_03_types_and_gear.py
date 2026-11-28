"""Generate e:\\Project\\Pokemon\\docs\\plan\\03_types_and_elemental_gear.md
100% synchronized with canonical JSON datasets in e:\\Project\\Pokemon\\docs\\plan\\data\\.
"""

from __future__ import annotations

import json
import math
from collections import Counter
from pathlib import Path
from typing import Any

DATA_DIR = Path(r"e:\Project\Pokemon\docs\plan\data")
OUT_FILE = Path(r"e:\Project\Pokemon\docs\plan\03_types_and_elemental_gear.md")

# Load canonical datasets
TYPES_RAW = json.loads((DATA_DIR / "types_18.json").read_text(encoding="utf-8"))
ROSTER_RAW: list[dict[str, Any]] = json.loads((DATA_DIR / "pokemon_roster.json").read_text(encoding="utf-8"))
MOVES_RAW: list[dict[str, Any]] = json.loads((DATA_DIR / "moves_database.json").read_text(encoding="utf-8"))
ABILITIES_RAW: list[dict[str, Any]] = json.loads((DATA_DIR / "abilities_database.json").read_text(encoding="utf-8"))

TYPES_ORDER: list[str] = list(TYPES_RAW["matrix_18x18"].keys())
MATRIX: dict[str, dict[str, float]] = TYPES_RAW["matrix_18x18"]
TYPE_RELS: dict[str, dict[str, Any]] = TYPES_RAW["types"]

POKE_BY_NAME: dict[str, dict[str, Any]] = {p["name"]: p for p in ROSTER_RAW}
MOVE_BY_NAME: dict[str, dict[str, Any]] = {m["name"]: m for m in MOVES_RAW}
ABILITY_BY_NAME: dict[str, dict[str, Any]] = {a["name"]: a for a in ABILITIES_RAW}

assert len(TYPES_ORDER) == 18, f"Expected 18 types, got {len(TYPES_ORDER)}"

TYPE_META: dict[str, dict[str, str]] = {
    "normal": {
        "en": "Normal",
        "vi": "Thường",
        "abbr": "NOR",
        "hex": "#A8A77A",
        "accent": "#6D6D4E",
        "style": "Cân bằng đa năng, HP lớn hoặc tốc độ cao, kho chiêu phủ hệ cực rộng và các chiêu ưu tiên mạnh",
        "synergy": "Không bị bất lợi bởi Thời tiết; `Morning Sun` hồi 2/3 HP dưới Nắng Gắt (Sun); chiêu đánh thường hưởng lợi trực tiếp từ `Pixilate` (đổi sang Fairy)",
    },
    "fire": {
        "en": "Fire",
        "vi": "Lửa",
        "abbr": "FIR",
        "hex": "#EE8130",
        "accent": "#9C531F",
        "style": "Tấn công bùng nổ (Wallbreaker/Sweeper), phá giáp Steel/Grass/Ice/Bug và rải trạng thái Bỏng (Burn) khống chế công vật lý",
        "synergy": "Cộng hưởng cực mạnh với **Harsh Sunlight (Nắng Gắt)**: tăng `1.5x` sát thương chiêu Fire, bật nội tại `Solar Power`; bị giảm `0.5x` trong **Rain (Mưa Rào)**",
    },
    "water": {
        "en": "Water",
        "vi": "Nước",
        "abbr": "WAT",
        "hex": "#6390F0",
        "accent": "#445E9C",
        "style": "Trục xoay công thủ toàn diện (Bulky Pivot / Sweeper), ít điểm yếu, dễ ghép đội hình cân bằng và kiểm soát nhịp trận",
        "synergy": "Cộng hưởng cực mạnh với **Rain (Mưa Rào)**: tăng `1.5x` sát thương chiêu Water, kích hoạt `Swift Swim`, `Rain Dish`, `Dry Skin`, `Hydration`; bị giảm `0.5x` trong **Sun (Nắng Gắt)**",
    },
    "grass": {
        "en": "Grass",
        "vi": "Cỏ",
        "abbr": "GRA",
        "hex": "#7AC74C",
        "accent": "#4E8234",
        "style": "Kiểm soát sân đấu bằng trạng thái (Ngủ, Hạt Ký Sinh, Bột độc), hút máu hồi phục bền bỉ và khắc chế bộ đôi Water/Ground",
        "synergy": "Cộng hưởng với **Grassy Terrain (Thảo Trường)** (`1.3x` chiêu Grass + hồi 1/16 HP/lượt + giảm 50% `Earthquake`) và **Sun (Nắng Gắt)** (`Chlorophyll` ×2 SPD, `Solar Beam` bắn tức thì, `Synthesis` hồi 2/3 HP)",
    },
    "electric": {
        "en": "Electric",
        "vi": "Điện",
        "abbr": "ELE",
        "hex": "#F7D02C",
        "accent": "#A1871F",
        "style": "Tốc độ áp đảo, luân chuyển vị trí (`Volt Switch`), kiểm soát tốc độ đối thủ bằng Tê liệt (Paralysis) và chỉ có duy nhất 1 điểm yếu",
        "synergy": "Cộng hưởng với **Electric Terrain (Điện Trường)** (`1.3x` chiêu Electric, miễn Ngủ, `Rising Voltage` tăng gấp đôi sức mạnh) và **Rain (Mưa Rào)** (`Thunder` tất trúng 100%)",
    },
    "ice": {
        "en": "Ice",
        "vi": "Băng",
        "abbr": "ICE",
        "hex": "#96D9D6",
        "accent": "#638D8D",
        "style": "Sát thương công phá khắc hệ thuộc hàng mạnh nhất (diệt Dragon/Ground/Flying/Grass), lối đánh Glass Cannon tốc độ cao",
        "synergy": "Cộng hưởng với **Snow / Hail (Bão Tuyết)**: tăng `1.5x` DEF cho hệ Ice, `Blizzard` tất trúng 100%, mở khóa khiên kép `Aurora Veil`, kích hoạt `Ice Body` và `Snow Cloak`",
    },
    "fighting": {
        "en": "Fighting",
        "vi": "Giác Đấu",
        "abbr": "FIG",
        "hex": "#C22E28",
        "accent": "#7D1F1A",
        "style": "Cận chiến vật lý cường độ cao, xuyên thủng các hệ phòng ngự cứng như Steel/Rock/Normal/Dark, áp lực cực lớn bằng chiêu sát thương cao",
        "synergy": "Không phụ thuộc Thời tiết; trong **Psychic Terrain** cần tránh phụ thuộc chiêu ưu tiên (`Mach Punch`, `Vacuum Wave`) vì bị chặn khi đánh mục tiêu chạm đất",
    },
    "poison": {
        "en": "Poison",
        "vi": "Độc",
        "abbr": "POI",
        "hex": "#A33EA1",
        "accent": "#682A68",
        "style": "Bào mòn dài hơi (Stall/Hazard Control), khắc tinh trực tiếp của hệ Fairy và Grass, hấp thụ sạch bẫy `Toxic Spikes` khi chạm đất",
        "synergy": "Hưởng lợi gián tiếp trong **Grassy Terrain** (giảm 50% sát thương `Earthquake` là khắc tinh chí mạng) và bị khắc chế trạng thái trong **Misty Terrain** (ngăn đặt Độc lên mục tiêu chạm đất)",
    },
    "ground": {
        "en": "Ground",
        "vi": "Đất",
        "abbr": "GRO",
        "hex": "#E2BF65",
        "accent": "#927D44",
        "style": "Sát thương diện rộng chủ lực (`Earthquake`), khắc chế tới 5 hệ (Fire, Electric, Poison, Rock, Steel) và chặn đứng hoàn toàn vòng lặp `Volt Switch`",
        "synergy": "Cộng hưởng với **Sandstorm (Bão Cát)**: miễn sát thương bão cát, kích hoạt `Sand Rush`, `Sand Force` (`1.3x` chiêu Ground), `Sand Veil`; cần lưu ý **Grassy Terrain** làm giảm nửa sát thương `Earthquake`",
    },
    "flying": {
        "en": "Flying",
        "vi": "Bay",
        "abbr": "FLY",
        "hex": "#A98FF3",
        "accent": "#6D5E9C",
        "style": "Cơ động bậc nhất, hỗ trợ tốc độ đội hình (`Tailwind`) và dọn bẫy sân (`Defog`), miễn nhiễm tuyệt đối hệ Ground cùng bẫy mặt đất",
        "synergy": "Cộng hưởng với **Rain (Mưa Rào)** (`Hurricane` tất trúng 100%); không nhận hiệu ứng mặt đất của 4 Địa hình (vừa miễn `Spikes`/`Sticky Web` vừa không được hưởng hồi máu `Grassy Terrain`)",
    },
    "psychic": {
        "en": "Psychic",
        "vi": "Tâm Linh",
        "abbr": "PSY",
        "hex": "#F95587",
        "accent": "#A13959",
        "style": "Pháp sư công đặc biệt (Special Sweeper) và điều phối chiến trường (`Trick Room`, `Reflect`, `Light Screen`, `Calm Mind`, `Future Sight`)",
        "synergy": "Cộng hưởng cực mạnh với **Psychic Terrain (Địa Hình Tâm Linh)**: tăng `1.3x` chiêu Psychic, chặn toàn bộ chiêu ưu tiên đối phương (khắc chế `Sucker Punch`/`Shadow Sneak`), `Expanding Force` tăng `1.5x` và đánh toàn sân",
    },
    "bug": {
        "en": "Bug",
        "vi": "Côn Trùng",
        "abbr": "BUG",
        "hex": "#A6B91A",
        "accent": "#6D7815",
        "style": "Cơ động chiến thuật (`U-turn`), đặt bẫy kiểm soát tốc độ (`Sticky Web`), tăng chỉ số nhanh (`Quiver Dance`) và trừng phạt hệ Psychic/Dark/Grass",
        "synergy": "Hưởng lợi trong **Rain (Mưa Rào)** nhờ giảm `0.5x` sát thương hệ Fire (khắc tinh lớn nhất của hệ Bug); bất lợi nặng dưới **Sun (Nắng Gắt)** do Fire tăng `1.5x`",
    },
    "rock": {
        "en": "Rock",
        "vi": "Đá",
        "abbr": "ROC",
        "hex": "#B6A136",
        "accent": "#786824",
        "style": "Đặt bẫy chiến lược số 1 game (`Stealth Rock`), phòng thủ vật lý cao, phủ đòn khắc cực đau vào Flying/Fire/Ice/Bug",
        "synergy": "Cộng hưởng đỉnh cao với **Sandstorm (Bão Cát)**: tự động tăng **`1.5x` SpD** suốt thời gian bão cát, miễn sát thương cát, kích hoạt `Sand Force` (`1.3x` chiêu Rock)",
    },
    "ghost": {
        "en": "Ghost",
        "vi": "Ma",
        "abbr": "GHO",
        "hex": "#735797",
        "accent": "#493963",
        "style": "Bậc thầy phá vỡ phòng tuyến (Spinblocker chặn `Rapid Spin`), miễn nhiễm kép Normal và Fighting, miễn bị giữ chân (Trapped), đòn STAB cực khó kháng",
        "synergy": "Cộng hưởng với **Fog (Sương Mù)** trong PvE (tăng `1.15x` sức mạnh chiêu Ghost) và hưởng lợi trong **Psychic Terrain** (chặn `Sucker Punch` và `Shadow Sneak` từ đối thủ)",
    },
    "dragon": {
        "en": "Dragon",
        "vi": "Rồng",
        "abbr": "DRA",
        "hex": "#6F35FC",
        "accent": "#4924A1",
        "style": "Chỉ số tổng (BST) vượt trội, kháng tứ trụ nguyên tố (Fire, Water, Grass, Electric), chuyên càn quét cuối trận bằng `Dragon Dance` hoặc `Draco Meteor`",
        "synergy": "Kháng cả 3 hệ thời tiết chủ lực (Fire/Water/Grass); bị khắc chế trực tiếp trong **Misty Terrain (Sương Tiên)** do sát thương chiêu Dragon nhắm vào mục tiêu chạm đất bị giảm `0.5x`",
    },
    "dark": {
        "en": "Dark",
        "vi": "Bóng Tối",
        "abbr": "DAR",
        "hex": "#705746",
        "accent": "#49392F",
        "style": "Sát thủ phá chiến thuật (`Knock Off`, `Taunt`, `Sucker Punch`, `Foul Play`), miễn nhiễm hoàn toàn hệ Psychic và trừng phạt Ghost/Psychic",
        "synergy": "Thường phối hợp xuất sắc với **Sandstorm** (như `Tyranitar`) và **Fog** trong PvE; cần lưu ý **Psychic Terrain** chặn đòn ưu tiên `Sucker Punch` lên mục tiêu chạm đất",
    },
    "steel": {
        "en": "Steel",
        "vi": "Thép",
        "abbr": "STE",
        "hex": "#B7B7CE",
        "accent": "#787887",
        "style": "Pháo đài phòng ngự tối thượng của toàn trò chơi: kháng tới **10 hệ** và miễn nhiễm **Poison**, khắc tinh số 1 của hệ Fairy/Ice/Rock",
        "synergy": "Miễn nhiễm sát thương **Sandstorm (Bão Cát)** và hưởng `Sand Force` (`1.3x` chiêu Steel); hưởng lợi lớn dưới **Rain (Mưa Rào)** vì làm yếu điểm yếu `Fire` đi `50%`; hưởng lợi trong **Grassy Terrain** nhờ giảm `50%` `Earthquake`",
    },
    "fairy": {
        "en": "Fairy",
        "vi": "Tiên",
        "abbr": "FAI",
        "hex": "#D685AD",
        "accent": "#9B6470",
        "style": "Khắc tinh tuyệt đối của hệ Dragon (miễn nhiễm `0x`), kiểm soát Dark và Fighting, hỗ trợ hồi phục/bảo kê đội hình và đánh phép cực ổn định",
        "synergy": "Cộng hưởng với **Misty Terrain (Sương Tiên)** (miễn toàn bộ Trạng thái chính và giảm 50% sát thương Dragon), **Sun (Nắng Gắt)** (`Moonlight` hồi `2/3` Max HP), và **Fog (Sương Mù)** PvE (`1.15x` sát thương Fairy)",
    },
}


def fmt_mult(v: float) -> str:
    if v == 2.0:
        return "**2x**"
    if v == 0.5:
        return "0.5"
    if v == 0.0:
        return "**0**"
    return "1"


def fmt_types(tlist: list[str]) -> str:
    if not tlist:
        return "Không có"
    return ", ".join(f"{TYPE_META[t]['en']} ({TYPE_META[t]['vi']})" for t in tlist)


def dual_profile(t1: str, t2: str) -> dict[float, list[str]]:
    buckets: dict[float, list[str]] = {4.0: [], 2.0: [], 1.0: [], 0.5: [], 0.25: [], 0.0: []}
    for atk in TYPES_ORDER:
        m = MATRIX[atk][t1] * MATRIX[atk][t2]
        buckets[m].append(atk)
    return buckets


def calc_stat_lv50(base: int, is_hp: bool = False, iv: int = 31, ev: int = 0, nature: float = 1.0) -> int:
    if is_hp:
        return ((2 * base + iv + (ev // 4)) * 50) // 100 + 50 + 10
    raw = ((2 * base + iv + (ev // 4)) * 50) // 100 + 5
    return int(math.floor(raw * nature))


def calc_damage_range(
    level: int,
    power: int,
    atk_stat: int,
    def_stat: int,
    stab: float,
    type_eff: float,
    weather: float = 1.0,
    crit: float = 1.0,
    burn: float = 1.0,
    terrain: float = 1.0,
    relic: float = 1.0,
) -> tuple[int, int]:
    if type_eff == 0.0:
        return (0, 0)
    base = (((2 * level) // 5 + 2) * power * atk_stat // def_stat) // 50 + 2
    vals = []
    for r in range(85, 101):
        d = base
        d = int(math.floor(d * weather))
        d = int(math.floor(d * crit))
        d = (d * r) // 100
        d = int(math.floor(d * stab))
        d = int(math.floor(d * type_eff))
        d = int(math.floor(d * burn))
        d = int(math.floor(d * terrain))
        d = int(math.floor(d * relic))
        vals.append(max(1, d))
    return (min(vals), max(vals))


CANONICAL_MOVE_DISPLAY: dict[str, str] = {
    "will-o-wisp": "Will-O-Wisp",
    "freeze-dry": "Freeze-Dry",
    "u-turn": "U-turn",
    "x-scissor": "X-Scissor",
    "mud-slap": "Mud-Slap",
    "double-edge": "Double-Edge",
}


def move_str(mname: str) -> str:
    m = MOVE_BY_NAME[mname]
    disp = CANONICAL_MOVE_DISPLAY.get(mname, m["display_name"])
    pwr = "—" if m["power"] in (None, 0) else str(m["power"])
    acc = "∞ (Tất trúng)" if m["accuracy"] is None else f"{m['accuracy']}%"
    cat_vi = {"physical": "Vật lý", "special": "Đặc biệt", "status": "Trạng thái"}[m["category"]]
    return f"`{disp}` ({TYPE_META[m['type']]['en']}, {cat_vi}, Power {pwr}, Acc {acc}, PP {m['pp']})"


def poke_stats_str(pname: str) -> str:
    p = POKE_BY_NAME[pname]
    bs = p["base_stats"]
    t_str = " / ".join(TYPE_META[t]["en"] for t in p["types"])
    ab_str = ", ".join(
        f"`{ABILITY_BY_NAME[a['name']]['display_name']}`" + (" (HA)" if a["is_hidden"] else "")
        for a in p["abilities"]
    )
    return (
        f"**{p['display_name']}** (`#{p['id']:03d}`, Hệ: **{t_str}** | "
        f"HP {bs['hp']} / ATK {bs['atk']} / DEF {bs['def']} / SpA {bs['spa']} / SpD {bs['spd']} / SPD {bs['spe']} / **BST {bs['bst']}** | "
        f"Nội tại: {ab_str} | Capture Rate: `{p['capture_rate']}`)"
    )


def catch_probability(hp_max: int, hp_cur: int, rate: int, ball_mult: float, status_mult: float, gear_mult: float = 1.0, heavy_mod: int = 0) -> tuple[int, float]:
    eff_rate = max(1, min(255, rate + heavy_mod))
    a = math.floor(((3 * hp_max - 2 * hp_cur) * eff_rate * ball_mult / (3 * hp_max)) * status_mult * gear_mult)
    if a >= 255:
        return (255, 100.0)
    if a <= 0:
        return (0, 0.0)
    b = math.floor(65536 / ((255 / a) ** (3 / 16)))
    p = ((b / 65536) ** 4) * 100.0
    return (a, p)


# Count Pokemon per type in canonical roster
ROSTER_TYPE_COUNTS = Counter()
for _p in ROSTER_RAW:
    for _t in _p["types"]:
        ROSTER_TYPE_COUNTS[_t] += 1


# ==============================================================================
# SECTION 4 DATA: 18 TRAINER ELEMENTAL OUTFITS
# ==============================================================================
OUTFITS_18: list[dict[str, str]] = [
    {
        "type": "normal",
        "name_en": "Wanderer's Classic Attire",
        "name_vi": "Bộ Lữ Khách Nguyên Bản",
        "head": "Mũ Lưỡi Trai Khởi Hành (Origin Field Cap)",
        "body": "Áo Khoác Vải Bố Kanto (Kanto Canvas Jacket)",
        "legs": "Quần Túi Hộp & Giày Chạy Bộ Đệm Khí (All-Terrain Cargo & Air Runners)",
        "acc": "Khăn Choàng Đa Năng & Ba Lô Dã Ngoại (Versatile Scarf & Explorer Pack)",
        "bonus2": "Tăng **`+15%` tỷ lệ bắt (`Bonus_gear = 1.15x`)** Pokémon hệ `Normal`; tăng `+15%` EXP nhận được cho Pokémon hệ `Normal` trong đội; giảm `20%` tiêu hao thể lực khi chạy bộ trên mọi tuyến đường bộ (Route).",
        "bonus4": "Mở khóa lối tắt **Thảo Nguyên Tinh Khiết (Pristine Meadow Paths)**; tăng `+20%` tỷ lệ rơi vật phẩm từ nội tại `Pickup`; tăng `+25%` xác suất gặp Pokémon hệ `Normal` mang Nội tại Ẩn (Hidden Ability) và thêm `+1` lần gieo kiểm tra Biến thể Hiếm (Alpha/Shiny) tại đồng cỏ mở.",
        "source": "Huy hiệu Đạo quán Hệ Normal (Hoặc Nhiệm vụ Tân Thủ Lữ Khách Kanto) + Bản vẽ từ Boss Raid 4★ `Snorlax` (`#143`) / `Blissey` (`#242`) + Tinh Thể Thường.",
    },
    {
        "type": "fire",
        "name_en": "Pyroclast Vanguard Suit",
        "name_vi": "Bộ Tiên Phong Dung Nham",
        "head": "Mũ Kính Bảo Hộ Chống Khói Tro (Ember Visor Helm)",
        "body": "Áo Giáp Dệt Sợi Bazan Cách Nhiệt (Basalt-Weave Thermal Coat)",
        "legs": "Quần Bọc Hợp Kim & Ủng Đi Tro Nóng (Cinder-Guard Greaves & Magma Boots)",
        "acc": "Áo Choàng Tro Tàn Phát Quang (Smoldering Ash Mantle)",
        "bonus2": "Tăng **`+18%` tỷ lệ bắt (`Bonus_gear = 1.18x`)** Pokémon hệ `Fire`; tăng `+20%` tốc độ ấp trứng khi đi cùng Pokémon có `Flame Body`; tăng `+15%` sản lượng quặng và tinh thể khai thác gần vùng núi lửa.",
        "bonus4": "**Miễn nhiễm hoàn toàn hiệu ứng Sốc Nhiệt & Bỏng Môi Trường** tại miệng núi lửa Đảo Cinnabar và Hầm Lò Dung Nham; mở khóa khu vực **Lõi Hỏa Diệm (Volcanic Caldera Core)**; tăng `+25%` xác suất gặp Pokémon hệ `Fire` mang Hidden Ability và thêm `+1` lần roll Biến thể Hiếm dưới thời tiết Nắng Gắt.",
        "source": "Huy hiệu Đạo quán Cinnabar (Blaine) + Bản vẽ từ Boss Raid 5★ `Charizard` (`#006`) / `Moltres` (`#146`) / `Magmortar` (`#467`) + Tinh Thể Lửa.",
    },
    {
        "type": "water",
        "name_en": "Tidecaller Diver Regalia",
        "name_vi": "Bộ Kình Ngư Triều Dâng",
        "head": "Mặt Nạ Dưỡng Khí Áp Suất Cao (Abyssal Breather Mask)",
        "body": "Áo Lặn Vảy Lam Kháng Áp (Cerulean Scale Wetsuit)",
        "legs": "Quần Lặn Khí Động & Chân Vịt Cơ Khí (Hydro-Fin Trousers & Thruster Flippers)",
        "acc": "Áo Choàng Sóng Bạc Tỏa Sương (Silver-Tide Hydro Cape)",
        "bonus2": "Tăng **`+18%` tỷ lệ bắt (`Bonus_gear = 1.18x`)** Pokémon hệ `Water`; tăng `+25%` tốc độ lướt sóng (Surf) và tăng `+20%` tỷ lệ cá hiếm cắn câu khi dùng Super Rod.",
        "bonus4": "**Miễn nhiễm Áp Suất Đáy Biển & Hết Dưỡng Khí** khi lặn sâu; mở khóa khu vực **Rãnh Biển Quần Đảo Seafoam (Seafoam Trench)**; tăng `+25%` xác suất gặp Pokémon hệ `Water` mang Hidden Ability và thêm `+1` lần roll Biến thể Hiếm trong thời tiết Mưa Rào hoặc vùng nước sâu.",
        "source": "Huy hiệu Đạo quán Cerulean (Misty) + Bản vẽ từ Boss Raid 5★ `Gyarados` (`#130`) / `Lapras` (`#131`) / `Greninja` (`#658`) + Tinh Thể Nước.",
    },
    {
        "type": "grass",
        "name_en": "Verdant Botanist Vestments",
        "name_vi": "Bộ Hiền Giả Rừng Xanh",
        "head": "Mũ Lá Rừng Đan Dây Leo (Canopy Ranger Hood)",
        "body": "Áo Choàng Thân Mộc Bện Thảo Dược (Sylvan Bark Tunic)",
        "legs": "Quần Rừng Chống Gai & Ủng Rễ Cây (Bramble-Proof Leggings & Rootstep Boots)",
        "acc": "Đai Bình Thu Thập Bào Tử & Hoa Tươi (Botanist Spore Satchel & Vine Cloak)",
        "bonus2": "Tăng **`+18%` tỷ lệ bắt (`Bonus_gear = 1.18x`)** Pokémon hệ `Grass`; nhân đôi sản lượng thu hoạch Quả Mọng (Berries) và thảo dược chế thuốc; giảm `50%` phạm vi phát hiện của Pokémon hoang dã trong bụi cỏ cao.",
        "bonus4": "**Miễn nhiễm Mê Cung Gai Độc & Bào Tử Gây Mê** trong rừng cổ thụ; mở khóa khu vực **Thánh Địa Cổ Mộc (Ancient Grove Sanctuary)**; tăng `+25%` xác suất gặp Pokémon hệ `Grass` mang Hidden Ability và thêm `+1` lần roll Biến thể Hiếm trên vùng Thảo Trường.",
        "source": "Huy hiệu Đạo quán Celadon (Erika) + Bản vẽ từ Boss Raid 5★ `Venusaur` (`#003`) / `Tangrowth` (`#465`) / `Exeggutor` (`#103`) + Tinh Thể Cỏ.",
    },
    {
        "type": "electric",
        "name_en": "Voltstrike Engineer Rig",
        "name_vi": "Bộ Kỹ Sư Xung Điện",
        "head": "Tai Nghe Cách Điện & Kính Đo Tần Số (Arc-Insulated Headset & Volt Goggles)",
        "body": "Áo Giáp Cao Su Tổng Hợp Dẫn Tụ (Dielectric Capacitor Jacket)",
        "legs": "Quần Nối Đất & Giày Chống Tĩnh Điện (Grounding Pants & Surge-Step Boots)",
        "acc": "Cuộn Cảm Tesla Sau Lưng (Back-Mounted Mini Tesla Coil)",
        "bonus2": "Tăng **`+18%` tỷ lệ bắt (`Bonus_gear = 1.18x`)** Pokémon hệ `Electric`; tăng `+20%` tốc độ chạy và di chuyển bằng xe đạp điện; giảm `20%` thời gian hồi chiêu máy quét Radar tìm Pokémon hiếm.",
        "bonus4": "**Miễn nhiễm Vùng Từ Trường Nhiễu Loạn & Sét Đánh Môi Trường** tại Nhà Máy Điện Bỏ Hoang (Power Plant); mở khóa **Lò Phản Ứng Cao Thế (High-Voltage Core)**; tăng `+25%` xác suất gặp Pokémon hệ `Electric` mang Hidden Ability và thêm `+1` lần roll Biến thể Hiếm trong cơn giông sét.",
        "source": "Huy hiệu Đạo quán Vermilion (Lt. Surge) + Bản vẽ từ Boss Raid 5★ `Zapdos` (`#145`) / `Electivire` (`#466`) / `Magnezone` (`#462`) + Tinh Thể Điện.",
    },
    {
        "type": "ice",
        "name_en": "Glacier Warden Parka",
        "name_vi": "Bộ Hộ Vệ Băng Hà",
        "head": "Mũ Trùm Lông Tuyết & Kính Chống Chói Băng (Frostbite Fur Hood & Snow Goggles)",
        "body": "Áo Khoác Giữ Nhiệt Lõi Pha Lê (Permafrost Thermal Parka)",
        "legs": "Quần Lót Nỉ & Giày Đinh Bám Băng (Insulated Trousers & Crampon Ice-Boots)",
        "acc": "Khăn Choàng Tuyết Kết Tinh (Crystalline Blizzard Mantle)",
        "bonus2": "Tăng **`+18%` tỷ lệ bắt (`Bonus_gear = 1.18x`)** Pokémon hệ `Ice`; loại bỏ hoàn toàn hiện tượng trượt mất kiểm soát trên mặt sàn băng; tăng `+20%` tầm nhìn trong Bão Tuyết bản đồ.",
        "bonus4": "**Miễn nhiễm Cóng Lạnh Môi Trường (Hypothermia)** và không bị giảm tốc độ chạy trong tuyết sâu; mở khóa **Đỉnh Băng Phong Ấn (Frozen Summit Cavern)**; tăng `+25%` xác suất gặp Pokémon hệ `Ice` mang Hidden Ability và thêm `+1` lần roll Biến thể Hiếm khi trời đổ tuyết.",
        "source": "Nhiệm vụ Chuyên Gia Đảo Băng Seafoam (Lorelei) + Bản vẽ từ Boss Raid 5★ `Articuno` (`#144`) / `Glaceon` (`#471`) / `Cloyster` (`#091`) + Tinh Thể Băng.",
    },
    {
        "type": "fighting",
        "name_en": "Grandmaster Dojo Gi",
        "name_vi": "Bộ Võ Sư Cực Đạo",
        "head": "Băng Đô Ý Chí Bất Khuất (Indomitable Focus Headband)",
        "body": "Võ Phục Khâu Sợi Cương Thiết (Reinforced Martial Gi)",
        "legs": "Quần Võ Rộng & Giày Vải Đế Bám (Agility Hakama & Dojo Tabi Boots)",
        "acc": "Đai Lưng Bậc Thầy & Băng Quấn Tay Hào Khí (Black-Belt Sash & Aura Handwraps)",
        "bonus2": "Tăng **`+18%` tỷ lệ bắt (`Bonus_gear = 1.18x`)** Pokémon hệ `Fighting`; tăng `+20%` điểm EV nhận được sau mỗi trận tập luyện PvE cho toàn đội; tăng tốc độ đập vỡ tảng đá cản đường (Rock Smash) thêm `50%`.",
        "bonus4": "**Miễn nhiễm Kiệt Sức Địa Hình Dốc Đứng** khi leo vách núi Võ Đường; mở khóa **Đỉnh Thử Thách Chiến Thần (Summit Trial Arena)** để khiêu chiến Boss huấn luyện EV hàng tuần; tăng `+25%` xác suất gặp Pokémon hệ `Fighting` mang Hidden Ability và thêm `+1` lần roll Biến thể Hiếm.",
        "source": "Nhiệm vụ Võ Đường Saffron (Fighting Dojo / Bruno) + Bản vẽ từ Boss Raid 5★ `Lucario` (`#448`) / `Machamp` (`#068`) / `Annihilape` (`#979`) + Tinh Thể Giác Đấu.",
    },
    {
        "type": "poison",
        "name_en": "Venom Alchemist Shroud",
        "name_vi": "Bộ Giả Kim Độc Vụ",
        "head": "Mặt Nạ Lọc Khí Độc Mỏ Hạc (Plague-Filter Respirator Mask)",
        "body": "Áo Choàng Da Kháng Ăn Mòn (Acid-Proof Alchemist Trenchcoat)",
        "legs": "Quần Bọc Màng Chống Thấm & Ủng Đầm Lầy (Bio-Seal Leggings & Bog Boots)",
        "acc": "Giá Ống Nghiệm Huyết Thanh & Khăn Phủ Vai (Antidote Vial Bandolier & Shroud)",
        "bonus2": "Tăng **`+18%` tỷ lệ bắt (`Bonus_gear = 1.18x`)** Pokémon hệ `Poison`; tự động giảm `50%` lượng độc tố bản đồ lên đội hình khi di chuyển; tăng `+25%` tỷ lệ chế tạo ra thêm thuốc giải/thuốc hồi máu phụ tại bàn giả kim.",
        "bonus4": "**Miễn nhiễm hoàn toàn Đầm Lầy Axit & Khí Độc Hầm Mỏ**; mở khóa khu vực **Hầm Cống Cổ Fuchsia (Toxic Catacombs)**; tăng `+25%` xác suất gặp Pokémon hệ `Poison` mang Hidden Ability và thêm `+1` lần roll Biến thể Hiếm tại vùng đầm lầy.",
        "source": "Huy hiệu Đạo quán Fuchsia (Koga) + Bản vẽ từ Boss Raid 5★ `Nidoking` (`#034`) / `Crobat` (`#169`) / `Muk` (`#089`) + Tinh Thể Độc.",
    },
    {
        "type": "ground",
        "name_en": "Duneshatter Nomad Armor",
        "name_vi": "Bộ Du Mục Sa Mạc",
        "head": "Khăn Trùm Chống Cát & Kính Bão Sa Mạc (Sandstorm Turban & Dune Goggles)",
        "body": "Áo Giáp Da Thằn Lằn Đất Khô (Terracotta Nomad Vest)",
        "legs": "Quần Đệm Đầu Gối & Ủng Đi Cát Lún (Seismic Knee-Guard Pants & Quicksand Boots)",
        "acc": "Áo Choàng Cát Vàng & Xẻng Dò Hóa Thạch (Ochre Sand Cloak & Fossil Detector)",
        "bonus2": "Tăng **`+18%` tỷ lệ bắt (`Bonus_gear = 1.18x`)** Pokémon hệ `Ground`; hiển thị vị trí vật phẩm chôn ngầm (Itemfinder thụ động) trong bán kính `15m`; tăng `+20%` tỷ lệ đào được Hóa thạch và Mảnh Sao.",
        "bonus4": "**Miễn nhiễm Cát Lún & Giảm Tầm Nhìn Trong Bão Cát Bản Đồ**; mở khóa **Địa Cung Hầm Mỏ Diglett Sâu (Subterranean Tectonic Rift)**; tăng `+25%` xác suất gặp Pokémon hệ `Ground` mang Hidden Ability và thêm `+1` lần roll Biến thể Hiếm trong bão cát hoặc hang động đất.",
        "source": "Huy hiệu Đạo quán Viridian (Giovanni) + Bản vẽ từ Boss Raid 5★ `Garchomp` (`#445`) / `Rhyperior` (`#464`) / `Steelix` (`#208`) + Tinh Thể Đất.",
    },
    {
        "type": "flying",
        "name_en": "Skyward Aviator Harness",
        "name_vi": "Bộ Không Kỵ Trường Phong",
        "head": "Mũ Phi Công Cánh Gió & Kính Lọc Mây (Zephyr Aviator Helmet & Cloud Visor)",
        "body": "Áo Khoác Phi Công Siêu Nhẹ Khí Động (Aero-Weave Flight Jacket)",
        "legs": "Quần Dây Đai Dù & Giày Đệm Đáp Đất (Stratos Harness Pants & Wind-Cushion Boots)",
        "acc": "Cánh Lượn Cơ Học Lông Vũ (Feather-Frame Glider Cape)",
        "bonus2": "Tăng **`+18%` tỷ lệ bắt (`Bonus_gear = 1.18x`)** Pokémon hệ `Flying`; tăng `+25%` tầm lượn từ trên cao xuống và giảm `50%` thời gian chờ dịch chuyển nhanh bằng `Fly` giữa các thành phố.",
        "bonus4": "**Miễn nhiễm Gió Giật Đỉnh Núi & Áp Suất Tầng Mây Cao**; mở khóa **Đảo Nổi Tầng Không (Sky Pillar Roost)**; tăng `+25%` xác suất gặp Pokémon hệ `Flying` mang Hidden Ability và thêm `+1` lần roll Biến thể Hiếm trên không trung và đỉnh núi.",
        "source": "Nhiệm vụ Đội Trinh Sát Bầu Trời Kanto + Bản vẽ từ Boss Raid 5★ `Dragonite` (`#149`) / `Aerodactyl` (`#142`) / `Pidgeot` (`#018`) + Tinh Thể Gió.",
    },
    {
        "type": "psychic",
        "name_en": "Astral Seer Robes",
        "name_vi": "Bộ Tiên Tri Tinh Tú",
        "head": "Vương Miện Cảm Ứng Niệm Lực (Telepathic Circlet)",
        "body": "Trường Bào Dệt Chữ Cổ Siêu Linh (Astral-Rune Mystic Robe)",
        "legs": "Quần Lụa Không Trọng Lực & Giày Niệm Khí (Levitation Silk Trousers & Astral Slippers)",
        "acc": "Vòng Hào Quang Phù Chú Xoay Sau Lưng (Floating Psychic Halo Mantle)",
        "bonus2": "Tăng **`+18%` tỷ lệ bắt (`Bonus_gear = 1.18x`)** Pokémon hệ `Psychic`; hiển thị trước **bản chất (Nature)** và biểu tượng sao **IV cao** của Pokémon hoang dã hệ Psychic trước khi tung bóng (kỹ năng Thấu Thị PvE).",
        "bonus4": "**Miễn nhiễm Mê Cung Dịch Chuyển Ảo Giác** tại các di tích tâm linh; mở khóa **Phòng Thí Nghiệm Hư Không Cerulean Cave (Astral Rift Chamber)**; tăng `+25%` xác suất gặp Pokémon hệ `Psychic` mang Hidden Ability và thêm `+1` lần roll Biến thể Hiếm.",
        "source": "Huy hiệu Đạo quán Saffron (Sabrina) + Bản vẽ từ Boss Raid 6★ `Mewtwo` (`#150`) / 5★ `Alakazam` (`#065`) / `Espeon` (`#196`) + Tinh Thể Tâm Linh.",
    },
    {
        "type": "bug",
        "name_en": "Chitin Tracker Carapace",
        "name_vi": "Bộ Thợ Săn Giáp Trùng",
        "head": "Mũ Kính Đa Giác Phóng Đại (Compound-Lens Scout Helm)",
        "body": "Áo Giáp Nhẹ Phủ Vỏ Kitin (Carapace-Plated Ranger Vest)",
        "legs": "Quần Trèo Cây & Giày Móc Bám Thân Gỗ (Canopy-Climber Pants & Chitin-Grip Boots)",
        "acc": "Vợt Lưới Năng Lượng & Hộp Đựng Mật Hoa (Energy Catch-Net & Honey Diffuser)",
        "bonus2": "Tăng **`+20%` tỷ lệ bắt (`Bonus_gear = 1.20x`)** Pokémon hệ `Bug`; nhân đôi thời gian hiệu lực của Mật Hoa (Honey) thu hút bầy đàn Pokémon hiếm trong rừng; tăng `+20%` tốc độ hoàn thành Sự kiện Săn Côn Trùng (Bug-Catching Contest).",
        "bonus4": "**Miễn nhiễm Tơ Nhện Trói Chân & Phấn Gây Ngứa Môi Trường**; mở khóa **Tổ Kén Cổ Đại Rừng Viridian (Primeval Hive Hollow)**; tăng `+25%` xác suất gặp Pokémon hệ `Bug` mang Hidden Ability và thêm `+1` lần roll Biến thể Hiếm trong rừng rậm.",
        "source": "Quán quân Giải Săn Côn Trùng Rừng Viridian + Bản vẽ từ Boss Raid 5★ `Scizor` (`#212`) / `Kleavor` (`#900`) / `Pinsir` (`#127`) + Tinh Thể Côn Trùng.",
    },
    {
        "type": "rock",
        "name_en": "Monolith Excavator Suit",
        "name_vi": "Bộ Thợ Mỏ Cự Thạch",
        "head": "Mũ Bảo Hộ Đèn Pha Khoáng Thạch (Caver's Headlamp Helmet)",
        "body": "Áo Giáp Phiến Đá Hoa Cương Siêu Bền (Granite-Plate Delver Coat)",
        "legs": "Quần Bảo Hộ Hầm Mỏ & Ủng Mũi Đá (Quarry-Guard Trousers & Crag-Tread Boots)",
        "acc": "Ba Lô Khoan Khai Thác & Đai Búa Địa Chất (Geo-Hammer Belt & Ore Pack)",
        "bonus2": "Tăng **`+18%` tỷ lệ bắt (`Bonus_gear = 1.18x`)** Pokémon hệ `Rock`; tăng `+30%` sản lượng khoáng thạch, Đá Tiến Hóa (Evolution Stones) và Hóa thạch khi đập mạch đá trong hang động.",
        "bonus4": "**Miễn nhiễm Sập Đá Hầm Mỏ & Mảnh Vỡ Bão Đá**; mở khóa **Mỏ Pha Lê Ngầm Mt. Moon (Deep Crystal Vein)**; tăng `+25%` xác suất gặp Pokémon hệ `Rock` mang Hidden Ability và thêm `+1` lần roll Biến thể Hiếm trong hang đá.",
        "source": "Huy hiệu Đạo quán Pewter (Brock) + Bản vẽ từ Boss Raid 5★ `Tyranitar` (`#248`) / `Rhyperior` (`#464`) / `Aerodactyl` (`#142`) + Tinh Thể Đá.",
    },
    {
        "type": "ghost",
        "name_en": "Phantom Medium Haori",
        "name_vi": "Bộ Linh Mục U Ảnh",
        "head": "Mặt Nạ Hồ Ly Linh Giới & Mũ Trùm Tím (Spectral Mask & Dusk Hood)",
        "body": "Áo Haori Bóng Đêm Thêu Lửa Ma Trơi (Wisp-Embroidered Haori)",
        "legs": "Quần Lụa Âm Ảnh & Giày Không Tiếng Động (Silent-Step Hakama & Phantom Sandals)",
        "acc": "Đèn Lồng Linh Hồn Dẫn Lối (Soul-Lantern Waist Charm & Ethereal Shawl)",
        "bonus2": "Tăng **`+18%` tỷ lệ bắt (`Bonus_gear = 1.18x`)** Pokémon hệ `Ghost`; xua tan màn sương mù che khuất tầm nhìn trong phạm vi `25m` vào ban đêm; tăng `+20%` tỷ lệ xuất hiện Pokémon hệ Ghost sau `20:00`.",
        "bonus4": "**Miễn nhiễm Lời Nguyền Hoảng Sợ & Sương Mù Hút Hồn** tại Tháp Pokémon Lavender; mở khóa **Tầng Ẩn Cõi U Minh (Ethereal Spire Floor)**; tăng `+25%` xác suất gặp Pokémon hệ `Ghost` mang Hidden Ability và thêm `+1` lần roll Biến thể Hiếm vào ban đêm hoặc trong Sương Mù.",
        "source": "Chuỗi Nhiệm vụ Tháp Lavender (Agatha) + Bản vẽ từ Boss Raid 5★ `Gengar` (`#094`) / `Dragapult` (`#887`) / `Mimikyu` (`#778`) + Tinh Thể Ma.",
    },
    {
        "type": "dragon",
        "name_en": "Draconic Sovereign Mantle",
        "name_vi": "Bộ Long Kỵ Hoàng Gia",
        "head": "Mũ Chiến Giáp Sừng Rồng (Wyrmhorn Crest Helm)",
        "body": "Chiến Giáp Vảy Rồng Cổ Đại (Ancient Dragonscale Cuirass)",
        "legs": "Quần Giáp Kỵ Sĩ & Ủng Vuốt Rồng (Drake-Guard Greaves & Talon Boots)",
        "acc": "Áo Choàng Đỏ Thẫm Biểu Tượng Nhà Vô Địch (Crimson Sovereign Cape)",
        "bonus2": "Tăng **`+18%` tỷ lệ bắt (`Bonus_gear = 1.18x`)** Pokémon hệ `Dragon`; giảm `20%` lượng EXP yêu cầu cho tốc độ lên cấp (hoặc tăng `+20%` EXP thực chiến PvE) đối với nhóm Pokémon tăng trưởng chậm (`Slow` growth rate như dòng `Dratini`, `Garchomp`, `Dragapult`).",
        "bonus4": "**Miễn nhiễm Áp Lực Long Uy (Draconic Pressure)** giúp thuần hóa và tiếp cận Boss Alpha hệ Rồng không bị đẩy lùi; mở khóa **Thánh Điện Hang Rồng (Dragon's Den Sanctum)**; tăng `+25%` xác suất gặp Pokémon hệ `Dragon` mang Hidden Ability và thêm `+1` lần roll Biến thể Hiếm.",
        "source": "Nhiệm vụ Cao Nguyên Indigo (Lance) + Bản vẽ từ Boss Raid 5★ `Dragonite` (`#149`) / `Garchomp` (`#445`) / `Kingdra` (`#230`) + Tinh Thể Rồng.",
    },
    {
        "type": "dark",
        "name_en": "Nightstalker Umbra Gear",
        "name_vi": "Bộ Dạ Hành Ám Ảnh",
        "head": "Mũ Trùm Bóng Tối & Kính Nhìn Đêm (Umbra Cowl & Night-Vision Monocle)",
        "body": "Áo Khoác Da Đen Hấp Thụ Ánh Sáng (Shadow-Weave Trench Coat)",
        "legs": "Quần Tác Chiến Linh Hoạt & Ủng Đệm Đế Mềm (Stealth Tactical Pants & Mute-Sole Boots)",
        "acc": "Khăn Quấn Mặt & Áo Choàng Trăng Khuyết (Eclipse Scarf & Crescent Cloak)",
        "bonus2": "Tăng **`+18%` tỷ lệ bắt (`Bonus_gear = 1.18x`)** Pokémon hệ `Dark`; tăng `+20%` tốc độ di chuyển vào ban đêm (`20:00–05:59`); giảm `60%` khoảng cách cảnh giác giúp dễ dàng tung bóng đánh úp sau lưng (Back Strike).",
        "bonus4": "**Miễn nhiễm Bóng Tối Tuyệt Đối & Bẫy Đột Kích Ban Đêm**; mở khóa **Chợ Đêm Huyền Bí & Hẻm Núi Nguyệt Thực (Eclipse Canyon)**; tăng `+25%` xác suất gặp Pokémon hệ `Dark` mang Hidden Ability và thêm `+1` lần roll Biến thể Hiếm vào khung giờ đêm.",
        "source": "Nhiệm vụ Điệp Viên Bóng Đêm + Bản vẽ từ Boss Raid 5★ `Umbreon` (`#197`) / `Absol` (`#359`) / `Tyranitar` (`#248`) + Tinh Thể Bóng Tối.",
    },
    {
        "type": "steel",
        "name_en": "Aegis Forgemaster Plate",
        "name_vi": "Bộ Thiết Giáp Đúc Lò",
        "head": "Mũ Giáp Thép Titan Kính Thẳng (Titanium Forge Visor)",
        "body": "Giáp Ngực Hợp Kim Cường Độ Cao (Aegis Alloy Breastplate)",
        "legs": "Quần Đai Cơ Khí & Ủng Khóa Từ Tính (Exosuit Leg-Braces & Mag-Lock Boots)",
        "acc": "Khiên Năng Lượng Gắn Vai & Áo Choàng Lưới Thép (Shoulder Aegis & Chainmail Cloak)",
        "bonus2": "Tăng **`+18%` tỷ lệ bắt (`Bonus_gear = 1.18x`)** Pokémon hệ `Steel`; giảm `20%` chi phí nguyên liệu khi chế tạo Poké Ball đặc biệt (Heavy Ball, Timer Ball) và nâng cấp trang bị tại Lò Rèn.",
        "bonus4": "**Miễn nhiễm Từ Trường Kéo Nặng & Bụi Kim Loại Sắc Nhọn**; mở khóa **Pháo Đài Công Xưởng Cổ Đại (Ancient Foundry Vault)**; tăng `+25%` xác suất gặp Pokémon hệ `Steel` mang Hidden Ability và thêm `+1` lần roll Biến thể Hiếm tại khu công nghiệp và hầm mỏ kim loại.",
        "source": "Nhiệm vụ Bậc Thầy Lò Rèn Silph Co. + Bản vẽ từ Boss Raid 5★ `Metagross` (`#376`) / `Steelix` (`#208`) / `Magnezone` (`#462`) + Tinh Thể Thép.",
    },
    {
        "type": "fairy",
        "name_en": "Moonblossom Enchanter Attire",
        "name_vi": "Bộ Nguyệt Hoa Yêu Tinh",
        "head": "Vòng Hoa Ánh Trăng Rung Chuông (Moonpetal Tiara)",
        "body": "Áo Choàng Lụa Ánh Xà Cừ (Iridescent Fae-Silk Coat)",
        "legs": "Quần/Váy Dệt Bụi Tiên & Giày Dải Ruy-Băng (Stardust Legwear & Ribbon Boots)",
        "acc": "Cánh Bướm Ánh Sáng & Dải Lụa Mơ Màng (Luminous Gossamer Wings & Ribbon Shawl)",
        "bonus2": "Tăng **`+18%` tỷ lệ bắt (`Bonus_gear = 1.18x`)** Pokémon hệ `Fairy`; tăng `+30%` tốc độ tăng Độ Thân Thiết (Friendship/Affection) cho toàn bộ đội hình khi cùng khám phá và cắm trại.",
        "bonus4": "**Miễn nhiễm Bụi Mê Hoặc & Ảo Ảnh Rừng Tiên**; mở khóa **Khu Vườn Ánh Trăng Mt. Moon (Moonlight Fae Glade)** vào đêm trăng tròn; tăng `+25%` xác suất gặp Pokémon hệ `Fairy` mang Hidden Ability và thêm `+1` lần roll Biến thể Hiếm.",
        "source": "Nhiệm vụ Huyền Thoại Đá Mặt Trăng (Mt. Moon) + Bản vẽ từ Boss Raid 5★ `Gardevoir` (`#282`) / `Sylveon` (`#700`) / `Clefable` (`#036`) + Tinh Thể Tiên.",
    },
]

# ==============================================================================
# SECTION 5.1 DATA: 36 BATTLE RELICS (2 PER TYPE x 18 TYPES)
# ==============================================================================
RELICS_36: list[dict[str, str]] = [
    # 1. NORMAL
    {
        "id": "RLC-NOR-01", "type": "normal", "role": "Công / Kỹ năng",
        "name_en": "Silk Resonance Crest", "name_vi": "Huy Hiệu Lụa Cộng Hưởng",
        "effect": "Tăng **`+18%`** (`1.18x`) sát thương mọi chiêu thức hệ `Normal`; các chiêu `Normal` có sức mạnh cơ bản `≤ 60` tăng thêm `+2%` (tổng `+20%`, chạm trần).",
        "limit": "Thụ động suốt trận; không cộng dồn với Bảo vật khác (1 slot/Pokémon).",
        "pvp": "Có (Chuẩn PvP Rank, Item Clause)",
        "source": "BP Shop (40 BP) / Raid 4★ `Snorlax`",
    },
    {
        "id": "RLC-NOR-02", "type": "normal", "role": "Thủ / Chiến thuật",
        "name_en": "Chilan Barrier Talisman", "name_vi": "Bùa Hộ Mệnh Kháng Đấu",
        "effect": "Khi Pokémon sở hữu chịu một đòn hệ `Fighting` siêu khắc (`2x`/`4x`), **giảm `35%`** (`0.65x`) sát thương đòn đó và tăng `+1` bậc `DEF` sau khi nhận đòn.",
        "limit": "Kích hoạt **1 lần duy nhất mỗi trận** (tiêu hao trong trận, tự hồi sau trận).",
        "pvp": "Có (Chuẩn PvP Rank, Item Clause)",
        "source": "BP Shop (40 BP) / Cửa hàng Đạo quán",
    },
    # 2. FIRE
    {
        "id": "RLC-FIR-01", "type": "fire", "role": "Công / Kỹ năng",
        "name_en": "Emberheart Cinder Core", "name_vi": "Lõi Hỏa Tâm Rực Cháy",
        "effect": "Tăng **`+15%`** (`1.15x`) sát thương mọi chiêu hệ `Fire`; đồng thời cộng thêm **`+5%`** xác suất gây trạng thái `Burn` cho các chiêu Fire vốn đã có tỷ lệ gây Burn (ví dụ `Flamethrower` từ `10%` → `15%`).",
        "limit": "Thụ động suốt trận; không vượt trần `+20%` sát thương.",
        "pvp": "Có (Chuẩn PvP Rank, Item Clause)",
        "source": "BP Shop (40 BP) / Raid 5★ `Charizard`",
    },
    {
        "id": "RLC-FIR-02", "type": "fire", "role": "Thủ / Chiến thuật",
        "name_en": "Obsidian Steam Ward", "name_vi": "Hộ Phù Hắc Diện Kháng Thủy",
        "effect": "Khi chịu đòn siêu khắc hệ `Water` hoặc `Rock` lần đầu tiên, **giảm `35%`** (`0.65x`) sát thương đòn đó; nếu đang trong thời tiết `Harsh Sunlight`, đồng thời hồi `10%` Max HP.",
        "limit": "Kích hoạt **1 lần duy nhất mỗi trận**.",
        "pvp": "Có (Chuẩn PvP Rank, Item Clause)",
        "source": "BP Shop (40 BP) / Raid 5★ `Moltres`",
    },
    # 3. WATER
    {
        "id": "RLC-WAT-01", "type": "water", "role": "Công / Kỹ năng",
        "name_en": "Abyssal Pearl Catalyst", "name_vi": "Trân Châu Hấp Thủy",
        "effect": "Tăng **`+18%`** (`1.18x`) sát thương mọi chiêu hệ `Water`; nếu thời tiết đang là `Rain`, chiêu hệ `Water` tiêu hao PP bình thường nhưng hồi `5%` Max HP khi đánh trúng mục tiêu.",
        "limit": "Thụ động suốt trận (hồi máu tối đa 1 lần/lượt).",
        "pvp": "Có (Chuẩn PvP Rank, Item Clause)",
        "source": "BP Shop (40 BP) / Raid 5★ `Blastoise`",
    },
    {
        "id": "RLC-WAT-02", "type": "water", "role": "Thủ / Chiến thuật",
        "name_en": "Tidebreaker Surge Shell", "name_vi": "Vỏ Sò Chống Xung Điện",
        "effect": "Khi chịu đòn siêu khắc hệ `Electric` hoặc `Grass` lần đầu tiên, **giảm `35%`** (`0.65x`) sát thương đòn đó và xóa bỏ mọi hiệu ứng giảm chỉ số `SPD` đang có trên bản thân.",
        "limit": "Kích hoạt **1 lần duy nhất mỗi trận**.",
        "pvp": "Có (Chuẩn PvP Rank, Item Clause)",
        "source": "BP Shop (40 BP) / Raid 5★ `Gyarados`",
    },
    # 4. GRASS
    {
        "id": "RLC-GRA-01", "type": "grass", "role": "Công / Kỹ năng",
        "name_en": "Verdant Seed Amplifier", "name_vi": "Hạt Giống Khuếch Đại Sinh Khí",
        "effect": "Tăng **`+15%`** (`1.15x`) sát thương mọi chiêu hệ `Grass`; các chiêu hút máu hệ Grass (`Giga Drain`) tăng thêm `15%` lượng HP hồi phục từ sát thương gây ra.",
        "limit": "Thụ động suốt trận.",
        "pvp": "Có (Chuẩn PvP Rank, Item Clause)",
        "source": "BP Shop (40 BP) / Raid 5★ `Venusaur`",
    },
    {
        "id": "RLC-GRA-02", "type": "grass", "role": "Thủ / Chiến thuật",
        "name_en": "Dewbark Fire-Shield", "name_vi": "Vỏ Mộc Ngậm Sương Chống Hỏa",
        "effect": "Khi chịu đòn siêu khắc hệ `Fire` hoặc `Ice` lần đầu tiên, **giảm `35%`** (`0.65x`) sát thương đòn đó; nếu `Grassy Terrain` đang kích hoạt, nhận thêm `+1` bậc `SpD`.",
        "limit": "Kích hoạt **1 lần duy nhất mỗi trận**.",
        "pvp": "Có (Chuẩn PvP Rank, Item Clause)",
        "source": "BP Shop (40 BP) / Raid 5★ `Tangrowth`",
    },
    # 5. ELECTRIC
    {
        "id": "RLC-ELE-01", "type": "electric", "role": "Công / Kỹ năng",
        "name_en": "Magnetron Arc Coil", "name_vi": "Cuộn Từ Trường Cao Thế",
        "effect": "Tăng **`+16%`** (`1.16x`) sát thương mọi chiêu hệ `Electric`; cộng thêm **`+5%`** độ chính xác cho các chiêu Electric có Acc `< 100%` (ví dụ `Thunder` tăng từ `70%` → `75%` ngoài mưa).",
        "limit": "Thụ động suốt trận.",
        "pvp": "Có (Chuẩn PvP Rank, Item Clause)",
        "source": "BP Shop (40 BP) / Raid 5★ `Zapdos`",
    },
    {
        "id": "RLC-ELE-02", "type": "electric", "role": "Thủ / Chiến thuật",
        "name_en": "Aero-Static Grounding Orb", "name_vi": "Cầu Tĩnh Điện Kháng Địa",
        "effect": "Khi chịu đòn siêu khắc hệ `Ground` lần đầu tiên, **giảm `35%`** (`0.65x`) sát thương đòn đó và tăng `+1` bậc `SPD` để tạo thế phản công ở lượt tiếp theo.",
        "limit": "Kích hoạt **1 lần duy nhất mỗi trận**.",
        "pvp": "Có (Chuẩn PvP Rank, Item Clause)",
        "source": "BP Shop (40 BP) / Raid 5★ `Electivire`",
    },
    # 6. ICE
    {
        "id": "RLC-ICE-01", "type": "ice", "role": "Công / Kỹ năng",
        "name_en": "Permafrost Prism Shard", "name_vi": "Lăng Kính Băng Vĩnh Cửu",
        "effect": "Tăng **`+18%`** (`1.18x`) sát thương mọi chiêu hệ `Ice`; đồng thời tăng `+2%` (tổng `+20%`) khi thời tiết đang là `Snow / Hail`.",
        "limit": "Thụ động suốt trận; khóa trần tuyệt đối `+20%`.",
        "pvp": "Có (Chuẩn PvP Rank, Item Clause)",
        "source": "BP Shop (40 BP) / Raid 5★ `Articuno`",
    },
    {
        "id": "RLC-ICE-02", "type": "ice", "role": "Thủ / Chiến thuật",
        "name_en": "Glacial Bastion Mirror", "name_vi": "Gương Băng Phản Lực",
        "effect": "Khi chịu đòn siêu khắc đầu tiên (thuộc `Fire`, `Fighting`, `Rock`, hoặc `Steel`), **giảm `35%`** (`0.65x`) sát thương đòn đó và giảm `-1` bậc `SPD` của kẻ đánh cận chiến tiếp xúc.",
        "limit": "Kích hoạt **1 lần duy nhất mỗi trận**.",
        "pvp": "Có (Chuẩn PvP Rank, Item Clause)",
        "source": "BP Shop (40 BP) / Raid 5★ `Lapras`",
    },
    # 7. FIGHTING
    {
        "id": "RLC-FIG-01", "type": "fighting", "role": "Công / Kỹ năng",
        "name_en": "Iron-Will Knuckle Band", "name_vi": "Băng Tay Thiết Quyền",
        "effect": "Tăng **`+16%`** (`1.16x`) sát thương mọi chiêu hệ `Fighting`; giảm `25%` sát thương phản ngược (recoil/crash) từ các chiêu đánh liều mạng hoặc giữ nguyên trạng thái nếu đánh phá `Reflect`.",
        "limit": "Thụ động suốt trận.",
        "pvp": "Có (Chuẩn PvP Rank, Item Clause)",
        "source": "BP Shop (40 BP) / Raid 5★ `Lucario`",
    },
    {
        "id": "RLC-FIG-02", "type": "fighting", "role": "Thủ / Chiến thuật",
        "name_en": "Zen Counter Sash", "name_vi": "Đai Thiền Hóa Giải",
        "effect": "Khi chịu đòn siêu khắc hệ `Fairy`, `Psychic`, hoặc `Flying` lần đầu tiên, **giảm `35%`** (`0.65x`) sát thương đòn đó và ngăn không bị `Flinch` trong lượt đó.",
        "limit": "Kích hoạt **1 lần duy nhất mỗi trận**.",
        "pvp": "Có (Chuẩn PvP Rank, Item Clause)",
        "source": "BP Shop (40 BP) / Raid 5★ `Machamp`",
    },
    # 8. POISON
    {
        "id": "RLC-POI-01", "type": "poison", "role": "Công / Kỹ năng",
        "name_en": "Viper Fang Distiller", "name_vi": "Nanh Độc Tinh Luyện",
        "effect": "Tăng **`+14%`** (`1.14x`) sát thương mọi chiêu hệ `Poison`; cộng thêm **`+10%`** tỷ lệ kích hoạt trạng thái `Poison` cho các chiêu Poison có hiệu ứng phụ (ví dụ `Sludge Bomb` từ `30%` → `40%`).",
        "limit": "Thụ động suốt trận.",
        "pvp": "Có (Chuẩn PvP Rank, Item Clause)",
        "source": "BP Shop (40 BP) / Raid 5★ `Nidoking`",
    },
    {
        "id": "RLC-POI-02", "type": "poison", "role": "Thủ / Chiến thuật",
        "name_en": "Miasma Regrowth Vial", "name_vi": "Lọ Huyết Thanh Tái Tạo",
        "effect": "Cuối mỗi lượt hồi `1/16` Max HP nếu người mang là hệ `Poison` (như Black Sludge); đồng thời khi chịu đòn siêu khắc hệ `Ground` hoặc `Psychic` đầu tiên khi HP trên `75%`, **giảm `25%`** sát thương đòn đó.",
        "limit": "Hồi máu thụ động mỗi lượt; giảm sát thương **1 lần duy nhất mỗi trận**.",
        "pvp": "Có (Chuẩn PvP Rank, Item Clause)",
        "source": "BP Shop (40 BP) / Raid 5★ `Muk`",
    },
    # 9. GROUND
    {
        "id": "RLC-GRO-01", "type": "ground", "role": "Công / Kỹ năng",
        "name_en": "Tectonic Silt Core", "name_vi": "Lõi Địa Chấn Hoàng Thổ",
        "effect": "Tăng **`+18%`** (`1.18x`) sát thương mọi chiêu hệ `Ground`; khi thời tiết đang là `Sandstorm`, chiêu `Ground` bỏ qua hiệu ứng giảm `0.5x` từ `Grassy Terrain` (vẫn tính `1.0x` nền).",
        "limit": "Thụ động suốt trận.",
        "pvp": "Có (Chuẩn PvP Rank, Item Clause)",
        "source": "BP Shop (40 BP) / Raid 5★ `Garchomp`",
    },
    {
        "id": "RLC-GRO-02", "type": "ground", "role": "Thủ / Chiến thuật",
        "name_en": "Permafrost-Proof Slab", "name_vi": "Phiến Đá Kháng Hàn",
        "effect": "Khi chịu đòn siêu khắc hệ `Ice`, `Water`, hoặc `Grass` lần đầu tiên, **giảm `35%`** (`0.65x`) sát thương đòn đó (đặc biệt hữu hiệu bảo vệ Pokémon yếu `4x Ice` như `Garchomp`).",
        "limit": "Kích hoạt **1 lần duy nhất mỗi trận**.",
        "pvp": "Có (Chuẩn PvP Rank, Item Clause)",
        "source": "BP Shop (40 BP) / Raid 5★ `Rhyperior`",
    },
    # 10. FLYING
    {
        "id": "RLC-FLY-01", "type": "flying", "role": "Công / Kỹ năng",
        "name_en": "Gale-Feather Crest", "name_vi": "Lông Vũ Cuồng Phong",
        "effect": "Tăng **`+16%`** (`1.16x`) sát thương mọi chiêu hệ `Flying`; đồng thời tăng `+5%` độ chính xác cho các chiêu Flying có Acc `< 100%` (như `Hurricane`, `Air Slash`, `Dual Wingbeat`).",
        "limit": "Thụ động suốt trận.",
        "pvp": "Có (Chuẩn PvP Rank, Item Clause)",
        "source": "BP Shop (40 BP) / Raid 5★ `Dragonite`",
    },
    {
        "id": "RLC-FLY-02", "type": "flying", "role": "Thủ / Chiến thuật",
        "name_en": "Cloudstep Hazard Boots", "name_vi": "Ủng Vân Bộ Xuyên Bẫy",
        "effect": "**Miễn nhiễm hoàn toàn sát thương và hiệu ứng của 4 Bẫy Sân** (`Stealth Rock`, `Spikes`, `Toxic Spikes`, `Sticky Web`) mỗi khi bước vào sân (tương đương Heavy-Duty Boots chuẩn Competitive) — cứu tinh cho hệ Flying yếu `Stealth Rock`.",
        "limit": "Thụ động suốt trận; vô hiệu nếu bị đánh rơi bằng `Knock Off`.",
        "pvp": "Có (Chuẩn PvP Rank, Item Clause)",
        "source": "BP Shop (40 BP) / Raid 5★ `Aerodactyl`",
    },
    # 11. PSYCHIC
    {
        "id": "RLC-PSY-01", "type": "psychic", "role": "Công / Kỹ năng",
        "name_en": "Twisted Astral Spoon", "name_vi": "Thìa Niệm Lực Xoắn",
        "effect": "Tăng **`+18%`** (`1.18x`) sát thương mọi chiêu hệ `Psychic`; khi đứng trên `Psychic Terrain`, chiêu hệ `Psychic` được bỏ qua lớp tăng `SpD` từ `Light Screen` của đối thủ một nửa (chỉ chịu `0.75x` thay vì `0.5x`).",
        "limit": "Thụ động suốt trận.",
        "pvp": "Có (Chuẩn PvP Rank, Item Clause)",
        "source": "BP Shop (40 BP) / Raid 5★ `Alakazam`",
    },
    {
        "id": "RLC-PSY-02", "type": "psychic", "role": "Thủ / Chiến thuật",
        "name_en": "Mind-Mirror Aegis", "name_vi": "Lá Chắn Gương Tâm",
        "effect": "Khi chịu đòn siêu khắc hệ `Dark`, `Ghost`, hoặc `Bug` lần đầu tiên, **giảm `35%`** (`0.65x`) sát thương đòn đó và tự động phản xạ trạng thái giảm chỉ số từ đòn đánh đó (nếu có).",
        "limit": "Kích hoạt **1 lần duy nhất mỗi trận**.",
        "pvp": "Có (Chuẩn PvP Rank, Item Clause)",
        "source": "BP Shop (40 BP) / Raid 5★ `Gardevoir`",
    },
    # 12. BUG
    {
        "id": "RLC-BUG-01", "type": "bug", "role": "Công / Kỹ năng",
        "name_en": "Silver Pollen Lens", "name_vi": "Thấu Kính Phấn Bạc",
        "effect": "Tăng **`+20%`** (`1.20x`, trần tối đa) sát thương mọi chiêu hệ `Bug`; giúp bù đắp bảng khắc hệ khó đánh của `Bug` khi tung `U-turn`, `Bug Buzz`, `Megahorn`, `First Impression`.",
        "limit": "Thụ động suốt trận.",
        "pvp": "Có (Chuẩn PvP Rank, Item Clause)",
        "source": "BP Shop (40 BP) / Raid 5★ `Scizor`",
    },
    {
        "id": "RLC-BUG-02", "type": "bug", "role": "Thủ / Chiến thuật",
        "name_en": "Molting Escape Husk", "name_vi": "Vỏ Lột Thoát Xác",
        "effect": "Khi chịu đòn siêu khắc hệ `Fire`, `Rock`, hoặc `Flying` lần đầu tiên, **giảm `35%`** (`0.65x`) sát thương đòn đó và nếu vẫn còn sống, tự động cho phép đổi Pokémon an toàn ngay cuối lượt (tùy chọn Switch-out).",
        "limit": "Kích hoạt **1 lần duy nhất mỗi trận**.",
        "pvp": "Có (Chuẩn PvP Rank, Item Clause)",
        "source": "BP Shop (40 BP) / Raid 5★ `Kleavor`",
    },
    # 13. ROCK
    {
        "id": "RLC-ROC-01", "type": "rock", "role": "Công / Kỹ năng",
        "name_en": "Meteorite Edge Stone", "name_vi": "Thiên Thạch Mài Sắc",
        "effect": "Tăng **`+14%`** (`1.14x`) sát thương mọi chiêu hệ `Rock` và cộng thêm **`+8%`** độ chính xác cho mọi chiêu Rock có Acc `< 100%` (`Stone Edge` `80%` → `88%`, `Rock Slide` `90%` → `98%`).",
        "limit": "Thụ động suốt trận.",
        "pvp": "Có (Chuẩn PvP Rank, Item Clause)",
        "source": "BP Shop (40 BP) / Raid 5★ `Tyranitar`",
    },
    {
        "id": "RLC-ROC-02", "type": "rock", "role": "Thủ / Chiến thuật",
        "name_en": "Monolith Bracing Plate", "name_vi": "Tấm Cố Định Cự Thạch",
        "effect": "Khi chịu đòn siêu khắc đầu tiên (`Fighting`, `Ground`, `Steel`, `Water`, hoặc `Grass`), **giảm `35%`** (`0.65x`) sát thương đòn đó; nếu đang trong `Sandstorm`, nhận thêm `+1` bậc `DEF`.",
        "limit": "Kích hoạt **1 lần duy nhất mỗi trận**.",
        "pvp": "Có (Chuẩn PvP Rank, Item Clause)",
        "source": "BP Shop (40 BP) / Raid 5★ `Rhyperior`",
    },
    # 14. GHOST
    {
        "id": "RLC-GHO-01", "type": "ghost", "role": "Công / Kỹ năng",
        "name_en": "Spellbound Spirit Tag", "name_vi": "Bùa Chú U Linh",
        "effect": "Tăng **`+16%`** (`1.16x`) sát thương mọi chiêu hệ `Ghost`; nếu mục tiêu đang chịu bất kỳ Trạng thái chính nào (Burn/Paralysis/Poison/Sleep/Freeze), tăng thêm `+4%` (tổng `+20%`, chạm trần).",
        "limit": "Thụ động suốt trận.",
        "pvp": "Có (Chuẩn PvP Rank, Item Clause)",
        "source": "BP Shop (40 BP) / Raid 5★ `Gengar`",
    },
    {
        "id": "RLC-GHO-02", "type": "ghost", "role": "Thủ / Chiến thuật",
        "name_en": "Phase-Shift Veil", "name_vi": "Màn Che Hoán Ảnh",
        "effect": "Khi chịu đòn siêu khắc hệ `Ghost` hoặc `Dark` lần đầu tiên, **giảm `35%`** (`0.65x`) sát thương đòn đó và làm kẻ tấn công tiếp xúc giảm `-1` bậc `ATK` hoặc `SpA` (tương ứng loại đòn vừa đánh).",
        "limit": "Kích hoạt **1 lần duy nhất mỗi trận**.",
        "pvp": "Có (Chuẩn PvP Rank, Item Clause)",
        "source": "BP Shop (40 BP) / Raid 5★ `Mimikyu`",
    },
    # 15. DRAGON
    {
        "id": "RLC-DRA-01", "type": "dragon", "role": "Công / Kỹ năng",
        "name_en": "Elder Wyrm Fang", "name_vi": "Nanh Cổ Long",
        "effect": "Tăng **`+18%`** (`1.18x`) sát thương mọi chiêu hệ `Dragon`; đồng thời ngăn hiệu ứng tự gây `Confusion` sau khi kết thúc chuỗi `Outrage` trong lần sử dụng đầu tiên của trận đấu.",
        "limit": "Tăng sát thương thụ động suốt trận; chống Confusion `1 lần/trận`.",
        "pvp": "Có (Chuẩn PvP Rank, Item Clause)",
        "source": "BP Shop (40 BP) / Raid 5★ `Dragonite`",
    },
    {
        "id": "RLC-DRA-02", "type": "dragon", "role": "Thủ / Chiến thuật",
        "name_en": "Frost-Bane Dragon Scale", "name_vi": "Vảy Rồng Kháng Băng Tiên",
        "effect": "Khi chịu đòn siêu khắc hệ `Ice`, `Fairy`, hoặc `Dragon` lần đầu tiên, **giảm `35%`** (`0.65x`) sát thương đòn đó (tránh bị OHKO bởi đòn `4x Ice` hoặc đòn STAB `Fairy`).",
        "limit": "Kích hoạt **1 lần duy nhất mỗi trận**.",
        "pvp": "Có (Chuẩn PvP Rank, Item Clause)",
        "source": "BP Shop (40 BP) / Raid 5★ `Kingdra`",
    },
    # 16. DARK
    {
        "id": "RLC-DAR-01", "type": "dark", "role": "Công / Kỹ năng",
        "name_en": "Eclipse Dread Shades", "name_vi": "Kính Đen Nhật Thực",
        "effect": "Tăng **`+16%`** (`1.16x`) sát thương mọi chiêu hệ `Dark`; nếu đánh vào mục tiêu đang có ít nhất `+1` bậc buff chỉ số bất kỳ, tăng thêm `+4%` (tổng `+20%`, chạm trần).",
        "limit": "Thụ động suốt trận.",
        "pvp": "Có (Chuẩn PvP Rank, Item Clause)",
        "source": "BP Shop (40 BP) / Raid 5★ `Absol`",
    },
    {
        "id": "RLC-DAR-02", "type": "dark", "role": "Thủ / Chiến thuật",
        "name_en": "Umbral Counter Cloak", "name_vi": "Áo Choàng Ám Phản",
        "effect": "Khi chịu đòn siêu khắc hệ `Fighting`, `Fairy`, hoặc `Bug` lần đầu tiên, **giảm `35%`** (`0.65x`) sát thương đòn đó; đồng thời miễn nhiễm hiệu ứng phụ gây tụt chỉ số từ đòn đánh đó (như giảm SpA của `Moonblast`).",
        "limit": "Kích hoạt **1 lần duy nhất mỗi trận**.",
        "pvp": "Có (Chuẩn PvP Rank, Item Clause)",
        "source": "BP Shop (40 BP) / Raid 5★ `Umbreon`",
    },
    # 17. STEEL
    {
        "id": "RLC-STE-01", "type": "steel", "role": "Công / Kỹ năng",
        "name_en": "Tempered Alloy Coat", "name_vi": "Lớp Phủ Hợp Kim Tôi Luyện",
        "effect": "Tăng **`+16%`** (`1.16x`) sát thương mọi chiêu hệ `Steel`; tăng thêm `+5%` xác suất kích hoạt hiệu ứng phụ của chiêu Steel (ví dụ `Iron Head` Flinch `30%` → `35%`, `Flash Cannon` giảm SpD `10%` → `15%`).",
        "limit": "Thụ động suốt trận.",
        "pvp": "Có (Chuẩn PvP Rank, Item Clause)",
        "source": "BP Shop (40 BP) / Raid 5★ `Metagross`",
    },
    {
        "id": "RLC-STE-02", "type": "steel", "role": "Thủ / Chiến thuật",
        "name_en": "Thermite-Proof Alloy Core", "name_vi": "Lõi Cách Nhiệt Chống Hỏa",
        "effect": "Khi chịu đòn siêu khắc hệ `Fire`, `Ground`, hoặc `Fighting` lần đầu tiên, **giảm `35%`** (`0.65x`) sát thương đòn đó và miễn nhiễm trạng thái `Burn` từ đòn đánh đó (chống đòn `4x Fire` lên `Scizor` hoặc `4x Ground` lên `Magnezone`).",
        "limit": "Kích hoạt **1 lần duy nhất mỗi trận**.",
        "pvp": "Có (Chuẩn PvP Rank, Item Clause)",
        "source": "BP Shop (40 BP) / Raid 5★ `Steelix`",
    },
    # 18. FAIRY
    {
        "id": "RLC-FAI-01", "type": "fairy", "role": "Công / Kỹ năng",
        "name_en": "Pixie Starlight Ribbon", "name_vi": "Dải Lụa Tinh Quang",
        "effect": "Tăng **`+15%`** (`1.15x`) sát thương mọi chiêu hệ `Fairy`; các chiêu hồi phục bản thân hoặc đồng đội (`Moonlight`, `Draining Kiss`) tăng thêm `+10%` lượng HP phục hồi.",
        "limit": "Thụ động suốt trận.",
        "pvp": "Có (Chuẩn PvP Rank, Item Clause)",
        "source": "BP Shop (40 BP) / Raid 5★ `Sylveon`",
    },
    {
        "id": "RLC-FAI-02", "type": "fairy", "role": "Thủ / Chiến thuật",
        "name_en": "Silver-Mist Purification Charm", "name_vi": "Bùa Thanh Tẩy Sương Bạc",
        "effect": "Khi chịu đòn siêu khắc hệ `Steel` hoặc `Poison` lần đầu tiên, **giảm `35%`** (`0.65x`) sát thương đòn đó và tự động giải trừ Trạng thái chính (nếu bị `Poison` từ đòn đánh đó).",
        "limit": "Kích hoạt **1 lần duy nhất mỗi trận**.",
        "pvp": "Có (Chuẩn PvP Rank, Item Clause)",
        "source": "BP Shop (40 BP) / Raid 5★ `Clefable`",
    },
]

# ==============================================================================
# SECTION 5.2 DATA: 18 POKEMON COSMETICS (PURE VISUAL, 0 STATS)
# ==============================================================================
COSMETICS_18: list[dict[str, str]] = [
    {
        "id": "COS-NOR-01", "type": "normal",
        "name_en": "Champion's Silk Bowtie", "name_vi": "Nơ Lụa Nhà Vô Địch",
        "socket": "Cổ / Ngực (Neck Socket)",
        "visual": "Chiếc nơ lụa màu kem viền vàng kim khâu nổi huy hiệu Poké Ball; tung bụi sao lấp lánh nhẹ khi Pokémon bước ra khỏi bóng.",
        "compat": "Gắn được cho mọi loài Pokémon (đặc biệt nổi bật trên `Snorlax`, `Eevee`, `Blissey`, `Kangaskhan`).",
        "source": "Thưởng Chuỗi Nhiệm Vụ Bắt Đủ 50 Loài Pokédex / Salon Thời Trang Celadon.",
    },
    {
        "id": "COS-FIR-01", "type": "fire",
        "name_en": "Solar Ember Scarf", "name_vi": "Khăn Quàng Tàn Hỏa",
        "socket": "Cổ (Neck Socket)",
        "visual": "Khăn choàng đỏ cam cháy rực với phần đuôi khăn luôn bồng bềnh và thả tia lửa nhỏ bay lên trong gió.",
        "compat": "Mọi loài Pokémon (nổi bật trên `Charizard`, `Arcanine`, `Flareon`, `Ninetales`).",
        "source": "Thành Tựu Hạ Gục 20 Boss Raid Hệ Fire / Xưởng Chế Tạo Trang Sức.",
    },
    {
        "id": "COS-WAT-01", "type": "water",
        "name_en": "Cerulean Bubble Crown", "name_vi": "Vương Miện Bong Bóng Lam",
        "socket": "Đỉnh đầu (Head Socket)",
        "visual": "Vương miện mảnh đính 3 viên ngọc trai xanh lam, tạo vòng bong bóng trong suốt óng ánh lơ lửng quanh đỉnh đầu.",
        "compat": "Mọi loài Pokémon (nổi bật trên `Blastoise`, `Vaporeon`, `Lapras`, `Gyarados`).",
        "source": "Thành Tựu Hạ Gục 20 Boss Raid Hệ Water / Đấu Trường Biển Cerulean.",
    },
    {
        "id": "COS-GRA-01", "type": "grass",
        "name_en": "Spring Blossom Wreath", "name_vi": "Vòng Hoa Xuân Nở",
        "socket": "Đỉnh đầu / Cổ (Head/Neck Dual Socket)",
        "visual": "Vòng hoa anh đào và lá non đan tươi, tự động tỏa cánh hoa bay theo mỗi bước chạy khi Pokémon theo sau chủ.",
        "compat": "Mọi loài Pokémon (nổi bật trên `Venusaur`, `Leafeon`, `Bellossom`, `Bulbasaur`).",
        "source": "Thành Tựu Thu Hoạch 100 Quả Mọng / Cửa Hàng Hoa Celadon.",
    },
    {
        "id": "COS-ELE-01", "type": "electric",
        "name_en": "Thunderbolt Visor Shades", "name_vi": "Kính Râm Tia Chớp",
        "socket": "Mắt / Trán (Face Socket)",
        "visual": "Cặp kính thể thao gọng tia sét vàng rực phát tia điện tĩnh xanh vàng nhỏ li ti hai bên gọng mỗi khi Pokémon gầm vang.",
        "compat": "Mọi loài Pokémon (nổi bật trên `Pikachu`, `Jolteon`, `Electivire`, `Zapdos`).",
        "source": "Thành Tựu Hạ Gục 20 Boss Raid Hệ Electric / Sự Kiện Đua Tốc Độ Vermilion.",
    },
    {
        "id": "COS-ICE-01", "type": "ice",
        "name_en": "Snowflake Crystal Halo", "name_vi": "Vòng Hào Quang Bông Tuyết",
        "socket": "Sau đầu / Lưng (Back Halo Socket)",
        "visual": "Vòng xoay 6 cánh bông tuyết pha lê bán trong suốt trôi chậm sau gáy, thả bông tuyết mịn tan trong không trung.",
        "compat": "Mọi loài Pokémon (nổi bật trên `Glaceon`, `Articuno`, `Lapras`, `Cloyster`).",
        "source": "Thành Tựu Hạ Gục 20 Boss Raid Hệ Ice / Kho Báu Hang Seafoam.",
    },
    {
        "id": "COS-FIG-01", "type": "fighting",
        "name_en": "Blazing Spirit Headband", "name_vi": "Băng Trán Chiến Hồn",
        "socket": "Trán (Head Socket)",
        "visual": "Dải băng đỏ thẫm thắt nút sau gáy với hai đuôi vải phấp phới mạnh mẽ, bừng hào quang khí công khi vào tư thế chiến đấu.",
        "compat": "Mọi loài Pokémon (nổi bật trên `Lucario`, `Machamp`, `Annihilape`, `Primeape`).",
        "source": "Thành Tựu Thắng 30 Trận Đấu Xếp Hạng (Bất kỳ Rank) / Võ Đường Saffron.",
    },
    {
        "id": "COS-POI-01", "type": "poison",
        "name_en": "Amethyst Venom Collar", "name_vi": "Vòng Cổ Độc Thạch Tím",
        "socket": "Cổ (Neck Socket)",
        "visual": "Vòng cổ đinh tán thạch anh tím phát làn khói huyền ảo ánh lục-tím uốn lượn nhẹ quanh thân.",
        "compat": "Mọi loài Pokémon (nổi bật trên `Gengar`, `Nidoking`, `Crobat`, `Venusaur`).",
        "source": "Thành Tựu Hạ Gục 20 Boss Raid Hệ Poison / Đạo Quán Fuchsia.",
    },
    {
        "id": "COS-GRO-01", "type": "ground",
        "name_en": "Golden Sands Bandana", "name_vi": "Khăn Hoàng Sa Cổ Đại",
        "socket": "Cổ / Trán (Neck/Head Socket)",
        "visual": "Khăn dệt họa tiết kim tự tháp vàng đồng viền đá quý màu hổ phách, tạo vệt bụi vàng lấp lánh khi di chuyển.",
        "compat": "Mọi loài Pokémon (nổi bật trên `Garchomp`, `Marowak`, `Rhyperior`, `Sandslash`).",
        "source": "Thành Tựu Khai Quật 15 Hóa Thạch / Đạo Quán Viridian.",
    },
    {
        "id": "COS-FLY-01", "type": "flying",
        "name_en": "Zephyr Light-Wings", "name_vi": "Đôi Cánh Quang Phong",
        "socket": "Lưng (Back Socket)",
        "visual": "Đôi cánh ánh sáng bán trong suốt mang sắc xanh mây trời vỗ nhịp đồng bộ cùng Pokémon, rải lông vũ ánh sáng khi xuất trận.",
        "compat": "Mọi loài Pokémon (nổi bật trên `Pidgeot`, `Dragonite`, `Aerodactyl`, `Butterfree`).",
        "source": "Thành Tựu Khám Phá 100% Điểm Dịch Chuyển Kanto / Đảo Nổi Tầng Không.",
    },
    {
        "id": "COS-PSY-01", "type": "psychic",
        "name_en": "Celestial Orbit Diadem", "name_vi": "Vương Miện Quỹ Đạo Tinh Cầu",
        "socket": "Đỉnh đầu (Head Socket)",
        "visual": "Ba hành tinh tinh thể hồng-tím tí hon tự quay theo quỹ đạo ổn định quanh đầu Pokémon kèm vệt ánh sáng sao.",
        "compat": "Mọi loài Pokémon (nổi bật trên `Mewtwo`, `Mew`, `Alakazam`, `Espeon`, `Gardevoir`).",
        "source": "Thành Tựu Hạ Gục 20 Boss Raid Hệ Psychic / Đạo Quán Saffron.",
    },
    {
        "id": "COS-BUG-01", "type": "bug",
        "name_en": "Emerald Silk Capelet", "name_vi": "Áo Choàng Tơ Lục Bảo",
        "socket": "Vai / Lưng (Back Socket)",
        "visual": "Áo choàng nhỏ dệt từ tơ óng ánh màu ngọc lục bảo với viền hình cánh bướm, phản chiếu cầu vồng nhẹ dưới nắng.",
        "compat": "Mọi loài Pokémon (nổi bật trên `Scizor`, `Kleavor`, `Butterfree`, `Beedrill`).",
        "source": "Quán Quân Giải Săn Côn Trùng 3 Lần / Xưởng Chế Tạo Trang Sức.",
    },
    {
        "id": "COS-ROC-01", "type": "rock",
        "name_en": "Meteorite Crown Crest", "name_vi": "Mũ Vương Miện Thiên Thạch",
        "socket": "Đỉnh đầu (Head Socket)",
        "visual": "Mão đá thiên thạch đen khắc vân vàng rực như dung nham nguội, kèm các mảnh đá nhỏ quay chậm trên không.",
        "compat": "Mọi loài Pokémon (nổi bật trên `Tyranitar`, `Rhyperior`, `Golem`, `Aerodactyl`).",
        "source": "Thành Tựu Hạ Gục 20 Boss Raid Hệ Rock / Đạo Quán Pewter.",
    },
    {
        "id": "COS-GHO-01", "type": "ghost",
        "name_en": "Will-O-Wisp Lantern Ring", "name_vi": "Vòng Ma Trơi Dẫn Hồn",
        "socket": "Quanh thân / Đuôi (Aura Socket)",
        "visual": "Ba ngọn lửa ma trơi lam-tím nhỏ bay lượn hình số 8 quanh Pokémon, sáng rõ hơn vào ban đêm và khi tung chiêu.",
        "compat": "Mọi loài Pokémon (nổi bật trên `Gengar`, `Mimikyu`, `Dragapult`, `Annihilape`).",
        "source": "Thành Tựu Hoàn Thành Bí Ẩn Tháp Lavender / Raid Hệ Ghost.",
    },
    {
        "id": "COS-DRA-01", "type": "dragon",
        "name_en": "Sovereign Dragon Cape", "name_vi": "Áo Choàng Đế Long",
        "socket": "Vai / Lưng (Back Socket)",
        "visual": "Áo choàng hoàng gia đỏ tía thêu chỉ vàng hình rồng cuộn, có móc khóa ngọc bích phát hào quang tím hoàng hôn.",
        "compat": "Mọi loài Pokémon (nổi bật trên `Dragonite`, `Garchomp`, `Kingdra`, `Dragapult`).",
        "source": "Thành Tựu Đạt Hạng Cao Thủ (Master Tier) PvP Rank Hoặc Vô Địch Giải Indigo.",
    },
    {
        "id": "COS-DAR-01", "type": "dark",
        "name_en": "Crescent Moon Monocle & Cloak", "name_vi": "Kính Một Mắt & Khăn Trăng Khuyết",
        "socket": "Mắt & Cổ (Face/Neck Dual Socket)",
        "visual": "Khăn choàng bóng đêm rách viền nghệ thuật kết hợp kính một mắt khung bạc hình trăng lưỡi liềm phát ánh bạc lạnh.",
        "compat": "Mọi loài Pokémon (nổi bật trên `Umbreon`, `Absol`, `Greninja`, `Tyranitar`).",
        "source": "Thành Tựu Hạ Gục 20 Boss Raid Hệ Dark / Cửa Hàng Chợ Đêm.",
    },
    {
        "id": "COS-STE-01", "type": "steel",
        "name_en": "Aegis Chrome Pauldrons", "name_vi": "Giáp Vai Hợp Kim Bạch Kim",
        "socket": "Vai / Lưng (Shoulder Socket)",
        "visual": "Cặp giáp vai bạch kim đánh bóng gương khắc họa tiết bánh răng ánh sáng xanh dương, lóe tia sáng kim loại khi ra sân.",
        "compat": "Mọi loài Pokémon (nổi bật trên `Metagross`, `Scizor`, `Lucario`, `Magnezone`, `Steelix`).",
        "source": "Thành Tựu Hạ Gục 20 Boss Raid Hệ Steel / Silph Co. Armory.",
    },
    {
        "id": "COS-FAI-01", "type": "fairy",
        "name_en": "Starlight Gossamer Wings", "name_vi": "Cánh Bướm Ánh Sao",
        "socket": "Lưng (Back Socket)",
        "visual": "Đôi cánh tiên mỏng ánh hồng-ngọc trai rắc bụi sao vàng li ti mỗi khi Pokémon di chuyển hoặc tung chiêu.",
        "compat": "Mọi loài Pokémon (nổi bật trên `Gardevoir`, `Sylveon`, `Clefable`, `Mimikyu`).",
        "source": "Thành Tựu Đạt Độ Thân Thiết Tối Đa (255) Với 10 Pokémon / Vườn Ánh Trăng Mt. Moon.",
    },
]

assert len(OUTFITS_18) == 18
assert len(RELICS_36) == 36
assert len(COSMETICS_18) == 18
assert [o["type"] for o in OUTFITS_18] == TYPES_ORDER
assert [c["type"] for c in COSMETICS_18] == TYPES_ORDER
for idx, t in enumerate(TYPES_ORDER):
    assert RELICS_36[2 * idx]["type"] == t and RELICS_36[2 * idx + 1]["type"] == t


def build_document() -> str:
    lines: list[str] = []
    add = lines.append

    # ==========================================================================
    # HEADER
    # ==========================================================================
    add("# 03. Hệ Thống 18 Thuộc Tính, Ma Trận Khắc Hệ, Công Thức Chiến Đấu & Trang Bị Thuộc Tính")
    add("")
    add("> **Vai trò tài liệu:** Đặc tả kỹ thuật & thiết kế game (Game Design Document — Core Combat & Elemental Gear Specification) chuẩn nguồn dữ liệu duy nhất (Single Source of Truth) cho lập trình viên Battle Engine, Catch Engine, UI/UX Designer và Economy/PvP Balancer.")
    add("> **Dữ liệu chuẩn đối chiếu 100%:** `docs/plan/data/types_18.json` (18 Hệ & 324 cặp Công × Thủ), `docs/plan/data/pokemon_roster.json` (181 Pokémon), `docs/plan/data/moves_database.json` (551 Chiêu thức), `docs/plan/data/abilities_database.json` (127 Nội tại).")
    add("")
    add("## Mục Lục")
    add("1. [Tổng Quan 18 Hệ Chuẩn Nguyên Tác](#1-tổng-quan-18-hệ-chuẩn-nguyên-tác)")
    add("2. [Ma Trận Khắc Hệ 18×18 Đầy Đủ 100% (324 Cặp Công × Thủ) & Quy Tắc Song Hệ](#2-ma-trận-khắc-hệ-1818-đầy-đủ-100-324-cặp-công--thủ--quy-tắc-song-hệ)")
    add("3. [Bộ Công Thức Chiến Đấu & Thu Phục Chuẩn (Battle Engine & Catch Engine Spec)](#3-bộ-công-thức-chiến-đấu--thu-phục-chuẩn-battle-engine--catch-engine-spec)")
    add("4. [18 Bộ Trang Phục Huấn Luyện Viên Theo Đủ 18 Hệ (Trainer Elemental Outfits)](#4-18-bộ-trang-phục-huấn-luyện-viên-theo-đủ-18-hệ-trainer-elemental-outfits)")
    add("5. [36 Bảo Vật Chiến Đấu (Battle Relics), 18 Trang Sức Ngoại Hình Pokémon & Cân Bằng PvP Rank](#5-36-bảo-vật-chiến-đấu-battle-relics-18-trang-sức-ngoại-hình-pokémon--cân-bằng-pvp-rank)")
    add("")
    add("---")
    add("")

    # ==========================================================================
    # SECTION 1: 18 TYPES OVERVIEW
    # ==========================================================================
    add("## 1. Tổng Quan 18 Hệ Chuẩn Nguyên Tác")
    add("")
    add("Trò chơi áp dụng trọn vẹn **18 Hệ chuẩn nguyên tác** (từ Gen VI đến Gen IX, bao gồm đầy đủ hệ `Dark`, `Steel` và `Fairy`). Toàn bộ giao diện UI (Badge Hệ, Khung chiêu thức, VFX đòn đánh, Bộ lọc Pokédex và Bảng màu Trang phục) sử dụng mã màu Hex chuẩn hóa dưới đây để đảm bảo độ tương phản và nhận diện tức thì trong chiến đấu.")
    add("")
    add("### 1.1. Bảng Chi Tiết 18 Hệ Chuẩn Nguyên Tác")
    add("")
    add("| # | Tên Anh | Tên Việt | Mã Màu UI (Chính / Viền) | Số Loài Roster (181) | Phong Cách Chiến Thuật | Điểm Mạnh Cốt Lõi (Công 2×) | Điểm Yếu & Miễn Nhiễm Cốt Lõi (Thủ) | Thời Tiết / Địa Hình Cộng Hưởng |")
    add("|:---:|:---|:---|:---:|:---:|:---|:---|:---|:---|")

    for i, t in enumerate(TYPES_ORDER, 1):
        meta = TYPE_META[t]
        rel = TYPE_RELS[t]
        atk2 = fmt_types(rel["double_damage_to"])
        def2 = fmt_types(rel["double_damage_from"])
        def0 = fmt_types(rel["no_damage_from"])
        weak_imm = f"**Yếu (2×):** {def2}"
        if rel["no_damage_from"]:
            weak_imm += f"<br>**Miễn nhiễm (0×):** {def0}"
        else:
            weak_imm += "<br>**Miễn nhiễm (0×):** Không có"
        add(
            f"| {i:02d} | **{meta['en']}** (`{meta['abbr']}`) | {meta['vi']} | `{meta['hex']}` / `{meta['accent']}` | {ROSTER_TYPE_COUNTS[t]} | {meta['style']} | {atk2} | {weak_imm} | {meta['synergy']} |"
        )

    add("")
    add("### 1.2. Thống Kê Độ Phủ Công / Thủ & Đặc Tính Miễn Nhiễm Nội Tại Theo Hệ")
    add("")
    add("Bên cạnh bảng hệ số sát thương, Battle Engine bắt buộc cài đặt các **Miễn nhiễm Nội tại Theo Hệ (Type-Inherent Immunities)** dưới đây làm luật gốc (Hardcoded Engine Rules) để giữ nguyên chiều sâu chiến thuật nguyên tác:")
    add("")
    add("| Hệ | Số Hệ Công 2× / 0.5× / 0× | Số Hệ Thủ 2× / 0.5× / 0× | Miễn Nhiễm Nội Tại Đặc Thù Của Hệ (Type-Inherent Rules) |")
    add("|:---|:---:|:---:|:---|")

    inherent_rules: dict[str, str] = {
        "normal": "Miễn nhiễm hoàn toàn đòn hệ `Ghost` (`0x`); không có miễn nhiễm trạng thái đặc thù nhưng kích hoạt STAB cho kho chiêu ưu tiên và chiêu nổ sát thương lớn nhất game.",
        "fire": "**Miễn nhiễm hoàn toàn trạng thái `Burn` (Bỏng)** từ cả `Will-O-Wisp` lẫn hiệu ứng phụ của đòn tấn công.",
        "water": "Không bị giảm tốc độ môi trường khi chiến đấu trên mặt nước; dễ dàng phối hợp thời tiết `Rain` mà không chịu tác dụng phụ.",
        "grass": "**Miễn nhiễm hoàn toàn chiêu dạng Bột/Bào tử** (`Spore`, `Sleep Powder`, `Poison Powder`, `Stun Spore`, `Rage Powder`) và **miễn nhiễm `Leech Seed`**.",
        "electric": "**Miễn nhiễm hoàn toàn trạng thái `Paralysis` (Tê liệt)** từ mọi nguồn (kể cả `Glare`, `Body Slam`, `Stun Spore`, `Static`).",
        "ice": "**Miễn nhiễm hoàn toàn trạng thái `Freeze` (Đóng băng)**, miễn sát thương môi trường `Hail` (biến thể Classic), miễn chiêu OHKO `Sheer Cold`, và nhận **`1.5x` DEF** trong `Snowscape`.",
        "fighting": "Không có miễn nhiễm trạng thái riêng; sở hữu nhiều đòn công phá xuyên màn chắn (`Brick Break` phá hủy tức thì `Reflect`, `Light Screen`, `Aurora Veil`).",
        "poison": "**Miễn nhiễm hoàn toàn `Poison` & `Badly Poisoned` (Toxic)**; chiêu `Toxic` do Pokémon hệ `Poison` thi triển đạt độ chính xác **tất trúng** (xuyên cả `Fly`/`Dig`/`Bounce`); tự động **hấp thụ và xóa sạch `Toxic Spikes`** phía sân mình khi chạm đất.",
        "ground": "**Miễn nhiễm sát thương `Sandstorm`**, miễn đòn hệ `Electric` (bao gồm cả chiêu trạng thái `Thunder Wave`), không bị chặn bởi `Electric` khi đặt bẫy `Spikes`.",
        "flying": "**Miễn nhiễm hoàn toàn trạng thái Chạm Đất (Non-Grounded)**: miễn đòn hệ `Ground`, miễn bẫy mặt đất (`Spikes`, `Toxic Spikes`, `Sticky Web`), miễn nội tại `Arena Trap`, và không chịu hiệu ứng của 4 Địa hình (Terrain).",
        "psychic": "Không có miễn nhiễm trạng thái cố định; sở hữu độ tương thích trực tiếp với `Psychic Terrain` (vừa tăng `1.3x` sát thương vừa khóa toàn bộ đòn ưu tiên khắc chế).",
        "bug": "Không có miễn nhiễm trạng thái cố định; là hệ duy nhất sở hữu bẫy giảm tốc độ sân đối phương (`Sticky Web`) và đòn ưu tiên `+2` công lực cao (`First Impression`).",
        "rock": "**Miễn nhiễm sát thương `Sandstorm`** và nhận tự động **`1.5x` SpD** trong suốt thời gian `Sandstorm` có hiệu lực.",
        "ghost": "**Miễn nhiễm hoàn toàn trạng thái `Trapped` (Bị Giữ Chân)** từ cả `Mean Look`, `Block`, `Fire Spin`, `Wrap` lẫn nội tại `Arena Trap` và `Shadow Tag`; luôn rút lui/đổi sân thành công 100%.",
        "dragon": "Không có miễn nhiễm trạng thái riêng; kháng đồng thời tứ trụ nguyên tố (`Fire`, `Water`, `Grass`, `Electric`), tạo nền tảng chuyển đổi sân cực kỳ ổn định.",
        "dark": "**Miễn nhiễm hoàn toàn mọi chiêu Trạng thái được tăng độ ưu tiên từ Nội tại `Prankster`** và miễn nhiễm sát thương đòn hệ `Psychic` (`0x`).",
        "steel": "**Miễn nhiễm hoàn toàn `Poison` & `Badly Poisoned`** (kể cả khi giẫm lên `Toxic Spikes`), **miễn nhiễm sát thương `Sandstorm`**, và nắm kỷ lục kháng `10` hệ tấn công.",
        "fairy": "**Miễn nhiễm hoàn toàn đòn hệ `Dragon` (`0x`)**; đồng điệu trực tiếp với `Misty Terrain` để bảo vệ cả đội hình chạm đất khỏi toàn bộ Trạng thái chính và `Confusion`.",
    }

    for t in TYPES_ORDER:
        rel = TYPE_RELS[t]
        atk_counts = f"{len(rel['double_damage_to'])} / {len(rel['half_damage_to'])} / {len(rel['no_damage_to'])}"
        def_counts = f"{len(rel['double_damage_from'])} / {len(rel['half_damage_from'])} / {len(rel['no_damage_from'])}"
        add(f"| **{TYPE_META[t]['en']}** ({TYPE_META[t]['vi']}) | `{atk_counts}` | `{def_counts}` | {inherent_rules[t]} |")

    add("")
    add("---")
    add("")

    # ==========================================================================
    # SECTION 2: 18x18 MATRIX & DUAL-TYPE RULES
    # ==========================================================================
    add("## 2. Ma Trận Khắc Hệ 18×18 Đầy Đủ 100% (324 Cặp Công × Thủ) & Quy Tắc Song Hệ")
    add("")
    add("### 2.1. Ma Trận Khắc Hệ 18×18 Chuẩn (`types_18.json`)")
    add("")

    # Compute exact counts across all 324 cells
    cell_counts = Counter()
    for atk in TYPES_ORDER:
        for df in TYPES_ORDER:
            cell_counts[MATRIX[atk][df]] += 1
    assert sum(cell_counts.values()) == 324

    add(
        f"Bảng dưới đây được sinh trực tiếp 100% từ khóa `matrix_18x18` trong `docs/plan/data/types_18.json` gồm trọn vẹn **324 cặp Công × Thủ** "
        f"(thống kê chuẩn: **`{cell_counts[2.0]}` cặp Siêu khắc `2x`**, **`{cell_counts[1.0]}` cặp Trung tính `1`**, **`{cell_counts[0.5]}` cặp Kháng `0.5`**, và **`{cell_counts[0.0]}` cặp Miễn nhiễm `0`**)."
    )
    add("")
    add("- **Cách đọc:** Tra theo **HÀNG = Hệ Chiêu Tấn Công (Attacking Type)** → gióng sang **CỘT = Hệ Pokémon Phòng Thủ (Defending Type)**.")
    add("- **Ký hiệu:** **`2x`** = Siêu khắc (`2.0×`) | `1` = Bình thường (`1.0×`) | `0.5` = Không hiệu quả lắm (`0.5×`) | **`0`** = Miễn nhiễm hoàn toàn (`0.0×`).")
    add("")

    header_cols = ["**Công \\ Thủ**"] + [f"**{TYPE_META[t]['abbr']}**" for t in TYPES_ORDER]
    add("| " + " | ".join(header_cols) + " |")
    add("|:---|" + ":---:|" * 18)

    for atk in TYPES_ORDER:
        row_cells = [f"**{TYPE_META[atk]['en']} (`{TYPE_META[atk]['abbr']}`)**"]
        for df in TYPES_ORDER:
            row_cells.append(fmt_mult(MATRIX[atk][df]))
        add("| " + " | ".join(row_cells) + " |")

    add("")
    add("*Chú giải viết tắt 18 cột:* `NOR` = Normal, `FIR` = Fire, `WAT` = Water, `GRA` = Grass, `ELE` = Electric, `ICE` = Ice, `FIG` = Fighting, `POI` = Poison, `GRO` = Ground, `FLY` = Flying, `PSY` = Psychic, `BUG` = Bug, `ROC` = Rock, `GHO` = Ghost, `DRA` = Dragon, `DAR` = Dark, `STE` = Steel, `FAI` = Fairy.")
    add("")

    add("### 2.2. Bảng Tra Cứu Tương Khắc Chi Tiết Từng Hệ (Khớp 100% `types_18.json`)")
    add("")
    add("| Hệ | Gây 2× Lên (Siêu Khắc) | Gây 0.5× Lên (Bị Kháng) | Gây 0× Lên (Vô Hiệu) | Chịu 2× Từ (Điểm Yếu) | Chịu 0.5× Từ (Kháng) | Chịu 0× Từ (Miễn Nhiễm) |")
    add("|:---|:---|:---|:---|:---|:---|:---|")
    for t in TYPES_ORDER:
        r = TYPE_RELS[t]
        add(
            f"| **{TYPE_META[t]['en']}** | {fmt_types(r['double_damage_to'])} | {fmt_types(r['half_damage_to'])} | "
            f"{fmt_types(r['no_damage_to'])} | {fmt_types(r['double_damage_from'])} | {fmt_types(r['half_damage_from'])} | {fmt_types(r['no_damage_from'])} |"
        )

    add("")
    add("### 2.3. Quy Tắc Song Hệ (Dual-Type Multiplier Rules)")
    add("")
    add("Khi Pokémon phòng thủ mang **2 Hệ cùng lúc** $(T_1, T_2)$, Battle Engine tính hệ số khắc hệ tổng hợp bằng **phép nhân trực tiếp** hai hệ số đơn từ Ma trận 18×18:")
    add("")
    add("$$\\text{TypeEffectiveness}(T_{\\text{atk}}, T_1, T_2) = M[T_{\\text{atk}}][T_1] \\times M[T_{\\text{atk}}][T_2]$$")
    add("")
    add("Tích của hai hệ số luôn rơi vào đúng **6 bậc hiệu quả** sau đây:")
    add("")
    add("| Hệ Số Tổng Hợp | Tổ Hợp Phép Nhân | Tên Gọi Chiến Thuật | Phản Hồi UI / Thông Báo Trận Đấu | Ý Nghĩa Thực Chiến |")
    add("|:---:|:---:|:---|:---|:---|")
    add("| **`4x`** | `2 × 2` | **Siêu Khắc Kép** (Double Super Effective) | Đỏ thẫm + Âm thanh bạo kích lớn: *\"Siêu khắc khủng khiếp! (4×)\"* | Sát thương gấp 4 lần; gần như chắc chắn hạ gục trong 1 đòn (OHKO) kể cả khi Pokémon thủ có chỉ số HP/DEF cao. |")
    add("| **`2x`** | `2 × 1` hoặc `1 × 2` | **Siêu Khắc Đơn** (Super Effective) | Cam rực + Âm thanh đánh trúng nặng: *\"Rất hiệu quả! (2×)\"* | Tạo áp lực 1HKO hoặc 2HKO rõ rệt, buộc đối thủ phải đổi sân hoặc kích hoạt Bảo vật giảm `35%` đòn khắc hệ. |")
    add("| **`1x`** | `1 × 1`, `2 × 0.5`, hoặc `0.5 × 2` | **Trung Tính / Triệt Tiêu Khắc Chế** (Neutral) | Trắng chuẩn: Không hiện nhãn khắc hệ | Hệ thứ hai che lấp hoàn toàn điểm yếu của hệ thứ nhất (ví dụ: `Gyarados` Water/Flying nhận `Grass = 2 × 0.5 = 1x`). |")
    add("| **`0.5x`** | `0.5 × 1` hoặc `1 × 0.5` | **Kháng Đơn** (Not Very Effective) | Xám xanh + Âm thanh đục: *\"Không hiệu quả lắm (0.5×)\"* | Giảm một nửa sát thương, tạo khoảng trống an toàn để đổi Pokémon vào hứng đòn (Switch-in). |")
    add("| **`0.25x`** | `0.5 × 0.5` | **Kháng Kép** (Double Resistance) | Xanh lam nhạt + Âm thanh cùn: *\"Kháng áp đảo! (0.25×)\"* | Chỉ nhận 25% sát thương gốc; biến các chiêu chủ lực của đối thủ thành đòn cấu rỉa vô hại và mở cơ hội tự buff (`Swords Dance`, `Dragon Dance`). |")
    add("| **`0x`** | `0 × 2`, `0 × 1`, `0 × 0.5`, hoặc `0 × 0` | **Miễn Nhiễm Tuyệt Đối** (Complete Immunity) | Xám tắt + Biểu tượng Khiên gạch chéo: *\"Không có tác dụng! (0×)\"* | **Ưu tiên áp đảo tuyệt đối**: chỉ cần 1 trong 2 hệ miễn nhiễm thì tổng sát thương lập tức bằng `0` (bỏ qua sàn tối thiểu `1 HP`), kể cả khi hệ còn lại vốn yếu `2x`. |")
    add("")
    add("**Các Ngoại Lệ Chuẩn Từ Chiêu Thức & Nội Tại (Override Rules trong Battle Engine):**")
    add("")
    add("- **`Freeze-Dry`** (`Ice`, Special, Power `70`, Acc `100%`, PP `20`): Đánh lên hệ `Water` với hệ số **`2x`** thay vì `0.5x` (vì vậy đánh vào `Gyarados` Water/Flying hoặc `Kingdra` Water/Dragon gây **`4x`** sát thương!).")
    add("- **Nội tại `Scrappy`** (có ở `Kangaskhan`): Cho phép chiêu hệ `Normal` và `Fighting` đánh trúng hệ `Ghost` với hệ số **`1x`** thay vì `0x`.")
    add("- **Nội tại Miễn nhiễm & Hấp thụ Hệ**: `Levitate` (`Gastly`, `Haunter`, `Koffing`, `Weezing` miễn `Ground`; lưu ý `Gengar` dùng `Cursed Body` chuẩn dữ liệu hiện đại), `Flash Fire` (`Arcanine`, `Ninetales`, `Flareon` miễn `Fire` và tăng `1.5x` sức mạnh chiêu Fire), `Water Absorb` (`Vaporeon`, `Lapras`, `Politoed`, `Poliwrath` miễn `Water` và hồi `25%` Max HP), `Volt Absorb` (`Jolteon` miễn `Electric` và hồi `25%` Max HP), `Dry Skin` (`Parasect` miễn `Water` hồi `25%` HP nhưng nhận thêm `1.25x` từ `Fire`), `Lightning Rod` (`Pikachu`, `Rhyperior`, `Marowak` miễn `Electric` và `+1 SpA`), `Motor Drive` (`Electivire` miễn `Electric` và `+1 SPD`).")
    add("- **Nội tại Giảm / Xuyên Khắc Hệ**: `Thick Fat` (`Snorlax`, `Dewgong` — giảm `50%` sức mạnh đòn `Fire` và `Ice`), `Filter` (`Mr. Mime`) & `Solid Rock` (`Rhyperior` — giảm `25%` sát thương từ mọi đòn `2x` và `4x`), `Tinted Lens` (`Butterfree`, `Venomoth` — nhân đôi `2.0x` sát thương khi đánh vào mục tiêu kháng `0.5x` hoặc `0.25x`).")
    add("")

    add("### 2.4. Sáu Ví Dụ Thực Chiến Song Hệ Kinh Điển (100% Từ Roster Chuẩn)")
    add("")
    add("Tất cả 6 ví dụ dưới đây sử dụng chỉ số gốc, hệ, nội tại từ `pokemon_roster.json`, chiêu thức từ `moves_database.json`, và phép tính sát thương chính xác ở **Level 50** (IV 31, EV 0, Nature trung tính nếu không ghi chú thêm) theo đúng Battle Engine ở Phần 3:")
    add("")

    examples = [
        {
            "num": 1,
            "defender": "charizard",
            "title": "Charizard (Fire / Flying) — Kinh Điển Siêu Khắc Kép `4x` Rock & Miễn Nhiễm Ground",
            "attacker": "tyranitar",
            "move": "stone-edge",
            "note": "Dù `Fire` vốn yếu `Ground` (`2x`), việc mang thêm hệ `Flying` (`0x Ground`) cho `2 × 0 = 0x` giúp Charizard miễn nhiễm hoàn toàn `Earthquake`. Tuy nhiên, cả `Fire` lẫn `Flying` đều yếu `Rock` (`2 × 2 = 4x`), khiến Charizard vừa mất ngay **`50%` Max HP** khi giẫm `Stealth Rock`, vừa bị hạ gục tức thì (OHKO) bởi `Stone Edge` từ `Tyranitar`.",
        },
        {
            "num": 2,
            "defender": "scizor",
            "title": "Scizor (Bug / Steel) — Tối Ưu Phòng Thủ (Chỉ 1 Điểm Yếu Duy Nhất `4x` Fire)",
            "attacker": "charizard",
            "move": "flamethrower",
            "note": "Nhờ `Steel` che phủ toàn bộ điểm yếu `Rock` và `Flying` của `Bug`, đồng thời `Bug` che phủ điểm yếu `Fighting` và `Ground` của `Steel`, Scizor chỉ còn **duy nhất 1 điểm yếu trên toàn bảng 18 hệ là `Fire` (`2 × 2 = 4x`)**! Đổi lại, Scizor kháng tới 8 hệ (7 hệ kháng đơn `0.5x` và 1 hệ kháng kép `Grass` `0.25x`) cùng miễn nhiễm `Poison` (`0x`). Nhưng chỉ cần 1 cú `Flamethrower` từ `Charizard` là đủ thiêu rụi Scizor ngay trong 1 lượt.",
        },
        {
            "num": 3,
            "defender": "garchomp",
            "title": "Garchomp (Dragon / Ground) — Sức Mạnh Pseudo-Legendary & Tử Huyệt `4x` Ice",
            "attacker": "lapras",
            "move": "ice-beam",
            "note": "Sở hữu BST `600` cùng phân bổ chỉ số cực đẹp (HP 108, ATK 130, SPD 102) và miễn nhiễm `Electric` (`0.5 × 0 = 0x`), nhưng cả `Dragon` lẫn `Ground` đều yếu `Ice` (`2 × 2 = 4x`). Ngay cả khi đối thủ không phải pháp sư chuyên công như `Lapras` (SpA 85) tung `Ice Beam`, Garchomp vẫn đứng trước nguy cơ OHKO tức thì nếu không cầm Bảo vật `Permafrost-Proof Slab` giảm 35% đòn siêu khắc đầu tiên.",
        },
        {
            "num": 4,
            "defender": "gyarados",
            "title": "Gyarados (Water / Flying) — Nghệ Thuật Triệt Tiêu Điểm Yếu Grass & Đánh Đổi `4x` Electric",
            "attacker": "jolteon",
            "move": "thunderbolt",
            "note": "Hệ `Water` vốn sợ `Grass` (`2x`), nhưng khi ghép với `Flying` (`0.5x Grass`), điểm yếu này bị triệt tiêu thành `2 × 0.5 = 1x` (Trung tính); ngoài ra còn nhận thêm miễn nhiễm `Ground` (`1 × 0 = 0x`) và kháng `Fighting`/`Bug`. Cái giá phải trả là cả `Water` lẫn `Flying` đều sợ `Electric` (`2 × 2 = 4x`), khiến 1 cú `Thunderbolt` từ `Jolteon` (SPD 130 nhanh hơn hẳn SPD 81 của Gyarados) kết liễu dễ dàng.",
        },
        {
            "num": 5,
            "defender": "tyranitar",
            "title": "Tyranitar (Rock / Dark) — Pháo Đài Bão Cát Miễn Psychic & Điểm Yếu `4x` Fighting",
            "attacker": "machamp",
            "move": "close-combat",
            "note": "Cả `Rock` lẫn `Dark` đều sợ `Fighting` (`2 × 2 = 4x`), tạo nên lỗ hổng chí mạng trước các võ sĩ cận chiến như `Machamp` tung `Close Combat` (Power 120, STAB). Bù lại, `Dark` mang đến miễn nhiễm tuyệt đối `Psychic` (`0x`), còn nội tại `Sand Stream` tự gọi `Sandstorm` nâng `SpD` của Tyranitar lên `1.5x` (từ `120` thực chiến Lv.50 lên tương đương `180`), giúp nó hứng tốt các đòn phép `2x`.",
        },
        {
            "num": 6,
            "defender": "magnezone",
            "title": "Magnezone (Electric / Steel) — Kỷ Lục Kháng 11 Hệ + 1 Miễn Nhiễm Nhưng Sợ `4x` Ground",
            "attacker": "garchomp",
            "move": "earthquake",
            "note": "Magnezone sở hữu bảng phòng thủ thuộc hàng dị biệt nhất toàn bộ 181 Pokémon: **miễn nhiễm `Poison` (`0x`), kháng kép `Flying` & `Steel` (`0.25x`), và kháng thêm 9 hệ khác (`0.5x`)** — tổng cộng giảm sát thương từ **12/18 hệ**! Tuy nhiên, cả `Electric` lẫn `Steel` đều yếu `Ground` (`2 × 2 = 4x`), nên chỉ một đòn `Earthquake` STAB từ `Garchomp` đủ hạ gục tuyệt đối nếu không có `Sturdy` giữ lại 1 HP.",
        },
    ]

    for ex in examples:
        df_p = POKE_BY_NAME[ex["defender"]]
        atk_p = POKE_BY_NAME[ex["attacker"]]
        mv = MOVE_BY_NAME[ex["move"]]
        t1, t2 = df_p["types"][0], df_p["types"][1]
        prof = dual_profile(t1, t2)

        # Lv.50 neutral calc (IV 31, EV 0)
        df_hp = calc_stat_lv50(df_p["base_stats"]["hp"], is_hp=True)
        if mv["category"] == "physical":
            a_stat = calc_stat_lv50(atk_p["base_stats"]["atk"])
            d_stat = calc_stat_lv50(df_p["base_stats"]["def"])
            stat_pair = f"ATK {a_stat} vs DEF {d_stat}"
        else:
            a_stat = calc_stat_lv50(atk_p["base_stats"]["spa"])
            d_stat = calc_stat_lv50(df_p["base_stats"]["spd"])
            stat_pair = f"SpA {a_stat} vs SpD {d_stat}"

        stab = 1.5 if mv["type"] in atk_p["types"] else 1.0
        eff = MATRIX[mv["type"]][t1] * MATRIX[mv["type"]][t2]
        dmin, dmax = calc_damage_range(50, mv["power"], a_stat, d_stat, stab, eff)
        pmin = dmin / df_hp * 100
        pmax = dmax / df_hp * 100

        add(f"#### Ví dụ {ex['num']}: {ex['title']}")
        add(f"- **Hồ sơ Phòng thủ:** {poke_stats_str(ex['defender'])}")
        add(f"- **Hồ sơ Khắc hệ đầy đủ 18 hệ (từ `types_18.json`):**")
        add(f"  - **`4x` (Siêu khắc kép):** {fmt_types(prof[4.0])}")
        add(f"  - **`2x` (Siêu khắc đơn):** {fmt_types(prof[2.0])}")
        add(f"  - **`1x` (Trung tính):** {fmt_types(prof[1.0])}")
        add(f"  - **`0.5x` (Kháng đơn):** {fmt_types(prof[0.5])}")
        add(f"  - **`0.25x` (Kháng kép):** {fmt_types(prof[0.25])}")
        add(f"  - **`0x` (Miễn nhiễm):** {fmt_types(prof[0.0])}")
        add(f"- **Phân tích chiến thuật:** {ex['note']}")
        add(
            f"- **Mô phỏng thực chiến Lv.50 (IV 31, EV 0, Nature trung tính):** "
            f"`{atk_p['display_name']}` dùng {move_str(ex['move'])} (STAB `{stab}x`, Khắc hệ **`{eff:g}x`**, {stat_pair}) "
            f"đánh vào `{df_p['display_name']}` (`{df_hp} HP`) → gây **`{dmin}–{dmax}` sát thương (`{pmin:.1f}%–{pmax:.1f}%` Max HP)**."
        )
        add("")

    add("---")
    add("")

    # ==========================================================================
    # SECTION 3: COMBAT & CATCH ENGINE FORMULAS
    # ==========================================================================
    add("## 3. Bộ Công Thức Chiến Đấu & Thu Phục Chuẩn (Battle Engine & Catch Engine Spec)")
    add("")
    add("### 3.1. Công Thức Tính Chỉ Số Chiến Đấu & Bậc Tăng/Giảm (Stat Stages)")
    add("")
    add("Mọi Pokémon đều tính chỉ số thực chiến theo công thức chuẩn nguyên tác (IV từ `0` đến `31`, EV mỗi chỉ số từ `0` đến `252`, tổng EV toàn Pokémon tối đa `510`, hệ số Nature thuộc `{0.9, 1.0, 1.1}`):")
    add("")
    add("$$\\text{HP} = \\left\\lfloor \\frac{(2 \\times \\text{Base}_{\\text{HP}} + \\text{IV} + \\lfloor \\text{EV} / 4 \\rfloor) \\times \\text{Level}}{100} \\right\\rfloor + \\text{Level} + 10$$")
    add("")
    add("$$\\text{Stat} = \\left\\lfloor \\left( \\left\\lfloor \\frac{(2 \\times \\text{Base} + \\text{IV} + \\lfloor \\text{EV} / 4 \\rfloor) \\times \\text{Level}}{100} \\right\\rfloor + 5 \\right) \\times \\text{Nature} \\right\\rfloor$$")
    add("")
    add("**Bảng Hệ Số Bậc Buff/Debuff Chỉ Số (Stat Stages từ `-6` đến `+6`):**")
    add("")
    add("| Bậc (Stage) | -6 | -5 | -4 | -3 | -2 | -1 | 0 | +1 | +2 | +3 | +4 | +5 | +6 |")
    add("|:---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|")
    add("| **ATK / DEF / SpA / SpD / SPD** | `2/8` (0.25×) | `2/7` (0.29×) | `2/6` (0.33×) | `2/5` (0.40×) | `2/4` (0.50×) | `2/3` (0.67×) | **`1.00×`** | `3/2` (1.50×) | `4/2` (2.00×) | `5/2` (2.50×) | `6/2` (3.00×) | `7/2` (3.50×) | `8/2` (4.00×) |")
    add("| **Accuracy (Độ chính xác)** | `3/9` (0.33×) | `3/8` (0.38×) | `3/7` (0.43×) | `3/6` (0.50×) | `3/5` (0.60×) | `3/4` (0.75×) | **`1.00×`** | `4/3` (1.33×) | `5/3` (1.67×) | `6/3` (2.00×) | `7/3` (2.33×) | `8/3` (2.67×) | `9/3` (3.00×) |")
    add("| **Evasion (Né tránh)** | `9/3` (3.00×) | `8/3` (2.67×) | `7/3` (2.33×) | `6/3` (2.00×) | `5/3` (1.67×) | `4/3` (1.33×) | **`1.00×`** | `3/4` (0.75×) | `3/5` (0.60×) | `3/6` (0.50×) | `3/7` (0.43×) | `3/8` (0.38×) | `3/9` (0.33×) |")
    add("")
    add("### 3.2. Công Thức Sát Thương Chuẩn Nguyên Tác (Battle Engine Damage Pipeline)")
    add("")
    add("Battle Engine tính sát thương theo quy trình 2 giai đoạn với phép làm tròn số nguyên hướng xuống (`floor`) sau từng bước nhân để đảm bảo tái lập 100% giữa Server và Replay:")
    add("")
    add("$$\\text{BaseDamage} = \\left\\lfloor \\frac{\\left\\lfloor \\frac{2 \\times \\text{Level}}{5} + 2 \\right\\rfloor \\times \\text{EffectivePower} \\times \\frac{A}{D}}{50} \\right\\rfloor + 2$$")
    add("")
    add("$$\\text{FinalDamage} = \\begin{cases} 0 & \\text{nếu } \\text{TypeEff} = 0 \\\\ \\max\\big(1,\\; \\text{ApplyPipeline}(\\text{BaseDamage})\\big) & \\text{nếu } \\text{TypeEff} > 0 \\end{cases}$$")
    add("")
    add("#### Thứ Tự Đường Ống Hệ Số Nhân (Modifier Pipeline Order)")
    add("")
    add("| Thứ Tự | Tham Số / Hệ Số | Giá Trị Chuẩn | Quy Tắc Xử Lý Chính Xác Cho Dev Battle Engine |")
    add("|:---:|:---|:---|:---|")
    add("| 1 | **Level** | `1–100` (PvP Rank cố định `50`) | Cấp độ hiện tại của Pokémon tung chiêu. |")
    add("| 2 | **EffectivePower** | `Power × PowerMods` | Sức mạnh gốc trong `moves_database.json` nhân với các hệ số sửa Power trước khi vào công thức chính: **Terrain (`1.3x` Electric/Grass/Psychic khi chạm đất; `0.5x` Earthquake/Bulldoze trong Grassy Terrain)**, Nội tại (`Technician` `1.5x` nếu Power ≤ 60, `Sheer Force` `1.3x`, `Sharpness` `1.5x`, `Sand Force` `1.3x`, `Iron Fist` `1.2x`, `Reckless` `1.2x`, `Pixilate` `1.2x`), và `Solar Beam` trong Mưa/Cát/Tuyết (`0.5x`). |")
    add("| 3 | **A / D (Physical vs Special)** | `ATK / DEF` hoặc `SpA / SpD` | Chiêu `Physical` lấy `ATK` bên công chia `DEF` bên thủ; chiêu `Special` lấy `SpA` bên công chia `SpD` bên thủ. Ngoại lệ chuẩn: `Psyshock` & `Psystrike` dùng `SpA / DEF`; `Body Press` dùng `DEF công / DEF thủ`; `Foul Play` dùng `ATK thủ / DEF thủ`. Nếu Chí mạng, bỏ qua debuff công (`< 0`) và bỏ qua buff thủ (`> 0`). Trong `Sandstorm`, hệ `Rock` nhân `1.5x` vào `SpD`; trong `Snowscape`, hệ `Ice` nhân `1.5x` vào `DEF`. |")
    add("| 4 | **Targets** | `1.0x` (đơn) / `0.75x` (đa mục tiêu) | Áp dụng `0.75x` trong Double Battle khi chiêu đánh trúng từ 2 mục tiêu trở lên cùng lúc (`Earthquake`, `Surf`, `Heat Wave`, `Dazzling Gleam`, `Rock Slide`, `Blizzard`). |")
    add("| 5 | **Weather** | `1.5x` / `0.5x` / `1.0x` | `Harsh Sunlight`: `1.5x` chiêu `Fire`, `0.5x` chiêu `Water`. `Rain`: `1.5x` chiêu `Water`, `0.5x` chiêu `Fire`. Vô hiệu khi có Nội tại `Cloud Nine` trên sân. |")
    add("| 6 | **Critical Hit (Chí mạng)** | `1.5x` (`2.25x` với `Sniper`) | Bỏ qua `Reflect`, `Light Screen`, `Aurora Veil`, debuff bên công và buff bên thủ. Tỷ lệ Chí mạng theo Crit Stage: **Stage 0 = `1/24` (`4.17%`)**, **Stage 1 = `1/8` (`12.5%`)**, **Stage 2 = `1/2` (`50%`)**, **Stage ≥ 3 = `100%`**. Bị chặn bởi Nội tại `Battle Armor` & `Shell Armor`. |")
    add("| 7 | **Random Factor** | `0.85` đến `1.00` | Chọn ngẫu nhiên đều 1 số nguyên `R ∈ [85, 100]` phía Server, nhân `d = floor(d × R / 100)` (16 mức rời rạc cách nhau `0.01`). |")
    add("| 8 | **STAB** | `1.5x` (`2.0x` với `Adaptability`) | Kích hoạt nếu hệ chiêu trùng với 1 trong các hệ hiện tại của Pokémon tấn công (bao gồm hệ mới khi kích hoạt `Protean` ở `Greninja`). |")
    add("| 9 | **Type Effectiveness** | `0`, `0.25`, `0.5`, `1`, `2`, `4` | Tra trực tiếp từ Ma trận 18×18 (`types_18.json`) và nhân hai hệ phòng thủ. Nếu bằng `0`, trả về sát thương `0` ngay lập tức. |")
    add("| 10 | **Burn (Bỏng)** | `0.5x` (chiêu Vật lý) | Chỉ áp dụng khi bên tấn công đang bị `Burn` và dùng chiêu `Physical`. **Bỏ qua phạt Burn** nếu dùng chiêu `Facade` hoặc có Nội tại `Guts`. |")
    add("| 11 | **Misty Terrain / Screens / Special Abilities** | `0.5x` (Misty vs Dragon), `0.5x`/`0.67x` (Screens), `0.75x` (`Filter`/`Solid Rock`), `0.5x` (`Multiscale` ở 100% HP) | Áp dụng các lớp giảm sát thương phòng ngự đặc thù; `Infiltrator` (`Crobat`, `Dragapult`) xuyên qua `Reflect`/`Light Screen`/`Aurora Veil`/`Substitute`. |")
    add("| 12 | **Battle Relic Modifier (Bảo vật Chiến đấu)** | **Công: trần `1.12x–1.20x`**<br>**Thủ: trần `0.65x` (1 lần/trận)** | Áp đặt **Giới hạn cứng (Hard Cap)** ở tầng Engine: mỗi Pokémon chỉ đeo **1 Bảo vật**, tổng cộng thêm sát thương từ Bảo vật **không bao giờ vượt quá `+20%` (`1.20x`)**, tổng giảm sát thương từ Bảo vật chống khắc hệ **không vượt quá `-35%` (`0.65x`)** và chỉ kích hoạt 1 lần/trận. Trang phục HLV (`0%` ở PvP Rank) hoàn toàn không nằm trong pipeline sát thương. |")
    add("")

    # Worked numerical example
    c_spa = calc_stat_lv50(POKE_BY_NAME["charizard"]["base_stats"]["spa"], ev=252, nature=1.0)
    s_spd = calc_stat_lv50(POKE_BY_NAME["scizor"]["base_stats"]["spd"], ev=0, nature=1.0)
    s_hp = calc_stat_lv50(POKE_BY_NAME["scizor"]["base_stats"]["hp"], is_hp=True, ev=252)
    base_ex = (((2 * 50) // 5 + 2) * 90 * c_spa // s_spd) // 50 + 2
    ex_min, ex_max = calc_damage_range(50, 90, c_spa, s_spd, stab=1.5, type_eff=4.0, weather=1.5, relic=1.15)
    ex_def_min, ex_def_max = calc_damage_range(50, 90, c_spa, s_spd, stab=1.5, type_eff=4.0, weather=1.5, relic=1.15 * 0.65)

    add("#### Kiểm Chứng Công Thức Bằng Phép Tính Mẫu (Unit Test Chuẩn Cho Dev)")
    add(f"- **Bối cảnh:** `Charizard` Lv.50 (Base SpA `109`, IV `31`, EV `252`, Nature trung tính → **`SpA = {c_spa}`**) cầm Bảo vật `Emberheart Cinder Core` (`+15%` chiêu Fire) tung `Flamethrower` (`Fire`, Special, Power `90`, Acc `100%`, PP `15`) dưới thời tiết `Harsh Sunlight` (`1.5x`) đánh vào `Scizor` Lv.50 (Base HP `70`, EV `252` → **`HP = {s_hp}`**; Base SpD `80`, IV `31`, EV `0` → **`SpD = {s_spd}`**).")
    add(f"- **Bước 1 (BaseDamage):** $\\lfloor ((2 \\times 50 / 5 + 2) \\times 90 \\times {c_spa} / {s_spd}) / 50 \\rfloor + 2 = \\lfloor (22 \\times 90 \\times {c_spa} / {s_spd}) / 50 \\rfloor + 2 =$ **`{base_ex}`**.")
    add(f"- **Bước 2 (Pipeline không có Bảo vật Thủ):** Nhân Weather (`1.5x`) → Random (`0.85–1.00`) → STAB (`1.5x`) → Khắc hệ `Fire` lên `Bug/Steel` (`4x`) → Relic Công (`1.15x`) = **`{ex_min}–{ex_max}` sát thương** (`{ex_min / s_hp * 100:.1f}%–{ex_max / s_hp * 100:.1f}%` Max HP của Scizor → OHKO chắc chắn).")
    add(f"- **Bước 3 (Khi Scizor cầm Bảo vật Thủ `Thermite-Proof Alloy Core` giảm `35%` đòn Fire đầu tiên):** Sát thương giảm còn **`{ex_def_min}–{ex_def_max}`** (vẫn đủ gây áp lực cực lớn trong Nắng Gắt, nhưng nếu không có Nắng Gắt sẽ giúp Scizor có cơ hội sống sót để phản đòn hoặc đổi sân).")
    add("")

    # 3.3 Status Conditions
    add("### 3.3. Bảng Đầy Đủ 5 Trạng Thái Chính & 6 Trạng Thái Phụ")
    add("")
    add("#### A. 5 Trạng Thái Chính (Non-Volatile / Major Status Conditions)")
    add("Mỗi Pokémon chỉ mang tối đa **1 Trạng thái Chính** tại một thời điểm, không tự mất khi đổi về Poké Ball, và cộng hệ số trực tiếp vào Công thức Bắt Pokémon.")
    add("")
    add("| # | Trạng Thái (Anh / Việt) | Mã UI | Hiệu Ứng Cơ Học Chi Tiết (Battle Engine) | Miễn Nhiễm & Khắc Chế | Hệ Số Bắt (`Bonus_status`) | Chiêu Thức Tiêu Biểu (Khớp `moves_database.json`) |")
    add("|:---:|:---|:---:|:---|:---|:---:|:---|")
    add(f"| 1 | **Burn** (Bỏng) | `BRN` | Cuối mỗi lượt mất **`1/16` Max HP**; mọi chiêu **`Physical` bị giảm `50%` (`0.5x`) sát thương**. Không bị giảm sát thương khi dùng `Facade` hoặc có Nội tại `Guts`. | Hệ `Fire`; Nội tại `Water Veil`; `Magic Guard` miễn sát thương mất máu (nhưng vẫn chịu giảm 0.5× công vật lý); `Misty Terrain` chặn đặt Burn khi chạm đất. | **`1.5x`** | {move_str('will-o-wisp')}, {move_str('scald')} (`30%`), {move_str('sacred-fire')} (`50%`), {move_str('flamethrower')} (`10%`) |")
    add(f"| 2 | **Paralysis** (Tê liệt) | `PAR` | Giảm **`50%` chỉ số Speed** (`0.5x SPD` thực chiến); đầu lượt hành động có **`25%` xác suất bị tê cứng** bỏ lượt. | Hệ `Electric`; Nội tại `Limber`, `Quick Feet` (chuyển phạt tốc độ thành `1.5x SPD`); `Thunder Wave` vô hiệu với hệ `Ground`; `Misty Terrain` chặn đặt PAR. | **`1.5x`** | {move_str('thunder-wave')}, {move_str('glare')}, {move_str('stun-spore')}, {move_str('body-slam')} (`30%`), {move_str('thunderbolt')} (`10%`) |")
    add(f"| 3 | **Poison / Badly Poisoned** (Trúng độc / Độc nặng) | `PSN` / `TOX` | **Poison (`PSN`):** Mất **`1/8` Max HP** cuối mỗi lượt.<br>**Badly Poisoned (`TOX`):** Mất **`N/16` Max HP** ở cuối lượt thứ `N` (`1/16`, `2/16`, `3/16` tăng thêm `1/16` mỗi lượt đến trần `15/16`); bộ đếm `N` đặt lại về `1` khi đổi Pokémon ra/vào sân. | Hệ `Poison` và hệ `Steel`; Nội tại `Immunity`, `Magic Guard` (miễn DoT), `Natural Cure` (giải khi rút về); `Misty Terrain` chặn đặt độc. | **`1.5x`** | {move_str('toxic')} (`TOX`), {move_str('poison-powder')} (`PSN`), {move_str('sludge-bomb')} (`30% PSN`), {move_str('gunk-shot')} (`30% PSN`), {move_str('toxic-spikes')} |")
    add(f"| 4 | **Sleep** (Ngủ) | `SLP` | Không thể sử dụng chiêu (ngoại trừ `Snore` và `Sleep Talk`) trong **`1–3 lượt` ngẫu nhiên** (cố định đúng **`2 lượt`** khi tự dùng `Rest`). Lượt thức dậy được ra chiêu ngay lập tức. | Nội tại `Insomnia`, `Vital Spirit`; `Early Bird` giảm một nửa số lượt ngủ; `Electric Terrain` & `Misty Terrain` chặn ngủ với Pokémon chạm đất; hệ `Grass` miễn `Spore`/`Sleep Powder`. | **`2.5x`** | {move_str('spore')}, {move_str('sleep-powder')}, {move_str('hypnosis')}, {move_str('lovely-kiss')}, {move_str('yawn')} (ngủ cuối lượt sau) |")
    add(f"| 5 | **Freeze** (Đóng băng) | `FRZ` | Không thể hành động cho tới khi tan băng; đầu mỗi lượt có **`20%` xác suất tự tan băng** và ra chiêu ngay. Tự tan băng tức thì nếu trúng chiêu hệ `Fire` / `Scald` / `Scorching Sands` hoặc tự dùng chiêu phá băng (`Flare Blitz`, `Sacred Fire`, `Scald`). | Hệ `Ice`; không thể bị đóng băng trong thời tiết `Harsh Sunlight`; `Misty Terrain` chặn đóng băng với Pokémon chạm đất; `Shield Dust` chặn tỷ lệ phụ `10%`. | **`2.5x`** | {move_str('ice-beam')} (`10%`), {move_str('blizzard')} (`10%`), {move_str('freeze-dry')} (`10%`), {move_str('ice-punch')} (`10%`) |")
    add("")

    add("#### B. 6 Trạng Thái Phụ (Volatile Status Conditions)")
    add("Có thể tồn tại đồng thời nhiều Trạng thái Phụ cùng lúc trên một Pokémon (và chồng cùng Trạng thái Chính), nhưng **tự động xóa sạch khi Pokémon rút về Poké Ball** (trừ khi chuyển giao hợp lệ qua `Baton Pass`).")
    add("")
    add("| # | Trạng Thái Phụ (Anh / Việt) | Cơ Chế Hoạt Động Chính Xác | Điều Kiện Kết Thúc & Khắc Chế | Nguồn Gây Trạng Thái (Khớp Dữ Liệu Chuẩn) |")
    add("|:---:|:---|:---|:---|:---|")
    add(f"| 1 | **Confusion** (Hỗn loạn) | Kéo dài **`2–5 lượt` cố gắng ra chiêu**; mỗi lượt có **`33%` xác suất** tự đánh bản thân bằng một đòn Vật lý vô hệ có `Power = 40` (không STAB, không chí mạng, có tính bậc ATK và DEF hiện tại). | Tự hết sau `2–5 lượt`, rút về sân, hoặc dùng quả giải rối. Bị chặn bởi Nội tại `Own Tempo` (`Slowbro`, `Lickitung`) và `Misty Terrain` (khi chạm đất). | {move_str('confuse-ray')}, {move_str('swagger')}, {move_str('sweet-kiss')}, {move_str('supersonic')}, {move_str('hurricane')} (`30%`), {move_str('dynamic-punch')} (`100%`) |")
    add(f"| 2 | **Flinch** (Choáng / Giật mình) | Hiệu lực **chỉ trong lượt hiện tại**: nếu mục tiêu chưa kịp ra chiêu trong lượt đó, mục tiêu bị mất hoàn toàn hành động của lượt. Chỉ hoạt động khi bên đánh có tốc độ (hoặc độ ưu tiên) cao hơn mục tiêu. | Tự xóa khi kết thúc lượt. Miễn nhiễm với Nội tại `Inner Focus` (`Dragonite`, `Lucario`, `Alakazam`, `Crobat`, `Umbreon`), `Shield Dust` (chặn hiệu ứng phụ); kích hoạt `Steadfast` (`+1 SPD`). | {move_str('fake-out')} (Prio `+3`, `100%` lượt đầu ra sân), {move_str('air-slash')} (`30%`), {move_str('iron-head')} (`30%`), {move_str('rock-slide')} (`30%`), {move_str('waterfall')} (`20%`) |")
    add(f"| 3 | **Infatuation** (Say mê / Mê hoặc) | Chỉ kích hoạt giữa 2 Pokémon **khác giới tính** (Đực ↔ Cái; vô hiệu với Pokémon vô tính như `Metagross`, `Magnezone`, `Starmie`, `Mewtwo`, `Porygon-Z`). Mỗi lượt mục tiêu có **`50%` xác suất** bị mê hoặc không thể tấn công. | Tự xóa ngay lập tức khi bên bị mê hoặc HOẶC bên gây mê hoặc rời khỏi sân. Miễn nhiễm tuyệt đối với Nội tại `Oblivious` (`Slowbro`, `Jynx`). | Nội tại `Cute Charm` (`30%` khi chịu đòn tiếp xúc — có ở `Clefable`, `Wigglytuff`, `Sylveon`), kèm bộ chiêu tương tác giới tính (`Captivate` giảm `2` bậc `SpA`, `Attract` bản mở rộng TM) |")
    add(f"| 4 | **Leech Seed** (Hạt Ký Sinh) | Cuối mỗi lượt rút **`1/8` Max HP** của mục tiêu và hồi đúng lượng HP đó cho Pokémon đang đứng sân phía bên gieo hạt (tiếp tục hút cho đồng đội mới nếu bên gieo đổi người). | Miễn nhiễm tuyệt đối với **hệ `Grass`**. Gặp Nội tại `Liquid Ooze` (`Tentacruel`), lượng HP hút đảo ngược thành sát thương lên bên hút! Gỡ bằng đổi sân, `Rapid Spin` hoặc `Mortal Spin`. | {move_str('leech-seed')} |")
    add(f"| 5 | **Curse** (Lời Nguyền — Hệ Ghost) | Khi Pokémon **hệ `Ghost`** thi triển `Curse`, bản thân hiến tế **`50%` Max HP** để áp Lời Nguyền lên đối thủ (xuyên qua `Protect` và `Substitute`); mục tiêu bị trừ **`1/4` (`25%`) Max HP cuối mỗi lượt**. *(Lưu ý: Pokémon không phải hệ Ghost dùng `Curse` sẽ tự buff `+1 ATK`, `+1 DEF`, `-1 SPD` thay vì tạo trạng thái Curse).* | Xóa khi mục tiêu đổi sân hoặc ngất; sát thương DoT bị chặn bởi Nội tại `Magic Guard` (`Clefable`, `Alakazam`). | {move_str('curse')} (thi triển bởi `Gengar`, `Mimikyu`, `Dragapult`, `Annihilape`) |")
    add(f"| 6 | **Trapped** (Bị Giữ Chân / Khóa Đổi Sân) | Chia 2 phân nhóm:<br>**• Binding Trap (Trói rút máu):** Cấm đổi/chạy trong `4–5 lượt` và gây **`1/8` Max HP** cuối mỗi lượt.<br>**• Hard Lock Trap (Khóa cứng):** Cấm nút đổi sân chừng nào kẻ giữ chân còn đứng trên sân. | **Hệ `Ghost` miễn nhiễm hoàn toàn** mọi dạng Trapped! Binding Trap gỡ được bằng `Rapid Spin` / `Mortal Spin`. Hard Lock vẫn thoát được bằng chiêu Pivot (`U-turn`, `Volt Switch`, `Flip Turn`, `Baton Pass`, `Teleport`). | **Binding:** {move_str('fire-spin')}, {move_str('whirlpool')}, {move_str('sand-tomb')}, {move_str('infestation')}, {move_str('wrap')}, {move_str('bind')}<br>**Hard Lock:** {move_str('mean-look')}, {move_str('block')}, Nội tại `Arena Trap` (`Dugtrio`), `Magnet Pull` (`Magnezone`) |")
    add("")

    # 3.4 Weather, Terrains, Entry Hazards
    add("### 3.4. Bảng Đầy Đủ 5 Thời Tiết, 4 Địa Hình & 4 Bẫy Sân")
    add("")
    add("#### A. 5 Thời Tiết Chiến Trường (Weather Effects)")
    add("Tại một thời điểm chỉ tồn tại **1 Thời tiết duy nhất**; thời tiết mới ghi đè thời tiết cũ. Thời lượng chuẩn là **`5 lượt`** (hoặc `8 lượt` nếu mang Đá Thời Tiết kéo dài trong PvE/Standard). Nội tại `Cloud Nine` (`Golduck`) tạm thời vô hiệu mọi hiệu ứng thời tiết khi còn đứng trên sân.")
    add("")
    add("| # | Thời Tiết (Anh / Việt) | Nguồn Kích Hoạt (Chiêu / Nội Tại / Bản Đồ) | Hiệu Ứng Sát Thương & Chỉ Số | Tương Tác Chiêu Thức & Nội Tại Đặc Thù |")
    add("|:---:|:---|:---|:---|:---|")
    add(f"| 1 | **Harsh Sunlight / Sun** (Nắng Gắt) | {move_str('sunny-day')}; Nội tại `Drought` (`Ninetales`) | Tăng **`1.5x`** sát thương chiêu `Fire`; giảm **`0.5x`** sát thương chiêu `Water`. Ngăn hoàn toàn trạng thái `Freeze`. | `Solar Beam` bắn ngay 1 lượt không cần nạp; `Synthesis` / `Morning Sun` / `Moonlight` hồi **`2/3` Max HP**; `Thunder` & `Hurricane` giảm Acc còn `50%`; kích hoạt `Chlorophyll` (`×2 SPD`), `Solar Power` (`×1.5 SpA`, mất `1/8 HP/lượt`), `Leaf Guard` (miễn trạng thái), `Dry Skin` (mất `1/8 HP/lượt`). |")
    add(f"| 2 | **Rain** (Mưa Rào) | {move_str('rain-dance')}; Nội tại `Drizzle` (`Politoed`) | Tăng **`1.5x`** sát thương chiêu `Water`; giảm **`0.5x`** sát thương chiêu `Fire`. | `Thunder` & `Hurricane` đạt độ chính xác **tất trúng**; `Solar Beam` giảm `0.5x` sát thương; `Synthesis` / `Morning Sun` / `Moonlight` chỉ hồi **`1/4` Max HP**; kích hoạt `Swift Swim` (`×2 SPD`), `Rain Dish` (`+1/16 HP/lượt`), `Dry Skin` (`+1/8 HP/lượt`), `Hydration` (giải Trạng thái chính cuối lượt). |")
    add(f"| 3 | **Sandstorm** (Bão Cát) | {move_str('sandstorm')}; Nội tại `Sand Stream` (`Tyranitar`) | Cuối mỗi lượt gây **`1/16` Max HP** lên mọi Pokémon không thuộc hệ `Rock`, `Ground`, `Steel` (trừ `Magic Guard`/`Overcoat`). Tăng **`1.5x` SpD** cho mọi Pokémon hệ `Rock`. | `Solar Beam` giảm `0.5x`; `Synthesis` / `Morning Sun` / `Moonlight` chỉ hồi **`1/4` Max HP**; kích hoạt `Sand Rush` (`×2 SPD`), `Sand Force` (`1.3x` chiêu Rock/Ground/Steel + miễn sát thương cát), `Sand Veil` (`+20%` né tránh PvE + miễn sát thương cát). |")
    add(f"| 4 | **Snow / Hail** (Bão Tuyết) | {move_str('snowscape')} (chuẩn Gen IX) và {move_str('hail')} (biến thể Classic PvE) | **Chuẩn Snowscape (mặc định Battle Engine):** Tăng **`1.5x` DEF** cho mọi Pokémon hệ `Ice` và không gây sát thương mỗi lượt.<br>**Biến thể Hail Classic (Dungeon/Raid khắc nghiệt):** Gây `1/16` Max HP cuối lượt cho Pokémon không phải hệ `Ice`/`Overcoat`. | `Blizzard` đạt độ chính xác **tất trúng**; mở điều kiện thi triển `Aurora Veil` (giảm `50%` sát thương cả Physical lẫn Special trong Single suốt `5 lượt`); `Solar Beam` giảm `0.5x`; `Synthesis` / `Morning Sun` / `Moonlight` hồi **`1/4` Max HP**; kích hoạt `Ice Body` (`+1/16 HP/lượt`) và `Snow Cloak`. |")
    add(f"| 5 | **Fog** (Sương Mù Dày Đặc) | Thời tiết môi trường PvE (Tháp Lavender, Rừng Sương Mù, Biển Đêm) & Boss Raid; xua tan tức thì bằng {move_str('defog')} | Nhân **`0.6x` hệ số Độ chính xác** cho mọi chiêu thức không có cờ tất trúng (`accuracy != null`). Trong PvE tăng **`1.15x`** sát thương chiêu `Ghost` và `Fairy` (tắt hoàn toàn trong PvP Rank để chống RNG). | Các chiêu bỏ qua kiểm tra Acc (`Aura Sphere`, `Aerial Ace`, `Smart Strike`, `Swift`) vẫn trúng `100%`; `Synthesis` / `Morning Sun` / `Moonlight` chỉ hồi **`1/4` Max HP**; Nội tại `No Guard` (`Machamp`) và `Compound Eyes` (`Butterfree`) giúp áp đảo hoàn toàn trong môi trường Fog. |")
    add("")

    add("#### B. 4 Địa Hình Chiến Trường (Elemental Terrains)")
    add("Kéo dài **`5 lượt`**; tại một thời điểm chỉ tồn tại **1 Địa hình duy nhất** (có thể tồn tại song song với 1 Thời tiết). Toàn bộ hiệu ứng Địa hình **chỉ áp dụng lên Pokémon Chạm Đất (Grounded)** — loại trừ hệ `Flying` và Nội tại `Levitate`.")
    add("")
    add("| # | Địa Hình (Anh / Việt) | Chiêu Kích Hoạt | Hiệu Ứng Sát Thương (`1.3x` / `0.5x`) | Hiệu Ứng Bảo Vệ & Tương Tác Chiêu Thức Đặc Biệt |")
    add("|:---:|:---|:---|:---|:---|")
    add(f"| 1 | **Electric Terrain** (Địa Hình Điện Trường) | {move_str('electric-terrain')} | Tăng **`1.3x`** sức mạnh mọi chiêu hệ `Electric` do Pokémon chạm đất thi triển. | Ngăn chặn hoàn toàn trạng thái `Sleep` và `Yawn` cho Pokémon chạm đất; chiêu {move_str('rising-voltage')} nhân đôi sức mạnh (`70` → `140`) khi đánh vào mục tiêu chạm đất. |")
    add(f"| 2 | **Grassy Terrain** (Địa Hình Thảo Trường) | {move_str('grassy-terrain')} | Tăng **`1.3x`** sức mạnh mọi chiêu hệ `Grass` do Pokémon chạm đất thi triển; giảm **`0.5x`** sát thương của `Earthquake` và `Bulldoze` đánh lên mục tiêu chạm đất. | Hồi **`1/16` Max HP** vào cuối mỗi lượt cho mọi Pokémon chạm đất ở cả hai phía sân đấu. |")
    add(f"| 3 | **Psychic Terrain** (Địa Hình Tâm Linh) | {move_str('psychic-terrain')} | Tăng **`1.3x`** sức mạnh mọi chiêu hệ `Psychic` do Pokémon chạm đất thi triển. | **Vô hiệu hóa hoàn toàn mọi chiêu có độ ưu tiên dương (`Priority > 0`)** nhắm vào Pokémon chạm đất (chặn đứng `Fake Out`, `Extreme Speed`, `Bullet Punch`, `Sucker Punch`, `Shadow Sneak`, `Aqua Jet`, `Ice Shard`, `First Impression`); chiêu {move_str('expanding-force')} tăng sức mạnh `1.5x` (`80` → `120`) và đánh lan toàn bộ đội địch trong Double Battle. |")
    add(f"| 4 | **Misty Terrain** (Địa Hình Sương Tiên) | {move_str('misty-terrain')} | Giảm **`0.5x`** sát thương mọi chiêu hệ `Dragon` đánh vào Pokémon chạm đất (dù bên công đang bay hay chạm đất). | Bảo vệ mọi Pokémon chạm đất khỏi cả **5 Trạng thái Chính** (`Burn`, `Paralysis`, `Poison`/`Toxic`, `Sleep`, `Freeze`) cùng **`Confusion`** và `Yawn`. |")
    add("")

    add("#### C. 4 Bẫy Sân (Entry Hazards)")
    add("Đặt về phía sân đối thủ, tồn tại vĩnh viễn cho tới khi bị dọn sạch bằng `Rapid Spin` (dọn bên mình + tăng `+1 SPD`), `Mortal Spin` (dọn bên mình + gây độc mục tiêu), hoặc `Defog` (dọn cả 2 bên sân). Bảo vật `Cloudstep Hazard Boots` (`RLC-FLY-02`) giúp miễn nhiễm toàn bộ 4 bẫy sân.")
    add("")
    add("| # | Bẫy Sân (Anh / Việt) | Thông Số Chiêu | Tầng Tối Đa | Đối Tượng Chịu Ảnh Hưởng | Hiệu Ứng Chính Xác Khi Đối Thủ Bước Vào Sân |")
    add("|:---:|:---|:---|:---:|:---|:---|")
    add(f"| 1 | **Stealth Rock** (Bẫy Đá Ẩn) | {move_str('stealth-rock')} | `1 tầng` | **Tất cả Pokémon** (kể cả `Flying` và `Levitate`; trừ `Magic Guard` hoặc mang `Cloudstep Hazard Boots`) | Gây sát thương theo hệ số khắc hệ của `Rock` lên mục tiêu: **`0.25x` → `3.125%` (`1/32` HP)**; **`0.5x` → `6.25%` (`1/16` HP)**; **`1x` → `12.5%` (`1/8` HP)**; **`2x` → `25%` (`1/4` HP)**; **`4x` → `50%` (`1/2` HP)** (như `Charizard`, `Moltres`, `Articuno`). |")
    add(f"| 2 | **Spikes** (Chông Mặt Đất) | {move_str('spikes')} | `3 tầng` | Chỉ Pokémon **Chạm Đất** (miễn `Flying`, `Levitate`, `Magic Guard`) | **`1 tầng`:** mất `12.5%` (`1/8`) Max HP;<br>**`2 tầng`:** mất `16.67%` (`1/6`) Max HP;<br>**`3 tầng`:** mất `25%` (`1/4`) Max HP. |")
    add(f"| 3 | **Toxic Spikes** (Chông Độc) | {move_str('toxic-spikes')} | `2 tầng` | Chỉ Pokémon **Chạm Đất** (miễn `Flying`, `Levitate`, `Steel`, `Misty Terrain`) | **`1 tầng`:** dính **Poison (`PSN`)** ngay khi vào sân;<br>**`2 tầng`:** dính **Badly Poisoned (`TOX`)** ngay khi vào sân.<br>**Quy tắc hấp thụ:** Bất kỳ Pokémon hệ **`Poison` chạm đất** nào (như `Venusaur`, `Nidoking`, `Muk`, `Tentacruel`) bước vào sân sẽ **tự động xóa sạch toàn bộ Toxic Spikes** bên sân mình. |")
    add(f"| 4 | **Sticky Web** (Mạng Nhện Dính) | {move_str('sticky-web')} | `1 tầng` | Chỉ Pokémon **Chạm Đất** (miễn `Flying`, `Levitate`) | Giảm **`-1 bậc Speed`** (`2/3 SPD`) ngay khi vào sân. Bị chặn bởi Nội tại `Clear Body` (`Metagross`, `Dragapult`, `Tentacruel`); kích hoạt ngược `Defiant` (`+2 ATK`, `Annihilape`) và `Competitive` (`+2 SpA`, `Wigglytuff`). |")
    add("")

    # 3.5 Catch Formula & 16 Poke Balls
    add("### 3.5. Công Thức Tỷ Lệ Bắt Pokémon (Catch Formula) & Bảng 16 Loại Poké Ball")
    add("")
    add("#### A. Công Thức Tỷ Lệ Bắt Chuẩn (Catch Engine Spec)")
    add("")
    add("Khi Huấn luyện viên ném một quả Poké Ball vào Pokémon hoang dã, Catch Engine tính **Hệ số Bắt sửa đổi `a`** theo công thức số nguyên chuẩn:")
    add("")
    add("$$a = \\left\\lfloor \\frac{(3 \\times \\text{HP}_{\\max} - 2 \\times \\text{HP}_{\\text{cur}}) \\times \\text{Rate}_{\\text{eff}} \\times \\text{Bonus}_{\\text{ball}}}{3 \\times \\text{HP}_{\\max}} \\times \\text{Bonus}_{\\text{status}} \\times \\text{Bonus}_{\\text{gear}} \\right\\rfloor$$")
    add("")
    add("- **`Rate_eff`:** Bằng `capture_rate` chuẩn của loài trong `pokemon_roster.json` (`3` đến `255`), đã cộng/trừ `Heavy_Mod` nếu ném `Heavy Ball` (kẹp trong `[1, 255]`).")
    add("- **`Bonus_status`:** `2.5x` (`Sleep` / `Freeze`) | `1.5x` (`Paralysis` / `Burn` / `Poison` / `Badly Poisoned`) | `1.0x` (khỏe mạnh).")
    add("- **`Bonus_gear`:** Hệ số từ Set Bonus 2 món Trang phục Huấn luyện viên đúng hệ (`1.15x–1.20x` trong PvE; `1.0x` nếu không mặc đúng hệ).")
    add("- **Điều kiện Bắt Ngay Lập Tức:** Nếu dùng `Master Ball` HOẶC $a \\ge 255$, bắt thành công **`100%`** mà không cần lắc kiểm tra.")
    add("- **Cơ chế 4 Lần Kiểm Tra Lắc (Shake Check) khi $a < 255$:**")
    add("")
    add("$$b = \\left\\lfloor \\frac{65536}{\\left(\\frac{255}{a}\\right)^{3/16}} \\right\\rfloor, \\qquad P_{\\text{1 lần lắc}} = \\frac{b}{65536}, \\qquad P_{\\text{bắt thành công}} = \\left(\\frac{b}{65536}\\right)^4 \\approx \\left(\\frac{a}{255}\\right)^{0.75}$$")
    add("")
    add("- **Cơ chế Bắt Chí Mạng (Critical Capture):** Trước 4 lần lắc, Engine gieo xác suất $P_{\\text{crit}} = \\lfloor a \\times M_{\\text{dex}} / 6 \\rfloor / 256$ (với $M_{\\text{dex}}$ tăng theo số loài đã bắt trong 181 Pokémon của Pokédex: `0–30 loài: 0.0`, `31–60: 0.5`, `61–100: 1.0`, `101–140: 1.5`, `141–170: 2.0`, `171–181: 2.5`). Nếu kích hoạt Critical Capture, bóng rung trên không và chỉ cần vượt qua **1 lần Shake Check duy nhất** ($P = b/65536$) thay vì 4 lần!")
    add("")

    # Catch rate concrete examples from pokemon_roster.json
    pika_cr = POKE_BY_NAME["pikachu"]["capture_rate"]
    gar_cr = POKE_BY_NAME["garchomp"]["capture_rate"]
    mew2_cr = POKE_BY_NAME["mewtwo"]["capture_rate"]
    pika_hp = calc_stat_lv50(POKE_BY_NAME["pikachu"]["base_stats"]["hp"], is_hp=True)
    gar_hp = calc_stat_lv50(POKE_BY_NAME["garchomp"]["base_stats"]["hp"], is_hp=True)
    mew2_hp = calc_stat_lv50(POKE_BY_NAME["mewtwo"]["base_stats"]["hp"], is_hp=True)

    a_pika, p_pika = catch_probability(pika_hp, pika_hp, pika_cr, 1.0, 1.0)
    a_gar_u, p_gar_u = catch_probability(gar_hp, 1, gar_cr, 2.0, 2.5)
    a_m2_u, p_m2_u = catch_probability(mew2_hp, 1, mew2_cr, 2.0, 2.5)
    a_m2_d, p_m2_d = catch_probability(mew2_hp, 1, mew2_cr, 3.0, 2.5)
    a_m2_dg, p_m2_dg = catch_probability(mew2_hp, 1, mew2_cr, 3.0, 2.5, gear_mult=1.18)

    add("**Ví dụ Kiểm Chứng Tỷ Lệ Bắt Thực Tế (Lv.50, Khớp `capture_rate` trong `pokemon_roster.json`):**")
    add(f"1. `Pikachu` (`capture_rate = {pika_cr}`, đầy máu `{pika_hp}/{pika_hp} HP`, không trạng thái) + `Poké Ball` (`1.0x`): `a = {a_pika}` → Tỷ lệ bắt **`{p_pika:.1f}%`**.")
    add(f"2. `Garchomp` (`capture_rate = {gar_cr}`, dùng `False Swipe` còn `1/{gar_hp} HP` + `Sleep` `2.5x`) + `Ultra Ball` (`2.0x`): `a = {a_gar_u}` → Tỷ lệ bắt **`{p_gar_u:.1f}%`**.")
    add(f"3. `Mewtwo` (`capture_rate = {mew2_cr}`, còn `1/{mew2_hp} HP` + `Sleep` `2.5x`): với `Ultra Ball` (`2.0x`) đạt `a = {a_m2_u}` (**`{p_m2_u:.1f}%`**); với `Dusk Ball` trong Hang Cerulean (`3.0x`) đạt `a = {a_m2_d}` (**`{p_m2_d:.1f}%`**); nếu mặc thêm 2 món Bộ Tiên Tri Tinh Tú (`Bonus_gear = 1.18x`) đạt `a = {a_m2_dg}` (**`{p_m2_dg:.1f}%`**).")
    add("")

    add("#### B. Bảng Đầy Đủ 16 Loại Poké Ball")
    add("")
    add("| # | Tên Poké Ball | Hệ Số Bắt (`Bonus_ball`) | Điều Kiện Hệ / Môi Trường / Lượt Đấu | Hiệu Ứng Phụ & Nguồn Cung Cấp |")
    add("|:---:|:---|:---:|:---|:---|")
    pokeballs = [
        ("Poké Ball", "`1.0x`", "Mọi Pokémon hoang dã ở mọi điều kiện", "Tiêu chuẩn phổ thông; mua 10 quả tặng 1 `Premier Ball`. Giá chuẩn: 200 PokéDollar."),
        ("Great Ball", "`1.5x`", "Mọi Pokémon hoang dã ở mọi điều kiện", "Ổn định cho giai đoạn đầu và giữa game (Lv.15–35). Giá chuẩn: 600 PokéDollar."),
        ("Ultra Ball", "`2.0x`", "Mọi Pokémon hoang dã ở mọi điều kiện", "Chuẩn mực săn Pokémon tiến hóa cuối và Huyền thoại ngoài trời ban ngày. Giá chuẩn: 1,200 PokéDollar."),
        ("Master Ball", "`255x` (**100%**)", "Bắt thành công tuyệt đối 100%, bỏ qua toàn bộ kiểm tra lắc và `capture_rate`", "Cực hiếm (tối đa 1 quả từ cốt truyện chính Silph Co. + thưởng giải đặc biệt); không bán tại shop."),
        ("Net Ball", "`3.5x` (hoặc `1.0x`)", "Đạt **`3.5x`** nếu mục tiêu mang hệ **`Water`** hoặc **`Bug`** (kể cả song hệ); `1.0x` với các hệ khác", "Hiệu quả vượt xa `Ultra Ball` khi săn `Gyarados`, `Lapras`, `Scizor`, `Kleavor`, `Greninja`. Giá: 1,000 PokéDollar."),
        ("Dive Ball", "`3.5x` (hoặc `1.0x`)", "Đạt **`3.5x`** khi câu cá, lướt sóng (Surf), lặn đáy biển hoặc trong động thủy sinh; `1.0x` trên cạn", "Tối ưu cho toàn bộ tuyến đường biển và Quần đảo Seafoam. Giá: 1,000 PokéDollar."),
        ("Dusk Ball", "`3.0x` (hoặc `1.0x`)", "Đạt **`3.0x`** vào ban đêm (`20:00–05:59`) hoặc bên trong hang động/hầm ngục tối; `1.0x` ngoài trời ban ngày", "Vũ khí chủ lực để bắt `Mewtwo` (Cerulean Cave), `Articuno` (Seafoam), `Gengar` (Tháp Lavender), `Tyranitar`. Giá: 1,000 PokéDollar."),
        ("Quick Ball", "`5.0x` (hoặc `1.0x`)", "Đạt **`5.0x`** nếu ném ngay ở **Lượt 1** của trận đấu; giảm về `1.0x` từ Lượt 2 trở đi", "Hệ số bắt cao nhất game (trừ Master Ball) để thu phục nhanh Pokémon thường và hoàn thành Pokédex. Giá: 1,000 PokéDollar."),
        ("Timer Ball", "`1.0x` → **`4.0x`**", "Công thức: `min(4.0, 1.0 + 0.3 × số_lượt_đã_qua)` — đạt tối đa **`4.0x` từ Lượt 11** trở đi", "Hoàn hảo cho các trận đấu giằng co kéo dài với Boss Huyền thoại (`capture_rate = 3`). Giá: 1,000 PokéDollar."),
        ("Repeat Ball", "`3.5x` (hoặc `1.0x`)", "Đạt **`3.5x`** nếu loài Pokémon đó đã từng được đăng ký trạng thái \"Đã Bắt\" trong Pokédex; `1.0x` nếu chưa", "Tối ưu cho việc săn IV chuẩn, Nature đẹp, Hidden Ability và Biến thể Shiny. Giá: 1,000 PokéDollar."),
        ("Nest Ball", "`1.0x` → **`4.0x`**", "Công thức: `max(1.0, (41 - Level_mục_tiêu) / 10)` (`4.0x` ở Lv.1, `3.1x` ở Lv.10, `2.1x` ở Lv.20, `1.0x` từ Lv.31+)", "Lý tưởng để thu phục các loài sơ cấp cấp thấp hoặc Pokémon non trong vườn ươm. Giá: 1,000 PokéDollar."),
        ("Luxury Ball", "`1.0x`", "Áp dụng cho mọi Pokémon ở mọi điều kiện", "Nhân đôi **`2.0x` mọi điểm Độ Thân Thiết (Friendship)** nhận được về sau — cực kỳ giá trị cho `Golbat → Crobat`, `Chansey → Blissey`, `Eevee → Espeon/Umbreon`. Giá: 3,000 PokéDollar."),
        ("Premier Ball", "`1.0x`", "Áp dụng cho mọi Pokémon ở mọi điều kiện", "Nhận miễn phí `1` quả mỗi khi mua `10` Poké Ball cùng lúc; sở hữu hiệu ứng hạt sáng Đỏ-Trắng sang trọng khi ra sân."),
        ("Heavy Ball", "Cộng/Trừ thẳng vào `Rate_eff`", "Theo cân nặng mục tiêu: `< 100 kg` → **`-20`**; `100–199.9 kg` → **`+0`**; `200–299.9 kg` → **`+20`**; `≥ 300 kg` → **`+30`**", "Biến Pokémon siêu nặng khó bắt thành dễ bắt vượt bậc (`Snorlax` 460 kg, `Steelix` 400 kg, `Metagross` 550 kg, `Golem` 300 kg). Chế tạo từ Black Apricorn."),
        ("Heal Ball", "`1.0x`", "Áp dụng cho mọi Pokémon ở mọi điều kiện", "Hồi phục tức thì **`100%` HP, `100%` PP và giải sạch toàn bộ Trạng thái chính** cho Pokémon vừa bị bắt, sẵn sàng chiến đấu ngay lập tức. Giá: 300 PokéDollar."),
        ("Safari Ball", "`1.5x`", "Sử dụng chuyên biệt trong Khu Bảo Tồn **Safari Zone** và Sự kiện Săn Hiếm", "Đi kèm cơ chế giảm xác suất mục tiêu bỏ chạy trong Safari Zone; sở hữu họa tiết rằn ri lá rừng đặc trưng."),
    ]
    for idx, (bname, bmult, bcond, bextra) in enumerate(pokeballs, 1):
        add(f"| {idx:02d} | **{bname}** | {bmult} | {bcond} | {bextra} |")

    add("")
    add("---")
    add("")

    # ==========================================================================
    # SECTION 4: 18 TRAINER ELEMENTAL OUTFITS
    # ==========================================================================
    add("## 4. 18 Bộ Trang Phục Huấn Luyện Viên Theo Đủ 18 Hệ (Trainer Elemental Outfits)")
    add("")
    add("Trang phục Huấn luyện viên là hệ thống tiến trình **PvE — Khám Phá — Thu Phục — Săn Raid** chủ lực, gồm **18 bộ hoàn chỉnh tương ứng 1-1 với đủ 18 Hệ** (từ `Normal` đến `Fairy`). Mỗi bộ gồm đúng **4 vị trí trang bị**: **Mũ/Đầu (Head)**, **Áo/Giáp (Body)**, **Quần/Giày (Legs & Boots)** và **Phụ kiện/Áo choàng (Accessory/Cloak)**. Mặc đủ **2 món** mở khóa Set Bonus hỗ trợ bắt thú và khám phá; mặc đủ **4 món** mở khóa hiệu ứng đặc biệt cấp vùng sinh cảnh (miễn nhiễm môi trường, mở khóa bí cảnh và tăng tỷ lệ gặp Hidden Ability/Biến thể Hiếm).")
    add("")
    add("> **Nguyên tắc Thiết kế Cốt lõi:** Mọi Set Bonus của 18 Bộ Trang phục Huấn luyện viên **CHỈ HOẠT ĐỘNG trong PvE / Thế giới mở / Hang động / Boss Raid** và **TỰ ĐỘNG TẮT 100% trong PvP Rank** (chỉ giữ lại ngoại hình) để bảo toàn tuyệt đối tính công bằng thi đấu.")
    add("")
    add("### 4.1. Danh Mục Đầy Đủ 18 Bộ Trang Phục Huấn Luyện Viên (Normal → Fairy)")
    add("")

    for idx, o in enumerate(OUTFITS_18, 1):
        meta = TYPE_META[o["type"]]
        add(f"#### {idx:02d}. Hệ {meta['en']} ({meta['vi']}) — {o['name_vi']} (*{o['name_en']}*)")
        add(f"- **Bảng màu chủ đạo UI:** `{meta['hex']}` (Chính) / `{meta['accent']}` (Viền)")
        add(f"- **4 Món Trang Phục:**")
        add(f"  1. **Mũ / Đầu:** {o['head']}")
        add(f"  2. **Áo / Giáp:** {o['body']}")
        add(f"  3. **Quần / Giày:** {o['legs']}")
        add(f"  4. **Phụ kiện / Áo choàng:** {o['acc']}")
        add(f"- **Set Bonus 2 Món (PvE / Bắt thú / Khám phá):** {o['bonus2']}")
        add(f"- **Set Bonus 4 Món (Đặc quyền Môi trường / Bí cảnh / Săn Hiếm):** {o['bonus4']}")
        add(f"- **Nguồn Sở Hữu:** {o['source']}")
        add("")

    add("### 4.2. Hệ Thống Ảo Hóa Ngoại Hình (Transmog / Wardrobe System)")
    add("")
    add("Để người chơi tự do thể hiện cá tính thời trang mà không bao giờ bị ép mặc bộ đồ xấu chỉ vì cần Set Bonus PvE, trò chơi triển khai kiến trúc tách lớp **2 Tầng Trang Bị (Dual-Layer Equipment Architecture)**:")
    add("")
    add("- **Tầng Chức Năng (Functional Loadout Layer):** Quyết định Set Bonus 2 món / 4 món đang kích hoạt (cho phép phối `2 + 2` của 2 hệ khác nhau khi đi săn đa hệ, hoặc `4/4` khi vào bí cảnh nguyên tố).")
    add("- **Tầng Ngoại Hình (Transmog Cosmetic Layer):** Quyết định mô hình 3D, họa tiết và hiệu ứng ánh sáng hiển thị thực tế trên nhân vật trong thế giới mở, Lobby và màn hình giới thiệu trận PvP.")
    add("- **Cơ chế Mở Khóa & Tùy Biến:**")
    add("  - Bất kỳ món trang phục nào từng sở hữu (dù đã cất kho hay phân tách) đều tự động lưu vĩnh viễn vào **Tủ Đồ Ảo Hóa (Wardrobe Catalog)**.")
    add("  - Hỗ trợ **Ảo hóa miễn phí hoàn toàn** tại mọi Trung tâm Pokémon (Pokémon Center) hoặc nút chuyển nhanh ngoài thành phố.")
    add("  - Hỗ trợ **Nhuộm Màu (Elemental Dye Palette)** gồm 3 kênh màu độc lập (Chính / Phụ / Ánh kim) mở khóa từ Quả Mọng (Berries) và thành tựu Gym.")
    add("  - Hỗ trợ lưu sẵn **6 Bộ Phối Nhanh (Quick Loadout Presets)** giúp đổi trọn bộ chức năng + ngoại hình chỉ bằng 1 chạm trước khi vào hang núi lửa, lặn biển hay đi Raid.")
    add("")

    add("### 4.3. Hệ Thống Chế Tạo & Nâng Cấp Từ Nguyên Liệu Raid (Elemental Crafting & Tier Upgrade)")
    add("")
    add("Toàn bộ 18 Bộ Trang phục đều có thể sở hữu và nâng cấp qua vòng lặp **Đánh Gym → Thử thách Raid 3★–6★ → Chế tạo tại Xưởng Rèn Trang Phục (Elemental Tailor & Forge)** mà không cần nạp tiền:")
    add("")
    add("| Bậc Trang Bị (Tier) | Nguồn Nguyên Liệu Chế Tạo / Nâng Cấp | Hiệu Quả Tăng Thêm (100% PvE / Thẩm Mỹ) | Tác Động PvP Rank |")
    add("|:---|:---|:---|:---:|")
    add("| **Tier I — Khởi Nguyên (Standard)** | Huy hiệu Gym / Nhiệm vụ Hệ + `10` Mảnh Tinh Thể Hệ (rơi từ Raid 3★ & Pokémon hoang dã) | Mở khóa đầy đủ **Set Bonus 2 Món** chuẩn; giao diện trang phục nền cơ bản. | **0% (Chỉ ngoại hình)** |")
    add("| **Tier II — Tinh Chế (Refined)** | `20` Mảnh Tinh Thể Hệ + `2` Lõi Nguyên Tố (rơi từ Raid 4★) + `15` Nguyên liệu Sinh cảnh | Mở khóa hoàn chỉnh **Set Bonus 4 Món** (miễn nhiễm môi trường + mở khóa bí cảnh hệ). | **0% (Chỉ ngoại hình)** |")
    add("| **Tier III — Sử Thi (Epic)** | `30` Mảnh Tinh Thể Hệ + `5` Lõi Nguyên Tố + `2` Dấu Ấn Boss Raid 5★ đúng hệ | Tăng phạm vi quét Radar/Itemfinder thêm `+25%`, giảm thời gian chờ thu hoạch tài nguyên vùng sinh cảnh `-20%`, mở khóa **Kênh Nhuộm Ánh Kim**. | **0% (Chỉ ngoại hình)** |")
    add("| **Tier IV — Tuyệt Tác (Masterwork)** | `50` Mảnh Tinh Thể Hệ + `10` Lõi Nguyên Tố + `3` Huy Chương Raid 6★ / Thành tựu Bậc Thầy Hệ | Mở khóa **Hào Quang Nguyên Tố (Elemental Aura VFX)** quanh Huấn luyện viên, hiệu ứng tung Poké Ball độc quyền theo hệ và danh hiệu *\"Bậc Thầy Hệ [X]\"*. | **0% (Chỉ ngoại hình)** |")
    add("")
    add("- **Cơ chế Chống Lãng Phí (Smart Salvage & Pity System):** Bản vẽ (Blueprint) trùng lặp từ Raid tự động chuyển thành `Phiếu Đổi Bản Vẽ` (tích đủ `3` phiếu đổi đích danh bất kỳ bản vẽ hệ nào còn thiếu), đảm bảo người chơi không bao giờ bị kẹt bởi RNG kéo dài.")
    add("")
    add("---")
    add("")

    # ==========================================================================
    # SECTION 5: 36 BATTLE RELICS, 18 POKEMON COSMETICS & PVP INTEGRITY
    # ==========================================================================
    add("## 5. 36 Bảo Vật Chiến Đấu (Battle Relics), 18 Trang Sức Ngoại Hình Pokémon & Cân Bằng PvP Rank")
    add("")
    add("### 5.1. Danh Mục Đầy Đủ 36 Bảo Vật Chiến Đấu (2 Món × 18 Hệ)")
    add("")
    add("Mỗi Pokémon được trang bị **tối đa 1 Bảo vật Chiến đấu (1 Held Battle Relic Slot)** — hoạt động tương đương hệ thống Held Items chiến thuật chuẩn nguyên tác nhưng được thiết kế đồng bộ đủ 18 Hệ:")
    add("")
    add("- **18 Bảo Vật Tấn Công / Kỹ Năng Hệ (Mã `01`):** Tăng nhẹ **`12%–20%`** sát thương chiêu cùng hệ (hoặc tăng `14%–16%` kèm cộng thêm độ chính xác/tỷ lệ gây trạng thái/hồi phục đặc trưng hệ), **không bao giờ vượt trần `+20%`**.")
    add("- **18 Bảo Vật Phòng Thủ / Chống Khắc Hệ / Đổi Chiến Thuật (Mã `02`):** Giảm **`35%`** sát thương đòn khắc hệ đầu tiên (1 lần mỗi trận) hoặc mang lại hiệu ứng chiến thuật đảo chiều (miễn bẫy sân, hồi máu mỗi lượt, đổi sân khẩn cấp sau khi chống đòn siêu khắc).")
    add("")
    add("| # | Mã ID | Hệ | Phân Loại | Tên Bảo Vật (Anh / Việt) | Hiệu Ứng Cơ Học Chính Xác (Battle Engine Spec) | Giới Hạn Kích Hoạt | PvP Rank | Nguồn Sở Hữu |")
    add("|:---:|:---|:---|:---|:---|:---|:---|:---:|:---|")

    for idx, r in enumerate(RELICS_36, 1):
        meta = TYPE_META[r["type"]]
        add(
            f"| {idx:02d} | `{r['id']}` | **{meta['en']}** ({meta['vi']}) | {r['role']} | **{r['name_en']}**<br>*{r['name_vi']}* | {r['effect']} | {r['limit']} | {r['pvp']} | {r['source']} |"
        )

    add("")
    add("### 5.2. Danh Mục Đầy Đủ 18 Trang Sức Ngoại Hình Cho Pokémon (Pokémon Elemental Cosmetics)")
    add("")
    add("Mỗi Pokémon có **1 Ô Trang Sức Ngoại Hình (Cosmetic Slot)** tách biệt hoàn toàn với ô Bảo vật Chiến đấu. Trang sức hiển thị trực tiếp lên mô hình 3D/2D của Pokémon trong chiến đấu, khi đi dạo cùng Huấn luyện viên (Follow Companion), tại Trại Cắm Trại (Camp) và chế độ Chụp Ảnh (Photo Mode). **Cam kết tuyệt đối: `0%` chỉ số chiến đấu, `100%` thẩm mỹ.**")
    add("")
    add("| # | Mã ID | Hệ | Tên Trang Sức (Anh / Việt) | Vị Trí Gắn (Attach Socket) | Mô Tả Thiết Kế & Hiệu Ứng Hạt (VFX) | Tương Thích | Nguồn Mở Khóa |")
    add("|:---:|:---|:---|:---|:---|:---|:---|:---|")

    for idx, c in enumerate(COSMETICS_18, 1):
        meta = TYPE_META[c["type"]]
        add(
            f"| {idx:02d} | `{c['id']}` | **{meta['en']}** ({meta['vi']}) | **{c['name_en']}**<br>*{c['name_vi']}* | {c['socket']} | {c['visual']} | {c['compat']} | {c['source']} |"
        )

    add("")
    add("### 5.3. Quy Tắc Cân Bằng PvP Rank (Competitive Integrity & Anti-Pay-to-Win)")
    add("")
    add("Để giữ vẹn nguyên tinh thần thi đấu chiến thuật công bằng của Pokémon (nơi chiến thắng đến từ tư duy xây dựng đội hình, đọc bài khắc hệ và dự đoán lượt đổi sân — tuyệt đối không đến từ ví tiền hay số giờ cày trang phục), hệ thống PvP Rank áp đặt **5 Trụ Cột Cân Bằng Cứng (Hard Competitive Rules)** ở cấp độ Server:")
    add("")
    add("#### 1. Bảng Cách Ly Tuyệt Đối Giữa PvE và PvP Rank (Strict PvE/PvP Firewall)")
    add("")
    add("| Hệ Thống Trang Bị / Tiến Trình | Trong PvE / Thế Giới Mở / Boss Raid | Trong PvP Rank (Singles & VGC Doubles) | Cơ Chế Bảo Đảm Không Pay-to-Win |")
    add("|:---|:---|:---|:---|")
    add("| **18 Bộ Trang Phục HLV (Set 2 & 4 món)** | **Bật 100%** (hỗ trợ bắt thú, mở bí cảnh, miễn nhiễm môi trường, săn HA/Shiny) | **TẮT 100% CHỈ SỐ & SET BONUS** (chỉ giữ nguyên ngoại hình Transmog) | Trang phục không bao giờ cộng ATK/DEF/SPD/HP hay tỷ lệ Crit trong PvP. |")
    add("| **Nâng cấp Trang phục (Tier I → Tier IV)** | **Bật 100%** (tăng tiện ích khám phá, Radar, Hào quang VFX) | **TẮT 100%** (chỉ hiển thị Hào quang ở màn hình chào sân, tự ẩn khi vào combat nếu bật chế độ eSports Minimal) | Không tạo chênh lệch sức mạnh giữa người chơi mới và cựu binh. |")
    add("| **36 Bảo Vật Chiến Đấu (Battle Relics)** | **Bật 100%** (1 slot/Pokémon) | **Bật 100%** (1 slot/Pokémon, khóa cứng trần Công `≤ +20%`, Thủ `≤ -35%` 1 lần/trận, áp dụng `Item Clause`) | **100% mua bằng BP miễn phí** (40 BP/món) + cung cấp **Hộp Bảo Vật Thuê Miễn Phí (Competitive Rental Box)** mở sẵn toàn bộ 36 món ngay khi người chơi đạt điều kiện vào đấu Rank! |")
    add("| **18 Trang Sức Ngoại Hình Pokémon** | **Thuần thẩm mỹ (`0%` chỉ số)** | **Thuần thẩm mỹ (`0%` chỉ số)** (có tùy chọn ẩn VFX đối thủ trong cài đặt thi đấu) | Không bán bất kỳ chỉ số chiến đấu nào trong Cash Shop. |")
    add("| **Cấp độ, IV và EV của Pokémon** | Dùng cấp độ thực (`Lv.1–100`), IV/EV thực | **Tự động chuẩn hóa về `Level 50`** cho toàn bộ 6 Pokémon hai bên | Có sẵn tính năng **Huấn Luyện Siêu Cấp (Hyper Training)** & **Trà Điều Chỉnh EV / Thảo Dược Đổi Nature (Mints)** bằng tiền tệ trong game (BP/PokéDollar) để tối ưu đội hình nhanh, công bằng cho mọi người chơi. |")
    add("")
    add("#### 2. Chuẩn Hóa Level 50 & Quy Tắc Xây Dựng Đội Hình (Level 50 Flat Ruleset)")
    add("- **Chuẩn hóa Cấp độ:** Mọi Pokémon có cấp `< 50` được nâng tạm lên `Lv.50` (tính lại toàn bộ 6 chỉ số bằng công thức Lv.50 ở Mục 3.1), mọi Pokémon có cấp `> 50` được hạ tạm xuống `Lv.50`. Chiêu thức, Nội tại, Nature, IV và EV giữ nguyên.")
    add("- **Thể thức Đấu Chính Thức:**")
    add("  - **Ranked Singles (3v3 Bring-6-Pick-3) & Smogon-Style Singles (6v6):** Kiểm tra trình độ xoay vòng kháng hệ, kiểm soát Bẫy sân (`Stealth Rock`/`Spikes`) và quản lý Bảo vật.")
    add("  - **Ranked VGC Doubles (4v4 Bring-6-Pick-4):** Đấu đôi chiến thuật tốc độ cao, phát huy tối đa Thời tiết (`Sun`/`Rain`/`Sandstorm`/`Snow`), Địa hình (`Psychic`/`Grassy`/`Electric`/`Misty Terrain`), `Tailwind` và `Trick Room`.")
    add("")
    add("#### 3. Bộ Luật Thi Đấu Chuẩn (Competitive Clauses)")
    add("1. **Species Clause (Luật Không Trùng Loài):** Trong đội hình 6 Pokémon đăng ký thi đấu, không được phép mang 2 Pokémon có cùng mã số Pokédex (`id` trong `pokemon_roster.json`).")
    add("2. **Relic / Item Clause (Luật Không Trùng Bảo Vật):** Trong cùng 1 đội hình 6 Pokémon, không được phép để 2 Pokémon mang cùng 1 mã Bảo vật Chiến đấu (`ID` từ `RLC-NOR-01` đến `RLC-FAI-02`).")
    add("3. **Sleep Clause (Áp dụng Singles 6v6):** Không được phép chủ động gây trạng thái `Sleep` lên quá 1 Pokémon đối phương cùng lúc (không tính trường hợp đối phương tự dùng `Rest`).")
    add("4. **Evasion & OHKO Clause (Áp dụng Singles):** Cấm các chiêu thuần tăng né tránh vô hạn (`Double Team`, `Minimize`) và các chiêu hạ gục 1 hit dựa trên RNG (`Fissure`, `Sheer Cold`) trong hạng Singles để đề cao kỹ năng tính toán.")
    add("5. **Legendary Tiering (Phân Hạng Huyền Thoại):** Phân tách rạch ròi giữa **Standard Ranked Ladder** (cấm Pokémon Restricted có BST ≥ 670 như `Mewtwo`) và **Restricted / Legendary Cup** (cho phép tối đa 1–2 Restricted Legendary theo từng mùa giải).")
    add("")
    add("#### 4. Quy Chuẩn Kỹ Thuật Chống Gian Lận (Server-Authoritative Combat)")
    add("- **100% Tính toán phía Server:** Client tuyệt đối không tính sát thương, không sinh số ngẫu nhiên `R ∈ [85, 100]`, không tự kiểm tra Crit/Acc/Freeze. Client chỉ gửi gói tin ý định (`Action: USE_MOVE(slot)` hoặc `SWITCH(slot)`).")
    add("- **Độ Tin Cậy Thời Gian Thực:** Bộ đếm `45 giây/lượt` chọn lệnh, tổng ngân sách thời gian cá nhân `7 phút` (tổng trận tối đa `15 phút`), chống câu giờ tiêu cực (Anti-Timer-Stall).")
    add("- **Kiểm Tra Hợp Lệ Trước Trận (Pre-Match Validator):** Trước khi ghép trận, Server đối chiếu đội hình với 4 file dữ liệu chuẩn (`types_18.json`, `pokemon_roster.json`, `moves_database.json`, `abilities_database.json`) để xác minh Base Stats, Learnset hợp lệ, Ability hợp lệ, tổng EV ≤ 510 và 0 tác động từ Trang phục PvE.")
    add("")
    add("#### 5. Theo Dõi Meta & Bảo Toàn Cân Bằng Theo Mùa Giải (Seasonal Telemetry & Fair Play)")
    add("- **Đo Lường Tỷ Lệ Chọn & Tỷ Lệ Thắng (Usage & Winrate Telemetry):** Cuối mỗi mùa giải (8 tuần), đội cân bằng phân tích tỷ lệ xuất hiện của toàn bộ 36 Bảo vật Chiến đấu và 18 Hệ ở các mốc Rank từ Great Ball đến Master Ball.")
    add("- **Chính Sách Điều Chỉnh An Toàn:** Chỉ điều chỉnh tinh gọn thông số Bảo vật trong biên độ cứng đã công bố (Công luôn thuộc `12%–20%`, Thủ luôn tối đa `-35%` 1 lần/trận); **không bao giờ thay đổi Ma trận Khắc hệ 18×18 hay Base Stats gốc của 181 Pokémon** để giữ chuẩn nguyên tác xuyên suốt vòng đời trò chơi.")
    add("")

    return "\n".join(lines)


def main() -> None:
    content = build_document()
    OUT_FILE.write_text(content, encoding="utf-8")
    print(f"Successfully generated: {OUT_FILE}")
    print(f"Lines: {len(content.splitlines())}, Characters: {len(content)}, Bytes: {len(content.encode('utf-8'))}")


if __name__ == "__main__":
    main()
