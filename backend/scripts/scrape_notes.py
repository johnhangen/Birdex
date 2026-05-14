"""Scrape Wikipedia for field notes (facts) and range text, update birds.json.

Run from backend/:
    python scripts/scrape_notes.py [--force] [--start N]
"""

import argparse
import json
import re
import time
from pathlib import Path

import requests
from bs4 import BeautifulSoup, Tag

BACKEND = Path(__file__).resolve().parent.parent
SEED    = BACKEND / "src" / "data" / "birds.json"

SESSION = requests.Session()
SESSION.headers.update({"User-Agent": "Birdex/1.0 (field-index; educational)"})

# Sections to use for fact extraction (first match wins)
FACT_SECTIONS   = ["description", "behavior", "ecology", "diet", "feeding",
                   "breeding", "nesting", "reproduction", "life history"]
RANGE_SECTIONS  = ["distribution", "range", "habitat", "distribution and habitat"]


def wiki_page(name: str) -> BeautifulSoup | None:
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
        if not html or "may refer to" in html[:500]:
            continue
        return BeautifulSoup(html, "html.parser")
    return None


def get_section_paras(soup: BeautifulSoup, keywords: list[str]) -> list[Tag]:
    """Return <p> tags that follow the first heading matching any keyword.

    Wikipedia's Parse API wraps headings in <div class="mw-heading"> elements;
    the content paragraphs are siblings of that div, not of the inner <h2>/<h3>.
    """
    root = soup.find("div", class_="mw-parser-output") or soup
    children = [c for c in root.children if isinstance(c, Tag)]

    for i, node in enumerate(children):
        # Match both old-style bare <h2>/<h3> and new-style <div class="mw-heading">
        is_heading = (
            (node.name in ("h2", "h3"))
            or ("mw-heading" in " ".join(node.get("class", [])))
        )
        if not is_heading:
            continue
        text = node.get_text(" ", strip=True).lower()
        if not any(kw in text for kw in keywords):
            continue
        # Gather following <p> siblings until next heading
        paras = []
        for sib in children[i + 1:]:
            sib_cls = " ".join(sib.get("class", []))
            if sib.name in ("h2", "h3") or "mw-heading" in sib_cls:
                break
            if sib.name == "p":
                paras.append(sib)
        if paras:
            return paras
    return []


def clean(text: str) -> str:
    text = re.sub(r"\[\d+\]", "", text)          # remove [1], [2] refs
    text = re.sub(r"\s+", " ", text).strip()
    return text


def extract_facts(soup: BeautifulSoup) -> list[str]:
    """Pick 3 interesting sentences from the article."""
    candidates = []

    # Try specific sections first, then fall back to all body paragraphs
    paras = get_section_paras(soup, FACT_SECTIONS)
    if not paras:
        root = soup.find("div", class_="mw-parser-output") or soup
        paras = [c for c in root.children if isinstance(c, Tag) and c.name == "p"]

    for p in paras[:15]:
        raw = clean(p.get_text(" ", strip=True))
        if len(raw) < 40:
            continue
        for sent in re.split(r"(?<=[.!?])\s+", raw):
            sent = sent.strip()
            if len(sent) < 40 or len(sent) > 220:
                continue
            # Prefer sentences with numbers or comparative language
            score = 0
            if re.search(r"\d", sent):
                score += 2
            if any(w in sent.lower() for w in ("only", "largest", "smallest", "fastest",
                    "can", "unique", "unlike", "remarkable", "unusual")):
                score += 1
            if sent[0].isupper():
                score += 1
            candidates.append((score, sent))

    # Sort descending, deduplicate, take top 3
    seen: set[str] = set()
    facts = []
    for _, sent in sorted(candidates, key=lambda x: -x[0]):
        key = sent[:60]
        if key not in seen:
            seen.add(key)
            facts.append(sent)
        if len(facts) == 3:
            break
    return facts


def extract_range(soup: BeautifulSoup) -> str:
    """Return a short range description from the distribution section."""
    paras = get_section_paras(soup, RANGE_SECTIONS)
    if not paras:
        return ""
    # Take first paragraph, clean it
    text = clean(paras[0].get_text(" ", strip=True))
    # Cap at ~300 chars at a sentence boundary
    if len(text) <= 300:
        return text
    truncated = text[:300]
    last_dot = truncated.rfind(".")
    return truncated[:last_dot + 1] if last_dot > 80 else truncated + "…"


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--force", action="store_true", help="Overwrite existing facts/range")
    ap.add_argument("--start", type=int, default=0)
    args = ap.parse_args()

    birds = json.loads(SEED.read_text(encoding="utf-8"))
    total = len(birds)

    for i, bird in enumerate(birds):
        if i < args.start:
            continue
        already_has = bird.get("facts") and bird.get("range_text")
        if not args.force and already_has:
            print(f"[{i+1:3}/{total}] skip  {bird['name']}")
            continue

        print(f"[{i+1:3}/{total}] fetch {bird['name']} ...", end=" ", flush=True)
        soup = wiki_page(bird["name"])
        if not soup:
            print("not found")
            continue

        facts = extract_facts(soup)
        range_text = extract_range(soup)

        if facts:
            bird["facts"] = facts
        if range_text:
            bird["range_text"] = range_text

        print(f"{len(facts)} facts, range={'yes' if range_text else 'no'}")
        SEED.write_text(json.dumps(birds, indent=2, ensure_ascii=False), encoding="utf-8")
        time.sleep(0.5)

    print(f"\nDone — {SEED}")


if __name__ == "__main__":
    main()
