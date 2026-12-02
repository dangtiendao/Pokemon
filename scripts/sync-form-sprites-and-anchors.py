#!/usr/bin/env python3
"""
Download Alternate Form sprites (Normal & Shiny) and compute exact bounding-box
COS-* anchor points (head, neck, aura) for all 1,025 base species + Alternate Forms
into both client-pc and client-mobile asset packs.
Pure Python stdlib (no PIL/Pillow required).
"""

from __future__ import annotations

import concurrent.futures
import json
import os
import shutil
import struct
import time
import urllib.error
import urllib.request
import zlib
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

ROOT = Path(r"e:\Project\Pokemon")
FORMS_JSON = ROOT / "docs" / "plan" / "data" / "pokemon_forms.json"
PC_PKMN_DIR = ROOT / "apps" / "client-pc" / "public" / "assets" / "pokemon"
MOB_PKMN_DIR = ROOT / "apps" / "client-mobile" / "public" / "assets" / "pokemon"
PC_ANCHORS = ROOT / "apps" / "client-pc" / "public" / "assets" / "packs" / "default" / "pokemon_anchors.json"
MOB_ANCHORS = ROOT / "apps" / "client-mobile" / "public" / "assets" / "packs" / "default" / "pokemon_anchors.json"

PNG_SIG = b"\x89PNG\r\n\x1a\n"
HEADERS = {"User-Agent": "PokemonAssetSync/2.0 (+local-dev)"}


def is_valid_png(path: Path) -> bool:
    if not path.is_file() or path.stat().st_size < 100:
        return False
    with open(path, "rb") as f:
        return f.read(8) == PNG_SIG


def download_png(url: str, dest: Path) -> bool:
    if not url:
        return False
    if is_valid_png(dest):
        return True
    dest.parent.mkdir(parents=True, exist_ok=True)
    for attempt in range(3):
        try:
            req = urllib.request.Request(url, headers=HEADERS)
            with urllib.request.urlopen(req, timeout=20) as resp:
                data = resp.read()
            if len(data) >= 24 and data[:8] == PNG_SIG:
                tmp = dest.with_suffix(".tmp")
                tmp.write_bytes(data)
                tmp.replace(dest)
                return True
            return False
        except urllib.error.HTTPError as e:
            if e.code == 404:
                return False
            time.sleep(0.4 * (attempt + 1))
        except Exception:  # noqa: BLE001
            time.sleep(0.4 * (attempt + 1))
    return False


def paeth(a: int, b: int, c: int) -> int:
    p = a + b - c
    pa = abs(p - a)
    pb = abs(p - b)
    pc = abs(p - c)
    if pa <= pb and pa <= pc:
        return a
    if pb <= pc:
        return b
    return c


def png_alpha_bbox(path: Path) -> Optional[Tuple[int, int, int, int, int, int]]:
    """Parse PNG IHDR + IDAT in pure stdlib and return (w, h, min_x, min_y, max_x, max_y)."""
    try:
        data = path.read_bytes()
        if data[:8] != PNG_SIG:
            return None
        pos = 8
        width = height = bit_depth = color_type = 0
        idat_chunks: List[bytes] = []
        plte: bytes = b""
        trns: bytes = b""
        while pos + 8 <= len(data):
            length = struct.unpack(">I", data[pos : pos + 4])[0]
            ctype = data[pos + 4 : pos + 8]
            chunk = data[pos + 8 : pos + 8 + length]
            pos += 12 + length
            if ctype == b"IHDR":
                width, height, bit_depth, color_type, comp, flt, interlace = struct.unpack(">IIBBBBB", chunk)
                if interlace != 0 or bit_depth != 8:
                    return None
            elif ctype == b"PLTE":
                plte = chunk
            elif ctype == b"tRNS":
                trns = chunk
            elif ctype == b"IDAT":
                idat_chunks.append(chunk)
            elif ctype == b"IEND":
                break
        if width <= 0 or height <= 0 or not idat_chunks:
            return None

        bpp = {0: 1, 2: 3, 3: 1, 4: 2, 6: 4}.get(color_type)
        if bpp is None:
            return None

        raw = zlib.decompress(b"".join(idat_chunks))
        stride = width * bpp
        if len(raw) < height * (stride + 1):
            return None

        prev = bytearray(stride)
        min_x, min_y = width, height
        max_x, max_y = -1, -1

        for y in range(height):
            row_start = y * (stride + 1)
            ftype = raw[row_start]
            row = bytearray(raw[row_start + 1 : row_start + 1 + stride])
            if ftype == 1:
                for i in range(bpp, stride):
                    row[i] = (row[i] + row[i - bpp]) & 0xFF
            elif ftype == 2:
                for i in range(stride):
                    row[i] = (row[i] + prev[i]) & 0xFF
            elif ftype == 3:
                for i in range(stride):
                    left = row[i - bpp] if i >= bpp else 0
                    row[i] = (row[i] + ((left + prev[i]) >> 1)) & 0xFF
            elif ftype == 4:
                for i in range(stride):
                    left = row[i - bpp] if i >= bpp else 0
                    up = prev[i]
                    ul = prev[i - bpp] if i >= bpp else 0
                    row[i] = (row[i] + paeth(left, up, ul)) & 0xFF
            prev = row

            for x in range(width):
                alpha = 255
                if color_type == 6:
                    alpha = row[x * 4 + 3]
                elif color_type == 4:
                    alpha = row[x * 2 + 1]
                elif color_type == 3:
                    idx = row[x]
                    alpha = trns[idx] if idx < len(trns) else 255
                if alpha > 20:
                    if x < min_x: min_x = x
                    if x > max_x: max_x = x
                    if y < min_y: min_y = y
                    if y > max_y: max_y = y

        if max_x < min_x or max_y < min_y:
            return None
        return (width, height, min_x, min_y, max_x, max_y)
    except Exception:  # noqa: BLE001
        return None


def bbox_to_anchor(bbox: Optional[Tuple[int, int, int, int, int, int]], species_id: int, name: str) -> Dict[str, Any]:
    if not bbox:
        return {
            "species_id": species_id,
            "name": name,
            "head": {"x": 16, "y": 6},
            "neck": {"x": 16, "y": 14},
            "aura": {"x": 16, "y": 17},
            "bounds": {"x": 6, "y": 5, "w": 20, "h": 22},
        }
    w, h, min_x, min_y, max_x, max_y = bbox
    sx = 32.0 / w
    sy = 32.0 / h
    bx = max(0, min(31, int(round(min_x * sx))))
    by = max(0, min(31, int(round(min_y * sy))))
    bw = max(4, min(32 - bx, int(round((max_x - min_x + 1) * sx))))
    bh = max(4, min(32 - by, int(round((max_y - min_y + 1) * sy))))
    cx = bx + bw // 2
    return {
        "species_id": species_id,
        "name": name,
        "head": {"x": cx, "y": max(1, by + max(1, bh // 7))},
        "neck": {"x": cx, "y": min(30, by + max(2, (bh * 45) // 100))},
        "aura": {"x": cx, "y": min(31, by + bh // 2)},
        "bounds": {"x": bx, "y": by, "w": bw, "h": bh},
    }


def main() -> None:
    t0 = time.time()
    forms: List[Dict[str, Any]] = []
    if FORMS_JSON.is_file():
        forms = json.loads(FORMS_JSON.read_text(encoding="utf-8"))

    # 1. Download Alternate Form sprites (normal + shiny)
    pc_forms_norm = PC_PKMN_DIR / "forms" / "normal"
    pc_forms_shiny = PC_PKMN_DIR / "forms" / "shiny"
    pc_forms_norm.mkdir(parents=True, exist_ok=True)
    pc_forms_shiny.mkdir(parents=True, exist_ok=True)

    jobs: List[Tuple[str, Path]] = []
    for fm in forms:
        slug = fm["id"]
        if fm.get("remote_sprite_normal"):
            jobs.append((fm["remote_sprite_normal"], pc_forms_norm / f"{slug}.png"))
        if fm.get("remote_sprite_shiny"):
            jobs.append((fm["remote_sprite_shiny"], pc_forms_shiny / f"{slug}.png"))

    ok_dl = 0
    print(f"1/3 Syncing {len(jobs)} Alternate Form sprites...")
    with concurrent.futures.ThreadPoolExecutor(max_workers=16) as ex:
        for res in ex.map(lambda j: download_png(j[0], j[1]), jobs):
            if res:
                ok_dl += 1

    # Sync forms to mobile
    for sub in ("normal", "shiny"):
        src = PC_PKMN_DIR / "forms" / sub
        dst = MOB_PKMN_DIR / "forms" / sub
        dst.mkdir(parents=True, exist_ok=True)
        for fn in src.iterdir():
            if fn.is_file():
                dp = dst / fn.name
                if not dp.is_file() or dp.stat().st_size != fn.stat().st_size:
                    shutil.copy2(fn, dp)

    print(f"   synced {ok_dl}/{len(jobs)} form PNGs to PC & Mobile.")

    # 2. Load roster names + preserve existing 1..181 hand-tuned anchors, add 182..1025 & forms
    roster_path = ROOT / "docs" / "plan" / "data" / "pokemon_roster.json"
    roster = json.loads(roster_path.read_text(encoding="utf-8"))
    existing_anchors: Dict[str, Any] = {}
    if PC_ANCHORS.is_file():
        existing_anchors = json.loads(PC_ANCHORS.read_text(encoding="utf-8")).get("anchors", {})

    anchors: Dict[str, Any] = {}
    print("2/3 Computing anchors for 1,025 base species...")
    for sp in roster:
        pid = sp["id"]
        key = str(pid)
        if key in existing_anchors:
            anchors[key] = existing_anchors[key]
        else:
            img_path = PC_PKMN_DIR / "normal" / f"{pid:04d}.png"
            bbox = png_alpha_bbox(img_path) if img_path.is_file() else None
            anchors[key] = bbox_to_anchor(bbox, pid, sp["name"])

    form_anchors: Dict[str, Any] = {}
    for fm in forms:
        slug = fm["id"]
        img_path = pc_forms_norm / f"{slug}.png"
        bbox = png_alpha_bbox(img_path) if img_path.is_file() else None
        form_anchors[slug] = bbox_to_anchor(bbox, fm["species_id"], slug)

    payload = {
        "spriteSize": 32,
        "speciesCount": len(anchors),
        "formCount": len(form_anchors),
        "anchors": anchors,
        "formAnchors": form_anchors,
    }
    encoded = json.dumps(payload, indent=2, ensure_ascii=False)
    PC_ANCHORS.write_text(encoded, encoding="utf-8")
    MOB_ANCHORS.write_text(encoded, encoding="utf-8")

    # Sync animated spritesheet manifest & form strips if already generated
    pc_anim_manifest = PC_PKMN_DIR / "anim_frames.json"
    mob_anim_manifest = MOB_PKMN_DIR / "anim_frames.json"
    if pc_anim_manifest.is_file():
        shutil.copy2(pc_anim_manifest, mob_anim_manifest)
        for sub in ("normal", "shiny"):
            anim_src = PC_PKMN_DIR / "animated" / "forms" / sub
            anim_dst = MOB_PKMN_DIR / "animated" / "forms" / sub
            if anim_src.is_dir():
                anim_dst.mkdir(parents=True, exist_ok=True)
                for fn in anim_src.iterdir():
                    if fn.is_file():
                        dp = anim_dst / fn.name
                        if not dp.is_file() or dp.stat().st_size != fn.stat().st_size:
                            shutil.copy2(fn, dp)

    print(f"3/3 Wrote {len(anchors)} species anchors + {len(form_anchors)} form anchors in {time.time() - t0:.1f}s!")


if __name__ == "__main__":
    main()
