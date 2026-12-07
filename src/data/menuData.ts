export interface BrandInfo {
  name: string;
  headerTitle: string;
  instagram: string;
  whatsappDisplay: string;
  whatsappNumber: string;
  address: string;
  priceEffectiveNote: string;
  colors: {
    primaryRed: string;
    secondaryGold: string;
    darkBrown: string;
    accentGreen: string;
    creamBg: string;
  };
}

export interface BusinessRules {
  freeDeliveryThreshold: number;
  freeDeliveryArea: string;
  freeDeliverySocialNote: string;
  freeStickerMinDaysBefore: number;
  freeStickerNote: string;
}

export interface CategoryInfo {
  id: 'tumpeng' | 'bento' | 'tradisional' | 'nasibox' | 'snack';
  name: string;
  subtitle: string;
}

export interface ProductVariant {
  id: string;
  group?: string;
  label: string;
  price: number | null;
  perPortion?: boolean;
  minPortion?: number;
  askAdmin?: boolean;
  items?: string[];
}

export interface ProductChoice {
  id: string;
  label: string;
  options: string[];
}

export interface ProductAddOn {
  id: string;
  label: string;
  price: number;
  isFlat: boolean;
}

export interface SnackBoxOption {
  id: string;
  label: string;
  price: number;
  supportsMineral: boolean;
}

export interface SnackItem {
  id: string;
  name: string;
  price: number;
}

export interface SnackGroup {
  id: string;
  name: string;
  isMineral?: boolean;
  items: SnackItem[];
}

export interface SnackMenuData {
  minBoxOrder: number;
  boxOptions: SnackBoxOption[];
  groups: SnackGroup[];
}

export type OccasionTag =
  | 'Ulang Tahun Anak'
  | 'Syukuran'
  | 'Selametan'
  | 'Acara Kantor'
  | 'Acara Sosial'
  | 'Hemat < 20rb';

export interface Product {
  id: string;
  categoryId: 'tumpeng' | 'bento' | 'tradisional' | 'nasibox';
  subCategory?: 'Nasi Kuning' | 'Nasi Bancakan Gudangan' | 'Nasi Liwetan';
  name: string;
  occasionTags: OccasionTag[];
  minOrder: number;
  unitLabel: string;
  pricingMode: 'variant' | 'tumpeng_kotak' | 'simple';
  price?: number;
  freeStickerEligible: boolean;
  note?: string;
  items?: string[];
  variants?: ProductVariant[];
  choices?: ProductChoice[];
  addOns?: ProductAddOn[];
  /** Opsional: URL atau path foto produk asli jika pemilik ingin mengganti ilustrasi */
  imageUrl?: string;
}

export interface MenuData {
  brand: BrandInfo;
  businessRules: BusinessRules;
  categories: CategoryInfo[];
  products: Product[];
  snackMenu: SnackMenuData;
}

export const MENU_DATA: MenuData = {
  brand: {
    name: "ELcatering",
    headerTitle: "ELCATERING'S MENU",
    instagram: "@Tumpengminisolo",
    whatsappDisplay: "08122.999.1242",
    whatsappNumber: "6281229991242",
    address: "Jl. Empu Prapanca 38, Songgolangit, Gentan, Sukoharjo",
    priceEffectiveNote: "Daftar harga Paket Eksklusif berlaku mulai April 2026",
    colors: {
      primaryRed: "#D92B1C",
      secondaryGold: "#D49B27",
      darkBrown: "#4A3B2C",
      accentGreen: "#3B7A47",
      creamBg: "#FAF7F2"
    }
  },
  businessRules: {
    freeDeliveryThreshold: 1000000,
    freeDeliveryArea: "Solo Kota",
    freeDeliverySocialNote: "Gratis ongkir Solo Kota untuk transaksi >= Rp 1.000.000 (khusus Tumpeng Wadah Kotak juga berlaku untuk pengantaran acara sosial dalam kota Solo).",
    freeStickerMinDaysBefore: 2,
    freeStickerNote: "Gratis desain & cetak stiker ucapan untuk pemesanan sebelum H-2."
  },
  categories: [
    { id: "tumpeng", name: "Tumpeng Hias", subtitle: "Selametan, Tampah & Wadah Kotak" },
    { id: "bento", name: "Bento Karakter", subtitle: "Bento Cetak Anak & Ulang Tahun" },
    { id: "tradisional", name: "Paket Tradisional", subtitle: "Nasi Kuning, Gudangan & Liwetan (5 Kemasan)" },
    { id: "nasibox", name: "Nasi Box Ekonomis", subtitle: "Praktis & Hemat Mulai Rp 15.000" },
    { id: "snack", name: "Snack Box & Jajanan", subtitle: "Racik Snack Manis, Gurih, Berat, Kletikan & Puding" }
  ],
  products: [
    {
      id: "tumpeng-selametan-mika",
      categoryId: "tumpeng",
      name: "Tumpeng Selametan (Mika 25cm)",
      occasionTags: ["Syukuran", "Selametan"],
      minOrder: 1,
      unitLabel: "paket",
      pricingMode: "variant",
      freeStickerEligible: false,
      variants: [
        {
          id: "selametan-2-3",
          label: "Tumpeng Selametan (Porsi 2-3 Orang)",
          price: 120000,
          items: ["Nasi kuning", "Ayam goreng", "Perkedel", "Telur suwir", "Kering kentang"]
        },
        {
          id: "rice-cake-2-3",
          label: "Rice Cake (Porsi 2-3 Orang)",
          price: 150000,
          items: ["Nasi kuning", "Bunga sosis", "Ayam goreng", "Perkedel", "Kering kentang"]
        }
      ],
      choices: [
        {
          id: "lauk-pelengkap",
          label: "Pilih Pelengkap (Pilih 1)",
          options: ["Mie goreng", "Sambal goreng kentang"]
        }
      ],
      addOns: []
    },
    {
      id: "tumpeng-tampah",
      categoryId: "tumpeng",
      name: "Tumpeng Tampah / Tambir",
      occasionTags: ["Syukuran", "Selametan", "Acara Kantor"],
      minOrder: 1,
      unitLabel: "tampah",
      pricingMode: "variant",
      freeStickerEligible: false,
      variants: [
        { id: "5-7-reg", group: "Porsi 5-7 Orang", label: "Porsi 5-7 • Reguler (Tanpa Ayam)", price: 215000, items: ["Nasi kuning", "Perkedel", "Telur suwir", "Kering kentang", "Mie goreng", "Sambal goreng kentang"] },
        { id: "5-7-exc", group: "Porsi 5-7 Orang", label: "Porsi 5-7 • Exclusive (Dengan Ayam)", price: 290000, items: ["Nasi kuning", "Ayam goreng", "Perkedel", "Telur suwir", "Kering kentang", "Mie goreng", "Sambal goreng kentang"] },
        { id: "5-7-ingkung", group: "Porsi 5-7 Orang", label: "Porsi 5-7 • Exclusive Ingkung", price: 370000, items: ["Nasi kuning", "Ayam kampung 1 ekor utuh", "Perkedel", "Telur suwir", "Kering kentang", "Mie goreng", "Sambal goreng kentang"] },
        { id: "10-15-reg", group: "Porsi 10-15 Orang", label: "Porsi 10-15 • Reguler (Tanpa Ayam)", price: 315000, items: ["Nasi kuning", "Perkedel", "Telur suwir", "Kering kentang", "Mie goreng", "Sambal goreng kentang"] },
        { id: "10-15-exc", group: "Porsi 10-15 Orang", label: "Porsi 10-15 • Exclusive (Dengan Ayam)", price: 565000, items: ["Nasi kuning", "Ayam goreng", "Perkedel", "Telur suwir", "Kering kentang", "Mie goreng", "Sambal goreng kentang"] },
        { id: "10-15-ingkung", group: "Porsi 10-15 Orang", label: "Porsi 10-15 • Exclusive Ingkung", price: 610000, items: ["Nasi kuning", "Ayam kampung 1 ekor utuh", "Perkedel", "Telur suwir", "Kering kentang", "Mie goreng", "Sambal goreng kentang"] },
        { id: "16-20-reg", group: "Porsi 16-20 Orang", label: "Porsi 16-20 • Reguler (Tanpa Ayam)", price: 415000, items: ["Nasi kuning", "Perkedel", "Telur suwir", "Kering kentang", "Mie goreng", "Sambal goreng kentang"] },
        { id: "16-20-exc", group: "Porsi 16-20 Orang", label: "Porsi 16-20 • Exclusive (Dengan Ayam)", price: 705000, items: ["Nasi kuning", "Ayam goreng", "Perkedel", "Telur suwir", "Kering kentang", "Mie goreng", "Sambal goreng kentang"] },
        { id: "16-20-ingkung", group: "Porsi 16-20 Orang", label: "Porsi 16-20 • Exclusive Ingkung", price: 750000, items: ["Nasi kuning", "Ayam kampung 1 ekor utuh", "Perkedel", "Telur suwir", "Kering kentang", "Mie goreng", "Sambal goreng kentang"] }
      ],
      choices: [],
      addOns: []
    },
    {
      id: "tumpeng-wadah-kotak",
      categoryId: "tumpeng",
      name: "Tumpeng Wadah Kotak",
      occasionTags: ["Syukuran", "Acara Kantor", "Acara Sosial"],
      minOrder: 1,
      unitLabel: "paket",
      pricingMode: "tumpeng_kotak",
      freeStickerEligible: true,
      note: "Harga dasar menggunakan pagar stik es krim. Gratis ongkir untuk acara sosial dalam kota Solo.",
      variants: [
        { id: "21-25-reg", label: "Porsi 21-25 Orang • Reguler (Tanpa Ayam)", price: 540000, perPortion: false, items: ["Nasi kuning", "Perkedel", "Telur suwir", "Kering kentang", "Mie goreng / Sambal goreng kentang"] },
        { id: "21-25-exc", label: "Porsi 21-25 Orang • Exclusive (Dengan Ayam)", price: 775000, perPortion: false, items: ["Nasi kuning", "Ayam goreng", "Perkedel", "Telur suwir", "Kering kentang", "Mie goreng", "Sambal goreng kentang"] },
        { id: "30-reg", label: "Porsi 30 Orang • Reguler (Tanpa Ayam)", price: 615000, perPortion: false, items: ["Nasi kuning", "Perkedel", "Telur suwir", "Kering kentang", "Mie goreng / Sambal goreng kentang"] },
        { id: "30-exc", label: "Porsi 30 Orang • Exclusive (Dengan Ayam)", price: 900000, perPortion: false, items: ["Nasi kuning", "Ayam goreng", "Perkedel", "Telur suwir", "Kering kentang", "Mie goreng", "Sambal goreng kentang"] },
        { id: "over30-reg", label: "Di Atas 30 Orang • Reguler (Per Porsi)", price: 20500, perPortion: true, minPortion: 31, items: ["Nasi kuning", "Perkedel", "Telur suwir", "Kering kentang", "Mie goreng / Sambal goreng kentang"] },
        { id: "over30-exc", label: "Di Atas 30 Orang • Exclusive (Per Porsi)", price: 30000, perPortion: true, minPortion: 31, items: ["Nasi kuning", "Ayam goreng", "Perkedel", "Telur suwir", "Kering kentang", "Mie goreng", "Sambal goreng kentang"] },
        { id: "kotak-ingkung", label: "Exclusive Ingkung (Ayam Kampung Utuh)", price: null, askAdmin: true, perPortion: false, items: ["Nasi kuning", "Ayam kampung 1 ekor utuh", "Perkedel", "Telur suwir", "Kering kentang", "Mie goreng", "Sambal goreng kentang"] }
      ],
      choices: [],
      addOns: [
        { id: "pagar-kacang-panjang", label: "Upgrade Pagar Rajutan Kacang Panjang (Flat)", price: 50000, isFlat: true }
      ]
    },
    {
      id: "bento-paket-1",
      categoryId: "bento",
      name: "Bento Paket 1 — Mika Kecil",
      occasionTags: ["Ulang Tahun Anak"],
      minOrder: 20,
      unitLabel: "pcs",
      pricingMode: "variant",
      freeStickerEligible: true,
      items: ["Nasi", "Nugget 3x", "Bunga sosis", "Fishball", "Mie goreng", "Jelly"],
      variants: [
        { id: "non-santan", label: "Paket Nasi Non Santan", price: 20500 },
        { id: "santan", label: "Paket Nasi Santan", price: 21500 },
        { id: "sticker-non-santan", label: "Paket Rice Sticker Non Santan", price: 22000 },
        { id: "sticker-santan", label: "Paket Rice Sticker Santan", price: 23000 }
      ]
    },
    {
      id: "bento-paket-2",
      categoryId: "bento",
      name: "Bento Paket 2 — Mika Sekat 4",
      occasionTags: ["Ulang Tahun Anak"],
      minOrder: 20,
      unitLabel: "pcs",
      pricingMode: "variant",
      freeStickerEligible: true,
      items: ["Nasi", "Ayam goreng", "Bunga sosis", "Fishball", "Mie goreng", "Susu mini", "Jelly"],
      variants: [
        { id: "non-santan", label: "Paket Nasi Non Santan", price: 29500 },
        { id: "santan", label: "Paket Nasi Santan", price: 30500 },
        { id: "sticker-non-santan", label: "Paket Rice Sticker Non Santan", price: 31000 },
        { id: "sticker-santan", label: "Paket Rice Sticker Santan", price: 32000 }
      ]
    },
    {
      id: "bento-paket-3",
      categoryId: "bento",
      name: "Bento Paket 3 — Mika Burger Transparan",
      occasionTags: ["Ulang Tahun Anak", "Hemat < 20rb"],
      minOrder: 30,
      unitLabel: "pcs",
      pricingMode: "variant",
      freeStickerEligible: false,
      note: "Minimal order 30 pcs.",
      items: ["Nasi", "Nugget 2x", "Mie goreng", "Jelly"],
      variants: [
        { id: "non-santan", label: "Paket Nasi Non Santan", price: 13000 },
        { id: "santan", label: "Paket Nasi Santan", price: 14000 },
        { id: "sticker-non-santan", label: "Paket Rice Sticker Non Santan", price: 14500 },
        { id: "sticker-santan", label: "Paket Rice Sticker Santan", price: 15500 }
      ]
    },
    {
      id: "bento-paket-4",
      categoryId: "bento",
      name: "Bento Paket 4 — Rice Bowl",
      occasionTags: ["Ulang Tahun Anak", "Hemat < 20rb"],
      minOrder: 20,
      unitLabel: "pcs",
      pricingMode: "variant",
      freeStickerEligible: true,
      items: ["Nasi", "Ayam goreng", "Fishball", "Mie goreng", "Jelly"],
      variants: [
        { id: "non-santan", label: "Paket Nasi Non Santan", price: 18000 },
        { id: "santan", label: "Paket Nasi Santan", price: 19000 },
        { id: "sticker-non-santan", label: "Paket Rice Sticker Non Santan", price: 19500 },
        { id: "sticker-santan", label: "Paket Rice Sticker Santan", price: 20500 }
      ]
    },
    {
      id: "bento-paket-5",
      categoryId: "bento",
      name: "Bento Paket 5 — Thinwal Sekat 3",
      occasionTags: ["Ulang Tahun Anak", "Hemat < 20rb"],
      minOrder: 20,
      unitLabel: "pcs",
      pricingMode: "variant",
      freeStickerEligible: true,
      items: ["Nasi", "Nugget 3x", "Bunga sosis", "Mie goreng"],
      variants: [
        { id: "non-santan", label: "Paket Nasi Non Santan", price: 19000 },
        { id: "santan", label: "Paket Nasi Santan", price: 20000 },
        { id: "sticker-non-santan", label: "Paket Rice Sticker Non Santan", price: 20500 },
        { id: "sticker-santan", label: "Paket Rice Sticker Santan", price: 21500 }
      ]
    },
    {
      id: "bento-paket-6",
      categoryId: "bento",
      name: "Bento Paket 6 — Thinwal Sekat 4",
      occasionTags: ["Ulang Tahun Anak"],
      minOrder: 20,
      unitLabel: "pcs",
      pricingMode: "variant",
      freeStickerEligible: true,
      items: ["Nasi", "Nugget 3x", "Terik ayam suwir", "Mie goreng", "Fishball", "Susu UHT"],
      variants: [
        { id: "non-santan", label: "Paket Nasi Non Santan", price: 24500 },
        { id: "santan", label: "Paket Nasi Santan", price: 26000 },
        { id: "sticker-non-santan", label: "Paket Rice Sticker Non Santan", price: 26500 },
        { id: "sticker-santan", label: "Paket Rice Sticker Santan", price: 27500 }
      ]
    },
    {
      id: "nasi-kuning-1",
      categoryId: "tradisional",
      subCategory: "Nasi Kuning",
      name: "Nasi Kuning — Paket 1",
      occasionTags: ["Syukuran", "Acara Kantor", "Hemat < 20rb"],
      minOrder: 20,
      unitLabel: "pax",
      pricingMode: "variant",
      freeStickerEligible: true,
      items: ["Nasi kuning", "Telur pindang 1/2", "Mie goreng", "Kering kentang", "Serundeng", "Kerupuk udang", "Lalap timun", "Selada", "Sendok makan"],
      variants: [
        { id: "dus-putih", label: "Dus Putih", price: 18500 },
        { id: "dus-kraf", label: "Dus Kraf", price: 19000 },
        { id: "tumpeng-mini", label: "Tumpeng Mini", price: 20500 },
        { id: "dus-jinjing", label: "Dus Jinjing", price: 20500 },
        { id: "besek", label: "Besek", price: 20500 }
      ]
    },
    {
      id: "nasi-kuning-2",
      categoryId: "tradisional",
      subCategory: "Nasi Kuning",
      name: "Nasi Kuning — Paket 2",
      occasionTags: ["Syukuran", "Acara Kantor"],
      minOrder: 20,
      unitLabel: "pax",
      pricingMode: "variant",
      freeStickerEligible: true,
      items: ["Nasi kuning", "Suwir ayam terik", "Telur suwir", "Kering kentang", "Mie", "Kerupuk udang", "Lalap timun", "Selada", "Sendok makan"],
      variants: [
        { id: "dus-putih", label: "Dus Putih", price: 20500 },
        { id: "dus-kraf", label: "Dus Kraf", price: 21000 },
        { id: "tumpeng-mini", label: "Tumpeng Mini", price: 22500 },
        { id: "dus-jinjing", label: "Dus Jinjing", price: 22500 },
        { id: "besek", label: "Besek", price: 22500 }
      ]
    },
    {
      id: "nasi-kuning-3",
      categoryId: "tradisional",
      subCategory: "Nasi Kuning",
      name: "Nasi Kuning — Paket 3",
      occasionTags: ["Syukuran", "Acara Kantor"],
      minOrder: 20,
      unitLabel: "pax",
      pricingMode: "variant",
      freeStickerEligible: true,
      items: ["Nasi kuning", "Ayam goreng", "Telur suwir", "Mie goreng", "Kering kentang", "Sambal goreng kentang", "Kerupuk udang", "Lalap timun", "Selada", "Sendok makan"],
      variants: [
        { id: "dus-putih", label: "Dus Putih", price: 27500 },
        { id: "dus-kraf", label: "Dus Kraf", price: 28000 },
        { id: "tumpeng-mini", label: "Tumpeng Mini", price: 29500 },
        { id: "dus-jinjing", label: "Dus Jinjing", price: 29500 },
        { id: "besek", label: "Besek", price: 29500 }
      ]
    },
    {
      id: "nasi-kuning-4",
      categoryId: "tradisional",
      subCategory: "Nasi Kuning",
      name: "Nasi Kuning — Paket 4",
      occasionTags: ["Syukuran", "Acara Kantor"],
      minOrder: 20,
      unitLabel: "pax",
      pricingMode: "variant",
      freeStickerEligible: true,
      items: ["Nasi kuning", "Ayam goreng", "Telur pindang", "Sambal goreng kentang", "Mie goreng", "Serundeng", "Perkedel", "Kering kentang", "Kerupuk udang", "Lalap timun", "Selada", "Sendok makan"],
      variants: [
        { id: "dus-putih", label: "Dus Putih", price: 33000 },
        { id: "dus-kraf", label: "Dus Kraf", price: 33500 },
        { id: "tumpeng-mini", label: "Tumpeng Mini", price: 36000 },
        { id: "dus-jinjing", label: "Dus Jinjing", price: 36000 },
        { id: "besek", label: "Besek", price: 36000 }
      ]
    },
    {
      id: "gudangan-1",
      categoryId: "tradisional",
      subCategory: "Nasi Bancakan Gudangan",
      name: "Nasi Bancakan Gudangan — Paket 1",
      occasionTags: ["Syukuran", "Selametan", "Hemat < 20rb"],
      minOrder: 20,
      unitLabel: "pax",
      pricingMode: "variant",
      freeStickerEligible: true,
      items: ["Nasi putih", "Telur rebus", "Gudangan", "Tempe goreng", "Tahu goreng", "Kerupuk", "Lalap timun", "Selada", "Sendok makan"],
      variants: [
        { id: "dus-putih", label: "Dus Putih", price: 18000 },
        { id: "dus-kraf", label: "Dus Kraf", price: 18500 },
        { id: "tumpeng-mini", label: "Tumpeng Mini", price: 20000 },
        { id: "dus-jinjing", label: "Dus Jinjing", price: 20000 },
        { id: "besek", label: "Besek", price: 20000 }
      ]
    },
    {
      id: "gudangan-2",
      categoryId: "tradisional",
      subCategory: "Nasi Bancakan Gudangan",
      name: "Nasi Bancakan Gudangan — Paket 2",
      occasionTags: ["Syukuran", "Selametan"],
      minOrder: 20,
      unitLabel: "pax",
      pricingMode: "variant",
      freeStickerEligible: true,
      items: ["Nasi putih", "Ayam goreng", "Telur rebus 1/2", "Gudangan", "Kerupuk", "Lalap timun", "Selada", "Sendok makan"],
      choices: [
        { id: "bacem", label: "Pilihan Bacem", options: ["Tempe bacem", "Tahu bacem"] }
      ],
      variants: [
        { id: "dus-putih", label: "Dus Putih", price: 22000 },
        { id: "dus-kraf", label: "Dus Kraf", price: 22500 },
        { id: "tumpeng-mini", label: "Tumpeng Mini", price: 24000 },
        { id: "dus-jinjing", label: "Dus Jinjing", price: 24000 },
        { id: "besek", label: "Besek", price: 24000 }
      ]
    },
    {
      id: "gudangan-3",
      categoryId: "tradisional",
      subCategory: "Nasi Bancakan Gudangan",
      name: "Nasi Bancakan Gudangan — Paket 3",
      occasionTags: ["Syukuran", "Selametan"],
      minOrder: 20,
      unitLabel: "pax",
      pricingMode: "variant",
      freeStickerEligible: true,
      items: ["Nasi putih", "Ayam goreng", "Gudangan", "Telur rebus", "Tahu bacem", "Tempe bacem", "Ikan asin", "Kerupuk", "Lalap timun", "Selada", "Sendok makan"],
      variants: [
        { id: "dus-putih", label: "Dus Putih", price: 27500 },
        { id: "dus-kraf", label: "Dus Kraf", price: 28000 },
        { id: "tumpeng-mini", label: "Tumpeng Mini", price: 30000 },
        { id: "dus-jinjing", label: "Dus Jinjing", price: 30000 },
        { id: "besek", label: "Besek", price: 30000 }
      ]
    },
    {
      id: "liwetan-1",
      categoryId: "tradisional",
      subCategory: "Nasi Liwetan",
      name: "Nasi Liwetan — Paket 1",
      occasionTags: ["Syukuran", "Acara Kantor"],
      minOrder: 20,
      unitLabel: "pax",
      pricingMode: "variant",
      freeStickerEligible: true,
      items: ["Nasi liwet", "Telur balado", "Tumis pepaya", "Sambal goreng kentang", "Lalap timun", "Selada", "Sendok makan"],
      choices: [
        { id: "gorengan", label: "Pilihan Lauk Goreng", options: ["Bakwan jagung", "Tahu + Tempe goreng"] }
      ],
      variants: [
        { id: "dus-putih", label: "Dus Putih", price: 20500 },
        { id: "dus-kraf", label: "Dus Kraf", price: 21000 },
        { id: "tumpeng-mini", label: "Tumpeng Mini", price: 22500 },
        { id: "dus-jinjing", label: "Dus Jinjing", price: 22500 },
        { id: "besek", label: "Besek", price: 22500 }
      ]
    },
    {
      id: "liwetan-2",
      categoryId: "tradisional",
      subCategory: "Nasi Liwetan",
      name: "Nasi Liwetan — Paket 2",
      occasionTags: ["Syukuran", "Acara Kantor"],
      minOrder: 20,
      unitLabel: "pax",
      pricingMode: "variant",
      freeStickerEligible: true,
      items: ["Nasi liwet", "Ayam goreng", "Telur asin 1/2", "Tumis pepaya", "Sambal goreng kentang", "Lalap timun", "Selada", "Sendok makan"],
      choices: [
        { id: "gorengan", label: "Pilihan Lauk Goreng", options: ["Bakwan jagung", "Tahu + Tempe goreng"] }
      ],
      variants: [
        { id: "dus-putih", label: "Dus Putih", price: 28000 },
        { id: "dus-kraf", label: "Dus Kraf", price: 28500 },
        { id: "tumpeng-mini", label: "Tumpeng Mini", price: 30000 },
        { id: "dus-jinjing", label: "Dus Jinjing", price: 30000 },
        { id: "besek", label: "Besek", price: 30000 }
      ]
    },
    {
      id: "liwetan-3",
      categoryId: "tradisional",
      subCategory: "Nasi Liwetan",
      name: "Nasi Liwetan — Paket 3",
      occasionTags: ["Syukuran", "Acara Kantor"],
      minOrder: 20,
      unitLabel: "pax",
      pricingMode: "variant",
      freeStickerEligible: true,
      items: ["Nasi liwet", "Ayam goreng", "Telur asin 1/2", "Cumi asin cabe ijo", "Tumis pepaya", "Sambal goreng kentang", "Kerupuk", "Lalap timun", "Selada", "Sendok makan"],
      choices: [
        { id: "gorengan", label: "Pilihan Lauk Goreng", options: ["Bakwan jagung", "Tahu + Tempe goreng"] }
      ],
      variants: [
        { id: "dus-putih", label: "Dus Putih", price: 34000 },
        { id: "dus-kraf", label: "Dus Kraf", price: 34500 },
        { id: "tumpeng-mini", label: "Tumpeng Mini", price: 37000 },
        { id: "dus-jinjing", label: "Dus Jinjing", price: 37000 },
        { id: "besek", label: "Besek", price: 37000 }
      ]
    },
    {
      id: "nasibox-1",
      categoryId: "nasibox",
      name: "Paket 1 Nasi Box",
      occasionTags: ["Acara Kantor", "Hemat < 20rb"],
      minOrder: 20,
      unitLabel: "box",
      pricingMode: "simple",
      price: 15000,
      freeStickerEligible: false,
      items: ["Nasi putih", "Balado telur puyuh", "Capcay", "Oseng kacang panjang", "Kerupuk", "Timun", "Sendok & tissue"]
    },
    {
      id: "nasibox-2",
      categoryId: "nasibox",
      name: "Paket 2 Nasi Box",
      occasionTags: ["Acara Kantor", "Hemat < 20rb"],
      minOrder: 20,
      unitLabel: "box",
      pricingMode: "simple",
      price: 15000,
      freeStickerEligible: false,
      items: ["Nasi putih", "Bestik ayam", "Capcay", "Sambal goreng kentang", "Kerupuk", "Timun", "Sendok & tissue"]
    },
    {
      id: "nasibox-3",
      categoryId: "nasibox",
      name: "Paket 3 Nasi Box",
      occasionTags: ["Acara Kantor", "Hemat < 20rb"],
      minOrder: 20,
      unitLabel: "box",
      pricingMode: "simple",
      price: 18000,
      freeStickerEligible: false,
      items: ["Nasi putih", "Bestik ayam", "Telur balado", "Oseng kacang panjang", "Kerupuk", "Timun", "Sendok & tissue"]
    },
    {
      id: "nasibox-4",
      categoryId: "nasibox",
      name: "Paket 4 Nasi Box",
      occasionTags: ["Acara Kantor", "Syukuran", "Hemat < 20rb"],
      minOrder: 20,
      unitLabel: "box",
      pricingMode: "simple",
      price: 18500,
      freeStickerEligible: false,
      items: ["Nasi kuning", "Terik ayam suwir", "Perkedel", "Oseng soun", "Telur suwir", "Kering kentang", "Kering tempe", "Kerupuk", "Timun", "Sendok & tissue"]
    },
    {
      id: "nasibox-5",
      categoryId: "nasibox",
      name: "Paket 5 — Lontong Opor",
      occasionTags: ["Syukuran", "Hemat < 20rb"],
      minOrder: 20,
      unitLabel: "box",
      pricingMode: "simple",
      price: 18000,
      freeStickerEligible: false,
      items: ["Opor ayam suwir", "Lontong", "Sambal krecek", "Telur rebus", "Kerupuk"]
    },
    {
      id: "nasibox-6",
      categoryId: "nasibox",
      name: "Paket 6 Nasi Box",
      occasionTags: ["Acara Kantor"],
      minOrder: 20,
      unitLabel: "box",
      pricingMode: "simple",
      price: 21000,
      freeStickerEligible: false,
      items: ["Nasi putih", "Lele goreng", "Sambal goreng kentang", "Oseng daun pepaya", "Sambal terasi", "Kerupuk", "Timun", "Sendok & tissue"]
    },
    {
      id: "nasibox-7",
      categoryId: "nasibox",
      name: "Paket 7 Nasi Box",
      occasionTags: ["Acara Kantor"],
      minOrder: 20,
      unitLabel: "box",
      pricingMode: "simple",
      price: 22000,
      freeStickerEligible: false,
      items: ["Nasi putih", "Ayam goreng", "Oseng soun", "Oseng kacang panjang", "Kerupuk", "Timun", "Sendok & tissue"]
    },
    {
      id: "nasibox-8",
      categoryId: "nasibox",
      name: "Paket 8 Nasi Box",
      occasionTags: ["Acara Kantor", "Syukuran"],
      minOrder: 20,
      unitLabel: "box",
      pricingMode: "simple",
      price: 25000,
      freeStickerEligible: false,
      items: ["Nasi kuning", "Ayam goreng", "Perkedel", "Sambal goreng kentang", "Telur suwir", "Kering kentang", "Kering tempe", "Kerupuk", "Timun", "Sendok & tissue"]
    },
    {
      id: "nasibox-9",
      categoryId: "nasibox",
      name: "Paket 9 Nasi Box",
      occasionTags: ["Acara Kantor", "Syukuran"],
      minOrder: 20,
      unitLabel: "box",
      pricingMode: "simple",
      price: 25500,
      freeStickerEligible: false,
      items: ["Nasi liwetan", "Ayam goreng", "Tahu & tempe goreng", "Oseng soun", "Oseng daun pepaya", "Sambal", "Sendok & tissue"]
    },
    {
      id: "nasibox-10",
      categoryId: "nasibox",
      name: "Paket 10 Nasi Box",
      occasionTags: ["Acara Kantor", "Syukuran"],
      minOrder: 20,
      unitLabel: "box",
      pricingMode: "simple",
      price: 25500,
      freeStickerEligible: false,
      items: ["Nasi liwetan", "Ayam goreng", "Telur asin 1/2", "Oseng daun pepaya", "Oseng soun", "Sambal", "Timun", "Sendok & tissue"]
    },
    {
      id: "nasibox-11",
      categoryId: "nasibox",
      name: "Paket 11 Nasi Box",
      occasionTags: ["Acara Kantor", "Syukuran"],
      minOrder: 20,
      unitLabel: "box",
      pricingMode: "simple",
      price: 26500,
      freeStickerEligible: false,
      items: ["Nasi putih", "Rendang sapi", "Tahu & tempe goreng", "Capcay", "Kerupuk", "Timun", "Sendok & tissue"]
    },
    {
      id: "nasibox-12",
      categoryId: "nasibox",
      name: "Paket 12 Nasi Box",
      occasionTags: ["Acara Kantor", "Syukuran"],
      minOrder: 20,
      unitLabel: "box",
      pricingMode: "simple",
      price: 27500,
      freeStickerEligible: false,
      items: ["Nasi liwetan", "Nila goreng", "Sambal goreng kentang", "Oseng pepaya", "Sambal", "Timun", "Sendok & tissue"]
    },
    {
      id: "nasibox-13",
      categoryId: "nasibox",
      name: "Paket 13 Nasi Box",
      occasionTags: ["Acara Kantor", "Syukuran"],
      minOrder: 20,
      unitLabel: "box",
      pricingMode: "simple",
      price: 29000,
      freeStickerEligible: false,
      items: ["Nasi putih", "Rendang sapi", "Capcay", "Oseng soun", "Sambal goreng kentang", "Sambal", "Kerupuk", "Timun", "Sendok & tissue"]
    }
  ],
  snackMenu: {
    minBoxOrder: 20,
    boxOptions: [
      { id: "tanpa-box", label: "Tanpa Box (Satuan / Tampah)", price: 0, supportsMineral: true },
      { id: "dus-pendek", label: "Dus Pendek (Tanpa Mineral Gelas)", price: 700, supportsMineral: false },
      { id: "dus-tinggi", label: "Dus Tinggi (Muat Mineral Gelas)", price: 1000, supportsMineral: true }
    ],
    groups: [
      {
        id: "snack-manis",
        name: "Snack Manis",
        items: [
          { id: "sm-banana-cake", name: "Banana Cake", price: 3500 },
          { id: "sm-brownis-almond", name: "Brownis Almond", price: 3500 },
          { id: "sm-brownis-slice", name: "Brownis Slice", price: 3000 },
          { id: "sm-brownis-pandan", name: "Brownis Pandan", price: 3000 },
          { id: "sm-bolu-kukus", name: "Bolu Kukus", price: 3500 },
          { id: "sm-bolu-jadul-mesis", name: "Bolu Jadul Mesis", price: 4000 },
          { id: "sm-bolu-kukus-pandan", name: "Bolu Kukus Pandan", price: 3500 },
          { id: "sm-bolen-pisang", name: "Bolen Pisang", price: 4500 },
          { id: "sm-bolen-tape-coklat", name: "Bolen Tape Coklat", price: 4500 },
          { id: "sm-cantik-manis", name: "Cantik Manis", price: 3500 },
          { id: "sm-tiramisu-keju", name: "Tiramisu Keju", price: 3500 },
          { id: "sm-rainbow-cake", name: "Rainbow Cake", price: 3500 },
          { id: "sm-naga-sari-pandan", name: "Naga Sari Pandan", price: 3500 },
          { id: "sm-kue-talam-nangka", name: "Kue Talam Nangka", price: 2500 },
          { id: "sm-kue-lumpur", name: "Kue Lumpur", price: 3500 },
          { id: "sm-prol-tape", name: "Prol Tape", price: 4000 },
          { id: "sm-kueku-merah", name: "Kueku Merah", price: 3500 },
          { id: "sm-onde-onde", name: "Onde Onde", price: 3500 },
          { id: "sm-egg-tart", name: "Egg Tart", price: 5000 },
          { id: "sm-klapertart", name: "Klapertart", price: 5500 },
          { id: "sm-pandan-keju", name: "Pandan Keju", price: 3500 },
          { id: "sm-opera-cake", name: "Opera Cake", price: 4000 },
          { id: "sm-putu-ayu", name: "Putu Ayu", price: 3500 },
          { id: "sm-lapis-surabaya", name: "Lapis Surabaya", price: 3500 },
          { id: "sm-pie-buah", name: "Pie Buah", price: 4000 },
          { id: "sm-pie-nanas", name: "Pie Nanas", price: 3500 },
          { id: "sm-soes-vanila", name: "Soes Vanila", price: 4500 },
          { id: "sm-soes-buah", name: "Soes Buah", price: 4500 },
          { id: "sm-soes-eclair", name: "Soes Eclair", price: 4500 },
          { id: "sm-kue-lapis-beras", name: "Kue Lapis Beras", price: 3500 },
          { id: "sm-kue-dadar-pisang", name: "Kue Dadar Pisang", price: 2500 },
          { id: "sm-kue-dadar-mawar", name: "Kue Dadar Mawar", price: 2500 },
          { id: "sm-kue-dadar-vanila", name: "Kue Dadar Vanila", price: 3500 },
          { id: "sm-mega-mendung", name: "Mega Mendung", price: 2500 }
        ]
      },
      {
        id: "snack-berat",
        name: "Snack Berat",
        items: [
          { id: "sb-arem2", name: "Arem-arem", price: 4000 },
          { id: "sb-lemper-ayam", name: "Lemper Ayam", price: 4000 },
          { id: "sb-lemper-abon", name: "Lemper Abon", price: 4000 },
          { id: "sb-semar-mendem", name: "Semar Mendem", price: 4500 },
          { id: "sb-ketan-serundeng", name: "Ketan Serundeng", price: 4500 },
          { id: "sb-wajik", name: "Wajik", price: 4500 },
          { id: "sb-roti-pisang", name: "Roti Pisang", price: 5500 },
          { id: "sb-burger-mini", name: "Burger Mini", price: 4500 },
          { id: "sb-donat-coklat", name: "Donat Coklat", price: 4000 },
          { id: "sb-donat-keju", name: "Donat Keju", price: 4000 },
          { id: "sb-makaroni-skotel", name: "Makaroni Skotel", price: 5500 }
        ]
      },
      {
        id: "snack-gurih",
        name: "Snack Gurih",
        items: [
          { id: "sg-risoles-roguth", name: "Risoles Roguth", price: 4000 },
          { id: "sg-risoles-mayonaise", name: "Risoles Mayonaise", price: 4000 },
          { id: "sg-sosis-solo", name: "Sosis Solo", price: 3500 },
          { id: "sg-sosis-basah", name: "Sosis Basah", price: 3500 },
          { id: "sg-sosis-oven-keju", name: "Sosis Oven Keju", price: 4000 },
          { id: "sg-sosis-sayur", name: "Sosis Sayur", price: 3000 },
          { id: "sg-kroket", name: "Kroket", price: 3500 },
          { id: "sg-martabak-asin", name: "Martabak Asin", price: 3500 },
          { id: "sg-pastel-sayur", name: "Pastel Sayur", price: 3500 },
          { id: "sg-sus-roguth", name: "Sus Roguth", price: 4500 },
          { id: "sg-pie-ayam-keju", name: "Pie Ayam Keju", price: 5000 }
        ]
      },
      {
        id: "kletikan",
        name: "Kletikan",
        items: [
          { id: "kl-kacang-oven", name: "Kacang Oven", price: 2000 },
          { id: "kl-kacang-bawang", name: "Kacang Bawang", price: 2500 },
          { id: "kl-cendol-keju", name: "Cendol Keju", price: 1500 },
          { id: "kl-emping-jagung", name: "Emping Jagung", price: 2000 },
          { id: "kl-pang-pang", name: "Pang Pang", price: 1500 },
          { id: "kl-soes-kering", name: "Soes Kering", price: 2000 },
          { id: "kl-bagelen", name: "Bagelen", price: 3000 },
          { id: "kl-kapri-tepung", name: "Kapri Tepung", price: 1500 },
          { id: "kl-potato", name: "Potato", price: 1500 },
          { id: "kl-kacang-koro", name: "Kacang Koro", price: 2500 }
        ]
      },
      {
        id: "puding",
        name: "Aneka Puding",
        items: [
          { id: "pd-mawar", name: "Puding Mawar", price: 3000 },
          { id: "pd-lumut", name: "Puding Lumut", price: 3000 },
          { id: "pd-strawberry", name: "Puding Strawberry", price: 3500 },
          { id: "pd-lemon", name: "Puding Lemon", price: 3500 },
          { id: "pd-moca", name: "Puding Moca", price: 3500 },
          { id: "pd-mangga", name: "Puding Mangga", price: 4000 },
          { id: "pd-coklat-keju", name: "Puding Coklat Keju", price: 4000 },
          { id: "pd-pronyes", name: "Puding Pronyes", price: 4000 },
          { id: "pd-cocopandan", name: "Puding Cocopandan", price: 4000 },
          { id: "pd-leci", name: "Puding Leci", price: 4500 },
          { id: "pd-oreo", name: "Puding Oreo", price: 4500 },
          { id: "pd-fla-crumble", name: "Puding Fla Crumble", price: 4500 }
        ]
      },
      {
        id: "air-mineral",
        name: "Air Mineral",
        isMineral: true,
        items: [
          { id: "am-le-minerale-330", name: "Le Minerale 330ml", price: 2500 },
          { id: "am-aqua-330", name: "Aqua 330ml", price: 2500 },
          { id: "am-cleo-220", name: "Cleo 220ml", price: 1200 },
          { id: "am-aqua-gelas", name: "Aqua Gelas", price: 1000 }
        ]
      }
    ]
  }
};
