"""Fetch verified canonical Pokemon data from public PokeAPI v2 into docs/plan/data/.

Fetches:
- All 18 Types + exact damage relations (18x18 effectiveness matrix)
- 181 Pokemon (#001-#151 Kanto + 30 iconic Cross-Gen evolutions & multi-gen fan favorites)
  with exact Base Stats, Types, Abilities (normal + hidden), Capture Rate, Evolution Chains,
  Legendary/Mythical flags, and Level-Up / Key Moves
- All canonical Moves needed to cover all 18 types thoroughly (300+ moves)
- All Abilities referenced by the 181 Pokemon
"""

from __future__ import annotations

import json
import os
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
from typing import Any

BASE_URL = "https://pokeapi.co/api/v2"
HEADERS = {"User-Agent": "PokemonGameDesignPlanner/1.0 (+local-dev)"}
OUT_DIR = Path(r"e:\Project\Pokemon\docs\plan\data")

TYPES_18 = [
    "normal", "fire", "water", "grass", "electric", "ice",
    "fighting", "poison", "ground", "flying", "psychic", "bug",
    "rock", "ghost", "dragon", "dark", "steel", "fairy",
]

KANTO_IDS = list(range(1, 152))
EXPANSION_IDS = [
    # 21 Kanto Cross-Gen Evolutions
    169, 182, 186, 196, 197, 208, 212, 230, 233, 242,
    462, 464, 465, 466, 467, 470, 471, 474, 700, 900, 979,
    # 9 Iconic Multi-Gen Fan Favorites & Rare/Boss Representatives
    248, 282, 359, 376, 445, 448, 658, 778, 887,
]
ALL_POKEMON_IDS = KANTO_IDS + EXPANSION_IDS  # 181 total

# Extra iconic / competitive / TM / status / weather / terrain moves to guarantee >=15 per type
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
]


def fetch_json(url: str, retries: int = 4) -> dict[str, Any]:
    last_err: Exception | None = None
    for attempt in range(retries):
        try:
            req = urllib.request.Request(url, headers=HEADERS)
            with urllib.request.urlopen(req, timeout=20) as resp:
                return json.loads(resp.read().decode("utf-8"))
        except Exception as exc:  # noqa: BLE001
            last_err = exc
            time.sleep(0.4 * (attempt + 1))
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


def summarize_evo_chain(chain_node: dict[str, Any]) -> list[str]:
    lines: list[str] = []

    def _walk(node: dict[str, Any], path: list[str]) -> None:
        sp = node["species"]["name"]
        details = node.get("evolution_details") or []
        if details and path:
            d = details[0]
            conds = []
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
            if trig == "trade":
                conds.insert(0, "Trade")
            elif not conds and trig:
                conds.append(trig)
            label = f"{sp} ({', '.join(conds)})"
        else:
            label = sp
        next_path = path + [label]
        if not node.get("evolves_to"):
            lines.append(" -> ".join(next_path))
        else:
            for child in node["evolves_to"]:
                _walk(child, next_path)

    _walk(chain_node, [])
    return lines


def fetch_pokemon_roster() -> tuple[list[dict[str, Any]], set[str], set[str]]:
    def _one(pid: int) -> dict[str, Any]:
        p = fetch_json(f"{BASE_URL}/pokemon/{pid}")
        sp = fetch_json(f"{BASE_URL}/pokemon-species/{pid}")
        stats = {s["stat"]["name"]: s["base_stat"] for s in p["stats"]}
        bst = sum(stats.values())
        types = [t["type"]["name"] for t in sorted(p["types"], key=lambda x: x["slot"])]
        abilities = [
            {"name": a["ability"]["name"], "is_hidden": a["is_hidden"]}
            for a in sorted(p["abilities"], key=lambda x: x["slot"])
        ]
        # Extract best canonical level-up moves (prefer scar/violet, firered-leafgreen, or latest)
        preferred_vg = [
            "scarlet-violet", "sword-shield", "ultra-sun-ultra-moon",
            "omega-ruby-alpha-sapphire", "firered-leafgreen", "red-blue",
        ]
        lvl_moves: dict[str, int] = {}
        for m in p["moves"]:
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

        sorted_lvl_moves = [
            {"level": lv, "move": mn}
            for mn, lv in sorted(lvl_moves.items(), key=lambda x: (x[1], x[0]))
        ]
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

        return {
            "id": pid,
            "name": p["name"],
            "display_name": p["name"].replace("-", " ").title(),
            "is_kanto": pid <= 151,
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
            "capture_rate": sp.get("capture_rate"),
            "base_happiness": sp.get("base_happiness"),
            "growth_rate": (sp.get("growth_rate") or {}).get("name"),
            "habitat": (sp.get("habitat") or {}).get("name"),
            "is_legendary": sp.get("is_legendary", False),
            "is_mythical": sp.get("is_mythical", False),
            "genus_en": en_genus,
            "flavor_en": en_flavor,
            "evolution_chain_url": (sp.get("evolution_chain") or {}).get("url"),
            "level_up_moves": sorted_lvl_moves,
        }

    roster: list[dict[str, Any]] = []
    with ThreadPoolExecutor(max_workers=10) as ex:
        futures = {ex.submit(_one, pid): pid for pid in ALL_POKEMON_IDS}
        for fut in as_completed(futures):
            roster.append(fut.result())

    roster.sort(key=lambda x: x["id"])

    # Fetch unique evolution chains
    evo_urls = sorted({r["evolution_chain_url"] for r in roster if r["evolution_chain_url"]})
    evo_cache: dict[str, list[str]] = {}
    with ThreadPoolExecutor(max_workers=10) as ex:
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

    return roster, ability_names, move_names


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
        return {
            "id": d["id"],
            "name": d["name"],
            "display_name": d["name"].replace("-", " ").title(),
            "type": (d.get("type") or {}).get("name"),
            "category": (d.get("damage_class") or {}).get("name"),
            "power": d.get("power"),
            "accuracy": d.get("accuracy"),
            "pp": d.get("pp"),
            "priority": d.get("priority", 0),
            "target": (d.get("target") or {}).get("name"),
            "ailment": (meta.get("ailment") or {}).get("name"),
            "ailment_chance": meta.get("ailment_chance", 0),
            "effect_chance": d.get("effect_chance"),
            "effect_en": effect,
        }

    moves: list[dict[str, Any]] = []
    with ThreadPoolExecutor(max_workers=12) as ex:
        futs = [ex.submit(_one, m) for m in sorted(move_names)]
        for fut in as_completed(futs):
            res = fut.result()
            if res and res["type"] in TYPES_18:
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
            "effect_en": effect,
        }

    abilities: list[dict[str, Any]] = []
    with ThreadPoolExecutor(max_workers=10) as ex:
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

    print(f"2/4 Fetching {len(ALL_POKEMON_IDS)} Pokemon species, stats, abilities, evolutions, learnsets...")
    roster, ability_names, move_names = fetch_pokemon_roster()
    (OUT_DIR / "pokemon_roster.json").write_text(
        json.dumps(roster, indent=2, ensure_ascii=False), encoding="utf-8"
    )

    # Keep all EXTRA_KEY_MOVES + moves used across roster (cap at clean full set; usually ~450-550 moves)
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

    # Summary stats
    by_type = {t: 0 for t in TYPES_18}
    for m in moves:
        by_type[m["type"]] += 1

    print(f"DONE in {time.time() - t0:.1f}s!")
    print(f"Types: {len(types_payload['types'])} (matrix 18x18)")
    print(f"Pokemon: {len(roster)} (Kanto: {sum(1 for r in roster if r['is_kanto'])}, Expansion: {sum(1 for r in roster if not r['is_kanto'])})")
    print(f"Moves: {len(moves)} | Per-type min={min(by_type.values())}, max={max(by_type.values())}")
    print(f"Abilities: {len(abilities)}")


if __name__ == "__main__":
    main()
