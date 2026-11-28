#!/usr/bin/env python3
"""
Download official Pokémon Back-Normal & Back-Shiny transparent PNG sprites
from PokemonDB (Gen 1-5 Black/White 96x96 sprites, covering 151 Kanto + 23 Cross-Gen
= 174 of 181 playable species, up to 649 National species) and sync into
apps/client-pc/public/assets/pokemon/ and apps/client-mobile/public/assets/pokemon/.
Zero third-party dependencies.
"""

import concurrent.futures
import json
import os
import shutil
import sys
import time
import urllib.error
import urllib.request
from typing import Any, Dict, List, Optional, Tuple

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
PDB_JSON = os.path.join(ROOT, "data", "pokemondb", "pokemondb_national_1025.json")
ASSETS_BACK_NORM = os.path.join(ROOT, "assets", "pokemondb", "sprites", "back-normal")
ASSETS_BACK_SHINY = os.path.join(ROOT, "assets", "pokemondb", "sprites", "back-shiny")
PC_PUB = os.path.join(ROOT, "apps", "client-pc", "public", "assets", "pokemon")
MOB_PUB = os.path.join(ROOT, "apps", "client-mobile", "public", "assets", "pokemon")

PNG_SIG = b"\x89PNG\r\n\x1a\n"
HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
    "Accept": "image/png,image/*;q=0.9,*/*;q=0.8",
    "Referer": "https://pokemondb.net/sprites",
}


def is_valid_png(path: str) -> bool:
    if not os.path.isfile(path) or os.path.getsize(path) < 100:
        return False
    with open(path, "rb") as f:
        hdr = f.read(24)
    return len(hdr) >= 24 and hdr[:8] == PNG_SIG


def download_first(urls: List[str], dest: str) -> bool:
    if is_valid_png(dest):
        return True
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    for url in urls:
        for attempt in range(3):
            req = urllib.request.Request(url, headers=HEADERS)
            try:
                with urllib.request.urlopen(req, timeout=20) as r:
                    data = r.read()
                if len(data) >= 24 and data[:8] == PNG_SIG:
                    tmp = f"{dest}.{os.getpid()}.tmp"
                    with open(tmp, "wb") as f:
                        f.write(data)
                    os.replace(tmp, dest)
                    return True
                break
            except urllib.error.HTTPError as e:
                if e.code == 404:
                    break
                time.sleep(0.5 * (attempt + 1))
            except Exception:
                time.sleep(0.5 * (attempt + 1))
    return False


def sync_dir(src: str, dst: str) -> int:
    os.makedirs(dst, exist_ok=True)
    copied = 0
    for fn in os.listdir(src):
        sp = os.path.join(src, fn)
        if not os.path.isfile(sp):
            continue
        dp = os.path.join(dst, fn)
        if os.path.isfile(dp) and os.path.getsize(dp) == os.path.getsize(sp):
            continue
        shutil.copy2(sp, dp)
        copied += 1
    return copied


def main() -> int:
    t0 = time.time()
    with open(PDB_JSON, "r", encoding="utf-8") as f:
        national: List[Dict[str, Any]] = json.load(f)

    # Gen 1-5 (#0001..#0649) have official Black/White pixel back sprites;
    # also check PokeAPI raw GitHub back sprites for all 1..649 as fallback!
    targets = [e for e in national if e["id"] <= 649]
    os.makedirs(ASSETS_BACK_NORM, exist_ok=True)
    os.makedirs(ASSETS_BACK_SHINY, exist_ok=True)

    def fetch_one(entry: Dict[str, Any]) -> Tuple[int, bool, bool]:
        pid = entry["id"]
        zid = entry["zukan_id"]
        stems = []
        for s in (entry.get("sprite_stem"), entry.get("pokemondb_slug")):
            if s and s not in stems:
                stems.append(s)

        norm_urls = [
            f"https://img.pokemondb.net/sprites/black-white/back-normal/{s}.png" for s in stems
        ] + [
            f"https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/back/{pid}.png"
        ]
        shiny_urls = [
            f"https://img.pokemondb.net/sprites/black-white/back-shiny/{s}.png" for s in stems
        ] + [
            f"https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/back/shiny/{pid}.png"
        ]

        ok_n = download_first(norm_urls, os.path.join(ASSETS_BACK_NORM, f"{zid}.png"))
        ok_s = download_first(shiny_urls, os.path.join(ASSETS_BACK_SHINY, f"{zid}.png"))
        return pid, ok_n, ok_s

    ok_norm = 0
    ok_shiny = 0
    with concurrent.futures.ThreadPoolExecutor(max_workers=20) as pool:
        for pid, n_ok, s_ok in pool.map(fetch_one, targets):
            if n_ok:
                ok_norm += 1
            if s_ok:
                ok_shiny += 1

    # Sync to both PC and Mobile clients
    pc_n = sync_dir(ASSETS_BACK_NORM, os.path.join(PC_PUB, "back-normal"))
    pc_s = sync_dir(ASSETS_BACK_SHINY, os.path.join(PC_PUB, "back-shiny"))
    mob_n = sync_dir(ASSETS_BACK_NORM, os.path.join(MOB_PUB, "back-normal"))
    mob_s = sync_dir(ASSETS_BACK_SHINY, os.path.join(MOB_PUB, "back-shiny"))

    print(json.dumps({
        "elapsed_sec": round(time.time() - t0, 2),
        "targets_gen1_5": len(targets),
        "back_normal_ok": ok_norm,
        "back_shiny_ok": ok_shiny,
        "synced_pc": {"normal": pc_n, "shiny": pc_s},
        "synced_mobile": {"normal": mob_n, "shiny": mob_s},
    }, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
