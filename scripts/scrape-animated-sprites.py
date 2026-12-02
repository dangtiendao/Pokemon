#!/usr/bin/env python3
"""
Scrape & pack animated Pokémon GIFs (Gen 5 Black/White Pixel Animated #0001-#0649
+ Showdown Animated #0650-#1025 & 326 Alternate Forms) into compressed horizontal
spritesheet PNG strips + anim_frames.json for PixelAssetManager battle rendering.

Requires Pillow (`pip install pillow`) when downloading/packing real GIFs;
`--dry-run` works with stdlib alone to validate manifest layout & slugs.
"""

from __future__ import annotations

import argparse
import concurrent.futures
import io
import json
import os
import shutil
import time
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

ROOT = Path(r"e:\Project\Pokemon")
PDB_JSON = ROOT / "data" / "pokemondb" / "pokemondb_national_1025.json"
ROSTER_JSON = ROOT / "docs" / "plan" / "data" / "pokemon_roster.json"
FORMS_JSON = ROOT / "docs" / "plan" / "data" / "pokemon_forms.json"

SRC_ANIM_DIR = ROOT / "assets" / "pokemondb" / "sprites" / "animated"
PC_ANIM_DIR = ROOT / "apps" / "client-pc" / "public" / "assets" / "pokemon" / "animated"
MOB_ANIM_DIR = ROOT / "apps" / "client-mobile" / "public" / "assets" / "pokemon" / "animated"
PC_MANIFEST = ROOT / "apps" / "client-pc" / "public" / "assets" / "pokemon" / "anim_frames.json"
MOB_MANIFEST = ROOT / "apps" / "client-mobile" / "public" / "assets" / "pokemon" / "anim_frames.json"

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) PokemonAnimatedSync/1.0",
    "Accept": "image/gif,image/png,*/*;q=0.8",
}


def load_species_list() -> List[Dict[str, Any]]:
    if PDB_JSON.is_file():
        data = json.loads(PDB_JSON.read_text(encoding="utf-8"))
        return [
            {
                "id": int(item.get("id") or item.get("dex_number")),
                "slug": str(
                    item.get("sprite_stem")
                    or item.get("pokemondb_slug")
                    or item.get("slug")
                    or item.get("name", "")
                )
                .lower()
                .replace(" ", "-"),
            }
            for item in data
            if item.get("id") or item.get("dex_number")
        ]
    data = json.loads(ROSTER_JSON.read_text(encoding="utf-8"))
    return [
        {
            "id": int(item["id"]),
            "slug": str(item["name"]).lower().replace(" ", "-").replace("'", "").replace(".", ""),
        }
        for item in data
    ]


def showdown_slug(slug: str) -> str:
    return (
        slug.lower()
        .replace("nidoran-f", "nidoranf")
        .replace("nidoran-m", "nidoranm")
        .replace("mr-mime", "mrmime")
        .replace("mime-jr", "mimejr")
        .replace("type-null", "typenull")
        .replace("tapu-", "tapu")
        .replace("-", "")
    )


def candidate_urls(species_id: int, slug: str, folder: str, is_form: bool = False) -> List[str]:
    clean = slug.lower().strip()
    sd = showdown_slug(clean)
    if not is_form and species_id <= 649:
        pdb_folder = {
            "normal": "normal",
            "shiny": "shiny",
            "back-normal": "back-normal",
            "back-shiny": "back-shiny",
        }[folder]
        sd_folder = {
            "normal": "gen5ani",
            "shiny": "gen5ani-shiny",
            "back-normal": "gen5ani-back",
            "back-shiny": "gen5ani-back-shiny",
        }[folder]
        return [
            f"https://img.pokemondb.net/sprites/black-white/anim/{pdb_folder}/{clean}.gif",
            f"https://play.pokemonshowdown.com/sprites/{sd_folder}/{sd}.gif",
        ]
    sd_folder = {
        "normal": "ani",
        "shiny": "ani-shiny",
        "back-normal": "ani-back",
        "back-shiny": "ani-back-shiny",
    }[folder]
    return [
        f"https://play.pokemonshowdown.com/sprites/{sd_folder}/{clean}.gif",
        f"https://play.pokemonshowdown.com/sprites/{sd_folder}/{sd}.gif",
    ]


def pack_gif_to_horizontal_strip(gif_bytes: bytes, dest_png: Path) -> Optional[Tuple[int, int, int, int]]:
    from PIL import Image, ImageSequence  # type: ignore

    with Image.open(io.BytesIO(gif_bytes)) as im:
        frames: List[Image.Image] = []
        durations: List[int] = []
        min_x, min_y = im.width, im.height
        max_x, max_y = 0, 0
        for frame in ImageSequence.Iterator(im):
            rgba = frame.convert("RGBA")
            bbox = rgba.getbbox()
            if bbox:
                min_x = min(min_x, bbox[0])
                min_y = min(min_y, bbox[1])
                max_x = max(max_x, bbox[2])
                max_y = max(max_y, bbox[3])
            frames.append(rgba)
            durations.append(max(40, int(frame.info.get("duration", 83) or 83)))

        if not frames:
            return None
        if max_x <= min_x or max_y <= min_y:
            min_x, min_y, max_x, max_y = 0, 0, frames[0].width, frames[0].height

        fw = max(1, max_x - min_x)
        fh = max(1, max_y - min_y)
        strip = Image.new("RGBA", (fw * len(frames), fh), (0, 0, 0, 0))
        for idx, rgba in enumerate(frames):
            cropped = rgba.crop((min_x, min_y, max_x, max_y))
            strip.paste(cropped, (idx * fw, 0))

        dest_png.parent.mkdir(parents=True, exist_ok=True)
        tmp = dest_png.with_suffix(".tmp.png")
        strip.save(tmp, format="PNG", optimize=True)
        tmp.replace(dest_png)

        avg_ms = sum(durations) / max(1, len(durations))
        fps = max(6, min(24, round(1000.0 / avg_ms)))
        return (len(frames), fw, fh, fps)


def download_and_pack(
    key: str,
    rel_file: str,
    urls: List[str],
    dest_png: Path,
    existing_entry: Optional[Dict[str, Any]],
) -> Tuple[str, Optional[Dict[str, Any]]]:
    if dest_png.is_file() and dest_png.stat().st_size > 100 and existing_entry:
        return (key, existing_entry)

    for url in urls:
        for attempt in range(2):
            try:
                req = urllib.request.Request(url, headers=HEADERS)
                with urllib.request.urlopen(req, timeout=15) as resp:
                    raw = resp.read()
                if len(raw) < 64 or raw[:3] != b"GIF":
                    break
                packed = pack_gif_to_horizontal_strip(raw, dest_png)
                if packed:
                    count, fw, fh, fps = packed
                    return (
                        key,
                        {
                            "file": rel_file,
                            "frameCount": count,
                            "frameW": fw,
                            "frameH": fh,
                            "fps": fps,
                        },
                    )
            except urllib.error.HTTPError as e:
                if e.code == 404:
                    break
                time.sleep(0.3 * (attempt + 1))
            except Exception:
                time.sleep(0.3 * (attempt + 1))
    return (key, None)


def sync_tree(src: Path, dst: Path) -> int:
    if not src.exists():
        return 0
    copied = 0
    for item in src.rglob("*.png"):
        rel = item.relative_to(src)
        target = dst / rel
        target.parent.mkdir(parents=True, exist_ok=True)
        if not target.is_file() or target.stat().st_size != item.stat().st_size:
            shutil.copy2(item, target)
            copied += 1
    return copied


def main() -> int:
    parser = argparse.ArgumentParser(description="Scrape & pack animated Pokémon battle spritesheets.")
    parser.add_argument("--start", type=int, default=1)
    parser.add_argument("--end", type=int, default=1025)
    parser.add_argument("--limit", type=int, default=0, help="Optional cap on number of jobs")
    parser.add_argument("--workers", type=int, default=12)
    parser.add_argument("--include-forms", action="store_true", default=True)
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()

    species = [s for s in load_species_list() if args.start <= s["id"] <= args.end]
    forms: List[Dict[str, Any]] = []
    if args.include_forms and FORMS_JSON.is_file():
        forms = json.loads(FORMS_JSON.read_text(encoding="utf-8"))

    existing_manifest: Dict[str, Any] = {}
    if PC_MANIFEST.is_file():
        existing_manifest = json.loads(PC_MANIFEST.read_text(encoding="utf-8")).get("entries", {})

    jobs: List[Tuple[str, str, List[str], Path]] = []
    for sp in species:
        pid = sp["id"]
        slug = sp["slug"]
        padded = f"{pid:04d}"
        folders = ("normal", "shiny", "back-normal", "back-shiny") if pid <= 649 else ("normal", "shiny")
        for folder in folders:
            key = f"{pid}_{folder}"
            rel_file = f"{folder}/{padded}.png"
            jobs.append((key, rel_file, candidate_urls(pid, slug, folder, is_form=False), SRC_ANIM_DIR / rel_file))

    for fm in forms:
        fid = str(fm["id"])
        for folder in ("normal", "shiny"):
            key = f"form_{fid}_{folder}"
            rel_file = f"forms/{folder}/{fid}.png"
            jobs.append((key, rel_file, candidate_urls(int(fm["species_id"]), fid, folder, is_form=True), SRC_ANIM_DIR / rel_file))

    if args.limit > 0:
        jobs = jobs[: args.limit]

    if args.dry_run:
        print(f"[DRY RUN] Prepared {len(jobs)} animated sprite strip jobs (species={len(species)}, forms={len(forms)}).")
        if jobs:
            print(f"[DRY RUN] Sample job: key={jobs[0][0]}, rel={jobs[0][1]}, url={jobs[0][2][0]}")
        return 0

    try:
        import PIL  # noqa: F401
    except ImportError:
        print("ERROR: Pillow is required to convert GIFs into PNG strips (`pip install pillow`).")
        return 1

    entries: Dict[str, Any] = dict(existing_manifest)
    ok = 0
    t0 = time.time()
    print(f"Downloading & packing {len(jobs)} animated spritesheets with {args.workers} workers...")
    with concurrent.futures.ThreadPoolExecutor(max_workers=args.workers) as ex:
        futures = [
            ex.submit(download_and_pack, key, rel, urls, dest, existing_manifest.get(key))
            for key, rel, urls, dest in jobs
        ]
        for fut in concurrent.futures.as_completed(futures):
            k, meta = fut.result()
            if meta:
                entries[k] = meta
                ok += 1

    c1 = sync_tree(SRC_ANIM_DIR, PC_ANIM_DIR)
    c2 = sync_tree(SRC_ANIM_DIR, MOB_ANIM_DIR)
    manifest_payload = {
        "version": 1,
        "fps": 12,
        "count": len(entries),
        "entries": entries,
    }
    encoded = json.dumps(manifest_payload, indent=2, ensure_ascii=False)
    PC_MANIFEST.parent.mkdir(parents=True, exist_ok=True)
    MOB_MANIFEST.parent.mkdir(parents=True, exist_ok=True)
    PC_MANIFEST.write_text(encoded, encoding="utf-8")
    MOB_MANIFEST.write_text(encoded, encoding="utf-8")
    print(f"Done in {time.time() - t0:.1f}s: {ok}/{len(jobs)} entries ready, synced {c1} PC + {c2} Mobile PNGs.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
