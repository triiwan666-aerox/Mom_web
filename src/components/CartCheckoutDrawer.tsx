import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import {
  CartItem,
  CheckoutFormState,
  FulfillmentMethod,
  OrderRecord,
  PaymentMethod,
  StoreSettings,
} from '../types';
import {
  buildWhatsappMessage,
  calculateShippingFee,
  formatDateIndo,
  formatRupiah,
  generateOrderId,
} from '../utils/formatters';
import { SafeProductImage } from './SafeProductImage';

interface CartCheckoutDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  settings: StoreSettings;
  onClose: () => void;
  onUpdateQty: (cartItemId: string, delta: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onSubmitOrder: (order: OrderRecord) => void;
}

const TIME_SLOTS = [
  'Pagi (09.00 – 12.00)',
  'Siang (12.00 – 15.00)',
  'Sore (15.00 – 18.00)',
];

const FULFILLMENT_METHODS: { value: FulfillmentMethod; label: string; note: string }[] = [
  { value: 'Ambil Sendiri', label: 'Ambil Sendiri', note: 'Gratis (Studio Kemang)' },
  { value: 'Kurir Instan', label: 'Kurir Instan', note: 'Estimasi Rp 25.000' },
  { value: 'Pengiriman Khusus', label: 'Pengiriman Khusus', note: 'Mobil Pendingin Rp 45.000' },
];

export function CartCheckoutDrawer({
  isOpen,
  items,
  settings,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onSubmitOrder,
}: CartCheckoutDrawerProps) {
  const [form, setForm] = useState<CheckoutFormState>({
    deliveryDate: settings.availableDates[0] ?? '2026-12-12',
    timeSlot: TIME_SLOTS[0],
    fulfillmentMethod: 'Kurir Instan',
    customerName: '',
    customerWhatsapp: '',
    address: '',
    landmark: '',
    paymentMethod: 'Transfer Bank',
    promoCode: '',
    generalNote: '',
  });
  const [validationError, setValidationError] = useState<string>('');

  useEffect(() => {
    if (
      settings.availableDates.length > 0 &&
      !settings.availableDates.includes(form.deliveryDate)
    ) {
      setForm((prev) => ({ ...prev, deliveryDate: settings.availableDates[0] }));
    }
  }, [settings.availableDates, form.deliveryDate]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const itemsSubtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const addOnsTotal = items.reduce(
    (sum, item) =>
      sum +
      item.selectedAddOns.reduce((addSum, add) => addSum + add.price, 0) * item.quantity,
    0,
  );
  const shippingFee = items.length > 0 ? calculateShippingFee(form.fulfillmentMethod) : 0;

  const normalizedPromo = form.promoCode.trim().toUpperCase();
  let discountAmount = 0;
  let appliedPromo = '';
  if (normalizedPromo === 'MONCHERI10' && itemsSubtotal > 0) {
    discountAmount = Math.round((itemsSubtotal + addOnsTotal) * 0.1);
    appliedPromo = 'MONCHERI10';
  } else if (normalizedPromo === 'HEMAT25' && itemsSubtotal >= 200000) {
    discountAmount = 25000;
    appliedPromo = 'HEMAT25';
  }

  const grandTotal = Math.max(0, itemsSubtotal + addOnsTotal + shippingFee - discountAmount);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (items.length === 0) {
      setValidationError('Keranjang masih kosong. Pilih kue terlebih dahulu.');
      return;
    }
    if (!form.customerName.trim()) {
      setValidationError('Mohon isi nama pembeli.');
      return;
    }
    if (form.customerWhatsapp.replace(/\D/g, '').length < 9) {
      setValidationError('Mohon isi nomor WhatsApp aktif yang valid.');
      return;
    }
    if (form.fulfillmentMethod !== 'Ambil Sendiri' && !form.address.trim()) {
      setValidationError('Mohon isi alamat pengiriman lengkap.');
      return;
    }

    setValidationError('');

    const orderId = generateOrderId();
    const draftOrder: OrderRecord = {
      orderId,
      createdAt: new Date().toISOString(),
      deliveryDate: form.deliveryDate,
      timeSlot: form.timeSlot,
      fulfillmentMethod: form.fulfillmentMethod,
      customerName: form.customerName.trim(),
      customerWhatsapp: form.customerWhatsapp.trim(),
      address:
        form.fulfillmentMethod === 'Ambil Sendiri'
          ? `Ambil di Studio (${settings.pickupAddress})`
          : form.address.trim(),
      landmark: form.landmark.trim(),
      paymentMethod: form.paymentMethod,
      generalNote: form.generalNote.trim(),
      items: [...items],
      itemsSubtotal,
      addOnsTotal,
      shippingFee,
      discountCode: appliedPromo,
      discountAmount,
      grandTotal,
      status: 'Menunggu Pembayaran',
      whatsappText: '',
    };

    const whatsappText = buildWhatsappMessage(draftOrder, settings);
    onSubmitOrder({ ...draftOrder, whatsappText });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-cart-title"
      onClick={onClose}
    >
      <aside
        className="flex h-full w-full max-w-xl flex-col border-l shadow-2xl"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
          color: 'var(--text-primary)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div
          className="flex items-center justify-between border-b px-5 py-4"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div>
            <h2 id="drawer-cart-title" className="font-display text-xl font-semibold">
              Keranjang & Checkout
            </h2>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              {items.reduce((acc, i) => acc + i.quantity, 0)} item dipilih · {settings.batchName}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup keranjang"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border"
            style={{
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)',
            }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-14 text-center">
              <div
                className="flex h-14 w-14 items-center justify-center rounded-full"
                style={{ backgroundColor: 'var(--bg-muted)', color: 'var(--text-muted)' }}
              >
                <ShoppingBag className="h-6 w-6" />
              </div>
              <p className="font-display mt-4 text-lg font-semibold">
                Keranjang Anda masih kosong
              </p>
              <p className="mt-1 max-w-xs text-sm" style={{ color: 'var(--text-secondary)' }}>
                Pilih kue dari katalog untuk mengatur ukuran, add-on, dan catatan khusus.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-5 min-h-[42px] cursor-pointer rounded-lg px-5 py-2 text-sm font-semibold"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-text)',
                }}
              >
                Jelajahi Katalog Kue
              </button>
            </div>
          ) : (
            <form id="checkout-form" onSubmit={handleSubmit} className="space-y-7">
              {/* Cart Items List */}
              <div className="space-y-3">
                <h3 className="text-sm font-semibold">Item Pesanan</h3>
                <div className="divide-y rounded-xl border" style={{ borderColor: 'var(--border-subtle)' }}>
                  {items.map((item) => {
                    const addOnUnit = item.selectedAddOns.reduce((s, a) => s + a.price, 0);
                    const lineTotal = (item.unitPrice + addOnUnit) * item.quantity;

                    return (
                      <div key={item.cartItemId} className="flex gap-3.5 p-3.5">
                        <div className="h-16 w-20 shrink-0 overflow-hidden rounded-lg">
                          <SafeProductImage
                            src={item.image}
                            alt={item.productName}
                            className="h-full w-full object-cover"
                          />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-sm font-semibold leading-snug">
                                {item.productName}
                              </p>
                              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                                {item.variantLabel}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.cartItemId)}
                              aria-label={`Hapus ${item.productName}`}
                              className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md transition-colors hover:opacity-75"
                              style={{ color: 'var(--text-muted)' }}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>

                          {item.selectedAddOns.length > 0 && (
                            <p className="mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                              Add-on: {item.selectedAddOns.map((a) => a.name).join(', ')}
                            </p>
                          )}
                          {item.cakeNote && (
                            <p className="mt-0.5 text-xs italic" style={{ color: 'var(--text-muted)' }}>
                              Catatan: &ldquo;{item.cakeNote}&rdquo;
                            </p>
                          )}

                          <div className="mt-2.5 flex items-center justify-between gap-2">
                            <div
                              className="inline-flex items-center rounded-md border"
                              style={{ borderColor: 'var(--border-subtle)' }}
                            >
                              <button
                                type="button"
                                aria-label="Kurangi jumlah"
                                onClick={() => onUpdateQty(item.cartItemId, -1)}
                                className="flex h-8 w-8 cursor-pointer items-center justify-center"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="tabular-nums w-7 text-center text-xs font-semibold">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                aria-label="Tambah jumlah"
                                onClick={() => onUpdateQty(item.cartItemId, 1)}
                                className="flex h-8 w-8 cursor-pointer items-center justify-center"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>

                            <span className="tabular-nums text-sm font-semibold">
                              {formatRupiah(lineTotal)}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Jadwal & Metode Pengiriman */}
              <div className="space-y-4 border-t pt-5" style={{ borderColor: 'var(--border-subtle)' }}>
                <h3 className="text-sm font-semibold">Jadwal PO & Pengiriman</h3>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="checkout-date"
                      className="mb-1.5 block text-xs font-medium"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      Tanggal Kirim / Ambil
                    </label>
                    <select
                      id="checkout-date"
                      value={form.deliveryDate}
                      onChange={(e) => setForm({ ...form, deliveryDate: e.target.value })}
                      className="min-h-[42px] w-full rounded-lg border px-3 py-2 text-sm outline-none"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      {settings.availableDates.map((d) => (
                        <option key={d} value={d}>
                          {formatDateIndo(d)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-slot"
                      className="mb-1.5 block text-xs font-medium"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      Slot Waktu
                    </label>
                    <select
                      id="checkout-slot"
                      value={form.timeSlot}
                      onChange={(e) => setForm({ ...form, timeSlot: e.target.value })}
                      className="min-h-[42px] w-full rounded-lg border px-3 py-2 text-sm outline-none"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      {TIME_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <span
                    className="mb-1.5 block text-xs font-medium"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Metode Pemenuhan
                  </span>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {FULFILLMENT_METHODS.map((method) => {
                      const active = form.fulfillmentMethod === method.value;
                      return (
                        <button
                          key={method.value}
                          type="button"
                          onClick={() => setForm({ ...form, fulfillmentMethod: method.value })}
                          className="min-h-[48px] cursor-pointer rounded-lg border px-3 py-2 text-left transition-colors"
                          style={{
                            backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-canvas)',
                            borderColor: active ? 'var(--accent)' : 'var(--border-subtle)',
                          }}
                        >
                          <span className="block text-xs font-semibold">{method.label}</span>
                          <span
                            className="block text-[11px]"
                            style={{ color: 'var(--text-muted)' }}
                          >
                            {method.note}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Data Pembeli */}
              <div className="space-y-3.5 border-t pt-5" style={{ borderColor: 'var(--border-subtle)' }}>
                <h3 className="text-sm font-semibold">Data Pembeli & Lokasi</h3>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="checkout-name"
                      className="mb-1.5 block text-xs font-medium"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      Nama Pembeli *
                    </label>
                    <input
                      id="checkout-name"
                      type="text"
                      required
                      value={form.customerName}
                      onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                      placeholder="Contoh: Nadia Kusuma"
                      className="min-h-[42px] w-full rounded-lg border px-3 py-2 text-sm outline-none"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--text-primary)',
                      }}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-wa"
                      className="mb-1.5 block text-xs font-medium"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      Nomor WhatsApp *
                    </label>
                    <input
                      id="checkout-wa"
                      type="tel"
                      required
                      value={form.customerWhatsapp}
                      onChange={(e) => setForm({ ...form, customerWhatsapp: e.target.value })}
                      placeholder="0812xxxxxxxx"
                      className="min-h-[42px] w-full rounded-lg border px-3 py-2 text-sm outline-none"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--text-primary)',
                      }}
                    />
                  </div>
                </div>

                {form.fulfillmentMethod === 'Ambil Sendiri' ? (
                  <div
                    className="rounded-lg border p-3 text-xs"
                    style={{
                      backgroundColor: 'var(--bg-muted)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                      Lokasi Pengambilan Studio:
                    </span>{' '}
                    {settings.pickupAddress}
                  </div>
                ) : (
                  <div>
                    <label
                      htmlFor="checkout-address"
                      className="mb-1.5 block text-xs font-medium"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      Alamat Lengkap Pengiriman *
                    </label>
                    <textarea
                      id="checkout-address"
                      rows={2}
                      required
                      value={form.address}
                      onChange={(e) => setForm({ ...form, address: e.target.value })}
                      placeholder="Nama jalan, nomor rumah, RT/RW, kelurahan, kecamatan"
                      className="w-full rounded-lg border px-3 py-2 text-sm outline-none"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--text-primary)',
                      }}
                    />
                  </div>
                )}

                <div>
                  <label
                    htmlFor="checkout-landmark"
                    className="mb-1.5 block text-xs font-medium"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Patokan Lokasi / Info Pengambil
                  </label>
                  <input
                    id="checkout-landmark"
                    type="text"
                    value={form.landmark}
                    onChange={(e) => setForm({ ...form, landmark: e.target.value })}
                    placeholder="Contoh: Pagar kayu coklat sebelah kafe / diambil a.n. Budi"
                    className="min-h-[42px] w-full rounded-lg border px-3 py-2 text-sm outline-none"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </div>
              </div>

              {/* Pembayaran, Promo, & Catatan */}
              <div className="space-y-3.5 border-t pt-5" style={{ borderColor: 'var(--border-subtle)' }}>
                <h3 className="text-sm font-semibold">Pembayaran & Catatan</h3>

                <div className="grid grid-cols-2 gap-2.5">
                  {(['Transfer Bank', 'QRIS'] as PaymentMethod[]).map((method) => {
                    const active = form.paymentMethod === method;
                    return (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setForm({ ...form, paymentMethod: method })}
                        className="min-h-[44px] cursor-pointer rounded-lg border px-3 py-2 text-sm font-medium transition-colors"
                        style={{
                          backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-canvas)',
                          borderColor: active ? 'var(--accent)' : 'var(--border-subtle)',
                          color: active ? 'var(--accent)' : 'var(--text-primary)',
                        }}
                      >
                        {method}
                      </button>
                    );
                  })}
                </div>

                <div>
                  <label
                    htmlFor="checkout-promo"
                    className="mb-1.5 block text-xs font-medium"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Kode Promo / Diskon (Opsional — coba <span className="font-mono-tabular font-semibold">MONCHERI10</span>)
                  </label>
                  <input
                    id="checkout-promo"
                    type="text"
                    value={form.promoCode}
                    onChange={(e) => setForm({ ...form, promoCode: e.target.value })}
                    placeholder="Masukkan kode promo jika ada"
                    className="min-h-[42px] w-full rounded-lg border px-3 py-2 text-sm uppercase outline-none"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-primary)',
                    }}
                  />
                  {appliedPromo && (
                    <p className="mt-1 text-xs font-medium" style={{ color: 'var(--status-ok-text)' }}>
                      Kode {appliedPromo} diterapkan (-{formatRupiah(discountAmount)})
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="checkout-note"
                    className="mb-1.5 block text-xs font-medium"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    Catatan Umum (Opsional)
                  </label>
                  <textarea
                    id="checkout-note"
                    rows={2}
                    value={form.generalNote}
                    onChange={(e) => setForm({ ...form, generalNote: e.target.value })}
                    placeholder="Instruksi khusus untuk kurir atau dapur"
                    className="w-full rounded-lg border px-3 py-2 text-sm outline-none"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </div>
              </div>

              {validationError && (
                <div
                  role="alert"
                  className="rounded-lg border p-3 text-xs font-medium"
                  style={{
                    backgroundColor: 'var(--status-warn-bg)',
                    borderColor: 'var(--status-warn-text)',
                    color: 'var(--status-warn-text)',
                  }}
                >
                  {validationError}
                </div>
              )}
            </form>
          )}
        </div>

        {/* Cost Summary & Submit Footer */}
        {items.length > 0 && (
          <div
            className="border-t px-5 py-4"
            style={{
              borderColor: 'var(--border-subtle)',
              backgroundColor: 'var(--bg-muted)',
            }}
          >
            <div className="space-y-1.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
              <div className="flex justify-between">
                <span>Subtotal Item</span>
                <span className="tabular-nums font-medium" style={{ color: 'var(--text-primary)' }}>
                  {formatRupiah(itemsSubtotal)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Total Biaya Add-on</span>
                <span className="tabular-nums font-medium" style={{ color: 'var(--text-primary)' }}>
                  {formatRupiah(addOnsTotal)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Ongkos Kirim / Layanan</span>
                <span className="tabular-nums font-medium" style={{ color: 'var(--text-primary)' }}>
                  {formatRupiah(shippingFee)}
                </span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between" style={{ color: 'var(--status-ok-text)' }}>
                  <span>Diskon ({appliedPromo})</span>
                  <span className="tabular-nums font-semibold">-{formatRupiah(discountAmount)}</span>
                </div>
              )}
              <div
                className="flex justify-between border-t pt-2 text-sm font-bold"
                style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-primary)' }}
              >
                <span>Total Estimasi Bayar</span>
                <span className="tabular-nums text-base">{formatRupiah(grandTotal)}</span>
              </div>
            </div>

            <button
              type="submit"
              form="checkout-form"
              className="mt-4 min-h-[46px] w-full cursor-pointer whitespace-nowrap rounded-lg px-5 py-3 text-sm font-semibold transition-opacity hover:opacity-95"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-text)',
              }}
            >
              Kirim Pesanan ke WhatsApp
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
