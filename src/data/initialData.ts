import imgBasqueCheesecake from '../assets/images/cake_basque_cheesecake_1796475212424.jpg';
import imgPistachioBerry from '../assets/images/cake_pistachio_berry_1796475211031.jpg';
import imgBrownButterCookies from '../assets/images/cookies_brown_butter_1796475212089.jpg';
import imgMatchaMacadamia from '../assets/images/cookies_matcha_macadamia_1796475212376.jpg';
import imgHampersSignature from '../assets/images/hampers_signature_gift_1796475213496.jpg';
import imgTastingBox from '../assets/images/tasting_box_petite_1796475212784.jpg';
import { AddOnOption, OrderRecord, Product, StoreSettings } from '../types';

const BUNDLED_IMAGE_MAP: Record<string, string> = {
  '/src/assets/images/cake_basque_cheesecake_1796475212424.jpg': imgBasqueCheesecake,
  '/src/assets/images/cake_pistachio_berry_1796475211031.jpg': imgPistachioBerry,
  '/src/assets/images/cookies_brown_butter_1796475212089.jpg': imgBrownButterCookies,
  '/src/assets/images/cookies_matcha_macadamia_1796475212376.jpg': imgMatchaMacadamia,
  '/src/assets/images/tasting_box_petite_1796475212784.jpg': imgTastingBox,
  '/src/assets/images/hampers_signature_gift_1796475213496.jpg': imgHampersSignature,
};

export function resolveAssetUrl(url: string): string {
  if (!url) return imgBasqueCheesecake;
  return BUNDLED_IMAGE_MAP[url] ?? url;
}

export const STANDARD_ADDONS: AddOnOption[] = [
  { id: 'addon-candle', name: 'Lilin Spiral Emas (Set 6 pcs)', price: 15000 },
  { id: 'addon-card', name: 'Kartu Ucapan Tulis Tangan', price: 10000 },
  { id: 'addon-hamper', name: 'Packaging Hampers & Pita Satin', price: 35000 },
];

export const IMAGE_PRESETS: { label: string; url: string }[] = [
  {
    label: 'Basque Burnt Cheesecake',
    url: imgBasqueCheesecake,
  },
  {
    label: 'Pistachio Berry Layer Cake',
    url: imgPistachioBerry,
  },
  {
    label: 'Brown Butter Choco Cookies',
    url: imgBrownButterCookies,
  },
  {
    label: 'Matcha Macadamia Cookies',
    url: imgMatchaMacadamia,
  },
  {
    label: 'Petite Pastry Tasting Box',
    url: imgTastingBox,
  },
  {
    label: 'Signature Bakery Hampers',
    url: imgHampersSignature,
  },
];

export const INITIAL_STORE_SETTINGS: StoreSettings = {
  storeName: 'MonCheri',
  batchName: 'Batch PO #14 · Edisi Akhir Pekan',
  batchScheduleText: '12 – 14 Desember 2026',
  cutoffText: 'Kamis, 10 Des 2026 · 20.00 WIB',
  deliveryArea: 'Jakarta, Depok, Tangerang, & Bekasi',
  availableDates: ['2026-12-12', '2026-12-13', '2026-12-14'],
  sellerWhatsapp: '6281234567890',
  pickupAddress: 'Jl. Kemang Raya No. 48, Jakarta Selatan',
  bankInfo: 'BCA 5280 9912 44 a.n. MonCheri Patisserie',
};

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-basque-cheesecake',
    name: 'Basque Burnt Cheesecake',
    category: 'Cake',
    sweetness: 'Less Sweet',
    basePrice: 245000,
    status: 'Sisa Kuota',
    remainingQuota: 6,
    description:
      'Kue keju panggang karamel dengan bagian tengah lembut lumer menggunakan krim keju Prancis dan ekstrak vanila Madagascar.',
    image: imgBasqueCheesecake,
    isFeatured: true,
    variants: [
      { id: 'v-basque-16-ori', label: 'Whole 16cm — Original Vanilla', priceDelta: 0 },
      { id: 'v-basque-16-earlgrey', label: 'Whole 16cm — Earl Grey Infusion', priceDelta: 25000 },
      { id: 'v-basque-20-ori', label: 'Whole 20cm — Original Vanilla', priceDelta: 120000 },
      { id: 'v-basque-20-dark', label: 'Whole 20cm — Dark Valrhona 70%', priceDelta: 150000 },
    ],
    addOns: STANDARD_ADDONS,
  },
  {
    id: 'prod-pistachio-berry',
    name: 'Pistachio & Berry Mascarpone Cake',
    category: 'Cake',
    sweetness: 'Less Sweet',
    basePrice: 315000,
    status: 'Tersedia',
    remainingQuota: 10,
    description:
      'Tiga lapis sponge pistachio panggang dengan krim mascarpone ringan, selai stroberi rumahan, dan taburan kacang pistachio sangrai.',
    image: imgPistachioBerry,
    variants: [
      { id: 'v-pist-16', label: 'Whole 16cm — Strawberry Compote', priceDelta: 0 },
      { id: 'v-pist-16-rose', label: 'Whole 16cm — Lychee Rose Cream', priceDelta: 20000 },
      { id: 'v-pist-20', label: 'Whole 20cm — Strawberry Compote', priceDelta: 135000 },
    ],
    addOns: STANDARD_ADDONS,
  },
  {
    id: 'prod-brown-butter-cookies',
    name: 'Sea Salt Brown Butter Cookies',
    category: 'Cookies',
    sweetness: 'Manis Klasik',
    basePrice: 135000,
    status: 'Tersedia',
    remainingQuota: 18,
    description:
      'Kukis tebal renyah di luar dan chewy di dalam dengan mentega kecokelatan (brown butter), dark chocolate chunk, dan taburan sea salt.',
    image: imgBrownButterCookies,
    variants: [
      { id: 'v-bbc-box6', label: 'Box isi 6 pcs — Dark Choco 64%', priceDelta: 0 },
      { id: 'v-bbc-box6-walnut', label: 'Box isi 6 pcs — Choco Walnut', priceDelta: 18000 },
      { id: 'v-bbc-box10', label: 'Box isi 10 pcs — Assorted Choco', priceDelta: 80000 },
    ],
    addOns: [
      STANDARD_ADDONS[1],
      STANDARD_ADDONS[2],
    ],
  },
  {
    id: 'prod-matcha-macadamia',
    name: 'Uji Matcha Macadamia Cookies',
    category: 'Cookies',
    sweetness: 'Less Sweet',
    basePrice: 148000,
    status: 'Sisa Kuota',
    remainingQuota: 4,
    description:
      'Perpaduan bubuk Uji matcha seremonial, white chocolate karamel, dan kacang macadamia panggang utuh yang gurih.',
    image: imgMatchaMacadamia,
    variants: [
      { id: 'v-mmc-box6', label: 'Box isi 6 pcs — Classic Uji Matcha', priceDelta: 0 },
      { id: 'v-mmc-box6-cream', label: 'Box isi 6 pcs — Cream Cheese Filling', priceDelta: 22000 },
      { id: 'v-mmc-box10', label: 'Box isi 10 pcs — Classic Uji Matcha', priceDelta: 88000 },
    ],
    addOns: [
      STANDARD_ADDONS[1],
      STANDARD_ADDONS[2],
    ],
  },
  {
    id: 'prod-tasting-box',
    name: 'MonCheri Petite Tasting Box',
    category: 'Tasting Box',
    sweetness: 'Less Sweet',
    basePrice: 185000,
    status: 'Tersedia',
    remainingQuota: 12,
    description:
      'Kotak kurasi berisi 6 potong kue signature (Valrhona Ganache, Classic Tiramisu, Lemon Meringue, Pistachio Berry, Speculoos, Mixed Berry).',
    image: imgTastingBox,
    variants: [
      { id: 'v-tb-classic', label: 'Set 6 Potong — Kurasi Signature', priceDelta: 0 },
      { id: 'v-tb-chocolate', label: 'Set 6 Potong — All Chocolate Edition', priceDelta: 15000 },
    ],
    addOns: STANDARD_ADDONS,
  },
  {
    id: 'prod-signature-hampers',
    name: 'Atelier Gift Hampers Box',
    category: 'Hampers',
    sweetness: 'Manis Klasik',
    basePrice: 365000,
    status: 'Tersedia',
    remainingQuota: 8,
    description:
      'Paket bingkisan siap kirim berisi 2 toples kukis artisanal (Oatmeal Cranberry & Choco Sea Salt), 1 Lemon Pound Loaf, pita satin, dan kartu ucapan.',
    image: imgHampersSignature,
    variants: [
      { id: 'v-hamp-std', label: 'Paket Reguler (2 Toples + 1 Loaf)', priceDelta: 0 },
      { id: 'v-hamp-deluxe', label: 'Paket Deluxe (+ Petite Tasting Box)', priceDelta: 165000 },
    ],
    addOns: [
      { id: 'addon-custom-wax', name: 'Segel Lilin Monogram Inisial', price: 20000 },
      STANDARD_ADDONS[0],
    ],
  },
];

export const INITIAL_ORDERS: OrderRecord[] = [
  {
    orderId: 'MC-2612-1041',
    createdAt: '2026-12-05T09:15:00.000Z',
    deliveryDate: '2026-12-12',
    timeSlot: 'Pagi (09.00 – 12.00)',
    fulfillmentMethod: 'Kurir Instan',
    customerName: 'Nadia Kusuma',
    customerWhatsapp: '081288991122',
    address: 'Jl. Senopati No. 18, Kebayoran Baru, Jakarta Selatan',
    landmark: 'Seberang apotek, pagar kayu coklat',
    paymentMethod: 'Transfer Bank',
    generalNote: 'Mohon dikemas rapi untuk acara arisan keluarga.',
    items: [
      {
        cartItemId: 'seed-1',
        productId: 'prod-basque-cheesecake',
        productName: 'Basque Burnt Cheesecake',
        category: 'Cake',
        image: imgBasqueCheesecake,
        variantId: 'v-basque-16-ori',
        variantLabel: 'Whole 16cm — Original Vanilla',
        unitPrice: 245000,
        quantity: 2,
        selectedAddOns: [STANDARD_ADDONS[0], STANDARD_ADDONS[1]],
        cakeNote: 'Tulisan di kartu: Selamat Ulang Tahun Mama',
      },
      {
        cartItemId: 'seed-2',
        productId: 'prod-tasting-box',
        productName: 'MonCheri Petite Tasting Box',
        category: 'Tasting Box',
        image: imgTastingBox,
        variantId: 'v-tb-classic',
        variantLabel: 'Set 6 Potong — Kurasi Signature',
        unitPrice: 185000,
        quantity: 1,
        selectedAddOns: [],
        cakeNote: '',
      },
    ],
    itemsSubtotal: 675000,
    addOnsTotal: 50000,
    shippingFee: 25000,
    discountCode: '',
    discountAmount: 0,
    grandTotal: 750000,
    status: 'Terkonfirmasi',
    whatsappText: '',
  },
  {
    orderId: 'MC-2612-1042',
    createdAt: '2026-12-05T10:40:00.000Z',
    deliveryDate: '2026-12-12',
    timeSlot: 'Siang (12.00 – 15.00)',
    fulfillmentMethod: 'Ambil Sendiri',
    customerName: 'Raka Pratama',
    customerWhatsapp: '081377445566',
    address: 'Ambil di Studio MonCheri',
    landmark: 'Ambil langsung jam 13.00',
    paymentMethod: 'QRIS',
    generalNote: 'Tanpa kantong plastik tambahan.',
    items: [
      {
        cartItemId: 'seed-3',
        productId: 'prod-basque-cheesecake',
        productName: 'Basque Burnt Cheesecake',
        category: 'Cake',
        image: imgBasqueCheesecake,
        variantId: 'v-basque-16-ori',
        variantLabel: 'Whole 16cm — Original Vanilla',
        unitPrice: 245000,
        quantity: 1,
        selectedAddOns: [],
        cakeNote: '',
      },
      {
        cartItemId: 'seed-4',
        productId: 'prod-brown-butter-cookies',
        productName: 'Sea Salt Brown Butter Cookies',
        category: 'Cookies',
        image: imgBrownButterCookies,
        variantId: 'v-bbc-box6',
        variantLabel: 'Box isi 6 pcs — Dark Choco 64%',
        unitPrice: 135000,
        quantity: 3,
        selectedAddOns: [STANDARD_ADDONS[1]],
        cakeNote: 'Pisah kartu per box',
      },
    ],
    itemsSubtotal: 650000,
    addOnsTotal: 30000,
    shippingFee: 0,
    discountCode: 'MONCHERI10',
    discountAmount: 68000,
    grandTotal: 612000,
    status: 'Sedang Dibuat',
    whatsappText: '',
  },
  {
    orderId: 'MC-2612-1043',
    createdAt: '2026-12-05T11:20:00.000Z',
    deliveryDate: '2026-12-13',
    timeSlot: 'Sore (15.00 – 18.00)',
    fulfillmentMethod: 'Pengiriman Khusus',
    customerName: 'Clara Wijaya',
    customerWhatsapp: '081190023344',
    address: 'Jl. Boulevard Barat Raya Blok C2 No. 9, Kelapa Gading, Jakarta Utara',
    landmark: 'Cluster Melati, titip satpam jika tidak ada orang',
    paymentMethod: 'Transfer Bank',
    generalNote: 'Kirim foto paket sebelum kurir berangkat ya kak.',
    items: [
      {
        cartItemId: 'seed-5',
        productId: 'prod-pistachio-berry',
        productName: 'Pistachio & Berry Mascarpone Cake',
        category: 'Cake',
        image: imgPistachioBerry,
        variantId: 'v-pist-20',
        variantLabel: 'Whole 20cm — Strawberry Compote',
        unitPrice: 450000,
        quantity: 1,
        selectedAddOns: [STANDARD_ADDONS[0], STANDARD_ADDONS[2]],
        cakeNote: 'Tulisan coklat: Happy Anniversary ke-5',
      },
      {
        cartItemId: 'seed-6',
        productId: 'prod-signature-hampers',
        productName: 'Atelier Gift Hampers Box',
        category: 'Hampers',
        image: imgHampersSignature,
        variantId: 'v-hamp-std',
        variantLabel: 'Paket Reguler (2 Toples + 1 Loaf)',
        unitPrice: 365000,
        quantity: 2,
        selectedAddOns: [],
        cakeNote: 'Dari Clara & Daniel',
      },
    ],
    itemsSubtotal: 1180000,
    addOnsTotal: 50000,
    shippingFee: 45000,
    discountCode: '',
    discountAmount: 0,
    grandTotal: 1275000,
    status: 'Menunggu Pembayaran',
    whatsappText: '',
  },
];
