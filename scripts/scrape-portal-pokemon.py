#!/usr/bin/env python3
"""
Vietnamese Official Pokémon Portal Scraper (https://vn.portal-pokemon.com/play/pokedex/{index}/)
Extracts structured Next.js RSC Pokédex data + downloads verified 630x630 official PNG artwork
and Type SVG icons for index range 0000..1025 (including all discovered alternate forms).
Zero third-party dependencies (Python 3.10+ stdlib only).
"""

import argparse
import concurrent.futures
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request
from typing import Any, Dict, List, Optional, Tuple

BASE_ORIGIN = "https://vn.portal-pokemon.com"
PAGE_URL_TMPL = BASE_ORIGIN + "/play/pokedex/{slug}/"

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"
    ),
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "vi-VN,vi;q=0.9,en-US;q=0.8,en;q=0.7",
}

IMG_HEADERS = {
    "User-Agent": HEADERS["User-Agent"],
    "Accept": "image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8",
    "Referer": BASE_ORIGIN + "/play/pokedex/",
}

GENDER_LABELS = {
    1: "male_female",
    2: "male_only",
    3: "female_only",
    4: "genderless",
}

PNG_SIG = b"\x89PNG\r\n\x1a\n"


def http_get_bytes(url: str, headers: Dict[str, str], retries: int = 5, timeout: int = 25) -> Tuple[int, bytes, str]:
    last_err: Optional[Exception] = None
    for attempt in range(retries):
        req = urllib.request.Request(url, headers=headers)
        try:
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                return resp.status, resp.read(), resp.geturl()
        except urllib.error.HTTPError as e:
            if e.code == 404:
                return 404, b"", e.geturl()
            last_err = e
            backoff = min(12.0, (1.5 ** attempt) + (0.25 * attempt))
            time.sleep(backoff)
        except Exception as e:
            last_err = e
            backoff = min(12.0, (1.5 ** attempt) + (0.25 * attempt))
            time.sleep(backoff)
    raise RuntimeError(f"Failed GET {url} after {retries} attempts: {last_err}")


def parse_rsc_rows(html: str) -> Dict[str, Any]:
    chunks = re.findall(r'self\.__next_f\.push\(\[1,"(.*?)"\]\)', html, re.S)
    decoded_parts: List[str] = []
    for c in chunks:
        try:
            decoded_parts.append(json.loads(f'"{c}"'))
        except Exception:
            decoded_parts.append(c)
    full = "".join(decoded_parts)

    rows: Dict[str, Any] = {}
    for line in full.splitlines():
        m = re.match(r"^([0-9a-f]+):(.*)", line)
        if not m:
            continue
        tag, body = m.group(1), m.group(2)
        try:
            rows[tag] = json.loads(body)
        except Exception:
            rows[tag] = body
    return rows


def resolve_rsc(node: Any, rows: Dict[str, Any], depth: int = 0) -> Any:
    if depth > 28:
        return node
    if isinstance(node, str) and node.startswith("$L"):
        ref = node[2:]
        if ref in rows:
            return resolve_rsc(rows[ref], rows, depth + 1)
        return node
    if isinstance(node, list):
        return [resolve_rsc(x, rows, depth + 1) for x in node]
    if isinstance(node, dict):
        return {k: resolve_rsc(v, rows, depth + 1) for k, v in node.items()}
    return node


def find_main_pokemon_payload(node: Any) -> Optional[Dict[str, Any]]:
    if isinstance(node, dict):
        if (
            isinstance(node.get("pokemon"), dict)
            and "zukan_id" in node["pokemon"]
            and "weak" in node
        ):
            return node
        for v in node.values():
            found = find_main_pokemon_payload(v)
            if found is not None:
                return found
    elif isinstance(node, list):
        for item in node:
            found = find_main_pokemon_payload(item)
            if found is not None:
                return found
    return None


def find_section_by_title(rows: Dict[str, Any], expected_titles: Tuple[str, ...]) -> Optional[Any]:
    expected_lower = tuple(t.lower() for t in expected_titles)
    for val in rows.values():
        if (
            isinstance(val, list)
            and len(val) >= 4
            and val[1] == "section"
            and isinstance(val[3], dict)
        ):
            children = val[3].get("children")
            if isinstance(children, list) and len(children) > 0:
                first = children[0]
                if (
                    isinstance(first, list)
                    and len(first) >= 4
                    and isinstance(first[3], dict)
                    and isinstance(first[3].get("children"), str)
                    and first[3]["children"].strip().lower() in expected_lower
                ):
                    return val
    return None


def extract_card_info(card_node: Any, evo_level: Optional[int] = None) -> Optional[Dict[str, Any]]:
    if not (
        isinstance(card_node, list)
        and len(card_node) >= 4
        and isinstance(card_node[3], dict)
        and isinstance(card_node[3].get("href"), str)
        and card_node[3]["href"].startswith("/play/pokedex/")
    ):
        return None

    href = card_node[3]["href"]
    slug = href.rstrip("/").split("/")[-1]
    if not re.match(r"^\d{4}(?:_\d+)?$", slug):
        return None

    name = ""
    sub_name = ""
    image = ""
    types: List[Dict[str, str]] = []

    def walk(n: Any) -> None:
        nonlocal name, sub_name, image
        if isinstance(n, list) and len(n) >= 4 and isinstance(n[3], dict):
            tag = n[1]
            props = n[3]
            cls = str(props.get("className", ""))
            if tag == "p" and cls.endswith("_name") and isinstance(props.get("children"), str):
                name = props["children"].strip()
            elif tag == "p" and cls.endswith("_subName") and isinstance(props.get("children"), str):
                sub_name = props["children"].strip()
            elif tag == "img":
                src = str(props.get("src", ""))
                alt = str(props.get("alt", ""))
                if src.startswith("/images/pokedex/"):
                    image = src.split("?", 1)[0]
                elif src.startswith("/public_assets/images/type/"):
                    types.append({"icon": src, "name_vi": alt})
            for item in n[3].values():
                walk(item)
        elif isinstance(n, list):
            for item in n:
                walk(item)
        elif isinstance(n, dict):
            for v in n.values():
                walk(v)

    walk(card_node)
    entry: Dict[str, Any] = {
        "slug": slug,
        "href": href,
        "name": name,
        "sub_name": sub_name,
        "image": image,
        "types": types,
    }
    if evo_level is not None:
        entry["stage"] = evo_level
    return entry


def collect_cards(node: Any, acc: List[Dict[str, Any]], current_level: Optional[int] = None) -> None:
    if isinstance(node, list):
        lvl = current_level
        if len(node) >= 4 and isinstance(node[3], dict):
            style = node[3].get("style")
            if isinstance(style, dict) and "--level" in style:
                try:
                    lvl = int(style["--level"])
                except Exception:
                    pass
            card = extract_card_info(node, evo_level=lvl)
            if card is not None:
                acc.append(card)
                return
        for item in node:
            collect_cards(item, acc, lvl)
    elif isinstance(node, dict):
        for v in node.values():
            collect_cards(v, acc, current_level)


def extract_type_icon_map(html: str) -> Dict[str, str]:
    """Extract mapping of Vietnamese type name -> /public_assets/images/type/typeX.svg."""
    result: Dict[str, str] = {}
    for m in re.finditer(
        r'src="(/public_assets/images/type/type\d+\.svg)"[^>]*alt="([^"]+)"', html
    ):
        result[m.group(2)] = m.group(1)
    return result


def parse_pokemon_page(slug: str, html: str, final_url: str) -> Dict[str, Any]:
    rows = parse_rsc_rows(html)
    main_payload = None
    for val in rows.values():
        main_payload = find_main_pokemon_payload(val)
        if main_payload is not None:
            break

    if main_payload is None:
        # Check whether this is a 404 page (e.g. 0000)
        is_404 = "NEXT_HTTP_ERROR_FALLBACK;404" in html or "404" in html
        return {
            "slug": slug,
            "zukan_id": slug.split("_")[0],
            "zukan_sub_id": int(slug.split("_")[1]) if "_" in slug else 0,
            "exists": False,
            "http_status": 404 if is_404 else 200,
            "source_url": PAGE_URL_TMPL.format(slug=slug),
            "final_url": final_url,
            "note": (
                "Trang Pokédex chính thức bắt đầu từ 0001 (Bulbasaur) đến 1025 (Pecharunt); "
                f"index {slug} không có dữ liệu Pokémon (404)."
            ),
        }

    p = main_payload["pokemon"]
    zukan_id = str(p.get("zukan_id", slug.split("_")[0])).zfill(4)
    zukan_sub_id = int(p.get("zukan_sub_id", 0) or 0)

    type_ids = [t.strip() for t in str(p.get("pokemon_type_id") or "").split(",") if t.strip()]
    type_names = [t.strip() for t in str(p.get("pokemon_type_name") or "").split(",") if t.strip()]

    weaknesses = [
        {
            "type_id": w.get("pokemon_type_id", ""),
            "type_name_vi": w.get("pokemon_type_name", ""),
            "is_4x": bool(w.get("special_weak_flag", 0)),
        }
        for w in (main_payload.get("weak") or [])
    ]

    abilities = [
        {
            "ability_id": a.get("pokemon_ability_id", ""),
            "name_vi": a.get("pokemon_ability_name", ""),
            "description_vi": a.get("pokemon_ability_text", ""),
            "order_no": a.get("order_no"),
        }
        for a in (main_payload.get("pokemonAbility") or [])
    ]

    versions = [
        v.get("flavor_text", "")
        for v in (main_payload.get("versions") or [])
        if isinstance(v, dict) and v.get("flavor_text")
    ]

    forms_section = find_section_by_title(rows, ("Dạng", "Forms"))
    forms: List[Dict[str, Any]] = []
    if forms_section is not None:
        collect_cards(resolve_rsc(forms_section, rows), forms)

    evo_section = find_section_by_title(rows, ("tiến hóa", "Tiến hóa", "Evolutions"))
    evolutions: List[Dict[str, Any]] = []
    if evo_section is not None:
        collect_cards(resolve_rsc(evo_section, rows), evolutions)

    gender_code = p.get("gender")
    file_name = str(p.get("file_name") or "").split("?", 1)[0]
    medals = [
        str(p.get(k)).split("?", 1)[0]
        for k in ("medalion_file_name1", "medalion_file_name2", "medalion_file_name3")
        if p.get(k)
    ]

    return {
        "slug": slug,
        "zukan_id": zukan_id,
        "zukan_sub_id": zukan_sub_id,
        "exists": True,
        "http_status": 200,
        "source_url": PAGE_URL_TMPL.format(slug=slug),
        "final_url": final_url,
        "pokemon_name": p.get("pokemon_name", ""),
        "pokemon_sub_name": p.get("pokemon_sub_name", ""),
        "pokemon_sub_name_en": p.get("pokemon_sub_name_en", ""),
        "category_id": p.get("pokemon_category_id"),
        "category_vi": p.get("pokemon_category_name", ""),
        "region_id": p.get("pokemon_region_id", ""),
        "region_vi": p.get("pokemon_region_name", ""),
        "types": type_ids,
        "types_vi": type_names,
        "weaknesses": weaknesses,
        "abilities": abilities,
        "height_m": p.get("height"),
        "weight_kg": p.get("weight"),
        "gender_code": gender_code,
        "gender_label": GENDER_LABELS.get(gender_code, f"unknown_{gender_code}"),
        "stats_bar": {
            "hp": p.get("status_hp"),
            "attack": p.get("status_attack"),
            "defense": p.get("status_defense"),
            "special_attack": p.get("status_special_attack"),
            "special_defense": p.get("status_special_defense"),
            "speed": p.get("status_speed"),
            "max_scale": main_payload.get("maxStatus", 15),
        },
        "descriptions_vi": {
            "text1": p.get("text1", ""),
            "text2": p.get("text2", ""),
            "text3": p.get("text3", ""),
            "versions": versions,
        },
        "flags": {
            "public_flag": p.get("public_flag"),
            "mega_flag": p.get("megashinka_flag"),
            "primal_flag": p.get("genshikaiki_flag"),
            "evolution_category_id": p.get("evolution_category_id"),
            "sugata_text": p.get("sugata_text", ""),
            "order_no": p.get("order_no"),
        },
        "forms": forms,
        "evolutions": evolutions,
        "assets": {
            "remote_image": (BASE_ORIGIN + file_name) if file_name.startswith("/") else file_name,
            "remote_image_path": file_name,
            "local_image": f"assets/pokedex_vn/images/{slug}.png" if file_name else None,
            "image_width": None,
            "image_height": None,
            "image_bytes": None,
            "medals_remote": [
                (BASE_ORIGIN + m) if m.startswith("/") else m for m in medals
            ],
            "medals_local": [],
            "type_icons_seen": extract_type_icon_map(html),
        },
    }


def validate_existing_png(path: str) -> Optional[Tuple[int, int, int]]:
    if not os.path.isfile(path):
        return None
    size = os.path.getsize(path)
    if size < 100:
        return None
    with open(path, "rb") as f:
        hdr = f.read(24)
    if len(hdr) < 24 or hdr[:8] != PNG_SIG:
        return None
    w = int.from_bytes(hdr[16:20], "big")
    h = int.from_bytes(hdr[20:24], "big")
    if w <= 0 or h <= 0:
        return None
    return w, h, size


def download_png(remote_url: str, dest_path: str) -> Tuple[int, int, int]:
    existing = validate_existing_png(dest_path)
    if existing is not None:
        return existing

    os.makedirs(os.path.dirname(dest_path), exist_ok=True)
    status, data, _ = http_get_bytes(remote_url, IMG_HEADERS, retries=5, timeout=30)
    if status != 200:
        raise RuntimeError(f"Image HTTP {status}: {remote_url}")
    if len(data) < 24 or data[:8] != PNG_SIG:
        raise RuntimeError(f"Invalid PNG signature from {remote_url} (len={len(data)})")
    w = int.from_bytes(data[16:20], "big")
    h = int.from_bytes(data[20:24], "big")
    if w <= 0 or h <= 0:
        raise RuntimeError(f"Invalid PNG dimensions {w}x{h} from {remote_url}")

    tmp_path = f"{dest_path}.{os.getpid()}.tmp"
    with open(tmp_path, "wb") as f:
        f.write(data)
    os.replace(tmp_path, dest_path)
    return w, h, len(data)


def download_type_svgs(assets_dir: str) -> int:
    types_dir = os.path.join(assets_dir, "types")
    os.makedirs(types_dir, exist_ok=True)
    ok = 0
    for i in range(1, 19):
        dest = os.path.join(types_dir, f"type{i}.svg")
        if os.path.isfile(dest) and os.path.getsize(dest) > 50:
            ok += 1
            continue
        url = f"{BASE_ORIGIN}/public_assets/images/type/type{i}.svg"
        status, data, _ = http_get_bytes(url, IMG_HEADERS, retries=4, timeout=20)
        if status == 200 and b"<svg" in data:
            tmp = f"{dest}.{os.getpid()}.tmp"
            with open(tmp, "wb") as f:
                f.write(data)
            os.replace(tmp, dest)
            ok += 1
    return ok


def scrape_one_slug(slug: str, assets_dir: str, download_assets: bool) -> Dict[str, Any]:
    url = PAGE_URL_TMPL.format(slug=slug)
    status, raw_bytes, final_url = http_get_bytes(url, HEADERS, retries=5, timeout=25)
    if status == 404:
        return {
            "slug": slug,
            "zukan_id": slug.split("_")[0],
            "zukan_sub_id": int(slug.split("_")[1]) if "_" in slug else 0,
            "exists": False,
            "http_status": 404,
            "source_url": url,
            "final_url": final_url,
            "note": "HTTP 404 Not Found trên vn.portal-pokemon.com",
        }
    html = raw_bytes.decode("utf-8", errors="replace")
    record = parse_pokemon_page(slug, html, final_url)

    if record.get("exists") and download_assets:
        remote_img = record["assets"]["remote_image"]
        if remote_img:
            dest_img = os.path.join(assets_dir, "images", f"{slug}.png")
            w, h, nbytes = download_png(remote_img, dest_img)
            record["assets"]["image_width"] = w
            record["assets"]["image_height"] = h
            record["assets"]["image_bytes"] = nbytes

        medals_local: List[str] = []
        for idx_m, m_url in enumerate(record["assets"]["medals_remote"], start=1):
            m_dest = os.path.join(assets_dir, "medals", f"{slug}_m{idx_m}.png")
            try:
                download_png(m_url, m_dest)
                medals_local.append(f"assets/pokedex_vn/medals/{slug}_m{idx_m}.png")
            except Exception:
                pass
        record["assets"]["medals_local"] = medals_local

    return record


def main() -> int:
    parser = argparse.ArgumentParser(description="Scrape vn.portal-pokemon.com Pokédex shard.")
    parser.add_argument("--start", type=int, required=True, help="Start index (0..1025)")
    parser.add_argument("--end", type=int, required=True, help="End index inclusive (0..1025)")
    parser.add_argument("--shard-out", required=True, help="Output shard JSON path")
    parser.add_argument("--assets-dir", default="assets/pokedex_vn", help="Base asset directory")
    parser.add_argument("--workers", type=int, default=8, help="Concurrent HTTP workers")
    parser.add_argument("--include-forms", action="store_true", default=True, help="Also scrape alternate forms {id}_{sub}")
    parser.add_argument("--no-forms", action="store_false", dest="include_forms", help="Skip alternate forms")
    parser.add_argument("--no-assets", action="store_false", dest="download_assets", default=True, help="Skip image downloads")
    parser.add_argument("--download-types", action="store_true", help="Download type1.svg..type18.svg")
    args = parser.parse_args()

    t0 = time.time()
    os.makedirs(os.path.dirname(os.path.abspath(args.shard_out)), exist_ok=True)
    if args.download_assets:
        os.makedirs(os.path.join(args.assets_dir, "images"), exist_ok=True)

    type_svgs_ok = 0
    if args.download_types:
        type_svgs_ok = download_type_svgs(args.assets_dir)

    base_slugs = [f"{i:04d}" for i in range(args.start, args.end + 1)]
    base_records: Dict[str, Dict[str, Any]] = {}
    errors: List[Dict[str, str]] = []

    # Phase 1: Fetch all base indices in [start, end]
    with concurrent.futures.ThreadPoolExecutor(max_workers=args.workers) as pool:
        future_map = {
            pool.submit(scrape_one_slug, slug, args.assets_dir, args.download_assets): slug
            for slug in base_slugs
        }
        for fut in concurrent.futures.as_completed(future_map):
            slug = future_map[fut]
            try:
                base_records[slug] = fut.result()
            except Exception as exc:
                errors.append({"slug": slug, "error": str(exc)})

    # Phase 2: Discover and fetch alternate forms belonging to base indices in this shard
    form_slugs: List[str] = []
    if args.include_forms:
        seen_forms = set()
        shard_zukan_set = set(base_slugs)
        for slug in base_slugs:
            rec = base_records.get(slug)
            if not rec or not rec.get("exists"):
                continue
            for f_item in rec.get("forms") or []:
                f_slug = str(f_item.get("slug", ""))
                if "_" in f_slug and f_slug.split("_")[0] in shard_zukan_set and f_slug not in seen_forms:
                    seen_forms.add(f_slug)
                    form_slugs.append(f_slug)

    form_records: Dict[str, Dict[str, Any]] = {}
    if form_slugs:
        with concurrent.futures.ThreadPoolExecutor(max_workers=args.workers) as pool:
            future_map = {
                pool.submit(scrape_one_slug, slug, args.assets_dir, args.download_assets): slug
                for slug in form_slugs
            }
            for fut in concurrent.futures.as_completed(future_map):
                slug = future_map[fut]
                try:
                    form_records[slug] = fut.result()
                except Exception as exc:
                    errors.append({"slug": slug, "error": str(exc)})

    ordered_base = [base_records[s] for s in base_slugs if s in base_records]
    ordered_forms = [
        form_records[s]
        for s in sorted(
            form_records.keys(),
            key=lambda x: (int(x.split("_")[0]), int(x.split("_")[1])),
        )
    ]

    # Check if any 0001..1025 base entry unexpectedly returned exists=False
    unexpected_missing = [
        r["slug"]
        for r in ordered_base
        if r["slug"] != "0000" and not r.get("exists")
    ]

    elapsed = round(time.time() - t0, 2)
    payload = {
        "shard": f"{args.start:04d}_{args.end:04d}",
        "start": args.start,
        "end": args.end,
        "elapsed_sec": elapsed,
        "counts": {
            "requested_base": len(base_slugs),
            "scraped_base": len(ordered_base),
            "existing_base": sum(1 for r in ordered_base if r.get("exists")),
            "not_found_base": sum(1 for r in ordered_base if not r.get("exists")),
            "forms_discovered": len(form_slugs),
            "forms_scraped": sum(1 for r in ordered_forms if r.get("exists")),
            "images_verified": sum(
                1
                for r in (*ordered_base, *ordered_forms)
                if r.get("exists") and r.get("assets", {}).get("image_bytes")
            ),
            "type_svgs_downloaded": type_svgs_ok,
            "errors": len(errors),
            "unexpected_missing": len(unexpected_missing),
        },
        "unexpected_missing": unexpected_missing,
        "errors": errors,
        "base_entries": ordered_base,
        "form_entries": ordered_forms,
    }

    tmp_out = f"{args.shard_out}.{os.getpid()}.tmp"
    with open(tmp_out, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)
    os.replace(tmp_out, args.shard_out)

    print(json.dumps({"shard": payload["shard"], "elapsed_sec": elapsed, "counts": payload["counts"], "unexpected_missing": unexpected_missing, "errors": errors[:5]}, ensure_ascii=False))
    if errors or unexpected_missing:
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
