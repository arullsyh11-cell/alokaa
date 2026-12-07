import React from 'react';

type ButtonVariant = 'primary' | 'glass-dark' | 'glass-light' | 'solid-dark' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg' | 'icon';

interface LiquidButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: React.ReactNode;
  fullWidth?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-gradient-to-b from-[#343844] to-[#23262F] text-white border border-white/16 shadow-[inset_0_1px_0.5px_rgba(255,255,255,0.24),0_8px_18px_rgba(24,26,32,0.16)]',
  'glass-dark':
    'liquid-glass-dark text-white',
  'glass-light':
    'bg-[#F1F2F5] text-[#1C1F26] border border-[#E2E3E8] shadow-[inset_0_1px_0_rgba(255,255,255,0.92),0_4px_10px_rgba(17,19,24,0.04)]',
  'solid-dark':
    'bg-[#282B34] text-white border border-white/12 shadow-[0_8px_16px_rgba(24,26,32,0.15)]',
  ghost:
    'bg-transparent text-[#4B4F5A] hover:bg-[#ECEEF2] hover:text-[#1C1F26]',
  danger:
    'bg-[#FAF2F4] text-[#962336] border border-[#EED4DA]',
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
    <button
      type={type}
      disabled={disabled}
      className={`liquid-press liquid-sheen inline-flex items-center justify-center select-none disabled:opacity-45 disabled:pointer-events-none ${
        variantClasses[variant]
      } ${sizeClasses[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
};
