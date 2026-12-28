import type {
  BrandLogoDisplayMode,
  BrandLogoSettings,
  BrandLogoSlotMode,
  SiteSettings,
  SocialLinkItem,
  SocialPlatform,
} from '../types/tarland';

export const DEFAULT_BRAND_LOGO_URL = '/favicon.svg';

export const DEFAULT_BRAND_LOGOS: BrandLogoSettings = {
  navbarLogo: DEFAULT_BRAND_LOGO_URL,
  footerLogo: DEFAULT_BRAND_LOGO_URL,
  adminLogo: DEFAULT_BRAND_LOGO_URL,
  lightLogo: DEFAULT_BRAND_LOGO_URL,
  faviconUrl: DEFAULT_BRAND_LOGO_URL,
  showWhiteBackdropOnDark: true,
  displayMode: 'text',
  slotModes: {},
  brandText: 'Tarland Travel',
  brandSubtext: '',
};

export const SOCIAL_PLATFORM_LABELS: Record<SocialPlatform, string> = {
  instagram: 'Instagram',
  facebook: 'Facebook',
  tiktok: 'TikTok',
  youtube: 'YouTube',
  linkedin: 'LinkedIn',
  telegram: 'Telegram',
  whatsapp: 'WhatsApp',
  x: 'X (Twitter)',
  website: 'Veb-sayt',
};

const SAFE_IMAGE_DATA_PREFIX = /^data:image\/(png|jpeg|jpg|webp|gif|svg\+xml|x-icon|vnd\.microsoft\.icon);base64,/i;

export function isSafeLogoUrl(raw: string | undefined | null): boolean {
  const trimmed = (raw || '').trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/')) {
    return !trimmed.startsWith('//');
  }
  if (SAFE_IMAGE_DATA_PREFIX.test(trimmed)) {
    return trimmed.length <= 700_000;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function normalizeExternalUrl(raw: string | undefined | null): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.toString() : '';
    } catch {
      return '';
    }
  }
  // Block javascript:, data:, vbscript:, etc.
  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed)) {
    return '';
  }
  try {
    const parsed = new URL(`https://${trimmed.replace(/^\/+/, '')}`);
    return parsed.toString();
  } catch {
    return '';
  }
}

export function resolveLogoUrl(candidate: string | undefined | null, fallback = DEFAULT_BRAND_LOGO_URL): string {
  const trimmed = (candidate || '').trim();
  if (trimmed && isSafeLogoUrl(trimmed)) {
    return trimmed;
  }
  return fallback;
}

function normalizeDisplayMode(val: unknown): BrandLogoDisplayMode | undefined {
  return val === 'text' ? 'text' : val === 'image' ? 'image' : undefined;
}

export function normalizeBrandLogos(
  settings?: Pick<SiteSettings, 'logos' | 'siteName'>
): BrandLogoSettings {
  const raw = settings?.logos;
  const rawSlotModes = raw?.slotModes;
  const slotModes: BrandLogoSlotMode = {};
  if (rawSlotModes && typeof rawSlotModes === 'object') {
    const keys: Array<keyof BrandLogoSlotMode> = ['navbar', 'footer', 'admin', 'light'];
    for (const k of keys) {
      const m = normalizeDisplayMode(rawSlotModes[k]);
      if (m) slotModes[k] = m;
    }
  }

  return {
    navbarLogo: resolveLogoUrl(raw?.navbarLogo),
    footerLogo: resolveLogoUrl(raw?.footerLogo),
    adminLogo: resolveLogoUrl(raw?.adminLogo),
    lightLogo: resolveLogoUrl(raw?.lightLogo),
    faviconUrl: resolveLogoUrl(raw?.faviconUrl),
    showWhiteBackdropOnDark:
      typeof raw?.showWhiteBackdropOnDark === 'boolean' ? raw.showWhiteBackdropOnDark : true,
    displayMode: normalizeDisplayMode(raw?.displayMode) ?? 'text',
    slotModes,
    brandText: typeof raw?.brandText === 'string' ? raw.brandText.trim().slice(0, 80) : '',
    brandSubtext: typeof raw?.brandSubtext === 'string' ? raw.brandSubtext.trim().slice(0, 60) : '',
  };
}

export function resolveBrandSlotDisplayMode(
  logos: BrandLogoSettings,
  slot: keyof BrandLogoSlotMode
): BrandLogoDisplayMode {
  const perSlot = logos.slotModes?.[slot];
  if (perSlot === 'image' || perSlot === 'text') return perSlot;
  return logos.displayMode === 'image' ? 'image' : 'text';
}

export function resolveBrandDisplayText(
  settings?: Pick<SiteSettings, 'logos' | 'siteName'>
): string {
  const custom = (settings?.logos?.brandText || '').trim();
  if (custom) return custom;
  const siteName = (settings?.siteName || '').trim();
  if (siteName) return siteName;
  return 'Tarland Travel';
}

export function splitBrandWordmark(raw: string): {
  prefix: string;
  accent: string;
  suffix: string;
} {
  const text = raw.trim() || 'Tarland Travel';
  const atIdx = text.indexOf('@');
  if (atIdx > 0 && atIdx < text.length - 1) {
    return {
      prefix: text.slice(0, atIdx),
      accent: '@',
      suffix: text.slice(atIdx + 1),
    };
  }
  const parts = text.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    const last = parts[parts.length - 1];
    const head = parts.slice(0, -1).join(' ');
    return {
      prefix: `${head} `,
      accent: last,
      suffix: '',
    };
  }
  return {
    prefix: text,
    accent: '',
    suffix: '',
  };
}

export function normalizeSocialLinks(
  settings?: Pick<SiteSettings, 'socialLinks' | 'instagramUrl' | 'facebookUrl' | 'linkedinUrl'>
): SocialLinkItem[] {
  if (Array.isArray(settings?.socialLinks)) {
    return settings.socialLinks.map((item, idx) => ({
      id: item.id || `soc-${idx + 1}`,
      platform: item.platform in SOCIAL_PLATFORM_LABELS ? item.platform : 'website',
      label: (item.label || SOCIAL_PLATFORM_LABELS[item.platform] || 'Sosial şəbəkə').trim(),
      url: (item.url || '').trim(),
      enabled: Boolean(item.enabled),
    }));
  }

  // Backward-compatible fallback for legacy records without socialLinks
  const fallback: SocialLinkItem[] = [];
  if (settings?.instagramUrl) {
    fallback.push({
      id: 'soc-instagram',
      platform: 'instagram',
      label: 'Instagram',
      url: settings.instagramUrl,
      enabled: true,
    });
  }
  if (settings?.facebookUrl) {
    fallback.push({
      id: 'soc-facebook',
      platform: 'facebook',
      label: 'Facebook',
      url: settings.facebookUrl,
      enabled: true,
    });
  }
  if (settings?.linkedinUrl) {
    fallback.push({
      id: 'soc-linkedin',
      platform: 'linkedin',
      label: 'LinkedIn',
      url: settings.linkedinUrl,
      enabled: true,
    });
  }
  return fallback;
}

export function getActiveSocialLinks(
  settings?: Pick<SiteSettings, 'socialLinks' | 'instagramUrl' | 'facebookUrl' | 'linkedinUrl'>
): Array<SocialLinkItem & { safeHref: string }> {
  return normalizeSocialLinks(settings)
    .filter((item) => item.enabled)
    .map((item) => ({ ...item, safeHref: normalizeExternalUrl(item.url) }))
    .filter((item) => Boolean(item.safeHref));
}

export function syncSettingsWithSocialLinks(
  draft: SiteSettings,
  links: SocialLinkItem[]
): SiteSettings {
  const findPlatformUrl = (platform: SocialPlatform, fallback: string) => {
    const found = links.find((item) => item.platform === platform && item.url.trim());
    return found ? found.url.trim() : fallback;
  };
  return {
    ...draft,
    socialLinks: links,
    instagramUrl: findPlatformUrl('instagram', draft.instagramUrl),
    facebookUrl: findPlatformUrl('facebook', draft.facebookUrl),
    linkedinUrl: findPlatformUrl('linkedin', draft.linkedinUrl),
  };
}
