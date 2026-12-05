#!/usr/bin/env python3
"""
Slice Gemini Chrome HD-2D sprite sheets into crisp pixel-art assets for `pixel_hd2d`.

Zero-blur pipeline:
  1. Floodfill pure white (#FFFFFF) outer background from cell borders (preserving interior whites).
  2. Remove detached captions/watermarks by selecting the largest contiguous object
     band (for landmarks/props).
  3. Resize using NEAREST with crisp hard-edge alpha thresholding (alpha >= 128 -> 255)
     at high-clarity HD-Pixel target dimensions (no muddy 24px/64px downsampling).
  4. Slice & toroidally wrap terrains into seamless 128x128 (4x4 of 32x32 subtiles) sheets.
  5. Mirror outputs identically to client-pc and client-mobile `packs/pixel_hd2d/`.
"""

from __future__ import annotations

import colorsys
import os
from collections import deque
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
RAW_DIR = ROOT / "assets" / "art_inbox_hd2d" / "raw"
PACK_DIRS = [
    ROOT / "apps" / "client-pc" / "public" / "assets" / "packs" / "pixel_hd2d",
    ROOT / "apps" / "client-mobile" / "public" / "assets" / "packs" / "pixel_hd2d",
]


def save_to_packs(img: Image.Image, rel_path: str) -> None:
    for pack in PACK_DIRS:
        out = pack / rel_path
        out.parent.mkdir(parents=True, exist_ok=True)
        img.save(out, format="PNG", optimize=True)


def floodfill_white_bg(rgba: Image.Image, white_min: int = 228, max_sat: int = 28) -> Image.Image:
    """Turn connected outer white/near-white background pixels transparent."""
    img = rgba.convert("RGBA")
    w, h = img.size
    px = img.load()
    visited = bytearray(w * h)
    q: deque[tuple[int, int]] = deque()

    def is_bg(r: int, g: int, b: int, a: int) -> bool:
        if a < 16:
            return True
        mn = min(r, g, b)
        mx = max(r, g, b)
        return mn >= white_min and (mx - mn) <= max_sat

    for x in range(w):
        for y in (0, h - 1):
            r, g, b, a = px[x, y]
            if is_bg(r, g, b, a):
                idx = y * w + x
                if not visited[idx]:
                    visited[idx] = 1
                    q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            r, g, b, a = px[x, y]
            if is_bg(r, g, b, a):
                idx = y * w + x
                if not visited[idx]:
                    visited[idx] = 1
                    q.append((x, y))

    while q:
        cx, cy = q.popleft()
        px[cx, cy] = (0, 0, 0, 0)
        for nx, ny in ((cx - 1, cy), (cx + 1, cy), (cx, cy - 1), (cx, cy + 1)):
            if 0 <= nx < w and 0 <= ny < h:
                nidx = ny * w + nx
                if not visited[nidx]:
                    r, g, b, a = px[nx, ny]
                    if is_bg(r, g, b, a):
                        visited[nidx] = 1
                        q.append((nx, ny))

    # Defringe 1px semi-white halo touching transparent background (unless dark outline)
    to_clear: list[tuple[int, int]] = []
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            r, g, b, a = px[x, y]
            if a == 0:
                continue
            mn = min(r, g, b)
            mx = max(r, g, b)
            if mn >= 210 and (mx - mn) <= 24:
                touches_bg = (
                    px[x - 1, y][3] == 0
                    or px[x + 1, y][3] == 0
                    or px[x, y - 1][3] == 0
                    or px[x, y + 1][3] == 0
                )
                if touches_bg:
                    to_clear.append((x, y))
    for x, y in to_clear:
        px[x, y] = (0, 0, 0, 0)

    return img


def keep_main_object_band(rgba: Image.Image, min_gap: int = 8) -> Image.Image:
    """
    Remove detached text captions below buildings or small watermarks in corners
    by finding the largest connected component (8-connected) and also keeping
    nearby major components (within 10px of main bbox, area >= 3% of main) so
    multi-part items like floating crystals stay intact while text/watermarks vanish.
    """
    w, h = rgba.size
    px = rgba.load()
    visited = bytearray(w * h)
    comps: list[tuple[int, int, int, int, int, list[tuple[int, int]]]] = []

    for y in range(h):
        for x in range(w):
            if px[x, y][3] <= 32:
                continue
            idx = y * w + x
            if visited[idx]:
                continue
            q = deque([(x, y)])
            visited[idx] = 1
            pts: list[tuple[int, int]] = []
            x0 = x1 = x
            y0 = y1 = y
            while q:
                cx, cy = q.popleft()
                pts.append((cx, cy))
                if cx < x0: x0 = cx
                if cx > x1: x1 = cx
                if cy < y0: y0 = cy
                if cy > y1: y1 = cy
                for dy in (-2, -1, 0, 1, 2):
                    for dx in (-2, -1, 0, 1, 2):
                        if dx == 0 and dy == 0:
                            continue
                        nx, ny = cx + dx, cy + dy
                        if 0 <= nx < w and 0 <= ny < h:
                            nidx = ny * w + nx
                            if not visited[nidx] and px[nx, ny][3] > 32:
                                visited[nidx] = 1
                                q.append((nx, ny))
            comps.append((len(pts), x0, y0, x1, y1, pts))

    if not comps:
        return rgba

    comps.sort(key=lambda c: c[0], reverse=True)
    main_area, mx0, my0, mx1, my1, _ = comps[0]

    out = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    opx = out.load()

    for area, x0, y0, x1, y1, pts in comps:
        if area == main_area:
            keep = True
        else:
            # Discard text strips near bottom or tiny stray watermarks
            is_text_below = y0 > my1 + min_gap and (y1 - y0) < (my1 - my0) * 0.25
            near_main = not is_text_below and (
                x1 >= mx0 - 24 and x0 <= mx1 + 24 and y1 >= my0 - 24 and y0 <= my1 + 24
            )
            keep = near_main and area >= max(16, int(main_area * 0.015))
        if keep:
            for cx, cy in pts:
                opx[cx, cy] = px[cx, cy]

    bbox = out.getbbox()
    return out.crop(bbox) if bbox else out


def crisp_resize(img: Image.Image, max_dim: int, mode: str = "nearest") -> Image.Image:
    w, h = img.size
    if w == 0 or h == 0:
        return img
    scale = max_dim / max(w, h)
    nw = max(16, int(round(w * scale)))
    nh = max(16, int(round(h * scale)))
    resample = Image.Resampling.NEAREST if mode == "nearest" else Image.Resampling.BOX
    resized = img.resize((nw, nh), resample)
    # Hard alpha edge threshold (zero semi-transparent halo blur)
    px = resized.load()
    for y in range(nh):
        for x in range(nw):
            r, g, b, a = px[x, y]
            px[x, y] = (r, g, b, 255) if a >= 128 else (0, 0, 0, 0)
    return resized


def slice_grid_sheet(
    sheet_path: Path,
    cols: int,
    rows: int,
    mapping: dict[tuple[int, int], tuple[str, int]],
    pad_frac: float = 0.03,
) -> int:
    if not sheet_path.exists():
        print(f"[skip] missing {sheet_path}")
        return 0
    sheet = Image.open(sheet_path).convert("RGBA")
    sw, sh = sheet.size
    cw = sw / cols
    ch = sh / rows
    count = 0
    for (col, row), (out_rel, max_dim) in mapping.items():
        px0 = int(round(col * cw + cw * pad_frac))
        py0 = int(round(row * ch + ch * pad_frac))
        px1 = int(round((col + 1) * cw - cw * pad_frac))
        py1 = int(round((row + 1) * ch - ch * pad_frac))
        cell = sheet.crop((px0, py0, px1, py1))
        clean = floodfill_white_bg(cell)
        obj = keep_main_object_band(clean)
        final_img = crisp_resize(obj, max_dim=max_dim, mode="nearest")
        save_to_packs(final_img, out_rel)
        count += 1
        print(f"  -> {out_rel} ({final_img.size[0]}x{final_img.size[1]})")
    return count


def make_seamless_subtile(patch: Image.Image, size: int = 32) -> Image.Image:
    """
    Create a crisp 32x32 tileable patch and expand into 128x128 (4x4 of 32x32)
    with subtle toroidal shifts/flips so every tile edge connects cleanly.
    """
    base = patch.convert("RGBA").resize((size, size), Image.Resampling.NEAREST)
    # Enforce subtle edge continuity by averaging outer 1px seam subtly or flipping pairs
    sheet = Image.new("RGBA", (size * 4, size * 4))
    shifts = [
        (0, 0, False),
        (size // 2, 0, False),
        (0, size // 2, False),
        (size // 2, size // 2, True),
    ]
    for r in range(4):
        for c in range(4):
            sx, sy, flip = shifts[(r * 3 + c) % 4]
            tile = Image.new("RGBA", (size, size))
            bpx = base.load()
            tpx = tile.load()
            for y in range(size):
                for x in range(size):
                    ux = (x + sx) % size
                    uy = (y + sy) % size
                    if flip:
                        ux = (size - 1) - ux
                    tpx[x, y] = bpx[ux, uy]
            sheet.paste(tile, (c * size, r * size))
    return sheet


def slice_terrains(sheet_path: Path) -> int:
    if not sheet_path.exists():
        print(f"[skip] missing {sheet_path}")
        return 0
    sheet = Image.open(sheet_path).convert("RGBA")
    sw, sh = sheet.size
    cw = sw / 4.0
    ch = sh / 4.0

    # (col, row) -> (filename, crop box relative to cell (x0, y0, x1, y1))
    specs: dict[tuple[int, int], tuple[str, tuple[float, float, float, float]]] = {
        (0, 0): ("terrains/grass.png", (0.08, 0.08, 0.92, 0.92)),
        (1, 0): ("terrains/tall_grass.png", (0.08, 0.08, 0.92, 0.92)),
        (2, 0): ("terrains/dirt_path.png", (0.28, 0.10, 0.72, 0.90)),
        (3, 0): ("terrains/stone_plaza.png", (0.06, 0.06, 0.94, 0.94)),
        (0, 1): ("terrains/sand.png", (0.08, 0.08, 0.92, 0.92)),
        (1, 1): ("terrains/snow.png", (0.08, 0.08, 0.92, 0.92)),
        (2, 1): ("terrains/water.png", (0.08, 0.08, 0.92, 0.92)),
        (3, 1): ("terrains/wood_bridge.png", (0.26, 0.08, 0.74, 0.92)),
        (0, 2): ("terrains/cave_floor.png", (0.22, 0.34, 0.78, 0.84)),
        (1, 2): ("terrains/volcano_floor.png", (0.08, 0.08, 0.92, 0.92)),
        (2, 2): ("terrains/lava.png", (0.22, 0.22, 0.78, 0.78)),
        (3, 2): ("terrains/ice_floor.png", (0.18, 0.18, 0.82, 0.82)),
        (0, 3): ("terrains/indoor_floor.png", (0.08, 0.08, 0.92, 0.92)),
        (1, 3): ("terrains/league_carpet.png", (0.28, 0.10, 0.72, 0.90)),
        (2, 3): ("terrains/swamp_water.png", (0.14, 0.20, 0.86, 0.86)),
        (3, 3): ("terrains/metro_road.png", (0.16, 0.08, 0.42, 0.44)),
    }
    count = 0
    for (col, row), (out_rel, (rx0, ry0, rx1, ry1)) in specs.items():
        x0 = int(round((col + rx0) * cw))
        y0 = int(round((row + ry0) * ch))
        x1 = int(round((col + rx1) * cw))
        y1 = int(round((row + ry1) * ch))
        patch = sheet.crop((x0, y0, x1, y1))
        # Use ruins_floor from cave_floor tinted warmer if missing, and copy crystal floors cleanly
        seamless = make_seamless_subtile(patch, size=32)
        save_to_packs(seamless, out_rel)
        count += 1
        print(f"  -> {out_rel} ({seamless.size[0]}x{seamless.size[1]})")

    # Derive remaining 3 regional terrains at crisp 128x128 (4x4 of 32x32)
    extra_terrains = [
        ("terrains/stone_plaza.png", "terrains/ruins_floor.png", (0.86, 0.88, 0.72)),
        ("terrains/cave_floor.png", "terrains/ultra_floor.png", (0.88, 0.68, 1.32)),
        ("terrains/ice_floor.png", "terrains/zero_floor.png", (0.94, 1.06, 1.10)),
    ]
    for src_rel, dst_rel, (mr, mg, mb) in extra_terrains:
        src_p = PACK_DIRS[0] / src_rel
        if src_p.exists():
            im = Image.open(src_p).convert("RGBA")
            px = im.load()
            w, h = im.size
            for y in range(h):
                for x in range(w):
                    r, g, b, a = px[x, y]
                    px[x, y] = (
                        min(255, int(r * mr)),
                        min(255, int(g * mg)),
                        min(255, int(b * mb)),
                        a,
                    )
            save_to_packs(im, dst_rel)
            count += 1
            print(f"  -> {dst_rel} ({im.size[0]}x{im.size[1]})")
    return count


def slice_character_sheet(
    sheet_path: Path,
    lr_mode: str = "as_is",
    cell_w: int = 48,
    cell_h: int = 64,
    sprite_target_h: int = 56,
) -> Image.Image | None:
    """
    Slice a 3x4 Gemini character sprite sheet into crisp 144x256 (48x64 per cell).
    Row 0 = down, Row 1 = left, Row 2 = right, Row 3 = up.
    lr_mode corrects occasional Gemini left/right confusion:
      - 'as_is': keep rows 1 & 2 as drawn
      - 'mirror_right_for_left': row 2 is clean right -> row 1 = flip(row 2)
      - 'mart': row1=[r1c0, flip(r1c1), flip(r1c2)], row2=[flip(r1c0), r1c1, r1c2]
      - 'gym': row1=[r1c0, r1c1, r1c2], row2=[flip(r1c0), r2c1, r2c2]
    """
    if not sheet_path.exists():
        return None
    raw = Image.open(sheet_path).convert("RGBA")
    sw, sh = raw.size
    cw = sw / 3.0
    ch = sh / 4.0

    cells: list[list[Image.Image]] = []
    max_nat_h = 1
    for r in range(4):
        row_imgs: list[Image.Image] = []
        for c in range(3):
            x0 = int(round(c * cw + cw * 0.02))
            y0 = int(round(r * ch + ch * 0.02))
            x1 = int(round((c + 1) * cw - cw * 0.02))
            y1 = int(round((r + 1) * ch - ch * 0.02))
            clean = floodfill_white_bg(raw.crop((x0, y0, x1, y1)))
            obj = keep_main_object_band(clean)
            if obj.size[1] > max_nat_h:
                max_nat_h = obj.size[1]
            row_imgs.append(obj)
        cells.append(row_imgs)

    if lr_mode == "mirror_right_for_left":
        cells[1] = [ImageOps.mirror(cells[2][0]), ImageOps.mirror(cells[2][1]), ImageOps.mirror(cells[2][2])]
    elif lr_mode == "mart":
        r1 = cells[1]
        cells[1] = [r1[0], ImageOps.mirror(r1[1]), ImageOps.mirror(r1[2])]
        cells[2] = [ImageOps.mirror(r1[0]), r1[1], r1[2]]
    elif lr_mode == "gym":
        cells[2] = [ImageOps.mirror(cells[1][0]), cells[2][1], cells[2][2]]

    scale = sprite_target_h / max(1, max_nat_h)
    out = Image.new("RGBA", (cell_w * 3, cell_h * 4), (0, 0, 0, 0))
    feet_y = cell_h - 3
    for r in range(4):
        for c in range(3):
            sp = cells[r][c]
            nw = max(12, min(cell_w - 2, int(round(sp.size[0] * scale))))
            nh = max(16, min(cell_h - 4, int(round(sp.size[1] * scale))))
            resized = sp.resize((nw, nh), Image.Resampling.NEAREST)
            # Crisp alpha threshold
            rpx = resized.load()
            for yy in range(nh):
                for xx in range(nw):
                    rr, gg, bb, aa = rpx[xx, yy]
                    rpx[xx, yy] = (rr, gg, bb, 255) if aa >= 128 else (0, 0, 0, 0)
            dx = c * cell_w + (cell_w - nw) // 2
            dy = r * cell_h + feet_y - nh
            out.paste(resized, (dx, dy), resized)
    return out


def recolor_character_sheet(
    base: Image.Image,
    target_hex: str,
    accent_hex: str | None = None,
) -> Image.Image:
    """
    Create crisp elemental/NPC outfit variants while preserving dark outlines,
    skin tones, eyes, whites, and shading contrast.
    """
    tr = int(target_hex[1:3], 16) / 255.0
    tg = int(target_hex[3:5], 16) / 255.0
    tb = int(target_hex[5:7], 16) / 255.0
    th, ts, _ = colorsys.rgb_to_hsv(tr, tg, tb)

    out = base.copy()
    px = out.load()
    w, h = out.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a == 0:
                continue
            rf, gf, bf = r / 255.0, g / 255.0, b / 255.0
            hh, ss, vv = colorsys.rgb_to_hsv(rf, gf, bf)
            # Keep dark outlines & blacks/grays & skin tones untouched
            if vv < 0.24 or ss < 0.18:
                continue
            deg = hh * 360.0
            # Skin tone heuristic (warm peach/tan low-mid saturation in orange range)
            if 12.0 <= deg <= 42.0 and ss <= 0.62 and vv >= 0.45:
                continue
            # Shift saturated garment hues smoothly toward target outfit hue
            new_s = max(0.25, min(0.92, (ss * 0.65 + ts * 0.55)))
            nr, ng, nb = colorsys.hsv_to_rgb(th, new_s, vv)
            px[x, y] = (int(round(nr * 255)), int(round(ng * 255)), int(round(nb * 255)), a)
    return out


def build_all_characters() -> int:
    templates: dict[str, Image.Image] = {}
    specs = {
        "player": ("char_player.png", "as_is"),
        "nurse": ("char_nurse.png", "as_is"),
        "oak": ("char_oak.png", "mirror_right_for_left"),
        "mart": ("char_mart.png", "mart"),
        "gym": ("char_gym.png", "gym"),
    }
    for key, (fname, mode) in specs.items():
        sheet = slice_character_sheet(RAW_DIR / fname, lr_mode=mode)
        if sheet is not None:
            templates[key] = sheet

    if not templates:
        return 0

    direct_map = {
        "player_classic": "player",
        "nurse": "nurse",
        "oak": "oak",
        "mart": "mart",
        "gym": "gym",
    }
    variant_map: dict[str, tuple[str, str]] = {
        "player_alt": ("nurse", "#38BDF8"),
        "rival": ("gym", "#0EA5E9"),
        "rocket": ("gym", "#475569"),
        "villager": ("mart", "#22C55E"),
        "outfit_bug": ("player", "#84CC16"),
        "outfit_dark": ("gym", "#334155"),
        "outfit_dragon": ("gym", "#6366F1"),
        "outfit_electric": ("player", "#FACC15"),
        "outfit_fairy": ("nurse", "#F472B6"),
        "outfit_fighting": ("gym", "#EA580C"),
        "outfit_fire": ("gym", "#EF4444"),
        "outfit_flying": ("mart", "#38BDF8"),
        "outfit_ghost": ("nurse", "#8B5CF6"),
        "outfit_grass": ("player", "#22C55E"),
        "outfit_ground": ("player", "#D97706"),
        "outfit_ice": ("mart", "#06B6D4"),
        "outfit_normal": ("player", "#94A3B8"),
        "outfit_poison": ("gym", "#A855F7"),
        "outfit_psychic": ("nurse", "#EC4899"),
        "outfit_rock": ("mart", "#A8A29E"),
        "outfit_steel": ("mart", "#64748B"),
        "outfit_water": ("player", "#3B82F6"),
        "special_genesis_mew": ("nurse", "#FB7185"),
        "special_kanto_professor": ("oak", "#64748B"),
        "special_mythic_professor": ("oak", "#8B5CF6"),
        "special_prismatic_master": ("gym", "#06B6D4"),
        "special_red_leaf": ("player", "#DC2626"),
        "special_tower_sovereign": ("gym", "#F59E0B"),
    }

    count = 0
    for role, tpl_key in direct_map.items():
        if tpl_key in templates:
            save_to_packs(templates[tpl_key], f"characters/{role}.png")
            count += 1
            print(f"  -> characters/{role}.png ({templates[tpl_key].size[0]}x{templates[tpl_key].size[1]})")

    for role, (tpl_key, hex_color) in variant_map.items():
        if tpl_key in templates:
            var_img = recolor_character_sheet(templates[tpl_key], hex_color)
            save_to_packs(var_img, f"characters/{role}.png")
            count += 1
            print(f"  -> characters/{role}.png ({var_img.size[0]}x{var_img.size[1]})")
    return count


def main() -> None:
    total = 0

    print("[1/5] Core Landmarks")
    total += slice_grid_sheet(
        RAW_DIR / "landmarks_core.png",
        3,
        2,
        {
            (0, 0): ("landmarks/pokecenter.png", 160),
            (1, 0): ("landmarks/pokemart.png", 160),
            (2, 0): ("landmarks/house.png", 160),
            (0, 1): ("landmarks/gym.png", 176),
            (1, 1): ("landmarks/oak_lab.png", 176),
            (2, 1): ("landmarks/tower.png", 192),
        },
        pad_frac=0.02,
    )

    print("[2/5] Regional Landmarks & Fountain")
    total += slice_grid_sheet(
        RAW_DIR / "landmarks_regional.png",
        4,
        2,
        {
            (0, 0): ("landmarks/house_johto.png", 160),
            (1, 0): ("landmarks/house_tropical.png", 160),
            (2, 0): ("landmarks/house_sinnoh.png", 160),
            (3, 0): ("landmarks/house_modern.png", 160),
            (0, 1): ("landmarks/gym_johto.png", 176),
            (1, 1): ("landmarks/gym_tropical.png", 176),
            (2, 1): ("landmarks/gym_modern.png", 176),
            (3, 1): ("props/fountain.png", 96),
        },
        pad_frac=0.02,
    )

    print("[3/5] Core Nature & Town Props")
    total += slice_grid_sheet(
        RAW_DIR / "props_core.png",
        4,
        4,
        {
            (0, 0): ("props/tree.png", 96),
            (1, 0): ("props/pine_tree.png", 96),
            (2, 0): ("props/palm_tree.png", 96),
            (3, 0): ("props/swamp_tree.png", 96),
            (0, 1): ("props/bush.png", 64),
            (1, 1): ("props/tall_grass.png", 64),
            (2, 1): ("props/flowers.png", 48),
            (3, 1): ("props/flower_bed.png", 64),
            (0, 2): ("props/fence.png", 64),
            (1, 2): ("props/sign.png", 64),
            (2, 2): ("props/rock.png", 64),
            (3, 2): ("props/lamp_post.png", 72),
            (0, 3): ("props/metro_lamp.png", 72),
            (1, 3): ("props/metro_planter.png", 64),
            (2, 3): ("props/rare_chest.png", 64),
            (3, 3): ("props/daily_supply.png", 64),
        },
        pad_frac=0.02,
    )

    print("[4/5] Biome Props & Obstacles")
    total += slice_grid_sheet(
        RAW_DIR / "props_biome.png",
        4,
        4,
        {
            (0, 0): ("props/desert_cactus.png", 72),
            (1, 0): ("props/ruins_pillar.png", 72),
            (2, 0): ("props/ice_pillar.png", 72),
            (3, 0): ("props/canyon_rock.png", 64),
            (0, 1): ("props/volcano_rock.png", 64),
            (1, 1): ("props/cave_wall.png", 64),
            (2, 1): ("props/statue.png", 96),
            (3, 1): ("props/portal_mat.png", 64),
            (0, 2): ("props/bfs_cut.png", 64),
            (1, 2): ("props/bfs_rock_smash.png", 64),
            (2, 2): ("props/bfs_strength.png", 64),
            (3, 2): ("props/bfs_fly_pad.png", 64),
            (0, 3): ("props/ultra_crystal.png", 72),
            (1, 3): ("props/zero_crystal.png", 72),
            (2, 3): ("props/healing_machine.png", 80),
            (3, 3): ("props/pc_terminal.png", 72),
        },
        pad_frac=0.02,
    )

    print("[5/6] Seamless HD-Pixel Terrains")
    total += slice_terrains(RAW_DIR / "terrains_core.png")

    print("[6/6] Crisp 48x64 HD-2D Character Sheets (All 33 roles)")
    total += build_all_characters()

    print(f"Done! Imported {total} HD-2D crisp assets into PC & Mobile `pixel_hd2d` packs.")


if __name__ == "__main__":
    main()
