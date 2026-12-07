import React, { useState, useMemo, useEffect } from 'react';
import { MENU_DATA, OccasionTag, Product } from './data/menuData';
import { PRODUCT_IMAGES } from './data/productimages';
import {
  calculateCartSummary,
  CartItem,
  formatRupiah,
} from './utils/pricing';
import { ElCateringLogo } from './components/ElCateringLogo';
import { ProductCard } from './components/ProductCard';
import { ConfiguratorModal } from './components/ConfiguratorModal';
import { SmartCartDrawer } from './components/SmartCartDrawer';
import { SnackBoxBuilder } from './components/SnackBoxBuilder';
import { MenuListOverview } from './components/MenuListOverview';
import {
  Search,
  ShoppingBag,
  X,
  MapPin,
  Phone,
  Instagram,
  CheckCircle2,
  SlidersHorizontal,
  Truck,
  Sparkles,
  Flame,
  ArrowDown,
} from 'lucide-react';

type MainCategoryFilter =
  | 'all'
  | 'tumpeng'
  | 'bento'
  | 'tradisional'
  | 'nasibox'
  | 'snack';
type TradisionalSubFilter =
  | 'all'
  | 'Nasi Kuning'
  | 'Nasi Bancakan Gudangan'
  | 'Nasi Liwetan';

const OCCASION_CHIPS: OccasionTag[] = [
  'Ulang Tahun Anak',
  'Syukuran',
  'Selametan',
  'Acara Kantor',
  'Hemat < 20rb',
];

const CART_STORAGE_KEY = 'elcatering_smart_cart_v1';

export default function App() {
  const [selectedCategory, setSelectedCategory] =
    useState<MainCategoryFilter>('all');
  const [selectedSubCategory, setSelectedSubCategory] =
    useState<TradisionalSubFilter>('all');
  const [selectedOccasion, setSelectedOccasion] = useState<OccasionTag | null>(
    null
  );
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);

  const [activeProductForModal, setActiveProductForModal] =
    useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [recentAddedToast, setRecentAddedToast] = useState<string | null>(null);

  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage errors
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage errors
    }
  }, [cartItems]);

  const handleCategoryChange = (cat: MainCategoryFilter) => {
    setSelectedCategory(cat);
    if (cat !== 'tradisional') {
      setSelectedSubCategory('all');
    }
  };

  const handleOccasionToggle = (tag: OccasionTag) => {
    setSelectedOccasion((prev) => (prev === tag ? null : tag));
  };

  const handleResetFilters = () => {
    setSelectedCategory('all');
    setSelectedSubCategory('all');
    setSelectedOccasion(null);
    setSearchQuery('');
  };

  const handleAddToCart = (newItem: CartItem) => {
    setCartItems((prev) => {
      const existingIndex = prev.findIndex(
        (i) => i.compositeKey === newItem.compositeKey
      );
      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: updated[existingIndex].quantity + newItem.quantity,
        };
        return updated;
      }
      return [...prev, newItem];
    });

    setRecentAddedToast(
      `${newItem.productName} (${newItem.variantLabel}) ditambahkan ke keranjang`
    );
    setTimeout(() => {
      setRecentAddedToast((current) =>
        current?.includes(newItem.productName) ? null : current
      );
    }, 3200);
  };

  const handleUpdateCartQuantity = (compositeKey: string, newQty: number) => {
    setCartItems((prev) =>
      prev.map((item) =>
        item.compositeKey === compositeKey
          ? { ...item, quantity: Math.max(item.minOrder, newQty) }
          : item
      )
    );
  };

  const handleRemoveCartItem = (compositeKey: string) => {
    setCartItems((prev) =>
      prev.filter((item) => item.compositeKey !== compositeKey)
    );
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return MENU_DATA.products.filter((product) => {
      if (
        selectedCategory !== 'all' &&
        product.categoryId !== selectedCategory
      ) {
        return false;
      }

      if (
        selectedCategory === 'tradisional' &&
        selectedSubCategory !== 'all' &&
        product.subCategory !== selectedSubCategory
      ) {
        return false;
      }

      if (
        selectedOccasion &&
        !product.occasionTags.includes(selectedOccasion)
      ) {
        return false;
      }

      if (q) {
        const inName = product.name.toLowerCase().includes(q);
        const inSub = product.subCategory?.toLowerCase().includes(q) ?? false;
        const inItems =
          product.items?.some((i) => i.toLowerCase().includes(q)) ?? false;
        const inVariants =
          product.variants?.some(
            (v) =>
              v.label.toLowerCase().includes(q) ||
              (v.items?.some((vi) => vi.toLowerCase().includes(q)) ?? false)
          ) ?? false;

        if (!inName && !inSub && !inItems && !inVariants) {
          return false;
        }
      }

      return true;
    });
  }, [
    selectedCategory,
    selectedSubCategory,
    selectedOccasion,
    searchQuery,
  ]);

  const categoryNameMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const c of MENU_DATA.categories) {
      map[c.id] = c.name;
    }
    return map;
  }, []);

  const cartSummary = useMemo(
    () => calculateCartSummary(cartItems),
    [cartItems]
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#4A3B2C] overflow-x-hidden pb-28">
      {/* 1. Top Promo Bar + Sleek Sticky Header */}
      <div className="sticky top-0 z-30 shadow-xs">
        {/* Compact 1-Line Top Promo Bar */}
        <div className="bg-[#3B7A47] text-white px-3 py-1 text-center text-[11px] sm:text-xs font-semibold tracking-wide">
          <p className="max-w-6xl mx-auto whitespace-nowrap overflow-hidden text-ellipsis">
            Gratis Ongkir Solo (≥1Jt) • Gratis Stiker H-2
          </p>
        </div>

        {/* Sticky Main Header */}
        <header className="bg-white/90 backdrop-blur-md border-b border-amber-900/10 px-3.5 sm:px-6 py-2">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
            {/* Brand Zone */}
            <a
              href="#top"
              className="flex items-center gap-2.5 min-w-0 focus:outline-none"
            >
              <ElCateringLogo size={38} />
              <div className="min-w-0">
                <span className="font-display text-base sm:text-lg font-bold tracking-tight text-[#4A3B2C] block leading-none truncate">
                  {MENU_DATA.brand.name}
                </span>
                <span className="text-[11px] sm:text-xs font-semibold text-[#D92B1C] block mt-0.5 truncate">
                  {MENU_DATA.brand.instagram}
                </span>
              </div>
            </a>

            {/* Desktop Inline Search Bar */}
            <div className="hidden md:flex flex-1 max-w-md mx-4">
              <div className="relative w-full">
                <Search
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#4A3B2C]/50"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari tumpeng, bento, gudangan, liwetan, lauk..."
                  aria-label="Cari menu katering"
                  className="w-full h-10 rounded-xl border border-amber-900/15 bg-[#FAF7F2] pl-10 pr-8 text-sm text-[#4A3B2C] placeholder:text-[#4A3B2C]/50 focus:border-[#D92B1C] focus:bg-white focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Bersihkan pencarian"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#4A3B2C]/50 hover:text-[#4A3B2C]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Right Actions: Mobile Search Trigger & Compact Cart Button */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setIsSearchOpen((prev) => !prev)}
                aria-label="Cari menu"
                aria-expanded={isSearchOpen}
                className="md:hidden h-10 w-10 inline-flex items-center justify-center rounded-xl border border-amber-900/15 bg-[#FAF7F2] text-[#4A3B2C] hover:bg-[#4A3B2C]/10 transition-colors"
              >
                {isSearchOpen ? (
                  <X className="h-4 w-4" />
                ) : (
                  <Search className="h-4 w-4" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                aria-label={`Buka keranjang pesanan (${cartItems.length} item)`}
                className="h-10 inline-flex items-center gap-1.5 sm:gap-2 rounded-xl bg-[#D92B1C] px-2.5 sm:px-4 text-xs sm:text-sm font-bold text-white shadow-xs hover:bg-[#B82215] transition-colors whitespace-nowrap"
              >
                <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">Keranjang</span>
                <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-white px-1.5 font-sans text-xs font-extrabold text-[#D92B1C] tabular-nums">
                  {cartItems.length}
                </span>
              </button>
            </div>
          </div>

          {/* Mobile Expandable Search Input */}
          {isSearchOpen && (
            <div className="md:hidden pt-2 pb-1 max-w-6xl mx-auto">
              <div className="relative w-full">
                <Search
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#4A3B2C]/50"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari tumpeng, bento, gudangan, liwetan, lauk..."
                  aria-label="Cari menu katering mobile"
                  autoFocus
                  className="w-full h-10 rounded-xl border border-amber-900/20 bg-[#FAF7F2] pl-10 pr-9 text-sm text-[#4A3B2C] placeholder:text-[#4A3B2C]/50 focus:border-[#D92B1C] focus:bg-white focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Bersihkan pencarian"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#4A3B2C]/60"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          )}
        </header>
      </div>

      {/* Toast Notification when an item is added */}
      {recentAddedToast && (
        <div
          role="status"
          className="fixed bottom-20 right-4 left-4 sm:left-auto z-40 max-w-sm rounded-2xl bg-[#2A1B12] text-[#FAF7F2] px-4 py-3 shadow-2xl border border-amber-500/25 flex items-center gap-3"
        >
          <CheckCircle2 className="h-5 w-5 text-[#3B7A47] shrink-0" />
          <div className="text-xs font-medium leading-snug flex-1">
            {recentAddedToast}
          </div>
          <button
            type="button"
            onClick={() => {
              setRecentAddedToast(null);
              setIsCartOpen(true);
            }}
            className="text-xs font-bold text-[#D49B27] hover:underline shrink-0"
          >
            Lihat
          </button>
        </div>
      )}

      {/* Main Content Container */}
      <main
        id="top"
        className="flex-1 max-w-6xl w-full mx-auto px-3.5 sm:px-6 pt-3 sm:pt-6 pb-8 space-y-5 sm:space-y-8"
      >
        {/* 2. Hero Section: "Visual-First & Artistik (Warm Solo Heritage)" */}
        <section className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-br from-[#2A1B12] via-[#362216] to-[#1E120B] text-[#FAF7F2] border border-[#D49B27]/30 p-4 sm:p-7 shadow-xl">
          {/* Top-right Solo Floral/Batik Kawung Line-Art SVG Ornament (8% opacity) */}
          <svg
            viewBox="0 0 260 260"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="pointer-events-none absolute -top-10 -right-10 h-56 w-56 sm:h-72 sm:w-72 text-[#D49B27] opacity-[0.08]"
          >
            <circle cx="130" cy="130" r="118" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="130" cy="130" r="88" stroke="currentColor" strokeWidth="1.2" strokeDasharray="4 4" />
            <path
              d="M130 12C155 68 192 105 248 130C192 155 155 192 130 248C105 192 68 155 12 130C68 105 105 68 130 12Z"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <path
              d="M130 42C148 84 176 112 218 130C176 148 148 176 130 218C112 176 84 148 42 130C84 112 112 84 130 42Z"
              stroke="currentColor"
              strokeWidth="1.2"
            />
            <circle cx="130" cy="130" r="24" stroke="currentColor" strokeWidth="1.5" />
          </svg>

          {/* Bottom-left Subtle Floral Corner Ornament (8% opacity) */}
          <svg
            viewBox="0 0 200 200"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-14 -left-14 h-44 w-44 text-[#D49B27] opacity-[0.08]"
          >
            <circle cx="100" cy="100" r="90" stroke="currentColor" strokeWidth="1.5" />
            <path
              d="M100 10C120 55 145 80 190 100C145 120 120 145 100 190C80 145 55 120 10 100C55 80 80 55 100 10Z"
              stroke="currentColor"
              strokeWidth="1.5"
            />
          </svg>

          {/* Ambient warm golden glow behind product photos */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 h-40 w-40 sm:h-56 sm:w-56 rounded-full bg-[#D49B27]/15 blur-2xl"
          />

          <div className="relative z-10 flex flex-col gap-3.5 sm:gap-5">
            {/* Main Editorial Grid: Left Copy + CTA, Right Real Floating Product Photos */}
            <div className="flex items-center justify-between gap-3 sm:gap-6">
              {/* Left Column: Editorial Headline, 1-line Subtitle & CTA */}
              <div className="flex-1 min-w-0 space-y-2 sm:space-y-3">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-[#D49B27]/15 border border-[#D49B27]/40 px-2.5 py-0.5 text-[10px] sm:text-xs font-bold uppercase tracking-wider text-[#F3C35F]">
                  <span>WARISAN KULINER SOLO</span>
                </div>

                <h1 className="font-display text-xl sm:text-3xl lg:text-4xl font-bold text-[#FAF7F2] tracking-tight leading-snug">
                  Sajian Tumpeng &amp; Katering Khas Solo
                </h1>

                <p className="text-xs sm:text-sm text-[#FAF7F2]/80 leading-snug max-w-xl">
                  Tumpeng Hias, Bento Karakter &amp; Paket Tradisional autentik untuk momen istimewa.
                </p>

                <div className="pt-0.5 flex flex-wrap items-center gap-2 sm:gap-3">
                  <a
                    href="#daftar-menu-list"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/20 px-3.5 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-bold text-[#FAF7F2] border border-[#D49B27]/40 transition-all active:scale-[0.98]"
                  >
                    <span>Daftar Menu (List)</span>
                    <ArrowDown className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[#F3C35F]" aria-hidden="true" />
                  </a>

                  <a
                    href="#katalog-menu"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#D92B1C] hover:bg-[#B82215] px-3.5 sm:px-5 py-2 sm:py-2.5 text-xs sm:text-sm font-bold text-white shadow-lg shadow-black/25 border border-white/10 transition-all active:scale-[0.98]"
                  >
                    <span>Mulai Pemesanan</span>
                    <ArrowDown className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                  </a>

                  <a
                    href={`https://wa.me/${MENU_DATA.brand.whatsappNumber}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/15 px-3.5 py-2.5 text-xs font-semibold text-[#FAF7F2] border border-[#D49B27]/30 transition-colors"
                  >
                    <Phone className="h-3.5 w-3.5 text-[#D49B27]" aria-hidden="true" />
                    <span>WA {MENU_DATA.brand.whatsappDisplay}</span>
                  </a>
                </div>
              </div>

              {/* Right Column: Dual Floating Real Product Photos with Gold Frames */}
              <div className="relative shrink-0 w-32 h-28 sm:w-64 sm:h-44 lg:w-72 lg:h-48">
                {/* Primary Hero Photo: Tumpeng Tampah */}
                <div className="absolute right-0 top-0 w-24 h-24 sm:w-44 sm:h-36 lg:w-48 lg:h-40 rounded-2xl overflow-hidden border-2 border-[#D49B27] shadow-2xl bg-[#3A261A] rotate-2 transition-transform duration-300 hover:rotate-0">
                  <img
                    src={PRODUCT_IMAGES['tumpeng-tampah']}
                    alt="Tumpeng Tampah ELcatering"
                    className="h-full w-full object-cover"
                  />
                  <div className="hidden sm:block absolute bottom-1.5 right-1.5 rounded-md bg-[#2A1B12]/85 backdrop-blur-xs px-2 py-0.5 text-[10px] font-bold text-[#F3C35F] border border-[#D49B27]/40">
                    Tumpeng Tampah
                  </div>
                </div>

                {/* Secondary Overlapping Hero Photo: Tumpeng Selametan */}
                <div className="absolute left-0 bottom-0 w-20 h-20 sm:w-32 sm:h-28 lg:w-36 lg:h-32 rounded-2xl overflow-hidden border-2 border-[#D49B27] shadow-2xl bg-[#3A261A] -rotate-3 transition-transform duration-300 hover:rotate-0">
                  <img
                    src={PRODUCT_IMAGES['tumpeng-selametan']}
                    alt="Tumpeng Selametan ELcatering"
                    className="h-full w-full object-cover"
                  />
                  <div className="hidden sm:block absolute bottom-1.5 left-1.5 rounded-md bg-[#2A1B12]/85 backdrop-blur-xs px-2 py-0.5 text-[10px] font-bold text-[#FAF7F2] border border-[#D49B27]/40">
                    Selametan
                  </div>
                </div>
              </div>
            </div>

            {/* 3 Compact Icon Badges in 1 Horizontal Row (No orphan separator dots) */}
            <div className="grid grid-cols-3 gap-1.5 sm:gap-3 pt-2.5 sm:pt-3 border-t border-[#D49B27]/20">
              <div className="flex items-center justify-center sm:justify-start gap-1 sm:gap-2 rounded-xl bg-white/[0.07] border border-[#D49B27]/25 px-1.5 sm:px-3 py-1.5 sm:py-2">
                <Truck className="h-3 w-3 sm:h-4 sm:w-4 text-[#F3C35F] shrink-0" aria-hidden="true" />
                <span className="text-[10px] sm:text-xs font-semibold text-[#FAF7F2] leading-tight">
                  Free Ongkir Solo ≥1Jt
                </span>
              </div>

              <div className="flex items-center justify-center sm:justify-start gap-1 sm:gap-2 rounded-xl bg-white/[0.07] border border-[#D49B27]/25 px-1.5 sm:px-3 py-1.5 sm:py-2">
                <Sparkles className="h-3 w-3 sm:h-4 sm:w-4 text-[#F3C35F] shrink-0" aria-hidden="true" />
                <span className="text-[10px] sm:text-xs font-semibold text-[#FAF7F2] leading-tight">
                  Free Stiker Ucapan H-2
                </span>
              </div>

              <div className="flex items-center justify-center sm:justify-start gap-1 sm:gap-2 rounded-xl bg-white/[0.07] border border-[#D49B27]/25 px-1.5 sm:px-3 py-1.5 sm:py-2">
                <Flame className="h-3 w-3 sm:h-4 sm:w-4 text-[#F3C35F] shrink-0" aria-hidden="true" />
                <span className="text-[10px] sm:text-xs font-semibold text-[#FAF7F2] leading-tight">
                  Fresh Setiap Hari
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 2A. Daftar Menu Lengkap (Mode List) Sebelum Masuk ke Pemesanan */}
        <MenuListOverview
          onSelectProduct={(product) => setActiveProductForModal(product)}
          onJumpToSnackBuilder={() => {
            handleCategoryChange('snack');
            const el = document.getElementById('katalog-menu');
            el?.scrollIntoView({ behavior: 'smooth' });
          }}
        />

        {/* 2B. Two-Layer Filter System (Area Katalog & Pemesanan) */}
        <section
          id="katalog-menu"
          aria-label="Filter Menu Katering"
          className="scroll-mt-24 space-y-3"
        >
          {/* Layer 1: Main Category Tabs */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg sm:text-xl font-bold text-[#4A3B2C]">
                Katalog Visual &amp; Pemesanan Menu
              </h2>
              <span className="text-xs font-semibold text-[#4A3B2C]/65">
                {selectedCategory === 'snack'
                  ? '82 pilihan Snack & Jajanan'
                  : `${filteredProducts.length} dari ${MENU_DATA.products.length} paket`}
              </span>
            </div>

            <div
              role="tablist"
              aria-label="Kategori Utama"
              className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar"
            >
              <button
                type="button"
                role="tab"
                aria-selected={selectedCategory === 'all'}
                onClick={() => handleCategoryChange('all')}
                className={`min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap shrink-0 ${
                  selectedCategory === 'all'
                    ? 'bg-[#D92B1C] text-white shadow-sm'
                    : 'bg-white text-[#4A3B2C] border border-amber-900/15 hover:border-[#D92B1C]/40'
                }`}
              >
                Semua Menu ({MENU_DATA.products.length})
              </button>

              {MENU_DATA.categories.map((cat) => {
                const isSelected = selectedCategory === cat.id;
                const count =
                  cat.id === 'snack'
                    ? MENU_DATA.snackMenu.groups.reduce(
                        (sum, g) => sum + g.items.length,
                        0
                      )
                    : MENU_DATA.products.filter((p) => p.categoryId === cat.id)
                        .length;
                const countSuffix = cat.id === 'snack' ? `${count} Item` : `${count}`;

                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => handleCategoryChange(cat.id)}
                    className={`min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap shrink-0 ${
                      isSelected
                        ? 'bg-[#D92B1C] text-white shadow-sm'
                        : 'bg-white text-[#4A3B2C] border border-amber-900/15 hover:border-[#D92B1C]/40'
                    }`}
                  >
                    {cat.name} ({countSuffix})
                  </button>
                );
              })}
            </div>

            {/* Sub-filter for Paket Tradisional (Nasi Kuning / Gudangan / Liwetan) */}
            {selectedCategory === 'tradisional' && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-xs font-semibold text-[#4A3B2C]/70 mr-1">
                  Sub-Kategori Tradisional:
                </span>
                {(
                  [
                    { id: 'all', label: 'Semua Tradisional (10)' },
                    { id: 'Nasi Kuning', label: 'Nasi Kuning (4)' },
                    {
                      id: 'Nasi Bancakan Gudangan',
                      label: 'Gudangan (3)',
                    },
                    { id: 'Nasi Liwetan', label: 'Liwetan (3)' },
                  ] as const
                ).map((sub) => {
                  const active = selectedSubCategory === sub.id;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setSelectedSubCategory(sub.id)}
                      className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-[#4A3B2C] text-[#FAF7F2]'
                          : 'bg-white text-[#4A3B2C] border border-amber-900/15 hover:bg-[#4A3B2C]/5'
                      }`}
                    >
                      {sub.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Layer 2: Occasion Filter Chips */}
          {selectedCategory !== 'snack' && (
            <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4A3B2C]/70 mr-1 shrink-0">
                <SlidersHorizontal className="h-3.5 w-3.5 text-[#D49B27]" aria-hidden="true" />
                <span>Acara:</span>
              </span>

              {OCCASION_CHIPS.map((tag) => {
                const isActive = selectedOccasion === tag;
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => handleOccasionToggle(tag)}
                    aria-pressed={isActive}
                    className={`min-h-[36px] px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-[#D49B27] text-white shadow-2xs'
                        : 'bg-white text-[#4A3B2C]/85 border border-amber-900/15 hover:border-[#D49B27]'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}

              {(selectedCategory !== 'all' ||
                selectedSubCategory !== 'all' ||
                selectedOccasion !== null ||
                searchQuery.trim() !== '') && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="min-h-[36px] px-3 py-1.5 text-xs font-bold text-[#D92B1C] hover:underline whitespace-nowrap shrink-0"
                >
                  Reset Filter
                </button>
              )}
            </div>
          )}
        </section>

        {/* 3. Product Catalog Grid & Snack Box Customizer */}
        {selectedCategory === 'snack' ? (
          <SnackBoxBuilder
            onAddToCart={handleAddToCart}
            externalSearchQuery={searchQuery}
          />
        ) : (
          <div className="space-y-10">
            <section aria-label="Daftar Paket Menu">
              {filteredProducts.length === 0 ? (
                <div className="rounded-3xl bg-white border border-amber-900/10 p-10 text-center space-y-3">
                  <h3 className="font-display text-lg font-bold text-[#4A3B2C]">
                    Paket Menu Utama Tidak Ditemukan
                  </h3>
                  <p className="text-sm text-[#4A3B2C]/70 max-w-md mx-auto">
                    Tidak ada paket menu utama yang cocok dengan filter atau kata kunci pencarian Anda. Coba cek menu Snack di bawah atau reset filter.
                  </p>
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="min-h-[44px] inline-flex items-center justify-center rounded-xl bg-[#D92B1C] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#B82215] transition-colors"
                  >
                    Tampilkan Semua {MENU_DATA.products.length} Menu
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                  {filteredProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      categoryName={categoryNameMap[product.categoryId] || ''}
                      onSelectProduct={(p) => setActiveProductForModal(p)}
                    />
                  ))}
                </div>
              )}
            </section>

            {/* Also show Snack Box Builder when viewing 'all' */}
            {selectedCategory === 'all' && !selectedOccasion && (
              <SnackBoxBuilder
                onAddToCart={handleAddToCart}
                externalSearchQuery={searchQuery}
              />
            )}
          </div>
        )}
      </main>

      {/* Sleek Floating Bottom Cart Summary Bar */}
      {cartItems.length > 0 && !isCartOpen && (
        <div className="fixed left-3 right-3 bottom-3 z-20 pointer-events-none">
          <div className="max-w-xl mx-auto pointer-events-auto rounded-2xl bg-[#2A1B12]/95 backdrop-blur-md text-[#FAF7F2] px-4 py-3 shadow-2xl border border-amber-500/20 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <span className="text-[11px] sm:text-xs font-medium text-[#FAF7F2]/80 block truncate">
                {cartItems.length} Paket di Keranjang
                {cartSummary.isEligibleForFreeDeliveryByAmount
                  ? ' • FREE Ongkir Solo!'
                  : ''}
              </span>
              <span className="font-sans text-base sm:text-lg font-extrabold text-[#F3C35F] tabular-nums block truncate">
                {formatRupiah(cartSummary.totalNumeric)}
                {cartSummary.hasAskAdminItems ? ' + Konfirmasi Admin' : ''}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="min-h-[42px] rounded-xl bg-[#D92B1C] px-4 py-2 text-xs sm:text-sm font-bold text-white shadow-md hover:bg-[#B82215] transition-colors whitespace-nowrap shrink-0"
            >
              Checkout WA
            </button>
          </div>
        </div>
      )}

      {/* 6. Footer */}
      <footer className="mt-8 border-t border-amber-900/15 bg-white text-[#4A3B2C]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
            {/* Column 1: Logo & Tagline */}
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <ElCateringLogo size={48} />
                <div>
                  <span className="font-display text-xl font-bold text-[#4A3B2C] block">
                    {MENU_DATA.brand.name}
                  </span>
                  <span className="text-xs font-semibold text-[#D92B1C]">
                    {MENU_DATA.brand.instagram}
                  </span>
                </div>
              </div>
              <p className="text-xs text-[#4A3B2C]/75 leading-relaxed">
                Layanan katering Tumpeng Hias, Bento Karakter, Paket Tradisional (Nasi Kuning, Gudangan, Liwetan), dan Nasi Box Ekonomis untuk wilayah Solo &amp; Sukoharjo.
              </p>
            </div>

            {/* Column 2: Address & Contact (Plus Jakarta Sans on WA number) */}
            <div className="space-y-2.5 text-xs text-[#4A3B2C]/85">
              <h3 className="font-display text-sm font-bold text-[#4A3B2C]">
                Alamat &amp; Kontak Pemesanan
              </h3>
              <p className="flex items-start gap-2 leading-relaxed">
                <MapPin className="h-4 w-4 text-[#D92B1C] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{MENU_DATA.brand.address}</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-[#3B7A47] shrink-0" aria-hidden="true" />
                <a
                  href={`https://wa.me/${MENU_DATA.brand.whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-sans font-bold hover:text-[#D92B1C] transition-colors"
                >
                  WhatsApp: {MENU_DATA.brand.whatsappDisplay}
                </a>
              </p>
              <p className="flex items-center gap-2">
                <Instagram className="h-4 w-4 text-[#D92B1C] shrink-0" aria-hidden="true" />
                <a
                  href="https://instagram.com/Tumpengminisolo"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold hover:text-[#D92B1C] transition-colors"
                >
                  Instagram: {MENU_DATA.brand.instagram}
                </a>
              </p>
            </div>

            {/* Column 3: Price Effective Note & Promo Info */}
            <div className="space-y-2.5 text-xs text-[#4A3B2C]/80">
              <h3 className="font-display text-sm font-bold text-[#4A3B2C]">
                Informasi Harga &amp; Ketentuan
              </h3>
              <p className="rounded-xl bg-[#FAF7F2] border border-amber-900/10 p-3 font-medium text-[#4A3B2C]">
                {MENU_DATA.brand.priceEffectiveNote}
              </p>
              <p className="text-[11px] text-[#4A3B2C]/65 leading-relaxed">
                {MENU_DATA.businessRules.freeDeliverySocialNote}
              </p>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-amber-900/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#4A3B2C]/60">
            <span>
              © {new Date().getFullYear()} {MENU_DATA.brand.name} ({MENU_DATA.brand.instagram}). All rights reserved.
            </span>
            <span>{MENU_DATA.brand.address}</span>
          </div>
        </div>
      </footer>

      {/* 4. Smart Configurator Modal */}
      <ConfiguratorModal
        product={activeProductForModal}
        onClose={() => setActiveProductForModal(null)}
        onAddToCart={handleAddToCart}
      />

      {/* 5. Smart Cart Drawer & WhatsApp Checkout */}
      <SmartCartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={handleClearCart}
      />
    </div>
  );
}
