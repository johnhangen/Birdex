"""Scrape Wikipedia range map image URLs and store in birds.json.

Run from backend/:
    python scripts/scrape_range_images.py [--force] [--start N]
"""

import argparse
import json
import re
import time
from pathlib import Path

import requests
from bs4 import BeautifulSoup

BACKEND = Path(__file__).resolve().parent.parent
SEED    = BACKEND / "src" / "data" / "birds.json"

SESSION = requests.Session()
SESSION.headers.update({"User-Agent": "Birdex/1.0 (field-index; educational)"})

SKIP_SRCS = ("iucn", "status", "oojs", "edit", "icon", "commons-logo")


def wiki_infobox(name: str) -> BeautifulSoup | None:
    for title in [name, name + " (bird)"]:
        r = SESSION.get("https://en.wikipedia.org/w/api.php", params={
            "action": "parse", "format": "json", "prop": "text",
            "page": title, "redirects": "1",
        }, timeout=20)
        if r.status_code == 429:
            print("rate-limited, sleeping 60s…", flush=True)
            time.sleep(60)
            r = SESSION.get("https://en.wikipedia.org/w/api.php", params={
                "action": "parse", "format": "json", "prop": "text",
                "page": title, "redirects": "1",
            }, timeout=20)
        if r.status_code != 200:
            continue
        try:
            html = r.json().get("parse", {}).get("text", {}).get("*", "")
        except Exception:
            continue
        if not html:
            continue
        soup = BeautifulSoup(html, "html.parser")
        ib = soup.find("table", class_="infobox")
        if ib:
            return ib
    return None


def find_range_image(ib: BeautifulSoup) -> str | None:
    imgs = ib.find_all("img")
    # Prefer any image with "map" or "range" or "distribu" in the src
    for img in imgs:
        src = img.get("src", "")
        src_lower = src.lower()
        if any(w in src_lower for w in ("map", "range", "distribu")):
            if not any(skip in src_lower for skip in SKIP_SRCS):
                return "https:" + src if src.startswith("//") else src

    # Fallback: last image in infobox that isn't a status/icon
    for img in reversed(imgs):
        src = img.get("src", "")
        src_lower = src.lower()
        if not any(skip in src_lower for skip in SKIP_SRCS):
            return "https:" + src if src.startswith("//") else src

    return None


def bigger(url: str, size: int = 500) -> str:
    """Swap the thumbnail size for a larger one."""
    return re.sub(r"/(\d+)px-", f"/{size}px-", url)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--force", action="store_true")
    ap.add_argument("--start", type=int, default=0)
    args = ap.parse_args()

    birds = json.loads(SEED.read_text(encoding="utf-8"))
    total = len(birds)

    for i, bird in enumerate(birds):
        if i < args.start:
            continue
        if not args.force and bird.get("range_image"):
            print(f"[{i+1:3}/{total}] skip  {bird['name']}")
            continue

        print(f"[{i+1:3}/{total}] fetch {bird['name']} ...", end=" ", flush=True)
        ib = wiki_infobox(bird["name"])
        if not ib:
            print("not found")
            continue

        url = find_range_image(ib)
        if url:
            bird["range_image"] = bigger(url)
            print(url[-60:])
        else:
            print("no map")

        SEED.write_text(json.dumps(birds, indent=2, ensure_ascii=False), encoding="utf-8")
        time.sleep(0.5)

    print(f"\nDone — {SEED}")


if __name__ == "__main__":
    main()
