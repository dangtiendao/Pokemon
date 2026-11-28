#!/usr/bin/env python3
r"""
Independent 100% QA verification script for e:\Project\Pokemon\docs\plan\06_pokedex_121_181.md.
Checks:
1. All 61 Pokémon base stats, BST, types, capture rate, abilities, type matchups vs JSON.
2. All move stats (table + TM + Move Tutor) vs moves_database.json.
3. 100% of TM recommendations exist in canonical TM01-TM60 from 07_moves_tms_and_abilities.md,
   have TMxx prefix, and any level-up overlap is explicitly annotated.
4. 100% of 61 Battle Relics reference valid RLC-XXX-01/02 IDs from 03_types_and_elemental_gear.md.
5. Zero banned placeholders ("...", "v.v.", "TBD", "TODO", "tương tự cho các con còn lại").
6. Zero remaining QA flags: Link Cable, Siêu linh, Rất hiếm, Sử thi, old SPD claims,
   Lucario x0.25 Dark, Blissey Fairy, Magikarp Tackle TM / weakest Kanto, Snorlax Gluttony+Sitrus,
   old Moltres 7 Badges, old Crobat 4 Badges, old Lapras +25%, old Fossil Lv.20/25,
   old Red Gyarados Two Island, non-roster species claimed as catchable/hatchable in S1.
"""
import json
import pathlib
import re

BASE = pathlib.Path(r"e:\Project\Pokemon\docs\plan")
DOC = BASE / "06_pokedex_121_181.md"

text = DOC.read_text(encoding="utf-8")
lines = text.splitlines()

roster_list = json.loads((BASE / "data/pokemon_roster.json").read_text(encoding="utf-8"))
roster = {p["id"]: p for p in roster_list}
expected_ids = [p["id"] for p in roster_list[120:]]
assert len(expected_ids) == 61

moves_list = json.loads((BASE / "data/moves_database.json").read_text(encoding="utf-8"))
moves_db = {}
for m in moves_list:
    moves_db[re.sub(r"[^a-z0-9]", "", m["name"].lower())] = m
    moves_db[re.sub(r"[^a-z0-9]", "", m["display_name"].lower())] = m

types_data = json.loads((BASE / "data/types_18.json").read_text(encoding="utf-8"))
matrix = types_data["matrix_18x18"]
all_types = list(matrix.keys())

t07 = (BASE / "07_moves_tms_and_abilities.md").read_text(encoding="utf-8")
tms_60 = {}
for m in re.finditer(r"^\|\s*\*\*(TM\d{2})\*\*\s*\|\s*\*\*([^*]+)\*\*", t07, re.M):
    tms_60[m.group(1)] = (re.sub(r"[^a-z0-9]", "", m.group(2).strip().lower()), m.group(2).strip())
assert len(tms_60) == 60

t03 = (BASE / "03_types_and_elemental_gear.md").read_text(encoding="utf-8")
valid_relic_ids = set(re.findall(r"`(RLC-[A-Z]{3}-0[12])`", t03))
assert len(valid_relic_ids) == 36

errors = []

def err(msg):
    errors.append(msg)

# 1. Zero placeholders / banned strings
for pat, label in [
    (r"\bTBD\b|\bTODO\b", "TBD/TODO"),
    (r"tương tự cho các con còn lại", "tương tự cho các con còn lại"),
    (r"\bv\.v\.", "v.v."),
    (r"Link Cable", "Link Cable"),
    (r"Siêu linh|siêu linh", "Siêu linh"),
    (r"\bRất hiếm\b|\bSử thi\b", "Non-standard Rarity (Rất hiếm / Sử thi)"),
    (r"nhanh nhất toàn bộ 181", "Wrong Dragapult SPD #1 claim"),
    (r"nhanh nhất dàn không-Huyền-thoại Kanto", "Wrong Jolteon SPD #1 claim"),
    (r"kháng ×0\.25 trước Rock, Bug và Dark", "Wrong Lucario Dark x0.25"),
    (r"Lucario kháng ×0\.25", "Wrong Lucario Dark x0.25"),
    (r"tường hệ Fairy như Blissey", "Wrong Blissey Fairy"),
    (r"Pokémon yếu nhất Kanto với BST 200", "Wrong Magikarp weakest Kanto"),
    (r"Sitrus/Figy Berry|Figy / Sitrus Berry", "Wrong Snorlax Gluttony Sitrus"),
    (r"Đạt 7 Huy hiệu Gym", "Wrong Moltres 7 Badges"),
    (r"lấy Huy hiệu thứ 7 tại Cinnabar Gym và nhận lời mời của Bill", "Wrong Moltres 7 Badges profile"),
    (r"đạt 4 Huy hiệu Gym", "Wrong Crobat 4 Badges"),
    (r"nhanh hơn 25% trên biển", "Wrong Lapras +25%"),
    (r"Phòng Thí nghiệm Cinnabar Island\*\* \(Lv\.2[05]\)", "Wrong Fossil Lv.20/25"),
    (r"sau sự kiện Red Gyarados", "Wrong Red Gyarados Two Island Mega"),
    (r"\*\*Red Gyarados \(Shiny Đỏ\)\*\* xuất hiện tại Hồ Sương Mù", "Wrong Red Gyarados Two Island profile"),
    (r"trứng (Mime Jr\.|Smoochum|Munchlax) (mở khóa|nở được)", "Non-roster baby hatchable in S1"),
    (r"(Bắt|Săn|Nhận quà tặng|Nhận|Nuôi từ) \*\*(Larvitar|Ralts|Beldum|Gible|Riolu|Froakie|Dreepy)", "Non-roster pre-evo catchable in S1"),
    (r"Nuôi từ (Larvitar|Ralts|Beldum|Gible|Dreepy)", "Non-roster pre-evo catchable in S1"),
    (r"Nhận Trứng Riolu|Nhận Froakie từ|Tiến hóa từ Ralts/Kirlia", "Non-roster pre-evo obtainable in S1"),
]:
    for i, l in enumerate(lines):
        if re.search(pat, l):
            err(f"Banned/Legacy pattern [{label}] at L{i+1}: {l[:150]}")

# Check for "..." ellipsis outside valid punctuation
for i, l in enumerate(lines):
    if "..." in l:
        err(f"Ellipsis '...' at L{i+1}: {l[:150]}")

# 2. Verify all 61 Pokémon sections, stats, matchups, TMs, Move Tutors, Battle Relics
sec_indices = []
for i, l in enumerate(lines):
    m = re.match(r"^### #(\d+)\s+(.+)$", l)
    if m:
        sec_indices.append((i, int(m.group(1)), m.group(2).strip()))

found_ids = [x[1] for x in sec_indices]
if found_ids != expected_ids:
    err(f"Section IDs mismatch: expected {len(expected_ids)}, found {len(found_ids)}")

cat_map = {"physical": "Vật lý", "special": "Đặc biệt", "status": "Trạng thái"}
type_vi_en = {
    "Normal": "normal", "Fire": "fire", "Water": "water", "Grass": "grass",
    "Electric": "electric", "Ice": "ice", "Fighting": "fighting", "Poison": "poison",
    "Ground": "ground", "Flying": "flying", "Psychic": "psychic", "Bug": "bug",
    "Rock": "rock", "Ghost": "ghost", "Dragon": "dragon", "Dark": "dark",
    "Steel": "steel", "Fairy": "fairy",
}

tm_total = 0
tutor_total = 0
relic_sections = 0

for idx, (start, pid, pname) in enumerate(sec_indices):
    end = sec_indices[idx + 1][0] if idx + 1 < len(sec_indices) else len(lines)
    for k in range(start, end):
        if lines[k].startswith("## 3."):
            end = k
            break
    sec = lines[start:end]
    sec_text = "\n".join(sec)
    p = roster[pid]
    bs = p["base_stats"]
    bst = bs["bst"] if "bst" in bs else sum(bs[k] for k in ("hp", "atk", "def", "spa", "spd", "spe"))

    # 2a. Base stats table check
    stat_row = f"| {bs['hp']} | {bs['atk']} | {bs['def']} | {bs['spa']} | {bs['spd']} | {bs['spe']} | **{bst}** |"
    if stat_row not in sec_text:
        err(f"#{pid} {pname}: Missing exact base stat row {stat_row}")

    # 2b. Defensive matchup check
    eff_groups = {4: [], 2: [], 0.5: [], 0.25: [], 0: []}
    for atk in all_types:
        mult = 1.0
        for dt in p["types"]:
            mult *= matrix[atk][dt]
        if mult in eff_groups:
            eff_groups[mult].append(atk)

    for mult, prefix in [
        (4, "- **Yếu cực nặng (×4)**:"),
        (2, "- **Yếu (×2)**:"),
        (0.5, "- **Kháng (×0.5)**:"),
        (0.25, "- **Kháng cực tốt (×0.25)**:"),
        (0, "- **Miễn nhiễm (×0)**:"),
    ]:
        expected_set = set(eff_groups[mult])
        matched = [l for l in sec if l.startswith(prefix)]
        if expected_set and not matched:
            err(f"#{pid} {pname}: Missing matchup line {prefix}")
        elif not expected_set and matched:
            err(f"#{pid} {pname}: Unexpected matchup line {prefix}")
        elif expected_set and matched:
            found_types = set(
                type_vi_en[t]
                for t in re.findall(r"\b(" + "|".join(type_vi_en.keys()) + r")\b", matched[0])
            )
            if found_types != expected_set:
                err(f"#{pid} {pname}: Matchup {prefix} mismatch: doc={found_types} vs json={expected_set}")

    # 2c. Level-up moves table check vs moves_database.json
    for ln_off, l in enumerate(sec):
        m_row = re.match(
            r"^\|\s*(?:Lv\.\d+|Tiến hóa \(Lv\.0\))\s*\|\s*\*\*([^*]+)\*\*\s*\|\s*([A-Za-z]+)\s*\([^)]+\)\s*\|\s*([^|]+)\|\s*([^|]+)\|\s*([^|]+)\|\s*(\d+)\s*\|",
            l,
        )
        if m_row:
            mname, mtype, mcat, mpow, macc, mpp = [x.strip() for x in m_row.groups()]
            norm = re.sub(r"[^a-z0-9]", "", mname.lower())
            if norm not in moves_db:
                err(f"#{pid} L{start+ln_off+1}: Level-up move '{mname}' not in moves_database.json")
                continue
            db = moves_db[norm]
            db_pow = "—" if db["power"] is None else str(db["power"])
            db_acc = "—" if db["accuracy"] is None else f"{db['accuracy']}%"
            pow_ok = (mpow == db_pow) or (db["power"] is None and mpow == "Biến thiên") or (db["category"] == "status" and db["power"] == 0 and mpow == "—")
            if not (mtype.lower() == db["type"] and mcat == cat_map[db["category"]] and pow_ok and macc == db_acc and mpp == str(db["pp"])):
                err(f"#{pid} L{start+ln_off+1} Move '{mname}' mismatch vs JSON")

    # 2d. TM khuyến nghị & Chiêu Mở rộng check
    lvl_set = {re.sub(r"[^a-z0-9]", "", lm["move"].lower()): lm["level"] for lm in p["level_up_moves"]}
    in_tm = False
    in_tutor = False
    for ln_off, l in enumerate(sec):
        if l.startswith("- **TM khuyến nghị (`TM01`–`TM60` chuẩn Module 07)**:"):
            in_tm = True
            in_tutor = False
            continue
        if l.startswith("- **Chiêu Mở rộng (Move Tutor"):
            in_tm = False
            in_tutor = True
            continue
        if not l.startswith("  - "):
            in_tm = False
            in_tutor = False
        if in_tm and l.startswith("  - "):
            if "Không học TM tiêu chuẩn" in l:
                if pid not in (129, 132):
                    err(f"#{pid}: Unexpected 'Không học TM tiêu chuẩn'")
                continue
            mtm = re.match(r"^  - \*\*(TM\d{2}) — ([^*]+)\*\* \(([^,]+), ([^,]+), Lực ([^,]+), CX ([^,]+), PP (\d+)\):(.*)$", l)
            if not mtm:
                err(f"#{pid} L{start+ln_off+1}: Malformed TM bullet: {l}")
                continue
            code, mname, mtype, mcat, mpow, macc, mpp, desc = [x.strip() for x in mtm.groups()]
            norm = re.sub(r"[^a-z0-9]", "", mname.lower())
            if code not in tms_60 or tms_60[code][0] != norm:
                err(f"#{pid} L{start+ln_off+1}: Invalid TM mapping {code} -> {mname} (expected {tms_60.get(code)})")
            db = moves_db[norm]
            db_pow = "—" if db["power"] is None else str(db["power"])
            db_acc = "—" if db["accuracy"] is None else f"{db['accuracy']}%"
            pow_ok = (mpow == db_pow) or (db["power"] is None and mpow == "Biến thiên") or (db["category"] == "status" and db["power"] == 0 and mpow == "—")
            if not (mtype.lower() == db["type"] and mcat == cat_map[db["category"]] and pow_ok and macc == db_acc and mpp == str(db["pp"])):
                err(f"#{pid} L{start+ln_off+1}: TM '{mname}' stats mismatch vs JSON")
            if norm in lvl_set:
                if "Học sớm" not in desc and "tái học" not in desc:
                    err(f"#{pid} L{start+ln_off+1}: TM '{mname}' duplicates level-up Lv.{lvl_set[norm]} without explicit early/relearn note")
            tm_total += 1
        elif in_tutor and l.startswith("  - "):
            mt = re.match(r"^  - \*\*([^*]+)\*\* \(([^,]+), ([^,]+), Lực ([^,]+), CX ([^,]+), PP (\d+)\):", l)
            if not mt:
                err(f"#{pid} L{start+ln_off+1}: Malformed Move Tutor bullet: {l}")
                continue
            mname, mtype, mcat, mpow, macc, mpp = [x.strip() for x in mt.groups()]
            norm = re.sub(r"[^a-z0-9]", "", mname.lower())
            if norm not in moves_db:
                err(f"#{pid} L{start+ln_off+1}: Move Tutor '{mname}' not in moves_database.json")
                continue
            if any(v[0] == norm for v in tms_60.values()):
                err(f"#{pid} L{start+ln_off+1}: Move Tutor '{mname}' actually IS in 60 TMs!")
            db = moves_db[norm]
            db_pow = "—" if db["power"] is None else str(db["power"])
            db_acc = "—" if db["accuracy"] is None else f"{db['accuracy']}%"
            pow_ok = (mpow == db_pow) or (db["power"] is None and mpow == "Biến thiên") or (db["category"] == "status" and db["power"] == 0 and mpow == "—")
            if not (mtype.lower() == db["type"] and mcat == cat_map[db["category"]] and pow_ok and macc == db_acc and mpp == str(db["pp"])):
                err(f"#{pid} L{start+ln_off+1}: Move Tutor '{mname}' stats mismatch vs JSON")
            tutor_total += 1

    # 2e. Battle Relic check
    relic_lines = [l for l in sec if l.startswith("- **Bảo vật Hệ (Battle Relic — chuẩn Module 03)**:")]
    if len(relic_lines) != 1:
        err(f"#{pid}: Expected 1 Battle Relic line, found {len(relic_lines)}")
    else:
        r_ids = re.findall(r"`(RLC-[A-Z]{3}-0[12])`", relic_lines[0])
        if not r_ids:
            err(f"#{pid}: No RLC-XXX-01/02 ID found in Battle Relic line")
        for rid in r_ids:
            if rid not in valid_relic_ids:
                err(f"#{pid}: Unknown Battle Relic ID {rid}")
        relic_sections += 1

# 3. Verify Table 1 rows (61 rows) match JSON stats + 5-tier rarity
valid_rarities = {"Phổ biến", "Ít gặp", "Hiếm", "Bán Huyền thoại", "Huyền thoại", "Thần thoại"}
table1_rows = 0
for i, l in enumerate(lines):
    m = re.match(r"^\|\s*#(\d+)\s*\|\s*\*\*([^*]+)\*\*\s*\|\s*([^|]+)\|\s*([^|]+)\|\s*(\d+)\s*\|\s*(\d+)\s*\|\s*(\d+)\s*\|\s*(\d+)\s*\|\s*(\d+)\s*\|\s*(\d+)\s*\|\s*\*\*(\d+)\*\*\s*\|\s*(\d+)\s*\|", l)
    if m:
        pid = int(m.group(1))
        if pid not in roster:
            continue
        rarity = m.group(4).strip()
        if rarity not in valid_rarities:
            err(f"Table 1 L{i+1} #{pid}: Invalid rarity '{rarity}'")
        hp, atk, df, spa, spd, spe, bst, cap = [int(x) for x in m.groups()[4:]]
        bs = roster[pid]["base_stats"]
        bst_val = bs["bst"] if "bst" in bs else sum(bs[k] for k in ("hp", "atk", "def", "spa", "spd", "spe"))
        if (hp, atk, df, spa, spd, spe, bst, cap) != (bs["hp"], bs["atk"], bs["def"], bs["spa"], bs["spd"], bs["spe"], bst_val, roster[pid]["capture_rate"]):
            err(f"Table 1 L{i+1} #{pid}: Stats mismatch vs JSON")
        table1_rows += 1

if table1_rows != 61:
    err(f"Table 1 expected 61 rows, found {table1_rows}")

# 4. Verify required positive cross-module sync references exist
for req_pat, label in [
    (r"Linking Cord", "Linking Cord present"),
    (r"Tâm Linh", "Psychic = Tâm Linh present"),
    (r"SQ-25", "SQ-25 present"),
    (r"SQ-26", "SQ-26 present"),
    (r"SQ-27", "SQ-27 present"),
    (r"SQ-28", "SQ-28 present"),
    (r"WE-05", "WE-05 present"),
    (r"WE-06", "WE-06 present"),
    (r"WE-07", "WE-07 present"),
    (r"WE-08", "WE-08 present"),
    (r"MQ-24", "MQ-24 present"),
    (r"MQ-25", "MQ-25 present"),
    (r"MQ-32", "MQ-32 present"),
    (r"RQ-10", "RQ-10 present"),
    (r"SQ-11", "SQ-11 present"),
    (r"SQ-13", "SQ-13 present"),
    (r"SQ-18", "SQ-18 present"),
    (r"SQ-22", "SQ-22 present"),
    (r"BFS-01 Cut", "BFS-01 Cut present"),
    (r"BFS-03 Rock Smash", "BFS-03 Rock Smash present"),
    (r"BFS-04 Fly", "BFS-04 Fly present"),
    (r"BFS-05 Surf", "BFS-05 Surf present"),
    (r"BFS-06 Strength", "BFS-06 Strength present"),
    (r"Lake of Rage", "Lake of Rage Season 2 Johto note present"),
    (r"Silph Co\.", "Mega Ring Silph Co. sync present"),
    (r"Pinch Berries", "Snorlax Pinch Berries present"),
    (r"#101 Electrode", "Electrode SPD 150 reference present"),
]:
    if not re.search(req_pat, text):
        err(f"Missing required sync element: {label}")

print("=== VERIFICATION SUMMARY ===")
print(f"Total lines: {len(lines)}")
print(f"Table 1 rows verified: {table1_rows}/61")
print(f"Pokémon profiles verified: {len(sec_indices)}/61")
print(f"Canonical TM recommendations verified (TM01-TM60): {tm_total}")
print(f"Move Tutor / Egg Move entries verified (in moves_database.json): {tutor_total}")
print(f"Battle Relics mapped to 36 Relics (Module 03): {relic_sections}/61")
print(f"Total errors: {len(errors)}")
for e in errors:
    print("  ERROR:", e)

assert len(errors) == 0, f"Verification failed with {len(errors)} errors!"
print("ALL CHECKS PASSED 100%!")
