import { z } from 'zod';
import type {
  Locale,
  LocalizedText,
  NewsletterSub,
  OrderStatus,
  Tour,
  WhatsAppOrder,
} from '../types/tarland';

export function getLocalized(text: LocalizedText | undefined, locale: Locale): string {
  if (!text) return '';
  const localized = text[locale];
  if (localized && localized.trim().length > 0) return localized;
  return text.az || text.en || '';
}

export function formatAzn(amount: number, perPersonLabel?: string): string {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  const formatted = safe.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return perPersonLabel ? `₼ ${formatted} / ${perPersonLabel}` : `₼ ${formatted}`;
}

export function calculateTotalPrice(unitPrice: number, guests: number): number {
  const safeUnit = Number.isFinite(unitPrice) && unitPrice > 0 ? unitPrice : 0;
  const safeGuests = Math.max(1, Math.min(100, Math.floor(guests || 1)));
  return Math.round(safeUnit * safeGuests);
}

export interface WhatsAppMessageParams {
  whatsappNumber: string;
  template: string;
  itemTitle: string;
  itemUrl: string;
  unitPrice: number;
  totalPrice: number;
  travelDate: string;
  guests: number;
  customerName: string;
  customerPhone: string;
  note?: string;
}

export function buildWhatsAppOrderUrl(params: WhatsAppMessageParams): {
  message: string;
  url: string;
} {
  const cleanNumber = params.whatsappNumber.replace(/[^\d]/g, '') || '994502001190';
  const priceLine =
    params.unitPrice > 0
      ? `${formatAzn(params.unitPrice)} x ${params.guests} nəfər = ${formatAzn(params.totalPrice)}`
      : 'Sorğuya əsasən';

  const message = params.template
    .replace(/\{itemTitle\}/g, params.itemTitle.trim())
    .replace(/\{itemUrl\}/g, params.itemUrl.trim())
    .replace(/\{price\}/g, priceLine)
    .replace(/\{travelDate\}/g, params.travelDate || 'Dəqiqləşdiriləcək')
    .replace(/\{guests\}/g, String(params.guests))
    .replace(/\{customerName\}/g, params.customerName.trim())
    .replace(/\{customerPhone\}/g, params.customerPhone.trim())
    .replace(/\{note\}/g, params.note?.trim() || 'Yoxdur');

  const url = `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
  return { message, url };
}

export const whatsappOrderSchema = z.object({
  customerName: z.string().trim().min(2, 'Ad və soyad ən azı 2 simvol olmalıdır').max(120),
  customerPhone: z
    .string()
    .trim()
    .min(7, 'Düzgün telefon nömrəsi daxil edin')
    .max(40)
    .regex(/^[+\d\s()-]{7,40}$/, 'Telefon nömrəsi yalnız rəqəm və + ( ) - simvollarından ibarət olmalıdır'),
  travelDate: z.string().trim().min(1, 'Səyahət tarixini seçin').max(40),
  guests: z.coerce.number().int().min(1, 'Ən azı 1 nəfər seçilməlidir').max(100),
  note: z.string().trim().max(1000).optional().default(''),
  honeypot: z.string().max(0, 'Spam aşkarlandı').optional().default(''),
});

export const contactFormSchema = z.object({
  fullName: z.string().trim().min(2, 'Ad və soyadınızı daxil edin').max(120),
  phone: z
    .string()
    .trim()
    .min(7, 'Düzgün telefon nömrəsi daxil edin')
    .max(40)
    .regex(/^[+\d\s()-]{7,40}$/, 'Düzgün telefon formatı daxil edin'),
  email: z
    .string()
    .trim()
    .email('Düzgün e-poçt ünvanı daxil edin')
    .max(200)
    .or(z.literal(''))
    .optional()
    .default(''),
  subject: z.string().trim().min(2, 'Mövzu və ya xidmət seçin').max(200),
  message: z.string().trim().min(10, 'Mesajınız ən azı 10 simvol olmalıdır').max(2000),
  privacyAccepted: z.boolean().refine((v) => v === true, {
    message: 'Məxfilik siyasətini təsdiq etməlisiniz',
  }),
  honeypot: z.string().max(0, 'Spam aşkarlandı').optional().default(''),
});

export const tourInquirySchema = z.object({
  fullName: z.string().trim().min(2, 'Ad və soyadınızı daxil edin').max(120),
  phone: z
    .string()
    .trim()
    .min(7, 'Düzgün telefon nömrəsi daxil edin')
    .max(40)
    .regex(/^[+\d\s()-]{7,40}$/, 'Düzgün telefon formatı daxil edin'),
  tourSlug: z.string().trim().min(1, 'Tur seçin').max(160),
  travelDate: z.string().trim().min(1, 'Səyahət tarixini seçin').max(40),
  guests: z.coerce.number().int().min(1).max(100),
  message: z.string().trim().max(1000).optional().default(''),
  honeypot: z.string().max(0, 'Spam aşkarlandı').optional().default(''),
});

export const customTourSchema = z.object({
  fullName: z.string().trim().min(2, 'Ad və soyadınızı daxil edin').max(120),
  phone: z
    .string()
    .trim()
    .min(7, 'Düzgün telefon nömrəsi daxil edin')
    .max(40)
    .regex(/^[+\d\s()-]{7,40}$/, 'Düzgün telefon formatı daxil edin'),
  destination: z.string().trim().min(2, 'İstiqaməti daxil edin').max(160),
  budget: z.string().trim().min(1, 'Təxmini büdcəni seçin').max(80),
  duration: z.string().trim().min(1, 'Müddəti seçin').max(80),
  guests: z.coerce.number().int().min(1).max(100),
  message: z.string().trim().max(2000).optional().default(''),
  honeypot: z.string().max(0, 'Spam aşkarlandı').optional().default(''),
});

export const newsletterSchema = z.object({
  email: z.string().trim().email('Düzgün e-poçt ünvanı daxil edin').max(200),
  honeypot: z.string().max(0, 'Spam aşkarlandı').optional().default(''),
});

export interface TourFilterState {
  search: string;
  categoryId: string;
  maxPrice: number;
  minPrice: number;
  destinations?: string[];
  durations: Array<'1-3' | '4-7' | '8-14' | '15+'>;
  hotelStars: number[];
  directFlightOnly: boolean;
  visaSupportOnly: boolean;
  azerbaijaniGuideOnly: boolean;
  transferIncludedOnly: boolean;
  sortBy: 'popular' | 'price_asc' | 'price_desc' | 'rating' | 'duration';
}

export interface CatalogDestinationOption {
  key: string;
  label: string;
  count: number;
}

export function getTourDestinationKey(tour: Tour): string {
  const country = (tour.country || '').trim();
  if (country) return country;
  return getLocalized(tour.destination, 'az').trim();
}

export function getCatalogPriceBounds(tours: Tour[]): { min: number; max: number } {
  const published = tours.filter((t) => !t.isDeleted && t.status === 'published' && Number.isFinite(t.price));
  if (published.length === 0) {
    return { min: 200, max: 3500 };
  }
  let rawMin = Infinity;
  let rawMax = -Infinity;
  for (const tour of published) {
    if (tour.price < rawMin) rawMin = tour.price;
    if (tour.price > rawMax) rawMax = tour.price;
  }
  const min = Math.max(0, Math.floor(rawMin / 50) * 50);
  const max = Math.max(min + 100, Math.ceil(rawMax / 50) * 50);
  return { min, max };
}

export function extractCatalogDestinations(
  tours: Tour[],
  locale: Locale = 'az',
  translateLabel?: (raw: string, loc: Locale) => string
): CatalogDestinationOption[] {
  const map = new Map<string, { key: string; label: string; count: number }>();

  for (const tour of tours) {
    if (tour.isDeleted || tour.status !== 'published') continue;
    const key = getTourDestinationKey(tour);
    if (!key) continue;
    const norm = key.toLowerCase();
    const existing = map.get(norm);
    if (existing) {
      existing.count += 1;
    } else {
      const translatedCountry = translateLabel ? translateLabel(key, locale) : key;
      const fallbackLocalized = getLocalized(tour.destination, locale);
      const label =
        translatedCountry && translatedCountry !== key
          ? translatedCountry
          : !tour.country && fallbackLocalized
            ? fallbackLocalized
            : translatedCountry || key;
      map.set(norm, { key, label, count: 1 });
    }
  }

  return Array.from(map.values()).sort((a, b) => a.label.localeCompare(b.label, locale));
}

export function countActiveTourFilters(
  filters: TourFilterState,
  bounds: { min: number; max: number }
): number {
  let count = 0;
  if (filters.search.trim().length > 0) count += 1;
  if (filters.categoryId && filters.categoryId !== 'all') count += 1;
  if (filters.minPrice > bounds.min || filters.maxPrice < bounds.max) count += 1;
  if (filters.destinations && filters.destinations.length > 0) count += filters.destinations.length;
  count += filters.durations.length;
  count += filters.hotelStars.length;
  if (filters.directFlightOnly) count += 1;
  if (filters.visaSupportOnly) count += 1;
  if (filters.azerbaijaniGuideOnly) count += 1;
  if (filters.transferIncludedOnly) count += 1;
  return count;
}

export function filterAndSortTours(
  tours: Tour[],
  filters: TourFilterState,
  locale: Locale = 'az'
): Tour[] {
  const q = filters.search.trim().toLowerCase();
  const minBound = Math.min(filters.minPrice, filters.maxPrice);
  const maxBound = Math.max(filters.minPrice, filters.maxPrice);
  const selectedDestinations = (filters.destinations ?? []).map((d) => d.trim().toLowerCase()).filter(Boolean);

  const filtered = tours.filter((tour) => {
    if (tour.isDeleted || tour.status !== 'published') return false;
    if (filters.categoryId && filters.categoryId !== 'all' && tour.categoryId !== filters.categoryId) {
      return false;
    }
    if (tour.price < minBound || tour.price > maxBound) return false;

    if (selectedDestinations.length > 0) {
      const destKey = getTourDestinationKey(tour).toLowerCase();
      if (!selectedDestinations.includes(destKey)) return false;
    }

    if (filters.durations.length > 0) {
      const matchesDuration = filters.durations.some((range) => {
        if (range === '1-3') return tour.durationDays >= 1 && tour.durationDays <= 3;
        if (range === '4-7') return tour.durationDays >= 4 && tour.durationDays <= 7;
        if (range === '8-14') return tour.durationDays >= 8 && tour.durationDays <= 14;
        return tour.durationDays >= 15;
      });
      if (!matchesDuration) return false;
    }

    if (filters.hotelStars.length > 0 && !filters.hotelStars.includes(tour.hotelStars)) {
      return false;
    }
    if (filters.directFlightOnly && !tour.directFlight) return false;
    if (filters.visaSupportOnly && !tour.visaSupport) return false;
    if (filters.azerbaijaniGuideOnly && !tour.azerbaijaniGuide) return false;
    if (filters.transferIncludedOnly && !tour.transferIncluded) return false;

    if (q) {
      const hay = [
        getLocalized(tour.title, locale),
        getLocalized(tour.destination, locale),
        tour.country,
        tour.code,
        getLocalized(tour.summary, locale),
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }

    return true;
  });

  const sorted = [...filtered];
  switch (filters.sortBy) {
    case 'price_asc':
      sorted.sort((a, b) => a.price - b.price);
      break;
    case 'price_desc':
      sorted.sort((a, b) => b.price - a.price);
      break;
    case 'rating':
      sorted.sort((a, b) => b.rating - a.rating || b.reviewsCount - a.reviewsCount);
      break;
    case 'duration':
      sorted.sort((a, b) => a.durationDays - b.durationDays);
      break;
    case 'popular':
    default:
      sorted.sort(
        (a, b) =>
          Number(b.featured) - Number(a.featured) ||
          b.reviewsCount - a.reviewsCount ||
          b.rating - a.rating
      );
      break;
  }
  return sorted;
}

export function ordersToCsv(orders: WhatsAppOrder[]): string {
  const headers = [
    'ID',
    'Tarix',
    'Müştəri',
    'Telefon',
    'Məhsul',
    'Növ',
    'Səyahət Tarixi',
    'Nəfər',
    'Cəmi (AZN)',
    'Status',
    'Qeyd',
  ];

  const escapeCell = (val: string | number | undefined) => {
    const str = String(val ?? '').replace(/"/g, '""');
    return `"${str}"`;
  };

  const rows = orders.map((o) =>
    [
      o.id,
      o.createdAt,
      o.customerName,
      o.customerPhone,
      o.itemTitle,
      o.itemType,
      o.travelDate,
      o.guests,
      o.totalPrice,
      o.status,
      o.note || '',
    ]
      .map(escapeCell)
      .join(',')
  );

  return [headers.map(escapeCell).join(','), ...rows].join('\n');
}

export function subscribersToCsv(subscribers: NewsletterSub[]): string {
  const headers = ['ID', 'E-poçt', 'Dil', 'Abunə Tarixi'];
  const escapeCell = (val: unknown): string => {
    const str = String(val ?? '').replace(/"/g, '""');
    return `"${str}"`;
  };
  const rows = subscribers.map((sub) =>
    [sub.id, sub.email, sub.locale, sub.createdAt].map(escapeCell).join(',')
  );
  return [headers.map(escapeCell).join(','), ...rows].join('\n');
}

export function canAccessAdminSection(
  role: 'super_admin' | 'editor' | 'manager' | null,
  section: string
): boolean {
  if (!role) return false;
  if (role === 'super_admin') return true;
  if (role === 'editor') {
    return (
      section !== 'users' &&
      section !== 'settings' &&
      section !== 'features' &&
      section !== 'branding'
    );
  }
  // manager: dashboard + inbox (orders, inquiries) + read-only catalog overview
  return ['dashboard', 'orders', 'inquiries', 'tours', 'packages'].includes(section);
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  yeni: 'Yeni',
  elaqe_saxlanildi: 'Əlaqə saxlanıldı',
  tesdiqlendi: 'Təsdiqləndi',
  legv_edildi: 'Ləğv edildi',
};

export function createSafeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

export function slugifyAz(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/ə/g, 'e')
    .replace(/ğ/g, 'g')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ü/g, 'u')
    .replace(/ç/g, 'c')
    .replace(/ş/g, 's')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}
