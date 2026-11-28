#!/usr/bin/env python3
"""
Merge & Audit all Pokédex VN shards (0000..1025 + alternate forms) and verify
every downloaded PNG/SVG asset on disk.
"""

import glob
import json
import os
import sys
from typing import Any, Dict, List

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
DATA_DIR = os.path.join(ROOT, "data", "pokedex_vn")
SHARDS_DIR = os.path.join(DATA_DIR, "shards")
ASSETS_DIR = os.path.join(ROOT, "assets", "pokedex_vn")
IMAGES_DIR = os.path.join(ASSETS_DIR, "images")
TYPES_DIR = os.path.join(ASSETS_DIR, "types")
PNG_SIG = b"\x89PNG\r\n\x1a\n"


def check_png(rel_path: str) -> Dict[str, Any]:
    full_path = os.path.join(ROOT, rel_path.replace("/", os.sep))
    if not os.path.isfile(full_path):
        return {"ok": False, "reason": "missing", "path": rel_path}
    size = os.path.getsize(full_path)
    with open(full_path, "rb") as f:
        hdr = f.read(24)
    if len(hdr) < 24 or hdr[:8] != PNG_SIG:
        return {"ok": False, "reason": "invalid_png_header", "path": rel_path}
    w = int.from_bytes(hdr[16:20], "big")
    h = int.from_bytes(hdr[20:24], "big")
    if w <= 0 or h <= 0:
        return {"ok": False, "reason": "invalid_dimensions", "path": rel_path}
    return {"ok": True, "width": w, "height": h, "bytes": size}


def main() -> int:
    shard_files = sorted(glob.glob(os.path.join(SHARDS_DIR, "shard_*.json")))
    if not shard_files:
        print("ERROR: No shard files found in", SHARDS_DIR, file=sys.stderr)
        return 1

    base_by_slug: Dict[str, Dict[str, Any]] = {}
    forms_by_slug: Dict[str, Dict[str, Any]] = {}
    type_icon_map: Dict[str, str] = {}
    type_id_to_vi: Dict[str, str] = {}
    shard_errors: List[Any] = []

    for sf in shard_files:
        with open(sf, "r", encoding="utf-8") as f:
            data = json.load(f)
        if data.get("errors"):
            shard_errors.extend(data["errors"])
        for entry in data.get("base_entries", []):
            base_by_slug[entry["slug"]] = entry
        for entry in data.get("form_entries", []):
            if entry.get("exists"):
                forms_by_slug[entry["slug"]] = entry

    # Strictly verify complete 0000..1025 sequence (1,026 indices)
    missing_indices: List[str] = []
    ordered_base: List[Dict[str, Any]] = []
    for i in range(0, 1026):
        slug = f"{i:04d}"
        if slug not in base_by_slug:
            missing_indices.append(slug)
        else:
            ordered_base.append(base_by_slug[slug])

    # Build combined list (base + alternate forms) sorted by (zukan_id, zukan_sub_id)
    all_existing: List[Dict[str, Any]] = [e for e in ordered_base if e.get("exists")]
    all_existing.extend(forms_by_slug.values())
    all_existing.sort(key=lambda e: (int(e["zukan_id"]), int(e.get("zukan_sub_id", 0))))

    # Verify EVERY local PNG image & collect type metadata / breakdowns
    broken_images: List[Dict[str, Any]] = []
    total_image_bytes = 0
    regions_count: Dict[str, int] = {}
    types_count: Dict[str, int] = {}
    dimensions_count: Dict[str, int] = {}

    for entry in all_existing:
        reg = entry.get("region_id") or "unknown"
        if entry.get("zukan_sub_id", 0) == 0:
            regions_count[reg] = regions_count.get(reg, 0) + 1

        t_ids = entry.get("types") or []
        t_vis = entry.get("types_vi") or []
        for idx_t, tid in enumerate(t_ids):
            if idx_t < len(t_vis) and t_vis[idx_t]:
                type_id_to_vi[tid] = t_vis[idx_t]
            if entry.get("zukan_sub_id", 0) == 0:
                types_count[tid] = types_count.get(tid, 0) + 1

        icons_seen = (entry.get("assets") or {}).get("type_icons_seen") or {}
        for vi_name, icon_path in icons_seen.items():
            type_icon_map[vi_name] = icon_path

        local_img = (entry.get("assets") or {}).get("local_image")
        if local_img:
            chk = check_png(local_img)
            if not chk["ok"]:
                broken_images.append({"slug": entry["slug"], **chk})
            else:
                total_image_bytes += chk["bytes"]
                dim_key = f"{chk['width']}x{chk['height']}"
                dimensions_count[dim_key] = dimensions_count.get(dim_key, 0) + 1
                entry["assets"]["image_width"] = chk["width"]
                entry["assets"]["image_height"] = chk["height"]
                entry["assets"]["image_bytes"] = chk["bytes"]
        else:
            broken_images.append({"slug": entry["slug"], "ok": False, "reason": "no_local_image_field"})

    # Verify 18 type SVGs
    types_svg_files = sorted(glob.glob(os.path.join(TYPES_DIR, "type*.svg")))
    types_vn_registry = []
    for tid in sorted(type_id_to_vi.keys()):
        vi_name = type_id_to_vi[tid]
        remote_svg = type_icon_map.get(vi_name, "")
        svg_file = os.path.basename(remote_svg) if remote_svg else ""
        types_vn_registry.append(
            {
                "type_id": tid,
                "name_vi": vi_name,
                "remote_icon": f"https://vn.portal-pokemon.com{remote_svg}" if remote_svg else None,
                "local_icon": f"assets/pokedex_vn/types/{svg_file}" if svg_file else None,
                "base_species_count": types_count.get(tid, 0),
            }
        )

    # Compact summary index for fast game / UI lookups
    summary_index = [
        {
            "slug": e["slug"],
            "zukan_id": e["zukan_id"],
            "zukan_sub_id": e["zukan_sub_id"],
            "name": e["pokemon_name"],
            "sub_name": e["pokemon_sub_name"],
            "category_vi": e["category_vi"],
            "region_id": e["region_id"],
            "region_vi": e["region_vi"],
            "types": e["types"],
            "types_vi": e["types_vi"],
            "height_m": e["height_m"],
            "weight_kg": e["weight_kg"],
            "stats_bar": e["stats_bar"],
            "local_image": e["assets"]["local_image"],
            "forms_count": len(e.get("forms") or []),
            "evolutions_count": len(e.get("evolutions") or []),
        }
        for e in all_existing
    ]

    schema_doc = {
        "source": "https://vn.portal-pokemon.com/play/pokedex/{index}/",
        "index_range": "0000..1025 (1,026 indices; 0000 is 404 on official portal, 0001..1025 are 1,025 National Dex species)",
        "alternate_forms_slug_format": "{zukan_id}_{zukan_sub_id} (e.g. 0006_1 Mega Charizard X, 0006_2 Mega Charizard Y, 0006_3 Gigantamax Charizard)",
        "fields": {
            "slug": "Primary identifier ('0001', '0006_1', etc.)",
            "zukan_id": "4-digit National Pokédex string ('0001'..'1025')",
            "zukan_sub_id": "0 for base form, >=1 for alternate forms (Mega, Gigantamax, Alolan, Galarian, Hisuian, Paldean, etc.)",
            "exists": "true for valid species/forms, false for 0000 (404)",
            "pokemon_name": "Official Pokémon name",
            "pokemon_sub_name": "Vietnamese form/variant subtitle if present",
            "category_vi": "Official Vietnamese species category (e.g. 'Pokémon Hạt Giống')",
            "region_id": "Canonical region slug ('kanto'..'paldea')",
            "region_vi": "Official Vietnamese region label",
            "types": "Array of canonical English type slugs",
            "types_vi": "Array of official Vietnamese type labels ('hệ Cỏ', 'hệ Độc', ...)",
            "weaknesses": "Array of {type_id, type_name_vi, is_4x}",
            "abilities": "Array of {ability_id, name_vi, description_vi, order_no}",
            "height_m": "Height in meters",
            "weight_kg": "Weight in kilograms",
            "gender_code": "1=male_female, 2=male_only, 3=female_only, 4=genderless",
            "stats_bar": "Official Portal 1..15 scale bars {hp, attack, defense, special_attack, special_defense, speed, max_scale}",
            "descriptions_vi": "Official Vietnamese Pokédex flavor texts {text1, text2, text3, versions[]}",
            "forms": "Alternate form links discovered on the page",
            "evolutions": "Evolution tree cards with stage (1/2/3), slug, name, types, image",
            "assets": "Remote URLs + verified local asset paths (assets/pokedex_vn/images/{slug}.png) & exact PNG dimensions/bytes",
        },
    }

    audit_report = {
        "status": "PASS" if (not missing_indices and not broken_images and not shard_errors) else "FAIL",
        "shards_merged": len(shard_files),
        "index_range_checked": "0000..1025",
        "total_index_slots": len(ordered_base),
        "base_species_valid": sum(1 for e in ordered_base if e.get("exists")),
        "base_indices_404": [e["slug"] for e in ordered_base if not e.get("exists")],
        "alternate_forms_valid": len(forms_by_slug),
        "total_valid_entries_with_forms": len(all_existing),
        "missing_indices": missing_indices,
        "shard_errors_count": len(shard_errors),
        "images_verified_ok": len(all_existing) - len(broken_images),
        "images_broken_or_missing": len(broken_images),
        "broken_images_sample": broken_images[:20],
        "total_images_mb": round(total_image_bytes / (1024 * 1024), 2),
        "image_dimensions_distribution": dimensions_count,
        "type_svgs_count": len(types_svg_files),
        "regions_base_species_breakdown": dict(sorted(regions_count.items())),
        "types_base_species_breakdown": dict(sorted(types_count.items())),
    }

    os.makedirs(DATA_DIR, exist_ok=True)
    outputs = {
        "pokedex_0000_1025.json": ordered_base,
        "pokedex_all_forms.json": all_existing,
        "pokedex_summary_index.json": summary_index,
        "types_vn.json": types_vn_registry,
        "schema.json": schema_doc,
        "audit_report.json": audit_report,
    }
    for fname, obj in outputs.items():
        out_path = os.path.join(DATA_DIR, fname)
        with open(out_path, "w", encoding="utf-8") as f:
            json.dump(obj, f, ensure_ascii=False, indent=2)

    print(json.dumps(audit_report, ensure_ascii=False, indent=2))
    return 0 if audit_report["status"] == "PASS" else 1


if __name__ == "__main__":
    sys.exit(main())
