import React from 'react';
import { Globe, MessageCircle, Send } from 'lucide-react';
import type { SiteSettings, SocialPlatform } from '../../types/tarland';
import { getActiveSocialLinks } from '../../utils/siteBranding';

export const SocialPlatformIcon: React.FC<{ platform: SocialPlatform; className?: string }> = ({
  platform,
  className = 'w-4 h-4',
}) => {
  switch (platform) {
    case 'instagram':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
        </svg>
      );
    case 'facebook':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
        </svg>
      );
    case 'tiktok':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
        </svg>
      );
    case 'youtube':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
          <path d="m10 15 5-3-5-3z" />
        </svg>
      );
    case 'linkedin':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
          <rect width="4" height="12" x="2" y="9" />
          <circle cx="4" cy="4" r="2" />
        </svg>
      );
    case 'telegram':
      return <Send className={className} aria-hidden="true" />;
    case 'whatsapp':
      return <MessageCircle className={className} aria-hidden="true" />;
    case 'x':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M4 4l16 16" />
          <path d="M20 4L4 20" />
        </svg>
      );
    default:
      return <Globe className={className} aria-hidden="true" />;
  }
};

interface SocialLinksBarProps {
  settings: SiteSettings;
  variant: 'topbar' | 'footer' | 'contact' | 'mobile-drawer';
  className?: string;
}

export const SocialLinksBar: React.FC<SocialLinksBarProps> = ({
  settings,
  variant,
  className = '',
}) => {
  const activeLinks = getActiveSocialLinks(settings);
  if (activeLinks.length === 0) return null;

  if (variant === 'topbar') {
    return (
      <div className={`flex items-center gap-1.5 ${className}`} data-testid="topbar-social-links">
        {activeLinks.map((item) => (
          <a
            key={item.id}
            href={item.safeHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={item.label}
            title={item.label}
            className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-white/75 hover:text-[#119ec0] hover:bg-white/6 transition-colors text-[11px] font-medium"
          >
            <SocialPlatformIcon platform={item.platform} className="w-3.5 h-3.5 text-[#119ec0]" />
            <span className="hidden xl:inline">{item.label}</span>
          </a>
        ))}
      </div>
    );
  }

  if (variant === 'contact') {
    return (
      <div className={`flex flex-wrap items-center gap-2 pt-2 ${className}`} data-testid="contact-social-links">
        {activeLinks.map((item) => (
          <a
            key={item.id}
            href={item.safeHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={item.label}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#fcf8ff] border border-[#17152d]/10 text-xs font-semibold text-[#17152d] hover:border-[#119ec0] hover:text-[#119ec0] transition-colors"
          >
            <SocialPlatformIcon platform={item.platform} className="w-3.5 h-3.5 text-[#119ec0]" />
            <span>{item.label}</span>
          </a>
        ))}
      </div>
    );
  }

  if (variant === 'mobile-drawer') {
    return (
      <div className={`flex flex-wrap items-center gap-2 pt-1 ${className}`} data-testid="mobile-social-links">
        {activeLinks.map((item) => (
          <a
            key={item.id}
            href={item.safeHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={item.label}
            title={item.label}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#17152d] border border-white/12 text-xs font-medium text-white/85 hover:text-[#119ec0] hover:border-[#119ec0]/50 transition-colors"
          >
            <SocialPlatformIcon platform={item.platform} className="w-3.5 h-3.5 text-[#119ec0]" />
            <span>{item.label}</span>
          </a>
        ))}
      </div>
    );
  }

  // Footer default
  return (
    <div className={`flex flex-wrap items-center gap-2 pt-2 ${className}`} data-testid="footer-social-links">
      {activeLinks.map((item) => (
        <a
          key={item.id}
          href={item.safeHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={item.label}
          className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-[#1f1c3b] border border-white/12 text-xs font-medium text-white/85 hover:text-[#119ec0] hover:border-[#119ec0]/60 transition-colors"
        >
          <SocialPlatformIcon platform={item.platform} className="w-3.5 h-3.5 text-[#119ec0]" />
          <span>{item.label}</span>
        </a>
      ))}
    </div>
  );
};
