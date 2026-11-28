import json
import re
from pathlib import Path

ROOT = Path(r"e:\Project\Pokemon\docs\plan")
text06 = (ROOT / "06_pokedex_121_181.md").read_text(encoding="utf-8")
lines06 = text06.splitlines()
lines07 = (ROOT / "07_moves_tms_and_abilities.md").read_text(encoding="utf-8").splitlines()

roster = json.loads((ROOT / "data/pokemon_roster.json").read_text(encoding="utf-8"))
moves_db = json.loads((ROOT / "data/moves_database.json").read_text(encoding="utf-8"))
abilities_db = json.loads((ROOT / "data/abilities_database.json").read_text(encoding="utf-8"))
types_18 = json.loads((ROOT / "data/types_18.json").read_text(encoding="utf-8"))

errors = []
warnings = []

def norm(s):
    return s.lower().replace("-", " ").strip()

# 1. Verified 60 Core TMs (07 Sec 2.1 cross-module standard matching 01/04/05) & 23 Extended TMs (07 Sec 2.3)
CORE_TM_LIST = [
    ("TM39", "Rock Tomb"), ("TM03", "Water Pulse"), ("TM34", "Shock Wave"), ("TM19", "Giga Drain"),
    ("TM36", "Sludge Bomb"), ("TM06", "Toxic"), ("TM04", "Calm Mind"), ("TM38", "Fire Blast"),
    ("TM26", "Earthquake"), ("TM17", "Protect"), ("TM90", "Substitute"), ("TM16", "Light Screen"),
    ("TM33", "Reflect"), ("TM11", "Sunny Day"), ("TM18", "Rain Dance"), ("TM37", "Sandstorm"),
    ("TM07B", "Snowscape"), ("TM73", "Thunder Wave"), ("TM61", "Will O Wisp"), ("TM24", "Thunderbolt"),
    ("TM13", "Ice Beam"), ("TM35", "Flamethrower"), ("TM53", "Energy Ball"), ("TM99", "Dazzling Gleam"),
    ("TM54", "False Swipe"), ("TM09", "Bullet Seed"), ("TM28", "Dig"), ("TM31", "Brick Break"),
    ("TM12", "Taunt"), ("TM46", "Knock Off"), ("TM30", "Shadow Ball"), ("TM40", "Aerial Ace"),
    ("TM60", "Drain Punch"), ("TM76", "Stealth Rock"), ("TM50", "Overheat"), ("TM02", "Dragon Claw"),
    ("TM92", "Trick Room"), ("TM91", "Flash Cannon"), ("TM80", "Rock Slide"), ("TM29", "Psychic"),
    ("TM89", "U Turn"), ("TM97", "Dark Pulse"), ("TM81", "X Scissor"), ("TM105", "Close Combat"),
    ("TM106", "Freeze Dry"), ("TM107", "Heat Wave"), ("TM72", "Volt Switch"), ("TM55", "Scald"),
    ("TM59", "Dragon Pulse"), ("TM95", "Play Rough"), ("TM63", "Nasty Plot"), ("TM74", "Iron Head"),
    ("TM110", "Earth Power"), ("TM111", "Moonblast"), ("TM112", "Brave Bird"), ("TM34B", "Sludge Wave"),
    ("TM113", "Draco Meteor"), ("TM75", "Swords Dance"), ("TM88", "Body Press"), ("TM77", "Hex"),
]
EXT_TM_LIST = [
    ("TM01", "Mega Punch"), ("TM07", "Hail"), ("TM08", "Bulk Up"), ("TM08B", "Body Slam"),
    ("TM14", "Blizzard"), ("TM15", "Hyper Beam"), ("TM22", "Solar Beam"), ("TM23", "Dragon Tail"),
    ("TM25", "Thunder"), ("TM26B", "Stomping Tantrum"), ("TM52", "Focus Blast"), ("TM70", "Aurora Veil"),
    ("TM71", "Stone Edge"), ("TM78", "Bulldoze"), ("TM79", "Frost Breath"), ("TM94", "Liquidation"),
    ("TM96", "Aura Sphere"), ("TM98", "Waterfall"), ("TM100", "Metronome"), ("TM102", "Soft Boiled"),
    ("TM108", "Meteor Mash"), ("TM109", "Outrage"), ("TM114", "Hurricane"),
]
core_tm = {norm(mv): (code, mv) for code, mv in CORE_TM_LIST}
ext_tm = {norm(mv): (code, mv) for code, mv in EXT_TM_LIST}

moves_by_norm = {}
for m in moves_db:
    moves_by_norm[norm(m["name"])] = m
    moves_by_norm[norm(m["display_name"])] = m

roster_by_id = {p["id"]: p for p in roster}
expected_61 = [p["id"] for p in roster[120:]]
assert len(expected_61) == 61, f"Expected 61 pokemon, got {len(expected_61)}"

# 2. Check all 61 Pokémon headers, summary table stats, profile base stats, TM codes, Ext TM codes, learnset dups
found_profiles = []
cur_id = None
cur_name = None
sec = None
core_tm_count = 0
ext_tm_count = 0
tutor_count = 0
cat_map = {"physical": "Vật lý", "special": "Đặc biệt", "status": "Trạng thái"}

for i, l in enumerate(lines06, 1):
    m = re.match(r"^### #(\d+)\s+(.+)$", l)
    if m:
        cur_id = int(m.group(1))
        cur_name = m.group(2).strip()
        found_profiles.append(cur_id)
        sec = None
        continue
    if l.startswith("- **TM Cốt lõi khuyến nghị"):
        sec = "tm"
        continue
    if l.startswith("- **TM khuyến nghị"):
        errors.append(f"L{i}: Old TM header still present: {l}")
        sec = "tm"
        continue
    if l.startswith("- **Chiêu Mở rộng"):
        sec = "ext"
        continue
    if l.startswith("- **Bảo vật") or l.startswith("- **Vật phẩm") or l.startswith("---"):
        sec = None
        continue

    if sec == "tm" and l.startswith("  - **"):
        if "Không học TM tiêu chuẩn" in l:
            if "TM01" in l or "TM60" in l:
                errors.append(f"L{i}: Old TM01-TM60 text in no-TM note: {l}")
            continue
        mm = re.match(r"^  - \*\*(TM\w+)\s*—\s*([^*]+)\*\*\s*\(([^)]+)\)", l)
        if not mm:
            errors.append(f"L{i}: Bad TM bullet format: {l}")
            continue
        code, mv, stats = mm.groups()
        n = norm(mv)
        core_tm_count += 1
        if n not in core_tm:
            errors.append(f"L{i} #{cur_id} {cur_name}: '{mv}' is NOT in 07 Core TM 2.1!")
        elif core_tm[n][0] != code:
            errors.append(f"L{i} #{cur_id} {cur_name}: TM code mismatch for '{mv}': got {code}, expected {core_tm[n][0]}")
        # Verify stats against moves_db
        if n not in moves_by_norm:
            errors.append(f"L{i}: Move '{mv}' not in moves_database.json")
        else:
            md = moves_by_norm[n]
            exp_pow = "—" if md["power"] is None or md["power"] == 0 else str(md["power"])
            exp_acc = "—" if md["accuracy"] is None else f"{md['accuracy']}%"
            exp_str = f"{md['type'].capitalize()}, {cat_map[md['category']]}, Lực {exp_pow}, CX {exp_acc}, PP {md['pp']}"
            if stats != exp_str:
                errors.append(f"L{i} #{cur_id}: Move stat mismatch for {mv}: got [{stats}] vs [{exp_str}]")
        # Check illegal combos
        if cur_id in (147, 148) and n == "dragon claw":
            errors.append(f"L{i} #{cur_id}: Illegal Dragon Claw still present!")
        if cur_id == 197 and n == "body press":
            errors.append(f"L{i} #{cur_id}: Illegal Body Press still present!")
        # Check level-up duplicates
        lu = {m["move"].replace("-", " "): m["level"] for m in roster_by_id[cur_id]["level_up_moves"]}
        if n in lu:
            if "pokemon_roster.json" not in l:
                errors.append(f"L{i} #{cur_id} {cur_name}: Unannotated level-up duplicate '{mv}' (Lv.{lu[n]})")
            else:
                warnings.append(f"L{i} #{cur_id} {cur_name}: Annotated early/relearn level-up move '{mv}' (Lv.{lu[n]}) — OK")

    elif sec == "ext" and l.startswith("  - **"):
        mm = re.match(r"^  - \*\*(?:(TM\w+)\s*—\s*)?([^*]+)\*\*\s*\(([^)]+)\)", l)
        if not mm:
            errors.append(f"L{i}: Bad Ext bullet format: {l}")
            continue
        code, mv, stats = mm.groups()
        n = norm(mv)
        if n in core_tm:
            errors.append(f"L{i} #{cur_id} {cur_name}: Core TM '{mv}' ({core_tm[n][0]}) misfiled in Chiêu Mở rộng!")
        if n in ext_tm:
            ext_tm_count += 1
            if code != ext_tm[n][0]:
                errors.append(f"L{i} #{cur_id} {cur_name}: Extended TM '{mv}' should have code {ext_tm[n][0]}, got {code}")
        else:
            tutor_count += 1
            if code is not None:
                errors.append(f"L{i} #{cur_id} {cur_name}: Pure Tutor/Egg '{mv}' should NOT have TM code {code}")
        if n not in moves_by_norm:
            errors.append(f"L{i}: Ext Move '{mv}' not in moves_database.json")
        else:
            md = moves_by_norm[n]
            exp_pow = "—" if md["power"] is None or md["power"] == 0 else str(md["power"])
            exp_acc = "—" if md["accuracy"] is None else f"{md['accuracy']}%"
            exp_str = f"{md['type'].capitalize()}, {cat_map[md['category']]}, Lực {exp_pow}, CX {exp_acc}, PP {md['pp']}"
            if stats != exp_str and not (n == "seismic toss" and "Biến thiên" in stats):
                errors.append(f"L{i} #{cur_id}: Ext Move stat mismatch for {mv}: got [{stats}] vs [{exp_str}]")

if found_profiles != expected_61:
    errors.append(f"Profile ID mismatch: found {len(found_profiles)} vs expected 61")

# 3. Check summary table (all 61 rows match pokemon_roster.json)
summary_rows = {}
for i, l in enumerate(lines06, 1):
    m = re.match(r"^\| #(\d+) \| \*\*([^*]+)\*\* \| ([^|]+) \| ([^|]+) \| (\d+) \| (\d+) \| (\d+) \| (\d+) \| (\d+) \| (\d+) \| \*\*(\d+)\*\* \| (\d+) \|", l)
    if m:
        pid = int(m.group(1))
        stats = [int(m.group(k)) for k in range(5, 11)]
        bst = int(m.group(11))
        cap = int(m.group(12))
        summary_rows[pid] = (stats, bst, cap)
        p = roster_by_id[pid]
        bs = p["base_stats"]
        exp_stats = [bs["hp"], bs["atk"], bs["def"], bs["spa"], bs["spd"], bs["spe"]]
        if stats != exp_stats or bst != bs["bst"] or cap != p["capture_rate"]:
            errors.append(f"L{i} Summary mismatch #{pid}: got {stats}/{bst}/{cap} vs {exp_stats}/{bs['bst']}/{p['capture_rate']}")

if len(summary_rows) != 61:
    errors.append(f"Expected 61 summary table rows, found {len(summary_rows)}")

# 4. Check QA Round 2 regression checks
forbidden_patterns = [
    (r"19:00–05:00|19:00-05:00", "Wrong night window 19:00-05:00"),
    (r"18:00–05:59|18:00-05:59", "Wrong night window 18:00-05:59"),
    (r"sau `MQ-17`|Sau `MQ-17`", "Wrong Articuno SQ-21 prereq MQ-17"),
    (r"Exeggutor & Slowbro Đáy Biển ở SQ-24|Persian & Muk Bóng Đêm ở SQ-25", "Fabricated Regional Variants in SQ-24/SQ-25"),
    (r"sau sự kiện giải phóng Silph Co\. \(Saffron City — trước Tứ Đại Thiên Vương\)", "Wrong Mega Ring Silph Co. early unlock"),
    (r"lực 117 \(175\.5 sau STAB\)", "Old Gen VI Pixilate 117/175.5 Hyper Voice"),
    (r"thành hệ Fairy ×1\.3!", "Old Gen VI Pixilate x1.3 on Mega Gardevoir"),
    (r"tăng mạnh uy lực thêm 1\.3×", "Old Gen VI Pixilate 1.3x on Sylveon"),
    (r"\bTBD\b|\bTODO\b|tương tự cho các con còn lại|\.\.\.|v\.v\.", "Forbidden placeholder text"),
]
for pat, desc in forbidden_patterns:
    hits = [i for i, l in enumerate(lines06, 1) if re.search(pat, l)]
    if hits:
        errors.append(f"Forbidden pattern [{desc}] found at lines: {hits}")

# 5. Required presence checks
required_patterns = [
    (r"SAU KHI đánh bại Nhà Vô địch Elite Four lần đầu", "Mega Ring Post-Hall of Fame unlock"),
    (r"KHÔNG trao Mega Ring", "Explicit note Silph Co. does NOT give Mega Ring"),
    (r"lực \*\*108\*\* \(\*\*162\*\* sau STAB", "Sylveon Hyper Voice Gen IX 108 / 162"),
    (r"thành hệ Fairy \*\*×1\.2\*\*", "Mega Gardevoir Pixilate x1.2"),
    (r"2\.25×", "Sniper Gen IX 2.25x"),
    (r"chống giảm Độ chính xác \(Accuracy\) và bỏ qua bậc tăng Né tránh \(Evasion\)", "Illuminate Gen IX combat effect"),
    (r"kích hoạt bởi `Intimidate`", "Rattled Gen IX Intimidate trigger"),
    (r"khóa 100% Tính cách \(Nature\)", "Synchronize Gen IX 100% Nature"),
    (r"5 lượt.*8 lượt.*Damp Rock", "Drizzle 5/8 turns"),
    (r"5 lượt.*8 lượt.*Smooth Rock", "Sand Stream 5/8 turns"),
    (r"power: 0.*—", "Snowscape power:0 -> — note"),
    (r"`RQ-08`.*150/150 Kanto", "Mew Old Sea Map at RQ-08"),
    (r"4 trang Nhật ký Pokémon Mansion \(`MQ-18`\)", "Mew MQ-18 4 diary pages prereq"),
    (r"Mew Lv\.30 \(Canon", "Mew Lv.30 Canon"),
    (r"Thử thách.*Scaled Lv\.70", "Mew RQ-10 Scaled Lv.70"),
    (r"sau \*\*`MQ-14`\*\*|Sau \*\*`MQ-14`\*\*", "Articuno SQ-21 after MQ-14"),
    (r"SQ-21`–`SQ-23", "Regional variants accurate SQ-21-SQ-23 citation"),
    (r"NIGHT_20_05", "NIGHT_20_05 standardized"),
    (r"DAY_10_18", "Espeon DAY_10_18 cross-ref"),
    (r"`BFS-02`–`BFS-06`", "BFS cross-reference to 02 Section 0.2"),
    (r"Phòng Lab Celadon \(Celadon Dept\. Store\) & Seven Island Evolution Lab", "SQ-18 full location"),
]
for pat, desc in required_patterns:
    if not re.search(pat, text06):
        errors.append(f"Missing required update [{desc}]")

# Check Synchronize count across the 4 profiles (Mew, Espeon, Umbreon, Gardevoir)
sync_hits = [i for i, l in enumerate(lines06, 1) if "Synchronize — Đồng Bộ" in l and "100% Tính cách" in l]
if len(sync_hits) != 4:
    errors.append(f"Expected 4 Synchronize Gen IX updates (Mew/Espeon/Umbreon/Gardevoir), found {len(sync_hits)}: {sync_hits}")

# 6. Deep check: All 61 profile Base Stats tables, Level-up move rows, and prose TM mentions
profile_bs = 0
lu_checked = 0
cur_pid = None
non_bullet_tms = []
for i, l in enumerate(lines06, 1):
    mh = re.match(r"^### #(\d+)\s+(.+)$", l)
    if mh:
        cur_pid = int(mh.group(1))
        continue
    if not l.startswith("  - **TM") and re.search(r"\bTM\d+", l):
        non_bullet_tms.append((i, l.strip()[:160]))
    if cur_pid is None:
        continue
    mb = re.match(r"^\| (\d+) \| (\d+) \| (\d+) \| (\d+) \| (\d+) \| (\d+) \| \*\*(\d+)\*\* \|$", l)
    if mb:
        profile_bs += 1
        vals = [int(mb.group(k)) for k in range(1, 8)]
        bs = roster_by_id[cur_pid]["base_stats"]
        exp = [bs["hp"], bs["atk"], bs["def"], bs["spa"], bs["spd"], bs["spe"], bs["bst"]]
        if vals != exp:
            errors.append(f"L{i} #{cur_pid} BaseStats table mismatch: {vals} vs {exp}")
    ml = re.match(r"^\| (Lv\.\d+|Tiến hóa \(Lv\.0\)) \| \*\*([^*]+)\*\* \| ([A-Za-z]+) \([^)]+\) \| (Vật lý|Đặc biệt|Trạng thái) \| ([^|]+) \| ([^|]+) \| (\d+) \|", l)
    if ml:
        lu_checked += 1
        lv_str, mv_name, tp, cat, pw, acc, pp = [x.strip() for x in ml.groups()]
        lv = 0 if "Lv.0" in lv_str else int(lv_str.replace("Lv.", ""))
        n = norm(mv_name)
        p_lu = [(x["level"], x["move"].replace("-", " ")) for x in roster_by_id[cur_pid]["level_up_moves"]]
        if (lv, n) not in p_lu:
            errors.append(f"L{i} #{cur_pid} level-up move not in JSON: ({lv}, {n})")
        md = moves_by_norm.get(n)
        if not md:
            errors.append(f"L{i} #{cur_pid} level-up move missing from moves_db: {n}")
        else:
            if md["type"].capitalize() != tp or cat_map[md["category"]] != cat or str(md["pp"]) != pp:
                errors.append(f"L{i} #{cur_pid} level-up {mv_name} mismatch type/cat/pp")
            exp_acc = "—" if md["accuracy"] is None else f"{md['accuracy']}%"
            if acc != exp_acc:
                errors.append(f"L{i} #{cur_pid} level-up {mv_name} acc mismatch: {acc} vs {exp_acc}")
            if md["power"] is not None and md["power"] != 0 and pw != str(md["power"]):
                errors.append(f"L{i} #{cur_pid} level-up {mv_name} pow mismatch: {pw} vs {md['power']}")

if profile_bs != 61:
    errors.append(f"Expected 61 profile BaseStats tables, found {profile_bs}")

print("=== VERIFICATION REPORT FOR 06_pokedex_121_181.md ===")
print(f"Profiles verified: {len(found_profiles)}/61")
print(f"Summary table rows verified: {len(summary_rows)}/61")
print(f"Profile BaseStats tables verified: {profile_bs}/61")
print(f"Level-up move rows verified: {lu_checked}")
print(f"Core TM bullets verified (100% match 07 Sec 2.1): {core_tm_count}")
print(f"Extended 23 TM bullets verified (100% match 07 Sec 2.3): {ext_tm_count}")
print(f"Pure Tutor/Egg Move bullets verified: {tutor_count}")
print(f"Synchronize Gen IX profiles verified: {len(sync_hits)}/4")
print(f"Non-bullet TM mentions ({len(non_bullet_tms)}):")
for ln, txt in non_bullet_tms:
    print(f"  [TM-PROSE] L{ln}: {txt}")
print(f"Warnings ({len(warnings)}):")
for w in warnings:
    print("  [WARN]", w)
print(f"Errors ({len(errors)}):")
for e in errors:
    print("  [ERR]", e)

if errors:
    raise SystemExit(1)
print("\nALL CHECKS PASSED 100%!")
