import React from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Plus,
  RotateCcw,
  Share2,
  Trash2,
  Type,
  Upload,
} from 'lucide-react';
import type {
  BrandLogoDisplayMode,
  BrandLogoSettings,
  BrandLogoSlotMode,
  MediaAsset,
  SiteSettings,
  SocialLinkItem,
  SocialPlatform,
} from '../../types/tarland';
import {
  DEFAULT_BRAND_LOGO_URL,
  normalizeBrandLogos,
  normalizeSocialLinks,
  resolveBrandDisplayText,
  resolveBrandSlotDisplayMode,
  SOCIAL_PLATFORM_LABELS,
  syncSettingsWithSocialLinks,
} from '../../utils/siteBranding';
import { createSafeId } from '../../utils/tarlandLogic';
import { BrandLogo } from '../../components/ui/BrandLogo';
import { BrandSelect } from '../../components/ui/BrandSelect';
import { SocialPlatformIcon } from '../../components/ui/SocialLinksBar';

const PLATFORM_OPTIONS: Array<{ value: SocialPlatform; label: string }> = (
  Object.keys(SOCIAL_PLATFORM_LABELS) as SocialPlatform[]
).map((key) => ({
  value: key,
  label: SOCIAL_PLATFORM_LABELS[key],
}));

type LogoUrlSlotKey = 'navbarLogo' | 'footerLogo' | 'adminLogo' | 'lightLogo' | 'faviconUrl';

const LOGO_SLOTS: Array<{
  key: LogoUrlSlotKey;
  modeKey?: keyof BrandLogoSlotMode;
  title: string;
  description: string;
  previewSurface: 'dark' | 'light' | 'favicon';
}> = [
  {
    key: 'navbarLogo',
    modeKey: 'navbar',
    title: 'Əsas Menyu (Main Navbar) Loqosu',
    description: 'Üst naviqasiya zolağı və mobil menyuda görünən əsas loqo və ya ad.',
    previewSurface: 'dark',
  },
  {
    key: 'footerLogo',
    modeKey: 'footer',
    title: 'Footer (Alt Bölmə) Loqosu',
    description: 'Bütün səhifələrin alt hissəsində görünən brend loqosu və ya ad.',
    previewSurface: 'dark',
  },
  {
    key: 'adminLogo',
    modeKey: 'admin',
    title: 'Admin Panel Loqosu',
    description: 'CMS giriş ekranı və idarə paneli yan menyusunda görünən loqo və ya ad.',
    previewSurface: 'dark',
  },
  {
    key: 'lightLogo',
    modeKey: 'light',
    title: 'Digər Sahələr (Açıq Fon / 404) Loqosu',
    description: '404 səhifəsi və açıq rəngli bloklarda istifadə olunan loqo və ya ad.',
    previewSurface: 'light',
  },
  {
    key: 'faviconUrl',
    title: 'Favicon (Brauzer Sekmə İkonu)',
    description: 'Brauzer tabında və mobil əlfəcinlərdə görünən ikon (PNG/SVG/ICO).',
    previewSurface: 'favicon',
  },
];

export const AdminLogosEditor: React.FC<{
  draft: SiteSettings;
  media: MediaAsset[];
  onChange: React.Dispatch<React.SetStateAction<SiteSettings>>;
  onNotifyError: (msg: string) => void;
}> = ({ draft, media, onChange, onNotifyError }) => {
  const logos = normalizeBrandLogos(draft);
  const rawBrandText = draft.logos?.brandText ?? '';
  const rawBrandSubtext = draft.logos?.brandSubtext ?? '';
  const effectiveBrandText = resolveBrandDisplayText(draft);

  const updateLogos = (
    patchOrBuilder:
      | Partial<BrandLogoSettings>
      | ((prevLogos: BrandLogoSettings) => Partial<BrandLogoSettings>)
  ) => {
    onChange((prev) => {
      const prevLogos = normalizeBrandLogos(prev);
      const patch =
        typeof patchOrBuilder === 'function' ? patchOrBuilder(prevLogos) : patchOrBuilder;
      return {
        ...prev,
        logos: {
          ...prevLogos,
          brandText: prev.logos?.brandText ?? '',
          brandSubtext: prev.logos?.brandSubtext ?? '',
          ...patch,
          slotModes: patch.slotModes
            ? { ...(prevLogos.slotModes || {}), ...patch.slotModes }
            : prevLogos.slotModes,
        },
      };
    });
  };

  const applyGlobalMode = (mode: BrandLogoDisplayMode) => {
    updateLogos({
      displayMode: mode,
      slotModes: {
        navbar: mode,
        footer: mode,
        admin: mode,
        light: mode,
      },
    });
  };

  const setSlotMode = (modeKey: keyof BrandLogoSlotMode, mode: BrandLogoDisplayMode) => {
    updateLogos((prevLogos) => ({
      slotModes: {
        ...(prevLogos.slotModes || {}),
        [modeKey]: mode,
      },
    }));
  };

  const setSlotImageAndMode = (
    slotKey: LogoUrlSlotKey,
    url: string,
    modeKey?: keyof BrandLogoSlotMode,
    forceImageMode = false
  ) => {
    updateLogos((prevLogos) => {
      const patch: Partial<BrandLogoSettings> = { [slotKey]: url };
      if (modeKey && forceImageMode) {
        patch.slotModes = {
          ...(prevLogos.slotModes || {}),
          [modeKey]: 'image',
        };
      }
      return patch;
    });
  };

  const handleFileUpload = (
    slotKey: LogoUrlSlotKey,
    modeKey?: keyof BrandLogoSlotMode,
    file?: File
  ) => {
    if (!file) return;
    const isIcoFile = /\.ico$/i.test(file.name);
    if (!file.type.startsWith('image/') && !isIcoFile) {
      onNotifyError('Zəhmət olmasa yalnız şəkil faylı (PNG, SVG, JPG, WebP, ICO) seçin.');
      return;
    }
    if (file.size > 480 * 1024) {
      onNotifyError('Loqo və ya favicon faylı 480 KB-dan kiçik olmalıdır (sürətli yüklənmə üçün).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        let dataUrl = reader.result;
        if (isIcoFile && dataUrl.startsWith('data:application/octet-stream;base64,')) {
          dataUrl = dataUrl.replace(
            'data:application/octet-stream;base64,',
            'data:image/x-icon;base64,'
          );
        }
        setSlotImageAndMode(slotKey, dataUrl, modeKey, true);
      }
    };
    reader.readAsDataURL(file);
  };

  const mediaOptions = [
    { value: DEFAULT_BRAND_LOGO_URL, label: 'Tarland Travel İkonu (Defolt)' },
    ...media
      .filter((m) => m.url !== DEFAULT_BRAND_LOGO_URL)
      .map((m) => ({ value: m.url, label: m.title })),
  ];

  const isGlobalText = logos.displayMode === 'text';

  return (
    <div
      className="rounded-2xl bg-[#fcf8ff] border border-[#17152d]/10 p-5 space-y-5"
      data-testid="admin-logos-editor"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-[#17152d] flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-[#119ec0]" aria-hidden="true" />
            Loqo & Brend Sahələri İdarəetməsi
          </h3>
          <p className="text-xs text-[#8a88a0] mt-0.5">
            Main Navbar, Footer, Admin Panel və açıq fon sahələrində şəkil loqo və ya mətn (&quot;Ad&quot;) göstərilməsini seçin.
          </p>
        </div>

        <label className="inline-flex items-center gap-2.5 bg-white px-3.5 py-2 rounded-xl border border-[#17152d]/12 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={logos.showWhiteBackdropOnDark}
            onChange={(e) => updateLogos({ showWhiteBackdropOnDark: e.target.checked })}
            className="w-4 h-4 accent-[#119ec0] rounded cursor-pointer"
            data-testid="toggle-logo-white-backdrop"
          />
          <span className="text-xs font-semibold text-[#17152d]">
            Tünd fonlarda ağ loqo çərçivəsi göstər
          </span>
        </label>
      </div>

      {/* Global Logo Mode (Image vs Name/Text) & Custom Brand Name Controls */}
      <div className="rounded-xl bg-white border border-[#17152d]/10 p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold text-[#17152d]">
              Ümumi Loqo Göstərmə Rejimi (Hamısı üçün və ya bölmə üzrə)
            </p>
            <p className="text-[11px] text-[#8a88a0] mt-0.5">
              İstədiyiniz halda bütün sahələrdə loqo əvəzinə brend adını göstərə və ya aşağıda hər sahəni ayrıca seçə bilərsiniz.
            </p>
          </div>

          <div
            className="inline-flex items-center p-1 rounded-xl bg-[#fcf8ff] border border-[#17152d]/10 gap-1"
            role="group"
            aria-label="Loqo rejimi"
          >
            <button
              type="button"
              onClick={() => applyGlobalMode('image')}
              data-testid="logo-global-mode-image"
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                !isGlobalText
                  ? 'bg-[#17152d] text-white'
                  : 'text-[#17152d]/75 hover:text-[#17152d]'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" aria-hidden="true" />
              Şəkil Loqo
            </button>
            <button
              type="button"
              onClick={() => applyGlobalMode('text')}
              data-testid="logo-global-mode-text"
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                isGlobalText
                  ? 'bg-[#119ec0] text-white'
                  : 'text-[#17152d]/75 hover:text-[#17152d]'
              }`}
            >
              <Type className="w-3.5 h-3.5" aria-hidden="true" />
              Ad (Mətn Loqo)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-[#17152d]/8">
          <div>
            <label
              htmlFor="logo-brand-text-input"
              className="block text-[11px] font-semibold text-[#17152d] mb-1"
            >
              Loqo əvəzinə görünəcək Ad (Mətn)
            </label>
            <input
              id="logo-brand-text-input"
              type="text"
              value={rawBrandText}
              onChange={(e) => updateLogos({ brandText: e.target.value })}
              placeholder={draft.siteName || 'Tarland Travel'}
              data-testid="logo-brand-text-input"
              className="input-brand w-full px-3 py-2 text-xs font-semibold"
            />
            <p className="text-[11px] text-[#8a88a0] mt-1">
              Boş qalarsa avtomatik Sayt adı ({draft.siteName || 'Tarland Travel'}) göstəriləcək.
            </p>
          </div>

          <div>
            <label
              htmlFor="logo-brand-subtext-input"
              className="block text-[11px] font-semibold text-[#17152d] mb-1"
            >
              Ad altında kiçik alt yazı (opsional)
            </label>
            <input
              id="logo-brand-subtext-input"
              type="text"
              value={rawBrandSubtext}
              onChange={(e) => updateLogos({ brandSubtext: e.target.value })}
              placeholder="Məs: TRAVEL AGENCY"
              data-testid="logo-brand-subtext-input"
              className="input-brand w-full px-3 py-2 text-xs"
            />
            <p className="text-[11px] text-[#8a88a0] mt-1">
              İstəyə bağlı olaraq brend adının altında kiçik şüar kimi görünür.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {LOGO_SLOTS.map((slot) => {
          const currentUrl = logos[slot.key];
          const inputId = `logo-file-${slot.key}`;
          const slotMode: BrandLogoDisplayMode = slot.modeKey
            ? resolveBrandSlotDisplayMode(logos, slot.modeKey)
            : 'image';

          return (
            <div
              key={slot.key}
              className="rounded-xl bg-white border border-[#17152d]/10 p-4 space-y-3"
              data-testid={`logo-slot-${slot.key}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#17152d]">{slot.title}</p>
                  <p className="text-[11px] text-[#8a88a0] mt-0.5">{slot.description}</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {slot.modeKey && (
                    <div
                      className="inline-flex items-center rounded-lg bg-[#fcf8ff] border border-[#17152d]/10 p-0.5"
                      role="group"
                      aria-label={`${slot.title} rejimi`}
                    >
                      <button
                        type="button"
                        onClick={() => setSlotMode(slot.modeKey!, 'image')}
                        data-testid={`logo-slot-mode-${slot.key}-image`}
                        className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                          slotMode === 'image'
                            ? 'bg-[#17152d] text-white'
                            : 'text-[#8a88a0] hover:text-[#17152d]'
                        }`}
                      >
                        Şəkil
                      </button>
                      <button
                        type="button"
                        onClick={() => setSlotMode(slot.modeKey!, 'text')}
                        data-testid={`logo-slot-mode-${slot.key}-text`}
                        className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                          slotMode === 'text'
                            ? 'bg-[#119ec0] text-white'
                            : 'text-[#8a88a0] hover:text-[#17152d]'
                        }`}
                      >
                        Ad
                      </button>
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      const patch: Partial<BrandLogoSettings> = {
                        [slot.key]: DEFAULT_BRAND_LOGO_URL,
                      };
                      if (slot.modeKey) {
                        patch.slotModes = {
                          ...(logos.slotModes || {}),
                          [slot.modeKey]: 'text',
                        };
                      }
                      updateLogos(patch);
                    }}
                    title="Defolt loqoya qaytar"
                    className="p-1.5 rounded-lg bg-[#fcf8ff] hover:bg-[#119ec0]/12 text-[#8a88a0] hover:text-[#119ec0] transition-colors shrink-0 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Live Surface Preview */}
              <div
                className={`rounded-xl px-4 py-3 flex items-center justify-center min-h-[68px] border ${
                  slot.previewSurface === 'dark'
                    ? 'bg-[#17152d] border-[#17152d]'
                    : 'bg-[#fcf8ff] border-[#17152d]/10'
                }`}
              >
                {slot.previewSurface === 'favicon' ? (
                  <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-lg bg-white border border-[#17152d]/12 shadow-xs">
                    <img
                      src={currentUrl}
                      alt="Favicon önizləmə"
                      className="w-6 h-6 object-contain rounded"
                    />
                    <span className="text-xs font-semibold text-[#17152d]">
                      {effectiveBrandText}
                    </span>
                  </div>
                ) : (
                  <BrandLogo
                    surface={slot.previewSurface}
                    size="sm"
                    srcOverride={currentUrl}
                    showBackdropOverride={logos.showWhiteBackdropOnDark}
                    modeOverride={slotMode}
                    brandTextOverride={effectiveBrandText}
                    brandSubtextOverride={rawBrandSubtext}
                  />
                )}
              </div>

              {slotMode === 'text' && slot.modeKey && (
                <p className="text-[11px] text-[#119ec0] bg-[#119ec0]/8 rounded-lg px-3 py-2 font-medium">
                  Hazırda &quot;Ad&quot; ({effectiveBrandText}) rejimi aktivdir. Aşağıdan şəkil yüklədikdə və ya seçdikdə bu sahə avtomatik &quot;Şəkil&quot; loqoya keçəcək.
                </p>
              )}

              {/* Direct URL Input (Always accessible for logos & favicon) */}
              <div>
                <label className="block text-[11px] font-semibold text-[#8a88a0] mb-1">
                  {slot.previewSurface === 'favicon' ? 'Favicon URL ünvanı' : 'Loqo URL ünvanı'}
                </label>
                <input
                  type="text"
                  value={currentUrl}
                  onChange={(e) => {
                    const nextVal = e.target.value;
                    const shouldSwitchToImage =
                      Boolean(slot.modeKey) &&
                      nextVal.trim().length > 0 &&
                      nextVal.trim() !== DEFAULT_BRAND_LOGO_URL;
                    setSlotImageAndMode(slot.key, nextVal, slot.modeKey, shouldSwitchToImage);
                  }}
                  placeholder="/assets/... və ya https://..."
                  data-testid={`logo-url-${slot.key}`}
                  className="input-brand w-full px-3 py-1.5 text-xs font-mono"
                />
              </div>

              {/* Upload or Pick from Media Library */}
              <div className="flex flex-wrap items-center gap-2">
                <label
                  htmlFor={inputId}
                  data-testid={`logo-upload-label-${slot.key}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#119ec0]/10 hover:bg-[#119ec0]/18 text-[#119ec0] text-xs font-semibold transition-colors cursor-pointer shrink-0"
                >
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  Fayl yüklə
                </label>
                <input
                  id={inputId}
                  data-testid={`logo-file-input-${slot.key}`}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml,image/x-icon,image/vnd.microsoft.icon,.ico"
                  onChange={(e) => {
                    handleFileUpload(slot.key, slot.modeKey, e.target.files?.[0]);
                    e.target.value = '';
                  }}
                  className="hidden"
                />

                <div className="flex-1 min-w-[150px]">
                  <BrandSelect
                    variant="compact"
                    value={mediaOptions.some((o) => o.value === currentUrl) ? currentUrl : ''}
                    placeholder="Mediadan seç..."
                    onChange={(val) => {
                      if (val) {
                        setSlotImageAndMode(
                          slot.key,
                          val,
                          slot.modeKey,
                          val !== DEFAULT_BRAND_LOGO_URL
                        );
                      }
                    }}
                    options={mediaOptions}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const AdminSocialLinksEditor: React.FC<{
  draft: SiteSettings;
  onChange: (next: SiteSettings) => void;
}> = ({ draft, onChange }) => {
  const links = normalizeSocialLinks(draft);
  const showInHeader = draft.showSocialInHeader !== false;
  const showInFooter = draft.showSocialInFooter !== false;
  const showInContact = draft.showSocialInContact !== false;

  const commitLinks = (nextLinks: SocialLinkItem[]) => {
    onChange(syncSettingsWithSocialLinks(draft, nextLinks));
  };

  const handleAddLink = () => {
    const usedPlatforms = new Set(links.map((l) => l.platform));
    const nextPlatform =
      PLATFORM_OPTIONS.find((opt) => !usedPlatforms.has(opt.value))?.value || 'instagram';
    const nextItem: SocialLinkItem = {
      id: createSafeId('soc'),
      platform: nextPlatform,
      label: SOCIAL_PLATFORM_LABELS[nextPlatform],
      url: `https://${nextPlatform === 'x' ? 'x.com' : nextPlatform === 'website' ? 'mytravel.az' : `${nextPlatform}.com`}/mytravel`,
      enabled: true,
    };
    commitLinks([...links, nextItem]);
  };

  const handleUpdateItem = (id: string, patch: Partial<SocialLinkItem>) => {
    commitLinks(
      links.map((item) => {
        if (item.id !== id) return item;
        const next = { ...item, ...patch };
        if (patch.platform && item.label === SOCIAL_PLATFORM_LABELS[item.platform]) {
          next.label = SOCIAL_PLATFORM_LABELS[patch.platform];
        }
        return next;
      })
    );
  };

  const handleRemove = (id: string) => {
    commitLinks(links.filter((item) => item.id !== id));
  };

  const handleMove = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= links.length) return;
    const copy = [...links];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    commitLinks(copy);
  };

  return (
    <div
      className="rounded-2xl bg-[#fcf8ff] border border-[#17152d]/10 p-5 space-y-5"
      data-testid="admin-social-editor"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-[#17152d] flex items-center gap-2">
            <Share2 className="w-4 h-4 text-[#119ec0]" aria-hidden="true" />
            Sosial Şəbəkə Linkləri & Görünmə Ayarları
          </h3>
          <p className="text-xs text-[#8a88a0] mt-0.5">
            Saytın üst paneli, Footer, mobil menyu və Əlaqə səhifəsində görünən sosial hesabları əlavə edin və redaktə edin.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAddLink}
          data-testid="add-social-link-btn"
          className="px-3.5 py-2 rounded-xl bg-[#119ec0] hover:bg-[#0e85a3] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          Sosial şəbəkə əlavə et
        </button>
      </div>

      {/* Placement Visibility Checkboxes */}
      <div className="flex flex-wrap gap-3">
        <label className="inline-flex items-center gap-2 bg-white px-3.5 py-2 rounded-xl border border-[#17152d]/10 cursor-pointer text-xs font-semibold text-[#17152d]">
          <input
            type="checkbox"
            checked={showInHeader}
            onChange={(e) => onChange({ ...draft, showSocialInHeader: e.target.checked })}
            className="w-4 h-4 accent-[#119ec0] rounded cursor-pointer"
          />
          Yuxarı paneldə (Navbar üstü) göstər
        </label>
        <label className="inline-flex items-center gap-2 bg-white px-3.5 py-2 rounded-xl border border-[#17152d]/10 cursor-pointer text-xs font-semibold text-[#17152d]">
          <input
            type="checkbox"
            checked={showInFooter}
            onChange={(e) => onChange({ ...draft, showSocialInFooter: e.target.checked })}
            className="w-4 h-4 accent-[#119ec0] rounded cursor-pointer"
          />
          Footer bölməsində göstər
        </label>
        <label className="inline-flex items-center gap-2 bg-white px-3.5 py-2 rounded-xl border border-[#17152d]/10 cursor-pointer text-xs font-semibold text-[#17152d]">
          <input
            type="checkbox"
            checked={showInContact}
            onChange={(e) => onChange({ ...draft, showSocialInContact: e.target.checked })}
            className="w-4 h-4 accent-[#119ec0] rounded cursor-pointer"
          />
          Əlaqə səhifəsində göstər
        </label>
      </div>

      {/* Editable Social Links List */}
      <div className="space-y-3" data-testid="admin-social-list">
        {links.length === 0 ? (
          <div className="rounded-xl bg-white border border-dashed border-[#17152d]/15 p-6 text-center text-xs text-[#8a88a0]">
            Hələ sosial şəbəkə əlavə edilməyib. Yuxarıdakı düymə ilə yeni hesab əlavə edin.
          </div>
        ) : (
          links.map((item, idx) => (
            <div
              key={item.id}
              data-testid={`social-row-${idx}`}
              className={`rounded-xl bg-white border p-3.5 grid grid-cols-1 md:grid-cols-12 gap-3 items-center transition-opacity ${
                item.enabled ? 'border-[#17152d]/10' : 'border-[#17152d]/8 opacity-65'
              }`}
            >
              {/* Platform Select */}
              <div className="md:col-span-3 flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg bg-[#119ec0]/10 text-[#119ec0] flex items-center justify-center shrink-0">
                  <SocialPlatformIcon platform={item.platform} className="w-4 h-4" />
                </span>
                <div className="flex-1 min-w-0">
                  <BrandSelect
                    variant="compact"
                    value={item.platform}
                    onChange={(val) =>
                      handleUpdateItem(item.id, { platform: val as SocialPlatform })
                    }
                    options={PLATFORM_OPTIONS}
                  />
                </div>
              </div>

              {/* Label */}
              <div className="md:col-span-2">
                <input
                  type="text"
                  value={item.label}
                  onChange={(e) => handleUpdateItem(item.id, { label: e.target.value })}
                  placeholder="Adı (məs: Instagram)"
                  aria-label="Sosial şəbəkə adı"
                  className="input-brand w-full px-3 py-1.5 text-xs font-semibold"
                />
              </div>

              {/* URL */}
              <div className="md:col-span-4">
                <input
                  type="url"
                  value={item.url}
                  onChange={(e) => handleUpdateItem(item.id, { url: e.target.value })}
                  placeholder="https://instagram.com/mytravel"
                  aria-label="Sosial şəbəkə linki"
                  className="input-brand w-full px-3 py-1.5 text-xs font-mono"
                />
              </div>

              {/* Actions */}
              <div className="md:col-span-3 flex items-center justify-end gap-1.5">
                <button
                  type="button"
                  onClick={() => handleUpdateItem(item.id, { enabled: !item.enabled })}
                  title={item.enabled ? 'Gizlət' : 'Aktiv et'}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer ${
                    item.enabled
                      ? 'bg-[#119ec0]/12 text-[#119ec0]'
                      : 'bg-[#17152d]/6 text-[#8a88a0]'
                  }`}
                >
                  {item.enabled ? (
                    <>
                      <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                      Aktiv
                    </>
                  ) : (
                    <>
                      <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                      Gizli
                    </>
                  )}
                </button>

                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => handleMove(idx, -1)}
                  aria-label="Yuxarı köçür"
                  className="p-1.5 rounded-lg border border-[#17152d]/10 text-[#17152d] hover:border-[#119ec0] disabled:opacity-35 cursor-pointer"
                >
                  <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  disabled={idx === links.length - 1}
                  onClick={() => handleMove(idx, 1)}
                  aria-label="Aşağı köçür"
                  className="p-1.5 rounded-lg border border-[#17152d]/10 text-[#17152d] hover:border-[#119ec0] disabled:opacity-35 cursor-pointer"
                >
                  <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => handleRemove(item.id)}
                  aria-label="Sil"
                  className="p-1.5 rounded-lg border border-[#17152d]/10 text-[#8a88a0] hover:text-[#17152d] hover:border-[#17152d]/40 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
