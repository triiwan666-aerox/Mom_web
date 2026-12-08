import { ShoppingBag } from 'lucide-react';

interface HeaderProps {
  storeName: string;
  cartCount: number;
  onOpenCart: () => void;
  onNavigateBuyerSection: (sectionId: string) => void;
}

export function Header({
  storeName,
  cartCount,
  onOpenCart,
  onNavigateBuyerSection,
}: HeaderProps) {
  return (
    <header
      className="sticky top-0 z-30 border-b backdrop-blur-md"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--bg-canvas) 90%, transparent)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onNavigateBuyerSection('top');
          }}
          className="font-display shrink-0 whitespace-nowrap text-2xl font-semibold tracking-[0.04em] sm:text-[28px] focus-visible:outline-2 focus-visible:outline-offset-4"
          style={{ color: 'var(--text-primary)' }}
        >
          {storeName}
        </a>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-7 text-[13px] font-medium tracking-[0.02em] md:flex"
          style={{ color: 'var(--text-secondary)' }}
        >
          <a
            href="#katalog"
            onClick={(e) => {
              e.preventDefault();
              onNavigateBuyerSection('katalog');
            }}
            className="shrink-0 whitespace-nowrap py-1 transition-colors hover:underline underline-offset-4"
          >
            Katalog
          </a>
          <a
            href="#info-batch"
            onClick={(e) => {
              e.preventDefault();
              onNavigateBuyerSection('info-batch');
            }}
            className="shrink-0 whitespace-nowrap py-1 transition-colors hover:underline underline-offset-4"
          >
            Info Batch
          </a>
          <a
            href="#cara-pesan"
            onClick={(e) => {
              e.preventDefault();
              onNavigateBuyerSection('cara-pesan');
            }}
            className="shrink-0 whitespace-nowrap py-1 transition-colors hover:underline underline-offset-4"
          >
            Cara Pesan
          </a>
          <a
            href="#kontak"
            onClick={(e) => {
              e.preventDefault();
              onNavigateBuyerSection('kontak');
            }}
            className="shrink-0 whitespace-nowrap py-1 transition-colors hover:underline underline-offset-4"
          >
            Kontak
          </a>
        </nav>

        {/* Zone 3: 1 Primary Action */}
        <div className="flex shrink-0 items-center">
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg px-4.5 py-2 text-[13px] font-semibold tracking-[0.02em] transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-text)',
            }}
          >
            <ShoppingBag className="h-4 w-4 shrink-0" />
            <span>Keranjang</span>
            <span className="tabular-nums">({cartCount})</span>
          </button>
        </div>
      </div>
    </header>
  );
}
