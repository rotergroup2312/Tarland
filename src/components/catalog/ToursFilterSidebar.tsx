import React, { useEffect, useState } from 'react';
import { Briefcase, Compass, Layers, RotateCcw, X } from 'lucide-react';
import { useTarland } from '../../context/TarlandContext';
import type { Category } from '../../types/tarland';
import {
  formatAzn,
  getLocalized,
  type CatalogDestinationOption,
  type TourFilterState,
} from '../../utils/tarlandLogic';

export type TourDurationBucket = '1-3' | '4-7' | '8-14' | '15+';
export type TourFeatureFilterKey =
  | 'directFlightOnly'
  | 'visaSupportOnly'
  | 'azerbaijaniGuideOnly'
  | 'transferIncludedOnly';

export interface ToursFilterSidebarProps {
  filters: TourFilterState;
  priceBounds: { min: number; max: number };
  categories: Category[];
  categoryCounts: Record<string, number>;
  totalToursCount: number;
  destinations: CatalogDestinationOption[];
  durationCounts: Record<TourDurationBucket, number>;
  activeFilterCount: number;
  onCategoryChange: (categoryId: string) => void;
  onPriceRangeChange: (minPrice: number, maxPrice: number) => void;
  onToggleDestination: (destinationKey: string) => void;
  onClearDestinations: () => void;
  onToggleDuration: (range: TourDurationBucket) => void;
  onToggleStar: (star: number) => void;
  onToggleFeature: (key: TourFeatureFilterKey, checked: boolean) => void;
  onReset: () => void;
  onNavigateCorporate: () => void;
  onClose?: () => void;
  idPrefix?: string;
}

export const ToursFilterSidebar: React.FC<ToursFilterSidebarProps> = ({
  filters,
  priceBounds,
  categories,
  categoryCounts,
  totalToursCount,
  destinations,
  durationCounts,
  activeFilterCount,
  onCategoryChange,
  onPriceRangeChange,
  onToggleDestination,
  onClearDestinations,
  onToggleDuration,
  onToggleStar,
  onToggleFeature,
  onReset,
  onNavigateCorporate,
  onClose,
  idPrefix = 'sidebar',
}) => {
  const { locale, t } = useTarland();
  const selectedDestinations = filters.destinations ?? [];

  const clampedMin = Math.max(priceBounds.min, Math.min(filters.minPrice, priceBounds.max));
  const clampedMax = Math.max(clampedMin, Math.min(filters.maxPrice, priceBounds.max));
  const [minDraft, setMinDraft] = useState(String(clampedMin));
  const [maxDraft, setMaxDraft] = useState(String(clampedMax));

  useEffect(() => {
    setMinDraft(String(clampedMin));
  }, [clampedMin]);

  useEffect(() => {
    setMaxDraft(String(clampedMax));
  }, [clampedMax]);

  const span = Math.max(1, priceBounds.max - priceBounds.min);
  const leftPct = Math.round(((clampedMin - priceBounds.min) / span) * 100);
  const widthPct = Math.max(2, Math.round(((clampedMax - clampedMin) / span) * 100));

  const handleMinChange = (raw: number) => {
    const nextMin = Number.isFinite(raw)
      ? Math.max(priceBounds.min, Math.min(raw, clampedMax))
      : priceBounds.min;
    onPriceRangeChange(nextMin, clampedMax);
  };

  const handleMaxChange = (raw: number) => {
    const nextMax = Number.isFinite(raw)
      ? Math.min(priceBounds.max, Math.max(raw, clampedMin))
      : priceBounds.max;
    onPriceRangeChange(clampedMin, nextMax);
  };

  const commitMinDraft = () => {
    const parsed = Number(minDraft);
    const next = Number.isFinite(parsed) && minDraft.trim() !== ''
      ? Math.max(priceBounds.min, Math.min(parsed, clampedMax))
      : priceBounds.min;
    setMinDraft(String(next));
    onPriceRangeChange(next, clampedMax);
  };

  const commitMaxDraft = () => {
    const parsed = Number(maxDraft);
    const next = Number.isFinite(parsed) && maxDraft.trim() !== ''
      ? Math.min(priceBounds.max, Math.max(parsed, clampedMin))
      : priceBounds.max;
    setMaxDraft(String(next));
    onPriceRangeChange(clampedMin, next);
  };

  return (
    <div className="space-y-5" data-testid={`${idPrefix}-filter-root`}>
      {/* Header & Reset */}
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#17152d]/10">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-bold text-[#17152d]">{t.catalog.filtersTitle}</h2>
          {activeFilterCount > 0 && (
            <span
              data-testid={`${idPrefix}-active-filter-count`}
              className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-md bg-[#119ec0]/15 text-[#0e85a3] text-[11px] font-bold tabular-nums"
            >
              {activeFilterCount}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onReset}
            data-testid={`${idPrefix}-reset-btn`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#119ec0] hover:text-[#0e85a3] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            {t.common.resetFilters}
          </button>
          {onClose && (
            <button
              type="button"
              aria-label={t.catalog.closeFiltersAria}
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-[#fcf8ff] text-[#17152d] flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Category Filter */}
      <div className="space-y-2.5">
        <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#17152d]">
          <Layers className="w-3.5 h-3.5 text-[#119ec0]" aria-hidden="true" />
          <span>{t.catalog.categoryHeading}</span>
        </p>
        <div className="space-y-1.5" role="group" aria-label={t.catalog.categoryHeading}>
          <button
            type="button"
            aria-pressed={filters.categoryId === 'all'}
            data-testid={`${idPrefix}-category-all`}
            onClick={() => onCategoryChange('all')}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
              filters.categoryId === 'all'
                ? 'bg-[#119ec0]/12 border-[#119ec0] text-[#17152d]'
                : 'bg-[#fcf8ff] border-[#17152d]/10 text-[#17152d]/85 hover:border-[#119ec0]/60'
            }`}
          >
            <span className="truncate">{t.catalog.allCategoriesOption}</span>
            <span
              className={`tabular-nums text-[11px] font-bold ${
                filters.categoryId === 'all' ? 'text-[#0e85a3]' : 'text-[#8a88a0]'
              }`}
            >
              {totalToursCount}
            </span>
          </button>

          {categories.map((cat) => {
            const active = filters.categoryId === cat.id;
            const count = categoryCounts[cat.id] ?? 0;
            return (
              <button
                key={cat.id}
                type="button"
                aria-pressed={active}
                data-testid={`${idPrefix}-category-${cat.id}`}
                onClick={() => onCategoryChange(cat.id)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#119ec0]/12 border-[#119ec0] text-[#17152d]'
                    : 'bg-white border-[#17152d]/10 text-[#17152d]/85 hover:border-[#119ec0]/60'
                }`}
              >
                <span className="truncate text-left">{getLocalized(cat.name, locale)}</span>
                <span
                  className={`tabular-nums text-[11px] font-bold ${
                    active ? 'text-[#0e85a3]' : 'text-[#8a88a0]'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Price Range Filter */}
      <div className="pt-4 border-t border-[#17152d]/8 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-bold uppercase tracking-wider text-[#17152d]">
            {t.catalog.priceRangeHeading}
          </p>
          <span
            data-testid={`${idPrefix}-price-readout`}
            className="text-xs font-semibold text-[#119ec0] tabular-nums"
          >
            {formatAzn(clampedMin)} – {formatAzn(clampedMax)}
          </span>
        </div>

        {/* Min & Max Numeric Inputs */}
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label
              htmlFor={`${idPrefix}-min-price-input`}
              className="block text-[11px] font-medium text-[#8a88a0] mb-1"
            >
              {t.catalog.minPriceLabel}
            </label>
            <div className="relative">
              <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#8a88a0] pointer-events-none">
                ₼
              </span>
              <input
                id={`${idPrefix}-min-price-input`}
                data-testid={`${idPrefix}-min-price-input`}
                type="number"
                min={priceBounds.min}
                max={clampedMax}
                step={50}
                value={minDraft}
                onChange={(e) => {
                  const val = e.target.value;
                  setMinDraft(val);
                  const num = Number(val);
                  if (val.trim() !== '' && Number.isFinite(num) && num >= priceBounds.min && num <= clampedMax) {
                    onPriceRangeChange(num, clampedMax);
                  }
                }}
                onBlur={commitMinDraft}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') commitMinDraft();
                }}
                className="input-brand w-full pl-6 pr-2 py-1.5 text-xs font-semibold text-[#17152d] tabular-nums"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor={`${idPrefix}-max-price-input`}
              className="block text-[11px] font-medium text-[#8a88a0] mb-1"
            >
              {t.catalog.maxPriceLabel}
            </label>
            <div className="relative">
              <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#8a88a0] pointer-events-none">
                ₼
              </span>
              <input
                id={`${idPrefix}-max-price-input`}
                data-testid={`${idPrefix}-max-price-input`}
                type="number"
                min={clampedMin}
                max={priceBounds.max}
                step={50}
                value={maxDraft}
                onChange={(e) => {
                  const val = e.target.value;
                  setMaxDraft(val);
                  const num = Number(val);
                  if (val.trim() !== '' && Number.isFinite(num) && num >= clampedMin && num <= priceBounds.max) {
                    onPriceRangeChange(clampedMin, num);
                  }
                }}
                onBlur={commitMaxDraft}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') commitMaxDraft();
                }}
                className="input-brand w-full pl-6 pr-2 py-1.5 text-xs font-semibold text-[#17152d] tabular-nums"
              />
            </div>
          </div>
        </div>

        {/* Range Indicator + Dual Sliders */}
        <div className="rounded-xl bg-[#fcf8ff] border border-[#17152d]/8 p-2.5 space-y-2">
          <div className="h-1.5 w-full rounded-full bg-[#17152d]/10 relative overflow-hidden">
            <div
              className="absolute top-0 bottom-0 rounded-full bg-[#119ec0] transition-all duration-150"
              style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-medium text-[#8a88a0] w-8 shrink-0">Min</span>
              <input
                id={`${idPrefix}-min-price-slider`}
                data-testid={`${idPrefix}-min-price-slider`}
                type="range"
                min={priceBounds.min}
                max={priceBounds.max}
                step={50}
                aria-label={t.catalog.minPriceLabel}
                value={clampedMin}
                onChange={(e) => handleMinChange(Number(e.target.value))}
                className="w-full accent-[#119ec0] cursor-pointer"
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-medium text-[#8a88a0] w-8 shrink-0">Max</span>
              <input
                id={`${idPrefix}-max-price-slider`}
                data-testid={`${idPrefix}-max-price-slider`}
                type="range"
                min={priceBounds.min}
                max={priceBounds.max}
                step={50}
                aria-label={t.catalog.maxPriceLabel}
                value={clampedMax}
                onChange={(e) => handleMaxChange(Number(e.target.value))}
                className="w-full accent-[#119ec0] cursor-pointer"
              />
            </div>
          </div>

          <div className="flex justify-between text-[11px] text-[#8a88a0] tabular-nums">
            <span>{formatAzn(priceBounds.min)}</span>
            <span>{formatAzn(priceBounds.max)}</span>
          </div>
        </div>
      </div>

      {/* Destination Filter */}
      {destinations.length > 0 && (
        <div className="pt-4 border-t border-[#17152d]/8 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#17152d]">
              <Compass className="w-3.5 h-3.5 text-[#119ec0]" aria-hidden="true" />
              <span>{t.catalog.destinationHeading}</span>
            </p>
            {selectedDestinations.length > 0 && (
              <button
                type="button"
                onClick={onClearDestinations}
                data-testid={`${idPrefix}-clear-destinations`}
                className="text-[11px] font-semibold text-[#119ec0] hover:text-[#0e85a3] cursor-pointer"
              >
                {t.catalog.clearSectionBtn}
              </button>
            )}
          </div>
          <div
            className={`space-y-1.5 ${
              destinations.length > 10 ? 'max-h-64 overflow-y-auto pr-1' : ''
            }`}
          >
            {destinations.map((dest) => {
              const checked = selectedDestinations.some(
                (item) => item.toLowerCase() === dest.key.toLowerCase()
              );
              return (
                <label
                  key={dest.key}
                  className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-sm cursor-pointer select-none transition-colors ${
                    checked
                      ? 'bg-[#119ec0]/10 text-[#17152d] font-medium'
                      : 'text-[#17152d] hover:bg-[#fcf8ff]'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onToggleDestination(dest.key)}
                      data-testid={`${idPrefix}-destination-${dest.key}`}
                      className="w-4 h-4 rounded accent-[#119ec0] cursor-pointer shrink-0"
                    />
                    <span className="truncate">{dest.label}</span>
                  </span>
                  <span className="text-[11px] font-semibold text-[#8a88a0] tabular-nums shrink-0">
                    {dest.count}
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {/* Duration Checkboxes */}
      <div className="pt-4 border-t border-[#17152d]/8 space-y-2.5">
        <p className="text-xs font-bold uppercase tracking-wider text-[#17152d]">
          {t.catalog.durationHeading}
        </p>
        <div className="space-y-1.5">
          {(
            [
              { id: '1-3', label: t.catalog.duration1to3 },
              { id: '4-7', label: t.catalog.duration4to7 },
              { id: '8-14', label: t.catalog.duration8to14 },
              { id: '15+', label: t.catalog.duration15plus },
            ] as const
          ).map((item) => {
            const count = durationCounts[item.id] ?? 0;
            const checked = filters.durations.includes(item.id);
            return (
              <label
                key={item.id}
                className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-sm cursor-pointer select-none transition-colors ${
                  checked
                    ? 'bg-[#119ec0]/10 text-[#17152d] font-medium'
                    : 'text-[#17152d] hover:bg-[#fcf8ff]'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleDuration(item.id)}
                    data-testid={`${idPrefix}-duration-${item.id}`}
                    className="w-4 h-4 rounded accent-[#119ec0] cursor-pointer shrink-0"
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                <span className="text-[11px] font-semibold text-[#8a88a0] tabular-nums shrink-0">
                  {count}
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Hotel Stars */}
      <div className="pt-4 border-t border-[#17152d]/8 space-y-2.5">
        <p className="text-xs font-bold uppercase tracking-wider text-[#17152d]">
          {t.catalog.hotelStarsHeading}
        </p>
        <div className="flex flex-wrap gap-2">
          {[
            { star: 5, label: t.catalog.star5 },
            { star: 4, label: t.catalog.star4 },
            { star: 3, label: t.catalog.star3 },
          ].map((opt) => {
            const active = filters.hotelStars.includes(opt.star);
            return (
              <button
                key={opt.star}
                type="button"
                aria-pressed={active}
                onClick={() => onToggleStar(opt.star)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#119ec0]/15 border-[#119ec0] text-[#119ec0]'
                    : 'bg-white border-[#17152d]/12 text-[#17152d] hover:border-[#119ec0]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Features */}
      <div className="pt-4 border-t border-[#17152d]/8 space-y-2.5">
        <p className="text-xs font-bold uppercase tracking-wider text-[#17152d]">
          {t.catalog.featuresHeading}
        </p>
        <div className="space-y-2 text-sm text-[#17152d]">
          {(
            [
              { key: 'directFlightOnly', label: t.catalog.featDirectFlight },
              { key: 'visaSupportOnly', label: t.catalog.featVisaSupport },
              { key: 'azerbaijaniGuideOnly', label: t.catalog.featAzGuide },
              { key: 'transferIncludedOnly', label: t.catalog.featTransfer },
            ] as const
          ).map((feat) => (
            <label key={feat.key} className="flex items-center gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={Boolean(filters[feat.key])}
                onChange={(e) => onToggleFeature(feat.key, e.target.checked)}
                className="w-4 h-4 rounded accent-[#119ec0] cursor-pointer"
              />
              <span>{feat.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Corporate Promo Card */}
      <div className="rounded-2xl bg-[#17152d] text-white p-5 space-y-3">
        <span className="w-9 h-9 rounded-xl bg-[#119ec0]/20 text-[#119ec0] flex items-center justify-center">
          <Briefcase className="w-4 h-4" aria-hidden="true" />
        </span>
        <h3 className="text-base font-bold leading-snug">{t.catalog.corpTitle}</h3>
        <p className="text-xs text-white/75 leading-relaxed">{t.catalog.corpDesc}</p>
        <button
          type="button"
          onClick={onNavigateCorporate}
          className="w-full py-2.5 rounded-xl bg-[#119ec0] hover:bg-[#0e85a3] text-white text-xs font-semibold cursor-pointer"
        >
          {t.catalog.corpBtn}
        </button>
      </div>
    </div>
  );
};
