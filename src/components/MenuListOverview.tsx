import React, { useState, useMemo } from 'react';
import { MENU_DATA, Product } from '../data/menuData';
import { formatRupiah, getProductStartingPrice } from '../utils/pricing';
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Check,
  Utensils,
  Cookie,
  ArrowRight,
} from 'lucide-react';

interface MenuListOverviewProps {
  onSelectProduct: (product: Product) => void;
  onJumpToSnackBuilder: () => void;
}

type ListTabId =
  | 'all'
  | 'tumpeng'
  | 'bento'
  | 'tradisional'
  | 'nasibox'
  | 'snack';

export const MenuListOverview: React.FC<MenuListOverviewProps> = ({
  onSelectProduct,
  onJumpToSnackBuilder,
}) => {
  const [activeTab, setActiveTab] = useState<ListTabId>('all');
  const [isExpanded, setIsExpanded] = useState<boolean>(true);
  const [expandedProductId, setExpandedProductId] = useState<string | null>(
    null
  );

  const groupedProducts = useMemo(() => {
    const categories = MENU_DATA.categories.filter((c) => c.id !== 'snack');
    return categories.map((cat) => ({
      category: cat,
      products: MENU_DATA.products.filter((p) => p.categoryId === cat.id),
    }));
  }, []);

  const visibleGroups = useMemo(() => {
    if (activeTab === 'all') return groupedProducts;
    if (activeTab === 'snack') return [];
    return groupedProducts.filter((g) => g.category.id === activeTab);
  }, [activeTab, groupedProducts]);

  const showSnackList = activeTab === 'all' || activeTab === 'snack';

  const getPriceSummaryText = (product: Product): string => {
    const startPrice = getProductStartingPrice(product);
    if (product.pricingMode === 'simple') {
      return `${formatRupiah(startPrice)} / ${product.unitLabel}`;
    }
    if (product.variants && product.variants.length > 1) {
      const numericPrices = product.variants
        .map((v) => v.price)
        .filter((p): p is number => typeof p === 'number' && !Number.isNaN(p));
      if (numericPrices.length > 1) {
        const minP = Math.min(...numericPrices);
        const maxP = Math.max(...numericPrices);
        if (minP !== maxP) {
          return `${formatRupiah(minP)} – ${formatRupiah(maxP)}`;
        }
      }
    }
    return `Mulai ${formatRupiah(startPrice)}`;
  };

  return (
    <section
      id="daftar-menu-list"
      aria-label="Daftar Menu Lengkap (Mode Tabel/List)"
      className="rounded-2xl sm:rounded-3xl bg-white border border-amber-900/15 shadow-sm overflow-hidden"
    >
      {/* Header Bar */}
      <div className="bg-gradient-to-r from-[#2A1B12] via-[#3A271B] to-[#2A1B12] text-[#FAF7F2] px-4 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-[#D49B27]/30">
        <div className="flex items-start sm:items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-[#D49B27]/20 border border-[#D49B27]/40 flex items-center justify-center shrink-0 text-[#F3C35F]">
            <BookOpen className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-base sm:text-xl font-bold text-[#FAF7F2]">
                Daftar Menu &amp; Harga Lengkap (Ringkasan List)
              </h2>
              <span className="inline-flex items-center rounded-md bg-[#D49B27]/20 border border-[#D49B27]/40 px-2 py-0.5 text-[10px] font-bold text-[#F3C35F]">
                32 Paket + 82 Snack
              </span>
            </div>
            <p className="text-xs text-[#FAF7F2]/75 mt-0.5">
              Lihat daftar seluruh menu dan rincian harga secara cepat sebelum lanjut ke form pemesanan di bawah.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsExpanded((prev) => !prev)}
          aria-expanded={isExpanded}
          className="self-start sm:self-auto inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-[#D49B27]/35 px-3.5 py-2 text-xs font-bold text-[#FAF7F2] transition-colors shrink-0"
        >
          <span>{isExpanded ? 'Sembunyikan Daftar List' : 'Tampilkan Daftar List'}</span>
          {isExpanded ? (
            <ChevronUp className="h-4 w-4 text-[#F3C35F]" />
          ) : (
            <ChevronDown className="h-4 w-4 text-[#F3C35F]" />
          )}
        </button>
      </div>

      {isExpanded && (
        <div className="p-3.5 sm:p-6 space-y-5 bg-[#FAF7F2]/50">
          {/* Quick Category Filter Tabs for the List */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {(
              [
                { id: 'all', label: 'Semua Daftar (32 Paket + Snack)' },
                { id: 'tumpeng', label: 'Tumpeng Hias (3)' },
                { id: 'bento', label: 'Bento Karakter (6)' },
                { id: 'tradisional', label: 'Tradisional (10)' },
                { id: 'nasibox', label: 'Nasi Box (13)' },
                { id: 'snack', label: 'Snack & Puding (82)' },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#4A3B2C] text-[#FAF7F2] shadow-2xs'
                      : 'bg-white text-[#4A3B2C]/80 border border-amber-900/15 hover:border-[#D49B27]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Category Product Lists */}
          <div className="space-y-6">
            {visibleGroups.map(({ category, products }) => (
              <div
                key={category.id}
                className="rounded-2xl bg-white border border-amber-900/15 overflow-hidden shadow-2xs"
              >
                {/* Category Group Header */}
                <div className="bg-[#FAF7F2] px-4 py-2.5 border-b border-amber-900/10 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Utensils className="h-4 w-4 text-[#D92B1C]" aria-hidden="true" />
                    <h3 className="font-display text-sm sm:text-base font-bold text-[#4A3B2C]">
                      {category.name}
                    </h3>
                  </div>
                  <span className="text-[11px] font-bold text-[#4A3B2C]/65">
                    {products.length} Paket
                  </span>
                </div>

                {/* Compact List Rows */}
                <div className="divide-y divide-amber-900/10">
                  {products.map((product, index) => {
                    const isDetailOpen = expandedProductId === product.id;
                    const baseItems =
                      product.items && product.items.length > 0
                        ? product.items
                        : product.variants?.[0]?.items ?? [];

                    return (
                      <div
                        key={product.id}
                        className="p-3 sm:px-4 sm:py-3 hover:bg-[#FAF7F2]/60 transition-colors"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4">
                          {/* Left: Number, Title, Subcategory/Badge, Short Items list */}
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="inline-flex items-center justify-center h-5 min-w-[20px] px-1.5 rounded-md bg-[#4A3B2C]/10 text-[11px] font-extrabold text-[#4A3B2C] tabular-nums">
                                {index + 1}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedProductId(
                                    isDetailOpen ? null : product.id
                                  )
                                }
                                className="text-left font-bold text-xs sm:text-sm text-[#4A3B2C] hover:text-[#D92B1C] transition-colors"
                              >
                                {product.name}
                              </button>

                              {product.subCategory && (
                                <span className="rounded-md bg-[#D49B27]/15 px-2 py-0.5 text-[10px] font-bold text-[#8C6210]">
                                  {product.subCategory}
                                </span>
                              )}

                              <span className="rounded-md bg-amber-900/5 px-2 py-0.5 text-[10px] font-semibold text-[#4A3B2C]/70">
                                Min. {product.minOrder} {product.unitLabel}
                              </span>

                              {product.freeStickerEligible && (
                                <span className="inline-flex items-center gap-0.5 rounded-md bg-[#3B7A47]/10 px-1.5 py-0.5 text-[10px] font-bold text-[#3B7A47]">
                                  <Sparkles className="h-2.5 w-2.5" />
                                  Free Stiker
                                </span>
                              )}
                            </div>

                            {/* Compact 1-2 line menu contents */}
                            {baseItems.length > 0 && (
                              <p className="text-[11px] sm:text-xs text-[#4A3B2C]/75 leading-relaxed pl-6 sm:pl-7">
                                <span className="font-semibold text-[#4A3B2C]/90">
                                  Isi:{' '}
                                </span>
                                {baseItems.join(', ')}
                              </p>
                            )}

                            {/* Inline Variants Chips if product has variants */}
                            {product.variants && product.variants.length > 0 && (
                              <div className="flex flex-wrap items-center gap-1.5 pl-6 sm:pl-7 pt-0.5">
                                {product.variants.map((v) => (
                                  <span
                                    key={v.id}
                                    className="inline-flex items-center gap-1 rounded-md bg-[#FAF7F2] border border-amber-900/15 px-2 py-0.5 text-[10px] sm:text-[11px] text-[#4A3B2C]"
                                  >
                                    <span className="font-medium">{v.label}:</span>
                                    <span className="font-bold text-[#D92B1C] tabular-nums">
                                      {v.askAdmin || v.price === null
                                        ? 'Konfirmasi Admin'
                                        : `${formatRupiah(v.price)}${
                                            v.perPortion ? '/porsi' : ''
                                          }`}
                                    </span>
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>

                          {/* Right: Price Summary & Direct Order Button */}
                          <div className="flex items-center justify-between sm:justify-end gap-3 pl-6 sm:pl-0 pt-1 sm:pt-0 shrink-0 border-t sm:border-t-0 border-amber-900/5">
                            <div className="text-left sm:text-right">
                              <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#4A3B2C]/55">
                                Harga
                              </span>
                              <span className="font-sans text-xs sm:text-sm font-extrabold text-[#D92B1C] tabular-nums whitespace-nowrap">
                                {getPriceSummaryText(product)}
                              </span>
                            </div>

                            <button
                              type="button"
                              onClick={() => onSelectProduct(product)}
                              className="inline-flex items-center gap-1 rounded-lg bg-[#D92B1C]/10 hover:bg-[#D92B1C] text-[#D92B1C] hover:text-white px-3 py-1.5 text-xs font-bold transition-colors whitespace-nowrap"
                            >
                              <span>Pesan</span>
                              <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}

            {/* Snack & Puding Price List Table */}
            {showSnackList && (
              <div className="rounded-2xl bg-white border border-amber-900/15 overflow-hidden shadow-2xs">
                <div className="bg-[#FAF7F2] px-4 py-2.5 border-b border-amber-900/10 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Cookie className="h-4 w-4 text-[#D92B1C]" aria-hidden="true" />
                    <h3 className="font-display text-sm sm:text-base font-bold text-[#4A3B2C]">
                      Daftar Menu Snack, Jajanan Pasar &amp; Puding (82 Pilihan)
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={onJumpToSnackBuilder}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#D92B1C] px-3 py-1 text-[11px] font-bold text-white hover:bg-[#B82215] transition-colors"
                  >
                    <span>Rakitan Snack Box</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>

                {/* Box Packaging Options Info */}
                <div className="px-4 py-2.5 bg-amber-50/50 border-b border-amber-900/10 flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-bold text-[#4A3B2C]">
                    Pilihan Kemasan Dus (Min. {MENU_DATA.snackMenu.minBoxOrder} box):
                  </span>
                  {MENU_DATA.snackMenu.boxOptions.map((box) => (
                    <span
                      key={box.id}
                      className="inline-flex items-center gap-1 rounded-md bg-white border border-amber-900/15 px-2 py-0.5 text-[11px] font-medium text-[#4A3B2C]"
                    >
                      <Check className="h-3 w-3 text-[#3B7A47]" />
                      <span>{box.label}:</span>
                      <span className="font-bold text-[#D92B1C]">
                        {box.price === 0 ? 'Gratis' : `+${formatRupiah(box.price)}`}
                      </span>
                    </span>
                  ))}
                </div>

                {/* Snack Groups Grid */}
                <div className="p-3.5 sm:p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {MENU_DATA.snackMenu.groups.map((group) => (
                    <div
                      key={group.id}
                      className="rounded-xl border border-amber-900/10 bg-[#FAF7F2]/40 p-3 space-y-2"
                    >
                      <div className="flex items-center justify-between border-b border-amber-900/10 pb-1.5">
                        <h4 className="font-display text-xs sm:text-sm font-bold text-[#4A3B2C]">
                          {group.name}
                        </h4>
                        <span className="text-[10px] font-bold text-[#4A3B2C]/60">
                          {group.items.length} item
                        </span>
                      </div>
                      <ul className="space-y-1 text-xs">
                        {group.items.map((item) => (
                          <li
                            key={item.id}
                            className="flex items-center justify-between gap-2 py-0.5"
                          >
                            <span className="text-[#4A3B2C]/85 truncate">
                              • {item.name}
                            </span>
                            <span className="font-sans font-bold text-[#D92B1C] tabular-nums whitespace-nowrap shrink-0">
                              {formatRupiah(item.price)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
