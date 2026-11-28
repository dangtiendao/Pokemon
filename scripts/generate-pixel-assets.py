#!/usr/bin/env python3
"""
Modern HD-Pixel Art Procedural Asset Pack Generator (Pure Python 3.13 — Zero External Deps)
===========================================================================================
Reads SSOT data:
  - docs/plan/data/pokemon_roster.json (181 species)
  - docs/plan/data/types_18.json (18 canonical types)

Generates crisp, 3-tone shaded, colored-outline HD-Pixel Art into BOTH:
  - apps/client-pc/public/assets/packs/default/
  - apps/client-mobile/public/assets/packs/default/

Assets produced:
  1. tileset_16x16.png (256x128 = 16x8 tiles) + tileset.json
  2. trainer_paperdoll.png (768x600 = 5-layer Paper-Doll 16x24, 4 dirs x 3 frames) + paperdoll.json
  3. pokemon_sheet_0.png .. pokemon_sheet_3.png (512x192 each <= 1024x1024, 181 species x 2 idle frames)
     + pokemon_manifest.json + palettes_shiny.json + pokemon_anchors.json
  4. ui_icons.png (256x160: 18 Types, 16 Poke Balls, 18 COS-*, 18x4 Battle VFX) + ui_icons.json
  5. manifest.json (version, sizes, SHA-256 checksums)
"""

from __future__ import annotations

import colorsys
import hashlib
import json
import math
import os
import random
import shutil
import struct
import sys
import time
import zlib
from pathlib import Path
from typing import Callable, Dict, Iterable, List, Optional, Sequence, Tuple

RGBA = Tuple[int, int, int, int]
RGB = Tuple[int, int, int]

# =============================================================================
# 1. PURE-PYTHON COLOR UTILITIES & FAST RGBA CANVAS + LOSSLESS PNG ENCODER
# =============================================================================

def hex_to_rgb(h: str) -> RGB:
    h = h.lstrip("#")
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))


def hex_to_rgba(h: str, a: int = 255) -> RGBA:
    r, g, b = hex_to_rgb(h)
    return (r, g, b, a)


def rgba_to_hex(c: RGBA) -> str:
    return f"#{c[0]:02X}{c[1]:02X}{c[2]:02X}"


def clamp8(v: float) -> int:
    if v < 0:
        return 0
    if v > 255:
        return 255
    return int(round(v))


def shade_rgb(rgb: RGB, lum_mul: float, sat_mul: float = 1.0, hue_shift: float = 0.0) -> RGB:
    """Hue-shifted pixel-art shading (cooler shadows, warmer highlights)."""
    r, g, b = rgb[0] / 255.0, rgb[1] / 255.0, rgb[2] / 255.0
    h, l, s = colorsys.rgb_to_hls(r, g, b)
    h = (h + hue_shift) % 1.0
    s = max(0.0, min(1.0, s * sat_mul))
    l = max(0.04, min(0.96, l * lum_mul))
    nr, ng, nb = colorsys.hls_to_rgb(h, l, s)
    return (clamp8(nr * 255), clamp8(ng * 255), clamp8(nb * 255))


def make_ramp(base_hex: str, outline_hex: Optional[str] = None) -> Dict[str, RGBA]:
    """Build a crisp 5-tone HD-Pixel Art ramp: hi, light, base, shadow, outline."""
    base = hex_to_rgb(base_hex)
    hi = shade_rgb(base, 1.32, 0.92, -0.025)
    light = shade_rgb(base, 1.15, 0.98, -0.012)
    shadow = shade_rgb(base, 0.72, 1.12, 0.025)
    if outline_hex:
        out_base = hex_to_rgb(outline_hex)
        # Ensure colored outline is rich & darker than shadow, never pure black
        outline = shade_rgb(out_base, 0.62, 1.15, 0.015)
    else:
        outline = shade_rgb(base, 0.42, 1.18, 0.035)
    return {
        "hi": (hi[0], hi[1], hi[2], 255),
        "light": (light[0], light[1], light[2], 255),
        "base": (base[0], base[1], base[2], 255),
        "shadow": (shadow[0], shadow[1], shadow[2], 255),
        "outline": (outline[0], outline[1], outline[2], 255),
    }


def blend_rgba(dst: RGBA, src: RGBA) -> RGBA:
    sa = src[3]
    if sa == 255:
        return src
    if sa == 0:
        return dst
    da = dst[3]
    if da == 0:
        return src
    inv = 255 - sa
    out_a = sa + (da * inv) // 255
    if out_a == 0:
        return (0, 0, 0, 0)
    r = (src[0] * sa + dst[0] * da * inv // 255) // out_a
    g = (src[1] * sa + dst[1] * da * inv // 255) // out_a
    b = (src[2] * sa + dst[2] * da * inv // 255) // out_a
    return (r, g, b, out_a)


def encode_png(width: int, height: int, pixels: bytearray) -> bytes:
    """Pure Python 3.13 RGBA PNG encoder (IHDR + zlib IDAT + IEND)."""
    stride = width * 4
    # Prepend filter byte 0 (None) per scanline
    raw = bytearray((stride + 1) * height)
    mv_src = memoryview(pixels)
    mv_dst = memoryview(raw)
    dst_stride = stride + 1
    for y in range(height):
        src_off = y * stride
        dst_off = y * dst_stride
        raw[dst_off] = 0
        mv_dst[dst_off + 1 : dst_off + dst_stride] = mv_src[src_off : src_off + stride]

    def chunk(ctype: bytes, data: bytes) -> bytes:
        crc = zlib.crc32(ctype)
        crc = zlib.crc32(data, crc) & 0xFFFFFFFF
        return struct.pack(">I", len(data)) + ctype + data + struct.pack(">I", crc)

    ihdr = struct.pack(">IIBBBBB", width, height, 8, 6, 0, 0, 0)
    idat = zlib.compress(bytes(raw), level=6)
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", idat) + chunk(b"IEND", b"")


def verify_png_bytes(data: bytes) -> Tuple[int, int]:
    """Validate PNG magic header, CRC32 of every chunk, and zlib IDAT payload size."""
    if not data.startswith(b"\x89PNG\r\n\x1a\n"):
        raise ValueError("Invalid PNG signature")
    pos = 8
    width = height = 0
    idat_parts: List[bytes] = []
    saw_iend = False
    while pos < len(data):
        length = struct.unpack(">I", data[pos : pos + 4])[0]
        ctype = data[pos + 4 : pos + 8]
        cdata = data[pos + 8 : pos + 8 + length]
        crc_expected = struct.unpack(">I", data[pos + 8 + length : pos + 12 + length])[0]
        crc_actual = zlib.crc32(cdata, zlib.crc32(ctype)) & 0xFFFFFFFF
        if crc_actual != crc_expected:
            raise ValueError(f"CRC mismatch in chunk {ctype!r}")
        if ctype == b"IHDR":
            width, height, bit_depth, color_type, comp, flt, inter = struct.unpack(">IIBBBBB", cdata)
            if bit_depth != 8 or color_type != 6:
                raise ValueError(f"Unexpected PNG format: depth={bit_depth}, type={color_type}")
        elif ctype == b"IDAT":
            idat_parts.append(cdata)
        elif ctype == b"IEND":
            saw_iend = True
            break
        pos += 12 + length
    if not saw_iend:
        raise ValueError("Missing IEND chunk")
    decompressed = zlib.decompress(b"".join(idat_parts))
    expected_len = height * (1 + width * 4)
    if len(decompressed) != expected_len:
        raise ValueError(f"IDAT size mismatch: got {len(decompressed)}, expected {expected_len}")
    return width, height


class Canvas:
    __slots__ = ("w", "h", "buf")

    def __init__(self, w: int, h: int, fill: RGBA = (0, 0, 0, 0)) -> None:
        self.w = w
        self.h = h
        if fill == (0, 0, 0, 0):
            self.buf = bytearray(w * h * 4)
        else:
            px = bytes(fill)
            self.buf = bytearray(px * (w * h))

    def copy(self) -> "Canvas":
        c = Canvas(self.w, self.h)
        c.buf[:] = self.buf
        return c

    def get(self, x: int, y: int) -> RGBA:
        if 0 <= x < self.w and 0 <= y < self.h:
            i = (y * self.w + x) * 4
            b = self.buf
            return (b[i], b[i + 1], b[i + 2], b[i + 3])
        return (0, 0, 0, 0)

    def px(self, x: int, y: int, c: RGBA, overwrite: bool = False) -> None:
        if 0 <= x < self.w and 0 <= y < self.h:
            i = (y * self.w + x) * 4
            b = self.buf
            if overwrite or c[3] == 255:
                b[i] = c[0]
                b[i + 1] = c[1]
                b[i + 2] = c[2]
                b[i + 3] = c[3]
            elif c[3] > 0:
                dst = (b[i], b[i + 1], b[i + 2], b[i + 3])
                out = blend_rgba(dst, c)
                b[i] = out[0]
                b[i + 1] = out[1]
                b[i + 2] = out[2]
                b[i + 3] = out[3]

    def rect(self, x: int, y: int, w: int, h: int, c: RGBA) -> None:
        x0 = max(0, x)
        y0 = max(0, y)
        x1 = min(self.w, x + w)
        y1 = min(self.h, y + h)
        if x0 >= x1 or y0 >= y1:
            return
        if c[3] == 255:
            row = bytes(c) * (x1 - x0)
            b = self.buf
            cw = self.w
            for yy in range(y0, y1):
                off = (yy * cw + x0) * 4
                b[off : off + len(row)] = row
        else:
            for yy in range(y0, y1):
                for xx in range(x0, x1):
                    self.px(xx, yy, c)

    def stroke_rect(self, x: int, y: int, w: int, h: int, c: RGBA) -> None:
        self.rect(x, y, w, 1, c)
        self.rect(x, y + h - 1, w, 1, c)
        self.rect(x, y, 1, h, c)
        self.rect(x + w - 1, y, 1, h, c)

    def line(self, x0: int, y0: int, x1: int, y1: int, c: RGBA) -> None:
        dx = abs(x1 - x0)
        dy = -abs(y1 - y0)
        sx = 1 if x0 < x1 else -1
        sy = 1 if y0 < y1 else -1
        err = dx + dy
        while True:
            self.px(x0, y0, c)
            if x0 == x1 and y0 == y1:
                break
            e2 = 2 * err
            if e2 >= dy:
                err += dy
                x0 += sx
            if e2 <= dx:
                err += dx
                y0 += sy

    def ellipse(self, cx: float, cy: float, rx: float, ry: float, c: RGBA) -> None:
        if rx <= 0 or ry <= 0:
            return
        x0 = max(0, int(math.floor(cx - rx - 1)))
        x1 = min(self.w - 1, int(math.ceil(cx + rx + 1)))
        y0 = max(0, int(math.floor(cy - ry - 1)))
        y1 = min(self.h - 1, int(math.ceil(cy + ry + 1)))
        irx2 = 1.0 / (rx * rx)
        iry2 = 1.0 / (ry * ry)
        for y in range(y0, y1 + 1):
            dy2 = ((y + 0.5) - cy) ** 2 * iry2
            for x in range(x0, x1 + 1):
                dx2 = ((x + 0.5) - cx) ** 2 * irx2
                if dx2 + dy2 <= 1.0:
                    self.px(x, y, c)

    def shaded_ellipse(
        self,
        cx: float,
        cy: float,
        rx: float,
        ry: float,
        ramp: Dict[str, RGBA],
        specular: bool = False,
    ) -> None:
        """Draw a 3-tone directional shaded ellipse (light top-left, shadow bottom-right)."""
        if rx <= 0 or ry <= 0:
            return
        x0 = max(0, int(math.floor(cx - rx - 1)))
        x1 = min(self.w - 1, int(math.ceil(cx + rx + 1)))
        y0 = max(0, int(math.floor(cy - ry - 1)))
        y1 = min(self.h - 1, int(math.ceil(cy + ry + 1)))
        for y in range(y0, y1 + 1):
            ny = ((y + 0.5) - cy) / ry
            ny2 = ny * ny
            for x in range(x0, x1 + 1):
                nx = ((x + 0.5) - cx) / rx
                d2 = nx * nx + ny2
                if d2 <= 1.0:
                    # Directional light from top-left (-0.65, -0.75)
                    lit = -nx * 0.58 - ny * 0.72
                    if specular and d2 < 0.55 and lit > 0.52:
                        col = ramp["hi"]
                    elif lit > 0.25:
                        col = ramp["light"]
                    elif lit < -0.28:
                        col = ramp["shadow"]
                    else:
                        col = ramp["base"]
                    self.px(x, y, col)

    def add_colored_outline(self, outline_color: Optional[RGBA] = None) -> None:
        """Add 1px 4-neighbor colored outline around opaque pixels (never pure black)."""
        w, h = self.w, self.h
        src = bytes(self.buf)
        b = self.buf
        for y in range(h):
            for x in range(w):
                idx = (y * w + x) * 4
                if src[idx + 3] > 0:
                    continue
                # Check 4-neighbors
                nbr: Optional[RGBA] = None
                for nx, ny in ((x, y - 1), (x, y + 1), (x - 1, y), (x + 1, y)):
                    if 0 <= nx < w and 0 <= ny < h:
                        ni = (ny * w + nx) * 4
                        if src[ni + 3] >= 200:
                            nbr = (src[ni], src[ni + 1], src[ni + 2], 255)
                            break
                if nbr is not None:
                    if outline_color is not None:
                        oc = outline_color
                    else:
                        rgb = shade_rgb((nbr[0], nbr[1], nbr[2]), 0.42, 1.18, 0.03)
                        oc = (rgb[0], rgb[1], rgb[2], 255)
                    b[idx] = oc[0]
                    b[idx + 1] = oc[1]
                    b[idx + 2] = oc[2]
                    b[idx + 3] = oc[3]

    def blit(self, src: "Canvas", dx: int, dy: int, alpha_blend: bool = False) -> None:
        sw, sh = src.w, src.h
        if not alpha_blend and dx >= 0 and dy >= 0 and dx + sw <= self.w and dy + sh <= self.h:
            sb = src.buf
            db = self.buf
            dw = self.w
            row_bytes = sw * 4
            for y in range(sh):
                so = y * row_bytes
                do = ((dy + y) * dw + dx) * 4
                db[do : do + row_bytes] = sb[so : so + row_bytes]
            return
        for y in range(sh):
            yy = dy + y
            if yy < 0 or yy >= self.h:
                continue
            for x in range(sw):
                xx = dx + x
                if xx < 0 or xx >= self.w:
                    continue
                c = src.get(x, y)
                if c[3] > 0:
                    self.px(xx, yy, c, overwrite=not alpha_blend)

    def flip_x(self) -> "Canvas":
        out = Canvas(self.w, self.h)
        for y in range(self.h):
            for x in range(self.w):
                out.px(self.w - 1 - x, y, self.get(x, y), overwrite=True)
        return out

    def draw_pattern(self, pattern: Sequence[str], palette: Dict[str, RGBA], ox: int = 0, oy: int = 0) -> None:
        for y, row in enumerate(pattern):
            for x, ch in enumerate(row):
                if ch in palette:
                    self.px(ox + x, oy + y, palette[ch])

    def to_png(self) -> bytes:
        return encode_png(self.w, self.h, self.buf)


# =============================================================================
# 2. CANONICAL SSOT CONSTANTS (18 TYPES, 6 SPECIAL OUTFITS, 16 BALLS, 18 COS-*)
# =============================================================================

TYPE_COLORS: Dict[str, Tuple[str, str, str]] = {
    # type: (primary_hex, outline_hex, accent_hex) — SSOT 03_types_and_elemental_gear.md Table 1.1
    "normal":   ("#A8A77A", "#6D6D4E", "#F5F2DC"),
    "fire":     ("#EE8130", "#9C531F", "#FFE066"),
    "water":    ("#6390F0", "#445E9C", "#A8F0FF"),
    "grass":    ("#7AC74C", "#4E8234", "#D8F781"),
    "electric": ("#F7D02C", "#A1871F", "#FFF7B2"),
    "ice":      ("#96D9D6", "#638D8D", "#E8FFFF"),
    "fighting": ("#C22E28", "#7D1F1A", "#F6B95E"),
    "poison":   ("#A33EA1", "#682A68", "#74E38D"),
    "ground":   ("#E2BF65", "#927D44", "#8B5A2B"),
    "flying":   ("#A98FF3", "#6D5E9C", "#E8F6FF"),
    "psychic":  ("#F95587", "#A13959", "#C59BFF"),
    "bug":      ("#A6B91A", "#6D7815", "#E4F277"),
    "rock":     ("#B6A136", "#786824", "#D9CE9E"),
    "ghost":    ("#735797", "#493963", "#8BF5FF"),
    "dragon":   ("#6F35FC", "#4924A1", "#FF6B6B"),
    "dark":     ("#705746", "#49392F", "#E6C84F"),
    "steel":    ("#B7B7CE", "#787887", "#7CE0FF"),
    "fairy":    ("#D685AD", "#9B6470", "#FFF0F7"),
}

TYPE_NAMES_VI: Dict[str, str] = {
    "normal": "Thường", "fire": "Lửa", "water": "Nước", "grass": "Cỏ",
    "electric": "Điện", "ice": "Băng", "fighting": "Giác Đấu", "poison": "Độc",
    "ground": "Đất", "flying": "Bay", "psychic": "Tâm Linh", "bug": "Côn Trùng",
    "rock": "Đá", "ghost": "Ma", "dragon": "Rồng", "dark": "Bóng Tối",
    "steel": "Thép", "fairy": "Tiên",
}

SPECIAL_OUTFITS: List[Dict[str, str]] = [
    {
        "id": "special_red_leaf",
        "name_vi": "Trang Phục Huyền Thoại Red / Leaf",
        "primary": "#DC2F2F",
        "outline": "#7E171D",
        "accent": "#F8FAFC",
        "head_style": "cap",
        "body_style": "jacket",
        "cloak_style": "pack_scarf",
    },
    {
        "id": "special_prismatic_master",
        "name_vi": "Bộ Lễ Phục Đại Sư 18 Hệ",
        "primary": "#6366F1",
        "outline": "#312E81",
        "accent": "#FACC15",
        "head_style": "crown",
        "body_style": "armor",
        "cloak_style": "prismatic_cape",
    },
    {
        "id": "special_professor_kanto",
        "name_vi": "Bộ Áo Blouse Giáo Sư Kanto",
        "primary": "#E9EFF5",
        "outline": "#5F7285",
        "accent": "#3B82F6",
        "head_style": "glasses",
        "body_style": "lab_coat",
        "cloak_style": "notebook_satchel",
    },
    {
        "id": "special_professor_mythic",
        "name_vi": "Lễ Phục Giáo Sư Huyền Thoại",
        "primary": "#FFF6D6",
        "outline": "#8C6B1F",
        "accent": "#F59E0B",
        "head_style": "glasses_gold",
        "body_style": "lab_coat",
        "cloak_style": "gold_halo",
    },
    {
        "id": "special_mew_genesis",
        "name_vi": "Bộ Lễ Phục Khởi Nguyên Mew",
        "primary": "#F49AC2",
        "outline": "#9C4672",
        "accent": "#7DD3FC",
        "head_style": "circlet",
        "body_style": "robe",
        "cloak_style": "mew_ribbon",
    },
    {
        "id": "special_tower_sovereign",
        "name_vi": "Bộ Trang Phục Quán Quân Tháp Bí Cảnh",
        "primary": "#38BDF8",
        "outline": "#1E3A8A",
        "accent": "#FDE047",
        "head_style": "crown",
        "body_style": "armor",
        "cloak_style": "royal_cape",
    },
]

POKEBALLS_16: List[Dict[str, str]] = [
    {"id": "poke_ball",    "name": "Poké Ball",    "top": "#E63946", "bot": "#F8FAFC", "band": "#2B2D42", "accent": "#FFFFFF"},
    {"id": "great_ball",   "name": "Great Ball",   "top": "#3B82F6", "bot": "#F8FAFC", "band": "#2B2D42", "accent": "#EF4444"},
    {"id": "ultra_ball",   "name": "Ultra Ball",   "top": "#374151", "bot": "#F8FAFC", "band": "#1F2937", "accent": "#FACC15"},
    {"id": "master_ball",  "name": "Master Ball",  "top": "#7E22CE", "bot": "#F8FAFC", "band": "#2B2D42", "accent": "#EC4899"},
    {"id": "net_ball",     "name": "Net Ball",     "top": "#06B6D4", "bot": "#F8FAFC", "band": "#1E293B", "accent": "#0F172A"},
    {"id": "dive_ball",    "name": "Dive Ball",    "top": "#0284C7", "bot": "#E0F2FE", "band": "#0369A1", "accent": "#7DD3FC"},
    {"id": "dusk_ball",    "name": "Dusk Ball",    "top": "#15803D", "bot": "#1E293B", "band": "#DC2626", "accent": "#052E16"},
    {"id": "quick_ball",   "name": "Quick Ball",   "top": "#2563EB", "bot": "#60A5FA", "band": "#1E3A8A", "accent": "#FDE047"},
    {"id": "timer_ball",   "name": "Timer Ball",   "top": "#F8FAFC", "bot": "#F1F5F9", "band": "#334155", "accent": "#EF4444"},
    {"id": "repeat_ball",  "name": "Repeat Ball",  "top": "#DC2626", "bot": "#F8FAFC", "band": "#1F2937", "accent": "#FACC15"},
    {"id": "nest_ball",    "name": "Nest Ball",    "top": "#65A30D", "bot": "#FEF9C3", "band": "#365314", "accent": "#EAB308"},
    {"id": "luxury_ball",  "name": "Luxury Ball",  "top": "#1F2937", "bot": "#111827", "band": "#F59E0B", "accent": "#EF4444"},
    {"id": "premier_ball", "name": "Premier Ball", "top": "#F8FAFC", "bot": "#F1F5F9", "band": "#EF4444", "accent": "#FCA5A5"},
    {"id": "heavy_ball",   "name": "Heavy Ball",   "top": "#64748B", "bot": "#E2E8F0", "band": "#334155", "accent": "#38BDF8"},
    {"id": "heal_ball",    "name": "Heal Ball",    "top": "#F472B6", "bot": "#FCE7F3", "band": "#38BDF8", "accent": "#FEF08A"},
    {"id": "safari_ball",  "name": "Safari Ball",  "top": "#65A30D", "bot": "#FEF3C7", "band": "#3F6212", "accent": "#A16207"},
]

COSMETICS_18: List[Dict[str, str]] = [
    {"id": "COS-NOR-01", "type": "normal",   "anchor": "neck", "name_vi": "Nơ Lụa Nhà Vô Địch"},
    {"id": "COS-FIR-01", "type": "fire",     "anchor": "neck", "name_vi": "Khăn Quàng Tàn Hỏa"},
    {"id": "COS-WAT-01", "type": "water",    "anchor": "head", "name_vi": "Vương Miện Bong Bóng Lam"},
    {"id": "COS-GRA-01", "type": "grass",    "anchor": "head", "name_vi": "Vòng Hoa Xuân Nở"},
    {"id": "COS-ELE-01", "type": "electric", "anchor": "head", "name_vi": "Kính Râm Tia Chớp"},
    {"id": "COS-ICE-01", "type": "ice",      "anchor": "aura", "name_vi": "Vòng Hào Quang Bông Tuyết"},
    {"id": "COS-FIG-01", "type": "fighting", "anchor": "head", "name_vi": "Băng Trán Chiến Hồn"},
    {"id": "COS-POI-01", "type": "poison",   "anchor": "neck", "name_vi": "Vòng Cổ Độc Thạch Tím"},
    {"id": "COS-GRO-01", "type": "ground",   "anchor": "neck", "name_vi": "Khăn Hoàng Sa Cổ Đại"},
    {"id": "COS-FLY-01", "type": "flying",   "anchor": "aura", "name_vi": "Đôi Cánh Quang Phong"},
    {"id": "COS-PSY-01", "type": "psychic",  "anchor": "head", "name_vi": "Vương Miện Quỹ Đạo Tinh Cầu"},
    {"id": "COS-BUG-01", "type": "bug",      "anchor": "aura", "name_vi": "Áo Choàng Tơ Lục Bảo"},
    {"id": "COS-ROC-01", "type": "rock",     "anchor": "head", "name_vi": "Mũ Vương Miện Thiên Thạch"},
    {"id": "COS-GHO-01", "type": "ghost",    "anchor": "aura", "name_vi": "Vòng Ma Trơi Dẫn Hồn"},
    {"id": "COS-DRA-01", "type": "dragon",   "anchor": "aura", "name_vi": "Áo Choàng Đế Long"},
    {"id": "COS-DAR-01", "type": "dark",     "anchor": "neck", "name_vi": "Kính Một Mắt & Khăn Trăng Khuyết"},
    {"id": "COS-STE-01", "type": "steel",    "anchor": "aura", "name_vi": "Giáp Vai Hợp Kim Bạch Kim"},
    {"id": "COS-FAI-01", "type": "fairy",    "anchor": "aura", "name_vi": "Cánh Bướm Ánh Sao"},
]


# =============================================================================
# 3. TILESET GENERATOR (256x128 px = 16x8 tiles of 16x16)
# =============================================================================

def generate_tileset() -> Tuple[bytes, dict]:
    sheet = Canvas(256, 128)
    tiles_meta: List[dict] = []

    # Shared HD-Pixel ramps for cohesive world lighting
    r_grass = make_ramp("#59B349", "#2E692D")
    r_tall = make_ramp("#3E9139", "#1E4F27")
    r_sand = make_ramp("#E9CE83", "#A48647")
    r_dirt = make_ramp("#C79A63", "#7C5834")
    r_stone = make_ramp("#9FA9B8", "#586375")
    r_water = make_ramp("#3C8CE7", "#1F4F9E")
    r_deep = make_ramp("#2256AD", "#102D69")
    r_wood = make_ramp("#A86C3D", "#5E381E")
    r_brick = make_ramp("#C25B47", "#732F26")
    r_plaster = make_ramp("#E6EDF5", "#8B9AB0")
    r_roof_r = make_ramp("#DF3B47", "#7D1A26")
    r_roof_b = make_ramp("#2E7AD1", "#1B4682")
    r_roof_g = make_ramp("#E5A92E", "#8A5B14")
    r_roof_t = make_ramp("#4C8E8C", "#295458")
    r_cave = make_ramp("#7D6B5D", "#42362F")
    r_lava = make_ramp("#F25C19", "#8E1F0F")
    r_basalt = make_ramp("#4A444F", "#25212A")
    r_ice = make_ramp("#8CE0F0", "#4A8DA8")
    r_snow = make_ramp("#E4F2FA", "#94B3CC")
    r_gold = make_ramp("#F5C33B", "#8F6314")
    r_purple = make_ramp("#7C56A8", "#3E295E")
    r_steel = make_ramp("#9AA6B8", "#4D5769")
    r_pine = make_ramp("#2F7D4E", "#184730")
    r_oak = make_ramp("#4CA844", "#225B28")
    r_crimson = make_ramp("#B8293D", "#631424")
    r_cream = make_ramp("#F5EBD6", "#A18E6D")

    def place(col: int, row: int, tid: str, tile: Canvas, solid: bool = False,
              category: str = "ground", animated: bool = False,
              bfs_id: Optional[str] = None) -> None:
        sheet.blit(tile, col * 16, row * 16)
        entry = {
            "id": tid,
            "index": row * 16 + col,
            "col": col,
            "row": row,
            "x": col * 16,
            "y": row * 16,
            "w": 16,
            "h": 16,
            "solid": solid,
            "category": category,
            "animated": animated,
        }
        if bfs_id:
            entry["bfs_id"] = bfs_id
        tiles_meta.append(entry)

    def make_grass_base(seed: int = 1) -> Canvas:
        t = Canvas(16, 16, r_grass["base"])
        rng = random.Random(seed)
        # Soft sunlit patches & grass blades
        for y in range(16):
            for x in range(16):
                v = (x * 7 + y * 13 + seed * 17) % 19
                if v in (0, 5):
                    t.px(x, y, r_grass["light"])
                elif v == 11:
                    t.px(x, y, r_grass["shadow"])
        for bx, by in ((2, 3), (10, 5), (6, 11), (13, 13)):
            t.px(bx, by, r_grass["shadow"])
            t.px(bx, by - 1, r_grass["light"])
            t.px(bx + 1, by, r_grass["hi"])
        if seed == 2:
            # Clover & pebble accents
            for cx, cy in ((4, 7), (11, 10)):
                t.px(cx, cy, r_grass["hi"])
                t.px(cx + 1, cy, r_grass["light"])
                t.px(cx, cy + 1, r_grass["shadow"])
            t.px(8, 3, r_stone["light"])
            t.px(9, 3, r_stone["shadow"])
        return t

    # ---- ROW 0: Ground & Foliage ----
    place(0, 0, "grass_plain", make_grass_base(1))
    place(1, 0, "grass_variant", make_grass_base(2))

    # Tall grass 2 frames (swaying blades)
    for f_idx, sway in enumerate((-1, 1)):
        t = make_grass_base(3 + f_idx)
        for row_y in (4, 8, 12):
            for bx in range(1, 15, 3):
                ox = (bx + (row_y // 2)) % 14 + 1
                t.px(ox, row_y + 1, r_tall["outline"])
                t.px(ox, row_y, r_tall["shadow"])
                t.px(ox, row_y - 1, r_tall["base"])
                t.px(ox + sway, row_y - 2, r_tall["light"])
                t.px(ox + sway, row_y - 3, r_tall["hi"])
                t.px(ox + 1, row_y, r_tall["outline"])
        place(2 + f_idx, 0, f"tall_grass_f{f_idx}", t, category="encounter", animated=True)

    # Flowers 2 frames + blue flower
    for f_idx, dx in enumerate((0, 1)):
        t = make_grass_base(5)
        for fx, fy, petal, center in ((4 + dx, 4, (242, 85, 95, 255), (255, 232, 94, 255)),
                                      (11 - dx, 9, (255, 196, 61, 255), (255, 255, 255, 255)),
                                      (5, 12, (242, 85, 95, 255), (255, 232, 94, 255))):
            t.px(fx, fy + 2, r_tall["outline"])
            t.px(fx - 1, fy + 1, r_tall["base"])
            t.px(fx + 1, fy + 1, r_tall["base"])
            for px, py in ((fx - 1, fy), (fx + 1, fy), (fx, fy - 1), (fx, fy + 1)):
                t.px(px, py, petal)
            t.px(fx, fy, center)
        place(4 + f_idx, 0, f"flower_red_f{f_idx}", t, category="decor", animated=True)

    t = make_grass_base(7)
    for fx, fy in ((4, 5), (11, 4), (8, 11)):
        t.px(fx, fy + 2, r_tall["outline"])
        for px, py in ((fx - 1, fy), (fx + 1, fy), (fx, fy - 1), (fx, fy + 1)):
            t.px(px, py, (108, 184, 255, 255))
        t.px(fx, fy, (255, 250, 210, 255))
    place(6, 0, "flower_blue", t, category="decor")

    # Sand
    t = Canvas(16, 16, r_sand["base"])
    for y in range(16):
        for x in range(16):
            if (x + y * 2) % 7 == 0:
                t.px(x, y, r_sand["light"])
            elif (x * 3 + y * 5) % 17 == 0:
                t.px(x, y, r_sand["shadow"])
    for sx, sy in ((2, 4), (9, 10)):
        t.line(sx, sy, sx + 3, sy, r_sand["hi"])
        t.line(sx + 1, sy + 1, sx + 4, sy + 1, r_sand["shadow"])
    place(7, 0, "sand_plain", t)

    # Dirt path
    t = Canvas(16, 16, r_dirt["base"])
    for y in range(16):
        for x in range(16):
            h = (x * 11 + y * 7) % 16
            if h in (1, 6):
                t.px(x, y, r_dirt["light"])
            elif h in (3, 12):
                t.px(x, y, r_dirt["shadow"])
    for px, py in ((3, 4), (11, 7), (6, 12)):
        t.px(px, py, r_dirt["hi"])
        t.px(px + 1, py + 1, r_dirt["outline"])
    place(8, 0, "path_dirt", t)

    # Cobblestone road
    t = Canvas(16, 16, r_stone["outline"])
    stones = [
        (1, 1, 6, 4), (8, 1, 7, 4),
        (0, 6, 4, 4), (5, 6, 6, 4), (12, 6, 4, 4),
        (1, 11, 7, 4), (9, 11, 6, 4),
    ]
    for sx, sy, sw, sh in stones:
        t.rect(sx, sy, sw, sh, r_stone["base"])
        t.rect(sx, sy, sw, 1, r_stone["light"])
        t.rect(sx, sy, 1, sh - 1, r_stone["light"])
        t.rect(sx, sy + sh - 1, sw, 1, r_stone["shadow"])
        t.px(sx + 1, sy + 1, r_stone["hi"])
    place(9, 0, "path_cobble", t)

    # Plaza stone
    t = Canvas(16, 16, r_plaster["base"])
    t.stroke_rect(0, 0, 16, 16, r_stone["shadow"])
    t.line(1, 1, 14, 1, r_plaster["hi"])
    t.line(1, 1, 1, 14, r_plaster["hi"])
    t.line(2, 14, 14, 14, r_plaster["shadow"])
    t.line(14, 2, 14, 14, r_plaster["shadow"])
    t.stroke_rect(4, 4, 8, 8, r_plaster["light"])
    place(10, 0, "path_stone_plaza", t)

    # Ledge jump-down
    t = make_grass_base(11)
    t.rect(0, 7, 16, 2, r_grass["hi"])
    t.rect(0, 9, 16, 4, r_dirt["shadow"])
    t.rect(0, 9, 16, 1, r_dirt["base"])
    t.rect(0, 13, 16, 2, r_dirt["outline"])
    for x in range(1, 16, 4):
        t.px(x, 10, r_dirt["outline"])
        t.px(x + 1, 11, r_dirt["outline"])
    place(11, 0, "ledge_down", t, solid=True, category="ledge")

    # Hedge bush
    t = make_grass_base(12)
    t.rect(1, 2, 14, 12, r_oak["outline"])
    t.shaded_ellipse(5, 6, 4.2, 4.0, r_oak, True)
    t.shaded_ellipse(11, 6, 4.2, 4.0, r_oak, True)
    t.shaded_ellipse(8, 10, 5.5, 3.8, r_oak, False)
    t.rect(2, 13, 12, 2, (24, 52, 26, 160))
    place(12, 0, "hedge_bush", t, solid=True, category="obstacle")

    # Wooden fence
    t = make_grass_base(13)
    for px in (2, 11):
        t.rect(px, 3, 3, 11, r_wood["base"])
        t.rect(px, 3, 1, 11, r_wood["light"])
        t.rect(px + 2, 3, 1, 11, r_wood["shadow"])
        t.stroke_rect(px - 1, 2, 5, 13, r_wood["outline"])
        t.rect(px, 3, 3, 11, r_wood["base"])
        t.rect(px, 3, 1, 10, r_wood["hi"])
        t.rect(px + 2, 3, 1, 10, r_wood["shadow"])
    for ry in (5, 10):
        t.rect(0, ry, 16, 3, r_wood["outline"])
        t.rect(0, ry + 1, 16, 1, r_wood["light"])
        t.rect(0, ry + 2, 16, 1, r_wood["shadow"])
    place(13, 0, "fence_wood", t, solid=True, category="obstacle")

    # Wooden sign
    t = make_grass_base(14)
    t.rect(7, 10, 2, 5, r_wood["shadow"])
    t.rect(6, 14, 4, 1, (20, 48, 24, 150))
    t.rect(2, 2, 12, 9, r_wood["outline"])
    t.rect(3, 3, 10, 7, r_wood["base"])
    t.rect(3, 3, 10, 1, r_wood["hi"])
    t.rect(4, 5, 8, 1, r_cream["light"])
    t.rect(4, 7, 6, 1, r_cream["base"])
    place(14, 0, "sign_wood", t, solid=True, category="interactive")

    # Berry soil
    t = make_grass_base(15)
    t.rect(2, 2, 12, 12, r_wood["outline"])
    t.rect(3, 3, 10, 10, r_dirt["outline"])
    for y in (4, 7, 10):
        t.line(4, y, 11, y, r_dirt["shadow"])
        t.line(4, y + 1, 11, y + 1, r_dirt["base"])
    place(15, 0, "berry_soil", t, category="interactive")

    # ---- ROW 1: Water, Shore & Bridges ----
    def make_water_tile(ramp: Dict[str, RGBA], frame: int) -> Canvas:
        t = Canvas(16, 16, ramp["base"])
        shift = frame * 3
        for y in range(16):
            for x in range(16):
                wave = (x + shift + (y // 2) * 3) % 8
                if y % 4 == 1 and wave in (0, 1, 2):
                    t.px(x, y, ramp["light"])
                elif y % 4 == 2 and wave == 1:
                    t.px(x, y, ramp["shadow"])
        # Sparkling specular crests
        for sx, sy in (((2 + shift) % 13, 3), ((9 + shift) % 13, 10)):
            t.px(sx, sy, ramp["hi"])
            t.px(sx + 1, sy, (235, 250, 255, 255))
            t.px(sx + 2, sy, ramp["light"])
        return t

    place(0, 1, "water_f0", make_water_tile(r_water, 0), solid=True, category="water", animated=True)
    place(1, 1, "water_f1", make_water_tile(r_water, 1), solid=True, category="water", animated=True)
    place(2, 1, "water_deep_f0", make_water_tile(r_deep, 0), solid=True, category="water", animated=True)
    place(3, 1, "water_deep_f1", make_water_tile(r_deep, 1), solid=True, category="water", animated=True)

    # 4 Shorelines
    for idx, side in enumerate(("top", "bottom", "left", "right")):
        t = make_water_tile(r_water, 0)
        if side == "top":
            t.rect(0, 0, 16, 5, r_sand["base"])
            t.rect(0, 5, 16, 1, r_sand["shadow"])
            t.rect(0, 6, 16, 1, (220, 245, 255, 255))
        elif side == "bottom":
            t.rect(0, 11, 16, 5, r_sand["base"])
            t.rect(0, 10, 16, 1, r_sand["shadow"])
            t.rect(0, 9, 16, 1, (220, 245, 255, 255))
        elif side == "left":
            t.rect(0, 0, 5, 16, r_sand["base"])
            t.rect(5, 0, 1, 16, r_sand["shadow"])
            t.rect(6, 0, 1, 16, (220, 245, 255, 255))
        else:
            t.rect(11, 0, 5, 16, r_sand["base"])
            t.rect(10, 0, 1, 16, r_sand["shadow"])
            t.rect(9, 0, 1, 16, (220, 245, 255, 255))
        place(4 + idx, 1, f"shore_{side}", t, category="water")

    # Wooden Bridge H & V
    t = make_water_tile(r_water, 0)
    t.rect(0, 2, 16, 12, r_wood["outline"])
    t.rect(0, 3, 16, 10, r_wood["base"])
    for x in range(0, 16, 4):
        t.rect(x, 3, 1, 10, r_wood["shadow"])
        t.rect(x + 1, 3, 1, 10, r_wood["light"])
    t.rect(0, 2, 16, 2, r_wood["hi"])
    t.rect(0, 12, 16, 2, r_wood["shadow"])
    place(8, 1, "bridge_wood_h", t, category="bridge")

    t = make_water_tile(r_water, 0)
    t.rect(2, 0, 12, 16, r_wood["outline"])
    t.rect(3, 0, 10, 16, r_wood["base"])
    for y in range(0, 16, 4):
        t.rect(3, y, 10, 1, r_wood["shadow"])
        t.rect(3, y + 1, 10, 1, r_wood["light"])
    t.rect(2, 0, 2, 16, r_wood["hi"])
    t.rect(12, 0, 2, 16, r_wood["shadow"])
    place(9, 1, "bridge_wood_v", t, category="bridge")

    # Dock pier
    t = Canvas(16, 16, r_wood["base"])
    for y in range(0, 16, 4):
        t.rect(0, y, 16, 1, r_wood["outline"])
        t.rect(0, y + 1, 16, 1, r_wood["light"])
    t.rect(11, 5, 3, 3, r_steel["shadow"])
    t.px(12, 6, r_steel["hi"])
    place(10, 1, "dock_pier", t, category="bridge")

    # Waterfall bg 2 frames
    for f_idx in range(2):
        t = Canvas(16, 16, r_water["base"])
        for x in range(16):
            col = r_water["light"] if (x % 3 == 0) else (r_water["hi"] if (x % 5 == 1) else r_water["base"])
            t.rect(x, 0, 1, 16, col)
            for y in range((f_idx * 4 + x * 3) % 6, 16, 6):
                t.px(x, y, (235, 250, 255, 255))
                t.px(x, (y + 1) % 16, r_water["hi"])
        place(11 + f_idx, 1, f"waterfall_bg_f{f_idx}", t, solid=True, category="water", animated=True)

    # Rain puddle
    t = make_grass_base(16)
    t.shaded_ellipse(8, 9, 5.5, 3.5, r_water, True)
    t.px(6, 8, (235, 250, 255, 255))
    place(13, 1, "puddle_rain", t)

    # Lily pad
    t = make_water_tile(r_water, 0)
    t.shaded_ellipse(8, 8, 5.2, 4.5, r_oak, False)
    t.line(8, 8, 13, 6, r_water["base"])
    t.px(6, 6, (255, 166, 201, 255))
    t.px(7, 6, (255, 224, 238, 255))
    place(14, 1, "lily_pad", t, solid=True, category="water")

    # Marsh bog
    r_bog = make_ramp("#4C7856", "#253D32")
    t = make_water_tile(r_bog, 0)
    t.px(4, 5, (150, 212, 110, 255))
    t.px(11, 11, (150, 212, 110, 255))
    place(15, 1, "marsh_bog", t, category="ground")

    # ---- ROW 2: Trees & Cliffs ----
    # Oak single 16x16 with drop shadow
    t = make_grass_base(20)
    t.ellipse(8, 14, 5.5, 2.0, (20, 50, 26, 160))
    t.rect(6, 10, 4, 5, r_wood["base"])
    t.rect(6, 10, 1, 5, r_wood["light"])
    t.rect(9, 10, 1, 5, r_wood["shadow"])
    canopy = Canvas(16, 16)
    canopy.shaded_ellipse(8, 7, 6.2, 5.2, r_oak, True)
    canopy.shaded_ellipse(5, 6, 3.4, 3.2, r_oak, True)
    canopy.shaded_ellipse(11, 7, 3.4, 3.2, r_oak, False)
    canopy.add_colored_outline(r_oak["outline"])
    t.blit(canopy, 0, 0, alpha_blend=True)
    place(0, 2, "tree_oak_single", t, solid=True, category="tree")

    # Pine single 16x16 with tiered needles & shadow
    t = make_grass_base(21)
    t.ellipse(8, 14.5, 5.0, 1.8, (18, 44, 28, 165))
    t.rect(7, 11, 2, 4, r_wood["shadow"])
    pine = Canvas(16, 16)
    for tier, (ty, tw) in enumerate(((2, 3), (5, 5), (8, 6))):
        for dy in range(4):
            hw = min(tw, 1 + dy + tier)
            for dx in range(-hw, hw + 1):
                col = r_pine["hi"] if dx < -hw // 2 else (r_pine["shadow"] if dx > hw // 2 else r_pine["base"])
                pine.px(8 + dx, ty + dy, col)
    pine.add_colored_outline(r_pine["outline"])
    t.blit(pine, 0, 0, alpha_blend=True)
    place(1, 2, "tree_pine_single", t, solid=True, category="tree")

    # Palm single
    t = Canvas(16, 16, r_sand["base"])
    t.ellipse(8, 14.5, 4.5, 1.5, (140, 110, 60, 150))
    palm = Canvas(16, 16)
    for y in range(6, 15):
        ox = 8 + (1 if y < 10 else 0)
        palm.px(ox, y, r_wood["base"])
        palm.px(ox - 1, y, r_wood["light"])
    for fx, fy in ((4, 4), (5, 3), (6, 4), (7, 5), (10, 4), (11, 3), (12, 5), (3, 6), (13, 6), (8, 2), (8, 3)):
        palm.px(fx, fy, r_oak["light"])
        palm.px(fx, fy + 1, r_oak["base"])
    palm.px(7, 6, r_wood["outline"])
    palm.px(9, 6, r_wood["outline"])
    palm.add_colored_outline(r_oak["outline"])
    t.blit(palm, 0, 0, alpha_blend=True)
    place(2, 2, "tree_palm_single", t, solid=True, category="tree")

    # 2x2 Large Oak tree
    big_oak = Canvas(32, 32)
    for y in range(32):
        for x in range(32):
            big_oak.px(x, y, r_grass["base"])
    big_oak.ellipse(16, 28, 10, 3.2, (20, 52, 26, 160))
    big_oak.rect(12, 20, 8, 9, r_wood["base"])
    big_oak.rect(12, 20, 2, 9, r_wood["light"])
    big_oak.rect(18, 20, 2, 9, r_wood["shadow"])
    can2 = Canvas(32, 32)
    can2.shaded_ellipse(16, 12, 12.5, 10.0, r_oak, True)
    can2.shaded_ellipse(10, 10, 7.0, 6.5, r_oak, True)
    can2.shaded_ellipse(22, 12, 7.0, 6.5, r_oak, False)
    can2.shaded_ellipse(16, 17, 10.5, 5.5, r_oak, False)
    can2.add_colored_outline(r_oak["outline"])
    big_oak.blit(can2, 0, 0, alpha_blend=True)
    for idx, (ox, oy, nm) in enumerate(((0, 0, "tree_oak_tl"), (16, 0, "tree_oak_tr"),
                                         (0, 16, "tree_oak_bl"), (16, 16, "tree_oak_br"))):
        sub = Canvas(16, 16)
        for y in range(16):
            for x in range(16):
                sub.px(x, y, big_oak.get(ox + x, oy + y), overwrite=True)
        place(3 + idx, 2, nm, sub, solid=True, category="tree")

    # Tall pine (2 tiles high)
    tall_p = Canvas(16, 32)
    for y in range(32):
        for x in range(16):
            tall_p.px(x, y, r_grass["base"])
    tall_p.ellipse(8, 29, 5.5, 2.0, (18, 44, 28, 160))
    tall_p.rect(6, 23, 4, 7, r_wood["base"])
    tp = Canvas(16, 32)
    for tier, (ty, maxw) in enumerate(((2, 3), (6, 5), (11, 6), (16, 7))):
        for dy in range(6):
            hw = min(maxw, 1 + dy + tier // 2)
            for dx in range(-hw, hw + 1):
                c = r_pine["hi"] if dx < -hw // 2 else (r_pine["shadow"] if dx > hw // 2 else r_pine["base"])
                tp.px(8 + dx, ty + dy, c)
    tp.add_colored_outline(r_pine["outline"])
    tall_p.blit(tp, 0, 0, alpha_blend=True)
    for idx, (oy, nm) in enumerate(((0, "tree_pine_top"), (16, "tree_pine_bot"))):
        sub = Canvas(16, 16)
        for y in range(16):
            for x in range(16):
                sub.px(x, y, tall_p.get(x, oy + y), overwrite=True)
        place(7 + idx, 2, nm, sub, solid=True, category="tree")

    # Cliffs
    def make_cliff() -> Canvas:
        t = Canvas(16, 16, r_dirt["shadow"])
        t.rect(0, 0, 16, 2, r_dirt["outline"])
        t.rect(0, 2, 16, 2, r_dirt["light"])
        t.rect(0, 4, 16, 10, r_dirt["base"])
        for x in (3, 9, 14):
            t.line(x, 3, x - 1, 13, r_dirt["shadow"])
            t.line(x + 1, 3, x, 13, r_dirt["hi"])
        t.rect(0, 14, 16, 2, r_dirt["outline"])
        return t

    place(9, 2, "cliff_wall", make_cliff(), solid=True, category="cliff")
    t = make_cliff()
    t.rect(0, 0, 16, 5, r_grass["base"])
    t.rect(0, 4, 16, 1, r_grass["shadow"])
    t.rect(0, 5, 16, 1, r_grass["outline"])
    place(10, 2, "cliff_top", t, solid=True, category="cliff")
    t = make_cliff()
    t.rect(0, 0, 3, 16, r_dirt["outline"])
    t.rect(3, 0, 2, 16, r_dirt["hi"])
    place(11, 2, "cliff_corner_l", t, solid=True, category="cliff")
    t = make_cliff()
    t.rect(13, 0, 3, 16, r_dirt["outline"])
    t.rect(11, 0, 2, 16, r_dirt["shadow"])
    place(12, 2, "cliff_corner_r", t, solid=True, category="cliff")

    # Stone stairs
    t = Canvas(16, 16, r_stone["outline"])
    for sy in range(0, 16, 4):
        t.rect(1, sy, 14, 3, r_stone["base"])
        t.rect(1, sy, 14, 1, r_stone["hi"])
        t.rect(1, sy + 2, 14, 1, r_stone["shadow"])
    place(13, 2, "stairs_stone_v", t, category="ground")

    # Gym statue
    t = make_grass_base(25)
    st = Canvas(16, 16)
    st.rect(4, 11, 8, 4, r_stone["shadow"])
    st.rect(5, 11, 6, 3, r_stone["light"])
    st.shaded_ellipse(8, 7, 4.2, 4.2, r_stone, True)
    st.px(6, 5, r_gold["hi"])
    st.px(10, 5, r_gold["hi"])
    st.add_colored_outline(r_stone["outline"])
    t.blit(st, 0, 0, alpha_blend=True)
    place(14, 2, "statue_poke", t, solid=True, category="decor")

    # Lamp post
    t = make_grass_base(26)
    lp = Canvas(16, 16)
    lp.rect(7, 6, 2, 9, r_steel["shadow"])
    lp.rect(6, 14, 4, 1, r_steel["outline"])
    lp.rect(5, 2, 6, 4, r_gold["hi"])
    lp.rect(6, 3, 4, 2, (255, 255, 225, 255))
    lp.rect(5, 1, 6, 1, r_steel["outline"])
    lp.add_colored_outline(r_steel["outline"])
    t.blit(lp, 0, 0, alpha_blend=True)
    place(15, 2, "lamp_post", t, solid=True, category="decor")

    # ---- ROW 3: Town Buildings, Roofs, Walls & Doors ----
    # Brick wall
    t = Canvas(16, 16, r_brick["outline"])
    for ry in range(0, 16, 4):
        off = 0 if (ry // 4) % 2 == 0 else 4
        for rx in range(-4, 16, 8):
            t.rect(rx + off, ry, 7, 3, r_brick["base"])
            t.rect(rx + off, ry, 7, 1, r_brick["light"])
            t.rect(rx + off, ry + 2, 7, 1, r_brick["shadow"])
    place(0, 3, "wall_brick", t, solid=True, category="building")

    # Wood wall
    t = Canvas(16, 16, r_wood["base"])
    for ry in range(0, 16, 4):
        t.rect(0, ry, 16, 1, r_wood["outline"])
        t.rect(0, ry + 1, 16, 1, r_wood["light"])
        t.rect(0, ry + 3, 16, 1, r_wood["shadow"])
    t.rect(0, 0, 2, 16, r_wood["shadow"])
    t.rect(14, 0, 2, 16, r_wood["shadow"])
    place(1, 3, "wall_wood", t, solid=True, category="building")

    # Stone/plaster wall
    t = Canvas(16, 16, r_plaster["base"])
    t.rect(0, 0, 16, 2, r_plaster["shadow"])
    t.rect(0, 13, 16, 3, r_stone["base"])
    t.rect(0, 13, 16, 1, r_stone["outline"])
    t.line(8, 2, 8, 12, r_plaster["light"])
    place(2, 3, "wall_stone", t, solid=True, category="building")

    # Window day & night
    for idx, lit in enumerate((False, True)):
        t = Canvas(16, 16, r_plaster["base"])
        t.rect(0, 13, 16, 3, r_stone["base"])
        t.rect(3, 3, 10, 9, r_wood["outline"])
        glass = (255, 224, 112, 255) if lit else (112, 194, 248, 255)
        shine = (255, 250, 210, 255) if lit else (215, 245, 255, 255)
        t.rect(4, 4, 8, 7, glass)
        t.line(5, 5, 7, 5, shine)
        t.px(5, 6, shine)
        t.rect(7, 4, 2, 7, r_plaster["hi"])
        t.rect(4, 7, 8, 1, r_plaster["hi"])
        t.rect(2, 11, 12, 2, r_stone["light"])
        place(3 + idx, 3, "wall_window_lit" if lit else "wall_window_day", t, solid=True, category="building")

    # Roofs (PokéCenter Red, PokéMart Blue, Gym Gold, House Teal, House Brown)
    def make_roof(ramp: Dict[str, RGBA], stripe: Optional[RGBA] = None) -> Canvas:
        t = Canvas(16, 16, ramp["base"])
        for ry in range(0, 16, 4):
            t.rect(0, ry, 16, 1, ramp["light"])
            t.rect(0, ry + 3, 16, 1, ramp["shadow"])
            for rx in range((ry // 2) % 4, 16, 4):
                t.px(rx, ry + 1, ramp["outline"])
                t.px(rx, ry + 2, ramp["outline"])
        t.rect(0, 0, 16, 2, ramp["hi"])
        t.rect(0, 14, 16, 2, ramp["outline"])
        if stripe:
            t.rect(0, 7, 16, 2, stripe)
        return t

    place(5, 3, "roof_pokecenter", make_roof(r_roof_r, (248, 250, 252, 255)), solid=True, category="roof")
    place(6, 3, "roof_pokemart", make_roof(r_roof_b, (186, 230, 253, 255)), solid=True, category="roof")
    place(7, 3, "roof_gym", make_roof(r_roof_g, (254, 249, 195, 255)), solid=True, category="roof")
    place(8, 3, "roof_house_teal", make_roof(r_roof_t), solid=True, category="roof")
    place(9, 3, "roof_house_brown", make_roof(r_brick), solid=True, category="roof")

    # Doors (Wood, Sliding Glass, Grand Gym)
    t = Canvas(16, 16, r_plaster["base"])
    t.rect(3, 2, 10, 14, r_wood["outline"])
    t.rect(4, 3, 8, 12, r_wood["base"])
    t.rect(5, 4, 6, 4, r_wood["light"])
    t.rect(5, 9, 6, 5, r_wood["shadow"])
    t.px(10, 9, r_gold["hi"])
    place(10, 3, "door_wood", t, category="door")

    t = Canvas(16, 16, r_plaster["base"])
    t.rect(2, 2, 12, 14, r_steel["outline"])
    t.rect(3, 3, 10, 12, (118, 200, 245, 255))
    t.line(4, 4, 6, 4, (230, 250, 255, 255))
    t.line(4, 5, 5, 5, (230, 250, 255, 255))
    t.rect(7, 3, 2, 12, r_steel["light"])
    place(11, 3, "door_sliding", t, category="door")

    t = Canvas(16, 16, r_stone["base"])
    t.rect(1, 1, 14, 15, r_gold["outline"])
    t.rect(2, 2, 12, 13, r_gold["base"])
    t.rect(3, 3, 4, 11, r_crimson["base"])
    t.rect(9, 3, 4, 11, r_crimson["base"])
    t.rect(6, 5, 4, 4, r_gold["hi"])
    place(12, 3, "door_gym", t, category="door")

    # Building Emblem Signs (PC / PM / GYM)
    for idx, (tid, bg, fg, gly) in enumerate((
        ("sign_pokecenter", r_roof_r, (255, 255, 255, 255), "PC"),
        ("sign_pokemart",   r_roof_b, (255, 255, 255, 255), "PM"),
        ("sign_gym",        r_roof_g, (48, 30, 10, 255),    "GYM"),
    )):
        t = Canvas(16, 16, r_plaster["base"])
        t.rect(1, 3, 14, 10, bg["outline"])
        t.rect(2, 4, 12, 8, bg["base"])
        t.rect(2, 4, 12, 1, bg["hi"])
        if gly == "PC":
            # Crisp Poké Ball icon on sign
            t.shaded_ellipse(8, 8, 3.2, 3.2, r_plaster, False)
            t.rect(5, 5, 6, 3, (255, 255, 255, 255))
            t.rect(5, 8, 6, 1, bg["outline"])
            t.px(8, 8, (255, 232, 94, 255))
        elif gly == "PM":
            # Crisp centered 'M' PokéMart emblem
            for x, y in ((4, 5), (4, 6), (4, 7), (4, 8), (4, 9), (4, 10),
                         (5, 6), (6, 7), (7, 8), (8, 8), (9, 7), (10, 6),
                         (11, 5), (11, 6), (11, 7), (11, 8), (11, 9), (11, 10)):
                t.px(x, y, fg)
        else:
            # Crisp Gym Badge star emblem
            for x, y in ((8, 5), (7, 6), (8, 6), (9, 6), (6, 7), (7, 7), (8, 7), (9, 7), (10, 7),
                         (7, 8), (8, 8), (9, 8), (8, 9), (6, 10), (10, 10)):
                t.px(x, y, fg)
        place(13 + idx, 3, tid, t, solid=True, category="building")

    # ---- ROW 4: Caves, Volcano, Ice, Indoor & Portals ----
    # Cave floor & wall & entrance & crystal
    t = Canvas(16, 16, r_cave["base"])
    for y in range(16):
        for x in range(16):
            v = (x * 13 + y * 7) % 19
            if v in (0, 8):
                t.px(x, y, r_cave["light"])
            elif v in (3, 14):
                t.px(x, y, r_cave["shadow"])
    t.line(3, 5, 6, 6, r_cave["outline"])
    t.px(11, 11, r_cave["hi"])
    place(0, 4, "cave_floor", t, category="cave")

    t = Canvas(16, 16, r_cave["outline"])
    t.shaded_ellipse(5, 5, 4.8, 4.5, r_cave, False)
    t.shaded_ellipse(11, 6, 4.5, 4.8, r_cave, False)
    t.shaded_ellipse(8, 12, 6.5, 4.2, r_cave, False)
    place(1, 4, "cave_wall", t, solid=True, category="cave")

    t = make_cliff()
    t.ellipse(8, 11, 5.5, 6.0, (24, 20, 30, 255))
    t.ellipse(8, 12, 4.2, 4.5, (14, 12, 20, 255))
    place(2, 4, "cave_entrance", t, category="portal")

    t = Canvas(16, 16, r_cave["base"])
    t.line(6, 12, 6, 5, r_purple["light"])
    t.line(7, 12, 7, 4, r_purple["hi"])
    t.line(8, 12, 8, 6, r_purple["base"])
    t.line(9, 12, 10, 7, r_ice["hi"])
    t.rect(5, 12, 6, 2, r_cave["outline"])
    place(3, 4, "cave_crystal", t, solid=True, category="cave")

    # Volcano floor, Lava 2f, Volcano wall
    t = Canvas(16, 16, r_basalt["base"])
    for y in range(16):
        for x in range(16):
            v = (x * 9 + y * 11) % 17
            if v == 2:
                t.px(x, y, r_basalt["light"])
            elif v in (6, 13):
                t.px(x, y, r_basalt["shadow"])
    t.px(4, 10, r_lava["base"])
    t.px(5, 10, r_lava["hi"])
    place(4, 4, "volcano_floor", t, category="volcano")

    for f_idx in range(2):
        t = Canvas(16, 16, r_lava["shadow"])
        shift = f_idx * 4
        for y in range(16):
            for x in range(16):
                w = (x + shift + int(2 * math.sin(y * 0.7))) % 8
                if w in (0, 1):
                    t.px(x, y, r_lava["hi"])
                elif w in (2, 3, 7):
                    t.px(x, y, r_lava["base"])
                elif w == 4:
                    t.px(x, y, r_lava["light"])
        t.px((3 + shift) % 14, 4, (255, 248, 160, 255))
        t.px((10 + shift) % 14, 11, (255, 248, 160, 255))
        place(5 + f_idx, 4, f"lava_f{f_idx}", t, solid=True, category="volcano", animated=True)

    t = Canvas(16, 16, r_basalt["outline"])
    t.shaded_ellipse(5, 6, 4.8, 5.0, r_basalt, False)
    t.shaded_ellipse(11, 9, 4.8, 5.0, r_basalt, False)
    t.line(6, 4, 9, 11, r_lava["base"])
    t.px(7, 7, r_lava["hi"])
    place(7, 4, "volcano_wall", t, solid=True, category="volcano")

    # Ice floor, Snow floor, Ice wall (Seafoam)
    t = Canvas(16, 16, r_ice["base"])
    t.line(2, 5, 6, 1, r_ice["hi"])
    t.line(3, 5, 7, 1, (240, 255, 255, 255))
    t.line(9, 13, 14, 8, r_ice["hi"])
    t.line(1, 14, 14, 14, r_ice["shadow"])
    t.line(14, 1, 14, 14, r_ice["shadow"])
    place(8, 4, "ice_floor", t, category="ice")

    t = Canvas(16, 16, r_snow["base"])
    for x, y in ((3, 3), (11, 5), (6, 12), (13, 13)):
        t.px(x, y, r_snow["hi"])
        t.px(x + 1, y + 1, r_snow["shadow"])
    place(9, 4, "snow_floor", t, category="ice")

    t = Canvas(16, 16, r_ice["outline"])
    t.rect(1, 1, 14, 14, r_ice["base"])
    t.line(1, 1, 14, 1, r_ice["hi"])
    t.line(1, 1, 1, 14, r_ice["hi"])
    t.line(3, 12, 12, 3, (235, 255, 255, 255))
    t.rect(1, 12, 14, 3, r_ice["shadow"])
    place(10, 4, "ice_wall", t, solid=True, category="ice")

    # Indoor tiles & counter
    t = Canvas(16, 16, r_plaster["hi"])
    t.rect(0, 0, 8, 8, r_plaster["base"])
    t.rect(8, 8, 8, 8, r_plaster["base"])
    t.line(0, 8, 15, 8, r_plaster["shadow"])
    t.line(8, 0, 8, 15, r_plaster["shadow"])
    place(11, 4, "indoor_floor_tile", t, category="indoor")

    t = Canvas(16, 16, r_wood["light"])
    for y in range(0, 16, 4):
        t.rect(0, y, 16, 1, r_wood["shadow"])
        t.rect(0, y + 1, 16, 1, r_wood["hi"])
    place(12, 4, "indoor_floor_wood", t, category="indoor")

    t = Canvas(16, 16, r_plaster["base"])
    t.rect(0, 2, 16, 12, r_roof_r["outline"])
    t.rect(0, 3, 16, 4, r_plaster["hi"])
    t.rect(0, 7, 16, 6, r_roof_r["base"])
    t.rect(0, 11, 16, 2, r_roof_r["shadow"])
    t.px(7, 5, (255, 220, 80, 255))
    t.px(8, 5, (255, 220, 80, 255))
    place(13, 4, "indoor_counter", t, solid=True, category="indoor")

    # Portal mat & arcane vortex
    t = Canvas(16, 16, r_plaster["base"])
    t.rect(1, 3, 14, 10, r_crimson["outline"])
    t.rect(2, 4, 12, 8, r_crimson["base"])
    t.stroke_rect(3, 5, 10, 6, r_gold["hi"])
    # Chevron arrow
    for x, y in ((7, 7), (8, 7), (6, 8), (9, 8), (7, 9), (8, 9)):
        t.px(x, y, r_gold["hi"])
    place(14, 4, "portal_mat", t, category="portal")

    t = Canvas(16, 16, r_cave["shadow"])
    t.shaded_ellipse(8, 8, 6.8, 6.8, r_purple, False)
    t.shaded_ellipse(8, 8, 4.5, 4.5, make_ramp("#60A5FA", "#1D4ED8"), True)
    t.ellipse(8, 8, 2.0, 2.0, (240, 249, 255, 255))
    place(15, 4, "portal_vortex", t, category="portal", animated=True)

    # ---- ROW 5: 8 Buddy Field Skills (BFS-01..BFS-08) Obstacles + Props ----
    # BFS-01 Cut: Thorny bramble bush
    t = make_grass_base(31)
    b = Canvas(16, 16)
    b.shaded_ellipse(8, 9, 6.0, 5.0, r_tall, False)
    b.shaded_ellipse(6, 7, 3.5, 3.2, r_tall, True)
    b.shaded_ellipse(10, 8, 3.5, 3.2, r_tall, False)
    # Sharp pale thorns
    for tx, ty in ((3, 6), (12, 5), (8, 3), (4, 11), (12, 11), (8, 9)):
        b.px(tx, ty, (240, 232, 152, 255))
    b.add_colored_outline(r_tall["outline"])
    t.blit(b, 0, 0, alpha_blend=True)
    place(0, 5, "bfs_01_cut", t, solid=True, category="bfs", bfs_id="BFS-01")

    # BFS-02 Flash: Pitch-dark cavern fog with glowing glints
    t = Canvas(16, 16, (20, 18, 34, 255))
    t.ellipse(8, 8, 6.5, 5.5, (32, 28, 52, 255))
    t.ellipse(8, 8, 3.5, 3.0, (14, 12, 24, 255))
    t.px(5, 7, (255, 232, 110, 255))
    t.px(10, 7, (255, 232, 110, 255))
    t.px(4, 12, (88, 76, 130, 255))
    t.px(11, 4, (88, 76, 130, 255))
    place(1, 5, "bfs_02_flash", t, solid=True, category="bfs", bfs_id="BFS-02")

    # BFS-03 Rock Smash: Cracked breakable boulder
    t = make_grass_base(33)
    rk = Canvas(16, 16)
    rk.shaded_ellipse(8, 9, 6.0, 5.2, r_dirt, True)
    # Jagged crack lines
    rk.line(6, 5, 8, 8, r_dirt["outline"])
    rk.line(8, 8, 11, 7, r_dirt["outline"])
    rk.line(8, 8, 7, 12, r_dirt["outline"])
    rk.px(8, 8, (255, 214, 102, 255))
    rk.add_colored_outline(r_dirt["outline"])
    t.blit(rk, 0, 0, alpha_blend=True)
    place(2, 5, "bfs_03_rock_smash", t, solid=True, category="bfs", bfs_id="BFS-03")

    # BFS-04 Fly: Wind stone pedestal
    t = make_grass_base(34)
    fl = Canvas(16, 16)
    fl.shaded_ellipse(8, 10, 6.2, 4.5, r_stone, True)
    fl.shaded_ellipse(8, 9, 4.5, 3.0, r_ice, True)
    # Swirling wind arc
    fl.line(4, 5, 11, 5, (230, 252, 255, 255))
    fl.line(5, 3, 10, 3, (175, 236, 255, 255))
    fl.px(11, 4, (230, 252, 255, 255))
    fl.add_colored_outline(r_stone["outline"])
    t.blit(fl, 0, 0, alpha_blend=True)
    place(3, 5, "bfs_04_fly", t, solid=False, category="bfs", bfs_id="BFS-04")

    # BFS-05 Surf: Foaming surf launch waves
    t = make_water_tile(r_water, 0)
    t.line(2, 6, 13, 6, (235, 252, 255, 255))
    t.line(3, 5, 12, 5, r_ice["hi"])
    t.line(1, 10, 14, 10, (235, 252, 255, 255))
    t.line(4, 9, 11, 9, r_ice["hi"])
    t.px(7, 3, (255, 255, 255, 255))
    t.px(8, 3, (255, 255, 255, 255))
    place(4, 5, "bfs_05_surf", t, solid=True, category="bfs", bfs_id="BFS-05")

    # BFS-06 Strength: Massive heavy granite boulder
    t = Canvas(16, 16, r_cave["base"])
    sb = Canvas(16, 16)
    sb.ellipse(8, 13.5, 6.0, 2.0, (28, 24, 30, 160))
    sb.shaded_ellipse(8, 8, 6.2, 5.8, r_steel, True)
    sb.line(5, 5, 7, 4, (240, 245, 252, 255))
    sb.line(10, 9, 12, 11, r_steel["outline"])
    sb.add_colored_outline(r_steel["outline"])
    t.blit(sb, 0, 0, alpha_blend=True)
    place(5, 5, "bfs_06_strength", t, solid=True, category="bfs", bfs_id="BFS-06")

    # BFS-07 Waterfall: Roaring waterfall wall with mist foam
    t = Canvas(16, 16, r_water["shadow"])
    for x in range(16):
        c = r_ice["hi"] if x % 3 == 0 else (r_water["light"] if x % 2 == 0 else r_water["base"])
        t.rect(x, 0, 1, 13, c)
    t.ellipse(5, 13, 4.5, 2.5, (235, 252, 255, 255))
    t.ellipse(11, 13, 4.5, 2.5, (235, 252, 255, 255))
    t.line(2, 3, 2, 10, (255, 255, 255, 255))
    t.line(9, 1, 9, 9, (255, 255, 255, 255))
    place(6, 5, "bfs_07_waterfall", t, solid=True, category="bfs", bfs_id="BFS-07")

    # BFS-08 Dive & Whirlpool: Deep swirling vortex
    t = make_water_tile(r_deep, 0)
    t.ellipse(8, 8, 6.5, 6.5, r_water["base"])
    t.ellipse(8, 8, 4.8, 4.8, r_deep["outline"])
    t.ellipse(8, 8, 2.5, 2.5, (10, 22, 56, 255))
    for angle in range(0, 360, 45):
        rad = math.radians(angle)
        x1 = int(8 + math.cos(rad) * 5.2)
        y1 = int(8 + math.sin(rad) * 5.2)
        x2 = int(8 + math.cos(rad + 0.5) * 3.4)
        y2 = int(8 + math.sin(rad + 0.5) * 3.4)
        t.line(x1, y1, x2, y2, (220, 248, 255, 255))
    place(7, 5, "bfs_08_dive_whirlpool", t, solid=True, category="bfs", bfs_id="BFS-08")

    # Ground Item Ball
    t = make_grass_base(39)
    ib = Canvas(16, 16)
    ib.ellipse(8, 12.5, 4.0, 1.5, (20, 50, 24, 150))
    ib.shaded_ellipse(8, 8, 4.2, 4.2, r_roof_r, True)
    ib.rect(4, 8, 9, 4, (248, 250, 252, 255))
    ib.rect(4, 8, 9, 1, (38, 38, 56, 255))
    ib.rect(7, 7, 2, 2, (255, 255, 255, 255))
    ib.add_colored_outline((45, 32, 48, 255))
    t.blit(ib, 0, 0, alpha_blend=True)
    place(8, 5, "item_ball_ground", t, solid=True, category="interactive")

    # BFS Treasure Chest
    t = make_grass_base(40)
    ch = Canvas(16, 16)
    ch.rect(2, 4, 12, 10, r_wood["outline"])
    ch.rect(3, 5, 10, 8, r_wood["base"])
    ch.rect(3, 5, 10, 3, r_gold["base"])
    ch.rect(3, 8, 10, 1, r_wood["outline"])
    ch.rect(7, 7, 2, 3, r_gold["hi"])
    ch.rect(3, 5, 1, 8, r_gold["light"])
    ch.rect(12, 5, 1, 8, r_gold["shadow"])
    t.blit(ch, 0, 0, alpha_blend=True)
    place(9, 5, "chest_bfs", t, solid=True, category="interactive")

    # Heal Machine
    t = Canvas(16, 16, r_plaster["base"])
    t.rect(2, 2, 12, 12, r_steel["outline"])
    t.rect(3, 3, 10, 10, r_plaster["hi"])
    for bx in (5, 8, 10):
        for by in (5, 9):
            t.px(bx, by, r_gold["hi"])
            t.px(bx + 1, by, r_roof_r["base"])
    place(10, 5, "heal_machine", t, solid=True, category="interactive")

    # PC Terminal
    t = Canvas(16, 16, r_plaster["base"])
    t.rect(3, 1, 10, 14, r_steel["outline"])
    t.rect(4, 2, 8, 6, (56, 189, 248, 255))
    t.line(5, 3, 10, 3, (224, 242, 254, 255))
    t.rect(4, 9, 8, 5, r_steel["light"])
    t.px(10, 10, (74, 222, 128, 255))
    place(11, 5, "pc_terminal", t, solid=True, category="interactive")

    # Raid Crystal Den
    t = make_grass_base(43)
    rd = Canvas(16, 16)
    rd.shaded_ellipse(8, 11, 6.0, 3.8, r_stone, False)
    rd.rect(6, 2, 4, 10, r_purple["base"])
    rd.rect(7, 1, 2, 10, (244, 114, 182, 255))
    rd.px(7, 3, (255, 255, 255, 255))
    rd.add_colored_outline(r_purple["outline"])
    t.blit(rd, 0, 0, alpha_blend=True)
    place(12, 5, "raid_den", t, solid=True, category="interactive")

    # Berry Tree
    t = make_grass_base(44)
    bt = Canvas(16, 16)
    bt.rect(7, 10, 2, 5, r_wood["base"])
    bt.shaded_ellipse(8, 7, 5.8, 4.8, r_oak, True)
    for bx, by in ((5, 6), (10, 5), (8, 9), (11, 8)):
        bt.px(bx, by, (244, 63, 94, 255))
        bt.px(bx, by - 1, (253, 164, 175, 255))
    bt.add_colored_outline(r_oak["outline"])
    t.blit(bt, 0, 0, alpha_blend=True)
    place(13, 5, "berry_tree", t, solid=True, category="interactive")

    # Fossil Rock
    t = Canvas(16, 16, r_cave["base"])
    fr = Canvas(16, 16)
    fr.shaded_ellipse(8, 8, 5.8, 5.2, r_stone, True)
    for fx, fy in ((7, 6), (8, 6), (9, 7), (9, 8), (8, 9), (7, 9), (6, 8), (7, 7)):
        fr.px(fx, fy, r_cream["hi"])
    fr.add_colored_outline(r_stone["outline"])
    t.blit(fr, 0, 0, alpha_blend=True)
    place(14, 5, "fossil_rock", t, solid=True, category="interactive")

    # Tanoby Ruin Tablet
    t = Canvas(16, 16, r_stone["shadow"])
    t.rect(2, 1, 12, 14, r_stone["outline"])
    t.rect(3, 2, 10, 12, r_stone["base"])
    t.stroke_rect(5, 4, 6, 6, r_stone["outline"])
    t.px(8, 7, r_ice["hi"])
    place(15, 5, "ruin_tablet", t, solid=True, category="interactive")

    # ---- ROW 6: Biome Accents (Indigo, Lavender, Power Plant, Rocket, Safari, Sevii) ----
    t = Canvas(16, 16, r_crimson["base"])
    t.rect(0, 0, 16, 2, r_gold["hi"])
    t.rect(0, 14, 16, 2, r_gold["hi"])
    t.stroke_rect(4, 4, 8, 8, r_crimson["light"])
    place(0, 6, "league_carpet_red", t, category="indoor")

    t = Canvas(16, 16, r_plaster["base"])
    t.rect(3, 0, 10, 16, r_plaster["hi"])
    t.rect(3, 0, 1, 16, r_stone["outline"])
    t.rect(12, 0, 1, 16, r_stone["outline"])
    t.rect(6, 0, 1, 16, r_plaster["shadow"])
    t.rect(9, 0, 1, 16, r_plaster["shadow"])
    t.rect(2, 1, 12, 2, r_gold["base"])
    t.rect(2, 13, 12, 2, r_gold["base"])
    place(1, 6, "league_pillar", t, solid=True, category="indoor")

    t = Canvas(16, 16, r_purple["shadow"])
    t.stroke_rect(0, 0, 16, 16, r_purple["outline"])
    t.line(1, 1, 14, 1, r_purple["base"])
    place(2, 6, "tower_floor", t, category="indoor")

    t = Canvas(16, 16, r_purple["shadow"])
    gr = Canvas(16, 16)
    gr.rect(4, 3, 8, 10, r_stone["base"])
    gr.rect(5, 2, 6, 1, r_stone["hi"])
    gr.rect(3, 12, 10, 3, r_stone["shadow"])
    gr.line(6, 6, 9, 6, r_stone["outline"])
    gr.line(6, 8, 9, 8, r_stone["outline"])
    gr.add_colored_outline(r_stone["outline"])
    t.blit(gr, 0, 0, alpha_blend=True)
    place(3, 6, "tower_grave", t, solid=True, category="decor")

    t = Canvas(16, 16, r_steel["base"])
    t.stroke_rect(0, 0, 16, 16, r_steel["outline"])
    for rx, ry in ((2, 2), (13, 2), (2, 13), (13, 13)):
        t.px(rx, ry, r_steel["hi"])
    for gy in range(4, 12, 2):
        t.line(4, gy, 11, gy, r_steel["shadow"])
    place(4, 6, "powerplant_floor", t, category="indoor")

    t = Canvas(16, 16, r_steel["shadow"])
    t.rect(4, 2, 8, 12, r_gold["base"])
    t.rect(5, 4, 6, 2, (125, 240, 255, 255))
    t.rect(5, 8, 6, 2, (125, 240, 255, 255))
    t.stroke_rect(4, 2, 8, 12, r_steel["outline"])
    place(5, 6, "powerplant_coil", t, solid=True, category="indoor")

    t = Canvas(16, 16, r_basalt["base"])
    t.stroke_rect(0, 0, 16, 16, r_basalt["outline"])
    t.rect(5, 4, 2, 8, r_crimson["base"])
    t.rect(7, 4, 3, 2, r_crimson["base"])
    t.rect(7, 7, 3, 2, r_crimson["base"])
    t.px(10, 5, r_crimson["base"])
    t.px(10, 10, r_crimson["base"])
    t.px(11, 11, r_crimson["base"])
    place(6, 6, "rocket_floor", t, category="indoor")

    t = Canvas(16, 16, r_steel["shadow"])
    t.stroke_rect(1, 1, 14, 14, r_gold["base"])
    t.line(8, 3, 8, 12, r_gold["hi"])
    t.line(5, 6, 8, 3, r_gold["hi"])
    t.line(11, 6, 8, 3, r_gold["hi"])
    place(7, 6, "spin_tile", t, category="indoor")

    r_saf = make_ramp("#9BB544", "#596E24")
    t = Canvas(16, 16, r_saf["base"])
    for y in (4, 9, 13):
        for x in range(2, 15, 3):
            t.px(x, y, r_saf["outline"])
            t.px(x, y - 1, r_saf["light"])
            t.px(x + 1, y - 2, r_saf["hi"])
    place(8, 6, "safari_grass", t, category="encounter")

    t = make_water_tile(r_water, 0)
    t.shaded_ellipse(6, 8, 3.2, 2.8, make_ramp("#F472B6", "#9D174D"), True)
    t.shaded_ellipse(11, 10, 2.5, 2.2, make_ramp("#FB923C", "#9A3412"), True)
    place(9, 6, "sevii_coral", t, solid=True, category="water")

    t = Canvas(16, 16, r_cream["base"])
    t.stroke_rect(0, 0, 16, 16, r_cream["outline"])
    t.stroke_rect(2, 2, 12, 12, r_cream["shadow"])
    t.px(3, 3, r_cream["hi"])
    place(10, 6, "sevii_stone", t, category="ground")

    # Overlays & Emotes
    t = Canvas(16, 16)
    t.ellipse(8, 10, 6.0, 3.0, (16, 20, 32, 110))
    place(11, 6, "shadow_ground", t, category="overlay")

    for idx, (tid, sym_col, kind) in enumerate((
        ("emote_alert", (239, 68, 68, 255), "!"),
        ("emote_heart", (244, 63, 94, 255), "H"),
        ("emote_quest", (245, 158, 11, 255), "?"),
    )):
        t = Canvas(16, 16)
        t.rect(2, 2, 12, 10, (38, 46, 66, 255))
        t.rect(3, 3, 10, 8, (252, 252, 255, 255))
        t.rect(6, 12, 4, 2, (38, 46, 66, 255))
        t.rect(7, 12, 2, 1, (252, 252, 255, 255))
        if kind == "!":
            t.rect(7, 4, 2, 4, sym_col)
            t.rect(7, 9, 2, 1, sym_col)
        elif kind == "H":
            for x, y in ((5, 5), (6, 5), (9, 5), (10, 5), (5, 6), (6, 6), (7, 6), (8, 6), (9, 6), (10, 6),
                         (6, 7), (7, 7), (8, 7), (9, 7), (7, 8), (8, 8), (7, 9)):
                t.px(x, y, sym_col)
        else:
            for x, y in ((6, 4), (7, 4), (8, 4), (9, 4), (9, 5), (8, 6), (7, 7), (7, 9)):
                t.px(x, y, sym_col)
        place(12 + idx, 6, tid, t, category="emote")

    t = make_grass_base(48)
    t.ellipse(8, 8, 6.0, 4.5, (56, 189, 248, 120))
    t.ellipse(8, 8, 3.5, 2.5, (224, 242, 254, 180))
    place(15, 6, "spawn_pad", t, category="portal")

    # ---- ROW 7: 9-Slice Pixel UI Box + Weather / FX Particles ----
    ui_border = (30, 41, 59, 255)
    ui_gold = (234, 179, 8, 255)
    ui_fill = (248, 250, 252, 245)
    ui_inner = (226, 232, 240, 245)
    nine_names = ["ui_box_tl", "ui_box_t", "ui_box_tr", "ui_box_l", "ui_box_c", "ui_box_r", "ui_box_bl", "ui_box_b", "ui_box_br"]
    for idx, nm in enumerate(nine_names):
        r9, c9 = divmod(idx, 3)
        t = Canvas(16, 16, ui_fill)
        if r9 == 0:
            t.rect(0, 0, 16, 2, ui_border)
            t.rect(0, 2, 16, 2, ui_gold)
        if r9 == 2:
            t.rect(0, 14, 16, 2, ui_border)
            t.rect(0, 12, 16, 2, ui_gold)
        if c9 == 0:
            t.rect(0, 0, 2, 16, ui_border)
            t.rect(2, 0, 2, 16, ui_gold)
        if c9 == 2:
            t.rect(14, 0, 2, 16, ui_border)
            t.rect(12, 0, 2, 16, ui_gold)
        if idx == 4:
            t.rect(0, 0, 16, 16, ui_fill)
            t.px(4, 4, ui_inner)
        place(idx, 7, nm, t, category="ui")

    # Weather particles
    t = Canvas(16, 16)
    for rx, ry in ((3, 2), (9, 5), (5, 10), (13, 9)):
        t.line(rx, ry, rx - 1, ry + 3, (147, 197, 253, 210))
    place(9, 7, "weather_rain", t, category="weather")

    t = Canvas(16, 16)
    for sx, sy in ((4, 4), (11, 3), (7, 11), (13, 12)):
        t.px(sx, sy, (255, 255, 255, 235))
        t.px(sx - 1, sy, (219, 234, 254, 180))
        t.px(sx + 1, sy, (219, 234, 254, 180))
    place(10, 7, "weather_snow", t, category="weather")

    t = Canvas(16, 16)
    for sx, sy in ((2, 4), (8, 3), (12, 7), (4, 11), (10, 13)):
        t.line(sx, sy, sx + 2, sy, (234, 197, 120, 190))
    place(11, 7, "weather_sand", t, category="weather")

    t = Canvas(16, 16)
    t.ellipse(8, 8, 5.5, 5.5, (254, 240, 138, 90))
    t.ellipse(8, 8, 2.5, 2.5, (255, 251, 214, 180))
    place(12, 7, "weather_sun", t, category="weather")

    t = Canvas(16, 16)
    t.ellipse(6, 8, 5.5, 3.5, (226, 232, 240, 115))
    t.ellipse(11, 9, 4.5, 3.0, (203, 213, 225, 115))
    place(13, 7, "weather_fog", t, category="weather")

    t = Canvas(16, 16)
    t.line(8, 2, 8, 13, (254, 240, 138, 255))
    t.line(2, 8, 13, 8, (254, 240, 138, 255))
    t.ellipse(8, 8, 2.2, 2.2, (255, 255, 255, 255))
    place(14, 7, "sparkle_shiny", t, category="vfx")

    t = Canvas(16, 16)
    t.ellipse(8, 8, 6.8, 6.8, (239, 68, 68, 140))
    t.ellipse(8, 8, 4.6, 4.6, (0, 0, 0, 0))
    # Clear hollow center
    for y in range(4, 12):
        for x in range(4, 12):
            if (x - 7.5) ** 2 + (y - 7.5) ** 2 < 14:
                t.px(x, y, (0, 0, 0, 0), overwrite=True)
    place(15, 7, "aura_alpha", t, category="vfx")

    meta = {
        "sheet": "tileset_16x16.png",
        "width": 256,
        "height": 128,
        "tileSize": 16,
        "columns": 16,
        "rows": 8,
        "tileCount": len(tiles_meta),
        "tiles": {m["id"]: m for m in tiles_meta},
        "bfsObstacles": {m["bfs_id"]: m["id"] for m in tiles_meta if "bfs_id" in m},
    }
    return sheet.to_png(), meta


# =============================================================================
# 4. TRAINER PAPER-DOLL GENERATOR (5 LAYERS: base + 4 SLOTS x 24 OUTFITS)
# =============================================================================

OUTFIT_STYLE_BY_TYPE: Dict[str, Tuple[str, str, str]] = {
    # type: (head_style, body_style, cloak_style)
    "normal":   ("cap",          "jacket",   "pack_scarf"),
    "fire":     ("visor_helm",   "armor",    "flame_cape"),
    "water":    ("mask_hood",    "wetsuit",  "wave_cape"),
    "grass":    ("hood",         "tunic",    "satchel"),
    "electric": ("headset",      "jacket",   "tesla_coil"),
    "ice":      ("fur_hood",     "parka",    "scarf_cape"),
    "fighting": ("headband",     "gi",       "aura_sash"),
    "poison":   ("plague_mask",  "trench",   "vial_shroud"),
    "ground":   ("turban",       "vest",     "sand_cape"),
    "flying":   ("aviator",      "jacket",   "glider_wings"),
    "psychic":  ("circlet",      "robe",     "psychic_halo"),
    "bug":      ("bug_helm",     "vest",     "catch_net"),
    "rock":     ("miner_helm",   "armor",    "ore_pack"),
    "ghost":    ("fox_hood",     "haori",    "soul_lantern"),
    "dragon":   ("horn_helm",    "armor",    "royal_cape"),
    "dark":     ("cowl",         "trench",   "crescent_cape"),
    "steel":    ("visor_helm",   "armor",    "aegis_shield"),
    "fairy":    ("tiara",        "robe",     "fairy_wings"),
}


def draw_trainer_base_frame(direction: str, frame: int, female: bool = False) -> Canvas:
    """16x24 chibi RPG Trainer base layer (4 dirs x 3 frames)."""
    c = Canvas(16, 24)
    skin = make_ramp("#F7C9A6", "#9E6446")
    hair = make_ramp("#4A3429" if not female else "#7C452B", "#261A15")
    under = make_ramp("#E2E8F0", "#64748B")
    shorts = make_ramp("#475569", "#1E293B")
    eye_col = (34, 42, 64, 255)
    white = (255, 255, 255, 255)

    bob = -1 if frame in (1, 2) else 0
    step = 0 if frame == 0 else (1 if frame == 1 else -1)

    # Soft ground shadow
    c.ellipse(8, 22.2, 4.8, 1.4, (20, 28, 44, 95))

    if direction == "down":
        # Legs
        ly_l = 18 + (0 if step <= 0 else -1)
        ly_r = 18 + (0 if step >= 0 else -1)
        c.rect(5, ly_l, 2, 4, skin["base"])
        c.rect(5, ly_l + 3, 2, 1, shorts["outline"])
        c.rect(9, ly_r, 2, 4, skin["shadow"])
        c.rect(9, ly_r + 3, 2, 1, shorts["outline"])
        c.rect(5, 16 + bob, 6, 3, shorts["base"])
        # Torso & arms
        c.rect(5, 11 + bob, 6, 6, under["base"])
        c.rect(5, 11 + bob, 2, 5, under["light"])
        c.rect(9, 11 + bob, 2, 5, under["shadow"])
        c.rect(3, 12 + bob + (1 if step == 1 else 0), 2, 4, skin["base"])
        c.rect(11, 12 + bob + (1 if step == -1 else 0), 2, 4, skin["shadow"])
        # Head
        c.shaded_ellipse(8, 7 + bob, 4.5, 4.2, skin, False)
        # Hair top & bangs
        c.rect(4, 2 + bob, 8, 3, hair["base"])
        c.rect(5, 2 + bob, 5, 1, hair["light"])
        c.rect(3, 4 + bob, 2, 4 if not female else 7, hair["shadow"])
        c.rect(11, 4 + bob, 2, 4 if not female else 7, hair["shadow"])
        # Eyes (crisp 2px tall with catchlight)
        c.px(6, 7 + bob, eye_col)
        c.px(6, 8 + bob, eye_col)
        c.px(6, 7 + bob, white)
        c.px(9, 7 + bob, eye_col)
        c.px(9, 8 + bob, eye_col)
        c.px(9, 7 + bob, white)
        c.px(5, 8 + bob, (240, 148, 138, 255))
        c.px(10, 8 + bob, (240, 148, 138, 255))
        # Re-stamp dark eye core cleanly
        c.px(6, 8 + bob, eye_col)
        c.px(9, 8 + bob, eye_col)
    elif direction == "up":
        ly_l = 18 + (0 if step <= 0 else -1)
        ly_r = 18 + (0 if step >= 0 else -1)
        c.rect(5, ly_l, 2, 4, skin["shadow"])
        c.rect(9, ly_r, 2, 4, skin["shadow"])
        c.rect(5, 16 + bob, 6, 3, shorts["shadow"])
        c.rect(5, 11 + bob, 6, 6, under["shadow"])
        c.rect(3, 12 + bob + (1 if step == -1 else 0), 2, 4, skin["shadow"])
        c.rect(11, 12 + bob + (1 if step == 1 else 0), 2, 4, skin["shadow"])
        # Back of head covered in hair
        c.shaded_ellipse(8, 7 + bob, 4.6, 4.4, hair, True)
        if female:
            c.rect(6, 10 + bob, 4, 4, hair["base"])
            c.rect(7, 10 + bob, 2, 4, hair["light"])
    else:
        # Side view (left; right is flipped cleanly!)
        # Legs stride
        c.rect(7 + step, 18, 2, 4, skin["shadow"])
        c.rect(7 - step, 18, 2, 4, skin["base"])
        c.rect(6, 16 + bob, 4, 3, shorts["base"])
        c.rect(6, 11 + bob, 4, 6, under["base"])
        c.rect(6, 11 + bob, 2, 5, under["light"])
        c.rect(7 - step, 12 + bob, 2, 4, skin["base"])
        c.shaded_ellipse(8, 7 + bob, 4.1, 4.1, skin, False)
        c.rect(5, 2 + bob, 7, 3, hair["base"])
        c.rect(8, 4 + bob, 4, 5 if not female else 8, hair["shadow"])
        c.px(6, 7 + bob, white)
        c.px(6, 8 + bob, eye_col)
        c.px(5, 8 + bob, (240, 148, 138, 255))

    c.add_colored_outline(skin["outline"])
    if direction == "right":
        return c.flip_x()
    return c


def draw_trainer_slot_frame(
    slot: str,
    direction: str,
    frame: int,
    ramp: Dict[str, RGBA],
    accent: Dict[str, RGBA],
    head_style: str,
    body_style: str,
    cloak_style: str,
) -> Canvas:
    """Draw one Paper-Doll equipment slot (HEAD, BODY, LEGS_BOOTS, ACCESSORY_CLOAK) at 16x24."""
    c = Canvas(16, 24)
    bob = -1 if frame in (1, 2) else 0
    step = 0 if frame == 0 else (1 if frame == 1 else -1)
    d = "left" if direction == "right" else direction

    if slot == "LEGS_BOOTS":
        if d in ("down", "up"):
            ly_l = 18 + (0 if step <= 0 else -1)
            ly_r = 18 + (0 if step >= 0 else -1)
            # Pants
            c.rect(5, 16 + bob, 6, 3, ramp["shadow"] if d == "up" else ramp["base"])
            c.rect(5, 16 + bob, 2, 2, ramp["light"])
            c.rect(5, ly_l, 2, 2, ramp["base"])
            c.rect(9, ly_r, 2, 2, ramp["shadow"])
            # Boots with accent trim
            c.rect(4, ly_l + 2, 3, 2, ramp["outline"])
            c.rect(5, ly_l + 2, 2, 1, accent["base"])
            c.rect(9, ly_r + 2, 3, 2, ramp["outline"])
            c.rect(9, ly_r + 2, 2, 1, accent["shadow"])
        else:
            c.rect(6, 16 + bob, 4, 3, ramp["base"])
            c.rect(7 + step, 18, 2, 2, ramp["shadow"])
            c.rect(6 + step, 20, 3, 2, ramp["outline"])
            c.rect(7 - step, 18, 2, 2, ramp["base"])
            c.rect(5 - step, 20, 3, 2, ramp["outline"])
            c.rect(6 - step, 20, 2, 1, accent["base"])
        c.add_colored_outline(ramp["outline"])

    elif slot == "BODY":
        if d in ("down", "up"):
            w_body = 6
            h_body = 7 if body_style in ("robe", "lab_coat", "trench", "haori") else 6
            c.rect(5, 11 + bob, w_body, h_body, ramp["shadow"] if d == "up" else ramp["base"])
            c.rect(5, 11 + bob, 2, h_body - 1, ramp["light"])
            c.rect(9, 11 + bob, 2, h_body - 1, ramp["shadow"])
            # Sleeves
            c.rect(3, 11 + bob + (1 if step == 1 else 0), 2, 3, ramp["light"])
            c.rect(11, 11 + bob + (1 if step == -1 else 0), 2, 3, ramp["shadow"])
            if d == "down":
                if body_style in ("jacket", "lab_coat", "trench"):
                    c.rect(7, 11 + bob, 2, h_body, accent["hi"])
                    c.px(6, 12 + bob, accent["base"])
                    c.px(9, 12 + bob, accent["base"])
                elif body_style == "armor":
                    c.rect(5, 11 + bob, 6, 2, ramp["hi"])
                    c.rect(7, 13 + bob, 2, 2, accent["hi"])
                    c.rect(5, 15 + bob, 6, 1, accent["base"])
                elif body_style == "gi":
                    c.line(5, 11 + bob, 8, 14 + bob, accent["hi"])
                    c.line(10, 11 + bob, 7, 14 + bob, accent["hi"])
                    c.rect(5, 15 + bob, 6, 1, ramp["outline"])
                else:
                    c.rect(6, 12 + bob, 4, 2, accent["base"])
                    c.rect(5, 15 + bob, 6, 1, accent["hi"])
            else:
                # Back insignia
                c.rect(7, 12 + bob, 2, 3, accent["base"])
        else:
            h_body = 7 if body_style in ("robe", "lab_coat", "trench", "haori") else 6
            c.rect(6, 11 + bob, 4, h_body, ramp["base"])
            c.rect(6, 11 + bob, 2, h_body - 1, ramp["light"])
            c.rect(7 - step, 11 + bob, 2, 3, ramp["hi"])
            c.rect(6, 15 + bob, 4, 1, accent["base"])
        c.add_colored_outline(ramp["outline"])

    elif slot == "HEAD":
        if head_style == "cap":
            if d == "down":
                c.rect(4, 2 + bob, 8, 3, ramp["base"])
                c.rect(5, 2 + bob, 5, 1, ramp["hi"])
                c.rect(3, 4 + bob, 10, 2, ramp["shadow"])
                c.rect(6, 3 + bob, 4, 1, accent["hi"])
            elif d == "up":
                c.rect(4, 2 + bob, 8, 4, ramp["base"])
                c.rect(5, 2 + bob, 6, 1, ramp["light"])
                c.rect(6, 5 + bob, 4, 1, accent["base"])
            else:
                c.rect(4, 2 + bob, 8, 3, ramp["base"])
                c.rect(2, 4 + bob, 6, 2, ramp["shadow"])
                c.rect(5, 3 + bob, 3, 1, accent["hi"])
        elif head_style in ("visor_helm", "miner_helm", "bug_helm", "horn_helm"):
            c.rect(3, 1 + bob, 10, 5, ramp["base"])
            c.rect(4, 1 + bob, 7, 2, ramp["hi"])
            if d == "down":
                c.rect(4, 4 + bob, 8, 2, accent["hi"])
            elif d == "left":
                c.rect(3, 4 + bob, 5, 2, accent["hi"])
            if head_style == "miner_helm":
                c.rect(7, 2 + bob, 2, 2, (255, 248, 130, 255))
            elif head_style == "horn_helm":
                c.line(3, 2 + bob, 1, 0 + bob, accent["hi"])
                c.line(12, 2 + bob, 14, 0 + bob, accent["hi"])
            elif head_style == "bug_helm":
                c.px(5, 0 + bob, accent["hi"])
                c.px(10, 0 + bob, accent["hi"])
        elif head_style in ("crown", "circlet", "tiara"):
            c.rect(4, 2 + bob, 8, 2, ramp["base"])
            for cx in (4, 7, 8, 11):
                c.px(cx, 1 + bob, accent["hi"])
            c.px(7, 2 + bob, accent["hi"])
            c.px(8, 2 + bob, accent["hi"])
        elif head_style in ("hood", "fur_hood", "fox_hood", "cowl", "mask_hood", "plague_mask", "turban"):
            c.rect(3, 1 + bob, 10, 5, ramp["base"])
            c.rect(4, 1 + bob, 6, 2, ramp["light"])
            c.rect(3, 4 + bob, 2, 4, ramp["shadow"])
            c.rect(11, 4 + bob, 2, 4, ramp["shadow"])
            if head_style == "fur_hood":
                c.rect(3, 4 + bob, 10, 1, accent["hi"])
            elif head_style in ("mask_hood", "plague_mask") and d != "up":
                c.rect(5, 6 + bob, 6, 3, accent["base"])
                c.px(6, 7 + bob, ramp["hi"])
                c.px(9, 7 + bob, ramp["hi"])
            elif head_style == "fox_hood":
                c.rect(3, 0 + bob, 2, 2, accent["hi"])
                c.rect(11, 0 + bob, 2, 2, accent["hi"])
            elif head_style == "turban":
                c.rect(4, 2 + bob, 8, 2, accent["base"])
                c.px(8, 2 + bob, accent["hi"])
        elif head_style in ("headband", "headset", "aviator"):
            c.rect(3, 3 + bob, 10, 2, ramp["base"])
            c.rect(5, 3 + bob, 6, 1, accent["hi"])
            if head_style == "headband" and d != "down":
                c.line(11, 4 + bob, 14, 6 + bob, ramp["base"])
            elif head_style == "headset":
                c.rect(2, 5 + bob, 2, 3, accent["hi"])
                c.rect(12, 5 + bob, 2, 3, accent["hi"])
            elif head_style == "aviator":
                c.rect(4, 2 + bob, 8, 3, ramp["base"])
                c.rect(5, 4 + bob, 2, 2, accent["hi"])
                c.rect(9, 4 + bob, 2, 2, accent["hi"])
        elif head_style in ("glasses", "glasses_gold"):
            if d != "up":
                frame_c = accent["hi"] if head_style == "glasses_gold" else ramp["outline"]
                c.rect(4, 6 + bob, 3, 2, frame_c)
                c.rect(9, 6 + bob, 3, 2, frame_c)
                c.px(5, 7 + bob, (186, 230, 253, 255))
                c.px(10, 7 + bob, (186, 230, 253, 255))
                c.rect(7, 7 + bob, 2, 1, frame_c)
            c.rect(4, 2 + bob, 8, 2, ramp["base"])
            c.rect(5, 2 + bob, 6, 1, accent["hi"])
        c.add_colored_outline(ramp["outline"])

    elif slot == "ACCESSORY_CLOAK":
        sway = 1 if frame == 1 else (-1 if frame == 2 else 0)
        if cloak_style in ("glider_wings", "fairy_wings"):
            wing_c = accent["hi"] if cloak_style == "fairy_wings" else ramp["light"]
            # Wing pair on sides/back
            if d in ("down", "up"):
                c.rect(1, 10 + bob + (sway // 2), 3, 6, wing_c)
                c.rect(0, 11 + bob, 2, 4, ramp["hi"])
                c.rect(12, 10 + bob - (sway // 2), 3, 6, wing_c)
                c.rect(14, 11 + bob, 2, 4, ramp["hi"])
            else:
                c.rect(10, 9 + bob, 5, 6, wing_c)
                c.rect(12, 10 + bob, 3, 4, ramp["hi"])
        elif cloak_style in ("psychic_halo", "gold_halo"):
            # Floating luminous halo ring behind shoulders/head
            halo_c = accent["hi"]
            for x, y in ((3, 6), (4, 4), (6, 3), (9, 3), (11, 4), (12, 6), (12, 10), (3, 10)):
                c.px(x, y + bob, halo_c)
            c.px(7, 2 + bob, (255, 255, 255, 255))
            c.px(8, 2 + bob, (255, 255, 255, 255))
        elif cloak_style in ("pack_scarf", "ore_pack", "satchel", "notebook_satchel", "tesla_coil", "catch_net"):
            if d == "up":
                c.rect(4, 11 + bob, 8, 6, ramp["base"])
                c.rect(5, 12 + bob, 6, 4, accent["base"])
                if cloak_style == "tesla_coil":
                    c.rect(6, 8 + bob, 4, 3, (125, 245, 255, 255))
            elif d == "down":
                # Neck scarf & strap edges
                c.rect(5, 10 + bob, 6, 2, accent["hi"])
                c.rect(10, 11 + bob, 2, 3, accent["base"])
                if cloak_style == "tesla_coil":
                    c.px(3, 9 + bob, (125, 245, 255, 255))
                    c.px(12, 9 + bob, (125, 245, 255, 255))
            else:
                c.rect(10, 11 + bob, 4, 6, ramp["base"])
                c.rect(11, 12 + bob, 2, 4, accent["base"])
                c.rect(5, 10 + bob, 5, 2, accent["hi"])
        elif cloak_style in ("soul_lantern", "aura_sash", "vial_shroud", "aegis_shield", "mew_ribbon"):
            if d == "up":
                c.rect(4, 11 + bob, 8, 7, ramp["base"])
                c.rect(5, 12 + bob, 6, 4, accent["hi"])
            elif d == "down":
                c.rect(4, 10 + bob, 8, 2, accent["base"])
                c.rect(12, 13 + bob + sway, 2, 3, accent["hi"])
                c.px(2, 14 + bob, accent["hi"])
            else:
                c.rect(10, 11 + bob, 3, 7, ramp["base"])
                c.rect(11, 12 + bob + sway, 2, 4, accent["hi"])
        else:
            # Flowing Elemental / Sovereign / Prismatic Cape
            if d == "up":
                c.rect(3, 10 + bob, 10, 10, ramp["base"])
                c.rect(4, 11 + bob, 3, 8, ramp["light"])
                c.rect(9, 11 + bob, 3, 8, ramp["shadow"])
                c.rect(3, 19 + bob, 10, 1, accent["hi"])
                if cloak_style == "prismatic_cape":
                    c.rect(5, 14 + bob, 6, 1, (244, 114, 182, 255))
                    c.rect(5, 16 + bob, 6, 1, (56, 189, 248, 255))
                    c.rect(5, 18 + bob, 6, 1, (250, 204, 21, 255))
            elif d == "down":
                c.rect(3, 10 + bob, 2, 9, ramp["shadow"])
                c.rect(11, 10 + bob, 2, 9, ramp["shadow"])
                c.rect(5, 10 + bob, 6, 2, accent["hi"])
                c.px(3, 18 + bob, accent["base"])
                c.px(12, 18 + bob, accent["base"])
            else:
                c.rect(9, 10 + bob, 4, 9, ramp["base"])
                c.rect(11 + (1 if sway > 0 else 0), 13 + bob, 3, 6, ramp["shadow"])
                c.rect(9, 18 + bob, 4, 1, accent["hi"])
        c.add_colored_outline(ramp["outline"])

    if direction == "right":
        return c.flip_x()
    return c


def generate_trainer_paperdoll(types_list: List[str]) -> Tuple[bytes, dict]:
    """Pack 2 base bodies + (18 elemental + 6 special) x 4 slots = 98 strips into 768x600."""
    directions = ["down", "up", "left", "right"]
    frames = ["idle", "walk1", "walk2"]
    strips_per_row = 4  # 4 x (12*16 = 192) = 768 px wide
    strip_w = 192
    strip_h = 24
    total_strips = 2 + (len(types_list) + len(SPECIAL_OUTFITS)) * 4  # 98
    strip_rows = math.ceil(total_strips / strips_per_row)  # 25 -> 600 px tall

    sheet = Canvas(strips_per_row * strip_w, strip_rows * strip_h)
    strip_idx = 0

    def next_origin() -> Tuple[int, int]:
        nonlocal strip_idx
        sr, sc = divmod(strip_idx, strips_per_row)
        strip_idx += 1
        return sc * strip_w, sr * strip_h

    def blit_strip(ox: int, oy: int, drawer: Callable[[str, int], Canvas]) -> None:
        col = 0
        for d in directions:
            for f in range(3):
                spr = drawer(d, f)
                sheet.blit(spr, ox + col * 16, oy)
                col += 1

    # Base bodies (male/default + female)
    bx0, by0 = next_origin()
    blit_strip(bx0, by0, lambda d, f: draw_trainer_base_frame(d, f, female=False))
    bx1, by1 = next_origin()
    blit_strip(bx1, by1, lambda d, f: draw_trainer_base_frame(d, f, female=True))

    bases_meta = {
        "base": {"x": bx0, "y": by0, "w": strip_w, "h": strip_h},
        "base_male": {"x": bx0, "y": by0, "w": strip_w, "h": strip_h},
        "base_female": {"x": bx1, "y": by1, "w": strip_w, "h": strip_h},
    }

    slots_order = ["LEGS_BOOTS", "BODY", "HEAD", "ACCESSORY_CLOAK"]
    outfits_meta: Dict[str, dict] = {}

    # 18 Elemental Outfits
    for tname in types_list:
        p_hex, o_hex, a_hex = TYPE_COLORS[tname]
        ramp = make_ramp(p_hex, o_hex)
        accent = make_ramp(a_hex)
        h_st, b_st, c_st = OUTFIT_STYLE_BY_TYPE[tname]
        slot_entries: Dict[str, dict] = {}
        for slot in slots_order:
            ox, oy = next_origin()
            blit_strip(
                ox, oy,
                lambda d, f, sl=slot, rm=ramp, ac=accent, hs=h_st, bs=b_st, cs=c_st:
                    draw_trainer_slot_frame(sl, d, f, rm, ac, hs, bs, cs),
            )
            slot_entries[slot] = {"x": ox, "y": oy, "w": strip_w, "h": strip_h}
        outfits_meta[tname] = {
            "id": f"outfit_{tname}",
            "type": tname,
            "category": "elemental",
            "name_vi": f"Bộ Trang Phục Hệ {TYPE_NAMES_VI[tname]}",
            "primaryColor": p_hex,
            "outlineColor": o_hex,
            "accentColor": a_hex,
            "slots": slot_entries,
        }

    # 6 Special Outfits
    for sp in SPECIAL_OUTFITS:
        ramp = make_ramp(sp["primary"], sp["outline"])
        accent = make_ramp(sp["accent"])
        slot_entries = {}
        for slot in slots_order:
            ox, oy = next_origin()
            blit_strip(
                ox, oy,
                lambda d, f, sl=slot, rm=ramp, ac=accent,
                       hs=sp["head_style"], bs=sp["body_style"], cs=sp["cloak_style"]:
                    draw_trainer_slot_frame(sl, d, f, rm, ac, hs, bs, cs),
            )
            slot_entries[slot] = {"x": ox, "y": oy, "w": strip_w, "h": strip_h}
        outfits_meta[sp["id"]] = {
            "id": sp["id"],
            "category": "special",
            "name_vi": sp["name_vi"],
            "primaryColor": sp["primary"],
            "outlineColor": sp["outline"],
            "accentColor": sp["accent"],
            "slots": slot_entries,
        }

    meta = {
        "sheet": "trainer_paperdoll.png",
        "width": sheet.w,
        "height": sheet.h,
        "frameWidth": 16,
        "frameHeight": 24,
        "directions": directions,
        "frames": frames,
        "frameOffsets": {
            d: {fn: (di * 3 + fi) * 16 for fi, fn in enumerate(frames)}
            for di, d in enumerate(directions)
        },
        "zOrder": ["base", "LEGS_BOOTS", "BODY", "HEAD", "ACCESSORY_CLOAK"],
        "bases": bases_meta,
        "elementalCount": len(types_list),
        "specialCount": len(SPECIAL_OUTFITS),
        "outfits": outfits_meta,
    }
    return sheet.to_png(), meta


# =============================================================================
# 5. 181 POKEMON BIOLOGICAL HD-PIXEL ART SYNTHESIZER + SHINY LUT + ANCHORS
# =============================================================================

# Iconic canonical color palettes (primary, secondary, accent, eye) for beloved Kanto/Sevii stars
SPECIES_PALETTE_OVERRIDES: Dict[int, Tuple[str, str, str, str]] = {
    1:   ("#56C4A8", "#4CA844", "#E65564", "#D93848"),  # Bulbasaur
    2:   ("#4EBAA0", "#45A049", "#EE6B92", "#D93848"),  # Ivysaur
    3:   ("#42A898", "#3F9648", "#F0608C", "#D93848"),  # Venusaur
    4:   ("#F28036", "#FCE39C", "#FF4B2B", "#2C7E9E"),  # Charmander
    5:   ("#E3473B", "#FDE49E", "#FF9A2E", "#2C7E9E"),  # Charmeleon
    6:   ("#EE762C", "#2D9A9E", "#FFE055", "#248EA6"),  # Charizard
    7:   ("#6BC2EC", "#B56A3C", "#F6E2A4", "#8A3B22"),  # Squirtle
    8:   ("#6E9CE8", "#A55C34", "#EDF5FF", "#8A3B22"),  # Wartortle
    9:   ("#4A84D6", "#9A542C", "#C2CCD8", "#8A3B22"),  # Blastoise
    10:  ("#76C84D", "#F4E27E", "#E85656", "#2B2D42"),  # Caterpie
    12:  ("#6D5CB8", "#F6F7FB", "#E5485A", "#D93848"),  # Butterfree
    15:  ("#F2CE3B", "#3B3748", "#E6EEF7", "#DC2626"),  # Beedrill
    16:  ("#C99663", "#F5E9CE", "#B07A48", "#2B2D42"),  # Pidgey
    18:  ("#D49B5A", "#F6E9CE", "#E64646", "#2B2D42"),  # Pidgeot
    24:  ("#9262B8", "#F2CE54", "#E34A5E", "#FACC15"),  # Arbok
    25:  ("#F7CF30", "#9E6428", "#EF4444", "#2B2D42"),  # Pikachu
    26:  ("#F09832", "#7C4520", "#FCE055", "#2B2D42"),  # Raichu
    34:  ("#8F5BB8", "#DDD4EC", "#F6F7FB", "#D93848"),  # Nidoking
    35:  ("#F7B8CC", "#F9D6E2", "#B57E8E", "#2B2D42"),  # Clefairy
    37:  ("#D9643C", "#F09B42", "#F7E2B2", "#7C3B1E"),  # Vulpix
    38:  ("#F7E9B8", "#F0A842", "#EE6338", "#D93848"),  # Ninetales
    39:  ("#F9B7D0", "#FCE0EB", "#63C7B2", "#2EA89E"),  # Jigglypuff
    50:  ("#A6744C", "#8A6D54", "#F28B9C", "#2B2D42"),  # Diglett
    51:  ("#9E6B44", "#82644B", "#F28B9C", "#2B2D42"),  # Dugtrio
    52:  ("#F4E5B8", "#B58652", "#F5C33B", "#2B2D42"),  # Meowth
    54:  ("#F4D046", "#F7E6A4", "#3B3B4F", "#2B2D42"),  # Psyduck
    59:  ("#EE7B34", "#F7EAD2", "#3A333E", "#2B2D42"),  # Arcanine
    60:  ("#5C94E8", "#F4F7FC", "#F48CA8", "#2B2D42"),  # Poliwag
    61:  ("#4E88E0", "#F4F7FC", "#2B2D42", "#2B2D42"),  # Poliwhirl
    62:  ("#3E78D6", "#F4F7FC", "#2B2D42", "#2B2D42"),  # Poliwrath
    65:  ("#F2CE46", "#A66838", "#C8D4E3", "#2B2D42"),  # Alakazam
    68:  ("#86A2BA", "#3B4254", "#F5C33B", "#D93848"),  # Machamp
    72:  ("#5CA6E0", "#E6465A", "#46589E", "#2B2D42"),  # Tentacool
    73:  ("#5294D6", "#E6465A", "#3B4A8C", "#2B2D42"),  # Tentacruel
    74:  ("#B5A284", "#8A775D", "#D6C6A8", "#2B2D42"),  # Geodude
    78:  ("#FAF0D6", "#F27329", "#FFE055", "#B83B28"),  # Rapidash
    80:  ("#F29BB0", "#B5B8C4", "#F7E6BE", "#2B2D42"),  # Slowbro
    81:  ("#B0BCCB", "#8896A8", "#EF4444", "#2B2D42"),  # Magnemite
    82:  ("#A6B4C4", "#7C8A9E", "#EF4444", "#2B2D42"),  # Magneton
    92:  ("#3B314F", "#9E6BC9", "#F5F5FA", "#F5F5FA"),  # Gastly
    93:  ("#6D4A96", "#A96EE0", "#EF4444", "#F8FAFC"),  # Haunter
    94:  ("#6C5296", "#8B6BB8", "#EF4444", "#EF4444"),  # Gengar
    95:  ("#9DA3AE", "#737A87", "#CBD2DC", "#2B2D42"),  # Onix
    98:  ("#EE6B42", "#F4E5C2", "#D94626", "#2B2D42"),  # Krabby
    99:  ("#E65A38", "#F4E2BC", "#C83A22", "#2B2D42"),  # Kingler
    100: ("#E63B3B", "#F6F7FB", "#3B3B4F", "#2B2D42"),  # Voltorb
    101: ("#F6F7FB", "#E63B3B", "#3B3B4F", "#2B2D42"),  # Electrode
    104: ("#C9925E", "#F4EFE6", "#EFE4D0", "#2B2D42"),  # Cubone
    105: ("#BE8450", "#F4EFE6", "#EFE4D0", "#2B2D42"),  # Marowak
    113: ("#F7B2C8", "#F9D8E4", "#F7EFE2", "#2B2D42"),  # Chansey
    121: ("#8E5CB8", "#F5C33B", "#E63956", "#E63956"),  # Starmie
    123: ("#6EC45C", "#F2E9BE", "#DCE8D8", "#2B2D42"),  # Scyther
    129: ("#EE5A3A", "#F7CE46", "#FAF5E8", "#2B2D42"),  # Magikarp
    130: ("#3B82D6", "#F4E5A4", "#E64646", "#D93848"),  # Gyarados
    131: ("#58A6E0", "#A6A8B8", "#F4EAD2", "#2B2D42"),  # Lapras
    132: ("#C48CE0", "#D9AFF0", "#A66BC4", "#2B2D42"),  # Ditto
    133: ("#C68B53", "#F4E6C4", "#8E5E36", "#4A2E1B"),  # Eevee
    134: ("#5CC0E6", "#EDF5FA", "#3B7BC4", "#2B2D42"),  # Vaporeon
    135: ("#F7D438", "#F8FAFC", "#A67C1E", "#2B2D42"),  # Jolteon
    136: ("#EB6A34", "#F7E29C", "#D94426", "#2B2D42"),  # Flareon
    137: ("#EB6E8A", "#56B8D6", "#F8FAFC", "#2B2D42"),  # Porygon
    142: ("#9A92B5", "#8E5CA8", "#D8D4E6", "#D93848"),  # Aerodactyl
    143: ("#3B7682", "#F4E6C4", "#2B5662", "#2B2D42"),  # Snorlax
    144: ("#68B8F2", "#B8E8FA", "#366BC4", "#D93848"),  # Articuno
    145: ("#F7D02C", "#363844", "#F59E0B", "#2B2D42"),  # Zapdos
    146: ("#F5A632", "#EE4B2B", "#FFE46B", "#2B2D42"),  # Moltres
    147: ("#78A8E8", "#F4F7FC", "#5C84C4", "#2B2D42"),  # Dratini
    148: ("#6BA8F0", "#F4F8FC", "#38BDF8", "#2B2D42"),  # Dragonair
    149: ("#F0A842", "#4BA89E", "#F7E8C4", "#2B2D42"),  # Dragonite
    150: ("#DFD6EB", "#8B52B8", "#C8B6E2", "#8B52B8"),  # Mewtwo
    151: ("#F7B4CE", "#FCE0EC", "#68B8F2", "#3B82F6"),  # Mew
    169: ("#7E4BA8", "#5BB4D6", "#FACC15", "#FACC15"),  # Crobat
    182: ("#6BC45C", "#E84C68", "#F5C33B", "#2B2D42"),  # Bellossom
    186: ("#64C458", "#F5E48A", "#F48CA8", "#2B2D42"),  # Politoed
    196: ("#C99AE6", "#E2C4F5", "#EF4444", "#5B3B8C"),  # Espeon
    197: ("#383B4A", "#FACC15", "#EF4444", "#EF4444"),  # Umbreon
    208: ("#A6B0BE", "#7A8494", "#D4DCE6", "#DC2626"),  # Steelix
    212: ("#DC363C", "#B8C4D4", "#FACC15", "#FACC15"),  # Scizor
    230: ("#5C9CE0", "#F2E4A8", "#3B6EB0", "#DC2626"),  # Kingdra
    233: ("#EB6A8A", "#4CB8D8", "#F8FAFC", "#FACC15"),  # Porygon2
    242: ("#F7AAC2", "#F8FAFC", "#F5DCE6", "#2B2D42"),  # Blissey
    248: ("#78A864", "#466EA8", "#4D7340", "#DC2626"),  # Tyranitar
    282: ("#F4F7FB", "#6CC478", "#EF4444", "#EF4444"),  # Gardevoir
    359: ("#F4F6FA", "#4A566E", "#DC2626", "#DC2626"),  # Absol
    376: ("#5C94BA", "#E2E8F0", "#DC2626", "#DC2626"),  # Metagross
    445: ("#4A66A8", "#E6464C", "#FACC15", "#FACC15"),  # Garchomp
    448: ("#3C84C8", "#343948", "#F5D77F", "#DC2626"),  # Lucario
    462: ("#9BA6B8", "#3C84C8", "#EF4444", "#EF4444"),  # Magnezone
    464: ("#625C68", "#E66E36", "#E5D8B8", "#DC2626"),  # Rhyperior
    465: ("#4668A8", "#2B3448", "#E64C64", "#F8FAFC"),  # Tangrowth
    466: ("#F5CE36", "#343642", "#EF4444", "#DC2626"),  # Electivire
    467: ("#E64B38", "#F5B832", "#343642", "#FACC15"),  # Magmortar
    470: ("#F4E2AE", "#5BB454", "#8A603B", "#6B4423"),  # Leafeon
    471: ("#7CD4E8", "#3C84C8", "#D8F6FF", "#2B4C7E"),  # Glaceon
    474: ("#EC5B88", "#48BCE0", "#FACC15", "#FACC15"),  # Porygon-Z
    658: ("#3B6EC8", "#F484A8", "#F5E288", "#DC2626"),  # Greninja
    700: ("#FCECF2", "#F48CB2", "#6BC2EC", "#3B82F6"),  # Sylveon
    778: ("#EFE4B8", "#4A443E", "#E86C58", "#2B2428"),  # Mimikyu
    887: ("#568A8C", "#E64B6C", "#FACC15", "#FACC15"),  # Dragapult
    900: ("#C99654", "#46424A", "#F4EFE6", "#FACC15"),  # Kleavor
    979: ("#8E8898", "#B6B8C8", "#DC2626", "#DC2626"),  # Annihilape
}

ARCHETYPE_OVERRIDES: Dict[int, str] = {
    1: "quadruped_bulb", 2: "quadruped_bulb", 3: "quadruped_bulb",
    4: "biped_dragon", 5: "biped_dragon", 6: "biped_dragon",
    7: "turtle_shell", 8: "turtle_shell", 9: "turtle_shell",
    10: "insect_bug", 11: "insect_bug", 12: "insect_bug",
    13: "insect_bug", 14: "insect_bug", 15: "insect_bug",
    23: "serpent_eel", 24: "serpent_eel",
    25: "mouse_cute", 26: "mouse_cute", 27: "mouse_cute", 28: "mouse_cute",
    35: "mouse_cute", 36: "mouse_cute", 39: "mouse_cute", 40: "mouse_cute",
    41: "bird_avian", 42: "bird_avian", 169: "bird_avian",
    43: "plant_bloom", 44: "plant_bloom", 45: "plant_bloom", 182: "plant_bloom",
    46: "insect_bug", 47: "insect_bug", 48: "insect_bug", 49: "insect_bug",
    50: "golem_rock", 51: "golem_rock",
    69: "plant_bloom", 70: "plant_bloom", 71: "plant_bloom",
    72: "star_jelly_crab", 73: "star_jelly_crab",
    74: "golem_rock", 75: "golem_rock", 76: "golem_rock",
    81: "orb_mech", 82: "orb_mech", 100: "orb_mech", 101: "orb_mech", 462: "orb_mech",
    88: "ghost_wisp", 89: "ghost_wisp", 92: "ghost_wisp", 93: "ghost_wisp", 94: "ghost_wisp",
    109: "ghost_wisp", 110: "ghost_wisp",
    90: "turtle_shell", 91: "turtle_shell",
    95: "serpent_eel", 208: "serpent_eel",
    98: "star_jelly_crab", 99: "star_jelly_crab",
    102: "plant_bloom", 103: "plant_bloom", 114: "plant_bloom", 465: "plant_bloom",
    120: "star_jelly_crab", 121: "star_jelly_crab",
    123: "biped_dragon", 212: "biped_dragon", 900: "biped_dragon",
    130: "serpent_eel", 131: "turtle_shell", 132: "orb_mech",
    133: "quadruped_fox_beast", 134: "quadruped_fox_beast", 135: "quadruped_fox_beast", 136: "quadruped_fox_beast",
    137: "orb_mech", 233: "orb_mech", 474: "orb_mech",
    138: "turtle_shell", 139: "turtle_shell", 140: "turtle_shell", 141: "biped_dragon",
    142: "bird_avian", 143: "quadruped_bulb",
    144: "bird_avian", 145: "bird_avian", 146: "bird_avian",
    147: "serpent_eel", 148: "serpent_eel", 149: "biped_dragon",
    150: "humanoid_fighter", 151: "mouse_cute",
    196: "quadruped_fox_beast", 197: "quadruped_fox_beast",
    470: "quadruped_fox_beast", 471: "quadruped_fox_beast", 700: "quadruped_fox_beast",
    248: "biped_dragon", 282: "humanoid_fighter", 359: "quadruped_fox_beast",
    376: "golem_rock", 445: "biped_dragon", 448: "humanoid_fighter",
    464: "biped_dragon", 466: "humanoid_fighter", 467: "humanoid_fighter",
    658: "humanoid_fighter", 778: "mouse_cute", 887: "serpent_eel", 979: "humanoid_fighter",
}


def pick_archetype(sp: dict) -> str:
    sid = sp["id"]
    if sid in ARCHETYPE_OVERRIDES:
        return ARCHETYPE_OVERRIDES[sid]
    genus = (sp.get("genus_en") or "").lower()
    types = sp["types"]
    if any(k in genus for k in ("bird", "beak", "duck", "wild duck", "bat")):
        return "bird_avian"
    if any(k in genus for k in ("turtle", "shell", "bivalve")):
        return "turtle_shell"
    if any(k in genus for k in ("snake", "cobra", "worm")):
        return "serpent_eel"
    if any(k in genus for k in ("bug", "cocoon", "butterfly", "bee", "stag", "moth", "mushroom")):
        return "insect_bug"
    if any(k in genus for k in ("fish", "sea", "tadpole", "frog", "goldfish", "dragon")):
        if "water" in types:
            return "fish_aquatic"
        return "biped_dragon"
    if any(k in genus for k in ("fox", "puppy", "legendary", "horse", "bull", "cat", "classy", "sun", "moon", "verdant", "snow", "intertwining", "evolution")):
        return "quadruped_fox_beast"
    if any(k in genus for k in ("mouse", "balloon", "fairy", "egg", "happiness")):
        return "mouse_cute"
    if any(k in genus for k in ("seed", "flower", "weed", "vine", "coconut")):
        return "plant_bloom"
    if any(k in genus for k in ("superpower", "kicking", "punching", "psi", "barrier", "human", "monkey", "hypnosis", "aura")):
        return "humanoid_fighter"
    if any(k in genus for k in ("rock", "megaton", "mole", "iron leg")):
        return "golem_rock"
    if "flying" in types:
        return "bird_avian"
    if "water" in types:
        return "fish_aquatic"
    if "bug" in types:
        return "insect_bug"
    if "ghost" in types:
        return "ghost_wisp"
    if "grass" in types:
        return "plant_bloom"
    if "fighting" in types or "psychic" in types:
        return "humanoid_fighter"
    if "rock" in types or "ground" in types:
        return "biped_dragon"
    return "quadruped_fox_beast"


def build_species_palette(sp: dict) -> Dict[str, RGBA]:
    """Build a crisp, indexed palette for a species (guarantees clean Shiny Palette-Swap)."""
    sid = sp["id"]
    rng = random.Random(sid * 9973 + 31)
    t1 = sp["types"][0]
    t2 = sp["types"][1] if len(sp["types"]) > 1 else None

    if sid in SPECIES_PALETTE_OVERRIDES:
        p_hex, s_hex, a_hex, e_hex = SPECIES_PALETTE_OVERRIDES[sid]
        p_rgb = hex_to_rgb(p_hex)
        s_rgb = hex_to_rgb(s_hex)
        a_rgb = hex_to_rgb(a_hex)
        e_rgb = hex_to_rgb(e_hex)
    else:
        base1 = hex_to_rgb(TYPE_COLORS[t1][0])
        h_jit = rng.uniform(-0.045, 0.045)
        l_jit = rng.uniform(0.92, 1.08)
        p_rgb = shade_rgb(base1, l_jit, rng.uniform(0.92, 1.12), h_jit)
        if t2:
            base2 = hex_to_rgb(TYPE_COLORS[t2][0])
            s_rgb = shade_rgb(base2, rng.uniform(0.95, 1.15), 1.0, rng.uniform(-0.03, 0.03))
        else:
            s_rgb = shade_rgb(p_rgb, 1.32, 0.62, rng.choice((-0.08, 0.08)))
        a_rgb = hex_to_rgb(TYPE_COLORS[t1][2])
        e_rgb = shade_rgb(a_rgb, 0.55, 1.25, 0.42)

    p_hi = shade_rgb(p_rgb, 1.26, 0.94, -0.02)
    p_lo = shade_rgb(p_rgb, 0.72, 1.12, 0.025)
    p_out = shade_rgb(p_rgb, 0.38, 1.18, 0.035)

    s_hi = shade_rgb(s_rgb, 1.22, 0.95, -0.015)
    s_lo = shade_rgb(s_rgb, 0.72, 1.10, 0.02)
    s_out = shade_rgb(s_rgb, 0.40, 1.15, 0.03)

    a_hi = shade_rgb(a_rgb, 1.20, 0.96, -0.015)
    a_lo = shade_rgb(a_rgb, 0.75, 1.10, 0.02)

    # Deduplicate slightly if any two semantic slots collide so Shiny LUT keys stay unambiguous
    used: set[RGB] = set()
    def uniq(rgb: RGB) -> RGBA:
        r, g, b = rgb
        while (r, g, b) in used:
            r = (r + 1) % 256 if r < 254 else r - 1
        used.add((r, g, b))
        return (r, g, b, 255)

    return {
        "p_hi": uniq(p_hi),
        "p_mid": uniq(p_rgb),
        "p_lo": uniq(p_lo),
        "p_out": uniq(p_out),
        "s_hi": uniq(s_hi),
        "s_mid": uniq(s_rgb),
        "s_lo": uniq(s_lo),
        "s_out": uniq(s_out),
        "a_hi": uniq(a_hi),
        "a_mid": uniq(a_rgb),
        "a_lo": uniq(a_lo),
        "eye": uniq(e_rgb),
        "white": (252, 253, 255, 255),
        "pupil": (26, 28, 42, 255),
    }


def compute_shiny_map(sp: dict, pal: Dict[str, RGBA], used_hexes: set[str]) -> Dict[str, str]:
    """Generate a dramatic, harmonious Shiny Palette-Swap LUT (only for hexes present in sprite)."""
    sid = sp["id"]
    t1 = sp["types"][0]
    rng = random.Random(sid * 31337 + 7)

    # Curated hue shifts by primary type for gorgeous iconic shinies (gold, emerald, crimson, obsidian, cosmic)
    shiny_shift_by_type = {
        "fire":     (0.14, 1.12, 0.92),   # black/crimson/gold flames
        "water":    (0.28, 1.08, 1.02),   # violet/magenta/turquoise
        "grass":    (-0.18, 1.10, 1.05),  # autumn gold / teal
        "electric": (0.07, 1.15, 0.92),   # warm amber-orange
        "ice":      (0.24, 1.10, 1.00),   # royal frost-violet
        "fighting": (0.30, 1.08, 1.00),   # jade emerald / golden
        "poison":   (-0.26, 1.12, 1.05),  # neon teal / crimson
        "ground":   (0.18, 1.05, 0.95),   # desert emerald / silver
        "flying":   (0.35, 1.10, 1.02),   # golden / sky-teal
        "psychic":  (-0.32, 1.08, 1.04),  # emerald / cosmic blue
        "bug":      (0.22, 1.12, 1.02),   # bright gold / electric blue
        "rock":     (0.12, 1.10, 0.96),   # golden pyrite / ruby
        "ghost":    (-0.22, 1.15, 1.08),  # spectral cyan / pale silver
        "dragon":   (0.36, 1.12, 1.00),   # emerald / obsidian / gold
        "dark":     (0.45, 1.18, 1.06),   # glowing blue / crimson
        "steel":    (0.12, 1.35, 1.04),   # radiant gold-silver
        "fairy":    (-0.28, 1.10, 1.02),  # sky blue / starlight gold
        "normal":   (0.16, 1.18, 1.02),   # golden / rose
    }
    dh, dsat, dlum = shiny_shift_by_type.get(t1, (0.33, 1.1, 1.0))
    # Per-species twist so evolutions & peers feel special
    if sid == 6:  # Iconic Shiny Black Charizard!
        p_target = (46, 50, 66)
        s_target = (224, 56, 68)
    elif sid == 130:  # Iconic Red Gyarados!
        p_target = (224, 54, 58)
        s_target = (248, 224, 132)
    elif sid == 197:  # Iconic Blue-ring Umbreon!
        p_target = (42, 48, 66)
        s_target = (56, 206, 250)
    elif sid == 376:  # Iconic Silver & Gold Metagross!
        p_target = (218, 224, 234)
        s_target = (242, 194, 48)
    elif sid == 151:  # Iconic Sky-Blue Mew!
        p_target = (108, 202, 248)
        s_target = (182, 232, 255)
    elif sid == 150:  # Iconic Emerald-tail Mewtwo!
        p_target = (232, 234, 240)
        s_target = (76, 204, 118)
    else:
        dh_sp = dh + rng.uniform(-0.08, 0.08)
        p_mid = pal["p_mid"][:3]
        s_mid = pal["s_mid"][:3]
        p_target = shade_rgb(p_mid, dlum, dsat, dh_sp)
        s_target = shade_rgb(s_mid, 1.02, 1.10, -dh_sp * 0.85)

    a_target = shade_rgb(pal["a_mid"][:3], 1.04, 1.12, 0.35 + rng.uniform(-0.08, 0.08))

    shiny_slots: Dict[str, RGB] = {
        "p_hi":  shade_rgb(p_target, 1.26, 0.94, -0.02),
        "p_mid": p_target,
        "p_lo":  shade_rgb(p_target, 0.72, 1.12, 0.025),
        "p_out": shade_rgb(p_target, 0.38, 1.18, 0.035),
        "s_hi":  shade_rgb(s_target, 1.22, 0.95, -0.015),
        "s_mid": s_target,
        "s_lo":  shade_rgb(s_target, 0.72, 1.10, 0.02),
        "s_out": shade_rgb(s_target, 0.40, 1.15, 0.03),
        "a_hi":  shade_rgb(a_target, 1.20, 0.96, -0.015),
        "a_mid": a_target,
        "a_lo":  shade_rgb(a_target, 0.75, 1.10, 0.02),
    }

    lut: Dict[str, str] = {}
    for k, target_rgb in shiny_slots.items():
        from_hex = rgba_to_hex(pal[k])
        to_hex = f"#{target_rgb[0]:02X}{target_rgb[1]:02X}{target_rgb[2]:02X}"
        if from_hex in used_hexes and from_hex != to_hex:
            lut[from_hex] = to_hex
    return lut


def render_pokemon_sprite(
    sp: dict,
    pal: Dict[str, RGBA],
    frame: int = 0,
) -> Tuple[Canvas, Dict[str, Dict[str, int]], Dict[str, int]]:
    """
    Synthesize a crisp, symmetrical-with-character 32x32 HD-Pixel Art Pokémon sprite.
    Uses ONLY indexed palette colors so Shiny Palette-Swap works with 100% pixel fidelity!
    Returns: (canvas_32x32, anchors_dict, bounds_dict)
    """
    sid = sp["id"]
    bst = sp["base_stats"]["bst"]
    types = sp["types"]
    t1 = types[0]
    t2 = types[1] if len(types) > 1 else None
    arch = pick_archetype(sp)
    rng = random.Random(sid * 7919 + 101)

    # Size scaling smoothly by BST (babies are compact/cute; final/legendaries fill canvas heroically)
    scale = 0.76 + 0.28 * max(0.0, min(1.0, (bst - 200) / 400.0))
    if sp.get("is_legendary") or sp.get("is_mythical"):
        scale = min(1.08, scale + 0.06)

    c = Canvas(32, 32)
    bob = -1 if frame == 1 else 0

    p_ramp = {"hi": pal["p_hi"], "light": pal["p_hi"], "base": pal["p_mid"], "shadow": pal["p_lo"], "outline": pal["p_out"]}
    s_ramp = {"hi": pal["s_hi"], "light": pal["s_hi"], "base": pal["s_mid"], "shadow": pal["s_lo"], "outline": pal["s_out"]}
    a_ramp = {"hi": pal["a_hi"], "light": pal["a_hi"], "base": pal["a_mid"], "shadow": pal["a_lo"], "outline": pal["p_out"]}

    cx = 16.0
    head_x, head_y = 16, 10
    neck_x, neck_y = 16, 15
    aura_x, aura_y = 16, 16

    def draw_eyes(ex_l: int, ex_r: int, ey: int, big: bool = True, fierce: bool = False) -> None:
        if big:
            for ex in (ex_l, ex_r):
                c.px(ex, ey, pal["white"])
                c.px(ex, ey + 1, pal["eye"])
                c.px(ex + (1 if ex == ex_l else -1), ey + 1, pal["pupil"])
                c.px(ex + (1 if ex == ex_l else -1), ey, pal["pupil"])
                if fierce:
                    # Angled brow
                    c.px(ex, ey - 1, pal["p_out"])
                    c.px(ex + (1 if ex == ex_l else -1), ey, pal["p_out"])
        else:
            for ex in (ex_l, ex_r):
                c.px(ex, ey, pal["pupil"])
                c.px(ex, ey - 1, pal["white"])

    def draw_wings(wing_y: int, span: float, height: float, ramp: Dict[str, RGBA], bat: bool = False) -> None:
        flap = -2 if frame == 1 else 0
        for side in (-1, 1):
            for i in range(1, int(span) + 1):
                t = i / span
                wx = int(round(cx + side * (4 + i)))
                wy_top = int(round(wing_y - height * math.sin(t * math.pi * 0.85) + flap * t))
                wy_bot = int(round(wing_y + (2 if not bat else 4) * (1 - t * 0.6) + flap * t * 0.5))
                for y in range(min(wy_top, wy_bot), max(wy_top, wy_bot) + 1):
                    if bat and y > wy_bot - 1 and (i % 3 == 0):
                        continue
                    col = ramp["hi"] if y <= wy_top + 1 else (ramp["shadow"] if y >= wy_bot - 1 else ramp["base"])
                    c.px(wx, y, col)

    def draw_tail(tx: int, ty: int, style: str) -> None:
        wag = 1 if frame == 1 else 0
        if style == "flame":
            c.line(tx, ty, tx + 5, ty - 2 + wag, pal["p_mid"])
            c.line(tx, ty + 1, tx + 5, ty - 1 + wag, pal["p_lo"])
            c.shaded_ellipse(tx + 6, ty - 3 + wag, 2.3, 2.8, a_ramp, True)
            c.px(tx + 6, ty - 4 + wag, pal["white"])
        elif style == "bolt":
            c.line(tx, ty, tx + 3, ty - 2 + wag, pal["s_mid"])
            c.line(tx + 3, ty - 2 + wag, tx + 2, ty - 5 + wag, pal["p_hi"])
            c.line(tx + 2, ty - 5 + wag, tx + 6, ty - 7 + wag, pal["p_hi"])
            c.line(tx + 2, ty - 4 + wag, tx + 6, ty - 6 + wag, pal["p_mid"])
        elif style == "fluffy":
            c.shaded_ellipse(tx + 4, ty - 2 + wag, 3.6, 3.2, s_ramp, True)
            c.shaded_ellipse(tx + 6, ty - 4 + wag, 2.4, 2.2, a_ramp, True)
        elif style == "fin":
            c.line(tx, ty, tx + 4, ty - 1 + wag, pal["p_mid"])
            c.shaded_ellipse(tx + 5, ty - 3 + wag, 2.2, 3.2, a_ramp, True)
            c.shaded_ellipse(tx + 5, ty + 1 + wag, 2.0, 2.2, s_ramp, False)
        elif style == "long":
            c.line(tx, ty, tx + 5, ty + 1 + wag, pal["p_mid"])
            c.line(tx + 5, ty + 1 + wag, tx + 7, ty - 3 + wag, pal["p_hi"])
            c.px(tx + 7, ty - 4 + wag, pal["a_hi"])

    # ---- DRAW BY BIOLOGICAL ARCHETYPE ----
    if arch == "quadruped_bulb":
        if sid == 143:  # Iconic Snorlax: giant cozy sleeping bear!
            by = 19 + bob
            c.shaded_ellipse(cx, by, 9.5, 8.2, p_ramp, True)
            c.shaded_ellipse(cx, by + 1, 6.8, 5.8, s_ramp, False)
            # Feet with claws
            c.shaded_ellipse(cx - 6, by + 7, 3.2, 2.2, s_ramp, True)
            c.shaded_ellipse(cx + 6, by + 7, 3.2, 2.2, s_ramp, True)
            # Round head + bear ears + sleeping closed eyes!
            hx, hy = cx, by - 8
            c.shaded_ellipse(hx, hy, 5.4, 4.4, p_ramp, True)
            c.shaded_ellipse(hx, hy + 1, 4.0, 2.8, s_ramp, False)
            c.rect(int(hx - 5), int(hy - 5), 2, 3, pal["p_hi"])
            c.rect(int(hx + 3), int(hy - 5), 2, 3, pal["p_mid"])
            c.line(int(hx - 3), int(hy), int(hx - 1), int(hy), pal["pupil"])
            c.line(int(hx + 1), int(hy), int(hx + 3), int(hy), pal["pupil"])
            c.line(int(hx - 1), int(hy + 2), int(hx + 1), int(hy + 2), pal["p_out"])
            head_x, head_y = int(hx), int(hy - 5)
            neck_x, neck_y = int(hx), int(hy + 4)
            aura_x, aura_y = int(cx), int(by - 1)
        else:
            bw, bh = 8.2 * scale, 5.8 * scale
            by = 19 + bob
            # Back bulb / flower / crystal
            bulb_y = int(by - bh - 1)
            c.shaded_ellipse(cx, bulb_y, 5.5 * scale, 4.8 * scale, s_ramp, True)
            if sid in (2, 3):  # Ivysaur / Venusaur blooming flower!
                c.shaded_ellipse(cx, bulb_y - 2, 4.2 * scale, 2.4 * scale, a_ramp, True)
                c.px(int(cx), bulb_y - 2, pal["white"])
            # 4 Sturdy legs
            for lx in (int(cx - bw + 2), int(cx - bw + 4), int(cx + bw - 5), int(cx + bw - 3)):
                c.rect(lx, int(by + bh - 3), 3, 5, pal["p_lo"])
                c.rect(lx, int(by + bh - 3), 2, 4, pal["p_mid"])
            # Wide low body
            c.shaded_ellipse(cx, by, bw, bh, p_ramp, True)
            # Head slightly front-left/center
            hx, hy = cx - 2.2, by - 1.5
            c.shaded_ellipse(hx, hy, 5.2 * scale, 4.4 * scale, p_ramp, True)
            # Cute ears
            c.rect(int(hx - 4), int(hy - 5), 2, 3, pal["p_hi"])
            c.rect(int(hx + 2), int(hy - 5), 2, 3, pal["p_mid"])
            draw_eyes(int(hx - 2), int(hx + 2), int(hy - 1), big=True, fierce=(bst > 450))
            c.line(int(hx - 1), int(hy + 2), int(hx + 1), int(hy + 2), pal["p_out"])
            head_x, head_y = int(hx), int(hy - 4 * scale)
            neck_x, neck_y = int(hx + 1), int(hy + 3)
            aura_x, aura_y = int(cx), int(by - 2)

    elif arch == "turtle_shell":
        bw, bh = 7.4 * scale, 7.2 * scale
        by = 18 + bob
        # Tail
        draw_tail(int(cx + bw - 2), int(by + 2), "fluffy" if sid in (7, 8) else "fin")
        # Shell behind/around body
        c.shaded_ellipse(cx + 1.2, by, bw, bh, s_ramp, True)
        # Shell hex trim
        c.line(int(cx - 2), int(by - 3), int(cx + 5), int(by - 3), pal["s_out"])
        c.line(int(cx - 2), int(by + 2), int(cx + 5), int(by + 2), pal["s_out"])
        if sid == 9:  # Blastoise twin hydro-cannons!
            c.rect(int(cx - 6), int(by - 9), 3, 5, pal["a_hi"])
            c.rect(int(cx + 4), int(by - 9), 3, 5, pal["a_mid"])
        # Belly plate
        c.shaded_ellipse(cx - 1.5, by + 1, bw * 0.58, bh * 0.68, a_ramp, False)
        # Arms & Legs
        c.rect(int(cx - bw), int(by - 1), 3, 4, pal["p_mid"])
        c.rect(int(cx + bw - 3), int(by - 1), 3, 4, pal["p_lo"])
        c.rect(int(cx - 5), int(by + bh - 2), 3, 4, pal["p_mid"])
        c.rect(int(cx + 2), int(by + bh - 2), 3, 4, pal["p_lo"])
        # Head
        hx, hy = cx - 1.5, by - bh + 0.5
        c.shaded_ellipse(hx, hy, 4.6 * scale, 4.2 * scale, p_ramp, True)
        draw_eyes(int(hx - 2), int(hx + 2), int(hy - 1), big=True, fierce=(bst > 450))
        head_x, head_y = int(hx), int(hy - 4 * scale)
        neck_x, neck_y = int(hx), int(hy + 4)
        aura_x, aura_y = int(cx), int(by)

    elif arch == "biped_dragon":
        bw, bh = 6.2 * scale, 7.2 * scale
        by = 19 + bob
        # Wings for winged dragons/fire-flying/bug-steel
        if "flying" in types or sid in (6, 123, 149, 212):
            draw_wings(int(by - 4), 8.5 * scale, 7.0 * scale, s_ramp, bat=(t1 != "bug"))
        # Tail
        t_style = "flame" if t1 == "fire" else ("fin" if "water" in types else "long")
        draw_tail(int(cx + 4), int(by + 3), t_style)
        # Legs
        c.rect(int(cx - 5), int(by + bh - 3), 3, 5, pal["p_mid"])
        c.rect(int(cx + 2), int(by + bh - 3), 3, 5, pal["p_lo"])
        # Torso + contrasting belly
        c.shaded_ellipse(cx, by, bw, bh, p_ramp, True)
        c.shaded_ellipse(cx, by + 1, bw * 0.58, bh * 0.68, s_ramp, False)
        # Arms / Claws / Scythes
        arm_c = pal["a_hi"] if sid in (123, 212, 900) else pal["p_mid"]
        c.line(int(cx - bw), int(by - 2), int(cx - bw - 3), int(by + 1 - bob), arm_c)
        c.line(int(cx + bw), int(by - 2), int(cx + bw + 3), int(by + 1 + bob), arm_c)
        # Head + Horns/Crest
        hx, hy = cx, by - bh - 1.5
        c.shaded_ellipse(hx, hy, 4.6 * scale, 4.0 * scale, p_ramp, True)
        # Twin horns/crests
        horn_h = 3 + (1 if bst >= 500 else 0)
        c.line(int(hx - 3), int(hy - 2), int(hx - 5), int(hy - 2 - horn_h), pal["a_hi"])
        c.line(int(hx + 3), int(hy - 2), int(hx + 5), int(hy - 2 - horn_h), pal["a_mid"])
        draw_eyes(int(hx - 2), int(hx + 2), int(hy - 1), big=True, fierce=True)
        head_x, head_y = int(hx), int(hy - 4 * scale)
        neck_x, neck_y = int(hx), int(hy + 4)
        aura_x, aura_y = int(cx), int(by - 1)

    elif arch == "bird_avian":
        by = 17 + bob
        bw, bh = 5.0 * scale, 5.6 * scale
        is_bat = "bat" in (sp.get("genus_en") or "").lower() or sid in (41, 42, 169, 142)
        draw_wings(int(by - 2), 9.5 * scale, 7.5 * scale, p_ramp if not is_bat else s_ramp, bat=is_bat)
        # Tail plumes
        c.shaded_ellipse(cx, by + bh + 1, 3.5 * scale, 3.2 * scale, a_ramp, True)
        # Body + breast plumage
        c.shaded_ellipse(cx, by, bw, bh, p_ramp, True)
        c.shaded_ellipse(cx, by + 1, bw * 0.65, bh * 0.65, s_ramp, False)
        # Talons
        c.line(int(cx - 2), int(by + bh), int(cx - 3), int(by + bh + 3), pal["a_mid"])
        c.line(int(cx + 2), int(by + bh), int(cx + 3), int(by + bh + 3), pal["a_mid"])
        # Head + crest + sharp beak
        hx, hy = cx, by - bh - 0.5
        c.shaded_ellipse(hx, hy, 4.0 * scale, 3.6 * scale, p_ramp, True)
        # Crest feathers
        c.line(int(hx), int(hy - 3), int(hx - 2), int(hy - 6), pal["a_hi"])
        c.line(int(hx), int(hy - 3), int(hx + 2), int(hy - 6), pal["a_mid"])
        draw_eyes(int(hx - 2), int(hx + 2), int(hy - 1), big=True, fierce=(bst > 400))
        if not is_bat:
            c.rect(int(hx - 1), int(hy + 1), 2, 2, pal["a_hi"])
            c.px(int(hx), int(hy + 3), pal["a_lo"])
        head_x, head_y = int(hx), int(hy - 4 * scale)
        neck_x, neck_y = int(hx), int(hy + 3)
        aura_x, aura_y = int(cx), int(by - 1)

    elif arch == "quadruped_fox_beast":
        bw, bh = 7.4 * scale, 4.8 * scale
        by = 19 + bob
        # Lush tail (fiery/fluffy/ribbony/fin for Vaporeon)
        t_style = "fin" if sid == 134 else ("flame" if t1 == "fire" else ("bolt" if t1 == "electric" else "fluffy"))
        draw_tail(int(cx + bw - 2), int(by - 1), t_style)
        # 4 agile legs
        for lx in (int(cx - bw + 2), int(cx - bw + 4), int(cx + bw - 5), int(cx + bw - 3)):
            c.rect(lx, int(by + bh - 2), 2, 6, pal["p_mid"])
            c.px(lx, int(by + bh + 3), pal["s_mid"])
        # Body + fluffy neck mane
        c.shaded_ellipse(cx, by, bw, bh, p_ramp, True)
        hx, hy = cx - 4.0 * scale, by - 4.0 * scale
        c.shaded_ellipse(hx + 1.2, hy + 3.2, 4.0 * scale, 2.8 * scale, s_ramp, True)
        # Head + tall expressive fox/cat ears
        c.shaded_ellipse(hx, hy, 4.4 * scale, 4.0 * scale, p_ramp, True)
        c.line(int(hx - 3), int(hy - 2), int(hx - 5), int(hy - 7), pal["p_hi"])
        c.line(int(hx - 2), int(hy - 2), int(hx - 4), int(hy - 6), pal["a_mid"])
        c.line(int(hx + 2), int(hy - 2), int(hx + 4), int(hy - 7), pal["p_mid"])
        c.line(int(hx + 1), int(hy - 2), int(hx + 3), int(hy - 6), pal["a_mid"])
        if sid == 196:  # Espeon forehead ruby!
            c.px(int(hx), int(hy - 2), pal["a_hi"])
        elif sid == 197:  # Umbreon forehead ring!
            c.px(int(hx), int(hy - 2), pal["s_hi"])
        draw_eyes(int(hx - 2), int(hx + 2), int(hy), big=True, fierce=(bst > 490))
        head_x, head_y = int(hx), int(hy - 4 * scale)
        neck_x, neck_y = int(hx + 1), int(hy + 3)
        aura_x, aura_y = int(cx), int(by - 2)

    elif arch == "mouse_cute":
        bw, bh = 5.8 * scale, 6.2 * scale
        by = 20 + bob
        # Signature tail
        t_style = "bolt" if sid in (25, 26) else "long"
        draw_tail(int(cx + 4), int(by + 1), t_style)
        # Compact chubby body + belly
        c.shaded_ellipse(cx, by, bw, bh, p_ramp, True)
        c.shaded_ellipse(cx, by + 1, bw * 0.55, bh * 0.60, s_ramp, False)
        # Cute stubby arms & feet
        c.rect(int(cx - bw - 1), int(by - 1), 2, 3, pal["p_mid"])
        c.rect(int(cx + bw), int(by - 1), 2, 3, pal["p_lo"])
        c.rect(int(cx - 4), int(by + bh - 1), 3, 2, pal["p_lo"])
        c.rect(int(cx + 1), int(by + bh - 1), 3, 2, pal["p_lo"])
        # Big adorable head
        hx, hy = cx, by - bh - 1.5
        c.shaded_ellipse(hx, hy, 5.2 * scale, 4.6 * scale, p_ramp, True)
        # Tall iconic ears (tipped dark/accent for Pikachu/Mimikyu!)
        ear_len = 6 if sid in (25, 26, 778) else 4
        c.line(int(hx - 3), int(hy - 3), int(hx - 5), int(hy - 3 - ear_len), pal["p_hi"])
        c.line(int(hx - 2), int(hy - 3), int(hx - 4), int(hy - 2 - ear_len), pal["p_mid"])
        c.px(int(hx - 5), int(hy - 3 - ear_len), pal["s_out"])
        c.line(int(hx + 3), int(hy - 3), int(hx + 5), int(hy - 3 - ear_len), pal["p_mid"])
        c.line(int(hx + 2), int(hy - 3), int(hx + 4), int(hy - 2 - ear_len), pal["p_lo"])
        c.px(int(hx + 5), int(hy - 3 - ear_len), pal["s_out"])
        # Big cute eyes + rosy cheeks!
        draw_eyes(int(hx - 2), int(hx + 2), int(hy - 1), big=True, fierce=False)
        c.px(int(hx - 4), int(hy + 1), pal["a_hi"])
        c.px(int(hx + 4), int(hy + 1), pal["a_hi"])
        head_x, head_y = int(hx), int(hy - 5 * scale)
        neck_x, neck_y = int(hx), int(hy + 4)
        aura_x, aura_y = int(cx), int(by - 2)

    elif arch == "serpent_eel":
        # Sinuous S-coil segments from tail up to fierce crested head
        segs = 8
        for i in range(segs):
            t = i / (segs - 1)
            sx = cx + math.sin(t * math.pi * 2.2 + (0.3 if frame == 1 else 0.0)) * (7.0 * scale)
            sy = 25 - t * (16.5 * scale) + bob
            sr = (2.2 + 2.0 * math.sin(t * math.pi * 0.8 + 0.3)) * scale
            ramp_use = p_ramp if (i % 2 == 0 or sid not in (95, 208)) else s_ramp
            c.shaded_ellipse(sx, sy, sr, sr * 0.92, ramp_use, True)
            if i == segs - 1:
                hx, hy = sx, sy - 1
                # Crest fins/hood
                c.line(int(hx - 4), int(hy), int(hx - 6), int(hy - 3), pal["a_hi"])
                c.line(int(hx + 4), int(hy), int(hx + 6), int(hy - 3), pal["a_mid"])
                draw_eyes(int(hx - 2), int(hx + 2), int(hy - 1), big=True, fierce=(bst > 380))
                head_x, head_y = int(hx), int(hy - 4)
                neck_x, neck_y = int(hx), int(hy + 4)
        aura_x, aura_y = int(cx), 16

    elif arch == "insect_bug":
        by = 18 + bob
        if sid in (11, 14):  # Metapod / Kakuna sleek crescent cocoon!
            c.shaded_ellipse(cx, by, 4.2, 8.2, p_ramp, True)
            c.shaded_ellipse(cx + 2, by - 2, 3.2, 5.2, p_ramp, True)
            c.line(int(cx - 2), int(by - 2), int(cx + 3), int(by), pal["p_out"])
            c.line(int(cx - 2), int(by + 3), int(cx + 3), int(by + 4), pal["p_out"])
            draw_eyes(int(cx - 2), int(cx + 1), int(by - 4), big=False, fierce=True)
            head_x, head_y = int(cx), int(by - 8)
            neck_x, neck_y = int(cx), int(by - 1)
            aura_x, aura_y = int(cx), int(by)
        else:
            has_wings = sid in (12, 15, 49) or "flying" in types
            if has_wings:
                draw_wings(int(by - 2), 9.0 * scale, 6.8 * scale, s_ramp, bat=False)
            # Segmented abdomen & thorax
            c.shaded_ellipse(cx, by + 4, 4.8 * scale, 4.2 * scale, p_ramp, True)
            c.line(int(cx - 3), int(by + 4), int(cx + 3), int(by + 4), pal["s_out"])
            c.shaded_ellipse(cx, by - 1, 4.4 * scale, 4.0 * scale, p_ramp, True)
            # Head + antennae + big compound eyes
            hx, hy = cx, by - 6
            c.shaded_ellipse(hx, hy, 4.0 * scale, 3.6 * scale, p_ramp, True)
            c.line(int(hx - 2), int(hy - 3), int(hx - 5), int(hy - 7), pal["a_hi"])
            c.line(int(hx + 2), int(hy - 3), int(hx + 5), int(hy - 7), pal["a_hi"])
            # Big compound eyes
            c.shaded_ellipse(hx - 2.2, hy, 1.8, 2.0, a_ramp, True)
            c.shaded_ellipse(hx + 2.2, hy, 1.8, 2.0, a_ramp, True)
            c.px(int(hx - 2), int(hy - 1), pal["white"])
            c.px(int(hx + 2), int(hy - 1), pal["white"])
            head_x, head_y = int(hx), int(hy - 4)
            neck_x, neck_y = int(hx), int(hy + 3)
            aura_x, aura_y = int(cx), int(by)

    elif arch == "fish_aquatic":
        by = 17 + bob
        bw, bh = 7.4 * scale, 5.4 * scale
        draw_tail(int(cx + bw - 1), int(by), "fin")
        # Dorsal fin
        c.shaded_ellipse(cx, by - bh - 1, 3.8 * scale, 3.0 * scale, a_ramp, True)
        # Streamlined body
        c.shaded_ellipse(cx - 1, by, bw, bh, p_ramp, True)
        c.shaded_ellipse(cx - 1, by + 2, bw * 0.72, bh * 0.45, s_ramp, False)
        # Side pectoral fin
        c.shaded_ellipse(cx + 1, by + 2, 3.2 * scale, 2.2 * scale, a_ramp, True)
        draw_eyes(int(cx - 5), int(cx - 2), int(by - 1), big=True, fierce=False)
        head_x, head_y = int(cx - 3), int(by - bh)
        neck_x, neck_y = int(cx - 2), int(by + 3)
        aura_x, aura_y = int(cx), int(by)

    elif arch == "humanoid_fighter":
        by = 17 + bob
        bw, bh = 5.0 * scale, 6.0 * scale
        if sid == 150:  # Mewtwo signature purple bio-tail behind legs
            draw_tail(int(cx + 3), int(by + 4), "long")
        # Legs (or flowing emerald-white gown for Gardevoir!)
        if sid == 282:
            for dy in range(9):
                hw = 3 + dy // 2
                c.rect(int(cx - hw), int(by + 2 + dy), hw * 2, 1, pal["p_hi"] if dy < 5 else pal["p_mid"])
                c.rect(int(cx - 2), int(by + 3 + dy), 4, 1, pal["s_mid"])
        else:
            c.rect(int(cx - 4), int(by + bh - 2), 3, 6, pal["p_mid"])
            c.rect(int(cx + 1), int(by + bh - 2), 3, 6, pal["p_lo"])
        # Heroic torso + chest/scarf detail
        c.shaded_ellipse(cx, by, bw, bh, p_ramp, True)
        c.shaded_ellipse(cx, by, bw * 0.56, bh * 0.65, s_ramp, False)
        if sid == 658:  # Greninja pink scarf!
            c.rect(int(cx - 4), int(by - 5), 8, 2, pal["s_hi"])
            c.line(int(cx + 4), int(by - 5), int(cx + 8), int(by - 3 + bob), pal["s_mid"])
        elif sid == 282:  # Gardevoir red chest crystal
            c.rect(int(cx - 1), int(by - 2), 2, 3, pal["a_hi"])
        else:
            c.rect(int(cx - bw + 1), int(by + 3), int(bw * 2 - 2), 2, pal["a_hi"])
        # Connected sleek 2px shaded arms (no floating ball mittens!)
        arm_dy = -1 if frame == 1 else 1
        for side in (-1, 1):
            ax0 = int(cx + side * (bw - 1))
            ay0 = int(by - 3)
            ax1 = int(cx + side * (bw + 3))
            ay1 = int(by + 1 + (arm_dy if side < 0 else -arm_dy))
            c.line(ax0, ay0, ax1, ay1, pal["p_hi"] if side < 0 else pal["p_mid"])
            c.line(ax0, ay0 + 1, ax1, ay1 + 1, pal["p_mid"] if side < 0 else pal["p_lo"])
            c.rect(ax1 - 1, ay1, 2, 2, pal["s_hi"] if sid in (65, 448, 466, 467) else pal["p_mid"])
        if sid == 68:  # Machamp upper second pair of arms!
            c.line(int(cx - bw + 1), int(by - 4), int(cx - bw - 3), int(by - 7), pal["p_hi"])
            c.line(int(cx - bw + 1), int(by - 3), int(cx - bw - 3), int(by - 6), pal["p_mid"])
            c.line(int(cx + bw - 1), int(by - 4), int(cx + bw + 3), int(by - 7), pal["p_mid"])
            c.line(int(cx + bw - 1), int(by - 3), int(cx + bw + 3), int(by - 6), pal["p_lo"])
        # Head + crest/ears
        hx, hy = cx, by - bh - 2.0
        c.shaded_ellipse(hx, hy, 4.2 * scale, 4.0 * scale, p_ramp, True)
        if sid == 282:  # Gardevoir green hair helmet
            c.shaded_ellipse(hx, hy - 1.5, 4.5, 2.8, s_ramp, True)
        else:
            c.line(int(hx - 2), int(hy - 3), int(hx - 4), int(hy - 6), pal["s_hi"])
            c.line(int(hx + 2), int(hy - 3), int(hx + 4), int(hy - 6), pal["s_mid"])
        draw_eyes(int(hx - 2), int(hx + 2), int(hy - 1), big=True, fierce=(sid != 282))
        head_x, head_y = int(hx), int(hy - 4 * scale)
        neck_x, neck_y = int(hx), int(hy + 4)
        aura_x, aura_y = int(cx), int(by - 1)

    elif arch == "plant_bloom":
        by = 20 + bob
        # Bulbous body + cute feet
        c.rect(int(cx - 4), int(by + 4), 3, 4, pal["p_lo"])
        c.rect(int(cx + 1), int(by + 4), 3, 4, pal["p_lo"])
        c.shaded_ellipse(cx, by, 6.2 * scale, 5.4 * scale, p_ramp, True)
        # Layered leafy / blossom crown on top!
        for ang in (-55, -25, 0, 25, 55):
            rad = math.radians(ang)
            px = cx + math.sin(rad) * (7.5 * scale)
            py = by - 5.5 * scale - math.cos(rad) * (4.0 * scale) + (1 if frame == 1 else 0)
            c.shaded_ellipse(px, py, 3.0 * scale, 2.4 * scale, s_ramp if abs(ang) > 20 else a_ramp, True)
        draw_eyes(int(cx - 2), int(cx + 2), int(by - 1), big=True, fierce=False)
        head_x, head_y = int(cx), int(by - 9 * scale)
        neck_x, neck_y = int(cx), int(by + 2)
        aura_x, aura_y = int(cx), int(by - 2)

    elif arch == "ghost_wisp":
        by = 17 + bob
        # Billowing spectral aura wisps
        for i in range(6):
            ang = i * (math.pi / 3.0) + (0.25 if frame == 1 else 0.0)
            wx = cx + math.cos(ang) * (8.5 * scale)
            wy = by + math.sin(ang) * (7.2 * scale)
            c.shaded_ellipse(wx, wy, 2.8 * scale, 2.8 * scale, s_ramp, False)
        # Main spectral body + pointed horns/ears
        c.shaded_ellipse(cx, by, 7.2 * scale, 6.8 * scale, p_ramp, True)
        c.line(int(cx - 5), int(by - 4), int(cx - 8), int(by - 10), pal["p_hi"])
        c.line(int(cx + 5), int(by - 4), int(cx + 8), int(by - 10), pal["p_mid"])
        # Menacing glowing eyes + iconic Cheshire grin!
        draw_eyes(int(cx - 3), int(cx + 3), int(by - 2), big=True, fierce=True)
        for gx in range(int(cx - 4), int(cx + 5)):
            gy = int(by + 2 + (1 if abs(gx - cx) < 2 else 0))
            c.px(gx, gy, pal["white"] if gx % 2 == 0 else pal["p_out"])
        head_x, head_y = int(cx), int(by - 7 * scale)
        neck_x, neck_y = int(cx), int(by + 5)
        aura_x, aura_y = int(cx), int(by)

    elif arch == "golem_rock":
        by = 18 + bob
        if sid in (50, 51):  # Diglett / Dugtrio emerging from rocky dirt mound!
            c.shaded_ellipse(cx, 24, 9.5, 3.6, s_ramp, False)
            heads = [(cx, 17 + bob)] if sid == 50 else [(cx - 5, 19 + bob), (cx + 5, 19 + bob), (cx, 14 + bob)]
            for hx, hy in heads:
                c.rect(int(hx - 3), int(hy), 6, int(24 - hy), pal["p_mid"])
                c.shaded_ellipse(hx, hy, 3.2, 3.2, p_ramp, True)
                c.px(int(hx - 1), int(hy - 1), pal["pupil"])
                c.px(int(hx + 1), int(hy - 1), pal["pupil"])
                c.rect(int(hx - 1), int(hy + 1), 2, 1, pal["a_hi"])
            head_x, head_y = int(cx), 11
            neck_x, neck_y = int(cx), 21
            aura_x, aura_y = int(cx), 18
        elif sid == 376:  # Metagross 4-legged steel spider-tank + X face!
            for lx, ly in ((6, 22), (11, 24), (20, 24), (25, 22)):
                c.rect(lx - 1, ly - 2, 3, 6, pal["p_lo"])
            c.shaded_ellipse(cx, by, 9.0, 6.0, p_ramp, True)
            c.line(11, 14, 21, 22, pal["s_hi"])
            c.line(21, 14, 11, 22, pal["s_hi"])
            c.px(11, 18, pal["eye"])
            c.px(21, 18, pal["eye"])
            head_x, head_y = int(cx), int(by - 7 * scale)
            neck_x, neck_y = int(cx), int(by + 4)
            aura_x, aura_y = int(cx), int(by)
        else:
            # Chunky faceted rock body + muscular stone arms
            c.shaded_ellipse(cx, by, 7.6 * scale, 7.0 * scale, p_ramp, True)
            c.shaded_ellipse(cx - 3, by - 2, 3.6 * scale, 3.4 * scale, s_ramp, True)
            c.shaded_ellipse(cx + 3, by + 2, 3.8 * scale, 3.0 * scale, s_ramp, False)
            c.rect(int(cx - 10 * scale), int(by - 2 + bob), 4, 5, pal["p_mid"])
            c.rect(int(cx + 6 * scale), int(by - 2 - bob), 4, 5, pal["p_lo"])
            draw_eyes(int(cx - 2), int(cx + 2), int(by - 1), big=True, fierce=True)
            head_x, head_y = int(cx), int(by - 7 * scale)
            neck_x, neck_y = int(cx), int(by + 4)
            aura_x, aura_y = int(cx), int(by)

    elif arch == "orb_mech":
        by = 17 + bob
        if sid in (137, 233, 474):  # Porygon / Porygon2 / Porygon-Z cyber-duck silhouette!
            # Tail + cyan chest + polygonal wings + duck head + beak!
            c.line(int(cx + 5), int(by + 2), int(cx + 10), int(by - 3 + bob), pal["s_hi"])
            c.line(int(cx + 5), int(by + 3), int(cx + 10), int(by - 2 + bob), pal["s_mid"])
            c.shaded_ellipse(cx, by + 2, 6.2 * scale, 4.6 * scale, p_ramp, True)
            c.shaded_ellipse(cx - 1, by + 3, 4.5 * scale, 2.8 * scale, s_ramp, True)
            # Head + cyan beak
            hx, hy = cx - 2, by - 5
            c.shaded_ellipse(hx, hy, 4.4 * scale, 3.8 * scale, p_ramp, True)
            c.rect(int(hx - 7), int(hy - 1), 4, 3, pal["s_hi"])
            c.px(int(hx - 7), int(hy + 1), pal["s_lo"])
            if sid == 474:  # Porygon-Z antenna!
                c.line(int(hx), int(hy - 4), int(hx + 2), int(hy - 8), pal["p_hi"])
            draw_eyes(int(hx - 2), int(hx + 1), int(hy - 1), big=True, fierce=False)
            head_x, head_y = int(hx), int(hy - 4)
            neck_x, neck_y = int(hx + 1), int(hy + 3)
            aura_x, aura_y = int(cx), int(by)
        elif sid == 132:  # Ditto cute wavy jelly blob!
            c.shaded_ellipse(cx, by + 2, 8.2, 5.2, p_ramp, True)
            c.shaded_ellipse(cx - 5, by - 2, 3.8, 3.6, p_ramp, True)
            c.shaded_ellipse(cx + 5, by - 2, 3.8, 3.6, p_ramp, False)
            c.shaded_ellipse(cx, by - 3, 4.6, 3.8, p_ramp, True)
            c.px(int(cx - 3), int(by - 1), pal["pupil"])
            c.px(int(cx + 3), int(by - 1), pal["pupil"])
            c.line(int(cx - 3), int(by + 2), int(cx + 3), int(by + 2), pal["p_out"])
            head_x, head_y = int(cx), int(by - 6)
            neck_x, neck_y = int(cx), int(by + 3)
            aura_x, aura_y = int(cx), int(by)
        else:
            r = 7.4 * scale
            if sid in (81, 82, 462):  # Magnemite / Magneton / Magnezone horseshoe magnets!
                c.rect(int(cx - r - 4), int(by - 3), 4, 6, pal["s_mid"])
                c.px(int(cx - r - 4), int(by - 3), pal["a_hi"])
                c.px(int(cx - r - 4), int(by + 2), pal["s_hi"])
                c.rect(int(cx + r + 1), int(by - 3), 4, 6, pal["s_mid"])
                c.px(int(cx + r + 4), int(by - 3), pal["a_hi"])
                c.px(int(cx + r + 4), int(by + 2), pal["s_hi"])
                c.rect(int(cx - 1), int(by - r - 4), 2, 4, pal["s_hi"])
            if sid in (100, 101):  # Voltorb / Electrode clipped two-tone sphere!
                for y in range(int(by - r - 1), int(by + r + 2)):
                    ny = (y + 0.5 - by) / r
                    for x in range(int(cx - r - 1), int(cx + r + 2)):
                        nx = (x + 0.5 - cx) / r
                        if nx * nx + ny * ny <= 1.0:
                            rmp = p_ramp if y < by else s_ramp
                            lit = -nx * 0.58 - ny * 0.72
                            col = rmp["hi"] if lit > 0.35 else (rmp["shadow"] if lit < -0.28 else rmp["base"])
                            c.px(x, y, col)
                c.line(int(cx - r + 1), int(by), int(cx + r - 1), int(by), pal["p_out"])
            else:
                c.shaded_ellipse(cx, by, r, r, p_ramp, True)
            if sid in (81, 82, 462):
                c.shaded_ellipse(cx, by, 2.8, 2.8, {"hi": pal["white"], "light": pal["white"], "base": pal["white"], "shadow": pal["s_hi"], "outline": pal["p_out"]}, False)
                c.px(int(cx), int(by), pal["eye"])
            else:
                draw_eyes(int(cx - 3), int(cx + 3), int(by - 2), big=True, fierce=(sid in (100, 101)))
            head_x, head_y = int(cx), int(by - r)
            neck_x, neck_y = int(cx), int(by + 4)
            aura_x, aura_y = int(cx), int(by)

    else:  # star_jelly_crab
        by = 17 + bob
        if sid in (120, 121):  # 5-point Staryu / Starmie + central ruby gem!
            for k in range(5):
                ang = math.radians(k * 72 - 90 + (6 if frame == 1 else 0))
                for dist in range(1, int(10 * scale)):
                    px = int(round(cx + math.cos(ang) * dist))
                    py = int(round(by + math.sin(ang) * dist))
                    rad = max(1.0, (10 * scale - dist) * 0.35)
                    c.shaded_ellipse(px, py, rad, rad, p_ramp, False)
            c.shaded_ellipse(cx, by, 3.2, 3.2, s_ramp, True)
            c.shaded_ellipse(cx, by, 1.8, 1.8, a_ramp, True)
        elif sid in (98, 99):  # Krabby / Kingler wide crab + raised giant pincers!
            c.shaded_ellipse(cx, by + 2, 6.8 * scale, 4.6 * scale, p_ramp, True)
            c.shaded_ellipse(cx, by + 4, 5.2 * scale, 2.6 * scale, s_ramp, False)
            # Crab walking legs
            for side in (-1, 1):
                c.line(int(cx + side * 5), int(by + 5), int(cx + side * 9), int(by + 8), pal["p_lo"])
                c.line(int(cx + side * 4), int(by + 6), int(cx + side * 7), int(by + 10), pal["p_lo"])
            # Giant raised pincers (extra huge left claw on Kingler!)
            c.line(int(cx - 5), int(by), int(cx - 9), int(by - 4 + bob), pal["p_mid"])
            c.shaded_ellipse(cx - 9, by - 5 + bob, 3.6 if sid == 99 else 2.8, 3.0, a_ramp, True)
            c.line(int(cx + 5), int(by), int(cx + 9), int(by - 4 - bob), pal["p_mid"])
            c.shaded_ellipse(cx + 9, by - 5 - bob, 2.8, 2.6, a_ramp, True)
            draw_eyes(int(cx - 2), int(cx + 2), int(by - 1), big=True, fierce=(sid == 99))
        else:
            # Tentacool / Tentacruel jellyfish dome + trailing tentacles
            c.shaded_ellipse(cx, by - 2, 7.2 * scale, 5.8 * scale, p_ramp, True)
            for tx in range(int(cx - 6), int(cx + 7), 3):
                c.line(tx, int(by + 3), tx + (1 if frame == 1 else -1), int(by + 9), pal["s_mid"])
            c.shaded_ellipse(cx - 4, by - 4, 2.0, 2.0, a_ramp, True)
            c.shaded_ellipse(cx + 4, by - 4, 2.0, 2.0, a_ramp, True)
            draw_eyes(int(cx - 2), int(cx + 2), int(by - 1), big=True, fierce=False)
        head_x, head_y = int(cx), int(by - 8 * scale)
        neck_x, neck_y = int(cx), int(by + 3)
        aura_x, aura_y = int(cx), int(by)

    # ---- PER-SPECIES DISTINCTIVE ELEMENTAL & SEEDED MARKS (ensuring 181 unique silhouettes!) ----
    mark_kind = rng.randint(0, 4)
    if mark_kind == 0:  # Forehead gem / diamond
        c.px(int(cx), max(3, head_y + 2), pal["a_hi"])
    elif mark_kind == 1:  # Cheek / shoulder stripe marks
        c.px(int(cx - 3), min(28, neck_y + 1), pal["a_mid"])
        c.px(int(cx + 3), min(28, neck_y + 1), pal["a_mid"])
    elif mark_kind == 2 and bst >= 450:  # Crown / aura spike
        c.px(int(cx), max(2, head_y - 1), pal["a_hi"])
        c.px(int(cx - 1), max(2, head_y), pal["a_mid"])
        c.px(int(cx + 1), max(2, head_y), pal["a_mid"])

    # Legendary / Mythical subtle halo motes (using indexed accent colors so Shiny swaps them too!)
    if sp.get("is_legendary") or sp.get("is_mythical"):
        for mx, my in ((4, 6 + bob), (27, 6 - bob), (5, 24), (26, 24)):
            c.px(mx, my, pal["a_hi"])

    # ---- CRISP COLORED OUTLINE (strictly using pal["p_out"] so Shiny Palette-Swap stays 100% indexed!) ----
    c.add_colored_outline(pal["p_out"])

    # Compute exact tight bounding box & refine head/neck/aura anchors from real opaque pixels
    min_x, min_y, max_x, max_y = 31, 31, 0, 0
    for y in range(32):
        for x in range(32):
            if c.get(x, y)[3] > 0:
                if x < min_x: min_x = x
                if x > max_x: max_x = x
                if y < min_y: min_y = y
                if y > max_y: max_y = y

    if max_x < min_x:
        min_x, min_y, max_x, max_y = 8, 8, 24, 24

    # Clamp anchors tightly to rendered silhouette
    clamped_head_x = max(min_x + 2, min(max_x - 2, head_x))
    clamped_head_y = max(1, min(max_y - 4, min_y + 1))
    clamped_neck_x = max(min_x + 2, min(max_x - 2, neck_x))
    clamped_neck_y = max(clamped_head_y + 3, min(max_y - 2, neck_y))
    clamped_aura_x = (min_x + max_x) // 2
    clamped_aura_y = (min_y + max_y) // 2

    anchors = {
        "head": {"x": int(clamped_head_x), "y": int(clamped_head_y)},
        "neck": {"x": int(clamped_neck_x), "y": int(clamped_neck_y)},
        "aura": {"x": int(clamped_aura_x), "y": int(clamped_aura_y)},
    }
    bounds = {
        "x": int(min_x),
        "y": int(min_y),
        "w": int(max_x - min_x + 1),
        "h": int(max_y - min_y + 1),
    }
    return c, anchors, bounds


def generate_pokemon_sheets(roster: List[dict]) -> Tuple[List[Tuple[str, bytes, int, int]], dict, dict, dict]:
    """
    Generate 4 mobile-friendly spritesheets (pokemon_sheet_0..3.png, each 512x192 <= 1024x1024)
    containing ALL 181 species x 2 idle frames (32x32 each), plus:
      - pokemon_manifest.json
      - palettes_shiny.json (exact used-hex LUT for all 181 species)
      - pokemon_anchors.json (head/neck/aura coords + bounds for all 181 species)
    """
    per_sheet = 48  # 8 cols x 6 rows of (64x32 = 2 frames of 32x32) => 512 x 192 px
    cols = 8
    rows = 6
    sheet_w = cols * 64  # 512 px
    sheet_h = rows * 32  # 192 px

    sheets_out: List[Tuple[str, bytes, int, int]] = []
    manifest_species: Dict[str, dict] = {}
    shiny_palettes: Dict[str, Dict[str, str]] = {}
    anchors_out: Dict[str, dict] = {}

    num_sheets = math.ceil(len(roster) / per_sheet)
    for s_idx in range(num_sheets):
        chunk = roster[s_idx * per_sheet : (s_idx + 1) * per_sheet]
        sheet = Canvas(sheet_w, sheet_h)
        sheet_name = f"pokemon_sheet_{s_idx}.png"

        for i, sp in enumerate(chunk):
            r, c_idx = divmod(i, cols)
            ox = c_idx * 64
            oy = r * 32
            pal = build_species_palette(sp)
            spr0, anchors, bounds = render_pokemon_sprite(sp, pal, frame=0)
            spr1, _, _ = render_pokemon_sprite(sp, pal, frame=1)
            sheet.blit(spr0, ox, oy)
            sheet.blit(spr1, ox + 32, oy)

            # Collect exact hex colors actually painted in both frames for 100% accurate Shiny LUT
            used_hexes: set[str] = set()
            for spr in (spr0, spr1):
                buf = spr.buf
                for p in range(0, len(buf), 4):
                    if buf[p + 3] > 0:
                        used_hexes.add(f"#{buf[p]:02X}{buf[p + 1]:02X}{buf[p + 2]:02X}")

            sid_str = str(sp["id"])
            shiny_palettes[sid_str] = compute_shiny_map(sp, pal, used_hexes)
            anchors_out[sid_str] = {
                "species_id": sp["id"],
                "name": sp["name"],
                "head": anchors["head"],
                "neck": anchors["neck"],
                "aura": anchors["aura"],
                "bounds": bounds,
            }
            manifest_species[sid_str] = {
                "id": sp["id"],
                "name": sp["name"],
                "display_name": sp["display_name"],
                "types": sp["types"],
                "archetype": pick_archetype(sp),
                "sheet": sheet_name,
                "x": ox,
                "y": oy,
                "w": 32,
                "h": 32,
                "frames": [
                    {"x": ox, "y": oy, "w": 32, "h": 32},
                    {"x": ox + 32, "y": oy, "w": 32, "h": 32},
                ],
                "recommendedBattleScale": 3 if sp["base_stats"]["bst"] >= 500 else 2,
            }

        sheets_out.append((sheet_name, sheet.to_png(), sheet_w, sheet_h))

    manifest = {
        "spriteSize": 32,
        "framesPerSpecies": 2,
        "speciesCount": len(manifest_species),
        "sheets": [
            {"file": name, "width": w, "height": h}
            for name, _, w, h in sheets_out
        ],
        "species": manifest_species,
    }
    shiny_doc = {
        "format": "hex-lut-v1",
        "speciesCount": len(shiny_palettes),
        "palettes": shiny_palettes,
    }
    anchors_doc = {
        "spriteSize": 32,
        "speciesCount": len(anchors_out),
        "anchors": anchors_out,
    }
    return sheets_out, manifest, shiny_doc, anchors_doc


# =============================================================================
# 6. UI ICONS ATLAS (256x160: 18 TYPES, 16 BALLS, 18 COS-*, 18x4 BATTLE VFX)
# =============================================================================

def draw_type_icon(tname: str) -> Canvas:
    c = Canvas(16, 16)
    p_hex, o_hex, a_hex = TYPE_COLORS[tname]
    ramp = make_ramp(p_hex, o_hex)
    white = (252, 253, 255, 255)
    soft = hex_to_rgba(a_hex)

    # Shaded circular pixel badge
    c.shaded_ellipse(8, 8, 6.6, 6.6, ramp, True)
    c.add_colored_outline(ramp["outline"])

    # Distinct crisp white/accent pixel emblem per type
    if tname == "normal":
        c.ellipse(8, 8, 3.2, 3.2, white)
        c.ellipse(8, 8, 1.5, 1.5, ramp["base"])
    elif tname == "fire":
        for x, y in ((8, 3), (7, 4), (8, 4), (6, 5), (7, 5), (8, 5), (9, 5),
                     (5, 6), (6, 6), (7, 6), (8, 6), (9, 6), (10, 6),
                     (5, 7), (6, 7), (9, 7), (10, 7), (5, 8), (6, 8), (9, 8), (10, 8),
                     (6, 9), (7, 9), (8, 9), (9, 9), (7, 10), (8, 10)):
            c.px(x, y, white)
        c.rect(7, 7, 2, 2, soft)
    elif tname == "water":
        for x, y in ((8, 3), (7, 4), (8, 4), (7, 5), (8, 5), (9, 5),
                     (6, 6), (7, 6), (8, 6), (9, 6), (10, 6),
                     (5, 7), (6, 7), (7, 7), (8, 7), (9, 7), (10, 7),
                     (5, 8), (6, 8), (7, 8), (8, 8), (9, 8), (10, 8),
                     (6, 9), (7, 9), (8, 9), (9, 9), (7, 10), (8, 10)):
            c.px(x, y, white)
        c.px(7, 8, ramp["base"])
    elif tname == "grass":
        for x, y in ((10, 4), (11, 4), (8, 5), (9, 5), (10, 5), (11, 5),
                     (6, 6), (7, 6), (8, 6), (9, 6), (10, 6),
                     (5, 7), (6, 7), (7, 7), (8, 7), (9, 7),
                     (5, 8), (6, 8), (7, 8), (8, 8), (6, 9), (7, 9), (5, 10)):
            c.px(x, y, white)
        c.line(5, 10, 10, 5, ramp["outline"])
    elif tname == "electric":
        for x, y in ((9, 3), (8, 4), (9, 4), (7, 5), (8, 5), (6, 6), (7, 6), (8, 6), (9, 6), (10, 6),
                     (8, 7), (9, 7), (7, 8), (8, 8), (6, 9), (7, 9), (6, 10)):
            c.px(x, y, white)
    elif tname == "ice":
        c.line(8, 3, 8, 12, white)
        c.line(3, 8, 12, 8, white)
        c.line(5, 5, 11, 11, white)
        c.line(11, 5, 5, 11, white)
        c.px(8, 8, soft)
    elif tname == "fighting":
        c.rect(5, 5, 6, 5, white)
        c.rect(6, 10, 4, 2, white)
        c.px(7, 5, ramp["base"])
        c.px(9, 5, ramp["base"])
        c.rect(4, 7, 1, 2, white)
    elif tname == "poison":
        c.ellipse(8, 7, 3.2, 2.8, white)
        c.rect(6, 9, 4, 2, white)
        c.px(7, 7, ramp["outline"])
        c.px(9, 7, ramp["outline"])
    elif tname == "ground":
        for dy in range(5):
            c.line(4 + dy, 10 - dy, 8, 10 - dy, white)
            c.line(8, 10 - dy, 12 - dy, 10 - dy, soft)
        c.line(4, 11, 12, 11, white)
    elif tname == "flying":
        c.line(4, 10, 11, 4, white)
        c.line(5, 10, 11, 6, white)
        c.line(6, 11, 11, 8, white)
        c.line(4, 9, 9, 4, soft)
    elif tname == "psychic":
        c.ellipse(8, 8, 3.8, 2.4, white)
        c.ellipse(8, 8, 1.8, 1.8, ramp["outline"])
        c.px(8, 8, soft)
    elif tname == "bug":
        c.ellipse(8, 9, 3.0, 2.8, white)
        c.ellipse(8, 5, 2.0, 1.6, white)
        c.line(6, 4, 4, 3, white)
        c.line(10, 4, 12, 3, white)
        c.line(8, 6, 8, 11, ramp["outline"])
    elif tname == "rock":
        c.rect(5, 6, 6, 5, white)
        c.rect(6, 5, 4, 7, white)
        c.line(6, 7, 9, 10, ramp["shadow"])
    elif tname == "ghost":
        c.ellipse(8, 7, 3.4, 3.4, white)
        c.rect(5, 8, 2, 3, white)
        c.rect(8, 9, 1, 2, white)
        c.rect(10, 8, 2, 3, white)
        c.px(7, 7, ramp["outline"])
        c.px(9, 7, ramp["outline"])
    elif tname == "dragon":
        c.line(5, 5, 11, 5, white)
        c.line(6, 6, 11, 6, white)
        c.line(7, 7, 10, 10, white)
        c.line(5, 9, 9, 11, white)
        c.px(9, 5, soft)
    elif tname == "dark":
        c.ellipse(8, 8, 3.8, 3.8, white)
        c.ellipse(9.8, 7.2, 3.0, 3.0, ramp["base"])
    elif tname == "steel":
        c.ellipse(8, 8, 3.8, 3.8, white)
        c.ellipse(8, 8, 1.6, 1.6, ramp["outline"])
    elif tname == "fairy":
        c.line(8, 3, 8, 12, white)
        c.line(3, 8, 12, 8, white)
        c.ellipse(8, 8, 2.0, 2.0, white)
        c.px(5, 5, soft)
        c.px(11, 11, soft)
    return c


def draw_pokeball_icon(ball: dict) -> Canvas:
    """Draw a crisp 16x16 shaded Poké Ball icon with unique top/stripe/button detail."""
    c = Canvas(16, 16)
    bid = ball["id"]
    top_r = make_ramp(ball["top"])
    bot_r = make_ramp(ball["bot"])
    band_c = hex_to_rgba(ball["band"])
    acc_c = hex_to_rgba(ball["accent"])
    white = (255, 255, 255, 255)

    # Full shaded sphere: top hemisphere + bottom hemisphere
    for y in range(2, 14):
        for x in range(2, 14):
            nx = (x + 0.5 - 8.0) / 5.8
            ny = (y + 0.5 - 8.0) / 5.8
            d2 = nx * nx + ny * ny
            if d2 <= 1.0:
                ramp = top_r if y < 8 else bot_r
                lit = -nx * 0.6 - ny * 0.7
                if d2 < 0.55 and lit > 0.50:
                    col = ramp["hi"]
                elif lit > 0.22:
                    col = ramp["light"]
                elif lit < -0.30:
                    col = ramp["shadow"]
                else:
                    col = ramp["base"]
                c.px(x, y, col)

    # Iconic ball-specific markings on top hemisphere
    if bid == "great_ball":
        c.line(3, 4, 5, 6, acc_c)
        c.line(4, 4, 6, 6, acc_c)
        c.line(12, 4, 10, 6, acc_c)
        c.line(11, 4, 9, 6, acc_c)
    elif bid == "ultra_ball":
        c.rect(4, 3, 2, 4, acc_c)
        c.rect(10, 3, 2, 4, acc_c)
        c.rect(4, 3, 8, 1, acc_c)
    elif bid == "master_ball":
        # Twin pink domes + crisp white 'M' emblem!
        c.rect(3, 4, 2, 2, acc_c)
        c.rect(11, 4, 2, 2, acc_c)
        for mx, my in ((6, 4), (6, 5), (6, 6), (7, 5), (8, 6), (9, 5), (10, 4), (10, 5), (10, 6)):
            c.px(mx, my, white)
    elif bid == "net_ball":
        for gx in (5, 8, 11):
            c.line(gx, 3, gx, 7, acc_c)
        c.line(4, 5, 11, 5, acc_c)
    elif bid == "dive_ball":
        c.line(4, 6, 11, 6, acc_c)
        c.line(5, 5, 10, 5, white)
    elif bid == "dusk_ball":
        c.ellipse(5, 5, 1.4, 1.4, acc_c)
        c.ellipse(10, 5, 1.4, 1.4, acc_c)
    elif bid == "quick_ball":
        c.line(4, 3, 11, 12, acc_c)
        c.line(11, 3, 4, 12, acc_c)
    elif bid == "timer_ball":
        c.rect(7, 1, 2, 3, acc_c)
        c.line(5, 5, 10, 5, band_c)
        c.px(8, 4, acc_c)
    elif bid == "repeat_ball":
        c.stroke_rect(5, 4, 6, 3, acc_c)
        c.px(8, 5, band_c)
    elif bid == "nest_ball":
        c.line(4, 5, 8, 3, acc_c)
        c.line(8, 3, 11, 5, acc_c)
    elif bid == "luxury_ball":
        c.line(4, 5, 11, 5, band_c)
        c.line(4, 10, 11, 10, band_c)
        c.px(8, 5, acc_c)
    elif bid == "heavy_ball":
        c.rect(4, 4, 2, 2, acc_c)
        c.rect(7, 3, 2, 2, acc_c)
        c.rect(10, 4, 2, 2, acc_c)
    elif bid == "heal_ball":
        c.line(4, 5, 11, 5, band_c)
        c.rect(7, 3, 2, 4, acc_c)
    elif bid == "safari_ball":
        c.rect(4, 4, 3, 2, acc_c)
        c.rect(9, 5, 3, 2, acc_c)

    # Center equatorial band + release button
    c.rect(2, 7, 12, 2, band_c)
    c.rect(6, 6, 4, 4, band_c)
    c.rect(7, 7, 2, 2, white if bid != "luxury_ball" else acc_c)
    # Gloss specular dot top-left
    c.px(5, 4, white)

    c.add_colored_outline(top_r["outline"])
    return c


def draw_cosmetic_icon(cos: dict) -> Canvas:
    """Draw a crisp 16x16 pixel icon for one of the 18 COS-* Pokémon Cosmetics."""
    c = Canvas(16, 16)
    cid = cos["id"]
    p_hex, o_hex, a_hex = TYPE_COLORS[cos["type"]]
    r = make_ramp(p_hex, o_hex)
    a = make_ramp(a_hex)
    white = (255, 255, 255, 255)

    if cid == "COS-NOR-01":  # Champion's Silk Bowtie
        c.shaded_ellipse(5, 8, 3.2, 2.8, a, True)
        c.shaded_ellipse(11, 8, 3.2, 2.8, a, True)
        c.rect(7, 6, 2, 4, r["base"])
        c.px(7, 7, (239, 68, 68, 255))
    elif cid == "COS-FIR-01":  # Solar Ember Scarf
        c.rect(3, 5, 10, 3, r["base"])
        c.rect(4, 5, 8, 1, a["hi"])
        c.rect(9, 8, 3, 5, r["shadow"])
        c.rect(10, 8, 2, 4, a["base"])
        c.px(12, 12, white)
    elif cid == "COS-WAT-01":  # Cerulean Bubble Crown
        c.rect(3, 8, 10, 3, r["base"])
        for px in (3, 7, 8, 12):
            c.rect(px, 5, 1, 3, r["hi"])
        for bx, by in ((4, 4), (8, 3), (12, 4)):
            c.px(bx, by, a["hi"])
            c.px(bx, by - 1, white)
    elif cid == "COS-GRA-01":  # Spring Blossom Wreath
        c.ellipse(8, 8, 5.5, 4.5, r["base"])
        for y in range(6, 11):
            for x in range(5, 11):
                if (x - 7.5) ** 2 + (y - 7.5) ** 2 < 7:
                    c.px(x, y, (0, 0, 0, 0), overwrite=True)
        for px, py in ((4, 6), (8, 4), (12, 6), (6, 11), (10, 11)):
            c.px(px, py, (244, 114, 182, 255))
            c.px(px, py - 1, white)
    elif cid == "COS-ELE-01":  # Thunderbolt Visor Shades
        c.rect(2, 6, 5, 4, r["hi"])
        c.rect(9, 6, 5, 4, r["hi"])
        c.rect(3, 7, 3, 2, (30, 41, 59, 255))
        c.rect(10, 7, 3, 2, (30, 41, 59, 255))
        c.px(3, 7, white)
        c.px(10, 7, white)
        c.rect(7, 7, 2, 1, r["base"])
    elif cid == "COS-ICE-01":  # Snowflake Crystal Halo
        c.line(8, 2, 8, 13, a["hi"])
        c.line(2, 8, 13, 8, a["hi"])
        c.line(4, 4, 12, 12, r["hi"])
        c.line(12, 4, 4, 12, r["hi"])
        c.ellipse(8, 8, 2.2, 2.2, white)
    elif cid == "COS-FIG-01":  # Blazing Spirit Headband
        c.rect(2, 6, 10, 3, r["base"])
        c.rect(3, 6, 8, 1, a["hi"])
        c.line(11, 7, 14, 5, r["hi"])
        c.line(11, 8, 14, 11, r["shadow"])
    elif cid == "COS-POI-01":  # Amethyst Venom Collar
        c.rect(3, 7, 10, 3, r["base"])
        for sx in (4, 7, 10):
            c.px(sx, 6, a["hi"])
            c.px(sx, 10, a["hi"])
        c.px(8, 8, white)
    elif cid == "COS-GRO-01":  # Golden Sands Bandana
        for dy in range(6):
            c.line(3 + dy, 5 + dy, 12 - dy, 5 + dy, r["base"] if dy % 2 == 0 else r["hi"])
        c.px(8, 7, a["hi"])
    elif cid == "COS-FLY-01":  # Zephyr Light-Wings
        for side in (-1, 1):
            c.line(8 + side * 2, 9, 8 + side * 6, 4, a["hi"])
            c.line(8 + side * 2, 10, 8 + side * 6, 6, r["hi"])
            c.line(8 + side * 2, 11, 8 + side * 5, 8, r["base"])
    elif cid == "COS-PSY-01":  # Celestial Orbit Diadem
        c.rect(4, 9, 8, 2, r["base"])
        c.line(3, 7, 12, 7, a["hi"])
        c.shaded_ellipse(4, 5, 1.5, 1.5, r, True)
        c.shaded_ellipse(8, 4, 1.8, 1.8, a, True)
        c.shaded_ellipse(12, 5, 1.5, 1.5, r, True)
    elif cid == "COS-BUG-01":  # Emerald Silk Capelet
        c.shaded_ellipse(5, 8, 3.6, 4.2, r, True)
        c.shaded_ellipse(11, 8, 3.6, 4.2, r, True)
        c.rect(6, 5, 4, 2, a["hi"])
    elif cid == "COS-ROC-01":  # Meteorite Crown Crest
        c.rect(3, 8, 10, 4, r["shadow"])
        c.rect(4, 5, 2, 3, r["base"])
        c.rect(7, 4, 2, 4, r["hi"])
        c.rect(10, 5, 2, 3, r["base"])
        c.line(5, 9, 10, 9, (250, 204, 21, 255))
    elif cid == "COS-GHO-01":  # Will-O-Wisp Lantern Ring
        for wx, wy in ((8, 4), (4, 10), (12, 10)):
            c.shaded_ellipse(wx, wy, 2.0, 2.4, a, True)
            c.px(wx, wy - 1, white)
    elif cid == "COS-DRA-01":  # Sovereign Dragon Cape
        for dy in range(9):
            hw = 3 + dy // 2
            c.rect(8 - hw, 4 + dy, hw * 2, 1, r["base"] if dy < 7 else a["hi"])
        c.rect(6, 4, 4, 2, (250, 204, 21, 255))
    elif cid == "COS-DAR-01":  # Crescent Moon Monocle & Cloak
        c.rect(3, 9, 10, 4, r["shadow"])
        c.ellipse(10, 5, 2.6, 2.6, a["hi"])
        c.ellipse(11, 5, 1.8, 1.8, (0, 0, 0, 0))
        c.px(9, 5, white)
    elif cid == "COS-STE-01":  # Aegis Chrome Pauldrons
        c.shaded_ellipse(4, 8, 3.2, 3.6, r, True)
        c.shaded_ellipse(12, 8, 3.2, 3.6, r, True)
        c.rect(6, 7, 4, 2, a["hi"])
        c.px(4, 7, white)
        c.px(12, 7, white)
    elif cid == "COS-FAI-01":  # Starlight Gossamer Wings
        c.shaded_ellipse(5, 7, 3.2, 3.5, r, True)
        c.shaded_ellipse(11, 7, 3.2, 3.5, r, True)
        c.shaded_ellipse(5, 11, 2.2, 2.2, a, True)
        c.shaded_ellipse(11, 11, 2.2, 2.2, a, True)
        c.px(8, 5, (254, 240, 138, 255))

    c.add_colored_outline(r["outline"])
    return c


def draw_vfx_frame(tname: str, frame: int) -> Canvas:
    """Draw 16x16 Elemental Battle VFX animation frame (0..3: cast -> hit -> peak -> fade)."""
    c = Canvas(16, 16)
    p_hex, o_hex, a_hex = TYPE_COLORS[tname]
    r = make_ramp(p_hex, o_hex)
    a = make_ramp(a_hex)
    white = (255, 255, 255, 255)
    seed_h = sum(ord(ch) for ch in tname)

    if frame == 0:
        # Charge/Cast orb + converging sparks
        c.shaded_ellipse(8, 8, 2.6, 2.6, r, True)
        c.px(8, 8, white)
        for ang in range(0, 360, 90):
            rad = math.radians(ang + (seed_h % 45))
            c.px(int(8 + math.cos(rad) * 5.2), int(8 + math.sin(rad) * 5.2), a["hi"])
    elif frame == 1:
        # Impact slash / expanding core
        c.shaded_ellipse(8, 8, 4.4, 4.4, r, True)
        c.shaded_ellipse(8, 8, 2.4, 2.4, a, True)
        c.line(3, 12, 12, 3, white)
        if tname in ("electric", "dragon", "fighting", "steel"):
            c.line(3, 3, 12, 12, a["hi"])
    elif frame == 2:
        # Peak elemental nova burst!
        c.shaded_ellipse(8, 8, 6.2, 6.2, r, False)
        c.shaded_ellipse(8, 8, 4.0, 4.0, a, True)
        c.ellipse(8, 8, 2.0, 2.0, white)
        for ang in range(0, 360, 45):
            rad = math.radians(ang + (seed_h % 30))
            x1 = int(8 + math.cos(rad) * 4.5)
            y1 = int(8 + math.sin(rad) * 4.5)
            x2 = int(8 + math.cos(rad) * 7.2)
            y2 = int(8 + math.sin(rad) * 7.2)
            c.line(x1, y1, x2, y2, a["hi"] if ang % 90 == 0 else r["hi"])
    else:
        # Dissipating elemental sparks/wisps
        for ang in range(0, 360, 45):
            rad = math.radians(ang + 18 + (seed_h % 25))
            px = int(8 + math.cos(rad) * 5.8)
            py = int(8 + math.sin(rad) * 5.8)
            c.px(px, py, a["hi"] if ang % 90 == 0 else r["light"])
            if ang % 90 == 0:
                c.px(px + 1, py, white)
    return c


def generate_ui_icons(types_list: List[str]) -> Tuple[bytes, dict]:
    """
    Pack 18 Type icons + 16 Poke Balls + 18 COS-* + 18x4 Battle VFX (124 icons of 16x16)
    into a clean 256x160 (16x10) atlas.
    """
    sheet = Canvas(256, 160)
    type_meta: Dict[str, dict] = {}
    ball_meta: Dict[str, dict] = {}
    cos_meta: Dict[str, dict] = {}
    vfx_meta: Dict[str, dict] = {}

    def blit_slot(col: int, row: int, spr: Canvas) -> dict:
        x, y = col * 16, row * 16
        sheet.blit(spr, x, y)
        return {"x": x, "y": y, "w": 16, "h": 16}

    # Rows 0..1: 18 Type Icons
    for idx, tname in enumerate(types_list):
        r, c = divmod(idx, 16)
        rect = blit_slot(c, r, draw_type_icon(tname))
        type_meta[tname] = {
            **rect,
            "name_vi": TYPE_NAMES_VI[tname],
            "color": TYPE_COLORS[tname][0],
            "outline": TYPE_COLORS[tname][1],
        }

    # Row 2: All 16 Poké Balls on one crisp row!
    for idx, ball in enumerate(POKEBALLS_16):
        rect = blit_slot(idx, 2, draw_pokeball_icon(ball))
        ball_meta[ball["id"]] = {**rect, "name": ball["name"], "color": ball["top"]}

    # Rows 3..4: 18 COS-* Pokémon Cosmetics
    for idx, cos in enumerate(COSMETICS_18):
        r, c = divmod(idx, 16)
        rect = blit_slot(c, 3 + r, draw_cosmetic_icon(cos))
        cos_meta[cos["id"]] = {
            **rect,
            "type": cos["type"],
            "anchor": cos["anchor"],
            "name_vi": cos["name_vi"],
        }

    # Rows 5..9: 18 Elemental VFX x 4 frames = 72 tiles (4 VFX sets per row of 16 cols)
    for idx, tname in enumerate(types_list):
        v_row, v_group = divmod(idx, 4)
        base_col = v_group * 4
        frames_list = []
        for f in range(4):
            rect = blit_slot(base_col + f, 5 + v_row, draw_vfx_frame(tname, f))
            frames_list.append(rect)
        vfx_meta[tname] = {
            "type": tname,
            "frameCount": 4,
            "fps": 12,
            "frames": frames_list,
        }

    meta = {
        "sheet": "ui_icons.png",
        "width": 256,
        "height": 160,
        "iconSize": 16,
        "types": type_meta,
        "pokeballs": ball_meta,
        "cosmetics": cos_meta,
        "vfx": vfx_meta,
    }
    return sheet.to_png(), meta


# =============================================================================
# 7. ORCHESTRATOR, DUAL PC/MOBILE DELIVERY & INTEGRITY VERIFIER
# =============================================================================

def sha256_bytes(b: bytes) -> str:
    return hashlib.sha256(b).hexdigest()


def main() -> int:
    t0 = time.perf_counter()
    repo_root = Path(__file__).resolve().parent.parent
    data_dir = repo_root / "docs" / "plan" / "data"
    roster_path = data_dir / "pokemon_roster.json"
    types_path = data_dir / "types_18.json"

    if not roster_path.exists() or not types_path.exists():
        print(f"ERROR: Missing SSOT files in {data_dir}", file=sys.stderr)
        return 1

    roster: List[dict] = json.loads(roster_path.read_text(encoding="utf-8"))
    types_data: dict = json.loads(types_path.read_text(encoding="utf-8"))
    types_list: List[str] = list(types_data["types"].keys())

    assert len(roster) == 181, f"Expected 181 Pokemon, got {len(roster)}"
    assert len(types_list) == 18, f"Expected 18 types, got {len(types_list)}"

    # 1. Generate all assets in memory once
    tileset_png, tileset_json = generate_tileset()
    paperdoll_png, paperdoll_json = generate_trainer_paperdoll(types_list)
    poke_sheets, poke_manifest, shiny_palettes, poke_anchors = generate_pokemon_sheets(roster)
    ui_png, ui_json = generate_ui_icons(types_list)

    # Collect file payload map
    files_payload: Dict[str, bytes] = {
        "tileset_16x16.png": tileset_png,
        "tileset.json": json.dumps(tileset_json, indent=2, ensure_ascii=False).encode("utf-8"),
        "trainer_paperdoll.png": paperdoll_png,
        "paperdoll.json": json.dumps(paperdoll_json, indent=2, ensure_ascii=False).encode("utf-8"),
        "pokemon_manifest.json": json.dumps(poke_manifest, indent=2, ensure_ascii=False).encode("utf-8"),
        "palettes_shiny.json": json.dumps(shiny_palettes, indent=2, ensure_ascii=False).encode("utf-8"),
        "pokemon_anchors.json": json.dumps(poke_anchors, indent=2, ensure_ascii=False).encode("utf-8"),
        "ui_icons.png": ui_png,
        "ui_icons.json": json.dumps(ui_json, indent=2, ensure_ascii=False).encode("utf-8"),
    }
    png_dims: Dict[str, Tuple[int, int]] = {
        "tileset_16x16.png": (256, 128),
        "trainer_paperdoll.png": (paperdoll_json["width"], paperdoll_json["height"]),
        "ui_icons.png": (256, 160),
    }
    for s_name, s_bytes, s_w, s_h in poke_sheets:
        files_payload[s_name] = s_bytes
        png_dims[s_name] = (s_w, s_h)

    # Verify every PNG in memory before writing
    for fname, payload in files_payload.items():
        if fname.endswith(".png"):
            vw, vh = verify_png_bytes(payload)
            ew, eh = png_dims[fname]
            assert (vw, vh) == (ew, eh), f"{fname} dim mismatch: {(vw, vh)} != {(ew, eh)}"
            assert vw <= 1024 and vh <= 1024, f"{fname} exceeds 1024x1024 mobile GPU budget: {vw}x{vh}"

    # Build manifest.json with sizes & SHA-256 checksums
    files_meta: Dict[str, dict] = {}
    agg_hasher = hashlib.sha256()
    for fname in sorted(files_payload.keys()):
        raw = files_payload[fname]
        h = sha256_bytes(raw)
        agg_hasher.update(f"{fname}:{h}\n".encode("utf-8"))
        entry: dict = {
            "path": fname,
            "type": "image/png" if fname.endswith(".png") else "application/json",
            "bytes": len(raw),
            "sha256": h,
        }
        if fname in png_dims:
            entry["width"], entry["height"] = png_dims[fname]
        files_meta[fname] = entry

    manifest_doc = {
        "packId": "default",
        "name": "Kanto & Sevii Modern HD-Pixel Art Pack",
        "version": "1.0.0",
        "virtualResolution": {"width": 480, "height": 270},
        "tileSize": 16,
        "generator": "scripts/generate-pixel-assets.py",
        "counts": {
            "tiles": tileset_json["tileCount"],
            "trainerBases": 2,
            "elementalOutfits": paperdoll_json["elementalCount"],
            "specialOutfits": paperdoll_json["specialCount"],
            "pokemonSpecies": poke_manifest["speciesCount"],
            "pokemonSheets": len(poke_sheets),
            "shinyPalettes": shiny_palettes["speciesCount"],
            "pokemonAnchors": poke_anchors["speciesCount"],
            "typeIcons": len(ui_json["types"]),
            "pokeballs": len(ui_json["pokeballs"]),
            "cosmetics": len(ui_json["cosmetics"]),
            "vfxSets": len(ui_json["vfx"]),
        },
        "files": files_meta,
        "totalAssetBytes": sum(len(b) for b in files_payload.values()),
        "packSha256": agg_hasher.hexdigest(),
    }
    manifest_bytes = json.dumps(manifest_doc, indent=2, ensure_ascii=False).encode("utf-8")
    files_payload["manifest.json"] = manifest_bytes

    # Write identically to BOTH PC and Mobile default asset pack directories
    targets = [
        repo_root / "apps" / "client-pc" / "public" / "assets" / "packs" / "default",
        repo_root / "apps" / "client-mobile" / "public" / "assets" / "packs" / "default",
    ]
    for out_dir in targets:
        out_dir.mkdir(parents=True, exist_ok=True)
        for fname, raw in files_payload.items():
            (out_dir / fname).write_bytes(raw)

    total_bytes = sum(len(b) for b in files_payload.values())
    elapsed = time.perf_counter() - t0
    print(f"[OK] Generated Modern HD-Pixel Art Pack in {elapsed:.2f}s")
    print(f"     Targets: {', '.join(str(t.relative_to(repo_root)) for t in targets)}")
    print(f"     Files per pack: {len(files_payload)} | Total size: {total_bytes / 1024:.1f} KB ({total_bytes:,} bytes)")
    print(f"     Species: {poke_manifest['speciesCount']}/181 | Shiny LUTs: {shiny_palettes['speciesCount']}/181 | Anchors: {poke_anchors['speciesCount']}/181")
    print(f"     Tiles: {tileset_json['tileCount']} | Outfits: {paperdoll_json['elementalCount']} elemental + {paperdoll_json['specialCount']} special")
    print(f"     UI Icons: {len(ui_json['types'])} types, {len(ui_json['pokeballs'])} balls, {len(ui_json['cosmetics'])} COS-*, {len(ui_json['vfx'])}x4 VFX")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
