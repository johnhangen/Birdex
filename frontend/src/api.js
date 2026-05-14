const BASE = "/api/birds";

export async function listBirds() {
  const r = await fetch(BASE);
  if (!r.ok) throw new Error(`listBirds: ${r.status}`);
  return r.json();
}

export async function getBird(id) {
  const r = await fetch(`${BASE}/${id}`);
  if (!r.ok) throw new Error(`getBird(${id}): ${r.status}`);
  return r.json();
}

export async function ingestBird(file) {
  const body = new FormData();
  body.append("image", file);
  const r = await fetch(`${BASE}/ingest`, { method: "POST", body });
  if (!r.ok) throw new Error(`ingest: ${r.status}`);
  return r.json();
}
