"""Scrape Wikipedia for real bird metadata and update birds.json in-place.

Run from backend/:
    python scripts/scrape_birds.py [--force] [--start N]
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

STATUS_MAP = {
    "least concern": "Least Concern", "lc": "Least Concern",
    "near threatened": "Near Threatened", "nt": "Near Threatened",
    "vulnerable": "Vulnerable", "vu": "Vulnerable",
    "endangered": "Endangered", "en": "Endangered",
    "critically endangered": "Critically Endangered", "cr": "Critically Endangered",
    "extinct in the wild": "Extinct in Wild", "ew": "Extinct in Wild",
    "extinct": "Extinct", "ex": "Extinct",
    "data deficient": "Data Deficient", "dd": "Data Deficient",
    "secure": "Least Concern",
}

HABITAT_KEYWORDS = [
    ("rainforest", "Rainforest"), ("rain forest", "Rainforest"),
    ("wetland", "Wetland"), ("marsh", "Wetland"), ("swamp", "Wetland"),
    ("lake", "Lake"), ("pond", "Lake"), ("ocean", "Lake"),
    ("coast", "Lake"), ("shore", "Lake"), ("bay", "Lake"), ("estuar", "Lake"),
    ("cliff", "Cliff"), ("rocky", "Cliff"), ("canyon", "Cliff"),
    ("urban", "Urban"), ("city", "Urban"), ("suburb", "Urban"),
    ("garden", "Garden"), ("park", "Garden"),
    ("grassland", "Field"), ("prairie", "Field"), ("field", "Field"),
    ("shrub", "Field"), ("desert", "Field"), ("sagebrush", "Field"),
    ("forest", "Forest"), ("conifer", "Forest"), ("boreal", "Forest"),
    ("woodland", "Woodland"), ("wood", "Woodland"), ("deciduous", "Woodland"),
]

DIET_KEYWORDS = [
    ("insect", "Insectivore"), ("invertebrate", "Insectivore"),
    ("nectar", "Nectarivore"), ("pollen", "Nectarivore"),
    ("fish", "Piscivore"),
    ("fruit", "Frugivore"), ("berry", "Frugivore"),
    ("seed", "Granivore"), ("grain", "Granivore"), ("nut", "Granivore"),
    ("mammal", "Carnivore"), ("rodent", "Carnivore"), ("carni", "Carnivore"),
    ("reptile", "Carnivore"), ("amphibian", "Carnivore"),
    ("omniv", "Omnivore"),
]


def wiki_page(name: str) -> tuple[BeautifulSoup | None, str]:
    """Fetch full parsed Wikipedia page. Returns (soup, plain_text)."""
    for title in [name, name + " (bird)"]:
        r = SESSION.get("https://en.wikipedia.org/w/api.php", params={
            "action": "parse", "format": "json", "prop": "text",
            "page": title, "redirects": 1,
        }, timeout=20)
        if r.status_code != 200:
            continue
        html = r.json().get("parse", {}).get("text", {}).get("*", "")
        if not html or "may refer to" in html[:500]:
            continue
        soup = BeautifulSoup(html, "html.parser")
        plain = soup.get_text(" ")
        return soup, plain
    return None, ""


def wiki_summary(name: str) -> str:
    """Fetch first paragraph from REST summary endpoint."""
    for slug in [name.replace(" ", "_"), name.replace(" ", "_") + "_(bird)"]:
        r = SESSION.get(f"https://en.wikipedia.org/api/rest_v1/page/summary/{slug}", timeout=10)
        if r.status_code == 200:
            extract = r.json().get("extract", "")
            if extract and len(extract) > 50:
                return extract
    return ""


def infobox_next_value(rows: list, label: str) -> str:
    """Wikipedia bird infoboxes put the label in a <th> and value in the NEXT row's <td>."""
    for i, row in enumerate(rows):
        th = row.find("th")
        if th and label.lower() in th.get_text(" ", strip=True).lower():
            # Scan forward for first non-empty td
            for nrow in rows[i+1:i+4]:
                td = nrow.find("td")
                if td:
                    val = td.get_text(" ", strip=True)
                    if val:
                        return val
    return ""


def parse_cm(text: str) -> float | None:
    text = text.replace("\u2013", "-").replace("\u2212", "-").replace("\u00a0", " ")
    # "23–28 cm" → take midpoint; "23 cm" → take as is
    m = re.search(r"([\d.]+)\s*[–\-]\s*([\d.]+)\s*cm", text)
    if m:
        return round((float(m.group(1)) + float(m.group(2))) / 2, 1)
    m = re.search(r"([\d.]+)\s*cm", text)
    if m:
        return round(float(m.group(1)), 1)
    # inches fallback
    m = re.search(r"([\d.]+)\s*[–\-]\s*([\d.]+)\s*in", text)
    if m:
        return round(((float(m.group(1)) + float(m.group(2))) / 2) * 2.54, 1)
    m = re.search(r"([\d.]+)\s*in\b", text)
    if m:
        return round(float(m.group(1)) * 2.54, 1)
    return None


def parse_status(text: str) -> str:
    t = text.lower()
    for key, label in STATUS_MAP.items():
        if key in t:
            return label
    return ""


def classify(text: str, keywords: list) -> str:
    t = text.lower()
    for kw, cat in keywords:
        if kw in t:
            return cat
    return ""


def scrape(name: str) -> dict:
    result: dict = {}

    # — Blurb from REST summary (fast, reliable) —
    extract = wiki_summary(name)
    if extract:
        sentences = re.split(r"(?<=[.!?])\s+", extract.strip())
        # First 1-2 sentences, capped at 280 chars
        blurb = sentences[0]
        if len(blurb) < 120 and len(sentences) > 1:
            blurb = blurb + " " + sentences[1]
        result["blurb"] = blurb[:280]

    # — Full page for infobox + body text —
    soup, plain = wiki_page(name)
    if not soup:
        return result

    ib = soup.find("table", class_="infobox")
    if ib:
        rows = ib.find_all("tr")

        # Scientific name — "Binomial name" section
        sci_raw = infobox_next_value(rows, "Binomial name")
        if not sci_raw:
            sci_raw = infobox_next_value(rows, "Species")
        if sci_raw:
            # Extract first two words (Genus species), strip footnotes/author
            words = sci_raw.split()
            genus = next((w for w in words if re.match(r"[A-Z][a-z]+", w)), "")
            spec  = next((w for w in words[words.index(genus)+1:] if re.match(r"[a-z]+", w)), "") if genus and genus in words else ""
            if genus and spec:
                result["sci"] = f"{genus} {spec}"

        # Conservation status
        status_raw = infobox_next_value(rows, "Conservation status")
        if status_raw:
            result["status"] = parse_status(status_raw)

        # Size / length — try infobox rows first
        for label in ("Length", "Body length", "Total length", "Size"):
            v = infobox_next_value(rows, label)
            if v:
                cm = parse_cm(v)
                if cm:
                    result["size"] = cm
                    break

        # Wingspan
        ws = infobox_next_value(rows, "Wingspan")
        if ws:
            cm = parse_cm(ws)
            if cm:
                result["wingspan"] = cm

    # — Fallback: parse size/wingspan from article text if not found in infobox —
    if "size" not in result:
        m = re.search(r"(?:length|long)[^\d]{0,20}([\d.]+)\s*(?:[–\-]\s*([\d.]+)\s*)?cm", plain, re.I)
        if m:
            lo, hi = float(m.group(1)), float(m.group(2) or m.group(1))
            result["size"] = round((lo + hi) / 2, 1)
    if "wingspan" not in result:
        m = re.search(r"wingspan[^\d]{0,20}([\d.]+)\s*(?:[–\-]\s*([\d.]+)\s*)?cm", plain, re.I)
        if m:
            lo, hi = float(m.group(1)), float(m.group(2) or m.group(1))
            result["wingspan"] = round((lo + hi) / 2, 1)

    # — Habitat and diet from article body —
    # Look at first 2000 chars for habitat/diet clues
    snippet = plain[:3000].lower()
    result["habitat"] = classify(snippet, HABITAT_KEYWORDS)
    result["diet"]    = classify(snippet, DIET_KEYWORDS)

    return result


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
        if not args.force and bird.get("sci"):
            print(f"[{i+1:3}/{total}] skip  {bird['name']}")
            continue

        print(f"[{i+1:3}/{total}] fetch {bird['name']} ...", end=" ", flush=True)
        data = scrape(bird["name"])

        for key in ("sci", "blurb", "status", "habitat", "diet"):
            if data.get(key):
                bird[key] = data[key]
        for key in ("size", "wingspan"):
            if data.get(key) is not None:
                bird[key] = data[key]

        print(f"sci={bird.get('sci','—'):30s} size={bird.get('size','—')}cm  status={bird.get('status','—')}")
        SEED.write_text(json.dumps(birds, indent=2, ensure_ascii=False), encoding="utf-8")
        time.sleep(0.4)

    print(f"\nDone — {SEED}")


if __name__ == "__main__":
    main()
