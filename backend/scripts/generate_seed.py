"""Generate birds.json seed + empty na_birds/ folder tree from classes.txt.

Run from the backend/ directory:
    python scripts/generate_seed.py
"""
import json
import sys
from pathlib import Path

BACKEND = Path(__file__).resolve().parent.parent
CLASSES = BACKEND / "model" / "classes.txt"
SEED_OUT = BACKEND / "src" / "data" / "birds.json"
BIRDS_DIR = BACKEND / "na_birds"

# Fallback species list if classes.txt is missing — a handful of common NA birds
# so the app is still functional out of the box.
FALLBACK_SPECIES = [
    "American Robin", "Blue Jay", "Northern Cardinal", "Red-tailed Hawk",
    "Bald Eagle", "Mourning Dove", "American Goldfinch", "House Sparrow",
    "Black-capped Chickadee", "Northern Mockingbird", "Barn Swallow",
    "Great Blue Heron", "Mallard", "Wood Duck", "Canada Goose",
    "Pileated Woodpecker", "Downy Woodpecker", "Red-bellied Woodpecker",
    "Ruby-throated Hummingbird", "Common Loon", "Snowy Owl", "Barred Owl",
    "Peregrine Falcon", "Osprey", "Turkey Vulture", "Wild Turkey",
    "Ruffed Grouse", "Killdeer", "American Kestrel", "Cooper's Hawk",
]


def read_species() -> list[str]:
    if not CLASSES.exists():
        print(f"[warn] {CLASSES} not found; using fallback list", file=sys.stderr)
        return FALLBACK_SPECIES

    names: list[str] = []
    for line in CLASSES.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line:
            continue
        parts = line.split(" ", 1)
        if len(parts) == 2 and parts[0].isdigit():
            names.append(parts[1])
        else:
            names.append(line)
    return names


def slugify(name: str) -> str:
    return name.replace(" ", "_").replace("/", "_")


def main() -> None:
    species = read_species()
    print(f"[info] {len(species)} species")

    SEED_OUT.parent.mkdir(parents=True, exist_ok=True)
    BIRDS_DIR.mkdir(parents=True, exist_ok=True)

    entries = []
    for idx, name in enumerate(species):
        folder = slugify(name)
        entries.append({
            "id": idx,
            "name": name,
            "folder": folder,
            "sci": "",
            "habitat": "",
            "size": None,
            "wingspan": None,
            "rarity": "Common",
            "diet": "",
            "status": "",
            "song": "",
            "colors": ["#8b7355", "#c4a57b", "#d4b896"],
            "blurb": "",
            "facts": [],
            "sightings": 0,
        })
        (BIRDS_DIR / folder).mkdir(exist_ok=True)

    SEED_OUT.write_text(json.dumps(entries, indent=2), encoding="utf-8")
    print(f"[info] wrote {SEED_OUT}")
    print(f"[info] created {len(species)} folders under {BIRDS_DIR}")


if __name__ == "__main__":
    main()
