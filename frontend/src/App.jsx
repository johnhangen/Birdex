import React, { useState, useEffect, useMemo } from "react";
import { BirdCard, BirdDetail, UploadModal } from "./components.jsx";
import { HABITATS } from "./silhouettes.js";
import { listBirds } from "./api.js";

function Chassis({ children, enabled }) {
  const [blink, setBlink] = useState(0);
  useEffect(() => {
    if (!enabled) return;
    const id = setInterval(() => setBlink((b) => (b + 1) % 3), 1400);
    return () => clearInterval(id);
  }, [enabled]);
  if (!enabled) return <>{children}</>;
  return (
    <div className="bx-chassis">
      <div className="bx-chassis-topbar">
        <div className="bx-chassis-lens" aria-hidden="true">
          <div className="bx-chassis-lens-inner" />
          <div className="bx-chassis-lens-glint" />
        </div>
        <div className="bx-chassis-leds" aria-hidden="true">
          <span className={`bx-chassis-led bx-led-r ${blink === 0 ? "on" : ""}`} />
          <span className={`bx-chassis-led bx-led-y ${blink === 1 ? "on" : ""}`} />
          <span className={`bx-chassis-led bx-led-g ${blink === 2 ? "on" : ""}`} />
        </div>
        <div className="bx-chassis-stamp">BX-001 · field unit</div>
      </div>
      <div className="bx-chassis-screen">{children}</div>
      <div className="bx-chassis-footbar" aria-hidden="true">
        <div className="bx-chassis-vents">
          {Array.from({ length: 20 }).map((_, i) => <span key={i} />)}
        </div>
        <div className="bx-chassis-knob"><span /></div>
      </div>
    </div>
  );
}

function Header({ discoveredCount, totalCount, search, setSearch, habitat, setHabitat, onUpload }) {
  return (
    <header className="bx-header">
      <div className="bx-header-top">
        <div className="bx-brand">
          <svg className="bx-brand-mark" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="12" cy="12" r="4" fill="currentColor" />
            <circle cx="12" cy="12" r="1.3" fill="var(--bx-bg)" />
          </svg>
          <div className="bx-brand-text">
            <span className="bx-brand-name">Birdex</span>
            <span className="bx-brand-tag">A field index of North American birds</span>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <div className="bx-counter">
            <span className="bx-counter-num">{discoveredCount}</span>
            <span className="bx-counter-slash">/</span>
            <span className="bx-counter-total">{totalCount}</span>
            <span className="bx-counter-lbl">identified</span>
          </div>
          <button
            onClick={onUpload}
            style={{
              display: "flex", alignItems: "center", gap: "6px",
              background: "var(--bx-accent, #5a8a6a)", color: "#fff",
              border: "none", borderRadius: "8px", cursor: "pointer",
              fontSize: "0.8em", fontWeight: 600, padding: "6px 12px",
              letterSpacing: "0.03em", whiteSpace: "nowrap",
            }}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
            </svg>
            Upload
          </button>
        </div>
      </div>
      <div className="bx-header-controls">
        <div className="bx-search">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3-3"/></svg>
          <input
            type="text"
            placeholder="Search by name, habitat, or trait…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="bx-habitats">
          {HABITATS.map((h) => (
            <button key={h}
              className={`bx-habitat ${habitat === h ? "is-active" : ""}`}
              onClick={() => setHabitat(h)}>
              {h}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}

const THEME = "naturalist";
const DENSITY = "regular";
const CHASSIS = true;

export default function App() {
  const [birds, setBirds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(null);

  const [selectedId, setSelectedId] = useState(null);
  const [search, setSearch] = useState("");
  const [habitat, setHabitat] = useState("All");
  const [favorites, setFavorites] = useState(() => new Set());
  const [justRevealed, setJustRevealed] = useState(null);
  const [openedOnce, setOpenedOnce] = useState(() => {
    try { return new Set(JSON.parse(localStorage.getItem("bx-opened") || "[]")); }
    catch { return new Set(); }
  });

  const refresh = () => {
    setLoading(true);
    listBirds().then(
      (d) => { setBirds(d); setLoading(false); },
      (e) => { setErr(String(e)); setLoading(false); },
    );
  };

  useEffect(() => { refresh(); }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return birds.filter((b) => {
      if (habitat !== "All" && b.habitat !== habitat) return false;
      if (!q) return true;
      if (!b.discovered) {
        return (b.habitat || "").toLowerCase().includes(q)
          || String(b.id).padStart(3, "0") === q.replace(/^0+/, "").padStart(3, "0");
      }
      return (
        b.name.toLowerCase().includes(q)
        || (b.sci || "").toLowerCase().includes(q)
        || (b.habitat || "").toLowerCase().includes(q)
      );
    });
  }, [search, habitat, birds]);

  const onCardClick = (bird) => {
    if (!bird.discovered) {
      // Can't open — tell user how to unlock.
      return;
    }
    if (!openedOnce.has(bird.id)) {
      setJustRevealed(bird.id);
      const next = new Set(openedOnce);
      next.add(bird.id);
      setOpenedOnce(next);
      try { localStorage.setItem("bx-opened", JSON.stringify([...next])); } catch {}
      setTimeout(() => {
        setSelectedId(bird.id);
        setJustRevealed(null);
      }, 900);
    } else {
      setSelectedId(bird.id);
    }
  };

  const toggleFav = (id) => {
    const next = new Set(favorites);
    if (next.has(id)) next.delete(id); else next.add(id);
    setFavorites(next);
  };

  const [uploadOpen, setUploadOpen] = useState(false);

  const [page, setPage] = useState(0);
  const PAGE_SIZE = 48;

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  // Reset to page 0 when filters change
  const prevFilter = React.useRef({ search, habitat });
  if (prevFilter.current.search !== search || prevFilter.current.habitat !== habitat) {
    prevFilter.current = { search, habitat };
    if (page !== 0) setPage(0);
  }

  const selectedBird = selectedId != null ? birds.find((b) => b.id === selectedId) : null;
  const discoveredCount = birds.filter((b) => b.discovered).length;

  return (
    <div className={`bx-root bx-theme-${THEME} bx-density-${DENSITY} ${CHASSIS ? "bx-has-chassis" : ""}`}>
      {uploadOpen && (
        <UploadModal
          onClose={() => setUploadOpen(false)}
          onSuccess={() => { setUploadOpen(false); refresh(); }}
        />
      )}
      <Chassis enabled={CHASSIS}>
        {selectedBird ? (
          <BirdDetail
            birdSummary={selectedBird}
            onBack={() => setSelectedId(null)}
            favorited={favorites.has(selectedBird.id)}
            onFavorite={() => toggleFav(selectedBird.id)}
          />
        ) : (
          <>
            <Header
              discoveredCount={discoveredCount}
              totalCount={birds.length}
              search={search}
              setSearch={setSearch}
              habitat={habitat}
              setHabitat={setHabitat}
              onUpload={() => setUploadOpen(true)}
            />
            <main className="bx-grid">
              {loading && <div className="bx-empty"><div>Loading field index…</div></div>}
              {err && <div className="bx-empty"><div>Error: {err}</div></div>}
              {!loading && !err && paginated.map((b) => (
                <div key={b.id} className={justRevealed === b.id ? "bx-reveal" : ""}>
                  <BirdCard
                    bird={b}
                    revealed={b.discovered}
                    onClick={() => onCardClick(b)}
                  />
                </div>
              ))}
              {!loading && !err && filtered.length === 0 && (
                <div className="bx-empty">
                  <div className="bx-empty-mark">∅</div>
                  <div>No birds match those filters.</div>
                </div>
              )}
            </main>
            <footer className="bx-footer">
              <span>Birdex · Field index</span>
              {totalPages > 1 && (
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <button
                    onClick={() => setPage((p) => Math.max(0, p - 1))}
                    disabled={page === 0}
                    style={{ background: "none", border: "1px solid currentColor", borderRadius: "6px", color: "inherit", cursor: page === 0 ? "default" : "pointer", opacity: page === 0 ? 0.3 : 1, padding: "2px 10px" }}
                  >‹</button>
                  <span style={{ opacity: 0.7, fontSize: "0.85em" }}>
                    {page + 1} / {totalPages}
                  </span>
                  <button
                    onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                    disabled={page === totalPages - 1}
                    style={{ background: "none", border: "1px solid currentColor", borderRadius: "6px", color: "inherit", cursor: page === totalPages - 1 ? "default" : "pointer", opacity: page === totalPages - 1 ? 0.3 : 1, padding: "2px 10px" }}
                  >›</button>
                </div>
              )}
              <span className="bx-footer-hint">
                <button onClick={refresh} style={{ background: "none", border: 0, color: "inherit", cursor: "pointer", textDecoration: "underline" }}>Refresh</button>
              </span>
            </footer>
          </>
        )}
      </Chassis>
    </div>
  );
}
