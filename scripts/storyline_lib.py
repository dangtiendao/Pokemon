"""Core canonical data loader, Markdown table renderer, and validator for 01_storyline_canon.md."""

from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

DATA_DIR = Path(r"e:\Project\Pokemon\docs\plan\data")

TYPES_ORDER = [
    "normal", "fire", "water", "grass", "electric", "ice",
    "fighting", "poison", "ground", "flying", "psychic", "bug",
    "rock", "ghost", "dragon", "dark", "steel", "fairy",
]

TYPE_VI: dict[str, str] = {
    "normal": "Thường",
    "fire": "Lửa",
    "water": "Nước",
    "grass": "Cỏ",
    "electric": "Điện",
    "ice": "Băng",
    "fighting": "Giác Đấu",
    "poison": "Độc",
    "ground": "Đất",
    "flying": "Bay",
    "psychic": "Tâm Linh",
    "bug": "Bọ",
    "rock": "Đá",
    "ghost": "Ma",
    "dragon": "Rồng",
    "dark": "Bóng Tối",
    "steel": "Thép",
    "fairy": "Tiên",
}

CATEGORY_VI: dict[str, str] = {
    "physical": "Physical (Vật lý)",
    "special": "Special (Đặc biệt)",
    "status": "Status (Trạng thái)",
}

DISPLAY_NAME_OVERRIDES: dict[str, str] = {
    "nidoran-f": "Nidoran♀",
    "nidoran-m": "Nidoran♂",
    "farfetchd": "Farfetch'd",
    "mr-mime": "Mr. Mime",
    "porygon-z": "Porygon-Z",
    "mimikyu-disguised": "Mimikyu",
}

ABILITY_VI: dict[str, str] = {
    "overgrow": "Tăng 1.5× sát thương chiêu Grass khi HP ≤ 1/3",
    "chlorophyll": "Nhân đôi SPD dưới trời Nắng gắt (Harsh Sunlight)",
    "blaze": "Tăng 1.5× sát thương chiêu Fire khi HP ≤ 1/3",
    "solar-power": "Tăng 1.5× SpA dưới Nắng gắt nhưng mất 1/8 HP tối đa mỗi lượt",
    "torrent": "Tăng 1.5× sát thương chiêu Water khi HP ≤ 1/3",
    "rain-dish": "Hồi 1/16 HP tối đa mỗi lượt dưới trời Mưa (Rain)",
    "keen-eye": "Ngăn bị giảm Độ chính xác (Accuracy)",
    "tangled-feet": "Nhân đôi Né tránh khi đang bị Hỗn loạn (Confusion)",
    "big-pecks": "Ngăn bị giảm chỉ số DEF",
    "run-away": "Đảm bảo chạy thoát 100% khỏi Pokémon hoang dã",
    "guts": "Tăng 1.5× ATK khi dính trạng thái bất lợi chính",
    "hustle": "Tăng 1.5× sát thương Vật lý nhưng giảm Độ chính xác còn 0.8×",
    "synchronize": "Truyền ngược Bỏng, Tê liệt hoặc Trúng độc sang kẻ gây ra",
    "inner-focus": "Miễn nhiễm choáng (Flinch)",
    "magic-guard": "Miễn nhiễm mọi sát thương gián tiếp ngoài đòn đánh",
    "intimidate": "Giảm 1 bậc ATK của đối thủ khi ra sân",
    "moxie": "Tăng 1 bậc ATK mỗi khi hạ gục một Pokémon đối phương",
    "flash-fire": "Miễn nhiễm chiêu Fire; sau khi chặn được, chiêu Fire của bản thân gây 1.5× sát thương",
    "justified": "Tăng 1 bậc ATK khi chịu sát thương từ chiêu Dark",
    "harvest": "50% cơ hội phục hồi quả Berry đã dùng sau mỗi lượt",
    "lightning-rod": "Hút và miễn nhiễm chiêu Electric đơn mục tiêu, đồng thời tăng 1 bậc SpA",
    "rock-head": "Miễn nhiễm sát thương phản đòn (Recoil)",
    "reckless": "Tăng 1.2× sức mạnh các chiêu có sát thương phản đòn",
    "sturdy": "Sống sót với 1 HP nếu bị đánh gục từ lúc đầy HP; miễn nhiễm đòn OHKO",
    "sand-veil": "Tăng 1.25× Né tránh trong Bão cát và miễn nhiễm sát thương Bão cát",
    "weak-armor": "Khi trúng đòn Vật lý, giảm 1 bậc DEF và tăng 1 bậc SPD",
    "illuminate": "Tăng gấp đôi tỷ lệ chạm trán Pokémon hoang dã",
    "natural-cure": "Tự động giải mọi trạng thái bất lợi khi đổi về Poké Ball",
    "analytic": "Tăng 1.3× sức mạnh chiêu nếu hành động sau đối thủ",
    "soundproof": "Miễn nhiễm các chiêu thức dạng âm thanh",
    "static": "30% cơ hội gây Tê liệt (Paralysis) khi đối thủ tấn công tiếp xúc",
    "aftermath": "Gây sát thương bằng 1/4 HP tối đa lên kẻ hạ gục mình bằng đòn tiếp xúc",
    "gluttony": "Ăn sớm Berry kích hoạt theo HP khi HP giảm xuống dưới 1/2",
    "leaf-guard": "Miễn nhiễm trạng thái bất lợi chính dưới Nắng gắt",
    "regenerator": "Hồi 1/3 HP tối đa mỗi khi đổi ra khỏi sân",
    "effect-spore": "30% cơ hội gây Tê liệt, Trúng độc hoặc Ngủ khi đối thủ đánh tiếp xúc",
    "levitate": "Lơ lửng, miễn nhiễm hoàn toàn các chiêu hệ Ground",
    "neutralizing-gas": "Vô hiệu hóa nội tại của toàn bộ Pokémon trên sân",
    "stench": "10% cơ hội khiến mục tiêu bị Choáng (Flinch) mỗi đòn đánh",
    "sticky-hold": "Ngăn vật phẩm cầm tay bị cướp hoặc đánh rơi",
    "poison-touch": "30% cơ hội gây Trúng độc khi tung đòn tiếp xúc",
    "filter": "Giảm 1/4 sát thương nhận vào từ các chiêu khắc hệ (Super-Effective)",
    "technician": "Tăng 1.5× sức mạnh các chiêu có Power cơ bản ≤ 60",
    "shield-dust": "Ngăn hoàn toàn hiệu ứng phụ từ chiêu đánh của đối thủ",
    "tinted-lens": "Nhân đôi sát thương khi dùng chiêu bị kháng (Not Very Effective)",
    "wonder-skin": "Giảm độ chính xác cơ bản của chiêu Status nhắm vào bản thân xuống 50%",
    "flame-body": "30% cơ hội gây Bỏng (Burn) khi đối thủ tấn công tiếp xúc",
    "arena-trap": "Khóa đối thủ trên mặt đất không thể chạy hoặc đổi về (trừ hệ Flying / Levitate)",
    "sand-force": "Tăng 1.3× sức mạnh chiêu Rock, Ground, Steel trong Bão cát; miễn nhiễm sát thương Bão cát",
    "poison-point": "30% cơ hội gây Trúng độc khi đối thủ đánh tiếp xúc",
    "rivalry": "Gây 1.25× sát thương với cùng giới tính nhưng giảm còn 0.75× với khác giới",
    "sheer-force": "Tăng 1.3× sức mạnh chiêu có hiệu ứng phụ nhưng bỏ hiệu ứng phụ đó",
    "early-bird": "Giảm một nửa thời gian bị Ngủ (Sleep)",
    "scrappy": "Cho phép chiêu Normal và Fighting đánh trúng Pokémon hệ Ghost",
    "limber": "Miễn nhiễm trạng thái Tê liệt (Paralysis)",
    "unnerve": "Ngăn Pokémon đối thủ ăn Berry đang cầm",
    "infiltrator": "Xuyên qua tường bảo vệ Light Screen, Reflect và Safeguard",
    "shed-skin": "33% cơ hội tự giải trạng thái bất lợi sau mỗi lượt",
    "magnet-pull": "Khóa Pokémon hệ Steel của đối thủ không thể chạy hoặc đổi về",
    "vital-spirit": "Miễn nhiễm trạng thái Ngủ (Sleep)",
    "swarm": "Tăng 1.5× sát thương chiêu Bug khi HP ≤ 1/3",
    "steadfast": "Tăng 1 bậc SPD mỗi khi bị Choáng (Flinch)",
    "light-metal": "Giảm một nửa trọng lượng cơ thể",
    "sand-stream": "Triệu hồi Bão cát ngay khi bước vào sân đấu",
    "thick-fat": "Giảm một nửa sát thương nhận từ chiêu Fire và Ice",
    "hydration": "Tự giải trạng thái bất lợi sau mỗi lượt dưới trời Mưa",
    "ice-body": "Hồi 1/16 HP tối đa mỗi lượt trong Mưa đá (Hail) và miễn nhiễm sát thương Hail",
    "shell-armor": "Miễn nhiễm đòn Chí mạng (Critical Hit)",
    "skill-link": "Các chiêu đánh 2–5 lần luôn đạt tối đa số đòn đánh",
    "overcoat": "Miễn nhiễm sát thương từ thời tiết (Sandstorm/Hail)",
    "oblivious": "Miễn nhiễm trạng thái Si mê (Infatuation)",
    "own-tempo": "Miễn nhiễm trạng thái Hỗn loạn (Confusion)",
    "forewarn": "Lộ diện chiêu thức mạnh nhất của đối thủ khi ra sân",
    "dry-skin": "Hấp thụ chiêu Water hồi 1/4 HP, hồi 1/8 HP khi Mưa; chịu 1.25× từ Fire và mất 1/8 HP khi Nắng",
    "water-absorb": "Hấp thụ chiêu Water và hồi 1/4 HP tối đa",
    "iron-fist": "Tăng 1.2× sức mạnh các chiêu dạng đấm (Punch)",
    "unburden": "Nhân đôi SPD sau khi tiêu thụ hoặc mất vật phẩm cầm tay",
    "no-guard": "Mọi đòn đánh từ bản thân và nhắm vào bản thân đều đánh trúng 100%",
    "cursed-body": "30% cơ hội vô hiệu hóa (Disable) chiêu thức vừa đánh trúng mình",
    "marvel-scale": "Tăng 1.5× DEF khi dính trạng thái bất lợi chính",
    "pressure": "Làm đối thủ tốn thêm 1 PP mỗi khi tung chiêu nhắm vào bản thân",
    "multiscale": "Giảm một nửa sát thương nhận vào khi đang đầy 100% HP",
    "battle-armor": "Miễn nhiễm đòn Chí mạng (Critical Hit)",
    "immunity": "Miễn nhiễm trạng thái Trúng độc (Poison/Toxic)",
    "cute-charm": "30% cơ hội gây Si mê (Infatuation) khi đối thủ đánh tiếp xúc",
    "friend-guard": "Giảm sát thương đồng đội nhận vào xuống 0.75× trong Đấu Đôi/Co-op",
    "swift-swim": "Nhân đôi SPD dưới trời Mưa (Rain)",
    "adaptability": "Tăng hệ số STAB cùng hệ từ 1.5× lên 2.0×",
    "anticipation": "Cảnh báo khi đối thủ sở hữu chiêu khắc hệ, tự nổ hoặc OHKO",
    "volt-absorb": "Hấp thụ chiêu Electric và hồi 1/4 HP tối đa",
    "quick-feet": "Tăng 1.5× SPD khi dính trạng thái bất lợi chính",
    "magic-bounce": "Phản ngược hầu hết các chiêu Status về phía kẻ thi triển",
    "snow-cloak": "Tăng 1.25× Né tránh trong Mưa đá (Hail) và miễn nhiễm sát thương Hail",
    "insomnia": "Miễn nhiễm trạng thái Ngủ (Sleep)",
    "clear-body": "Ngăn mọi hiệu ứng làm giảm chỉ số từ đối thủ",
    "sniper": "Tăng hệ số đòn Chí mạng lên gấp 3× thay vì 2×",
    "damp": "Vô hiệu hóa Self-Destruct, Explosion và Aftermath trên sân",
    "healer": "30% cơ hội giải trạng thái bất lợi cho đồng đội cạnh bên sau mỗi lượt",
    "serene-grace": "Nhân đôi tỷ lệ kích hoạt hiệu ứng phụ của chiêu thức",
    "solid-rock": "Giảm 1/4 sát thương nhận vào từ các chiêu khắc hệ",
    "motor-drive": "Hấp thụ chiêu Electric để tăng 1 bậc SPD",
    "trace": "Sao chép nội tại của đối thủ khi ra sân",
    "download": "Tăng 1 bậc ATK hoặc SpA tùy theo DEF hay SpD yếu hơn của đối thủ",
    "pixilate": "Chuyển chiêu Normal thành hệ Fairy và tăng 1.3× sức mạnh",
    "sharpness": "Tăng sức mạnh các chiêu dạng chém cắt (Slicing)",
    "defiant": "Tăng 2 bậc ATK mỗi khi bị đối thủ làm giảm chỉ số",
    "sand-rush": "Nhân đôi SPD trong Bão cát và miễn nhiễm sát thương Bão cát",
    "cloud-nine": "Vô hiệu hóa mọi tác dụng của thời tiết trên sân đấu",
    "drought": "Triệu hồi Nắng gắt (Harsh Sunlight) ngay khi ra sân",
    "drizzle": "Triệu hồi Mưa rào (Rain) ngay khi ra sân",
    "water-veil": "Miễn nhiễm trạng thái Bỏng (Burn)",
    "unaware": "Bỏ qua các bậc tăng/giảm chỉ số của đối thủ khi tính sát thương",
    "competitive": "Tăng 2 bậc SpA mỗi khi bị đối thủ làm giảm chỉ số",
    "frisk": "Phát hiện vật phẩm cầm tay của đối thủ khi ra sân",
    "pickup": "Có thể nhặt vật phẩm tiêu hao hoặc vật phẩm sau trận đấu",
    "compound-eyes": "Tăng 1.3× Độ chính xác của mọi chiêu thức",
    "mold-breaker": "Bỏ qua nội tại phòng ngự của mục tiêu khi tấn công",
}


class CanonicalDB:
    def __init__(self) -> None:
        raw_types = json.loads((DATA_DIR / "types_18.json").read_text(encoding="utf-8"))
        self.types: dict[str, Any] = raw_types["types"]
        self.matrix: dict[str, dict[str, float]] = raw_types["matrix_18x18"]

        raw_pokemon = json.loads((DATA_DIR / "pokemon_roster.json").read_text(encoding="utf-8"))
        self.pokemon_list: list[dict[str, Any]] = raw_pokemon
        self.pokemon: dict[str, dict[str, Any]] = {p["name"]: p for p in raw_pokemon}
        self.pokemon_by_id: dict[int, dict[str, Any]] = {p["id"]: p for p in raw_pokemon}

        raw_moves = json.loads((DATA_DIR / "moves_database.json").read_text(encoding="utf-8"))
        self.moves_list: list[dict[str, Any]] = raw_moves
        self.moves: dict[str, dict[str, Any]] = {m["name"]: m for m in raw_moves}

        raw_abilities = json.loads((DATA_DIR / "abilities_database.json").read_text(encoding="utf-8"))
        self.abilities_list: list[dict[str, Any]] = raw_abilities
        self.abilities: dict[str, dict[str, Any]] = {a["name"]: a for a in raw_abilities}

        self.audit_pokemon_used: set[str] = set()
        self.audit_moves_used: set[str] = set()
        self.audit_abilities_used: set[str] = set()
        self.battle_count: int = 0

    def p_name(self, key: str) -> str:
        p = self.pokemon[key]
        return DISPLAY_NAME_OVERRIDES.get(key, p["display_name"])

    def fmt_type(self, t: str, with_vi: bool = True) -> str:
        assert t in self.types, f"Unknown type: {t}"
        en = t.capitalize()
        return f"{en} ({TYPE_VI[t]})" if with_vi else en

    def fmt_types(self, types: list[str], with_vi: bool = False) -> str:
        return " / ".join(self.fmt_type(t, with_vi=with_vi) for t in types)

    def fmt_ability(self, key: str) -> str:
        assert key in self.abilities, f"Unknown ability: {key}"
        self.audit_abilities_used.add(key)
        return self.abilities[key]["display_name"]

    def ability_desc_vi(self, key: str) -> str:
        assert key in self.abilities, f"Unknown ability: {key}"
        self.audit_abilities_used.add(key)
        return ABILITY_VI.get(key, self.abilities[key]["effect_en"])

    def defensive_profile(self, def_types: list[str], ability: str | None = None) -> dict[str, list[str]]:
        buckets: dict[str, list[str]] = {"4x": [], "2x": [], "0.5x": [], "0.25x": [], "0x": []}
        for atk in TYPES_ORDER:
            mult = 1.0
            for dt in def_types:
                mult *= self.matrix[atk][dt]
            # Ability immunity/resistance notes handled separately; keep pure type matrix accurate!
            if mult == 0.0:
                buckets["0x"].append(atk)
            elif mult == 4.0:
                buckets["4x"].append(atk)
            elif mult == 2.0:
                buckets["2x"].append(atk)
            elif mult == 0.5:
                buckets["0.5x"].append(atk)
            elif mult == 0.25:
                buckets["0.25x"].append(atk)
        return buckets

    def fmt_weaknesses(self, def_types: list[str], ability: str | None = None) -> str:
        prof = self.defensive_profile(def_types, ability)
        parts: list[str] = []
        if prof["4x"]:
            parts.append("×4: " + ", ".join(t.capitalize() for t in prof["4x"]))
        if prof["2x"]:
            parts.append("×2: " + ", ".join(t.capitalize() for t in prof["2x"]))
        if ability == "levitate" and ("ground" in prof["4x"] or "ground" in prof["2x"]):
            parts.append("(Lưu ý: Levitate miễn nhiễm Ground ×0)")
        elif ability == "flash-fire" and ("fire" in prof["4x"] or "fire" in prof["2x"]):
            parts.append("(Lưu ý: Flash Fire miễn nhiễm Fire ×0)")
        elif ability == "water-absorb" and ("water" in prof["4x"] or "water" in prof["2x"]):
            parts.append("(Lưu ý: Water Absorb hấp thụ Water ×0)")
        elif ability == "thick-fat":
            parts.append("(Lưu ý: Thick Fat giảm 50% sát thương Fire & Ice)")
        elif ability == "filter":
            parts.append("(Lưu ý: Filter giảm 25% sát thương khắc hệ)")
        return "; ".join(parts) if parts else "Không có"

    def fmt_resistances(self, def_types: list[str], ability: str | None = None) -> str:
        prof = self.defensive_profile(def_types, ability)
        parts: list[str] = []
        if prof["0x"]:
            parts.append("×0: " + ", ".join(t.capitalize() for t in prof["0x"]))
        if prof["0.25x"]:
            parts.append("×0.25: " + ", ".join(t.capitalize() for t in prof["0.25x"]))
        if prof["0.5x"]:
            parts.append("×0.5: " + ", ".join(t.capitalize() for t in prof["0.5x"]))
        return "; ".join(parts) if parts else "Không có"

    def fmt_move_inline(self, move_key: str) -> str:
        assert move_key in self.moves, f"Unknown move: {move_key}"
        self.audit_moves_used.add(move_key)
        mv = self.moves[move_key]
        pw = str(mv["power"]) if mv["power"] is not None else "—"
        ac = f"{mv['accuracy']}%" if mv["accuracy"] is not None else "—"
        cat = mv["category"].capitalize()
        return f"**{mv['display_name']}** ({mv['type'].capitalize()} / {cat}, Pow {pw}, Acc {ac}, PP {mv['pp']})"

    def render_tm_hm_table(self, items: list[tuple[str, str, str]]) -> str:
        """items: list of (code_label, move_key, how_obtained_vi)."""
        lines = [
            "| Mã | Chiêu thức | Hệ | Phân loại | Power | Accuracy | PP | Mô tả & Cách nhận |",
            "| :--- | :--- | :--- | :--- | :---: | :---: | :---: | :--- |",
        ]
        for code, move_key, note in items:
            assert move_key in self.moves, f"Unknown move: {move_key}"
            self.audit_moves_used.add(move_key)
            mv = self.moves[move_key]
            pw = str(mv["power"]) if mv["power"] is not None else "—"
            ac = f"{mv['accuracy']}%" if mv["accuracy"] is not None else "Luôn trúng"
            lines.append(
                f"| **{code}** | **{mv['display_name']}** | {self.fmt_type(mv['type'])} "
                f"| {CATEGORY_VI[mv['category']]} | {pw} | {ac} | {mv['pp']} | {note} |"
            )
        return "\n".join(lines)

    def render_pokemon_table(
        self,
        entries: list[tuple[str, str]],
        extra_col_header: str = "Vai trò & Ghi chú",
    ) -> str:
        """entries: list of (pokemon_key, note_vi)."""
        lines = [
            f"| #ID | Pokémon | Hệ | HP | ATK | DEF | SpA | SpD | SPD | BST | Nội tại (Thường / Ẩn) | {extra_col_header} |",
            "| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- | :--- |",
        ]
        for key, note in entries:
            assert key in self.pokemon, f"Unknown pokemon: {key}"
            self.audit_pokemon_used.add(key)
            p = self.pokemon[key]
            s = p["base_stats"]
            ab_parts = []
            for ab in p["abilities"]:
                self.audit_abilities_used.add(ab["name"])
                dn = self.abilities[ab["name"]]["display_name"]
                ab_parts.append(f"{dn} (HA)" if ab["is_hidden"] else dn)
            lines.append(
                f"| #{p['id']:03d} | **{self.p_name(key)}** | {self.fmt_types(p['types'])} "
                f"| {s['hp']} | {s['atk']} | {s['def']} | {s['spa']} | {s['spd']} | {s['spe']} | **{s['bst']}** "
                f"| {', '.join(ab_parts)} | {note} |"
            )
        return "\n".join(lines)

    def render_battle_block(
        self,
        title: str,
        roster: list[dict[str, Any]],
        tactics_vi: str,
        reward_vi: str | None = None,
    ) -> str:
        """Render a complete, 100% JSON-verified trainer/boss encounter block.

        Each roster item dict:
          - key: pokemon name in pokemon_roster.json
          - lv: int level
          - ability: ability name (must be one of pokemon's canonical abilities)
          - item: held item str (or "Không có")
          - moves: list of 2..4 move keys in moves_database.json
          - role: concise tactical role note in Vietnamese
        """
        self.battle_count += 1
        out: list[str] = [f"#### {title}", ""]

        # Table 1: Team stats, typing, abilities, defensive profile
        out.append("| STT | #ID | Pokémon | Lv | Hệ | Nội tại | Vật phẩm | HP | ATK | DEF | SpA | SpD | SPD | BST | Điểm yếu Hệ |")
        out.append("| :---: | :---: | :--- | :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |")

        for idx, slot in enumerate(roster, start=1):
            key = slot["key"]
            assert key in self.pokemon, f"Unknown pokemon: {key}"
            self.audit_pokemon_used.add(key)
            p = self.pokemon[key]
            ab_key = slot["ability"]
            valid_abs = [a["name"] for a in p["abilities"]]
            assert ab_key in valid_abs, f"{key} does not have ability {ab_key} (valid: {valid_abs})"
            ab_disp = self.fmt_ability(ab_key)
            s = p["base_stats"]
            weak = self.fmt_weaknesses(p["types"], ab_key)
            item_str = slot.get("item", "Không có")
            out.append(
                f"| {idx} | #{p['id']:03d} | **{self.p_name(key)}** | Lv.{slot['lv']} "
                f"| {self.fmt_types(p['types'])} | {ab_disp} | {item_str} "
                f"| {s['hp']} | {s['atk']} | {s['def']} | {s['spa']} | {s['spd']} | {s['spe']} | **{s['bst']}** | {weak} |"
            )

        out.append("")
        out.append("**Chi tiết Bộ Chiêu Thức & Vai Trò Chiến Thuật (Chuẩn `moves_database.json`):**")
        out.append("")
        out.append("| Pokémon (Lv) | Chiêu 1 | Chiêu 2 | Chiêu 3 | Chiêu 4 | Vai trò & Cách hóa giải |")
        out.append("| :--- | :--- | :--- | :--- | :--- | :--- |")

        for slot in roster:
            key = slot["key"]
            moves = slot["moves"]
            assert 1 <= len(moves) <= 4, f"Invalid move count for {key}: {moves}"
            cells = [self.fmt_move_inline(mv) for mv in moves]
            while len(cells) < 4:
                cells.append("*(Chưa học)*")
            out.append(
                f"| **{self.p_name(key)}** (Lv.{slot['lv']}) | {cells[0]} | {cells[1]} | {cells[2]} | {cells[3]} | {slot['role']} |"
            )

        # Ability notes for unique abilities in this battle
        uniq_abs: list[str] = []
        for slot in roster:
            if slot["ability"] not in uniq_abs:
                uniq_abs.append(slot["ability"])
        ab_notes = "; ".join(f"**{self.fmt_ability(a)}**: {self.ability_desc_vi(a)}" for a in uniq_abs)
        formatted_tactics = tactics_vi.replace(" - **", "\n  - **").replace("\n- ", "\n  - ")
        out.append("")
        out.append(f"- **Hiệu ứng Nội tại trong trận:** {ab_notes}.")
        out.append(f"- **Phân tích Chiến thuật & Khắc hệ:** {formatted_tactics}")
        if reward_vi:
            out.append(f"- **Phần thưởng chiến thắng:** {reward_vi}")
        out.append("")
        return "\n".join(out)

    def render_type_chart_18(self) -> str:
        lines = [
            "| STT | Hệ (EN / VI) | Gây ×2 lên (Super Effective) | Gây ×0.5 lên (Not Very Effective) | Gây ×0 lên (Miễn nhiễm) | Chịu ×2 từ (Điểm yếu) | Kháng ×0.5 từ | Miễn nhiễm ×0 từ |",
            "| :---: | :--- | :--- | :--- | :--- | :--- | :--- | :--- |",
        ]
        for idx, t in enumerate(TYPES_ORDER, start=1):
            d = self.types[t]
            f = lambda arr: ", ".join(x.capitalize() for x in arr) if arr else "Không có"
            lines.append(
                f"| {idx} | **{self.fmt_type(t)}** | {f(d['double_damage_to'])} | {f(d['half_damage_to'])} "
                f"| {f(d['no_damage_to'])} | {f(d['double_damage_from'])} | {f(d['half_damage_from'])} | {f(d['no_damage_from'])} |"
            )
        return "\n".join(lines)

    def validate_output(self, md_text: str) -> list[str]:
        errors: list[str] = []
        # 1. Check forbidden truncation patterns
        forbidden_patterns = [
            (r"\.\.\.", "Found ellipsis '...'"),
            (r"…", "Found Unicode ellipsis '…'"),
            (r"\bv\.v\.", "Found 'v.v.'"),
            (r"\bTBD\b", "Found 'TBD'"),
            (r"\bTODO\b", "Found 'TODO'"),
            (r"tương tự cho các", "Found 'tương tự cho các'"),
            (r"các con còn lại", "Found 'các con còn lại'"),
        ]
        for pat, msg in forbidden_patterns:
            matches = list(re.finditer(pat, md_text, flags=re.IGNORECASE))
            if matches:
                sample = md_text[max(0, matches[0].start() - 40) : matches[0].end() + 40].replace("\n", " ")
                errors.append(f"{msg} ({len(matches)}x), sample: {sample!r}")

        # 2. Verify every Pokémon stat row in generated markdown matches JSON
        row_re = re.compile(
            r"\|\s*#(\d{3})\s*\|\s*\*\*([^*]+)\*\*\s*\|\s*(?:Lv\.\d+\s*\|\s*)?([^|]+)\|"
        )
        # Verify stat tables with exact 7-stat sequences
        stat_row_re = re.compile(
            r"#(\d{3})\s*\|\s*\*\*([^*]+)\*\*[^|]*\|(?:\s*Lv\.\d+\s*\|)?\s*([^|]+)\|(?:[^|]*\|){0,2}\s*(\d+)\s*\|\s*(\d+)\s*\|\s*(\d+)\s*\|\s*(\d+)\s*\|\s*(\d+)\s*\|\s*(\d+)\s*\|\s*\*\*(\d+)\*\*"
        )
        checked_stat_rows = 0
        for m in stat_row_re.finditer(md_text):
            pid = int(m.group(1))
            if pid not in self.pokemon_by_id:
                errors.append(f"Unknown Pokemon ID #{pid:03d}")
                continue
            p = self.pokemon_by_id[pid]
            s = p["base_stats"]
            vals = [int(m.group(i)) for i in range(4, 11)]
            expected = [s["hp"], s["atk"], s["def"], s["spa"], s["spd"], s["spe"], s["bst"]]
            if vals != expected:
                errors.append(f"Stat mismatch for #{pid:03d} {p['display_name']}: got {vals}, expected {expected}")
            checked_stat_rows += 1

        if checked_stat_rows < 80:
            errors.append(f"Too few verified Pokemon stat rows ({checked_stat_rows}); expected >= 80")

        # 3. Verify every inline move signature matches moves_database.json
        move_sig_re = re.compile(
            r"\*\*([A-Za-z0-9' -]+)\*\*\s*\(([A-Za-z]+)\s*/\s*(Physical|Special|Status),\s*Pow\s*(\d+|—),\s*Acc\s*(\d+%|—),\s*PP\s*(\d+)\)"
        )
        by_disp = {mv["display_name"]: mv for mv in self.moves_list}
        checked_moves = 0
        for m in move_sig_re.finditer(md_text):
            disp, typ, cat, pw, ac, pp = m.groups()
            if disp not in by_disp:
                errors.append(f"Move display name not in moves_database.json: {disp}")
                continue
            mv = by_disp[disp]
            exp_pw = str(mv["power"]) if mv["power"] is not None else "—"
            exp_ac = f"{mv['accuracy']}%" if mv["accuracy"] is not None else "—"
            if (
                mv["type"].lower() != typ.lower()
                or mv["category"].lower() != cat.lower()
                or exp_pw != pw
                or exp_ac != ac
                or str(mv["pp"]) != pp
            ):
                errors.append(f"Move mismatch for {disp}: got ({typ},{cat},{pw},{ac},{pp})")
            checked_moves += 1

        if checked_moves < 200:
            errors.append(f"Too few verified Move signatures ({checked_moves}); expected >= 200")

        return errors
