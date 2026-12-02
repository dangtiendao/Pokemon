#!/usr/bin/env python3
"""
HD-2D Shop & Bag Item Batch Slicer + Retina Sprite Atlas Packer
=================================================================
Slices 4x4 (1:1) and 6x3 (16:9) Gemini Chrome sprite sheets placed in:
  assets/art_inbox/items/<sheet_key>.png

Pipeline per sheet:
  1. Strip Gemini bottom-right sparkle watermark.
  2. Projection-Valley Grid Slicer (+/-16% search around W/cols, H/rows).
  3. Per-cell Border-BFS Flood-Fill white background removal (preserves closed
     interior white regions like Poke Ball, Premier Ball, Whipped Dream).
  4. Bright outer-rim defringe + tight bbox trim + aspect-preserving LANCZOS
     fit inside 96x96 Retina RGBA cell (4px safe padding).
  5. Generates checkerboard visual contact sheet for per-sheet QA.
  6. Packs all items into 1 shared Retina PNG Atlas (16 cols x R rows @ 96px):
       - apps/client-pc/public/assets/items/items_atlas.png
       - apps/client-mobile/public/assets/items/items_atlas.png
       - packages/ui-pixel-kit/src/data/itemIconAtlas.ts

Usage:
  python scripts/import-shop-icons.py [--sheet sheet_01_balls] [--verify]
"""

from __future__ import annotations

import argparse
import collections
import json
import math
from pathlib import Path
from typing import Dict, List, Optional, Sequence, Tuple
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
INBOX_DIR = ROOT / "assets" / "art_inbox" / "items"
SLICED_DIR = INBOX_DIR / "_sliced"
VERIFY_DIR_DEFAULT = Path(
    r"C:\Users\asus\.gemini\antigravity\brain\9ba83e35-544c-4166-b30b-14e15edae799\scratch"
)
ATLAS_TARGETS = [
    ROOT / "apps" / "client-pc" / "public" / "assets" / "items" / "items_atlas.png",
    ROOT / "apps" / "client-mobile" / "public" / "assets" / "items" / "items_atlas.png",
]
TS_ATLAS_OUT = ROOT / "packages" / "ui-pixel-kit" / "src" / "data" / "itemIconAtlas.ts"

CELL_PX = 96
INNER_PAD = 4
ATLAS_COLS = 16

# Ordered row-major (top-left -> bottom-right) mapping for all 12 sheets (202 icons)
SHEET_MANIFESTS: Dict[str, Tuple[int, int, Tuple[str, ...]]] = {
    "sheet_01_balls": (
        4,
        4,
        (
            "poke-ball",
            "great-ball",
            "ultra-ball",
            "master-ball",
            "net-ball",
            "dive-ball",
            "dusk-ball",
            "quick-ball",
            "timer-ball",
            "repeat-ball",
            "nest-ball",
            "luxury-ball",
            "premier-ball",
            "heavy-ball",
            "heal-ball",
            "safari-ball",
        ),
    ),
    "sheet_02_medicine": (
        4,
        4,
        (
            "potion",
            "super-potion",
            "hyper-potion",
            "max-potion",
            "full-restore",
            "antidote",
            "paralyze-heal",
            "burn-heal",
            "ice-heal",
            "awakening",
            "full-heal",
            "revive",
            "max-revive",
            "ether",
            "max-elixir",
            "rare-candy",
        ),
    ),
    "sheet_03_evo_a": (
        4,
        4,
        (
            "fire-stone",
            "water-stone",
            "thunder-stone",
            "leaf-stone",
            "moon-stone",
            "sun-stone",
            "ice-stone",
            "dusk-stone",
            "shiny-stone",
            "dawn-stone",
            "oval-stone",
            "linking-cord",
            "metal-coat",
            "kings-rock",
            "dragon-scale",
            "up-grade",
        ),
    ),
    "sheet_04_evo_b": (
        4,
        4,
        (
            "dubious-disc",
            "protector",
            "electirizer",
            "magmarizer",
            "black-augurite",
            "prism-scale",
            "razor-claw",
            "razor-fang",
            "reaper-cloth",
            "deep-sea-tooth",
            "deep-sea-scale",
            "whipped-dream",
            "sachet",
            "tart-apple",
            "sweet-apple",
            "syrupy-apple",
        ),
    ),
    "sheet_05_evo_c": (
        4,
        4,
        (
            "cracked-pot",
            "chipped-pot",
            "galarica-cuff",
            "galarica-wreath",
            "scroll-of-darkness",
            "scroll-of-waters",
            "peat-block",
            "auspicious-armor",
            "malicious-armor",
            "leaders-crest",
            "gimmighoul-coin-pouch",
            "unremarkable-teacup",
            "masterpiece-teacup",
            "metal-alloy",
            "evolution-catalyst",
            "elemental-core",
        ),
    ),
    "sheet_06_held_a": (
        4,
        4,
        (
            "choice-band",
            "choice-specs",
            "choice-scarf",
            "life-orb",
            "leftovers",
            "focus-sash",
            "assault-vest",
            "eviolite",
            "weakness-policy",
            "rocky-helmet",
            "light-clay",
            "scope-lens",
            "thick-club",
            "light-ball",
            "flame-orb",
            "toxic-orb",
        ),
    ),
    "sheet_07_held_lab_ui": (
        4,
        4,
        (
            "sitrus-berry",
            "lum-berry",
            "expert-belt",
            "ability-capsule",
            "ability-patch",
            "bottle-cap",
            "gold-bottle-cap",
            "nature-mint",
            "tutor-scroll",
            "ui-coin",
            "ui-bp",
            "ui-raid-seal",
            "ui-mart",
            "ui-gts-stall",
            "ui-bag",
            "ui-badge",
        ),
    ),
    "sheet_08_cosmetics": (
        6,
        3,
        (
            "COS-NOR-01",
            "COS-FIR-01",
            "COS-WAT-01",
            "COS-GRA-01",
            "COS-ELE-01",
            "COS-ICE-01",
            "COS-FIG-01",
            "COS-POI-01",
            "COS-GRO-01",
            "COS-FLY-01",
            "COS-PSY-01",
            "COS-BUG-01",
            "COS-ROC-01",
            "COS-GHO-01",
            "COS-DRA-01",
            "COS-DAR-01",
            "COS-STE-01",
            "COS-FAI-01",
        ),
    ),
    "sheet_09_relic_atk": (
        6,
        3,
        (
            "RLC-NOR-01",
            "RLC-FIR-01",
            "RLC-WAT-01",
            "RLC-GRA-01",
            "RLC-ELE-01",
            "RLC-ICE-01",
            "RLC-FIG-01",
            "RLC-POI-01",
            "RLC-GRO-01",
            "RLC-FLY-01",
            "RLC-PSY-01",
            "RLC-BUG-01",
            "RLC-ROC-01",
            "RLC-GHO-01",
            "RLC-DRA-01",
            "RLC-DAR-01",
            "RLC-STE-01",
            "RLC-FAI-01",
        ),
    ),
    "sheet_10_relic_def": (
        6,
        3,
        (
            "RLC-NOR-02",
            "RLC-FIR-02",
            "RLC-WAT-02",
            "RLC-GRA-02",
            "RLC-ELE-02",
            "RLC-ICE-02",
            "RLC-FIG-02",
            "RLC-POI-02",
            "RLC-GRO-02",
            "RLC-FLY-02",
            "RLC-PSY-02",
            "RLC-BUG-02",
            "RLC-ROC-02",
            "RLC-GHO-02",
            "RLC-DRA-02",
            "RLC-DAR-02",
            "RLC-STE-02",
            "RLC-FAI-02",
        ),
    ),
    "sheet_11_tm_types": (
        6,
        3,
        (
            "tm_type_normal",
            "tm_type_fire",
            "tm_type_water",
            "tm_type_grass",
            "tm_type_electric",
            "tm_type_ice",
            "tm_type_fighting",
            "tm_type_poison",
            "tm_type_ground",
            "tm_type_flying",
            "tm_type_psychic",
            "tm_type_bug",
            "tm_type_rock",
            "tm_type_ghost",
            "tm_type_dragon",
            "tm_type_dark",
            "tm_type_steel",
            "tm_type_fairy",
        ),
    ),
    "sheet_12_zcrystals": (
        6,
        3,
        (
            "normalium-z",
            "firium-z",
            "waterium-z",
            "grassium-z",
            "electrium-z",
            "icium-z",
            "fightinium-z",
            "poisonium-z",
            "groundium-z",
            "flyinium-z",
            "psychium-z",
            "buginium-z",
            "rockium-z",
            "ghostium-z",
            "dragonium-z",
            "darkinium-z",
            "steelium-z",
            "fairium-z",
        ),
    ),
}


def is_bg_pixel(r: int, g: int, b: int, a: int, tol: int = 34) -> bool:
    if a < 24:
        return True
    # Pure white / very faint studio neutral grey
    return (255 - r) <= tol and (255 - g) <= tol and (255 - b) <= tol and (max(r, g, b) - min(r, g, b)) <= 22


def strip_corner_watermark(img: Image.Image) -> Image.Image:
    im = img.convert("RGBA")
    w, h = im.size
    px = im.load()
    # Gemini watermark sits in the extreme bottom-right ~6% corner
    x0 = int(w * 0.92)
    y0 = int(h * 0.91)
    for y in range(y0, h):
        for x in range(x0, w):
            r, g, b, a = px[x, y]
            if min(r, g, b) >= 145 and (max(r, g, b) - min(r, g, b)) <= 26:
                px[x, y] = (255, 255, 255, 255)
    return im


def find_valley_splits(img: Image.Image, cols: int, rows: int) -> Tuple[List[int], List[int]]:
    w, h = img.size
    px = img.load()

    def col_ink(x: int) -> float:
        ink = 0
        for y in range(0, h, 2):
            r, g, b, a = px[x, y]
            if not is_bg_pixel(r, g, b, a, tol=30):
                ink += 1
        return float(ink)

    def row_ink(y: int) -> float:
        ink = 0
        for x in range(0, w, 2):
            r, g, b, a = px[x, y]
            if not is_bg_pixel(r, g, b, a, tol=30):
                ink += 1
        return float(ink)

    col_scores = [col_ink(x) for x in range(w)]
    row_scores = [row_ink(y) for y in range(h)]

    # Trim outer sheet whitespace margins first so Gemini vertical/horizontal padding never skews grid dividers
    nz_cols = [x for x, s in enumerate(col_scores) if s > 0]
    nz_rows = [y for y, s in enumerate(row_scores) if s > 0]
    bx0 = max(0, (nz_cols[0] - 8) if nz_cols else 0)
    bx1 = min(w, (nz_cols[-1] + 9) if nz_cols else w)
    by0 = max(0, (nz_rows[0] - 8) if nz_rows else 0)
    by1 = min(h, (nz_rows[-1] + 9) if nz_rows else h)
    bw = max(cols * 24, bx1 - bx0)
    bh = max(rows * 24, by1 - by0)

    x_cuts = [bx0]
    margin_x = max(10, int(bw * 0.20 / cols))
    for j in range(1, cols):
        ideal = bx0 + int(round(j * bw / cols))
        lo = max(x_cuts[-1] + 20, ideal - margin_x)
        hi = min(bx1 - 20, ideal + margin_x)
        best_x = min(range(lo, hi + 1), key=lambda x: (col_scores[x], abs(x - ideal)))
        x_cuts.append(best_x)
    x_cuts.append(bx1)

    y_cuts = [by0]
    margin_y = max(10, int(bh * 0.20 / rows))
    for i in range(1, rows):
        ideal = by0 + int(round(i * bh / rows))
        lo = max(y_cuts[-1] + 20, ideal - margin_y)
        hi = min(by1 - 20, ideal + margin_y)
        best_y = min(range(lo, hi + 1), key=lambda y: (row_scores[y], abs(y - ideal)))
        y_cuts.append(best_y)
    y_cuts.append(by1)

    return x_cuts, y_cuts


def process_cell_to_96(cell: Image.Image, item_id: str = "") -> Image.Image:
    """
    Border-only BFS flood-fill from cell edges so closed white surfaces inside
    items (e.g., Poke Ball, Premier Ball, Whipped Dream) remain 100% opaque.
    """
    CLEAR_INNER_WHITE_ITEMS = {
        "linking-cord",
        "cracked-pot",
        "galarica-wreath",
        "choice-band",
        "focus-sash",
        "expert-belt",
        "ui-mart",
        "COS-FIG-01",
        "COS-GRA-01",
        "COS-GHO-01",
    }
    AURA_TRIM_ITEMS = {"life-orb", "elemental-core"}

    im = cell.convert("RGBA")
    w, h = im.size
    px = im.load()
    border_tol = 68 if item_id in AURA_TRIM_ITEMS else 38

    # Clear 2px edge artifacts from neighbor bleed if faint
    q: collections.deque[tuple[int, int]] = collections.deque()
    vis = [[False] * w for _ in range(h)]

    for x in range(w):
        for y in (0, h - 1):
            if is_bg_pixel(*px[x, y], tol=border_tol):
                q.append((x, y))
                vis[y][x] = True
    for y in range(h):
        for x in (0, w - 1):
            if not vis[y][x] and is_bg_pixel(*px[x, y], tol=border_tol):
                q.append((x, y))
                vis[y][x] = True

    while q:
        x, y = q.popleft()
        px[x, y] = (0, 0, 0, 0)
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= nx < w and 0 <= ny < h and not vis[ny][nx]:
                if is_bg_pixel(*px[nx, ny], tol=border_tol):
                    vis[ny][nx] = True
                    q.append((nx, ny))

    if item_id in CLEAR_INNER_WHITE_ITEMS:
        for y in range(h):
            for x in range(w):
                r, g, b, a = px[x, y]
                if a > 0 and min(r, g, b) >= 242 and (max(r, g, b) - min(r, g, b)) <= 12:
                    px[x, y] = (0, 0, 0, 0)

    # Defringe 1px bright anti-aliased edge pixels touching transparency
    to_soften: List[Tuple[int, int, Tuple[int, int, int, int]]] = []
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a == 0:
                continue
            lo = min(r, g, b)
            hi = max(r, g, b)
            if lo >= 195 and (hi - lo) <= 24:
                touches_alpha = False
                for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                    if not (0 <= nx < w and 0 <= ny < h) or px[nx, ny][3] == 0:
                        touches_alpha = True
                        break
                if touches_alpha:
                    to_soften.append((x, y, (0, 0, 0, 0)))
    for x, y, val in to_soften:
        px[x, y] = val

    # Drop tiny disconnected neighbor fragments clipped along cell borders
    comp_vis = [[False] * w for _ in range(h)]
    components: List[Tuple[int, int, int, int, int, List[Tuple[int, int]]]] = []
    for y in range(h):
        for x in range(w):
            if px[x, y][3] == 0 or comp_vis[y][x]:
                continue
            cq: collections.deque[tuple[int, int]] = collections.deque([(x, y)])
            comp_vis[y][x] = True
            pts: List[Tuple[int, int]] = []
            x0, y0, x1, y1 = x, y, x, y
            while cq:
                cx, cy = cq.popleft()
                pts.append((cx, cy))
                if cx < x0: x0 = cx
                if cx > x1: x1 = cx
                if cy < y0: y0 = cy
                if cy > y1: y1 = cy
                for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
                    if 0 <= nx < w and 0 <= ny < h and not comp_vis[ny][nx] and px[nx, ny][3] > 0:
                        comp_vis[ny][nx] = True
                        cq.append((nx, ny))
            components.append((len(pts), x0, y0, x1, y1, pts))
    if len(components) > 1:
        main_size = max(c[0] for c in components)
        for sz, x0, y0, x1, y1, pts in components:
            touches_edge = (x0 <= 2 or y0 <= 2 or x1 >= w - 3 or y1 >= h - 3)
            if touches_edge and sz < main_size * 0.12:
                for cx, cy in pts:
                    px[cx, cy] = (0, 0, 0, 0)

    bbox = im.getbbox()
    out = Image.new("RGBA", (CELL_PX, CELL_PX), (0, 0, 0, 0))
    if not bbox:
        return out
    cropped = im.crop(bbox)
    cw, ch = cropped.size
    max_inner = CELL_PX - INNER_PAD * 2
    scale = min(max_inner / max(1, cw), max_inner / max(1, ch))
    nw = max(8, int(round(cw * scale)))
    nh = max(8, int(round(ch * scale)))
    resized = cropped.resize((nw, nh), Image.Resampling.LANCZOS)
    ox = (CELL_PX - nw) // 2
    oy = (CELL_PX - nh) // 2
    out.paste(resized, (ox, oy), resized)
    return out


def build_contact_sheet(
    sheet_name: str,
    cols: int,
    rows: int,
    item_ids: Sequence[str],
    cells: Sequence[Image.Image],
    verify_dir: Path,
) -> Path:
    tile = 128
    header_h = 28
    canvas = Image.new("RGBA", (cols * tile, rows * (tile + 18) + header_h), (24, 30, 46, 255))
    draw = ImageDraw.Draw(canvas)
    draw.text((8, 6), f"VERIFY: {sheet_name} ({cols}x{rows} = {len(item_ids)} items)", fill=(241, 245, 249, 255))

    for idx, (item_id, cell_img) in enumerate(zip(item_ids, cells)):
        r = idx // cols
        c = idx % cols
        ox = c * tile
        oy = header_h + r * (tile + 18)
        # Checkerboard background so white halo / missing pixels are instantly obvious
        for cy in range(0, tile, 16):
            for cx in range(0, tile, 16):
                col_bg = (52, 62, 82, 255) if ((cx // 16 + cy // 16) % 2 == 0) else (38, 46, 64, 255)
                draw.rectangle([ox + cx, oy + cy, ox + cx + 15, oy + cy + 15], fill=col_bg)
        scaled = cell_img.resize((CELL_PX, CELL_PX), Image.Resampling.NEAREST)
        canvas.paste(scaled, (ox + (tile - CELL_PX) // 2, oy + (tile - CELL_PX) // 2), scaled)
        draw.rectangle([ox, oy, ox + tile - 1, oy + tile - 1], outline=(100, 116, 139, 255), width=1)
        draw.text((ox + 4, oy + tile + 2), item_id[:19], fill=(226, 232, 240, 255))

    verify_dir.mkdir(parents=True, exist_ok=True)
    out_path = verify_dir / f"verify_{sheet_name}.png"
    canvas.save(out_path, format="PNG")
    return out_path


def slice_sheet(sheet_name: str, verify_dir: Path) -> List[Tuple[str, Image.Image]]:
    src = INBOX_DIR / f"{sheet_name}.png"
    if not src.is_file():
        raise FileNotFoundError(f"Missing raw sheet: {src}")
    cols, rows, item_ids = SHEET_MANIFESTS[sheet_name]
    raw = Image.open(src)
    cleaned = strip_corner_watermark(raw)
    x_cuts, y_cuts = find_valley_splits(cleaned, cols, rows)

    SLICED_DIR.mkdir(parents=True, exist_ok=True)
    results: List[Tuple[str, Image.Image]] = []
    for idx, item_id in enumerate(item_ids):
        r = idx // cols
        c = idx % cols
        cell_crop = cleaned.crop((x_cuts[c], y_cuts[r], x_cuts[c + 1], y_cuts[r + 1]))
        icon_96 = process_cell_to_96(cell_crop, item_id)
        icon_96.save(SLICED_DIR / f"{item_id}.png", format="PNG", optimize=True)
        results.append((item_id, icon_96))

    verify_path = build_contact_sheet(
        sheet_name,
        cols,
        rows,
        item_ids,
        [img for _, img in results],
        verify_dir,
    )
    print(f"[OK] Sliced {sheet_name} -> {len(results)} icons | Contact sheet: {verify_path}")
    return results


def pack_atlas() -> int:
    ordered_ids: List[str] = []
    for _, (_, _, item_ids) in SHEET_MANIFESTS.items():
        ordered_ids.extend(item_ids)

    present: List[Tuple[str, Image.Image]] = []
    for item_id in ordered_ids:
        p = SLICED_DIR / f"{item_id}.png"
        if p.is_file():
            present.append((item_id, Image.open(p).convert("RGBA")))

    if not present:
        print("[WARN] No sliced item PNGs found yet.")
        return 0

    atlas_rows = max(1, math.ceil(len(present) / ATLAS_COLS))
    atlas = Image.new("RGBA", (ATLAS_COLS * CELL_PX, atlas_rows * CELL_PX), (0, 0, 0, 0))
    coords: Dict[str, Tuple[int, int]] = {}

    for idx, (item_id, cell_img) in enumerate(present):
        c = idx % ATLAS_COLS
        r = idx // ATLAS_COLS
        atlas.paste(cell_img, (c * CELL_PX, r * CELL_PX), cell_img)
        coords[item_id] = (c, r)

    for target in ATLAS_TARGETS:
        target.parent.mkdir(parents=True, exist_ok=True)
        atlas.save(target, format="PNG", optimize=True)
        print(f"[ATLAS] Saved {target} ({atlas.size[0]}x{atlas.size[1]}, {target.stat().st_size // 1024} KB)")

    lines = [
        "// Auto-generated by scripts/import-shop-icons.py — do not edit manually.",
        f"export const ITEM_ATLAS_COLS = {ATLAS_COLS} as const;",
        f"export const ITEM_ATLAS_ROWS = {atlas_rows} as const;",
        f"export const ITEM_ATLAS_CELL = {CELL_PX} as const;",
        "",
        "export const ITEM_ATLAS_COORDS: Readonly<Record<string, readonly [number, number]>> = {",
    ]
    for item_id, (c, r) in coords.items():
        lines.append(f"  {json.dumps(item_id)}: [{c}, {r}],")
    lines.append("};")
    lines.append("")
    TS_ATLAS_OUT.parent.mkdir(parents=True, exist_ok=True)
    TS_ATLAS_OUT.write_text("\n".join(lines), encoding="utf-8")
    print(f"[TS] Wrote {TS_ATLAS_OUT} ({len(coords)} entries)")
    return len(coords)


def verify_shop_coverage() -> int:
    """Ensure 100% of SHOP_CATALOG entries are mapped across the 12 sheets (plus UI badges)."""
    outfits_path = ROOT / "packages" / "game-data" / "src" / "generated" / "outfits_relics.json"
    tms_path = ROOT / "packages" / "game-data" / "src" / "generated" / "tms_tutors_bfs.json"
    shop = json.loads(outfits_path.read_text(encoding="utf-8"))["shop_catalog"]
    tms = {t["code"]: t["type"] for t in json.loads(tms_path.read_text(encoding="utf-8"))["tms"]}

    all_mapped = set()
    for _, (_, _, ids) in SHEET_MANIFESTS.items():
        all_mapped.update(ids)

    missing: List[str] = []
    for entry in shop:
        iid = entry["item_id"]
        if entry["category"] == "tm":
            tm_type = tms.get(iid, "normal")
            key = f"tm_type_{tm_type.lower()}"
        else:
            key = iid
        if key not in all_mapped:
            missing.append(f"{iid} (expected atlas key: {key})")

    if missing:
        print(f"[ERROR] Missing {len(missing)} SHOP_CATALOG items:", missing)
        return 1

    print(
        f"[VERIFY] 100% coverage OK: {len(shop)}/{len(shop)} SHOP_CATALOG items + 18 TM types + 7 UI icons = {len(all_mapped)} total unique keys."
    )
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Slice Gemini shop sheets and build Retina Sprite Atlas.")
    parser.add_argument("--sheet", help="Process only one sheet (e.g. sheet_01_balls)")
    parser.add_argument("--verify", action="store_true", help="Verify 100% SHOP_CATALOG coverage")
    parser.add_argument("--verify-dir", type=Path, default=VERIFY_DIR_DEFAULT)
    args = parser.parse_args()

    if args.verify:
        rc = verify_shop_coverage()
        if rc != 0:
            return rc

    if args.sheet:
        if args.sheet not in SHEET_MANIFESTS:
            print(f"[ERROR] Unknown sheet '{args.sheet}'. Valid: {list(SHEET_MANIFESTS)}")
            return 1
        slice_sheet(args.sheet, args.verify_dir)
    else:
        for sheet_name in SHEET_MANIFESTS:
            if (INBOX_DIR / f"{sheet_name}.png").is_file():
                slice_sheet(sheet_name, args.verify_dir)
            else:
                print(f"[SKIP] Missing {INBOX_DIR / (sheet_name + '.png')}")

    pack_atlas()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
