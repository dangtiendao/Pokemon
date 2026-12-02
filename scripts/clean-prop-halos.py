#!/usr/bin/env python3
"""Remove trapped white background pockets and bright edge halos on shipped prop PNGs."""

from __future__ import annotations

import collections
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
PACK_DIRS = [
    ROOT / "apps" / "client-pc" / "public" / "assets" / "packs" / "default" / "props",
    ROOT / "apps" / "client-mobile" / "public" / "assets" / "packs" / "default" / "props",
]


def is_border_mist_or_white(r: int, g: int, b: int, a: int) -> bool:
    if a == 0:
        return True
    lo = min(r, g, b)
    hi = max(r, g, b)
    # Pale cyan-white mist/halo or pure white matte
    return lo >= 180 and (hi - lo) <= 44


def flood_strip_border_mist(img: Image.Image) -> tuple[Image.Image, int]:
    im = img.convert("RGBA")
    w, h = im.size
    px = im.load()
    q: collections.deque[tuple[int, int]] = collections.deque()
    visited = [[False] * w for _ in range(h)]
    removed = 0

    for x in range(w):
        for y in (0, h - 1):
            r, g, b, a = px[x, y]
            if is_border_mist_or_white(r, g, b, a):
                q.append((x, y))
                visited[y][x] = True
    for y in range(h):
        for x in (0, w - 1):
            if visited[y][x]:
                continue
            r, g, b, a = px[x, y]
            if is_border_mist_or_white(r, g, b, a):
                q.append((x, y))
                visited[y][x] = True

    while q:
        x, y = q.popleft()
        r, g, b, a = px[x, y]
        if a > 0:
            px[x, y] = (0, 0, 0, 0)
            removed += 1
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= nx < w and 0 <= ny < h and not visited[ny][nx]:
                nr, ng, nb, na = px[nx, ny]
                if is_border_mist_or_white(nr, ng, nb, na):
                    visited[ny][nx] = True
                    q.append((nx, ny))
    return im, removed


def strip_bush_white_pockets(img: Image.Image) -> tuple[Image.Image, int]:
    """Remove white/grayish trapped paper gaps inside foliage without harming dark leaves or berries."""
    im = img.convert("RGBA")
    w, h = im.size
    px = im.load()
    removed = 0
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a == 0:
                continue
            lo = min(r, g, b)
            hi = max(r, g, b)
            # Desaturated bright cream/gray/white background pockets inside leaves
            if (lo >= 190 and (hi - lo) <= 38) or (a < 160 and lo >= 155 and (hi - lo) <= 35):
                px[x, y] = (0, 0, 0, 0)
                removed += 1
    # Clean 1px semi-transparent bright fringe touching transparent pixels
    to_clear = []
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if 0 < a < 180 and min(r, g, b) >= 145 and (max(r, g, b) - min(r, g, b)) <= 45:
                for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                    if not (0 <= nx < w and 0 <= ny < h) or px[nx, ny][3] == 0:
                        to_clear.append((x, y))
                        break
    for x, y in to_clear:
        px[x, y] = (0, 0, 0, 0)
        removed += 1
    return im, removed


def strip_flowers_halos(img: Image.Image) -> tuple[Image.Image, int]:
    """Remove low-alpha white edge fringes on flowers.png while keeping bright flower blossoms intact."""
    im = img.convert("RGBA")
    w, h = im.size
    px = im.load()
    removed = 0
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a == 0:
                continue
            lo = min(r, g, b)
            hi = max(r, g, b)
            # Clear semi-transparent neutral white/gray halos near edges
            if a < 185 and lo >= 175 and (hi - lo) <= 28:
                px[x, y] = (0, 0, 0, 0)
                removed += 1
    return im, removed


def main() -> int:
    src_dir = PACK_DIRS[0]
    cleaned: dict[str, Image.Image] = {}

    portal_src = Image.open(src_dir / "portal_mat.png")
    portal_out, p_rem = flood_strip_border_mist(portal_src)
    cleaned["portal_mat.png"] = portal_out
    print(f"[OK] portal_mat.png: stripped {p_rem} mist/white halo pixels")

    bush_src = Image.open(src_dir / "bush.png")
    bush_out, b_rem = strip_bush_white_pockets(bush_src)
    cleaned["bush.png"] = bush_out
    print(f"[OK] bush.png: stripped {b_rem} trapped white/gray pocket pixels")

    flowers_src = Image.open(src_dir / "flowers.png")
    flowers_out, f_rem = strip_flowers_halos(flowers_src)
    cleaned["flowers.png"] = flowers_out
    print(f"[OK] flowers.png: stripped {f_rem} bright semi-alpha halo pixels")

    for pack_dir in PACK_DIRS:
        for fname, im in cleaned.items():
            im.save(pack_dir / fname, format="PNG", optimize=True)
    print(f"[SYNC] Updated {len(cleaned)} props across PC & Mobile packs.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
