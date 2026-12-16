// Data tiruan. Foto adalah foto stok sementara (Unsplash); ganti dengan foto proyek asli.
export type Category = "Rumah" | "Komersial" | "Interior";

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
  dusk: [U("1600585154340-be6161a56a0c"), "Rumah dua lantai berpanel kayu gelap menyala hangat saat senja, di bawah pohon eukaliptus besar"],
  timber: [U("1600566753190-17f0baa2a6c3"), "Rumah berfasad kayu dan panel hitam dengan pintu kaca tinggi dan atap miring"],
  villa: [U("1600596542815-ffad4c1539a9"), "Vila putih bertingkat dengan pagar kaca di tepi kolam renang biru"],
  pavilion: [U("1512917774080-9991f1c4c750"), "Paviliun putih beratap datar membuka ke kolam dan taman"],
  office: [U("1497366216548-37526070297c"), "Koridor kantor panjang dengan partisi kaca berbingkai hitam"],
  dining: [U("1559329007-40df8a9345d8"), "Ruang makan restoran dilihat dari atas dengan lantai inlay diagonal"],
  towers: [U("1486406146926-c627a92ad1ab"), "Menara kaca gelap dilihat dari bawah menembus langit"],
  living: [U("1600607687939-ce8a6c25118c"), "Ruang keluarga dengan dinding kayu dan bukaan kaca besar"],
  deck: [U("1604014237800-1c9102c219da"), "Ruang duduk terbuka menyatu dengan dek kayu dan dinding kayu"],
  lounge: [U("1524758631624-e2822e304c36"), "Interior berbingkai kayu pucat dengan kursi santai dan lampu busur"],
  parquet: [U("1493809842364-78817add7ffb"), "Ruang tamu berlantai parket tulang ikan dengan sofa biru"],
  sofa: [U("1618221195710-dd6b41faaea6"), "Ruang tamu dengan sofa abu-abu, lampu busur, dan jendela panjang"],
} as const;

type Pic = readonly [string, string];
const imgs = (...p: Pic[]) => p.map(([url, alt]) => ({ url, alt }));

export const studio = {
  name: "Rhythm Atelier",
  tagline: "Arsitektur yang berirama dengan cahaya dan ruang.",
};

export const contact = {
  email: "halo@rhytm.example",
  whatsapp: "+62 812 0000 0000",
  instagram: "@rhytm.studio",
  address: "Jl. Contoh Raya No. 12, Bandung",
};

export const about = {
  profile:
    "Rhytm adalah studio arsitektur kecil yang merancang rumah, ruang komersial, dan interior. Kami percaya bangunan yang baik terasa tenang, jujur pada materialnya, dan dekat dengan penghuninya.",
  philosophy: [
    { title: "Cahaya lebih dulu", text: "Setiap rancangan dimulai dari arah matahari dan bayangan, bukan dari bentuk." },
    { title: "Material jujur", text: "Kayu, beton, dan kaca dibiarkan tampil apa adanya dan menua dengan baik." },
    { title: "Ruang yang bernapas", text: "Bukaan, ketinggian, dan jeda dirancang agar ruang terasa lapang tanpa harus luas." },
  ],
  team: [
    { name: "Nadia Pratama", role: "Arsitek Utama" },
    { name: "Raka Wijaya", role: "Arsitek" },
    { name: "Sekar Lestari", role: "Desainer Interior" },
  ],
};

export const categories = ["Rumah", "Komersial", "Interior"] as const;

type Seed = Omit<Project, "coverImageUrl" | "coverAlt" | "images"> & { pics: Pic[] };

const seeds: Seed[] = [
  {
    slug: "rumah-kanopi", title: "Rumah Kanopi", category: "Rumah", location: "Bandung", year: 2025, areaSize: "240 m²", isFeatured: true,
    designStory: {
      background: "Keluarga muda ingin rumah yang terasa seperti berteduh di bawah pohon besar di lahan mereka, tanpa menebangnya.",
      concept: "Dua massa bertumpuk mengitari pohon. Atap menjorok menjadi kanopi, dan ruang keluarga membuka penuh ke halaman.",
      material: "Panel kayu tegak, rangka baja hitam, dan kaca bening. Cahaya sore menyala dari dalam.",
    },
    pics: [P.dusk, P.timber, P.deck, P.living],
  },
  {
    slug: "kafe-senja", title: "Kafe Senja", category: "Komersial", location: "Yogyakarta", year: 2024, areaSize: "120 m²", isFeatured: true,
    designStory: {
      background: "Pemilik ingin kafe yang ramai di sore hari tetapi tetap nyaman untuk duduk lama.",
      concept: "Denah mengelilingi satu lantai inlay diagonal; meja disusun mengikuti garis lantai agar ruang terbaca dari mana pun.",
      material: "Lantai inlay kayu dan marmer gelap, kursi rotan, dan lampu gantung kuningan.",
    },
    pics: [P.dining, P.lounge, P.sofa, P.office],
  },
  {
    slug: "loft-atrium", title: "Loft Atrium", category: "Interior", location: "Jakarta", year: 2025, areaSize: "85 m²", isFeatured: true,
    designStory: {
      background: "Unit sempit di lantai tinggi, dengan satu sisi kaca dan tiga sisi dinding mati.",
      concept: "Dinding kayu menjadi tulang punggung yang mengatur sirkulasi; furnitur rendah menjaga garis pandang ke luar.",
      material: "Kayu oak, plester abu muda, dan karpet wol tebal untuk meredam gema.",
    },
    pics: [P.living, P.parquet, P.sofa, P.deck],
  },
  {
    slug: "rumah-teras", title: "Rumah Teras", category: "Rumah", location: "Malang", year: 2023, areaSize: "190 m²", isFeatured: false,
    designStory: {
      background: "Lahan sempit menghadap jalan ramai; penghuni menginginkan privasi tanpa kehilangan udara.",
      concept: "Fasad tertutup kayu di jalan, tetapi bagian dalam membuka ke teras dan halaman belakang secara bertingkat.",
      material: "Kayu cuaca, panel baja hitam, dan batu kali di halaman.",
    },
    pics: [P.timber, P.pavilion, P.deck, P.villa],
  },
  {
    slug: "kantor-lumen", title: "Kantor Lumen", category: "Komersial", location: "Surabaya", year: 2024, areaSize: "420 m²", isFeatured: false,
    designStory: {
      background: "Perusahaan rintisan butuh kantor yang bisa tumbuh dari 20 ke 50 orang tanpa direnovasi ulang.",
      concept: "Satu koridor panjang dengan partisi kaca yang bisa dibuka atau ditutup; ruang rapat berjejer seperti ruas.",
      material: "Beton poles, kaca bingkai hitam, dan plafon kayu bergaris.",
    },
    pics: [P.office, P.towers, P.lounge, P.dining],
  },
  {
    slug: "vila-batu", title: "Vila Batu", category: "Rumah", location: "Batu", year: 2022, areaSize: "310 m²", isFeatured: false,
    designStory: {
      background: "Vila akhir pekan di lereng dengan pandangan ke lembah dan kolam sebagai pusat kegiatan.",
      concept: "Tiga lantai bergeser agar tiap kamar punya teras sendiri; kolam memantulkan cahaya ke dinding putih.",
      material: "Plester putih, kaca tanpa bingkai, dan keramik mozaik biru di kolam.",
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

/** Nomor takt: "T.01" untuk proyek ke-1. */
export const takt = (slug: string) => {
  const i = projects.findIndex((p) => p.slug === slug);
  return `T.${String(i + 1).padStart(2, "0")}`;
};
