import React, { useState, useRef, useMemo } from "react";
import { SILHOUETTES, pickSilhouette } from "./silhouettes.js";
import { getBird, ingestBird } from "./api.js";

export function Silhouette({ kind, revealed, colors }) {
  const path = SILHOUETTES[kind] || SILHOUETTES.perched;
  const [primary, secondary, accent] = colors || ["#333", "#111", "#fff"];
  const gradId = `g-${kind}-${primary.replace("#", "")}`;
  if (revealed) {
    return (
      <svg viewBox="0 0 200 140" width="100%" height="100%" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={primary} />
            <stop offset="100%" stopColor={secondary} />
          </linearGradient>
        </defs>
        <path d={path} fill={`url(#${gradId})`} />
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

export function BirdCard({ bird, revealed, onClick }) {
  const num = String(bird.id).padStart(3, "0");
  return (
    <button
      className={`bx-card ${revealed ? "is-revealed" : "is-locked"}`}
      onClick={onClick}
      aria-label={revealed ? bird.name : `Unknown bird ${num}`}
    >
      <div className="bx-card-num">№{num}</div>
      <div className="bx-card-art">
        {revealed && bird.thumbnail ? (
          <img
            src={bird.thumbnail}
            alt={bird.name}
            style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "inherit" }}
          />
        ) : bird.silhouette ? (
          <img
            src={bird.silhouette}
            alt=""
            aria-hidden="true"
            style={{ width: "100%", height: "100%", objectFit: "contain", padding: "12px", opacity: 0.35, filter: "grayscale(1)" }}
          />
        ) : (
          <Silhouette
            kind={pickSilhouette(bird)}
            revealed={revealed}
            colors={bird.colors}
          />
        )}
        {!revealed && <div className="bx-card-tap" aria-hidden="true">Add a photo to identify</div>}
      </div>
      <div className="bx-card-meta">
        <div className="bx-card-name">{revealed ? bird.name : "—— ——"}</div>
        <div className="bx-card-sub">{revealed ? (bird.habitat || bird.sci || "discovered") : "unidentified"}</div>
      </div>
    </button>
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

function RangeMap({ birdId }) {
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
      <path d="M20 40 C30 20 60 15 90 25 C115 20 140 30 155 50 C175 48 190 58 195 80 C200 100 180 115 150 118 C120 122 85 120 60 110 C35 100 15 80 20 40 Z" fill="currentColor" opacity="0.08" />
      <path d="M210 30 C225 25 245 30 255 45 C270 50 278 65 272 80 C268 92 250 98 232 94 C215 92 205 75 208 58 C205 45 210 35 210 30 Z" fill="currentColor" opacity="0.08" />
      {dots.map((d, i) => (
        <circle key={i} cx={d.x} cy={d.y} r={d.r} fill="currentColor" opacity="0.55" />
      ))}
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

export function BirdDetail({ birdSummary, onBack, favorited, onFavorite }) {
  const [tab, setTab] = useState("overview");
  const [full, setFull] = useState(null);
  const [err, setErr] = useState(null);

  React.useEffect(() => {
    let cancel = false;
    getBird(birdSummary.id).then(
      (d) => { if (!cancel) setFull(d); },
      (e) => { if (!cancel) setErr(String(e)); },
    );
    return () => { cancel = true; };
  }, [birdSummary.id]);

  const bird = full || birdSummary;
  const num = String(bird.id).padStart(3, "0");
  const images = full?.images || [];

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
          {images.length > 0 ? (
            <img src={images[0]} alt={bird.name} style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "inherit" }} />
          ) : bird.silhouette ? (
            <img src={bird.silhouette} alt="" aria-hidden="true"
              style={{ width: "100%", height: "100%", objectFit: "contain", padding: "20px", opacity: 0.4, filter: "grayscale(1)" }} />
          ) : (
            <Silhouette kind={pickSilhouette(bird)} revealed={true} colors={bird.colors} />
          )}
        </div>
        <div className="bx-hero-meta">
          <div className="bx-hero-pill">{bird.rarity || "Common"}</div>
          <h1 className="bx-hero-name">{bird.name}</h1>
          <div className="bx-hero-sci">{bird.sci || "—"}</div>
          <p className="bx-hero-blurb">{bird.blurb || (bird.discovered ? `Discovered — ${bird.imageCount} photo${bird.imageCount === 1 ? "" : "s"} on file.` : "This species has not yet been identified. Add an image to its folder to unlock this entry.")}</p>
        </div>
      </div>

      <div className="bx-tabs" role="tablist">
        {["overview", "stats", "photos", "range"].map((t) => (
          <button key={t} role="tab" aria-selected={tab === t}
            className={`bx-tab ${tab === t ? "is-active" : ""}`} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>

      <div className="bx-tabpanel">
        {err && <div className="bx-empty">{err}</div>}
        {tab === "overview" && (
          <div className="bx-overview">
            <h3 className="bx-h3">Field notes</h3>
            {bird.facts && bird.facts.length > 0 ? (
              <ul className="bx-facts">
                {bird.facts.map((f, i) => (
                  <li key={i}><span className="bx-facts-num">0{i + 1}</span>{f}</li>
                ))}
              </ul>
            ) : (
              <p style={{ opacity: 0.6 }}>No field notes recorded. Edit <code>birds.json</code> to add facts.</p>
            )}
          </div>
        )}
        {tab === "stats" && (
          <div className="bx-stats">
            {bird.size != null && <StatRow label="Length" value={`${bird.size} cm`} bar={bird.size} max={100} />}
            {bird.wingspan != null && <StatRow label="Wingspan" value={`${bird.wingspan} cm`} bar={bird.wingspan} max={150} />}
            {bird.diet && <StatRow label="Diet" value={bird.diet} />}
            {bird.habitat && <StatRow label="Habitat" value={bird.habitat} />}
            {bird.status && <StatRow label="Status" value={bird.status} />}
            <StatRow label="Photos in folder" value={String(bird.imageCount ?? 0)} />
            <StatRow label="Sightings" value={(bird.sightings ?? 0).toLocaleString()} />
            <div className="bx-palette">
              <span className="bx-palette-lbl">Plumage</span>
              <div className="bx-palette-row">
                {(bird.colors || []).map((c, i) => (
                  <span key={i} className="bx-palette-chip" style={{ background: c }} />
                ))}
              </div>
            </div>
          </div>
        )}
        {tab === "photos" && (
          <div className="bx-overview">
            <h3 className="bx-h3">Photographs ({images.length})</h3>
            {images.length === 0 ? (
              <p style={{ opacity: 0.6 }}>No photos on file. Drop an image into <code>na_birds/{bird.folder}/</code> to populate.</p>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: "10px" }}>
                {images.map((src, i) => (
                  <img key={src} src={src} alt={`${bird.name} ${i + 1}`}
                    style={{ width: "100%", aspectRatio: "1 / 1", objectFit: "cover", borderRadius: "10px" }} />
                ))}
              </div>
            )}
          </div>
        )}
        {tab === "range" && (
          <div className="bx-range">
            <div className="bx-range-label">Observed range</div>
            {bird.range_image && (
              <img
                src={bird.range_image}
                alt={`${bird.name} range map`}
                style={{ width: "100%", borderRadius: "10px", marginTop: "8px", display: "block" }}
              />
            )}
            {bird.range_text ? (
              <p style={{ margin: "12px 0 4px", fontSize: "0.9em", lineHeight: 1.5, opacity: 0.85 }}>
                {bird.range_text}
              </p>
            ) : !bird.range_image && (
              <p style={{ opacity: 0.5, fontSize: "0.9em" }}>No range data available.</p>
            )}
            <div className="bx-range-caption">Source: Wikipedia</div>
          </div>
        )}
      </div>
    </div>
  );
}

export function UploadModal({ onClose, onSuccess }) {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [status, setStatus] = useState("idle"); // idle | loading | done | error
  const [result, setResult] = useState(null);
  const [errMsg, setErrMsg] = useState(null);
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef(null);

  const pick = (f) => {
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setStatus("idle");
    setResult(null);
  };

  const submit = async () => {
    if (!file) return;
    setStatus("loading");
    setErrMsg(null);
    try {
      const data = await ingestBird(file);
      setResult(data);
      setStatus("done");
      onSuccess();
    } catch (e) {
      setErrMsg(String(e));
      setStatus("error");
    }
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f && f.type.startsWith("image/")) pick(f);
  };

  return (
    <div
      style={{ position: "fixed", inset: 0, zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)" }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div style={{ background: "var(--bx-card)", border: "1px solid var(--bx-border)", borderRadius: "16px", width: "min(420px, 92vw)", padding: "28px", display: "flex", flexDirection: "column", gap: "18px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ fontFamily: "var(--bx-font-serif, serif)", fontSize: "1.1em", fontWeight: 600 }}>Identify a bird</div>
          <button onClick={onClose} style={{ background: "none", border: 0, cursor: "pointer", opacity: 0.6, color: "inherit", fontSize: "1.2em", lineHeight: 1, padding: "2px 6px" }}>✕</button>
        </div>

        {status !== "done" && (
          <div
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            style={{
              border: `2px dashed ${dragging ? "var(--bx-accent, #5a8a6a)" : "var(--bx-border)"}`,
              borderRadius: "12px",
              minHeight: "160px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              overflow: "hidden",
              transition: "border-color 0.15s",
              background: dragging ? "var(--bx-hover, rgba(90,138,106,0.06))" : "transparent",
            }}
          >
            {preview ? (
              <img src={preview} alt="preview" style={{ width: "100%", height: "200px", objectFit: "cover", borderRadius: "10px", display: "block" }} />
            ) : (
              <div style={{ textAlign: "center", opacity: 0.5, padding: "24px", fontSize: "0.9em", lineHeight: 1.6 }}>
                <div style={{ fontSize: "2em", marginBottom: "8px" }}>🐦</div>
                <div>Drop a photo here, or click to browse</div>
              </div>
            )}
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              style={{ display: "none" }}
              onChange={(e) => pick(e.target.files[0])}
            />
          </div>
        )}

        {status === "done" && result && (
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <div style={{ display: "flex", gap: "14px", alignItems: "flex-start" }}>
              {preview && <img src={preview} alt="" style={{ width: "80px", height: "80px", objectFit: "cover", borderRadius: "10px", flexShrink: 0 }} />}
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: "var(--bx-font-serif, serif)", fontSize: "1.15em", fontWeight: 600, marginBottom: "4px" }}>{result.species}</div>
                <div style={{ fontSize: "0.82em", opacity: 0.6, marginBottom: "10px" }}>
                  {Math.round(result.confidence * 100)}% confidence
                </div>
                <div style={{ height: "4px", borderRadius: "2px", background: "var(--bx-border)", overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${Math.round(result.confidence * 100)}%`, background: "var(--bx-accent, #5a8a6a)", borderRadius: "2px", transition: "width 0.4s" }} />
                </div>
              </div>
            </div>
            <div style={{ fontSize: "0.82em", opacity: 0.55, textAlign: "center" }}>
              Saved to field index · entry #{String(result.bird_id ?? "?").padStart(3, "0")}
            </div>
          </div>
        )}

        {errMsg && (
          <div style={{ fontSize: "0.85em", color: "#c0392b", opacity: 0.9 }}>{errMsg}</div>
        )}

        <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end" }}>
          {status === "done" ? (
            <>
              <button className="bx-backbtn" onClick={() => { setFile(null); setPreview(null); setStatus("idle"); setResult(null); }}>
                Upload another
              </button>
              <button className="bx-backbtn" onClick={onClose} style={{ opacity: 1 }}>
                Done
              </button>
            </>
          ) : (
            <>
              <button className="bx-backbtn" onClick={onClose}>Cancel</button>
              <button
                className="bx-backbtn"
                onClick={submit}
                disabled={!file || status === "loading"}
                style={{ opacity: !file || status === "loading" ? 0.4 : 1, cursor: !file || status === "loading" ? "default" : "pointer" }}
              >
                {status === "loading" ? "Identifying…" : "Identify"}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
