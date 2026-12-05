#!/usr/bin/env python3
"""
Build the `pixel_hd2d` 100% HD-2D Pixel Art Asset Pack (Razor-Sharp 1:1 Edition)
================================================================================
Produces a pure pixel-crisp (`pixelCrisp: true`) asset pack into BOTH:
  - apps/client-pc/public/assets/packs/pixel_hd2d/
  - apps/client-mobile/public/assets/packs/pixel_hd2d/

What it builds:
  1. 19 seamless 64x64 (4x4 grid of 16x16 tiles) Pixel Art Terrains.
  2. Handcrafted 1px-dark-outlined Pixel Art Props (zero blurry BOX mush).
  3. 1:1 24x32 Pixel Art 4x3 character sheets (72x128) with tight bbox framing,
     20-color palette quantization, and crisp dark outlines for all 33 outfits.
  4. Handcrafted 16-bit 2.5D front-facing Pixel Art Core & Regional Landmarks
     (preserving AI-imported `pokecenter.png`) + crisp 240x135->480x270 Battle BGs
     (preserving AI-imported `route.png` and `league.png`).
"""

from __future__ import annotations

import hashlib
import json
import random
import shutil
from pathlib import Path
from typing import Dict, Tuple

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
SRC_DEFAULT = ROOT / "apps" / "client-pc" / "public" / "assets" / "packs" / "default"
INBOX_PIXEL = ROOT / "assets" / "art_inbox_pixel"
TARGETS = [
    ROOT / "apps" / "client-pc" / "public" / "assets" / "packs" / "pixel_hd2d",
    ROOT / "apps" / "client-mobile" / "public" / "assets" / "packs" / "pixel_hd2d",
]

RGBA = Tuple[int, int, int, int]


def hex_rgba(h: str, a: int = 255) -> RGBA:
    h = h.lstrip("#")
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), a)


def cell_rng(name: str, col: int, row: int) -> random.Random:
    seed = int.from_bytes(hashlib.sha256(f"{name}:{col}:{row}".encode()).digest()[:8], "big")
    return random.Random(seed)


# =============================================================================
# 1. CRISP 16x16x4x4 SEAMLESS PIXEL ART TERRAINS (64x64 PNGs)
# =============================================================================

def make_pixel_grass() -> Image.Image:
    im = Image.new("RGBA", (64, 64), hex_rgba("#52B145"))
    px = im.load()
    c_dark = hex_rgba("#3E9135")
    c_mid = hex_rgba("#52B145")
    c_light = hex_rgba("#67C652")
    c_hi = hex_rgba("#82DC63")
    c_clover = hex_rgba("#A3EC7B")

    for row in range(4):
        for col in range(4):
            ox, oy = col * 16, row * 16
            r = cell_rng("grass", col, row)
            for y in range(16):
                for x in range(16):
                    n = (x * 17 + y * 31 + col * 13 + row * 7) % 19
                    px[ox + x, oy + y] = c_light if n < 3 else c_dark if n == 4 else c_mid
            for _ in range(r.randint(2, 4)):
                tx, ty = r.randint(2, 12), r.randint(3, 13)
                px[ox + tx, oy + ty] = c_dark
                px[ox + tx + 1, oy + ty] = c_dark
                px[ox + tx, oy + ty - 1] = c_hi
                px[ox + tx + 1, oy + ty - 2] = c_light
                if r.random() < 0.45:
                    px[ox + tx - 1, oy + ty - 1] = c_light
            if r.random() < 0.35:
                cx, cy = r.randint(2, 13), r.randint(2, 13)
                px[ox + cx, oy + cy] = c_clover
                px[ox + cx + 1, oy + cy] = c_hi
    return im


def make_pixel_dirt_path() -> Image.Image:
    im = Image.new("RGBA", (64, 64), hex_rgba("#D4AD72"))
    px = im.load()
    c_base = hex_rgba("#D4AD72")
    c_mid = hex_rgba("#C3975C")
    c_dark = hex_rgba("#9D7441")
    c_hi = hex_rgba("#E8C892")

    for row in range(4):
        for col in range(4):
            ox, oy = col * 16, row * 16
            r = cell_rng("dirt", col, row)
            for y in range(16):
                for x in range(16):
                    v = (x * 23 + y * 13 + col * 7 + row * 19) % 17
                    px[ox + x, oy + y] = c_mid if v < 4 else c_hi if v == 5 else c_base
            for _ in range(r.randint(3, 6)):
                sx, sy = r.randint(1, 13), r.randint(1, 13)
                px[ox + sx, oy + sy] = c_dark
                if r.random() < 0.5:
                    px[ox + sx + 1, oy + sy] = c_hi
    return im


def make_pixel_stone_plaza() -> Image.Image:
    im = Image.new("RGBA", (64, 64), hex_rgba("#CFC9BC"))
    px = im.load()
    c_mortar = hex_rgba("#8A8377")
    c_dark = hex_rgba("#B6B0A3")
    c_base = hex_rgba("#D5CFC3")
    c_hi = hex_rgba("#ECE8DD")

    for row in range(4):
        for col in range(4):
            ox, oy = col * 16, row * 16
            r = cell_rng("plaza", col, row)
            for y in range(16):
                for x in range(16):
                    is_seam = (y in (0, 8)) or (y < 8 and x in (0, 8)) or (y >= 8 and x in (4, 12))
                    if is_seam:
                        px[ox + x, oy + y] = c_mortar
                    elif (y in (1, 9)) or (y < 8 and x in (1, 9)) or (y >= 8 and x in (5, 13)):
                        px[ox + x, oy + y] = c_hi
                    elif y in (7, 15):
                        px[ox + x, oy + y] = c_dark
                    else:
                        px[ox + x, oy + y] = c_base
            if r.random() < 0.45:
                px[ox + r.randint(2, 13), oy + r.randint(2, 13)] = c_dark
    return im


def make_pixel_water() -> Image.Image:
    im = Image.new("RGBA", (64, 64), hex_rgba("#3086D8"))
    px = im.load()
    c_deep = hex_rgba("#246CB8")
    c_base = hex_rgba("#3086D8")
    c_wave = hex_rgba("#5CB2F5")
    c_spark = hex_rgba("#CBEFFF")

    for row in range(4):
        for col in range(4):
            ox, oy = col * 16, row * 16
            r = cell_rng("water", col, row)
            for y in range(16):
                for x in range(16):
                    px[ox + x, oy + y] = c_deep if ((x + y * 2 + col) % 11 == 0) else c_base
            for wy in (3, 9, 13):
                wx = (col * 4 + wy * 2 + r.randint(0, 3)) % 10 + 1
                for i in range(4):
                    px[ox + wx + i, oy + wy] = c_wave
                if r.random() < 0.55:
                    px[ox + wx + 1, oy + wy - 1] = c_spark
    return im


def make_pixel_swamp() -> Image.Image:
    im = Image.new("RGBA", (64, 64), hex_rgba("#3B5E22"))
    px = im.load()
    c_deep = hex_rgba("#2A4517")
    c_base = hex_rgba("#3B5E22")
    c_scum = hex_rgba("#5B8731")
    c_lily = hex_rgba("#7AB843")
    for row in range(4):
        for col in range(4):
            ox, oy = col * 16, row * 16
            r = cell_rng("swamp", col, row)
            for y in range(16):
                for x in range(16):
                    px[ox + x, oy + y] = c_deep if ((x * 5 + y * 7) % 13 < 2) else c_base
            for _ in range(2):
                lx, ly = r.randint(2, 11), r.randint(2, 13)
                for i in range(3):
                    px[ox + lx + i, oy + ly] = c_scum
            if r.random() < 0.35:
                px[ox + 7, oy + 7] = c_lily
                px[ox + 8, oy + 7] = c_lily
                px[ox + 7, oy + 8] = c_lily
    return im


def make_pixel_sand() -> Image.Image:
    im = Image.new("RGBA", (64, 64), hex_rgba("#EBD092"))
    px = im.load()
    c_base = hex_rgba("#EBD092")
    c_light = hex_rgba("#F7E3AE")
    c_dark = hex_rgba("#CCA764")
    for row in range(4):
        for col in range(4):
            ox, oy = col * 16, row * 16
            r = cell_rng("sand", col, row)
            for y in range(16):
                for x in range(16):
                    px[ox + x, oy + y] = c_light if ((x + y * 3 + col) % 9 == 0) else c_base
            for ry in (4, 11):
                rx = r.randint(2, 8)
                for i in range(5):
                    px[ox + rx + i, oy + ry + (1 if i in (1, 2, 3) else 0)] = c_dark
                    px[ox + rx + i, oy + ry - 1 + (1 if i in (1, 2, 3) else 0)] = c_light
    return im


def make_pixel_snow() -> Image.Image:
    im = Image.new("RGBA", (64, 64), hex_rgba("#EEF7FD"))
    px = im.load()
    c_base = hex_rgba("#EEF7FD")
    c_hi = hex_rgba("#FFFFFF")
    c_sh = hex_rgba("#C2DFEF")
    for row in range(4):
        for col in range(4):
            ox, oy = col * 16, row * 16
            r = cell_rng("snow", col, row)
            for y in range(16):
                for x in range(16):
                    px[ox + x, oy + y] = c_hi if ((x * 3 + y * 7) % 13 == 0) else c_base
            for _ in range(2):
                sx, sy = r.randint(2, 11), r.randint(3, 12)
                for i in range(4):
                    px[ox + sx + i, oy + sy] = c_sh
                    px[ox + sx + i, oy + sy - 1] = c_hi
    return im


def make_pixel_patterned(
    name: str,
    base_hex: str,
    dark_hex: str,
    hi_hex: str,
    mode: str,
) -> Image.Image:
    im = Image.new("RGBA", (64, 64), hex_rgba(base_hex))
    px = im.load()
    c_base = hex_rgba(base_hex)
    c_dark = hex_rgba(dark_hex)
    c_hi = hex_rgba(hi_hex)

    for row in range(4):
        for col in range(4):
            ox, oy = col * 16, row * 16
            r = cell_rng(name, col, row)
            for y in range(16):
                for x in range(16):
                    if mode == "indoor":
                        if x in (0, 8) or y in (0, 8):
                            px[ox + x, oy + y] = c_dark
                        elif x in (1, 9) or y in (1, 9):
                            px[ox + x, oy + y] = c_hi
                        else:
                            px[ox + x, oy + y] = c_base
                    elif mode == "bridge":
                        if y % 4 == 0:
                            px[ox + x, oy + y] = c_dark
                        elif y % 4 == 1:
                            px[ox + x, oy + y] = c_hi
                        else:
                            px[ox + x, oy + y] = c_base
                    elif mode == "metro":
                        if x in (0, 15) and (y % 4 == 0):
                            px[ox + x, oy + y] = c_dark
                        elif y == 7 and 4 <= x <= 11 and (col % 2 == 0):
                            px[ox + x, oy + y] = c_hi
                        else:
                            px[ox + x, oy + y] = c_dark if ((x + y) % 13 == 0) else c_base
                    elif mode == "carpet":
                        if y in (0, 15):
                            px[ox + x, oy + y] = c_hi
                        elif (x + y) % 4 == 0:
                            px[ox + x, oy + y] = c_dark
                        else:
                            px[ox + x, oy + y] = c_base
                    elif mode == "ice":
                        if (x + y) % 16 in (3, 4):
                            px[ox + x, oy + y] = c_hi
                        elif (x * 7 + y * 3) % 17 == 0:
                            px[ox + x, oy + y] = c_dark
                        else:
                            px[ox + x, oy + y] = c_base
                    else:
                        v = (x * 19 + y * 29 + col * 11 + row * 5) % 16
                        px[ox + x, oy + y] = c_dark if v < 3 else c_hi if v == 4 else c_base
            if mode in ("cave", "volcano", "ruins"):
                for _ in range(2):
                    cx, cy = r.randint(2, 12), r.randint(2, 12)
                    px[ox + cx, oy + cy] = c_dark
                    px[ox + cx + 1, oy + cy + 1] = c_dark
                    px[ox + cx, oy + cy - 1] = c_hi
            elif mode in ("lava", "ultra", "zero"):
                for _ in range(3):
                    cx, cy = r.randint(2, 12), r.randint(2, 12)
                    px[ox + cx, oy + cy] = c_hi
                    px[ox + cx + 1, oy + cy] = c_hi
    return im


def generate_all_pixel_terrains(out_dir: Path) -> Dict[str, str]:
    out_dir.mkdir(parents=True, exist_ok=True)
    builders = {
        "grass": make_pixel_grass,
        "tall_grass": make_pixel_grass,
        "dirt_path": make_pixel_dirt_path,
        "stone_plaza": make_pixel_stone_plaza,
        "sand": make_pixel_sand,
        "snow": make_pixel_snow,
        "water": make_pixel_water,
        "swamp_water": make_pixel_swamp,
        "wood_bridge": lambda: make_pixel_patterned("bridge", "#A67141", "#6D4420", "#CA9664", "bridge"),
        "cave_floor": lambda: make_pixel_patterned("cave", "#7A6E65", "#4D443E", "#9E9187", "cave"),
        "volcano_floor": lambda: make_pixel_patterned("volcano", "#4B3A3D", "#2B1F22", "#75595E", "volcano"),
        "lava": lambda: make_pixel_patterned("lava", "#D9441A", "#8B1D0E", "#FFE468", "lava"),
        "ice_floor": lambda: make_pixel_patterned("ice", "#8BD7EE", "#58AFD1", "#E2F6FE", "ice"),
        "indoor_floor": lambda: make_pixel_patterned("indoor", "#E5DEC9", "#C5BCAA", "#F6F2E7", "indoor"),
        "league_carpet": lambda: make_pixel_patterned("carpet", "#B92228", "#87171B", "#F5C43D", "carpet"),
        "ruins_floor": lambda: make_pixel_patterned("ruins", "#706A64", "#47433F", "#9D958E", "ruins"),
        "metro_road": lambda: make_pixel_patterned("metro", "#3C485C", "#273142", "#94A3B8", "metro"),
        "ultra_floor": lambda: make_pixel_patterned("ultra", "#2B1D5C", "#180F38", "#E879F9", "ultra"),
        "zero_floor": lambda: make_pixel_patterned("zero", "#13475C", "#0B2938", "#67E8F9", "zero"),
    }
    manifest_map: Dict[str, str] = {}
    for key, fn in builders.items():
        fn().save(out_dir / f"{key}.png", format="PNG", optimize=True)
        manifest_map[key] = f"terrains/{key}.png"
    return manifest_map


# =============================================================================
# 2. HANDCRAFTED 1PX-OUTLINED PIXEL ART PROPS (ZERO BLURRY BOX DOWNSAMPLES)
# =============================================================================

def _draw_rock(main_h: str, dark_h: str, hi_h: str, out_h: str = "#1C1917", crack_h: str | None = None) -> Image.Image:
    im = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.polygon([(3, 14), (1, 10), (3, 4), (7, 2), (12, 3), (14, 9), (13, 14)], fill=hex_rgba(main_h), outline=hex_rgba(out_h))
    d.polygon([(4, 4), (7, 3), (11, 4), (9, 7), (4, 7)], fill=hex_rgba(hi_h))
    d.line([2, 12, 12, 12], fill=hex_rgba(dark_h))
    d.line([3, 13, 12, 13], fill=hex_rgba(dark_h))
    if crack_h:
        d.line([7, 6, 9, 9, 8, 12], fill=hex_rgba(crack_h))
    return im


def _draw_crystal(main_h: str, hi_h: str, out_h: str) -> Image.Image:
    im = Image.new("RGBA", (16, 20), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.polygon([(8, 1), (13, 8), (11, 18), (5, 18), (3, 8)], fill=hex_rgba(main_h), outline=hex_rgba(out_h))
    d.polygon([(8, 2), (10, 8), (8, 16), (5, 8)], fill=hex_rgba(hi_h))
    d.line([7, 4, 7, 13], fill=hex_rgba("#FFFFFF"))
    return im


def make_tall_grass_sprite() -> Image.Image:
    im = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    c_out = hex_rgba("#163814")
    c_dark = hex_rgba("#276122")
    c_mid = hex_rgba("#469D38")
    c_hi = hex_rgba("#90E663")

    d.rectangle([2, 12, 13, 14], fill=c_dark)
    d.line([2, 15, 13, 15], fill=c_out)
    for bx, top_y in ((2, 5), (5, 3), (9, 4), (12, 6)):
        d.line([bx, top_y, bx, 13], fill=c_out)
        d.line([bx + 2, top_y + 1, bx + 2, 13], fill=c_out)
        d.line([bx + 1, top_y + 1, bx + 1, 13], fill=c_mid)
        im.putpixel((bx + 1, top_y), c_hi)
        im.putpixel((bx + 1, top_y + 1), c_hi)
        im.putpixel((bx + 1, 12), c_dark)
    return im


def make_pixel_flowers() -> Image.Image:
    im = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
    px = im.load()
    stem = hex_rgba("#235C1E")
    for fx, fy, pcol, phi in (
        (4, 5, hex_rgba("#EC4899"), hex_rgba("#FBCFE8")),
        (11, 4, hex_rgba("#FACC15"), hex_rgba("#FEF08A")),
        (7, 11, hex_rgba("#38BDF8"), hex_rgba("#E0F2FE")),
    ):
        px[fx, fy + 2] = stem
        px[fx, fy + 3] = stem
        px[fx - 1, fy] = pcol
        px[fx + 1, fy] = pcol
        px[fx, fy - 1] = phi
        px[fx, fy + 1] = pcol
        px[fx, fy] = hex_rgba("#FEF08A") if pcol != hex_rgba("#FACC15") else hex_rgba("#EA580C")
    return im


def make_pixel_tree(kind: str) -> Image.Image:
    if kind == "pine":
        im = Image.new("RGBA", (24, 32), (0, 0, 0, 0))
        d = ImageDraw.Draw(im)
        c_out, c_dark, c_mid, c_hi = hex_rgba("#0D261B"), hex_rgba("#164630"), hex_rgba("#24714C"), hex_rgba("#52B778")
        d.rectangle([10, 24, 13, 30], fill=hex_rgba("#6E4427"), outline=hex_rgba("#24140B"))
        for ty, hw in ((25, 10), (19, 8), (13, 6)):
            d.polygon([(12, ty - 9), (12 + hw, ty), (12 - hw, ty)], fill=c_mid, outline=c_out)
            d.polygon([(12, ty - 8), (12 + hw - 3, ty - 2), (12 - 2, ty - 2)], fill=c_hi)
            d.line([12 - hw + 2, ty - 1, 12 + hw - 2, ty - 1], fill=c_dark)
        return im
    if kind == "palm":
        im = Image.new("RGBA", (24, 32), (0, 0, 0, 0))
        d = ImageDraw.Draw(im)
        d.line([11, 29, 10, 19, 12, 10], fill=hex_rgba("#6B4223"), width=3)
        d.line([12, 29, 11, 19, 13, 10], fill=hex_rgba("#A3693B"), width=1)
        for dx, dy in ((-9, -2), (-6, 4), (9, -2), (6, 4), (0, -6)):
            d.line([12, 10, 12 + dx, 10 + dy], fill=hex_rgba("#14532D"), width=3)
            d.line([12, 9, 12 + dx, 9 + dy], fill=hex_rgba("#4ADE80"), width=1)
        return im
    if kind == "swamp":
        im = Image.new("RGBA", (24, 28), (0, 0, 0, 0))
        d = ImageDraw.Draw(im)
        d.rectangle([9, 18, 14, 26], fill=hex_rgba("#4B3621"), outline=hex_rgba("#1A1109"))
        d.ellipse([2, 3, 21, 19], fill=hex_rgba("#3F6212"), outline=hex_rgba("#1A2E05"))
        d.ellipse([5, 4, 17, 13], fill=hex_rgba("#65A30D"))
        for vx in (5, 9, 14, 18):
            d.line([vx, 14, vx, 21], fill=hex_rgba("#84CC16"))
        return im

    im = Image.new("RGBA", (24, 28), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    c_out, c_sh, c_mid, c_hi, c_top = hex_rgba("#0E2E17"), hex_rgba("#1C5A2B"), hex_rgba("#349141"), hex_rgba("#6BD056"), hex_rgba("#9EEB76")
    d.rectangle([9, 19, 14, 26], fill=hex_rgba("#754829"), outline=hex_rgba("#24140B"))
    d.line([10, 20, 10, 25], fill=hex_rgba("#9B643D"))
    d.ellipse([2, 6, 21, 22], fill=c_sh, outline=c_out)
    d.ellipse([2, 4, 15, 17], fill=c_mid)
    d.ellipse([8, 4, 21, 17], fill=c_mid)
    d.ellipse([5, 1, 18, 13], fill=c_mid)
    d.ellipse([4, 3, 13, 11], fill=c_hi)
    d.ellipse([10, 2, 17, 9], fill=c_hi)
    d.ellipse([6, 2, 12, 6], fill=c_top)
    return im


def generate_all_pixel_props(out_dir: Path) -> Dict[str, str]:
    out_dir.mkdir(parents=True, exist_ok=True)
    props: Dict[str, Image.Image] = {}

    props["tall_grass"] = make_tall_grass_sprite()
    props["flowers"] = make_pixel_flowers()
    props["tree"] = make_pixel_tree("broad")
    props["pine_tree"] = make_pixel_tree("pine")
    props["palm_tree"] = make_pixel_tree("palm")
    props["swamp_tree"] = make_pixel_tree("swamp")

    props["rock"] = _draw_rock("#8D8378", "#5E564E", "#BDB3A7")
    props["canyon_rock"] = _draw_rock("#C2410C", "#7C2D12", "#FB923C", "#431407")
    props["volcano_rock"] = _draw_rock("#44363A", "#261D20", "#6E565C", "#161012", "#F97316")
    props["cave_wall"] = _draw_rock("#5E554E", "#3D3732", "#877C73", "#1E1B18")
    props["bfs_rock_smash"] = _draw_rock("#A8A29E", "#6B645E", "#E7E5E4", "#1C1917", "#F59E0B")
    props["bfs_strength"] = _draw_rock("#64748B", "#334155", "#CBD5E1", "#0F172A")

    props["ultra_crystal"] = _draw_crystal("#9333EA", "#F0ABFC", "#3B0764")
    props["zero_crystal"] = _draw_crystal("#06B6D4", "#CFFAFE", "#083344")

    # Bush
    bush = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
    bd = ImageDraw.Draw(bush)
    bd.ellipse([1, 4, 14, 14], fill=hex_rgba("#15803D"), outline=hex_rgba("#0D331B"))
    bd.ellipse([3, 4, 12, 10], fill=hex_rgba("#4ADE80"))
    bd.point([(5, 6), (9, 7)], fill=hex_rgba("#BBF7D0"))
    props["bush"] = bush

    # BFS Cut sapling
    cut = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
    cd = ImageDraw.Draw(cut)
    cd.rectangle([6, 10, 9, 14], fill=hex_rgba("#713F12"), outline=hex_rgba("#291506"))
    cd.ellipse([2, 2, 13, 12], fill=hex_rgba("#16A34A"), outline=hex_rgba("#0D331B"))
    cd.line([4, 7, 11, 5], fill=hex_rgba("#FEF08A"))
    props["bfs_cut"] = cut

    # Fence
    fence = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
    fd = ImageDraw.Draw(fence)
    fd.rectangle([0, 6, 15, 8], fill=hex_rgba("#B4834E"), outline=hex_rgba("#3D2510"))
    fd.rectangle([0, 11, 15, 13], fill=hex_rgba("#9A6A3A"), outline=hex_rgba("#3D2510"))
    fd.rectangle([2, 3, 5, 14], fill=hex_rgba("#DFB683"), outline=hex_rgba("#3D2510"))
    fd.rectangle([10, 3, 13, 14], fill=hex_rgba("#DFB683"), outline=hex_rgba("#3D2510"))
    props["fence"] = fence

    # Sign
    sign = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
    sd = ImageDraw.Draw(sign)
    sd.rectangle([6, 9, 9, 14], fill=hex_rgba("#6B4226"), outline=hex_rgba("#29170B"))
    sd.rectangle([2, 2, 13, 10], fill=hex_rgba("#D9A76A"), outline=hex_rgba("#3D2310"))
    sd.line([4, 5, 11, 5], fill=hex_rgba("#5C3A21"))
    sd.line([4, 7, 9, 7], fill=hex_rgba("#5C3A21"))
    props["sign"] = sign

    # Flower bed & Metro planter
    for key, frame_h, bloom_h in (("flower_bed", "#7C4A26", "#F472B6"), ("metro_planter", "#64748B", "#38BDF8")):
        fb = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
        fbd = ImageDraw.Draw(fb)
        fbd.rectangle([1, 7, 14, 14], fill=hex_rgba(frame_h), outline=hex_rgba("#1E293B"))
        fbd.rectangle([2, 4, 13, 9], fill=hex_rgba("#16A34A"), outline=hex_rgba("#0D331B"))
        fbd.point([(4, 6), (8, 5), (11, 7)], fill=hex_rgba(bloom_h))
        fbd.point([(6, 7), (10, 5)], fill=hex_rgba("#FACC15"))
        props[key] = fb

    # Lamp post & Metro lamp
    for key, post_h, bulb_h in (("lamp_post", "#334155", "#FEF08A"), ("metro_lamp", "#475569", "#38BDF8")):
        lp = Image.new("RGBA", (16, 28), (0, 0, 0, 0))
        lpd = ImageDraw.Draw(lp)
        lpd.rectangle([5, 23, 10, 26], fill=hex_rgba("#1E293B"), outline=hex_rgba("#090D16"))
        lpd.rectangle([7, 9, 8, 23], fill=hex_rgba(post_h), outline=hex_rgba("#090D16"))
        lpd.rectangle([4, 2, 11, 8], fill=hex_rgba(bulb_h), outline=hex_rgba("#0F172A"))
        lpd.rectangle([6, 4, 9, 6], fill=hex_rgba("#FFFFFF"))
        props[key] = lp

    # Statue, Ice pillar, Ruins pillar
    statue = Image.new("RGBA", (16, 26), (0, 0, 0, 0))
    std = ImageDraw.Draw(statue)
    std.rectangle([2, 18, 13, 24], fill=hex_rgba("#64748B"), outline=hex_rgba("#0F172A"))
    std.rectangle([4, 4, 11, 18], fill=hex_rgba("#CBD5E1"), outline=hex_rgba("#1E293B"))
    std.ellipse([5, 6, 10, 11], fill=hex_rgba("#FACC15"), outline=hex_rgba("#854D0E"))
    props["statue"] = statue

    ice_p = Image.new("RGBA", (16, 26), (0, 0, 0, 0))
    ipd = ImageDraw.Draw(ice_p)
    ipd.polygon([(8, 1), (13, 6), (12, 24), (3, 24), (2, 6)], fill=hex_rgba("#38BDF8"), outline=hex_rgba("#0C4A6E"))
    ipd.line([5, 5, 5, 21], fill=hex_rgba("#E0F2FE"), width=2)
    props["ice_pillar"] = ice_p

    ruins_p = Image.new("RGBA", (16, 26), (0, 0, 0, 0))
    rpd = ImageDraw.Draw(ruins_p)
    rpd.rectangle([3, 3, 12, 24], fill=hex_rgba("#9E958D"), outline=hex_rgba("#292524"))
    rpd.rectangle([2, 2, 13, 5], fill=hex_rgba("#D6D3D1"), outline=hex_rgba("#292524"))
    rpd.rectangle([2, 21, 13, 24], fill=hex_rgba("#78716C"), outline=hex_rgba("#292524"))
    rpd.line([3, 10, 11, 12], fill=hex_rgba("#4D7C0F"), width=2)
    props["ruins_pillar"] = ruins_p

    # Desert cactus
    cactus = Image.new("RGBA", (16, 24), (0, 0, 0, 0))
    cad = ImageDraw.Draw(cactus)
    cad.rectangle([6, 3, 9, 22], fill=hex_rgba("#16A34A"), outline=hex_rgba("#0D331B"))
    cad.rectangle([2, 9, 6, 12], fill=hex_rgba("#15803D"), outline=hex_rgba("#0D331B"))
    cad.rectangle([2, 6, 4, 11], fill=hex_rgba("#22C55E"), outline=hex_rgba("#0D331B"))
    cad.rectangle([9, 11, 13, 14], fill=hex_rgba("#15803D"), outline=hex_rgba("#0D331B"))
    cad.rectangle([11, 7, 13, 13], fill=hex_rgba("#22C55E"), outline=hex_rgba("#0D331B"))
    props["desert_cactus"] = cactus

    # Chests
    for key, body_h, trim_h in (("rare_chest", "#B45309", "#FACC15"), ("daily_supply", "#1D4ED8", "#93C5FD")):
        ch = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
        chd = ImageDraw.Draw(ch)
        chd.rectangle([2, 4, 13, 13], fill=hex_rgba(body_h), outline=hex_rgba("#0F172A"))
        chd.line([2, 7, 13, 7], fill=hex_rgba(trim_h))
        chd.rectangle([6, 6, 9, 9], fill=hex_rgba("#FEF08A"), outline=hex_rgba("#0F172A"))
        props[key] = ch

    # Fountain
    fnt = Image.new("RGBA", (24, 24), (0, 0, 0, 0))
    fnd = ImageDraw.Draw(fnt)
    fnd.ellipse([1, 7, 22, 22], fill=hex_rgba("#94A3B8"), outline=hex_rgba("#1E293B"))
    fnd.ellipse([4, 9, 19, 19], fill=hex_rgba("#38BDF8"), outline=hex_rgba("#0284C7"))
    fnd.rectangle([10, 3, 13, 15], fill=hex_rgba("#CBD5E1"), outline=hex_rgba("#1E293B"))
    fnd.point([(11, 2), (12, 2), (9, 5), (14, 5)], fill=hex_rgba("#E0F2FE"))
    props["fountain"] = fnt

    # Cliff wall, stairs, ledge, portal_mat
    cw = Image.new("RGBA", (16, 16), hex_rgba("#5A402C"))
    cwd = ImageDraw.Draw(cw)
    cwd.rectangle([0, 0, 15, 3], fill=hex_rgba("#4E9F3D"), outline=hex_rgba("#1B3B17"))
    cwd.rectangle([1, 5, 7, 10], fill=hex_rgba("#75543A"), outline=hex_rgba("#2B1C10"))
    cwd.rectangle([8, 5, 14, 10], fill=hex_rgba("#664830"), outline=hex_rgba("#2B1C10"))
    cwd.rectangle([0, 11, 9, 15], fill=hex_rgba("#5C402B"), outline=hex_rgba("#2B1C10"))
    cwd.rectangle([10, 11, 15, 15], fill=hex_rgba("#6E4E35"), outline=hex_rgba("#2B1C10"))
    props["cliff_wall"] = cw

    cs = Image.new("RGBA", (16, 16), hex_rgba("#47423B"))
    csd = ImageDraw.Draw(cs)
    for st in range(4):
        sy = st * 4
        csd.rectangle([2, sy, 13, sy + 2], fill=hex_rgba("#C7BFB0" if st % 2 == 0 else "#B3AA99"))
        csd.line([2, sy + 3, 13, sy + 3], fill=hex_rgba("#292524"))
    props["cliff_stairs"] = cs

    ld = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
    ldd = ImageDraw.Draw(ld)
    ldd.rectangle([0, 5, 15, 11], fill=hex_rgba("#704D32"), outline=hex_rgba("#24150A"))
    ldd.line([1, 6, 14, 6], fill=hex_rgba("#A67752"))
    props["ledge_down"] = ld

    pm = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
    pmd = ImageDraw.Draw(pm)
    pmd.ellipse([2, 2, 13, 13], fill=hex_rgba("#1E293B"), outline=hex_rgba("#FACC15"))
    pmd.ellipse([4, 4, 11, 11], fill=hex_rgba("#38BDF8"), outline=hex_rgba("#BAE6FD"))
    props["portal_mat"] = pm

    # Remaining BFS water/glow nodes
    for key, col, hi in (
        ("bfs_flash", "#F59E0B", "#FEF08A"),
        ("bfs_fly_pad", "#0EA5E9", "#E0F2FE"),
        ("bfs_surf_edge", "#2563EB", "#93C5FD"),
        ("bfs_waterfall", "#1D4ED8", "#E0F2FE"),
        ("bfs_whirlpool", "#312E81", "#7DD3FC"),
    ):
        bm = Image.new("RGBA", (16, 16), (0, 0, 0, 0))
        bmd = ImageDraw.Draw(bm)
        bmd.ellipse([2, 2, 13, 13], fill=hex_rgba(col), outline=hex_rgba("#0F172A"))
        bmd.ellipse([5, 5, 10, 10], fill=hex_rgba(hi))
        props[key] = bm

    manifest_map: Dict[str, str] = {}
    for key, img in sorted(props.items()):
        img.save(out_dir / f"{key}.png", format="PNG", optimize=True)
        manifest_map[key] = f"props/{key}.png"
    return manifest_map


# =============================================================================
# 3. 1:1 24x32 PIXEL ART CHARACTER SHEETS (72x128, crisp outline)
# =============================================================================

def pixelize_character_sheets(out_dir: Path) -> Dict[str, str]:
    out_dir.mkdir(parents=True, exist_ok=True)
    src_chars = SRC_DEFAULT / "characters"
    manifest_map: Dict[str, str] = {}
    if not src_chars.is_dir():
        return manifest_map

    # Exact 24x32 per frame -> 72x128 sheet (1:1 pixel drawing with zero scaling blur!)
    cell_w, cell_h = 24, 32

    for p in sorted(src_chars.glob("*.png")):
        im = Image.open(p).convert("RGBA")
        w, h = im.size
        cols = 3
        rows = 4 if h / max(1, w) >= 1.3 else 3
        src_cw = w // cols
        src_ch = h // rows
        sheet_out = Image.new("RGBA", (cell_w * cols, cell_h * rows), (0, 0, 0, 0))

        # Find shared tight character bbox across cells to maximize crispness inside 24x32
        min_x, min_y, max_x, max_y = src_cw, src_ch, 0, 0
        for r in range(rows):
            for c in range(cols):
                cell = im.crop((c * src_cw, r * src_ch, (c + 1) * src_cw, (r + 1) * src_ch))
                bb = cell.getbbox()
                if bb:
                    min_x = min(min_x, bb[0])
                    min_y = min(min_y, bb[1])
                    max_x = max(max_x, bb[2])
                    max_y = max(max_y, bb[3])
        if max_x <= min_x or max_y <= min_y:
            min_x, min_y, max_x, max_y = 0, 0, src_cw, src_ch

        cw_tight = max(1, max_x - min_x)
        ch_tight = max(1, max_y - min_y)
        fit = min((cell_w - 2) / cw_tight, (cell_h - 2) / ch_tight)
        dw = max(8, int(round(cw_tight * fit)))
        dh = max(10, int(round(ch_tight * fit)))
        off_x = (cell_w - dw) // 2
        off_y = cell_h - dh

        # Quantize whole tight region cleanly
        pal_rgb = im.convert("RGB").quantize(colors=20, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert("RGB")

        for r in range(rows):
            for c in range(cols):
                crop_box = (c * src_cw + min_x, r * src_ch + min_y, c * src_cw + max_x, r * src_ch + max_y)
                cell_rgb = pal_rgb.crop(crop_box).resize((dw, dh), Image.Resampling.NEAREST)
                cell_a = im.getchannel("A").crop(crop_box).resize((dw, dh), Image.Resampling.NEAREST)
                a_bytes = bytes(255 if a >= 120 else 0 for a in cell_a.tobytes())
                cell_out = cell_rgb.convert("RGBA")
                cell_out.putalpha(Image.frombytes("L", (dw, dh), a_bytes))
                sheet_out.paste(cell_out, (c * cell_w + off_x, r * cell_h + off_y))

        sheet_out.save(out_dir / p.name, format="PNG", optimize=True)
        manifest_map[p.stem] = f"characters/{p.name}"
    return dict(sorted(manifest_map.items()))


# =============================================================================
# 4. HANDCRAFTED 16-BIT 2.5D PIXEL ART LANDMARKS & CRISP BATTLE BGs
# =============================================================================

def draw_pixel_building(kind: str) -> Image.Image:
    configs = {
        "house": dict(w=64, h=56, out="#1E1818", roof_d="#8C3422", roof_m="#C84E32", roof_h="#EB7C5E", wall="#FAF3DF", wall_sh="#CFC4A8", trim="#6B4226", door="#4F2E19", win="#93C5FD", accent="#F43F5E", badge=None),
        "pokemart": dict(w=72, h=60, out="#121B2E", roof_d="#1D4ED8", roof_m="#2563EB", roof_h="#60A5FA", wall="#F8FAFC", wall_sh="#CBD5E1", trim="#1E3A8A", door="#38BDF8", win="#BAE6FD", accent="#FACC15", badge="MART"),
        "gym": dict(w=80, h=68, out="#141724", roof_d="#334155", roof_m="#475569", roof_h="#94A3B8", wall="#E2E8F0", wall_sh="#94A3B8", trim="#1E293B", door="#0EA5E9", win="#FDE047", accent="#FACC15", badge="GYM"),
        "oak_lab": dict(w=80, h=64, out="#141C24", roof_d="#3B4F66", roof_m="#5A7694", roof_h="#94B5D6", wall="#F1F5F9", wall_sh="#CBD5E1", trim="#334155", door="#38BDF8", win="#A7F3D0", accent="#10B981", badge="LAB"),
        "house_johto": dict(w=64, h=56, out="#1D171C", roof_d="#3B2F3B", roof_m="#57434E", roof_h="#7A5F6A", wall="#F3E5C8", wall_sh="#C9B48F", trim="#6B3F24", door="#4A2C18", win="#FDE68A", accent="#EF4444", badge=None),
        "house_tropical": dict(w=64, h=56, out="#142228", roof_d="#0F766E", roof_m="#14B8A6", roof_h="#5EEAD4", wall="#FEF3C7", wall_sh="#E2C78E", trim="#8B5A2B", door="#5C3A1E", win="#7DD3FC", accent="#F472B6", badge=None),
        "house_sinnoh": dict(w=64, h=56, out="#151E2E", roof_d="#1E3A8A", roof_m="#3B82F6", roof_h="#E0F2FE", wall="#F1F5F9", wall_sh="#CBD5E1", trim="#475569", door="#334155", win="#FBBF24", accent="#BAE6FD", badge=None),
        "house_modern": dict(w=64, h=56, out="#111827", roof_d="#312E81", roof_m="#4F46E5", roof_h="#818CF8", wall="#E2E8F0", wall_sh="#94A3B8", trim="#1E293B", door="#0284C7", win="#38BDF8", accent="#F43F5E", badge=None),
        "gym_johto": dict(w=80, h=68, out="#1B161A", roof_d="#78350F", roof_m="#B45309", roof_h="#F59E0B", wall="#F5E6CC", wall_sh="#C7AE88", trim="#451A03", door="#292524", win="#FEF08A", accent="#DC2626", badge="GYM"),
        "gym_tropical": dict(w=80, h=68, out="#10242A", roof_d="#0369A1", roof_m="#0EA5E9", roof_h="#67E8F9", wall="#F8FAFC", wall_sh="#CBD5E1", trim="#0F766E", door="#0284C7", win="#FDE047", accent="#FB7185", badge="GYM"),
        "gym_modern": dict(w=80, h=68, out="#0F172A", roof_d="#1E293B", roof_m="#475569", roof_h="#22D3EE", wall="#E2E8F0", wall_sh="#94A3B8", trim="#0F172A", door="#2563EB", win="#38BDF8", accent="#FACC15", badge="GYM"),
    }

    if kind == "tower":
        im = Image.new("RGBA", (64, 96), (0, 0, 0, 0))
        d = ImageDraw.Draw(im)
        c_out = hex_rgba("#1A1320")
        d.rectangle([14, 72, 49, 94], fill=hex_rgba("#E2D4C0"), outline=c_out)
        d.rectangle([26, 80, 37, 94], fill=hex_rgba("#4A2C18"), outline=c_out)
        for ty, hw in ((72, 24), (52, 20), (32, 16)):
            d.rectangle([32 - hw + 6, ty - 14, 32 + hw - 6, ty], fill=hex_rgba("#5B3A29"), outline=c_out)
            d.polygon([(32 - hw + 4, ty - 16), (32 + hw - 4, ty - 16), (32 + hw + 2, ty - 9), (32 - hw - 2, ty - 9)], fill=hex_rgba("#4C1D95"), outline=c_out)
            d.line([32 - hw + 5, ty - 15, 32 + hw - 5, ty - 15], fill=hex_rgba("#A855F7"))
        d.polygon([(32, 2), (38, 16), (26, 16)], fill=hex_rgba("#FACC15"), outline=c_out)
        return im

    p = configs[kind]
    w, h = int(p["w"]), int(p["h"])
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    c_out = hex_rgba(str(p["out"]))
    roof_h = h // 2 + 2
    wall_top = roof_h - 3

    d.rectangle([4, wall_top, w - 5, h - 2], fill=hex_rgba(str(p["wall"])), outline=c_out)
    d.rectangle([5, h - 6, w - 6, h - 3], fill=hex_rgba(str(p["wall_sh"])))
    d.rectangle([5, wall_top, w - 6, wall_top + 2], fill=hex_rgba(str(p["wall_sh"])))
    d.rectangle([4, wall_top, 7, h - 2], fill=hex_rgba(str(p["trim"])), outline=c_out)
    d.rectangle([w - 8, wall_top, w - 5, h - 2], fill=hex_rgba(str(p["trim"])), outline=c_out)

    d.polygon([(8, 3), (w - 9, 3), (w - 2, roof_h), (1, roof_h)], fill=hex_rgba(str(p["roof_m"])), outline=c_out)
    d.line([9, 4, w - 10, 4], fill=hex_rgba(str(p["roof_h"])))
    d.line([9, 5, w - 10, 5], fill=hex_rgba(str(p["roof_h"])))
    d.rectangle([2, roof_h - 2, w - 3, roof_h], fill=hex_rgba(str(p["roof_d"])), outline=c_out)
    for ry in range(8, roof_h - 3, 4):
        inset = max(2, 8 - (ry - 3) // 3)
        d.line([inset, ry, w - 1 - inset, ry], fill=hex_rgba(str(p["roof_d"])))

    is_wide = w >= 72
    dx0 = w // 2 - (7 if is_wide else 5)
    dx1 = w // 2 + (7 if is_wide else 5)
    d.rectangle([dx0, h - 16, dx1, h - 2], fill=hex_rgba(str(p["door"])), outline=c_out)
    d.line([w // 2, h - 15, w // 2, h - 3], fill=hex_rgba(str(p["trim"])))

    for wx in (11, w - 20):
        d.rectangle([wx, wall_top + 6, wx + 8, wall_top + 13], fill=hex_rgba(str(p["win"])), outline=c_out)
        d.line([wx + 4, wall_top + 7, wx + 4, wall_top + 12], fill=c_out)
        d.line([wx + 1, wall_top + 9, wx + 7, wall_top + 9], fill=c_out)
        d.rectangle([wx, h - 5, wx + 8, h - 1], fill=hex_rgba(str(p["trim"])), outline=c_out)
        d.point((wx + 2, h - 4), fill=hex_rgba(str(p["accent"])))
        d.point((wx + 5, h - 4), fill=hex_rgba("#FACC15"))

    if p["badge"]:
        cx = w // 2
        d.rectangle([cx - 11, 9, cx + 10, 17], fill=hex_rgba(str(p["trim"])), outline=c_out)
        d.rectangle([cx - 9, 11, cx + 8, 15], fill=hex_rgba(str(p["accent"])))
    if kind == "house_johto":
        for lx in (dx0 - 4, dx1 + 3):
            d.rectangle([lx, h - 14, lx + 2, h - 10], fill=hex_rgba("#EF4444"), outline=c_out)
    elif kind == "house_sinnoh":
        d.rectangle([w - 18, 1, w - 12, 7], fill=hex_rgba("#64748B"), outline=c_out)
        d.line([8, 3, w - 9, 3], fill=hex_rgba("#FFFFFF"))
        d.line([6, 4, 18, 4], fill=hex_rgba("#E0F2FE"))
    elif kind == "oak_lab":
        d.rectangle([16, 0, 20, 4], fill=hex_rgba("#94A3B8"), outline=c_out)
        d.line([14, 1, 22, 1], fill=hex_rgba("#38BDF8"))
    return im


def populate_pixel_landmarks_and_bgs(pack_dir: Path) -> Tuple[Dict[str, str], Dict[str, str]]:
    lm_dir = pack_dir / "landmarks"
    bg_dir = pack_dir / "battle_bg"
    lm_dir.mkdir(parents=True, exist_ok=True)
    bg_dir.mkdir(parents=True, exist_ok=True)

    # 1. All handcrafted 16-bit Pixel Art landmarks (preserve AI-imported pokecenter.png)
    ai_landmarks = {p.stem for p in (INBOX_PIXEL / "landmarks").glob("*.png")} if (INBOX_PIXEL / "landmarks").is_dir() else set()
    for kind in (
        "house", "pokemart", "gym", "oak_lab", "tower",
        "house_johto", "house_tropical", "house_sinnoh", "house_modern",
        "gym_johto", "gym_tropical", "gym_modern",
    ):
        if kind in ai_landmarks and (lm_dir / f"{kind}.png").is_file():
            continue
        draw_pixel_building(kind).save(lm_dir / f"{kind}.png", format="PNG", optimize=True)

    # 2. Crisp 16-bit Battle BGs: keep AI pixel BGs (`route`, `league`) and pixelize remaining biomes via 240x135->480x270
    ai_bgs = {p.stem for p in (INBOX_PIXEL / "battle_bg").glob("*.png")} if (INBOX_PIXEL / "battle_bg").is_dir() else set()
    src_bg_dir = SRC_DEFAULT / "battle_bg"
    if src_bg_dir.is_dir():
        for src in sorted(src_bg_dir.glob("*.png")):
            if src.stem in ai_bgs and (bg_dir / src.name).is_file():
                continue
            im = Image.open(src).convert("RGB").resize((240, 135), Image.Resampling.BOX)
            q = im.quantize(colors=36, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.ORDERED).convert("RGBA")
            q.resize((480, 270), Image.Resampling.NEAREST).save(bg_dir / src.name, format="PNG", optimize=True)

    landmarks = {f.stem: f"landmarks/{f.name}" for f in sorted(lm_dir.glob("*.png"))}
    battle_bgs = {f.stem: f"battle_bg/{f.name}" for f in sorted(bg_dir.glob("*.png"))}
    return dict(sorted(landmarks.items())), dict(sorted(battle_bgs.items()))


# =============================================================================
# 5. COPY SHARED ASSETS & WRITE MANIFEST WITH pixelCrisp: true
# =============================================================================

def copy_shared_files(pack_dir: Path) -> None:
    shared_files = [
        "palettes_shiny.json",
        "paperdoll.json",
        "pokemon_anchors.json",
        "pokemon_manifest.json",
        "pokemon_sheet_0.png",
        "pokemon_sheet_1.png",
        "pokemon_sheet_2.png",
        "pokemon_sheet_3.png",
        "tileset.json",
        "tileset_16x16.png",
        "trainer_paperdoll.png",
        "ui_icons.json",
        "ui_icons.png",
    ]
    for fname in shared_files:
        src = SRC_DEFAULT / fname
        if src.is_file():
            shutil.copy2(src, pack_dir / fname)

    src_sub = SRC_DEFAULT / "battle_fx"
    dst_sub = pack_dir / "battle_fx"
    if src_sub.is_dir():
        dst_sub.mkdir(parents=True, exist_ok=True)
        for f in src_sub.glob("*.png"):
            shutil.copy2(f, dst_sub / f.name)


def build_pack_for_target(pack_dir: Path) -> None:
    pack_dir.mkdir(parents=True, exist_ok=True)
    copy_shared_files(pack_dir)
    terrains = generate_all_pixel_terrains(pack_dir / "terrains")
    props = generate_all_pixel_props(pack_dir / "props")
    char_sheets = pixelize_character_sheets(pack_dir / "characters")
    landmarks, battle_bgs = populate_pixel_landmarks_and_bgs(pack_dir)

    fx_dir = pack_dir / "battle_fx"
    battle_fx = {f.stem: f"battle_fx/{f.name}" for f in sorted(fx_dir.glob("*.png"))} if fx_dir.is_dir() else {}

    manifest = {
        "packId": "pixel_hd2d",
        "name": "Kanto & National HD-2D Pixel Art Pack",
        "version": "2.1.0",
        "pixelCrisp": True,
        "virtualResolution": {"width": 480, "height": 270},
        "tileSize": 16,
        "generator": "scripts/build-pixel-hd2d-pack.py",
        "battleBackgrounds": battle_bgs,
        "landmarks": landmarks,
        "terrains": terrains,
        "props": props,
        "characters": {},
        "characterSheets": char_sheets,
        "battleFx": dict(sorted(battle_fx.items())),
    }
    (pack_dir / "manifest.json").write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def main() -> int:
    for target in TARGETS:
        build_pack_for_target(target)
        print(f"[OK] Built crisp pixel_hd2d pack -> {target}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
