import { Plus, Trash2, X } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { IMAGE_PRESETS, STANDARD_ADDONS } from '../data/initialData';
import {
  AvailabilityStatus,
  Product,
  ProductCategory,
  ProductVariant,
  SweetnessLevel,
} from '../types';

interface ProductFormModalProps {
  isOpen: boolean;
  editingProduct: Product | null;
  onClose: () => void;
  onSave: (product: Product) => void;
}

const CATEGORIES: ProductCategory[] = ['Cake', 'Cookies', 'Tasting Box', 'Hampers'];
const SWEETNESS_LEVELS: SweetnessLevel[] = ['Less Sweet', 'Manis Klasik'];
const STATUS_OPTIONS: AvailabilityStatus[] = ['Tersedia', 'Sisa Kuota', 'Habis'];

export function ProductFormModal({
  isOpen,
  editingProduct,
  onClose,
  onSave,
}: ProductFormModalProps) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<ProductCategory>('Cake');
  const [sweetness, setSweetness] = useState<SweetnessLevel>('Less Sweet');
  const [basePrice, setBasePrice] = useState<number>(200000);
  const [status, setStatus] = useState<AvailabilityStatus>('Tersedia');
  const [remainingQuota, setRemainingQuota] = useState<number>(10);
  const [description, setDescription] = useState('');
  const [image, setImage] = useState(IMAGE_PRESETS[0].url);
  const [variants, setVariants] = useState<ProductVariant[]>([
    { id: 'v-default', label: 'Whole 16cm — Original', priceDelta: 0 },
  ]);

  useEffect(() => {
    if (!isOpen) return;
    if (editingProduct) {
      setName(editingProduct.name);
      setCategory(editingProduct.category);
      setSweetness(editingProduct.sweetness);
      setBasePrice(editingProduct.basePrice);
      setStatus(editingProduct.status);
      setRemainingQuota(editingProduct.remainingQuota);
      setDescription(editingProduct.description);
      setImage(editingProduct.image);
      setVariants(editingProduct.variants);
    } else {
      setName('');
      setCategory('Cake');
      setSweetness('Less Sweet');
      setBasePrice(225000);
      setStatus('Tersedia');
      setRemainingQuota(10);
      setDescription('');
      setImage(IMAGE_PRESETS[0].url);
      setVariants([
        { id: `v-${Date.now()}-1`, label: 'Whole 16cm — Original', priceDelta: 0 },
      ]);
    }
  }, [isOpen, editingProduct]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleAddVariant = () => {
    setVariants((prev) => [
      ...prev,
      { id: `v-${Date.now()}`, label: 'Ukuran / Varian Baru', priceDelta: 50000 },
    ]);
  };

  const handleUpdateVariant = (index: number, field: 'label' | 'priceDelta', val: string) => {
    setVariants((prev) =>
      prev.map((v, i) => {
        if (i !== index) return v;
        if (field === 'label') return { ...v, label: val };
        return { ...v, priceDelta: Number(val) || 0 };
      }),
    );
  };

  const handleRemoveVariant = (index: number) => {
    if (variants.length <= 1) return;
    setVariants((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const cleanVariants = variants
      .filter((v) => v.label.trim().length > 0)
      .map((v) => ({ ...v, label: v.label.trim() }));

    const product: Product = {
      id: editingProduct ? editingProduct.id : `prod-${Date.now()}`,
      name: name.trim(),
      category,
      sweetness,
      basePrice: Math.max(0, Number(basePrice) || 0),
      status,
      remainingQuota: status === 'Habis' ? 0 : Math.max(0, Number(remainingQuota) || 0),
      description:
        description.trim() ||
        'Kue artisanal dipanggang segar sesuai pesanan batch pre-order.',
      image: image.trim() || IMAGE_PRESETS[0].url,
      variants:
        cleanVariants.length > 0
          ? cleanVariants
          : [{ id: 'v-std', label: 'Reguler', priceDelta: 0 }],
      addOns: editingProduct?.addOns ?? STANDARD_ADDONS,
      isFeatured: editingProduct?.isFeatured,
    };

    onSave(product);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-form-title"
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
          className="flex items-center justify-between border-b px-5 py-4"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <h3 id="product-form-title" className="font-display text-lg font-semibold">
            {editingProduct ? `Edit Kue: ${editingProduct.name}` : 'Tambah Kue Baru'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup form produk"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border"
            style={{
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)',
            }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form id="admin-product-form" onSubmit={handleSubmit} className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
          <div>
            <label htmlFor="prod-name" className="mb-1.5 block text-xs font-semibold">
              Nama Kue *
            </label>
            <input
              id="prod-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Classic Tiramisu Box"
              className="min-h-[42px] w-full rounded-lg border px-3 py-2 text-sm outline-none"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            />
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label htmlFor="prod-cat" className="mb-1.5 block text-xs font-semibold">
                Kategori
              </label>
              <select
                id="prod-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as ProductCategory)}
                className="min-h-[42px] w-full rounded-lg border px-3 py-2 text-sm outline-none"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="prod-sweet" className="mb-1.5 block text-xs font-semibold">
                Tingkat Kemanisan
              </label>
              <select
                id="prod-sweet"
                value={sweetness}
                onChange={(e) => setSweetness(e.target.value as SweetnessLevel)}
                className="min-h-[42px] w-full rounded-lg border px-3 py-2 text-sm outline-none"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              >
                {SWEETNESS_LEVELS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
            <div>
              <label htmlFor="prod-price" className="mb-1.5 block text-xs font-semibold">
                Harga Dasar (Rp)
              </label>
              <input
                id="prod-price"
                type="number"
                min={0}
                step={1000}
                required
                value={basePrice}
                onChange={(e) => setBasePrice(Number(e.target.value))}
                className="tabular-nums min-h-[42px] w-full rounded-lg border px-3 py-2 text-sm outline-none"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>

            <div>
              <label htmlFor="prod-status" className="mb-1.5 block text-xs font-semibold">
                Status Ketersediaan
              </label>
              <select
                id="prod-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as AvailabilityStatus)}
                className="min-h-[42px] w-full rounded-lg border px-3 py-2 text-sm outline-none"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              >
                {STATUS_OPTIONS.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="prod-quota" className="mb-1.5 block text-xs font-semibold">
                Sisa Kuota
              </label>
              <input
                id="prod-quota"
                type="number"
                min={0}
                value={remainingQuota}
                onChange={(e) => setRemainingQuota(Number(e.target.value))}
                className="tabular-nums min-h-[42px] w-full rounded-lg border px-3 py-2 text-sm outline-none"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>
          </div>

          <div>
            <label htmlFor="prod-desc" className="mb-1.5 block text-xs font-semibold">
              Deskripsi Singkat
            </label>
            <textarea
              id="prod-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ceritakan bahan utama, tekstur, dan rasa kue..."
              className="w-full rounded-lg border px-3 py-2 text-sm outline-none"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            />
          </div>

          <div>
            <label htmlFor="prod-image-preset" className="mb-1.5 block text-xs font-semibold">
              Foto Produk (Pilih Galeri Studio)
            </label>
            <select
              id="prod-image-preset"
              value={IMAGE_PRESETS.some((p) => p.url === image) ? image : 'custom'}
              onChange={(e) => {
                if (e.target.value !== 'custom') setImage(e.target.value);
              }}
              className="min-h-[42px] w-full rounded-lg border px-3 py-2 text-sm outline-none"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              {IMAGE_PRESETS.map((preset) => (
                <option key={preset.url} value={preset.url}>
                  {preset.label}
                </option>
              ))}
              <option value="custom">Gunakan URL Gambar Kustom</option>
            </select>
            <input
              type="text"
              value={image}
              onChange={(e) => setImage(e.target.value)}
              aria-label="URL gambar produk"
              placeholder="/src/assets/images/..."
              className="mt-2 min-h-[38px] w-full rounded-lg border px-3 py-1.5 text-xs outline-none"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-secondary)',
              }}
            />
          </div>

          {/* Variants */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold">Varian Ukuran / Rasa & Selisih Harga</span>
              <button
                type="button"
                onClick={handleAddVariant}
                className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold"
                style={{ color: 'var(--accent)' }}
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Tambah Varian</span>
              </button>
            </div>

            <div className="space-y-2">
              {variants.map((variant, idx) => (
                <div key={variant.id} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={variant.label}
                    onChange={(e) => handleUpdateVariant(idx, 'label', e.target.value)}
                    placeholder="Nama ukuran & rasa"
                    className="min-h-[40px] flex-1 rounded-lg border px-3 py-1.5 text-xs outline-none"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-primary)',
                    }}
                  />
                  <input
                    type="number"
                    step={5000}
                    value={variant.priceDelta}
                    onChange={(e) => handleUpdateVariant(idx, 'priceDelta', e.target.value)}
                    placeholder="+Harga"
                    aria-label="Selisih harga varian"
                    className="tabular-nums min-h-[40px] w-28 rounded-lg border px-2.5 py-1.5 text-xs outline-none"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-primary)',
                    }}
                  />
                  <button
                    type="button"
                    disabled={variants.length <= 1}
                    onClick={() => handleRemoveVariant(idx)}
                    aria-label="Hapus varian"
                    className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border disabled:opacity-35"
                    style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </form>

        <div
          className="flex justify-end gap-3 border-t px-5 py-4"
          style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-muted)' }}
        >
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] cursor-pointer rounded-lg border px-4 py-2 text-sm font-medium"
            style={{ borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}
          >
            Batal
          </button>
          <button
            type="submit"
            form="admin-product-form"
            className="min-h-[42px] cursor-pointer rounded-lg px-5 py-2 text-sm font-semibold"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
          >
            Simpan Kue
          </button>
        </div>
      </div>
    </div>
  );
}
