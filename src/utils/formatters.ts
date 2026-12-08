import { OrderRecord, StoreSettings } from '../types';

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDateIndo(dateStr: string): string {
  if (!dateStr) return '-';
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(parsed);
}

export function formatShortDateIndo(dateStr: string): string {
  if (!dateStr) return '-';
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}

export function generateOrderId(): string {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `MC-${yy}${mm}-${randomDigits}`;
}

export function sanitizeWhatsappNumber(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith('8')) {
    return `62${digits}`;
  }
  return digits;
}

export function buildWhatsappMessage(order: OrderRecord, settings: StoreSettings): string {
  const itemBlocks = order.items
    .map((item, index) => {
      const addOnUnitTotal = item.selectedAddOns.reduce((sum, add) => sum + add.price, 0);
      const itemBaseSubtotal = item.unitPrice * item.quantity;
      const itemAddOnSubtotal = addOnUnitTotal * item.quantity;
      const itemTotal = itemBaseSubtotal + itemAddOnSubtotal;

      const addOnText =
        item.selectedAddOns.length > 0
          ? item.selectedAddOns
              .map((add) => `${add.name} (${formatRupiah(add.price)})`)
              .join(', ')
          : 'Tidak ada';

      const noteText = item.cakeNote.trim() ? item.cakeNote.trim() : '-';

      return [
        `${index + 1}. ${item.productName}`,
        `   • Varian: ${item.variantLabel}`,
        `   • Qty: ${item.quantity} x ${formatRupiah(item.unitPrice)} = ${formatRupiah(itemBaseSubtotal)}`,
        `   • Add-on: ${addOnText}${itemAddOnSubtotal > 0 ? ` (+${formatRupiah(itemAddOnSubtotal)})` : ''}`,
        `   • Subtotal Item: ${formatRupiah(itemTotal)}`,
        `   • Catatan Kue: ${noteText}`,
      ].join('\n');
    })
    .join('\n\n');

  const addressDisplay =
    order.fulfillmentMethod === 'Ambil Sendiri'
      ? `Ambil di Studio (${settings.pickupAddress})`
      : order.address || '-';

  const lines = [
    `*PESANAN PRE-ORDER ${settings.storeName.toUpperCase()}*`,
    `Order ID: ${order.orderId}`,
    `Batch: ${settings.batchName}`,
    '',
    `*JADWAL & PENGIRIMAN*`,
    `• Tanggal Kirim/Ambil: ${formatDateIndo(order.deliveryDate)}`,
    `• Slot Waktu: ${order.timeSlot}`,
    `• Metode Pemenuhan: ${order.fulfillmentMethod}`,
    `• Nama Pembeli: ${order.customerName}`,
    `• No. WhatsApp: ${order.customerWhatsapp}`,
    `• Alamat: ${addressDisplay}`,
    `• Patokan Lokasi: ${order.landmark.trim() || '-'}`,
    '',
    `*RINCIAN ITEM*`,
    itemBlocks,
    '',
    `*RINGKASAN BIAYA*`,
    `• Subtotal Kue: ${formatRupiah(order.itemsSubtotal)}`,
    `• Total Biaya Add-on: ${formatRupiah(order.addOnsTotal)}`,
    `• Ongkos Kirim / Layanan: ${order.shippingFee > 0 ? formatRupiah(order.shippingFee) : 'Rp 0 (Gratis / Ambil Sendiri)'}`,
    order.discountAmount > 0
      ? `• Diskon (${order.discountCode || 'Promo'}): -${formatRupiah(order.discountAmount)}`
      : null,
    `• *Total Estimasi Bayar: ${formatRupiah(order.grandTotal)}*`,
    '',
    `*PEMBAYARAN & CATATAN UMUM*`,
    `• Metode Bayar: ${order.paymentMethod}`,
    order.paymentMethod === 'Transfer Bank' ? `• Rekening Tujuan: ${settings.bankInfo}` : null,
    `• Catatan Umum: ${order.generalNote.trim() || '-'}`,
    '',
    `Mohon konfirmasi ketersediaan kuota dan total akhir pesanan ini. Terima kasih!`,
  ].filter((line): line is string => line !== null);

  return lines.join('\n');
}

export function buildWhatsappUrl(sellerPhone: string, messageText: string): string {
  const cleanPhone = sanitizeWhatsappNumber(sellerPhone);
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(messageText)}`;
}

export function calculateShippingFee(method: OrderRecord['fulfillmentMethod']): number {
  if (method === 'Ambil Sendiri') return 0;
  if (method === 'Kurir Instan') return 25000;
  return 45000;
}
