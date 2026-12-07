import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';

type ButtonVariant = 'primary' | 'glass-dark' | 'glass-light' | 'solid-dark' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg' | 'icon';

interface LiquidButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: React.ReactNode;
  fullWidth?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-gradient-to-b from-[#343844] to-[#23262F] text-white border border-white/16 shadow-[inset_0_1px_0.5px_rgba(255,255,255,0.24),0_8px_20px_rgba(24,26,32,0.18)] hover:brightness-105',
  'glass-dark':
    'liquid-glass-dark text-white hover:bg-white/18',
  'glass-light':
    'bg-[#EFEFF2] text-[#1C1F26] border border-[#E2E3E8] shadow-[inset_0_1px_0_rgba(255,255,255,0.92),0_4px_12px_rgba(17,19,24,0.04)] hover:bg-[#E7E8EC]',
  'solid-dark':
    'bg-[#282B34] text-white border border-white/12 shadow-[0_8px_18px_rgba(24,26,32,0.16)] hover:bg-[#323642]',
  ghost:
    'bg-transparent text-[#4B4F5A] hover:bg-[#ECEEF2] hover:text-[#1C1F26]',
  danger:
    'bg-[#FAF2F4] text-[#962336] border border-[#EED4DA] hover:bg-[#F5E4E8]',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'min-h-[44px] px-3.5 text-sm font-semibold rounded-xl gap-1.5',
  md: 'min-h-[46px] px-5 text-[15px] font-semibold rounded-2xl gap-2',
  lg: 'min-h-[52px] px-6 text-[15px] font-semibold rounded-[22px] gap-2.5',
  icon: 'min-h-[44px] min-w-[44px] h-11 w-11 rounded-full p-0',
};

export const LiquidButton: React.FC<LiquidButtonProps> = ({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  disabled = false,
  type = 'button',
  children,
  ...rest
}) => {
  return (
    <motion.button
      type={type}
      disabled={disabled}
      whileHover={disabled ? undefined : { y: -1.5, scale: 1.018 }}
      whileTap={disabled ? undefined : { scale: 0.955, y: 0.5 }}
      transition={{ type: 'spring', stiffness: 460, damping: 26, mass: 0.7 }}
      className={`liquid-sheen inline-flex items-center justify-center select-none transition-colors duration-150 disabled:opacity-45 disabled:pointer-events-none ${
        variantClasses[variant]
      } ${sizeClasses[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...rest}
    >
      {children}
    </motion.button>
  );
};
