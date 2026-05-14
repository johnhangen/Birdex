"""Fetch bird photos from Wikipedia, remove bg, save as silhouette PNGs.

Run from backend/:
    python scripts/gen_silhouettes.py [--force] [--start N]

Outputs to backend/silhouettes/<folder>.png (transparent bg, dark bird shape).
"""

import argparse
import io
import json
import re
import time
from pathlib import Path

import requests
from bs4 import BeautifulSoup
from PIL import Image
from rembg import remove, new_session

BACKEND    = Path(__file__).resolve().parent.parent
SEED       = BACKEND / "src" / "data" / "birds.json"
SIL_DIR    = BACKEND / "silhouettes"
SIL_DIR.mkdir(exist_ok=True)

SESSION = requests.Session()
SESSION.headers.update({"User-Agent": "Birdex/1.0 (field-index; educational)"})

SKIP_SRCS = ("iucn", "status", "oojs", "edit", "icon", "map", "svg",
             "commons-logo", "wikidata", "question", "redirect")

# Load rembg model once
REMBG_SESSION = new_session("u2net")


def bigger(url: str, size: int = 500) -> str:
    return re.sub(r"/(\d+)px-", f"/{size}px-", url)


def get_photo_url(name: str) -> str | None:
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
        if not ib:
            continue
        for img in ib.find_all("img"):
            src = img.get("src", "")
            src_l = src.lower()
            if any(s in src_l for s in SKIP_SRCS):
                continue
            # Must be a real photo (jpg/jpeg/png, not svg/gif)
            if not re.search(r"\.(jpg|jpeg|png)", src_l):
                continue
            url = ("https:" + src) if src.startswith("//") else src
            return bigger(url)
    return None


def make_silhouette(img_bytes: bytes) -> bytes:
    result = remove(img_bytes, session=REMBG_SESSION)
    img = Image.open(io.BytesIO(result)).convert("RGBA")

    # Replace colour with dark neutral, keep alpha
    r, g, b, a = img.split()
    sil = Image.new("RGBA", img.size, (0, 0, 0, 0))
    sil.paste((28, 38, 48, 255), mask=a)

    buf = io.BytesIO()
    sil.save(buf, format="PNG", optimize=True)
    return buf.getvalue()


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
        dest = SIL_DIR / f"{bird['folder']}.png"
        if not args.force and dest.exists():
            print(f"[{i+1:3}/{total}] skip  {bird['name']}")
            continue

        print(f"[{i+1:3}/{total}] fetch {bird['name']} ...", end=" ", flush=True)
        photo_url = get_photo_url(bird["name"])
        if not photo_url:
            print("no photo")
            continue

        try:
            img_bytes = SESSION.get(photo_url, timeout=15).content
            for fallback_size in (320, 250, 160):
                if len(img_bytes) >= 2000:
                    break
                img_bytes = SESSION.get(bigger(photo_url, fallback_size), timeout=15).content
            if len(img_bytes) < 2000:
                print("too small, skip")
                continue
            try:
                Image.open(io.BytesIO(img_bytes)).load()
            except Exception:
                print("not an image, skip")
                continue
            sil_bytes = make_silhouette(img_bytes)
            dest.write_bytes(sil_bytes)
            print(f"ok ({len(sil_bytes)//1024}kb)")
        except Exception as e:
            print(f"error: {e}")

        time.sleep(0.3)

    print(f"\nDone — {SIL_DIR}")


if __name__ == "__main__":
    main()
