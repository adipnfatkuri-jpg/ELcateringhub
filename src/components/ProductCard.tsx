import React from 'react';
import { Product } from '../data/menuData';
import { getProductImage } from '../data/productimages';
import {
  formatRupiah,
  getProductPreviewItems,
  getProductStartingPrice,
} from '../utils/pricing';
import { CategoryIllustration } from './CategoryIllustration';
import { ArrowRight, Check } from 'lucide-react';

interface ProductCardProps {
  product: Product;
  categoryName: string;
  onSelectProduct: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  categoryName,
  onSelectProduct,
}) => {
  const startingPrice = getProductStartingPrice(product);
  const { visibleItems, remainingCount } = getProductPreviewItems(product);
  const isSimplePricing = product.pricingMode === 'simple';
  const isTumpengKotak = product.id === 'tumpeng-wadah-kotak';

  // Resolve product photo automatically from brochure images
  const productImage = product.imageUrl || getProductImage(product.id);

  return (
    <article
      onClick={() => onSelectProduct(product)}
      className="group flex flex-col justify-between rounded-2xl border border-amber-900/10 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:border-amber-900/20 cursor-pointer overflow-hidden"
    >
      <div>
        {/* Visual Header: Full Product Photo with aspect-[4/3] object-cover */}
        <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-amber-900/10 bg-[#F3ECE1]">
          <CategoryIllustration
            product={product}
            imageSrc={productImage}
            className="h-full w-full"
          />

          {/* Subtle gradient scrim at bottom for high-contrast price badge legibility */}
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/45 via-black/15 to-transparent"
            aria-hidden="true"
          />

          {/* Top-left Promo Badge: Free Stiker if eligible */}
          {product.freeStickerEligible && (
            <div className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-lg bg-[#3B7A47] px-2.5 py-1 text-xs font-bold text-white shadow-sm">
              <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
              <span>Free Stiker</span>
            </div>
          )}

          {/* Top-right Min Order Badge */}
          <div className="absolute top-3 right-3 rounded-lg bg-[#2A1B12]/85 backdrop-blur-xs px-2.5 py-1 text-xs font-semibold text-[#FAF7F2] shadow-xs border border-white/10">
            Min. {product.minOrder} {product.unitLabel}
          </div>

          {/* Bottom-left High-Contrast Price Badge */}
          <div className="absolute bottom-3 left-3 rounded-xl bg-white/95 backdrop-blur-md px-3.5 py-1.5 shadow-md border border-amber-900/10">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#4A3B2C]/65 block leading-tight">
              {isSimplePricing ? 'Harga Paket' : 'Mulai Dari'}
            </span>
            <span className="font-sans text-sm sm:text-base font-extrabold text-[#D92B1C] tabular-nums">
              {isTumpengKotak
                ? `${formatRupiah(540000)}/paket`
                : `${formatRupiah(startingPrice)}/${product.unitLabel}`}
            </span>
            {isTumpengKotak && (
              <span className="block text-[10px] font-semibold text-[#4A3B2C]/75">
                (&gt;30 org: {formatRupiah(startingPrice)}/porsi)
              </span>
            )}
          </div>
        </div>

        {/* Body Content */}
        <div className="p-5">
          {/* Unboxed Metadata Kicker */}
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#D49B27] mb-1.5">
            <span>{product.subCategory || categoryName}</span>
            <span aria-hidden="true" className="text-[#4A3B2C]/35">
              •
            </span>
            <span className="text-[#4A3B2C]/65 font-medium">
              {product.variants && product.variants.length > 0
                ? `${product.variants.length} Pilihan Varian`
                : 'Paket Siap Saji'}
            </span>
          </div>

          {/* Product Name */}
          <h3 className="font-display text-lg font-bold text-[#4A3B2C] leading-snug group-hover:text-[#D92B1C] transition-colors">
            {product.name}
          </h3>

          {/* Lauk Summary (max 4 items + "...lainnya") */}
          <div className="mt-3 pt-3 border-t border-amber-900/10">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#4A3B2C]/60 mb-1">
              Isi Menu Utama
            </p>
            <p className="text-sm text-[#4A3B2C]/85 leading-relaxed">
              {visibleItems.join(', ')}
              {remainingCount > 0 && (
                <span className="font-bold text-[#D49B27]">
                  {' '}
                  ...+{remainingCount} lainnya
                </span>
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Footer CTA */}
      <div className="px-5 pb-5 pt-1">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelectProduct(product);
          }}
          className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#FAF7F2] border border-[#D92B1C]/25 px-4 py-2.5 text-sm font-bold text-[#D92B1C] group-hover:bg-[#D92B1C] group-hover:text-white group-hover:border-[#D92B1C] group-hover:shadow-sm transition-all whitespace-nowrap"
        >
          <span>Pilih & Pesan</span>
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </button>
      </div>
    </article>
  );
};
