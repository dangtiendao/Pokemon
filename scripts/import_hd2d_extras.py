"""Process HD-2D props, directional walk sheets, and unified 4x3 (504x864) character sheets (pure Pillow)."""

from __future__ import annotations

import json
import os
import time
from collections import deque
from pathlib import Path
from typing import Dict, List, Tuple

from PIL import Image, ImageEnhance

ROOT = Path(__file__).resolve().parent.parent
INBOX = ROOT / "assets" / "art_inbox"
PACKS = [
    ROOT / "apps" / "client-pc" / "public" / "assets" / "packs" / "default",
    ROOT / "apps" / "client-mobile" / "public" / "assets" / "packs" / "default",
]

# Canonical HD sprite cell dimensions (7:9 aspect, 2x of legacy 84x108 base cell)
CANONICAL_CELL_W = 168
CANONICAL_CELL_H = 216
GRID_COLS = 3
GRID_ROWS = 4
GRID_DIRS = ("down", "left", "right", "up")

# Roles whose middle pose in legacy 3-pose sheets faces RIGHT instead of LEFT
SIDE_FACES_RIGHT = {"rival"}

# Explicit (row_idx, col_idx) cells inside 4x3 *_grid_sheet.png that need horizontal flip to face row's canonical direction
MANUAL_CELL_FLIPS: Dict[str, set[Tuple[int, int]]] = {
    "outfit_dragon": {(1, 1), (1, 2)},
    "outfit_dark": {(1, 1), (1, 2), (2, 0)},
    "outfit_steel": {(1, 1), (1, 2)},
    "outfit_fairy": {(1, 1), (1, 2)},
    "oak": {(1, 2), (2, 0)},
    "nurse": {(1, 2), (2, 0)},
    "mart": {(1, 2), (2, 0)},
    "rival": {(1, 2), (2, 0)},
    "rocket": {(1, 2), (2, 0)},
    "gym": {(1, 2), (2, 0)},
    "villager": {(1, 2), (2, 0)},
}


def remove_bg_bfs(
    img: Image.Image,
    white_thresh: int = 232,
    chroma_max: int = 20,
    clear_inner_pure_white: bool = True,
) -> Image.Image:
    """Remove outer near-white background via BFS + optional enclosed pure-white gaps."""
    out = img.convert("RGBA")
    w, h = out.size
    px = out.load()

    def is_bg_cand(r: int, g: int, b: int) -> bool:
        mn = min(r, g, b)
        mx = max(r, g, b)
        return mn >= white_thresh and (mx - mn) <= chroma_max

    bg = [[False] * w for _ in range(h)]
    q: deque[Tuple[int, int]] = deque()

    for x in range(w):
        for y in (0, h - 1):
            r, g, b, _ = px[x, y]
            if not bg[y][x] and is_bg_cand(r, g, b):
                bg[y][x] = True
                q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            r, g, b, _ = px[x, y]
            if not bg[y][x] and is_bg_cand(r, g, b):
                bg[y][x] = True
                q.append((x, y))

    while q:
        cx, cy = q.popleft()
        for nx, ny in ((cx - 1, cy), (cx + 1, cy), (cx, cy - 1), (cx, cy + 1)):
            if 0 <= nx < w and 0 <= ny < h and not bg[ny][nx]:
                r, g, b, _ = px[nx, ny]
                if is_bg_cand(r, g, b):
                    bg[ny][nx] = True
                    q.append((nx, ny))

    if clear_inner_pure_white:
        visited = [[False] * w for _ in range(h)]
        for y in range(h):
            for x in range(w):
                if bg[y][x] or visited[y][x]:
                    continue
                r, g, b, _ = px[x, y]
                mn, mx = min(r, g, b), max(r, g, b)
                if mn < 249 or (mx - mn) > 5:
                    continue
                comp: List[Tuple[int, int]] = []
                cq: deque[Tuple[int, int]] = deque([(x, y)])
                visited[y][x] = True
                dark_edges = 0
                while cq:
                    cx, cy = cq.popleft()
                    comp.append((cx, cy))
                    for nx, ny in ((cx - 1, cy), (cx + 1, cy), (cx, cy - 1), (cx, cy + 1)):
                        if 0 <= nx < w and 0 <= ny < h:
                            if not bg[ny][nx] and not visited[ny][nx]:
                                nr, ng, nb, _ = px[nx, ny]
                                nmn, nmx = min(nr, ng, nb), max(nr, ng, nb)
                                if nmn >= 249 and (nmx - nmn) <= 5:
                                    visited[ny][nx] = True
                                    cq.append((nx, ny))
                                elif nmn < 115:
                                    dark_edges += 1
                min_comp = 4 if y >= int(h * 0.55) else 12
                if len(comp) >= min_comp and dark_edges >= 4:
                    for gx, gy in comp:
                        bg[gy][gx] = True

    for y in range(h):
        for x in range(w):
            if bg[y][x]:
                r, g, b, _ = px[x, y]
                px[x, y] = (r, g, b, 0)
                continue
            adj = False
            for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
                if nx < 0 or nx >= w or ny < 0 or ny >= h or bg[ny][nx]:
                    adj = True
                    break
            if adj:
                r, g, b, a = px[x, y]
                mn, mx = min(r, g, b), max(r, g, b)
                if mn >= 210 and (mx - mn) <= 24:
                    lum = (r + g + b) / 3.0
                    scale = max(0.0, min(1.0, (250.0 - lum) / 48.0))
                    px[x, y] = (r, g, b, int(a * scale))
    return out


def bleed_transparent_rgb(img: Image.Image, passes: int = 2) -> Image.Image:
    """Propagate nearby opaque RGB colors into adjacent alpha=0 pixels to prevent white halos on downscale."""
    out = img.convert("RGBA")
    w, h = out.size
    for _ in range(passes):
        src = out.load()
        nxt = out.copy()
        dst = nxt.load()
        changed = False
        for y in range(h):
            for x in range(w):
                if src[x, y][3] > 0:
                    continue
                sum_r = sum_g = sum_b = cnt = 0
                for dy in (-1, 0, 1):
                    for dx in (-1, 0, 1):
                        if dx == 0 and dy == 0:
                            continue
                        nx, ny = x + dx, y + dy
                        if 0 <= nx < w and 0 <= ny < h:
                            r, g, b, a = src[nx, ny]
                            if a >= 40:
                                sum_r += r
                                sum_g += g
                                sum_b += b
                                cnt += 1
                if cnt > 0:
                    dst[x, y] = (sum_r // cnt, sum_g // cnt, sum_b // cnt, 0)
                    changed = True
        out = nxt
        if not changed:
            break
    return out


def stepped_lanczos_resize(img: Image.Image, target_w: int, target_h: int) -> Image.Image:
    """Stepped downsampling (<=0.62x per hop) followed by mild RGB-only ink sharpen."""
    cur = bleed_transparent_rgb(img, passes=2) if (img.width > target_w or img.height > target_h) else img.convert("RGBA")
    while cur.width * 0.60 > target_w and cur.height * 0.60 > target_h:
        nw = max(target_w, int(round(cur.width * 0.62)))
        nh = max(target_h, int(round(cur.height * 0.62)))
        cur = cur.resize((nw, nh), Image.Resampling.LANCZOS)

    downscaled = (cur.width > target_w or cur.height > target_h)
    cur = cur.resize((target_w, target_h), Image.Resampling.LANCZOS)

    if downscaled:
        r, g, b, a = cur.split()
        rgb = Image.merge("RGB", (r, g, b))
        rgb = ImageEnhance.Sharpness(rgb).enhance(1.18)
        r2, g2, b2 = rgb.split()
        cur = Image.merge("RGBA", (r2, g2, b2, a))
    return cur


def crop_opaque(img: Image.Image, alpha_min: int = 10) -> Image.Image:
    w, h = img.size
    px = img.load()
    min_x, min_y, max_x, max_y = w, h, -1, -1
    for y in range(h):
        for x in range(w):
            if px[x, y][3] > alpha_min:
                if x < min_x:
                    min_x = x
                if y < min_y:
                    min_y = y
                if x > max_x:
                    max_x = x
                if y > max_y:
                    max_y = y
    if max_x < min_x:
        return img
    return img.crop((min_x, min_y, max_x + 1, max_y + 1))


def process_tall_grass() -> bool:
    src = INBOX / "props" / "tall_grass.png"
    if not src.exists():
        return False
    clean = crop_opaque(
        remove_bg_bfs(Image.open(src), white_thresh=232, chroma_max=24, clear_inner_pure_white=True)
    )
    clean.thumbnail((52, 48), Image.Resampling.LANCZOS)
    for pack in PACKS:
        dst = pack / "props" / "tall_grass.png"
        dst.parent.mkdir(parents=True, exist_ok=True)
        clean.save(dst, optimize=True)
    print(f"[prop] tall_grass -> {clean.size}")
    return True


def _find_1d_intervals(counts: List[int], limit: int, thresh: int, expected: int, merge_gap: int = 10) -> List[Tuple[int, int]]:
    intervals: List[Tuple[int, int, int]] = []
    in_seg = False
    start = 0
    for i in range(limit):
        if counts[i] >= thresh and not in_seg:
            in_seg = True
            start = i
        elif counts[i] < thresh and in_seg:
            in_seg = False
            intervals.append((start, i, sum(counts[start:i])))
    if in_seg:
        intervals.append((start, limit, sum(counts[start:limit])))

    merged: List[Tuple[int, int, int]] = []
    for seg in intervals:
        if merged and seg[0] - merged[-1][1] <= merge_gap:
            prev = merged.pop()
            merged.append((prev[0], seg[1], prev[2] + seg[2]))
        else:
            merged.append(seg)

    top_n = sorted(merged, key=lambda s: s[2], reverse=True)[:expected]
    top_n = sorted(top_n, key=lambda s: s[0])
    return [(max(0, s[0] - 4), min(limit, s[1] + 4)) for s in top_n]


def find_pose_slices(img: Image.Image, expected_count: int = 3) -> List[Tuple[int, int]]:
    w, h = img.size
    px = img.load()
    col_counts = [0] * w
    for x in range(w):
        cnt = 0
        for y in range(h):
            r, g, b, _ = px[x, y]
            if min(r, g, b) < 238:
                cnt += 1
        col_counts[x] = cnt

    return _find_1d_intervals(col_counts, w, max(3, int(h * 0.03)), expected_count, merge_gap=10)


def find_grid_slices_4x3(im: Image.Image) -> List[List[Tuple[int, int, int, int]]]:
    """Locate 4 horizontal rows and 3 horizontal pose columns inside each row."""
    w, h = im.size
    px = im.load()
    row_counts = [0] * h
    for y in range(h):
        cnt = 0
        for x in range(w):
            r, g, b, a = px[x, y]
            if a > 20 and min(r, g, b) < 238:
                cnt += 1
        row_counts[y] = cnt

    row_bands = _find_1d_intervals(row_counts, h, max(3, int(w * 0.015)), GRID_ROWS, merge_gap=12)
    if len(row_bands) != GRID_ROWS:
        row_bands = [(r * h // GRID_ROWS, (r + 1) * h // GRID_ROWS) for r in range(GRID_ROWS)]

    grid: List[List[Tuple[int, int, int, int]]] = []
    for y0, y1 in row_bands:
        band_h = max(1, y1 - y0)
        col_counts = [0] * w
        for x in range(w):
            cnt = 0
            for y in range(y0, y1):
                r, g, b, a = px[x, y]
                if a > 20 and min(r, g, b) < 238:
                    cnt += 1
            col_counts[x] = cnt

        col_bands = _find_1d_intervals(col_counts, w, max(2, int(band_h * 0.025)), GRID_COLS, merge_gap=10)
        if len(col_bands) != GRID_COLS:
            col_bands = [(c * w // GRID_COLS, (c + 1) * w // GRID_COLS) for c in range(GRID_COLS)]
        grid.append([(x0, y0, x1, y1) for (x0, x1) in col_bands])
    return grid


def measure_head_center_x(img: Image.Image) -> float:
    """Measure horizontal center of the character's head/hair (top 38% of pose)."""
    w, h = img.size
    px = img.load()
    band_h = max(1, int(round(h * 0.38)))
    min_x, max_x = w, -1
    for y in range(band_h):
        for x in range(w):
            if px[x, y][3] > 20:
                if x < min_x:
                    min_x = x
                if x > max_x:
                    max_x = x
    if max_x < min_x:
        return w / 2.0
    return (min_x + max_x) / 2.0


def build_normalized_cell(
    pose_im: Image.Image,
    flip_x: bool = False,
    uniform_scale: float | None = None,
    head_top_y: int | None = None,
    align_by_head: bool = True,
    cell_w: int = CANONICAL_CELL_W,
    cell_h: int = CANONICAL_CELL_H,
) -> Image.Image:
    if flip_x:
        pose_im = pose_im.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    target_h = int(round(cell_h * 0.89))
    pad_x = max(8, int(round(cell_w * 0.08)))
    scale = (
        uniform_scale
        if uniform_scale is not None
        else min((cell_w - pad_x) / pose_im.width, target_h / pose_im.height)
    )
    rw = max(1, int(round(pose_im.width * scale)))
    rh = max(1, int(round(pose_im.height * scale)))
    resized = stepped_lanczos_resize(pose_im, rw, rh)

    frame = Image.new("RGBA", (cell_w, cell_h), (0, 0, 0, 0))
    if align_by_head:
        hcx = measure_head_center_x(resized)
        dx = int(round(cell_w / 2.0 - hcx))
    else:
        dx = (cell_w - rw) // 2
    dx = max(2, min(cell_w - rw - 2, dx))
    bottom_margin = max(4, int(round(cell_h * 0.03)))
    dy = head_top_y if head_top_y is not None else (cell_h - bottom_margin - rh)
    dy = max(2, min(cell_h - rh - 2, dy))
    frame.paste(resized, (dx, dy), resized)
    return frame


def normalize_row_cells(
    poses: List[Image.Image],
    flip_flags: List[bool] | None = None,
    lock_head_top: bool = False,
    shared_scale: float | None = None,
) -> List[Image.Image]:
    """Scale and align poses into canonical 168x216 cells with zero X/Y jitter."""
    target_h = int(round(CANONICAL_CELL_H * 0.88))
    pad_x = max(10, int(round(CANONICAL_CELL_W * 0.09)))
    max_w = max(p.width for p in poses)
    max_h = max(p.height for p in poses)
    u_scale = shared_scale if shared_scale is not None else min((CANONICAL_CELL_W - pad_x) / max_w, target_h / max_h)
    idle_rh = int(round(poses[0].height * u_scale))
    bottom_margin = max(6, int(round(CANONICAL_CELL_H * 0.035)))
    idle_top_y = max(6, CANONICAL_CELL_H - bottom_margin - idle_rh) if lock_head_top else None

    flags = flip_flags if flip_flags is not None else [False] * len(poses)
    return [
        build_normalized_cell(
            pose,
            flip_x=flip,
            uniform_scale=u_scale,
            head_top_y=idle_top_y,
            align_by_head=True,
        )
        for pose, flip in zip(poses, flags)
    ]


def atomic_save_png(img: Image.Image, dst: Path) -> None:
    dst.parent.mkdir(parents=True, exist_ok=True)
    tmp = dst.with_name(f".{dst.stem}.{os.getpid()}.tmp.png")
    img.save(tmp, format="PNG", optimize=True)
    for attempt in range(4):
        try:
            os.replace(tmp, dst)
            return
        except OSError:
            if attempt == 3:
                try:
                    tmp.unlink(missing_ok=True)
                except OSError:
                    pass
                img.save(dst, format="PNG", optimize=True)
                return
            time.sleep(0.08 * (attempt + 1))


def raised_foot_side(pose_im: Image.Image) -> str | None:
    """Return 'L' or 'R' if one foot sits noticeably higher (lifted step), else None."""
    w, h = pose_im.size
    if w < 10 or h < 20:
        return None
    px = pose_im.load()
    cx = measure_head_center_x(pose_im)
    y_start = int(h * 0.72)
    max_y_left, max_y_right = 0, 0
    for y in range(y_start, h):
        for x in range(w):
            if px[x, y][3] > 25:
                if x < cx:
                    if y > max_y_left:
                        max_y_left = y
                else:
                    if y > max_y_right:
                        max_y_right = y
    if abs(max_y_left - max_y_right) < max(2, int(h * 0.025)):
        return None
    return "L" if max_y_left < max_y_right else "R"


def save_unified_character_sheet(role: str, rows_of_cells: List[List[Image.Image]]) -> str:
    """Save 4x3 (504x864) unified sheet PNG to both PC and Mobile packs and prune legacy loose files."""
    sheet_w = CANONICAL_CELL_W * GRID_COLS
    sheet_h = CANONICAL_CELL_H * GRID_ROWS
    canvas = Image.new("RGBA", (sheet_w, sheet_h), (0, 0, 0, 0))
    for r_idx, row_cells in enumerate(rows_of_cells[:GRID_ROWS]):
        for c_idx, cell in enumerate(row_cells[:GRID_COLS]):
            canvas.paste(cell, (c_idx * CANONICAL_CELL_W, r_idx * CANONICAL_CELL_H), cell)

    rel = f"characters/{role}.png"
    for pack in PACKS:
        dst = pack / rel
        atomic_save_png(canvas, dst)
        for suffix in (
            "down", "down_walk1", "down_walk2",
            "left", "left_walk1", "left_walk2",
            "right", "right_walk1", "right_walk2",
            "up", "up_walk1", "up_walk2",
        ):
            stale = pack / "characters" / f"{role}_{suffix}.png"
            if stale.exists():
                try:
                    stale.unlink()
                except OSError:
                    pass
    return rel


def save_normalized_frame(
    pose_im: Image.Image,
    key: str,
    flip_x: bool = False,
    uniform_scale: float | None = None,
    head_top_y: int | None = None,
    align_by_head: bool = True,
) -> str:
    frame = build_normalized_cell(
        pose_im,
        flip_x=flip_x,
        uniform_scale=uniform_scale,
        head_top_y=head_top_y,
        align_by_head=align_by_head,
        cell_w=84,
        cell_h=108,
    )
    rel = f"characters/{key}.png"
    for pack in PACKS:
        atomic_save_png(frame, pack / rel)
    return rel


def clean_pose_crop(im: Image.Image, x0: int, x1: int, y0: int = 0, y1: int | None = None) -> Image.Image:
    sub = im.crop((x0, y0, x1, im.height if y1 is None else y1))
    cleaned = remove_bg_bfs(sub, white_thresh=232, chroma_max=20, clear_inner_pure_white=True)
    return crop_opaque(cleaned, alpha_min=10)


def suppress_corner_watermark(im: Image.Image) -> Image.Image:
    out = im.convert("RGBA")
    w, h = out.size
    px = out.load()
    for y in range(int(h * 0.92), h):
        for x in range(int(w * 0.93), w):
            r, g, b, _ = px[x, y]
            if min(r, g, b) >= 180 and (max(r, g, b) - min(r, g, b)) <= 12:
                px[x, y] = (255, 255, 255, 255)
    return out


def process_grid_sheet_4x3(sheet_path: Path) -> Tuple[str, str]:
    """Process a single 4x3 full directional grid sheet into canonical 504x864 pack PNG."""
    role = sheet_path.stem.removesuffix("_grid_sheet")
    im = suppress_corner_watermark(Image.open(sheet_path))
    grid_boxes = find_grid_slices_4x3(im)

    flip_set = MANUAL_CELL_FLIPS.get(role, set())
    raw_rows: List[List[Image.Image]] = []
    for r_idx, row_boxes in enumerate(grid_boxes):
        row_poses: List[Image.Image] = []
        for c_idx, (x0, y0, x1, y1) in enumerate(row_boxes):
            pose = clean_pose_crop(im, x0, x1, y0, y1)
            if (r_idx, c_idx) in flip_set:
                pose = pose.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
            row_poses.append(pose)
        raw_rows.append(row_poses)

    # Ensure Down (row 0) and Up (row 3) alternate left/right step legs cleanly when both columns raised the same foot
    for v_row, split_r in ((0, 0.72), (3, 0.74)):
        if len(raw_rows) > v_row and len(raw_rows[v_row]) == 3:
            s1 = raised_foot_side(raw_rows[v_row][1])
            s2 = raised_foot_side(raw_rows[v_row][2])
            if s1 is not None and s2 == s1:
                raw_rows[v_row][2] = flip_lower_body(raw_rows[v_row][1], split_ratio=split_r)

    # Consistent global character scale across all 4 directions
    all_poses = [p for row in raw_rows for p in row]
    target_h = int(round(CANONICAL_CELL_H * 0.88))
    pad_x = max(10, int(round(CANONICAL_CELL_W * 0.09)))
    global_scale = min(
        (CANONICAL_CELL_W - pad_x) / max(p.width for p in all_poses),
        target_h / max(p.height for p in all_poses),
    )

    normalized_rows = [
        normalize_row_cells(row_poses, lock_head_top=(idx in (0, 3)), shared_scale=global_scale)
        for idx, row_poses in enumerate(raw_rows)
    ]
    rel = save_unified_character_sheet(role, normalized_rows)
    print(f"[sheet 4x3] {role} -> {rel} ({CANONICAL_CELL_W*GRID_COLS}x{CANONICAL_CELL_H*GRID_ROWS})")
    return role, rel


def process_character_sheet(sheet_path: Path) -> Dict[str, str]:
    role = sheet_path.stem.removesuffix("_sheet")
    im = suppress_corner_watermark(Image.open(sheet_path))
    slices = find_pose_slices(im, 3)
    if len(slices) != 3:
        raise RuntimeError(f"{sheet_path.name}: expected 3 pose slices, got {len(slices)}: {slices}")

    dirs = ("down", "left", "up")
    entries: Dict[str, str] = {}
    for dir_name, (x0, x1) in zip(dirs, slices):
        pose_im = clean_pose_crop(im, x0, x1)
        rel = save_normalized_frame(pose_im, f"{role}_{dir_name}", flip_x=(dir_name == "left" and role in SIDE_FACES_RIGHT))
        entries[f"{role}_{dir_name}"] = rel
        if role == "player_alt" and dir_name == "left":
            entries["player_alt_left_walk2"] = save_normalized_frame(pose_im, "player_alt_left_walk2")

    print(f"[char] {role} -> down/left/up (84x108 legacy)")
    return entries


def flip_lower_body(pose_im: Image.Image, split_ratio: float = 0.64) -> Image.Image:
    w, h = pose_im.size
    split_y = max(1, min(h - 1, int(round(h * split_ratio))))
    cx = measure_head_center_x(pose_im)
    src = pose_im.load()
    out = pose_im.copy()
    dst = out.load()
    for y in range(split_y, h):
        for x in range(w):
            mx = int(round(2.0 * cx - x))
            if 0 <= mx < w:
                dst[x, y] = src[mx, y]
            else:
                dst[x, y] = (0, 0, 0, 0)
    return out


def pack_player_classic_sheet(char_dir: Path) -> Tuple[str, str] | None:
    """Pack high-res player_classic down/left/right(mirror)/up strips into canonical 504x864 sheet."""
    cd = char_dir / "player_classic_down_sheet.png"
    cs = char_dir / "player_classic_sidewalk.png"
    cu = char_dir / "player_classic_up_sheet.png"
    if not (cd.exists() and cs.exists() and cu.exists()):
        return None

    im_d = suppress_corner_watermark(Image.open(cd))
    im_s = suppress_corner_watermark(Image.open(cs))
    im_u = suppress_corner_watermark(Image.open(cu))
    sd, ss, su = find_pose_slices(im_d, 3), find_pose_slices(im_s, 3), find_pose_slices(im_u, 3)
    if len(sd) != 3 or len(ss) != 3 or len(su) < 2:
        return None

    down_poses = [clean_pose_crop(im_d, *sl) for sl in sd]
    left_poses = [clean_pose_crop(im_s, *sl) for sl in ss]
    up_idle = clean_pose_crop(im_u, *su[0])
    up_step1 = clean_pose_crop(im_u, *su[1])
    up_step2 = flip_lower_body(up_step1, split_ratio=0.64)
    up_poses = [up_idle, up_step1, up_step2]

    all_poses = down_poses + left_poses + up_poses
    target_h = int(round(CANONICAL_CELL_H * 0.88))
    pad_x = max(10, int(round(CANONICAL_CELL_W * 0.09)))
    global_scale = min(
        (CANONICAL_CELL_W - pad_x) / max(p.width for p in all_poses),
        target_h / max(p.height for p in all_poses),
    )

    row_down = normalize_row_cells(down_poses, lock_head_top=True, shared_scale=global_scale)
    row_left = normalize_row_cells(left_poses, flip_flags=[True, True, True], shared_scale=global_scale)
    row_right = normalize_row_cells(left_poses, flip_flags=[False, False, False], shared_scale=global_scale)
    row_up = normalize_row_cells(up_poses, lock_head_top=True, shared_scale=global_scale)

    rel = save_unified_character_sheet("player_classic", [row_down, row_left, row_right, row_up])
    print(f"[sheet 4x3] player_classic (packed) -> {rel} ({CANONICAL_CELL_W*GRID_COLS}x{CANONICAL_CELL_H*GRID_ROWS})")
    return "player_classic", rel


def process_legacy_walk_strips(char_dir: Path, sheet_roles: set[str]) -> Dict[str, str]:
    entries: Dict[str, str] = {}

    npc_strip_1 = char_dir / "npc_side_idle_1.png"
    if npc_strip_1.exists():
        im = suppress_corner_watermark(Image.open(npc_strip_1))
        slices = find_pose_slices(im, 4)
        if len(slices) == 4:
            for role, sl in zip(("rival", "gym", "rocket", "oak"), slices):
                if role in sheet_roles:
                    continue
                p = clean_pose_crop(im, *sl)
                entries[f"{role}_left"] = save_normalized_frame(p, f"{role}_left", flip_x=True)

    npc_strip_2 = char_dir / "npc_side_idle_2.png"
    if npc_strip_2.exists():
        im = suppress_corner_watermark(Image.open(npc_strip_2))
        slices = find_pose_slices(im, 3)
        if len(slices) == 3:
            for role, sl in zip(("mart", "nurse", "villager"), slices):
                if role in sheet_roles:
                    continue
                p = clean_pose_crop(im, *sl)
                entries[f"{role}_left"] = save_normalized_frame(p, f"{role}_left", flip_x=False)

    if "player_alt" not in sheet_roles:
        alt_side = char_dir / "player_alt_sidewalk.png"
        if alt_side.exists():
            im = suppress_corner_watermark(Image.open(alt_side))
            slices = find_pose_slices(im, 3)
            if len(slices) >= 2:
                poses = [clean_pose_crop(im, *slices[0]), clean_pose_crop(im, *slices[1])]
                for p, k in zip(poses, ["player_alt_left", "player_alt_left_walk1"]):
                    entries[k] = save_normalized_frame(p, k)
        alt_fb = char_dir / "player_alt_frontback.png"
        if alt_fb.exists():
            im = suppress_corner_watermark(Image.open(alt_fb))
            slices = find_pose_slices(im, 2)
            if len(slices) == 2:
                up_step1 = clean_pose_crop(im, *slices[1])
                up_step2 = flip_lower_body(up_step1, split_ratio=0.64)
                for p, k in zip([up_step1, up_step2], ["player_alt_up_walk1", "player_alt_up_walk2"]):
                    entries[k] = save_normalized_frame(p, k)

    return entries


def update_manifests(
    has_tall_grass: bool,
    char_sheets: Dict[str, str],
    legacy_entries: Dict[str, str],
) -> None:
    for pack in PACKS:
        manifest_path = pack / "manifest.json"
        data = json.loads(manifest_path.read_text(encoding="utf-8"))
        if has_tall_grass:
            data.setdefault("props", {})["tall_grass"] = "props/tall_grass.png"
        if char_sheets:
            data["characterSheets"] = dict(sorted(char_sheets.items()))
        if legacy_entries:
            data["characters"] = dict(sorted(legacy_entries.items()))
        elif char_sheets and "characters" in data:
            data["characters"] = {}
        manifest_path.write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")


def main() -> None:
    has_tg = process_tall_grass()
    char_sheets: Dict[str, str] = {}
    legacy_entries: Dict[str, str] = {}
    char_dir = INBOX / "characters"
    if char_dir.exists():
        # 1. Preferred unified 4x3 grid sheets (<role>_grid_sheet.png)
        for grid_path in sorted(char_dir.glob("*_grid_sheet.png")):
            role, rel = process_grid_sheet_4x3(grid_path)
            char_sheets[role] = rel

        # 2. Pack legacy player_classic 9-pose strips into canonical 4x3 unified sheet if no custom grid overrides it
        if "player_classic" not in char_sheets:
            packed = pack_player_classic_sheet(char_dir)
            if packed:
                char_sheets[packed[0]] = packed[1]

        sheet_roles = set(char_sheets.keys())

        # 3. Fallback: keep legacy 3-pose sheets for roles not yet converted to 4x3 grid
        for sheet in sorted(char_dir.glob("*_sheet.png")):
            if sheet.stem.endswith(("_down_sheet", "_up_sheet", "_grid_sheet")):
                continue
            role = sheet.stem.removesuffix("_sheet")
            if role in sheet_roles:
                continue
            legacy_entries.update(process_character_sheet(sheet))

        legacy_entries.update(process_legacy_walk_strips(char_dir, sheet_roles))

    update_manifests(has_tg, char_sheets, legacy_entries)
    print(
        f"Done: tall_grass={has_tg}, characterSheets={len(char_sheets)}, legacy_frames={len(legacy_entries)}"
    )


if __name__ == "__main__":
    main()
