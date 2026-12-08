import { ShoppingBag } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CartCheckoutDrawer } from './components/CartCheckoutDrawer';
import { Header } from './components/Header';
import { HeroBatchSection } from './components/HeroBatchSection';
import { ProductCatalog } from './components/ProductCatalog';
import { ProductCustomizeModal } from './components/ProductCustomizeModal';
import { SellerAdminView } from './components/SellerAdminView';
import { WhatsappOrderModal } from './components/WhatsappOrderModal';
import {
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_STORE_SETTINGS,
  resolveAssetUrl,
} from './data/initialData';
import {
  CartItem,
  OrderRecord,
  OrderStatus,
  Product,
  StoreSettings,
  ThemePreset,
} from './types';
import { buildWhatsappMessage, formatRupiah } from './utils/formatters';

const STORAGE_KEYS = {
  PRODUCTS: 'moncheri_products_v1',
  ORDERS: 'moncheri_orders_v1',
  SETTINGS: 'moncheri_settings_v1',
  CART: 'moncheri_cart_v1',
  THEME: 'moncheri_theme_v1',
};

function loadArrayFromStorage<T>(key: string, fallback: T[]): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : fallback;
  } catch {
    return fallback;
  }
}

function loadSettingsFromStorage(): StoreSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!raw) return INITIAL_STORE_SETTINGS;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return INITIAL_STORE_SETTINGS;
    }
    return {
      ...INITIAL_STORE_SETTINGS,
      ...parsed,
      availableDates:
        Array.isArray(parsed.availableDates) && parsed.availableDates.length > 0
          ? parsed.availableDates
          : INITIAL_STORE_SETTINGS.availableDates,
    };
  } catch {
    return INITIAL_STORE_SETTINGS;
  }
}

function loadThemeFromStorage(): ThemePreset {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.THEME);
    if (!raw) return 'natural';
    const parsed = JSON.parse(raw);
    if (parsed === 'natural' || parsed === 'retro' || parsed === 'noir') {
      return parsed;
    }
    return 'natural';
  } catch {
    return 'natural';
  }
}

const THEME_OPTIONS: { id: ThemePreset; label: string }[] = [
  { id: 'natural', label: 'Hangat Natural' },
  { id: 'retro', label: 'Retro Minimalis' },
  { id: 'noir', label: 'Elegan Gelap & Emas' },
];

export default function App() {
  const [products, setProducts] = useState<Product[]>(() => {
    const loaded = loadArrayFromStorage<Product>(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS);
    if (loaded.length === 0) return INITIAL_PRODUCTS;
    return loaded.map((p) => ({
      ...p,
      image: resolveAssetUrl(p.image),
      variants: Array.isArray(p.variants) && p.variants.length > 0 ? p.variants : INITIAL_PRODUCTS[0].variants,
      addOns: Array.isArray(p.addOns) ? p.addOns : [],
    }));
  });
  const [settings, setSettings] = useState<StoreSettings>(() => loadSettingsFromStorage());
  const [orders, setOrders] = useState<OrderRecord[]>(() => {
    const stored = loadArrayFromStorage<OrderRecord>(STORAGE_KEYS.ORDERS, INITIAL_ORDERS);
    return stored
      .filter((o) => o && typeof o === 'object' && Array.isArray(o.items))
      .map((o) => {
        const normalizedItems = o.items.map((item) => ({
          ...item,
          image: resolveAssetUrl(item.image),
          selectedAddOns: Array.isArray(item.selectedAddOns) ? item.selectedAddOns : [],
        }));
        const normalizedOrder = { ...o, items: normalizedItems };
        return normalizedOrder.whatsappText
          ? normalizedOrder
          : { ...normalizedOrder, whatsappText: buildWhatsappMessage(normalizedOrder, INITIAL_STORE_SETTINGS) };
      });
  });
  const [cart, setCart] = useState<CartItem[]>(() => {
    const loaded = loadArrayFromStorage<CartItem>(STORAGE_KEYS.CART, []);
    return loaded
      .filter((item) => item && typeof item === 'object')
      .map((item) => ({
        ...item,
        image: resolveAssetUrl(item.image),
        selectedAddOns: Array.isArray(item.selectedAddOns) ? item.selectedAddOns : [],
      }));
  });
  const [theme, setTheme] = useState<ThemePreset>(() => loadThemeFromStorage());

  const [isSellerMode, setIsSellerMode] = useState(false);
  const [customizingProduct, setCustomizingProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [submittedOrder, setSubmittedOrder] = useState<OrderRecord | null>(null);
  const [toastMessage, setToastMessage] = useState<string>('');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    if (theme === 'noir') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, JSON.stringify(theme));
    } catch {
      // ignore storage quota errors
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
    } catch {
      // ignore
    }
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
    } catch {
      // ignore
    }
  }, [orders]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    } catch {
      // ignore
    }
  }, [settings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? '' : curr));
    }, 2600);
  };

  const handleNavigateBuyerSection = (sectionId: string) => {
    setIsSellerMode(false);
    setTimeout(() => {
      if (sectionId === 'top') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }
    }, 40);
  };

  const handleAddToCart = (newItem: CartItem) => {
    setCart((prev) => [...prev, newItem]);
    showToast(`${newItem.productName} ditambahkan ke keranjang.`);
  };

  const handleUpdateCartQty = (cartItemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.cartItemId === cartItemId
            ? { ...item, quantity: item.quantity + delta }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const handleRemoveCartItem = (cartItemId: string) => {
    setCart((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
  };

  const handleSubmitOrder = (newOrder: OrderRecord) => {
    setOrders((prev) => [newOrder, ...prev]);

    // Deduct remaining quota for items purchased
    setProducts((prev) =>
      prev.map((prod) => {
        const boughtQty = newOrder.items
          .filter((item) => item.productId === prod.id)
          .reduce((sum, item) => sum + item.quantity, 0);
        if (boughtQty <= 0) return prod;
        const nextQuota = Math.max(0, prod.remainingQuota - boughtQty);
        return {
          ...prod,
          remainingQuota: nextQuota,
          status: nextQuota === 0 ? 'Habis' : nextQuota <= 5 ? 'Sisa Kuota' : prod.status,
        };
      }),
    );

    setCart([]);
    setIsCartOpen(false);
    setSubmittedOrder(newOrder);
  };

  const handleSaveProduct = (saved: Product) => {
    setProducts((prev) => {
      const exists = prev.some((p) => p.id === saved.id);
      if (exists) {
        return prev.map((p) => (p.id === saved.id ? saved : p));
      }
      return [saved, ...prev];
    });
    showToast(`Produk "${saved.name}" berhasil disimpan.`);
  };

  const handleDeleteProduct = (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    showToast('Produk dihapus dari katalog.');
  };

  const handleQuickUpdateProduct = (
    productId: string,
    updates: Partial<Pick<Product, 'basePrice' | 'status' | 'remainingQuota'>>,
  ) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, ...updates } : p)),
    );
  };

  const handleUpdateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.orderId === orderId ? { ...o, status } : o)),
    );
  };

  const handleDeleteOrder = (orderId: string) => {
    setOrders((prev) => prev.filter((o) => o.orderId !== orderId));
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartEstimatedTotal = cart.reduce(
    (sum, item) =>
      sum +
      (item.unitPrice + item.selectedAddOns.reduce((a, b) => a + b.price, 0)) *
        item.quantity,
    0,
  );

  const featuredProduct =
    products.find((p) => p.isFeatured && p.status !== 'Habis') ??
    products.find((p) => p.status !== 'Habis') ??
    products[0];

  return (
    <div id="top" className="min-h-screen flex flex-col">
      <Header
        storeName={settings.storeName}
        cartCount={cartCount}
        onOpenCart={() => setIsCartOpen(true)}
        onNavigateBuyerSection={handleNavigateBuyerSection}
      />

      {/* Workspace Toolbar: Mode Switcher & Visual Style Switcher (outside Header per Top Bar Contract) */}
      <div
        className="border-b"
        style={{
          backgroundColor: 'var(--bg-muted)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-1.5" role="group" aria-label="Pilih mode tampilan">
            <button
              type="button"
              onClick={() => setIsSellerMode(false)}
              className="min-h-[36px] cursor-pointer whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors"
              style={{
                backgroundColor: !isSellerMode ? 'var(--bg-surface)' : 'transparent',
                color: !isSellerMode ? 'var(--text-primary)' : 'var(--text-secondary)',
              }}
            >
              Mode Pembeli
            </button>
            <button
              type="button"
              onClick={() => setIsSellerMode(true)}
              className="min-h-[36px] cursor-pointer whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors"
              style={{
                backgroundColor: isSellerMode ? 'var(--bg-surface)' : 'transparent',
                color: isSellerMode ? 'var(--text-primary)' : 'var(--text-secondary)',
              }}
            >
              Mode Penjual (Admin)
            </button>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto" role="group" aria-label="Pilih nuansa visual">
            <span className="mr-1 hidden text-xs sm:inline" style={{ color: 'var(--text-muted)' }}>
              Nuansa:
            </span>
            {THEME_OPTIONS.map((opt) => {
              const active = theme === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setTheme(opt.id)}
                  className="min-h-[34px] shrink-0 cursor-pointer whitespace-nowrap rounded-md border px-2.5 py-1 text-xs font-medium transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--bg-surface)' : 'transparent',
                    borderColor: active ? 'var(--border-strong)' : 'transparent',
                    color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                  }}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 pb-20 md:pb-8">
        {isSellerMode ? (
          <SellerAdminView
            products={products}
            orders={orders}
            settings={settings}
            onSaveProduct={handleSaveProduct}
            onDeleteProduct={handleDeleteProduct}
            onQuickUpdateProduct={handleQuickUpdateProduct}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onDeleteOrder={handleDeleteOrder}
            onUpdateSettings={(updated) => setSettings(updated)}
          />
        ) : (
          <>
            {featuredProduct && (
              <HeroBatchSection
                settings={settings}
                featuredImage={featuredProduct.image}
                featuredTitle={featuredProduct.name}
                onExploreCatalog={() => handleNavigateBuyerSection('katalog')}
                onOpenFeaturedProduct={() => setCustomizingProduct(featuredProduct)}
              />
            )}

            <ProductCatalog
              products={products}
              onSelectProduct={(prod) => setCustomizingProduct(prod)}
            />

            {/* Cara Pesan Section */}
            <section
              id="cara-pesan"
              className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14"
            >
              <div
                className="border p-6 sm:p-10"
                style={{
                  borderRadius: 'var(--card-radius)',
                  borderColor: 'var(--border-subtle)',
                  backgroundColor: 'var(--bg-surface)',
                }}
              >
                <div className="flex flex-col justify-between gap-2 border-b pb-5 sm:flex-row sm:items-end" style={{ borderColor: 'var(--border-subtle)' }}>
                  <h2
                    className="font-display text-3xl font-semibold tracking-tight"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    Cara Pemesanan Pre-Order
                  </h2>
                  <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                    Tiga langkah ringkas menuju meja Anda
                  </p>
                </div>
                <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-3">
                  <div>
                    <span
                      className="font-display block text-3xl italic font-medium"
                      style={{ color: 'var(--accent)' }}
                    >
                      01.
                    </span>
                    <p className="mt-2 text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                      Pilih &amp; Kustomisasi
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                      Pilih kue dari katalog, tentukan ukuran dan varian rasa, tambahkan lilin atau
                      kartu ucapan, lalu tulis catatan kue Anda.
                    </p>
                  </div>
                  <div>
                    <span
                      className="font-display block text-3xl italic font-medium"
                      style={{ color: 'var(--accent)' }}
                    >
                      02.
                    </span>
                    <p className="mt-2 text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                      Atur Jadwal &amp; Metode Kirim
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                      Buka keranjang untuk memilih tanggal pengiriman batch aktif, slot waktu, serta
                      opsi ambil sendiri atau kurir.
                    </p>
                  </div>
                  <div>
                    <span
                      className="font-display block text-3xl italic font-medium"
                      style={{ color: 'var(--accent)' }}
                    >
                      03.
                    </span>
                    <p className="mt-2 text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                      Konfirmasi via WhatsApp
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                      Klik kirim untuk membuat Order ID otomatis dan meneruskan ringkasan lengkap ke
                      WhatsApp admin {settings.storeName}.
                    </p>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}
      </main>

      {/* Footer */}
      <footer
        id="kontak"
        className="border-t"
        style={{
          borderColor: 'var(--border-subtle)',
          backgroundColor: 'var(--bg-surface)',
        }}
      >
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-4 px-4 py-10 text-sm sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <p className="font-display text-2xl font-semibold tracking-[0.04em]">
              {settings.storeName}
            </p>
            <p className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
              {settings.pickupAddress} · Area Kirim: {settings.deliveryArea}
            </p>
          </div>
          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
            <p>Pembayaran: {settings.bankInfo} &amp; QRIS</p>
            <p className="mt-1">
              &copy; {new Date().getFullYear()} {settings.storeName}. Seluruh kue dibuat segar sesuai batch.
            </p>
          </div>
        </div>
      </footer>

      {/* Mobile Compact Cart Bar (only when items exist, strictly <= 56px height) */}
      {!isSellerMode && cartCount > 0 && !isCartOpen && (
        <div className="fixed inset-x-0 bottom-3 z-40 px-4 md:hidden">
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="flex h-13 w-full cursor-pointer items-center justify-between rounded-xl px-4 text-sm font-semibold shadow-lg"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-text)',
            }}
          >
            <span className="flex items-center gap-2">
              <ShoppingBag className="h-4 w-4" />
              <span>Keranjang ({cartCount})</span>
            </span>
            <span className="tabular-nums">{formatRupiah(cartEstimatedTotal)}</span>
          </button>
        </div>
      )}

      {/* Subtle Add-to-Cart Toast */}
      {toastMessage && (
        <div
          role="status"
          className="fixed right-4 bottom-20 z-50 rounded-lg border px-4 py-2.5 text-xs font-semibold shadow-lg md:bottom-6"
          style={{
            backgroundColor: 'var(--text-primary)',
            borderColor: 'var(--border-strong)',
            color: 'var(--bg-canvas)',
          }}
        >
          {toastMessage}
        </div>
      )}

      {/* Modals & Drawers */}
      <ProductCustomizeModal
        product={customizingProduct}
        onClose={() => setCustomizingProduct(null)}
        onAddToCart={handleAddToCart}
      />

      <CartCheckoutDrawer
        isOpen={isCartOpen}
        items={cart}
        settings={settings}
        onClose={() => setIsCartOpen(false)}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onSubmitOrder={handleSubmitOrder}
      />

      <WhatsappOrderModal
        order={submittedOrder}
        settings={settings}
        onClose={() => setSubmittedOrder(null)}
      />
    </div>
  );
}
