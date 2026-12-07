import React, { useState, useEffect } from 'react';
import { Product, ProductAddOn, ProductVariant } from '../data/menuData';
import { getProductImage } from '../data/productimages';
import {
  buildCompositeKey,
  calculateItemSubtotal,
  CartItem,
  clampOrderQuantity,
  clampPortionCount,
  formatRupiah,
  getVariantItems,
} from '../utils/pricing';
import { CategoryIllustration } from './CategoryIllustration';
import {
  X,
  Check,
  Minus,
  Plus,
  ShoppingBag,
  Info,
  AlertCircle,
} from 'lucide-react';

interface ConfiguratorModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (item: CartItem) => void;
}

export const ConfiguratorModal: React.FC<ConfiguratorModalProps> = ({
  product,
  onClose,
  onAddToCart,
}) => {
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [selectedChoices, setSelectedChoices] = useState<Record<string, string>>({});
  const [selectedAddOnIds, setSelectedAddOnIds] = useState<string[]>([]);
  const [quantityInput, setQuantityInput] = useState<string>('1');
  const [portionInput, setPortionInput] = useState<string>('31');
  const [choiceError, setChoiceError] = useState<string>('');

  useEffect(() => {
    if (!product) return;

    const firstVariantId =
      product.variants && product.variants.length > 0
        ? product.variants[0].id
        : 'standard';
    setSelectedVariantId(firstVariantId);

    const initialChoices: Record<string, string> = {};
    if (product.choices && product.choices.length > 0) {
      for (const ch of product.choices) {
        if (ch.options.length > 0) {
          initialChoices[ch.id] = ch.options[0];
        }
      }
    }
    setSelectedChoices(initialChoices);
    setSelectedAddOnIds([]);
    setQuantityInput(String(product.minOrder));
    setPortionInput('31');
    setChoiceError('');
  }, [product]);

  if (!product) return null;

  const selectedVariant: ProductVariant | null =
    product.variants && product.variants.length > 0
      ? product.variants.find((v) => v.id === selectedVariantId) ??
        product.variants[0]
      : null;

  // Dynamic product image that changes when selecting packaging/variant (Dus Putih, Dus Kraf, Tumpeng Mini, Besek, Rice Cake)
  const dynamicProductImage =
    product.imageUrl || getProductImage(product.id, selectedVariant?.id);

  const currentItems = getVariantItems(product, selectedVariant);
  const isPerPortion = Boolean(selectedVariant?.perPortion);
  const isAskAdmin = Boolean(selectedVariant?.askAdmin);
  const minPortion = selectedVariant?.minPortion ?? 31;

  const numericQty = clampOrderQuantity(Number(quantityInput), product.minOrder);
  const numericPortion = clampPortionCount(Number(portionInput), minPortion);

  const activeAddOns: ProductAddOn[] = (product.addOns ?? []).filter((a) =>
    selectedAddOnIds.includes(a.id)
  );

  const effectiveVariantPrice =
    product.pricingMode === 'simple'
      ? (product.price ?? 0)
      : (selectedVariant?.price ?? null);

  const subtotalInfo = calculateItemSubtotal({
    variantPrice: effectiveVariantPrice,
    askAdmin: isAskAdmin,
    perPortion: isPerPortion,
    portionCount: numericPortion,
    selectedAddOns: activeAddOns,
    quantity: numericQty,
  });

  const hasVariantGroups = Boolean(
    product.variants?.some((v) => Boolean(v.group))
  );
  const variantGroups: { groupName: string; list: ProductVariant[] }[] = [];
  if (product.variants) {
    if (hasVariantGroups) {
      for (const v of product.variants) {
        const gName = v.group || 'Pilihan Varian';
        const existing = variantGroups.find((g) => g.groupName === gName);
        if (existing) {
          existing.list.push(v);
        } else {
          variantGroups.push({ groupName: gName, list: [v] });
        }
      }
    } else {
      variantGroups.push({
        groupName: 'Pilih Varian / Kemasan',
        list: product.variants,
      });
    }
  }

  const handleToggleAddOn = (addOnId: string) => {
    setSelectedAddOnIds((prev) =>
      prev.includes(addOnId)
        ? prev.filter((id) => id !== addOnId)
        : [...prev, addOnId]
    );
  };

  const handleQuantityStep = (delta: number) => {
    const next = clampOrderQuantity(numericQty + delta, product.minOrder);
    setQuantityInput(String(next));
  };

  const handleQuantityBlur = () => {
    const clamped = clampOrderQuantity(Number(quantityInput), product.minOrder);
    setQuantityInput(String(clamped));
  };

  const handlePortionStep = (delta: number) => {
    const next = clampPortionCount(numericPortion + delta, minPortion);
    setPortionInput(String(next));
  };

  const handlePortionBlur = () => {
    const clamped = clampPortionCount(Number(portionInput), minPortion);
    setPortionInput(String(clamped));
  };

  const handleConfirmAddToCart = () => {
    if (product.choices && product.choices.length > 0) {
      for (const ch of product.choices) {
        if (!selectedChoices[ch.id]) {
          setChoiceError(`Silakan pilih ${ch.label} terlebih dahulu.`);
          return;
        }
      }
    }

    const combinedChoiceLabel =
      product.choices && product.choices.length > 0
        ? product.choices
            .map((ch) => selectedChoices[ch.id])
            .filter(Boolean)
            .join(', ')
        : '';

    const finalQty = clampOrderQuantity(Number(quantityInput), product.minOrder);
    const finalPortion = isPerPortion
      ? clampPortionCount(Number(portionInput), minPortion)
      : 1;

    const compositeKey = buildCompositeKey({
      productId: product.id,
      variantId: selectedVariant?.id ?? 'standard',
      selectedChoice: combinedChoiceLabel,
      addOnIds: selectedAddOnIds,
      perPortion: isPerPortion,
      portionCount: finalPortion,
    });

    const newItem: CartItem = {
      compositeKey,
      productId: product.id,
      productName: product.name,
      categoryId: product.categoryId,
      unitLabel: product.unitLabel,
      minOrder: product.minOrder,
      freeStickerEligible: product.freeStickerEligible,
      variantId: selectedVariant?.id ?? 'standard',
      variantLabel: selectedVariant?.label ?? 'Paket Standar',
      variantPrice: effectiveVariantPrice,
      askAdmin: isAskAdmin,
      perPortion: isPerPortion,
      portionCount: finalPortion,
      selectedChoice: combinedChoiceLabel,
      selectedAddOns: activeAddOns,
      quantity: finalQty,
      itemsList: currentItems,
    };

    onAddToCart(newItem);
    onClose();
  };

  const hasDynamicVariantPhotos =
    product.id === 'tumpeng-selametan-mika' ||
    product.categoryId === 'tradisional';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="configurator-modal-title"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex flex-col w-full max-w-xl max-h-[92vh] sm:max-h-[88vh] rounded-t-3xl sm:rounded-3xl bg-[#FAF7F2] text-[#4A3B2C] shadow-2xl border border-[#4A3B2C]/15 overflow-hidden"
      >
        {/* Mobile grab bar */}
        <div className="sm:hidden pt-2.5 pb-1 flex justify-center bg-white">
          <div className="h-1.5 w-12 rounded-full bg-[#4A3B2C]/20" />
        </div>

        {/* Sticky Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#4A3B2C]/10 bg-white px-5 py-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#4A3B2C]/70 mb-1">
              <span>Min. Order {product.minOrder} {product.unitLabel}</span>
              {product.freeStickerEligible && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#3B7A47] font-semibold">
                    Free Stiker Ucapan (Order H-2)
                  </span>
                </>
              )}
            </div>
            <h2
              id="configurator-modal-title"
              className="font-display text-xl font-bold text-[#4A3B2C]"
            >
              {product.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup konfigurator menu"
            className="min-h-[44px] min-w-[44px] -mr-2 -mt-1 inline-flex items-center justify-center rounded-full text-[#4A3B2C]/70 hover:bg-[#4A3B2C]/10 hover:text-[#4A3B2C] transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          {/* Dynamic Product Photo Preview Banner */}
          <div className="relative h-52 sm:h-56 w-full rounded-2xl overflow-hidden border border-[#4A3B2C]/12 bg-[#F3ECE1] shadow-xs">
            <CategoryIllustration
              product={product}
              variantId={selectedVariant?.id}
              imageSrc={dynamicProductImage}
              className="h-full w-full"
            />
            {selectedVariant && (
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 rounded-xl bg-white/95 backdrop-blur-xs px-3.5 py-2 shadow-sm border border-[#4A3B2C]/10">
                <span className="text-xs font-bold text-[#4A3B2C] truncate">
                  {selectedVariant.label}
                </span>
                <span className="font-mono text-xs font-bold text-[#D92B1C] shrink-0">
                  {selectedVariant.askAdmin || selectedVariant.price === null
                    ? 'Konfirmasi Admin'
                    : `${formatRupiah(selectedVariant.price)}${
                        selectedVariant.perPortion ? '/porsi' : ''
                      }`}
                </span>
              </div>
            )}
          </div>

          {/* Special Product Note if present */}
          {product.note && (
            <div className="flex items-start gap-2.5 rounded-xl bg-[#D49B27]/12 border border-[#D49B27]/30 p-3.5 text-xs text-[#4A3B2C]">
              <Info className="h-4 w-4 text-[#D49B27] shrink-0 mt-0.5" aria-hidden="true" />
              <span>{product.note}</span>
            </div>
          )}

          {/* Variant Selector (placed right below the image so user sees live photo switching) */}
          {product.variants && product.variants.length > 0 && (
            <div className="space-y-4">
              {variantGroups.map((group) => (
                <div key={group.groupName} className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#4A3B2C]">
                      {group.groupName}
                    </h3>
                    {hasDynamicVariantPhotos && (
                      <span className="text-[11px] font-medium text-[#4A3B2C]/65">
                        Klik varian untuk melihat foto kemasan
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-1 gap-2">
                    {group.list.map((variant) => {
                      const isSelected = variant.id === selectedVariant?.id;
                      const variantThumb = hasDynamicVariantPhotos
                        ? getProductImage(product.id, variant.id)
                        : undefined;
                      const priceText =
                        variant.askAdmin || variant.price === null
                          ? 'Konfirmasi Admin'
                          : `${formatRupiah(variant.price)}${
                              variant.perPortion ? ' / porsi' : ''
                            }`;

                      return (
                        <label
                          key={variant.id}
                          className={`flex items-center justify-between gap-3 rounded-xl border p-3 cursor-pointer transition-all min-h-[48px] ${
                            isSelected
                              ? 'border-[#D92B1C] bg-[#D92B1C]/[0.06] ring-1 ring-[#D92B1C]'
                              : 'border-[#4A3B2C]/15 bg-white hover:border-[#4A3B2C]/35'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <input
                              type="radio"
                              name="product-variant"
                              value={variant.id}
                              checked={isSelected}
                              onChange={() => setSelectedVariantId(variant.id)}
                              className="h-4 w-4 accent-[#D92B1C] shrink-0"
                            />
                            {variantThumb && (
                              <img
                                src={variantThumb}
                                alt={variant.label}
                                className="h-10 w-10 rounded-lg object-cover border border-[#4A3B2C]/15 shrink-0 bg-[#F3ECE1]"
                              />
                            )}
                            <span className="text-sm font-semibold text-[#4A3B2C] truncate">
                              {variant.label}
                            </span>
                          </div>
                          <span
                            className={`font-mono text-sm font-bold tabular-nums shrink-0 ${
                              variant.askAdmin
                                ? 'text-[#D49B27]'
                                : 'text-[#D92B1C]'
                            }`}
                          >
                            {priceText}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Complete Lauk / Items List for Selected Variant */}
          <div className="rounded-2xl bg-white p-4 border border-[#4A3B2C]/10">
            <h3 className="text-xs font-bold tracking-wide text-[#4A3B2C]/70 uppercase mb-2.5">
              Daftar Lengkap Isi Lauk ({currentItems.length} Item)
            </h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {currentItems.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-center gap-2 text-sm text-[#4A3B2C]"
                >
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#3B7A47]/15 text-[#3B7A47]">
                    <Check className="h-3 w-3" aria-hidden="true" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Special Input for Tumpeng Wadah Kotak >30 Orang (perPortion: true, min 31) */}
          {isPerPortion && (
            <div className="rounded-2xl bg-white p-4 border border-[#D49B27]/40 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <label
                    htmlFor="portion-count-input"
                    className="block text-sm font-bold text-[#4A3B2C]"
                  >
                    Jumlah Porsi Tumpeng (Min. {minPortion} Porsi)
                  </label>
                  <p className="text-xs text-[#4A3B2C]/70">
                    Harga per porsi:{' '}
                    <span className="font-mono font-semibold text-[#D92B1C]">
                      {formatRupiah(selectedVariant?.price ?? 0)}
                    </span>
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handlePortionStep(-1)}
                    disabled={numericPortion <= minPortion}
                    aria-label="Kurangi jumlah porsi"
                    className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-[#4A3B2C]/20 bg-[#FAF7F2] text-[#4A3B2C] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#4A3B2C]/10"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <input
                    id="portion-count-input"
                    type="number"
                    min={minPortion}
                    value={portionInput}
                    onChange={(e) => setPortionInput(e.target.value)}
                    onBlur={handlePortionBlur}
                    className="h-11 w-20 rounded-xl border border-[#4A3B2C]/25 bg-white text-center font-mono text-base font-bold text-[#4A3B2C] tabular-nums focus:border-[#D92B1C] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handlePortionStep(1)}
                    aria-label="Tambah jumlah porsi"
                    className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-[#4A3B2C]/20 bg-[#FAF7F2] text-[#4A3B2C] hover:bg-[#4A3B2C]/10"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <p className="text-xs text-[#4A3B2C]/75">
                Subtotal porsi ({numericPortion} ×{' '}
                {formatRupiah(selectedVariant?.price ?? 0)}) ={' '}
                <strong className="font-mono text-[#4A3B2C]">
                  {formatRupiah((selectedVariant?.price ?? 0) * numericPortion)}
                </strong>{' '}
                / paket
              </p>
            </div>
          )}

          {/* Required Choices (e.g., Mie goreng vs Sambal goreng kentang, Bakwan jagung vs Tahu+Tempe) */}
          {product.choices && product.choices.length > 0 && (
            <div className="space-y-4">
              {product.choices.map((choice) => (
                <div
                  key={choice.id}
                  className="rounded-2xl bg-white p-4 border border-[#4A3B2C]/10 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#4A3B2C]">
                      {choice.label}
                    </h3>
                    <span className="text-xs font-semibold text-[#D92B1C]">
                      Wajib Pilih 1
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {choice.options.map((option) => {
                      const isChecked = selectedChoices[choice.id] === option;
                      return (
                        <label
                          key={option}
                          className={`flex items-center gap-2.5 rounded-xl border p-3 cursor-pointer transition-all min-h-[44px] ${
                            isChecked
                              ? 'border-[#D92B1C] bg-[#D92B1C]/[0.06] font-semibold'
                              : 'border-[#4A3B2C]/15 bg-[#FAF7F2]/60 hover:border-[#4A3B2C]/35'
                          }`}
                        >
                          <input
                            type="radio"
                            name={`choice-${choice.id}`}
                            value={option}
                            checked={isChecked}
                            onChange={() => {
                              setSelectedChoices((prev) => ({
                                ...prev,
                                [choice.id]: option,
                              }));
                              setChoiceError('');
                            }}
                            className="h-4 w-4 accent-[#D92B1C]"
                          />
                          <span className="text-sm text-[#4A3B2C]">{option}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              ))}
              {choiceError && (
                <div className="flex items-center gap-2 text-xs font-semibold text-[#D92B1C]">
                  <AlertCircle className="h-4 w-4" />
                  <span>{choiceError}</span>
                </div>
              )}
            </div>
          )}

          {/* Optional Flat Add-Ons (e.g., Upgrade Pagar Rajutan Kacang Panjang +Rp 50.000 flat) */}
          {product.addOns && product.addOns.length > 0 && (
            <div className="rounded-2xl bg-white p-4 border border-[#4A3B2C]/10 space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#4A3B2C]">
                  Tambahan (Add-On Opsional)
                </h3>
                <span className="text-xs text-[#4A3B2C]/65">
                  Dihitung flat per {product.unitLabel}
                </span>
              </div>

              {product.addOns.map((addOn) => {
                const isChecked = selectedAddOnIds.includes(addOn.id);
                return (
                  <label
                    key={addOn.id}
                    className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 cursor-pointer transition-all min-h-[48px] ${
                      isChecked
                        ? 'border-[#3B7A47] bg-[#3B7A47]/[0.07]'
                        : 'border-[#4A3B2C]/15 bg-[#FAF7F2]/50 hover:border-[#4A3B2C]/35'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => handleToggleAddOn(addOn.id)}
                        className="h-4 w-4 accent-[#3B7A47] rounded"
                      />
                      <div>
                        <span className="text-sm font-semibold text-[#4A3B2C] block">
                          {addOn.label}
                        </span>
                        <span className="text-xs text-[#4A3B2C]/65">
                          Biaya flat per {product.unitLabel} (tidak dikalikan jumlah porsi)
                        </span>
                      </div>
                    </div>
                    <span className="font-mono text-sm font-bold text-[#3B7A47] tabular-nums shrink-0">
                      +{formatRupiah(addOn.price)}
                    </span>
                  </label>
                );
              })}
            </div>
          )}

          {/* Quantity Stepper with Strict MinOrder Validation */}
          <div className="rounded-2xl bg-white p-4 border border-[#4A3B2C]/10">
            <div className="flex items-center justify-between gap-4">
              <div>
                <label
                  htmlFor="order-qty-input"
                  className="block text-sm font-bold text-[#4A3B2C]"
                >
                  Jumlah Pesanan ({product.unitLabel})
                </label>
                <p className="text-xs text-[#4A3B2C]/70">
                  Minimal pemesanan:{' '}
                  <strong className="text-[#4A3B2C]">
                    {product.minOrder} {product.unitLabel}
                  </strong>
                </p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleQuantityStep(-1)}
                  disabled={numericQty <= product.minOrder}
                  aria-label="Kurangi jumlah pesanan"
                  className="h-10 w-10 sm:min-h-[44px] sm:min-w-[44px] inline-flex items-center justify-center rounded-xl border border-[#4A3B2C]/20 bg-[#FAF7F2] text-[#4A3B2C] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#4A3B2C]/10 transition-colors"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <input
                  id="order-qty-input"
                  type="number"
                  min={product.minOrder}
                  value={quantityInput}
                  onChange={(e) => setQuantityInput(e.target.value)}
                  onBlur={handleQuantityBlur}
                  className="h-10 sm:h-11 w-16 sm:w-20 rounded-xl border border-[#4A3B2C]/25 bg-white text-center font-sans text-base font-bold text-[#4A3B2C] tabular-nums focus:border-[#D92B1C] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleQuantityStep(1)}
                  aria-label="Tambah jumlah pesanan"
                  className="h-10 w-10 sm:min-h-[44px] sm:min-w-[44px] inline-flex items-center justify-center rounded-xl border border-[#4A3B2C]/20 bg-[#FAF7F2] text-[#4A3B2C] hover:bg-[#4A3B2C]/10 transition-colors"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Sticky Bottom Action Bar */}
        <div className="border-t border-[#4A3B2C]/10 bg-white px-4 sm:px-5 py-3.5 sm:py-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-baseline justify-between sm:block gap-2 whitespace-nowrap">
            <span className="text-xs font-semibold text-[#4A3B2C]/75 whitespace-nowrap">
              Estimasi Subtotal ({numericQty} {product.unitLabel})
            </span>
            <span className="font-sans text-lg font-extrabold text-[#D92B1C] tabular-nums whitespace-nowrap">
              {subtotalInfo.displayLabel}
            </span>
          </div>

          <button
            type="button"
            onClick={handleConfirmAddToCart}
            className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#D92B1C] px-6 py-3 text-sm font-bold text-white shadow-md hover:bg-[#B82215] active:scale-[0.99] transition-all whitespace-nowrap"
          >
            <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Tambah ke Keranjang</span>
          </button>
        </div>
      </div>
    </div>
  );
};
