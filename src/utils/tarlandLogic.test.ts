import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWhatsAppOrderUrl,
  calculateTotalPrice,
  canAccessAdminSection,
  contactFormSchema,
  countActiveTourFilters,
  customTourSchema,
  extractCatalogDestinations,
  filterAndSortTours,
  formatAzn,
  getCatalogPriceBounds,
  newsletterSchema,
  ordersToCsv,
  slugifyAz,
  subscribersToCsv,
  whatsappOrderSchema,
} from './tarlandLogic';
import type { Tour, WhatsAppOrder } from '../types/tarland';

const sampleTours: Tour[] = [
  {
    id: 't1',
    slug: 'klassik-italiya',
    code: 'ATL-IT-724',
    categoryId: 'cat-xarici',
    title: { az: 'Klassik İtaliya: Roma, Florensiya və Venesiya', en: 'Classic Italy' },
    destination: { az: 'İtaliya', en: 'Italy' },
    country: 'İtaliya',
    summary: { az: '7 günlük mədəniyyət turu' },
    description: { az: 'Ətraflı' },
    price: 1250,
    originalPrice: 1490,
    durationDays: 7,
    durationNights: 6,
    hotelStars: 4,
    flightInfo: { az: 'Birbaşa AZAL uçuşu' },
    transferIncluded: true,
    visaSupport: true,
    azerbaijaniGuide: true,
    directFlight: true,
    groupSizeMax: 16,
    rating: 5.0,
    reviewsCount: 142,
    coverImage: '/img.jpg',
    gallery: [],
    itinerary: [],
    includes: [],
    excludes: [],
    departureDates: ['2026-05-15'],
    coordinates: { lat: 41.9, lng: 12.5, label: 'Roma' },
    featured: true,
    status: 'published',
    isDeleted: false,
  },
  {
    id: 't2',
    slug: 'shahdag-vip',
    code: 'ATL-AZ-102',
    categoryId: 'cat-daxili',
    title: { az: 'Qış Nağılı: Şahdağ & Qəbələ VIP' },
    destination: { az: 'Şahdağ, Azərbaycan' },
    country: 'Azərbaycan',
    summary: { az: '3 günlük qış istirahəti' },
    description: { az: 'Ətraflı' },
    price: 390,
    durationDays: 3,
    durationNights: 2,
    hotelStars: 5,
    flightInfo: { az: 'VIP Mercedes Sprinter transfer' },
    transferIncluded: true,
    visaSupport: false,
    azerbaijaniGuide: true,
    directFlight: false,
    groupSizeMax: 12,
    rating: 4.9,
    reviewsCount: 95,
    coverImage: '/img2.jpg',
    gallery: [],
    itinerary: [],
    includes: [],
    excludes: [],
    departureDates: ['2026-12-20'],
    coordinates: { lat: 41.3, lng: 48.1, label: 'Şahdağ' },
    featured: true,
    status: 'published',
    isDeleted: false,
  },
];

test('formatAzn formats prices with thousand separators and tabular currency symbol', () => {
  assert.equal(formatAzn(1250, 'nəfər'), '₼ 1,250 / nəfər');
  assert.equal(formatAzn(390), '₼ 390');
});

test('calculateTotalPrice multiplies unit price by bounded guests count', () => {
  assert.equal(calculateTotalPrice(1250, 2), 2500);
  assert.equal(calculateTotalPrice(1250, 0), 1250);
  assert.equal(calculateTotalPrice(500, 3), 1500);
});

test('buildWhatsAppOrderUrl encodes Azerbaijani template with all order fields', () => {
  const { message, url } = buildWhatsAppOrderUrl({
    whatsappNumber: '+994 50 200 11 90',
    template:
      'Salam MyTravel! {itemTitle} ({itemUrl}) | Qiymət: {price} | Tarix: {travelDate} | Nəfər: {guests} | Ad: {customerName} | Tel: {customerPhone} | Qeyd: {note}',
    itemTitle: 'Klassik İtaliya',
    itemUrl: 'https://mytravel.az/turlar/klassik-italiya',
    unitPrice: 1250,
    totalPrice: 2500,
    travelDate: '2026-06-10',
    guests: 2,
    customerName: 'Aynur Məmmədova',
    customerPhone: '+994501112233',
    note: 'Pəncərə kənarı yer',
  });

  assert.ok(url.startsWith('https://wa.me/994502001190?text='));
  assert.ok(message.includes('Klassik İtaliya'));
  assert.ok(message.includes('₼ 2,500'));
  assert.ok(message.includes('Aynur Məmmədova'));
});

test('whatsappOrderSchema validates valid orders and blocks honeypot spam', () => {
  const ok = whatsappOrderSchema.safeParse({
    customerName: 'Rəşad Əliyev',
    customerPhone: '+994 55 321 44 55',
    travelDate: '2026-07-01',
    guests: 2,
    note: 'Ailəvi səyahət',
    honeypot: '',
  });
  assert.equal(ok.success, true);

  const spam = whatsappOrderSchema.safeParse({
    customerName: 'Bot',
    customerPhone: '+994501234567',
    travelDate: '2026-07-01',
    guests: 1,
    honeypot: 'http://spam.example',
  });
  assert.equal(spam.success, false);
});

test('contactFormSchema and customTourSchema enforce Azerbaijani validation rules', () => {
  const invalidContact = contactFormSchema.safeParse({
    fullName: 'A',
    phone: '123',
    email: 'bad-email',
    subject: '',
    message: 'qısa',
    privacyAccepted: false,
  });
  assert.equal(invalidContact.success, false);

  const validCustom = customTourSchema.safeParse({
    fullName: 'Nigar Həsənova',
    phone: '+994 50 777 88 99',
    destination: 'İsveçrə və İtaliya',
    budget: '₼ 2,000 – ₼ 3,500',
    duration: '8–14 gün',
    guests: 2,
    message: 'Bal ayı üçün xüsusi otel seçimi',
  });
  assert.equal(validCustom.success, true);
});

test('filterAndSortTours filters by category, price, duration, and sorts correctly', () => {
  const filtered = filterAndSortTours(sampleTours, {
    search: '',
    categoryId: 'cat-xarici',
    minPrice: 200,
    maxPrice: 2000,
    durations: ['4-7'],
    hotelStars: [4],
    directFlightOnly: true,
    visaSupportOnly: true,
    azerbaijaniGuideOnly: false,
    transferIncludedOnly: false,
    sortBy: 'price_asc',
  });
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].id, 't1');

  const sortedAsc = filterAndSortTours(sampleTours, {
    search: '',
    categoryId: 'all',
    minPrice: 0,
    maxPrice: 5000,
    durations: [],
    hotelStars: [],
    directFlightOnly: false,
    visaSupportOnly: false,
    azerbaijaniGuideOnly: false,
    transferIncludedOnly: false,
    sortBy: 'price_asc',
  });
  assert.equal(sortedAsc[0].id, 't2');
});

test('canAccessAdminSection enforces Super Admin, Editor, and Manager RBAC permissions', () => {
  assert.equal(canAccessAdminSection('super_admin', 'settings'), true);
  assert.equal(canAccessAdminSection('editor', 'tours'), true);
  assert.equal(canAccessAdminSection('editor', 'settings'), false);
  assert.equal(canAccessAdminSection('manager', 'orders'), true);
  assert.equal(canAccessAdminSection('manager', 'posts'), false);
  assert.equal(canAccessAdminSection(null, 'dashboard'), false);
});

test('ordersToCsv escapes quotes and outputs valid CSV rows', () => {
  const mockOrder: WhatsAppOrder = {
    id: 'ord-1',
    itemType: 'tour',
    itemId: 't1',
    itemTitle: 'Klassik "İtaliya"',
    itemUrl: 'https://mytravel.az/turlar/klassik-italiya',
    unitPrice: 1250,
    totalPrice: 2500,
    travelDate: '2026-06-15',
    guests: 2,
    customerName: 'Elvin Quliyev',
    customerPhone: '+994502001190',
    status: 'yeni',
    whatsappUrl: 'https://wa.me/994502001190',
    createdAt: '2026-05-01T10:00:00Z',
  };
  const csv = ordersToCsv([mockOrder]);
  assert.ok(csv.includes('"Klassik ""İtaliya"""'));
  assert.equal(csv.split('\n').length, 2);
});

test('newsletterSchema validates emails, blocks honeypot spam, and subscribersToCsv formats export rows', () => {
  assert.equal(newsletterSchema.safeParse({ email: 'guest@mytravel.az' }).success, true);
  assert.equal(newsletterSchema.safeParse({ email: 'invalid-email' }).success, false);
  assert.equal(
    newsletterSchema.safeParse({ email: 'guest@mytravel.az', honeypot: 'bot' }).success,
    false
  );

  const csv = subscribersToCsv([
    { id: 'sub-1', email: 'guest@mytravel.az', locale: 'az', createdAt: '2026-06-01T10:00:00Z' },
  ]);
  assert.ok(csv.includes('"guest@mytravel.az"'));
  assert.equal(csv.split('\n').length, 2);
});

test('extractCatalogDestinations, getCatalogPriceBounds, and destination/price-range filtering work together', () => {
  const bounds = getCatalogPriceBounds(sampleTours);
  assert.deepEqual(bounds, { min: 350, max: 1250 });

  const destinations = extractCatalogDestinations(sampleTours, 'en', (raw, loc) =>
    loc === 'en' && raw === 'İtaliya' ? 'Italy' : loc === 'en' && raw === 'Azərbaycan' ? 'Azerbaijan' : raw
  );
  assert.equal(destinations.length, 2);
  assert.deepEqual(
    destinations.map((d) => ({ key: d.key, label: d.label, count: d.count })),
    [
      { key: 'Azərbaycan', label: 'Azerbaijan', count: 1 },
      { key: 'İtaliya', label: 'Italy', count: 1 },
    ]
  );

  const byDestination = filterAndSortTours(sampleTours, {
    search: '',
    categoryId: 'all',
    minPrice: 350,
    maxPrice: 1250,
    destinations: ['Azərbaycan'],
    durations: [],
    hotelStars: [],
    directFlightOnly: false,
    visaSupportOnly: false,
    azerbaijaniGuideOnly: false,
    transferIncludedOnly: false,
    sortBy: 'popular',
  });
  assert.equal(byDestination.length, 1);
  assert.equal(byDestination[0].id, 't2');

  const byPriceBand = filterAndSortTours(sampleTours, {
    search: '',
    categoryId: 'all',
    minPrice: 1000,
    maxPrice: 1500,
    destinations: [],
    durations: [],
    hotelStars: [],
    directFlightOnly: false,
    visaSupportOnly: false,
    azerbaijaniGuideOnly: false,
    transferIncludedOnly: false,
    sortBy: 'popular',
  });
  assert.equal(byPriceBand.length, 1);
  assert.equal(byPriceBand[0].id, 't1');

  assert.equal(
    countActiveTourFilters(
      {
        search: '',
        categoryId: 'cat-xarici',
        minPrice: 500,
        maxPrice: 1250,
        destinations: ['İtaliya'],
        durations: ['4-7'],
        hotelStars: [],
        directFlightOnly: false,
        visaSupportOnly: false,
        azerbaijaniGuideOnly: false,
        transferIncludedOnly: false,
        sortBy: 'popular',
      },
      bounds
    ),
    4
  );
});

test('slugifyAz transliterates Azerbaijani and Turkish characters cleanly', () => {
  assert.equal(slugifyAz('Şahdağ & Qəbələ: Qış Nağılı!'), 'sahdag-qebele-qis-nagili');
  assert.equal(slugifyAz('Ümumi Çıxış Ödənişi — 2026'), 'umumi-cixis-odenisi-2026');
  assert.equal(slugifyAz('  ---Bakı Turu---  '), 'baki-turu');
});
