# Handoff: Birdex — A Field Index of Birds

## Overview

**Birdex** is a responsive web "field guide" that catalogs bird species in a playful, device-case metaphor. It combines three ideas:

1. **A gallery of birds** presented as silhouette tiles in a grid.
2. **A "locked / unlocked" discovery mechanic** — undiscovered birds show only an outline; tapping one reveals it with a short animation and opens its detail page.
3. **A physical "device chassis" wrapper** (red handheld-style case with a blue lens indicator, status LEDs, a screen bezel, a vent grille, and a knob) that frames the whole app. The chassis is toggleable.

Inside the screen, each bird has a detail page with four tabs:
- **Overview** — numbered field-note facts
- **Stats** — length, wingspan, diet, habitat, conservation status, sighting count, plumage palette swatches
- **Call** — bold italic song transcription, a Play button, and an animated SVG-bar waveform
- **Range** — an abstract SVG world-map with scatter dots representing observed sightings

There are also three selectable themes (**Paper / App / Data** — shipped as "naturalist / modern / scientific" class names) and three density settings (compact / regular / comfy).

---

## About the Design Files

The HTML, JSX, and CSS files in this bundle are **design references**, not production code. They were built as a clickable prototype in inline-Babel React loaded from a single HTML file — that stack was chosen for fast iteration, **not** as a recommended target.

**Your job:** recreate these designs in the target codebase's existing environment (React, Vue, SwiftUI, native, etc.) using its established conventions, component library, routing, and state patterns. If no codebase environment exists yet, pick a framework appropriate to the project (React + Vite + CSS modules is a reasonable default for a responsive web app like this) and implement there.

Do **not** ship the `<script type="text/babel">` + unpkg React + inline JSX setup to production.

---

## Fidelity

**High-fidelity.** All colors, typography, spacing, border-radius, and interaction details are intentional and should be matched as closely as the target platform allows. See `styles.css` for exact values; the Design Tokens section below summarizes the most important ones.

Bird silhouette SVG paths in `birds.jsx` are also final — they are original stylized abstractions (not traced from any reference) and should be copied verbatim.

---

## Screens / Views

### 1. Index (grid) screen

**Purpose:** Let the user browse all species, see which they've identified, filter by habitat, and search.

**Layout:**
- Outer: responsive device chassis (red case) wrapping a cream+crimson-ringed "screen" area.
- Inside screen, vertical stack:
  - Header with brand mark + counter (top), search + habitat chips (below).
  - Grid of bird cards: `grid-template-columns: repeat(auto-fill, minmax(var(--bx-min-card), 1fr))` with a per-density gap.
  - Footer: mono-type tagline + hint.
- At `max-width: 600px` the header controls stack vertically and the chassis drops most of its padding to maximize screen area.

**Key components:**

| Component | Details |
|---|---|
| Chassis lens | 56px (mobile) / 72px (desktop) circular dome, cream border (3–4px), blue radial gradient (`#c8e6ff` → `#2a5fa0` → `#133a6b`), glossy highlight at top-left |
| Status LEDs | Three 10–14px dots (red `#e23b3b`, yellow `#e8bc32`, green `#3bbf6d`), cycling one-lit-at-a-time every 1400ms. Off state: `filter: brightness(0.6)`. On state: same color + outer glow. |
| Stamp plate | `BX-001 · FIELD UNIT`, mono, uppercase, 10px, letter-spacing 0.12em, inside a 1px semi-transparent white border with `rgba(0,0,0,0.12)` fill. |
| Brand | Target-circle SVG mark in accent color + "Birdex" wordmark (Fraunces 500) + italic tag "A field index of birds" |
| Counter | `<big>N</big> / <small>12</small>  IDENTIFIED` — tabular-nums, mono "IDENTIFIED" label, uppercase |
| Search bar | 40px tall, rounded-var, icon + placeholder-ghost input, on `--bx-card` background |
| Habitat chips | Horizontally scrollable pill row (All, Woodland, Forest, Garden, Field, Cliff, Wetland, Lake, Urban, Rainforest). Active = `--bx-fg` bg, `--bx-bg-solid` text. |
| Bird card | Square tile (1:1 aspect) holding a silhouette, with name + habitat-in-caps below. Hover = `translateY(-2px)` + soft drop shadow. |
| Card number | Mono, `№001` format (locked) or displayed in top-right corner of tile. |
| Locked card | Silhouette in `--bx-lock-fg` on `--bx-card` tile. Name shows as `—— ——` in mono, wide letter-spacing; subtitle shows `unidentified`. |
| Unlocked card | Silhouette uses a linear gradient of the bird's `colors[0] → colors[1]` with a small accent-color "eye" dot at (135, 55) in the viewBox. |

### 2. Detail screen

**Purpose:** Show everything about a single bird.

**Layout (top to bottom):**
1. Header row: back button (arrow + "Index"), `ENTRY №XXX` stamp in center, heart fav button on right.
2. Hero grid: on mobile single column, on `≥760px` a 5fr/7fr split.
   - Left: square hero tile (same `--bx-card` background, `--bx-radius`) containing the silhouette at 12% padding.
   - Right: rarity pill, bird name (Fraunces 500, clamp 32–56px), italic scientific name, prose blurb (max 54ch, pretty-wrap).
3. Tabs row (`overview / stats / call / range`). Active tab has an accent-colored 2px underline.
4. Tab content area.

**Tab details:**

- **Overview**
  - `FIELD NOTES` section label (uppercase, mono, tracking 0.12em).
  - `<ul>` of 3 facts. Each has a left column of `01 / 02 / 03` numerals in accent mono and a right column of body text (Plus Jakarta Sans, 15–17px, line-height 1.55, max 72ch).
  - Dashed bottom border between items.

- **Stats**
  - Table-like rows: label (mono, uppercase, tracking 0.08em, 11px, in col 1) + value (Fraunces, 17px, tabular-nums, in col 2 row 1) + optional progress bar (4px tall, accent fill, `--bx-line-soft` track) spanning row 2.
  - Rows: Length (cm + bar / 100), Wingspan (cm + bar / 150), Diet, Habitat, Status, Sightings (global).
  - Below: `PLUMAGE` label + row of 28px square color chips pulled from `bird.colors`.

- **Call**
  - `CHARACTERISTIC CALL` label.
  - Big italic serif quote of the song transcription (e.g. *"Cheerily, cheer-up, cheerily"*), clamp 20–28px.
  - **Play recording** button — dark pill with left triangle icon. On click, 2.4s animation: triangle becomes a small pulsing square, and the waveform bars turn accent-colored and animate.
  - Waveform: 48 `<span>`s flex-laid in a 60px row, heights precomputed with a deterministic sine/cosine formula seeded by `bird.id` so the pattern differs per species. Normal bars are `--bx-fg-2`; while "playing", bars animate `scaleY(0.5)` alternate and turn accent.

- **Range**
  - `OBSERVED RANGE` label.
  - SVG "map": two abstract continent blobs (hand-written paths, 8% opacity currentColor), a 3×4 faint guide grid, and 40–70 scatter dots whose positions come from a deterministic PRNG seeded by `birdId`.
  - Caption: `Aggregated from N community sightings`.

### 3. Tweaks panel (design-time only — do NOT ship)

The floating Tweaks panel in the corner is a design-iteration tool, not part of the product. Drop it entirely when implementing. The tweak values it exposes are useful as **configuration defaults**:

- `theme`: which visual theme is active (naturalist | modern | scientific)
- `density`: compact | regular | comfy
- `lockMode`: whether unidentified birds are silhouettes (true) or always shown in color (false)
- `showNumbers`: whether `№001` corner labels are visible
- `chassis`: whether the red device case wraps the app

For production, pick sensible defaults (suggested: theme=naturalist, density=regular, lockMode=true, showNumbers=true, chassis=true) and **either** make them real user preferences in a settings screen **or** just hard-code them.

---

## Interactions & Behavior

### Tap a locked card
1. Add the bird's id to the `discovered` set.
2. Play a ~800ms reveal animation on that card (`bx-reveal-pulse` scale+brightness on card, `bx-reveal-art` scale-up+fade-in on silhouette).
3. After 900ms, navigate to that bird's detail page.

### Tap an already-discovered card
Navigate straight to detail — no animation delay.

### Back button on detail page
Returns to the index with its previous filter / search / scroll state intact.

### Heart (favorite) button
Toggles a per-user set. Filled when on, outline when off. Accent-colored either way.

### Search input
- If a bird is **discovered**, match on: name, scientific name, habitat, diet.
- If a bird is **locked**, match only on habitat or its zero-padded numeric id. This preserves the discovery mystery while still letting someone filter "all the Woodland birds I haven't found."

### Habitat chip row
Single-select. "All" clears the filter.

### Call Play button
Visual only in the prototype — 2.4s animation then reset. In production, hook to a real audio clip (xeno-canto is a common free source for bird calls; check license per file).

### LED cycle
Three LEDs, one lit at a time, advancing every 1400ms (setInterval + state cycling 0/1/2). Purely decorative.

### Responsive breakpoints
- `<600px`: mobile layout, chassis inner paddings collapse, stat grid becomes 110px/1fr, tabs shrink.
- `600–760px`: tablet-ish — cards still stack nicely.
- `≥760px`: desktop — chassis gets rounded corners + drop shadow, hero becomes 5fr/7fr, header controls become a horizontal row.
- `≥900px`: root padding grows to `40px 56px`.

### Animations

| What | Duration | Easing | Properties |
|---|---|---|---|
| Card hover | 120ms | default | transform |
| Card shadow | 150ms | default | box-shadow |
| Reveal pulse (card) | 800ms | ease-out | scale(1 → 1.03 → 1), brightness(1 → 1.4 → 1) |
| Reveal art | 800ms | ease-out | scale(0.8 → 1), opacity(0 → 1) |
| Detail fade-up | 300ms | ease-out | translateY(6px → 0), opacity |
| Play pulse | 500ms | ease-in-out alternate | opacity |
| Waveform wave | 600ms | ease-in-out alternate | scaleY(1 → 0.5) |

---

## State Management

Minimum state needed:

```ts
type AppState = {
  discovered: Set<number>;            // bird ids the user has unlocked
  favorites: Set<number>;             // bird ids the user has hearted
  selectedId: number | null;          // which bird's detail page (null = index)
  search: string;
  habitat: Habitat;                   // "All" | one of 9 habitat names
  justRevealed: number | null;        // bird id mid-reveal-animation
};
```

**Persistence:** `discovered` and `favorites` should persist across sessions. In production, use localStorage (simple) or a per-user record in the backend (multi-device).

**Routing:** detail is currently an in-memory toggle (`selectedId`). In the target codebase, use real routes — `/` for index, `/birds/:id` for detail — so back/forward and deep-linking work.

**Data fetching:** bird data is hard-coded in `birds.jsx`. In production, fetch from an API. Suggested endpoints:
- `GET /birds` → list
- `GET /birds/:id` → full detail
- `POST /birds/:id/sight` → log a user sighting
- `POST /birds/:id/favorite` → toggle favorite
- `GET /birds/:id/call.mp3` → audio stream

---

## Design Tokens

### Colors — Naturalist theme (the red-chassis / blue-tile default)

| Token | Value | Usage |
|---|---|---|
| `--bx-bg` | `linear-gradient(180deg, #d8ecf5 0%, #bfdce9 100%)` | Page / screen background |
| `--bx-bg-solid` | `#cfe3ee` | Flat fallback; text-on-dark accent reads against this |
| `--bx-bg-2` | `#b5d2df` | Secondary surface (range map bg) |
| `--bx-fg` | `#0f1e2a` | Primary text, dark ink |
| `--bx-fg-2` | `#3b556a` | Secondary text |
| `--bx-fg-3` | `#6f8a9e` | Tertiary / meta text |
| `--bx-line` | `#0f1e2a` | Full-strength border |
| `--bx-line-soft` | `rgba(15, 30, 42, 0.14)` | Dashed separators, track fills |
| `--bx-accent` | `#1b4a6b` | Accent (fact numerals, map dots, hover borders) |
| `--bx-card` | `#b0cddc` | Silhouette tile background |
| `--bx-lock` | `#b0cddc` | Locked tile (same as card) |
| `--bx-lock-fg` | `#88a7b9` | Locked silhouette color |

### Colors — Chassis

| Use | Value |
|---|---|
| Chassis body | `radial-gradient(120% 80% at 50% 0%, #e84848 0%, #cc2f2f 40%, #a71d1d 100%)` |
| Chassis outer backdrop | `#2a1a1a` |
| Lens dome | `radial-gradient(circle at 35% 30%, #c8e6ff 0%, #6fa8e0 35%, #2a5fa0 75%, #133a6b 100%)` |
| Lens border | `#f0f0ec` (3–4px) |
| LED red | `#e23b3b` |
| LED yellow | `#e8bc32` |
| LED green | `#3bbf6d` |
| Screen bezel inner | `#f0ece0` (3–4px) |
| Screen bezel outer | `#7a1010` (2–3px) |
| Vent slots | `rgba(0,0,0,0.22)` bg, `rgba(0,0,0,0.3)` individual slot fill |
| Knob | `radial-gradient(circle at 30% 30%, #666, #222)`, 2px `#1a1a1a` border |

### Typography

| Token | Value |
|---|---|
| Display font | Fraunces (opsz 9–144, weights 400/500/600), fallbacks: Newsreader, Georgia, serif |
| Body font | Plus Jakarta Sans (400/500/600), fallbacks: ui-sans-serif, system-ui, sans-serif |
| Mono font | JetBrains Mono (400/500), fallbacks: ui-monospace, monospace |
| Base size | 15px (naturalist) |
| Bird name (detail hero) | Fraunces 500, `clamp(32px, 6vw, 56px)`, line-height 1.05, letter-spacing -0.025em |
| Card name | Fraunces 500, `clamp(13px, 1.4vw, 15px)`, letter-spacing 0 |
| Locked card name | JetBrains Mono, 11px, letter-spacing 0.25em |
| Labels / stats | JetBrains Mono, 11px, uppercase, letter-spacing 0.08em |
| Stamp / counter meta | JetBrains Mono, 10–11px, uppercase, letter-spacing 0.10–0.12em |

### Spacing & radii

- `--bx-radius`: **18px** (naturalist theme). Use on tiles, hero tile, search bar, buttons.
- Chassis body radius: **28px** (≥760px)
- Chassis screen radius: **14–18px**
- Grid gap: **10 / 16 / 22px** for compact / regular / comfy density
- Card min-width: **150 / 180 / 220px** for compact / regular / comfy

### Shadows

- Card tile: `inset 0 1px 0 rgba(255,255,255,0.35), 0 2px 10px rgba(15,30,42,0.06)`
- Card hover adds: `0 8px 24px rgba(15,30,42,0.10)`
- Chassis (desktop): `0 30px 60px rgba(0,0,0,0.35)` plus complex insets
- Screen bezel: stacked `0 0 0 3px #f0ece0, 0 0 0 5px #7a1010` rings

---

## Assets

- **No raster images** are used. Everything is SVG or CSS.
- **Fonts** load from Google Fonts (Fraunces, Plus Jakarta Sans, Newsreader, JetBrains Mono). Production should self-host or use the target codebase's existing font system.
- **Bird silhouettes** are 8 reusable SVG paths in `birds.jsx` (`SILHOUETTES` object). `SIL_MAP` picks one per bird id. Copy these paths verbatim — they are original stylized abstractions, not traced.
- **Brand mark** is a 24×24 concentric-circle "target" drawn inline in JSX.
- **Bird call audio** is NOT included. For production, source permissively-licensed recordings (xeno-canto has CC-licensed clips) or record your own, and replace the animated-bar placeholder with an `<audio>` element.

---

## Content

All 12 bird descriptions, facts, song transcriptions, and stats in `birds.jsx` are hand-written original copy. They can be kept or replaced. If replaced, preserve these shapes:
- `blurb`: one sentence, ~28 words.
- `facts`: exactly 3 items, each one sentence.
- `song`: one short italicized phrase.
- `colors`: exactly 3 hex values (primary / secondary / accent).
- `habitat`: one of the 9 habitat names in `HABITATS` minus "All".
- `rarity`: one of "Common" / "Uncommon" / "Rare".
- `diet`: one of "Omnivore" / "Carnivore" / "Granivore" / "Insectivore" / "Nectarivore" / "Piscivore" / "Frugivore".

---

## Files in this bundle

| File | What it contains |
|---|---|
| `Birdex.html` | Entry point. Loads React, Babel, fonts, and the four JSX files in order. |
| `app.jsx` | Top-level `App` component, `Chassis` wrapper, `Header`, Tweaks panel wiring. |
| `components.jsx` | `BirdCard`, `BirdDetail`, `Silhouette`, `StatRow`, `RangeMap`. |
| `birds.jsx` | `BIRDS` array (12 species), `SILHOUETTES` SVG paths, `HABITATS`, `SIL_MAP`. |
| `styles.css` | All styling: three themes, chassis, cards, detail, responsive rules. ~720 lines. |
| `tweaks-panel.jsx` | The floating Tweaks UI. **Do not ship.** |

Open `Birdex.html` in any browser (no build step) to see the working prototype.

---

## Recommended implementation order

1. Stand up the data layer (hard-coded JSON OK to start).
2. Index screen with silhouette tiles + counter + search + habitat filter — skip lock/reveal first pass.
3. Detail screen with all four tabs.
4. Add the lock/reveal discovery mechanic + persistence.
5. Add the chassis wrapper.
6. Polish animations, responsive breakpoints, keyboard nav, focus rings.
7. Swap the hardcoded data for real API calls, wire real audio.
