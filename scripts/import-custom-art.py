#!/usr/bin/env python3
"""
Custom HD-2D Art Importer & Processor (Pure Python 3.13 — Zero External Deps)
=============================================================================
Reads user-generated PNG artwork from:
  - assets/art_inbox/battle_bg/<biome>.png   (17 Battle Biome Backgrounds)
  - assets/art_inbox/landmarks/<kind>.png    (Overworld Landmark Buildings)

Processes & optimizes automatically:
  1. Battle Backgrounds: Center-crops to 16:9 and bilinear-resamples to 960x540
     (2x HD battle stage), encoded as lossless RGBA PNG.
  2. Landmarks: Auto-detects solid background color (white or chroma green/magenta)
     from outer border pixels, performs edge-connected BFS flood-fill alpha removal,
     1px color-decontamination feathering, alpha-bbox trimming, and aspect-preserving
     resize to max 128x128 (2x crisp detail for 4-6 tile overworld buildings).
  3. Syncs outputs into BOTH:
     - apps/client-pc/public/assets/packs/<pack>/
     - apps/client-mobile/public/assets/packs/<pack>/
     and updates manifest.json (`battleBackgrounds`, `landmarks`).

Usage:
  python scripts/import-custom-art.py [--pack default] [--dry-run]
"""

from __future__ import annotations

import argparse
import collections
import json
import math
import struct
import zlib
from pathlib import Path
from typing import Dict, List, Optional, Sequence, Tuple

ROOT = Path(__file__).resolve().parent.parent
INBOX_DIR = ROOT / "assets" / "art_inbox"
TARGETS = [
    ROOT / "apps" / "client-pc" / "public" / "assets" / "packs",
    ROOT / "apps" / "client-mobile" / "public" / "assets" / "packs",
]

VALID_BIOMES = {
    "town",
    "route",
    "forest",
    "cave",
    "water",
    "indoor",
    "volcano",
    "ice",
    "island",
    "league",
    "desert",
    "swamp",
    "ruins",
    "city_metro",
    "canyon",
    "ultra_space",
    "area_zero",
}

VALID_LANDMARKS = {
    "pokecenter",
    "pokemart",
    "gym",
    "house",
    "oak_lab",
    "tower",
}

VALID_TERRAINS = {
    "grass",
    "tall_grass",
    "dirt_path",
    "stone_plaza",
    "sand",
    "snow",
    "water",
    "wood_bridge",
}

VALID_PROPS = {
    "tree",
    "pine_tree",
    "palm_tree",
    "bush",
    "fence",
    "sign",
    "rock",
    "statue",
    "flowers",
    "tall_grass",
}

TALL_PROPS = {"tree", "pine_tree", "palm_tree"}

PNG_SIG = b"\x89PNG\r\n\x1a\n"
BATTLE_OUT_W = 960
BATTLE_OUT_H = 540
LANDMARK_MAX_W = 160
LANDMARK_MAX_H = 144
TERRAIN_OUT_SIZE = 256  # 4x4 grid of 64x64 HD sub-tiles (4x overworld painted clarity)
TALL_PROP_MAX_W = 72
TALL_PROP_MAX_H = 88
SMALL_PROP_MAX_W = 44
SMALL_PROP_MAX_H = 48


# =============================================================================
# PURE PYTHON PNG DECODE / ENCODE (Supports 8-bit RGB, RGBA, Grayscale, Palette)
# =============================================================================

def _paeth(a: int, b: int, c: int) -> int:
    p = a + b - c
    pa = abs(p - a)
    pb = abs(p - b)
    pc = abs(p - c)
    if pa <= pb and pa <= pc:
        return a
    if pb <= pc:
        return b
    return c


def decode_png(path: Path) -> Tuple[int, int, bytearray]:
    """Decode an 8-bit PNG into (width, height, rgba_bytearray)."""
    data = path.read_bytes()
    if not data.startswith(PNG_SIG):
        raise ValueError(f"{path.name}: not a valid PNG file")

    pos = 8
    width = height = bit_depth = color_type = interlace = 0
    idat_chunks: List[bytes] = []
    plte = b""
    trns = b""

    while pos + 8 <= len(data):
        length = struct.unpack(">I", data[pos : pos + 4])[0]
        ctype = data[pos + 4 : pos + 8]
        cdata = data[pos + 8 : pos + 8 + length]
        pos += 12 + length
        if ctype == b"IHDR":
            width, height, bit_depth, color_type, _comp, _flt, interlace = struct.unpack(
                ">IIBBBBB", cdata
            )
            if bit_depth != 8:
                raise ValueError(f"{path.name}: unsupported bit depth {bit_depth} (only 8-bit)")
            if interlace != 0:
                raise ValueError(f"{path.name}: interlaced PNG not supported")
        elif ctype == b"PLTE":
            plte = cdata
        elif ctype == b"tRNS":
            trns = cdata
        elif ctype == b"IDAT":
            idat_chunks.append(cdata)
        elif ctype == b"IEND":
            break

    if width <= 0 or height <= 0 or not idat_chunks:
        raise ValueError(f"{path.name}: malformed PNG chunks")

    bpp = {0: 1, 2: 3, 3: 1, 4: 2, 6: 4}.get(color_type)
    if bpp is None:
        raise ValueError(f"{path.name}: unsupported PNG color type {color_type}")

    raw = zlib.decompress(b"".join(idat_chunks))
    stride = width * bpp
    if len(raw) < height * (stride + 1):
        raise ValueError(f"{path.name}: truncated IDAT stream")

    out = bytearray(width * height * 4)
    prev = bytearray(stride)
    cur = bytearray(stride)

    for y in range(height):
        row_off = y * (stride + 1)
        flt = raw[row_off]
        row = raw[row_off + 1 : row_off + 1 + stride]

        if flt == 0:
            cur[:] = row
        elif flt == 1:
            for i in range(stride):
                a = cur[i - bpp] if i >= bpp else 0
                cur[i] = (row[i] + a) & 0xFF
        elif flt == 2:
            for i in range(stride):
                cur[i] = (row[i] + prev[i]) & 0xFF
        elif flt == 3:
            for i in range(stride):
                a = cur[i - bpp] if i >= bpp else 0
                cur[i] = (row[i] + ((a + prev[i]) >> 1)) & 0xFF
        elif flt == 4:
            for i in range(stride):
                a = cur[i - bpp] if i >= bpp else 0
                b = prev[i]
                c = prev[i - bpp] if i >= bpp else 0
                cur[i] = (row[i] + _paeth(a, b, c)) & 0xFF
        else:
            raise ValueError(f"{path.name}: unknown scanline filter {flt}")

        dst_base = y * width * 4
        if color_type == 6:
            out[dst_base : dst_base + width * 4] = cur
        elif color_type == 2:
            for x in range(width):
                si = x * 3
                di = dst_base + x * 4
                out[di] = cur[si]
                out[di + 1] = cur[si + 1]
                out[di + 2] = cur[si + 2]
                out[di + 3] = 255
        elif color_type == 0:
            for x in range(width):
                v = cur[x]
                di = dst_base + x * 4
                out[di] = v
                out[di + 1] = v
                out[di + 2] = v
                out[di + 3] = 255
        elif color_type == 4:
            for x in range(width):
                v = cur[x * 2]
                a = cur[x * 2 + 1]
                di = dst_base + x * 4
                out[di] = v
                out[di + 1] = v
                out[di + 2] = v
                out[di + 3] = a
        elif color_type == 3:
            for x in range(width):
                idx = cur[x]
                di = dst_base + x * 4
                if idx * 3 + 2 < len(plte):
                    out[di] = plte[idx * 3]
                    out[di + 1] = plte[idx * 3 + 1]
                    out[di + 2] = plte[idx * 3 + 2]
                out[di + 3] = trns[idx] if idx < len(trns) else 255

        prev, cur = cur, prev

    return width, height, out


def encode_png(width: int, height: int, rgba: bytearray) -> bytes:
    """Encode an RGBA bytearray as lossless 8-bit PNG."""
    stride = width * 4
    raw = bytearray((stride + 1) * height)
    mv_src = memoryview(rgba)
    mv_dst = memoryview(raw)
    dst_stride = stride + 1
    for y in range(height):
        off = y * dst_stride
        raw[off] = 0
        mv_dst[off + 1 : off + dst_stride] = mv_src[y * stride : (y + 1) * stride]

    def chunk(ctype: bytes, payload: bytes) -> bytes:
        crc = zlib.crc32(ctype)
        crc = zlib.crc32(payload, crc) & 0xFFFFFFFF
        return struct.pack(">I", len(payload)) + ctype + payload + struct.pack(">I", crc)

    ihdr = struct.pack(">IIBBBBB", width, height, 8, 6, 0, 0, 0)
    idat = zlib.compress(bytes(raw), level=6)
    return PNG_SIG + chunk(b"IHDR", ihdr) + chunk(b"IDAT", idat) + chunk(b"IEND", b"")


# =============================================================================
# IMAGE PROCESSING PRIMITIVES (Crop, Bilinear Resize, Flood-Fill Chroma Key)
# =============================================================================

def crop_rgba(
    src: bytearray, sw: int, sh: int, x0: int, y0: int, cw: int, ch: int
) -> bytearray:
    out = bytearray(cw * ch * 4)
    src_mv = memoryview(src)
    out_mv = memoryview(out)
    for y in range(ch):
        sy = y0 + y
        if 0 <= sy < sh:
            s_off = (sy * sw + x0) * 4
            d_off = y * cw * 4
            out_mv[d_off : d_off + cw * 4] = src_mv[s_off : s_off + cw * 4]
    return out


def crop_to_aspect(
    src: bytearray, sw: int, sh: int, target_w: int, target_h: int
) -> Tuple[int, int, bytearray]:
    target_ratio = target_w / target_h
    src_ratio = sw / sh
    if abs(src_ratio - target_ratio) < 0.005:
        return sw, sh, src
    if src_ratio > target_ratio:
        cw = max(1, int(round(sh * target_ratio)))
        x0 = max(0, (sw - cw) // 2)
        return cw, sh, crop_rgba(src, sw, sh, x0, 0, cw, sh)
    ch = max(1, int(round(sw / target_ratio)))
    y0 = max(0, (sh - ch) // 2)
    return sw, ch, crop_rgba(src, sw, sh, 0, y0, sw, ch)


def resize_bilinear_rgba(
    src: bytearray, sw: int, sh: int, dw: int, dh: int
) -> bytearray:
    if sw == dw and sh == dh:
        return bytearray(src)
    out = bytearray(dw * dh * 4)
    scale_x = sw / dw
    scale_y = sh / dh

    for dy in range(dh):
        fy = (dy + 0.5) * scale_y - 0.5
        y0 = max(0, min(sh - 1, int(math.floor(fy))))
        y1 = min(sh - 1, y0 + 1)
        wy = max(0.0, min(1.0, fy - y0))
        wy0 = 1.0 - wy

        row0 = y0 * sw * 4
        row1 = y1 * sw * 4
        out_row = dy * dw * 4

        for dx in range(dw):
            fx = (dx + 0.5) * scale_x - 0.5
            x0 = max(0, min(sw - 1, int(math.floor(fx))))
            x1 = min(sw - 1, x0 + 1)
            wx = max(0.0, min(1.0, fx - x0))
            wx0 = 1.0 - wx

            w00 = wx0 * wy0
            w10 = wx * wy0
            w01 = wx0 * wy
            w11 = wx * wy

            i00 = row0 + x0 * 4
            i10 = row0 + x1 * 4
            i01 = row1 + x0 * 4
            i11 = row1 + x1 * 4
            di = out_row + dx * 4

            out[di] = int(round(src[i00] * w00 + src[i10] * w10 + src[i01] * w01 + src[i11] * w11))
            out[di + 1] = int(round(src[i00 + 1] * w00 + src[i10 + 1] * w10 + src[i01 + 1] * w01 + src[i11 + 1] * w11))
            out[di + 2] = int(round(src[i00 + 2] * w00 + src[i10 + 2] * w10 + src[i01 + 2] * w01 + src[i11 + 2] * w11))
            out[di + 3] = int(round(src[i00 + 3] * w00 + src[i10 + 3] * w10 + src[i01 + 3] * w01 + src[i11 + 3] * w11))

    return out


def detect_border_bg_color(rgba: bytearray, w: int, h: int) -> Optional[Tuple[int, int, int]]:
    """Detect uniform solid background color along outer border (returns None if already transparent)."""
    samples: List[Tuple[int, int, int]] = []
    transparent_count = 0
    total_border = 0

    def sample(x: int, y: int) -> None:
        nonlocal transparent_count, total_border
        total_border += 1
        i = (y * w + x) * 4
        if rgba[i + 3] < 32:
            transparent_count += 1
        else:
            samples.append((rgba[i], rgba[i + 1], rgba[i + 2]))

    step_x = max(1, w // 48)
    step_y = max(1, h // 48)
    for x in range(0, w, step_x):
        sample(x, 0)
        sample(x, h - 1)
    for y in range(0, h, step_y):
        sample(0, y)
        sample(w - 1, y)

    if total_border > 0 and transparent_count / total_border > 0.65:
        return None
    if not samples:
        return None

    # Quantize to 8-step buckets to find dominant border color
    buckets: Dict[Tuple[int, int, int], List[Tuple[int, int, int]]] = {}
    for r, g, b in samples:
        key = (r >> 3, g >> 3, b >> 3)
        buckets.setdefault(key, []).append((r, g, b))
    best_group = max(buckets.values(), key=len)
    n = len(best_group)
    return (
        sum(p[0] for p in best_group) // n,
        sum(p[1] for p in best_group) // n,
        sum(p[2] for p in best_group) // n,
    )


def remove_solid_background_floodfill(
    rgba: bytearray, w: int, h: int, bg_rgb: Tuple[int, int, int], tolerance: int = 38
) -> bytearray:
    """
    Edge-connected BFS flood-fill removing outer solid background (white or chroma green)
    while leaving interior white/green windows & roofs completely untouched, plus 1px feathering.
    """
    out = bytearray(rgba)
    br, bg, bb = bg_rgb
    visited = bytearray(w * h)
    removed = bytearray(w * h)
    queue: collections.deque[int] = collections.deque()

    def color_dist(idx: int) -> float:
        i = idx * 4
        if out[i + 3] < 20:
            return 0.0
        dr = out[i] - br
        dg = out[i + 1] - bg
        db = out[i + 2] - bb
        return math.sqrt(dr * dr + dg * dg + db * db)

    # Seed from all 4 outer edges
    for x in range(w):
        for y in (0, h - 1):
            idx = y * w + x
            if not visited[idx] and color_dist(idx) <= tolerance:
                visited[idx] = 1
                queue.append(idx)
    for y in range(h):
        for x in (0, w - 1):
            idx = y * w + x
            if not visited[idx] and color_dist(idx) <= tolerance:
                visited[idx] = 1
                queue.append(idx)

    while queue:
        idx = queue.popleft()
        removed[idx] = 1
        out[idx * 4 + 3] = 0
        x = idx % w
        y = idx // w
        for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
            if 0 <= nx < w and 0 <= ny < h:
                nidx = ny * w + nx
                if not visited[nidx] and color_dist(nidx) <= tolerance:
                    visited[nidx] = 1
                    queue.append(nidx)

    # Soft 1px edge fringe decontamination against background bleed
    soft_limit = tolerance * 1.65
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            idx = y * w + x
            if removed[idx]:
                continue
            has_removed_neighbor = (
                removed[idx - 1] or removed[idx + 1] or removed[idx - w] or removed[idx + w]
            )
            if not has_removed_neighbor:
                continue
            dist = color_dist(idx)
            if dist < soft_limit:
                ratio = max(0.0, min(1.0, (dist - tolerance * 0.6) / max(1.0, soft_limit - tolerance * 0.6)))
                i = idx * 4
                out[i + 3] = int(round(out[i + 3] * ratio))

    return out


def trim_transparent_bbox(
    rgba: bytearray, w: int, h: int, alpha_threshold: int = 12
) -> Tuple[int, int, bytearray]:
    min_x, min_y = w, h
    max_x, max_y = -1, -1
    for y in range(h):
        row = y * w * 4
        for x in range(w):
            if rgba[row + x * 4 + 3] > alpha_threshold:
                if x < min_x:
                    min_x = x
                if x > max_x:
                    max_x = x
                if y < min_y:
                    min_y = y
                if y > max_y:
                    max_y = y
    if max_x < min_x or max_y < min_y:
        return w, h, rgba
    cw = max_x - min_x + 1
    ch = max_y - min_y + 1
    return cw, ch, crop_rgba(rgba, w, h, min_x, min_y, cw, ch)


# =============================================================================
# PIPELINE RUNNER
# =============================================================================

def process_battle_bg(src_path: Path) -> bytes:
    w, h, rgba = decode_png(src_path)
    cw, ch, cropped = crop_to_aspect(rgba, w, h, BATTLE_OUT_W, BATTLE_OUT_H)
    resized = resize_bilinear_rgba(cropped, cw, ch, BATTLE_OUT_W, BATTLE_OUT_H)
    return encode_png(BATTLE_OUT_W, BATTLE_OUT_H, resized)


def process_landmark(src_path: Path) -> Tuple[int, int, bytes]:
    w, h, rgba = decode_png(src_path)
    bg_rgb = detect_border_bg_color(rgba, w, h)
    if bg_rgb is not None:
        rgba = remove_solid_background_floodfill(rgba, w, h, bg_rgb)
    tw, th, trimmed = trim_transparent_bbox(rgba, w, h)
    scale = min(LANDMARK_MAX_W / max(1, tw), LANDMARK_MAX_H / max(1, th), 1.0)
    dw = max(16, int(round(tw * scale)))
    dh = max(16, int(round(th * scale)))
    resized = resize_bilinear_rgba(trimmed, tw, th, dw, dh)
    return dw, dh, encode_png(dw, dh, resized)


def make_tileable_seamless(rgba: bytearray, w: int, h: int, seam_px: int = 24) -> bytearray:
    """
    Two-pass 1D toroidal cross-fade producing 100% seamless tile edges with zero center cross seams:
      Pass 1 (X): shift X by w//2 so edges (0, w-1) are adjacent interior pixels; blend around w//2 using unshifted src.
      Pass 2 (Y): shift Y by h//2 so top/bottom (0, h-1) are adjacent interior pixels; blend around h//2 using pass1.
    """
    seam_x = max(6, min(seam_px, w // 3))
    seam_y = max(6, min(seam_px, h // 3))
    half_x = w // 2
    half_y = h // 2

    # Pass 1: Horizontal wrap seamlessly blended at center column half_x
    pass1 = bytearray(len(rgba))
    for y in range(h):
        row_off = y * w * 4
        for x in range(w):
            sx = (x + half_x) % w
            si = row_off + sx * 4
            ui = row_off + x * 4
            di = row_off + x * 4
            dist = abs(x - half_x)
            if dist < seam_x:
                # Smoothstep blend from unshifted center (t=0) to shifted outer region (t=1)
                raw_t = dist / seam_x
                t = raw_t * raw_t * (3.0 - 2.0 * raw_t)
                inv = 1.0 - t
                for c in range(3):
                    pass1[di + c] = int(round(rgba[ui + c] * inv + rgba[si + c] * t))
            else:
                pass1[di] = rgba[si]
                pass1[di + 1] = rgba[si + 1]
                pass1[di + 2] = rgba[si + 2]
            pass1[di + 3] = 255

    # Pass 2: Vertical wrap seamlessly blended at center row half_y
    out = bytearray(len(rgba))
    for y in range(h):
        sy = (y + half_y) % h
        dist = abs(y - half_y)
        if dist < seam_y:
            raw_t = dist / seam_y
            t = raw_t * raw_t * (3.0 - 2.0 * raw_t)
        else:
            t = 1.0
        inv = 1.0 - t
        for x in range(w):
            di = (y * w + x) * 4
            ui = (y * w + x) * 4
            si = (sy * w + x) * 4
            if t < 1.0:
                for c in range(3):
                    out[di + c] = int(round(pass1[ui + c] * inv + pass1[si + c] * t))
            else:
                out[di] = pass1[si]
                out[di + 1] = pass1[si + 1]
                out[di + 2] = pass1[si + 2]
            out[di + 3] = 255

    return out


def process_terrain(src_path: Path) -> bytes:
    """
    Crop clean top-left 88% (removes bottom-right watermark), downsample to 128x128 (4x4 of 32x32),
    and blend wrap seams so adjacent tiles tile infinitely without visible grid lines.
    """
    w, h, rgba = decode_png(src_path)
    side = max(32, int(min(w, h) * 0.88))
    cropped = crop_rgba(rgba, w, h, 0, 0, side, side)
    resized = resize_bilinear_rgba(cropped, side, side, TERRAIN_OUT_SIZE, TERRAIN_OUT_SIZE)
    seamless = make_tileable_seamless(resized, TERRAIN_OUT_SIZE, TERRAIN_OUT_SIZE, seam_px=36)
    return encode_png(TERRAIN_OUT_SIZE, TERRAIN_OUT_SIZE, seamless)


def process_prop(src_path: Path, prop_kind: str) -> Tuple[int, int, bytes]:
    w, h, rgba = decode_png(src_path)
    bg_rgb = detect_border_bg_color(rgba, w, h)
    if bg_rgb is not None:
        rgba = remove_solid_background_floodfill(rgba, w, h, bg_rgb)
    tw, th, trimmed = trim_transparent_bbox(rgba, w, h)
    max_w = TALL_PROP_MAX_W if prop_kind in TALL_PROPS else SMALL_PROP_MAX_W
    max_h = TALL_PROP_MAX_H if prop_kind in TALL_PROPS else SMALL_PROP_MAX_H
    scale = min(max_w / max(1, tw), max_h / max(1, th), 1.0)
    dw = max(12, int(round(tw * scale)))
    dh = max(12, int(round(th * scale)))
    resized = resize_bilinear_rgba(trimmed, tw, th, dw, dh)
    return dw, dh, encode_png(dw, dh, resized)


def sync_manifest(
    pack_dir: Path,
    battle_bgs: Sequence[str],
    landmarks: Sequence[str],
    terrains: Sequence[str] = (),
    props: Sequence[str] = (),
) -> None:
    manifest_path = pack_dir / "manifest.json"
    if manifest_path.is_file():
        manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    else:
        manifest = {"packId": pack_dir.name}

    existing_bgs = manifest.get("battleBackgrounds") or {}
    for biome in battle_bgs:
        existing_bgs[biome] = f"battle_bg/{biome}.png"
    manifest["battleBackgrounds"] = dict(sorted(existing_bgs.items()))

    existing_lms = manifest.get("landmarks") or {}
    for kind in landmarks:
        existing_lms[kind] = f"landmarks/{kind}.png"
    manifest["landmarks"] = dict(sorted(existing_lms.items()))

    if terrains or manifest.get("terrains"):
        existing_terrains = manifest.get("terrains") or {}
        for t in terrains:
            existing_terrains[t] = f"terrains/{t}.png"
        manifest["terrains"] = dict(sorted(existing_terrains.items()))

    if props or manifest.get("props"):
        existing_props = manifest.get("props") or {}
        for p in props:
            existing_props[p] = f"props/{p}.png"
        manifest["props"] = dict(sorted(existing_props.items()))

    manifest_path.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def main() -> int:
    parser = argparse.ArgumentParser(description="Import & process custom Gemini HD-2D PNG assets")
    parser.add_argument("--pack", default="default", help="Target asset pack name (default: default)")
    parser.add_argument("--dry-run", action="store_true", help="Inspect inbox files without writing outputs")
    args = parser.parse_args()

    bg_inbox = INBOX_DIR / "battle_bg"
    lm_inbox = INBOX_DIR / "landmarks"
    tr_inbox = INBOX_DIR / "terrains"
    pr_inbox = INBOX_DIR / "props"
    bg_files = sorted(bg_inbox.glob("*.png")) if bg_inbox.is_dir() else []
    lm_files = sorted(lm_inbox.glob("*.png")) if lm_inbox.is_dir() else []
    tr_files = sorted(tr_inbox.glob("*.png")) if tr_inbox.is_dir() else []
    pr_files = sorted(pr_inbox.glob("*.png")) if pr_inbox.is_dir() else []

    if not bg_files and not lm_files and not tr_files and not pr_files:
        print(f"[import-custom-art] No PNG files found in {INBOX_DIR}.")
        print("  Drop Gemini Chrome PNGs into:")
        print(f"    - {bg_inbox}\\<biome>.png  (biomes: {', '.join(sorted(VALID_BIOMES))})")
        print(f"    - {lm_inbox}\\<kind>.png   (kinds: {', '.join(sorted(VALID_LANDMARKS))})")
        print(f"    - {tr_inbox}\\<tile>.png   (terrains: {', '.join(sorted(VALID_TERRAINS))})")
        print(f"    - {pr_inbox}\\<prop>.png   (props: {', '.join(sorted(VALID_PROPS))})")
        return 0

    imported_bgs: List[str] = []
    imported_lms: List[str] = []
    imported_trs: List[str] = []
    imported_prs: List[str] = []

    for f in bg_files:
        biome = f.stem.lower()
        if biome not in VALID_BIOMES:
            print(f"[WARN] Skipping unknown battle biome '{f.name}'. Valid: {sorted(VALID_BIOMES)}")
            continue
        if args.dry_run:
            w, h, _ = decode_png(f)
            print(f"[DRY-RUN] battle_bg/{f.name}: {w}x{h} -> {BATTLE_OUT_W}x{BATTLE_OUT_H}")
            imported_bgs.append(biome)
            continue
        png_bytes = process_battle_bg(f)
        for base in TARGETS:
            out_path = base / args.pack / "battle_bg" / f"{biome}.png"
            out_path.parent.mkdir(parents=True, exist_ok=True)
            out_path.write_bytes(png_bytes)
        imported_bgs.append(biome)
        print(f"[OK] battle_bg/{biome}.png -> {BATTLE_OUT_W}x{BATTLE_OUT_H} ({len(png_bytes) // 1024} KB)")

    for f in lm_files:
        kind = f.stem.lower()
        if kind not in VALID_LANDMARKS:
            print(f"[WARN] Skipping unknown landmark '{f.name}'. Valid: {sorted(VALID_LANDMARKS)}")
            continue
        if args.dry_run:
            w, h, rgba = decode_png(f)
            bg = detect_border_bg_color(rgba, w, h)
            print(f"[DRY-RUN] landmarks/{f.name}: {w}x{h}, detected border bg={bg}")
            imported_lms.append(kind)
            continue
        dw, dh, png_bytes = process_landmark(f)
        for base in TARGETS:
            out_path = base / args.pack / "landmarks" / f"{kind}.png"
            out_path.parent.mkdir(parents=True, exist_ok=True)
            out_path.write_bytes(png_bytes)
        imported_lms.append(kind)
        print(f"[OK] landmarks/{kind}.png -> {dw}x{dh} transparent ({len(png_bytes) // 1024} KB)")

    for f in tr_files:
        terrain = f.stem.lower()
        if terrain not in VALID_TERRAINS:
            print(f"[WARN] Skipping unknown terrain '{f.name}'. Valid: {sorted(VALID_TERRAINS)}")
            continue
        if args.dry_run:
            w, h, _ = decode_png(f)
            print(f"[DRY-RUN] terrains/{f.name}: {w}x{h} -> {TERRAIN_OUT_SIZE}x{TERRAIN_OUT_SIZE}")
            imported_trs.append(terrain)
            continue
        png_bytes = process_terrain(f)
        for base in TARGETS:
            out_path = base / args.pack / "terrains" / f"{terrain}.png"
            out_path.parent.mkdir(parents=True, exist_ok=True)
            out_path.write_bytes(png_bytes)
        imported_trs.append(terrain)
        print(f"[OK] terrains/{terrain}.png -> {TERRAIN_OUT_SIZE}x{TERRAIN_OUT_SIZE} seamless ({len(png_bytes) // 1024} KB)")

    for f in pr_files:
        prop = f.stem.lower()
        if prop not in VALID_PROPS:
            print(f"[WARN] Skipping unknown prop '{f.name}'. Valid: {sorted(VALID_PROPS)}")
            continue
        if args.dry_run:
            w, h, rgba = decode_png(f)
            bg = detect_border_bg_color(rgba, w, h)
            print(f"[DRY-RUN] props/{f.name}: {w}x{h}, detected border bg={bg}")
            imported_prs.append(prop)
            continue
        dw, dh, png_bytes = process_prop(f, prop)
        for base in TARGETS:
            out_path = base / args.pack / "props" / f"{prop}.png"
            out_path.parent.mkdir(parents=True, exist_ok=True)
            out_path.write_bytes(png_bytes)
        imported_prs.append(prop)
        print(f"[OK] props/{prop}.png -> {dw}x{dh} transparent ({len(png_bytes) // 1024} KB)")

    if not args.dry_run and (imported_bgs or imported_lms or imported_trs or imported_prs):
        for base in TARGETS:
            pack_dir = base / args.pack
            if pack_dir.is_dir():
                sync_manifest(pack_dir, imported_bgs, imported_lms, imported_trs, imported_prs)
        print(
            f"[DONE] Synced {len(imported_bgs)} battle BGs, {len(imported_lms)} landmarks, "
            f"{len(imported_trs)} terrains, and {len(imported_prs)} props to PC & Mobile."
        )

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
