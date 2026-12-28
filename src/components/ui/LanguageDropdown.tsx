import React, { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import type { Locale } from '../../types/tarland';

export interface LocaleOption {
  code: Locale;
  shortLabel: string;
  nativeLabel: string;
}

export const LOCALE_OPTIONS: LocaleOption[] = [
  { code: 'az', shortLabel: 'AZ', nativeLabel: 'Azərbaycan' },
  { code: 'en', shortLabel: 'EN', nativeLabel: 'English' },
  { code: 'ru', shortLabel: 'RU', nativeLabel: 'Русский' },
  { code: 'tr', shortLabel: 'TR', nativeLabel: 'Türkçe' },
];

export const LocaleFlag: React.FC<{ locale: Locale; className?: string }> = ({
  locale,
  className = 'w-5 h-3.5 rounded-[3px] overflow-hidden shrink-0 ring-1 ring-white/15',
}) => {
  if (locale === 'az') {
    return (
      <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
        <rect width="24" height="5.34" y="0" fill="#0092BC" />
        <rect width="24" height="5.34" y="5.33" fill="#E4002B" />
        <rect width="24" height="5.34" y="10.67" fill="#00AF66" />
        <circle cx="11.4" cy="8" r="2.15" fill="#FFFFFF" />
        <circle cx="12.1" cy="8" r="1.75" fill="#E4002B" />
        <polygon
          points="13.8,6.7 14.15,7.48 15.0,7.55 14.35,8.1 14.55,8.95 13.8,8.5 13.05,8.95 13.25,8.1 12.6,7.55 13.45,7.48"
          fill="#FFFFFF"
        />
      </svg>
    );
  }

  if (locale === 'tr') {
    return (
      <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
        <rect width="24" height="16" fill="#E30A17" />
        <circle cx="10" cy="8" r="4" fill="#FFFFFF" />
        <circle cx="11.1" cy="8" r="3.2" fill="#E30A17" />
        <polygon
          points="14.9,8 16.55,8.54 15.53,7.13 15.53,8.87 16.55,7.46"
          fill="#FFFFFF"
        />
      </svg>
    );
  }

  if (locale === 'ru') {
    return (
      <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
        <rect width="24" height="5.34" y="0" fill="#FFFFFF" />
        <rect width="24" height="5.34" y="5.33" fill="#0039A6" />
        <rect width="24" height="5.34" y="10.67" fill="#D52B1E" />
      </svg>
    );
  }

  // en (UK Union Jack)
  return (
    <svg viewBox="0 0 24 16" className={className} aria-hidden="true">
      <rect width="24" height="16" fill="#012169" />
      <path d="M0,0 L24,16 M24,0 L0,16" stroke="#FFFFFF" strokeWidth="3.2" />
      <path d="M0,0 L24,16 M24,0 L0,16" stroke="#C8102E" strokeWidth="1.6" />
      <path d="M12,0 V16 M0,8 H24" stroke="#FFFFFF" strokeWidth="5.2" />
      <path d="M12,0 V16 M0,8 H24" stroke="#C8102E" strokeWidth="3" />
    </svg>
  );
};

interface LanguageDropdownProps {
  locale: Locale;
  onChange: (nextLocale: Locale) => void;
  ariaLabel: string;
}

export const LanguageDropdown: React.FC<LanguageDropdownProps> = ({
  locale,
  onChange,
  ariaLabel,
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listboxId = useId();

  const currentOption =
    LOCALE_OPTIONS.find((item) => item.code === locale) || LOCALE_OPTIONS[0];

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const handleSelect = (code: Locale) => {
    onChange(code);
    setOpen(false);
    triggerRef.current?.focus();
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        data-testid="language-dropdown-trigger"
        className={`h-10 px-3 rounded-xl bg-[#1f1c3b] border text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
          open
            ? 'border-[#119ec0] ring-2 ring-[#119ec0]/25'
            : 'border-white/12 hover:border-[#119ec0]/50'
        }`}
      >
        <LocaleFlag locale={currentOption.code} />
        <span className="tracking-wide">{currentOption.shortLabel}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-[#119ec0] transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          id={listboxId}
          role="listbox"
          aria-label={ariaLabel}
          data-testid="language-dropdown-menu"
          className="absolute right-0 top-full mt-2 w-48 rounded-2xl bg-[#1f1c3b] border border-white/12 overlay-shadow p-1.5 z-50"
        >
          {LOCALE_OPTIONS.map((item) => {
            const isSelected = item.code === locale;
            return (
              <button
                key={item.code}
                type="button"
                role="option"
                aria-selected={isSelected}
                data-testid={`language-option-${item.code}`}
                onClick={() => handleSelect(item.code)}
                className={`w-full px-3 py-2 rounded-xl text-left text-xs flex items-center justify-between gap-2.5 transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#119ec0]/18 text-[#119ec0] font-semibold'
                    : 'text-white/85 hover:bg-white/8 hover:text-white font-medium'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <LocaleFlag locale={item.code} />
                  <span className="truncate">{item.nativeLabel}</span>
                </span>
                <span className="flex items-center gap-1 shrink-0">
                  <span className="text-[10px] font-bold uppercase opacity-75">
                    {item.shortLabel}
                  </span>
                  {isSelected && <Check className="w-3.5 h-3.5 text-[#119ec0]" aria-hidden="true" />}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
