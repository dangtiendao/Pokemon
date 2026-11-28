"""Assemble e:\\Project\\Pokemon\\docs\\plan\\01_storyline_canon.md and run strict canonical validation."""

from __future__ import annotations

import sys
from pathlib import Path

from storyline_chapters_0_5 import build_chapters_0_to_5
from storyline_chapters_6_10 import build_chapters_6_to_10_and_part4
from storyline_lib import CanonicalDB
from storyline_part1_2 import build_header_and_part1, build_part2_characters

OUT_PATH = Path(r"e:\Project\Pokemon\docs\plan\01_storyline_canon.md")


def main() -> int:
    db = CanonicalDB()

    sections = [
        build_header_and_part1(db),
        build_part2_characters(db),
        build_chapters_0_to_5(db),
        build_chapters_6_to_10_and_part4(db),
    ]
    full_md = "\n".join(sections).strip() + "\n"

    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUT_PATH.write_text(full_md, encoding="utf-8")

    errors = db.validate_output(full_md)
    line_count = len(full_md.splitlines())
    char_count = len(full_md)

    print(f"Generated: {OUT_PATH}")
    print(f"Lines: {line_count} | Characters: {char_count}")
    print(f"Battles rendered: {db.battle_count}")
    print(f"Unique Pokemon verified: {len(db.audit_pokemon_used)}")
    print(f"Unique Moves verified: {len(db.audit_moves_used)}")
    print(f"Unique Abilities verified: {len(db.audit_abilities_used)}")

    if errors:
        print("\nVALIDATION FAILED:")
        for err in errors:
            print("  -", err)
        return 1

    print("\nVALIDATION PASSED: 100% canonical match with JSON databases & zero prohibited patterns!")
    return 0


if __name__ == "__main__":
    sys.exit(main())
