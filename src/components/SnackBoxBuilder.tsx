import React, { useState, useMemo } from 'react';
import { MENU_DATA, SnackBoxOption } from '../data/menuData';
import {
  buildSnackBoxCartItem,
  calculateSnackBoxSubtotal,
  CartItem,
  clampOrderQuantity,
  formatRupiah,
} from '../utils/pricing';
import {
  Check,
  Minus,
  Plus,
  ShoppingBag,
  Search,
  X,
  AlertCircle,
  Package,
} from 'lucide-react';

interface SnackBoxBuilderProps {
  onAddToCart: (item: CartItem) => void;
  externalSearchQuery?: string;
}

export const SnackBoxBuilder: React.FC<SnackBoxBuilderProps> = ({
  onAddToCart,
  externalSearchQuery = '',
}) => {
  const { snackMenu } = MENU_DATA;

  // Default to "dus-tinggi" so users can freely select snacks + mineral water right away
  const [selectedBoxId, setSelectedBoxId] = useState<string>('dus-tinggi');
  const [selectedGroupTab, setSelectedGroupTab] = useState<string>('all');
  const [selectedItemIds, setSelectedItemIds] = useState<string[]>([
    'sm-bolen-pisang',
    'sg-sosis-solo',
    'sb-lemper-ayam',
    'am-aqua-gelas',
  ]);
  const [snackSearch, setSnackSearch] = useState<string>('');
  const [quantityInput, setQuantityInput] = useState<string>(
    String(snackMenu.minBoxOrder)
  );
  const [mineralNotice, setMineralNotice] = useState<string>('');

  const selectedBoxOption: SnackBoxOption =
    snackMenu.boxOptions.find((b) => b.id === selectedBoxId) ??
    snackMenu.boxOptions[2];

  const numericQty = clampOrderQuantity(
    Number(quantityInput),
    snackMenu.minBoxOrder
  );

  const calc = useMemo(
    () =>
      calculateSnackBoxSubtotal({
        boxOption: selectedBoxOption,
        selectedItemIds,
        quantity: numericQty,
      }),
    [selectedBoxOption, selectedItemIds, numericQty]
  );

  const mineralItemIds = useMemo(() => {
    const mineralGroup = snackMenu.groups.find((g) => g.isMineral);
    return new Set(mineralGroup ? mineralGroup.items.map((i) => i.id) : []);
  }, [snackMenu.groups]);

  const handleBoxChange = (option: SnackBoxOption) => {
    setSelectedBoxId(option.id);
    if (!option.supportsMineral) {
      const hadMineral = selectedItemIds.some((id) => mineralItemIds.has(id));
      if (hadMineral) {
        setSelectedItemIds((prev) =>
          prev.filter((id) => !mineralItemIds.has(id))
        );
        setMineralNotice(
          'Air Mineral otomatis dilepas karena Dus Pendek tidak memuat gelas/botol mineral.'
        );
      } else {
        setMineralNotice('');
      }
    } else {
      setMineralNotice('');
    }
  };

  const handleToggleSnackItem = (itemId: string, isMineralGroup?: boolean) => {
    if (isMineralGroup && !selectedBoxOption.supportsMineral) {
      setMineralNotice(
        'Dus Pendek tidak muat Air Mineral. Silakan pilih "Dus Tinggi" atau "Tanpa Box" untuk menambah Air Mineral.'
      );
      return;
    }
    setMineralNotice('');
    setSelectedItemIds((prev) =>
      prev.includes(itemId)
        ? prev.filter((id) => id !== itemId)
        : [...prev, itemId]
    );
  };

  const handleQuantityStep = (delta: number) => {
    const next = clampOrderQuantity(numericQty + delta, snackMenu.minBoxOrder);
    setQuantityInput(String(next));
  };

  const handleQuantityBlur = () => {
    const clamped = clampOrderQuantity(
      Number(quantityInput),
      snackMenu.minBoxOrder
    );
    setQuantityInput(String(clamped));
  };

  const handleAddSnackBoxToCart = () => {
    const cartItem = buildSnackBoxCartItem({
      boxOption: selectedBoxOption,
      selectedItemIds,
      quantity: numericQty,
    });
    if (!cartItem) return;
    onAddToCart(cartItem);
  };

  const effectiveSearch = (snackSearch.trim() || externalSearchQuery.trim()).toLowerCase();

  const visibleGroups = useMemo(() => {
    return snackMenu.groups
      .filter((g) => selectedGroupTab === 'all' || g.id === selectedGroupTab)
      .map((g) => ({
        ...g,
        items: effectiveSearch
          ? g.items.filter((item) =>
              item.name.toLowerCase().includes(effectiveSearch)
            )
          : g.items,
      }))
      .filter((g) => g.items.length > 0);
  }, [snackMenu.groups, selectedGroupTab, effectiveSearch]);

  const totalSnackChoicesCount = useMemo(
    () => snackMenu.groups.reduce((acc, g) => acc + g.items.length, 0),
    [snackMenu.groups]
  );

  return (
    <section
      aria-label="Peracik Paket Snack Box & Jajanan"
      className="rounded-3xl bg-white border border-[#4A3B2C]/15 shadow-xs overflow-hidden"
    >
      {/* Top Banner Header */}
      <div className="bg-[#4A3B2C] text-[#FAF7F2] px-6 py-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#D49B27]">
            <Package className="h-4 w-4" aria-hidden="true" />
            <span>KATEGORI SNACK & JAJANAN ({totalSnackChoicesCount} PILIHAN ITEM)</span>
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
            Racik Snack Box dan Aneka Jajanan Sesuai Selera
          </h2>
          <p className="text-xs sm:text-sm text-[#FAF7F2]/80">
            Pilih jenis kemasan dus/satuan, lalu centang kombinasi Snack Manis, Berat, Gurih, Kletikan, Puding, hingga Air Mineral.
          </p>
        </div>

        <div className="shrink-0 inline-flex items-center gap-2 self-start md:self-center rounded-xl bg-white/10 px-3.5 py-2 text-xs font-semibold text-[#FAF7F2]">
          <span>Minimal Order:</span>
          <strong className="font-mono text-[#D49B27] text-sm">
            {snackMenu.minBoxOrder} box / pax
          </strong>
        </div>
      </div>

      <div className="p-5 sm:p-6 space-y-6">
        {/* Step 1: Pilih Kemasan Box */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-[#4A3B2C]">
              1. Pilih Kemasan / Wadah Snack
            </h3>
            <span className="text-xs font-medium text-[#4A3B2C]/65">
              Wajib pilih 1 jenis kemasan
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {snackMenu.boxOptions.map((option) => {
              const isSelected = option.id === selectedBoxOption.id;
              return (
                <label
                  key={option.id}
                  className={`flex flex-col justify-between rounded-2xl border p-4 cursor-pointer transition-all min-h-[84px] ${
                    isSelected
                      ? 'border-[#D92B1C] bg-[#D92B1C]/[0.06] ring-1 ring-[#D92B1C]'
                      : 'border-[#4A3B2C]/15 bg-[#FAF7F2]/60 hover:border-[#4A3B2C]/35'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <input
                        type="radio"
                        name="snack-box-option"
                        value={option.id}
                        checked={isSelected}
                        onChange={() => handleBoxChange(option)}
                        className="h-4 w-4 accent-[#D92B1C]"
                      />
                      <span className="text-sm font-bold text-[#4A3B2C]">
                        {option.label}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between text-xs pl-6">
                    <span
                      className={
                        option.supportsMineral
                          ? 'text-[#3B7A47] font-medium'
                          : 'text-[#4A3B2C]/65'
                      }
                    >
                      {option.supportsMineral
                        ? '✓ Bisa + Air Mineral'
                        : 'Tanpa Air Mineral'}
                    </span>
                    <span className="font-mono font-bold text-[#D92B1C] tabular-nums">
                      {option.price === 0
                        ? 'Gratis (Rp 0)'
                        : `+${formatRupiah(option.price)}/box`}
                    </span>
                  </div>
                </label>
              );
            })}
          </div>

          {mineralNotice && (
            <div className="flex items-center justify-between gap-3 rounded-xl bg-[#D49B27]/15 border border-[#D49B27]/40 px-4 py-2.5 text-xs text-[#4A3B2C]">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-[#D92B1C] shrink-0" />
                <span>{mineralNotice}</span>
              </div>
              {selectedBoxOption.id === 'dus-pendek' && (
                <button
                  type="button"
                  onClick={() => {
                    const tinggi = snackMenu.boxOptions.find(
                      (b) => b.id === 'dus-tinggi'
                    );
                    if (tinggi) handleBoxChange(tinggi);
                  }}
                  className="shrink-0 font-bold text-[#D92B1C] hover:underline"
                >
                  Ganti ke Dus Tinggi
                </button>
              )}
            </div>
          )}
        </div>

        {/* Step 2: Filter & Pilih Item Snack */}
        <div className="space-y-4 pt-2 border-t border-[#4A3B2C]/10">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-bold text-[#4A3B2C]">
                2. Pilih Isi Snack & Minuman ({calc.validItems.length} dipilih)
              </h3>
              <p className="text-xs text-[#4A3B2C]/65">
                Klik item di bawah untuk menambah atau melepas dari paket snack Anda
              </p>
            </div>

            {/* Snack Search Input */}
            <div className="relative w-full sm:w-72">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#4A3B2C]/45"
                aria-hidden="true"
              />
              <input
                type="search"
                value={snackSearch}
                onChange={(e) => setSnackSearch(e.target.value)}
                placeholder="Cari kue, bolen, sosis, puding..."
                aria-label="Cari item snack"
                className="w-full h-10 rounded-xl border border-[#4A3B2C]/20 bg-[#FAF7F2] pl-9 pr-8 text-xs sm:text-sm text-[#4A3B2C] focus:border-[#D92B1C] focus:bg-white focus:outline-none"
              />
              {snackSearch && (
                <button
                  type="button"
                  onClick={() => setSnackSearch('')}
                  aria-label="Bersihkan pencarian snack"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#4A3B2C]/50 hover:text-[#4A3B2C]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* Group Filter Buttons */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setSelectedGroupTab('all')}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                selectedGroupTab === 'all'
                  ? 'bg-[#4A3B2C] text-white'
                  : 'bg-[#FAF7F2] text-[#4A3B2C] border border-[#4A3B2C]/15 hover:border-[#4A3B2C]/35'
              }`}
            >
              Semua Kategori ({totalSnackChoicesCount})
            </button>
            {snackMenu.groups.map((group) => {
              const isActive = selectedGroupTab === group.id;
              const selectedInGroup = group.items.filter((i) =>
                selectedItemIds.includes(i.id)
              ).length;
              return (
                <button
                  key={group.id}
                  type="button"
                  onClick={() => setSelectedGroupTab(group.id)}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-[#4A3B2C] text-white'
                      : 'bg-[#FAF7F2] text-[#4A3B2C] border border-[#4A3B2C]/15 hover:border-[#4A3B2C]/35'
                  }`}
                >
                  {group.name} ({group.items.length})
                  {selectedInGroup > 0 ? ` • ${selectedInGroup} dipilih` : ''}
                </button>
              );
            })}
          </div>

          {/* Snack Groups & Items Grid */}
          <div className="space-y-6">
            {visibleGroups.map((group) => {
              const isMineralBlocked =
                Boolean(group.isMineral) && !selectedBoxOption.supportsMineral;

              return (
                <div key={group.id} className="space-y-2.5">
                  <div className="flex items-center justify-between border-b border-[#4A3B2C]/10 pb-1.5">
                    <h4 className="font-display text-sm font-bold text-[#4A3B2C]">
                      {group.name} ({group.items.length} Pilihan)
                    </h4>
                    {isMineralBlocked && (
                      <span className="text-xs font-semibold text-[#D92B1C]">
                        Pilih Dus Tinggi / Tanpa Box untuk mengaktifkan Air Mineral
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {group.items.map((item) => {
                      const isChecked =
                        !isMineralBlocked && selectedItemIds.includes(item.id);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() =>
                            handleToggleSnackItem(item.id, group.isMineral)
                          }
                          aria-pressed={isChecked}
                          className={`min-h-[46px] flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left transition-all ${
                            isMineralBlocked
                              ? 'border-[#4A3B2C]/10 bg-[#FAF7F2]/40 opacity-55 cursor-not-allowed'
                              : isChecked
                                ? 'border-[#3B7A47] bg-[#3B7A47]/[0.08] ring-1 ring-[#3B7A47]'
                                : 'border-[#4A3B2C]/15 bg-white hover:border-[#D92B1C]/40'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                                isChecked
                                  ? 'border-[#3B7A47] bg-[#3B7A47] text-white'
                                  : 'border-[#4A3B2C]/30 bg-[#FAF7F2]'
                              }`}
                            >
                              {isChecked && (
                                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              )}
                            </span>
                            <span className="text-xs sm:text-sm font-semibold text-[#4A3B2C] truncate">
                              {item.name}
                            </span>
                          </div>
                          <span className="font-mono text-xs sm:text-sm font-bold text-[#D92B1C] tabular-nums shrink-0">
                            {formatRupiah(item.price)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Step 3: Summary & Add to Cart Bar */}
        <div className="rounded-2xl bg-[#FAF7F2] border border-[#4A3B2C]/15 p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-bold text-[#4A3B2C]">
                3. Ringkasan Isi Paket Snack Anda
              </h3>
              <p className="text-xs text-[#4A3B2C]/75">
                Kemasan: <strong>{selectedBoxOption.label}</strong> (
                {selectedBoxOption.price > 0
                  ? `+${formatRupiah(selectedBoxOption.price)}`
                  : 'Rp 0'}
                )
              </p>
            </div>

            {calc.validItems.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedItemIds([])}
                className="self-start sm:self-center text-xs font-semibold text-[#D92B1C] hover:underline"
              >
                Reset Pilihan Snack
              </button>
            )}
          </div>

          {calc.validItems.length === 0 ? (
            <div className="rounded-xl bg-white border border-dashed border-[#4A3B2C]/20 p-4 text-center text-xs text-[#4A3B2C]/70">
              Belum ada item snack yang dipilih. Silakan klik minimal 1 item snack di atas.
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {calc.validItems.map((item) => (
                <span
                  key={item.id}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-[#4A3B2C]/15 px-2.5 py-1 text-xs font-medium text-[#4A3B2C]"
                >
                  <span>{item.name}</span>
                  <span className="font-mono font-bold text-[#D92B1C]">
                    {formatRupiah(item.price)}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleToggleSnackItem(item.id)}
                    aria-label={`Hapus ${item.name} dari pilihan`}
                    className="ml-0.5 text-[#4A3B2C]/50 hover:text-[#D92B1C]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </span>
              ))}
            </div>
          )}

          <div className="pt-3 border-t border-[#4A3B2C]/10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            {/* Baris 1 (Mobile): Label Jumlah Pesanan & Harga per box di kiri, kontrol [- qty +] di kanan */}
            <div className="flex items-center justify-between w-full sm:w-auto sm:justify-start gap-3 sm:gap-4">
              <div className="min-w-0">
                <label
                  htmlFor="snack-box-qty-input"
                  className="block text-xs font-bold text-[#4A3B2C]"
                >
                  Jumlah Pesanan (Min. {snackMenu.minBoxOrder})
                </label>
                <span className="text-xs text-[#4A3B2C]/70 block whitespace-nowrap">
                  Harga per {selectedBoxOption.id === 'tanpa-box' ? 'pax' : 'box'}:{' '}
                  <strong className="font-sans font-extrabold text-[#D92B1C] tabular-nums">
                    {formatRupiah(calc.unitPricePerBox)}
                  </strong>
                </span>
              </div>

              <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleQuantityStep(-1)}
                  disabled={numericQty <= snackMenu.minBoxOrder}
                  aria-label="Kurangi jumlah snack box"
                  className="h-9 w-9 sm:min-h-[44px] sm:min-w-[44px] inline-flex items-center justify-center rounded-xl border border-[#4A3B2C]/20 bg-white text-[#4A3B2C] disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <input
                  id="snack-box-qty-input"
                  type="number"
                  min={snackMenu.minBoxOrder}
                  value={quantityInput}
                  onChange={(e) => setQuantityInput(e.target.value)}
                  onBlur={handleQuantityBlur}
                  className="h-9 sm:h-11 w-13 sm:w-20 rounded-xl border border-[#4A3B2C]/25 bg-white text-center font-sans text-sm sm:text-base font-bold text-[#4A3B2C] tabular-nums focus:border-[#D92B1C] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleQuantityStep(1)}
                  aria-label="Tambah jumlah snack box"
                  className="h-9 w-9 sm:min-h-[44px] sm:min-w-[44px] inline-flex items-center justify-center rounded-xl border border-[#4A3B2C]/20 bg-white text-[#4A3B2C]"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Baris 2 & 3 (Mobile): Subtotal 1 baris rapi + Tombol merah lebar penuh */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end w-full sm:w-auto">
              <div className="flex items-baseline justify-between sm:flex-col sm:items-end gap-2 whitespace-nowrap">
                <span className="text-xs font-semibold text-[#4A3B2C]/75 whitespace-nowrap">
                  Subtotal Snack ({numericQty}{' '}
                  {selectedBoxOption.id === 'tanpa-box' ? 'pax' : 'box'})
                </span>
                <span className="font-sans text-lg sm:text-xl font-extrabold text-[#D92B1C] tabular-nums whitespace-nowrap">
                  {formatRupiah(calc.totalSubtotal)}
                </span>
              </div>

              <button
                type="button"
                disabled={calc.validItems.length === 0}
                onClick={handleAddSnackBoxToCart}
                className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#D92B1C] px-5 py-3 text-sm font-bold text-white shadow-md hover:bg-[#B82215] disabled:opacity-45 disabled:cursor-not-allowed transition-all whitespace-nowrap"
              >
                <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Tambah Snack ke Keranjang</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
