// Birdex main app — list view, search, filter, theme switcher.

const { useState, useEffect, useMemo } = React;

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "theme": "naturalist",
  "density": "regular",
  "lockMode": true,
  "showNumbers": true,
  "chassis": true
}/*EDITMODE-END*/;

function Chassis({ children, enabled }) {
  if (!enabled) return <>{children}</>;
  const [blink, setBlink] = React.useState(0);
  React.useEffect(() => {
    const id = setInterval(() => setBlink((b) => (b + 1) % 3), 1400);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="bx-chassis">
      <div className="bx-chassis-topbar">
        <div className="bx-chassis-lens" aria-hidden="true">
          <div className="bx-chassis-lens-inner" />
          <div className="bx-chassis-lens-glint" />
        </div>
        <div className="bx-chassis-leds" aria-hidden="true">
          <span className={`bx-chassis-led bx-led-r ${blink===0?"on":""}`} />
          <span className={`bx-chassis-led bx-led-y ${blink===1?"on":""}`} />
          <span className={`bx-chassis-led bx-led-g ${blink===2?"on":""}`} />
        </div>
        <div className="bx-chassis-stamp">BX-001 · field unit</div>
      </div>
      <div className="bx-chassis-screen">{children}</div>
      <div className="bx-chassis-footbar" aria-hidden="true">
        <div className="bx-chassis-vents">
          <span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span /><span />
        </div>
        <div className="bx-chassis-knob"><span /></div>
      </div>
    </div>
  );
}

function Header({ discoveredCount, totalCount, search, setSearch, habitat, setHabitat, theme }) {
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
            <span className="bx-brand-tag">A field index of birds</span>
          </div>
        </div>
        <div className="bx-counter">
          <span className="bx-counter-num">{discoveredCount}</span>
          <span className="bx-counter-slash">/</span>
          <span className="bx-counter-total">{totalCount}</span>
          <span className="bx-counter-lbl">identified</span>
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
            <button
              key={h}
              className={`bx-habitat ${habitat === h ? "is-active" : ""}`}
              onClick={() => setHabitat(h)}
            >
              {h}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}

function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);

  // Discovered state — seeded with a few "pre-seen" so the index feels lived-in
  const [discovered, setDiscovered] = useState(() => new Set([1, 2, 6, 12]));
  const [favorites, setFavorites] = useState(() => new Set([2]));
  const [selectedId, setSelectedId] = useState(null);
  const [search, setSearch] = useState("");
  const [habitat, setHabitat] = useState("All");
  const [justRevealed, setJustRevealed] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return BIRDS.filter((b) => {
      if (habitat !== "All" && b.habitat !== habitat) return false;
      if (!q) return true;
      // Only match on revealed birds — locked birds are searchable by habitat/number
      if (!discovered.has(b.id)) {
        return b.habitat.toLowerCase().includes(q) || String(b.id).padStart(3,"0") === q.replace(/^0+/, "").padStart(3,"0");
      }
      return (
        b.name.toLowerCase().includes(q) ||
        b.sci.toLowerCase().includes(q) ||
        b.habitat.toLowerCase().includes(q) ||
        b.diet.toLowerCase().includes(q)
      );
    });
  }, [search, habitat, discovered]);

  const onCardClick = (bird) => {
    if (!t.lockMode || discovered.has(bird.id)) {
      setSelectedId(bird.id);
      return;
    }
    // Reveal with short animation, then open
    setJustRevealed(bird.id);
    const next = new Set(discovered);
    next.add(bird.id);
    setDiscovered(next);
    setTimeout(() => {
      setSelectedId(bird.id);
      setJustRevealed(null);
    }, 900);
  };

  const toggleFav = (id) => {
    const next = new Set(favorites);
    if (next.has(id)) next.delete(id); else next.add(id);
    setFavorites(next);
  };

  const selectedBird = selectedId ? BIRDS.find((b) => b.id === selectedId) : null;

  return (
    <div className={`bx-root bx-theme-${t.theme} bx-density-${t.density} ${t.chassis ? "bx-has-chassis" : ""}`}>
      <Chassis enabled={t.chassis}>
      {selectedBird ? (
        <BirdDetail
          bird={selectedBird}
          onBack={() => setSelectedId(null)}
          favorited={favorites.has(selectedBird.id)}
          onFavorite={() => toggleFav(selectedBird.id)}
          theme={t.theme}
        />
      ) : (
        <>
          <Header
            discoveredCount={discovered.size}
            totalCount={BIRDS.length}
            search={search}
            setSearch={setSearch}
            habitat={habitat}
            setHabitat={setHabitat}
            theme={t.theme}
          />
          <main className="bx-grid">
            {filtered.map((b) => (
              <div key={b.id} className={justRevealed === b.id ? "bx-reveal" : ""}>
                <BirdCard
                  bird={b}
                  revealed={!t.lockMode || discovered.has(b.id)}
                  onClick={() => onCardClick(b)}
                  theme={t.theme}
                />
              </div>
            ))}
            {filtered.length === 0 && (
              <div className="bx-empty">
                <div className="bx-empty-mark">∅</div>
                <div>No birds match those filters.</div>
              </div>
            )}
          </main>
          <footer className="bx-footer">
            <span>Birdex · An original field index</span>
            <span className="bx-footer-hint">Tap a silhouette to identify the species.</span>
          </footer>
        </>
      )}
      </Chassis>

      <TweaksPanel title="Tweaks">
        <TweakSection label="Theme" />
        <TweakRadio
          label="Visual style"
          value={t.theme}
          options={[
            { value: "naturalist", label: "Paper" },
            { value: "modern", label: "App" },
            { value: "scientific", label: "Data" },
          ]}
          onChange={(v) => setTweak("theme", v)}
        />
        <TweakRadio
          label="Density"
          value={t.density}
          options={["compact", "regular", "comfy"]}
          onChange={(v) => setTweak("density", v)}
        />
        <TweakSection label="Behavior" />
        <TweakToggle
          label="Lock undiscovered birds"
          value={t.lockMode}
          onChange={(v) => setTweak("lockMode", v)}
        />
        <TweakToggle
          label="Show entry numbers"
          value={t.showNumbers}
          onChange={(v) => setTweak("showNumbers", v)}
        />
        <TweakSection label="Chassis" />
        <TweakToggle
          label="Device case"
          value={t.chassis}
          onChange={(v) => setTweak("chassis", v)}
        />
        <TweakSection label="Reset" />
        <TweakButton
          label="Reset discoveries"
          secondary
          onClick={() => { setDiscovered(new Set()); setFavorites(new Set()); }}
        />
        <TweakButton
          label="Discover all"
          secondary
          onClick={() => setDiscovered(new Set(BIRDS.map((b) => b.id)))}
        />
      </TweaksPanel>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
