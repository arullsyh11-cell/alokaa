import React, { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckIcon, ChevronDownIcon } from './Icons';

export interface DropdownOption<T extends string = string> {
  value: T;
  label: string;
  description?: string;
  icon?: React.ReactNode;
}

interface LiquidDropdownProps<T extends string> {
  label?: string;
  options: DropdownOption<T>[];
  value: T;
  onChange: (value: T) => void;
  placeholder?: string;
  theme?: 'light' | 'dark';
  compact?: boolean;
  id?: string;
  ariaLabel?: string;
}

export function LiquidDropdown<T extends string>({
  label,
  options,
  value,
  onChange,
  placeholder = 'Pilih opsi',
  theme = 'light',
  compact = false,
  id,
  ariaLabel,
}: LiquidDropdownProps<T>) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const generatedId = useId();
  const triggerId = id ?? `dropdown-${generatedId}`;
  const listboxId = `${triggerId}-listbox`;

  const selectedIndex = options.findIndex((opt) => opt.value === value);
  const selectedOption = selectedIndex >= 0 ? options[selectedIndex] : null;

  useEffect(() => {
    if (open) {
      setActiveIndex(selectedIndex >= 0 ? selectedIndex : 0);
    }
  }, [open, selectedIndex]);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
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

  const handleTriggerKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!open) {
        setOpen(true);
      } else {
        setActiveIndex((prev) => (prev + 1) % options.length);
      }
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (!open) {
        setOpen(true);
      } else {
        setActiveIndex((prev) => (prev - 1 + options.length) % options.length);
      }
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (open && options[activeIndex]) {
        onChange(options[activeIndex].value);
        setOpen(false);
      } else {
        setOpen(true);
      }
    } else if (event.key === 'Home' && open) {
      event.preventDefault();
      setActiveIndex(0);
    } else if (event.key === 'End' && open) {
      event.preventDefault();
      setActiveIndex(options.length - 1);
    }
  };

  const isDark = theme === 'dark';

  return (
    <div ref={containerRef} className="relative w-full">
      {label && (
        <label
          htmlFor={triggerId}
          className={`block text-[13px] font-semibold mb-1.5 ${
            isDark ? 'text-neutral-200' : 'text-[#3F434D]'
          }`}
        >
          {label}
        </label>
      )}
      <motion.button
        ref={triggerRef}
        id={triggerId}
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={listboxId}
        aria-label={ariaLabel || label || placeholder}
        onClick={() => setOpen((prev) => !prev)}
        onKeyDown={handleTriggerKeyDown}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.98 }}
        transition={{ type: 'spring', stiffness: 460, damping: 28 }}
        className={`liquid-sheen w-full flex items-center justify-between gap-2 text-left transition-colors ${
          compact ? 'min-h-[44px] px-3.5 py-2 rounded-xl text-[13px]' : 'min-h-[48px] px-4 py-2.5 rounded-2xl text-[14px]'
        } ${
          isDark
            ? 'liquid-glass-dark text-white hover:bg-white/18'
            : 'bg-white/95 text-[#0B0C0F] border border-[#DEDFE4] shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_4px_12px_rgba(11,12,15,0.04)] hover:border-[#BFC2CA]'
        }`}
      >
        <span className="flex items-center gap-2.5 min-w-0">
          {selectedOption?.icon && (
            <span className="shrink-0 flex items-center justify-center">{selectedOption.icon}</span>
          )}
          <span className="font-semibold truncate">
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </span>
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ type: 'spring', stiffness: 420, damping: 28 }}
          className={`shrink-0 ${isDark ? 'text-neutral-300' : 'text-[#525660]'}`}
        >
          <ChevronDownIcon size={17} />
        </motion.span>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.ul
            id={listboxId}
            role="listbox"
            aria-label={ariaLabel || label || placeholder}
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 440, damping: 28 }}
            className={`absolute left-0 right-0 z-50 mt-2 p-1.5 rounded-2xl max-h-64 overflow-y-auto ${
              isDark
                ? 'bg-[#14161B]/95 backdrop-blur-2xl border border-white/22 shadow-[0_18px_42px_rgba(0,0,0,0.58)] text-white'
                : 'liquid-glass-light text-[#0B0C0F]'
            }`}
          >
            {options.map((opt, index) => {
              const isSelected = opt.value === value;
              const isFocused = index === activeIndex;
              return (
                <li key={opt.value} role="presentation">
                  <motion.button
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    whileTap={{ scale: 0.975 }}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => {
                      onChange(opt.value);
                      setOpen(false);
                      triggerRef.current?.focus();
                    }}
                    className={`w-full min-h-[44px] flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-left transition-colors border ${
                      isDark
                        ? isSelected
                          ? 'bg-white/18 text-white border-white/15'
                          : isFocused
                          ? 'bg-white/10 text-white border-transparent'
                          : 'text-neutral-200 border-transparent hover:bg-white/10'
                        : isSelected
                        ? 'bg-[#ECEEF2] text-[#1A1D24] border-[#DCDEE4] shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]'
                        : isFocused
                        ? 'bg-[#F3F4F7] text-[#1A1D24] border-transparent'
                        : 'text-[#353942] border-transparent hover:bg-[#F4F5F7]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      {opt.icon && <span className="shrink-0">{opt.icon}</span>}
                      <span className="min-w-0">
                        <span className="block text-[14px] font-semibold leading-tight truncate">
                          {opt.label}
                        </span>
                        {opt.description && (
                          <span
                            className={`block text-[12px] mt-0.5 truncate ${
                              isSelected
                                ? isDark
                                  ? 'text-neutral-300'
                                  : 'text-[#575C66]'
                                : isDark
                                ? 'text-neutral-400'
                                : 'text-[#686D78]'
                            }`}
                          >
                            {opt.description}
                          </span>
                        )}
                      </span>
                    </span>
                    {isSelected && (
                      <span
                        className={`shrink-0 h-6 w-6 rounded-full flex items-center justify-center ${
                          isDark ? 'bg-white/18 text-white' : 'bg-[#2C303A] text-white'
                        }`}
                      >
                        <CheckIcon size={13} />
                      </span>
                    )}
                  </motion.button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
