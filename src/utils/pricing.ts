import {
  MENU_DATA,
  Product,
  ProductAddOn,
  ProductVariant,
  SnackBoxOption,
  SnackItem,
} from '../data/menuData';

export interface CartItem {
  compositeKey: string;
  productId: string;
  productName: string;
  categoryId: Product['categoryId'] | 'snack';
  unitLabel: string;
  minOrder: number;
  freeStickerEligible: boolean;
  variantId: string;
  variantLabel: string;
  variantPrice: number | null;
  askAdmin: boolean;
  perPortion: boolean;
  portionCount: number; // Used when perPortion === true (min 31)
  selectedChoice: string; // Choice label or option selected
  selectedAddOns: ProductAddOn[];
  quantity: number; // Number of packages/tampah/boxes
  itemsList: string[];
}

export interface CustomerCheckoutForm {
  customerName: string;
  phoneNumber: string;
  eventDate: string; // YYYY-MM-DD
  deliveryTime: string; // HH:mm
  address: string;
  isSoloOrSocialEvent: boolean;
  notes: string;
  stickerText: string;
}

/**
 * Formats integer rupiah as "Rp 15.000" using id-ID locale
 */
export function formatRupiah(amount: number): string {
  const formatted = new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
  return `Rp ${formatted}`;
}

/**
 * Gets the lowest explicit numeric starting price for a product
 */
export function getProductStartingPrice(product: Product): number {
  if (product.pricingMode === 'simple' && typeof product.price === 'number') {
    return product.price;
  }
  if (product.variants && product.variants.length > 0) {
    const numericPrices = product.variants
      .map((v) => v.price)
      .filter((p): p is number => typeof p === 'number' && !Number.isNaN(p));
    if (numericPrices.length > 0) {
      return Math.min(...numericPrices);
    }
  }
  return 0;
}

/**
 * Returns product items for preview on card (max 4 items + "...lainnya" info)
 */
export function getProductPreviewItems(product: Product): {
  visibleItems: string[];
  remainingCount: number;
  allItems: string[];
} {
  const baseItems =
    product.items && product.items.length > 0
      ? product.items
      : product.variants && product.variants[0]?.items
        ? product.variants[0].items
        : [];
  const visibleItems = baseItems.slice(0, 4);
  const remainingCount = Math.max(0, baseItems.length - 4);
  return { visibleItems, remainingCount, allItems: baseItems };
}

/**
 * Builds composite key: `${productId}__${variantId}__${selectedChoice}__${addOnIds}`
 * For perPortion variants, includes portionCount inside variantId segment if needed or keeps per-portion distinct.
 */
export function buildCompositeKey(params: {
  productId: string;
  variantId: string;
  selectedChoice: string;
  addOnIds: string[];
  portionCount?: number;
  perPortion?: boolean;
}): string {
  const sortedAddOns = [...params.addOnIds].sort().join(',');
  const variantSegment =
    params.perPortion && params.portionCount
      ? `${params.variantId}:${params.portionCount}porsi`
      : params.variantId || 'default';
  const choiceSegment = params.selectedChoice || 'none';
  const addOnSegment = sortedAddOns || 'none';
  return `${params.productId}__${variantSegment}__${choiceSegment}__${addOnSegment}`;
}

/**
 * Clamps quantity so it never falls below minOrder
 */
export function clampOrderQuantity(rawValue: number, minOrder: number): number {
  if (!Number.isFinite(rawValue) || Number.isNaN(rawValue)) {
    return minOrder;
  }
  return Math.max(minOrder, Math.floor(rawValue));
}

/**
 * Clamps portion count for Tumpeng Wadah Kotak >30 orang (min 31)
 */
export function clampPortionCount(rawPortion: number, minPortion = 31): number {
  if (!Number.isFinite(rawPortion) || Number.isNaN(rawPortion)) {
    return minPortion;
  }
  return Math.max(minPortion, Math.floor(rawPortion));
}

/**
 * Calculates subtotal for a configured item (anti-bug: explicit price, flat add-on per package/tampah, never NaN on askAdmin)
 */
export function calculateItemSubtotal(params: {
  variantPrice: number | null;
  askAdmin?: boolean;
  perPortion?: boolean;
  portionCount?: number;
  selectedAddOns: ProductAddOn[];
  quantity: number;
}): {
  numericSubtotal: number;
  isAskAdmin: boolean;
  addOnTotalPerPackage: number;
  displayLabel: string;
} {
  const qty = Math.max(1, Math.floor(params.quantity));
  const flatAddOnPerPackage = params.selectedAddOns.reduce(
    (sum, addOn) => sum + addOn.price,
    0
  );

  if (params.askAdmin || params.variantPrice === null) {
    const addOnNumeric = flatAddOnPerPackage * qty;
    return {
      numericSubtotal: addOnNumeric,
      isAskAdmin: true,
      addOnTotalPerPackage: flatAddOnPerPackage,
      displayLabel:
        addOnNumeric > 0
          ? `Konfirmasi Admin (+ ${formatRupiah(addOnNumeric)} Add-on)`
          : 'Konfirmasi Admin',
    };
  }

  const basePackagePrice = params.perPortion
    ? params.variantPrice * clampPortionCount(params.portionCount ?? 31, 31)
    : params.variantPrice;

  // Add-on Pagar Kacang Panjang (+Rp 50.000) is flat per package/tampah, NOT multiplied by portionCount
  const singlePackageTotal = basePackagePrice + flatAddOnPerPackage;
  const totalNumeric = singlePackageTotal * qty;

  return {
    numericSubtotal: totalNumeric,
    isAskAdmin: false,
    addOnTotalPerPackage: flatAddOnPerPackage,
    displayLabel: formatRupiah(totalNumeric),
  };
}

/**
 * Calculates cart totals & free delivery progress
 */
export function calculateCartSummary(items: CartItem[]): {
  totalNumeric: number;
  hasAskAdminItems: boolean;
  hasFreeStickerEligibleItem: boolean;
  hasTumpengKotak: boolean;
  totalItemCount: number;
  freeDeliveryThreshold: number;
  remainingForFreeDelivery: number;
  isEligibleForFreeDeliveryByAmount: boolean;
  freeDeliveryProgressPercent: number;
} {
  const threshold = MENU_DATA.businessRules.freeDeliveryThreshold;
  let totalNumeric = 0;
  let hasAskAdminItems = false;
  let hasFreeStickerEligibleItem = false;
  let hasTumpengKotak = false;
  let totalItemCount = 0;

  for (const item of items) {
    const calc = calculateItemSubtotal({
      variantPrice: item.variantPrice,
      askAdmin: item.askAdmin,
      perPortion: item.perPortion,
      portionCount: item.portionCount,
      selectedAddOns: item.selectedAddOns,
      quantity: item.quantity,
    });
    totalNumeric += calc.numericSubtotal;
    if (calc.isAskAdmin) {
      hasAskAdminItems = true;
    }
    if (item.freeStickerEligible) {
      hasFreeStickerEligibleItem = true;
    }
    if (item.productId === 'tumpeng-wadah-kotak') {
      hasTumpengKotak = true;
    }
    totalItemCount += 1;
  }

  const remainingForFreeDelivery = Math.max(0, threshold - totalNumeric);
  const isEligibleForFreeDeliveryByAmount = totalNumeric >= threshold;
  const freeDeliveryProgressPercent = Math.min(
    100,
    Math.round((totalNumeric / threshold) * 100)
  );

  return {
    totalNumeric,
    hasAskAdminItems,
    hasFreeStickerEligibleItem,
    hasTumpengKotak,
    totalItemCount,
    freeDeliveryThreshold: threshold,
    remainingForFreeDelivery,
    isEligibleForFreeDeliveryByAmount,
    freeDeliveryProgressPercent,
  };
}

/**
 * Normalizes a YYYY-MM-DD date string and a reference Date to 00:00:00 local time
 * and computes the integer difference in days: (eventDateLocal - todayLocal) in days.
 */
export function getDaysDifferenceLocal(
  eventDateStr: string,
  referenceNow: Date = new Date()
): number | null {
  if (!eventDateStr || !/^\d{4}-\d{2}-\d{2}$/.test(eventDateStr)) {
    return null;
  }
  const [yearStr, monthStr, dayStr] = eventDateStr.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);

  if (!year || !month || !day) {
    return null;
  }

  const eventLocalMidnight = new Date(year, month - 1, day, 0, 0, 0, 0);
  const todayLocalMidnight = new Date(
    referenceNow.getFullYear(),
    referenceNow.getMonth(),
    referenceNow.getDate(),
    0,
    0,
    0,
    0
  );

  const diffMs = eventLocalMidnight.getTime() - todayLocalMidnight.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

/**
 * Checks whether the order qualifies for FREE Desain & Cetak Stiker Ucapan:
 * Must have at least one item with freeStickerEligible === true AND eventDate >= H+2 (diffDays >= 2).
 */
export function checkFreeStickerQualification(
  items: CartItem[],
  eventDateStr: string,
  referenceNow: Date = new Date()
): {
  hasEligibleItem: boolean;
  daysDiff: number | null;
  qualifiesForFreeSticker: boolean;
} {
  const hasEligibleItem = items.some((i) => i.freeStickerEligible);
  const daysDiff = getDaysDifferenceLocal(eventDateStr, referenceNow);
  const minDays = MENU_DATA.businessRules.freeStickerMinDaysBefore;
  const qualifiesForFreeSticker =
    hasEligibleItem && daysDiff !== null && daysDiff >= minDays;

  return {
    hasEligibleItem,
    daysDiff,
    qualifiesForFreeSticker,
  };
}

/**
 * Builds the formatted WhatsApp order text and full wa.me URL
 */
export function buildWhatsAppOrderUrl(
  items: CartItem[],
  form: CustomerCheckoutForm,
  referenceNow: Date = new Date()
): {
  message: string;
  url: string;
} {
  const summary = calculateCartSummary(items);
  const stickerStatus = checkFreeStickerQualification(
    items,
    form.eventDate,
    referenceNow
  );

  const lines: string[] = [];
  lines.push(`Halo Admin *${MENU_DATA.brand.name}* (${MENU_DATA.brand.instagram}), saya ingin memesan katering:`);
  lines.push('');
  lines.push('*DATA PEMESAN*');
  lines.push(`• Nama: ${form.customerName.trim() || '-'}`);
  lines.push(`• No. HP/WA: ${form.phoneNumber.trim() || '-'}`);
  lines.push(`• Tanggal Acara: ${form.eventDate || '-'}`);
  lines.push(`• Jam Pengiriman: ${form.deliveryTime || '-'}`);
  lines.push(`• Alamat Lengkap: ${form.address.trim() || '-'}`);
  lines.push(
    `• Area Solo Kota / Acara Sosial: ${form.isSoloOrSocialEvent ? 'Ya' : 'Tidak'}`
  );
  if (form.notes.trim()) {
    lines.push(`• Catatan Tambahan: ${form.notes.trim()}`);
  }

  lines.push('');
  lines.push('*DAFTAR PESANAN*');
  items.forEach((item, idx) => {
    const calc = calculateItemSubtotal({
      variantPrice: item.variantPrice,
      askAdmin: item.askAdmin,
      perPortion: item.perPortion,
      portionCount: item.portionCount,
      selectedAddOns: item.selectedAddOns,
      quantity: item.quantity,
    });

    lines.push(
      `${idx + 1}. *${item.productName}* (${item.quantity} ${item.unitLabel})`
    );
    if (item.variantLabel) {
      lines.push(
        `   - Varian: ${item.variantLabel}${
          item.perPortion ? ` (${item.portionCount} porsi @ ${formatRupiah(item.variantPrice ?? 0)})` : ''
        }`
      );
    }
    if (item.selectedChoice) {
      lines.push(
        `   - ${item.categoryId === 'snack' ? 'Isi Snack' : 'Pilihan Lauk'}: ${item.selectedChoice}`
      );
    }
    if (item.selectedAddOns.length > 0) {
      lines.push(
        `   - Add-On: ${item.selectedAddOns
          .map((a) => `${a.label} (+${formatRupiah(a.price)} flat/paket)`)
          .join(', ')}`
      );
    }
    lines.push(`   - Subtotal: *${calc.displayLabel}*`);
  });

  lines.push('');
  lines.push('*RINGKASAN PEMBAYARAN & PROMO*');
  if (summary.hasAskAdminItems) {
    lines.push(
      `• Estimasi Total Terhitung: *${formatRupiah(summary.totalNumeric)}* + _Menunggu Konfirmasi Admin untuk varian Exclusive Ingkung_`
    );
  } else {
    lines.push(`• Total Estimasi: *${formatRupiah(summary.totalNumeric)}*`);
  }

  // Free Ongkir Status
  if (summary.isEligibleForFreeDeliveryByAmount) {
    lines.push(
      `• Status Ongkir: *BERHAK FREE ONGKIR Solo Kota* (Transaksi >= ${formatRupiah(summary.freeDeliveryThreshold)})`
    );
  } else if (summary.hasTumpengKotak && form.isSoloOrSocialEvent) {
    lines.push(
      `• Status Ongkir: *Pengajuan Free Ongkir Acara Sosial Solo Kota (Tumpeng Wadah Kotak)*`
    );
  } else {
    lines.push(
      `• Status Ongkir: Ongkir Reguler (Kurang ${formatRupiah(summary.remainingForFreeDelivery)} untuk Free Ongkir Solo Kota)`
    );
  }

  // Free Stiker Status
  if (stickerStatus.qualifiesForFreeSticker) {
    lines.push(
      `• Promo Stiker: *BERHAK FREE Desain & Cetak Stiker Ucapan* (Order H-${stickerStatus.daysDiff})`
    );
    lines.push(
      `• Teks Ucapan di Stiker: "${form.stickerText.trim() || 'Mohon dibantu desain stiker ucapan'}"`
    );
  } else if (stickerStatus.hasEligibleItem) {
    lines.push(
      `• Promo Stiker: Belum memenuhi H-2 (Order minimal H-2 sebelum acara untuk Free Stiker)`
    );
  }

  lines.push('');
  lines.push('Mohon konfirmasi ketersediaan jadwal dan total pembayarannya. Terima kasih!');

  const message = lines.join('\n');
  const encoded = encodeURIComponent(message);
  const url = `https://wa.me/${MENU_DATA.brand.whatsappNumber}?text=${encoded}`;

  return { message, url };
}

/**
 * Helper to resolve default variant & items for a product inside Configurator Modal
 */
export function getVariantItems(
  product: Product,
  variant: ProductVariant | null
): string[] {
  if (variant && variant.items && variant.items.length > 0) {
    return variant.items;
  }
  return product.items ?? [];
}

/**
 * Finds all SnackItems by their IDs from MENU_DATA.snackMenu, filtering out mineral water
 * if the selected boxOption has supportsMineral === false.
 */
export function resolveSelectedSnackItems(
  selectedItemIds: string[],
  boxOption: SnackBoxOption
): {
  validItems: SnackItem[];
  hasBlockedMineral: boolean;
} {
  const validItems: SnackItem[] = [];
  let hasBlockedMineral = false;

  for (const group of MENU_DATA.snackMenu.groups) {
    for (const item of group.items) {
      if (selectedItemIds.includes(item.id)) {
        if (group.isMineral && !boxOption.supportsMineral) {
          hasBlockedMineral = true;
        } else {
          validItems.push(item);
        }
      }
    }
  }

  return { validItems, hasBlockedMineral };
}

/**
 * Calculates unit price and total subtotal for a custom Snack Box order
 */
export function calculateSnackBoxSubtotal(params: {
  boxOption: SnackBoxOption;
  selectedItemIds: string[];
  quantity: number;
}): {
  validItems: SnackItem[];
  snacksSumPerBox: number;
  boxPrice: number;
  unitPricePerBox: number;
  clampedQuantity: number;
  totalSubtotal: number;
} {
  const { validItems } = resolveSelectedSnackItems(
    params.selectedItemIds,
    params.boxOption
  );
  const snacksSumPerBox = validItems.reduce((sum, item) => sum + item.price, 0);
  const boxPrice = params.boxOption.price;
  const unitPricePerBox =
    validItems.length > 0 ? snacksSumPerBox + boxPrice : 0;
  const clampedQuantity = clampOrderQuantity(
    params.quantity,
    MENU_DATA.snackMenu.minBoxOrder
  );
  const totalSubtotal = unitPricePerBox * clampedQuantity;

  return {
    validItems,
    snacksSumPerBox,
    boxPrice,
    unitPricePerBox,
    clampedQuantity,
    totalSubtotal,
  };
}

/**
 * Builds a CartItem for a custom Snack Box configuration
 */
export function buildSnackBoxCartItem(params: {
  boxOption: SnackBoxOption;
  selectedItemIds: string[];
  quantity: number;
}): CartItem | null {
  const calc = calculateSnackBoxSubtotal(params);
  if (calc.validItems.length === 0) {
    return null;
  }

  const sortedIds = calc.validItems
    .map((i) => i.id)
    .sort()
    .join('+');
  const unitLabel = params.boxOption.id === 'tanpa-box' ? 'pax' : 'box';
  const choiceDescription = calc.validItems
    .map((i) => `${i.name} (${formatRupiah(i.price)})`)
    .join(', ');

  const compositeKey = buildCompositeKey({
    productId: 'snack-custom',
    variantId: params.boxOption.id,
    selectedChoice: sortedIds,
    addOnIds: [],
  });

  return {
    compositeKey,
    productId: 'snack-custom',
    productName: `Paket Snack Custom (${calc.validItems.length} Macam)`,
    categoryId: 'snack',
    unitLabel,
    minOrder: MENU_DATA.snackMenu.minBoxOrder,
    freeStickerEligible: false,
    variantId: params.boxOption.id,
    variantLabel: `${params.boxOption.label}${
      params.boxOption.price > 0
        ? ` (+${formatRupiah(params.boxOption.price)}/box)`
        : ''
    }`,
    variantPrice: calc.unitPricePerBox,
    askAdmin: false,
    perPortion: false,
    portionCount: 1,
    selectedChoice: choiceDescription,
    selectedAddOns: [],
    quantity: calc.clampedQuantity,
    itemsList: calc.validItems.map((i) => i.name),
  };
}
