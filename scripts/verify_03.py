# -*- coding: utf-8 -*-
"""Comprehensive Round 2 verification for docs/plan/03_types_and_elemental_gear.md
against canonical JSON data & cross-module docs 01, 02, 05, 07."""
import json
import math
import pathlib
import re

ROOT = pathlib.Path(r"e:\Project\Pokemon\docs\plan")
DATA = ROOT / "data"
DOC01 = ROOT / "01_storyline_canon.md"
DOC02 = ROOT / "02_quests_and_events.md"
DOC03 = ROOT / "03_types_and_elemental_gear.md"
DOC07 = ROOT / "07_moves_tms_and_abilities.md"


def load_json(name):
    return json.loads((DATA / name).read_text(encoding="utf-8"))


def main():
    ab_list = load_json("abilities_database.json")
    mv_list = load_json("moves_database.json")
    pk_list = load_json("pokemon_roster.json")
    tp_data = load_json("types_18.json")

    mv_by_key = {}
    for m in mv_list:
        mv_by_key[m["name"]] = m
        mv_by_key[m["display_name"].lower()] = m
        mv_by_key[m["display_name"].lower().replace(" ", "-")] = m
    pk_by_disp = {}
    for p in pk_list:
        pk_by_disp[p["display_name"]] = p
        pk_by_disp[p["name"]] = p

    t01 = DOC01.read_text(encoding="utf-8")
    t02 = DOC02.read_text(encoding="utf-8")
    t03 = DOC03.read_text(encoding="utf-8")
    t07 = DOC07.read_text(encoding="utf-8")
    lines = t03.splitlines()
    total_errors = 0

    print("=== 1. FORBIDDEN PLACEHOLDER CHECK ===")
    forbidden = [r"\.\.\.", r"\bv\.v\.", r"\bTBD\b", r"\bTODO\b", r"tương tự cho các con"]
    f_issues = 0
    for pat in forbidden:
        for i, line in enumerate(lines, 1):
            if re.search(pat, line, re.I):
                print(f"  [FAIL] L{i} matches {pat}: {line[:120]}")
                f_issues += 1
    total_errors += f_issues
    if f_issues == 0:
        print("  [OK] 0 forbidden placeholders.")

    print("\n=== 2. ABILITY OWNERSHIP CHECK ===")
    checks = [
        ("Kangaskhan", "scrappy"),
        ("Gastly", "levitate"), ("Haunter", "levitate"), ("Koffing", "levitate"),
        ("Weezing", "levitate"), ("Gengar", "cursed-body"),
        ("Arcanine", "flash-fire"), ("Ninetales", "flash-fire"), ("Flareon", "flash-fire"),
        ("Vaporeon", "water-absorb"), ("Lapras", "water-absorb"),
        ("Politoed", "water-absorb"), ("Poliwrath", "water-absorb"),
        ("Jolteon", "volt-absorb"), ("Parasect", "dry-skin"),
        ("Pikachu", "lightning-rod"), ("Rhyperior", "lightning-rod"), ("Marowak", "lightning-rod"),
        ("Electivire", "motor-drive"), ("Snorlax", "thick-fat"), ("Dewgong", "thick-fat"),
        ("mr-mime", "filter"), ("Rhyperior", "solid-rock"),
        ("Butterfree", "tinted-lens"), ("Venomoth", "tinted-lens"),
        ("Crobat", "infiltrator"), ("Dragapult", "infiltrator"),
        ("Slowbro", "own-tempo"), ("Lickitung", "own-tempo"),
        ("Dragonite", "inner-focus"), ("Lucario", "inner-focus"),
        ("Alakazam", "inner-focus"), ("Crobat", "inner-focus"), ("Umbreon", "inner-focus"),
        ("Slowbro", "oblivious"), ("Jynx", "oblivious"),
        ("Clefable", "cute-charm"), ("Wigglytuff", "cute-charm"), ("Sylveon", "cute-charm"),
        ("Tentacruel", "liquid-ooze"), ("Clefable", "magic-guard"), ("Alakazam", "magic-guard"),
        ("Dugtrio", "arena-trap"), ("Magnezone", "magnet-pull"),
        ("Golduck", "cloud-nine"), ("Ninetales", "drought"),
        ("Politoed", "drizzle"), ("Tyranitar", "sand-stream"),
        ("Machamp", "no-guard"), ("Butterfree", "compound-eyes"),
        ("Metagross", "clear-body"), ("Dragapult", "clear-body"), ("Tentacruel", "clear-body"),
        ("Annihilape", "defiant"), ("Wigglytuff", "competitive"), ("Greninja", "protean"),
    ]
    a_issues = 0
    for pname, aname in checks:
        p = pk_by_disp.get(pname)
        if not p:
            print(f"  [FAIL] Missing pokemon {pname}")
            a_issues += 1
            continue
        owned = [a["name"] for a in p["abilities"]]
        if aname not in owned:
            print(f"  [FAIL] {pname} does NOT have {aname} (has {owned})")
            a_issues += 1
    total_errors += a_issues
    if a_issues == 0:
        print(f"  [OK] All {len(checks)} ability ownership references verified.")

    print("\n=== 3. MOVE STAT TUPLES IN 03 CHECK ===")
    pat = re.compile(
        r"`([A-Za-z0-9 \-]+)`\s*\(([A-Za-z]+),\s*(Vật lý|Đặc biệt|Trạng thái),\s*Power\s*`?([0-9—]+)`?(?:\s*\[[^\]]+\])?,\s*Acc\s*([0-9∞%]+(?:\s*\([^)]+\))?),\s*PP\s*(\d+)\)"
    )
    cat_map = {"Vật lý": "physical", "Đặc biệt": "special", "Trạng thái": "status"}
    m_issues = 0
    m_count = 0
    for m in pat.finditer(t03):
        m_count += 1
        mname, mtype, mcat, mpow, macc, mpp = m.groups()
        rec = mv_by_key.get(mname.lower().replace(" ", "-")) or mv_by_key.get(mname.lower())
        if not rec:
            print(f"  [FAIL] Move not in JSON: {mname}")
            m_issues += 1
            continue
        errs = []
        if rec["type"] != mtype.lower():
            errs.append(f"type {mtype}!={rec['type']}")
        if rec["category"] != cat_map[mcat]:
            errs.append(f"cat {mcat}!={rec['category']}")
        exp_pow = "—" if rec["power"] is None else str(rec["power"])
        if mpow != exp_pow:
            errs.append(f"pow {mpow}!={exp_pow}")
        exp_acc = "∞" if rec["accuracy"] is None else f"{rec['accuracy']}%"
        if not macc.startswith(exp_acc):
            errs.append(f"acc {macc}!={exp_acc}")
        if int(mpp) != rec["pp"]:
            errs.append(f"pp {mpp}!={rec['pp']}")
        if errs:
            print(f"  [FAIL] {mname}: {', '.join(errs)}")
            m_issues += 1
    total_errors += m_issues
    print(f"  [{'OK' if m_issues == 0 else 'FAIL'}] Checked {m_count} move stat tuples; {m_issues} mismatches.")

    print("\n=== 4. 18x18 TYPE MATRIX CHECK ===")
    types_order = tp_data["types"]
    mat = tp_data["matrix_18x18"]
    in_mat = False
    mat_rows = 0
    mat_issues = 0
    for line in lines:
        if line.startswith("| **Công \\ Thủ**"):
            in_mat = True
            continue
        if in_mat and line.startswith("|:---"):
            continue
        if in_mat:
            if not line.startswith("| **"):
                break
            cells = [c.strip().replace("**", "") for c in line.strip("|").split("|")]
            atk_type = cells[0].split("(")[0].strip().lower()
            vals = cells[1:]
            if len(vals) != 18:
                print(f"  [FAIL] Row {atk_type} has {len(vals)} cols")
                mat_issues += 1
                continue
            for idx, def_type in enumerate(types_order):
                raw = vals[idx].replace("x", "")
                val = float(raw)
                expected = float(mat[atk_type][def_type])
                if val != expected:
                    print(f"  [FAIL] {atk_type}->{def_type}: doc={val} json={expected}")
                    mat_issues += 1
            mat_rows += 1
    total_errors += mat_issues
    print(f"  [{'OK' if mat_issues == 0 and mat_rows == 18 else 'FAIL'}] Verified {mat_rows}×18 matrix ({mat_rows*18} pairs); {mat_issues} mismatches.")

    print("\n=== 5. PRIORITY MOVES & MATH UNIT TESTS ===")
    prio_expected = {
        "Helping Hand": 5,
        "Protect": 4, "Detect": 4, "Endure": 4, "Magic Coat": 4, "Baneful Bunker": 4,
        "Fake Out": 3, "Quick Guard": 3, "Wide Guard": 3, "Crafty Shield": 3, "Spotlight": 3,
        "Extreme Speed": 2, "Feint": 2, "First Impression": 2, "Follow Me": 2, "Rage Powder": 2, "Ally Switch": 2,
        "Quick Attack": 1, "Bullet Punch": 1, "Aqua Jet": 1, "Ice Shard": 1, "Mach Punch": 1,
        "Vacuum Wave": 1, "Shadow Sneak": 1, "Sucker Punch": 1, "Accelerock": 1,
        "Water Shuriken": 1, "Baby-Doll Eyes": 1, "Bide": 1, "Ion Deluge": 1,
        "Vital Throw": -1, "Focus Punch": -3, "Avalanche": -4, "Revenge": -4,
        "Counter": -5, "Mirror Coat": -5,
        "Roar": -6, "Whirlwind": -6, "Dragon Tail": -6, "Circle Throw": -6, "Teleport": -6,
        "Trick Room": -7,
    }
    p_issues = 0
    for mname, exp_p in prio_expected.items():
        rec = mv_by_key.get(mname.lower().replace(" ", "-")) or mv_by_key.get(mname.lower())
        if not rec or rec["priority"] != exp_p:
            print(f"  [FAIL] Priority mismatch {mname}")
            p_issues += 1
    # Verify Charizard vs Scizor unit test (Attacker 1.15x -> floor -> Defender 0.65x -> floor = 367-433)
    base_d = math.floor((math.floor(2 * 50 / 5 + 2) * 90 * 161 / 100) / 50) + 2
    lo = math.floor(math.floor(math.floor(math.floor(math.floor(math.floor(base_d * 1.5) * 85 / 100) * 1.5) * 4) * 1.15) * 0.65)
    hi = math.floor(math.floor(math.floor(math.floor(math.floor(math.floor(base_d * 1.5) * 100 / 100) * 1.5) * 4) * 1.15) * 0.65)
    if (base_d, lo, hi) != (65, 367, 433):
        print(f"  [FAIL] Damage unit test mismatch: {(base_d, lo, hi)}")
        p_issues += 1
    # Verify Mewtwo Lv50 catch rate with Dusk Ball 3.0x + Bonus_gear 1.18x -> a=26, 18.0%, Crit 3.91% -> 5.08%
    hp_max = math.floor((2 * 106 + 31) * 50 / 100) + 60
    a_118 = math.floor(((3 * hp_max - 2) * 3 * 3.0) / (3 * hp_max) * 2.5 * 1.18)
    b_118 = math.floor(65536 / ((255 / a_118) ** (3 / 16)))
    p_118 = round((b_118 / 65536) ** 4 * 100, 1)
    pc_no = round(math.floor(a_118 * 2.5 / 6) / 256 * 100, 2)
    pc_ch = round(math.floor(a_118 * 2.5 * 1.25 / 6) / 256 * 100, 2)
    if (a_118, p_118, pc_no, pc_ch) != (26, 18.0, 3.91, 5.08):
        print(f"  [FAIL] Mewtwo catch math mismatch: {(a_118, p_118, pc_no, pc_ch)}")
        p_issues += 1
    total_errors += p_issues
    print(f"  [{'OK' if p_issues == 0 else 'FAIL'}] Verified {len(prio_expected)} priority moves + damage/catch unit tests.")

    print("\n=== 6. STRUCTURAL ITEM COUNTS ===")
    outfits_18 = re.findall(r"^#### (\d{2})\. Hệ ", t03, re.M)
    relics_unique = sorted(set(re.findall(r"`(RLC-[A-Z]{3}-0[12])`", t03)))
    cos_unique = sorted(set(re.findall(r"`(COS-[A-Z]{3}-01)`", t03)))
    sec35b = t03.split("#### B. Bảng Đầy Đủ 16 Loại Poké Ball")[1].split("## 4.")[0]
    balls_rows = re.findall(r"^\| (0[1-9]|1[0-6]) \| \*\*[A-Za-zÀ-ỹé ]+Ball\*\*", sec35b, re.M)
    sec51b = t03.split("### 5.1B.")[1].split("### 5.2.")[0]
    comp_items_rows = re.findall(r"^\| (0[1-9]|1[0-9]) \| \*\*", sec51b, re.M)
    sec41b = t03.split("### 4.1B.")[1].split("### 4.2.")[0]
    special_outfits_rows = re.findall(r"^\| ([1-6]) \| \*\*", sec41b, re.M)
    print(f"  18 Elemental Outfits: {len(outfits_18)}")
    print(f"  6 Special/Transmog Outfits: {len(special_outfits_rows)}")
    print(f"  36 Battle Relics (unique RLC-*): {len(relics_unique)}")
    print(f"  19 Competitive Held Item entries (5.1B): {len(comp_items_rows)}")
    print(f"  18 Pokemon Cosmetics (unique COS-*): {len(cos_unique)}")
    print(f"  16 Season 1 Poke Balls (3.5B): {len(balls_rows)}")
    if (
        len(outfits_18) != 18
        or len(special_outfits_rows) != 6
        or len(relics_unique) != 36
        or len(comp_items_rows) != 19
        or len(cos_unique) != 18
        or len(balls_rows) != 16
    ):
        print("  [FAIL] Count mismatch!")
        total_errors += 1

    print("\n=== 6B. CHECK SECTION 2.4 POKEMON BASE STATS & CAPTURE RATE ===")
    pat_pk = re.compile(
        r"\*\*([A-Za-z0-9.\- ]+)\*\* \(`#(\d{3})`, Hệ: \*\*([^*]+)\*\* \| HP (\d+) / ATK (\d+) / DEF (\d+) / SpA (\d+) / SpD (\d+) / SPD (\d+) / \*\*BST (\d+)\*\* \| Nội tại: ([^|]+) \| Capture Rate: `(\d+)`\)"
    )
    pk_checked = 0
    pk_issues = 0
    for m in pat_pk.finditer(t03):
        pk_checked += 1
        name, pid, types_str, hp, atk, df, spa, spd, spe, bst, abs_str, cr = m.groups()
        rec = pk_by_disp.get(name)
        if not rec:
            print(f"  [FAIL] Missing pokemon {name}")
            pk_issues += 1
            continue
        bs = rec["base_stats"]
        if (
            int(pid) != rec["id"]
            or int(hp) != bs["hp"]
            or int(atk) != bs["atk"]
            or int(df) != bs["def"]
            or int(spa) != bs["spa"]
            or int(spd) != bs["spd"]
            or int(spe) != bs["spe"]
            or int(bst) != bs["bst"]
            or int(cr) != rec["capture_rate"]
        ):
            print(f"  [FAIL] Stat mismatch on {name}")
            pk_issues += 1
    total_errors += pk_issues
    print(f"  [{'OK' if pk_issues == 0 and pk_checked == 6 else 'FAIL'}] Verified {pk_checked}/6 dual-type showcase Pokemon against pokemon_roster.json.")

    print("\n=== 7. CROSS-MODULE 18 OUTFIT TITLES SYNC WITH 01 & 02 ===")
    canonical_18_titles = [
        "Bộ Lữ Khách Nguyên Bản",
        "Bộ Tiên Phong Dung Nham",
        "Bộ Kình Ngư Triều Dâng",
        "Bộ Hiền Giả Rừng Xanh",
        "Bộ Kỹ Sư Xung Điện",
        "Bộ Hộ Vệ Băng Hà",
        "Bộ Võ Sư Cực Đạo",
        "Bộ Giả Kim Độc Vụ",
        "Bộ Du Mục Sa Mạc",
        "Bộ Không Kỵ Trường Phong",
        "Bộ Tiên Tri Tinh Tú",
        "Bộ Thợ Săn Giáp Trùng",
        "Bộ Thợ Mỏ Cự Thạch",
        "Bộ Linh Mục U Ảnh",
        "Bộ Long Kỵ Hoàng Gia",
        "Bộ Dạ Hành Ám Ảnh",
        "Bộ Thiết Giáp Đúc Lò",
        "Bộ Nguyệt Hoa Yêu Tinh",
    ]
    t_issues = 0
    for title in canonical_18_titles:
        if title not in t03 or title not in t02 or title not in t01:
            print(f"  [FAIL] Outfit title sync mismatch: {title} (01={title in t01}, 02={title in t02}, 03={title in t03})")
            t_issues += 1
    total_errors += t_issues
    if t_issues == 0:
        print("  [OK] 18/18 Trainer Elemental Outfit titles match 01, 02, and 03 100%!")

    print("\n=== 8. ROUND 2 QA AUDITOR ASSERTIONS ===")
    # Check ZERO broken line-number citations to 01/02/07
    line_cites = re.findall(r"(?:0[124567]|WE-\d+|SQ-\d+|MQ-\d+|RQ-\d+)`?\s*dòng\s*\d+|dòng\s*\d+", t03)
    if line_cites:
        print(f"  [FAIL] Hardcoded line citations still present: {line_cites}")
        total_errors += len(line_cites)
    else:
        print("  [OK] 0 fragile hardcoded line-number citations remain.")

    # Check ZERO stale old TM51/TM56/TM58 Raid Boss labels & verify every TM code referenced is from canonical 83-TM list (TM01-TM114)
    canonical_83_tms = {
        "TM01", "TM02", "TM03", "TM04", "TM06", "TM07", "TM07B", "TM08", "TM08B",
        "TM09", "TM11", "TM12", "TM13", "TM14", "TM15", "TM16", "TM17", "TM18",
        "TM19", "TM22", "TM23", "TM24", "TM25", "TM26", "TM26B", "TM28", "TM29",
        "TM30", "TM31", "TM33", "TM34", "TM34B", "TM35", "TM36", "TM37", "TM38",
        "TM39", "TM40", "TM46", "TM50", "TM52", "TM53", "TM54", "TM55", "TM59",
        "TM60", "TM61", "TM63", "TM70", "TM71", "TM72", "TM73", "TM74", "TM75",
        "TM76", "TM77", "TM78", "TM79", "TM80", "TM81", "TM88", "TM89", "TM90",
        "TM91", "TM92", "TM94", "TM95", "TM96", "TM97", "TM98", "TM99", "TM100",
        "TM102", "TM104", "TM105", "TM106", "TM107", "TM108", "TM109", "TM110",
        "TM111", "TM112", "TM113", "TM114",
    }
    tms_in_03 = set(re.findall(r"`(TM\d+[A-Z]?)`", t03))
    invalid_tms = sorted(tms_in_03 - canonical_83_tms)
    stale_raid_tms = [m for m in ["(`TM51`)", "(`TM52`)", "(`TM53`)", "(`TM55`)", "(`TM56`)", "(`TM58`)", "(`TM59`)", "(`TM60`)", "Sào huyệt `TM51`–`TM60`"] if m in t03]
    if invalid_tms or stale_raid_tms:
        print(f"  [FAIL] Invalid TMs={invalid_tms}, stale Raid TM labels={stale_raid_tms}")
        total_errors += len(invalid_tms) + len(stale_raid_tms)
    else:
        print(f"  [OK] All {len(tms_in_03)} TM codes in 03 valid & 0 stale TM51-TM60 Raid labels.")

    # Verify all 18 outfit names + 4 pieces/outfit from 02 Section 0.3 appear in 03
    sec03_02 = t02.split("### 0.3 Hệ Thống Nguyên Liệu")[1].split("#### Lộ Trình Chế Tạo")[0]
    piece_issues = 0
    piece_count = 0
    for line in sec03_02.splitlines():
        m = re.match(r"^\|\s*\d+\s*\|\s*\*\*[^|]+\*\*\s*\|\s*\*\*([^*]+)\*\*[^—]+—\s*([^|]+)\|", line)
        if m:
            outfit_name = m.group(1).strip()
            pieces = [p.strip() for p in m.group(2).split("•")]
            for pc in pieces:
                piece_count += 1
                if pc not in t03:
                    print(f"  [FAIL] Missing 02 outfit piece in 03 ({outfit_name}): {pc}")
                    piece_issues += 1
    total_errors += piece_issues
    if piece_issues == 0:
        print(f"  [OK] All {piece_count}/72 outfit pieces from 02 Section 0.3 verified in 03!")

    checks_text = [
        # 1. Type-Resist Berry lore fixes
        ("RLC-NOR-02 uses Chople Berry", "`Chople Berry`", True),
        ("RLC-NOR-02 renamed Chople Barrier Talisman", "Chople Barrier Talisman", True),
        ("RLC-NOR-02 no wrong Chilan Berry resists Fighting", "`Chilan Berry` *(Kháng Fighting)*", False),
        ("RLC-STE-02 uses Occa Berry / Shuca Berry", "`Occa Berry` / `Shuca Berry`", True),
        ("RLC-STE-02 no wrong Babiri Berry resists Ground", "`Occa Berry` / `Babiri Berry` *(Kháng Fire/Ground)*", False),
        # 2. Outfits, 4 Slots, Bonus_gear, Crafting Materials
        ("No old Round-1 outfit names", "Bộ Khởi Nguyên Pallet", False),
        ("No old Round-1 Mewtwo armor piece", "Mảnh Giáp Ngoại Cảm Mewtwo", False),
        ("No old Round-1 Rookie Cap", "Mũ Tân Binh Pallet", False),
        ("4 Slots match 01/02 (HEAD/BODY/LEGS_BOOTS/ACCESSORY_CLOAK)", "`LEGS_BOOTS`", True),
        ("4 Slots has ACCESSORY_CLOAK", "`ACCESSORY_CLOAK`", True),
        ("Bonus_gear 1.15x-1.20x synced", "1.15x–1.20x", True),
        ("No old Bonus_gear 1.05x/1.08x/1.10x/1.12x", "Bonus_gear = 1.12x", False),
        ("No old Bonus_gear 1.08x", "Bonus_gear = 1.08x", False),
        ("No old Bonus_gear 1.10x", "Bonus_gear = 1.10x", False),
        ("Mewtwo catch updated to a = 26 (18.0%)", "a = 26` (**`18.0%`**", True),
        ("Crafting Tier I-IV uses Mảnh Tinh Thể Hệ", "Mảnh Tinh Thể Hệ", True),
        ("Crafting Tier I-IV uses Lõi Nguyên Tố", "Lõi Nguyên Tố", True),
        ("Crafting Tier I-IV uses Dấu Ấn Boss Raid 5★", "Dấu Ấn Boss Raid 5★", True),
        ("Crafting Tier I-IV uses Huy Chương Raid 6★", "Huy Chương Raid 6★", True),
        ("Crafting uses Phiếu Đổi Bản Vẽ Trang Phục Hệ", "Phiếu Đổi Bản Vẽ Trang Phục Hệ", True),
        ("No fake material Vải Khaki Thợ Săn", "Vải Khaki Thợ Săn", False),
        ("No fake material Lông Vũ Pidgey", "Lông Vũ Pidgey", False),
        ("No fake material Tơ Bọ Rừng Viridian", "Tơ Bọ Rừng Viridian", False),
        ("No fake material Tro Núi Lửa Cinnabar", "Tro Núi Lửa Cinnabar", False),
        # 3. Night window & Heavy Fog
        ("Night window synced to 20:00-05:59", "20:00–05:59", True),
        ("No stale Night window 20:00-04:59", "20:00–04:59", False),
        ("Heavy Fog has 0.6x Acc in PvE", "0.6×` Độ chính xác", True),
        ("Heavy Fog has +15% Ghost & Fairy in PvE", "1.15×` (`+15%`) sát thương chiêu `Ghost` & `Fairy`", True),
        ("Heavy Fog includes Ruin Valley (Six Island)", "Ruin Valley (Six Island)", True),
        # 4. MQ-14..17, Amulet Coin, 16 Poke Balls
        ("Master Ball #1 from MQ-16", "`1× Master Ball #1` từ **`MQ-16`**", True),
        ("Koga Fuchsia Gym is MQ-14", "**`MQ-14`** *(Soul Badge #5 — Fuchsia Gym Koga", True),
        ("Sabrina Saffron Gym is MQ-17", "**`MQ-17`** *(Marsh Badge #6 — Saffron Gym Sabrina", True),
        ("Amulet Coin from RQ-03", "**`Amulet Coin`** từ **`RQ-03`**", True),
        ("No wrong Amulet Coin RQ-04", "`Amulet Coin` từ `RQ-04`", False),
        ("16 Season 1 Poke Balls table", "16 Loại Poké Ball Chuẩn Season 1", True),
        ("No fake SQ-06 Lure Ball reward", "5× Lure Ball", False),
        ("No fake SQ-25 Moon Ball reward", "5× Moon Ball", False),
        ("No fake WE-06 Moon Ball reward", "3× Moon Ball", False),
        # 5. TM count, BFS cross-map, PvP Firewall & 40 BP
        ("60 Core + 23 Extended = 83 TMs", "60` TM Cốt lõi + `23` TM Mở rộng", True),
        ("BFS cross-mapping note present", "Ánh Xạ Chéo Thứ Tự 8 Kỹ Năng Địa Hình Đồng Hành", True),
        ("40 BP/món Relic price", "40 BP", True),
        ("No stale 150 BP Relic price in Section 5.1", "BP Shop (`150 BP`", False),
        ("PvP Firewall bans Choice/Life Orb in PvP Rank", "KHÔNG ÁP DỤNG TRÊN THANG ĐIỂM PvP RANK", True),
        ("Mandatory Relic / Item Clause in PvP Rank", "bắt buộc áp dụng **`Relic / Item Clause`**", True),
        # 7. Minor technical polish
        ("No stale localization alias claim", "alias cũ ở `07`: Đấu Sĩ", False),
        ("Unit Test specifies Attacker -> Defender order", "Attacker Relic (1.15×) → floor → Defender Relic (0.65×) → floor", True),
        ("Curse notes TM/Egg/Tutor outside JSON level_up_moves", "ngoài danh sách thuần `level_up_moves` của JSON", True),
        ("Garchomp Earthquake notes TM26 outside JSON level_up_moves", "học qua `TM26 Earthquake`", True),
        ("Snow Cloak specifies 0.8x Acc / x1.25 evasion", "giảm `0.8x` Acc bên công, tương đương tăng né tránh `×1.25`", True),
    ]
    c_issues = 0
    for label, needle, should_exist in checks_text:
        found = needle in t03
        if found != should_exist:
            print(f"  [FAIL] {label}: expected={should_exist}, found={found}")
            c_issues += 1
    total_errors += c_issues
    if c_issues == 0:
        print(f"  [OK] All {len(checks_text)} Round 2 cross-module & QA audit assertions passed!")

    print(f"\n=== SUMMARY: {total_errors} TOTAL ERRORS | {len(lines)} LINES | {len(t03.encode('utf-8'))} BYTES ===")
    raise SystemExit(1 if total_errors else 0)


if __name__ == "__main__":
    main()
