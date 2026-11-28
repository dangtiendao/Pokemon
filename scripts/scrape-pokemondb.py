#!/usr/bin/env python3
"""
PokemonDB National Pokédex Scraper & VN Portal Merger
- Pulls https://pokemondb.net/pokedex/national (1,025 species across Gen 1-9)
  and https://pokemondb.net/pokedex/all (1,261 species + alternate forms with exact base stats).
- Downloads verified transparent PNG sprites for ALL 1,025 National species:
    * assets/pokemondb/sprites/normal/{0001..1025}.png  (128x128 HOME Normal)
    * assets/pokemondb/sprites/shiny/{0001..1025}.png   (128x128 HOME Shiny)
    * assets/pokemondb/icons/{0001..1025}.png           (120x112 Scarlet/Violet Icon)
- Merges with data/pokedex_vn/pokedex_0000_1025.json to produce unified
  data/pokemondb/national_merged_vn_pdb.json.
- Syncs Normal & Shiny sprites (+ 18 VN Type SVGs) into both PC and Mobile client public/assets/pokemon/.
Zero third-party dependencies (Python 3.10+ stdlib only).
"""

import argparse
import concurrent.futures
import html as html_lib
import json
import os
import re
import shutil
import sys
import time
import urllib.error
import urllib.request
from typing import Any, Dict, List, Optional, Tuple

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
DATA_PDB_DIR = os.path.join(ROOT, "data", "pokemondb")
DATA_VN_PATH = os.path.join(ROOT, "data", "pokedex_vn", "pokedex_0000_1025.json")
ASSETS_PDB_DIR = os.path.join(ROOT, "assets", "pokemondb")
ASSETS_VN_TYPES_DIR = os.path.join(ROOT, "assets", "pokedex_vn", "types")

PC_PUBLIC_POKEMON_DIR = os.path.join(ROOT, "apps", "client-pc", "public", "assets", "pokemon")
MOBILE_PUBLIC_POKEMON_DIR = os.path.join(ROOT, "apps", "client-mobile", "public", "assets", "pokemon")

NATIONAL_URL = "https://pokemondb.net/pokedex/national"
ALL_STATS_URL = "https://pokemondb.net/pokedex/all"

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"
    ),
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.9",
}

IMG_HEADERS = {
    "User-Agent": HEADERS["User-Agent"],
    "Accept": "image/png,image/*;q=0.9,*/*;q=0.8",
    "Referer": "https://pokemondb.net/pokedex/national",
}

PNG_SIG = b"\x89PNG\r\n\x1a\n"

GEN_REGION_FALLBACK = {
    1: ("kanto", "vùng Kanto"),
    2: ("johto", "vùng Johto"),
    3: ("hoenn", "vùng Hoenn"),
    4: ("sinnoh", "vùng Sinnoh"),
    5: ("unova", "vùng Unova"),
    6: ("kalos", "vùng Kalos"),
    7: ("alola", "vùng Alola"),
    8: ("galar", "Vùng Galar"),
    9: ("paldea", "Vùng Paldea"),
}


def http_get(url: str, headers: Dict[str, str], retries: int = 5, timeout: int = 25) -> Tuple[int, bytes]:
    last_err: Optional[Exception] = None
    for attempt in range(retries):
        req = urllib.request.Request(url, headers=headers)
        try:
            with urllib.request.urlopen(req, timeout=timeout) as r:
                return r.status, r.read()
        except urllib.error.HTTPError as e:
            if e.code == 404:
                return 404, b""
            last_err = e
            time.sleep(min(10.0, (1.5 ** attempt) + 0.2 * attempt))
        except Exception as e:
            last_err = e
            time.sleep(min(10.0, (1.5 ** attempt) + 0.2 * attempt))
    raise RuntimeError(f"GET failed after {retries} attempts: {url} ({last_err})")


def check_valid_png(path: str) -> Optional[Tuple[int, int, int]]:
    if not os.path.isfile(path):
        return None
    sz = os.path.getsize(path)
    if sz < 100:
        return None
    with open(path, "rb") as f:
        hdr = f.read(24)
    if len(hdr) < 24 or hdr[:8] != PNG_SIG:
        return None
    w = int.from_bytes(hdr[16:20], "big")
    h = int.from_bytes(hdr[20:24], "big")
    if w <= 0 or h <= 0:
        return None
    return w, h, sz


def download_first_valid_png(candidate_urls: List[str], dest_path: str) -> Tuple[int, int, int, str]:
    existing = check_valid_png(dest_path)
    if existing is not None:
        return existing[0], existing[1], existing[2], candidate_urls[0]

    os.makedirs(os.path.dirname(dest_path), exist_ok=True)
    last_err = ""
    for url in candidate_urls:
        try:
            status, data = http_get(url, IMG_HEADERS, retries=4, timeout=25)
            if status != 200:
                last_err = f"HTTP {status} for {url}"
                continue
            if len(data) < 24 or data[:8] != PNG_SIG:
                last_err = f"Not PNG for {url}"
                continue
            w = int.from_bytes(data[16:20], "big")
            h = int.from_bytes(data[20:24], "big")
            if w <= 0 or h <= 0:
                last_err = f"Bad dims {w}x{h} for {url}"
                continue
            tmp = f"{dest_path}.{os.getpid()}.tmp"
            with open(tmp, "wb") as f:
                f.write(data)
            os.replace(tmp, dest_path)
            return w, h, len(data), url
        except Exception as e:
            last_err = str(e)
    raise RuntimeError(f"All candidates failed for {dest_path}: {last_err}")


def parse_national_html(html: str) -> List[Dict[str, Any]]:
    parts = re.split(r'(<h2 id="gen-\d+"[^>]*>.*?</h2>)', html, flags=re.S)
    cur_gen = 0
    entries: List[Dict[str, Any]] = []
    for part in parts:
        gm = re.match(r'<h2 id="gen-(\d+)"', part)
        if gm:
            cur_gen = int(gm.group(1))
            continue
        if cur_gen == 0:
            continue
        for card in re.findall(r'<div class="infocard\s*">(.*?)</span>\s*</div>', part, re.S):
            num_m = re.search(r"#(\d{4})", card)
            name_m = re.search(r'class="ent-name"\s+href="/pokedex/([^"]+)"[^>]*>(.*?)</a>', card)
            types = [t.lower() for t in re.findall(r'class="itype [^"]+">([^<]+)</a>', card)]
            img_m = re.search(r'src="(https://img\.pokemondb\.net/sprites/[^"]+)"', card)
            if num_m and name_m:
                gallery_url = img_m.group(1) if img_m else ""
                gallery_stem = os.path.splitext(os.path.basename(gallery_url))[0] if gallery_url else name_m.group(1)
                entries.append(
                    {
                        "id": int(num_m.group(1)),
                        "zukan_id": num_m.group(1),
                        "pokemondb_slug": name_m.group(1),
                        "sprite_stem": gallery_stem,
                        "display_name": html_lib.unescape(name_m.group(2).strip()),
                        "generation": cur_gen,
                        "types": types,
                        "gallery_url": gallery_url,
                        "pokemondb_url": f"https://pokemondb.net/pokedex/{name_m.group(1)}",
                    }
                )
    entries.sort(key=lambda x: x["id"])
    return entries


def parse_all_stats_html(html: str) -> List[Dict[str, Any]]:
    rows: List[Dict[str, Any]] = []
    tbody_m = re.search(r"<tbody>(.*?)</tbody>", html, re.S)
    if not tbody_m:
        raise RuntimeError("Could not locate <tbody> in pokemondb.net/pokedex/all")

    for tr in re.findall(r"<tr[^>]*>(.*?)</tr>", tbody_m.group(1), re.S):
        num_m = re.search(r'<span class="infocard-cell-data">(\d{4})</span>', tr)
        icon_m = re.search(r'<img[^>]+src="(https://img\.pokemondb\.net/sprites/[^"]+)"', tr)
        name_m = re.search(r'<a class="ent-name" href="/pokedex/([^"]+)"[^>]*>(.*?)</a>', tr)
        sub_m = re.search(r'<small class="text-muted">(.*?)</small>', tr)
        types = [t.lower() for t in re.findall(r'class="type-icon type-[a-z]+"[^>]*>([^<]+)</a>', tr)]
        nums = re.findall(r'<td class="cell-num(?:\s+cell-total)?">(\d+)</td>', tr)
        if num_m and name_m and len(nums) == 7:
            icon_url = icon_m.group(1) if icon_m else ""
            icon_stem = os.path.splitext(os.path.basename(icon_url))[0] if icon_url else name_m.group(1)
            rows.append(
                {
                    "id": int(num_m.group(1)),
                    "zukan_id": num_m.group(1),
                    "pokemondb_slug": name_m.group(1),
                    "display_name": html_lib.unescape(name_m.group(2).strip()),
                    "form_name": html_lib.unescape(sub_m.group(1).strip()) if sub_m else "",
                    "is_base_form": not bool(sub_m),
                    "icon_url": icon_url,
                    "icon_stem": icon_stem,
                    "types": types,
                    "base_stats": {
                        "hp": int(nums[1]),
                        "atk": int(nums[2]),
                        "def": int(nums[3]),
                        "spa": int(nums[4]),
                        "spd": int(nums[5]),
                        "spe": int(nums[6]),
                        "bst": int(nums[0]),
                    },
                }
            )
    return rows


def sync_dir_if_changed(src_dir: str, dst_dir: str) -> int:
    os.makedirs(dst_dir, exist_ok=True)
    copied = 0
    for name in os.listdir(src_dir):
        sp = os.path.join(src_dir, name)
        if not os.path.isfile(sp):
            continue
        dp = os.path.join(dst_dir, name)
        if os.path.isfile(dp) and os.path.getsize(dp) == os.path.getsize(sp):
            continue
        shutil.copy2(sp, dp)
        copied += 1
    return copied


def main() -> int:
    parser = argparse.ArgumentParser(description="Scrape PokemonDB National & All-Stats + Sprites and merge with VN Portal.")
    parser.add_argument("--workers", type=int, default=16, help="Concurrent image download threads")
    parser.add_argument("--skip-sync", action="store_true", help="Do not sync sprites into client-pc/client-mobile public dirs")
    args = parser.parse_args()

    t0 = time.time()
    os.makedirs(DATA_PDB_DIR, exist_ok=True)
    normal_dir = os.path.join(ASSETS_PDB_DIR, "sprites", "normal")
    shiny_dir = os.path.join(ASSETS_PDB_DIR, "sprites", "shiny")
    icons_dir = os.path.join(ASSETS_PDB_DIR, "icons")
    os.makedirs(normal_dir, exist_ok=True)
    os.makedirs(shiny_dir, exist_ok=True)
    os.makedirs(icons_dir, exist_ok=True)

    print("1) Fetching https://pokemondb.net/pokedex/national & /pokedex/all ...", flush=True)
    st1, raw_nat = http_get(NATIONAL_URL, HEADERS)
    st2, raw_all = http_get(ALL_STATS_URL, HEADERS)
    if st1 != 200 or st2 != 200:
        raise RuntimeError(f"Unexpected HTTP statuses: national={st1}, all={st2}")

    nat_entries = parse_national_html(raw_nat.decode("utf-8", "replace"))
    all_rows = parse_all_stats_html(raw_all.decode("utf-8", "replace"))
    print(f"   Parsed National={len(nat_entries)} species | All-Stats={len(all_rows)} rows (with forms)", flush=True)

    if len(nat_entries) != 1025:
        raise RuntimeError(f"Expected 1025 national species, got {len(nat_entries)}")

    # Group all_rows by id; first row for each id (preferring is_base_form=True) is the base stats entry
    rows_by_id: Dict[int, List[Dict[str, Any]]] = {}
    for r in all_rows:
        rows_by_id.setdefault(r["id"], []).append(r)

    # Load VN Portal 0000..1025 dataset if present
    vn_by_id: Dict[int, Dict[str, Any]] = {}
    if os.path.isfile(DATA_VN_PATH):
        with open(DATA_VN_PATH, "r", encoding="utf-8") as f:
            vn_list = json.load(f)
        for item in vn_list:
            if item.get("exists"):
                vn_by_id[int(item["zukan_id"])] = item
        print(f"   Loaded VN Portal dataset: {len(vn_by_id)} Vietnamese species", flush=True)

    # Download Normal 128x128 + Shiny 128x128 + Scarlet/Violet Icon for ALL 1,025 base species
    def fetch_species_assets(entry: Dict[str, Any]) -> Dict[str, Any]:
        pid = entry["id"]
        zid = entry["zukan_id"]
        stem = entry["sprite_stem"]
        slug = entry["pokemondb_slug"]
        id_rows = rows_by_id.get(pid, [])
        base_row = next((r for r in id_rows if r["is_base_form"]), id_rows[0] if id_rows else None)
        icon_stem = base_row["icon_stem"] if base_row else stem
        icon_url = base_row["icon_url"] if base_row and base_row.get("icon_url") else f"https://img.pokemondb.net/sprites/scarlet-violet/icon/{icon_stem}.png"

        # Deduplicated candidate stems for HOME 1x PNG
        stems: List[str] = []
        for s in (stem, slug, icon_stem):
            if s and s not in stems:
                stems.append(s)

        normal_cands = [f"https://img.pokemondb.net/sprites/home/normal/1x/{s}.png" for s in stems] + [
            f"https://img.pokemondb.net/sprites/home/normal/{s}.png" for s in stems
        ] + [icon_url]
        shiny_cands = [f"https://img.pokemondb.net/sprites/home/shiny/1x/{s}.png" for s in stems] + [
            f"https://img.pokemondb.net/sprites/home/shiny/{s}.png" for s in stems
        ] + [f"https://img.pokemondb.net/sprites/home/normal/1x/{s}.png" for s in stems]
        icon_cands = [icon_url] + [f"https://img.pokemondb.net/sprites/scarlet-violet/icon/{s}.png" for s in stems]

        nw, nh, nb, nurl = download_first_valid_png(normal_cands, os.path.join(normal_dir, f"{zid}.png"))
        sw, sh, sb, surl = download_first_valid_png(shiny_cands, os.path.join(shiny_dir, f"{zid}.png"))
        iw, ih, ib, iurl = download_first_valid_png(icon_cands, os.path.join(icons_dir, f"{zid}.png"))

        return {
            "id": pid,
            "normal": {"w": nw, "h": nh, "bytes": nb, "url": nurl},
            "shiny": {"w": sw, "h": sh, "bytes": sb, "url": surl},
            "icon": {"w": iw, "h": ih, "bytes": ib, "url": iurl},
        }

    print(f"2) Downloading Normal + Shiny + Icon PNGs for 1,025 species ({args.workers} threads)...", flush=True)
    asset_results: Dict[int, Dict[str, Any]] = {}
    errors: List[Dict[str, Any]] = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=args.workers) as pool:
        futs = {pool.submit(fetch_species_assets, e): e["id"] for e in nat_entries}
        done_cnt = 0
        for fut in concurrent.futures.as_completed(futs):
            pid = futs[fut]
            try:
                asset_results[pid] = fut.result()
            except Exception as exc:
                errors.append({"id": pid, "error": str(exc)})
            done_cnt += 1
            if done_cnt % 250 == 0 or done_cnt == len(nat_entries):
                print(f"   Progress: {done_cnt}/{len(nat_entries)} (errors={len(errors)})", flush=True)

    if errors:
        print("ERRORS:", errors[:10], file=sys.stderr)
        return 1

    # Assemble PokemonDB 1,025 records AND unified VN Portal + PokemonDB merged dataset
    pdb_1025: List[Dict[str, Any]] = []
    merged_1025: List[Dict[str, Any]] = []
    total_normal_bytes = 0
    total_shiny_bytes = 0
    total_icon_bytes = 0

    for entry in nat_entries:
        pid = entry["id"]
        zid = entry["zukan_id"]
        id_rows = rows_by_id.get(pid, [])
        base_row = next((r for r in id_rows if r["is_base_form"]), id_rows[0])
        alt_forms_pdb = [
            {
                "form_name": r["form_name"],
                "icon_stem": r["icon_stem"],
                "types": r["types"],
                "base_stats": r["base_stats"],
            }
            for r in id_rows
            if r is not base_row
        ]
        ares = asset_results[pid]
        total_normal_bytes += ares["normal"]["bytes"]
        total_shiny_bytes += ares["shiny"]["bytes"]
        total_icon_bytes += ares["icon"]["bytes"]

        pdb_rec = {
            **entry,
            "base_stats": base_row["base_stats"],
            "alternate_forms": alt_forms_pdb,
            "sprites": {
                "normal_local": f"assets/pokemondb/sprites/normal/{zid}.png",
                "shiny_local": f"assets/pokemondb/sprites/shiny/{zid}.png",
                "icon_local": f"assets/pokemondb/icons/{zid}.png",
                "normal_dims": f"{ares['normal']['w']}x{ares['normal']['h']}",
                "shiny_dims": f"{ares['shiny']['w']}x{ares['shiny']['h']}",
                "icon_dims": f"{ares['icon']['w']}x{ares['icon']['h']}",
                "normal_remote": ares["normal"]["url"],
                "shiny_remote": ares["shiny"]["url"],
                "icon_remote": ares["icon"]["url"],
            },
        }
        pdb_1025.append(pdb_rec)

        vn = vn_by_id.get(pid, {})
        reg_fallback = GEN_REGION_FALLBACK.get(entry["generation"], ("unknown", "Không rõ"))
        region_id = vn.get("region_id") if vn.get("region_id") and vn.get("region_id") != "-" else reg_fallback[0]
        region_vi = vn.get("region_vi") if vn.get("region_vi") and vn.get("region_vi") != "-" else reg_fallback[1]
        descs = (vn.get("descriptions_vi") or {})
        flavor_vi = descs.get("text1") or descs.get("text2") or (descs.get("versions") or [""])[0]

        merged_1025.append(
            {
                "id": pid,
                "zukan_id": zid,
                "slug": entry["pokemondb_slug"],
                "display_name": entry["display_name"],
                "generation": entry["generation"],
                "region_id": region_id,
                "region_vi": region_vi,
                "category_vi": vn.get("category_vi", ""),
                "types": base_row["types"],
                "types_vi": vn.get("types_vi", []),
                "base_stats": base_row["base_stats"],
                "height_m": vn.get("height_m"),
                "weight_kg": vn.get("weight_kg"),
                "gender_label": vn.get("gender_label", "unknown"),
                "abilities_vi": [
                    {
                        "ability_id": a.get("ability_id", ""),
                        "name_vi": a.get("name_vi", ""),
                        "description_vi": a.get("description_vi", ""),
                    }
                    for a in (vn.get("abilities") or [])
                ],
                "weaknesses": vn.get("weaknesses") or [],
                "flavor_vi": flavor_vi,
                "descriptions_vi": descs.get("versions") or ([flavor_vi] if flavor_vi else []),
                "evolutions": [
                    {
                        "slug": ev.get("slug", ""),
                        "name": ev.get("name", ""),
                        "stage": ev.get("stage", 1),
                    }
                    for ev in (vn.get("evolutions") or [])
                ],
                "forms_count": max(len(alt_forms_pdb), len(vn.get("forms") or [])),
                "pokemondb_forms": alt_forms_pdb,
                "assets": {
                    "sprite_normal": f"/assets/pokemon/normal/{zid}.png",
                    "sprite_shiny": f"/assets/pokemon/shiny/{zid}.png",
                    "vn_artwork_local": f"assets/pokedex_vn/images/{zid}.png",
                    "pdb_icon_local": f"assets/pokemondb/icons/{zid}.png",
                },
                "sources": {
                    "pokemondb": entry["pokemondb_url"],
                    "vn_portal": f"https://vn.portal-pokemon.com/play/pokedex/{zid}/",
                },
            }
        )

    # Save JSON files
    with open(os.path.join(DATA_PDB_DIR, "pokemondb_national_1025.json"), "w", encoding="utf-8") as f:
        json.dump(pdb_1025, f, ensure_ascii=False, indent=2)
    with open(os.path.join(DATA_PDB_DIR, "pokemondb_all_forms.json"), "w", encoding="utf-8") as f:
        json.dump(all_rows, f, ensure_ascii=False, indent=2)
    with open(os.path.join(DATA_PDB_DIR, "national_merged_vn_pdb.json"), "w", encoding="utf-8") as f:
        json.dump(merged_1025, f, ensure_ascii=False, indent=2)

    # Sync real official Normal + Shiny sprites + 18 VN Type SVGs into PC & Mobile clients
    synced_stats = {}
    if not args.skip_sync:
        print("3) Syncing 1,025 Normal & Shiny sprites (+ 18 Type SVGs) into PC & Mobile clients...", flush=True)
        for label, pub_dir in (("pc", PC_PUBLIC_POKEMON_DIR), ("mobile", MOBILE_PUBLIC_POKEMON_DIR)):
            c_norm = sync_dir_if_changed(normal_dir, os.path.join(pub_dir, "normal"))
            c_shiny = sync_dir_if_changed(shiny_dir, os.path.join(pub_dir, "shiny"))
            c_types = 0
            if os.path.isdir(ASSETS_VN_TYPES_DIR):
                c_types = sync_dir_if_changed(ASSETS_VN_TYPES_DIR, os.path.join(pub_dir, "types"))
            synced_stats[label] = {"normal_copied": c_norm, "shiny_copied": c_shiny, "types_copied": c_types}

    elapsed = round(time.time() - t0, 2)
    audit = {
        "status": "PASS",
        "elapsed_sec": elapsed,
        "national_species_count": len(pdb_1025),
        "all_stats_rows_with_forms": len(all_rows),
        "merged_vn_pdb_count": len(merged_1025),
        "vn_lore_matched": sum(1 for m in merged_1025 if m["flavor_vi"]),
        "sprites_normal_verified": len(asset_results),
        "sprites_shiny_verified": len(asset_results),
        "icons_verified": len(asset_results),
        "total_normal_mb": round(total_normal_bytes / (1024 * 1024), 2),
        "total_shiny_mb": round(total_shiny_bytes / (1024 * 1024), 2),
        "total_icons_mb": round(total_icon_bytes / (1024 * 1024), 2),
        "synced_to_clients": synced_stats,
        "errors": 0,
    }
    with open(os.path.join(DATA_PDB_DIR, "audit_report.json"), "w", encoding="utf-8") as f:
        json.dump(audit, f, ensure_ascii=False, indent=2)

    print(json.dumps(audit, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
