import test from 'node:test';
import assert from 'node:assert/strict';
import type { Tour } from '../types/tarland';
import {
  buildCartWhatsAppUrl,
  computeCartPricing,
  DEFAULT_FEATURE_FLAGS,
  getTourAvailableSpots,
  mergeGuestCartItems,
  mergeGuestWishlistIds,
  normalizeFeatureFlags,
  toStripeMinorAmount,
} from './commerceLogic';
import { canAccessAdminSection } from './tarlandLogic';

const mockTours: Tour[] = [
  {
    id: 't-italy',
    slug: 'klassik-italiya',
    code: 'MT-IT-01',
    categoryId: 'cat-xarici',
    title: { az: 'Klassik İtaliya Turu', en: 'Classic Italy Tour' },
    destination: { az: 'Roma, İtaliya', en: 'Rome, Italy' },
    country: 'İtaliya',
    summary: { az: '7 günlük mədəniyyət səyahəti' },
    description: { az: 'Ətraflı' },
    price: 1200,
    durationDays: 7,
    durationNights: 6,
    hotelStars: 4,
    flightInfo: { az: 'AZAL birbaşa' },
    transferIncluded: true,
    visaSupport: true,
    azerbaijaniGuide: true,
    directFlight: true,
    groupSizeMax: 10,
    availableSpots: 4,
    rating: 4.9,
    reviewsCount: 80,
    coverImage: '/italy.jpg',
    gallery: [],
    itinerary: [],
    includes: [],
    excludes: [],
    departureDates: ['2026-07-10'],
    coordinates: { lat: 41.9, lng: 12.5, label: 'Roma' },
    featured: true,
    status: 'published',
    isDeleted: false,
  },
  {
    id: 't-dubai',
    slug: 'dubay-lux',
    code: 'MT-DXB-02',
    categoryId: 'cat-xarici',
    title: { az: 'Dubay Lüks İstirahət' },
    destination: { az: 'Dubay, BƏƏ' },
    country: 'BƏƏ',
    summary: { az: '5 günlük tur' },
    description: { az: 'Ətraflı' },
    price: 950,
    durationDays: 5,
    durationNights: 4,
    hotelStars: 5,
    flightInfo: { az: 'FlyDubai' },
    transferIncluded: true,
    visaSupport: false,
    azerbaijaniGuide: true,
    directFlight: true,
    groupSizeMax: 8,
    availableSpots: null,
    rating: 4.8,
    reviewsCount: 44,
    coverImage: '/dubai.jpg',
    gallery: [],
    itinerary: [],
    includes: [],
    excludes: [],
    departureDates: ['2026-08-05'],
    coordinates: { lat: 25.2, lng: 55.27, label: 'Dubay' },
    featured: false,
    status: 'published',
    isDeleted: false,
  },
];

test('DEFAULT_FEATURE_FLAGS and normalizeFeatureFlags default all commerce & loading features to ON (true)', () => {
  assert.deepEqual(DEFAULT_FEATURE_FLAGS, {
    cartEnabled: true,
    cardPaymentEnabled: true,
    wishlistEnabled: true,
    loadingScreenEnabled: true,
  });
  assert.deepEqual(normalizeFeatureFlags(null), DEFAULT_FEATURE_FLAGS);
  assert.deepEqual(
    normalizeFeatureFlags({
      cartEnabled: 'yes',
      wishlistEnabled: false,
      loadingScreenEnabled: false,
    }),
    {
      cartEnabled: true,
      cardPaymentEnabled: true,
      wishlistEnabled: false,
      loadingScreenEnabled: false,
    }
  );
});

test('getTourAvailableSpots uses availableSpots when set and falls back to groupSizeMax when null/undefined', () => {
  assert.equal(getTourAvailableSpots(mockTours[0]), 4);
  assert.equal(getTourAvailableSpots(mockTours[1]), 8);
  assert.equal(getTourAvailableSpots({ availableSpots: 0, groupSizeMax: 12 }), 0);
});

test('computeCartPricing validates capacity, ignores client prices, and calculates exact subtotals', () => {
  const result = computeCartPricing(
    [
      { tourId: 't-italy', travelDate: '2026-07-10', guests: 2, quantity: 1 },
      { tourId: 't-dubai', travelDate: '2026-08-05', guests: 3, quantity: 1 },
    ],
    mockTours,
    'AZN'
  );

  assert.equal(result.errors.length, 0);
  assert.equal(result.summary.items.length, 2);
  assert.equal(result.summary.subtotal, 1200 * 2 + 950 * 3);
  assert.equal(result.summary.totalGuests, 5);
  assert.equal(toStripeMinorAmount(result.summary.subtotal), 525000);

  const overCapacity = computeCartPricing(
    [{ tourId: 't-italy', travelDate: '2026-07-10', guests: 6, quantity: 1 }],
    mockTours
  );
  assert.equal(overCapacity.summary.items.length, 0);
  assert.equal(overCapacity.errors[0]?.code, 'OUT_OF_STOCK');
});

test('mergeGuestWishlistIds and mergeGuestCartItems deduplicate and respect max tour capacity', () => {
  assert.deepEqual(mergeGuestWishlistIds(['t-dubai', 't-italy'], ['t-italy']), [
    't-italy',
    't-dubai',
  ]);

  const mergedCart = mergeGuestCartItems(
    [
      { tourId: 't-italy', travelDate: '2026-07-10', guests: 3, quantity: 1 },
      { tourId: 't-dubai', travelDate: '2026-08-05', guests: 2, quantity: 1 },
    ],
    [{ id: 'acc-1', tourId: 't-italy', travelDate: '2026-07-10', guests: 3, quantity: 1 }],
    mockTours
  );

  const italyLine = mergedCart.find((i) => i.tourId === 't-italy');
  assert.ok(italyLine);
  // 3 + 3 seats merged must cap at tour.availableSpots = 4
  assert.equal(italyLine.guests * (italyLine.quantity || 1), 4);
  assert.equal(mergedCart.length, 2);
});

test('buildCartWhatsAppUrl URL-encodes multi-item cart details and target phone', () => {
  const { summary } = computeCartPricing(
    [
      { tourId: 't-italy', travelDate: '2026-07-10', guests: 2, quantity: 1 },
      { tourId: 't-dubai', travelDate: '2026-08-05', guests: 1, quantity: 1 },
    ],
    mockTours
  );
  const { message, url } = buildCartWhatsAppUrl({
    whatsappNumber: '+994 50 200 11 90',
    items: summary.items,
    customerName: 'Kamran Vəliyev',
    customerPhone: '+994503334455',
    note: 'Hava limanı transferi daxil',
    pageUrl: 'https://mytravel.az/turlar',
    locale: 'az',
  });

  assert.ok(url.startsWith('https://wa.me/994502001190?text='));
  assert.ok(message.includes('Klassik İtaliya Turu'));
  assert.ok(message.includes('Dubay Lüks İstirahət'));
  assert.ok(message.includes('3,350'));
  assert.ok(url.includes(encodeURIComponent('https://mytravel.az/turlar')));
});

test('canAccessAdminSection limits features & branding pages strictly to super_admin', () => {
  assert.equal(canAccessAdminSection('super_admin', 'features'), true);
  assert.equal(canAccessAdminSection('editor', 'features'), false);
  assert.equal(canAccessAdminSection('manager', 'features'), false);
  assert.equal(canAccessAdminSection(null, 'features'), false);

  assert.equal(canAccessAdminSection('super_admin', 'branding'), true);
  assert.equal(canAccessAdminSection('editor', 'branding'), false);
  assert.equal(canAccessAdminSection('manager', 'branding'), false);
});
