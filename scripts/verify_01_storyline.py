import json
import pathlib
import re

base = pathlib.Path(r"e:\Project\Pokemon\docs\plan")
text = (base / "01_storyline_canon.md").read_text(encoding="utf-8")
lines = text.splitlines()

roster = json.loads((base / "data/pokemon_roster.json").read_text(encoding="utf-8"))
moves = json.loads((base / "data/moves_database.json").read_text(encoding="utf-8"))
abilities = json.loads((base / "data/abilities_database.json").read_text(encoding="utf-8"))

roster_by_id = {p["id"]: p for p in roster}
moves_by_norm = {m["name"].lower().replace("-", " "): m for m in moves}

print(f"Total lines: {len(lines)}, Total chars: {len(text)}")

# 1. Check forbidden / leftover regression patterns
bad_patterns = [
    ("Link Cable", r"Link Cable"),
    ("Night 05:59", r"05:59"),
    ("Morning 06:00", r"06:00"),
    ("Running Shoes gap doi", r"chạy nhanh gấp đôi"),
    ("9 Chuong", r"9 Chương"),
    ("Archer Tang 3", r"Archer[^\n]*Tầng 3|Tầng 3[^\n]*Archer"),
    ("MQ-17 Koga", r"Koga[^|\n]{0,20}MQ-17|MQ-17[^|\n]{0,20}Koga|Surf[^|\n]{0,30}MQ-17|Sludge Bomb[^|\n]{0,30}MQ-17"),
    ("MQ-16 Sabrina", r"Sabrina[^|\n]{0,20}MQ-16|MQ-16[^|\n]{0,20}Sabrina|Calm Mind[^|\n]{0,30}MQ-16"),
    ("MQ-15 Silph", r"Silph Co\.[^|\n]{0,25}MQ-15|MQ-15[^|\n]{0,25}Silph Co\."),
    ("MQ-14 Saffron", r"Cổng Saffron[^|\n]{0,20}MQ-14|Xâm nhập Saffron[^|\n]{0,20}MQ-14"),
    ("Heavy Fog 0.6x active", r"Nhân[^\n]*0\.6×"),
    ("Heavy Fog 1.15x", r"1\.15×"),
    ("Bonus_gear 15-20", r"Bonus_gear = 1\.15|1\.20×"),
    ("Master Ball duy nhat", r"Master Ball[^\n]{0,30}(duy nhất|độc nhất)|(duy nhất|độc nhất)[^\n]{0,30}Master Ball"),
    ("WE-01..04 old stats", r"Lv\.85|Lv\.82|Lv\.84|×60|×22|×45|×48|×50|Lv\.74|mốc 65%|100%→65%"),
    ("WE-01 old Recover", r"WE-01[^\n]*Recover|Recover[^\n]*chặn bằng"),
    ("WE-01 plain Bottle Cap", r"Mewtwo Raid Emblems[^\n]*\*\*`Bottle Cap`\*\*"),
    ("Pre-evo season 1 capture/gift", r"Bắt `(Larvitar|Ralts|Gible|Dreepy)`|Nhận (quà tặng `Beldum`|Trứng `Riolu`|`Froakie`)|tặng `Beldum`|Ralts/Gardevoir|Dreepy/Dragapult"),
    ("Shadow Ball physical", r"đòn vật lý[^\n]{0,40}Shadow Ball|Snorlax[^\n]{0,30}Shadow Ball|chiêu `Earthquake`/`Shadow Ball`"),
    ("Vine Whip special", r"Special/Grass-Water"),
    ("Snow Cloak +20%", r"Snow Cloak[^\n]*\+20%"),
    ("Inner Focus missing Intimidate", r"\*\*Inner Focus\*\*: Miễn nhiễm choáng \(Flinch\)[;.]"),
    ("Oblivious missing Taunt", r"\*\*Oblivious\*\*: Miễn nhiễm trạng thái Si mê \(Infatuation\)[;.]"),
    ("Old TM37 Cerulean Cape", r"Cerulean Cape[^\n]*Play Rough|Play Rough[^\n]*Cerulean Cape"),
    ("Old BFS header 02 & 07", r"Mốc Mở Khóa Chuẩn \(`02` & `07`\)"),
    ("Old Celadon T4 Linking Cord", r"Tầng 4–5 Dept\. Store:[^\n]*Bán[^\n]*Linking Cord"),
    ("Placeholders TBD/TODO", r"\bTBD\b|\bTODO\b|\bv\.v\.|\.\.\."),
    ("Old Oak Aides 30-35 / 40-75", r"30–35|40–75"),
    ("Wrong claim khop 100% 07 with TM01-60", r"khớp 100% `07`[^\n]*TM01|TM03.*Volt Switch.*đồng bộ 100% `07`"),
]

issues = 0
for name, pat in bad_patterns:
    rx = re.compile(pat)
    hits = [(i, l) for i, l in enumerate(lines, 1) if rx.search(l)]
    if hits:
        print(f"[FAIL] {name}: {len(hits)} hits")
        for i, l in hits:
            print(f"   L{i}: {l[:180]}")
        issues += len(hits)
    else:
        print(f"[PASS] {name}")

# 2. Check required presence patterns
must_have = [
    ("RQ-09 Master Ball #2", r"RQ-09.*Master Ball #2|Master Ball #2.*RQ-09"),
    ("Mega Ring Oak & Fuji", r"Mega Ring.*Key Stone"),
    ("17 Bien the Vung mien", r"17 Biến Thể Vùng Miền|17 Biến thể Vùng miền"),
    ("TM81 X Scissor SQ-19", r"TM81.*X Scissor.*SQ-19"),
    ("TM95 Play Rough SQ-25", r"TM95.*Play Rough.*SQ-25"),
    ("TM59 Dragon Pulse SQ-24", r"TM59.*Dragon Pulse.*SQ-24"),
    ("TM28 Dig Blaine", r"TM28.*Dig"),
    ("Archer 10F", r"Archer.*Tầng 10F|Tầng 10F.*Archer"),
    ("Running Shoes +35%", r"\+35%"),
    ("WE-01 Lv.80 Calm Mind Gold Bottle Cap", r"Mewtwo.*Lv\.80.*Psystrike.*Calm Mind"),
    ("RQ-08 Old Sea Map Mew Lv.30", r"RQ-08.*Old Sea Map|Old Sea Map.*RQ-08"),
    ("RQ-10 An Ky Tam Giao Mew Lv.70", r"Ấn Ký Tâm Giao Đảo Xa"),
]
for name, pat in must_have:
    if re.search(pat, text, re.S):
        print(f"[MUST-PASS] {name}")
    else:
        print(f"[MUST-FAIL] {name}")
        issues += 1

# 3. Verify EVERY Pokemon stat row against pokemon_roster.json
stat_rx = re.compile(
    r"^\|\s*(?:\d+\s*\|\s*)?#(\d{3})\s*\|\s*\*\*([^*]+)\*\*[^|]*\|\s*(?:Lv\.[^|]+\|\s*)?([^|]+)\|\s*(?:[^|]+\|\s*[^|]+\|\s*)?(\d+)\s*\|\s*(\d+)\s*\|\s*(\d+)\s*\|\s*(\d+)\s*\|\s*(\d+)\s*\|\s*(\d+)\s*\|\s*\*\*(\d+)\*\*"
)
stat_checked = 0
stat_errors = 0
for i, l in enumerate(lines, 1):
    m = stat_rx.match(l)
    if m:
        pid = int(m.group(1))
        pname = m.group(2).strip()
        hp, atk, df, spa, spd, spe, bst = map(int, m.groups()[3:])
        p = roster_by_id.get(pid)
        if not p:
            print(f"[STAT-ERR] L{i}: #{pid} {pname} not in roster!")
            stat_errors += 1
            continue
        bs = p["base_stats"]
        bst_calc = bs["hp"] + bs["atk"] + bs["def"] + bs["spa"] + bs["spd"] + bs["spe"]
        expected = (bs["hp"], bs["atk"], bs["def"], bs["spa"], bs["spd"], bs["spe"], bst_calc)
        if (hp, atk, df, spa, spd, spe, bst) != expected:
            print(f"[STAT-ERR] L{i}: #{pid} {pname} got {(hp,atk,df,spa,spd,spe,bst)} expected {expected}")
            stat_errors += 1
        stat_checked += 1

print(f"Pokemon stat rows verified: {stat_checked}, errors: {stat_errors}")

# 4. Verify move cells in Battle Tables against moves_database.json
move_rx = re.compile(
    r"\*\*([A-Za-z0-9 \-]+)\*\*\s*\(([A-Za-z]+)\s*/\s*(Physical|Special|Status),\s*Pow\s*([^,]+),\s*Acc\s*([^,]+),\s*PP\s*(\d+)\)"
)
move_checked = 0
move_errors = 0
for i, l in enumerate(lines, 1):
    for m in move_rx.finditer(l):
        mname, mtype, mcat, mpow, macc, mpp = m.groups()
        norm = mname.strip().lower().replace("-", " ")
        mj = moves_by_norm.get(norm)
        if not mj:
            print(f"[MOVE-ERR] L{i}: {mname} not in moves_database.json")
            move_errors += 1
            continue
        exp_type = mj["type"].capitalize()
        exp_cat = mj["category"].capitalize()
        exp_pow = "—" if mj["power"] is None else str(mj["power"])
        exp_acc = "—" if mj["accuracy"] is None else f"{mj['accuracy']}%"
        exp_pp = str(mj["pp"])
        if (mtype, mcat, mpow.strip(), macc.strip(), mpp) != (exp_type, exp_cat, exp_pow, exp_acc, exp_pp):
            print(f"[MOVE-ERR] L{i}: {mname} got {(mtype,mcat,mpow,macc,mpp)} expected {(exp_type,exp_cat,exp_pow,exp_acc,exp_pp)}")
            move_errors += 1
        move_checked += 1

print(f"Battle move entries verified: {move_checked}, errors: {move_errors}")

# 5. Verify TM / BFS table single-move rows against moves_database.json
tm_row_rx = re.compile(
    r"^\|\s*\*\*(TM\d+B?|BFS-\d+[^*]*|TUTOR-[GFW])\*\*[^|]*\|\s*\*\*([A-Za-z0-9 \-]+)\*\*\s*\|\s*([A-Za-z]+)\s*\([^)]+\)\s*\|\s*(Physical|Special|Status)\s*\([^)]+\)\s*\|\s*([^|]+)\|\s*([^|]+)\|\s*(\d+)\s*\|"
)
tm_checked = 0
tm_errors = 0
for i, l in enumerate(lines, 1):
    m = tm_row_rx.match(l)
    if m:
        code, mname, mtype, mcat, mpow, macc, mpp = m.groups()
        norm = mname.strip().lower().replace("-", " ")
        mj = moves_by_norm.get(norm)
        if not mj:
            print(f"[TM-ERR] L{i}: {code} {mname} not in moves_database.json")
            tm_errors += 1
            continue
        exp_type = mj["type"].capitalize()
        exp_cat = mj["category"].capitalize()
        exp_pow = "—" if mj["power"] is None else str(mj["power"])
        exp_acc = "—" if mj["accuracy"] is None else f"{mj['accuracy']}%"
        exp_pp = str(mj["pp"])
        if (mtype, mcat, mpow.strip(), macc.strip(), mpp.strip()) != (exp_type, exp_cat, exp_pow, exp_acc, exp_pp):
            print(f"[TM-ERR] L{i}: {code} {mname} got {(mtype,mcat,mpow.strip(),macc.strip(),mpp.strip())} expected {(exp_type,exp_cat,exp_pow,exp_acc,exp_pp)}")
            tm_errors += 1
        tm_checked += 1

print(f"TM/BFS/Tutor table single-move rows verified: {tm_checked}, errors: {tm_errors}")
print(f"TOTAL ISSUES: {issues + stat_errors + move_errors + tm_errors}")
