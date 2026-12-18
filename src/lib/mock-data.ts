// Mock data. Stock photos (Unsplash) are temporary placeholders; replace with real project photography.
export type Category = "Residential" | "Commercial" | "Interior";

export type Project = {
  slug: string;
  title: string;
  category: Category;
  location: string;
  year: number;
  areaSize: string;
  coverImageUrl: string;
  coverAlt: string;
  isFeatured: boolean;
  designStory: { background: string; concept: string; material: string };
  images: { url: string; alt: string }[];
};

const U = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1800&q=75`;

const P = {
  dusk: [U("1600585154340-be6161a56a0c"), "Two-story dark timber house glowing warmly at dusk beneath a mature eucalyptus tree"],
  timber: [U("1600566753190-17f0baa2a6c3"), "Timber and black-paneled residence with tall glass doors and a pitched roof"],
  villa: [U("1600596542815-ffad4c1539a9"), "Stepped white villa with glass balustrades beside a blue swimming pool"],
  pavilion: [U("1512917774080-9991f1c4c750"), "Flat-roofed white pavilion opening onto a pool and landscaped garden"],
  office: [U("1497366216548-37526070297c"), "Long office corridor lined with black-framed glass partitions"],
  dining: [U("1559329007-40df8a9345d8"), "Overhead view of a restaurant dining room with diagonal inlaid flooring"],
  towers: [U("1486406146926-c627a92ad1ab"), "Dark glass towers rising upward against the sky"],
  living: [U("1600607687939-ce8a6c25118c"), "Living space with warm timber walls and expansive glazing"],
  deck: [U("1604014237800-1c9102c219da"), "Open sitting area flowing onto a timber deck and wood-clad wall"],
  lounge: [U("1524758631624-e2822e304c36"), "Pale timber-framed interior with lounge chairs and an arc floor lamp"],
  parquet: [U("1493809842364-78817add7ffb"), "Herringbone parquet living room anchored by a deep blue sofa"],
  sofa: [U("1618221195710-dd6b41faaea6"), "Living room with a grey sofa, arc lamp, and full-width windows"],
} as const;

type Pic = readonly [string, string];
const imgs = (...p: Pic[]) => p.map(([url, alt]) => ({ url, alt }));

export const studio = {
  name: "Rhythm Atelier",
  tagline: "Architecture tuned to natural light, honest materials, and quiet space.",
};

export const contact = {
  email: "hello@rhytm.example",
  whatsapp: "+62 812 0000 0000",
  instagram: "@rhytm.studio",
  address: "Jl. Contoh Raya No. 12, Bandung, Indonesia",
};

export const about = {
  profile:
    "Rhythm Atelier is an architecture and interior studio crafting residences, commercial spaces, and interiors. We believe enduring buildings feel calm, honest in their materials, and close to the lives within them.",
  philosophy: [
    {
      title: "Light comes first",
      text: "Every design begins with solar orientation, natural airflow, and shadow rather than outward form.",
    },
    {
      title: "Honest materials",
      text: "Timber, concrete, stone, and glass are left expressive and allowed to weather gracefully over time.",
    },
    {
      title: "Rooms that breathe",
      text: "Openings, ceiling height, and quiet pauses make spaces feel generous without excess footprint.",
    },
  ],
  team: [
    { name: "Nadia Pratama", role: "Principal Architect" },
    { name: "Raka Wijaya", role: "Architect" },
    { name: "Sekar Lestari", role: "Interior Designer" },
  ],
};

export const categories = ["Residential", "Commercial", "Interior"] as const;

type Seed = Omit<Project, "coverImageUrl" | "coverAlt" | "images"> & { pics: Pic[] };

const seeds: Seed[] = [
  {
    slug: "rumah-kanopi",
    title: "Canopy House",
    category: "Residential",
    location: "Bandung",
    year: 2025,
    areaSize: "240 m²",
    isFeatured: true,
    designStory: {
      background:
        "A young family wanted a home that felt like sheltering beneath the mature tree already standing on their plot, without cutting it down.",
      concept:
        "Two stacked volumes wrap gently around the trunk. Deep overhanging eaves act as a canopy while the living room opens completely to the garden.",
      material:
        "Vertical timber cladding, blackened steel framing, and clear glazing that lets evening light glow warmly from within.",
    },
    pics: [P.dusk, P.timber, P.deck, P.living],
  },
  {
    slug: "kafe-senja",
    title: "Dusk Café",
    category: "Commercial",
    location: "Yogyakarta",
    year: 2024,
    areaSize: "120 m²",
    isFeatured: true,
    designStory: {
      background:
        "The owners envisioned a café that feels lively in the late afternoon while remaining calm and unhurried for guests who stay for hours.",
      concept:
        "The plan revolves around a diagonal inlaid floor axis; tables follow those lines so the entire room reads clearly from every threshold.",
      material:
        "Inlaid timber and dark marble flooring, woven rattan seating, and brushed brass pendant fixtures.",
    },
    pics: [P.dining, P.lounge, P.sofa, P.office],
  },
  {
    slug: "loft-atrium",
    title: "Atrium Loft",
    category: "Interior",
    location: "Jakarta",
    year: 2025,
    areaSize: "85 m²",
    isFeatured: true,
    designStory: {
      background:
        "A compact high-rise apartment defined by a single glazed elevation and three solid perimeter walls.",
      concept:
        "A continuous timber spine organizes storage and circulation, while low-slung furniture preserves long sightlines toward the city horizon.",
      material:
        "Natural white oak, pale lime plaster, and dense wool rugs to soften room acoustics.",
    },
    pics: [P.living, P.parquet, P.sofa, P.deck],
  },
  {
    slug: "rumah-teras",
    title: "Terrace House",
    category: "Residential",
    location: "Malang",
    year: 2023,
    areaSize: "190 m²",
    isFeatured: false,
    designStory: {
      background:
        "Set on a narrow plot facing a busy street, the homeowners sought acoustic privacy without sacrificing cross-ventilation.",
      concept:
        "A quiet timber screen shields the street facade while the interior steps open toward planted terraces and a rear courtyard.",
      material:
        "Weathered teak, matte black steel panels, and split river stone across the courtyard.",
    },
    pics: [P.timber, P.pavilion, P.deck, P.villa],
  },
  {
    slug: "kantor-lumen",
    title: "Lumen Office",
    category: "Commercial",
    location: "Surabaya",
    year: 2024,
    areaSize: "420 m²",
    isFeatured: false,
    designStory: {
      background:
        "A growing technology company needed a workspace able to scale from 20 to 50 people without disruptive demolition.",
      concept:
        "A single daylight spine connects modular glass-partitioned bays, allowing meeting rooms and studios to expand or subdivide cleanly.",
      material:
        "Honed concrete floors, slim black-framed glazing, and slatted timber acoustic ceilings.",
    },
    pics: [P.office, P.towers, P.lounge, P.dining],
  },
  {
    slug: "vila-batu",
    title: "Stone Villa",
    category: "Residential",
    location: "Batu",
    year: 2022,
    areaSize: "310 m²",
    isFeatured: false,
    designStory: {
      background:
        "A hillside weekend retreat overlooking the valley, centered around shared outdoor living and a lap pool.",
      concept:
        "Three shifted levels give each bedroom its own private terrace while the pool reflects afternoon daylight across white plaster walls.",
      material:
        "Troweled white plaster, frameless glass railings, and deep cobalt mosaic tile.",
    },
    pics: [P.villa, P.pavilion, P.dusk, P.timber],
  },
];

export const projects: Project[] = seeds.map(({ pics, ...s }) => ({
  ...s,
  coverImageUrl: pics[0][0],
  coverAlt: pics[0][1],
  images: imgs(...pics),
}));

export const featuredProjects = projects.filter((p) => p.isFeatured);
export const featuredProject = featuredProjects[0];

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug);
}

export function getNeighbours(slug: string) {
  const i = projects.findIndex((p) => p.slug === slug);
  return {
    prev: i > 0 ? projects[i - 1] : projects[projects.length - 1],
    next: i < projects.length - 1 ? projects[i + 1] : projects[0],
  };
}

/** Takt number: "T.01" for the first project. */
export const takt = (slug: string) => {
  const i = projects.findIndex((p) => p.slug === slug);
  return `T.${String(i + 1).padStart(2, "0")}`;
};
