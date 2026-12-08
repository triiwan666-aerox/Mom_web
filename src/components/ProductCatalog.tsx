import { Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Product, ProductCategory, SweetnessLevel } from '../types';
import { formatRupiah } from '../utils/formatters';
import { SafeProductImage } from './SafeProductImage';

interface ProductCatalogProps {
  products: Product[];
  onSelectProduct: (product: Product) => void;
}

const CATEGORIES: ('Semua' | ProductCategory)[] = [
  'Semua',
  'Cake',
  'Cookies',
  'Tasting Box',
  'Hampers',
];

const SWEETNESS_FILTERS: ('Semua' | SweetnessLevel)[] = [
  'Semua',
  'Less Sweet',
  'Manis Klasik',
];

export function ProductCatalog({ products, onSelectProduct }: ProductCatalogProps) {
  const [selectedCategory, setSelectedCategory] = useState<'Semua' | ProductCategory>('Semua');
  const [selectedSweetness, setSelectedSweetness] = useState<'Semua' | SweetnessLevel>('Semua');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return products.filter((product) => {
      const matchCategory = selectedCategory === 'Semua' || product.category === selectedCategory;
      const matchSweetness =
        selectedSweetness === 'Semua' || product.sweetness === selectedSweetness;
      const matchQuery =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query);
      return matchCategory && matchSweetness && matchQuery;
    });
  }, [products, selectedCategory, selectedSweetness, searchQuery]);

  return (
    <section
      id="katalog"
      className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12"
    >
      <div className="flex flex-col gap-5 border-b pb-6" style={{ borderColor: 'var(--border-subtle)' }}>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2
              className="font-display text-3xl font-semibold tracking-tight sm:text-4xl"
              style={{ color: 'var(--text-primary)' }}
            >
              Koleksi Kue Batch Ini
            </h2>
            <p className="mt-1.5 text-sm" style={{ color: 'var(--text-secondary)' }}>
              Pilih kue favorit Anda untuk mengatur ukuran, varian rasa, add-on, dan ucapan khusus.
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2"
              style={{ color: 'var(--text-muted)' }}
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama kue..."
              aria-label="Cari nama kue"
              className="min-h-[42px] w-full rounded-lg border py-2 pr-3 pl-9 text-sm outline-none transition-colors focus-visible:ring-2"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            />
          </div>
        </div>

        {/* Category & Sweetness Filter Bar */}
        <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
          <div
            role="tablist"
            aria-label="Filter kategori produk"
            className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0"
          >
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(category)}
                  className="min-h-[40px] shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold tracking-[0.02em] transition-colors sm:text-[13px]"
                  style={{
                    backgroundColor: active ? 'var(--accent)' : 'var(--bg-muted)',
                    color: active ? 'var(--accent-text)' : 'var(--text-secondary)',
                  }}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto">
            <span className="mr-1 shrink-0 text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
              Kemanisan:
            </span>
            {SWEETNESS_FILTERS.map((level) => {
              const active = selectedSweetness === level;
              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => setSelectedSweetness(level)}
                  className="min-h-[38px] shrink-0 cursor-pointer whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-surface)',
                    borderColor: active ? 'var(--accent)' : 'var(--border-subtle)',
                    color: active ? 'var(--accent)' : 'var(--text-secondary)',
                  }}
                >
                  {level === 'Semua' ? 'Semua Tingkat' : level}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div
          className="mt-8 border p-10 text-center"
          style={{
            borderRadius: 'var(--card-radius)',
            borderColor: 'var(--border-subtle)',
            backgroundColor: 'var(--bg-surface)',
          }}
        >
          <p className="font-display text-xl font-medium" style={{ color: 'var(--text-primary)' }}>
            Tidak ada kue yang sesuai filter
          </p>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
            Coba ubah kategori, tingkat kemanisan, atau kata kunci pencarian Anda.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('Semua');
              setSelectedSweetness('Semua');
              setSearchQuery('');
            }}
            className="mt-4 min-h-[40px] cursor-pointer rounded-lg border px-4 py-2 text-xs font-semibold"
            style={{
              borderColor: 'var(--border-strong)',
              color: 'var(--text-primary)',
            }}
          >
            Reset Filter
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {filteredProducts.map((product) => {
            const isSoldOut = product.status === 'Habis' || product.remainingQuota <= 0;
            const statusText = isSoldOut
              ? 'Habis'
              : product.status === 'Sisa Kuota'
                ? `Sisa ${product.remainingQuota} kuota`
                : 'Tersedia';

            const statusColors = isSoldOut
              ? { bg: 'var(--status-off-bg)', text: 'var(--status-off-text)' }
              : product.status === 'Sisa Kuota'
                ? { bg: 'var(--status-warn-bg)', text: 'var(--status-warn-text)' }
                : { bg: 'var(--status-ok-bg)', text: 'var(--status-ok-text)' };

            return (
              <article
                key={product.id}
                className="group flex flex-col overflow-hidden border transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_34px_-14px_rgba(26,20,16,0.14)]"
                style={{
                  borderRadius: 'var(--card-radius)',
                  borderColor: 'var(--border-subtle)',
                  backgroundColor: 'var(--bg-surface)',
                }}
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden">
                  <SafeProductImage
                    src={product.image}
                    alt={product.name}
                    title={product.name}
                    className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03] ${
                      isSoldOut ? 'opacity-65 grayscale-[30%]' : ''
                    }`}
                  />
                </div>

                <div className="flex flex-1 flex-col p-6">
                  {/* Zero-pill inline metadata */}
                  <div
                    className="flex items-center gap-2 text-xs font-medium tracking-[0.02em]"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    <span>{product.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{product.sweetness}</span>
                  </div>

                  <h3
                    className="font-display mt-1.5 text-[22px] font-semibold leading-snug tracking-tight"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {product.name}
                  </h3>

                  <p
                    className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {product.description}
                  </p>

                  <div
                    className="mt-5 flex items-baseline justify-between gap-3 border-t pt-4"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    <div>
                      <span className="block text-[11px]" style={{ color: 'var(--text-muted)' }}>
                        Harga mulai
                      </span>
                      <span
                        className="tabular-nums text-base font-bold tracking-tight"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {formatRupiah(product.basePrice)}
                      </span>
                    </div>

                    <span
                      className="shrink-0 whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-semibold"
                      style={{
                        backgroundColor: statusColors.bg,
                        color: statusColors.text,
                      }}
                    >
                      {statusText}
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={isSoldOut}
                    onClick={() => onSelectProduct(product)}
                    className="mt-4 min-h-[44px] w-full cursor-pointer whitespace-nowrap rounded-lg px-4 py-2.5 text-sm font-semibold tracking-[0.02em] transition-opacity disabled:cursor-not-allowed disabled:opacity-50"
                    style={{
                      backgroundColor: isSoldOut ? 'var(--bg-muted)' : 'var(--accent)',
                      color: isSoldOut ? 'var(--text-muted)' : 'var(--accent-text)',
                    }}
                  >
                    {isSoldOut ? 'Kuota Batch Habis' : 'Pilih & Kustomisasi'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
