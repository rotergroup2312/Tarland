import React, { useEffect, useState } from 'react';
import { Compass, Globe2 } from 'lucide-react';
import { useTarland } from '../../context/TarlandContext';
import { BrandLogo } from './BrandLogo';

/**
 * Travel-themed full-screen loading & waiting overlay.
 * Controlled live from the Admin Panel (`loadingScreenEnabled` feature flag).
 */
export const TravelLoadingScreen: React.FC = () => {
  const { isLoadingScreenVisible, t, settings } = useTarland();
  const [mounted, setMounted] = useState(isLoadingScreenVisible);
  const [fadingOut, setFadingOut] = useState(false);

  useEffect(() => {
    if (isLoadingScreenVisible) {
      setMounted(true);
      setFadingOut(false);
      return;
    }

    if (!mounted) return;
    setFadingOut(true);
    const timer = window.setTimeout(() => {
      setMounted(false);
      setFadingOut(false);
    }, 220);
    return () => window.clearTimeout(timer);
  }, [isLoadingScreenVisible, mounted]);

  if (!mounted) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy={isLoadingScreenVisible}
      aria-label={t.common.loading}
      data-testid="travel-loading-screen"
      className={`fixed inset-0 z-[90] flex items-center justify-center px-5 py-8 bg-[#17152d] text-white transition-opacity duration-200 ${
        fadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Subtle atmospheric cyan horizon wash matching hero section */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="absolute -top-24 left-1/2 -translate-x-1/2 w-[540px] h-[360px] rounded-full blur-3xl opacity-25"
          style={{ background: 'radial-gradient(circle, #119ec0 0%, rgba(17,158,192,0) 72%)' }}
        />
        <div
          className="absolute bottom-0 inset-x-0 h-px"
          style={{
            background:
              'linear-gradient(90deg, rgba(17,158,192,0) 0%, rgba(17,158,192,0.45) 50%, rgba(17,158,192,0) 100%)',
          }}
        />
      </div>

      <div className="relative w-full max-w-sm mx-auto rounded-3xl bg-[#1f1c3b]/92 border border-white/10 px-6 py-8 sm:px-8 sm:py-9 overlay-shadow text-center space-y-6">
        {/* Brand Identity */}
        <div className="flex flex-col items-center gap-2">
          <BrandLogo slot="navbar" surface="dark" size="md" />
          {settings.siteName && (
            <span className="sr-only">{settings.siteName}</span>
          )}
        </div>

        {/* Custom Travel Flight Arc & Compass Illustration */}
        <div className="relative mx-auto w-full max-w-[280px] py-2" aria-hidden="true">
          <svg
            viewBox="0 0 280 94"
            className="w-full h-auto overflow-visible"
            fill="none"
          >
            {/* Horizon meridian rings */}
            <ellipse
              cx="140"
              cy="66"
              rx="108"
              ry="22"
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="1"
            />
            <path
              d="M 28 74 Q 140 12 252 62"
              stroke="rgba(255,255,255,0.16)"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
            <path
              d="M 28 74 Q 140 12 252 62"
              stroke="#119ec0"
              strokeWidth="2.2"
              strokeLinecap="round"
              className="travel-flight-arc"
            />

            {/* Origin & Destination Waypoint Pins */}
            <circle cx="28" cy="74" r="5" fill="#17152d" stroke="#119ec0" strokeWidth="2.5" />
            <circle cx="252" cy="62" r="5" fill="#119ec0" stroke="#ffffff" strokeWidth="2" />

            {/* Gliding Airplane */}
            <g className="travel-plane-runner">
              <circle cx="0" cy="0" r="13" fill="rgba(17,158,192,0.2)" />
              <path
                d="M9.5 0L-4.5-6.5L-2.2 0L-4.5 6.5L9.5 0Z"
                fill="#ffffff"
                stroke="#119ec0"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
            </g>
          </svg>

          <div className="mt-1 flex items-center justify-between text-[11px] font-semibold tracking-wide text-white/55 px-2">
            <span className="inline-flex items-center gap-1">
              <Compass className="w-3.5 h-3.5 text-[#119ec0]" />
              GYD
            </span>
            <span className="inline-flex items-center gap-1">
              <Globe2 className="w-3.5 h-3.5 text-[#119ec0]" />
              WORLD
            </span>
          </div>
        </div>

        {/* Localized Travel Copy */}
        <div className="space-y-1.5">
          <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
            {t.common.loadingTitle}
          </h2>
          <p className="text-xs sm:text-sm text-white/70 leading-relaxed">
            {t.common.loadingSubtitle}
          </p>
        </div>

        {/* Sleek Travel Progress Track */}
        <div className="space-y-2">
          <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full w-1/2 rounded-full travel-progress-bar"
              style={{
                background: 'linear-gradient(90deg, rgba(17,158,192,0.25) 0%, #119ec0 60%, #ffffff 100%)',
              }}
            />
          </div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#119ec0]">
            {t.common.loading}
          </p>
        </div>
      </div>
    </div>
  );
};
