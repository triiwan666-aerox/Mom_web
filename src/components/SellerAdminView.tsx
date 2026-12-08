import { Check, Copy, Pencil, Plus, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  AvailabilityStatus,
  OrderRecord,
  OrderStatus,
  Product,
  StoreSettings,
} from '../types';
import {
  buildWhatsappMessage,
  formatDateIndo,
  formatRupiah,
  formatShortDateIndo,
} from '../utils/formatters';
import { ProductFormModal } from './ProductFormModal';
import { SafeProductImage } from './SafeProductImage';

interface SellerAdminViewProps {
  products: Product[];
  orders: OrderRecord[];
  settings: StoreSettings;
  onSaveProduct: (product: Product) => void;
  onDeleteProduct: (productId: string) => void;
  onQuickUpdateProduct: (
    productId: string,
    updates: Partial<Pick<Product, 'basePrice' | 'status' | 'remainingQuota'>>,
  ) => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onDeleteOrder: (orderId: string) => void;
  onUpdateSettings: (settings: StoreSettings) => void;
}

const ORDER_STATUSES: OrderStatus[] = [
  'Menunggu Pembayaran',
  'Terkonfirmasi',
  'Sedang Dibuat',
  'Siap Kirim/Diambil',
  'Selesai',
];

const AVAILABILITY_OPTIONS: AvailabilityStatus[] = ['Tersedia', 'Sisa Kuota', 'Habis'];

interface ProductionRow {
  key: string;
  productName: string;
  variantLabel: string;
  totalQty: number;
  notes: string[];
}

export function SellerAdminView({
  products,
  orders,
  settings,
  onSaveProduct,
  onDeleteProduct,
  onQuickUpdateProduct,
  onUpdateOrderStatus,
  onDeleteOrder,
  onUpdateSettings,
}: SellerAdminViewProps) {
  const [activeTab, setActiveTab] = useState<'production' | 'catalog'>('production');
  const [dateFilter, setDateFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | OrderStatus>('ALL');
  const [copiedProduction, setCopiedProduction] = useState(false);
  const [copiedOrderId, setCopiedOrderId] = useState<string | null>(null);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [settingsSavedMsg, setSettingsSavedMsg] = useState(false);

  const [draftSettings, setDraftSettings] = useState<StoreSettings>(settings);

  // Unique delivery dates from settings and existing orders
  const availableFilterDates = useMemo(() => {
    const dateSet = new Set<string>([
      ...settings.availableDates,
      ...orders.map((o) => o.deliveryDate),
    ]);
    return Array.from(dateSet).filter(Boolean).sort();
  }, [settings.availableDates, orders]);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchDate = dateFilter === 'ALL' || order.deliveryDate === dateFilter;
      const matchStatus = statusFilter === 'ALL' || order.status === statusFilter;
      return matchDate && matchStatus;
    });
  }, [orders, dateFilter, statusFilter]);

  // Production Sheet aggregation per (productName + variantLabel)
  const productionSummary = useMemo(() => {
    const map = new Map<string, ProductionRow>();
    const addOnMap = new Map<string, number>();

    for (const order of filteredOrders) {
      for (const item of order.items) {
        const key = `${item.productName}__${item.variantLabel}`;
        const existing = map.get(key);
        const noteLabel = item.cakeNote.trim()
          ? `${order.customerName} (${item.quantity}x): ${item.cakeNote.trim()}`
          : '';

        if (existing) {
          existing.totalQty += item.quantity;
          if (noteLabel) existing.notes.push(noteLabel);
        } else {
          map.set(key, {
            key,
            productName: item.productName,
            variantLabel: item.variantLabel,
            totalQty: item.quantity,
            notes: noteLabel ? [noteLabel] : [],
          });
        }

        for (const addon of item.selectedAddOns) {
          addOnMap.set(addon.name, (addOnMap.get(addon.name) ?? 0) + item.quantity);
        }
      }
    }

    const rows = Array.from(map.values()).sort((a, b) =>
      a.productName.localeCompare(b.productName),
    );
    const addOns = Array.from(addOnMap.entries()).map(([name, qty]) => ({ name, qty }));
    const totalUnits = rows.reduce((sum, row) => sum + row.totalQty, 0);
    const totalRevenue = filteredOrders.reduce((sum, o) => sum + o.grandTotal, 0);

    return { rows, addOns, totalUnits, totalRevenue };
  }, [filteredOrders]);

  const handleCopyProductionSheet = async () => {
    const dateTitle =
      dateFilter === 'ALL' ? 'Semua Tanggal Kirim' : formatDateIndo(dateFilter);
    const statusTitle = statusFilter === 'ALL' ? 'Semua Status' : statusFilter;

    const lines: string[] = [
      `*REKAP PRODUKSI HARIAN — ${settings.storeName.toUpperCase()}*`,
      `Tanggal Kirim: ${dateTitle}`,
      `Filter Status: ${statusTitle}`,
      `Jumlah Pesanan: ${filteredOrders.length} pesanan (${productionSummary.totalUnits} unit kue)`,
      '',
      `*DAFTAR PRODUKSI PER VARIAN*`,
    ];

    if (productionSummary.rows.length === 0) {
      lines.push('- Belum ada item untuk filter ini.');
    } else {
      productionSummary.rows.forEach((row, idx) => {
        lines.push(`${idx + 1}. ${row.productName} [${row.variantLabel}] — ${row.totalQty} pcs`);
        if (row.notes.length > 0) {
          row.notes.forEach((n) => lines.push(`   • Catatan: ${n}`));
        }
      });
    }

    if (productionSummary.addOns.length > 0) {
      lines.push('', `*REKAP ADD-ON & PERLENGKAPAN*`);
      productionSummary.addOns.forEach((addon) => {
        lines.push(`• ${addon.name}: ${addon.qty} pcs`);
      });
    }

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedProduction(true);
      setTimeout(() => setCopiedProduction(false), 2500);
    } catch {
      setCopiedProduction(false);
    }
  };

  const handleCopyOrderWhatsapp = async (order: OrderRecord) => {
    const text = order.whatsappText || buildWhatsappMessage(order, settings);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedOrderId(order.orderId);
      setTimeout(() => setCopiedOrderId(null), 2000);
    } catch {
      setCopiedOrderId(null);
    }
  };

  const handleSaveSettings = () => {
    onUpdateSettings(draftSettings);
    setSettingsSavedMsg(true);
    setTimeout(() => setSettingsSavedMsg(false), 2200);
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Seller Header & Sub-navigation */}
      <div
        className="flex flex-col justify-between gap-4 border-b pb-5 sm:flex-row sm:items-end"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--accent)' }}>
            Panel Penjual & Dapur Produksi
          </p>
          <h1 className="font-display mt-1 text-2xl font-semibold sm:text-3xl">
            Kelola Pre-Order {settings.storeName}
          </h1>
        </div>

        <div
          className="inline-flex rounded-lg p-1"
          style={{ backgroundColor: 'var(--bg-muted)' }}
          role="tablist"
          aria-label="Navigasi mode penjual"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'production'}
            onClick={() => setActiveTab('production')}
            className="min-h-[40px] cursor-pointer whitespace-nowrap rounded-md px-4 py-2 text-xs font-semibold transition-colors sm:text-sm"
            style={{
              backgroundColor: activeTab === 'production' ? 'var(--bg-surface)' : 'transparent',
              color: activeTab === 'production' ? 'var(--text-primary)' : 'var(--text-secondary)',
            }}
          >
            Rekap Produksi & Pesanan ({orders.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'catalog'}
            onClick={() => setActiveTab('catalog')}
            className="min-h-[40px] cursor-pointer whitespace-nowrap rounded-md px-4 py-2 text-xs font-semibold transition-colors sm:text-sm"
            style={{
              backgroundColor: activeTab === 'catalog' ? 'var(--bg-surface)' : 'transparent',
              color: activeTab === 'catalog' ? 'var(--text-primary)' : 'var(--text-secondary)',
            }}
          >
            Produk & Pengaturan ({products.length})
          </button>
        </div>
      </div>

      {activeTab === 'production' ? (
        <div className="mt-7 space-y-8">
          {/* Filter Bar */}
          <div
            className="flex flex-col justify-between gap-4 rounded-xl border p-4 sm:flex-row sm:items-end"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div className="grid flex-1 grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="filter-delivery-date"
                  className="mb-1.5 block text-xs font-semibold"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Filter Tanggal Kirim / Ambil
                </label>
                <select
                  id="filter-delivery-date"
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="min-h-[42px] w-full rounded-lg border px-3 py-2 text-sm outline-none"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <option value="ALL">Semua Tanggal Kirim</option>
                  {availableFilterDates.map((d) => (
                    <option key={d} value={d}>
                      {formatDateIndo(d)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="filter-order-status"
                  className="mb-1.5 block text-xs font-semibold"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Filter Status Pesanan
                </label>
                <select
                  id="filter-order-status"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as 'ALL' | OrderStatus)}
                  className="min-h-[42px] w-full rounded-lg border px-3 py-2 text-sm outline-none"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <option value="ALL">Semua Status</option>
                  {ORDER_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopyProductionSheet}
              className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-semibold transition-opacity hover:opacity-95"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-text)',
              }}
            >
              {copiedProduction ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              <span>{copiedProduction ? 'Rekap Tersalin' : 'Salin Rekap Produksi'}</span>
            </button>
          </div>

          {/* Summary KPI Strip */}
          <div
            className="grid grid-cols-1 divide-y border sm:grid-cols-3 sm:divide-x sm:divide-y-0"
            style={{
              borderRadius: 'var(--card-radius)',
              borderColor: 'var(--border-subtle)',
              backgroundColor: 'var(--bg-surface)',
            }}
          >
            <div className="p-4 sm:p-5">
              <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                Pesanan Terfilter
              </p>
              <p className="font-mono-tabular mt-1 text-2xl font-semibold">
                {filteredOrders.length}
              </p>
            </div>
            <div className="p-4 sm:p-5" style={{ borderColor: 'var(--border-subtle)' }}>
              <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                Total Unit Produksi
              </p>
              <p className="font-mono-tabular mt-1 text-2xl font-semibold">
                {productionSummary.totalUnits} pcs
              </p>
            </div>
            <div className="p-4 sm:p-5" style={{ borderColor: 'var(--border-subtle)' }}>
              <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                Estimasi Omzet Terfilter
              </p>
              <p className="font-mono-tabular mt-1 text-2xl font-semibold">
                {formatRupiah(productionSummary.totalRevenue)}
              </p>
            </div>
          </div>

          {/* Production Sheet Table */}
          <div
            className="overflow-hidden border"
            style={{
              borderRadius: 'var(--card-radius)',
              borderColor: 'var(--border-subtle)',
              backgroundColor: 'var(--bg-surface)',
            }}
          >
            <div
              className="flex flex-col justify-between gap-2 border-b px-5 py-4 sm:flex-row sm:items-center"
              style={{ borderColor: 'var(--border-subtle)' }}
            >
              <div>
                <h2 className="font-display text-lg font-semibold">
                  Rekap Produksi per Varian Kue (Production Sheet)
                </h2>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  Akumulasi kuantitas kue & catatan dapur untuk{' '}
                  {dateFilter === 'ALL' ? 'seluruh tanggal kirim' : formatDateIndo(dateFilter)}.
                </p>
              </div>
            </div>

            {productionSummary.rows.length === 0 ? (
              <div className="p-8 text-center text-sm" style={{ color: 'var(--text-secondary)' }}>
                Belum ada item pesanan untuk tanggal dan status yang dipilih.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr
                      className="border-b text-xs font-semibold"
                      style={{
                        borderColor: 'var(--border-subtle)',
                        backgroundColor: 'var(--bg-muted)',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      <th className="px-5 py-3">Produk Kue</th>
                      <th className="px-5 py-3">Varian Ukuran / Rasa</th>
                      <th className="px-5 py-3 text-right">Total Kuantitas</th>
                      <th className="px-5 py-3">Catatan Khusus Dapur</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                    {productionSummary.rows.map((row) => (
                      <tr key={row.key} style={{ borderColor: 'var(--border-subtle)' }}>
                        <td className="px-5 py-3.5 font-semibold">{row.productName}</td>
                        <td className="px-5 py-3.5" style={{ color: 'var(--text-secondary)' }}>
                          {row.variantLabel}
                        </td>
                        <td className="font-mono-tabular px-5 py-3.5 text-right text-base font-bold">
                          {row.totalQty}
                        </td>
                        <td className="px-5 py-3.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
                          {row.notes.length > 0 ? (
                            <ul className="space-y-1">
                              {row.notes.map((note, i) => (
                                <li key={i}>{note}</li>
                              ))}
                            </ul>
                          ) : (
                            <span style={{ color: 'var(--text-muted)' }}>—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {productionSummary.addOns.length > 0 && (
              <div
                className="border-t px-5 py-4"
                style={{
                  borderColor: 'var(--border-subtle)',
                  backgroundColor: 'var(--bg-muted)',
                }}
              >
                <p className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                  Kebutuhan Add-On & Packaging:
                </p>
                <div className="mt-2 flex flex-wrap gap-x-6 gap-y-1 text-sm">
                  {productionSummary.addOns.map((addon) => (
                    <span key={addon.name}>
                      {addon.name}:{' '}
                      <strong className="font-mono-tabular">{addon.qty} pcs</strong>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Orders List */}
          <div className="space-y-4">
            <h2 className="font-display text-xl font-semibold">
              Daftar Pesanan Masuk ({filteredOrders.length})
            </h2>

            {filteredOrders.length === 0 ? (
              <div
                className="rounded-xl border p-8 text-center text-sm"
                style={{
                  borderColor: 'var(--border-subtle)',
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-secondary)',
                }}
              >
                Tidak ada pesanan sesuai filter saat ini.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredOrders.map((order) => (
                  <article
                    key={order.orderId}
                    className="border p-5"
                    style={{
                      borderRadius: 'var(--card-radius)',
                      borderColor: 'var(--border-subtle)',
                      backgroundColor: 'var(--bg-surface)',
                    }}
                  >
                    <div className="flex flex-col justify-between gap-4 border-b pb-4 md:flex-row md:items-center" style={{ borderColor: 'var(--border-subtle)' }}>
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
                          <span className="font-mono-tabular font-semibold" style={{ color: 'var(--accent)' }}>
                            {order.orderId}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{formatShortDateIndo(order.deliveryDate)}</span>
                          <span aria-hidden="true">·</span>
                          <span>{order.timeSlot}</span>
                          <span aria-hidden="true">·</span>
                          <span>{order.fulfillmentMethod}</span>
                        </div>
                        <h3 className="mt-1 text-base font-semibold">
                          {order.customerName}{' '}
                          <span className="text-sm font-normal" style={{ color: 'var(--text-secondary)' }}>
                            ({order.customerWhatsapp})
                          </span>
                        </h3>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5">
                        <label htmlFor={`status-${order.orderId}`} className="sr-only">
                          Status pesanan {order.orderId}
                        </label>
                        <select
                          id={`status-${order.orderId}`}
                          value={order.status}
                          onChange={(e) =>
                            onUpdateOrderStatus(order.orderId, e.target.value as OrderStatus)
                          }
                          className="min-h-[40px] rounded-lg border px-3 py-1.5 text-xs font-semibold outline-none"
                          style={{
                            backgroundColor: 'var(--bg-canvas)',
                            borderColor: 'var(--border-strong)',
                            color: 'var(--text-primary)',
                          }}
                        >
                          {ORDER_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>

                        <button
                          type="button"
                          onClick={() => handleCopyOrderWhatsapp(order)}
                          className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium"
                          style={{
                            borderColor: 'var(--border-subtle)',
                            color: 'var(--text-primary)',
                          }}
                        >
                          {copiedOrderId === order.orderId ? (
                            <Check className="h-3.5 w-3.5" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                          <span>
                            {copiedOrderId === order.orderId ? 'Tersalin' : 'Salin WA'}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onDeleteOrder(order.orderId)}
                          aria-label={`Hapus pesanan ${order.orderId}`}
                          className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border"
                          style={{
                            borderColor: 'var(--border-subtle)',
                            color: 'var(--text-muted)',
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-12">
                      <div className="space-y-2 md:col-span-7">
                        {order.items.map((item) => (
                          <div key={item.cartItemId} className="text-sm">
                            <p className="font-medium">
                              <span className="font-mono-tabular font-semibold">
                                {item.quantity}×
                              </span>{' '}
                              {item.productName}{' '}
                              <span style={{ color: 'var(--text-secondary)' }}>
                                ({item.variantLabel})
                              </span>
                            </p>
                            {item.selectedAddOns.length > 0 && (
                              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                                Add-on: {item.selectedAddOns.map((a) => a.name).join(', ')}
                              </p>
                            )}
                            {item.cakeNote && (
                              <p className="text-xs italic" style={{ color: 'var(--text-muted)' }}>
                                Catatan kue: {item.cakeNote}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>

                      <div
                        className="space-y-1 text-xs md:col-span-5 md:border-l md:pl-4"
                        style={{
                          borderColor: 'var(--border-subtle)',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        <p>
                          <strong style={{ color: 'var(--text-primary)' }}>Alamat:</strong>{' '}
                          {order.address}
                        </p>
                        {order.landmark && (
                          <p>
                            <strong style={{ color: 'var(--text-primary)' }}>Patokan:</strong>{' '}
                            {order.landmark}
                          </p>
                        )}
                        <p>
                          <strong style={{ color: 'var(--text-primary)' }}>Pembayaran:</strong>{' '}
                          {order.paymentMethod}
                        </p>
                        {order.generalNote && (
                          <p>
                            <strong style={{ color: 'var(--text-primary)' }}>Catatan:</strong>{' '}
                            {order.generalNote}
                          </p>
                        )}
                        <p className="pt-1 text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                          Total: <span className="tabular-nums">{formatRupiah(order.grandTotal)}</span>
                        </p>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="mt-7 space-y-8">
          {/* Store & WhatsApp Settings */}
          <div
            className="border p-5 sm:p-6"
            style={{
              borderRadius: 'var(--card-radius)',
              borderColor: 'var(--border-subtle)',
              backgroundColor: 'var(--bg-surface)',
            }}
          >
            <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-display text-lg font-semibold">
                  Pengaturan Toko, Batch PO & Nomor WhatsApp
                </h2>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  Pesanan pembeli akan diarahkan ke nomor WhatsApp tujuan di bawah ini.
                </p>
              </div>
              <button
                type="button"
                onClick={handleSaveSettings}
                className="min-h-[42px] shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold sm:text-sm"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-text)',
                }}
              >
                {settingsSavedMsg ? 'Pengaturan Tersimpan' : 'Simpan Pengaturan'}
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label htmlFor="set-wa" className="mb-1.5 block text-xs font-semibold">
                  Nomor WhatsApp Tujuan Order
                </label>
                <input
                  id="set-wa"
                  type="text"
                  value={draftSettings.sellerWhatsapp}
                  onChange={(e) =>
                    setDraftSettings({ ...draftSettings, sellerWhatsapp: e.target.value })
                  }
                  placeholder="6281234567890"
                  className="font-mono-tabular min-h-[42px] w-full rounded-lg border px-3 py-2 text-sm outline-none"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>

              <div>
                <label htmlFor="set-batch" className="mb-1.5 block text-xs font-semibold">
                  Nama Batch PO Aktif
                </label>
                <input
                  id="set-batch"
                  type="text"
                  value={draftSettings.batchName}
                  onChange={(e) =>
                    setDraftSettings({ ...draftSettings, batchName: e.target.value })
                  }
                  className="min-h-[42px] w-full rounded-lg border px-3 py-2 text-sm outline-none"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>

              <div>
                <label htmlFor="set-schedule" className="mb-1.5 block text-xs font-semibold">
                  Jadwal Kirim Batch
                </label>
                <input
                  id="set-schedule"
                  type="text"
                  value={draftSettings.batchScheduleText}
                  onChange={(e) =>
                    setDraftSettings({ ...draftSettings, batchScheduleText: e.target.value })
                  }
                  className="min-h-[42px] w-full rounded-lg border px-3 py-2 text-sm outline-none"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>

              <div>
                <label htmlFor="set-cutoff" className="mb-1.5 block text-xs font-semibold">
                  Batas Tutup Order
                </label>
                <input
                  id="set-cutoff"
                  type="text"
                  value={draftSettings.cutoffText}
                  onChange={(e) =>
                    setDraftSettings({ ...draftSettings, cutoffText: e.target.value })
                  }
                  className="min-h-[42px] w-full rounded-lg border px-3 py-2 text-sm outline-none"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>

              <div>
                <label htmlFor="set-area" className="mb-1.5 block text-xs font-semibold">
                  Area Pengiriman
                </label>
                <input
                  id="set-area"
                  type="text"
                  value={draftSettings.deliveryArea}
                  onChange={(e) =>
                    setDraftSettings({ ...draftSettings, deliveryArea: e.target.value })
                  }
                  className="min-h-[42px] w-full rounded-lg border px-3 py-2 text-sm outline-none"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>

              <div>
                <label htmlFor="set-bank" className="mb-1.5 block text-xs font-semibold">
                  Info Rekening Transfer
                </label>
                <input
                  id="set-bank"
                  type="text"
                  value={draftSettings.bankInfo}
                  onChange={(e) =>
                    setDraftSettings({ ...draftSettings, bankInfo: e.target.value })
                  }
                  className="min-h-[42px] w-full rounded-lg border px-3 py-2 text-sm outline-none"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>
            </div>
          </div>

          {/* Product Management */}
          <div>
            <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-display text-xl font-semibold">
                  Daftar Produk & Atur Kuota
                </h2>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  Ubah harga dasar, status ketersediaan, dan sisa kuota secara langsung.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingProduct(null);
                  setIsProductModalOpen(true);
                }}
                className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-semibold"
                style={{
                  backgroundColor: 'var(--accent)',
                  color: 'var(--accent-text)',
                }}
              >
                <Plus className="h-4 w-4" />
                <span>Tambah Kue Baru</span>
              </button>
            </div>

            <div className="space-y-3">
              {products.map((product) => (
                <div
                  key={product.id}
                  className="flex flex-col justify-between gap-4 border p-4 lg:flex-row lg:items-center"
                  style={{
                    borderRadius: 'var(--card-radius)',
                    borderColor: 'var(--border-subtle)',
                    backgroundColor: 'var(--bg-surface)',
                  }}
                >
                  <div className="flex items-center gap-3.5">
                    <div className="h-16 w-20 shrink-0 overflow-hidden rounded-lg">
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
                        <span aria-hidden="true">·</span>
                        <span>{product.variants.length} varian</span>
                      </div>
                      <h3 className="font-display text-base font-semibold">{product.name}</h3>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <div>
                      <label
                        htmlFor={`quick-price-${product.id}`}
                        className="mb-1 block text-[11px]"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        Harga Dasar (Rp)
                      </label>
                      <input
                        id={`quick-price-${product.id}`}
                        type="number"
                        step={5000}
                        min={0}
                        value={product.basePrice}
                        onChange={(e) =>
                          onQuickUpdateProduct(product.id, {
                            basePrice: Math.max(0, Number(e.target.value) || 0),
                          })
                        }
                        className="tabular-nums min-h-[40px] w-32 rounded-lg border px-2.5 py-1.5 text-sm outline-none"
                        style={{
                          backgroundColor: 'var(--bg-canvas)',
                          borderColor: 'var(--border-subtle)',
                          color: 'var(--text-primary)',
                        }}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor={`quick-status-${product.id}`}
                        className="mb-1 block text-[11px]"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        Status
                      </label>
                      <select
                        id={`quick-status-${product.id}`}
                        value={product.status}
                        onChange={(e) =>
                          onQuickUpdateProduct(product.id, {
                            status: e.target.value as AvailabilityStatus,
                          })
                        }
                        className="min-h-[40px] rounded-lg border px-2.5 py-1.5 text-sm outline-none"
                        style={{
                          backgroundColor: 'var(--bg-canvas)',
                          borderColor: 'var(--border-subtle)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        {AVAILABILITY_OPTIONS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor={`quick-quota-${product.id}`}
                        className="mb-1 block text-[11px]"
                        style={{ color: 'var(--text-muted)' }}
                      >
                        Sisa Kuota
                      </label>
                      <input
                        id={`quick-quota-${product.id}`}
                        type="number"
                        min={0}
                        value={product.remainingQuota}
                        onChange={(e) => {
                          const qty = Math.max(0, Number(e.target.value) || 0);
                          onQuickUpdateProduct(product.id, {
                            remainingQuota: qty,
                            status: qty === 0 ? 'Habis' : product.status === 'Habis' ? 'Tersedia' : product.status,
                          });
                        }}
                        className="tabular-nums min-h-[40px] w-20 rounded-lg border px-2.5 py-1.5 text-sm outline-none"
                        style={{
                          backgroundColor: 'var(--bg-canvas)',
                          borderColor: 'var(--border-subtle)',
                          color: 'var(--text-primary)',
                        }}
                      />
                    </div>

                    <div className="flex items-end gap-2 pt-4">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingProduct(product);
                          setIsProductModalOpen(true);
                        }}
                        aria-label={`Edit ${product.name}`}
                        className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold"
                        style={{
                          borderColor: 'var(--border-strong)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        <span>Edit</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onDeleteProduct(product.id)}
                        aria-label={`Hapus ${product.name}`}
                        className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border"
                        style={{
                          borderColor: 'var(--border-subtle)',
                          color: 'var(--text-muted)',
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <ProductFormModal
        isOpen={isProductModalOpen}
        editingProduct={editingProduct}
        onClose={() => {
          setIsProductModalOpen(false);
          setEditingProduct(null);
        }}
        onSave={onSaveProduct}
      />
    </section>
  );
}
