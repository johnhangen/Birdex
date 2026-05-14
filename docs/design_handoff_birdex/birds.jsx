// Bird data — silhouettes drawn in SVG, prose original, stats realistic but hand-authored.
// Silhouettes use simple stylized path shapes, not traced from reference.

const BIRDS = [
  {
    id: 1,
    name: "American Robin",
    sci: "Turdus migratorius",
    habitat: "Woodland",
    size: 25,
    wingspan: 36,
    rarity: "Common",
    diet: "Omnivore",
    status: "Least Concern",
    song: "Cheerily, cheer-up, cheerily",
    colors: ["#7a4a2e", "#c85a3a", "#efe6d4"],
    blurb: "A familiar lawn-hopper with a rust-orange breast and a habit of cocking its head to listen for worms underground.",
    facts: [
      "Can produce three broods in a single breeding season.",
      "Eats earthworms in the morning and fruit in the afternoon.",
      "Not actually closely related to the European Robin — both just happen to have red breasts."
    ],
    sightings: 142,
  },
  {
    id: 2,
    name: "Northern Cardinal",
    sci: "Cardinalis cardinalis",
    habitat: "Woodland",
    size: 22,
    wingspan: 31,
    rarity: "Common",
    diet: "Granivore",
    status: "Least Concern",
    song: "Birdy-birdy-birdy, cheer cheer cheer",
    colors: ["#b8241a", "#2a1612", "#efe6d4"],
    blurb: "The crested scarlet male is one of the most recognizable birds in North America; females wear a more subtle buff-olive with red accents.",
    facts: [
      "Both male and female sing — unusual among songbirds.",
      "Does not migrate; pairs often stay together year-round.",
      "The state bird of seven U.S. states."
    ],
    sightings: 98,
  },
  {
    id: 3,
    name: "Great Horned Owl",
    sci: "Bubo virginianus",
    habitat: "Forest",
    size: 56,
    wingspan: 140,
    rarity: "Uncommon",
    diet: "Carnivore",
    status: "Least Concern",
    song: "Deep, muffled hoo-h'hoo-hoo-hoo",
    colors: ["#5a4a32", "#2e241a", "#d8c9a8"],
    blurb: "A heavy-bodied nocturnal predator with ear-like tufts and a grip strong enough to crush the spine of prey larger than itself.",
    facts: [
      "Has essentially no sense of smell — which is why it's one of the few predators that eats skunks.",
      "Can rotate its head about 270 degrees.",
      "Breeds in winter; females may be on the nest in snow."
    ],
    sightings: 12,
  },
  {
    id: 4,
    name: "Peregrine Falcon",
    sci: "Falco peregrinus",
    habitat: "Cliff",
    size: 45,
    wingspan: 100,
    rarity: "Uncommon",
    diet: "Carnivore",
    status: "Least Concern",
    song: "Sharp, repeated kak-kak-kak",
    colors: ["#3a4152", "#1a1e28", "#e8e4dc"],
    blurb: "The fastest animal on Earth in a hunting stoop, clocked at over 380 km/h as it folds its wings and falls onto prey from above.",
    facts: [
      "Has nested on skyscraper ledges in every major North American city.",
      "Nearly extinct in the 1970s due to DDT thinning eggshells.",
      "A specialized third eyelid clears its eyes at dive speed."
    ],
    sightings: 4,
  },
  {
    id: 5,
    name: "Ruby-throated Hummingbird",
    sci: "Archilochus colubris",
    habitat: "Garden",
    size: 9,
    wingspan: 11,
    rarity: "Common",
    diet: "Nectarivore",
    status: "Least Concern",
    song: "Thin, squeaky chip notes",
    colors: ["#1f5c3a", "#b8241a", "#efe6d4"],
    blurb: "A jewel of a bird that weighs less than a penny and crosses the Gulf of Mexico without stopping — 800 km on a single flight.",
    facts: [
      "Beats its wings 53 times a second.",
      "Heart rate exceeds 1,200 beats per minute in flight.",
      "Can fly backwards and hover indefinitely."
    ],
    sightings: 67,
  },
  {
    id: 6,
    name: "Blue Jay",
    sci: "Cyanocitta cristata",
    habitat: "Woodland",
    size: 28,
    wingspan: 42,
    rarity: "Common",
    diet: "Omnivore",
    status: "Least Concern",
    song: "Loud jay-jay and mimicked hawk calls",
    colors: ["#3a6ea8", "#1e2e4e", "#efe6d4"],
    blurb: "A bold, noisy corvid that caches thousands of acorns each autumn and is partly responsible for the post-glacial northward spread of oaks.",
    facts: [
      "Its blue color is structural — no blue pigment exists in the feather.",
      "Can mimic the calls of Red-shouldered and Red-tailed Hawks.",
      "Will form loose flocks of 5–250 to mob predators."
    ],
    sightings: 54,
  },
  {
    id: 7,
    name: "Barn Swallow",
    sci: "Hirundo rustica",
    habitat: "Field",
    size: 18,
    wingspan: 33,
    rarity: "Common",
    diet: "Insectivore",
    status: "Least Concern",
    song: "Continuous twittering warble",
    colors: ["#2a3868", "#c4603e", "#efe6d4"],
    blurb: "A deeply forked-tail aerialist that feeds on the wing, building mud-cup nests on rafters and eaves on six of the seven continents.",
    facts: [
      "Females prefer males with longer, more symmetric tail streamers.",
      "Has expanded its range worldwide by following human structures.",
      "Drinks by skimming the surface of ponds at full speed."
    ],
    sightings: 38,
  },
  {
    id: 8,
    name: "Snowy Egret",
    sci: "Egretta thula",
    habitat: "Wetland",
    size: 61,
    wingspan: 104,
    rarity: "Uncommon",
    diet: "Piscivore",
    status: "Least Concern",
    song: "Rasping, nasal aaah calls",
    colors: ["#fafaf7", "#1a1a1a", "#f2c94c"],
    blurb: "A pure-white wader with a black bill, black legs, and startling yellow feet — it vibrates those feet in shallow water to flush prey.",
    facts: [
      "Was nearly wiped out in the 1890s for its breeding plumes.",
      "The bright yellow feet are a feeding adaptation, not decoration.",
      "Stands motionless and then lunges — a still-hunt strategy."
    ],
    sightings: 21,
  },
  {
    id: 9,
    name: "Common Loon",
    sci: "Gavia immer",
    habitat: "Lake",
    size: 81,
    wingspan: 140,
    rarity: "Uncommon",
    diet: "Piscivore",
    status: "Least Concern",
    song: "Yodeling tremolo and mournful wail",
    colors: ["#14171c", "#e8e4dc", "#8a0f0f"],
    blurb: "A heavy-boned diver of northern lakes whose eerie night call is the acoustic signature of the boreal wilderness.",
    facts: [
      "Solid bones (unusual for a bird) let it submerge easily.",
      "Can dive to 60 m and hold its breath for nearly two minutes.",
      "Cannot walk on land — its legs are set too far back."
    ],
    sightings: 7,
  },
  {
    id: 10,
    name: "Cedar Waxwing",
    sci: "Bombycilla cedrorum",
    habitat: "Woodland",
    size: 17,
    wingspan: 29,
    rarity: "Uncommon",
    diet: "Frugivore",
    status: "Least Concern",
    song: "High, thin whistles — sree sree",
    colors: ["#8a7048", "#2a241a", "#e8b82c"],
    blurb: "A sleek, crested berry-eater in a silken tan suit, with a black bandit mask and wax-red droplets on its wing-tips.",
    facts: [
      "Will sometimes get drunk on fermented berries.",
      "Passes berries down a line during courtship.",
      "The red wax-tips come from a pigment in its fruit diet."
    ],
    sightings: 29,
  },
  {
    id: 11,
    name: "Scarlet Macaw",
    sci: "Ara macao",
    habitat: "Rainforest",
    size: 89,
    wingspan: 120,
    rarity: "Rare",
    diet: "Frugivore",
    status: "Least Concern",
    song: "Loud, grating raaaawk",
    colors: ["#d8221a", "#e8a019", "#1e5ea8"],
    blurb: "A living fire in the rainforest canopy — red, yellow, and blue — that cracks palm nuts with a hooked bill and pairs for life.",
    facts: [
      "Gathers at clay licks to neutralize toxins in unripe seeds.",
      "Can live 40–50 years in the wild, longer in captivity.",
      "Learns recognizable vocalizations from its flock."
    ],
    sightings: 2,
  },
  {
    id: 12,
    name: "House Sparrow",
    sci: "Passer domesticus",
    habitat: "Urban",
    size: 16,
    wingspan: 24,
    rarity: "Common",
    diet: "Granivore",
    status: "Least Concern",
    song: "Monotonous chirrup chirrup",
    colors: ["#6a4a2e", "#2a1f14", "#d8c9a8"],
    blurb: "The small brown bird that hops around café tables on four continents — a domestic commensal that has traveled with humans for 10,000 years.",
    facts: [
      "One of the most widely distributed wild birds on the planet.",
      "Dust-bathes and water-bathes on the same day.",
      "Will build nests in streetlights, signs, and building vents."
    ],
    sightings: 203,
  },
];

// Silhouette SVG paths — abstract stylized shapes, not traced.
// Each is a ~200x140 viewBox filled with currentColor.
const SILHOUETTES = {
  // Perching songbird — rounder body, pointed beak, slender legs
  perched: "M70 90 C56 88 46 78 46 65 C46 48 60 35 80 34 C88 28 98 22 110 20 C122 18 134 20 142 26 L154 22 L146 32 L138 36 C141 42 142 50 140 58 C138 72 130 84 118 88 L100 91 L96 104 L94 120 L90 120 L90 108 L88 102 L80 102 L80 114 L76 120 L74 120 L74 108 L72 102 C70 98 70 94 70 90 Z",
  // Owl — round, big-headed, ear tufts
  owl: "M60 30 L70 15 L78 32 C88 28 102 28 112 32 L120 15 L130 30 C142 42 144 60 138 78 C132 96 118 108 100 110 C82 112 66 102 58 86 C50 70 50 48 60 30 Z M82 52 C78 52 76 55 76 58 C76 62 79 64 82 64 C85 64 88 62 88 58 C88 55 85 52 82 52 Z M108 52 C105 52 102 55 102 58 C102 62 105 64 108 64 C111 64 114 62 114 58 C114 55 111 52 108 52 Z",
  // Raptor in stoop — falcon/hawk swept wings
  raptor: "M30 60 L70 52 L90 40 L102 30 C110 26 118 30 118 38 L116 50 L140 52 L170 60 L145 66 L128 68 L122 82 L118 96 L112 100 L108 96 L106 82 L100 74 L92 76 L70 72 L30 60 Z",
  // Hummingbird — tiny with long bill, hovering
  hummingbird: "M70 70 C65 65 65 58 70 54 C80 48 95 48 105 54 L140 38 L108 62 C112 68 112 76 108 82 L130 92 L108 90 L102 100 L96 90 L82 92 L72 86 C66 82 65 76 70 70 Z M30 66 L70 62 L70 72 L30 70 Z",
  // Long-neck wader — egret/heron
  wader: "M90 30 L95 25 L108 26 L120 22 L140 24 L135 32 L122 34 L112 38 L105 48 L100 70 L108 95 L115 118 L108 118 L100 100 L92 95 L82 100 L78 118 L72 118 L76 98 L72 80 L66 68 L60 70 L52 68 L50 60 L58 54 L70 50 L80 42 L90 30 Z",
  // Loon / diving waterbird — low slung with pointed bill
  diver: "M20 78 C30 68 50 62 80 60 C100 58 125 58 145 62 L170 66 L175 72 L168 76 L150 78 L140 82 L100 86 C70 88 45 88 28 84 C22 82 18 80 20 78 Z M80 60 L82 50 L90 44 L96 50 L95 60 Z",
  // Swallow — forked tail, swept wings
  swallow: "M30 70 L60 60 L85 52 L105 48 L130 52 L150 60 L175 72 L155 70 L135 74 L140 88 L125 80 L108 82 L100 90 L92 80 L75 78 L60 82 L48 76 L30 70 Z",
  // Parrot / macaw — hooked bill, long tail
  parrot: "M40 55 L55 45 L75 40 L95 38 C105 38 112 42 115 50 L120 42 L128 40 L132 46 L128 52 L120 56 L125 65 C128 75 125 85 118 92 L112 108 L106 92 L98 96 L90 108 L86 96 L78 100 L72 112 L68 100 C58 96 50 88 45 78 C40 68 38 60 40 55 Z",
};

const HABITATS = ["All", "Woodland", "Forest", "Garden", "Field", "Cliff", "Wetland", "Lake", "Urban", "Rainforest"];

const SIL_MAP = {
  1: "perched", 2: "perched", 3: "owl", 4: "raptor", 5: "hummingbird",
  6: "perched", 7: "swallow", 8: "wader", 9: "diver", 10: "perched",
  11: "parrot", 12: "perched",
};

Object.assign(window, { BIRDS, SILHOUETTES, HABITATS, SIL_MAP });
