import { ArrowRight } from 'lucide-react';
import { StoreSettings } from '../types';
import { SafeProductImage } from './SafeProductImage';

interface HeroBatchSectionProps {
  settings: StoreSettings;
  featuredImage: string;
  featuredTitle: string;
  onExploreCatalog: () => void;
  onOpenFeaturedProduct: () => void;
}

export function HeroBatchSection({
  settings,
  featuredImage,
  featuredTitle,
  onExploreCatalog,
  onOpenFeaturedProduct,
}: HeroBatchSectionProps) {
  return (
    <section id="info-batch" className="mx-auto max-w-6xl px-4 pt-8 pb-10 sm:px-6 lg:px-8 lg:pt-12 lg:pb-14">
      {/* Split Hero Container */}
      <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="flex flex-col justify-center lg:col-span-6 lg:py-6">
          <div className="flex items-center gap-3">
            <span
              className="h-px w-7 shrink-0"
              style={{ backgroundColor: 'var(--gold-hairline)' }}
              aria-hidden="true"
            />
            <p
              className="text-[13px] font-semibold tracking-[0.04em]"
              style={{ color: 'var(--accent)' }}
            >
              {settings.batchName}
            </p>
          </div>
          <h1
            className="font-display text-balance mt-4 text-4xl font-semibold leading-[1.08] tracking-[-0.01em] sm:text-5xl lg:text-[54px]"
            style={{ color: 'var(--text-primary)' }}
          >
            Kue panggang segar, dibuat{' '}
            <span className="italic font-medium" style={{ color: 'var(--accent)' }}>
              terbatas
            </span>{' '}
            untuk akhir pekan Anda.
          </h1>
          <p
            className="mt-5 max-w-xl text-[15px] leading-[1.7] sm:text-base"
            style={{ color: 'var(--text-secondary)' }}
          >
            Setiap batch dipanggang pada hari pengiriman dengan mentega Prancis, cokelat couverture,
            dan kadar gula yang seimbang. Pesan sesuai jadwal slot agar kue tiba dalam kondisi
            terbaik.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onExploreCatalog}
              className="inline-flex min-h-[46px] cursor-pointer items-center gap-2.5 whitespace-nowrap rounded-lg px-6 py-3 text-sm font-semibold tracking-[0.02em] transition-opacity hover:opacity-95"
              style={{
                backgroundColor: 'var(--accent)',
                color: 'var(--accent-text)',
              }}
            >
              <span>Lihat Katalog Kue</span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </button>
            <button
              type="button"
              onClick={onOpenFeaturedProduct}
              className="inline-flex min-h-[46px] cursor-pointer items-center whitespace-nowrap rounded-lg border px-6 py-3 text-sm font-medium tracking-[0.01em] transition-colors"
              style={{
                borderColor: 'var(--border-strong)',
                color: 'var(--text-primary)',
                backgroundColor: 'var(--bg-surface)',
              }}
            >
              Pesan {featuredTitle}
            </button>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div
            className="relative h-full overflow-hidden border shadow-[0_18px_45px_-20px_rgba(26,20,16,0.18)]"
            style={{
              borderRadius: 'var(--card-radius)',
              borderColor: 'var(--border-subtle)',
              backgroundColor: 'var(--bg-surface)',
            }}
          >
            <SafeProductImage
              src={featuredImage}
              alt={`${featuredTitle} dari ${settings.storeName}`}
              title={featuredTitle}
              className="aspect-[4/3] w-full object-cover lg:h-full"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-6 text-white">
              <p className="text-xs font-medium tracking-[0.06em] text-white/80">
                Sorotan Batch Ini
              </p>
              <p className="font-display mt-1 text-2xl font-semibold tracking-tight">
                {featuredTitle}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Full-width 4-column Active Batch Info Strip */}
      <div
        className="mt-10 grid grid-cols-1 divide-y border sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x"
        style={{
          borderRadius: 'var(--card-radius)',
          borderColor: 'var(--border-subtle)',
          backgroundColor: 'var(--bg-surface)',
        }}
      >
        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            Jadwal Kirim Batch Aktif
          </p>
          <p className="font-display mt-1.5 text-lg font-semibold leading-snug" style={{ color: 'var(--text-primary)' }}>
            {settings.batchScheduleText}
          </p>
        </div>

        <div
          className="p-5 sm:p-6 sm:border-l lg:border-l-0"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            Batas Tutup Order
          </p>
          <p className="font-display mt-1.5 text-lg font-semibold leading-snug" style={{ color: 'var(--text-primary)' }}>
            {settings.cutoffText}
          </p>
        </div>

        <div
          className="p-5 sm:p-6 sm:border-t lg:border-t-0"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            Area Pengiriman
          </p>
          <p className="font-display mt-1.5 text-lg font-semibold leading-snug" style={{ color: 'var(--text-primary)' }}>
            {settings.deliveryArea}
          </p>
        </div>

        <div
          className="p-5 sm:p-6 sm:border-t sm:border-l lg:border-t-0 lg:border-l-0"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            Lokasi Ambil Sendiri
          </p>
          <p className="font-display mt-1.5 text-lg font-semibold leading-snug" style={{ color: 'var(--text-primary)' }}>
            {settings.pickupAddress}
          </p>
        </div>
      </div>
    </section>
  );
}
