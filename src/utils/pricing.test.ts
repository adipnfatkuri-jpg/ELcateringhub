import test from 'node:test';
import assert from 'node:assert/strict';
import { MENU_DATA } from '../data/menuData';
import {
  formatRupiah,
  getProductStartingPrice,
  buildCompositeKey,
  clampOrderQuantity,
  clampPortionCount,
  calculateItemSubtotal,
  calculateCartSummary,
  getDaysDifferenceLocal,
  checkFreeStickerQualification,
  buildWhatsAppOrderUrl,
  calculateSnackBoxSubtotal,
  buildSnackBoxCartItem,
  CartItem,
} from './pricing';

test('MENU_DATA contains all 32 complete products, 5 categories, and complete snackMenu', () => {
  assert.equal(MENU_DATA.categories.length, 5);
  assert.equal(MENU_DATA.products.length, 32);
  const nasiboxProducts = MENU_DATA.products.filter((p) => p.categoryId === 'nasibox');
  assert.equal(nasiboxProducts.length, 13);
  assert.equal(nasiboxProducts[12].id, 'nasibox-13');
  assert.equal(nasiboxProducts[12].price, 29000);

  assert.equal(MENU_DATA.snackMenu.minBoxOrder, 20);
  assert.equal(MENU_DATA.snackMenu.boxOptions.length, 3);
  assert.equal(MENU_DATA.snackMenu.groups.length, 6);
  const totalSnackItems = MENU_DATA.snackMenu.groups.reduce(
    (sum, g) => sum + g.items.length,
    0
  );
  assert.equal(totalSnackItems, 82);
  assert.equal(MENU_DATA.brand.whatsappNumber, '6281229991242');
  assert.equal(MENU_DATA.businessRules.freeDeliveryThreshold, 1000000);
});

test('Snack Box builder calculates box price + snack prices and enforces supportsMineral rule on Dus Pendek', () => {
  const dusPendek = MENU_DATA.snackMenu.boxOptions.find((b) => b.id === 'dus-pendek')!;
  const dusTinggi = MENU_DATA.snackMenu.boxOptions.find((b) => b.id === 'dus-tinggi')!;

  // Selecting Bolen Pisang (4500) + Sosis Solo (3500) + Aqua Gelas (1000) with Dus Tinggi (+1000)
  // Unit price = 4500 + 3500 + 1000 + 1000 = 10000. For 20 boxes = 200000
  const tinggiCalc = calculateSnackBoxSubtotal({
    boxOption: dusTinggi,
    selectedItemIds: ['sm-bolen-pisang', 'sg-sosis-solo', 'am-aqua-gelas'],
    quantity: 20,
  });
  assert.equal(tinggiCalc.validItems.length, 3);
  assert.equal(tinggiCalc.unitPricePerBox, 10000);
  assert.equal(tinggiCalc.totalSubtotal, 200000);

  // With Dus Pendek (supportsMineral: false, +700), Aqua Gelas (1000) is filtered out:
  // Unit price = 4500 + 3500 + 700 = 8700. For 20 boxes = 174000
  const pendekItem = buildSnackBoxCartItem({
    boxOption: dusPendek,
    selectedItemIds: ['sm-bolen-pisang', 'sg-sosis-solo', 'am-aqua-gelas'],
    quantity: 10, // should clamp to minBoxOrder = 20
  });
  assert.ok(pendekItem);
  assert.equal(pendekItem.quantity, 20);
  assert.equal(pendekItem.variantPrice, 8700);
});

test('formatRupiah formats numbers in id-ID format', () => {
  assert.equal(formatRupiah(15000), 'Rp 15.000');
  assert.equal(formatRupiah(1000000), 'Rp 1.000.000');
});

test('getProductStartingPrice returns lowest explicit price per product', () => {
  const tumpengKotak = MENU_DATA.products.find((p) => p.id === 'tumpeng-wadah-kotak')!;
  // over30-reg has price 20500 per portion, which is numeric
  assert.equal(getProductStartingPrice(tumpengKotak), 20500);

  const nasibox1 = MENU_DATA.products.find((p) => p.id === 'nasibox-1')!;
  assert.equal(getProductStartingPrice(nasibox1), 15000);
});

test('Tumpeng Wadah Kotak perPortion >30 calculates flat add-on per package, NOT multiplied by portion count', () => {
  const pagarAddOn = {
    id: 'pagar-kacang-panjang',
    label: 'Upgrade Pagar Rajutan Kacang Panjang (Flat)',
    price: 50000,
    isFlat: true,
  };

  // 35 portions @ Rp 30.000 = Rp 1.050.000 + Rp 50.000 flat add-on = Rp 1.100.000 for 1 package
  const res1 = calculateItemSubtotal({
    variantPrice: 30000,
    perPortion: true,
    portionCount: 35,
    selectedAddOns: [pagarAddOn],
    quantity: 1,
  });
  assert.equal(res1.numericSubtotal, 30000 * 35 + 50000);
  assert.equal(res1.isAskAdmin, false);

  // If 2 packages of 35 portions are ordered: (1.050.000 + 50.000) * 2 = 2.200.000
  const res2 = calculateItemSubtotal({
    variantPrice: 30000,
    perPortion: true,
    portionCount: 35,
    selectedAddOns: [pagarAddOn],
    quantity: 2,
  });
  assert.equal(res2.numericSubtotal, (30000 * 35 + 50000) * 2);
});

test('Tumpeng Wadah Kotak Exclusive Ingkung (askAdmin: true) never produces NaN', () => {
  const res = calculateItemSubtotal({
    variantPrice: null,
    askAdmin: true,
    perPortion: false,
    selectedAddOns: [],
    quantity: 1,
  });
  assert.equal(Number.isNaN(res.numericSubtotal), false);
  assert.equal(res.numericSubtotal, 0);
  assert.equal(res.isAskAdmin, true);
  assert.equal(res.displayLabel, 'Konfirmasi Admin');
});

test('buildCompositeKey generates distinct keys for different variants, choices, and add-ons', () => {
  const k1 = buildCompositeKey({
    productId: 'liwetan-1',
    variantId: 'dus-putih',
    selectedChoice: 'Bakwan jagung',
    addOnIds: [],
  });
  const k2 = buildCompositeKey({
    productId: 'liwetan-1',
    variantId: 'besek',
    selectedChoice: 'Bakwan jagung',
    addOnIds: [],
  });
  const k3 = buildCompositeKey({
    productId: 'liwetan-1',
    variantId: 'besek',
    selectedChoice: 'Tahu + Tempe goreng',
    addOnIds: [],
  });
  assert.notEqual(k1, k2);
  assert.notEqual(k2, k3);
  assert.equal(k1, 'liwetan-1__dus-putih__Bakwan jagung__none');
});

test('clampOrderQuantity and clampPortionCount enforce strict minimums', () => {
  assert.equal(clampOrderQuantity(5, 20), 20);
  assert.equal(clampOrderQuantity(25, 20), 25);
  assert.equal(clampOrderQuantity(NaN, 30), 30);
  assert.equal(clampPortionCount(20, 31), 31);
  assert.equal(clampPortionCount(40, 31), 40);
});

test('Free delivery progress and H-2 local date normalization work accurately', () => {
  const sampleItem: CartItem = {
    compositeKey: 'nasi-kuning-3__tumpeng-mini__none__none',
    productId: 'nasi-kuning-3',
    productName: 'Nasi Kuning — Paket 3',
    categoryId: 'tradisional',
    unitLabel: 'pax',
    minOrder: 20,
    freeStickerEligible: true,
    variantId: 'tumpeng-mini',
    variantLabel: 'Tumpeng Mini',
    variantPrice: 29500,
    askAdmin: false,
    perPortion: false,
    portionCount: 1,
    selectedChoice: '',
    selectedAddOns: [],
    quantity: 20, // 20 * 29500 = 590000
    itemsList: ['Nasi kuning', 'Ayam goreng'],
  };

  const summaryUnder = calculateCartSummary([sampleItem]);
  assert.equal(summaryUnder.totalNumeric, 590000);
  assert.equal(summaryUnder.remainingForFreeDelivery, 410000);
  assert.equal(summaryUnder.isEligibleForFreeDeliveryByAmount, false);

  const summaryOver = calculateCartSummary([
    { ...sampleItem, quantity: 40 }, // 40 * 29500 = 1180000
  ]);
  assert.equal(summaryOver.isEligibleForFreeDeliveryByAmount, true);
  assert.equal(summaryOver.remainingForFreeDelivery, 0);

  // H-2 local date check
  const refNow = new Date(2026, 3, 10, 23, 45, 0); // April 10, 2026 late night
  assert.equal(getDaysDifferenceLocal('2026-04-11', refNow), 1); // H-1 -> false
  assert.equal(getDaysDifferenceLocal('2026-04-12', refNow), 2); // H-2 -> true

  const stickerH1 = checkFreeStickerQualification([sampleItem], '2026-04-11', refNow);
  assert.equal(stickerH1.qualifiesForFreeSticker, false);

  const stickerH2 = checkFreeStickerQualification([sampleItem], '2026-04-12', refNow);
  assert.equal(stickerH2.qualifiesForFreeSticker, true);

  const wa = buildWhatsAppOrderUrl(
    [sampleItem],
    {
      customerName: 'Budi Santoso',
      phoneNumber: '08123456789',
      eventDate: '2026-04-12',
      deliveryTime: '09:00',
      address: 'Jl. Slamet Riyadi No. 10, Solo',
      isSoloOrSocialEvent: true,
      notes: 'Mohon tepat waktu',
      stickerText: 'Syukuran Rumah Baru Keluarga Budi',
    },
    refNow
  );
  assert.ok(wa.url.startsWith('https://wa.me/6281229991242?text='));
  assert.ok(wa.message.includes('Syukuran Rumah Baru Keluarga Budi'));
});

test('PRODUCT_IMAGES and getProductImage map logo, all 32 products, and dynamic variants accurately', async () => {
  const { PRODUCT_IMAGES, getProductImage } = await import('../data/productimages');

  assert.ok(PRODUCT_IMAGES['logo-elcatering']?.startsWith('data:image/webp;base64,'));

  // Every single one of the 32 products resolves to a valid image
  for (const product of MENU_DATA.products) {
    const defaultImg = getProductImage(product.id);
    assert.ok(
      defaultImg && defaultImg.startsWith('data:image/webp;base64,'),
      `Expected valid image for product ${product.id}`
    );
  }

  // Dynamic variant switching on Tumpeng Selametan vs Rice Cake
  const selametanImg = getProductImage('tumpeng-selametan-mika', 'selametan-2-3');
  const riceCakeImg = getProductImage('tumpeng-selametan-mika', 'rice-cake-2-3');
  assert.equal(selametanImg, PRODUCT_IMAGES['tumpeng-selametan']);
  assert.equal(riceCakeImg, PRODUCT_IMAGES['tumpeng-rice-cake']);
  assert.notEqual(selametanImg, riceCakeImg);

  // Dynamic packaging switching on Paket Tradisional
  assert.equal(
    getProductImage('nasi-kuning-1', 'dus-putih'),
    PRODUCT_IMAGES['kemasan-dus-putih']
  );
  assert.equal(
    getProductImage('nasi-kuning-1', 'dus-kraf'),
    PRODUCT_IMAGES['kemasan-dus-kraf']
  );
  assert.equal(
    getProductImage('nasi-kuning-1', 'tumpeng-mini'),
    PRODUCT_IMAGES['kemasan-tumpeng-mini']
  );
  assert.equal(
    getProductImage('nasi-kuning-1', 'besek'),
    PRODUCT_IMAGES['kemasan-besek']
  );
});

