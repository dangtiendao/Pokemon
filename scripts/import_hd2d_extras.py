"""Process HD-2D tall grass prop and 3-pose directional character sheets into game packs (pure Pillow)."""

from __future__ import annotations

import json
from collections import deque
from pathlib import Path
from typing import Dict, List, Tuple

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
INBOX = ROOT / "assets" / "art_inbox"
PACKS = [
    ROOT / "apps" / "client-pc" / "public" / "assets" / "packs" / "default",
    ROOT / "apps" / "client-mobile" / "public" / "assets" / "packs" / "default",
]

# Roles whose middle pose faces RIGHT instead of LEFT
SIDE_FACES_RIGHT = {"rival"}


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

    thresh = max(3, int(h * 0.03))
    intervals: List[Tuple[int, int, int]] = []
    in_seg = False
    start = 0
    for x in range(w):
        if col_counts[x] >= thresh and not in_seg:
            in_seg = True
            start = x
        elif col_counts[x] < thresh and in_seg:
            in_seg = False
            intervals.append((start, x, sum(col_counts[start:x])))
    if in_seg:
        intervals.append((start, w, sum(col_counts[start:w])))

    merged: List[Tuple[int, int, int]] = []
    for seg in intervals:
        if merged and seg[0] - merged[-1][1] <= 10:
            prev = merged.pop()
            merged.append((prev[0], seg[1], prev[2] + seg[2]))
        else:
            merged.append(seg)

    top_n = sorted(merged, key=lambda s: s[2], reverse=True)[:expected_count]
    top_n = sorted(top_n, key=lambda s: s[0])
    return [(max(0, s[0] - 4), min(w, s[1] + 4)) for s in top_n]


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


def save_normalized_frame(
    pose_im: Image.Image,
    key: str,
    flip_x: bool = False,
    uniform_scale: float | None = None,
    head_top_y: int | None = None,
    align_by_head: bool = True,
) -> str:
    canvas_w, canvas_h = 84, 108
    if flip_x:
        pose_im = pose_im.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    target_h = 96
    scale = (
        uniform_scale
        if uniform_scale is not None
        else min((canvas_w - 6) / pose_im.width, target_h / pose_im.height)
    )
    rw = max(1, int(round(pose_im.width * scale)))
    rh = max(1, int(round(pose_im.height * scale)))
    resized = pose_im.resize((rw, rh), Image.Resampling.LANCZOS)

    frame = Image.new("RGBA", (canvas_w, canvas_h), (0, 0, 0, 0))
    if align_by_head:
        hcx = measure_head_center_x(resized)
        dx = int(round(canvas_w / 2.0 - hcx))
    else:
        dx = (canvas_w - rw) // 2
    dx = max(1, min(canvas_w - rw - 1, dx))
    dy = head_top_y if head_top_y is not None else (canvas_h - 3 - rh)
    dy = max(1, min(canvas_h - rh - 1, dy))
    frame.paste(resized, (dx, dy), resized)

    rel = f"characters/{key}.png"
    for pack in PACKS:
        dst = pack / rel
        dst.parent.mkdir(parents=True, exist_ok=True)
        frame.save(dst, optimize=True)
    return rel


def save_aligned_strip(
    poses: List[Image.Image],
    keys: List[str],
    flip_flags: List[bool],
    lock_head_top: bool = False,
) -> Dict[str, str]:
    """Scale and align an animation strip uniformly so head size and X-center never jitter."""
    canvas_w, canvas_h = 84, 108
    target_h = 95
    max_w = max(p.width for p in poses)
    max_h = max(p.height for p in poses)
    u_scale = min((canvas_w - 8) / max_w, target_h / max_h)
    idle_rh = int(round(poses[0].height * u_scale))
    idle_top_y = max(4, canvas_h - 4 - idle_rh) if lock_head_top else None

    out: Dict[str, str] = {}
    for pose, key, flip in zip(poses, keys, flip_flags):
        out[key] = save_normalized_frame(
            pose,
            key,
            flip_x=flip,
            uniform_scale=u_scale,
            head_top_y=idle_top_y,
            align_by_head=True,
        )
    return out


def clean_pose_crop(im: Image.Image, x0: int, x1: int) -> Image.Image:
    sub = im.crop((x0, 0, x1, im.height))
    cleaned = remove_bg_bfs(sub, white_thresh=232, chroma_max=20, clear_inner_pure_white=True)
    return crop_opaque(cleaned, alpha_min=10)


def suppress_corner_watermark(im: Image.Image) -> Image.Image:
    out = im.convert("RGBA")
    w, h = out.size
    px = out.load()
    for y in range(int(h * 0.84), h):
        for x in range(int(w * 0.90), w):
            r, g, b, _ = px[x, y]
            if min(r, g, b) >= 135 and (max(r, g, b) - min(r, g, b)) <= 15:
                px[x, y] = (255, 255, 255, 255)
    return out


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

    print(f"[char] {role} -> down/left/up (84x108)")
    return entries


def flip_lower_body(pose_im: Image.Image, split_ratio: float = 0.64) -> Image.Image:
    """Keep symmetrical head/backpack/jacket steady while mirroring trousers/legs cleanly around head centerline."""
    w, h = pose_im.size
    split_y = int(round(h * split_ratio))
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


def process_walk_strips(char_dir: Path) -> Dict[str, str]:
    entries: Dict[str, str] = {}

    # Standing-still side idle NPCs (replace scissor-leg side poses for stationary NPCs)
    npc_strip_1 = char_dir / "npc_side_idle_1.png"
    if npc_strip_1.exists():
        im = suppress_corner_watermark(Image.open(npc_strip_1))
        slices = find_pose_slices(im, 4)
        if len(slices) == 4:
            for role, sl in zip(("rival", "gym", "rocket", "oak"), slices):
                p = clean_pose_crop(im, *sl)
                entries[f"{role}_left"] = save_normalized_frame(p, f"{role}_left", flip_x=True)
            print("[npc] standing left idle -> rival, gym, rocket, oak")

    npc_strip_2 = char_dir / "npc_side_idle_2.png"
    if npc_strip_2.exists():
        im = suppress_corner_watermark(Image.open(npc_strip_2))
        slices = find_pose_slices(im, 3)
        if len(slices) == 3:
            for role, sl in zip(("mart", "nurse", "villager"), slices):
                p = clean_pose_crop(im, *sl)
                entries[f"{role}_left"] = save_normalized_frame(p, f"{role}_left", flip_x=False)
            print("[npc] standing left idle -> mart, nurse, villager")

    classic_side = char_dir / "player_classic_sidewalk.png"
    if classic_side.exists():
        im = suppress_corner_watermark(Image.open(classic_side))
        slices = find_pose_slices(im, 3)
        if len(slices) == 3:
            poses = [clean_pose_crop(im, *sl) for sl in slices]
            entries.update(
                save_aligned_strip(
                    poses,
                    ["player_classic_left", "player_classic_left_walk1", "player_classic_left_walk2"],
                    [True, True, True],
                    lock_head_top=False,
                )
            )
            print("[walk] player_classic sideways -> idle / walk1 / walk2")

    classic_down = char_dir / "player_classic_down_sheet.png"
    if classic_down.exists():
        im = suppress_corner_watermark(Image.open(classic_down))
        slices = find_pose_slices(im, 3)
        if len(slices) == 3:
            poses = [clean_pose_crop(im, *sl) for sl in slices]
            entries.update(
                save_aligned_strip(
                    poses,
                    ["player_classic_down", "player_classic_down_walk1", "player_classic_down_walk2"],
                    [False, False, False],
                    lock_head_top=True,
                )
            )
            print("[walk] player_classic straight down -> head-locked idle / walk1 / walk2")

    classic_up = char_dir / "player_classic_up_sheet.png"
    if classic_up.exists():
        im = suppress_corner_watermark(Image.open(classic_up))
        slices = find_pose_slices(im, 3)
        if len(slices) >= 2:
            up_idle = clean_pose_crop(im, *slices[0])
            up_step1 = clean_pose_crop(im, *slices[1])
            up_step2 = flip_lower_body(up_step1, split_ratio=0.64)
            entries.update(
                save_aligned_strip(
                    [up_idle, up_step1, up_step2],
                    ["player_classic_up", "player_classic_up_walk1", "player_classic_up_walk2"],
                    [False, False, False],
                    lock_head_top=True,
                )
            )
            print("[walk] player_classic straight up -> head-locked idle / walk1 / walk2")

    alt_side = char_dir / "player_alt_sidewalk.png"
    if alt_side.exists():
        im = suppress_corner_watermark(Image.open(alt_side))
        slices = find_pose_slices(im, 3)
        if len(slices) >= 2:
            poses = [clean_pose_crop(im, *slices[0]), clean_pose_crop(im, *slices[1])]
            entries.update(
                save_aligned_strip(
                    poses,
                    ["player_alt_left", "player_alt_left_walk1"],
                    [False, False],
                    lock_head_top=False,
                )
            )
            print("[walk] player_alt sideways -> idle / walk1 / walk2")

    alt_fb = char_dir / "player_alt_frontback.png"
    if alt_fb.exists():
        im = suppress_corner_watermark(Image.open(alt_fb))
        slices = find_pose_slices(im, 2)
        if len(slices) == 2:
            up_step1 = clean_pose_crop(im, *slices[1])
            up_step2 = flip_lower_body(up_step1, split_ratio=0.64)
            entries.update(
                save_aligned_strip(
                    [up_step1, up_step2],
                    ["player_alt_up_walk1", "player_alt_up_walk2"],
                    [False, False],
                    lock_head_top=True,
                )
            )
            print("[walk] player_alt straight up -> head-locked walk1 / walk2")

    return entries


def update_manifests(has_tall_grass: bool, char_entries: Dict[str, str]) -> None:
    for pack in PACKS:
        manifest_path = pack / "manifest.json"
        data = json.loads(manifest_path.read_text(encoding="utf-8"))
        if has_tall_grass:
            data.setdefault("props", {})["tall_grass"] = "props/tall_grass.png"
        if char_entries:
            data["characters"] = dict(sorted(char_entries.items()))
        manifest_path.write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")


def main() -> None:
    has_tg = process_tall_grass()
    char_entries: Dict[str, str] = {}
    char_dir = INBOX / "characters"
    if char_dir.exists():
        for sheet in sorted(char_dir.glob("*_sheet.png")):
            if sheet.stem.endswith(("_down_sheet", "_up_sheet")):
                continue
            char_entries.update(process_character_sheet(sheet))
        char_entries.update(process_walk_strips(char_dir))
    update_manifests(has_tg, char_entries)
    print(f"Done: tall_grass={has_tg}, character_frames={len(char_entries)}")


if __name__ == "__main__":
    main()
