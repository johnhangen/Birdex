// Birdex components — list, detail, silhouette reveal.

const { useState, useEffect, useMemo, useRef } = React;

// ── Silhouette SVG ──────────────────────────────────────────────────────────
function Silhouette({ kind, revealed, colors, size = 1 }) {
  const path = SILHOUETTES[kind] || SILHOUETTES.perched;
  const [primary, secondary, accent] = colors || ["#333", "#111", "#fff"];
  if (revealed) {
    return (
      <svg viewBox="0 0 200 140" width="100%" height="100%" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
        <defs>
          <linearGradient id={`g-${kind}-${primary.replace("#","")}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={primary} />
            <stop offset="100%" stopColor={secondary} />
          </linearGradient>
        </defs>
        <path d={path} fill={`url(#g-${kind}-${primary.replace("#","")})`} />
        {/* accent detail — small circle as "eye" or wing-tip */}
        <circle cx="135" cy="55" r="2.5" fill={accent} opacity="0.9" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 200 140" width="100%" height="100%" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
      <path d={path} fill="currentColor" opacity="0.85" />
    </svg>
  );
}

// ── Bird card ───────────────────────────────────────────────────────────────
function BirdCard({ bird, revealed, onClick, theme }) {
  const num = String(bird.id).padStart(3, "0");
  return (
    <button
      className={`bx-card ${revealed ? "is-revealed" : "is-locked"}`}
      onClick={onClick}
      aria-label={revealed ? bird.name : `Unknown bird ${num}`}
    >
      <div className="bx-card-num">№{num}</div>
      <div className="bx-card-art">
        <Silhouette
          kind={SIL_MAP[bird.id]}
          revealed={revealed}
          colors={bird.colors}
        />
      </div>
      <div className="bx-card-meta">
        <div className="bx-card-name">
          {revealed ? bird.name : "—— ——"}
        </div>
        <div className="bx-card-sub">
          {revealed ? bird.habitat : "unidentified"}
        </div>
      </div>
      {!revealed && (
        <div className="bx-card-tap" aria-hidden="true">
          Tap to identify
        </div>
      )}
    </button>
  );
}

// ── Detail view ─────────────────────────────────────────────────────────────
function BirdDetail({ bird, onBack, favorited, onFavorite, theme }) {
  const [tab, setTab] = useState("overview");
  const num = String(bird.id).padStart(3, "0");

  return (
    <div className="bx-detail">
      <header className="bx-detail-hd">
        <button className="bx-backbtn" onClick={onBack} aria-label="Back to list">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
          <span>Index</span>
        </button>
        <div className="bx-detail-num">ENTRY №{num}</div>
        <button
          className={`bx-fav ${favorited ? "is-on" : ""}`}
          onClick={onFavorite}
          aria-label={favorited ? "Remove from favorites" : "Add to favorites"}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill={favorited ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 21s-7-4.5-9.5-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6C19 16.5 12 21 12 21z"/></svg>
        </button>
      </header>

      <div className="bx-hero">
        <div className="bx-hero-art">
          <Silhouette
            kind={SIL_MAP[bird.id]}
            revealed={true}
            colors={bird.colors}
          />
        </div>
        <div className="bx-hero-meta">
          <div className="bx-hero-pill">{bird.rarity}</div>
          <h1 className="bx-hero-name">{bird.name}</h1>
          <div className="bx-hero-sci">{bird.sci}</div>
          <p className="bx-hero-blurb">{bird.blurb}</p>
        </div>
      </div>

      <div className="bx-tabs" role="tablist">
        {["overview", "stats", "call", "range"].map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            className={`bx-tab ${tab === t ? "is-active" : ""}`}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="bx-tabpanel">
        {tab === "overview" && (
          <div className="bx-overview">
            <h3 className="bx-h3">Field notes</h3>
            <ul className="bx-facts">
              {bird.facts.map((f, i) => (
                <li key={i}><span className="bx-facts-num">0{i + 1}</span>{f}</li>
              ))}
            </ul>
          </div>
        )}
        {tab === "stats" && (
          <div className="bx-stats">
            <StatRow label="Length" value={`${bird.size} cm`} bar={bird.size} max={100} />
            <StatRow label="Wingspan" value={`${bird.wingspan} cm`} bar={bird.wingspan} max={150} />
            <StatRow label="Diet" value={bird.diet} />
            <StatRow label="Habitat" value={bird.habitat} />
            <StatRow label="Status" value={bird.status} />
            <StatRow label="Sightings (global)" value={bird.sightings.toLocaleString()} />
            <div className="bx-palette">
              <span className="bx-palette-lbl">Plumage</span>
              <div className="bx-palette-row">
                {bird.colors.map((c, i) => (
                  <span key={i} className="bx-palette-chip" style={{ background: c }} />
                ))}
              </div>
            </div>
          </div>
        )}
        {tab === "call" && (
          <div className="bx-call">
            <div className="bx-call-label">Characteristic call</div>
            <div className="bx-call-quote">"{bird.song}"</div>
            <button className="bx-call-play" onClick={(e) => {
              const btn = e.currentTarget;
              btn.classList.add("is-playing");
              setTimeout(() => btn.classList.remove("is-playing"), 2400);
            }}>
              <span className="bx-call-playicon" />
              Play recording
            </button>
            <div className="bx-waveform">
              {Array.from({length: 48}).map((_, i) => {
                const h = 18 + Math.abs(Math.sin(i * 0.6 + bird.id) * 30) + Math.abs(Math.cos(i * 0.3) * 12);
                return <span key={i} style={{ height: `${h}px` }} />;
              })}
            </div>
          </div>
        )}
        {tab === "range" && (
          <div className="bx-range">
            <div className="bx-range-label">Observed range</div>
            <RangeMap birdId={bird.id} habitat={bird.habitat} />
            <div className="bx-range-caption">Aggregated from {bird.sightings.toLocaleString()} community sightings</div>
          </div>
        )}
      </div>
    </div>
  );
}

function StatRow({ label, value, bar, max }) {
  return (
    <div className="bx-stat">
      <div className="bx-stat-lbl">{label}</div>
      <div className="bx-stat-val">{value}</div>
      {bar != null && (
        <div className="bx-stat-bar">
          <span style={{ width: `${Math.min(100, (bar / max) * 100)}%` }} />
        </div>
      )}
    </div>
  );
}

// Placeholder range map — abstract landmass with scatter dots
function RangeMap({ birdId, habitat }) {
  // Deterministic scatter from id
  const dots = useMemo(() => {
    const arr = [];
    let seed = birdId * 9301 + 49297;
    const rand = () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };
    const count = 40 + Math.floor(rand() * 30);
    for (let i = 0; i < count; i++) {
      arr.push({ x: 20 + rand() * 260, y: 15 + rand() * 110, r: 1.5 + rand() * 2 });
    }
    return arr;
  }, [birdId]);

  return (
    <svg className="bx-rangemap" viewBox="0 0 300 140" preserveAspectRatio="xMidYMid meet">
      {/* Abstract continent shapes */}
      <path d="M20 40 C30 20 60 15 90 25 C115 20 140 30 155 50 C175 48 190 58 195 80 C200 100 180 115 150 118 C120 122 85 120 60 110 C35 100 15 80 20 40 Z" fill="currentColor" opacity="0.08" />
      <path d="M210 30 C225 25 245 30 255 45 C270 50 278 65 272 80 C268 92 250 98 232 94 C215 92 205 75 208 58 C205 45 210 35 210 30 Z" fill="currentColor" opacity="0.08" />
      {/* Sighting dots */}
      {dots.map((d, i) => (
        <circle key={i} cx={d.x} cy={d.y} r={d.r} fill="currentColor" opacity="0.55" />
      ))}
      {/* Grid */}
      <g stroke="currentColor" strokeWidth="0.3" opacity="0.15">
        <line x1="0" y1="35" x2="300" y2="35" />
        <line x1="0" y1="70" x2="300" y2="70" />
        <line x1="0" y1="105" x2="300" y2="105" />
        <line x1="75" y1="0" x2="75" y2="140" />
        <line x1="150" y1="0" x2="150" y2="140" />
        <line x1="225" y1="0" x2="225" y2="140" />
      </g>
    </svg>
  );
}

Object.assign(window, { BirdCard, BirdDetail, Silhouette, StatRow, RangeMap });
