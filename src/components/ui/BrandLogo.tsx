import React, { useEffect, useState } from 'react';
import { useTarlandOptional } from '../../context/TarlandContext';
import type { BrandLogoDisplayMode } from '../../types/tarland';
import {
  DEFAULT_BRAND_LOGO_URL,
  normalizeBrandLogos,
  resolveBrandDisplayText,
  resolveBrandSlotDisplayMode,
  resolveLogoUrl,
  splitBrandWordmark,
} from '../../utils/siteBranding';

export const BRAND_LOGO_SRC = DEFAULT_BRAND_LOGO_URL;

export type BrandLogoSlot = 'navbar' | 'footer' | 'admin' | 'light';

interface BrandLogoProps {
  slot?: BrandLogoSlot;
  surface?: 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg';
  srcOverride?: string;
  showBackdropOverride?: boolean;
  modeOverride?: BrandLogoDisplayMode;
  brandTextOverride?: string;
  brandSubtextOverride?: string;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  slot,
  surface = 'dark',
  size = 'md',
  srcOverride,
  showBackdropOverride,
  modeOverride,
  brandTextOverride,
  brandSubtextOverride,
  className = '',
}) => {
  const ctx = useTarlandOptional();
  const logos = normalizeBrandLogos(ctx?.settings);

  const resolvedSlot: BrandLogoSlot = slot || (surface === 'light' ? 'light' : 'navbar');
  const effectiveMode: BrandLogoDisplayMode =
    modeOverride ?? resolveBrandSlotDisplayMode(logos, resolvedSlot);

  const slotUrl =
    resolvedSlot === 'footer'
      ? logos.footerLogo
      : resolvedSlot === 'admin'
        ? logos.adminLogo
        : resolvedSlot === 'light'
          ? logos.lightLogo
          : logos.navbarLogo;

  const targetSrc = srcOverride !== undefined ? resolveLogoUrl(srcOverride) : slotUrl;
  const [imgSrc, setImgSrc] = useState(targetSrc);

  useEffect(() => {
    setImgSrc(targetSrc);
  }, [targetSrc]);

  const showBackdrop =
    typeof showBackdropOverride === 'boolean'
      ? showBackdropOverride
      : logos.showWhiteBackdropOnDark;

  const altText = ctx?.settings?.siteName || 'Tarland Travel';
  const heightClass = size === 'sm' ? 'h-8' : size === 'lg' ? 'h-12' : 'h-10';

  if (effectiveMode === 'text') {
    const rawBrandText =
      brandTextOverride !== undefined && brandTextOverride.trim()
        ? brandTextOverride.trim()
        : resolveBrandDisplayText(ctx?.settings);
    const subtext =
      brandSubtextOverride !== undefined
        ? brandSubtextOverride.trim()
        : (logos.brandSubtext || '').trim();
    const { prefix, accent, suffix } = splitBrandWordmark(rawBrandText);
    const titleSizeClass =
      size === 'sm'
        ? 'text-lg sm:text-xl'
        : size === 'lg'
          ? 'text-2xl sm:text-[26px]'
          : 'text-xl sm:text-[22px]';
    const primaryColor = surface === 'dark' ? 'text-white' : 'text-[#17152d]';
    const subColor = surface === 'dark' ? 'text-[#119ec0]' : 'text-[#8a88a0]';

    return (
      <span
        data-testid="brand-logo-text"
        className={`inline-flex flex-col items-start justify-center leading-none select-none shrink-0 max-w-[240px] ${className}`}
      >
        <span
          className={`${titleSizeClass} font-extrabold tracking-tight truncate max-w-full ${primaryColor}`}
        >
          <span>{prefix}</span>
          {accent && <span className="text-[#119ec0]">{accent}</span>}
          {suffix && <span>{suffix}</span>}
        </span>
        {subtext && (
          <span
            className={`text-[10px] font-semibold uppercase tracking-[0.18em] mt-1 truncate max-w-full ${subColor}`}
          >
            {subtext}
          </span>
        )}
      </span>
    );
  }

  const handleImgError = () => {
    if (imgSrc !== DEFAULT_BRAND_LOGO_URL) {
      setImgSrc(DEFAULT_BRAND_LOGO_URL);
    }
  };

  if (surface === 'dark') {
    if (!showBackdrop) {
      return (
        <img
          src={imgSrc}
          alt={altText}
          onError={handleImgError}
          className={`${heightClass} w-auto max-w-[180px] object-contain block shrink-0 ${className}`}
        />
      );
    }
    return (
      <span
        className={`inline-flex items-center justify-center rounded-xl bg-white px-2.5 py-1 shadow-sm ring-1 ring-white/15 shrink-0 ${className}`}
      >
        <img
          src={imgSrc}
          alt={altText}
          onError={handleImgError}
          className={`${heightClass} w-auto max-w-[170px] object-contain block`}
        />
      </span>
    );
  }

  return (
    <img
      src={imgSrc}
      alt={altText}
      onError={handleImgError}
      className={`${heightClass} w-auto max-w-[180px] object-contain block shrink-0 ${className}`}
    />
  );
};
