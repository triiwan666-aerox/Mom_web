export type ProductCategory = 'Cake' | 'Cookies' | 'Tasting Box' | 'Hampers';

export type SweetnessLevel = 'Less Sweet' | 'Manis Klasik';

export type AvailabilityStatus = 'Tersedia' | 'Sisa Kuota' | 'Habis';

export type FulfillmentMethod = 'Ambil Sendiri' | 'Kurir Instan' | 'Pengiriman Khusus';

export type PaymentMethod = 'Transfer Bank' | 'QRIS';

export type OrderStatus =
  | 'Menunggu Pembayaran'
  | 'Terkonfirmasi'
  | 'Sedang Dibuat'
  | 'Siap Kirim/Diambil'
  | 'Selesai';

export type ThemePreset = 'natural' | 'retro' | 'noir';

export interface ProductVariant {
  id: string;
  label: string;
  priceDelta: number;
}

export interface AddOnOption {
  id: string;
  name: string;
  price: number;
}

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  sweetness: SweetnessLevel;
  basePrice: number;
  status: AvailabilityStatus;
  remainingQuota: number;
  description: string;
  image: string;
  variants: ProductVariant[];
  addOns: AddOnOption[];
  isFeatured?: boolean;
}

export interface CartItem {
  cartItemId: string;
  productId: string;
  productName: string;
  category: ProductCategory;
  image: string;
  variantId: string;
  variantLabel: string;
  unitPrice: number;
  quantity: number;
  selectedAddOns: AddOnOption[];
  cakeNote: string;
}

export interface CheckoutFormState {
  deliveryDate: string;
  timeSlot: string;
  fulfillmentMethod: FulfillmentMethod;
  customerName: string;
  customerWhatsapp: string;
  address: string;
  landmark: string;
  paymentMethod: PaymentMethod;
  promoCode: string;
  generalNote: string;
}

export interface OrderRecord {
  orderId: string;
  createdAt: string;
  deliveryDate: string;
  timeSlot: string;
  fulfillmentMethod: FulfillmentMethod;
  customerName: string;
  customerWhatsapp: string;
  address: string;
  landmark: string;
  paymentMethod: PaymentMethod;
  generalNote: string;
  items: CartItem[];
  itemsSubtotal: number;
  addOnsTotal: number;
  shippingFee: number;
  discountCode: string;
  discountAmount: number;
  grandTotal: number;
  status: OrderStatus;
  whatsappText: string;
}

export interface StoreSettings {
  storeName: string;
  batchName: string;
  batchScheduleText: string;
  cutoffText: string;
  deliveryArea: string;
  availableDates: string[];
  sellerWhatsapp: string;
  pickupAddress: string;
  bankInfo: string;
}
