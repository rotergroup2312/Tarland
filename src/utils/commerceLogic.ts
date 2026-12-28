import { z } from 'zod';
import type {
  CartItem,
  CartSummary,
  FeatureFlagKey,
  FeatureFlags,
  Locale,
  RawCartItemInput,
  Tour,
} from '../types/tarland';
import { createSafeId, formatAzn, getLocalized } from './tarlandLogic';

export const DEFAULT_FEATURE_FLAGS: FeatureFlags = {
  cartEnabled: true,
  cardPaymentEnabled: true,
  wishlistEnabled: true,
  loadingScreenEnabled: true,
};

export const FEATURE_FLAG_KEYS: FeatureFlagKey[] = [
  'cartEnabled',
  'cardPaymentEnabled',
  'wishlistEnabled',
  'loadingScreenEnabled',
];

export const featureFlagsPatchSchema = z.object({
  cartEnabled: z.boolean().optional(),
  cardPaymentEnabled: z.boolean().optional(),
  wishlistEnabled: z.boolean().optional(),
  loadingScreenEnabled: z.boolean().optional(),
});

export function normalizeFeatureFlags(raw: unknown): FeatureFlags {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_FEATURE_FLAGS };
  }
  const obj = raw as Record<string, unknown>;
  return {
    cartEnabled:
      typeof obj.cartEnabled === 'boolean' ? obj.cartEnabled : DEFAULT_FEATURE_FLAGS.cartEnabled,
    cardPaymentEnabled:
      typeof obj.cardPaymentEnabled === 'boolean'
        ? obj.cardPaymentEnabled
        : DEFAULT_FEATURE_FLAGS.cardPaymentEnabled,
    wishlistEnabled:
      typeof obj.wishlistEnabled === 'boolean'
        ? obj.wishlistEnabled
        : DEFAULT_FEATURE_FLAGS.wishlistEnabled,
    loadingScreenEnabled:
      typeof obj.loadingScreenEnabled === 'boolean'
        ? obj.loadingScreenEnabled
        : DEFAULT_FEATURE_FLAGS.loadingScreenEnabled,
  };
}

export function getTourAvailableSpots(tour: Pick<Tour, 'availableSpots' | 'groupSizeMax'>): number {
  if (typeof tour.availableSpots === 'number' && Number.isFinite(tour.availableSpots)) {
    return Math.max(0, Math.floor(tour.availableSpots));
  }
  return Math.max(1, Math.floor(tour.groupSizeMax || 1));
}

export function toStripeMinorAmount(amount: number): number {
  if (!Number.isFinite(amount) || amount <= 0) return 0;
  return Math.round(amount * 100);
}

export interface CartValidationError {
  tourId: string;
  code: 'TOUR_NOT_FOUND' | 'OUT_OF_STOCK' | 'INVALID_GUESTS';
  message: string;
}

export function computeCartPricing(
  rawItems: RawCartItemInput[],
  tours: Tour[],
  currency = 'AZN'
): { summary: CartSummary; errors: CartValidationError[] } {
  const tourMap = new Map<string, Tour>();
  for (const tour of tours) {
    if (!tour.isDeleted && tour.status === 'published') {
      tourMap.set(tour.id, tour);
    }
  }

  const items: CartItem[] = [];
  const errors: CartValidationError[] = [];

  for (const raw of rawItems) {
    const tour = tourMap.get(raw.tourId);
    if (!tour) {
      errors.push({
        tourId: raw.tourId,
        code: 'TOUR_NOT_FOUND',
        message: 'Seçilən tur artıq mövcud deyil.',
      });
      continue;
    }

    const maxSpots = getTourAvailableSpots(tour);
    const guests = Math.max(1, Math.floor(Number(raw.guests) || 1));
    const quantity = Math.max(1, Math.floor(Number(raw.quantity) || 1));
    const requestedSeats = guests * quantity;

    if (maxSpots <= 0 || requestedSeats > maxSpots) {
      errors.push({
        tourId: tour.id,
        code: 'OUT_OF_STOCK',
        message: `"${tour.title.az}" turu üçün maksimum mövcud yer: ${maxSpots}.`,
      });
      continue;
    }

    const unitPrice = Number.isFinite(tour.price) && tour.price > 0 ? Math.round(tour.price * 100) / 100 : 0;
    const lineTotal = Math.round(unitPrice * requestedSeats * 100) / 100;

    items.push({
      id: raw.id || createSafeId('ci'),
      tourId: tour.id,
      slug: tour.slug,
      code: tour.code,
      title: tour.title,
      destination: tour.destination,
      coverImage: tour.coverImage,
      unitPrice,
      travelDate: raw.travelDate?.trim() || tour.departureDates[0] || '',
      guests,
      quantity,
      maxSpots,
      lineTotal,
    });
  }

  const subtotal = Math.round(items.reduce((sum, item) => sum + item.lineTotal, 0) * 100) / 100;
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalGuests = items.reduce((sum, item) => sum + item.guests * item.quantity, 0);

  return {
    summary: {
      items,
      itemCount,
      totalGuests,
      subtotal,
      currency,
    },
    errors,
  };
}

export function mergeGuestWishlistIds(guestIds: string[], accountIds: string[]): string[] {
  const seen = new Set<string>();
  const merged: string[] = [];
  for (const id of [...accountIds, ...guestIds]) {
    const clean = String(id || '').trim();
    if (!clean || seen.has(clean)) continue;
    seen.add(clean);
    merged.push(clean);
  }
  return merged;
}

export function mergeGuestCartItems(
  guestItems: RawCartItemInput[],
  accountItems: RawCartItemInput[],
  tours: Tour[]
): RawCartItemInput[] {
  const tourMap = new Map<string, Tour>();
  for (const t of tours) {
    if (!t.isDeleted && t.status === 'published') {
      tourMap.set(t.id, t);
    }
  }

  const combined = new Map<string, RawCartItemInput>();
  for (const src of [...accountItems, ...guestItems]) {
    const tour = tourMap.get(src.tourId);
    if (!tour) continue;
    const travelDate = (src.travelDate || tour.departureDates[0] || '').trim();
    const key = `${src.tourId}::${travelDate}`;
    const maxSpots = getTourAvailableSpots(tour);
    if (maxSpots <= 0) continue;

    const existing = combined.get(key);
    const addGuests = Math.max(1, Math.floor(Number(src.guests) || 1));
    const addQty = Math.max(1, Math.floor(Number(src.quantity) || 1));

    if (!existing) {
      const cappedGuests = Math.min(maxSpots, addGuests);
      const maxQty = Math.max(1, Math.floor(maxSpots / cappedGuests));
      combined.set(key, {
        id: src.id || createSafeId('ci'),
        tourId: src.tourId,
        travelDate,
        guests: cappedGuests,
        quantity: Math.min(maxQty, addQty),
      });
    } else {
      const nextSeats = Math.min(
        maxSpots,
        existing.guests * (existing.quantity || 1) + addGuests * addQty
      );
      existing.guests = nextSeats;
      existing.quantity = 1;
    }
  }

  return Array.from(combined.values());
}

export function buildCartWhatsAppUrl(params: {
  whatsappNumber: string;
  template?: string;
  items: CartItem[];
  customerName: string;
  customerPhone: string;
  note?: string;
  pageUrl: string;
  locale?: Locale;
}): { message: string; url: string } {
  const locale = params.locale || 'az';
  const cleanNumber = params.whatsappNumber.replace(/[^\d]/g, '') || '994502001190';
  const totalAmount = params.items.reduce((sum, i) => sum + i.lineTotal, 0);
  const totalGuests = params.items.reduce((sum, i) => sum + i.guests * i.quantity, 0);

  if (params.items.length === 1 && params.template) {
    const only = params.items[0];
    const title = getLocalized(only.title, locale);
    const dest = getLocalized(only.destination, locale);
    const message = params.template
      .replace(/\{itemTitle\}/g, `${title} (${dest})`)
      .replace(/\{itemUrl\}/g, params.pageUrl)
      .replace(/\{price\}/g, `${formatAzn(only.unitPrice)} x ${only.guests * only.quantity} = ${formatAzn(only.lineTotal)}`)
      .replace(/\{travelDate\}/g, only.travelDate || '-')
      .replace(/\{guests\}/g, String(only.guests * only.quantity))
      .replace(/\{customerName\}/g, params.customerName.trim() || '-')
      .replace(/\{customerPhone\}/g, params.customerPhone.trim() || '-')
      .replace(/\{note\}/g, params.note?.trim() || 'Yoxdur');
    return {
      message,
      url: `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`,
    };
  }

  const lines = params.items.map((item, idx) => {
    const title = getLocalized(item.title, locale);
    const dest = getLocalized(item.destination, locale);
    const seats = item.guests * item.quantity;
    return `${idx + 1}. ${title} (${dest}) — ${item.travelDate || '-'} · ${seats} nəfər · ${formatAzn(item.lineTotal)}`;
  });

  const message = [
    'Salam! Tarland Travel üzərindən sifariş vermək istəyirəm:',
    ...lines,
    `Cəmi sərnişin: ${totalGuests}`,
    `Ümumi məbləğ: ${formatAzn(totalAmount)}`,
    `Ad Soyad: ${params.customerName.trim() || '-'}`,
    `Telefon: ${params.customerPhone.trim() || '-'}`,
    `Qeyd: ${params.note?.trim() || 'Yoxdur'}`,
    `Səhifə: ${params.pageUrl}`,
  ].join('\n');

  return {
    message,
    url: `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`,
  };
}

export const customerRegisterSchema = z.object({
  fullName: z.string().trim().min(2, 'Ad və soyad ən azı 2 simvol olmalıdır').max(120),
  email: z.string().trim().email('Düzgün e-poçt ünvanı daxil edin').max(191),
  phone: z
    .string()
    .trim()
    .max(40)
    .optional()
    .or(z.literal('')),
  password: z.string().min(6, 'Şifrə ən azı 6 simvol olmalıdır').max(128),
});

export const customerLoginSchema = z.object({
  email: z.string().trim().email('Düzgün e-poçt ünvanı daxil edin').max(191),
  password: z.string().min(6, 'Şifrə ən azı 6 simvol olmalıdır').max(128),
});

export const cartItemInputSchema = z.object({
  tourId: z.string().trim().min(1).max(64),
  travelDate: z.string().trim().min(1, 'Səyahət tarixini seçin').max(40),
  guests: z.coerce.number().int().min(1).max(50),
  quantity: z.coerce.number().int().min(1).max(20).optional().default(1),
});

export const checkoutRequestSchema = z.object({
  mode: z.enum(['cart', 'direct']).default('cart'),
  customerName: z.string().trim().min(2, 'Ad və soyad daxil edin').max(160),
  customerEmail: z.string().trim().email('Düzgün e-poçt ünvanı daxil edin').max(191),
  customerPhone: z
    .string()
    .trim()
    .min(7, 'Düzgün telefon nömrəsi daxil edin')
    .max(40)
    .regex(/^[+\d\s()-]{7,40}$/, 'Telefon formatı düzgün deyil'),
  note: z.string().trim().max(1000).optional().default(''),
  directItem: cartItemInputSchema.optional(),
  guestItems: z.array(cartItemInputSchema).max(25).optional(),
});
