export type Locale = 'az' | 'en' | 'ru' | 'tr';

export interface LocalizedText {
  az: string;
  en?: string;
  ru?: string;
  tr?: string;
}

export type PublishStatus = 'published' | 'draft' | 'scheduled';
export type OrderStatus = 'yeni' | 'elaqe_saxlanildi' | 'tesdiqlendi' | 'legv_edildi';
export type InquiryStatus = 'yeni' | 'cavablandirildi' | 'arxiv';
export type StaffRole = 'super_admin' | 'editor' | 'manager';

export interface SeoMeta {
  title: LocalizedText;
  description: LocalizedText;
  ogImage?: string;
}

export interface Category {
  id: string;
  slug: string;
  name: LocalizedText;
  description: LocalizedText;
  coverImage: string;
  status: PublishStatus;
  isDeleted: boolean;
  seo?: SeoMeta;
}

export interface ItineraryDay {
  day: number;
  title: LocalizedText;
  description: LocalizedText;
  meals?: string;
  hotel?: string;
}

export interface Tour {
  id: string;
  slug: string;
  code: string;
  categoryId: string;
  title: LocalizedText;
  destination: LocalizedText;
  country: string;
  summary: LocalizedText;
  description: LocalizedText;
  price: number;
  originalPrice?: number;
  durationDays: number;
  durationNights: number;
  hotelStars: 3 | 4 | 5;
  flightInfo: LocalizedText;
  transferIncluded: boolean;
  visaSupport: boolean;
  azerbaijaniGuide: boolean;
  directFlight: boolean;
  groupSizeMax: number;
  availableSpots?: number | null;
  rating: number;
  reviewsCount: number;
  badge?: LocalizedText;
  coverImage: string;
  gallery: string[];
  itinerary: ItineraryDay[];
  includes: LocalizedText[];
  excludes: LocalizedText[];
  departureDates: string[];
  coordinates: { lat: number; lng: number; label: string };
  featured: boolean;
  status: PublishStatus;
  isDeleted: boolean;
  seo?: SeoMeta;
}

export interface TourPackage {
  id: string;
  slug: string;
  code: string;
  categoryId: string;
  title: LocalizedText;
  destination: LocalizedText;
  summary: LocalizedText;
  price: number;
  originalPrice?: number;
  durationDays: number;
  durationNights: number;
  hotelStars: 3 | 4 | 5;
  hotelName: string;
  coverImage: string;
  badge?: LocalizedText;
  perks: {
    flight: boolean;
    hotel: boolean;
    transfer: boolean;
    meals: string;
    guide: boolean;
    insurance: boolean;
  };
  includedTourIds: string[];
  featured: boolean;
  status: PublishStatus;
  isDeleted: boolean;
  seo?: SeoMeta;
}

export interface ServiceItem {
  id: string;
  slug: string;
  icon: 'plane' | 'building' | 'passport' | 'car' | 'shield' | 'compass' | 'briefcase';
  title: LocalizedText;
  summary: LocalizedText;
  description: LocalizedText;
  included: LocalizedText[];
  pricingNote: LocalizedText;
  coverImage: string;
  status: PublishStatus;
  isDeleted: boolean;
  seo?: SeoMeta;
}

export interface BlogPost {
  id: string;
  slug: string;
  categoryId: string;
  title: LocalizedText;
  excerpt: LocalizedText;
  content: LocalizedText;
  coverImage: string;
  author: string;
  authorRole: string;
  publishedAt: string;
  readingTimeMin: number;
  tags: string[];
  featured?: boolean;
  status: PublishStatus;
  isDeleted: boolean;
  seo?: SeoMeta;
}

export interface Testimonial {
  id: string;
  customerName: string;
  tourTitle: string;
  rating: number;
  quote: LocalizedText;
  date: string;
}

export interface FaqItem {
  id: string;
  category: 'general' | 'visa' | 'booking' | 'services';
  question: LocalizedText;
  answer: LocalizedText;
}

export interface TeamMember {
  id: string;
  fullName: string;
  role: LocalizedText;
  languages: string;
  experienceYears: number;
  initials: string;
}

export interface MediaAsset {
  id: string;
  title: string;
  url: string;
  alt: string;
  category: string;
  createdAt: string;
}

export interface PageBlocks {
  homeHeroBadge: LocalizedText;
  homeHeroTitle: LocalizedText;
  homeHeroSubtitle: LocalizedText;
  aboutStoryTitle: LocalizedText;
  aboutStoryBody: LocalizedText;
  aboutMission: LocalizedText;
  aboutVision: LocalizedText;
}

export type SocialPlatform =
  | 'instagram'
  | 'facebook'
  | 'tiktok'
  | 'youtube'
  | 'linkedin'
  | 'telegram'
  | 'whatsapp'
  | 'x'
  | 'website';

export interface SocialLinkItem {
  id: string;
  platform: SocialPlatform;
  label: string;
  url: string;
  enabled: boolean;
}

export type BrandLogoDisplayMode = 'image' | 'text';

export interface BrandLogoSlotMode {
  navbar?: BrandLogoDisplayMode;
  footer?: BrandLogoDisplayMode;
  admin?: BrandLogoDisplayMode;
  light?: BrandLogoDisplayMode;
}

export interface BrandLogoSettings {
  navbarLogo: string;
  footerLogo: string;
  adminLogo: string;
  lightLogo: string;
  faviconUrl: string;
  showWhiteBackdropOnDark: boolean;
  displayMode?: BrandLogoDisplayMode;
  slotModes?: BrandLogoSlotMode;
  brandText?: string;
  brandSubtext?: string;
}

export interface SiteSettings {
  siteName: string;
  tagline: LocalizedText;
  whatsappNumber: string;
  whatsappTemplate: string;
  phone: string;
  mobilePhone: string;
  email: string;
  corporateEmail: string;
  address: string;
  workingHours: string;
  currency: string;
  instagramUrl: string;
  facebookUrl: string;
  linkedinUrl: string;
  socialLinks?: SocialLinkItem[];
  showSocialInHeader?: boolean;
  showSocialInFooter?: boolean;
  showSocialInContact?: boolean;
  logos?: BrandLogoSettings;
  analyticsId: string;
  footerText: LocalizedText;
}

export interface WhatsAppOrder {
  id: string;
  itemType: 'tour' | 'package' | 'service' | 'custom';
  itemId: string;
  itemTitle: string;
  itemUrl: string;
  unitPrice: number;
  totalPrice: number;
  travelDate: string;
  guests: number;
  customerName: string;
  customerPhone: string;
  note?: string;
  status: OrderStatus;
  adminNotes?: string;
  whatsappUrl: string;
  createdAt: string;
}

export interface InquiryItem {
  id: string;
  formType: 'contact' | 'tour_inquiry' | 'custom_tour';
  fullName: string;
  phone: string;
  email?: string;
  subject?: string;
  message?: string;
  destination?: string;
  budget?: string;
  duration?: string;
  guests?: number;
  travelDate?: string;
  tourSlug?: string;
  status: InquiryStatus;
  adminNotes?: string;
  createdAt: string;
}

export interface NewsletterSub {
  id: string;
  email: string;
  locale: Locale;
  createdAt: string;
}

export interface BlogComment {
  id: string;
  postId: string;
  authorName: string;
  body: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface StaffProfile {
  uid: string;
  email: string;
  fullName: string;
  role: StaffRole;
  active: boolean;
  createdAt: string;
}

export type FeatureFlagKey =
  | 'cartEnabled'
  | 'cardPaymentEnabled'
  | 'wishlistEnabled'
  | 'loadingScreenEnabled';

export interface FeatureFlags {
  cartEnabled: boolean;
  cardPaymentEnabled: boolean;
  wishlistEnabled: boolean;
  loadingScreenEnabled: boolean;
}

export interface FeatureFlagAuditLog {
  id: string;
  flagKey: FeatureFlagKey;
  oldValue: boolean;
  newValue: boolean;
  changedByUid: string;
  changedByEmail: string;
  changedByRole: string;
  createdAt: string;
}

export interface StripeStatusInfo {
  configured: boolean;
  mode: 'test' | 'live' | 'unconfigured';
  webhookConfigured: boolean;
}

export interface CustomerUser {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
  active: boolean;
  createdAt: string;
}

export interface RawCartItemInput {
  id?: string;
  tourId: string;
  travelDate: string;
  guests: number;
  quantity?: number;
}

export interface CartItem {
  id: string;
  tourId: string;
  slug: string;
  code: string;
  title: LocalizedText;
  destination: LocalizedText;
  coverImage: string;
  unitPrice: number;
  travelDate: string;
  guests: number;
  quantity: number;
  maxSpots: number;
  lineTotal: number;
}

export interface CartSummary {
  items: CartItem[];
  itemCount: number;
  totalGuests: number;
  subtotal: number;
  currency: string;
}

export type CheckoutOrderStatus = 'pending_payment' | 'paid' | 'failed' | 'cancelled';

export interface CheckoutOrderItem {
  id: string;
  orderId: string;
  tourId: string;
  tourSlug: string;
  tourTitle: string;
  destination: string;
  travelDate: string;
  guests: number;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface CheckoutOrder {
  id: string;
  customerId?: string | null;
  guestSessionId?: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  note?: string;
  currency: string;
  subtotal: number;
  status: CheckoutOrderStatus;
  stripeSessionId?: string | null;
  stripePaymentIntentId?: string | null;
  items: CheckoutOrderItem[];
  createdAt: string;
  updatedAt: string;
}

export interface PaymentTransaction {
  id: string;
  orderId: string;
  provider: 'stripe';
  providerSessionId?: string | null;
  providerPaymentIntentId?: string | null;
  amountMinor: number;
  currency: string;
  status: 'initiated' | 'succeeded' | 'failed' | 'cancelled';
  failureMessage?: string | null;
  createdAt: string;
  updatedAt: string;
}

