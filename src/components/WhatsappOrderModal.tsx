import { Check, Copy, ExternalLink, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { OrderRecord, StoreSettings } from '../types';
import { buildWhatsappUrl } from '../utils/formatters';

interface WhatsappOrderModalProps {
  order: OrderRecord | null;
  settings: StoreSettings;
  onClose: () => void;
}

export function WhatsappOrderModal({ order, settings, onClose }: WhatsappOrderModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
  }, [order]);

  useEffect(() => {
    if (!order) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [order, onClose]);

  if (!order) return null;

  const waUrl = buildWhatsappUrl(settings.sellerWhatsapp, order.whatsappText);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(order.whatsappText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wa-modal-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border shadow-2xl"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
          color: 'var(--text-primary)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex items-start justify-between gap-4 border-b px-5 py-4"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div>
            <p className="text-xs font-semibold" style={{ color: 'var(--status-ok-text)' }}>
              Pesanan Tercatat · Menunggu Konfirmasi WhatsApp
            </p>
            <h3 id="wa-modal-title" className="font-display mt-0.5 text-xl font-semibold">
              Order {order.orderId}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pratinjau WhatsApp"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border"
            style={{
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)',
            }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          <p className="mb-3 text-sm" style={{ color: 'var(--text-secondary)' }}>
            Ringkasan pesanan Anda telah disimpan ke sistem. Klik tombol di bawah untuk mengirim
            pesan langsung ke WhatsApp {settings.storeName}, atau salin teks pesan terlebih dahulu.
          </p>

          <pre
            className="max-h-80 overflow-y-auto whitespace-pre-wrap rounded-xl border p-4 font-sans text-xs leading-relaxed"
            style={{
              backgroundColor: 'var(--bg-canvas)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            {order.whatsappText}
          </pre>
        </div>

        <div
          className="flex flex-col gap-2.5 border-t px-5 py-4 sm:flex-row"
          style={{
            borderColor: 'var(--border-subtle)',
            backgroundColor: 'var(--bg-muted)',
          }}
        >
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg border px-4 py-2.5 text-sm font-semibold transition-colors"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-strong)',
              color: 'var(--text-primary)',
            }}
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            <span>{copied ? 'Teks Pesan Tersalin' : 'Salin Teks Pesan'}</span>
          </button>

          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-4 py-2.5 text-sm font-semibold transition-opacity hover:opacity-95"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-text)',
            }}
          >
            <span>Buka WhatsApp Sekarang</span>
            <ExternalLink className="h-4 w-4 shrink-0" />
          </a>
        </div>
      </div>
    </div>
  );
}
