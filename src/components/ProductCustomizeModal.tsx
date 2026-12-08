import { Check, Minus, Plus, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { AddOnOption, CartItem, Product } from '../types';
import { formatRupiah } from '../utils/formatters';
import { SafeProductImage } from './SafeProductImage';

interface ProductCustomizeModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (item: CartItem) => void;
}

export function ProductCustomizeModal({
  product,
  onClose,
  onAddToCart,
}: ProductCustomizeModalProps) {
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [selectedAddOnIds, setSelectedAddOnIds] = useState<string[]>([]);
  const [cakeNote, setCakeNote] = useState<string>('');

  useEffect(() => {
    if (product) {
      setSelectedVariantId(product.variants[0]?.id ?? '');
      setQuantity(1);
      setSelectedAddOnIds([]);
      setCakeNote('');
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const unitPrice = product.basePrice + (selectedVariant?.priceDelta ?? 0);

  const selectedAddOns: AddOnOption[] = product.addOns.filter((addon) =>
    selectedAddOnIds.includes(addon.id),
  );
  const addOnsPerUnit = selectedAddOns.reduce((sum, addon) => sum + addon.price, 0);
  const itemSubtotal = (unitPrice + addOnsPerUnit) * quantity;
  const maxAllowed =
    product.status === 'Sisa Kuota' ? Math.max(1, product.remainingQuota) : 50;

  const toggleAddOn = (id: string) => {
    setSelectedAddOnIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleConfirm = () => {
    if (!selectedVariant) return;
    const cartItem: CartItem = {
      cartItemId: `${product.id}-${selectedVariant.id}-${Date.now()}`,
      productId: product.id,
      productName: product.name,
      category: product.category,
      image: product.image,
      variantId: selectedVariant.id,
      variantLabel: selectedVariant.label,
      unitPrice,
      quantity,
      selectedAddOns,
      cakeNote: cakeNote.trim(),
    };
    onAddToCart(cartItem);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-product-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden border shadow-xl sm:rounded-2xl"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
          color: 'var(--text-primary)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div
          className="flex items-start justify-between gap-4 border-b px-5 py-4"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex items-center gap-3.5">
            <div className="h-14 w-16 shrink-0 overflow-hidden rounded-lg">
              <SafeProductImage
                src={product.image}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            </div>
            <div>
              <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
                <span>{product.category}</span>
                <span aria-hidden="true">·</span>
                <span>{product.sweetness}</span>
              </div>
              <h3 id="modal-product-title" className="font-display text-lg font-semibold">
                {product.name}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panel kustomisasi"
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border transition-colors"
            style={{
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)',
            }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Options */}
        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {product.description}
          </p>

          {/* Variants */}
          <div>
            <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
              1. Pilih Ukuran & Varian Rasa
            </p>
            <div className="mt-2.5 space-y-2">
              {product.variants.map((variant) => {
                const isSelected = selectedVariant?.id === variant.id;
                const price = product.basePrice + variant.priceDelta;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => setSelectedVariantId(variant.id)}
                    className="flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-3 rounded-lg border px-4 py-2.5 text-left transition-colors"
                    style={{
                      backgroundColor: isSelected ? 'var(--accent-soft)' : 'var(--bg-canvas)',
                      borderColor: isSelected ? 'var(--accent)' : 'var(--border-subtle)',
                    }}
                  >
                    <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                      {variant.label}
                    </span>
                    <span
                      className="tabular-nums shrink-0 text-sm font-semibold"
                      style={{ color: isSelected ? 'var(--accent)' : 'var(--text-primary)' }}
                    >
                      {formatRupiah(price)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity */}
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold">2. Jumlah Pesanan (Qty)</p>
              {product.status === 'Sisa Kuota' && (
                <p className="mt-0.5 text-xs" style={{ color: 'var(--status-warn-text)' }}>
                  Maksimal {product.remainingQuota} pcs sesuai sisa kuota batch
                </p>
              )}
            </div>

            <div
              className="inline-flex items-center rounded-lg border"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <button
                type="button"
                aria-label="Kurangi jumlah"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="flex h-11 w-11 cursor-pointer items-center justify-center transition-colors disabled:opacity-40"
                disabled={quantity <= 1}
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="tabular-nums w-10 text-center text-sm font-semibold">
                {quantity}
              </span>
              <button
                type="button"
                aria-label="Tambah jumlah"
                onClick={() => setQuantity((q) => Math.min(maxAllowed, q + 1))}
                className="flex h-11 w-11 cursor-pointer items-center justify-center transition-colors disabled:opacity-40"
                disabled={quantity >= maxAllowed}
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Add-ons */}
          {product.addOns.length > 0 && (
            <div>
              <p className="text-sm font-semibold">3. Tambahan (Add-on Opsional)</p>
              <p className="mt-0.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                Biaya add-on dihitung per paket/kue yang dipesan.
              </p>
              <div className="mt-2.5 space-y-2">
                {product.addOns.map((addon) => {
                  const checked = selectedAddOnIds.includes(addon.id);
                  return (
                    <button
                      key={addon.id}
                      type="button"
                      onClick={() => toggleAddOn(addon.id)}
                      className="flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-3 rounded-lg border px-4 py-2.5 text-left transition-colors"
                      style={{
                        backgroundColor: checked ? 'var(--accent-soft)' : 'var(--bg-canvas)',
                        borderColor: checked ? 'var(--accent)' : 'var(--border-subtle)',
                      }}
                    >
                      <span className="flex items-center gap-3 text-sm font-medium">
                        <span
                          className="flex h-5 w-5 shrink-0 items-center justify-center rounded border"
                          style={{
                            borderColor: checked ? 'var(--accent)' : 'var(--border-strong)',
                            backgroundColor: checked ? 'var(--accent)' : 'transparent',
                            color: checked ? 'var(--accent-text)' : 'transparent',
                          }}
                        >
                          <Check className="h-3.5 w-3.5" />
                        </span>
                        <span>{addon.name}</span>
                      </span>
                      <span
                        className="tabular-nums shrink-0 text-sm font-semibold"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        +{formatRupiah(addon.price)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Cake Note */}
          <div>
            <label htmlFor="cake-note-input" className="block text-sm font-semibold">
              4. Catatan Khusus Kue (Opsional)
            </label>
            <textarea
              id="cake-note-input"
              rows={2}
              value={cakeNote}
              onChange={(e) => setCakeNote(e.target.value)}
              placeholder="Contoh: Tulisan di atas kue 'Selamat Ulang Tahun Ibu', atau tanpa taburan kacang"
              className="mt-2 w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none focus-visible:ring-2"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            />
          </div>
        </div>

        {/* Sticky Subtotal Footer */}
        <div
          className="border-t px-5 py-4"
          style={{
            borderColor: 'var(--border-subtle)',
            backgroundColor: 'var(--bg-muted)',
          }}
        >
          <div className="mb-3 flex items-center justify-between text-xs" style={{ color: 'var(--text-secondary)' }}>
            <span>
              {quantity} × ({formatRupiah(unitPrice)}
              {addOnsPerUnit > 0 ? ` + ${formatRupiah(addOnsPerUnit)} add-on` : ''})
            </span>
            <span className="tabular-nums text-base font-bold" style={{ color: 'var(--text-primary)' }}>
              {formatRupiah(itemSubtotal)}
            </span>
          </div>

          <button
            type="button"
            onClick={handleConfirm}
            className="min-h-[46px] w-full cursor-pointer whitespace-nowrap rounded-lg px-5 py-3 text-sm font-semibold transition-opacity hover:opacity-95"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-text)',
            }}
          >
            Tambah ke Keranjang · {formatRupiah(itemSubtotal)}
          </button>
        </div>
      </div>
    </div>
  );
}
