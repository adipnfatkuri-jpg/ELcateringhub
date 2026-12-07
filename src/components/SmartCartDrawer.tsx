import React, { useState } from 'react';
import { MENU_DATA } from '../data/menuData';
import {
  buildWhatsAppOrderUrl,
  calculateCartSummary,
  calculateItemSubtotal,
  CartItem,
  checkFreeStickerQualification,
  clampOrderQuantity,
  CustomerCheckoutForm,
  formatRupiah,
} from '../utils/pricing';
import {
  X,
  Trash2,
  Minus,
  Plus,
  Truck,
  CheckCircle2,
  Gift,
  Send,
  ShoppingBag,
  AlertCircle,
  Copy,
  Check,
  ExternalLink,
} from 'lucide-react';

interface SmartCartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (compositeKey: string, newQty: number) => void;
  onRemoveItem: (compositeKey: string) => void;
  onClearCart: () => void;
}

/**
 * Helper to get default date string (H+3 local time) in YYYY-MM-DD format
 */
function getDefaultEventDateStr(daysAhead = 3): string {
  const now = new Date();
  const target = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + daysAhead,
    0,
    0,
    0,
    0
  );
  const yyyy = target.getFullYear();
  const mm = String(target.getMonth() + 1).padStart(2, '0');
  const dd = String(target.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export const SmartCartDrawer: React.FC<SmartCartDrawerProps> = ({
  isOpen,
  onClose,
  items,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}) => {
  const [form, setForm] = useState<CustomerCheckoutForm>(() => ({
    customerName: '',
    phoneNumber: '',
    eventDate: getDefaultEventDateStr(3),
    deliveryTime: '09:00',
    address: '',
    isSoloOrSocialEvent: true,
    notes: '',
    stickerText: '',
  }));

  const [formError, setFormError] = useState<string>('');
  const [waPreviewData, setWaPreviewData] = useState<{
    message: string;
    url: string;
  } | null>(null);
  const [copiedMessage, setCopiedMessage] = useState(false);

  if (!isOpen) return null;

  const summary = calculateCartSummary(items);
  const stickerInfo = checkFreeStickerQualification(items, form.eventDate);

  const handleFieldChange = <K extends keyof CustomerCheckoutForm>(
    key: K,
    value: CustomerCheckoutForm[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (formError) setFormError('');
  };

  const handleSubmitWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    if (!form.customerName.trim()) {
      setFormError('Mohon isi Nama Pemesan.');
      return;
    }
    if (!form.phoneNumber.trim()) {
      setFormError('Mohon isi Nomor HP / WhatsApp.');
      return;
    }
    if (!form.eventDate) {
      setFormError('Mohon pilih Tanggal Acara.');
      return;
    }
    if (!form.address.trim()) {
      setFormError('Mohon isi Alamat Lengkap Pengiriman.');
      return;
    }

    const result = buildWhatsAppOrderUrl(items, form);
    setWaPreviewData(result);

    // Trigger anchor navigation in new tab without window.open
    const link = document.createElement('a');
    link.href = result.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopyMessage = async () => {
    if (!waPreviewData) return;
    try {
      await navigator.clipboard.writeText(waPreviewData.message);
      setCopiedMessage(true);
      setTimeout(() => setCopiedMessage(false), 2500);
    } catch {
      // Fallback copy ignored
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="smart-cart-title"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex flex-col w-full max-w-lg h-full bg-[#FAF7F2] text-[#4A3B2C] shadow-2xl border-l border-[#4A3B2C]/15 overflow-hidden"
      >
        {/* Top Header */}
        <div className="flex items-center justify-between gap-2 border-b border-[#4A3B2C]/10 bg-white px-4 sm:px-5 py-3.5 sm:py-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#D92B1C]/10 text-[#D92B1C]">
              <ShoppingBag className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2
                id="smart-cart-title"
                className="font-display text-base sm:text-lg font-bold text-[#4A3B2C] truncate"
              >
                Keranjang Pesanan
              </h2>
              <p className="text-xs text-[#4A3B2C]/65 truncate">
                {items.length} Varian Paket Dipilih
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {items.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  onClearCart();
                  setWaPreviewData(null);
                }}
                className="min-h-[38px] px-2.5 text-xs font-semibold text-[#D92B1C] hover:bg-[#D92B1C]/10 rounded-lg transition-colors whitespace-nowrap"
              >
                Kosongkan
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup keranjang"
              className="h-10 w-10 inline-flex items-center justify-center rounded-full text-[#4A3B2C]/70 hover:bg-[#4A3B2C]/10 hover:text-[#4A3B2C] transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Free Delivery Progress Bar Banner */}
        <div className="border-b border-[#4A3B2C]/10 bg-white px-4 sm:px-5 py-3">
          {summary.isEligibleForFreeDeliveryByAmount ? (
            <div className="flex items-center gap-2.5 rounded-xl bg-[#3B7A47] px-3.5 py-2.5 text-white shadow-xs">
              <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
              <div className="text-xs font-semibold leading-snug">
                Selamat! Anda berhak FREE Ongkir Solo Kota
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#4A3B2C] min-w-0">
                  <Truck className="h-4 w-4 text-[#D49B27] shrink-0" aria-hidden="true" />
                  <span className="leading-snug">
                    Tambah{' '}
                    <strong className="font-sans font-extrabold text-[#D92B1C] whitespace-nowrap">
                      {formatRupiah(summary.remainingForFreeDelivery)}
                    </strong>{' '}
                    untuk FREE Ongkir Solo!
                  </span>
                </span>
                <span className="font-sans font-bold text-[#4A3B2C]/70 tabular-nums shrink-0 whitespace-nowrap">
                  {summary.freeDeliveryProgressPercent}%
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#4A3B2C]/10">
                <div
                  className="h-full rounded-full bg-[#D49B27] transition-all duration-300"
                  style={{ width: `${summary.freeDeliveryProgressPercent}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-5 py-4 sm:py-5 space-y-5">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#4A3B2C]/20 bg-white p-10 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#FAF7F2] text-[#4A3B2C]/45 mb-3">
                <ShoppingBag className="h-7 w-7" aria-hidden="true" />
              </div>
              <h3 className="font-display text-base font-bold text-[#4A3B2C]">
                Keranjang Masih Kosong
              </h3>
              <p className="mt-1 text-xs text-[#4A3B2C]/65 max-w-xs">
                Pilih paket Tumpeng Hias, Bento Karakter, Paket Tradisional, atau Nasi Box favorit Anda dari katalog.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-4 min-h-[44px] rounded-xl bg-[#D92B1C] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#B82215] transition-colors"
              >
                Lihat Menu Katalog
              </button>
            </div>
          ) : (
            <>
              {/* Itemized List */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wide text-[#4A3B2C]/70">
                  Daftar Paket Dipesan ({items.length})
                </h3>
                {items.map((item) => {
                  const calc = calculateItemSubtotal({
                    variantPrice: item.variantPrice,
                    askAdmin: item.askAdmin,
                    perPortion: item.perPortion,
                    portionCount: item.portionCount,
                    selectedAddOns: item.selectedAddOns,
                    quantity: item.quantity,
                  });

                  return (
                    <div
                      key={item.compositeKey}
                      className="rounded-2xl bg-white p-4 border border-[#4A3B2C]/10 shadow-2xs space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="font-display text-base font-bold text-[#4A3B2C]">
                            {item.productName}
                          </h4>
                          <p className="text-xs font-semibold text-[#D92B1C] mt-0.5">
                            {item.variantLabel}
                            {item.perPortion && (
                              <span>
                                {' '}
                                • {item.portionCount} Porsi @{' '}
                                {formatRupiah(item.variantPrice ?? 0)}
                              </span>
                            )}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.compositeKey)}
                          aria-label={`Hapus ${item.productName}`}
                          className="min-h-[38px] min-w-[38px] -mr-1 -mt-1 inline-flex items-center justify-center rounded-lg text-[#4A3B2C]/50 hover:bg-[#D92B1C]/10 hover:text-[#D92B1C] transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      {/* Choice & Add-On Details */}
                      {(item.selectedChoice || item.selectedAddOns.length > 0 || item.freeStickerEligible) && (
                        <div className="text-xs text-[#4A3B2C]/75 space-y-1 border-t border-[#4A3B2C]/10 pt-2">
                          {item.selectedChoice && (
                            <div>
                              <span className="font-semibold">
                                {item.categoryId === 'snack'
                                  ? 'Isi Snack:'
                                  : 'Pilihan Lauk:'}
                              </span>{' '}
                              {item.selectedChoice}
                            </div>
                          )}
                          {item.selectedAddOns.length > 0 && (
                            <div>
                              <span className="font-semibold">Add-On Flat:</span>{' '}
                              {item.selectedAddOns
                                .map(
                                  (a) =>
                                    `${a.label} (+${formatRupiah(a.price)}/${item.unitLabel})`
                                )
                                .join(', ')}
                            </div>
                          )}
                          {item.freeStickerEligible && (
                            <div className="text-[#3B7A47] font-semibold">
                              ✓ Termasuk produk eligible Free Stiker (Order H-2)
                            </div>
                          )}
                        </div>
                      )}

                      {/* Bottom Row: Stepper & Item Subtotal */}
                      <div className="flex items-center justify-between gap-2 pt-1">
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateQuantity(
                                item.compositeKey,
                                clampOrderQuantity(item.quantity - 1, item.minOrder)
                              )
                            }
                            disabled={item.quantity <= item.minOrder}
                            aria-label={`Kurangi jumlah ${item.productName}`}
                            className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-[#4A3B2C]/20 bg-[#FAF7F2] text-[#4A3B2C] disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-[58px] px-1 text-center font-sans text-xs font-bold text-[#4A3B2C] tabular-nums whitespace-nowrap">
                            {item.quantity} {item.unitLabel}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateQuantity(item.compositeKey, item.quantity + 1)
                            }
                            aria-label={`Tambah jumlah ${item.productName}`}
                            className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-[#4A3B2C]/20 bg-[#FAF7F2] text-[#4A3B2C]"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="text-right shrink-0">
                          <span className="font-sans text-sm font-extrabold text-[#D92B1C] tabular-nums whitespace-nowrap">
                            {calc.displayLabel}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Checkout Form & H-2 Date Validation */}
              <form
                id="whatsapp-checkout-form"
                onSubmit={handleSubmitWhatsApp}
                className="rounded-2xl bg-white p-4 border border-[#4A3B2C]/10 space-y-4"
              >
                <h3 className="font-display text-base font-bold text-[#4A3B2C] border-b border-[#4A3B2C]/10 pb-2.5">
                  Data Pemesan & Pengiriman
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="checkout-name"
                      className="block text-xs font-bold text-[#4A3B2C] mb-1"
                    >
                      Nama Pemesan *
                    </label>
                    <input
                      id="checkout-name"
                      type="text"
                      required
                      placeholder="Contoh: Ibu Rina / Bpk. Adi"
                      value={form.customerName}
                      onChange={(e) =>
                        handleFieldChange('customerName', e.target.value)
                      }
                      className="w-full h-11 rounded-xl border border-[#4A3B2C]/20 bg-[#FAF7F2]/50 px-3 text-sm text-[#4A3B2C] focus:border-[#D92B1C] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-phone"
                      className="block text-xs font-bold text-[#4A3B2C] mb-1"
                    >
                      No. HP / WhatsApp *
                    </label>
                    <input
                      id="checkout-phone"
                      type="tel"
                      required
                      placeholder="Contoh: 081234567890"
                      value={form.phoneNumber}
                      onChange={(e) =>
                        handleFieldChange('phoneNumber', e.target.value)
                      }
                      className="w-full h-11 rounded-xl border border-[#4A3B2C]/20 bg-[#FAF7F2]/50 px-3 text-sm text-[#4A3B2C] focus:border-[#D92B1C] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="checkout-date"
                      className="block text-xs font-bold text-[#4A3B2C] mb-1"
                    >
                      Tanggal Acara *
                    </label>
                    <input
                      id="checkout-date"
                      type="date"
                      required
                      value={form.eventDate}
                      onChange={(e) =>
                        handleFieldChange('eventDate', e.target.value)
                      }
                      className="w-full h-11 rounded-xl border border-[#4A3B2C]/20 bg-[#FAF7F2]/50 px-3 text-sm text-[#4A3B2C] focus:border-[#D92B1C] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-time"
                      className="block text-xs font-bold text-[#4A3B2C] mb-1"
                    >
                      Jam Pengiriman *
                    </label>
                    <input
                      id="checkout-time"
                      type="time"
                      required
                      value={form.deliveryTime}
                      onChange={(e) =>
                        handleFieldChange('deliveryTime', e.target.value)
                      }
                      className="w-full h-11 rounded-xl border border-[#4A3B2C]/20 bg-[#FAF7F2]/50 px-3 text-sm text-[#4A3B2C] focus:border-[#D92B1C] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                {/* H-2 Free Sticker Qualification Badge & Sticker Text Input */}
                {stickerInfo.qualifiesForFreeSticker ? (
                  <div className="rounded-xl bg-[#3B7A47]/10 border border-[#3B7A47]/35 p-3.5 space-y-2.5">
                    <div className="inline-flex items-center gap-1.5 rounded-md bg-[#3B7A47] px-2.5 py-1 text-xs font-bold text-white">
                      <Gift className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Berhak FREE Desain & Cetak Stiker Ucapan</span>
                    </div>
                    <p className="text-xs text-[#4A3B2C]/80">
                      Tanggal acara Anda H-{stickerInfo.daysDiff} (memenuhi syarat minimal H-2).
                    </p>
                    <div>
                      <label
                        htmlFor="checkout-sticker-text"
                        className="block text-xs font-bold text-[#4A3B2C] mb-1"
                      >
                        Teks Ucapan di Stiker
                      </label>
                      <textarea
                        id="checkout-sticker-text"
                        rows={2}
                        placeholder="Contoh: Tasyakuran Aqiqah / Selamat Ulang Tahun ke-5 Ananda Arka..."
                        value={form.stickerText}
                        onChange={(e) =>
                          handleFieldChange('stickerText', e.target.value)
                        }
                        className="w-full rounded-xl border border-[#3B7A47]/40 bg-white p-2.5 text-sm text-[#4A3B2C] focus:border-[#3B7A47] focus:outline-none"
                      />
                    </div>
                  </div>
                ) : (
                  stickerInfo.hasEligibleItem && (
                    <div className="rounded-xl bg-[#D49B27]/12 border border-[#D49B27]/35 p-3 text-xs text-[#4A3B2C]">
                      <strong>Info Promo Stiker:</strong> Pilih Tanggal Acara minimal{' '}
                      <strong>H-2</strong> (2 hari ke depan) untuk mendapatkan{' '}
                      <span className="font-bold text-[#3B7A47]">
                        FREE Desain & Cetak Stiker Ucapan
                      </span>
                      .
                    </div>
                  )
                )}

                <div>
                  <label
                    htmlFor="checkout-address"
                    className="block text-xs font-bold text-[#4A3B2C] mb-1"
                  >
                    Alamat Lengkap Pengiriman *
                  </label>
                  <textarea
                    id="checkout-address"
                    rows={2}
                    required
                    placeholder="Nama jalan, nomor rumah/kantor, kelurahan, kecamatan, patokan..."
                    value={form.address}
                    onChange={(e) => handleFieldChange('address', e.target.value)}
                    className="w-full rounded-xl border border-[#4A3B2C]/20 bg-[#FAF7F2]/50 p-2.5 text-sm text-[#4A3B2C] focus:border-[#D92B1C] focus:bg-white focus:outline-none"
                  />
                </div>

                <label className="flex items-start gap-2.5 rounded-xl border border-[#4A3B2C]/15 bg-[#FAF7F2]/60 p-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isSoloOrSocialEvent}
                    onChange={(e) =>
                      handleFieldChange('isSoloOrSocialEvent', e.target.checked)
                    }
                    className="mt-0.5 h-4 w-4 accent-[#3B7A47] rounded"
                  />
                  <span className="text-xs text-[#4A3B2C] leading-relaxed">
                    <strong>Area Solo Kota / Acara Sosial</strong> (Gratis ongkir Solo Kota untuk transaksi &ge; Rp 1.000.000, atau pengantaran Tumpeng Wadah Kotak untuk acara sosial dalam kota Solo)
                  </span>
                </label>

                <div>
                  <label
                    htmlFor="checkout-notes"
                    className="block text-xs font-bold text-[#4A3B2C] mb-1"
                  >
                    Catatan Tambahan (Opsional)
                  </label>
                  <input
                    id="checkout-notes"
                    type="text"
                    placeholder="Contoh: Sambal dipisah, kirim lewat pintu timur..."
                    value={form.notes}
                    onChange={(e) => handleFieldChange('notes', e.target.value)}
                    className="w-full h-11 rounded-xl border border-[#4A3B2C]/20 bg-[#FAF7F2]/50 px-3 text-sm text-[#4A3B2C] focus:border-[#D92B1C] focus:bg-white focus:outline-none"
                  />
                </div>

                {formError && (
                  <div className="flex items-center gap-2 rounded-xl bg-[#D92B1C]/10 p-3 text-xs font-semibold text-[#D92B1C]">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}
              </form>

              {/* WhatsApp Message Preview Box after clicking Pesan via WhatsApp */}
              {waPreviewData && (
                <div className="rounded-2xl border border-[#3B7A47]/40 bg-white p-4 space-y-3 shadow-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#3B7A47]">
                      ✓ Format Pesanan WhatsApp Siap Dikirim
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyMessage}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#FAF7F2] px-2.5 py-1 text-xs font-semibold text-[#4A3B2C] hover:bg-[#4A3B2C]/10"
                    >
                      {copiedMessage ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#3B7A47]" />
                          <span>Tersalin</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Salin Teks</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="max-h-40 overflow-y-auto whitespace-pre-wrap rounded-xl bg-[#FAF7F2] p-3 font-mono text-[11px] text-[#4A3B2C] border border-[#4A3B2C]/10">
                    {waPreviewData.message}
                  </pre>
                  <a
                    href={waPreviewData.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#3B7A47] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#2F6339] transition-colors whitespace-nowrap"
                  >
                    <span>Buka WhatsApp ({MENU_DATA.brand.whatsappDisplay})</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                  </a>
                </div>
              )}
            </>
          )}
        </div>

        {/* Sticky Bottom Summary & WhatsApp Checkout Button */}
        {items.length > 0 && (
          <div className="border-t border-[#4A3B2C]/10 bg-white px-4 sm:px-5 py-3.5 sm:py-4 space-y-3">
            <div className="flex items-baseline justify-between gap-2 whitespace-nowrap">
              <span className="text-xs font-semibold text-[#4A3B2C]/75 whitespace-nowrap">
                Total Estimasi Pesanan
              </span>
              <div className="text-right">
                <span className="font-sans text-lg sm:text-xl font-extrabold text-[#D92B1C] tabular-nums whitespace-nowrap">
                  {formatRupiah(summary.totalNumeric)}
                </span>
                {summary.hasAskAdminItems && (
                  <span className="block text-[11px] font-semibold text-[#D49B27] whitespace-normal">
                    + Menunggu Konfirmasi Admin (Varian Ingkung)
                  </span>
                )}
              </div>
            </div>

            <button
              type="submit"
              form="whatsapp-checkout-form"
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#3B7A47] px-5 py-3 text-sm font-bold text-white shadow-md hover:bg-[#2E6238] active:scale-[0.99] transition-all whitespace-nowrap"
            >
              <Send className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Pesan via WhatsApp</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
