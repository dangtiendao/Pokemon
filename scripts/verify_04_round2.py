# -*- coding: utf-8 -*-
"""
Comprehensive QA & Data Integrity Verifier for 04_pokedex_001_060.md (Round 2).
Cross-checks:
  1) 100% JSON accuracy (pokemon_roster.json, moves_database.json, types_18.json)
     including Summary Table, Base Stats, Capture Rate, Defensive Type Matrix,
     Level-up Move Tables, and TM/Tutor/Egg/BFS Move Bullets.
  2) 100% TM code synchronization with the 83 official TM codes (60 Core + 23 Extended,
     TM01–TM114) required by Round-2 Fix Instruction #1 & Module 05.
  3) All 8 Round-2 QA fix groups (zero regressions, zero stale line references,
     zero placeholders).
"""
import json
import pathlib
import re
import sys

BASE = pathlib.Path(r"e:\Project\Pokemon\docs\plan")
DOC04 = BASE / "04_pokedex_001_060.md"

# Complete 83-TM canonical dictionary (60 Core + 23 Extended, TM01–TM114)
# from 07 Mục 2.1 & 2.3 (baseline audited for Round 2) & 05_pokedex_061_120.md
CANON_83_TMS = {
    # 60 Core TMs (Mục 2.1)
    "TM39": "Rock Tomb",
    "TM03": "Water Pulse",
    "TM34": "Shock Wave",
    "TM19": "Giga Drain",
    "TM36": "Sludge Bomb",
    "TM06": "Toxic",
    "TM04": "Calm Mind",
    "TM38": "Fire Blast",
    "TM26": "Earthquake",
    "TM17": "Protect",
    "TM90": "Substitute",
    "TM16": "Light Screen",
    "TM33": "Reflect",
    "TM11": "Sunny Day",
    "TM18": "Rain Dance",
    "TM37": "Sandstorm",
    "TM07B": "Snowscape",
    "TM73": "Thunder Wave",
    "TM61": "Will O Wisp",
    "TM24": "Thunderbolt",
    "TM13": "Ice Beam",
    "TM35": "Flamethrower",
    "TM53": "Energy Ball",
    "TM99": "Dazzling Gleam",
    "TM54": "False Swipe",
    "TM09": "Bullet Seed",
    "TM28": "Dig",
    "TM31": "Brick Break",
    "TM12": "Taunt",
    "TM46": "Knock Off",
    "TM30": "Shadow Ball",
    "TM40": "Aerial Ace",
    "TM60": "Drain Punch",
    "TM76": "Stealth Rock",
    "TM50": "Overheat",
    "TM02": "Dragon Claw",
    "TM92": "Trick Room",
    "TM91": "Flash Cannon",
    "TM80": "Rock Slide",
    "TM29": "Psychic",
    "TM89": "U Turn",
    "TM97": "Dark Pulse",
    "TM81": "X Scissor",
    "TM105": "Close Combat",
    "TM106": "Freeze Dry",
    "TM107": "Heat Wave",
    "TM72": "Volt Switch",
    "TM55": "Scald",
    "TM59": "Dragon Pulse",
    "TM95": "Play Rough",
    "TM63": "Nasty Plot",
    "TM74": "Iron Head",
    "TM110": "Earth Power",
    "TM111": "Moonblast",
    "TM112": "Brave Bird",
    "TM34B": "Sludge Wave",
    "TM113": "Draco Meteor",
    "TM75": "Swords Dance",
    "TM88": "Body Press",
    "TM77": "Hex",
    # 23 Extended TMs (Mục 2.3)
    "TM01": "Mega Punch",
    "TM07": "Hail",
    "TM08": "Bulk Up",
    "TM08B": "Body Slam",
    "TM14": "Blizzard",
    "TM15": "Hyper Beam",
    "TM22": "Solar Beam",
    "TM23": "Dragon Tail",
    "TM25": "Thunder",
    "TM26B": "Stomping Tantrum",
    "TM52": "Focus Blast",
    "TM70": "Aurora Veil",
    "TM71": "Stone Edge",
    "TM78": "Bulldoze",
    "TM79": "Frost Breath",
    "TM94": "Liquidation",
    "TM96": "Aura Sphere",
    "TM98": "Waterfall",
    "TM100": "Metronome",
    "TM102": "Soft Boiled",
    "TM108": "Meteor Mash",
    "TM109": "Outrage",
    "TM114": "Hurricane",
}
assert len(CANON_83_TMS) == 83
TM_BY_MOVE = {v: k for k, v in CANON_83_TMS.items()}


def main() -> None:
    errors = []
    text = DOC04.read_text(encoding="utf-8")
    lines = text.splitlines()

    roster = json.loads((BASE / "data/pokemon_roster.json").read_text(encoding="utf-8"))
    moves_db = json.loads((BASE / "data/moves_database.json").read_text(encoding="utf-8"))
    types_data = json.loads((BASE / "data/types_18.json").read_text(encoding="utf-8"))
    matrix = types_data["matrix_18x18"]
    type_list = types_data["types"]

    roster_60 = {p["id"]: p for p in roster if 1 <= p["id"] <= 60}
    assert len(roster_60) == 60
    moves_by_display = {m["display_name"]: m for m in moves_db}
    cat_map = {"physical": "Vật lý", "special": "Đặc biệt", "status": "Trạng thái"}

    # --- CHECK 1: Summary Table (Section 2) ---
    summary_rows = {}
    for l in lines:
        m = re.match(
            r"^\|\s*#(\d{3})\s*\|\s*([^|]+)\|\s*([^|]+)\|\s*([^|]+)\|\s*(\d+)\s*\|\s*(\d+)\s*\|\s*(\d+)\s*\|\s*(\d+)\s*\|\s*(\d+)\s*\|\s*(\d+)\s*\|\s*\*\*(\d+)\*\*\s*\|\s*(\d+)\s*\|\s*([^|]+)\|",
            l,
        )
        if m:
            pid = int(m.group(1))
            summary_rows[pid] = m.groups()
    if sorted(summary_rows.keys()) != list(range(1, 61)):
        errors.append(f"Summary table missing IDs: got {len(summary_rows)}")
    else:
        for pid, p in sorted(roster_60.items()):
            g = summary_rows[pid]
            st = p["base_stats"]
            got = [int(g[4]), int(g[5]), int(g[6]), int(g[7]), int(g[8]), int(g[9]), int(g[10]), int(g[11])]
            exp = [st["hp"], st["atk"], st["def"], st["spa"], st["spd"], st["spe"], st["bst"], p["capture_rate"]]
            if got != exp:
                errors.append(f"Summary row #{pid:03d} mismatch: got {got}, exp {exp}")

    # --- CHECK 2: All 60 Pokémon detailed profiles ---
    sections = re.split(r"(?m)^(?=### #\d{3}\b)", text)
    profile_sections = {}
    for sec in sections[1:]:
        m = re.match(r"^### #(\d{3})\s+(.+)", sec)
        if m:
            pid = int(m.group(1))
            if "\n## 4." in sec:
                sec = sec.split("\n## 4.")[0]
            profile_sections[pid] = sec

    if sorted(profile_sections.keys()) != list(range(1, 61)):
        errors.append(f"Expected 60 profiles #001..#060, got {len(profile_sections)}")

    lu_rows_checked = 0
    bullet_moves_checked = 0
    tm_bullets_checked = 0

    for pid, p in sorted(roster_60.items()):
        sec = profile_sections[pid]
        stats = p["base_stats"]
        bst = stats["bst"]
        expected_stat_row = f"| {stats['hp']} | {stats['atk']} | {stats['def']} | {stats['spa']} | {stats['spd']} | {stats['spe']} | **{bst}** |"
        if expected_stat_row not in sec:
            errors.append(f"#{pid:03d} Base stats row mismatch: expected {expected_stat_row}")
        if f"**Tỷ lệ bắt**: `{p['capture_rate']}`" not in sec:
            errors.append(f"#{pid:03d} Capture rate mismatch: expected {p['capture_rate']}")

        # Verify defensive type matchups from matrix_18x18
        def_types = [t.lower() for t in p["types"]]
        eff = {}
        for atk in type_list:
            mult = 1.0
            for dt in def_types:
                mult *= matrix[atk][dt]
            eff[atk.capitalize()] = mult
        exp_4x = [t for t, v in eff.items() if v == 4.0]
        exp_2x = [t for t, v in eff.items() if v == 2.0]
        exp_05x = [t for t, v in eff.items() if v == 0.5]
        exp_025x = [t for t, v in eff.items() if v == 0.25]
        exp_0x = [t for t, v in eff.items() if v == 0.0]

        matchup_line = next((l for l in sec.splitlines() if l.startswith("- **Khắc hệ phòng thủ")), "")
        for label, exp_list in [
            ("Cực yếu (×4)", exp_4x),
            ("Yếu (×2)", exp_2x),
            ("Kháng (×0.5)", exp_05x),
            ("Kháng mạnh (×0.25)", exp_025x),
            ("Miễn nhiễm (×0)", exp_0x),
        ]:
            if exp_list:
                seg = re.search(rf"\*\*{re.escape(label)}\*\*:\s*([^|]+)", matchup_line)
                if not seg:
                    errors.append(f"#{pid:03d} Missing matchup group {label}: expected {exp_list}")
                else:
                    got_types = [x.strip() for x in seg.group(1).split(",") if x.strip()]
                    if set(got_types) != set(exp_list):
                        errors.append(f"#{pid:03d} Matchup {label} mismatch: got {got_types} vs exp {exp_list}")

        # Verify level-up table rows vs moves_database.json
        for l in sec.splitlines():
            lm = re.match(
                r"^\|\s*(?:Lv\.\d+(?: \(Đặc trưng\))?|Tiến hóa \(Lv\.0\))\s*\|\s*\*\*([^*]+)\*\*\s*\|\s*([^|]+)\|\s*([^|]+)\|\s*([^|]+)\|\s*([^|]+)\|\s*(\d+)\s*\|",
                l,
            )
            if lm:
                lu_rows_checked += 1
                mv_name, mv_type, mv_cat, mv_pow, mv_acc, mv_pp = [x.strip() for x in lm.groups()]
                if mv_name not in moves_by_display:
                    errors.append(f"#{pid:03d} LU move '{mv_name}' not in moves_database.json")
                else:
                    md = moves_by_display[mv_name]
                    if md["type"].lower() != mv_type.lower():
                        errors.append(f"#{pid:03d} LU {mv_name} type mismatch: {mv_type} vs {md['type']}")
                    if cat_map[md["category"]] != mv_cat:
                        errors.append(f"#{pid:03d} LU {mv_name} cat mismatch: {mv_cat} vs {md['category']}")
                    if md["power"] is None:
                        if mv_pow not in ("—", "Biến thiên/Cố định"):
                            errors.append(f"#{pid:03d} LU {mv_name} power mismatch: {mv_pow} vs None")
                    elif str(md["power"]) != mv_pow:
                        errors.append(f"#{pid:03d} LU {mv_name} power mismatch: {mv_pow} vs {md['power']}")
                    if md["accuracy"] is None:
                        if mv_acc not in ("—", "Tất trúng"):
                            errors.append(f"#{pid:03d} LU {mv_name} acc mismatch: {mv_acc} vs None")
                    elif f"{md['accuracy']}%" != mv_acc:
                        errors.append(f"#{pid:03d} LU {mv_name} acc mismatch: {mv_acc} vs {md['accuracy']}%")
                    if int(mv_pp) != md["pp"]:
                        errors.append(f"#{pid:03d} LU {mv_name} pp mismatch: {mv_pp} vs {md['pp']}")

        # Verify TM / Tutor / Egg / BFS bullets
        tm_block = sec.split("*TM / Chiêu bổ sung khuyến nghị*:")[1].split("*Bảo vật Chiến đấu")[0]
        structured_bullets = 0
        for bl in tm_block.splitlines():
            bm = re.match(
                r"^    - \*\*\[([^\]]+)\] ([^*]+)\*\* \(`([^`]+)` \| ([^|]+) \| Sức mạnh: `([^`]+)` \| Chính xác: `([^`]+)` \| PP: `(\d+)`\):",
                bl,
            )
            if bm:
                structured_bullets += 1
                bullet_moves_checked += 1
                tag, mv_name, mv_type, mv_cat, mv_pow, mv_acc, mv_pp = [x.strip() for x in bm.groups()]
                if mv_name not in moves_by_display:
                    errors.append(f"#{pid:03d} Bullet move '{mv_name}' not in moves_database.json")
                else:
                    md = moves_by_display[mv_name]
                    if md["type"].lower() != mv_type.lower():
                        errors.append(f"#{pid:03d} Bullet {mv_name} type mismatch")
                    if cat_map[md["category"]] != mv_cat:
                        errors.append(f"#{pid:03d} Bullet {mv_name} cat mismatch")
                    exp_pow = "—" if md["power"] is None else str(md["power"])
                    if mv_pow != exp_pow:
                        errors.append(f"#{pid:03d} Bullet {mv_name} power mismatch: {mv_pow} vs {exp_pow}")
                    if md["accuracy"] is None:
                        if mv_acc not in ("—", "Tất trúng"):
                            errors.append(f"#{pid:03d} Bullet {mv_name} acc mismatch: {mv_acc} vs None")
                    elif f"{md['accuracy']}%" != mv_acc:
                        errors.append(f"#{pid:03d} Bullet {mv_name} acc mismatch: {mv_acc} vs {md['accuracy']}%")
                    if int(mv_pp) != md["pp"]:
                        errors.append(f"#{pid:03d} Bullet {mv_name} pp mismatch")

                if re.match(r"^TM[0-9A-Z]+$", tag):
                    tm_bullets_checked += 1
                    if tag not in CANON_83_TMS:
                        errors.append(f"#{pid:03d} Unknown TM tag [{tag}] for {mv_name}")
                    elif CANON_83_TMS[tag] != mv_name:
                        errors.append(f"#{pid:03d} TM mismatch [{tag}] {mv_name} vs canon {tag}={CANON_83_TMS[tag]}")
                else:
                    if mv_name in TM_BY_MOVE:
                        errors.append(f"#{pid:03d} Non-TM tag [{tag}] for official TM {mv_name} (should be [{TM_BY_MOVE[mv_name]}])")
        if structured_bullets == 0:
            errors.append(f"#{pid:03d} Has no structured TM/Tutor bullet!")

    # --- CHECK 3: Verify ALL inline [TMxx] Move references anywhere in file ---
    inline_tm_checked = 0
    for i, l in enumerate(lines, 1):
        for m in re.finditer(r"\[(TM\d+[A-Z]?)\]\s+([A-Z][A-Za-z ]+?)(?=[`*.,;:\)\]]|$)", l):
            code, mv = m.group(1), m.group(2).strip()
            inline_tm_checked += 1
            if code not in CANON_83_TMS:
                errors.append(f"Line {i}: Inline unknown TM [{code}] {mv}")
            elif CANON_83_TMS[code] != mv:
                errors.append(f"Line {i}: Inline TM mismatch [{code}] {mv} vs canon [{code}] {CANON_83_TMS[code]}")

    # --- CHECK 4: Zero stale line references & forbidden strings ---
    for i, l in enumerate(lines, 1):
        if re.search(r"dòng\s+\d+", l):
            errors.append(f"Line {i}: Stale line-number reference found: {l}")
        if re.search(r"\b40 BP\b", l):
            errors.append(f"Line {i}: Forbidden/stale phrase '40 BP' found!")
        for bad in [
            "Link Cable",
            "BFS-08 Dig",
            "BFS-08 / Move Tutor",
            "Light Ball` rạn nứt",
            "Light Ball rạn nứt",
            "không trao Mega Ring",
            "hậu Elite Four lần đầu",
            "SAU KHI đánh bại Nhà Vô địch Elite Four lần đầu",
            "sau khi đánh bại Nhà Vô địch Elite Four lần đầu",
            "Raid 5 Sao Động Băng Seafoam",
            "Raid 5★ Alolan Vulpix Seafoam",
            "TBD",
            "TODO",
            "v.v.",
            "tương tự cho các con còn lại",
            "...",
        ]:
            if bad in l:
                errors.append(f"Line {i}: Forbidden/stale phrase '{bad}' found!")

    # --- CHECK 5: Positive checks for all 8 Round-2 fix groups ---
    sec4 = text.split("\n## 4. ")[1]
    positive_checks = [
        ("1. 83 TM (TM01–TM114) header & cross-ref 02 Mục 0.4", "TM01`–`TM114" in text and "02_quests_and_events.md` Mục 0.4" in text),
        ("2. Mega Ring post-Silph Co. MQ-16 (MQ-15 in 01) + MQ-24 upgrade", "MQ-16" in text and "Phôi Key Stone / Mega Ring" in text and "MQ-24" in text),
        ("3. Stable section refs (02 Mục 4.1/4.3, 06 Mục 3.2)", "02_quests_and_events.md` Mục 4.1 & Mục 4.3 `RQ-08`" in text and "02_quests_and_events.md` Mục 4.3 `RQ-02`" in text and "06_pokedex_121_181.md` Mục 3.2" in text),
        ("4. Battle Relics 150 BP / +50 BP & Item Clause Nhóm A <-> Nguyên tác", "150 BP" in text and "50 BP" in text and "150 BP" in sec4 and "RLC-FLY-02 ↔ Heavy-Duty Boots" in sec4),
        ("5. Full 8 BFS + MQ-14/MQ-17 & Dig=TM28 separation", all(k in sec4 for k in ["BFS-01 Cut", "BFS-02 Flash", "BFS-03 Rock Smash", "BFS-04 Fly", "BFS-05 Surf", "BFS-08 Dive & Whirlpool", "MQ-14", "[TM28]"])),
        ("6. Regional Forms Season 2+ Roadmap & SQ-21 Snow Adaptation Charm & MQ-03 fixed", "Roadmap Season 2+" in text and "Snow Adaptation Charm" in text and "Snow Adaptation Charm" in sec4 and "Snow Adaptation Charm" in profile_sections[37] and "Snow Adaptation Charm" in profile_sections[38]),
        ("7a. SQ-15 in #050, #051 & Sec 4.4", "SQ-15" in profile_sections[50] and "SQ-15" in profile_sections[51] and "SQ-15" in sec4),
        ("7b. SQ-16 in #021, #029, #032 & Sec 4.4", all("SQ-16" in profile_sections[x] for x in [21, 29, 32]) and "SQ-16" in sec4),
        ("7c. WE-05 in #025 & Sec 4.4", "WE-05" in profile_sections[25] and "WE-05" in sec4),
        ("7d. WE-07 in #028, #051 & Sec 4.4", "WE-07" in profile_sections[28] and "WE-07" in profile_sections[51] and "WE-07" in sec4),
        ("7e. 5 Boss Raid 5★ in profiles & Sec 4.4", all("Boss Raid 5★" in profile_sections[x] for x in [3, 6, 9, 34, 36]) and "Boss Raid 5★" in sec4),
        ("8a. Inner Focus Gen IX Intimidate in #041 & #042", "Intimidate" in profile_sections[41] and "Intimidate" in profile_sections[42]),
        ("8b. #186 Politoed Linking Cord only", "`Linking Cord + King's Rock`" in sec4),
        ("8c. #013 Weedle standardized bullet + 07 TM codes", all(k in profile_sections[13] for k in ["[TM89] U Turn", "[TM75] Swords Dance", "[TM46] Knock Off"])),
    ]
    for name, ok in positive_checks:
        if not ok:
            errors.append(f"Positive check FAILED: {name}")

    print(
        f"Verified 60/60 Pokémon (Summary + Profiles + 18x18 Matrix), "
        f"{lu_rows_checked} level-up move rows, {bullet_moves_checked} TM/Tutor/Egg/BFS bullets "
        f"({tm_bullets_checked} TM bullets, {inline_tm_checked} total inline [TMxx] Move pairs)."
    )
    print(f"Total lines in 04_pokedex_001_060.md: {len(lines)}")

    if errors:
        print(f"\nFAILED with {len(errors)} error(s):")
        for e in errors:
            print("  -", e)
        sys.exit(1)
    else:
        print("\nALL CHECKS PASSED 100% — ZERO ERRORS!")


if __name__ == "__main__":
    main()
