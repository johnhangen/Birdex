// SVG silhouette paths — used when a bird is undiscovered or has no image.

export const SILHOUETTES = {
  perched: "M70 90 C56 88 46 78 46 65 C46 48 60 35 80 34 C88 28 98 22 110 20 C122 18 134 20 142 26 L154 22 L146 32 L138 36 C141 42 142 50 140 58 C138 72 130 84 118 88 L100 91 L96 104 L94 120 L90 120 L90 108 L88 102 L80 102 L80 114 L76 120 L74 120 L74 108 L72 102 C70 98 70 94 70 90 Z",
  owl: "M60 30 L70 15 L78 32 C88 28 102 28 112 32 L120 15 L130 30 C142 42 144 60 138 78 C132 96 118 108 100 110 C82 112 66 102 58 86 C50 70 50 48 60 30 Z M82 52 C78 52 76 55 76 58 C76 62 79 64 82 64 C85 64 88 62 88 58 C88 55 85 52 82 52 Z M108 52 C105 52 102 55 102 58 C102 62 105 64 108 64 C111 64 114 62 114 58 C114 55 111 52 108 52 Z",
  raptor: "M30 60 L70 52 L90 40 L102 30 C110 26 118 30 118 38 L116 50 L140 52 L170 60 L145 66 L128 68 L122 82 L118 96 L112 100 L108 96 L106 82 L100 74 L92 76 L70 72 L30 60 Z",
  hummingbird: "M70 70 C65 65 65 58 70 54 C80 48 95 48 105 54 L140 38 L108 62 C112 68 112 76 108 82 L130 92 L108 90 L102 100 L96 90 L82 92 L72 86 C66 82 65 76 70 70 Z M30 66 L70 62 L70 72 L30 70 Z",
  wader: "M90 30 L95 25 L108 26 L120 22 L140 24 L135 32 L122 34 L112 38 L105 48 L100 70 L108 95 L115 118 L108 118 L100 100 L92 95 L82 100 L78 118 L72 118 L76 98 L72 80 L66 68 L60 70 L52 68 L50 60 L58 54 L70 50 L80 42 L90 30 Z",
  diver: "M20 78 C30 68 50 62 80 60 C100 58 125 58 145 62 L170 66 L175 72 L168 76 L150 78 L140 82 L100 86 C70 88 45 88 28 84 C22 82 18 80 20 78 Z M80 60 L82 50 L90 44 L96 50 L95 60 Z",
  swallow: "M30 70 L60 60 L85 52 L105 48 L130 52 L150 60 L175 72 L155 70 L135 74 L140 88 L125 80 L108 82 L100 90 L92 80 L75 78 L60 82 L48 76 L30 70 Z",
  parrot: "M40 55 L55 45 L75 40 L95 38 C105 38 112 42 115 50 L120 42 L128 40 L132 46 L128 52 L120 56 L125 65 C128 75 125 85 118 92 L112 108 L106 92 L98 96 L90 108 L86 96 L78 100 L72 112 L68 100 C58 96 50 88 45 78 C40 68 38 60 40 55 Z",
};

// Assign a silhouette based on habitat / name hints so 400 species get varied art.
export function pickSilhouette(bird) {
  const h = (bird.habitat || "").toLowerCase();
  const n = (bird.name || "").toLowerCase();
  if (n.includes("owl")) return "owl";
  if (n.includes("hawk") || n.includes("eagle") || n.includes("falcon") || n.includes("kestrel") || n.includes("vulture") || n.includes("osprey")) return "raptor";
  if (n.includes("hummingbird")) return "hummingbird";
  if (n.includes("heron") || n.includes("egret") || n.includes("crane") || n.includes("stork")) return "wader";
  if (n.includes("loon") || n.includes("duck") || n.includes("goose") || n.includes("grebe") || n.includes("mallard")) return "diver";
  if (n.includes("swallow") || n.includes("martin") || n.includes("swift")) return "swallow";
  if (n.includes("parrot") || n.includes("macaw") || n.includes("parakeet")) return "parrot";
  if (h === "wetland" || h === "lake") return "diver";
  if (h === "cliff") return "raptor";
  if (h === "field") return "swallow";
  return "perched";
}

export const HABITATS = ["All", "Woodland", "Forest", "Garden", "Field", "Cliff", "Wetland", "Lake", "Urban", "Rainforest"];
