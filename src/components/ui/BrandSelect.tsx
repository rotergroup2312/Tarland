import React, { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export interface BrandSelectOption {
  value: string;
  label: string;
}

interface BrandSelectProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  options: BrandSelectOption[];
  placeholder?: string;
  variant?: 'ghost' | 'field' | 'compact';
  align?: 'left' | 'right';
  icon?: React.ReactNode;
  ariaLabel?: string;
  className?: string;
  menuClassName?: string;
  tabular?: boolean;
  testId?: string;
}

export const BrandSelect: React.FC<BrandSelectProps> = ({
  id,
  value,
  onChange,
  options,
  placeholder = 'Seçin...',
  variant = 'field',
  align = 'left',
  icon,
  ariaLabel,
  className = '',
  menuClassName = '',
  tabular = false,
  testId,
}) => {
  const [open, setOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState<number>(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listboxId = useId();

  const selectedIndex = options.findIndex((opt) => opt.value === value);
  const selectedOption = selectedIndex >= 0 ? options[selectedIndex] : undefined;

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
        buttonRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const toggleOpen = () => {
    setOpen((prev) => {
      const next = !prev;
      if (next) {
        setHighlightedIndex(selectedIndex >= 0 ? selectedIndex : 0);
      }
      return next;
    });
  };

  const handleSelect = (optionValue: string) => {
    onChange(optionValue);
    setOpen(false);
    buttonRef.current?.focus();
  };

  const handleTriggerKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!open) {
        setOpen(true);
        setHighlightedIndex(selectedIndex >= 0 ? selectedIndex : 0);
      } else {
        setHighlightedIndex((prev) => (prev + 1) % Math.max(options.length, 1));
      }
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (!open) {
        setOpen(true);
        setHighlightedIndex(selectedIndex >= 0 ? selectedIndex : options.length - 1);
      } else {
        setHighlightedIndex((prev) => (prev - 1 + options.length) % Math.max(options.length, 1));
      }
    } else if (event.key === 'Enter' || event.key === ' ') {
      if (open && highlightedIndex >= 0 && options[highlightedIndex]) {
        event.preventDefault();
        handleSelect(options[highlightedIndex].value);
      }
    } else if (event.key === 'Tab' && open) {
      setOpen(false);
    }
  };

  const triggerStyles =
    variant === 'ghost'
      ? 'w-full flex items-center justify-between gap-2 bg-transparent text-sm font-semibold text-[#17152d] focus:outline-none cursor-pointer py-0.5'
      : variant === 'compact'
        ? `w-full inline-flex items-center justify-between gap-2 rounded-xl border bg-[#fcf8ff] px-3 py-1.5 text-xs font-semibold text-[#17152d] transition-colors cursor-pointer ${
            open
              ? 'border-[#119ec0] bg-white ring-2 ring-[#119ec0]/20'
              : 'border-[#17152d]/12 hover:border-[#119ec0]/50 hover:bg-white'
          }`
        : `w-full flex items-center justify-between gap-2 rounded-xl border-[1.5px] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#17152d] transition-all cursor-pointer ${
            open
              ? 'border-[#119ec0] ring-[3px] ring-[#119ec0]/20'
              : 'border-[#17152d]/12 hover:border-[#119ec0]/45'
          }`;

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        ref={buttonRef}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-label={ariaLabel}
        data-testid={testId}
        onClick={toggleOpen}
        onKeyDown={handleTriggerKeyDown}
        className={`${triggerStyles} ${tabular ? 'tabular-nums' : ''}`}
      >
        <span className="flex items-center gap-2 min-w-0 flex-1 text-left">
          {icon && <span className="shrink-0 text-[#119ec0] flex items-center">{icon}</span>}
          <span className={`truncate ${selectedOption ? 'text-[#17152d]' : 'text-[#8a88a0]'}`}>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </span>
        <ChevronDown
          className={`w-4 h-4 shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180 text-[#119ec0]' : 'text-[#119ec0]'
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          id={listboxId}
          role="listbox"
          className={`absolute top-full mt-2 z-50 min-w-full w-max max-w-[calc(100vw-2rem)] sm:max-w-[320px] rounded-2xl bg-white border border-[#17152d]/10 overlay-shadow py-1.5 max-h-64 overflow-y-auto ${
            align === 'right' ? 'right-0' : 'left-0'
          } ${menuClassName}`}
        >
          {options.map((opt, idx) => {
            const isSelected = opt.value === value;
            const isHighlighted = idx === highlightedIndex;
            return (
              <button
                key={`${opt.value}-${idx}`}
                type="button"
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setHighlightedIndex(idx)}
                onClick={() => handleSelect(opt.value)}
                className={`w-[calc(100%-12px)] mx-1.5 px-3 py-2 rounded-xl text-left text-sm flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                  tabular ? 'tabular-nums' : ''
                } ${
                  isSelected
                    ? 'bg-[#119ec0]/12 text-[#119ec0] font-semibold'
                    : isHighlighted
                      ? 'bg-[#fcf8ff] text-[#17152d] font-medium'
                      : 'text-[#17152d] font-medium hover:bg-[#fcf8ff]'
                }`}
              >
                <span className="truncate">{opt.label}</span>
                {isSelected && (
                  <Check className="w-4 h-4 text-[#119ec0] shrink-0" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
