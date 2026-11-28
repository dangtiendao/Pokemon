"""Fetch verified canonical Pokemon data from public PokeAPI v2 into docs/plan/data/.

Fetches:
- All 18 Types + exact damage relations (18x18 effectiveness matrix)
- All 1,025 National Pokemon (#0001-#1025) with exact Base Stats, Types, Abilities
  (normal + hidden), Capture Rate, Evolution Chains (Gen 1-9 conditions),
  Legendary/Mythical flags, and Level-Up Moves
- Alternate Forms (Mega, Gigantamax, Regional Alola/Galar/Hisui/Paldea, Special Forms)
  into docs/plan/data/pokemon_forms.json
- All canonical Moves referenced by the 1,025 Pokemon + EXTRA_KEY_MOVES (with stat_changes & meta)
- All canonical Abilities referenced by the 1,025 Pokemon + Alternate Forms
"""

from __future__ import annotations

import hashlib
import json
import os
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
from typing import Any

BASE_URL = "https://pokeapi.co/api/v2"
HEADERS = {"User-Agent": "PokemonGameDesignPlanner/2.0 (+local-dev)"}
OUT_DIR = Path(r"e:\Project\Pokemon\docs\plan\data")
CACHE_DIR = Path(
    os.environ.get(
        "POKEAPI_CACHE_DIR",
        r"C:\Users\asus\.gemini\antigravity\brain\6a4da7d2-8182-4bea-afac-bbd100c7c547\scratch\pokeapi_cache",
    )
)

TYPES_18 = [
    "normal", "fire", "water", "grass", "electric", "ice",
    "fighting", "poison", "ground", "flying", "psychic", "bug",
    "rock", "ghost", "dragon", "dark", "steel", "fairy",
]

KANTO_IDS = list(range(1, 152))
ALL_POKEMON_IDS = list(range(1, 1026))  # Full 1,025 National Pokédex

GEN_REGION_MAP = {
    "generation-i": (1, "kanto"),
    "generation-ii": (2, "johto"),
    "generation-iii": (3, "hoenn"),
    "generation-iv": (4, "sinnoh"),
    "generation-v": (5, "unova"),
    "generation-vi": (6, "kalos"),
    "generation-vii": (7, "alola"),
    "generation-viii": (8, "galar"),
    "generation-ix": (9, "paldea"),
}

EXTRA_KEY_MOVES = [
    # Normal
    "tackle", "quick-attack", "hyper-beam", "body-slam", "return", "extreme-speed",
    "swords-dance", "protect", "substitute", "recover", "shell-smash", "rapid-spin",
    "explosion", "fake-out", "encore", "belly-drum", "tri-attack", "facade",
    # Fire
    "ember", "flamethrower", "fire-blast", "fire-punch", "flare-blitz", "overheat",
    "will-o-wisp", "sunny-day", "heat-wave", "sacred-fire", "fire-spin", "flame-charge",
    "mystical-fire", "lava-plume", "blast-burn",
    # Water
    "water-gun", "surf", "hydro-pump", "scald", "waterfall", "aqua-jet", "rain-dance",
    "ice-beam", "liquidation", "flip-turn", "water-shuriken", "hydro-cannon",
    "bubble-beam", "muddy-water", "crabhammer", "whirlpool",
    # Grass
    "vine-whip", "razor-leaf", "solar-beam", "giga-drain", "energy-ball", "leaf-blade",
    "power-whip", "spore", "sleep-powder", "leech-seed", "synthesis", "grassy-terrain",
    "frenzy-plant", "petal-dance", "leaf-storm", "bullet-seed",
    # Electric
    "thunder-shock", "thunderbolt", "thunder", "volt-switch", "thunder-wave",
    "wild-charge", "thunder-punch", "discharge", "volt-tackle", "electric-terrain",
    "electro-ball", "nuzzle", "spark", "charge-beam", "rising-voltage",
    # Ice
    "ice-shard", "blizzard", "icicle-crash", "freeze-dry", "aurora-veil", "hail",
    "snowscape", "ice-punch", "icy-wind", "sheer-cold", "triple-axel", "avalanche",
    "frost-breath", "haze",
    # Fighting
    "karate-chop", "brick-break", "close-combat", "aura-sphere", "focus-blast",
    "mach-punch", "drain-punch", "bulk-up", "superpower", "high-jump-kick",
    "cross-chop", "seismic-toss", "dynamic-punch", "body-press", "vacuum-wave",
    # Poison
    "poison-sting", "sludge-bomb", "sludge-wave", "poison-jab", "gunk-shot",
    "toxic", "toxic-spikes", "venoshock", "acid-armor", "coil", "clear-smog",
    "cross-poison", "baneful-bunker", "mortal-spin",
    # Ground
    "mud-slap", "earthquake", "earth-power", "dig", "bulldoze", "high-horsepower",
    "spikes", "sand-attack", "fissure", "scorching-sands", "drill-run", "bonemerang",
    "headlong-rush", "stomping-tantrum",
    # Flying
    "gust", "wing-attack", "aerial-ace", "air-slash", "hurricane", "brave-bird",
    "fly", "roost", "defog", "tailwind", "acrobatics", "dual-wingbeat", "drill-peck",
    "sky-attack", "bounce",
    # Psychic
    "confusion", "psychic", "psyshock", "calm-mind", "zen-headbutt", "future-sight",
    "trick-room", "psychic-terrain", "teleport", "hypnosis", "dream-eater",
    "psystrike", "amnesia", "light-screen", "reflect", "expanding-force", "agility",
    # Bug
    "bug-bite", "x-scissor", "bug-buzz", "u-turn", "megahorn", "quiver-dance",
    "sticky-web", "leech-life", "first-impression", "signal-beam", "pin-missile",
    "silver-wind", "lunge", "infestation",
    # Rock
    "rock-throw", "rock-slide", "stone-edge", "power-gem", "stealth-rock",
    "sandstorm", "rock-blast", "head-smash", "ancient-power", "rock-polish",
    "rock-tomb", "meteor-beam", "stone-axe", "accelerock",
    # Ghost
    "lick", "shadow-ball", "shadow-claw", "shadow-sneak", "poltergeist", "hex",
    "destiny-bond", "night-shade", "curse", "confuse-ray", "phantom-force",
    "rage-fist", "will-o-wisp", "ominous-wind", "bitter-malice",
    # Dragon
    "dragon-rage", "dragon-claw", "dragon-pulse", "outrage", "draco-meteor",
    "dragon-dance", "dragon-tail", "dragon-darts", "dragon-breath", "twister",
    "scale-shot", "breaking-swipe", "dragon-rush", "dual-chop",
    # Dark
    "bite", "crunch", "dark-pulse", "knock-off", "sucker-punch", "foul-play",
    "nasty-plot", "taunt", "pursuit", "night-slash", "throat-chop", "snarl",
    "memento", "parting-shot", "darkest-lariat", "kowtow-cleave",
    # Steel
    "metal-claw", "iron-head", "flash-cannon", "bullet-punch", "meteor-mash",
    "iron-tail", "steel-wing", "gyro-ball", "iron-defense", "shift-gear",
    "heavy-slam", "smart-strike", "steel-beam", "king-shield", "make-it-rain",
    # Fairy
    "fairy-wind", "dazzling-gleam", "moonblast", "play-rough", "draining-kiss",
    "misty-terrain", "charm", "moonlight", "disarming-voice", "spirit-break",
    "alluring-voice", "sweet-kiss", "aromatic-mist", "crafty-shield",
    # Gen 8-9 Regional TMs & Signature Moves
    "trailblaze", "chilling-water", "tera-blast", "grassy-glide", "coaching",
    "lash-out", "burning-jealousy", "corrosive-gas", "skitter-smack",
    "terrain-pulse", "misty-explosion", "temper-flare", "psychic-noise",
    "hard-press", "supercell-slam", "upper-hand", "dragon-cheer",
]


def fetch_json(url: str, retries: int = 5) -> dict[str, Any]:
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    key = hashlib.sha1(url.encode("utf-8")).hexdigest()
    cache_file = CACHE_DIR / f"{key}.json"
    if cache_file.is_file():
        try:
            return json.loads(cache_file.read_text(encoding="utf-8"))
        except Exception:  # noqa: BLE001
            pass

    last_err: Exception | None = None
    for attempt in range(retries):
        try:
            req = urllib.request.Request(url, headers=HEADERS)
            with urllib.request.urlopen(req, timeout=25) as resp:
                raw = resp.read().decode("utf-8")
            data = json.loads(raw)
            tmp = cache_file.with_suffix(".tmp")
            tmp.write_text(raw, encoding="utf-8")
            tmp.replace(cache_file)
            return data
        except Exception as exc:  # noqa: BLE001
            last_err = exc
            time.sleep(0.5 * (attempt + 1))
    raise RuntimeError(f"Failed to fetch {url}: {last_err}")


def fetch_types() -> dict[str, Any]:
    types_data: dict[str, Any] = {}
    matrix: dict[str, dict[str, float]] = {t: {d: 1.0 for d in TYPES_18} for t in TYPES_18}

    def _one(t: str) -> tuple[str, dict[str, Any]]:
        return t, fetch_json(f"{BASE_URL}/type/{t}")

    with ThreadPoolExecutor(max_workers=9) as ex:
        for t, data in [f.result() for f in [ex.submit(_one, x) for x in TYPES_18]]:
            rel = data["damage_relations"]
            d2 = [x["name"] for x in rel["double_damage_to"] if x["name"] in TYPES_18]
            h2 = [x["name"] for x in rel["half_damage_to"] if x["name"] in TYPES_18]
            n2 = [x["name"] for x in rel["no_damage_to"] if x["name"] in TYPES_18]
            for target in d2:
                matrix[t][target] = 2.0
            for target in h2:
                matrix[t][target] = 0.5
            for target in n2:
                matrix[t][target] = 0.0
            types_data[t] = {
                "name": t,
                "double_damage_to": d2,
                "half_damage_to": h2,
                "no_damage_to": n2,
                "double_damage_from": [x["name"] for x in rel["double_damage_from"] if x["name"] in TYPES_18],
                "half_damage_from": [x["name"] for x in rel["half_damage_from"] if x["name"] in TYPES_18],
                "no_damage_from": [x["name"] for x in rel["no_damage_from"] if x["name"] in TYPES_18],
            }
    return {"types": types_data, "matrix_18x18": matrix}


def format_evo_cond(d: dict[str, Any]) -> str:
    conds: list[str] = []
    trig = (d.get("trigger") or {}).get("name")
    if d.get("min_level"):
        conds.append(f"Lv.{d['min_level']}")
    if d.get("item"):
        conds.append(f"Item:{d['item']['name']}")
    if d.get("held_item"):
        conds.append(f"Hold:{d['held_item']['name']}")
    if d.get("min_happiness"):
        conds.append(f"Friendship>={d['min_happiness']}")
    if d.get("min_affection"):
        conds.append(f"Affection>={d['min_affection']}")
    if d.get("known_move"):
        conds.append(f"Move:{d['known_move']['name']}")
    if d.get("known_move_type"):
        conds.append(f"MoveType:{d['known_move_type']['name']}")
    if d.get("time_of_day"):
        conds.append(f"Time:{d['time_of_day']}")
    if d.get("gender") == 1:
        conds.append("Gender:female")
    elif d.get("gender") == 2:
        conds.append("Gender:male")
    if d.get("relative_physical_stats") is not None:
        rel = d["relative_physical_stats"]
        if rel > 0:
            conds.append("Stats:ATK>DEF")
        elif rel < 0:
            conds.append("Stats:DEF>ATK")
        else:
            conds.append("Stats:ATK=DEF")
    if d.get("needs_overworld_rain"):
        conds.append("Weather:rain")
    if d.get("turn_upside_down"):
        conds.append("Special:upside-down")
    if d.get("location"):
        conds.append(f"Loc:{d['location']['name']}")
    if d.get("party_species"):
        conds.append(f"Party:{d['party_species']['name']}")
    if d.get("party_type"):
        conds.append(f"PartyType:{d['party_type']['name']}")
    if trig == "trade":
        conds.insert(0, "Trade")
    elif not conds and trig:
        conds.append(trig)
    return ", ".join(conds)


def summarize_evo_chain(chain_node: dict[str, Any]) -> list[str]:
    lines: list[str] = []

    def _walk(node: dict[str, Any], path: list[str]) -> None:
        sp = node["species"]["name"]
        details = node.get("evolution_details") or []
        if details and path:
            for d in details:
                cond_str = format_evo_cond(d)
                label = f"{sp} ({cond_str})" if cond_str else sp
                next_path = path + [label]
                if not node.get("evolves_to"):
                    lines.append(" -> ".join(next_path))
                else:
                    for child in node["evolves_to"]:
                        _walk(child, next_path)
            return
        label = sp
        next_path = path + [label]
        if not node.get("evolves_to"):
            lines.append(" -> ".join(next_path))
        else:
            for child in node["evolves_to"]:
                _walk(child, next_path)

    _walk(chain_node, [])
    # Deduplicate while preserving order
    return list(dict.fromkeys(lines))


def extract_level_up_moves(p_data: dict[str, Any]) -> list[dict[str, Any]]:
    preferred_vg = [
        "scarlet-violet", "legends-arceus", "sword-shield",
        "ultra-sun-ultra-moon", "sun-moon", "omega-ruby-alpha-sapphire",
        "x-y", "black-2-white-2", "firered-leafgreen", "red-blue",
    ]
    lvl_moves: dict[str, int] = {}
    for m in p_data["moves"]:
        mname = m["move"]["name"]
        best_lv = None
        for vg in preferred_vg:
            for vgd in m["version_group_details"]:
                if (
                    vgd["version_group"]["name"] == vg
                    and vgd["move_learn_method"]["name"] == "level-up"
                ):
                    lv = vgd["level_learned_at"]
                    if best_lv is None or lv < best_lv:
                        best_lv = lv
            if best_lv is not None:
                break
        if best_lv is None:
            for vgd in m["version_group_details"]:
                if vgd["move_learn_method"]["name"] == "level-up":
                    lv = vgd["level_learned_at"]
                    if best_lv is None or lv < best_lv:
                        best_lv = lv
        if best_lv is not None:
            lvl_moves[mname] = best_lv

    return [
        {"level": lv, "move": mn}
        for mn, lv in sorted(lvl_moves.items(), key=lambda x: (x[1], x[0]))
    ]


def classify_form_kind(slug: str) -> str:
    if "-mega" in slug:
        return "mega"
    if "-gmax" in slug:
        return "gmax"
    if "-alola" in slug:
        return "regional_alola"
    if "-galar" in slug:
        return "regional_galar"
    if "-hisui" in slug:
        return "regional_hisui"
    if "-paldea" in slug:
        return "regional_paldea"
    return "battle_or_variant"


def fetch_pokemon_roster() -> tuple[list[dict[str, Any]], list[dict[str, Any]], set[str], set[str]]:
    variety_jobs: list[tuple[int, str, str]] = []

    def _one(pid: int) -> tuple[dict[str, Any], list[tuple[int, str, str]]]:
        p = fetch_json(f"{BASE_URL}/pokemon/{pid}")
        sp = fetch_json(f"{BASE_URL}/pokemon-species/{pid}")
        stats = {s["stat"]["name"]: s["base_stat"] for s in p["stats"]}
        bst = sum(stats.values())
        types = [t["type"]["name"] for t in sorted(p["types"], key=lambda x: x["slot"])]
        abilities = [
            {"name": a["ability"]["name"], "is_hidden": a["is_hidden"]}
            for a in sorted(p["abilities"], key=lambda x: x["slot"])
        ]
        sorted_lvl_moves = extract_level_up_moves(p)

        en_flavor = ""
        for ft in sp.get("flavor_text_entries", []):
            if ft["language"]["name"] == "en":
                en_flavor = " ".join(ft["flavor_text"].split())
                break
        en_genus = ""
        for g in sp.get("genera", []):
            if g["language"]["name"] == "en":
                en_genus = g["genus"]
                break

        gen_name = (sp.get("generation") or {}).get("name", "generation-i")
        gen_num, region_id = GEN_REGION_MAP.get(gen_name, (1, "kanto"))
        if pid >= 899 and pid <= 905:
            region_id = "hisui"

        local_varieties: list[tuple[int, str, str]] = []
        for v in sp.get("varieties", []):
            if not v.get("is_default"):
                v_name = v["pokemon"]["name"]
                v_url = v["pokemon"]["url"]
                local_varieties.append((pid, v_name, v_url))

        entry = {
            "id": pid,
            "name": p["name"],
            "display_name": p["name"].replace("-", " ").title(),
            "is_kanto": pid <= 151,
            "generation": gen_num,
            "region_id": region_id,
            "types": types,
            "base_stats": {
                "hp": stats["hp"],
                "atk": stats["attack"],
                "def": stats["defense"],
                "spa": stats["special-attack"],
                "spd": stats["special-defense"],
                "spe": stats["speed"],
                "bst": bst,
            },
            "abilities": abilities,
            "capture_rate": sp.get("capture_rate") or 45,
            "base_happiness": sp.get("base_happiness") if sp.get("base_happiness") is not None else 50,
            "growth_rate": (sp.get("growth_rate") or {}).get("name") or "medium",
            "habitat": (sp.get("habitat") or {}).get("name"),
            "is_legendary": sp.get("is_legendary", False),
            "is_mythical": sp.get("is_mythical", False),
            "genus_en": en_genus or "Pokémon",
            "flavor_en": en_flavor or f"Canonical Pokédex entry for {p['name']}.",
            "evolution_chain_url": (sp.get("evolution_chain") or {}).get("url"),
            "level_up_moves": sorted_lvl_moves,
        }
        return entry, local_varieties

    roster: list[dict[str, Any]] = []
    with ThreadPoolExecutor(max_workers=16) as ex:
        futures = {ex.submit(_one, pid): pid for pid in ALL_POKEMON_IDS}
        done = 0
        for fut in as_completed(futures):
            entry, vlist = fut.result()
            roster.append(entry)
            variety_jobs.extend(vlist)
            done += 1
            if done % 150 == 0:
                print(f"   fetched {done}/{len(ALL_POKEMON_IDS)} base species...")

    roster.sort(key=lambda x: x["id"])

    # Fetch alternate forms (varieties)
    def _one_form(job: tuple[int, str, str]) -> dict[str, Any] | None:
        base_id, slug, url = job
        try:
            vp = fetch_json(url)
        except Exception:  # noqa: BLE001
            return None
        stats = {s["stat"]["name"]: s["base_stat"] for s in vp["stats"]}
        bst = sum(stats.values())
        types = [t["type"]["name"] for t in sorted(vp["types"], key=lambda x: x["slot"])]
        abilities = [
            {"name": a["ability"]["name"], "is_hidden": a["is_hidden"]}
            for a in sorted(vp["abilities"], key=lambda x: x["slot"])
        ]
        sprites = vp.get("sprites") or {}
        home = (sprites.get("other") or {}).get("home") or {}
        sprite_url = home.get("front_default") or sprites.get("front_default") or ""
        shiny_url = home.get("front_shiny") or sprites.get("front_shiny") or ""
        return {
            "id": slug,
            "species_id": base_id,
            "pokeapi_id": vp["id"],
            "display_name": slug.replace("-", " ").title(),
            "form_kind": classify_form_kind(slug),
            "types": types,
            "base_stats": {
                "hp": stats["hp"],
                "atk": stats["attack"],
                "def": stats["defense"],
                "spa": stats["special-attack"],
                "spd": stats["special-defense"],
                "spe": stats["speed"],
                "bst": bst,
            },
            "abilities": abilities,
            "level_up_moves": extract_level_up_moves(vp),
            "remote_sprite_normal": sprite_url,
            "remote_sprite_shiny": shiny_url,
        }

    forms: list[dict[str, Any]] = []
    print(f"   fetching {len(variety_jobs)} alternate forms/varieties...")
    with ThreadPoolExecutor(max_workers=16) as ex:
        futs = [ex.submit(_one_form, j) for j in variety_jobs]
        for fut in as_completed(futs):
            res = fut.result()
            if res and all(t in TYPES_18 for t in res["types"]):
                forms.append(res)
    forms.sort(key=lambda x: (x["species_id"], x["id"]))

    # Fetch unique evolution chains
    evo_urls = sorted({r["evolution_chain_url"] for r in roster if r["evolution_chain_url"]})
    evo_cache: dict[str, list[str]] = {}
    print(f"   fetching {len(evo_urls)} evolution chains...")
    with ThreadPoolExecutor(max_workers=16) as ex:
        futs = {ex.submit(fetch_json, u): u for u in evo_urls}
        for fut in as_completed(futs):
            u = futs[fut]
            evo_cache[u] = summarize_evo_chain(fut.result()["chain"])

    ability_names: set[str] = set()
    move_names: set[str] = set(EXTRA_KEY_MOVES)
    for r in roster:
        r["evolution_chain"] = evo_cache.get(r["evolution_chain_url"], [r["name"]])
        r.pop("evolution_chain_url", None)
        for a in r["abilities"]:
            ability_names.add(a["name"])
        for m in r["level_up_moves"]:
            move_names.add(m["move"])

    for fm in forms:
        for a in fm["abilities"]:
            ability_names.add(a["name"])
        for m in fm["level_up_moves"]:
            move_names.add(m["move"])

    return roster, forms, ability_names, move_names


def fetch_moves(move_names: set[str]) -> list[dict[str, Any]]:
    def _one(mname: str) -> dict[str, Any] | None:
        try:
            d = fetch_json(f"{BASE_URL}/move/{mname}")
        except Exception:  # noqa: BLE001
            return None
        effect = ""
        for e in d.get("effect_entries", []):
            if e["language"]["name"] == "en":
                effect = e.get("short_effect") or e.get("effect") or ""
                effect = effect.replace("$effect_chance", str(d.get("effect_chance") or ""))
                effect = " ".join(effect.split())
                break
        if not effect:
            for ft in d.get("flavor_text_entries", []):
                if ft["language"]["name"] == "en":
                    effect = " ".join(ft["flavor_text"].split())
                    break
        meta = d.get("meta") or {}
        stat_changes = [
            {"stat": sc["stat"]["name"], "change": sc["change"]}
            for sc in d.get("stat_changes", [])
            if sc.get("stat") and sc.get("change")
        ]
        return {
            "id": d["id"],
            "name": d["name"],
            "display_name": d["name"].replace("-", " ").title(),
            "type": (d.get("type") or {}).get("name"),
            "category": (d.get("damage_class") or {}).get("name"),
            "power": d.get("power"),
            "accuracy": d.get("accuracy"),
            "pp": d.get("pp") or 10,
            "priority": d.get("priority", 0),
            "target": (d.get("target") or {}).get("name") or "selected-pokemon",
            "ailment": (meta.get("ailment") or {}).get("name") or "none",
            "ailment_chance": meta.get("ailment_chance", 0),
            "effect_chance": d.get("effect_chance"),
            "effect_en": effect,
            "stat_changes": stat_changes,
            "drain": meta.get("drain", 0),
            "healing": meta.get("healing", 0),
            "flinch_chance": meta.get("flinch_chance", 0),
            "min_hits": meta.get("min_hits"),
            "max_hits": meta.get("max_hits"),
            "crit_rate": meta.get("crit_rate", 0),
            "stat_chance": meta.get("stat_chance", 0),
        }

    moves: list[dict[str, Any]] = []
    with ThreadPoolExecutor(max_workers=16) as ex:
        futs = [ex.submit(_one, m) for m in sorted(move_names)]
        for fut in as_completed(futs):
            res = fut.result()
            if res and res["type"] in TYPES_18 and res["category"] in ("physical", "special", "status"):
                moves.append(res)
    moves.sort(key=lambda x: (TYPES_18.index(x["type"]), -(x["power"] or 0), x["name"]))
    return moves


def fetch_abilities(ability_names: set[str]) -> list[dict[str, Any]]:
    def _one(aname: str) -> dict[str, Any] | None:
        try:
            d = fetch_json(f"{BASE_URL}/ability/{aname}")
        except Exception:  # noqa: BLE001
            return None
        effect = ""
        for e in d.get("effect_entries", []):
            if e["language"]["name"] == "en":
                effect = " ".join((e.get("short_effect") or e.get("effect") or "").split())
                break
        if not effect:
            for ft in d.get("flavor_text_entries", []):
                if ft["language"]["name"] == "en":
                    effect = " ".join(ft["flavor_text"].split())
                    break
        return {
            "id": d["id"],
            "name": d["name"],
            "display_name": d["name"].replace("-", " ").title(),
            "effect_en": effect or f"Ability {d['name']}.",
        }

    abilities: list[dict[str, Any]] = []
    with ThreadPoolExecutor(max_workers=16) as ex:
        futs = [ex.submit(_one, a) for a in sorted(ability_names)]
        for fut in as_completed(futs):
            res = fut.result()
            if res:
                abilities.append(res)
    abilities.sort(key=lambda x: x["name"])
    return abilities


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    t0 = time.time()

    print("1/4 Fetching 18 canonical Types & 18x18 effectiveness matrix...")
    types_payload = fetch_types()
    (OUT_DIR / "types_18.json").write_text(
        json.dumps(types_payload, indent=2, ensure_ascii=False), encoding="utf-8"
    )

    print(f"2/4 Fetching {len(ALL_POKEMON_IDS)} Pokemon species, forms, abilities, evolutions, learnsets...")
    roster, forms, ability_names, move_names = fetch_pokemon_roster()
    (OUT_DIR / "pokemon_roster.json").write_text(
        json.dumps(roster, indent=2, ensure_ascii=False), encoding="utf-8"
    )
    (OUT_DIR / "pokemon_forms.json").write_text(
        json.dumps(forms, indent=2, ensure_ascii=False), encoding="utf-8"
    )

    print(f"3/4 Fetching {len(move_names)} canonical Moves...")
    moves = fetch_moves(move_names)
    (OUT_DIR / "moves_database.json").write_text(
        json.dumps(moves, indent=2, ensure_ascii=False), encoding="utf-8"
    )

    print(f"4/4 Fetching {len(ability_names)} canonical Abilities...")
    abilities = fetch_abilities(ability_names)
    (OUT_DIR / "abilities_database.json").write_text(
        json.dumps(abilities, indent=2, ensure_ascii=False), encoding="utf-8"
    )

    by_type = {t: 0 for t in TYPES_18}
    for m in moves:
        by_type[m["type"]] += 1

    print(f"DONE in {time.time() - t0:.1f}s!")
    print(f"Types: {len(types_payload['types'])} (matrix 18x18)")
    print(f"Pokemon: {len(roster)} (Kanto: {sum(1 for r in roster if r['is_kanto'])}, Expansion: {sum(1 for r in roster if not r['is_kanto'])})")
    print(f"Alternate Forms: {len(forms)}")
    print(f"Moves: {len(moves)} | Per-type min={min(by_type.values())}, max={max(by_type.values())}")
    print(f"Abilities: {len(abilities)}")


if __name__ == "__main__":
    main()
