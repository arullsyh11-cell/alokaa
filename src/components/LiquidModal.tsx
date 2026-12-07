import React, { useEffect, useId, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CloseIcon } from './Icons';

interface LiquidModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export const LiquidModal: React.FC<LiquidModalProps> = ({
  open,
  onClose,
  title,
  subtitle,
  children,
}) => {
  const titleId = useId();
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      prevFocus?.focus();
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="liquid-modal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.14 } }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
        >
          <div
            onClick={onClose}
            className="fixed inset-0 bg-[#07080A]/60 backdrop-blur-md"
            aria-hidden="true"
          />

          <motion.div
            initial={{ opacity: 0, y: 36, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97, transition: { duration: 0.14 } }}
            transition={{ type: 'spring', stiffness: 440, damping: 32 }}
            className="relative z-10 w-full max-w-[460px] max-h-[88dvh] flex flex-col rounded-t-[30px] sm:rounded-[30px] liquid-glass-light bg-white/95 overflow-hidden"
          >
            <div className="flex items-start justify-between gap-3 px-5 pt-5 pb-3 border-b border-[#E7E8EC]">
              <div>
                <h2 id={titleId} className="text-[18px] font-bold text-[#0B0C0F] leading-snug">
                  {title}
                </h2>
                {subtitle && (
                  <p className="text-[13px] text-[#525660] mt-0.5">{subtitle}</p>
                )}
              </div>
              <motion.button
                ref={closeButtonRef}
                type="button"
                aria-label="Tutup jendela"
                onClick={onClose}
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                transition={{ type: 'spring', stiffness: 460, damping: 24 }}
                className="min-h-[44px] min-w-[44px] h-11 w-11 rounded-full bg-[#EFEFF2] text-[#1D2026] hover:bg-[#E4E5EA] flex items-center justify-center shrink-0"
              >
                <CloseIcon size={18} />
              </motion.button>
            </div>

            <div className="overflow-y-auto px-5 py-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
              {children}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
